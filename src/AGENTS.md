# src/
> L2 | Parent: ../AGENTS.md

content.mjs: 仅为元数据完整且版本一致的 AppImage 生成下载链接。提供双语文案和发布元数据。下载链接和安装指引共用版本、校验值与 Homebrew 命令。
home.mjs: 用功能目录和截图生成中英文首页。
llms.mjs: 区分两种 Linux 安装包。用发布元数据生成安装助手说明。
agent-ready.mjs: 在机器可读清单中单列 Linux AppImage。生成 AgentReady 全套协议产物（`/llms-full.txt`、8 路由独立 Markdown、`/release.json`、`/skills/install-sip/SKILL.md`、`/.well-known/agent-skills/index.json`、`/.well-known/api-catalog`、`/.well-known/mcp/server-card.json` 与含 `Content-Signal` 的 `/robots.txt`）。
book.js: 用 Three.js 绘制书本与悬浮物。离屏时暂停。
book.css: 定义书本场景、截图展台与全站响应式主题。
icons.mjs: 提供内联 SVG 操作图标与平台图标（Apple / Windows / Linux）。
site.js: 控制弹窗、复制、截图切换、移动导航与桌面平台自动推荐高亮。
styles.css: 定义页面排版、色板和响应式布局。

release.json: 记录正式标签、构建号与各平台安装包摘要。由客户端发版脚本生成。

[PROTOCOL]: Update this header on change, then check AGENTS.md
