# deploy/
> L2 | Parent: ../AGENTS.md

README.md: 记录站点目录、SSH 授权与回退。
receive.py: 限定 SSH 发布和回退命令。只写本站版本目录和链接。
test_receive.py: 在临时目录验证发布、坏包和回退边界。
sip-cache.conf: 在 http 层按地址版本参数选择缓存时长。
sip.qiaomu.ai.conf: 正式 HTTPS 入口引入的静态路由。离线脚本每次复验。两种语言使用同一种清单类型。压缩文本，带摘要的静态资源长期缓存。
sip.qiaomu.ai.headers.conf: 安全响应头。由各 location 引入，放在 /etc/nginx/snippets/。
sip.qiaomu.ai.http.conf: 保留共享 ACME 验证目录和 HTTPS 跳转。

[PROTOCOL]: Update this header on change, then check AGENTS.md
