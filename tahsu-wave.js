(function () {
  var btn = document.querySelector('.tz-btn');
  if (!btn || btn.querySelector('.tz-hand')) return;

  var st = document.createElement('style');
  st.textContent =
    '.tz-btn .tz-img{transform-origin:50% 90%;animation:tzsway 5s ease-in-out infinite}' +
    '.tz-hand{position:absolute;left:-14px;top:18px;font-size:26px;line-height:1;transform-origin:70% 90%;animation:tzwave 5s ease-in-out infinite}' +
    '@keyframes tzsway{0%,40%,100%{transform:rotate(0)}8%,24%{transform:rotate(-7deg)}16%,32%{transform:rotate(7deg)}}' +
    '@keyframes tzwave{0%,40%,100%{transform:rotate(0)}8%,24%{transform:rotate(-25deg)}16%,32%{transform:rotate(20deg)}}' +
    '@media (prefers-reduced-motion:reduce){.tz-btn .tz-img,.tz-hand{animation:none}}';
  document.head.appendChild(st);

  var hand = document.createElement('span');
  hand.className = 'tz-hand';
  hand.textContent = '👋';
  hand.setAttribute('aria-hidden', 'true');
  btn.querySelector('.tz-stage').appendChild(hand);

  var played = false;
  btn.addEventListener('click', function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (played || !AC) return;
    played = true;
    var ctx = new AC();
    [523, 659, 784, 1047].forEach(function (freq, i) {
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.12;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.65);
    });
  });
})();