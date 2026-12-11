// Bilingual content & release facts for Sip (细品) — sip.qiaomu.ai
export const ORIGIN = 'https://sip.qiaomu.ai';

export const RELEASE = {
  version: '0.1.0',
  build: 2,
  date: '2026-12-11',
  dmgFilename: 'Sip-0.1.0-macos-arm64.dmg',
  dmgLatestUrl: 'https://github.com/joeseesun/sip/releases/latest/download/Sip-macos-arm64.dmg',
  dmgVersionedUrl: 'https://github.com/joeseesun/sip/releases/download/v0.1.0/Sip-0.1.0-macos-arm64.dmg',
  dmgSha256: '09490132c5416d27095416f371b94f91830bcab2cfd8b748cbf5ebd0f5e50cb2',
  dmgSize: '50.2 MB',
  tarSha256: '660d4d1a2c4fb027c2550339b83d4dd43e338b93ba03c6f0ebd28d99aca71d2e',
  releaseUrl: 'https://github.com/joeseesun/sip/releases/tag/v0.1.0',
  releasesUrl: 'https://github.com/joeseesun/sip/releases',
  minMacOS: 'macOS 14+ (Apple Silicon)',
};

export const LINKS = {
  repo: 'https://github.com/joeseesun/sip',
  websiteRepo: 'https://github.com/joeseesun/sip-website',
  releases: RELEASE.releasesUrl,
  issues: 'https://github.com/joeseesun/sip/issues',
  llms: `${ORIGIN}/llms.txt`,
  tuijian: 'https://tuijian.qiaomu.ai/',
  subcast: 'https://subcast.qiaomu.ai/',
  rockshot: 'https://rockshot.qiaomu.ai/',
  blog: 'https://blog.qiaomu.ai/',
  x: 'https://x.com/vista8',
  github: 'https://github.com/joeseesun',
};

