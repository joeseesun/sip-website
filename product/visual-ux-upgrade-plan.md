# Sip 官网视觉与体验升级 — 产品方案

> 版本：v1.1（2026-12-13）
> 负责人：产品经理
> 状态：**D1 已拍板**（DESIGN.md 以代码现状为准修正；视觉提升移出本次范围）。待确认 D2–D6 后交开发实施第一阶段；D7 属第二阶段决策。
> 结构：**第一阶段**=基线对齐 + 体验/无障碍缺陷修复（本方案详细展开）；**第二阶段**=视觉升级（本方案只保留边界与前置条件，不展开）
> 硬约束：8 条路由不变、中英文案逐字不变、不新增 npm 依赖、SEO 元信息与 JSON-LD 不受影响、不触碰 `RELEASE.*` 发布元数据

---

## 0. v1.1 变更说明

| 项 | v1.0 | v1.1 |
| --- | --- | --- |
| 首屏版式 | 待决策（D1 二选一） | **已拍板**：以代码现状为准，DESIGN.md 改为现值；不叠压、不加字号 |
| 阶段划分 | 单阶段混合 | 拆为两阶段；第一阶段不含任何视觉升级项 |
| DESIGN.md | 只指出「存在漂移」 | **逐条列出需改条目与现值**（第 4 节，可直接照表改文档） |
| 验收用例 | 一套 28 条 | 按阶段重新划分（第 9 节），第二阶段只保留门禁 |
| 视觉类缺陷（hover、键帽、令牌化字号等） | 在第一阶段 | 全部移入第二阶段边界清单（第 10 节） |

---

## 1. 目标与成功定义（第一阶段）

### 1.1 背景

站点是「Paloma Index 编辑画廊」风格，令牌、栅格、非对称版式已成型。本次不追求视觉观感变化，只解决两类确定性问题：

1. **文档与实现不一致**：`DESIGN.md` 描述的巨型衬线标题、冰蓝展台叠压关系，在 `styles.css` 中从未实现（实际 `clamp(36px, 4.05vw, 58px)`、`line-height 1.18`、`.hero-stage` 独立顺排）。代码注释自身也矛盾：文件头写 "overlapping"，hero 区块注释写 "Zero Overlap"。后果是设计与开发对「基准」认知分裂，后续任何视觉迭代都会建在错误地基上。
2. **可感知的体验与无障碍缺陷**：复制失败会误报成功（违反团队红线）；深色按钮焦点环不可见；移动抽屉存在跨断点残留 bug；320px 下弹窗内容溢出；小字号元信息对比度不足 AA。

### 1.2 第一阶段目标（可衡量）

| 目标 | 衡量方式 |
| --- | --- |
| 文档即事实 | `DESIGN.md` 的每个数值都能在 `styles.css` 中找到唯一对应，对照表差异为 0 |
| 状态不再说谎 | 复制三场景（成功 / 主接口失败但备用成功 / 两者都失败）行为正确，双语各测；失败绝不出现「已复制」 |
| 键盘可达 | 深色按钮焦点环可见；抽屉可用 Esc 关闭且焦点回归；全站无焦点丢失 |
| 小屏不破 | 320/375/414 无横向滚动；弹窗内容不溢出 |
| 内容零变更 | 8 条路由渲染纯文本与基线完全一致 |
| SEO 零影响 | 每页 `title`/`description`/canonical/hreflang/OG/Twitter/JSON-LD 与基线逐字节一致 |
| 观感零变更（除白名单） | 截图对比中，除第 3.4 节「允许的可见变化」外无差异 |

### 1.3 成功定义

一句话：**改完之后，用户在正常路径上感觉不到变化；在异常路径上，第一次感觉到「这个站是可靠的、并且能被键盘和小屏正常使用」。**

---

## 2. 目标用户与使用场景

| 用户 | 场景 | 关键诉求 | 第一阶段对应 |
| --- | --- | --- | --- |
| **A. 好奇的首次访客** | 5 秒判断「值不值得下载」 | 首屏信息可信、下载无歧义 | 不变（视觉升级属第二阶段） |
| **B. 已决定下载的技术型用户** | 核对哈希、复制命令给 AI Agent | 复制成功/失败状态必须真实 | P1/P2：复制状态机、错误态、手动复制兜底 |
| **C. 中文创作者 / 移动端用户** | 微信内打开、窄屏浏览、展开 FAQ | 不横向滚动、展开项状态可感知 | P4/P5 抽屉、P9/P18 弹窗、P10 FAQ 状态 |
| **D. 海外英文用户** | 阅读 `/en/*` | 英文版式不塌陷、无中文残留 | 双语逐页回归（U/A 用例按双语执行） |
| **E. 键盘 / 读屏用户** | 全键盘浏览、听读屏播报 | 焦点可见、状态可播报、语义正确 | P3 焦点环、P11 对比度、P12 alt、P13 aria-current、P14 减动效 |
| **F. AI Agent / 机器读者** | 抓取 `/llms.txt`、解析 JSON-LD | 结构化数据与可见内容一致 | C4：JSON-LD 深度比对不动摇 |

**主路径**：Home → 4 张展品 → Download → 复制 SHA-256 或直接下载。
**异常路径（本次重点）**：剪贴板被拒（http 环境 / Safari 限制 / 权限拒绝 / 双接口均失败）→ 必须显式失败并允许手动复制。

---

## 3. 范围

### 3.1 第一阶段在范围内

