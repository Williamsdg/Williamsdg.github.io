/* THE WOOD COMMERCE — storefront core: header, drawers, product cards, cart, wishlist,
   quick view and search. Everything is simulated in the browser. In production the catalogue,
   stock, cart, checkout, customer accounts and orders come from Shopify. */
(function () {
  'use strict';
  var W = window.Wood, S = window.WoodSite, esc = W.esc, C = 'commerce';
  var ROOT = document.body.dataset.root || '';
  var $ = function (id) { return document.getElementById(id); };
  var HEART = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20.5S3.5 15 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 6-8.5 11.5-8.5 11.5z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';

  function st() { return W.get(C); }
  function byId(id) { return st().products.filter(function (p) { return p.id === id; })[0]; }
  function url(p) { return ROOT + p; }
  function purl(p) { return ROOT + 'product/?id=' + encodeURIComponent(p.id); }

  /* ---------- availability ---------- */
  function avail(p) {
    var s = st(), d = W.dropOf(s, p), ds = d ? W.dropState(d) : '', n = W.stock(p);
    if (ds === 'upcoming') return { state: 'soon', label: 'Drops ' + W.fmtDate(d.date, { weekday: 'short', month: 'short', day: 'numeric' }), drop: d };
    if (n <= 0) return { state: 'out', label: 'Sold out' };
    if (!p.variants && n === 1) return { state: 'one', label: 'One of one' };
    if (n <= 2) return { state: 'low', label: 'Only ' + n + ' left' };
    return { state: 'in', label: 'In stock' };
  }
  function sizeLabel(p) {
    if (p.variants) return p.variants.map(function (v) { return v.size; }).join(', ');
    return p.size || '';
  }
  function sizesOf(p) { return p.variants ? p.variants.map(function (v) { return v.size; }) : (p.size ? [p.size] : []); }
  function maxFor(p, size) { if (p.variants) { var v = p.variants.filter(function (x) { return x.size === size; })[0]; return v ? +v.qty || 0 : 0; } return +p.qty || 0; }

  /* ---------- product card ---------- */
  function badges(p, a) {
    var b = [];
    if (a.state === 'soon') b.push('<span class="pill pill--solid">' + esc(a.label) + '</span>');
    else if (a.state !== 'out') {
      if (W.isNew(p)) b.push('<span class="pill pill--red">New</span>');
      if (a.state === 'one') b.push('<span class="pill pill--yellow">One of one</span>');
      if (a.state === 'low') b.push('<span class="pill pill--yellow">' + esc(a.label) + '</span>');
    }
    if (p.compareAt && p.compareAt > p.price && a.state !== 'out') b.push('<span class="pill pill--turf">Marked down</span>');
    return b.join('');
  }
  function card(p) {
    var a = avail(p), wished = W.shopper.get().wishlist.indexOf(p.id) >= 0, out = a.state === 'out';
    var meta = [p.variants ? 'Sizes ' + sizeLabel(p) : (p.size && p.size !== 'One size' ? 'Size ' + p.size : p.size), p.cond !== 'New' ? p.cond : ''].filter(Boolean).join(' / ');
    return '<article class="pc' + (out ? ' pc--out' : '') + '" data-pid="' + esc(p.id) + '">' +
      '<div class="pc__media"><a class="pc__pic" href="' + purl(p) + '" tabindex="-1" aria-hidden="true"><img src="' + W.src(p.imgs[0], true) + '" alt="" loading="lazy">' + (p.imgs[1] ? '<img class="alt" src="' + W.src(p.imgs[1], true) + '" alt="" loading="lazy">' : '') + (out ? '<span class="pc__out"><span>Sold out</span></span>' : '') + '</a>' +
      '<div class="pc__badges">' + badges(p, a) + '</div>' +
      '<button class="pc__wish" type="button" data-wish="' + esc(p.id) + '" aria-pressed="' + wished + '" aria-label="' + (wished ? 'Remove from' : 'Save to') + ' wishlist: ' + esc(p.title) + '">' + HEART + '</button>' +
      '<button class="pc__quick" type="button" data-quick="' + esc(p.id) + '">Quick view</button></div>' +
      '<div class="pc__b"><a class="pc__t" href="' + purl(p) + '">' + esc(p.title) + '</a>' + (meta ? '<span class="pc__m">' + esc(meta) + '</span>' : '') +
      '<div class="pc__p"><span class="hangtag' + (out ? ' hangtag--sold' : '') + '">' + W.money(p.price) + '</span>' + (p.compareAt && p.compareAt > p.price ? '<span class="pc__was">' + W.money(p.compareAt) + '</span>' : '') + '</div></div></article>';
  }
  function cards(list) { return list.map(card).join(''); }

  /* ---------- wishlist ---------- */
  function toggleWish(id) {
    var on;
    W.shopper.set(function (s) { var i = s.wishlist.indexOf(id); if (i >= 0) { s.wishlist.splice(i, 1); on = false; } else { s.wishlist.unshift(id); on = true; } });
    var p = byId(id);
    W.toast(on ? 'Saved to your wishlist.' : 'Removed from your wishlist.', on);
    [].forEach.call(document.querySelectorAll('[data-wish="' + id + '"]'), function (b) { b.setAttribute('aria-pressed', on); if (p) b.setAttribute('aria-label', (on ? 'Remove from' : 'Save to') + ' wishlist: ' + p.title); });
    return on;
  }

  /* ---------- cart ---------- */
  function lines() {
    return W.shopper.get().cart.map(function (l) {
      var p = byId(l.pid); if (!p) return null;
      var max = W.buyable(st(), p) ? maxFor(p, l.size) : 0;
      return { key: l.pid + '|' + l.size, p: p, size: l.size, qty: Math.min(l.qty, Math.max(max, 0)), want: l.qty, max: max };
    }).filter(Boolean);
  }
  function count() { return lines().reduce(function (a, l) { return a + l.qty; }, 0); }
  function add(pid, size, qty) {
    var p = byId(pid); if (!p) return false;
    if (!W.buyable(st(), p)) { W.toast('That piece cannot be added right now.'); return false; }
    if (p.variants && !size) { W.toast('Pick a size first.'); return false; }
    size = size || p.size || '';
    var max = maxFor(p, size), have = 0;
    W.shopper.get().cart.forEach(function (l) { if (l.pid === pid && l.size === size) have = l.qty; });
    if (have + (qty || 1) > max) { W.toast(max <= 1 ? 'There is only one of these, and it is already in your cart.' : 'Only ' + max + ' of these are left.'); openCart(); return false; }
    W.shopper.set(function (s) { var l = s.cart.filter(function (x) { return x.pid === pid && x.size === size; })[0]; if (l) l.qty += (qty || 1); else s.cart.push({ pid: pid, size: size, qty: qty || 1 }); });
    return true;
  }
  function setQty(key, n) { W.shopper.set(function (s) { s.cart = s.cart.map(function (l) { if (l.pid + '|' + l.size === key) l.qty = n; return l; }).filter(function (l) { return l.qty > 0; }); }); }
  function shipRate(ls) { var small = ['Tee', 'Snapback', 'Care', 'Collectible']; return ls.every(function (l) { return small.indexOf(l.p.type) >= 0; }) ? 8 : 12; }
  function findCode(code) { return (st().promos.codes || []).filter(function (c) { return c.active && c.code === String(code || '').toUpperCase().trim(); })[0]; }
  function totals(method) {
    var ls = lines().filter(function (l) { return l.qty > 0; }), sub = ls.reduce(function (a, l) { return a + l.qty * l.p.price; }, 0);
    var c = findCode(W.shopper.get().code), disc = 0;
    if (c) disc = c.type === 'percent' ? Math.round(sub * c.value) / 100 : Math.min(sub, c.value);
    var ship = !ls.length ? 0 : (method === 'pickup' ? 0 : shipRate(ls));
    return { lines: ls, sub: sub, code: c || null, discount: disc, ship: ship, total: Math.max(0, sub - disc) + ship };
  }
  function lineHtml(l) {
    var gone = l.max <= 0;
    return '<div class="cx-line" data-key="' + esc(l.key) + '"><a href="' + purl(l.p) + '"><img src="' + W.src(l.p.imgs[0], true) + '" alt=""></a><div>' +
      '<a class="cx-line__t" href="' + purl(l.p) + '">' + esc(l.p.title) + '</a>' +
      '<div class="cx-line__m">' + esc([l.size ? (l.p.variants ? l.size : 'Size ' + l.size) : '', l.p.cond].filter(Boolean).join(' / ')) + '</div>' +
      (gone ? '<div class="cx-line__m" style="color:var(--red-press);font-weight:800">Sold while it sat in your cart</div>' : (!l.p.variants && l.max === 1 ? '<div class="cx-line__m">One of one</div>' : '')) +
      '<div class="cx-line__r">' + (gone ? '<span></span>' : '<div class="cx-qty" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="One fewer">-</button><span>' + l.qty + '</span><button type="button" data-q="1" aria-label="One more"' + (l.qty >= l.max ? ' disabled' : '') + '>+</button></div>') + '<b>' + W.money(l.qty * l.p.price) + '</b></div>' +
      '<button class="cx-rm" type="button" data-rm>Remove</button></div></div>';
  }
  function bindLines(host) {
    host.addEventListener('click', function (e) {
      var row = e.target.closest('.cx-line'); if (!row) return;
      var key = row.dataset.key, l = lines().filter(function (x) { return x.key === key; })[0]; if (!l) return;
      if (e.target.closest('[data-rm]')) { setQty(key, 0); W.toast('Removed from your cart.'); }
      var q = e.target.closest('[data-q]'); if (q) setQty(key, Math.max(0, Math.min(l.max, l.qty + (+q.dataset.q))));
    });
  }

  /* ---------- drawers ---------- */
  var scrim, cartEl, navEl, lastFocus;
  function drawer(side, title, id) {
    var d = document.createElement('aside');
    d.className = 'cx-drawer cx-drawer--' + side; d.id = id; d.setAttribute('aria-label', title); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="cx-drawer__h"><h2>' + esc(title) + '</h2><button class="cx-x" type="button" data-close aria-label="Close">X</button></div><div class="cx-drawer__b"></div><div class="cx-drawer__f" hidden></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeAll(); });
    return d;
  }
  function open(d) { closeAll(true); lastFocus = document.activeElement; scrim.classList.add('open'); d.classList.add('open'); document.documentElement.style.overflow = 'hidden'; d.querySelector('[data-close]').focus(); }
  function closeAll(silent) {
    [].forEach.call(document.querySelectorAll('.cx-drawer.open,.cx-qv.open,.cx-search.open'), function (x) { x.classList.remove('open'); });
    scrim.classList.remove('open'); document.documentElement.style.overflow = '';
    var nb = $('navBtn'); if (nb) nb.setAttribute('aria-expanded', 'false');
    if (!silent && lastFocus && lastFocus.focus) { lastFocus.focus(); lastFocus = null; }
  }
  function paintCart() {
    var t = totals('ship'), ls = lines(), b = cartEl.querySelector('.cx-drawer__b'), f = cartEl.querySelector('.cx-drawer__f');
    if (!ls.length) { b.innerHTML = '<div class="cx-empty"><b>Your cart is empty</b><p>Vintage moves fast. Start with what just came in.</p><a class="btn btn--red" href="' + url('new/') + '">Shop new arrivals</a></div>'; f.hidden = true; return; }
    b.innerHTML = ls.map(lineHtml).join('');
    f.hidden = false;
    f.innerHTML = '<div class="cx-tot"><div><span>Subtotal</span><b>' + W.money(t.sub) + '</b></div></div><p class="cx-secure">Shipping or local pickup is chosen at checkout.</p><a class="btn btn--red btn--block" href="' + url('checkout/') + '">Check out</a><a class="btn btn--paper btn--block" href="' + url('cart/') + '">View cart</a>';
  }
  function openCart() { paintCart(); open(cartEl); }
  function paintCounts() {
    var n = count(), w = W.shopper.get().wishlist.length;
    var c = $('cartN'), wn = $('wishN');
    if (c) { c.hidden = !n; c.textContent = n; $('cartBtn').setAttribute('aria-label', 'Open your cart, ' + n + (n === 1 ? ' item' : ' items')); }
    if (wn) { wn.hidden = !w; wn.textContent = w; }
  }

  /* ---------- quick view ---------- */
  var qv;
  function buyBox(p, ctxId) {
    var a = avail(p), html = '';
    if (p.variants) {
      html += '<div><p class="tag" style="margin-bottom:6px">' + (p.cats.indexOf('hats') >= 0 || p.type === 'Deck' ? 'Choose one' : 'Size') + '</p><div class="cx-opts" role="radiogroup" aria-label="Options">' + p.variants.map(function (v, i) {
        var off = (+v.qty || 0) <= 0;
        return '<label><input type="radio" name="opt-' + ctxId + '" value="' + esc(v.size) + '"' + (off ? ' disabled' : '') + '><span>' + esc(v.size) + '</span></label>';
      }).join('') + '</div></div>';
    }
    var cls = a.state === 'out' ? ' cx-stockline--out' : (a.state === 'low' || a.state === 'one') ? ' cx-stockline--low' : '';
    var text = a.state === 'soon' ? a.label + ' at ' + new Date(a.drop.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) :
      a.state === 'out' ? 'Sold out' : a.state === 'one' ? 'One of one. When it is gone, it is gone.' : a.state === 'low' ? a.label : W.stock(p) + ' in stock';
    html += '<p class="cx-stockline' + cls + '" data-stockline><i></i>' + esc(text) + '</p>';
    if (a.state === 'soon') {
      html += '<div class="cx-notify"><b>Not on sale yet.</b><span>Leave your email and we will tell you the minute this drop goes live.</span><form class="cx-inline" data-notify="' + esc(p.id) + '" data-drop="' + esc(a.drop.id) + '" novalidate><input type="email" name="email" aria-label="Email address" placeholder="you@example.com" autocomplete="email" inputmode="email"><button class="btn btn--sm" type="submit">Tell me</button></form><p class="cx-form-msg" role="status"></p></div>';
    } else if (a.state === 'out') {
      html += p.restock ? '<div class="cx-notify"><b>Sold out for now.</b><span>This one gets made again. Leave your email for a heads up when it is back.</span><form class="cx-inline" data-notify="' + esc(p.id) + '" novalidate><input type="email" name="email" aria-label="Email address" placeholder="you@example.com" autocomplete="email" inputmode="email"><button class="btn btn--sm" type="submit">Tell me</button></form><p class="cx-form-msg" role="status"></p></div>'
        : '<div class="cx-notify"><b>This one found a home.</b><span>Vintage pieces are one of one, so it will not be restocked. New pieces go up every week.</span><a class="btn btn--sm btn--paper" style="justify-self:start" href="' + url('new/') + '">See what just came in</a></div>';
    }
    var wished = W.shopper.get().wishlist.indexOf(p.id) >= 0;
    html += '<div class="cx-buy"><button class="btn btn--red btn--block" type="button" data-add="' + esc(p.id) + '"' + (W.buyable(st(), p) ? '' : ' disabled') + '>' + (a.state === 'out' ? 'Sold out' : a.state === 'soon' ? 'Not released yet' : 'Add to cart') + '</button><button class="pc__wish" type="button" data-wish="' + esc(p.id) + '" aria-pressed="' + wished + '" aria-label="' + (wished ? 'Remove from' : 'Save to') + ' wishlist: ' + esc(p.title) + '">' + HEART + '</button></div>';
    return html;
  }
  function openQuick(id) {
    var p = byId(id); if (!p) return;
    qv.querySelector('.cx-qv__box').innerHTML = '<button class="cx-x" type="button" data-close aria-label="Close">X</button><div class="cx-qv__pic"><img src="' + W.src(p.imgs[0]) + '" alt="' + esc(p.title) + '"></div><div class="cx-qv__b"><h2>' + esc(p.title) + '</h2><div class="pc__p"><span class="hangtag" style="font-size:1.3rem">' + W.money(p.price) + '</span>' + (p.compareAt && p.compareAt > p.price ? '<span class="pc__was">' + W.money(p.compareAt) + '</span>' : '') + '</div>' +
      '<p>' + esc(p.desc) + '</p><p class="pc__m">' + esc([p.type, p.era, p.cond].filter(Boolean).join(' / ')) + (!p.variants && p.size ? ' / Size ' + esc(p.size) : '') + '</p>' + buyBox(p, 'qv') +
      '<a class="ulink" style="font-weight:800;justify-self:start" href="' + purl(p) + '">See full details</a><p class="sample">Sample listing</p></div>';
    lastFocus = document.activeElement; closeAll(true); scrim.classList.add('open'); qv.classList.add('open'); document.documentElement.style.overflow = 'hidden'; qv.querySelector('[data-close]').focus();
  }

  /* ---------- search ---------- */
  var searchEl;
  function searchList(q) {
    q = q.trim().toLowerCase(); if (!q) return [];
    var terms = q.split(/\s+/);
    return st().products.filter(function (p) { var hay = [p.title, p.type, p.era, p.cond, p.desc, p.cats.join(' '), sizeLabel(p)].join(' ').toLowerCase(); return terms.every(function (t) { return hay.indexOf(t) >= 0; }); });
  }
  function paintSearch(q) {
    var res = searchEl.querySelector('.cx-search__res'), list = searchList(q);
    if (!q.trim()) { res.innerHTML = '<p class="cx-search__hint">Try one of these</p><div class="cx-quick">' + ['Alabama', 'Tee', 'Jordan', 'Snapback', 'Hoodie', 'Jacket', 'XL'].map(function (t) { return '<button class="cx-chip" type="button" data-term="' + t + '">' + t + '</button>'; }).join('') + '</div>'; return; }
    res.innerHTML = list.length ? '<p class="cx-search__hint">' + list.length + (list.length === 1 ? ' piece' : ' pieces') + ' for "' + esc(q) + '"</p><div class="cx-grid cx-grid--4">' + cards(list.slice(0, 16)) + '</div>' : '<div class="cx-empty"><b>Nothing for "' + esc(q) + '"</b><p>Try a team, a brand, a size or a kind of piece.</p></div>';
  }
  function openSearch() { lastFocus = document.activeElement; closeAll(true); searchEl.classList.add('open'); document.documentElement.style.overflow = 'hidden'; var i = searchEl.querySelector('input'); i.value = ''; paintSearch(''); i.focus(); }

  /* ---------- small forms ---------- */
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function formMsg(form, text, bad) { var m = form.parentElement.querySelector('.cx-form-msg'); if (m) { m.textContent = text; m.classList.toggle('bad', !!bad); } }
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.matches('[data-newsletter]')) {
      e.preventDefault(); var v = f.email.value.trim();
      if (!validEmail(v)) { formMsg(f, 'Enter an email address like name@example.com.', true); f.email.focus(); return; }
      W.set(C, function (s) { if (s.subscribers.indexOf(v) < 0) s.subscribers.push(v); });
      f.reset(); formMsg(f, 'You are on the list. Demo only: no email was sent.');
    }
    if (f.matches('[data-notify]')) {
      e.preventDefault(); var em = f.email.value.trim();
      if (!validEmail(em)) { formMsg(f, 'Enter an email address like name@example.com.', true); f.email.focus(); return; }
      W.set(C, function (s) { s.notify.push({ id: W.uid(), pid: f.dataset.notify || '', dropId: f.dataset.drop || '', email: em, at: new Date().toISOString() }); });
      W.shopper.set(function (s) { s.alerts = s.alerts || []; s.alerts.push({ pid: f.dataset.notify || '', dropId: f.dataset.drop || '', email: em }); });
      f.reset(); formMsg(f, 'Done. We will email you. Demo only: no email was sent.');
    }
  });

  /* ---------- global clicks ---------- */
  document.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wish]'); if (w) { e.preventDefault(); toggleWish(w.dataset.wish); return; }
    var q = e.target.closest('[data-quick]'); if (q) { e.preventDefault(); openQuick(q.dataset.quick); return; }
    var a = e.target.closest('[data-add]');
    if (a) {
      var p = byId(a.dataset.add), scope = a.closest('.cx-qv__b,.cx-info') || document, size = '';
      if (p && p.variants) { var r = scope.querySelector('.cx-opts input:checked'); if (!r) { W.toast('Pick ' + (p.type === 'Deck' || p.cats.indexOf('hats') >= 0 ? 'one' : 'a size') + ' first.'); var f1 = scope.querySelector('.cx-opts input:not(:disabled)'); if (f1) f1.focus(); return; } size = r.value; }
      if (add(a.dataset.add, size, 1)) { openCart(); }
      return;
    }
    var term = e.target.closest('[data-term]'); if (term) { var inp = searchEl.querySelector('input'); inp.value = term.dataset.term; paintSearch(inp.value); inp.focus(); return; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });

  /* ---------- recently viewed ---------- */
  function seen(id) { W.shopper.set(function (s) { s.recent = [id].concat(s.recent.filter(function (x) { return x !== id; })).slice(0, 10); }); }
  function paintRecent(exclude) {
    var wrap = $('recentWrap'), host = $('recent'); if (!wrap || !host) return;
    var list = W.shopper.get().recent.filter(function (id) { return id !== exclude; }).map(byId).filter(Boolean).slice(0, 8);
    wrap.hidden = !list.length; host.innerHTML = cards(list);
  }

  /* ---------- chrome ---------- */
  function chrome() {
    var s = st(), b = s.business, pr = s.promos.banner, an = s.site.announce;
    var phrases = []; if (pr.on && pr.text) phrases.push(pr.text); if (an.on && an.text) phrases.push(an.text);
    $('promo').hidden = !phrases.length; if (phrases.length) S.tape($('promo'), phrases);
    var ig = b.social.instagram; if ($('ftIg')) { $('ftIg').hidden = !ig; if (ig) $('ftIg').href = ig; }
    $('ftBiz').textContent = (b.name || 'The Wood') + ', ' + (b.sampleInfo ? [b.city, b.state].filter(Boolean).join(', ') : W.addressLine(b));
    var here = location.pathname.replace(/index\.html$/, '');
    [].forEach.call(document.querySelectorAll('.cx-nav a'), function (a) { var u = new URL(a.href, location.href); if (u.pathname === here && !a.closest('.cx-mega')) a.setAttribute('aria-current', 'page'); });
    paintCounts();
  }

  function init() {
    scrim = document.createElement('div'); scrim.className = 'cx-scrim'; scrim.addEventListener('click', function () { closeAll(); }); document.body.appendChild(scrim);
    cartEl = drawer('r', 'Your cart', 'drawerCart'); bindLines(cartEl.querySelector('.cx-drawer__b'));
    navEl = drawer('l', 'Menu', 'drawerNav');
    var cols = [['new/', 'New arrivals'], ['shop/', 'Shop all'], ['vintage/', 'Vintage clothing'], ['streetwear/', 'Streetwear'], ['hats/', 'Hats'], ['sneakers/', 'Sneakers'], ['skate/', 'Skate']];
    navEl.querySelector('.cx-drawer__b').innerHTML = '<nav class="cx-dnav" aria-label="Menu">' + cols.map(function (c) { return '<a href="' + url(c[0]) + '">' + c[1] + '</a>'; }).join('') + '<h3>More</h3><div class="sm"><a href="' + url('drops/') + '">The drops</a><a href="' + url('community/') + '">Events and community</a><a href="' + url('about/') + '">About</a><a href="' + url('contact/') + '">Contact</a><a href="' + url('account/') + '">Your account</a><a href="' + url('wishlist/') + '">Wishlist</a><a href="' + url('shipping/') + '">Shipping and returns</a><a href="' + url('faq/') + '">FAQ</a></div></nav>';
    qv = document.createElement('div'); qv.className = 'cx-qv'; qv.setAttribute('role', 'dialog'); qv.setAttribute('aria-modal', 'true'); qv.setAttribute('aria-label', 'Quick view');
    qv.innerHTML = '<div class="cx-qv__bg" data-close></div><div class="cx-qv__box"></div>'; document.body.appendChild(qv);
    qv.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeAll(); });
    searchEl = document.createElement('div'); searchEl.className = 'cx-search'; searchEl.setAttribute('role', 'dialog'); searchEl.setAttribute('aria-modal', 'true'); searchEl.setAttribute('aria-label', 'Search the shop');
    searchEl.innerHTML = '<div class="cx-search__bar"><label class="sr" for="searchIn">Search the shop</label><input id="searchIn" type="search" placeholder="Search the shop" autocomplete="off"><button class="cx-x" type="button" data-close aria-label="Close search">X</button></div><div class="cx-search__res"></div>';
    document.body.appendChild(searchEl);
    searchEl.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeAll(); });
    searchEl.querySelector('input').addEventListener('input', function (e) { paintSearch(e.target.value); });
    $('cartBtn').addEventListener('click', openCart);
    $('searchBtn').addEventListener('click', openSearch);
    $('navBtn').addEventListener('click', function () { open(navEl); $('navBtn').setAttribute('aria-expanded', 'true'); });
    W.shopper.on(function () { paintCounts(); if (cartEl.classList.contains('open')) paintCart(); });
    W.on(C, function () { chrome(); if (cartEl.classList.contains('open')) paintCart(); });
    chrome();
    S.dock({ label: 'Commerce concept', links: [{ href: url('admin/'), text: 'Owner dashboard', short: 'Dashboard' }, { href: url('../essential/'), text: 'Essential concept', short: 'Essential' }, { href: url('../'), text: 'Proposal' }] });
  }

  window.Shop = { st: st, byId: byId, url: url, purl: purl, avail: avail, card: card, cards: cards, sizeLabel: sizeLabel, sizesOf: sizesOf, maxFor: maxFor, buyBox: buyBox,
    lines: lines, count: count, add: add, setQty: setQty, totals: totals, findCode: findCode, lineHtml: lineHtml, bindLines: bindLines, openCart: openCart,
    seen: seen, paintRecent: paintRecent, validEmail: validEmail, formMsg: formMsg, toggleWish: toggleWish, HEART: HEART, closeAll: closeAll, C: C };
  init();
})();
