"""Convert the supplied magenta-backed paper illustrations to cropped WebP.

Requires Pillow, NumPy and OpenCV. Run from any directory with Python.
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / "rasa-site-assets" / "gemini"
DEST = ROOT / "assets" / "paper"


def cutout(path: Path) -> None:
    rgb = np.asarray(Image.open(path).convert("RGB"))
    pixels = rgb.astype(np.float32)
    r, g, b = (pixels[:, :, i] for i in range(3))
    # The background and its glow are magenta-dominant, unlike the paper.
    chroma = np.minimum(r, b) - g
    alpha = np.clip((28 - chroma) / 20, 0, 1)
    alpha = np.uint8(alpha * 255)
    alpha = cv2.medianBlur(alpha, 3)
    # Remove magenta spill from opaque and translucent edge pixels alike.
    spill = np.maximum(0, np.minimum(r, b) - g)
    pixels[:, :, 0] -= spill * 0.5
    pixels[:, :, 2] -= spill * 0.5
    rgba = np.dstack((np.uint8(np.clip(pixels, 0, 255)), alpha))
    image = Image.fromarray(rgba, "RGBA")
    box = image.getchannel("A").getbbox()
    if box is None:
        raise ValueError(f"No foreground in {path}")
    image = image.crop(box)
    if path.stem == "layer-sky":
        # Roughen the panel's otherwise straight top edge without clipping the
        # raised volcano smoke, which sits well above the paper edge.
        a = np.array(image.getchannel("A"))
        tops = np.argmax(a > 128, axis=0)
        panel_top = int(np.median(tops))
        for x, top in enumerate(tops):
            if abs(int(top) - panel_top) < 8:
                tear = round(3 + 2 * np.sin(x * 0.11) + 1.5 * np.sin(x * 0.37))
                a[:max(0, int(top) + tear), x] = 0
        image.putalpha(Image.fromarray(a))
    max_width = 1000 if path.stem.startswith("layer-") else 700
    if image.width > max_width:
        image = image.resize((max_width, round(image.height * max_width / image.width)), Image.Resampling.LANCZOS)
    image.save(DEST / f"{path.stem}.webp", "WEBP", quality=64, method=6, alpha_quality=90)


if __name__ == "__main__":
    DEST.mkdir(parents=True, exist_ok=True)
    for source in sorted(SOURCE.glob("*.png")):
        cutout(source)