1. **DESIGN.md 基线对齐**（纯文档，不动 CSS）：按第 4 节表格把错误条目改为代码现值，并补录代码已实现但文档缺失的几何量。
2. **复制状态机**（P1/P2/R5）：修复误报成功、失败兜底、宽度抖动、`aria-live` 播报。
3. **焦点可见性**（P3）：深色底元素焦点环。
4. **移动抽屉**（P4/P5）：跨断点残留、Esc 关闭、外点关闭、图标切换、焦点回归。
5. **弹窗**（P9/P18 + 图片加载/失败态）：320px 溢出、`dvh`、二维码加载占位与失败回退、焦点落位。
6. **对比度**（P11）：`--ink-muted` 用于 11–12px 小字的部分达到 AA（**需 D3 确认**）。
7. **语义与减动效**（P12/P13/P14）：品牌图重复 alt、`aria-current="page"`、`main` 可聚焦、`prefers-reduced-motion` 降级。
8. **FAQ 状态可感知**（P10）：展开/收起时指示符状态不同（最小改动，非视觉重设计）。
9. **可选清理**（P6）：删除无 DOM 的 showcase 标签页死代码（不影响验收）。

### 3.2 第一阶段明确不做

| 不做 | 归属 |
| --- | --- |
| hero 字号/行高/叠压、`h2`/宣言字号升级、展台与展品图的投影与层级、plate 渐变令牌化 | 第二阶段 |
| 任何 hover 视觉增强（`.index-row` 悬停底色、展品描边、按键帽厚度） | 第二阶段 |
| 内联样式令牌化（P7，零视觉 delta 的结构整理） | 第二阶段前置 |
| 页面锚点、`data-*` 钩子、类名更名 | 永远不做（破坏外链与脚本） |
| 任何中英文案（含 `COPY` 与 `build.mjs` 内硬编码双语串） | 永远不做 |
| 路由、URL、SEO 标签、JSON-LD schema 字段 | 永远不做 |
| `RELEASE.version`/`build`/`date`/`dmgSha256`/`dmgSize`/`tarSha256`/下载链接 | 永远不做（只核对，见 8.5） |
| 404 页 `noindex`（P15） | 暂缓：属 SEO 输出变更，需单独立项审批 |
| 未渲染文案启用（P17）、双语串归位 `content.mjs`（P16） | 第二阶段前置 |
| 暗色模式（D7）、字体自托管、图片重生成、`srcset` | 第二阶段或更后 |
| 引入框架/构建工具/预处理器/字体或动画库 | 永远不做 |
| 部署、提交、推送、手改 `dist/` | 本阶段只出方案 |

### 3.3 两阶段边界（一句话）

- **第一阶段**：让文档与现实一致，并让异常路径变可靠。**用户不应感觉「变好看了」。**
- **第二阶段**：让页面更像一本杂志。**需要新的设计出稿、性能预算与独立排期。**

### 3.4 第一阶段允许的可见变化（白名单，QA 据此判定「有无越界」）

| 变化 | 位置 | 为什么必须可见 | 视觉幅度 |
| --- | --- | --- | --- |
| 深色按钮出现双层焦点环 | 所有 `.btn-ink` | 否则焦点不可见 | 仅键盘操作时出现 |
| 复制失败时按钮变红并出现可读提示 | Agent 卡、SHA 面板 | 否则用户在骗自己 | 仅失败路径 |
| 复制成功时按钮宽度不跳 | 同上 | 消除抖动 | 宽度固定 |
| 抽屉在 ≤700px 才有展开形态 | 页头 | 修复 bug | 桌面端抽屉彻底消失 |
| 抽屉按钮打开时图标由「三条线」变「叉」 | 页头移动端 | 状态可感知 | 图标替换 |
| 弹窗二维码按容器宽度收缩 | 320–375px | 否则溢出 | 仅窄屏 |
| FAQ 指示符随展开旋转 45° | FAQ 8 条 | 状态可感知 | 展开时 |
| `--ink-muted` 小字略深（若 D3 通过） | 全站元信息 | 达到 AA | 肉眼几乎不可辨 |

**除上表外，任何可见差异都视为越界，需回退。**

---

## 4. DESIGN.md 需要修改的条目与现值（可直接照表改文档）

> 原则：**只改 DESIGN.md 去描述代码，不改 CSS 去迁就文档**。下表「现值（代码）」列即应写入 DESIGN.md 的最终文字。

### 4.1 容器与栅格

| # | DESIGN.md 现有表述 | 现值（代码，应改成） | 出处 |
| --- | --- | --- | --- |
| D-01 | Main wrapper `min(1160px, 84vw)`，`92vw` on mobile `<= 720px` | `min(1160px, 84vw)`；`≤960px` 时 `min(1160px, 90vw)`；`≤700px` 时 `92vw` | `styles.css:74-77, 1079-1082, 1124-1127` |
| D-02 | 断点只有 `720px` | 断点两档：`960px`、`700px`（全文 `720px` 一律改 `700px`） | `styles.css:1079, 1124` |
| D-03 | 未记载 | 补录：`.hero-head` `grid-template-columns: 1.24fr 0.76fr; gap: 52px; align-items: end; padding-bottom: 34px` | `styles.css:293-299` |
| D-04 | 未记载 | 补录：`.hero-specbar` 4 列等宽，`border-top: 1px solid var(--ink)`、`border-bottom: 1px solid var(--rule)`；960px → 2 列，700px → 1 列 | `styles.css:339-359, 1090-1101, 1141-1151` |
| D-05 | 未记载 | 补录：`.project` / `.asymmetric` / `.about-grid` 均为 `0.35fr 1fr; gap: 84px`；`.project` 块间距 `margin-bottom: 136px`（960px 下 `84px`） | `styles.css:408-423, 494-499, 560-565, 1105-1107` |
| D-06 | 未记载 | 补录：`.index-row` `56px 220px minmax(0,1fr)`，`padding: 26px 0`；960px 下 `44px 1fr` 且 `.index-text` 跨列 | `styles.css:505-513, 1111-1117` |
| D-07 | 未记载 | 补录：`.metrics-row` 4 列 `gap: 32px`；960px → 2 列，700px → 1 列 | `styles.css:535-542, 1118-1121, 1164-1168` |

### 4.2 调色板

