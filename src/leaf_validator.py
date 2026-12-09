"""
Botanical Leaf and Foliage Quality Gate
Validates whether an uploaded image contains a legitimate plant leaf before running CNN pathology inference.
Filters out:
- Fruits, vegetables, flowers, stems/branches, and grass/lawn scenes
- Non-leaf objects (cars, electronics, furniture, walls, illustrations, backgrounds)
- People, selfies, faces, skin tones, and insects
- Extreme blur, underexposure, overexposure, and blank screens
- Synthetic/artificial flat color graphics

Allows genuine diseased leaves even when heavily chlorotic (yellow), necrotic (brown), or lesion-damaged.
"""

from typing import Dict, Any, Union, Optional, Tuple
from pathlib import Path
import threading
import numpy as np
import cv2
from PIL import Image

_CLIP_LOCK = threading.Lock()
_CLIP_STATE: Dict[str, Any] = {"initialized": False, "available": False}

# Balanced category prompt groups; averaged & normalized per category to avoid prompt-count bias.
_CATEGORY_PROMPTS: Dict[str, list] = {
    "leaf": [
        "a close-up photo of a single plant leaf",
        "a photo of a green plant leaf showing veins and leaf blade",
        "a photo of a diseased plant leaf with yellow spots, brown lesions, or blight",
        "a photo of a yellow, brown, or damaged crop leaf",
        "a botanical photograph of a tree or vegetable leaf",
    ],
    "fruit": [
        "a close-up photo of a whole fruit such as an apple, tomato, orange, peach, grape, strawberry, cherry, blueberry, raspberry, guava, or mango",
        "a photo of fresh ripe or unripe fruit",
    ],
    "vegetable": [
        "a photo of a vegetable or produce such as a bell pepper, cucumber, potato tuber, corn cob, or squash",
    ],
    "flower": [
        "a close-up photo of a flower, blossom, or colorful petals",
        "a photo of a blooming flower with petals and stamens",
    ],
    "stem_branch": [
        "a photo of a plant stem, woody branch, twig, or tree bark without leaves",
    ],
    "grass_lawn": [
        "a photo of grass blades, green lawn turf, weeds, or moss",
    ],
    "illustration": [
        "a vintage botanical illustration, drawing, diagram, or microscope slide",
    ],
    "person_animal": [
        "a photo of a person, human hand, face, skin, insect, or animal",
    ],
    "object_surface": [
        "a photo of an everyday object, electronics, vehicle, building, brick wall, wood desk, concrete floor, or fabric",
    ],
    "graphic_noise": [
        "a flat solid color graphic, cartoon drawing, screenshot, or random noise texture",
    ],
}

_CATEGORY_LABELS = {
    "fruit": "fruit",
    "vegetable": "vegetable or produce",
    "flower": "flower or petals",
    "stem_branch": "plant stem, branch, or bark",
    "grass_lawn": "grass or lawn scene",
    "illustration": "illustration or microscope image",
    "person_animal": "person, hand, insect, or animal",
    "object_surface": "non-plant object or surface",
    "graphic_noise": "synthetic graphic or noise texture",
}


def warm_leaf_clip_gate() -> bool:
    """Lazy-loads the zero-shot CLIP leaf-vs-non-leaf verifier once."""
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

            cat_names = list(_CATEGORY_PROMPTS.keys())
            cat_centroids = []
            with torch.no_grad():
                for cat in cat_names:
                    tokens = tokenizer(_CATEGORY_PROMPTS[cat])
                    feats = model.encode_text(tokens)
                    feats = feats / feats.norm(dim=-1, keepdim=True)
                    centroid = feats.mean(dim=0)
                    centroid = centroid / centroid.norm()
                    cat_centroids.append(centroid)
                cat_matrix = torch.stack(cat_centroids, dim=0)

            _CLIP_STATE.update({
                "initialized": True,
                "available": True,
                "model": model,
                "preprocess": preprocess,
                "tokenizer": tokenizer,
                "cat_names": cat_names,
                "cat_matrix": cat_matrix,
                "torch": torch,
            })
        except Exception:
            _CLIP_STATE.update({"initialized": True, "available": False})

    return _CLIP_STATE["available"]


