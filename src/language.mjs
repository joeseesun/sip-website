/**
 * [INPUT]: 构建器提供当前页面的两条固定路径与图标。
 * [OUTPUT]: languageHead 根据偏好选择页面。languagePicker 输出语言菜单。
 * [POS]: 八个公开页面在首次绘制前选择语言。隐私说明与 404 不重定向。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {transformSync} from 'esbuild';

// ---- 这个函数独立编译进 head。只能使用浏览器接口和传入的路径。 ----
function chooseLanguage(routes){
  const key='sip.site.language';
  const current=document.documentElement.lang.startsWith('zh')?'zh':'en';
  const browserLanguage=()=>/^zh(?:[-_]|$)/i.test(navigator.languages?.[0]||navigator.language||'en')?'zh':'en';
  const valid=value=>value==='zh'||value==='en';
  function read(){
    try{
      const stored=localStorage.getItem(key);
      if(valid(stored))return stored;
    }catch{}
    return 'auto';
  }
  function target(lang,saveFailed=false){
    const url=new URL(location.href);
    url.pathname=routes[lang];
    if(saveFailed)url.searchParams.set('sip-lang',lang);
    else url.searchParams.delete('sip-lang');
    return url;
  }
  function initial(){
    const temporary=new URL(location.href).searchParams.get('sip-lang');
    if(valid(temporary))return temporary;
    const saved=read();
    if(saved!=='auto')return saved;
    // 保留明确分享的英文链接。默认入口和中文路径按首选语言分流。
    return current==='en'?'en':browserLanguage();
  }
  const preferred=initial();
  if(preferred!==current){
    location.replace(target(preferred));
    return;
  }
  addEventListener('DOMContentLoaded',()=>{
    const picker=document.querySelector('.language-picker');
    const trigger=picker.querySelector('summary');
    const choices=picker.querySelectorAll('[data-locale]');
    const close=()=>{picker.open=false};
    function sync(){
      const temporary=new URL(location.href).searchParams.get('sip-lang');
      const mode=valid(temporary)?temporary:read();
      const notice=picker.querySelector('small');
      if(valid(temporary))notice.textContent=notice.dataset.temporary;
      for(const option of choices){
        const selected=option.dataset.locale===mode;
        option.setAttribute('aria-pressed',String(selected));
      }
    }
    sync();
    for(const option of choices)option.addEventListener('click',()=>{
      const mode=option.dataset.locale;
      const lang=mode==='auto'?browserLanguage():mode;
      let failed=false;
      try{
        if(mode==='auto')localStorage.removeItem(key);
        else localStorage.setItem(key,mode);
      }catch{failed=true}
      sync();
      close();
      trigger.focus({preventScroll:true});
      const url=target(lang,failed);
      if(lang!==current){
        const here=document.querySelector('.wayfinder [aria-current]');
        if(here){
          const rect=here.closest('.journey').getBoundingClientRect();
          const anchor=document.getElementById(location.hash.slice(1))?.getBoundingClientRect();
          const inView=anchor && anchor.top<innerHeight && anchor.bottom>150;
          if(!inView && rect.top<=150 && rect.bottom>200)url.hash=here.hash;
        }
        location.replace(url);
      }else if(url.href!==location.href)history.replaceState(history.state,'',url);
    });
    document.addEventListener('click',e=>{if(!picker.contains(e.target))close()});
    document.addEventListener('focusin',e=>{if(!picker.contains(e.target))close()});
    picker.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.stopPropagation();close();trigger.focus()}
    });
    picker.addEventListener('toggle',()=>{
      if(picker.open){
        document.querySelector('[data-menu-toggle][aria-expanded=true]')?.click();
        sync();
      }
    });
    addEventListener('pageshow',e=>{
      if(!e.persisted)return;
      sync();
      if(initial()!==current)location.replace(target(initial()));
    });
  });
}
const program=transformSync('('+chooseLanguage.toString()+')(ROUTES)',{minify:true,target:'es2020'}).code;
export function languageHead(zh,en){
  return '<script>'+program.replace('ROUTES',JSON.stringify({zh,en}))+'</script>';
}

export function languagePicker(lang,otherHref,icon){
  const zh=lang==='zh';
  const label=zh?'网站语言':'Website language';
  const items=[['auto',zh?'跟随浏览器':'Use browser language'],['zh','简体中文'],['en','English']];
  return `<details class="language-picker">
    <summary aria-label="${label} · ${zh?'简体中文':'English'}" title="${label}">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M3 12h18"/>
      </svg><span>${zh?'中文':'EN'}</span>${icon('chevron_down')}
    </summary>
    <div role="group" aria-label="${label}">
      ${items.map(([key,name])=>`<button type="button" data-locale="${key}" ${key==='auto'?'':'lang="'+key+'"'}>${name}${icon('check')}</button>`).join('')}
      <small data-temporary="${zh?'浏览器阻止了存储，本次选择仅对当前页生效。':'Storage is blocked. This choice applies to this page only.'}">${zh?'手动选择后，在此浏览器记住。':'Your choice is saved in this browser.'}</small>
    </div>
  </details><noscript><a href="${otherHref}">${zh?'English':'简体中文'}</a><style>.language-picker{display:none}</style></noscript>`;
}
