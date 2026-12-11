#!/usr/bin/env python3
"""Derives Sip website raster assets with Pillow.

assets/icon.png        1024px app icon (vermilion origami S) -> public/icons/*, public/brand/mark.png
assets/shots/*.png     clean crops of real Sip macOS windows -> public/img/*.webp
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
icon = Image.open(ROOT / "assets/icon.png").convert("RGBA")


def save_icon(size: int, rel: str) -> None:
    out = PUB / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    icon.resize((size, size), Image.LANCZOS).save(out, optimize=True)


save_icon(96, "brand/mark.png")
save_icon(32, "icons/icon-32.png")
save_icon(180, "icons/apple-touch-icon.png")
save_icon(192, "icons/icon-192.png")
save_icon(512, "icons/icon-512.png")

bg = icon.getpixel((512, 100))
mask = Image.new("RGBA", (512, 512), (bg[0], bg[1], bg[2], 255))
mask.alpha_composite(icon.resize((410, 410), Image.LANCZOS), (51, 51))
mask.save(PUB / "icons/maskable-512.png", optimize=True)


def save_webp(src: str, name: str, crop=None, max_width: int = 1600) -> None:
    im = Image.open(ROOT / "assets/shots" / src).convert("RGB")
    if crop:
        im = im.crop(crop)
    if im.width > max_width:
        im = im.resize((max_width, round(im.height * max_width / im.width)), Image.LANCZOS)
    out = PUB / "img" / name
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, "WEBP", quality=90, method=6)
    print(f"{name:24s} {im.size}")


save_webp("workspace.png", "workspace.webp", crop=(36, 32, 988, 624))
save_webp("ai-companion.png", "ai-companion.webp", crop=(24, 24, 980, 998))
save_webp("cards-progress.png", "cards-progress.webp", crop=(108, 106, 790, 880))
save_webp("card-themes.png", "card-themes.webp", crop=(46, 52, 922, 314))
save_webp("local-agents.png", "local-agents.webp", crop=(42, 140, 982, 698))
save_webp("for-you.png", "for-you.webp", crop=(36, 86, 988, 728))
save_webp("card-lightbox.png", "card-sample.webp", crop=(348, 56, 676, 490))
