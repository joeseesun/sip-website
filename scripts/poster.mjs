/**
 * [INPUT]: Three.js 首屏场景和本机 Chrome。
 * [OUTPUT]: public/img/book.webp。
 * [POS]: 从实时场景导出静态首帧，供弱设备和分享图使用。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {chromium} from 'playwright-core';
import {build} from 'esbuild';
import {writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
mkdirSync('.brand-tmp',{recursive:true});
const {outputFiles}=await build({entryPoints:['src/book.js'],bundle:true,write:false});
writeFileSync('.brand-tmp/book.html','<canvas id="book"></canvas>');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage();
 await page.goto(pathToFileURL('.brand-tmp/book.html')+'?studio');
 await page.evaluate(code=>(0,eval)(code),outputFiles[0].text);
 const data=await page.locator('canvas').evaluate(el=>{
   if(!el.classList.contains('ready')) throw Error('WebGL2 unavailable');
   return el.toDataURL('image/webp',.96);
 });
 writeFileSync('public/img/book.webp',Buffer.from(data.split(',')[1],'base64'));
}finally{await browser.close()}
