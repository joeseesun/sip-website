# Sip 官网
Node.js 20+ 与 esbuild 0.25.12 静态构建。正式站为 https://sip.qiaomu.ai/。
- src/ 提供中英文文案、样式与页面交互。首页单独加载 Three.js 0.180.0。
- assets/ 保存客户端标志和示例窗口截图。
- public/ 存放发布用图标、截图与分享图。
- public/extension-privacy.html 单独披露扩展的网页、配对与语音数据流。无统计脚本。
- scripts/ 生成资源、验证统计并同步到站点。
- deploy/ 记录 Nginx 站点与证书部署。
- .github/workflows/ 提供推送 main 自动构建、备份、同步 myvps 与线上验收工作流。
- build.mjs 按公开元数据为下载页生成 Linux 双格式入口。用资源摘要生成带版本的链接。
- package.json 定义构建、验证和部署命令。
- umami-id.txt 标识本站的独立统计项目。

发布前核对安装包签名、公证、版本和哈希。
先运行 npm ci。更改场景后运行 npm run poster。
运行 npm run og、npm run build 和 npm run check:analytics。
推送或合并到 main 自动触发 GitHub Actions 发布（云端沙箱勿尝试直连 myvps SSH，勿提交 preview/、release/ 等临时产物）。
上线后复核八条路由及下载文件。

- src/release.json 由 Sip 的 scripts/sync-release.py 写入。安装包与热更新分开记录。

[PROTOCOL]: Update this header on change, then check AGENTS.md
