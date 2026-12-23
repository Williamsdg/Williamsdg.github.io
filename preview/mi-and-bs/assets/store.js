/* Mi & B's concept — one shared store for the public site and the Island Desk dashboard (admin.html).
   Everything lives in this browser's localStorage. Nothing is sent anywhere: no payments, no email, no restaurant systems.
   window.MB is the whole API. Requires data.js first (MB_SEED, MB_OPS_SEED).

   Documents
     live   the published content the public site shows
     draft  the dashboard's working copy; MB.publish() copies draft -> live
     ops    demo pickup orders + catering inquiries (written instantly, no publish step)
     cart   this visitor's pickup order
     media  photos uploaded in the dashboard (resized data URLs), referenced as "u:<id>"
   Every change emits to listeners in this tab and, through BroadcastChannel + storage events, in every other open tab. */
(function (root) {
  'use strict';
  var SEED = root.MB_SEED, OPS_SEED = root.MB_OPS_SEED;
  var TZ = 'America/Nassau';
  var V = 'mb.v' + SEED.v + '.';
  var K = { live: V + 'live', draft: V + 'draft', ops: V + 'ops', cart: V + 'cart', media: V + 'media', now: V + 'now' };
  function mem() { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; }
  function storage(name) { try { var s = root[name]; s.setItem('mb-t', '1'); s.removeItem('mb-t'); return s; } catch (e) { return mem(); } }
  var LS = storage('localStorage'), SS = storage('sessionStorage');
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function read(k) { try { var s = LS.getItem(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  var lastError = '';
  function write(k, v) { try { LS.setItem(k, JSON.stringify(v)); lastError = ''; return true; } catch (e) { lastError = 'This browser’s demo storage is full. Remove an uploaded photo or reset the demo.'; return false; } }
  function uid(p) { return (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ================= time, always America/Nassau ================= */
  var DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DOW3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var fmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23' });
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* wall-clock parts in Nassau for a Date */
  function nas(d) {
    var o = {}; fmt.formatToParts(d || now()).forEach(function (p) { o[p.type] = p.value; });
    var r = { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, dow: DOW3.indexOf(o.weekday) };
    r.ymd = r.y + '-' + pad(r.m) + '-' + pad(r.d); r.hm = pad(r.h) + ':' + pad(r.mi); r.mins = r.h * 60 + r.mi;
    return r;
  }
  /* a Nassau wall-clock time -> real Date (daylight saving handled) */
  function nasDate(ymd, hm) {
    var a = ymd.split('-').map(Number), b = (hm || '00:00').split(':').map(Number);
    var want = Date.UTC(a[0], a[1] - 1, a[2], b[0], b[1] || 0), t = want;
    for (var i = 0; i < 3; i++) { var p = nas(new Date(t)); t += want - Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi); }
    return new Date(t);
  }
  function addDays(ymd, n) { var a = ymd.split('-').map(Number); var d = new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function dowOf(ymd) { var a = ymd.split('-').map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay(); }
  function mins(hm) { var a = String(hm).split(':').map(Number); return a[0] * 60 + (a[1] || 0); }
  function hmOf(m) { return pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60); }
  /* "8:30am", "10pm", "Noon" */
  function t12(hm) {
    if (!hm) return ''; var m = mins(hm) % 1440, h = Math.floor(m / 60), mi = m % 60;
    if (m === 720) return 'noon'; if (m === 0) return 'midnight';
    return (h % 12 || 12) + (mi ? ':' + pad(mi) : '') + (h < 12 ? 'am' : 'pm');
  }
  function range12(a, b) { return t12(a) + ' to ' + t12(b); }
  /* "Saturday, December 26" */
  function longDate(ymd) { var a = ymd.split('-').map(Number); return DOW[dowOf(ymd)] + ', ' + MON[a[1] - 1] + ' ' + a[2]; }
  function shortDate(ymd) { var a = ymd.split('-').map(Number); return MON[a[1] - 1].slice(0, 3) + ' ' + a[2]; }
  /* demo clock: ?now=2026-12-26T10:00 pins Nassau time for this tab; ?now=real clears it */
  var offset = 0;
  (function () {
    try {
      var q = root.location && new URLSearchParams(root.location.search).get('now');
      if (q === 'real') SS.removeItem(K.now);
      else if (q && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(q)) SS.setItem(K.now, String(nasDate(q.slice(0, 10), q.slice(11, 16)).getTime() - Date.now()));
      offset = +(SS.getItem(K.now) || 0) || 0;
    } catch (e) {}
  })();
  function now() { return new Date(Date.now() + offset); }
  function setClock(ymd, hm) { if (!ymd) { offset = 0; SS.removeItem(K.now); } else { offset = nasDate(ymd, hm).getTime() - Date.now(); SS.setItem(K.now, String(offset)); } emit('clock', true); }

  /* ================= events ================= */
  var subs = [], bc = null;
  try { if (root.BroadcastChannel && root.document) { bc = new BroadcastChannel('mb-sync-v' + SEED.v); bc.onmessage = function (e) { cache = {}; fire(e.data && e.data.t || 'live'); }; } } catch (e) {}
  if (root.addEventListener) root.addEventListener('storage', function (e) { if (!e.key || e.key.indexOf(V) !== 0) return; cache = {}; if (!bc) fire(e.key.slice(V.length)); });
  function fire(t) { subs.slice().forEach(function (f) { try { f(t); } catch (err) { if (root.console) console.error(err); } }); }
  function emit(t, localOnly) { fire(t); if (bc && !localOnly) try { bc.postMessage({ t: t }); } catch (e) {} }
  function on(f) { subs.push(f); return function () { subs = subs.filter(function (x) { return x !== f; }); }; }

  /* ================= documents ================= */
  var cache = {};
  function load(k, seedFn) { if (cache[k]) return cache[k]; var d = read(K[k]); if (!d || (k !== 'cart' && k !== 'media' && d.v !== SEED.v)) { d = seedFn(); } cache[k] = d; return d; }
  function seedOps() {
    var o = clone(OPS_SEED), t = now().getTime(); o.v = SEED.v;
    o.orders.forEach(function (x) { x.placedAt = new Date(t + x.placed * 60000).toISOString(); x.pickupAt = new Date(t + x.pickup * 60000).toISOString(); x.demo = true; delete x.placed; delete x.pickup; });
    o.inquiries.forEach(function (x) { x.date = addDays(nas().ymd, x.date); x.receivedAt = new Date(t - 3600000 * 5).toISOString(); x.demo = true; });
    return o;
  }
  function live() { return load('live', function () { return clone(SEED); }); }
  function draft() { return load('draft', function () { return clone(live()); }); }
  function ops() { return load('ops', seedOps); }
  var preview = false;
  try { preview = !!(root.location && new URLSearchParams(root.location.search).get('preview')); } catch (e) {}
  function doc() { return preview ? draft() : live(); }
  /* edit the draft: MB.update(function (d) { d.special.title = '...'; }) */
  function update(fn) { var d = draft(); fn(d); var ok = write(K.draft, d); emit('draft'); return ok; }
  /* edit draft AND live at once, for things that should not wait for Publish (86 a dish, weather notice) */
  function updateLive(fn) { var d = draft(), l = live(); fn(d); fn(l); var ok = write(K.draft, d) && write(K.live, l); emit('live'); return ok; }
  function dirty() { return JSON.stringify(draft()) !== JSON.stringify(live()); }
  function publish() { var d = clone(draft()); d.publishedAt = now().toISOString(); cache.live = d; cache.draft = clone(d); var ok = write(K.live, d) && write(K.draft, cache.draft); emit('live'); return ok; }
  function discard() { cache.draft = clone(live()); write(K.draft, cache.draft); emit('draft'); }
  function reset() { [K.live, K.draft, K.ops, K.cart, K.media].forEach(function (k) { LS.removeItem(k); }); cache = {}; emit('live'); emit('ops'); emit('cart'); }
  function updateOps(fn) { var o = ops(); fn(o); write(K.ops, o); emit('ops'); }

  /* ================= menu lookups ================= */
  function menu(d, id) { for (var i = 0; i < d.menus.length; i++) if (d.menus[i].id === id) return d.menus[i]; return null; }
  function find(d, id) {
    for (var i = 0; i < d.menus.length; i++) for (var j = 0; j < d.menus[i].sections.length; j++) {
      var s = d.menus[i].sections[j]; for (var k = 0; k < s.items.length; k++) if (s.items[k].id === id) return { item: s.items[k], menu: d.menus[i], section: s, index: k };
    }
    return null;
  }
  function eachItem(d, fn) { d.menus.forEach(function (m) { m.sections.forEach(function (s) { s.items.forEach(function (it) { fn(it, m, s); }); }); }); }
  function money(n) { if (n == null || n === '') return ''; n = +n; return '$' + (Math.round(n * 100) % 100 === 0 ? String(Math.round(n)) : n.toFixed(2)); }
  function fromPrice(it) { if (it.p != null) return +it.p; if (it.v && it.v.length) return Math.min.apply(null, it.v.map(function (v) { return +v[1]; })); return null; }
  function priceLabel(it) { if (it.p != null) return money(it.p); if (it.v && it.v.length) return it.v.map(function (v) { return money(v[1]); }).join(' / '); return ''; }
  function orderable(it, m) { return !!((m && m.order) || it.to) && !it.sold; }
  var DIETS = ['Vegetarian', 'Vegan', 'Dairy free'];           /* filters people choose */
  var ALLERGENS = ['Shellfish', 'Tree nuts', 'Peanuts', 'Eggs']; /* "contains" flags the restaurant publishes */

  /* ================= photos ================= */
  function media() { return load('media', function () { return {}; }); }
  function mediaPut(dataUrl) { var m = media(), id = uid('p'); m[id] = dataUrl; if (!write(K.media, m)) { delete m[id]; return null; } emit('media'); return 'u:' + id; }
  function mediaDrop(ref) { var m = media(); delete m[String(ref).slice(2)]; write(K.media, m); emit('media'); }
  /* ref is a bundled photo slug ("cobb-salad") or an upload ("u:abc"); base is the page's path back to the site root ("", "../", "../../") */
  function photo(ref, base, small) { if (!ref) return ''; if (String(ref).indexOf('u:') === 0) return media()[String(ref).slice(2)] || ''; return (base || '') + 'assets/img/' + ref + (small ? '-sm' : '') + '.webp'; }

  /* ================= hours ================= */
  /* periods for one Nassau date, after special days and temporary closures */
  function dayPeriods(d, ymd) {
    var h = d.hours, i;
    for (i = 0; i < (h.closures || []).length; i++) { var c = h.closures[i]; if (c.from && ymd >= c.from && ymd <= (c.to || c.from)) return { periods: [], closed: true, name: c.reason || 'Temporarily closed', kind: 'closure' }; }
    for (i = 0; i < (h.special || []).length; i++) { var s = h.special[i]; if (s.date === ymd) return { periods: s.closed ? [] : (s.periods || []), closed: !!s.closed || !(s.periods || []).length, name: s.name || 'Special hours', kind: 'special' }; }
    var p = h.week[dowOf(ymd)] || []; return { periods: p, closed: !p.length, name: '', kind: 'regular' };
  }
  function dayWord(ymd, today) { return ymd === today ? 'today' : ymd === addDays(today, 1) ? 'tomorrow' : DOW[dowOf(ymd)]; }
  /* { open, label, sub, until, next:{ymd,hm}, name } for a moment in time */
  function status(d, when) {
    var n = nas(when), dp = dayPeriods(d, n.ymd), i, p;
    for (i = 0; i < dp.periods.length; i++) { p = dp.periods[i]; if (n.mins >= mins(p[0]) && n.mins < mins(p[1])) return { open: true, until: p[1], closingSoon: mins(p[1]) - n.mins <= 30, label: 'Open now', sub: 'until ' + t12(p[1]), name: dp.name, ymd: n.ymd }; }
    var next = null;
    for (i = 0; i < dp.periods.length && !next; i++) if (mins(dp.periods[i][0]) > n.mins) next = { ymd: n.ymd, hm: dp.periods[i][0] };
    for (var k = 1; k <= 14 && !next; k++) { var y = addDays(n.ymd, k), q = dayPeriods(d, y); if (q.periods.length) next = { ymd: y, hm: q.periods[0][0] }; }
    return { open: false, label: 'Closed now', sub: next ? 'opens ' + dayWord(next.ymd, n.ymd) + ' at ' + t12(next.hm) : 'see hours', next: next, name: dp.closed ? dp.name : '', ymd: n.ymd };
  }
  /* seven rows starting Sunday for the hours table; today flagged */
  function weekRows(d, when) {
    var n = nas(when), start = addDays(n.ymd, -n.dow), rows = [];
    for (var i = 0; i < 7; i++) { var y = addDays(start, i), dp = dayPeriods(d, y); rows.push({ day: DOW[i], ymd: y, today: y === n.ymd, periods: dp.periods, closed: dp.closed, name: dp.name, regular: d.hours.week[i] || [] }); }
    return rows;
  }
  /* the menus being served on a date: [{ menu, from, to, now }] clipped to that day's open periods */
  function servingOn(d, ymd, when) {
    var dp = dayPeriods(d, ymd), dow = dowOf(ymd), n = nas(when), out = [];
    if (dp.closed) return out;
    (d.hours.service || []).forEach(function (s) {
      if (s.days.indexOf(dow) < 0) return;
      var inside = dp.kind !== 'regular' || dp.periods.some(function (p) { return mins(s.from) < mins(p[1]) && mins(s.to) > mins(p[0]); });
      if (!inside) return;
      out.push({ menu: s.menu, from: s.from, to: s.to, now: n.ymd === ymd && n.mins >= mins(s.from) && n.mins < mins(s.to) });
    });
    return out.sort(function (a, b) { return mins(a.from) - mins(b.from); });
  }
  function servingNow(d, when) { var n = nas(when); var s = servingOn(d, n.ymd, when).filter(function (x) { return x.now; })[0]; return s && status(d, when).open ? s.menu : null; }
  /* the menu to point "today's menu" at: what is on now, else the next service today, else the next open day's first */
  function todaysMenu(d, when) {
    var n = nas(when), i, s;
    for (i = 0; i < 8; i++) { var y = addDays(n.ymd, i); s = servingOn(d, y, when).filter(function (x) { return i > 0 || x.now || mins(x.to) > n.mins; }); if (s.length) return { menu: (s.filter(function (x) { return x.now; })[0] || s[0]).menu, ymd: y, isNow: i === 0 && s.some(function (x) { return x.now; }), from: s[0].from, to: s[0].to }; }
    return { menu: 'lunch', ymd: n.ymd, isNow: false };
  }
  /* part of the day for the homepage mood: morning | midday | weekend | evening */
  function dayPart(d, when) { var n = nas(when); if (n.mins >= 1020 || n.mins < 300) return 'evening'; if (n.dow === 0 || n.dow === 6) return 'weekend'; return n.mins < 660 ? 'morning' : 'midday'; }
  /* pickup times: next two days that have any, 15 minute steps, first one at least 20 minutes out */
  function pickupSlots(d, when) {
    var n = nas(when), days = [], y = n.ymd;
    for (var k = 0; k < 10 && days.length < 2; k++, y = addDays(y, 1)) {
      var dp = dayPeriods(d, y), slots = [];
      dp.periods.forEach(function (p) {
        var a = mins(p[0]) + 15, b = mins(p[1]) - 15; if (k === 0) a = Math.max(a, Math.ceil((n.mins + 20) / 15) * 15);
        for (var t = a; t <= b; t += 15) slots.push({ hm: hmOf(t), label: t12(hmOf(t)), iso: nasDate(y, hmOf(t)).toISOString() });
      });
      if (slots.length) days.push({ ymd: y, label: y === n.ymd ? 'Today' : y === addDays(n.ymd, 1) ? 'Tomorrow' : DOW[dowOf(y)], date: shortDate(y), slots: slots });
    }
    return days;
  }
  /* is the weekend special showing on this date? */
  function specialState(d, when) {
    var s = d.special || {}, today = nas(when).ymd;
    if (!s.on) return 'off'; if (s.end && today > s.end) return 'expired'; if (s.start && today < s.start) return 'scheduled'; return 'live';
  }

  /* ================= cart + demo orders ================= */
  function cart() { return load('cart', function () { return { lines: [] }; }); }
  function saveCart(c) { cache.cart = c; write(K.cart, c); emit('cart'); }
  /* line: { id, n, qty, unit, opts:[text], note } — identical lines merge */
  function cartAdd(line) {
    var c = cart(), key = line.id + '|' + (line.opts || []).join(';') + '|' + (line.note || '');
    var hit = c.lines.filter(function (l) { return l.key === key; })[0];
    if (hit) hit.qty += line.qty || 1; else c.lines.push({ key: key, id: line.id, n: line.n, qty: line.qty || 1, unit: +line.unit, opts: line.opts || [], note: line.note || '', photo: line.photo || '' });
    saveCart(c);
  }
  function cartQty(key, qty) { var c = cart(); c.lines = c.lines.filter(function (l) { if (l.key === key) l.qty = qty; return l.qty > 0; }); saveCart(c); }
  function cartClear() { saveCart({ lines: [] }); }
  var VAT = 0.10;
  function totals(lines) { var sub = 0, n = 0; (lines || []).forEach(function (l) { sub += l.unit * l.qty; n += l.qty; }); var vat = Math.round(sub * VAT * 100) / 100; return { count: n, sub: sub, vat: vat, total: Math.round((sub + vat) * 100) / 100 }; }
  /* place a DEMO order: stored in this browser only */
  function placeOrder(o) {
    var id; updateOps(function (x) { x.seq = (x.seq || 1046) + 1; id = 'MB-' + (x.seq - 1); x.orders.unshift({ id: id, status: 'new', name: o.name, phone: o.phone || '', note: o.note || '', lines: clone(o.lines), placedAt: now().toISOString(), pickupAt: o.pickupAt, pickupLabel: o.pickupLabel || '' }); });
    cartClear(); return id;
  }
  function setOrder(id, patch) { updateOps(function (x) { x.orders.forEach(function (o) { if (o.id === id) for (var k in patch) o[k] = patch[k]; }); }); }
  function addInquiry(q) { var id; updateOps(function (x) { x.iseq = (x.iseq || 207) + 1; id = 'CQ-' + x.iseq; q.id = id; q.status = 'new'; q.receivedAt = now().toISOString(); q.internal = ''; q.estimate = []; x.inquiries.unshift(q); }); return id; }
  function setInquiry(id, patch) { updateOps(function (x) { x.inquiries.forEach(function (o) { if (o.id === id) for (var k in patch) o[k] = patch[k]; }); }); }

  root.MB = {
    TZ: TZ, DOW: DOW, DOW3: DOW3, MON: MON, VAT: VAT, DIETS: DIETS, ALLERGENS: ALLERGENS, keys: K,
    now: now, nas: nas, nasDate: nasDate, addDays: addDays, dowOf: dowOf, mins: mins, hmOf: hmOf, t12: t12, range12: range12, longDate: longDate, shortDate: shortDate, setClock: setClock, clockPinned: function () { return offset !== 0; },
    on: on, emit: emit, uid: uid, clone: clone, error: function () { return lastError; },
    live: live, draft: draft, doc: doc, preview: preview, update: update, updateLive: updateLive, dirty: dirty, publish: publish, discard: discard, reset: reset,
    ops: ops, updateOps: updateOps, placeOrder: placeOrder, setOrder: setOrder, addInquiry: addInquiry, setInquiry: setInquiry,
    menu: menu, find: find, eachItem: eachItem, money: money, fromPrice: fromPrice, priceLabel: priceLabel, orderable: orderable,
    media: media, mediaPut: mediaPut, mediaDrop: mediaDrop, photo: photo,
    dayPeriods: dayPeriods, status: status, weekRows: weekRows, servingOn: servingOn, servingNow: servingNow, todaysMenu: todaysMenu, dayPart: dayPart, pickupSlots: pickupSlots, specialState: specialState,
    cart: cart, cartAdd: cartAdd, cartQty: cartQty, cartClear: cartClear, totals: totals
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.MB;
})(typeof window !== 'undefined' ? window : globalThis);
