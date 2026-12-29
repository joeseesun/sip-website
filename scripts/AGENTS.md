# scripts/
> L2 | Parent: ../AGENTS.md

make-images.py: 校验七张原生窗口的比例。等比转码 WebP 并导出站点图标。
poster.mjs: 在 Chrome 中导出书桌透明底图供分享卡使用。
history.mjs: 从 GitHub 公开发行附件提取各平台的历史安装包。
check-mirrors.mjs: 核对两站文件长度和同一非零偏移的字节。验证四个入口。
check-guide.mjs: 验证三条下载线路。 比对 MCP 服务卡与安装说明。隔离浏览器核验Android 安装包与校验值、站内更新记录、双语 Chrome 商店地址、Safari 问答跳转、安装、离线、语言固定、原图尺寸、章节导航、彩蛋、动效和下载。
make-og.mjs: 读取当前版本、小猫图标与书桌生成双语分享图。
check-analytics.mjs: 对本地或线上八个页面验证统计脚本。
deploy.sh: 本机触发主干工作流。CI 发布后核对线上字节和统计，失败则回退。

[PROTOCOL]: Update this header on change, then check AGENTS.md