| # | DESIGN.md 现有表述 | 现值（代码，应改成） | 出处 |
| --- | --- | --- | --- |
| D-08 | Plate 04（mist slate）`linear-gradient(145deg, #c4ced6, #eae8e2)` | `linear-gradient(145deg, #c2ccd6, #eae9e4)` | `styles.css:472-474` |
| D-09 | Metadata ink `--ink-muted`: `#75736b` | `#75736b` **→ 若 D3 通过则改 `#6a685f`**（两处必须同改，否则再次漂移） | `styles.css:17` |
| D-10 | 未记载 | 补录：`--paper-deep: #e3e0d7` 已定义但全站未使用（建议在文档标注「预留，当前无引用」） | `styles.css:14` |
| D-11 | 未记载 | 补录：`--ok: #1f5e42`、`--ok-bg: #e5efe9` 仅用于复制成功态 `.is-copied` | `styles.css:22-23, 1072-1076` |

### 4.3 字体栈

| # | DESIGN.md 现有表述 | 现值（代码，应改成） | 出处 |
| --- | --- | --- | --- |
| D-12 | `--font-sans`：`"Noto Sans SC", "Helvetica Neue", Arial, sans-serif` | `"Noto Sans SC", "Helvetica Neue", -apple-system, BlinkMacSystemFont, Arial, sans-serif` | `styles.css:26` |
| D-13 | `--font-mono`：`"JetBrains Mono", ui-monospace, Menlo, monospace` | `"JetBrains Mono", "SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace` | `styles.css:27` |
| D-14 | 未记载 | 补录：字体由两处外链样式表加载（Google Fonts `css2` + `fontsapi.zeoseven.com/292`），`preconnect` 已配置 | `build.mjs:188-191` |

### 4.4 字号与排版（本次核心修正）

| # | DESIGN.md 现有表述 | 现值（代码，应改成） | 出处 |
| --- | --- | --- | --- |
| D-15 | Hero `h1`：`clamp(58px, 10.5vw, 152px)`，`en` 最高 `184px` | `clamp(36px, 4.05vw, 58px)`；`html[lang="en"]` 为 `clamp(42px, 5vw, 72px)` | `styles.css:309-323` |
| D-16 | Hero `h1` line-height `0.94`（zh）/`0.80`（en） | `1.18`（zh）/`1.06`（en） | 同上 |
| D-17 | Hero `h1` "negative tracking"（未给值） | `letter-spacing: -0.02em`（zh）/`-0.03em`（en）；`font-weight: 600` | 同上 |
| D-18 | Chapter `h2`：`clamp(38px, 5.4vw, 80px)`，`line-height 1.04` | `clamp(32px, 3.8vw, 52px)`，`line-height: 1.15`，`letter-spacing: -0.025em`；`en`：`clamp(36px, 4.4vw, 60px)`，`1.06`，`-0.03em` | `styles.css:434-448` |
| D-19 | Manifesto `p`：`clamp(24px, 3vw, 42px)`，`line-height 1.34` | `clamp(25px, 3.1vw, 44px)`，`line-height: 1.36`，`letter-spacing: -0.01em`（`--font-editorial`）；`en`：`clamp(28px, 3.4vw, 48px)`，`1.14`，切 `--font-serif` | `styles.css:567-580` |
| D-20 | Metadata：`12px / 1.6`，`letter-spacing: 0.06em` | `12px / 1.65`，`letter-spacing: 0.07em` | `styles.css:274-279` |
| D-21 | 未记载 | 补录：`.sub-hero h1` `clamp(44px, 7.2vw, 108px)`、`line-height: 0.98`、`letter-spacing: -0.045em` | `styles.css:668-679` |
| D-22 | 未记载 | 补录：`.faq-item summary` 21px / `--font-serif` / 600，`padding: 26px 0`；`h2` 层级之外它是全站最大交互字号 | `styles.css:830-843` |

### 4.5 几何与动效表述（必须删改的矛盾描述）

| # | DESIGN.md 现有表述 | 现值（代码，应改成） | 出处 |
| --- | --- | --- | --- |
| D-23 | "overlapping the `--ice` exhibition plate (`z-index: 2`, plate `margin-top: -52px`)" | **整句删除**。实际为上下顺排、不叠压、无 `z-index`、无负 margin。`.hero-stage` 为 `background: var(--ice); padding: 44px 48px 26px`，与 `.hero-head` 之间由 `.hero-specbar` 的 `margin-bottom: 36px` 分隔 | `styles.css:375-379, 339-345` |
| D-24 | "zero ambient box-shadows on cards" | 保留结论，但补例外：`.hero-stage img` 有 `0 24px 64px -26px rgba(17,17,15,.24)`，`.visual-plate img` 有 `0 22px 54px -22px rgba(17,17,15,.28)`——**展台图与展品图是唯一有投影的元素**，卡片（`.agent-card`/`.dl-panel`）确实零阴影 | `styles.css:381-387, 476-485` |
| D-25 | 未记载 | 补录：`.visual-plate` `padding: 44px`（700px 下 `20px`）；主图 `max-height: 540px`、`object-fit: contain`、`background: #ffffff`；`.plate-secondary` `max-height: 180px`、`padding: 8px` | `styles.css:450-491, 1158-1160` |
| D-26 | 未记载 | 补录：按钮 `height: 44px`、`padding: 0 22px`、`font-size: 13.5px`；`.btn-sm` `height: 36px`、`padding: 0 14px`、`12.5px` | `styles.css:208-271` |
| D-27 | 未记载 | 补录：`.section` `padding: 112px 0`（700px 下 `72px 0`），`.sub-hero` `36px 0 80px` | `styles.css:402-405, 668-670, 1155-1157` |

### 4.6 同时需要更新的仓库文档

| 文件 | 改动 | 依据 |
| --- | --- | --- |
| `DESIGN.md` | 上表 D-01～D-27 | 本方案 |
| `src/AGENTS.md` | 头部描述无需改（`styles.css`「定义页面排版、色板和响应式布局」仍准确）；若第一阶段新增 `.sr-only` 与复制/弹窗状态类，在 `styles.css` 一行描述后补「含复制与弹窗状态、无障碍工具类」 | 仓库 `[PROTOCOL]` 要求 |
| 根 `AGENTS.md` | 无需改（构建命令与服务边界未变） | 同上 |

