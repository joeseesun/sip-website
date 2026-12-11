#!/usr/bin/env node
// Zero-dependency static site builder for Sip (细品) — sip.qiaomu.ai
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
const CSS_HASH = createHash('sha256').update(CSS_SRC).digest('hex').slice(0, 8);
const JS_HASH = createHash('sha256').update(JS_SRC).digest('hex').slice(0, 8);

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
  return `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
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
  <div class="agent-box">
    <div class="agent-box-head">
      <span class="agent-box-label">${icon('terminal')} ${lang === 'zh' ? '交给 Agent · 一键复制给 AI 代理执行' : 'HAND OFF TO AGENT · COPY FOR YOUR AI CLI'}</span>
      <button type="button" class="btn btn-dark btn-sm" data-copy="${preId}" data-copy-target="${preId}" data-copied-label="${esc(h.agentCopied)}" data-track="copy-agent-prompt">
        ${icon('copy')} <span data-copy-label>${esc(h.agentCopy)}</span>
      </button>
    </div>
    <pre class="agent-pre" id="${preId}">${esc(h.agentPrompt)}</pre>
    <div class="agent-box-foot">
      <span>${lang === 'zh' ? '不含 sudo，不关闭 macOS Gatekeeper，全程 SHA-256 校验。' : 'No sudo, no Gatekeeper bypass, full SHA-256 verification.'}</span>
      <a class="text-link" href="/llms.txt">${esc(h.agentLlmsLabel)} ${icon('arrow_up_right')}</a>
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
      <img src="/img/reward-qr.png" alt="${esc(m.rewardCaption)}" width="220" height="220" loading="lazy">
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
      <img src="/img/wechat-qr.jpg" alt="${esc(m.followWechatName)}" width="220" height="220" loading="lazy">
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

  const navHtml = c.nav
    .map(([label, target]) => {
      const active = page === target ? ' is-active' : '';
      return `<a class="nav-link${active}" href="${routePath(lang, target)}">${esc(label)}</a>`;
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
  <meta name="theme-color" content="#C93326">
  <link rel="canonical" href="${esc(currentUrl)}">
  <link rel="alternate" hreflang="zh-Hans" href="${esc(zhUrl)}">
  <link rel="alternate" hreflang="en" href="${esc(enUrl)}">
  <link rel="alternate" hreflang="x-default" href="${esc(zhUrl)}">
  <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Sip (细品)">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(currentUrl)}">
  <meta property="og:image" content="${ORIGIN}/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:creator" content="@vista8">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${ORIGIN}/og.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Noto+Sans+SC:wght@400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="https://fontsapi.zeoseven.com/292/main/result.css">
  <link rel="stylesheet" href="/styles.css?v=${CSS_HASH}">${umamiTag}${ldTag}
</head>
<body>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand-link" href="${routePath(lang, 'home')}">
        <img src="/brand/mark.png" alt="Sip" width="28" height="28">
        <span class="brand-wordmark">${esc(c.brand)}<span class="brand-dot">.</span></span>
        <span class="brand-sub">${esc(c.brandZh)}</span>
      </a>
      <nav class="main-nav" aria-label="Main">
        ${navHtml}
      </nav>
      <div class="header-actions">
        <button type="button" class="icon-btn hide-sm" data-modal-open="modal-reward" aria-label="${esc(c.actions.reward)}">
          ${icon('heart')}<span>${esc(c.actions.reward)}</span>
        </button>
        <button type="button" class="icon-btn hide-sm" data-modal-open="modal-follow" aria-label="${esc(c.actions.follow)}">
          ${icon('message_circle')}<span>${esc(c.actions.follow)}</span>
        </button>
        <a class="icon-btn hide-sm" href="${esc(LINKS.websiteRepo)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          ${icon('github')}
        </a>
        <a class="lang-btn" href="${otherHref}">${esc(c.otherLangLabel)}</a>
        <a class="btn btn-primary btn-sm hide-sm" href="${routePath(lang, 'download')}">${icon('download')}<span>${lang === 'zh' ? '下载' : 'Download'}</span></a>
        <button type="button" class="menu-toggle" data-menu-toggle aria-expanded="false" aria-controls="mobile-drawer" aria-label="${esc(c.actions.menu)}">
          ${icon('menu')}
        </button>
      </div>
    </div>
    <div id="mobile-drawer" class="mobile-drawer">
      <div class="mobile-drawer-links">${navHtml}</div>
      <div class="mobile-drawer-actions">
        <button type="button" class="icon-btn" data-modal-open="modal-reward">${icon('heart')}<span>${esc(c.actions.reward)}</span></button>
        <button type="button" class="icon-btn" data-modal-open="modal-follow">${icon('message_circle')}<span>${esc(c.actions.follow)}</span></button>
        <a class="btn btn-primary btn-sm" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(c.actions.download)}</span></a>
      </div>
    </div>
  </header>

  <main>
    ${body}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <a class="brand-link" href="${routePath(lang, 'home')}">
            <img src="/brand/mark.png" alt="Sip" width="28" height="28">
            <span class="brand-wordmark">${esc(c.brand)}<span class="brand-dot">.</span></span>
            <span class="brand-sub">${esc(c.brandZh)}</span>
          </a>
          <p class="footer-tagline">${esc(c.footer.tagline)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="icon-btn" data-modal-open="modal-reward">${icon('heart')}<span>${esc(c.actions.reward)}</span></button>
            <button type="button" class="icon-btn" data-modal-open="modal-follow">${icon('message_circle')}<span>${esc(c.actions.follow)}</span></button>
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
        <span>${esc(c.footer.colophon)}</span>
        <span style="font-family:var(--font-mono)">v${RELEASE.version} · sip.qiaomu.ai</span>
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

  const body = `
  <section class="hero">
    <div class="wrap">
      <div class="grid-12 hero-top">
        <div class="col-7">
          <p class="eyebrow"><span class="eyebrow-rule"></span>${esc(h.eyebrow)}</p>
          <h1>${esc(h.h1Line1)}<br><span class="accent-text">${esc(h.h1Line2)}</span></h1>
        </div>
        <div class="col-5">
          <p class="hero-lead">${esc(h.lead)}</p>
          <div class="hero-cta">
            <a class="btn btn-primary" href="${esc(RELEASE.dmgLatestUrl)}" data-track-click="download-dmg-hero">
              ${icon('download')}<span>${esc(h.primaryCta)}</span>
            </a>
            <a class="btn btn-ghost" href="${routePath(lang, 'features')}">${esc(h.secondaryCta)}</a>
          </div>
        </div>
      </div>

      <div class="spec-strip">
        ${h.metaRow
          .map(
            ([label, val]) => `
        <div class="spec-cell">
          <div class="spec-label">${esc(label)}</div>
          <div class="spec-val">${esc(val)}</div>
        </div>`
          )
          .join('')}
      </div>

      <figure class="shot-frame" style="margin:0">
        <img src="/img/workspace.webp" alt="${esc(h.heroCaption)}" width="1600" height="997" fetchpriority="high">
        <figcaption class="shot-caption">
          <span>${esc(h.heroCaption)}</span>
          <span class="shot-caption-code">FIG 01 · SIP WORKSPACE</span>
        </figcaption>
      </figure>
    </div>
  </section>

  <section class="stats-band" aria-label="Metrics">
    <div class="wrap">
      <div class="stats-grid">
        ${h.stats
          .map(
            ([num, label]) => `
        <div class="stat-item">
          <div class="stat-num">${esc(num)}</div>
          <div class="stat-label">${esc(label)}</div>
        </div>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="grid-12 section-head">
        <div class="col-7">
          <p class="eyebrow"><span class="eyebrow-rule"></span>${esc(h.pillarsEyebrow)}</p>
          <h2 class="section-title">${esc(h.pillarsTitle)}</h2>
        </div>
        <div class="col-5">
          <p class="section-lead">${esc(h.pillarsLead)}</p>
        </div>
      </div>

      <div class="pillars-grid">
        ${h.pillars
          .map(
            (p) => `
        <article class="pillar-card">
          <div class="pillar-top">
            <span class="pillar-index">${esc(p.index)}</span>
            ${icon(p.icon, 'pillar-icon')}
          </div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.text)}</p>
        </article>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="section section-surface">
    <div class="wrap">
      <div class="grid-12 section-head">
        <div class="col-7">
          <p class="eyebrow"><span class="eyebrow-rule"></span>${esc(h.showcaseEyebrow)}</p>
          <h2 class="section-title">${esc(h.showcaseTitle)}</h2>
        </div>
        <div class="col-5">
          <p class="section-lead">${esc(h.showcaseLead)}</p>
        </div>
      </div>

      <div class="showcase-tabs" role="tablist">
        ${h.showcases
          .map(
            (s, i) => `
        <button type="button" role="tab" class="showcase-tab${i === 0 ? ' is-active' : ''}" data-showcase-tab="${esc(s.id)}" aria-selected="${i === 0 ? 'true' : 'false'}">
          <span class="tab-idx">${esc(s.index)}</span>
          <span>${esc(s.tab)}</span>
        </button>`
          )
          .join('')}
      </div>

      ${h.showcases
        .map(
          (s, i) => `
      <div class="showcase-panel${i === 0 ? ' is-active' : ''}" data-showcase-panel="${esc(s.id)}">
        <div class="col-5 showcase-copy">
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.desc)}</p>
          <a class="text-link" href="${routePath(lang, 'features')}">${lang === 'zh' ? '查看完整模块拆解' : 'Read full feature architecture'} ${icon('arrow_up_right')}</a>
          ${
            s.extraImg
              ? `<div class="showcase-extra"><img src="${esc(s.extraImg)}" alt="${esc(s.extraAlt)}" width="${s.extraW}" height="${s.extraH}" loading="lazy"></div>`
              : ''
          }
        </div>
        <div class="col-7 showcase-media">
          <img src="${esc(s.img)}" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" loading="lazy">
        </div>
      </div>`
        )
        .join('')}
    </div>
  </section>

  <section class="quote-band">
    <div class="wrap">
      <div class="quote-card">
        <p class="quote-text">「${esc(h.quoteText)}」</p>
        <div class="quote-author">${esc(h.quoteAuthor)}</div>
      </div>
    </div>
  </section>

  <section class="section" id="agent-handoff">
    <div class="wrap">
      <div class="grid-12 section-head">
        <div class="col-7">
          <p class="eyebrow"><span class="eyebrow-rule"></span>${esc(h.agentEyebrow)}</p>
          <h2 class="section-title">${esc(h.agentTitle)}</h2>
        </div>
        <div class="col-5">
          <p class="section-lead">${esc(h.agentLead)}</p>
        </div>
      </div>
      ${renderAgentBlock(lang, '-home')}
    </div>
  </section>

  <section class="closing-band">
    <div class="wrap">
      <div class="grid-12" style="align-items:center">
        <div class="col-7">
          <h2>${esc(h.closingTitle)}</h2>
          <p>${esc(h.closingText)}</p>
        </div>
        <div class="col-5 closing-actions">
          <a class="btn btn-primary" href="${esc(RELEASE.dmgLatestUrl)}" data-track-click="download-dmg-footer">
            ${icon('download')}<span>${esc(h.primaryCta)}</span>
          </a>
          <a class="btn btn-on-dark" href="${routePath(lang, 'download')}">${lang === 'zh' ? '下载页与校验值' : 'Download & SHA-256'}</a>
        </div>
      </div>
    </div>
  </section>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Sip (细品)',
      url: ORIGIN,
    },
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

  const body = `
  <section class="page-hero">
    <div class="wrap">
      <p class="eyebrow"><span class="eyebrow-rule"></span>${esc(f.eyebrow)}</p>
      <h1>${esc(f.h1)}</h1>
      <p>${esc(f.lead)}</p>
    </div>
  </section>

  <section class="wrap">
    ${f.sections
      .map(
        (s) => `
    <div class="grid-12 feature-row" id="${esc(s.id)}">
      <div class="${s.img ? 'col-6' : 'col-12'}">
        <div class="feature-num">${esc(s.index)}</div>
        <h2>${esc(s.title)}</h2>
        <p class="feature-subtitle">${esc(s.subtitle)}</p>
        <ul class="feature-list">
          ${s.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}
        </ul>
      </div>
      ${
        s.img
          ? `<div class="col-6">
        <div class="shot-frame">
          <img src="${esc(s.img)}" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" loading="lazy" style="margin:0 auto;max-height:460px;width:auto;max-width:100%;object-fit:contain">
        </div>
      </div>`
          : ''
      }
    </div>`
      )
      .join('')}
  </section>

  <section class="section section-surface">
    <div class="wrap">
      <div class="grid-12 section-head">
        <div class="col-7">
          <p class="eyebrow"><span class="eyebrow-rule"></span>KEYBOARD FIRST</p>
          <h2 class="section-title">${esc(f.shortcutsTitle)}</h2>
        </div>
        <div class="col-5">
          <p class="section-lead">${esc(f.shortcutsLead)}</p>
        </div>
      </div>
      <div class="kbd-grid">
        ${f.shortcuts
          .map(
            ([key, desc]) => `
        <div class="kbd-cell">
          <span class="kbd-desc">${esc(desc)}</span>
          <kbd>${esc(key)}</kbd>
        </div>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="closing-band">
    <div class="wrap">
      <div class="grid-12" style="align-items:center">
        <div class="col-7">
          <h2>${esc(h.closingTitle)}</h2>
          <p>${esc(h.closingText)}</p>
        </div>
        <div class="col-5 closing-actions">
          <a class="btn btn-primary" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(h.primaryCta)}</span></a>
        </div>
      </div>
    </div>
  </section>`;

  return renderLayout({ lang, page: 'features', title: f.title, description: f.description, body });
}

function renderDownload(lang) {
  const d = COPY[lang].download;
  const h = COPY[lang].home;

  const body = `
  <section class="page-hero">
    <div class="wrap">
      <p class="eyebrow"><span class="eyebrow-rule"></span>${esc(d.eyebrow)}</p>
      <h1>${esc(d.h1)}</h1>
      <p>${esc(d.lead)}</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="grid-12">
        <div class="col-8">
          <div class="download-card">
            <h2 style="margin:0 0 14px;font-size:24px;font-weight:800">${esc(d.cardTitle)}</h2>
            <div class="badge-row">
              ${d.cardBadges
                .map((b, i) => `<span class="swiss-badge${i === 0 ? ' is-accent' : ''}">${esc(b)}</span>`)
                .join('')}
            </div>
            <div class="hero-cta">
              <a class="btn btn-primary" href="${esc(RELEASE.dmgLatestUrl)}" data-track-click="download-dmg-page">
                ${icon('download')}<span>${esc(d.primaryAction)}</span>
              </a>
              <a class="btn btn-ghost" href="${esc(RELEASE.releaseUrl)}" target="_blank" rel="noopener noreferrer">
                <span>${esc(d.allReleases)}</span>${icon('arrow_up_right')}
              </a>
            </div>

            <div class="sha-box">
              <div class="spec-label">${esc(d.shaLabel)}</div>
              <div class="sha-row">
                <code class="sha-code" id="dmg-sha256">${esc(RELEASE.dmgSha256)}</code>
                <button type="button" class="btn btn-subtle btn-sm" data-copy="dmg-sha256" data-copy-target="dmg-sha256" data-copied-label="${esc(d.copied)}" data-track="copy-sha256">
                  ${icon('copy')} <span data-copy-label>${esc(d.copySha)}</span>
                </button>
              </div>
              <div class="spec-label" style="margin-top:14px">${esc(d.verifyCmdLabel)}</div>
              <code class="sha-code">${esc(d.verifyCmd)}</code>
            </div>

            <div class="notice-box">
              <h3>${esc(d.honestNoticeTitle)}</h3>
              <p>${esc(d.honestNoticeText)}</p>
            </div>
          </div>
        </div>

        <div class="col-4">
          <div class="download-card" style="border-width:1px;border-color:var(--rule);background:var(--surface)">
            <p class="eyebrow"><span class="eyebrow-rule"></span>OTA UPDATES</p>
            <h3 style="margin:0 0 16px;font-size:20px;font-weight:800">${esc(d.otaTitle)}</h3>
            <ul class="feature-list">
              ${d.otaPoints.map((pt) => `<li>${esc(pt)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-surface">
    <div class="wrap">
      <div class="grid-12">
        <div class="col-5">
          <p class="eyebrow"><span class="eyebrow-rule"></span>SETUP</p>
          <h2 class="section-title">${esc(d.stepsTitle)}</h2>
        </div>
        <div class="col-7">
          <ol class="step-list">
            ${d.steps.map((s) => `<li><div>${esc(s)}</div></li>`).join('')}
          </ol>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="agent-handoff">
    <div class="wrap">
      <div class="grid-12 section-head">
        <div class="col-7">
          <p class="eyebrow"><span class="eyebrow-rule"></span>${esc(h.agentEyebrow)}</p>
          <h2 class="section-title">${esc(h.agentTitle)}</h2>
        </div>
        <div class="col-5">
          <p class="section-lead">${esc(h.agentLead)}</p>
        </div>
      </div>
      ${renderAgentBlock(lang, '-dl')}
    </div>
  </section>`;

  return renderLayout({ lang, page: 'download', title: d.title, description: d.description, body });
}

function renderFaq(lang) {
  const q = COPY[lang].faq;

  const body = `
  <section class="page-hero">
    <div class="wrap">
      <p class="eyebrow"><span class="eyebrow-rule"></span>${esc(q.eyebrow)}</p>
      <h1>${esc(q.h1)}</h1>
      <p style="margin-bottom:24px">${esc(q.lead)}</p>
      <a class="btn btn-ghost btn-sm" href="${esc(LINKS.issues)}" target="_blank" rel="noopener noreferrer">
        ${icon('github')}<span>${esc(q.askBtn)}</span>${icon('arrow_up_right')}
      </a>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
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
            <span class="faq-toggle" aria-hidden="true">+</span>
          </summary>
          <div class="faq-answer">${esc(item.a)}</div>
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
  <section class="section">
    <div class="wrap">
      <p class="eyebrow"><span class="eyebrow-rule"></span>HTTP 404</p>
      <h1 style="margin:0 0 16px;font-size:clamp(32px,4vw,48px)">${esc(nf.h1)}</h1>
      <p style="margin:0 0 28px;max-width:560px;color:var(--ink-secondary)">${esc(nf.text)}</p>
      <a class="btn btn-primary" href="/">${esc(nf.back)}</a>
    </div>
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
      background_color: '#FFFFFF',
      theme_color: '#C93326',
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2
  );
}

// Execute Build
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

console.log(`Built sip.qiaomu.ai (v${RELEASE.version}) -> dist/ | Umami: ${UMAMI_ID || 'NOT SET'}`);
