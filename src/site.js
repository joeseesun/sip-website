/**
 * [INPUT]: 弹窗、问题目录、网络和安装事件。
 * [OUTPUT]: 复制与弹窗、测选安装包线路、过滤问题、注册离线指南和安装入口。
 * [POS]: 识别 iPhone、iPad、Android 手机和平板，避免误选 Linux。首页书桌由 book.js 增强。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
(function () {
  function track(eventName, payload) {
    try {
      if (window.umami && typeof window.umami.track === 'function') {
        window.umami.track(eventName, payload || {});
      }
    } catch (_) {}
  }

  // 1. Accessible modals (<dialog>) — Esc, backdrop click, close button
  document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dialog = document.getElementById(btn.getAttribute('data-modal-open'));
      if (!dialog) return;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', 'open');
      }
      track('open-' + dialog.id);
    });
  });

  document.querySelectorAll('dialog.sip-modal').forEach(function (dialog) {
    dialog.addEventListener('click', function (ev) {
      if (ev.target === dialog) dialog.close();
    });
    dialog.querySelectorAll('[data-modal-close]').forEach(function (closeBtn) {
      closeBtn.addEventListener('click', function () {
        dialog.close();
      });
    });
  });

  // 2. Copy buttons — success is reported only when the write actually happened
  function legacyCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, area.value.length);
    var ok = false;
    try {
      ok = document.execCommand('copy') === true;
    } catch (_) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return legacyCopy(text);
        }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function selectContents(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    var selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(range);
  }

  document.querySelectorAll('[data-copy-target]').forEach(function (btn) {
    var scope = btn.closest('.copy-scope') || document;
    var status = scope.querySelector('[data-copy-status]');
    var labelEl = btn.querySelector('[data-copy-label]');
    var idleLabel = btn.getAttribute('data-copy-idle') || (labelEl ? labelEl.textContent : '');
    var copiedLabel = btn.getAttribute('data-copied-label') || 'Copied';
    var busyLabel = btn.getAttribute('data-copy-busy') || idleLabel;
    var okText = btn.getAttribute('data-copy-ok') || '';
    var failText = btn.getAttribute('data-copy-fail') || '';

    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-copy-target'));
      if (!target) return;

      clearTimeout(btn._copyTimer);
      btn.disabled = true;
      btn.classList.remove('is-copied');
      if (labelEl) labelEl.textContent = busyLabel;
      if (status) status.hidden = true;

      copyText(target.textContent.trim()).then(function (ok) {
        btn.disabled = false;

        if (status) {
          status.hidden = false;
          status.className = 'notice ' + (ok ? 'notice-ok' : 'notice-danger');
          status.textContent = ok ? okText : failText;
        }

        if (ok) {
          btn.classList.add('is-copied');
          if (labelEl) labelEl.textContent = copiedLabel;
          track(btn.getAttribute('data-track') || 'copy-snippet');
          btn._copyTimer = setTimeout(function () {
            btn.classList.remove('is-copied');
            if (labelEl) labelEl.textContent = idleLabel;
            if (status) status.hidden = true;
          }, 2600);
        } else {
          if (labelEl) labelEl.textContent = idleLabel;
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          selectContents(target);
          target.focus({ preventScroll: false });
        }
      });
    });
  });

  // 3. Mobile drawer — aria state, Esc, link close, resize close, scroll lock
  var menuBtn = document.querySelector('[data-menu-toggle]');
  var drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    var setOpen = function (open, focusBack) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var label = menuBtn.getAttribute(open ? 'data-label-close' : 'data-label-open');
      if (label) menuBtn.setAttribute('aria-label', label);
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      if (!open && focusBack) menuBtn.focus();
    };

    menuBtn.addEventListener('click', function () {
      setOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
    });

    drawer.addEventListener('click', function (event) {
      if (event.target.closest('a, button')) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setOpen(false, true);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setOpen(false);
    });
  }

  // 4. Deep-linked FAQ items open and download platform cards / Homebrew highlight
  function openHashTarget() {
    document.querySelectorAll('.dl-card.is-target, .dl-hero-brew.is-target').forEach(function (card) {
      card.classList.remove('is-target');
    });
    if (!location.hash) return;
    var el = document.getElementById(location.hash.slice(1));
    if (!el) return;
    if (el.tagName === 'DETAILS') {
      if (!el.open) el.open = true;
      el.scrollIntoView({ block: 'start' });
      return;
    }
    if (el.classList && (el.classList.contains('dl-card') || el.classList.contains('dl-hero-brew'))) {
      el.classList.add('is-target');
    }
  }
  window.addEventListener('hashchange', openHashTarget);
  window.addEventListener('load', openHashTarget);
  openHashTarget();

  // 5. Download click tracking (delegated so dynamically updated hero CTA tracks its live platform)
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-track-click]') : null;
    if (!el) return;
    track(el.getAttribute('data-track-click'));
  });

  // --- 同页的下载入口共用线路。手选后忽略迟到的探测。 ---
  function initMirrors() {
    const links = document.querySelectorAll('a[data-jp]');
    if (!links.length) return;
    const buttons = document.querySelectorAll('button[data-route]');
    const controller = new AbortController();
    function select(route) {
      links.forEach(link => { link.href = link.dataset[route]; });
      buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.route === route)));
      document.querySelectorAll('[data-alt]').forEach(link => { link.hidden = link.dataset.alt === route; });
    }
    buttons.forEach(btn => btn.addEventListener('click', () => {
      controller.abort();
      select(btn.dataset.route);
      track('mirror-' + btn.dataset.route);
    }));
    document.querySelectorAll('.mirror-picker').forEach(el => { el.hidden = false; });

    // 仅在线上测两个自有站。禁止跟随缺包跳转或读取完整安装包。
    if (location.hostname !== 'sip.qiaomu.ai' || navigator.connection?.saveData || !navigator.onLine) return;
    const sample = document.querySelector('a[data-jp].match') || links[0];
    function fallback() {
      if (!controller.signal.aborted) select('github');
      controller.abort();
    }
    const timer = setTimeout(fallback, 4000);
    async function probe(route) {
      const response = await fetch(sample.dataset[route], {
        headers: {Range: 'bytes=0-65535'}, redirect: 'error', credentials: 'omit',
        cache: 'no-store', signal: controller.signal
      });
      if (response.status !== 206 || response.headers.get('content-length') !== '65536') {
        await response.body?.cancel();
        throw Error('range');
      }
      if ((await response.arrayBuffer()).byteLength !== 65536) throw Error('partial');
      return route;
    }
    Promise.any(['jp','la'].map(probe)).then(route => {
      if (!controller.signal.aborted) select(route);
    }).catch(fallback).finally(() => {
      clearTimeout(timer);
      controller.abort();
    });
  }

  // 5b. 只高亮推荐平台，其他客户端保留同级下载入口。
  function detectPlatform() {
    var ua = (navigator.userAgent || '').toLowerCase();
    var plat = ((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '').toLowerCase();
    if (plat === 'android' || /android/.test(ua)) return 'android';
    if (/iphone|ipad|ipod/.test(ua) || (plat.includes('mac') && navigator.maxTouchPoints > 1)) return 'ios';
    if (/mobile/.test(ua)) return null;
    if (/^win/.test(plat) || /windows/.test(ua)) return 'windows';
    if (/linux/.test(plat) || /linux/.test(ua)) return 'linux';
    if (/mac/.test(plat) || /macintosh|mac os x/.test(ua)) return 'macos-arm64';
    return null;
  }

  function applyPlatform(plat) {
    if (!plat) return;
    document.querySelectorAll('[data-package]').forEach(function (link) {
      link.classList.toggle('match', link.dataset.package === plat);
    });
    var cards = document.querySelectorAll('[data-platform-card]');
    if (cards.length) {
      var targetCard = document.querySelector('[data-platform-card="' + plat + '"]');
      if (targetCard) {
        const jump = document.querySelector('[data-find-platform]');
        if (jump) jump.href = '#' + targetCard.id;
        cards.forEach(function (card) {
          var isRec = card === targetCard;
          card.classList.toggle('is-recommended', isRec);
          var btn = card.querySelector('.dl-card-cta .btn');
          if (btn) {
            btn.classList.toggle('btn-ink', isRec);
            btn.classList.toggle('btn-plat', !isRec);
          }
        });
      }
    }
  }

  var initialPlatform = detectPlatform();
  applyPlatform(initialPlatform);
  initMirrors();
  if (
    initialPlatform === 'macos-arm64' &&
    navigator.userAgentData &&
    typeof navigator.userAgentData.getHighEntropyValues === 'function'
  ) {
    navigator.userAgentData
      .getHighEntropyValues(['architecture'])
      .then(function (values) {
        if (values && values.architecture === 'x86') applyPlatform('macos-intel');
      })
      .catch(function () {});
  }

  const versions = document.querySelector('.versions-picker');
  if (versions) {
    const select = versions.querySelector('select');
    const update = () => versions.querySelectorAll('.historical').forEach((row,i) => row.hidden = i !== select.selectedIndex);
    select.addEventListener('change', update);
    update();
    versions.hidden = false;
  }

  // 6. WebMCP progressive enhancement (read-only agent tools when navigator.modelContext is available)
  if (typeof navigator !== 'undefined' && navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
    try {
      navigator.modelContext.registerTool({
        name: 'get_sip_release',
        description: 'Return structured JSON metadata for the latest Sip (细品) desktop release including macOS arm64/Intel DMG URLs, Windows x64 ZIP URL, and SHA-256 checksums.',
        inputSchema: { type: 'object', properties: {} },
        annotations: { readOnlyHint: true },
        execute: async function () {
          var res = await fetch('/release.json');
          return await res.json();
        },
      });
      navigator.modelContext.registerTool({
        name: 'get_sip_markdown_doc',
        description: 'Fetch the clean Markdown version of the current Sip website page or /llms.txt for low-token agent reading.',
        inputSchema: {
          type: 'object',
          properties: {
            target: {
              type: 'string',
              enum: ['current', 'llms', 'llms-full'],
              description: 'Which Markdown document to retrieve (default: current page).',
            },
          },
        },
        annotations: { readOnlyHint: true },
        execute: async function (args) {
          var t = (args && args.target) || 'current';
          var url = t === 'llms' ? '/llms.txt' : t === 'llms-full' ? '/llms-full.txt' : location.pathname.replace(/\/?$/, '/') + 'index.md';
          var res = await fetch(url);
          return { url: url, markdown: await res.text() };
        },
      });
    } catch (_) {
      // Ignore WebMCP registration errors on partial implementations
    }
  }
})();

// -- 搜索中英文问题和答案。原锚点仍可直接访问。 --
(function () {
  const search = document.querySelector('#questions');
  const zh = document.documentElement.lang.startsWith('zh');
  if (search) {
    search.closest('.question-search').hidden=false;
    const output = document.querySelector('.question-search output');
    const rows = [...document.querySelectorAll('#answers details')];
    const links = document.querySelectorAll('.faq-index li');
    const normalize = text => text.normalize('NFKC').toLowerCase().trim();
    const filter = () => {
      const value=normalize(search.value);
      let found=0;
      rows.forEach((row,i)=>{
        const match=normalize(row.textContent).includes(value);
        row.hidden=links[i].hidden=!match;
        if(match) found++;
      });
      output.textContent=!value?'':found?(zh?'找到 '+found+' 个问题':found+' matches'):
        (zh?'没有找到，换个词试试吧。':'No matches. Try another word.');
      document.querySelector('.faq-index').hidden=!found;
      document.querySelector('.faq-page').classList.toggle('empty',!found);
    };
    search.addEventListener('input',filter);
    search.addEventListener('keydown', event=>{
      if(event.key==='Enter' && !event.isComposing){
        const first=rows.find(row=>!row.hidden);
        if(first){ event.preventDefault(); first.open=true; first.querySelector('summary').focus(); }
      }
    });
    window.addEventListener('hashchange',()=>{
      if(rows.some(row=>row.hidden && '#'+row.id===location.hash)){
        search.value=''; filter(); document.getElementById(location.hash.slice(1)).scrollIntoView();
      }
    });
  }

  // -- 只在浏览器给出真实安装事件时显示按钮。 --
  const options = document.querySelector('.install-options');
  const button = document.querySelector('[data-install]');
  const note = document.querySelector('.offline-note');
  const status=()=>{note.hidden=navigator.onLine;};
  status();
  window.addEventListener('online', status);
  window.addEventListener('offline', status);
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(()=>{options.hidden=true;});
  }
  if(matchMedia('(display-mode: standalone)').matches || navigator.standalone) options.hidden=true;
  let pending;
  window.addEventListener('beforeinstallprompt', event=>{
    event.preventDefault();
    pending=event;
    button.hidden=false;
  });
  button.addEventListener('click', async()=>{
    if(!pending) return;
    const prompt=pending;
    pending=null;
    button.hidden=true;
    try {await prompt.prompt();} catch {options.querySelector('details').open=true;}
  });
  window.addEventListener('appinstalled',()=>{options.hidden=true;});
})();