> 执行提示：改完 DESIGN.md 后，用第 8.3 节的 A5 对照表逐行核对一次——每个数字都要能在 `styles.css` 里搜到。

---

## 5. 现状盘点（方案的事实基础）

### 5.1 设计令牌（`src/styles.css:11-28`）

```
颜色  --paper #f5f4f0  --paper-soft #eceae3  --paper-deep #e3e0d7(未使用)
      --ink #11110f  --ink-soft #4c4b46  --ink-muted #75736b  --rule #cecdc7
      --ice #d6dce2  --ochre #c8984a  --rose #d7a0a1
      --ok #1f5e42  --ok-bg #e5efe9
字体  --font-serif Noto Serif SC / --font-editorial LXGW WenKai
      --font-sans Noto Sans SC / --font-mono JetBrains Mono
密度  .wrap min(1160px, 84vw)；断点 960px、700px
节奏  .section padding 112px 0（700px 下 72px 0），border-top 1px --rule
```

**第一阶段新增令牌（仅状态与动效，不改主色）**：

```css
:root {
  --focus-ink: #11110f;
  --focus-halo: #f5f4f0;   /* 深色底上的内描边，修 P3 */
  --danger: #8c2f26;
  --danger-bg: #f8e9e6;
  --ease-editorial: cubic-bezier(0.2, 0.6, 0.2, 1);
  --dur-fast: 120ms;
  --dur-base: 180ms;
  --ink-muted: #6a685f;    /* 仅在 D3 通过后启用，修 P11 */
}
```

> 第二阶段才需要：`--state-hover`、`--state-press`、`--shadow-plate`、`--shadow-stage`、`--plate-slate*`、`--ink-hover`、`--rule-strong`、`--z-*` 等。第一阶段**不引入**，避免被误用成视觉改动。

### 5.2 DOM 结构与 JS 钩子契约

```
header.site-header > .wrap.nav-bar
  a.brand-link(img+b+span.brand-zh) | .nav-right > nav.nav-links(a.nav-item×3, button×2, a.GitHub, a.nav-lang) + a.btn.btn-ink.btn-sm + button.menu-toggle
  #mobile-drawer.mobile-drawer > .wrap > .mobile-drawer-list + .mobile-drawer-actions
main
  Home     : section.hero.wrap(.hero-head, .hero-specbar, .hero-stage) + #work(article.project×4) + .asymmetric(.index-table,.metrics-row) + #about + #agent-handoff
  Features : .sub-hero + article.project×6(.detail-list) + .kbd-list + .about-grid
  Download : .sub-hero + .dl-panel(.dl-tags,.sha-panel,.honest-note) + .step-list + #agent-handoff
  FAQ      : .sub-hero + .faq-list > details.faq-item×8
footer.site-footer(.footer-top,.footer-bottom) + dialog#modal-reward/dialog#modal-follow
```

**不得更名的钩子**：`data-modal-open`、`data-modal-close`、`data-copy-target`、`data-copy-text`、`data-copy-label`、`data-copied-label`、`data-track`、`data-menu-toggle`、`data-track-click`、`#mobile-drawer`、`dialog.sip-modal`、`.is-copied`、锚点 `#work #about #agent-handoff #rss #media #ebooks #ai #cards #foryou`、FAQ 8 个 `id`。

### 5.3 缺陷清单与阶段归属

| 编号 | 位置 | 问题 | 严重度 | **阶段** |
| --- | --- | --- | --- | --- |
| P1 | `site.js:66-86` | 剪贴板主接口被拒后，`fallbackCopy` 的 `execCommand` 结果被丢弃，**无条件 `done()`** → 双失败仍提示「已复制」 | 高（红线） | **一** |
| P2 | `site.js:57-62` | 成功态文案替换导致按钮宽度跳动；无 `aria-live` 播报 | 中 | **一** |
| P3 | `styles.css:69-72` + `234-243` | 焦点环用 `--ink`，`.btn-ink` 背景同为 `--ink` → **深色按钮焦点不可见** | 高（无障碍） | **一** |
| P4 | `styles.css:190-192` | `.mobile-drawer.is-open{display:block}` 未包在媒体查询内 → 手机开抽屉后拉宽窗口，桌面端残留面板 | 中 | **一** |
| P5 | `site.js:106-114` | 抽屉无 Esc / 外点关闭、图标不切换、焦点不回归、resize 不复位 | 中 | **一** |
| P6 | `site.js:88-104` | showcase 标签页逻辑无对应 DOM（`build.mjs` 从不渲染 `data-showcase-tab`） | 低 | 一（可选） |
| P7 | `build.mjs:249,423,270,553,554,558,626` | 7 处内联 `style=` 绕过令牌体系 | 中 | **二（前置）** |
| P8 | `styles.css:505-513` | `.index-row` 声明 `background-color` 过渡但无 hover 规则 → 死过渡 | 低 | 二 |
| P9 | `styles.css:1007-1022` | `.qr-card img` 固定 220px，320px 视口弹窗内容溢出 | 中 | **一** |
| P10 | `styles.css:865-869` | `.faq-plus` 恒为 `+`，展开后不变，状态不可感知 | 中 | **一（最小改动）** |
| P11 | `styles.css:274-279` | `--ink-muted #75736b` 在 `--paper` 上约 4.2:1，用于 11–12px 小字，低于 AA 4.5:1 | 高（无障碍） | **一（需 D3）** |
| P12 | `build.mjs:197-201` | 品牌图 `alt="Sip"` 与相邻文本重复，读屏播报 "Sip Sip 细品" | 低 | **一** |
| P13 | 全站 | 无 `aria-current="page"`；`main` 无 `id`/`tabindex`，键盘用户无法跳过导航 | 中 | **一** |
| P14 | 全站 | `scroll-behavior:smooth` 无 `prefers-reduced-motion` 降级 | 中 | **一** |
| P15 | `build.mjs:668-678` | 404 复用 `page:'home'`，canonical 指向首页且无 `noindex` | 中（SEO） | 暂缓（需审批） |
| P16 | `build.mjs:289-318,427` | 4 个展品 `h2` 等为硬编码双语三元表达式，不在 `content.mjs` | 中 | 二（前置） |
| P17 | `content.mjs:77-78,95,97,136-138,190,191` | `h1Line1/h1Line2/pillarsEyebrow/pillarsLead/showcase*/quoteAuthor/agentEyebrow` 未渲染 | 低 | 二（D2） |
| P18 | `styles.css:946-948, 1024-1035` | `dialog` 用 `100vh`（移动端地址栏裁切），无 `dvh`；二维码固定尺寸 | 低 | **一**（与 P9 合并） |
| P19 | `styles.css:822-877` | FAQ 无展开过渡 | 低 | 二 |
| P20 | `styles.css:1124` vs `DESIGN.md:8` | 断点 700 vs 720 不一致 | 低 | **一（文档项 D-02）** |

