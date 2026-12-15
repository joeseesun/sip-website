/**
 * [INPUT]: content.mjs 的版本、链接和功能数据。
 * [OUTPUT]: buildLlmsTxt 生成 /llms.txt。
 * [POS]: 供安装助手读取双架构校验值和安装步骤。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {FACTS, LINKS, ORIGIN, RELEASE} from './content.mjs';

export function buildLlmsTxt() {
  return `# Sip (细品)

> Native macOS (Apple Silicon and Intel) AI information-learning workstation unifying RSS curation, bilingual video/podcast transcripts, an offline ebook library, streaming AI companion, and visual knowledge cards.

- Official Website: ${ORIGIN}/
- English Website: ${ORIGIN}/en/
- Download Page: ${ORIGIN}/download/
- Features Overview: ${ORIGIN}/features/
- FAQ: ${ORIGIN}/faq/
- GitHub Releases: ${LINKS.releases}
- Website Source (MIT): ${LINKS.websiteRepo}

## Latest Release
- Version: v${RELEASE.version} (build ${RELEASE.build}, released ${RELEASE.date})
- Supported OS: ${RELEASE.minMacOS}
- Signing Status: Developer ID signed and notarized by Apple (app and DMG)
- Intel DMG: ${RELEASE.intelUrl} (SHA-256: ${RELEASE.intelSha})
- Apple Silicon Latest DMG: ${RELEASE.dmgLatestUrl}
- Versioned DMG: ${RELEASE.dmgVersionedUrl}
- File Size: ${RELEASE.dmgSize}
- DMG SHA-256: ${RELEASE.dmgSha256}
- Apple Silicon OTA Archive SHA-256: ${RELEASE.tarSha256}

## Verified macOS Installation Steps (For Humans & AI Agents)
1. The commands below are for Apple Silicon. On Intel use the Intel URL, file name and checksum above throughout. Download the official disk image:
   curl -fL ${RELEASE.dmgVersionedUrl} -o "$HOME/Downloads/Sip-macos-arm64.dmg"
2. Verify SHA-256 integrity before mounting (expected ${RELEASE.dmgSha256}):
   shasum -a 256 "$HOME/Downloads/Sip-macos-arm64.dmg"
3. Mount read-only, copy Sip.app to /Applications, and detach (never use sudo, never run xattr -cr, never disable Gatekeeper):
   MOUNT_POINT=$(hdiutil attach -nobrowse -readonly "$HOME/Downloads/Sip-macos-arm64.dmg" | awk '/\\/Volumes\\//{print substr($0, index($0, "/Volumes/"))}')
   If Sip already exists, quit it and confirm replacement in Finder. For a new install, run ditto "$MOUNT_POINT/Sip.app" /Applications/Sip.app
   hdiutil detach "$MOUNT_POINT" -quiet
4. Human step — first launch & AI setup:
   - Open Sip from Applications. Stop if macOS cannot verify the signature.
   - Press Cmd+, inside Sip to select an already-authenticated local AI CLI agent (Claude Code, Codex, Antigravity CLI, Gemini CLI, Qwen Code, Kimi Code, or OpenCode — no API key needed) or configure DeepSeek / OpenRouter / OpenAI-compatible API keys.

## Core Capabilities
- RSS & Curated Feeds: ${FACTS.sources} built-in sources, OPML import/export, sortable groups, reader extraction, bilingual headlines.
- Video & Podcast Study: combined episode list, full-screen video, per-show speed, read-aloud and optional Cohere Nano local transcription with timestamps.
- Books & Quotes: local books, WeRead highlights, chapter browsing and ${FACTS.posterStyles} quote poster styles.
- Local AI & Multi-Model: ${FACTS.localAgents} local CLI agents (tools disabled, text-only), DeepSeek, OpenRouter model catalog search/pinning, SQLite chat persistence.
- Visual Knowledge Cards: ${FACTS.cardThemes} editorial 1080x1440 templates, 4 open-source CJK fonts (LXGW WenKai, Noto Serif SC, Noto Sans SC, Smiley Sans), Lightbox review, batch export.
- Random Walk: revisit one quote, article, episode or word at a time with original and translated previews.

## Author & Links
- Creator: Joe (向阳乔木 / joeseesun)
- Blog: ${LINKS.blog}
- X: ${LINKS.x}
- Picks Directory: ${LINKS.tuijian}
`;
}