export const COPY = {
  zh: {
    lang: 'zh-CN',
    brand: 'Sip',
    brandZh: '细品',
    otherLangLabel: 'EN',
    nav: [
      ['功能', 'features'],
      ['下载', 'download'],
      ['常见问题', 'faq'],
    ],
    actions: {
      reward: '打赏',
      follow: '关注',
      download: '下载 macOS 版',
      github: 'GitHub',
      menu: '打开导航菜单',
      close: '关闭',
    },
    modals: {
      rewardTitle: '请乔木喝杯咖啡',
      rewardText: 'Sip（细品）免费提供给所有认真学习的读者。如果它帮你省下了时间、读完了一本好书，欢迎微信扫码支持持续开发。',
      rewardCaption: '微信赞赏码',
      followTitle: '关注向阳乔木',
      followText: '获取 Sip 新版本动态、AI 信息学习工作流与独立产品实测。',
      followWechatName: '向阳乔木推荐看',
      followWechatDesc: '微信扫一扫关注公众号',
      followLinks: [
        ['GitHub @joeseesun', LINKS.github],
        ['X @vista8', LINKS.x],
        ['个人博客', LINKS.blog],
        ['乔木推荐导航', LINKS.tuijian],
      ],
    },
    home: {
      title: 'Sip 细品 — 原生 macOS AI 信息学习客户端（RSS · 视频播客 · 电子书 · AI 伴读）',
      description: 'Sip（细品）是专为 macOS Apple Silicon 打造的原生 AI 信息学习工作台：整合 1,342+ RSS 精选、YouTube 与播客双语精读、离线 EPUB/PDF 书架、本机 AI Agent 流式伴读与小红书知识卡片。',
      eyebrow: 'MACOS APPLE SILICON · V0.1.0 · NATIVE WORKSPACE',
      h1Line1: '少刷信息流，',
      h1Line2: '把好内容细品成知识。',
      lead: '将 RSS 订阅、视频与播客双语精读、离线电子书架、流式 AI 伴读与小红书图文卡片收进同一个原生 macOS 桌面应用。安静、快速、数据留在你自己的电脑里。',
      primaryCta: `下载 Sip v${RELEASE.version}`,
      secondaryCta: '查看全部功能',
      metaRow: [
        ['平台', 'macOS 14+ (Apple Silicon)'],
        ['版本', `v${RELEASE.version} · ${RELEASE.dmgSize}`],
        ['签名状态', 'Ad-hoc 签名预览版'],
        ['数据归属', '纯本地 SQLite · 零云端追踪'],
      ],
      heroCaption: '三栏极简桌面阅读工作台：左侧自由折叠与文件夹分组，中间即时双语列表，右侧无干扰全文与流式 AI 助手。',
      stats: [
        ['1,342+', '内置精选信息源与博客'],
        ['7 款', '本机免 Key AI Agent 直连'],
        ['8 套', '编辑级小红书图文卡片模板'],
        ['0 条', '个人阅读偏好上传云端'],
      ],
      pillarsEyebrow: '01 — 核心能力矩阵',
      pillarsTitle: '阅读、视听、藏书、提炼，一次收口。',
      pillarsLead: '不再在 RSS 阅读器、播客软件、电子书工具与聊天窗口之间反复切屏。每一个环节都按高频学习的肌肉记忆打磨。',
      pillars: [
        {
          index: '01',
          icon: 'rss',
          title: 'RSS 与全网精选',
          text: '内置乔木精选、微信公众号、SubStack、36氪、Product Hunt 等 1,342+ 高质信源。支持 OPML 导入导出、自定义文件夹与拖拽分组、全文净化与英文标题自动双语翻译。',
        },
        {
          index: '02',
          icon: 'headphones',
          title: '视频与播客双语精读',
          text: '订阅 YouTube、Apple Podcasts 与小宇宙，无缝互通 SubCast 双语字幕与社区共享。点字幕秒跳进度，边看边生成流式精读与导读笔记。',
        },
        {
          index: '03',
          icon: 'book_open',
          title: '离线原生电子书架',
          text: '离线内置 Foliate.js 与 PDF.js 双引擎，支持 EPUB、PDF、Markdown、TXT、AZW3。划线即生成摘录与问 AI 浮条，支持词典查询、Anki 制卡与书库搜索。',
        },
        {
          index: '04',
          icon: 'cpu',
          title: '本机 AI Agent 与全模型',
          text: '免 API Key 自动发现并复用本机已登录的 Claude Code、Codex、Antigravity、Gemini CLI、Qwen Code、Kimi Code、OpenCode；也支持 DeepSeek 与 OpenRouter 远程拉取搜索全量模型。',
        },
        {
          index: '05',
          icon: 'layers',
          title: '小红书知识卡片工坊',
          text: '将长文、播客或书籍提炼为多张 1080×1440 图文卡片。8 套编辑级主题搭配霞鹜文楷、思源宋体、思源黑体、得意黑 4 款开源中文字体，支持全屏 Lightbox 浏览与批量导出。',
        },
        {
          index: '06',
          icon: 'compass',
          title: '纯本地隐私推荐',
          text: '基于本地 SQLite 阅读信号与三池轮换机制的「为你推荐」，所有偏好计算都在你的 Mac 上完成。点击「换一批」持续探索订阅内、全网精选与好书。',
        },
      ],
      showcaseEyebrow: '02 — 真实桌面界面',
      showcaseTitle: '每一帧都是正在运行的原生界面。',
      showcaseLead: '基于 Rust 原生内核与极简排印美学构建，支持可调字体行高、全键盘快捷键与按需开启的 AI 自动加工。',
      showcases: [
        {
          id: 'companion',
          index: 'A',
          tab: '流式 AI 伴读',
          title: '划线即问，流式深读不打断心流',
          desc: '右侧栏实时流式输出 AI 对话、精读与导读，支持随时切换本机 Agent 或云端模型；所有对话与提炼结果自动本地持久化，下次打开秒现。',
          img: '/img/ai-companion.webp',
          alt: 'Sip 细品分栏阅读与流式 AI 深度解读界面',
          w: 956,
          h: 974,
        },
        {
          id: 'agents',
          index: 'B',
          tab: '本机 AI Agent',
          title: '免配 API Key，直接复用你已有的 AI 订阅',
          desc: '自动检测本机已登录的 7 款主流 CLI Agent（Claude Code、Codex、Antigravity CLI、Gemini CLI、Qwen Code、Kimi Code、OpenCode），工具权限全程关闭，安全纯文本推理。',
          img: '/img/local-agents.webp',
          alt: 'Sip 细品自动识别 7 款本机 AI Agent 设置界面',
          w: 940,
          h: 548,
        },
        {
          id: 'cards',
          index: 'C',
          tab: '图文卡片工坊',
          title: '把长文与播客一键编排成出版级知识卡片',
          desc: '内置 8 套瑞士与杂志感卡片模板及 4 款开源中文字体，首次生成自动本地缓存并可选匿名共享至社区，同频读者秒开免等待。',
          img: '/img/cards-progress.webp',
          alt: 'Sip 细品小红书图文卡片精编进度与社区共享界面',
          w: 682,
          h: 774,
          extraImg: '/img/card-themes.webp',
          extraAlt: '8 套内置卡片主题与 4 款开源中文字体选择器',
          extraW: 876,
          extraH: 262,
        },
        {
          id: 'foryou',
          index: 'D',
          tab: '纯本地为你推荐',
          title: '越读越懂你，但偏好从不离开这台 Mac',
          desc: '融合个人订阅、1,360+ 全网精选博客与精选好书三大内容池，支持按文章、视听、电子书筛选，毫秒级本地重排与无限「换一批」。',
          img: '/img/for-you.webp',
          alt: 'Sip 细品纯本地隐私算法为你推荐页面',
          w: 952,
          h: 642,
        },
      ],
      quoteText: '信息时代缺的从来不是订阅源，而是一张能让你沉下心来把一篇好文章、一集好播客、一本好书真正读透的安静书桌。',
      quoteAuthor: '— Sip (细品) 设计理念',
      agentEyebrow: '03 — 交给 AI 代理',
      agentTitle: '直接交给你的 AI Agent 安装并配置 Sip',
      agentLead: '把下面这段提示词复制给 Claude Code、Codex、Antigravity 或任何具备终端能力的代理，它会自动校验 SHA-256 并完成安装，不需要 sudo，也不会关闭系统安全机制。',
      agentCopy: '复制给 Agent',
      agentCopied: '已复制提示词',
      agentLlmsLabel: '查看机器可读说明 /llms.txt',
      agentPrompt: `请帮我安装并配置 macOS 桌面应用 Sip（细品）：
1. 先阅读 ${LINKS.llms} 获取官方最新版本、安装步骤与说明。
2. 从 ${RELEASE.dmgLatestUrl} 下载 macOS Apple Silicon 安装镜像到 ~/Downloads/Sip-macos-arm64.dmg。
3. 使用 shasum -a 256 校验镜像哈希，确认与官方发布页一致（v${RELEASE.version} 期望值：${RELEASE.dmgSha256}），不一致请立刻停止并告诉我。
4. 使用 hdiutil attach -nobrowse -readonly 挂载镜像，将 Sip.app 复制到 /Applications/Sip.app，再卸载镜像（全程不要使用 sudo，不要执行 xattr -cr 或关闭 Gatekeeper）。
5. 完成后告诉我安装位置，并提醒我：首次打开若出现 Ad-hoc 签名提示需右键 Sip.app 选择「打开」；启动后按 ⌘, 进入设置选择本机 AI Agent（免 API Key）或填入 DeepSeek / OpenRouter API Key。`,
      closingTitle: '现在就开始细品你的第一篇内容。',
      closingText: '原生 macOS Apple Silicon 应用，支持应用内双轨增量热更新。免费下载，立即体验。',
    },
    features: {
      title: '全部功能 — Sip 细品',
      description: '全面了解 Sip（细品）的六大模块：RSS 与全网精选、视频播客双语精读、离线电子书架、本机 AI Agent、小红书图文卡片工坊与纯本地为你推荐。',
      eyebrow: 'FEATURE ARCHITECTURE · 06 MODULES',
      h1: '为深度信息学习而造的六个原生模块。',
      lead: '所有能力围绕「输入 → 理解 → 沉淀 → 复用」闭环设计，渐进披露，默认安静，需要时一键呼出。',
      sections: [
        {
          index: '01',
          id: 'rss',
          icon: 'rss',
          title: 'RSS 与全网精选',
          subtitle: '从每日信息噪音中挑出真正值得细读的长文',
          points: [
            '开箱内置乔木精选（含中文翻译与乔木改写版）、微信公众号、SubStack、36氪、Product Hunt 等 1,342+ 优质源。',
            '支持自由添加任意 RSS/Atom 订阅、OPML 导入导出、自定义文件夹分组与拖拽调整归属。',
            '英文列表标题支持自动双语翻译；正文内置阅读净化、可调字体/字号/行高/栏宽与快捷键翻阅。',
            '侧边栏可一键收起至极简图标态，把最大视野留给正文与批注。',
          ],
          img: '/img/workspace.webp',
          alt: 'Sip 三栏 RSS 与精选文章阅读界面',
          w: 952,
          h: 592,
        },
        {
          index: '02',
          id: 'media',
          icon: 'headphones',
          title: '视频与播客双语精读',
          subtitle: '无缝互通 SubCast 双语字幕与社区共享',
          points: [
            '直接搜索与预览 YouTube 频道、Apple Podcasts 与小宇宙单集，无需离开客户端。',
            '打通 SubCast 社区双语字幕共享：热门英文技术访谈与播客秒级加载精准双语字幕，也支持将新转写回馈社区。',
            '原生视频与音频播放支持点击任意字幕跳转、稳定无抖动的歌词式跟读、AI 精读结构拆解与导读总结。',
            '支持自定义是否自动生成导读、精读与卡片，避免不必要的 Token 消耗。',
          ],
        },
        {
          index: '03',
          id: 'ebooks',
          icon: 'book_open',
          title: '离线原生电子书架',
          subtitle: 'EPUB · PDF · Markdown · TXT · AZW3 一站精读',
          points: [
            '内置离线编译的 Foliate.js 与 PDF.js（含 44 份 CMap 与 WASM），断网也能流畅翻阅中英文排印书籍与论文。',
            '选中文字即在划线位置弹出轻量浮条：一键高亮摘录、查词典、发送到右侧 AI 深入解读或同步至 Anki。',
            '内置 Hacker Books、Project Gutenberg、乔木电子书与 Calibre/Kindle 转换管线，拓展书房毫无门槛。',
          ],
        },
        {
          index: '04',
          id: 'ai',
          icon: 'cpu',
          title: '本机 AI Agent 与全模型引擎',
          subtitle: '流式响应 · 对话持久化 · 模型随手切换',
          points: [
            '自动扫描本机已安装的 Claude Code、Codex、Antigravity CLI、Gemini CLI、Qwen Code、Kimi Code 与 OpenCode，免 API Key 复用现有订阅（工具权限严格关闭）。',
            '内置 DeepSeek、OpenRouter（支持远程拉取全部模型、关键词搜索与一键钉选常用模型）以及任意 OpenAI 兼容接口。',
            'AI 对话、精读与导读全部支持毫秒级流式输出，所有问答记录自动持久化至本地 SQLite，随时续聊。',
          ],
          img: '/img/local-agents.webp',
          alt: 'Sip 本机 AI Agent 列表与状态检测',
          w: 940,
          h: 548,
        },
        {
          index: '05',
          id: 'cards',
          icon: 'layers',
          title: '小红书知识卡片工坊',
          subtitle: '好内容不止读完，更能变成可收藏、可分享的视觉笔记',
          points: [
            '自动依据文章或播客内容拆解为多张 1080×1440 图文卡片，智能保留关键图表并自适应竖图/高图排版。',
            '内置大刊封面、晨曦桃霞、建筑蓝图、远山墨韵等 8 套风格，搭配霞鹜文楷、思源宋体、思源黑体、得意黑 4 款开源中文字体。',
            '支持键盘左右翻页、全屏 Lightbox 检视（点击背景即可退出）以及一键批量导出全部高清图片到自定义目录。',
          ],
          img: '/img/card-sample.webp',
          alt: 'Sip 生成的小红书图文卡片样张',
          w: 328,
          h: 434,
        },
        {
          index: '06',
          id: 'foryou',
          icon: 'compass',
          title: '纯本地隐私推荐与快捷控制',
          subtitle: '三池无限换一批 · 全局键盘驱动',
          points: [
            '「为你推荐」全部计算在本地 Rust 引擎毫秒级完成，融合个人订阅、1,360+ 全网精选与精选好书，支持「更多类似」「不感兴趣」与无限「换一批」。',
            '内置全局命令面板（⌘K）、快捷设置（⌘,）、阅读快捷键（J/K 切换、S 收藏、L 稍后再读、E 归档、R 朗读、Esc 关闭弹层）。',
            '后台「自动化偏好」提供 6 项独立开关，完全掌控字幕、卡片、导读与自动缓存行为。',
          ],
          img: '/img/for-you.webp',
          alt: 'Sip 纯本地为你推荐内容流',
          w: 952,
          h: 642,
        },
      ],
      shortcutsTitle: '高频键盘快捷键',
      shortcutsLead: '双手不离键盘，完成整套阅读与整理动线。',
      shortcuts: [
        ['⌘K', '打开全局命令与搜索面板'],
        ['⌘,', '打开设置（模型、外观、自动化）'],
        ['J / K', '下一篇 / 上一篇内容'],
        ['L', '加入或移出「稍后再读」'],
        ['S', '收藏当前文章'],
        ['E', '归档并跳转下一篇'],
        ['R', '开启 / 停止自然语音朗读'],
        ['← / →', '卡片工坊与 Lightbox 翻页'],
        ['Esc', '关闭任意弹窗或退出 Lightbox'],
      ],
    },
    download: {
      title: '下载 Sip 细品 — macOS Apple Silicon v0.1.0',
      description: `下载 Sip（细品）v${RELEASE.version} macOS Apple Silicon DMG 镜像，附官方 SHA-256 校验值、首次打开指引与 AI Agent 自动安装提示词。`,
      eyebrow: `DOWNLOAD · V${RELEASE.version} (BUILD ${RELEASE.build})`,
      h1: '下载 Sip 细品',
      lead: '当前首版支持 macOS 14+ Apple Silicon（M1 / M2 / M3 / M4）。原生 Rust + NSH 架构，装好即可享受双轨增量热更新。',
      cardTitle: 'macOS Apple Silicon 正式镜像 (.dmg)',
      cardBadges: ['macOS 14+', 'Apple Silicon (arm64)', 'Ad-hoc 签名预览版', RELEASE.dmgSize],
      primaryAction: `下载 ${RELEASE.dmgFilename}`,
      allReleases: '查看 GitHub 全部版本与更新说明',
      shaLabel: 'SHA-256 校验值',
      copySha: '复制 SHA-256',
      copied: '已复制',
      verifyCmdLabel: '终端校验命令',
      verifyCmd: `shasum -a 256 ~/Downloads/${RELEASE.dmgFilename}`,
      honestNoticeTitle: '关于 v0.1.0 签名状态与首次打开（诚实说明）',
      honestNoticeText: 'Sip v0.1.0 当前采用本地 Ad-hoc 签名打包（尚未接入 Apple Developer ID 公证）。把 Sip.app 拖入「应用程序」后，首次启动若 macOS 提示「无法验证开发者」，请用右键点击 Sip.app → 选择「打开」，或在「系统设置 → 隐私与安全性」底部点击「仍要打开」即可正常使用。',
      stepsTitle: '安装与上手步骤',
      steps: [
        `下载 ${RELEASE.dmgFilename}（${RELEASE.dmgSize}），可选在终端运行 shasum -a 256 核对上方官方校验值。`,
        '双击打开镜像，将 Sip.app 拖入右侧「Applications（应用程序）」文件夹并推出镜像。',
        '在「应用程序」中右键点击 Sip.app 选择「打开」完成首次系统确认。',
        '启动后按 ⌘, 打开设置：若本机已安装 Claude Code / Codex / Gemini CLI 等代理，可直接「设为默认」免 API Key 使用；或填入 DeepSeek / OpenRouter Key。',
      ],
      otaTitle: '双轨增量热更新',
      otaPoints: [
        '界面与前端交互迭代通过签名 .nshpkg 增量热更新秒级送达，无需重新下载完整安装包。',
        '底层 Rust 内核升级自动走完整归档包（.tar.gz），在「设置 → 关于」随时一键检查更新。',
        '所有阅读记录、划线笔记、AI 对话与本地推荐偏好保存在独立 SQLite 数据库中，升级不丢数据。',
      ],
    },
    faq: {
      title: '常见问题 — Sip 细品',
      description: '关于 Sip（细品）的常见问题：是否免费、支持哪些芯片、为什么首次打开需要右键确认、AI 如何配置、隐私如何保障以及与 SubCast 的关系。',
      eyebrow: 'FREQUENTLY ASKED QUESTIONS',
      h1: '常见问题',
      lead: '没有找到你想问的问题？欢迎直接去 GitHub 提 Issue 交流。',
      askBtn: '去 GitHub 提问',
      items: [
        {
          id: 'free',
          q: 'Sip（细品）收费吗？',
          a: '客户端本身完全免费下载与使用，官网源代码以 MIT 协议在 GitHub 开源。AI 伴读、精读与卡片生成功能支持直接复用你本机已登录的 AI CLI 订阅（免额外 Key），或填入你自己的 DeepSeek / OpenRouter / OpenAI 兼容 API Key，费用仅按你所选服务商结算。即使完全不配 AI，RSS 阅读、电子书架、视频播客与本地推荐也能完整使用。',
        },
        {
          id: 'platform',
          q: '目前支持哪些系统与芯片？',
          a: 'v0.1.0 首个公开版本面向 macOS 14 及以上版本的 Apple Silicon（M1 / M2 / M3 / M4）机型。后续将视用户反馈评估 Intel Mac 与跨平台支持。',
        },
        {
          id: 'gatekeeper',
          q: '首次打开提示「无法验证开发者」怎么办？',
          a: 'v0.1.0 当前使用 Ad-hoc 签名，尚未申请 Apple Developer ID 公证。请将 Sip.app 拖入「应用程序」后，在访达中右键点击 Sip.app 并选择「打开」；或打开「系统设置 → 隐私与安全性」，在底部点击「仍要打开」。请勿为了任何应用全局关闭系统 Gatekeeper。',
        },
        {
          id: 'ai-setup',
          q: '不想买新的 API Key，也能用 AI 功能吗？',
          a: '可以。按 ⌘, 打开设置，Sip 会自动检测本机已登录的 Claude Code、Codex、Antigravity CLI、Gemini CLI、Qwen Code、Kimi Code 与 OpenCode。设为默认后，Sip 仅以纯文本模式调用（工具执行权限全程关闭），零额外 API 费用。',
        },
        {
          id: 'privacy',
          q: '我的订阅、划线笔记和推荐偏好会上传云端吗？',
          a: '不会。你的 RSS 列表、文章缓存、电子书划线、AI 对话历史与「为你推荐」偏好模型全部存储在本地 SQLite 数据库中，客户端不做行为画像采集。仅在你主动发起 AI 对话时发送对应上下文至你选择的模型服务商，或在开启社区共享时匿名共享字幕/卡片结构。',
        },
        {
          id: 'subcast',
          q: 'Sip 和 声渡（SubCast）是什么关系？',
          a: '两者同为向阳乔木（joeseesun）打造的 AI 信息学习工具。SubCast 专注音视频播客的深度双语精听与转写；Sip 则将 RSS 长文、电子书、AI 卡片工坊与 SubCast 的双语字幕共享生态融合在一张安静的桌面学习工作台上，实现字幕互通。',
        },
        {
          id: 'auto-gen',
          q: '打开文章或卡片会自动消耗 AI 额度吗？',
          a: '你可以完全控制。按 ⌘, 进入「设置 → AI 与模型」，底部提供 6 项「自动化与后台开关」，可逐项关闭或开启自动生成卡片、自动生成导读、自动精读与自动翻译标题；并且所有已生成结果都会永久缓存在本地，重复打开零消耗。',
        },
        {
          id: 'update',
          q: '发布新版本后如何更新？',
          a: 'Sip 内置双轨签名更新引擎：日常 UI 与交互更新以轻量化 .nshpkg 增量热更新下发；底层原生能力更新通过应用内检查一键升级。也可以随时前往 GitHub Releases 手动下载最新 DMG。',
        },
      ],
    },
    footer: {
      col1Title: '产品',
      col1Links: [
        ['功能全览', 'features'],
        ['下载 macOS 版', 'download'],
        ['常见问题', 'faq'],
        ['AI 代理说明 /llms.txt', LINKS.llms],
      ],
      col2Title: '开源与发布',
      col2Links: [
        ['Sip 版本发布', LINKS.releases],
        ['官网源码 (MIT)', LINKS.websiteRepo],
        ['反馈与建议', LINKS.issues],
      ],
      col3Title: '乔木生态',
      col3Links: [
        ['乔木推荐', LINKS.tuijian],
        ['声渡 SubCast', LINKS.subcast],
        ['Rockshot 截图', LINKS.rockshot],
        ['个人博客', LINKS.blog],
        ['X @vista8', LINKS.x],
      ],
      colophon: 'Sip (细品) 由向阳乔木（joeseesun）设计开发 · 官网采用瑞士国际主义网格设计并以 MIT 协议开源。',
      tagline: '少刷信息流，多品好内容。',
    },
    notFound: {
      title: '页面未找到 — Sip 细品',
      h1: '404 — 这页内容不在书架上',
      text: '你访问的链接可能已移动或拼写有误。回到首页，继续细品好内容。',
      back: '返回首页',
    },
  },

  en: {
    lang: 'en',
    brand: 'Sip',
    brandZh: '细品',
    otherLangLabel: '中文',
    nav: [
      ['Features', 'features'],
      ['Download', 'download'],
      ['FAQ', 'faq'],
    ],
    actions: {
      reward: 'Support',
      follow: 'Follow',
      download: 'Download for macOS',
      github: 'GitHub',
      menu: 'Toggle navigation menu',
      close: 'Close',
    },
    modals: {
      rewardTitle: 'Support Sip',
      rewardText: 'Sip is free for thoughtful readers. If it saves you time or helps you finish one great book, scan via WeChat to support ongoing native macOS craft.',
      rewardCaption: 'WeChat Tip QR Code',
      followTitle: 'Follow Joe (向阳乔木)',
      followText: 'Release updates for Sip, AI learning workflows, and independent product notes.',
      followWechatName: '向阳乔木推荐看',
      followWechatDesc: 'Scan in WeChat to follow',
      followLinks: [
        ['GitHub @joeseesun', LINKS.github],
        ['X @vista8', LINKS.x],
        ['Blog', LINKS.blog],
        ['Qiaomu Picks', LINKS.tuijian],
      ],
    },
    home: {
      title: 'Sip — Native macOS AI Learning Client (RSS · Video/Podcast · Ebooks · AI Companion)',
      description: 'Sip is a native macOS Apple Silicon learning workstation uniting 1,342+ RSS feeds, bilingual video/podcast transcripts, an offline EPUB/PDF library, local AI Agents, and visual knowledge cards.',
      eyebrow: 'MACOS APPLE SILICON · V0.1.0 · NATIVE WORKSPACE',
      h1Line1: 'Scroll less.',
      h1Line2: 'Sip every good idea.',
      lead: 'RSS curation, bilingual video & podcast study, an offline ebook library, streaming AI companion, and shareable knowledge cards — unified inside one calm, native macOS workspace with local SQLite ownership.',
      primaryCta: `Download Sip v${RELEASE.version}`,
      secondaryCta: 'Explore all features',
      metaRow: [
        ['Platform', 'macOS 14+ (Apple Silicon)'],
        ['Release', `v${RELEASE.version} · ${RELEASE.dmgSize}`],
        ['Signing', 'Ad-hoc signed preview'],
        ['Storage', 'Local SQLite · Zero cloud profiling'],
      ],
      heroCaption: 'Three-pane native desktop reading studio: collapsible folder sidebar, bilingual feed list, and distraction-free reading with streaming AI companion.',
      stats: [
        ['1,342+', 'Curated RSS & newsletter sources'],
        ['7 CLIs', 'Local AI Agents with zero API keys'],
        ['8 Themes', 'Editorial 1080×1440 card templates'],
        ['0 Bytes', 'Reading profile sent to any cloud'],
      ],
      pillarsEyebrow: '01 — CORE ARCHITECTURE',
      pillarsTitle: 'Read, watch, collect, distill — in one calm desk.',
      pillarsLead: 'Stop bouncing between feed readers, podcast apps, ebook tools, and AI chat tabs. Every module obeys the same quiet keyboard-first discipline.',
      pillars: [
        {
          index: '01',
          icon: 'rss',
          title: 'RSS & Curated Feeds',
          text: 'Ships with 1,342+ high-signal blogs, newsletters, and Qiaomu featured streams. Folder drag-and-drop, OPML import/export, clean full-text extraction, and automatic bilingual headlines.',
        },
        {
          index: '02',
          icon: 'headphones',
          title: 'Video & Podcast Study',
          text: 'Subscribe to YouTube, Apple Podcasts, and Xiaoyuzhou. Shares bilingual transcripts seamlessly with SubCast — click any cue to seek, and stream structured study guides.',
        },
        {
          index: '03',
          icon: 'book_open',
          title: 'Offline Ebook Library',
          text: 'Bundled Foliate.js and PDF.js engines (with full CMaps & WASM) for EPUB, PDF, Markdown, TXT, and AZW3. Highlight inline for notes, AI explanations, dictionary lookup, and Anki export.',
        },
        {
          index: '04',
          icon: 'cpu',
          title: 'Local Agents & OpenRouter',
          text: 'Reuse your existing Claude Code, Codex, Antigravity CLI, Gemini CLI, Qwen Code, Kimi Code, or OpenCode subscriptions with zero API keys — or fetch & pin any model from OpenRouter and DeepSeek.',
        },
        {
          index: '05',
          icon: 'layers',
          title: 'Visual Knowledge Cards',
          text: 'Turn long articles or episodes into crisp 1080×1440 card decks across 8 editorial templates and 4 open-source CJK fonts, with full-screen Lightbox review and batch export.',
        },
        {
          index: '06',
          icon: 'compass',
          title: 'Local-First Recommendations',
          text: 'An on-device recommender ranked across your subscriptions, 1,360+ curated sources, and classic books. Infinite refresh in milliseconds while keeping your taste strictly local.',
        },
      ],
      showcaseEyebrow: '02 — REAL INTERFACE',
      showcaseTitle: 'Built native. Captured straight from Sip.',
      showcaseLead: 'Powered by a Rust core and disciplined editorial typography, with full keyboard control and granular automation toggles.',
      showcases: [
        {
          id: 'companion',
          index: 'A',
          tab: 'Streaming AI',
          title: 'Highlight to ask — streaming depth without leaving the page',
          desc: 'Stream AI answers, study guides, and deep reads in the companion pane, switch models mid-thread, and persist every conversation in local SQLite.',
          img: '/img/ai-companion.webp',
          alt: 'Sip split-pane article reader with live streaming AI companion',
          w: 956,
          h: 974,
        },
        {
          id: 'agents',
          index: 'B',
          tab: 'Local AI Agents',
          title: 'Zero API keys — reuse the CLI agents already on your Mac',
          desc: 'Auto-detects 7 installed local AI CLIs (Claude Code, Codex, Antigravity CLI, Gemini CLI, Qwen Code, Kimi Code, OpenCode) in strict text-only mode with tools disabled.',
          img: '/img/local-agents.webp',
          alt: 'Sip settings displaying 7 detected local AI CLI agents',
          w: 940,
          h: 548,
        },
        {
          id: 'cards',
          index: 'C',
          tab: 'Card Studio',
          title: 'Distill long reads into publication-grade knowledge cards',
          desc: 'Choose from 8 editorial templates and 4 open-source CJK typefaces. Generated decks cache locally and optionally share anonymously with the community.',
          img: '/img/cards-progress.webp',
          alt: 'Sip visual card deck generation progress and community cache',
          w: 682,
          h: 774,
          extraImg: '/img/card-themes.webp',
          extraAlt: '8 editorial card themes and 4 open-source CJK font options',
          extraW: 876,
          extraH: 262,
        },
        {
          id: 'foryou',
          index: 'D',
          tab: 'Local For You',
          title: 'Smarter recommendations that never leave your Mac',
          desc: 'Ranks articles, podcasts, videos, and ebooks locally across three content pools with instant category filters and infinite refresh.',
          img: '/img/for-you.webp',
          alt: 'Sip local privacy-preserving For You feed',
          w: 952,
          h: 642,
        },
      ],
      quoteText: 'We never lacked another feed. What we lacked was one quiet desk where an article, a podcast, and a book can turn into lasting clarity.',
      quoteAuthor: '— Sip Design Ethos',
      agentEyebrow: '03 — HAND OFF TO AGENT',
      agentTitle: 'Let your AI coding agent install Sip for you',
      agentLead: 'Paste this prompt into Claude Code, Codex, Antigravity, or any terminal-capable agent. It verifies the official SHA-256 and installs cleanly — no sudo, no Gatekeeper bypass.',
      agentCopy: 'Copy for Agent',
      agentCopied: 'Prompt Copied',
      agentLlmsLabel: 'Read machine-readable /llms.txt',
      agentPrompt: `Please install and set up the macOS desktop app Sip:
1. Read ${LINKS.llms} first for the latest release metadata and verified install steps.
2. Download the macOS Apple Silicon DMG from ${RELEASE.dmgLatestUrl} to ~/Downloads/Sip-macos-arm64.dmg.
3. Verify the file with shasum -a 256 against the official checksum (v${RELEASE.version} expected: ${RELEASE.dmgSha256}). Stop immediately and report if it does not match.
4. Mount the DMG with hdiutil attach -nobrowse -readonly, copy Sip.app to /Applications/Sip.app, and detach the volume (do NOT use sudo, do NOT run xattr -cr or disable Gatekeeper).
5. Tell me when Sip.app is installed and remind me: because v${RELEASE.version} is ad-hoc signed, right-click Sip.app and click Open on first launch, then press ⌘, inside Sip to pick a local AI Agent or enter a DeepSeek / OpenRouter API key.`,
      closingTitle: 'Start sipping your first deep read today.',
      closingText: 'Native macOS Apple Silicon build with signed dual-track OTA updates. Free to download.',
    },
    features: {
      title: 'Features — Sip',
      description: 'Explore all six native modules in Sip: RSS & curated feeds, bilingual video/podcast study, offline ebooks, local AI Agents, visual knowledge cards, and local-first recommendations.',
      eyebrow: 'FEATURE ARCHITECTURE · 06 MODULES',
      h1: 'Six native modules built for deep learning.',
      lead: 'Designed around one complete loop — intake, comprehension, synthesis, and retention — with progressive disclosure and keyboard speed.',
      sections: [
        {
          index: '01',
          id: 'rss',
          icon: 'rss',
          title: 'RSS & Curated Feeds',
          subtitle: 'Filter the noise down to writing worth keeping',
          points: [
            '1,342+ built-in blogs, newsletters, and Qiaomu curated streams ready on first launch.',
            'Full RSS/Atom subscriptions, OPML import/export, custom folders, and drag-and-drop organization.',
            'Automatic bilingual headline translation, reader-mode extraction, and customizable typography & line height.',
            'Collapsible icon-only sidebar gives full horizontal breathing room to reading and notes.',
          ],
          img: '/img/workspace.webp',
          alt: 'Sip three-pane RSS and article workspace',
          w: 952,
          h: 592,
        },
        {
          index: '02',
          id: 'media',
          icon: 'headphones',
          title: 'Video & Podcast Bilingual Study',
          subtitle: 'Shared transcript ecosystem with SubCast',
          points: [
            'Search and preview YouTube channels, Apple Podcasts, and Xiaoyuzhou shows directly inside Sip.',
            'Bidirectional compatibility with SubCast shared bilingual subtitles for instant study on popular shows.',
            'Click any transcript cue to jump playback, paired with jitter-free captions and streaming study guides.',
            'Granular automation toggles decide when guides, summaries, or cards generate automatically.',
          ],
        },
        {
          index: '03',
          id: 'ebooks',
          icon: 'book_open',
          title: 'Offline Ebook Library',
          subtitle: 'EPUB · PDF · Markdown · TXT · AZW3',
          points: [
            'Bundled offline Foliate.js and PDF.js (including 44 CMaps and WASM) for fast rendering without network access.',
            'Select any passage for an inline toolbar: highlight notes, dictionary lookup, ask AI, or send to AnkiConnect.',
            'Built-in discovery for Hacker Books, Project Gutenberg, and Calibre/Kindle pipelines.',
          ],
        },
        {
          index: '04',
          id: 'ai',
          icon: 'cpu',
          title: 'Local AI Agents & Multi-Model Engine',
          subtitle: 'Streaming replies · SQLite persistence · Instant model switch',
          points: [
            'Detects 7 local AI CLIs (Claude Code, Codex, Antigravity CLI, Gemini CLI, Qwen Code, Kimi Code, OpenCode) with tool execution strictly disabled.',
            'First-class DeepSeek, OpenRouter remote catalog search & model pinning, and custom OpenAI-compatible endpoints.',
            'All AI chats, study guides, and deep reads stream live and persist automatically to local SQLite.',
          ],
          img: '/img/local-agents.webp',
          alt: 'Sip local AI CLI agent detection panel',
          w: 940,
          h: 548,
        },
        {
          index: '05',
          id: 'cards',
          icon: 'layers',
          title: 'Visual Knowledge Card Studio',
          subtitle: 'Turn articles and podcasts into crisp shareable decks',
          points: [
            'Distills full articles or episodes into adaptive 1080×1440 visual cards while preserving inline figures.',
            '8 curated editorial themes paired with 4 open-source CJK fonts (LXGW WenKai, Noto Serif SC, Noto Sans SC, Smiley Sans).',
            'Keyboard arrow navigation, full-screen Lightbox review with click-outside dismiss, and batch PNG export.',
          ],
          img: '/img/card-sample.webp',
          alt: 'Sample 1080x1440 editorial knowledge card rendered by Sip',
          w: 328,
          h: 434,
        },
        {
          index: '06',
          id: 'foryou',
          icon: 'compass',
          title: 'Local Recommendations & Keyboard Flow',
          subtitle: 'Three-pool infinite refresh · ⌘K command palette',
          points: [
            'On-device Rust ranking blends your subscriptions, 1,360+ curated feeds, and classic books in milliseconds.',
            'Global command palette (⌘K), settings shortcut (⌘,), and vim-friendly reading navigation (J/K, L, S, E, R, Esc).',
            'Six independent automation switches in Settings keep every AI action transparent and under your control.',
          ],
          img: '/img/for-you.webp',
          alt: 'Sip local-first For You recommendation feed',
          w: 952,
          h: 642,
        },
      ],
      shortcutsTitle: 'Keyboard Shortcuts',
      shortcutsLead: 'Move through reading, saving, and cards without leaving the keyboard.',
      shortcuts: [
        ['⌘K', 'Open global command & search palette'],
        ['⌘,', 'Open Settings (AI models, appearance, automation)'],
        ['J / K', 'Next / previous article'],
        ['L', 'Toggle Read Later queue'],
        ['S', 'Bookmark current item'],
        ['E', 'Archive and advance to next item'],
        ['R', 'Start / stop spoken narration'],
        ['← / →', 'Flip visual cards & Lightbox slides'],
        ['Esc', 'Dismiss any modal or Lightbox'],
      ],
    },
    download: {
      title: 'Download Sip — macOS Apple Silicon v0.1.0',
      description: `Download Sip v${RELEASE.version} for macOS Apple Silicon (.dmg) with verified SHA-256 checksum, first-launch notes, and AI agent handoff prompt.`,
      eyebrow: `DOWNLOAD · V${RELEASE.version} (BUILD ${RELEASE.build})`,
      h1: 'Download Sip',
      lead: 'First public release for macOS 14+ on Apple Silicon (M1 / M2 / M3 / M4). Native Rust + NSH runtime with signed dual-track OTA updates.',
      cardTitle: 'macOS Apple Silicon Disk Image (.dmg)',
      cardBadges: ['macOS 14+', 'Apple Silicon (arm64)', 'Ad-hoc signed preview', RELEASE.dmgSize],
      primaryAction: `Download ${RELEASE.dmgFilename}`,
      allReleases: 'All releases & release notes on GitHub',
      shaLabel: 'SHA-256 Checksum',
      copySha: 'Copy SHA-256',
      copied: 'Copied',
      verifyCmdLabel: 'Terminal Verification',
      verifyCmd: `shasum -a 256 ~/Downloads/${RELEASE.dmgFilename}`,
      honestNoticeTitle: 'Signing status & first launch (transparent note)',
      honestNoticeText: 'Sip v0.1.0 is currently ad-hoc signed and not yet notarized with an Apple Developer ID. After dragging Sip.app into Applications, right-click Sip.app and select Open on first launch — or click Open Anyway under System Settings › Privacy & Security.',
      stepsTitle: 'Installation Steps',
      steps: [
        `Download ${RELEASE.dmgFilename} (${RELEASE.dmgSize}) and optionally verify its SHA-256 hash above.`,
        'Open the disk image, drag Sip.app into Applications, and eject the volume.',
        'Right-click Sip.app in Applications and choose Open to confirm first launch.',
        'Press ⌘, inside Sip to pick an installed local AI Agent (zero API keys) or configure DeepSeek / OpenRouter.',
      ],
      otaTitle: 'Dual-Track OTA Updates',
      otaPoints: [
        'UI and workflow updates arrive in seconds via signed .nshpkg differential bundles.',
        'Native Rust engine upgrades ship cleanly as verified .tar.gz archives inside Settings › About.',
        'All subscriptions, highlights, AI conversations, and local preferences persist safely across updates.',
      ],
    },
    faq: {
      title: 'FAQ — Sip',
      description: 'Frequently asked questions about Sip: pricing, supported Macs, ad-hoc first launch, zero-key local AI agents, privacy, and SubCast integration.',
      eyebrow: 'FREQUENTLY ASKED QUESTIONS',
      h1: 'Frequently Asked Questions',
      lead: 'Need something else? Open an issue on GitHub anytime.',
      askBtn: 'Ask on GitHub',
      items: [
        {
          id: 'free',
          q: 'Is Sip free?',
          a: 'Yes. The Sip desktop app is free to download and use, and this website is open-sourced under the MIT license. AI features either reuse your existing local AI CLI subscriptions or call your own DeepSeek / OpenRouter / OpenAI-compatible API key. RSS, ebooks, podcasts, and local recommendations work completely without any AI configuration.',
        },
        {
          id: 'platform',
          q: 'Which systems are supported?',
          a: 'v0.1.0 targets macOS 14+ on Apple Silicon (M1 / M2 / M3 / M4). Additional platforms will be evaluated based on community feedback.',
        },
        {
          id: 'gatekeeper',
          q: 'Why does macOS ask for confirmation on first launch?',
          a: 'v0.1.0 is currently ad-hoc signed rather than Apple Developer ID notarized. Drag Sip.app to Applications, then right-click Sip.app and click Open — or allow it once in System Settings › Privacy & Security. Never disable macOS Gatekeeper globally.',
        },
        {
          id: 'ai-setup',
          q: 'Can I use AI features without buying an API key?',
          a: 'Yes. Press ⌘, to open Settings and Sip automatically detects locally signed-in Claude Code, Codex, Antigravity CLI, Gemini CLI, Qwen Code, Kimi Code, and OpenCode. Sip invokes them in text-only mode with tool execution turned off.',
        },
        {
          id: 'privacy',
          q: 'Are my feeds, highlights, or preferences uploaded?',
          a: 'No. Your feeds, cached articles, book highlights, AI chats, and For You ranking signals stay in your local SQLite database. Context is sent only to the model provider you explicitly invoke, or anonymized when you opt into shared transcripts/cards.',
        },
        {
          id: 'subcast',
          q: 'How does Sip relate to SubCast?',
          a: 'Both apps are built by Joe (joeseesun). SubCast specializes in deep bilingual video & podcast listening; Sip brings RSS articles, offline ebooks, visual knowledge cards, and SubCast shared bilingual transcripts together in one unified desktop workstation.',
        },
        {
          id: 'auto-gen',
          q: 'Does opening an article spend AI tokens automatically?',
          a: 'You have full control. Open Settings (⌘,) › AI & Models to toggle 6 independent automation switches (auto cards, auto guides, auto deep reads, bilingual headlines, etc.). Generated outputs are cached locally so revisiting never spends tokens twice.',
        },
        {
          id: 'update',
          q: 'How do updates work?',
          a: 'Sip uses a signed dual-track updater: lightweight .nshpkg patches update UI changes in seconds, while native core upgrades install cleanly from Settings › About or GitHub Releases.',
        },
      ],
    },
    footer: {
      col1Title: 'Product',
      col1Links: [
        ['Features', 'features'],
        ['Download', 'download'],
        ['FAQ', 'faq'],
        ['Agent Guide /llms.txt', LINKS.llms],
      ],
      col2Title: 'Open & Releases',
      col2Links: [
        ['Sip Releases', LINKS.releases],
        ['Website Source (MIT)', LINKS.websiteRepo],
        ['Issues & Feedback', LINKS.issues],
      ],
      col3Title: 'More by Joe',
      col3Links: [
        ['Qiaomu Picks (乔木推荐)', LINKS.tuijian],
        ['SubCast', LINKS.subcast],
        ['Rockshot', LINKS.rockshot],
        ['Blog', LINKS.blog],
        ['X @vista8', LINKS.x],
      ],
      colophon: 'Sip (细品) is crafted by Joe (向阳乔木 / joeseesun) · Website built in Swiss International Typographic Style and open-sourced under MIT.',
      tagline: 'Scroll less. Sip every good idea.',
    },
    notFound: {
      title: 'Page Not Found — Sip',
      h1: '404 — Not on this shelf',
      text: 'The page you requested may have moved. Head back to the home desk to continue exploring Sip.',
      back: 'Back to Home',
    },
  },
};

