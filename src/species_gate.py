"""
Species Identification, 38-Class Support Gate, and Species-Constrained Disease Inference.

Pipeline order:
1. Botanical leaf verification (src.leaf_validator.validate_leaf_image)
2. Species identification & 38-class training dataset support check
   - Rejects unsupported plant species with UNSUPPORTED_PLANT_MESSAGE
   - Rejects ambiguous/uncertain images with UNCERTAIN_IMAGE_MESSAGE
3. Species-constrained disease classification + Grad-CAM explainability
"""

from typing import Any, Dict, List, Optional, Tuple
import threading
import io
import base64
import time

import numpy as np
from PIL import Image
import torch
import torch.nn.functional as F

from src.config import DEVICE, UNSUPPORTED_PLANT_MESSAGE, UNCERTAIN_IMAGE_MESSAGE
from src.dataset import get_transforms
from src.explainability import GradCAM, overlay_heatmap, get_diagnosis_report
from src.leaf_validator import validate_leaf_image, get_shared_clip
from src.segmentation import segment_leaf_hsv, segment_leaf_otsu

# Readable descriptions for the 14 PlantVillage species present in the 38-class model
SUPPORTED_SPECIES_DESCRIPTIONS: Dict[str, str] = {
    "Apple": "apple tree leaf",
    "Blueberry": "blueberry bush leaf",
    "Cherry_(including_sour)": "cherry tree leaf",
    "Corn_(maize)": "corn or maize leaf",
    "Grape": "grapevine leaf",
    "Orange": "orange citrus tree leaf",
    "Peach": "peach tree leaf",
    "Pepper,_bell": "bell pepper plant leaf",
    "Potato": "potato plant leaf",
    "Raspberry": "raspberry plant leaf",
    "Soybean": "soybean plant leaf",
    "Squash": "squash or pumpkin plant leaf",
    "Strawberry": "strawberry plant leaf",
    "Tomato": "tomato plant leaf",
}

SUPPORTED_SPECIES_DISPLAY: Dict[str, str] = {
    "Apple": "Apple",
    "Blueberry": "Blueberry",
    "Cherry_(including_sour)": "Cherry",
    "Corn_(maize)": "Corn (Maize)",
    "Grape": "Grape",
    "Orange": "Orange (Citrus)",
    "Peach": "Peach",
    "Pepper,_bell": "Bell Pepper",
    "Potato": "Potato",
    "Raspberry": "Raspberry",
    "Soybean": "Soybean",
    "Squash": "Squash",
    "Strawberry": "Strawberry",
    "Tomato": "Tomato",
}

# Common plant species NOT included in the 38 PlantVillage classes
UNSUPPORTED_SPECIES_DESCRIPTIONS: Dict[str, str] = {
    "Banana": "banana plant leaf",
    "Mango": "mango tree leaf",
    "Rose": "rose plant leaf",
    "Hibiscus": "hibiscus plant leaf",
    "Mint / Basil": "mint or basil herb leaf",
    "Oak": "oak tree leaf",
    "Maple": "maple tree leaf",
    "Monstera / Pothos": "monstera or pothos houseplant leaf",
    "Fern": "fern frond leaf",
    "Palm / Coconut": "palm or coconut frond leaf",
    "Neem / Curry Leaf": "neem or curry tree leaf",
    "Rice / Wheat": "rice or wheat cereal grass leaf",
    "Cucumber / Melon": "cucumber or watermelon leaf",
    "Cotton": "cotton plant leaf",
    "Papaya": "papaya tree leaf",
    "Guava": "guava tree leaf",
    "Sunflower": "sunflower plant leaf",
    "Aloe / Succulent": "aloe vera or succulent leaf",
    "Pine / Conifer": "pine or conifer needles",
    "Eucalyptus / Willow": "eucalyptus or willow leaf",
    "Spinach / Cabbage": "spinach, lettuce, or cabbage leaf",
    "Eggplant / Okra": "eggplant or okra plant leaf",
    "Tea / Coffee": "tea or coffee plant leaf",
    "Sugarcane / Bamboo": "sugarcane or bamboo leaf",
}

_SPECIES_TEMPLATES = [
    "a close-up photograph of a {d}",
    "a photo of a {d}, healthy or diseased",
    "a botanical leaf specimen of a {d}",
]

_HEALTH_PROMPTS = {
    "healthy": [
        "a healthy green plant leaf with no disease spots",
        "a vigorous green crop leaf without lesions or blight",
    ],
    "diseased": [
        "a diseased plant leaf with brown spots, blight, rust, mildew, or yellow lesions",
        "an infected plant leaf showing necrosis, chlorosis, or fungal spots",
    ],
}

