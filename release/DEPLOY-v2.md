# DEPLOY v2 — Sip 官网 Paper Edition (v0.2.0)

> 离线发布包说明。云端沙箱无 `myvps` SSH 凭据、22 端口不可达且未安装 rsync，故改用可本地执行的发布包，由发布负责人在有权限的机器上执行。
> **不要**在服务器上手工修改 `dist/` 内容；所有页面由 `node build.mjs` 生成。

## 0. 产物与校验值

| 文件 | 字节 | SHA-256 |
| --- | --- | --- |
| `sip-website-dist-v0.2.0-paper.tar.gz` | 1,668,193 | `563b0ac28740e0f7fa74b6d263951730262b3ef0da9db6fc4bf8ab127deb2ad7` |
| `sip-redesign-a-v2.patch`（源码补丁，基线 `8ea68b3`） | 186,368 | `d100c75ac33690c62837fbcc44644f2427d500999c0105e980f32c43e3322065` |

本地先自检：

```bash
cd /workspace/sip-website-rpngpw6z/release
shasum -a 256 -c <<'EOF'
563b0ac28740e0f7fa74b6d263951730262b3ef0da9db6fc4bf8ab127deb2ad7  sip-website-dist-v0.2.0-paper.tar.gz
d100c75ac33690c62837fbcc44644f2427d500999c0105e980f32c43e3322065  sip-redesign-a-v2.patch
EOF
tar -tzf sip-website-dist-v0.2.0-paper.tar.gz | grep -c -v '/$'   # 期望 31
```

## 1. 目标

```
myvps:/www/wwwroot/sip.qiaomu.ai/
```

- SSH 别名：`myvps`（按 `deploy/README.md`，DNS `A sip.qiaomu.ai -> 76.13.103.27`，Cloudflare 未代理）
- 站点根：`/www/wwwroot/sip.qiaomu.ai`
- Nginx vhost：`/www/server/panel/vhost/nginx/sip.qiaomu.ai.conf`（本次**无需改动**，静态目录不变）
- 所需权限：可用 `myvps` 私钥免交互登录（通常为 root），本机需 `scp`/`rsync`；远端需 `rsync`（宝塔面板一般自带）

## 2. 发布前备份（必须先做）

```bash
TS=$(date +%Y%m%d%H%M%S)
ssh myvps "set -e; cd /www/wwwroot; cp -a sip.qiaomu.ai sip.qiaomu.ai.bak-$TS; du -sh sip.qiaomu.ai.bak-$TS; readlink -f sip.qiaomu.ai.bak-$TS"
```

记下输出的备份绝对路径，回滚时使用。建议同时确认远端已有 `rsync`：

```bash
ssh myvps 'command -v rsync && nginx -v'
```

## 3. 发布（两种方式，任选其一）

### 方式 A：仓库标准 `npm run deploy`（在本地仓库、且有 myvps 凭据的机器执行）

```bash
cd /workspace/sip-website-rpngpw6z
npm run build
npm run check:analytics
npm run deploy     # scripts/deploy.sh：build + check + rsync -az --delete（排除 .well-known/）+ --live 复核
```

`scripts/deploy.sh` 的实际命令等价于：

```bash
node build.mjs
node scripts/check-analytics.mjs
rsync -az --delete --exclude='.well-known/' dist/ myvps:/www/wwwroot/sip.qiaomu.ai/
node scripts/check-analytics.mjs --live
```

### 方式 B：使用本发布包的 tar.gz（离线/跨机传输）

```bash
cd /workspace/sip-website-rpngpw6z/release
shasum -a 256 sip-website-dist-v0.2.0-paper.tar.gz   # 与第 0 节一致后再继续

scp sip-website-dist-v0.2.0-paper.tar.gz myvps:/tmp/

ssh myvps 'set -e
  rm -rf /tmp/sip-dist-v0.2.0 && mkdir -p /tmp/sip-dist-v0.2.0
  tar -xzf /tmp/sip-website-dist-v0.2.0-paper.tar.gz -C /tmp/sip-dist-v0.2.0
  find /tmp/sip-dist-v0.2.0 -type f | wc -l                 # 期望 31
  rsync -a --delete --exclude=".well-known/" /tmp/sip-dist-v0.2.0/ /www/wwwroot/sip.qiaomu.ai/
  rm -f /tmp/sip-website-dist-v0.2.0-paper.tar.gz
'
```

说明：

