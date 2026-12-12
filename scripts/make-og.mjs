#!/usr/bin/env node
/**
 * [INPUT]: src/content.mjs 与 public 品牌资源。
 * [OUTPUT]: 用当前版本与橙色图标生成分享图。
 * [POS]: 官网静态资源构建。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
// Renders public/og.png (1200x630) in clean, non-overlapping Paloma Index editorial style.
import { RELEASE } from '../src/content.mjs';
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
    left: 60px;
    right: 60px;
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
    font-family: "LXGW WenKai", serif;
    font-weight: 400;
    color: #75736b;
  }
  .nav-right {
    font-size: 13.5px;
    color: #4c4b46;
    letter-spacing: 0.04em;
  }
  .left {
    position: absolute;
    left: 60px;
    top: 126px;
    width: 460px;
  }
  .eyebrow {
    font-family: "SF Mono", Menlo, monospace;
    font-size: 12px;
    letter-spacing: 0.12em;
    color: #75736b;
    margin-bottom: 18px;
  }
  h1 {
    margin: 0;
    font-size: 56px;
    line-height: 1.18;
    font-weight: 600;
    letter-spacing: -0.025em;
  }
  .meta {
    margin-top: 24px;
    font-family: "PingFang SC", "Helvetica Neue", sans-serif;
    font-size: 18px;
    line-height: 1.7;
    color: #4c4b46;
  }
  .ice {
    position: absolute;
    right: 60px;
    top: 112px;
    width: 580px;
    height: 410px;
    background: #d6dce2;
    padding: 26px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .ice img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top left;
    border-radius: 6px;
    border: 1px solid rgba(17,17,15,0.1);
    box-shadow: 0 20px 44px -18px rgba(17,17,15,0.24);
  }
  .foot {
    position: absolute;
    left: 60px;
    right: 60px;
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
<div class="left">
  <div class="eyebrow">MACOS APPLE SILICON · V${RELEASE.version}</div>
  <h1>少刷信息流，<br>把好内容<br>细品成知识。</h1>
  <div class="meta">1,342+ 精选信源 · 7 款本机免 Key Agent · 纯本地 SQLite 隐私工作台</div>
</div>
<div class="ice">
  <img src="file://${PUB}/img/workspace.webp">
</div>
<div class="foot">
  <span>sip.qiaomu.ai</span>
  <span>v${RELEASE.version} · macOS 14+ · Local SQLite</span>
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
