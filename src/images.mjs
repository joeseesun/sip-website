/**
 * [INPUT]: public/img 的原图和 make-images.py 生成的小尺寸。
 * [OUTPUT]: responsive 返回 src、srcset 与 sizes。smallest 供离线指南选择预存文件。
 * [POS]: 首页导览和功能页共用。点击截图仍打开原图。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
export const WIDTHS={shot:[800,1400],poster:[400]};
const variant=(img,width)=>img.replace(/\.webp$/,'-'+width+'.webp');

export function responsive(img,full,kind,sizes,assetUrl){
  const set=[...WIDTHS[kind].map(w=>assetUrl(variant(img,w))+' '+w+'w'),assetUrl(img)+' '+full+'w'];
  return `src="${assetUrl(img)}" srcset="${set.join(', ')}" sizes="${sizes}"`;
}

// 一组 srcset 只需预存最小图。断网时由 worker.js 代替其他尺寸。
export const smallest=srcset=>srcset.split(', ')[0].split(' ')[0];
