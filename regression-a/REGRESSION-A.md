# Sip 官网「A 纸本全站重设计」补丁 — 独立回归报告

| 项 | 值 |
| --- | --- |
| 补丁 | `/trae/shared/agv2_7cf7df67914ed9d33c9cf20c2d905da950676f57/redesign-a/sip-redesign-a.patch`（185,760 字节） |
| SHA-256 | `e1bfd3439c10605a80cb75aa46758d256dd6fecf65cb858ca46645119c469521`（复核一致） |
| 基线提交 | `8ea68b3eb25e1633e673548797053a0a78738d2e`（工作区 HEAD 与基线一致、无脏文件） |
| 应用结果 | `git apply --check` 通过；`git apply` 干净应用，仅改动 `build.mjs`、`src/content.mjs`、`src/site.js`、`src/styles.css` |
| 构建 | `npm run build` 通过 → `Built sip.qiaomu.ai (Paper Edition · v0.2.0)` |
| 统计校验 | `npm run check:analytics` 通过 → `PASS: All 8 routes verified (LOCAL)` |
| 运行环境 | Linux x64；Node v22.23.4；Chrome 157.0.8103.38（`/opt/google/chrome/chrome`，CDP 驱动）；`python3 -m http.server 4173 --directory dist` |
| 测试方式 | 仅新增临时脚本（仓库外 `/workspace/sip-regression-a/`），未改产品源码、未加依赖、未提交/推送/部署 |

## 一、结论

**判定：不通过（需修复后复测）**。全站结构、内容事实、复制三态、抽屉与键盘可用性均达标，但响应式验收在 **320px 窄屏** 有 3 处未达标，集中在 `src/styles.css`；另有 1 处 FAQ 深链定位偏移（功能可用、视觉偏移）。

| 编号 | 严重度 | 问题 | 验收条款 |
| --- | --- | --- | --- |
| F1 | 高 | 320px 下 `/en/download/` 横向溢出 39px，主下载按钮文字被裁切 | 3 |
| F2 | 中 | 320px 下英文四条路由页头品牌「细品」被裁切（竖排断行 + 溢出隐藏） | 3 |
| F3 | 中 | 移动端首页（中/英）各 6 个 `editorial-link` 触控高度 19–25px < 44px | 3 |
| F4 | 低 | `#cards-export` 深链能展开并可见，但落点距视口顶部 186px（scroll-padding 与 scroll-margin 叠加） | 6 |

## 二、通过清单（附证据）

### 1) 构建与路由 ✅

- `npm run build` 与 `npm run check:analytics` 均 0 退出；8 条路由 HTTP 200：
  `/`、`/features/`、`/download/`、`/faq/`、`/en/`、`/en/features/`、`/en/download/`、`/en/faq/`。
- 每页 **h1 = 1**；**无重复 id**（逐页解析 `id` 属性，8/8 页面 0 重复）。
- **JSON-LD 全部可解析**：每页 1 段（首页含 WebSite + SoftwareApplication），`JSON.parse` 全部成功。
- **canonical 自指**且与 `og:url` 一致；`og:title/description/image/type/site_name/url` 齐全，`og:image` 为绝对地址。
- **hreflang 成对**：8 页均声明 `zh-Hans` / `en` / `x-default`，同一语言对互指（zh 页与 en 页 hreflang 集合完全相同），中文版正确使用 `zh-Hans`。
- **sitemap 同步**：8 条 `<loc>`，与 8 条路由完全一致；与基线 `sitemap.xml` **逐字节相同**。
- **llms.txt**：版本 `v0.2.0`、build 6、日期、98.8 MB、DMG/OTA 双 SHA-256、平台、7 个 CLI 与本机安装步骤与 `content.mjs` 一致（数字经 `FACTS` 插值）；与基线仅差一处措辞（去掉 “remote”）。
- 站内所有 `href="/..."` 均指向存在文件（无死链）；`404.html`、`manifest.webmanifest`、`robots.txt`、`og.png` 均 200。
- 证据：`evidence/build-and-analytics.log`、`evidence/check_structure.py`（结构断言脚本，0 FAIL）。

### 2) 内容事实 ✅

