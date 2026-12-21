/**
 * [INPUT]: 客户端发布信息、截图地址和双语功能目录。
 * [OUTPUT]: renderHomeBody 生成首页、学习闭环、三大护城河、截图切换与功能索引。
 * [POS]: 构建期生成首屏、价值主张展示、截图切换和功能索引。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {COPY,FACTS,RELEASE,LINKS} from './content.mjs';
import {PLATFORM_ICONS} from './icons.mjs';

export function renderHomeBody(lang,{assetUrl,icon,routePath,esc}) {
  const zh=lang==='zh', t=(cn,en)=>zh?cn:en;
  const link=routePath(lang,'features'), download=routePath(lang,'download');

  const screens=[
    ['workspace','book_open',t('沉浸阅读','Reader'),t('三栏统一工作台：静默预热下两篇全文与首屏双语，按 J 0 毫秒秒开；全局 ⌥⇧S 随时后台剪藏任意网页与闪念。','Three-pane native workspace with Speculative Prefetch for 0ms article & bilingual switching, plus global ⌥⇧S silent clipping.')],
    ['for-you','compass',t('今日细品','Daily Briefing'),t('每天 3 篇精读 + 10 条速览，支持播客化语音早报与全局常驻播控条，切页不断播、听到感兴趣一点直达原文。','Daily 3+10 magazine briefing with natural podcast-style voice narration and a persistent mini player that keeps playing across views.')],
    ['ai-companion','message_circle',t('AI 伴读','Ask AI'),t('原文旁实时追问，[S1] 编号直跳原文并支持可编辑 AI 阅读记忆；免 API Key 直接复用本机 7 大 AI CLI。','Ask beside the text with traceable [S1] citations, editable AI memory, and 7 zero-key local AI CLIs.')],
    ['cards-progress','layers',t('知识卡片','Cards'),t('把长文或播客提炼成 1080×1440 竖版知识卡片，8 套编辑部模板与 4 款开源中文字体，逐页审阅后批量导出。','Distill articles and episodes into 1080×1440 visual cards across 8 editorial themes and 4 open-source CJK fonts.')]
  ];

  const loopSteps=[
    ['01','rss',t('全模态收拢','Capture Everything'),t('把 RSS、BestBlogs 公众号、X/微博/即刻/知乎/HN、YouTube/B站/TED/播客、EPUB/PDF 与 Obsidian 收进同一张桌面；任意应用按 ⌥⇧S 静默剪藏入库。','Unify RSS, WeChat, X/Weibo/Jike/Zhihu/HN, YouTube, Bilibili, TED, podcasts, EPUB/PDF and Obsidian — plus global ⌥⇧S silent clipping from any app.')],
    ['02','headphones',t('零等待双语精读','Study Deeply'),t('后台静默预热下两篇正文与双语，按 J 秒开；PDF 支持四视图双语与无损批注；视频播客点句回听，内置离线转写与跟读打分。','Speculative Prefetch warms upcoming articles & translations for 0ms switching; 4-view bilingual PDF, click-to-replay transcripts, local ASR and shadowing.')],
    ['03','network',t('记忆闪电与 MCP','Active Recall & MCP'),t('全部笔记与对话存于本机 SQLite；⌘K 秒搜全模态内容，阅读时顶栏浮现「记忆闪电」一键听旧播客原声或对照问 AI，并经 MCP 直连 AI Agent。','Everything stays in local SQLite. Search with ⌘K, resurface past podcast/book highlights via Active Recall with 1-click AI comparison, and query over local MCP.')],
    ['04','film',t('一键输出作品','Create & Share'),t('不止停留在「已读」——原地将洞见转化为 1080×1440 图文卡片、纯客户端 AI 讲解视频（MP4）、48 款金句海报或 A4 出版级 PDF。','Go beyond passive reading: turn insights into 1080×1440 visual cards, pure-client AI explainer MP4 videos, 48 quote posters or A4 PDFs.')]
  ];

  const cliAgents=['Claude Code','Codex','Antigravity','Gemini CLI','Qwen Code','Kimi Code','OpenCode'];

  const modules=[
    ['rss','rss',t('RSS、社交与全局剪藏','RSS, Social & Global Clipper'),t(`内置 ${FACTS.sources} 精选源与 BestBlogs 公众号；零等待预热下两篇正文与双语，全局 ⌥⇧S 随时后台静默剪藏网页、音视频与闪念。`,`${FACTS.sources} curated sources plus Speculative Prefetch for 0ms switching and a global ⌥⇧S silent clipper from any app.`)],
    ['media','headphones',t('YouTube、B站、TED 与播客','YouTube, Bilibili, TED & Podcasts'),t('原生登录导入 YouTube / B站订阅，内置 TED 演讲与本地音视频直拖转写；双语字幕点句回听，支持 Cohere Nano / Qwen3-ASR 离线转写与跟读。','Native YouTube & Bilibili import, TED Talks, podcasts and local audio/video transcription with click-to-replay bilingual transcripts and shadowing.')],
    ['ebooks','book_open',t('电子书架、PDF 双语与云同步','Books, Bilingual PDF & Sync'),t('内置 6 本离线经典，支持 PDF 四视图双语与无损批注导出、原地轻量词卡、微信读书逐书同步与 7 大数据域全站云同步。','Six bundled offline classics, 4-view bilingual PDF with lossless annotations, inline lookup, WeRead sync and 7-domain full-app cloud sync.')],
    ['ai','cpu',t('免 Key AI 伴读与记忆闪电','Zero-Key AI & Active Recall'),t('原文旁追问并支持 [S1] 溯源与可编辑 AI 记忆；自动发现本机 7 大 AI CLI，阅读时浮现跨模态「记忆闪电」一键对照追问。','Ask beside the text with traceable [S1] citations, editable AI memory, 7 zero-key local CLIs, and Active Recall cross-modal comparisons.')],
    ['cards','film',t('AI 讲解视频、卡片与海报','Explainer Videos, Cards & Posters'),t(`纯客户端生成配音双语讲解 MP4；一键制作 ${FACTS.cardThemes} 套风格知识卡片、${FACTS.posterStyles} 款金句海报与 A4 出版级 PDF。`,`Pure-client narrated bilingual MP4 explainer videos, ${FACTS.cardThemes}-theme 1080×1440 knowledge cards, ${FACTS.posterStyles} quote posters and A4 PDFs.`)],
    ['foryou','compass',t('今日早报、推荐与随机漫步','Daily Briefing & Random Walk'),t('每日 3+10 杂志简报支持播客化语音早报与常驻迷你播控条；纯本地为你推荐、随机漫步与离线 30 秒初见体验。','Daily 3+10 magazine briefing with persistent podcast-style voice playback, on-device recommendations, Random Walk and offline First-Touch tour.')]
  ];

  const craftFacts=[
    ['Rust + Native Shell',t('原生 macOS 架构','Native macOS Craft'),t('启动轻快、滚屏顺滑，告别 Electron 内存臃肿','Fast startup and crisp native rendering — no Electron bloat')],
    ['SQLite WAL + FTS5',t('本地优先，断网可用','Local-First & Offline'),t('笔记、划线、词库与偏好全部留在你的 Mac 上','Notes, highlights, vocab and tastes stay on your Mac')],
    [RELEASE.linuxSha ? 'Mac · Windows · Linux' : 'macOS & Windows',t('桌面客户端','Desktop apps'),t('macOS（Apple Silicon / Intel）已通过 Apple 公证并支持增量热更，同步提供 Windows x64 与 Linux x64 安装包','Notarized macOS (Apple Silicon & Intel) with delta OTA, plus Windows x64 and Linux x64 builds')],
    [t('AGPL-3.0 · 免费使用','AGPL-3.0 · Free'),t('开源透明，社区共建','Open Source & Free'),t('客户端免费下载，不绑订阅，AI 额度完全由你掌控','Free to download, no lock-in, full control over AI spend')]
  ];

  return `
    <section class="sky">
      <div class="wrap opening">
        <div class="intro">
          <a class="edition" href="${RELEASE.releaseUrl}"><i></i>Sip ${RELEASE.tag}<span>${t('更新记录','What’s new')}</span> ↗</a>
          <h1>${t('全网信息，','Read, listen,')}<br>${t('<em>一处细品。</em>','<em>keep what lasts.</em>')}</h1>
          <p>${t('把文章、社交动态、YouTube / B站、播客与电子书收进同一张安静的桌面。<br>免 API Key 接入本机 AI 伴读，一键生成图文卡片与讲解视频，沉淀为你的本地知识大脑。','One desktop app for RSS, social feeds, YouTube, Bilibili, podcasts, books and Markdown. Study with zero-key local AI agents, craft cards and explainer videos, and query your library via MCP.')}</p>
          <div class="actions">
            <a class="btn btn-ink" href="${RELEASE.dmgVersionedUrl}" data-hero-dl data-track-click="download-dmg-hero"><span class="hero-dl-icon" data-hero-dl-icon>${PLATFORM_ICONS.apple}</span><span data-hero-dl-label>${t('免费下载 Mac 版','Download for Mac')}</span></a>
            <a class="btn btn-outline" href="#evidence">${t('探索核心能力','Explore Sip')}<span>↓</span></a>
          </div>
          <div class="platform-strip" role="group" aria-label="${t('全部平台直接下载','Direct downloads for all platforms')}">
            <a class="platform-pill is-active" href="${RELEASE.dmgVersionedUrl}" data-platform="macos-arm64" data-hero-label="${t('免费下载 Mac 版','Download for Mac')}" data-hero-track="download-dmg-hero" data-track-click="download-dmg-pill">${PLATFORM_ICONS.apple}<span>Apple Silicon</span></a>
            <a class="platform-pill" href="${RELEASE.intelUrl}" data-platform="macos-intel" data-hero-label="${t('免费下载 Intel Mac 版','Download for Intel Mac')}" data-hero-track="download-intel-hero" data-track-click="download-intel-pill">${PLATFORM_ICONS.apple}<span>Intel Mac</span></a>
            <a class="platform-pill" href="${RELEASE.winUrl}" data-platform="windows" data-hero-label="${t('免费下载 Windows 版','Download for Windows')}" data-hero-track="download-win-hero" data-track-click="download-win-pill">${PLATFORM_ICONS.windows}<span>Windows x64</span></a>
            ${RELEASE.linuxSha ? `<a class="platform-pill" href="${RELEASE.linuxUrl}" data-platform="linux" data-hero-label="${t('免费下载 Linux 版','Download for Linux')}" data-hero-track="download-linux-hero" data-track-click="download-linux-pill">${PLATFORM_ICONS.linux}<span>Linux x64</span></a>` : ''}
          </div>
          <div class="hero-brew-row copy-scope">
            <div class="hero-brew-bar">
              ${icon('terminal')}
              <code id="hero-brew-cmd">${esc(RELEASE.brew)}</code>
              <button type="button" class="hero-copy-btn" data-copy-target="hero-brew-cmd" data-copy-idle="${t('复制','Copy')}" data-copied-label="${t('已复制','Copied')}" data-copy-busy="${t('复制中…','Copying…')}" data-copy-ok="${t('已复制 Homebrew 命令。','Homebrew command copied.')}" data-copy-fail="${t('复制失败，请手动选中命令复制。','Copy failed. Please select and copy the command.')}" data-track="copy-homebrew-hero">${icon('copy')}<span data-copy-label>${t('复制','Copy')}</span></button>
            </div>
            <a class="hero-all-link" href="${download}">${t('全部下载与校验 →','All downloads & SHA-256 →')}</a>
          </div>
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
      <p class="finale-sub">${t('免费下载桌面客户端，内置 6 本离线经典，不配 AI 也能立刻开始细品。','Free desktop app with 6 bundled offline classics — start reading immediately, with or without AI.')}</p>
      <div class="finale-actions">
        <a class="btn btn-ink" href="${download}">${icon('download')}<span>${t('下载 Sip','Get Sip')} v${RELEASE.version}</span></a>
        <a class="btn btn-outline" href="${link}">${t('查看完整功能','See all features')}</a>
        <a class="source" href="${LINKS.repo}">${icon('github')} GitHub</a>
      </div>
      <div class="finale-platforms" aria-label="${t('直达各平台安装包','Direct links by platform')}">
        <a href="${RELEASE.dmgVersionedUrl}" data-track-click="download-dmg-finale">${PLATFORM_ICONS.apple}<span>Apple Silicon</span></a>
        <a href="${RELEASE.intelUrl}" data-track-click="download-intel-finale">${PLATFORM_ICONS.apple}<span>Intel Mac</span></a>
        <a href="${RELEASE.winUrl}" data-track-click="download-win-finale">${PLATFORM_ICONS.windows}<span>Windows x64</span></a>
        ${RELEASE.linuxSha ? `<a href="${RELEASE.linuxUrl}" data-track-click="download-linux-finale">${PLATFORM_ICONS.linux}<span>Linux x64</span></a>` : ''}
        <a href="${download}#homebrew">Homebrew</a>
      </div>
    </section>`;
}
