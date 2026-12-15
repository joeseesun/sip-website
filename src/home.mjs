/**
 * [INPUT]: 客户端发布信息、截图地址和双语功能目录。
 * [OUTPUT]: renderHomeBody 生成首页和场景入口。
 * [POS]: 构建期生成首屏、截图切换和功能索引。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {COPY,FACTS,RELEASE,LINKS} from './content.mjs';

const apple = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.1 12.6c0-2.8 2.3-4.2 2.4-4.3a5.2 5.2 0 0 0-4.1-2.2c-1.8-.2-3.4 1-4.3 1S8.8 6 7.3 6.1C4.1 6.2 2 9 2 12.6c0 2.3.9 5 2.3 7 1 1.5 2 3.1 3.7 3 1.5 0 2-1 3.8-1s2.2 1 3.8 1c1.6 0 2.6-1.5 3.6-3a14 14 0 0 0 1.6-3.3 4.1 4.1 0 0 1-3.7-3.7ZM15.9 1a5.5 5.5 0 0 0-3.5 1.8A5 5 0 0 0 11.1 6a4.6 4.6 0 0 0 3.5-1.7A5 5 0 0 0 15.9 1Z"/></svg>';

export function renderHomeBody(lang,{assetUrl,icon,routePath,esc}) {
  const zh=lang==='zh', t=(cn,en)=>zh?cn:en;
  const link=routePath(lang,'features'), download=routePath(lang,'download');
  const screens=[
    ['workspace','book_open',t('沉浸阅读','Reader'),t('订阅、文章列表和正文并排，选中一篇就能读。','Your feeds, article list and reading pane, side by side.')],
    ['for-you','compass',t('为你推荐','For You'),t('每条推荐都附带理由，你可以让 Sip 多找几篇相似的文章。','See why each story was picked and ask for more like it.')],
    ['ai-companion','message_circle',t('AI 伴读','Ask AI'),t('选中一句难懂的话，在原文旁边追问。','Select a passage and ask a follow-up beside the original.')],
    ['cards-progress','layers',t('知识卡片','Cards'),t('把文章或播客提炼成一组图文卡片，逐页预览再导出。','Turn an article or episode into illustrated cards and review each page before export.')]
  ];
  const entries=[
    [t('关注你想读的人','Follow people, too'),t(`从 ${FACTS.sources} 个精选源中挑选，或直接订阅 X、即刻、微博和知乎上的作者。Hacker News 评论也能双语对照。`,'Follow RSS feeds and creators on X, Jike, Weibo and Zhihu. Read Hacker News comments in two languages.')],
    [t('点一句，听原声','Replay a line'),t('看 YouTube、听播客，跟着双语字幕读。点一句回到那一秒，再跟读一遍。','Read bilingual transcripts alongside podcasts and YouTube. Click a sentence to replay it and practice aloud.')],
    [t('装下你的书架','Bring your library'),t('拖入 EPUB 或 PDF，离线翻阅。也能同步微信读书划线，按章节找回当时的想法。','Drop in an EPUB or PDF for offline reading, or revisit your WeRead highlights by chapter.')],
    [t('让 AI 读懂上下文','Ask in context'),t('接入本机 Codex、Claude Code 等工具，给问答、翻译和章节切分分别选择模型。','Connect Codex or Claude Code and choose different models for questions, translation and chapters.')],
    [t('把好句做成海报','Share a passage'),t(`单句有 ${FACTS.posterStyles} 种海报样式。想分享整篇文章，就用 AI 整理成一组知识卡片。`,'Choose a poster style for a quote or make a set of cards from an entire article.')],
    [t('和旧收藏重逢','Rediscover a favorite'),t('打开随机漫步，一次重读一句划线、一篇收藏或一段播客。用 ⌘K 随时搜回原文。','Random Walk brings back one highlight, story or episode at a time. Press ⌘K to search your collection.')]
  ];
  return `
    <section class="sky">
      <div class="wrap opening">
        <div class="intro">
          <a class="edition" href="${RELEASE.releaseUrl}"><i></i>Sip v${RELEASE.version}<span>${t('新版发布','What’s new')}</span> ↗</a>
          <h1>${t('少一点刷屏，','Scroll less.')}<br>${t('多一点<em>细品。</em>','<em>Sip slowly.</em>')}</h1>
          <p>${t('在 Mac 上读文章、刷动态、听播客、翻电子书。<br>让 AI 陪你精读，把喜欢的段落变成知识卡片。','One Mac app for feeds, social posts, podcasts and books. Ask AI about a passage or turn it into cards to keep.')}</p>
          <div class="actions">
            <a class="btn btn-ink" href="${RELEASE.dmgVersionedUrl}" data-track-click="download-dmg-hero">${apple}${t('免费下载 Mac 版','Download for Mac')}</a>
            <a class="btn btn-outline" href="#evidence">${t('探索功能','Take a tour')}<span>↓</span></a>
          </div>
          <small>macOS 14+ · Apple Silicon <span>/</span> <a href="${RELEASE.intelUrl}" data-track-click="download-intel-hero">${t('下载 Intel 版','Intel download')} ↓</a></small>
        </div>
        <div class="stage" aria-hidden="true">
          <div class="orbit"></div>
          <img src="${assetUrl('/img/book.webp')}" width="1600" height="1300" alt="" fetchpriority="high">
          <canvas id="book" width="800" height="650"></canvas>
        </div>
      </div>
      <div class="wrap showcase" id="evidence">
        <div class="switches" role="group" aria-label="${t('切换产品截图','Choose a screenshot')}">
          ${screens.map(([id,symbol,label],i)=>`<button type="button" aria-pressed="${!i}" aria-controls="${id}" data-shot="${id}">${icon(symbol)}${label}</button>`).join('')}
        </div>
        <div aria-live="polite">${screens.map(([id,,label,desc],i)=>`
          <figure id="${id}" class="screen" ${i?'hidden':''}>
            <div><img src="${assetUrl('/img/'+id+'.webp')}" alt="${label}" ${i?'loading="lazy"':''}>
            ${i===3?`<img src="${assetUrl('/img/card-sample.webp')}" loading="lazy" alt="${t('卡片成品','Exported card')}">`:''}</div>
            <figcaption>${desc}</figcaption>
          </figure>`).join('')}</div>
      </div>
    </section>
    <section class="wrap tour" id="modules">
      <h2>${t('从发现好内容，到记住它。','From discovery to recall.')}</h2>
      <div class="topics">${COPY[lang].features.sections.map(({id,icon:symbol},i)=>`
        <a href="${link}#${id}"><b>${icon(symbol)}</b>${icon('arrow_up_right')}<h3>${entries[i][0]}</h3><p>${entries[i][1]}</p></a>`).join('')}</div>
    </section>
    <section class="finale wrap" id="release">
      <div class="fan">${['forest','verse','ticket','vermilion'].map(id=>`<img width="162" height="216" decoding="async" alt="" src="${assetUrl('/img/'+id+'.jpg')}">`).join('')}</div>
      <h2>${t('下一句，值得细品。','Keep the words that matter.')}</h2>
      <a class="btn btn-ink" href="${download}">${apple}${t('下载 Sip','Get Sip')} v${RELEASE.version}</a>
      <a class="source" href="${LINKS.repo}">${icon('github')} GitHub</a>
    </section>`;
}
