/* Bella Rose concept — collection page.
 * Any collection handle from their store loads LIVE (read-only products.json);
 * dresses, accessories, shoes and new arrivals fall back to the snapshot. */
(function () {
  'use strict';
  var BR = window.BR, C = BR.C, esc = BR.esc, qs = BR.qs, qsa = BR.qsa;

  var P = new URLSearchParams(location.search);
  var c = P.get('c'), tag = (P.get('tag') || '').toLowerCase(), sub = P.get('sub'), edit = P.get('edit'), q = (P.get('q') || '').trim();
  var TITLES = {
    dresses: 'Dresses', accessories: 'Accessories', 'whats-new-1': 'New arrivals', shoes: 'Shoes', tops: 'Tops', bottoms: 'Bottoms',
    activewear: 'Activewear', 'on-sale': 'Sale', restocks: 'Restocks', 'cyber-monday-sale-40-off-christmas': 'Christmas sale',
    'tops-two-piece-set': 'Two piece sets', bride: 'Bridal', 'holiday-spirit': 'Holiday spirit', 'gameday-sale': 'Game day', 'fall-edit': 'Cozy edit'
  };
  var SNAP = { dresses: 'dresses', accessories: 'accessories', shoes: 'shoes', 'whats-new-1': 'new' };
  var subLabel = function (s) { var a = C.ACC_SUBS.filter(function (x) { return x.key === s; })[0]; return a ? a.label : (BR.kind({ sub: s }) || s); };
  var title = P.get('title') || (edit === 'mardi-gras' ? 'Mardi Gras' : q ? 'Search: “' + q + '”' : (TITLES[c] || 'Shop')) + (sub ? '' : '');
  if (sub && !P.get('title')) title = subLabel(sub);

  var base = [], live = false;
  var f = { stock: true, size: null, fam: null, price: null, sub: sub || null };
  var sort = 'featured', shown = 24;
  var PRICE = [{ k: 'u25', l: 'Under $25', a: 0, b: 24.99 }, { k: '25-50', l: '$25 to $50', a: 25, b: 50 }, { k: '50-75', l: '$50 to $75', a: 50.01, b: 75 }, { k: '75p', l: '$75 and up', a: 75.01, b: 1e9 }];

  function snapshotList() {
    if (edit === 'mardi-gras') return BR.all().filter(function (r) { return /mardi|fleur|king cake|pardi|parade/i.test(r.t) || r.tg.indexOf('mardi gras') >= 0; });
    if (q) { var terms = q.toLowerCase().split(/\s+/); return BR.all().filter(function (r) { var hay = (r.t + ' ' + r.tg.join(' ') + ' ' + BR.kind(r) + ' ' + r.colors.join(' ')).toLowerCase(); return terms.every(function (t) { return hay.indexOf(t) >= 0; }); }); }
    if (c === 'on-sale') return BR.all().filter(function (r) { return r.sale; });
    if (SNAP[c]) { var l = BR.col(SNAP[c]); return tag ? l.filter(function (r) { return r.tg.indexOf(tag) >= 0; }) : l; }
    return null;
  }

  function sizesIn(list) {
    var seen = [];
    list.forEach(function (r) { r.sizes.forEach(function (s) { if (seen.indexOf(s) < 0 && s !== 'OS') seen.push(s); }); });
    var std = C.SIZE_ORDER.filter(function (s) { return seen.indexOf(s) >= 0; });
    var other = seen.filter(function (s) { return C.SIZE_ORDER.indexOf(s) < 0 && /^\d+(\.5)?$/.test(s); }).sort(function (a, b) { return a - b; });
    return std.concat(other);
  }
  function pass(r, skip) {
    if (f.stock && !r.av) return false;
    if (skip !== 'sub' && f.sub && r.sub !== f.sub) return false;
    if (skip !== 'size' && f.size && !C.sizeAvailable(r, f.size)) return false;
    if (skip !== 'fam' && f.fam && r.fam.indexOf(f.fam) < 0) return false;
    if (skip !== 'price' && f.price) { var b = PRICE.filter(function (x) { return x.k === f.price; })[0]; if (r.p < b.a || r.p > b.b) return false; }
    return true;
  }
  function chipsFor(key, opts) {
    return opts.map(function (o) {
      var n = BR.dedupe(base.filter(function (r) { var save = f[key]; f[key] = o.v; var ok = pass(r); f[key] = save; return ok; })).length;
      if (!n && f[key] !== o.v) return '';
      return '<button type="button" class="chip" role="radio" aria-checked="' + (f[key] === o.v) + '" data-f="' + key + '" data-v="' + esc(o.v) + '">' + (o.sw ? '<span class="dot" style="background:' + (o.sw === 'print' ? 'repeating-linear-gradient(45deg,#d79aae 0 3px,#fff 3px 6px)' : o.sw) + '"></span>' : '') + esc(o.l) + ' <span class="n">' + n + '</span></button>';
    }).join('');
  }
  function renderFilters() {
    var subs = [];
    base.forEach(function (r) { if (r.sub && r.sub !== 'other' && subs.indexOf(r.sub) < 0) subs.push(r.sub); });
    var html = '<button type="button" class="chip" role="switch" aria-checked="' + f.stock + '" data-toggle="stock">In stock only</button>';
    if (subs.length > 1) html += '<span class="sep"></span>' + chipsFor('sub', subs.map(function (s) { return { v: s, l: subLabel(s) }; }));
    var sz = sizesIn(base);
    if (sz.length > 1) html += '<span class="sep"></span>' + chipsFor('size', sz.map(function (s) { return { v: s, l: (C.SIZE_ORDER.indexOf(s) >= 0 ? C.sizeLabel(s) : 'Size ' + s) }; }));
    html += '<span class="sep"></span>' + chipsFor('fam', C.FAMILIES.map(function (x) { return { v: x.key, l: x.label, sw: x.sw }; }));
    html += '<span class="sep"></span>' + chipsFor('price', PRICE.map(function (x) { return { v: x.k, l: x.l }; }));
    html += '<label class="sr" for="shopSort">Sort</label><select class="sel" id="shopSort"><option value="featured">Featured</option><option value="new">Newest</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select>';
    qs('#filters').innerHTML = html;
    qs('#shopSort').value = sort;
  }
  function render() {
    var list = BR.dedupe(base.filter(function (r) { return pass(r); }), f.size);
    if (sort === 'new') list.sort(function (a, b) { return b.pub - a.pub; });
    if (sort === 'low') list.sort(function (a, b) { return a.p - b.p; });
    if (sort === 'high') list.sort(function (a, b) { return b.p - a.p; });
    if (sort === 'featured') list.sort(function (a, b) { return b.av - a.av; });
    qs('#shopSub').textContent = list.length + ' piece' + (list.length === 1 ? '' : 's') + (f.stock ? ' in stock' : '');
    qs('#shopGrid').innerHTML = list.slice(0, shown).map(function (r) { return BR.card(r, { want: f.size, sizes: '(max-width: 700px) 46vw, (max-width: 1100px) 31vw, 23vw' }); }).join('');
    qs('#shopMore').hidden = list.length <= shown;
    qs('#shopEmpty').innerHTML = list.length ? '' : '<div class="fy-empty"><h3>Nothing matches those filters</h3><p class="muted">Clear a filter to see more, or <button class="link" data-reset>reset them all</button>.</p></div>';
    renderFilters();
  }
  function setLive(ok, at, n) {
    var l = qs('#shopLive');
    if (ok) { l.classList.add('ok'); l.lastChild.textContent = 'Live from bellaroseboutique.com, checked ' + BR.timeLabel(at); }
    else l.lastChild.textContent = 'Stock as of ' + BR.dateLabel(BR.snapshotAt);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.title = title + ' – Bella Rose Boutique (concept)';
    qs('#shopTitle').textContent = title;
    qs('#crumb').textContent = title;
    if (c !== 'dresses' && c !== 'bride') qs('#shopFinder').hidden = true;
    var snap = snapshotList();
    var loadingGrid = function () { qs('#shopGrid').classList.add('loading-grid'); qs('#shopGrid').innerHTML = Array.apply(null, Array(8)).map(function () { return '<article class="card"><div class="ph"></div><div class="meta"><div class="nm">&nbsp;</div></div></article>'; }).join(''); };
    if (snap) { base = snap; render(); setLive(false); } else loadingGrid();
    if (c && !edit && !q) {
      BR.live.collection(c).then(function (res) {
        var list = res.list;
        if (tag) { var keep = res.raw.filter(function (p) { return (p.tags || []).some(function (t) { return t.toLowerCase() === tag; }); }).map(function (p) { return p.handle; }); list = list.filter(function (r) { return keep.indexOf(r.h) >= 0; }); }
        base = list; live = true;
        qs('#shopGrid').classList.remove('loading-grid');
        render(); setLive(true, res.at, list.length);
        if (res.raw.length >= 250) qs('#shopNote').innerHTML = 'Showing the first 250. <a class="link" href="' + C.STORE + '/collections/' + encodeURIComponent(c) + '" target="_blank" rel="noopener">See the full collection</a>';
      }).catch(function () {
        qs('#shopGrid').classList.remove('loading-grid');
        if (snap) { setLive(false); return; }
        qs('#shopGrid').innerHTML = '';
        qs('#shopLive').lastChild.textContent = 'This collection loads live from the shop, and it didn’t answer.';
        qs('#shopEmpty').innerHTML = '<div class="fy-empty"><h3>Couldn’t reach the shop</h3><p class="muted"><a class="link" href="' + C.STORE + '/collections/' + encodeURIComponent(c) + '" target="_blank" rel="noopener">View ' + esc(title) + ' on bellaroseboutique.com</a></p></div>';
      });
    } else if (!snap) { qs('#shopGrid').classList.remove('loading-grid'); qs('#shopGrid').innerHTML = ''; }
    else { setLive(false); }

    document.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-f]'))) { var k = t.getAttribute('data-f'), v = t.getAttribute('data-v'); f[k] = f[k] === v ? null : v; shown = 24; render(); return; }
      if ((t = e.target.closest('[data-toggle="stock"]'))) { f.stock = !f.stock; shown = 24; render(); return; }
      if (e.target.closest('[data-reset]')) { f = { stock: true, size: null, fam: null, price: null, sub: null }; render(); }
    });
    document.addEventListener('change', function (e) { if (e.target.id === 'shopSort') { sort = e.target.value; render(); } });
    qs('#shopMore').addEventListener('click', function () { shown += 24; render(); });
  });
})();
