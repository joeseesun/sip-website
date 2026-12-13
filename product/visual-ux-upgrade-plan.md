# Sip 官网视觉与体验升级 — 产品方案

> 版本：v1.0（2026-12-13）
> 负责人：产品经理
> 状态：待需求方确认「关键决策点 D1–D3」后交开发实施
> 范围：`sip-website` 官网前端表现层（`src/styles.css`、`src/site.js`、`build.mjs` 渲染结构）
> 硬约束：8 条路由不变、中英文案逐字不变、不新增 npm 依赖、SEO 元信息与 JSON-LD 不受影响、以 `DESIGN.md` 为版式基准、不触碰 `RELEASE.*` 发布元数据

---

## 1. 目标与成功定义

### 1.1 背景

现有站点是「Paloma Index 编辑画廊」风格，令牌体系、栅格与非对称版式已经成型，但存在三类问题：

1. **设计规范与实现漂移**：`DESIGN.md` 描述的巨型衬线标题与冰蓝展台叠压关系，在 `styles.css` 中并未实现（当前 hero 字号 `clamp(36px,4.05vw,58px)`，无叠压）。代码注释自身也矛盾：文件头写 "display overlapping #d6dce2 ice-blue exhibition stage"，hero 区块注释写 "Zero Overlap"。设计与开发对「基准」认知不一致。
2. **交互状态缺失**：全站只实现了 default / hover / active 三态，没有 focus-visible 的深色按钮适配、没有 loading / error 态、复制失败会误报成功（违反团队复制功能验收红线）。
3. **结构性与内联样式债务**：`build.mjs` 中 5 处内联 `style=`，绕开令牌体系；`site.js` 中「showcase 标签页」模块无对应 DOM（死代码）；移动端抽屉存在桌面端误显示的 bug。

### 1.2 目标（可衡量）

| 目标 | 衡量方式 |
| --- | --- |
| 版式升级后仍与 DESIGN.md 一致 | 逐条比对 DESIGN.md 的令牌/字号/间距表，形成 `DESIGN.md` ↔ `styles.css` 对照清单，差异为 0 |
| 交互状态完整 | 状态矩阵（第 6 节）中每个组件 6 态齐备，QA 用例覆盖率 100% |
| 可访问性达到 WCAG 2.1 AA | 正文对比度 ≥ 4.5:1，UI 元件 ≥ 3:1，点击热区 ≥ 44×44px，键盘可达 |
| 内容零变更 | 8 条路由渲染后纯文本（去标签、去空白归一）与基线完全一致 |
| SEO 零影响 | 每页 `<title>`、`description`、canonical、hreflang、OG/Twitter、JSON-LD 与基线逐字节一致 |
| 性能不回退 | 移动端 Lighthouse Performance ≥ 基线，LCP 不劣化超过 200ms |

### 1.3 成功定义

视觉上「更像一本杂志、更像一件展品」，交互上「每一次点击都有明确反馈，失败绝不伪装成功」，工程上「样式全部走令牌、结构可被脚本稳定钩住」。

---

## 2. 目标用户与使用场景

| 用户 | 场景 | 关键诉求 | 本次升级对应 |
| --- | --- | --- | --- |
| **A. 好奇的首次访客**（从 X / 博客 / 朋友分享点入，桌面为主） | 5 秒内判断「这是什么、值不值得下载」 | 首屏信息密度高、产品截图有说服力、下载按钮无歧义 | Home 首屏（hero / specbar / 展台图）、下载主 CTA |
| **B. 已决定下载的技术型用户** | 下载页核对哈希、看安装步骤、复制给 AI Agent | 哈希可复制、命令可复制、状态明确、不误报 | Download 页 SHA 面板、Agent 卡片、复制交互 |
| **C. 中文创作者 / 深度阅读者（移动端占比高）** | 微信内打开、夜间躺床上浏览、看功能截图 | 小屏不横向滚动、字号可读、展开项易点 | 响应式断点、FAQ 手风琴、移动抽屉 |
| **D. 海外英文用户** | 阅读 `/en/*`，判断是否为英文原生产品 | 英文排版不塌陷（无 CJK 字体回退丑化）、无中文残留 | `html[lang="en"]` 版式分支、双语成对校验 |
| **E. AI Agent / 机器读者** | 抓取 `/llms.txt`、解析 JSON-LD | 结构化数据与可见内容一致 | JSON-LD 保真、FAQ 答案保持可索引 |

**主路径**：落地 Home → 滚动看 4 张功能展品 → 点「下载」→ 到 Download 页 → 复制 SHA-256 或直接下载 → 退出。
**次路径**：任意页打开「打赏 / 关注」弹窗 → 扫码 / 跳转外链。
**异常路径**：剪贴板被拒（http 环境、Safari 限制、权限拒绝）→ 必须能手动选中复制，且不得出现「已复制」。

---

## 3. 范围与不在范围

### 3.1 在范围内

1. **全局外壳**（影响全部 8 条路由）：页头导航、移动抽屉、页脚、两个弹窗、全局焦点环、动效基线。
2. **Home**（`/`、`/en/`）：hero 版式、specbar、冰蓝展台、4 个 `article.project` 展品、模块目录 `index-table`、metrics、About 宣言块、Agent 交接卡。
3. **Features**（`/features/`、`/en/features/`）：`sub-hero`、6 个 `project` 区块 + `detail-list`、快捷键 `kbd-list`、底部下载引导。
4. **Download**（`/download/`、`/en/download/`）：`dl-panel`（标题/标签行/按钮组/SHA 面板/提示块）、安装 `step-list`、Agent 卡。
5. **FAQ**（`/faq/`、`/en/faq/`）：`sub-hero` + `faq-list` 手风琴的展开/收起表现。
6. **404**（`/404.html`）：与新版式对齐（不加新文案）。
7. **样式体系**：新增语义令牌（状态色、动效曲线、层级）、删除内联样式、补齐 `prefers-reduced-motion`。
8. **交互脚本**：复制状态机、弹窗焦点与关闭、抽屉完整开关、图片加载/失败兜底；删除无 DOM 的 showcase 死代码。
9. **文档同步**：`DESIGN.md` 与 `src/AGENTS.md` 头部按仓库协议更新（属于流程要求，非新功能）。

### 3.2 明确不在范围内（任何一项都不要做）