---

## 6. 第一阶段实施方案

> 每条标注：作用路由（ZH/EN 成对）、改哪个文件与节点、状态流转、验收对应。**不涉及字号、间距、颜色主值、投影、hover 观感。**

### S1. DESIGN.md 基线对齐（纯文档，0 行 CSS 改动）

- 执行第 4 节 D-01～D-27 全部条目；`DESIGN.md` 版本行更新说明「以 `styles.css` 实现为准」。
- 删除 D-23 的叠压描述（这是矛盾根源），并在文首补一句范围声明：本文档描述**当前实现**，视觉演进方向另见产品方案第二阶段。
- 不改任何 `.css` 文件；改完用 A5 对照表核验。
- 验收：A5。

### S2. 复制状态机（P1/P2/R5）— 第一阶段最高优先级

作用路由：`/`、`/en/`（Agent 卡）、`/download/`、`/en/download/`（Agent 卡 + SHA 按钮）。

**改动点**：`src/site.js` 复制模块 + `src/styles.css` 两个状态类。DOM 与 `data-*` 钩子不变。

```
点击
 ├─ 取文本（data-copy-text 优先，否则 #target 的 textContent）；空 → 静默 return
 ├─ aria-busy="true"；≥150ms 才显示 loading 视觉（定时器，避免闪烁）
 ├─ 分支1 navigator.clipboard.writeText
 │    ├─ resolve → success
 │    └─ reject  → 分支2
 └─ 分支2 fallbackCopy() 必须返回 boolean
      ├─ true  → success
      └─ false → error
success：label ← data-copied-label；加 .is-copied；aria-live 播报；2s 后复原（clearTimeout 保留）
error  ：加 .is-copy-failed（--danger/--danger-bg/1px --danger）；aria-live 播报；
         自动选中目标文本（SHA 用 Range 选 #dmg-sha256；Agent 提示词 select() 整个 <pre>），
         让用户可直接 ⌘C；**不出现任何「已复制」字样**；错误态不自动消失
```

实现要求：
- `fallbackCopy` 改为 `return true/false`，`execCommand` 包在 `try/catch` 中，异常返回 `false`；必须校验返回值而非仅捕获异常。
- `.is-copied` / `.is-copy-failed` **互斥**，切换时先清另一个；去掉 `styles.css:1072-1076` 的 `!important`（R5）。
- 按钮宽度：`[data-copy-target]{ min-width: 132px }`（中英文取最大值实测调整），避免 P2 抖动。
- `aria-live` 容器：在按钮内加 `<span class="sr-only" role="status" aria-live="polite">`，内容用 `data-copied-label` 或错误提示；**错误提示文案需 D4 确认**，未确认前仅播报状态类（`aria-invalid="true"`）不新增可见文案。
- 增补 `.sr-only` 工具类（视觉隐藏，非视觉改动）。

状态矩阵：

| 状态 | 视觉 | 语义 |
| --- | --- | --- |
| default | 原样 | — |
| hover | 不变（沿用现有 `.btn-ink:hover`） | — |
| focus-visible | 见 S3 | — |
| loading（<150ms 不显示） | `cursor: progress`、`opacity .85` | `aria-busy="true"` |
| success | `--ok-bg` 底 + `--ok` 字 + `--ok` 描边，label 变「已复制/Copied」 | `role="status"` 播报 |
| error | `--danger-bg` 底 + `--danger` 字 + `--danger` 描边 | `aria-invalid="true"` + 播报 |

验收：U1–U4（双语各 3 场景，共 6 组）。

### S3. 焦点可见性（P3）

- `src/styles.css` 全局：`:focus-visible` 改用 `--focus-ink`（值等同 `--ink`，语义化以便第二阶段扩展）。
- 新增：`.btn-ink:focus-visible`、`.site-footer .brand-link:focus-visible`、`.nav-item:focus-visible` → `box-shadow: 0 0 0 2px var(--focus-halo)`，使深底上的环可见。
- `summary:focus-visible` 单独设置 `outline-offset: -2px`，避免被 `border-bottom` 裁切。
- 不做：焦点环颜色重设计、任何 hover 调整。
- 验收：U10（键盘走查）、A4（对比度）。

### S4. 移动抽屉（P4/P5）

`src/styles.css`：
- 把 `.mobile-drawer.is-open { display: block }` 整体移入 `@media (max-width: 700px)`（修 P4）。
- 抽屉内 `.nav-item` 增加 `padding: 10px 0`（提升命中区，行高变化属白名单内）。

`src/site.js`：
- 打开：`aria-expanded="true"`、`html[data-drawer="open"]`、菜单图标替换为 `x`（`icons.mjs` 已有）。
- 关闭：`Esc`、点击抽屉外部、再次点击按钮；关闭后焦点回到 `.menu-toggle`。
- `matchMedia('(min-width: 701px)')` 变化时强制关闭并清理属性。
- 外点判定需排除 `[data-modal-open]` 与 `.menu-toggle`，避免与弹窗关闭逻辑打架（R6）。

