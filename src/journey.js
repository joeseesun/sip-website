/**
 * [INPUT]: journey.mjs 的锚点、猫咪按钮和重播按钮。
 * [OUTPUT]: 高亮当前章节，可见时播放一次，允许手动重播与抚摸。
 * [POS]: book.js 仅在首页引入。浏览器原生处理锚点和后退。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
const nav=document.querySelector('.wayfinder');
if(nav){
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const links=[...nav.querySelectorAll('a')];
  const sections=links.map(link=>document.getElementById(link.hash.slice(1)));
  let current,frame;
  function highlight(){
    frame=0;
    const guide=Math.min(320,Math.max(172,innerHeight*.4));
    let index=0;
    while(index+1<sections.length && sections[index+1].getBoundingClientRect().top<=guide)index++;
    const next=links[index];
    if(next!==current){
      current?.removeAttribute('aria-current');
      next.setAttribute('aria-current','location');
      current=next;
    }
  }
  function refresh(){if(!frame) frame=requestAnimationFrame(highlight)}
  addEventListener('scroll',refresh,{passive:true});
  addEventListener('resize',refresh);
  addEventListener('pageshow',refresh);
  highlight();

  const played=new WeakSet();
  const visible=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const section=entry.target.closest('.stop');
      if(!played.has(section)){
        played.add(section);
        if(!motion.matches)section.classList.add('playing');
        window.umami?.track?.('view-screen',{screen:section.id});
      }
      visible.unobserve(entry.target);
    }
  },{threshold:.25});
  const kittens=new Set();
  const stops=document.querySelectorAll('.stop');
  for(const section of stops){
    const replay=section.querySelector('.demo-replay');
    const cat=section.querySelector('.kitten button');
    const response=cat.nextElementSibling;
    cat.disabled=false;
    cat.addEventListener('click',()=>{
      const active=cat.getAttribute('aria-pressed')!=='true';
      cat.setAttribute('aria-pressed',String(active));
      const bonus=active&&!kittens.has(cat)&&kittens.size+1===stops.length;
      if(active) kittens.add(cat);
      response.classList.toggle('stamped',bonus);
      response.textContent=active?(bonus?nav.parentElement.dataset.bonus:response.dataset.reply):'';
    });
    visible.observe(section.querySelector('.line-demo,.paper-demo')||section.querySelector('.window-mat'));
    if(!replay) continue;
    const sync=()=>{
      replay.hidden=motion.matches;
      if(motion.matches)section.classList.remove('playing');
    };
    sync();
    motion.addEventListener('change',sync);
    replay.addEventListener('click',()=>{
      section.classList.remove('playing');
      void section.offsetWidth;
      section.classList.add('playing');
    });
  }
}
