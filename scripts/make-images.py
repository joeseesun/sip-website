#!/usr/bin/env python3
"""
[INPUT]: assets/icon.png 与 assets/shots 中的七张无阴影原生窗口截图。
[OUTPUT]: public 下的图标与 WebP。
[POS]: 供官网构建和分享图复用。
[PROTOCOL]: Update this header on change, then check AGENTS.md

assets/icon.png        1024px orange cat -> public/icons/*, public/brand/mark.png
assets/shots/*.png     real Sip macOS windows -> public/img/*.webp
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

bg = (255, 133, 32)
mask = Image.new("RGBA", (512, 512), (bg[0], bg[1], bg[2], 255))
mask.alpha_composite(icon.resize((368, 368), Image.LANCZOS), (72, 72))
mask.save(PUB / "icons/maskable-512.png", optimize=True)


# ---- 客户端实拍。只等比缩小与转码，保留窗口四角。 ----
SCREENS = (
    "daily-briefing", "media-studio", "hero-workspace", "ai-cards",
    "ebook-reader", "learning-stats", "discover",
)
for name in SCREENS:
    with Image.open(ROOT / "assets/shots" / f"{name}.png") as shot:
        if shot.width < 2400 or abs(shot.width / shot.height - 14 / 9) > 0.001:
            raise ValueError(f"{name}: 需要 1400 × 900 点的 Retina 窗口，实际为 {shot.size}")
        image = shot.convert("RGBA").resize((2400, 1543), Image.LANCZOS)
        image.save(PUB / "img" / f"{name}.webp", quality=92, method=6,
                   icc_profile=shot.info.get("icc_profile", b""))
        print(f"{name:24s} {image.size}")
