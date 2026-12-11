# Sip (细品) Website — `sip.qiaomu.ai`

Official bilingual static website for **Sip (细品)**, a native macOS AI information-learning client uniting RSS feeds, bilingual video/podcast transcripts, an offline ebook library, streaming AI reading companion, and Xiaohongshu knowledge cards.

- Live site: https://sip.qiaomu.ai/
- Releases: https://github.com/joeseesun/sip/releases
- Machine-readable guide: https://sip.qiaomu.ai/llms.txt

## Design & Architecture
- **Style**: Swiss International Typographic Style (`swiss-style`, curated from Qiaomu UI Learn) with 12-column mathematical grid, 8px vertical rhythm, Swiss Vermilion `#C93326` accent, `Noto Sans SC` + `LXGW WenKai` CJK typography, zero hover jitter, and zero decorative shadows.
- **Stack**: Zero-dependency Node.js 20+ static generator (`build.mjs`) emitting 8 bilingual HTML routes (`zh` + `en`), `/404.html`, `/llms.txt`, `/sitemap.xml`, `/robots.txt`, and `/manifest.webmanifest`.

## Local Development
```bash
npm run build   # Build static site into dist/
npm run dev     # Build and serve at http://localhost:4173
npm run images  # Regenerate icons and WebP screenshots via Pillow
npm run og      # Regenerate public/og.png (1200x630) via headless Chrome
npm run check:analytics
```

## Deployment
Static assets in `dist/` are synced to Nginx over SSH (`scripts/deploy.sh`) with ECDSA TLS certificates from Let's Encrypt (`deploy/`).

## License
MIT © 2026 Joe (向阳乔木 / joeseesun)
