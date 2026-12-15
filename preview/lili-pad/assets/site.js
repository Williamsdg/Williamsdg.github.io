/* The Lili Pad concept — shared storefront logic.
   Catalog facts come from data.js (their public Shopify feed). Bag, wishlist, child
   profiles, registry and site settings are kept in this browser only (localStorage). */
(function () {
  'use strict';
  var D = window.LPDATA, M = D.meta, IC = window.LPICON || {};
  var GK = ['g', 'b', 'u'];
  var P = D.P.map(function (r) {
    return { h: r[0], t: r[1], bi: r[2], brand: M.brands[r[2]], p: r[3], c: r[4], g: GK[r[5]], k: M.cats[r[6]][0], o: r[7],
      s: r[8].map(function (x) { return { l: x[0], c: x[1], a: x[2] }; }), i: r[9], r: r[10], n: r[11], d: r[12], bs: r[13],
      cl: r[14], y: r[15], f: r[16], sm: r[17], x: r[18] || [] };
  });
  var byH = {};
  P.forEach(function (p) { byH[p.h] = p; });
  var LAD = M.ladder.map(function (l, i) { return { key: l[0], label: l[1], group: l[2], i: i }; });
  var LKEY = {};
  LAD.forEach(function (l) { LKEY[l.key] = l; });
  var SHORT = { PRE: 'Preemie', NB: 'NB', '0-3M': '0–3m', '3-6M': '3–6m', '6-9M': '6–9m', '9-12M': '9–12m', '12-18M': '12–18m', '18-24M': '18–24m', YXS: 'XS', YS: 'S', YM: 'M', YL: 'L', YXL: 'XL', OS: 'One size' };
  var GROUPS = [['nb', 'Preemie & newborn'], ['infant', 'Infant'], ['toddler', 'Toddler'], ['child', 'Children'], ['youth', 'Youth']];
  var CAT = {}; M.cats.forEach(function (c) { CAT[c[0]] = c[1]; });
  var OCC = M.occ.map(function (o) { return { key: o[0], label: o[1] }; });
  var COL = M.colors.map(function (c) { return { key: c[0], label: c[1] }; });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ''); }
  function qs(s, el) { return (el || document).querySelector(s); }
  function qsa(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function params() { var o = {}; new URLSearchParams(location.search).forEach(function (v, k) { o[k] = v; }); return o; }

  /* ---------- staff overrides from the dashboard (demo: this browser only) ---------- */
  // matching sibling sets the staff renamed or hid
  var FAMO = load('lp_fam_admin', {});
  Object.keys(FAMO).forEach(function (id) {
    var o = FAMO[id] || {}, f = M.fams[id - 1]; if (!f) return;
    if (o.name) f[0] = o.name;
    if (o.status === 'hidden') P.forEach(function (p) { if (p.f === +id) p.f = 0; });
  });
  var OVER = load('lp_prod_over', {});
  Object.keys(OVER).forEach(function (h) {
    var p = byH[h], o = OVER[h]; if (!p) return;
    if (o.title) p.t = o.title;
    if (o.hidden) p.hidden = true;
    if (o.featured) p.featured = true;
    if (o.desc) p.descOver = o.desc;
  });

  // the $0.00 "Gift Certificate" listing is not a shoppable product; the real gift card is lili-pad-gift-card
  P.forEach(function (p) { if (p.p === 0) p.hidden = true; });
  // gift cards are charged at face value (the amount on the label), never a sale price
  function unitPrice(p, label) { if (p.k === 'giftcard') { var m = /(\d+(?:\.\d+)?)/.exec(label || ''); if (m) return +m[1]; } return p.p; }

  /* ---------- product helpers ---------- */
  function img(p, w) { return p.i ? M.cdn + p.i + (p.i.indexOf('?') > -1 ? '&' : '?') + 'width=' + (w || 600) : ''; }
  function imgX(name, w) { return M.cdn + name + (name.indexOf('?') > -1 ? '&' : '?') + 'width=' + (w || 600); }
  function pct(p) { return p.c ? Math.round((1 - p.p / p.c) * 100) : 0; }
  function inStock(p) { return p.s.some(function (s) { return s.a; }); }
  function disp(s) {
    if (s.dl) return s.dl;
    if (!s.c.length) return s.l || 'One size';
    var a = LAD[s.c[0]], b = LAD[s.c[s.c.length - 1]];
    var la = SHORT[a.key] || a.label, lb = SHORT[b.key] || b.label;
    return s.c.length === 1 ? la : la + '–' + lb;
  }
  P.forEach(function (p) {
    var seen = {};
    p.s.forEach(function (s) { var d = disp(s); (seen[d] = seen[d] || []).push(s); });
    Object.keys(seen).forEach(function (d) { if (seen[d].length > 1) seen[d].forEach(function (s) { if (s.l) s.dl = s.l; }); });
  });
  function ladKeys(p) { var o = {}; p.s.forEach(function (s) { s.c.forEach(function (c) { o[LAD[c].key] = 1; }); }); return o; }
  function fits(p, keys, needStock) {
    // size entries of p that cover any of the ladder keys
    return p.s.filter(function (s) { return (!needStock || s.a) && s.c.some(function (c) { return keys.indexOf(LAD[c].key) > -1; }); });
  }
  function returnTerms(p) {
    var d = pct(p);
    if (d >= 40) return { label: 'Final sale', text: 'Sale merchandise 40% off or more is final sale.' };
    if (d >= 21) return { label: 'Exchange or store credit', text: 'Sale merchandise 21% to 39% off can be returned for store credit or exchange within 30 days of purchase.' };
    return { label: 'Returnable', text: '10 days to return unworn items with tags for a full refund, and 30 days to exchange or receive store credit.' };
  }
  var HAY = null;
  function hay(p) {
    if (!p._hay) {
      p._hay = (p.t + ' ' + p.brand + ' ' + p.y + ' ' + CAT[p.k] + ' ' + p.o.map(function (i) { return OCC[i].label; }).join(' ') + ' ' +
        (p.g === 'g' ? 'girl girls' : p.g === 'b' ? 'boy boys' : 'girl boy') + (p.sm ? ' smocked' : '') + (p.n ? ' new' : '')).toLowerCase();
    }
    return p._hay;
  }
  var QSYN = { pjs: 'pajama', pj: 'pajama', pajamas: 'pajama', tees: 'tee', 'tshirt': 't-shirt', dresses: 'dress', bubbles: 'bubble', bows: 'bow', gowns: 'gown', footies: 'footie', xmas: 'christmas', girls: 'girl', boys: 'boy', sweaters: 'sweater', rompers: 'romper', shoes: 'shoe', books: 'book', hats: 'hat', sets: 'set', shorts: 'short', pants: 'pant', coats: 'coat', socks: 'sock', shirts: 'shirt', smock: 'smocked' };
  function search(q, list) {
    var toks = String(q || '').toLowerCase().replace(/[^a-z0-9&+' ]/g, ' ').split(/\s+/).filter(Boolean).map(function (t) { return QSYN[t] || t; });
    if (!toks.length) return list || P;
    return (list || P).filter(function (p) { if (p.hidden) return false; var h = hay(p); return toks.every(function (t) { return h.indexOf(t) > -1; }); });
  }

  /* ---------- filter engine (shop, gift finder, registry, dashboard all use this) ---------- */
  function list(v) { return Array.isArray(v) ? v : (v ? String(v).split(',').filter(Boolean) : []); }
  function sizeKeysFor(f) {
    var keys = list(f.s).slice();
    list(f.age).forEach(function (g) { LAD.forEach(function (l) { if (l.group === g && keys.indexOf(l.key) < 0) keys.push(l.key); }); });
    return keys;
  }
  function filter(f, base) {
    f = f || {};
    var keys = sizeKeysFor(f), cats = list(f.c), brands = list(f.b), cols = list(f.col), occs = list(f.o);
    var pmin = f.pmin ? +f.pmin : 0, pmax = f.pmax ? +f.pmax : 0, stock = f.stock && f.stock !== '0';
    var res = (base || P).filter(function (p) {
      if (p.hidden || p.k === 'giftcard') return false;
      if (f.g === 'girl' && p.g === 'b') return false;
      if (f.g === 'boy' && p.g === 'g') return false;
      if (cats.length && cats.indexOf(p.k) < 0) return false;
      if (brands.length && brands.indexOf(slug(p.brand)) < 0) return false;
      if (cols.length && !p.cl.some(function (c) { return cols.indexOf(COL[c].key) > -1; })) return false;
      if (occs.length && !p.o.some(function (o) { return occs.indexOf(OCC[o].key) > -1; })) return false;
      if (pmin && p.p < pmin) return false;
      if (pmax && p.p > pmax) return false;
      if (f.sale) { if (!p.c) return false; if (f.sale !== '1' && f.sale !== 1 && pct(p) !== +f.sale) return false; }
      if (f['new'] && !p.n) return false;
      if (f.best && !p.bs) return false;
      if (f.fam && p.f !== +f.fam) return false;
      if (f.sm && !p.sm) return false;
      if (keys.length) { if (!fits(p, keys, stock).length) return false; }
      else if (stock && !inStock(p)) return false;
      return true;
    });
    if (f.q) res = search(f.q, res);
    return res;
  }
  function sortList(arr, how) {
    var a = arr.slice();
    if (how === 'price-asc') a.sort(function (x, y) { return x.p - y.p; });
    else if (how === 'price-desc') a.sort(function (x, y) { return y.p - x.p; });
    else if (how === 'name') a.sort(function (x, y) { return x.t.localeCompare(y.t); });
    else if (how === 'new') a.sort(function (x, y) { return x.d - y.d; });
    else if (how === 'best') a.sort(function (x, y) { return (x.bs || 999) - (y.bs || 999) || x.d - y.d; });
    else a.sort(function (x, y) { return (y.featured ? 1 : 0) - (x.featured ? 1 : 0) || (y.i ? 1 : 0) - (x.i ? 1 : 0) || (inStock(y) ? 1 : 0) - (inStock(x) ? 1 : 0) || x.d - y.d; });
    return a;
  }

  /* ---------- site settings the staff dashboard edits ---------- */
  var SITE_DEFAULT = {
    announce: { on: true, text: 'Magic show with Mr. Larry at the shop, December 22 at 10 AM.', link: 'visit.html' },
    hero: { headline: 'Childrenswear for everyday moments and special occasions', sub: 'We savor each season and bring you a curated collection of specialty childrenswear to help you tell the story of their childhood.', photo: 'boy-running', cta: 'Shop new arrivals', ctaLink: 'shop.html?new=1' },
    featured: ['christmas', 'spring', 'gameday', 'corduroy'],
    picks: [],
    picksTitle: 'Best sellers',
    promo: { text: 'Subscribe and get 15% off your first order with code Hello.' },
    hours: [['Monday', '9:30 AM', '5 PM'], ['Tuesday', '9:30 AM', '5 PM'], ['Wednesday', '9:30 AM', '5 PM'], ['Thursday', '9:30 AM', '5 PM'], ['Friday', '9:30 AM', '5 PM'], ['Saturday', '10 AM', '5 PM'], ['Sunday', '', '']],
    about: { intro: "We're two sisters and moms who believe dressing children can be both fun and simple." },
    contact: { phone: '205.298.1811', address: '3138 Heights Village, Birmingham, AL 35243' }
  };
  function merge(a, b) {
    var o = Array.isArray(a) ? a.slice() : Object.assign({}, a);
    Object.keys(b || {}).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a && typeof a[k] === 'object' && !Array.isArray(a[k])) o[k] = merge(a[k], b[k]);
      else o[k] = b[k];
    });
    return o;
  }
  var site = {
    defaults: SITE_DEFAULT,
    live: function () { return load('lp_site_live', {}); },
    draft: function () { return load('lp_site_draft', null); },
    sched: function () { return load('lp_site_sched', []); },
    runSchedule: function () {
      var now = Date.now(), s = site.sched(), due = s.filter(function (x) { return new Date(x.at).getTime() <= now; });
      if (!due.length) return;
      due.sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
      var live = site.live();
      due.forEach(function (x) { live = merge(live, x.data); });
      save('lp_site_live', live);
      save('lp_site_sched', s.filter(function (x) { return due.indexOf(x) < 0; }));
      var log = load('lp_site_log', []); due.forEach(function (x) { log.unshift({ at: x.at, label: x.label, ran: new Date().toISOString() }); }); save('lp_site_log', log.slice(0, 30));
    },
    mode: 'live',
    get: function () {
      var q = params(), s = merge(SITE_DEFAULT, site.live());
      if (q.preview === 'draft' && site.draft()) { s = merge(s, site.draft()); site.mode = 'draft'; }
      else if (q.preview && q.preview.indexOf('sched:') === 0) {
        var it = site.sched().filter(function (x) { return x.id === q.preview.slice(6); })[0];
        if (it) { s = merge(s, it.data); site.mode = 'sched'; site.modeLabel = it.label; }
      }
      return s;
    }
  };
  site.runSchedule();
  var SITE = site.get();

  /* ---------- stores ---------- */
  var listeners = [];
  function changed(what) { listeners.forEach(function (fn) { try { fn(what); } catch (e) { console.error(e); } }); }
  var bag = {
    items: function () { return load('lp_bag_v1', []).filter(function (x) { return byH[x.h]; }); },
    count: function () { return bag.items().reduce(function (n, x) { return n + x.q; }, 0); },
    total: function () { return bag.items().reduce(function (n, x) { return n + x.q * unitPrice(byH[x.h], x.s); }, 0); },
    add: function (h, label, meta) {
      var it = bag.items(), p = byH[h]; if (!p) return false;
      var s = p.s.filter(function (s) { return s.l === label; })[0] || p.s[0];
      if (!s || !s.a) { toast('That size is sold out.'); return false; }
      var ex = it.filter(function (x) { return x.h === h && x.s === s.l && (x.reg || '') === ((meta && meta.reg) || ''); })[0];
      if (ex) ex.q += 1; else it.push(Object.assign({ h: h, s: s.l, q: 1 }, meta || {}));
      save('lp_bag_v1', it); changed('bag'); return true;
    },
    setQty: function (i, q) { var it = bag.items(); if (!it[i]) return; if (q <= 0) it.splice(i, 1); else it[i].q = Math.min(q, 9); save('lp_bag_v1', it); changed('bag'); },
    clear: function () { save('lp_bag_v1', []); changed('bag'); },
    ful: function (v) { if (v) { save('lp_ful', v); changed('bag'); } return load('lp_ful', 'ship'); }
  };
  var wish = {
    list: function () { return load('lp_wish_v1', []).filter(function (h) { return byH[h]; }); },
    has: function (h) { return wish.list().indexOf(h) > -1; },
    toggle: function (h) { var l = wish.list(), i = l.indexOf(h); if (i > -1) l.splice(i, 1); else l.unshift(h); save('lp_wish_v1', l); changed('wish'); return i < 0; }
  };
  var recent = {
    list: function () { return load('lp_recent_v1', []).filter(function (h) { return byH[h]; }); },
    push: function (h) { var l = recent.list().filter(function (x) { return x !== h; }); l.unshift(h); save('lp_recent_v1', l.slice(0, 12)); }
  };
  var kids = {
    data: function () { var d = load('lp_kids_v1', null); return d && d.list ? d : { active: null, list: [] }; },
    list: function () { return kids.data().list; },
    active: function () { var d = kids.data(); return d.list.filter(function (k) { return k.id === d.active; })[0] || null; },
    setActive: function (id) { var d = kids.data(); d.active = id; save('lp_kids_v1', d); changed('kids'); },
    upsert: function (k) { var d = kids.data(); if (!k.id) { k.id = 'k' + Date.now().toString(36); d.list.push(k); } else d.list = d.list.map(function (x) { return x.id === k.id ? k : x; }); d.active = k.id; save('lp_kids_v1', d); changed('kids'); return k; },
    remove: function (id) { var d = kids.data(); d.list = d.list.filter(function (x) { return x.id !== id; }); if (d.active === id) d.active = null; save('lp_kids_v1', d); changed('kids'); },
    sizeText: function (k) { return k.sizes.map(function (s) { return SHORT[s] || LKEY[s].label; }).join(' and '); }
  };
  var bis = {
    list: function () { return load('lp_bis_v1', []); },
    add: function (h, label) { var l = bis.list(); if (!l.some(function (x) { return x.h === h && x.s === label; })) l.unshift({ h: h, s: label, at: new Date().toISOString() }); save('lp_bis_v1', l.slice(0, 60)); changed('bis'); }
  };

  /* ---------- toast, drawers, sheets ---------- */
  var toastT;
  function toast(msg, html) {
    var t = qs('#toast'); if (!t) return;
    if (html) t.innerHTML = msg; else t.textContent = msg;
    t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 3600);
  }
  var lastFocus = null;
  function open(id) {
    var w = document.getElementById(id); if (!w) return;
    qsa('.drawer-wrap.is-open,.sheet-wrap.is-open').forEach(function (x) { if (x !== w) x.classList.remove('is-open'); });
    lastFocus = document.activeElement;
    if (id === 'bag') renderBag();
    if (id === 'kid-sheet') renderKidSheet();
    if (id === 'size-guide') renderGuide();
    w.classList.add('is-open'); document.documentElement.style.overflow = 'hidden';
    var f = qs('[data-focus]', w); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function close() {
    qsa('.drawer-wrap.is-open,.sheet-wrap.is-open').forEach(function (x) { x.classList.remove('is-open'); });
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ---------- product card ---------- */
  function sizeCtx() {
    // which sizes is the shopper looking for right now? page can set LP.ctxSizes; else the active child
    if (LP.ctxSizes && LP.ctxSizes.length) return { keys: LP.ctxSizes, who: '' };
    var k = kids.active(); if (k && k.sizes.length) return { keys: k.sizes, who: k.name };
    return null;
  }
  function availLine(p) {
    if (p.k === 'giftcard') return '';
    var ctx = sizeCtx();
    if (ctx) {
      var all = fits(p, ctx.keys, false), ok = all.filter(function (s) { return s.a; });
      if (ok.length) return '<span class="ok">In stock in ' + ok.map(disp).map(esc).join(', ') + '</span>';
      if (all.length) return '<span class="no">Sold out in ' + all.map(disp).map(esc).join(', ') + '</span>';
    }
    if (!inStock(p)) return '<span class="no">Sold out</span>';
    if (p.s.length === 1) return p.s[0].c.length && LAD[p.s[0].c[0]].key !== 'OS' ? 'In stock in ' + esc(disp(p.s[0])) : 'In stock';
    var av = p.s.filter(function (s) { return s.a; });
    if (p.s.length > 9) return '<b>' + av.length + ' of ' + p.s.length + '</b> sizes in stock';
    return p.s.map(function (s) { return s.a ? '<b>' + esc(disp(s)) + '</b>' : '<i>' + esc(disp(s)) + '</i>'; }).join(' &nbsp;');
  }
  function badges(p) {
    var b = '';
    if (p.n) b += '<span class="tag tag-new">New</span>';
    if (p.c) b += '<span class="tag tag-sale">' + pct(p) + '% off</span>';
    var av = p.s.filter(function (s) { return s.a; }).length;
    if (p.s.length > 1 && av === 1) b += '<span class="tag tag-last">Last size</span>';
    return b;
  }
  function priceHtml(p) {
    return p.c ? '<span class="price"><span class="now">' + money(p.p) + '</span><s>' + money(p.c) + '</s></span>' : '<span class="price">' + money(p.p) + '</span>';
  }
  function media(p, w, eager) {
    var src = img(p, w || 600);
    return src ? '<img src="' + esc(src) + '" alt="' + esc(p.t) + '" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async" width="600" height="800">'
      : '<span class="pc-ph"><span>Photo coming soon</span></span>';
  }
  function card(p, opt) {
    opt = opt || {};
    var w = wish.has(p.h), url = 'product.html?h=' + encodeURIComponent(p.h) + (opt.reg ? '&reg=' + encodeURIComponent(opt.reg) : '');
    var can = inStock(p);
    return '<article class="pc" data-h="' + esc(p.h) + '"><div class="pc-top">' +
      '<a class="pc-media" href="' + url + '" tabindex="-1" aria-hidden="true">' + media(p, 600, opt.eager) + '</a>' +
      '<div class="pc-badges">' + badges(p) + '</div>' +
      '<button class="icon-btn pc-wish" type="button" data-wish="' + esc(p.h) + '" aria-pressed="' + w + '" aria-label="' + (w ? 'Remove from' : 'Save to') + ' wishlist: ' + esc(p.t) + '">' + IC.heart + '</button>' +
      '<div class="pc-actions">' + (can ? '<button class="btn" type="button" data-qadd="' + esc(p.h) + '">Quick add</button>' : '') + '<button class="btn" type="button" data-quick="' + esc(p.h) + '">Quick view</button></div></div>' +
      '<div class="pc-body"><span class="pc-brand">' + esc(p.brand) + '</span><a class="pc-title" href="' + url + '">' + esc(p.t) + '</a>' + priceHtml(p) +
      '<span class="pc-avail">' + availLine(p) + '</span>' +
      (can ? '<button class="pc-quickadd-m" type="button" data-qadd="' + esc(p.h) + '">Quick add</button>' : '') +
      (opt.extra || '') + '</div></article>';
  }
  function sizeButtons(p, attr, selected) {
    var ctx = sizeCtx(), keys = ctx ? ctx.keys : [];
    return p.s.map(function (s) {
      var kid = s.c.some(function (c) { return keys.indexOf(LAD[c].key) > -1; });
      return '<button type="button" class="sz' + (kid ? ' is-kid' : '') + (selected === s.l ? ' is-on' : '') + '" ' + attr + '="' + esc(s.l) + '"' + (s.a ? '' : ' disabled aria-disabled="true"') +
        ' title="' + (s.a ? 'In stock' : 'Sold out') + (s.l && disp(s) !== s.l ? '. Tag reads ' + esc(s.l) : '') + '">' + esc(disp(s)) + '</button>';
    }).join('');
  }
  function rail(el, items, opt) {
    if (!el) return;
    el.innerHTML = items.map(function (p) { return card(p, opt); }).join('');
  }

  /* ---------- quick add / quick view ---------- */
  function quickAdd(h, cardEl) {
    var p = byH[h]; if (!p) return;
    var av = p.s.filter(function (s) { return s.a; });
    if (p.s.length === 1) { if (bag.add(h, p.s[0].l)) added(p, p.s[0]); return; }
    var ctx = sizeCtx();
    if (ctx) { var ok = fits(p, ctx.keys, true); if (ok.length === 1) { if (bag.add(h, ok[0].l)) added(p, ok[0]); return; } }
    if (!cardEl) { quickView(h); return; }
    qsa('.pc-sizes-pop').forEach(function (x) { x.remove(); });
    var pop = document.createElement('div'); pop.className = 'pc-sizes-pop';
    pop.innerHTML = '<p><span>Choose a size</span><button type="button" data-pop-close aria-label="Close sizes">' + IC.x + '</button></p><div class="sz-row">' + sizeButtons(p, 'data-add-size') + '</div>';
    pop.dataset.h = h; cardEl.classList.add('is-adding');
    qs('.pc-media', cardEl).after(pop);
    var first = qs('.sz:not([disabled])', pop); if (first) first.focus({ preventScroll: true });
  }
  function added(p, s) {
    toast(esc(p.t) + (s && s.c.length ? ', size ' + esc(disp(s)) : '') + ' added to your bag. <a href="#" data-open="bag">View bag</a>', true);
  }
  function quickView(h) {
    var p = byH[h], body = qs('[data-quick-body]'); if (!p || !body) return;
    var rt = returnTerms(p), av = p.s.filter(function (s) { return s.a; });
    body.innerHTML = '<div class="qv"><div class="qv-media">' + media(p, 800, true) + '</div><div class="qv-info">' +
      '<p class="pc-brand">' + esc(p.brand) + '</p><h2>' + esc(p.t) + '</h2><p>' + priceHtml(p) + ' ' + badges(p) + '</p>' +
      (p.k === 'giftcard' ? '' : '<p class="label">Size <span class="muted" data-qv-pick></span></p><div class="sz-row" data-qv-sizes>' + sizeButtons(p, 'data-qv-size') + '</div>' +
        '<p class="hint" style="margin-top:8px">' + av.length + ' of ' + p.s.length + ' size' + (p.s.length > 1 ? 's' : '') + ' in stock. <button type="button" class="linkbtn" data-open="size-guide">Size guide</button></p>') +
      '<div class="qv-cta"><button class="btn btn-primary" type="button" data-qv-add="' + esc(p.h) + '"' + (av.length ? '' : ' disabled') + '>' + (av.length ? 'Add to bag' : 'Sold out') + '</button>' +
      '<button class="btn btn-line" type="button" data-wish="' + esc(p.h) + '" aria-pressed="' + wish.has(p.h) + '">' + (wish.has(p.h) ? 'Saved' : 'Save to wishlist') + '</button></div>' +
      '<p class="hint">' + esc(rt.text) + '</p><a class="tlink" href="product.html?h=' + encodeURIComponent(p.h) + '">See full details</a></div></div>';
    body.dataset.h = h; body.dataset.size = p.s.length === 1 && p.s[0].a ? p.s[0].l : '';
    open('quick');
  }

  /* ---------- bag drawer ---------- */
  function bagLines() {
    return bag.items().map(function (x, i) {
      var p = byH[x.h], s = p.s.filter(function (s) { return s.l === x.s; })[0];
      return '<div class="bag-item">' + (p.i ? '<img src="' + esc(img(p, 200)) + '" alt="">' : '<span class="ph"></span>') +
        '<div><h4><a href="product.html?h=' + encodeURIComponent(p.h) + '">' + esc(p.t) + '</a></h4><p>' + esc(p.brand) + (s && s.c.length ? ' · Size ' + esc(disp(s)) : (x.s && p.k === 'giftcard' ? ' · ' + esc(x.s.replace('.00', '')) : '')) + '</p>' +
        (x.reg ? '<p><span class="tag tag-new">Registry gift</span></p>' : '') + (pct(p) >= 40 ? '<p><span class="tag tag-sale">Final sale</span></p>' : '') +
        '<span class="qty"><button type="button" data-qty="' + i + '" data-d="-1" aria-label="One fewer">−</button><span>' + x.q + '</span><button type="button" data-qty="' + i + '" data-d="1" aria-label="One more">+</button></span>' +
        '<button type="button" class="bag-remove" data-qty="' + i + '" data-d="-99">Remove</button></div><span class="price">' + money(unitPrice(p, x.s) * x.q) + '</span></div>';
    }).join('');
  }
  function bagTotals() {
    var sub = bag.total(), ful = bag.ful(), ship = ful === 'ship' ? 12 : 0;
    return '<div class="ful" role="radiogroup" aria-label="How would you like to get your order?">' +
      '<label><input type="radio" name="ful" value="ship"' + (ful === 'ship' ? ' checked' : '') + '><span><b>Ship it</b>$12 flat rate, UPS</span></label>' +
      '<label><input type="radio" name="ful" value="pickup"' + (ful === 'pickup' ? ' checked' : '') + '><span><b>Pick up in store</b>Cahaba Heights. We\'ll let you know when it\'s ready.</span></label></div>' +
      '<div class="bag-row"><span>Subtotal</span><span>' + money(sub) + '</span></div>' +
      '<div class="bag-row"><span>' + (ful === 'ship' ? 'Shipping' : 'Store pickup') + '</span><span>' + (ful === 'ship' ? money(ship) : 'No shipping charge') + '</span></div>' +
      '<div class="bag-row total"><span>Total before tax</span><span>' + money(sub + ship) + '</span></div>';
  }
  function renderBag() {
    var body = qs('[data-bag-body]'), foot = qs('[data-bag-foot]'); if (!body) return;
    var it = bag.items();
    if (!it.length) { body.innerHTML = '<div class="bag-empty"><p>Your bag is empty.</p><a class="btn btn-line" href="shop.html?new=1">Shop new arrivals</a></div>'; foot.hidden = true; return; }
    body.innerHTML = bagLines();
    foot.hidden = false;
    foot.innerHTML = bagTotals() + '<a class="btn btn-primary btn-block" href="cart.html">Review bag and check out</a>' +
      '<p class="demo-note">Demonstration bag. On the live site this button hands off to Shopify\'s secure checkout.</p>';
  }

  /* ---------- "shop for my child" ---------- */
  var kidEdit = null;
  function kidForm(k) {
    k = k || { name: '', g: '', sizes: [], cats: [], brands: [] };
    var counts = {}; P.forEach(function (p) { p.s.forEach(function (s) { s.c.forEach(function (c) { counts[LAD[c].key] = 1; }); }); });
    var groups = GROUPS.map(function (g) {
      var ch = LAD.filter(function (l) { return l.group === g[0] && counts[l.key]; }).map(function (l) {
        return '<button type="button" class="chip" data-kid-size="' + l.key + '" aria-pressed="' + (k.sizes.indexOf(l.key) > -1) + '">' + esc(SHORT[l.key] && l.group !== 'youth' ? l.label : l.label) + '</button>';
      }).join('');
      return '<div class="kid-group"><span class="label">' + g[1] + '</span><div class="chips">' + ch + '</div></div>';
    }).join('');
    var cats = ['dresses', 'onepiece', 'sets', 'tops', 'bottoms', 'sweaters', 'pajamas', 'layette', 'outerwear'].map(function (c) {
      return '<button type="button" class="chip" data-kid-cat="' + c + '" aria-pressed="' + ((k.cats || []).indexOf(c) > -1) + '">' + esc(CAT[c]) + '</button>';
    }).join('');
    var bc = {}; P.forEach(function (p) { bc[p.brand] = (bc[p.brand] || 0) + 1; });
    var top = Object.keys(bc).filter(function (b) { return b !== 'The Lili Pad'; }).sort(function (a, b) { return bc[b] - bc[a]; }).slice(0, 18).sort();
    var brands = top.map(function (b) { return '<button type="button" class="chip" data-kid-brand="' + esc(slug(b)) + '" aria-pressed="' + ((k.brands || []).indexOf(slug(b)) > -1) + '">' + esc(b) + '</button>'; }).join('');
    return '<form class="kid-form" data-kid-form data-id="' + esc(k.id || '') + '">' +
      '<div class="field"><label for="kid-name">Nickname</label><input id="kid-name" type="text" maxlength="18" placeholder="For example, Mae or Big brother" value="' + esc(k.name) + '" autocomplete="off"><span class="hint">A nickname is plenty. We never ask for a birthday or a photo.</span></div>' +
      '<div class="field"><span class="label">Shopping for a</span><div class="chips">' + [['girl', 'Girl'], ['boy', 'Boy'], ['', 'Either']].map(function (o) { return '<button type="button" class="chip" data-kid-g="' + o[0] + '" aria-pressed="' + ((k.g || '') === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><span class="label">Clothing size</span><span class="hint">Between sizes? Pick both.</span>' + groups + '</div>' +
      '<details class="acc"><summary>Favorite styles and brands (optional)' + IC.down + '</summary><div class="acc-in"><span class="label">Styles</span><div class="chips" style="margin:8px 0 16px">' + cats + '</div><span class="label">Brands</span><div class="chips" style="margin-top:8px">' + brands + '</div></div></details>' +
      '<div class="kid-actions"><button class="btn btn-primary" type="submit">Save and shop this size</button><button class="btn btn-line" type="button" data-kid-cancel>Cancel</button></div></form>';
  }
  function renderKidSheet() {
    var body = qs('[data-kid-body]'); if (!body) return;
    var l = kids.list(), act = kids.active();
    if (kidEdit !== null || !l.length) {
      var k = kidEdit && kidEdit !== 'new' ? l.filter(function (x) { return x.id === kidEdit; })[0] : null;
      body.innerHTML = '<h2 id="kid-h">' + (k ? 'Edit ' + esc(k.name || 'this child') : 'Shop for my child') + '</h2><p class="muted">Tell us the size once. Every page then shows what is in stock in that size, so you never open a product to find it sold out.</p>' + kidForm(k);
      return;
    }
    body.innerHTML = '<h2 id="kid-h">Shop for my child</h2><p class="muted">Pick who you are shopping for. Every page then shows what is in stock in their size.</p><ul class="kid-list">' +
      l.map(function (k) {
        var on = act && act.id === k.id;
        return '<li class="kid-row' + (on ? ' is-on' : '') + '"><span class="nt-in"><b>' + esc(k.name || 'My child') + '</b></span><span class="kid-meta">' + (k.g === 'girl' ? 'Girl' : k.g === 'boy' ? 'Boy' : 'Girl or boy') + ' · ' + esc(kids.sizeText(k)) + '</span>' +
          '<span class="kid-btns">' + (on ? '<a class="btn btn-primary btn-sm" href="shop.html">Shop for ' + esc(k.name || 'them') + '</a>' : '<button class="btn btn-primary btn-sm" type="button" data-kid-use="' + k.id + '">Shop for ' + esc(k.name || 'them') + '</button>') +
          '<button class="linkbtn" type="button" data-kid-edit="' + k.id + '">Edit</button><button class="linkbtn" type="button" data-kid-del="' + k.id + '">Remove</button></span></li>';
      }).join('') + '</ul><div class="kid-actions"><button class="btn btn-line" type="button" data-kid-edit="new">Add another child</button>' + (act ? '<button class="btn btn-soft" type="button" data-kid-use="">Show every size</button>' : '') + '</div>' +
      '<p class="demo-note">Profiles here are saved on this device only. With Shopify connected they would live in the parent\'s own customer account, and a parent can delete them at any time.</p>';
  }
  function renderKidPill() {
    var k = kids.active();
    qsa('[data-kid-pill]').forEach(function (b) {
      b.innerHTML = k ? '<span class="nt-in"><span class="nt-label">Shopping for</span> <b>' + esc(k.name || 'my child') + '</b></span>' : '<span class="nt-in"><span class="nt-label">Shop for</span> <b>my child</b></span>';
      b.setAttribute('aria-label', k ? 'Shopping for ' + (k.name || 'my child') + ', sizes ' + kids.sizeText(k) + '. Change' : 'Shop for my child: save sizes');
    });
    var bar = qs('[data-kidbar]');
    if (bar) {
      if (k) { bar.hidden = false; bar.innerHTML = '<div class="wrap"><span>Showing what is in stock in <strong>' + esc(kids.sizeText(k)) + '</strong> for <b>' + esc(k.name || 'my child') + '</b></span><button type="button" data-open="kid-sheet">Change</button><button type="button" data-kid-use="">Show every size</button></div>'; }
      else bar.hidden = true;
    }
  }

  /* ---------- size guide ---------- */
  function renderGuide() {
    var body = qs('[data-guide-body]'); if (!body || body.dataset.done) return;
    var seen = {};
    P.forEach(function (p) { p.s.forEach(function (s) { if (s.c.length === 1 && s.l) { var k = LAD[s.c[0]].key; (seen[k] = seen[k] || {})[s.l.toLowerCase()] = 1; } }); });
    body.innerHTML = '<h2 id="sg-h">Size guide</h2><p class="muted">Every brand writes sizes its own way. We sort them all onto one size run so you can shop by your child\'s size. The tag in the garment may read a little differently, and we show that on each product.</p>' +
      '<div class="table-scroll"><table class="table"><thead><tr><th>Our size</th><th>Fits</th><th>How brands label it</th></tr></thead><tbody>' +
      LAD.filter(function (l) { return seen[l.key] && l.key !== 'OS'; }).map(function (l) {
        var g = GROUPS.filter(function (g) { return g[0] === l.group; })[0];
        return '<tr><td><b>' + esc(l.label) + '</b></td><td>' + (g ? g[1] : '') + '</td><td class="muted">' + Object.keys(seen[l.key]).slice(0, 7).map(esc).join(', ') + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="demo-note">Brand measurement charts (chest, waist, height) would be added here from each brand\'s own chart once the store is connected. Not sure? Call the shop at <a href="tel:+12052981811">205.298.1811</a>.</p>';
    body.dataset.done = '1';
  }

  /* ---------- header: announce, mega, search, counts ---------- */
  function applySite() {
    var a = qs('[data-announce]');
    if (a && SITE.announce && SITE.announce.on && SITE.announce.text) {
      a.hidden = false; var t = qs('[data-announce-text]', a);
      if (SITE.announce.link) t.innerHTML = '<a href="' + esc(SITE.announce.link) + '">' + esc(SITE.announce.text) + '</a>'; else t.textContent = SITE.announce.text;
    }
    if (site.mode !== 'live') {
      var f = document.createElement('div'); f.className = 'preview-flag';
      f.textContent = site.mode === 'draft' ? 'Preview of unpublished changes. Shoppers do not see this yet.' : 'Preview of scheduled change: ' + (site.modeLabel || '');
      document.body.insertBefore(f, document.body.firstChild);
      // keep the preview flag while browsing
      qsa('a[href]').forEach(function (l) { var h = l.getAttribute('href'); if (/^[\w-]+\.html/.test(h) && h.indexOf('preview=') < 0 && h.indexOf('admin.html') < 0) l.setAttribute('href', h + (h.indexOf('?') > -1 ? '&' : '?') + 'preview=' + encodeURIComponent(params().preview)); });
    }
    var live = merge(site.live(), site.mode === 'draft' ? site.draft() || {} : {});
    qsa('[data-site]').forEach(function (el) {
      var path = el.getAttribute('data-site').split('.'), v = live;
      for (var i = 0; i < path.length && v != null; i++) v = v[path[i]];
      if (typeof v === 'string' && v) { el.textContent = v; if (el.tagName === 'A' && path[1] === 'phone') el.setAttribute('href', 'tel:+1' + v.replace(/\D/g, '')); }
    });
    qsa('[data-site-hours]').forEach(function (el) { el.innerHTML = hoursHtml(el.getAttribute('data-site-hours')); });
  }
  function hoursHtml(mode) {
    var h = SITE.hours;
    if (mode === 'table') return '<table class="table hours"><tbody>' + h.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + (r[1] ? esc(r[1]) + ' to ' + esc(r[2]) : 'Closed') + '</td></tr>'; }).join('') + '</tbody></table>';
    // group consecutive days with the same hours
    var out = [], i = 0;
    while (i < h.length) { var j = i; while (j + 1 < h.length && h[j + 1][1] === h[i][1] && h[j + 1][2] === h[i][2]) j++; out.push([i, j]); i = j + 1; }
    return out.map(function (g) { var a = h[g[0]], b = h[g[1]]; var d = g[0] === g[1] ? a[0].slice(0, 3) : a[0].slice(0, 3) + '–' + b[0].slice(0, 3); return a[1] ? d + ' ' + esc(a[1]) + '–' + esc(a[2]) : 'Closed ' + (g[0] === g[1] ? a[0] : d); }).join('<br>');
  }
  function openNow() {
    // store time is US Central
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'long', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var row = SITE.hours.filter(function (r) { return r[0] === o.weekday; })[0];
      var mins = (+o.hour % 24) * 60 + +o.minute;
      function toM(t) { var m = /(\d+)(?::(\d+))?\s*(AM|PM)/i.exec(t); if (!m) return null; var hh = +m[1] % 12 + (/PM/i.test(m[3]) ? 12 : 0); return hh * 60 + (+m[2] || 0); }
      if (!row || !row[1]) return { open: false, text: 'Closed today' };
      var a = toM(row[1]), b = toM(row[2]);
      if (mins >= a && mins < b) return { open: true, text: 'Open now until ' + row[2] };
      if (mins < a) return { open: false, text: 'Opens today at ' + row[1] };
      return { open: false, text: 'Closed for the day' };
    } catch (e) { return null; }
  }
  function megaInit() {
    var counts = {}; P.forEach(function (p) { p.s.forEach(function (s) { s.c.forEach(function (c) { counts[LAD[c].key] = (counts[LAD[c].key] || 0) + 1; }); }); });
    qsa('[data-mega-sizes]').forEach(function (ul) {
      var gs = ul.getAttribute('data-mega-sizes').split(',');
      ul.innerHTML = LAD.filter(function (l) { return gs.indexOf(l.group) > -1 && counts[l.key] > 5 && l.key[0] !== 'Y'; }).map(function (l) { return '<li><a href="shop.html?s=' + encodeURIComponent(l.key) + '&amp;stock=1">' + esc(l.label) + '</a></li>'; }).join('');
    });
    var bc = {}; P.forEach(function (p) { bc[p.brand] = (bc[p.brand] || 0) + 1; });
    var top = Object.keys(bc).filter(function (b) { return b !== 'The Lili Pad' && b !== 'Set'; }).sort(function (a, b) { return bc[b] - bc[a]; }).slice(0, 20).sort();
    qsa('[data-mega-brands]').forEach(function (ul) { ul.innerHTML = top.map(function (b) { return '<li><a href="shop.html?b=' + esc(slug(b)) + '">' + esc(b) + '</a></li>'; }).join(''); });
    qsa('[data-brand-count]').forEach(function (el) { el.textContent = Object.keys(bc).length + ' brands in the shop right now, from layette to youth.'; });
    var hdr = qs('[data-hdr]'), cur = null, t;
    function show(k) {
      clearTimeout(t);
      if (cur === k) return;
      qsa('[data-mega-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-mega-panel') !== k; });
      qsa('[data-mega]').forEach(function (a) { a.setAttribute('aria-expanded', a.getAttribute('data-mega') === k ? 'true' : 'false'); });
      cur = k;
    }
    function hide() { t = setTimeout(function () { show(null); }, 140); }
    qsa('[data-mega]').forEach(function (a) {
      a.addEventListener('mouseenter', function () { clearTimeout(t); t = setTimeout(function () { show(a.getAttribute('data-mega')); }, 90); });
      a.addEventListener('focus', function () { show(a.getAttribute('data-mega')); });
      a.addEventListener('click', function (e) { if (window.matchMedia('(hover:none)').matches && cur !== a.getAttribute('data-mega')) { e.preventDefault(); show(a.getAttribute('data-mega')); } });
    });
    qsa('.nav a:not([data-mega])').forEach(function (a) { a.addEventListener('mouseenter', hide); a.addEventListener('focus', function () { show(null); }); });
    qsa('[data-mega-panel]').forEach(function (p) { p.addEventListener('mouseenter', function () { clearTimeout(t); }); p.addEventListener('mouseleave', hide); });
    var nav = qs('.nav'); if (nav) nav.addEventListener('mouseleave', hide);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) show(null); });
    document.addEventListener('focusin', function (e) { if (cur && hdr && !hdr.contains(e.target)) show(null); });
  }
  function searchInit() {
    var form = qs('[data-search-form]'), input = qs('[data-search-input]'), sug = qs('[data-search-sug]');
    if (!form) return;
    var act = -1;
    function render() {
      var q = input.value.trim();
      if (q.length < 2) { sug.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }
      var ql = q.toLowerCase(), k = kids.active();
      var prods = sortList(search(q), 'feat').slice(0, 5);
      var cats = M.cats.filter(function (c) { return c[1].toLowerCase().indexOf(ql) > -1 && c[0] !== 'other'; }).slice(0, 3);
      var bset = {}; P.forEach(function (p) { if (p.brand.toLowerCase().indexOf(ql) > -1) bset[p.brand] = (bset[p.brand] || 0) + 1; });
      var brands = Object.keys(bset).sort(function (a, b) { return bset[b] - bset[a]; }).slice(0, 3);
      var occ = OCC.filter(function (o) { return o.label.toLowerCase().indexOf(ql) > -1; }).slice(0, 2);
      var szs = LAD.filter(function (l) { return (l.label.toLowerCase() === ql || l.key.toLowerCase() === ql || (SHORT[l.key] || '').toLowerCase() === ql); }).slice(0, 2);
      var h = '';
      var links = [];
      szs.forEach(function (l) { links.push(['shop.html?s=' + encodeURIComponent(l.key) + '&stock=1', 'In stock in size ' + l.label, 'Shop by size']); });
      cats.forEach(function (c) { links.push(['shop.html?c=' + c[0], c[1], 'Category']); });
      brands.forEach(function (b) { links.push(['shop.html?b=' + slug(b), b, bset[b] + ' pieces']); });
      occ.forEach(function (o) { links.push(['shop.html?o=' + o.key, o.label, 'Collection']); });
      if (k && prods.length) links.unshift(['shop.html?q=' + encodeURIComponent(q), '“' + q + '” in ' + (k.name || 'my child') + '\'s size', 'In stock in ' + kids.sizeText(k)]);
      if (links.length) h += '<h4>Suggestions</h4>' + links.map(function (l) { return '<a href="' + esc(l[0]) + '"><span>' + esc(l[1]) + '<small>' + esc(l[2]) + '</small></span></a>'; }).join('');
      if (prods.length) h += '<h4>Products</h4>' + prods.map(function (p) { return '<a href="product.html?h=' + encodeURIComponent(p.h) + '">' + (p.i ? '<img src="' + esc(img(p, 120)) + '" alt="">' : '') + '<span>' + esc(p.t) + '<small>' + esc(p.brand) + ' · ' + money(p.p) + '</small></span></a>'; }).join('');
      if (!prods.length && !links.length) h = '<a href="shop.html"><span>Nothing matches “' + esc(q) + '” yet<small>Try a brand, a color or a style like bubble or pajamas</small></span></a>';
      else h += '<a class="sug-all" href="shop.html?q=' + encodeURIComponent(q) + '">See all results for “' + esc(q) + '”</a>';
      sug.innerHTML = h; sug.hidden = false; input.setAttribute('aria-expanded', 'true'); act = -1;
    }
    input.addEventListener('input', render);
    input.addEventListener('focus', render);
    input.addEventListener('keydown', function (e) {
      var links = qsa('a', sug);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (sug.hidden || !links.length) return; e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length; links.forEach(function (l, i) { l.classList.toggle('is-active', i === act); }); }
      else if (e.key === 'Enter' && act > -1 && links[act]) { e.preventDefault(); location.href = links[act].href; }
      else if (e.key === 'Escape') { sug.hidden = true; }
    });
    document.addEventListener('click', function (e) { if (!form.contains(e.target) && !e.target.closest('[data-search-toggle]')) { sug.hidden = true; } });
    var tg = qs('[data-search-toggle]');
    if (tg) tg.addEventListener('click', function () { form.classList.toggle('is-open'); if (form.classList.contains('is-open')) input.focus(); });
  }
  function counts() {
    var b = bag.count(), w = wish.list().length;
    qsa('[data-bag-count]').forEach(function (el) { el.textContent = b; el.hidden = !b; });
    qsa('[data-wish-count]').forEach(function (el) { el.textContent = w; el.hidden = !w; });
  }
  function syncWish() {
    qsa('[data-wish]').forEach(function (b) { var on = wish.has(b.getAttribute('data-wish')); b.setAttribute('aria-pressed', on); if (b.classList.contains('btn')) b.textContent = on ? 'Saved' : 'Save to wishlist'; });
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target, el;
    if ((el = t.closest('[data-open]'))) { e.preventDefault(); open(el.getAttribute('data-open')); return; }
    if ((el = t.closest('[data-close]'))) { close(); return; }
    if ((el = t.closest('[data-wish]'))) { e.preventDefault(); var on = wish.toggle(el.getAttribute('data-wish')); toast(on ? 'Saved to your wishlist.' : 'Removed from your wishlist.'); return; }
    if ((el = t.closest('[data-quick]'))) { e.preventDefault(); quickView(el.getAttribute('data-quick')); return; }
    if ((el = t.closest('[data-qadd]'))) { e.preventDefault(); quickAdd(el.getAttribute('data-qadd'), el.closest('.pc')); return; }
    if ((el = t.closest('[data-pop-close]'))) { var pc = el.closest('.pc'); el.closest('.pc-sizes-pop').remove(); if (pc) pc.classList.remove('is-adding'); return; }
    if ((el = t.closest('[data-add-size]'))) {
      var pop = el.closest('.pc-sizes-pop'), p = byH[pop.dataset.h], s = p.s.filter(function (s) { return s.l === el.getAttribute('data-add-size'); })[0];
      if (bag.add(p.h, s.l)) added(p, s);
      var pc2 = pop.closest('.pc'); pop.remove(); if (pc2) pc2.classList.remove('is-adding'); return;
    }
    if ((el = t.closest('[data-qv-size]'))) {
      var body = qs('[data-quick-body]'); body.dataset.size = el.getAttribute('data-qv-size');
      qsa('[data-qv-size]', body).forEach(function (b) { b.classList.toggle('is-on', b === el); });
      var lab = qs('[data-qv-pick]', body); if (lab) lab.textContent = el.textContent; return;
    }
    if ((el = t.closest('[data-qv-add]'))) {
      var b2 = qs('[data-quick-body]'), p2 = byH[b2.dataset.h];
      if (!b2.dataset.size) { toast('Choose a size first.'); return; }
      var s2 = p2.s.filter(function (s) { return s.l === b2.dataset.size; })[0];
      if (bag.add(p2.h, s2.l)) { close(); added(p2, s2); } return;
    }
    if ((el = t.closest('[data-qty]'))) { var i = +el.getAttribute('data-qty'), it = bag.items()[i]; if (it) bag.setQty(i, it.q + +el.getAttribute('data-d')); return; }
    if ((el = t.closest('[data-kid-size],[data-kid-cat],[data-kid-brand]'))) { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true'); return; }
    if ((el = t.closest('[data-kid-g]'))) { qsa('[data-kid-g]', el.parentNode).forEach(function (b) { b.setAttribute('aria-pressed', b === el); }); return; }
    if ((el = t.closest('[data-kid-edit]'))) { kidEdit = el.getAttribute('data-kid-edit'); renderKidSheet(); return; }
    if ((el = t.closest('[data-kid-cancel]'))) { kidEdit = null; if (kids.list().length) renderKidSheet(); else close(); return; }
    if ((el = t.closest('[data-kid-del]'))) { kids.remove(el.getAttribute('data-kid-del')); kidEdit = null; renderKidSheet(); toast('Profile removed.'); return; }
    if ((el = t.closest('[data-kid-use]'))) {
      var id = el.getAttribute('data-kid-use') || null; kids.setActive(id); close();
      if (id) { var k = kids.active(); toast('Now showing what is in stock in ' + kids.sizeText(k) + '.'); }
      else toast('Showing every size.');
      if (LP.onKidChange) LP.onKidChange(); return;
    }
  });
  document.addEventListener('change', function (e) { if (e.target.name === 'ful') bag.ful(e.target.value); });
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.matches('[data-kid-form]')) {
      e.preventDefault();
      var sizes = qsa('[data-kid-size][aria-pressed="true"]', f).map(function (b) { return b.getAttribute('data-kid-size'); });
      if (!sizes.length) { toast('Pick at least one clothing size.'); return; }
      var g = qs('[data-kid-g][aria-pressed="true"]', f);
      var k = { id: f.dataset.id || '', name: qs('#kid-name', f).value.trim().slice(0, 18) || 'My child', g: g ? g.getAttribute('data-kid-g') : '', sizes: sizes,
        cats: qsa('[data-kid-cat][aria-pressed="true"]', f).map(function (b) { return b.getAttribute('data-kid-cat'); }),
        brands: qsa('[data-kid-brand][aria-pressed="true"]', f).map(function (b) { return b.getAttribute('data-kid-brand'); }) };
      kids.upsert(k); kidEdit = null; close();
      toast('Saved. Showing what is in stock in ' + kids.sizeText(k) + ' for ' + k.name + '.');
      if (LP.onKidChange) LP.onKidChange(); else if (!/shop\.html/.test(location.pathname)) location.href = 'shop.html';
      return;
    }
    if (f.matches('[data-demo-form]')) { e.preventDefault(); toast(f.getAttribute('data-demo-form')); f.reset(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside an open dialog
      var w = qs('.drawer-wrap.is-open,.sheet-wrap.is-open'); if (!w) return;
      var f = qsa('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', w).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  function railButtons() {
    qsa('[data-rail-prev],[data-rail-next]').forEach(function (b) {
      b.addEventListener('click', function () { var r = document.getElementById(b.getAttribute('data-rail-prev') || b.getAttribute('data-rail-next')); if (r) r.scrollBy({ left: (b.hasAttribute('data-rail-next') ? 1 : -1) * r.clientWidth * 0.85, behavior: 'smooth' }); });
    });
  }
  listeners.push(function (what) {
    counts();
    if (what === 'bag') { if (qs('#bag.is-open')) renderBag(); }
    if (what === 'wish') syncWish();
    if (what === 'kids') renderKidPill();
  });

  var LP = window.LP = {
    P: P, M: M, byH: byH, LAD: LAD, LKEY: LKEY, SHORT: SHORT, GROUPS: GROUPS, CAT: CAT, OCC: OCC, COL: COL, IC: IC, SPRIG: window.LPSPRIG || '',
    esc: esc, slug: slug, money: money, qs: qs, qsa: qsa, load: load, save: save, params: params,
    img: img, imgX: imgX, unitPrice: unitPrice, pct: pct, inStock: inStock, disp: disp, fits: fits, ladKeys: ladKeys, returnTerms: returnTerms,
    search: search, filter: filter, sortList: sortList, sizeKeysFor: sizeKeysFor, list: list,
    card: card, rail: rail, media: media, badges: badges, priceHtml: priceHtml, availLine: availLine, sizeButtons: sizeButtons,
    bag: bag, wish: wish, recent: recent, kids: kids, bis: bis, site: site, SITE: SITE, merge: merge, hoursHtml: hoursHtml, openNow: openNow,
    toast: toast, open: open, close: close, quickView: quickView, quickAdd: quickAdd, added: added, bagLines: bagLines, bagTotals: bagTotals,
    on: function (fn) { listeners.push(fn); }, changed: changed, ctxSizes: null, onKidChange: null, railButtons: railButtons
  };
  function init() { applySite(); megaInit(); searchInit(); counts(); renderKidPill(); railButtons(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
