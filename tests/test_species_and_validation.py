"""
Regression & Integration Tests for:
- Leaf verification (including yellow/brown diseased leaves, fruits, flowers, grass, unrelated objects)
- Species identification & 38-class training dataset gate
- Unsupported plant species message & uncertainty handling
- No untrained-model fallback when checkpoint is missing
"""

import io
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
import torch
from PIL import Image
from fastapi.testclient import TestClient

from app.api import app, load_inference_model, container
from src.config import UNSUPPORTED_PLANT_MESSAGE, UNCERTAIN_IMAGE_MESSAGE
from src.leaf_validator import validate_leaf_image
from src.species_gate import diagnose_leaf_pipeline, _check_condition_coverage


class TestLeafAndSpeciesPipeline(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        load_inference_model()
        cls.client = TestClient(app)

    def _post_pil(self, pil_img: Image.Image, filename: str = "test.jpg"):
        buf = io.BytesIO()
        pil_img.save(buf, format="JPEG", quality=92)
        buf.seek(0)
        return self.client.post(
            "/predict",
            files={"file": (filename, buf.getvalue(), "image/jpeg")},
        ).json()

    def test_all_13_real_plantvillage_samples_pass(self):
        samples = sorted(Path("data/samples").glob("*/real_sample*.jpg"))
        self.assertEqual(len(samples), 13)
        for path in samples:
            img = Image.open(path).convert("RGB")
            res = self._post_pil(img, path.name)
            self.assertTrue(res["success"], f"Failed on {path}: {res}")
            self.assertTrue(res["is_leaf"])
            self.assertIsNotNone(res["plant"])
            self.assertIsNotNone(res["condition"])

    def test_yellowed_browned_diseased_leaves_not_rejected(self):
        for cls_name in ["Tomato___Early_blight", "Potato___Late_blight", "Apple___Apple_scab"]:
            img = Image.open(f"data/samples/{cls_name}/real_sample_001.jpg").convert("RGB")
            arr = np.array(img, dtype=np.float32)
            yb = np.stack(
                [
                    np.clip(arr[:, :, 0] * 1.35 + 20, 0, 255),
                    np.clip(arr[:, :, 1] * 0.95, 0, 255),
                    np.clip(arr[:, :, 2] * 0.40, 0, 255),
                ],
                axis=-1,
            ).astype(np.uint8)
            q = validate_leaf_image(Image.fromarray(yb))
            self.assertTrue(q["is_valid_leaf"], f"Diseased yellow/brown leaf rejected: {cls_name} -> {q}")

    def test_unsupported_species_returns_exact_message(self):
        sample = Image.open("data/samples/Corn_(maize)___healthy/real_sample_001.jpg").convert("RGB")
        fake_clip = {
            "cand_sim": 0.21,
            "best_unsupported_species": "Banana",
            "best_unsupported_sim": 0.34,
            "cand_vs_unsupported_prob": 0.01,
            "unsupported_vs_cand_prob": 0.91,
            "pairwise_unsupported_prob": 0.99,
            "clip_healthy_prob": 0.95,
            "clip_diseased_prob": 0.05,
        }
        with patch("src.species_gate._clip_species_scores", return_value=fake_clip):
            res = diagnose_leaf_pipeline(
                sample,
                model=container.model,
                class_names=container.class_names,
                include_heatmap=False,
            )
        self.assertFalse(res["success"])
        self.assertTrue(res["is_leaf"])
        self.assertEqual(res["code"], "UNSUPPORTED_SPECIES")
        self.assertEqual(res["reason"], UNSUPPORTED_PLANT_MESSAGE)
        self.assertIsNone(res["plant"])
        self.assertIsNone(res["condition"])

    def test_healthy_only_species_with_visible_disease_rejected_as_unsupported(self):
        quality = {"morphology": {"yellow_ratio": 0.18, "brown_ratio": 0.14}}
        species_res = {
            "diagnostics": {
                "clip_species_check": {
                    "clip_healthy_prob": 0.15,
                    "clip_diseased_prob": 0.85,
                }
            }
        }
        msg = _check_condition_coverage("Blueberry", ["Blueberry___healthy"], quality, species_res)
        self.assertEqual(msg, UNSUPPORTED_PLANT_MESSAGE)

    def test_uncertain_identification_asks_for_clearer_image(self):
        sample = Image.open("data/samples/Tomato___healthy/real_sample_001.jpg").convert("RGB")

        class UncertainDummyModel(torch.nn.Module):
            def forward(self, x):
                # Uniform low-logit output -> low max_logit, high entropy, tiny species margin
                return torch.zeros((x.shape[0], len(container.class_names)), dtype=torch.float32)

        res = diagnose_leaf_pipeline(
            sample,
            model=UncertainDummyModel(),
            class_names=container.class_names,
            include_heatmap=False,
        )
        self.assertFalse(res["success"])
        self.assertTrue(res["is_leaf"])
        self.assertEqual(res["code"], "UNCERTAIN_IDENTIFICATION")
        self.assertEqual(res["reason"], UNCERTAIN_IMAGE_MESSAGE)
        self.assertIsNone(res["plant"])
        self.assertIsNone(res["condition"])

    def test_non_leaf_inputs_rejected(self):
        from tests.test_green_fruit_rejection import make_green_guava, make_green_cucumber

        cases = {
            "guava": make_green_guava(),
            "cucumber": make_green_cucumber(),
            "blue": np.full((224, 224, 3), (30, 100, 220), dtype=np.uint8),
            "dark": np.full((224, 224, 3), (8, 8, 8), dtype=np.uint8),
            "white": np.full((224, 224, 3), (245, 245, 245), dtype=np.uint8),
            "solid_green": np.full((224, 224, 3), (34, 139, 34), dtype=np.uint8),
        }
        for name, arr in cases.items():
            res = self._post_pil(Image.fromarray(arr), f"{name}.jpg")
            self.assertFalse(res["success"], f"{name} unexpectedly succeeded")
            self.assertFalse(res["is_leaf"], f"{name} unexpectedly marked as leaf")
            self.assertIsNone(res["plant"])
            self.assertIsNone(res["condition"])

    def test_missing_checkpoint_raises_instead_of_random_weights(self):
        orig_arch = container.arch_name
        try:
            container.arch_name = "nonexistent_arch_xyz"
            with patch("app.api.CHECKPOINT_DIR", Path("checkpoints_missing_dir")):
                with self.assertRaises(FileNotFoundError):
                    load_inference_model()
        finally:
            container.arch_name = orig_arch


if __name__ == "__main__":
    unittest.main()
