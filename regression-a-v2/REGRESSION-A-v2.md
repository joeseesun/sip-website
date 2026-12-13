# Sip 官网「A 纸本全站重设计」v2 补丁 — 独立回归报告

| 项 | 值 |
| --- | --- |
| 补丁 | `/trae/shared/agv2_7cf7df67914ed9d33c9cf20c2d905da950676f57/redesign-a/sip-redesign-a-v2.patch`（186,368 字节） |
| SHA-256 | `d100c75ac33690c62837fbcc44644f2427d500999c0105e980f32c43e3322065`（复核一致） |
| 基线提交 | `8ea68b3eb25e1633e673548797053a0a78738d2e` |
| 工作区处理 | 原分支 `trae/agent-a0cb2e16a36a2ce8` 的 v1 结果已由上游提交为 `96e9ca7`。本次从基线新建本地分支 `trae/regression-a-v2`（非游离 HEAD）后 `git apply` v2，未提交、未推送、未部署 |
| 应用结果 | `git apply --check` 与 `git apply` 均干净通过，仅改 `build.mjs`、`src/content.mjs`、`src/site.js`、`src/styles.css` |
| 构建 | `npm run build` → `Built sip.qiaomu.ai (Paper Edition · v0.2.0)`（0 退出） |
| 统计校验 | `npm run check:analytics` → `PASS: All 8 routes verified (LOCAL)` |
| 环境 | Node v22.23.4；Chrome 157.0.8103.38（CDP 驱动）；`python3 -m http.server 4173 --directory dist` |
| v1→v2 变更面 | `build.mjs` 1 行（JSON-LD downloadUrl）、`src/styles.css` 37 行；`src/content.mjs`、`src/site.js` 与 v1 完全相同 |

## 一、结论

**判定：通过（1 项口径待产品确认）。** F1、F3、F4 已按验收值修复且未引入新回归；JSON-LD `downloadUrl` 已还原为 latest 别名；结构、内容、复制三态、抽屉、键盘、控制台全部复跑通过。**F2 的「裁切」问题已消除，但实现方式是 ≤340px 隐藏「细品」**（而非单行显示），与「320px 下「细品」单行不裁」的字面口径存在差异，需产品确认。

| 项 | v1 结论 | v2 复测 | 关键实测值 |
| --- | --- | --- | --- |
| F1 320px 英文下载页溢出 | 失败（+39px） | **通过** | `scrollWidth 320 / clientWidth 320`，溢出 0；CTA 242×58px，完整在视口内，文字不截断、换行 2 行 |
| F2 320px 英文页头「细品」 | 失败（裁切 17px） | **部分通过（待确认）** | 320/340：`细品` `display:none`（隐藏）；341–390：单行显示、`scrollWidth == clientWidth`、无溢出 |
| F3 移动端 6 个行内链接命中区 | 失败（19–25px） | **通过** | 命中带 44px（`::after`），6 个链接两两不重叠，四向命中测试均命中自身 |
| F4 FAQ `#cards-export` 落点 | 偏移 186px | **通过** | 390px 落点 **78px**；1440px 落点 **90px**；均未被粘性页头遮挡 |
| JSON-LD downloadUrl | 被改为固定版本 URL | **通过** | 4 个含 SoftwareApplication 的页面均为 `releases/latest/download/Sip-macos-arm64.dmg` |
| 新回归（320/360/390/1440 × 8 路由溢出） | — | **0 处** | 32/32 组合溢出均为 0 |
| 复制三态（中英） | 26/26 | **26/26** | 全部断言通过 |
| 抽屉 / FAQ 深链 / 键盘 / 控制台 | 通过 | **通过** | 0 未捕获异常、0 console error |
| 零新增依赖 | 通过 | **通过** | 仅 `node:` 内置模块；无新增文件；`dist/` 未跟踪未被手改 |

## 二、修复点逐条验证

### F1 320px 英文下载页无横向溢出、CTA 完整 ✅

