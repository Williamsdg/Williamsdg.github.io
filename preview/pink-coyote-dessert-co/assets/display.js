/* Pink Coyote concept: in-store flavor screen. Follows the shared demo store live. */
(function () {
  'use strict';
  var PC = window.PC, esc = PC.esc;
  function $(s) { return document.querySelector(s); }
  var ICON = {
    scooping: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="currentColor"/></svg>',
    low: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor"/></svg>',
    out: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    soon: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 4.5V8l2.5 1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    seasonal: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l1.9 4.6L15 6l-3.8 3.2L12.4 15 8 12.2 3.6 15l1.2-5.8L1 6l5.1-.4z" fill="currentColor"/></svg>'
  };
  var last = {};
  function renderBoard() {
    var list = PC.flavors(), n = list.length, board = $('#tvBoard');
    var cols = n <= 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : n <= 15 ? 5 : 6, rows = Math.ceil(n / cols);
    board.style.setProperty('--cols', cols);
    board.style.setProperty('--tub', (rows <= 1 ? 30 : rows === 2 ? 19 : rows === 3 ? 11.5 : 8) + 'vh');
    board.style.setProperty('--fs', (rows <= 2 ? 3.6 : rows === 3 ? 2.7 : 2.1) + 'vh');
    board.innerHTML = list.map(function (f) {
      var st = PC.STATUS[f.status], fresh = last[f.id] && last[f.id] !== f.status; last[f.id] = f.status;
      var extra = f.status === 'soon' && f.availableOn ? ', ' + PC.fmtDate(f.availableOn, { dow: false }) : '';
      return '<div class="tvcell' + (st.available ? '' : ' is-off') + ' is-' + f.status + (fresh ? ' is-new' : '') + '">' + PC.tubSVG(f, { k: 'tv' }) +
        '<p class="tvcell__name">' + esc(f.name) + '</p><span class="tvtag tvtag--' + f.status + '">' + ICON[f.status] + st.label + extra + '</span></div>';
    }).join('');
    var c = PC.counts();
    $('#tvCount').textContent = c.available + ' in the case' + (c.low ? ', ' + c.low + ' running low' : '') + (c.out ? ', ' + c.out + ' sold out' : '') + '. Made in-house, flavors rotate.';
    $('#tvStamp').textContent = 'Board updated ' + PC.fmtClock(PC.state.flavorsUpdatedAt);
    var promos = PC.activePromos();
    $('#tvPromo').textContent = promos.length ? promos.map(function (p) { return p.title; }).join('   ✦   ') : PC.state.content.heroSub;
    $('#tvLegend').textContent = 'Flavors can sell out during the day. Ask us about allergies.';
  }
  function slides() {
    var out = [];
    PC.activePromos().forEach(function (p) { out.push({ k: 'Right now', t: p.title, b: p.body, art: p.kind === 'holiday' ? 'cookie' : 'cone' }); });
    PC.state.menu.items.filter(function (m) { return m.featured && !m.hidden; }).forEach(function (m) {
      out.push({ k: 'House favorite', t: m.name, b: m.desc, img: m.photo, price: m.prices.length ? PC.money(m.prices[0].price) + (m.prices[0].label && m.prices[0].label !== 'from' ? ' ' + m.prices[0].label : '') : '' });
    });
    PC.flavors().filter(function (f) { return f.seasonal || f.status === 'seasonal'; }).forEach(function (f) {
      out.push({ k: f.status === 'soon' ? 'Coming soon' : 'Seasonal favorite', t: f.name, b: f.desc, img: f.photo, art: 'pie' });
    });
    return out.length ? out : [{ k: 'Pink Coyote Dessert Co.', t: 'Made fresh daily', b: PC.state.content.heroSub }];
  }
  var si = 0;
  function renderSlide() {
    var all = slides(), s = all[si % all.length], el = $('#tvSlide'); si++;
    el.classList.remove('is-in');
    el.innerHTML = '<small>' + esc(s.k) + '</small><h2>' + esc(s.t) + '</h2>' + (s.img ? '<img src="' + PC.img(s.img) + '" alt="">' : '<span class="tv__art"><img src="assets/img/' + (s.art || 'cookie') + '.webp" alt=""></span>') + (s.b ? '<p>' + esc(s.b) + '</p>' : '') + (s.price ? '<span class="price">' + esc(s.price) + '</span>' : '');
    void el.offsetWidth; el.classList.add('is-in');
  }
  function clock() { $('#tvClock').textContent = PC.fmtClock(new Date()); }
  var qrOrder = false;
  function setQr() {
    $('#tvQr').src = 'assets/img/' + (qrOrder ? 'qr-order' : 'qr-flavors') + '.svg';
    $('#tvQr').alt = qrOrder ? 'QR code for ordering on Square' : 'QR code for the live flavor board';
    $('#tvQrTitle').textContent = qrOrder ? 'Skip the line' : 'Check flavors from home';
    $('#tvQrText').textContent = qrOrder ? 'Scan to order pickup on Square' : 'Scan for the live flavor board';
    $('#tvQrSwap').textContent = qrOrder ? 'QR: Square ordering' : 'QR: flavor board';
  }
  document.addEventListener('DOMContentLoaded', function () {
    PC.state.flavors.forEach(function (f) { last[f.id] = f.status; });
    renderBoard(); renderSlide(); clock(); setQr();
    PC.subscribe(renderBoard);
    setInterval(clock, 15000); setInterval(renderSlide, 9000); setInterval(renderBoard, 60000);
    $('#tvQrSwap').addEventListener('click', function () { qrOrder = !qrOrder; setQr(); });
    var bar = $('#tvBar'), hideT;
    $('#tvFull').addEventListener('click', function () {
      var d = document.documentElement;
      if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(function () {});
    });
    document.addEventListener('fullscreenchange', function () { $('#tvFull').textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Go fullscreen'; wake(); });
    function fit() { document.getElementById('tv').style.setProperty('--bar', bar.classList.contains('is-away') ? '0px' : bar.offsetHeight + 'px'); }
    function wake() { bar.classList.remove('is-away'); fit(); clearTimeout(hideT); if (document.fullscreenElement) hideT = setTimeout(function () { if (!bar.contains(document.activeElement)) { bar.classList.add('is-away'); fit(); } }, 4000); }
    window.addEventListener('resize', fit); fit();
    ['mousemove', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, wake, { passive: true }); });
  });
})();
