# src/
> L2 | Parent: ../AGENTS.md

content.mjs: 仅为元数据完整且版本一致的 AppImage 生成下载链接。统一 Chrome 商店地址。提供双语文案和发布元数据。下载页和功能页链接到 Safari 启用问答。下载链接和安装指引共用版本、校验值与 Homebrew 命令。
changelog.mjs: 生成站内桌面更新记录。核对公开标签并转义正文。
home.mjs: 链接到站内更新记录。组合书桌、滚动导览和全平台下载。提供 Mac 安装提示词。
language.mjs: 构建时嵌入语言判断和菜单。手选优先。保留查询和锚点。
journey.mjs: 读取功能目录的七张实拍。生成六章导览和功能全景墙。
journey.js: 高亮可见章节。首次可见时播放演示。记录本页摸过的小猫。
journey.css: 排列图文、悬浮目录及功能全景。定义字幕、海报和小猫动效。
cat.mjs: 输出大幅书桌与章节小猫及道具的矢量图。
companion.mjs: 输出章节导航、问答搜索和页脚安装入口。
ios.mjs: 校验 iOS TestFlight 公测链接、最低版本与设备元数据。
ios.json: 记录 iOS TestFlight 公测地址、App Store TestFlight 链接、系统版本与包名。
android.mjs: 校验独立签名包元数据并生成公开 APK 直链。
android.json: 记录 Android 版本、字节数、文件与证书摘要。
downloads.mjs: 生成同版东京、洛杉矶和 GitHub 地址。区分商店与历史安装包。
history.json: 记录公开发布的安装包文件名。由 npm run history 刷新。
offline.mjs: 生成双语清单与本地资源白名单。
worker.js: 优先联网获取页面。断网时读取完整指南。
guide.css: 定义语言菜单、下载线路与备用入口、下载矩阵、更新记录、章节、问题列表和安装提示。
llms.mjs: 分列 Android 和 Chrome 下载地址。区分两种 Linux 安装包。用发布元数据生成安装助手说明。说明 Safari 由用户按站授权。
agent-ready.mjs: 首页与下载页的 Markdown 附 Chrome 商店地址。安装指南与服务卡共用本机 MCP 说明。服务卡只列举只读工具。机器清单分列 Android 与桌面安装包。生成 AgentReady 全套协议产物（`/llms-full.txt`、8 路由独立 Markdown、`/release.json`、`/skills/install-sip/SKILL.md`、`/.well-known/agent-skills/index.json`、`/.well-known/api-catalog`、`/.well-known/mcp/server-card.json` 与含 `Content-Signal` 的 `/robots.txt`）。
book.js: 加载首页导览交互。追踪视线并切换听读姿态。离屏时暂停。
book.css: 定义书本场景、实拍放大入口与全站响应式主题。
icons.mjs: 提供内联 SVG 操作图标（含二维码）与平台图标（Apple / Windows / Linux / Android / Chrome）。
site.js: 比较两个镜像的首个 64 KiB。手选线路优先。控制弹窗、复制和菜单。筛选问答与旧版本。识别 iPhone、iPad、Android 并高亮推荐平台并注册离线指南。
styles.css: 定义页面排版、色板和响应式布局。

release.json: 记录正式标签、构建号与各平台安装包摘要。由客户端发版脚本生成。

[PROTOCOL]: Update this header on change, then check AGENTS.md
