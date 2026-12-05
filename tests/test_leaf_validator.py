import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import numpy as np
from src.leaf_validator import validate_leaf_image

print("=== TESTING REAL LEAF SAMPLES ===")
samples = list(Path("data/samples").glob("*/*.jpg"))
passed = 0
failed = 0
for p in samples:
    res = validate_leaf_image(p)
    if res["is_valid_leaf"]:
        passed += 1
    else:
        failed += 1
        print(f"Sample failed: {p.name} -> {res}")

print(f"Sample Leaf Test: {passed}/{len(samples)} passed, {failed} failed.")

print("\n=== TESTING NON-LEAF INPUTS ===")
non_leaves = {
    "Blue Car / Sky": np.full((200, 200, 3), (30, 100, 220), dtype=np.uint8),
    "Person Face / Skin": np.full((200, 200, 3), (220, 175, 140), dtype=np.uint8),
    "Wooden Desk / Floor": np.full((200, 200, 3), (110, 60, 25), dtype=np.uint8),
    "Solid Green Block": np.full((200, 200, 3), (0, 200, 0), dtype=np.uint8),
    "Random Static Noise": np.random.randint(0, 256, (200, 200, 3), dtype=np.uint8),
    "White Paper / Text": np.full((200, 200, 3), (245, 245, 245), dtype=np.uint8),
    "Black Screen": np.full((200, 200, 3), (10, 10, 10), dtype=np.uint8),
}

all_non_leaves_rejected = True
for name, img in non_leaves.items():
    res = validate_leaf_image(img)
    is_valid = res["is_valid_leaf"]
    print(f"{name:20} -> is_valid={is_valid:<5} code={res['code']:<18} reason={res['reason']}")
    if is_valid:
        all_non_leaves_rejected = False

print("\nAll non-leaves correctly rejected?", all_non_leaves_rejected)