_CLIP_SPECIES_LOCK = threading.Lock()
_CLIP_SPECIES_CACHE: Dict[str, Any] = {"ready": False, "available": False}


def _ensure_clip_species_cache() -> bool:
    if _CLIP_SPECIES_CACHE["ready"]:
        return _CLIP_SPECIES_CACHE["available"]

    with _CLIP_SPECIES_LOCK:
        if _CLIP_SPECIES_CACHE["ready"]:
            return _CLIP_SPECIES_CACHE["available"]

        clip_info = get_shared_clip()
        if clip_info is None:
            _CLIP_SPECIES_CACHE.update({"ready": True, "available": False})
            return False

        try:
            torch_mod = clip_info["torch"]
            model = clip_info["model"]
            tokenizer = clip_info["tokenizer"]

            def _encode_group(descriptions: Dict[str, str]) -> Tuple[List[str], torch.Tensor]:
                names = list(descriptions.keys())
                vecs = []
                with torch_mod.no_grad():
                    for key in names:
                        prompts = [t.format(d=descriptions[key]) for t in _SPECIES_TEMPLATES]
                        feats = model.encode_text(tokenizer(prompts))
                        feats = feats / feats.norm(dim=-1, keepdim=True)
                        c = feats.mean(dim=0)
                        vecs.append(c / c.norm())
                return names, torch_mod.stack(vecs, dim=0)

            sup_names, sup_mat = _encode_group(SUPPORTED_SPECIES_DESCRIPTIONS)
            unsup_names, unsup_mat = _encode_group(UNSUPPORTED_SPECIES_DESCRIPTIONS)

            health_vecs = []
            with torch_mod.no_grad():
                for key in ("healthy", "diseased"):
                    feats = model.encode_text(tokenizer(_HEALTH_PROMPTS[key]))
                    feats = feats / feats.norm(dim=-1, keepdim=True)
                    c = feats.mean(dim=0)
                    health_vecs.append(c / c.norm())
            health_mat = torch_mod.stack(health_vecs, dim=0)

            _CLIP_SPECIES_CACHE.update({
                "ready": True,
                "available": True,
                "torch": torch_mod,
                "model": model,
                "preprocess": clip_info["preprocess"],
                "sup_names": sup_names,
                "sup_mat": sup_mat,
                "unsup_names": unsup_names,
                "unsup_mat": unsup_mat,
                "health_mat": health_mat,
            })
        except Exception:
            _CLIP_SPECIES_CACHE.update({"ready": True, "available": False})

    return _CLIP_SPECIES_CACHE["available"]


def _clip_species_scores(pil_image: Image.Image, candidate_species: str) -> Optional[Dict[str, Any]]:
    """Compares candidate supported species against unsupported species & health state via CLIP."""
    if not _ensure_clip_species_cache():
        return None
    if candidate_species not in _CLIP_SPECIES_CACHE["sup_names"]:
        return None

    torch_mod = _CLIP_SPECIES_CACHE["torch"]
    model = _CLIP_SPECIES_CACHE["model"]
    preprocess = _CLIP_SPECIES_CACHE["preprocess"]
    sup_names = _CLIP_SPECIES_CACHE["sup_names"]
    sup_mat = _CLIP_SPECIES_CACHE["sup_mat"]
    unsup_names = _CLIP_SPECIES_CACHE["unsup_names"]
    unsup_mat = _CLIP_SPECIES_CACHE["unsup_mat"]
    health_mat = _CLIP_SPECIES_CACHE["health_mat"]

    img_t = preprocess(pil_image).unsqueeze(0)
    with torch_mod.no_grad():
        imf = model.encode_image(img_t)
        imf = imf / imf.norm(dim=-1, keepdim=True)
        sup_sims = (imf @ sup_mat.T)[0].cpu().numpy()
        unsup_sims = (imf @ unsup_mat.T)[0].cpu().numpy()
        health_probs = (100.0 * imf @ health_mat.T)[0].softmax(dim=-1).cpu().numpy()

    cand_idx = sup_names.index(candidate_species)
    cand_sim = float(sup_sims[cand_idx])
    best_unsup_idx = int(np.argmax(unsup_sims))
    best_unsup_name = unsup_names[best_unsup_idx]
    best_unsup_sim = float(unsup_sims[best_unsup_idx])

    comp_logits = np.concatenate([[cand_sim], unsup_sims]) * 100.0
    comp_probs = np.exp(comp_logits - comp_logits.max())
    comp_probs /= comp_probs.sum()
    pair_unsup_prob = float(1.0 / (1.0 + np.exp(-100.0 * (best_unsup_sim - cand_sim))))

    return {
        "cand_sim": round(cand_sim, 4),
        "best_unsupported_species": best_unsup_name,
        "best_unsupported_sim": round(best_unsup_sim, 4),
        "cand_vs_unsupported_prob": round(float(comp_probs[0]), 4),
        "unsupported_vs_cand_prob": round(float(comp_probs[1 + best_unsup_idx]), 4),
        "pairwise_unsupported_prob": round(pair_unsup_prob, 4),
        "clip_healthy_prob": round(float(health_probs[0]), 4),
        "clip_diseased_prob": round(float(health_probs[1]), 4),
    }


