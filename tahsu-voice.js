/* tahsu-voice.js: voice for Tahsu. Add <script src="tahsu-voice.js"></script> AFTER tahsu.js on every page. */
(function () {
  'use strict';
  var panel = document.querySelector('.tz-panel');
  if (!panel || panel.querySelector('.tz-mic')) return;
  var form = panel.querySelector('.tz-form'), input = panel.querySelector('.tz-in'),
      msgs = panel.querySelector('.tz-msgs'), head = panel.querySelector('.tz-head');
  var HINT = input.placeholder;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var synth = window.speechSynthesis;
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var on = get('ss_tahsu_voice', '0') === '1', lang = get('ss_tahsu_miclang', 'en-US'), rec = null;

  var st = document.createElement('style');
  st.textContent = '.tz-mic,.tz-lang{flex:0 0 auto;border:1.5px solid var(--green,#0b6b4f);border-radius:999px;background:transparent;color:inherit;font:inherit;cursor:pointer;min-width:38px}' +
    '.tz-mic.live{background:#c82828;border-color:#c82828;color:#fff}' +
    '@media (max-width:400px){.tz-form{gap:.25rem}.tz-send{padding:0 .7rem}}';
  document.head.appendChild(st);

  function button(cls, text, label) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.textContent = text;
    b.title = label; b.setAttribute('aria-label', label);
    return b;
  }

  /* ---------- Tahsu speaks ---------- */
  function hush() { if (synth) synth.cancel(); }
  function voiceFor(code) {
    var list = synth.getVoices().filter(function (v) { return v.lang.replace('_', '-').toLowerCase().indexOf(code.slice(0, 2)) === 0; });
    var female = /female|samantha|zira|aria|jenny|salma|zariyah|hoda|laila|victoria|karen/i;
    return list.filter(function (v) { return female.test(v.name); })[0] ||
      list.filter(function (v) { return v.lang.replace('_', '-') === code; })[0] || list[0] || null;
  }
  function speak(el) {
    var c = el.cloneNode(true);
    [].forEach.call(c.querySelectorAll('button,a,.tr,.sec,.tz-opts'), function (x) { x.remove(); });
    [].forEach.call(c.querySelectorAll('br,li,div,span.en,span.ar'), function (x) { x.appendChild(document.createTextNode('. ')); });
    var text = c.textContent
      .replace(/\([^)]*[A-Z]{2,}[^)]*\)/g, '')                      // skip the sound spellings
      .replace(/[\uD800-\uDFFF\u2300-\u27BF\u2B00-\u2BFF\uFE0F]/g, '') // skip emoji
      .replace(/\s+/g, ' ');
    // split into Arabic and English parts so each gets the right voice
    (text.match(/[\u0600-\u06FF][\u0600-\u06FF\s]*|[^\u0600-\u06FF]+/g) || []).forEach(function (part) {
      var ar = /[\u0600-\u06FF]/.test(part);
      (part.match(/[^.!?]+[.!?]*/g) || []).forEach(function (s) {
        if (!/[A-Za-z\u0621-\u064A]/.test(s)) return;
        var u = new SpeechSynthesisUtterance(s.trim());
        u.lang = ar ? 'ar-SA' : 'en-US';
        var v = voiceFor(u.lang); if (v) u.voice = v;
        u.rate = ar ? 0.8 : 1; u.pitch = 1.1;
        synth.speak(u);
      });
    });
  }
  if (synth) {
    var tog = button('tz-hb', '', 'Voice replies on or off');
    var draw = function () { tog.textContent = on ? '🔊' : '🔇'; tog.setAttribute('aria-pressed', String(on)); };
    var setVoice = function (v) {
      on = v; set('ss_tahsu_voice', v ? '1' : '0'); draw();
      if (v) synth.speak(new SpeechSynthesisUtterance(' ')); else hush(); // unlocks sound on iPhone
    };
    draw();
    tog.addEventListener('click', function () { setVoice(!on); });
    head.insertBefore(tog, head.querySelector('[data-a="clear"]'));
    new MutationObserver(function (changes) {
      changes.forEach(function (ch) {
        [].forEach.call(ch.addedNodes, function (n) {
          if (!n.classList || n.classList.contains('tz-old')) return;
          if (n.classList.contains('me')) hush();
          else if (on && !n.querySelector('.tz-typing')) speak(n.querySelector('.tz-bub'));
        });
      });
    }).observe(msgs, { childList: true });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('[data-a="close"],[data-a="clear"],[data-a="hear"]')) hush();
    }, true);
    document.querySelector('.tz-btn').addEventListener('click', hush);
  }

  /* ---------- you speak ---------- */
  if (!SR) return; // this browser cannot listen, so no microphone button
  var send = form.querySelector('.tz-send');
  var lb = button('tz-lang', '', 'Microphone language: English or Arabic');
  var mic = button('tz-mic', '🎤', 'Speak to Tahsu');
  function drawLang() { lb.textContent = lang === 'en-US' ? 'EN' : 'ع'; }
  drawLang();
  form.insertBefore(lb, send); form.insertBefore(mic, send);
  lb.addEventListener('click', function () {
    lang = lang === 'en-US' ? 'ar-SA' : 'en-US'; set('ss_tahsu_miclang', lang); drawLang();
    if (rec) rec.abort();
  });
  mic.addEventListener('click', function () {
    if (rec) { rec.stop(); return; }
    hush();
    if (synth && !on) setVoice(true);
    var heard = '', hint = HINT;
    rec = new SR(); rec.lang = lang; rec.interimResults = true;
    rec.onresult = function (e) {
      heard = [].map.call(e.results, function (r) { return r[0].transcript; }).join('');
      input.value = heard;
    };
    rec.onerror = function (e) {
      hint = e.error === 'not-allowed' ? 'Please allow the microphone' : 'I did not hear you. Try again';
    };
    rec.onend = function () {
      rec = null; mic.classList.remove('live'); input.placeholder = hint;
      if (heard.trim() && !panel.hidden) form.requestSubmit();
    };
    mic.classList.add('live'); input.placeholder = 'Listening…';
    rec.start();
  });
  panel.querySelector('[data-a="close"]').addEventListener('click', function () { if (rec) rec.abort(); });
})();

