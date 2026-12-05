"""
Botanical Leaf and Foliage Quality Gate
Validates whether an uploaded image contains a legitimate plant leaf before running CNN pathology inference.
Filters out:
- Non-leaf objects (cars, electronics, furniture, books, backgrounds)
- People, selfies, faces, and skin tones
- Extreme blur, underexposure, overexposure, and blank screens
- Synthetic/artificial flat color graphics
"""

from typing import Dict, Any, Union, Optional, Tuple
from pathlib import Path
import threading
import numpy as np
import cv2
from PIL import Image

_CLIP_LOCK = threading.Lock()
_CLIP_STATE: Dict[str, Any] = {"initialized": False, "available": False}

_LEAF_PROMPTS = [
    "a close-up photo of a plant leaf",
    "a photo of a crop leaf with veins or disease spots",
    "a botanical specimen of a green or diseased leaf",
]
_NON_LEAF_PROMPTS = [
    ("fruit", "a photo of a whole fruit such as a guava, green apple, mango, lime, pear, or orange"),
    ("vegetable", "a photo of a green vegetable such as a cucumber, capsicum, bell pepper, or gourd"),
    ("grass/foliage scene", "a photo of grass, lawn, moss, or a distant garden bush"),
    ("person/object", "a photo of a person, hand, face, animal, vehicle, or everyday object"),
    ("green object", "a green plastic object, ball, bottle, wall, or fabric"),
]


def warm_leaf_clip_gate() -> bool:
    """Lazy-loads the zero-shot CLIP leaf-vs-fruit/object verifier once."""
    if _CLIP_STATE["initialized"]:
        return _CLIP_STATE["available"]

    with _CLIP_LOCK:
        if _CLIP_STATE["initialized"]:
            return _CLIP_STATE["available"]
        try:
            import torch
            import open_clip

            model, _, preprocess = open_clip.create_model_and_transforms(
                "ViT-B-32", pretrained="laion2b_s34b_b79k"
            )
            tokenizer = open_clip.get_tokenizer("ViT-B-32")
            model.eval()
            all_texts = _LEAF_PROMPTS + [p for _, p in _NON_LEAF_PROMPTS]
            with torch.no_grad():
                tokens = tokenizer(all_texts)
                text_feats = model.encode_text(tokens)
                text_feats = text_feats / text_feats.norm(dim=-1, keepdim=True)

            _CLIP_STATE.update({
                "initialized": True,
                "available": True,
                "model": model,
                "preprocess": preprocess,
                "text_feats": text_feats,
                "torch": torch,
            })
        except Exception:
            _CLIP_STATE.update({"initialized": True, "available": False})

    return _CLIP_STATE["available"]


def _clip_leaf_score(rgb: np.ndarray) -> Optional[Tuple[float, str, float]]:
    """Returns (leaf_probability, top_non_leaf_label, top_non_leaf_prob) or None if unavailable."""
    if not warm_leaf_clip_gate():
        return None
    torch = _CLIP_STATE["torch"]
    model = _CLIP_STATE["model"]
    preprocess = _CLIP_STATE["preprocess"]
    text_feats = _CLIP_STATE["text_feats"]

    pil_img = Image.fromarray(rgb)
    img_t = preprocess(pil_img).unsqueeze(0)
    with torch.no_grad():
        img_feats = model.encode_image(img_t)
        img_feats = img_feats / img_feats.norm(dim=-1, keepdim=True)
        logits = (100.0 * img_feats @ text_feats.T)[0]
        probs = logits.softmax(dim=-1).detach().cpu().numpy()

    n_leaf = len(_LEAF_PROMPTS)
    leaf_prob = float(np.sum(probs[:n_leaf]))
    non_leaf_probs = probs[n_leaf:]
    best_idx = int(np.argmax(non_leaf_probs))
    return leaf_prob, _NON_LEAF_PROMPTS[best_idx][0], float(non_leaf_probs[best_idx])


