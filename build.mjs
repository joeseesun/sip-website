#!/usr/bin/env node
/**
 * [INPUT]: src/content.mjs、语言选择、首页导览样式与 public 品牌资源。
 * [OUTPUT]: 生成八个双语页面、404 与图标清单。下载页提供备用线路。分列 iOS TestFlight（附二维码）、Android 与桌面版本并内嵌桌面更新记录。截图链接与图标按内容更新缓存。
 * [POS]: 官网静态资源构建，嵌入小猫导览并生成离线清单。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
// Sip · 双语静态站
import {ANDROID} from './src/android.mjs';
import {IOS} from './src/ios.mjs';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, cpSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COPY, LINKS, ORIGIN, RELEASE } from './src/content.mjs';
import {buildLlmsTxt} from './src/llms.mjs';
import {
  buildAgentSkillsIndex,
  buildApiCatalog,
  buildInstallSkillMd,
  buildLlmsFullTxt,
  buildMcpServerCard,
  buildPageMarkdown,
  buildPublicReleaseJson,
  buildRobotsTxt,
} from './src/agent-ready.mjs';
import { buildSync } from 'esbuild';
import {renderChangelog} from './src/changelog.mjs';
import {historyPicker,downloads,installerAttrs,mirrors,routeNames} from './src/downloads.mjs';
import {companion} from './src/cat.mjs';
import {guide,searchBox,shelf} from './src/companion.mjs';
import {manifest,emitWorker} from './src/offline.mjs';
import {responsive} from './src/images.mjs';
import {languageHead,languagePicker} from './src/language.mjs';
import { renderHomeBody } from './src/home.mjs';
import { ICONS, PLATFORM_ICONS } from './src/icons.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const PUB = join(ROOT, 'public');

const CSS_SRC = ['styles.css','book.css','guide.css','journey.css'].map(file=>readFileSync(join(ROOT,'src',file),'utf8')).join('\n');
const scene=buildSync({entryPoints:[join(ROOT,'src/book.js')],bundle:true,minify:true,write:false,format:'esm'}).outputFiles[0].contents;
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

function softwareApplicationLd(lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Sip (细品)',
    applicationCategory: 'EducationApplication',
    url: ORIGIN + routePath(lang,'home'),
    description: COPY[lang].home.description,
    image: ORIGIN + assetUrl('/icons/icon-512.png'),
    inLanguage: COPY[lang].lang,
    operatingSystem: `${RELEASE.minMacOS}, ${RELEASE.minWinOS}${RELEASE.linuxSha ? ', Linux x64' : ''}`,
    softwareVersion: RELEASE.version,
    downloadUrl: [RELEASE.dmgVersionedUrl,RELEASE.intelUrl,RELEASE.winSha && RELEASE.winUrl,
      RELEASE.linuxSha && RELEASE.linuxUrl,RELEASE.appImageUrl].filter(Boolean),
    datePublished: RELEASE.date,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@type': 'Person', name: 'Joe (向阳乔木)', url: LINKS.blog },
    sameAs: LINKS.repo,
    screenshot: `${ORIGIN}${assetUrl('/img/hero-workspace.webp')}`,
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
</dialog>

<dialog id="modal-ios-qr" class="sip-modal" aria-labelledby="modal-ios-qr-title">
  <div class="modal-head">
    <h3 id="modal-ios-qr-title">${esc(m.iosQrTitle)}</h3>
    <button type="button" class="modal-close" data-modal-close aria-label="${esc(c.actions.close)}">${icon('x')}</button>
  </div>
  <div class="modal-body">
    <p>${esc(m.iosQrText)}</p>
    <div class="qr-card">
      <img src="${assetUrl('/img/ios-testflight-qr.png')}" alt="${esc(m.iosQrAlt)}" width="220" height="220" loading="lazy">
      <div class="qr-name">${esc(m.iosQrCaption)}</div>
      <ol class="qr-steps">
        ${m.iosQrSteps.map((step) => `<li>${esc(step)}</li>`).join('')}
      </ol>
    </div>
    <div class="qr-actions">
      <a class="btn btn-ink" href="${esc(IOS.url)}" target="_blank" rel="noopener noreferrer" data-track-click="download-ios-testflight-modal">
        <span>${esc(m.iosJoinCta)}</span>${icon('arrow_up_right')}
      </a>
      <a class="btn btn-outline" href="${esc(IOS.testFlightAppUrl)}" target="_blank" rel="noopener noreferrer" data-track-click="open-testflight-appstore-modal">
        <span>${esc(m.iosTestFlightApp)}</span>${icon('arrow_up_right')}
      </a>
    </div>
  </div>
</dialog>`;
}

function renderLayout({ lang, page, title, description, body, jsonLd, missing=false }) {
  const share = assetUrl(lang==='zh'?'/og.png':'/og-en.png');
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
    const href = isExt || target.startsWith('/') ? target : routePath(lang, target);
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
  ${missing?'':languageHead(routePath('zh',page),routePath('en',page))}
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#fffcf7">
  ${missing ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${esc(currentUrl)}">
  <link rel="alternate" hreflang="zh-Hans" href="${esc(zhUrl)}">
  <link rel="alternate" hreflang="en" href="${esc(enUrl)}">
  <link rel="alternate" hreflang="x-default" href="${esc(zhUrl)}">
  <link rel="alternate" type="text/markdown" href="${esc(`${currentUrl}index.md`)}">`}
  <link rel="describedby" type="text/plain" href="${ORIGIN}/llms.txt">
  <link rel="api-catalog" type="application/linkset+json" href="${ORIGIN}/.well-known/api-catalog">
  <link rel="icon" type="image/png" sizes="32x32" href="${assetUrl('/icons/icon-32.png')}">
  <link rel="apple-touch-icon" sizes="180x180" href="${assetUrl('/icons/apple-touch-icon.png')}">
  <link rel="manifest" href="${routePath(lang,'home')}manifest.webmanifest?v=${hashBuf(manifest(lang,assetUrl))}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Sip (细品)">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(currentUrl)}">
  <meta property="og:image" content="${ORIGIN}${share}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(title)}">
  <meta property="og:locale" content="${lang === 'zh' ? 'zh_CN' : 'en_US'}">
  <meta property="og:locale:alternate" content="${lang === 'zh' ? 'en_US' : 'zh_CN'}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:creator" content="@vista8">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${ORIGIN}${share}">
  <link rel="stylesheet" href="/styles.css?v=${CSS_HASH}">${umamiTag}${ldTag}
</head>
<body id="top" class="${missing ? 'missing' : page}">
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
        </nav>
        <a class="btn btn-hairline btn-sm hide-sm" href="${LINKS.repo}" target="_blank" rel="noopener noreferrer">${icon("github")} GitHub</a>
        ${missing?'<a href="'+otherHref+'">'+esc(c.otherLangLabel)+'</a>':languagePicker(lang,otherHref,icon)}
        <a class="btn btn-ink btn-sm" href="${routePath(lang, 'download')}">
          ${icon('download')}<span>${lang === 'zh' ? '下载' : 'Download'}<span class="nav-version"> v${RELEASE.version}</span></span>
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
        </nav>
        <div class="mobile-drawer-actions">
          <button type="button" class="btn btn-hairline btn-sm" data-modal-open="modal-reward">${esc(c.actions.reward)}</button>
          <button type="button" class="btn btn-hairline btn-sm" data-modal-open="modal-follow">${esc(c.actions.follow)}</button>
          <a class="btn btn-ink btn-sm" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(c.actions.download)}</span></a>
        </div>
      </div>
    </div>
  </header>

  <div hidden class="offline-note" role="status">${lang==='zh'?'正在离线浏览。联网后可查看最新版本并下载安装包。':'Browsing offline. Reconnect to check for updates or download Sip.'}</div>
  <main id="main">
    ${body}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      ${shelf(lang, icon)}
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
        <span class="footer-meta">sip.qiaomu.ai · ${RELEASE.tag} · 2026</span>
      </div>
    </div>
  </footer>
  ${renderModals(c)}
  <script defer src="/site.js?v=${JS_HASH}"></script>
${page==='home' && !missing ? `<script type="module" src="/book.js?v=${hashBuf(scene)}"></script>` : ''}
</body>
</html>`;
}

function renderHome(lang) {
  const c = COPY[lang];
  const h = c.home;
  const body = renderHomeBody(lang,{assetUrl,icon,routePath,esc});
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Sip (细品)', url: ORIGIN, inLanguage: c.lang },
    softwareApplicationLd(lang),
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
    <a class="cat-guide" href="#tour">${companion('read')}<small>${lang==='zh'?'跟我来 ↓':'Follow me ↓'}</small></a>
    ${renderCrumb(lang, 'features')}
    <p class="kicker">${esc(f.eyebrow)}</p>
    <h1>${lines(f.h1)}</h1>
    <p class="lead">${esc(f.lead)}</p>
    <div class="subhero-actions">
      <a class="btn btn-ink" href="${routePath(lang, 'download')}">${icon('download')}<span>${esc(h.primaryCta)}</span></a>
      <a class="btn btn-outline" href="${routePath(lang, 'faq')}">${esc(f.closingSecondaryCta)}</a>
    </div>
  </section>

  <section class="feature-section wrap" id="tour">
    ${guide(lang,f.sections,icon)}
    <div class="feature-list">
      ${f.sections
        .map(
          (s,i) => `
      <article class="feature" id="${esc(s.id)}">
        <div class="feature-meta">
          ${companion(['save','listen','read','ask','love','save','read'][i])}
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
              <a class="shot-link" href="${assetUrl(s.img)}" target="_blank" rel="noopener" aria-label="${lang==='zh'?'新标签页查看大图':'Open full screenshot in a new tab'} · ${esc(s.alt)}">
                <img ${responsive(s.img,s.w,'shot','(max-width: 900px) calc(100vw - 48px), 1100px',assetUrl)} alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" loading="lazy">
              </a>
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
    [d.spec.labels.version, lang === 'zh' ? `v${RELEASE.version}（安装包 ${RELEASE.installerBuild}）` : `v${RELEASE.version} (installer build ${RELEASE.installerBuild})`],
    ['Apple Silicon', RELEASE.dmgFilename + ' · ' + RELEASE.dmgSize],
    ['Intel Mac', RELEASE.intelFilename + ' · ' + RELEASE.intelSize],
    ['Windows x64', RELEASE.winFilename + (RELEASE.winSize ? ' · ' + RELEASE.winSize : '')],
    ...(RELEASE.linuxSha ? [['Linux x64', RELEASE.linuxFilename + ' · ' + RELEASE.linuxSize]] : []),
    ...(RELEASE.appImageUrl ? [['Linux AppImage', RELEASE.appImageAsset + ' · ' + RELEASE.appImageSize]] : []),
    ['iOS (TestFlight)', `${IOS.minOs}+ · ${IOS.devices}`],
    [d.spec.labels.platform, `${RELEASE.minMacOS} / ${RELEASE.minWinOS}${RELEASE.linuxSha ? " / Ubuntu 24.04 x64" : ""}`],
    [d.spec.labels.signing, h.signingValue],
  ];

  const platforms = [
    {
      id: 'apple-silicon',
      key: 'macos-arm64',
      recommended: false,
      icon: PLATFORM_ICONS.apple,
      title: 'macOS · Apple Silicon',
      subtitle: lang === 'zh' ? 'Apple M 系列芯片' : 'Apple M series',
      badges: ['macOS 14+', 'arm64', lang === 'zh' ? '已通过 Apple 公证' : 'Notarized by Apple', RELEASE.dmgSize],
      href: RELEASE.dmgVersionedUrl,
      track: 'download-dmg-page',
      cta: lang === 'zh' ? '下载 Apple Silicon 版 (.dmg)' : 'Download for Apple Silicon (.dmg)',
      note: lang === 'zh'
        ? '双击打开 .dmg 拖入「应用程序」即可，支持应用内增量热更新。'
        : 'Open the .dmg and drag Sip.app to Applications. Supports in-app delta updates.',
      shaId: 'dmg-sha256',
      sha: RELEASE.dmgSha256,
      shaTrack: 'copy-sha256',
      cmds: [d.verifyCmd],
      extraLink: null,
    },
    {
      id: 'intel',
      key: 'macos-intel',
      recommended: false,
      icon: PLATFORM_ICONS.apple,
      title: lang === 'zh' ? 'macOS · Intel 芯片' : 'macOS · Intel',
      subtitle: lang === 'zh' ? 'x86_64 处理器 Mac' : 'Intel x86_64 Macs',
      badges: ['macOS 14+', 'x86_64', lang === 'zh' ? '已通过 Apple 公证' : 'Notarized by Apple', RELEASE.intelSize],
      href: RELEASE.intelUrl,
      track: 'download-intel-page',
      cta: lang === 'zh' ? '下载 Intel Mac 版 (.dmg)' : 'Download for Intel Mac (.dmg)',
      note: lang === 'zh'
        ? '适用于 Intel 处理器 Mac，与 Apple Silicon 版同样经过 Developer ID 签名与 Apple 公证。'
        : 'For Intel-based Macs. Developer ID signed and Apple notarized, identical features to Apple silicon.',
      shaId: 'intel-sha',
      sha: RELEASE.intelSha,
      shaTrack: 'copy-intel-sha',
      cmds: [`shasum -a 256 ~/Downloads/${RELEASE.intelFilename}`],
      extraLink: null,
    },
    {
      id: 'windows',
      key: 'windows',
      recommended: false,
      icon: PLATFORM_ICONS.windows,
      title: 'Windows 10 / 11',
      subtitle: lang === 'zh' ? '64 位绿色便携版 (.zip)' : '64-bit portable archive (.zip)',
      badges: ['Windows 10 / 11', 'x64', lang === 'zh' ? '绿色免安装' : 'Portable', RELEASE.winSize || '.zip'],
      href: RELEASE.winUrl,
      track: 'download-win-page',
      cta: lang === 'zh' ? '下载 Windows x64 版 (.zip)' : 'Download for Windows x64 (.zip)',
      note: lang === 'zh'
        ? '解压到任意目录后运行 Sip.exe 即可。暂未购商业代码签名，如遇 SmartScreen 请先核对校验值再点击「更多信息 → 仍要运行」。'
        : 'Unzip anywhere and launch Sip.exe. Unsigned community build — if SmartScreen prompts, verify SHA-256 then choose “More info → Run anyway”.',
      shaId: 'win-sha',
      sha: RELEASE.winSha,
      shaTrack: 'copy-win-sha',
      cmds: [`Get-FileHash ~\\Downloads\\${RELEASE.winFilename} -Algorithm SHA256`],
      extraLink: null,
    },
    ...(RELEASE.linuxSha
      ? [{
          id: 'linux',
          key: 'linux',
          recommended: false,
          icon: PLATFORM_ICONS.linux,
          title: 'Linux x64',
          subtitle: lang === 'zh' ? 'Ubuntu 24.04 预览版' : 'Ubuntu 24.04 preview',
          badges: ['Ubuntu 24.04 x64', lang === 'zh' ? '预览版' : 'Preview', 'GTK 4 + WebKitGTK 6.0', `tar.gz · ${RELEASE.linuxSize}`],
          href: RELEASE.linuxUrl,
          track: 'download-linux-page',
          cta: lang === 'zh' ? '下载 Linux x64 版 (.tar.gz)' : 'Download for Linux x64 (.tar.gz)',
          note: lang === 'zh'
            ? (RELEASE.appImageUrl
                ? '压缩包解压后运行 ./Sip。AppImage 请先赋予执行权限。下方提供免 FUSE 启动命令。两种格式都需手动更新。'
                : '压缩包解压后运行 ./Sip。请手动更新，部分 Mac 专属功能不可用。')
            : (RELEASE.appImageUrl
                ? 'Extract the archive and run ./Sip, or make the AppImage executable. See the commands below to run without FUSE. Update either format manually.'
                : 'Extract and run ./Sip in the app folder. Update manually. Mac-only features are unavailable.'),
          alternate: RELEASE.appImageUrl ? {
            href: RELEASE.appImageUrl,
            cta: `${lang === 'zh' ? '下载' : 'Download'} AppImage · ${RELEASE.appImageSize}`,
            track: 'download-linux-appimage',
            shaId: 'appimage-sha',
            sha: RELEASE.appImageSha,
            shaTrack: 'copy-linux-appimage-sha',
            cmds: [`sha256sum ${RELEASE.appImageAsset}`, `chmod +x ${RELEASE.appImageAsset}`, `./${RELEASE.appImageAsset} --appimage-extract-and-run`],
            extraLink: { href: `${RELEASE.appImageUrl}.sha256`, label: lang === 'zh' ? '下载 AppImage 校验文件' : 'Download AppImage checksum' },
          } : null,
          shaId: 'linux-sha',
          sha: RELEASE.linuxSha,
          shaTrack: 'copy-linux-sha',
          cmds: [`sha256sum ${RELEASE.linuxFilename}`, `tar -xzf ${RELEASE.linuxFilename} && cd Sip && ./Sip`],
          extraLink: { href: `${RELEASE.linuxUrl}.sha256`, label: lang === 'zh' ? '下载 .sha256 校验文件' : 'Download .sha256 file' },
        }]
      : []),
    {
      id: 'ios', key: 'ios', icon: PLATFORM_ICONS.apple, recommended: false,
      title: 'iOS · iPhone & iPad', subtitle: lang==='zh'?'Apple TestFlight 公开测试':'Apple TestFlight public beta',
      badges: [lang==='zh'?'TestFlight 公测':'TestFlight Beta', IOS.minOs+'+', IOS.devices, lang==='zh'?'免费':'Free'],
      href: IOS.url, track: 'download-ios-page', external: true, noMirrors: true,
      cta: lang==='zh'?'加入 iOS TestFlight 公测':'Join iOS TestFlight Beta',
      note: lang==='zh'
        ? '内置 6 本离线经典，支持 EPUB / PDF 双语阅读、RSS 订阅、播客视频双语字幕与查词、Safari 分享剪藏及 iCloud / WebDAV 跨端同步。新版本通过 TestFlight 自动推送更新。'
        : 'Includes 6 offline classics, bilingual EPUB/PDF reading, RSS feeds, video/podcast bilingual subtitles with word lookup, Safari Share clipping, and iCloud/WebDAV sync. Updates arrive via TestFlight.',
      qrBlock: `<div class="dl-qr-panel">
        <button type="button" class="dl-qr-thumb" data-modal-open="modal-ios-qr" data-track-click="open-ios-qr-card"
          aria-label="${lang==='zh'?'放大查看 iOS TestFlight 二维码':'Enlarge iOS TestFlight QR code'}">
          <img src="${assetUrl('/img/ios-testflight-qr.png')}" width="104" height="104" loading="lazy" alt="${esc(c.modals.iosQrAlt)}">
        </button>
        <div class="dl-qr-copy">
          <ol class="dl-qr-steps">
            <li>${lang==='zh'
              ? `先在 App Store 安装 <a class="editorial-link" href="${esc(IOS.testFlightAppUrl)}" target="_blank" rel="noopener noreferrer">TestFlight</a>`
              : `Install <a class="editorial-link" href="${esc(IOS.testFlightAppUrl)}" target="_blank" rel="noopener noreferrer">TestFlight</a> from the App Store first`}</li>
            <li>${lang==='zh'
              ? '用 iPhone / iPad 相机扫码，或在手机上直接点下方按钮安装'
              : 'Scan with iPhone / iPad camera, or tap the button below on mobile'}</li>
          </ol>
        </div>
      </div>`,
      extraFooter: `<div class="dl-qr-meta">
        <button type="button" data-modal-open="modal-ios-qr" data-track-click="open-ios-qr-link">${lang==='zh'?'放大二维码':'Enlarge QR'}</button>
        <a href="/support/">${lang==='zh'?'使用帮助':'Support'}</a>
        <a href="/privacy/">${lang==='zh'?'隐私政策':'Privacy'}</a>
      </div>`,
    },
    {
      id: 'android', key: 'android', icon: PLATFORM_ICONS.android, recommended: false,
      title: 'Android', subtitle: lang==='zh'?'手机、平板与墨水屏':'Phones, tablets & E-Ink',
      badges: [`v${ANDROID.version} (${ANDROID.build})`, ANDROID.minOs+'+', 'ARM64', ANDROID.size],
      href: ANDROID.url, track: 'download-android-page',
      cta: lang==='zh'?'下载手机 / 平板版 (.apk)':'Download Phone / Tablet (.apk)',
      note: lang==='zh'
        ? '标准版手机与平板通用；墨水屏专版默认开启纯黑白 6 寸极简阅读模式（文石、掌阅、墨案、海信、汉王、Bigme 等），无动画整页翻页，支持黑白闪刷清残影、音量键短按翻页/长按调音量、PDF 自动切白边与横屏半页阅读、蓝牙翻页器自定义按键学习。两版同包名，同步与升级完全互通。'
        : 'Standard build for phones and tablets; E-Ink build defaults to a crisp B&W 6-inch reading-first mode (BOOX, iReader, Moaan, Hisense, Hanvon, Bigme) with zero animations, flash refresh, volume-key turns (long-press for volume), PDF auto-crop and half-page split, plus Bluetooth key learning. Same package ID and sync.',
      alternate: ANDROID.eink ? {
        href: ANDROID.eink.url,
        track: 'download-android-eink-page',
        cta: lang==='zh'?`下载墨水屏专版 · ${ANDROID.eink.size} (.apk)`:`Download E-Ink Edition · ${ANDROID.eink.size} (.apk)`,
        noMirrors: true,
        shaId: 'android-eink-sha',
        sha: ANDROID.eink.sha256,
        shaTrack: 'copy-android-eink-sha',
        cmds: [`shasum -a 256 ${ANDROID.eink.filename}`, `Certificate SHA-256 · ${ANDROID.certSha256}`],
        extraLink: {href: ANDROID.notes, label: lang==='zh'?'墨水屏专版更新说明':'E-Ink release notes'},
      } : null,
      shaId: 'android-sha', sha: ANDROID.sha256, shaTrack: 'copy-android-sha',
      cmds: [`shasum -a 256 ${ANDROID.filename}`, `Certificate SHA-256 · ${ANDROID.certSha256}`],
      extraLink: {href: ANDROID.notes, label: lang==='zh'?'Android 版更新说明':'Android release notes'},
    },
  ];

  const renderPackage = (p, format) => `
        <div class="dl-card-cta">
          <a class="btn ${p.recommended ? 'btn-ink' : 'btn-plat'} btn-block" ${p.noMirrors ? `href="${esc(p.href)}"` : installerAttrs(p.href)}${p.external ? ' target="_blank" rel="noopener noreferrer"' : ''} data-track-click="${esc(p.track)}">
            ${p.external ? `<span>${esc(p.cta)}</span>${icon('arrow_up_right')}` : `${icon('download')}<span>${esc(p.cta)}</span>`}
          </a>
          ${p.extraFooter || ''}
          ${p.sha && !p.noMirrors ? `<div class="mirror-alternates">
            <span>${lang==='zh'?'备用下载':'Other servers'}</span>
            ${Object.entries(mirrors(p.href)).map(([key,url])=>
              `<a href="${esc(url)}" data-alt="${key}" data-track-click="${p.track}-${key}" ${key==='jp'?'hidden':''}>${routeNames(lang)[key]}</a>`).join('')}
          </div>` : ''}
        </div>
        ${p.sha ? `<details class="dl-checksum copy-scope">
          <summary><span>${esc(format ? format + (lang === 'zh' ? ' · 校验与运行' : ' · Verify and run') : d.checksumToggle)}</span>${icon('chevron_down')}</summary>
          <div class="dl-checksum-body">
            <div class="sha-row">
              <code class="sha-code" id="${esc(p.shaId)}">${esc(p.sha)}</code>
              ${copyButton({ target: p.shaId, label: d.copySha, copied: d.copied, busy: d.copyBusy, ok: d.copyShaOk, fail: d.copyShaFail, track: p.shaTrack })}
            </div>
            <p class="notice" data-copy-status role="status" aria-live="polite" hidden></p>
            ${p.cmds.map((cmd) => `<div class="verify-cmd"><code>${esc(cmd)}</code></div>`).join('')}
            ${p.extraLink ? `<p class="dl-extra-link"><a class="editorial-link" href="${esc(p.extraLink.href)}">${esc(p.extraLink.label)}</a></p>` : ''}
          </div>
        </details>` : ''}`;

  const renderPlatformCard = (p) => `
      <article class="dl-card copy-scope${p.recommended ? ' is-recommended' : ''}" id="${esc(p.id)}" data-platform-card="${esc(p.key)}">
        <div class="dl-card-head">
          <div class="dl-card-title">
            <span class="dl-plat-ico" aria-hidden="true">${p.icon}</span>
            <div>
              <h2>${esc(p.title)}</h2>
              <p class="dl-card-sub">${esc(p.subtitle)}</p>
            </div>
          </div>
          <span class="dl-rec-badge">${companion('get')}${esc(d.recommendedBadge)}</span>
        </div>
        <div class="dl-badges">
          ${p.badges.map((b) => `<span class="dl-badge">${esc(b)}</span>`).join('')}
        </div>
        <p class="dl-card-note">${esc(p.note)}</p>
        ${p.qrBlock || ''}
        ${renderPackage(p, p.alternate ? (p.id === 'android' ? (lang === 'zh' ? '标准版' : 'Standard') : 'tar.gz') : '')}
        ${p.alternate ? renderPackage(p.alternate, p.id === 'android' ? (lang === 'zh' ? '墨水屏专版' : 'E-Ink') : 'AppImage') : ''}
      </article>`;

  const body = `
  <section class="subhero dl-subhero wrap">
    <div class="dl-subhero-grid">
      <div class="dl-subhero-copy">
        <a class="cat-guide" href="#platforms" data-find-platform>${companion('save')}<small>${lang==='zh'?'选版本 ↓':'Pick a build ↓'}</small></a>
        ${renderCrumb(lang, 'download')}
        <p class="kicker">${esc(d.eyebrow)}</p>
        <h1>${esc(d.h1)}</h1>
        <p class="lead">${esc(d.lead)}</p>
        <a class="archive-link" href="#homebrew">Homebrew ↓</a>
        <a class="archive-link" href="#history">${lang==='zh'?'历史版本 ↓':'Earlier releases ↓'}</a>
      </div>
      ${downloads(lang,'quick',icon)}
    </div>
  </section>

  <section class="dl-matrix wrap" aria-label="${lang === 'zh' ? '全平台客户端下载' : 'Downloads for all platforms'}">
    <div class="dl-grid" id="platforms">
      ${platforms.map(renderPlatformCard).join('')}
    </div>

      <aside class="dl-hero-brew copy-scope" id="homebrew" aria-label="Homebrew">
        <div class="dl-hero-brew-head">
          <span class="dl-hero-brew-title">${icon('terminal')}<span>${esc(d.homebrewTitle)}</span></span>
          <span class="dl-hero-brew-badge">${esc(d.homebrewAuto)}</span>
        </div>
        <div class="dl-brew-cmdbox">
          <code id="brew-cmd">${esc(RELEASE.brew)}</code>
          ${copyButton({ target: 'brew-cmd', label: d.homebrewCopy, copied: d.copied, busy: d.copyBusy, ok: d.copied, fail: d.copyShaFail, track: 'copy-homebrew', cls: 'btn btn-brew-copy btn-sm copy-btn' })}
        </div>
        <p class="notice" data-copy-status role="status" aria-live="polite" hidden></p>
        <div class="dl-hero-brew-links">
          <a class="editorial-link" href="#changelog"><span>${esc(d.changelogLabel)}</span>${icon('arrow_up_right')}</a>
          <a class="editorial-link" href="${esc(RELEASE.releasesUrl)}" target="_blank" rel="noopener noreferrer"><span>${esc(d.allVersionsLink)}</span>${icon('arrow_up_right')}</a>
        </div>
      </aside>
    ${renderChangelog(lang,esc)}
    ${historyPicker(lang)}
    <p class="dl-chip-tip">${esc(d.chipTip)}</p>

    <p class="dl-clipper-banner"><a class="editorial-link" href="${LINKS.chrome}" data-track-click="chrome-store-guide">${lang === 'zh' ? '安装 Sip 剪藏插件' : 'Install Sip Clipper'} ${icon('arrow_up_right')}</a> ${lang === 'zh' ? '在电脑上打开 Chrome 应用商店，点击「添加至 Chrome」。打开网页，点工具栏里的小猫，就能双语对照、划词查义或向 AI 提问。' : 'In the Chrome Web Store on your computer, choose “Add to Chrome”. Open a page and click the cat in your toolbar to read side by side, look up words or ask AI.'}</p>
    <p class="dl-clipper-banner">${lang === 'zh' ? '打开 Sip，安装或更新 ' : 'Open Sip and install or update '}<a class="editorial-link" href="https://chromewebstore.google.com/detail/jniolfihillilkoajpnonlbkhfkiicoo">${lang === 'zh' ? '乔木剪藏' : 'Qiaomu Clipper'}</a>${lang === 'zh' ? ' 至 1.20.0 或更高版本。在扩展设置中配对并开启 X 书签同步，即可收藏推文到 Sip。若商店仍显示旧版，请等新版上线。' : ' to 1.20.0 or later. Pair in extension settings and enable X bookmark sync. If the store shows an earlier version, wait for the update.'}</p>
  </section>

  <section class="dl-section wrap" aria-labelledby="release-title">
    <div class="dl-meta">
      <p class="rail-k">RELEASE ${RELEASE.tag}</p>
      <h2 id="release-title">${esc(d.otaTitle)}</h2>
      <p>${esc(d.otaLead)}</p>
      <ul class="ticks">
        ${d.otaPoints.map((pt) => `<li>${esc(pt)}</li>`).join('')}
      </ul>
      <p class="dl-note">${esc(d.otaNote)}</p>
    </div>

    <div>
      <div class="dl-panel">
        <p class="rail-k">${esc(d.spec.title)}</p>
        <dl class="release-list dl-spec">
          ${specRows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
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

  const jsonLd = [breadcrumbLd(lang, 'download'), softwareApplicationLd(lang)];

  return renderLayout({ lang, page: 'download', title: d.title, description: d.description, body, jsonLd });
}

function renderFaq(lang) {
  const c = COPY[lang];
  const q = c.faq;
  const h = c.home;

  const body = `
  <section class="subhero wrap">
    <a class="cat-guide" href="#questions">${companion('ask')}<small>${lang==='zh'?'找答案 ↓':'Find answers ↓'}</small></a>
    ${renderCrumb(lang, 'faq')}
    <p class="kicker">${esc(q.eyebrow)}</p>
    <h1>${esc(q.h1)}</h1>
    <p class="lead">${esc(q.lead)}</p>
    ${searchBox(lang,icon)}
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
      <div class="faq-list" id="answers">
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
    ${companion('ask')}
    <p class="kicker">HTTP 404</p>
    <h1>${esc(nf.h1)}</h1>
    <p class="lead">${esc(nf.text)}</p>
    <div class="subhero-actions">
      <a class="btn btn-ink" href="/">${esc(nf.back)}</a>
      <a class="btn btn-outline" href="/faq/">${esc(nf.faqLink)}</a>
    </div>
  </section>`;
  return renderLayout({ lang: 'zh', page: 'home', title: nf.title, description: nf.text, missing:true, body });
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

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
if (existsSync(PUB)) cpSync(PUB, DIST, { recursive: true, filter: path => !path.endsWith('AGENTS.md') });
writeOut('extension-privacy.html',readFileSync(join(PUB,'extension-privacy.html'),'utf8')
  .replace('/brand/mark.png',assetUrl('/brand/mark.png')).replace('/icons/icon-32.png',assetUrl('/icons/icon-32.png')));

writeOut('styles.css', CSS_SRC);
writeOut('site.js', JS_SRC);
writeOut('book.js',scene);

for (const lang of ['zh', 'en']) {
  const pre = lang === 'en' ? 'en/' : '';
  writeOut(`${pre}manifest.webmanifest`,manifest(lang,assetUrl));
  writeOut(`${pre}index.html`, renderHome(lang));
  writeOut(`${pre}features/index.html`, renderFeatures(lang));
  writeOut(`${pre}download/index.html`, renderDownload(lang));
  writeOut(`${pre}faq/index.html`, renderFaq(lang));
  writeOut(`${pre}index.md`, buildPageMarkdown(lang, 'home'));
  writeOut(`${pre}features/index.md`, buildPageMarkdown(lang, 'features'));
  writeOut(`${pre}download/index.md`, buildPageMarkdown(lang, 'download'));
  writeOut(`${pre}faq/index.md`, buildPageMarkdown(lang, 'faq'));
}

const installSkillMd = buildInstallSkillMd();
writeOut('404.html', renderNotFound());
writeOut('llms.txt', buildLlmsTxt());
writeOut('llms-full.txt', buildLlmsFullTxt());
writeOut('release.json', buildPublicReleaseJson());
writeOut('robots.txt', buildRobotsTxt());
writeOut('sitemap.xml', buildSitemap());
emitWorker(DIST,writeOut,hashBuf);
writeOut('skills/install-sip/SKILL.md', installSkillMd);
writeOut('.well-known/agent-skills/index.json', buildAgentSkillsIndex(installSkillMd));
writeOut('.well-known/api-catalog', buildApiCatalog());
writeOut('.well-known/mcp/server-card.json', buildMcpServerCard());

console.log(`Built sip.qiaomu.ai (Cat · v${RELEASE.version}) -> dist/ | Umami: ${UMAMI_ID || 'NOT SET'}`);
