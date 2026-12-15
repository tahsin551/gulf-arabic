/* helper.js — "Tips helper": gives learning tips for every word and phrase.
   Add  <script src="helper.js"></script>  after search.js on EVERY page. */
(function () {
  'use strict';
  if (window.self !== window.top) return;
  if (window.__hlLoaded) return;
  window.__hlLoaded = true;

  var KNOWN_KEY = 'ss_known_v1';
  var cur = (document.body && document.body.getAttribute('data-page')) || '';

  /* ---------- styles ---------- */
  var css = '' +
    '.hl-btn{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:800;display:flex;align-items:center;gap:.4rem;font:inherit;font-weight:700;font-size:.95rem;padding:.7rem 1rem;border:0;border-radius:999px;background:var(--green,#0b6b4f);color:#fff;box-shadow:0 8px 22px rgba(0,0,0,.28);cursor:pointer}' +
    '.hl-btn .dot{width:9px;height:9px;border-radius:50%;background:#ffc240;display:none}' +
    '.hl-btn.new .dot{display:inline-block}' +
    '.hl-panel{position:fixed;right:16px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:800;width:min(400px,calc(100vw - 32px));max-height:72vh;overflow:auto;background:Canvas;color:CanvasText;border:1px solid rgba(128,128,128,.4);border-radius:16px;box-shadow:0 18px 44px rgba(0,0,0,.3);padding:.9rem}' +
    '.hl-panel[hidden]{display:none}' +
    '.hl-top{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.6rem}' +
    '.hl-top b{font-size:1rem}' +
    '.hl-x{border:0;background:transparent;color:inherit;font-size:1.3rem;cursor:pointer;line-height:1}' +
    '.hl-ask{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:.5rem .8rem;border:1.5px solid rgba(128,128,128,.45);border-radius:10px;background:Canvas;color:CanvasText;margin-bottom:.6rem}' +
    '.hl-ask:focus{outline:none;border-color:var(--green,#0b6b4f)}' +
    '.hl-card{background:rgba(11,107,79,.1);border-radius:12px;padding:.7rem .8rem;margin-bottom:.7rem}' +
    '.hl-card .ar{font-family:"Noto Naskh Arabic",serif;font-size:1.5rem;line-height:1.6;direction:rtl;text-align:left;display:block}' +
    '.hl-card .tr{display:block;opacity:.8;font-size:.9rem}' +
    '.hl-card .en{display:block;font-weight:700;margin-top:.15rem}' +
    '.hl-card .en.hide{filter:blur(6px);user-select:none}' +
    '.hl-acts{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.6rem}' +
    '.hl-b{font:inherit;font-size:.85rem;font-weight:600;padding:.4rem .7rem;border-radius:999px;border:1.5px solid var(--green,#0b6b4f);background:transparent;color:inherit;cursor:pointer}' +
    '.hl-b.on{background:var(--green,#0b6b4f);color:#fff}' +
    '.hl-tip{display:flex;gap:.6rem;padding:.55rem 0;border-top:1px solid rgba(128,128,128,.25);font-size:.92rem;line-height:1.5}' +
    '.hl-tip>span:first-child{flex:0 0 auto;font-size:1.1rem}' +
    '.hl-tip h4{margin:0 0 .1rem;font-size:.82rem;text-transform:uppercase;letter-spacing:.04em;opacity:.7}' +
    '.hl-words{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.3rem}' +
    '.hl-w{display:flex;flex-direction:column;align-items:center;padding:.3rem .5rem;border:1px solid rgba(128,128,128,.4);border-radius:10px;min-width:3rem}' +
    '.hl-w .ar{font-family:"Noto Naskh Arabic",serif;font-size:1.15rem}' +
    '.hl-w small{font-size:.72rem;opacity:.75}' +
    '.hl-rel{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.3rem}' +
    '.hl-rel button{font:inherit;font-size:.82rem;padding:.3rem .6rem;border-radius:10px;border:1px solid rgba(128,128,128,.45);background:transparent;color:inherit;cursor:pointer;text-align:left}' +
    '.hl-rel .ar{font-family:"Noto Naskh Arabic",serif;font-size:1rem;margin-right:.3rem}' +
    '.hl-hint{font-size:.9rem;line-height:1.5;opacity:.85}' +
    '.hl-prog{font-size:.8rem;opacity:.7;margin-top:.6rem}' +
    '@media (max-width:640px){.hl-panel{right:8px;left:8px;width:auto;bottom:calc(70px + env(safe-area-inset-bottom,0px))}}';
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
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function getKnown() { try { return JSON.parse(localStorage.getItem(KNOWN_KEY) || '{}'); } catch (e) { return {}; } }
  function setKnown(o) { try { localStorage.setItem(KNOWN_KEY, JSON.stringify(o)); } catch (e) {} }

  /* ---------- small word list (for word-by-word help) ---------- */
  var DICT = {};
  ('أنا:I|أنت:you|هو:he|هي:she|نحن:we|هم:they|هذا:this|هذي:this (f)|وين:where|وش:what|إيش:what|مين:who|ليش:why|متى:when|كم:how much / many|' +
   'بكم:for how much|أبغى:I want|تبغى:you want|تبغين:you want (f)|عندي:I have|عندك:you have|ما:not / no|مب:not|لا:no|نعم:yes|شكرا:thanks|من:from|في:in|' +
   'على:on|مع:with|بس:but / only|بدون:without|شاي:tea|قهوة:coffee|ماي:water|بيت:house|سوق:market|شغل:work|اليوم:today|بكرة:tomorrow|أمس:yesterday|' +
   'الحين:now|وايد:very / a lot|شوي:a little|زين:good|طيب:good / fine|غالي:expensive|رخيص:cheap|جديد:new|قديم:old|قريب:near|بعيد:far|يلا:let\'s go|' +
   'لازم:must|ممكن:can / maybe|سمحت:please|عربي:Arabic|سكر:sugar|اسمك:your name|أكيد:sure|تفضل:please (go ahead)|هلا:hello|أهلا:welcome|وأنت:and you|' +
   'الله:God|لحظة:one moment|خلاص:finished|لسا:not yet|أقدر:I can|أروح:I go|تروح:you go|أحجز:I book|موعد:appointment|بكرا:tomorrow').split('|').forEach(function (p) {
    var a = p.split(':'); DICT[normAr(a[0])] = a[1];
  });

  /* ---------- tip rules ---------- */
  var LETTERS = [
    { re: /ع/, t: '<b>ع (\'ayn)</b>: squeeze your throat a little and say “ah” from deep inside, like when a doctor checks your throat.' },
    { re: /ح/, t: '<b>ح</b>: breathe out hard with no voice, like you want to fog a window.' },
    { re: /خ/, t: '<b>خ (kh)</b>: scrape the back of your throat, like “ch” in the Scottish word “loch”.' },
    { re: /غ/, t: '<b>غ (gh)</b>: a soft gargle in the throat, like a French “r”.' },
    { re: /ق/, t: '<b>ق</b>: in Najdi (Riyadh) say it as a hard “g” like “go”. Books write it as “q”.' },
    { re: /[صضطظ]/, t: '<b>Heavy letters (ص ض ط ظ)</b>: round your mouth and make it full. The vowel next to them sounds deeper.' },
    { re: /ث/, t: '<b>ث</b>: “th” as in “think”. Put the tongue tip between your teeth.' },
    { re: /ذ/, t: '<b>ذ</b>: “th” as in “this”. Same tongue place, but use your voice.' },
    { re: /ج/, t: '<b>ج</b>: “j” as in “jam”. Some Gulf speakers say a soft “y”.' }
  ];
  var PATTERNS = [
    { re: /^ابغ[يى]/, t: '<b>أبغى (ab-GHA) = I want.</b> Put the thing after it: أبغى شاي. Learn this one pattern and you can ask for almost anything.' },
    { re: /^تبغ(ي|ين)/, t: '<b>تبغى = you want</b> (to a man). To a woman, say تبغين.' },
    { re: /^وين/, t: '<b>وين = where.</b> It goes first: وين + the place or thing.' },
    { re: /^(وش|ايش)/, t: '<b>وش = what.</b> It goes at the start: وش + your question.' },
    { re: /^(بكم)/, t: '<b>بكم = how much (money).</b> Point at the thing and say بكم هذا؟' },
    { re: /^ليش/, t: '<b>ليش = why.</b> Short and very common. Use it alone, too.' },
    { re: /^(عندي|عندك)/, t: '<b>عندي = I have, عندك = you have.</b> There is no word “have”: Arabic says “at me” and “at you”.' },
    { re: /^ما /, t: '<b>ما before a word makes it “not”.</b> Example: ما أقدر = I can’t.' },
    { re: /^يلا/, t: '<b>يلا = come on, let’s go.</b> You can use it in almost any friendly moment.' },
    { re: /^لازم/, t: '<b>لازم = must / have to.</b> Say it before the action.' },
    { re: /الله/, t: 'Phrases with <b>الله</b> (God) are warm everyday blessings. Saudis use them all day, so learn the reply too.' },
    { re: /^ال(?!له)[تثدذرزسشصضطظلن]/, t: '<b>ال = “the”.</b> Before letters like س ش ت د ر ن the “l” is not said: السوق is is-SOOG, not al-SOOG. Say what you hear in the sounds line.' }
  ];
  var TRICKS = [
    function (it) { return 'Picture it: you are in <b>“' + esc(it.t || 'a real place') + '”</b>. See the person, hear their voice, then say the phrase to them.'; },
    function () { return 'Use your body: wave, point, or hold a cup while you say it. Your body remembers words better than your eyes do.'; },
    function (it) { var m = (it.tr.match(/[A-Z]{2,}/) || [''])[0]; return 'Link it to a sound you know: find a word in English or your own language that sounds like <b>' + esc(m || it.tr) + '</b> and make a funny picture in your head.'; },
    function () { return 'Make a mini story with this phrase and two words you already know. Silly stories are easy to remember.'; },
    function () { return 'Say it like a song line. Tap the beats on the table: da-DUM, da-DUM. Rhythm sticks in the brain.'; },
    function () { return 'Write it by hand once, then say it out loud. Hand plus mouth makes a stronger memory.'; }
  ];
  var DAILY = [
    'Five minutes every day is better than one hour once a week.',
    'Say phrases out loud. Reading in your head is not enough for speaking.',
    'Learn whole phrases, not single words. “Ab-GHA SHAAY” is easier to use than “tea”.',
    'Review a phrase tomorrow, then in 3 days, then in 1 week. This is the best way to keep it.',
    'Copy the melody. Arabic has a rhythm, so listen first and copy the tune.',
    'Do not fear mistakes. People in Saudi Arabia love it when you try their Arabic.',
    'Talk to yourself in Arabic: say what you see, want and do today.'
  ];

  /* ---------- build the tips for one phrase ---------- */
  var trickShift = 0;
  function buildTips(it) {
    var out = [];
    // 1. sounds
    var found = [];
    LETTERS.forEach(function (l) { if (l.re.test(it.ar) && found.length < 3) found.push(l.t); });
    if (found.length) out.push(['👄', 'Hard sounds', found.join('<br>')]);
    // 2. strong part + beats
    var strong = it.tr.match(/[A-Z]{2,}/g);
    var pieces = it.tr.split(/[\s-]+/).filter(Boolean);
    var body = '';
    if (strong) body += 'Say the capital letters louder: <b>' + esc(strong[0]) + '</b>. ';
    if (pieces.length >= 2 && pieces.length <= 4) body += 'Say it slowly in beats: <b>' + esc(pieces.join(' · ')) + '</b>. Then speed up.';
    else if (pieces.length > 4) {
      var mid = Math.ceil(pieces.length / 2);
      body += 'Learn it in two parts: <b>' + esc(pieces.slice(0, mid).join(' ')) + '</b> | <b>' + esc(pieces.slice(mid).join(' ')) +
        '</b>. Say part 2 first, then add part 1 in front.';
    }
    if (body) out.push(['🔊', 'Say it well', body]);
    // 3. grammar pattern
    var plain = normAr(it.ar);
    var pats = [];
    PATTERNS.forEach(function (p) { if (p.re.test(plain) && pats.length < 2) pats.push(p.t); });
    if (/\b(man|woman)\b/i.test(it.en)) pats.push('<b>Men and women:</b> Arabic changes the ending for a man and a woman. Learn both, but start with the one you will use most.');
    if (pats.length) out.push(['🧩', 'Pattern to learn', pats.join('<br>')]);
    // 4. word by word
    var aw = plain.split(' '), tw = it.tr.split(/\s+/);
    if (aw.length >= 2) {
      var same = aw.length === tw.length;
      var chips = aw.map(function (w, i) {
        return '<span class="hl-w"><span class="ar" lang="ar">' + esc(w) + '</span>' +
          (same ? '<small>' + esc(tw[i]) + '</small>' : '') +
          (DICT[w] ? '<small><b>' + esc(DICT[w]) + '</b></small>' : '') + '</span>';
      }).join('');
      out.push(['🔍', 'Word by word', 'Break the phrase into small words:<div class="hl-words">' + chips + '</div>']);
    }
    // 5. memory trick
    out.push(['🧠', 'Memory trick', TRICKS[(hash(it.ar) + trickShift) % TRICKS.length](it) +
      ' <button type="button" class="hl-b" data-act="trick" style="margin-left:.3rem">Another trick</button>']);
    // 6. practice
    out.push(['✅', 'Practice plan', '1) Listen. 2) Say it 3 times. 3) Cover the English and try to remember. 4) Use it once today. 5) Review it tomorrow, in 3 days and in 1 week.']);
    return out;
  }

  window.__hlApi = { buildTips: buildTips };

  /* ---------- panel ---------- */
  var cu = null, curEl = null, testing = false;
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'hl-btn';
  btn.innerHTML = '<span aria-hidden="true">💡</span> Tips<span class="dot"></span>';
  btn.setAttribute('aria-expanded', 'false');
  var panel = document.createElement('div');
  panel.className = 'hl-panel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Learning tips helper');
  document.body.appendChild(btn); document.body.appendChild(panel);

  function related(it) {
    var api = window.__ssApi;
    if (!api || !api.items) return [];
    var first = normAr(it.ar).split(' ')[0], key = normAr(it.ar), list = [];
    api.items.forEach(function (x) {
      if (list.length >= 4 || x.n || normAr(x.ar) === key) return;
      var same = x.p === it.p && x.s === it.s;
      var share = first.length > 2 && normAr(x.ar).split(' ')[0] === first;
      if (same || share) list.push(x);
    });
    return list;
  }

  function render() {
    var known = getKnown(), count = Object.keys(known).length;
    var h = '<div class="hl-top"><b>💡 Learning helper</b><button type="button" class="hl-x" data-act="close" aria-label="Close">×</button></div>' +
      '<input class="hl-ask" type="search" placeholder="Type any word to get tips…" autocomplete="off" spellcheck="false">';
    if (!cu) {
      h += '<p class="hl-hint">👆 <b>Tap any Arabic phrase</b> on the page and I will show you how to say it, remember it and use it. You can also type a word above.</p>' +
        '<p class="hl-hint"><b>Tip of the day:</b> ' + DAILY[Math.floor(Date.now() / 864e5) % DAILY.length] + '</p>';
    } else {
      var isKnown = !!known[normAr(cu.ar)];
      h += '<div class="hl-card"><span class="ar" lang="ar">' + esc(cu.ar) + '</span><span class="tr">' + esc(cu.tr) + '</span>' +
        '<span class="en' + (testing ? ' hide' : '') + '">' + esc(cu.en) + '</span>' +
        '<div class="hl-acts"><button type="button" class="hl-b" data-act="hear">🔊 Hear it</button>' +
        '<button type="button" class="hl-b' + (testing ? ' on' : '') + '" data-act="test">' + (testing ? 'Show meaning' : '🙈 Test me') + '</button>' +
        '<button type="button" class="hl-b' + (isKnown ? ' on' : '') + '" data-act="know">' + (isKnown ? '✓ I know it' : 'I know it') + '</button></div></div>';
      buildTips(cu).forEach(function (t) {
        h += '<div class="hl-tip"><span aria-hidden="true">' + t[0] + '</span><div><h4>' + t[1] + '</h4>' + t[2] + '</div></div>';
      });
      var rel = related(cu);
      if (rel.length) {
        h += '<div class="hl-tip"><span aria-hidden="true">🔗</span><div><h4>Learn these next</h4><div class="hl-rel">' +
          rel.map(function (x, i) { return '<button type="button" data-rel="' + i + '"><span class="ar" lang="ar">' + esc(x.ar) + '</span>' + esc(x.en) + '</button>'; }).join('') +
          '</div></div></div>';
        panel._rel = rel;
      }
    }
    h += '<div class="hl-prog">Words you know: <b>' + count + '</b></div>';
    var keep = panel.querySelector('.hl-ask');
    var val = keep ? keep.value : '';
    panel.innerHTML = h;
    var ask = panel.querySelector('.hl-ask');
    ask.value = val;
    ask.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var api = window.__ssApi, q = ask.value.trim();
      if (!q) return;
      if (!api) { alert('Search list is still loading. Try again in a moment.'); return; }
      var r = api.search(q);
      if (r.length) { setPhrase(r[0], null); ask.value = ''; } else { ask.placeholder = 'No match. Try another word.'; ask.value = ''; }
    });
  }

  function setPhrase(it, el) {
    cu = it; curEl = el || null; testing = false; trickShift = 0;
    if (panel.hidden) btn.classList.add('new'); else render();
  }
  function openPanel() { panel.hidden = false; btn.classList.remove('new'); btn.setAttribute('aria-expanded', 'true'); render(); }
  function closePanel() { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }

  btn.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden && !document.documentElement.classList.contains('ss-on')) closePanel(); });

  panel.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act],[data-rel]') : null;
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (b.hasAttribute('data-rel')) { var x = panel._rel[+b.getAttribute('data-rel')]; if (x) setPhrase(x, null); return; }
    if (act === 'close') closePanel();
    else if (act === 'test') { testing = !testing; render(); }
    else if (act === 'trick') { trickShift++; render(); }
    else if (act === 'know') {
      var k = getKnown(), key = normAr(cu.ar);
      if (k[key]) delete k[key]; else k[key] = new Date().toISOString().slice(0, 10);
      setKnown(k); render();
    } else if (act === 'hear') {
      if (curEl && document.contains(curEl)) { curEl.click(); return; }   // use the site's own audio
      if ('speechSynthesis' in window) {
        var u = new SpeechSynthesisUtterance(cu.ar); u.lang = 'ar-SA'; u.rate = 0.8;
        window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
      }
    }
  });

  /* ---------- tapping a phrase on the page ---------- */
  document.addEventListener('click', function (e) {
    if (panel.contains(e.target) || btn.contains(e.target)) return;
    var el = e.target.closest ? e.target.closest('.row,.msg,.num') : null;
    if (!el || !e.isTrusted) return;
    var arEl = el.querySelector('.ar');
    if (!arEl) return;
    var isNum = el.classList.contains('num');
    var sec = el.closest('section');
    var it = {
      ar: txt(arEl), tr: txt(el.querySelector('.tr')),
      en: isNum ? txt(el.querySelector('.d')) : txt(el.querySelector('.en')),
      s: sec ? sec.id : '', t: sec ? txt(sec.querySelector('h2')).replace(/^\d+\.\s*/, '') : '', p: cur, n: isNum ? 1 : 0
    };
    if (!it.ar) return;
    setPhrase(it, el);
  }, true);
})();