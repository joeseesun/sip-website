#!/usr/bin/env bash
# [INPUT]: main 的构建、专用 SSH 密钥及固定主机公钥。
# [OUTPUT]: 发布后核对公开文件。验收失败时只回退本次版本。
# [POS]: 本机通过 Actions 重发主干。只有 CI 上传静态文件。
# [PROTOCOL]: Update this header on change, then check AGENTS.md
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "${1:-}" != --ci ]]; then
  exec gh workflow run deploy.yml --ref main
fi
: "${SIP_HOST:?}" "${SIP_HOST_KEY:?}" "${SIP_DEPLOY_KEY:?}" "${GITHUB_SHA:?}" "${GITHUB_RUN_ID:?}" "${GITHUB_RUN_ATTEMPT:?}"
umask 077
work=$(mktemp -d)
version="$GITHUB_SHA-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
remote() {
  ssh -F /dev/null -o BatchMode=yes -o StrictHostKeyChecking=yes \
    -o UserKnownHostsFile="$work/known_hosts" -o IdentitiesOnly=yes \
    -o ConnectTimeout=15 -i "$work/key" "sipdeploy@$SIP_HOST" "$1 $version"
}
published=0
finish() {
  result=$?
  if [[ "$published" == 1 && "$result" != 0 ]]; then
    echo '::warning::线上校验失败，尝试回退本次版本'
    remote rollback || echo '::error::回退未完成，请检查当前版本'
  fi
  rm -r "$work"
  exit "$result"
}
trap finish EXIT
printf '%s\n' "$SIP_DEPLOY_KEY" > "$work/key"
printf '%s %s\n' "$SIP_HOST" "$SIP_HOST_KEY" > "$work/known_hosts"
unset SIP_DEPLOY_KEY
tar -czf "$work/site.tar.gz" -C dist .
remote publish < "$work/site.tar.gz"
published=1
node scripts/check-analytics.mjs --live
for file in index.html features/index.html download/index.html faq/index.html \
  en/index.html en/features/index.html en/download/index.html en/faq/index.html \
  sitemap.xml robots.txt llms.txt llms-full.txt release.json index.md \
  .well-known/agent-skills/index.json .well-known/api-catalog .well-known/mcp/server-card.json \
  styles.css site.js book.js img/book.webp sw.js img/hero-workspace-800.webp; do
  curl --max-time 20 --retry 2 -fsS --compressed "https://sip.qiaomu.ai/${file%index.html}" -o "$work/live"
  cmp "dist/$file" "$work/live"
  echo "OK $file"
done
echo LIVE_VERIFICATION_PASS
