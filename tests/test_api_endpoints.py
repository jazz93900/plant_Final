import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import io
import numpy as np
from PIL import Image
from fastapi.testclient import TestClient
from app.api import app

client = TestClient(app)

def pil_to_bytes(pil_img, format="JPEG"):
    buf = io.BytesIO()
    pil_img.save(buf, format=format)
    return buf.getvalue()

print("=== 1. TEST REAL LEAF PREDICTION ===")
real_leaf_path = Path("data/samples/Potato___Early_blight/real_sample_001.jpg")
with open(real_leaf_path, "rb") as f:
    resp = client.post("/predict", files={"file": ("potato_leaf.jpg", f.read(), "image/jpeg")})

print(f"Status: {resp.status_code}")
data = resp.json()
print("Success:", data.get("success"))
print("Is Leaf:", data.get("is_leaf"))
print("Plant:", data.get("plant"))
print("Condition:", data.get("condition"))
print("Confidence:", data.get("confidence"))
assert data.get("success") is True, "Real leaf failed prediction"
assert data.get("is_leaf") is True, "Real leaf was not classified as leaf"

print("\n=== 2. TEST NON-LEAF PREDICTION REJECTIONS ===")
non_leaves = {
    "Blue Car / Sky": np.full((200, 200, 3), (30, 100, 220), dtype=np.uint8),
    "Person Face / Selfie": np.full((200, 200, 3), (220, 175, 140), dtype=np.uint8),
    "Blank White Paper": np.full((200, 200, 3), (245, 245, 245), dtype=np.uint8),
    "Pitch Dark / Night": np.full((200, 200, 3), (10, 10, 10), dtype=np.uint8),
    "Solid Green Block": np.full((200, 200, 3), (0, 200, 0), dtype=np.uint8),
}

for name, img_arr in non_leaves.items():
    img_bytes = pil_to_bytes(Image.fromarray(img_arr))
    resp = client.post("/predict", files={"file": (f"{name.replace(' ', '_')}.jpg", img_bytes, "image/jpeg")})
    data = resp.json()
    print(f"\nTarget: {name}")
    print(f"  HTTP Status: {resp.status_code}")
    print(f"  success: {data.get('success')}")
    print(f"  is_leaf: {data.get('is_leaf')}")
    print(f"  code: {data.get('code')}")
    print(f"  reason: {data.get('reason')}")
    print(f"  plant: {data.get('plant')} (should be None)")
    print(f"  condition: {data.get('condition')} (should be None)")
    assert data.get("is_leaf") is False, f"{name} was not rejected as non-leaf!"
    assert data.get("plant") is None, f"{name} produced a false plant diagnosis!"
    assert data.get("condition") is None, f"{name} produced a false disease diagnosis!"

print("\n=== 3. TEST /validate-leaf ENDPOINT ===")
# Valid leaf
with open(real_leaf_path, "rb") as f:
    resp = client.post("/validate-leaf", files={"file": ("leaf.jpg", f.read(), "image/jpeg")})
v_data = resp.json()
print("Real leaf /validate-leaf is_proper:", v_data.get("is_proper"))
assert v_data.get("is_proper") is True

# Non leaf
face_bytes = pil_to_bytes(Image.fromarray(non_leaves["Person Face / Selfie"]))
resp = client.post("/validate-leaf", files={"file": ("selfie.jpg", face_bytes, "image/jpeg")})
v_data = resp.json()
print("Person selfie /validate-leaf is_proper:", v_data.get("is_proper"), "code:", v_data.get("code"))
assert v_data.get("is_proper") is False

print("\n✅ ALL END-TO-END TESTS PASSED SUCCESSFULLY!")
