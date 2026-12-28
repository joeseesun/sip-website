/**
 * [INPUT]: 八个静态页面、清单图标和版本化的本地资源地址。
 * [OUTPUT]: manifest 生成双语清单。每张图只预存最小尺寸。emitWorker 生成带内容摘要的 sw.js。
 * [POS]: 仅预存公开指南。排除安装包、统计、隐私说明与跨域请求。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {smallest} from './images.mjs';

export function manifest(lang,url){
  const zh=lang==='zh', start=zh?'/':'/en/';
  return JSON.stringify({
    id:'/',scope:'/',lang:zh?'zh-CN':'en',start_url:start,
    name:zh?'Sip 细品 · 官网指南':'Sip · Website guide',
    short_name:zh?'Sip 指南':'Sip Guide',
    description:zh?'离线浏览 Sip 的功能和安装指南。':'Browse Sip features and setup instructions offline.',
    display:'standalone',background_color:'#fffcf7',theme_color:'#fffcf7',
    categories:['books','education'],
    shortcuts:['features','download','faq'].map((route,i)=>({
      name:(zh?['功能导览','下载客户端','常见问题']:['Tour','Get the app','FAQ'])[i],
      url:start+route+'/'
    })),
    icons:[
      ...[192,512].map(n=>({src:url('/icons/icon-'+n+'.png'),sizes:n+'x'+n,type:'image/png'})),
      {src:url('/icons/maskable-512.png'),sizes:'512x512',type:'image/png',purpose:'maskable'}
    ]
  },null,2);
}

export function emitWorker(dist,write,hash) {
  const routes=['/','/en/'].flatMap(prefix=>['','features/','download/','faq/'].map(r=>prefix+r));
  const html=routes.map(r=>readFileSync(join(dist,r,'index.html'),'utf8')).join('\n');
  const assets=new Set([...html.matchAll(/(?:src|href)="(\/[^"]+\?v=[\da-f]+)"/g)].map(match=>match[1]));
  // 离线指南每张图只预存最小尺寸，其他尺寸和大图链接都映射到它。
  const swaps={};
  for(const [,set] of html.matchAll(/srcset="([^"]+)"/g)){
    for(const part of set.split(', ')) swaps[part.split(' ')[0]]=smallest(set);
  }
  for(const [url,small] of Object.entries(swaps)){
    assets.delete(url);
    assets.add(small);
  }
  for(const icon of JSON.parse(readFileSync(join(dist,'manifest.webmanifest'),'utf8')).icons) assets.add(icon.src);
  const code=readFileSync(new URL('./worker.js',import.meta.url),'utf8');
  const name='sip-guide-'+hash(html+code);
  write('sw.js',`const current='${name}',pages=${JSON.stringify(routes)},files=${JSON.stringify([...assets])},swaps=${JSON.stringify(swaps)};\n`+code);
}
