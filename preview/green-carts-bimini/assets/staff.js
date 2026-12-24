/* Green Carts Bimini concept: staff mobile app ("Green Carts Crew"). Reads and writes the shared demo store only. */
(function () {
  'use strict';
  var GC = window.GC, A = window.GCA, e = GC.esc;
  var WKEY = 'gcb-crew-who';
  var main, sheetEl, backdrop, toastEl, tabsEl, toastT, lastFocus = null;
  var who = '', tab = 'today', fleetFilter = 'all', showDone = false, sheet = null;
  function $(s, r) { return (r || document).querySelector(s); }
  function ic(n) { return A.icon(n); }
  function staff() { return GC.settings().staff || []; }
  function modelName(id) { var m = GC.model(id, GC.state.content) || GC.model(id); return m ? m.name : id; }
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800); }
  function attempt(fn, okMsg) { try { var out = fn(); if (okMsg) toast(okMsg); return out === undefined ? true : out; } catch (err) { toast(err.message || 'That did not work. Try again.'); return false; } }
  function isDelivery(r) { return /^Delivery/i.test(r.pickupLocation || ''); }
  function pill(text, tone) { return '<span class="cr-pill cr-' + tone + '">' + e(text) + '</span>'; }
  var PAY = { paid: ['Paid in full', 'ok'], deposit: ['Deposit paid', 'warn'], unpaid: ['Payment due', 'bad'], refunded: ['Refunded', 'mute'] };
  var UST = { available: ['Available', 'ok'], rented: ['Rented', 'info'], reserved: ['Reserved today', 'warn'], maintenance: ['Out of service', 'bad'], retired: ['Retired', 'mute'] };
  var PRI = { urgent: ['Urgent', 'bad'], high: ['High', 'bad'], medium: ['Medium', 'warn'], low: ['Low', 'mute'] }, PRI_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };
  var TST = { 'awaiting-repair': ['Awaiting repair', 'warn'], 'in-progress': ['In progress', 'info'], done: ['Done', 'ok'], scheduled: ['Scheduled service', 'mute'] };
  var IST = { 'new': ['New', 'bad'], acknowledged: ['Acknowledged', 'info'], resolved: ['Resolved', 'ok'] };

  /* ------------------------------------------------------------ today */
  function lists() {
    var t = GC.today(), rs = GC.state.reservations, by = function (k) { return function (a, b) { return (a.start + a[k]) < (b.start + b[k]) ? -1 : 1; }; };
    return {
      pickups: rs.filter(function (r) { return (r.status === 'confirmed' || r.status === 'requested') && r.start <= t && r.end >= t; }).sort(by('pickupTime')),
      returns: rs.filter(function (r) { return r.status === 'out' && r.end <= t; }).sort(function (a, b) { return (a.end + a.returnTime) < (b.end + b.returnTime) ? -1 : 1; }),
      road: rs.filter(function (r) { return r.status === 'out' && r.end > t; }).sort(function (a, b) { return a.end < b.end ? -1 : 1; }),
      done: rs.filter(function (r) { return (r.status === 'returned' && (r.inAt || '').slice(0, 10) === t) || (r.status === 'out' && (r.outAt || '').slice(0, 10) === t); })
    };
  }
  function cartLine(r) { return r.carts.map(function (c) { return '<span class="cr-cartid' + (c.unitId ? '' : ' is-none') + '">' + (c.unitId ? e(c.unitId) : 'No cart yet') + '</span> ' + e(modelName(c.modelId)); }).join('<br>'); }
  function who2(r) { var p = r.customer.phone; return '<div class="cr-card-head"><div><h3>' + e(r.customer.name) + '</h3><p class="cr-sub">' + e(r.ref) + ', ' + r.pax + (r.pax === 1 ? ' guest' : ' guests') + '</p></div>' + (p ? '<a class="cr-call" href="tel:' + e(p.replace(/[^+\d]/g, '')) + '" aria-label="Call ' + e(r.customer.name) + '">' + ic('phone') + '</a>' : '') + '</div>'; }
  function meta(r, timeLabel, time) {
    return '<dl class="cr-meta"><div><dt>' + timeLabel + '</dt><dd class="cr-time">' + GC.fmtTime(time) + '</dd></div><div><dt>Cart</dt><dd>' + cartLine(r) + '</dd></div><div><dt>Where</dt><dd>' + e(r.pickupLocation) + '</dd></div><div><dt>Arriving by</dt><dd>' + ic(A.arrivalIcon[(r.arrival || {}).method] || 'island') + ' ' + e(GC.arrivalLabel(r.arrival)) + arrivalBits(r) + '</dd></div></dl>';
  }
  function arrivalBits(r) { var a = r.arrival || {}, x = []; if (a.ship) x.push(a.ship); if (a.allAboard) x.push('all aboard ' + GC.fmtTime(a.allAboard)); if (a.hotel) x.push(a.hotel); if (a.marina) x.push(a.marina); if (a.flight) x.push(a.flight); return x.length ? '<br><span class="cr-sub">' + e(x.join(', ')) + '</span>' : ''; }
  function pickupCard(r) {
    var t = GC.today(), bal = GC.balance(r), ps = PAY[GC.payStatus(r)], need = r.carts.some(function (c) { return !c.unitId; }), del = isDelivery(r), d = r.dispatch.delivery, late = r.start < t || (r.start === t && GC.mins(GC.nowTime()) > GC.mins(r.pickupTime) + 20);
    var h = '<article class="cr-card' + (late ? ' is-late' : '') + '">' + who2(r) + '<div class="cr-pills">' + pill(del ? (d === 'en-route' ? 'En route' : 'Delivery') : 'Guest meets us', d === 'en-route' ? 'info' : 'mute') + pill(ps[0], ps[1]) + (r.status === 'requested' ? pill('Not confirmed', 'bad') : '') + (late ? pill(r.start < t ? 'Pickup overdue' : 'Running late', 'bad') : '') + '</div>' + meta(r, 'Pickup', r.pickupTime);
    if (r.notes) h += '<p class="cr-note">' + ic('msg') + e(r.notes) + '</p>';
    if (need) {
      h += r.carts.map(function (c, i) {
        if (c.unitId) return '';
        var same = GC.freeUnits(c.modelId, r.start, r.end, r.ref), other = GC.state.units.filter(function (u) { return u.modelId !== c.modelId && GC.unitFree(u.id, r.start, r.end, r.ref); });
        var opts = same.map(function (u) { return '<option value="' + e(u.id) + '">' + e(u.id) + ', ' + e(modelName(u.modelId)) + (u.color ? ', ' + e(u.color) : '') + '</option>'; }).join('') + (other.length ? '<optgroup label="Other models (price will update)">' + other.map(function (u) { return '<option value="' + e(u.id) + '">' + e(u.id) + ', ' + e(modelName(u.modelId)) + '</option>'; }).join('') + '</optgroup>' : '');
        return '<div class="cr-assign"><label class="cr-field">Choose a cart for this ' + e(modelName(c.modelId)) + '<select data-pick="' + e(r.ref) + ':' + i + '">' + (opts || '<option value="">No carts are free for these dates</option>') + '</select></label><button type="button" class="cr-btn cr-primary" data-act="assign" data-ref="' + e(r.ref) + '" data-idx="' + i + '"' + (opts ? '' : ' disabled') + '>Assign cart</button></div>';
      }).join('');
    } else if (del && d === 'pending') h += '<div class="cr-actions"><button type="button" class="cr-btn cr-primary" data-act="enroute" data-ref="' + e(r.ref) + '">' + ic('truck') + 'Mark en route</button><button type="button" class="cr-btn" data-act="checkout" data-ref="' + e(r.ref) + '">Check out now</button></div>';
    else h += '<div class="cr-actions"><button type="button" class="cr-btn cr-primary" data-act="checkout" data-ref="' + e(r.ref) + '">' + ic('key') + (del ? 'Delivered, check out' : 'Check out') + '</button></div>';
    if (bal > 0) h += '<div class="cr-collect"><span>Collect <b>' + GC.money(bal) + '</b> at pickup</span><button type="button" class="cr-btn cr-small" data-act="pay" data-ref="' + e(r.ref) + '">Record payment</button></div>';
    return h + '</article>';
  }
  function returnCard(r, road) {
    var t = GC.today(), over = !road && (r.end < t || GC.mins(GC.nowTime()) > GC.mins(r.returnTime)), bal = GC.balance(r);
    return '<article class="cr-card' + (over ? ' is-late' : '') + '">' + who2(r) + '<div class="cr-pills">' + pill(road ? 'Due ' + GC.fmtDate(r.end) : over ? 'Overdue' : 'Due today', road ? 'mute' : over ? 'bad' : 'warn') + (bal > 0 ? pill(GC.money(bal) + ' still due', 'bad') : pill('Paid in full', 'ok')) + '</div>' + meta(r, 'Return by', window.GCP ? window.GCP.returnBy(r) : r.returnTime) +
      '<div class="cr-actions"><button type="button" class="cr-btn ' + (road ? '' : 'cr-primary') + '" data-act="checkin" data-ref="' + e(r.ref) + '">' + ic('check') + (road ? 'Check in early' : 'Check in') + '</button>' + (bal > 0 ? '<button type="button" class="cr-btn" data-act="pay" data-ref="' + e(r.ref) + '">Record payment</button>' : '') + '</div></article>';
  }
  function viewToday() {
    var L = lists(), st = GC.stats(), t = GC.today();
    var h = '<div class="cr-day"><h1>' + GC.fmtDate(t, 'long').replace(/, \d{4}$/, '') + '</h1><p>' + GC.fmtTime(GC.nowTime()) + ' Bimini time, ' + e(who || 'crew') + '</p></div>' +
      '<div class="cr-counts"><div><b>' + L.pickups.length + '</b><span>to go out</span></div><div><b>' + L.returns.length + '</b><span>due back</span></div><div><b>' + L.road.length + '</b><span>out, due later</span></div><div><b>' + st.status.maintenance + '</b><span>out of service</span></div></div>';
    h += '<section aria-labelledby="cr-h-out"><h2 id="cr-h-out">Pickups and deliveries</h2>' + (L.pickups.length ? '<div class="cr-list">' + L.pickups.map(pickupCard).join('') + '</div>' : '<p class="cr-empty">Nothing left to hand over today.</p>') + '</section>';
    h += '<section aria-labelledby="cr-h-in"><h2 id="cr-h-in">Returns</h2>' + (L.returns.length ? '<div class="cr-list">' + L.returns.map(function (r) { return returnCard(r, false); }).join('') + '</div>' : '<p class="cr-empty">No carts are due back right now.</p>') + '</section>';
    if (L.road.length) h += '<section aria-labelledby="cr-h-road"><h2 id="cr-h-road">On the road, due later</h2><div class="cr-list">' + L.road.map(function (r) { return returnCard(r, true); }).join('') + '</div></section>';
    if (L.done.length) h += '<section aria-labelledby="cr-h-done"><h2 id="cr-h-done">Done today</h2><ul class="cr-done">' + L.done.map(function (r) { var back = r.status === 'returned'; return '<li>' + ic('check') + '<span><b>' + e(r.customer.name) + '</b> ' + (back ? 'returned ' : 'took ') + e(r.carts.map(function (c) { return c.unitId; }).join(' + ')) + ' at ' + GC.fmtTime(((back ? r.inAt : r.outAt) || '').slice(11, 16)) + '</span></li>'; }).join('') + '</ul></section>';
    return h;
  }

  /* ------------------------------------------------------------ fleet */
  function viewFleet() {
    var units = GC.state.units.filter(function (u) { return !u.retired; }), counts = { all: units.length, available: 0, rented: 0, reserved: 0, maintenance: 0 };
    var rows = units.map(function (u) { var s = GC.unitStatus(u.id); counts[s]++; return { u: u, s: s }; });
    var chips = [['all', 'All'], ['available', 'Available'], ['rented', 'Rented'], ['reserved', 'Reserved'], ['maintenance', 'Out of service']].map(function (c) { return '<button type="button" class="cr-chip" data-act="filter" data-f="' + c[0] + '" aria-pressed="' + (fleetFilter === c[0]) + '">' + c[1] + ' <b>' + counts[c[0]] + '</b></button>'; }).join('');
    var shown = rows.filter(function (x) { return fleetFilter === 'all' || x.s === fleetFilter; });
    return '<div class="cr-day"><h1>Fleet</h1><p>' + counts.available + ' of ' + counts.all + ' carts free right now</p></div><div class="cr-chips" role="group" aria-label="Filter carts">' + chips + '</div>' +
      (shown.length ? '<div class="cr-list cr-list-tight">' + shown.map(function (x) {
        var u = x.u, r = GC.unitReservation(u.id), tk = GC.blockingTicket(u.id), line = tk ? e(tk.title) : r ? e(r.customer.name) + (r.status === 'out' ? ', back ' + (r.end === GC.today() ? 'today ' : GC.fmtDate(r.end, 'md') + ' ') + GC.fmtTime(r.returnTime) : ', pickup ' + GC.fmtTime(r.pickupTime)) : 'Ready to go';
        return '<button type="button" class="cr-unit" data-act="unit" data-id="' + e(u.id) + '"><span class="cr-unit-id">' + e(u.id) + '</span><span class="cr-unit-main"><b>' + e(modelName(u.modelId)) + '</b><span>' + line + '</span></span>' + pill(UST[x.s][0], UST[x.s][1]) + '</button>';
      }).join('') + '</div>' : '<p class="cr-empty">No carts match that filter.</p>');
  }

  /* ------------------------------------------------------------ tickets */
  function ticketCard(t) {
    var p = PRI[t.priority] || PRI.medium, s = TST[t.status] || TST['awaiting-repair'];
    return '<button type="button" class="cr-tk" data-act="ticket" data-id="' + e(t.id) + '"><span class="cr-tk-top"><span class="cr-unit-id">' + e(t.unitId) + '</span><span class="cr-sub">' + e(t.id) + '</span></span><b>' + e(t.title) + '</b><span class="cr-pills">' + (t.kind === 'service' ? '' : pill(p[0] + ' priority', p[1])) + pill(s[0], s[1]) + (t.outOfService && t.status !== 'done' ? pill('Cart off the road', 'bad') : '') + '</span><span class="cr-sub">' + (t.tech ? 'Assigned to ' + e(t.tech) : 'Nobody assigned') + (t.status === 'done' ? ', completed ' + GC.fmtStamp(t.completedAt) : t.scheduled ? ', booked for ' + GC.fmtDate(t.scheduled) : ', opened ' + GC.fmtStamp(t.createdAt)) + '</span></button>';
  }
  function viewTickets() {
    var all = GC.state.tickets, open = all.filter(function (t) { return t.status !== 'done' && t.kind !== 'service'; }).sort(function (a, b) { return (PRI_ORDER[a.priority] - PRI_ORDER[b.priority]) || (a.createdAt < b.createdAt ? 1 : -1); });
    var svc = all.filter(function (t) { return t.status !== 'done' && t.kind === 'service'; }), done = all.filter(function (t) { return t.status === 'done'; }).sort(function (a, b) { return a.completedAt < b.completedAt ? 1 : -1; });
    var h = '<div class="cr-day"><h1>Tickets</h1><p>' + open.length + (open.length === 1 ? ' open repair' : ' open repairs') + '</p></div><button type="button" class="cr-btn cr-primary cr-wide" data-act="ticket-new">' + ic('plus') + 'New ticket</button>';
    h += '<section aria-labelledby="cr-h-open"><h2 id="cr-h-open">Open</h2>' + (open.length ? '<div class="cr-list cr-list-tight">' + open.map(ticketCard).join('') + '</div>' : '<p class="cr-empty">No open repairs. Every cart is fit to rent.</p>') + '</section>';
    if (svc.length) h += '<section aria-labelledby="cr-h-svc"><h2 id="cr-h-svc">Scheduled servicing</h2><div class="cr-list cr-list-tight">' + svc.map(ticketCard).join('') + '</div></section>';
    if (done.length) h += '<section aria-labelledby="cr-h-fin"><h2 id="cr-h-fin">Completed</h2>' + (showDone ? '<div class="cr-list cr-list-tight">' + done.slice(0, 8).map(ticketCard).join('') + '</div>' : '') + '<button type="button" class="cr-btn cr-small" data-act="toggle-done" aria-expanded="' + showDone + '">' + (showDone ? 'Hide completed' : 'Show ' + Math.min(done.length, 8) + ' completed') + '</button></section>';
    return h;
  }

  /* ------------------------------------------------------------ roadside reports */
  function viewReports() {
    var order = { 'new': 0, acknowledged: 1, resolved: 2 }, list = GC.state.issues.slice().sort(function (a, b) { return (order[a.status] - order[b.status]) || (a.at < b.at ? 1 : -1); }), fresh = list.filter(function (i) { return i.status === 'new'; }).length;
    return '<div class="cr-day"><h1>Roadside reports</h1><p>' + (fresh ? fresh + ' new from guests' : 'Nothing new from guests') + '</p></div>' + (list.length ? '<div class="cr-list">' + list.map(function (i) {
      var s = IST[i.status] || IST['new'], loc = i.location;
      return '<article class="cr-card' + (i.status === 'new' ? ' is-late' : '') + '"><div class="cr-card-head"><div><h3>' + e(i.type) + '</h3><p class="cr-sub">' + e(i.id) + ', ' + GC.fmtStamp(i.at) + '</p></div>' + (i.phone ? '<a class="cr-call" href="tel:' + e(i.phone.replace(/[^+\d]/g, '')) + '" aria-label="Call ' + e(i.customer) + '">' + ic('phone') + '</a>' : '') + '</div><div class="cr-pills">' + pill(s[0], s[1]) + (i.ticketId ? pill('Ticket ' + i.ticketId, 'info') : '') + '</div>' +
        '<dl class="cr-meta"><div><dt>Guest</dt><dd>' + e(i.customer) + (i.ref ? '<br><span class="cr-sub">' + e(i.ref) + '</span>' : '') + '</dd></div><div><dt>Cart</dt><dd>' + (i.unitId ? '<span class="cr-cartid">' + e(i.unitId) + '</span>' : 'Not known') + '</dd></div>' + (loc ? '<div><dt>Location</dt><dd>' + loc.lat.toFixed(5) + ', ' + loc.lon.toFixed(5) + '</dd></div>' : '') + '</dl>' +
        (i.detail ? '<p class="cr-note">' + ic('msg') + e(i.detail) + '</p>' : '') + (i.photo ? '<img class="cr-photo" src="' + i.photo + '" alt="Photo sent by the guest">' : '') +
        (i.status === 'resolved' ? '' : '<div class="cr-actions">' + (i.status === 'new' ? '<button type="button" class="cr-btn cr-primary" data-act="ack" data-id="' + e(i.id) + '">Acknowledge</button>' : '') + (!i.ticketId && i.unitId ? '<button type="button" class="cr-btn' + (i.status === 'new' ? '' : ' cr-primary') + '" data-act="issue-ticket" data-id="' + e(i.id) + '">' + ic('wrench') + 'Create ticket</button>' : '') + '<button type="button" class="cr-btn" data-act="resolve" data-id="' + e(i.id) + '">Mark resolved</button></div>') + '</article>';
    }).join('') + '</div>' : '<p class="cr-empty">No roadside reports. Guests send them from their rental page.</p>');
  }

  /* ------------------------------------------------------------ sheets */
  function field(label, inner, hint) { return '<label class="cr-field">' + label + inner + (hint ? '<span class="cr-hint">' + hint + '</span>' : '') + '</label>'; }
  function unitOptions(sel) { return GC.state.units.filter(function (u) { return !u.retired; }).map(function (u) { return '<option value="' + e(u.id) + '"' + (u.id === sel ? ' selected' : '') + '>' + e(u.id) + ', ' + e(modelName(u.modelId)) + '</option>'; }).join(''); }
  function staffOptions(sel, blank) { return (blank ? '<option value="">Nobody yet</option>' : '') + staff().map(function (n) { return '<option' + (n === sel ? ' selected' : '') + '>' + e(n) + '</option>'; }).join(''); }
  function affectedList(unitId) {
    var a = GC.affected(unitId); if (!a.length) return '<p class="cr-empty">No upcoming reservations use this cart.</p>';
    return '<ul class="cr-aff">' + a.map(function (x) {
      var r = x.res, rep = x.replacement;
      return '<li><div><b>' + e(r.customer.name) + '</b><span class="cr-sub">' + e(r.ref) + ', ' + GC.dateRange(r.start, r.end) + '</span><span>' + (rep ? 'Suggested: <b>' + e(rep.id) + '</b> ' + e(modelName(rep.modelId)) + (x.sameModel ? '' : ' (different model, price will update)') : 'No free cart to swap in. Call the guest.') + '</span></div>' + (rep ? '<button type="button" class="cr-btn cr-primary cr-small" data-act="swap" data-ref="' + e(r.ref) + '" data-idx="' + x.idx + '" data-unit="' + e(rep.id) + '">Swap to ' + e(rep.id) + '</button>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function sheetHTML() {
    var s = sheet, f = s.form || (s.form = {}), r, t, u, body = '', foot = '', title = '';
    if (s.kind === 'who') {
      title = 'Who is working?'; body = '<p class="cr-sub">Your name goes on check-outs, check-ins and tickets.</p><div class="cr-who-list">' + staff().map(function (n) { return '<button type="button" class="cr-btn' + (n === who ? ' cr-primary' : '') + '" data-act="who-set" data-name="' + e(n) + '">' + e(n) + '</button>'; }).join('') + '</div><p class="cr-hint">Sample names. Staff are added in Green Carts HQ under Settings.</p>';
    } else if (s.kind === 'checkin') {
      r = GC.res(s.ref); title = 'Check in ' + (r ? r.carts.map(function (c) { return c.unitId; }).join(' + ') : '');
      body = '<p class="cr-sub">' + e(r.customer.name) + ', ' + e(r.ref) + '</p><div class="cr-quick" role="group" aria-label="Quick notes">' + ['Clean, no damage', 'Needs a wash', 'Low battery', 'New scratch or dent'].map(function (q) { return '<button type="button" class="cr-chip" data-act="quick" data-q="' + e(q) + '">' + e(q) + '</button>'; }).join('') + '</div>' +
        field('Condition note', '<textarea name="note" rows="3" placeholder="Anything the next person should know">' + e(f.note || '') + '</textarea>') +
        '<label class="cr-check"><input type="checkbox" name="attention"' + (f.attention ? ' checked' : '') + '><span>Needs attention. Open a maintenance ticket for this cart after check-in.</span></label>';
      foot = '<button type="button" class="cr-btn" data-act="close">Cancel</button><button type="button" class="cr-btn cr-primary" data-act="checkin-go">Check in</button>';
    } else if (s.kind === 'pay') {
      r = GC.res(s.ref); title = 'Record payment'; if (f.amount === undefined) f.amount = GC.balance(r);
      body = '<p class="cr-sub">' + e(r.customer.name) + ', ' + e(r.ref) + '. Balance ' + GC.money(GC.balance(r)) + '.</p>' + field('Amount received (USD)', '<input name="amount" type="number" inputmode="decimal" min="0" step="0.01" value="' + e(f.amount) + '">') +
        field('How they paid', '<select name="method">' + ['Cash', 'Zelle', 'Credit card'].map(function (m) { return '<option' + (f.method === m ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select>') + '<p class="cr-hint">Demo only. This records the payment in the sample data. No card is charged.</p>';
      foot = '<button type="button" class="cr-btn" data-act="close">Cancel</button><button type="button" class="cr-btn cr-primary" data-act="pay-go">Save payment</button>';
    } else if (s.kind === 'unit') {
      u = GC.unit(s.id); var st = GC.unitStatus(u.id), rr = GC.unitReservation(u.id), tk = GC.blockingTicket(u.id); title = u.id + ', ' + modelName(u.modelId);
      body = '<div class="cr-pills">' + pill(UST[st][0], UST[st][1]) + (u.color ? pill(u.color, 'mute') : '') + '</div><dl class="cr-meta">' + (rr ? '<div><dt>' + (rr.status === 'out' ? 'With' : 'Reserved for') + '</dt><dd>' + e(rr.customer.name) + '<br><span class="cr-sub">' + e(rr.ref) + ', ' + GC.dateRange(rr.start, rr.end) + '</span></dd></div>' : '') + '<div><dt>Last service</dt><dd>' + (u.lastService ? GC.fmtDate(u.lastService, 'full') : 'Not recorded') + '</dd></div><div><dt>Next service</dt><dd>' + (u.nextService ? GC.fmtDate(u.nextService, 'full') : 'Not booked') + '</dd></div></dl>' +
        (tk ? '<button type="button" class="cr-tk" data-act="ticket" data-id="' + e(tk.id) + '"><b>' + e(tk.title) + '</b><span class="cr-sub">Open ticket ' + e(tk.id) + '. Tap to update.</span></button>' : '') +
        '<h3 class="cr-h3">Condition notes</h3>' + ((u.conditionReports || []).length ? '<ul class="cr-notes">' + u.conditionReports.slice(0, 3).map(function (c) { return '<li><b>' + GC.fmtStamp(c.at) + ', ' + e(c.by) + '</b><span>' + e(c.note) + '</span></li>'; }).join('') + '</ul>' : '<p class="cr-empty">No notes yet.</p>');
      foot = '<button type="button" class="cr-btn" data-act="close">Close</button><button type="button" class="cr-btn cr-primary" data-act="ticket-new" data-unit="' + e(u.id) + '">' + ic('alert') + 'Report a problem</button>';
    } else if (s.kind === 'ticket-new') {
      title = 'New ticket'; if (f.oos === undefined) f.oos = true; if (!f.priority) f.priority = 'medium'; if (f.tech === undefined) f.tech = who;
      body = field('Golf cart', '<select name="unitId">' + unitOptions(f.unitId) + '</select>') + field('What is wrong?', '<input name="title" value="' + e(f.title || '') + '" placeholder="Rear passenger tire losing air" autocomplete="off">') + (s.err ? '<p class="cr-err" role="alert">' + e(s.err) + '</p>' : '') +
        field('Details', '<textarea name="detail" rows="3" placeholder="What you saw, heard or were told">' + e(f.detail || '') + '</textarea>') +
        '<div class="cr-two">' + field('Priority', '<select name="priority">' + ['urgent', 'high', 'medium', 'low'].map(function (p) { return '<option value="' + p + '"' + (f.priority === p ? ' selected' : '') + '>' + PRI[p][0] + '</option>'; }).join('') + '</select>') + field('Assign to', '<select name="tech">' + staffOptions(f.tech, true) + '</select>') + '</div>' +
        '<div class="cr-photo-row">' + (f.photo ? '<img class="cr-photo" src="' + f.photo + '" alt="Photo attached to this ticket"><button type="button" class="cr-btn cr-small" data-act="photo-x">Remove photo</button>' : '<label class="cr-btn cr-file">' + ic('cam') + 'Take or add a photo<input type="file" name="photo" accept="image/*" capture="environment" class="sr"></label>') + '</div>' +
        '<label class="cr-check"><input type="checkbox" name="oos"' + (f.oos ? ' checked' : '') + '><span><b>Take this cart off the road.</b> It leaves rental inventory until the ticket is done.</span></label>';
      foot = '<button type="button" class="cr-btn" data-act="close">Cancel</button><button type="button" class="cr-btn cr-primary" data-act="ticket-save">Create ticket</button>';
    } else if (s.kind === 'ticket') {
      t = GC.ticket(s.id); var cost = GC.ticketCost(t); title = t.id + ', ' + t.unitId;
      body = '<p class="cr-tk-title">' + e(t.title) + '</p>' + (t.detail ? '<p>' + e(t.detail) + '</p>' : '') + '<p class="cr-sub">Opened ' + GC.fmtStamp(t.createdAt) + ' by ' + e(t.createdBy) + (t.completedAt ? '. Completed ' + GC.fmtStamp(t.completedAt) + '.' : '.') + '</p>' +
        '<div class="cr-seg" role="group" aria-label="Ticket status">' + (t.kind === 'service' ? ['scheduled', 'in-progress', 'done'] : ['awaiting-repair', 'in-progress', 'done']).map(function (k) { return '<button type="button" data-act="tk-status" data-s="' + k + '" aria-pressed="' + (t.status === k) + '">' + TST[k][0].replace(' service', '') + '</button>'; }).join('') + '</div>' +
        '<div class="cr-two">' + field('Priority', '<select name="tk-priority">' + ['urgent', 'high', 'medium', 'low'].map(function (p) { return '<option value="' + p + '"' + (t.priority === p ? ' selected' : '') + '>' + PRI[p][0] + '</option>'; }).join('') + '</select>') + field('Assigned to', '<select name="tk-tech">' + staffOptions(t.tech, true) + '</select>') + '</div>' +
        '<label class="cr-check"><input type="checkbox" name="tk-oos"' + (t.outOfService ? ' checked' : '') + (t.status === 'done' ? ' disabled' : '') + '><span>Cart is off the road until this is done</span></label>' +
        (t.outOfService && t.status !== 'done' ? '<h3 class="cr-h3">Reservations affected</h3>' + affectedList(t.unitId) : '') +
        '<h3 class="cr-h3">Parts and labour</h3>' + ((t.parts || []).length ? '<ul class="cr-parts">' + t.parts.map(function (p) { return '<li><span>' + e(p.name) + '</span><b>' + GC.money(p.cost) + '</b></li>'; }).join('') + '</ul>' : '<p class="cr-sub">No parts added.</p>') +
        '<div class="cr-add"><label class="cr-field">Part<input name="part" value="' + e(f.part || '') + '" autocomplete="off" placeholder="Part name"></label><label class="cr-field">Cost<input name="pcost" type="number" inputmode="decimal" min="0" step="0.01" value="' + e(f.pcost || '') + '"></label><button type="button" class="cr-btn cr-small" data-act="part-add">Add part</button></div>' +
        '<div class="cr-add cr-add-2"><label class="cr-field">Labour cost<input name="labor" type="number" inputmode="decimal" min="0" step="0.01" value="' + e(f.labor !== undefined ? f.labor : (t.labor || '')) + '"></label><button type="button" class="cr-btn cr-small" data-act="labor-save">Save labour</button></div><p class="cr-total">Repair cost so far <b>' + GC.money(cost) + '</b></p>' +
        '<h3 class="cr-h3">Notes</h3>' + ((t.notes || []).length ? '<ul class="cr-notes">' + t.notes.map(function (n) { return '<li><b>' + GC.fmtStamp(n.at) + ', ' + e(n.by) + '</b><span>' + e(n.text) + '</span></li>'; }).join('') + '</ul>' : '<p class="cr-sub">No notes yet.</p>') +
        '<div class="cr-add cr-add-2"><label class="cr-field">Add a note<input name="note" value="' + e(f.note || '') + '" autocomplete="off"></label><button type="button" class="cr-btn cr-small" data-act="note-add">Add note</button></div>' +
        '<h3 class="cr-h3">Photos</h3><div class="cr-photos">' + (t.photos || []).map(function (p, i) { return '<img class="cr-photo" src="' + p + '" alt="Ticket photo ' + (i + 1) + '">'; }).join('') + ((t.photos || []).length < 4 ? '<label class="cr-btn cr-small cr-file">' + ic('cam') + 'Add photo<input type="file" name="tk-photo" accept="image/*" capture="environment" class="sr"></label>' : '') + '</div>';
      foot = '<button type="button" class="cr-btn cr-primary" data-act="close">Done</button>';
    } else if (s.kind === 'affected') {
      title = s.unitId + ' is off the road'; body = '<p>Ticket ' + e(s.ticketId) + ' is open and ' + e(s.unitId) + ' has left rental inventory.</p><h3 class="cr-h3">Upcoming reservations on this cart</h3>' + affectedList(s.unitId);
      foot = '<button type="button" class="cr-btn cr-primary" data-act="close">Done</button>';
    }
    return '<div class="cr-sheet-head"><h2 id="cr-sheet-title">' + e(title) + '</h2><button type="button" class="cr-x" data-act="close" aria-label="Close">' + ic('x') + '</button></div><div class="cr-sheet-body">' + body + '</div>' + (foot ? '<div class="cr-sheet-foot">' + foot + '</div>' : '');
  }
  function openSheet(s) { if (!sheet) lastFocus = document.activeElement; sheet = s; paintSheet(); sheetEl.hidden = false; backdrop.hidden = false; document.documentElement.classList.add('cr-lock'); sheetEl.scrollTop = 0; var b = $('.cr-sheet-body', sheetEl); if (b) b.scrollTop = 0; sheetEl.focus(); }
  function closeSheet() { sheet = null; sheetEl.hidden = true; backdrop.hidden = true; sheetEl.innerHTML = ''; document.documentElement.classList.remove('cr-lock'); if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); else main.focus(); }
  function paintSheet() { if (!sheet) return; if ((sheet.kind === 'ticket' && !GC.ticket(sheet.id)) || ((sheet.kind === 'checkin' || sheet.kind === 'pay') && !GC.res(sheet.ref)) || (sheet.kind === 'unit' && !GC.unit(sheet.id))) { closeSheet(); return; } var b = $('.cr-sheet-body', sheetEl), y = b ? b.scrollTop : 0; sheetEl.innerHTML = sheetHTML(); b = $('.cr-sheet-body', sheetEl); if (b) b.scrollTop = y; }

  /* ------------------------------------------------------------ paint */
  var VIEWS = { today: viewToday, fleet: viewFleet, tickets: viewTickets, reports: viewReports };
  function paint() {
    var L = lists(), badges = { today: L.pickups.length + L.returns.length, fleet: 0, tickets: GC.state.tickets.filter(function (t) { return t.status !== 'done' && t.kind !== 'service'; }).length, reports: GC.state.issues.filter(function (i) { return i.status === 'new'; }).length };
    var html = VIEWS[tab](); if (main.__h !== html) { var picks = {}; Array.prototype.forEach.call(main.querySelectorAll('[data-pick]'), function (s) { picks[s.dataset.pick] = s.value; }); main.innerHTML = html; main.__h = html; Object.keys(picks).forEach(function (k) { var s = main.querySelector('[data-pick="' + k + '"]'); if (s && picks[k] && s.querySelector('option[value="' + picks[k] + '"]')) s.value = picks[k]; }); }
    tabsEl.innerHTML = [['today', 'Today', 'cal'], ['fleet', 'Fleet', 'cart'], ['tickets', 'Tickets', 'wrench'], ['reports', 'Reports', 'alert']].map(function (t) { var n = badges[t[0]]; return '<button type="button" class="cr-tab" data-act="tab" data-tab="' + t[0] + '"' + (tab === t[0] ? ' aria-current="page"' : '') + '>' + ic(t[2]) + '<span>' + t[1] + '</span>' + (n ? '<i class="cr-badge">' + n + '<span class="sr"> open</span></i>' : '') + '</button>'; }).join('');
    $('[data-cr-who]').textContent = who || 'Choose';
    $('[data-cr-date]').textContent = GC.fmtDate(GC.today(), 'md') + ', ' + GC.fmtTime(GC.nowTime());
  }
  function syncForm() { if (!sheet) return; var f = sheet.form || (sheet.form = {}); Array.prototype.forEach.call(sheetEl.querySelectorAll('input[name],textarea[name],select[name]'), function (el) { if (el.type === 'file') return; f[el.name] = el.type === 'checkbox' ? el.checked : el.value; }); }

  /* ------------------------------------------------------------ actions */
  function onClick(ev) {
    var b = ev.target.closest('[data-act]'); if (!b) { if (ev.target === backdrop) closeSheet(); return; }
    var a = b.dataset.act, d = b.dataset, r, t, f = sheet && sheet.form;
    if (a === 'tab') { tab = d.tab; paint(); window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    else if (a === 'filter') { fleetFilter = d.f; paint(); var nb = main.querySelector('[data-f="' + d.f + '"]'); if (nb) nb.focus(); }
    else if (a === 'toggle-done') { showDone = !showDone; paint(); }
    else if (a === 'who') openSheet({ kind: 'who' });
    else if (a === 'who-set') { who = d.name; try { localStorage.setItem(WKEY, who); } catch (err) { /* private mode */ } closeSheet(); paint(); toast('Working as ' + who); }
    else if (a === 'close') closeSheet();
    else if (a === 'assign') { var sel = main.querySelector('[data-pick="' + d.ref + ':' + d.idx + '"]'); if (sel && sel.value) attempt(function () { GC.assignUnit(d.ref, +d.idx, sel.value); }, sel.value + ' assigned'); }
    else if (a === 'enroute') attempt(function () { GC.setDispatch(d.ref, { delivery: 'en-route' }); }, 'Marked en route');
    else if (a === 'checkout') { r = GC.res(d.ref); attempt(function () { GC.checkOut(d.ref, who); }, r ? r.carts.map(function (c) { return c.unitId; }).join(' + ') + ' checked out to ' + r.customer.name : ''); }
    else if (a === 'checkin') openSheet({ kind: 'checkin', ref: d.ref, form: {} });
    else if (a === 'quick') { syncForm(); f.note = (f.note ? f.note.replace(/\s+$/, '') + '. ' : '') + d.q; if (/scratch|dent/i.test(d.q)) f.attention = true; paintSheet(); var ta = sheetEl.querySelector('[name="note"]'); if (ta) ta.focus(); }
    else if (a === 'checkin-go') {
      syncForm(); r = GC.res(sheet.ref); var note = (f.note || '').trim(), unit = r.carts[0].unitId, att = f.attention;
      if (attempt(function () { GC.checkIn(r.ref, note, who); }, r.carts.map(function (c) { return c.unitId; }).join(' + ') + ' checked in')) { if (att) { openSheet({ kind: 'ticket-new', form: { unitId: unit, title: 'Reported at check-in', detail: note, oos: true } }); } else closeSheet(); }
    }
    else if (a === 'pay') openSheet({ kind: 'pay', ref: d.ref, form: {} });
    else if (a === 'pay-go') { syncForm(); r = GC.res(sheet.ref); var amt = +f.amount; if (attempt(function () { GC.recordPayment(r.ref, amt, amt >= GC.balance(r) ? 'balance' : 'deposit', f.method || 'Cash', 'Collected by ' + (who || 'crew')); }, GC.money(amt) + ' recorded')) closeSheet(); }
    else if (a === 'unit') openSheet({ kind: 'unit', id: d.id });
    else if (a === 'ticket') openSheet({ kind: 'ticket', id: d.id, form: {} });
    else if (a === 'ticket-new') openSheet({ kind: 'ticket-new', form: { unitId: d.unit || '' } });
    else if (a === 'photo-x') { syncForm(); f.photo = ''; paintSheet(); }
    else if (a === 'ticket-save') {
      syncForm(); if (!(f.title || '').trim()) { sheet.err = 'Say what is wrong in a few words.'; paintSheet(); var ti = sheetEl.querySelector('[name="title"]'); if (ti) ti.focus(); return; }
      t = GC.createTicket({ unitId: f.unitId, title: f.title.trim(), detail: (f.detail || '').trim(), priority: f.priority, tech: f.tech || '', photos: f.photo ? [f.photo] : [], createdBy: who || 'Crew', outOfService: !!f.oos });
      toast('Ticket ' + t.id + ' opened for ' + t.unitId);
      if (t.outOfService && GC.affected(t.unitId).length) openSheet({ kind: 'affected', unitId: t.unitId, ticketId: t.id }); else { closeSheet(); tab = 'tickets'; paint(); }
    }
    else if (a === 'swap') { if (attempt(function () { GC.assignUnit(d.ref, +d.idx, d.unit); }, d.ref + ' moved to ' + d.unit)) paintSheet(); }
    else if (a === 'tk-status') { GC.updateTicket(sheet.id, { status: d.s }); toast(d.s === 'done' ? 'Ticket completed. Cart is back in service.' : 'Status updated'); paintSheet(); var sb = sheetEl.querySelector('[data-s="' + d.s + '"]'); if (sb) sb.focus(); }
    else if (a === 'part-add') { syncForm(); t = GC.ticket(sheet.id); var nm = (f.part || '').trim(); if (!nm) { toast('Name the part first.'); return; } GC.updateTicket(t.id, { parts: (t.parts || []).concat([{ name: nm, cost: Math.max(0, +f.pcost || 0) }]) }); f.part = ''; f.pcost = ''; paintSheet(); toast('Part added'); }
    else if (a === 'labor-save') { syncForm(); GC.updateTicket(sheet.id, { labor: Math.max(0, +f.labor || 0) }); paintSheet(); toast('Labour saved'); }
    else if (a === 'note-add') { syncForm(); var tx = (f.note || '').trim(); if (!tx) { toast('Write the note first.'); return; } GC.addTicketNote(sheet.id, tx, who || 'Crew'); f.note = ''; paintSheet(); toast('Note added'); }
    else if (a === 'ack') { GC.updateIssue(d.id, { status: 'acknowledged', ackBy: who, ackAt: GC.stamp() }); toast('Report acknowledged'); }
    else if (a === 'resolve') { GC.updateIssue(d.id, { status: 'resolved', resolvedBy: who, resolvedAt: GC.stamp() }); toast('Report resolved'); }
    else if (a === 'issue-ticket') { t = GC.issueToTicket(d.id, who); if (t) { toast('Ticket ' + t.id + ' opened for ' + t.unitId); if (GC.affected(t.unitId).length) openSheet({ kind: 'affected', unitId: t.unitId, ticketId: t.id }); } else toast('This report has no cart on it.'); }
  }
  function onChange(ev) {
    var el = ev.target, n = el.name; if (!sheet || !sheetEl.contains(el)) return;
    if (n === 'photo' || n === 'tk-photo') {
      var file = el.files && el.files[0]; if (!file) return; syncForm();
      GC.readPhoto(file, 640, function (url) { if (!url) { toast('That file could not be read as a photo.'); return; } if (!sheet) return; if (n === 'photo') { sheet.form.photo = url; paintSheet(); } else { var t = GC.ticket(sheet.id); GC.updateTicket(t.id, { photos: (t.photos || []).concat([url]) }); paintSheet(); toast('Photo added'); } });
    }
    else if (n === 'tk-priority') { syncForm(); GC.updateTicket(sheet.id, { priority: el.value }); toast('Priority updated'); }
    else if (n === 'tk-tech') { syncForm(); GC.updateTicket(sheet.id, { tech: el.value }); toast(el.value ? 'Assigned to ' + el.value : 'Unassigned'); }
    else if (n === 'tk-oos') { syncForm(); GC.updateTicket(sheet.id, { outOfService: el.checked }); toast(el.checked ? 'Cart taken off the road' : 'Cart back in rental inventory'); paintSheet(); var c = sheetEl.querySelector('[name="tk-oos"]'); if (c) c.focus(); }
  }

  document.addEventListener('DOMContentLoaded', function () {
    main = $('#cr-main'); sheetEl = $('#cr-sheet'); backdrop = $('#cr-backdrop'); toastEl = $('#cr-toast'); tabsEl = $('#cr-tabs');
    try { who = localStorage.getItem(WKEY) || ''; } catch (err) { who = ''; }
    if (staff().indexOf(who) < 0) who = '';
    document.addEventListener('click', onClick); document.addEventListener('change', onChange);
    document.addEventListener('input', function (ev) { if (sheet && sheetEl.contains(ev.target)) syncForm(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && sheet) closeSheet(); });
    paint();
    if (!who) openSheet({ kind: 'who' });
    GC.on(function () { paint(); if (sheet) { var a = document.activeElement; if (!(a && sheetEl.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) { syncForm(); paintSheet(); } } });
    setInterval(paint, 30000);
  });
})();
