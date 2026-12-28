/**
 * [INPUT]: offline.mjs 注入缓存名、页面和资源白名单。
 * [OUTPUT]: 在上线新版本后清理旧指南。断网时返回已验证的公开页面。
 * [POS]: 页面优先联网。仅带内容摘要的同源资源优先读缓存。截图优先联网，断网时换成小图。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(current);
    await cache.addAll([...pages,...files].map(path=>new Request(path,{cache:'reload'})));
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith('sip-guide-') && key!==current) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||
    request.headers.get('accept')?.includes('text/markdown')) return;
  if(files.includes(url.pathname+url.search)){
    event.respondWith(caches.match(request,{cacheName:current}).then(hit=>hit||fetch(request)));
  }else if(swaps[url.pathname+url.search] && request.mode!=='navigate'){
    // 有网时按屏幕加载合适的尺寸。断网时用预存的小图代替。
    event.respondWith(fetch(request).catch(async()=>
      await caches.match(swaps[url.pathname+url.search],{cacheName:current}) || Response.error()));
  }else if(request.mode==='navigate' && pages.includes(url.pathname)){
    event.respondWith((async()=>{
      try {
        const res=await fetch(request);
        if(res.status<500) return res;
      } catch { /* 断网时使用完整的本地版本 */ }
      return await caches.match(url.pathname,{cacheName:current}) || Response.error();
    })());
  }
});
