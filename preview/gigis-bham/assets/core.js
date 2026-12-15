/* GiGi's Bham concept — shared data + storage layer.
   Loaded by every storefront page AND by admin.html, so an edit made in the dashboard
   is read back by the storefront from the same browser storage.
   Nothing here talks to Shopify: the catalog is a snapshot of the store's public feed
   and every write stays in this browser (localStorage). */
(function () {
  'use strict';
  var D = window.GG_DATA || { meta: {}, products: [] };
  var K = {
    site: 'ggb_site_v1',        // { published, draft, scheduled:{at,content}, log:[] }
    prod: 'ggb_prod_v1',        // { handle: {t,p,hidden,feat,women,occ:[],sz:{key:0|1},im:[urls]} }
    outfits: 'ggb_outfits_v1',  // staff-made + edited outfits (seed outfits merged in)
    books: 'ggb_books_v1',      // lookbooks
    mkt: 'ggb_mkt_v1',          // marketing: banners, campaigns, sale, newsletter, social
    inbox: 'ggb_inbox_v1',      // { inquiries:[], bis:[], shopping:[] } written by storefront forms
    orders: 'ggb_orders_v1',    // demo orders placed through the demo checkout
    bag: 'ggb_bag_v1', wish: 'ggb_wish_v1', recent: 'ggb_recent_v1', dept: 'ggb_dept_v1',
    acct: 'ggb_acct_v1', staff: 'ggb_staff_v1'
  };

  function read(k, fb) {
    try { var v = localStorage.getItem(k); return v == null ? fb : JSON.parse(v); } catch (e) { return fb; }
  }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('storage full or blocked', e); return false; }
    try { window.dispatchEvent(new CustomEvent('gg:change', { detail: { key: k } })); } catch (e) {}
    return true;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid(p) { return (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { n = Number(n) || 0; return '$' + (Math.round(n * 100) % 100 === 0 ? n.toFixed(0) : n.toFixed(2)); }
  function img(src, w) { if (!src) return ''; if (/^(data:|img\/|blob:)/.test(src)) return src; return src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=' + (w || 600); }

  /* ---------- labels ---------- */
  var DEPTS = {
    tween: { name: 'Tween', range: '7–16', note: 'Girls’ sizes 7 to 16' },
    junior: { name: 'Juniors', range: '00–10', note: 'Junior sizes XS to L' },
    women: { name: 'Women’s', range: 'XS–L', note: 'The Ladies collection, for moms too' }
  };
  var CATS = {
    tops: 'Tops & tees', sweaters: 'Sweaters', sweatshirts: 'Sweatshirts & hoodies', dresses: 'Dresses & rompers',
    skirts: 'Skirts & skorts', shorts: 'Shorts', pants: 'Pants', jeans: 'Jeans', sets: 'Sets', activewear: 'Activewear',
    pajamas: 'Pajamas', outerwear: 'Jackets & vests', swim: 'Swim', accessories: 'Accessories'
  };
  var GROUPS = { tops: 'Tops', bottoms: 'Bottoms', dresses: 'Dresses', sets: 'Sets', activewear: 'Activewear', pajamas: 'Pajamas', outerwear: 'Jackets & vests', swim: 'Swim', accessories: 'Accessories' };
  var OCCS = { gameday: 'Game day', school: 'School', vacation: 'Vacation', special: 'Special occasion', casual: 'Casual', cozy: 'Cozy at home', holiday: 'Holiday', active: 'Active', seasonal: 'Seasonal' };
  var COLORS = { pink: ['Pink', '#FF7EB6'], red: ['Red', '#D90429'], orange: ['Orange', '#F28C28'], yellow: ['Yellow', '#FFD43B'], green: ['Green', '#2E8B57'], blue: ['Blue', '#2F6FDE'], purple: ['Purple', '#9B7BFF'], white: ['White & cream', '#FFFDF7'], black: ['Black', '#000000'], grey: ['Grey', '#A7A7A7'], brown: ['Brown & tan', '#8A5A3C'] };
  var SIZE_FILTERS = {
    tween: [['7', '7'], ['8', '8'], ['10', '10'], ['12', '12'], ['14', '14'], ['16', '16']],
    junior: [['J-XS', 'XS', '00'], ['J-S', 'S', '0–2'], ['J-M', 'M', '4–6'], ['J-L', 'L', '8–10'], ['J-XL', 'XL', '12']],
    waist: [['W24', '24'], ['W25', '25'], ['W26', '26'], ['W27', '27'], ['W28', '28'], ['W29', '29'], ['W30', '30']]
  };

  /* ---------- site content (what the Website editor changes) ---------- */
  var SITE_DEFAULT = {
    announce: { on: true, items: [
      'Get 15% off your first order with code Be You',
      '$12 flat rate UPS shipping. Order by 1 PM, ships the same day Monday to Friday',
      'In-store pickup at Heights Village. We’ll let you know when it’s ready'
    ] },
    hero: {
      issue: 'The holiday issue',
      headline: 'It’s best to be you',
      sub: 'Fun fashion for girls, sizes 7 to 16 and juniors. Wear your heart on your sleeve.',
      cta: 'Shop new arrivals', ctaHref: 'shop.html?new=1',
      photo: 'img/girls-two.webp',
      stickers: ['red-merry-sweater', 'pink-tweed-shift-dress-26', 'butter-white-stitch-sweatshirt', 'prty-in-pink-suede-bow-skt-26', 'grey-roll-tide-sweatshirt-llm']
    },
    trending: ['toffee-livvy-sweatshrt-26', 'light-blue-light-blue-sweatshirt-llm', 'red-velour-serena-dress-26', 'lavender-lulu-mac-tank', 'nini-blue-harbor-wide-leg', 'lav-spag-strap-dress-26', 'dg-velour-libba-skirt-26', 'sweet-holiday-pj-set'],
    brands: ['Pleat', 'Lulu Mac', 'Hayden Girls', 'Tenly', 'DL1961', 'Tractr', 'Miss Behave', 'iScream', 'ERGE', 'Mayoral', 'T2Love', 'Molly Bracken'],
    seasonal: [
      { id: 'christmas', on: true, title: 'Christmas', blurb: 'Plaid, velour, MERRY sweaters and matching pajamas.' },
      { id: 'sweaters', on: true, title: 'Sweaters', blurb: 'Cable knits, cardigans and the cozy ones.' },
      { id: 'pajamas', on: true, title: 'Pajamas', blurb: 'Sleepover sets and plush shorts.' },
      { id: 'coats', on: true, title: 'Jackets & vests', blurb: 'Puffers, faux fur and a coat or two.' }
    ],
    store: {
      name: 'GiGi’s', addr1: '3138 Heights Village', addr2: 'Birmingham, AL 35243', phone: '205.593.4586', email: 'sally@lilipadbham.com',
      hours: [['Monday to Friday', '9:30 AM – 5 PM'], ['Saturday', '10 AM – 5 PM'], ['Sunday', 'Closed']]
    },
    promo: { on: true, title: 'Get on the list', text: 'Subscribe and get 15% off your first order using code Be You.', code: 'Be You' },
    personalShopping: { on: true }
  };
  function mergeSite(base, over) {
    var out = clone(base); if (!over) return out;
    Object.keys(over).forEach(function (k) {
      if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
        Object.keys(over[k]).forEach(function (j) { out[k][j] = over[k][j]; });
      } else out[k] = over[k];
    });
    return out;
  }
  function siteState() {
    var s = read(K.site, null) || { published: null, draft: null, scheduled: null, log: [] };
    // a scheduled publish goes live the first time anyone loads a page after its time
    if (s.scheduled && s.scheduled.at && new Date(s.scheduled.at).getTime() <= Date.now()) {
      s.published = s.scheduled.content; s.log = (s.log || []).concat([{ at: new Date().toISOString(), what: 'Scheduled changes went live', who: s.scheduled.who || 'Scheduler' }]);
      s.scheduled = null; write(K.site, s);
    }
    return s;
  }
  var PREVIEW_DRAFT = /[?&]preview=draft/.test(location.search);
  function site(mode) {
    var s = siteState();
    var over = (mode === 'draft' || (mode == null && PREVIEW_DRAFT)) ? (s.draft || s.published) : s.published;
    return mergeSite(SITE_DEFAULT, over);
  }
  function saveDraft(content) { var s = siteState(); s.draft = content; return write(K.site, s); }
  function publishSite(content, who) {
    var s = siteState(); s.published = content; s.draft = null;
    s.log = (s.log || []).concat([{ at: new Date().toISOString(), what: 'Published website changes', who: who || 'Staff' }]).slice(-30);
    write(K.site, s);
  }
  function scheduleSite(content, at, who) {
    var s = siteState(); s.scheduled = { at: at, content: content, who: who || 'Staff' }; s.draft = null;
    s.log = (s.log || []).concat([{ at: new Date().toISOString(), what: 'Scheduled changes for ' + new Date(at).toLocaleString(), who: who || 'Staff' }]).slice(-30);
    write(K.site, s);
  }
  function resetSite() { write(K.site, { published: null, draft: null, scheduled: null, log: [] }); }

  /* ---------- products (feed snapshot + staff overrides) ---------- */
  var _cache = null;
  function overrides() { return read(K.prod, {}); }
  function saveOverride(h, patch) {
    var o = overrides(); o[h] = Object.assign({}, o[h] || {}, patch);
    Object.keys(o[h]).forEach(function (k) { if (o[h][k] === undefined || o[h][k] === null) delete o[h][k]; });
    write(K.prod, o); _cache = null;
  }
  function clearOverride(h) { var o = overrides(); delete o[h]; write(K.prod, o); _cache = null; }
  function products(includeHidden) {
    if (!_cache) {
      var o = overrides();
      _cache = D.products.map(function (p) {
        var v = o[p.h]; var r = Object.assign({}, p);
        r.women = p.d === 'junior';            // Women’s mirrors the Ladies inventory until staff says otherwise
        if (v) {
          if (v.t) r.t = v.t;
          if (v.p != null) { r.p = Number(v.p); if (r.cp && r.cp <= r.p) { r.cp = 0; r.off = 0; } else if (r.cp) r.off = Math.round((1 - r.p / r.cp) * 100); }
          if (v.hidden) r.hidden = 1;
          if (v.feat != null) r.feat = v.feat ? 1 : 0;
          if (v.women != null) r.women = !!v.women;
          if (v.d) r.d = v.d;
          if (v.c) r.c = v.c;
          if (v.occ) r.occ = v.occ.slice();
          if (v.sale != null) r.sale = v.sale ? 1 : 0;
          if (v.sz) r.sz = p.sz.map(function (s) { return v.sz[s.k] == null ? s : Object.assign({}, s, { a: v.sz[s.k] ? 1 : 0 }); });
          if (v.im && v.im.length) r.im = v.im.map(function (u) { return typeof u === 'string' ? { s: u, w: 1000, h: 1250 } : u; });
          r.edited = 1;
        }
        r.inStock = r.sz.some(function (s) { return s.a; });
        r.left = r.sz.filter(function (s) { return s.a; }).length;
        return r;
      });
    }
    return includeHidden ? _cache : _cache.filter(function (p) { return !p.hidden; });
  }
  function product(h) { var all = products(true); for (var i = 0; i < all.length; i++) if (all[i].h === h) return all[i]; return null; }
  window.addEventListener('storage', function (e) { if (e.key === K.prod) _cache = null; });

  function inDept(p, d) {
    if (!d || d === 'all') return true;
    if (p.d === 'all') return true;
    if (d === 'women') return !!p.women;
    return p.d === d;
  }
  function sizeLabel(s) { return s.l + (s.s && s.s !== 'waist' ? ' (' + s.s + ')' : ''); }
  function hasSize(p, key, onlyAvail) { return p.sz.some(function (s) { return (!onlyAvail || s.a) && s.f.indexOf(key) > -1; }); }

  /* collections used by menus, the homepage and shop.html?col= */
  var COLLECTIONS = {
    christmas: { title: 'Christmas', test: function (p) { return p.occ.indexOf('holiday') > -1; } },
    sweaters: { title: 'Sweaters', test: function (p) { return p.c === 'sweaters'; } },
    pajamas: { title: 'Pajamas', test: function (p) { return p.c === 'pajamas'; } },
    coats: { title: 'Jackets & vests', test: function (p) { return p.c === 'outerwear'; } },
    gameday: { title: 'Game day', test: function (p) { return p.occ.indexOf('gameday') > -1; } },
    denim: { title: 'Denim', test: function (p) { return !!p.dn; } },
    sale: { title: 'Sale', test: function (p) { return !!p.sale; } },
    new: { title: 'New arrivals', test: function (p) { return !!p.nw || isNew(p); } },
    best: { title: 'Best sellers', test: function (p) { return p.bs != null; } }
  };
  var NEWEST = D.products.length ? D.products.map(function (p) { return p.pub; }).sort().slice(-1)[0] : '';
  function isNew(p) { // published in the 30 days before the newest item in the feed
    if (!NEWEST) return false;
    return (new Date(NEWEST) - new Date(p.pub)) / 864e5 <= 30;
  }

  /* ---------- outfits + lookbooks ---------- */
  function outfits(all) {
    var saved = read(K.outfits, null);
    var list = saved || clone(window.GG_SEED_OUTFITS || []);
    return all ? list : list.filter(function (o) { return o.status === 'published'; });
  }
  function saveOutfits(list) { return write(K.outfits, list); }
  function outfit(id) { return outfits(true).filter(function (o) { return o.id === id; })[0] || null; }
  function books(all) {
    var saved = read(K.books, null);
    var list = saved || clone(window.GG_SEED_BOOKS || []);
    return all ? list : list.filter(function (b) { return b.status === 'published'; });
  }
  function saveBooks(list) { return write(K.books, list); }

  /* ---------- marketing ---------- */
  var MKT_DEFAULT = {
    banner: { on: false, text: '', href: 'shop.html?col=sale', tone: 'hot' },          // promo strip under the header
    sale: { on: false, label: '', pct: 0, scope: 'all' },                              // display-only in the demo
    featured: ['christmas', 'sweaters', 'pajamas', 'coats'],
    newsletter: { provider: 'Shopify Email', list: 'Website signups', doubleOptIn: false, welcomeCode: 'Be You' },
    campaigns: [], social: []
  };
  function mkt() { return mergeSite(MKT_DEFAULT, read(K.mkt, null)); }
  function saveMkt(m) { return write(K.mkt, m); }

  /* ---------- shopper state ---------- */
  function bag() { return read(K.bag, []); }
  function saveBag(b) { write(K.bag, b); }
  function addToBag(h, sizeKey, qty) {
    var b = bag(), q = qty || 1, hit = b.filter(function (l) { return l.h === h && l.k === sizeKey; })[0];
    if (hit) hit.q += q; else b.push({ h: h, k: sizeKey, q: q });
    saveBag(b); return b;
  }
  function bagCount() { return bag().reduce(function (n, l) { return n + l.q; }, 0); }
  function bagLines() {
    return bag().map(function (l) {
      if (l.gift) return { gift: 1, amount: l.amount, q: l.q, line: l, total: l.amount * l.q };
      var p = product(l.h); if (!p) return null;
      var s = p.sz.filter(function (x) { return x.k === l.k; })[0];
      return { p: p, s: s, q: l.q, line: l, total: p.p * l.q };
    }).filter(Boolean);
  }
  function wish() { return read(K.wish, []); }             // [{h, k?}]
  function inWish(h) { return wish().some(function (w) { return w.h === h; }); }
  function toggleWish(h, k) {
    var w = wish(), i = -1; w.forEach(function (x, n) { if (x.h === h) i = n; });
    if (i > -1) w.splice(i, 1); else w.unshift({ h: h, k: k || '', at: Date.now() });
    write(K.wish, w); return i === -1;
  }
  function setWishSize(h, k) { var w = wish(); w.forEach(function (x) { if (x.h === h) x.k = k; }); write(K.wish, w); }
  function recent() { return read(K.recent, []); }
  function seen(h) { var r = recent().filter(function (x) { return x !== h; }); r.unshift(h); write(K.recent, r.slice(0, 12)); }
  function dept() { return read(K.dept, ''); }
  function setDept(d) { write(K.dept, d || ''); }

  /* ---------- storefront forms land in the dashboard inbox ---------- */
  function inbox() { var i = read(K.inbox, null) || {}; return { inquiries: i.inquiries || [], bis: i.bis || [], shopping: i.shopping || [] }; }
  function addInbox(kind, entry) {
    var i = inbox(); entry.id = uid(kind); entry.at = new Date().toISOString(); entry.status = 'new'; entry.live = 1;
    i[kind].unshift(entry); write(K.inbox, i); return entry;
  }
  function saveInbox(i) { write(K.inbox, i); }
  function orders() { return read(K.orders, []); }
  function addOrder(o) { var l = orders(); o.id = 'D' + (1001 + l.length); o.at = new Date().toISOString(); o.demo = 1; l.unshift(o); write(K.orders, l); return o; }

  window.GG = {
    K: K, read: read, write: write, clone: clone, uid: uid, esc: esc, money: money, img: img,
    data: D, meta: D.meta || {},
    DEPTS: DEPTS, CATS: CATS, GROUPS: GROUPS, OCCS: OCCS, COLORS: COLORS, SIZE_FILTERS: SIZE_FILTERS, COLLECTIONS: COLLECTIONS,
    SITE_DEFAULT: SITE_DEFAULT, site: site, siteState: siteState, saveDraft: saveDraft, publishSite: publishSite, scheduleSite: scheduleSite, resetSite: resetSite, mergeSite: mergeSite,
    products: products, product: product, overrides: overrides, saveOverride: saveOverride, clearOverride: clearOverride,
    inDept: inDept, sizeLabel: sizeLabel, hasSize: hasSize, isNew: isNew,
    outfits: outfits, saveOutfits: saveOutfits, outfit: outfit, books: books, saveBooks: saveBooks,
    MKT_DEFAULT: MKT_DEFAULT, mkt: mkt, saveMkt: saveMkt,
    bag: bag, saveBag: saveBag, addToBag: addToBag, bagCount: bagCount, bagLines: bagLines,
    wish: wish, inWish: inWish, toggleWish: toggleWish, setWishSize: setWishSize, recent: recent, seen: seen, dept: dept, setDept: setDept,
    inbox: inbox, addInbox: addInbox, saveInbox: saveInbox, orders: orders, addOrder: addOrder,
    previewDraft: PREVIEW_DRAFT
  };
})();