状态：`closed → open → closed`，由 `aria-expanded` + `html[data-drawer]` 双通道驱动。不引入展开动画（动画属第二阶段）。

验收：U5、U6、A1。

### S5. 弹窗尺寸、溢出与图片兜底（P9/P18）

`src/styles.css`：
- `dialog.sip-modal { max-height: min(calc(100vh - 48px), calc(100dvh - 48px)); }`
- `.qr-card img { width: min(220px, 100%); height: auto; aspect-ratio: 1 / 1; }`
- `.qr-card` 增加 `min-height: 220px` 占位，避免图片失败时布局塌陷。

`src/site.js`（新增弹窗图片模块）：
- 打开弹窗前：给 `img` 加 `.is-loading`（`background: var(--paper-soft)`），`load` 移除。
- `error`：替换为 `.img-fallback`（`1px --rule` 描边 + `--ink-muted` 的 `alt` 文本 + 固定高 220px），**不新增文案**（复用 `alt`）。
- `showModal()` 后把焦点放到 `.modal-close`；回退分支用 `setAttribute('open')` 且 `close()` 不存在时改为 `removeAttribute('open')`（修 `site.js:17-21` 潜在报错）。

验收：U7（三种关闭 + 焦点回归）、U8（图片 404）、A2（320px）。

### S6. 对比度（P11）— 需 D3 确认

- 方案 A（推荐）：`--ink-muted: #75736b → #6a685f`，同步 DESIGN.md D-09。影响 `.meta`、`.hero-eyebrow`、`.hero-spec-label`、`.index-num`、`.faq-idx`、`.metric-label`、`.qr-caption`、`.footer-bottom` 等全部小字。
- 方案 B（不碰色值）：仅把这些 11–12px 场景改用 `--ink-soft`（`#4c4b46`），对比度更高但层级变弱、且需逐条改规则（更易漏）。
- 验收：A4 实测 `--ink-muted` 对 `--paper` ≥ 4.5:1。

### S7. 语义与减动效（P12/P13/P14）

- `build.mjs`：品牌图 `alt="Sip"` → `alt=""`（页头与页脚两处，相邻已有文本）。**不改任何可见文本。**
- `build.mjs`：`<main>` → `<main id="main" tabindex="-1">`；`navItems`/`mobileNav` 在 `is-active` 同时输出 `aria-current="page"`。
- `styles.css`：新增 `@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto } * { animation-duration: .01ms !important; transition-duration: .01ms !important } }`（仅第一阶段已存在的过渡受影响）。
- 不做：skip-link（需新增可见文案，违反约束；由 `main#main` 提供可聚焦落点）。
- 验收：C2（文本零变更，alt 不算可见文本但需确认读屏行为）、U10、A6。

### S8. FAQ 状态可感知（P10，最小改动）

- `.faq-item[open] .faq-plus { transform: rotate(45deg) }`，`transition: transform var(--dur-base) var(--ease-editorial)`；`prefers-reduced-motion` 下无过渡。
  - 选择「旋转 45° 变成 ×」而非替换字符，是因为**不新增/更换任何字符**，且不涉及字体度量变化。
- 保持前 2 条默认 `open`（`build.mjs:639` 的 `idx < 2`）——`FAQPage` JSON-LD 与可见内容一致性的保障，不得改为全部收起。
- 不做：答案展开淡入、间距调整（属第二阶段 P19）。
- 验收：U9、C4（JSON-LD 8 组 Q/A 不变）。

### S9. 可选清理（P6）

- 删除 `site.js:88-104` 的 showcase 标签页模块（无 DOM，永不执行）。仅删除代码，不动 `content.mjs`（D2 未决，保留字符串）。
- 不影响任何验收项；若不删也不阻塞发布。

---

## 7. 交互流程（第一阶段视角）

### 7.1 复制（详见 S2）

主路径：点击 → 写入 → 成功态 2s → 复原。
异常 1：主接口 reject → fallback 成功 → 成功态（用户无感）。
异常 2：两者失败 → 错误态 + 自动选中文本 + 播报 → 用户手动 ⌘C。
**红线：任何路径都不得在未写入剪贴板时显示成功。**

### 7.2 弹窗

触发 `data-modal-open` → `showModal()` → 焦点到 `.modal-close` → `track('open-'+id)`。
关闭：Esc（原生）/ 背景点击 / `data-modal-close` → 焦点回触发按钮。
异常：`dialog` 不存在 → 静默 return；`showModal` 抛错 → catch 不二次打开；`showModal` 不支持 → `setAttribute('open')`，关闭走 `removeAttribute`。

### 7.3 抽屉

见 S4。状态驱动：`aria-expanded`、`html[data-drawer]`、Esc、外点、`matchMedia` 五条件。

### 7.4 FAQ

原生 `<details>`，无 JS。状态由 `[open]` 驱动视觉指示符。

---

## 8. 验收标准

### 8.1 内容与 SEO 保真（两阶段共用阻断项）

| 编号 | 用例 | 通过标准 |
| --- | --- | --- |
| C1 | 改造前执行 `npm run build`，把 `dist/` 备份到 `/tmp/dist-before`；改造后再构建到 `/tmp/dist-after` | 两目录均含 8 个 `index.html` + `404.html` + `llms.txt` + `sitemap.xml` + `robots.txt` + `manifest.webmanifest` |
| C2 | 8 页「去标签纯文本」比对（`sed -e 's/<[^>]*>//g'` 后 `diff`） | 差异为空（`alt` 属属性，不进入纯文本；仍建议人工确认读屏行为） |
| C3 | 8 页提取 `title`/`description`/`canonical`/`hreflang`×3/`og:*`/`twitter:*` | 与改造前逐字节一致 |
| C4 | Home 与 FAQ 的 `<script type="application/ld+json">` 解析后深度比对 | 完全一致；`FAQPage` 8 组 Q/A 一份不少，顺序不变 |
| C5 | 所有锚点与 FAQ 的 8 个 `id` | 全部存在且可跳转 |
| C6 | `RELEASE` 相关输出 | `v0.2.0`、`98.8 MB`、SHA-256、下载链接与改造前一致 |
| C7 | `npm run check:analytics` | 8 条路由全部 `OK` |
| C8 | `llms.txt` | 与改造前一致 |

