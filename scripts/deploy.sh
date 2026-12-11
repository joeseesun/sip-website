#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

node build.mjs
node scripts/check-analytics.mjs

rsync -az --delete \
  --exclude='.well-known/' \
  dist/ myvps:/www/wwwroot/sip.qiaomu.ai/

echo "Deployed dist/ -> myvps:/www/wwwroot/sip.qiaomu.ai/"
node scripts/check-analytics.mjs --live
