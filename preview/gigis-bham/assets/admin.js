/* GiGi's Bham concept — management dashboard (demonstration).
   Reads and writes through core.js (window.GG), so every change made here is what the
   storefront reads back from the same browser storage. No Shopify calls are made:
   products come from the public-feed snapshot, sales/analytics from admin-seed.js. */
(function () {
  'use strict';
  var GG = window.GG, SEED = window.GG_ADMIN_SEED, LP = (window.LP_DATA || { products: [] });
  if (!GG || !SEED) { document.body.insertAdjacentHTML('beforeend', '<p style="padding:24px">The dashboard could not load its data files.</p>'); return; }
  var esc = GG.esc, money = GG.money, clone = GG.clone, uid = GG.uid;
  var XK = { store: 'ggb_admin_store_v1', seeded: 'ggb_admin_seeded_v1', tpl: 'ggb_templates_v1', stafflist: 'ggb_staff_list_v1', lsite: 'ggb_lili_site_v1', lmkt: 'ggb_lili_mkt_v1' };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- state ---------- */
  var S = {
    staff: GG.read(GG.K.staff, null),            // { role, person }
    store: GG.read(XK.store, 'gigis'),           // gigis | lili | both
    route: [], view: 'overview'
  };
  var PERMS = {
    owner: { sales: 1, publish: 1, bulk: 1, staff: 1, marketing: 1, reset: 1 },
    manager: { sales: 1, publish: 1, bulk: 1, staff: 0, marketing: 1, reset: 0 },
    associate: { sales: 0, publish: 0, bulk: 0, staff: 0, marketing: 0, reset: 0 }
  };
  function can(p) { return !!(S.staff && PERMS[S.staff.role] && PERMS[S.staff.role][p]); }
  function who() { return S.staff ? S.staff.person : 'Staff'; }
  var V = {};            // views: V.name = function () -> html ; V.name.after = function () {}
  var ACT = {};          // click actions: data-act="name"
  var ON = {};           // input/change handlers: data-on="name"

  /* ---------- small helpers ---------- */
  var DAY = 864e5;
  function dayOff(n) { var d = new Date(); d.setHours(12, 0, 0, 0); return new Date(d.getTime() + n * DAY); }
  function fmtDate(d, long) { d = new Date(d); return d.toLocaleDateString('en-US', long ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' }); }
  function fmtDT(d) { d = new Date(d); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
  function isoDay(d) { d = new Date(d); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function agoText(t) {
    var m = Math.max(0, (Date.now() - new Date(t).getTime()) / 6e4);
    if (m < 1) return 'Just now'; if (m < 60) return Math.round(m) + ' min ago';
    if (m < 1440) { var h = Math.round(m / 60); return h + (h === 1 ? ' hour ago' : ' hours ago'); }
    var d = Math.round(m / 1440); return d + (d === 1 ? ' day ago' : ' days ago');
  }
  function sum(a) { return a.reduce(function (n, v) { return n + v; }, 0); }
  function num(n) { return Math.round(n).toLocaleString('en-US'); }
  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function demoTag(t) { return '<span class="ad-tag ad-tag--demo">' + (t || 'Demo data') + '</span>'; }
  function realTag(t) { return '<span class="ad-tag ad-tag--real">' + (t || 'From the live feed') + '</span>'; }
  function thumb(p, w) { return p && p.im && p.im[0] ? '<img class="ad-thumb" src="' + esc(GG.img(p.im[0].s, w || 160)) + '" alt="" loading="lazy" width="56" height="70">' : '<span class="ad-thumb ad-thumb--none"></span>'; }
  function deptName(d) { return d === 'tween' ? 'Tween' : d === 'junior' ? 'Juniors' : d === 'all' ? 'All ages' : d; }
  function icon(name) {
    var P = {
      home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
      site: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
      tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
      hanger: '<path d="M12 8a2 2 0 1 0-2-2"/><path d="M12 8v2l9 6a1.5 1.5 0 0 1-.8 2.8H3.800A1.5 1.5 0 0 1 3 16l9-6"/>',
      book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
      mega: '<path d="M3 10v4l4 1 9 5V4L7 9z"/><path d="M19 9a4 4 0 0 1 0 6"/>',
      people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6"/><path d="M16 5.200a3.200 3.200 0 0 1 0 5.600M17.500 14.400c2 .8 3.500 2.900 3.500 5.600"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M19.100 4.900L17 7M7 17l-2.100 2.100"/>',
      up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
      plus: '<path d="M12 5v14M5 12h14"/>', left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
      check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
    };
    return '<svg class="ad-ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || '') + '</svg>';
  }
  function toast(msg) {
    var t = $('#ad-toast'); t.textContent = msg; t.classList.add('ad-is-on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('ad-is-on'); }, 2600);
  }
  function lockNote(what) { return '<p class="ad-lock">' + icon('lock') + '<span>' + esc(what) + '</span></p>'; }
  function sw(on, act, label, extra) { // accessible switch
    return '<button type="button" class="ad-switch' + (on ? ' ad-is-on' : '') + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" data-act="' + act + '" ' + (extra || '') + '><span class="ad-switch-dot"></span><span class="ad-switch-lab">' + esc(label) + '</span></button>';
  }
  function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function getPath(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, path, v) { var ks = path.split('.'), last = ks.pop(); var t = ks.reduce(function (a, k) { if (a[k] == null) a[k] = {}; return a[k]; }, o); t[last] = v; }
  function move(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return false; var x = arr.splice(i, 1)[0]; arr.splice(j, 0, x); return true; }
  function debounce(fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); }; }
  function searchProducts(q, lim, deptF) {
    q = (q || '').trim().toLowerCase(); var out = [], all = GG.products(true);
    for (var i = 0; i < all.length && out.length < (lim || 8); i++) {
      var p = all[i];
      if (deptF && p.d !== deptF && p.d !== 'all') continue;
      if (!q || (p.t + ' ' + p.b + ' ' + p.sku).toLowerCase().indexOf(q) > -1) out.push(p);
    }
    return out;
  }
  // read an image file and return a downscaled JPEG data URL
  function fileToDataURL(file, max, cb) {
    if (!file || !/^image\//.test(file.type)) { toast('Choose an image file (JPG, PNG or WebP).'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(1, max / Math.max(im.width, im.height)), w = Math.round(im.width * s), h = Math.round(im.height * s);
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
        cb(c.toDataURL('image/jpeg', 0.82), w, h);
      };
      im.onerror = function () { toast('That file could not be read as an image.'); };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ---------- drawer + dialog ---------- */
  var lastFocus = null;
  function openLayer(id, html) {
    var el = $('#' + id); lastFocus = document.activeElement;
    el.innerHTML = '<div class="ad-layer-scrim" data-act="' + (id === 'ad-drawer' ? 'drawerClose' : 'dialogClose') + '"></div><div class="ad-layer-panel" tabindex="-1">' + html + '</div>';
    el.classList.add('ad-is-on'); el.setAttribute('aria-hidden', 'false'); document.body.classList.add('ad-noscroll');
    var p = $('.ad-layer-panel', el); if (p) p.focus();
    return el;
  }
  function closeLayer(id) {
    var el = $('#' + id); if (!el.classList.contains('ad-is-on')) return;
    var wasAddPages = id === 'ad-dialog' && !!$('[data-act="lbAddTab"]', el);
    el.classList.remove('ad-is-on', 'ad-dialog--wide'); el.setAttribute('aria-hidden', 'true'); el.innerHTML = '';
    if (wasAddPages && LB) setTimeout(function () { rerender(); }, 0);   // show the pages just added, however the dialog was closed
    if (!$('.ad-drawer.ad-is-on') && !$('.ad-dialog.ad-is-on')) document.body.classList.remove('ad-noscroll');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  function openDrawer(html) { return openLayer('ad-drawer', html); }
  function openDialog(html) { return openLayer('ad-dialog', html); }
  ACT.drawerClose = function () { closeLayer('ad-drawer'); };
  ACT.dialogClose = function () { closeLayer('ad-dialog'); };
  function layerHead(title, closeAct) { return '<div class="ad-layer-head"><h2>' + esc(title) + '</h2><button type="button" class="ad-iconbtn" data-act="' + closeAct + '" aria-label="Close">' + icon('x') + '</button></div>'; }

  /* ---------- seed the demo inbox once ---------- */
  function bestSellers(n) { return GG.products(true).filter(function (p) { return p.bs != null; }).sort(function (a, b) { return a.bs - b.bs; }).slice(0, n || 8); }
  function seedInboxOnce() {
    if (GG.read(XK.seeded, 0)) return;
    var ib = GG.inbox(), best = bestSellers(10), T = function (ago) { return new Date(Date.now() - ago * DAY).toISOString(); };
    SEED.inbox.inquiries.forEach(function (e, i) { ib.inquiries.push({ id: 'demo-inq-' + i, at: T(e.ago), status: e.status || 'new', demo: 1, name: e.name, email: e.email, topic: e.topic, message: e.message }); });
    // back-in-stock samples ask for a size that really is sold out in the feed
    var gone = bestSellers(60).filter(function (p) { return p.sz.some(function (s) { return !s.a; }); });
    SEED.inbox.bis.forEach(function (e, i) {
      var p = gone[i] || best[e.rank] || best[0]; if (!p) return; var s = p.sz.filter(function (x) { return !x.a; })[0] || p.sz[0];
      ib.bis.push({ id: 'demo-bis-' + i, at: T(e.ago), status: e.status || 'new', demo: 1, h: p.h, k: s.k, sizeLabel: GG.sizeLabel(s), email: e.email });
    });
    SEED.inbox.shopping.forEach(function (e, i) { ib.shopping.push({ id: 'demo-shop-' + i, at: T(e.ago), status: e.status || 'new', demo: 1, name: e.name, email: e.email, dept: e.dept, size: e.size, occasion: e.occasion, budget: e.budget, notes: e.notes }); });
    GG.saveInbox(ib); GG.write(XK.seeded, 1);
  }
  function newCount() { var ib = GG.inbox(), n = 0; ['inquiries', 'bis', 'shopping'].forEach(function (k) { ib[k].forEach(function (e) { if (e.status === 'new') n++; }); }); return n; }

  /* ---------- sign-in gate ---------- */
  function renderGate() {
    var g = $('#ad-gate'), app = $('#ad-app');
    if (S.staff) { g.classList.remove('ad-is-on'); g.innerHTML = ''; app.classList.remove('ad-is-off'); return; }
    app.classList.add('ad-is-off'); g.classList.add('ad-is-on');
    g.innerHTML = '<div class="ad-gate-card">' +
      '<img class="ad-gate-logo" src="img/logo.png" alt="GiGi’s" width="180" height="107">' +
      '<h1>Staff dashboard</h1>' +
      '<p class="ad-gate-note">Demonstration sign-in. There are no real accounts or passwords here: pick a role to see what that person can do. The finished dashboard uses authorized staff accounts.</p>' +
      '<div class="ad-gate-roles">' + ['owner', 'manager', 'associate'].map(function (r) {
        var x = SEED.staffRoles[r];
        return '<button type="button" class="ad-role" data-act="signIn" data-role="' + r + '"><b>' + esc(x.label) + '</b><span>' + esc(x.blurb) + '</span><i>Sign in as ' + esc(x.person) + '</i></button>';
      }).join('') + '</div>' +
      '<p class="ad-gate-foot"><a href="index.html">Back to the website</a></p></div>';
  }
  ACT.signIn = function (el) {
    var r = el.getAttribute('data-role'); S.staff = { role: r, person: SEED.staffRoles[r].person }; GG.write(GG.K.staff, S.staff);
    renderGate(); render(); toast('Signed in as ' + S.staff.person);
  };
  ACT.signOut = function () { S.staff = null; GG.write(GG.K.staff, null); closeNav(); renderGate(); };

  /* ---------- navigation ---------- */
  var NAV = {
    gigis: [['overview', 'Overview', 'home'], ['website', 'Website editor', 'site'], ['products', 'Products', 'tag'], ['outfits', 'Outfit builder', 'hanger'], ['lookbooks', 'Lookbooks', 'book'], ['marketing', 'Marketing', 'mega'], ['customers', 'Customers', 'people'], ['settings', 'Settings', 'gear']],
    lili: [['overview', 'Overview', 'home'], ['website', 'Website content', 'site'], ['products', 'Products', 'tag'], ['marketing', 'Promotions', 'mega'], ['settings', 'Settings', 'gear']],
    both: [['overview', 'Both stores', 'home'], ['staff', 'Staff and access', 'people'], ['settings', 'Connections', 'gear']]
  };
  var STORE_LABEL = { gigis: 'GiGi’s Bham', lili: 'The Lili Pad', both: 'Both stores' };
  function renderNav() {
    var items = NAV[S.store], nc = S.store === 'gigis' ? newCount() : 0;
    $('#ad-nav').innerHTML =
      '<div class="ad-nav-brand">' + (S.store === 'lili' ? '<span class="ad-nav-word">The Lili Pad</span>' : S.store === 'both' ? '<span class="ad-nav-word">GiGi’s + The Lili Pad</span>' : '<img src="img/logo.png" alt="GiGi’s" width="120" height="71">') + '</div>' +
      '<div class="ad-switcher" role="group" aria-label="Store">' + ['gigis', 'lili', 'both'].map(function (k) {
        return '<button type="button" data-act="store" data-store="' + k + '" class="' + (S.store === k ? 'ad-is-on' : '') + '" aria-pressed="' + (S.store === k) + '">' + STORE_LABEL[k] + '</button>';
      }).join('') + '</div>' +
      '<nav class="ad-nav-list">' + items.map(function (it) {
        var on = S.view === it[0];
        return '<a href="#/' + it[0] + '" class="' + (on ? 'ad-is-on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + icon(it[2]) + '<span>' + it[1] + '</span>' + (it[0] === 'customers' && nc ? '<b class="ad-count">' + nc + '</b>' : '') + '</a>';
      }).join('') + '</nav>' +
      '<div class="ad-nav-foot">' +
      '<a class="ad-nav-view" href="' + (S.store === 'lili' ? 'https://www.lilipadbham.com/' : 'index.html') + '" target="_blank" rel="noopener">' + (S.store === 'lili' ? 'Open lilipadbham.com' : 'View the website') + '</a>' +
      '<div class="ad-me"><div><b>' + esc(who()) + '</b><span>' + esc(SEED.staffRoles[S.staff.role].label) + ', demo sign-in</span></div><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="signOut">Sign out</button></div></div>';
    var cur = items.filter(function (i) { return i[0] === S.view; })[0];
    $('#ad-top-title').textContent = (cur ? cur[1] : 'Dashboard') + (S.store === 'gigis' ? '' : ', ' + STORE_LABEL[S.store]);
  }
  function closeNav() { $('#ad-app').classList.remove('ad-nav-open'); var b = $('[data-act="navToggle"]'); if (b) b.setAttribute('aria-expanded', 'false'); }
  ACT.navToggle = function (el) { var o = $('#ad-app').classList.toggle('ad-nav-open'); el.setAttribute('aria-expanded', o ? 'true' : 'false'); };
  ACT.navClose = closeNav;
  ACT.store = function (el) {
    S.store = el.getAttribute('data-store'); GG.write(XK.store, S.store);
    if (location.hash !== '#/overview') location.hash = '#/overview'; else render();
  };
  ACT.go = function (el) { location.hash = el.getAttribute('data-to'); };

  /* ---------- router ---------- */
  function parseRoute() {
    var h = (location.hash || '#/overview').replace(/^#\/?/, '').split('/').filter(Boolean);
    S.route = h; S.view = h[0] || 'overview';
    var ok = NAV[S.store].some(function (i) { return i[0] === S.view; });
    if (!ok) { S.view = 'overview'; S.route = ['overview']; }
  }
  function viewName() { return S.store === 'gigis' ? S.view : S.store + '_' + S.view; }
  function render() {
    if (!S.staff) return;
    parseRoute(); renderNav(); closeNav();
    var name = viewName(), fn = V[name] || V.overview, main = $('#ad-main');
    main.innerHTML = fn();
    main.setAttribute('data-view', name);
    if (fn.after) fn.after(main);
    drawCharts();
  }
  function rerender(keepScroll) { var y = window.scrollY; render(); if (keepScroll !== false) window.scrollTo(0, y); }
  window.addEventListener('hashchange', function () { closeLayer('ad-drawer'); closeLayer('ad-dialog'); render(); window.scrollTo(0, 0); var m = $('#ad-main'); if (m) m.focus({ preventScroll: true }); });

  /* ---------- event delegation ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el) return;
    var fn = ACT[el.getAttribute('data-act')]; if (!fn) return;
    if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault();
    fn(el, e);
  });
  function onInput(e) {
    var el = e.target.closest('[data-on]'); if (!el) return;
    var fn = ON[el.getAttribute('data-on')]; if (fn) fn(el, e);
  }
  document.addEventListener('input', onInput);
  document.addEventListener('change', function (e) { if (e.target.matches('select,input[type=checkbox],input[type=radio],input[type=file],input[type=date],input[type=datetime-local]')) onInput(e); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if ($('#ad-dialog.ad-is-on')) closeLayer('ad-dialog'); else if ($('#ad-drawer.ad-is-on')) closeLayer('ad-drawer'); else closeNav(); }
  });
  // hover / focus tooltips for chart marks
  var tipEl = $('#ad-tip');
  function showTip(el, x, y) {
    tipEl.innerHTML = el.getAttribute('data-tip'); tipEl.classList.add('ad-is-on');
    var w = tipEl.offsetWidth, hgt = tipEl.offsetHeight, vw = document.documentElement.clientWidth;
    tipEl.style.left = Math.max(8, Math.min(vw - w - 8, x - w / 2)) + 'px'; tipEl.style.top = Math.max(8, y - hgt - 14) + 'px';
  }
  document.addEventListener('pointermove', function (e) { var el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else tipEl.classList.remove('ad-is-on'); });
  document.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-tip]'); if (el) { var r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top); } });
  document.addEventListener('focusout', function () { tipEl.classList.remove('ad-is-on'); });

  /* ---------- charts (single hue per series, thin marks, hover + table view) ---------- */
  var CHARTS = {};
  function chartSlot(id, spec, title) {
    CHARTS[id] = spec;
    var rows = spec.labels.map(function (l, i) { return '<tr><th scope="row">' + esc(l) + '</th>' + spec.series.map(function (s) { return '<td>' + esc(spec.fmt(s.values[i])) + '</td>'; }).join('') + '</tr>'; }).join('');
    return '<figure class="ad-chart"><div class="ad-chart-plot" data-chart="' + id + '" role="img" aria-label="' + esc(title) + '"></div>' +
      (spec.series.length > 1 ? '<div class="ad-legend">' + spec.series.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + esc(s.name) + '</span>'; }).join('') + '</div>' : '') +
      '<details class="ad-chart-table"><summary>Show as a table</summary><div class="ad-scrollx"><table class="ad-mini"><thead><tr><th scope="col">Day</th>' + spec.series.map(function (s) { return '<th scope="col">' + esc(s.name) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div></details></figure>';
  }
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v || 1))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function drawCharts() {
    $$('[data-chart]').forEach(function (el) {
      var spec = CHARTS[el.getAttribute('data-chart')]; if (!spec) return;
      var W = Math.max(260, el.clientWidth), H = spec.h || 220, L = 46, R = spec.type === 'line' ? 16 : 8, T = 12, B = 26;
      var n = spec.labels.length, max = niceMax(Math.max.apply(null, spec.series.map(function (s) { return Math.max.apply(null, s.values); })));
      var pw = W - L - R, ph = H - T - B, band = pw / n, y = function (v) { return T + ph - (v / max) * ph; };
      var o = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">';
      [0, 0.5, 1].forEach(function (f) {
        var yy = y(max * f);
        o += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '" class="ad-grid"/>' +
          '<text x="' + (L - 8) + '" y="' + (yy + 4) + '" text-anchor="end" class="ad-axis">' + esc(spec.fmtAxis ? spec.fmtAxis(max * f) : spec.fmt(max * f)) + '</text>';
      });
      var step = Math.ceil(n / Math.max(2, Math.floor(pw / 70)));
      spec.labels.forEach(function (l, i) { if (i % step === 0 || i === n - 1 && (n - 1) % step > step / 2) o += '<text x="' + (L + band * i + band / 2) + '" y="' + (H - 8) + '" text-anchor="middle" class="ad-axis">' + esc(l) + '</text>'; });
      if (spec.type === 'line') {
        spec.series.forEach(function (s) {
          var d = s.values.map(function (v, i) { return (i ? 'L' : 'M') + (L + band * i + band / 2).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' ');
          o += '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
          var lx = L + band * (n - 1) + band / 2, ly = y(s.values[n - 1]);
          o += '<circle cx="' + lx + '" cy="' + ly + '" r="5" fill="' + s.color + '" stroke="#fff" stroke-width="2"/>';
        });
      } else {
        var bw = Math.min(24, Math.max(3, band - 2)), s0 = spec.series[0];
        s0.values.forEach(function (v, i) {
          var x = L + band * i + (band - bw) / 2, yy = y(v), hh = T + ph - yy, r = Math.min(4, bw / 2, hh);
          o += '<path d="M' + x + ' ' + (T + ph) + 'V' + (yy + r) + 'q0 -' + r + ' ' + r + ' -' + r + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + (T + ph) + 'z" fill="' + s0.color + '"/>';
        });
      }
      // one hit target per day, wider than the mark
      spec.labels.forEach(function (l, i) {
        var tip = '<b>' + esc(l) + '</b>' + spec.series.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + esc(spec.series.length > 1 ? s.name + ': ' : '') + esc(spec.fmt(s.values[i])) + '</span>'; }).join('');
        o += '<rect class="ad-hit" x="' + (L + band * i) + '" y="' + T + '" width="' + band + '" height="' + ph + '" tabindex="0" data-tip="' + esc(tip) + '"/>';
      });
      el.innerHTML = o + '</svg>';
    });
  }
  window.addEventListener('resize', debounce(drawCharts, 150));
  function dayLabels(n) { var out = []; for (var i = n - 1; i >= 0; i--) out.push(fmtDate(dayOff(-i))); return out; }
  function hbars(rows, fmt, color) {
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    return '<ul class="ad-hbars">' + rows.map(function (r) {
      return '<li><span class="ad-hb-l">' + esc(r[0]) + '</span><span class="ad-hb-t"><i style="width:' + Math.max(2, r[1] / max * 100) + '%;background:' + color + '"></i></span><span class="ad-hb-v">' + esc(fmt(r[1])) + '</span></li>';
    }).join('') + '</ul>';
  }
  function delta(cur, prev) {
    if (!prev) return ''; var d = Math.round((cur - prev) / prev * 100), up = d >= 0;
    return '<span class="ad-delta">' + (up ? '▲' : '▼') + ' ' + Math.abs(d) + '% vs the week before</span>';
  }
  function kpi(label, value, sub, tag) { return '<div class="ad-kpi"><span class="ad-kpi-l">' + esc(label) + (tag === false ? '' : ' ' + demoTag('Demo')) + '</span><b class="ad-kpi-v">' + value + '</b>' + (sub ? '<span class="ad-kpi-s">' + sub + '</span>' : '') + '</div>'; }
  function storeKpis(st) {
    var s7 = sum(st.sales.slice(-7)), p7 = sum(st.sales.slice(-14, -7)), o7 = sum(st.orders.slice(-7)), q7 = sum(st.orders.slice(-14, -7));
    return kpi('Online sales, last 7 days', usd(s7), delta(s7, p7)) + kpi('Orders, last 7 days', num(o7), delta(o7, q7)) + kpi('Average order', usd(s7 / o7), '') + kpi('Visitors who bought', st.conversion + '%', st.returning + '% were returning customers');
  }
  function connectCard(key) {
    var st = SEED.stores[key];
    return '<div class="ad-connect"><div><b>' + esc(st.name) + '</b><span>' + esc(st.domain) + '</span></div>' +
      '<p><span class="ad-dotstate"></span>Shopify: not connected. Showing demonstration data.</p>' +
      '<p class="ad-muted">This store connects through its own authorized Shopify app. Its access keys stay on the server, never in the browser, and it shares no inventory or customers with the other store.</p>' +
      '<button type="button" class="ad-btn ad-btn--quiet ad-btn--s" disabled title="Available once the owners authorize Shopify access">Connect Shopify</button></div>';
  }
  function head(title, sub, right) { return '<div class="ad-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (right ? '<div class="ad-head-r">' + right + '</div>' : '') + '</div>'; }
  function panel(title, body, right, cls) { return '<section class="ad-panel ' + (cls || '') + '">' + (title ? '<div class="ad-panel-h"><h2>' + title + '</h2>' + (right || '') + '</div>' : '') + body + '</section>'; }

  /* =====================================================================
     OVERVIEW (GiGi's)
     ===================================================================== */
  function demoOrders() {
    var best = bestSellers(12), out = [];
    GG.orders().forEach(function (o) {
      var lines = o.lines || o.items || [], n = Array.isArray(lines) ? lines.reduce(function (a, l) { return a + (l.q || l.qty || 1); }, 0) : (lines || 1);
      var first = Array.isArray(lines) && lines[0] ? (lines[0].t || (GG.product(lines[0].h) || {}).t || 'Order') : 'Order';
      out.push({ id: o.id, who: o.name || o.customer || 'Demo shopper', at: o.at, n: n, first: first, total: o.total != null ? o.total : 0, ship: /pick/i.test(o.method || o.ship || '') ? 'Pickup' : 'UPS', status: o.status || 'Paid', live: 1 });
    });
    SEED.orders.forEach(function (o, i) {
      var ps = []; for (var k = 0; k < o.items; k++) ps.push(best[(i * 2 + k) % best.length]);
      ps = ps.filter(Boolean);
      out.push({ id: o.id, who: o.who, at: new Date(Date.now() - o.ago * DAY).toISOString(), n: o.items, first: ps[0] ? ps[0].t : 'Order', total: sum(ps.map(function (p) { return p.p; })) + (o.ship === 'UPS' ? 12 : 0), ship: o.ship, status: o.status });
    });
    return out;
  }
  function ordersTable(rows, showTotals) {
    return '<div class="ad-tablewrap"><table class="ad-table ad-table--cards"><thead><tr><th>Order</th><th>Customer</th><th>Items</th>' + (showTotals ? '<th class="ad-r">Total</th>' : '') + '<th>Delivery</th><th>Status</th><th>When</th></tr></thead><tbody>' +
      rows.map(function (o) {
        return '<tr><td data-l="Order"><b>' + esc(o.id) + '</b>' + (o.live ? ' <span class="ad-tag ad-tag--live">Placed in the demo checkout</span>' : '') + '</td><td data-l="Customer">' + esc(o.who) + '</td><td data-l="Items">' + esc(o.first) + (o.n > 1 ? ' and ' + (o.n - 1) + ' more' : '') + '</td>' +
          (showTotals ? '<td data-l="Total" class="ad-r">' + money(o.total) + '</td>' : '') + '<td data-l="Delivery">' + esc(o.ship) + '</td><td data-l="Status"><span class="ad-chip">' + esc(o.status) + '</span></td><td data-l="When">' + agoText(o.at) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function lowStock() { return GG.products(true).filter(function (p) { return !p.hidden && p.d !== 'all' && p.left <= 1; }).sort(function (a, b) { return (a.bs != null ? a.bs : 999) - (b.bs != null ? b.bs : 999) || a.left - b.left; }); }
  function campaignsNow() {
    var m = mktState();
    return m.campaigns.slice().sort(function (a, b) { return a.start < b.start ? -1 : 1; }).filter(function (c) { return c.end >= isoDay(new Date()); });
  }
  V.overview = function () {
    var st = SEED.stores.gigis, hr = new Date().getHours(), hi = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    var ib = GG.inbox(), nI = ib.inquiries.filter(function (e) { return e.status === 'new'; }).length, nB = ib.bis.filter(function (e) { return e.status === 'new'; }).length, nS = ib.shopping.filter(function (e) { return e.status === 'new'; }).length;
    var low = lowStock(), best = bestSellers(6), camps = campaignsNow().slice(0, 3), orders = demoOrders().slice(0, 7);
    var o = head(hi + ', ' + who().split(' ')[0], fmtDate(new Date(), true) + '. <span class="ad-inline-state"><span class="ad-dotstate"></span>Shopify is not connected yet, so sales and visitor figures below are demonstration data. Products and stock come from the live store feed.</span>');
    o += '<div class="ad-quick">' + [['#/outfits/new', 'Build an outfit'], ['#/website', 'Edit the homepage'], ['#/marketing', 'Add a banner'], ['#/products/low', 'Review low stock'], ['#/customers', 'Answer requests'], ['#/marketing/social', 'Plan a post']].map(function (q, i) {
      return '<a class="ad-btn ' + (i === 0 ? 'ad-btn--hot' : 'ad-btn--line') + '" href="' + q[0] + '">' + q[1] + '</a>';
    }).join('') + '</div>';
    o += can('sales') ? '<div class="ad-kpis">' + storeKpis(st) + '</div>' : lockNote('Sales totals are visible to managers and owners.');
    o += '<div class="ad-grid2">';
    if (can('sales')) o += panel('Online sales, last 30 days ' + demoTag(), chartSlot('g-sales', { type: 'col', labels: dayLabels(30), series: [{ name: 'Sales', values: st.sales, color: st.color }], fmt: usd }, 'Daily online sales for the last 30 days, demonstration data'), '', 'ad-span2');
    o += panel('Recent orders ' + demoTag(), ordersTable(orders, can('sales')) + '<p class="ad-foot">Orders placed through the website’s demo checkout appear here first. Nothing is charged and nothing is sent to Shopify.</p>', '<button type="button" class="ad-btn ad-btn--quiet ad-btn--s" disabled title="Opens Shopify admin once the store is connected">Open in Shopify</button>', 'ad-span2');
    o += panel('Low-stock alerts ' + realTag(), '<p class="ad-big">' + low.length + ' <span>products are down to their last size or sold out</span></p><ul class="ad-plist">' + low.slice(0, 5).map(function (p) {
      return '<li>' + thumb(p) + '<div><b>' + esc(p.t) + '</b><span>' + esc(p.b) + '</span></div><span class="ad-chip ' + (p.left ? 'ad-chip--warn' : 'ad-chip--out') + '">' + (p.left ? p.left + ' of ' + p.sz.length + ' sizes left' : 'Sold out') + '</span></li>';
    }).join('') + '</ul>', '<a class="ad-link" href="#/products/low">See all</a>');
    o += panel('Popular products ' + realTag('Best-seller order from the live store'), '<ol class="ad-plist ad-plist--num">' + best.map(function (p) {
      return '<li>' + thumb(p) + '<div><b>' + esc(p.t) + '</b><span>' + esc(p.b) + ', ' + money(p.p) + '</span></div><span class="ad-chip">' + p.left + ' of ' + p.sz.length + ' sizes in stock</span></li>';
    }).join('') + '</ol>', '<a class="ad-link" href="#/products">All products</a>');
    o += panel('New customer requests', '<div class="ad-trio"><a href="#/customers/inquiries"><b>' + nI + '</b><span>Questions</span></a><a href="#/customers/bis"><b>' + nB + '</b><span>Back-in-stock</span></a><a href="#/customers/shopping"><b>' + nS + '</b><span>Outfit help</span></a></div><p class="ad-foot">Forms on the website land here. A few sample requests are included and marked as demo.</p>');
    o += panel('Upcoming campaigns ' + demoTag(), camps.length ? '<ul class="ad-rows">' + camps.map(function (c) {
      return '<li><div><b>' + esc(c.name) + '</b><span>' + fmtDate(c.start + 'T12:00') + ' to ' + fmtDate(c.end + 'T12:00') + ', ' + esc(c.channel) + '</span></div><span class="ad-chip">' + esc(c.status) + '</span></li>';
    }).join('') + '</ul>' : '<p class="ad-empty">Nothing scheduled. Plan one in Marketing.</p>', '<a class="ad-link" href="#/marketing/campaigns">Plan</a>');
    o += panel('Website visitors, last 7 days ' + demoTag(), '<div class="ad-kpis ad-kpis--2">' + kpi('Visits', num(sum(st.sessions.slice(-7))), delta(sum(st.sessions.slice(-7)), sum(st.sessions.slice(-14, -7))), false) + kpi('On a phone', st.devices[0][1] + '%', st.devices[1][1] + '% computer, ' + st.devices[2][1] + '% tablet', false) + '</div><h3 class="ad-h3">Most viewed pages</h3>' + hbars(st.pages, num, st.color) + '<h3 class="ad-h3">Where visitors came from</h3>' + hbars(st.sources, function (v) { return v + '%'; }, st.color), '', 'ad-span2');
    return o + '</div>';
  };

  /* =====================================================================
     WEBSITE EDITOR
     ===================================================================== */
  var ED = null;
  var SEASONAL_IDS = ['christmas', 'sweaters', 'pajamas', 'coats', 'gameday', 'denim'];
  function edInit() { ED = { content: GG.site('draft'), tab: 'edit', device: 'desktop', open: { hero: 1 }, q: '', hasSite: null }; }
  var edSave = debounce(function () { GG.saveDraft(ED.content); edStatus(); edReload(); }, 450);
  function edChanged() { edSave(); var s = $('#ad-ed-status'); if (s) s.innerHTML = '<span class="ad-dotstate ad-dotstate--work"></span>Saving draft'; }
  function edReload() { var f = $('#ad-prev'); if (f && ED.hasSite) { try { f.contentWindow.location.reload(); } catch (e) { f.src = 'index.html?preview=draft&t=' + Date.now(); } } }
  function edStatus() {
    var el = $('#ad-ed-status'); if (!el) return; var s = GG.siteState();
    el.innerHTML = s.draft ? '<span class="ad-dotstate ad-dotstate--work"></span>Draft saved. Shoppers still see the last published version.'
      : s.scheduled ? '<span class="ad-dotstate ad-dotstate--work"></span>Changes scheduled for ' + fmtDT(s.scheduled.at) + '.'
        : '<span class="ad-dotstate ad-dotstate--ok"></span>The live site matches what you see here.';
    var sc = $('#ad-ed-sched'); if (sc) sc.innerHTML = s.scheduled ? '<div class="ad-note">Scheduled for <b>' + fmtDT(s.scheduled.at) + '</b> by ' + esc(s.scheduled.who || 'Staff') + '. It goes live the first time someone opens the site after that time. <button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="edCancelSched">Cancel schedule</button></div>' : '';
    var lg = $('#ad-ed-log'); if (lg) lg.innerHTML = edLog();
  }
  function edLog() { var l = (GG.siteState().log || []).slice().reverse(); return l.length ? '<ul class="ad-rows ad-rows--s">' + l.slice(0, 8).map(function (e) { return '<li><div><b>' + esc(e.what) + '</b><span>' + esc(e.who || '') + ', ' + fmtDT(e.at) + '</span></div></li>'; }).join('') + '</ul>' : '<p class="ad-empty">No published changes yet.</p>'; }
  function fld(label, path, type, extra) {
    var v = getPath(ED.content, path); if (v == null) v = '';
    var id = 'ed-' + path.replace(/\W/g, '-');
    return '<label class="ad-fld" for="' + id + '"><span>' + esc(label) + '</span>' + (type === 'area'
      ? '<textarea id="' + id + '" rows="3" data-on="ed" data-path="' + path + '">' + esc(v) + '</textarea>'
      : '<input id="' + id + '" type="text" value="' + esc(v) + '" data-on="ed" data-path="' + path + '" ' + (extra || '') + '>') + '</label>';
  }
  function sect(key, title, body, hint) {
    return '<details class="ad-sect" data-sect="' + key + '"' + (ED.open[key] ? ' open' : '') + '><summary><span>' + title + '</span>' + (hint ? '<em>' + esc(hint) + '</em>' : '') + '</summary><div class="ad-sect-b">' + body + '</div></details>';
  }
  function upDownRm(act, i, n, label) {
    return '<span class="ad-udr"><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="' + act + '" data-i="' + i + '" data-d="-1" aria-label="Move ' + esc(label) + ' up"' + (i === 0 ? ' disabled' : '') + '>' + icon('up') + '</button><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="' + act + '" data-i="' + i + '" data-d="1" aria-label="Move ' + esc(label) + ' down"' + (i === n - 1 ? ' disabled' : '') + '>' + icon('down') + '</button><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="' + act + '" data-i="' + i + '" data-d="0" aria-label="Remove ' + esc(label) + '">' + icon('x') + '</button></span>';
  }
  function edForm() {
    var c = ED.content, o = '';
    o += sect('announce', 'Announcement bar', sw(c.announce.on, 'edToggle', 'Show the bar', 'data-path="announce.on"') +
      '<div class="ad-list">' + c.announce.items.map(function (m, i) { return '<div class="ad-list-row"><input type="text" value="' + esc(m) + '" data-on="ed" data-path="announce.items.' + i + '" aria-label="Message ' + (i + 1) + '">' + upDownRm('edAnn', i, c.announce.items.length, 'message') + '</div>'; }).join('') + '</div>' +
      '<button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="edAnnAdd">Add a message</button>', c.announce.items.length + ' messages');
    o += sect('hero', 'Homepage hero', fld('Issue line', 'hero.issue') + fld('Headline', 'hero.headline') + fld('Supporting line', 'hero.sub', 'area') +
      '<div class="ad-two">' + fld('Button label', 'hero.cta') + fld('Button link', 'hero.ctaHref') + '</div>' +
      '<div class="ad-fld"><span>Photograph</span><div class="ad-picks">' + SEED.library.map(function (u) { return '<button type="button" class="ad-pick' + (c.hero.photo === u ? ' ad-is-on' : '') + '" data-act="edPhoto" data-u="' + u + '" aria-pressed="' + (c.hero.photo === u) + '"><img src="' + u + '" alt="" loading="lazy"></button>'; }).join('') +
      (/^data:/.test(c.hero.photo) ? '<span class="ad-pick ad-is-on"><img src="' + c.hero.photo + '" alt="Uploaded photograph"></span>' : '') + '</div>' +
      '<label class="ad-btn ad-btn--line ad-btn--s ad-file">Upload a photograph<input type="file" accept="image/*" data-on="edUpload"></label></div>');
    var stk = window.GG_STICKERS || [];
    o += sect('stickers', 'Hero cutout pieces', '<p class="ad-muted">The die-cut product photos around the headline. Tap to add or remove.</p><div class="ad-picks ad-picks--st">' + stk.map(function (h) {
      var on = c.hero.stickers.indexOf(h) > -1, p = GG.product(h);
      return '<button type="button" class="ad-pick' + (on ? ' ad-is-on' : '') + '" data-act="edSticker" data-h="' + esc(h) + '" aria-pressed="' + on + '" title="' + esc(p ? p.t : h) + '"><img src="img/st/' + esc(h) + '.webp" alt="' + esc(p ? p.t : h) + '" loading="lazy"></button>';
    }).join('') + '</div>', c.hero.stickers.length + ' chosen');
    o += sect('trending', 'Featured products', '<p class="ad-muted">Shown as “Trending now” on the homepage, in this order.</p><div class="ad-list">' + c.trending.map(function (h, i) {
      var p = GG.product(h); if (!p) return '';
      return '<div class="ad-list-row ad-list-row--p">' + thumb(p) + '<div class="ad-grow"><b>' + esc(p.t) + '</b><span>' + esc(p.b) + ', ' + money(p.p) + (p.inStock ? '' : ', sold out') + '</span></div>' + upDownRm('edTrend', i, c.trending.length, p.t) + '</div>';
    }).join('') + '</div><label class="ad-fld"><span>Add a product</span><input type="search" placeholder="Search by name or brand" value="' + esc(ED.q) + '" data-on="edSearch" autocomplete="off"></label><div id="ad-ed-results" class="ad-results">' + edResults() + '</div>', c.trending.length + ' products');
    var allB = (GG.meta.brands || []).map(function (b) { return b.n; }).filter(function (b) { return c.brands.indexOf(b) === -1; });
    o += sect('brands', 'Featured brands', '<div class="ad-chips">' + c.brands.map(function (b, i) { return '<span class="ad-chip ad-chip--rm">' + esc(b) + '<button type="button" data-act="edBrandRm" data-i="' + i + '" aria-label="Remove ' + esc(b) + '">' + icon('x') + '</button></span>'; }).join('') + '</div>' +
      '<label class="ad-fld"><span>Add a brand the store carries</span><select data-on="edBrandAdd"><option value="">Choose a brand</option>' + allB.map(function (b) { return opt(b, b, ''); }).join('') + '</select></label>', c.brands.length + ' brands');
    var missing = SEASONAL_IDS.filter(function (id) { return !c.seasonal.some(function (s) { return s.id === id; }); });
    o += sect('seasonal', 'Seasonal collections', '<div class="ad-list">' + c.seasonal.map(function (s, i) {
      var n = GG.products().filter(GG.COLLECTIONS[s.id] ? GG.COLLECTIONS[s.id].test : function () { return false; }).length;
      return '<div class="ad-card-row"><div class="ad-card-row-h">' + sw(s.on, 'edSeasonOn', 'Show', 'data-i="' + i + '"') + '<span class="ad-muted">' + n + ' products</span>' + upDownRm('edSeason', i, c.seasonal.length, s.title) + '</div>' +
        '<label class="ad-fld"><span>Title</span><input type="text" value="' + esc(s.title) + '" data-on="ed" data-path="seasonal.' + i + '.title"></label><label class="ad-fld"><span>Short description</span><input type="text" value="' + esc(s.blurb) + '" data-on="ed" data-path="seasonal.' + i + '.blurb"></label></div>';
    }).join('') + '</div>' + (missing.length ? '<label class="ad-fld"><span>Add a collection</span><select data-on="edSeasonAdd"><option value="">Choose a collection</option>' + missing.map(function (id) { return opt(id, GG.COLLECTIONS[id].title, ''); }).join('') + '</select></label>' : ''), c.seasonal.filter(function (s) { return s.on; }).length + ' showing');
    o += sect('store', 'Store information', fld('Store name', 'store.name') + fld('Street address', 'store.addr1') + fld('City, state, ZIP', 'store.addr2') + '<div class="ad-two">' + fld('Phone', 'store.phone') + fld('Email', 'store.email') + '</div>' +
      '<div class="ad-fld"><span>Hours</span><div class="ad-list">' + c.store.hours.map(function (r, i) { return '<div class="ad-list-row"><input type="text" value="' + esc(r[0]) + '" data-on="ed" data-path="store.hours.' + i + '.0" aria-label="Days"><input type="text" value="' + esc(r[1]) + '" data-on="ed" data-path="store.hours.' + i + '.1" aria-label="Hours"><span class="ad-udr"><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="edHourRm" data-i="' + i + '" aria-label="Remove row">' + icon('x') + '</button></span></div>'; }).join('') + '</div><button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="edHourAdd">Add a row</button></div>');
    o += sect('promo', 'Newsletter block', sw(c.promo.on, 'edToggle', 'Show the signup block', 'data-path="promo.on"') + fld('Title', 'promo.title') + fld('Text', 'promo.text', 'area') + fld('Welcome code', 'promo.code'));
    o += sect('ps', 'Outfit help request page', sw(c.personalShopping.on, 'edToggle', 'Show the request form on the site', 'data-path="personalShopping.on"') + '<p class="ad-note">This is a proposed feature in the concept. Confirm it with the owners before it goes live.</p>');
    return o;
  }
  function edResults() {
    if (!ED.q) return '';
    var r = searchProducts(ED.q, 6).filter(function (p) { return ED.content.trending.indexOf(p.h) === -1; });
    return r.length ? r.map(function (p) { return '<button type="button" class="ad-result" data-act="edTrendAdd" data-h="' + esc(p.h) + '">' + thumb(p) + '<span><b>' + esc(p.t) + '</b><em>' + esc(p.b) + ', ' + money(p.p) + '</em></span><i>Add</i></button>'; }).join('') : '<p class="ad-empty">No products match that search.</p>';
  }
  V.website = function () {
    if (!ED) edInit();
    var pub = can('publish');
    return head('Website editor', 'Change what shoppers see on the homepage and across the site. Edits save as a draft first, so nothing goes live until you publish.', '<a class="ad-btn ad-btn--line" href="index.html" target="_blank" rel="noopener">View live site</a>') +
      '<div class="ad-edbar"><p id="ad-ed-status" class="ad-ed-status"></p><div class="ad-edbar-btns">' +
      '<button type="button" class="ad-btn ad-btn--line" data-act="edSaveDraft">Save draft</button>' +
      '<button type="button" class="ad-btn ad-btn--line" data-act="edSchedule"' + (pub ? '' : ' disabled') + '>Schedule</button>' +
      '<button type="button" class="ad-btn ad-btn--hot" data-act="edPublish"' + (pub ? '' : ' disabled') + '>Publish</button></div></div>' +
      (pub ? '' : lockNote('Sales associates can edit and save drafts. A manager or owner publishes them.')) +
      '<div id="ad-ed-sched"></div>' +
      '<div class="ad-tabs ad-ed-tabs" role="tablist"><button type="button" role="tab" data-act="edTab" data-tab="edit" class="' + (ED.tab === 'edit' ? 'ad-is-on' : '') + '" aria-selected="' + (ED.tab === 'edit') + '">Edit</button><button type="button" role="tab" data-act="edTab" data-tab="preview" class="' + (ED.tab === 'preview' ? 'ad-is-on' : '') + '" aria-selected="' + (ED.tab === 'preview') + '">Preview</button></div>' +
      '<div class="ad-ed ad-ed--' + ED.tab + '"><div class="ad-ed-form" id="ad-ed-form">' + edForm() +
      '<div class="ad-ed-more"><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="edDiscard">Discard draft</button><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="edReset"' + (pub ? '' : ' disabled') + '>Reset to original</button></div>' +
      '<h2 class="ad-h2">Change log</h2><div id="ad-ed-log"></div></div>' +
      '<div class="ad-ed-prev"><div class="ad-prev-bar"><b>Live preview of your draft</b><div class="ad-seg" role="group" aria-label="Preview size"><button type="button" data-act="edDevice" data-device="desktop" class="' + (ED.device === 'desktop' ? 'ad-is-on' : '') + '" aria-pressed="' + (ED.device === 'desktop') + '">Computer</button><button type="button" data-act="edDevice" data-device="phone" class="' + (ED.device === 'phone' ? 'ad-is-on' : '') + '" aria-pressed="' + (ED.device === 'phone') + '">Phone</button></div></div>' +
      '<div class="ad-prev-stage ad-prev-stage--' + ED.device + '" id="ad-prev-stage"><div class="ad-prev-frame" id="ad-prev-frame"></div></div></div></div>';
  };
  function edFit() {
    var st = $('#ad-prev-stage'), fr = $('#ad-prev-frame'), f = $('#ad-prev'); if (!st || !fr || !f) return;
    var natW = ED.device === 'phone' ? 390 : 1280, avail = st.clientWidth - (ED.device === 'phone' ? 16 : 3), sc = Math.min(1, avail / natW);   // minus the frame's border
    var hgt = Math.max(420, Math.min(window.innerHeight - 220, 760));
    f.style.width = natW + 'px'; f.style.height = Math.round(hgt / sc) + 'px'; f.style.transform = 'scale(' + sc + ')';
    fr.style.width = Math.round(natW * sc) + 'px'; fr.style.height = hgt + 'px';
  }
  function edMountPreview() {
    var fr = $('#ad-prev-frame'); if (!fr) return;
    var mount = function () {
      if (!$('#ad-prev-frame')) return;
      $('#ad-prev-frame').innerHTML = ED.hasSite
        ? '<iframe id="ad-prev" title="Preview of the homepage with your draft" src="index.html?preview=draft"></iframe>'
        : '<div class="ad-prev-none"><b>The preview appears here</b><p>The storefront page (index.html) was not found next to this dashboard, so there is nothing to preview yet. Your edits are still saved as a draft.</p></div>';
      edFit();
    };
    if (ED.hasSite != null) return mount();
    fetch('index.html', { method: 'HEAD' }).then(function (r) { ED.hasSite = r.ok; mount(); }).catch(function () { ED.hasSite = false; mount(); });
  }
  V.website.after = function () { edStatus(); edMountPreview(); };
  window.addEventListener('resize', debounce(function () { if (S.view === 'website' && S.store === 'gigis') edFit(); }, 120));
  function edRedraw() { // re-render the form only, keep open sections and scroll
    var f = $('#ad-ed-form'); if (!f) return;
    $$('details.ad-sect', f).forEach(function (d) { ED.open[d.getAttribute('data-sect')] = d.open ? 1 : 0; });
    var y = window.scrollY; rerender(false); window.scrollTo(0, y);
  }
  ON.ed = function (el) {
    var path = el.getAttribute('data-path'); setPath(ED.content, path, el.value); edChanged();
  };
  ON.edSearch = function (el) { ED.q = el.value; var r = $('#ad-ed-results'); if (r) r.innerHTML = edResults(); };
  ON.edUpload = function (el) { fileToDataURL(el.files[0], 1400, function (url) { ED.content.hero.photo = url; edChanged(); edRedraw(); toast('Photograph added to the draft'); }); };
  ON.edBrandAdd = function (el) { if (!el.value) return; ED.content.brands.push(el.value); edChanged(); edRedraw(); };
  ON.edSeasonAdd = function (el) { if (!el.value) return; ED.content.seasonal.push({ id: el.value, on: true, title: GG.COLLECTIONS[el.value].title, blurb: '' }); edChanged(); edRedraw(); };
  ACT.edToggle = function (el) { var p = el.getAttribute('data-path'); setPath(ED.content, p, !getPath(ED.content, p)); edChanged(); edRedraw(); };
  ACT.edAnn = function (el) { var i = +el.getAttribute('data-i'), d = +el.getAttribute('data-d'), a = ED.content.announce.items; if (d === 0) a.splice(i, 1); else move(a, i, d); edChanged(); edRedraw(); };
  ACT.edAnnAdd = function () { ED.content.announce.items.push(''); ED.open.announce = 1; edChanged(); edRedraw(); var ins = $$('[data-path^="announce.items."]'); if (ins.length) ins[ins.length - 1].focus(); };
  ACT.edPhoto = function (el) { ED.content.hero.photo = el.getAttribute('data-u'); edChanged(); edRedraw(); };
  ACT.edSticker = function (el) { var h = el.getAttribute('data-h'), a = ED.content.hero.stickers, i = a.indexOf(h); if (i > -1) a.splice(i, 1); else a.push(h); edChanged(); edRedraw(); };
  ACT.edTrend = function (el) { var i = +el.getAttribute('data-i'), d = +el.getAttribute('data-d'), a = ED.content.trending; if (d === 0) a.splice(i, 1); else move(a, i, d); edChanged(); edRedraw(); };
  ACT.edTrendAdd = function (el) { ED.content.trending.push(el.getAttribute('data-h')); edChanged(); edRedraw(); toast('Added to featured products'); };
  ACT.edBrandRm = function (el) { ED.content.brands.splice(+el.getAttribute('data-i'), 1); edChanged(); edRedraw(); };
  ACT.edSeason = function (el) { var i = +el.getAttribute('data-i'), d = +el.getAttribute('data-d'), a = ED.content.seasonal; if (d === 0) a.splice(i, 1); else move(a, i, d); edChanged(); edRedraw(); };
  ACT.edSeasonOn = function (el) { var s = ED.content.seasonal[+el.getAttribute('data-i')]; s.on = !s.on; edChanged(); edRedraw(); };
  ACT.edHourAdd = function () { ED.content.store.hours.push(['', '']); edChanged(); edRedraw(); };
  ACT.edHourRm = function (el) { ED.content.store.hours.splice(+el.getAttribute('data-i'), 1); edChanged(); edRedraw(); };
  ACT.edTab = function (el) { ED.tab = el.getAttribute('data-tab'); edRedraw(); };
  ACT.edDevice = function (el) { ED.device = el.getAttribute('data-device'); edRedraw(); };
  ACT.edSaveDraft = function () { GG.saveDraft(ED.content); edStatus(); edReload(); toast('Draft saved'); };
  ACT.edPublish = function () {
    if (!can('publish')) return toast('A manager or owner publishes changes.');
    GG.publishSite(clone(ED.content), who()); ED.content = GG.site('draft'); edStatus(); edReload(); toast('Published');
  };
  ACT.edSchedule = function () {
    if (!can('publish')) return toast('A manager or owner schedules changes.');
    var d = new Date(Date.now() + DAY); d.setMinutes(0, 0, 0);
    var local = isoDay(d) + 'T' + ('0' + d.getHours()).slice(-2) + ':00';
    openDialog(layerHead('Schedule these changes', 'dialogClose') + '<div class="ad-layer-body"><p>Pick when the draft should go live. Until then shoppers keep seeing the current site.</p><label class="ad-fld"><span>Date and time</span><input type="datetime-local" id="ad-sched-at" value="' + local + '" min="' + isoDay(new Date()) + 'T00:00"></label></div><div class="ad-layer-foot"><button type="button" class="ad-btn ad-btn--quiet" data-act="dialogClose">Cancel</button><button type="button" class="ad-btn ad-btn--hot" data-act="edScheduleGo">Schedule</button></div>');
  };
  ACT.edScheduleGo = function () {
    var v = $('#ad-sched-at').value, t = v ? new Date(v) : null;
    if (!t || isNaN(t) || t.getTime() <= Date.now()) return toast('Choose a date and time in the future.');
    GG.scheduleSite(clone(ED.content), t.toISOString(), who()); closeLayer('ad-dialog'); ED.content = GG.site('draft'); edStatus(); edReload(); toast('Scheduled');
  };
  ACT.edCancelSched = function () { var s = GG.siteState(); s.scheduled = null; s.log = (s.log || []).concat([{ at: new Date().toISOString(), what: 'Cancelled a scheduled change', who: who() }]); GG.write(GG.K.site, s); edStatus(); toast('Schedule cancelled'); };
  ACT.edDiscard = function () { var s = GG.siteState(); s.draft = null; GG.write(GG.K.site, s); ED.content = GG.site('draft'); edRedraw(); toast('Draft discarded'); };
  ACT.edReset = function () {
    if (!can('publish')) return;
    if (!window.confirm('Reset the website content to the original? This clears the draft, the schedule and everything published from this dashboard.')) return;
    GG.resetSite(); ED.content = GG.site('draft'); edRedraw(); toast('Reset to original');
  };

  /* =====================================================================
     PRODUCTS
     ===================================================================== */
  var PV = { q: '', dept: '', cat: '', flag: '', page: 1, sel: {}, bulk: '' }, PD = null, PER = 25;
  var OCC_EDIT = ['gameday', 'school', 'vacation', 'special', 'cozy', 'holiday', 'active'];
  function feedProduct(h) { var a = GG.data.products; for (var i = 0; i < a.length; i++) if (a[i].h === h) return a[i]; return null; }
  function pvList() {
    var q = PV.q.trim().toLowerCase();
    return GG.products(true).filter(function (p) {
      if (q && (p.t + ' ' + p.b + ' ' + p.sku).toLowerCase().indexOf(q) === -1) return false;
      if (PV.dept === 'women' ? !p.women : PV.dept && p.d !== PV.dept) return false;
      if (PV.cat && p.c !== PV.cat) return false;
      if (PV.flag === 'low' && !(p.left <= 1)) return false;
      if (PV.flag === 'hidden' && !p.hidden) return false;
      if (PV.flag === 'feat' && !p.feat) return false;
      if (PV.flag === 'edited' && !p.edited) return false;
      if (PV.flag === 'sale' && !p.sale) return false;
      return true;
    });
  }
  function pFlags(p) {
    return (p.feat ? '<span class="ad-chip ad-chip--hot">Featured</span>' : '') + (p.hidden ? '<span class="ad-chip ad-chip--out">Hidden</span>' : '') + (p.sale ? '<span class="ad-chip">Sale</span>' : '') + (p.edited ? '<span class="ad-chip ad-chip--lav">Edited here</span>' : '');
  }
  function stockChip(p) { return '<span class="ad-chip ' + (p.left === 0 ? 'ad-chip--out' : p.left <= 1 ? 'ad-chip--warn' : '') + '">' + (p.left === 0 ? 'Sold out' : p.left + ' of ' + p.sz.length + ' sizes') + '</span>'; }
  V.products = function () {
    if (S.route[1] === 'low' && PV.flag !== 'low') { PV.flag = 'low'; PV.page = 1; }
    var list = pvList(), pages = Math.max(1, Math.ceil(list.length / PER)); if (PV.page > pages) PV.page = pages;
    var rows = list.slice((PV.page - 1) * PER, PV.page * PER), nSel = Object.keys(PV.sel).length, bulk = can('bulk');
    var allOn = rows.length && rows.every(function (p) { return PV.sel[p.h]; });
    var o = head('Products', GG.products(true).length + ' products from the store’s live feed. Edits made here change how the concept site shows them. In the finished dashboard the same fields save to Shopify.');
    o += '<div class="ad-filters"><label class="ad-fld ad-fld--grow"><span>Search</span><input type="search" placeholder="Name, brand or style number" value="' + esc(PV.q) + '" data-on="pvQ" autocomplete="off"></label>' +
      '<label class="ad-fld"><span>Age group</span><select data-on="pvF" data-k="dept">' + opt('', 'All', PV.dept) + opt('tween', 'Tween', PV.dept) + opt('junior', 'Juniors', PV.dept) + opt('women', 'Shown in Women’s', PV.dept) + '</select></label>' +
      '<label class="ad-fld"><span>Category</span><select data-on="pvF" data-k="cat">' + opt('', 'All', PV.cat) + Object.keys(GG.CATS).map(function (k) { return opt(k, GG.CATS[k], PV.cat); }).join('') + '</select></label>' +
      '<label class="ad-fld"><span>Show</span><select data-on="pvF" data-k="flag">' + opt('', 'Everything', PV.flag) + opt('low', 'Low stock', PV.flag) + opt('feat', 'Featured', PV.flag) + opt('sale', 'Sale', PV.flag) + opt('hidden', 'Hidden from the site', PV.flag) + opt('edited', 'Edited here', PV.flag) + '</select></label></div>';
    o += '<div class="ad-bulk' + (nSel ? ' ad-is-on' : '') + '" id="ad-bulk">' + (bulk ? '<b>' + nSel + ' selected</b><select data-on="pvBulkSel" aria-label="Bulk update"><option value="">Choose an update</option>' +
      [['feat:1', 'Feature'], ['feat:0', 'Remove featured'], ['women:1', 'Show in Women’s'], ['women:0', 'Remove from Women’s'], ['hidden:1', 'Hide from the site'], ['hidden:0', 'Show on the site'], ['sale:1', 'Mark as sale'], ['sale:0', 'Remove sale mark']].concat(OCC_EDIT.map(function (k) { return ['occ+:' + k, 'Add occasion: ' + GG.OCCS[k]]; })).concat(OCC_EDIT.map(function (k) { return ['occ-:' + k, 'Remove occasion: ' + GG.OCCS[k]]; })).map(function (x) { return opt(x[0], x[1], PV.bulk); }).join('') +
      '</select><button type="button" class="ad-btn ad-btn--hot ad-btn--s" data-act="pvBulkGo">Apply</button><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="pvClear">Clear</button>' : lockNote('Bulk updates are for managers and owners.')) + '</div>';
    o += '<p class="ad-count-line">' + list.length + ' products' + (PV.flag === 'low' ? '. Low stock means one size or none left, read from the live feed.' : '') + (bulk && rows.length ? ' <button type="button" class="ad-btn ad-btn--quiet ad-btn--s ad-only-cards" data-act="pvAllBtn">' + (allOn ? 'Clear this page' : 'Select all on this page') + '</button>' : '') + '</p>';
    o += rows.length ? '<div class="ad-tablewrap"><table class="ad-table ad-table--cards ad-table--prod"><thead><tr><th class="ad-ck">' + (bulk ? '<input type="checkbox" aria-label="Select all on this page" data-on="pvAll"' + (allOn ? ' checked' : '') + '>' : '') + '</th><th>Product</th><th>Age group</th><th>Category</th><th class="ad-r">Price</th><th>Stock</th><th>Status</th><th></th></tr></thead><tbody>' + rows.map(function (p) {
      return '<tr><td class="ad-ck">' + (bulk ? '<input type="checkbox" aria-label="Select ' + esc(p.t) + '" data-on="pvSel" data-h="' + esc(p.h) + '"' + (PV.sel[p.h] ? ' checked' : '') + '>' : '') + '</td><td class="ad-pcell"><div class="ad-pc">' + thumb(p) + '<div><b>' + esc(p.t) + '</b><span>' + esc(p.b) + (p.sku ? ', ' + esc(p.sku) : '') + '</span></div></div></td><td data-l="Age group">' + deptName(p.d) + (p.women && p.d !== 'all' ? ' + Women’s' : '') + '</td><td data-l="Category">' + esc(GG.CATS[p.c] || p.c) + '</td><td data-l="Price" class="ad-r">' + money(p.p) + (p.cp ? ' <s>' + money(p.cp) + '</s>' : '') + '</td><td data-l="Stock">' + stockChip(p) + '</td><td data-l="Status"><span class="ad-flags">' + (pFlags(p) || '<span class="ad-muted">Live</span>') + '</span></td><td class="ad-act"><button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="pdOpen" data-h="' + esc(p.h) + '">Edit</button></td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="ad-empty">No products match. Clear a filter or try another search.</p>';
    o += '<div class="ad-pager"><button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="pvPage" data-d="-1"' + (PV.page <= 1 ? ' disabled' : '') + '>Previous</button><span>Page ' + PV.page + ' of ' + pages + '</span><button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="pvPage" data-d="1"' + (PV.page >= pages ? ' disabled' : '') + '>Next</button></div>';
    return o;
  };
  var pvSearch = debounce(function () { var a = document.activeElement, pos = a && a.selectionStart; rerender(); var i = $('[data-on="pvQ"]'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) {} } }, 220);
  ON.pvQ = function (el) { PV.q = el.value; PV.page = 1; pvSearch(); };
  ON.pvF = function (el) { PV[el.getAttribute('data-k')] = el.value; PV.page = 1; if (S.route[1] === 'low' && PV.flag !== 'low') { history.replaceState(null, '', '#/products'); } rerender(); };
  ON.pvSel = function (el) { var h = el.getAttribute('data-h'); if (el.checked) PV.sel[h] = 1; else delete PV.sel[h]; rerender(); };
  ON.pvAll = function (el) { var list = pvList().slice((PV.page - 1) * PER, PV.page * PER); list.forEach(function (p) { if (el.checked) PV.sel[p.h] = 1; else delete PV.sel[p.h]; }); rerender(); };
  ON.pvBulkSel = function (el) { PV.bulk = el.value; };
  ACT.pvClear = function () { PV.sel = {}; rerender(); };
  ACT.pvAllBtn = function () { var list = pvList().slice((PV.page - 1) * PER, PV.page * PER), all = list.every(function (p) { return PV.sel[p.h]; }); list.forEach(function (p) { if (all) delete PV.sel[p.h]; else PV.sel[p.h] = 1; }); rerender(); };
  ACT.pvPage = function (el) { PV.page += +el.getAttribute('data-d'); rerender(false); window.scrollTo(0, 0); };
  ACT.pvBulkGo = function () {
    if (!can('bulk')) return; var hs = Object.keys(PV.sel); if (!PV.bulk) return toast('Choose an update first.'); if (!hs.length) return;
    var parts = PV.bulk.split(':'), k = parts[0], v = parts[1];
    hs.forEach(function (h) {
      var p = GG.product(h), base = feedProduct(h); if (!p) return; var patch = {};
      if (k === 'feat') patch.feat = v === '1' ? 1 : null;
      else if (k === 'hidden') patch.hidden = v === '1' ? 1 : null;
      else if (k === 'women') patch.women = (v === '1') === (base.d === 'junior') ? null : v === '1';
      else if (k === 'sale') patch.sale = (v === '1') === !!base.sale ? null : (v === '1' ? 1 : 0);
      else { var occ = p.occ.slice(), i = occ.indexOf(v); if (k === 'occ+' && i === -1) occ.push(v); if (k === 'occ-' && i > -1) occ.splice(i, 1); patch.occ = sameArr(occ, base.occ) ? null : occ; }
      GG.saveOverride(h, patch); tidyOverride(h);
    });
    PV.sel = {}; PV.bulk = ''; rerender(); toast('Updated ' + hs.length + (hs.length === 1 ? ' product' : ' products'));
  };
  function sameArr(a, b) { return a.length === b.length && a.slice().sort().join('|') === b.slice().sort().join('|'); }
  function tidyOverride(h) { var o = GG.overrides(); if (o[h] && !Object.keys(o[h]).length) GG.clearOverride(h); }

  /* ----- product edit drawer ----- */
  ACT.pdOpen = function (el) {
    var p = GG.product(el.getAttribute('data-h')); if (!p) return;
    var sz = {}; p.sz.forEach(function (s) { sz[s.k] = s.a ? 1 : 0; });
    PD = { h: p.h, w: { t: p.t, p: p.p, d: p.d, c: p.c, women: !!p.women, occ: p.occ.slice(), sale: !!p.sale, feat: !!p.feat, hidden: !!p.hidden, sz: sz, im: clone(p.im) }, url: '' };
    openDrawer(pdHTML()); 
  };
  function pdHTML() {
    var p = GG.product(PD.h), base = feedProduct(PD.h), w = PD.w, feedSrc = base.im.map(function (i) { return i.s; });
    var sibs = (p.sib || []).map(GG.product).filter(Boolean);
    return layerHead('Edit product', 'drawerClose') + '<div class="ad-layer-body">' +
      '<label class="ad-fld"><span>Title</span><input type="text" value="' + esc(w.t) + '" data-on="pd" data-k="t"></label>' +
      '<div class="ad-two"><label class="ad-fld"><span>Price</span><input type="number" min="0" step="0.01" inputmode="decimal" value="' + esc(w.p) + '" data-on="pd" data-k="p"></label><div class="ad-fld"><span>Brand</span><p class="ad-static">' + esc(p.b) + '</p></div></div>' +
      (p.cp ? '<p class="ad-muted">Compare-at price in the feed: ' + money(p.cp) + '.</p>' : '') +
      '<div class="ad-fld"><span>Photographs</span><div class="ad-photos">' + w.im.map(function (im, i) {
        return '<div class="ad-photo"><img src="' + esc(GG.img(im.s, 240)) + '" alt="Photo ' + (i + 1) + '" loading="lazy"><em>' + (i === 0 ? 'Main, ' : '') + (feedSrc.indexOf(im.s) > -1 ? 'from the feed' : 'added here') + '</em><span class="ad-udr"><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="pdIm" data-i="' + i + '" data-d="-1" aria-label="Move photo earlier"' + (i === 0 ? ' disabled' : '') + '>' + icon('left') + '</button><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="pdIm" data-i="' + i + '" data-d="1" aria-label="Move photo later"' + (i === w.im.length - 1 ? ' disabled' : '') + '>' + icon('right') + '</button><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="pdIm" data-i="' + i + '" data-d="0" aria-label="Remove photo"' + (w.im.length === 1 ? ' disabled' : '') + '>' + icon('x') + '</button></span></div>';
      }).join('') + '</div><div class="ad-list-row"><input type="url" placeholder="Paste an image address" value="' + esc(PD.url) + '" data-on="pdUrl" aria-label="Image address"><button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="pdImAdd">Add</button></div><label class="ad-btn ad-btn--line ad-btn--s ad-file">Upload a photograph<input type="file" accept="image/*" data-on="pdUpload"></label></div>' +
      '<div class="ad-fld"><span>Sizes and availability</span><div class="ad-sizes">' + p.sz.map(function (s) {
        return '<button type="button" class="ad-size' + (w.sz[s.k] ? ' ad-is-on' : '') + '" role="switch" aria-checked="' + (w.sz[s.k] ? 'true' : 'false') + '" data-act="pdSize" data-k="' + esc(s.k) + '"><b>' + esc(s.l) + '</b>' + (s.s && s.s !== 'waist' ? '<i>' + esc(s.s) + '</i>' : '') + '<em>' + (w.sz[s.k] ? 'In stock' : 'Sold out') + '</em></button>';
      }).join('') + '</div><p class="ad-muted">Tap a size to switch it between in stock and sold out.</p></div>' +
      '<div class="ad-fld"><span>Colour</span><p class="ad-static">' + (p.col.length ? p.col.map(function (c) { return esc(GG.COLORS[c][0]); }).join(' and ') : 'Not detected from the title') + '</p><p class="ad-muted">Each colour is its own product in the store’s feed. ' + (sibs.length ? 'Other colours of this piece:' : 'No other colours of this piece were found.') + '</p>' +
      (sibs.length ? '<div class="ad-sibs">' + sibs.map(function (s) { return '<button type="button" class="ad-sib" data-act="pdOpen" data-h="' + esc(s.h) + '">' + thumb(s) + '<span>' + esc(s.t) + '</span></button>'; }).join('') + '</div>' : '') + '</div>' +
      '<h3 class="ad-h3">Collections</h3><div class="ad-two"><label class="ad-fld"><span>Age group</span><select data-on="pd" data-k="d">' + opt('tween', 'Tween', w.d) + opt('junior', 'Juniors', w.d) + opt('all', 'All ages', w.d) + '</select></label><label class="ad-fld"><span>Category</span><select data-on="pd" data-k="c">' + Object.keys(GG.CATS).map(function (k) { return opt(k, GG.CATS[k], w.c); }).join('') + '</select></label></div>' +
      sw(w.women, 'pdFlag', 'Show in Women’s', 'data-k="women"') +
      '<div class="ad-fld"><span>Occasions</span><div class="ad-checks">' + OCC_EDIT.map(function (k) { var on = w.occ.indexOf(k) > -1; return '<button type="button" class="ad-check' + (on ? ' ad-is-on' : '') + '" aria-pressed="' + on + '" data-act="pdOcc" data-k="' + k + '">' + esc(GG.OCCS[k]) + '</button>'; }).join('') + '</div></div>' +
      '<div class="ad-switches">' + sw(w.sale, 'pdFlag', 'In the Sale collection', 'data-k="sale"') + sw(w.feat, 'pdFlag', 'Featured product', 'data-k="feat"') + sw(w.hidden, 'pdFlag', 'Hide from the website', 'data-k="hidden"') + '</div>' +
      '</div><div class="ad-layer-foot"><button type="button" class="ad-btn ad-btn--quiet" data-act="pdReset"' + (p.edited ? '' : ' disabled') + '>Reset to feed</button><span class="ad-grow"></span><button type="button" class="ad-btn ad-btn--quiet" data-act="drawerClose">Cancel</button><button type="button" class="ad-btn ad-btn--hot" data-act="pdSave">Save</button></div>';
  }
  function pdRedraw() { var b = $('#ad-drawer .ad-layer-body'), y = b ? b.scrollTop : 0; $('#ad-drawer .ad-layer-panel').innerHTML = pdHTML(); var nb = $('#ad-drawer .ad-layer-body'); if (nb) nb.scrollTop = y; }
  ON.pd = function (el) { var k = el.getAttribute('data-k'); PD.w[k] = k === 'p' ? el.value : el.value; };
  ON.pdUrl = function (el) { PD.url = el.value; };
  ON.pdUpload = function (el) { fileToDataURL(el.files[0], 1000, function (url, w, h) { PD.w.im.push({ s: url, w: w, h: h }); pdRedraw(); }); };
  ACT.pdIm = function (el) { var i = +el.getAttribute('data-i'), d = +el.getAttribute('data-d'); if (d === 0) { if (PD.w.im.length > 1) PD.w.im.splice(i, 1); } else move(PD.w.im, i, d); pdRedraw(); };
  ACT.pdImAdd = function () { var u = PD.url.trim(); if (!/^https?:\/\/\S+\.\S+/.test(u)) return toast('Paste a full image address that starts with https://'); PD.w.im.push({ s: u, w: 1000, h: 1250 }); PD.url = ''; pdRedraw(); };
  ACT.pdSize = function (el) { var k = el.getAttribute('data-k'); PD.w.sz[k] = PD.w.sz[k] ? 0 : 1; pdRedraw(); };
  ACT.pdOcc = function (el) { var k = el.getAttribute('data-k'), i = PD.w.occ.indexOf(k); if (i > -1) PD.w.occ.splice(i, 1); else PD.w.occ.push(k); pdRedraw(); };
  ACT.pdFlag = function (el) { var k = el.getAttribute('data-k'); PD.w[k] = !PD.w[k]; pdRedraw(); };
  ACT.pdSave = function () {
    var base = feedProduct(PD.h), w = PD.w, price = parseFloat(w.p);
    if (!String(w.t).trim()) return toast('Give the product a title.');
    if (isNaN(price) || price < 0) return toast('Enter a price, for example 42 or 42.50.');
    var szDiff = {}, any = false; base.sz.forEach(function (s) { if ((s.a ? 1 : 0) !== w.sz[s.k]) { szDiff[s.k] = w.sz[s.k]; any = true; } });
    var imSame = w.im.length === base.im.length && w.im.every(function (im, i) { return im.s === base.im[i].s; });
    var ok = GG.saveOverride(PD.h, {
      t: w.t.trim() !== base.t ? w.t.trim() : null, p: price !== base.p ? price : null,
      d: w.d !== base.d ? w.d : null, c: w.c !== base.c ? w.c : null,
      women: w.women !== (base.d === 'junior') ? w.women : null,
      occ: sameArr(w.occ, base.occ) ? null : w.occ.slice(),
      sale: w.sale !== !!base.sale ? (w.sale ? 1 : 0) : null,
      feat: w.feat ? 1 : null, hidden: w.hidden ? 1 : null,
      sz: any ? szDiff : null, im: imSame ? null : w.im
    });
    tidyOverride(PD.h);
    if (GG.read(GG.K.prod, {})[PD.h] === undefined && !isUnchanged(PD.h, w, base, any, imSame)) { toast('This browser’s storage is full. Remove an uploaded photo and try again.'); return; }
    closeLayer('ad-drawer'); rerender(); toast('Saved');
  };
  function isUnchanged(h, w, base, any, imSame) { return w.t.trim() === base.t && parseFloat(w.p) === base.p && w.d === base.d && w.c === base.c && w.women === (base.d === 'junior') && sameArr(w.occ, base.occ) && w.sale === !!base.sale && !w.feat && !w.hidden && !any && imSame; }
  ACT.pdReset = function () { GG.clearOverride(PD.h); closeLayer('ad-drawer'); rerender(); toast('Reset to the feed'); };

  /* =====================================================================
     HOTSPOT EDITOR (shared by the outfit builder and lookbooks)
     model: { img, spots:[{h,x,y}], active:handle|null, allowAdd:bool, q:'' , onChange:fn }
     ===================================================================== */
  function spotterHTML(m) {
    var placed = m.spots.filter(function (s) { return s.x != null; }).length;
    return '<div class="ad-spotter"><div class="ad-spot-col"><div class="ad-spot-stage" data-stage>' +
      '<img src="' + esc(GG.img(m.img, 1000)) + '" alt="Photograph being tagged" draggable="false">' +
      m.spots.map(function (s, i) { return s.x == null ? '' : '<button type="button" class="ad-dot' + (m.active === s.h ? ' ad-is-on' : '') + '" style="left:' + s.x + '%;top:' + s.y + '%" data-dot="' + i + '" aria-label="Hotspot ' + (i + 1) + ', ' + esc((GG.product(s.h) || {}).t || s.h) + '. Drag or use the arrow keys to move.">' + (i + 1) + '</button>'; }).join('') +
      '</div><p class="ad-muted">' + (m.spots.length ? 'Choose a piece in the list, then tap the photo where it appears. Drag a dot to adjust it.' : 'Add a product to start tagging.') + '</p></div>' +
      '<div class="ad-spot-list"><p class="ad-spot-count"><b>' + placed + ' of ' + m.spots.length + '</b> pieces placed</p>' + m.spots.map(function (s, i) {
        var p = GG.product(s.h);
        return '<div class="ad-spot-row' + (m.active === s.h ? ' ad-is-on' : '') + '"><span class="ad-spot-n">' + (i + 1) + '</span>' + thumb(p) + '<div class="ad-grow"><b>' + esc(p ? p.t : s.h) + '</b><span>' + (s.x == null ? 'Not placed yet' : 'Placed') + '</span></div>' +
          '<button type="button" class="ad-btn ad-btn--line ad-btn--s" data-sp="pick" data-i="' + i + '">' + (s.x == null ? 'Place' : 'Move') + '</button>' +
          (m.allowAdd ? '<button type="button" class="ad-iconbtn ad-iconbtn--s" data-sp="rm" data-i="' + i + '" aria-label="Remove ' + esc(p ? p.t : s.h) + '">' + icon('x') + '</button>' : (s.x != null ? '<button type="button" class="ad-iconbtn ad-iconbtn--s" data-sp="clear" data-i="' + i + '" aria-label="Remove hotspot for ' + esc(p ? p.t : s.h) + '">' + icon('x') + '</button>' : '')) + '</div>';
      }).join('') +
      (m.spots.length && placed < m.spots.length ? '<button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-sp="auto">Place the rest for me</button>' : '') +
      (m.allowAdd ? '<label class="ad-fld"><span>Tag a product</span><input type="search" placeholder="Search by name or brand" value="' + esc(m.q || '') + '" data-sp-q autocomplete="off"></label><div class="ad-results" data-sp-results>' + spotResults(m) + '</div>' : '') +
      '</div></div>';
  }
  function spotResults(m) {
    if (!m.q) return '';
    var r = searchProducts(m.q, 5).filter(function (p) { return !m.spots.some(function (s) { return s.h === p.h; }); });
    return r.length ? r.map(function (p) { return '<button type="button" class="ad-result" data-sp="add" data-h="' + esc(p.h) + '">' + thumb(p) + '<span><b>' + esc(p.t) + '</b><em>' + esc(p.b) + ', ' + money(p.p) + '</em></span><i>Tag</i></button>'; }).join('') : '<p class="ad-empty">No products match that search.</p>';
  }
  function mountSpotter(root, m) {
    if (!root) return;
    function draw() { root.innerHTML = spotterHTML(m); }
    function changed() { if (m.onChange) m.onChange(); }
    function pct(e, stage) { var r = stage.getBoundingClientRect(); return [Math.max(2, Math.min(98, (e.clientX - r.left) / r.width * 100)), Math.max(2, Math.min(98, (e.clientY - r.top) / r.height * 100))].map(function (v) { return Math.round(v * 10) / 10; }); }
    if (root._spot) { root._spot.m = m; draw(); return; }
    root._spot = { m: m }; draw();
    var drag = null;
    root.addEventListener('pointerdown', function (e) {
      var d = e.target.closest('[data-dot]'); if (!d) return;
      var mm = root._spot.m; drag = { i: +d.getAttribute('data-dot'), el: d, moved: false }; mm.active = mm.spots[drag.i].h;
      try { d.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault();
    });
    root.addEventListener('pointermove', function (e) {
      if (!drag) return; var mm = root._spot.m, st = root.querySelector('[data-stage]'), p = pct(e, st);
      mm.spots[drag.i].x = p[0]; mm.spots[drag.i].y = p[1]; drag.el.style.left = p[0] + '%'; drag.el.style.top = p[1] + '%'; drag.moved = true;
    });
    function end() { if (!drag) return; var was = drag; drag = null; if (was.moved) { changed(); } root.innerHTML = spotterHTML(root._spot.m); }
    root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
    root.addEventListener('click', function (e) {
      var mm = root._spot.m, b = e.target.closest('[data-sp]');
      if (b) {
        var k = b.getAttribute('data-sp'), i = +b.getAttribute('data-i');
        if (k === 'pick') mm.active = mm.spots[i].h;
        else if (k === 'clear') { mm.spots[i].x = null; mm.spots[i].y = null; mm.active = mm.spots[i].h; changed(); }
        else if (k === 'rm') { mm.spots.splice(i, 1); mm.active = null; changed(); }
        else if (k === 'add') { mm.spots.push({ h: b.getAttribute('data-h'), x: null, y: null }); mm.active = b.getAttribute('data-h'); mm.q = ''; changed(); }
        else if (k === 'auto') { var un = mm.spots.filter(function (s) { return s.x == null; }); un.forEach(function (s, n) { s.x = 50; s.y = Math.round((n + 1) / (un.length + 1) * 100); }); changed(); }
        draw(); return;
      }
      if (e.target.closest('[data-dot]')) return;
      var st = e.target.closest('[data-stage]'); if (!st) return;
      var target = mm.spots.filter(function (s) { return s.h === mm.active; })[0] || mm.spots.filter(function (s) { return s.x == null; })[0];
      if (!target) return;
      var p = pct(e, st); target.x = p[0]; target.y = p[1];
      var next = mm.spots.filter(function (s) { return s.x == null; })[0]; mm.active = next ? next.h : target.h;
      changed(); draw();
    });
    root.addEventListener('keydown', function (e) {
      var d = e.target.closest('[data-dot]'); if (!d) return; var mm = root._spot.m, s = mm.spots[+d.getAttribute('data-dot')], step = e.shiftKey ? 5 : 1;
      var dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0, dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
      if (!dx && !dy) return; e.preventDefault();
      s.x = Math.max(2, Math.min(98, s.x + dx)); s.y = Math.max(2, Math.min(98, s.y + dy)); d.style.left = s.x + '%'; d.style.top = s.y + '%'; changed();
    });
    root.addEventListener('input', function (e) {
      if (!e.target.matches('[data-sp-q]')) return; var mm = root._spot.m; mm.q = e.target.value;
      var r = root.querySelector('[data-sp-results]'); if (r) r.innerHTML = spotResults(mm);
    });
  }
  // what shoppers see: photo with pulsing hotspots + the pieces and their sizes
  function shopperView(o) {
    var ps = o.items.map(function (it) { return GG.product(it.h); }).filter(Boolean), total = sum(ps.map(function (p) { return p.p; }));
    return '<div class="ad-shop"><div class="ad-shop-photo"><img src="' + esc(GG.img(o.img, 1000)) + '" alt="' + esc(o.name || 'Outfit') + '">' + o.items.map(function (it, i) { return it.x == null ? '' : '<span class="ad-pulse" style="left:' + it.x + '%;top:' + it.y + '%" title="' + esc((GG.product(it.h) || {}).t || '') + '">' + (i + 1) + '</span>'; }).join('') + '</div>' +
      '<div class="ad-shop-info"><p class="ad-shop-occ">' + esc(GG.OCCS[o.occ] || '') + (o.dept ? ', ' + esc(deptName(o.dept)) : '') + '</p><h3>' + esc(o.name || 'Untitled outfit') + '</h3>' +
      ps.map(function (p, i) {
        return '<div class="ad-shop-item"><span class="ad-spot-n">' + (i + 1) + '</span>' + thumb(p) + '<div class="ad-grow"><b>' + esc(p.t) + '</b><span>' + esc(p.b) + ', ' + money(p.p) + '</span><div class="ad-shop-sizes">' + p.sz.map(function (s) { return '<span class="' + (s.a ? '' : 'ad-is-out') + '">' + esc(s.l) + '</span>'; }).join('') + '</div></div></div>';
      }).join('') + '<div class="ad-shop-total"><span>Whole outfit</span><b>' + money(total) + '</b></div><button type="button" class="ad-btn ad-btn--hot" disabled>Add the outfit to bag</button><p class="ad-muted">Shoppers pick a size for each piece, then add one piece or the whole outfit.</p></div></div>';
  }

  /* =====================================================================
     OUTFIT BUILDER
     ===================================================================== */
  var OB = null, OCC_OUT = ['gameday', 'school', 'vacation', 'special', 'casual', 'seasonal'];
  var PAPERS = [['#FFD3E4', 'Soft pink'], ['#D9CCFF', 'Lavender'], ['#FFE27A', 'Sun'], ['#BDEBEC', 'Teal tint'], ['#FF2E93', 'Hot pink'], ['#D90429', 'Cherry'], ['#FFF6EA', 'Cream'], ['#000000', 'Black']];
  function saveOutfitList(list) { var ok = GG.saveOutfits(list); if (!ok) toast('This browser’s storage is full, so the outfit was not saved. Use a smaller photograph or delete an old outfit.'); return ok; }
  function arrangeBoard(handles, paper, cb) {
    var W = 900, H = 1125, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var n = handles.length, L = {
      1: [[.5, .5, .74, .74, -3]], 2: [[.40, .33, .60, .50, -4], [.60, .70, .56, .46, 4]],
      3: [[.34, .29, .52, .44, -4], [.68, .52, .50, .42, 4], [.36, .79, .44, .33, -3]],
      4: [[.29, .28, .46, .42, -3], [.71, .30, .46, .42, 3], [.29, .72, .46, .42, 3], [.71, .72, .46, .42, -3]]
    }[n];
    if (!L) { L = []; for (var i = 0; i < n; i++) L.push([i % 2 ? .72 : .28, .19 + Math.floor(i / 2) * .31, .44, .29, i % 2 ? 3 : -3]); }
    var ims = [], left = n;
    function done() {
      x.fillStyle = paper; x.fillRect(0, 0, W, H); var pos = [];
      handles.forEach(function (h, i) {
        var im = ims[i], l = L[i], bw = l[2] * W, bh = l[3] * H, pad = 16, iw, ih;
        if (im) { var s = Math.min((bw - pad * 2) / im.naturalWidth, (bh - pad * 2) / im.naturalHeight); iw = im.naturalWidth * s; ih = im.naturalHeight * s; } else { iw = bw - pad * 2; ih = bh - pad * 2; }
        var cw = iw + pad * 2, ch = ih + pad * 2;
        x.save(); x.translate(l[0] * W, l[1] * H); x.rotate(l[4] * Math.PI / 180);
        x.shadowColor = 'rgba(0,0,0,.28)'; x.shadowBlur = 26; x.shadowOffsetX = 8; x.shadowOffsetY = 14; x.fillStyle = '#fff';
        x.beginPath(); if (x.roundRect) x.roundRect(-cw / 2, -ch / 2, cw, ch, 18); else x.rect(-cw / 2, -ch / 2, cw, ch); x.fill();
        x.shadowColor = 'transparent';
        if (im) x.drawImage(im, -iw / 2, -ih / 2, iw, ih);
        else { x.fillStyle = '#000'; x.font = '600 26px sans-serif'; x.textAlign = 'center'; x.fillText((GG.product(h) || {}).t || h, 0, 0, iw); }
        x.restore(); pos.push([Math.round(l[0] * 1000) / 10, Math.round(l[1] * 1000) / 10]);
      });
      var url; try { url = c.toDataURL('image/jpeg', 0.84); } catch (e) { url = null; }
      cb(url, pos);
    }
    if (!n) return cb(null, []);
    handles.forEach(function (h, i) {
      var p = GG.product(h), im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = function () { ims[i] = im; if (--left === 0) done(); };
      im.onerror = function () { ims[i] = null; if (--left === 0) done(); };
      im.src = p ? GG.img(p.im[0].s, 500) : '';
    });
  }
  function obStart(o, isNew) {
    OB = { o: o, isNew: isNew, step: 1, q: '', deptF: '', mode: /^data:/.test(o.img || '') || !o.img ? (o.img ? 'upload' : 'upload') : 'keep', arrKey: '', busy: false };
    if (isNew) OB.mode = 'upload';
  }
  function obList() {
    var all = GG.outfits(true), pub = can('publish');
    var o = head('Outfit builder', 'Put real pieces together, tag them on a photograph and publish. Published outfits appear on Shop the look and on product pages.', '<a class="ad-btn ad-btn--hot" href="#/outfits/new">Create an outfit</a>');
    o += '<div class="ad-stats"><span><b>' + all.filter(function (x) { return x.status === 'published'; }).length + '</b> published</span><span><b>' + all.filter(function (x) { return x.status !== 'published'; }).length + '</b> drafts</span><span><b>' + all.length + '</b> in total</span></div>';
    OCC_OUT.concat(['other']).forEach(function (occ) {
      var list = all.filter(function (x) { return occ === 'other' ? OCC_OUT.indexOf(x.occ) === -1 : x.occ === occ; }); if (!list.length) return;
      o += '<h2 class="ad-h2">' + esc(occ === 'other' ? 'Other' : GG.OCCS[occ]) + ' <span class="ad-muted">' + list.length + '</span></h2><div class="ad-ogrid">' + list.map(function (x) {
        var missing = x.items.filter(function (it) { var p = GG.product(it.h); return !p || !p.inStock; }).length;
        return '<article class="ad-ocard"><a class="ad-ocard-img" href="#/outfits/edit/' + esc(x.id) + '" style="background:' + esc(x.paper || '#fff') + '"><img src="' + esc(GG.img(x.img, 500)) + '" alt="' + esc(x.name) + '" loading="lazy"></a><div class="ad-ocard-b"><b>' + esc(x.name) + '</b><span>' + esc(deptName(x.dept)) + ', ' + x.items.length + (x.items.length === 1 ? ' piece' : ' pieces') + '</span><span class="ad-flags"><span class="ad-chip ' + (x.status === 'published' ? 'ad-chip--ok' : 'ad-chip--lav') + '">' + (x.status === 'published' ? 'Published' : 'Draft') + '</span>' + (missing ? '<span class="ad-chip ad-chip--warn">' + missing + ' sold out</span>' : '') + '</span>' +
          '<div class="ad-ocard-acts"><a class="ad-btn ad-btn--line ad-btn--s" href="#/outfits/edit/' + esc(x.id) + '">Edit</a><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="obDup" data-id="' + esc(x.id) + '">Duplicate</button><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="obPub" data-id="' + esc(x.id) + '"' + (pub ? '' : ' disabled') + '>' + (x.status === 'published' ? 'Unpublish' : 'Publish') + '</button><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="obDel" data-id="' + esc(x.id) + '">Delete</button></div></div></article>';
      }).join('') + '</div>';
    });
    return o;
  }
  var OB_STEPS = ['Photograph', 'Pieces', 'Hotspots', 'Details and preview'];
  function obBuilder() {
    var o = OB.o, s = OB.step, body = '';
    if (s === 1) {
      body = '<div class="ad-modes" role="radiogroup" aria-label="Where the photograph comes from">' + [['upload', 'Upload a lifestyle photograph', 'A photo from a shoot, the store or your phone.'], ['library', 'Choose from the photo library', 'Photographs already on the website.'], ['arrange', 'Arrange product photos', 'No photo yet? We lay out the pieces you pick on coloured paper.']].concat(OB.mode === 'keep' ? [['keep', 'Keep the current photograph', 'Leave this outfit’s picture as it is.']] : []).map(function (m) {
        return '<button type="button" role="radio" aria-checked="' + (OB.mode === m[0]) + '" class="ad-mode' + (OB.mode === m[0] ? ' ad-is-on' : '') + '" data-act="obMode" data-mode="' + m[0] + '"><b>' + m[1] + '</b><span>' + m[2] + '</span></button>';
      }).join('') + '</div>';
      if (OB.mode === 'upload') body += '<div class="ad-drop"><label class="ad-btn ad-btn--hot ad-file">Choose a photograph<input type="file" accept="image/*" data-on="obUpload"></label><p class="ad-muted">JPG, PNG or WebP. It is resized for the web automatically.</p></div>';
      if (OB.mode === 'library') body += '<div class="ad-picks ad-picks--lib">' + SEED.library.map(function (u) { return '<button type="button" class="ad-pick' + (o.img === u ? ' ad-is-on' : '') + '" aria-pressed="' + (o.img === u) + '" data-act="obLib" data-u="' + u + '"><img src="' + u + '" alt="" loading="lazy"></button>'; }).join('') + '</div>';
      if (OB.mode === 'arrange') body += '<div class="ad-fld"><span>Paper colour</span><div class="ad-swatches">' + PAPERS.map(function (p) { return '<button type="button" class="ad-swatch' + ((o.paper || '#FFD3E4') === p[0] ? ' ad-is-on' : '') + '" style="background:' + p[0] + '" aria-label="' + p[1] + '" aria-pressed="' + ((o.paper || '#FFD3E4') === p[0]) + '" data-act="obPaper" data-c="' + p[0] + '"></button>'; }).join('') + '</div></div><p class="ad-note">Pick the pieces in the next step. Their product photos are arranged for you and each piece gets its hotspot automatically.</p>';
      if (o.img && OB.mode !== 'arrange') body += '<div class="ad-current"><img src="' + esc(GG.img(o.img, 700)) + '" alt="Current photograph"></div>';
    } else if (s === 2) {
      var res = searchProducts(OB.q, 12, OB.deptF).filter(function (p) { return !o.items.some(function (it) { return it.h === p.h; }); });
      body = '<div class="ad-pieces"><div><div class="ad-filters"><label class="ad-fld ad-fld--grow"><span>Find a piece</span><input type="search" placeholder="Search by name or brand" value="' + esc(OB.q) + '" data-on="obQ" autocomplete="off"></label><label class="ad-fld"><span>Age group</span><select data-on="obDeptF">' + opt('', 'All', OB.deptF) + opt('tween', 'Tween', OB.deptF) + opt('junior', 'Juniors', OB.deptF) + '</select></label></div>' +
        '<div class="ad-pgrid" id="ad-ob-results">' + obResults(res) + '</div></div>' +
        '<div class="ad-chosen"><h3 class="ad-h3">In this outfit <span class="ad-muted">' + o.items.length + ' of 6</span></h3>' + (o.items.length ? o.items.map(function (it, i) { var p = GG.product(it.h); return '<div class="ad-list-row ad-list-row--p">' + thumb(p) + '<div class="ad-grow"><b>' + esc(p ? p.t : it.h) + '</b><span>' + (p ? esc(p.b) + ', ' + money(p.p) + ', ' + (p.inStock ? p.left + ' sizes in stock' : 'sold out') : 'No longer in the feed') + '</span></div>' + upDownRm('obItem', i, o.items.length, p ? p.t : 'piece') + '</div>'; }).join('') : '<p class="ad-empty">Add at least one piece. Two to four reads best.</p>') + '</div></div>';
    } else if (s === 3) {
      body = OB.busy ? '<p class="ad-empty">Arranging the product photos.</p>' : (o.img ? '<div id="ad-ob-spot"></div>' + (OB.mode === 'arrange' ? '<p class="ad-mt"><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="obRearrange">Arrange the photos again</button></p>' : '') : '<p class="ad-empty">Go back and add a photograph first.</p>');
    } else {
      body = '<div class="ad-details"><div class="ad-details-form"><label class="ad-fld"><span>Outfit name</span><input type="text" value="' + esc(o.name || '') + '" placeholder="For example, First bell" data-on="obField" data-k="name"></label>' +
        '<div class="ad-two"><label class="ad-fld"><span>Occasion</span><select data-on="obField" data-k="occ">' + OCC_OUT.map(function (k) { return opt(k, GG.OCCS[k], o.occ); }).join('') + '</select></label><label class="ad-fld"><span>Age group</span><select data-on="obField" data-k="dept">' + opt('tween', 'Tween', o.dept) + opt('junior', 'Juniors', o.dept) + '</select></label></div>' +
        (can('publish') ? '' : lockNote('You can save this as a draft. A manager or owner publishes it.')) + '</div>' +
        '<div><h3 class="ad-h3">How shoppers will see it</h3><div id="ad-ob-preview">' + shopperView(o) + '</div></div></div>';
    }
    return head(OB.isNew ? 'Create an outfit' : 'Edit outfit', esc(o.name || 'Four steps: photograph, pieces, hotspots, then preview and publish.'), '<a class="ad-btn ad-btn--quiet" href="#/outfits">Back to outfits</a>') +
      '<ol class="ad-steps">' + OB_STEPS.map(function (t, i) { return '<li class="' + (s === i + 1 ? 'ad-is-on' : s > i + 1 ? 'ad-is-done' : '') + '"><button type="button" data-act="obStep" data-step="' + (i + 1) + '"' + (s === i + 1 ? ' aria-current="step"' : '') + '><span>' + (i + 1) + '</span>' + t + '</button></li>'; }).join('') + '</ol>' +
      '<div class="ad-panel ad-ob-body">' + body + '</div>' +
      '<div class="ad-ob-foot"><button type="button" class="ad-btn ad-btn--quiet" data-act="obBack"' + (s === 1 ? ' disabled' : '') + '>Back</button><span class="ad-grow"></span>' +
      (s < 4 ? '<button type="button" class="ad-btn ad-btn--hot" data-act="obNext">Next: ' + OB_STEPS[s].toLowerCase() + '</button>' : '<button type="button" class="ad-btn ad-btn--line" data-act="obSave" data-status="draft">Save draft</button><button type="button" class="ad-btn ad-btn--hot" data-act="obSave" data-status="published"' + (can('publish') ? '' : ' disabled') + '>Publish</button>') + '</div>';
  }
  function obResults(res) {
    return res.length ? res.map(function (p) { return '<button type="button" class="ad-pcard" data-act="obAdd" data-h="' + esc(p.h) + '"><img src="' + esc(GG.img(p.im[0].s, 240)) + '" alt="" loading="lazy"><b>' + esc(p.t) + '</b><span>' + money(p.p) + ', ' + (p.inStock ? p.left + ' sizes' : 'sold out') + '</span><i>Add</i></button>'; }).join('') : '<p class="ad-empty">No pieces match. Try another search.</p>';
  }
  V.outfits = function () {
    var r = S.route;
    if (r[1] === 'new') { if (!OB || !OB.isNew) obStart({ id: uid('outfit'), name: '', occ: 'school', dept: 'tween', img: '', paper: '#FFD3E4', items: [], status: 'draft' }, true); return obBuilder(); }
    if (r[1] === 'edit') { var ex = GG.outfit(r[2]); if (!ex) return head('Outfit builder', 'That outfit no longer exists.', '<a class="ad-btn ad-btn--line" href="#/outfits">Back to outfits</a>'); if (!OB || OB.o.id !== ex.id || OB.isNew) obStart(clone(ex), false); return obBuilder(); }
    OB = null; return obList();
  };
  V.outfits.after = function () {
    if (OB && OB.step === 3 && OB.o.img && !OB.busy) mountSpotter($('#ad-ob-spot'), { img: OB.o.img, spots: OB.o.items, active: (OB.o.items.filter(function (i) { return i.x == null; })[0] || {}).h || null, allowAdd: false });
  };
  function obArrange(then) {
    var o = OB.o, key = o.items.map(function (i) { return i.h; }).join('|') + o.paper;
    OB.busy = true; rerender();
    arrangeBoard(o.items.map(function (i) { return i.h; }), o.paper || '#FFD3E4', function (url, pos) {
      OB.busy = false;
      if (!url) { toast('The product photos could not be arranged in this browser. Upload a photograph instead.'); OB.step = 1; rerender(); return; }
      o.img = url; o.items.forEach(function (it, i) { it.x = pos[i][0]; it.y = pos[i][1]; }); OB.arrKey = key; if (then) then(); rerender();
    });
  }
  ON.obUpload = function (el) { fileToDataURL(el.files[0], 1100, function (url) { OB.o.img = url; rerender(); toast('Photograph added'); }); };
  ON.obQ = debounce(function (el) { OB.q = el.value; var r = $('#ad-ob-results'); if (r) r.innerHTML = obResults(searchProducts(OB.q, 12, OB.deptF).filter(function (p) { return !OB.o.items.some(function (it) { return it.h === p.h; }); })); }, 160);
  ON.obDeptF = function (el) { OB.deptF = el.value; rerender(); };
  ON.obField = function (el) { OB.o[el.getAttribute('data-k')] = el.value; var pv = $('#ad-ob-preview'); if (pv) pv.innerHTML = shopperView(OB.o); };
  ACT.obMode = function (el) { OB.mode = el.getAttribute('data-mode'); rerender(); };
  ACT.obLib = function (el) { OB.o.img = el.getAttribute('data-u'); rerender(); };
  ACT.obPaper = function (el) { OB.o.paper = el.getAttribute('data-c'); rerender(); };
  ACT.obAdd = function (el) { if (OB.o.items.length >= 6) return toast('An outfit holds up to six pieces.'); OB.o.items.push({ h: el.getAttribute('data-h'), x: null, y: null }); rerender(); };
  ACT.obItem = function (el) { var i = +el.getAttribute('data-i'), d = +el.getAttribute('data-d'); if (d === 0) OB.o.items.splice(i, 1); else move(OB.o.items, i, d); rerender(); };
  ACT.obRearrange = function () { obArrange(); };
  function obCanLeave(step) {
    var o = OB.o;
    if (step === 1 && OB.mode !== 'arrange' && !o.img) { toast(OB.mode === 'library' ? 'Choose a photograph from the library.' : 'Choose a photograph to upload.'); return false; }
    if (step === 2 && !o.items.length) { toast('Add at least one piece to the outfit.'); return false; }
    if (step === 3 && o.items.some(function (i) { return i.x == null; })) { toast('Place a hotspot for each piece, or use “Place the rest for me”.'); return false; }
    return true;
  }
  function obGo(step) {
    var o = OB.o;
    if (step === 3 && OB.mode === 'arrange') { var key = o.items.map(function (i) { return i.h; }).join('|') + o.paper; if (key !== OB.arrKey) { OB.step = 3; return obArrange(); } }
    OB.step = step; rerender(false); window.scrollTo(0, 0);
  }
  ACT.obNext = function () { if (obCanLeave(OB.step)) obGo(OB.step + 1); };
  ACT.obBack = function () { if (OB.step > 1) obGo(OB.step - 1); };
  ACT.obStep = function (el) { var t = +el.getAttribute('data-step'); if (t <= OB.step) return obGo(t); for (var s = OB.step; s < t; s++) if (!obCanLeave(s)) return; obGo(t); };
  ACT.obSave = function (el) {
    var o = OB.o, status = el.getAttribute('data-status');
    if (!String(o.name).trim()) return toast('Give the outfit a name.');
    if (status === 'published' && !can('publish')) return toast('A manager or owner publishes outfits.');
    if (!o.img || !o.items.length || o.items.some(function (i) { return i.x == null; })) return toast('Finish the photograph, pieces and hotspots first.');
    o.name = o.name.trim(); o.status = status; delete o.seed;
    var list = GG.outfits(true), i = -1; list.forEach(function (x, n) { if (x.id === o.id) i = n; });
    if (i > -1) list[i] = clone(o); else list.unshift(clone(o));
    if (!saveOutfitList(list)) return;
    OB = null; location.hash = '#/outfits'; toast(status === 'published' ? 'Published' : 'Draft saved');
  };
  ACT.obDup = function (el) { var list = GG.outfits(true), x = GG.outfit(el.getAttribute('data-id')); if (!x) return; var c = clone(x); c.id = uid('outfit'); c.name = x.name + ' (copy)'; c.status = 'draft'; delete c.seed; list.unshift(c); if (saveOutfitList(list)) { rerender(); toast('Duplicated as a draft'); } };
  ACT.obPub = function (el) { if (!can('publish')) return; var list = GG.outfits(true), id = el.getAttribute('data-id'), now = ''; list.forEach(function (x) { if (x.id === id) { x.status = x.status === 'published' ? 'draft' : 'published'; now = x.status; } }); if (saveOutfitList(list)) { rerender(); toast(now === 'published' ? 'Published' : 'Unpublished'); } };
  ACT.obDel = function (el) { var id = el.getAttribute('data-id'), x = GG.outfit(id); if (!x || !window.confirm('Delete “' + x.name + '”? This cannot be undone.')) return; if (saveOutfitList(GG.outfits(true).filter(function (y) { return y.id !== id; }))) { rerender(); toast('Deleted'); } };

  /* =====================================================================
     LOOKBOOKS
     ===================================================================== */
  var LB = null;
  function saveBookList(list) { var ok = GG.saveBooks(list); if (!ok) toast('This browser’s storage is full, so the lookbook was not saved. Remove an uploaded photo and try again.'); return ok; }
  function lbPersist() {
    var list = GG.books(true), i = -1; list.forEach(function (x, n) { if (x.id === LB.b.id) i = n; });
    var c = clone(LB.b); delete c.seed; c.pages.forEach(function (p) { p.spots = p.spots.filter(function (s) { return s.x != null; }); });
    if (i > -1) list[i] = c; else list.unshift(c);
    var ok = saveBookList(list); var s = $('#ad-lb-saved'); if (s && ok) { s.textContent = 'Saved ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
    return ok;
  }
  function lbList() {
    var all = GG.books(true), pub = can('publish');
    var o = head('Lookbooks', 'Seasonal lookbooks made from your outfits and photographs. Reorder pages by dragging, tag the pieces, then publish. No code involved.', '<button type="button" class="ad-btn ad-btn--hot" data-act="lbNew">Create a lookbook</button>');
    o += all.length ? '<div class="ad-bgrid">' + all.map(function (b) {
      var cover = b.pages[0];
      return '<article class="ad-bcard"><a class="ad-bcard-img" href="#/lookbooks/edit/' + esc(b.id) + '">' + (cover ? '<img src="' + esc(GG.img(cover.img, 500)) + '" alt="' + esc(b.title) + '" loading="lazy">' : '<span>No pages yet</span>') + '</a><div class="ad-bcard-b"><b>' + esc(b.title) + '</b><span>' + esc(b.season || '') + (b.season ? ', ' : '') + b.pages.length + (b.pages.length === 1 ? ' page' : ' pages') + '</span><span class="ad-flags"><span class="ad-chip ' + (b.status === 'published' ? 'ad-chip--ok' : 'ad-chip--lav') + '">' + (b.status === 'published' ? 'Published' : 'Draft') + '</span></span>' +
        '<div class="ad-ocard-acts"><a class="ad-btn ad-btn--line ad-btn--s" href="#/lookbooks/edit/' + esc(b.id) + '">Edit</a><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="lbPreview" data-id="' + esc(b.id) + '"' + (b.pages.length ? '' : ' disabled') + '>Preview</button><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="lbPub" data-id="' + esc(b.id) + '"' + (pub ? '' : ' disabled') + '>' + (b.status === 'published' ? 'Unpublish' : 'Publish') + '</button><button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="lbDel" data-id="' + esc(b.id) + '">Delete</button></div></div></article>';
    }).join('') + '</div>' : '<p class="ad-empty">No lookbooks yet. Create one to get started.</p>';
    return o + (pub ? '' : lockNote('You can build and edit lookbooks. A manager or owner publishes them.'));
  }
  function lbEditor() {
    var b = LB.b, pg = b.pages[LB.sel], pub = can('publish');
    var o = head('Edit lookbook', 'Changes save as you go.', '<a class="ad-btn ad-btn--quiet" href="#/lookbooks">Back to lookbooks</a>');
    o += '<div class="ad-panel"><div class="ad-lb-top"><label class="ad-fld ad-fld--grow"><span>Title</span><input type="text" value="' + esc(b.title) + '" data-on="lbField" data-k="title"></label><label class="ad-fld"><span>Season</span><input type="text" value="' + esc(b.season || '') + '" data-on="lbField" data-k="season" placeholder="Spring 2027"></label>' +
      '<div class="ad-lb-state"><span class="ad-chip ' + (b.status === 'published' ? 'ad-chip--ok' : 'ad-chip--lav') + '">' + (b.status === 'published' ? 'Published' : 'Draft') + '</span><span class="ad-muted" id="ad-lb-saved"></span></div>' +
      '<div class="ad-lb-btns"><button type="button" class="ad-btn ad-btn--line" data-act="lbPreview" data-id="' + esc(b.id) + '"' + (b.pages.length ? '' : ' disabled') + '>Preview</button><button type="button" class="ad-btn ad-btn--hot" data-act="lbPubCur"' + (pub ? '' : ' disabled') + '>' + (b.status === 'published' ? 'Unpublish' : 'Publish') + '</button></div></div></div>';
    o += '<div class="ad-panel"><div class="ad-panel-h"><h2>Pages <span class="ad-muted">' + b.pages.length + '</span></h2><button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="lbAdd">Add pages</button></div>' +
      (b.pages.length ? '<p class="ad-muted">Drag a page to reorder it, or use the arrows.</p><ol class="ad-strip" id="ad-lb-strip">' + b.pages.map(function (p, i) {
        return '<li class="ad-strip-i' + (i === LB.sel ? ' ad-is-on' : '') + '" draggable="true" data-i="' + i + '"><button type="button" class="ad-strip-pick" data-act="lbSel" data-i="' + i + '" aria-label="Edit page ' + (i + 1) + '"' + (i === LB.sel ? ' aria-current="true"' : '') + '><img src="' + esc(GG.img(p.img, 260)) + '" alt="" draggable="false" loading="lazy"><span>' + (i + 1) + '</span>' + (p.spots.length ? '<em>' + p.spots.length + ' tagged</em>' : '') + '</button><span class="ad-udr"><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="lbMove" data-i="' + i + '" data-d="-1" aria-label="Move page ' + (i + 1) + ' earlier"' + (i === 0 ? ' disabled' : '') + '>' + icon('left') + '</button><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="lbMove" data-i="' + i + '" data-d="1" aria-label="Move page ' + (i + 1) + ' later"' + (i === b.pages.length - 1 ? ' disabled' : '') + '>' + icon('right') + '</button><button type="button" class="ad-iconbtn ad-iconbtn--s" data-act="lbMove" data-i="' + i + '" data-d="0" aria-label="Remove page ' + (i + 1) + '">' + icon('x') + '</button></span></li>';
      }).join('') + '</ol>' : '<p class="ad-empty">This lookbook has no pages. Add outfits, photographs or product photos.</p>') + '</div>';
    if (pg) o += '<div class="ad-panel"><div class="ad-panel-h"><h2>Page ' + (LB.sel + 1) + '</h2></div><label class="ad-fld"><span>Caption</span><input type="text" value="' + esc(pg.caption || '') + '" data-on="lbCaption" placeholder="A line about this look"></label><h3 class="ad-h3">Tagged products</h3><div id="ad-lb-spot"></div></div>';
    return o;
  }
  V.lookbooks = function () {
    var r = S.route;
    if (r[1] === 'edit') {
      var ex = GG.books(true).filter(function (b) { return b.id === r[2]; })[0];
      if (!ex) return head('Lookbooks', 'That lookbook no longer exists.', '<a class="ad-btn ad-btn--line" href="#/lookbooks">Back to lookbooks</a>');
      if (!LB || LB.b.id !== ex.id) LB = { b: clone(ex), sel: 0 };
      if (LB.sel >= LB.b.pages.length) LB.sel = Math.max(0, LB.b.pages.length - 1);
      return lbEditor();
    }
    LB = null; return lbList();
  };
  V.lookbooks.after = function (main) {
    if (!LB) return; var pg = LB.b.pages[LB.sel];
    if (pg) mountSpotter($('#ad-lb-spot'), { img: pg.img, spots: pg.spots, active: null, allowAdd: true, q: '', onChange: function () { lbPersist(); var em = $('.ad-strip-i.ad-is-on em'); if (em) em.textContent = pg.spots.length + ' tagged'; } });
    var strip = $('#ad-lb-strip'); if (!strip) return; var from = null;
    strip.addEventListener('dragstart', function (e) { var li = e.target.closest('.ad-strip-i'); if (!li) return; from = +li.getAttribute('data-i'); li.classList.add('ad-is-drag'); try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(from)); } catch (x) {} });
    strip.addEventListener('dragover', function (e) { var li = e.target.closest('.ad-strip-i'); if (from == null || !li) return; e.preventDefault(); $$('.ad-is-over', strip).forEach(function (n) { n.classList.remove('ad-is-over'); }); li.classList.add('ad-is-over'); });
    strip.addEventListener('drop', function (e) { var li = e.target.closest('.ad-strip-i'); if (from == null || !li) return; e.preventDefault(); lbReorder(from, +li.getAttribute('data-i')); from = null; });
    strip.addEventListener('dragend', function () { from = null; $$('.ad-is-drag,.ad-is-over', strip).forEach(function (n) { n.classList.remove('ad-is-drag', 'ad-is-over'); }); });
  };
  function lbReorder(from, to) {
    if (from === to) return; var pages = LB.b.pages, cur = pages[LB.sel], x = pages.splice(from, 1)[0]; pages.splice(to, 0, x);
    LB.sel = pages.indexOf(cur); lbPersist(); rerender(); toast('Page moved');
  }
  ON.lbField = debounce(function (el) { LB.b[el.getAttribute('data-k')] = el.value; lbPersist(); }, 300);
  ON.lbCaption = debounce(function (el) { var pg = LB.b.pages[LB.sel]; if (pg) { pg.caption = el.value; lbPersist(); } }, 300);
  ACT.lbSel = function (el) { LB.sel = +el.getAttribute('data-i'); rerender(); };
  ACT.lbMove = function (el) {
    var i = +el.getAttribute('data-i'), d = +el.getAttribute('data-d');
    if (d === 0) { if (!window.confirm('Remove this page from the lookbook?')) return; LB.b.pages.splice(i, 1); if (LB.sel >= LB.b.pages.length) LB.sel = Math.max(0, LB.b.pages.length - 1); lbPersist(); rerender(); return; }
    if (i + d < 0 || i + d >= LB.b.pages.length) return; lbReorder(i, i + d);
  };
  ACT.lbNew = function () {
    openDialog(layerHead('Create a lookbook', 'dialogClose') + '<div class="ad-layer-body"><label class="ad-fld"><span>Title</span><input type="text" id="ad-lb-title" placeholder="The spring issue"></label><label class="ad-fld"><span>Season</span><input type="text" id="ad-lb-season" placeholder="Spring 2027"></label></div><div class="ad-layer-foot"><button type="button" class="ad-btn ad-btn--quiet" data-act="dialogClose">Cancel</button><button type="button" class="ad-btn ad-btn--hot" data-act="lbCreate">Create</button></div>');
    var t = $('#ad-lb-title'); if (t) t.focus();
  };
  ACT.lbCreate = function () {
    var t = $('#ad-lb-title').value.trim(); if (!t) return toast('Give the lookbook a title.');
    var b = { id: uid('book'), title: t, season: $('#ad-lb-season').value.trim(), status: 'draft', pages: [] }, list = GG.books(true); list.unshift(b);
    if (!saveBookList(list)) return; closeLayer('ad-dialog'); LB = { b: clone(b), sel: 0 }; location.hash = '#/lookbooks/edit/' + b.id; toast('Lookbook created');
  };
  ACT.lbPubCur = function () { if (!can('publish')) return; LB.b.status = LB.b.status === 'published' ? 'draft' : 'published'; if (lbPersist()) { rerender(); toast(LB.b.status === 'published' ? 'Published' : 'Unpublished'); } };
  ACT.lbPub = function (el) { if (!can('publish')) return; var id = el.getAttribute('data-id'), list = GG.books(true), now = ''; list.forEach(function (b) { if (b.id === id) { b.status = b.status === 'published' ? 'draft' : 'published'; now = b.status; delete b.seed; } }); if (saveBookList(list)) { rerender(); toast(now === 'published' ? 'Published' : 'Unpublished'); } };
  ACT.lbDel = function (el) { var id = el.getAttribute('data-id'), b = GG.books(true).filter(function (x) { return x.id === id; })[0]; if (!b || !window.confirm('Delete “' + b.title + '”? This cannot be undone.')) return; if (saveBookList(GG.books(true).filter(function (x) { return x.id !== id; }))) { rerender(); toast('Deleted'); } };
  /* add pages */
  var LBA = { tab: 'outfits', q: '' };
  function lbAddHTML() {
    var body = '';
    if (LBA.tab === 'outfits') body = '<div class="ad-picks ad-picks--lib">' + GG.outfits(true).map(function (o) { return '<button type="button" class="ad-pick ad-pick--cap" data-act="lbAddOutfit" data-id="' + esc(o.id) + '"><img src="' + esc(GG.img(o.img, 300)) + '" alt="" loading="lazy"><span>' + esc(o.name) + '</span></button>'; }).join('') + '</div>';
    if (LBA.tab === 'library') body = '<div class="ad-picks ad-picks--lib">' + SEED.library.map(function (u) { return '<button type="button" class="ad-pick" data-act="lbAddImg" data-u="' + u + '"><img src="' + u + '" alt="" loading="lazy"></button>'; }).join('') + '</div>';
    if (LBA.tab === 'products') body = '<label class="ad-fld"><span>Find a product photo</span><input type="search" value="' + esc(LBA.q) + '" placeholder="Search by name or brand" data-on="lbAddQ" autocomplete="off"></label><div class="ad-pgrid" id="ad-lba-results">' + lbAddResults() + '</div>';
    if (LBA.tab === 'upload') body = '<div class="ad-drop"><label class="ad-btn ad-btn--hot ad-file">Choose a photograph<input type="file" accept="image/*" data-on="lbUpload"></label><p class="ad-muted">It is resized for the web automatically.</p></div>';
    return layerHead('Add pages', 'dialogClose') + '<div class="ad-layer-body"><div class="ad-tabs" role="tablist">' + [['outfits', 'Outfits'], ['library', 'Photo library'], ['products', 'Product photos'], ['upload', 'Upload']].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (LBA.tab === t[0]) + '" class="' + (LBA.tab === t[0] ? 'ad-is-on' : '') + '" data-act="lbAddTab" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body + '</div><div class="ad-layer-foot"><span class="ad-grow"></span><button type="button" class="ad-btn ad-btn--hot" data-act="dialogClose">Done</button></div>';
  }
  function lbAddResults() { var r = searchProducts(LBA.q, 12); return r.map(function (p) { return '<button type="button" class="ad-pcard" data-act="lbAddProd" data-h="' + esc(p.h) + '"><img src="' + esc(GG.img(p.im[p.im.length > 1 ? 1 : 0].s, 240)) + '" alt="" loading="lazy"><b>' + esc(p.t) + '</b><span>' + (p.im.length > 1 ? p.im.length + ' photos' : '1 photo') + '</span><i>Add</i></button>'; }).join('') || '<p class="ad-empty">No products match.</p>'; }
  function lbPush(page) { LB.b.pages.push(page); LB.sel = LB.b.pages.length - 1; if (lbPersist()) toast('Page added'); else LB.b.pages.pop(); }
  ACT.lbAdd = function () { LBA = { tab: 'outfits', q: '' }; openDialog(lbAddHTML()); $('#ad-dialog').classList.add('ad-dialog--wide'); };
  ACT.lbAddTab = function (el) { LBA.tab = el.getAttribute('data-tab'); $('#ad-dialog .ad-layer-panel').innerHTML = lbAddHTML(); };
  ACT.lbAddOutfit = function (el) { var o = GG.outfit(el.getAttribute('data-id')); if (!o) return; lbPush({ id: uid('pg'), img: o.img, caption: o.name, spots: clone(o.items) }); el.classList.add('ad-is-on'); };
  ACT.lbAddImg = function (el) { lbPush({ id: uid('pg'), img: el.getAttribute('data-u'), caption: '', spots: [] }); el.classList.add('ad-is-on'); };
  ACT.lbAddProd = function (el) { var p = GG.product(el.getAttribute('data-h')); if (!p) return; var im = p.im[p.im.length > 1 ? 1 : 0]; lbPush({ id: uid('pg'), img: im.s, w: im.w, h: im.h, caption: p.t, spots: [{ h: p.h, x: 50, y: 50 }] }); };
  ON.lbAddQ = debounce(function (el) { LBA.q = el.value; var r = $('#ad-lba-results'); if (r) r.innerHTML = lbAddResults(); }, 160);
  ON.lbUpload = function (el) { fileToDataURL(el.files[0], 1100, function (url, w, h) { lbPush({ id: uid('pg'), img: url, w: w, h: h, caption: '', spots: [] }); }); };
  /* preview */
  var LBP = { id: null, i: 0 };
  function lbPrevHTML() {
    var b = (LB && LB.b.id === LBP.id) ? LB.b : GG.books(true).filter(function (x) { return x.id === LBP.id; })[0]; if (!b) return '';
    var pg = b.pages[LBP.i], spots = pg.spots.filter(function (s) { return s.x != null; });
    return layerHead(b.title, 'dialogClose') + '<div class="ad-layer-body"><p class="ad-muted">' + esc(b.season || '') + (b.season ? ', page ' : 'Page ') + (LBP.i + 1) + ' of ' + b.pages.length + '. This is what shoppers see.</p><div class="ad-shop"><div class="ad-shop-photo"><img src="' + esc(GG.img(pg.img, 1000)) + '" alt="' + esc(pg.caption || '') + '">' + spots.map(function (s, i) { return '<span class="ad-pulse" style="left:' + s.x + '%;top:' + s.y + '%">' + (i + 1) + '</span>'; }).join('') + '</div><div class="ad-shop-info"><p class="ad-lb-cap">' + esc(pg.caption || '') + '</p>' + (spots.length ? spots.map(function (s, i) { var p = GG.product(s.h); return p ? '<div class="ad-shop-item"><span class="ad-spot-n">' + (i + 1) + '</span>' + thumb(p) + '<div class="ad-grow"><b>' + esc(p.t) + '</b><span>' + esc(p.b) + ', ' + money(p.p) + '</span></div></div>' : ''; }).join('') : '<p class="ad-muted">No products tagged on this page.</p>') + '</div></div></div><div class="ad-layer-foot"><button type="button" class="ad-btn ad-btn--line" data-act="lbPrevGo" data-d="-1"' + (LBP.i === 0 ? ' disabled' : '') + '>Previous page</button><span class="ad-grow"></span><button type="button" class="ad-btn ad-btn--line" data-act="lbPrevGo" data-d="1"' + (LBP.i >= b.pages.length - 1 ? ' disabled' : '') + '>Next page</button></div>';
  }
  ACT.lbPreview = function (el) { LBP = { id: el.getAttribute('data-id'), i: 0 }; openDialog(lbPrevHTML()); $('#ad-dialog').classList.add('ad-dialog--wide'); };
  ACT.lbPrevGo = function (el) { LBP.i += +el.getAttribute('data-d'); $('#ad-dialog .ad-layer-panel').innerHTML = lbPrevHTML(); };

  /* =====================================================================
     MARKETING AND PROMOTIONS
     ===================================================================== */
  function mktState() {
    var m = GG.mkt();
    if (!GG.read(GG.K.mkt, null)) {
      m.campaigns = SEED.campaigns.map(function (c) { return { id: c.id, name: c.name, start: isoDay(dayOff(c.start)), end: isoDay(dayOff(c.end)), channel: c.channel, status: c.status, notes: c.notes || '', demo: 1 }; });
      m.social = SEED.social.map(function (s) { return { id: s.id, date: isoDay(dayOff(s.day)), platform: s.platform, caption: s.caption, ref: s.ref, status: s.status, demo: 1 }; });
    }
    return m;
  }
  function mktSave(m, msg) { var ok = GG.saveMkt(m); if (ok && msg) toast(msg); return ok; }
  var MK = { week: 0 };
  var LINKS = [['shop.html?col=sale', 'Sale'], ['shop.html?new=1', 'New arrivals'], ['shop.html?col=christmas', 'Christmas'], ['gameday.html', 'Game day shop'], ['looks.html', 'Shop the look'], ['gift-cards.html', 'Gift cards']];
  var TONES = { hot: ['Hot pink', '#FF2E93', '#000'], cherry: ['Cherry', '#D90429', '#fff'], lav: ['Lavender', '#D9CCFF', '#000'], ink: ['Black', '#000', '#fff'] };
  var MTABS = [['promotions', 'Promotions'], ['campaigns', 'Campaigns'], ['social', 'Social planner'], ['newsletter', 'Newsletter'], ['performance', 'Performance']];
  function tabsNav(base, tabs, cur) { return '<div class="ad-tabs ad-tabs--page" role="tablist">' + tabs.map(function (t) { return '<a role="tab" aria-selected="' + (cur === t[0]) + '" class="' + (cur === t[0] ? 'ad-is-on' : '') + '" href="#/' + base + '/' + t[0] + '">' + t[1] + (t[2] ? ' <b class="ad-count">' + t[2] + '</b>' : '') + '</a>'; }).join('') + '</div>'; }
  function bannerPreview(b) { var t = TONES[b.tone] || TONES.hot; return '<div class="ad-banner-prev" style="background:' + t[1] + ';color:' + t[2] + '">' + (b.text ? esc(b.text) : '<em>Your banner text appears here</em>') + '</div>'; }
  function mktPromotions(m) {
    var b = m.banner, s = m.sale, isCustom = b.href && !LINKS.some(function (l) { return l[0] === b.href; });
    var o = panel('Promotional banner', sw(b.on, 'mkToggle', 'Show the banner under the site header', 'data-path="banner.on"') +
      '<label class="ad-fld"><span>Banner text</span><input type="text" maxlength="90" value="' + esc(b.text) + '" data-on="mk" data-path="banner.text" placeholder="For example, Christmas pajamas are here"></label>' +
      '<div class="ad-two"><label class="ad-fld"><span>Links to</span><select data-on="mk" data-path="banner.href">' + LINKS.map(function (l) { return opt(l[0], l[1], b.href); }).join('') + (isCustom ? opt(b.href, b.href, b.href) : '') + '</select></label>' +
      '<div class="ad-fld"><span>Colour</span><div class="ad-swatches">' + Object.keys(TONES).map(function (k) { return '<button type="button" class="ad-swatch' + (b.tone === k ? ' ad-is-on' : '') + '" style="background:' + TONES[k][1] + '" aria-label="' + TONES[k][0] + '" aria-pressed="' + (b.tone === k) + '" data-act="mkTone" data-tone="' + k + '"></button>'; }).join('') + '</div></div></div>' +
      '<div id="ad-banner-prev">' + bannerPreview(b) + '</div><p class="ad-foot">' + (b.on ? 'The banner is showing on the website now.' : 'The banner is off.') + '</p>');
    o += panel('Sale promotion', sw(s.on, 'mkToggle', 'Show a sale message on the site', 'data-path="sale.on"') +
      '<div class="ad-two"><label class="ad-fld"><span>Sale name</span><input type="text" value="' + esc(s.label) + '" data-on="mk" data-path="sale.label" placeholder="For example, Winter sale"></label><label class="ad-fld"><span>Percent off</span><input type="number" min="0" max="90" step="5" inputmode="numeric" value="' + esc(s.pct || '') + '" data-on="mk" data-path="sale.pct" data-num="1"></label></div>' +
      '<label class="ad-fld"><span>Applies to</span><select data-on="mk" data-path="sale.scope">' + opt('all', 'Everything', s.scope) + opt('tween', 'Tween', s.scope) + opt('junior', 'Juniors', s.scope) + SEASONAL_IDS.map(function (id) { return opt(id, GG.COLLECTIONS[id].title, s.scope); }).join('') + '</select></label>' +
      '<p class="ad-note">This controls the message shoppers see. The discount itself is created in Shopify, which stays in charge of prices and checkout.</p>');
    var missing = SEASONAL_IDS.concat(['sale', 'new', 'best']).filter(function (id) { return m.featured.indexOf(id) === -1; });
    o += panel('Featured collections', '<p class="ad-muted">The order collections are promoted in across the site.</p><div class="ad-list">' + m.featured.map(function (id, i) { var c = GG.COLLECTIONS[id]; if (!c) return ''; return '<div class="ad-list-row ad-list-row--p"><div class="ad-grow"><b>' + esc(c.title) + '</b><span>' + GG.products().filter(c.test).length + ' products</span></div>' + upDownRm('mkFeat', i, m.featured.length, c.title) + '</div>'; }).join('') + '</div>' +
      (missing.length ? '<label class="ad-fld"><span>Add a collection</span><select data-on="mkFeatAdd"><option value="">Choose a collection</option>' + missing.map(function (id) { return opt(id, GG.COLLECTIONS[id].title, ''); }).join('') + '</select></label>' : ''));
    return o;
  }
  function mktCampaigns(m) {
    var start = dayOff(0); start = new Date(start.getTime() - ((start.getDay() + 6) % 7) * DAY); var days = 42, end = new Date(start.getTime() + days * DAY);
    var list = m.campaigns.slice().sort(function (a, b) { return a.start < b.start ? -1 : 1; });
    var weeks = []; for (var w = 0; w < 6; w++) weeks.push(fmtDate(new Date(start.getTime() + w * 7 * DAY)));
    var bars = list.map(function (c) {
      var a = (new Date(c.start + 'T12:00') - start) / DAY, b = (new Date(c.end + 'T12:00') - start) / DAY + 1;
      if (b <= 0 || a >= days) return ''; a = Math.max(0, a); b = Math.min(days, b);
      return '<div class="ad-tl-row"><span class="ad-tl-name">' + esc(c.name) + '</span><div class="ad-tl-track"><i class="ad-tl-bar ad-tl-bar--' + esc(c.status.toLowerCase()) + '" style="left:' + (a / days * 100) + '%;width:' + ((b - a) / days * 100) + '%" data-tip="' + esc('<b>' + esc(c.name) + '</b><span>' + fmtDate(c.start + 'T12:00') + ' to ' + fmtDate(c.end + 'T12:00') + '</span><span>' + esc(c.status) + '</span>') + '" tabindex="0"></i></div></div>';
    }).join('');
    var todayPct = (dayOff(0) - start) / DAY / days * 100;
    return panel('Next six weeks', '<div class="ad-tl"><div class="ad-tl-head"><span></span><div class="ad-tl-weeks">' + weeks.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div></div><div class="ad-tl-body" style="--today:' + todayPct + '%">' + (bars || '<p class="ad-empty">No campaigns in the next six weeks.</p>') + '</div></div>', '<button type="button" class="ad-btn ad-btn--hot ad-btn--s" data-act="mkCampEdit" data-id="">Add a campaign</button>') +
      panel('All campaigns', list.length ? '<div class="ad-tablewrap"><table class="ad-table ad-table--cards"><thead><tr><th>Campaign</th><th>Dates</th><th>Channel</th><th>Status</th><th></th></tr></thead><tbody>' + list.map(function (c) {
        return '<tr><td data-l="Campaign"><b>' + esc(c.name) + '</b>' + (c.demo ? ' ' + demoTag('Sample') : '') + (c.notes ? '<span class="ad-sub">' + esc(c.notes) + '</span>' : '') + '</td><td data-l="Dates">' + fmtDate(c.start + 'T12:00') + ' to ' + fmtDate(c.end + 'T12:00') + '</td><td data-l="Channel">' + esc(c.channel) + '</td><td data-l="Status"><span class="ad-chip">' + esc(c.status) + '</span></td><td class="ad-act"><button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="mkCampEdit" data-id="' + esc(c.id) + '">Edit</button> <button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="mkCampDel" data-id="' + esc(c.id) + '">Delete</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="ad-empty">No campaigns yet.</p>');
  }
  function refThumb(ref) {
    if (!ref) return ''; if (ref.type === 'outfit') { var o = GG.outfit(ref.id); return o ? '<img src="' + esc(GG.img(o.img, 200)) + '" alt="' + esc(o.name) + '" loading="lazy">' : ''; }
    var p = GG.product(ref.id); return p ? '<img src="' + esc(GG.img(p.im[0].s, 200)) + '" alt="' + esc(p.t) + '" loading="lazy">' : '';
  }
  function mktSocial(m) {
    var mon = dayOff(0), today = isoDay(new Date()), cols = ''; mon = new Date(mon.getTime() - ((mon.getDay() + 6) % 7) * DAY + MK.week * 7 * DAY);
    for (var d = 0; d < 7; d++) {
      var day = new Date(mon.getTime() + d * DAY), iso = isoDay(day), posts = m.social.filter(function (s) { return s.date === iso; });
      cols += '<div class="ad-day' + (iso === today ? ' ad-is-today' : '') + '"><div class="ad-day-h"><b>' + day.toLocaleDateString('en-US', { weekday: 'short' }) + '</b><span>' + fmtDate(day) + '</span></div>' + posts.map(function (s) {
        return '<button type="button" class="ad-post" data-act="mkPostEdit" data-id="' + esc(s.id) + '">' + refThumb(s.ref) + '<b>' + esc(s.platform) + '</b><span>' + esc(s.caption) + '</span><em class="ad-chip">' + esc(s.status) + '</em></button>';
      }).join('') + '<button type="button" class="ad-btn ad-btn--quiet ad-btn--s ad-day-add" data-act="mkPostEdit" data-id="" data-date="' + iso + '">Add a post</button></div>';
    }
    return panel('Week of ' + fmtDate(mon), '<div class="ad-week">' + cols + '</div><p class="ad-foot">A planning board only. Nothing is posted to Instagram, Facebook or TikTok from here.</p>', '<div class="ad-seg"><button type="button" data-act="mkWeek" data-d="-1">Earlier</button><button type="button" data-act="mkWeek" data-d="0"' + (MK.week === 0 ? ' class="ad-is-on"' : '') + '>This week</button><button type="button" data-act="mkWeek" data-d="1">Later</button></div>');
  }
  function mktNewsletter(m) {
    var n = m.newsletter;
    return panel('Newsletter connection', '<p><span class="ad-dotstate"></span>Not connected. Signups on the concept site are not sent anywhere yet.</p><div class="ad-two"><label class="ad-fld"><span>Email service</span><select data-on="mk" data-path="newsletter.provider">' + ['Shopify Email', 'Klaviyo', 'Mailchimp'].map(function (p) { return opt(p, p, n.provider); }).join('') + '</select></label><label class="ad-fld"><span>List new signups join</span><input type="text" value="' + esc(n.list) + '" data-on="mk" data-path="newsletter.list"></label></div>' +
      '<label class="ad-fld"><span>Welcome code shown after signup</span><input type="text" value="' + esc(n.welcomeCode) + '" data-on="mk" data-path="newsletter.welcomeCode"></label>' + sw(n.doubleOptIn, 'mkToggle', 'Ask new subscribers to confirm by email', 'data-path="newsletter.doubleOptIn"') +
      '<p class="ad-mt"><button type="button" class="ad-btn ad-btn--line" disabled title="Available once the owners authorize the email service">Connect ' + esc(n.provider) + '</button></p><p class="ad-note">These settings are saved here. The connection itself is made with the email service’s own sign-in once the owners approve it.</p>');
  }
  function mktPerformance() {
    var pf = SEED.performance;
    return (can('sales') ? '<div class="ad-kpis">' + pf.email.map(function (e) { return kpi(e[0] === 'Sent' ? 'Emails sent, last 30 days' : e[0], e[1], ''); }).join('') + '</div><div class="ad-grid2">' + panel('Sales by channel, last 30 days ' + demoTag(), hbars(pf.channels, usd, SEED.stores.gigis.color)) + panel('Newsletter signups, last 30 days ' + demoTag(), chartSlot('g-signups', { type: 'col', labels: dayLabels(30), series: [{ name: 'Signups', values: pf.signups, color: SEED.stores.gigis.color }], fmt: num, h: 200 }, 'Daily newsletter signups, demonstration data')) + '</div>' : lockNote('Marketing results are visible to managers and owners.'));
  }
  V.marketing = function () {
    var tab = S.route[1] || 'promotions', m = mktState(), body = tab === 'campaigns' ? mktCampaigns(m) : tab === 'social' ? mktSocial(m) : tab === 'newsletter' ? mktNewsletter(m) : tab === 'performance' ? mktPerformance() : mktPromotions(m);
    var locked = !can('marketing') && tab !== 'performance';
    return head('Marketing and promotions', 'Banners, sales, campaigns and the social plan, in one place.') + tabsNav('marketing', MTABS, tab) + (locked ? lockNote('You can look, but banners, sales and campaigns are changed by a manager or owner.') + '<fieldset disabled class="ad-fs">' + body + '</fieldset>' : body);
  };
  var mkSaved = debounce(function (m) { mktSave(m); }, 350);
  ON.mk = function (el) {
    if (!can('marketing')) return; var m = mktState(), v = el.value; if (el.getAttribute('data-num')) v = Math.max(0, Math.min(90, parseInt(v, 10) || 0));
    setPath(m, el.getAttribute('data-path'), v); mkSaved(m);
    if (/^banner\./.test(el.getAttribute('data-path'))) { var pv = $('#ad-banner-prev'); if (pv) pv.innerHTML = bannerPreview(m.banner); }
    if (el.tagName === 'SELECT' && el.getAttribute('data-path') === 'newsletter.provider') { mktSave(m); rerender(); }
  };
  ACT.mkToggle = function (el) { if (!can('marketing')) return; var m = mktState(), p = el.getAttribute('data-path'), v = !getPath(m, p); setPath(m, p, v); if (p === 'banner.on' && v && !String(m.banner.text).trim()) { return toast('Write the banner text first.'); } mktSave(m, p === 'banner.on' ? (v ? 'Banner is showing' : 'Banner is off') : 'Saved'); rerender(); };
  ACT.mkTone = function (el) { if (!can('marketing')) return; var m = mktState(); m.banner.tone = el.getAttribute('data-tone'); mktSave(m); rerender(); };
  ACT.mkFeat = function (el) { if (!can('marketing')) return; var m = mktState(), i = +el.getAttribute('data-i'), d = +el.getAttribute('data-d'); if (d === 0) m.featured.splice(i, 1); else move(m.featured, i, d); mktSave(m); rerender(); };
  ON.mkFeatAdd = function (el) { if (!el.value || !can('marketing')) return; var m = mktState(); m.featured.push(el.value); mktSave(m); rerender(); };
  ACT.mkWeek = function (el) { var d = +el.getAttribute('data-d'); MK.week = d === 0 ? 0 : MK.week + d; rerender(); };
  ACT.mkCampEdit = function (el) {
    if (!can('marketing')) return; var m = mktState(), id = el.getAttribute('data-id'), c = m.campaigns.filter(function (x) { return x.id === id; })[0] || { id: '', name: '', start: isoDay(dayOff(1)), end: isoDay(dayOff(7)), channel: 'Email', status: 'Planned', notes: '' };
    openDialog(layerHead(c.id ? 'Edit campaign' : 'Add a campaign', 'dialogClose') + '<div class="ad-layer-body"><input type="hidden" id="ad-c-id" value="' + esc(c.id) + '"><label class="ad-fld"><span>Name</span><input type="text" id="ad-c-name" value="' + esc(c.name) + '"></label><div class="ad-two"><label class="ad-fld"><span>Starts</span><input type="date" id="ad-c-start" value="' + esc(c.start) + '"></label><label class="ad-fld"><span>Ends</span><input type="date" id="ad-c-end" value="' + esc(c.end) + '"></label></div><div class="ad-two"><label class="ad-fld"><span>Channel</span><select id="ad-c-channel">' + ['Email', 'Instagram', 'Facebook', 'TikTok', 'Website banner', 'In store'].map(function (x) { return opt(x, x, c.channel); }).join('') + '</select></label><label class="ad-fld"><span>Status</span><select id="ad-c-status">' + ['Planned', 'Scheduled', 'Live', 'Done'].map(function (x) { return opt(x, x, c.status); }).join('') + '</select></label></div><label class="ad-fld"><span>Notes</span><textarea id="ad-c-notes" rows="3">' + esc(c.notes || '') + '</textarea></label></div><div class="ad-layer-foot"><button type="button" class="ad-btn ad-btn--quiet" data-act="dialogClose">Cancel</button><button type="button" class="ad-btn ad-btn--hot" data-act="mkCampSave">Save campaign</button></div>');
  };
  ACT.mkCampSave = function () {
    var m = mktState(), id = $('#ad-c-id').value, c = { id: id || uid('camp'), name: $('#ad-c-name').value.trim(), start: $('#ad-c-start').value, end: $('#ad-c-end').value, channel: $('#ad-c-channel').value, status: $('#ad-c-status').value, notes: $('#ad-c-notes').value.trim() };
    if (!c.name) return toast('Give the campaign a name.'); if (!c.start || !c.end) return toast('Choose a start and an end date.'); if (c.end < c.start) return toast('The end date is before the start date.');
    var i = -1; m.campaigns.forEach(function (x, n) { if (x.id === id) i = n; }); if (i > -1) m.campaigns[i] = c; else m.campaigns.push(c);
    if (mktSave(m, 'Campaign saved')) { closeLayer('ad-dialog'); rerender(); }
  };
  ACT.mkCampDel = function (el) { if (!can('marketing')) return; var m = mktState(), id = el.getAttribute('data-id'); if (!window.confirm('Delete this campaign?')) return; m.campaigns = m.campaigns.filter(function (x) { return x.id !== id; }); mktSave(m, 'Deleted'); rerender(); };
  var MP = null;
  function postDialog() {
    var s = MP;
    return layerHead(s.id ? 'Edit post' : 'Plan a post', 'dialogClose') + '<div class="ad-layer-body"><div class="ad-two"><label class="ad-fld"><span>Day</span><input type="date" value="' + esc(s.date) + '" data-on="mp" data-k="date"></label><label class="ad-fld"><span>Platform</span><select data-on="mp" data-k="platform">' + ['Instagram', 'Facebook', 'TikTok'].map(function (x) { return opt(x, x, s.platform); }).join('') + '</select></label></div><label class="ad-fld"><span>Caption</span><textarea rows="3" data-on="mp" data-k="caption">' + esc(s.caption) + '</textarea></label><label class="ad-fld"><span>Status</span><select data-on="mp" data-k="status">' + ['Idea', 'Drafted', 'Scheduled', 'Posted'].map(function (x) { return opt(x, x, s.status); }).join('') + '</select></label>' +
      '<div class="ad-fld"><span>Picture</span><div class="ad-postpic">' + (s.ref ? refThumb(s.ref) + '<button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="mpRef" data-type="">Remove picture</button>' : '<span class="ad-muted">No picture chosen.</span>') + '</div><label class="ad-fld"><span>Use an outfit</span><select data-on="mpOutfit"><option value="">Choose an outfit</option>' + GG.outfits(true).map(function (o) { return opt(o.id, o.name, s.ref && s.ref.type === 'outfit' ? s.ref.id : ''); }).join('') + '</select></label><label class="ad-fld"><span>Or find a product</span><input type="search" value="' + esc(s.q || '') + '" placeholder="Search by name or brand" data-on="mpQ" autocomplete="off"></label><div class="ad-results" id="ad-mp-results"></div></div>' +
      '</div><div class="ad-layer-foot">' + (s.id ? '<button type="button" class="ad-btn ad-btn--quiet" data-act="mkPostDel">Delete</button>' : '') + '<span class="ad-grow"></span><button type="button" class="ad-btn ad-btn--quiet" data-act="dialogClose">Cancel</button><button type="button" class="ad-btn ad-btn--hot" data-act="mkPostSave">Save post</button></div>';
  }
  function mpRedraw() { $('#ad-dialog .ad-layer-panel').innerHTML = postDialog(); }
  ACT.mkPostEdit = function (el) { if (!can('marketing')) return; var m = mktState(), id = el.getAttribute('data-id'), s = m.social.filter(function (x) { return x.id === id; })[0]; MP = s ? clone(s) : { id: '', date: el.getAttribute('data-date') || isoDay(new Date()), platform: 'Instagram', caption: '', ref: null, status: 'Idea' }; openDialog(postDialog()); };
  ON.mp = function (el) { MP[el.getAttribute('data-k')] = el.value; };
  ON.mpOutfit = function (el) { MP.ref = el.value ? { type: 'outfit', id: el.value } : null; mpRedraw(); };
  ON.mpQ = debounce(function (el) { MP.q = el.value; var r = $('#ad-mp-results'); if (r) r.innerHTML = MP.q ? (searchProducts(MP.q, 5).map(function (p) { return '<button type="button" class="ad-result" data-act="mpRef" data-type="product" data-id="' + esc(p.h) + '">' + thumb(p) + '<span><b>' + esc(p.t) + '</b><em>' + esc(p.b) + '</em></span><i>Use</i></button>'; }).join('') || '<p class="ad-empty">No products match.</p>') : ''; }, 160);
  ACT.mpRef = function (el) { var t = el.getAttribute('data-type'); MP.ref = t ? { type: t, id: el.getAttribute('data-id') } : null; MP.q = ''; mpRedraw(); };
  ACT.mkPostSave = function () {
    if (!MP.caption.trim()) return toast('Write a caption or a note for the post.'); if (!MP.date) return toast('Choose a day.');
    var m = mktState(), s = { id: MP.id || uid('post'), date: MP.date, platform: MP.platform, caption: MP.caption.trim(), ref: MP.ref, status: MP.status }, i = -1; m.social.forEach(function (x, n) { if (x.id === MP.id) i = n; });
    if (i > -1) m.social[i] = s; else m.social.push(s); if (mktSave(m, 'Post saved')) { closeLayer('ad-dialog'); rerender(); }
  };
  ACT.mkPostDel = function () { var m = mktState(); m.social = m.social.filter(function (x) { return x.id !== MP.id; }); mktSave(m, 'Deleted'); closeLayer('ad-dialog'); rerender(); };

  /* =====================================================================
     CUSTOMERS
     ===================================================================== */
  function templates() { return GG.read(XK.tpl, null) || clone(SEED.templates); }
  function mergeValues(extra) {
    var st = GG.site().store;
    var base = { first_name: 'Anna', product: 'Butter/White Stitch Sweatshirt', size: 'M (10–12)', product_link: 'gigisbham.com/products/…', order_number: 'D0998', store_phone: st.phone, store_address: st.addr1 + ', ' + st.addr2, store_hours: st.hours.map(function (h) { return h[0] + ': ' + h[1]; }).join('\n') };
    Object.keys(extra || {}).forEach(function (k) { if (extra[k]) base[k] = extra[k]; }); return base;
  }
  function fillTpl(text, vals) { return String(text).replace(/\{\{(\w+)\}\}/g, function (m, k) { return vals[k] != null ? vals[k] : m; }); }
  function copyText(t, msg) {
    var done = function () { toast(msg || 'Copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fallbackCopy(t); done(); }); else { fallbackCopy(t); done(); }
  }
  function fallbackCopy(t) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  function srcTag(e) { return e.demo ? demoTag('Sample request') : '<span class="ad-tag ad-tag--live">From the website form</span>'; }
  function statusBtns(kind, e, doneWord) {
    return '<span class="ad-chip ' + (e.status === 'new' ? 'ad-chip--hot' : 'ad-chip--ok') + '">' + (e.status === 'new' ? 'New' : doneWord) + '</span>' +
      '<button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="cuStatus" data-kind="' + kind + '" data-id="' + esc(e.id) + '" data-to="' + (e.status === 'new' ? (kind === 'bis' ? 'done' : 'replied') : 'new') + '">' + (e.status === 'new' ? 'Mark as ' + doneWord.toLowerCase() : 'Reopen') + '</button>';
  }
  function cuInquiries(ib) {
    return ib.inquiries.length ? '<div class="ad-cards">' + ib.inquiries.map(function (e) {
      return '<article class="ad-req"><header><div><b>' + esc(e.name || 'No name given') + '</b><a href="mailto:' + esc(e.email) + '">' + esc(e.email) + '</a></div><span class="ad-muted">' + agoText(e.at) + '</span></header><p class="ad-req-topic">' + esc(e.topic || 'Question') + ' ' + srcTag(e) + '</p><p>' + esc(e.message) + '</p><footer>' + statusBtns('inquiries', e, 'Replied') + '<button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="cuTpl" data-tpl="t-inq" data-name="' + esc(e.name || '') + '">Copy a reply</button></footer></article>';
    }).join('') + '</div>' : '<p class="ad-empty">No questions yet. Messages from the contact form land here.</p>';
  }
  function cuBis(ib) {
    return ib.bis.length ? '<div class="ad-tablewrap"><table class="ad-table ad-table--cards"><thead><tr><th>Product</th><th>Size wanted</th><th>Email</th><th>That size now</th><th>Asked</th><th>Status</th></tr></thead><tbody>' + ib.bis.map(function (e) {
      var p = GG.product(e.h), s = p ? p.sz.filter(function (x) { return x.k === e.k; })[0] : null;
      return '<tr><td class="ad-pcell"><div class="ad-pc">' + thumb(p) + '<div><b>' + esc(p ? p.t : e.h) + '</b><span>' + srcTag(e) + '</span></div></div></td><td data-l="Size wanted">' + esc(e.sizeLabel || e.k) + '</td><td data-l="Email"><a href="mailto:' + esc(e.email) + '">' + esc(e.email) + '</a></td><td data-l="That size now"><span class="ad-chip ' + (s && s.a ? 'ad-chip--ok' : 'ad-chip--out') + '">' + (s && s.a ? 'In stock' : 'Sold out') + '</span></td><td data-l="Asked">' + agoText(e.at) + '</td><td data-l="Status" class="ad-act">' + statusBtns('bis', e, 'Notified') + ' <button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="cuTpl" data-tpl="t-bis" data-product="' + esc(p ? p.t : '') + '" data-size="' + esc(e.sizeLabel || '') + '">Copy the email</button></td></tr>';
    }).join('') + '</tbody></table></div><p class="ad-foot">“That size now” is read from the live feed, so you can see which requests are ready to answer.</p>' : '<p class="ad-empty">No requests yet. Shoppers can ask from any sold-out size on a product page.</p>';
  }
  function cuShopping(ib) {
    return '<p class="ad-note">Outfit help is a proposed feature in this concept, not a service GiGi’s offers today. The form can be switched off in the Website editor.</p>' + (ib.shopping.length ? '<div class="ad-cards">' + ib.shopping.map(function (e) {
      return '<article class="ad-req"><header><div><b>' + esc(e.name || 'No name given') + '</b><a href="mailto:' + esc(e.email) + '">' + esc(e.email) + '</a></div><span class="ad-muted">' + agoText(e.at) + '</span></header><p class="ad-req-topic">' + srcTag(e) + '</p><dl class="ad-dl"><div><dt>Shopping for</dt><dd>' + esc(deptName(e.dept || '')) + '</dd></div><div><dt>Size</dt><dd>' + esc(e.size || '') + '</dd></div><div><dt>Occasion</dt><dd>' + esc(GG.OCCS[e.occasion] || e.occasion || '') + '</dd></div><div><dt>Budget</dt><dd>' + esc(e.budget || '') + '</dd></div></dl>' + (e.notes ? '<p>' + esc(e.notes) + '</p>' : '') + '<footer>' + statusBtns('shopping', e, 'Replied') + '<button type="button" class="ad-btn ad-btn--quiet ad-btn--s" data-act="cuTpl" data-tpl="t-shop" data-name="' + esc(e.name || '') + '" data-size="' + esc(e.size || '') + '">Copy a reply</button><a class="ad-btn ad-btn--quiet ad-btn--s" href="#/outfits/new">Build an outfit</a></footer></article>';
    }).join('') + '</div>' : '<p class="ad-empty">No requests yet.</p>');
  }
  function cuWishlists() {
    var best = bestSellers(8), mine = GG.wish().map(function (w) { return GG.product(w.h); }).filter(Boolean);
    return panel('Most saved pieces ' + demoTag(), '<p class="ad-muted">Counts only. The report never shows which shopper saved what.</p><ol class="ad-plist ad-plist--num">' + best.map(function (p, i) { return '<li>' + thumb(p) + '<div><b>' + esc(p.t) + '</b><span>' + esc(p.b) + ', ' + (p.inStock ? p.left + ' sizes in stock' : 'sold out') + '</span></div><span class="ad-chip">' + (SEED.wishCounts[i] || 10) + ' saves</span></li>'; }).join('') + '</ol>') +
      panel('Saved in this browser', mine.length ? '<p class="ad-muted">Hearts tapped on the concept site from this browser, shown so you can test the report.</p><ul class="ad-plist">' + mine.map(function (p) { return '<li>' + thumb(p) + '<div><b>' + esc(p.t) + '</b><span>' + esc(p.b) + '</span></div><span class="ad-chip">1 save</span></li>'; }).join('') + '</ul>' : '<p class="ad-empty">Nothing saved from this browser yet. Tap a heart on the website and it shows up here.</p>');
  }
  function cuOrders() {
    return panel('Orders ' + demoTag(), ordersTable(demoOrders(), can('sales')) + '<p class="ad-foot">Orders are managed in Shopify. Each row will link straight to that order once the store is connected.</p>', '<button type="button" class="ad-btn ad-btn--quiet ad-btn--s" disabled title="Opens Shopify admin once the store is connected">Open in Shopify admin</button>');
  }
  var TP = { id: null };
  function cuTemplates() {
    var all = templates(); if (!TP.id || !all.some(function (t) { return t.id === TP.id; })) TP.id = all[0].id; var t = all.filter(function (x) { return x.id === TP.id; })[0], vals = mergeValues();
    return '<div class="ad-tpl"><div class="ad-tpl-list">' + all.map(function (x) { return '<button type="button" class="' + (x.id === TP.id ? 'ad-is-on' : '') + '" data-act="tpSel" data-id="' + esc(x.id) + '" aria-pressed="' + (x.id === TP.id) + '">' + esc(x.name) + '</button>'; }).join('') + '</div>' +
      '<div class="ad-panel"><label class="ad-fld"><span>Template name</span><input type="text" value="' + esc(t.name) + '" data-on="tp" data-k="name"></label><label class="ad-fld"><span>Subject</span><input type="text" value="' + esc(t.subject) + '" data-on="tp" data-k="subject"></label><label class="ad-fld"><span>Message</span><textarea rows="10" data-on="tp" data-k="body">' + esc(t.body) + '</textarea></label>' +
      '<p class="ad-muted">Merge tags fill themselves in: ' + Object.keys(vals).map(function (k) { return '<code>{{' + k + '}}</code>'; }).join(' ') + '</p><div class="ad-tpl-acts"><button type="button" class="ad-btn ad-btn--hot" data-act="tpCopy">Copy with sample details</button><button type="button" class="ad-btn ad-btn--quiet" data-act="tpReset">Reset all templates</button></div></div>' +
      '<div class="ad-panel ad-tpl-prev"><h2>Preview</h2><p class="ad-tpl-subj" id="ad-tp-subj">' + esc(fillTpl(t.subject, vals)) + '</p><pre id="ad-tp-body">' + esc(fillTpl(t.body, vals)) + '</pre></div></div>';
  }
  V.customers = function () {
    var tab = S.route[1] || 'inquiries', ib = GG.inbox(), n = function (k) { return ib[k].filter(function (e) { return e.status === 'new'; }).length; };
    var tabs = [['inquiries', 'Questions', n('inquiries')], ['bis', 'Back-in-stock', n('bis')], ['shopping', 'Outfit help', n('shopping')], ['wishlists', 'Wishlists'], ['orders', 'Orders'], ['templates', 'Templates']];
    var body = tab === 'bis' ? cuBis(ib) : tab === 'shopping' ? cuShopping(ib) : tab === 'wishlists' ? cuWishlists() : tab === 'orders' ? cuOrders() : tab === 'templates' ? cuTemplates() : cuInquiries(ib);
    return head('Customers', 'Requests from the website, wishlist trends and the messages you send most.') + tabsNav('customers', tabs, tab) + body;
  };
  ACT.cuStatus = function (el) { var ib = GG.inbox(), kind = el.getAttribute('data-kind'), id = el.getAttribute('data-id'), to = el.getAttribute('data-to'); ib[kind].forEach(function (e) { if (e.id === id) e.status = to; }); GG.saveInbox(ib); rerender(); toast(to === 'new' ? 'Reopened' : to === 'done' ? 'Marked as notified' : 'Marked as replied'); };
  ACT.cuTpl = function (el) {
    var t = templates().filter(function (x) { return x.id === el.getAttribute('data-tpl'); })[0]; if (!t) return;
    var vals = mergeValues({ first_name: (el.getAttribute('data-name') || '').split(' ')[0], product: el.getAttribute('data-product'), size: el.getAttribute('data-size') });
    copyText('Subject: ' + fillTpl(t.subject, vals) + '\n\n' + fillTpl(t.body, vals), 'Copied “' + t.name + '”');
  };
  ACT.tpSel = function (el) { TP.id = el.getAttribute('data-id'); rerender(); };
  ON.tp = debounce(function (el) {
    var all = templates(), t = all.filter(function (x) { return x.id === TP.id; })[0]; if (!t) return; t[el.getAttribute('data-k')] = el.value; GG.write(XK.tpl, all);
    var vals = mergeValues(), s = $('#ad-tp-subj'), b = $('#ad-tp-body'); if (s) s.textContent = fillTpl(t.subject, vals); if (b) b.textContent = fillTpl(t.body, vals);
    if (el.getAttribute('data-k') === 'name') { var btn = $('.ad-tpl-list .ad-is-on'); if (btn) btn.textContent = el.value; }
  }, 250);
  ACT.tpCopy = function () { var t = templates().filter(function (x) { return x.id === TP.id; })[0], vals = mergeValues(); copyText('Subject: ' + fillTpl(t.subject, vals) + '\n\n' + fillTpl(t.body, vals), 'Copied'); };
  ACT.tpReset = function () { if (!window.confirm('Put all templates back to the originals?')) return; GG.write(XK.tpl, null); try { localStorage.removeItem(XK.tpl); } catch (e) {} rerender(); toast('Templates reset'); };

  /* =====================================================================
     STAFF, SETTINGS, DEMO RESET
     ===================================================================== */
  function staffList() { return GG.read(XK.stafflist, null) || clone(SEED.staff); }
  function staffPanel() {
    var list = staffList(), edit = can('staff');
    return panel('Staff and access ' + demoTag('Sample staff'), (edit ? '' : lockNote('Only an owner changes who has access.')) + '<div class="ad-tablewrap"><table class="ad-table ad-table--cards"><thead><tr><th>Person</th><th>Role</th><th>GiGi’s</th><th>The Lili Pad</th><th>Last active</th></tr></thead><tbody>' + list.map(function (s, i) {
      return '<tr><td data-l="Person"><b>' + esc(s.name) + '</b></td><td data-l="Role">' + (edit ? '<select data-on="stRole" data-i="' + i + '" aria-label="Role for ' + esc(s.name) + '">' + ['owner', 'manager', 'associate'].map(function (r) { return opt(r, SEED.staffRoles[r].label, s.role); }).join('') + '</select>' : esc(SEED.staffRoles[s.role].label)) + '</td>' +
        ['gigis', 'lili'].map(function (k) { var on = s.stores.indexOf(k) > -1; return '<td data-l="' + (k === 'gigis' ? 'GiGi’s' : 'The Lili Pad') + '">' + (edit ? '<input type="checkbox" data-on="stStore" data-i="' + i + '" data-store="' + k + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(s.name) + ' can open ' + (k === 'gigis' ? 'GiGi’s' : 'The Lili Pad') + '">' : (on ? 'Yes' : 'No')) + '</td>'; }).join('') + '<td data-l="Last active">' + (s.last === 0 ? 'Today' : s.last === 1 ? 'Yesterday' : s.last + ' days ago') + '</td></tr>';
    }).join('') + '</tbody></table></div><p class="ad-foot">One sign-in works for both stores. Each person only sees the stores ticked here, and each store keeps its own products, content and promotions.</p>') +
      panel('What each role can do', '<div class="ad-tablewrap"><table class="ad-table ad-table--perm"><thead><tr><th>Permission</th><th>Owner</th><th>Manager</th><th>Sales associate</th></tr></thead><tbody>' + SEED.permissions.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th>' + [1, 2, 3].map(function (c) { return '<td>' + (r[c] ? '<span class="ad-yes">' + icon('check') + '<span class="ad-sr">Yes</span></span>' : '<span class="ad-no">No</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>');
  }
  ON.stRole = function (el) { if (!can('staff')) return; var l = staffList(); l[+el.getAttribute('data-i')].role = el.value; GG.write(XK.stafflist, l); toast('Access updated'); };
  ON.stStore = function (el) { if (!can('staff')) return; var l = staffList(), s = l[+el.getAttribute('data-i')], k = el.getAttribute('data-store'), i = s.stores.indexOf(k); if (el.checked && i === -1) s.stores.push(k); if (!el.checked && i > -1) s.stores.splice(i, 1); GG.write(XK.stafflist, l); toast('Access updated'); };
  function resetPanel() {
    return panel('Demo reset', '<p>Clears everything changed in this demonstration from this browser: website edits, product edits, outfits and lookbooks you made, banners, requests, demo orders, the bag and wishlist. The site goes back to how it was first shown.</p>' + (can('reset') ? '<button type="button" class="ad-btn ad-btn--line" data-act="demoReset">Reset the demonstration</button>' : lockNote('Only an owner resets the demonstration.')));
  }
  ACT.demoReset = function () {
    if (!can('reset') || !window.confirm('Reset the whole demonstration in this browser?')) return;
    var keys = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('ggb_') === 0 && k !== GG.K.staff) keys.push(k); }
    keys.forEach(function (k) { localStorage.removeItem(k); });
    ED = null; OB = null; LB = null; PV.sel = {}; S.store = 'gigis'; seedInboxOnce(); location.hash = '#/overview'; render(); toast('Demonstration reset');
  };
  V.settings = function () {
    return head('Settings', 'The Shopify connection, staff access and the demo reset.') + panel('Shopify connection', connectCard('gigis') + '<p class="ad-foot">Shopify keeps running products, inventory, customer accounts, orders and checkout. This dashboard reads from it and sends edits back through an approved connection.</p>') + staffPanel() + resetPanel();
  };

  /* =====================================================================
     THE LILI PAD (separate store: its own catalog, content and promotions)
     ===================================================================== */
  function liliSite() { return GG.read(XK.lsite, null) || clone(SEED.lili.site); }
  function liliMkt() { return GG.read(XK.lmkt, null) || { banner: clone(SEED.lili.banner) }; }
  function liliLow() { return LP.products.filter(function (p) { return p.left <= 1; }); }
  function lpThumb(p) { return p.im ? '<img class="ad-thumb" src="' + esc(GG.img(p.im, 160)) + '" alt="" loading="lazy" width="56" height="70">' : '<span class="ad-thumb ad-thumb--none"></span>'; }
  function separateNote() { return '<p class="ad-note">You are managing The Lili Pad. It is a separate store with its own products, website and promotions. Nothing here changes GiGi’s.</p>'; }
  V.lili_overview = function () {
    var st = SEED.stores.lili, low = liliLow();
    var o = head('The Lili Pad', fmtDate(new Date(), true) + '. <span class="ad-inline-state"><span class="ad-dotstate"></span>Shopify is not connected yet. Sales figures are demonstration data, products are a sample of the store’s live feed.</span>') + separateNote();
    o += can('sales') ? '<div class="ad-kpis">' + storeKpis(st) + '</div>' : lockNote('Sales totals are visible to managers and owners.');
    o += '<div class="ad-grid2">';
    if (can('sales')) o += panel('Online sales, last 30 days ' + demoTag(), chartSlot('l-sales', { type: 'col', labels: dayLabels(30), series: [{ name: 'Sales', values: st.sales, color: st.color }], fmt: usd }, 'Daily online sales for The Lili Pad, demonstration data'), '', 'ad-span2');
    o += panel('Recent orders ' + demoTag(), '<div class="ad-tablewrap"><table class="ad-table ad-table--cards"><thead><tr><th>Order</th><th>Customer</th>' + (can('sales') ? '<th class="ad-r">Total</th>' : '') + '<th>Delivery</th><th>Status</th><th>When</th></tr></thead><tbody>' + SEED.liliOrders.map(function (x) { return '<tr><td data-l="Order"><b>' + esc(x.id) + '</b></td><td data-l="Customer">' + esc(x.who) + '</td>' + (can('sales') ? '<td data-l="Total" class="ad-r">' + money(x.total) + '</td>' : '') + '<td data-l="Delivery">' + esc(x.ship) + '</td><td data-l="Status"><span class="ad-chip">' + esc(x.status) + '</span></td><td data-l="When">' + agoText(Date.now() - x.ago * DAY) + '</td></tr>'; }).join('') + '</tbody></table></div>', '', 'ad-span2');
    o += panel('Low-stock alerts ' + realTag('From the live feed sample'), '<p class="ad-big">' + low.length + ' <span>of ' + LP.products.length + ' sampled products are down to one size or sold out</span></p><ul class="ad-plist">' + low.slice(0, 5).map(function (p) { return '<li>' + lpThumb(p) + '<div><b>' + esc(p.t) + '</b><span>' + esc(p.b) + '</span></div><span class="ad-chip ' + (p.left ? 'ad-chip--warn' : 'ad-chip--out') + '">' + (p.left ? p.left + ' of ' + p.of + ' sizes left' : 'Sold out') + '</span></li>'; }).join('') + '</ul>', '<a class="ad-link" href="#/products">All products</a>');
    o += panel('Upcoming campaigns ' + demoTag(), '<ul class="ad-rows">' + SEED.liliCampaigns.map(function (c) { return '<li><div><b>' + esc(c.name) + '</b><span>' + fmtDate(dayOff(c.start)) + ' to ' + fmtDate(dayOff(c.end)) + ', ' + esc(c.channel) + '</span></div><span class="ad-chip">' + esc(c.status) + '</span></li>'; }).join('') + '</ul>');
    return o + '</div>';
  };
  var LPV = { q: '', page: 1 };
  V.lili_products = function () {
    var q = LPV.q.trim().toLowerCase(), list = LP.products.filter(function (p) { return !q || (p.t + ' ' + p.b).toLowerCase().indexOf(q) > -1; });
    return head('Products, The Lili Pad', 'A sample of ' + LP.products.length + ' products from The Lili Pad’s own live feed. This catalog is separate from GiGi’s.') + separateNote() +
      '<div class="ad-filters"><label class="ad-fld ad-fld--grow"><span>Search</span><input type="search" value="' + esc(LPV.q) + '" placeholder="Name or brand" data-on="lpQ" autocomplete="off"></label></div><p class="ad-count-line">' + list.length + ' products</p>' +
      (list.length ? '<div class="ad-tablewrap"><table class="ad-table ad-table--cards ad-table--prod"><thead><tr><th>Product</th><th>Brand</th><th class="ad-r">Price</th><th>Stock</th><th></th></tr></thead><tbody>' + list.map(function (p) { return '<tr><td class="ad-pcell"><div class="ad-pc">' + lpThumb(p) + '<div><b>' + esc(p.t) + '</b></div></div></td><td data-l="Brand">' + esc(p.b) + '</td><td data-l="Price" class="ad-r">' + money(p.p) + '</td><td data-l="Stock"><span class="ad-chip ' + (p.left === 0 ? 'ad-chip--out' : p.left <= 1 ? 'ad-chip--warn' : '') + '">' + (p.left === 0 ? 'Sold out' : p.left + ' of ' + p.of + ' sizes') + '</span></td><td class="ad-act"><button type="button" class="ad-btn ad-btn--line ad-btn--s" disabled title="Editing opens once The Lili Pad’s Shopify is connected">Edit</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="ad-empty">No products match.</p>');
  };
  ON.lpQ = debounce(function (el) { LPV.q = el.value; var pos = el.selectionStart; rerender(); var i = $('[data-on="lpQ"]'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) {} } }, 220);
  V.lili_website = function () {
    var s = liliSite();
    return head('Website content, The Lili Pad', 'The Lili Pad’s own announcement and homepage copy.') + separateNote() + panel('Homepage', '<label class="ad-fld"><span>Announcement bar</span><input type="text" value="' + esc(s.announce) + '" data-on="lpSite" data-k="announce"></label><label class="ad-fld"><span>Headline</span><input type="text" value="' + esc(s.headline) + '" data-on="lpSite" data-k="headline"></label><label class="ad-fld"><span>Supporting line</span><textarea rows="3" data-on="lpSite" data-k="sub">' + esc(s.sub) + '</textarea></label><p class="ad-foot" id="ad-lp-saved">Saved separately from GiGi’s. The Lili Pad’s storefront is its own concept, so there is no preview in this demonstration.</p>');
  };
  ON.lpSite = debounce(function (el) { var s = liliSite(); s[el.getAttribute('data-k')] = el.value; GG.write(XK.lsite, s); var n = $('#ad-lp-saved'); if (n) n.textContent = 'Saved for The Lili Pad at ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '. GiGi’s is unchanged.'; }, 300);
  V.lili_marketing = function () {
    var m = liliMkt(), b = m.banner, locked = !can('marketing');
    var body = panel('Promotional banner', sw(b.on, 'lpBannerOn', 'Show the banner on The Lili Pad’s site') + '<label class="ad-fld"><span>Banner text</span><input type="text" value="' + esc(b.text) + '" data-on="lpBanner" maxlength="90"></label><div id="ad-banner-prev">' + bannerPreview(b) + '</div>') +
      panel('Campaigns ' + demoTag(), '<ul class="ad-rows">' + SEED.liliCampaigns.map(function (c) { return '<li><div><b>' + esc(c.name) + '</b><span>' + fmtDate(dayOff(c.start)) + ' to ' + fmtDate(dayOff(c.end)) + ', ' + esc(c.channel) + '</span></div><span class="ad-chip">' + esc(c.status) + '</span></li>'; }).join('') + '</ul>');
    return head('Promotions, The Lili Pad', 'Banners and campaigns for The Lili Pad only.') + separateNote() + (locked ? lockNote('Promotions are changed by a manager or owner.') + '<fieldset disabled class="ad-fs">' + body + '</fieldset>' : body);
  };
  ACT.lpBannerOn = function () { if (!can('marketing')) return; var m = liliMkt(); m.banner.on = !m.banner.on; GG.write(XK.lmkt, m); rerender(); toast(m.banner.on ? 'Banner is showing for The Lili Pad' : 'Banner is off'); };
  ON.lpBanner = debounce(function (el) { if (!can('marketing')) return; var m = liliMkt(); m.banner.text = el.value; GG.write(XK.lmkt, m); var pv = $('#ad-banner-prev'); if (pv) pv.innerHTML = bannerPreview(m.banner); }, 250);
  V.lili_settings = function () { return head('Settings, The Lili Pad', 'This store’s own Shopify connection.') + panel('Shopify connection', connectCard('lili')) + resetPanel(); };

  /* =====================================================================
     BOTH STORES
     ===================================================================== */
  V.both_overview = function () {
    var g = SEED.stores.gigis, l = SEED.stores.lili, both = g.sales.map(function (v, i) { return v + l.sales[i]; });
    var s7 = sum(both.slice(-7)), p7 = sum(both.slice(-14, -7)), o7 = sum(g.orders.slice(-7)) + sum(l.orders.slice(-7));
    var o = head('Both stores', 'A combined view for the owners. Each store still has its own Shopify, products, customers and website. <span class="ad-inline-state"><span class="ad-dotstate"></span>Demonstration data until both stores are connected.</span>');
    if (!can('sales')) return o + lockNote('Combined sales are visible to managers and owners.') + '<div class="ad-grid2">' + panel('', connectCard('gigis')) + panel('', connectCard('lili')) + '</div>';
    o += '<div class="ad-kpis">' + kpi('Combined online sales, last 7 days', usd(s7), delta(s7, p7)) + kpi('Combined orders, last 7 days', num(o7), '') + kpi('GiGi’s share of sales', Math.round(sum(g.sales.slice(-7)) / s7 * 100) + '%', usd(sum(g.sales.slice(-7)))) + kpi('The Lili Pad share of sales', Math.round(sum(l.sales.slice(-7)) / s7 * 100) + '%', usd(sum(l.sales.slice(-7)))) + '</div>';
    o += panel('Online sales by store, last 30 days ' + demoTag(), chartSlot('b-sales', { type: 'line', labels: dayLabels(30), series: [{ name: 'GiGi’s Bham', values: g.sales, color: g.color }, { name: 'The Lili Pad', values: l.sales, color: l.color }], fmt: usd, h: 260 }, 'Daily online sales for each store, demonstration data'));
    o += '<div class="ad-grid2">' + ['gigis', 'lili'].map(function (k) {
      var st = SEED.stores[k];
      return panel('<span class="ad-swdot" style="background:' + st.color + '"></span>' + esc(st.name) + ' ' + demoTag(), '<div class="ad-kpis ad-kpis--2">' + kpi('Sales, 7 days', usd(sum(st.sales.slice(-7))), '', false) + kpi('Orders, 7 days', num(sum(st.orders.slice(-7))), '', false) + kpi('Visits, 7 days', num(sum(st.sessions.slice(-7))), '', false) + kpi('Visitors who bought', st.conversion + '%', '', false) + '</div><h3 class="ad-h3">Most viewed pages</h3>' + hbars(st.pages.slice(0, 4), num, st.color) + '<p class="ad-mt"><button type="button" class="ad-btn ad-btn--line ad-btn--s" data-act="store" data-store="' + k + '">Open ' + esc(st.short) + '</button></p>');
    }).join('') + '</div>';
    return o;
  };
  V.both_staff = function () { return head('Staff and access', 'One sign-in, two stores. Choose who can open which store and what they can do there.') + staffPanel(); };
  V.both_settings = function () { return head('Connections', 'Each store is connected on its own.') + '<div class="ad-grid2">' + panel('', connectCard('gigis')) + panel('', connectCard('lili')) + '</div><p class="ad-note">The combined report adds the two stores’ totals together after each one is read separately. Inventory, customers and orders are never merged.</p>' + resetPanel(); };

  /* ---------- boot ---------- */
  (function boot() {
    var qs = new URLSearchParams(location.search), r = qs.get('role'), st = qs.get('store');
    if (r && SEED.staffRoles[r]) { S.staff = { role: r, person: SEED.staffRoles[r].person }; GG.write(GG.K.staff, S.staff); }   // demo deep link, e.g. admin.html?role=owner#/outfits
    if (st && NAV[st]) { S.store = st; GG.write(XK.store, st); }
    if (!NAV[S.store]) S.store = 'gigis';
    seedInboxOnce(); renderGate(); render();
  })();
})();