| 不做 | 理由 |
| --- | --- |
| 修改任何中英文案（含标点、大小写、数字） | 用户硬约束。包括 `content.mjs` 的 `COPY`、`build.mjs` 中的硬编码双语串 |
| 新增 / 删除 / 重命名路由、URL 结构、锚点 ID（`#work`、`#about`、`#agent-handoff`） | 外链与 SEO 稳定性 |
| 修改 `RELEASE.version`、`build`、`date`、`dmgSha256`、`dmgSize`、`tarSha256`、下载链接 | 发布声明，只做一致性核对提醒（见 9.4） |
| 修改 JSON-LD schema 类型与字段、`<title>`、`description`、canonical、hreflang、OG/Twitter 标签 | SEO 零影响 |
| 引入框架、构建工具、CSS 预处理器、字体/动画/图标库 | 零依赖约束 |
| 自托管字体、换字体家族 | 属于依赖与资源策略变更，另立需求 |
| 重新生成截图与 OG 图（`npm run images` / `npm run og`） | 视觉升级不改变素材本身；如后续换品牌色再单独立项 |
| 部署、提交、推送 | 本阶段仅出方案 |
| 手改 `dist/` | 构建产物，已 gitignore |
| 暗色模式 | 待确认，见 D3 |

---

## 4. 现状盘点（方案的事实基础）

### 4.1 设计令牌（`src/styles.css:11-28`）

```
颜色  --paper #f5f4f0  --paper-soft #eceae3  --paper-deep #e3e0d7(未使用)
      --ink #11110f  --ink-soft #4c4b46  --ink-muted #75736b  --rule #cecdc7
      --ice #d6dce2  --ochre #c8984a  --rose #d7a0a1
      --ok #1f5e42  --ok-bg #e5efe9
字体  --font-serif Noto Serif SC / --font-editorial LXGW WenKai
      --font-sans Noto Sans SC / --font-mono JetBrains Mono
密度  .wrap: min(1160px, 84vw)；断点 960px、700px
节奏  .section padding 112px 0（700px 下 72px 0），border-top 1px --rule
```

**令牌缺口**：无「悬停底色」、无「错误色」、无「焦点环」、无「动效时长/曲线」、无「层级 z-index」语义令牌。所有状态色散落在规则里硬编码（如 `#2b2a26`、`#3f4650`、`#272b30`）。

### 4.2 DOM 结构（`build.mjs`）

```
header.site-header
  .wrap.nav-bar
    a.brand-link > img + b + span.brand-zh
    .nav-right
      nav.nav-links[aria-label=Main]
        a.nav-item ×3 + span.nav-sep("—") 分隔
        button.nav-item[data-modal-open=modal-reward|modal-follow]
        a.nav-item[GitHub]  a.nav-item.nav-lang[语言切换]
      a.btn.btn-ink.btn-sm.hide-sm[下载]
      button.menu-toggle[data-menu-toggle]
  #mobile-drawer.mobile-drawer
    .wrap > .mobile-drawer-list + .mobile-drawer-actions
main
  Home:     section.hero.wrap > .hero-head(.hero-eyebrow,h1.hero-title | .hero-lead,.hero-actions)
            .hero-specbar > .hero-spec-cell ×4 > .hero-spec-label/.hero-spec-val
            .hero-stage > img + .hero-stage-cap
            section.section.wrap#work > article.project ×4 (.meta.project-meta | h2 + .visual-plate.plate-*)
            section.section.wrap > .asymmetric > .meta + .index-table(.index-row ×6) + .metrics-row
            section.section.wrap.about-grid#about
            section.section.wrap#agent-handoff > .agent-card
  Features: section.sub-hero.wrap + section.section.wrap > article.project ×6(.detail-list) + .kbd-list + .about-grid
  Download: section.sub-hero.wrap + .asymmetric > .dl-panel(.dl-tags,.sha-panel,.honest-note) + .step-list + .agent-card
  FAQ:      section.sub-hero.wrap + .asymmetric > .meta + .faq-list > details.faq-item ×8
footer.site-footer > .footer-top(4 列) + .footer-bottom
dialog#modal-reward / dialog#modal-follow（.sip-modal）
```

### 4.3 JS 钩子契约（**改造中不得更名，否则脚本静默失效**）

`data-modal-open`、`data-modal-close`、`data-copy-target`、`data-copy-text`、`data-copy-label`、`data-copied-label`、`data-track`、`data-menu-toggle`、`data-track-click`、`#mobile-drawer`、`dialog.sip-modal`、`.is-copied`。

### 4.4 已确认的缺陷与债务清单

| 编号 | 位置 | 问题 | 严重度 |
| --- | --- | --- | --- |
| P1 | `site.js:66-74`、`77-86` | 剪贴板主接口被拒后走 `fallbackCopy`，**无论 `execCommand` 是否成功都调用 `done()`**，即「两种方式都失败仍提示已复制」。直接违反团队验收红线 | 高 |
| P2 | `site.js:57-62` | 复制成功态按钮文案变为「已复制」，宽度变化导致按钮抖动；无 `aria-live` 播报 | 中 |
| P3 | `styles.css:69-72` + `234-243` | 全局 `:focus-visible` 用 `--ink` 描边，而 `.btn-ink` 背景就是 `--ink` → **深色按钮焦点环不可见** | 高（无障碍） |
| P4 | `styles.css:190-192` | `.mobile-drawer.is-open{display:block}` 未包在媒体查询内 → 手机端打开抽屉后拉宽窗口，桌面端页头下方会残留抽屉 | 中 |
| P5 | `site.js:106-114` | 抽屉无 Esc 关闭、无点击外部关闭、图标不切换、关闭后焦点不回归按钮 | 中 |
| P6 | `site.js:88-104` | showcase 标签页逻辑无对应 DOM（`build.mjs` 从不渲染 `data-showcase-tab`）→ 死代码 | 低 |
| P7 | `build.mjs:249,423,270,554,558`、`faq` 引导按钮、`download` 步骤列表 | 5+ 处内联 `style=`，颜色/字体/间距绕过令牌 | 中 |
| P8 | `styles.css:505-513` | `.index-row` 声明了 `background-color` 过渡但无 hover 规则 → 死过渡 | 低 |
| P9 | `styles.css:1007-1022` | `.qr-card img` 固定 220px，320px 视口下弹窗内容溢出 | 中 |
| P10 | `styles.css:865-869` | `.faq-plus` 恒为 `+`，展开后不变化，与 `details` 状态脱节 | 中 |
| P11 | `styles.css:274-279` | `--ink-muted #75736b` 在 `--paper` 上对比度约 4.2:1，用于 11–12px 小字，低于 AA 4.5:1 | 高（无障碍） |
| P12 | `build.mjs:197-201` | 品牌图 `alt="Sip"` 与相邻文本 `Sip` 重复，读屏播报 "Sip Sip 细品" | 低 |
| P13 | 全站 | 无「跳到主内容」链接；`.nav-item.is-active` 无 `aria-current="page"` | 中 |
| P14 | 全站 | `scroll-behavior:smooth` 无 `prefers-reduced-motion` 降级 | 中 |
| P15 | `build.mjs:668-678` | 404 页复用 `page:'home'` 并输出指向首页的 canonical；无 `noindex` | 中（SEO） |
| P16 | `build.mjs:289-318, 427` | 4 个展品 `h2` 与部分小标题为 `build.mjs` 内硬编码三元表达式，不在 `content.mjs` → 双语维护分裂风险 | 中 |
| P17 | `content.mjs:77-78,95,97,136-138,190,191` | `h1Line1/h1Line2/pillarsEyebrow/pillarsLead/showcaseEyebrow/showcaseTitle/showcaseLead/quoteAuthor/agentEyebrow` 未被渲染 | 低 |
| P18 | `styles.css:1024-1035` | `.qr-card img` 220×220、`dialog` 用 `100vh`（移动端地址栏导致裁切），无 `dvh` | 低 |
| P19 | `styles.css:822-877` | FAQ 手风琴无展开/收起过渡，`+`/`−` 无旋转 | 低 |
| P20 | `styles.css:1124` | 断点 700px 与 `DESIGN.md` 记载的 720px 不一致 | 低 |

