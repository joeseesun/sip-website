# Sip 官网
Node.js 20+ 与 esbuild 0.25.12 静态构建。正式站为 https://sip.qiaomu.ai/。
- src/ 提供中英文文案、样式与页面交互。首页嵌入歪头猫书桌、六章导览和功能全景。八个页面共用语言选择。按语言生成可离线访问的官网指南。
- assets/ 保存橙底歪头猫和七个原生窗口的实拍截图。
- public/ 存放发布用图标、截图与分享图。
- public/extension-privacy.html 单独披露扩展的网页、配对与语音数据流。无统计脚本。
- src/images.mjs 为截图和海报提供多尺寸地址。离线指南只预存最小图。
- scripts/ 生成资源、验证统计并触发主干部署。
- deploy/ 提供东京和洛杉矶的安装包镜像。按公开清单验证 SHA-256。脚本复查两站续传。
- .github/workflows/ 提供推送 main 自动构建、备份、原子切换静态目录与线上逐文件验收。
- build.mjs 独立发布 iOS TestFlight 公测（附扫码二维码弹窗）与 Android 手机、平板和墨水屏签名 APK。下载页内嵌桌面更新记录。首页和下载页直达细品 Chrome 商店。按公开元数据为下载页生成 Linux 双格式入口。用资源摘要生成带版本的链接。绘制页面前应用浏览器语言或手选偏好。分别生成中英文安装清单。
- package.json 定义构建、验证和部署命令。
- umami-id.txt 标识本站的独立统计项目。

发布前核对安装包签名、公证、版本和哈希。
先运行 npm ci。更改场景后运行 npm run poster。
运行 npm run og、npm run build、npm run check:guide 和 npm run check:analytics。
推送或合并到 main 自动触发 GitHub Actions 发布（云端沙箱勿尝试直连 myvps SSH，勿提交 preview/、release/ 等临时产物）。
上线后复核八条路由及下载文件。

- src/release.json 由 Sip 的 scripts/sync-release.py 写入。安装包与热更新分开记录。

[PROTOCOL]: Update this header on change, then check AGENTS.md
