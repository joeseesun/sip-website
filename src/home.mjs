/**
 * [INPUT]: 客户端发布信息、书桌插画、平台下载和双语功能目录。
 * [OUTPUT]: renderHomeBody 生成首页、互动书桌、四步阅读、截图切换、原图入口与功能索引。
 * [POS]: 构建期生成首屏、价值主张展示、截图切换和功能索引。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {companion,readingRoom} from './cat.mjs';
import {RELEASE,LINKS} from './content.mjs';
import {downloads} from './downloads.mjs';

export function renderHomeBody(lang,{assetUrl,icon,routePath,esc}) {
  const zh=lang==='zh', t=(cn,en)=>zh?cn:en;
  const link=routePath(lang,'features'), download=routePath(lang,'download');

  const screens=[
    ['daily-briefing','sun',t('今日简报','Daily briefing'),t('先读三篇精选，再扫一眼十条速览。通勤时也可以听早报。','Start with three picks and ten quick reads, or listen to the briefing on your commute.')],
    ['media-studio','audio_lines',t('播客精听','Podcasts'),t('点一句双语字幕，回到播客里那一秒。还可以跟读，听听自己的发音。','Click a line of the bilingual transcript to replay it, then practise speaking along.')],
    ['hero-workspace','message_circle',t('AI 伴读','AI companion'),t('选中没读懂的一段，在旁边追问。顺着回答里的引用回到原文。','Ask about a passage right beside the text. Follow a citation back to the source.')],
    ['ai-cards','layers',t('知识卡片','Cards'),t('把读到的好点子排成卡片，存到本地或分享给朋友。','Turn ideas into a set of cards to keep or share with a friend.')],
    ['ebook-reader','book_open',t('双语书架','Ebooks'),t('打开 EPUB 或 PDF，原文和译文一起读。遇到生词，留在这一页就能查。','Read an EPUB or PDF in two languages and look up words without leaving the page.')],
    ['learning-stats','bar_chart',t('阅读足迹','Reading stats'),t('回顾这周读过的书、听过的节目和记下的新词。','Look back at the books, episodes and new words that filled your week.')]
  ];
  const loopSteps=[
    ['read','rss',t('收下想读的','Save a story'),t('订阅 RSS，剪藏网页，或把一本 EPUB 放进书架。','Follow an RSS feed, clip a page or add an EPUB to your shelf.')],
    ['listen','media',t('听懂这一句','Replay a line'),t('让 Sip 转写播客，点一句字幕，再听一遍原声。','Transcribe a podcast, then click any sentence to hear it again.')],
    ['save','ai',t('问问这一段','Ask a question'),t('划下难懂的句子，请 AI 结合上下文讲一讲。','Highlight a tricky sentence and ask AI to explain it in context.')],
    ['love','cards',t('留住好点子','Keep an idea'),t('把想记住的话做成卡片、海报或一段讲解视频。','Make a card, a poster or a short video from a thought worth keeping.')]
  ];

  const craftFacts=[
    ['Rust + Native Shell',t('原生桌面体验','Native desktop app'),t('用键盘切换文章，接着上次的位置读下去。','Move between articles with the keyboard and resume where you left off.')],
    ['SQLite WAL + FTS5',t('本地优先，断网可用','Local-First & Offline'),t('笔记、划线、词库与偏好保存在本机','Notes, highlights, vocab and tastes stay on your device')],
    [RELEASE.linuxSha ? 'Mac · Windows · Linux' : 'macOS & Windows',t('桌面客户端','Desktop apps'),t('macOS（Apple Silicon / Intel）已通过 Apple 公证并支持增量热更，同步提供 Windows x64 与 Linux x64 安装包','Notarized macOS (Apple Silicon & Intel) with delta OTA, plus Windows x64 and Linux x64 builds')],
    [t('AGPL-3.0 · 免费使用','AGPL-3.0 · Free'),t('开源透明，社区共建','Open Source & Free'),t('客户端免费下载，不绑订阅，AI 额度完全由你掌控','Free to download, no lock-in, full control over AI spend')]
  ];

  return `
    <section class="sky">
      <div class="wrap opening">
        <div class="intro">
          <a class="edition" href="${RELEASE.releaseUrl}"><i></i>Sip ${RELEASE.tag}<span>${t('更新记录','What’s new')}</span> ↗</a>
          <h1>${t('读点喜欢的，<br><em>慢慢细品。</em>','Stay curious.<br><em>Take a sip.</em>')}</h1>
          <p>${t('文章、播客、视频和电子书，在 Sip 相遇。<br>读双语、听原声，和 AI 聊聊这一段。','Bring articles, podcasts, videos and ebooks together. Read in two languages, replay a sentence or ask AI about a passage.')}</p>
          ${downloads(lang,'hero',icon)}
          <div class="quick-links">
            <a href="${download}">${t('安装指南与校验','Setup & SHA-256')}</a>
            <a href="${download}#history">${t('历史版本','Older versions')}</a>
            <a href="#evidence">${t('看看怎么用 ↓','Explore Sip ↓')}</a>
          </div>
        </div>
        <div class="cat-stage">
          ${readingRoom()}
          <button type="button" class="pet-button" aria-label="${t('摸摸小猫，切换听读和看书','Pet the cat to switch between listening and reading')}"></button>
          <span class="pet-text" role="status" data-start="${t('摸摸我','Pet me')}" data-on="${t('一起听播客吧','Podcast time!')}" data-off="${t('再读一页吧','One more page!')}">${t('摸摸我','Pet me')}</span>
        </div>
      </div>
      <div class="wrap showcase" id="evidence">
        <div class="switches" role="group" aria-label="${t('切换产品截图','Choose a screenshot')}">
          ${screens.map(([id,symbol,label],i)=>`<button type="button" aria-pressed="${!i}" aria-controls="${id}" data-shot="${id}">${icon(symbol)}${label}</button>`).join('')}
        </div>
        <div aria-live="polite">${screens.map(([id,,label,desc],i)=>`
          <figure id="${id}" class="screen" ${i?'hidden':''}>
            <div><a class="shot-link" href="${assetUrl('/img/'+id+'.webp')}" target="_blank" rel="noopener" aria-label="${t('新标签页查看大图','Open full screenshot in a new tab')} · ${label}">
              <img src="${assetUrl('/img/'+id+'.webp')}" width="2400" height="1543" alt="${label}" ${i?'loading="lazy"':''}>
            </a></div>
            <figcaption>${desc}</figcaption>
          </figure>`).join('')}</div>
      </div>
    </section>

    <section class="wrap loop-band" id="workflow">
      <div class="band-head">
        <h2>${t('今天，想从哪里开始？','Where shall we start?')}</h2>
      </div>
      <div class="loop-grid">
        ${loopSteps.map(([mode,id,title,desc])=>`
          <a href="${link}#${id}" class="loop-card">
            ${companion(mode)}
            <h3>${title} ${icon('arrow_up_right')}</h3>
            <p>${desc}</p>
          </a>`).join('')}
      </div>
      <div class="more-links" id="modules">
        <a href="${link}#ebooks">${t('电子书与 PDF','Ebooks & PDFs')}</a>
        <a href="${link}#brain">${t('本地知识库与 MCP','Library & MCP')}</a>
        <a href="${link}#foryou">${t('每日简报与推荐','Daily picks')}</a>
        <a href="${link}">${t('查看全部功能 →','All features →')}</a>
      </div>
    </section>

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
      ].map(([id,altZh,altEn])=>`<img width="900" height="1200" decoding="async" loading="lazy" alt="${t(altZh,altEn)}" src="${assetUrl('/img/'+id+'.webp')}">`).join('')}</div>
      <h2>${t('下一页，一起读。','Let’s read one more page.')}</h2>
      <p class="finale-sub">${t('免费下载桌面客户端，内置 6 本离线经典，不配 AI 也能立刻开始细品。','Free desktop app with 6 bundled offline classics — start reading immediately, with or without AI.')}</p>
      ${downloads(lang,'finale',icon)}
      <div class="finale-actions">
        <a class="btn btn-ink" href="${download}">${icon('download')}<span>${t('下载 Sip','Get Sip')} v${RELEASE.version}</span></a>
        <a class="btn btn-outline" href="${link}">${t('查看完整功能','See all features')}</a>
        <a class="source" href="${LINKS.repo}">${icon('github')} GitHub</a>
      </div>
      <div class="hero-brew-row copy-scope">
        <div class="hero-brew-bar">
          ${icon('terminal')}<code id="hero-brew-cmd">${esc(RELEASE.brew)}</code>
          <button type="button" class="hero-copy-btn" data-copy-target="hero-brew-cmd" data-copy-idle="${t('复制','Copy')}" data-copied-label="${t('已复制','Copied')}" data-copy-busy="…" data-copy-ok="${t('已复制 Homebrew 命令。','Homebrew command copied.')}" data-copy-fail="${t('请手动复制命令。','Please copy the command manually.')}" data-track="copy-homebrew-hero">${icon('copy')}<span data-copy-label>${t('复制','Copy')}</span></button>
        </div>
      </div>
    </section>`;
}
