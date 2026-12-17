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
  function setStatus(k, why) {
    var el = document.querySelector('.tz-st');
    if (!el) return;
    el.textContent = STATUS[k] || STATUS.off;
    if (why) { var w = document.createElement('small'); w.style.cssText = 'display:block;font-weight:400;opacity:.95'; w.textContent = why; el.appendChild(w); }
  }
  function checkAI() {
    if (!aiOn()) { setStatus('off', 'Reason: the AI address is not set on this page (add window.TAHSU_AI_URL before tahsu.js).'); return; }
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    fetch(AI_URL, { method: 'GET', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        if (r.status === 404) throw new Error('404');
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json().catch(function () { throw new Error('notjson'); });
      })
      .then(function (d) {
        if (d && d.ai) setStatus('on');
        else setStatus('off', 'Reason: the server is there, but the AI binding is missing. Add "ai": { "binding": "AI" } to wrangler.jsonc and deploy.');
      })
      .catch(function (e) {
        var m = String(e && e.message);
        setStatus('off', m === '404' || m === 'notjson'
          ? 'Reason: ' + AI_URL + ' was not found. Deploy the new worker.js (npx wrangler deploy).'
          : /^http/.test(m) ? 'Reason: the server answered with an error (' + m + ').'
          : 'Reason: cannot reach ' + AI_URL + ' (network or wrong address).');
      })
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
    '.tz-old .tz-rd{pointer-events:auto;opacity:.6}' +
    '.tz-rd{float:right;margin:0 0 0 .3rem;border:0;background:transparent;color:inherit;cursor:pointer;font-size:.85rem;opacity:.55;padding:0}' +
    '.tz-rd:hover{opacity:1}' +
    '.tz-mic,.tz-lang{flex:0 0 auto;font:inherit;cursor:pointer}' +
    '.tz-mic{border:0;border-radius:999px;width:42px;font-size:1.1rem;background:rgba(11,107,79,.15);color:inherit}' +
    '.tz-mic.rec{background:#c82828;color:#fff;animation:tzr 1s infinite}' +
    '.tz-lang{border:1.5px solid var(--green,#0b6b4f);border-radius:999px;padding:0 .55rem;font-size:.72rem;font-weight:800;background:transparent;color:inherit}' +
    '@keyframes tzr{50%{box-shadow:0 0 0 7px rgba(200,40,40,.22)}}' +
    '.tz-panel.speaking .tz-head .tz-img,.tz-btn.speaking .tz-img{animation:tzf .45s ease-in-out infinite}' +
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
    /* ---- frosted glass + focus mode ---- */
    '.tz-bd{position:fixed;inset:0;z-index:790;background:rgba(10,12,20,.28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;pointer-events:none;transition:opacity .25s ease}' +
    '.tz-bd.on{opacity:1;pointer-events:auto}' +
    '.tz-panel{background:color-mix(in srgb,Canvas 55%,transparent);-webkit-backdrop-filter:blur(22px) saturate(170%);backdrop-filter:blur(22px) saturate(170%);border:1px solid rgba(255,255,255,.4);box-shadow:0 20px 50px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.5);animation:tzin .22s ease-out}' +
    '@keyframes tzin{from{opacity:0;transform:translateY(10px) scale(.97)}}' +
    '@media (prefers-reduced-motion:reduce){.tz-panel{animation:none}.tz-bd{transition:none}}' +
    '.tz-head{background:color-mix(in srgb,var(--green,#0b6b4f) 78%,transparent)}' +
    '.tz-m.bot .tz-bub{background:color-mix(in srgb,Canvas 55%,transparent);border:1px solid rgba(255,255,255,.25)}' +
    '.tz-card{background:color-mix(in srgb,Canvas 50%,transparent);border-color:rgba(255,255,255,.3)}' +
    '.tz-in{background:color-mix(in srgb,Canvas 60%,transparent)}' +
    '.tz-btn[aria-expanded="true"] .tz-img{filter:drop-shadow(0 0 14px rgba(155,114,203,.85))}' +
    '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.tz-panel{background:Canvas}.tz-bd{background:rgba(10,12,20,.6)}}' +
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
    '<button type="button" class="tz-hb" data-a="voice" title="Voice on/off" aria-label="Voice on or off">🔊</button>' +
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
    '<form class="tz-form"><input class="tz-in" type="text" placeholder="Ask Tahsu… e.g. what does water mean?" autocomplete="off" spellcheck="false" aria-label="Message Tahsu"><button type="button" class="tz-lang" data-a="lang" title="Language you speak: English or Arabic">EN</button><button type="button" class="tz-mic" data-a="mic" title="Talk to Tahsu" aria-label="Talk to Tahsu">🎤</button><button class="tz-send" type="submit">Send</button></form>';
  var defs = document.createElement('div');
  defs.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="tzg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4285f4"/><stop offset=".55" stop-color="#9b72cb"/><stop offset="1" stop-color="#d96570"/></linearGradient></defs></svg>';
  document.body.appendChild(defs.firstChild);
  var bd = document.createElement('div'); bd.className = 'tz-bd'; bd.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bd); document.body.appendChild(btn); document.body.appendChild(panel);
  bd.addEventListener('click', function () { closePanel(); });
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
    if (from === 'bot' && TTS && html.indexOf('tz-typing') < 0) {
      var rb = document.createElement('button');
      rb.type = 'button'; rb.className = 'tz-rd'; rb.setAttribute('data-a', 'read'); rb.title = 'Read aloud'; rb.setAttribute('aria-label', 'Read this aloud'); rb.textContent = '🔊';
      var bub = d.querySelector('.tz-bub'); bub.insertBefore(rb, bub.firstChild);
    }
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
          var m = append('bot', html); save('bot', html); autoSpeak(m.querySelector('.tz-bub')); res();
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
      (SR ? '<button type="button" class="tz-b" data-a="sayit" data-r="' + r + '">🎤 Say it</button>' : '') +
      (aiOn() ? '<button type="button" class="tz-b" data-a="ai" data-r="' + r + '">🧠 Ask AI</button>' : '') +
      (it.p && it.s ? '<a class="tz-b" data-a="go" data-r="' + r + '" href="' + it.p + '.html#' + esc(it.s) + '">Open</a>' : '') +
      '</div></div>';
  }
  function mini(it) {
    var r = reg.push(it) - 1;
    return '<div class="tz-card"><span class="ar" lang="ar">' + esc(it.ar) + '</span>' +
      (it.tr ? '<span class="tr">' + esc(it.tr) + '</span>' : '') + '<span class="en">' + esc(it.en) + '</span>' +
      '<div class="tz-acts"><button type="button" class="tz-b" data-a="hear" data-r="' + r + '">🔊 Hear</button>' +
      '<button type="button" class="tz-b" data-a="tips" data-r="' + r + '">💡 Tips</button>' +
      (SR ? '<button type="button" class="tz-b" data-a="sayit" data-r="' + r + '">🎤 Say it</button>' : '') + '</div></div>';
  }

  /* if the picture cannot load, show the robot emoji instead */
  function imgFail(e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('tz-img')) t.replaceWith(document.createTextNode('🤖'));
  }
  btn.addEventListener('error', imgFail, true);
  panel.addEventListener('error', imgFail, true);

  /* ---------- Tahsu's voice: she speaks and she listens ---------- */
  var TTS = ('speechSynthesis' in window) && ('SpeechSynthesisUtterance' in window);
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var VOICE_KEY = 'ss_tahsu_voice';
  var voiceOn = TTS, interacted = false, spQueue = [], spBusy = false, spToken = 0, voices = [];
  var micLang = 'en-US', rec = null, listening = false;
  var PLACEHOLDER = input.placeholder;
  try { if (localStorage.getItem(VOICE_KEY) === '0') voiceOn = false; } catch (e) {}

  function loadVoices() { try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }
  if (TTS) { loadVoices(); try { window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {} }
  var FEMALE = /female|woman|zira|aria|jenny|samantha|karen|moira|tessa|sonia|libby|hazel|susan|victoria|serena|zariyah|hoda|laila|salma|noura|amira|google us english/i;
  function pickVoice(prefix) {
    var list = voices.filter(function (v) { return String(v.lang || '').replace('_', '-').toLowerCase().indexOf(prefix) === 0; });
    if (!list.length) return null;
    for (var i = 0; i < list.length; i++) if (FEMALE.test(list[i].name)) return list[i];
    return list[0];
  }
  function arOk() { loadVoices(); return !voices.length || !!pickVoice('ar'); }

  /* turn a chat bubble into things to say: Arabic parts and English parts, without sound-spellings and emoji */
  function speakParts(el, limit) {
    var c = el.cloneNode(true);
    [].forEach.call(c.querySelectorAll('.tr,.sec,.tz-acts,.tz-opts,button,small,.tz-rd,.tz-typing,h4'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    var t = (c.textContent || '').replace(/\s+/g, ' ');
    t = t.replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{2BFF}\uFE0F\u200D]/gu, ' ')
      .replace(/\(([A-Za-z'’\- ]+)\)/g, function (m, x) { return /[A-Z]{2,}/.test(x) ? ' ' : m; })              // (in sha-LLAH) -> removed
      .replace(/[A-Za-z'’]+(?:-[A-Za-z'’]+)+/g, function (m) { return /[A-Z]{2,}/.test(m) ? ' ' : m; })          // shlo-NAK -> removed
      .replace(/\b[A-Za-z'’]*[A-Z]{3,}[A-Za-z'’]*\b/g, ' ')                                                      // SHAAY -> removed
      .replace(/[()]/g, ' , ').replace(/\*+/g, '').replace(/[—–|·]/g, ', ').replace(/=/g, ' means ')
      .replace(/(\s*,\s*){2,}/g, ', ').replace(/\s+,/g, ',').replace(/:\s*,/g, ':').replace(/^[\s,]+|[\s,]+$/g, '').replace(/\s+/g, ' ').trim();
    if (limit && t.length > limit) {
      var cut = t.slice(0, limit), k = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
      t = k > 60 ? cut.slice(0, k + 1) : cut;
    }
    var parts = [];
    t.split(/([\u0600-\u06FF][\u0600-\u06FF\s،؟!.]*)/).forEach(function (chunk) {
      chunk = chunk.trim();
      if (!/[A-Za-z0-9\u0600-\u06FF]/.test(chunk)) return;
      if (/[\u0600-\u06FF]/.test(chunk)) { parts.push({ t: chunk, ar: true }); return; }
      (chunk.match(/[^.!?;:]+[.!?;:]*/g) || [chunk]).forEach(function (x) { x = x.trim(); if (/[A-Za-z0-9]/.test(x)) parts.push({ t: x, ar: false }); });
    });
    return parts;
  }
  function setSpeaking(on) { panel.classList.toggle('speaking', on); btn.classList.toggle('speaking', on); }
  function stopTalk() {
    spToken++; spQueue = []; spBusy = false; setSpeaking(false);
    if (TTS) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }
  function pump() {
    if (!TTS || spBusy || !spQueue.length) return;
    var p = spQueue.shift();
    if (p.ar && !arOk()) { pump(); return; }
    var u = new SpeechSynthesisUtterance(p.t), v = pickVoice(p.ar ? 'ar' : 'en');
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = p.ar ? 'ar-SA' : 'en-US';
    u.rate = p.ar ? 0.85 : 0.95; u.pitch = 1.05;
    var token = ++spToken; spBusy = true; setSpeaking(true);
    function next() { if (token !== spToken || !spBusy) return; spBusy = false; if (!spQueue.length) setSpeaking(false); pump(); }
    u.onend = next; u.onerror = next;
    setTimeout(next, Math.max(7000, p.t.length * 160));   // safety: some browsers forget to say "finished"
    try { window.speechSynthesis.speak(u); } catch (e) { next(); }
  }
  function enqueue(parts) { if (!TTS) return; parts.forEach(function (p) { spQueue.push(p); }); pump(); }
  function autoSpeak(bub) { if (voiceOn && interacted && !listening && bub && !panel.hidden) enqueue(speakParts(bub, 320)); }
  function setVoice(on, quiet) {
    voiceOn = !!on && TTS;
    try { localStorage.setItem(VOICE_KEY, voiceOn ? '1' : '0'); } catch (e) {}
    var b = panel.querySelector('[data-a="voice"]');
    if (b) { b.textContent = voiceOn ? '🔊' : '🔇'; b.title = voiceOn ? 'Voice is ON (tap to mute)' : 'Voice is OFF (tap to turn on)'; }
    if (!voiceOn && !quiet) stopTalk();
    else if (voiceOn && !quiet) { try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis.speak(u); } catch (e) {} }
  }

  /* listening to the learner */
  function setMic(on) {
    listening = on;
    var b = panel.querySelector('.tz-mic');
    if (b) { b.classList.toggle('rec', on); b.textContent = on ? '⏹' : '🎤'; b.title = on ? 'Tap to stop' : 'Talk to Tahsu'; }
  }
  function listen(lang, h) {
    if (!SR) { bot('Your browser cannot listen to your voice. Please try Chrome, Edge or Safari.'); return; }
    stopTalk();
    if (rec) { try { rec.abort(); } catch (e) {} }
    var r = new SR(), got = false;
    rec = r; r.lang = lang; r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
    setMic(true);
    r.onresult = function (e) {
      var text = '', alts = [], fin = false;
      for (var i = e.resultIndex; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
        if (e.results[i].isFinal) { fin = true; for (var k = 0; k < e.results[i].length; k++) alts.push(e.results[i][k].transcript); }
      }
      if (fin) { if (!got) { got = true; h.final(text.trim(), alts); } } else if (h.interim) h.interim(text);
    };
    r.onerror = function (e) {
      setMic(false);
      var c = e && e.error;
      if (c === 'aborted') return;
      if (c === 'not-allowed' || c === 'service-not-allowed') bot('I need permission to use your microphone 🎤. Tap the lock icon next to the website address, allow the microphone, and try again.');
      else if (c === 'no-speech') bot('I did not hear anything 🙉. Tap 🎤 and try again.');
      else if (c === 'audio-capture') bot('I cannot find a microphone on this device.');
      else if (c === 'network') bot('Voice listening needs an internet connection. Please check it and try again.');
      else bot('Sorry, I could not listen this time. Please try again.');
    };
    r.onend = function () { setMic(false); if (rec === r) rec = null; };
    try { r.start(); } catch (e) { setMic(false); }
  }
  function micToggle() {
    if (listening && rec) { try { rec.stop(); } catch (e) {} return; }
    listen(micLang, { interim: function (t) { input.value = t; }, final: function (t) { input.value = ''; if (t) say(t); } });
  }
  function langToggle(b) {
    micLang = micLang === 'en-US' ? 'ar-SA' : 'en-US';
    b.textContent = micLang === 'en-US' ? 'EN' : 'AR';
    input.placeholder = micLang === 'en-US' ? PLACEHOLDER : 'Tap 🎤 and speak Arabic…';
  }
  function sim(a, b) {
    a = normAr(a).replace(/\s/g, ''); b = normAr(b).replace(/\s/g, '');
    if (!a || !b) return 0;
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
    return 1 - d[m][n] / Math.max(m, n);
  }
  /* pronunciation practice: the learner says the phrase, Tahsu compares what she heard */
  function practice(it) {
    bot('🎤 Your turn! Say this now: <span class="ar" lang="ar" style="font-family:\'Noto Naskh Arabic\',serif;font-size:1.3rem">' + esc(it.ar) + '</span>' +
      (it.tr ? '<br><small>' + esc(it.tr) + '</small>' : ''), 150);
    listen('ar-SA', { final: function (text, alts) {
      var best = 0, heard = text;
      (alts.length ? alts : [text]).forEach(function (a) { var sc = sim(a, it.ar); if (sc > best) { best = sc; heard = a; } });
      var r = reg.push(it) - 1;
      var acts = '<div class="tz-acts"><button type="button" class="tz-b" data-a="hear" data-r="' + r + '">🔊 Hear it</button><button type="button" class="tz-b" data-a="sayit" data-r="' + r + '">🎤 Try again</button></div>';
      var msg = best >= 0.85 ? '🌟 <b>Excellent!</b> I heard: ' : best >= 0.6 ? '👍 <b>Close!</b> I heard: ' : '🙂 <b>Let’s try again.</b> I heard: ';
      bot(msg + '<span lang="ar">' + esc(heard) + '</span>' +
        (best < 0.85 ? '<br><small>Listen once more, then say it slowly. (Voice checking is not perfect, especially for Gulf pronunciation.)</small>' : '') + acts, 200);
    } });
  }

  /* ---------- hearing and knowing ---------- */
  function hear(it) {
    var els = document.querySelectorAll('.row,.msg,.num'), key = normAr(it.ar);
    for (var i = 0; i < els.length; i++) {
      var a = els[i].querySelector('.ar');
      if (a && normAr(txt(a)) === key) { els[i].click(); return; }     // the site's own audio
    }
    if (!TTS) return;
    stopTalk();
    if (!arOk()) { bot('Your device does not have an Arabic voice. Chrome on Android or Windows usually has one, or you can add an Arabic voice in your phone settings.'); return; }
    enqueue([{ t: it.ar, ar: true }]);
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
          var m = append('bot', html); save('bot', html); autoSpeak(m.querySelector('.tz-bub'));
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
    '<li>quiz you 🎯 and track your progress</li>' + ((TTS || SR) ? '<li>talk with you: tap 🎤 to speak, and I will answer with my voice 🔊</li>' : '') + '<li>give tips for any phrase: tap a phrase on the page, then ask for tips</li>' +
    (aiOn() ? '<li>answer any question about Saudi Arabic with AI 🧠</li>' : '') + '</ul>What shall we do?' +
    chips([['🎯 Quiz me', 'Quiz me'], ['📖 Teach me', 'Teach me'], ['⭐ Phrase of the day', 'Phrase of the day']]); }

  function reply(raw) {
    var q = raw.toLowerCase().trim();
    if (!q) return;
    if (/[\u0600-\u06FF]/.test(raw) && !/[a-z]/.test(q)) { lookup(raw, raw); return; }
    if (/^(hi|hello|hey|hala|salam|salaam|assalam|good (morning|evening|afternoon))\b/.test(q)) { bot(pick(['Hello! 👋', 'Hi there! 😊', 'Hey! Ready to learn?']) + ' What would you like to do?' + chips([['🎯 Quiz me', 'Quiz me'], ['📖 Teach me', 'Teach me'], ['💡 Tips', 'Tips']])); return; }
    if (/who (made|created|built|designed|developed|programmed|invented) you|who is your (creator|maker|developer|owner|father|boss|designer)|your (creator|maker|developer|designer)|who owns you|created you|made you/.test(q)) { bot('I was created by <b>Md. Abdul Karim Tahsin</b> 💚. They built this website, and me, to help people learn spoken Saudi Arabic. I am very proud of my creator!'); return; }
    if (/\b(mute|voice off|stop (talking|speaking)|be quiet|silence)\b/.test(q)) { setVoice(false); bot('Okay, I will stay quiet 🔇. Say “voice on” when you want to hear me again.', 150); return; }
    if (/\b(voice on|unmute|speak to me|talk to me|use (your )?voice)\b/.test(q)) { if (!TTS) { bot('Sorry, this browser cannot speak.'); return; } setVoice(true); bot('Voice is on 🔊. Now I will speak my answers.', 150); return; }
    if (/thank|shukran|thanks|thx/.test(q)) { bot(pick(['You are welcome! 😊 Keep practising.', 'Happy to help! 💚', 'Anytime! You are doing great.'])); return; }
    if (/^(ask ai|ai|ask anything)$/.test(q)) { bot(aiOn() ? '🧠 Ask me anything about Saudi Arabic. For example: “Why do Saudis say <i>inshallah</i> so much?” or “How do I say sorry politely?”' : 'The AI brain is not turned on yet. I can still help with words, topics and quizzes!'); return; }
    if (/who are you|your name|what are you|are you (an )?ai|are you (a )?(bot|robot)/.test(q)) { bot('I am <b>Tahsu</b> 🤖, a small learning assistant that lives on this site, created by Md. Abdul Karim Tahsin. I work right in your browser and I know all the phrases in the A1 to C2 lessons.'); return; }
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

  function say(text) { stopTalk(); me(text); reply(text); }

  /* ---------- events ---------- */
  function openPanel() {
    checkAI();
    panel.hidden = false; btn.classList.remove('new'); btn.setAttribute('aria-expanded', 'true'); bd.classList.add('on');
    sessionStorage.setItem(OPEN_KEY, '1');
    if (!hist.length) { bot(INTROF(), 200); }
    if (pending) { var p = pending; pending = null; showTapped(p); }
    scroll();
  }
  function closePanel() { stopTalk(); panel.hidden = true; bd.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); sessionStorage.removeItem(OPEN_KEY); }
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
    if (!b || b.closest('.tz-old') && b.getAttribute('data-a') !== 'go' && b.getAttribute('data-a') !== 'read') return;
    var a = b.getAttribute('data-a'), it = reg[+b.getAttribute('data-r')];
    if (a === 'close') closePanel();
    else if (a === 'clear') { stopTalk(); hist = []; jset(HIST_KEY, [], sessionStorage); msgs.innerHTML = ''; quiz = null; teach = null; bot(INTROF(), 150); }
    else if (a === 'say') say(b.getAttribute('data-s'));
    else if (a === 'voice') setVoice(!voiceOn);
    else if (a === 'mic') micToggle();
    else if (a === 'lang') langToggle(b);
    else if (a === 'read') { var bub = b.closest('.tz-bub'); stopTalk(); if (bub) enqueue(speakParts(bub, 900)); }
    else if (a === 'sayit' && it) practice(it);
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

  if (!TTS) { var vb = panel.querySelector('[data-a="voice"]'); if (vb) vb.style.display = 'none'; }
  if (!SR) { ['.tz-mic', '.tz-lang'].forEach(function (q) { var x = panel.querySelector(q); if (x) x.style.display = 'none'; }); }
  setVoice(voiceOn, true);
  [btn, panel].forEach(function (x) {
    x.addEventListener('pointerdown', function () { interacted = true; }, true);
    x.addEventListener('keydown', function () { interacted = true; }, true);
  });

  /* ---------- restore chat from earlier pages ---------- */
  hist = jget(HIST_KEY, [], sessionStorage) || [];
  hist.forEach(function (m) { append(m.c, m.h, true); });
  if (sessionStorage.getItem(OPEN_KEY)) { panel.hidden = false; bd.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); if (!hist.length) bot(INTROF(), 200); scroll(); }
})();