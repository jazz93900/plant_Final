"""
FastAPI Inference REST API for Plant Leaf Disease Detection
Provides endpoints for health check, disease prediction, and Grad-CAM visual heatmaps.
"""

from pathlib import Path
import sys
import io
import time
import base64
import urllib.request
import json
from typing import List, Dict, Any, Optional
import cv2

# Add project root to sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from fastapi import FastAPI, UploadFile, File, Form, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel
from PIL import Image
import numpy as np
import torch
import torch.nn.functional as F

from src.config import CHECKPOINT_DIR, DEFAULT_CLASSES, DEVICE, UNCERTAIN_IMAGE_MESSAGE
from src.dataset import get_transforms
from src.segmentation import segment_leaf_hsv, segment_leaf_otsu
from src.leaf_validator import validate_leaf_image, warm_leaf_clip_gate
from src.species_gate import (
    diagnose_leaf_pipeline,
    identify_and_verify_species,
    build_species_index,
    _apply_segmentation,
    _check_condition_coverage,
)
from src.models import build_transfer_model, CustomCNN, CBAMCNN
from src.explainability import GradCAM, overlay_heatmap, get_diagnosis_report
from src.chatbot import (
    generate_initial_greeting,
    get_cached_tts_audio,
    load_tickets,
    run_chat_turn,
    save_ticket,
    synthesize_speech_base64,
    transcribe_audio_bytes,
)


app = FastAPI(
    title="AgriVision Disease Inference API",
    description="RESTful Inference Endpoint for Plant Foliar Pathology Detection & Grad-CAM XAI",
    version="1.0.0"
)

# Enable CORS for cross-origin requests (web apps, mobile frontends)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model state singleton
class ModelContainer:
    model = None
    class_names = DEFAULT_CLASSES
    arch_name = "mobilenet_v3"


container = ModelContainer()


def load_inference_model():
    """Loads trained checkpoint weights into memory once at startup."""
    ckpt_path = CHECKPOINT_DIR / f"{container.arch_name}_best.pth"
    if not ckpt_path.exists():
        ckpt_path = CHECKPOINT_DIR / "best_model.pth"

    if not ckpt_path.exists():
        raise FileNotFoundError(
            f"No trained model checkpoint found for '{container.arch_name}' in {CHECKPOINT_DIR}. "
            "Refusing to run inference with untrained weights."
        )

    ckpt = torch.load(ckpt_path, map_location=DEVICE)
    state_dict = ckpt.get("model_state_dict", ckpt)
    class_names = ckpt.get("class_names", DEFAULT_CLASSES)

    container.class_names = class_names

    if container.arch_name == "custom_cnn":
        model = CustomCNN(num_classes=len(class_names))
    elif container.arch_name == "cbam_cnn":
        model = CBAMCNN(num_classes=len(class_names))
    else:
        model = build_transfer_model(container.arch_name, num_classes=len(class_names), pretrained=False)

    model.load_state_dict(state_dict)
    model.to(DEVICE)
    model.eval()
    container.model = model
    print(f"[API] Loaded {container.arch_name} with {len(class_names)} classes on {DEVICE}")


@app.on_event("startup")
def startup_event():
    load_inference_model()
    warm_leaf_clip_gate()


@app.get("/", tags=["Info"])
def root():
    return {
        "service": "AgriVision Plant Leaf Disease Inference Service",
        "status": "online",
        "docs_url": "/docs",
        "predict_endpoint": "/predict",
        "health_endpoint": "/health"
    }


@app.get("/health", tags=["Monitoring"])
def health_check():
    return {
        "status": "healthy",
        "device": DEVICE,
        "architecture": container.arch_name,
        "classes_count": len(container.class_names),
        "supported_classes": container.class_names
    }


