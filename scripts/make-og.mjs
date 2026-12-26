#!/usr/bin/env node
/**
 * [INPUT]: 发布版本、小猫标志与书桌静态图。
 * [OUTPUT]: 1200 × 630 的中英文分享卡。
 * [POS]: 本地生成。构建器按语言选图并加摘要。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {chromium} from 'playwright-core';
import {readFileSync} from 'node:fs';
import {RELEASE} from '../src/content.mjs';
const data = path => 'data:image/'+path.split('.').pop()+';base64,'+readFileSync('public/'+path,'base64');
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage({viewport:{width:1200,height:630}});
  for(const zh of [true,false]){
    await page.setContent(`<!doctype html><html lang="${zh?'zh':'en'}"><meta charset="utf-8"><style>
    body{background:linear-gradient(#fffcf7,#ffe4bf);height:630px;margin:0;color:#221e1a;font:600 36px -apple-system,"PingFang SC",sans-serif}
    header{display:flex;align-items:center;gap:14px;padding:86px 0 0 68px}
    small{font:500 20px system-ui;color:#9e410b}
    h1{margin:55px 0 50px 64px;font-size:78px;line-height:1.17;letter-spacing:-4px}
    span{color:#eb590e}
    footer{font-size:24px;margin-left:70px;color:#664f3a}
    aside{position:absolute;right:22px;top:67px}
    </style><header><img width="57" src="${data('brand/mark.png')}">Sip 细品 <small>${zh?RELEASE.tag:''}</small></header>
    <h1>${zh?'读点喜欢的，<br><span>慢慢细品。</span>':'Stay curious.<br><span>Take a sip.</span>'}</h1>
    <footer>${zh?'双语阅读 · 播客精听 · AI 伴读':'Bilingual books · Podcasts · AI'}</footer>
    <aside><img width="654" src="${data('img/book.webp')}"></aside></html>`);
    await page.screenshot({path:zh?'public/og.png':'public/og-en.png'});
  }
} finally {await browser.close()}
