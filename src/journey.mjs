/**
 * [INPUT]: COPY 的实拍与章节锚点。cat.mjs 输出歪头猫的六种动作。
 * [OUTPUT]: journey 渲染双语滚动导览、字幕示例、卡片与功能全景。
 * [POS]: home.mjs 插入首屏和下载区之间。无脚本时所有章节可见。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import {COPY} from './content.mjs';
import {companion} from './cat.mjs';
import {responsive} from './images.mjs';

function chapters(t){
  return [
    {
      key:'foryou', pose:'stretch', label:t('今日简报','Daily picks'), short:t('简报','Daily'),
      title:t('早上好，<br>今天读<em>哪一篇？</em>','Good morning.<br>What’s <em>on today?</em>'),
      text:t('「今日细品」从订阅里选出三篇精读、十条速览。来不及坐下读？戴上耳机，让 Sip 在路上念给你听。','Open Sip for three longer reads and ten quick updates from your feeds. Heading out? Take the audio edition with you.'),
      action:t('看看简报怎么选','Explore daily picks'),
      reply:t('我先挑了书店那一篇。','I picked the bookshop story.'),
    },
    {
      key:'ebooks',pose:'shelf',label:t('双语书架','Reading'),short:t('书架','Read'),
      title:t('把喜欢的，<br>都放进<em>书架。</em>','A shelf for<br><em>every story.</em>'),
      text:t('订阅 RSS，剪下网页，再拖进一本 EPUB 或 PDF。读到陌生的句子，展开译文，眼睛不用离开这一页。','Follow an RSS feed, clip a web page, or drag in an EPUB or PDF. Open a translation beside a tricky sentence without losing your place.'),
      action:t('逛逛电子书架','Browse the bookshelf'),
      reply:t('嘘，我在等那只白兔。','Shh… I’m waiting for the rabbit.'),
    },
    {
      key:'media',pose:'listen',label:t('播客精听','Podcasts'),short:t('精听','Listen'),
      title:t('没听清？<br><em>再听这一句。</em>','Missed a line?<br><em>Play it again.</em>'),
      text:t('把播客和视频转成双语字幕。点一句回到原声，跟着读一遍，再看看哪些词还需要练习。','Turn podcasts and videos into bilingual transcripts. Jump back to any line, speak along and see which words need practice.'),
      action:t('了解转写和跟读','Explore transcripts'),
      reply:t('听见我的呼噜声了吗？','Did you hear me purr?'),
    },
    {
      key:'ai',pose:'ponder',label:t('AI 伴读','AI companion'),short:t('伴读','Ask'),
      title:t('读到问号，<br>就<em>停下来聊聊。</em>','Pause here.<br><em>Ask why.</em>'),
      text:t('「一句话怎么会自己走回来？」选中原句，请 AI 结合上下文讲讲。点回答里的引用，就能回到刚才那一段。','How can a sentence find its way back to you? Select it and ask AI about the metaphor. Follow the citation back to the paragraph.'),
      action:t('了解 AI 伴读','Explore AI reading'),
      reply:t('也许那句话认识回家的路。','Maybe it knows the way home.'),
    },
    {
      key:'cards',pose:'artist',label:t('创作工坊','Create'),short:t('创作','Make'),
      title:t('这一句，<br>值得<em>分享出去。</em>','A thought<br><em>worth sharing.</em>'),
      text:t('把书摘排成一张海报，把一场访谈整理成知识卡片。想讲得更细，还可以生成带配音的讲解视频。','Turn a quote into a poster or an interview into a deck of cards. For a deeper explanation, make a narrated video.'),
      action:t('看看创作工具','Explore the studio'),
      reply:t('留一张贴在冰箱上吧！','One for the fridge, please!'),
    },
    {
      key:'brain',pose:'trail',label:t('阅读足迹','Your progress'),short:t('足迹','Stats'),
      title:t('回头看，<br>你已经<em>走了好远。</em>','Look how far<br><em>you’ve come.</em>'),
      text:t('这周听了多久，又读完了哪本书？在学习统计里回顾自己的节奏。从知识本翻到旧划线，还能回到当时的原文和声音。','See where your time went across books and podcasts. Revisit a highlight in your notebook and jump back to the passage or the original audio.'),
      action:t('打开知识库导览','Explore the library'),
      reply:t('今天的最后一枚爪印，送你。','A tiny paw print for the road.'),
    },
  ];
}

function transcript(t,icon){
  const lines=[['00:00','A cat waits by the door.','一只猫守在门边。'],
    ['00:02','The last reader leaves.','最后一位读者离开了。'],
    ['00:04','Now it’s her turn.','现在轮到她读书了。']];
  return `<div class="line-demo">
    <button type="button" class="demo-replay" hidden>${icon('refresh_cw')}${t('重播字幕演示','Replay captions')}</button>
    <small>${t('双语字幕示例 · 无声','Caption example · silent')}</small>
    <ol>${lines.map(([time,en,zh])=>`<li><time>${time}</time><div><b lang="en">${en}</b><span lang="zh-Hans">${zh}</span></div></li>`).join('')}</ol>
  </div>`;
}

function posters(t,assetUrl,icon){
  return `<div class="paper-demo">
    <div aria-hidden="true">${['forest','vermilion','verse'].map(id=>`<img width="90" height="120" ${responsive('/img/poster-'+id+'.webp',900,'poster','90px',assetUrl)} alt="" loading="lazy">`).join('')}</div>
    <button class="demo-replay" type="button" hidden>${icon('refresh_cw')}${t('再展开一次','Fan out again')}</button>
  </div>`;
}

function directory(t){
  return [
    ['rss',t('发现与剪藏','Discover & save'),t('RSS 订阅 · 社交动态 · 网页剪藏 · Obsidian','RSS feeds · Social feeds · Web clipper · Obsidian')],
    ['ebooks',t('电子书与 PDF','Ebooks & PDFs'),t('双语对照 · PDF 批注 · Kindle · WebDAV','Parallel text · PDF annotations · Kindle · WebDAV')],
    ['media',t('播客与视频','Podcasts & video'),t('离线转写 · 字幕查词 · 跟读评分 · 倍速播放','Offline transcripts · Word lookup · Speaking practice · Speed controls')],
    ['ai',t('AI 伴读','AI companion'),t('选文提问 · 引文回跳 · 思维导图 · 本机模型','Ask about a passage · Citations · Mind maps · Local models')],
    ['cards',t('创作与分享','Create & share'),t('知识卡片 · 金句海报 · 讲解视频 · PDF 导出','Card decks · Quote posters · Narrated video · PDF export')],
    ['brain',t('知识本与检索','Notes & search'),t('生词复习 · 全文检索 · 学习统计 · CLI 与 MCP','Flashcards · Full-text search · Reading stats · CLI & MCP')],
    ['foryou',t('每日推荐','Daily picks'),t('今日简报 · 语音早报 · 历史回顾 · 随机漫步','Daily briefing · Audio edition · Past issues · Random walk')],
  ];
}

export function journey(lang,{assetUrl,icon,link,esc}){
  const t=(cn,en)=>lang==='zh'?cn:en;
  const list=chapters(t);
  const features=new Map(COPY[lang].features.sections.map(s=>[s.id,s]));
  const target=key=>features.get(key).img.split('/').pop().split('.')[0];
  const shot=key=>{
    const {img,alt,w,h}=features.get(key);
    const url=assetUrl(img);
    return `<a class="shot-link" href="${url}" target="_blank" rel="noopener" aria-label="${t('新标签页查看大图','Open full screenshot in a new tab')} · ${esc(alt)}">
      <img loading="lazy" ${responsive(img,w,'shot','(max-width: 900px) calc(100vw - 48px), 1100px',assetUrl)} width="${w}" height="${h}" alt="${esc(alt)}">
    </a>`;
  };
  return `<div class="journey" id="evidence" data-bonus="${t('六只都找到了！给你盖个爪印。','Six cats found! Here’s a paw print.')}">
    <nav class="wayfinder" aria-label="${t('章节导航','Chapter navigation')}">
      <span class="contents-mark">${icon('book_open')}${t('目录','Guide')}</span>
      ${[...list,{label:t('功能全景','All features'),short:t('全部','All')}].map(({key,label,short})=>
        `<a href="#${key?target(key):'modules'}" aria-label="${label}"><span>${label}</span><b aria-hidden="true">${short}</b></a>`).join('')}
    </nav>
    <div class="wrap" id="workflow">
      ${list.map(({key,pose,label,title,text,action,reply},i)=>`
        <section class="stop stop-${pose}" id="${target(key)}" aria-labelledby="title-${key}">
          <div class="story">
            <div class="chapter-name"><span>0${i+1}</span>${label}</div>
            <h2 id="title-${key}">${title}</h2>
            <p>${text}</p>
            ${key==='media'?transcript(t,icon):key==='cards'?posters(t,assetUrl,icon):''}
            <a class="go-deeper" href="${link}#${key}">${action} ${icon('arrow_up_right')}</a>
          </div>
          <figure class="window-mat">
            <div class="kitten">
              <button type="button" disabled aria-label="${t('摸摸小猫','Pet the cat')} · ${label}" aria-pressed="false">${companion(pose)}</button>
              <span role="status" data-reply="${reply}" ${i===0?'data-hint="'+t('摸摸我','Pet me')+'"':''}></span>
            </div>
            ${shot(key)}
          </figure>
        </section>`).join('')}
    </div>
    <section id="modules" class="wrap panorama" aria-labelledby="pan-title">
      <div class="pan-heading"><h2 id="pan-title">${t('还有什么好玩的？','There’s more to explore.')}</h2>
      <a class="go-deeper" href="${link}">${t('所有功能和快捷键','All features & shortcuts')} ${icon('arrow_up_right')}</a></div>
      <div class="pan-grid">
        <figure class="pan-discover">${shot('rss')}<figcaption>${t('从「探索发现」挑一场演讲，或订阅一个新主题。','Find a talk or follow a new topic in Discover.')}</figcaption></figure>
        ${directory(t).map(([key,name,detail])=>`<a class="pan-group" href="${link}#${key}">
          ${icon(features.get(key).icon)}<h3>${name}</h3>${icon('arrow_up_right')}<p>${detail}</p></a>`).join('')}
      </div>
    </section>
  </div>`;
}
