/**
 * [INPUT]: 发布清单、四个下载入口和两台安装包服务器。
 * [OUTPUT]: 核对版本、备用地址、文件长度与跨节点断点数据。
 * [POS]: CI 在页面验收后运行。等待两台镜像独立完成同步。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import {mirrors} from '../src/downloads.mjs';

const release=JSON.parse(readFileSync('dist/release.json'));
const files=[...Object.values(release.downloads),release.android].filter(p=>p.filename && p.sha256);
for(const path of ['','en/','download/','en/download/']){
  const html=readFileSync('dist/'+path+'index.html','utf8');
  for(const {url} of files){
    for(const [key,link] of Object.entries(mirrors(url))){
      assert.ok(html.includes(`data-${key}="${link}"`),path+' '+link);
    }
  }
}

async function probe(url){
  const request=options=>fetch(url,{redirect:'error',signal:AbortSignal.timeout(12000),...options});
  const head=await request({method:'HEAD'});
  assert.equal(head.status,200,url);
  const size=Number(head.headers.get('content-length'));
  assert.ok(size>65536 && head.headers.get('content-disposition')?.includes('attachment'),url);
  const res=await request({headers:{Range:'bytes=32768-65535'}});
  assert.equal(res.status,206,url);
  assert.equal(res.headers.get('content-range'),'bytes 32768-65535/'+size,url);
  const part=Buffer.from(await res.arrayBuffer());
  assert.equal(part.length,32768,url);
  return {size,part};
}
async function check({url,filename,bytes}){
  const {jp,la}=mirrors(url);
  const [a,b]=await Promise.all([probe(jp),probe(la)]);
  assert.equal(a.size,b.size,filename);
  if(bytes) assert.equal(a.size,bytes,filename);
  assert.ok(a.part.equals(b.part),filename);
  console.log('OK',filename,a.size);
}

const pending=new Set(files);
const end=Date.now()+(process.argv.includes('--wait')?420000:0);
do {
  await Promise.all([...pending].map(async file=>{
    try { await check(file); pending.delete(file); }
    catch(e){ console.warn(file.filename,e.message); }
  }));
  if(!pending.size || Date.now()>=end) break;
  await wait(15000);
} while(pending.size);
assert.equal(pending.size,0,'镜像未通过校验');
