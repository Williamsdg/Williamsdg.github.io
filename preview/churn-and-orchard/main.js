(function () {
  'use strict';
  var doc = document.documentElement;

  /* header + drawer */
  var head = document.querySelector('.head');
  function onScroll() { head && head.classList.toggle('scrolled', window.scrollY > 4); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var btn = document.querySelector('.menu-btn'), drawer = document.querySelector('.drawer');
  function setMenu(open) {
    doc.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    drawer.setAttribute('aria-hidden', !open);
    if (open) drawer.querySelector('a').focus({ preventScroll: true });
  }
  if (btn && drawer) {
    btn.addEventListener('click', function () { setMenu(!doc.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a,button')) setMenu(false); });
  }

  /* open / closed, by the visitor's own clock (the shop is made up, so it has no time zone).
     ?now=2027-01-15T15:30 pretends it is that time, for checking. */
  function clock() {
    var q = new URLSearchParams(location.search).get('now'), d = new Date();
    if (q && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(q)) d = new Date(q + ':00');
    return { wd: d.getDay(), h: d.getHours() + d.getMinutes() / 60, y: d.getFullYear() };
  }
  var now = clock();
  function closes(wd) { return wd === 5 || wd === 6 ? 22 : 21; }
  var open = now.h >= 12 && now.h < closes(now.wd);
  var text = open ? 'Open now until ' + (closes(now.wd) === 22 ? '10 pm' : '9 pm') : now.h < 12 ? 'Opens today at noon' : 'Closed now. Opens tomorrow at noon';
  document.querySelectorAll('[data-status]').forEach(function (el) {
    var where = el.getAttribute('data-status');
    el.textContent = text + (where ? ' ' + where : '');
    el.classList.toggle('is-open', open);
  });
  document.querySelectorAll('.hours [data-days]').forEach(function (dt) {
    if (dt.getAttribute('data-days').split(',').indexOf(String(now.wd)) > -1) { dt.classList.add('today'); dt.nextElementSibling.classList.add('today'); }
  });

  /* toast */
  var toast;
  window.coToast = function (msg) {
    if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast); }
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { toast.classList.remove('show'); }, 4200);
  };

  /* demo dialog: every button that would leave for a real system explains itself instead */
  var dlg = document.querySelector('[data-demo-dialog]');
  window.coDemo = function (title, what) {
    if (!dlg) return;
    dlg.querySelector('[data-demo-title]').textContent = title;
    dlg.querySelector('[data-demo-text]').textContent = what;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  };
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button[data-demo],a[data-demo]');
    if (!t) return;
    e.preventDefault();
    window.coDemo(t.getAttribute('data-demo'), t.getAttribute('data-demo-what'));
  });
  document.querySelectorAll('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      window.coDemo(f.getAttribute('data-demo'), f.getAttribute('data-demo-what'));
    });
  });
})();
