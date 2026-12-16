/**
 * [INPUT]: 客户端发布信息、截图地址和双语功能目录。
 * [OUTPUT]: renderHomeBody 生成首页、学习闭环、三大护城河、截图切换与功能索引。
 * [POS]: 构建期生成首屏、价值主张展示、截图切换和功能索引。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {COPY,FACTS,RELEASE,LINKS} from './content.mjs';

const apple = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.1 12.6c0-2.8 2.3-4.2 2.4-4.3a5.2 5.2 0 0 0-4.1-2.2c-1.8-.2-3.4 1-4.3 1S8.8 6 7.3 6.1C4.1 6.2 2 9 2 12.6c0 2.3.9 5 2.3 7 1 1.5 2 3.1 3.7 3 1.5 0 2-1 3.8-1s2.2 1 3.8 1c1.6 0 2.6-1.5 3.6-3a14 14 0 0 0 1.6-3.3 4.1 4.1 0 0 1-3.7-3.7ZM15.9 1a5.5 5.5 0 0 0-3.5 1.8A5 5 0 0 0 11.1 6a4.6 4.6 0 0 0 3.5-1.7A5 5 0 0 0 15.9 1Z"/></svg>';

export function renderHomeBody(lang,{assetUrl,icon,routePath,esc}) {
  const zh=lang==='zh', t=(cn,en)=>zh?cn:en;
  const link=routePath(lang,'features'), download=routePath(lang,'download');

  const screens=[
    ['workspace','book_open',t('沉浸阅读','Reader'),t('三栏统一工作台：RSS、社交动态与本地 Markdown 并排浏览，三层正文提纯去噪，外链右键一键剪藏。','Three-pane native workspace for RSS, social feeds and local Markdown — with 3-layer readability extraction and right-click web clipping.')],
    ['for-you','compass',t('为你推荐','For You'),t('纯本地排序引擎：综合订阅、精选源与书单给出推荐理由，偏好绝不上传云端。','On-device recommendation engine across your feeds, curated sources and books — your tastes never leave your Mac.')],
    ['ai-companion','message_circle',t('AI 伴读','Ask AI'),t('选中任意段落，在原文旁实时追问。免 API Key 直接复用本机 Claude Code、Codex 等 7 大 AI CLI。','Select any passage and ask beside the original text — powered by 7 zero-key local AI CLIs or your own API providers.')],
    ['cards-progress','layers',t('知识卡片','Cards'),t('把长文或播客提炼成 1080×1440 竖版知识卡片，8 套编辑部模板与 4 款开源中文字体，逐页审阅后批量导出。','Distill articles and episodes into 1080×1440 visual cards across 8 editorial themes and 4 open-source CJK fonts.')]
  ];

  const loopSteps=[
    ['01','rss',t('全模态收拢','Capture Everything'),t('把 RSS、X/微博/即刻/知乎/小红书/HN、YouTube/B站/播客、EPUB/PDF/微信读书与 Obsidian 收进同一张桌面；外链右键一键剪藏为图文 Markdown。','Unify RSS, X/Weibo/Jike/Zhihu/HN, YouTube, Bilibili, podcasts, EPUB/PDF/WeRead and Obsidian in one desk — plus right-click Markdown web clipping.')],
    ['02','headphones',t('沉浸双语精读','Study Deeply'),t('外文文章与评论一键中英对照；视频播客点一句字幕回到那一秒，内置离线语音转写、难词标注、长难句拆解与跟读打分。','Toggle bilingual text on demand; click any subtitle line to replay audio, with local offline ASR, vocabulary hints, sentence analysis and shadowing.')],
    ['03','network',t('本地知识大脑','Keep & Connect'),t('全部笔记、划线与对话存于本机 SQLite；⌘K 秒搜全模态内容，阅读时自动浮现语境关联，并经由内置 MCP Server 直连你的 AI Agent。','Everything stays in local SQLite. Search across every modality with ⌘K, surface Ambient Connections as you read, and expose your library over local MCP.')],
    ['04','film',t('一键输出作品','Create & Share'),t('不止停留在「已读」——原地将洞见转化为 1080×1440 图文卡片、纯客户端 AI 讲解视频（MP4）、48 款金句海报或 A4 出版级 PDF。','Go beyond passive reading: turn insights into 1080×1440 visual cards, pure-client AI explainer MP4 videos, 48 quote posters or A4 PDFs.')]
  ];

  const cliAgents=['Claude Code','Codex','Antigravity','Gemini CLI','Qwen Code','Kimi Code','OpenCode'];

  const modules=[
    ['rss','rss',t('RSS、社交与网页剪藏','RSS, Social & Clipper'),t(`内置 ${FACTS.sources} 精选源，直连 X 书签、微博、即刻、知乎、小红书与 HN 双语评论；三层正文提纯，外链右键一键抓取 Markdown。`,`${FACTS.sources} curated sources plus X Bookmarks, Weibo, Jike, Zhihu, Xiaohongshu & bilingual HN — with 3-layer extraction and right-click clipping.`)],
    ['media','headphones',t('YouTube、B站与播客精听','YouTube, Bilibili & Podcasts'),t('原生登录并导入 YouTube / B站订阅，聚合播客单集；双语字幕点句回听，支持 Cohere Nano / Qwen3-ASR 离线转写与跟读打分。','Native YouTube & Bilibili login and subscription import alongside podcasts, with click-to-replay bilingual transcripts, local ASR and shadowing.')],
    ['ebooks','book_open',t('离线书架、微信读书与云同步','Offline Shelf, WeRead & WebDAV'),t('内置 6 本离线经典，流畅阅读 EPUB/PDF/AZW3；支持微信读书逐书同步、WebDAV 双向同步、Calibre/Kindle 与 AnkiConnect。','Six bundled offline classics plus EPUB/PDF/AZW3, book-by-book WeRead sync, two-way WebDAV sync, Calibre/Kindle and AnkiConnect.')],
    ['ai','cpu',t('免 Key AI 伴读与多模型路由','Zero-Key AI & Model Routing'),t('原文旁实时追问，自动发现本机 7 大 AI CLI 免额外 API Key；对话、翻译、卡片与视频按场景自由指派不同模型。','Ask beside the text using 7 zero-key local AI CLIs or DeepSeek/OpenRouter/Magpie, routing each task to the model that fits best.')],
    ['cards','film',t('AI 讲解视频、卡片与海报','Explainer Videos, Cards & Posters'),t(`纯客户端生成配音双语讲解 MP4；一键制作 ${FACTS.cardThemes} 套风格知识卡片、${FACTS.posterStyles} 款金句海报与 A4 出版级 PDF。`,`Pure-client narrated bilingual MP4 explainer videos, ${FACTS.cardThemes}-theme 1080×1440 knowledge cards, ${FACTS.posterStyles} quote posters and A4 PDFs.`)],
    ['foryou','compass',t('为你推荐与随机漫步','For You & Random Walk'),t('纯本地排序推荐，偏好不上云；打开随机漫步，一次重逢一句旧书摘、一期播客或一个生词，用 ⌘K 随时穿透全库。','On-device recommendations with zero cloud profiling, plus Random Walk to resurface highlights, episodes and vocabulary anytime.')]
  ];

  const craftFacts=[
    ['Rust + Native Shell',t('原生 macOS 架构','Native macOS Craft'),t('启动轻快、滚屏顺滑，告别 Electron 内存臃肿','Fast startup and crisp native rendering — no Electron bloat')],
    ['SQLite WAL + FTS5',t('本地优先，断网可用','Local-First & Offline'),t('笔记、划线、词库与偏好全部留在你的 Mac 上','Notes, highlights, vocab and tastes stay on your Mac')],
    [t('macOS & Windows','macOS & Windows'),t('双平台原生构建','Cross-Platform Native'),t('macOS 经 Apple 公证支持增量热更，Windows 提供 64 位绿色包','Notarized macOS DMGs with delta OTA + 64-bit Windows zip')],
    [t('AGPL-3.0 · 免费使用','AGPL-3.0 · Free'),t('开源透明，社区共建','Open Source & Free'),t('客户端免费下载，不绑订阅，AI 额度完全由你掌控','Free to download, no lock-in, full control over AI spend')]
  ];

  return `
    <section class="sky">
      <div class="wrap opening">
        <div class="intro">
          <a class="edition" href="${RELEASE.releaseUrl}"><i></i>Sip ${RELEASE.tag}<span>${t('更新记录','What’s new')}</span> ↗</a>
          <h1>${t('全网信息，','Read, listen,')}<br>${t('<em>一处细品。</em>','<em>keep what lasts.</em>')}</h1>
          <p>${t('把文章、社交动态、YouTube / B站、播客与电子书收进同一张安静的 Mac 桌面。<br>免 API Key 接入本机 AI 伴读，一键生成图文卡片与讲解视频，沉淀为你的本地知识大脑。','One native Mac workstation for RSS, social feeds, YouTube, Bilibili, podcasts, books and Markdown. Study with zero-key local AI agents, craft cards and explainer videos, and query your library via MCP.')}</p>
          <div class="actions">
            <a class="btn btn-ink" href="${RELEASE.dmgVersionedUrl}" data-track-click="download-dmg-hero">${apple}${t('免费下载 Mac 版','Download for Mac')}</a>
            <a class="btn btn-outline" href="#evidence">${t('探索核心能力','Explore Sip')}<span>↓</span></a>
          </div>
          <small>macOS 14+ (Apple Silicon <span>/</span> <a href="${RELEASE.intelUrl}" data-track-click="download-intel-hero">${t('Intel 版','Intel')} ↓</a>) <span>·</span> <a href="${RELEASE.winUrl}" data-track-click="download-win-hero">${t('Windows x64 版','Windows x64')} ↓</a> <span>·</span> ${t('开源免费','Free & Open Source')}</small>
        </div>
        <div class="stage" aria-hidden="true">
          <div class="orbit"></div>
          <img src="${assetUrl('/img/book.webp')}" width="1600" height="1300" alt="" fetchpriority="high">
          <canvas id="book" width="800" height="650"></canvas>
        </div>
      </div>
      <div class="wrap showcase" id="evidence">
        <div class="switches" role="group" aria-label="${t('切换产品截图','Choose a screenshot')}">
          ${screens.map(([id,symbol,label],i)=>`<button type="button" aria-pressed="${!i}" aria-controls="${id}" data-shot="${id}">${icon(symbol)}${label}</button>`).join('')}
        </div>
        <div aria-live="polite">${screens.map(([id,,label,desc],i)=>`
          <figure id="${id}" class="screen" ${i?'hidden':''}>
            <div><img src="${assetUrl('/img/'+id+'.webp')}" alt="${label}" ${i?'loading="lazy"':''}>
            ${i===3?`<img src="${assetUrl('/img/card-sample.webp')}" loading="lazy" alt="${t('卡片成品','Exported card')}">`:''}</div>
            <figcaption>${desc}</figcaption>
          </figure>`).join('')}</div>
      </div>
    </section>

    <section class="wrap loop-band" id="workflow">
      <div class="band-head">
        <p class="band-kicker">${t('COMPLETE LEARNING LOOP','COMPLETE LEARNING LOOP')}</p>
        <h2>${t('从刷到，到真正变成你的知识。','From raw feeds to lasting knowledge.')}</h2>
        <p>${t('不只是又一个信息流阅读器。Sip 把「输入 → 精读 → 沉淀 → 输出」四步收进同一个原生工作台，让每一次阅读都留下复利。','Not just another feed reader. Sip closes the entire loop — capture, deep study, local memory, and creative output — inside one calm native workstation.')}</p>
      </div>
      <div class="loop-grid">
        ${loopSteps.map(([num,sym,title,desc])=>`
          <article class="loop-card">
            <div class="loop-top">
              <span class="loop-num">${num}</span>
              <span class="loop-ico">${icon(sym)}</span>
            </div>
            <h3>${title}</h3>
            <p>${desc}</p>
          </article>`).join('')}
      </div>
    </section>

    <section class="wrap pillars-band" id="moats">
      <div class="band-head">
        <p class="band-kicker">${t('WHY SIP IS DIFFERENT','WHY SIP IS DIFFERENT')}</p>
        <h2>${t('三项真正拉开差距的硬核能力。','Three superpowers you won’t find in ordinary readers.')}</h2>
      </div>
      <div class="pillars-grid">
        <article class="pillar pillar-wide">
          <div class="pillar-copy">
            <span class="pillar-tag">${icon('cpu')} ${t('免 API Key · 多模型路由','Zero-Key AI · Smart Routing')}</span>
            <h3>${t('直接复用本机 7 大 AI CLI，零额外 API 费用。','Reuse 7 local AI CLIs — zero extra API keys.')}</h3>
            <p>${t('按 ⌘, 打开设置，Sip 自动发现这台 Mac 上已登录的编程与助手 CLI，在严格关闭工具权限的纯文本模式下安全调用；同时支持 DeepSeek、OpenRouter 与 Magpie，并可为伴读对话、双语翻译、章节切分、图文卡片与讲解视频分别指派不同模型。','Press ⌘, and Sip auto-detects locally authenticated AI CLIs in strict text-only mode (tools disabled), alongside DeepSeek, OpenRouter and Magpie. Route chat, translation, chapters, cards and explainer videos to different models effortlessly.')}</p>
            <a class="pillar-link" href="${link}#ai">${t('查看 AI 与模型路由详情','Explore AI & model routing')} ${icon('arrow_up_right')}</a>
          </div>
          <div class="agent-matrix" aria-label="${t('支持的本机 AI CLI 与模型接口','Supported local AI CLIs and model providers')}">
            <div class="agent-pills">
              ${cliAgents.map(name=>`<span class="agent-pill"><i></i>${esc(name)}</span>`).join('')}
            </div>
            <div class="route-list">
              <div><span>${t('原文伴读','Companion Chat')}</span><b>Claude Code / DeepSeek</b></div>
              <div><span>${t('双语对照翻译','Bilingual Translation')}</span><b>Gemini CLI / Qwen</b></div>
              <div><span>${t('图文卡片 & 讲解视频','Cards & Explainer Video')}</span><b>Codex / OpenRouter</b></div>
            </div>
          </div>
        </article>

        <article class="pillar">
          <span class="pillar-tag">${icon('network')} ${t('本地知识大脑 · 内置 MCP','Local Brain · Embedded MCP')}</span>
          <h3>${t('你的阅读库，就是 AI Agent 的私人记忆。','Your reading library becomes your AI Agent’s memory.')}</h3>
          <p>${t('内置本机 MCP Server（Streamable HTTP），让 Claude Code、Codex 或 Cursor 零延迟检索你读过的文章、播客字幕、电子书划线与 Obsidian 笔记；阅读时侧边还会自动浮现历史语境关联。','An embedded local MCP Server lets Claude Code, Codex or Cursor query your articles, podcast transcripts, book highlights and Obsidian notes with zero cloud lock-in — while Ambient Connections surface past notes as you read.')}</p>
          <div class="mcp-chip" aria-label="Local MCP endpoint">
            <code>http://127.0.0.1:41937/mcp</code>
            <span>5 MCP Tools · Local SQLite</span>
          </div>
          <a class="pillar-link" href="${link}#brain">${t('了解知识大脑与 MCP','Explore Local Brain & MCP')} ${icon('arrow_up_right')}</a>
        </article>

        <article class="pillar">
          <span class="pillar-tag">${icon('film')} ${t('纯客户端 AI 创作工坊','Pure-Client Output Studio')}</span>
          <h3>${t('不止读完，更帮你一键「讲出来」。','Go beyond reading — turn insights into videos & cards.')}</h3>
          <p>${t('文章或播客一键生成带 HTML/SVG 动态舞台、TTS 配音与双语字幕的高清讲解视频（macOS VideoToolbox 本地硬件编码 MP4）；另有 8 套 1080×1440 图文卡片、48 款金句海报与 A4 出版级 PDF。','Generate narrated bilingual MP4 explainer videos locally via HTML/SVG stage, TTS and macOS VideoToolbox hardware encoding — alongside 8-theme 1080×1440 knowledge cards, 48 quote posters and A4 PDFs.')}</p>
          <div class="studio-chips">
            <span>${t('AI 讲解视频 MP4','Explainer MP4')}</span>
            <span>${t('1080×1440 图文卡片','1080×1440 Cards')}</span>
            <span>${t(`${FACTS.posterStyles} 款金句海报`,`${FACTS.posterStyles} Quote Posters`)}</span>
            <span>${t('A4 出版级 PDF','A4 PDF Export')}</span>
          </div>
          <a class="pillar-link" href="${link}#cards">${t('了解创作工坊','Explore Output Studio')} ${icon('arrow_up_right')}</a>
        </article>
      </div>
    </section>

    <section class="wrap tour" id="modules">
      <div class="band-head">
        <p class="band-kicker">${t('ALL-IN-ONE MODULES','ALL-IN-ONE MODULES')}</p>
        <h2>${t('一张安静桌面里的全部能力。','Everything you need on one quiet desk.')}</h2>
      </div>
      <div class="topics">${modules.map(([id,symbol,title,desc])=>`
        <a href="${link}#${id}"><b>${icon(symbol)}</b>${icon('arrow_up_right')}<h3>${title}</h3><p>${desc}</p></a>`).join('')}</div>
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
      <div class="fan">${['forest','verse','ticket','vermilion'].map(id=>`<img width="162" height="216" decoding="async" alt="" src="${assetUrl('/img/'+id+'.jpg')}">`).join('')}</div>
      <h2>${t('让每一次阅读，都有回响。','Turn every good read into lasting craft.')}</h2>
      <p class="finale-sub">${t('免费下载 macOS / Windows 原生客户端，内置 6 本离线经典，不配 AI 也能立刻开始细品。','Free native macOS & Windows desktop app with 6 bundled offline classics — start reading immediately, with or without AI.')}</p>
      <div class="finale-actions">
        <a class="btn btn-ink" href="${download}">${apple}${t('下载 Sip','Get Sip')} v${RELEASE.version}</a>
        <a class="btn btn-outline" href="${link}">${t('查看完整功能','See all features')}</a>
        <a class="source" href="${LINKS.repo}">${icon('github')} GitHub</a>
      </div>
    </section>`;
}