def get_shared_clip() -> Optional[Dict[str, Any]]:
    """Returns shared CLIP model, preprocess, tokenizer, and torch module if available."""
    if not warm_leaf_clip_gate():
        return None
    return {
        "model": _CLIP_STATE["model"],
        "preprocess": _CLIP_STATE["preprocess"],
        "tokenizer": _CLIP_STATE["tokenizer"],
        "torch": _CLIP_STATE["torch"],
    }


def _clip_leaf_score(rgb: np.ndarray) -> Optional[Tuple[float, str, float, str]]:
    """
    Returns (leaf_probability, top_non_leaf_label, top_non_leaf_prob, top_category)
    or None if CLIP is unavailable.
    """
    if not warm_leaf_clip_gate():
        return None
    torch = _CLIP_STATE["torch"]
    model = _CLIP_STATE["model"]
    preprocess = _CLIP_STATE["preprocess"]
    cat_names = _CLIP_STATE["cat_names"]
    cat_matrix = _CLIP_STATE["cat_matrix"]

    pil_img = Image.fromarray(rgb)
    img_t = preprocess(pil_img).unsqueeze(0)
    with torch.no_grad():
        img_feats = model.encode_image(img_t)
        img_feats = img_feats / img_feats.norm(dim=-1, keepdim=True)
        logits = (100.0 * img_feats @ cat_matrix.T)[0]
        probs = logits.softmax(dim=-1).detach().cpu().numpy()

    leaf_idx = cat_names.index("leaf")
    leaf_prob = float(probs[leaf_idx])
    top_idx = int(np.argmax(probs))
    top_cat = cat_names[top_idx]

    non_leaf_indices = [i for i in range(len(cat_names)) if i != leaf_idx]
    best_nl_idx = max(non_leaf_indices, key=lambda i: float(probs[i]))
    best_nl_cat = cat_names[best_nl_idx]
    best_nl_prob = float(probs[best_nl_idx])
    return leaf_prob, _CATEGORY_LABELS.get(best_nl_cat, best_nl_cat), best_nl_prob, top_cat


