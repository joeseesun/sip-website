/**
 * [INPUT]: 本地 dist 静态站、playwright-core 和独立 Chrome 配置。
 * [OUTPUT]: 核对 Android 下载与站内更新记录、Chrome 商店入口、Safari 启用路径、MCP 服务卡与安装说明、安装清单、八个页面、语言偏好、六章导览及动效、七张原图、三线切换与平台直链、站内导航和离线加载。
 * [POS]: 使用回环端口。不触发安装、下载、部署和外部统计。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {mirrors} from '../src/downloads.mjs';
import {ANDROID} from '../src/android.mjs';
import {IOS} from '../src/ios.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {createServer} from 'node:http';
import {extname,join,resolve,sep} from 'node:path';
import {FACTS,LINKS,RELEASE} from '../src/content.mjs';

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
const urls=[IOS.url,ANDROID.url,ANDROID.eink?.url,LINKS.chrome,RELEASE.dmgVersionedUrl,RELEASE.intelUrl,RELEASE.winSha&&RELEASE.winUrl,
  RELEASE.linuxSha&&RELEASE.linuxUrl,RELEASE.appImageUrl].filter(Boolean).sort();
const paths=['/','/en/'].flatMap(lang=>['','download/','features/','faq/'].map(r=>lang+r));
let browser;
try{
  const card=JSON.parse(await readFile(join(root,'.well-known/mcp/server-card.json'),'utf8'));
  const guide=await readFile(join(root,'skills/install-sip/SKILL.md'),'utf8');
  assert.equal(card.serverInfo.version,RELEASE.version);
  assert.equal(card.facts.mcpTools,Number(FACTS.mcpTools));
  assert.ok(card.tools.length>0 && new Set(card.tools).size===card.tools.length);
  assert.ok(guide.includes(card.transport.endpoint) && guide.includes(card.transport.authentication.notes));
  assert.ok(guide.includes('/en/faq/#safari') && guide.includes('tools/list'));
  browser=await chromium.launchPersistentContext(tmp,{channel:'chrome',headless:true,locale:'zh-CN'});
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
      await page.emulateMedia({reducedMotion:'reduce'});
      assert.equal(await page.locator('.stop:visible').count(),6);
      assert.equal(await page.locator('.pan-group:visible').count(),7);
      await page.locator('.demo-replay:visible').waitFor({state:'hidden'});
      const links=await page.locator('.wayfinder a').all();
      assert.equal(links.length,7);
      for (const link of links) {
        const id=await link.getAttribute('href');
        await link.click();
        await page.waitForFunction(id=>document.querySelector('.wayfinder [aria-current]')?.hash===id,id);
        const section=page.locator(id);
        const nav=await page.locator('.wayfinder').boundingBox();
        const title=await section.locator('h2').boundingBox();
        assert.ok(title.y>nav.y+nav.height && title.y<824,id);
        if(id==='#modules')continue;
        const cat=section.locator('.kitten button');
        await cat.press('Enter');
        assert.ok(await section.locator('[role=status]').textContent());
      }
      assert.equal(await page.locator('.stamped').count(),1);
      assert.equal(await page.locator('.stop:visible').count(),6);
      await page.emulateMedia({reducedMotion:'no-preference'});
      for(const kind of ['line','paper']){
        const demo=page.locator('.'+kind+'-demo');
        await demo.locator('.demo-replay').click();
        assert.ok(await demo.evaluate(el=>el.getAnimations({subtree:true}).length>=3));
      }
    }
    const shots=await page.locator('a.shot-link').all();
    const count=(path.endsWith('/features/')||path==='/'||path==='/en/')?7:0;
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
        const full=new Image();
        full.src=img.src;
        await full.decode();
        return [full.naturalWidth,full.naturalHeight,img.srcset.split(', ').length];
      });
      assert.deepEqual(size,[2400,1543,3]);
    }
    assert.equal(sources.size,count);
    for(const group of await page.locator('.packages').all()){
      for (const key of ['jp','la','github','jp']) {
        await group.locator('[data-route="'+key+'"]').click();
        const expected=urls.map(url=>(url===IOS.url || url===LINKS.chrome || url===ANDROID.eink?.url) ? url : mirrors(url)[key]).sort();
        assert.deepEqual(await group.locator('a:visible').evaluateAll(items=>items.map(a=>a.href).sort()),expected);
      }
    }
    const english=path.startsWith('/en/');
    if(path==='/' || path==='/en/'){
      assert.equal(await page.locator('.edition').getAttribute('href'),(english?'/en/':'/')+'download/#changelog');
    }
    const safariPath=(english?'/en/':'/')+'faq/#safari';
    if(path.endsWith('/features/') || path.endsWith('/download/')){
      assert.equal(await page.locator('a[href="'+safariPath+'"]:visible').count(),1);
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
      assert.equal(await page.locator('.dl-clipper-banner a[href="'+LINKS.chrome+'"]:visible').count(),1);
      assert.ok((await page.locator('#changelog details[open] summary').first().innerText()).includes(RELEASE.tag));
      assert.ok(await page.locator('#changelog li:visible').count());
      assert.equal(await page.locator('#android-sha').textContent(),ANDROID.sha256);
      assert.equal(await page.locator('#ios .dl-card-cta .btn').first().getAttribute('href'),IOS.url);
      assert.ok(await page.locator('#ios .dl-qr-panel img').evaluate(async img=>{img.loading='eager';await img.decode();return img.naturalWidth>0;}));
      await page.locator('#ios .dl-qr-thumb').click();
      await page.locator('#modal-ios-qr[open]').waitFor();
      assert.ok(await page.locator('#modal-ios-qr img').evaluate(async img=>{img.loading='eager';await img.decode();return img.naturalWidth>0;}));
      await page.locator('#modal-ios-qr [data-modal-close]').click();
      await page.locator('#modal-ios-qr[open]').waitFor({state:'hidden'});
      assert.equal(await page.locator('#android .dl-card-cta .btn').first().getAttribute('href'),mirrors(ANDROID.url).jp);
      if (ANDROID.eink) {
        assert.equal(await page.locator('#android-eink-sha').textContent(),ANDROID.eink.sha256);
        assert.equal(await page.locator('#android .dl-card-cta .btn').nth(1).getAttribute('href'),ANDROID.eink.url);
      }
      await page.locator('#history select').selectOption({label:'v0.1.0'});
      assert.equal(await page.locator('.historical:visible a').count(),1);
      const settings=english?'Open Safari Settings':'打开 Safari 设置';
      assert.ok((await page.locator('.notice').allTextContents()).some(text=>text.includes(settings)));
      const checksum=page.locator('#apple-silicon .dl-checksum summary');
      await checksum.click();
      assert.ok((await page.locator('#apple-silicon .dl-checksum').innerText()).includes(RELEASE.dmgSha256));
      await page.locator('a[href="'+safariPath+'"]').click();
      await page.waitForURL(origin+safariPath);
      const answer=await page.locator('#answers #safari[open] .faq-a').innerText();
      assert.ok(answer.includes(settings) && answer.includes('Sip · 细品'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
  }
  // ---- 全新浏览器语言、明确偏好和手动恢复。使用同源新标签页验证持久性。 ----
  const locale=await browser.newPage();
  await locale.addInitScript(()=>Object.defineProperty(navigator,'languages',{value:['ja-JP','en-US']}));
  await locale.setViewportSize({width:390,height:844});
  locale.setDefaultTimeout(9000);
  const deepLink='features/?from=guide#ebooks';
  const openPicker=async (page,mode)=>{
    await page.locator('.language-picker summary').click();
    await page.locator('[data-locale='+mode+']').click();
  };
  await locale.goto(origin+'/'+deepLink,{waitUntil:'commit'});
  await locale.waitForURL(origin+'/en/'+deepLink);
  await openPicker(locale,'zh');
  await locale.waitForURL(origin+'/'+deepLink);
  await page.goto(origin+'/en/download/?from=guide#history',{waitUntil:'commit'});
  await page.waitForURL(origin+'/download/?from=guide#history');
  await locale.reload();
  assert.equal(await locale.locator('[data-locale=zh]').getAttribute('aria-pressed'),'true');
  // ---- 首次访问只预存小图，避免在后台下载全部原图。 ----
  const cached=await page.evaluate(async()=>{
    let bytes=0,urls=[];
    for(const key of await caches.keys()){
      const cache=await caches.open(key);
      for(const request of await cache.keys()){
        urls.push(new URL(request.url).pathname);
        bytes+=(await (await cache.match(request)).blob()).size;
      }
    }
    return {bytes,urls};
  });
  assert.ok(cached.urls.includes('/img/hero-workspace-800.webp'));
  assert.ok(!cached.urls.includes('/img/hero-workspace.webp'));
  assert.ok(cached.bytes<1.6*1024*1024,'offline cache '+cached.bytes);
  console.log('offline cache',Math.round(cached.bytes/1024)+' KB');
  await browser.setOffline(true);
  await openPicker(locale,'auto');
  await locale.waitForURL(origin+'/en/'+deepLink);
  await locale.locator('.offline-note').waitFor();
  assert.equal(await locale.locator('[data-locale=auto]').getAttribute('aria-pressed'),'true');
  await locale.close();
  // ---- iPhone UA 自动高亮并前置 iOS TestFlight 卡片 ----
  const iphone=await browser.newPage();
  await iphone.addInitScript(()=>{
    Object.defineProperty(navigator,'userAgent',{value:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
    Object.defineProperty(navigator,'platform',{value:'iPhone'});
    Object.defineProperty(navigator,'userAgentData',{value:undefined});
  });
  iphone.setDefaultTimeout(9000);
  await iphone.goto(origin+'/download/');
  assert.ok(await iphone.locator('#ios.is-recommended').count()===1);
  assert.ok(await iphone.locator('[data-package="ios"].match').count()===1);
  await iphone.close();
  for(const path of paths){
    await page.goto(origin+path+'?test=offline');
    await page.locator('.offline-note').waitFor();
    await page.evaluate(()=>{for(const img of document.images)img.loading='eager';});
    await page.waitForFunction(()=>document.styleSheets.length && Array.from(document.images).every(img=>img.naturalWidth>0));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS · 8 routes · Safari setup links · MCP discovery · 4 widths · Chrome installability · language detection & persistence · offline assets · six chapters · seven screenshots · cat rewards · motion preferences · downloads · FAQ');
} finally {
  await browser?.close();
  server.close();
  await rm(tmp,{recursive:true,force:true});
}
