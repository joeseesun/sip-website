/**
 * [INPUT]: src/content.mjs 的双语文案、事实数字与发布元数据，以及 src/llms.mjs。
 * [OUTPUT]: 移动版元数据独立于桌面版。首页与下载页列出 Android 与 Chrome 地址。MCP 示例使用只读注册名。生成 AgentReady 全套静态资产（/llms-full.txt、8 路由独立 Markdown、/release.json、/skills/install-sip/SKILL.md、/.well-known/agent-skills/index.json、/.well-known/api-catalog、/.well-known/mcp/server-card.json 与含 Content-Signal 的 /robots.txt）。
 * [POS]: 官网 AgentReady 协议与机器可读发现层生成器，由 build.mjs 调用。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {ANDROID} from './android.mjs';
import {IOS} from './ios.mjs';
import { createHash } from 'node:crypto';
import { COPY, FACTS, LINKS, ORIGIN, RELEASE } from './content.mjs';
import { buildLlmsTxt } from './llms.mjs';

// 安装指南与服务卡片共用本机连接说明。实际地址以当前客户端为准。
const mcpEndpoint = 'http://127.0.0.1:41937/mcp';
const mcpSetup = 'In Sip, use Settings → Integrations to copy the local MCP setup instructions. Check the actual address under Advanced Settings. Use read-only access unless the user explicitly requests writes. Keep credentials on the device.';

function sha256Hex(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function routePath(lang, page) {
  const prefix = lang === 'en' ? '/en' : '';
  if (page === 'home') return prefix ? `${prefix}/` : '/';
  return `${prefix}/${page}/`;
}

export function buildRobotsTxt() {
  return `# Sip (细品) — AgentReady robots.txt
# Content Signals (https://contentsignals.org/)
# This open-source product website welcomes search indexing, AI grounding, and agent discovery.

User-agent: *
Content-Signal: ai-train=yes, search=yes, ai-input=yes
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
# LLM discovery: ${ORIGIN}/llms.txt
# Full corpus:   ${ORIGIN}/llms-full.txt
# API catalog:   ${ORIGIN}/.well-known/api-catalog
`;
}

export function buildPublicReleaseJson() {
  return JSON.stringify(
    {
      schemaVersion: '1.0',
      product: 'Sip (细品)',
      appId: 'ai.qiaomu.sip',
      version: RELEASE.version,
      tag: RELEASE.tag,
      build: RELEASE.build,
      installerBuild: RELEASE.installerBuild,
      date: RELEASE.date,
      license: 'AGPL-3.0-only',
      website: ORIGIN,
      repository: LINKS.repo,
      releaseUrl: RELEASE.releaseUrl,
      ios: IOS,
      android: ANDROID,
      downloads: {
        macosArm64: {
          url: RELEASE.dmgVersionedUrl,
          filename: RELEASE.dmgFilename,
          size: RELEASE.dmgSize,
          sha256: RELEASE.dmgSha256,
          notarized: true,
          minOs: 'macOS 14+',
        },
        macosIntel: {
          url: RELEASE.intelUrl,
          filename: RELEASE.intelFilename,
          size: RELEASE.intelSize,
          sha256: RELEASE.intelSha,
          notarized: true,
          minOs: 'macOS 14+',
        },
        homebrew: { command: RELEASE.brew },
        ...(RELEASE.linuxSha ? { linuxX64: {
          url: RELEASE.linuxUrl, filename: RELEASE.linuxFilename,
          size: RELEASE.linuxSize, sha256: RELEASE.linuxSha, preview: true,
          testedOn: 'Ubuntu 24.04 x64',
        }} : {}),
        ...(RELEASE.appImageUrl ? { linuxAppImageX64: {
          url: RELEASE.appImageUrl, filename: RELEASE.appImageAsset,
          size: RELEASE.appImageSize, sha256: RELEASE.appImageSha, preview: true,
          testedOn: 'Ubuntu 24.04 x64',
        }} : {}),
        windowsX64: {
          size: RELEASE.winSize, sha256: RELEASE.winSha,
          url: RELEASE.winUrl,
          filename: RELEASE.winFilename,
          minOs: RELEASE.minWinOS,
        },
        macosArm64OtaTar: {
          sha256: RELEASE.tarSha256,
        },
      },
      agentDiscovery: {
        llmsTxt: `${ORIGIN}/llms.txt`,
        llmsFullTxt: `${ORIGIN}/llms-full.txt`,
        apiCatalog: `${ORIGIN}/.well-known/api-catalog`,
        agentSkills: `${ORIGIN}/.well-known/agent-skills/index.json`,
        mcpServerCard: `${ORIGIN}/.well-known/mcp/server-card.json`,
      },
    },
    null,
    2
  ) + '\n';
}

export function buildPageMarkdown(lang, page) {
  const c = COPY[lang];
  const url = `${ORIGIN}${routePath(lang, page)}`;
  const header = [
    `---`,
    `title: "${c[page].title.replace(/"/g, '\\"')}"`,
    `url: "${url}"`,
    `lang: "${c.lang}"`,
    `version: "${RELEASE.tag}"`,
    `updated: "${RELEASE.date}"`,
    `llms: "${ORIGIN}/llms.txt"`,
    `---`,
    '',
  ].join('\n');

  if (page === 'home') {
    return (
      header +
      `# ${c.home.title}\n\n` +
      `> ${c.home.description}\n\n` +
      `- **Latest Release**: ${RELEASE.tag} (build ${RELEASE.build}, ${RELEASE.date})\n` +
      `- **macOS Apple Silicon DMG**: ${RELEASE.dmgVersionedUrl} (${RELEASE.dmgSize}, SHA-256: \`${RELEASE.dmgSha256}\`)\n` +
      `- **macOS Intel DMG**: ${RELEASE.intelUrl} (${RELEASE.intelSize}, SHA-256: \`${RELEASE.intelSha}\`)\n` +
      `- **Sip for Chrome**: ${LINKS.chrome}\n` +
      `- **iOS (TestFlight beta, ${IOS.minOs}+)**: ${IOS.url}\n` +
      `- **Android v${ANDROID.version}** (free, closed source): ${ANDROID.url}\n` +
      `- **Homebrew**: ${RELEASE.brew}\n` +
      (RELEASE.linuxSha ? `- **Linux x64 preview**: ${RELEASE.linuxUrl} (SHA-256: ${RELEASE.linuxSha})\n` : '') +
      (RELEASE.appImageUrl ? `- **Linux x64 AppImage preview**: ${RELEASE.appImageUrl} (SHA-256: ${RELEASE.appImageSha})\n` : '') +
      `- **Windows x64 ZIP**: ${RELEASE.winUrl}\n` +
      `- **Release Notes**: ${ORIGIN}${routePath(lang, 'download')}#changelog\n` +
      `- **Machine-Readable Metadata**: ${ORIGIN}/release.json\n` +
      `- **Agent Guide**: ${ORIGIN}/llms.txt\n\n` +
      `## Core Modules\n\n` +
      c.features.sections
        .map((s) => `- **${s.index} ${s.title}**: ${s.subtitle}`)
        .join('\n') +
      `\n\n## Navigation\n\n` +
      `- Features: ${ORIGIN}${routePath(lang, 'features')}\n` +
      `- Download: ${ORIGIN}${routePath(lang, 'download')}\n` +
      `- FAQ: ${ORIGIN}${routePath(lang, 'faq')}\n`
    );
  }

  if (page === 'features') {
    const sectionsMd = c.features.sections
      .map(
        (s) =>
          `## ${s.index}. ${s.title}\n\n_${s.subtitle}_\n\n` +
          s.points.map((p) => `- ${p}`).join('\n')
      )
      .join('\n\n');

    const shortcutsMd = c.features.shortcuts
      .map((sc) => `| \`${sc.keys}\` | ${sc.desc} |`)
      .join('\n');

    return (
      header +
      `# ${c.features.h1}\n\n` +
      `> ${c.features.lead}\n\n` +
      `${sectionsMd}\n\n` +
      `## ${c.features.shortcutsTitle}\n\n` +
      `| Shortcut | Action |\n| --- | --- |\n${shortcutsMd}\n`
    );
  }

  if (page === 'download') {
    return (
      header +
      `# ${c.download.title}\n\n` +
      `- **Version**: ${RELEASE.tag} (build ${RELEASE.build}, released ${RELEASE.date})\n` +
      `- **Signing**: ${c.home.signingValue}\n\n` +
      `## Downloads\n\n` +
      `| Platform | File | Size | SHA-256 | URL |\n` +
      `| --- | --- | --- | --- | --- |\n` +
      `| iOS (${IOS.devices}, ${IOS.minOs}+) | TestFlight public beta | Free | — | ${IOS.url} |\n` +
      `| Android v${ANDROID.version} ARM64 | ${ANDROID.filename} | ${ANDROID.size} | ${ANDROID.sha256} | ${ANDROID.url} |\n` +
      `| macOS Apple Silicon | \`${RELEASE.dmgFilename}\` | ${RELEASE.dmgSize} | \`${RELEASE.dmgSha256}\` | ${RELEASE.dmgVersionedUrl} |\n` +
      `| macOS Intel | \`${RELEASE.intelFilename}\` | ${RELEASE.intelSize} | \`${RELEASE.intelSha}\` | ${RELEASE.intelUrl} |\n` +
      (RELEASE.linuxSha ? `| Ubuntu 24.04 x64 preview | ${RELEASE.linuxFilename} | ${RELEASE.linuxSize} | ${RELEASE.linuxSha} | ${RELEASE.linuxUrl} |\n` : '') +
      (RELEASE.appImageUrl ? `| Ubuntu 24.04 x64 AppImage preview | ${RELEASE.appImageAsset} | ${RELEASE.appImageSize} | ${RELEASE.appImageSha} | ${RELEASE.appImageUrl} |\n` : '') +
      `| Windows 10/11 x64 | \`${RELEASE.winFilename}\` | Portable ZIP | See release .sha256 | ${RELEASE.winUrl} |\n\n` +
      `- **Sip for Chrome**: ${LINKS.chrome}\n\n` +
      `## Automated Agent Installation Prompt\n\n` +
      '```text\n' +
      c.home.agentPrompt +
      '\n```\n'
    );
  }

  // faq
  const faqItems = (c.faq.groups || [])
    .flatMap((g) => g.items || [])
    .concat(c.faq.items || []);
  const faqMd = faqItems
    .map((item) => `### ${item.q}\n\n${Array.isArray(item.a) ? item.a.join('\n\n') : item.a}`)
    .join('\n\n');

  return (
    header +
    `# ${c.faq.title}\n\n` +
    `> ${c.faq.description || ''}\n\n` +
    `${faqMd}\n`
  );
}

export function buildLlmsFullTxt() {
  const parts = [
    buildLlmsTxt().trim(),
    '---',
    '# Full Website Corpus (Chinese)',
    buildPageMarkdown('zh', 'features').trim(),
    buildPageMarkdown('zh', 'download').trim(),
    buildPageMarkdown('zh', 'faq').trim(),
    '---',
    '# Full Website Corpus (English)',
    buildPageMarkdown('en', 'features').trim(),
    buildPageMarkdown('en', 'download').trim(),
    buildPageMarkdown('en', 'faq').trim(),
  ];
  return parts.join('\n\n') + '\n';
}

export function buildInstallSkillMd() {
  return `---
name: install-sip
description: Verify checksums and install Sip (细品) native macOS/Windows AI learning workstation, or connect your agent to Sip's embedded local MCP server.
---

# Install & Connect Sip (细品)

## 1. Check Latest Release Metadata
Fetch structured release JSON from:
- ${ORIGIN}/release.json
- Or read ${ORIGIN}/llms.txt

Current version: \`${RELEASE.tag}\` (build ${RELEASE.build}, ${RELEASE.date})

## 2. Verified macOS Installation
1. Detect CPU architecture with \`uname -m\` (\`arm64\` vs \`x86_64\`).
2. Download the matching notarized DMG:
   - Apple Silicon: \`${RELEASE.dmgVersionedUrl}\` (SHA-256: \`${RELEASE.dmgSha256}\`)
   - Intel: \`${RELEASE.intelUrl}\` (SHA-256: \`${RELEASE.intelSha}\`)
3. Verify SHA-256 with \`shasum -a 256\` before mounting. Abort immediately if mismatched.
4. Mount read-only with \`hdiutil attach -nobrowse -readonly\`, copy \`Sip.app\` to \`/Applications/Sip.app\`, and detach. Never use \`sudo\`, \`xattr -cr\`, or disable Gatekeeper.

The bundled Safari extension is optional. The user enables it and chooses which sites to allow. See ${ORIGIN}/en/faq/#safari.

## 3. Connect Local Sip MCP Server
Keep Sip running for Streamable HTTP. ${mcpSetup}
- Default endpoint: \`${mcpEndpoint}\`
- Verify the connection with \`tools/list\` without reading personal notes.
- Discovery card: ${ORIGIN}/.well-known/mcp/server-card.json
`;
}

export function buildAgentSkillsIndex(skillMd) {
  return JSON.stringify(
    {
      $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
      skills: [
        {
          name: 'install-sip',
          type: 'skill-md',
          description:
            'Verify SHA-256 checksums, install Sip (细品) desktop client on macOS/Windows, and connect to Sip embedded local MCP knowledge server.',
          url: `${ORIGIN}/skills/install-sip/SKILL.md`,
          digest: `sha256:${sha256Hex(skillMd)}`,
        },
      ],
    },
    null,
    2
  ) + '\n';
}

export function buildApiCatalog() {
  return JSON.stringify(
    {
      linkset: [
        {
          anchor: `${ORIGIN}/release.json`,
          'service-desc': [
            {
              href: `${ORIGIN}/llms.txt`,
              type: 'text/plain',
            },
          ],
          'service-doc': [
            {
              href: `${ORIGIN}/llms-full.txt`,
              type: 'text/markdown',
            },
          ],
          status: [
            {
              href: LINKS.releases,
              type: 'text/html',
            },
          ],
        },
        {
          anchor: `${ORIGIN}/`,
          describedby: [
            {
              href: `${ORIGIN}/llms.txt`,
              type: 'text/plain',
            },
            {
              href: `${ORIGIN}/llms-full.txt`,
              type: 'text/markdown',
            },
          ],
          alternate: [
            {
              href: `${ORIGIN}/index.md`,
              type: 'text/markdown',
            },
            {
              href: `${ORIGIN}/en/index.md`,
              type: 'text/markdown',
            },
          ],
          'agent-skills': [
            {
              href: `${ORIGIN}/.well-known/agent-skills/index.json`,
              type: 'application/json',
            },
          ],
          'mcp-server-card': [
            {
              href: `${ORIGIN}/.well-known/mcp/server-card.json`,
              type: 'application/json',
            },
          ],
        },
      ],
    },
    null,
    2
  ) + '\n';
}

export function buildMcpServerCard() {
  return JSON.stringify(
    {
      serverInfo: {
        name: 'sip-local-brain',
        title: 'Sip (细品) Local Knowledge Brain MCP',
        version: RELEASE.version,
        description:
          'Local MCP server for RSS articles, transcripts, ebooks and highlights. The tools below are read-only examples. Use tools/list for the current connection.',
        homepage: ORIGIN,
      },
      transport: {
        type: 'streamable-http',
        endpoint: mcpEndpoint,
        scope: 'localhost',
        authentication: {
          type: 'bearer',
          notes: mcpSetup,
        },
      },
      capabilities: {
        tools: true,
        resources: false,
        prompts: false,
      },
      tools: [
        'sip_search_knowledge',
        'sip_get_ambient_connections',
        'sip_list_highlights',
        'sip_get_document',
        'sip_fetch_content',
      ],
      facts: {
        curatedSources: FACTS.sources,
        supportedLocalAgents: Number(FACTS.localAgents),
        mcpTools: Number(FACTS.mcpTools),
      },
    },
    null,
    2
  ) + '\n';
}
