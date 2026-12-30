/**
 * [INPUT]: content.mjs 桌面包、ios.mjs TestFlight 公测入口、android.mjs 手机和平板共用包、Chrome 商店地址、历史发布的附件索引和平台图标。
 * [OUTPUT]: 东京、洛杉矶与 GitHub 的同版直链、Chrome 扩展入口与历史安装包选择器。永远不按访客系统隐藏版本。
 * [POS]: 首页和下载页共用。安装包不进入网页应用缓存。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {ANDROID} from './android.mjs';
import {IOS} from './ios.mjs';
import {readFileSync} from 'node:fs';
import {LINKS,RELEASE,ORIGIN} from './content.mjs';
import {PLATFORM_ICONS} from './icons.mjs';

export function mirrors(url) {
  const name=new URL(url).pathname.split('/').pop();
  const path='/installers/'+name;
  return {jp:'https://sip-jp.qiaomu.ai'+path,la:ORIGIN+path,github:url};
}

export function installerAttrs(url) {
  if (!url.includes('/releases/download/')) return `href="${url}"`;
  const {jp,la,github}=mirrors(url);
  return `href="${jp}" data-jp="${jp}" data-la="${la}" data-github="${github}"`;
}

export function routeNames(lang) {
  return {jp:lang==='zh'?'东京':'Tokyo',la:lang==='zh'?'洛杉矶':'Los Angeles',github:'GitHub'};
}

function picker(lang) {
  const zh=lang==='zh';
  const routes=routeNames(lang);
  return `<div class="mirror-picker" hidden role="group" aria-label="${zh?'下载线路':'Download server'}">
    <span>${zh?'下载线路':'Server'}</span>
    ${Object.entries(routes).map(([key,name])=>`<button type="button" data-route="${key}" aria-pressed="${key==='jp'}">${name}</button>`).join('')}
  </div>`;
}

const platforms=[
  ['apple','macOS',[
    ['macos-arm64','Apple Silicon',RELEASE.dmgVersionedUrl,'dmg'],
    ['macos-intel','Intel',RELEASE.intelUrl,'intel']
  ]],
  ['windows','Windows',[
    ['windows','x64 · ZIP',RELEASE.winSha && RELEASE.winUrl,'win']
  ]],
  ['linux','Linux',[
    ['linux','AppImage',RELEASE.appImageUrl,'linux-appimage'],
    ['linux-tar','tar.gz',RELEASE.linuxSha && RELEASE.linuxUrl,'linux']
  ]]
];

export function downloads(lang,place,icon){
  const label=lang==='zh'?'免费下载':'Free downloads';
  const rows=platforms.map(([symbol,os,files])=>{
    const links=files.filter(([, ,url])=>url).map(([key,name,url,event])=>`
      <a ${installerAttrs(url)} data-package="${key}" data-track-click="download-${event}-${place}"
        aria-label="${label} · ${os} ${name}">${name} ${icon('download')}</a>`).join('');
    return links ? `<div class="os-row"><b>${PLATFORM_ICONS[symbol]} ${os}</b>${links}</div>`:'';
  });
  rows.push(`<div class="os-row"><b>${PLATFORM_ICONS.apple} iOS</b>
    <a href="${IOS.url}" target="_blank" rel="noopener noreferrer" data-package="ios" data-track-click="download-ios-testflight-${place}"
      aria-label="${lang==='zh'?'加入 iOS TestFlight 公测（iPhone 与 iPad）':'Join iOS TestFlight public beta (iPhone & iPad)'}">
      TestFlight ${icon('arrow_up_right')}</a>
    <button type="button" data-modal-open="modal-ios-qr" data-track-click="open-ios-qr-${place}"
      aria-label="${lang==='zh'?'显示 iOS TestFlight 扫码安装二维码':'Show iOS TestFlight QR code'}">
      ${icon('qr_code')} ${lang==='zh'?'扫码':'QR'}</button></div>`);
  rows.push(`<div class="os-row"><b>${PLATFORM_ICONS.android} Android</b>
    <a ${installerAttrs(ANDROID.url)} data-package="android" data-track-click="download-android-${place}"
      aria-label="${lang==='zh'?'下载 Android 手机与平板标准版 APK':'Download Android Phone / Tablet APK'}">
      ${lang==='zh'?'标准版':'Standard'} ${icon('download')}</a>${ANDROID.eink ? `
    <a href="${ANDROID.eink.url}" data-package="android-eink" data-track-click="download-android-eink-${place}"
      aria-label="${lang==='zh'?'下载 Android 墨水屏专版 APK':'Download Android E-Ink APK'}">
      ${lang==='zh'?'墨水屏版':'E-Ink'} ${icon('download')}</a>` : ''}</div>`);
  rows.push(`<div class="os-row"><b>${PLATFORM_ICONS.chrome} Chrome</b>
    <a href="${LINKS.chrome}" data-track-click="chrome-store-${place}">
      ${lang==='zh'?'安装 Sip 剪藏插件':'Install Sip Clipper'} ${icon('arrow_up_right')}</a></div>`);
  return `<div class="packages" role="group" aria-label="${label}">${rows.join('')}${picker(lang)}</div>`;
}

export function historyPicker(lang){
  const zh=lang==='zh';
  const releases=JSON.parse(readFileSync(new URL('./history.json',import.meta.url),'utf8'))
    .filter(([tag])=>tag!==RELEASE.tag);
  const filenames=Object.fromEntries(platforms.flatMap(([,os,files])=>files.map(([key,name])=>[key,os+' '+name])));
  return `<section id="history" class="versions">
    <div><h2>${zh?'历史版本':'Earlier releases'}</h2>
    <a href="${RELEASE.releasesUrl}">${zh?'查看 GitHub 全部发布记录 ↗':'All releases on GitHub ↗'}</a></div>
    <div class="versions-picker" hidden>
      <select aria-label="${zh?'选择历史版本':'Choose a release'}">${releases.map(([tag])=>`<option>${tag}</option>`).join('')}</select>
      <div aria-live="polite">${releases.map(([tag,files],i)=>`<div class="historical" ${i?'hidden':''}>
        ${Object.entries(files).map(([key,name])=>`<a href="${RELEASE.releasesUrl}/download/${tag}/${name}" data-track-click="download-archive">${filenames[key]} ↓</a>`).join('')}
      </div>`).join('')}</div>
    </div>
  </section>`;
}
