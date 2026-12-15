/* GiGi's Bham concept — shared storefront UI: header, menus, search, bag, quick view, product cards. */
(function () {
  'use strict';
  var G = window.GG, esc = G.esc, money = G.money;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15 3.5 8.9A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 1.9C20.5 15 12 20.5 12 20.5z"/></svg>';
  var SITE = G.site();

  /* ---------- small helpers ---------- */
  function pUrl(p) { return 'product.html?h=' + encodeURIComponent(p.h); }
  function srcset(src, ws) { return ws.map(function (w) { return G.img(src, w) + ' ' + w + 'w'; }).join(', '); }
  function avail(p) { return p.sz.filter(function (s) { return s.a; }); }
  function stockLine(p) {
    if (!p.inStock) return 'Sold out online';
    var a = avail(p);
    if (p.sz.length === 1) return 'In stock';
    if (a.length === 1) return 'Only ' + G.sizeLabel(a[0]) + ' left';
    if (a.length <= 2) return 'Low stock: ' + a.map(function (s) { return s.l; }).join(', ');
    return a.length + ' sizes in stock';
  }
  var toastT;
  function toast(html) {
    var t = $('#toast'); t.innerHTML = html; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 3600);
  }

  /* ---------- product card ---------- */
  function badges(p) {
    var b = [];
    if (!p.inStock) b.push('<span class="tag tag--ink">Sold out</span>');
    else if (p.final) b.push('<span class="tag tag--cherry">Final sale</span>');
    else if (p.nw || G.isNew(p)) b.push('<span class="tag">New</span>');
    if (p.inStock && p.left === 1 && p.sz.length > 1) b.push('<span class="tag tag--pink">Last size</span>');
    return b.join('');
  }
  function card(p, o) {
    o = o || {};
    var im = p.im[0], alt = p.im[1];
    var h = '<article class="pc" data-h="' + esc(p.h) + '">';
    if (o.rank) h += '<span class="pc__rank" aria-hidden="true">' + o.rank + '</span>';
    h += '<div class="pc__top"><a class="pc__media" href="' + pUrl(p) + '" aria-label="' + esc(p.t) + '">' +
      '<img class="pc__img" src="' + G.img(im.s, 500) + '" srcset="' + srcset(im.s, [300, 500, 800]) + '" sizes="(max-width:860px) 46vw, 300px" alt="' + esc(p.t) + '" loading="lazy" width="' + im.w + '" height="' + im.h + '">' +
      (alt ? '<img class="pc__img pc__img--alt" src="' + G.img(alt.s, 500) + '" alt="" loading="lazy">' : '') +
      '<span class="pc__badges">' + badges(p) + '</span></a>' +
      '<button class="pc__heart" type="button" data-heart="' + esc(p.h) + '" aria-pressed="' + G.inWish(p.h) + '" aria-label="Save ' + esc(p.t) + ' to your wishlist">' + HEART + '</button>';
    if (p.inStock) h += '<div class="pc__quick"><button type="button" data-qadd="' + esc(p.h) + '" aria-label="Quick add ' + esc(p.t) + '">Quick add</button><button type="button" data-qview="' + esc(p.h) + '">Quick view</button></div>';
    h += '</div><div class="pc__body"><span class="pc__brand">' + esc(p.b) + '</span>' +
      '<a class="pc__title" href="' + pUrl(p) + '">' + esc(p.t) + '</a>' +
      '<span class="pc__price">' + money(p.p) + (p.cp ? '<s aria-label="was ' + money(p.cp) + '">' + money(p.cp) + '</s>' : '') + '</span>' +
      (o.sizeNote ? '<span class="pc__stock">' + esc(o.sizeNote) + '</span>' : '<span class="pc__stock">' + stockLine(p) + '</span>') +
      '</div></article>';
    return h;
  }
  function sizeChips(p, attr, sel) {
    return p.sz.map(function (s) {
      return '<button type="button" class="chip' + (s.a ? '' : ' is-out') + (sel === s.k ? ' is-on' : '') + '" ' + attr + '="' + esc(s.k) + '" ' + (s.a ? '' : 'data-out="1" ') +
        'aria-label="Size ' + esc(G.sizeLabel(s)) + (s.a ? '' : ', sold out') + '">' + esc(s.l) + (s.s && s.s !== 'waist' ? '<small>' + esc(s.s) + '</small>' : '') + '</button>';
    }).join('');
  }

  /* ---------- wishlist + bag counters ---------- */
  function counters() {
    var w = G.wish().length, b = G.bagCount();
    $$('[data-wish-n]').forEach(function (e) { e.textContent = w; e.hidden = !w; });
    $$('[data-bag-n]').forEach(function (e) { e.textContent = b; e.hidden = !b; });
    $$('[data-bag-n2]').forEach(function (e) { e.textContent = b ? '(' + b + ')' : ''; });
  }
  function addBag(h, k, quiet) {
    var p = G.product(h); if (!p) return;
    var s = p.sz.filter(function (x) { return x.k === k; })[0];
    if (!s || !s.a) { toast('That size is sold out.'); return false; }
    G.addToBag(h, k, 1); counters(); renderBag();
    if (!quiet) toast('Added ' + esc(p.t) + ', size ' + esc(G.sizeLabel(s)) + '. <a href="cart.html">View bag</a>');
    return true;
  }

  /* ---------- drawers / modal ---------- */
  var lastFocus = null;
  function closeAll() {
    $$('.drawer.is-open,.modal.is-open,.srch.is-open').forEach(function (e) { e.classList.remove('is-open'); e.setAttribute('aria-hidden', 'true'); });
    $('#scrim').classList.remove('is-open'); document.documentElement.style.overflow = '';
    closeMega();
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} } lastFocus = null;
  }
  function open(id) {
    var keep = document.activeElement; closeAll(); lastFocus = keep;
    var el = document.getElementById(id); if (!el) return;
    el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    if (!el.classList.contains('srch')) $('#scrim').classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    var f = el.querySelector('[data-close]'); if (f && !window.matchMedia('(pointer:coarse)').matches) f.focus(); else { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
    return el;
  }
  function modal(html, small) {
    var box = $('#modalBox'); box.className = 'modal__box' + (small ? ' modal__box--sm' : '');
    box.innerHTML = '<button class="x modal__x" data-close aria-label="Close">×</button>' + html;
    open('modal'); box.scrollTop = 0; return box;
  }

  /* ---------- bag drawer ---------- */
  function renderBag() {
    var body = $('#bagBody'), foot = $('#bagFoot'); if (!body) return;
    var lines = G.bagLines();
    if (!lines.length) {
      body.innerHTML = '<div class="empty"><p class="d4">Your bag is empty.</p><p class="muted" style="margin:8px 0 16px">New pieces land most weeks.</p><a class="btn" href="shop.html?new=1">Shop new arrivals</a></div>';
      foot.innerHTML = ''; return;
    }
    var sub = 0;
    body.innerHTML = lines.map(function (l, i) {
      sub += l.total;
      if (l.gift) return '<div class="bl"><div class="bl__gift">' + money(l.amount) + '</div><div><b>GiGi’s gift card</b><div class="small muted">Sent by email</div>' + qty(i, l.q) + '</div><b>' + money(l.total) + '</b></div>';
      return '<div class="bl"><a href="' + pUrl(l.p) + '"><img src="' + G.img(l.p.im[0].s, 200) + '" alt="' + esc(l.p.t) + '" loading="lazy"></a><div><span class="small muted">' + esc(l.p.b) + '</span><br><a class="pc__title" href="' + pUrl(l.p) + '">' + esc(l.p.t) + '</a><div class="small">Size ' + esc(l.s ? G.sizeLabel(l.s) : l.line.k) + '</div>' + qty(i, l.q) + '</div><b>' + money(l.total) + '</b></div>';
    }).join('');
    foot.innerHTML = '<div class="tot"><span>Subtotal</span><b>' + money(sub) + '</b></div><p class="small muted" style="margin:2px 0 12px">Shipping is $12 flat rate by UPS, or pick up in store. You choose at checkout.</p><a class="btn btn--block" href="cart.html">Go to checkout</a>';
  }
  function qty(i, q) { return '<div><span class="qty"><button type="button" data-q="' + i + '" data-d="-1" aria-label="One fewer">–</button><span>' + q + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="One more">+</button></span><button type="button" class="rm" data-rm="' + i + '">Remove</button></div>'; }

  /* ---------- quick view ---------- */
  function quickView(h) {
    var p = G.product(h); if (!p) return;
    var st = { k: avail(p).length === 1 ? avail(p)[0].k : '' };
    function draw() {
      var box = modal('<div class="modal__pad"><div class="split" style="align-items:start">' +
        '<a href="' + pUrl(p) + '" class="stage" style="cursor:pointer;aspect-ratio:4/5"><img src="' + G.img(p.im[0].s, 800) + '" alt="' + esc(p.t) + '"></a>' +
        '<div><span class="muted">' + esc(p.b) + '</span><h2 class="d3" style="margin:4px 0 8px">' + esc(p.t) + '</h2>' +
        '<p class="pdp__price">' + money(p.p) + (p.cp ? '<s>' + money(p.cp) + '</s>' : '') + (p.final ? '<span class="tag tag--cherry">Final sale</span>' : '') + '</p>' +
        '<div class="pdp__sec" style="margin-top:14px"><div class="pdp__row"><b>Size</b><span class="small muted">' + stockLine(p) + '</span></div><div class="sizes">' + sizeChips(p, 'data-qv-size', st.k) + '</div></div>' +
        '<div class="buy"><button class="btn" id="qvAdd" type="button">' + (st.k ? 'Add to bag' : 'Choose a size') + '</button>' +
        '<button class="heartbtn" type="button" data-heart="' + esc(p.h) + '" aria-pressed="' + G.inWish(p.h) + '" aria-label="Save to your wishlist">' + HEART + '</button></div>' +
        '<p style="margin-top:16px"><a class="link" href="' + pUrl(p) + '">See full details</a></p></div></div></div>');
      $$('[data-qv-size]', box).forEach(function (b) { b.onclick = function () { if (b.dataset.out) { toast('That size is sold out. Open the full details to get a back-in-stock email.'); return; } st.k = b.getAttribute('data-qv-size'); draw(); }; });
      $('#qvAdd', box).onclick = function () { if (!st.k) { toast('Choose a size first.'); return; } if (addBag(p.h, st.k)) closeAll(); };
    }
    draw();
  }

  /* ---------- header: announcement, promo, departments ---------- */
  function announce() {
    var a = SITE.announce, el = $('#ann'); if (!el || !a || !a.on || !a.items || !a.items.length) return;
    var i = 0, msg = $('#annMsg'), t;
    function show(n) { i = (n + a.items.length) % a.items.length; msg.textContent = a.items[i]; }
    el.hidden = false; show(0);
    var many = a.items.length > 1; $('#annPrev').hidden = !many; $('#annNext').hidden = !many;
    $('#annPrev').onclick = function () { show(i - 1); stop(); }; $('#annNext').onclick = function () { show(i + 1); stop(); };
    function stop() { clearInterval(t); }
    if (many && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) { t = setInterval(function () { show(i + 1); }, 6000); el.addEventListener('mouseenter', stop); el.addEventListener('focusin', stop); }
  }
  function promo() {
    var m = G.mkt(), el = $('#promoBar'); if (!el) return; var bits = [];
    if (m.banner && m.banner.on && m.banner.text) bits.push('<div class="promo promo--' + esc(m.banner.tone || 'hot') + '">' + (m.banner.href ? '<a href="' + esc(m.banner.href) + '">' + esc(m.banner.text) + '</a>' : esc(m.banner.text)) + '</div>');
    if (m.sale && m.sale.on && m.sale.label) bits.push('<div class="promo promo--cherry"><a href="shop.html?col=sale">' + esc(m.sale.label) + (m.sale.pct ? ' ' + esc(m.sale.pct) + '% off' : '') + '</a></div>');
    el.innerHTML = bits.join('');
  }
  function deptUI() {
    var d = G.dept();
    $$('[data-dept-switch] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.dept === d)); });
  }
  function count(d, test) { return G.products().filter(function (p) { return p.inStock && G.inDept(p, d) && (!test || test(p)); }).length; }

  /* ---------- mega menu ---------- */
  var megaOpen = '';
  function megaHtml(key) {
    var d = key === 'clothing' ? G.dept() : key, name = d ? G.DEPTS[d].name : 'everyone';
    var q = d ? 'd=' + d + '&' : '';
    var groups = [['tops', 'Tops'], ['bottoms', 'Bottoms'], ['dresses', 'Dresses'], ['sets', 'Sets'], ['activewear', 'Activewear'], ['pajamas', 'Pajamas'], ['outerwear', 'Jackets & vests'], ['accessories', 'Accessories']];
    var col1 = '<div><h3>' + (key === 'clothing' ? 'All clothing' + (d ? ', ' + esc(name) : '') : 'Shop ' + esc(name)) + '</h3><div class="mega__list">' +
      (key !== 'clothing' ? '<a href="shop.html?d=' + d + '"><b>Everything in ' + esc(name) + '</b><span>' + count(d) + '</span></a><a href="shop.html?d=' + d + '&new=1">New arrivals<span>' + count(d, function (p) { return p.nw || G.isNew(p); }) + '</span></a>' : '') +
      groups.map(function (g) { var n = count(d, function (p) { return p.g === g[0]; }); return n ? '<a href="shop.html?' + q + 'g=' + g[0] + '">' + g[1] + '<span>' + n + '</span></a>' : ''; }).join('') +
      (function () { var n = count(d, function (p) { return p.dn; }); return n ? '<a href="shop.html?' + q + 'col=denim">Denim<span>' + n + '</span></a>' : ''; })() + '</div></div>';
    var types = ['tops', 'sweaters', 'sweatshirts', 'skirts', 'shorts', 'pants', 'jeans', 'dresses'];
    var col2 = '<div><h3>By type</h3><div class="mega__list">' + types.map(function (c) { var n = count(d, function (p) { return p.c === c; }); return n ? '<a href="shop.html?' + q + 'c=' + c + '">' + G.CATS[c] + '<span>' + n + '</span></a>' : ''; }).join('') + '</div></div>';
    var col3 = '<div>';
    if (d) {
      var sf = G.SIZE_FILTERS[d === 'tween' ? 'tween' : 'junior'];
      col3 += '<h3>Shop ' + esc(name) + ' by size</h3><div class="mega__sizes">' + sf.map(function (s) { return '<a class="chip" href="shop.html?d=' + d + '&size=' + s[0] + '&stock=1">' + s[1] + (s[2] ? '<small>' + s[2] + '</small>' : '') + '</a>'; }).join('') + '</div><p class="small muted" style="margin:10px 0 18px">Shows only what’s in stock in that size.</p>';
    } else col3 += '<h3>Who are you shopping for?</h3><div class="mega__sizes" style="margin-bottom:18px"><a class="chip" href="shop.html?d=tween">Tween 7–16</a><a class="chip" href="shop.html?d=junior">Juniors</a><a class="chip" href="shop.html?d=women">Women’s</a></div>';
    col3 += '<h3>By occasion</h3><div class="mega__sizes">' + ['school', 'gameday', 'special', 'holiday', 'cozy', 'vacation'].map(function (o) { return '<a class="chip" href="shop.html?' + q + 'occ=' + o + '">' + G.OCCS[o] + '</a>'; }).join('') + '</div></div>';
    var of = G.outfits().filter(function (o) { return !d || o.dept === (d === 'women' ? 'junior' : d); })[megaOpen === 'junior' ? 1 : 0];
    var col4 = of ? '<a class="mega__feat" href="looks.html#' + esc(of.id) + '"><img src="' + G.img(of.img, 600) + '" alt="Outfit: ' + esc(of.name) + '" loading="lazy"><b>Shop the look</b></a>' : '';
    return col1 + col2 + col3 + col4;
  }
  function closeMega() { var m = $('#mega'); if (!m) return; m.classList.remove('is-open'); megaOpen = ''; $$('[data-mega]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }
  function toggleMega(key, btn) {
    var m = $('#mega'); if (megaOpen === key) { closeMega(); return; }
    megaOpen = key; m.innerHTML = megaHtml(key); m.classList.add('is-open');
    $$('[data-mega]').forEach(function (b) { b.setAttribute('aria-expanded', String(b === btn)); });
  }
  function mobileNav() {
    var el = $('#mnav'); if (!el) return;
    function sect(d) {
      var sf = G.SIZE_FILTERS[d === 'tween' ? 'tween' : 'junior'], q = 'd=' + d + '&';
      var links = [['Everything', 'shop.html?d=' + d], ['New arrivals', 'shop.html?d=' + d + '&new=1'], ['Tops', 'shop.html?' + q + 'g=tops'], ['Bottoms', 'shop.html?' + q + 'g=bottoms'], ['Dresses', 'shop.html?' + q + 'g=dresses'], ['Denim', 'shop.html?' + q + 'col=denim'], ['Sets', 'shop.html?' + q + 'g=sets'], ['Activewear', 'shop.html?' + q + 'g=activewear'], ['Pajamas', 'shop.html?' + q + 'g=pajamas'], ['Jackets & vests', 'shop.html?' + q + 'g=outerwear']];
      return '<details><summary>' + G.DEPTS[d].name + '</summary><div class="mnav__sizes">' + sf.map(function (s) { return '<a class="chip" href="shop.html?d=' + d + '&size=' + s[0] + '&stock=1">' + s[1] + '</a>'; }).join('') + '</div>' + links.map(function (l) { return '<a href="' + l[1] + '">' + l[0] + '</a>'; }).join('') + '</details>';
    }
    el.innerHTML = '<a href="shop.html?new=1">New</a>' + sect('tween') + sect('junior') + sect('women') +
      '<a href="gameday.html">Game Day</a><a href="brands.html">Brands</a><a href="shop.html?g=accessories">Accessories</a><a href="shop.html?col=sale" style="color:var(--cherry)">Sale</a>' +
      '<a href="looks.html">Shop the look</a><a href="lookbook.html">Lookbook</a><a href="style-finder.html">Style Finder</a>' +
      '<details><summary>More</summary><a href="gift-cards.html">Gift cards</a><a href="wishlist.html">Wishlist</a><a href="account.html">Your account</a><a href="visit.html">Visit our store</a><a href="about.html">About GiGi’s</a><a href="shipping-returns.html">Shipping and returns</a><a href="faq.html">Questions</a><a href="contact.html">Contact</a></details>';
  }

  /* ---------- search ---------- */
  function search(q, list) {
    var toks = q.toLowerCase().split(/\s+/).filter(Boolean); if (!toks.length) return [];
    return (list || G.products()).map(function (p) {
      var hay = (p.t + ' ' + p.b + ' ' + G.CATS[p.c] + ' ' + p.c + ' ' + p.col.join(' ') + ' ' + (p.d === 'junior' ? 'juniors junior ladies womens women' : p.d) + ' ' + p.occ.map(function (o) { return G.OCCS[o]; }).join(' ')).toLowerCase();
      var score = 0;
      for (var i = 0; i < toks.length; i++) { var t = toks[i].replace(/s$/, ''); if (hay.indexOf(t) === -1) return null; score += p.t.toLowerCase().indexOf(t) > -1 ? 3 : 1; }
      if (p.inStock) score += 1; if (p.bs != null) score += 1;
      return { p: p, s: score };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.p; });
  }
  function searchUI() {
    var inp = $('#srchIn'), res = $('#srchRes'), sug = $('#srchSug');
    var pop = [['Sweaters', 'shop.html?c=sweaters'], ['Dresses', 'shop.html?g=dresses'], ['Lulu Mac', 'shop.html?brand=Lulu%20Mac'], ['Pleat', 'shop.html?brand=Pleat'], ['Game day', 'gameday.html'], ['Pajamas', 'shop.html?g=pajamas'], ['Denim', 'shop.html?col=denim'], ['Christmas', 'shop.html?col=christmas']];
    sug.innerHTML = '<span class="small muted" style="align-self:center">Popular:</span>' + pop.map(function (s) { return '<a class="chip" href="' + s[1] + '">' + s[0] + '</a>'; }).join('');
    function run() {
      var q = inp.value.trim();
      if (q.length < 2) { res.innerHTML = ''; return; }
      var r = search(q), d = G.dept(), mine = d ? r.filter(function (p) { return G.inDept(p, d); }) : r, show = (mine.length ? mine : r);
      var brands = (G.meta.brands || []).filter(function (b) { return b.n.toLowerCase().indexOf(q.toLowerCase()) > -1; }).slice(0, 4);
      if (!r.length) { res.innerHTML = '<div class="empty"><p class="d4">Nothing matches “' + esc(q) + '”.</p><p class="muted" style="margin-top:6px">Try a color, a brand or a type of clothing, like “pink sweater”.</p></div>'; return; }
      res.innerHTML = (brands.length ? '<div class="srch__sug">' + brands.map(function (b) { return '<a class="chip" href="shop.html?brand=' + encodeURIComponent(b.n) + '">Brand: ' + esc(b.n) + '<small>' + b.c + '</small></a>'; }).join('') + '</div>' : '') +
        '<p class="muted" style="margin:6px 0 14px">' + show.length + ' result' + (show.length === 1 ? '' : 's') + (d && mine.length ? ' in ' + G.DEPTS[d].name : '') + '</p>' +
        '<div class="grid">' + show.slice(0, 8).map(function (p) { return card(p); }).join('') + '</div>' +
        (show.length > 8 ? '<div class="more"><a class="btn" href="shop.html?q=' + encodeURIComponent(q) + '">See all ' + show.length + ' results</a></div>' : '');
    }
    var t; inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(run, 120); });
    $('#searchBtn').onclick = function () { open('srch'); setTimeout(function () { inp.focus(); }, 60); };
  }

  /* ---------- global clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-heart],[data-qadd],[data-qsize],[data-qview],[data-close],[data-q],[data-rm],[data-mega],[data-dept],[data-open]');
    if (!t) { if (megaOpen && !e.target.closest('#mega')) closeMega(); var openSz = $('.pc__sizes'); if (openSz && !e.target.closest('.pc__sizes')) openSz.remove(); return; }
    if (t.hasAttribute('data-heart')) {
      e.preventDefault(); var h = t.getAttribute('data-heart'), on = G.toggleWish(h);
      $$('[data-heart="' + (window.CSS && CSS.escape ? CSS.escape(h) : h) + '"]').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
      counters(); toast(on ? 'Saved to your wishlist. <a href="wishlist.html">See your list</a>' : 'Removed from your wishlist.');
      document.dispatchEvent(new CustomEvent('gg:wish'));
    } else if (t.hasAttribute('data-qadd')) {
      e.preventDefault(); var p = G.product(t.getAttribute('data-qadd')), cardEl = t.closest('.pc'), old = $('.pc__sizes'); if (old) old.remove();
      var a = avail(p); if (a.length === 1) { addBag(p.h, a[0].k); return; }
      var pre = cardEl.getAttribute('data-size'); if (pre && a.some(function (s) { return s.k === pre; })) { addBag(p.h, pre); return; }
      var box = document.createElement('div'); box.className = 'pc__sizes'; box.innerHTML = '<b>Pick a size</b>' + p.sz.filter(function (s) { return s.a; }).map(function (s) { return '<button type="button" class="chip" data-qsize="' + esc(s.k) + '" data-qh="' + esc(p.h) + '" aria-label="Add size ' + esc(G.sizeLabel(s)) + '">' + esc(s.l) + '</button>'; }).join('');
      $('.pc__top', cardEl).appendChild(box); var f = box.querySelector('button'); if (f) f.focus();
    } else if (t.hasAttribute('data-qsize')) {
      e.preventDefault(); addBag(t.getAttribute('data-qh'), t.getAttribute('data-qsize')); var b = t.closest('.pc__sizes'); if (b) b.remove();
    } else if (t.hasAttribute('data-qview')) { e.preventDefault(); quickView(t.getAttribute('data-qview')); }
    else if (t.hasAttribute('data-close')) { closeAll(); }
    else if (t.hasAttribute('data-q')) { var bg = G.bag(), i = +t.dataset.q; bg[i].q += +t.dataset.d; if (bg[i].q < 1) bg.splice(i, 1); G.saveBag(bg); counters(); renderBag(); document.dispatchEvent(new CustomEvent('gg:bag')); }
    else if (t.hasAttribute('data-rm')) { var b2 = G.bag(); b2.splice(+t.dataset.rm, 1); G.saveBag(b2); counters(); renderBag(); document.dispatchEvent(new CustomEvent('gg:bag')); }
    else if (t.hasAttribute('data-mega')) { toggleMega(t.getAttribute('data-mega'), t); }
    else if (t.hasAttribute('data-dept') && t.closest('[data-dept-switch]')) { G.setDept(t.dataset.dept); deptUI(); closeMega(); document.dispatchEvent(new CustomEvent('gg:dept', { detail: t.dataset.dept })); }
    else if (t.hasAttribute('data-open')) { e.preventDefault(); open(t.getAttribute('data-open')); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); var s = $('.pc__sizes'); if (s) s.remove(); } });

  /* ---------- boot ---------- */
  function boot() {
    announce(); promo(); deptUI(); mobileNav(); searchUI(); counters(); renderBag();
    $('#scrim').onclick = closeAll;
    $('#menuBtn').onclick = function () { open('menuDrawer'); };
    $('#bagBtn').onclick = function () { open('bagDrawer'); };
    var st = SITE.store;
    $$('[data-store-addr]').forEach(function (e) { e.innerHTML = esc(st.addr1) + '<br>' + esc(st.addr2); });
    $$('[data-store-phone]').forEach(function (e) { e.textContent = st.phone; e.href = 'tel:+1' + st.phone.replace(/\D/g, ''); });
    $$('[data-ps-link]').forEach(function (e) { e.hidden = !(SITE.personalShopping && SITE.personalShopping.on); });
    var here = location.pathname.split('/').pop() || 'index.html';
    $$('.nav__a[href]').forEach(function (a) { if (a.getAttribute('href').split('?')[0] === here && here !== 'shop.html') a.classList.add('is-here'); });
    if (G.previewDraft) { // keep the draft flag while staff click around the preview
      $$('a[href]').forEach(function (a) { var h = a.getAttribute('href'); if (/^[a-z-]+\.html/.test(h) && h.indexOf('admin.html') !== 0 && h.indexOf('preview=draft') === -1) a.setAttribute('href', h.replace(/(\.html)(\?)?/, function (m, a1, q) { return a1 + '?preview=draft' + (q ? '&' : ''); })); });
    }
  }
  window.GGUI = { $: $, $$: $$, card: card, sizeChips: sizeChips, toast: toast, open: open, closeAll: closeAll, modal: modal, quickView: quickView, addBag: addBag, counters: counters, renderBag: renderBag, search: search, pUrl: pUrl, avail: avail, stockLine: stockLine, HEART: HEART, site: SITE, srcset: srcset };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