- `1,342+` 仅在 `src/content.mjs:28` 常量 `FACTS.sources` 一处作为数据定义（另见 `src/content.mjs:26` 的说明注释），页面与 `llms.txt` 全部经插值引用。
- 全仓（含 `dist/`）**无 `1,360+`**（`grep -rn "1,360\|1360+"` 空）。
- 版本 `0.2.0`、体积 `98.8 MB`、SHA-256 `1e0765a8…1d18`、平台 `macOS 14+ (Apple Silicon)`、Agent 数 `7`：均来自 `src/content.mjs`（`RELEASE`：`L10-L23`；`FACTS`：`L27-L32`），页面渲染值 8 条路由全部一致，`dist` 内无 `v0.1.x / v0.3.x` 残留，体积字样仅 `98.8 MB`（20 处）。
- **`RELEASE` 块与基线逐字一致**（version/build/date/dmgFilename/dmgLatestUrl/dmgVersionedUrl/dmgSha256/dmgSize/tarSha256/releaseUrl/minMacOS）；补丁仅在 `RELEASE` 之后新增 `FACTS`。
- 下载链接：全站 `.dmg` 链接集合仅在 JSON-LD 处由 latest 别名换成固定版本 URL（见「观察 O3」），无链接被删除；8 条路由页面可见 CTA 的下载地址与基线相同。
- 无「一个工作日内回复」类 SLA 文案（中英文全仓检索为空）。
- FAQ 为 **11 条**（`dist/faq/index.html`、`dist/en/faq/index.html` 各 11 个 `<details>`）：基线 8 个 id 全部保留，新增 `offline`、`cards-export`、`install-warning`；**未新增 `other-platforms`**（检索为空）。
- **不存在未验收的「复制该条链接」功能**（中英文全仓检索 `复制该条链接` / copy link 为空；复制能力仅存在于下载页 SHA 与 Agent 提示词两处）。

### 3) 复制 SHA-256 三态（中英各一轮）✅ 26/26 断言通过

在真实 Chrome 中操作下载页复制按钮，并用注入的 `window.umami.track` 捕获埋点：

| 场景 | 中文 | 英文 |
| --- | --- | --- |
| 正常写入 | `navigator.clipboard.readText()` === 页面 SHA；`notice-ok` + 「已复制 SHA-256。」；埋点 `copy-sha256` 1 次 | 同左（「SHA-256 copied.」） |
| Clipboard 拒绝 + `execCommand()` 返回 `false` | `notice-danger` + 「复制失败…」；无 `notice-ok`；**无成功埋点**；`execCommand` 确被调用 1 次；SHA 已被全选（`getSelection()` === SHA）且容器获得焦点，可 ⌘C 手动复制；按钮文案回落 idle | 同左（「Copy failed…」） |
| `execCommand()` 返回 `true` 兜底 | 判为成功：`notice-ok` + 成功埋点 | 同左 |
| 失败后恢复 | 恢复原生接口再次点击 → `notice-ok`，剪贴板内容等于 SHA | 同左 |

证据：`evidence/copy.json`（含逐断言明细与原始快照）、`evidence/1440-download.png`、`evidence/390-download.png`。

### 4) 移动抽屉（390px）✅

- 初始 `aria-expanded="false"`、`aria-label="打开导航菜单"`、抽屉 `display:none`；点击后 `aria-expanded="true"`、`aria-label="关闭"`、`body.nav-open`、`body{overflow:hidden}`。
- **滚动锁定真实生效**：抽屉打开时滚轮 600px 位移后 `scrollY` 不增（关闭后同样滚轮可滚 400px，对照有效）。
- **Esc 关闭并回焦**菜单按钮（`document.activeElement` 为 `[data-menu-toggle]`，`aria-expanded` 回 `false`）。
- 点击抽屉内链接自动关闭并跳转（`/features/`）；窗口放大到 1200px 后自动收起。
- 抽屉内触控目标高度 47/44px，均 ≥44px。
- 证据：`evidence/390-drawer-open.png`、`evidence/interaction.json`。

### 5) FAQ 深链 ✅（定位偏差见 F4）