---

## 5. 关键决策点（开发前必须确认，未确认不得动工）

### D1. 首屏版式基准：采用 DESIGN.md 的「巨型叠压」，还是以现状为准反向修正 DESIGN.md？

- 现状实现：`h1 clamp(36px, 4.05vw, 58px)`、`line-height 1.18`、展台图独立成块**不叠压**、`h2 clamp(32px, 3.8vw, 52px)`。
- DESIGN.md 声明：`h1 clamp(58px, 10.5vw, 152px)`、`line-height 0.94/0.80`、标题 `z-index:2`、冰蓝展台 `margin-top:-52px` 与之叠压、`h2 clamp(38px, 5.4vw, 80px)`。
- **影响**：这是本次升级的视觉分水岭。走 DESIGN.md 会得到强烈的杂志封面感（视觉提升最大），但中文标题会占满首屏、LCP 元素变大、移动端需重新设计折行；反向修正 DESIGN.md 则几乎无视觉收益。
- **建议**：采纳 DESIGN.md 的叠压方向，但在移动端（≤700px）降级为「标题与展台分离、不叠压」，并把该例外写回 DESIGN.md。需拍板。

### D2. 是否启用 `content.mjs` 中已写好但未渲染的文案（showcase 区块、quoteAuthor、pillarsLead 等）？

- 这些字符串已存在于双语 `COPY` 中且成对，启用它们**不改文案**，但会让页面多出用户此前没见过的内容（例如 4 个展品的 A/B/C/D 标签、showcase 大标题）。
- **建议**：本次不启用（P17 仅做代码清理注释），避免「只改视觉」的要求被解读为改内容；如要启用，另开内容需求。

### D3. 是否需要暗色模式？

现状只有一套暖纸色，`theme-color` 固定 `#f5f4f0`。做暗色模式需要成对的深色令牌与 `color-scheme` 声明，属于独立工作量。
- **建议**：本次不做；但令牌层预留语义命名（`--surface`、`--surface-sunken`），使后续可低成本扩展。需拍板。

---

## 6. 组件级设计规范（开发直接照此实现）

### 6.1 新增语义令牌（只加令牌，不换主色）

```css
:root {
  /* 状态 */
  --state-hover: rgba(17, 17, 15, 0.045);
  --state-press: rgba(17, 17, 15, 0.10);
  --focus-ink: #11110f;
  --focus-halo: #f5f4f0;      /* 深色底上的内描边，解决 P3 */
  --danger: #8c2f26;
  --danger-bg: #f8e9e6;
  --success: #1f5e42;         /* 复用 --ok */
  --success-bg: #e5efe9;      /* 复用 --ok-bg */
  /* 动效 */
  --ease-editorial: cubic-bezier(0.2, 0.6, 0.2, 1);
  --dur-fast: 120ms;
  --dur-base: 180ms;
  /* 层级 */
  --z-header: 40;
  --z-drawer: 50;
  --z-modal: 60;
  /* 修正 */
  --ink-muted: #6a685f;       /* 解决 P11，需实测 ≥4.5:1 */
  --rule-strong: #9e9d97;     /* 强调分隔，用于表头与选中态 */
}
```

> 说明：`--ink-muted` 由 `#75736b` 调整为 `#6a685f` 是**唯一允许的色值微调**，目的是无障碍达标，视觉上几乎不可辨。若需求方要求「主色一字不改」，则改为仅在小字号场景使用 `--ink-soft`，二选一，见 9.3 待确认项。

### 6.2 统一状态矩阵（所有可交互元素必须齐备）

| 状态 | 视觉规则 | 实现要点 |
| --- | --- | --- |
| default | 静态令牌色 | — |
| hover | 仅变色 / 变底 / 变描边，**禁止位移、缩放、阴影抖动** | `background-color`、`border-color`、`color` 过渡 `var(--dur-base) var(--ease-editorial)` |
| focus-visible | 外环 `2px var(--focus-ink)` + `outline-offset:3px`；**深色底元素额外加 `box-shadow: 0 0 0 2px var(--focus-halo)`** | 全局规则 + `.btn-ink:focus-visible`、`.btn-hover` 特例 |
| active/pressed | 底色加深或 `opacity` 轻微降低（≤0.85），无位移 | `--state-press` |
| loading | 保留原尺寸，叠加 `aria-busy="true"`；≥150ms 才显现（避免闪烁）；**不得改变文本** | `[aria-busy="true"]` 样式 |
| error | `--danger` 文字 + `--danger-bg` 底 + `1px var(--danger)` 描边；`role="status"` 或 `aria-live="polite"` 播报 | 复制失败专用 |
| disabled | `opacity: .45`、`cursor: not-allowed`、`pointer-events: none` | 下载待跳转时短暂使用 |

