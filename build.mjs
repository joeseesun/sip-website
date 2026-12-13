#!/usr/bin/env node
/**
 * [INPUT]: src/content.mjs 与 public 品牌资源。
 * [OUTPUT]: 生成双语页面与图标清单。图标按内容更新缓存。
 * [POS]: 官网静态资源构建。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
// Zero-dependency static site builder for Sip (细品) — Paloma Index Editorial Edition
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, cpSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COPY, LINKS, ORIGIN, RELEASE, buildLlmsTxt } from './src/content.mjs';
import { ICONS } from './src/icons.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const PUB = join(ROOT, 'public');

const CSS_SRC = readFileSync(join(ROOT, 'src/styles.css'), 'utf8');
const JS_SRC = readFileSync(join(ROOT, 'src/site.js'), 'utf8');
const hashBuf = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 8);
const CSS_HASH = hashBuf(CSS_SRC);
const JS_HASH = hashBuf(JS_SRC);

const assetHashCache = new Map();
function assetUrl(relPath) {
  const clean = relPath.startsWith('/') ? relPath.slice(1) : relPath;
  if (!assetHashCache.has(clean)) {
    const full = join(PUB, clean);
    assetHashCache.set(clean, existsSync(full) ? hashBuf(readFileSync(full)) : 'v1');
  }
  return `/${clean}?v=${assetHashCache.get(clean)}`;
}

const UMAMI_SRC = 'https://umami.qiaomu.ai/script.js';
const UMAMI_ID = (
  process.env.UMAMI_WEBSITE_ID ||
  (existsSync(join(ROOT, 'umami-id.txt')) ? readFileSync(join(ROOT, 'umami-id.txt'), 'utf8') : '')
).trim();

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function icon(name, cls = '') {
  const body = ICONS[name] || '';
  return `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function routePath(lang, page) {
  const prefix = lang === 'en' ? '/en' : '';
  if (page === 'home') return prefix ? `${prefix}/` : '/';
  return `${prefix}/${page}/`;
}

function writeOut(rel, content) {
  const full = join(DIST, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

function renderAgentBlock(lang, suffix = '') {
  const h = COPY[lang].home;
  const preId = `agent-prompt-${lang}${suffix}`;
  return `
  <div class="agent-card">
    <div class="agent-card-head">
      <span class="agent-card-title">${icon('terminal')} ${lang === 'zh' ? '交给 Agent · 一键复制给 AI 代理执行' : 'HAND OFF TO AGENT · COPY FOR YOUR AI CLI'}</span>
      <button type="button" class="btn btn-ink btn-sm" data-copy="${preId}" data-copy-target="${preId}" data-copied-label="${esc(h.agentCopied)}" data-track="copy-agent-prompt">
        ${icon('copy')} <span data-copy-label>${esc(h.agentCopy)}</span>
      </button>
    </div>
    <pre class="agent-pre" id="${preId}">${esc(h.agentPrompt)}</pre>
    <div class="agent-card-foot">
      <span>${lang === 'zh' ? '不含 sudo，不关闭 Gatekeeper，全程 SHA-256 校验。' : 'No sudo, no Gatekeeper bypass, full SHA-256 verification.'}</span>
      <a class="editorial-link" href="/llms.txt">${esc(h.agentLlmsLabel)} ${icon('arrow_up_right')}</a>
    </div>
  </div>`;
}

function renderModals(c) {
  const m = c.modals;
  return `
<dialog id="modal-reward" class="sip-modal" aria-labelledby="modal-reward-title">
  <div class="modal-head">
    <h3 id="modal-reward-title">${esc(m.rewardTitle)}</h3>
    <button type="button" class="modal-close" data-modal-close aria-label="${esc(c.actions.close)}">${icon('x')}</button>
  </div>
  <div class="modal-body">
    <p>${esc(m.rewardText)}</p>
    <div class="qr-card">
      <img src="${assetUrl('/img/reward-qr.png')}" alt="${esc(m.rewardCaption)}" width="220" height="220" loading="lazy">
      <div class="qr-name">${esc(m.rewardCaption)}</div>
    </div>
  </div>
</dialog>

<dialog id="modal-follow" class="sip-modal" aria-labelledby="modal-follow-title">
  <div class="modal-head">
    <h3 id="modal-follow-title">${esc(m.followTitle)}</h3>
    <button type="button" class="modal-close" data-modal-close aria-label="${esc(c.actions.close)}">${icon('x')}</button>
  </div>
  <div class="modal-body">
    <p>${esc(m.followText)}</p>
    <div class="qr-card">
      <img src="${assetUrl('/img/wechat-qr.jpg')}" alt="${esc(m.followWechatName)}" width="220" height="220" loading="lazy">
      <div class="qr-name">${esc(m.followWechatName)}</div>
      <div class="qr-caption">${esc(m.followWechatDesc)}</div>
    </div>
    <div class="follow-links">
      ${m.followLinks
        .map(([label, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer"><span>${esc(label)}</span>${icon('arrow_up_right')}</a>`)
        .join('')}
    </div>
  </div>
</dialog>`;
}

function renderLayout({ lang, page, title, description, body, jsonLd }) {
  const c = COPY[lang];
  const otherLang = lang === 'zh' ? 'en' : 'zh';
  const currentUrl = `${ORIGIN}${routePath(lang, page)}`;
  const zhUrl = `${ORIGIN}${routePath('zh', page)}`;
  const enUrl = `${ORIGIN}${routePath('en', page)}`;
  const otherHref = routePath(otherLang, page);

  const navItems = c.nav
    .map(([label, target]) => {
      const active = page === target ? ' is-active' : '';
      return `<a class="nav-item${active}" href="${routePath(lang, target)}">${esc(label)}</a>`;
    })
    .join('<span class="nav-sep" aria-hidden="true">—</span>');

  const mobileNav = c.nav
    .map(([label, target]) => {
      const active = page === target ? ' is-active' : '';
      return `<a class="nav-item${active}" href="${routePath(lang, target)}">${esc(label)}</a>`;
    })
    .join('');

  const footerLink = ([label, target]) => {
    const isExt = target.startsWith('http');
    const href = isExt ? target : routePath(lang, target);
    const attrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<li><a href="${esc(href)}"${attrs}>${esc(label)}</a></li>`;
  };

  const umamiTag = UMAMI_ID
    ? `\n  <script defer src="${UMAMI_SRC}" data-website-id="${esc(UMAMI_ID)}" data-domains="sip.qiaomu.ai"></script>`
    : '';

  const ldTag = jsonLd
    ? `\n  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : '';

  return `<!doctype html>
<html lang="${esc(c.lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#f5f4f0">
  <link rel="canonical" href="${esc(currentUrl)}">
  <link rel="alternate" hreflang="zh-Hans" href="${esc(zhUrl)}">
  <link rel="alternate" hreflang="en" href="${esc(enUrl)}">
  <link rel="alternate" hreflang="x-default" href="${esc(zhUrl)}">
  <link rel="icon" type="image/png" sizes="32x32" href="${assetUrl('/icons/icon-32.png')}">
  <link rel="apple-touch-icon" sizes="180x180" href="${assetUrl('/icons/apple-touch-icon.png')}">
  <link rel="manifest" href="/manifest.webmanifest?v=${hashBuf(buildManifest())}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Sip (细品)">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(currentUrl)}">
  <meta property="og:image" content="${ORIGIN}${assetUrl('/og.png')}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:creator" content="@vista8">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${ORIGIN}${assetUrl('/og.png')}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Noto+Sans+SC:wght@400;500;600;700&family=Noto+Serif+SC:wght@500;600;700&display=swap">
  <link rel="stylesheet" href="https://fontsapi.zeoseven.com/292/main/result.css">
  <link rel="stylesheet" href="/styles.css?v=${CSS_HASH}">${umamiTag}${ldTag}
</head>
<body>
  <header class="site-header">
    <div class="wrap nav-bar">
      <a class="brand-link" href="${routePath(lang, 'home')}">
        <img src="${assetUrl('/brand/mark.png')}" alt="Sip" width="24" height="24">
        <b>${esc(c.brand)}</b>
        <span class="brand-zh">${esc(c.brandZh)}</span>
      </a>
      <div class="nav-right">
        <nav class="nav-links" aria-label="Main">
          ${navItems}
          <span class="nav-sep" aria-hidden="true">—</span>
          <button type="button" class="nav-item" data-modal-open="modal-reward">${esc(c.actions.reward)}</button>
          <span class="nav-sep" aria-hidden="true">—</span>
          <button type="button" class="nav-item" data-modal-open="modal-follow">${esc(c.actions.follow)}</button>
          <span class="nav-sep" aria-hidden="true">—</span>
          <a class="nav-item" href="${esc(LINKS.websiteRepo)}" target="_blank" rel="noopener noreferrer">GitHub</a>
          <span class="nav-sep" aria-hidden="true">—</span>
          <a class="nav-item nav-lang" href="${otherHref}">${esc(c.otherLangLabel)}</a>
        </nav>
        <a class="btn btn-ink btn-sm hide-sm" href="${routePath(lang, 'download')}">${icon('download')}<span>${lang === 'zh' ? `下载 v${RELEASE.version}` : `Download v${RELEASE.version}`}</span></a>
        <button type="button" class="menu-toggle" data-menu-toggle aria-expanded="false" aria-controls="mobile-drawer" aria-label="${esc(c.actions.menu)}">
          ${icon('menu')}
        </button>
      </div>
    </div>
    <div id="mobile-drawer" class="mobile-drawer">
      <div class="wrap">
        <div class="mobile-drawer-list">
          ${mobileNav}
          <a class="nav-item nav-lang" href="${otherHref}">${esc(c.otherLangLabel)}</a>
        </div>
        <div class="mobile-drawer-actions">
          <button type="button" class="btn btn-hairline btn-sm" data-modal-open="modal-reward">${esc(c.actions.reward)}</button>
          <button type="button" class="btn btn-hairline btn-sm" data-modal-open="modal-follow">${esc(c.actions.follow)}</button>
          <a class="btn btn-ink btn-sm" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(c.actions.download)}</span></a>
        </div>
      </div>
    </div>
  </header>

  <main>
    ${body}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-top">
        <div>
          <a class="brand-link" href="${routePath(lang, 'home')}">
            <img src="${assetUrl('/brand/mark.png')}" alt="Sip" width="24" height="24">
            <b>${esc(c.brand)}</b>
            <span class="brand-zh">${esc(c.brandZh)}</span>
          </a>
          <p class="footer-tagline">${esc(c.footer.tagline)}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn btn-hairline btn-sm" data-modal-open="modal-reward">${icon('heart')}<span>${esc(c.actions.reward)}</span></button>
            <button type="button" class="btn btn-hairline btn-sm" data-modal-open="modal-follow">${icon('message_circle')}<span>${esc(c.actions.follow)}</span></button>
          </div>
        </div>
        <div class="footer-col">
          <h4>${esc(c.footer.col1Title)}</h4>
          <ul>${c.footer.col1Links.map(footerLink).join('')}</ul>
        </div>
        <div class="footer-col">
          <h4>${esc(c.footer.col2Title)}</h4>
          <ul>${c.footer.col2Links.map(footerLink).join('')}</ul>
        </div>
        <div class="footer-col">
          <h4>${esc(c.footer.col3Title)}</h4>
          <ul>${c.footer.col3Links.map(footerLink).join('')}</ul>
        </div>
      </div>
      <div class="footer-bottom">
        <b>Sip · 细品</b>
        <span>${esc(c.footer.colophon)}</span>
        <span style="font-family:var(--font-mono)">sip.qiaomu.ai · v${RELEASE.version} · 2026</span>
      </div>
    </div>
  </footer>
  ${renderModals(c)}
  <script defer src="/site.js?v=${JS_HASH}"></script>
</body>
</html>`;
}

function renderHome(lang) {
  const c = COPY[lang];
  const h = c.home;

  const heroTitleHtml =
    lang === 'zh'
      ? '少刷信息流，<br>把好内容细品成知识。'
      : 'Scroll less.<br>Sip every good idea.';

  const plateOrder = [
    {
      num: '01',
      plate: 'plate-ochre',
      meta: lang === 'zh' ? '01 / 流式 AI 伴读<br>RSS · 深度对话 · 2026' : '01 / Streaming AI Companion<br>RSS · Deep Study · 2026',
      heading: lang === 'zh' ? '划线即问，流式深读' : 'Streaming Companion',
      data: h.showcases[0],
    },
    {
      num: '02',
      plate: 'plate-rose',
      meta: lang === 'zh' ? '02 / 本机 AI Agent<br>7 款 CLI · 免 API Key' : '02 / Local AI Agents<br>7 CLIs · Zero API Keys',
      heading: lang === 'zh' ? '复用本机七款代理' : 'Local CLI Agents',
      data: h.showcases[1],
    },
    {
      num: '03',
      plate: 'plate-pine',
      meta: lang === 'zh' ? '03 / 小红书知识卡片<br>8 套模板 · 4 款开源字体' : '03 / Visual Card Studio<br>8 Themes · 4 CJK Fonts',
      heading: lang === 'zh' ? '知识卡片出版工坊' : 'Knowledge Card Studio',
      data: h.showcases[2],
    },
    {
      num: '04',
      plate: 'plate-ice',
      meta: lang === 'zh' ? '04 / 纯本地隐私推荐<br>三池轮换 · 零云端上报' : '04 / Private For You<br>On-Device Rust · Zero Cloud',
      heading: lang === 'zh' ? '纯本地为你推荐' : 'Private For You',
      data: h.showcases[3],
    },
  ];

  const body = `
  <section class="hero wrap">
    <div class="hero-head">
      <div>
        <p class="hero-eyebrow">${esc(h.eyebrow)}</p>
        <h1 class="hero-title">${heroTitleHtml}</h1>
      </div>
      <div>
        <p class="hero-lead">${esc(h.lead)}</p>
        <div class="hero-actions">
          <a class="btn btn-ink" href="${esc(RELEASE.dmgVersionedUrl)}" data-track-click="download-dmg-hero">
            ${icon('download')}<span>${esc(h.primaryCta)}</span>
          </a>
          <a class="btn btn-outline" href="${routePath(lang, 'features')}">${esc(h.secondaryCta)}</a>
        </div>
      </div>
    </div>

    <div class="hero-specbar">
      ${h.metaRow
        .map(
          ([k, v]) => `
      <div class="hero-spec-cell">
        <div class="hero-spec-label">${esc(k)}</div>
        <div class="hero-spec-val">${esc(v)}</div>
      </div>`
        )
        .join('')}
    </div>

    <div class="hero-stage">
      <img src="${assetUrl('/img/workspace.webp')}" alt="${esc(h.heroCaption)}" width="1600" height="997" fetchpriority="high">
      <div class="hero-stage-cap">
        <span>FIG 00 — SIP NATIVE MACOS WORKSPACE</span>
        <span>V${RELEASE.version} · ${RELEASE.dmgSize}</span>
      </div>
    </div>
  </section>

  <section class="section wrap" id="work">
    ${plateOrder
      .map(
        (item) => `
    <article class="project">
      <div class="meta project-meta">
        <div>${item.meta}</div>
        <p class="project-meta-desc">${esc(item.data.desc)}</p>
      </div>
      <div>
        <h2>${item.heading}</h2>
        <div class="visual-plate ${item.plate}">
          <img src="${assetUrl(item.data.img)}" alt="${esc(item.data.alt)}" width="${item.data.w}" height="${item.data.h}" loading="lazy">
          ${
            item.data.extraImg
              ? `<img class="plate-secondary" src="${assetUrl(item.data.extraImg)}" alt="${esc(item.data.extraAlt)}" width="${item.data.extraW}" height="${item.data.extraH}" loading="lazy">`
              : ''
          }
        </div>
      </div>
    </article>`
      )
      .join('')}
  </section>

  <section class="section wrap">
    <div class="asymmetric">
      <div class="meta">
        <strong>${lang === 'zh' ? '06 / 模块目录' : '06 / Architecture'}</strong>
        ${esc(h.pillarsTitle)}
      </div>
      <div>
        <div class="index-table">
          ${h.pillars
            .map(
              (p) => `
          <div class="index-row">
            <span class="index-num">${esc(p.index)}</span>
            <span class="index-title">${esc(p.title)}</span>
            <p class="index-text">${esc(p.text)}</p>
          </div>`
            )
            .join('')}
        </div>
        <div class="metrics-row">
          ${h.stats
            .map(
              ([num, label]) => `
          <div>
            <div class="metric-val">${esc(num)}</div>
            <div class="metric-label">${esc(label)}</div>
          </div>`
            )
            .join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="section wrap about-grid" id="about">
    <span class="meta"><strong>${lang === 'zh' ? 'About / 理念' : 'About / Ethos'}</strong>Sip · 细品</span>
    <div>
      <p class="about-statement">${esc(h.quoteText)}</p>
      <p class="about-sub">${esc(h.closingText)}</p>
      <div class="hero-actions" style="margin-top:32px">
        <a class="btn btn-ink" href="${esc(RELEASE.dmgVersionedUrl)}" data-track-click="download-dmg-about">
          ${icon('download')}<span>${esc(h.primaryCta)}</span>
        </a>
        <a class="btn btn-outline" href="${routePath(lang, 'faq')}">${lang === 'zh' ? '阅读常见问题' : 'Read FAQ'}</a>
      </div>
    </div>
  </section>

  <section class="section wrap" id="agent-handoff">
    <div class="asymmetric">
      <div class="meta">
        <strong>${lang === 'zh' ? 'Agent / 自动安装' : 'Agent / Handoff'}</strong>
        ${esc(h.agentTitle)}
        <p class="project-meta-desc">${esc(h.agentLead)}</p>
      </div>
      <div>
        ${renderAgentBlock(lang, '-home')}
      </div>
    </div>
  </section>`;

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Sip (细品)', url: ORIGIN },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Sip (细品)',
      applicationCategory: 'EducationApplication',
      operatingSystem: 'macOS 14+ (Apple Silicon)',
      softwareVersion: RELEASE.version,
      downloadUrl: RELEASE.dmgLatestUrl,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@type': 'Person', name: 'Joe (向阳乔木)', url: LINKS.blog },
    },
  ];

  return renderLayout({ lang, page: 'home', title: h.title, description: h.description, body, jsonLd });
}

function renderFeatures(lang) {
  const f = COPY[lang].features;
  const h = COPY[lang].home;
  const plates = ['plate-ice', 'plate-ochre', 'plate-pine', 'plate-rose', 'plate-ochre', 'plate-ice'];

  const body = `
  <section class="sub-hero wrap">
    <div class="meta">${esc(f.eyebrow)}</div>
    <h1>${esc(f.h1)}</h1>
    <p>${esc(f.lead)}</p>
  </section>

  <section class="section wrap">
    ${f.sections
      .map(
        (s, idx) => `
    <article class="project" id="${esc(s.id)}">
      <div class="meta project-meta">
        <strong>${esc(s.index)} / ${esc(s.id.toUpperCase())}</strong>
        ${esc(s.subtitle)}
      </div>
      <div>
        <h2>${esc(s.title)}</h2>
        <ul class="detail-list">
          ${s.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}
        </ul>
        ${
          s.img
            ? `<div class="visual-plate ${plates[idx % plates.length]}">
          <img src="${assetUrl(s.img)}" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" loading="lazy">
        </div>`
            : ''
        }
      </div>
    </article>`
      )
      .join('')}
  </section>

  <section class="section wrap">
    <div class="asymmetric">
      <div class="meta">
        <strong>KEYBOARD</strong>
        ${esc(f.shortcutsTitle)}
        <p class="project-meta-desc">${esc(f.shortcutsLead)}</p>
      </div>
      <div class="kbd-list">
        ${f.shortcuts
          .map(
            ([key, desc]) => `
        <div class="kbd-row">
          <span>${esc(desc)}</span>
          <kbd>${esc(key)}</kbd>
        </div>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="section wrap about-grid">
    <span class="meta"><strong>DOWNLOAD</strong>Sip v${RELEASE.version}</span>
    <div>
      <p class="about-statement">${esc(h.closingTitle)}</p>
      <div class="hero-actions" style="margin-top:28px">
        <a class="btn btn-ink" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(h.primaryCta)}</span></a>
      </div>
    </div>
  </section>`;

  return renderLayout({ lang, page: 'features', title: f.title, description: f.description, body });
}

function renderDownload(lang) {
  const d = COPY[lang].download;
  const h = COPY[lang].home;

  const body = `
  <section class="sub-hero wrap">
    <div class="meta">${esc(d.eyebrow)}</div>
    <h1>${esc(d.h1)}</h1>
    <p>${esc(d.lead)}</p>
  </section>

  <section class="section wrap">
    <div class="asymmetric">
      <div class="meta">
        <strong>RELEASE V${RELEASE.version}</strong>
        BUILD ${RELEASE.build} · ${RELEASE.date}
        <p class="project-meta-desc">${esc(d.otaTitle)}</p>
        <ul class="detail-list" style="margin-top:16px">
          ${d.otaPoints.map((pt) => `<li style="font-size:13.5px;padding:12px 0">${esc(pt)}</li>`).join('')}
        </ul>
      </div>
      <div class="dl-panel">
        <h2 style="font-family:var(--font-serif);font-size:28px;margin:0;font-weight:600">${esc(d.cardTitle)}</h2>
        <div class="dl-tags">
          ${d.cardBadges.map((b) => `<span class="dl-tag">${esc(b)}</span>`).join('')}
        </div>
        <div class="hero-actions">
          <a class="btn btn-ink" href="${esc(RELEASE.dmgVersionedUrl)}" data-track-click="download-dmg-page">
            ${icon('download')}<span>${esc(d.primaryAction)}</span>
          </a>
          <a class="btn btn-outline" href="${esc(RELEASE.releaseUrl)}" target="_blank" rel="noopener noreferrer">
            <span>${esc(d.allReleases)}</span>${icon('arrow_up_right')}
          </a>
        </div>

        <div class="sha-panel">
          <div class="meta">${esc(d.shaLabel)}</div>
          <div class="sha-row">
            <code class="sha-code" id="dmg-sha256">${esc(RELEASE.dmgSha256)}</code>
            <button type="button" class="btn btn-hairline btn-sm" data-copy="dmg-sha256" data-copy-target="dmg-sha256" data-copied-label="${esc(d.copied)}" data-copy-failed-label="${esc(d.copyFailed)}" data-track="copy-sha256">
              ${icon('copy')} <span data-copy-label>${esc(d.copySha)}</span>
            </button>
          </div>
          <div class="meta" style="margin-top:14px">${esc(d.verifyCmdLabel)}</div>
          <code class="sha-code">${esc(d.verifyCmd)}</code>
        </div>

        <div class="honest-note">
          <h3>${esc(d.honestNoticeTitle)}</h3>
          <p>${esc(d.honestNoticeText)}</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section wrap">
    <div class="asymmetric">
      <div class="meta">
        <strong>INSTALLATION</strong>
        ${esc(d.stepsTitle)}
      </div>
      <ol class="step-list">
        ${d.steps.map((s) => `<li><div>${esc(s)}</div></li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="section wrap" id="agent-handoff">
    <div class="asymmetric">
      <div class="meta">
        <strong>${lang === 'zh' ? 'Agent / 自动安装' : 'Agent / Handoff'}</strong>
        ${esc(h.agentTitle)}
        <p class="project-meta-desc">${esc(h.agentLead)}</p>
      </div>
      <div>
        ${renderAgentBlock(lang, '-dl')}
      </div>
    </div>
  </section>`;

  return renderLayout({ lang, page: 'download', title: d.title, description: d.description, body });
}

function renderFaq(lang) {
  const q = COPY[lang].faq;

  const body = `
  <section class="sub-hero wrap">
    <div class="meta">${esc(q.eyebrow)}</div>
    <h1>${esc(q.h1)}</h1>
    <p style="margin-bottom:28px">${esc(q.lead)}</p>
    <a class="btn btn-outline btn-sm" href="${esc(LINKS.issues)}" target="_blank" rel="noopener noreferrer">
      ${icon('github')}<span>${esc(q.askBtn)}</span>${icon('arrow_up_right')}
    </a>
  </section>

  <section class="section wrap">
    <div class="asymmetric">
      <div class="meta"><strong>INDEX</strong>01 — ${String(q.items.length).padStart(2, '0')}</div>
      <div class="faq-list">
        ${q.items
          .map(
            (item, idx) => `
        <details class="faq-item" id="${esc(item.id)}"${idx < 2 ? ' open' : ''}>
          <summary>
            <span class="faq-q-wrap">
              <span class="faq-idx">${String(idx + 1).padStart(2, '0')}</span>
              <span>${esc(item.q)}</span>
            </span>
            <span class="faq-plus" aria-hidden="true">+</span>
          </summary>
          <div class="faq-answer">
            <p>${esc(item.a)}</p>
            <div class="faq-copy-row">
              <button type="button" class="btn btn-hairline btn-sm faq-copy" data-faq-copy="${esc(item.id)}" data-copied-label="${esc(q.copiedLink)}" data-failed-label="${esc(q.copyFailed)}" data-failed-hint="${esc(q.copyFailedHint)}">
                ${icon('copy')}<span data-faq-copy-label>${esc(q.copyLink)}</span>
              </button>
              <span class="faq-copy-status visually-hidden" role="status" aria-live="polite"></span>
            </div>
          </div>
        </details>`
          )
          .join('')}
      </div>
    </div>
  </section>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: q.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return renderLayout({ lang, page: 'faq', title: q.title, description: q.description, body, jsonLd });
}

function renderNotFound() {
  const nf = COPY.zh.notFound;
  const body = `
  <section class="sub-hero wrap">
    <div class="meta">HTTP 404</div>
    <h1>${esc(nf.h1)}</h1>
    <p style="margin-bottom:28px">${esc(nf.text)}</p>
    <a class="btn btn-ink" href="/">${esc(nf.back)}</a>
  </section>`;
  return renderLayout({ lang: 'zh', page: 'home', title: nf.title, description: nf.text, body });
}

function buildSitemap() {
  const pages = ['home', 'features', 'download', 'faq'];
  const urls = [];
  for (const page of pages) {
    const zh = `${ORIGIN}${routePath('zh', page)}`;
    const en = `${ORIGIN}${routePath('en', page)}`;
    for (const loc of [zh, en]) {
      urls.push(`  <url>
    <loc>${loc}</loc>
    <lastmod>${RELEASE.date}</lastmod>
    <xhtml:link rel="alternate" hreflang="zh-Hans" href="${zh}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${zh}"/>
  </url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

function buildManifest() {
  return JSON.stringify(
    {
      name: 'Sip (细品) — Native AI Learning Client',
      short_name: 'Sip',
      start_url: '/',
      display: 'standalone',
      background_color: '#f5f4f0',
      theme_color: '#f5f4f0',
      icons: [
        { src: assetUrl('/icons/icon-192.png'), sizes: '192x192', type: 'image/png' },
        { src: assetUrl('/icons/icon-512.png'), sizes: '512x512', type: 'image/png' },
        { src: assetUrl('/icons/maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2
  );
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
if (existsSync(PUB)) cpSync(PUB, DIST, { recursive: true });

writeOut('styles.css', CSS_SRC);
writeOut('site.js', JS_SRC);

for (const lang of ['zh', 'en']) {
  const pre = lang === 'en' ? 'en/' : '';
  writeOut(`${pre}index.html`, renderHome(lang));
  writeOut(`${pre}features/index.html`, renderFeatures(lang));
  writeOut(`${pre}download/index.html`, renderDownload(lang));
  writeOut(`${pre}faq/index.html`, renderFaq(lang));
}

writeOut('404.html', renderNotFound());
writeOut('llms.txt', buildLlmsTxt());
writeOut('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
writeOut('sitemap.xml', buildSitemap());
writeOut('manifest.webmanifest', buildManifest());

console.log(`Built sip.qiaomu.ai (Paloma Index · v${RELEASE.version}) -> dist/ | Umami: ${UMAMI_ID || 'NOT SET'}`);
