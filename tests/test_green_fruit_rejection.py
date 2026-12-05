import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import numpy as np
from PIL import Image
from src.leaf_validator import validate_leaf_image


def make_green_guava(size=256):
    img = np.full((size, size, 3), (210, 205, 198), dtype=np.float32)
    yy, xx = np.mgrid[0:size, 0:size]
    cx, cy, rx, ry = size * 0.5, size * 0.52, size * 0.30, size * 0.33
    mask = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1.0
    nx = (xx - cx) / rx
    ny = (yy - cy) / ry
    nz = np.sqrt(np.clip(1.0 - nx ** 2 - ny ** 2, 0, 1))
    diffuse = np.clip(nx * (-0.4) + ny * (-0.45) + nz * 0.8, 0.15, 1.0)
    spec = np.clip((nx * (-0.3) + ny * (-0.35) + nz * 0.88), 0, 1) ** 24
    rng = np.random.default_rng(42)
    speckles = rng.normal(0, 4.5, (size, size, 1))
    base = np.stack([75 * diffuse + 140 * spec, 150 * diffuse + 140 * spec, 55 * diffuse + 140 * spec], axis=-1) + speckles
    img[mask] = np.clip(base[mask], 0, 255)
    return img.astype(np.uint8)


def make_green_cucumber(size=256):
    img = np.full((size, size, 3), (235, 232, 225), dtype=np.float32)
    yy, xx = np.mgrid[0:size, 0:size]
    mask = ((xx - size * 0.5) / (size * 0.36)) ** 2 + ((yy - size * 0.5) / (size * 0.14)) ** 2 <= 1.0
    ny = (yy - size * 0.5) / (size * 0.14)
    nz = np.sqrt(np.clip(1.0 - ny ** 2, 0, 1))
    diffuse = np.clip(ny * (-0.35) + nz * 0.85, 0.2, 1.0)
    rng = np.random.default_rng(9)
    noise = rng.normal(0, 5.0, (size, size, 1))
    base = np.stack([42 * diffuse, 125 * diffuse, 38 * diffuse], axis=-1) + noise
    img[mask] = np.clip(base[mask], 0, 255)
    return img.astype(np.uint8)


# 1. Green fruit/vegetable cases MUST be rejected
for name, arr in [("Green Guava", make_green_guava()), ("Green Cucumber", make_green_cucumber())]:
    res = validate_leaf_image(Image.fromarray(arr))
    print(f"{name:20} -> valid={res['is_valid_leaf']} code={res['code']} reason={res['reason']}")
    assert not res["is_valid_leaf"], f"{name} was falsely accepted as a leaf!"

# 2. All real sample leaves MUST still pass
real_samples = sorted(Path("data/samples").glob("*/real_sample*.jpg"))
assert len(real_samples) > 0
for p in real_samples:
    res = validate_leaf_image(p)
    assert res["is_valid_leaf"], f"Real leaf {p} was rejected: {res}"

print(f"All green fruit cases rejected and all {len(real_samples)} real leaves accepted!")