### 8.2 第一阶段 · 交互

| 编号 | 用例 | 通过标准 |
| --- | --- | --- |
| U1 | 复制 · 正常（Chrome/Safari） | 显示「已复制 / Copied」，剪贴板内容**逐字符**一致，2s 复原，按钮宽度不跳 |
| U2 | 复制 · 主接口被拒（覆写 `writeText` 为 reject） | fallback 生效，显示成功，剪贴板内容正确 |
| U3 | 复制 · 双失败（再让 `execCommand` 返回 false） | **不出现「已复制」**；出现错误态；目标文本被选中可手动 ⌘C |
| U4 | 中文页 × 英文页分别执行 U1–U3 | 6 组全通过（团队红线，缺一不可） |
| U5 | 抽屉 · 开合 | 打开 `aria-expanded=true`、图标变叉；Esc / 外点 / 再点均可关闭，焦点回按钮 |
| U6 | 抽屉 · 打开后拉宽到 1280px | 自动关闭；桌面端页头无残留面板 |
| U7 | 弹窗 · 三种关闭 | Esc / 背景 / 关闭按钮均生效；关闭后焦点回触发按钮；打开后焦点在关闭按钮 |
| U8 | 弹窗 · 二维码图片 404（临时改名） | 显示 220px 高回退块 + alt 文本；无塌陷、无空白框 |
| U9 | FAQ · 点击首两条与后六条 | 展开/收起正常，指示符旋转；默认前 2 条展开 |
| U10 | 键盘全站走查（Tab/Shift+Tab/Enter/Space/Esc） | 顺序合理；**深色按钮焦点环可见**；无焦点丢失；`main#main` 可聚焦 |

### 8.3 第一阶段 · 无障碍与小屏回归

| 编号 | 用例 | 通过标准 |
| --- | --- | --- |
| A1 | 视口 320/375/414/768/1024/1440 | `scrollWidth <= clientWidth`，无横向滚动 |
| A2 | 320px 打开两个弹窗 | 二维码不溢出，内容可滚动，关闭按钮可达 |
| A3 | 中英文逐页并排截图 | 除 3.4 白名单外无差异；英文无 CJK 回退丑化 |
| A4 | 对比度抽检（`--ink-muted` 小字、`.dl-tag`、`.faq-idx`、`.hero-stage-cap`） | 正文 ≥4.5:1，UI ≥3:1（用 DevTools 或 axe 实测） |
| A5 | `DESIGN.md` ↔ `styles.css` 对照表 | D-01～D-27 逐条一致，差异 0 |
| A6 | `prefers-reduced-motion: reduce` | 无平滑滚动、无过渡动画 |
| A7 | 触屏命中区 | 可点元素 ≥44×44px（`btn-sm` 用伪元素扩展，视觉高度不变） |
| A8 | 首屏性能 | Lighthouse Performance 与 LCP 不劣于基线 200ms 以上（只做不回退校验，不做优化） |

### 8.4 第二阶段门禁（本方案不展开验收细节，仅限定未来必须复跑）

- 必跑：C1–C8（内容与 SEO 保真）、A3（双语视觉）、A5（DESIGN.md 对照）、A8（性能不回退）。
- 新增必跑：视觉稿逐屏比对、hover 稳定性（无位移/缩放/阴影抖动）、暗色模式（若 D7 立项）。
- 第二阶段验收用例由该阶段方案单独定义，**不得复用第一阶段的「观感零变更」标准**。

### 8.5 发布元数据一致性（人工核对，两阶段均适用）

上线前逐项确认，任一不符即停：

- `RELEASE.version` / `build` / `date` 与 GitHub Release `v0.2.0`（build 6，2026-12-12）一致。
- `RELEASE.dmgSha256` 与真实 DMG 的 `shasum -a 256` 一致。
- `RELEASE.dmgSize` 与实际产物大小一致。
- `dmgVersionedUrl` / `dmgLatestUrl` / `releaseUrl` 可访问。
- `/llms.txt` 中版本、哈希、体积与 `content.mjs` 一致（同源生成）。
- **本阶段不修改以上任何字段**；发现不一致登记为独立缺陷。

---

## 9. 实施顺序（第一阶段）

1. **基线固化**：`npm run build` → 备份 `/tmp/dist-before` → 8 页 × 3 视口截图 → 记录 Lighthouse 基线。
2. **S1 文档对齐**：改 `DESIGN.md`（D-01～D-27），先让「基准」变成事实，后续评审以新版文档为准。
3. **S3 焦点环 → S7 语义与减动效 → S6 对比度**（三条独立、互不阻塞，可并行）。
4. **S2 复制状态机**（最高优先级，独立可验证）。
5. **S4 抽屉 → S5 弹窗 → S8 FAQ**（同属交互层，注意 R6 的事件互斥）。
6. **S9 可选清理**。
7. **验收**：8.1 → 8.2 → 8.3，产出验收报告；8.5 由发布负责人核对。
8. **文档收尾**：`src/AGENTS.md` 若新增 `.sr-only`/状态类，补一句描述。

> 开发注意：`build.mjs:20-24` 用 `src/styles.css`、`src/site.js` 的 SHA-256 前 8 位做资源版本号，改样式后自动变更，**不要手写或覆盖 `dist/`**。`npm run build` 会 `rmSync(dist)`，基线备份必须在构建前完成（R8）。

---

## 10. 第二阶段：视觉升级（仅边界与前置条件，不展开）

### 10.1 边界（移出第一阶段的视觉项）

