#!/usr/bin/env node
// Verifies Umami tracker injection locally in dist/ or live on https://sip.qiaomu.ai
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = process.argv.includes('--live');
const EXPECTED_SRC = 'https://umami.qiaomu.ai/script.js';
const EXPECTED_ID = (
  process.env.UMAMI_WEBSITE_ID ||
  (existsSync(join(ROOT, 'umami-id.txt')) ? readFileSync(join(ROOT, 'umami-id.txt'), 'utf8') : '')
).trim();

const ROUTES = ['/', '/features/', '/download/', '/faq/', '/en/', '/en/features/', '/en/download/', '/en/faq/'];

if (!EXPECTED_ID) {
  console.error('FAIL: Missing umami-id.txt / UMAMI_WEBSITE_ID');
  process.exit(1);
}

let failed = false;
for (const route of ROUTES) {
  let html = '';
  if (LIVE) {
    const res = await fetch(`https://sip.qiaomu.ai${route}`);
    if (!res.ok) {
      console.error(`FAIL ${route}: HTTP ${res.status}`);
      failed = true;
      continue;
    }
    html = await res.text();
  } else {
    const rel = route === '/' ? 'index.html' : `${route.slice(1)}index.html`;
    html = readFileSync(join(ROOT, 'dist', rel), 'utf8');
  }
  const hasSrc = html.includes(`src="${EXPECTED_SRC}"`);
  const hasId = html.includes(`data-website-id="${EXPECTED_ID}"`);
  if (!hasSrc || !hasId) {
    console.error(`FAIL ${route}: hasSrc=${hasSrc}, hasId=${hasId}`);
    failed = true;
  } else {
    console.log(`OK   ${route}`);
  }
}

if (failed) process.exit(1);
console.log(`PASS: All ${ROUTES.length} routes verified (${LIVE ? 'LIVE' : 'LOCAL'}) with Umami ID ${EXPECTED_ID}`);
