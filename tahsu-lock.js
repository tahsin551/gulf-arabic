/* tahsu-lock.js: Tahsu works only for logged-in learners. Load AFTER tahsu.js and tahsu-voice.js. */
(function () {
  'use strict';
  var panel = document.querySelector('.tz-panel'), btn = document.querySelector('.tz-btn');
  if (!panel || !btn || panel.querySelector('.tz-lock')) return;
  var parts = panel.querySelectorAll('.tz-msgs,.tz-chips,.tz-form');
  var cover = document.createElement('div');
  cover.className = 'tz-lock';
  cover.setAttribute('role', 'status');
  cover.style.cssText = 'position:absolute;left:0;right:0;bottom:0;top:76px;display:flex;align-items:center;justify-content:center;padding:1.5rem;text-align:center;background:Canvas;color:CanvasText;font-weight:700';
  panel.appendChild(cover);

  function lock(locked, text) {
    cover.style.display = locked ? 'flex' : 'none';
    cover.textContent = text || '';
    [].forEach.call(parts, function (p) { p.inert = locked; });
  }
  function check() {
    fetch('/api/me', { cache: 'no-store' })
      .then(function (r) {
        if (r.ok) lock(false);
        else lock(true, r.status === 401 ? '🔒 Please log in to use Tahsu.' : 'Tahsu cannot check your login right now.');
      })
      .catch(function () { lock(true, 'No internet. Please try again.'); });
  }
  lock(true, 'Checking your login…');
  check();
  btn.addEventListener('click', check);
  window.addEventListener('focus', check);
})();