### 6.3 焦点环修正（P3，全站生效）

```css
:focus-visible { outline: 2px solid var(--focus-ink); outline-offset: 3px; }
.btn-ink:focus-visible,
.site-footer .brand-link:focus-visible,
.nav-item:focus-visible {
  outline-color: var(--focus-ink);
  box-shadow: 0 0 0 2px var(--focus-halo);  /* 深底可见 */
}
```

### 6.4 按钮族（`.btn` / `.btn-ink` / `.btn-outline` / `.btn-hairline` / `.btn-sm`）

- 统一 `min-width` 以吸收复制态文案宽度变化（P2）：`.btn-sm[data-copy-target]{ min-width: 132px }`，`[data-copied-label]` 状态下 `min-width` 保持。中文「复制 SHA-256」与「已复制」宽度差最大，需在两条语言下各测一次。
- `height: 44px`（`btn-sm: 36px`）保持不变；`btn-sm` 触屏场景由父级 `@media (pointer: coarse)` 提升到 44px 命中区（用伪元素扩展热区，不改变视觉高度）。
- `:hover` 只做 `background-color`/`color`/`border-color`，禁止注释中已有的 "zero hover jitter" 被破坏。

---

## 7. 分页面改动方案

> 以下每条均标注：作用于哪条路由（ZH/EN 成对）、改哪个 DOM 节点、用哪个令牌/类名、交互与状态。

### 7.1 全局外壳（影响 8/8 路由）

#### G1. 页头 `.site-header` / `.nav-bar`
- **结构不动**，只在 `.nav-bar` 内加 `<a class="skip-link" href="#main">`（文案来自 `c.actions` 已有键？否——**新增文案会违反约束**，故用 CSS 视觉隐藏的图标 + `aria-label`，或直接放弃 skip-link，改由 `main` 加 `tabindex="-1"` 并依赖地标导航。**决策：不加 skip-link，改为 `main` 加 `id="main"` 与 `tabindex="-1"`，不引入可见文案**）。
- 当前页导航项加 `aria-current="page"`（由 `build.mjs` 的 `navItems`/`mobileNav` 生成时按 `is-active` 同步输出）。
- 品牌链接：`img` 的 `alt` 置空 `alt=""`（相邻已有文本 `Sip`/`细品`），修 P12。
- `nav-sep` 的 `—` 保持，但改为 `color: var(--rule)` 之外弱化为 `--rule-strong` 以提升分隔可辨识度。
- 状态：导航项 hover 现为「变色 + 下划线出现」，保留；focus-visible 使用 6.3；`is-active` 项 hover 需与 active 有区分（active 下划线常驻、颜色更深）。
- 吸顶策略：**不做 sticky**（避免与新 hero 叠压冲突，也避免移动端占屏）。保持 `position: relative; z-index: var(--z-header)`。

#### G2. 移动抽屉 `#mobile-drawer`
- 修 P4：把 `.mobile-drawer.is-open` 移入 `@media (max-width:700px)`。
- 修 P5（`site.js`）：
  - 打开时 `document.documentElement` 加 `data-drawer="open"`，关闭时移除；`aria-expanded` 同步。
  - `Esc` 关闭并把焦点还给 `.menu-toggle`。
  - 点击抽屉外部（`document` 捕获阶段，排除抽屉与按钮）关闭。
  - 菜单按钮图标在打开态切换为 `x`（`icons.mjs` 已有 `x`）——**仅换图标，不改文案**。
  - 视口拉宽到 `>700px` 时自动关闭并清理 `data-drawer`。
  - 抽屉内链接点击后不做 JS 拦截（整页跳转），但需在 `pagehide` 前保持 `aria-expanded` 不残留（页面卸载自然重置）。
- 状态：打开/关闭用 `--dur-base` 的 `height` 或 `opacity` 过渡；`prefers-reduced-motion` 下取消过渡。
- 触屏命中区：抽屉内 `.nav-item` 增加 `padding: 10px 0`（视觉上仅行高变化，无位移抖动）。

#### G3. 页脚 `.site-footer`
- 修 P7：`build.mjs:249` 的 `style="display:flex;gap:10px;flex-wrap:wrap"` → `.footer-actions`；`270` 行 `style="font-family:var(--font-mono)"` → `.footer-meta`。
- `.footer-top` 4 列在 960px 折为 2 列、700px 折为 1 列（保持现有）；列标题 `h4` 已有大写 `letter-spacing`，统一到 `.meta` 的字距令牌（0.07em）。
- 链接 hover 现为变色，补齐 focus-visible 与 `text-underline-offset`。
- `.footer-bottom` 增加 `border-top: 1px solid var(--rule)`？现状无分隔线，靠 `footer-top` 的下边框。建议保持，不加装饰。

#### G4. 弹窗 `dialog.sip-modal`（`#modal-reward` / `#modal-follow`）
- 修 P9/P18：
  - `.qr-card img { width: min(220px, 100%); height: auto; aspect-ratio: 1/1; }`
  - `dialog { max-height: min(calc(100vh - 48px), calc(100dvh - 48px)); }`（`dvh` 带 `vh` 回退，无依赖）。
- 加载/错误态（新增，全部复用现有结构）：
  - 打开弹窗时给 `img` 加 `.is-loading`（`background: var(--paper-soft)` + 伪元素细线骨架），`load` 事件移除。
  - `error` 事件：把 `img` 替换为 `.qr-fallback`（`--danger` 细描边 + `alt` 文本作为可读内容），**不新增文案**（用已有 `alt`）。
  - 失败时不要空转：`.qr-fallback` 使用 `min-height: 220px` 占位，防止布局塌陷。
- 关闭交互保持原生（Esc / 背景点击 / 关闭按钮）；补 `aria-labelledby` 已有；补打开后焦点落到关闭按钮（`showModal` 后 `closeBtn.focus()`）。
- 修 `site.js:17-21` 的回退分支：`dialog.close` 不存在时用移除 `open` 属性代替，不再直接调用。
- 打开动效：`::backdrop` 加 `opacity` 过渡，`dialog` 加 `opacity`+`translateY(6px)` 过渡；`@media (prefers-reduced-motion: reduce)` 下禁用。

### 7.2 Home（`/`、`/en/`）

