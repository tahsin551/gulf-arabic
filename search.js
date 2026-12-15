/* search.js — site-wide word search + phrase of the day
   Add  <script src="search.js"></script>  at the end of <body>, after script.js, on EVERY page. */
(function () {
  'use strict';
  if (window.self !== window.top) return;       // never run inside the hidden helper frame
  if (window.__ssLoaded) return;
  window.__ssLoaded = true;

  var PAGES = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
  var CACHE_KEY = 'ss_index_v1';
  var CACHE_MS = 6 * 60 * 60 * 1000;            // refresh the word list every 6 hours
  var HL_KEY = 'ss_hl';
  var cur = (document.body && document.body.getAttribute('data-page')) || '';

  /* ---------- styles ---------- */
  var css = '' +
    'header{flex-wrap:wrap}' +
    '.ss-row{flex:0 0 100%;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .9rem;margin-top:.5rem}' +
    '.ss-wrap{position:relative;flex:1 1 260px;max-width:440px;min-width:0}' +
    '.ss-in{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:.55rem .8rem .55rem 2.2rem;border:1.5px solid rgba(128,128,128,.45);border-radius:999px;background:Canvas;color:CanvasText;outline:none;-webkit-appearance:none;appearance:none}' +
    '.ss-in:focus{border-color:var(--green,#0b6b4f);box-shadow:0 0 0 3px rgba(11,107,79,.2)}' +
    '.ss-ic{position:absolute;left:.8rem;top:50%;transform:translateY(-50%);pointer-events:none;font-size:.95rem;opacity:.7}' +
    '.ss-res{position:absolute;left:0;right:0;top:calc(100% + 8px);max-height:62vh;overflow:auto;background:Canvas;color:CanvasText;border:1px solid rgba(128,128,128,.4);border-radius:14px;box-shadow:0 18px 40px rgba(0,0,0,.28);z-index:1001;padding:.3rem}' +
    '.ss-res[hidden]{display:none}' +
    '.ss-msg{padding:.8rem;font-size:.9rem;opacity:.75}' +
    '.ss-item{display:flex;gap:.7rem;align-items:flex-start;padding:.6rem .7rem;border-radius:10px;text-decoration:none;color:inherit}' +
    '.ss-item:hover,.ss-item.act{background:rgba(11,107,79,.12)}' +
    '.ss-lv{flex:0 0 auto;min-width:2.2rem;text-align:center;font-weight:700;font-size:.75rem;padding:.2rem .35rem;border-radius:6px;background:var(--green,#0b6b4f);color:#fff;margin-top:.15rem}' +
    '.ss-main{display:flex;flex-direction:column;min-width:0;gap:.1rem}' +
    '.ss-main .ar{font-family:"Noto Naskh Arabic",serif;font-size:1.2rem;line-height:1.5;direction:rtl;text-align:left}' +
    '.ss-tr{font-size:.85rem;opacity:.75}' +
    '.ss-en{font-weight:600;font-size:.95rem}' +
    '.ss-sec{font-size:.75rem;opacity:.6}' +
    '.ss-pod{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:.2rem .5rem;font-size:.85rem;text-decoration:none;color:inherit;padding:.3rem .7rem;border-radius:10px;background:rgba(224,160,40,.16);border:1px solid rgba(224,160,40,.5);min-width:0}' +
    '.ss-pod[hidden]{display:none}' +
    '.ss-pod b{font-size:.72rem;text-transform:uppercase;letter-spacing:.04em;color:var(--saffron,#b87a00)}' +
    '.ss-pod .ar{font-family:"Noto Naskh Arabic",serif;font-size:1.1rem}' +
    '.ss-pod .ss-tr{opacity:.7}' +
    '.ss-ov{position:fixed;inset:0;background:rgba(8,20,14,.38);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);z-index:900;opacity:0;pointer-events:none;transition:opacity .15s}' +
    'html.ss-on .ss-ov{opacity:1;pointer-events:auto}' +
    'html.ss-on header{z-index:1000}' +
    'html.ss-on header>*:not(.ss-row),html.ss-on .ss-pod{filter:blur(3px);opacity:.45;pointer-events:none;transition:filter .15s,opacity .15s}' +
    '@keyframes ss-fl{0%,60%{outline-color:rgba(224,160,40,1);background-color:rgba(224,160,40,.28)}100%{outline-color:transparent}}' +
    '.ss-flash{outline:3px solid transparent;outline-offset:3px;border-radius:8px;animation:ss-fl 3s ease-out}' +
    '@media (max-width:640px){.ss-wrap{flex:0 0 100%;max-width:none}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- helpers ---------- */
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function normAr(s) {
    return s.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه').replace(/[؟?!.,،:؛]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function normEn(s) {
    return s.toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function compact(s) { return s.toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  /* ---------- reading phrases from a page ---------- */
  function extract(doc, page) {
    var out = [];
    var secs = doc.querySelectorAll('section');
    for (var s = 0; s < secs.length; s++) {
      var sec = secs[s];
      if (sec.id === 'quiz' || sec.id === 'speak') continue;
      var title = txt(sec.querySelector('h2')).replace(/^\d+\.\s*/, '');
      var els = sec.querySelectorAll('.row,.msg,.num');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        var arEl = el.querySelector('.ar');
        if (!arEl) continue;
        var isNum = el.classList.contains('num');
        var en = isNum ? txt(el.querySelector('.d')) : txt(el.querySelector('.en'));
        var ar = txt(arEl);
        if (!ar || !en) continue;
        out.push({ p: page, s: sec.id, t: title, ar: ar, tr: txt(el.querySelector('.tr')), en: en, n: isNum ? 1 : 0 });
      }
    }
    return out;
  }

  function viaFrame(p) {
    return new Promise(function (resolve, reject) {
      var f = document.createElement('iframe');
      f.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
      f.setAttribute('aria-hidden', 'true');
      f.tabIndex = -1;
      var done = false;
      function fin(v, ok) {
        if (done) return; done = true;
        try { f.parentNode && f.parentNode.removeChild(f); } catch (e) {}
        ok ? resolve(v) : reject(v);
      }
      f.onload = function () {
        setTimeout(function () {
          try { fin(extract(f.contentDocument, p), true); } catch (e) { fin(e, false); }
        }, 700);
      };
      f.onerror = function () { fin(0, false); };
      setTimeout(function () { fin(0, false); }, 8000);
      f.src = p + '.html';
      document.body.appendChild(f);
    });
  }

  function loadPage(p) {
    return fetch(p + '.html', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('bad');
      return r.text();
    }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var items = extract(doc, p);
      var lists = doc.querySelectorAll('[data-set]');
      var empty = false;
      for (var i = 0; i < lists.length; i++) if (!lists[i].children.length) empty = true;
      if (!empty) return items;
      // some lists are filled by script.js, so open the page once in a hidden frame
      return viaFrame(p).then(function (fi) { return fi.length ? fi : items; }, function () { return items; });
    });
  }

  function getIndex() {
    return new Promise(function (resolve) {
      try {
        var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (c && c.items && c.items.length && Date.now() - c.t < CACHE_MS) { resolve(c.items); return; }
      } catch (e) {}
      var own = PAGES.indexOf(cur) > -1 ? extract(document, cur) : [];
      var all = [], seen = {}, chain = Promise.resolve();
      PAGES.forEach(function (p) {
        chain = chain.then(function () {
          return p === cur ? own : loadPage(p).catch(function () { return []; });
        }).then(function (it) { if (it.length) seen[p] = 1; all = all.concat(it); });
      });
      chain.then(function () {
        if (Object.keys(seen).length === PAGES.length) {
          try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), items: all })); } catch (e) {}
        }
        resolve(all);
      });
    });
  }

  /* ---------- searching ---------- */
  var items = [], ready = false;
  function prep() {
    items.forEach(function (it, i) {
      it.i = i; it._a = normAr(it.ar); it._t = compact(it.tr); it._e = normEn(it.en); it._s = normEn(it.t);
    });
  }
  function search(q) {
    var res = [];
    if (/[\u0600-\u06FF]/.test(q)) {
      var qa = normAr(q);
      if (!qa) return [];
      items.forEach(function (it) {
        var pos = it._a.indexOf(qa);
        if (pos > -1) res.push([pos === 0 ? 90 : 70, it]);
      });
    } else {
      var qn = normEn(q), qc = compact(q);
      if (!qc) return [];
      var toks = qn.split(' ');
      items.forEach(function (it) {
        var sc = 0;
        if (it._e === qn) sc = 100;
        else if (it._e.indexOf(qn) === 0) sc = 85;
        else if ((' ' + it._e).indexOf(' ' + qn) > -1) sc = 70;
        else if (toks.every(function (t) { return it._e.indexOf(t) > -1; })) sc = 55;
        if (it._t && qc.length >= 2) {
          if (it._t === qc) sc = Math.max(sc, 95);
          else if (it._t.indexOf(qc) === 0) sc = Math.max(sc, 80);
          else if (it._t.indexOf(qc) > -1) sc = Math.max(sc, 50);
        }
        if (!sc && toks.every(function (t) { return it._s.indexOf(t) > -1; })) sc = 20;
        if (sc) res.push([sc, it]);
      });
    }
    res.sort(function (a, b) { return (b[0] - a[0]) || (a[1].i - b[1].i); });
    return res.slice(0, 40).map(function (r) { return r[1]; });
  }

  /* ---------- highlight a phrase after jumping to it ---------- */
  function flash(hl) {
    var scope = (hl.s && document.getElementById(hl.s)) || document;
    var key = normAr(hl.ar);
    function find(root) {
      var els = root.querySelectorAll('.row,.msg,.num');
      for (var i = 0; i < els.length; i++) {
        if (normAr(txt(els[i].querySelector('.ar'))) === key) return els[i];
      }
      return null;
    }
    var el = find(scope) || (scope !== document && find(document));
    if (!el) return;
    try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { el.scrollIntoView(); }
    el.classList.add('ss-flash');
    setTimeout(function () { el.classList.remove('ss-flash'); }, 3200);
  }
  function remember(it) {
    try { sessionStorage.setItem(HL_KEY, JSON.stringify({ p: it.p, s: it.s, ar: it.ar })); } catch (e) {}
  }
  function jump(it, ev) {
    remember(it);
    if (it.p === cur) {
      if (ev) ev.preventDefault();
      close();
      var raw = sessionStorage.getItem(HL_KEY);
      sessionStorage.removeItem(HL_KEY);
      setTimeout(function () { flash(JSON.parse(raw)); }, 120);
    }
  }

  /* ---------- build the interface ---------- */
  var header = document.querySelector('header');
  if (!header) return;
  if (getComputedStyle(header).position === 'static') header.style.position = 'relative';

  var row = document.createElement('div');
  row.className = 'ss-row';
  row.innerHTML =
    '<div class="ss-wrap" role="search">' +
      '<span class="ss-ic" aria-hidden="true">🔍</span>' +
      '<input class="ss-in" type="search" placeholder="Search a word or phrase…" aria-label="Search words and phrases in all levels" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">' +
      '<div class="ss-res" hidden></div>' +
    '</div>' +
    '<a class="ss-pod" hidden></a>';
  header.appendChild(row);

  var ov = document.createElement('div');
  ov.className = 'ss-ov';
  document.body.appendChild(ov);

  var input = row.querySelector('.ss-in');
  var box = row.querySelector('.ss-res');
  var pod = row.querySelector('.ss-pod');
  var html = document.documentElement;
  var shown = [], act = -1;

  function open() { html.classList.add('ss-on'); render(); }
  function close() {
    html.classList.remove('ss-on');
    box.hidden = true;
    input.blur();
  }

  function render() {
    box.hidden = false;
    var q = input.value.trim();
    if (!ready) { box.innerHTML = '<div class="ss-msg">Loading phrases from all levels…</div>'; return; }
    if (!q) {
      box.innerHTML = '<div class="ss-msg">Type an English word (“water”), an Arabic word, or the sound (“shlonak”).</div>';
      shown = []; act = -1; return;
    }
    shown = search(q); act = -1;
    if (!shown.length) { box.innerHTML = '<div class="ss-msg">No result. Try a shorter or different word.</div>'; return; }
    box.innerHTML = shown.map(function (it, n) {
      return '<a class="ss-item" data-n="' + n + '" href="' + it.p + '.html#' + esc(it.s) + '">' +
        '<span class="ss-lv">' + it.p.toUpperCase() + '</span>' +
        '<span class="ss-main"><span class="ar" lang="ar">' + esc(it.ar) + '</span>' +
        (it.tr ? '<span class="ss-tr">' + esc(it.tr) + '</span>' : '') +
        '<span class="ss-en">' + esc(it.en) + '</span>' +
        '<span class="ss-sec">' + it.p.toUpperCase() + ' · ' + esc(it.t) + '</span></span></a>';
    }).join('');
  }
  function setAct(n) {
    var els = box.querySelectorAll('.ss-item');
    if (!els.length) return;
    act = (n + els.length) % els.length;
    for (var i = 0; i < els.length; i++) els[i].classList.toggle('act', i === act);
    els[act].scrollIntoView({ block: 'nearest' });
  }

  input.addEventListener('focus', open);
  input.addEventListener('input', function () { html.classList.add('ss-on'); render(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setAct(act + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(act - 1); }
    else if (e.key === 'Enter') {
      var el = box.querySelectorAll('.ss-item')[act > -1 ? act : 0];
      if (el) { e.preventDefault(); el.click(); }
    }
  });
  box.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.ss-item') : null;
    if (!a) return;
    var it = shown[+a.getAttribute('data-n')];
    if (it) jump(it, e);
  });
  ov.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    var t = e.target && e.target.tagName;
    if (e.key === '/' && t !== 'INPUT' && t !== 'TEXTAREA' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault(); input.focus();
    }
  });

  /* ---------- phrase of the day ---------- */
  function showPod() {
    var pool = items.filter(function (it) {
      return !it.n && it.tr && it.s !== 'letters' && it.s !== 'qwords' &&
        it.ar.length <= 34 && it.en.length <= 60 && !/\.\.\.|\//.test(it.ar + it.en);
    });
    if (!pool.length) return;
    var d = new Date();
    var day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    var it = pool[(day * 7919) % pool.length];
    pod.href = it.p + '.html#' + it.s;
    pod.title = 'Open in ' + it.p.toUpperCase() + ': ' + it.t;
    pod.innerHTML = '<b>Phrase of the day</b><span class="ar" lang="ar">' + esc(it.ar) + '</span>' +
      '<span class="ss-tr">' + esc(it.tr) + '</span><span class="ss-en">— ' + esc(it.en) + '</span>';
    pod.hidden = false;
    pod.addEventListener('click', function (e) { jump(it, e); });
  }

  /* ---------- start ---------- */
  function start() {
    getIndex().then(function (list) {
      items = list; prep(); ready = true;
      window.__ssApi = { search: search, get items() { return items; } };
      showPod();
      if (html.classList.contains('ss-on')) render();
    });
    setTimeout(function () {
      var raw = null;
      try { raw = sessionStorage.getItem(HL_KEY); sessionStorage.removeItem(HL_KEY); } catch (e) {}
      if (!raw) return;
      var hl = JSON.parse(raw);
      if (hl.p === cur) flash(hl);
    }, 600);
  }
  if (document.readyState === 'complete') setTimeout(start, 350);
  else window.addEventListener('load', function () { setTimeout(start, 350); });
})();