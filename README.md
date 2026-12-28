# Sip (细品) Website — `sip.qiaomu.ai`

Official bilingual static website for **Sip (细品)**, a desktop reader for macOS, Windows and Linux uniting RSS feeds, bilingual video/podcast transcripts, an offline ebook library, streaming AI reading companion, and Xiaohongshu knowledge cards.

- Live site: https://sip.qiaomu.ai/
- Releases: https://github.com/joeseesun/sip/releases
- Machine-readable guide: https://sip.qiaomu.ai/llms.txt

## Design & Architecture
- **Style**: Six scrolling chapters, seven native screenshots, a feature directory and direct platform downloads. The language menu remembers a manual choice in the current browser. See [DESIGN.md](DESIGN.md).
- **Stack**: Node.js 20+ and esbuild static generator (`build.mjs`) emitting 8 bilingual HTML routes (`zh` + `en`), `/404.html`, `/llms.txt`, `/sitemap.xml`, `/robots.txt`, and `/manifest.webmanifest`.

## Local Development
```bash
npm ci
npm run poster  # Refresh the fallback after scene changes (requires Chrome)
npm run build   # Build static site into dist/
npm run check:guide # Verify eight routes, offline access and installability in Chrome
npm run history # Refresh public installer metadata using the GitHub CLI, then rebuild
npm run dev     # Build and serve at http://localhost:4173
npm run images  # Regenerate icons and WebP screenshots via Pillow
npm run og      # Regenerate public/og.png and public/og-en.png (1200x630) via headless Chrome
npm run check:analytics
```

## Deployment
A push to `main` publishes the static site through [GitHub Actions](.github/workflows/deploy.yml). Run `npm run deploy` to dispatch the same workflow for the current main branch. A restricted SSH account switches the site to the new build. The workflow checks all eight pages, Umami and core assets against that build and rolls back on failure. See [deployment notes](deploy/README.md).

## License
MIT © 2026 Joe (向阳乔木 / joeseesun)