def _make_rejection(
    code: str,
    reason: str,
    foliage_ratio: float = 0.0,
    green_ratio: float = 0.0,
    sharpness: float = 0.0,
    brightness: float = 0.0,
    leaf_confidence: Optional[float] = None,
    morphology: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    res: Dict[str, Any] = {
        "is_valid_leaf": False,
        "code": code,
        "reason": reason,
        "foliage_ratio": round(float(foliage_ratio), 3),
        "green_ratio": round(float(green_ratio), 3),
        "sharpness": round(float(sharpness), 1),
        "brightness": round(float(brightness), 1),
    }
    if leaf_confidence is not None:
        res["leaf_confidence"] = round(float(leaf_confidence), 3)
    if morphology is not None:
        res["morphology"] = morphology
    return res


def validate_leaf_image(
    image_input: Union[Image.Image, np.ndarray, str, Path],
    min_green_ratio: float = 0.0,
    min_foliage_ratio: float = 0.10,
    min_sharpness: float = 8.0,
    min_component_ratio: float = 0.04,
) -> Dict[str, Any]:
    """
    Validates whether an input image contains an authentic plant leaf.
    Uses image clarity, inclusive foliar tissue (green + yellow chlorosis + brown necrosis),
    leaf blade morphology/venation, and zero-shot CLIP category verification.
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
            return _make_rejection(
                "INVALID_INPUT",
                "Unsupported image format or empty input provided.",
            )
    except Exception as read_err:
        return _make_rejection("READ_ERROR", f"Could not decode image: {str(read_err)}")

    h, w = rgb.shape[:2]
    total_pixels = h * w

    if w < 32 or h < 32:
        return _make_rejection(
            "TOO_SMALL",
            "Image resolution is too low. Please upload a clear photo of at least 200x200 pixels.",
        )

    # 2. Luminance & Contrast Check
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    mean_brightness = float(np.mean(gray))
    std_brightness = float(np.std(gray))

    if mean_brightness < 20.0:
        return _make_rejection(
            "TOO_DARK",
            "Image is too dark (underexposed). Please capture the leaf under natural daytime or indoor lighting.",
            brightness=mean_brightness,
        )

    if mean_brightness > 250.0:
        return _make_rejection(
            "OVEREXPOSED",
            "Image is washed out (overexposed). Please avoid direct camera flash or harsh reflection.",
            brightness=mean_brightness,
        )

    if std_brightness < 6.0:
        return _make_rejection(
            "NO_CONTRAST",
            "Image appears blank or has no discernible features.",
            brightness=mean_brightness,
        )

    # 3. Blur / Sharpness Check
    laplacian = cv2.Laplacian(gray, cv2.CV_64F)
    sharpness = float(laplacian.var())
    if sharpness < min_sharpness:
        return _make_rejection(
            "BLURRY",
            "Image is blurry or out of focus. Please hold the camera steady and focus on the leaf.",
            sharpness=sharpness,
            brightness=mean_brightness,
        )

    # 4. Inclusive Botanical Tissue & Non-Plant Color Analysis
    # Supports healthy green, chlorotic yellow, and necrotic brown/tan diseased leaves.
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)

    mask_green = cv2.inRange(hsv, (25, 25, 25), (88, 255, 255))
    mask_yellow = cv2.inRange(hsv, (16, 30, 35), (25, 255, 255))
    mask_brown = cv2.inRange(hsv, (8, 25, 20), (16, 255, 215))

    # Anti-leaf non-plant color detectors
    mask_blue = cv2.inRange(hsv, (95, 35, 40), (135, 255, 255))
    mask_magenta = cv2.inRange(hsv, (135, 35, 40), (175, 255, 255))
    ycrcb = cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb)
    mask_skin = cv2.inRange(ycrcb, (0, 133, 77), (255, 175, 127))

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    clean_green = cv2.morphologyEx(mask_green, cv2.MORPH_OPEN, kernel)
    clean_yellow = cv2.morphologyEx(mask_yellow, cv2.MORPH_OPEN, kernel)
    clean_brown = cv2.morphologyEx(mask_brown, cv2.MORPH_OPEN, kernel)

    clean_foliage = cv2.bitwise_or(clean_green, clean_yellow)
    combined_leaf = cv2.bitwise_or(clean_foliage, clean_brown)
    # Close small dark lesion holes inside the leaf blade
    combined_leaf_closed = cv2.morphologyEx(combined_leaf, cv2.MORPH_CLOSE, kernel, iterations=1)

    green_ratio = float(np.count_nonzero(clean_green) / total_pixels)
    yellow_ratio = float(np.count_nonzero(clean_yellow) / total_pixels)
    brown_ratio = float(np.count_nonzero(clean_brown) / total_pixels)
    total_leaf_ratio = float(np.count_nonzero(combined_leaf_closed) / total_pixels)

    blue_ratio = float(np.count_nonzero(mask_blue) / total_pixels)
    skin_ratio = float(np.count_nonzero(mask_skin) / total_pixels)
    magenta_ratio = float(np.count_nonzero(mask_magenta) / total_pixels)

    # 4A. Person / Skin Detection (when not dominated by yellow/brown diseased leaf)
    if skin_ratio > 0.15 and green_ratio < 0.15 and yellow_ratio < 0.15:
        clip_res = _clip_leaf_score(rgb)
        if clip_res is not None and clip_res[3] in ("fruit", "vegetable", "flower"):
            _, nl_label, _, _ = clip_res
            return _make_rejection(
                "NON_LEAF_FRUIT_OR_OBJECT",
                f"This looks like a {nl_label} rather than a plant leaf. AgriVision only analyzes plant leaves — please upload a clear photo of a crop leaf.",
                total_leaf_ratio, green_ratio, sharpness, mean_brightness, leaf_confidence=clip_res[0],
            )
        # Allow severely browned/yellowed leaves on warm-toned backgrounds when CLIP overwhelmingly confirms leaf
        if not (clip_res is not None and clip_res[3] == "leaf" and clip_res[0] >= 0.96 and clip_res[2] < 0.02):
            return _make_rejection(
                "PERSON_DETECTED",
                "A person or facial/skin features were detected. AgriVision only analyzes plant leaves.",
                total_leaf_ratio, green_ratio, sharpness, mean_brightness,
                leaf_confidence=clip_res[0] if clip_res else None,
            )

    # 4B. Predominant non-plant colors (Sky, blue car, purple/magenta graphics/flowers)
    if blue_ratio > 0.25 and total_leaf_ratio < 0.15:
        return _make_rejection(
            "NON_PLANT_OBJECT",
            "Blue/cyan object or sky detected without plant foliage. Please upload a plant leaf photo.",
            total_leaf_ratio, green_ratio, sharpness, mean_brightness,
        )

    if magenta_ratio > 0.20 and total_leaf_ratio < 0.15:
        return _make_rejection(
            "NON_PLANT_OBJECT",
            "Synthetic or non-botanical colors detected. Please upload an authentic plant leaf photo.",
            total_leaf_ratio, green_ratio, sharpness, mean_brightness,
        )

    # 4C. Optional min_green_ratio override (default 0.0 so yellow/brown diseased leaves pass)
    if min_green_ratio > 0.0 and green_ratio < min_green_ratio and (yellow_ratio + brown_ratio) < min_foliage_ratio:
        pct = round(green_ratio * 100, 1)
        return _make_rejection(
            "NO_LEAF_DETECTED",
            f"No plant leaf detected in the photo (foliage coverage is only {pct}%). Please center a crop leaf in the frame.",
            total_leaf_ratio, green_ratio, sharpness, mean_brightness,
        )

    # 5. Leaf Morphology & Texture Analysis
    contours, _ = cv2.findContours(combined_leaf_closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    largest_contour_area = max([cv2.contourArea(c) for c in contours], default=0.0)
    largest_component_ratio = float(largest_contour_area / total_pixels)
    foliage_pixels = max(np.count_nonzero(combined_leaf_closed), 1)
    component_dominance = float(largest_contour_area / foliage_pixels)
    significant_contours = [c for c in contours if cv2.contourArea(c) >= 0.002 * total_pixels]

    morphology_metrics: Dict[str, Any] = {
        "largest_component_ratio": round(largest_component_ratio, 3),
        "component_dominance": round(component_dominance, 3),
        "significant_components": len(significant_contours),
        "yellow_ratio": round(yellow_ratio, 3),
        "brown_ratio": round(brown_ratio, 3),
    }

    # Check if CLIP gives a clear semantic category first when foliage coverage is low or borderline
    clip_res = _clip_leaf_score(rgb)
    leaf_conf = round(clip_res[0], 3) if clip_res is not None else None

    if clip_res is not None:
        leaf_prob, top_nl_label, top_nl_prob, top_cat = clip_res
        if top_cat != "leaf":
            return _make_rejection(
                "NON_LEAF_FRUIT_OR_OBJECT",
                (
                    f"This looks like a {top_nl_label} rather than a plant leaf "
                    f"(leaf match {round(leaf_prob * 100)}%). "
                    "AgriVision only analyzes plant leaves — please upload a clear close-up photo of a crop leaf."
                ),
                total_leaf_ratio, green_ratio, sharpness, mean_brightness,
                leaf_confidence=leaf_conf, morphology=morphology_metrics,
            )
        margin = leaf_prob - top_nl_prob
        if leaf_prob < 0.62 or margin < 0.22:
            return _make_rejection(
                "UNCERTAIN_LEAF",
                "Could not clearly verify a single plant leaf in this photo. Please upload a clearer, close-up photograph of a crop leaf.",
                total_leaf_ratio, green_ratio, sharpness, mean_brightness,
                leaf_confidence=leaf_conf, morphology=morphology_metrics,
            )

    # Enforce foliar area & connected blade checks (even if CLIP passed or is offline)
    if total_leaf_ratio < min_foliage_ratio:
        # Allow a genuine severely pale/greyish-diseased leaf only if CLIP is highly confident (>0.75) AND coherent foreground exists
        if not (clip_res is not None and clip_res[0] >= 0.75 and total_leaf_ratio >= 0.04):
            pct = round(total_leaf_ratio * 100, 1)
            return _make_rejection(
                "NO_LEAF_DETECTED",
                f"Insufficient leaf area detected ({pct}% foliar coverage). Please take a closer photograph of the leaf.",
                total_leaf_ratio, green_ratio, sharpness, mean_brightness,
                leaf_confidence=leaf_conf, morphology=morphology_metrics,
            )

    if largest_component_ratio < min_component_ratio:
        if len(significant_contours) >= 15 and component_dominance < 0.28:
            return _make_rejection(
                "NON_LEAF_FRUIT_OR_OBJECT",
                "Scattered grass or distant foliage detected rather than a single leaf blade. Please upload a close-up photo of a single leaf.",
                total_leaf_ratio, green_ratio, sharpness, mean_brightness,
                leaf_confidence=leaf_conf, morphology=morphology_metrics,
            )
        return _make_rejection(
            "LEAF_TOO_SMALL",
            "Detected leaf is too small or scattered. Please take a closer photograph of the leaf blade.",
            total_leaf_ratio, green_ratio, sharpness, mean_brightness,
            leaf_confidence=leaf_conf, morphology=morphology_metrics,
        )

    # 6. Organic Texture Verification (Reject flat artificial color graphics)
    masked_pixels = rgb[combined_leaf_closed > 0]
    color_std = float(np.mean(np.std(masked_pixels, axis=0))) if len(masked_pixels) > 0 else 0.0
    if color_std < 6.0:
        return _make_rejection(
            "ARTIFICIAL_GRAPHIC",
            "Flat synthetic color graphic detected. Please photograph a natural biological leaf specimen.",
            total_leaf_ratio, green_ratio, sharpness, mean_brightness,
            leaf_confidence=leaf_conf, morphology=morphology_metrics,
        )

    # 7. Morphological Smooth Rounded Fruit / Object Check (always runs, vital when CLIP is offline)
    erode_k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
    interior = cv2.erode(combined_leaf_closed, erode_k)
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
        morphology_metrics["circularity"] = round(circularity, 3)
        morphology_metrics["solidity"] = round(solidity, 3)
        morphology_metrics["interior_gradient"] = round(grad_mean, 1)

        if grad_mean < 52.0 and circularity > 0.70 and solidity > 0.92:
            return _make_rejection(
                "NON_LEAF_FRUIT_OR_OBJECT",
                "Rounded smooth object or fruit detected without foliar leaf venation. Please upload a clear photo of a plant leaf.",
                total_leaf_ratio, green_ratio, sharpness, mean_brightness,
                leaf_confidence=leaf_conf, morphology=morphology_metrics,
            )

    res: Dict[str, Any] = {
        "is_valid_leaf": True,
        "code": "VALID_LEAF",
        "reason": "Plant leaf verified successfully.",
        "foliage_ratio": round(total_leaf_ratio, 3),
        "green_ratio": round(green_ratio, 3),
        "sharpness": round(sharpness, 1),
        "brightness": round(mean_brightness, 1),
        "morphology": morphology_metrics,
    }
    if leaf_conf is not None:
        res["leaf_confidence"] = leaf_conf
    return res
