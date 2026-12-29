/**
 * [INPUT]: android.json 提供独立签名包的版本、字节数与 SHA-256。
 * [OUTPUT]: ANDROID 生成唯一的公开下载地址与版本说明。
 * [POS]: 首页、下载页、机器清单共用。桌面自动发版不会覆盖移动记录。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {readFileSync} from 'node:fs';

const release = JSON.parse(readFileSync(new URL('./android.json',import.meta.url),'utf8'));
const {version,build,bytes,sha256,certSha256} = release;
if (!/^\d+\.\d+\.\d+$/.test(version) || ![bytes,build].every(v=>Number.isSafeInteger(v) && v>0)
    || ![sha256,certSha256].every(v=>/^[a-f0-9]{64}$/.test(v) && !/^0+$/.test(v))) {
  throw Error('Android 发布元数据不完整');
}
const base = 'https://github.com/joeseesun/sip-android-releases/releases';
const filename = `Sip-${version}-android-arm64.apk`;
const einkMeta = release.eink;
if (einkMeta && (
  typeof einkMeta.filename !== 'string'
  || !/^Sip-EInk-\d+\.\d+\.\d+-android-arm64\.apk$/.test(einkMeta.filename)
  || !Number.isSafeInteger(einkMeta.bytes) || einkMeta.bytes <= 0
  || !/^[a-f0-9]{64}$/.test(einkMeta.sha256)
)) {
  throw Error('Android 墨水屏专版元数据不完整');
}
export const ANDROID = Object.freeze({
  ...release, filename, size: (bytes/1e6).toFixed(1)+' MB',
  url: `${base}/download/v${version}/${filename}`,
  notes: `${base}/tag/v${version}`,
  appId: 'ai.qiaomu.sip.mobile', minOs: 'Android 8.0', abi: 'arm64-v8a',
  license: 'Proprietary', free: true,
  ...(einkMeta ? {
    eink: Object.freeze({
      ...einkMeta,
      size: (einkMeta.bytes / 1e6).toFixed(1) + ' MB',
      url: `${base}/download/v${version}/${einkMeta.filename}`,
    }),
  } : {}),
});
