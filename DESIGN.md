# DESIGN.md — Sip (细品) Website Design System (Paloma Index Edition)

## Visual Direction
Modeled faithfully after **Paloma Index** (Portfolio Website #36, curated from Qiaomu UI Learn): an editorial gallery monograph aesthetic built around colossal serif typography, warm paper ground, overlapping exhibition color plates, and quiet asymmetric margins.

## Design Tokens
- **Container & Grid**:
  - Main wrapper: `width: min(1160px, 84vw)` (`92vw` on mobile `<= 720px`)
  - Editorial asymmetric grid: `grid-template-columns: 0.35fr 1fr; gap: 84px` (stacks to `1fr; gap: 28px` on mobile)
  - Section rhythm: `padding: 112px 0` (`72px 0` mobile), separated by `border-top: 1px solid #cecdc7`
- **Palette**:
  - Ground (`--paper`): `#f5f4f0`
  - Tonal paper (`--paper-soft`): `#eceae3`
  - Primary ink (`--ink`): `#11110f`
  - Secondary ink (`--ink-soft`): `#4c4b46`
  - Metadata ink (`--ink-muted`): `#75736b`
  - Hairline rule (`--rule`): `#cecdc7`
  - Exhibition plates:
    - Hero ice plate (`--ice`): `#d6dce2`
    - Plate 01 (ochre): `linear-gradient(145deg, #c8984a, #efe2ca)`
    - Plate 02 (dusty rose → deep plum): `linear-gradient(145deg, #d7a0a1, #442b31)`
    - Plate 03 (deep pine → pale sage): `linear-gradient(145deg, #344a47, #acc1b3)`
    - Plate 04 (mist slate): `linear-gradient(145deg, #c4ced6, #eae8e2)`
- **Typography**:
  - Display Serif (`--font-serif`): `"Noto Serif SC", Georgia, "Times New Roman", serif`
  - Literary Manifesto (`--font-editorial`): `"LXGW WenKai", "Noto Serif SC", Georgia, serif`
  - UI & Uppercase Meta (`--font-sans`): `"Noto Sans SC", "Helvetica Neue", Arial, sans-serif`
  - Code / SHA-256 / Keys (`--font-mono`): `"JetBrains Mono", ui-monospace, Menlo, monospace`
  - Hero `h1`: `clamp(58px, 10.5vw, 152px)` (`en`: up to `184px`), ultra-tight line-height (`0.94` zh / `0.80` en) and negative tracking, overlapping the `--ice` exhibition plate (`z-index: 2`, plate `margin-top: -52px`).
  - Chapter `h2`: `clamp(38px, 5.4vw, 80px)`, line-height `1.04`, tight negative tracking.
  - Manifesto `p`: `clamp(24px, 3vw, 42px)`, line-height `1.34`.
  - Metadata: `12px / 1.6` uppercase sans (`letter-spacing: 0.06em`).
- **Geometry & Motion Discipline**:
  - `0px` sharp museum-plate edges, zero ambient box-shadows on cards.
  - Zero left vertical accent bars (`border-left` decorative accents forbidden).
  - Zero hover jitter (no `translateY` / `scale` jump; clean ink/surface/underline transitions only).
  - Zero AI sparkles icons.
