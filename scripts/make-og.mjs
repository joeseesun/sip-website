#!/usr/bin/env node
// Renders public/og.png (1200x630) in Swiss International Typographic Style via headless Chrome.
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
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #FFFFFF;
    color: #111110;
    font-family: "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
    position: relative;
  }
  .top-bar {
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 10px;
    background: #C93326;
  }
  .grid-bg {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(17,17,16,0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(17,17,16,0.05) 1px, transparent 1px);
    background-size: 100px 90px;
  }
  .left {
    position: absolute;
    left: 64px;
    top: 66px;
    width: 520px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .brand img {
    width: 54px;
    height: 54px;
    border-radius: 10px;
  }
  .brand-name {
    font-size: 32px;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  .brand-name span {
    color: #C93326;
  }
  .brand-zh {
    font-size: 20px;
    color: #716C64;
    margin-left: 8px;
    font-weight: 500;
  }
  .eyebrow {
    margin-top: 34px;
    font-family: "SF Mono", Menlo, monospace;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: #C93326;
  }
  h1 {
    margin: 16px 0 0;
    font-size: 48px;
    line-height: 1.18;
    font-weight: 800;
    letter-spacing: -0.025em;
  }
  .sub {
    margin-top: 24px;
    font-size: 19px;
    line-height: 1.6;
    color: #4A4742;
  }
  .tags {
    margin-top: 28px;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
  .tag {
    padding: 6px 12px;
    border: 1px solid #111110;
    font-size: 14px;
    font-weight: 600;
    background: #F7F6F2;
  }
  .right {
    position: absolute;
    left: 616px;
    top: 76px;
    width: 540px;
    border: 2px solid #111110;
    background: #F7F6F2;
    padding: 14px;
  }
  .right img {
    width: 100%;
    display: block;
    border: 1px solid #E2DFD7;
  }
  .cap {
    margin-top: 10px;
    display: flex;
    justify-content: space-between;
    font-family: "SF Mono", Menlo, monospace;
    font-size: 12px;
    color: #716C64;
  }
  .foot {
    position: absolute;
    left: 64px;
    bottom: 40px;
    right: 64px;
    padding-top: 16px;
    border-top: 2px solid #111110;
    display: flex;
    justify-content: space-between;
    font-family: "SF Mono", Menlo, monospace;
    font-size: 15px;
    font-weight: 600;
    color: #4A4742;
  }
</style>
<div class="top-bar"></div>
<div class="grid-bg"></div>
<div class="left">
  <div class="brand">
    <img src="file://${PUB}/icons/icon-512.png">
    <div><span class="brand-name">Sip<span>.</span></span><span class="brand-zh">细品</span></div>
  </div>
  <div class="eyebrow">MACOS APPLE SILICON · V0.1.0</div>
  <h1>少刷信息流，<br>把好内容细品成知识。</h1>
  <div class="sub">RSS 精选 · 播客双语精读 · 离线电子书<br>本机 AI Agent · 小红书知识卡片</div>
  <div class="tags">
    <span class="tag">1,342+ 信源</span>
    <span class="tag">7 款本机 Agent</span>
    <span class="tag">纯本地 SQLite</span>
  </div>
</div>
<div class="right">
  <img src="file://${PUB}/img/workspace.webp">
  <div class="cap"><span>NATIVE MACOS WORKSPACE</span><span>01 / 06</span></div>
</div>
<div class="foot">
  <span>sip.qiaomu.ai</span>
  <span>FREE · OPEN SOURCE WEBSITE · SWISS EDITION</span>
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