def validate_leaf_image(
    image_input: Union[Image.Image, np.ndarray, str, Path],
    min_green_ratio: float = 0.08,
    min_foliage_ratio: float = 0.12,
    min_sharpness: float = 8.0,
    min_component_ratio: float = 0.04
) -> Dict[str, Any]:
    """
    Validates whether an input image contains an authentic plant leaf.

    Args:
        image_input: PIL Image, RGB numpy array, or file path.
        min_green_ratio: Minimum ratio of green chlorophyll foliar tissue.
        min_foliage_ratio: Minimum ratio of combined leaf tissue.
        min_sharpness: Minimum Laplacian variance for blur detection.
        min_component_ratio: Minimum area ratio of the largest connected leaf contour.

    Returns:
        Dict with validation results:
        - is_valid_leaf (bool)
        - code (str)
        - reason (str)
        - foliage_ratio (float)
        - green_ratio (float)
        - sharpness (float)
        - brightness (float)
    """
    # 1. Standardize to RGB numpy array
    try:
        if isinstance(image_input, Image.Image):
            rgb = np.array(image_input.convert("RGB"))
        elif isinstance(image_input, (str, Path)):
            pil_img = Image.open(str(image_input)).convert("RGB")
            rgb = np.array(pil_img)
        elif isinstance(image_input, np.ndarray):
            if len(image_input.shape) == 2:
                rgb = cv2.cvtColor(image_input, cv2.COLOR_GRAY2RGB)
            elif image_input.shape[2] == 4:
                rgb = cv2.cvtColor(image_input, cv2.COLOR_RGBA2RGB)
            else:
                rgb = image_input
        else:
            return {
                "is_valid_leaf": False,
                "code": "INVALID_INPUT",
                "reason": "Unsupported image format or empty input provided.",
                "foliage_ratio": 0.0,
                "green_ratio": 0.0,
                "sharpness": 0.0,
                "brightness": 0.0
            }
    except Exception as read_err:
        return {
            "is_valid_leaf": False,
            "code": "READ_ERROR",
            "reason": f"Could not decode image: {str(read_err)}",
            "foliage_ratio": 0.0,
            "green_ratio": 0.0,
            "sharpness": 0.0,
            "brightness": 0.0
        }

    h, w = rgb.shape[:2]
    total_pixels = h * w

    if w < 32 or h < 32:
        return {
            "is_valid_leaf": False,
            "code": "TOO_SMALL",
            "reason": "Image resolution is too low. Please upload a clear photo of at least 200x200 pixels.",
            "foliage_ratio": 0.0,
            "green_ratio": 0.0,
            "sharpness": 0.0,
            "brightness": 0.0
        }

    # 2. Luminance & Contrast Check
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    mean_brightness = float(np.mean(gray))
    std_brightness = float(np.std(gray))

    if mean_brightness < 20.0:
        return {
            "is_valid_leaf": False,
            "code": "TOO_DARK",
            "reason": "Image is too dark (underexposed). Please capture the leaf under natural daytime or indoor lighting.",
            "foliage_ratio": 0.0,
            "green_ratio": 0.0,
            "sharpness": 0.0,
            "brightness": round(mean_brightness, 1)
        }

    if mean_brightness > 250.0:
        return {
            "is_valid_leaf": False,
            "code": "OVEREXPOSED",
            "reason": "Image is washed out (overexposed). Please avoid direct camera flash or harsh reflection.",
            "foliage_ratio": 0.0,
            "green_ratio": 0.0,
            "sharpness": 0.0,
            "brightness": round(mean_brightness, 1)
        }

    if std_brightness < 6.0:
        return {
            "is_valid_leaf": False,
            "code": "NO_CONTRAST",
            "reason": "Image appears blank or has no discernible features.",
            "foliage_ratio": 0.0,
            "green_ratio": 0.0,
            "sharpness": 0.0,
            "brightness": round(mean_brightness, 1)
        }

    # 3. Blur / Sharpness Check
    laplacian = cv2.Laplacian(gray, cv2.CV_64F)
    sharpness = float(laplacian.var())
    if sharpness < min_sharpness:
        return {
            "is_valid_leaf": False,
            "code": "BLURRY",
            "reason": "Image is blurry or out of focus. Please hold the camera steady and focus on the leaf.",
            "foliage_ratio": 0.0,
            "green_ratio": 0.0,
            "sharpness": round(sharpness, 1),
            "brightness": round(mean_brightness, 1)
        }

    # 4. Botanical Foliage & Color Tissue Analysis
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)

    # Green foliage: Hue 25-88, Saturation 25-255, Value 25-255
    mask_green = cv2.inRange(hsv, (25, 25, 25), (88, 255, 255))
    # Chlorotic / yellow-green sick foliar tissue: Hue 17-24, Saturation 35-255, Value 35-255
    mask_yellow = cv2.inRange(hsv, (17, 35, 35), (24, 255, 255))
    # Necrotic / brown lesions: Hue 8-16, Saturation 30-255, Value 25-210
    mask_brown = cv2.inRange(hsv, (8, 30, 25), (16, 255, 210))

    # Anti-leaf non-plant color detectors:
    # Sky / Blue objects: Hue 95-135
    mask_blue = cv2.inRange(hsv, (95, 35, 40), (135, 255, 255))
    # Purple / Magenta: Hue 135-175
    mask_magenta = cv2.inRange(hsv, (135, 35, 40), (175, 255, 255))

    # Human skin tones (YCrCb color space standard)
    ycrcb = cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb)
    mask_skin = cv2.inRange(ycrcb, (0, 133, 77), (255, 175, 127))

    # Morphological opening removes isolated salt-and-pepper pixels / noise
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    clean_green = cv2.morphologyEx(mask_green, cv2.MORPH_OPEN, kernel)
    clean_yellow = cv2.morphologyEx(mask_yellow, cv2.MORPH_OPEN, kernel)
    clean_brown = cv2.morphologyEx(mask_brown, cv2.MORPH_OPEN, kernel)

    green_ratio = float(np.count_nonzero(clean_green) / total_pixels)
    yellow_ratio = float(np.count_nonzero(clean_yellow) / total_pixels)
    brown_ratio = float(np.count_nonzero(clean_brown) / total_pixels)
    blue_ratio = float(np.count_nonzero(mask_blue) / total_pixels)
    skin_ratio = float(np.count_nonzero(mask_skin) / total_pixels)
    magenta_ratio = float(np.count_nonzero(mask_magenta) / total_pixels)

    # 4A. Person / Skin Detection (Check before foliage)
    if skin_ratio > 0.15 and green_ratio < 0.15:
        return {
            "is_valid_leaf": False,
            "code": "PERSON_DETECTED",
            "reason": "A person or facial/skin features were detected. AgriVision only analyzes plant leaves.",
            "foliage_ratio": round(green_ratio, 3),
            "green_ratio": round(green_ratio, 3),
            "sharpness": round(sharpness, 1),
            "brightness": round(mean_brightness, 1)
        }

    # 4B. Predominant non-plant colors (Sky, blue car, clothes, devices)
    if blue_ratio > 0.25 and green_ratio < 0.10:
        return {
            "is_valid_leaf": False,
            "code": "NON_PLANT_OBJECT",
            "reason": "Blue/cyan object or sky detected without plant foliage. Please upload a plant leaf photo.",
            "foliage_ratio": round(green_ratio, 3),
            "green_ratio": round(green_ratio, 3),
            "sharpness": round(sharpness, 1),
            "brightness": round(mean_brightness, 1)
        }

    if magenta_ratio > 0.20 and green_ratio < 0.10:
        return {
            "is_valid_leaf": False,
            "code": "NON_PLANT_OBJECT",
            "reason": "Synthetic or non-botanical colors detected. Please upload an authentic plant leaf photo.",
            "foliage_ratio": round(green_ratio, 3),
            "green_ratio": round(green_ratio, 3),
            "sharpness": round(sharpness, 1),
            "brightness": round(mean_brightness, 1)
        }

    # 4C. Essential Green Chlorophyll Presence
    # Every authentic crop leaf photograph must have at least min_green_ratio chlorophyll
    if green_ratio < min_green_ratio:
        pct = round(green_ratio * 100, 1)
        return {
            "is_valid_leaf": False,
            "code": "NO_LEAF_DETECTED",
            "reason": f"No plant leaf detected in the photo (green foliage is only {pct}%). Please center a crop leaf in the frame.",
            "foliage_ratio": round(green_ratio, 3),
            "green_ratio": round(green_ratio, 3),
            "sharpness": round(sharpness, 1),
            "brightness": round(mean_brightness, 1)
        }

    # 4D. Combined Total Foliage & Tissue (Green + Chlorotic Yellow + Necrotic Brown)
    clean_foliage = cv2.bitwise_or(clean_green, clean_yellow)
    combined_leaf = cv2.bitwise_or(clean_foliage, clean_brown)
    total_leaf_ratio = float(np.count_nonzero(combined_leaf) / total_pixels)

    if total_leaf_ratio < min_foliage_ratio:
        pct = round(total_leaf_ratio * 100, 1)
        return {
            "is_valid_leaf": False,
            "code": "NO_LEAF_DETECTED",
            "reason": f"Insufficient leaf area detected ({pct}% foliage coverage). Please take a closer photograph of the leaf.",
            "foliage_ratio": round(total_leaf_ratio, 3),
            "green_ratio": round(green_ratio, 3),
            "sharpness": round(sharpness, 1),
            "brightness": round(mean_brightness, 1)
        }

    # 5. Connected Component Morphology (Leaf Blade Size)
    contours, _ = cv2.findContours(combined_leaf, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    largest_contour_area = max([cv2.contourArea(c) for c in contours], default=0)
    largest_component_ratio = float(largest_contour_area / total_pixels)

    if largest_component_ratio < min_component_ratio:
        return {
            "is_valid_leaf": False,
            "code": "LEAF_TOO_SMALL",
            "reason": "Detected foliage is too small or scattered. Please take a closer photograph of the leaf blade.",
            "foliage_ratio": round(total_leaf_ratio, 3),
            "green_ratio": round(green_ratio, 3),
            "sharpness": round(sharpness, 1),
            "brightness": round(mean_brightness, 1)
        }

    # 6. Organic Texture Verification (Reject flat artificial color graphics)
    masked_pixels = rgb[combined_leaf > 0]
    color_std = float(np.mean(np.std(masked_pixels, axis=0))) if len(masked_pixels) > 0 else 0
    if color_std < 6.0:
        return {
            "is_valid_leaf": False,
            "code": "ARTIFICIAL_GRAPHIC",
            "reason": "Flat synthetic color graphic detected. Please photograph a natural biological leaf specimen.",
            "foliage_ratio": round(total_leaf_ratio, 3),
            "green_ratio": round(green_ratio, 3),
            "sharpness": round(sharpness, 1),
            "brightness": round(mean_brightness, 1)
        }

    # 7. Semantic Leaf vs. Green Fruit / Object Verification (Zero-shot CLIP + morphology fallback)
    clip_res = _clip_leaf_score(rgb)
    leaf_conf = None
    if clip_res is not None:
        leaf_prob, top_nl_label, top_nl_prob = clip_res
        leaf_conf = round(leaf_prob, 3)
        if leaf_prob < 0.55:
            return {
                "is_valid_leaf": False,
                "code": "NON_LEAF_FRUIT_OR_OBJECT",
                "reason": (
                    f"This looks like a {top_nl_label} rather than a plant leaf "
                    f"(leaf match only {round(leaf_prob * 100)}%). "
                    "AgriVision only analyzes plant leaves — please upload a clear close-up photo of a crop leaf."
                ),
                "foliage_ratio": round(total_leaf_ratio, 3),
                "green_ratio": round(green_ratio, 3),
                "sharpness": round(sharpness, 1),
                "brightness": round(mean_brightness, 1),
                "leaf_confidence": leaf_conf,
            }
    else:
        # Offline fallback: reject smooth rounded green objects (e.g., fruits/balls) lacking foliar venation
        erode_k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
        interior = cv2.erode(clean_green, erode_k)
        if np.count_nonzero(interior) > 50 and contours:
            c = max(contours, key=cv2.contourArea)
            c_area = cv2.contourArea(c)
            c_perim = cv2.arcLength(c, True)
            circularity = float(4 * np.pi * c_area / (c_perim ** 2 + 1e-6))
            hull = cv2.convexHull(c)
            solidity = float(c_area / (cv2.contourArea(hull) + 1e-6))
            clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(gray)
            sx = cv2.Sobel(clahe, cv2.CV_64F, 1, 0, ksize=3)
            sy = cv2.Sobel(clahe, cv2.CV_64F, 0, 1, ksize=3)
            grad_mean = float(np.mean(np.sqrt(sx ** 2 + sy ** 2)[interior > 0]))
            if grad_mean < 52.0 and circularity > 0.70 and solidity > 0.92:
                return {
                    "is_valid_leaf": False,
                    "code": "NON_LEAF_FRUIT_OR_OBJECT",
                    "reason": "Rounded smooth green object or fruit detected without foliar leaf venation. Please upload a clear photo of a plant leaf.",
                    "foliage_ratio": round(total_leaf_ratio, 3),
                    "green_ratio": round(green_ratio, 3),
                    "sharpness": round(sharpness, 1),
                    "brightness": round(mean_brightness, 1),
                }

    res = {
        "is_valid_leaf": True,
        "code": "VALID_LEAF",
        "reason": "Plant leaf verified successfully.",
        "foliage_ratio": round(total_leaf_ratio, 3),
        "green_ratio": round(green_ratio, 3),
        "sharpness": round(sharpness, 1),
        "brightness": round(mean_brightness, 1)
    }
    if leaf_conf is not None:
        res["leaf_confidence"] = leaf_conf
    return res
