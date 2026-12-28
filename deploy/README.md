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
