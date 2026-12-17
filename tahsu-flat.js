/* tahsu-flat.js
   1) Gives Tahsu a calm, clear, Siri-like voice (it picks the best voice installed on the device).
   2) Replaces the microphone and speaker emoji with modern flat icons.
   Load it AFTER tahsu.js: add 'tahsu-flat.js' at the end of the "files" list in the loader. */
(function () {
  'use strict';
  if (window.__tzFlat) return;
  window.__tzFlat = true;

  /* ================= 1. Voice ================= */
  var synth = window.speechSynthesis;
  function lang(v) { return String(v.lang || '').replace('_', '-').toLowerCase(); }
  function score(v, ar) {
    var n = String(v.name || '').toLowerCase(), s = 0;
    if (/siri/.test(n)) s += 100;                                              // a real Siri voice, if the device shows it
    if (/premium|enhanced|natural|neural/.test(n)) s += 30;                    // Apple Premium / Enhanced, Microsoft Natural
    if (ar) {
      if (/laila|hoda|salma|noura|amira|zariyah|mariam/.test(n)) s += 40;      // good Arabic female voices
      if (/maged|majed|tarik|naayf/.test(n)) s += 10;                          // Arabic male voices (fallback)
      if (lang(v) === 'ar-sa') s += 10;
    } else {
      if (/samantha/.test(n)) s += 60;                                         // the classic Siri voice (US)
      if (/\b(nicky|ava|allison|zoe|joelle|noelle|evan)\b/.test(n)) s += 45;   // Apple's newer Siri-style voices
      if (/\b(aria|jenny|sonia|michelle|libby|emma)\b/.test(n)) s += 40;       // Microsoft natural voices
      if (/google us english|google uk english female/.test(n)) s += 25;       // Chrome and Android
      if (lang(v) === 'en-us') s += 10;
    }
    if (/online/.test(n)) s += 5;
    if (v.localService) s += 2;
    if (/compact|espeak|novelty|bad news|good news|bubbles|whisper|zarvox|trinoids|cellos|albert|fred|junior|kathy|ralph|organ|bells|boing|deranged|hysterical|superstar|wobble/.test(n)) s -= 100;
    return s;
  }
  function best(prefix) {
    var list = [];
    try { list = synth.getVoices() || []; } catch (e) {}
    list = list.filter(function (v) { return lang(v).indexOf(prefix) === 0; });
    if (!list.length) return null;
    var ar = prefix === 'ar', mine = null;
    try { mine = localStorage.getItem('ss_tahsu_voice_name'); } catch (e) {}   // optional: save a voice name here to force it
    if (mine) { var f = list.filter(function (v) { return v.name === mine; })[0]; if (f) return f; }
    return list.sort(function (a, b) { return score(b, ar) - score(a, ar); })[0];
  }
  function tune(u) {
    if (!u || !String(u.text || '').trim()) return;           // the silent "unlock" utterance
    var l = String(u.lang || 'en-US').toLowerCase(), v;
    if (l.indexOf('ar') === 0) {
      v = best('ar'); if (v && !u.voice) { u.voice = v; u.lang = v.lang; }
      u.pitch = 1;                                            // keep the slower learner speed for Arabic
    } else {
      v = best('en'); if (v) { u.voice = v; u.lang = v.lang; }
      u.pitch = 1; u.rate = 1;                                // natural, calm, not cartoon-high
    }
  }
  if (synth && synth.speak) {
    var raw = synth.speak.bind(synth);
    synth.speak = function (u) { try { tune(u); } catch (e) {} return raw(u); };
  }

  /* ================= 2. Flat icons ================= */
  var st = document.createElement('style');
  st.textContent =
    '.tz-i{display:inline-flex;vertical-align:-.2em;line-height:0}' +
    '.tz-i svg{width:1.15em;height:1.15em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.tz-i svg .f{fill:currentColor;stroke:none}' +
    '.tz-mic .tz-i svg,.tz-hb .tz-i svg{width:1.3em;height:1.3em}';
  document.head.appendChild(st);

  var SPK = '<path class="f" d="M11 5 6.5 9H3v6h3.5L11 19z"/>';
  var ICON = {
    mic: '<svg viewBox="0 0 24 24"><rect class="f" x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    spk: '<svg viewBox="0 0 24 24">' + SPK + '<path d="M15.5 8.7a4.6 4.6 0 0 1 0 6.6M18.4 5.9a8.6 8.6 0 0 1 0 12.2"/></svg>',
    mute: '<svg viewBox="0 0 24 24">' + SPK + '<path d="m16 9.5 5 5m0-5-5 5"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect class="f" x="6" y="6" width="12" height="12" rx="3"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>'
  };
  var MAP = { '\uD83C\uDFA4': 'mic', '\uD83D\uDD0A': 'spk', '\uD83D\uDD08': 'spk', '\uD83D\uDD07': 'mute', '\u23F9': 'stop', '\uD83D\uDDD1': 'trash', '\u2715': 'close' };
  var HEADER_ONLY = { trash: 1, close: 1 };
  var RG = /(\uD83C\uDFA4|\uD83D\uDD0A|\uD83D\uDD08|\uD83D\uDD07|\u23F9|\uD83D\uDDD1|\u2715)\uFE0F?/g;
  var RT = /\uD83C\uDFA4|\uD83D\uDD0A|\uD83D\uDD08|\uD83D\uDD07|\u23F9|\uD83D\uDDD1|\u2715/;

  function icon(kind) {
    var s = document.createElement('span');
    s.className = 'tz-i'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICON[kind];
    return s;
  }
  function swap(node) {
    var p = node.parentNode;
    if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.nodeName)) return;
    var t = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m, changed = false;
    RG.lastIndex = 0;
    while ((m = RG.exec(t))) {
      var kind = MAP[m[1]];
      if (HEADER_ONLY[kind] && !(p.closest && p.closest('.tz-hb'))) continue;   // only the header buttons
      frag.appendChild(document.createTextNode(t.slice(last, m.index)));
      frag.appendChild(icon(kind));
      last = m.index + m[0].length; changed = true;
    }
    if (!changed) return;
    frag.appendChild(document.createTextNode(t.slice(last)));
    p.replaceChild(frag, node);
  }
  function flat(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (RT.test(root.nodeValue)) swap(root); return; }
    if (root.nodeType !== 1) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), list = [], n;
    while ((n = w.nextNode())) if (RT.test(n.nodeValue)) list.push(n);
    list.forEach(swap);
  }

  var btn = document.querySelector('.tz-btn'), panel = document.querySelector('.tz-panel');
  if (!panel) return;
  flat(panel); flat(btn);

  /* the placeholder is plain text, so the mic emoji becomes the word "mic" there */
  function fixHint(inp) {
    if (inp && /\uD83C\uDFA4/.test(inp.placeholder)) inp.placeholder = inp.placeholder.replace(/\uD83C\uDFA4/g, 'the mic');
  }
  var input = panel.querySelector('.tz-in'); fixHint(input);

  if (window.MutationObserver) {
    new MutationObserver(function (list) {
      list.forEach(function (r) {
        if (r.type === 'attributes') { fixHint(r.target); return; }
        if (r.type === 'characterData') { flat(r.target); return; }
        if (r.target && r.target.nodeType === 1 && r.addedNodes.length === 0) { flat(r.target); return; }
        [].forEach.call(r.addedNodes, flat);
      });
    }).observe(panel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] });
  }
})();