def read_image_from_upload(upload_file: UploadFile) -> Image.Image:
    """
    Safely parses an uploaded image whether it is:
    - Raw binary image bytes (JPEG, PNG, WEBP)
    - A base64 data URI (data:image/jpeg;base64,...)
    - An HTTP / HTTPS URL string
    """
    raw_bytes = upload_file.file.read()
    if not raw_bytes or len(raw_bytes) == 0:
        raise ValueError("Uploaded image file is empty (0 bytes received).")

    # If client passed an HTTP URL as text
    trimmed = raw_bytes.strip()
    if trimmed.startswith(b"http://") or trimmed.startswith(b"https://"):
        try:
            url_str = trimmed.decode("utf-8")
            req = urllib.request.Request(url_str, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                raw_bytes = resp.read()
        except Exception as fetch_err:
            raise ValueError(f"Could not download remote leaf image: {str(fetch_err)}")

    # If client passed a base64 Data URI
    elif b"base64," in raw_bytes[:100]:
        try:
            _, b64_data = raw_bytes.split(b"base64,", 1)
            raw_bytes = base64.b64decode(b64_data)
        except Exception as b64_err:
            raise ValueError(f"Invalid base64 image data: {str(b64_err)}")

    return Image.open(io.BytesIO(raw_bytes)).convert("RGB")


def _decode_base64_image(image_base64: str) -> Image.Image:
    raw_str = image_base64.strip()
    if "base64," in raw_str[:100]:
        _, raw_str = raw_str.split("base64,", 1)
    img_bytes = base64.b64decode(raw_str)
    return Image.open(io.BytesIO(img_bytes)).convert("RGB")


def _run_single_prediction(pil_image: Image.Image, include_heatmap: bool = True, seg_method: str = "none") -> Dict[str, Any]:
    if container.model is None:
        load_inference_model()

    return diagnose_leaf_pipeline(
        pil_image=pil_image,
        model=container.model,
        class_names=container.class_names,
        include_heatmap=include_heatmap,
        seg_method=seg_method,
        device=DEVICE,
    )


class Base64PredictRequest(BaseModel):
    image_base64: str
    include_heatmap: bool = True
    seg_method: str = "none"


class Base64ValidateRequest(BaseModel):
    image_base64: str


@app.post("/predict-json", tags=["Inference"])
def predict_leaf_disease_json(req: Base64PredictRequest):
    """Classifies a base64 / data-URI leaf photograph (ideal for mobile & web demos)."""
    try:
        pil_image = _decode_base64_image(req.image_base64)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid base64 image: {str(e)}")
    return _run_single_prediction(pil_image, include_heatmap=req.include_heatmap, seg_method=req.seg_method)


@app.post("/predict", tags=["Inference"])
def predict_leaf_disease(
    file: UploadFile = File(..., description="Image file of the plant leaf"),
    include_heatmap: bool = Query(True, description="Whether to compute and return Grad-CAM heatmap base64"),
    seg_method: str = Query("none", pattern="^(none|hsv|otsu)$", description="Background segmentation method")
):
    """
    Classifies a plant leaf photograph and optionally generates a Grad-CAM heatmap overlay.
    """
    try:
        pil_image = read_image_from_upload(file)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")

    return _run_single_prediction(pil_image, include_heatmap=include_heatmap, seg_method=seg_method)


def check_image_leaf_quality(pil_image: Image.Image) -> Dict[str, Any]:
    """
    Validates whether an uploaded image is an authentic plant leaf.
    Uses Botanical Leaf Quality Gate (HSV foliage, skin/object detection, blur & exposure).
    """
    quality = validate_leaf_image(pil_image)
    return {
        "is_proper": quality["is_valid_leaf"],
        "reason": quality["reason"],
        "code": quality["code"],
        "sharpness": quality["sharpness"],
        "vegetation_ratio": quality["foliage_ratio"],
        "green_ratio": quality["green_ratio"],
        "brightness": quality["brightness"],
        "details": quality
    }


@app.post("/validate-leaf", tags=["Validation"])
def validate_leaf(
    file: UploadFile = File(..., description="Single plant leaf photograph to validate")
):
    """
    Validates whether an uploaded photograph is a proper, clear plant leaf image.
    """
    try:
        pil_image = read_image_from_upload(file)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")

    return check_image_leaf_quality(pil_image)


@app.post("/validate-leaf-json", tags=["Validation"])
def validate_leaf_json(req: Base64ValidateRequest):
    """Validates a base64 / data-URI photograph through the leaf quality gate."""
    try:
        pil_image = _decode_base64_image(req.image_base64)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid base64 image: {str(e)}")

    return check_image_leaf_quality(pil_image)


@app.post("/predict-batch", tags=["Inference"])
def predict_batch_leaves(
    files: List[UploadFile] = File(..., description="List of at least 3 leaf images"),
    include_heatmaps: bool = Query(True, description="Whether to include Grad-CAM heatmaps"),
    seg_method: str = Query("none", pattern="^(none|hsv|otsu)$", description="Background segmentation method")
):
    """
    Evaluates multiple leaf photographs simultaneously (e.g. 3 views).
    Validates leaf propriety and supported-species membership before computing consensus disease diagnosis.
    """
    if len(files) == 0:
        raise HTTPException(status_code=400, detail="At least 1 leaf image is required (3 recommended).")

    if container.model is None:
        load_inference_model()

    start_time = time.perf_counter()
    transform = get_transforms(is_train=False)
    species_to_indices = build_species_index(container.class_names)

    leaf_results = []
    accumulated_probs = None
    verified_species_votes: List[str] = []
    processed_count = 0

    for idx, f in enumerate(files):
        try:
            pil_image = read_image_from_upload(f)
        except Exception as e:
            return JSONResponse(
                status_code=400,
                content={"success": False, "error": f"Image {idx+1} could not be read: {str(e)}"}
            )

        # Stage 1: Validate leaf quality
        quality = check_image_leaf_quality(pil_image)
        if not quality["is_proper"]:
            return JSONResponse(
                status_code=422,
                content={
                    "success": False,
                    "is_leaf": False,
                    "code": quality["code"],
                    "invalid_leaf_index": idx,
                    "quality_check": quality,
                    "reason": quality["reason"],
                    "error": f"Leaf #{idx + 1} is not proper: {quality['reason']}"
                }
            )

        # Stage 2: Species identification & 38-class support gate
        input_pil = _apply_segmentation(pil_image, seg_method)
        species_res = identify_and_verify_species(
            input_pil,
            model=container.model,
            class_names=container.class_names,
            transform=transform,
            device=DEVICE,
        )
        if not species_res["supported"]:
            return JSONResponse(
                status_code=422,
                content={
                    "success": False,
                    "is_leaf": True,
                    "code": species_res["code"],
                    "invalid_leaf_index": idx,
                    "reason": species_res["reason"],
                    "error": species_res["reason"],
                    "species_verification": species_res["diagnostics"],
                }
            )

        verified_species = species_res["verified_species"]
        species_indices = species_res["species_indices"]
        coverage_msg = _check_condition_coverage(
            verified_species,
            [container.class_names[i] for i in species_indices],
            quality["details"],
            species_res,
        )
        if coverage_msg is not None:
            return JSONResponse(
                status_code=422,
                content={
                    "success": False,
                    "is_leaf": True,
                    "code": "UNSUPPORTED_SPECIES",
                    "invalid_leaf_index": idx,
                    "reason": coverage_msg,
                    "error": coverage_msg,
                    "species_verification": species_res["diagnostics"],
                }
            )

        verified_species_votes.append(verified_species)
        probs = species_res["avg_probs"]
        if accumulated_probs is None:
            accumulated_probs = probs.copy()
        else:
            accumulated_probs += probs
        processed_count += 1

        # Stage 3: Per-leaf disease prediction restricted to verified species
        best_local = max(species_indices, key=lambda i: float(probs[i]))
        leaf_pred_class = container.class_names[best_local]
        leaf_report = get_diagnosis_report(leaf_pred_class, float(probs[best_local]))

        heatmap_base64 = None
        if include_heatmaps:
            input_tensor = transform(input_pil).unsqueeze(0).to(DEVICE)
            cam = GradCAM(container.model)
            try:
                heatmap, _, _ = cam.generate_heatmap(input_tensor, target_class_idx=best_local)
            finally:
                cam.remove_hooks()
            overlaid_pil, _ = overlay_heatmap(pil_image, heatmap, alpha=0.45)
            buf = io.BytesIO()
            overlaid_pil.save(buf, format="JPEG", quality=85)
            heatmap_base64 = base64.b64encode(buf.getvalue()).decode("utf-8")

        leaf_results.append({
            "leaf_index": idx + 1,
            "filename": f.filename or f"leaf_{idx+1}.jpg",
            "plant": leaf_report["plant"],
            "condition": leaf_report["condition"],
            "is_healthy": leaf_report["is_healthy"],
            "confidence": round(float(probs[best_local]), 4),
            "quality": quality,
            "gradcam_heatmap_base64": heatmap_base64
        })

    # Ensure batch leaves agree on plant species rather than mixing uncertain/conflicting species
    if len(set(verified_species_votes)) > 1:
        return JSONResponse(
            status_code=422,
            content={
                "success": False,
                "is_leaf": True,
                "code": "UNCERTAIN_IDENTIFICATION",
                "reason": UNCERTAIN_IMAGE_MESSAGE,
                "error": UNCERTAIN_IMAGE_MESSAGE,
            }
        )

    consensus_species = verified_species_votes[0]
    consensus_indices = species_to_indices[consensus_species]
    avg_probs = accumulated_probs / max(processed_count, 1)
    sorted_species_indices = sorted(consensus_indices, key=lambda i: float(avg_probs[i]), reverse=True)
    consensus_idx = sorted_species_indices[0]
    consensus_class = container.class_names[consensus_idx]
    consensus_confidence = float(avg_probs[consensus_idx])
    final_report = get_diagnosis_report(consensus_class, consensus_confidence)

    top3_list = [
        {"class": container.class_names[i], "probability": round(float(avg_probs[i]), 4)}
        for i in sorted_species_indices[:3]
    ]

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0

    return {
        "success": True,
        "is_leaf": True,
        "is_consensus": True,
        "leaves_analyzed_count": processed_count,
        "plant": final_report["plant"],
        "condition": final_report["condition"],
        "is_healthy": final_report["is_healthy"],
        "confidence": round(consensus_confidence, 4),
        "remedy": final_report["remedy"],
        "top3_predictions": top3_list,
        "individual_leaves": leaf_results,
        "inference_latency_ms": round(elapsed_ms, 2),
        "gradcam_heatmap_base64": leaf_results[0]["gradcam_heatmap_base64"] if leaf_results else None
    }


# ---------------------------------------------------------------------------
# Sarvam AI Multilingual Chatbot, Voice (STT + TTS) & Support Tickets
# ---------------------------------------------------------------------------


class ChatMessageItem(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessageItem] = []
    language: str = "en"
    diagnosis_context: Optional[Dict[str, Any]] = None
    pending_ticket: Optional[Dict[str, Any]] = None
    include_tts: bool = False


class GreetingRequest(BaseModel):
    language: str = "en"
    diagnosis_context: Optional[Dict[str, Any]] = None
    include_tts: bool = False


class TTSRequest(BaseModel):
    text: str
    language: str = "en"


class TicketCreateRequest(BaseModel):
    crop: Optional[str] = "Crop Specimen"
    disease: Optional[str] = "Foliar Pathology Inquiry"
    severity: Optional[str] = "Moderate"
    urgency: Optional[str] = "Moderate"
    location: Optional[str] = "Field Location"
    notes: Optional[str] = ""
    source: Optional[str] = "support_form"


@app.post("/chat/greeting", tags=["AgriBot"])
def chat_greeting(req: GreetingRequest):
    """Generates a diagnosis-aware initial greeting in English, Hindi, or Kannada."""
    try:
        return generate_initial_greeting(
            language=req.language,
            diagnosis_context=req.diagnosis_context,
            include_tts=req.include_tts,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Greeting error: {str(e)}")


@app.post("/chat", tags=["AgriBot"])
def chat_with_agribot(req: ChatRequest):
    """Runs a conversational turn with Dr. AgriBot (Sarvam AI) with ticket & helpline actions."""
    try:
        msgs = [{"role": m.role, "content": m.content} for m in req.messages]
        return run_chat_turn(
            messages=msgs,
            language=req.language,
            diagnosis_context=req.diagnosis_context,
            pending_ticket=req.pending_ticket,
            include_tts=req.include_tts,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")


@app.post("/voice-chat", tags=["AgriBot"])
async def voice_chat_with_agribot(
    audio: UploadFile = File(..., description="Recorded user voice audio"),
    language: str = Form("en"),
    messages_json: str = Form("[]"),
    diagnosis_context_json: str = Form(""),
    pending_ticket_json: str = Form(""),
    include_tts: bool = Form(True),
):
    """Transcribes user speech (Sarvam STT), runs Dr. AgriBot LLM, and optionally synthesizes reply speech."""
    try:
        audio_bytes = await audio.read()
        if not audio_bytes or len(audio_bytes) < 64:
            return {
                "success": False,
                "transcript": "",
                "reply": "",
                "error": "Recording was too short or empty. Please hold and speak clearly for at least 1 second.",
            }

        try:
            transcript = transcribe_audio_bytes(
                audio_bytes=audio_bytes,
                filename=audio.filename or "voice.webm",
                language=language,
                content_type=audio.content_type or "audio/webm",
            )
        except Exception as stt_err:
            return {
                "success": False,
                "transcript": "",
                "reply": "",
                "error": f"Speech recognition could not process this audio clip ({str(stt_err)}). Please try speaking again.",
            }

        if not transcript:
            return {
                "success": False,
                "transcript": "",
                "reply": "",
                "error": "Could not understand audio clearly. Please try speaking again.",
            }

        history = json.loads(messages_json) if messages_json else []
        diag_ctx = json.loads(diagnosis_context_json) if diagnosis_context_json else None
        pending_tkt = json.loads(pending_ticket_json) if pending_ticket_json else None

        history.append({"role": "user", "content": transcript})
        result = run_chat_turn(
            messages=history,
            language=language,
            diagnosis_context=diag_ctx,
            pending_ticket=pending_tkt,
            include_tts=include_tts,
        )
        result["transcript"] = transcript
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Voice chat error: {str(e)}")


@app.post("/tts", tags=["AgriBot"])
def text_to_speech(req: TTSRequest):
    """Synthesizes speech MP3 base64 via Sarvam Bulbul v3 in English, Hindi, or Kannada."""
    try:
        audio_b64 = synthesize_speech_base64(req.text, req.language)
        return {
            "success": bool(audio_b64),
            "audio_base64": audio_b64,
            "audio_mime": "audio/mpeg",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS error: {str(e)}")


@app.get("/tts-audio/{audio_id}", tags=["AgriBot"])
def get_tts_audio(audio_id: str):
    """Serves synthesized MP3 bytes by ID for mobile expo-audio streaming."""
    raw = get_cached_tts_audio(audio_id)
    if not raw:
        raise HTTPException(status_code=404, detail="Audio clip expired or not found.")
    return Response(content=raw, media_type="audio/mpeg")


@app.get("/tickets", tags=["Support"])
def list_support_tickets():
    """Returns persisted agricultural support tickets."""
    return {"success": True, "tickets": load_tickets()}


@app.post("/tickets", tags=["Support"])
def create_support_ticket(req: TicketCreateRequest):
    """Creates and persists a support ticket."""
    ticket = save_ticket(req.model_dump())
    return {"success": True, "ticket": ticket}


