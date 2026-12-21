/**
 * [INPUT]: 首页截图、弹窗、复制及菜单控件。
 * [OUTPUT]: 同步选中状态与对应内容。
 * [POS]: 全站交互，不依赖三维场景。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
(function () {
  const shots = document.querySelectorAll('[data-shot]');
  shots.forEach(button => button.addEventListener('click', () => {
    shots.forEach(item => {
      item.setAttribute('aria-pressed', String(item === button));
      document.getElementById(item.dataset.shot).hidden = item !== button;
    });
    track('view-screen', {screen: button.dataset.shot});
  }));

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
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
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

  // 5b. Progressive desktop OS detection for hero CTA & download page matrix
  function detectPlatform() {
    var ua = (navigator.userAgent || '').toLowerCase();
    var plat = ((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '').toLowerCase();
    if (/android|iphone|ipad|ipod|mobile/.test(ua)) return null;
    if (/win/.test(plat) || /windows/.test(ua)) return 'windows';
    if (/linux/.test(plat) || /linux/.test(ua)) return 'linux';
    if (/mac/.test(plat) || /macintosh|mac os x/.test(ua)) return 'macos-arm64';
    return null;
  }

  function applyPlatform(plat) {
    if (!plat) return;
    var heroDl = document.querySelector('[data-hero-dl]');
    var pills = document.querySelectorAll('.platform-pill[data-platform]');
    if (heroDl && pills.length) {
      var match = document.querySelector('.platform-pill[data-platform="' + plat + '"]');
      if (match) {
        pills.forEach(function (pill) {
          pill.classList.toggle('is-active', pill === match);
        });
        heroDl.setAttribute('href', match.getAttribute('href'));
        var heroTrack = match.getAttribute('data-hero-track');
        if (heroTrack) heroDl.setAttribute('data-track-click', heroTrack);
        var labelEl = heroDl.querySelector('[data-hero-dl-label]');
        var heroLabel = match.getAttribute('data-hero-label');
        if (labelEl && heroLabel) labelEl.textContent = heroLabel;
        var iconEl = heroDl.querySelector('[data-hero-dl-icon]');
        var pillSvg = match.querySelector('svg');
        if (iconEl && pillSvg) iconEl.innerHTML = pillSvg.outerHTML;
      }
    }

    var cards = document.querySelectorAll('[data-platform-card]');
    if (cards.length) {
      var targetCard = document.querySelector('[data-platform-card="' + plat + '"]');
      if (targetCard) {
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