def build_species_index(class_names: List[str]) -> Dict[str, List[int]]:
    """Groups class indices by plant species prefix from the checkpoint's trained classes."""
    mapping: Dict[str, List[int]] = {}
    for idx, cls in enumerate(class_names):
        species = cls.split("___")[0] if "___" in cls else cls
        mapping.setdefault(species, []).append(idx)
    return mapping


def _build_tta_views(pil_image: Image.Image) -> List[Image.Image]:
    """Generates multi-view representations (original, horizontal flip, 80% center crop)."""
    w, h = pil_image.size
    crop_box = (int(w * 0.1), int(h * 0.1), int(w * 0.9), int(h * 0.9))
    return [
        pil_image,
        pil_image.transpose(Image.FLIP_LEFT_RIGHT),
        pil_image.crop(crop_box),
    ]


def identify_and_verify_species(
    pil_image: Image.Image,
    model: torch.nn.Module,
    class_names: List[str],
    transform=None,
    device: str = DEVICE,
) -> Dict[str, Any]:
    """
    Stage 2: Identifies the plant species and checks whether it belongs to the model's
    trained classes before running disease classification.
    """
    if transform is None:
        transform = get_transforms(is_train=False)

    species_to_indices = build_species_index(class_names)
    views = _build_tta_views(pil_image)
    batch = torch.stack([transform(v) for v in views], dim=0).to(device)

    with torch.no_grad():
        logits = model(batch)
        probs = F.softmax(logits, dim=1)

    avg_probs = probs.mean(dim=0).cpu().numpy()
    orig_logits = logits[0].cpu()
    max_logit = float(orig_logits.max().item())
    num_classes = max(len(class_names), 2)
    norm_entropy = float(
        -np.sum(avg_probs * np.log(avg_probs + 1e-12)) / np.log(num_classes)
    )

    species_probs = sorted(
        (
            (sp, float(np.sum(avg_probs[idxs])))
            for sp, idxs in species_to_indices.items()
        ),
        key=lambda x: x[1],
        reverse=True,
    )

    top_species, top_species_prob = species_probs[0]
    second_species_prob = species_probs[1][1] if len(species_probs) > 1 else 0.0
    species_margin = top_species_prob - second_species_prob

    view_species = [
        class_names[int(torch.argmax(probs[v]).item())].split("___")[0]
        for v in range(len(views))
    ]
    tta_agreement = sum(1 for s in view_species if s == top_species)

    display_species = SUPPORTED_SPECIES_DISPLAY.get(
        top_species, top_species.replace("_", " ").strip()
    )

    diagnostics: Dict[str, Any] = {
        "candidate_species": top_species,
        "candidate_species_display": display_species,
        "species_probability": round(top_species_prob, 4),
        "species_margin": round(species_margin, 4),
        "max_logit": round(max_logit, 3),
        "normalized_entropy": round(norm_entropy, 4),
        "tta_species_agreement": f"{tta_agreement}/{len(views)}",
    }

    # Explicit membership check against trained classes
    if top_species not in species_to_indices:
        return {
            "status": "unsupported_species",
            "supported": False,
            "code": "UNSUPPORTED_SPECIES",
            "reason": UNSUPPORTED_PLANT_MESSAGE,
            "diagnostics": diagnostics,
            "avg_probs": avg_probs,
        }

    # Cross-check with CLIP against unsupported plant species
    clip_scores = _clip_species_scores(pil_image, top_species)
    if clip_scores is not None:
        diagnostics["clip_species_check"] = clip_scores
        unsup_prob = clip_scores["unsupported_vs_cand_prob"]
        pair_unsup_prob = clip_scores["pairwise_unsupported_prob"]
        cand_sim = clip_scores["cand_sim"]

        # Strong unsupported-species match (e.g. Banana, Mint, Monstera, Oak, Maple, Neem)
        if unsup_prob >= 0.58:
            diagnostics["detected_unsupported_species"] = clip_scores["best_unsupported_species"]
            return {
                "status": "unsupported_species",
                "supported": False,
                "code": "UNSUPPORTED_SPECIES",
                "reason": UNSUPPORTED_PLANT_MESSAGE,
                "diagnostics": diagnostics,
                "avg_probs": avg_probs,
            }

        # Pairwise unsupported-species preference paired with low candidate similarity & CNN OOD signals
        if (
            pair_unsup_prob >= 0.72
            and cand_sim < 0.25
            and (max_logit < 9.0 or norm_entropy > 0.18 or top_species_prob < 0.80)
        ):
            diagnostics["detected_unsupported_species"] = clip_scores["best_unsupported_species"]
            return {
                "status": "unsupported_species",
                "supported": False,
                "code": "UNSUPPORTED_SPECIES",
                "reason": UNSUPPORTED_PLANT_MESSAGE,
                "diagnostics": diagnostics,
                "avg_probs": avg_probs,
            }

    # Uncertainty check: do not guess if species identification is ambiguous
    if (
        tta_agreement < 2
        or top_species_prob < 0.52
        or species_margin < 0.22
        or max_logit < 5.0
        or norm_entropy > 0.36
    ):
        return {
            "status": "uncertain",
            "supported": False,
            "code": "UNCERTAIN_IDENTIFICATION",
            "reason": UNCERTAIN_IMAGE_MESSAGE,
            "diagnostics": diagnostics,
            "avg_probs": avg_probs,
        }

    return {
        "status": "supported_species",
        "supported": True,
        "code": "SUPPORTED_SPECIES",
        "verified_species": top_species,
        "verified_species_display": display_species,
        "species_indices": species_to_indices[top_species],
        "diagnostics": diagnostics,
        "avg_probs": avg_probs,
    }


