/* FootballScoop concept: toast, modal and the concept bar, shared by the site and the Desk. */
(function (w, d) {
  'use strict';
  var esc = FS.esc;

  var toastEl, toastT;
  FS.toast = function (msg) {
    if (!toastEl) { toastEl = d.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); d.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  };

  /* modal({ title, body (html), foot (html), onMount(box, close), wide }) */
  var lastFocus;
  FS.modal = function (o) {
    lastFocus = d.activeElement;
    var m = d.createElement('div');
    m.className = 'modal';
    m.innerHTML = '<div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="mdl-t" tabindex="-1"' + (o.wide ? ' style="width:min(860px,100%)"' : '') + '>' +
      '<div class="modal__head"><h2 id="mdl-t">' + esc(o.title) + '</h2><button class="x" type="button" aria-label="Close">&times;</button></div>' +
      '<div class="modal__body">' + (o.body || '') + '</div>' + (o.foot ? '<div class="modal__foot">' + o.foot + '</div>' : '') + '</div>';
    d.body.appendChild(m);
    d.documentElement.style.overflow = 'hidden';
    var box = m.querySelector('.modal__box');
    function close() {
      m.remove(); d.documentElement.style.overflow = '';
      d.removeEventListener('keydown', key);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function key(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = box.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]');
        if (!f.length) return;
        if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    d.addEventListener('keydown', key);
    m.addEventListener('mousedown', function (e) { if (e.target === m) close(); });
    m.querySelector('.x').addEventListener('click', close);
    // On touch screens focus the sheet, not the first input, so the keyboard doesn't jump up.
    var coarse = w.matchMedia('(pointer: coarse)').matches;
    var first = box.querySelector('[autofocus]');
    (first && !coarse ? first : box).focus();
    if (o.onMount) o.onMount(box, close);
    return close;
  };

  /* concept bar: which experience are we in? */
  FS.conceptBar = function (base, here) {
    var bar = d.createElement('div');
    bar.className = 'cbar';
    bar.innerHTML = '<p class="cbar__note"><b>FootballScoop redesign concept</b><span class="long"> by Williams Digital. Demo data; nothing you enter leaves this browser.</span></p>' +
      '<nav aria-label="Concept views">' +
      '<a href="' + base + '#/"' + (here === 'site' ? ' aria-current="page"' : '') + '>Site</a>' +
      '<a href="' + base + '#/forum"' + (here === 'forum' ? ' aria-current="page"' : '') + '>Staff Room</a>' +
      '<a href="' + base + 'desk/"' + (here === 'desk' ? ' aria-current="page"' : '') + '>The Desk</a></nav>' +
      '<button type="button" data-reset>Reset demo</button>';
    d.body.insertBefore(bar, d.body.firstChild);
    bar.querySelector('[data-reset]').addEventListener('click', function () {
      if (w.confirm('Put every story, listing, thread and tip back the way the demo started?')) { FS.reset(); FS.toast('Demo reset.'); }
    });
    return bar;
  };

  FS.initials = function (name) { return String(name || '?').split(/\s+/).map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase(); };
})(window, document);