#### H1. Hero 首屏（D1 决策后二选一）
- 方案 A（采纳 DESIGN.md 叠压）：
  - `.hero-title` → `clamp(58px, 10.5vw, 152px)`，`line-height: 0.94`（EN: 0.86），`letter-spacing: -0.04em`，`position: relative; z-index: 2`。
  - `.hero-head` 改为单列（标题独占），`.hero-lead` + `.hero-actions` 下移为 `.hero-head` 的次行（`grid-template-columns: 1fr`，`gap: 28px`，`align-items: start`）——注意这会改变现有 1.24fr/0.76fr 双列关系。
  - `.hero-stage` 加 `margin-top: -52px`，`padding: 72px 48px 26px`（为叠压后的标题留呼吸）。
  - 移动端 `≤700px`：取消 `margin-top` 负值，标题降为 `clamp(34px, 9vw, 48px)`，`line-height: 1.12`。
- 方案 B（以现状为准）：仅把 `DESIGN.md` 的 Typography 段改为实际值，`styles.css` 不动 hero 字号。
- 两方案共同项：
  - `.hero-eyebrow` 与 `.hero-stage-cap` 的字距统一到 `0.08em`（与 `.hero-spec-label` 对齐）。
  - `.hero-actions` 两个按钮在 375px 下 `flex-direction: column; align-items: stretch`（当前 `flex-wrap` 会出现孤行按钮）。
  - 首屏图：保留 `fetchpriority="high"`，补 `decoding="async"`（`build.mjs:351`）；`loading` 态用 `.hero-stage img` 的 `background: var(--paper-soft)` 占位，避免冰蓝底上出现白闪。
- 状态：hero 无 hover 元素（标题不可点），CTA 按钮走 6.2。

#### H2. `.hero-specbar`
- 4 格信息条。现状：首格无左内边距、末格无右边距、中间有 `border-right`。
- 改动：`border-top: 1px solid var(--rule-strong)`（强调顶部），底部保持 `--rule`；`.hero-spec-val` 字号 13.5→14px，`font-weight: 500` 保持。
- 960px 折 2×2（已有）、700px 折 1 列（已有）但需要修「`:not(:first-child)` 全部加 `border-top`」在 2×2 时的双线重叠 → 改用 `gap` + 伪元素分隔，或明确按 `nth-child` 处理。
- 无交互态。

#### H3. 4 个展品 `article.project`（`#work`）
- 栅格保持 `0.35fr / 1fr; gap: 84px`；`.project-meta` 保持 `position: sticky; top: 40px`。
- 修 P8 并升级：`.index-row` 与 `.project` 均加 hover 反馈（仅 `article.project:hover .visual-plate` 加 `border-color: var(--rule-strong)`，**不加位移与阴影**）。
- `.visual-plate` 四套渐变保持不变（DESIGN.md 与实现仅 plate-04 起点色有 2 个 hex 差异，统一为 DESIGN.md 的 `#c4ced6 → #eae8e2`，并把该值提为令牌 `--plate-slate`、`--plate-slate-end`）。
- 展品图 `.visual-plate img` 的 `box-shadow` 与 `border` 保留（这是「展品悬浮感」来源），但阴影改为令牌 `--shadow-plate: 0 22px 54px -22px rgba(17,17,15,.28)`，`--shadow-stage: 0 24px 64px -26px rgba(17,17,15,.24)`。
- `.plate-secondary` 现有 `padding:8px` + 白底，与主图视觉层级不清：改为 `border-color: var(--rule)`、`box-shadow: none`（次级不投影），保持白底。
- 标题 `h2` 走 DESIGN.md 的 `clamp(38px, 5.4vw, 80px)`（若 D1 选方案 A）；EN 分支需同步（现有 `html[lang="en"] .project h2`）。
- 加载态：`.visual-plate img` 加 `background: var(--paper-soft)`；`loading="lazy"` 保持。
- 修 P16 风险提示：这 4 个 `h2` 与 meta 行是 `build.mjs` 内硬编码，**任何文字层面的调整都必须同时改 zh 与 en 两个三元分支**；本次不调整文字。

#### H4. 模块目录 `.index-table` + `.metrics-row`
- 修 P8：`.index-row:hover { background: var(--state-hover) }`（过渡已存在，直接生效）。
- `.index-row` 栅格 `56px 220px 1fr`：在 960px 折为 `44px 1fr` + `.index-text` 跨列（已有）；700px 下 `.index-title` 与 `.index-text` 需检查 2 行挤压。
- `.metric-val` 走 DESIGN.md 的 `clamp(30px, 3.2vw, 44px)` 保持；`.metric-label` 用 `--ink-muted`（本次已提对比度）。
- 无交互态。

#### H5. About 宣言 `.about-grid`
- `.about-statement` 使用 `--font-editorial`（LXGW WenKai），EN 分支切 `--font-serif`（已有）。
- 修 P7：`build.mjs:423` 的 `style="margin-top:32px"` → `.actions-spaced`。
- 宣言块左侧 `.meta` 的 `<strong>` 与 `<span>` 结构保持；`<strong>` 加 `letter-spacing: .08em`。

#### H6. Agent 交接卡 `.agent-card`
- 结构保持（`head / pre / foot`）。视觉升级：
  - `.agent-pre` 加 `tab-size: 2`，`max-height: 320px; overflow: auto`（长提示词在移动端会撑破首屏），并给滚动区加 `overscroll-behavior: contain`。
  - `.agent-card-foot` 的 `editorial-link` 补 `text-underline-offset: 3px`。
- 复制按钮走第 8 节状态机（重点是 P1 修复）。
- 复制按钮在窄屏：`.agent-card-head` 已 `flex-wrap: wrap`，需给按钮 `margin-left:auto`。 

### 7.3 Features（`/features/`、`/en/features/`）

#### F1. `.sub-hero`
- `h1 clamp(44px, 7.2vw, 108px)`、`line-height 0.98`、`letter-spacing -0.045em` 保持（这是当前站点最接近 DESIGN.md 的地方）。
- 修 P7：`build.mjs:626` 的 `style="margin-bottom:28px"` → `.sub-hero-lead` 类。
- 中文长标题在 700px 下会与 `lead` 贴太近：`h1 { margin: 18px 0 24px }` 在移动端改为 `0 0 20px`。

