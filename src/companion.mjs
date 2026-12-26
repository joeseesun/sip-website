/**
 * [INPUT]: cat.mjs 的场景插画与构建器的路由、图标和语言。
 * [OUTPUT]: 功能导览、问题搜索框、网页应用安装和回到顶部入口。
 * [POS]: 保留静态锚点。site.js 增强检索与安装。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {companion} from './cat.mjs';

export function guide(lang, sections,icon){
  const zh=lang==='zh';
  const titles=zh?['订阅与剪藏','播客与视频','电子书','AI 伴读','卡片与视频','知识库','每日简报']:
    ['Feeds','Podcasts','Ebooks','AI companion','Create','Library','Daily picks'];
  return `<nav class="trails" aria-label="${zh?'功能导航':'Feature guide'}">
    ${sections.map((s,i)=>`<a href="#${s.id}">${icon(s.icon)}${titles[i]}</a>`).join('')}
  </nav>`;
}

export function searchBox(lang,icon){
  const zh=lang==='zh';
  return `<div class="question-search" hidden>
    <label>${icon('search')}<input type="search" id="questions" aria-label="${zh?'搜索常见问题':'Search FAQs'}"
      placeholder="${zh?'试试「离线」「安装」或「AI」':'Try “offline”, “install” or “AI”'}" aria-controls="answers"></label>
    <output for="questions" role="status"></output>
  </div>`;
}

export function shelf(lang,icon) {
  const zh=lang==='zh';
  return `<div class="shelf">
    <a class="return-cat" href="#top">${companion('love')}<span>${zh?'回到顶部 ↑':'Back to top ↑'}</span></a>
    <div>
      <b>${zh?'把 Sip 官网放到桌面':'Keep this site close'}</b>
      <p>${zh?'离线也能翻看功能和使用指南。阅读与伴读请下载桌面客户端。':'Browse features and guides offline. Download the desktop app to read with Sip.'}</p>
    </div>
    <div class="install-options">
      <button class="btn btn-ink btn-sm" type="button" data-install hidden>${icon('download')}${zh?'安装官网':'Install website'}</button>
      <details class="help-install"><summary>${zh?'如何添加到桌面？':'How to install'}</summary>
        <p>${zh?'在 Chrome 或 Edge 的菜单中选择安装此网站。iPhone 或 iPad 上，请用 Safari 打开分享菜单，选择「添加到主屏幕」。':'In Chrome or Edge, open the menu and choose the option to install this site. On iPhone or iPad, use Share in Safari, then Add to Home Screen.'}</p>
      </details>
    </div>
  </div>`;
}
