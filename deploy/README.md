# Sip 官网部署

公开入口是 https://sip.qiaomu.ai/ 。重装服务器后先核对 DNS、HTTPS 入口和当前文件摘要。备份机也有同名目录，仅凭目录无法判断生产入口。

## 首次配置

- 生产机运行 Nginx。保留共享证书、HTTP 验证目录、健康检查和字幕接口。只在 Sip 的 HTTPS server 中引入 `/etc/nginx/snippets/sip.qiaomu.ai.conf`。将同名静态配置和头文件放入 snippets，`sip-cache.conf` 放入 conf.d。备份后运行 `nginx -t` 并平滑重载。工作流不会修改 Nginx。
- 为站点创建无 sudo 权限的 `sipdeploy`。在 `/var/www/qm-sites/sip/releases/` 导入已验旧站。将 `current` 链接到 `releases/<旧版本>`。站点账号需要写入 releases 和站点根目录。密钥、程序与 SSH 配置必须由管理员单独保管。
- 以管理员身份将 `receive.py` 安装到 `/usr/local/lib/sip-website/receive.py`。仅接受受限公钥，前缀为 `restrict,command="/usr/bin/python3 -I /usr/local/lib/sip-website/receive.py"`。更新接收程序时先跑 `python3 -B deploy/test_receive.py`。
- 在 GitHub Actions 配置 `SIP_HOST`、`SIP_HOST_KEY`（经管理员通道核对的 ED25519 公钥，含类型、不含主机名）和 `SIP_DEPLOY_KEY`（本站专用私钥）。切勿上传管理员密钥。

## 发布和回退

推送 main，或执行 `npm run deploy` 重发最新主干。工作流核对八条路由、统计和线上文件内容。失败时仅回退对应版本。保留五份历史版本和初始备份。若任务被强行取消，先检查 current 和 previous 的目标。确认仍是本次发布后，管理员可在生产机执行以下命令。

```sh
sudo -u sipdeploy env SSH_ORIGINAL_COMMAND="rollback <完整提交>-<运行编号>-<尝试次数>" /usr/bin/python3 -I /usr/local/lib/sip-website/receive.py
```

线上还需验证 `/api/health`、`/healthz`、Markdown 协商、离线脚本复验、带参数的静态缓存、gzip、下载链接与响应头。备用包独立保存，不切换域名。

## 安装包镜像

安装包独立于静态网站的 64 MiB 限额。东京和洛杉矶每分钟检查官网公开的 release.json。只读完整安装包的版本和摘要。OTA 沿用原版。两站分别从 GitHub 获取安装包，全部通过 SHA-256 校验后再逐文件原子替换。每种格式保留当前版与一个旧版。每天重算摘要，拒绝在剩余空间不足 2 GiB 时开始下载。

两站建立无登录权限的系统用户 sipmirror。让该用户独占写入 /var/www/sip-downloads/installers。管理员将 mirror.py 置于 /usr/local/lib/sip-website/，把 sip-mirror.service 和 sip-mirror.timer 放入 /etc/systemd/system/。执行 systemctl daemon-reload 和 systemctl enable --now sip-mirror.timer。通过 journalctl -u sip-mirror.service 检查同步。东京站使用独立证书和 sip-jp.qiaomu.ai.conf，仅在 `/installers/` 路由开启 `access_log /www/wwwlogs/sip-jp.qiaomu.ai.access.log;`（标准 combined 格式），并由 `/etc/logrotate.d/sip-jp-downloads` 每日轮转保留 90 天。洛杉矶使用原站点片段。更新前备份，nginx -t 通过再重载。

发布后短暂缺包时，东京转到官网，官网转到指定 GitHub 仓库。检查 node scripts/check-mirrors.mjs --wait。两地必须直接返回 200 和 206。此检查在页面上线后独立运行。失败时检查磁盘、日志和 GitHub 的同名附件。修复后执行 systemctl start sip-mirror.service 并重新检查。回退时先还原旧网页，保留已发出的文件链接。
