/**
 * [INPUT]: readingRoom 矢量窗景和本机 Chrome。
 * [OUTPUT]: 1600 像素宽的透明 book.webp。
 * [POS]: 首页同源静态图，供分享图与安装清单使用。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {chromium} from 'playwright-core';
import {writeFileSync} from 'node:fs';
import {readingRoom} from '../src/cat.mjs';
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage();
  const data=await page.evaluate(async svg=>{
    const img=new Image();
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=1600;
    canvas.height=1212;
    canvas.getContext('2d').drawImage(img,0,0,1600,1212);
    return canvas.toDataURL('image/webp',.97);
  },readingRoom());
  writeFileSync('public/img/book.webp',Buffer.from(data.split(',')[1],'base64'));
}finally{await browser.close()}
