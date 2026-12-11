# DESIGN.md — Sip (细品) Website Design System

## Visual Direction
Selected from Qiaomu UI Learn (`qiaomu-ui-learn`): **Swiss International Typographic Style (`swiss-style` / 瑞士国际主义风格)**.

Why Swiss Style fits Sip:
- Sip is a quiet, disciplined information-learning workstation for RSS, video/podcast transcripts, ebooks, and AI reading notes.
- Swiss International Typographic Style brings editorial clarity, mathematical structure, and high information density without visual noise — mirroring Josef Müller-Brockmann's poster discipline fused with warm Chinese literary typography.

## Grid & Spacing
- **12-column mathematical grid** (`max-width: 1240px`, `24px` gutter on desktop, `8px` base vertical rhythm).
- **Asymmetrical balance**: flush-left, ragged-right typography anchored by monospaced typographic indices (`01`–`06`) and crisp `1px` structural hairline rules.
- **Architectural geometry**: `2px` sharp radii (`--radius: 2px`), zero decorative drop-shadows, zero background glow blobs, zero left vertical accent bars.

## Color Tokens
- Ground (Primary Paper): `#FFFFFF`
- Surface (Warm Editorial Stone): `#F7F6F2`
- Hairline Rule: `#E4E1DA`
- Strong Rule / Structural Divider: `#111110`
- Primary Ink: `#111110`
- Secondary Ink: `#57534E`
- Muted Ink: `#78716C`
- Sole Accent (Swiss Vermilion Red — matched to Sip's origami S mark): `#C93326` (hover `#A6261B`, tint `#FDF2F0`)
- Verified / Ready Accent (restrained editorial pine): `#1F6E4A`

## Typography
- **Structural Display & UI Sans**: `Noto Sans SC` (思源黑体) + `-apple-system`, `Helvetica Neue`, sans-serif
- **Literary Pull Quotes & Editorial Accent**: `LXGW WenKai` (霞鹜文楷, via ZeoSeven CDN)
- **Indices, Checksums, Shortcuts & Commands**: `JetBrains Mono`, `SF Mono`, `ui-monospace`, monospace

## Interaction Discipline
- **Zero Hover Jitter**: No `translateY`, `scale`, or padding shifts on hover. Hover/Active states transition strictly through color, surface fill, and border contrast.
- **Immediate Feedback**: Every clickable element uses `cursor: pointer`, active press dimming, and in-place state confirmation (`已复制` / `Copied`).
- **Restrained Iconography**: Pure Lucide stroke icons (`stroke-width: 1.75`). No AI sparkle / wand icons.
- **Custom Overlays**: Reward and Follow modals are native accessible dialogs with Esc, backdrop click, and close-button dismissal.
