# Sip 官网
Node.js 20+ 静态构建。正式站为 https://sip.qiaomu.ai/。
- src/ 提供中英文文案、样式与页面交互。
- assets/ 保存客户端标志和示例窗口截图。
- public/ 存放发布用图标、截图与分享图。
- scripts/ 生成资源、验证统计并同步到站点。
- deploy/ 记录 Nginx 站点与证书部署。
- build.mjs 用资源摘要生成带版本的链接。
- package.json 定义构建、验证和部署命令。
- umami-id.txt 标识本站的独立统计项目。

发布前核对安装包签名、公证、版本和哈希。
运行 npm run og、npm run build 和 npm run check:analytics。
上线后复核八条路由及下载文件。

[PROTOCOL]: Update this header on change, then check AGENTS.md
