// Progressive enhancement for Sip (细品) website: modals, copy buttons, showcase tabs, mobile menu.
(function () {
  function track(eventName, payload) {
    try {
      if (window.umami && typeof window.umami.track === 'function') {
        window.umami.track(eventName, payload || {});
      }
    } catch (_) {}
  }

  // 1. Custom accessible modals (<dialog>) — Esc, backdrop click, X button
  document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-modal-open');
      var dialog = document.getElementById(id);
      if (!dialog) return;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', 'open');
      }
      track('open-' + id);
    });
  });

  document.querySelectorAll('dialog.sip-modal').forEach(function (dialog) {
    dialog.addEventListener('click', function (ev) {
      if (ev.target === dialog) {
        dialog.close();
      }
    });
    dialog.querySelectorAll('[data-modal-close]').forEach(function (closeBtn) {
      closeBtn.addEventListener('click', function () {
        dialog.close();
      });
    });
  });

  // 2. Copy to clipboard buttons with immediate inline confirmation
  document.querySelectorAll('[data-copy-target], [data-copy-text]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy-text');
      var targetId = btn.getAttribute('data-copy-target');
      if (!text && targetId) {
        var el = document.getElementById(targetId);
        if (el) text = el.textContent || '';
      }
      if (!text) return;

      var done = function () {
        var labelEl = btn.querySelector('[data-copy-label]') || btn;
        var orig = btn.getAttribute('data-orig-label') || labelEl.textContent;
        btn.setAttribute('data-orig-label', orig);
        labelEl.textContent = btn.getAttribute('data-copied-label') || 'Copied';
        btn.classList.add('is-copied');
        var evName = btn.getAttribute('data-track') || 'copy-snippet';
        track(evName);
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(function () {
          labelEl.textContent = orig;
          btn.classList.remove('is-copied');
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          fallbackCopy(text);
          done();
        });
      } else {
        fallbackCopy(text);
        done();
      }
    });
  });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
  }

  // 3. Interactive Swiss showcase tabs
  var tabButtons = document.querySelectorAll('[data-showcase-tab]');
  var panels = document.querySelectorAll('[data-showcase-panel]');
  tabButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-showcase-tab');
      tabButtons.forEach(function (b) {
        var active = b.getAttribute('data-showcase-tab') === id;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panels.forEach(function (p) {
        p.classList.toggle('is-active', p.getAttribute('data-showcase-panel') === id);
      });
      track('showcase-tab', { tab: id });
    });
  });

  // 4. Mobile drawer toggle
  var menuBtn = document.querySelector('[data-menu-toggle]');
  var drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // 5. Track primary DMG download clicks
  document.querySelectorAll('[data-track-click]').forEach(function (el) {
    el.addEventListener('click', function () {
      track(el.getAttribute('data-track-click'));
    });
  });
})();
