/**
 * [INPUT]: content.mjs 的版本、链接和功能数据。
 * [OUTPUT]: buildLlmsTxt 生成 /llms.txt。
 * [POS]: 供安装助手读取 iOS TestFlight 入口、独立 Android 版本、Chrome 商店地址、各平台校验值和安装步骤。Safari 网站权限由用户选择。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {ANDROID} from './android.mjs';
import {IOS} from './ios.mjs';
import {FACTS, LINKS, ORIGIN, RELEASE} from './content.mjs';

export function buildLlmsTxt() {
  return `# Sip (细品)

> Native all-in-one AI information learning and knowledge desktop workstation — unifying RSS, social feeds, YouTube, Bilibili, podcasts, offline ebooks, and Obsidian with zero-key local AI agents, explainer video & card generation, and an embedded local MCP knowledge brain.

- Official Website: ${ORIGIN}/
- English Website: ${ORIGIN}/en/
- Download Page: ${ORIGIN}/download/
- Sip for Chrome (desktop): ${LINKS.chrome}
- Features Overview: ${ORIGIN}/features/
- FAQ: ${ORIGIN}/faq/
- GitHub Releases: ${LINKS.releases}
- Website Source (MIT): ${LINKS.websiteRepo}

## iOS (iPhone & iPad · TestFlight)
- Free, closed source. ${IOS.minOs}+ · ${IOS.devices} · ${IOS.appId}
- TestFlight Public Beta: ${IOS.url}
- Prerequisite: Install Apple TestFlight from the App Store (${IOS.testFlightAppUrl}), then open the link above or scan the QR code at ${ORIGIN}/download/#ios.

## Android phones, tablets, and E-Ink readers
- Free, closed source. ${ANDROID.minOs}+ · ${ANDROID.abi} · v${ANDROID.version} (${ANDROID.build})
- Standard APK: ${ANDROID.url} (SHA-256: ${ANDROID.sha256})${ANDROID.eink ? `
- E-Ink Edition APK (6-inch reading-first B&W mode enabled by default, same package ID): ${ANDROID.eink.url} (SHA-256: ${ANDROID.eink.sha256})` : ''}
- Certificate SHA-256: ${ANDROID.certSha256}

## Latest Release
- Version: ${RELEASE.tag} (build ${RELEASE.build}, released ${RELEASE.date})
- Supported OS: ${RELEASE.minMacOS} / ${RELEASE.minWinOS}
- Signing Status: macOS Developer ID signed and notarized by Apple (app and DMG); Windows x64 portable zip (unsigned community build)
- Intel DMG: ${RELEASE.intelUrl} (SHA-256: ${RELEASE.intelSha})
- macOS Homebrew: ${RELEASE.brew}
${RELEASE.linuxSha ? `- Ubuntu 24.04 x64 preview: ${RELEASE.linuxUrl} (SHA-256: ${RELEASE.linuxSha})` : ''}
${RELEASE.appImageUrl ? `- Ubuntu 24.04 x64 AppImage preview: ${RELEASE.appImageUrl} (SHA-256: ${RELEASE.appImageSha})` : ''}
- Windows x64 ZIP: ${RELEASE.winUrl}${RELEASE.winSha ? ` (SHA-256: ${RELEASE.winSha})` : ''}
- Release notes: ${ORIGIN}/en/download/#changelog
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
   - Optional Safari extension (Sip for Mac 0.5.7+). Use Settings → Integrations → Sip for Safari → Open Safari Settings. The user enables the extension and chooses sites. See ${ORIGIN}/en/faq/#safari.
   - Press Cmd+, inside Sip to select an already-authenticated local AI CLI agent (Claude Code, Codex, Antigravity CLI, Gemini CLI, Qwen Code, Kimi Code, or OpenCode — no API key needed) or configure DeepSeek / OpenRouter / OpenAI-compatible API keys.

## Core Capabilities
- RSS, Social, Prefetch & Global Clipper: ${FACTS.sources} built-in sources (incl. BestBlogs WeChat directory), OPML import/export, X (native login & Bookmarks sync), Weibo, Jike, Zhihu, Xiaohongshu, Bluesky, Hacker News bilingual threads, 3-layer readability extraction, Speculative Prefetch (warms next 2 articles & first-screen bilingual translations for 0ms switching), Jot-style global hotkey silent clipper (default ⌥⇧S), and local Obsidian/Markdown folder subscriptions.
- Video, TED & Podcast Study: Native YouTube & Bilibili login/subscription import, TED Talks discovery & study, Apple Podcasts & Xiaoyuzhou, drag-and-drop local audio/video transcription, synchronized bilingual transcripts with click-to-replay, English difficult-word & sentence analysis, cloud/local shadowing, and fast parallel offline ASR (SenseVoice / Paraformer 2h ≈ 1–3 min on Apple silicon, Qwen3-ASR 0.6B Q4/Q8, Cohere Nano, Whisper large-v3-turbo, AI proofreading, pause & resume).
- Offline Books, Bilingual PDF & Cloud Sync: EPUB/PDF/Markdown/TXT/AZW3 offline reader (Foliate.js + PDF.js with 4-view bilingual PDF engine, object-level dark mode & lossless annotation export), 6 bundled offline classics, WeRead shelf/highlight sync, 7-domain full-app cloud sync (local iCloud/OneDrive folders + WebDAV), Calibre/Kindle support, inline lookup popover, Word Atlas 512px illustrated dictionary, FSRS flashcards, and AnkiConnect.
- Zero-Key Local AI & Routing: Auto-detects ${FACTS.localAgents} local AI CLI agents (tools disabled, text-only) plus DeepSeek, OpenRouter, Magpie, and OpenAI-compatible endpoints across 9 routes; traceable [S1] source citations, inline zoomable mind-map/SVG/HTML artifacts, editable AI reading memory (MEMORY.md), and SQLite chat persistence.
- Daily Briefing & Output Studio: Daily 3+10 magazine briefing with natural podcast-style voice narration, persistent cross-view mini player, and one-click Daily Briefing video; pure-client 1080p AI explainer videos (${FACTS.videoStyles} animation styles, ${FACTS.videoPalettes} master palettes, restyle keeping narration & facts, 4 ducked BGM tracks, VideoToolbox MP4), ${FACTS.cardThemes} 5-ratio visual card templates, ${FACTS.posterStyles} Joka quote poster styles, and A4 PDF export.
- Local Knowledge Brain, CLI & MCP: Bundled native \`sip\` CLI (\`sip do\` natural-language routing & piping), Cmd+K cross-modal bilingual hybrid search (SQLite FTS5 + semantic fusion), Active Recall ("记忆闪电"), Knowledge Diet & 24-hour study clock, Random Walk, and an embedded local MCP Server (127.0.0.1:41937, ${FACTS.mcpTools} tools with separate read and write permissions).

## Author & Links
- Creator: Joe (向阳乔木 / joeseesun)
- Blog: ${LINKS.blog}
- X: ${LINKS.x}
- Picks Directory: ${LINKS.tuijian}
`;
}
