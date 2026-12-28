# deploy/
> L2 | Parent: ../AGENTS.md

README.md: 记录域名、证书和安装清单部署检查。
sip.qiaomu.ai.conf: 正式 HTTPS 路由。离线脚本每次复验。两种语言使用同一种清单类型。压缩文本，带摘要的静态资源长期缓存。
sip.qiaomu.ai.headers.conf: 安全响应头。由各 location 引入，放在 /etc/nginx/snippets/。
sip.qiaomu.ai.http.conf: 首次申请证书的 HTTP 配置。

[PROTOCOL]: Update this header on change, then check AGENTS.md
