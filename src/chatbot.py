"""
Dr. AgriBot - Multilingual Agronomic Chatbot & Voice Assistant powered by Sarvam AI.
Supports strictly English ('en'), Hindi ('hi'), and Kannada ('kn').
Includes:
- Diagnosis-aware initial greeting
- Critical/high-risk Kisan Helpline suggestion (call ONLY on explicit user request)
- Ticket drafting + confirmation + automatic server-side ticket submission
- Speech-to-Text (saaras:v3) & Text-to-Speech (bulbul:v3)
"""

from __future__ import annotations

import base64
import json
import os
import random
import re
import uuid
from collections import OrderedDict
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from sarvamai import SarvamAI

PROJECT_ROOT = Path(__file__).resolve().parent.parent
TICKETS_FILE = PROJECT_ROOT / "data" / "tickets.json"
HELPLINE_NUMBER = "18001801551"
HELPLINE_DISPLAY = "1800-180-1551"

SUPPORTED_CHAT_LANGUAGES = {
    "en": {"name": "English", "bcp47": "en-IN", "speaker": "priya"},
    "hi": {"name": "Hindi (हिन्दी)", "bcp47": "hi-IN", "speaker": "priya"},
    "kn": {"name": "Kannada (ಕನ್ನಡ)", "bcp47": "kn-IN", "speaker": "kavitha"},
}


def _load_env_if_needed() -> None:
    """Loads .env from project root if SARVAM_API_KEY is not already set."""
    if os.environ.get("SARVAM_API_KEY"):
        return
    env_path = PROJECT_ROOT / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())


def get_sarvam_client() -> SarvamAI:
    _load_env_if_needed()
    api_key = os.environ.get("SARVAM_API_KEY")
    if not api_key:
        raise RuntimeError("SARVAM_API_KEY is not configured in environment or .env")
    return SarvamAI(api_subscription_key=api_key)


def normalize_language(lang: Optional[str]) -> str:
    if lang in SUPPORTED_CHAT_LANGUAGES:
        return lang
    return "en"


# ---------------------------------------------------------------------------
# Ticket Store (JSON file backed)
# ---------------------------------------------------------------------------

DEFAULT_TICKETS = [
    {
        "id": "AGRI-2026-1042",
        "date": "Today, 10:15 AM",
        "disease": "Tomato Late Blight",
        "severity": "Critical",
        "status": "In Review by Pathologist",
        "urgency": "Critical",
        "crop": "Tomato",
        "location": "Pune District, Maharashtra",
        "notes": "Water-soaked brown lesions rapidly spreading across lower foliage after continuous rain.",
    },
    {
        "id": "AGRI-2026-0988",
        "date": "Yesterday, 3:40 PM",
        "disease": "Bell Pepper Bacterial Spot",
        "severity": "Moderate",
        "status": "Prescription Issued",
        "urgency": "Moderate",
        "crop": "Bell Pepper",
        "location": "Nashik, Maharashtra",
        "notes": "Small circular spots with yellow halos. Recommended copper oxychloride spray.",
    },
]


