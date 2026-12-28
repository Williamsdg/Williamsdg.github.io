/* Product page. The buy box is a real Shopify-style form (action /cart/add, name="id", name="quantity"),
   so a theme port keeps the same markup; in this concept the submit is caught and added to the demo bag. */
(function () {
  'use strict';
  var $ = LF.$, $$ = LF.$$, esc = LF.esc, D = LF.D;
  var p = LF.byH[LF.param('h') || ''];
  if (!p) {
    $('[data-pdp]').hidden = true;
    $('[data-missing]').hidden = false;
    document.title = 'Not found | The Local Findery';
    return;
  }
  var v = LF.byV[+LF.param('v')] && LF.byV[+LF.param('v')][0] === p ? LF.byV[+LF.param('v')][1] : LF.defaultV(p);
  var imgs = p.im.slice(), cur = v[5] || 0, qty = 1, desc = null;
  var brand = LF.brand(p), cat = LF.CAT[p.k];

  document.title = p.t + ' | The Local Findery';
  var md = document.querySelector('meta[name="description"]');

  /* breadcrumbs */
  $('[data-crumbs]').innerHTML = '<li><a href="index.html">Home</a></li><li><a href="shop.html">Shop</a></li>' +
    (cat ? '<li><a href="shop.html?c=' + p.k + '">' + esc(cat.label) + '</a></li>' : '') +
    '<li aria-current="page">' + esc(p.t) + '</li>';

  /* ---------- gallery ---------- */
  function gallery() {
    var g = $('[data-gallery]');
    if (!imgs.length) { g.innerHTML = '<div class="pdp-stage">' + LF.noimg + '</div>'; return; }
    g.innerHTML =
      '<div class="pdp-stage"><div class="pdp-badges">' + LF.badges(p) + '</div>' +
      '<div class="pdp-track" data-track tabindex="0" aria-label="Photos of ' + esc(p.t) + '">' +
      imgs.map(function (im, i) {
        return '<figure class="pdp-slide"><img src="' + LF.img(im, 1000) + '" srcset="' + LF.img(im, 600) + ' 600w, ' + LF.img(im, 1000) + ' 1000w, ' + LF.img(im, 1400) + ' 1400w" sizes="(max-width:900px) 100vw, 640px" alt="' + esc(p.t) + (imgs.length > 1 ? ', photo ' + (i + 1) + ' of ' + imgs.length : '') + '"' + (i ? ' loading="lazy"' : '') + ' decoding="async"></figure>';
      }).join('') + '</div>' +
      (imgs.length > 1 ? '<div class="pdp-dots" aria-hidden="true">' + imgs.map(function (x, i) { return '<i' + (i === cur ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' : '') + '</div>' +
      (imgs.length > 1 ? '<div class="pdp-thumbs">' + imgs.map(function (im, i) {
        return '<button type="button" class="thumb" data-img="' + i + '" aria-label="Show photo ' + (i + 1) + '" aria-current="' + (i === cur) + '"><img src="' + LF.img(im, 160) + '" alt=""></button>';
      }).join('') + '</div>' : '');
    var tr = $('[data-track]');
    if (cur) tr.scrollLeft = tr.clientWidth * cur;
    var st;
    tr.addEventListener('scroll', function () {
      clearTimeout(st);
      st = setTimeout(function () {
        var i = Math.round(tr.scrollLeft / tr.clientWidth);
        if (i !== cur) { cur = i; marks(); }
      }, 60);
    }, { passive: true });
    tr.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
  }
  function marks() {
    $$('.pdp-dots i').forEach(function (d, i) { d.classList.toggle('on', i === cur); });
    $$('.pdp-thumbs .thumb').forEach(function (b, i) { b.setAttribute('aria-current', i === cur); });
  }
  function go(i) {
    var tr = $('[data-track]');
    if (!tr) return;
    cur = Math.max(0, Math.min(imgs.length - 1, i));
    tr.scrollTo({ left: tr.clientWidth * cur, behavior: LF.reduced() ? 'auto' : 'smooth' });
    marks();
  }

  /* ---------- buy box ---------- */
  function goodFor() {
    var chips = p.r.map(function (r) { return '<a class="chip" href="shop.html?r=' + r + '">' + esc(LF.REC[r].label) + '</a>'; })
      .concat(p.o.map(function (o) { return '<a class="chip" href="shop.html?o=' + o + '">' + esc(LF.OCC[o].label) + '</a>'; }));
    return chips.length ? '<div class="pdp-good"><h2 class="pdp-sub">Good for</h2><div class="pdp-chips">' + chips.join('') + '</div></div>' : '';
  }
  function info() {
    var ok = v && v[4];
    var savings = v[3] && v[3] > v[2] ? '<span class="pdp-save">You save ' + LF.money(v[3] - v[2]) + '</span>' : '';
    var local = p.l > -1 ? '<p class="pdp-local">' + LF.icon('store') + '<span>From <a href="shop.html?l=' + p.l + '">' + esc(D.locals[p.l].label) + '</a>, a local vendor at the shop</span></p>' : '';
    $('[data-info]').innerHTML =
      (brand ? '<a class="pdp-brand" href="' + (p.b > -1 ? 'shop.html?b=' + p.b : 'shop.html?q=' + encodeURIComponent(brand)) + '">' + esc(brand) + '</a>' : '') +
      '<h1 class="pdp-t">' + esc(p.t) + '</h1>' +
      '<div class="pdp-price price" data-price>' + LF.priceHtml(p, v) + savings + '</div>' +
      (p.pre ? '<p class="pdp-pre">' + LF.icon('cal') + '<span>Pre-order. It ships when the supplier releases it.</span></p>' : '') +
      local +
      '<form class="pdp-form" action="/cart/add" method="post" data-form>' +
      '<input type="hidden" name="id" value="' + v[0] + '" data-vid>' +
      LF.optionsHtml(p, v, 'data-opt') +
      '<div class="buy-row">' +
      '<span class="qty" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="One fewer">' + LF.icon('minus') + '</button><input name="quantity" type="number" inputmode="numeric" min="1" max="99" value="' + qty + '" aria-label="Quantity" data-pqty><button type="button" data-q="1" aria-label="One more">' + LF.icon('plus') + '</button></span>' +
      '<button class="btn pdp-add" type="submit" data-add-main ' + (ok ? '' : 'disabled') + '>' + (ok ? LF.icon('bagplus') + 'Add to bag' : 'Sold out') + '</button>' +
      '<button class="wish-btn" type="button" data-wish="' + esc(p.h) + '" aria-pressed="' + LF.wish.has(p.h) + '" aria-label="Save ' + esc(p.t) + ' to your wishlist">' + LF.icon('heart') + '</button>' +
      '</div></form>' +
      (ok ? '<a class="pdp-gb" href="gift-bag.html?add=' + encodeURIComponent(p.h) + ':' + v[0] + '" data-gb>' + LF.icon('gift') + '<span><b>Start a gift bag with this</b><span>Set a budget and add a few things to go with it.</span></span>' + LF.icon('chev') + '</a>' : '') +
      LF.factsHtml(p) +
      '<div class="pdp-desc"><h2 class="pdp-sub">About it</h2><div class="desc" data-desc>' + (desc ? descHtml(desc) : '<span class="muted">Loading the details…</span>') + '</div></div>' +
      goodFor();
    bar();
  }
  function descHtml(t) {
    t = String(t).trim();
    if (!t) return '<span class="muted">The shop has not written a description for this one yet.</span>';
    return esc(t).replace(/(^|\n)\s*[•·\-•]\s*/g, '$1• ');
  }
  function bar() {
    $('[data-bar-img]').innerHTML = imgs.length ? '<img src="' + LF.img(imgs[v[5] || 0] || imgs[0], 120) + '" alt="">' : '';
    $('[data-bar-t]').textContent = p.t;
    $('[data-bar-p]').innerHTML = LF.priceHtml(p, v);
    var b = $('[data-bar-add]');
    b.disabled = !v[4];
    b.innerHTML = v[4] ? LF.icon('bagplus') + 'Add to bag' : 'Sold out';
  }

  function add(fromEl) {
    if (!v[4]) return;
    var q = Math.max(1, Math.min(99, parseInt($('[data-pqty]').value, 10) || 1));
    LF.cart.add(v[0], q);
    LF.fly(fromEl || $('.pdp-stage img'), LF.img(imgs[cur] || imgs[0] || '', 160));
    LF.toast(LF.icon('check') + '<span>Added ' + (q > 1 ? q + ' × ' : '') + esc(p.t) + (v[1] ? ' (' + esc(v[1]) + ')' : '') + '</span><button type="button" data-open="cart">View bag</button>');
  }

  /* ---------- events ---------- */
  document.addEventListener('submit', function (e) {
    if (!e.target.matches('[data-form]')) return;
    e.preventDefault();
    add($('.pdp-stage .pdp-slide:nth-child(' + (cur + 1) + ') img'));
  });
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-img]'))) { go(+t.getAttribute('data-img')); return; }
    if ((t = e.target.closest('[data-opt]'))) {
      var sel = (v[1] || '').split(' / ');
      sel[+t.getAttribute('data-opt')] = t.getAttribute('data-val');
      var nv = LF.findV(p, sel);
      if (nv) {
        v = nv;
        history.replaceState(null, '', '?h=' + encodeURIComponent(p.h) + '&v=' + v[0]);
        qty = Math.max(1, parseInt($('[data-pqty]').value, 10) || 1);
        info();
        var btn = $('[data-opt="' + t.getAttribute('data-opt') + '"][data-val="' + CSS.escape(t.getAttribute('data-val')) + '"]');
        if (btn) btn.focus({ preventScroll: true });
        if (v[5] != null && v[5] !== cur && imgs[v[5]]) go(v[5]);
      }
      return;
    }
    if ((t = e.target.closest('[data-q]'))) {
      var inp = $('[data-pqty]');
      inp.value = Math.max(1, Math.min(99, (parseInt(inp.value, 10) || 1) + +t.getAttribute('data-q')));
      return;
    }
    if (e.target.closest('[data-bar-add]')) { add($('[data-bar-img] img')); return; }
  });

  /* sticky bar on phones once the main button scrolls away */
  var barEl = $('[data-bar]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      var main = $('[data-add-main]');
      var gone = en[0] && !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      barEl.classList.toggle('on', !!gone);
      if (gone) { barEl.removeAttribute('inert'); barEl.setAttribute('aria-hidden', 'false'); }
      else { barEl.setAttribute('inert', ''); barEl.setAttribute('aria-hidden', 'true'); }
    });
    var watch = function () { var m = $('[data-add-main]'); if (m) { io.disconnect(); io.observe(m); } };
    var origInfo = info;
    info = function () { origInfo(); watch(); };
  }

  /* ---------- rails ---------- */
  function rails() {
    var ex = {}; ex[p.h] = 1;
    var pairs = LF.pairs({ cats: [p.k], exclude: ex, n: 8, rec: p.r.indexOf('her') > -1 ? 'her' : (p.r[0] || '') });
    if (pairs.length >= 3) {
      $('[data-rail-pairs]').id = 'rail-pairs';
      $('[data-rail-pairs]').innerHTML = pairs.map(function (x) { return LF.card(x); }).join('');
      $('[data-railnav-pairs]').innerHTML = LF.railNavHtml('rail-pairs', 'pairings');
      $('[data-pairs-sec]').hidden = false;
    }
    var more, label, link;
    if (p.b > -1) {
      more = LF.filter({ b: [p.b] }).filter(function (x) { return x.h !== p.h && x.im.length; });
      label = 'More from ' + D.brands[p.b].label; link = 'shop.html?b=' + p.b;
    }
    if (!more || more.length < 4) {
      more = LF.filter({ c: [p.k] }).filter(function (x) { return x.h !== p.h && x.im.length && !pairs.some(function (y) { return y.h === x.h; }); });
      label = 'More ' + (cat ? cat.label.toLowerCase() : 'gifts'); link = 'shop.html?c=' + p.k;
    }
    if (more.length >= 3) {
      $('[data-more-h]').textContent = label;
      $('[data-more-link]').href = link;
      $('[data-more-link]').textContent = 'See all ' + LF.plural(more.length + 1, 'piece');
      $('[data-rail-more]').id = 'rail-more';
      $('[data-rail-more]').innerHTML = more.slice(0, 10).map(function (x) { return LF.card(x); }).join('');
      $('[data-railnav-more]').innerHTML = LF.railNavHtml('rail-more', 'pieces');
      $('[data-more-sec]').hidden = false;
    }
    LF.railNav(document);
  }

  gallery(); info(); rails();
  LF.details(p.h).then(function (d) {
    desc = d && d.d != null ? d.d : '';
    var el = $('[data-desc]'); if (el) el.innerHTML = descHtml(desc);
    if (md && desc) md.setAttribute('content', desc.replace(/\s+/g, ' ').slice(0, 155));
    if (d && d.im && d.im.length > imgs.length) { imgs = d.im; gallery(); bar(); }
  });
})();
