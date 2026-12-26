# src/
> L2 | Parent: ../AGENTS.md

content.mjs: 仅为元数据完整且版本一致的 AppImage 生成下载链接。提供双语文案和发布元数据。下载链接和安装指引共用版本、校验值与 Homebrew 命令。
home.mjs: 组合书桌、下载、可放大的原生截图和阅读入口。
cat.mjs: 输出大幅书桌与不同姿态的小猫矢量图。
companion.mjs: 输出章节导航、问答搜索和页脚安装入口。
downloads.mjs: 输出可用平台直链与历史版本选择器。
history.json: 记录公开发布的安装包文件名。由 npm run history 刷新。
offline.mjs: 生成双语清单与本地资源白名单。
worker.js: 优先联网获取页面。断网时读取完整指南。
guide.css: 定义下载矩阵、章节、问题列表和安装提示。
llms.mjs: 区分两种 Linux 安装包。用发布元数据生成安装助手说明。
agent-ready.mjs: 在机器可读清单中单列 Linux AppImage。生成 AgentReady 全套协议产物（`/llms-full.txt`、8 路由独立 Markdown、`/release.json`、`/skills/install-sip/SKILL.md`、`/.well-known/agent-skills/index.json`、`/.well-known/api-catalog`、`/.well-known/mcp/server-card.json` 与含 `Content-Signal` 的 `/robots.txt`）。
book.js: 追踪视线并切换听读姿态。离屏时暂停。
book.css: 定义书本场景、截图展台与全站响应式主题。
icons.mjs: 提供内联 SVG 操作图标与平台图标（Apple / Windows / Linux）。
site.js: 控制弹窗、复制、截图和菜单。筛选问答与旧版本。高亮推荐平台并注册离线指南。
styles.css: 定义页面排版、色板和响应式布局。

release.json: 记录正式标签、构建号与各平台安装包摘要。由客户端发版脚本生成。

[PROTOCOL]: Update this header on change, then check AGENTS.md