- `--delete` 会删除远端多余文件，但 `.well-known/` 被排除，ACME 续期目录保持不动
- 内容使用带版本号查询串（`styles.css?v=d5b59197`、`site.js?v=b519e362`），不会造成旧 CSS/JS 缓存串味
- 图片按 SHA 命名查询串，Nginx 对 `webp/png/jpg/woff2` 设 30d immutable；本次仅内容变更，无需清理 CDN（Cloudflare 未代理）

## 4. 发布后验证（全部通过才算完成）

### 4.1 八个路由与 robots/sitemap/llms

```bash
for p in / /features/ /download/ /faq/ /en/ /en/features/ /en/download/ /en/faq/ /sitemap.xml /robots.txt /llms.txt; do
  curl -sS -o /dev/null -w "%{http_code} %{content_type} %{size_download}  $p\n" "https://sip.qiaomu.ai$p"
done
# 期望：8 条 HTML 全部 200 text/html；sitemap 200 text/xml；robots/llms 200 text/plain
```

### 4.2 Paper Edition 标识与资源版本

```bash
curl -s https://sip.qiaomu.ai/ | grep -o '<title>[^<]*</title>'
# 期望：<title>Sip 细品 — macOS AI 信息学习客户端</title>

curl -s https://sip.qiaomu.ai/ | grep -o 'styles.css?v=[a-z0-9]*'
# 期望：styles.css?v=d5b59197

curl -s https://sip.qiaomu.ai/ | grep -c 'figcap-a'
# 期望：>= 5（纸本图注组件存在）

curl -s https://sip.qiaomu.ai/en/ | grep -o '<title>[^<]*</title>'
# 期望：<title>Sip — Native macOS AI Learning Client</title>
```

### 4.3 下载页与 SHA-256 复制

```bash
curl -sI https://sip.qiaomu.ai/download/ | head -8
curl -s https://sip.qiaomu.ai/download/ | grep -o 'data-copy-target="dmg-sha256"'
curl -s https://sip.qiaomu.ai/download/ | grep -o '1e0765a8a0889eb2f4860f6b1910f5a540e5a96fe306eefc9b42c88cd6ab1d18' | head -1
curl -s https://sip.qiaomu.ai/download/ | grep -o 'RELEASE V0.2.0'
```

浏览器手工验收（关键）：

1. 打开 `https://sip.qiaomu.ai/download/`，点「复制 SHA-256」→ 提示「已复制 SHA-256。」，粘贴到终端比对为 `1e0765a8…6ab1d18`
2. 禁止剪贴板（Chrome DevTools → Rendering 或站点权限）后重试 → 必须显示红色「复制失败…请手动选中」，**不得**提示成功；按钮文案恢复为「复制 SHA-256」，校验值自动选中
3. `/en/download/` 重复 1–2（英文提示文案）

### 4.4 统计脚本

```bash
cd /workspace/sip-website-rpngpw6z
node scripts/check-analytics.mjs --live
# 期望：PASS: All 8 routes verified (LIVE) with Umami ID 5f2f27d3-f90e-545b-b98a-83227a098c4d
```

### 4.5 HTTP 头信息留档

```bash
for p in / /download/ /llms.txt /styles.css; do
  echo "== $p"; curl -sSI "https://sip.qiaomu.ai$p" | sed -n '1,8p'
done
```

## 5. 回滚

```bash
# 1) 找到发布前备份
ssh myvps 'ls -dt /www/wwwroot/sip.qiaomu.ai.bak-* | head -3'

# 2) 回滚（保留 .well-known/）
ssh myvps 'set -e
  rsync -a --delete --exclude=".well-known/" /www/wwwroot/sip.qiaomu.ai.bak-<TS>/ /www/wwwroot/sip.qiaomu.ai/
'
```

- 静态站点，无需 `nginx -s reload`；如改了 vhost 才需要 `nginx -t && nginx -s reload`
- 回滚后用 4.1–4.4 复验；确认无误再删除旧备份

## 6. 记录

| 项 | 值 |
| --- | --- |
| 目标 | `myvps:/www/wwwroot/sip.qiaomu.ai/` |
| 版本 | v0.2.0 (build 6) · Paper Edition |
| 安装包 | `Sip-0.2.0-macos-arm64.dmg` · 98.8 MB（103,651,214 B） |
| 安装包 SHA-256 | `1e0765a8a0889eb2f4860f6b1910f5a540e5a96fe306eefc9b42c88cd6ab1d18` |
| 备份路径 | 发布时填写 |
| 发布时间 / 执行人 | 发布时填写 |
| 备注 | 云端沙箱无 SSH 凭据、22 端口超时、无 rsync，故未在云端执行发布 |
