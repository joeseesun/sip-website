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
    ['daily-briefing','sun',t('今日简报','Daily Briefing'),t('每天 3 篇必精读 + 10 条事件聚类速览与旧知回温；支持往期合订本、一键「听早报」播客口播（跨页常驻播控条）与一键视频早报。','Daily 3+10 magazine briefing with past-issue archive, podcast-style spoken narration in a persistent mini player, and one-click Daily Briefing video.')],
    ['media-studio','audio_lines',t('播客精听 & 转写','Podcasts & ASR'),t('像读书一样读播客与视频：Apple 芯片上 SenseVoice / Paraformer 离线 2 小时约 1–3 分钟转完，支持多核并行切片、画面内可点词双语字幕与跟读打分。','Read podcasts & videos like books: SenseVoice / Paraformer transcribes 2 hours offline in ~1–3 min on Apple silicon, with parallel chunking, click-a-word bilingual overlays, and shadowing.')],
    ['hero-workspace','message_circle',t('AI 伴读 & 导图','AI & Mind Maps'),t('三栏双语精读工作台：静默预热按 J 秒开，免 Key 复用本机 23 款 AI CLI，回答带 [S1] 原文溯源并内嵌可缩放思维导图、SVG 与交互图解 Artifact。','Three-pane bilingual reader with 0ms prefetch, 23 zero-key local AI CLIs, traceable [S1] citations, and zoomable inline mind-map, SVG and HTML artifacts.')],
    ['ai-cards','layers',t('卡片 & 讲解视频','Cards & Videos'),t('一键提炼 5 比例小红书风知识卡片（支持全屏灯箱与批量导出 PNG），或用 8 种动画拍法 + 6 套大师色板在本地硬编 1080p AI 讲解视频。','Distill reads into 5-ratio knowledge card decks or render pure-client 1080p AI explainer MP4 videos across 8 animation styles and 6 master palettes.')],
    ['ebook-reader','book_open',t('双语电子书','Bilingual Books'),t('Built-in 6 本离线经典，EPUB/TXT 整章内联双语与原地词卡，PDF「原文 · 对照 · 重排 · 译文」四视图与无损批注导出，打通微信读书与 Kindle。'.replace('Built-in ','内置 '), 'Six bundled offline classics, inline EPUB bilingual mode, 4-view bilingual PDF with lossless annotations, plus WeRead, Calibre and Kindle wireless sync.')],
    ['learning-stats','bar_chart',t('统计 & 词光','Stats & Vocab'),t('跨模态学习统计（「知识食谱」多模态配比与 24 小时学习生物钟），联动词光 512px 插画词典、英美真人发音、FSRS 闪卡与 46 项 MCP 工具。','Cross-modal Knowledge Diet analytics and 24-hour study clock, paired with Word Atlas 512px illustrated dictionary, FSRS flashcards, and 46 MCP tools.')]
  ];

  const loopSteps=[
    ['01','rss',t('全模态收拢','Capture Everything'),t('把 RSS、BestBlogs 公众号、X/微博/即刻/知乎/HN、YouTube/B站/TED/播客、EPUB/PDF 与 Obsidian 收进同一张桌面；任意应用按 ⌥⇧S 静默剪藏入库。','Unify RSS, WeChat, X/Weibo/Jike/Zhihu/HN, YouTube, Bilibili, TED, podcasts, EPUB/PDF and Obsidian — plus global ⌥⇧S silent clipping from any app.')],
    ['02','headphones',t('零等待双语精读','Study Deeply'),t('后台静默预热下两篇正文与双语，按 J 秒开；PDF 支持四视图双语与无损批注；视频播客点句回听，内置离线转写与跟读打分。','Speculative Prefetch warms upcoming articles & translations for 0ms switching; 4-view bilingual PDF, click-to-replay transcripts, local ASR and shadowing.')],
    ['03','network',t('记忆闪电与 MCP','Active Recall & MCP'),t('全部笔记与对话存于本机 SQLite；⌘K 秒搜全模态内容，阅读时顶栏浮现「记忆闪电」一键听旧播客原声或对照问 AI，并经 MCP 直连 AI Agent。','Everything stays in local SQLite. Search with ⌘K, resurface past podcast/book highlights via Active Recall with 1-click AI comparison, and query over local MCP.')],
    ['04','film',t('一键输出作品','Create & Share'),t('不止停留在「已读」——原地将洞见转化为 1080×1440 图文卡片、纯客户端 AI 讲解视频（MP4）、48 款金句海报或 A4 出版级 PDF。','Go beyond passive reading: turn insights into 1080×1440 visual cards, pure-client AI explainer MP4 videos, 48 quote posters or A4 PDFs.')]
  ];

  const cliAgents=['Claude Code','Codex','Antigravity','Gemini CLI','Qwen Code','Kimi Code','OpenCode',t('+16 更多 CLI','+16 more')];

  const videoPalettes=[
    ['#F5F0E6','#D94E2A',t('暖纸编辑部','Warm Editorial')],
    ['#0B1026','#38BDF8',t('深海星图','Deep Indigo')],
    ['#ECEAE4','#E03A2B',t('瑞士冷峻','Swiss Kinetic')],
    ['#111216','#E98B3A',t('暗室胶片','Noir Cinema')],
    ['#F2EFE7','#2A7B6F',t('东方青绿','Ink Jade')],
    ['#0C1117','#F0883E',t('极客终端','Precision Tech')]
  ];

  const modules=[
    ['rss','rss',t('RSS、社交与全局剪藏','RSS, Social & Global Clipper'),t(`内置 ${FACTS.sources} 精选源与 BestBlogs 公众号；零等待预热下两篇正文与双语，全局 ⌥⇧S 随时后台静默剪藏网页、音视频与闪念。`,`${FACTS.sources} curated sources plus Speculative Prefetch for 0ms switching and a global ⌥⇧S silent clipper from any app.`)],
    ['media','headphones',t('YouTube、B站、TED 与极速转写','YouTube, Bilibili, TED & Fast ASR'),t('原生订阅与本地音视频直拖；SenseVoice / Paraformer 离线 2 小时约 1–3 分钟转完，支持双语点句回听与跟读打分。','Native YouTube & Bilibili import, TED Talks and drag-and-drop audio/video; SenseVoice / Paraformer transcribes 2 hours offline in ~1–3 min with click-to-replay subtitles.')],
    ['ebooks','book_open',t('电子书架、PDF 双语与云同步','Books, Bilingual PDF & Sync'),t('内置 6 本离线经典，支持 PDF 四视图双语与无损批注导出、原地轻量词卡、微信读书逐书同步与 7 大数据域全站云同步。','Six bundled offline classics, 4-view bilingual PDF with lossless annotations, inline lookup, WeRead sync and 7-domain full-app cloud sync.')],
    ['ai','cpu',t(`免 Key ${FACTS.localAgents} 款 AI CLI 与记忆闪电`,`Zero-Key ${FACTS.localAgents} AI CLIs & Active Recall`),t(`原文旁追问并支持 [S1] 溯源与内嵌思维导图；自动发现本机 ${FACTS.localAgents} 款 AI CLI，阅读时浮现跨模态「记忆闪电」一键对照追问。`,`Ask beside the text with [S1] citations and inline mind maps, ${FACTS.localAgents} zero-key local CLIs, and Active Recall cross-modal comparisons.`)],
    ['cards','film',t('1080p 讲解视频、卡片与海报','1080p Videos, Cards & Posters'),t(`8 种动画拍法 + 6 套色板本地硬编 1080p MP4；一键制作 ${FACTS.cardThemes} 套 5 比例知识卡片、${FACTS.posterStyles} 款 Joka 金句海报与 A4 PDF。`,`Pure-client 1080p MP4 explainer videos (8 styles, 6 palettes), ${FACTS.cardThemes}-theme 5-ratio cards, ${FACTS.posterStyles} Joka quote posters and A4 PDFs.`)],
    ['foryou','compass',t('每日 3+10 简报、早报与漫步','Daily 3+10 Briefing & Walk'),t('每日 3 篇必精读 + 10 条速览，支持一键播客口播早报与视频早报；纯本地为你推荐、随机漫步与离线初见体验。','Daily 3+10 magazine briefing with one-click audio & video morning editions, on-device recommendations, Random Walk and offline First-Touch tour.')]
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
            <div><img src="${assetUrl('/img/'+id+'.webp')}" width="2400" height="1543" alt="${label}" ${i?'loading="lazy"':''}></div>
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
        <h2>${t('六项真正拉开差距的硬核能力。','Six superpowers you won’t find in ordinary readers.')}</h2>
        <p>${t('不只是换个壳的阅读器——从极速离线转写、一键 1080p 讲解视频到每日播客/视频早报与 46 项 MCP 工具，每一项都打磨到日常可用。','Not another wrapped reader — from blazing offline transcription and 1080p explainer videos to daily audio/video briefings and 46 MCP tools.')}</p>
      </div>
      <div class="pillars-grid">
        <article class="pillar pillar-highlight">
          <div>
            <span class="pillar-tag">${icon('audio_lines')} ${t('极速本地离线音频转写','Blazing Local Offline ASR')}</span>
            <h3>${t('2 小时播客，本地离线 1–3 分钟转完。','2-hour podcasts transcribed offline in 1–3 minutes.')}</h3>
            <p>${t('Apple Silicon 上使用 SenseVoice / Paraformer 极速模型仅需 1–3 分钟即可完成 2 小时音视频转写并自带标点；追求更高专名精度可选 Qwen3-ASR 0.6B（Q4/Q8）与 Cohere Nano，支持多核并行切片、AI 自动校对与断点续传，热门节目还可直取 SubCast 社区双语字幕秒开。','On Apple silicon, SenseVoice / Paraformer transcribes 2 hours of audio in ~1–3 minutes with punctuation. Switch to Qwen3-ASR 0.6B (Q4/Q8) or Cohere Nano for higher accuracy — with multi-worker parallel chunking, AI proofreading, pause/resume, and instant SubCast community transcripts.')}</p>
          </div>
          <div class="metric-chips">
            <span class="metric-chip-strong">${t('2h ≈ 1–3 分钟 (SenseVoice)','2h ≈ 1–3 min (SenseVoice)')}</span>
            <span>${t('多核并行切片','Parallel chunking')}</span>
            <span>Qwen3 / Cohere / Whisper</span>
            <span>${t('AI 校对 · 断点续传','AI proofread · Resume')}</span>
          </div>
          <a class="pillar-link" href="${link}#media">${t('查看播客精听与转写详情','Explore podcasts & fast ASR')} ${icon('arrow_up_right')}</a>
        </article>

        <article class="pillar pillar-highlight">
          <div>
            <span class="pillar-tag">${icon('film')} ${t('一键生成 1080p AI 讲解视频','One-Click 1080p Explainer Videos')}</span>
            <h3>${t('文章、播客、书与日报，一键拍成讲解片。','Turn any read, podcast, book, or briefing into video.')}</h3>
            <p>${t('自由导演分镜配合 8 种原创动画拍法与 6 套大师色板，自动完成配音、双语字幕对齐与 4 套 BGM Ducking 混音；换风格重绘还能保留原配音与事实，经 macOS VideoToolbox 本地硬编输出 1080p MP4 与发布素材包。','Free-director storyboarding across 8 original animation styles and 6 master palettes with TTS, aligned bilingual captions, and 4 ducked BGM tracks. Restyle while preserving narration & facts — encoded locally via VideoToolbox to 1080p MP4.')}</p>
          </div>
          <div>
            <div class="palette-dots" aria-label="${t('6 套大师色板','6 master palettes')}">
              ${videoPalettes.map(([bg,acc,name])=>`<span class="palette-dot"><i style="background:${bg};box-shadow:inset 0 0 0 4px ${acc}"></i><em>${esc(name)}</em></span>`).join('')}
            </div>
            <div class="studio-chips">
              <span>${t(`${FACTS.videoStyles} 种动画拍法`,`${FACTS.videoStyles} animation styles`)}</span>
              <span>${t('换风格保留配音','Keep narration on restyle')}</span>
              <span>${t('本地 1080p 硬编','Local 1080p VideoToolbox')}</span>
            </div>
          </div>
          <a class="pillar-link" href="${link}#cards">${t('了解 AI 讲解视频与创作工坊','Explore video & card studio')} ${icon('arrow_up_right')}</a>
        </article>

        <article class="pillar">
          <div>
            <span class="pillar-tag">${icon('sun')} ${t('今日细品 · 每日简报','Daily 3+10 Briefing')}</span>
            <h3>${t('每天 3 篇必精读 + 10 条速览，能看、能听、能看视频。','Daily 3+10 briefing — read, listen, or watch.')}</h3>
            <p>${t('告别几百个未读红点。按本地阅读画像每日编排头版精读、事件聚类速览与旧知回温，支持往期合订本；点「听早报」一键合成自然口播节目与跨页常驻播控条，还能一键制片生成当日视频早报。','Trade unread guilt for a curated morning edition with clustered flashes, past-issue archive, podcast-style spoken narration in a persistent mini player, and one-click Daily Briefing video.')}</p>
          </div>
          <div class="studio-chips">
            <span>${t('3 篇必精读 + 10 条速览','3 must-reads + 10 flashes')}</span>
            <span>${t('一键播客口播早报','Audio morning briefing')}</span>
            <span>${t('一键视频早报','Video morning briefing')}</span>
            <span>${t('往期合订本','Issue archive')}</span>
          </div>
          <a class="pillar-link" href="${link}#foryou">${t('了解今日细品与早报','Explore Daily Briefing')} ${icon('arrow_up_right')}</a>
        </article>

        <article class="pillar">
          <div>
            <span class="pillar-tag">${icon('cpu')} ${t(`免 Key · ${FACTS.localAgents} 款本机 AI CLI`,`Zero-Key · ${FACTS.localAgents} Local AI CLIs`)}</span>
            <h3>${t(`复用本机 ${FACTS.localAgents} 款 AI CLI，对话内嵌思维导图。`,`Reuse ${FACTS.localAgents} local AI CLIs — with inline mind maps.`)}</h3>
            <p>${t('自动发现电脑上已登录的编程与助手 CLI，在关闭工具权限的纯文本模式下安全调用，零额外 API 费；支持 9 大场景独立模型路由、[S1] 原文溯源，并直接生成可缩放的离线思维导图、SVG 与 HTML 交互图解。','Auto-detects locally authenticated CLIs in safe text-only mode with zero extra API keys. Route 9 tasks independently with [S1] citations and inline zoomable mind-map, SVG, and HTML diagram artifacts.')}</p>
          </div>
          <div class="agent-pills">
            ${cliAgents.map(name=>`<span class="agent-pill"><i></i>${esc(name)}</span>`).join('')}
          </div>
          <a class="pillar-link" href="${link}#ai">${t('查看 AI 与交互图解详情','Explore AI & model routing')} ${icon('arrow_up_right')}</a>
        </article>

        <article class="pillar">
          <div>
            <span class="pillar-tag">${icon('network')} ${t(`原生 CLI · ${FACTS.mcpTools} 项 MCP 工具`,`Native CLI · ${FACTS.mcpTools} MCP Tools`)}</span>
            <h3>${t('你的个人阅读库，也是 AI Agent 的超级记忆。','Your reading library, built for AI Agents & terminals.')}</h3>
            <p>${t(`内置本机 MCP Server 开放 ${FACTS.mcpTools} 项全渠道工具（文章、播客、电子书、划线、生词、导出全打通），随附独立原生 \`sip\` CLI 支持 \`sip do\` 自然语言极速路由与管道编排；配合 7 大数据域 iCloud / WebDAV 云同步。`,`Embedded local MCP Server exposes ${FACTS.mcpTools} omnichannel tools alongside the standalone native \`sip\` CLI (\`sip do\` natural-language routing & piping) and 7-domain iCloud / WebDAV cloud sync.`)}</p>
          </div>
          <div class="mcp-chip" aria-label="Local CLI and MCP endpoint">
            <code>$ sip do "${t('总结今天关于 AI Agent 的必读','summarize today’s AI Agent must-reads')}"</code>
            <span>http://127.0.0.1:41937/mcp · ${FACTS.mcpTools} MCP Tools</span>
          </div>
          <a class="pillar-link" href="${link}#brain">${t('了解原生 CLI 与 MCP','Explore CLI & MCP')} ${icon('arrow_up_right')}</a>
        </article>

        <article class="pillar">
          <div>
            <span class="pillar-tag">${icon('feather')} ${t('词光 · 生物钟 · 海报工坊','Word Atlas · Clock · Posters')}</span>
            <h3>${t('把英语精进、时间账本与分享表达变成日常。','Word Atlas, study clock & 48 studio quote posters.')}</h3>
            <p>${t(`亚毫秒离线词典联动词光 512px 插画、英美真人发音与 FSRS 闪卡；自动生成「知识食谱」多模态配比与 24 小时学习生物钟；5 种比例小红书风知识卡片与 ${FACTS.posterStyles} 款 Joka 金句海报一键导出高清 PNG。`,`Sub-millisecond offline dictionary with Word Atlas 512px illustrations, real pronunciation, and FSRS flashcards — plus Knowledge Diet analytics, 24-hour study clock, 5-ratio cards, and ${FACTS.posterStyles} Joka posters.`)}</p>
          </div>
          <div class="studio-chips">
            <span>${t('512px 词光插画 + FSRS','512px Word Atlas + FSRS')}</span>
            <span>${t('知识食谱 & 24h 生物钟','Knowledge Diet & clock')}</span>
            <span>${t('5 比例小红书卡片','5-ratio card decks')}</span>
            <span>${t(`${FACTS.posterStyles} 款高清海报`,`${FACTS.posterStyles} HD posters`)}</span>
          </div>
          <a class="pillar-link" href="${link}#brain">${t('了解词光、统计与海报','Explore study & poster tools')} ${icon('arrow_up_right')}</a>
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
      <div class="fan">${[
        ['poster-forest','墨绿书房 · 道德经金句海报','Dark forest studio quote poster'],
        ['poster-verse','山水竖笺 · 竖排金句海报','Vertical ink landscape quote poster'],
        ['poster-ticket','文艺票根 · 播客双语金句海报','Bilingual podcast ticket quote poster'],
        ['poster-vermilion','朱砂漆红 · 读书摘录金句海报','Vermilion reading quote poster']
      ].map(([id,altZh,altEn])=>`<img width="900" height="1200" decoding="async" loading="lazy" alt="${t(altZh,altEn)}" src="${assetUrl('/img/'+id+'.webp')}">`).join('')}</div>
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
