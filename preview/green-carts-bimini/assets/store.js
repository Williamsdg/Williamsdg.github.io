/* Green Carts Bimini concept: shared demo store (window.GC).
   One localStorage document shared by the website, customer portal, Green Carts HQ and the staff app.
   Nothing here talks to a server: no payments, messages or reservations leave the browser. */
(function (g) {
  'use strict';
  var D = g.GCDATA || (typeof require !== 'undefined' ? require('./data.js') : null);
  var KEY = 'gcb-demo-v1', TZ = 'America/Nassau';
  var hasLS = false;
  try { hasLS = typeof localStorage !== 'undefined' && !!localStorage; } catch (e) { hasLS = false; }
  var listeners = [], bc = null;
  var GC = { KEY: KEY, TZ: TZ, state: null, previewDraft: false };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ------------------------------------------------------------------ Bahamas time */
  var _fake = null; // tests can pin "now"
  GC.setNow = function (iso) { _fake = iso; };
  function nassau() {
    if (_fake) return { date: _fake.slice(0, 10), time: _fake.slice(11, 16) };
    var p = {}, parts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    parts.forEach(function (x) { p[x.type] = x.value; });
    return { date: p.year + '-' + p.month + '-' + p.day, time: (p.hour === '24' ? '00' : p.hour) + ':' + p.minute };
  }
  GC.today = function () { return nassau().date; };
  GC.nowTime = function () { return nassau().time; };
  GC.stamp = function () { var n = nassau(); return n.date + ' ' + n.time; };
  function toUTC(d) { var a = d.split('-'); return Date.UTC(+a[0], +a[1] - 1, +a[2]); }
  GC.addDays = function (d, n) { return new Date(toUTC(d) + n * 864e5).toISOString().slice(0, 10); };
  GC.diffDays = function (a, b) { return Math.round((toUTC(b) - toUTC(a)) / 864e5); };
  GC.mins = function (t) { var a = (t || '00:00').split(':'); return +a[0] * 60 + +a[1]; };
  GC.hhmm = function (m) { m = ((m % 1440) + 1440) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  GC.fmtDate = function (d, style) {
    if (!d) return '';
    var dt = new Date(toUTC(d.slice(0, 10))), m = dt.getUTCMonth(), day = dt.getUTCDate(), w = dt.getUTCDay(), y = dt.getUTCFullYear();
    if (style === 'long') return DOWL[w] + ', ' + MONL[m] + ' ' + day + ', ' + y;
    if (style === 'dow') return DOW[w] + ' ' + day;
    if (style === 'md') return MON[m] + ' ' + day;
    if (style === 'full') return MON[m] + ' ' + day + ', ' + y;
    return DOW[w] + ', ' + MON[m] + ' ' + day;
  };
  GC.fmtTime = function (t) { if (!t) return ''; var m = GC.mins(t), h = Math.floor(m / 60), mm = m % 60; return ((h % 12) || 12) + ':' + ('0' + mm).slice(-2) + (h < 12 ? ' AM' : ' PM'); };
  GC.fmtStamp = function (s) { return s ? GC.fmtDate(s.slice(0, 10), 'md') + ', ' + GC.fmtTime(s.slice(11, 16)) : ''; };
  GC.money = function (n) { n = Math.round((+n || 0) * 100) / 100; var neg = n < 0; n = Math.abs(n); var s = n % 1 ? n.toFixed(2) : String(n); s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (neg ? '-$' : '$') + s; };
  GC.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  GC.dateRange = function (a, b) { return a === b ? GC.fmtDate(a) : GC.fmtDate(a) + ' to ' + GC.fmtDate(b); };

  /* ------------------------------------------------------------------ persistence + events */
  function emit(why) { listeners.slice().forEach(function (fn) { try { fn(why || 'change'); } catch (e) { if (g.console) console.error(e); } }); }
  GC.on = function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; };
  GC.save = function (why) {
    var s = GC.state; s.v = (s.v || 0) + 1;
    if (hasLS) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { GC.lastError = 'Storage is full. Reset the demo data to continue.'; } }
    if (bc) { try { bc.postMessage({ v: s.v }); } catch (e) { /* closed */ } }
    emit(why);
  };
  function read() { if (!hasLS) return null; try { var raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  GC.load = function () {
    var s = read();
    if (!s || s.schema !== 3) { s = seed(GC.today()); GC.state = s; if (hasLS) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } } }
    else { GC.state = s; roll(); }
    return GC.state;
  };
  GC.reset = function () { GC.state = seed(GC.today()); GC.save('reset'); };
  function sync() { var s = read(); if (s && s.schema === 3 && (!GC.state || s.v !== GC.state.v)) { GC.state = s; emit('sync'); } }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) sync(); });
    try { bc = new BroadcastChannel(KEY); bc.onmessage = sync; } catch (e) { bc = null; }
    try { GC.previewDraft = /[?&]preview=draft/.test(location.search); } catch (e) { /* no location */ }
  }

  /* ------------------------------------------------------------------ content: live + draft */
  GC.content = function () { var s = GC.state; return GC.previewDraft && s.draft ? s.draft : s.content; };
  GC.hasDraft = function () { return !!GC.state.draft; };
  GC.editDraft = function (fn) { var s = GC.state; if (!s.draft) s.draft = clone(s.content); fn(s.draft); s.draftAt = GC.stamp(); GC.save('draft'); };
  GC.publish = function () { var s = GC.state; if (!s.draft) return false; s.content = s.draft; s.draft = null; s.publishedAt = GC.stamp(); log('Website changes published', 'site'); GC.save('publish'); return true; };
  GC.discardDraft = function () { GC.state.draft = null; GC.save('draft'); };
  GC.draftChanges = function () {
    var s = GC.state, out = []; if (!s.draft) return out;
    Object.keys(s.draft).forEach(function (k) { if (JSON.stringify(s.draft[k]) !== JSON.stringify(s.content[k])) out.push(k); });
    return out;
  };
  GC.settings = function () { return GC.state.settings; };
  GC.setSettings = function (patch) { Object.assign(GC.state.settings, patch); GC.save('settings'); };

  /* ------------------------------------------------------------------ lookups */
  GC.models = function (activeOnly, c) { c = c || GC.content(); return c.models.filter(function (m) { return !activeOnly || m.active; }); };
  GC.model = function (id, c) { return (c || GC.content()).models.filter(function (m) { return m.id === id; })[0] || null; };
  GC.unit = function (id) { return GC.state.units.filter(function (u) { return u.id === id; })[0] || null; };
  GC.res = function (ref) { ref = String(ref || '').trim().toUpperCase(); return GC.state.reservations.filter(function (r) { return r.ref === ref; })[0] || null; };
  GC.ticket = function (id) { return GC.state.tickets.filter(function (t) { return t.id === id; })[0] || null; };
  GC.poi = function (id, c) { return (c || GC.content()).pois.filter(function (p) { return p.id === id; })[0] || null; };
  function live(r) { return r.status !== 'cancelled' && r.status !== 'returned'; }
  function overlap(a1, a2, b1, b2) { return a1 <= b2 && b1 <= a2; }
  // Does this reservation hold its carts on any of the dates? A returned cart is free again from the day it came back.
  var seeding = false;
  function holds(r, start, end) {
    if (r.status === 'cancelled') return false;
    if (r.status !== 'returned' || seeding) return overlap(r.start, r.end, start, end);
    var last = r.inAt ? GC.addDays(r.inAt.slice(0, 10), -1) : r.end; if (last > r.end) last = r.end;
    return last >= r.start && overlap(r.start, last, start, end);
  }

  /* ------------------------------------------------------------------ availability */
  // A cart is blocked by an open out-of-service ticket from the day it was raised until it is completed.
  GC.blockingTicket = function (unitId) { return GC.state.tickets.filter(function (t) { return t.unitId === unitId && t.outOfService && t.status !== 'done'; })[0] || null; };
  GC.unitFree = function (unitId, start, end, excludeRef) {
    var u = GC.unit(unitId); if (!u || u.retired) return false;
    var t = GC.blockingTicket(unitId);
    if (t && (!t.backOn || t.backOn > start)) return false;
    return !GC.state.reservations.some(function (r) {
      return r.ref !== excludeRef && holds(r, start, end) && r.carts.some(function (c) { return c.unitId === unitId; });
    });
  };
  GC.freeUnits = function (modelId, start, end, excludeRef) {
    return GC.state.units.filter(function (u) { return u.modelId === modelId && GC.unitFree(u.id, start, end, excludeRef); });
  };
  // Carts of a model already promised (assigned or not) for the dates.
  function unassignedDemand(modelId, start, end, excludeRef) {
    var n = 0; GC.state.reservations.forEach(function (r) {
      if (live(r) && r.ref !== excludeRef && overlap(r.start, r.end, start, end)) r.carts.forEach(function (c) { if (c.modelId === modelId && !c.unitId) n++; });
    }); return n;
  }
  GC.availableCount = function (modelId, start, end, excludeRef) { return Math.max(0, GC.freeUnits(modelId, start, end, excludeRef).length - unassignedDemand(modelId, start, end, excludeRef)); };
  GC.availability = function (start, end) { var out = {}; GC.models(true).forEach(function (m) { out[m.id] = GC.availableCount(m.id, start, end); }); return out; };

  // Smallest set of carts that seats the party: fewest carts, then fewest spare seats, then lowest price.
  GC.recommend = function (pax, start, end) {
    pax = Math.max(1, +pax || 1);
    var ms = GC.models(true), avail = start ? GC.availability(start, end || start) : null, best = null;
    function walk(i, picks, seats, cost) {
      if (seats >= pax) { var n = picks.length, key = [n, seats - pax, cost]; if (!best || key[0] < best.key[0] || (key[0] === best.key[0] && (key[1] < best.key[1] || (key[1] === best.key[1] && key[2] < best.key[2])))) best = { key: key, picks: picks.slice() }; return; }
      if (picks.length >= 5 || i >= ms.length) return;
      for (var j = i; j < ms.length; j++) {
        var used = picks.filter(function (p) { return p === ms[j].id; }).length;
        if (avail && used >= avail[ms[j].id]) continue;
        picks.push(ms[j].id); walk(j, picks, seats + ms[j].seats, cost + ms[j].rate); picks.pop();
      }
    }
    walk(0, [], 0, 0);
    if (!best) return { carts: [], seats: 0, ok: false };
    return { carts: best.picks, seats: best.key[1] + pax, ok: true };
  };

  /* ------------------------------------------------------------------ pricing */
  GC.rentalDays = function (start, end, pickupTime, returnTime) {
    var cal = GC.diffDays(start, end) + 1;
    if (GC.state.settings.dayBasis === 'calendar') return Math.max(1, cal);
    var hours = GC.diffDays(start, end) * 24 + (GC.mins(returnTime || '17:00') - GC.mins(pickupTime || '09:00')) / 60;
    return Math.max(1, Math.ceil((hours - 0.01) / 24));
  };
  GC.rateFor = function (modelId, date, c) {
    var m = GC.model(modelId, c); if (!m) return 0; var rate = m.rate, md = date.slice(5);
    (c || GC.content()).seasons.forEach(function (s) { if (s.active && (s.start <= s.end ? (md >= s.start && md <= s.end) : (md >= s.start || md <= s.end))) rate = Math.round(rate * (1 + s.adjustPct / 100)); });
    return rate;
  };
  GC.findPromo = function (code) { code = String(code || '').trim().toUpperCase(); if (!code) return null; return GC.content().promos.filter(function (p) { return p.active && p.code.toUpperCase() === code; })[0] || null; };
  GC.quote = function (q) {
    var c = GC.content(), st = GC.state.settings, days = GC.rentalDays(q.start, q.end, q.pickupTime, q.returnTime), lines = [], base = 0, ex = 0;
    (q.carts || []).forEach(function (id) {
      var m = GC.model(id); if (!m) return; var sum = 0; for (var i = 0; i < days; i++) sum += GC.rateFor(id, GC.addDays(q.start, i));
      base += sum; lines.push({ label: m.name + ', ' + days + (days === 1 ? ' day' : ' days'), amount: sum, kind: 'cart' });
    });
    (q.extras || []).forEach(function (id) {
      var e = c.extras.filter(function (x) { return x.id === id && x.active; })[0]; if (!e) return; var amt = e.per === 'day' ? e.price * days : e.price;
      ex += amt; lines.push({ label: e.name, amount: amt, kind: 'extra', proposed: !!e.proposed });
    });
    var promo = GC.findPromo(q.promoCode), disc = 0;
    if (promo) { disc = promo.type === 'pct' ? Math.round(base * promo.value) / 100 : Math.min(base, promo.value); lines.push({ label: 'Offer ' + promo.code, amount: -disc, kind: 'discount' }); }
    var sub = base + ex - disc, tax = st.taxPct ? Math.round(sub * st.taxPct) / 100 : 0;
    if (tax) lines.push({ label: st.taxLabel + ' ' + st.taxPct + '%', amount: tax, kind: 'tax' });
    var total = Math.round((sub + tax) * 100) / 100, n = (q.carts || []).length || 1;
    var full = days === 1 && st.oneDayFull, dueNow = full ? total : Math.min(total, st.depositAmount * n);
    return { days: days, lines: lines, base: base, extras: ex, discount: disc, tax: tax, total: total, rule: full ? 'full' : 'deposit', dueNow: dueNow, dueLater: Math.round((total - dueNow) * 100) / 100 };
  };

  /* ------------------------------------------------------------------ reservations */
  function log(text, kind, ref) { var s = GC.state; s.activity.unshift({ at: GC.stamp(), text: text, kind: kind || 'info', ref: ref || '' }); if (s.activity.length > 120) s.activity.length = 120; }
  GC.log = function (text, kind, ref) { log(text, kind, ref); GC.save('log'); };
  function newRef() { var r; do { r = 'GCB-' + (1000 + Math.floor(Math.random() * 9000)); } while (GC.res(r)); return r; }
  function err(code, message) { var e = new Error(message); e.code = code; return e; }
  GC.paidTotal = function (ref) { return GC.state.payments.filter(function (p) { return p.ref === ref; }).reduce(function (a, p) { return a + p.amount; }, 0); };
  GC.balance = function (r) { r = typeof r === 'string' ? GC.res(r) : r; if (!r || r.status === 'cancelled') return 0; return Math.max(0, Math.round((r.pricing.total - GC.paidTotal(r.ref)) * 100) / 100); };
  GC.payStatus = function (r) {
    r = typeof r === 'string' ? GC.res(r) : r; var paid = GC.paidTotal(r.ref), refunded = GC.state.payments.some(function (p) { return p.ref === r.ref && p.kind === 'refund'; });
    if (refunded && paid <= 0) return 'refunded';
    if (paid <= 0) return 'unpaid';
    if (paid >= r.pricing.total - 0.005) return 'paid';
    return 'deposit';
  };
  function pay(ref, amount, kind, method, note, at, isSeed) {
    var s = GC.state, p = { id: 'PAY-' + (5000 + s.payments.length + 1), ref: ref, at: at || GC.stamp(), amount: Math.round(amount * 100) / 100, kind: kind, method: method || 'Card (demo)', note: note || '' };
    if (isSeed) p.seed = true; s.payments.push(p); return p;
  }
  GC.recordPayment = function (ref, amount, kind, method, note) {
    var r = GC.res(ref); if (!r) throw err('missing', 'Reservation not found.');
    amount = +amount; if (!(amount > 0)) throw err('amount', 'Enter an amount above zero.');
    var p = pay(r.ref, amount, kind || (amount >= GC.balance(r) ? 'balance' : 'deposit'), method, note);
    if (r.status === 'requested') r.status = 'confirmed';
    log(GC.money(amount) + ' recorded for ' + r.customer.name, 'payment', r.ref); GC.save('payment'); return p;
  };
  GC.refund = function (ref, amount, note) {
    var r = GC.res(ref); if (!r) throw err('missing', 'Reservation not found.');
    amount = Math.min(+amount, GC.paidTotal(r.ref)); if (!(amount > 0)) throw err('amount', 'Nothing to refund.');
    var p = pay(r.ref, -amount, 'refund', 'Refund (demo)', note); log(GC.money(amount) + ' refunded to ' + r.customer.name, 'payment', r.ref); GC.save('payment'); return p;
  };
  // input: {customer, pax, carts:[modelId], start, end, pickupTime, returnTime, arrival, pickupLocation, extras, promoCode, notes, driverConfirmed, itineraryId}
  GC.createReservation = function (input, opt) {
    opt = opt || {}; var s = GC.state;
    if (!input.start || !input.end || input.end < input.start) throw err('dates', 'Choose a return date on or after the pickup date.');
    if (!input.carts || !input.carts.length) throw err('carts', 'Choose at least one golf cart.');
    var need = {}; input.carts.forEach(function (id) { need[id] = (need[id] || 0) + 1; });
    Object.keys(need).forEach(function (id) { if (GC.availableCount(id, input.start, input.end) < need[id]) throw err('unavailable', (GC.model(id) || { name: 'That cart' }).name + ' is not available for those dates.'); });
    var taken = {}, carts = input.carts.map(function (id, i) {
      var want = opt.units && opt.units[i], free = GC.freeUnits(id, input.start, input.end).filter(function (u) { return !taken[u.id]; });
      var u = want ? free.filter(function (x) { return x.id === want; })[0] : (opt.assign === false ? null : free[0]);
      if (want && !u) throw err('conflict', want + ' is already booked or out of service for those dates.');
      if (u) taken[u.id] = 1; return { modelId: id, unitId: u ? u.id : null };
    });
    var r = {
      ref: opt.ref || newRef(), status: opt.status || 'confirmed', source: opt.source || 'online', createdAt: opt.createdAt || GC.stamp(),
      customer: { name: input.customer.name || '', email: input.customer.email || '', phone: input.customer.phone || '', whatsapp: input.customer.whatsapp || '' },
      pax: +input.pax || 1, carts: carts, start: input.start, end: input.end, pickupTime: input.pickupTime || '09:00', returnTime: input.returnTime || '17:00',
      arrival: input.arrival || { method: 'island' }, pickupLocation: input.pickupLocation || s.settings.pickupDefault,
      extras: input.extras || [], promoCode: input.promoCode || '', notes: input.notes || '', driverConfirmed: !!input.driverConfirmed,
      itineraryId: input.itineraryId || '', dispatch: { delivery: 'pending', ret: 'pending' }, reminders: [], log: []
    };
    if (opt.seed) r.seed = true;
    r.pricing = GC.quote({ carts: input.carts, start: r.start, end: r.end, pickupTime: r.pickupTime, returnTime: r.returnTime, extras: r.extras, promoCode: r.promoCode });
    s.reservations.push(r);
    if (opt.pay === 'full') pay(r.ref, r.pricing.total, 'full', opt.method, '', opt.payAt, opt.seed);
    else if (opt.pay === 'due') pay(r.ref, r.pricing.dueNow, r.pricing.rule === 'full' ? 'full' : 'deposit', opt.method, '', opt.payAt, opt.seed);
    if (!opt.silent) { log('New reservation ' + r.ref + ' for ' + r.customer.name + ' (' + r.source + ')', 'reservation', r.ref); GC.save('reservation'); }
    return r;
  };
  GC.updateReservation = function (ref, patch) {
    var r = GC.res(ref); if (!r) throw err('missing', 'Reservation not found.');
    var start = patch.start || r.start, end = patch.end || r.end;
    if (end < start) throw err('dates', 'The return date must be on or after the pickup date.');
    if (start !== r.start || end !== r.end) r.carts.forEach(function (c) { if (c.unitId && !GC.unitFree(c.unitId, start, end, r.ref)) throw err('conflict', c.unitId + ' is not free for the new dates. Assign another cart first.'); });
    ['start', 'end', 'pickupTime', 'returnTime', 'pax', 'pickupLocation', 'notes', 'status', 'arrival', 'extras', 'promoCode'].forEach(function (k) { if (patch[k] !== undefined) r[k] = patch[k]; });
    if (patch.customer) Object.assign(r.customer, patch.customer);
    r.pricing = GC.quote({ carts: r.carts.map(function (c) { return c.modelId; }), start: r.start, end: r.end, pickupTime: r.pickupTime, returnTime: r.returnTime, extras: r.extras, promoCode: r.promoCode });
    log('Reservation ' + r.ref + ' updated', 'reservation', r.ref); GC.save('reservation'); return r;
  };
  GC.assignUnit = function (ref, idx, unitId) {
    var r = GC.res(ref); if (!r) throw err('missing', 'Reservation not found.'); var c = r.carts[idx]; if (!c) throw err('missing', 'Cart not found.');
    if (unitId) {
      var u = GC.unit(unitId); if (!u) throw err('missing', 'Cart not found.');
      if (r.carts.some(function (x, i) { return i !== idx && x.unitId === unitId; })) throw err('conflict', unitId + ' is already on this reservation.');
      if (!GC.unitFree(unitId, r.start, r.end, r.ref)) throw err('conflict', unitId + ' is already booked or out of service for ' + GC.dateRange(r.start, r.end) + '.');
      if (u.modelId !== c.modelId) { c.modelId = u.modelId; r.pricing = GC.quote({ carts: r.carts.map(function (x) { return x.modelId; }), start: r.start, end: r.end, pickupTime: r.pickupTime, returnTime: r.returnTime, extras: r.extras, promoCode: r.promoCode }); }
    }
    c.unitId = unitId || null; log((unitId || 'No cart') + ' assigned to ' + r.ref, 'reservation', r.ref); GC.save('assign'); return r;
  };
  GC.cancelReservation = function (ref, opt) {
    var r = GC.res(ref); if (!r) throw err('missing', 'Reservation not found.'); r.status = 'cancelled'; r.cancelledAt = GC.stamp();
    log('Reservation ' + r.ref + ' cancelled', 'reservation', r.ref);
    if (opt && opt.refund) { var paid = GC.paidTotal(r.ref); if (paid > 0) pay(r.ref, -paid, 'refund', 'Refund (demo)', 'Cancellation'); }
    GC.save('reservation'); return r;
  };
  GC.checkOut = function (ref, by) {
    var r = GC.res(ref); if (!r) throw err('missing', 'Reservation not found.');
    if (r.carts.some(function (c) { return !c.unitId; })) throw err('unassigned', 'Assign a cart before checking out.');
    r.status = 'out'; r.outAt = GC.stamp(); r.dispatch.delivery = 'delivered'; r.dispatch.ret = 'due';
    log(r.carts.map(function (c) { return c.unitId; }).join(' + ') + ' checked out to ' + r.customer.name + (by ? ' by ' + by : ''), 'dispatch', r.ref); GC.save('checkout'); return r;
  };
  GC.checkIn = function (ref, note, by) {
    var r = GC.res(ref); if (!r) throw err('missing', 'Reservation not found.');
    r.status = 'returned'; r.inAt = GC.stamp(); r.dispatch.ret = 'returned';
    r.carts.forEach(function (c) { var u = GC.unit(c.unitId); if (u) u.conditionReports.unshift({ at: GC.stamp(), by: by || 'Staff', note: note || 'Returned in good condition.', ref: r.ref }); });
    log(r.carts.map(function (c) { return c.unitId; }).join(' + ') + ' returned by ' + r.customer.name, 'dispatch', r.ref); GC.save('checkin'); return r;
  };
  GC.setDispatch = function (ref, patch) { var r = GC.res(ref); if (!r) return null; Object.assign(r.dispatch, patch); log('Dispatch updated for ' + r.ref + ': ' + Object.keys(patch).map(function (k) { return patch[k]; }).join(', '), 'dispatch', r.ref); GC.save('dispatch'); return r; };
  GC.sendReminder = function (ref, type) { var r = GC.res(ref); if (!r) return null; r.reminders.push({ at: GC.stamp(), type: type || 'pickup' }); log('Pickup reminder simulated for ' + r.customer.name + ' (nothing was sent)', 'message', r.ref); GC.save('reminder'); return r; };
  GC.requestExtension = function (ref, newEnd) {
    var r = GC.res(ref); if (!r) throw err('missing', 'Reservation not found.'); if (!(newEnd > r.end)) throw err('dates', 'Choose a date after your current return date.');
    var ok = r.carts.every(function (c) { return !c.unitId || GC.unitFree(c.unitId, r.start, newEnd, r.ref); });
    r.extension = { requestedEnd: newEnd, at: GC.stamp(), status: 'pending', available: ok };
    log(r.customer.name + ' asked to extend ' + r.ref + ' to ' + GC.fmtDate(newEnd), 'request', r.ref); GC.save('extension'); return r;
  };
  GC.decideExtension = function (ref, approve) {
    var r = GC.res(ref); if (!r || !r.extension) return null;
    if (approve) { GC.updateReservation(ref, { end: r.extension.requestedEnd }); r.extension.status = 'approved'; } else r.extension.status = 'declined';
    log('Extension ' + r.extension.status + ' for ' + r.ref, 'request', r.ref); GC.save('extension'); return r;
  };
  GC.cartsLabel = function (r) { return r.carts.map(function (c) { var m = GC.model(c.modelId, GC.state.content) || GC.model(c.modelId); return (m ? m.name : c.modelId) + (c.unitId ? ' (' + c.unitId + ')' : ''); }).join(' + '); };
  GC.arrivalLabel = function (a) { var m = D.arrival.methods.filter(function (x) { return x.id === (a && a.method); })[0]; return m ? m.name : 'Not given'; };

  /* ------------------------------------------------------------------ fleet */
  GC.unitStatus = function (id, date) {
    var u = GC.unit(id); if (!u) return 'unknown'; if (u.retired) return 'retired'; date = date || GC.today();
    if (GC.blockingTicket(id)) return 'maintenance';
    var r = GC.state.reservations.filter(function (x) { return live(x) && overlap(x.start, x.end, date, date) && x.carts.some(function (c) { return c.unitId === id; }); })[0];
    if (r) return r.status === 'out' ? 'rented' : 'reserved';
    return 'available';
  };
  GC.unitReservation = function (id, date) { date = date || GC.today(); return GC.state.reservations.filter(function (x) { return live(x) && overlap(x.start, x.end, date, date) && x.carts.some(function (c) { return c.unitId === id; }); })[0] || null; };
  GC.unitStats = function (id) {
    var hist = GC.state.reservations.filter(function (r) { return r.status !== 'cancelled' && r.carts.some(function (c) { return c.unitId === id; }); }).sort(function (a, b) { return a.start < b.start ? 1 : -1; });
    var revenue = hist.reduce(function (a, r) { return a + Math.min(GC.paidTotal(r.ref), r.pricing.total) / r.carts.length; }, 0);
    var tickets = GC.state.tickets.filter(function (t) { return t.unitId === id; });
    var cost = tickets.reduce(function (a, t) { return a + (t.labor || 0) + (t.parts || []).reduce(function (x, p) { return x + (+p.cost || 0); }, 0); }, 0);
    return { history: hist, revenue: Math.round(revenue), tickets: tickets, cost: Math.round(cost), rentals: hist.length };
  };
  GC.addUnit = function (modelId, color) {
    var s = GC.state, n = s.units.reduce(function (a, u) { return Math.max(a, +u.id.slice(3)); }, 0) + 1, id = 'GC-' + ('00' + n).slice(-3);
    var u = { id: id, modelId: modelId, color: color || '', retired: false, lastService: '', nextService: '', conditionReports: [], notes: '' };
    s.units.push(u); log(id + ' added to the fleet', 'fleet'); GC.save('fleet'); return u;
  };
  GC.updateUnit = function (id, patch) { var u = GC.unit(id); if (!u) return null; Object.assign(u, patch); GC.save('fleet'); return u; };

  /* ------------------------------------------------------------------ maintenance */
  GC.createTicket = function (t) {
    var s = GC.state, n = s.tickets.reduce(function (a, x) { return Math.max(a, +x.id.slice(3)); }, 999) + 1;
    var tk = { id: 'MT-' + n, unitId: t.unitId, title: t.title || 'Maintenance', detail: t.detail || '', priority: t.priority || 'medium', kind: t.kind || 'repair',
      status: t.status || (t.kind === 'service' ? 'scheduled' : 'awaiting-repair'), tech: t.tech || '', outOfService: t.outOfService !== false && t.kind !== 'service', backOn: t.backOn || '',
      createdAt: t.createdAt || GC.stamp(), createdBy: t.createdBy || 'Staff', completedAt: '', scheduled: t.scheduled || '', parts: t.parts || [], labor: +t.labor || 0, photos: t.photos || [],
      notes: t.notes || [], issueId: t.issueId || '' };
    if (t.seed) tk.seed = true; if (t.completedAt) { tk.completedAt = t.completedAt; tk.status = 'done'; }
    s.tickets.push(tk);
    if (!t.silent) { log('Ticket ' + tk.id + ' opened for ' + tk.unitId + ': ' + tk.title, 'maintenance'); GC.save('ticket'); }
    return tk;
  };
  GC.updateTicket = function (id, patch) {
    var t = GC.ticket(id); if (!t) return null; var was = t.status; Object.assign(t, patch);
    if (t.status === 'done' && was !== 'done') { t.completedAt = GC.stamp(); var u = GC.unit(t.unitId); if (u) { u.lastService = GC.today(); } log('Ticket ' + t.id + ' completed, ' + t.unitId + ' back in service', 'maintenance'); }
    else if (patch.status && patch.status !== was) log('Ticket ' + t.id + ' moved to ' + patch.status.replace('-', ' '), 'maintenance');
    GC.save('ticket'); return t;
  };
  GC.addTicketNote = function (id, text, by) { var t = GC.ticket(id); if (!t || !text) return null; t.notes.push({ at: GC.stamp(), by: by || 'Staff', text: text }); GC.save('ticket'); return t; };
  GC.ticketCost = function (t) { return (t.labor || 0) + (t.parts || []).reduce(function (a, p) { return a + (+p.cost || 0); }, 0); };
  // Future or current reservations holding a cart that is now out of service, each with a suggested replacement.
  GC.affected = function (unitId) {
    var out = [], today = GC.today();
    GC.state.reservations.forEach(function (r) {
      if (!live(r) || r.end < today || r.status === 'out') return;
      r.carts.forEach(function (c, i) {
        if (c.unitId !== unitId) return;
        var same = GC.freeUnits(c.modelId, r.start, r.end, r.ref)[0], other = null;
        if (!same) { var m = GC.model(c.modelId, GC.state.content); GC.models(true, GC.state.content).some(function (x) { if (m && x.seats >= m.seats && x.id !== c.modelId) { other = GC.freeUnits(x.id, r.start, r.end, r.ref)[0]; return !!other; } return false; }); }
        out.push({ res: r, idx: i, replacement: same || other || null, sameModel: !!same });
      });
    }); return out;
  };
  GC.allAffected = function () { var out = []; GC.state.units.forEach(function (u) { if (GC.blockingTicket(u.id)) out = out.concat(GC.affected(u.id).map(function (a) { a.unitId = u.id; return a; })); }); return out; };

  /* ------------------------------------------------------------------ roadside reports + messages + itineraries */
  GC.ISSUE_TYPES = ['Flat tire', 'Cart will not start', 'Mechanical issue', 'Lost key', 'Accident', 'Other issue'];
  GC.reportIssue = function (i) {
    var s = GC.state, n = s.issues.reduce(function (a, x) { return Math.max(a, +x.id.slice(3)); }, 2000) + 1, r = GC.res(i.ref);
    var it = { id: 'RA-' + n, ref: i.ref || '', unitId: i.unitId || (r && r.carts[0].unitId) || '', customer: r ? r.customer.name : (i.name || 'Guest'), phone: r ? r.customer.phone : '', type: i.type, detail: i.detail || '', photo: i.photo || '', location: i.location || null, at: GC.stamp(), status: 'new', ticketId: '' };
    s.issues.unshift(it); log('Roadside report from ' + it.customer + ': ' + it.type, 'issue', it.ref); GC.save('issue'); return it;
  };
  GC.updateIssue = function (id, patch) { var it = GC.state.issues.filter(function (x) { return x.id === id; })[0]; if (!it) return null; Object.assign(it, patch); GC.save('issue'); return it; };
  GC.issueToTicket = function (id, tech) {
    var it = GC.state.issues.filter(function (x) { return x.id === id; })[0]; if (!it || !it.unitId) return null;
    var t = GC.createTicket({ unitId: it.unitId, title: it.type + ' reported by guest', detail: it.detail, priority: it.type === 'Accident' ? 'urgent' : 'high', tech: tech || '', photos: it.photo ? [it.photo] : [], createdBy: 'Roadside report ' + it.id, issueId: it.id, silent: true });
    it.ticketId = t.id; it.status = 'acknowledged'; log('Roadside report ' + it.id + ' became ticket ' + t.id, 'maintenance'); GC.save('ticket'); return t;
  };
  GC.addMessage = function (m) { var s = GC.state; s.messages.unshift({ id: 'MSG-' + (s.messages.length + 1), at: GC.stamp(), name: m.name, email: m.email, phone: m.phone || '', text: m.text, read: false }); log('Website message from ' + m.name, 'message'); GC.save('message'); };
  GC.saveItinerary = function (it) { var s = GC.state, id = it.id || ('IT-' + Math.random().toString(36).slice(2, 7).toUpperCase()); s.itineraries[id] = { id: id, name: it.name || 'My Bimini day', stops: it.stops.slice(), date: it.date || '', savedAt: GC.stamp() }; GC.save('itinerary'); return s.itineraries[id]; };
  GC.itinerary = function (id) { return GC.state.itineraries[id] || null; };

  /* ------------------------------------------------------------------ people + numbers */
  GC.customers = function () {
    var map = {}; GC.state.reservations.forEach(function (r) {
      var k = (r.customer.email || r.customer.name).toLowerCase(), c = map[k] || (map[k] = { key: k, name: r.customer.name, email: r.customer.email, phone: r.customer.phone, whatsapp: r.customer.whatsapp, rentals: [], spent: 0, last: '' });
      c.rentals.push(r); c.spent += Math.max(0, GC.paidTotal(r.ref)); if (r.start > c.last) c.last = r.start;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return a.last < b.last ? 1 : -1; });
  };
  function cartsOn(date) { var n = 0; GC.state.reservations.forEach(function (r) { if (r.status !== 'cancelled' && overlap(r.start, r.end, date, date)) n += r.carts.length; }); return n; }
  GC.stats = function () {
    var s = GC.state, t = GC.today(), fleet = s.units.filter(function (u) { return !u.retired; }), st = { available: 0, rented: 0, reserved: 0, maintenance: 0 };
    fleet.forEach(function (u) { st[GC.unitStatus(u.id, t)]++; });
    var todays = s.reservations.filter(function (r) { return r.status !== 'cancelled' && overlap(r.start, r.end, t, t); });
    var pickups = s.reservations.filter(function (r) { return r.start === t && (r.status === 'confirmed' || r.status === 'requested'); }).sort(function (a, b) { return a.pickupTime < b.pickupTime ? -1 : 1; });
    var returns = s.reservations.filter(function (r) { return r.end === t && r.status === 'out'; }).sort(function (a, b) { return a.returnTime < b.returnTime ? -1 : 1; });
    var outstanding = s.reservations.filter(live).reduce(function (a, r) { return a + GC.balance(r); }, 0), month = t.slice(0, 7);
    var monthRev = s.payments.filter(function (p) { return p.at.slice(0, 7) === month; }).reduce(function (a, p) { return a + p.amount; }, 0);
    var rev = [], util = [], i, d;
    for (i = 29; i >= 0; i--) { d = GC.addDays(t, -i); rev.push({ date: d, amount: s.payments.filter(function (p) { return p.at.slice(0, 10) === d; }).reduce(function (a, p) { return a + p.amount; }, 0) }); }
    for (i = -13; i <= 14; i++) { d = GC.addDays(t, i); util.push({ date: d, pct: fleet.length ? Math.min(100, Math.round(cartsOn(d) / fleet.length * 100)) : 0 }); }
    var by = {}; s.reservations.forEach(function (r) { if (r.status !== 'cancelled') { var k = r.arrival.method || 'island'; by[k] = (by[k] || 0) + 1; } });
    var mix = {}; s.reservations.forEach(function (r) { if (r.status !== 'cancelled') r.carts.forEach(function (c) { mix[c.modelId] = (mix[c.modelId] || 0) + 1; }); });
    return { fleet: fleet.length, status: st, today: todays, pickups: pickups, returns: returns, outstanding: outstanding, monthRevenue: monthRev,
      maintOpen: s.tickets.filter(function (x) { return x.status !== 'done' && x.kind !== 'service'; }).length, issuesNew: s.issues.filter(function (x) { return x.status === 'new'; }).length,
      utilToday: fleet.length ? Math.round((st.rented + st.reserved) / fleet.length * 100) : 0, revenueByDay: rev, utilByDay: util, byArrival: by, byModel: mix };
  };

  /* ------------------------------------------------------------------ demo seed (fictional) */
  function prng(seedN) { var a = seedN; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function seed(T) {
    var s = { schema: 3, v: 1, seedDay: T, content: null, draft: null, settings: clone(D.settings), units: [], reservations: [], payments: [], tickets: [], issues: [], messages: [], reviews: clone(D.reviews), itineraries: {}, activity: [] };
    s.content = clone({ business: D.business, home: D.home, announcement: D.announcement, models: D.models, policies: D.policies, faqs: D.faqs, extras: D.extras, promos: D.promos, seasons: D.seasons, pois: D.pois, itineraries: D.itineraries, seo: D.seo, gallery: D.gallery });
    GC.state = s; seeding = true;
    var day = function (n) { return GC.addDays(T, n); }, rnd = prng(2417), P = D.demo.people;
    D.demo.units.forEach(function (u, i) {
      s.units.push({ id: u[0], modelId: u[1], color: u[2], retired: false, lastService: day(-(9 + (i * 7) % 38)), nextService: day(22 + (i * 11) % 40), notes: '',
        conditionReports: [{ at: day(-(3 + i % 5)) + ' 17:20', by: 'Sample Employee', note: i % 4 === 3 ? 'Small scuff on rear bumper, noted with photo.' : 'Clean, charged and ready.', ref: '' }] });
    });
    var methods = ['cruise', 'cruise', 'cruise', 'cruise', 'resort', 'resort', 'resort', 'boat', 'air', 'island'];
    function arr(m, i) {
      var sh = D.demo.ships[i % D.demo.ships.length];
      if (m === 'cruise') return { method: m, cruiseLine: sh[0], ship: sh[1], arrivalTime: '08:00', allAboard: '17:00', preferredReturn: '16:00' };
      if (m === 'resort') return { method: m, hotel: D.arrival.hotels[i % 4], pickupPref: 'Hotel entrance' };
      if (m === 'air') return { method: m, flight: 'Sample flight ' + (410 + i), arrivalTime: '10:40' };
      if (m === 'boat') return { method: m, marina: D.arrival.marinas[i % 6] };
      return { method: 'island' };
    }
    function place(m, a) { return m === 'boat' ? 'Delivery to ' + a.marina : m === 'air' ? 'Delivery to Government Dock, Alice Town' : (m === 'resort' && a.hotel.indexOf('Hilton') < 0 ? 'Delivery to ' + a.hotel : D.settings.pickupDefault); }
    function mk(i, pi, model, d0, d1, m, o) {
      o = o || {}; var p = P[pi % P.length], a = arr(m, i), carts = Array.isArray(model) ? model : [model];
      try {
        return GC.createReservation({ customer: { name: p[0], email: p[1], phone: p[2], whatsapp: p[2] }, pax: o.pax || (carts[0] === 'express-l6' ? 5 + (i % 2) : 2 + (i % 3)), carts: carts,
          start: day(d0), end: day(d1), pickupTime: o.pick || (m === 'cruise' ? '09:00' : '10:00'), returnTime: o.ret || (m === 'cruise' ? '16:00' : '17:00'), arrival: a, pickupLocation: place(m, a),
          extras: o.extras || [], notes: o.notes || '', driverConfirmed: true },
        { seed: true, silent: true, ref: o.ref, status: o.status || 'confirmed', source: o.source || (i % 3 === 0 ? 'whatsapp' : 'online'), units: o.units, assign: o.assign, pay: o.pay === undefined ? 'full' : o.pay,
          method: i % 4 === 0 ? 'Zelle' : 'Card (demo)', createdAt: day(Math.min(d0 - 2 - (i % 9), -1)) + ' 1' + (i % 9) + ':1' + (i % 6), payAt: o.payAt || (day(Math.min(d0 - 1 - (i % 5), -1)) + ' 1' + (i % 8) + ':2' + (i % 6)) });
      } catch (e) { return null; }
    }
    // today
    var a1 = mk(100, 0, 'express-s4', 0, 0, 'cruise', { ref: 'GCB-3051', units: ['GC-005'], status: 'out', pick: '09:30', ret: '16:00', pax: 4 });
    if (a1) { a1.outAt = T + ' 09:34'; a1.dispatch = { delivery: 'delivered', ret: 'due' }; }
    var b1 = mk(101, 2, 'express-l6', -1, 1, 'resort', { ref: 'GCB-2417', units: ['GC-001'], status: 'out', pick: '10:00', ret: '10:00', pax: 5, pay: 'due', extras: ['cooler'], notes: 'Two child seats are not needed. Celebrating an anniversary.' });
    if (b1) { b1.outAt = day(-1) + ' 10:06'; b1.dispatch = { delivery: 'delivered', ret: 'due' }; b1.arrival = { method: 'resort', hotel: 'Hilton at Resorts World Bimini', pickupPref: 'Hotel entrance' }; b1.pickupLocation = D.settings.pickupDefault; }
    mk(102, 1, 'ezgo-rxv', 0, 0, 'cruise', { ref: 'GCB-3052', units: ['GC-009'], pick: '11:00', ret: '16:30', pax: 2 });
    var d1 = mk(103, 3, 'express-s4', 0, 2, 'boat', { ref: 'GCB-3053', units: ['GC-006'], pick: '13:00', ret: '12:00', pax: 4, pay: 'due' }); if (d1) d1.dispatch.delivery = 'en-route';
    var e1 = mk(104, 4, 'ezgo-rxv', -2, 0, 'air', { ref: 'GCB-3040', units: ['GC-010'], status: 'out', pick: '11:30', ret: '17:00', pax: 3 }); if (e1) { e1.outAt = day(-2) + ' 11:41'; e1.dispatch = { delivery: 'delivered', ret: 'due' }; }
    mk(105, 5, 'express-l6', 0, 0, 'island', { ref: 'GCB-3054', status: 'requested', source: 'whatsapp', assign: false, pick: '15:00', ret: '19:00', pax: 6, pay: 'none', notes: 'Asked by WhatsApp. Waiting on payment.' });
    // upcoming
    mk(106, 6, 'express-l6', 1, 1, 'cruise', { units: ['GC-002'], pax: 6 });
    mk(107, 7, 'express-s4', 1, 3, 'resort', { units: ['GC-007'], pay: 'due', pax: 3 });
    mk(108, 8, 'express-l6', 2, 2, 'cruise', { ref: 'GCB-3060', units: ['GC-004'], pax: 6, pick: '09:15', ret: '15:45' });
    mk(109, 9, 'ezgo-rxv', 2, 4, 'boat', { units: ['GC-011'], pay: 'due', pax: 2 });
    mk(110, 10, 'express-s4', 3, 3, 'cruise', { units: ['GC-008'], pax: 4 });
    mk(111, 11, 'express-l6', 4, 6, 'resort', { units: ['GC-003'], pay: 'due', pax: 5 });
    mk(112, 12, 'ezgo-rxv', 5, 5, 'island', { units: ['GC-012'], status: 'requested', source: 'whatsapp', pay: 'none', pax: 2 });
    mk(113, 13, 'express-s4', 6, 8, 'air', { pay: 'due', pax: 4 });
    mk(114, 14, ['express-s4', 'ezgo-rxv'], 8, 8, 'cruise', { ref: 'GCB-3071', pax: 8, notes: 'Party of eight in two carts.' });
    mk(115, 15, 'express-l6', 9, 12, 'resort', { pay: 'due', pax: 6 });
    mk(116, 16, 'ezgo-rxv', 12, 12, 'cruise', { pax: 3 });
    mk(117, 17, 'express-s4', 14, 16, 'boat', { pay: 'due', pax: 2 });
    // history: the last five weeks, returned and paid
    var ids = ['express-l6', 'express-s4', 'ezgo-rxv', 'express-s4', 'ezgo-rxv', 'express-l6'], n = 0;
    for (var off = -36; off <= -1; off++) {
      var dow = new Date(toUTC(day(off))).getUTCDay(), count = Math.floor(rnd() * 3) + (dow === 5 || dow === 6 ? 2 : 1) + (rnd() > 0.7 ? 1 : 0);
      for (var k = 0; k < count; k++) {
        var len = rnd() > 0.72 ? 1 + Math.floor(rnd() * 3) : 0, e = Math.min(off + len, -1), r = mk(n, Math.floor(rnd() * P.length), ids[Math.floor(rnd() * ids.length)], off, e, methods[Math.floor(rnd() * methods.length)], { status: 'returned' });
        if (r) { r.outAt = r.start + ' ' + r.pickupTime; r.inAt = r.end + ' ' + r.returnTime; r.dispatch = { delivery: 'delivered', ret: 'returned' }; } n++;
      }
    }
    // maintenance
    GC.createTicket({ seed: true, silent: true, unitId: 'GC-004', title: 'Rear passenger tire losing air', detail: 'Slow leak found on the morning walk-round. Holds pressure for about two hours.', priority: 'high', status: 'awaiting-repair', tech: 'Sample Employee',
      createdAt: T + ' 08:10', createdBy: 'Sample Employee', parts: [{ name: 'Rear tire (sample part)', cost: 85 }], labor: 0, notes: [{ at: T + ' 08:12', by: 'Sample Employee', text: 'Tagged out of service. Tire ordered.' }] });
    GC.createTicket({ seed: true, silent: true, unitId: 'GC-011', title: 'Brake inspection and adjustment', detail: 'Routine check after customer said the pedal felt soft.', priority: 'medium', tech: 'Sample Technician', createdAt: day(-13) + ' 09:00', completedAt: day(-12) + ' 14:30', labor: 60, parts: [{ name: 'Brake cable (sample part)', cost: 32 }], notes: [{ at: day(-12) + ' 14:30', by: 'Sample Technician', text: 'Adjusted and road tested.' }] });
    GC.createTicket({ seed: true, silent: true, unitId: 'GC-007', title: 'Replace headlight bulb', detail: 'Left headlight out.', priority: 'low', tech: 'Sample Technician', createdAt: day(-21) + ' 16:10', completedAt: day(-20) + ' 10:05', labor: 20, parts: [{ name: 'Bulb (sample part)', cost: 12 }] });
    GC.createTicket({ seed: true, silent: true, unitId: 'GC-012', kind: 'service', title: 'Scheduled service', detail: 'Battery check, tire pressure, brakes, wash.', priority: 'low', tech: 'Sample Technician', createdAt: day(-2) + ' 12:00', scheduled: day(7) });
    s.issues.push({ id: 'RA-2001', seed: true, ref: 'GCB-3040', unitId: 'GC-010', customer: P[4][0], phone: P[4][2], type: 'Lost key', detail: 'Key found in the beach bag ten minutes later.', photo: '', location: null, at: day(-1) + ' 14:22', status: 'resolved', ticketId: '' });
    s.itineraries['IT-SAMPLE'] = { id: 'IT-SAMPLE', name: 'Our anniversary loop', stops: ['hilton', 'paradise-beach', 'nates', 'dolphin-house', 'radio-beach', 'stuarts', 'hilton'], date: T, savedAt: day(-3) + ' 19:02' };
    if (b1) b1.itineraryId = 'IT-SAMPLE';
    s.messages.push({ id: 'MSG-1', seed: true, at: day(-1) + ' 18:40', name: 'Sample Visitor', email: 'visitor@example.com', phone: '', text: 'Do you deliver to Bimini Blue Water Marina? Arriving Friday by boat.', read: false });
    [[T + ' 09:34', 'GC-005 checked out to ' + P[0][0], 'dispatch', 'GCB-3051'], [T + ' 08:12', 'Ticket MT-1000 opened for GC-004: Rear passenger tire losing air', 'maintenance', ''], [T + ' 07:55', 'New reservation GCB-3054 for ' + P[5][0] + ' (whatsapp)', 'reservation', 'GCB-3054'], [day(-1) + ' 18:40', 'Website message from Sample Visitor', 'message', ''], [day(-1) + ' 17:05', '$240 recorded for ' + P[9][0], 'payment', '']].forEach(function (x) { s.activity.push({ at: x[0], text: x[1], kind: x[2], ref: x[3] }); });
    seeding = false;
    return s;
  }
  // Keep the sample data current: shift seeded records forward when the demo is opened on a later day.
  function roll() {
    var s = GC.state, T = GC.today(), d = GC.diffDays(s.seedDay, T); if (!d) return;
    var sd = function (x) { return x ? GC.addDays(x.slice(0, 10), d) + x.slice(10) : x; };
    s.reservations.forEach(function (r) { if (!r.seed) return; ['start', 'end', 'createdAt', 'outAt', 'inAt'].forEach(function (k) { if (r[k]) r[k] = sd(r[k]); }); });
    s.payments.forEach(function (p) { if (p.seed) p.at = sd(p.at); });
    s.tickets.forEach(function (t) { if (!t.seed) return; ['createdAt', 'completedAt', 'scheduled'].forEach(function (k) { if (t[k]) t[k] = sd(t[k]); }); (t.notes || []).forEach(function (n) { n.at = sd(n.at); }); });
    s.issues.forEach(function (i) { if (i.seed) i.at = sd(i.at); });
    s.units.forEach(function (u) { u.lastService = sd(u.lastService); u.nextService = sd(u.nextService); });
    s.seedDay = T; if (hasLS) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } }
  }

  // Demo photo upload: shrink in the browser and keep as a data URL in local storage. Nothing is uploaded anywhere.
  GC.readPhoto = function (file, maxW, cb) {
    if (!file || !/^image\//.test(file.type)) return cb(null);
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var sc = Math.min(1, (maxW || 900) / img.width), cv = document.createElement('canvas'); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        try { cb(cv.toDataURL('image/jpeg', 0.72)); } catch (e) { cb(null); }
      };
      img.onerror = function () { cb(null); }; img.src = fr.result;
    };
    fr.onerror = function () { cb(null); }; fr.readAsDataURL(file);
  };
  GC.data = D;
  GC.load();
  g.GC = GC;
  if (typeof module !== 'undefined') module.exports = GC;
})(typeof window !== 'undefined' ? window : globalThis);
