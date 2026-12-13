# 校验清单 — Sip 官网 v0.2.0 Paper Edition 发布包

发布目标：`myvps:/www/wwwroot/sip.qiaomu.ai/`
产物生成时间：2026-12-14（Asia/Shanghai）· 源码基线 `8ea68b3`

## 1. 文件清单

| # | 文件（绝对路径） | 字节 | SHA-256 |
| --- | --- | --- | --- |
| 1 | `/workspace/sip-website-rpngpw6z/release/sip-website-dist-v0.2.0-paper.tar.gz` | 1,668,193 | `563b0ac28740e0f7fa74b6d263951730262b3ef0da9db6fc4bf8ab127deb2ad7` |
| 2 | `/workspace/sip-website-rpngpw6z/release/sip-redesign-a-v2.patch` | 186,368 | `d100c75ac33690c62837fbcc44644f2427d500999c0105e980f32c43e3322065` |
| 3 | `/workspace/sip-website-rpngpw6z/release/DEPLOY-v2.md` | 6,676 | `b6b1ac7ee34395ae9401bf7c75a6edd9df8688581983843dbc01781bb9e09a68` |
| 4 | `/workspace/sip-website-rpngpw6z/release/CHECKLIST-v2.md`（本文件，自哈希不列） | — | — |

`dist/` 打包内容：31 个文件，含 8 条路由、404、sitemap.xml、robots.txt、llms.txt、manifest.webmanifest、styles.css、site.js、品牌图标与 7 张 WebP 截图。

## 2. 包完整性（发布前必做）

```bash
cd /workspace/sip-website-rpngpw6z/release
shasum -a 256 sip-website-dist-v0.2.0-paper.tar.gz sip-redesign-a-v2.patch
tar -tzf sip-website-dist-v0.2.0-paper.tar.gz | grep -c -v '/$'
```

- [ ] tar.gz 哈希 = `563b0ac2…deb2ad7`
- [ ] patch 哈希 = `d100c75a…322065`
- [ ] 文件数 = 31
- [ ] 包内 8 个 index.html：`./index.html`、`./features/index.html`、`./download/index.html`、`./faq/index.html`、`./en/` 下同构四条

## 3. 构建与本地校验（已由开发侧完成，可复跑）

```bash
cd /workspace/sip-website-rpngpw6z
npm run build            # → Built sip.qiaomu.ai (Paper Edition · v0.2.0)
npm run check:analytics  # → PASS: All 8 routes verified (LOCAL) with Umami ID 5f2f27d3-f90e-545b-b98a-83227a098c4d
```

- [x] 构建通过
- [x] 本地 8 路由统计校验 PASS
- [x] 工作区无无关改动（`git status` 干净）
- [x] 补丁与工作树一致（补丁 SHA = `git diff 8ea68b3` 结果 SHA）
- [x] 发布元数据未改动：版本 `0.2.0` / 体积 `98.8 MB` / SHA-256 `1e0765a8…6ab1d18` / 下载链接

## 4. 事实口径核对（发布前）

| 项 | 站点值 | 真实安装包（GitHub Releases API v0.2.0） | 结果 |
| --- | --- | --- | --- |
| 版本 | v0.2.0 (build 6) | tag v0.2.0 | 一致 |
| 文件名 | Sip-0.2.0-macos-arm64.dmg | 同名 | 一致 |
| SHA-256 | `1e0765a8a0889eb2f4860f6b1910f5a540e5a96fe306eefc9b42c88cd6ab1d18` | `sha256:1e0765a8a0889eb2f4860f6b1910f5a540e5a96fe306eefc9b42c88cd6ab1d18` | 一致 |
| 体积 | 98.8 MB | 103,651,214 B（= 98.85 MiB） | 一致（MiB 标注） |
| 精选源数量 | `1,342+`（`FACTS.sources` 单点） | 用户确认为准 | 一致 |

- [ ] 发布负责人复核上表

## 5. 发布前远端备份

```bash
TS=$(date +%Y%m%d%H%M%S)
ssh myvps "set -e; cd /www/wwwroot; cp -a sip.qiaomu.ai sip.qiaomu.ai.bak-$TS; readlink -f sip.qiaomu.ai.bak-$TS"
```

- [ ] 备份完成，路径记录：`__________________________`
- [ ] 远端 `rsync` 可用（`ssh myvps 'command -v rsync'`）

