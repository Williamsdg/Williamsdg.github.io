/* Patio 44 concept: the staff dashboard. Works on the draft copy of the site in this browser;
   Publish copies the draft over what the public pages show. Sold-out switches and emergency
   closures skip the draft and go live at once, because that is how a restaurant needs them to work. */
(function () {
  'use strict';
  window.P44_ADMIN_PAGE = true;
  var P = window.P44, V = window.P44_V, PH = window.P44_PHOTOS, SEED = P.SEED, H = V._, esc = H.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $('[data-view]');
  var ui = { sec: 'overview', aloc: '', menu: 'dinner', mq: '', loctab: 'hattiesburg', inbox: 'board', ctab: 'home', cal: null, kind: 'event' };
  var SECTIONS = [['overview', 'Overview'], ['menu', 'Menus'], ['specials', 'Daily specials'], ['locations', 'Locations & hours'], ['inquiries', 'Events & catering'], ['content', 'Website content'], ['analytics', 'Analytics'], ['team', 'Team & roles']];
  var STATUSES = [['new', 'New'], ['contacted', 'Contacted'], ['awaiting', 'Awaiting response'], ['confirmed', 'Confirmed'], ['completed', 'Completed'], ['declined', 'Declined']];
  var KIND = { event: 'Private dining', catering: 'Catering', contact: 'Message', careers: 'Application', newsletter: 'Newsletter' };

  /* ---------- helpers ---------- */
  function D() { return P.draft(); }
  function role() { return P.role(); }
  function can(x) { return role().can.indexOf(x) >= 0; }
  function scopeLoc() { return role().scope === 'one' ? P.doc().roleLoc : ui.aloc; }
  function toast(m) { var t = $('[data-toast]'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 3000); }
  function get(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function set(o, path, v) { var ks = path.split('.'), last = ks.pop(), t = ks.reduce(function (a, k) { if (a[k] == null) a[k] = {}; return a[k]; }, o); t[last] = v; }
  function thumb(key, cls) {
    if (!key) return '<span class="th th-none ' + (cls || '') + '">No photo</span>';
    if (/^data:/.test(key)) return '<img class="th ' + (cls || '') + '" src="' + key + '" alt="">';
    var m = PH[key]; return m ? '<img class="th ' + (cls || '') + '" src="img/' + key + '-480.webp" alt="" loading="lazy" style="object-position:' + m.fx + '% ' + m.fy + '%">' : '';
  }
  function locName(id) { return SEED.locations[id] ? D().locations[id].name : id; }
  function locList(arr) { return arr && arr.length ? arr.map(locName).join(', ') : 'All locations'; }
  function ago(t) { var s = Math.max(0, (Date.now() - t) / 1000); if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' hr ago'; return Math.floor(s / 86400) + ' d ago'; }
  function pairsText(a) { return (a || []).map(function (p) { return p[0] + ': ' + p[1]; }).join('\n'); }
  function parsePairs(t) { return String(t || '').split('\n').map(function (l) { var m = /^(.*?)[:\s]\s*\$?(\d+(?:\.\d+)?)\s*$/.exec(l.trim()); return m ? [m[1].trim().replace(/:$/, ''), +m[2]] : null; }).filter(Boolean); }
  function fld(label, inner, cls, hint) { return '<label class="f ' + (cls || '') + '"><span>' + label + '</span>' + inner + (hint ? '<small>' + hint + '</small>' : '') + '</label>'; }
  /* a bound input: data-bind is a path into the draft; change events write it */
  function inp(path, o) {
    o = o || {}; var v = get(D(), path), t = o.type || 'text', a = ' data-bind="' + path + '"' + (o.dt ? ' data-type="' + o.dt + '"' : '') + (o.instant ? ' data-instant="1"' : '') + (o.attr || '');
    if (t === 'textarea') return '<textarea' + a + ' rows="' + (o.rows || 3) + '">' + esc(o.dt === 'pairs' ? pairsText(v) : (v == null ? '' : v)) + '</textarea>';
    if (t === 'select') return '<select' + a + '>' + o.opts.map(function (x) { var val = Array.isArray(x) ? x[0] : x, lab = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(val) + '"' + (String(v == null ? '' : v) === String(val) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join('') + '</select>';
    if (t === 'checkbox') return '<input type="checkbox"' + a + (v ? ' checked' : '') + '>';
    return '<input type="' + t + '"' + a + ' value="' + esc(v == null ? '' : v) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '>';
  }
  function locChecks(path) {
    var v = get(D(), path) || [];
    return '<span class="checks" role="group" aria-label="Locations">' + SEED.order.map(function (id) { return '<label><input type="checkbox" data-bind="' + path + '" data-type="set" value="' + id + '"' + (v.indexOf(id) >= 0 ? ' checked' : '') + '> ' + esc(locName(id)) + '</label>'; }).join('') + '</span>';
  }
  function dayChecks(path) {
    var v = get(D(), path) || [], N = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return '<span class="checks" role="group" aria-label="Days">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<label><input type="checkbox" data-bind="' + path + '" data-type="numset" value="' + d + '"' + (v.indexOf(d) >= 0 ? ' checked' : '') + '> ' + N[d] + '</label>'; }).join('') + '</span>';
  }
  function photoField(path, label) { var v = get(D(), path); return '<div class="f photo-f"><span>' + (label || 'Photograph') + '</span><div class="photo-row">' + thumb(v) + '<button type="button" class="b" data-pick="' + path + '">' + (v ? 'Change photo' : 'Choose or upload') + '</button>' + (v ? '<button type="button" class="b b-quiet" data-clear="' + path + '">Remove</button>' : '') + '</div></div>'; }
  function badge(t, k) { return '<span class="bd bd-' + (k || 'n') + '">' + t + '</span>'; }
  function head(t, sub, actions) { return '<div class="vh"><div><h2>' + t + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="vh-a">' + actions + '</div>' : '') + '</div>'; }
  function locked(what) { return '<div class="card locked"><h3>Not part of this role</h3><p>' + esc(role().name) + ' cannot change ' + what + '. Switch roles at the bottom of the menu to see how each one works.</p></div>'; }

  /* ---------- sample inquiries (clearly fictional) ---------- */
  function seedSamples() {
    var doc = P.doc(); if (doc.seeded) return;
    var t = P.ct(), d = function (n) { return P.addDays(t.iso, n); };
    var S = [
      { type: 'event', name: 'Sample: Whitfield rehearsal dinner', email: 'sample.guest1@example.com', phone: '(601) 555-0101', loc: 'hattiesburg', kind: 'Rehearsal dinner', date: d(41), time: '18:30', guests: '42', budget: '$2,500 to $5,000', notes: 'Both families, a few toasts, would love the patio if the weather holds.', status: 'new' },
      { type: 'event', name: 'Sample: Gulf Coast Realtors holiday party', email: 'sample.guest2@example.com', phone: '(228) 555-0102', loc: 'biloxi', kind: 'Holiday party', date: d(12), time: '19:00', guests: '85', budget: 'Over $5,000', notes: 'Annual awards after dinner. Need a microphone.', status: 'contacted', staff: 'Events manager', follow: d(2) },
      { type: 'event', name: 'Sample: Dr. Okafor retirement', email: 'sample.guest3@example.com', phone: '(228) 555-0103', loc: 'gulfport', kind: 'Graduation or retirement', date: d(20), time: '18:00', guests: '30', budget: '$1,000 to $2,500', notes: '', status: 'confirmed', staff: 'Gulfport manager' },
      { type: 'catering', name: 'Sample: Pine Belt Pediatrics staff lunch', email: 'sample.guest4@example.com', phone: '(601) 555-0104', loc: 'hattiesburg', kind: 'Corporate', date: d(6), guests: '25', service: 'Delivery', notes: 'Two vegetarians. Deliver by 11:30.', status: 'awaiting', staff: 'Hattiesburg manager', follow: d(1) },
      { type: 'catering', name: 'Sample: Marsh family reunion', email: 'sample.guest5@example.com', phone: '(228) 555-0105', loc: 'gulfport', kind: 'Family gathering', date: d(27), guests: '60', service: 'Pickup', notes: 'Asked about gouda grits by the pan.', status: 'new' },
      { type: 'contact', name: 'Sample: thank-you note', email: 'sample.guest6@example.com', phone: '(228) 555-0106', loc: 'biloxi', kind: 'General inquiry', notes: 'Our server on Friday was wonderful. Please pass it along.', status: 'new' }
    ];
    S.forEach(function (o, i) { o.id = P.uid('inq'); o.at = Date.now() - (i + 1) * 5400000; o.sample = true; o.notesLog = []; o.staff = o.staff || ''; o.follow = o.follow || ''; doc.inquiries.push(o); });
    doc.seeded = true; P.save(true);
  }

  /* ---------- chrome ---------- */
  /* Redraws the frame around the view. Nothing is replaced unless it changed: swapping a button out
     between mousedown and mouseup (a field's change event fires in between) would swallow the click. */
  function put(el, html) { if (el._html !== html) { el._html = html; el.innerHTML = html; } }
  function chrome() {
    var r = role();
    put($('[data-nav]'), SECTIONS.map(function (s) { var ok = s[0] === 'menu' ? (can('menu') || can('soldout')) : can(s[0]); return '<button type="button" data-go="' + s[0] + '"' + (ui.sec === s[0] ? ' aria-current="page"' : '') + (ok ? '' : ' class="is-locked"') + '>' + s[1] + (s[0] === 'inquiries' && newCount() ? '<i>' + newCount() + '</i>' : '') + (ok ? '' : '<span class="lock" aria-label="Not available for this role">locked</span>') + '</button>'; }).join(''));
    put($('[data-role]'), P.ROLES.map(function (x) { return '<option value="' + x.id + '"' + (x.id === r.id ? ' selected' : '') + '>' + x.name + '</option>'; }).join(''));
    $('[data-rolelocwrap]').hidden = r.scope !== 'one';
    put($('[data-roleloc]'), SEED.order.map(function (id) { return '<option value="' + id + '"' + (P.doc().roleLoc === id ? ' selected' : '') + '>' + esc(locName(id)) + '</option>'; }).join(''));
    put($('[data-aloc]'), (r.scope === 'one' ? '' : '<option value="">All three restaurants</option>') + SEED.order.filter(function (id) { return r.scope !== 'one' || id === P.doc().roleLoc; }).map(function (id) { return '<option value="' + id + '"' + (scopeLoc() === id ? ' selected' : '') + '>' + esc(locName(id)) + '</option>'; }).join(''));
    $('[data-title]').textContent = SECTIONS.filter(function (s) { return s[0] === ui.sec; })[0][1];
    var dirty = P.dirty(), n = dirty ? P.changes().length : 0, doc = P.doc(), pub = $('[data-pub]');
    if (!pub.firstChild) pub.innerHTML = '<span class="pub-state"></span><a class="b" href="index.html?preview=1" target="_blank" rel="noopener" data-preview>Preview</a><button type="button" class="b b-quiet" data-discard>Discard</button><button type="button" class="b b-go" data-publish>Publish</button>';
    var st = $('.pub-state', pub); st.className = 'pub-state' + (dirty ? ' is-dirty' : '');
    put(st, dirty ? '<b>' + n + ' unpublished ' + (n === 1 ? 'change' : 'changes') + '</b>' : (doc.publishedAt ? 'Published ' + ago(doc.publishedAt) : 'Website is up to date'));
    $('[data-discard]', pub).disabled = !dirty;
    var pb = $('[data-publish]', pub); pb.disabled = !(dirty && can('publish')); pb.title = dirty && !can('publish') ? 'This role saves drafts. A manager publishes.' : '';
  }
  function newCount() { return P.inquiries().filter(function (q) { return q.status === 'new' && (q.type === 'event' || q.type === 'catering') && (!scopeLoc() || q.loc === scopeLoc()); }).length; }
  function draw() {
    chrome();
    var s = ui.sec, ok = s === 'menu' ? (can('menu') || can('soldout')) : can(s);
    var y = window.scrollY;
    view.innerHTML = ok ? VIEW[s]() : locked('this section');
    window.scrollTo(0, y);
  }
  function go(sec) { ui.sec = sec; history.replaceState(null, '', '#' + sec); draw(); window.scrollTo(0, 0); $('.side').classList.remove('open'); }

  /* ---------- views ---------- */
  var VIEW = {};

  VIEW.overview = function () {
    var S = D(), L = P.live(), t = P.ct(), sl = scopeLoc(), ids = sl ? [sl] : SEED.order;
    var sold = []; L.menus.forEach(function (m) { m.sections.forEach(function (sec) { sec.items.forEach(function (it) { if (it.sold && it.sold.length && (!sl || P.soldOut(it, sl))) sold.push({ it: it, m: m }); }); }); });
    L.wine.forEach(function (w) { if (w.sold && w.sold.length && (!sl || P.soldOut(w, sl))) sold.push({ it: w, m: { name: 'Wine' } }); });
    var cards = ids.map(function (id) {
      var X = L.locations[id], st = P.status(X, t), sp = P.specialsFor(L, id, t).filter(function (x) { return x.today; }).length;
      return '<article class="card loc-card"><header><h3>' + esc(X.name) + '</h3>' + badge(st.label, st.open ? 'ok' : (st.emergency ? 'bad' : 'n')) + '</header><dl><div><dt>Today</dt><dd>' + (st.today ? P.clock(st.today.open) + ' to ' + P.clock(st.today.close) : (st.emergency ? 'Emergency closure' : 'Closed')) + '</dd></div><div><dt>Specials on today</dt><dd>' + sp + '</dd></div><div><dt>Sold out</dt><dd>' + sold.filter(function (x) { return P.soldOut(x.it, id); }).length + '</dd></div><div><dt>Phone</dt><dd>' + esc(X.phone) + '</dd></div></dl>' +
        (can('locations') ? '<p class="card-a"><button type="button" class="b b-quiet" data-goloc="' + id + '">Hours and details</button><a class="b b-quiet" href="' + X.page + '" target="_blank" rel="noopener">View page</a></p>' : '') + '</article>';
    }).join('');
    var feat = (L.kitchen || []).slice(0, 6).map(function (k) { var f = P.findItem(L, k.item); return f ? '<li>' + thumb(k.photo || f.item.photo) + '<span><b>' + esc(f.item.name) + '</b><i>' + (H.priceOf(f.item).replace(/<[^>]+>/g, ' ')) + '</i></span></li>' : ''; }).join('');
    var ban = P.bannersFor(L, sl, t), clos = ids.filter(function (id) { return L.locations[id].closure.on; });
    var inq = P.inquiries().filter(function (q) { return (q.type === 'event' || q.type === 'catering') && (!sl || q.loc === sl); });
    var act = P.activity().filter(function (a) { return a.type !== 'view' || true; }).slice(0, 9);
    var ACT = { view: 'Page viewed', reserve: 'Reserve clicked', order: 'Online order clicked', directions: 'Directions opened', call: 'Phone call started', catering: 'Catering link opened', dish: 'Dish viewed', menu: 'Menu opened', search: 'Menu searched', location: 'Location chosen', inquiry: 'Inquiry sent', concierge: 'Concierge opened' };
    return head(P.DAYS[t.dow] + ', ' + P.MONTHS[t.mo - 1] + ' ' + t.d, 'Central time. Here is where things stand ' + (sl ? 'in ' + esc(locName(sl)) : 'across all three restaurants') + '.') +
      '<div class="qa"><h3 class="sr">Quick actions</h3>' + (can('menu') || can('soldout') ? '<button type="button" class="b b-go" data-go="menu">Mark something sold out</button>' : '') + (can('specials') ? '<button type="button" class="b" data-newspecial>Add today’s special</button>' : '') + (can('content') ? '<button type="button" class="b" data-newbanner>Post an announcement</button>' : '') + (can('locations') ? '<button type="button" class="b" data-go="locations">Update hours</button>' : '') + (can('inquiries') ? '<button type="button" class="b" data-go="inquiries">Open inquiries' + (newCount() ? ' (' + newCount() + ' new)' : '') + '</button>' : '') + '</div>' +
      '<div class="grid g3">' + cards + '</div>' +
      '<div class="grid g2"><section class="card"><header><h3>Featured on the homepage</h3>' + (can('content') ? '<button type="button" class="lk" data-gocontent="kitchen">Change</button>' : '') + '</header><ul class="mini-list">' + (feat || '<li>Nothing featured.</li>') + '</ul></section>' +
      '<section class="card"><header><h3>Sold out right now</h3>' + (can('menu') || can('soldout') ? '<button type="button" class="lk" data-go="menu">Menus</button>' : '') + '</header>' + (sold.length ? '<ul class="row-list">' + sold.map(function (x) { return '<li><span><b>' + esc(x.it.name) + '</b><i>' + esc(x.m.name) + ', ' + (x.it.sold.indexOf('all') >= 0 ? 'all locations' : x.it.sold.map(locName).join(', ')) + '</i></span>' + (can('menu') || can('soldout') ? '<button type="button" class="b b-quiet" data-backon="' + x.it.id + '">Back on</button>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="none">Everything on the menu is available.</p>') + '</section></div>' +
      '<div class="grid g2"><section class="card"><header><h3>Announcements on the site</h3>' + (can('content') ? '<button type="button" class="lk" data-gocontent="banners">Manage</button>' : '') + '</header>' + (ban.length || clos.length ? '<ul class="row-list">' + clos.map(function (id) { return '<li><span><b>' + esc(locName(id)) + ' is closed today</b><i>' + esc(L.locations[id].closure.note || 'Emergency closure') + '</i></span>' + badge('Live', 'bad') + '</li>'; }).join('') + ban.map(function (b) { return '<li><span><b>' + esc(b.text) + '</b><i>' + locList(b.locs) + (b.end ? ', through ' + P.niceDate(b.end, true) : '') + '</i></span>' + badge('Live', 'ok') + '</li>'; }).join('') + '</ul>' : '<p class="none">No announcement is showing. Holiday hours and closures are the usual reasons to post one.</p>') + '</section>' +
      '<section class="card"><header><h3>Recent inquiries</h3>' + (can('inquiries') ? '<button type="button" class="lk" data-go="inquiries">All inquiries</button>' : '') + '</header>' + (inq.length ? '<ul class="row-list">' + inq.slice(0, 5).map(function (q) { return '<li><span><b>' + esc(q.name) + '</b><i>' + KIND[q.type] + ', ' + esc(locName(q.loc)) + (q.date ? ', ' + P.niceDate(q.date, true) : '') + (q.guests ? ', ' + esc(q.guests) + ' guests' : '') + '</i></span>' + badge(statusName(q.status), q.status === 'new' ? 'new' : 'n') + '</li>'; }).join('') + '</ul>' : '<p class="none">No inquiries yet. Send one from the private dining or catering page and it lands here.</p>') + '</section></div>' +
      '<section class="card"><header><h3>Website activity</h3><span class="tag">Live from this browser</span></header>' + (act.length ? '<ul class="act-list">' + act.map(function (a) { return '<li><b>' + (ACT[a.type] || a.type) + '</b><span>' + esc([a.detail && a.type !== 'location' ? a.detail : '', a.loc ? locName(a.loc) : (a.type === 'location' && a.detail && a.detail !== 'all' ? locName(a.detail) : '')].filter(Boolean).join(', ')) + '</span><i>' + ago(a.t) + '</i></li>'; }).join('') + '</ul>' : '<p class="none">Open the website in another tab and click around. Every reservation, order and direction tap shows up here.</p>') + '</section>';
  };
  function statusName(s) { var x = STATUSES.filter(function (a) { return a[0] === s; })[0]; return x ? x[1] : s; }

  /* ----- menus ----- */
  var MENUS = [['brunch', 'Brunch'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['cocktails', 'Cocktails'], ['beer', 'Beer'], ['wine', 'Wine'], ['bourbon', 'Bourbon']];
  function soldCell(it) {
    var sl = scopeLoc(), on = sl ? P.soldOut(it, sl) : !!(it.sold && it.sold.length);
    return '<label class="sw' + (on ? ' on' : '') + '"><input type="checkbox" data-sold="' + it.id + '"' + (on ? ' checked' : '') + '><span>' + (on ? 'Sold out' : 'Available') + '</span>' + (!sl && on && it.sold.indexOf('all') < 0 ? '<i>' + it.sold.map(locName).join(', ') + '</i>' : '') + '</label>';
  }
  VIEW.menu = function () {
    var S = D(), full = can('menu'), tabs = '<div class="tabs" role="tablist">' + MENUS.map(function (m) { return '<button type="button" role="tab" data-menutab="' + m[0] + '" aria-selected="' + (ui.menu === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div>';
    var top = head('Menus', (full ? 'Edit dishes, prices and photographs. ' : '') + 'Sold-out switches go live the moment you flip them' + (scopeLoc() ? ' for ' + esc(locName(scopeLoc())) : ' for all three restaurants') + '. Everything else waits for Publish.',
      '<input type="search" class="search" placeholder="Find a dish" value="' + esc(ui.mq) + '" data-mq aria-label="Find a dish">' + (full && ui.menu !== 'wine' && ui.menu !== 'bourbon' ? '<a class="b" href="' + ui.menu + '.html?preview=1" target="_blank" rel="noopener">Preview this menu</a>' : ''));
    if (ui.menu === 'wine') return top + tabs + wineView(S, full);
    if (ui.menu === 'bourbon') return top + tabs + bourbonView(S, full);
    var mi = S.menus.map(function (m) { return m.id; }).indexOf(ui.menu), m = S.menus[mi], q = ui.mq.toLowerCase();
    var kitchen = (S.kitchen || []).map(function (k) { return k.item; });
    var body = m.sections.map(function (sec, si) {
      var rows = sec.items.map(function (it, ii) {
        if (q && (it.name + ' ' + (it.desc || '')).toLowerCase().indexOf(q) < 0) return '';
        var sched = it.from || it.until ? badge((it.from ? 'From ' + P.niceDate(it.from, true) : '') + (it.from && it.until ? ' ' : '') + (it.until ? 'Until ' + P.niceDate(it.until, true) : ''), 'new') : '';
        return '<tr><td class="c-ph">' + thumb(it.photo, 'th-s') + '</td><td class="c-name"><b>' + esc(it.name) + '</b>' + (it.fav ? badge('Guest favorite') : '') + (it.chef ? badge('Chef’s pick', 'new') : '') + (kitchen.indexOf(it.id) >= 0 ? badge('On homepage', 'ok') : '') + (it.locs && it.locs.length ? badge(locList(it.locs)) : '') + sched + '<i>' + esc(it.desc || it.style || '') + '</i></td>' +
          '<td class="c-price">' + (full && it.price != null && !it.mp ? '<input type="number" step="0.25" min="0" class="price-in" data-bind="menus.' + mi + '.sections.' + si + '.items.' + ii + '.price" data-type="num" value="' + (+it.price).toFixed(2) + '" aria-label="Price of ' + esc(it.name) + '">' : H.priceOf(it).replace(/<i>\/<\/i>/g, '/')) + '</td>' +
          '<td class="c-sold">' + soldCell(it) + '</td><td class="c-act">' + (full ? '<button type="button" class="b b-quiet" data-edititem="' + mi + '.' + si + '.' + ii + '">Edit</button>' : '') + '</td></tr>';
      }).join('');
      if (q && !rows) return '';
      return '<section class="card sec-card"><header><h3>' + (full ? '<input class="sec-name" data-bind="menus.' + mi + '.sections.' + si + '.name" value="' + esc(sec.name) + '" aria-label="Section name">' : esc(sec.name)) + '</h3>' + (full ? '<span class="sec-a"><button type="button" class="ic" data-secmove="' + mi + '.' + si + '.-1" aria-label="Move ' + esc(sec.name) + ' up"' + (si === 0 ? ' disabled' : '') + '>↑</button><button type="button" class="ic" data-secmove="' + mi + '.' + si + '.1" aria-label="Move ' + esc(sec.name) + ' down"' + (si === m.sections.length - 1 ? ' disabled' : '') + '>↓</button><button type="button" class="b" data-additem="' + mi + '.' + si + '">Add a dish</button></span>' : '') + '</header>' +
        (rows ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Dish</th><th>Price</th><th>Today</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="none">' + esc(sec.note || 'No dishes in this section.') + '</p>') + '</section>';
    }).join('');
    return top + tabs + (body || '<p class="none">No dish matches “' + esc(ui.mq) + '”.</p>');
  };
  function wineView(S, full) {
    var q = ui.mq.toLowerCase();
    var rows = S.wine.map(function (w, i) {
      if (q && (w.name + ' ' + w.varietal).toLowerCase().indexOf(q) < 0) return '';
      var p = 'wine.' + i + '.';
      return '<tr><td class="c-name">' + (full ? '<input data-bind="' + p + 'name" value="' + esc(w.name) + '" aria-label="Wine name">' : '<b>' + esc(w.name) + '</b>') + '</td><td>' + (full ? '<input data-bind="' + p + 'varietal" value="' + esc(w.varietal) + '" aria-label="Varietal">' : esc(w.varietal)) + '</td><td>' + (full ? inp(p + 'type', { type: 'select', opts: ['Sparkling', 'White', 'Rosé', 'Red'] }) : esc(w.type)) + '</td><td>' + (full ? '<input data-bind="' + p + 'region" value="' + esc(w.region || '') + '" placeholder="Add region" aria-label="Region">' : esc(w.region || '')) + '</td>' +
        '<td class="c-price">' + (full ? '<input type="number" class="price-in" step="0.5" min="0" data-bind="' + p + 'glass" data-type="num" value="' + (w.glass || '') + '" aria-label="Glass price">' : (w.glass ? P.money(w.glass) : '')) + '</td><td class="c-price">' + (full ? '<input type="number" class="price-in" step="1" min="0" data-bind="' + p + 'bottle" data-type="num" value="' + (w.bottle || '') + '" aria-label="Bottle price">' : (w.bottle ? P.money(w.bottle) : '')) + '</td>' +
        '<td>' + (full ? '<label class="ck"><input type="checkbox" data-bind="' + p + 'reserve" data-type="bool"' + (w.reserve ? ' checked' : '') + '> Reserve</label>' : (w.reserve ? 'Reserve' : '')) + '</td><td class="c-sold">' + soldCell(w) + '</td><td class="c-act">' + (full ? '<button type="button" class="ic" data-del="wine.' + i + '" aria-label="Remove ' + esc(w.name) + '">×</button>' : '') + '</td></tr>';
    }).join('');
    return '<section class="card sec-card"><header><h3>Wine list <small>' + S.wine.length + ' wines</small></h3>' + (full ? '<button type="button" class="b" data-addwine>Add a wine</button>' : '') + '</header><p class="hint">Region is blank because Patio 44’s published list does not give one. Add regions here and a Region filter appears on the Wine &amp; Bourbon page.</p><div class="tbl-wrap"><table class="tbl tbl-wine"><thead><tr><th>Wine</th><th>Varietal</th><th>Type</th><th>Region</th><th>Glass</th><th>Bottle</th><th></th><th>Today</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></section>';
  }
  function bourbonView(S, full) {
    var rows = (S.bourbon || []).map(function (b, i) { var p = 'bourbon.' + i + '.'; return '<tr><td class="c-name"><input data-bind="' + p + 'name" value="' + esc(b.name) + '" aria-label="Bourbon name"' + (full ? '' : ' disabled') + '></td><td><input data-bind="' + p + 'desc" value="' + esc(b.desc || '') + '" placeholder="Proof, age, a line of notes" aria-label="Notes"' + (full ? '' : ' disabled') + '></td><td class="c-price"><input type="number" class="price-in" step="0.5" min="0" data-bind="' + p + 'price" data-type="num" value="' + (b.price || '') + '" aria-label="Price"' + (full ? '' : ' disabled') + '></td><td class="c-sold">' + soldCell(b) + '</td><td class="c-act">' + (full ? '<button type="button" class="ic" data-del="bourbon.' + i + '" aria-label="Remove ' + esc(b.name) + '">×</button>' : '') + '</td></tr>'; }).join('');
    return '<section class="card sec-card"><header><h3>Bourbon list</h3>' + (full ? '<button type="button" class="b" data-addbourbon>Add a bourbon</button>' : '') + '</header><p class="hint">Patio 44 has not published a bourbon list online, so this starts empty. Add the bottles on your back bar and they appear on the Wine &amp; Bourbon page after you publish.</p>' + (rows ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Bourbon</th><th>Notes</th><th>Price</th><th>Today</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="none">No bottles listed yet.</p>') + '</section>';
  }
  function itemEditor(path) {
    var k = path.split('.'), p = 'menus.' + k[0] + '.sections.' + k[1] + '.items.' + k[2], it = get(D(), p), inK = (D().kitchen || []).some(function (x) { return x.item === it.id; });
    return '<h2 id="ed-h">' + esc(it.name || 'New dish') + '</h2><div class="fs">' +
      fld('Dish name', inp(p + '.name'), 'w') + fld('Description', inp(p + '.desc', { type: 'textarea' }), 'w') +
      fld('Price', inp(p + '.price', { type: 'number', dt: 'num', attr: ' step="0.25" min="0"' }), '', 'Leave empty when sizes are listed below.') + fld('Market price', '<span class="ck">' + inp(p + '.mp', { type: 'checkbox', dt: 'bool' }) + ' Show “Market price”</span>') +
      fld('Sizes', inp(p + '.sizes', { type: 'textarea', dt: 'pairs', rows: 2 }), '', 'One per line, like “Cup: 8.50”.') + fld('Add-ons', inp(p + '.addons', { type: 'textarea', dt: 'pairs', rows: 2 }), '', 'One per line, like “Shrimp: 9.50”.') +
      photoField(p + '.photo') + fld('Served at', locChecks(p + '.locs'), '', 'Leave all unticked to serve it at every restaurant.') +
      fld('On the menu from', inp(p + '.from', { type: 'date' }), '', 'For seasonal dishes. Empty means now.') + fld('Until', inp(p + '.until', { type: 'date' }), '', 'Comes off the menu by itself the next day.') +
      fld('Marks', '<span class="checks"><label>' + inp(p + '.fav', { type: 'checkbox', dt: 'bool' }) + ' Guest favorite</label><label>' + inp(p + '.chef', { type: 'checkbox', dt: 'bool' }) + ' Chef’s pick</label><label>' + inp(p + '.raw', { type: 'checkbox', dt: 'bool' }) + ' Raw or undercooked notice</label><label><input type="checkbox" data-kitchen="' + it.id + '"' + (inK ? ' checked' : '') + '> Feature on the homepage</label></span>', 'w') +
      '</div><p class="modal-a"><button type="button" class="b b-bad" data-delitem="' + path + '">Remove dish</button><span></span><button class="b b-go" value="ok">Done</button></p><p class="hint">Each field saves to the draft when you leave it. Publish when you are ready.</p>';
  }

  /* ----- specials ----- */
  VIEW.specials = function () {
    var S = D(), t = P.ct(), sl = scopeLoc(), groups = { live: [], scheduled: [], hidden: [], expired: [] };
    (S.specials || []).forEach(function (sp, i) { if (sl && sp.locs && sp.locs.length && sp.locs.indexOf(sl) < 0) return; groups[P.specialState(sp, t)].push([sp, i]); });
    function row(a) { var sp = a[0], st = P.specialState(sp, t); return '<li class="sp-row"><span class="c-ph">' + thumb(sp.photo, 'th-s') + '</span><span class="c-name"><b>' + esc(sp.name) + '</b>' + badge({ live: 'On the site', scheduled: 'Scheduled', hidden: 'Hidden', expired: 'Expired' }[st], { live: 'ok', scheduled: 'new', hidden: 'n', expired: 'bad' }[st]) + (sp.home ? badge('Homepage') : '') + '<i>' + locList(sp.locs) + (sp.start ? ', starts ' + P.niceDate(sp.start, true) : '') + (sp.end ? ', ends ' + P.niceDate(sp.end, true) : ', no end date') + (sp.days && sp.days.length ? ', ' + sp.days.map(function (d) { return P.DAYS[d].slice(0, 3); }).join(' ') : '') + (sp.price ? ', ' + esc(sp.price) : '') + '</i></span><span class="c-act"><button type="button" class="b b-quiet" data-editspecial="' + a[1] + '">Edit</button><button type="button" class="ic" data-del="specials.' + a[1] + '" aria-label="Delete ' + esc(sp.name) + '">×</button></span></li>'; }
    function block(title, list, note) { return list.length ? '<section class="card"><header><h3>' + title + ' <small>' + list.length + '</small></h3></header>' + (note ? '<p class="hint">' + note + '</p>' : '') + '<ul class="sp-rows">' + list.map(row).join('') + '</ul></section>' : ''; }
    return head('Daily specials', 'What shows under “Today at Patio 44”. A special comes down by itself the day after its end date.', '<button type="button" class="b b-go" data-newspecial>New special</button>') +
      (block('On the site now', groups.live) || '<p class="none">No specials are showing.</p>') + block('Scheduled', groups.scheduled, 'These appear on their start date.') + block('Hidden', groups.hidden) + block('Expired', groups.expired, 'Already removed from the website automatically. Delete them or change the dates to run them again.');
  };
  function specialEditor(i) {
    var p = 'specials.' + i, sp = get(D(), p);
    return '<h2 id="ed-h">' + esc(sp.name || 'New special') + '</h2><div class="fs">' + fld('Dish name', inp(p + '.name'), 'w') + fld('Description', inp(p + '.desc', { type: 'textarea' }), 'w') +
      fld('Price', inp(p + '.price', { ph: '24.50 or Market price' })) + fld('Handwritten label', inp(p + '.hand', { ph: 'From the chef' })) + photoField(p + '.photo') +
      fld('Applies to', locChecks(p + '.locs'), '', 'Leave all unticked for every restaurant.') + fld('Start date', inp(p + '.start', { type: 'date' })) + fld('Expiration date', inp(p + '.end', { type: 'date' }), '', 'Last day it shows.') +
      fld('Days of the week', dayChecks(p + '.days'), 'w', 'Leave all unticked for every day.') +
      fld('Placement', '<span class="checks"><label>' + inp(p + '.home', { type: 'checkbox', dt: 'bool' }) + ' Show on the homepage</label><label>' + inp(p + '.off', { type: 'checkbox', dt: 'bool' }) + ' Hide for now</label></span>', 'w') +
      '</div><p class="modal-a"><button type="button" class="b b-bad" data-del="specials.' + i + '" data-closeafter>Delete</button><span></span><button class="b b-go" value="ok">Done</button></p>';
  }

  /* ----- locations ----- */
  VIEW.locations = function () {
    var S = D(), sl = scopeLoc(); if (sl) ui.loctab = sl;
    var id = ui.loctab, L = S.locations[id], p = 'locations.' + id, N = P.DAYS;
    var tabs = '<div class="tabs" role="tablist">' + SEED.order.filter(function (x) { return !sl || x === sl; }).map(function (x) { return '<button type="button" role="tab" data-loctab="' + x + '" aria-selected="' + (x === id) + '">' + esc(S.locations[x].name) + '</button>'; }).join('') + '</div>';
    var hours = [1, 2, 3, 4, 5, 6, 0].map(function (d) { var h = L.hours[d] || ['', '']; return '<tr><th scope="row">' + N[d] + '</th><td><input type="time" data-bind="' + p + '.hours.' + d + '.0" value="' + (h[0] || '') + '" aria-label="' + N[d] + ' opens"></td><td><input type="time" data-bind="' + p + '.hours.' + d + '.1" value="' + (h[1] || '') + '" aria-label="' + N[d] + ' closes"></td><td><label class="ck"><input type="checkbox" data-closedday="' + id + '.' + d + '"' + (!h[0] ? ' checked' : '') + '> Closed</label></td></tr>'; }).join('');
    var hol = (L.holidays || []).map(function (h, i) { var hp = p + '.holidays.' + i; return '<tr><td><input type="date" data-bind="' + hp + '.date" value="' + esc(h.date || '') + '" aria-label="Holiday date"></td><td><input data-bind="' + hp + '.label" value="' + esc(h.label || '') + '" placeholder="New Year’s Eve" aria-label="Holiday name"></td><td><label class="ck"><input type="checkbox" data-bind="' + hp + '.closed" data-type="bool"' + (h.closed ? ' checked' : '') + '> Closed</label></td><td><input type="time" data-bind="' + hp + '.open" value="' + esc(h.open || '') + '" aria-label="Opens"' + (h.closed ? ' disabled' : '') + '></td><td><input type="time" data-bind="' + hp + '.close" value="' + esc(h.close || '') + '" aria-label="Closes"' + (h.closed ? ' disabled' : '') + '></td><td><button type="button" class="ic" data-del="' + p + '.holidays.' + i + '" aria-label="Remove holiday">×</button></td></tr>'; }).join('');
    return head('Locations & hours', 'Hours, phone numbers, links and photographs for each restaurant.') + tabs +
      '<section class="card alert-card' + (L.closure.on ? ' on' : '') + '"><header><h3>Emergency closure</h3>' + badge(L.closure.on ? 'Closed on the site now' : 'Off', L.closure.on ? 'bad' : 'n') + '</header><p class="hint">Weather, a power outage, a private buyout. This goes live immediately: the website shows ' + esc(L.name) + ' as closed and puts a notice at the top of every page.</p><div class="fs"><label class="sw big' + (L.closure.on ? ' on' : '') + '"><input type="checkbox" data-bind="' + p + '.closure.on" data-type="bool" data-instant="1"' + (L.closure.on ? ' checked' : '') + '><span>' + (L.closure.on ? 'Closed today' : 'Open as usual') + '</span></label>' + fld('Note for guests', inp(p + '.closure.note', { instant: 1, ph: 'Closed tonight for weather. Back tomorrow at 10:45.' }), 'w') + '</div></section>' +
      '<div class="grid g2"><section class="card"><header><h3>Regular hours</h3></header><div class="tbl-wrap"><table class="tbl tbl-hours"><thead><tr><th>Day</th><th>Opens</th><th>Closes</th><th></th></tr></thead><tbody>' + hours + '</tbody></table></div></section>' +
      '<section class="card"><header><h3>Brunch and lunch</h3></header><div class="fs">' + fld('Brunch days', dayChecks(p + '.brunch.days'), 'w') + fld('Brunch starts', inp(p + '.brunch.open', { type: 'time' })) + fld('Brunch ends', inp(p + '.brunch.close', { type: 'time' })) + fld('Lunch menu days', dayChecks(p + '.lunch.days'), 'w') + fld('Lunch starts', inp(p + '.lunch.open', { type: 'time' })) + fld('Lunch ends', inp(p + '.lunch.close', { type: 'time' })) + '</div></section></div>' +
      '<section class="card"><header><h3>Holiday hours</h3><button type="button" class="b" data-addholiday="' + id + '">Add a holiday</button></header>' + (hol ? '<div class="tbl-wrap"><table class="tbl tbl-hours"><thead><tr><th>Date</th><th>Name</th><th></th><th>Opens</th><th>Closes</th><th></th></tr></thead><tbody>' + hol + '</tbody></table></div>' : '<p class="none">No holiday hours set. Add Christmas Eve, New Year’s Day and the rest here and the site, the open or closed badge and the reservation form all follow.</p>') + '</section>' +
      '<div class="grid g2"><section class="card"><header><h3>Contact and announcement</h3></header><div class="fs">' + fld('Phone number', inp(p + '.phone')) + fld('Street address', inp(p + '.street')) + fld('Announcement on this location’s page', inp(p + '.announcement', { type: 'textarea', ph: 'Live music on the patio this Friday.' }), 'w') + '</div></section>' +
      '<section class="card"><header><h3>Links</h3></header><div class="fs">' + fld('Reservations (OpenTable)', inp(p + '.links.reserve', { type: 'url' }), 'w') + fld('Online ordering (DoorDash)', inp(p + '.links.order', { type: 'url' }), 'w') + fld('Catering (ezCater)', inp(p + '.links.catering', { type: 'url' }), 'w') + fld('Directions', inp(p + '.links.map', { type: 'url' }), 'w') + '</div></section></div>' +
      '<section class="card"><header><h3>Photography</h3><button type="button" class="b" data-pick="' + p + '.photos" data-pickmode="push">Add a photo</button></header><div class="fs">' + photoField(p + '.hero', 'Page header photo') + '</div><ul class="ph-grid">' + (L.photos || []).map(function (k, i) { return '<li>' + thumb(k) + '<button type="button" class="ic" data-del="' + p + '.photos.' + i + '" aria-label="Remove photo">×</button></li>'; }).join('') + '</ul></section>';
  };

  /* ----- inquiries ----- */
  function inqFilter() { var sl = scopeLoc(); return P.inquiries().filter(function (q) { return !sl || q.loc === sl || !q.loc; }); }
  VIEW.inquiries = function () {
    var all = inqFilter(), ev = all.filter(function (q) { return q.type === 'event' || q.type === 'catering'; });
    var tabs = '<div class="tabs" role="tablist">' + [['board', 'Board'], ['calendar', 'Calendar'], ['contact', 'Messages'], ['careers', 'Applications'], ['newsletter', 'Newsletter']].map(function (t) { var n = t[0] === 'board' || t[0] === 'calendar' ? '' : ' <small>' + all.filter(function (q) { return q.type === t[0]; }).length + '</small>'; return '<button type="button" role="tab" data-inbox="' + t[0] + '" aria-selected="' + (ui.inbox === t[0]) + '">' + t[1] + n + '</button>'; }).join('') + '</div>';
    var body = '';
    if (ui.inbox === 'board') {
      body = '<div class="board">' + STATUSES.map(function (s) { var list = ev.filter(function (q) { return q.status === s[0]; }); return '<section class="col" data-drop="' + s[0] + '"><header><h3>' + s[1] + '</h3><span>' + list.length + '</span></header>' + list.map(card).join('') + (list.length ? '' : '<p class="col-none">Nothing here</p>') + '</section>'; }).join('') + '</div>';
    } else if (ui.inbox === 'calendar') body = calendar(ev);
    else {
      var list = all.filter(function (q) { return q.type === ui.inbox; });
      body = list.length ? '<section class="card"><ul class="row-list">' + list.map(function (q) { return '<li><span><b>' + esc(q.name || q.email) + (q.sample ? ' ' + badge('Sample') : '') + '</b><i>' + esc([q.email, q.phone, q.loc && locName(q.loc), q.kind, q.resume && 'Resumé: ' + q.resume].filter(Boolean).join(', ')) + '</i>' + (q.notes ? '<em>' + esc(q.notes) + '</em>' : '') + '</span><span class="c-act"><i>' + ago(q.at) + '</i><button type="button" class="ic" data-delinq="' + q.id + '" aria-label="Delete">×</button></span></li>'; }).join('') + '</ul></section>' : '<p class="none">Nothing here yet. ' + ({ contact: 'Messages from the Contact page', careers: 'Applications from the Careers page', newsletter: 'Signups from the footer' }[ui.inbox]) + ' land here.</p>';
    }
    return head('Events & catering', 'Every inquiry from the website, from first message to finished event. Drag a card to move it, or open it to add notes.') + tabs + body;
  };
  function card(q) { return '<article class="inq" draggable="true" data-inq="' + q.id + '" tabindex="0" role="button" aria-label="Open ' + esc(q.name) + '"><p class="inq-k">' + KIND[q.type] + (q.sample ? ' ' + badge('Sample') : '') + '</p><h4>' + esc(q.name) + '</h4><p>' + esc([q.kind, q.date && P.niceDate(q.date, true), q.guests && q.guests + ' guests'].filter(Boolean).join(', ')) + '</p><p class="inq-f"><span>' + esc(locName(q.loc)) + '</span>' + (q.staff ? '<span>' + esc(q.staff) + '</span>' : '') + (q.follow ? '<span class="fu">Follow up ' + P.niceDate(q.follow, true) + '</span>' : '') + '</p></article>'; }
  function calendar(ev) {
    var t = P.ct(); if (!ui.cal) ui.cal = t.y + '-' + P.pad(t.mo);
    var y = +ui.cal.split('-')[0], m = +ui.cal.split('-')[1], first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), cells = '';
    for (var i = 0; i < first; i++) cells += '<div class="cal-c cal-x"></div>';
    for (var d = 1; d <= days; d++) {
      var iso = y + '-' + P.pad(m) + '-' + P.pad(d);
      var items = ev.filter(function (q) { return q.date === iso; }).map(function (q) { return '<button type="button" class="cal-e st-' + q.status + '" data-inq="' + q.id + '">' + esc(q.name.replace(/^Sample: /, '')) + '</button>'; }).join('') + ev.filter(function (q) { return q.follow === iso; }).map(function (q) { return '<button type="button" class="cal-e cal-fu" data-inq="' + q.id + '">Follow up: ' + esc(q.name.replace(/^Sample: /, '')) + '</button>'; }).join('');
      cells += '<div class="cal-c' + (iso === t.iso ? ' cal-today' : '') + '"><b>' + d + '</b>' + items + '</div>';
    }
    return '<section class="card"><header><h3>' + P.MONTHS[m - 1] + ' ' + y + '</h3><span class="sec-a"><button type="button" class="ic" data-calmove="-1" aria-label="Previous month">←</button><button type="button" class="ic" data-calmove="1" aria-label="Next month">→</button></span></header><div class="cal"><div class="cal-h">Sun</div><div class="cal-h">Mon</div><div class="cal-h">Tue</div><div class="cal-h">Wed</div><div class="cal-h">Thu</div><div class="cal-h">Fri</div><div class="cal-h">Sat</div>' + cells + '</div><p class="hint">Event dates are solid. Follow-up reminders are outlined.</p></section>';
  }
  function inquiryEditor(id) {
    var q = P.inquiries().filter(function (x) { return x.id === id; })[0]; if (!q) return '';
    var rows = [['Email', q.email], ['Phone', q.phone], ['Location', locName(q.loc)], ['Type', q.kind], ['Date', q.date && P.niceDate(q.date)], ['Time', q.time && P.clock(q.time)], ['Guests', q.guests], ['Budget', q.budget], ['Service', q.service], ['Request', q.notes]].filter(function (r) { return r[1]; });
    return '<h2 id="ed-h">' + esc(q.name) + '</h2><p class="hint">' + KIND[q.type] + ' inquiry, received ' + ago(q.at) + (q.sample ? '. Sample data, not a real guest.' : '. Sent from this browser during the demo.') + '</p><dl class="dl">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl><div class="fs">' +
      fld('Status', '<select data-inqf="status" data-id="' + id + '">' + STATUSES.map(function (s) { return '<option value="' + s[0] + '"' + (q.status === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select>') + fld('Assigned to', '<input data-inqf="staff" data-id="' + id + '" value="' + esc(q.staff || '') + '" placeholder="Events manager">') + fld('Follow-up reminder', '<input type="date" data-inqf="follow" data-id="' + id + '" value="' + esc(q.follow || '') + '">') +
      '<div class="f w"><span>Internal notes</span><ul class="notes">' + ((q.notesLog || []).map(function (n) { return '<li><p>' + esc(n.text) + '</p><i>' + esc(n.by) + ', ' + ago(n.t) + '</i></li>'; }).join('') || '<li class="none">No notes yet.</li>') + '</ul><div class="note-add"><input data-notein="' + id + '" placeholder="Called, left a voicemail" aria-label="Add a note"><button type="button" class="b" data-addnote="' + id + '">Add note</button></div></div>' +
      '</div><p class="modal-a"><button type="button" class="b b-bad" data-delinq="' + id + '" data-closeafter>Delete</button><span></span><button class="b b-go" value="ok">Done</button></p>';
  }

  /* ----- website content ----- */
  var CTABS = [['home', 'Homepage'], ['banners', 'Banners'], ['kitchen', 'Featured dishes'], ['cocktails', 'Featured cocktails'], ['events', 'Events'], ['gallery', 'Photo gallery'], ['faqs', 'Questions'], ['packages', 'Catering packages'], ['careers', 'Careers'], ['newsletter', 'Newsletter'], ['qr', 'QR table cards']];
  VIEW.content = function () {
    var S = D(), c = ui.ctab, body = '';
    var tabs = '<div class="tabs tabs-wrap" role="tablist">' + CTABS.map(function (t) { return '<button type="button" role="tab" data-ctab="' + t[0] + '" aria-selected="' + (c === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    function listRows(path, render) { return (get(S, path) || []).map(function (x, i) { return '<li class="ed-row">' + render(x, i, path + '.' + i) + '<span class="c-act"><button type="button" class="ic" data-move="' + path + '.' + i + '.-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>↑</button><button type="button" class="ic" data-move="' + path + '.' + i + '.1" aria-label="Move down"' + (i === get(S, path).length - 1 ? ' disabled' : '') + '>↓</button><button type="button" class="ic" data-del="' + path + '.' + i + '" aria-label="Remove">×</button></span></li>'; }).join(''); }
    if (c === 'home') body = '<section class="card"><header><h3>Homepage headline</h3></header><div class="fs">' + fld('First line', inp('hero.line1')) + fld('Second line', inp('hero.line2')) + fld('Supporting text', inp('hero.sub', { type: 'textarea' }), 'w') + '</div></section>' +
      '<section class="card"><header><h3>Homepage photography</h3><button type="button" class="b" data-pick="hero.slides" data-pickmode="push">Add a photo</button></header><p class="hint">These fade from one to the next behind the headline. The first one loads first.</p><ul class="ed-list">' + listRows('hero.slides', function (k) { return '<span class="c-ph">' + thumb(k, 'th-w') + '</span><span class="c-name"><b>' + esc(PH[k] ? PH[k].alt : 'Uploaded photo') + '</b></span>'; }) + '</ul></section>';
    if (c === 'banners') body = '<section class="card"><header><h3>Promotional banners</h3><button type="button" class="b b-go" data-newbanner>New banner</button></header><p class="hint">A slim strip across the top of every page. Good for holiday hours, a wine dinner or a closure.</p>' + ((S.banners || []).length ? '<ul class="ed-list">' + listRows('banners', function (b, i, p) { return '<div class="fs fs-in">' + fld('Message', inp(p + '.text'), 'w') + fld('Link', inp(p + '.link', { ph: 'specials.html' })) + fld('Link text', inp(p + '.linkText', { ph: 'Details' })) + fld('Start', inp(p + '.start', { type: 'date' })) + fld('End', inp(p + '.end', { type: 'date' })) + fld('Locations', locChecks(p + '.locs'), 'w') + '</div>'; }) + '</ul>' : '<p class="none">No banners. Add one and publish to see it on the site.</p>') + '</section>';
    if (c === 'kitchen') { var ids = (S.kitchen || []).map(function (k) { return k.item; }); var opts = []; S.menus.forEach(function (m) { m.sections.forEach(function (s) { s.items.forEach(function (it) { if (ids.indexOf(it.id) < 0 && it.desc) opts.push([it.id, m.name + ': ' + it.name]); }); }); });
      body = '<section class="card"><header><h3>From Our Kitchen</h3><span class="sec-a"><select data-addkitchen aria-label="Add a dish"><option value="">Add a dish…</option>' + opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></span></header><p class="hint">The dishes in the homepage gallery, in this order. Names, descriptions and prices come straight from the menu, so they never drift apart.</p><ul class="ed-list">' + listRows('kitchen', function (k, i, p) { var f = P.findItem(S, k.item); return '<span class="c-ph">' + thumb(k.photo || (f && f.item.photo), 'th-s') + '</span><span class="c-name"><b>' + esc(f ? f.item.name : k.item) + '</b><i>' + (f ? esc(f.menu.name) + ', ' + H.priceOf(f.item).replace(/<[^>]+>/g, ' ') : 'No longer on the menu') + (k.photo || (f && f.item.photo) ? '' : ', shown as an illustrated card until a photo is added') + '</i></span><button type="button" class="b b-quiet" data-pick="' + p + '.photo">Photo</button>'; }) + '</ul></section>'; }
    if (c === 'cocktails') { var cur = S.bar.featured || [], co = []; S.menus.forEach(function (m) { if (m.id === 'cocktails') m.sections.forEach(function (s) { s.items.forEach(function (it) { if (cur.indexOf(it.id) < 0) co.push([it.id, it.name]); }); }); });
      body = '<section class="card"><header><h3>Featured cocktails</h3><span class="sec-a"><select data-addcocktail aria-label="Add a cocktail"><option value="">Add a cocktail…</option>' + co.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></span></header><p class="hint">The list in “Stay for Another Round” on the homepage.</p><ul class="ed-list">' + listRows('bar.featured', function (id) { var f = P.findItem(S, id); return '<span class="c-name"><b>' + esc(f ? f.item.name : id) + '</b><i>' + esc(f ? f.item.desc : '') + '</i></span>'; }) + '</ul></section>'; }
    if (c === 'events') body = '<section class="card"><header><h3>Upcoming events</h3><button type="button" class="b b-go" data-newevent>New event</button></header><p class="hint">Events leave the site by themselves once their date has passed.</p>' + ((S.events || []).length ? '<ul class="ed-list">' + listRows('events', function (e, i, p) { return '<div class="fs fs-in">' + fld('Event name', inp(p + '.name'), 'w') + fld('Date', inp(p + '.date', { type: 'date' })) + fld('Time', inp(p + '.time', { ph: '6:30pm' })) + fld('Details', inp(p + '.desc', { type: 'textarea', rows: 2 }), 'w') + fld('Locations', locChecks(p + '.locs'), 'w') + '</div>'; }) + '</ul>' : '<p class="none">Nothing on the calendar.</p>') + '</section>';
    if (c === 'gallery') body = '<section class="card"><header><h3>Photo gallery</h3><button type="button" class="b" data-pick="gallery" data-pickmode="pushobj">Add a photo</button></header><ul class="ed-list ed-gal">' + listRows('gallery', function (x, i, p) { return '<span class="c-ph">' + thumb(x.photo, 'th-s') + '</span>' + fld('Group', inp(p + '.tag', { type: 'select', opts: ['Patio', 'Kitchen', 'Bar', 'Gatherings'] })) + fld('Location', inp(p + '.loc', { type: 'select', opts: [['', 'Any']].concat(SEED.order.map(function (id) { return [id, locName(id)]; })) })); }) + '</ul></section>';
    if (c === 'faqs') body = '<section class="card"><header><h3>Questions and answers</h3><button type="button" class="b b-go" data-newfaq>New question</button></header><ul class="ed-list">' + listRows('faqs', function (f, i, p) { return '<div class="fs fs-in">' + fld('Page', inp(p + '.page', { type: 'select', opts: [['private', 'Private dining'], ['catering', 'Catering']] })) + fld('Question', inp(p + '.q'), 'w') + fld('Answer', inp(p + '.a', { type: 'textarea', rows: 2 }), 'w') + '</div>'; }) + '</ul></section>';
    if (c === 'packages') body = '<section class="card"><header><h3>Catering packages</h3><button type="button" class="b b-go" data-newpackage>New package</button></header><p class="hint">Patio 44’s catering menu lives on ezCater, so none is copied here. Add packages and the planner on the Catering page works out how many a group needs.</p>' + ((S.packages || []).length ? '<ul class="ed-list">' + listRows('packages', function (k, i, p) { return '<div class="fs fs-in">' + fld('Package name', inp(p + '.name'), 'w') + fld('Serves', inp(p + '.serves', { type: 'number', dt: 'num', attr: ' min="1"' })) + fld('Price', inp(p + '.price', { type: 'number', dt: 'num', attr: ' min="0" step="0.5"' })) + fld('What is in it', inp(p + '.desc', { type: 'textarea', rows: 2 }), 'w') + fld('Locations', locChecks(p + '.locs'), 'w') + '</div>'; }) + '</ul>' : '<p class="none">No packages yet.</p>') + '</section>';
    if (c === 'careers') body = '<section class="card"><header><h3>Careers page</h3><button type="button" class="b b-go" data-newrole>New position</button></header><div class="fs">' + fld('Opening line', inp('careers.intro'), 'w') + '</div><ul class="ed-list">' + listRows('careers.roles', function (r, i, p) { return '<div class="fs fs-in">' + fld('Position', inp(p + '.title')) + fld('Note', inp(p + '.note', { ph: 'Nights and weekends' })) + fld('Hiring now', '<span class="ck">' + inp(p + '.open', { type: 'checkbox', dt: 'bool' }) + ' Show on the site</span>') + fld('Locations', locChecks(p + '.locs'), 'w') + '</div>'; }) + '</ul></section>';
    if (c === 'newsletter') { var subs = P.inquiries().filter(function (q) { return q.type === 'newsletter'; }); body = '<section class="card"><header><h3>Newsletter signup</h3><span class="tag">' + subs.length + ' signed up in this browser</span></header><div class="fs">' + fld('Heading', inp('newsletter.heading')) + fld('Invitation', inp('newsletter.blurb', { type: 'textarea' }), 'w') + '</div><p class="hint">In production, signups go to the email service Patio 44 already uses, such as Mailchimp or BentoBox email.</p></section>'; }
    if (c === 'qr') body = '<section class="card"><header><h3>QR table cards</h3><button type="button" class="b" data-printqr>Print these</button></header><p class="hint">Each code opens the menu on a guest’s phone with the right restaurant already chosen, so sold-out items and specials match the room they are sitting in.</p><div class="qr-grid">' + SEED.order.map(function (id) { var url = new URL('menus.html?loc=' + id, location.href).href; return '<figure class="qr"><div class="qr-code">' + qr(url) + '</div><figcaption><b>' + esc(locName(id)) + '</b><span>Scan for tonight’s menu</span><code>' + esc(url) + '</code></figcaption></figure>'; }).join('') + '</div></section>';
    return head('Website content', 'The words and pictures on the site that are not a menu, a special or an hour.') + tabs + body;
  };
  function qr(text) { try { var q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return '<p class="none">QR unavailable</p>'; } }

  /* ----- analytics (sample numbers, plus real counts from this browser) ----- */
  var SAMPLE = {
    visitors: [412, 398, 455, 521, 688, 902, 874, 430, 418, 462, 540, 705, 951, 889, 441, 427, 470, 566, 733, 968, 915, 452, 433, 489, 590, 761, 1004, 942, 468, 449],
    kpi: [['Website visitors', '18,640', '+8% on the month before'], ['Reserve a Table clicks', '2,214', '11.9% of visitors'], ['Online ordering clicks', '1,385', '7.4% of visitors'], ['Direction requests', '1,902', ''], ['Phone calls started', '746', ''], ['Event inquiries', '38', ''], ['Catering inquiries', '27', '']],
    items: [['Patio 44 Redfish on The Half Shell', 1840], ['Shrimp & Grits', 1525], ['Blue Crab Fondue', 1310], ['Ribeye', 1122], ['Crab Cake Benedict', 986], ['Sweet Hot Pecan Chicken', 874], ['Fried Green Tomatoes', 803], ['Bayou Crawfish Nachos', 655]],
    locs: [['Hattiesburg', 7260], ['Gulfport', 6110], ['Biloxi', 5270]]
  };
  function bars(rows, unit) { var max = Math.max.apply(null, rows.map(function (r) { return r[1]; })); return '<ul class="bars">' + rows.map(function (r) { return '<li title="' + esc(r[0]) + ': ' + r[1].toLocaleString() + ' ' + unit + '"><span class="bar-l">' + esc(r[0]) + '</span><span class="bar-t"><i style="width:' + Math.max(2, r[1] / max * 100).toFixed(1) + '%"></i></span><b>' + r[1].toLocaleString() + '</b></li>'; }).join('') + '</ul>'; }
  function lineChart(vals) {
    var W = 760, Hh = 220, pl = 44, pr = 12, pt = 14, pb = 28, max = 1200, n = vals.length;
    var x = function (i) { return pl + i * (W - pl - pr) / (n - 1); }, y = function (v) { return pt + (1 - v / max) * (Hh - pt - pb); };
    var d = vals.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ');
    var grid = [0, 400, 800, 1200].map(function (g) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(g) + '" y2="' + y(g) + '" class="ch-grid"/><text x="' + (pl - 8) + '" y="' + (y(g) + 4) + '" text-anchor="end" class="ch-tick">' + g.toLocaleString() + '</text>'; }).join('');
    var ticks = [0, 7, 14, 21, 29].map(function (i) { return '<text x="' + x(i) + '" y="' + (Hh - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === 29 ? 'end' : 'middle') + '" class="ch-tick">' + (i === 29 ? 'Yesterday' : (29 - i) + ' days ago') + '</text>'; }).join('');
    var hits = vals.map(function (v, i) { return '<g class="ch-pt" tabindex="0" aria-label="' + (29 - i) + ' days ago: ' + v + ' visitors"><rect x="' + (x(i) - (W - pl - pr) / (n - 1) / 2) + '" y="' + pt + '" width="' + (W - pl - pr) / (n - 1) + '" height="' + (Hh - pt - pb) + '" fill="transparent"/><line x1="' + x(i) + '" x2="' + x(i) + '" y1="' + pt + '" y2="' + (Hh - pb) + '" class="ch-cross"/><circle cx="' + x(i) + '" cy="' + y(v) + '" r="4.500"/><title>' + (i === 29 ? 'Yesterday' : (29 - i) + ' days ago') + ': ' + v.toLocaleString() + ' visitors</title></g>'; }).join('');
    var mi = vals.indexOf(Math.max.apply(null, vals));
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Sample data: daily website visitors over the last 30 days, peaking on weekends at about 1,000">' + grid + ticks + '<path d="' + d + '" class="ch-line"/>' + '<text x="' + x(mi) + '" y="' + (y(vals[mi]) - 9) + '" text-anchor="middle" class="ch-lab">' + vals[mi].toLocaleString() + ' on a Saturday</text>' + hits + '</svg>';
  }
  VIEW.analytics = function () {
    var a = P.activity(), c = function (t) { return a.filter(function (x) { return x.type === t; }).length; };
    var real = [['Pages viewed', c('view')], ['Dishes opened', c('dish')], ['Reserve clicks', c('reserve')], ['Order clicks', c('order')], ['Direction requests', c('directions')], ['Calls started', c('call')], ['Inquiries sent', c('inquiry')]];
    var dishes = {}; a.forEach(function (x) { if (x.type === 'dish') dishes[x.detail] = (dishes[x.detail] || 0) + 1; });
    var top = Object.keys(dishes).map(function (k) { return [k, dishes[k]]; }).sort(function (p, q) { return q[1] - p[1]; }).slice(0, 5);
    return head('Analytics', 'What guests do on the website. The first block is counted live from this browser. Everything under it is sample data that shows what the real reports will look like.') +
      '<section class="card"><header><h3>This browser, during the demo</h3><span class="tag">Real counts</span></header><ul class="kpis kpis-s">' + real.map(function (r) { return '<li><b>' + r[1] + '</b><span>' + r[0] + '</span></li>'; }).join('') + '</ul>' + (top.length ? '<h4>Dishes opened most</h4>' + bars(top, 'views') : '<p class="hint">Open a few dishes on the menu page and they are ranked here.</p>') + '</section>' +
      '<p class="sample-flag"><b>Sample data.</b> The figures below are illustrative and are not Patio 44’s traffic. In production they come from the site’s analytics.</p>' +
      '<section class="card"><header><h3>Last 30 days</h3><span class="tag tag-s">Sample data</span></header><ul class="kpis">' + SAMPLE.kpi.map(function (k) { return '<li><b>' + k[1] + '</b><span>' + k[0] + '</span>' + (k[2] ? '<i>' + k[2] + '</i>' : '') + '</li>'; }).join('') + '</ul></section>' +
      '<section class="card"><header><h3>Website visitors per day</h3><span class="tag tag-s">Sample data</span></header>' + lineChart(SAMPLE.visitors) + '<details class="tv"><summary>Show as a table</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Day</th><th>Visitors</th></tr></thead><tbody>' + SAMPLE.visitors.map(function (v, i) { return '<tr><td>' + (i === 29 ? 'Yesterday' : (29 - i) + ' days ago') + '</td><td>' + v.toLocaleString() + '</td></tr>'; }).join('') + '</tbody></table></div></details></section>' +
      '<div class="grid g2"><section class="card"><header><h3>Most viewed menu items</h3><span class="tag tag-s">Sample data</span></header>' + bars(SAMPLE.items, 'views') + '</section><section class="card"><header><h3>Visitors by location page</h3><span class="tag tag-s">Sample data</span></header>' + bars(SAMPLE.locs, 'visitors') + '</section></div>';
  };

  /* ----- team ----- */
  VIEW.team = function () {
    var r = role();
    return head('Team & roles', 'Who can change what. Switch roles at the bottom of the menu to try each one.') + '<div class="grid g2">' + P.ROLES.map(function (x) {
      return '<section class="card role' + (x.id === r.id ? ' role-on' : '') + '"><header><h3>' + x.name + '</h3>' + (x.id === r.id ? badge('You are here', 'ok') : '<button type="button" class="b b-quiet" data-setrole="' + x.id + '">Try this role</button>') + '</header><p>' + x.blurb + '</p><ul class="perm">' + SECTIONS.map(function (s) { var ok = x.can.indexOf(s[0]) >= 0 || (s[0] === 'menu' && x.can.indexOf('soldout') >= 0); return '<li class="' + (ok ? 'yes' : 'no') + '">' + s[1] + (s[0] === 'menu' && x.can.indexOf('menu') < 0 && ok ? ' (sold-out only)' : '') + '</li>'; }).join('') + '<li class="' + (x.can.indexOf('publish') >= 0 ? 'yes' : 'no') + '">Publish to the website</li></ul></section>';
    }).join('') + '</div><section class="card"><header><h3>In production</h3></header><p>Each person signs in with their own email. Location Managers only see their own restaurant, and every change is logged with a name and a time.</p></section>' +
      '<section class="card"><header><h3>Change log</h3><span class="tag">This browser</span></header>' + (P.doc().log.length ? '<ul class="act-list">' + P.doc().log.slice(0, 14).map(function (l) { var rn = P.ROLES.filter(function (x) { return x.id === l.role; })[0]; return '<li><b>' + esc(l.text) + '</b><span>' + (rn ? rn.name : '') + (l.kind === 'live' ? ', live' : ', draft') + '</span><i>' + ago(l.t) + '</i></li>'; }).join('') + '</ul>' : '<p class="none">No changes yet.</p>') + '</section>';
  };

  /* ---------- photo picker ---------- */
  var pick = { path: '', mode: 'set' };
  function openPicker(path, mode) {
    pick.path = path; pick.mode = mode || 'set';
    $('[data-pickbody]').innerHTML = '<h2 id="pick-h">Choose a photograph</h2><p class="hint">Patio 44’s own photos are in the library. Uploads are resized in your browser and stay in this demo.</p><p class="modal-a"><label class="b b-go up">Upload a photo<input type="file" accept="image/*" data-upload hidden></label><span></span><button type="button" class="b" data-closepick>Cancel</button></p><ul class="pick-grid">' + Object.keys(PH).map(function (k) { return '<li><button type="button" data-choose="' + k + '" title="' + esc(PH[k].alt) + '">' + thumb(k) + '</button></li>'; }).join('') + '</ul>';
    $('#pick').showModal();
  }
  function choose(val) {
    var path = pick.path, mode = pick.mode;
    P.edit(function (S) { if (mode === 'push') { var a = get(S, path) || []; a.push(val); set(S, path, a); } else if (mode === 'pushobj') { var g = get(S, path) || []; g.unshift({ photo: val, loc: '', tag: 'Kitchen' }); set(S, path, g); } else set(S, path, val); }, { note: 'Changed a photograph' });
    $('#pick').close(); refreshOpen(); toast('Photo added to the draft');
  }
  function upload(file) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 900, k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      var data = c.toDataURL('image/webp', 0.72); if (data.indexOf('data:image/webp') !== 0) data = c.toDataURL('image/jpeg', 0.72);
      choose(data);
    };
    img.onerror = function () { toast('That file is not an image this browser can read.'); };
    img.src = url;
  }

  /* ---------- editor modal ---------- */
  var edState = null;
  function openEditor(kind, arg) { edState = { kind: kind, arg: arg }; $('[data-edform]').innerHTML = editorHtml(); var d = $('#ed'); if (!d.open) d.showModal(); }
  function editorHtml() { if (!edState) return ''; return edState.kind === 'item' ? itemEditor(edState.arg) : edState.kind === 'special' ? specialEditor(edState.arg) : inquiryEditor(edState.arg); }
  function refreshOpen() { draw(); var d = $('#ed'); if (d.open && edState) { var f = document.activeElement, bind = f && f.getAttribute && f.getAttribute('data-bind'); $('[data-edform]').innerHTML = editorHtml(); if (bind) { var n = $('[data-edform] [data-bind="' + bind + '"]'); if (n && n.type !== 'checkbox') n.focus(); } } }
  $('#ed').addEventListener('close', function () { edState = null; draw(); });

  /* ---------- events ---------- */
  function coerce(el) {
    var t = el.getAttribute('data-type');
    if (t === 'num') return el.value === '' ? null : +el.value;
    if (t === 'bool') return el.checked;
    if (t === 'pairs') return parsePairs(el.value);
    return el.value;
  }
  document.addEventListener('change', function (e) {
    var el = e.target, path = el.getAttribute && el.getAttribute('data-bind');
    if (path) {
      var t = el.getAttribute('data-type'), instant = el.getAttribute('data-instant') === '1';
      P.edit(function (S) {
        if (t === 'set' || t === 'numset') { var arr = (get(S, path) || []).slice(), v = t === 'numset' ? +el.value : el.value, i = arr.indexOf(v); if (el.checked && i < 0) arr.push(v); if (!el.checked && i >= 0) arr.splice(i, 1); set(S, path, arr); }
        else { var val = coerce(el); if (val === null && /\.price$/.test(path)) { var parent = get(S, path.replace(/\.price$/, '')); delete parent.price; } else if ((val === '' || val === null) && /\.(glass|bottle|region|from|until)$/.test(path)) { var pr = get(S, path.replace(/\.[^.]+$/, '')); delete pr[path.split('.').pop()]; } else set(S, path, val); }
      }, { instant: instant, note: instant ? 'Updated ' + path.split('.').slice(-2).join(' ') + ' (live)' : null });
      if (instant) toast('Live on the website now');
      if (el.type === 'checkbox' || el.tagName === 'SELECT' || instant) refreshOpen(); else chrome();
      return;
    }
    if (el.matches('[data-sold]')) { toggleSold(el.getAttribute('data-sold'), el.checked); return; }
    if (el.matches('[data-kitchen]')) { var id = el.getAttribute('data-kitchen'); P.edit(function (S) { S.kitchen = (S.kitchen || []).filter(function (k) { return k.item !== id; }); if (el.checked) S.kitchen.push({ item: id }); }); chrome(); return; }
    if (el.matches('[data-closedday]')) { var k = el.getAttribute('data-closedday').split('.'); P.edit(function (S) { S.locations[k[0]].hours[k[1]] = el.checked ? ['', ''] : ['10:45', '22:00']; }); draw(); return; }
    if (el.matches('[data-role]')) { P.setRole(el.value); ui.aloc = ''; if (!canSee(ui.sec)) ui.sec = 'overview'; draw(); toast('Now signed in as ' + role().name); return; }
    if (el.matches('[data-roleloc]')) { P.setRole(role().id, el.value); draw(); return; }
    if (el.matches('[data-aloc]')) { ui.aloc = el.value; draw(); return; }
    if (el.matches('[data-inqf]')) { var f = el.getAttribute('data-inqf'); P.patchInquiry(el.getAttribute('data-id'), function (q) { q[f] = el.value; }); chrome(); if (f === 'status') toast('Moved to ' + statusName(el.value)); return; }
    if (el.matches('[data-addkitchen]') && el.value) { P.edit(function (S) { S.kitchen.push({ item: el.value }); }); draw(); return; }
    if (el.matches('[data-addcocktail]') && el.value) { P.edit(function (S) { S.bar.featured.push(el.value); }); draw(); return; }
    if (el.matches('[data-upload]') && el.files[0]) { upload(el.files[0]); return; }
  });
  function canSee(s) { return s === 'menu' ? (can('menu') || can('soldout')) : can(s); }
  document.addEventListener('input', function (e) { var el = e.target; if (el.matches('[data-mq]')) { ui.mq = el.value; var pos = el.selectionStart; draw(); var n = $('[data-mq]'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } });
  function toggleSold(id, on) {
    var sl = scopeLoc(), name = '';
    P.edit(function (S) {
      var f = P.findItem(S, id), it = f ? f.item : (S.bourbon || []).filter(function (b) { return b.id === id; })[0]; if (!it) return; name = it.name;
      if (!sl) it.sold = on ? ['all'] : [];
      else { var cur = (it.sold || []).indexOf('all') >= 0 ? SEED.order.slice() : (it.sold || []).slice(), i = cur.indexOf(sl); if (on && i < 0) cur.push(sl); if (!on && i >= 0) cur.splice(i, 1); it.sold = cur.length === SEED.order.length ? ['all'] : cur; }
    }, { instant: true, note: null });
    P.note((on ? 'Marked sold out: ' : 'Back on the menu: ') + name + (sl ? ' (' + locName(sl) + ')' : ''), 'live'); P.save();
    draw(); toast(name + (on ? ' is marked sold out on the website' : ' is back on the menu') + (sl ? ' for ' + locName(sl) : ''));
  }
  function listOp(path, fn, note) { P.edit(function (S) { var ks = path.split('.'), i = +ks.pop(), arr = get(S, ks.join('.')); fn(arr, i); }, { note: note }); refreshOpen(); }
  document.addEventListener('click', function (e) {
    var t = e.target, el;
    if ((el = t.closest('[data-go]'))) { if (!canSee(el.getAttribute('data-go'))) { toast(role().name + ' cannot open that section'); return; } go(el.getAttribute('data-go')); return; }
    if ((el = t.closest('[data-goloc]'))) { ui.loctab = el.getAttribute('data-goloc'); go('locations'); return; }
    if ((el = t.closest('[data-gocontent]'))) { ui.ctab = el.getAttribute('data-gocontent'); go('content'); return; }
    if (t.closest('[data-sidetoggle]')) { var s = $('.side'); s.classList.toggle('open'); t.closest('[data-sidetoggle]').setAttribute('aria-expanded', String(s.classList.contains('open'))); return; }
    if ((el = t.closest('[data-menutab]'))) { ui.menu = el.getAttribute('data-menutab'); ui.mq = ''; draw(); return; }
    if ((el = t.closest('[data-loctab]'))) { ui.loctab = el.getAttribute('data-loctab'); draw(); return; }
    if ((el = t.closest('[data-inbox]'))) { ui.inbox = el.getAttribute('data-inbox'); draw(); return; }
    if ((el = t.closest('[data-ctab]'))) { ui.ctab = el.getAttribute('data-ctab'); draw(); return; }
    if ((el = t.closest('[data-calmove]'))) { var c = ui.cal.split('-'), dt = new Date(Date.UTC(+c[0], +c[1] - 1 + (+el.getAttribute('data-calmove')), 1)); ui.cal = dt.getUTCFullYear() + '-' + P.pad(dt.getUTCMonth() + 1); draw(); return; }
    if ((el = t.closest('[data-edititem]'))) { openEditor('item', el.getAttribute('data-edititem')); return; }
    if ((el = t.closest('[data-additem]'))) { var k = el.getAttribute('data-additem').split('.'), idx = 0; P.edit(function (S) { var sec = S.menus[k[0]].sections[k[1]]; sec.items.push({ id: P.uid(S.menus[k[0]].id), name: 'New dish', desc: '', price: 0 }); idx = sec.items.length - 1; }, { note: 'Added a dish' }); draw(); openEditor('item', k[0] + '.' + k[1] + '.' + idx); return; }
    if ((el = t.closest('[data-delitem]'))) { var d = el.getAttribute('data-delitem').split('.'); P.edit(function (S) { var it = S.menus[d[0]].sections[d[1]].items.splice(+d[2], 1)[0]; S.kitchen = (S.kitchen || []).filter(function (x) { return x.item !== it.id; }); }, { note: 'Removed a dish' }); $('#ed').close(); toast('Dish removed from the draft'); return; }
    if ((el = t.closest('[data-secmove]'))) { var m = el.getAttribute('data-secmove').split('.'); P.edit(function (S) { var a = S.menus[m[0]].sections, i = +m[1], j = i + (+m[2]); if (j >= 0 && j < a.length) { var x = a[i]; a[i] = a[j]; a[j] = x; } }, { note: 'Reordered menu sections' }); draw(); return; }
    if (t.closest('[data-addwine]')) { P.edit(function (S) { S.wine.unshift({ id: P.uid('wine'), name: 'New wine', varietal: 'Chardonnay', type: 'White', bottle: 0 }); }, { note: 'Added a wine' }); draw(); return; }
    if (t.closest('[data-addbourbon]')) { P.edit(function (S) { S.bourbon = S.bourbon || []; S.bourbon.push({ id: P.uid('bourbon'), name: 'New bourbon', desc: '', price: 0 }); }, { note: 'Added a bourbon' }); draw(); return; }
    if ((el = t.closest('[data-backon]'))) { toggleSoldAll(el.getAttribute('data-backon')); return; }
    if (t.closest('[data-newspecial]')) { var t0 = P.ct(), n = 0; P.edit(function (S) { S.specials.unshift({ id: P.uid('sp'), kind: 'feature', name: '', desc: '', price: '', photo: '', locs: scopeLoc() ? [scopeLoc()] : [], start: t0.iso, end: t0.iso, days: [], home: true, hand: 'Today only' }); }, { note: 'Started a new special' }); ui.sec = 'specials'; draw(); openEditor('special', n); return; }
    if ((el = t.closest('[data-editspecial]'))) { openEditor('special', +el.getAttribute('data-editspecial')); return; }
    if (t.closest('[data-newbanner]')) { P.edit(function (S) { S.banners = S.banners || []; S.banners.unshift({ id: P.uid('bn'), text: 'New announcement', link: '', linkText: '', start: '', end: '', locs: [] }); }, { note: 'Added a banner' }); ui.ctab = 'banners'; go('content'); return; }
    if (t.closest('[data-newevent]')) { P.edit(function (S) { S.events = S.events || []; S.events.unshift({ id: P.uid('ev'), name: 'New event', date: P.addDays(P.ct().iso, 14), time: '', desc: '', locs: [] }); }, { note: 'Added an event' }); draw(); return; }
    if (t.closest('[data-newfaq]')) { P.edit(function (S) { S.faqs.push({ id: P.uid('fq'), page: 'private', q: 'New question', a: '' }); }); draw(); return; }
    if (t.closest('[data-newpackage]')) { P.edit(function (S) { S.packages = S.packages || []; S.packages.push({ id: P.uid('pk'), name: 'New package', desc: '', serves: 10, price: 0, locs: [] }); }, { note: 'Added a catering package' }); draw(); return; }
    if (t.closest('[data-newrole]')) { P.edit(function (S) { S.careers.roles.push({ id: P.uid('cr'), title: 'New position', open: true }); }); draw(); return; }
    if ((el = t.closest('[data-addholiday]'))) { var hid = el.getAttribute('data-addholiday'); P.edit(function (S) { S.locations[hid].holidays.push({ date: '', label: '', closed: true, open: '', close: '' }); }, { note: 'Added holiday hours' }); draw(); return; }
    if ((el = t.closest('[data-del]'))) { var after = el.hasAttribute('data-closeafter'); listOp(el.getAttribute('data-del'), function (a, i) { a.splice(i, 1); }, 'Removed an entry'); if (after) $('#ed').close(); return; }
    if ((el = t.closest('[data-move]'))) { var mv = el.getAttribute('data-move').split('.'), dir = +mv.pop(); listOp(mv.join('.'), function (a, i) { var j = i + dir; if (j >= 0 && j < a.length) { var x = a[i]; a[i] = a[j]; a[j] = x; } }, null); return; }
    if ((el = t.closest('[data-pick]'))) { openPicker(el.getAttribute('data-pick'), el.getAttribute('data-pickmode')); return; }
    if ((el = t.closest('[data-clear]'))) { var cp = el.getAttribute('data-clear'); P.edit(function (S) { set(S, cp, ''); }); refreshOpen(); return; }
    if ((el = t.closest('[data-choose]'))) { choose(el.getAttribute('data-choose')); return; }
    if (t.closest('[data-closepick]')) { $('#pick').close(); return; }
    if ((el = t.closest('[data-inq]'))) { openEditor('inq', el.getAttribute('data-inq')); return; }
    if ((el = t.closest('[data-addnote]'))) { var nid = el.getAttribute('data-addnote'), ni = $('[data-notein="' + nid + '"]'); if (ni.value.trim()) { P.patchInquiry(nid, function (q) { q.notesLog = q.notesLog || []; q.notesLog.unshift({ text: ni.value.trim(), by: role().name, t: Date.now() }); }); $('[data-edform]').innerHTML = editorHtml(); } return; }
    if ((el = t.closest('[data-delinq]'))) { P.removeInquiry(el.getAttribute('data-delinq')); if (el.hasAttribute('data-closeafter')) $('#ed').close(); else draw(); return; }
    if ((el = t.closest('[data-setrole]'))) { P.setRole(el.getAttribute('data-setrole')); ui.aloc = ''; draw(); toast('Now signed in as ' + role().name); return; }
    if (t.closest('[data-publish]')) { confirmBox('Publish to the website?', '<ul class="chg">' + P.changes().map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul><p class="hint">These go live on the concept site in every open tab.</p>', 'Publish now', function () { P.publish(); draw(); toast('Published. The website is up to date.'); }); return; }
    if (t.closest('[data-discard]')) { confirmBox('Discard the draft?', '<p>Every unpublished change goes back to what the website shows now.</p>', 'Discard changes', function () { P.discard(); draw(); toast('Draft discarded'); }); return; }
    if (t.closest('[data-reset]')) { confirmBox('Reset the demo?', '<p>Menus, hours, specials, inquiries and activity all return to the starting point, on the website too.</p>', 'Reset everything', function () { P.reset(); seedSamples(); ui.aloc = ''; draw(); toast('Demo reset to the starting point'); }); return; }
    if (t.closest('[data-printqr]')) { window.print(); return; }
    if ((el = t.closest('[data-cok]'))) { var fn = confirmBox.fn; $('#confirm').close(); if (fn) fn(); return; }
    if (t.closest('[data-ccancel]')) { $('#confirm').close(); return; }
  });
  function toggleSoldAll(id) { var name = ''; P.edit(function (S) { var f = P.findItem(S, id); if (f) { f.item.sold = []; name = f.item.name; } }, { instant: true }); P.note('Back on the menu: ' + name, 'live'); P.save(); draw(); toast(name + ' is back on the menu'); }
  function confirmBox(title, body, ok, fn) { confirmBox.fn = fn; $('[data-confirmbody]').innerHTML = '<h2 id="confirm-h">' + title + '</h2>' + body + '<p class="modal-a"><button type="button" class="b" data-ccancel>Cancel</button><span></span><button type="button" class="b b-go" data-cok>' + ok + '</button></p>'; $('#confirm').showModal(); }
  /* open an inquiry card from the keyboard */
  document.addEventListener('keydown', function (e) { var c = e.target.closest && e.target.closest('.inq'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openEditor('inq', c.getAttribute('data-inq')); } });
  /* drag a card to another column */
  document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('[data-inq]'); if (c) { e.dataTransfer.setData('text/plain', c.getAttribute('data-inq')); e.dataTransfer.effectAllowed = 'move'; } });
  document.addEventListener('dragover', function (e) { var c = e.target.closest && e.target.closest('[data-drop]'); if (c) { e.preventDefault(); c.classList.add('over'); } });
  document.addEventListener('dragleave', function (e) { var c = e.target.closest && e.target.closest('[data-drop]'); if (c) c.classList.remove('over'); });
  document.addEventListener('drop', function (e) { var c = e.target.closest && e.target.closest('[data-drop]'); if (!c) return; e.preventDefault(); var id = e.dataTransfer.getData('text/plain'), st = c.getAttribute('data-drop'); P.patchInquiry(id, function (q) { q.status = st; }); draw(); toast('Moved to ' + statusName(st)); });
  $$('dialog').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); });

  /* ---------- go ---------- */
  seedSamples();
  var h = location.hash.slice(1); if (SECTIONS.some(function (s) { return s[0] === h; }) && canSee(h)) ui.sec = h;
  draw();
  /* another tab changed something (a new inquiry, a click on the site): redraw unless someone is mid-edit */
  P.on(function (remote) { if (!remote) return; if (!$('#ed').open && !$('#pick').open && !$('#confirm').open && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) draw(); else chrome(); });
  setInterval(chrome, 30000);
  window.P44_ADMIN = { ui: ui, draw: draw, go: go };
})();
