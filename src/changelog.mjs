/**
 * [INPUT]: 桌面正式标签、近期双语记录与公开发行说明。
 * [OUTPUT]: renderChangelog 将更新记录写进下载页。新标签在构建时取原文。
 * [POS]: 访客只访问官网。构建器转义正文，不引入校验表和发行附件。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {RELEASE} from './content.mjs';

const entries = [
  ['v0.5.8','2026-12-27',[
    '修复 Mac 上用 Safari 剪藏 X 帖子时提示「当前页面没有可读取的正文」的问题。更新后，请刷新已打开的帖子再收藏。',
    '保留帖子的分段、配图和视频封面，用正文第一行作为标题。',
    '按链接核对原帖，避免切换帖子时误存评论。作者的连续补充仍会一起保存。'
  ],[
    'Fixed a Safari issue on Mac that left some X posts unreadable when clipping. Refresh open posts before saving again.',
    'Clips keep paragraph breaks, images and video covers. The first line becomes the title.',
    'Sip checks the post URL to avoid saving replies by mistake and keeps follow-ups from the author.'
  ]],
  ['v0.5.7','2026-12-27',[
    'Mac 版内置 Safari 扩展。在「设置 → 外部连接」中启用，译图、划词和双语摘录均可拖动和固定。',
    '带时间轴的播客支持桌面字幕。最小化窗口后也能跟读。',
    '新增可选订阅源，改善大分组、划线切换和 AI 长回复的流畅度。'
  ],[
    'Sip for Mac now includes Safari support. Enable it under Settings → Integrations.',
    'Follow timed podcast captions even with the window minimized.',
    'Browse new feeds and enjoy smoother navigation in large groups, highlights and long AI replies.'
  ]],
  ['v0.5.6','2026-12-26',[
    '默认图标换成鲜橘猫。在「设置 → 外观与界面」切换图标。',
    '助理支持分话题聊天、搜索旧对话和纠正记忆。可以把选文或回答画成图解。',
    '把 OPML 或订阅列表拖入侧栏即可导入。修复部分含图剪藏加载卡住的问题。'
  ],[
    'Switch between the new orange cat and other icons in Appearance settings.',
    'Start separate conversations, search past chats, correct memories and illustrate passages or replies.',
    'Drop OPML files into the sidebar. Fixed loading issues in clips with images.'
  ]]
];

// 后续发版只同步 release.json。只取对应标签的公开内容。
async function latest(tag) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'sip-website',
    ...(process.env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {}),
  };
  const response = await fetch('https://api.github.com/repos/joeseesun/sip/releases/tags/'+encodeURIComponent(tag), {
    headers,
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw Error('读取公开更新记录失败 '+response.status);
  const item = await response.json();
  if (item.tag_name!==tag || item.draft || item.prerelease) throw Error('更新记录与正式版不符');
  const notes = item.body.split(/^#{1,4}\s+SHA-?256|^\x60\x60\x60|<!--/im)[0].split(/\r?\n/)
    .map(line=>line.trim().replace(/^[-*]\s+/, '')).filter(Boolean).slice(0,12);
  if (!notes.length) throw Error('缺少正式版更新说明');
  return [tag,item.published_at.slice(0,10),notes,notes];
}

const index = entries.findIndex(([tag])=>tag===RELEASE.tag);
const versions = index<0 ? [await latest(RELEASE.tag),...entries] : entries.slice(index);

export function renderChangelog(lang,esc) {
  const zh=lang==='zh';
  return `<section class="release-log" id="changelog" aria-labelledby="changelog-title">
    <h2 id="changelog-title">${zh?'桌面版更新记录':'Desktop release notes'}</h2>
    ${versions.map(([tag,date,cn,en],i)=>`<details ${i===0?'open':''}>
      <summary>Sip ${esc(tag)} <time>${esc(date)}</time></summary>
      <ul>${(zh?cn:en).map(line=>`<li>${esc(line)}</li>`).join('')}</ul>
    </details>`).join('')}
  </section>`;
}
