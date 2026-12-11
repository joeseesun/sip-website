#!/usr/bin/env node
// Renders public/og.png (1200x630) in Paloma Index editorial style via headless Chrome.
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(ROOT, 'public');
const TMP = join(ROOT, '.brand-tmp');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
mkdirSync(TMP, { recursive: true });

const html = `<!doctype html>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: "Noto Serif SC";
    src: url("file:///Users/joe/Documents/ChatGPT/qiaomu-allinone-reader/assets/fonts/notoserif.woff2") format("woff2");
    font-weight: 100 900;
  }
  @font-face {
    font-family: "LXGW WenKai";
    src: url("file:///Users/joe/Documents/ChatGPT/qiaomu-allinone-reader/assets/fonts/wenkai.woff2") format("woff2");
    font-weight: 100 900;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #f5f4f0;
    color: #11110f;
    font-family: "Noto Serif SC", Georgia, serif;
    position: relative;
  }
  .nav {
    position: absolute;
    top: 38px;
    left: 64px;
    right: 64px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: "PingFang SC", "Helvetica Neue", sans-serif;
    font-size: 16px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 700;
  }
  .brand img {
    width: 28px;
    height: 28px;
    border-radius: 6px;
  }
  .brand-zh {
    font-weight: 400;
    color: #75736b;
  }
  .nav-right {
    font-size: 14px;
    color: #4c4b46;
    letter-spacing: 0.04em;
  }
  h1 {
    position: absolute;
    left: 64px;
    top: 104px;
    margin: 0;
    font-size: 112px;
    line-height: 0.96;
    font-weight: 600;
    letter-spacing: -0.045em;
    z-index: 2;
  }
  .ice {
    position: absolute;
    right: 64px;
    top: 186px;
    width: 640px;
    height: 368px;
    background: #d6dce2;
    padding: 22px;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .ice img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top left;
    border: 1px solid rgba(17,17,15,0.12);
  }
  .meta {
    position: absolute;
    left: 64px;
    bottom: 84px;
    width: 400px;
    font-family: "PingFang SC", "Helvetica Neue", sans-serif;
    font-size: 17px;
    line-height: 1.65;
    color: #4c4b46;
  }
  .foot {
    position: absolute;
    left: 64px;
    right: 64px;
    bottom: 28px;
    padding-top: 14px;
    border-top: 1px solid #cecdc7;
    display: flex;
    justify-content: space-between;
    font-family: "SF Mono", Menlo, monospace;
    font-size: 13px;
    color: #75736b;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
</style>
<div class="nav">
  <div class="brand"><img src="file://${PUB}/icons/icon-512.png"><span>Sip</span><span class="brand-zh">细品</span></div>
  <div class="nav-right">RSS — 视频播客 — 电子书 — AI 伴读</div>
</div>
<h1>少刷信息流<br>细品知识—</h1>
<div class="ice">
  <img src="file://${PUB}/img/workspace.webp">
</div>
<div class="meta">macOS Apple Silicon 原生 AI 信息学习工作台 · 1,342+ 信源 · 7 款本机免 Key Agent</div>
<div class="foot">
  <span>sip.qiaomu.ai</span>
  <span>v0.1.0 · macOS 14+ · Local SQLite</span>
</div>`;

const file = join(TMP, 'og.html');
writeFileSync(file, html);
execFileSync(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    '--virtual-time-budget=3000',
    `--screenshot=${join(PUB, 'og.png')}`,
    `file://${file}`,
  ],
  { stdio: 'ignore' }
);
console.log('og.png written');