| 类别 | 具体内容 | 来源 |
| --- | --- | --- |
| 首屏层级 | hero 与冰蓝展台的关系重设计（是否叠压、标题与图片的视觉主次） | D1 原始议题 |
| 字号体系 | `h2`、宣言、元信息的层级重排；中英文分支配比 | D-15～D-22 的上调方向 |
| 展台与展品 | 投影令牌化、`.visual-plate` 留白与主次图层级、plate 渐变令牌化 | P25 相关 |
| 微交互 | `.index-row` 悬停底色（P8 死过渡）、展品描边反馈、`kbd` 键帽厚度、FAQ 展开淡入（P19） | P8/P19 |
| 结构整理 | 内联样式令牌化（P7）、双语串归位 `content.mjs`（P16）、未渲染文案启用（P17/D2） | P7/P16/P17 |
| 可选大项 | 暗色模式（D7）、响应式图片 `srcset`、字体加载策略 | D7 |
| SEO 例外 | 404 `noindex`（P15） | 需单独审批 |

### 10.2 前置条件（缺一不可，未满足不开工）

1. **DESIGN.md 已是真实基线**（第一阶段 S1 完成，A5 通过），否则视觉迭代仍建在错误地基上。
2. **D2 已决**：`showcases`/`quoteAuthor`/`pillarsLead` 等未渲染文案是否启用；启用则需内容评审，不启用则删字符串或标注保留理由。
3. **D7 已决**：暗色模式是否立项（影响令牌语义命名，越早定越省钱）。
4. **P7 内联样式已令牌化**：否则视觉参数散落 7 处，改一次漏六处。
5. **有设计出稿**：至少 hero、展品区、下载卡三个关键屏的桌面 + 375px 静态稿；明确移动端例外规则。
6. **性能预算**：明确 LCP/CLS 上限；当前字体为两处外链阻塞资源，字号上调会放大 FOUT。
7. **独立排期与验收标准**：第二阶段需重新定义验收（不能沿用「观感零变更」）。
8. **截图与性能基线可复现**：沿用第一阶段固化的基线与截图流程。

### 10.3 与第一阶段的接口

- 第一阶段新增的 `--focus-ink`、`--focus-halo`、`--danger*`、`--ease-editorial`、`--dur-*` 是**通用状态令牌**，第二阶段直接复用，不得重命名。
- 第一阶段修复的复制/弹窗/抽屉状态机是第二阶段的既有能力，视觉重设计**不得改变其状态语义**（尤其「失败不得显示成功」）。
- 第二阶段若调整 `.hero-stage`、`.visual-plate`、`.project` 的几何，必须同步更新 `DESIGN.md`（A5 复跑）。

---

## 11. 风险与待确认

### 11.1 风险（第一阶段）

| 编号 | 风险 | 影响 | 缓解 |
| --- | --- | --- | --- |
| R1 | DESIGN.md 改错数值，反而制造新的文档漂移 | 后续视觉工作再次踩坑 | A5 逐条核对，每个数字都要能在 `styles.css` 搜到 |
| R2 | 复制错误态被误认为「改文案」 | 需求偏差 | 默认不新增可见文案，用颜色 + `aria-live`/`aria-invalid`；若 D4 批准再加一句 |
| R3 | `.is-copied` 的 `!important` 与错误态权重冲突 | 状态错乱 | 去掉 `!important`，两态互斥切换 |
| R4 | 抽屉与弹窗的「外点关闭」互相干扰 | 交互冲突 | 统一排除 `[data-modal-open], .menu-toggle` |
| R5 | `min-width: 132px` 在英文按钮上不够 | 仍有抖动 | 实测两语言最长文案后取最大值 |
| R6 | 对比度调整改变全站小字观感 | 被判定「越界」 | 仅调 `--ink-muted` 一个令牌；并在白名单 A4 明示 |
| R7 | `prefers-reduced-motion` 全局通配 `!important` 影响未来动画 | 后续阶段需撤销 | 用 `:where()` 限定到第一阶段已存在的过渡，或在第二阶段接管该块 |
| R8 | 构建 `rmSync(dist)` 导致基线丢失 | 无法证明内容未变 | 流程第一步强制备份 `/tmp/dist-before` |
| R9 | 第二阶段提前混入（如顺手改字号） | 本次验收失效 | 以 3.4 白名单为唯一判据，截图比对超范围即回退 |

### 11.2 待确认（D1 已决，其余需答复）

| 编号 | 问题 | 建议 |
| --- | --- | --- |
| ~~D1~~ | ~~DESIGN.md 以代码为准还是代码迁就文档~~ | **已拍板：以代码现状为准，视觉提升另做** |
| **D2** | `content.mjs` 中未渲染的 `showcases`/`quoteAuthor`/`pillarsLead` 等是否启用？ | 第一阶段不启用（P17 不动）；作为第二阶段前置条件决策 |
| **D3** | `--ink-muted` 是否允许 `#75736b → #6a685f`（并同步改 DESIGN.md）？ | 推荐允许（方案 A），否则走方案 B 逐条改 `--ink-soft`，层级变弱且更易漏 |
| **D4** | 复制失败是否允许一句极短可见提示（如「复制失败」）？ | 推荐允许：纯颜色 + 播报对普通用户不够，且这是唯一的「新增文案」例外，需书面豁免 |
| D5 | 404 页 `noindex`（P15）是否单独立项？ | 建议单独立项，避免与「SEO 零影响」冲突 |
| D6 | `src/AGENTS.md` 头部更新是否纳入交付？ | 建议纳入（仓库协议要求） |
| D7 | 暗色模式（原 D3）是否立项？ | 建议第二阶段再定，但令牌命名现在就按语义化预留 |

---

## 12. 交付物位置

- 本方案：`product/visual-ux-upgrade-plan.md`（工作区内，未提交、未部署）
- 第一阶段仅本方案 + 后续 `DESIGN.md` 文档修订，**不改 `styles.css`/`site.js`/`build.mjs` 的视觉参数**（S2–S8 的代码改动待开发执行）。
- 仓库当前状态：仅新增 `product/` 未跟踪目录，其余无改动。