- `http://127.0.0.1:4173/faq/#cards-export`：对应 `<details id="cards-export">` **自动展开**（`open` 属性存在，`open=true`），含原生 `<summary>`；基线 8 个 id 全部保留。
- `hashchange` 到有效 id（`#install-warning`）同样展开并可见；无效锚点 `#no-such-anchor`、`#totally-bogus` **无任何操作、不抛异常**（`exceptions` 为空）。
- 证据：`evidence/faq-deeplink-cards-export.png`、`evidence/faq-deeplink-after-fonts.png`、`evidence/interaction.json`。

### 6) 键盘焦点与控制台 ✅

- Tab 顺序合理：跳转链接 → 品牌 → 主导航 4 项 → 语言 → 更新日志 → 下载 CTA → 面包屑 → 主 CTA → 复制按钮 → FAQ 链接；Shift+Tab 反向正常，无焦点陷阱。
- 每个被 Tab 到的元素都有可见焦点环：`outline: 2px solid`（accent 色 `rgb(184,69,31)`），来自 `src/styles.css:113`，未见 `outline:none` 覆盖。
- 8 条路由 + 复制交互 + Esc 交互：**未捕获异常 0、console error 0**（`Runtime.exceptionThrown` / `Log.entryAdded` 监听）。
- 弹窗（打赏/关注）回归正常：`<dialog>` 打开、二维码懒加载图片在打开后成功加载（1302px）、Esc 关闭、无异常。
- 证据：`evidence/focus-ring-download.png`、`evidence/interaction.json`、`evidence/1440-modal-reward.png`。

### 7) 响应式（1440 / 390 / 360 通过；320 见失败项）

| 宽度 | 8 条路由横向溢出 | 页头 |
| --- | --- | --- |
| 1440 | 0/8 溢出 | 桌面导航正常，汉堡按钮隐藏 |
| 390 | 0/8 溢出 | 汉堡按钮 44×44，品牌完整 |
| 360 | 0/8 溢出 | 页头高 63px，品牌完整，汉堡 44×44 |
| 320 | **1/8 溢出**（`/en/download/` +39px，F1） | 中文品牌完整；**英文品牌被裁切**（F2） |

证据：`evidence/responsive.json`（24 组路由×宽度逐项数据）、`evidence/1440-*.png`、`evidence/390-*.png`、`evidence/360-home-header.png`、`evidence/320-home-header.png`。

### 8) 依赖与仓库卫生 ✅

- `build.mjs` 仅 `import` `node:crypto`/`node:fs`/`node:path`/`node:url` 与仓库内 `src/content.mjs`、`src/icons.mjs`；`package.json` 无 `dependencies`/`devDependencies`，无 lockfile 变更——**零新增依赖**。
- 工作区 `git status` 仅 4 个被补丁修改的文件，**无新增文件**；`dist/` 在 `.gitignore` 中且未被跟踪，未手工改动；`RELEASE` 发布元数据未变。
- 未提交、未推送、未部署、未对外共享。

## 三、失败清单（复现步骤 / 预期 / 实际 / 定位）

### F1（高）320px 下 `/en/download/` 横向溢出 39px

- 复现：`python3 -m http.server 4173 --directory dist` → Chrome 窗口宽 **320**，打开 `/en/download/`。
- 预期：`documentElement.scrollWidth <= clientWidth`（与 360/390 一致为 0）。
- 实际：`scrollWidth 359 / clientWidth 320`，超出 39px；溢出元素为 `.dl-actions > a.btn.btn-ink`（`left:39, right:359, width:320`），按钮文案 `Download Sip-0.2.0-macos-arm64.dmg` 右侧被裁（截图可见 “arm64.d…” 截断）。同页 `/download/`（中文 `下载 Sip-0.2.0-macos-arm64.dmg`）在 320 下不溢出。
- 根因链：`.dl-actions .btn { flex: 1 1 100% }`（`src/styles.css:1206`）把按钮拉伸为 100%，而 `.btn { white-space: nowrap }`（`src/styles.css:267`）使 flex 项 `min-width:auto` 取到文本最小宽度 320px，超出 `.dl-panel` 内宽 281px；文案来自 `src/content.mjs:1015`（`Download ${RELEASE.dmgFilename}`，中文见 `src/content.mjs:448`）。
- 证据：`evidence/320-en-download.png`、`evidence/responsive.json`。

