/* TWO5 Sports concept: the reviewer's switcher.
 *
 * Adds one slim bar above every page (Agency Site | Ethan Royal Site | Markel Dabney Site |
 * Admin Dashboard), a small "Preview" chip that follows you down the page, and the
 * coloured curtain that plays when you cross from one experience into another.
 *
 * Load it as the FIRST thing inside <body>, after seed.js and store.js in <head>.
 * Any link can use the curtain:  <a href="..." data-curtain="ethan-royal">
 * Pages opened with ?embed=1 (the dashboard's preview frames) get none of this.
 */
(function (w, d) {
  'use strict';
  var T5 = w.T5;
  if (!T5 || T5.embedMode) { d.documentElement.classList.add('pv-embed'); return; }

  var html = d.documentElement;
  var base = T5.base;
  var exp = html.getAttribute('data-exp') || 'agency';
  var here = exp === 'player' ? T5.pageSlug() : exp;
  var reduced = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = T5.esc;

  var DEST = [
    { id: 'agency', label: 'Agency Site', url: base },
    { id: 'ethan-royal', label: 'Ethan Royal Site', url: base + 'player/ethan-royal/' },
    { id: 'markel-dabney', label: 'Markel Dabney Site', url: base + 'player/markel-dabney/' },
    { id: 'admin', label: 'Admin Dashboard', url: base + 'demo-admin/' }
  ];

  /* ---------------------------------------------------------------- curtain */
  function lum(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 0;
    var n = parseInt(m[1], 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function look(id) {
    if (id === 'agency') return { bg: '#0A0A0B', fg: '#FFFFFF', big: '<img src="' + base + 'assets/img/two5-logo-white.svg" alt="TWO5 Sports" width="360" height="83">', small: 'The agency' };
    if (id === 'admin') return { bg: '#F2F0EB', fg: '#111113', big: 'Dashboard', small: 'TWO5 Sports · demo' };
    var a = T5.athlete(id), col = (a && a.site && a.site.colors && a.site.colors.accent) || '#1463FF';
    var name = a ? (a.site.hero.headline || a.name) : id;
    return { bg: col, fg: lum(col) > 0.36 ? '#0B0B0C' : '#FFFFFF', big: esc(name), small: 'Powered by TWO5 Sports' };
  }

  function curtain(id, state) {
    var k = look(id), el = d.createElement('div');
    el.className = 'pv-curtain pv-curtain--' + state;
    el.setAttribute('aria-hidden', 'true');
    el.style.background = k.bg; el.style.color = k.fg;
    el.innerHTML = '<div class="pv-curtain__in"><div class="pv-curtain__big">' + k.big + '</div><div class="pv-curtain__small">' + k.small + '</div></div>';
    return el;
  }

  function go(url, id) {
    if (reduced) { w.location.href = url; return; }
    var el = curtain(id, 'enter');
    d.body.appendChild(el);
    try { w.sessionStorage.setItem('t5:curtain', id); } catch (e) { /* fine without it */ }
    void el.offsetWidth; // start the transition
    el.classList.add('is-on');
    w.setTimeout(function () { w.location.href = url; }, 560);
  }

  // Arriving through a curtain: start covered, then lift.
  (function arrive() {
    var id = null;
    try { id = w.sessionStorage.getItem('t5:curtain'); w.sessionStorage.removeItem('t5:curtain'); } catch (e) { /* no storage */ }
    if (!id || reduced) return;
    var el = curtain(id, 'leave');
    d.body.appendChild(el);
    var gone = false;
    function lift() { if (gone) return; gone = true; el.classList.add('is-off'); w.setTimeout(function () { el.remove(); }, 700); }
    if (d.readyState === 'complete') w.setTimeout(lift, 260);
    else w.addEventListener('load', function () { w.setTimeout(lift, 180); });
    w.setTimeout(lift, 2200);                          // never leave a visitor behind the curtain
  })();
  w.addEventListener('pageshow', function (e) {        // back button restoring a page mid-transition
    if (e.persisted) [].forEach.call(d.querySelectorAll('.pv-curtain'), function (n) { n.remove(); });
  });

  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-curtain]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target === '_blank') return;
    e.preventDefault();
    go(a.href, a.getAttribute('data-curtain'));
  });

  /* ---------------------------------------------------------------- bar, chip, menu */
  function links(cls) {
    return DEST.map(function (x) {
      var cur = x.id === here;
      return '<a class="' + cls + (cur ? ' is-current' : '') + '" href="' + x.url + '"' + (cur ? ' aria-current="page"' : ' data-curtain="' + x.id + '"') + '>' + x.label + '</a>';
    }).join('');
  }

  var bar = d.createElement('div');
  bar.className = 'pv-bar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Concept preview');
  bar.innerHTML =
    '<p class="pv-bar__note"><b>Concept preview</b><span class="pv-l"> by Williams Digital. Not an official TWO5 Sports website.</span><span class="pv-s"> · not an official TWO5 site</span></p>' +
    '<nav class="pv-bar__nav" aria-label="Switch experience">' + links('pv-link') + '</nav>' +
    '<button class="pv-bar__btn" type="button" data-pv-menu aria-haspopup="dialog">Switch site</button>' +
    '<button class="pv-bar__info" type="button" data-pv-about aria-label="About this concept">i</button>';
  d.body.insertBefore(bar, d.body.firstChild);

  var chip = d.createElement('button');
  chip.className = 'pv-chip'; chip.type = 'button';
  chip.setAttribute('data-pv-menu', ''); chip.setAttribute('aria-haspopup', 'dialog');
  chip.innerHTML = '<i aria-hidden="true"></i>Preview';

  var menu = d.createElement('dialog');
  menu.className = 'pv-menu';
  menu.setAttribute('aria-label', 'Switch experience');
  menu.innerHTML =
    '<div class="pv-menu__head"><b>Concept preview</b><button type="button" class="pv-x" data-pv-close aria-label="Close">Close</button></div>' +
    '<nav aria-label="Experiences">' + links('pv-menu__link') + '</nav>' +
    '<p class="pv-menu__foot"><button type="button" class="pv-text" data-pv-about>About this concept</button></p>';

  var about = d.createElement('dialog');
  about.className = 'pv-about';
  about.setAttribute('aria-labelledby', 'pv-about-h');
  about.innerHTML =
    '<div class="pv-about__in">' +
    '<p class="pv-about__eyebrow">Private concept · Williams Digital</p>' +
    '<h2 id="pv-about-h">What you are looking at</h2>' +
    '<p>An unsolicited website concept for TWO5 Sports. It is not an official TWO5 Sports site, and Williams Digital is not working with TWO5 Sports.</p>' +
    '<ol class="pv-about__three">' +
    '<li><b>A stronger agency site.</b> Built to recruit athletes and bring brands to the table.</li>' +
    '<li><b>A personal site for every athlete.</b> Each one looks like its own brand and runs on the same system.</li>' +
    '<li><b>One dashboard.</b> Sites, profiles and incoming opportunities are managed in one place.</li>' +
    '</ol>' +
    '<ul class="pv-about__notes">' +
    '<li>Agency copy and LeSean McCoy’s career facts come from two5sports.com and public records.</li>' +
    '<li>Athlete details are publicly reported facts, shown with their source and marked for TWO5 to confirm. No statistics, deals or sponsors are invented.</li>' +
    '<li>No athlete photography or footage is rights-cleared yet, so those slots are labelled placeholders.</li>' +
    '<li>Forms and the dashboard are a demo. What you enter stays in this browser.</li>' +
    '</ul>' +
    '<p class="pv-about__row"><button type="button" class="pv-btn" data-pv-close>Got it</button>' +
    '<button type="button" class="pv-text" data-pv-reset>Reset demo data</button>' +
    '<a class="pv-text" href="' + base + 'credits/">Photo credits</a></p>' +
    '</div>';

  d.body.appendChild(chip); d.body.appendChild(menu); d.body.appendChild(about);

  function open(dlg) { if (dlg.open) return; if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  function close(dlg) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

  d.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-pv-menu]')) { open(menu); return; }
    if (t.closest('[data-pv-about]')) { if (menu.open) close(menu); open(about); return; }
    if (t.closest('[data-pv-close]')) { close(t.closest('dialog')); return; }
    if (t.closest('[data-pv-reset]')) { T5.reset(); w.location.reload(); return; }
    if (t === menu || t === about) close(t);          // click on the backdrop
  });

  // The chip only shows once the bar has scrolled away.
  if ('IntersectionObserver' in w) {
    new w.IntersectionObserver(function (en) { chip.classList.toggle('is-on', !en[0].isIntersecting); }).observe(bar);
  }

  w.T5Preview = { go: go, openAbout: function () { open(about); } };
})(window, document);