#### F2. 6 个 `.project` 区块
- 每个区块结构：`.meta.project-meta`（`<strong>索引 / ID</strong>` + subtitle）+ `h2` + `ul.detail-list` + 可选 `.visual-plate`。
- `.detail-list li` 当前 `padding:16px 0`，无图标无编号。升级为「细线分隔 + 首行悬挂的序号」：用 `counter` 复用现有 `--font-mono` 12.5px（与 `.step-list` 的 `01` 风格一致），**不新增文案**。
- `.visual-plate` 在 features 页只有单图，且 `plates` 数组按 `idx % 6` 轮换 4 种渐变 → 与 Home 的「1 图 1 色」语义不一致。统一为：相同内容池用同色（`rss→ice`、`media→ochre`、`ebooks→pine`、`ai→rose`、`cards→ochre`、`foryou→ice` 保持现状即可，仅把映射写成具名对象，便于测试核对）。
- 锚点 `#rss/#media/#ebooks/#ai/#cards/#foryou` 必须保留（外链可能引用）。
- hover：`article.project` 整体不加 hover；仅链接与按钮有态。

#### F3. `.kbd-list`
- `kbd` 元素现有 `border: 1px solid var(--ink)` + `--paper-soft` 底，视觉重量偏重。升级：`border-color: var(--rule-strong)`、`box-shadow: 0 1px 0 var(--rule-strong)` 模拟键帽厚度（静态，不随 hover 动）。
- `.kbd-row` 的 `justify-content: space-between` 在 700px 下会让长描述与 `kbd` 挤压：改为 `grid-template-columns: 1fr auto; align-items: start`，`kbd` 允许换行 `white-space: normal`。
- 无 hover/loading/error。

#### F4. 底部 `.about-grid` 下载引导
- 结构同 H5，`h2` 标题来自 `h.closingTitle`；按钮指向 `/download/`。
- `.meta` 中 `DOWNLOAD` + `Sip v{version}` 保留（版本由 `RELEASE.version` 注入，本次不改值）。

### 7.4 Download（`/download/`、`/en/download/`）

#### D1p. `.dl-panel`（核心转化区）
- 修 P7：`build.mjs:558` 内联 `style="font-family:var(--font-serif);font-size:28px;..."` → `.dl-title`（令牌化字号 `clamp(24px, 3vw, 30px)`）。
- `.dl-tags` / `.dl-tag`：`border-color: var(--rule-strong)`，mono 12px 保持。
- 按钮组：主按钮 `.btn-ink` + 次按钮 `.btn-outline`（外链）。主按钮 hover 现为 `#2b2a26` 硬编码 → 改 `--ink-hover` 令牌（`#2b2a26`）。
- **下载点击态**：`data-track-click` 保持事件名不变；点击后按钮进入 `[aria-busy]` + `disabled`（6.2），若 800ms 内未离开页面则恢复（处理浏览器拦截弹窗或用户取消）。此状态**不改变任何文案**，只加 `cursor: progress` 与 `opacity: .7`。
- `.sha-panel`：`background: var(--paper-soft)`、`border: 1px solid var(--rule)` 保持；`.sha-code` 的 `word-break: break-all` 保留（长哈希必须可断）。
- `.honest-note`（`--ice` 底）保持，作为「安装与更新」提示；`h3` 字号 14.5→15px。
- P9 相邻问题：`.sha-row` 在 375px 下 `code` 与复制按钮会挤压 → `flex-direction: column; align-items: stretch`。

#### D2p. `.step-list`
- `counter` 生成 `01…04`，`grid-template-columns: 48px 1fr`。升级：序号列改为 `--ink-muted`（现为 `--ink`），`li` 的 `padding` 20px→22px 增大呼吸。
- 修 P7：`build.mjs:554` 的 `style="font-size:13.5px;padding:12px 0"`（OTA 列表）→ `.detail-list.is-compact`；`553` 的 `style="margin-top:16px"` → `.detail-list.is-tight`。
- 无交互态（纯内容）。

#### D3p. Agent 交接卡
- 复用 H6 的 `.agent-card`，同一套复制状态机；`suffix` 参数保证 `id` 不冲突（`agent-prompt-zh-dl`）。

### 7.5 FAQ（`/faq/`、`/en/faq/`）

#### Q1. `.sub-hero` 提问按钮
- `a.btn.btn-outline.btn-sm` 保持不变；补 `rel="noopener noreferrer"`（已有）与 focus-visible。

#### Q2. `.faq-list` 手风琴
- 修 P10/P19：
  - `.faq-item[open] .faq-plus` 变为 `−`：用 CSS `content` 或 `transform: rotate(45deg)` 把 `+` 旋转成 `×`？——**旋转 45° 会变成 ×，语义是关闭**，可接受且无需额外字符；推荐 `rotate(45deg)`，`transition: transform var(--dur-base)`。
  - `details` 内容展开过渡：`details[open] .faq-answer` 用 `@keyframes` 淡入 + `max-height` 不做绝对值动画（避免测量），仅 `opacity` + `translateY(2px)`，`prefers-reduced-motion` 下禁用。
  - `summary` 的 `:focus-visible` 需要单独写（`summary` 默认 `list-style:none` 后焦点环仍在，但 `outline-offset` 需为 `-2px` 以免被 `border-bottom` 裁切）。
- 保持：前 2 条默认 `open`（`idx < 2`），这是 JSON-LD `FAQPage` 与可见内容一致性的保障，**不得改为全部收起**（Google 要求结构化数据内容对用户可见）。
- 8 条问题的 `id`（`free/platform/gatekeeper/ai-setup/privacy/subcast/auto-gen/update`）必须保留。
- 移动端：`.faq-answer { padding-left: 0 }` 已有；`.faq-q-wrap` 的 `gap: 18px` 在 375px 下缩为 `10px`。

### 7.6 404（`/404.html`）

- 视觉与 `sub-hero` 对齐，不新增文案。
- 修 P15（需确认，见 9.3）：`renderNotFound` 目前 `page: 'home'` 导致 canonical 指向首页。建议改为传入一个不产生 `hreflang` 冲突的独立描述，或至少给 404 输出 `<meta name="robots" content="noindex">`。**这会改动 SEO 输出，属于「SEO 不受影响」的例外，必须由需求方确认后再做**；未确认则本次不动，仅在风险中登记。

---

## 8. 交互流程与状态机

### 8.1 复制（最高优先级，修 P1）

目标节点：首页/下载页的 Agent 卡按钮（`data-copy-target`）、下载页 SHA 按钮（`data-copy-target="dmg-sha256"`）。

