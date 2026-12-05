import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import base64
from fastapi.testclient import TestClient
from app.api import app

client = TestClient(app)

CRITICAL_DIAG = {
    "plant": "Tomato",
    "condition": "Late Blight",
    "confidence": 0.97,
    "is_healthy": False,
    "severity_level": "Critical Outbreak",
    "is_critical": True,
    "remedy": "Immediately prune infected leaves and apply metalaxyl or copper spray.",
    "weather_risk_level": "HIGH",
    "location": "Pune, Maharashtra",
    "triage_notes": "Spreading rapidly after rain",
}

print("=== 1. TEST /predict-json (Mobile Base64 Demo Flow) ===")
sample_bytes = Path("data/samples/Tomato___Early_blight/real_sample_001.jpg").read_bytes()
b64_uri = "data:image/jpeg;base64," + base64.b64encode(sample_bytes).decode("utf-8")
r_pred = client.post("/predict-json", json={"image_base64": b64_uri, "include_heatmap": True})
assert r_pred.status_code == 200
d_pred = r_pred.json()
print("Predict JSON:", d_pred.get("plant"), d_pred.get("condition"), d_pred.get("confidence"))
assert d_pred["success"] is True and d_pred["is_leaf"] is True

print("\n=== 2. TEST /chat/greeting IN EN, HI, KN ===")
for lang in ("en", "hi", "kn"):
    r = client.post("/chat/greeting", json={"language": lang, "diagnosis_context": CRITICAL_DIAG})
    assert r.status_code == 200
    data = r.json()
    print(f"[{lang}] Greeting: {data['reply']}")
    assert data["success"] is True and len(data["reply"]) > 10

print("\n=== 3. TEST CRITICAL RISK: 'What should I do next?' (MUST NOT AUTO-CALL) ===")
r_next = client.post("/chat", json={
    "language": "en",
    "diagnosis_context": CRITICAL_DIAG,
    "messages": [
        {"role": "user", "content": "What should I do next?"}
    ],
})
assert r_next.status_code == 200
d_next = r_next.json()
print("Reply:", d_next["reply"])
print("Action:", d_next["action"])
assert d_next["action"] is None or d_next["action"].get("type") != "CALL_HELPLINE", "Must NOT call unless user explicitly asks!"
assert "1800" in d_next["reply"] or "helpline" in d_next["reply"].lower() or "kisan" in d_next["reply"].lower()

print("\n=== 4. TEST EXPLICIT CALL REQUEST ===")
r_call = client.post("/chat", json={
    "language": "en",
    "diagnosis_context": CRITICAL_DIAG,
    "messages": [
        {"role": "user", "content": "What should I do next?"},
        {"role": "assistant", "content": d_next["reply"]},
        {"role": "user", "content": "Please call the Kisan helpline number right now."},
    ],
})
assert r_call.status_code == 200
d_call = r_call.json()
print("Call Reply:", d_call["reply"])
print("Call Action:", d_call["action"])
assert d_call["action"] and d_call["action"].get("type") == "CALL_HELPLINE"

print("\n=== 5. TEST TICKET DRAFT -> CONFIRM -> AUTO-SUBMIT ===")
r_draft = client.post("/chat", json={
    "language": "en",
    "diagnosis_context": CRITICAL_DIAG,
    "messages": [
        {"role": "user", "content": "Please raise a support ticket for this issue."}
    ],
})
assert r_draft.status_code == 200
d_draft = r_draft.json()
print("Draft Reply:", d_draft["reply"])
print("Draft Ticket:", d_draft["draft_ticket"])
assert d_draft["action"] and d_draft["action"]["type"] == "DRAFT_TICKET"
assert d_draft["draft_ticket"] is not None

r_sub = client.post("/chat", json={
    "language": "en",
    "diagnosis_context": CRITICAL_DIAG,
    "pending_ticket": d_draft["draft_ticket"],
    "messages": [
        {"role": "user", "content": "Please raise a support ticket for this issue."},
        {"role": "assistant", "content": d_draft["reply"]},
        {"role": "user", "content": "No changes needed, please submit it now."},
    ],
})
assert r_sub.status_code == 200
d_sub = r_sub.json()
print("Submit Reply:", d_sub["reply"])
print("Submitted Ticket:", d_sub["submitted_ticket"])
assert d_sub["submitted_ticket"] is not None
ticket_id = d_sub["submitted_ticket"]["id"]

r_list = client.get("/tickets")
assert r_list.status_code == 200
ids = [t["id"] for t in r_list.json()["tickets"]]
assert ticket_id in ids, f"Submitted ticket {ticket_id} not persisted in /tickets!"

print("\n=== 6. TEST SARVAM TTS IN EN, HI, KN ===")
for lang, txt in [("en", "Hello farmer."), ("hi", "नमस्ते किसान भाई।"), ("kn", "ನಮಸ್ಕಾರ ರೈತರೆ.")]:
    r_tts = client.post("/tts", json={"language": lang, "text": txt})
    assert r_tts.status_code == 200
    assert r_tts.json()["success"] is True and len(r_tts.json()["audio_base64"]) > 100
    print(f"[{lang}] TTS MP3 bytes b64 len: {len(r_tts.json()['audio_base64'])}")

print("\nALL CHATBOT + VOICE + TICKET + PREDICT-JSON TESTS PASSED!")