### F2（中）320px 下英文路由页头品牌被裁切

- 复现：320px 打开 `/en/`（同样出现在 `/en/download/`、`/en/faq/`、`/en/features/`）。
- 预期：品牌 `Sip 细品` 单行完整显示（360/390 均完整）。
- 实际：`.brand-link` `clientWidth 64 / scrollWidth 81`，可见宽度差 17px；「细品」被压成竖排两行并被裁掉一半（截图 `320-en-header.png` 明显可见）。中文首页 320px 下 `95/95` 不裁切。
- 根因：320px 时页头右侧英文按钮 `Download v0.2.0` 宽 154px（中文仅 118px）+ 汉堡 44px + `.nav-bar{gap:12px}`（`src/styles.css:1126`）挤占；`.brand-link`（`src/styles.css:149-157`）与 `.brand-zh`（`src/styles.css:160-166`）缺少 `flex:0 0 auto` / `white-space:nowrap`，`@media (max-width:720px)`（`src/styles.css:1129-1138`）也未处理品牌换行。
- 证据：`evidence/320-en-header.png`、`evidence/320-en-download.png`。

### F3（中）移动端首页 6 个文本链接触控目标 < 44px

- 复现：390/360/320 任一宽度打开 `/` 或 `/en/`，量测所有可点击元素的 `getBoundingClientRect()`。
- 预期：移动端触控目标高/宽 ≥44px（页头、抽屉、`.btn` 均已满足）。
- 实际（中/英一致，各 6 个，均为独立成行的「箭头链接」，不属于段落内联豁免）：

| 元素 | 中文尺寸 | 英文尺寸 |
| --- | --- | --- |
| 视频与播客 → | 81×19 | 134×19 |
| 流式 AI 伴读 → | 99×19 | 111×19 |
| 卡片工坊 → | 69×19 | 103×19 |
| GitHub 全部版本与更新说明 | 173×24 | 190×24 |
| 交给 AI Agent 安装 → | 141×19 | 189×19 |
| 查看全部 11 条常见问题 | 162×25 | 148×25 |

- 定位：`.editorial-link`（`src/styles.css:296-305`，`inline-flex` 无 `min-height`）、`.release-agent`（`src/styles.css:642-650`）、`.faq-more`（`src/styles.css:673`）；这三类在 `@media (max-width:720px)` 内均未加高到 `--tap-min`。
- 证据：`evidence/responsive.json`、`evidence/390-home.png`、`evidence/390-en.png`。

### F4（低）FAQ 深链落点偏移 186px

- 复现：打开 `/faq/#cards-export`，等字体加载稳定（约 1.8s）后测量 `#cards-export` 的 `getBoundingClientRect().top`。
- 预期：展开并贴近顶部（考虑粘性页头，约 90–96px 处）。
- 实际：`top = 186px`（首次测量 355px，字体回流后浏览器滚动锚定修正到 186px）；元素已展开且完整可见，功能可用。
- 根因：`html { scroll-padding-top: 90px }`（`src/styles.css:94`；`@media 720px` 下为 66px，`src/styles.css:1129`）与 `.faq-list details { scroll-margin-top: 96px }`（`src/styles.css:910`）在 `scrollIntoView()` 时**相加**（90+96=186）。
- 证据：`evidence/faq-deeplink-after-fonts.png`。

## 四、观察与待确认（不阻断发布，但与验收字面口径有出入）

| 编号 | 观察 | 依据 |
| --- | --- | --- |
| O1 | `scripts/make-og.mjs:148` 仍硬编码 `1,342+`（既有代码，补丁未改），与「唯一常量」口径冲突；日后改 `FACTS.sources` 会漏改分享图 | `grep -rn "1,342+"` |
| O2 | `src/content.mjs:193`、`L376`、`L943` 直接写「7 款 / 7 CLIs」而未用 `FACTS.localAgents`，与同文件其它处插值写法不一致，存在漂移风险 | 同上 |
| O3 | 首页 JSON-LD `SoftwareApplication.downloadUrl` 由 `.../releases/latest/download/Sip-macos-arm64.dmg` 改为 `.../releases/download/v0.2.0/Sip-0.2.0-macos-arm64.dmg`（固定版本）。其余 `.dmg` 链接与基线完全一致、无删除；固定版本更可复现，但与「下载链接未变」的字面要求有出入，需产品确认 | 基线 vs 补丁 `dist/index.html` JSON-LD |
| O4 | `llms.txt` 只列 4 条中文路由 + `/en/`，未列 `/en/features/`、`/en/download/`、`/en/faq/`（与基线一致，非本补丁引入）；`sitemap.xml` 8/8 正常 | `dist/llms.txt`、基线 `diff` 仅一处措辞变化 |
| O5 | 首页 hero 图 `figcaption` 写 `1600 × 998`，而 `<img width="1600" height="997">`，相差 1px | `dist/index.html` |

