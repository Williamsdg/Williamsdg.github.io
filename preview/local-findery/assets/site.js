/* The Local Findery concept: shared storefront script.
   Data: window.LF_DATA (built from their public Shopify catalog by prep.py).
   Cart lines are Shopify variant ids + quantities, so the same store maps 1:1
   onto Shopify's AJAX cart (/cart/add.js {items:[{id,quantity}]}) or a cart permalink. */
(function () {
  'use strict';
  var D = window.LF_DATA;
  var LF = window.LF = {};
  var P = D.products;
  LF.D = D; LF.P = P;
  LF.byH = Object.create(null);
  LF.byV = Object.create(null);
  P.forEach(function (p) {
    LF.byH[p.h] = p;
    p.v.forEach(function (v) { LF.byV[v[0]] = [p, v]; });
  });
  LF.CAT = {}; D.cats.forEach(function (c) { LF.CAT[c.key] = c; });
  LF.REC = {}; D.recs.forEach(function (r) { LF.REC[r.key] = r; });
  LF.OCC = {}; D.occs.forEach(function (o) { LF.OCC[o.key] = o; });
  LF.FREE_SHIP = 9900;
  LF.STORE_URL = 'https://shopthelocalfindery.com';

  /* ---------------- utils ---------------- */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  LF.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  LF.money = function (c) { return '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  LF.money0 = function (c) { return c % 100 ? LF.money(c) : '$' + (c / 100).toLocaleString('en-US'); };
  LF.img = function (path, w) {
    if (!path) return '';
    var u = /^https?:/.test(path) ? path : D.cdn + path;
    return u + (u.indexOf('?') > -1 ? '&' : '?') + 'width=' + w;
  };
  LF.pimg = function (p, w, i) { return p.im && p.im.length ? LF.img(p.im[i || 0] || p.im[0], w) : ''; };
  LF.icon = function (n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  LF.il = function (n, cls) { return '<svg class="il ' + (cls || '') + '" viewBox="0 0 48 48" aria-hidden="true"><use href="#il-' + n + '"/></svg>'; };
  LF.$ = function (s, r) { return (r || document).querySelector(s); };
  LF.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  LF.param = function (k) { return new URLSearchParams(location.search).get(k); };
  LF.plural = function (n, one, many) { return n.toLocaleString('en-US') + ' ' + (n === 1 ? one : (many || one + 's')); };
  LF.reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  LF.shardOf = function (h) {
    var x = 0;
    for (var i = 0; i < h.length; i++) x = (Math.imul(x, 31) + h.charCodeAt(i)) >>> 0;
    return x % 8;
  };
  function store(key, def) {
    return {
      get: function () { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? def() : v; } catch (e) { return def(); } },
      set: function (v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} emit(key); }
    };
  }
  var subs = [];
  function emit(what) { subs.forEach(function (fn) { try { fn(what); } catch (e) { console.error(e); } }); }
  LF.on = function (fn) { subs.push(fn); };
  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('lf_') === 0) emit(e.key); });

  /* ---------------- product helpers ---------------- */
  LF.avail = function (p) { return p.v.filter(function (v) { return v[4]; }); };
  LF.defaultV = function (p) {
    var a = LF.avail(p);
    var best = a[0];
    a.forEach(function (v) { if (v[2] < best[2]) best = v; });
    return best;
  };
  LF.multi = function (p) { return LF.avail(p).length > 1; };
  LF.brand = function (p) {
    if (p.b >= 0) return D.brands[p.b].label;
    if (p.l >= 0) return D.locals[p.l].label;
    return '';
  };
  LF.vTitle = function (p, v) { return v && v[1] ? v[1] : ''; };
  LF.priceHtml = function (p, v) {
    if (v) {
      return v[3] ? '<span class="sale">' + LF.money(v[2]) + '</span><s>' + LF.money(v[3]) + '</s><span class="sr"> was ' + LF.money(v[3]) + '</span>' : LF.money(v[2]);
    }
    var from = p.hi > p.p ? '<span class="from">from</span>' : '';
    if (p.c) return from + '<span class="sale">' + LF.money(p.p) + '</span><s>' + LF.money(p.c) + '</s>';
    return from + LF.money(p.p);
  };
  LF.isNew = function (p) { return p.d <= 21; };
  /* household refills and cleaning supplies are real stock, but they are not what a gift shelf leads with */
  var NOT_GIFTY = /detergent|glamorous wash|gallon|laundry|cleaner|dryer sheet|stain remover|mop soap|scent booster|wool dryer|refill|replacement|multi-surface/i;
  LF.giftable = function (p) { return p.im && p.im.length && p.k !== 'giftcard' && !NOT_GIFTY.test(p.t); };
  LF.badges = function (p) {
    var b = [];
    if (p.s) b.push('<span class="badge badge--sale">Sale</span>');
    if (p.pre) b.push('<span class="badge badge--pre">Pre-order</span>');
    else if (LF.isNew(p)) b.push('<span class="badge badge--new">New</span>');
    return b.join('');
  };
  var NOIMG = '<span class="noimg">' + '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#il-box"/></svg></span>';
  LF.noimg = NOIMG;

  LF.card = function (p, o) {
    o = o || {};
    var t = LF.esc(p.t), href = 'product.html?h=' + encodeURIComponent(p.h);
    var wished = LF.wish.has(p.h);
    var media = p.im && p.im.length
      ? '<img src="' + LF.pimg(p, 400) + '" srcset="' + LF.pimg(p, 300) + ' 300w, ' + LF.pimg(p, 400) + ' 400w, ' + LF.pimg(p, 600) + ' 600w" sizes="(max-width:760px) 46vw, 280px" alt="' + t + '" loading="lazy" decoding="async" width="400" height="400">'
      : NOIMG;
    var brand = LF.brand(p);
    return '<article class="pc" data-h="' + LF.esc(p.h) + '"><div class="pc-top">' +
      '<a class="pc-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + media + '</a>' +
      '<div class="pc-badges">' + LF.badges(p) + '</div>' +
      '<button class="pc-wish" type="button" data-wish="' + LF.esc(p.h) + '" aria-pressed="' + wished + '" aria-label="Save ' + t + ' to your wishlist">' + LF.icon('heart') + '</button>' +
      '<div class="pc-quick"><button class="btn" type="button" data-qv="' + LF.esc(p.h) + '">Quick view</button></div></div>' +
      '<div class="pc-body">' + (brand ? '<span class="pc-brand">' + LF.esc(brand) + '</span>' : '') +
      '<a class="pc-title" href="' + href + '">' + t + '</a>' +
      '<div class="pc-foot"><span class="pc-price price">' + LF.priceHtml(p) + '</span>' +
      (o.noAdd ? '' : '<button class="pc-add" type="button" data-add="' + LF.esc(p.h) + '" aria-label="' + (LF.multi(p) ? 'Choose options for ' : 'Add to bag: ') + t + '">' + LF.icon('bagplus') + '</button>') +
      '</div></div>' + (o.extra || '') + '</article>';
  };

  /* ---------------- filtering, sorting, search ---------------- */
  function inAny(arr, wanted) { for (var i = 0; i < wanted.length; i++) if (arr.indexOf(wanted[i]) > -1) return true; return false; }
  LF.norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[®™]/g, '').replace(/[^a-z0-9$ ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  P.forEach(function (p) { p._n = LF.norm(p.t + ' ' + LF.brand(p) + ' ' + (LF.CAT[p.k] ? LF.CAT[p.k].label : '')); });
  LF.filter = function (f, list) {
    f = f || {};
    var toks = f.q ? LF.norm(f.q).split(' ').filter(Boolean) : null;
    return (list || P).filter(function (p) {
      if (f.c && f.c.length && f.c.indexOf(p.k) < 0) return false;
      if (f.r && f.r.length && !inAny(p.r, f.r)) return false;
      if (f.o && f.o.length && !inAny(p.o, f.o)) return false;
      if (f.b && f.b.length && f.b.indexOf(p.b) < 0) return false;
      if (f.l && f.l.length && f.l.indexOf(p.l) < 0) return false;
      if (f.min != null && p.p < f.min) return false;
      if (f.max != null && p.p > f.max) return false;
      if (f.sale && !p.s) return false;
      if (f.isNew && !LF.isNew(p)) return false;
      if (f.pre && !p.pre) return false;
      if (f.img && !(p.im && p.im.length)) return false;
      if (toks) { for (var i = 0; i < toks.length; i++) if (p._n.indexOf(toks[i]) < 0) return false; }
      return true;
    });
  };
  LF.sort = function (list, key) {
    var a = list.slice();
    var idx = function (p) { return p._i; };
    if (key === 'new') a.sort(function (x, y) { return x.d - y.d || idx(x) - idx(y); });
    else if (key === 'price-asc') a.sort(function (x, y) { return x.p - y.p; });
    else if (key === 'price-desc') a.sort(function (x, y) { return y.p - x.p; });
    else if (key === 'az') a.sort(function (x, y) { return x.t.localeCompare(y.t); });
    return a;
  };
  P.forEach(function (p, i) { p._i = i; });
  LF.search = function (q, n) {
    var toks = LF.norm(q).split(' ').filter(Boolean);
    if (!toks.length) return [];
    var res = [];
    P.forEach(function (p) {
      var s = 0, tn = LF.norm(p.t);
      for (var i = 0; i < toks.length; i++) {
        var t = toks[i];
        if (p._n.indexOf(t) < 0) { s = -1; break; }
        s += tn.indexOf(t) === 0 ? 6 : (tn.indexOf(' ' + t) > -1 ? 4 : 2);
      }
      if (s > 0) res.push([s + (p.bs ? 3 : 0) + (p.im.length ? 1 : 0), p]);
    });
    res.sort(function (a, b) { return b[0] - a[0] || a[1]._i - b[1]._i; });
    return res.slice(0, n || 60).map(function (x) { return x[1]; });
  };

  /* complementary picks: what tends to round out a gift with the given categories */
  LF.COMP = {
    jewelry: ['bath', 'candles', 'treats'], bath: ['candles', 'treats', 'jewelry'], candles: ['treats', 'bath', 'home'],
    treats: ['candles', 'home', 'bath'], kids: ['treats', 'kids', 'bath'], home: ['treats', 'candles', 'paper'],
    wear: ['jewelry', 'bath', 'treats'], paper: ['treats', 'candles', 'bath'], giftcard: ['treats', 'candles', 'bath']
  };
  LF.pairs = function (ctx) {
    var have = ctx.cats || [], ex = ctx.exclude || {}, max = ctx.max == null ? Infinity : ctx.max, n = ctx.n || 4;
    var want = [];
    have.forEach(function (c) { (LF.COMP[c] || []).forEach(function (k) { if (want.indexOf(k) < 0 && have.indexOf(k) < 0) want.push(k); }); });
    (have.length ? have : []).forEach(function (c) { (LF.COMP[c] || []).forEach(function (k) { if (want.indexOf(k) < 0) want.push(k); }); });
    if (!want.length) want = ['treats', 'candles', 'bath', 'jewelry'];
    var out = [], used = {};
    var pool = P.filter(function (p) { return p.im.length && !ex[p.h] && p.p <= max && p.k !== 'giftcard' && (!ctx.rec || p.r.indexOf(ctx.rec) > -1); });
    if (pool.length < n && ctx.rec) pool = P.filter(function (p) { return p.im.length && !ex[p.h] && p.p <= max && p.k !== 'giftcard'; });
    var round = 0;
    while (out.length < n && round < 6) {
      for (var i = 0; i < want.length && out.length < n; i++) {
        var k = want[i];
        var cand = pool.filter(function (p) { return p.k === k && !used[p.h]; });
        var pick = cand[round] || cand[0];
        if (pick && !used[pick.h]) { used[pick.h] = 1; out.push(pick); }
      }
      round++;
    }
    return out;
  };

  /* occasions in calendar order from today */
  var OCC_WIN = {
    valentines: [[1, 2], [2, 14], 'Feb 14'], easter: [[3, 1], [4, 20], 'Spring'], mothers: [[4, 15], [5, 10], 'May'],
    summer: [[6, 1], [7, 31], 'June to August'], gameday: [[8, 20], [11, 30], 'Football season'],
    fall: [[9, 1], [11, 27], 'September to November'], christmas: [[11, 1], [12, 25], 'Dec 25'], birthday: [null, null, 'Any day of the year']
  };
  LF.occWhen = function (k) { return OCC_WIN[k] ? OCC_WIN[k][2] : ''; };
  LF.occOrder = function (today) {
    today = today || new Date();
    var y = today.getFullYear();
    return D.occs.map(function (o) {
      var w = OCC_WIN[o.key];
      if (!w || !w[0]) return { o: o, days: 9999, now: false };
      var s = new Date(y, w[0][0] - 1, w[0][1]), e = new Date(y, w[1][0] - 1, w[1][1], 23, 59);
      if (today > e) { s = new Date(y + 1, w[0][0] - 1, w[0][1]); e = new Date(y + 1, w[1][0] - 1, w[1][1], 23, 59); }
      var now = today >= s && today <= e;
      return { o: o, days: now ? 0 : Math.round((s - today) / 864e5), now: now };
    }).sort(function (a, b) { return a.days - b.days; });
  };

  /* ---------------- stores ---------------- */
  var cartS = store('lf_cart_v1', function () { return []; });
  LF.cart = {
    lines: function () { return cartS.get().filter(function (l) { return LF.byV[l.v]; }); },
    add: function (vid, q) {
      var L = cartS.get(), f = null;
      L.forEach(function (l) { if (l.v === vid) f = l; });
      if (f) f.q = Math.min(99, f.q + (q || 1)); else L.push({ v: vid, q: q || 1 });
      cartS.set(L);
    },
    set: function (vid, q) {
      var L = cartS.get().map(function (l) { if (l.v === vid) l.q = Math.max(0, Math.min(99, q)); return l; }).filter(function (l) { return l.q > 0; });
      cartS.set(L);
    },
    remove: function (vid) { cartS.set(cartS.get().filter(function (l) { return l.v !== vid; })); },
    clear: function () { cartS.set([]); },
    detailed: function () {
      return LF.cart.lines().map(function (l) { var pv = LF.byV[l.v]; return { p: pv[0], v: pv[1], q: l.q, total: pv[1][2] * l.q }; });
    },
    count: function () { return LF.cart.lines().reduce(function (s, l) { return s + l.q; }, 0); },
    subtotal: function () { return LF.cart.detailed().reduce(function (s, l) { return s + l.total; }, 0); },
    /* the same lines, in the two shapes a Shopify theme uses */
    shopifyItems: function () { return { items: LF.cart.lines().map(function (l) { return { id: l.v, quantity: l.q }; }) }; },
    permalink: function () { return LF.STORE_URL + '/cart/' + LF.cart.lines().map(function (l) { return l.v + ':' + l.q; }).join(','); }
  };
  var wishS = store('lf_wish_v1', function () { return []; });
  LF.wish = {
    list: function () { return wishS.get().filter(function (h) { return LF.byH[h]; }); },
    has: function (h) { return wishS.get().indexOf(h) > -1; },
    toggle: function (h) { var L = wishS.get(), i = L.indexOf(h); if (i > -1) L.splice(i, 1); else L.unshift(h); wishS.set(L); return i < 0; },
    remove: function (h) { wishS.set(wishS.get().filter(function (x) { return x !== h; })); },
    clear: function () { wishS.set([]); }
  };
  var gbS = store('lf_giftbag_v1', function () { return { budget: 5000, rec: '', items: [] }; });
  LF.gb = {
    get: function () {
      var s = gbS.get();
      s.items = (s.items || []).filter(function (i) { return LF.byV[i.v]; });
      if (!(s.budget > 0)) s.budget = 5000;
      return s;
    },
    set: function (s) { gbS.set(s); },
    add: function (h, vid) { var s = LF.gb.get(); s.items.push({ h: h, v: vid }); LF.gb.set(s); },
    total: function (s) { s = s || LF.gb.get(); return s.items.reduce(function (t, i) { return t + LF.byV[i.v][1][2]; }, 0); }
  };

  /* ---------------- toast + fly ---------------- */
  var toastT;
  LF.toast = function (html, ms) {
    var t = LF.$('#toast');
    if (!t) return;
    t.innerHTML = html;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, ms || 3400);
  };
  LF.bump = function () {
    var b = LF.$('.bag-btn');
    if (!b) return;
    b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
    var c = b.querySelector('.count');
    if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  };
  LF.fly = function (fromEl, src) {
    var to = LF.$('.bag-btn');
    if (!fromEl || !to || LF.reduced() || !src) { LF.bump(); return; }
    var a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (!a.width || b.bottom < 0) { LF.bump(); return; }
    var f = document.createElement('div');
    f.className = 'fly';
    f.innerHTML = '<img alt="" src="' + src + '">';
    var s = Math.min(a.width, a.height, 120);
    f.style.width = f.style.height = s + 'px';
    f.style.left = (a.left + a.width / 2 - s / 2) + 'px';
    f.style.top = (a.top + a.height / 2 - s / 2) + 'px';
    document.body.appendChild(f);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        f.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.18) rotate(-12deg)';
        f.style.opacity = '.3';
      });
    });
    setTimeout(function () { f.remove(); LF.bump(); }, 720);
  };

  LF.addToCart = function (p, v, q, fromEl) {
    LF.cart.add(v[0], q || 1);
    LF.fly(fromEl, LF.pimg(p, 160, v[5] || 0));
    var vt = v[1] ? ' (' + LF.esc(v[1]) + ')' : '';
    LF.toast(LF.icon('check') + '<span>Added ' + LF.esc(p.t) + vt + ' to your bag</span><button type="button" data-open="cart">View bag</button>');
  };

  /* ---------------- layers ---------------- */
  var openId = null, opener = null;
  LF.open = function (id, from) {
    if (openId && openId !== id) LF.close(true);
    var el = document.getElementById(id);
    if (!el) return;
    opener = from || document.activeElement;
    openId = id;
    if (id === 'cart') renderCart();
    if (id === 'mnav') renderMnav();
    if (id === 'search') renderSearch('');
    el.removeAttribute('inert');
    el.setAttribute('aria-hidden', 'false');
    el.classList.add('on');
    if (id !== 'search') LF.$('#scrim').classList.add('on');
    else LF.$('#scrim').classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    LF.$$('[aria-controls="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    setTimeout(function () {
      var f = id === 'search' ? LF.$('#q') : el.querySelector('[data-autofocus]') || el.querySelector('button, a, input, select');
      if (f) f.focus({ preventScroll: true });
    }, 60);
  };
  LF.close = function (silent) {
    if (!openId) return;
    var el = document.getElementById(openId);
    el.classList.remove('on');
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('inert', '');
    LF.$$('[aria-controls="' + openId + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    LF.$('#scrim').classList.remove('on');
    document.documentElement.style.overflow = '';
    var o = opener; openId = null; opener = null;
    if (!silent && o && o.focus && document.contains(o)) o.focus({ preventScroll: true });
  };
  LF.isOpen = function () { return openId; };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (openId) LF.close(); closeMega(); }
    if (e.key === 'Tab' && openId) {
      var el = document.getElementById(openId);
      var f = LF.$$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', el).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------------- cart drawer ---------------- */
  LF.lineHtml = function (l, o) {
    o = o || {};
    var p = l.p, v = l.v, href = 'product.html?h=' + encodeURIComponent(p.h) + '&v=' + v[0];
    var im = p.im.length ? '<img src="' + LF.pimg(p, 160, v[5] || 0) + '" alt="" loading="lazy">' : NOIMG;
    return '<div class="line" data-v="' + v[0] + '">' +
      '<a class="line-img" href="' + href + '" tabindex="-1" aria-hidden="true">' + im + '</a>' +
      '<div><a class="line-t" href="' + href + '">' + LF.esc(p.t) + '</a>' +
      (v[1] ? '<div class="line-v">' + LF.esc(v[1]) + '</div>' : '') +
      '<div class="line-v price">' + LF.priceHtml(p, v) + ' each</div>' +
      (p.pre ? '<div class="line-v"><span class="badge badge--pre">Pre-order</span></div>' : '') +
      '<div class="line-tools"><span class="qty" role="group" aria-label="Quantity for ' + LF.esc(p.t) + '"><button type="button" data-qty="-1" aria-label="One fewer">' + LF.icon('minus') + '</button><output aria-live="polite">' + l.q + '</output><button type="button" data-qty="1" aria-label="One more">' + LF.icon('plus') + '</button></span>' +
      '<button class="textbtn" type="button" data-rm aria-label="Remove ' + LF.esc(p.t) + '">Remove</button>' +
      (o.save ? '<button class="textbtn" type="button" data-save aria-label="Move ' + LF.esc(p.t) + ' to your wishlist">Save for later</button>' : '') +
      '</div></div>' +
      '<div class="line-p">' + LF.money(l.total) + '</div></div>';
  };
  LF.shipMeter = function (sub) {
    var left = LF.FREE_SHIP - sub, pct = Math.min(100, Math.round(sub / LF.FREE_SHIP * 100));
    return '<div class="ship-meter">' + (left > 0
      ? 'You are <b>' + LF.money(left) + '</b> away from free shipping.'
      : '<b>Your order ships free.</b> Orders of $99 or more qualify.') +
      '<div class="bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div></div>';
  };
  function renderCart() {
    var box = LF.$('#cart-lines'), foot = LF.$('#cart-foot');
    if (!box) return;
    var L = LF.cart.detailed();
    if (!L.length) {
      box.innerHTML = '<div class="empty"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#il-box"/></svg><p class="h3">Your bag is empty</p><p class="muted">Start with a budget and we will keep the math.</p><a class="btn btn--coral" href="gift-bag.html">' + LF.icon('bagplus') + 'Fill a gift bag</a><p style="margin-top:14px"><a class="link" href="shop.html">Or browse the shop</a></p></div>';
      foot.innerHTML = '';
      return;
    }
    var sub = LF.cart.subtotal();
    box.innerHTML = LF.shipMeter(sub) + L.map(function (l) { return LF.lineHtml(l); }).join('');
    foot.innerHTML = '<div class="sum-row total"><span>Subtotal</span><span class="price">' + LF.money(sub) + '</span></div>' +
      '<p class="fine" style="margin:4px 0 14px">Shipping and tax are worked out at checkout. All sales are final.</p>' +
      '<a class="btn btn--block" href="cart.html#checkout">Check out</a>' +
      '<a class="btn btn--ghost btn--block" style="margin-top:10px" href="cart.html">View bag</a>';
  }
  LF.renderCart = renderCart;
  document.addEventListener('click', function (e) {
    var line = e.target.closest('.line[data-v]');
    if (!line) return;
    var vid = +line.getAttribute('data-v');
    var q = e.target.closest('[data-qty]');
    if (q) { var cur = LF.cart.lines().filter(function (l) { return l.v === vid; })[0]; if (cur) LF.cart.set(vid, cur.q + +q.getAttribute('data-qty')); return; }
    if (e.target.closest('[data-rm]')) { var pv = LF.byV[vid]; LF.cart.remove(vid); LF.toast('Removed ' + LF.esc(pv[0].t) + ' from your bag'); return; }
    if (e.target.closest('[data-save]')) { var pv2 = LF.byV[vid]; if (!LF.wish.has(pv2[0].h)) LF.wish.toggle(pv2[0].h); LF.cart.remove(vid); LF.toast('Moved to your wishlist <a href="wishlist.html">See wishlist</a>'); }
  });

  /* ---------------- quick view ---------------- */
  var detailCache = {};
  LF.details = function (h) {
    var s = LF.shardOf(h);
    if (!detailCache[s]) detailCache[s] = fetch('desc/' + s + '.json').then(function (r) { if (!r.ok) throw new Error('desc ' + r.status); return r.json(); });
    return detailCache[s].then(function (m) { return m[h] || null; }).catch(function () { delete detailCache[s]; return null; });
  };
  LF.optionModel = function (p) {
    /* option groups from the variant titles ("Diva / 22oz") */
    var names = p.op && p.op.length ? p.op : (p.v.length > 1 ? ['Option'] : []);
    var vals = names.map(function () { return []; });
    p.v.forEach(function (v) { (v[1] || '').split(' / ').forEach(function (x, i) { if (vals[i] && vals[i].indexOf(x) < 0) vals[i].push(x); }); });
    return { names: names, vals: vals };
  };
  LF.findV = function (p, sel) {
    var t = sel.join(' / ');
    return p.v.filter(function (v) { return v[1] === t; })[0] || null;
  };
  LF.optionsHtml = function (p, cur, attr) {
    if (p.v.length < 2) return '';
    var m = LF.optionModel(p), sel = (cur[1] || '').split(' / ');
    return m.names.map(function (n, i) {
      return '<fieldset class="opt"><legend>' + LF.esc(n) + ': <span>' + LF.esc(sel[i] || '') + '</span></legend><div class="opt-list">' +
        m.vals[i].map(function (x) {
          var test = sel.slice(); test[i] = x;
          var v = LF.findV(p, test);
          var out = !v || !v[4];
          var price = v && m.names.length === 1 && p.hi !== p.p ? ' <span class="muted">' + LF.money(v[2]) + '</span>' : '';
          return '<button type="button" class="opt-btn' + (out ? ' is-out' : '') + '" ' + attr + '="' + i + '" data-val="' + LF.esc(x) + '" aria-pressed="' + (sel[i] === x) + '"' + (out ? ' aria-label="' + LF.esc(x) + ', sold out"' : '') + '>' + LF.esc(x) + price + '</button>';
        }).join('') + '</div></fieldset>';
    }).join('');
  };
  LF.factsHtml = function (p) {
    return '<ul class="facts">' +
      (p.pre ? '<li>' + LF.icon('cal') + '<span>Pre-order. It ships when the supplier releases it, and the estimated date can change.</span></li>'
        : '<li>' + LF.icon('truck') + '<span>Ships in 1 to 2 business days. Delivery usually takes 2 to 8 business days.</span></li>') +
      '<li>' + LF.icon('gift') + '<span>Free shipping on orders of $99 or more.</span></li>' +
      '<li>' + LF.icon('info') + '<span>All sales are final, so check sizes and scents before you order.</span></li></ul>';
  };
  LF.quickView = function (h, from) {
    var p = LF.byH[h];
    if (!p) return;
    var v = LF.defaultV(p), qty = 1;
    var body = LF.$('#qv-body');
    var imgs = p.im.slice(), cur = v[5] || 0;
    function draw() {
      var main = imgs.length ? '<img src="' + LF.img(imgs[cur] || imgs[0], 900) + '" alt="' + LF.esc(p.t) + '">' : NOIMG;
      var thumbs = imgs.length > 1 ? '<div class="qv-thumbs">' + imgs.map(function (im, i) { return '<button type="button" class="thumb" data-qvimg="' + i + '" aria-label="Photo ' + (i + 1) + '" aria-current="' + (i === cur) + '"><img src="' + LF.img(im, 140) + '" alt=""></button>'; }).join('') + '</div>' : '';
      var brand = LF.brand(p);
      var ok = v && v[4];
      body.innerHTML = '<div class="qv"><div class="qv-media"><div class="qv-main">' + main + '</div>' + thumbs + '</div>' +
        '<div class="qv-info">' + (brand ? '<span class="pc-brand">' + LF.esc(brand) + '</span>' : '') +
        '<h2 class="h3" id="qv-title">' + LF.esc(p.t) + '</h2>' +
        '<div class="price" style="font-size:20px;font-weight:600">' + LF.priceHtml(p, v) + '</div>' +
        '<div>' + LF.badges(p) + '</div>' +
        LF.optionsHtml(p, v, 'data-qvopt') +
        '<div class="buy-row"><span class="qty" role="group" aria-label="Quantity"><button type="button" data-qvq="-1" aria-label="One fewer">' + LF.icon('minus') + '</button><output>' + qty + '</output><button type="button" data-qvq="1" aria-label="One more">' + LF.icon('plus') + '</button></span>' +
        '<button class="btn" type="button" data-qvadd ' + (ok ? '' : 'disabled') + '>' + (ok ? LF.icon('bagplus') + 'Add to bag' : 'Sold out') + '</button>' +
        '<button class="wish-btn" type="button" data-wish="' + LF.esc(p.h) + '" aria-pressed="' + LF.wish.has(p.h) + '" aria-label="Save to your wishlist">' + LF.icon('heart') + '</button></div>' +
        (ok && p.k !== 'giftcard' ? '<a class="link" href="gift-bag.html?add=' + encodeURIComponent(p.h) + ':' + v[0] + '">Put it in a gift bag instead</a>' : '') +
        LF.factsHtml(p) +
        '<p class="desc" id="qv-desc"></p>' +
        '<a class="link" href="product.html?h=' + encodeURIComponent(p.h) + '&v=' + v[0] + '">See full details</a></div></div>';
      body.querySelector('.sheet-body, .qv') && body.scrollTo && body.scrollTo(0, 0);
    }
    draw();
    LF.details(h).then(function (d) {
      if (!d) return;
      if (d.im && d.im.length > imgs.length) { imgs = d.im; draw(); }
      var el = LF.$('#qv-desc');
      if (el && d.d) el.textContent = d.d.length > 420 ? d.d.slice(0, 420).replace(/\s+\S*$/, '') + '…' : d.d;
    });
    body.onclick = function (e) {
      var t;
      if ((t = e.target.closest('[data-qvimg]'))) { cur = +t.getAttribute('data-qvimg'); draw(); return; }
      if ((t = e.target.closest('[data-qvopt]'))) {
        var sel = (v[1] || '').split(' / ');
        sel[+t.getAttribute('data-qvopt')] = t.getAttribute('data-val');
        var nv = LF.findV(p, sel);
        if (nv) { v = nv; if (v[5]) cur = v[5]; }
        draw(); return;
      }
      if ((t = e.target.closest('[data-qvq]'))) { qty = Math.max(1, Math.min(99, qty + +t.getAttribute('data-qvq'))); t.parentNode.querySelector('output').textContent = qty; return; }
      if (e.target.closest('[data-qvadd]') && v[4]) {
        LF.cart.add(v[0], qty);
        LF.close(true);
        LF.bump();
        LF.toast(LF.icon('check') + '<span>Added ' + LF.esc(p.t) + (v[1] ? ' (' + LF.esc(v[1]) + ')' : '') + '</span><button type="button" data-open="cart">View bag</button>');
      }
    };
    LF.open('qv', from);
    LF.$('#qv').setAttribute('aria-labelledby', 'qv-title');
  };

  /* ---------------- search ---------------- */
  var POPULAR = [['Julie Vos', 'Julie Vos'], ['Candles', 'candle'], ['Spongellé', 'spongelle'], ['Pecans', 'pecan'], ['Squishmallows', 'squishmallow'], ['Bath balms', 'bath balm'], ['Gift card', 'gift card']];
  function renderSearch(q) {
    var box = LF.$('#search-res');
    if (!box) return;
    q = (q || '').trim();
    if (!q) {
      box.innerHTML = '<p class="small muted" style="margin:0 0 10px">Popular in the shop</p><div class="search-sugg">' +
        POPULAR.map(function (x) { return '<a class="chip" href="shop.html?q=' + encodeURIComponent(x[1]) + '">' + LF.esc(x[0]) + '</a>'; }).join('') +
        '<a class="chip" href="shop.html?max=25">Under $25</a><a class="chip" href="gift-bag.html">' + LF.icon('bagplus') + 'Fill a gift bag</a></div>';
      return;
    }
    var res = LF.search(q, 12), all = LF.search(q, 999).length;
    var qn = LF.norm(q);
    var cats = D.cats.filter(function (c) { return LF.norm(c.label).indexOf(qn) > -1; });
    var brands = D.brands.map(function (b, i) { return [b, i]; }).filter(function (x) { return LF.norm(x[0].label).indexOf(qn) > -1 && x[0].n; });
    box.innerHTML = (cats.length || brands.length ? '<div class="search-sugg">' +
        cats.map(function (c) { return '<a class="chip" href="shop.html?c=' + c.key + '">' + LF.esc(c.label) + ' <span class="n">' + c.n + '</span></a>'; }).join('') +
        brands.map(function (x) { return '<a class="chip" href="shop.html?b=' + x[1] + '">' + LF.esc(x[0].label) + ' <span class="n">' + x[0].n + '</span></a>'; }).join('') + '</div>' : '') +
      (res.length ? '<div class="search-list">' + res.map(function (p) {
        return '<a class="s-item" href="product.html?h=' + encodeURIComponent(p.h) + '">' + (p.im.length ? '<img src="' + LF.pimg(p, 120) + '" alt="" loading="lazy">' : '') + '<span><b>' + LF.esc(p.t) + '</b><span class="price">' + LF.priceHtml(p) + '</span></span></a>';
      }).join('') + '</div><p style="margin:18px 0 0"><a class="btn btn--ghost" href="shop.html?q=' + encodeURIComponent(q) + '">See all ' + LF.plural(all, 'result') + '</a></p>'
        : '<p class="muted">Nothing in the shop matches "' + LF.esc(q) + '". Try a brand, a scent or a kind of gift, or <a class="link" href="shop.html">browse everything</a>.</p>');
  }
  document.addEventListener('input', function (e) { if (e.target.id === 'q') renderSearch(e.target.value); });

  /* ---------------- menus ---------------- */
  function megaHtml() {
    var recs = D.recs.map(function (r) { return '<li><a href="shop.html?r=' + r.key + '">' + LF.esc(r.label) + '<span>' + r.n + '</span></a></li>'; }).join('');
    var occ = LF.occOrder().map(function (x) { return '<li><a href="shop.html?o=' + x.o.key + '">' + LF.esc(x.o.label) + '<span>' + x.o.n + '</span></a></li>'; }).join('');
    var price = [[1000, 'Under $10'], [2500, 'Under $25'], [5000, 'Under $50']].map(function (x) {
      var n = P.filter(function (p) { return p.p <= x[0]; }).length;
      return '<li><a href="shop.html?max=' + x[0] / 100 + '">' + x[1] + '<span>' + n + '</span></a></li>';
    }).join('') + '<li><a href="shop.html?min=100">$100 and up<span>' + P.filter(function (p) { return p.p >= 10000; }).length + '</span></a></li>';
    return '<div><h3>Who it is for</h3><ul>' + recs + '</ul></div><div><h3>The occasion</h3><ul>' + occ + '</ul></div><div><h3>By price</h3><ul>' + price + '</ul></div>' +
      '<div class="mega-foot"><a class="btn btn--coral btn--sm" href="gift-bag.html">' + LF.icon('bagplus') + 'Fill a gift bag</a><a class="chip" href="product.html?h=the-local-findery-gift-card">' + LF.icon('gift') + 'Gift cards</a><a class="chip" href="shop.html?sale=1">On sale</a><a class="chip" href="shop.html?new=1">New this month</a></div>';
  }
  function closeMega() {
    var b = LF.$('.nav-dd > button');
    if (b && b.getAttribute('aria-expanded') === 'true') { b.setAttribute('aria-expanded', 'false'); LF.$('#mega-gifts').hidden = true; }
  }
  function renderMnav() {
    var box = LF.$('#mnav-body');
    if (!box || box.childElementCount) return;
    box.innerHTML = '<a class="btn btn--coral btn--block" href="gift-bag.html">' + LF.icon('bagplus') + 'Fill a gift bag</a>' +
      '<h3>Shop</h3><ul><li><a href="shop.html">Shop all<span>' + P.length + '</span></a></li>' +
      D.cats.filter(function (c) { return c.key !== 'giftcard'; }).map(function (c) { return '<li><a href="shop.html?c=' + c.key + '">' + LF.esc(c.label) + '<span>' + c.n + '</span></a></li>'; }).join('') +
      '<li><a href="product.html?h=the-local-findery-gift-card">Gift cards</a></li></ul>' +
      '<h3>Gifts for</h3><ul>' + D.recs.map(function (r) { return '<li><a href="shop.html?r=' + r.key + '">' + LF.esc(r.label.replace(/^For /, '').replace(/^./, function (c) { return c.toUpperCase(); })) + '<span>' + r.n + '</span></a></li>'; }).join('') + '</ul>' +
      '<h3>Occasions</h3><ul>' + LF.occOrder().map(function (x) { return '<li><a href="shop.html?o=' + x.o.key + '">' + LF.esc(x.o.label) + '<span>' + x.o.n + '</span></a></li>'; }).join('') + '</ul>' +
      '<h3>More</h3><ul><li><a href="wishlist.html">Your wishlist<span>' + LF.wish.list().length + '</span></a></li><li><a href="visit.html">Visit the shop</a></li><li><a href="tel:+12565884841">Call 256-588-4841</a></li></ul>';
  }

  /* ---------------- counts + nav state ---------------- */
  function counts() {
    LF.$$('[data-count="cart"]').forEach(function (c) { var n = LF.cart.count(); c.textContent = n; c.setAttribute('data-n', n); });
    LF.$$('[data-count="wish"]').forEach(function (c) { var n = LF.wish.list().length; c.textContent = n; c.setAttribute('data-n', n); });
    var bb = LF.$('.bag-btn');
    if (bb) bb.setAttribute('aria-label', 'Shopping bag, ' + LF.plural(LF.cart.count(), 'item'));
  }
  LF.on(function (what) {
    counts();
    if (openId === 'cart') renderCart();
    if (what === 'lf_wish_v1') {
      LF.$$('[data-wish]').forEach(function (b) { b.setAttribute('aria-pressed', LF.wish.has(b.getAttribute('data-wish'))); });
    }
  });

  /* ---------------- delegated clicks ---------------- */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-open]'))) { e.preventDefault(); LF.open(t.getAttribute('data-open'), t); return; }
    if ((t = e.target.closest('[data-close]'))) { LF.close(); return; }
    if ((t = e.target.closest('[data-wish]'))) {
      var h = t.getAttribute('data-wish'), p = LF.byH[h];
      var added = LF.wish.toggle(h);
      LF.toast(added ? LF.icon('heart') + '<span>Saved ' + LF.esc(p.t) + '</span><a href="wishlist.html">See wishlist</a>' : 'Removed from your wishlist');
      return;
    }
    if ((t = e.target.closest('[data-qv]'))) { LF.quickView(t.getAttribute('data-qv'), t); return; }
    if ((t = e.target.closest('[data-add]'))) {
      var p2 = LF.byH[t.getAttribute('data-add')];
      if (!p2) return;
      if (LF.multi(p2)) { LF.quickView(p2.h, t); return; }
      var card = t.closest('.pc');
      LF.addToCart(p2, LF.defaultV(p2), 1, card ? card.querySelector('.pc-media') : t);
      return;
    }
    var dd = e.target.closest('.nav-dd > button');
    if (dd) {
      var m = LF.$('#mega-gifts');
      var on = dd.getAttribute('aria-expanded') !== 'true';
      if (on && !m.childElementCount) m.innerHTML = megaHtml();
      dd.setAttribute('aria-expanded', on); m.hidden = !on;
      return;
    }
    if (!e.target.closest('.mega')) closeMega();
  });

  /* rails: arrow buttons */
  LF.railNav = function (root) {
    LF.$$('[data-rail]', root).forEach(function (nav) {
      var rail = document.getElementById(nav.getAttribute('data-rail'));
      if (!rail || nav.hasAttribute('data-bound')) return;
      nav.setAttribute('data-bound', '');
      nav.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        rail.scrollBy({ left: (b.getAttribute('data-dir') === 'next' ? 1 : -1) * rail.clientWidth * 0.9, behavior: LF.reduced() ? 'auto' : 'smooth' });
      });
    });
  };
  LF.railNavHtml = function (id, label) {
    return '<div class="rail-nav" data-rail="' + id + '"><button type="button" data-dir="prev" aria-label="Previous ' + label + '">' + LF.icon('chev') + '</button><button type="button" data-dir="next" aria-label="Next ' + label + '">' + LF.icon('chev') + '</button></div>';
  };

  function navState() {
    var page = document.body.getAttribute('data-page');
    var c = LF.param('c'), only = !location.search || location.search === '?c=' + c;
    LF.$$('[data-nav]').forEach(function (a) {
      var k = a.getAttribute('data-nav');
      var on = page === 'shop' ? ((k === 'shop' && !location.search) || (k === c && only)) : page === k;
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  LF.navState = navState;

  document.addEventListener('DOMContentLoaded', function () {
    counts();
    navState();
    LF.railNav(document);
  });
  if (document.readyState !== 'loading') { counts(); navState(); }
})();