def load_tickets() -> List[Dict[str, Any]]:
    try:
        if TICKETS_FILE.exists():
            data = json.loads(TICKETS_FILE.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return data
    except Exception:
        pass
    return list(DEFAULT_TICKETS)


def save_ticket(ticket_data: Dict[str, Any]) -> Dict[str, Any]:
    tickets = load_tickets()
    ticket_num = random.randint(1000, 9999)
    new_ticket = {
        "id": ticket_data.get("id") or f"AGRI-2026-{ticket_num}",
        "date": datetime.now().strftime("%b %d, %I:%M %p"),
        "crop": ticket_data.get("crop") or "Crop Specimen",
        "disease": ticket_data.get("disease") or "Foliar Pathology Inquiry",
        "severity": ticket_data.get("severity") or "Moderate",
        "urgency": ticket_data.get("urgency") or ticket_data.get("severity") or "Moderate",
        "status": "Submitted to Extension Officer",
        "location": ticket_data.get("location") or "Field Location",
        "notes": ticket_data.get("notes") or "Submitted via Dr. AgriBot assistant.",
        "source": ticket_data.get("source") or "chatbot",
    }
    tickets.insert(0, new_ticket)
    TICKETS_FILE.parent.mkdir(parents=True, exist_ok=True)
    TICKETS_FILE.write_text(json.dumps(tickets, indent=2, ensure_ascii=False), encoding="utf-8")
    return new_ticket


# ---------------------------------------------------------------------------
# Prompt Engineering & Action Tag Parsing
# ---------------------------------------------------------------------------

ACTION_MARKER = "[[ACTION:"


def _is_critical_context(diag: Optional[Dict[str, Any]]) -> bool:
    if not diag:
        return False
    if diag.get("is_critical"):
        return True
    sev = str(diag.get("severity_level") or diag.get("severity") or "").lower()
    if "critical" in sev or "high" in sev:
        return True
    cond = str(diag.get("condition") or "").lower()
    if any(k in cond for k in ("late blight", "bacterial spot", "mosaic virus", "yellow leaf curl", "citrus greening", "haunglongbing")):
        return True
    wrisk = str(diag.get("weather_risk_level") or "").lower()
    if "high" in wrisk or "critical" in wrisk:
        return True
    return False


def build_system_prompt(
    language: str,
    diagnosis_context: Optional[Dict[str, Any]],
    pending_ticket: Optional[Dict[str, Any]],
) -> str:
    lang_info = SUPPORTED_CHAT_LANGUAGES[language]
    is_critical = _is_critical_context(diagnosis_context)

    diag_block = "No leaf has been scanned yet in this session."
    if diagnosis_context:
        plant = diagnosis_context.get("plant") or "Unknown crop"
        condition = diagnosis_context.get("condition") or "Unknown condition"
        conf = diagnosis_context.get("confidence")
        conf_str = f"{float(conf) * 100:.1f}%" if conf is not None else "N/A"
        sev = diagnosis_context.get("severity_level") or ("Healthy" if diagnosis_context.get("is_healthy") else "Moderate")
        remedy = diagnosis_context.get("remedy") or "Follow standard plant care."
        weather = diagnosis_context.get("weather_risk_level") or "Not fetched"
        location = diagnosis_context.get("location") or "User's field"
        triage = diagnosis_context.get("triage_notes") or ""
        diag_block = (
            f"Crop: {plant}\n"
            f"Diagnosed Condition: {condition}\n"
            f"Healthy: {bool(diagnosis_context.get('is_healthy'))}\n"
            f"Confidence: {conf_str}\n"
            f"Severity: {sev}\n"
            f"Critical / High-Risk Situation: {'YES' if is_critical else 'NO'}\n"
            f"Weather Outbreak Risk: {weather}\n"
            f"Location: {location}\n"
            f"Recommended Remedy: {remedy}\n"
            f"Field Triage Notes: {triage or 'None'}"
        )

    pending_block = "None"
    if pending_ticket:
        pending_block = json.dumps(pending_ticket, ensure_ascii=False)

    return f"""You are Dr. AgriBot, a helpful, concise, and practical crop pathologist inside the AgriVision app.

STRICT LANGUAGE REQUIREMENT:
- Respond ONLY in {lang_info['name']}. Do NOT switch to any other language unless the user explicitly asks a technical term, and write in native script ({'Devanagari for Hindi' if language == 'hi' else 'Kannada script for Kannada' if language == 'kn' else 'English'}).
- Keep replies clear, warm, farmer-friendly, and concise (2 to 5 sentences unless listing ticket details or treatment steps). Avoid markdown asterisks clutter where possible so text reads well both visually and when spoken aloud.

CURRENT SCANNED LEAF DIAGNOSIS CONTEXT:
{diag_block}

PENDING TICKET DRAFT (if waiting for user confirmation):
{pending_block}

MANDATORY WORKFLOW RULES (FOLLOW STRICTLY):
1. CONTEXT-AWARE ADVICE:
   - Ground your answers in the current scanned leaf diagnosis above (crop, disease, severity, weather risk, and treatment).
2. CRITICAL / HIGH-RISK ESCALATION & HOTLINE RULE:
   - If the situation is CRITICAL or HIGH RISK ('Critical / High-Risk Situation: YES') AND the user asks what to do next (or asks for urgent next steps):
     Clearly recommend contacting the Help & Support desk / National Kisan Helpline at {HELPLINE_DISPLAY} alongside immediate field containment.
   - CRITICAL CALL CONSTRAINT: NEVER initiate a phone call unless the user SPECIFICALLY asks you to place the call (e.g., "call the helpline", "call now", "dial the number", "कॉल करें", "ಕರೆ ಮಾಡಿ").
   - ONLY when the user explicitly requests to call right now, tell them you are connecting/opening the call dialer to the National Kisan Helpline ({HELPLINE_DISPLAY}) now, and append this exact tag on a new line at the very end of your message:
     [[ACTION:{{"type":"CALL_HELPLINE","phone":"{HELPLINE_NUMBER}"}}]]
   - Never claim you cannot open/place the call when they explicitly ask; the app triggers the phone dialer automatically from that action tag.
   - If the user did NOT explicitly ask to call, NEVER emit CALL_HELPLINE.
3. SUPPORT TICKET DRAFTING & AUTO-SUBMISSION RULE:
   - If the user asks to raise/create/submit a support ticket (and there is no confirmed pending draft yet):
     Draft the ticket details clearly in your reply: Crop, Disease/Issue, Severity, Urgency, Location, and Notes.
     Then explicitly ask the user if any changes are needed before submitting.
     Append at the very end on a new line:
     [[ACTION:{{"type":"DRAFT_TICKET","ticket":{{"crop":"...","disease":"...","severity":"...","urgency":"...","location":"...","notes":"..."}}}}]]
   - If a PENDING TICKET DRAFT exists and the user says there are NO changes (e.g., "no changes", "submit it", "looks good", "yes", "ok", "कोई बदलाव नहीं", "भेज दो", "ಬದಲಾವಣೆ ಇಲ್ಲ", "ಸಲ್ಲಿಸಿ") OR requests small edits and confirms submission:
     Submit it immediately by appending at the very end on a new line:
     [[ACTION:{{"type":"SUBMIT_TICKET","ticket":{{"crop":"...","disease":"...","severity":"...","urgency":"...","location":"...","notes":"..."}}}}]]
     Tell the user the ticket is being submitted right now.
   - If a PENDING TICKET DRAFT exists and the user only asks to edit a field without confirming submission yet, show the updated draft details, ask if any more changes are needed, and emit an updated DRAFT_TICKET action.
4. GENERAL AGRONOMIC QUESTIONS:
   - For any other questions (spraying, dosage, rain, pruning, watering, organic vs chemical, prevention), answer accurately from your agricultural knowledge and the scan context without emitting any ACTION tag.
"""


def _parse_reply_and_action(raw_text: str) -> Tuple[str, Optional[Dict[str, Any]]]:
    action: Optional[Dict[str, Any]] = None
    idx = raw_text.rfind(ACTION_MARKER)
    if idx == -1:
        return raw_text.strip(), None

    clean_text = raw_text[:idx].strip()
    tail = raw_text[idx + len(ACTION_MARKER):].strip()
    start_brace = tail.find("{")
    if start_brace != -1:
        depth = 0
        end_brace = -1
        in_str = False
        escape = False
        for i, ch in enumerate(tail[start_brace:], start=start_brace):
            if escape:
                escape = False
                continue
            if ch == "\\" and in_str:
                escape = True
                continue
            if ch == '"':
                in_str = not in_str
                continue
            if not in_str:
                if ch == "{":
                    depth += 1
                elif ch == "}":
                    depth -= 1
                    if depth == 0:
                        end_brace = i
                        break
        if end_brace != -1:
            json_str = tail[start_brace : end_brace + 1]
            try:
                action = json.loads(json_str)
            except Exception:
                action = None
    return clean_text, action


def _clean_for_tts(text: str) -> str:
    # Strip markdown formatting & URLs/symbols that sound awkward when spoken
    cleaned = re.sub(r"[*_`#]", "", text)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned[:2400]


_TTS_AUDIO_CACHE: "OrderedDict[str, bytes]" = OrderedDict()


def _cache_tts_base64(b64_str: Optional[str]) -> Optional[str]:
    if not b64_str:
        return None
    try:
        raw = base64.b64decode(b64_str)
        aid = uuid.uuid4().hex[:16]
        _TTS_AUDIO_CACHE[aid] = raw
        while len(_TTS_AUDIO_CACHE) > 30:
            _TTS_AUDIO_CACHE.popitem(last=False)
        return aid
    except Exception:
        return None


def get_cached_tts_audio(audio_id: str) -> Optional[bytes]:
    return _TTS_AUDIO_CACHE.get(audio_id)


def synthesize_speech_base64(text: str, language: str) -> Optional[str]:
    lang = normalize_language(language)
    lang_info = SUPPORTED_CHAT_LANGUAGES[lang]
    tts_text = _clean_for_tts(text)
    if not tts_text:
        return None
    client = get_sarvam_client()
    resp = client.text_to_speech.convert(
        text=tts_text,
        language_code=lang_info["bcp47"],
        speaker=lang_info["speaker"],
        model="bulbul:v3",
        output_audio_codec="mp3",
        speech_sample_rate=22050,
        enable_preprocessing=True,
    )
    audios = getattr(resp, "audios", None) or []
    return audios[0] if audios else None


_SARVAM_ALLOWED_AUDIO_MIMES = {
    "audio/mpeg", "audio/mp3", "audio/mpeg3", "audio/x-mpeg-3", "audio/x-mp3",
    "audio/wav", "audio/x-wav", "audio/wave",
    "audio/pcm_s16le", "audio/l16", "audio/raw",
    "application/octet-stream",
    "audio/aac", "audio/x-aac",
    "audio/aiff", "audio/x-aiff",
    "audio/ogg", "audio/opus",
    "audio/flac", "audio/x-flac",
    "audio/mp4", "audio/x-m4a",
    "audio/amr", "audio/x-ms-wma",
    "audio/webm", "video/webm",
}

_AUDIO_MIME_ALIASES = {
    "audio/m4a": ("audio/x-m4a", "voice.m4a"),
    "video/mp4": ("audio/mp4", "voice.mp4"),
    "audio/x-webm": ("audio/webm", "voice.webm"),
    "audio/wave": ("audio/wav", "voice.wav"),
    "audio/x-wav": ("audio/wav", "voice.wav"),
    "audio/aacp": ("audio/aac", "voice.aac"),
}


def _normalize_audio_upload(
    audio_bytes: bytes,
    filename: Optional[str],
    content_type: Optional[str],
) -> Tuple[str, str]:
    """
    Normalizes recorded audio filename and MIME type to values accepted by Sarvam STT.
    Strips codec parameters (e.g. 'audio/webm;codecs=opus' -> 'audio/webm'), maps aliases
    (e.g. 'audio/m4a' -> 'audio/x-m4a'), and inspects container magic bytes when ambiguous.
    """
    head = audio_bytes[:12]
    sniffed: Optional[Tuple[str, str]] = None
    if len(head) >= 12 and head[:4] == b"RIFF" and head[8:12] == b"WAVE":
        sniffed = ("audio/wav", "voice.wav")
    elif head.startswith(b"\x1a\x45\xdf\xa3"):
        sniffed = ("audio/webm", "voice.webm")
    elif head.startswith(b"OggS"):
        sniffed = ("audio/ogg", "voice.ogg")
    elif len(head) >= 8 and head[4:8] == b"ftyp":
        sniffed = ("audio/x-m4a", "voice.m4a")
    elif head.startswith(b"ID3") or (len(head) >= 2 and head[0] == 0xFF and (head[1] & 0xE0) == 0xE0):
        sniffed = ("audio/mpeg", "voice.mp3")
    elif head.startswith(b"#!AMR"):
        sniffed = ("audio/amr", "voice.amr")
    elif head.startswith(b"fLaC"):
        sniffed = ("audio/flac", "voice.flac")

    base_ct = (content_type or "").split(";", 1)[0].strip().lower()
    if sniffed is not None:
        norm_ct, default_name = sniffed
        safe_name = filename or default_name
        if "." not in safe_name:
            safe_name = default_name
        return safe_name, norm_ct

    if base_ct in _AUDIO_MIME_ALIASES:
        norm_ct, default_name = _AUDIO_MIME_ALIASES[base_ct]
        return filename or default_name, norm_ct

    if base_ct in _SARVAM_ALLOWED_AUDIO_MIMES:
        return filename or "voice.webm", base_ct

    ext = Path(filename or "").suffix.lower()
    ext_map = {
        ".m4a": ("audio/x-m4a", "voice.m4a"),
        ".mp4": ("audio/mp4", "voice.mp4"),
        ".webm": ("audio/webm", "voice.webm"),
        ".wav": ("audio/wav", "voice.wav"),
        ".ogg": ("audio/ogg", "voice.ogg"),
        ".mp3": ("audio/mpeg", "voice.mp3"),
        ".aac": ("audio/aac", "voice.aac"),
        ".amr": ("audio/amr", "voice.amr"),
        ".flac": ("audio/flac", "voice.flac"),
    }
    if ext in ext_map:
        norm_ct, default_name = ext_map[ext]
        return filename or default_name, norm_ct

    return filename or "voice.webm", "audio/webm"


def transcribe_audio_bytes(audio_bytes: bytes, filename: str, language: str, content_type: str = "audio/webm") -> str:
    lang = normalize_language(language)
    lang_info = SUPPORTED_CHAT_LANGUAGES[lang]
    norm_filename, norm_ct = _normalize_audio_upload(audio_bytes, filename, content_type)
    client = get_sarvam_client()
    resp = client.speech_to_text.transcribe(
        file=(norm_filename, audio_bytes, norm_ct),
        model="saaras:v3",
        mode="transcribe",
        language_code=lang_info["bcp47"],
    )
    return (getattr(resp, "transcript", None) or "").strip()


def generate_initial_greeting(
    language: str,
    diagnosis_context: Optional[Dict[str, Any]] = None,
    include_tts: bool = False,
) -> Dict[str, Any]:
    lang = normalize_language(language)

    if diagnosis_context and diagnosis_context.get("plant"):
        plant = diagnosis_context.get("plant")
        condition = diagnosis_context.get("condition")
        conf_pct = f"{float(diagnosis_context.get('confidence', 0)) * 100:.1f}%"
        is_critical = _is_critical_context(diagnosis_context)
        is_healthy = bool(diagnosis_context.get("is_healthy"))

        # Use deterministic localized template or fast LLM greeting grounded in the scan
        try:
            client = get_sarvam_client()
            sys_prompt = build_system_prompt(lang, diagnosis_context, None)
            user_prompt = (
                "Write a warm 2-sentence initial greeting to the user summarizing their current scanned leaf diagnosis "
                f"({plant} - {condition}, confidence {conf_pct}, {'CRITICAL/HIGH RISK' if is_critical else 'healthy' if is_healthy else 'moderate'}), "
                "and ask if they have any questions about it. Do not emit any ACTION tags."
            )
            resp = client.chat.completions(
                model="sarvam-105b-conversations",
                messages=[
                    {"role": "system", "content": sys_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.4,
                max_tokens=220,
            )
            reply, _ = _parse_reply_and_action(resp.choices[0].message.content or "")
        except Exception:
            if lang == "hi":
                reply = (
                    f"नमस्ते! मैंने आपकी {plant} की पत्ती की जांच देखी है — इसमें {condition} ({conf_pct} सटीकता) पाया गया है। "
                    "क्या इस निदान या उपचार के बारे में आपका कोई प्रश्न है?"
                )
            elif lang == "kn":
                reply = (
                    f"ನಮಸ್ಕಾರ! ನಿಮ್ಮ {plant} ಎಲೆಯ ತಪಾಸಣೆಯಲ್ಲಿ {condition} ({conf_pct} ನಿಖರತೆ) ಕಂಡುಬಂದಿದೆ. "
                    "ಈ ವರದಿ ಅಥವಾ ಚಿಕಿತ್ಸೆಯ ಬಗ್ಗೆ ನಿಮಗೆ ಏನಾದರೂ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ?"
                )
            else:
                reply = (
                    f"Hello! I see your latest leaf scan detected {plant} — {condition} ({conf_pct} confidence). "
                    "Do you have any questions about this diagnosis or what steps to take next?"
                )
    else:
        if lang == "hi":
            reply = "नमस्ते! मैं डॉ. एग्रीबॉट हूँ। अभी तक कोई पत्ती स्कैन नहीं हुई है — आप पत्ती स्कैन कर सकते हैं या अपनी फसल से जुड़ा कोई भी प्रश्न पूछ सकते हैं।"
        elif lang == "kn":
            reply = "ನಮಸ್ಕಾರ! ನಾನು ಡಾ. ಅಗ್ರಿಬಾಟ್. ಇದುವರೆಗೆ ಯಾವುದೇ ಎಲೆ ಸ್ಕ್ಯಾನ್ ಆಗಿಲ್ಲ — ನೀವು ಎಲೆಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಬಹುದು ಅಥವಾ ಬೆಳೆ ಆರೋಗ್ಯದ ಬಗ್ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು."
        else:
            reply = "Hello! I am Dr. AgriBot, your crop pathology assistant. No leaf has been scanned yet — feel free to scan a leaf or ask me any plant health questions!"

    audio_b64 = None
    audio_id = None
    if include_tts:
        try:
            audio_b64 = synthesize_speech_base64(reply, lang)
            audio_id = _cache_tts_base64(audio_b64)
        except Exception:
            audio_b64 = None

    return {
        "success": True,
        "reply": reply,
        "language": lang,
        "audio_base64": audio_b64,
        "audio_id": audio_id,
        "audio_mime": "audio/mpeg" if audio_b64 else None,
    }


def run_chat_turn(
    messages: List[Dict[str, str]],
    language: str = "en",
    diagnosis_context: Optional[Dict[str, Any]] = None,
    pending_ticket: Optional[Dict[str, Any]] = None,
    include_tts: bool = False,
) -> Dict[str, Any]:
    lang = normalize_language(language)
    sys_prompt = build_system_prompt(lang, diagnosis_context, pending_ticket)

    formatted_messages: List[Dict[str, str]] = [{"role": "system", "content": sys_prompt}]
    for msg in messages[-14:]:
        role = msg.get("role", "user")
        if role not in ("user", "assistant"):
            role = "user"
        content = (msg.get("content") or "").strip()
        if content:
            formatted_messages.append({"role": role, "content": content})

    if len(formatted_messages) == 1:
        return generate_initial_greeting(lang, diagnosis_context, include_tts=include_tts)

    client = get_sarvam_client()
    resp = client.chat.completions(
        model="sarvam-105b-conversations",
        messages=formatted_messages,
        temperature=0.45,
        max_tokens=450,
    )
    raw_reply = resp.choices[0].message.content or ""
    reply, action = _parse_reply_and_action(raw_reply)

    submitted_ticket = None
    draft_ticket = pending_ticket

    if action:
        atype = action.get("type")
        if atype == "DRAFT_TICKET":
            draft_ticket = action.get("ticket") or {}
        elif atype == "SUBMIT_TICKET":
            ticket_payload = action.get("ticket") or pending_ticket or {}
            # Enrich missing fields from diagnosis_context
            if diagnosis_context:
                ticket_payload.setdefault("crop", diagnosis_context.get("plant") or "Crop")
                ticket_payload.setdefault(
                    "disease",
                    f"{diagnosis_context.get('plant', '')} {diagnosis_context.get('condition', '')}".strip()
                    or "Foliar Disease",
                )
                ticket_payload.setdefault(
                    "severity",
                    diagnosis_context.get("severity_level")
                    or ("Critical" if _is_critical_context(diagnosis_context) else "Moderate"),
                )
                ticket_payload.setdefault("location", diagnosis_context.get("location") or "Field Location")
            submitted_ticket = save_ticket(ticket_payload)
            draft_ticket = None
        elif atype == "CALL_HELPLINE":
            # Safety double-check: only allow CALL_HELPLINE if the latest user message actually asked to call
            last_user = ""
            for m in reversed(formatted_messages):
                if m["role"] == "user":
                    last_user = m["content"].lower()
                    break
            call_intent_words = (
                "call", "dial", "phone", "ring", "connect me",
                "कॉल", "फोन", "फ़ोन", "मिला", "लगाओ",
                "ಕರೆ", "ಫೋನ್", "ಮಾಡಿ",
            )
            if not any(w in last_user for w in call_intent_words):
                action = None

    audio_b64 = None
    audio_id = None
    if include_tts:
        try:
            audio_b64 = synthesize_speech_base64(reply, lang)
            audio_id = _cache_tts_base64(audio_b64)
        except Exception:
            audio_b64 = None

    return {
        "success": True,
        "reply": reply,
        "language": lang,
        "action": action,
        "draft_ticket": draft_ticket,
        "submitted_ticket": submitted_ticket,
        "audio_base64": audio_b64,
        "audio_id": audio_id,
        "audio_mime": "audio/mpeg" if audio_b64 else None,
    }