## 6. 发布

按 `DEPLOY-v2.md` 第 3 节，方式 A（`npm run deploy`）或方式 B（tar.gz + 远端 rsync）。

核心命令（方式 B）：

```bash
scp sip-website-dist-v0.2.0-paper.tar.gz myvps:/tmp/
ssh myvps 'set -e
  rm -rf /tmp/sip-dist-v0.2.0 && mkdir -p /tmp/sip-dist-v0.2.0
  tar -xzf /tmp/sip-website-dist-v0.2.0-paper.tar.gz -C /tmp/sip-dist-v0.2.0
  find /tmp/sip-dist-v0.2.0 -type f | wc -l
  rsync -a --delete --exclude=".well-known/" /tmp/sip-dist-v0.2.0/ /www/wwwroot/sip.qiaomu.ai/
'
```

- [ ] `--delete` 已启用
- [ ] `.well-known/` 已排除
- [ ] 远端文件数 = 31

## 7. 发布后验收（逐项打勾，任一失败即回滚）

| # | 检查 | 期望 | 结果 |
| --- | --- | --- | --- |
| 1 | `/` | 200 · text/html · `<title>Sip 细品 — macOS AI 信息学习客户端</title>` | ☐ |
| 2 | `/features/` | 200 · text/html | ☐ |
| 3 | `/download/` | 200 · text/html · 含 `RELEASE V0.2.0` 与 `data-copy-target="dmg-sha256"` | ☐ |
| 4 | `/faq/` | 200 · text/html | ☐ |
| 5 | `/en/` | 200 · text/html · `<title>Sip — Native macOS AI Learning Client</title>` | ☐ |
| 6 | `/en/features/` | 200 · text/html | ☐ |
| 7 | `/en/download/` | 200 · text/html | ☐ |
| 8 | `/en/faq/` | 200 · text/html | ☐ |
| 9 | `styles.css?v=` | `d5b59197` | ☐ |
| 10 | `site.js?v=` | `b519e362` | ☐ |
| 11 | Paper Edition 组件 | 首页 `figcap-a` ≥ 5 处、`class="rail"` 存在 | ☐ |
| 12 | 复制 SHA（正常） | 提示「已复制 SHA-256。」且粘贴值 = `1e0765a8…6ab1d18` | ☐ |
| 13 | 复制 SHA（拒绝） | 红色「复制失败…请手动选中」，无成功提示，校验值被选中 | ☐ |
| 14 | 英文复制文案 | 与 12/13 对应的英文提示 | ☐ |
| 15 | `/sitemap.xml` | 200 · text/xml · 8 条 url + hreflang | ☐ |
| 16 | `/robots.txt` | 200 · text/plain · 含 Sitemap | ☐ |
| 17 | `/llms.txt` | 200 · text/plain · v0.2.0 / 1,342+ | ☐ |
| 18 | `node scripts/check-analytics.mjs --live` | `PASS: All 8 routes verified (LIVE)` | ☐ |
| 19 | 320/390 移动端 | 无横向溢出、页头不裁切、下载按钮完整 | ☐ |
| 20 | HTTP 头留档 | HSTS / X-Content-Type-Options / Referrer-Policy / X-Frame-Options 存在 | ☐ |

## 8. 回滚触发条件与命令

触发：任一 200/内容校验失败、复制逻辑误报成功、静态资源 404、统计校验失败。

```bash
ssh myvps 'set -e
  rsync -a --delete --exclude=".well-known/" /www/wwwroot/sip.qiaomu.ai.bak-<TS>/ /www/wwwroot/sip.qiaomu.ai/
'
```

- [ ] 回滚后重跑第 7 节 1–8、18

## 9. 已知限制

- 云端沙箱无法完成发布：无 `myvps` SSH 别名/私钥、`76.13.103.27:22` 连接超时、未安装 rsync。本包为离线交付，需在具备凭据与网络的环境执行。
- 真机 Gatekeeper/公证弹窗、真实系统剪贴板（非受控环境）未测。
- FAQ 为 11 条（`other-platforms` 待产品确认后补）。

## 10. 签核

| 角色 | 姓名 | 时间 | 结论 |
| --- | --- | --- | --- |
| 发布执行 |  |  |  |
| 复核 |  |  |  |