```
点击
 ├─ 取文本：data-copy-text 优先，否则 #target 的 textContent → 空则 return（保持静默，不改文案）
 ├─ 置 aria-busy=true；≥150ms 才显示 loading 视觉（定时器）
 ├─ 分支 1：navigator.clipboard.writeText
 │    ├─ resolve → success
 │    └─ reject  → 分支 2
 └─ 分支 2：fallbackCopy() 返回 boolean
      ├─ true  → success
      └─ false → error
success：label 变 data-copied-label、加 .is-copied、aria-live 播报、2s 后复原
error  ：加 .is-copy-failed、加 --danger 样式、aria-live 播报「复制失败」类提示
         并且**自动选中**目标文本（SHA 用 Range 选中 #dmg-sha256；Agent 提示词用 pre 的 select），
         让用户可直接 ⌘C；不得出现任何「已复制」字样
```

约束：
- `fallbackCopy` 必须**返回 `document.execCommand('copy')` 的真实布尔值**，并在 `try/catch` 中捕获异常返回 `false`。
- 成功后 2s 复原，若期间再次点击需 `clearTimeout`（现有逻辑保留）。
- 错误态不会在 2s 后自动消失（避免用户错过），需在用户下一次点击或页面滚动时复位。
- **验收三条**：①主接口成功；②主接口被拒但 fallback 成功；③两者都失败 → 必须走 error 且可手动复制。中英文各测一遍（团队红线）。

### 8.2 弹窗

```
触发（data-modal-open）
 └─ showModal()（不支持则 setAttribute('open')）→ 焦点移到 .modal-close → track('open-'+id)
关闭：Esc（原生）| 背景点击（ev.target === dialog）| .modal-close
 └─ 移除 open → 焦点回到触发按钮 → 允许页面滚动
```

异常：`dialog` 元素不存在 → 静默 return（现有逻辑）；`showModal` 抛错（已在 modal 打开状态）→ catch 后不做二次打开。

### 8.3 移动抽屉

见 G2，状态：`closed → open → closed`，受 `aria-expanded`、`html[data-drawer]`、Esc、外点、resize(>700px) 五个条件驱动。

### 8.4 FAQ 手风琴

原生 `<details>`，无 JS。状态由 `[open]` 属性驱动，视觉联动 `.faq-plus` 旋转与答案淡入。键盘：`Enter/Space` 由浏览器提供，`Tab` 聚焦 `summary`。

### 8.5 图片加载（弹窗二维码、展台图、展品图）

```
初始：容器有 --paper-soft 占位（避免白闪/冰蓝底破洞）
load：移除占位
error：显示 .img-fallback（细描边 + alt 文本），占位高度保持
```

---

## 9. 验收标准

### 9.1 内容与 SEO 保真（阻断项）

| 编号 | 用例 | 通过标准 |
| --- | --- | --- |
| C1 | 改造前后各执行一次 `npm run build`，分别保存到 `/tmp/dist-before`、`/tmp/dist-after` | 两目录均生成 8 个 `index.html` + `404.html` + `llms.txt` + `sitemap.xml` + `robots.txt` + `manifest.webmanifest` |
| C2 | 对 8 页做「去标签纯文本」比对（如 `sed -e 's/<[^>]*>//g'` 后 `diff`） | 差异为空；若仅空白差异，需逐条确认 |
| C3 | 对 8 页提取 `title`/`description`/`canonical`/`hreflang`×3/`og:*`/`twitter:*` | 与改造前逐字节一致 |
| C4 | 对 Home 与 FAQ 提取 `<script type="application/ld+json">` 内容并 `JSON.parse` 后深度比对 | 完全一致（`FAQPage` 的 8 组 Q/A 一份不少） |
| C5 | 检查所有锚点 `#work` `#about` `#agent-handoff` `#rss` `#media` `#ebooks` `#ai` `#cards` `#foryou` 与 FAQ 的 8 个 `id` | 全部存在且可跳转 |
| C6 | 检查 `RELEASE` 相关输出 | `v0.2.0`、`98.8 MB`、SHA-256、下载链接与改造前一致 |
| C7 | `npm run check:analytics` | 8 条路由全部 `OK` |
| C8 | `llms.txt` | 内容与改造前一致 |

### 9.2 交互（阻断项）

| 编号 | 用例 | 通过标准 |
| --- | --- | --- |
| I1 | 复制 · 正常（Chrome/Safari，https 或 localhost） | 按钮显示「已复制 / Copied」，剪贴板内容与目标文本**逐字符**一致，2s 后复原 |
| I2 | 复制 · 主接口被拒（DevTools 覆写 `navigator.clipboard.writeText` 为 reject） | fallback 生效，显示成功，剪贴板内容正确 |
| I3 | 复制 · 双失败（再覆写 `document.execCommand` 返回 false） | **不得出现「已复制」**；出现错误态；目标文本被选中可手动 ⌘C |
| I4 | 中文页与英文页分别执行 I1–I3 | 6 组全通过（团队红线，缺一不可） |
| I5 | 弹窗 · 三种关闭方式 | Esc / 背景 / X 均关闭；关闭后焦点回到触发按钮 |
| I6 | 弹窗 · 二维码图片 404（本地临时改名） | 显示占位回退，无布局塌陷，无空白框 |
| I7 | 抽屉 · 手机端开合 | 打开后 `aria-expanded=true`；Esc 关闭且焦点回按钮；点外部关闭 |
| I8 | 抽屉 · 打开后拉宽到 1280px | 抽屉自动消失，桌面端无残留面板 |
| I9 | FAQ · 点击前两条与后六条 | 展开/收起正常，`+` 有旋转，默认前 2 条展开 |
| I10 | 键盘全站走查（Tab/Shift+Tab/Enter/Space/Esc） | 焦点顺序合理，无焦点丢失，深色按钮焦点环可见 |
| I11 | `prefers-reduced-motion: reduce` | 无平滑滚动、无弹窗位移、无淡入 |
| I12 | 下载按钮点击 | 触发一次 `download-dmg-*` 事件，按钮短暂 pending 后恢复，不产生重复事件 |

### 9.3 视觉与响应式

