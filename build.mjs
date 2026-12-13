#!/usr/bin/env node
/**
 * [INPUT]: src/content.mjs 与 public 品牌资源。
 * [OUTPUT]: 生成八个双语页面、404 与图标清单。图标按内容更新缓存。
 * [POS]: 官网静态资源构建（纸本 The Paper Edition）。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
// Zero-dependency static site builder for Sip (细品) — The Paper Edition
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
  return `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function routePath(lang, page) {
  const prefix = lang === 'en' ? '/en' : '';
  if (page === 'home') return prefix ? `${prefix}/` : '/';
  return `${prefix}/${page}/`;
}

function pageLabel(lang, page) {
  const found = COPY[lang].nav.find(([, target]) => target === page);
  return found ? found[0] : '';
}

function writeOut(rel, content) {
  const full = join(DIST, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

// Content strings use "\n" to mark an editorial line break in display headings.
const lines = (s) => esc(s).replace(/\n/g, '<br>');

function factsValue(value) {
  const m = String(value).match(/^([\d,]+)(.*)$/);
  if (!m) return esc(value);
  return `${esc(m[1])}${m[2].trim() ? `<span>${esc(m[2])}</span>` : '<span>+</span>'}`;
}

function renderFigcap(fig, extra = '') {
  return `<figcaption class="figcap"><span class="figcap-a">${esc(fig.label)}</span>${
    extra ? `<span class="figcap-desc">${esc(extra)}</span>` : ''
  }<span class="figcap-b">${esc(fig.caption)}</span></figcaption>`;
}

function renderCrumb(lang, page) {
  if (page === 'home') return '';
  const c = COPY[lang];
  return `<p class="crumb"><a href="${routePath(lang, 'home')}">${esc(pageLabel(lang, 'home'))}</a> / ${esc(pageLabel(lang, page))}</p>`;
}

function breadcrumbLd(lang, page) {
  if (page === 'home') return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: pageLabel(lang, 'home'),
        item: `${ORIGIN}${routePath(lang, 'home')}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: pageLabel(lang, page),
        item: `${ORIGIN}${routePath(lang, page)}`,
      },
    ],
  };
}

function softwareApplicationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Sip (细品)',
    applicationCategory: 'EducationApplication',
    operatingSystem: RELEASE.minMacOS,
    softwareVersion: RELEASE.version,
    downloadUrl: RELEASE.dmgVersionedUrl,
    fileSize: RELEASE.dmgSize,
    datePublished: RELEASE.date,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@type': 'Person', name: 'Joe (向阳乔木)', url: LINKS.blog },
    sameAs: LINKS.repo,
    screenshot: `${ORIGIN}${assetUrl('/img/workspace.webp')}`,
  };
}

function copyButton({ target, label, copied, ok, fail, track, busy = '', cls = 'btn btn-outline btn-sm copy-btn' }) {
  return `<button type="button" class="${cls}" data-copy-target="${esc(target)}" data-copy-idle="${esc(label)}" data-copied-label="${esc(copied)}" data-copy-busy="${esc(busy)}" data-copy-ok="${esc(ok)}" data-copy-fail="${esc(fail)}" data-track="${esc(track)}">
    ${icon('copy')}<span data-copy-label>${esc(label)}</span>
  </button>`;
}

function renderAgentBlock(lang, suffix = '') {
  const c = COPY[lang];
  const h = c.home;
  const d = c.download;
  const preId = `agent-prompt-${lang}${suffix}`;
  return `
  <div class="agent-copy">
    <p class="rail-k">${esc(h.agentEyebrow)}</p>
    <h2>${esc(h.agentTitle)}</h2>
    <p>${esc(h.agentLead)}</p>
    <a class="btn btn-outline btn-sm" href="${esc(LINKS.llms)}" target="_blank" rel="noopener noreferrer">${esc(h.agentLlmsLabel)} ${icon('arrow_up_right')}</a>
  </div>
  <div class="copy-scope">
    <div class="prompt-wrap">
      <div class="prompt-bar">
        <span>AGENT PROMPT · SIP V${RELEASE.version}</span>
        ${copyButton({ target: preId, label: h.agentCopy, copied: h.agentCopied, busy: d.copyBusy, ok: d.copyAgentOk, fail: d.copyAgentFail, track: 'copy-agent-prompt' })}
      </div>
      <pre class="prompt" id="${esc(preId)}" tabindex="0">${esc(h.agentPrompt)}</pre>
    </div>
    <p class="notice" data-copy-status role="status" aria-live="polite" hidden></p>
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
  const otherTagline = COPY[otherLang].footer.tagline;
  const currentUrl = `${ORIGIN}${routePath(lang, page)}`;
  const zhUrl = `${ORIGIN}${routePath('zh', page)}`;
  const enUrl = `${ORIGIN}${routePath('en', page)}`;
  const otherHref = routePath(otherLang, page);

  const navItems = c.nav
    .map(([label, target]) => {
      const active = page === target ? ' aria-current="page"' : '';
      return `<a class="nav-item${page === target ? ' is-active' : ''}" href="${routePath(lang, target)}"${active}>${esc(label)}</a>`;
    })
    .join('');

  const mobileNav = c.nav
    .map(([label, target]) => {
      const active = page === target ? ' aria-current="page"' : '';
      return `<a class="nav-item${page === target ? ' is-active' : ''}" href="${routePath(lang, target)}"${active}>${esc(label)}</a>`;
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
  <meta property="og:image:alt" content="${esc(title)}">
  <meta property="og:locale" content="${lang === 'zh' ? 'zh_CN' : 'en_US'}">
  <meta property="og:locale:alternate" content="${lang === 'zh' ? 'en_US' : 'zh_CN'}">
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
  <a class="skip-link" href="#main">${esc(c.actions.skip)}</a>
  <header class="site-header">
    <div class="wrap nav-bar">
      <a class="brand-link" href="${routePath(lang, 'home')}">
        <img src="${assetUrl('/brand/mark.png')}" alt="" width="26" height="26">
        <b>${esc(c.brand)}</b>
        <span class="brand-zh">${esc(c.brandZh)}</span>
      </a>
      <div class="nav-right">
        <nav class="nav-links" aria-label="Main">
          ${navItems}
          <a class="nav-lang" href="${otherHref}" hreflang="${otherLang}" title="${esc(c.otherLangFull)} site">${esc(c.otherLangLabel)}</a>
        </nav>
        <a class="btn btn-hairline btn-sm hide-sm" href="${esc(RELEASE.releaseUrl)}" target="_blank" rel="noopener noreferrer">${esc(c.actions.changelog)}</a>
        <a class="btn btn-ink btn-sm" href="${routePath(lang, 'download')}">
          ${icon('download')}<span>${lang === 'zh' ? `下载 v${RELEASE.version}` : `Download v${RELEASE.version}`}</span>
        </a>
        <button type="button" class="menu-toggle" data-menu-toggle aria-expanded="false" aria-controls="mobile-drawer" aria-label="${esc(c.actions.menu)}" data-label-open="${esc(c.actions.menu)}" data-label-close="${esc(c.actions.close)}">
          ${icon('menu')}
        </button>
      </div>
    </div>
    <div id="mobile-drawer" class="mobile-drawer">
      <div class="wrap">
        <nav class="mobile-drawer-list" aria-label="Mobile">
          ${mobileNav}
          <a class="nav-item nav-lang" href="${otherHref}" hreflang="${otherLang}">${esc(c.otherLangFull)} ↗</a>
        </nav>
        <div class="mobile-drawer-actions">
          <button type="button" class="btn btn-hairline btn-sm" data-modal-open="modal-reward">${esc(c.actions.reward)}</button>
          <button type="button" class="btn btn-hairline btn-sm" data-modal-open="modal-follow">${esc(c.actions.follow)}</button>
          <a class="btn btn-ink btn-sm" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(c.actions.download)}</span></a>
        </div>
      </div>
    </div>
  </header>

  <main id="main">
    ${body}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-top">
        <div class="footer-brand">
          <a class="brand-link" href="${routePath(lang, 'home')}">
            <img src="${assetUrl('/brand/mark.png')}" alt="" width="26" height="26">
            <b>${esc(c.brand)}</b>
            <span class="brand-zh">${esc(c.brandZh)}</span>
          </a>
          <p class="footer-tagline">${esc(c.footer.tagline)}</p>
          <p class="footer-tagline-en">${esc(otherTagline)}</p>
          <div class="footer-actions">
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
        <span>${esc(c.footer.colophon)}</span>
        <span class="footer-meta">sip.qiaomu.ai · v${RELEASE.version} · 2026</span>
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
  const d = c.download;
  const q = c.faq;
  const otherTagline = COPY[lang === 'zh' ? 'en' : 'zh'].footer.tagline;
  const [showA, showB, showC, showD] = h.showcases;
  const shortcutById = new Map(c.features.shortcuts.map((s) => [s.id, s]));
  const faqById = new Map(q.items.map((item, idx) => [item.id, { ...item, n: idx + 1 }]));

  const heroBody = `
  <section class="hero wrap">
    <p class="kicker">${esc(h.eyebrow)}</p>
    <div class="hero-grid">
      <div class="hero-title">
        <h1>${esc(h.h1Line1)}<br>${esc(h.h1Line2)}</h1>
        <p class="hero-en">${esc(otherTagline)}</p>
      </div>
      <div class="hero-aside">
        <p class="hero-lead">${esc(h.lead)}</p>
        <div class="hero-cta">
          <a class="btn btn-ink" href="${esc(RELEASE.dmgVersionedUrl)}" data-track-click="download-dmg-hero">
            ${icon('download')}<span>${esc(h.primaryCta)}</span>
          </a>
          <a class="btn btn-outline" href="${routePath(lang, 'features')}">${esc(h.secondaryCta)}</a>
        </div>
        <p class="hero-note">${esc(RELEASE.dmgSize)} · ${esc(RELEASE.minMacOS)} · ${esc(h.metaRow[2][1])}</p>
      </div>
    </div>

    <div class="specbar" role="list">
      ${h.metaRow
        .map(
          ([k, v]) => `<div class="spec" role="listitem"><span class="spec-k">${esc(k)}</span><span class="spec-v">${esc(v)}</span></div>`
        )
        .join('')}
    </div>

    <figure class="hero-figure">
      <div class="mat mat-ice">
        <img src="${assetUrl('/img/workspace.webp')}" alt="${esc(h.heroFigure.alt)}" width="1600" height="997" fetchpriority="high">
      </div>
      <figcaption class="figcap">
        <span class="figcap-a">${esc(h.heroFigure.label)}</span>
        <span class="figcap-desc">${esc(h.heroFigure.caption)}</span>
        <span class="figcap-b">${esc(h.heroFigure.meta)}</span>
      </figcaption>
    </figure>
  </section>`;

  const factsBody = `
  <section class="section wrap" id="facts">
    <div class="rail">
      <p class="rail-k">01 — ${lang === 'zh' ? '事实' : 'FACTS'}</p>
      <h2>${lines(h.facts.title)}</h2>
    </div>
    <div class="facts">
      ${h.stats
        .map(
          ([value, label, enLabel]) => `
      <div class="fact">
        <p class="fact-v">${factsValue(value)}</p>
        <p class="fact-l">${esc(label)}</p>
        <p class="fact-en">${esc(enLabel)}</p>
      </div>`
        )
        .join('')}
    </div>
  </section>`;

  const modulesBody = `
  <section class="section wrap" id="modules">
    <div class="rail rail-sticky">
      <p class="rail-k">02 — ${lang === 'zh' ? '能力' : 'CAPABILITIES'}</p>
      <h2>${lines(h.pillarsTitle)}</h2>
      <p class="rail-p">${esc(h.pillarsLead)}</p>
    </div>
    <div class="modules">
      ${h.pillars
        .map(
          (p) => `
      <article class="module" id="m-${esc(p.icon)}">
        <span class="m-num">${esc(p.index)}</span>
        <div class="m-body">
          <h3>${esc(p.title)} <span class="m-en">${esc(p.nameEn)}</span></h3>
          <p>${esc(p.text)}</p>
        </div>
        <span class="m-tag">${esc(p.stage)}</span>
      </article>`
        )
        .join('')}
    </div>
  </section>`;

  const evidenceFigure = (item, matClass = '') => `
        <figure class="ev-fig">
          <div class="mat ${matClass}">
            <img src="${assetUrl(item.img)}" alt="${esc(item.alt)}" width="${item.w}" height="${item.h}" loading="lazy">
            ${
              item.extraImg
                ? `<img class="mat-sub" src="${assetUrl(item.extraImg)}" alt="${esc(item.extraAlt)}" width="${item.extraW}" height="${item.extraH}" loading="lazy">`
                : ''
            }
          </div>
          ${renderFigcap(item.fig)}
        </figure>`;

  const evidenceBody = `
  <section class="section wrap" id="evidence">
    <div class="rail">
      <p class="rail-k">${esc(h.showcaseEyebrow)}</p>
      <h2>${lines(h.showcaseTitle)}</h2>
      <p class="rail-p">${esc(h.showcaseLead)}</p>
    </div>
    <div class="evidence">
      <div class="ev-lead">
        ${evidenceFigure(showA, 'mat-ice')}
        <div class="ev-copy">
          <p class="meta">${esc(showA.index)} / ${esc(showA.tab)}</p>
          <h3>${esc(showA.title)}</h3>
          <p>${esc(showA.desc)}</p>
          <ul class="ticks">${showA.ticks.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
      </div>

      <div class="ev-pair">
        ${evidenceFigure(showB)}
        <div class="ev-copy">
          <p class="meta">${esc(showB.index)} / ${esc(showB.tab)}</p>
          <h3>${esc(showB.title)}</h3>
          <p>${esc(showB.desc)}</p>
        </div>
      </div>

      <div class="ev-pair ev-pair-rev">
        <div class="ev-copy">
          <p class="meta">${esc(showC.index)} / ${esc(showC.tab)}</p>
          <h3>${esc(showC.title)}</h3>
          <p>${esc(showC.desc)}</p>
        </div>
        ${evidenceFigure(showC, 'mat-paper')}
      </div>

      <div class="ev-wide">
        ${evidenceFigure(showD, 'mat-ice')}
      </div>
    </div>
  </section>`;

  const kbdLine = h.kbdIds
    .map((id) => shortcutById.get(id))
    .filter(Boolean)
    .map((s) => `${esc(s.keys)} ${esc(s.desc)}`)
    .join(' · ');

  const scenesBody = `
  <section class="section wrap" id="scenarios">
    <div class="rail">
      <p class="rail-k">04 — ${lang === 'zh' ? '场景' : 'DAY'}</p>
      <h2>${lines(h.scenesTitle)}</h2>
    </div>
    <div>
      <div class="scenes">
        ${h.scenes
          .map(
            (s) => `
        <article class="scene">
          <p class="scene-time">${esc(s.time)} <span>${esc(s.label)}</span></p>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}</p>
          <a class="scene-link" href="${routePath(lang, s.page)}#${esc(s.anchor)}">${esc(s.linkLabel)} →</a>
        </article>`
          )
          .join('')}
      </div>
      <p class="kbd-line">${kbdLine}</p>
    </div>
  </section>`;

  const ethosBody = `
  <section class="ethos" id="ethos">
    <div class="wrap ethos-inner">
      <p class="rail-k">05 — ${lang === 'zh' ? '理念' : 'ETHOS'}</p>
      <blockquote>${esc(h.quoteText)}</blockquote>
      <p class="ethos-en">${esc(otherTagline)}</p>
      <p class="ethos-src">${esc(h.quoteAuthor)}</p>
      <div class="ethos-cta">
        <a class="btn btn-ink" href="${esc(RELEASE.dmgVersionedUrl)}" data-track-click="download-dmg-about">${icon('download')}<span>${esc(h.primaryCta)}</span></a>
        <a class="btn btn-outline" href="${routePath(lang, 'download')}">${esc(h.ethosCtaSecondary)}</a>
      </div>
    </div>
  </section>`;

  const releaseBody = `
  <section class="section wrap" id="release">
    <div class="rail">
      <p class="rail-k">${esc(h.release.eyebrow)}</p>
      <h2>${lines(h.release.title)}</h2>
      <p class="rail-p">${esc(h.release.lead)}</p>
    </div>
    <div class="release">
      <dl class="release-list">
        <div><dt>${esc(h.release.labels.version)}</dt><dd>${lang === 'zh' ? `v${RELEASE.version}（build ${RELEASE.build}）` : `v${RELEASE.version} (build ${RELEASE.build})`} · ${esc(RELEASE.date)}</dd></div>
        <div><dt>${esc(h.release.labels.package)}</dt><dd>${esc(RELEASE.dmgFilename)} · ${esc(RELEASE.dmgSize)}</dd></div>
        <div><dt>${esc(h.release.labels.platform)}</dt><dd>${esc(RELEASE.minMacOS)}</dd></div>
        <div><dt>${esc(h.release.labels.signing)}</dt><dd>${esc(h.release.signingValue)}</dd></div>
        <div>
          <dt>${esc(h.release.labels.sha)}</dt>
          <dd class="release-sha">
            <code class="sha-code" id="home-sha-${lang}">${esc(RELEASE.dmgSha256)}</code>
            ${copyButton({ target: `home-sha-${lang}`, label: d.copySha, copied: d.copied, busy: d.copyBusy, ok: d.copyShaOk, fail: d.copyShaFail, track: 'copy-sha256', cls: 'btn btn-hairline btn-sm copy-btn' })}
          </dd>
        </div>
        <div><dt>${esc(h.release.labels.install)}</dt><dd>${esc(h.release.installSummary)}</dd></div>
      </dl>
      <div class="copy-scope">
        <aside class="release-dl">
          <p class="meta">${esc(h.release.panelEyebrow)}</p>
          <p class="release-title">${esc(d.cardTitle)}</p>
          <a class="btn btn-ink btn-block" href="${esc(RELEASE.dmgVersionedUrl)}" data-track-click="download-dmg-release">${icon('download')}<span>${esc(d.primaryAction)}</span></a>
          <a class="release-link" href="${esc(RELEASE.releasesUrl)}" target="_blank" rel="noopener noreferrer">${esc(h.release.panelLink)} ${icon('arrow_up_right')}</a>
          <p class="release-fine">${esc(d.verifyCmdLabel)}<code>${esc(d.verifyCmd)}</code></p>
          <a class="release-agent" href="${routePath(lang, 'download')}#agent">${esc(h.release.agentLink)} →</a>
        </aside>
        <p class="notice" data-copy-status role="status" aria-live="polite" hidden></p>
      </div>
    </div>
  </section>`;

  const faqPreviewBody = `
  <section class="section wrap" id="faq-preview">
    <div class="rail rail-sticky">
      <p class="rail-k">${esc(h.faqPreview.eyebrow)}</p>
      <h2>${lines(h.faqPreview.title)}</h2>
      <p class="rail-p">${esc(q.lead)}</p>
      <a class="btn btn-outline btn-sm" href="${esc(LINKS.issues)}" target="_blank" rel="noopener noreferrer">${esc(q.askBtn)} ${icon('arrow_up_right')}</a>
    </div>
    <div>
      <ul class="faq-preview">
        ${h.faqPreview.ids
          .map((id) => {
            const item = faqById.get(id);
            if (!item) return '';
            return `<li><a href="${routePath(lang, 'faq')}#${esc(item.id)}"><span class="faq-n">${String(item.n).padStart(2, '0')}</span><span>${esc(item.q)}</span><span class="faq-go" aria-hidden="true">→</span></a></li>`;
          })
          .join('')}
      </ul>
      <a class="editorial-link faq-more" href="${routePath(lang, 'faq')}">${esc(h.faqPreview.more.replace('{count}', String(q.items.length)))} ${icon('arrow_up_right')}</a>
    </div>
  </section>`;

  const body = heroBody + factsBody + modulesBody + evidenceBody + scenesBody + ethosBody + releaseBody + faqPreviewBody;

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Sip (细品)', url: ORIGIN, inLanguage: c.lang },
    softwareApplicationLd(),
  ];

  return renderLayout({ lang, page: 'home', title: h.title, description: h.description, body, jsonLd });
}

function renderFeatures(lang) {
  const c = COPY[lang];
  const f = c.features;
  const h = c.home;
  const q = c.faq;
  const faqById = new Map(q.items.map((item, idx) => [item.id, { ...item, n: idx + 1 }]));
  const otherTagline = COPY[lang === 'zh' ? 'en' : 'zh'].footer.tagline;

  const body = `
  <section class="subhero wrap">
    ${renderCrumb(lang, 'features')}
    <p class="kicker">${esc(f.eyebrow)}</p>
    <h1>${lines(f.h1)}</h1>
    <p class="lead">${esc(f.lead)}</p>
    <div class="subhero-actions">
      <a class="btn btn-ink" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(h.primaryCta)}</span></a>
      <a class="btn btn-outline" href="${routePath(lang, 'faq')}">${esc(f.closingSecondaryCta)}</a>
    </div>
  </section>

  <section class="feature-section wrap">
    <div class="feature-list">
      ${f.sections
        .map(
          (s) => `
      <article class="feature" id="${esc(s.id)}">
        <div class="feature-meta">
          <span class="idx">${esc(s.index)} / ${esc(s.id.toUpperCase())}</span>
          <p class="sub">${esc(s.subtitle)}</p>
        </div>
        <div class="feature-body">
          <h2>${esc(s.title)} <span class="m-en">${esc(s.nameEn)}</span></h2>
          <ul class="ticks">
            ${s.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}
          </ul>
          ${
            s.img
              ? `<figure class="feature-plate">
            <div class="mat${s.id === 'cards' ? ' mat-paper' : ''}">
              <img src="${assetUrl(s.img)}" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" loading="lazy">
            </div>
            ${renderFigcap(s.fig)}
          </figure>`
              : ''
          }
          ${
            s.faqRefs && s.faqRefs.length
              ? `<p class="feature-refs">${esc(f.relatedLabel)}：${s.faqRefs
                  .map((id) => {
                    const item = faqById.get(id);
                    return item ? `<a href="${routePath(lang, 'faq')}#${esc(id)}">${esc(item.short)}</a>` : '';
                  })
                  .join(' · ')}</p>`
              : ''
          }
        </div>
      </article>`
        )
        .join('')}
    </div>
  </section>

  <section class="section wrap" id="keyboard">
    <div class="rail">
      <p class="rail-k">KEYBOARD</p>
      <h2>${esc(f.shortcutsTitle)}</h2>
      <p class="rail-p">${esc(f.shortcutsLead)}</p>
    </div>
    <div>
      <div class="kbd-list">
        ${f.shortcuts
          .map(
            (s) => `
        <div class="kbd-row">
          <span>${esc(s.desc)}</span>
          <kbd>${esc(s.keys)}</kbd>
        </div>`
          )
          .join('')}
      </div>
      <p class="rail-p kbd-note">${esc(f.shortcutsNote)}</p>
    </div>
  </section>

  <section class="ethos">
    <div class="wrap ethos-inner">
      <p class="rail-k">${esc(f.closing.eyebrow)}</p>
      <blockquote>${esc(f.closing.quote)}</blockquote>
      <p class="ethos-en">${esc(otherTagline)}</p>
      <p class="ethos-src">v${RELEASE.version} · ${esc(RELEASE.dmgSize)} · ${esc(RELEASE.minMacOS)}</p>
      <div class="ethos-cta">
        <a class="btn btn-ink" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(h.primaryCta)}</span></a>
        <a class="btn btn-outline" href="${routePath(lang, 'faq')}">${esc(f.closingSecondaryCta)}</a>
      </div>
    </div>
  </section>`;

  const jsonLd = [breadcrumbLd(lang, 'features')];

  return renderLayout({ lang, page: 'features', title: f.title, description: f.description, body, jsonLd });
}

function renderDownload(lang) {
  const c = COPY[lang];
  const d = c.download;
  const h = c.home;
  const q = c.faq;
  const faqById = new Map(q.items.map((item, idx) => [item.id, { ...item, n: idx + 1 }]));

  const specRows = [
    [d.spec.labels.version, lang === 'zh' ? `v${RELEASE.version}（build ${RELEASE.build}）· ${RELEASE.date}` : `v${RELEASE.version} (build ${RELEASE.build}) · ${RELEASE.date}`],
    [d.spec.labels.file, RELEASE.dmgFilename],
    [d.spec.labels.size, RELEASE.dmgSize],
    [d.spec.labels.platform, RELEASE.minMacOS],
    [d.spec.labels.signing, h.release.signingValue],
  ];

  const body = `
  <section class="subhero wrap">
    ${renderCrumb(lang, 'download')}
    <p class="kicker">${esc(d.eyebrow)}</p>
    <h1>${esc(d.h1)}</h1>
    <p class="lead">${esc(d.lead)}</p>
  </section>

  <section class="dl-section wrap" aria-labelledby="release-title">
    <div class="dl-meta">
      <p class="rail-k">RELEASE V${RELEASE.version}</p>
      <h2 id="release-title">${esc(d.otaTitle)}</h2>
      <p>${esc(d.otaLead)}</p>
      <ul class="ticks">
        ${d.otaPoints.map((pt) => `<li>${esc(pt)}</li>`).join('')}
      </ul>
      <p class="dl-note">${esc(d.otaNote)}</p>

      <p class="rail-k spec-kicker">${esc(d.spec.title)}</p>
      <dl class="release-list dl-spec">
        ${specRows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        <div>
          <dt>${esc(d.spec.labels.sha)}</dt>
          <dd class="release-sha"><code class="sha-code">${esc(RELEASE.dmgSha256)}</code></dd>
        </div>
      </dl>
    </div>

    <div class="copy-scope">
      <div class="dl-panel">
        <h3>${esc(d.cardTitle)}</h3>
        <div class="dl-badges">
          ${d.cardBadges.map((b) => `<span class="dl-badge">${esc(b)}</span>`).join('')}
        </div>
        <div class="dl-actions">
          <a class="btn btn-ink" href="${esc(RELEASE.dmgVersionedUrl)}" data-track-click="download-dmg-page">
            ${icon('download')}<span>${esc(d.primaryAction)}</span>
          </a>
          <a class="btn btn-outline" href="${esc(RELEASE.releaseUrl)}" target="_blank" rel="noopener noreferrer">
            <span>${esc(d.changelogLabel)}</span>${icon('arrow_up_right')}
          </a>
        </div>

        <div class="sha-panel">
          <p class="meta">${esc(d.shaLabel)}</p>
          <div class="sha-row">
            <code class="sha-code" id="dmg-sha256">${esc(RELEASE.dmgSha256)}</code>
            ${copyButton({ target: 'dmg-sha256', label: d.copySha, copied: d.copied, busy: d.copyBusy, ok: d.copyShaOk, fail: d.copyShaFail, track: 'copy-sha256' })}
          </div>
          <p class="notice" data-copy-status role="status" aria-live="polite" hidden></p>

          <p class="meta verify-label">${esc(d.verifyCmdLabel)}</p>
          <div class="verify-cmd"><code>${esc(d.verifyCmd)}</code></div>
        </div>

        <div class="honest">
          <h4>${esc(d.honestNoticeTitle)}</h4>
          <p>${esc(d.honestNoticeText)}</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section wrap" id="install">
    <div class="rail">
      <p class="rail-k">INSTALLATION</p>
      <h2>${esc(d.stepsTitle)}</h2>
      <p class="rail-p">${esc(d.stepsLead)}</p>
    </div>
    <ol class="steps">
      ${d.steps.map((s) => `<li>${esc(s)}</li>`).join('')}
    </ol>
  </section>

  <section class="section wrap" id="first-run">
    <div class="rail">
      <p class="rail-k">FIRST LAUNCH</p>
      <h2>${esc(d.firstRun.title)}</h2>
    </div>
    <div class="notice-stack">
      ${d.firstRun.points.map((pt) => `<p class="notice notice-info">${esc(pt)}</p>`).join('')}
    </div>
  </section>

  <section class="section wrap" id="related">
    <div class="rail">
      <p class="rail-k">FAQ</p>
      <h2>${esc(d.faqRefsTitle)}</h2>
    </div>
    <ul class="ref-list">
      ${d.faqRefs
        .map((id) => {
          const item = faqById.get(id);
          return item ? `<li><a href="${routePath(lang, 'faq')}#${esc(id)}"><span class="faq-n">${String(item.n).padStart(2, '0')}</span><span>${esc(item.q)}</span><span class="faq-go" aria-hidden="true">→</span></a></li>` : '';
        })
        .join('')}
    </ul>
  </section>

  <section class="agent-section wrap" id="agent">
    <div class="agent-grid">
      ${renderAgentBlock(lang, `-${lang}`)}
    </div>
  </section>`;

  const jsonLd = [breadcrumbLd(lang, 'download'), softwareApplicationLd()];

  return renderLayout({ lang, page: 'download', title: d.title, description: d.description, body, jsonLd });
}

function renderFaq(lang) {
  const c = COPY[lang];
  const q = c.faq;
  const h = c.home;

  const body = `
  <section class="subhero wrap">
    ${renderCrumb(lang, 'faq')}
    <p class="kicker">${esc(q.eyebrow)}</p>
    <h1>${esc(q.h1)}</h1>
    <p class="lead">${esc(q.lead)}</p>
    <div class="subhero-actions">
      <a class="btn btn-outline" href="${esc(LINKS.issues)}" target="_blank" rel="noopener noreferrer">${icon('github')}<span>${esc(q.askBtn)}</span></a>
      <a class="btn btn-ink" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(h.primaryCta)}</span></a>
    </div>
  </section>

  <section class="faq-page wrap">
    <nav class="faq-index" aria-label="${esc(q.h1)}">
      <p class="idx-cap">INDEX · ${String(q.items.length).padStart(2, '0')}</p>
      <ol>
        ${q.items
          .map(
            (item, idx) => `<li><a href="#${esc(item.id)}"><span class="n">${String(idx + 1).padStart(2, '0')}</span>${esc(item.short)}</a></li>`
          )
          .join('')}
      </ol>
    </nav>

    <div>
      <div class="faq-list">
        ${q.items
          .map(
            (item, idx) => `
        <details id="${esc(item.id)}"${idx === 0 ? ' open' : ''}>
          <summary><span class="faq-n">${String(idx + 1).padStart(2, '0')}</span><span>${esc(item.q)}</span><span class="faq-plus" aria-hidden="true"></span></summary>
          <div class="faq-a">${esc(item.a)}</div>
        </details>`
          )
          .join('')}
      </div>

      <div class="faq-cta">
        <p>${esc(q.cta.title)}<span class="mono">${esc(q.cta.text)}</span></p>
        <a class="btn btn-outline" href="${esc(LINKS.issues)}" target="_blank" rel="noopener noreferrer">${icon('github')}<span>${esc(q.askBtn)}</span></a>
      </div>
    </div>
  </section>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: q.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
    breadcrumbLd(lang, 'faq'),
  ];

  return renderLayout({ lang, page: 'faq', title: q.title, description: q.description, body, jsonLd });
}

function renderNotFound() {
  const c = COPY.zh;
  const nf = c.notFound;
  const body = `
  <section class="subhero wrap">
    <p class="kicker">HTTP 404</p>
    <h1>${esc(nf.h1)}</h1>
    <p class="lead">${esc(nf.text)}</p>
    <div class="subhero-actions">
      <a class="btn btn-ink" href="/">${esc(nf.back)}</a>
      <a class="btn btn-outline" href="/faq/">${esc(nf.faqLink)}</a>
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

console.log(`Built sip.qiaomu.ai (Paper Edition · v${RELEASE.version}) -> dist/ | Umami: ${UMAMI_ID || 'NOT SET'}`);
