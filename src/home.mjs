/**
 * [INPUT]: 桌面与移动版发布信息、书桌插画、平台下载和双语功能目录。
 * [OUTPUT]: renderHomeBody 生成首页、站内更新入口、互动书桌、六章导览、功能全景和安装入口。
 * [POS]: 构建期生成首屏、价值主张展示、导览和下载区。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {journey} from './journey.mjs';
import {readingRoom} from './cat.mjs';
import {RELEASE,LINKS,COPY} from './content.mjs';
import {downloads} from './downloads.mjs';
import {responsive} from './images.mjs';

export function renderHomeBody(lang,{assetUrl,icon,routePath,esc}) {
  const zh=lang==='zh', t=(cn,en)=>zh?cn:en;
  const link=routePath(lang,'features'), download=routePath(lang,'download');

  const agent=COPY[lang].home;
  const craftFacts=[
    ['Rust + Native Shell',t('原生桌面体验','Native desktop app'),t('用键盘切换文章，接着上次的位置读下去。','Move between articles with the keyboard and resume where you left off.')],
    ['SQLite WAL + FTS5',t('本地优先，断网可用','Local-First & Offline'),t('笔记、划线、词库与偏好保存在本机','Notes, highlights, vocab and tastes stay on your device')],
    [RELEASE.linuxSha ? 'Mac · Windows · Linux' : 'macOS & Windows',t('桌面客户端','Desktop apps'),t('macOS（Apple Silicon / Intel）已通过 Apple 公证并支持增量热更，同步提供 Windows x64 与 Linux x64 安装包','Notarized macOS (Apple Silicon & Intel) with delta OTA, plus Windows x64 and Linux x64 builds')],
    [t('免费使用','Free to use'),t('桌面版开源，移动版免费','Open desktop, free mobile app'),t('桌面版按 AGPL-3.0 开源，移动版闭源。两者均可免费使用。','The desktop app is open source under AGPL-3.0. The mobile app is closed source. Both are free.')]
  ];

  return `
    <section class="sky">
      <div class="wrap opening">
        <div class="intro">
          <a class="edition" href="${download}#changelog"><i></i>${t('桌面版','Desktop')} ${RELEASE.tag}<span>${t('更新记录','What’s new')}</span> →</a>
          <h1>${t('读点喜欢的，<br><em>慢慢细品。</em>','Stay curious.<br><em>Take a sip.</em>')}</h1>
          <p>${t('文章、播客、视频和电子书，在 Sip 相遇。<br>读双语、听原声，和 AI 聊聊这一段。','Bring articles, podcasts, videos and ebooks together. Read in two languages, replay a sentence or ask AI about a passage.')}</p>
          ${downloads(lang,'hero',icon)}
          <div class="quick-links">
            <a href="${download}">${t('安装指南与校验','Setup & SHA-256')}</a>
            <a href="${download}#history">${t('历史版本','Older versions')}</a>
            <a href="#evidence">${t('跟小猫往下逛 ↓','Follow the cat ↓')}</a>
          </div>
        </div>
        <div class="cat-stage">
          ${readingRoom()}
          <button type="button" class="pet-button" aria-label="${t('摸摸小猫，切换听读和看书','Pet the cat to switch between listening and reading')}"></button>
          <span class="pet-text" role="status" data-start="${t('摸摸我','Pet me')}" data-on="${t('一起听播客吧','Podcast time!')}" data-off="${t('再读一页吧','One more page!')}">${t('摸摸我','Pet me')}</span>
        </div>
      </div>
    </section>

    ${journey(lang,{assetUrl,icon,link,esc})}

    <section class="wrap craft-band" aria-label="${t('原生工艺与本地优先保障','Native craft and local-first architecture')}">
      <div class="craft-grid">
        ${craftFacts.map(([badge,title,desc])=>`
          <div class="craft-item">
            <span class="craft-badge">${esc(badge)}</span>
            <h3>${title}</h3>
            <p>${desc}</p>
          </div>`).join('')}
      </div>
    </section>

    <section class="finale wrap" id="release">
      <div class="fan">${[
        ['poster-forest','墨绿书房 · 道德经金句海报','Dark forest studio quote poster'],
        ['poster-verse','山水竖笺 · 竖排金句海报','Vertical ink landscape quote poster'],
        ['poster-ticket','文艺票根 · 播客双语金句海报','Bilingual podcast ticket quote poster'],
        ['poster-vermilion','朱砂漆红 · 读书摘录金句海报','Vermilion reading quote poster']
      ].map(([id,altZh,altEn])=>`<img width="900" height="1200" decoding="async" loading="lazy" alt="${t(altZh,altEn)}" ${responsive('/img/'+id+'.webp',900,'poster','(max-width: 850px) 23vw, 196px',assetUrl)}>`).join('')}</div>
      <h2>${t('下一页，一起读。','Let’s read one more page.')}</h2>
      <p class="finale-sub">${t('桌面版、iOS 与 Android 都内置 6 本离线经典，无需配置 AI 即可阅读。','Read six offline classics on desktop, iOS and Android, even without AI.')}</p>
      ${downloads(lang,'finale',icon)}
      <div class="finale-actions">
        <a class="btn btn-ink" href="${download}">${icon('download')}<span>${t('全部下载与安装指南','Downloads & setup')}</span></a>
        <a class="btn btn-outline" href="${link}">${t('查看完整功能','See all features')}</a>
        <a class="source" href="${LINKS.repo}">${icon('github')} GitHub</a>
      </div>
      <div class="hero-brew-row copy-scope">
        <div class="hero-brew-bar">
          ${icon('terminal')}<code id="hero-brew-cmd">${esc(RELEASE.brew)}</code>
          <button type="button" class="hero-copy-btn" data-copy-target="hero-brew-cmd" data-copy-idle="${t('复制','Copy')}" data-copied-label="${t('已复制','Copied')}" data-copy-busy="…" data-copy-ok="${t('已复制 Homebrew 命令。','Homebrew command copied.')}" data-copy-fail="${t('请手动复制命令。','Please copy the command manually.')}" data-track="copy-homebrew-hero">${icon('copy')}<span data-copy-label>${t('复制','Copy')}</span></button>
        </div>
      </div>
      <details class="agent-shortcut copy-scope">
        <summary>${t('让 AI 助手安装 Mac 版','Install on Mac with an AI assistant')}</summary>
        <p>${esc(agent.agentLead)}</p>
        <button class="btn btn-outline" type="button" data-copy="mac-agent" data-copy-target="mac-agent" data-copied-label="${esc(agent.agentCopied)}" data-track="copy-agent-prompt">
          ${icon('copy')}<span data-copy-label>${esc(agent.agentCopy)}</span>
        </button>
        <a href="${LINKS.llms}">${esc(agent.agentLlmsLabel)}</a>
        <pre id="mac-agent" tabindex="0">${esc(agent.agentPrompt)}</pre>
      </details>
    </section>`;
}
