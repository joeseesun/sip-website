/**
 * [INPUT]: ios.json 提供 iOS TestFlight 公开测试链接、最低系统版本与设备范围。
 * [OUTPUT]: IOS 生成校验后的公开测试入口与元数据。
 * [POS]: 首页、下载页、机器清单共用。桌面自动发版不会覆盖移动记录。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {readFileSync} from 'node:fs';

const meta = JSON.parse(readFileSync(new URL('./ios.json', import.meta.url), 'utf8'));
const {channel, url, testFlightAppUrl, minOs, devices, appId} = meta;
if (
  channel !== 'testflight'
  || !/^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]+$/.test(url)
  || !/^https:\/\/apps\.apple\.com\/app\/testflight\/id\d+$/.test(testFlightAppUrl)
  || !/^iOS \d+(\.\d+)?$/.test(minOs)
  || typeof devices !== 'string' || !devices
  || appId !== 'ai.qiaomu.sip.mobile'
) {
  throw Error('iOS TestFlight 发布元数据不完整');
}

export const IOS = Object.freeze({
  ...meta,
  license: 'Proprietary',
  free: true,
});
