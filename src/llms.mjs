/**
 * [INPUT]: content.mjs 的版本、链接和功能数据。
 * [OUTPUT]: buildLlmsTxt 生成 /llms.txt。
 * [POS]: 供安装助手读取双架构校验值和安装步骤。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {FACTS, LINKS, ORIGIN, RELEASE} from './content.mjs';

export function buildLlmsTxt() {
  return `# Sip (细品)

> Native all-in-one AI information learning and knowledge workstation for macOS — unifying RSS, social feeds, YouTube, Bilibili, podcasts, offline ebooks, and Obsidian with zero-key local AI agents, explainer video & card generation, and an embedded local MCP knowledge brain.

- Official Website: ${ORIGIN}/
- English Website: ${ORIGIN}/en/
- Download Page: ${ORIGIN}/download/
- Features Overview: ${ORIGIN}/features/
- FAQ: ${ORIGIN}/faq/
- GitHub Releases: ${LINKS.releases}
- Website Source (MIT): ${LINKS.websiteRepo}

## Latest Release
- Version: ${RELEASE.tag} (build ${RELEASE.build}, released ${RELEASE.date})
- Supported OS: ${RELEASE.minMacOS} / ${RELEASE.minWinOS}
- Signing Status: macOS Developer ID signed and notarized by Apple (app and DMG); Windows x64 portable zip (unsigned community build)
- Intel DMG: ${RELEASE.intelUrl} (SHA-256: ${RELEASE.intelSha})
- Windows x64 ZIP: ${RELEASE.winUrl}${RELEASE.winSha ? ` (SHA-256: ${RELEASE.winSha})` : ''}
- Release notes: ${RELEASE.releaseUrl}
- Installer build: ${RELEASE.installerBuild}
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
- RSS, Social & Web Clipper: ${FACTS.sources} built-in sources, OPML import/export, X (native login & Bookmarks sync), Weibo, Jike, Zhihu, Xiaohongshu, Bluesky, Hacker News bilingual threads, 3-layer readability extraction, right-click Markdown web clipper, and local Obsidian/Markdown folder subscriptions.
- Video & Podcast Study: Native YouTube & Bilibili login/subscription import, Apple Podcasts & Xiaoyuzhou, synchronized bilingual transcripts with click-to-replay, English difficult-word & sentence analysis, cloud/local shadowing, and local offline ASR (Cohere Nano / Qwen3-ASR).
- Offline Books & Sync: EPUB/PDF/Markdown/TXT/AZW3 offline reader (Foliate.js + PDF.js with 44 CMaps), 6 bundled offline classics, WeRead shelf/highlight sync, two-way WebDAV sync, Calibre/Kindle support, offline dictionary, Word Atlas, and AnkiConnect.
- Zero-Key Local AI & Routing: Auto-detects ${FACTS.localAgents} local AI CLI agents (tools disabled, text-only) plus DeepSeek, OpenRouter, Magpie, and OpenAI-compatible endpoints; assign different models per scenario (chat, translation, chapters, cards, explainer video) with SQLite chat persistence.
- AI Output Studio: Pure-client AI explainer video generator (HTML/SVG stage + TTS + bilingual captions + macOS VideoToolbox MP4), ${FACTS.cardThemes} 1080x1440 visual card templates with 4 open-source CJK fonts, ${FACTS.posterStyles} quote poster styles, and A4 PDF export.
- Local Knowledge Brain & MCP: Cmd+K cross-modal bilingual hybrid search (SQLite FTS5 + semantic fusion), Ambient Connections while reading, Random Walk, and an embedded local MCP Server (127.0.0.1:41937) exposing 5 knowledge tools to external AI agents.

## Author & Links
- Creator: Joe (向阳乔木 / joeseesun)
- Blog: ${LINKS.blog}
- X: ${LINKS.x}
- Picks Directory: ${LINKS.tuijian}
`;
}
