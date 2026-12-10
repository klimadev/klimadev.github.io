(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var replayHandlers = {};
  var motionCallbacks = [];

  function isEnabled() {
    return !prefersReduced.matches && !document.body.classList.contains('motion-off');
  }

  function notifyMotion(enabled) {
    motionCallbacks.forEach(function (fn) { try { fn(enabled); } catch (e) {} });
  }

  function storageGet(k, fallback) {
    try {
      var v = localStorage.getItem(k);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  }
  function storageSet(k, v) {
    try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {}
  }

  // ---------- global toggle ----------
  var toggleBtn = document.getElementById('motion-toggle');
  var toggleText = toggleBtn ? toggleBtn.querySelector('.motion-toggle-text') : null;
  function applyToggle(off) {
    document.body.classList.toggle('motion-off', off);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', off ? 'true' : 'false');
      if (toggleText) toggleText.textContent = off ? 'Ativar movimento' : 'Pausar movimento';
    }
    notifyMotion(isEnabled());
  }
  if (toggleBtn) {
    var savedOff = storageGet('ml-motion-off', false);
    applyToggle(savedOff === true);
    toggleBtn.addEventListener('click', function () {
      var off = !document.body.classList.contains('motion-off');
      storageSet('ml-motion-off', off);
      applyToggle(off);
    });
  }
  if (prefersReduced.addEventListener) {
    prefersReduced.addEventListener('change', function () { notifyMotion(isEnabled()); });
  } else if (prefersReduced.addListener) {
    prefersReduced.addListener(function () { notifyMotion(isEnabled()); });
  }

  // ---------- MotionLab API ----------
  var MotionLab = {
    isEnabled: isEnabled,
    ready: prefersReduced,
    registerReplay: function (id, fn) { if (typeof fn === 'function') replayHandlers[id] = fn; },
    registerMotion: function (fn) {
      if (typeof fn !== 'function') return;
      motionCallbacks.push(fn);
      try { fn(isEnabled()); } catch (e) {}
    },
    visibility: function (el, onEnter, onExit) {
      if (!el) return;
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            try { en.isIntersecting ? onEnter(en) : (onExit && onExit(en)); } catch (e) {}
          });
        }, { threshold: 0.12 });
        io.observe(el);
      } else {
        try { onEnter({ target: el }); } catch (e) {}
      }
    }
  };
  window.MotionLab = MotionLab;

  // ---------- replay ----------
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-replay]');
    if (t) {
      var id = t.getAttribute('data-replay');
      if (isEnabled() && replayHandlers[id]) {
        try { replayHandlers[id](); } catch (e) {}
      } else {
        try { document.dispatchEvent(new CustomEvent('motion-final-state', { detail: { id: id } })); } catch (e) {}
      }
    }
  });

  // ---------- filters ----------
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var studies = Array.prototype.slice.call(document.querySelectorAll('.study'));
  function applyFilter(f) {
    filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter') === f ? 'true' : 'false'); });
    studies.forEach(function (s) {
      var cats = (s.getAttribute('data-category') || '').split(/\s+/);
      s.hidden = !(f === 'todos' || cats.indexOf(f) !== -1);
    });
  }
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });

  // ---------- selection ----------
  var selected = storageGet('ml-selected', []);
  if (!Array.isArray(selected)) selected = [];

  var dialog = document.getElementById('selection-dialog');
  var list = document.getElementById('selection-list');
  var emptyMsg = document.getElementById('selection-empty');
  var count = document.getElementById('sel-count');
  var openBtn = document.getElementById('selection-open');
  var toast = document.getElementById('toast');

  function titleFor(id) {
    var el = document.querySelector('[data-id="' + id + '"]') || document.getElementById('demo-' + id);
    if (!el) return id;
    var h = el.querySelector ? el.querySelector('h3, h1') : null;
    if (h && h.textContent) return h.textContent.trim().replace(/\s+/g, ' ');
    var section = el.closest && el.closest('[data-id]');
    if (section) {
      var hh = section.querySelector('h3, h1, .kicker');
      if (hh && hh.textContent) return hh.textContent.trim().replace(/\s+/g, ' ');
    }
    return id;
  }

  function save() { storageSet('ml-selected', selected); }

  function updateUI() {
    var n = selected.length;
    if (count) count.textContent = n + ' selecionado' + (n === 1 ? '' : 's');
    if (openBtn) {
      openBtn.textContent = 'Ver selecao (' + n + ')';
      openBtn.classList.toggle('hidden', n === 0);
    }
    document.querySelectorAll('[data-select]').forEach(function (b) {
      var id = b.getAttribute('data-select');
      var on = selected.indexOf(id) !== -1;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var scope = b.closest('[data-id]') || b.closest('.study');
      if (scope) scope.classList.toggle('selected', on);
    });
  }

  function renderList() {
    if (!list) return;
    list.innerHTML = '';
    selected.forEach(function (id) {
      var li = document.createElement('li');
      var span = document.createElement('span');
      span.textContent = titleFor(id) + ' (' + id + ')';
      var rm = document.createElement('button');
      rm.type = 'button'; rm.textContent = 'Remover';
      rm.addEventListener('click', function () {
        selected = selected.filter(function (x) { return x !== id; });
        save(); updateUI(); renderList();
      });
      li.appendChild(span); li.appendChild(rm); list.appendChild(li);
    });
    if (emptyMsg) emptyMsg.hidden = selected.length > 0;
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-select]');
    if (!t) return;
    var id = t.getAttribute('data-select');
    var i = selected.indexOf(id);
    if (i === -1) selected.push(id); else selected.splice(i, 1);
    save(); updateUI();
  });

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg; toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toast.hidden = true; }, 2400);
  }

  if (openBtn) {
    openBtn.addEventListener('click', function () {
      renderList();
      if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
    });
  }

  var copyBtn = document.getElementById('copy-selection');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var briefing = selected.map(function (id, i) {
        return (i + 1) + '. ' + titleFor(id) + ' (' + id + ')';
      }).join('\n');
      briefing = 'SorriaVida — Selecao de motion:\n' + briefing;
      function ok() { showToast('Selecao copiada.'); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = briefing; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); ok(); } catch (e) {}
        ta.remove();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(briefing).then(ok, fallback);
      } else fallback();
    });
  }

  var clearBtn = document.getElementById('clear-selection');
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      selected = []; save(); updateUI(); renderList();
    });
  }

  updateUI();
})();