## 五、未覆盖 / 无法验证（如实标注）

1. **真机与真触屏**：仅 Chrome 157（headless）+ CDP 模拟视口，未在 macOS Safari/Firefox、iOS/Android 真机验证；`hover`/`backdrop-filter`/字体渲染差异未覆盖。
2. **剪贴板拒绝的真实成因**：三态中的「拒绝」与「`execCommand` 返回 false/true」通过运行时注入 stub 模拟（`navigator.clipboard.writeText` reject + `document.execCommand` 覆写），未在「无用户手势 / 权限策略真实拦截」场景下复现；正常写入路径已在真实剪贴板实测（`readText` 与页面值相等）。
3. **埋点网络层**：仅验证 `window.umami.track` 被以正确事件名调用，未验证 `umami.qiaomu.ai` 是否真实收到请求（离线/采样策略不可控）。
4. **安装包本体**：DMG 的签名、公证、体积与 SHA-256 属 `joeseesun/sip` 仓库，本仓库无法验证；本次仅确认页面展示值与 `content.mjs` 一致。
5. **`npm run og` 未执行**：OG 分享图需 headless Chrome + 字体，本次未重生成，`og.png` 仍为旧构建产物（未纳入回归）。
6. **外部字体/CDN 降级**：`fonts.googleapis.com`、`fontsapi.zeoseven.com`、`umami.qiaomu.ai` 的离线降级与 FOIT/FOUT 表现未测（本次环境可联网，仅观察到字体回流会影响 F4 的落点）。
7. **跨浏览器 `dialog` 兼容降级**（`showModal` 不可用时的 `open` 属性分支）未覆盖。

## 六、证据索引（`regression-a/evidence/`）

| 文件 | 说明 |
| --- | --- |
| `build-and-analytics.log` | `npm run build` + `npm run check:analytics` 完整输出 |
| `check_structure.py` | 结构断言脚本（h1/重复 id/JSON-LD/canonical/hreflang/og/sitemap/llms/死链），0 FAIL |
| `responsive.json` | 4 宽度 × 8 路由溢出与触控目标明细 |
| `copy.json` | 复制三态 26 条断言 + 原始快照（含剪贴板实际内容） |
| `interaction.json` | 抽屉、FAQ 深链、Tab 顺序、控制台异常原始数据 |
| `1440-*.png` / `390-*.png` | 8 条路由桌面/移动整页截图 |
| `360-home-header.png` / `320-home-header.png` / `320-en-header.png` | 窄屏页头 |
| `320-en-download.png` | F1 溢出证据（按钮右侧截断） |
| `390-drawer-open.png` | 抽屉打开态 |
| `faq-deeplink-*.png` | FAQ 深链展开与落点 |
| `focus-ring-download.png` | 键盘焦点环 |
| `1440-modal-reward.png` | 弹窗与二维码 |

## 七、复测建议（不修改产品的修复方向）

1. F1：`.dl-actions .btn` 增加 `min-width: 0` 并允许换行（或在 `max-width:360px` 下把按钮文案换成短标签）。
2. F2：`.brand-link` / `.brand-zh` 加 `flex: 0 0 auto; white-space: nowrap;`，或 320px 下隐藏 `.brand-zh`。
3. F3：移动端为 `.editorial-link`、`.release-agent`、`.faq-more` 增加 `min-height: var(--tap-min)`（可用 `padding` 撑高而不改版式）。
4. F4：只保留 `scroll-margin-top` 或 `scroll-padding-top` 其一（建议去掉 details 的 `scroll-margin-top:96px`）。
