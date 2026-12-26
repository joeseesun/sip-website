/**
 * [INPUT]: 本地 dist 静态站、playwright-core 和独立 Chrome 配置。
 * [OUTPUT]: 核对安装清单、八个页面、七张原图、平台直链、站内导航和离线加载。
 * [POS]: 使用回环端口。不触发安装、下载、部署和外部统计。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {createServer} from 'node:http';
import {extname,join,resolve,sep} from 'node:path';
import {RELEASE} from '../src/content.mjs';

const root=resolve('dist');
const types={'.css':'text/css','.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json',
  '.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const file=join(root,path,path.endsWith('/')?'index.html':'');
  try {
    assert.ok(file.startsWith(root+sep));
    res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');
    res.end(await readFile(file));
  }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const tmp=await mkdtemp(join(tmpdir(),'sip-site-'));
const urls=[RELEASE.dmgVersionedUrl,RELEASE.intelUrl,RELEASE.winSha&&RELEASE.winUrl,
  RELEASE.linuxSha&&RELEASE.linuxUrl,RELEASE.appImageUrl].filter(Boolean).sort();
const paths=['/','/en/'].flatMap(lang=>['','download/','features/','faq/'].map(r=>lang+r));
let browser;
try{
  browser=await chromium.launchPersistentContext(tmp,{channel:'chrome',headless:true});
  const page=browser.pages()[0],errors=[];
  page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  await browser.route('https://**/*',r=>r.fulfill({status:200,body:''}));
  const cdp=await browser.newCDPSession(page);
  for(const path of paths){
    await page.goto(origin+path);
    await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://sip.qiaomu.ai'+path);
    assert.equal(await page.locator('link[hreflang]').count(),3);
    const ld=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    assert.ok(ld.length);
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')]
      .filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)),[]);
    for (const width of [1440,768,390,320]){
      await page.setViewportSize({width,height:824});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' '+width);
    }
    if(path==='/' || path==='/en/'){
      assert.deepEqual((await cdp.send('Page.getAppManifest')).errors,[]);
      assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors,[]);
      await page.locator('.pet-button').click();
      assert.ok(await page.locator('.cat-stage.listening .grin').isVisible());
      await page.locator('.pet-button').press('Enter');
      assert.equal(await page.locator('.cat-stage.listening').count(),0);
      const tabs=await page.locator('[data-shot]').all();
      assert.equal(tabs.length,6);
      for (const tab of tabs) {
        await tab.click();
        const id=await tab.getAttribute('data-shot');
        assert.ok(await page.locator('#'+id+' .shot-link').isVisible());
      }
    }
    const shots=await page.locator('a.shot-link').all();
    const count=path.endsWith('/features/')?7:path==='/'||path==='/en/'?6:0;
    assert.equal(shots.length,count);
    const sources=new Set();
    for(const link of shots){
      const url=await link.getAttribute('href');
      assert.match(url,/^\/img\/[a-z-]+\.webp\?v=[a-f0-9]+$/);
      assert.equal(await link.locator('img').getAttribute('src'),url);
      sources.add(url);
      const size=await link.locator('img').evaluate(async img=>{
        img.loading='eager';
        await img.decode();
        return [img.naturalWidth,img.naturalHeight];
      });
      assert.deepEqual(size,[2400,1543]);
    }
    assert.equal(sources.size,count);
    for(const group of await page.locator('.packages').all()){
      assert.deepEqual(await group.locator('a:visible').evaluateAll(items=>items.map(a=>a.href).sort()),urls);
    }
    if(path.endsWith('/faq/')){
      const box=page.locator('#questions');
      await box.fill('zzzzzzz');
      assert.equal(await page.locator('#answers details:visible').count(),0);
      await box.fill('AI');
      await box.press('Enter');
      assert.ok(await page.locator('#answers details:visible[open]').count());
    }
    if(path.endsWith('/download/')){
      await page.locator('#history select').selectOption({label:'v0.1.0'});
      assert.equal(await page.locator('.historical:visible a').count(),1);
      const checksum=page.locator('#apple-silicon .dl-checksum summary');
      await checksum.click();
      assert.ok((await page.locator('#apple-silicon .dl-checksum').innerText()).includes(RELEASE.dmgSha256));
    }
  }
  await browser.setOffline(true);
  for(const path of paths){
    await page.goto(origin+path+'?test=offline');
    await page.locator('.offline-note').waitFor();
    await page.evaluate(()=>{for(const img of document.images)img.loading='eager';});
    await page.waitForFunction(()=>document.styleSheets.length && Array.from(document.images).every(img=>img.naturalWidth>0));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS · 8 routes · 4 widths · Chrome installability · offline assets · cat · screenshots · downloads · FAQ');
} finally {
  await browser?.close();
  server.close();
  await rm(tmp,{recursive:true,force:true});
}
