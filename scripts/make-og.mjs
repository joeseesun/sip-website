#!/usr/bin/env node
/**
 * [INPUT]: 发布版本、应用图标与 Three.js 首帧。
 * [OUTPUT]: public/og.png（1200 × 630）。
 * [POS]: 本地生成分享卡片。构建时直接复制。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {chromium} from 'playwright-core';
import {readFileSync} from 'node:fs';
import {RELEASE} from '../src/content.mjs';
const data = path => 'data:image/'+path.split('.').pop()+';base64,'+readFileSync('public/'+path,'base64');
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage({viewport:{width:1200,height:630}});
  await page.setContent(`<!doctype html><html lang="zh"><meta charset="utf-8"><style>
  body{background:linear-gradient(#fffdf8,#ffce95);height:630px;margin:0;color:#221e1a;font:600 32px -apple-system,"PingFang SC",sans-serif}
  header{display:flex;align-items:center;gap:14px;padding:75px 0 0 72px}
  small{font:500 20px system-ui;color:#9e410b}
  h1{margin:55px 0 54px 70px;font-size:76px;line-height:1.22;letter-spacing:-5px}
  span{color:#ed5703}
  footer{font-size:20px;margin-left:74px;color:#664f3a}
  aside{position:absolute;right:0;top:34px;filter:drop-shadow(0 25px 16px #b0612638)}
  </style><header><img width="52" src="${data('brand/mark.png')}">Sip 细品 <small>${RELEASE.tag}</small></header>
  <h1>全网信息，<br><span>一处细品。</span></h1><footer>全模态精读 · 本机 AI · MCP　/　macOS &amp; Win</footer>
  <aside><img width="690" src="${data('img/book.webp')}"></aside></html>`);
  await page.screenshot({path:'public/og.png'});
}finally{await browser.close()}
