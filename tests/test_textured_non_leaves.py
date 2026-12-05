import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import numpy as np
import cv2
from src.leaf_validator import validate_leaf_image

# 1. Textured skin/face (high contrast YCrCb)
skin_textured = np.zeros((200, 200, 3), dtype=np.uint8)
# Add flesh tone RGB with gradient/shading
for y in range(200):
    for x in range(200):
        skin_textured[y, x] = [
            min(255, 200 + (x % 30)),
            min(255, 150 + (y % 40)),
            min(255, 120 + ((x + y) % 30))
        ]

# 2. Textured blue vehicle / ocean
blue_textured = np.zeros((200, 200, 3), dtype=np.uint8)
for y in range(200):
    for x in range(200):
        blue_textured[y, x] = [
            20 + (x % 20),
            100 + (y % 50),
            200 + ((x + y) % 55)
        ]

# 3. Textured red/brown brick wall
brick_textured = np.zeros((200, 200, 3), dtype=np.uint8)
for y in range(200):
    for x in range(200):
        brick_textured[y, x] = [
            180 + (x % 40),
            50 + (y % 30),
            40 + ((x + y) % 25)
        ]

# 4. Textured grey concrete / asphalt
concrete_textured = np.zeros((200, 200, 3), dtype=np.uint8)
for y in range(200):
    for x in range(200):
        v = 120 + ((x * 7 + y * 13) % 60)
        concrete_textured[y, x] = [v, v, v]

tests = {
    "Textured Skin / Face": skin_textured,
    "Textured Blue Object": blue_textured,
    "Textured Brick Wall": brick_textured,
    "Textured Concrete": concrete_textured,
}

for name, img in tests.items():
    res = validate_leaf_image(img)
    print(f"{name:25} -> is_valid={res['is_valid_leaf']:<5} code={res['code']:<18} reason={res['reason']}")
    assert not res["is_valid_leaf"], f"Failed to reject {name}"

print("\nAll textured non-leaf objects were correctly rejected!")
