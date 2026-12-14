/* Capriccio Cafe concept: the interactive menu. Reads live demo data, or the unpublished draft with ?preview=draft. */
(function () {
  'use strict';
  var C = window.Cap, A = window.Art, esc = C.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var isPreview = /[?&]preview=draft/.test(location.search);
  var f = { q: '', group: 'all', featured: false };
  var box = $('#menu'), nav = $('#catnav');

  function source() {
    var d = isPreview ? C.draft.get() : null;
    return d ? { cats: d.cats, items: d.items, draft: true } : { cats: C.state.cats, items: C.state.items };
  }
  function match(it, cat) {
    if (f.featured && !it.featured) return false;
    if (!f.q) return true;
    return (it.name + ' ' + it.desc + ' ' + cat.name + ' ' + (it.dietary || []).join(' ')).toLowerCase().indexOf(f.q) >= 0;
  }
  function item(s, it) {
    var showOrder = s.biz.clover.placements.menuItems !== false;
    var tags = (it.featured ? '<span class="tag">House favorite</span>' : '') + (it.seasonal ? '<span class="tag">Seasonal</span>' : '') + (!it.available ? '<span class="tag tag--out">Sold out today</span>' : '');
    var media = it.photo ? '<img src="' + esc(it.photo) + '" alt="' + esc(it.name) + '" loading="lazy">' : (it.guide && A.DRINKS[it.guide] ? '<div class="cupwrap">' + A.cup(it.guide, { steam: false }) + '</div>' : '<span></span>');
    var more = '<div class="mi-more">' + media + '<div>' +
      (it.dietary && it.dietary.length ? '<p><b>Dietary:</b> ' + esc(it.dietary.join(', ')) + '</p>' : '') +
      (it.sizes && it.sizes.length ? '<p><b>Sizes:</b> ' + it.sizes.map(function (z) { return esc(z.label) + (z.price != null && z.price !== '' ? ' ' + C.price(z.price) : ''); }).join(', ') + '</p>' : '') +
      (!it.available ? '<p>Sold out today. Check back tomorrow.</p>' : '') +
      (it.price == null ? '<p>Ask at the counter for today’s price.</p>' : '') +
      (showOrder && it.available ? '<a class="btn btn--sm" href="' + esc(C.cloverUrl(s, it)) + '" target="_blank" rel="noopener">' + (it.clover ? 'Order this on Clover' : 'Order on Clover') + '</a>' : '') +
      '</div></div>';
    return '<details class="mi' + (it.available ? '' : ' out') + '" id="' + esc(it.id) + '"><summary><span class="mi-line"><span class="mi-name">' + esc(it.name) + '</span>' + tags +
      '<span class="mi-dots"></span><span class="mi-price">' + C.price(it.price) + '</span><span class="mi-plus" aria-hidden="true"></span></span>' +
      (it.desc ? '<span class="mi-desc">' + esc(it.desc) + '</span>' : '') + '</summary>' + more + '</details>';
  }
  function render() {
    var s = C.state, src = source(), open = $$('details[open]', box).map(function (d) { return d.id; }), shown = 0, navHtml = '';
    $('#previewBar').hidden = !src.draft;
    box.innerHTML = src.cats.map(function (cat) {
      if (f.group !== 'all' && cat.group !== f.group) return '';
      var its = C.itemsIn(src, cat.id).filter(function (it) { return match(it, cat); });
      if (!its.length) return '';
      shown += its.length;
      navHtml += '<a href="#cat-' + esc(cat.id) + '" data-cat="' + esc(cat.id) + '">' + esc(cat.name) + '</a>';
      return '<section class="mcat" id="cat-' + esc(cat.id) + '" aria-labelledby="h-' + esc(cat.id) + '"><div class="mcat-head"><h2 id="h-' + esc(cat.id) + '">' + esc(cat.name) + '</h2>' + A.divider() +
        (cat.note ? '<p class="mcat-note">' + esc(cat.note) + '</p>' : '') + '</div><div class="mitems">' + its.map(function (it) { return item(s, it); }).join('') + '</div></section>';
    }).join('');
    nav.innerHTML = navHtml;
    $('#noResults').hidden = shown > 0;
    open.forEach(function (id) { var d = document.getElementById(id); if (d) d.open = true; });
    spy();
  }

  /* highlight the section in view */
  var io;
  function spy() {
    if (io) io.disconnect();
    if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        var id = x.target.id.replace('cat-', '');
        $$('a', nav).forEach(function (a) { var on = a.dataset.cat === id; a.classList.toggle('on', on); if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' }); });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    $$('.mcat', box).forEach(function (el) { io.observe(el); });
  }

  $('#q').addEventListener('input', function (e) { f.q = e.target.value.trim().toLowerCase(); render(); });
  $$('.chip').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.group) { f.group = b.dataset.group; $$('.chip[data-group]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
      else { f.featured = !f.featured; b.setAttribute('aria-pressed', f.featured); }
      render();
    });
  });
  $('#clearBtn').addEventListener('click', function () {
    f = { q: '', group: 'all', featured: false }; $('#q').value = '';
    $$('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.group === 'all'); });
    render(); $('#q').focus();
  });
  $('#printBtn').addEventListener('click', function () { window.print(); });

  /* QR code for this page */
  var pop = $('#qrPop'), lastFocus;
  function qrSvg(url) { var q = window.qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  $('#qrBtn').addEventListener('click', function () {
    lastFocus = document.activeElement;
    $('#qrBox').innerHTML = qrSvg(C.PREVIEW_BASE + 'menu.html');
    pop.hidden = false; $('#qrClose').focus();
  });
  function closeQr() { pop.hidden = true; if (lastFocus) lastFocus.focus(); }
  $('#qrClose').addEventListener('click', closeQr);
  pop.addEventListener('click', function (e) { if (e.target === pop) closeQr(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) closeQr(); });

  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    var el = document.getElementById(id); if (!el) return;
    if (el.tagName === 'DETAILS') { el.open = true; setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 60); }
  }
  render(); openFromHash();
  window.addEventListener('hashchange', openFromHash);
  C.on(render);
})();
