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

      var labelEl = btn.querySelector('[data-copy-label]') || btn;
      var orig = btn.getAttribute('data-orig-label') || labelEl.textContent;
      btn.setAttribute('data-orig-label', orig);

      var settle = function (state, label, delay) {
        labelEl.textContent = label;
        btn.classList.toggle('is-copied', state === 'copied');
        btn.classList.toggle('is-copy-failed', state === 'failed');
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(function () {
          labelEl.textContent = orig;
          btn.classList.remove('is-copied');
          btn.classList.remove('is-copy-failed');
        }, delay);
      };

      var done = function () {
        settle('copied', btn.getAttribute('data-copied-label') || 'Copied', 2000);
        var evName = btn.getAttribute('data-track') || 'copy-snippet';
        track(evName);
      };

      var fail = function () {
        settle('failed', btn.getAttribute('data-copy-failed-label') || 'Copy failed — copy manually', 3000);
      };

      var copyWithFallback = function () {
        if (fallbackCopy(text)) {
          done();
        } else {
          fail();
        }
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        var request;
        try {
          request = navigator.clipboard.writeText(text);
        } catch (_) {
          request = null;
        }
        if (request && typeof request.then === 'function') {
          request.then(done, copyWithFallback);
        } else {
          copyWithFallback();
        }
      } else {
        copyWithFallback();
      }
    });
  });

  // Returns true only when the browser reports a successful execCommand('copy').
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'readonly');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var copied = false;
    try {
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      copied = document.execCommand('copy') === true;
    } catch (_) {
      copied = false;
    }
    document.body.removeChild(ta);
    return copied;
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

  // 6. FAQ deep links: expand the target on load or hash change, and copy a clean path + hash URL
  var faqItems = document.querySelectorAll('.faq-item[id]');
  if (faqItems.length) {
    var faqIndex = {};
    faqItems.forEach(function (item) {
      faqIndex[item.id] = item;
    });

    var openFaqTarget = function () {
      var rawHash = window.location.hash.slice(1);
      if (!rawHash) return;
      var id;
      try {
        id = decodeURIComponent(rawHash);
      } catch (_) {
        return;
      }
      var item = faqIndex[id];
      if (!item) return;
      if (!item.open) item.open = true;
      window.requestAnimationFrame(function () {
        item.scrollIntoView({ block: 'start' });
      });
    };

    var legacyFaqCopy = function (text) {
      var active = document.activeElement;
      var field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.top = '0';
      field.style.left = '-9999px';
      document.body.appendChild(field);
      var ok = false;
      try {
        field.select();
        field.setSelectionRange(0, text.length);
        ok = document.execCommand('copy') === true;
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(field);
      if (active && typeof active.focus === 'function') active.focus({ preventScroll: true });
      return ok;
    };

    var copyFaqLink = function (text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          return Promise.resolve(navigator.clipboard.writeText(text)).then(
            function () { return true; },
            function () { return legacyFaqCopy(text); }
          );
        } catch (_) {
          return Promise.resolve(legacyFaqCopy(text));
        }
      }
      return Promise.resolve(legacyFaqCopy(text));
    };

    document.querySelectorAll('[data-faq-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-faq-copy');
        if (!faqIndex[id]) return;
        var labelEl = btn.querySelector('[data-faq-copy-label]') || btn;
        var statusEl = btn.parentNode.querySelector('.faq-copy-status');
        var copiedLabel = btn.getAttribute('data-copied-label') || 'Copied';
        var failedLabel = btn.getAttribute('data-failed-label') || 'Copy failed';
        var failedHint = btn.getAttribute('data-failed-hint') || failedLabel;
        var orig = btn.getAttribute('data-orig-label') || labelEl.textContent;
        var url = window.location.origin + window.location.pathname + '#' + encodeURIComponent(id);

        btn.setAttribute('data-orig-label', orig);
        clearTimeout(btn._faqCopyTimer);
        btn.classList.remove('is-copied', 'is-copy-failed');

        copyFaqLink(url).then(function (ok) {
          labelEl.textContent = ok ? copiedLabel : failedLabel;
          btn.classList.add(ok ? 'is-copied' : 'is-copy-failed');
          if (statusEl) {
            statusEl.textContent = ok ? copiedLabel : failedHint;
            statusEl.classList.toggle('visually-hidden', ok);
          }
          track(ok ? 'copy-faq-link' : 'copy-faq-link-failed', { id: id });
          if (ok) {
            btn._faqCopyTimer = setTimeout(function () {
              labelEl.textContent = orig;
              btn.classList.remove('is-copied');
              if (statusEl) statusEl.textContent = '';
            }, 2000);
          }
        });
      });
    });

    window.addEventListener('hashchange', openFaqTarget);
    openFaqTarget();
  }
})();