def _check_condition_coverage(
    verified_species: str,
    species_class_names: List[str],
    quality: Dict[str, Any],
    species_result: Dict[str, Any],
) -> Optional[str]:
    """
    Ensures the observed leaf condition is covered by the trained classes for that species.
    For example, Blueberry/Raspberry/Soybean only have 'healthy' in the 38-class dataset;
    a visibly diseased leaf on those species cannot be evaluated as healthy.
    """
    conditions = [c.split("___")[1] for c in species_class_names if "___" in c]
    if len(conditions) == 1 and "healthy" in conditions[0].lower():
        morph = quality.get("morphology") or {}
        lesion_ratio = float(morph.get("yellow_ratio", 0.0)) + float(morph.get("brown_ratio", 0.0))
        clip_check = (species_result.get("diagnostics") or {}).get("clip_species_check") or {}
        diseased_prob = float(clip_check.get("clip_diseased_prob", 0.0))
        healthy_prob = float(clip_check.get("clip_healthy_prob", 1.0))

        if (diseased_prob - healthy_prob > 0.25 and diseased_prob >= 0.62) or (
            lesion_ratio > 0.22 and diseased_prob >= 0.50
        ):
            return UNSUPPORTED_PLANT_MESSAGE

    return None


def _rejection_response(
    *,
    is_leaf: bool,
    code: str,
    reason: str,
    error_label: str,
    quality: Dict[str, Any],
    start_time: float,
    species_diagnostics: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    resp: Dict[str, Any] = {
        "success": False,
        "is_leaf": is_leaf,
        "error": error_label,
        "message": reason,
        "reason": reason,
        "code": code,
        "quality_metrics": quality,
        "plant": None,
        "condition": None,
        "is_healthy": None,
        "confidence": 0.0,
        "remedy": reason,
        "top3_predictions": [],
        "inference_latency_ms": round(elapsed_ms, 2),
        "gradcam_heatmap_base64": None,
    }
    if species_diagnostics is not None:
        resp["species_verification"] = species_diagnostics
    return resp


def _apply_segmentation(pil_image: Image.Image, seg_method: str) -> Image.Image:
    if seg_method == "none":
        return pil_image
    img_np = np.array(pil_image)
    if seg_method == "hsv":
        processed_np, _ = segment_leaf_hsv(img_np)
        return Image.fromarray(processed_np)
    if seg_method == "otsu":
        processed_np, _ = segment_leaf_otsu(img_np)
        return Image.fromarray(processed_np)
    return pil_image


def diagnose_leaf_pipeline(
    pil_image: Image.Image,
    model: torch.nn.Module,
    class_names: List[str],
    include_heatmap: bool = True,
    seg_method: str = "none",
    device: str = DEVICE,
) -> Dict[str, Any]:
    """
    Executes the full gated leaf diagnostic pipeline:
      Stage 1: Leaf Verification
      Stage 2: Plant Species Identification & 38-Class Support Gate
      Stage 3: Species-Constrained Disease Classification + Grad-CAM
    """
    start_time = time.perf_counter()

    # Stage 1: Botanical Leaf Verification
    quality = validate_leaf_image(pil_image)
    if not quality["is_valid_leaf"]:
        return _rejection_response(
            is_leaf=False,
            code=quality["code"],
            reason=quality["reason"],
            error_label="Uncertain leaf image" if quality["code"] == "UNCERTAIN_LEAF" else "Non-leaf image detected",
            quality=quality,
            start_time=start_time,
        )

    input_pil = _apply_segmentation(pil_image, seg_method)
    transform = get_transforms(is_train=False)

    # Stage 2: Species Identification & 38-Class Support Gate (BEFORE disease classification)
    species_res = identify_and_verify_species(
        input_pil, model=model, class_names=class_names, transform=transform, device=device
    )

    if not species_res["supported"]:
        code = species_res["code"]
        err_label = (
            "Unsupported plant species"
            if code == "UNSUPPORTED_SPECIES"
            else "Uncertain plant identification"
        )
        return _rejection_response(
            is_leaf=True,
            code=code,
            reason=species_res["reason"],
            error_label=err_label,
            quality=quality,
            start_time=start_time,
            species_diagnostics=species_res["diagnostics"],
        )

    verified_species = species_res["verified_species"]
    species_indices = species_res["species_indices"]
    species_class_names = [class_names[i] for i in species_indices]

    coverage_msg = _check_condition_coverage(
        verified_species, species_class_names, quality, species_res
    )
    if coverage_msg is not None:
        return _rejection_response(
            is_leaf=True,
            code="UNSUPPORTED_SPECIES",
            reason=coverage_msg,
            error_label="Unsupported disease category",
            quality=quality,
            start_time=start_time,
            species_diagnostics=species_res["diagnostics"],
        )

    # Stage 3: Disease Classification (restricted to the verified species' trained classes)
    avg_probs = species_res["avg_probs"]
    species_subset_probs = np.array([float(avg_probs[i]) for i in species_indices], dtype=np.float64)
    subset_sum = float(np.sum(species_subset_probs))
    within_probs = species_subset_probs / max(subset_sum, 1e-12)

    sorted_local = np.argsort(within_probs)[::-1]
    best_local = int(sorted_local[0])
    pred_idx = species_indices[best_local]
    pred_class = class_names[pred_idx]
    confidence = float(avg_probs[pred_idx])
    within_conf = float(within_probs[best_local])
    within_second = float(within_probs[sorted_local[1]]) if len(sorted_local) > 1 else 0.0

    # Check within-species disease uncertainty when multiple conditions exist
    if len(species_indices) > 1 and (within_conf < 0.55 or (within_conf - within_second) < 0.12):
        return _rejection_response(
            is_leaf=True,
            code="UNCERTAIN_IDENTIFICATION",
            reason=UNCERTAIN_IMAGE_MESSAGE,
            error_label="Uncertain disease identification",
            quality=quality,
            start_time=start_time,
            species_diagnostics=species_res["diagnostics"],
        )

    report = get_diagnosis_report(pred_class, confidence)

    # Grad-CAM targeted to the verified class index
    heatmap_base64 = None
    if include_heatmap:
        input_tensor = transform(input_pil).unsqueeze(0).to(device)
        cam = GradCAM(model)
        try:
            heatmap, _, _ = cam.generate_heatmap(input_tensor, target_class_idx=pred_idx)
        finally:
            cam.remove_hooks()
        overlaid_pil, _ = overlay_heatmap(pil_image, heatmap, alpha=0.45)
        buffer = io.BytesIO()
        overlaid_pil.save(buffer, format="JPEG", quality=90)
        heatmap_base64 = base64.b64encode(buffer.getvalue()).decode("utf-8")

    # Top-3 predictions within verified species (or global fallback up to 3)
    top_indices = [species_indices[i] for i in sorted_local[:3]]
    top3_list = [
        {"class": class_names[i], "probability": float(avg_probs[i])}
        for i in top_indices
    ]

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0

    return {
        "success": True,
        "is_leaf": True,
        "code": "DIAGNOSIS_COMPLETE",
        "plant": report["plant"],
        "condition": report["condition"],
        "is_healthy": report["is_healthy"],
        "confidence": round(confidence, 4),
        "remedy": report["remedy"],
        "top3_predictions": top3_list,
        "inference_latency_ms": round(elapsed_ms, 2),
        "gradcam_heatmap_base64": heatmap_base64,
        "quality_metrics": quality,
        "species_verification": species_res["diagnostics"],
    }