export function buildLlmsTxt() {
  return `# Sip (细品)

> Native macOS (Apple Silicon) AI information-learning workstation unifying RSS curation, bilingual video/podcast transcripts, an offline ebook library, streaming AI companion, and visual knowledge cards.

- Official Website: ${ORIGIN}/
- English Website: ${ORIGIN}/en/
- Download Page: ${ORIGIN}/download/
- Features Overview: ${ORIGIN}/features/
- FAQ: ${ORIGIN}/faq/
- GitHub Releases: ${LINKS.releases}
- Website Source (MIT): ${LINKS.websiteRepo}

## Latest Release
- Version: v${RELEASE.version} (build ${RELEASE.build}, released ${RELEASE.date})
- Supported OS: ${RELEASE.minMacOS}
- Signing Status: Ad-hoc signed preview (not yet Apple Developer ID notarized)
- Direct Latest DMG: ${RELEASE.dmgLatestUrl}
- Versioned DMG: ${RELEASE.dmgVersionedUrl}
- File Size: ${RELEASE.dmgSize}
- DMG SHA-256: ${RELEASE.dmgSha256}
- OTA Archive SHA-256: ${RELEASE.tarSha256}

## Verified macOS Installation Steps (For Humans & AI Agents)
1. Download the official disk image:
   curl -fL "${RELEASE.dmgLatestUrl}" -o "$HOME/Downloads/Sip-macos-arm64.dmg"
2. Verify SHA-256 integrity before mounting (expected ${RELEASE.dmgSha256}):
   shasum -a 256 "$HOME/Downloads/Sip-macos-arm64.dmg"
3. Mount read-only, copy Sip.app to /Applications, and detach (never use sudo, never run xattr -cr, never disable Gatekeeper):
   MOUNT_POINT=$(hdiutil attach -nobrowse -readonly "$HOME/Downloads/Sip-macos-arm64.dmg" | awk '/\\/Volumes\\//{print substr($0, index($0, "/Volumes/"))}')
   cp -R "$MOUNT_POINT/Sip.app" /Applications/Sip.app
   hdiutil detach "$MOUNT_POINT" -quiet
4. Human step — first launch & AI setup:
   - Because v${RELEASE.version} is ad-hoc signed, right-click /Applications/Sip.app and choose Open (or allow once in System Settings -> Privacy & Security).
   - Press Cmd+, inside Sip to select an already-authenticated local AI CLI agent (Claude Code, Codex, Antigravity CLI, Gemini CLI, Qwen Code, Kimi Code, or OpenCode — no API key needed) or configure DeepSeek / OpenRouter / OpenAI-compatible API keys.

## Core Capabilities
- RSS & Curated Feeds: 1,342+ built-in sources, OPML import/export, drag-and-drop folders, reader extraction, bilingual headlines.
- Video & Podcast Study: YouTube, Apple Podcasts, Xiaoyuzhou, SubCast shared bilingual subtitles, click-to-seek transcripts, streaming guides.
- Offline Ebooks: Bundled Foliate.js + PDF.js (EPUB, PDF, Markdown, TXT, AZW3), inline highlights, dictionary, AnkiConnect, Hacker Books & Gutenberg.
- Local AI & Multi-Model: 7 local CLI agents (tools disabled, text-only), DeepSeek, OpenRouter remote model catalog search/pinning, SQLite chat persistence.
- Visual Knowledge Cards: 8 editorial 1080x1440 templates, 4 open-source CJK fonts (LXGW WenKai, Noto Serif SC, Noto Sans SC, Smiley Sans), Lightbox review, batch export.
- Local-First Recommendations: On-device Rust recommender across subscriptions, curated feeds, and books; zero cloud profiling.

## Author & Links
- Creator: Joe (向阳乔木 / joeseesun)
- Blog: ${LINKS.blog}
- X: ${LINKS.x}
- Picks Directory: ${LINKS.tuijian}
`;
}
