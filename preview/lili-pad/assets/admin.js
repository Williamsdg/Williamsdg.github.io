/* The Lili Pad — staff dashboard (demonstration).
   Real: the catalog (data.js / admin-data.js, their public feed) and everything saved from this preview.
   Sample: sales, orders, inquiries and analytics, always labelled on screen.
   Nothing here talks to Shopify. Settings are written to localStorage and read by the storefront (site.js). */
(function () {
  'use strict';
  var LP = window.LP, A = window.LPADMIN, DESC = window.LPDESC || {}, RAW = window.LPDATA.P;
  var esc = LP.esc, qs = LP.qs, qsa = LP.qsa, load = LP.load, save = LP.save, IC = LP.IC, money = LP.money, toast = LP.toast, merge = LP.merge;
  var view = qs('[data-ad-view]');
  var ORIG = {}; RAW.forEach(function (r) { ORIG[r[0]] = r[1]; });
  var SHOP_ADMIN = 'https://admin.shopify.com/store/' + A.shop;
  function sv(b) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + b + '</svg>'; }
  var NAV = [
    ['overview', 'Overview', 'Home', sv('<path d="M4 11.5 12 5l8 6.5V20h-5v-5H9v5H4z"/>')],
    ['website', 'Website editor', 'Site', sv('<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 9h17M7 13h6M7 16h4"/>')],
    ['products', 'Products & inventory', 'Products', sv('<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8" cy="8" r="1.3"/>')],
    ['promotions', 'Promotions', 'Promos', sv('<path d="M4 10v4h3l7 4V6l-7 4zM17 9.5a3.5 3.5 0 0 1 0 5"/>')],
    ['customers', 'Customers', 'People', IC.user],
    ['shopify', 'Shopify connection', 'Shopify', sv('<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>')]
  ];

  /* ---------- small helpers ---------- */
  function tagDemo(t) { return '<span class="tag tag-demo">' + esc(t || 'Sample data') + '</span>'; }
  function tagReal(t) { return '<span class="tag tag-new">' + esc(t || 'From your public catalog') + '</span>'; }
  function tagPrev(t) { return '<span class="tag ad-tag-prev">' + esc(t || 'From this preview') + '</span>'; }
  function tagNeed(t) { return '<span class="tag ad-tag-need">' + esc(t || 'Needs Shopify access') + '</span>'; }
  function fmtDate(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
  function localInput(d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function uid(p) { return (p || 'x') + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function diff(base, obj) {
    var o = {};
    Object.keys(obj).forEach(function (k) {
      var a = base ? base[k] : undefined, b = obj[k];
      if (b && typeof b === 'object' && !Array.isArray(b) && a && typeof a === 'object' && !Array.isArray(a)) { var d = diff(a, b); if (Object.keys(d).length) o[k] = d; }
      else if (!same(a, b)) o[k] = b;
    });
    return o;
  }
  function thumb(p, w) { return p && p.i ? '<img class="ad-thumb" src="' + esc(LP.img(p, w || 120)) + '" alt="" loading="lazy">' : '<span class="ad-ph">No photo</span>'; }
  function availCount(p) { return p.s.filter(function (s) { return s.a; }).length; }
  function go(hash) { if (location.hash === '#' + hash) render(); else location.hash = hash; }
  function field(label, id, value, opt) {
    opt = opt || {};
    var inp = opt.area ? '<textarea id="' + id + '"' + (opt.attr || '') + '>' + esc(value) + '</textarea>'
      : '<input id="' + id + '" type="' + (opt.type || 'text') + '" value="' + esc(value) + '"' + (opt.max ? ' maxlength="' + opt.max + '"' : '') + (opt.ph ? ' placeholder="' + esc(opt.ph) + '"' : '') + (opt.attr || '') + '>';
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' + inp + (opt.hint ? '<span class="hint">' + opt.hint + '</span>' : '') + '</div>';
  }
  function switchHtml(id, label, on, attr) { return '<label class="switch"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + (attr || '') + '><i></i><span>' + esc(label) + '</span></label>'; }
  function subnav(sec, tabs, cur) {
    return '<nav class="ad-sub" aria-label="' + esc(sec) + ' sections">' + tabs.map(function (t) { return '<a href="#' + sec + '/' + t[0] + '"' + (t[0] === cur ? ' aria-current="page"' : '') + '>' + esc(t[1]) + '</a>'; }).join('') + '</nav>';
  }
  function head(title, sub, right) { return '<div class="ad-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (right || '') + '</div>'; }

  /* charts: plain inline SVG */
  function barChart(vals, labels, o) {
    var W = 560, H = 230, pl = 52, pb = 44, pt = 12, pr = 8, max = Math.max.apply(null, vals) || 1;
    var step = Math.pow(10, Math.floor(Math.log10(max))); max = Math.ceil(max / step) * step;
    var iw = W - pl - pr, ih = H - pt - pb, bw = iw / vals.length, s = '';
    [0, .5, 1].forEach(function (t) { var y = pt + ih - ih * t; s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" stroke="#E4DCCB" stroke-width="1"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + esc((o.fmt || String)(max * t)) + '</text>'; });
    vals.forEach(function (v, i) {
      var h = ih * v / max, x = pl + i * bw + bw * .16;
      s += '<rect x="' + x.toFixed(1) + '" y="' + (pt + ih - h).toFixed(1) + '" width="' + (bw * .68).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + (o.color || '#A5BDDB') + '"><title>' + esc(labels[i] + ': ' + (o.fmt || String)(v)) + '</title></rect>';
      if (i % (o.every || 1) === 0) s += '<text x="' + (pl + i * bw + bw / 2).toFixed(1) + '" y="' + (H - pb + 15) + '" text-anchor="middle">' + esc(labels[i]) + '</text>';
    });
    s += '<text class="ad-axis" x="' + (pl + iw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(o.x) + '</text>';
    s += '<text class="ad-axis" transform="translate(12 ' + (pt + ih / 2) + ') rotate(-90)" text-anchor="middle">' + esc(o.y) + '</text>';
    return '<svg class="ad-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label) + '">' + s + '</svg>';
  }
  function hbarChart(rows, o) {
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; })) || 1;
    return '<figure class="ad-hbar" role="img" aria-label="' + esc(o.label) + '"><div class="ad-hbar-rows">' + rows.map(function (r) {
      return '<div class="ad-hbar-row"><span>' + esc(r[0]) + '</span><span class="ad-hbar-track"><i style="width:' + Math.max(3, Math.round(r[1] / max * 100)) + '%;background:' + (o.color || '#DA8F9C') + '"></i></span><b>' + r[1] + '</b></div>';
    }).join('') + '</div><figcaption>' + esc(o.x) + '</figcaption></figure>';
  }

  /* reusable product picker: search the real catalog, keep an ordered list of handles */
  function picker(el, handles, onChange, opt) {
    opt = opt || {};
    var id = uid('pk');
    function draw() {
      qs('[data-pk-list]', el).innerHTML = handles.length ? handles.map(function (h, i) {
        var p = LP.byH[h]; if (!p) return '';
        return '<li>' + thumb(p) + '<span class="ad-grow"><span class="ad-truncate">' + esc(p.t) + '</span><small class="ad-muted">' + esc(p.brand) + ' · ' + money(p.p) + ' · ' + availCount(p) + ' of ' + p.s.length + ' sizes in stock</small></span>' +
          (opt.order === false ? '' : '<button type="button" class="ad-mini up" data-pk-up="' + i + '" aria-label="Move up"' + (i ? '' : ' disabled') + '>' + IC.chev + '</button><button type="button" class="ad-mini dn" data-pk-dn="' + i + '" aria-label="Move down"' + (i < handles.length - 1 ? '' : ' disabled') + '>' + IC.chev + '</button>') +
          '<button type="button" class="ad-mini" data-pk-rm="' + i + '" aria-label="Remove ' + esc(p.t) + '">' + IC.x + '</button></li>';
      }).join('') : '<li class="ad-muted" style="border-style:dashed">' + esc(opt.empty || 'Nothing chosen yet.') + '</li>';
    }
    el.innerHTML = '<label class="sr" for="' + id + '">Search products to add</label><input class="input" id="' + id + '" type="search" placeholder="' + esc(opt.ph || 'Search the catalog to add a product') + '" autocomplete="off" data-pk-q><div class="ad-picker-results" data-pk-res hidden></div><ul class="ad-picked" data-pk-list></ul>';
    var q = qs('[data-pk-q]', el), res = qs('[data-pk-res]', el);
    q.addEventListener('input', function () {
      var v = q.value.trim(); if (v.length < 2) { res.hidden = true; return; }
      var hits = LP.search(v).filter(function (p) { return handles.indexOf(p.h) < 0 && p.k !== 'giftcard'; }).slice(0, 8);
      res.innerHTML = hits.length ? hits.map(function (p) { return '<button type="button" data-pk-add="' + esc(p.h) + '">' + (p.i ? '<img src="' + esc(LP.img(p, 80)) + '" alt="">' : '') + '<span class="ad-grow"><span class="ad-truncate">' + esc(p.t) + '</span><small class="ad-muted">' + esc(p.brand) + ' · ' + money(p.p) + '</small></span></button>'; }).join('') : '<p class="ad-muted" style="padding:10px;margin:0">No products match.</p>';
      res.hidden = false;
    });
    el.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-pk-add]'))) { if (opt.max && handles.length >= opt.max) { toast('That list holds up to ' + opt.max + '.'); return; } handles.push(b.getAttribute('data-pk-add')); q.value = ''; res.hidden = true; }
      else if ((b = e.target.closest('[data-pk-rm]'))) handles.splice(+b.getAttribute('data-pk-rm'), 1);
      else if ((b = e.target.closest('[data-pk-up]'))) { var i = +b.getAttribute('data-pk-up'); handles.splice(i - 1, 0, handles.splice(i, 1)[0]); }
      else if ((b = e.target.closest('[data-pk-dn]'))) { var j = +b.getAttribute('data-pk-dn'); handles.splice(j + 1, 0, handles.splice(j, 1)[0]); }
      else return;
      draw(); onChange(handles);
    });
    draw();
  }

  /* ---------- site settings plumbing (same keys the storefront reads) ---------- */
  var PHOTOS = [['boy-running', 'Boy running'], ['girl-gazebo', 'Girl by the gazebo'], ['girls-bench', 'Girls on a bench'], ['girl-heirloom', 'Heirloom gown'], ['girl-garden', 'Girl in the garden'], ['boy-tree', 'Boy by the tree']];
  function siteBase() { return merge(LP.site.defaults, LP.site.live()); }
  function sched() { return LP.site.sched().slice().sort(function (a, b) { return new Date(a.at) - new Date(b.at); }); }
  function addSched(at, label, data, extra) { var s = LP.site.sched(); var it = Object.assign({ id: uid('s'), at: new Date(at).toISOString(), label: label, data: data }, extra || {}); s.push(it); save('lp_site_sched', s); return it; }
  function cancelSched(id) { save('lp_site_sched', LP.site.sched().filter(function (x) { return x.id !== id; })); }
  function describe(data) {
    var parts = [];
    if (data.announce) parts.push(data.announce.on === false ? 'Announcement bar off' : 'Announcement: “' + (data.announce.text || 'on') + '”');
    if (data.hero) parts.push('Homepage banner' + (data.hero.headline ? ': “' + data.hero.headline + '”' : ''));
    if (data.featured) parts.push('In season now: ' + data.featured.map(occLabel).join(', '));
    if (data.picks) parts.push(data.picks.length ? data.picks.length + ' homepage products' : 'Homepage products back to best sellers');
    if (data.picksTitle) parts.push('Row title: “' + data.picksTitle + '”');
    if (data.promo) parts.push('Promotional message');
    if (data.hours) parts.push('Store hours');
    if (data.about) parts.push('About page intro');
    if (data.contact) parts.push('Contact details');
    return parts.join(' · ') || 'No changes';
  }
  function occLabel(k) { var o = LP.OCC.filter(function (x) { return x.key === k; })[0]; return o ? o.label : k; }
  function schedListHtml(emptyText) {
    var s = sched();
    if (!s.length) return '<p class="ad-empty">' + esc(emptyText || 'Nothing is scheduled.') + '</p>';
    return '<ul class="ad-list ad-sched">' + s.map(function (x) {
      var due = new Date(x.at).getTime() <= Date.now();
      return '<li><span class="ad-grow"><span class="ad-when">' + esc(fmtDate(x.at)) + '</span> ' + esc(x.label) + (due ? ' <span class="tag tag-last">Applies on the next storefront visit</span>' : '') + '<small>' + esc(describe(x.data)) + '</small></span>' +
        '<a class="btn btn-soft btn-sm" href="#promotions/preview?id=' + esc(x.id) + '">Preview</a><button type="button" class="btn btn-line btn-sm" data-sched-cancel="' + esc(x.id) + '">Cancel</button></li>';
    }).join('') + '</ul>';
  }
  function previewFrame(src, mode) {
    return '<div class="ad-preview-bar"><span class="ad-muted" data-pv-label>Storefront preview</span><span class="ad-seg" role="group" aria-label="Preview width"><button type="button" data-pv="desk" aria-pressed="' + (mode !== 'phone') + '">Desktop</button><button type="button" data-pv="phone" aria-pressed="' + (mode === 'phone') + '">Phone</button></span><a class="tlink" data-pv-open href="' + esc(src) + '" target="_blank" rel="noopener">Open in a new tab</a></div>' +
      '<div class="ad-frame' + (mode === 'phone' ? ' is-phone' : '') + '" data-pv-frame><iframe title="Storefront preview" src="' + esc(src) + '" data-pv-iframe></iframe></div>';
  }
  function fitFrame() {
    qsa('[data-pv-frame]').forEach(function (f) {
      var ifr = qs('iframe', f); if (!ifr) return;
      if (f.classList.contains('is-phone')) { ifr.style.width = ''; ifr.style.height = ''; ifr.style.transform = ''; return; }
      var w = f.clientWidth, sc = Math.min(1, w / 1280);
      ifr.style.width = '1280px'; ifr.style.height = (f.clientHeight / sc) + 'px'; ifr.style.transform = 'scale(' + sc + ')';
    });
  }
  window.addEventListener('resize', fitFrame);
  function setFrame(src) { var ifr = qs('[data-pv-iframe]'); if (!ifr) return; var u = src + (src.indexOf('?') > -1 ? '&' : '?') + 't=' + Date.now(); ifr.src = u; var o = qs('[data-pv-open]'); if (o) o.href = src; fitFrame(); }

  /* ---------- product attention sets (real, from the feed) ---------- */
  function setOf(a) { var o = {}; a.forEach(function (h) { o[h] = 1; }); return o; }
  var SET = { no_photo: setOf(A.no_photo), no_gender: setOf(A.no_gender_tag), no_tags: setOf(A.no_tags), sold_out: setOf(A.sold_out), last_size: setOf(A.one_size_left) };
  var ATTN = [
    ['no_photo', 'No photo', A.no_photo.length, 'without a photo'],
    ['no_desc', 'No description', A.no_desc, 'with no description (the name is repeated instead)'],
    ['no_gender', 'No Boy or Girl tag', A.no_gender_tag.length, 'with no Boy or Girl tag, so they are missing from the Girl and Boy menus'],
    ['no_tags', 'No tags at all', A.no_tags.length, 'with no tags at all'],
    ['sold_out', 'Sold out', A.sold_out.length, 'sold out in every size'],
    ['last_size', 'Last size', A.one_size_left.length, 'down to the last size']
  ];
  function attn(p, k) {
    if (k === 'no_desc') return !DESC[p.h] && !p.descOver && p.k !== 'giftcard';
    if (k === 'hidden') return !!p.hidden;
    if (k === 'featured') return !!p.featured;
    return !!SET[k][p.h];
  }

  /* ---------- sample data (always labelled on screen) ---------- */
  var SAMPLE = {
    sales: [412, 388, 536, 610, 742, 918, 264, 455, 501, 623, 580, 811, 1046, 302],
    days: ['Dec 1', 'Dec 2', 'Dec 3', 'Dec 4', 'Dec 5', 'Dec 6', 'Dec 7', 'Dec 8', 'Dec 9', 'Dec 10', 'Dec 11', 'Dec 12', 'Dec 13', 'Dec 14'],
    orders: [
      ['S-1048', 'Caroline Ashby', 3, 148.5, 'Ship', 'To pack', 'Today, 10:12 AM'],
      ['S-1047', 'Meg Holloway', 1, 42, 'Store pickup', 'Ready for pickup', 'Today, 8:55 AM'],
      ['S-1046', 'Ruth Ann Pierce', 2, 96.25, 'Ship', 'Shipped', 'Yesterday'],
      ['S-1045', 'Tate Brannon', 4, 187, 'Ship', 'Shipped', 'Yesterday'],
      ['S-1044', 'Eloise Farrow', 1, 56, 'Store pickup', 'Picked up', 'Dec 12']
    ],
    inq: [
      { name: 'Margaret Ellison', topic: 'Sizing', msg: 'Do the footies run small? I am buying for a newborn and cannot decide between newborn and 0 to 3 months.', at: 'Today, 9:40 AM' },
      { name: 'Anne Carter Boyd', topic: 'An order', msg: 'Could I switch my order to store pickup instead of shipping? I will be in Cahaba Heights on Saturday.', at: 'Yesterday' },
      { name: 'Lucy Tran', topic: 'Registry', msg: 'My sister has a registry with you. Can I buy from it in the shop as well as online?', at: 'Dec 12' }
    ],
    perf: [['Visits this week', '2,140'], ['Shopping on a phone', '71%'], ['Used a size filter', '38%'], ['Searches with no results', '26']],
    pages: [['New arrivals', 412], ['Girls, toddler sizes', 366], ['Christmas pajamas', 331], ['Gift finder', 208], ['Baby registry', 97]],
    wishCats: [['Dresses', 48], ['Pajamas & loungewear', 41], ['Bubbles & rompers', 36], ['Sets', 29], ['Footies & gowns', 24], ['Sweaters', 17]],
    wishSizes: [['3T', 31], ['2T', 28], ['4T', 22], ['12–18 mo', 19], ['5', 17], ['6', 12]],
    regs: [['Baby Hollis', 'March 2027', 14, 5], ['Baby Whitlock', 'February 2027', 9, 7], ['Twins for the Okafors', 'April 2027', 22, 3]]
  };

  /* =================================================================== OVERVIEW */
  function vOverview() {
    var demoOrders = load('lp_orders_demo', []), inq = load('lp_inq_v1', []), s = sched();
    var week = SAMPLE.sales.slice(7), wk = week.reduce(function (a, b) { return a + b; }, 0);
    var last = LP.P.filter(function (p) { return SET.last_size[p.h] && p.i; }).slice(0, 5);
    var hr = new Date().getHours();
    view.innerHTML = head(hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening', 'Here is what needs you today. Cards marked Sample data show how the page will read once Shopify is connected.',
      '<a class="btn btn-line btn-sm" href="index.html" target="_blank" rel="noopener">View storefront</a>') +
      '<div class="ad-grid">' +
      '<section class="ad-card s12" aria-labelledby="ov-q"><div class="ad-card-head"><h2 class="ad-h2" id="ov-q">Quick actions</h2></div><div class="ad-quick">' +
        '<a class="btn btn-primary btn-sm" href="#website">Edit the announcement bar</a><a class="btn btn-soft btn-sm" href="#promotions/featured">Feature a product</a><a class="btn btn-soft btn-sm" href="#promotions/campaigns">Schedule a promotion</a><a class="btn btn-soft btn-sm" href="#products">Find a product</a><a class="btn btn-soft btn-sm" href="#customers/restock">Back-in-stock requests</a></div></section>' +

      '<section class="ad-card s7" aria-labelledby="ov-s"><div class="ad-card-head"><h2 class="ad-h2" id="ov-s">Online sales</h2>' + tagDemo() + '</div>' +
        '<div class="ad-kpis"><div><b>$' + wk.toLocaleString() + '</b><span>Last 7 days</span></div><div><b>31</b><span>Orders</span></div><div><b>' + money(wk / 31) + '</b><span>Average order</span></div></div>' +
        barChart(SAMPLE.sales, SAMPLE.days, { x: 'Day (sample fortnight)', y: 'Online sales', fmt: function (v) { return '$' + Math.round(v); }, every: 2, label: 'Sample chart of online sales by day over two weeks' }) + '</section>' +

      '<section class="ad-card s5" aria-labelledby="ov-a"><div class="ad-card-head"><h2 class="ad-h2" id="ov-a">Products that need attention</h2>' + tagReal() + '</div>' +
        '<div class="ad-attn">' + ATTN.map(function (a) { return '<a href="#products?attn=' + a[0] + '"><b>' + a[2].toLocaleString() + '</b><span>' + esc(a[1]) + '</span></a>'; }).join('') + '</div>' +
        '<p class="ad-muted" style="margin:12px 0 0">Out of ' + A.products.toLocaleString() + ' products. ' + A.no_gender_tag.length + ' have no Boy or Girl tag, so today they do not appear under Girl or Boy in your menu.</p></section>' +

      '<section class="ad-card s6" aria-labelledby="ov-o"><div class="ad-card-head"><h2 class="ad-h2" id="ov-o">Recent orders</h2>' + tagDemo() + '</div>' +
        (demoOrders.length ? '<ul class="ad-list">' + demoOrders.slice(0, 3).map(function (o) { return '<li><span class="ad-grow"><b>' + esc(o.id) + '</b> ' + tagPrev() + '<small>' + o.items.reduce(function (n, x) { return n + x.q; }, 0) + ' items · ' + (o.ful === 'pickup' ? 'Store pickup' : 'Ship') + ' · ' + esc(fmtDate(o.at)) + '</small></span><b>' + money(o.total) + '</b></li>'; }).join('') + '</ul>' : '') +
        '<ul class="ad-list">' + SAMPLE.orders.map(function (o) { return '<li><span class="ad-grow"><b>' + o[0] + '</b> ' + esc(o[1]) + '<small>' + o[2] + ' item' + (o[2] > 1 ? 's' : '') + ' · ' + o[4] + ' · ' + o[6] + '</small></span><span class="ad-status' + (o[5] === 'To pack' ? ' is-warn' : '') + '">' + o[5] + '</span><b>' + money(o[3]) + '</b></li>'; }).join('') + '</ul>' +
        '<p style="margin:12px 0 0"><a class="tlink" href="#customers/orders">Order tools</a></p></section>' +

      '<section class="ad-card s6" aria-labelledby="ov-l"><div class="ad-card-head"><h2 class="ad-h2" id="ov-l">Low-stock alerts</h2>' + tagReal() + '</div>' +
        '<p class="ad-muted" style="margin:0 0 6px"><b style="color:var(--ink)">' + A.one_size_left.length + '</b> products are down to their last size and <b style="color:var(--ink)">' + A.sold_out.length + '</b> are sold out. Exact counts appear once Shopify is connected.</p>' +
        '<ul class="ad-list">' + last.map(function (p) { var s1 = p.s.filter(function (x) { return x.a; })[0]; return '<li>' + thumb(p) + '<span class="ad-grow"><span class="ad-truncate">' + esc(p.t) + '</span><small>' + esc(p.brand) + '</small></span><span class="tag tag-last">Only ' + esc(LP.disp(s1)) + ' left</span></li>'; }).join('') + '</ul>' +
        '<p style="margin:12px 0 0"><a class="tlink" href="#products?attn=last_size">See all ' + A.one_size_left.length + '</a></p></section>' +

      '<section class="ad-card s4" aria-labelledby="ov-i"><div class="ad-card-head"><h2 class="ad-h2" id="ov-i">Customer inquiries</h2>' + tagDemo() + '</div>' +
        '<ul class="ad-list">' + inq.slice(0, 2).map(function (m) { return '<li><span class="ad-grow"><b>' + esc(m.name || 'A shopper') + '</b> ' + tagPrev() + '<small class="ad-truncate">' + esc(m.topic || '') + ': ' + esc(m.msg || '') + '</small></span></li>'; }).join('') +
        SAMPLE.inq.map(function (m) { return '<li><span class="ad-grow"><b>' + esc(m.name) + '</b><small class="ad-truncate">' + esc(m.topic) + ': ' + esc(m.msg) + '</small></span><small>' + m.at + '</small></li>'; }).join('') + '</ul>' +
        '<p style="margin:12px 0 0"><a class="tlink" href="#customers/inquiries">Open the inbox</a></p></section>' +

      '<section class="ad-card s4" aria-labelledby="ov-p"><div class="ad-card-head"><h2 class="ad-h2" id="ov-p">Scheduled promotions</h2>' + tagPrev('Live from this dashboard') + '</div>' +
        (s.length ? '<ul class="ad-list">' + s.slice(0, 4).map(function (x) { return '<li><span class="ad-grow"><span class="ad-when">' + esc(fmtDate(x.at)) + '</span><small>' + esc(x.label) + '</small></span></li>'; }).join('') + '</ul>' : '<p class="ad-empty">Nothing is scheduled. Line up the next season before it arrives.</p>') +
        '<p style="margin:12px 0 0"><a class="tlink" href="#promotions/campaigns">Schedule a campaign</a></p></section>' +

      '<section class="ad-card s4" aria-labelledby="ov-w"><div class="ad-card-head"><h2 class="ad-h2" id="ov-w">Website performance</h2>' + tagDemo() + '</div>' +
        '<ul class="ad-list">' + SAMPLE.perf.map(function (r) { return '<li><span class="ad-grow">' + r[0] + '</span><b>' + r[1] + '</b></li>'; }).join('') + '</ul>' +
        '<h3 class="ad-h3" style="margin-top:14px">Most viewed pages</h3>' + hbarChart(SAMPLE.pages, { x: 'Views this week (sample)', label: 'Sample chart of the most viewed pages this week', color: '#C7D8A6' }) + '</section>' +
      '</div>';
  }

  /* =================================================================== WEBSITE EDITOR */
  var W = null, wDirty = false, wMode = 'desk';
  function wLoad() { W = JSON.parse(JSON.stringify(merge(siteBase(), LP.site.draft() || {}))); wDirty = false; }   // deep copy: never edit the defaults in place
  function timeOpts(sel) {
    var o = '';
    for (var m = 6 * 60; m <= 21 * 60; m += 30) { var h = Math.floor(m / 60), mm = m % 60, t = ((h + 11) % 12 + 1) + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ' ' + (h < 12 ? 'AM' : 'PM'); o += '<option' + (t === sel ? ' selected' : '') + '>' + t + '</option>'; }
    if (sel && o.indexOf('>' + sel + '<') < 0) o = '<option selected>' + esc(sel) + '</option>' + o;
    return o;
  }
  function wState() {
    var el = qs('[data-w-state]'); if (!el) return;
    var hasDraft = !!LP.site.draft() && Object.keys(LP.site.draft()).length > 0, liveEd = Object.keys(LP.site.live()).length > 0;
    el.className = 'ad-state ad-status' + (wDirty || hasDraft ? ' is-warn' : liveEd ? '' : ' is-off');
    el.textContent = wDirty ? 'Unsaved edits' : hasDraft ? 'Draft saved, not published yet' : liveEd ? 'Storefront is showing your published changes' : 'Storefront is showing the original content';
  }
  function vWebsite() {
    if (!W) wLoad();
    var fsOpen = 0;
    function fs(title, body, open) { return '<details class="ad-fs"' + (open ? ' open' : '') + '><summary>' + esc(title) + IC.down + '</summary><div class="ad-fs-in">' + body + '</div></details>'; }
    var feat = LP.OCC.map(function (o) { return { key: o.key, label: o.label, n: LP.filter({ o: [o.key] }).length }; }).filter(function (o) { return o.n; });
    view.innerHTML = head('Website editor', 'Change what shoppers see on the storefront. Save a draft, look at it, then publish now or pick a date.') +
      '<div class="ad-actions" data-w-actions><span class="ad-state" data-w-state></span>' +
        '<button type="button" class="btn btn-line btn-sm" data-w="save">Save draft</button><button type="button" class="btn btn-soft btn-sm" data-w="preview">Preview</button>' +
        '<button type="button" class="btn btn-line btn-sm" data-w="schedule">Schedule</button><button type="button" class="btn btn-primary btn-sm" data-w="publish">Publish now</button>' +
        '<div class="ad-confirm" data-w-confirm hidden></div></div>' +
      '<div class="ad-editor"><form data-w-form autocomplete="off">' +
        fs('Announcement bar', '<p>' + switchHtml('w-ann-on', 'Show the announcement bar', W.announce.on) + '</p>' + field('Message', 'w-ann-text', W.announce.text, { area: 1, attr: ' maxlength="180" style="min-height:84px"', hint: 'One or two short sentences. Up to 180 characters.' }) + field('Where it links (optional)', 'w-ann-link', W.announce.link || '', { ph: 'visit.html or shop.html?o=christmas' }), true) +
        fs('Homepage banner', field('Headline', 'w-hero-h', W.hero.headline, { max: 90 }) + field('Supporting line', 'w-hero-s', W.hero.sub, { area: 1, attr: ' maxlength="220" style="min-height:84px"' }) +
          '<div class="field"><span class="label">Seasonal photograph</span><div class="ad-photos">' + PHOTOS.map(function (p) { return '<label><input type="radio" name="w-photo" value="' + p[0] + '"' + (W.hero.photo === p[0] ? ' checked' : '') + '><img src="img/' + p[0] + '-sm.webp" alt="' + esc(p[1]) + '" loading="lazy"></label>'; }).join('') + '</div><span class="hint">These are your own photographs. Uploading new ones would go to Shopify Files.</span></div>' +
          '<div class="form-grid">' + field('Button label', 'w-hero-cta', W.hero.cta, { max: 30 }) + field('Button link', 'w-hero-link', W.hero.ctaLink) + '</div>', true) +
        fs('In season now (featured collections)', '<p class="hint" style="margin-top:0">Choose up to four. They appear on the homepage in the order you pick them.</p><div class="chips" data-w-feat>' + feat.map(function (o) { var i = W.featured.indexOf(o.key); return '<button type="button" class="chip" data-feat="' + o.key + '" aria-pressed="' + (i > -1) + '">' + esc(o.label) + ' <small>' + o.n + '</small></button>'; }).join('') + '</div><p class="hint" data-w-feat-order style="margin:10px 0 0"></p>') +
        fs('Homepage products', field('Row title', 'w-picks-title', W.picksTitle, { max: 40 }) + '<div data-w-picks></div><p class="hint" style="margin:8px 0 0">Leave the list empty and the row fills itself with your best sellers that are in stock.</p>') +
        fs('Promotional message', field('Sign-up offer shown above the footer', 'w-promo', W.promo.text, { area: 1, attr: ' maxlength="160" style="min-height:76px"' })) +
        fs('Store hours', '<div class="ad-hours">' + W.hours.map(function (r, i) { var closed = !r[1]; return '<div class="ad-hours-row"><b>' + r[0] + '</b><select class="input" aria-label="' + r[0] + ' opens" data-h-open="' + i + '"' + (closed ? ' disabled' : '') + '>' + timeOpts(r[1] || '10 AM') + '</select><select class="input" aria-label="' + r[0] + ' closes" data-h-close="' + i + '"' + (closed ? ' disabled' : '') + '>' + timeOpts(r[2] || '5 PM') + '</select><label><input type="checkbox" data-h-closed="' + i + '"' + (closed ? ' checked' : '') + '> Closed</label></div>'; }).join('') + '</div><p class="hint" style="margin:10px 0 0">Hours update the footer, the visit page and the open-now line.</p>') +
        fs('About page', field('Opening line of your story', 'w-about', W.about.intro, { area: 1, attr: ' style="min-height:90px"' })) +
        fs('Contact information', '<div class="form-grid">' + field('Phone', 'w-phone', W.contact.phone, { type: 'tel' }) + field('Address', 'w-addr', W.contact.address) + '</div>') +
        '<p><button type="button" class="linkbtn" data-w="reset">Reset the storefront to its original content</button></p>' +
      '</form>' +
      '<div><div class="ad-preview">' + previewFrame(LP.site.draft() ? 'index.html?preview=draft' : 'index.html', wMode) + '</div>' +
        '<section class="ad-card s12" style="margin-top:16px" aria-labelledby="w-sch"><div class="ad-card-head"><h2 class="ad-h2" id="w-sch">Scheduled changes</h2></div><div data-w-sched>' + schedListHtml('Nothing is scheduled. Use Schedule to publish these edits on a date you choose.') + '</div></section></div></div>';
    qsa('.ad-hours-row b').forEach(function (b) { b.setAttribute('data-short', b.textContent.slice(0, 3)); });
    picker(qs('[data-w-picks]'), W.picks, function () { wDirty = true; wState(); }, { max: 12, empty: 'Automatic: best sellers in stock.' });
    featOrder(); wState(); fitFrame();
    var form = qs('[data-w-form]');
    form.addEventListener('input', wRead); form.addEventListener('change', wRead);
  }
  function featOrder() { var el = qs('[data-w-feat-order]'); if (el) el.textContent = W.featured.length ? 'Showing: ' + W.featured.map(occLabel).join(', ') : 'Choose at least one collection.'; }
  function wRead() {
    var v = function (id) { var e = document.getElementById(id); return e ? e.value : ''; };
    W.announce = { on: qs('#w-ann-on').checked, text: v('w-ann-text').trim(), link: v('w-ann-link').trim() };
    var ph = qs('input[name="w-photo"]:checked');
    W.hero = { headline: v('w-hero-h').trim(), sub: v('w-hero-s').trim(), photo: ph ? ph.value : W.hero.photo, cta: v('w-hero-cta').trim(), ctaLink: v('w-hero-link').trim() };
    W.picksTitle = v('w-picks-title').trim() || 'Best sellers';
    W.promo = { text: v('w-promo').trim() };
    W.hours = W.hours.map(function (r, i) {
      var closed = qs('[data-h-closed="' + i + '"]').checked, o = qs('[data-h-open="' + i + '"]'), c = qs('[data-h-close="' + i + '"]');
      o.disabled = c.disabled = closed;
      return [r[0], closed ? '' : o.value, closed ? '' : c.value];
    });
    W.about = { intro: v('w-about').trim() };
    W.contact = { phone: v('w-phone').trim(), address: v('w-addr').trim() };
    wDirty = true; wState();
  }
  function wSaveDraft() { save('lp_site_draft', diff(siteBase(), W)); wDirty = false; wState(); }
  function wConfirm(html) { var c = qs('[data-w-confirm]'); c.innerHTML = html; c.hidden = false; var f = qs('button,input', c); if (f) f.focus(); }
  function wAction(a) {
    var c = qs('[data-w-confirm]');
    if (a === 'save') { wSaveDraft(); toast('Draft saved. Shoppers still see the published version.'); }
    else if (a === 'preview') { wSaveDraft(); setFrame('index.html?preview=draft'); toast('Preview updated with your draft.'); var pv = qs('.ad-preview'); if (pv && window.innerWidth < 1100) pv.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (a === 'publish') wConfirm('<span>Publish these changes to the storefront now?</span><button type="button" class="btn btn-primary btn-sm" data-w="publish-yes">Yes, publish</button><button type="button" class="btn btn-line btn-sm" data-w="cancel">Not yet</button>');
    else if (a === 'publish-yes') {
      if (!W.featured.length) { toast('Choose at least one featured collection first.'); return; }
      var d = diff(LP.site.defaults, W);
      if (Object.keys(d).length) save('lp_site_live', d); else localStorage.removeItem('lp_site_live');
      localStorage.removeItem('lp_site_draft'); wDirty = false; wState(); setFrame('index.html');
      c.innerHTML = '<span>Published. The storefront shows it now.</span><a class="btn btn-primary btn-sm" href="index.html" target="_blank" rel="noopener">View live storefront</a><button type="button" class="btn btn-line btn-sm" data-w="cancel">Done</button>'; c.hidden = false;
      toast('Published to the storefront.');
    }
    else if (a === 'schedule') {
      var t = new Date(Date.now() + 24 * 3600 * 1000); t.setMinutes(0, 0, 0);
      wConfirm('<div class="field"><label for="w-s-label">Name this change</label><input id="w-s-label" type="text" maxlength="50" placeholder="For example, Valentine\'s homepage"></div><div class="field"><label for="w-s-at">Publish on</label><input id="w-s-at" type="datetime-local" value="' + localInput(t) + '"></div><button type="button" class="btn btn-primary btn-sm" data-w="schedule-yes">Schedule it</button><button type="button" class="btn btn-line btn-sm" data-w="cancel">Cancel</button>');
    }
    else if (a === 'schedule-yes') {
      var d2 = diff(siteBase(), W), at = qs('#w-s-at').value, label = qs('#w-s-label').value.trim() || 'Website update';
      if (!Object.keys(d2).length) { toast('There are no edits to schedule yet.'); return; }
      if (!at || isNaN(new Date(at))) { toast('Pick a date and time.'); return; }
      addSched(at, label, d2); localStorage.removeItem('lp_site_draft'); wLoad();
      toast('Scheduled for ' + fmtDate(at) + '. The storefront will switch over by itself.'); vWebsite();
    }
    else if (a === 'reset') wConfirm('<span>Put the storefront back to its original content? This clears your published changes and your draft. Scheduled changes stay.</span><button type="button" class="btn btn-primary btn-sm" data-w="reset-yes">Yes, reset</button><button type="button" class="btn btn-line btn-sm" data-w="cancel">Cancel</button>');
    else if (a === 'reset-yes') { localStorage.removeItem('lp_site_live'); localStorage.removeItem('lp_site_draft'); wLoad(); vWebsite(); toast('Storefront is back to the original content.'); }
    else if (a === 'cancel') { c.hidden = true; c.innerHTML = ''; }
  }

  /* =================================================================== PRODUCTS */
  var PS = { q: '', brand: '', cat: '', attn: '', stock: false, isnew: false, sale: false, page: 1, sel: {} }, PER = 25;
  function over() { return load('lp_prod_over', {}); }
  function setOver(h, patch) {
    var o = over(), cur = o[h] || {}, p = LP.byH[h];
    Object.keys(patch).forEach(function (k) { if (patch[k] === '' || patch[k] === false || patch[k] == null) delete cur[k]; else cur[k] = patch[k]; });
    if (Object.keys(cur).length) o[h] = cur; else delete o[h];
    save('lp_prod_over', o);
    p.t = cur.title || ORIG[h]; p._hay = null;
    if (cur.hidden || p.p === 0) p.hidden = true; else delete p.hidden;   // $0 listings stay off the storefront (site.js rule)
    if (cur.featured) p.featured = true; else delete p.featured;
    if (cur.desc) p.descOver = cur.desc; else delete p.descOver;
  }
  function prodList() {
    var l = LP.P;
    if (PS.q) {
      var toks = PS.q.toLowerCase().split(/\s+/).filter(Boolean);
      l = LP.search(PS.q, l).concat(l.filter(function (p) { var t = (p.t + ' ' + p.brand).toLowerCase(); return p.hidden && toks.every(function (x) { return t.indexOf(x) > -1; }); }));
    }
    return l.filter(function (p) {
      if (PS.brand && p.brand !== PS.brand) return false;
      if (PS.cat && p.k !== PS.cat) return false;
      if (PS.attn && !attn(p, PS.attn)) return false;
      if (PS.stock && !LP.inStock(p)) return false;
      if (PS.isnew && !p.n) return false;
      if (PS.sale && !p.c) return false;
      return true;
    });
  }
  function flags(p) {
    var f = '';
    if (p.hidden) f += '<span class="tag ad-tag-need">' + (p.p === 0 ? 'Hidden: $0 price' : 'Hidden') + '</span>';
    if (p.featured) f += '<span class="tag tag-new">Featured</span>';
    if (p.n) f += '<span class="tag tag-new">New</span>';
    if (p.c) f += '<span class="tag tag-sale">' + LP.pct(p) + '% off</span>';
    if (SET.no_photo[p.h]) f += '<span class="tag tag-last">No photo</span>';
    if (attn(p, 'no_desc')) f += '<span class="tag tag-last">No description</span>';
    if (SET.no_gender[p.h]) f += '<span class="tag tag-last">No Boy or Girl tag</span>';
    if (SET.sold_out[p.h]) f += '<span class="tag tag-sale">Sold out</span>';
    else if (SET.last_size[p.h]) f += '<span class="tag tag-last">Last size</span>';
    return f;
  }
  function prodTable() {
    var l = prodList(), pages = Math.max(1, Math.ceil(l.length / PER)); if (PS.page > pages) PS.page = pages;
    var rows = l.slice((PS.page - 1) * PER, PS.page * PER), nsel = Object.keys(PS.sel).length;
    var box = qs('[data-p-table]'); if (!box) return;
    box.innerHTML =
      (nsel ? '<div class="ad-bulk" role="region" aria-label="Bulk actions"><b>' + nsel + ' selected</b><button type="button" class="btn btn-ink btn-sm" data-bulk="feature">Feature</button><button type="button" class="btn btn-line btn-sm" data-bulk="unfeature">Stop featuring</button><button type="button" class="btn btn-line btn-sm" data-bulk="hide">Hide</button><button type="button" class="btn btn-line btn-sm" data-bulk="show">Show</button>' +
        '<label class="sr" for="p-bulk-col">Add to collection</label><select class="input" id="p-bulk-col" data-bulk-col><option value="">Add to a collection</option>' + LP.OCC.map(function (o) { return '<option value="' + o.key + '">' + esc(o.label) + '</option>'; }).join('') + '</select><button type="button" class="linkbtn" data-bulk="clear">Clear selection</button></div>' : '') +
      (rows.length ? '<div class="ad-tablewrap"><table class="ad-table"><thead><tr><th><span class="sr">Select</span><input type="checkbox" data-p-all aria-label="Select every product on this page"' + (rows.length && rows.every(function (p) { return PS.sel[p.h]; }) ? ' checked' : '') + '></th><th><span class="sr">Photo</span></th><th>Product</th><th>Price</th><th>Sizes in stock</th><th>Notes</th></tr></thead><tbody>' +
        rows.map(function (p) {
          return '<tr data-h="' + esc(p.h) + '"><td class="ad-c-check"><input type="checkbox" data-p-sel="' + esc(p.h) + '"' + (PS.sel[p.h] ? ' checked' : '') + ' aria-label="Select ' + esc(p.t) + '"></td><td class="ad-c-img">' + thumb(p) + '</td>' +
            '<td class="ad-name"><button type="button" data-p-edit="' + esc(p.h) + '">' + esc(p.t) + '</button><small class="ad-muted" style="display:block">' + esc(p.brand) + ' · ' + esc(LP.CAT[p.k]) + '</small></td>' +
            '<td class="ad-c-rest" data-l="Price">' + money(p.p) + (p.c ? ' <s class="ad-muted">' + money(p.c) + '</s>' : '') + '</td>' +
            '<td class="ad-c-rest" data-l="Sizes in stock">' + availCount(p) + ' of ' + p.s.length + '</td><td class="ad-c-rest"><span class="ad-flags">' + flags(p) + '</span></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="ad-empty">No products match those filters. Clear a filter or try another word.</p>') +
      '<div class="ad-pager"><span>' + (l.length ? 'Showing ' + ((PS.page - 1) * PER + 1) + ' to ' + Math.min(l.length, PS.page * PER) + ' of ' + l.length.toLocaleString() : '0 products') + '</span><span class="ad-row"><button type="button" class="btn btn-line btn-sm" data-p-page="-1"' + (PS.page <= 1 ? ' disabled' : '') + '>Previous</button><span>Page ' + PS.page + ' of ' + pages + '</span><button type="button" class="btn btn-line btn-sm" data-p-page="1"' + (PS.page >= pages ? ' disabled' : '') + '>Next</button></span></div>';
  }
  var P_TABS = [['list', 'Products'], ['sizes', 'Size labels'], ['collections', 'Seasonal collections']];
  function vProducts(sub, q) {
    sub = sub || 'list';
    if (sub === 'sizes') return vSizes();
    if (sub === 'collections') return vCollections();
    if (q.attn !== undefined) { PS = { q: '', brand: '', cat: '', attn: q.attn, stock: false, isnew: false, sale: false, page: 1, sel: {} }; }
    var bc = {}; LP.P.forEach(function (p) { bc[p.brand] = (bc[p.brand] || 0) + 1; });
    view.innerHTML = head('Products & inventory', 'All ' + A.products.toLocaleString() + ' products from your catalog. Names, descriptions, featuring and hiding can be tried here; inventory stays in Shopify.', '<a class="btn btn-line btn-sm" href="' + SHOP_ADMIN + '/products" target="_blank" rel="noopener">Open products in Shopify</a>') +
      subnav('products', P_TABS, 'list') +
      '<div class="ad-filters"><div><label class="sr" for="p-q">Search products</label><input class="input" id="p-q" type="search" placeholder="Search by name, brand, color or style" value="' + esc(PS.q) + '" autocomplete="off"></div>' +
        '<div><label class="sr" for="p-brand">Brand</label><select class="input" id="p-brand"><option value="">All brands</option>' + Object.keys(bc).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }).map(function (b) { return '<option' + (PS.brand === b ? ' selected' : '') + ' value="' + esc(b) + '">' + esc(b) + ' (' + bc[b] + ')</option>'; }).join('') + '</select></div>' +
        '<div><label class="sr" for="p-cat">Category</label><select class="input" id="p-cat"><option value="">All categories</option>' + LP.M.cats.map(function (c) { return '<option value="' + c[0] + '"' + (PS.cat === c[0] ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') + '</select></div>' +
        '<div><label class="sr" for="p-attn">Needs attention</label><select class="input" id="p-attn"><option value="">Anything</option>' + ATTN.map(function (a) { return '<option value="' + a[0] + '"' + (PS.attn === a[0] ? ' selected' : '') + '>' + esc(a[1]) + ' (' + a[2] + ')</option>'; }).join('') + '<option value="featured"' + (PS.attn === 'featured' ? ' selected' : '') + '>Featured</option><option value="hidden"' + (PS.attn === 'hidden' ? ' selected' : '') + '>Hidden</option></select></div></div>' +
      '<div class="ad-checks"><button type="button" class="chip" data-p-flag="stock" aria-pressed="' + PS.stock + '">In stock</button><button type="button" class="chip" data-p-flag="isnew" aria-pressed="' + PS.isnew + '">New arrivals</button><button type="button" class="chip" data-p-flag="sale" aria-pressed="' + PS.sale + '">On sale</button>' + tagReal() + '<button type="button" class="linkbtn" data-p-selall style="margin-left:auto">Select all on this page</button></div>' +
      '<div data-p-table></div>';
    prodTable();
    var t;
    qs('#p-q').addEventListener('input', function (e) { clearTimeout(t); var v = e.target.value; t = setTimeout(function () { PS.q = v.trim(); PS.page = 1; prodTable(); }, 120); });
    [['#p-brand', 'brand'], ['#p-cat', 'cat'], ['#p-attn', 'attn']].forEach(function (x) { qs(x[0]).addEventListener('change', function (e) { PS[x[1]] = e.target.value; PS.page = 1; prodTable(); }); });
  }
  function editProduct(h) {
    var p = LP.byH[h]; if (!p) return;
    var o = over()[h] || {}, desc = o.desc || DESC[h] || '', cols = load('lp_col_admin', {})[h] || p.o.map(function (i) { return LP.OCC[i].key; });
    qs('#ad-edit-h').textContent = 'Edit product';
    qs('[data-ad-edit-body]').innerHTML =
      '<div class="ad-edit-top">' + (p.i ? '<img src="' + esc(LP.img(p, 300)) + '" alt="' + esc(p.t) + '" style="object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:10px">' : '<span class="ad-ph">No photo yet</span>') +
        '<div><p class="ad-muted" style="margin:0">' + esc(p.brand) + ' · ' + esc(LP.CAT[p.k]) + '</p><p style="margin:4px 0 8px;font-weight:500">' + money(p.p) + (p.c ? ' <s class="ad-muted">' + money(p.c) + '</s> <span class="tag tag-sale">' + LP.pct(p) + '% off</span>' : '') + '</p>' +
        '<p style="margin:0"><a class="tlink" href="product.html?h=' + encodeURIComponent(h) + '" target="_blank" rel="noopener">See it on the storefront</a></p><p style="margin:6px 0 0"><a class="tlink" href="' + SHOP_ADMIN + '/products?query=' + encodeURIComponent(ORIG[h]) + '" target="_blank" rel="noopener">Find it in Shopify</a></p></div></div>' +
      field('Display name', 'e-title', p.t, { max: 90, hint: 'Name in Shopify: ' + esc(ORIG[h]) }) +
      field('Description', 'e-desc', desc, { area: 1, hint: DESC[h] ? 'From your Shopify listing.' : 'There is no description on this product in Shopify yet.' }) +
      '<p class="ad-row" style="gap:22px;margin:0 0 18px">' + switchHtml('e-feat', 'Feature it (shows first in listings)', !!p.featured) + switchHtml('e-hide', 'Hide from the storefront', !!p.hidden) + '</p>' +
      '<h3 class="ad-h3">Photos ' + tagReal('From your catalog') + '</h3><div class="ad-imgs" style="margin-bottom:6px">' + (p.i ? '<img src="' + esc(LP.img(p, 160)) + '" alt="Photo 1">' : '<span class="ad-ph" style="width:64px;height:84px">None</span>') + p.x.map(function (x, i) { return '<img src="' + esc(LP.imgX(x, 160)) + '" alt="Photo ' + (i + 2) + '">'; }).join('') +
        '<button type="button" class="btn btn-line btn-sm" data-e-demo="Adding and reordering photos is shown here as a demonstration. On the live site this saves to the product in Shopify.">Add a photo</button></div><p class="hint" style="margin:0 0 18px">' + tagDemo('Demonstration') + ' Adding and reordering photos needs Shopify access.</p>' +
      '<h3 class="ad-h3">Sizes ' + tagReal('From your catalog') + '</h3><div class="ad-tablewrap ad-plain" style="margin-bottom:8px"><table class="ad-table"><thead><tr><th>Standard size</th><th>Tag reads</th><th>Availability</th><th>Count</th></tr></thead><tbody>' +
        p.s.map(function (s) { return '<tr><td class="ad-c-rest" data-l="Standard size"><b>' + esc(LP.disp(s)) + '</b></td><td class="ad-c-rest" data-l="Tag reads">' + esc(s.l || 'No size') + '</td><td class="ad-c-rest"><span class="ad-status' + (s.a ? '' : ' is-off') + '">' + (s.a ? 'In stock' : 'Sold out') + '</span></td><td class="ad-c-rest ad-muted" data-l="Count">Count shown once Shopify is connected</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="note" style="margin:0 0 18px">Inventory lives in Shopify. This dashboard reads it and never keeps a second count. <a href="' + SHOP_ADMIN + '/products?query=' + encodeURIComponent(ORIG[h]) + '" target="_blank" rel="noopener">Adjust inventory in Shopify</a></p>' +
      '<h3 class="ad-h3">Collections ' + tagDemo('Demonstration') + '</h3><div class="chips" data-e-cols>' + LP.OCC.map(function (c) { return '<button type="button" class="chip" data-e-col="' + c.key + '" aria-pressed="' + (cols.indexOf(c.key) > -1) + '">' + esc(c.label) + '</button>'; }).join('') + '</div>';
    qs('[data-ad-edit-foot]').innerHTML = '<button type="button" class="btn btn-primary" data-e-save="' + esc(h) + '">Save changes</button><button type="button" class="btn btn-line" data-close>Cancel</button>';
    LP.open('ad-edit');
  }
  function saveProduct(h) {
    var title = qs('#e-title').value.trim(), desc = qs('#e-desc').value.trim();
    setOver(h, { title: title && title !== ORIG[h] ? title : '', desc: desc && desc !== (DESC[h] || '') ? desc : '', featured: qs('#e-feat').checked, hidden: qs('#e-hide').checked });
    var ca = load('lp_col_admin', {}); ca[h] = qsa('[data-e-col][aria-pressed="true"]').map(function (b) { return b.getAttribute('data-e-col'); }); save('lp_col_admin', ca);
    LP.close(); toast('Saved. The storefront shows it on its next page load.');
    if (qs('[data-p-table]')) prodTable(); else render();
  }
  function vSizes() {
    var all = {}; LP.P.forEach(function (p) { p.s.forEach(function (s) { if (s.l) all[s.l] = 1; }); });
    var order = {}; LP.LAD.forEach(function (l, i) { order[l.label] = i; });
    var groups = {}, std = {};
    A.size_labels.forEach(function (r) { var k = r[2].join(' + ') || 'Needs a decision'; (groups[k] = groups[k] || []).push(r); r[2].forEach(function (s) { std[s] = 1; }); });
    var keys = Object.keys(groups).sort(function (a, b) { var x = a.split(' + '), y = b.split(' + '); return (order[x[0]] - order[y[0]]) || (x.length - y.length); });
    view.innerHTML = head('Products & inventory', 'How every size label in your catalog sorts onto one size run, so shoppers can filter by their child\'s size.') + subnav('products', P_TABS, 'sizes') +
      '<section class="ad-card s12" style="margin-bottom:18px"><div class="ad-card-head"><h2 class="ad-h2">Size label clean-up</h2>' + tagReal() + '</div>' +
      '<p class="ad-bigline">Your catalog writes sizes <b>' + Object.keys(all).length + ' different ways</b>. The <b>' + A.size_labels.length + '</b> used on clothing sort onto <b>' + Object.keys(std).length + ' standard sizes</b>.</p>' +
      '<p class="ad-muted" style="margin:0">Nothing is renamed in Shopify. The storefront reads each label, files it under a standard size and still shows shoppers what the tag says. Shoes, bows and socks keep their own sizes. The small number is how many products use that label.</p></section>' +
      '<section class="ad-card s12"><div class="ad-sizes">' + keys.map(function (k) {
        return '<div class="ad-size-row"><b>' + esc(k) + '</b><div class="chips">' + groups[k].sort(function (a, b) { return b[1] - a[1]; }).map(function (r) { return '<span class="ad-lab">' + esc(r[0]) + '<small>' + r[1] + '</small></span>'; }).join('') + '</div></div>';
      }).join('') + '</div></section>';
  }
  var COL_F = 'season';
  function vCollections() {
    var st = load('lp_colmenu_admin', {}), rx = /christmas|easter|valentine|spring|summer|fall|thanksgiving|halloween|sale|swim|school|game day|birthday|pledge/i;
    var rows = A.collections.filter(function (c) { return COL_F === 'all' ? true : COL_F === 'empty' ? c[2] === 0 : rx.test(c[0]); });
    view.innerHTML = head('Products & inventory', 'Turn seasonal collections on and off the menu on a date, so last season never lingers.') + subnav('products', P_TABS, 'collections') +
      '<section class="ad-card s12" style="margin-bottom:18px"><div class="ad-card-head"><h2 class="ad-h2">Seasonal collection management</h2>' + tagReal() + '</div>' +
      '<p class="ad-bigline">You have <b>' + A.collections.length + ' collections</b> in Shopify. <b>' + A.empty_collections + '</b> of them are empty today.</p>' +
      '<p class="ad-muted" style="margin:0 0 14px">Collection names and counts are real. The menu switches and dates below are a demonstration and are saved in this browser only.</p>' +
      '<div class="chips">' + [['season', 'Seasonal and holiday'], ['empty', 'Empty (' + A.empty_collections + ')'], ['all', 'All ' + A.collections.length]].map(function (f) { return '<button type="button" class="chip" data-col-f="' + f[0] + '" aria-pressed="' + (COL_F === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div></section>' +
      '<div class="ad-tablewrap ad-plain"><table class="ad-table"><thead><tr><th>Collection</th><th>Products</th><th>On the menu</th><th>Show from</th><th>Until</th></tr></thead><tbody>' +
      rows.map(function (c) {
        var s = st[c[1]] || {}, on = s.on === undefined ? c[2] > 0 : s.on;
        return '<tr><td class="ad-name"><b>' + esc(c[0]) + '</b>' + (c[2] === 0 ? ' <span class="tag tag-last">Empty</span>' : '') + '</td><td class="ad-c-rest" data-l="Products">' + c[2] + '</td>' +
          '<td class="ad-c-rest">' + switchHtml('cm-' + c[1], on ? 'On' : 'Off', on, ' data-col-on="' + esc(c[1]) + '"') + '</td>' +
          '<td class="ad-c-rest" data-l="Show from"><input class="input" style="min-height:40px;padding:4px 10px;max-width:170px" type="date" aria-label="' + esc(c[0]) + ' show from" value="' + esc(s.start || '') + '" data-col-d="' + esc(c[1]) + '" data-k="start"></td>' +
          '<td class="ad-c-rest" data-l="Until"><input class="input" style="min-height:40px;padding:4px 10px;max-width:170px" type="date" aria-label="' + esc(c[0]) + ' show until" value="' + esc(s.end || '') + '" data-col-d="' + esc(c[1]) + '" data-k="end"></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  window.LPAD = { view: view, head: head, subnav: subnav, tagDemo: tagDemo, tagReal: tagReal, tagPrev: tagPrev, tagNeed: tagNeed, picker: picker, field: field, switchHtml: switchHtml, thumb: thumb, availCount: availCount,
    sched: sched, addSched: addSched, cancelSched: cancelSched, schedListHtml: schedListHtml, describe: describe, occLabel: occLabel, previewFrame: previewFrame, setFrame: setFrame, fitFrame: fitFrame, siteBase: siteBase, diff: diff,
    PHOTOS: PHOTOS, SAMPLE: SAMPLE, SET: SET, ORIG: ORIG, DESC: DESC, SHOP_ADMIN: SHOP_ADMIN, fmtDate: fmtDate, localInput: localInput, uid: uid, over: over, setOver: setOver, hbarChart: hbarChart, barChart: barChart, go: go, views: {} };

  /* ---------- router ---------- */
  var VIEWS = { overview: vOverview, website: vWebsite, products: vProducts };
  function route() { var h = location.hash.replace(/^#/, '') || 'overview', a = h.split('?'), p = a[0].split('/'), q = {}; new URLSearchParams(a[1] || '').forEach(function (v, k) { q[k] = v; }); return { sec: p[0], sub: p[1] || '', q: q }; }
  function render(focus) {
    var r = route(), fn = VIEWS[r.sec] || window.LPAD.views[r.sec] || vOverview, sec = (VIEWS[r.sec] || window.LPAD.views[r.sec]) ? r.sec : 'overview';
    qsa('[data-ad-nav] a,[data-ad-tabbar] a').forEach(function (a) { if (a.getAttribute('data-sec') === sec) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (sec !== 'website') W = null;
    if (qs('.drawer-wrap.is-open,.sheet-wrap.is-open')) LP.close();   // never leave a dialog open across sections
    fn(r.sub, r.q);
    var curTab = qs('.ad-sub a[aria-current]'); if (curTab && curTab.scrollIntoView) curTab.scrollIntoView({ inline: 'center', block: 'nearest' });
    document.title = (NAV.filter(function (n) { return n[0] === sec; })[0] || NAV[0])[1] + ' | The Lili Pad staff dashboard';
    if (focus) { window.scrollTo(0, 0); try { view.focus({ preventScroll: true }); } catch (e) {} }
  }
  window.LPAD.render = render; window.LPAD.route = route;

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-w]'))) { wAction(b.getAttribute('data-w')); return; }
    if ((b = t.closest('[data-feat]')) && W) {
      var k = b.getAttribute('data-feat'), i = W.featured.indexOf(k);
      if (i > -1) W.featured.splice(i, 1); else { if (W.featured.length >= 4) { toast('Four is the most the homepage shows. Remove one first.'); return; } W.featured.push(k); }
      b.setAttribute('aria-pressed', i < 0); wDirty = true; featOrder(); wState(); return;
    }
    if ((b = t.closest('[data-pv]'))) {
      wMode = b.getAttribute('data-pv');
      qsa('[data-pv]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-pv') === wMode); });
      qsa('[data-pv-frame]').forEach(function (x) { x.classList.toggle('is-phone', wMode === 'phone'); }); fitFrame(); return;
    }
    if ((b = t.closest('[data-sched-cancel]'))) { cancelSched(b.getAttribute('data-sched-cancel')); toast('Scheduled change cancelled.'); render(); return; }
    if ((b = t.closest('[data-p-edit]'))) { editProduct(b.getAttribute('data-p-edit')); return; }
    if ((b = t.closest('[data-e-save]'))) { saveProduct(b.getAttribute('data-e-save')); return; }
    if ((b = t.closest('[data-e-col]'))) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); return; }
    if ((b = t.closest('[data-e-demo]'))) { toast(b.getAttribute('data-e-demo')); return; }
    if ((b = t.closest('[data-p-flag]'))) { var fk = b.getAttribute('data-p-flag'); PS[fk] = !PS[fk]; b.setAttribute('aria-pressed', PS[fk]); PS.page = 1; prodTable(); return; }
    if ((b = t.closest('[data-p-selall]'))) { qsa('[data-p-sel]').forEach(function (c) { PS.sel[c.getAttribute('data-p-sel')] = 1; }); prodTable(); return; }
    if ((b = t.closest('[data-p-page]'))) { PS.page += +b.getAttribute('data-p-page'); prodTable(); var tb = qs('[data-p-table]'); if (tb) tb.scrollIntoView({ block: 'start' }); return; }
    if ((b = t.closest('[data-bulk]'))) {
      var act = b.getAttribute('data-bulk'), hs = Object.keys(PS.sel);
      if (act === 'clear') { PS.sel = {}; prodTable(); return; }
      hs.forEach(function (h) { if (act === 'feature') setOver(h, { featured: true }); if (act === 'unfeature') setOver(h, { featured: false }); if (act === 'hide') setOver(h, { hidden: true }); if (act === 'show') setOver(h, { hidden: false }); });
      toast(hs.length + ' product' + (hs.length > 1 ? 's' : '') + ' ' + ({ feature: 'featured', unfeature: 'no longer featured', hide: 'hidden from the storefront', show: 'showing on the storefront' })[act] + '.'); PS.sel = {}; prodTable(); return;
    }
    if ((b = t.closest('[data-col-f]'))) { COL_F = b.getAttribute('data-col-f'); vCollections(); return; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-p-sel]')) { var h = t.getAttribute('data-p-sel'); if (t.checked) PS.sel[h] = 1; else delete PS.sel[h]; prodTable(); return; }
    if (t.matches('[data-p-all]')) { qsa('[data-p-sel]').forEach(function (c) { var h2 = c.getAttribute('data-p-sel'); if (t.checked) PS.sel[h2] = 1; else delete PS.sel[h2]; }); prodTable(); return; }
    if (t.matches('[data-bulk-col]') && t.value) {
      var ca = load('lp_col_admin', {}), n = Object.keys(PS.sel).length;
      Object.keys(PS.sel).forEach(function (h3) { var cur = ca[h3] || LP.byH[h3].o.map(function (i) { return LP.OCC[i].key; }); if (cur.indexOf(t.value) < 0) cur.push(t.value); ca[h3] = cur; });
      save('lp_col_admin', ca); toast('Demonstration: ' + n + ' product' + (n > 1 ? 's' : '') + ' added to ' + LPAD.occLabel(t.value) + '. On the live site this updates the collection in Shopify.'); PS.sel = {}; prodTable(); return;
    }
    if (t.matches('[data-col-on]')) { var st = load('lp_colmenu_admin', {}), k = t.getAttribute('data-col-on'); st[k] = Object.assign(st[k] || {}, { on: t.checked }); save('lp_colmenu_admin', st); t.parentNode.querySelector('span').textContent = t.checked ? 'On' : 'Off'; toast('Demonstration: saved in this browser.'); return; }
    if (t.matches('[data-col-d]')) { var st2 = load('lp_colmenu_admin', {}), k2 = t.getAttribute('data-col-d'); st2[k2] = Object.assign(st2[k2] || {}, {}); st2[k2][t.getAttribute('data-k')] = t.value; save('lp_colmenu_admin', st2); return; }
  });
  var LPAD = window.LPAD;

  function init() {
    var links = NAV.map(function (n) { return '<a href="#' + n[0] + '" data-sec="' + n[0] + '">' + n[3] + '<span>' + esc(n[1]) + '</span></a>'; }).join('');
    qs('[data-ad-nav]').innerHTML = links;
    qs('[data-ad-tabbar]').innerHTML = NAV.map(function (n) { return '<a href="#' + n[0] + '" data-sec="' + n[0] + '" aria-label="' + esc(n[1]) + '">' + n[3] + '<span>' + esc(n[2]) + '</span></a>'; }).join('');
    qsa('[data-ic]').forEach(function (el) { el.innerHTML = IC[el.getAttribute('data-ic')] || ''; });
    window.addEventListener('hashchange', function () { render(true); });
    render(false);
  }
  LPAD.init = init;
})();

/* ===================================================================== part 2: promotions, customers, Shopify */
(function () {
  'use strict';
  var LP = window.LP, AD = window.LPAD, A = window.LPADMIN;
  var esc = LP.esc, qs = LP.qs, qsa = LP.qsa, load = LP.load, save = LP.save, IC = LP.IC, money = LP.money, toast = LP.toast, merge = LP.merge;
  var view = AD.view, head = AD.head, subnav = AD.subnav, tagDemo = AD.tagDemo, tagReal = AD.tagReal, tagPrev = AD.tagPrev, tagNeed = AD.tagNeed, field = AD.field, thumb = AD.thumb, fmtDate = AD.fmtDate;

  /* =================================================================== PROMOTIONS */
  var PR_TABS = [['featured', 'Featured products'], ['campaigns', 'Seasonal campaigns'], ['banners', 'Announcement banners'], ['homepage', 'Homepage promotion'], ['siblings', 'Matching siblings'], ['guides', 'Gift guides'], ['preview', 'Preview']];
  var PR_SUB = 'Decide what shoppers see first, and line up each season before it arrives.';
  function tomorrow(days) { var t = new Date(Date.now() + (days || 1) * 24 * 3600 * 1000); t.setHours(8, 0, 0, 0); return AD.localInput(t); }
  function logHtml() {
    var log = load('lp_site_log', []);
    return log.length ? '<h3 class="ad-h3" style="margin-top:18px">Already applied</h3><ul class="ad-list">' + log.slice(0, 5).map(function (x) { return '<li><span class="ad-grow">' + esc(x.label) + '<small>Set for ' + esc(fmtDate(x.at)) + ', applied ' + esc(fmtDate(x.ran)) + '</small></span><span class="ad-status">Applied</span></li>'; }).join('') + '</ul>' : '';
  }
  function vPromotions(sub, q) {
    sub = sub || 'featured';
    var top = head('Promotions & merchandising', PR_SUB) + subnav('promotions', PR_TABS, sub);
    if (sub === 'featured') {
      var feat = Object.keys(AD.over()).filter(function (h) { return AD.over()[h].featured && LP.byH[h]; });
      view.innerHTML = top + '<div class="ad-grid"><section class="ad-card s7"><div class="ad-card-head"><h2 class="ad-h2">Featured products</h2>' + tagPrev('Changes the storefront in this browser') + '</div><p class="ad-muted" style="margin-top:0">Featured products show first in every listing they belong to. Search your real catalog to add one.</p><div data-pr-feat></div></section>' +
        '<section class="ad-card s5"><div class="ad-card-head"><h2 class="ad-h2">Homepage row</h2></div><p class="ad-muted" style="margin-top:0">The products row on the homepage is chosen separately, so a featured product does not crowd out your best sellers.</p><p><a class="btn btn-soft btn-sm" href="#promotions/homepage">Choose homepage products</a></p><p><a class="tlink" href="shop.html" target="_blank" rel="noopener">See the shop page</a></p></section></div>';
      var before = feat.slice();
      AD.picker(qs('[data-pr-feat]'), feat, function (hs) {
        before.forEach(function (h) { if (hs.indexOf(h) < 0) AD.setOver(h, { featured: false }); });
        hs.forEach(function (h) { if (before.indexOf(h) < 0) AD.setOver(h, { featured: true }); });
        before = hs.slice(); toast('Featured products updated.');
      }, { order: false, empty: 'No featured products yet.' });
      return;
    }
    if (sub === 'campaigns') {
      var feats = LP.OCC.map(function (o) { return { key: o.key, label: o.label, n: LP.filter({ o: [o.key] }).length }; }).filter(function (o) { return o.n; });
      view.innerHTML = top + '<div class="ad-grid"><section class="ad-card s7"><div class="ad-card-head"><h2 class="ad-h2">Schedule a seasonal campaign</h2></div>' +
        '<p class="ad-muted" style="margin-top:0">A campaign changes the announcement bar, the homepage banner and the featured collections together on its start date, and puts them back on its end date.</p>' +
        '<div class="ad-row" style="margin-bottom:14px"><span class="ad-muted">Start from</span>' + [['valentines', "Valentine's Day"], ['easter', 'Easter'], ['spring', "Spring '26"], ['christmas', 'Christmas']].map(function (s) { return '<button type="button" class="chip" data-camp-start="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>' +
        '<form data-camp-form autocomplete="off">' + field('Campaign name', 'c-label', '', { max: 50, ph: "For example, Valentine's Day" }) +
        '<div class="form-grid">' + field('Starts', 'c-start', tomorrow(1), { type: 'datetime-local' }) + field('Ends (optional)', 'c-end', '', { type: 'datetime-local' }) + '</div>' +
        field('Announcement bar message', 'c-ann', '', { max: 180, ph: 'Leave empty to keep the current message' }) + field('Announcement link (optional)', 'c-ann-link', '', { ph: 'shop.html?o=valentines' }) +
        field('Homepage headline', 'c-hero', '', { max: 90, ph: 'Leave empty to keep the current headline' }) +
        '<div class="field"><label for="c-photo">Homepage photograph</label><select id="c-photo"><option value="">Keep the current photograph</option>' + AD.PHOTOS.map(function (p) { return '<option value="' + p[0] + '">' + esc(p[1]) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-grid">' + field('Button label', 'c-cta', '', { max: 30, ph: 'Keep current' }) + field('Button link', 'c-link', '', { ph: 'Keep current' }) + '</div>' +
        '<div class="field"><span class="label">Featured collections during the campaign (up to four)</span><div class="chips">' + feats.map(function (o) { return '<button type="button" class="chip" data-camp-feat="' + o.key + '" aria-pressed="false">' + esc(o.label) + ' <small>' + o.n + '</small></button>'; }).join('') + '</div></div>' +
        '<button class="btn btn-primary" type="submit">Schedule campaign</button></form></section>' +
        '<section class="ad-card s5"><div class="ad-card-head"><h2 class="ad-h2">Campaign calendar</h2>' + tagPrev('Live from this dashboard') + '</div><div>' + AD.schedListHtml('No campaigns are scheduled yet.') + '</div>' + logHtml() +
        '<p class="hint" style="margin:14px 0 0">The storefront checks this list each time a page loads and applies anything that is due. On the live site the same schedule would run from Shopify.</p></section></div>';
      return;
    }
    if (sub === 'banners') {
      var base = AD.siteBase();
      view.innerHTML = top + '<div class="ad-grid"><section class="ad-card s7"><div class="ad-card-head"><h2 class="ad-h2">Schedule an announcement banner</h2></div>' +
        '<p class="ad-muted" style="margin-top:0">Showing now: “' + esc(base.announce.on ? base.announce.text : 'the announcement bar is off') + '”</p>' +
        '<form data-banner-form autocomplete="off">' + field('Message', 'b-text', '', { area: 1, attr: ' maxlength="180" required style="min-height:84px"', hint: 'Up to 180 characters.' }) + field('Where it links (optional)', 'b-link', '', { ph: 'visit.html' }) +
        '<div class="form-grid">' + field('Goes up', 'b-start', tomorrow(1), { type: 'datetime-local' }) + field('Comes down (optional)', 'b-end', '', { type: 'datetime-local', hint: 'When it comes down, the message showing today returns.' }) + '</div>' +
        '<button class="btn btn-primary" type="submit">Schedule banner</button> <a class="btn btn-line" href="#website">Change it right now instead</a></form></section>' +
        '<section class="ad-card s5"><div class="ad-card-head"><h2 class="ad-h2">Scheduled</h2></div>' + AD.schedListHtml('No banners are scheduled.') + logHtml() + '</section></div>';
      return;
    }
    if (sub === 'homepage') {
      var b2 = AD.siteBase(), picks = b2.picks.slice();
      view.innerHTML = top + '<div class="ad-grid"><section class="ad-card s7"><div class="ad-card-head"><h2 class="ad-h2">Create a homepage promotion</h2></div>' +
        '<form data-home-form autocomplete="off">' + field('Row title', 'h-title', b2.picksTitle, { max: 40, hint: 'For example, Christmas morning or Gifts under $50.' }) +
        '<div class="field"><span class="label">Products in the row</span><div data-h-picks></div><span class="hint">Leave empty for automatic best sellers.</span></div>' +
        field('Promotional message above the footer', 'h-promo', b2.promo.text, { area: 1, attr: ' maxlength="160" style="min-height:76px"' }) +
        '<div class="form-grid">' + field('Publish on (optional)', 'h-at', '', { type: 'datetime-local', hint: 'Leave empty to publish right away.' }) + '<div></div></div>' +
        '<button class="btn btn-primary" type="submit">Save promotion</button></form></section>' +
        '<section class="ad-card s5"><div class="ad-card-head"><h2 class="ad-h2">Scheduled</h2></div>' + AD.schedListHtml('Nothing is scheduled.') + '<p style="margin:14px 0 0"><a class="tlink" href="index.html" target="_blank" rel="noopener">See the homepage</a></p></section></div>';
      AD.picker(qs('[data-h-picks]'), picks, function () {}, { max: 12, empty: 'Automatic: best sellers in stock.' });
      qs('[data-home-form]')._picks = picks;
      return;
    }
    if (sub === 'siblings') return vSiblings(top);
    if (sub === 'guides') return vGuides(top);
    if (sub === 'preview') {
      var s = AD.sched(), hasDraft = !!LP.site.draft(), cur = q.id && s.some(function (x) { return x.id === q.id; }) ? 'sched:' + q.id : (hasDraft ? 'draft' : (s[0] ? 'sched:' + s[0].id : ''));
      var src = cur ? 'index.html?preview=' + encodeURIComponent(cur) : 'index.html';
      view.innerHTML = top + '<section class="ad-card s12" style="margin-bottom:16px"><div class="ad-card-head"><h2 class="ad-h2">Preview the storefront before it changes</h2></div>' +
        (s.length || hasDraft ? '<div class="field" style="max-width:520px;margin:0"><label for="pv-pick">Show me</label><select id="pv-pick" data-pv-pick><option value="">The storefront as it is today</option>' + (hasDraft ? '<option value="draft"' + (cur === 'draft' ? ' selected' : '') + '>My unpublished draft</option>' : '') + s.map(function (x) { return '<option value="sched:' + esc(x.id) + '"' + (cur === 'sched:' + x.id ? ' selected' : '') + '>' + esc(fmtDate(x.at) + ': ' + x.label) + '</option>'; }).join('') + '</select></div>'
          : '<p class="ad-empty">Nothing is waiting to go live. Schedule a campaign or save a draft in the website editor, then come back to walk through it here.</p>') + '</section>' +
        '<div class="ad-preview" style="position:static">' + AD.previewFrame(src, 'desk') + '</div>';
      AD.fitFrame();
      return;
    }
    AD.go('promotions/featured');
  }
  var FAM_F = 'both';
  function famMap() { var m = {}; LP.P.forEach(function (p) { if (p.f) (m[p.f] = m[p.f] || []).push(p); }); return m; }
  function vSiblings(top) {
    var m = famMap(), st = load('lp_fam_admin', {});
    var fams = LP.M.fams.map(function (f, i) { var id = i + 1, items = m[id] || [], g = {}; items.forEach(function (p) { g[p.g] = 1; }); return { id: id, name: (st[id] && st[id].name) || f[0], brand: f[1], items: items, both: !!(g.g && g.b), status: (st[id] && st[id].status) || '' }; });
    var n = { all: fams.length, both: fams.filter(function (f) { return f.both; }).length, confirmed: fams.filter(function (f) { return f.status === 'confirmed'; }).length, hidden: fams.filter(function (f) { return f.status === 'hidden'; }).length };
    var show = fams.filter(function (f) { return FAM_F === 'all' ? true : FAM_F === 'both' ? f.both : f.status === FAM_F; });
    view.innerHTML = top + '<section class="ad-card s12" style="margin-bottom:18px"><div class="ad-card-head"><h2 class="ad-h2">Matching sibling collections</h2>' + tagReal('Grouped from your catalog') + '</div>' +
      '<p class="ad-muted" style="margin:0 0 12px">We found <b style="color:var(--ink)">' + n.all + ' print families</b> by matching the brand and the print name on your products. Confirm the ones that are right, rename them, or hide any that should not show on the matching siblings page. ' + tagDemo('Confirm, rename and hide are a demonstration') + '</p>' +
      '<div class="chips">' + [['both', 'Girl and boy cuts (' + n.both + ')'], ['all', 'All (' + n.all + ')'], ['confirmed', 'Confirmed (' + n.confirmed + ')'], ['hidden', 'Hidden (' + n.hidden + ')']].map(function (f) { return '<button type="button" class="chip" data-fam-f="' + f[0] + '" aria-pressed="' + (FAM_F === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div></section>' +
      (show.length ? '<div class="ad-fam">' + show.map(function (f) {
        return '<article class="ad-fam-card' + (f.status === 'hidden' ? ' is-hidden' : '') + '"><label class="sr" for="fam-' + f.id + '">Set name</label><input type="text" id="fam-' + f.id + '" value="' + esc(f.name) + '" maxlength="40" data-fam-name="' + f.id + '">' +
          '<p class="ad-muted" style="margin:8px 0 0">' + esc(f.brand) + ' · ' + f.items.length + ' pieces' + (f.both ? ' · girl and boy cuts' : '') + ' · ' + f.items.filter(LP.inStock).length + ' in stock</p>' +
          '<div class="ad-fam-imgs">' + f.items.map(function (p) { return '<img src="' + esc(LP.img(p, 130)) + '" alt="' + esc(p.t) + '" title="' + esc(p.t) + '" loading="lazy">'; }).join('') + '</div>' +
          '<div class="ad-row"><button type="button" class="chip" data-fam-set="' + f.id + '" data-v="confirmed" aria-pressed="' + (f.status === 'confirmed') + '">' + (f.status === 'confirmed' ? 'Confirmed' : 'Confirm set') + '</button><button type="button" class="chip" data-fam-set="' + f.id + '" data-v="hidden" aria-pressed="' + (f.status === 'hidden') + '">' + (f.status === 'hidden' ? 'Hidden' : 'Hide') + '</button><a class="tlink" href="siblings.html#set-' + f.id + '" target="_blank" rel="noopener">See it on the storefront</a></div></article>';
      }).join('') + '</div>' : '<p class="ad-empty">No sets in this view yet.</p>');
  }
  function guides() {
    var g = load('lp_guides_admin', null);
    if (!g) {
      var pic = function (a) { return a.filter(function (p) { return p.i; }).slice(0, 6).map(function (p) { return p.h; }); };
      g = [
        { id: 'g1', name: 'Baby shower gifts under $50', starter: true, items: pic(LP.sortList(LP.filter({ c: ['layette'], age: ['nb'], pmax: 50, stock: 1 }), 'new')) },
        { id: 'g2', name: 'Christmas morning pajamas', starter: true, items: pic(LP.sortList(LP.filter({ o: ['christmas'], c: ['pajamas'], stock: 1 }), 'new')) }
      ];
      save('lp_guides_admin', g);
    }
    return g;
  }
  function vGuides(top) {
    var g = guides();
    view.innerHTML = top + '<section class="ad-card s12" style="margin-bottom:18px"><div class="ad-card-head"><h2 class="ad-h2">Gift guides</h2>' + tagDemo('Demonstration') + '</div>' +
      '<p class="ad-muted" style="margin:0 0 12px">A gift guide is a short list you choose by hand, for the gift finder, an email or a sign by the register. Products and stock are real; the guides are saved in this browser only.</p>' +
      '<form class="ad-row" data-guide-new autocomplete="off"><label class="sr" for="g-new">New guide name</label><input class="input" id="g-new" type="text" maxlength="50" placeholder="Name a new guide, for example Big brother gifts" style="flex:1;min-width:200px"><button class="btn btn-primary" type="submit">Create guide</button></form></section>' +
      '<div class="ad-fam">' + g.map(function (x) {
        return '<article class="ad-fam-card" data-guide="' + esc(x.id) + '"><div class="ad-row" style="margin-bottom:8px"><label class="sr" for="gn-' + esc(x.id) + '">Guide name</label><input type="text" id="gn-' + esc(x.id) + '" value="' + esc(x.name) + '" maxlength="50" data-guide-name="' + esc(x.id) + '" style="flex:1;min-width:0">' + (x.starter ? '<span class="tag tag-demo">Starter list</span>' : '') + '</div><div data-guide-pick="' + esc(x.id) + '"></div><p style="margin:10px 0 0"><button type="button" class="linkbtn" data-guide-del="' + esc(x.id) + '">Delete this guide</button></p></article>';
      }).join('') + '</div>';
    g.forEach(function (x) { AD.picker(qs('[data-guide-pick="' + x.id + '"]'), x.items, function () { save('lp_guides_admin', g); }, { max: 12, empty: 'Add products to this guide.' }); });
    view._guides = g;
  }

  /* =================================================================== CUSTOMERS */
  var CU_TABS = [['inquiries', 'Inquiries'], ['wishlists', 'Wishlists'], ['registries', 'Registries'], ['restock', 'Back in stock'], ['orders', 'Orders'], ['templates', 'Message templates'], ['marketing', 'Newsletter & marketing']];
  var TPL_DEFAULT = [
    ['pickup', 'Order ready for pickup', 'Hi {first_name},\n\nYour order {order_number} is ready for pickup at The Lili Pad, 3138 Heights Village, Birmingham, AL 35243.\n\nWe are open Monday to Friday 9:30 AM to 5 PM and Saturday 10 AM to 5 PM. We are closed on Sunday.\n\nQuestions? Call us at 205.298.1811.\n\nKatherine and Susan'],
    ['restock', 'Back in stock', 'Hi {first_name},\n\nGood news. {product_name} is back in stock in size {size}.\n\n{product_link}\n\nYou asked us to let you know, so we wanted you to hear first.\n\nThe Lili Pad'],
    ['registry', 'Registry gift purchased', 'Hi {first_name},\n\nA gift was just purchased from your registry, {registry_name}: {product_name} in size {size}.\n\nYou can see what is left on your list here: {registry_link}\n\nThe Lili Pad'],
    ['shipping', 'Shipping update', 'Hi {first_name},\n\nYour order {order_number} is on its way by UPS. Track it here: {tracking_link}\n\nIf something does not fit, unworn items with tags can be returned within 10 days for a refund, or within 30 days for an exchange or store credit. Sale items follow our sale return policy.\n\nThe Lili Pad\n205.298.1811']
  ];
  function tpls() { var s = load('lp_tpl_admin', {}); return TPL_DEFAULT.map(function (t) { return { key: t[0], name: t[1], text: s[t[0]] || t[2], edited: !!s[t[0]] }; }); }
  function vCustomers(sub) {
    sub = sub || 'inquiries';
    var top = head('Customer experience', 'Questions, wish lists, registries and restock requests in one place.') + subnav('customers', CU_TABS, sub);
    if (sub === 'inquiries') {
      var mine = load('lp_inq_v1', []);
      view.innerHTML = top + '<div class="ad-grid"><section class="ad-card s8"><div class="ad-card-head"><h2 class="ad-h2">Inbox</h2></div>' +
        (mine.length ? mine.map(function (m, i) { return '<div class="ad-msg"><div class="ad-row"><b>' + esc(m.name || 'A shopper') + '</b>' + tagPrev('Sent from this preview') + '<span class="ad-muted" style="margin-left:auto">' + esc(fmtDate(m.at)) + '</span></div><p><b>' + esc(m.topic || 'Question') + '.</b> ' + esc(m.msg || '') + '</p><p><button type="button" class="btn btn-line btn-sm" data-reply="p' + i + '">Reply</button></p></div>'; }).join('') : '<p class="ad-empty" style="margin-bottom:10px">Send a message from the storefront contact page and it appears here.</p>') +
        AD.SAMPLE.inq.map(function (m, i) { return '<div class="ad-msg"><div class="ad-row"><b>' + esc(m.name) + '</b>' + tagDemo() + '<span class="ad-muted" style="margin-left:auto">' + m.at + '</span></div><p><b>' + esc(m.topic) + '.</b> ' + esc(m.msg) + '</p><p><button type="button" class="btn btn-line btn-sm" data-reply="s' + i + '">Reply</button></p></div>'; }).join('') + '</section>' +
        '<section class="ad-card s4"><div class="ad-card-head"><h2 class="ad-h2">How this works</h2></div><p class="ad-muted" style="margin-top:0">The contact form on the storefront lands here and in your email. Replies go out from the shop\'s own address. In this demonstration no email is stored or sent.</p><p><a class="tlink" href="contact.html" target="_blank" rel="noopener">Open the contact page</a></p><p><a class="tlink" href="#customers/templates">Edit reply templates</a></p></section></div>';
      return;
    }
    if (sub === 'wishlists') {
      var w = LP.wish.list().map(function (h) { return LP.byH[h]; });
      view.innerHTML = top + '<div class="ad-grid"><section class="ad-card s6"><div class="ad-card-head"><h2 class="ad-h2">Most-saved styles by category</h2>' + tagDemo() + '</div>' + AD.hbarChart(AD.SAMPLE.wishCats, { x: 'Saves this month (sample)', label: 'Sample chart of wishlist saves by category' }) + '</section>' +
        '<section class="ad-card s6"><div class="ad-card-head"><h2 class="ad-h2">Most-saved sizes</h2>' + tagDemo() + '</div>' + AD.hbarChart(AD.SAMPLE.wishSizes, { x: 'Saves this month (sample)', label: 'Sample chart of wishlist saves by size', color: '#A5BDDB' }) + '</section>' +
        '<section class="ad-card s7"><div class="ad-card-head"><h2 class="ad-h2">Saved in this preview</h2>' + tagPrev() + '</div>' + (w.length ? '<ul class="ad-list">' + w.map(function (p) { return '<li>' + thumb(p) + '<span class="ad-grow"><span class="ad-truncate">' + esc(p.t) + '</span><small>' + esc(p.brand) + ' · ' + AD.availCount(p) + ' of ' + p.s.length + ' sizes in stock</small></span><b>' + money(p.p) + '</b></li>'; }).join('') + '</ul>' : '<p class="ad-empty">Tap a heart on the storefront and the product shows up here.</p>') + '</section>' +
        '<section class="ad-card s5"><div class="ad-card-head"><h2 class="ad-h2">What staff can see</h2></div><p class="ad-muted" style="margin-top:0">Totals only: which styles and sizes are saved most often, so you know what to reorder and what to feature. No shopper\'s own wishlist is shown here.</p></section></div>';
      return;
    }
    if (sub === 'registries') {
      var r = (load('lp_reg_v1', {}) || {}).mine, got = load('lp_reg_got', {});
      var gotN = r ? Object.keys(got[r.id] || {}).reduce(function (n, k) { return n + (got[r.id][k] || 0); }, 0) : 0;
      view.innerHTML = top + '<div class="ad-grid"><section class="ad-card s12"><div class="ad-card-head"><h2 class="ad-h2">Created in this preview</h2>' + tagPrev() + '</div>' +
        (r ? '<ul class="ad-list"><li><span class="ad-grow"><b>' + esc(r.title || 'Baby registry') + '</b><small>' + esc(r.parents || '') + (r.due ? ' · Due ' + esc(r.due) : '') + '</small></span><span>' + (r.items || []).length + ' items · ' + gotN + ' purchased</span><a class="btn btn-line btn-sm" href="registry.html" target="_blank" rel="noopener">Open</a></li></ul>' +
          '<ul class="ad-list" style="margin-top:8px">' + (r.items || []).slice(0, 8).map(function (it) { var p = LP.byH[it.h]; if (!p) return ''; var s = p.s.filter(function (x) { return x.l === it.size; })[0]; return '<li>' + thumb(p) + '<span class="ad-grow"><span class="ad-truncate">' + esc(p.t) + '</span><small>' + (s ? 'Size ' + esc(LP.disp(s)) + ' · ' + (s.a ? 'in stock' : 'sold out') : esc(it.size || '')) + '</small></span><span>Wants ' + (it.qty || 1) + '</span></li>'; }).join('') + '</ul>'
          : '<p class="ad-empty">No registry has been started in this browser. <a href="registry.html" target="_blank" rel="noopener">Start one on the storefront</a> and it appears here.</p>') + '</section>' +
        '<section class="ad-card s12"><div class="ad-card-head"><h2 class="ad-h2">All registries</h2>' + tagDemo() + '</div><div class="ad-tablewrap ad-plain"><table class="ad-table"><thead><tr><th>Registry</th><th>Due</th><th>Items</th><th>Purchased</th><th></th></tr></thead><tbody>' +
        AD.SAMPLE.regs.map(function (x) { return '<tr><td class="ad-name"><b>' + esc(x[0]) + '</b></td><td class="ad-c-rest" data-l="Due">' + x[1] + '</td><td class="ad-c-rest" data-l="Items">' + x[2] + '</td><td class="ad-c-rest" data-l="Purchased">' + x[3] + ' of ' + x[2] + '</td><td class="ad-c-rest"><button type="button" class="btn btn-line btn-sm" data-e-demo="Demonstration: registries open from the customer\'s Shopify account once connected.">Open</button></td></tr>'; }).join('') + '</tbody></table></div>' +
        '<p class="hint" style="margin:12px 0 0">A registry holds a title, the parents\' names and the items they chose. It never asks for a child\'s name or birthday.</p></section></div>';
      return;
    }
    if (sub === 'restock') {
      var b = LP.bis.list(), grp = {};
      b.forEach(function (x) { var k = x.h + '|' + x.s; (grp[k] = grp[k] || { h: x.h, s: x.s, n: 0, at: x.at }).n++; });
      var real = Object.keys(grp).map(function (k) { return grp[k]; }).filter(function (x) { return LP.byH[x.h]; });
      var sm = LP.P.filter(function (p) { return p.i && LP.inStock(p) && p.s.some(function (s) { return !s.a; }) && p.bs; }).slice(0, 4), cnt = [7, 5, 4, 2];
      function row(p, sz, n, tag) { var s = p.s.filter(function (x) { return x.l === sz; })[0]; return '<li>' + thumb(p) + '<span class="ad-grow"><span class="ad-truncate">' + esc(p.t) + '</span><small>' + esc(p.brand) + ' · size ' + esc(s ? LP.disp(s) : sz) + ' · ' + (s && s.a ? 'back in stock now' : 'still sold out') + '</small></span>' + tag + '<span>' + n + ' waiting</span><button type="button" class="btn btn-line btn-sm" data-e-demo="Demonstration: no message was sent. On the live site this emails everyone waiting, using your back in stock template.">Notify</button></li>'; }
      view.innerHTML = top + '<div class="ad-grid"><section class="ad-card s12"><div class="ad-card-head"><h2 class="ad-h2">Requested in this preview</h2>' + tagPrev() + '</div>' +
        (real.length ? '<ul class="ad-list">' + real.map(function (x) { return row(LP.byH[x.h], x.s, x.n, ''); }).join('') + '</ul>' : '<p class="ad-empty">Open a product with a sold-out size on the storefront, choose Notify me, and the request lands here.</p>') + '</section>' +
        '<section class="ad-card s12"><div class="ad-card-head"><h2 class="ad-h2">Most requested</h2>' + tagDemo('Sample counts on real sold-out sizes') + '</div><ul class="ad-list">' + sm.map(function (p, i) { var s = p.s.filter(function (x) { return !x.a; })[0]; return row(p, s.l, cnt[i], ''); }).join('') + '</ul>' +
        '<p class="hint" style="margin:12px 0 0">Requests are grouped by product and size so you can see what to reorder. Shoppers are emailed only when that exact size returns.</p></section></div>';
      return;
    }
    if (sub === 'orders') {
      var d = load('lp_orders_demo', []);
      var links = [['orders', 'Orders', 'Pack, ship and refund'], ['draft_orders', 'Draft orders', 'Phone orders and holds'], ['customers', 'Customers', 'Accounts and order history'], ['products/inventory', 'Inventory', 'Counts by size'], ['discounts', 'Discounts', 'Codes and automatic sales'], ['gift_cards', 'Gift cards', 'Balances and issued cards']];
      view.innerHTML = top + '<section class="ad-card s12" style="margin-bottom:18px"><div class="ad-card-head"><h2 class="ad-h2">Order management in Shopify</h2></div><p class="ad-muted" style="margin-top:0">Orders, payments and refunds stay in Shopify. These open the right screen in your Shopify admin in a new tab.</p><div class="ad-links">' +
        links.map(function (l) { return '<a href="' + AD.SHOP_ADMIN + '/' + l[0] + '" target="_blank" rel="noopener">' + l[1] + '<small>' + l[2] + '</small></a>'; }).join('') + '</div></section>' +
        '<section class="ad-card s12"><div class="ad-card-head"><h2 class="ad-h2">Demonstration orders from this preview</h2>' + tagPrev() + '</div>' +
        (d.length ? '<ul class="ad-list">' + d.map(function (o) { return '<li><span class="ad-grow"><b>' + esc(o.id) + '</b><small>' + esc(fmtDate(o.at)) + ' · ' + (o.ful === 'pickup' ? 'Store pickup' : 'Ship, $12 flat rate UPS') + ' · ' + o.items.map(function (x) { var p = LP.byH[x.h]; return esc((p ? p.t : x.h) + (x.s ? ' (' + x.s + ')' : '') + ' x' + x.q); }).join(', ') + '</small></span><b>' + money(o.total) + '</b></li>'; }).join('') + '</ul>' : '<p class="ad-empty">Finish the demonstration checkout on the storefront and the order shows here. No payment is taken and nothing reaches Shopify.</p>') + '</section>';
      return;
    }
    if (sub === 'templates') {
      view.innerHTML = top + '<p class="ad-muted" style="margin-top:-6px">Write these once in your own voice. Words in curly brackets fill in by themselves. ' + tagPrev('Saved in this browser') + '</p><div class="ad-fam ad-tpl">' +
        tpls().map(function (t) { return '<article class="ad-fam-card"><div class="field" style="margin:0"><label for="tpl-' + t.key + '">' + esc(t.name) + '</label><textarea id="tpl-' + t.key + '" data-tpl="' + t.key + '">' + esc(t.text) + '</textarea></div><div class="ad-row" style="margin-top:10px"><button type="button" class="btn btn-primary btn-sm" data-tpl-save="' + t.key + '">Save template</button><button type="button" class="linkbtn" data-tpl-reset="' + t.key + '">Use the original</button></div></article>'; }).join('') + '</div>';
      return;
    }
    if (sub === 'marketing') {
      var promo = AD.siteBase().promo.text;
      view.innerHTML = top + '<div class="ad-grid"><section class="ad-card s7"><div class="ad-card-head"><h2 class="ad-h2">Connections</h2></div>' +
        '<ul class="ad-list"><li><span class="ad-grow"><b>Email newsletter</b><small>The sign-up form in the storefront footer</small></span><span class="ad-status is-off">Not connected in this demonstration</span></li>' +
        '<li><span class="ad-grow"><b>Text updates</b><small>Your current site offers sign-up for text updates</small></span><span class="ad-status is-off">Not connected in this demonstration</span></li>' +
        '<li><span class="ad-grow"><b>Back-in-stock emails</b><small>Sent when a requested size returns</small></span><span class="ad-status is-off">Not connected in this demonstration</span></li></ul>' +
        '<p class="hint" style="margin:12px 0 0">These connect to whichever email and text service the shop already uses through its official Shopify app. Subscribers stay in that service and in Shopify, not in this dashboard.</p></section>' +
        '<section class="ad-card s5"><div class="ad-card-head"><h2 class="ad-h2">Sign-up offer</h2></div><p style="margin-top:0">“' + esc(promo) + '”</p><p class="ad-muted">Your current site offers 15% off a first order with code Hello. The code itself is a Shopify discount and is managed there.</p><p><a class="btn btn-soft btn-sm" href="#website">Edit the wording</a> <a class="tlink" href="' + AD.SHOP_ADMIN + '/discounts" target="_blank" rel="noopener">Discounts in Shopify</a></p></section></div>';
      return;
    }
    AD.go('customers/inquiries');
  }
  function replySheet(key) {
    var m = key[0] === 'p' ? load('lp_inq_v1', [])[+key.slice(1)] : AD.SAMPLE.inq[+key.slice(1)]; if (!m) return;
    qs('[data-ad-sheet-body]').innerHTML = '<h2>Reply to ' + esc(m.name || 'this shopper') + '</h2><div class="ad-msg"><b>' + esc(m.topic || 'Question') + '.</b> ' + esc(m.msg || '') + '</div>' +
      '<div class="field"><label for="rp-tpl">Start from a template</label><select id="rp-tpl" data-rp-tpl><option value="">Write from scratch</option>' + tpls().map(function (t) { return '<option value="' + t.key + '">' + esc(t.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="rp-text">Your reply</label><textarea id="rp-text" style="min-height:170px"></textarea></div>' +
      '<div class="ad-row"><button type="button" class="btn btn-primary" data-rp-send>Send reply</button><button type="button" class="btn btn-line" data-close>Cancel</button></div><p class="demo-note">Demonstration. No message is sent.</p>';
    LP.open('ad-sheet');
  }

  /* =================================================================== SHOPIFY */
  function vShopify() {
    var rows = [
      ['Products, photos, brands and tags', 'Reads', 'Public feed', 'Loaded from your public product feed on December 14, 2026 (' + A.products.toLocaleString() + ' products).'],
      ['Sizes and whether each is in stock', 'Reads', 'Public feed', A.variants_available.toLocaleString() + ' of ' + A.variants.toLocaleString() + ' sizes were in stock in the feed.'],
      ['Prices and sale prices', 'Reads', 'Public feed', 'Price and compare-at price exactly as Shopify publishes them.'],
      ['Inventory counts', 'Reads', 'Needs Shopify access', 'The public feed only says in stock or sold out. Counts appear once connected.'],
      ['Orders, payments and refunds', 'Reads', 'Sample', 'Shown as sample data here. Checkout and payment always stay on Shopify.'],
      ['Customers and their accounts', 'Reads', 'Needs Shopify access', 'Sign-in, addresses and order history come from Shopify customer accounts.'],
      ['Discounts and gift cards', 'Reads', 'Needs Shopify access', 'Codes such as Hello are created and honored by Shopify.'],
      ['Product name, description, tags, featured flag', 'Writes', 'Needs Shopify access', 'Saved to the product in Shopify through the Admin API. Tried here in this browser only.'],
      ['Collection membership', 'Writes', 'Needs Shopify access', 'Adds or removes products from Shopify collections.'],
      ['Homepage content, announcement, hours', 'Writes', 'Needs Shopify access', 'Saved as theme content or metaobjects in Shopify, with scheduled publishing. Tried here in this browser only.'],
      ['Child size profiles, wish lists, registries', 'Writes', 'Needs Shopify access', 'Saved to the parent\'s own Shopify customer account as metafields.']
    ];
    function st(s) { return s === 'Public feed' ? tagReal('Public feed') : s === 'Sample' ? tagDemo('Sample') : tagNeed(); }
    view.innerHTML = head('Shopify connection', 'Shopify stays the single source of truth. This dashboard is a simpler front door to the tasks you do most.') +
      '<div class="ad-grid"><section class="ad-card s4"><p class="ad-stat">Not connected</p><p class="ad-stat-label">This is a demonstration running on your public catalog. Nothing here can change your live store.</p></section>' +
      '<section class="ad-card s4"><h2 class="ad-h2" style="margin-bottom:8px">One inventory</h2><p class="ad-muted" style="margin:0">Products, sizes, prices, inventory, discounts, customers and orders live in Shopify. This dashboard never keeps a second copy of stock.</p></section>' +
      '<section class="ad-card s4"><h2 class="ad-h2" style="margin-bottom:8px">Kept safe</h2><p class="ad-muted" style="margin:0">Store credentials stay on the server, never in the browser. Every change needs a signed-in staff member with permission to make it.</p></section>' +
      '<section class="ad-card s12"><div class="ad-card-head"><h2 class="ad-h2">What reads from and writes to Shopify</h2></div><div class="ad-tablewrap ad-plain" style="border:0"><table class="ad-table"><thead><tr><th>Information</th><th>Direction</th><th>In this demonstration</th><th>Notes</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td class="ad-name"><b>' + esc(r[0]) + '</b></td><td class="ad-c-rest" data-l="Direction">' + r[1] + '</td><td class="ad-c-rest">' + st(r[2]) + '</td><td class="ad-c-rest ad-muted">' + esc(r[3]) + '</td></tr>'; }).join('') + '</tbody></table></div></section>' +
      '<section class="ad-card s12"><div class="ad-card-head"><h2 class="ad-h2">Before launch</h2></div><ul class="ad-list"><li><span class="ad-grow">Staff sign-in for this dashboard</span>' + tagNeed() + '</li><li><span class="ad-grow">Read access to products, inventory, orders and customers</span>' + tagNeed() + '</li><li><span class="ad-grow">Write access to products, collections and storefront content</span>' + tagNeed() + '</li><li><span class="ad-grow">Local pickup turned on for the Cahaba Heights location</span>' + tagNeed('To confirm in Shopify') + '</li></ul>' +
      '<p style="margin:14px 0 0"><a class="btn btn-line btn-sm" href="' + AD.SHOP_ADMIN + '" target="_blank" rel="noopener">Open Shopify admin</a></p></section></div>';
  }

  AD.views.promotions = vPromotions; AD.views.customers = vCustomers; AD.views.shopify = vShopify;

  /* ---------- events for part 2 ---------- */
  var campFeat = [];
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-camp-feat]'))) { var k = b.getAttribute('data-camp-feat'), i = campFeat.indexOf(k); if (i > -1) campFeat.splice(i, 1); else { if (campFeat.length >= 4) { toast('Four is the most the homepage shows.'); return; } campFeat.push(k); } b.setAttribute('aria-pressed', i < 0); return; }
    if ((b = t.closest('[data-camp-start]'))) {
      var key = b.getAttribute('data-camp-start'), lab = AD.occLabel(key);
      qs('#c-label').value = lab; qs('#c-ann').value = lab + ' styles are in the shop and online.'; qs('#c-ann-link').value = 'shop.html?o=' + key; qs('#c-cta').value = 'Shop ' + lab; qs('#c-link').value = 'shop.html?o=' + key;
      campFeat = [key]; qsa('[data-camp-feat]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-camp-feat') === key); });
      toast('Filled in a starting point for ' + lab + '. Edit anything before you schedule.'); return;
    }
    if ((b = t.closest('[data-fam-f]'))) { FAM_F = b.getAttribute('data-fam-f'); AD.render(); return; }
    if ((b = t.closest('[data-fam-set]'))) { var st = load('lp_fam_admin', {}), id = b.getAttribute('data-fam-set'), v = b.getAttribute('data-v'); st[id] = Object.assign(st[id] || {}, { status: (st[id] && st[id].status) === v ? '' : v }); save('lp_fam_admin', st); AD.render(); toast('Demonstration: saved in this browser.'); return; }
    if ((b = t.closest('[data-guide-del]'))) { save('lp_guides_admin', guides().filter(function (g) { return g.id !== b.getAttribute('data-guide-del'); })); AD.render(); toast('Guide deleted.'); return; }
    if ((b = t.closest('[data-reply]'))) { replySheet(b.getAttribute('data-reply')); return; }
    if ((b = t.closest('[data-rp-send]'))) { if (!qs('#rp-text').value.trim()) { toast('Write a reply first.'); return; } LP.close(); toast('Demonstration: no message was sent.'); return; }
    if ((b = t.closest('[data-tpl-save]'))) { var s = load('lp_tpl_admin', {}), kk = b.getAttribute('data-tpl-save'); s[kk] = qs('[data-tpl="' + kk + '"]').value; save('lp_tpl_admin', s); toast('Template saved.'); return; }
    if ((b = t.closest('[data-tpl-reset]'))) { var s2 = load('lp_tpl_admin', {}); delete s2[b.getAttribute('data-tpl-reset')]; save('lp_tpl_admin', s2); AD.render(); toast('Back to the original wording.'); return; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-fam-name]')) { var st = load('lp_fam_admin', {}), id = t.getAttribute('data-fam-name'); st[id] = Object.assign(st[id] || {}, { name: t.value.trim() }); save('lp_fam_admin', st); toast('Demonstration: set renamed in this browser.'); return; }
    if (t.matches('[data-guide-name]')) { var g = view._guides || guides(); g.forEach(function (x) { if (x.id === t.getAttribute('data-guide-name')) { x.name = t.value.trim() || x.name; delete x.starter; } }); save('lp_guides_admin', g); toast('Guide renamed.'); return; }
    if (t.matches('[data-pv-pick]')) { AD.setFrame(t.value ? 'index.html?preview=' + encodeURIComponent(t.value) : 'index.html'); return; }
    if (t.matches('[data-rp-tpl]')) { var tp = tpls().filter(function (x) { return x.key === t.value; })[0]; if (tp) qs('#rp-text').value = tp.text; return; }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target, v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    if (f.matches('[data-camp-form]')) {
      e.preventDefault();
      var label = v('c-label') || 'Seasonal campaign', start = v('c-start'), end = v('c-end'), data = {}, base = AD.siteBase();
      if (!start || isNaN(new Date(start))) { toast('Pick a start date and time.'); return; }
      if (end && new Date(end) <= new Date(start)) { toast('The end needs to be after the start.'); return; }
      if (v('c-ann')) data.announce = { on: true, text: v('c-ann'), link: v('c-ann-link') };
      var hero = {}; if (v('c-hero')) hero.headline = v('c-hero'); if (v('c-photo')) hero.photo = v('c-photo'); if (v('c-cta')) hero.cta = v('c-cta'); if (v('c-link')) hero.ctaLink = v('c-link');
      if (Object.keys(hero).length) data.hero = hero;
      if (campFeat.length) data.featured = campFeat.slice();
      if (!Object.keys(data).length) { toast('Add a message, a headline or a featured collection first.'); return; }
      var camp = AD.uid('c');
      AD.addSched(start, label + ' starts', data, { camp: camp });
      if (end) { var back = {}; if (data.announce) back.announce = base.announce; if (data.hero) { back.hero = {}; Object.keys(data.hero).forEach(function (k) { back.hero[k] = base.hero[k]; }); } if (data.featured) back.featured = base.featured.slice(); AD.addSched(end, label + ' ends', back, { camp: camp }); }
      campFeat = []; toast(label + ' is scheduled for ' + fmtDate(start) + '.'); AD.render(); return;
    }
    if (f.matches('[data-banner-form]')) {
      e.preventDefault();
      var bs = v('b-start'), be = v('b-end'), txt = v('b-text'), b0 = AD.siteBase();
      if (!txt) { toast('Write the message first.'); return; }
      if (!bs || isNaN(new Date(bs))) { toast('Pick when it goes up.'); return; }
      if (be && new Date(be) <= new Date(bs)) { toast('It needs to come down after it goes up.'); return; }
      AD.addSched(bs, 'Banner goes up', { announce: { on: true, text: txt, link: v('b-link') } });
      if (be) AD.addSched(be, 'Banner comes down', { announce: b0.announce });
      toast('Banner scheduled for ' + fmtDate(bs) + '.'); AD.render(); return;
    }
    if (f.matches('[data-home-form]')) {
      e.preventDefault();
      var b1 = AD.siteBase(), next = merge(b1, { picksTitle: v('h-title') || 'Best sellers', picks: (f._picks || []).slice(), promo: { text: v('h-promo') } }), at = v('h-at');
      var d = AD.diff(b1, next);
      if (!Object.keys(d).length) { toast('Nothing has changed yet.'); return; }
      if (at) { if (isNaN(new Date(at))) { toast('Pick a valid date.'); return; } AD.addSched(at, 'Homepage promotion: ' + next.picksTitle, d); toast('Scheduled for ' + fmtDate(at) + '.'); }
      else { var live = AD.diff(LP.site.defaults, next); if (Object.keys(live).length) save('lp_site_live', live); else localStorage.removeItem('lp_site_live'); toast('Published to the homepage.'); }
      AD.render(); return;
    }
    if (f.matches('[data-guide-new]')) {
      e.preventDefault(); var n = v('g-new'); if (!n) { toast('Give the guide a name.'); return; }
      var g = guides(); g.unshift({ id: AD.uid('g'), name: n, items: [] }); save('lp_guides_admin', g); AD.render(); toast('Guide created. Search to add products.'); return;
    }
  });

  AD.init();
})();
