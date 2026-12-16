/* tahsu.js — Tahsu 🤖, a lightweight learning assistant (works offline, no API needed)
   Add  <script src="tahsu.js"></script>  after search.js and helper.js on EVERY page. */
(function () {
  'use strict';
  if (window.self !== window.top) return;
  if (window.__tzLoaded) return;
  window.__tzLoaded = true;

  var cur = (document.body && document.body.getAttribute('data-page')) || '';
  /* Optional free AI brain. Set  window.TAHSU_AI_URL = '/api/tahsu'  (or a full https:// address) before this script. */
  var AI_URL = window.TAHSU_AI_URL || '';
  function aiOn() { return /^(https?:\/\/|\/(?!\/))/.test(AI_URL); }   // a full address, or a path like /api/tahsu on your own site
  var aiTurns = [], aiBusyUntil = 0;
  var STATUS = { on: '🟢 AI online', rest: '🟡 AI resting (free limit or slow network)', off: '⚪ Offline mode' };
  function setStatus(k) {
    var el = document.querySelector('.tz-st');
    if (el) el.textContent = STATUS[k] || STATUS.off;
  }
  function checkAI() {
    if (!aiOn()) { setStatus('off'); return; }
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    fetch(AI_URL, { method: 'GET', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { setStatus(d && d.ai ? 'on' : 'off'); })
      .catch(function () { setStatus('off'); })
      .then(function () { clearTimeout(timer); });
  }
  var HIST_KEY = 'ss_tahsu_hist', OPEN_KEY = 'ss_tahsu_open', STAT_KEY = 'ss_tahsu_stats',
      KNOWN_KEY = 'ss_known_v1', HL_KEY = 'ss_hl';

  /* ---------- Tahsu's face (the robot picture) ---------- */
  var IMG = window.TAHSU_IMG || 'tahsu.png';            // keep tahsu.png next to your pages
  function spark(c) {
    return '<svg class="tz-sp ' + c + '" viewBox="0 0 24 24" aria-hidden="true"><path fill="url(#tzg)" d="M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z"/></svg>';
  }
  function face(cls) { return '<img class="tz-img ' + (cls || '') + '" src="' + IMG + '" alt="" draggable="false">'; }

  /* ---------- styles ---------- */
  var css = '' +
    '.hl-btn,.hl-panel{display:none!important}' +   // Tahsu replaces the small tips button
    '.tz-btn{position:fixed;right:14px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:800;display:flex;flex-direction:column;align-items:center;gap:0;font:inherit;padding:14px 6px 0;border:0;background:none;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.tz-btn:focus-visible{outline:2px solid #4285f4;outline-offset:2px;border-radius:12px}' +
    '.tz-stage{position:relative;display:block;line-height:0}' +
    '.tz-name{margin-top:-2px;font-weight:800;font-size:.95rem;letter-spacing:.02em;background:linear-gradient(90deg,#4285f4,#9b72cb,#d96570);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}' +
    '.tz-sp{position:absolute;width:22px;height:22px;pointer-events:none;filter:drop-shadow(0 0 4px rgba(155,114,203,.75));transform-origin:center;animation:tzs 2.4s ease-in-out infinite}' +
    '.tz-sp.s1{width:26px;height:26px;top:-16px;left:52%}' +
    '.tz-sp.s2{width:15px;height:15px;top:-6px;left:6%;animation-delay:.8s}' +
    '.tz-sp.s3{width:11px;height:11px;top:-18px;left:18%;animation-delay:1.5s}' +
    '@keyframes tzs{0%,100%{transform:scale(.5) rotate(0deg);opacity:.35}50%{transform:scale(1.1) rotate(35deg);opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.tz-sp{animation:none;opacity:.9}}' +
    '.tz-img{display:block;width:auto;object-fit:contain;-webkit-user-drag:none;user-select:none}' +
    '.tz-btn .tz-img{height:68px;animation:tzf 3s ease-in-out infinite;filter:drop-shadow(0 6px 6px rgba(0,0,0,.22))}' +
    '.tz-head .face{position:relative}' +
    '.tz-head .tz-img{height:44px;margin:-4px 0}' +
    '.tz-head .tz-sp.s1{width:15px;height:15px;top:-8px;left:48%}' +
    '.tz-head .tz-sp.s2{width:9px;height:9px;top:-2px;left:2%}' +
    '.tz-av .tz-img{height:32px}' +
    '@keyframes tzf{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}' +
    '@media (prefers-reduced-motion:reduce){.tz-btn .tz-img{animation:none}}' +
    '.tz-btn .dot{position:absolute;top:10px;right:2px;width:12px;height:12px;border-radius:50%;background:#ffc240;border:2px solid #fff;display:none}' +
    '.tz-btn.new .dot{display:inline-block}' +
    '.tz-panel{position:fixed;right:16px;bottom:calc(118px + env(safe-area-inset-bottom,0px));z-index:800;width:min(410px,calc(100vw - 32px));height:min(600px,76vh);display:flex;flex-direction:column;background:Canvas;color:CanvasText;border:1px solid rgba(128,128,128,.4);border-radius:18px;box-shadow:0 18px 44px rgba(0,0,0,.3);overflow:hidden}' +
    '.tz-panel[hidden]{display:none}' +
    '.tz-head{display:flex;align-items:center;gap:.6rem;padding:.7rem .9rem;background:var(--green,#0b6b4f);color:#fff}' +
    '.tz-head .face{font-size:1.6rem;line-height:1}' +
    '.tz-head b{display:block;font-size:1rem}' +
    '.tz-head small{opacity:.9;font-size:.75rem;display:block}' +
    '.tz-head .tz-st{margin-top:1px;font-weight:700}' +
    '.tz-head .sp{flex:1}' +
    '.tz-hb{border:0;background:transparent;color:#fff;font-size:1.15rem;cursor:pointer;padding:.2rem .4rem;opacity:.9}' +
    '.tz-msgs{flex:1;overflow:auto;padding:.8rem;display:flex;flex-direction:column;gap:.55rem}' +
    '.tz-m{display:flex;gap:.45rem;align-items:flex-start;max-width:100%}' +
    '.tz-m.me{justify-content:flex-end}' +
    '.tz-av{flex:0 0 auto;font-size:1.3rem;line-height:1.6}' +
    '.tz-bub{padding:.55rem .75rem;border-radius:14px;font-size:.92rem;line-height:1.5;max-width:88%;min-width:0;overflow-wrap:anywhere}' +
    '.tz-m.bot .tz-bub{background:rgba(128,128,128,.14);border-top-left-radius:4px}' +
    '.tz-m.me .tz-bub{background:var(--green,#0b6b4f);color:#fff;border-top-right-radius:4px}' +
    '.tz-old button{pointer-events:none;opacity:.45}' +
    '.tz-card{margin:.4rem 0;padding:.55rem .65rem;border-radius:12px;background:Canvas;border:1px solid rgba(128,128,128,.35)}' +
    '.tz-card .ar,.tz-q .ar{font-family:"Noto Naskh Arabic",serif;font-size:1.35rem;line-height:1.6;direction:rtl;text-align:left;display:block}' +
    '.tz-card .tr{display:block;font-size:.85rem;opacity:.75}' +
    '.tz-card .en{display:block;font-weight:700}' +
    '.tz-card .sec{display:block;font-size:.74rem;opacity:.6}' +
    '.tz-acts{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.45rem}' +
    '.tz-b{font:inherit;font-size:.8rem;font-weight:600;padding:.32rem .65rem;border-radius:999px;border:1.5px solid var(--green,#0b6b4f);background:transparent;color:inherit;cursor:pointer;text-decoration:none;display:inline-block}' +
    '.tz-b:hover{background:rgba(11,107,79,.12)}' +
    '.tz-b.on{background:var(--green,#0b6b4f);color:#fff}' +
    '.tz-opts{display:flex;flex-direction:column;gap:.35rem;margin-top:.5rem}' +
    '.tz-opt{font:inherit;font-size:.9rem;text-align:left;padding:.5rem .7rem;border-radius:10px;border:1.5px solid rgba(128,128,128,.5);background:transparent;color:inherit;cursor:pointer}' +
    '.tz-opt .ar{display:inline;font-size:1.1rem;margin-right:.4rem;font-family:"Noto Naskh Arabic",serif}' +
    '.tz-opt.ok{background:rgba(11,140,70,.25);border-color:#0b8c46}' +
    '.tz-opt.bad{background:rgba(200,40,40,.2);border-color:#c82828}' +
    '.tz-opt:disabled{cursor:default}' +
    '.tz-tip{display:flex;gap:.5rem;padding:.4rem 0;border-top:1px solid rgba(128,128,128,.25);font-size:.88rem}' +
    '.tz-tip h4{margin:0;font-size:.74rem;text-transform:uppercase;letter-spacing:.04em;opacity:.7}' +
    '.tz-tip .hl-words{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.25rem}' +
    '.tz-tip .hl-w{display:flex;flex-direction:column;align-items:center;padding:.2rem .4rem;border:1px solid rgba(128,128,128,.4);border-radius:8px}' +
    '.tz-tip .hl-w .ar{font-family:"Noto Naskh Arabic",serif;font-size:1.05rem}' +
    '.tz-tip .hl-w small{font-size:.68rem;opacity:.75}' +
    '.tz-bub ul{margin:.3rem 0;padding-left:1.1rem}' +
    '.tz-chips{display:flex;gap:.35rem;overflow-x:auto;padding:.45rem .7rem;border-top:1px solid rgba(128,128,128,.25);scrollbar-width:none}' +
    '.tz-chips::-webkit-scrollbar{display:none}' +
    '.tz-chips .tz-b{white-space:nowrap;flex:0 0 auto}' +
    '.tz-form{display:flex;gap:.4rem;padding:.55rem .7rem calc(.55rem + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(128,128,128,.25)}' +
    '.tz-in{flex:1;min-width:0;font:inherit;font-size:16px;padding:.5rem .8rem;border:1.5px solid rgba(128,128,128,.45);border-radius:999px;background:Canvas;color:CanvasText}' +
    '.tz-in:focus{outline:none;border-color:var(--green,#0b6b4f)}' +
    '.tz-send{border:0;border-radius:999px;padding:0 1rem;background:var(--green,#0b6b4f);color:#fff;font:inherit;font-weight:700;cursor:pointer}' +
    '.tz-typing span{display:inline-block;width:6px;height:6px;margin:0 2px;border-radius:50%;background:currentColor;opacity:.4;animation:tzb 1s infinite}' +
    '.tz-typing span:nth-child(2){animation-delay:.15s}.tz-typing span:nth-child(3){animation-delay:.3s}' +
    '@keyframes tzb{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-4px);opacity:1}}' +
    '@media (max-width:640px){.tz-panel{right:8px;left:8px;width:auto;height:min(70vh,600px);bottom:calc(114px + env(safe-area-inset-bottom,0px))}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- helpers ---------- */
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function normAr(s) {
    return s.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه').replace(/[؟?!.,،:؛]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function normEn(s) {
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function jget(k, d, store) { try { var v = (store || localStorage).getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v, store) { try { (store || localStorage).setItem(k, JSON.stringify(v)); } catch (e) {} }
  function api() { return window.__ssApi || null; }
  function items() { return api() ? api().items : []; }
  function good(i) { return !i.n && i.tr && i.en.length <= 45 && !/\.\.\.|\//.test(i.ar + i.en); }

  /* ---------- state ---------- */
  var reg = [], last = null, pending = null, quiz = null, teach = null, hist = [], qid = 0;

  /* ---------- interface ---------- */
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'tz-btn'; btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Open Tahsu, your learning assistant');
  btn.innerHTML = '<span class="tz-stage">' + spark('s1') + spark('s2') + spark('s3') + face() + '</span><span class="tz-name">Tahsu</span><span class="dot"></span>';
  var panel = document.createElement('div');
  panel.className = 'tz-panel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Tahsu, your learning assistant');
  panel.innerHTML =
    '<div class="tz-head"><span class="face" aria-hidden="true">' + spark('s1') + spark('s2') + face() + '</span><div><b>Tahsu</b><small>Your Arabic learning buddy</small><small class="tz-st">⚪ Offline mode</small></div><span class="sp"></span>' +
    '<button type="button" class="tz-hb" data-a="clear" title="Clear chat" aria-label="Clear chat">🗑</button>' +
    '<button type="button" class="tz-hb" data-a="close" title="Close" aria-label="Close">✕</button></div>' +
    '<div class="tz-msgs" aria-live="polite"></div>' +
    '<div class="tz-chips">' +
      '<button type="button" class="tz-b" data-a="say" data-s="Quiz me">🎯 Quiz me</button>' +
      '<button type="button" class="tz-b" data-a="say" data-s="Teach me">📖 Teach me</button>' +
      '<button type="button" class="tz-b" data-a="say" data-s="Phrase of the day">⭐ Phrase of the day</button>' +
      '<button type="button" class="tz-b" data-a="say" data-s="Tips">💡 Tips</button>' +
      '<button type="button" class="tz-b" data-a="say" data-s="Pronunciation">🗣 Sounds</button>' +
      '<button type="button" class="tz-b" data-a="say" data-s="My progress">📈 Progress</button></div>' +
    '<form class="tz-form"><input class="tz-in" type="text" placeholder="Ask Tahsu… e.g. what does water mean?" autocomplete="off" spellcheck="false" aria-label="Message Tahsu"><button class="tz-send" type="submit">Send</button></form>';
  var defs = document.createElement('div');
  defs.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="tzg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4285f4"/><stop offset=".55" stop-color="#9b72cb"/><stop offset="1" stop-color="#d96570"/></linearGradient></defs></svg>';
  document.body.appendChild(defs.firstChild);
  document.body.appendChild(btn); document.body.appendChild(panel);
  var msgs = panel.querySelector('.tz-msgs'), input = panel.querySelector('.tz-in'), form = panel.querySelector('.tz-form');
  checkAI();
  if (aiOn()) {
    var cr = panel.querySelector('.tz-chips'), ab = document.createElement('button');
    ab.type = 'button'; ab.className = 'tz-b on'; ab.setAttribute('data-a', 'say'); ab.setAttribute('data-s', 'Ask AI'); ab.textContent = '🧠 Ask AI';
    cr.insertBefore(ab, cr.firstChild);
  }

  function scroll() { msgs.scrollTop = msgs.scrollHeight; }
  function append(from, html, old) {
    var d = document.createElement('div');
    d.className = 'tz-m ' + from + (old ? ' tz-old' : '');
    d.innerHTML = (from === 'bot' ? '<span class="tz-av" aria-hidden="true">' + face() + '</span>' : '') + '<div class="tz-bub">' + html + '</div>';
    msgs.appendChild(d); scroll();
    return d;
  }
  function save(from, html) {
    hist.push({ c: from, h: html });
    if (hist.length > 40) hist.shift();
    jset(HIST_KEY, hist, sessionStorage);
  }
  var chain = Promise.resolve();
  function bot(html, delay) {
    chain = chain.then(function () {
      return new Promise(function (res) {
        var t = append('bot', '<span class="tz-typing"><span></span><span></span><span></span></span>');
        setTimeout(function () {
          if (t.parentNode) t.parentNode.removeChild(t);
          append('bot', html); save('bot', html); res();
        }, delay == null ? 380 : delay);
      });
    });
  }
  function me(text) { var h = esc(text); append('me', h); save('me', h); }

  function chips(list) {
    return '<div class="tz-acts">' + list.map(function (c) {
      return '<button type="button" class="tz-b" data-a="say" data-s="' + esc(c[1]) + '">' + c[0] + '</button>';
    }).join('') + '</div>';
  }
  function card(it) {
    var r = reg.push(it) - 1;
    return '<div class="tz-card"><span class="ar" lang="ar">' + esc(it.ar) + '</span>' +
      (it.tr ? '<span class="tr">' + esc(it.tr) + '</span>' : '') +
      '<span class="en">' + esc(it.en) + '</span>' +
      (it.t ? '<span class="sec">' + (it.p || '').toUpperCase() + ' · ' + esc(it.t) + '</span>' : '') +
      '<div class="tz-acts"><button type="button" class="tz-b" data-a="hear" data-r="' + r + '">🔊 Hear</button>' +
      '<button type="button" class="tz-b" data-a="tips" data-r="' + r + '">💡 Tips</button>' +
      '<button type="button" class="tz-b" data-a="know" data-r="' + r + '">✓ I know it</button>' +
      (aiOn() ? '<button type="button" class="tz-b" data-a="ai" data-r="' + r + '">🧠 Ask AI</button>' : '') +
      (it.p && it.s ? '<a class="tz-b" data-a="go" data-r="' + r + '" href="' + it.p + '.html#' + esc(it.s) + '">Open</a>' : '') +
      '</div></div>';
  }
  function mini(it) {
    var r = reg.push(it) - 1;
    return '<div class="tz-card"><span class="ar" lang="ar">' + esc(it.ar) + '</span>' +
      (it.tr ? '<span class="tr">' + esc(it.tr) + '</span>' : '') + '<span class="en">' + esc(it.en) + '</span>' +
      '<div class="tz-acts"><button type="button" class="tz-b" data-a="hear" data-r="' + r + '">🔊 Hear</button>' +
      '<button type="button" class="tz-b" data-a="tips" data-r="' + r + '">💡 Tips</button></div></div>';
  }

  /* if the picture cannot load, show the robot emoji instead */
  function imgFail(e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('tz-img')) t.replaceWith(document.createTextNode('🤖'));
  }
  btn.addEventListener('error', imgFail, true);
  panel.addEventListener('error', imgFail, true);

  /* ---------- hearing and knowing ---------- */
  function hear(it) {
    var els = document.querySelectorAll('.row,.msg,.num'), key = normAr(it.ar);
    for (var i = 0; i < els.length; i++) {
      var a = els[i].querySelector('.ar');
      if (a && normAr(txt(a)) === key) { els[i].click(); return; }     // the site's own audio
    }
    if ('speechSynthesis' in window) {
      var u = new SpeechSynthesisUtterance(it.ar); u.lang = 'ar-SA'; u.rate = 0.8;
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    }
  }
  function toggleKnown(it) {
    var k = jget(KNOWN_KEY, {}), key = normAr(it.ar), n;
    if (k[key]) { delete k[key]; jset(KNOWN_KEY, k); bot('Okay, I removed it from your list. We can practise it again 💪', 150); }
    else { k[key] = new Date().toISOString().slice(0, 10); jset(KNOWN_KEY, k); n = Object.keys(k).length; bot('Saved! ✅ You know <b>' + n + '</b> word' + (n > 1 ? 's' : '') + ' now. Great work!', 150); }
  }

  /* ---------- tips ---------- */
  function tipsFor(it) {
    var h = '💡 <b>Tips for</b> <span class="ar" lang="ar" style="font-family:\'Noto Naskh Arabic\',serif;font-size:1.1rem">' + esc(it.ar) + '</span>';
    var list = (window.__hlApi && window.__hlApi.buildTips) ? window.__hlApi.buildTips(it) : null;
    if (list) {
      list.forEach(function (t) {
        var d = document.createElement('div'); d.innerHTML = t[2];
        [].forEach.call(d.querySelectorAll('button'), function (b) { b.parentNode.removeChild(b); });
        h += '<div class="tz-tip"><span aria-hidden="true">' + t[0] + '</span><div><h4>' + t[1] + '</h4>' + d.innerHTML + '</div></div>';
      });
    } else {
      var strong = (it.tr.match(/[A-Z]{2,}/) || [''])[0];
      h += '<div class="tz-tip"><span>🔊</span><div><h4>Say it well</h4>Say it slowly, then faster.' +
        (strong ? ' Say the capital letters louder: <b>' + esc(strong) + '</b>.' : '') + '</div></div>';
    }
    return h;
  }

  /* ---------- replies ---------- */
  /* ---------- the AI brain (optional, free on Cloudflare) ---------- */
  function fmtAI(t) {
    var h = esc(t)
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/([\u0600-\u06FF][\u0600-\u06FF\s،؟]*[\u0600-\u06FF]|[\u0600-\u06FF])/g, '<span lang="ar" style="font-family:\'Noto Naskh Arabic\',serif;font-size:1.12em">$1</span>')
      .replace(/\n/g, '<br>');
    return '<small>🧠 AI answer</small><br>' + h;
  }
  function askAI(text) {
    if (!aiOn()) return;
    chain = chain.then(function () {
      return new Promise(function (res) {
        var wait = aiBusyUntil - Date.now();
        var typing = append('bot', '<span class="tz-typing"><span></span><span></span><span></span></span>');
        var ctrl = window.AbortController ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 22000);
        function finish(html) {
          clearTimeout(timer);
          if (typing.parentNode) typing.parentNode.removeChild(typing);
          append('bot', html); save('bot', html);
          aiBusyUntil = Date.now() + 1500;
          res();
        }
        setTimeout(function () {
          var turns = aiTurns.slice(-4).concat([{ role: 'user', content: String(text).slice(0, 500) }]);
          var ctx = { page: cur, phrase: last ? { ar: last.ar, tr: last.tr, en: last.en } : null };
          fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: turns, context: ctx }), signal: ctrl ? ctrl.signal : undefined })
            .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(function (d) {
              if (!d || !d.reply) throw new Error('empty');
              aiTurns.push({ role: 'user', content: String(text).slice(0, 500) }, { role: 'assistant', content: String(d.reply).slice(0, 500) });
              if (aiTurns.length > 8) aiTurns = aiTurns.slice(-8);
              setStatus('on');
              finish(fmtAI(d.reply));
            })
            .catch(function () {
              setStatus('rest');
              finish('My AI brain is resting right now 😴 (the free daily limit may be finished, or the internet is slow). I can still help with <b>quizzes</b>, <b>topics</b> and <b>word meanings</b>!' +
                chips([['🎯 Quiz me', 'Quiz me'], ['📖 Teach me', 'Teach me']]));
            });
        }, Math.max(0, wait));
      });
    });
  }

  var NOAPI = 'I am still loading my phrase book 📚. Please wait a few seconds and ask again. (Make sure <b>search.js</b> is on this page.)';
  function lookup(term, raw) {
    if (!api()) { if (aiOn() && raw) { askAI(raw); return; } bot(NOAPI); return; }
    var res = api().search(term);
    if (!res.length) {
      if (aiOn() && raw) { askAI(raw); return; }
      bot('I could not find “' + esc(term) + '” 🤔. Try one simple English word, like “water”, or the sound, like “shlonak”.' +
        chips([['📖 Teach me', 'Teach me'], ['🎯 Quiz me', 'Quiz me']]));
      return;
    }
    last = res[0];
    var top = res.slice(0, 3);
    bot('Here is what I found for “' + esc(term) + '”:' + top.map(card).join('') +
      (res.length > 3 ? '<small>…and ' + (res.length - 3) + ' more. Use the search box at the top to see all.</small>' : ''));
  }

  function topicWords(q) {
    var stop = { teach: 1, me: 1, the: 1, about: 1, some: 1, a: 1, an: 1, lesson: 1, lessons: 1, on: 1, of: 1, words: 1, phrases: 1, phrase: 1, word: 1,
      for: 1, to: 1, learn: 1, study: 1, please: 1, quiz: 1, test: 1, practice: 1, practise: 1, in: 1, my: 1, i: 1, want: 1, and: 1 };
    return normEn(q).split(' ').filter(function (w) { return w && !stop[w]; });
  }
  function sections() {
    var map = {}, order = [];
    items().forEach(function (it) {
      var k = it.p + '|' + it.s;
      if (!map[k]) { map[k] = { p: it.p, s: it.s, t: it.t, items: [] }; order.push(map[k]); }
      map[k].items.push(it);
    });
    return order;
  }
  function findSection(words) {
    if (!words.length) return null;
    var best = null, bestScore = 0;
    sections().forEach(function (sec) {
      var t = normEn(sec.t), score = 0;
      words.forEach(function (w) { if (t.indexOf(w) > -1 || (w.length > 3 && t.indexOf(w.slice(0, -1)) > -1)) score++; });
      if (score === words.length) score += 1;
      if (score && sec.p === cur) score += 0.5;
      if (score > bestScore) { bestScore = score; best = sec; }
    });
    return bestScore >= words.length ? best : null;
  }
  function sectionChips(level) {
    var list = sections().filter(function (s) { return s.p === level && s.s !== 'letters' && s.items.length >= 3; }).slice(0, 8);
    return chips(list.map(function (s) { return ['📖 ' + s.t, 'Teach me ' + s.t]; }));
  }
  function doTeach(q) {
    if (!api()) { bot(NOAPI); return; }
    var words = topicWords(q);
    var lv = words.length === 1 && /^[abc][12]$/.test(words[0]) ? words[0] : null;
    if (lv) { bot('Here are the topics in <b>' + lv.toUpperCase() + '</b>. Pick one:' + sectionChips(lv)); return; }
    if (!words.length) {
      var level = /^[abc][12]$/.test(cur) ? cur : 'a1';
      bot('What do you want to learn? Pick a topic from <b>' + level.toUpperCase() + '</b>, or tell me one (for example “greetings” or “family”):' + sectionChips(level) +
        chips([['A1', 'Teach me a1'], ['A2', 'Teach me a2'], ['B1', 'Teach me b1'], ['B2', 'Teach me b2']]));
      return;
    }
    var sec = findSection(words);
    if (!sec) { bot('I could not find a lesson called “' + esc(words.join(' ')) + '” 🤔. Try one of these:' + sectionChips(/^[abc][12]$/.test(cur) ? cur : 'a1')); return; }
    teach = { sec: sec, list: sec.items.filter(function (i) { return !/\.\.\./.test(i.ar); }), pos: 0 };
    showTeach();
  }
  function showTeach() {
    var t = teach, batch = t.list.slice(t.pos, t.pos + 5), end = t.pos + batch.length;
    if (!batch.length) { bot('That was the whole topic! 🎉 Want a quiz on it?' + chips([['🎯 Quiz me on this', 'Quiz me on this topic']])); return; }
    last = batch[0];
    var more = end < t.list.length;
    bot('📖 <b>' + esc(t.sec.t) + '</b> (' + t.sec.p.toUpperCase() + ') — words ' + (t.pos + 1) + ' to ' + end + ' of ' + t.list.length +
      batch.map(mini).join('') +
      '<div class="tz-acts">' + (more ? '<button type="button" class="tz-b on" data-a="teachnext">Next 5 ▶</button>' : '') +
      '<button type="button" class="tz-b" data-a="teachquiz">🎯 Quiz me on this</button></div>' +
      '<small>Tip: say each word 3 times out loud.</small>');
    t.pos = end;
  }

  /* quiz */
  function startQuiz(poolItems) {
    if (!api()) { bot(NOAPI); return; }
    var all = items().filter(good), pool = poolItems ? poolItems.filter(good) : null;
    if (!pool || pool.length < 4) {
      var lvl = all.filter(function (i) { return i.p === cur; });
      pool = lvl.length >= 12 ? lvl : all;
    }
    if (pool.length < 4) { bot('I need more words first. Open a lesson page and try again.'); return; }
    var picks = shuffle(pool).slice(0, 5), distract = pool.length >= 8 ? pool : all;
    var qs = picks.map(function (it, n) {
      var type = n % 2, key = type ? 'tr' : 'en', seen = {}, opts = [];
      seen[normEn(it[key])] = 1;
      shuffle(distract).forEach(function (d) {
        var k = normEn(d[key]);
        if (opts.length < 3 && !seen[k] && normAr(d.ar) !== normAr(it.ar)) { seen[k] = 1; opts.push({ it: d, ok: false }); }
      });
      opts.push({ it: it, ok: true });
      return { it: it, type: type, opts: shuffle(opts) };
    });
    quiz = { id: ++qid, qs: qs, i: 0, score: 0, missed: [] };
    bot('Let’s play! 🎯 <b>' + qs.length + ' questions</b>. Tap the right answer.', 250);
    askQ();
  }
  function askQ() {
    var z = quiz, q = z.qs[z.i];
    var h = '<b>Question ' + (z.i + 1) + ' of ' + z.qs.length + '</b><div class="tz-q">';
    if (q.type === 0) h += 'What does this mean?<span class="ar" lang="ar">' + esc(q.it.ar) + '</span><small>' + esc(q.it.tr) + '</small>';
    else h += 'How do you say <b>“' + esc(q.it.en) + '”</b>?';
    h += '</div><div class="tz-opts" data-g="' + z.id + '-' + z.i + '">' + q.opts.map(function (o, k) {
      var label = q.type === 0 ? esc(o.it.en) : '<span class="ar" lang="ar">' + esc(o.it.ar) + '</span>' + esc(o.it.tr);
      return '<button type="button" class="tz-opt" data-a="ans" data-z="' + z.id + '" data-q="' + z.i + '" data-o="' + k + '">' + label + '</button>';
    }).join('') + '</div>';
    bot(h, 300);
  }
  function answer(b) {
    var z = quiz, id = +b.getAttribute('data-z'), qi = +b.getAttribute('data-q'), o = +b.getAttribute('data-o');
    if (!z || z.id !== id || z.i !== qi || z.done === qi) return;
    z.done = qi;
    var q = z.qs[qi], right = q.opts[o].ok, grp = b.parentNode;
    [].forEach.call(grp.querySelectorAll('.tz-opt'), function (x, k) {
      x.disabled = true;
      if (q.opts[k].ok) x.classList.add('ok'); else if (k === o) x.classList.add('bad');
    });
    if (right) z.score++; else z.missed.push(q.it);
    var strong = (q.it.tr.match(/[A-Z]{2,}/) || [''])[0];
    bot((right ? pick(['✅ Correct!', '✅ Yes! Well done!', '✅ Great job!', '✅ Perfect!']) : '❌ Not this time.') +
      ' <b>' + esc(q.it.en) + '</b> = <span class="ar" lang="ar">' + esc(q.it.ar) + '</span> (' + esc(q.it.tr) + ')' +
      (!right && strong ? '<br><small>Say the loud part: <b>' + esc(strong) + '</b></small>' : ''), 250);
    z.i++;
    if (z.i < z.qs.length) askQ(); else finishQuiz();
  }
  function finishQuiz() {
    var z = quiz, n = z.qs.length, s = z.score;
    var stats = jget(STAT_KEY, { quizzes: 0, best: 0, total: 0, correct: 0 });
    stats.quizzes++; stats.total += n; stats.correct += s; stats.best = Math.max(stats.best, s);
    jset(STAT_KEY, stats);
    var msg = s === n ? '🏆 Perfect score! You are amazing!' : s >= n - 1 ? '🌟 Great work!' : s >= Math.ceil(n / 2) ? '👍 Good job! A little more practice and you will be great.' : '💪 Keep going. Every mistake helps you learn.';
    var h = '<b>Your score: ' + s + ' / ' + n + '</b><br>' + msg;
    if (z.missed.length) h += '<br><br>Words to review:' + z.missed.map(mini).join('');
    h += chips([['🔁 Quiz again', 'Quiz me'], ['📖 Teach me', 'Teach me'], ['📈 Progress', 'My progress']]);
    bot(h, 400);
    quiz = null;
  }

  /* ---------- small lessons ---------- */
  var GRAMMAR = [
    [/\bwant|ab-?gha|tab-?gha|ابغى|أبغى/, '<b>Want:</b> I want = <span class="ar" lang="ar">أبغى</span> (ab-GHA). Say it + the thing: <span class="ar" lang="ar">أبغى شاي</span> (ab-GHA SHAAY). To a man: <span class="ar" lang="ar">تبغى</span> (tab-GHA). To a woman: <span class="ar" lang="ar">تبغين</span> (tab-GHEEN). We want: <span class="ar" lang="ar">نبغى</span>.'],
    [/\bhave|indi|'indi|عندي/, '<b>Have:</b> Arabic says “at me”. I have = <span class="ar" lang="ar">عندي</span> (\'IN-di). You have = <span class="ar" lang="ar">عندك</span> (\'IN-dak). I don’t have = <span class="ar" lang="ar">ما عندي</span>.'],
    [/question|where|what|who|why|when|how much/, '<b>Question words:</b> <span class="ar" lang="ar">وش</span> what · <span class="ar" lang="ar">وين</span> where · <span class="ar" lang="ar">مين</span> who · <span class="ar" lang="ar">ليش</span> why · <span class="ar" lang="ar">متى</span> when · <span class="ar" lang="ar">كم</span> how much/many · <span class="ar" lang="ar">بكم</span> for how much. Put the question word <b>first</b>.'],
    [/negative|not\b|don.?t|isn.?t|no\b/, '<b>Saying “not”:</b> put <span class="ar" lang="ar">ما</span> before a word: <span class="ar" lang="ar">ما أقدر</span> (I can’t), <span class="ar" lang="ar">ما عندي</span> (I don’t have). Also <span class="ar" lang="ar">مب</span> (mub) before a noun: <span class="ar" lang="ar">مب مشكلة</span> = no problem.'],
    [/\bthe\b|article|\bal\b|ال\b/, '<b>“The” = <span class="ar" lang="ar">ال</span>.</b> Before sun letters (ت ث د ذ ر ز س ش ص ض ط ظ ل ن) the “l” is not said: <span class="ar" lang="ar">السوق</span> = is-SOOG. Say what you hear in the sounds line.'],
    [/\bmy\b|mine|your\b|his\b|her\b|possess|ending|maali/, '<b>My, your, his:</b> add a small ending. -i = my (<span class="ar" lang="ar">كتابي</span>) · -ak = your, to a man (<span class="ar" lang="ar">كتابك</span>) · -ich = your, to a woman · -u = his · -ha = her · -na = our · -hum = their. In the Gulf people also say <span class="ar" lang="ar">مالي</span> (maali) after the word: <span class="ar" lang="ar">الجوال مالي</span>.'],
    [/woman|female|gender|feminine|masculine|\bman\b/, '<b>Men and women:</b> some words change. <span class="ar" lang="ar">شلونك</span> (shlo-NAK) to a man, <span class="ar" lang="ar">شلونج</span> / shlonich to a woman. <span class="ar" lang="ar">تبغى</span> / <span class="ar" lang="ar">تبغين</span>. <span class="ar" lang="ar">آسف</span> / <span class="ar" lang="ar">آسفة</span> (sorry). Learn both forms.'],
    [/past|yesterday|\bdid\b|\bwent\b|tense/, '<b>Past:</b> for “I”, end the verb with <b>-t</b>: <span class="ar" lang="ar">رحت</span> (RIH-t) I went · <span class="ar" lang="ar">شفت</span> I saw · <span class="ar" lang="ar">خلصت</span> I finished. For “we”: <b>-na</b> (<span class="ar" lang="ar">أكلنا</span>). Add <span class="ar" lang="ar">ما</span> to say not: <span class="ar" lang="ar">ما لحقت</span>.'],
    [/future|\bwill\b|\bba-?\b|tomorrow/, '<b>Future:</b> put <b>ba-</b> before the verb: <span class="ar" lang="ar">بعطيك</span> (ba-\'TEE-k) I will give you · <span class="ar" lang="ar">بكلمك</span> (ba-ka-LLIM-ak) I will call you.']
  ];
  var TIPS = [
    'Five minutes every day is better than one hour once a week.',
    'Say phrases <b>out loud</b>. Reading in your head is not enough for speaking.',
    'Learn whole phrases, not single words. “ab-GHA SHAAY” is easier to use than “tea”.',
    'Review a phrase tomorrow, then in 3 days, then in 1 week. This is the best way to keep it.',
    'Copy the melody. Arabic has a rhythm, so listen first and copy the tune.',
    'Do not fear mistakes. People in Saudi Arabia love it when you try their Arabic.',
    'Talk to yourself in Arabic: say what you see, want and do today.',
    'Use the <b>Test me</b> idea: cover the English, say the Arabic, then check.'
  ];

  function progress() {
    var k = Object.keys(jget(KNOWN_KEY, {})).length, s = jget(STAT_KEY, { quizzes: 0, best: 0, total: 0, correct: 0 });
    var acc = s.total ? Math.round(100 * s.correct / s.total) : 0;
    bot('📈 <b>Your progress</b><ul><li>Words you know: <b>' + k + '</b></li><li>Quizzes done: <b>' + s.quizzes + '</b></li><li>Best score: <b>' + s.best + ' / 5</b></li>' +
      (s.total ? '<li>Correct answers: <b>' + acc + '%</b></li>' : '') + '</ul>' +
      (k === 0 && !s.quizzes ? 'Let’s start! Try a quiz or tap “I know it” on words you learned.' : 'Keep going, you are doing well! 🌟') +
      chips([['🎯 Quiz me', 'Quiz me'], ['📖 Teach me', 'Teach me']]));
  }
  function pod() {
    var el = document.querySelector('.ss-pod'), a = el && el.querySelector('.ar');
    if (!a || !api()) { bot('The phrase of the day is still loading ⏳. Try again in a moment.'); return; }
    var key = normAr(txt(a)), it = items().filter(function (i) { return normAr(i.ar) === key; })[0];
    if (!it) { bot('I could not find today’s phrase. Look at the gold box at the top of the page.'); return; }
    last = it;
    bot('⭐ <b>Phrase of the day</b>' + card(it) + 'Try to use it once today!' + chips([['💡 Tips', 'Tips']]));
  }
  function pronunciation() {
    bot('🗣 <b>Hard sounds, made easy</b><ul>' +
      '<li><span class="ar" lang="ar">ع</span> (\'ayn): squeeze your throat and say “ah” from deep inside.</li>' +
      '<li><span class="ar" lang="ar">ح</span>: breathe out hard, like you are fogging a window.</li>' +
      '<li><span class="ar" lang="ar">خ</span> (kh): like “ch” in the Scottish word “loch”.</li>' +
      '<li><span class="ar" lang="ar">غ</span> (gh): a soft gargle, like a French “r”.</li>' +
      '<li><span class="ar" lang="ar">ق</span>: say a hard “g” in Najdi.</li>' +
      '<li><span class="ar" lang="ar">ث</span> = “th” in “think”, <span class="ar" lang="ar">ذ</span> = “th” in “this”.</li>' +
      '<li>Heavy letters <span class="ar" lang="ar">ص ض ط ظ</span>: round your mouth and say them deeper.</li></ul>' +
      'In the sounds line, <b>CAPITAL letters</b> are the strong part. Say them louder.' +
      chips([['🎯 Quiz me', 'Quiz me']]));
  }

  function INTROF() { return 'Hi! I am <b>Tahsu</b>, your learning buddy. I can:<ul>' +
    '<li>explain any word (“what does water mean?”)</li><li>teach you topics (“teach me greetings”)</li>' +
    '<li>quiz you 🎯 and track your progress</li><li>give tips for any phrase: tap a phrase on the page, then ask for tips</li>' +
    (aiOn() ? '<li>answer any question about Saudi Arabic with AI 🧠</li>' : '') + '</ul>What shall we do?' +
    chips([['🎯 Quiz me', 'Quiz me'], ['📖 Teach me', 'Teach me'], ['⭐ Phrase of the day', 'Phrase of the day']]); }

  function reply(raw) {
    var q = raw.toLowerCase().trim();
    if (!q) return;
    if (/[\u0600-\u06FF]/.test(raw) && !/[a-z]/.test(q)) { lookup(raw, raw); return; }
    if (/^(hi|hello|hey|hala|salam|salaam|assalam|good (morning|evening|afternoon))\b/.test(q)) { bot(pick(['Hello! 👋', 'Hi there! 😊', 'Hey! Ready to learn?']) + ' What would you like to do?' + chips([['🎯 Quiz me', 'Quiz me'], ['📖 Teach me', 'Teach me'], ['💡 Tips', 'Tips']])); return; }
    if (/thank|shukran|thanks|thx/.test(q)) { bot(pick(['You are welcome! 😊 Keep practising.', 'Happy to help! 💚', 'Anytime! You are doing great.'])); return; }
    if (/^(ask ai|ai|ask anything)$/.test(q)) { bot(aiOn() ? '🧠 Ask me anything about Saudi Arabic. For example: “Why do Saudis say <i>inshallah</i> so much?” or “How do I say sorry politely?”' : 'The AI brain is not turned on yet. I can still help with words, topics and quizzes!'); return; }
    if (/who are you|your name|what are you|are you (an )?ai|are you (a )?(bot|robot)/.test(q)) { bot('I am <b>Tahsu</b> 🤖, a small learning assistant that lives on this site. I work right in your browser and I know all the phrases in the A1 to C2 lessons.'); return; }
    if (/^(help|menu|options)\b|what can you do|how do you work/.test(q)) { bot(INTROF()); return; }
    if (/pronunc|pronounce|hard (sound|letter)|accent|\bsounds?\b/.test(q) && !/what does|meaning/.test(q)) { pronunciation(); return; }
    if (/phrase of the day|word of the day|daily phrase|today.?s phrase/.test(q)) { pod(); return; }
    if (/progress|how many (words )?(do i|have i)|my score|stats|know so far/.test(q)) { progress(); return; }
    if (/quiz|test me|exam|practi[cs]e/.test(q)) {
      if (/this topic|on this|these/.test(q) && teach) { startQuiz(teach.list); return; }
      var qw = topicWords(q), sec = qw.length && api() ? findSection(qw) : null;
      startQuiz(sec ? sec.items : null); return;
    }
    if (/\b(teach|lesson|lessons|study)\b|^learn\b|\blearn (about|some|the)\b/.test(q) && !/how (can|do|to) (i )?learn/.test(q)) { doTeach(q); return; }
    if (/grammar|pattern|\brule|explain|how (do|to|can) (i |you )?(use|form|make|ask|say .* (to|for) (a )?(man|woman))|difference|ending/.test(q)) {
      for (var g = 0; g < GRAMMAR.length; g++) if (GRAMMAR[g][0].test(q)) { bot('🧩 ' + GRAMMAR[g][1] + chips([['🎯 Quiz me', 'Quiz me']])); return; }
    }
    if (/\btips?\b|advice|help me (to )?(remember|learn)|how (can|do) i (learn|remember|memori[sz]e)|memori[sz]e|remember|study (better|faster)/.test(q)) {
      if (last && /\b(this|it|that|phrase|word)\b|^tips?$/.test(q) || (last && /^tips?\b/.test(q))) { bot(tipsFor(last) + card(last)); return; }
      if (/^tips?$/.test(q)) { bot('👆 <b>Tap any Arabic phrase</b> on the page, then ask me for “tips”. Here is a general tip for now: ' + pick(TIPS)); return; }
      bot('🧠 <b>How to learn faster</b><ul>' + shuffle(TIPS).slice(0, 3).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' + chips([['More tips', 'How to remember words'], ['🎯 Quiz me', 'Quiz me']])); return;
    }
    if (/^(this|it|that)\b/.test(q) && last) { bot('This is what you tapped:' + card(last) + chips([['💡 Tips', 'Tips']])); return; }
    var term = q.replace(/^(please\s+)?(what does|what is|what's|whats|what do you call|meaning of|the meaning of|translate|how (do|can) (i|you) say|how to say|how do you say|say|arabic for|in arabic)\s+/, '')
      .replace(/\s+(mean|means|in arabic|in saudi arabic|in saudi)\??$/, '').replace(/^["“']|["”'?]+$/g, '').trim();
    if (term) { lookup(term, raw); return; }
    if (aiOn()) { askAI(raw); return; }
    bot('Hmm 🤔 I did not understand. You can ask me things like:<ul><li>“what does water mean?”</li><li>“teach me greetings”</li><li>“quiz me”</li></ul>');
  }

  function say(text) { me(text); reply(text); }

  /* ---------- events ---------- */
  function openPanel() {
    checkAI();
    panel.hidden = false; btn.classList.remove('new'); btn.setAttribute('aria-expanded', 'true');
    sessionStorage.setItem(OPEN_KEY, '1');
    if (!hist.length) { bot(INTROF(), 200); }
    if (pending) { var p = pending; pending = null; showTapped(p); }
    scroll();
  }
  function closePanel() { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); sessionStorage.removeItem(OPEN_KEY); }
  function showTapped(it) {
    bot('You tapped this phrase 👇' + card(it) + chips([['💡 Tips for this', 'Tips'], ['🎯 Quiz me', 'Quiz me']]), 200);
  }
  btn.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden && !document.documentElement.classList.contains('ss-on')) closePanel();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim(); if (!v) return;
    input.value = ''; say(v);
  });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-a]') : null;
    if (!b || b.closest('.tz-old') && b.getAttribute('data-a') !== 'go') return;
    var a = b.getAttribute('data-a'), it = reg[+b.getAttribute('data-r')];
    if (a === 'close') closePanel();
    else if (a === 'clear') { hist = []; jset(HIST_KEY, [], sessionStorage); msgs.innerHTML = ''; quiz = null; teach = null; bot(INTROF(), 150); }
    else if (a === 'say') say(b.getAttribute('data-s'));
    else if (a === 'hear' && it) hear(it);
    else if (a === 'know' && it) toggleKnown(it);
    else if (a === 'tips' && it) { last = it; bot(tipsFor(it)); }
    else if (a === 'go' && it) jset(HL_KEY, { p: it.p, s: it.s, ar: it.ar }, sessionStorage);
    else if (a === 'ans') answer(b);
    else if (a === 'ai' && it) { last = it; me('Explain: ' + it.en); askAI('Explain this Saudi Arabic phrase in simple English and give 2 short example sentences: ' + it.ar + ' (' + it.tr + ') = ' + it.en); }
    else if (a === 'teachnext' && teach) { b.disabled = true; showTeach(); }
    else if (a === 'teachquiz' && teach) { say('Quiz me on this topic'); }
  });

  /* tapping a phrase on the page */
  document.addEventListener('click', function (e) {
    if (panel.contains(e.target) || btn.contains(e.target) || !e.isTrusted) return;
    var el = e.target.closest ? e.target.closest('.row,.msg,.num') : null;
    if (!el) return;
    var arEl = el.querySelector('.ar'); if (!arEl) return;
    var isNum = el.classList.contains('num'), sec = el.closest('section');
    var it = { ar: txt(arEl), tr: txt(el.querySelector('.tr')), en: isNum ? txt(el.querySelector('.d')) : txt(el.querySelector('.en')),
      s: sec ? sec.id : '', t: sec ? txt(sec.querySelector('h2')).replace(/^\d+\.\s*/, '') : '', p: cur, n: isNum ? 1 : 0 };
    if (!it.ar) return;
    last = it;
    if (panel.hidden) { pending = it; btn.classList.add('new'); } else showTapped(it);
  }, true);

  /* ---------- restore chat from earlier pages ---------- */
  hist = jget(HIST_KEY, [], sessionStorage) || [];
  hist.forEach(function (m) { append(m.c, m.h, true); });
  if (sessionStorage.getItem(OPEN_KEY)) { panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); if (!hist.length) bot(INTROF(), 200); scroll(); }
})();

  function reply(raw) {
    var q = raw.toLowerCase().trim();
    if (!q) return;
    if (/who (has )?(made|created|built|designed|developed|programmed|make|create) (you|u|her|tahsu|this (bot|assistant))|(your|tahsu.?s) (creator|maker|developer|designer)|abdul ?karim|tahsin|abdulthedesigner|من (صنعك|برمجك|صممك)|مين (سواك|صنعك|برمجك|صممك)/.test(q)) {
      bot('I was created by <b>Md. Abdul Karim Tahsin</b> (@abdulthedesigner6) 💚');
      return;
    }
    if (/[\u0600-\u06FF]/.test(raw) && !/[a-z]/.test(q)) { lookup(raw, raw); return; }
    if (/^(hi|hello|hey|hala|salam|salaam|assalam|good (morning|evening|afternoon))\b/.test(q)) { bot(pick(['Hello! 👋', 'Hi there! 😊', 'Hey! Ready to learn?']) + ' What would you like to do?' + chips([['🎯 Quiz me', 'Quiz me'], ['📖 Teach me', 'Teach me'], ['💡 Tips', 'Tips']])); return; }
    if (/thank|shukran|thanks|thx/.test(q)) { bot(pick(['You are welcome! 😊 Keep practising.', 'Happy to help! 💚', 'Anytime! You are doing great.'])); return; }
    if (/^(ask ai|ai|ask anything)$/.test(q)) { bot(aiOn() ? '🧠 Ask me anything about Saudi Arabic. For example: “Why do Saudis say <i>inshallah</i> so much?” or “How do I say sorry politely?”' : 'The AI brain is not turned on yet. I can still help with words, topics and quizzes!'); return; }
    if (/who are you|your name|what are you|are you (an )?ai|are you (a )?(bot|robot)/.test(q)) { bot('I am <b>Tahsu</b> 🤖, a small learning assistant that lives on this site. I work right in your browser and I know all the phrases in the A1 to C2 lessons.'); return; }
    if (/^(help|menu|options)\b|what can you do|how do you work/.test(q)) { bot(INTROF()); return; }
    if (/pronunc|pronounce|hard (sound|letter)|accent|\bsounds?\b/.test(q) && !/what does|meaning/.test(q)) { pronunciation(); return; }
    if (/phrase of the day|word of the day|daily phrase|today.?s phrase/.test(q)) { pod(); return; }
    if (/progress|how many (words )?(do i|have i)|my score|stats|know so far/.test(q)) { progress(); return; }
    if (/quiz|test me|exam|practi[cs]e/.test(q)) {
      if (/this topic|on this|these/.test(q) && teach) { startQuiz(teach.list); return; }
      var qw = topicWords(q), sec = qw.length && api() ? findSection(qw) : null;
      startQuiz(sec ? sec.items : null); return;
    }
    if (/\b(teach|lesson|lessons|study)\b|^learn\b|\blearn (about|some|the)\b/.test(q) && !/how (can|do|to) (i )?learn/.test(q)) { doTeach(q); return; }
    if (/grammar|pattern|\brule|explain|how (do|to|can) (i |you )?(use|form|make|ask|say .* (to|for) (a )?(man|woman))|difference|ending/.test(q)) {
      for (var g = 0; g < GRAMMAR.length; g++) if (GRAMMAR[g][0].test(q)) { bot('🧩 ' + GRAMMAR[g][1] + chips([['🎯 Quiz me', 'Quiz me']])); return; }
    }
    if (/\btips?\b|advice|help me (to )?(remember|learn)|how (can|do) i (learn|remember|memori[sz]e)|memori[sz]e|remember|study (better|faster)/.test(q)) {
      if (last && /\b(this|it|that|phrase|word)\b|^tips?$/.test(q) || (last && /^tips?\b/.test(q))) { bot(tipsFor(last) + card(last)); return; }
      if (/^tips?$/.test(q)) { bot('👆 <b>Tap any Arabic phrase</b> on the page, then ask me for “tips”. Here is a general tip for now: ' + pick(TIPS)); return; }
      bot('🧠 <b>How to learn faster</b><ul>' + shuffle(TIPS).slice(0, 3).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' + chips([['More tips', 'How to remember words'], ['🎯 Quiz me', 'Quiz me']])); return;
    }
    if (/^(this|it|that)\b/.test(q) && last) { bot('This is what you tapped:' + card(last) + chips([['💡 Tips', 'Tips']])); return; }
    var term = q.replace(/^(please\s+)?(what does|what is|what's|whats|what do you call|meaning of|the meaning of|translate|how (do|can) (i|you) say|how to say|how do you say|say|arabic for|in arabic)\s+/, '')
      .replace(/\s+(mean|means|in arabic|in saudi arabic|in saudi)\??$/, '').replace(/^["“']|["”'?]+$/g, '').trim();
    if (term) { lookup(term, raw); return; }
    if (aiOn()) { askAI(raw); return; }
    bot('Hmm 🤔 I did not understand. You can ask me things like:<ul><li>“what does water mean?”</li><li>“teach me greetings”</li><li>“quiz me”</li></ul>');
  }

  