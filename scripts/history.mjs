/**
 * [INPUT]: GitHub CLI 返回的 Sip 公开发行附件。
 * [OUTPUT]: 按版本记录可下载的真实文件。排除热更新补丁、草稿和校验文件。
 * [POS]: 手动刷新历史快照。当前版本始终由 release.json 提供。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const raw=execFileSync('gh',['api','--paginate','repos/joeseesun/sip/releases?per_page=100','--jq',
  '.[]|select(.draft==false and .prerelease==false)|{tag:.tag_name,files:[.assets[]|select(.state=="uploaded")|.name]}'],{encoding:'utf8'});
const suffixes={
  'macos-arm64':'macos-arm64.dmg','macos-intel':'macos-x86_64.dmg',windows:'windows-x86_64.zip',
  linux:'linux-x86_64.AppImage','linux-tar':'linux-x86_64.tar.gz'
};
const rows=[];
for(const line of raw.trim().split('\n')){
  const {tag,files}=JSON.parse(line);
  if(!/^v\d+\.\d+\.\d+(-ota\.\d+)?$/.test(tag))continue;
  const version=tag.slice(1).split('-')[0];
  const assets={};
  for(const [key,suffix] of Object.entries(suffixes)){
    const name='Sip-'+version+'-'+suffix;
    if(files.includes(name))assets[key]=name;
  }
  if(Object.keys(assets).length)rows.push([tag,assets]);
}
if(!rows.length)throw Error('未找到公开安装包');
writeFileSync('src/history.json','[\n'+rows.map(row=>'  '+JSON.stringify(row)).join(',\n')+'\n]\n');