| 编号 | 用例 | 通过标准 |
| --- | --- | --- |
| V1 | 视口 320 / 375 / 414 / 768 / 1024 / 1440 / 1920 | 无横向滚动条（`document.scrollingElement.scrollWidth <= clientWidth`） |
| V2 | 320px 打开两个弹窗 | 二维码不溢出、内容可滚动 |
| V3 | 中英文逐页并排截图比对 | 英文无 CJK 回退丑化（标题、正文、`kbd`）；中文无英文断行孤字 |
| V4 | 对比度抽检（`--ink-muted` 小字、`.dl-tag`、`.faq-idx`、`.hero-stage-cap`） | 正文 ≥4.5:1，UI ≥3:1 |
| V5 | `DESIGN.md` ↔ `styles.css` 对照表 | 令牌、字号、栅格、间距、断点逐行一致（含本次把 700→720 的取舍写回文档） |
| V6 | 悬停稳定性 | 任何 hover 均不出现位移/缩放/阴影抖动 |
| V7 | 触屏目标 | 所有可点元素命中区 ≥44×44px（`btn-sm` 用伪元素扩展） |
| V8 | 首屏 LCP | 移动端 LCP 元素为 hero 图（方案 B）或 h1（方案 A），实测不劣于基线 200ms 以上 |

### 9.4 发布元数据一致性（只提醒，不修改）

上线前需人工核对，任何一项不匹配必须停下：

- `RELEASE.version` / `build` / `date` 与 GitHub Release `v0.2.0`（build 6，2026-12-12）一致。
- `RELEASE.dmgSha256` 与真实 DMG 的 `shasum -a 256` 结果一致。
- `RELEASE.dmgSize` 与产物实际大小一致。
- `RELEASE.dmgVersionedUrl` / `dmgLatestUrl` / `releaseUrl` 可访问。
- `/llms.txt` 中的版本、哈希、体积与 `content.mjs` 一致（同源生成，改一处即同步）。
- **本次升级不允许改动以上任何字段**；如发现不一致，登记为独立缺陷，不在本次修复。

---

## 10. 风险与待确认问题

### 10.1 风险

| 编号 | 风险 | 影响 | 缓解 |
| --- | --- | --- | --- |
| R1 | D1 若选「巨型叠压」，中文标题在 320–375px 会严重折行，可能需要压缩字号，从而又偏离 DESIGN.md | 视觉返工 | 先在 375/414 出两版静态稿对比；把移动端例外写进 DESIGN.md |
| R2 | `build.mjs` 内硬编码双语串（P16）在改结构时容易被只改一种语言 | 双语不一致 | 改动清单里对每处标注「zh/en 双改」，并在 C2 用例中逐页比对 |
| R3 | 复制错误态属新增可见状态，可能被误认为「改文案」 | 需求偏差 | 错误文案复用 `c.actions` 与 `data-*` 属性，不新增 `COPY` 键；若必须新增提示语，先报需求方 |
| R4 | 外部字体（Google Fonts + zeoseven）为渲染阻塞资源，升级后若加大字号会放大 FOUT 观感 | 首屏跳动 | 保留现有 `preconnect`；`font-display` 由服务端控制，本地不改；在 V8 中实测 LCP |
| R5 | `is-copied` 使用 `!important` 覆盖，新增错误态可能与成功态权重打架 | 状态错乱 | 改为 `.is-copied`/`.is-copy-failed` 互斥的类切换，去掉 `!important` |
| R6 | 移动抽屉修复涉及 `document` 级事件，可能影响弹窗背景点击 | 交互冲突 | 抽屉与弹窗共用「外点关闭」判定，需统一 `ev.target.closest('[data-modal-open], .menu-toggle')` 排除逻辑 |
| R7 | 现有 `transition: background-color` 等过渡在低端机上叠加过多 | 掉帧 | 只过渡颜色类属性，禁止 `height`/`width` 过渡（抽屉用 `grid-template-rows` 或直接显隐） |
| R8 | `npm run build` 会 `rmSync(dist)`，基线对比必须在构建前备份 | 无法证明内容未变 | 建立「先备份 `/tmp/dist-before`」为流程第一步 |

### 10.2 待确认问题（需需求方逐条答复）

1. **D1 首屏基准**：采用 DESIGN.md 的巨型叠压（改动大、视觉收益大），还是以现状为准反向修正 DESIGN.md？
2. **D2 未渲染文案**：是否允许把 `content.mjs` 中已存在但未渲染的 `showcases`/`quoteAuthor`/`pillarsLead` 等接入页面？（默认：不接入）
3. **D3 暗色模式**：确认本次不做？
4. **`--ink-muted` 色值微调**（`#75736b` → `#6a685f`）是否接受？若不接受，改为「小字号场景改用 `--ink-soft`」，但视觉层级会变弱。
5. **404 页 `noindex`**（P15）：是否允许？这会改变 SEO 输出，与「SEO 不受影响」字面冲突，需明确豁免。
6. **复制错误态提示语**：是否允许新增一句极短提示（如「复制失败，请手动选择」）？当前方案在不新增文案前提下只能靠颜色 + `aria-live`，视觉可读性偏弱。
7. **触屏命中区扩展**（`btn-sm` 36px → 44px 命中）：用伪元素扩展（视觉不变）是否可接受？
8. **`AGENTS.md` / `DESIGN.md` 文档更新**是否纳入本次交付（仓库协议要求 src 变更时更新头部）？

---

## 11. 实施顺序建议（交开发）

1. **基线固化**：`npm run build` → 备份 `/tmp/dist-before` → 截图 8 页 × 3 视口 → 记录 Lighthouse 基线。
2. **令牌与全局层**：6.1 新增令牌 → 6.3 焦点环 → `prefers-reduced-motion` → 删除内联样式改类（P7）。
3. **交互修复**（独立可验证）：复制状态机（P1/P2/R5）→ 抽屉（P4/P5）→ 弹窗（P9/P18 + 加载/错误）→ 删除 showcase 死代码（P6）。
4. **按页版式**：Home → Features → Download → FAQ → 404。
5. **验收**：执行 9.1 → 9.2 → 9.3，产出验收报告；9.4 由发布负责人人工核对。
6. **文档**：`DESIGN.md` 与实际值对齐、`src/AGENTS.md` 头部按协议更新（如确认纳入）。

> 开发注意：`build.mjs` 用 `src/styles.css`、`src/site.js` 的 SHA-256 前 8 位做资源版本号（`build.mjs:20-24`），改样式后版本号自动变，**不要手写或覆盖 `dist/` 中的文件**。

---

## 12. 交付物位置

- 本方案：`product/visual-ux-upgrade-plan.md`（工作区内，未提交、未部署）
- 本阶段不产出代码改动；仓库代码保持原状。