- 实测（320px，`/en/download/`）：`documentElement.scrollWidth = clientWidth = 320`，**溢出 0**；越界元素列表为空。
- CTA `.dl-actions > a.btn.btn-ink`：`242 × 58px`，`left 39 / right 281`，**完全在视口内**；内部 `<span>` `scrollWidth == clientWidth`（无截断），`white-space: normal`、`min-width: 0`，文案分行 2 行且全文保留 `Download Sip-0.2.0-macos-arm64.dmg`；高度 58px ≥ 44px。
- 对照：360px / 390px 同样 0 溢出、CTA 完整。
- 修复位置：[styles.css:1228-1237](file:///workspace/sip-website-acb6jufp/src/styles.css#L1228-L1237)（`min-width:0; height:auto; min-height:44px; white-space:normal; overflow-wrap:anywhere`）。
- 证据：`evidence/320-en-download.png`、`evidence/f1-f2.json`。

### F2 320px 英文页头「细品」 ⚠️ 裁切已消除，但改为隐藏

| 宽度 | `.brand-zh` 状态 | 品牌宽度 | 是否裁切 | 页面溢出 |
| --- | --- | --- | --- | --- |
| 320 | `display:none`（不可见） | 57px | 否 | 0 |
| 340 | `display:none`（不可见） | 57px | 否 | 0 |
| 341 / 345 / 350 / 355 / 359 / 360 | 可见，**单行** | 95px | 否（`scrollWidth == clientWidth`） | 0 |
| 390 | 可见，单行 | 95px | 否 | 0 |

- 结论：v1 的「细品」竖排断裂与 17px 裁切**已消失**；但 320px 下「细品」**不显示**（`@media (max-width:340px){ .brand-zh{display:none} }`，[styles.css:1130-1132](file:///workspace/sip-website-acb6jufp/src/styles.css#L1130-L1132)），因此不满足「320px 下「细品」单行不裁」中的"显示"部分。
- 若验收要求 320px 必须显示「细品」，则需改为缩字号/缩间距方案（例如 320px 下 `font-size:12px; letter-spacing:0` 并保留单行）；若接受隐藏品牌副标，则本项可判通过。**需产品确认口径。**
- 依据样式：`.brand-link{flex:0 0 auto}` [styles.css:153](file:///workspace/sip-website-acb6jufp/src/styles.css#L153)、`.brand-zh{white-space:nowrap}` [styles.css:166](file:///workspace/sip-website-acb6jufp/src/styles.css#L166)。
- 证据：`evidence/320-en-header.png`、`evidence/320-zh-header.png`、`evidence/360-en-header.png`、`evidence/f1-f2.json`。

### F3 移动端首页 6 个行内链接命中区 ≥44px 且不重叠 ✅

实现方式：`@media (max-width:720px)` 给 `.scene-link / .release-link / .release-agent / .editorial-link`（`.faq-more` 复用 `.editorial-link`）加 `position:relative` + `::after` 44px 覆盖层（[styles.css:1143-1158](file:///workspace/sip-website-acb6jufp/src/styles.css#L1143-L1158)）。可见盒高仍为 19–25px，**命中带为 44px**。

命中测试（`document.elementFromPoint`，每链接取样 6 点：中心、±15/21px、左右边角）：

| 宽度 | 路由 | 链接数 | 44px 命中带 | 四向命中自身 | 命中带两两重叠 |
| --- | --- | --- | --- | --- | --- |
| 390 | `/` | 6 | 6/6（`::after` height=44px） | 6/6 | 0 |
| 390 | `/en/` | 6 | 6/6 | 6/6 | 0 |
| 360 | `/` `/en/` | 6 / 6 | 6/6 | 6/6 | 0 |
| 320 | `/` `/en/` | 6 / 6 | 6/6 | 6/6 | 0 |
| 1440 | `/` | 6 | 无覆盖层（`::after: none`，桌面无需 44px） | — | — |

- 命中带绝对区间示例（390px `/`）：`5977–6021`、`6192–6236`、`6406–6450`、`7859–7903`、`7998–8042`、`8691–8735`，彼此不相交；与其它可点击元素无交集（自命中除外）。
- 证据：`evidence/f3-hitarea.json`、`evidence/390-home-links.png`、`evidence/390-home.png`。

### F4 FAQ 深链落点 ✅

| 宽度 | 首次测量 `top` | 字体稳定后 `top` | 页头高 | 是否被页头遮挡 | 展开 |
| --- | --- | --- | --- | --- | --- |
| 390 | 355 → 稳定 | **78px** | 63px | 否 | `open=true` |
| 1440 | 296 → 稳定 | **90px** | 77px | 否 | `open=true` |

- 与验收值（390/约 78px、1440/约 90px）完全一致：移除 `details` 的 `scroll-margin-top`（[styles.css:912](file:///workspace/sip-website-acb6jufp/src/styles.css#L912)），移动端 `html{scroll-padding-top:78px}`（[styles.css:1135](file:///workspace/sip-website-acb6jufp/src/styles.css#L1135)），桌面保持 `90px`（[styles.css:94](file:///workspace/sip-website-acb6jufp/src/styles.css#L94)）。
- `hashchange` 到 `#install-warning` 同样展开并落在 78px / 90px；无效锚点 `#no-such-anchor` **不滚动、不报错**、已展开项不受影响（`exceptions: []`）。
- 证据：`evidence/390-faq-deeplink.png`、`evidence/1440-faq-deeplink.png`、`evidence/interaction.json`。

### JSON-LD `downloadUrl` 已还原 ✅

[build.mjs:122](file:///workspace/sip-website-acb6jufp/build.mjs#L122) `downloadUrl: RELEASE.dmgLatestUrl`；实测 4 个含 `SoftwareApplication` 的页面（`/`、`/en/`、`/download/`、`/en/download/`）该字段均为 `https://github.com/joeseesun/sip/releases/latest/download/Sip-macos-arm64.dmg`，同时页面 CTA 仍指向固定版本 URL，两者并存且各 1 处。

## 三、全量回归（v2）

1. **构建与路由**：`npm run build`、`npm run check:analytics` 通过；8 条路由 HTTP 200；每页 h1=1、无重复 id；JSON-LD 全部 `JSON.parse` 成功；canonical 自指且与 `og:url` 一致；hreflang `zh-Hans/en/x-default` 成对互指；`og:title/description/image/type/site_name/url` 齐全且 `og:image` 为绝对地址；`sitemap.xml` 8 条且与 8 路由一致；站内无死链。
2. **内容事实**：`1,342+` 仅出现在 `src/content.mjs:28` 常量（另 `:26` 注释、`scripts/make-og.mjs:148` 硬编码，见观察）；全仓无 `1,360+`；`RELEASE` 全部字段与基线一致；体积仅 `98.8 MB`（20 处）、版本仅 `v0.2.0`（95 处）、SHA-256 三处一致；FAQ 11 条（中/英）；无 `other-platforms`、无「一个工作日内回复」SLA、无「复制该条链接」功能。
3. **复制 SHA-256 三态（中英各 13 条断言，共 26 条全通过）**：正常写入时 `readText()` 等于页面 SHA + `notice-ok` + 埋点 `copy-sha256`；Clipboard 拒绝且 `execCommand=false` 时 `notice-danger`、无成功样式/埋点、SHA 全选可 ⌘C、按钮文案回落、标签不伪装已复制；`execCommand=true` 兜底判成功并埋点；失败后恢复正常复制并校验剪贴板内容。
4. **移动抽屉（390px）**：`aria-expanded` false→true→false、`aria-label` 同步、`body.nav-open` + `overflow:hidden`、真实滚轮滚动被拦截、Esc 关闭并回焦菜单按钮、点击抽屉链接关闭并跳转、放大窗口自动收起；抽屉项高度 47/47/47/47/44/44/44/44。
5. **FAQ 深链**：11 个 `<details>` 与 11 个 id 全部保留，原生 `<details>/<summary>` 结构未变。
6. **键盘与控制台**：Tab 顺序（跳转链接 → 品牌 → 导航 → 语言 → 按钮 → 面包屑 → CTA → 复制 → FAQ），14 次 Tab 全部有 2px accent 焦点环；8 路由 + 复制/Esc 交互 **0 未捕获异常、0 console error**。
7. **响应式矩阵**：320/360/390/1440 × 8 路由 = 32 组，**横向溢出全部为 0**（v1 的 320 `/en/download/` 已修复，未出现新溢出）。
8. **依赖与仓库卫生**：`package.json` 无 `dependencies`/`devDependencies`；`build.mjs` 只 import `node:crypto/fs/path/url` 与仓库内模块；无新增文件（除本报告的 `regression-a-v2/`）；`dist/` 未被跟踪、未手工改动；未提交/推送/部署。

证据：`evidence/build-analytics-structure.log`、`evidence/responsive.json`、`evidence/copy.json`、`evidence/interaction.json`、`evidence/1440-*.png`、`evidence/390-*.png`、`evidence/focus-ring-download.png`、`evidence/390-drawer-open.png`。

## 四、观察（与 v1 相同，非本次补丁引入，不阻断）

| 编号 | 观察 | 依据 |
| --- | --- | --- |
| O1 | `scripts/make-og.mjs:148` 仍硬编码 `1,342+`，改 `FACTS.sources` 时分享图会漏改 | `grep -rn "1,342+" src build.mjs scripts` |
| O2 | `src/content.mjs:193/376/943` 直接写「7 款 / 7 CLIs」未用 `FACTS.localAgents` | 同上 |
| O3 | `llms.txt` 只列 4 条中文路由 + `/en/`，未列 3 条英文子页（`sitemap.xml` 8/8 正常，与基线一致） | `evidence/build-analytics-structure.log` 中 `llms.txt 缺少路由` 三行 |
| O4 | 首页 hero 图 `figcaption` 为 `1600 × 998`，`<img height="997">`，差 1px | `dist/index.html` |
| O5 | `::after` 命中带为不可见的扩展热区（可见高度仍是 19–25px）；纯视觉审阅者可能仍认为"链接偏小"，但命中测试已满足 44px | `evidence/f3-hitarea.json` |

## 五、未覆盖 / 无法验证

1. **真机与真触屏**：Chrome 157 headless + CDP 模拟；iOS Safari / Android Chrome 真机、`hover` 与 `backdrop-filter` 差异、字体渲染差异未覆盖。
2. **44px 命中带的真实触摸**：以 `elementFromPoint` 命中测试 + CDP 坐标点击验证，未在真机用手指验证（理论上等价，但不完全等同）。
3. **剪贴板拒绝的真实成因**：拒绝与 `execCommand` 返回值通过运行时 stub 模拟；真实权限拦截（无用户手势、企业策略）未复现。正常写入路径已在真实剪贴板实测。
4. **埋点网络层**：只验证 `window.umami.track` 被以正确事件名调用，未验证 `umami.qiaomu.ai` 实际收到请求。
5. **安装包本体**（签名/公证/体积/SHA-256）属 `joeseesun/sip`，本仓库无法验证。
6. **`npm run og` 未执行**，`og.png` 仍为旧构建产物。
7. **外部字体/CDN 离线降级**未测；已观察到字体回流会把深链首次落点（355/296px）修正到最终值（78/90px）。
8. **`dialog.showModal` 不可用时的降级分支**未覆盖。
9. **340px 边界**：≤340 隐藏「细品」、≥341 显示，属人为断点；未测 341–359 区间内更长英文按钮文案（如未来版本号变长）是否再次挤压。

## 六、证据索引（`regression-a-v2/evidence/`）

| 文件 | 说明 |
| --- | --- |
| `build-analytics-structure.log` | build + check:analytics + 结构断言完整输出（仅 3 行 llms.txt 观察项） |
| `check_structure.py` | 结构断言脚本（h1/重复 id/JSON-LD/canonical/hreflang/og/sitemap/llms/死链） |
| `f1-f2.json` | F1 320/360/390 溢出与 CTA 明细；F2 320/340/341/345/350/355/359/360/390 品牌实测 |
| `f3-hitarea.json` | F3 六链接 44px 命中带区间、两两重叠、与其它可点击元素交叠 |
| `responsive.json` | 4 宽度 × 8 路由溢出与触控明细（32 组全 0 溢出） |
| `copy.json` | 复制三态 26 条断言 + 原始快照 |
| `interaction.json` | 抽屉、FAQ 深链、Tab 顺序、控制台异常原始数据 |
| `320-en-download.png` / `320-en-header.png` / `320-zh-header.png` / `360-en-header.png` | F1/F2 证据截图 |
| `1440-*.png` / `390-*.png` | 8 路由桌面整页 / 移动视口截图 |
| `390-faq-deeplink.png` / `1440-faq-deeplink.png` | F4 落点截图 |
| `390-drawer-open.png` / `focus-ring-download.png` | 抽屉与焦点环 |

## 七、后续建议

1. F2 口径确认：若要求 320px 显示「细品」，把 `@media (max-width:340px)` 的 `display:none` 换成缩小字号/字距的单行方案；若接受隐藏，请在验收单注明。
2. O1/O2 可顺手把 `make-og.mjs` 与三处「7 款」改为引用 `FACTS`，避免后续改数漏改。
3. 340px 断点建议补一条 341–359px 的视觉回归截图，防止未来英文按钮文案变长再次挤压品牌。
4. v1 报告与证据仍在提交 `96e9ca7` 的 `regression-a/` 路径下（当前分支工作区未包含），如需保留历史请勿在该提交上做变基。
