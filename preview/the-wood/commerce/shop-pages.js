/* THE WOOD COMMERCE — page renderers. One function per page, picked by <body data-page>. */
(function () {
  'use strict';
  var W = window.Wood, S = window.WoodSite, Shop = window.Shop, esc = W.esc, C = 'commerce';
  var $ = function (id) { return document.getElementById(id); };
  var page = document.body.dataset.page, url = Shop.url;
  var qs = new URLSearchParams(location.search);
  var COLS = { all: { name: 'Shop all', blurb: 'Everything on the floor right now, plus what just sold so you know what comes through.' },
    'new': { name: 'New arrivals', blurb: 'Listed in the last two weeks.' },
    vintage: { name: 'Vintage clothing', blurb: 'Jackets, crewnecks, tees, denim and workwear. One of each.', img: 'l-racks-window' },
    streetwear: { name: 'Streetwear', blurb: 'Hand-dyed, cut, sewn and embroidered at the shop.', img: 'p-wood-hoodie' },
    hats: { name: 'Hats', blurb: 'Deadstock snapbacks, reshaped classics and The Wood lids.', img: 'l-hats-lot' },
    sneakers: { name: 'Sneakers', blurb: 'Cleaned in house before they hit the shelf.', img: 'p-j7' },
    skate: { name: 'Skate', blurb: 'Decks and the pairs that can take it.', img: 'l-mini-ramp' } };
  function igHandle(u) { var m = /instagram\.com\/([^/?#]+)/.exec(u || ''); return m ? '@' + m[1] : 'Instagram'; }
  function inCol(p, c) { if (c === 'all') return true; if (c === 'new') return W.isNew(p); return p.cats.indexOf(c) >= 0; }
  function newest(a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }
  function stamp(el, text) { el.innerHTML = String(text || '').split(/\s+/).filter(Boolean).map(function (w, i) { return '<span class="w" style="--i:' + i + '">' + esc(w) + '</span>'; }).join(' '); }
  function evDate(iso) { var d = new Date(iso); return '<div class="evdate"><span>' + d.toLocaleDateString('en-US', { month: 'short' }) + '</span><b>' + d.getDate() + '</b><span>' + d.toLocaleDateString('en-US', { weekday: 'short' }) + '</span></div>'; }
  function upcomingEvents(st) { var t = new Date(); t.setHours(0, 0, 0, 0); return (st.events || []).filter(function (e) { return e.published && e.type === 'event' && new Date(e.date) >= t; }).sort(function (a, b) { return new Date(a.date) - new Date(b.date); }); }
  function when(iso) { var d = new Date(iso); return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }

  /* countdown blocks: <div class="cx-count" data-until="ISO"> */
  function countHtml(iso) { return '<div class="cx-count" data-until="' + esc(iso) + '" role="timer" aria-label="Time until release"><div><b data-u="d">0</b><span>Days</span></div><div><b data-u="h">0</b><span>Hrs</span></div><div><b data-u="m">0</b><span>Min</span></div><div><b data-u="s">0</b><span>Sec</span></div></div>'; }
  var tick = null;
  function runCounts() {
    function paint() {
      var flip = false;
      [].forEach.call(document.querySelectorAll('.cx-count'), function (el) {
        var ms = new Date(el.dataset.until).getTime() - Date.now(); if (ms <= 0) { flip = true; ms = 0; }
        var s = Math.floor(ms / 1000), v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
        Object.keys(v).forEach(function (k) { el.querySelector('[data-u=' + k + ']').textContent = String(v[k]).padStart(2, '0'); });
      });
      if (flip) { clearInterval(tick); tick = null; setTimeout(function () { if (R[page]) R[page](W.get(C)); }, 600); }
    }
    if (tick) clearInterval(tick);
    if (document.querySelector('.cx-count')) { paint(); tick = setInterval(paint, 1000); }
  }
  function dropLists(st) {
    var o = { live: [], upcoming: [], archive: [] };
    (st.drops || []).forEach(function (d) { o[W.dropState(d)].push(d); });
    o.upcoming.sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    o.live.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    o.archive.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    return o;
  }
  function dropProducts(st, d) { return (d.productIds || []).map(Shop.byId).filter(Boolean); }
  function notifyForm(d, small) { return '<form class="cx-inline" data-notify="" data-drop="' + esc(d.id) + '" novalidate><input type="email" name="email" aria-label="Email address" placeholder="you@example.com" autocomplete="email" inputmode="email"><button class="btn ' + (small ? 'btn--sm ' : '') + '" type="submit">Notify me</button></form><p class="cx-form-msg" role="status"></p>'; }

  var R = {};

  /* ================= HOME ================= */
  R.home = function (st) {
    var h = st.site.hero, prods = st.products;
    stamp($('heroH'), h.headline); $('heroSub').textContent = h.sub; $('heroImg').src = W.src(h.img);
    $('heroCta1').textContent = h.cta1; $('heroCta2').textContent = h.cta2;
    var fresh = prods.filter(W.isNew).filter(function (p) { return Shop.avail(p).state !== 'soon'; });
    $('heroPill').textContent = fresh.length ? fresh.length + ' new ' + (fresh.length === 1 ? 'piece' : 'pieces') + ' this week' : 'Vintage for the people';
    S.tape($('homeTape'), ['One of one', 'True vintage', 'Clean kicks', 'Made in house', 'Ships from Birmingham', 'Free local pickup']);

    var dl = dropLists(st), next = dl.upcoming[0], host = $('nextDrop');
    host.hidden = !next;
    if (next) host.innerHTML = '<div class="wrap cx-drop__in"><img class="cx-drop__pic" src="' + W.src(next.img, true) + '" alt=""><div><p class="tag">Next drop</p><h2 class="slab cx-drop__t">' + esc(next.title) + '</h2><p class="cx-drop__when">' + esc(when(next.date)) + ' <span class="sample" style="color:#fff;margin-left:.6em">Sample date</span></p></div><div class="cx-drop__side">' + countHtml(next.date) + '<a class="btn btn--paper btn--sm" href="' + url('drops/') + '">See what is in it</a></div></div>';

    var newest8 = prods.slice().filter(function (p) { return Shop.avail(p).state !== 'soon'; }).sort(newest).slice(0, 8);
    $('homeNew').innerHTML = Shop.cards(newest8);

    $('homeCols').innerHTML = W.COLLECTIONS.map(function (c) {
      var n = prods.filter(function (p) { return p.cats.indexOf(c.id) >= 0 && W.buyable(st, p); }).length;
      return '<a class="cx-col" href="' + url(c.id + '/') + '"><img src="' + W.src(COLS[c.id].img, true) + '" alt="" loading="lazy"><div class="cx-col__b"><span class="slab cx-col__n">' + esc(c.name) + '</span><span class="cx-col__c">' + n + ' in stock</span></div></a>';
    }).join('');

    var live = dl.live[0], lh = $('liveDrop');
    lh.hidden = !live;
    if (live) { var lp = dropProducts(st, live); lh.innerHTML = '<div class="cx-live"><div class="cx-live__pic"><img src="' + W.src(live.img) + '" alt="" loading="lazy"><span class="pill pill--red">Live now</span></div><div><p class="tag">Latest drop, released ' + esc(W.fmtDate(live.date, { month: 'long', day: 'numeric' })) + '</p><h2 class="slab cx-live__t">' + esc(live.title) + '</h2><p class="lede">' + esc(live.blurb) + '</p><div class="cx-grid">' + Shop.cards(lp) + '</div><a class="ulink cx-more" style="margin-top:18px" href="' + url('drops/') + '">See every drop</a></div></div>'; }

    var limited = prods.filter(function (p) { var a = Shop.avail(p).state; return a === 'one' || a === 'low'; }).sort(function (a, b) { return b.price - a.price; }).slice(0, 10);
    $('homeLimited').innerHTML = Shop.cards(limited);

    var feat = prods.filter(function (p) { return p.featured; }).slice(0, 5);
    $('homeFeat').innerHTML = Shop.cards(feat);

    var evs = upcomingEvents(st).slice(0, 3);
    $('homeEvents').innerHTML = evs.map(function (e) { return '<div class="cx-evmini">' + evDate(e.date) + '<div><b>' + esc(e.title) + '</b><span>' + esc([e.time, e.place].filter(Boolean).join(', ')) + '</span>' + (e.sample ? ' <span class="sample">Sample date</span>' : '') + '</div></div>'; }).join('');
    var pics = (st.gallery || []).filter(function (g) { return ['Events', 'Community', 'Lifestyle'].indexOf(g.cat) >= 0; }).slice(0, 3);
    $('homeCommPics').innerHTML = pics.map(function (g) { return '<figure class="taped"><img src="' + W.src(g.img, true) + '" alt="' + esc(g.caption || '') + '" loading="lazy"></figure>'; }).join('');

    var ig = st.business.social.instagram || 'https://www.instagram.com/thewood_al/';
    $('homeIg').href = ig; $('homeIg').textContent = igHandle(ig); $('homeIgBtn').href = ig;
    $('homeSocial').innerHTML = (st.socialGallery || []).slice(0, 6).map(function (s) { return '<a href="' + esc(ig) + '" target="_blank" rel="noopener" aria-label="' + esc(s.caption || 'Photo') + ', opens Instagram"><img src="' + W.src(s.img, true) + '" alt="" loading="lazy">' + (s.caption ? '<span>' + esc(s.caption) + '</span>' : '') + '</a>'; }).join('');

    var b = st.business, names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], today = (b.hours || []).filter(function (x) { return x.d === names[new Date().getDay()]; })[0];
    $('homeStore').innerHTML = '<div><h2>The shop</h2><p>' + esc(b.address1) + '<br>' + esc([b.city, b.state].filter(Boolean).join(', ') + (b.zip ? ' ' + b.zip : '')) + '</p>' + (today ? '<p style="margin-top:8px"><b>Today:</b> ' + esc(W.hoursLine(today)) + '</p>' : '') + (b.sampleInfo ? '<p class="sample" style="margin-top:8px">Sample address and hours</p>' : '') + '<p style="margin-top:12px"><a class="ulink" style="font-weight:800" href="' + url('contact/#visit') + '">Hours and directions</a></p></div>' +
      '<div><h2>Local pickup</h2><p>Pick it up at the shop and skip shipping. We email you when the order is ready.</p><p style="margin-top:12px"><a class="ulink" style="font-weight:800" href="' + url('shipping/') + '">Shipping and returns</a></p></div>' +
      '<div><h2>Buy, sell, trade</h2><p>Got vintage to move? Tell us what you have and we will take a look.</p><p style="margin-top:12px"><a class="ulink" style="font-weight:800" href="' + url('contact/?type=sell') + '">Sell or trade with us</a></p></div>';
    runCounts();
  };

  /* ================= COLLECTION ================= */
  var F = { cat: [], size: [], price: [], cond: [], avail: qs.get('avail') === 'in' ? 'in' : 'all', q: qs.get('q') || '', sort: qs.get('sort') || 'new' };
  var PRICES = [['u50', 'Under $50', 0, 49.99], ['50', '$50 to $99', 50, 99.99], ['100', '$100 to $149', 100, 149.99], ['150', '$150 and up', 150, 1e9]];
  function passes(p, skip) {
    var a = Shop.avail(p).state;
    if (skip !== 'cat' && F.cat.length && !F.cat.some(function (c) { return p.cats.indexOf(c) >= 0; })) return false;
    if (skip !== 'size' && F.size.length && !Shop.sizesOf(p).some(function (s) { return F.size.indexOf(s) >= 0; })) return false;
    if (skip !== 'price' && F.price.length && !F.price.some(function (k) { var r = PRICES.filter(function (x) { return x[0] === k; })[0]; return p.price >= r[2] && p.price <= r[3]; })) return false;
    if (skip !== 'cond' && F.cond.length && F.cond.indexOf(p.cond) < 0) return false;
    if (F.avail === 'in' && (a === 'out' || a === 'soon')) return false;
    if (F.avail === 'out' && a !== 'out') return false;
    if (F.q) { var hay = [p.title, p.type, p.era, p.cond, p.desc, Shop.sizeLabel(p)].join(' ').toLowerCase(); if (!F.q.toLowerCase().split(/\s+/).every(function (t) { return hay.indexOf(t) >= 0; })) return false; }
    return true;
  }
  function filterHtml(base, col) {
    function cnt(kind, test) { return base.filter(function (p) { return passes(p, kind) && test(p); }).length; }
    function chk(kind, val, label, n) { return '<label class="cx-check"><input type="checkbox" data-f="' + kind + '" value="' + esc(val) + '"' + (F[kind].indexOf(val) >= 0 ? ' checked' : '') + '><i></i><span>' + esc(label) + '</span><small>' + n + '</small></label>'; }
    var html = '';
    if (col === 'all' || col === 'new') html += '<div class="cx-fg"><h3>Category</h3>' + W.COLLECTIONS.map(function (c) { return chk('cat', c.id, c.name, cnt('cat', function (p) { return p.cats.indexOf(c.id) >= 0; })); }).join('') + '</div>';
    var sizes = [], REAL = /^(XS|S|M|L|XL|XXL|\d+(\.\d)?|\d+ x \d+)$/; base.forEach(function (p) { Shop.sizesOf(p).forEach(function (s) { if (REAL.test(s) && sizes.indexOf(s) < 0) sizes.push(s); }); });
    var order = ['XS', 'S', 'M', 'L', 'XL', 'XXL']; sizes.sort(function (a, b) { var ia = order.indexOf(a), ib = order.indexOf(b); if (ia >= 0 && ib >= 0) return ia - ib; if (ia >= 0) return -1; if (ib >= 0) return 1; return parseFloat(a) - parseFloat(b) || a.localeCompare(b); });
    if (sizes.length > 1) html += '<div class="cx-fg"><h3>Size</h3><div class="cx-sizes">' + sizes.map(function (s) { return '<label><input type="checkbox" data-f="size" value="' + esc(s) + '"' + (F.size.indexOf(s) >= 0 ? ' checked' : '') + '><span>' + esc(s) + '</span></label>'; }).join('') + '</div></div>';
    html += '<div class="cx-fg"><h3>Price</h3>' + PRICES.map(function (r) { return chk('price', r[0], r[1], cnt('price', function (p) { return p.price >= r[2] && p.price <= r[3]; })); }).join('') + '</div>';
    var conds = W.CONDITIONS.filter(function (c) { return base.some(function (p) { return p.cond === c; }); });
    html += '<div class="cx-fg"><h3>Condition</h3>' + conds.map(function (c) { return chk('cond', c, c, cnt('cond', function (p) { return p.cond === c; })); }).join('') + '</div>';
    html += '<div class="cx-fg"><h3>Availability</h3>' + [['all', 'Show everything'], ['in', 'In stock only'], ['out', 'Sold out only']].map(function (o) { return '<label class="cx-check"><input type="radio" name="favail" data-f="avail" value="' + o[0] + '"' + (F.avail === o[0] ? ' checked' : '') + '><i></i><span>' + o[1] + '</span></label>'; }).join('') + '</div>';
    return html;
  }
  var filterDrawer = null;
  R.collection = function (st) {
    var col = document.body.dataset.collection, info = COLS[col];
    var base = st.products.filter(function (p) { return inCol(p, col); });
    var list = base.filter(function (p) { return passes(p); });
    var rank = { one: 0, low: 0, 'in': 0, soon: 1, out: 2 };
    list.sort(function (a, b) {
      if (F.sort === 'low') return a.price - b.price; if (F.sort === 'high') return b.price - a.price; if (F.sort === 'az') return a.title.localeCompare(b.title);
      return (rank[Shop.avail(a).state] - rank[Shop.avail(b).state]) || newest(a, b);
    });
    $('colBlurb').textContent = info.blurb;
    $('colCount').textContent = list.length + (list.length === 1 ? ' piece' : ' pieces');
    var fh = filterHtml(base, col);
    $('filters').innerHTML = fh;
    if (filterDrawer) filterDrawer.querySelector('.cx-drawer__b').innerHTML = fh;
    $('colSort').value = F.sort; if (document.activeElement !== $('colSearch')) $('colSearch').value = F.q;
    var chips = [];
    F.cat.forEach(function (c) { chips.push(['cat', c, COLS[c].name]); }); F.size.forEach(function (s) { chips.push(['size', s, 'Size ' + s]); });
    F.price.forEach(function (k) { chips.push(['price', k, PRICES.filter(function (x) { return x[0] === k; })[0][1]]); }); F.cond.forEach(function (c) { chips.push(['cond', c, c]); });
    if (F.avail !== 'all') chips.push(['avail', 'all', F.avail === 'in' ? 'In stock only' : 'Sold out only']); if (F.q) chips.push(['q', '', '"' + F.q + '"']);
    $('activeChips').innerHTML = chips.map(function (c) { return '<button type="button" data-unf="' + c[0] + '" data-val="' + esc(c[1]) + '" aria-label="Remove filter ' + esc(c[2]) + '">' + esc(c[2]) + ' &nbsp;X</button>'; }).join('') + (chips.length > 1 ? '<button type="button" data-unf="*" style="background:var(--paper)">Clear all</button>' : '');
    $('filterBtn').textContent = 'Filters' + (chips.length ? ' (' + chips.length + ')' : '');
    $('grid').innerHTML = list.length ? Shop.cards(list) : '<div class="cx-empty" style="grid-column:1/-1"><b>' + (base.length ? 'Nothing matches those filters' : 'Nothing here yet') + '</b><p>' + (base.length ? 'Loosen a filter or clear them all.' : 'New pieces go up every week.') + '</p>' + (base.length ? '<button class="btn btn--paper" type="button" data-unf="*">Clear filters</button>' : '<a class="btn btn--paper" href="' + url('shop/') + '">Shop all</a>') + '</div>';
    Shop.paintRecent();
  };
  function bindCollection() {
    function rerender() { R.collection(W.get(C)); }
    document.addEventListener('change', function (e) {
      var t = e.target; if (!t.dataset || !t.dataset.f) return;
      var k = t.dataset.f;
      if (k === 'avail') F.avail = t.value; else { var i = F[k].indexOf(t.value); if (t.checked && i < 0) F[k].push(t.value); if (!t.checked && i >= 0) F[k].splice(i, 1); }
      var keep = t.closest('.cx-drawer') ? '.cx-drawer' : '#filters', sel = '[data-f="' + k + '"][value="' + (window.CSS && CSS.escape ? CSS.escape(t.value) : t.value) + '"]';
      rerender(); var again = document.querySelector(keep + ' ' + sel); if (again) again.focus();
    });
    document.addEventListener('click', function (e) {
      var u = e.target.closest('[data-unf]'); if (!u) return;
      var k = u.dataset.unf;
      if (k === '*') { F.cat = []; F.size = []; F.price = []; F.cond = []; F.avail = 'all'; F.q = ''; $('colSearch').value = ''; }
      else if (k === 'avail') F.avail = 'all'; else if (k === 'q') { F.q = ''; $('colSearch').value = ''; } else F[k] = F[k].filter(function (v) { return v !== u.dataset.val; });
      rerender();
    });
    $('colSort').addEventListener('change', function (e) { F.sort = e.target.value; rerender(); });
    var t; $('colSearch').addEventListener('input', function (e) { clearTimeout(t); var v = e.target.value; t = setTimeout(function () { F.q = v.trim(); rerender(); }, 140); });
    $('filterBtn').addEventListener('click', function () {
      if (!filterDrawer) {
        filterDrawer = document.createElement('aside'); filterDrawer.className = 'cx-drawer cx-drawer--l'; filterDrawer.setAttribute('role', 'dialog'); filterDrawer.setAttribute('aria-modal', 'true'); filterDrawer.setAttribute('aria-label', 'Filters');
        filterDrawer.innerHTML = '<div class="cx-drawer__h"><h2>Filters</h2><button class="cx-x" type="button" data-close aria-label="Close">X</button></div><div class="cx-drawer__b"></div><div class="cx-drawer__f"><button class="btn btn--red btn--block" type="button" data-close>Show the pieces</button></div>';
        document.body.appendChild(filterDrawer);
        filterDrawer.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) Shop.closeAll(); });
      }
      filterDrawer.querySelector('.cx-drawer__b').innerHTML = $('filters').innerHTML;
      Shop.closeAll(true); document.querySelector('.cx-scrim').classList.add('open'); filterDrawer.classList.add('open'); document.documentElement.style.overflow = 'hidden'; filterDrawer.querySelector('[data-close]').focus();
    });
  }

  /* ================= PRODUCT ================= */
  var pdpImg = 0;
  R.product = function (st) {
    var p = Shop.byId(qs.get('id')), host = $('pdp');
    if (!p) { $('pdpCrumbs').innerHTML = ''; host.innerHTML = '<div class="cx-empty" style="grid-column:1/-1;margin-top:40px"><b>That piece is not here anymore</b><p>It may have sold and been taken down.</p><a class="btn btn--red" href="' + url('new/') + '">See what just came in</a></div>'; return; }
    document.title = p.title + ' | The Wood (Commerce concept)';
    var cat = p.cats[0], a = Shop.avail(p);
    $('pdpCrumbs').innerHTML = '<nav class="cx-crumbs wrap" aria-label="Breadcrumb"><a href="' + url('') + '">Home</a><span aria-hidden="true">/</span><a href="' + url(cat + '/') + '">' + esc(COLS[cat].name) + '</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(p.title) + '</span></nav>';
    if (pdpImg >= p.imgs.length) pdpImg = 0;
    var picked = (host.querySelector('.cx-opts input:checked') || {}).value;
    var badges = [];
    if (a.state === 'soon') badges.push('<span class="pill pill--solid">' + esc(a.label) + '</span>'); else if (a.state === 'out') badges.push('<span class="pill pill--solid">Sold out</span>'); else { if (W.isNew(p)) badges.push('<span class="pill pill--red">New</span>'); if (a.state === 'one') badges.push('<span class="pill pill--yellow">One of one</span>'); }
    var d = W.dropOf(st, p), b = st.business;
    host.innerHTML =
      '<div class="cx-gal">' + (p.imgs.length > 1 ? '<div class="cx-gal__thumbs">' + p.imgs.map(function (im, i) { return '<button type="button" data-thumb="' + i + '" aria-pressed="' + (i === pdpImg) + '" aria-label="Photo ' + (i + 1) + '"><img src="' + W.src(im, true) + '" alt=""></button>'; }).join('') + '</div>' : '<span></span>') +
      '<button class="cx-gal__main" type="button" id="pdpMain" aria-label="Open photo full screen"' + (p.imgs.length > 1 ? '' : ' style="grid-column:1/-1"') + '><img src="' + W.src(p.imgs[pdpImg]) + '" alt="' + esc(p.title) + '"><div class="pc__badges">' + badges.join('') + '</div></button></div>' +
      '<div class="cx-info"><div><p class="tag muted">' + esc([p.type, p.era].filter(Boolean).join(' / ')) + '</p><h1>' + esc(p.title) + '</h1></div>' +
      '<div class="cx-info__price"><span class="hangtag' + (a.state === 'out' ? ' hangtag--sold' : '') + '">' + W.money(p.price) + '</span>' + (p.compareAt && p.compareAt > p.price ? '<span class="pc__was">' + W.money(p.compareAt) + '</span>' : '') + '<span class="sample">Sample listing</span></div>' +
      '<dl class="cx-facts"><div><dt>' + (p.variants ? 'Options' : 'Size') + '</dt><dd>' + esc(p.variants ? p.variants.length + ' to choose' : (p.size || 'One size')) + '</dd></div><div><dt>Condition</dt><dd>' + esc(p.cond) + '</dd></div><div><dt>On hand</dt><dd>' + (a.state === 'soon' ? 'At release' : W.stock(p)) + '</dd></div></dl>' +
      Shop.buyBox(p, 'pdp') +
      (d && a.state !== 'soon' ? '<p class="pc__m">Part of the drop <a class="ulink" href="' + url('drops/') + '">' + esc(d.title) + '</a></p>' : '') +
      '<div class="cx-acc">' +
      '<details open><summary>Details</summary><div class="in"><p>' + esc(p.desc) + '</p><p><b>Condition: ' + esc(p.cond) + '.</b> Every piece is photographed as it is. <a class="ulink" href="' + url('shipping/') + '">How we grade</a></p></div></details>' +
      (p.meas ? '<details><summary>Measurements</summary><div class="in"><table class="cx-meas"><tbody>' + Object.keys(p.meas).map(function (k) { return '<tr><td>' + esc(k) + '</td><td>' + esc(p.meas[k]) + '</td></tr>'; }).join('') + (p.size ? '<tr><td>Tagged size</td><td>' + esc(p.size) + '</td></tr>' : '') + '</tbody></table><p class="pc__m">Measured flat. Vintage sizing runs all over the place, so go by the numbers. <span class="sample">Sample measurements</span></p></div></details>' : '') +
      '<details><summary>Shipping</summary><div class="in"><p>Ships from Birmingham within two business days. The rate is shown at checkout before you pay, and tracking is emailed when the label prints.</p><p class="sample">Sample policy</p></div></details>' +
      '<details><summary>Local pickup</summary><div class="in"><p>' + (p.pickup !== false ? '<b>Available for pickup</b> at ' + esc(b.sampleInfo ? 'the shop in ' + [b.city, b.state].join(', ') : W.addressLine(b)) + '. Choose local pickup at checkout and we email you when it is ready.' : 'This piece ships only.') + '</p></div></details>' +
      '</div></div>';
    if (picked) { var r = host.querySelector('.cx-opts input[value="' + (window.CSS && CSS.escape ? CSS.escape(picked) : picked) + '"]:not(:disabled)'); if (r) r.checked = true; }
    $('pdpMain').addEventListener('click', function () { S.lightbox(p.imgs.map(function (im) { return { src: W.src(im), caption: p.title }; }), pdpImg); });
    [].forEach.call(host.querySelectorAll('[data-thumb]'), function (t) { t.addEventListener('click', function () { pdpImg = +t.dataset.thumb; R.product(W.get(C)); }); });
    if (!host._bound) { host._bound = true; host.addEventListener('change', function (e) {
      if (!e.target.matches('.cx-opts input')) return;
      var p = Shop.byId(qs.get('id')); if (!p) return;
      var n = Shop.maxFor(p, e.target.value), line = host.querySelector('[data-stockline]');
      line.className = 'cx-stockline' + (n <= 2 ? ' cx-stockline--low' : ''); line.innerHTML = '<i></i>' + esc(n === 1 ? 'Last one in ' + e.target.value : n <= 2 ? 'Only ' + n + ' left in ' + e.target.value : n + ' in stock in ' + e.target.value);
    }); }
    var rel = st.products.filter(function (x) { return x.id !== p.id && x.cats.some(function (c) { return p.cats.indexOf(c) >= 0; }); })
      .sort(function (x, y) { return ((y.type === p.type) - (x.type === p.type)) || ((Shop.avail(x).state === 'out') - (Shop.avail(y).state === 'out')) || newest(x, y); }).slice(0, 4);
    $('relatedWrap').hidden = !rel.length; $('related').innerHTML = Shop.cards(rel);
    Shop.paintRecent(p.id);
  };

  /* ================= DROPS ================= */
  R.drops = function (st) {
    var dl = dropLists(st);
    $('dropsLive').innerHTML = dl.live.length ? dl.live.map(function (d) {
      var ps = dropProducts(st, d), left = ps.filter(function (p) { return W.stock(p) > 0; }).length;
      return '<div class="cx-live" style="margin-bottom:56px"><div class="cx-live__pic"><img src="' + W.src(d.img) + '" alt="" loading="lazy"><span class="pill pill--red">Live now</span></div><div><p class="tag">Released ' + esc(W.fmtDate(d.date, { month: 'long', day: 'numeric' })) + ' / ' + left + ' of ' + ps.length + ' still available</p><h2 class="slab cx-live__t">' + esc(d.title) + '</h2><p class="lede">' + esc(d.blurb) + '</p><div class="cx-grid">' + Shop.cards(ps) + '</div></div></div>';
    }).join('') : '<div class="cx-empty"><b>Nothing live right this minute</b><p>The next one is on the clock below.</p></div>';
    $('dropsUpcoming').innerHTML = dl.upcoming.length ? dl.upcoming.map(function (d) {
      var ps = dropProducts(st, d);
      return '<article class="cx-dropcard"><div class="cx-dropcard__pic locked"><img src="' + W.src(d.img, true) + '" alt="" loading="lazy"><span class="pill pill--yellow">Scheduled</span></div><div class="cx-dropcard__b"><h3>' + esc(d.title) + '</h3><p>' + esc(d.blurb) + '</p><p style="font-weight:800">' + esc(when(d.date)) + ' <span class="sample" style="margin-left:.6em">Sample date</span></p>' + countHtml(d.date) +
        '<div><p class="tag" style="margin-bottom:6px">' + ps.length + (ps.length === 1 ? ' piece' : ' pieces') + ' in this drop</p><div class="cx-peek">' + ps.map(function (p) { return '<a class="locked" href="' + Shop.purl(p) + '" aria-label="Preview: ' + esc(p.title) + '"><img src="' + W.src(p.imgs[0], true) + '" alt="" loading="lazy"></a>'; }).join('') + '</div></div>' +
        '<div><p style="font-weight:700;margin-bottom:8px">Get an email the minute it goes live.</p>' + notifyForm(d, true) + '</div></div></article>';
    }).join('') : '<p style="margin-top:18px;font-weight:700">Nothing scheduled yet. Sign up below and you will hear first.</p>';
    $('dropsArchive').innerHTML = dl.archive.length ? dl.archive.map(function (d) {
      var ps = dropProducts(st, d);
      return '<article class="cx-dropcard"><div class="cx-dropcard__pic"><img src="' + W.src(d.img, true) + '" alt="" loading="lazy" style="filter:grayscale(1)"><span class="pill pill--solid">Sold out</span></div><div class="cx-dropcard__b"><h3>' + esc(d.title) + '</h3><p>' + esc(d.blurb) + '</p><p class="tag">Released ' + esc(W.fmtDate(d.date, { month: 'long', day: 'numeric', year: 'numeric' })) + '</p><div class="cx-peek">' + ps.map(function (p) { return '<a href="' + Shop.purl(p) + '" aria-label="' + esc(p.title) + '"><img src="' + W.src(p.imgs[0], true) + '" alt="" loading="lazy"></a>'; }).join('') + '</div></div></article>';
    }).join('') : '<p>No past drops yet.</p>';
    runCounts();
  };

  /* ================= ABOUT ================= */
  R.about = function (st) {
    var a = st.site.about;
    $('abTitle').textContent = a.title;
    $('abBody').innerHTML = (a.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    $('abImg').src = W.src(a.img, true);
    $('abQuote').hidden = !a.quote; $('abQuote').innerHTML = '<p>“' + esc(a.quote) + '”</p><cite>The Wood, in its own words</cite>';
    var pics = (st.gallery || []).slice(0, 6);
    $('abPics').innerHTML = pics.map(function (g, i) { return '<button type="button" data-shot="' + i + '" aria-label="Open photo: ' + esc(g.caption || '') + '"><img src="' + W.src(g.img, true) + '" alt="' + esc(g.caption || '') + '" loading="lazy"></button>'; }).join('');
    $('abPics')._list = pics.map(function (g) { return { src: W.src(g.img), caption: g.caption }; });
  };

  /* ================= COMMUNITY ================= */
  var galFilter = 'All';
  R.community = function (st) {
    var evs = upcomingEvents(st), notes = (st.events || []).filter(function (e) { return e.published && e.type !== 'event'; }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    $('evList').innerHTML = evs.length ? evs.map(function (e) { return '<article class="cx-evrow">' + evDate(e.date) + '<div><h3>' + esc(e.title) + '</h3>' + ((e.time || e.place) ? '<div class="meta">' + esc([e.time, e.place].filter(Boolean).join(', ')) + '</div>' : '') + (e.body ? '<p>' + esc(e.body) + '</p>' : '') + (e.sample ? '<p class="sample" style="margin-top:8px">Sample date</p>' : '') + '</div></article>'; }).join('') : '<p style="font-weight:700">Nothing on the calendar this week. Follow along on Instagram for the next one.</p>';
    $('noteList').innerHTML = notes.length ? notes.map(function (e) { return '<article class="cx-note' + (e.img ? ' cx-note--pic' : '') + '">' + (e.img ? '<img src="' + W.src(e.img, true) + '" alt="" loading="lazy">' : '') + '<div><time datetime="' + esc(e.date) + '">' + W.fmtDate(e.date, { month: 'long', day: 'numeric' }) + '</time><h3>' + esc(e.title) + '</h3>' + (e.body ? '<p style="margin-top:6px">' + esc(e.body) + '</p>' : '') + (e.sample ? '<p class="sample" style="margin-top:8px">Sample announcement</p>' : '') + '</div></article>'; }).join('') : '<p style="font-weight:700">No announcements right now.</p>';
    var all = st.gallery || [], cats = []; all.forEach(function (g) { if (g.cat && cats.indexOf(g.cat) < 0) cats.push(g.cat); });
    if (galFilter !== 'All' && cats.indexOf(galFilter) < 0) galFilter = 'All';
    $('galFilters').innerHTML = ['All'].concat(cats).map(function (c) { return '<button class="cx-chip" type="button" aria-pressed="' + (c === galFilter) + '" data-gcat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
    var list = all.filter(function (g) { return galFilter === 'All' || g.cat === galFilter; });
    $('masonry').innerHTML = list.map(function (g, i) { return '<button class="cx-shot" type="button" data-shot="' + i + '" aria-label="Open photo: ' + esc(g.caption || '') + '"><img src="' + W.src(g.img, true) + '" alt="' + esc(g.caption || '') + '" loading="lazy">' + (g.caption ? '<span>' + esc(g.caption) + '</span>' : '') + '</button>'; }).join('');
    $('masonry')._list = list.map(function (g) { return { src: W.src(g.img), caption: g.caption }; });
  };

  /* ================= CONTACT ================= */
  var sent = null;
  function visitHtml(st) {
    var b = st.business, names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], today = names[new Date().getDay()], ig = b.social.instagram;
    var cut = new Date(); cut.setHours(0, 0, 0, 0);
    var holi = (b.holiday || []).filter(function (h) { return new Date(h.date + 'T23:59:59') >= cut; }).slice(0, 5);
    return '<h2 class="cond cx-h2">Visit the shop</h2><p class="cx-addr">' + esc(b.address1) + '<br>' + esc([b.city, b.state].filter(Boolean).join(', ') + (b.zip ? ' ' + b.zip : '')) + '</p>' + (b.sampleInfo ? '<p class="cx-draft" style="margin-bottom:14px"><b>Sample address and hours.</b> The shop enters the real ones in its dashboard.</p>' : '') +
      '<a class="btn btn--red btn--sm" href="' + W.mapLink(b) + '" target="_blank" rel="noopener">Get directions</a>' +
      '<h3 class="cx-subh">Hours</h3><table class="cx-hours"><tbody>' + (b.hours || []).map(function (h) { return '<tr' + (h.d === today ? ' class="today"' : '') + '><td>' + esc(h.d) + '</td><td>' + esc(W.hoursLine(h)) + '</td></tr>'; }).join('') + '</tbody></table>' +
      (holi.length ? '<h3 class="cx-subh">Holiday hours</h3><table class="cx-hours"><tbody>' + holi.map(function (h) { return '<tr><td>' + esc(h.label) + ', ' + W.fmtDate(h.date + 'T12:00:00') + '</td><td>' + esc(h.hours) + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
      ((b.phone || b.email || ig) ? '<h3 class="cx-subh">Contact</h3><p style="display:grid;gap:4px;justify-items:start;font-weight:700;margin-top:6px">' + (b.phone ? '<a class="ulink" href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '">' + esc(b.phone) + '</a>' : '') + (b.email ? '<a class="ulink" href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a>' : '') + (ig ? '<a class="ulink" href="' + esc(ig) + '" target="_blank" rel="noopener">' + esc(igHandle(ig)) + ' on Instagram</a>' : '') + '</p>' : '');
  }
  R.contact = function (st) {
    $('vsInfo').innerHTML = visitHtml(st);
    var map = $('vsMap'), u = W.mapEmbed(st.business);
    if (map.dataset.url !== u) { map.dataset.url = u; map.innerHTML = '<iframe title="Map to The Wood" loading="lazy" src="' + u + '"></iframe>'; }
    var card = $('ctCard');
    if (sent) {
      card.innerHTML = '<div style="display:grid;gap:14px" role="status"><span class="pill pill--turf" style="justify-self:start">Message received</span><h2 class="slab" style="font-size:clamp(1.8rem,4vw,2.8rem)">Got it, ' + esc(sent.name.split(' ')[0]) + '.</h2><p>We will get back to you at <b>' + esc(sent.email) + '</b>.</p><p class="cx-draft" style="margin:0"><b>Demo note:</b> no email was sent. On the live site this goes to the owner\'s inbox. Here it was saved to the demo dashboard under Inquiries.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn--sm btn--red" href="' + url('admin/#/inquiries') + '">See it in the dashboard</a><button class="btn btn--sm btn--paper" type="button" id="ctAgain">Send another</button></div></div>';
      $('ctAgain').addEventListener('click', function () { sent = null; R.contact(W.get(C)); }); return;
    }
    if (card.querySelector('form')) return;      /* keep what the visitor is typing */
    var pre = qs.get('type') === 'sell' ? 'Selling or trading vintage clothing' : qs.get('item') ? 'Merchandise availability' : '';
    card.innerHTML = '<form class="cx-form" id="ctForm" novalidate>' +
      '<div class="field"><label for="cName">Name</label><input id="cName" name="name" autocomplete="name"></div>' +
      '<div class="field"><label for="cEmail">Email</label><input id="cEmail" name="email" type="email" autocomplete="email" inputmode="email"></div>' +
      '<div class="field"><label for="cPhone">Phone number</label><input id="cPhone" name="phone" type="tel" autocomplete="tel" inputmode="tel"><span class="hint">Optional</span></div>' +
      '<div class="field"><label for="cType">What is this about?</label><select id="cType" name="type">' + W.INQUIRY_TYPES.map(function (t) { return '<option' + (t === pre ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field full"><label for="cItem">Item of interest or order number</label><input id="cItem" name="item" value="' + esc(qs.get('item') || '') + '"><span class="hint">Optional</span></div>' +
      '<div class="field full"><label for="cMsg">Message</label><textarea id="cMsg" name="message"></textarea></div>' +
      '<div class="full" style="display:grid;gap:10px"><button class="btn btn--red btn--block" type="submit">Send message</button><p class="pc__m">Demo form: nothing is emailed from this concept.</p></div></form>';
    $('ctForm').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, ok = true, first = null;
      [].forEach.call(f.querySelectorAll('.field'), function (fl) { fl.classList.remove('bad'); var er = fl.querySelector('.err'); if (er) er.remove(); });
      function bad(el, msg) { ok = false; var fl = el.closest('.field'); fl.classList.add('bad'); var s = document.createElement('span'); s.className = 'err'; s.textContent = msg; fl.appendChild(s); if (!first) first = el; }
      var name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
      if (!name) bad(f.name, 'Add your name so we know who to reply to.');
      if (!Shop.validEmail(email)) bad(f.email, 'Enter an email address like name@example.com.');
      if (!msg) bad(f.message, 'Write a short message.');
      if (!ok) { first.focus(); return; }
      var rec = { id: W.uid(), at: new Date().toISOString(), name: name, email: email, phone: f.phone.value.trim(), type: f.type.value, item: f.item.value.trim(), message: msg, status: 'new', fromSite: true };
      sent = rec; card.innerHTML = ''; W.set(C, function (s) { s.inquiries.unshift(rec); });
    });
  };

  /* ================= CART ================= */
  var method = 'ship';
  function summaryHtml(t, forCheckout) {
    var code = W.shopper.get().code;
    return '<h2>Order summary</h2>' +
      '<div class="cx-seg" role="radiogroup" aria-label="How do you want it?"><label><input type="radio" name="method" value="ship"' + (method === 'ship' ? ' checked' : '') + '><span>Ship it to me</span></label><label><input type="radio" name="method" value="pickup"' + (method === 'pickup' ? ' checked' : '') + '><span>Local pickup, free</span></label></div>' +
      '<div><form class="cx-code" id="codeForm" novalidate><input name="code" aria-label="Discount code" placeholder="Discount code" value="' + esc(t.code ? t.code.code : '') + '" autocomplete="off"><button type="submit">Apply</button></form><p class="cx-form-msg" id="codeMsg" style="color:var(--ink);margin-top:6px;font-size:.9rem">' + (t.code ? esc(t.code.code) + ' applied: ' + esc(t.code.type === 'percent' ? t.code.value + '% off' : W.money(t.code.value) + ' off') + '. <button class="cx-rm" type="button" id="codeRm" style="min-height:0">Remove</button>' : (code ? 'That code is not active.' : '<span class="sample">Try the sample code WOODLAWN10</span>')) + '</p></div>' +
      '<div class="cx-tot"><div><span>Subtotal</span><b>' + W.money(t.sub) + '</b></div>' + (t.discount ? '<div><span>Discount</span><b>-' + W.money(t.discount) + '</b></div>' : '') + '<div><span>' + (method === 'pickup' ? 'Local pickup' : 'Shipping <span class="sample" style="margin-left:.4em">Sample rate</span>') + '</span><b>' + (t.ship ? W.money(t.ship) : 'Free') + '</b></div><div><span>Tax</span><b>Calculated by Shopify</b></div><div class="big"><span>Total</span><span>' + W.money(t.total) + '</span></div></div>' +
      (forCheckout ? '' : '<a class="btn btn--red btn--block" href="' + url('checkout/') + '"' + (t.lines.length ? '' : ' aria-disabled="true" style="pointer-events:none;opacity:.4"') + '>Check out</a>') +
      '<p class="cx-secure">Checkout, payment and tax are handled on Shopify\'s secure checkout. This concept only simulates that step.</p>';
  }
  function bindSummary(host, rerender) {
    host.addEventListener('change', function (e) { if (e.target.name === 'method') { method = e.target.value; try { sessionStorage.setItem('wood.method', method); } catch (x) {} rerender(); var again = host.querySelector('input[name=method]:checked'); if (again) again.focus(); } });
    host.addEventListener('submit', function (e) { if (e.target.id !== 'codeForm') return; e.preventDefault(); var v = e.target.code.value.trim().toUpperCase(); W.shopper.set(function (s) { s.code = v; }); if (Shop.findCode(v)) W.toast('Code applied.', true); });
    host.addEventListener('click', function (e) { if (e.target.id === 'codeRm') W.shopper.set(function (s) { s.code = ''; }); });
  }
  R.cart = function () {
    try { method = sessionStorage.getItem('wood.method') || method; } catch (x) {}
    var ls = Shop.lines(), t = Shop.totals(method);
    $('cartLines').innerHTML = ls.length ? ls.map(Shop.lineHtml).join('') : '<div class="cx-empty"><b>Your cart is empty</b><p>Vintage moves fast. Start with what just came in.</p><a class="btn btn--red" href="' + url('new/') + '">Shop new arrivals</a></div>';
    $('cartSummary').hidden = !ls.length; $('cartSummary').innerHTML = summaryHtml(t);
    Shop.paintRecent();
  };

  /* ================= CHECKOUT (simulated Shopify) ================= */
  var placed = null;
  R.checkout = function (st) {
    try { method = sessionStorage.getItem('wood.method') || method; } catch (x) {}
    var host = $('checkout'), t = Shop.totals(method), acct = W.shopper.get().account;
    if (placed) {
      host.innerHTML = '<ol class="cx-steps"><li class="done">Cart</li><li class="done">Shopify checkout</li><li class="on">Confirmed</li></ol><div class="cx-done"><span class="pill pill--turf" style="justify-self:start">Order placed in the demo</span><h1 class="slab">Thanks, ' + esc(placed.customer.name.split(' ')[0]) + '.</h1><p class="cx-ordernum">Order #' + placed.number + '</p><p>' + (placed.method === 'pickup' ? 'We will email you when it is ready to pick up at the shop.' : 'We will email your tracking number as soon as the label prints.') + '</p>' +
        '<p class="cx-draft" style="margin:0"><b>Demo note:</b> no payment was taken and no email was sent. This order now shows in the demo owner dashboard, and its status updates on your account page when the owner packs or ships it.</p>' +
        '<div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn--red" href="' + url('account/') + '">Track this order</a><a class="btn btn--paper" href="' + url('admin/#/orders') + '">See it in the dashboard</a><a class="btn btn--ghost" href="' + url('shop/') + '">Keep shopping</a></div></div>';
      return;
    }
    if (!t.lines.length) { host.innerHTML = '<div class="cx-empty"><b>Nothing to check out</b><p>Your cart is empty.</p><a class="btn btn--red" href="' + url('new/') + '">Shop new arrivals</a></div>'; return; }
    if (host.querySelector('#coForm')) { $('coSummary').innerHTML = summaryHtml(t, true) + linesMini(t); $('coShip').hidden = method === 'pickup'; $('coPick').hidden = method !== 'pickup'; return; }
    function linesMini(tt) { return '<div style="border-top:2px solid var(--ink);padding-top:12px;display:grid;gap:8px">' + tt.lines.map(function (l) { return '<div style="display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:10px;align-items:center"><img src="' + W.src(l.p.imgs[0], true) + '" alt="" style="width:48px;height:58px;object-fit:cover;border:2px solid #000"><span style="font-weight:700;line-height:1.15">' + esc(l.p.title) + (l.size ? '<br><small class="muted">' + esc(l.size) + ' x ' + l.qty + '</small>' : '') + '</span><b>' + W.money(l.qty * l.p.price) + '</b></div>'; }).join('') + '</div>'; }
    host.innerHTML = '<ol class="cx-steps"><li class="done">Cart</li><li class="on">Shopify checkout</li><li>Confirmed</li></ol>' +
      '<div class="cx-handoff"><div class="cx-handoff__lock" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><rect x="5" y="10.500" width="14" height="10" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></div><p><b>On the live site, this is where you leave for Shopify\'s secure checkout.</b> Card details, tax, shipping rates and confirmation emails are all handled there, never on this website. What follows is a stand-in so you can see the flow end to end.</p></div>' +
      '<div class="cx-co"><form id="coForm" novalidate>' +
      '<fieldset><legend>Contact</legend><div class="two"><div class="field"><label for="coName">Full name</label><input id="coName" name="name" autocomplete="name" value="' + esc(acct ? acct.name : '') + '"></div><div class="field"><label for="coEmail">Email</label><input id="coEmail" name="email" type="email" autocomplete="email" inputmode="email" value="' + esc(acct ? acct.email : '') + '"></div></div><div class="field"><label for="coPhone">Phone</label><input id="coPhone" name="phone" type="tel" autocomplete="tel" inputmode="tel"><span class="hint">Optional. Used for pickup or delivery questions.</span></div></fieldset>' +
      '<fieldset id="coShip"' + (method === 'pickup' ? ' hidden' : '') + '><legend>Ship to</legend><div class="field"><label for="coAddr">Street address</label><input id="coAddr" name="addr" autocomplete="street-address"></div><div class="two"><div class="field"><label for="coCity">City</label><input id="coCity" name="city" autocomplete="address-level2"></div><div class="two"><div class="field"><label for="coState">State</label><input id="coState" name="state" autocomplete="address-level1" maxlength="2"></div><div class="field"><label for="coZip">ZIP</label><input id="coZip" name="zip" autocomplete="postal-code" inputmode="numeric"></div></div></div></fieldset>' +
      '<fieldset id="coPick"' + (method !== 'pickup' ? ' hidden' : '') + '><legend>Local pickup</legend><p>Pick up at the shop in ' + esc([st.business.city, st.business.state].filter(Boolean).join(', ')) + '. We email you when the order is ready. Bring the order number.</p></fieldset>' +
      '<fieldset><legend>Payment</legend><div class="cx-pay">No card is collected in this concept. On the live site Shopify takes cards, Apple Pay, Google Pay, Shop Pay and gift cards on its own secure page.</div></fieldset>' +
      '<button class="btn btn--red btn--block" type="submit">Place demo order</button><p class="pc__m" style="margin-top:10px">Nothing is charged and nothing ships.</p></form>' +
      '<aside class="cx-summary" id="coSummary">' + summaryHtml(t, true) + linesMini(t) + '</aside></div>';
    bindSummary($('coSummary'), function () { R.checkout(W.get(C)); });
    $('coForm').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, ok = true, first = null;
      [].forEach.call(f.querySelectorAll('.field'), function (fl) { fl.classList.remove('bad'); var er = fl.querySelector('.err'); if (er) er.remove(); });
      function bad(el, msg) { ok = false; var fl = el.closest('.field'); fl.classList.add('bad'); var s = document.createElement('span'); s.className = 'err'; s.textContent = msg; fl.appendChild(s); if (!first) first = el; }
      if (!f.name.value.trim()) bad(f.name, 'Add the name for the order.');
      if (!Shop.validEmail(f.email.value.trim())) bad(f.email, 'Enter an email address like name@example.com.');
      if (method === 'ship') { if (!f.addr.value.trim()) bad(f.addr, 'Add a street address.'); if (!f.city.value.trim()) bad(f.city, 'Add a city.'); if (!/^[A-Za-z]{2}$/.test(f.state.value.trim())) bad(f.state, 'Two letters, like AL.'); if (!/^\d{5}$/.test(f.zip.value.trim())) bad(f.zip, 'Five digits.'); }
      if (!ok) { first.focus(); return; }
      var tt = Shop.totals(method); if (!tt.lines.length) { R.checkout(W.get(C)); return; }
      var order = null;
      W.set(C, function (s) {
        var num = s.orders.reduce(function (m, o) { return Math.max(m, o.number); }, 1000) + 1;
        order = { id: W.uid(), number: num, at: new Date().toISOString(), customer: { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() },
          items: tt.lines.map(function (l) { return { pid: l.p.id, title: l.p.title, price: l.p.price, qty: l.qty, size: l.size }; }), method: method,
          shipTo: method === 'ship' ? [f.addr.value.trim(), f.city.value.trim() + ', ' + f.state.value.trim().toUpperCase() + ' ' + f.zip.value.trim()].join(', ') : '', shipping: tt.ship, discount: tt.discount, code: tt.code ? tt.code.code : '', status: 'unfulfilled', tracking: '', fromSite: true };
        s.orders.unshift(order);
        tt.lines.forEach(function (l) { var p = s.products.filter(function (x) { return x.id === l.p.id; })[0]; if (!p) return; if (p.variants) { var v = p.variants.filter(function (x) { return x.size === l.size; })[0]; if (v) v.qty = Math.max(0, (+v.qty || 0) - l.qty); } else p.qty = Math.max(0, (+p.qty || 0) - l.qty); });
      });
      placed = order;
      W.shopper.set(function (s) { s.cart = []; s.code = ''; s.orders = s.orders || []; s.orders.unshift(order.id); if (!s.account) s.account = { name: order.customer.name, email: order.customer.email, guest: true }; });
      R.checkout(W.get(C)); window.scrollTo(0, 0);
    });
  };

  /* ================= WISHLIST ================= */
  R.wishlist = function () {
    var list = W.shopper.get().wishlist.map(Shop.byId).filter(Boolean);
    $('wishGrid').innerHTML = list.length ? Shop.cards(list) : '<div class="cx-empty" style="grid-column:1/-1"><b>Nothing saved yet</b><p>Tap the heart on any piece to keep an eye on it.</p><a class="btn btn--red" href="' + url('shop/') + '">Shop all</a></div>';
  };

  /* ================= ACCOUNT ================= */
  var tab = (location.hash || '').replace('#', '') || 'orders';
  var SHIP_STEPS = [['unfulfilled', 'Order placed'], ['packed', 'Packed'], ['shipped', 'Shipped'], ['delivered', 'Delivered']], PICK_STEPS = [['unfulfilled', 'Order placed'], ['ready', 'Ready for pickup'], ['picked up', 'Picked up']];
  R.account = function (st) {
    var host = $('account'), sh = W.shopper.get(), a = sh.account;
    if (!a) {
      if (host.querySelector('#acForm')) return;
      host.innerHTML = '<div class="cx-signin"><h1 class="slab cx-h1">Your account</h1><p>Sign in to track orders, keep a wishlist across devices and check out faster.</p><p class="cx-draft" style="margin:0"><b>Demo sign-in.</b> On the live site, customer accounts run on Shopify and sign in with a one-time code sent to your email. Here, enter any name and email. No password is asked for or stored.</p>' +
        '<form id="acForm" novalidate style="display:grid;gap:14px"><div class="field"><label for="acName">Name</label><input id="acName" name="name" autocomplete="name" placeholder="Jordan Hale"></div><div class="field"><label for="acEmail">Email</label><input id="acEmail" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com"></div><button class="btn btn--red btn--block" type="submit">Open the demo account</button></form></div>';
      $('acForm').addEventListener('submit', function (e) {
        e.preventDefault(); var f = e.target, ok = true;
        [].forEach.call(f.querySelectorAll('.field'), function (fl) { fl.classList.remove('bad'); var er = fl.querySelector('.err'); if (er) er.remove(); });
        function bad(el, msg) { ok = false; var fl = el.closest('.field'); fl.classList.add('bad'); var s = document.createElement('span'); s.className = 'err'; s.textContent = msg; fl.appendChild(s); el.focus(); }
        if (!Shop.validEmail(f.email.value.trim())) bad(f.email, 'Enter an email address like name@example.com.');
        if (!f.name.value.trim()) bad(f.name, 'Add your name.');
        if (!ok) return;
        W.shopper.set(function (s) { s.account = { name: f.name.value.trim(), email: f.email.value.trim() }; });
      });
      return;
    }
    var mine = (sh.orders || []).map(function (id) { return st.orders.filter(function (o) { return o.id === id; })[0]; }).filter(Boolean);
    var panel = '';
    if (tab === 'orders') {
      panel = '<h2 class="cond cx-h2">Order history</h2>' + (mine.length ? mine.map(function (o) {
        var steps = o.method === 'pickup' ? PICK_STEPS : SHIP_STEPS, at = Math.max(0, steps.map(function (s) { return s[0]; }).indexOf(o.status));
        var total = o.items.reduce(function (m, i) { return m + i.price * i.qty; }, 0) - (o.discount || 0) + (o.shipping || 0);
        return '<article class="cx-order"><div class="cx-order__h"><span>Order #' + o.number + '</span><span>' + esc(W.fmtDate(o.at, { month: 'long', day: 'numeric', year: 'numeric' })) + '</span><span>' + W.money(total) + '</span></div><div class="cx-order__b">' +
          '<ol class="cx-track" aria-label="Order progress">' + steps.map(function (s, i) { return '<li class="' + (i < at ? 'on' : i === at ? 'on now' : '') + '"' + (i === at ? ' aria-current="step"' : '') + '>' + s[1] + '</li>'; }).join('') + '</ol>' +
          '<p><b>' + (o.method === 'pickup' ? 'Local pickup' : 'Shipping to ' + esc(o.shipTo)) + '</b>' + (o.tracking ? '<br>Tracking: ' + esc(o.tracking) : (o.method === 'ship' && at < 2 ? '<br>Tracking shows here once the label prints.' : '')) + '</p>' +
          o.items.map(function (i) { var p = Shop.byId(i.pid); return '<div style="display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:10px;align-items:center">' + (p ? '<img src="' + W.src(p.imgs[0], true) + '" alt="" style="width:48px;height:58px;object-fit:cover;border:2px solid #000">' : '<span></span>') + '<span style="font-weight:700">' + esc(i.title) + (i.size ? ' <small class="muted">' + esc(i.size) + '</small>' : '') + ' x ' + i.qty + '</span><b>' + W.money(i.price * i.qty) + '</b></div>'; }).join('') +
          '<p><a class="ulink" style="font-weight:700" href="' + url('contact/?item=' + encodeURIComponent('Order #' + o.number)) + '">Ask about this order</a></p></div></article>';
      }).join('') : '<div class="cx-empty"><b>No orders yet</b><p>Place a demo order and it shows up here with live tracking steps.</p><a class="btn btn--red" href="' + url('new/') + '">Shop new arrivals</a></div>');
    } else if (tab === 'wishlist') {
      var wl = sh.wishlist.map(Shop.byId).filter(Boolean);
      panel = '<h2 class="cond cx-h2">Wishlist</h2>' + (wl.length ? '<div class="cx-grid">' + Shop.cards(wl) + '</div>' : '<div class="cx-empty"><b>Nothing saved yet</b><p>Tap the heart on any piece to keep an eye on it.</p></div>');
    } else if (tab === 'alerts') {
      var al = sh.alerts || [];
      panel = '<h2 class="cond cx-h2">Alerts</h2>' + (al.length ? '<ul class="cx-ul">' + al.map(function (x) { var p = Shop.byId(x.pid), d = (st.drops || []).filter(function (y) { return y.id === x.dropId; })[0]; return '<li><span>' + (p ? 'Email <b>' + esc(x.email) + '</b> when <a class="ulink" href="' + Shop.purl(p) + '">' + esc(p.title) + '</a> ' + (d ? 'drops' : 'is back in stock') : 'Email <b>' + esc(x.email) + '</b> when the drop <b>' + esc(d ? d.title : '') + '</b> goes live') + '</span></li>'; }).join('') + '</ul>' : '<div class="cx-empty"><b>No alerts set</b><p>On a sold-out piece that gets restocked, or on an upcoming drop, leave your email and it lists here.</p><a class="btn btn--paper" href="' + url('drops/') + '">See the drops</a></div>');
    } else {
      panel = '<h2 class="cond cx-h2">Details</h2><dl class="cx-grades"><div><dt>Name</dt><dd>' + esc(a.name) + '</dd></div><div><dt>Email</dt><dd>' + esc(a.email) + '</dd></div><div><dt>Sign-in</dt><dd>Demo account on this device</dd></div></dl><p style="margin-top:18px"><button class="btn btn--paper" type="button" id="acOut">Sign out</button></p>';
    }
    host.innerHTML = '<div class="cx-sechead"><div><h1 class="slab cx-h1">Hey, ' + esc(a.name.split(' ')[0]) + '</h1><p class="sample">Demo account. Nothing here leaves this browser.</p></div></div><div class="cx-acct"><div class="cx-tabs" role="tablist" aria-label="Account sections">' +
      [['orders', 'Orders'], ['wishlist', 'Wishlist'], ['alerts', 'Alerts'], ['details', 'Details']].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (tab === t[0]) + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div role="tabpanel">' + panel + '</div></div>';
    var out = $('acOut'); if (out) out.addEventListener('click', function () { W.shopper.set(function (s) { s.account = null; }); });
  };

  /* ================= SHIPPING / FAQ ================= */
  R.shipping = function (st) { var b = st.business; $('shipStore').innerHTML = '<p style="margin-top:12px"><b>Pickup location:</b> ' + esc(b.sampleInfo ? [b.city, b.state].join(', ') + ' (sample address)' : W.addressLine(b)) + '. <a class="ulink" href="' + url('contact/#visit') + '">Hours and directions</a></p>'; };
  R.faq = function () {
    var QA = [
      ['Is every piece really one of one?', 'Vintage, yes. When a vintage piece sells it is gone, and the site marks it sold out right away. Pieces made in house come in sizes and get restocked.'],
      ['How do I know it will fit?', 'Go by the measurements on the listing, not the tag. Each piece is measured flat. If you are between sizes, send a message and we will measure again.'],
      ['Can I pick up my order at the shop?', 'Yes. Choose local pickup at checkout. It is free, and you get an email when the order is ready.'],
      ['What is a drop?', 'A small collection released at a set time. You can see what is coming on the drops page and sign up for an email the minute it goes live.'],
      ['Do you buy or trade vintage?', 'Yes. Buy, sell and trade is how the shop started. Tell us what you have through the contact form or bring it by.'],
      ['Do you clean sneakers?', 'Yes. Shoe cleaning starts at $25 a pair depending on the condition. The cleaner we use is mixed in house and sold by the bottle.'],
      ['How do discount codes work?', 'Enter the code in your cart or at checkout. One code per order.'],
      ['Is my payment secure?', 'Checkout runs on Shopify. Card details are entered on Shopify\'s secure page and never touch this website.']
    ];
    $('faqList').className = 'cx-faq';
    $('faqList').innerHTML = QA.map(function (q, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('');
  };

  /* ---------- wiring ---------- */
  function render() { if (R[page]) R[page](W.get(C)); }
  document.addEventListener('click', function (e) {
    var shot = e.target.closest('[data-shot]'); if (shot) { var host = shot.parentElement; if (host._list) S.lightbox(host._list, +shot.dataset.shot); return; }
    var g = e.target.closest('[data-gcat]'); if (g) { galFilter = g.dataset.gcat; render(); return; }
    var t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; history.replaceState(null, '', '#' + tab); render(); var again = document.querySelector('[data-tab="' + tab + '"]'); if (again) again.focus(); return; }
  });
  if (page === 'collection') bindCollection();
  if (page === 'cart') { Shop.bindLines($('cartLines')); bindSummary($('cartSummary'), render); }
  if (page === 'product') { var pid = qs.get('id'); if (pid && Shop.byId(pid)) Shop.seen(pid); }
  W.on(C, render);
  W.shopper.on(function () { if (['cart', 'checkout', 'wishlist', 'account'].indexOf(page) >= 0) render(); });
  render();
  S.reveal(document);
})();
