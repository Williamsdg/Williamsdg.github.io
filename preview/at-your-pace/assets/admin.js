/* At YOUR Pace: Concierge Desk (demonstration dashboard).
   Reads and writes ONLY the demo store in this browser (AYPStore). No network calls, no real payments. */
(function () {
  'use strict';
  var A = window.AYP, Art = window.AYPArt, S = window.AYPStore, SEO = window.AYP_SEO || [], IMG = window.AYP_IMG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = S.esc, view = $('#view');
  var ROUTES = ['overview', 'enquiries', 'builder', 'calendar', 'transport', 'website', 'seo'];
  var ST = { route: '', enqFilter: 'all', enqId: null, quoteOpen: false, cal: { view: 'month', cursor: S.today().slice(0, 7), day: S.today() }, b: null, seoOpen: null, flash: null };

  /* ---------- small helpers ---------- */
  function hm2min(hm) { if (!hm) return null; var a = String(hm).split(':'); return (+a[0]) * 60 + (+a[1] || 0); }
  function min2hm(m) { m = Math.max(0, Math.min(1439, Math.round(m))); var h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function byDateTime(a, b) { return (a.date + (a.start || a.time || '')).localeCompare(b.date + (b.start || b.time || '')); }
  var STATUS = { 'new': 'New', reviewing: 'In review', quoted: 'Quote sent', approved: 'Approved', info: 'Awaiting guest', booked: 'Booked', archived: 'Archived' };
  var TSTATUS = { 'new': 'New', quoted: 'Quoted', confirmed: 'Confirmed', completed: 'Completed' };
  function pill(st, map) { return '<span class="pill ' + esc(st) + '">' + esc((map || STATUS)[st] || st) + '</span>'; }
  function partyLabel(p) { var d = A.byId(A.PARTY, p && p.type); return d ? d.label : 'Guests'; }
  function paxLabel(p) { if (!p) return ''; var a = +p.adults || 0, k = +p.kids || 0; return a + ' adult' + (a === 1 ? '' : 's') + (k ? ', ' + k + ' child' + (k === 1 ? '' : 'ren') : ''); }
  function durLabel(e) { if (e.duration === 'custom') return 'Custom: about ' + (e.customHours || 5) + ' hours'; var d = A.DURATIONS[e.duration]; return d ? d.label + ' (about ' + A.fmtDur(d.min) + ')' : 'Not given'; }
  function availMin(e) { if (!e) return null; if (e.duration === 'custom') return (e.customHours || 5) * 60; var d = A.DURATIONS[e.duration]; return d ? d.min : null; }
  function intLabel(id) { var d = A.byId(A.INTERESTS, id); return d ? d.label : id; }
  /* Which pick-up point on the chart best matches this enquiry */
  function hubFor(e) {
    if (!e) return 'port'; if (e.hub && A.byId(A.HUBS, e.hub)) return e.hub;
    var p = e.pickup || {}; if (p.hub && A.byId(A.HUBS, p.hub)) return p.hub;
    var txt = [p.hotel, p.address, p.place, p.location].join(' ').toLowerCase();
    if (/paradise/.test(txt)) return 'paradise'; if (/downtown/.test(txt)) return 'townhotels'; if (/west/.test(txt)) return 'west'; if (/cable/.test(txt)) return 'cablehotels'; if (/airport/.test(txt)) return 'airport';
    var d = A.byId(A.PICKUPS, p.type); return d ? d.hub : 'port';
  }
  function pickupRows(e) {
    var p = e.pickup || {}, d = A.byId(A.PICKUPS, p.type), rows = [['Meeting at', d ? d.label : (p.type || 'To be agreed')]];
    if (p.ship) rows.push(['Ship', p.ship]); if (p.arrive) rows.push(['Ship arrives', S.fmtTime(p.arrive)]); if (p.aboard) rows.push(['All aboard', S.fmtTime(p.aboard)]);
    if (p.ret) rows.push(['Wants to be back by', S.fmtTime(p.ret)]); if (p.hotel) rows.push(['Hotel or resort', p.hotel]); if (p.address) rows.push(['Address', p.address]); if (p.place) rows.push(['Meeting place', p.place]);
    if (p.time) rows.push(['Preferred pickup', S.fmtTime(p.time)]);
    return rows;
  }
  function kv(rows) { return '<dl class="kv">' + rows.filter(function (r) { return r[1] !== '' && r[1] != null; }).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>'; }
  function schedFor(e) { var it = e.itinerary || {}; return A.schedule(it.ids || [], { pace: e.pace, hub: hubFor(e), start: it.start != null ? it.start : 540, dwell: it.dwell }); }
  function itinHtml(s) {
    if (!s.rows.length) return '<p class="empty">No stops chosen yet.</p>';
    var h = '<ol class="itin"><li class="drv"><span class="tm">' + A.fmtClock(s.start) + '</span><span>Pickup: ' + esc(s.hub.name) + '</span></li>';
    s.rows.forEach(function (r) { h += '<li><span class="tm">' + A.fmtClock(r.arrive) + '</span><span><b>' + esc(r.stop.name) + '</b><small>' + r.dwell + ' min here, after about ' + r.drive + ' min drive. ' + esc(r.stop.fee) + '</small></span></li>'; });
    return h + '<li class="drv"><span class="tm">' + A.fmtClock(s.end) + '</span><span>Back at the pickup point. About ' + A.fmtDur(s.total) + ' door to door.</span></li></ol>';
  }
  function monthLabel(ym) { return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(ym + '-01T12:00:00Z')); }
  function shiftMonth(ym, n) { var d = new Date(ym + '-01T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); }
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  /* ---------- toast + modal ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3400); }
  var modal = $('#modal'), modalOk = null;
  function ask(title, body, okLabel, fn, danger) {
    $('#modal-t').textContent = title; $('#modal-b').innerHTML = body; modalOk = fn;
    $('#modal-a').innerHTML = '<button type="button" class="b quiet" data-act="modal-no">Cancel</button><button type="button" class="b ' + (danger ? 'danger' : 'gold') + '" data-act="modal-yes">' + esc(okLabel) + '</button>';
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); $('[data-act=modal-yes]').focus();
  }
  function closeModal() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); modalOk = null; }

  /* ---------- page head ---------- */
  function head(eyebrow, title, sub, act) { return '<div class="ph"><div><p class="eyebrow">' + eyebrow + '</p><h1>' + title + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>' + (act ? '<div class="ph-act">' + act + '</div>' : '') + '</div>'; }

  var R = {}, ACT = {}, CH = {};

  /* =====================================================================
     1. OVERVIEW
     ===================================================================== */
  R.overview = function () {
    var s = S.get(), t = S.today(), hr = +S.now().slice(11, 13);
    var live = s.bookings.filter(function (b) { return b.status !== 'cancelled'; });
    var todays = live.filter(function (b) { return b.date === t; }).sort(byDateTime);
    var upcoming = live.filter(function (b) { return b.date > t && b.status === 'confirmed'; });
    var newE = s.enquiries.filter(function (e) { return e.status === 'new'; });
    var pending = s.enquiries.filter(function (e) { return e.status === 'quoted'; });
    var trOpen = s.transport.filter(function (r) { return r.status === 'new' || r.status === 'quoted'; });
    var owed = live.filter(function (b) { return b.status === 'confirmed'; }).reduce(function (a, b) { return a + Math.max(0, (+b.total || 0) - (+b.paid || 0)); }, 0);
    var rev = live.filter(function (b) { return b.date.slice(0, 7) === t.slice(0, 7); }).reduce(function (a, b) { return a + (+b.paid || 0); }, 0);
    var pickups = live.filter(function (b) { return b.date >= t && b.status !== 'completed'; }).sort(byDateTime).slice(0, 5);
    var fig = function (href, k, n, sub, hot) { return '<a class="fig' + (hot ? ' hot' : '') + '" href="' + href + '"><span class="k">' + k + '</span><span class="n">' + n + '</span><span class="s">' + sub + '</span></a>'; };
    var h = head('Concierge Desk', (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + ', <em>Anthea</em>', esc(S.fmtDate(t, 'long')) + ', Nassau time. Here is where the day stands.');
    h += '<div class="ledger">' +
      fig('#calendar', 'Today’s tours', todays.length, todays.length ? 'First pickup ' + S.fmtTime(todays[0].start) : 'Nothing on the road today') +
      fig('#calendar', 'Upcoming reservations', upcoming.length, 'Confirmed, after today') +
      fig('#enquiries', 'New enquiries', newE.length, newE.length ? 'Waiting for a first look' : 'All caught up', newE.length > 0) +
      fig('#enquiries', 'Pending approvals', pending.length, 'Quotes the guest has not answered') +
      fig('#transport', 'Transportation requests', trOpen.length, 'Open, concept service') +
      fig('#calendar', 'Outstanding balances', S.money(owed), 'Sample data: still to collect') +
      fig('#calendar', 'Revenue this month', S.money(rev), 'Sample data: payments received') +
      fig('#calendar', 'Blocked dates', s.blocked.filter(function (d) { return d >= t; }).length, 'Days marked unavailable') + '</div>';
    h += '<div class="grid2"><div class="stack">';
    h += '<section class="panel"><div class="panel-h"><h2>On the road today</h2><a class="tl" href="#calendar" data-act="cal-day" data-date="' + t + '">Open the day</a></div>' + (todays.length ? '<ul class="rows">' + todays.map(bookRow).join('') + '</ul>' : '<p class="empty">No tours today. A good day to answer enquiries.</p>') + '</section>';
    h += '<section class="panel"><div class="panel-h"><h2>Upcoming pickups</h2><a class="tl" href="#calendar">Calendar</a></div>' + (pickups.length ? '<ul class="rows">' + pickups.map(function (b) { return bookRow(b, true); }).join('') + '</ul>' : '<p class="empty">No pickups scheduled.</p>') + '</section>';
    h += '</div><div class="stack">';
    h += '<section class="panel"><div class="panel-h"><h2>New enquiries</h2><a class="tl" href="#enquiries">See all</a></div>' + (newE.length ? '<ul class="rows">' + newE.slice(0, 4).map(function (e) { return '<li><div class="d"><b><a href="#enquiries/' + e.id + '" style="text-decoration:none">' + esc(e.guest.name) + '</a></b><span>' + esc(partyLabel(e.party)) + ', ' + esc((A.PACES[e.pace] || {}).label || '') + ' pace, for ' + esc(S.fmtDate(e.date, 'short')) + '</span>' + (e.source === 'planner' ? '<span style="margin-top:6px">' + '<span class="pill web">From the website</span></span>' : '') + '</div><div class="r">' + esc(S.fmtStamp(e.created)) + '</div></li>'; }).join('') + '</ul>' : '<p class="empty">No new enquiries just now.</p>') + '</section>';
    h += '<section class="panel"><div class="panel-h"><h2>Quick actions</h2></div><div class="quick"><a href="#enquiries" data-act="enq-new"><b>New enquiries</b><span>Open what came in</span></a><a href="#builder"><b>Build an itinerary</b><span>Stops, times and a quote</span></a><a href="#calendar" data-act="cal-day" data-date="' + t + '"><b>Block a date</b><span>Mark yourself unavailable</span></a><a href="#website"><b>Edit the website</b><span>Draft, preview, publish</span></a></div></section>';
    h += '<section class="panel"><div class="panel-h"><h2>Recent activity</h2><span class="tag">This browser only</span></div><ul class="log">' + s.log.slice(0, 14).map(function (l) { return '<li><time>' + esc(S.fmtStamp(l.at)) + '</time><span>' + esc(l.t) + '</span></li>'; }).join('') + '</ul></section>';
    h += '</div></div>';
    view.innerHTML = h;
  };
  function bookRow(b, withDate) {
    return '<li><div class="t">' + esc(S.fmtTime(b.start)) + '<small>' + (withDate === true ? esc(S.fmtDate(b.date, 'short')) : 'to ' + esc(S.fmtTime(b.end))) + '</small></div><div class="d"><b>' + esc(b.title) + '</b><span>' + esc(b.guest) + ', ' + (+b.pax || 0) + ' guest' + (+b.pax === 1 ? '' : 's') + '</span><span>Pickup: ' + esc(b.pickup || 'To be agreed') + '</span></div><div class="r">' + (b.kind === 'transfer' ? 'Transfer' : 'Tour') + '<br>' + (((+b.total || 0) - (+b.paid || 0)) > 0 ? esc(S.money(b.total - b.paid)) + ' due' : 'Paid') + '</div></li>';
  }
  ACT['enq-new'] = function () { ST.enqFilter = 'new'; ST.enqId = null; };
  ACT['cal-day'] = function (el) { ST.cal.view = 'day'; ST.cal.day = el.getAttribute('data-date') || S.today(); ST.cal.cursor = ST.cal.day.slice(0, 7); };

  /* =====================================================================
     2. TOUR ENQUIRIES
     ===================================================================== */
  R.enquiries = function () {
    var s = S.get(), list = s.enquiries.slice();
    var counts = { all: list.length }; list.forEach(function (e) { counts[e.status] = (counts[e.status] || 0) + 1; });
    var shown = list.filter(function (e) { return ST.enqFilter === 'all' || e.status === ST.enqFilter; });
    var wide = window.innerWidth > 1180;
    if (ST.enqId && !S.enquiry(ST.enqId)) ST.enqId = null;
    if (!ST.enqId && wide && shown.length) ST.enqId = shown[0].id;
    var sel = ST.enqId ? S.enquiry(ST.enqId) : null;
    var h = head('Tour enquiries', 'Requests from <em>your</em> guests', 'Every request arrives with the guest’s party, pace, interests and a suggested day already sketched. Review it, shape it, and reply with a quote.');
    h += '<div class="enq' + (sel ? ' has-sel' : '') + '"><div><div class="filters" role="group" aria-label="Filter by status">' + ['all', 'new', 'reviewing', 'quoted', 'approved', 'info', 'booked', 'archived'].map(function (f) { return '<button type="button" class="chip" data-act="enq-filter" data-f="' + f + '" aria-pressed="' + (ST.enqFilter === f) + '">' + (f === 'all' ? 'All' : STATUS[f]) + ' <i>' + (counts[f] || 0) + '</i></button>'; }).join('') + '</div>';
    h += '<div class="enq-list">' + (shown.length ? shown.map(function (e) {
      return '<button type="button" class="ecard' + (sel && sel.id === e.id ? ' on' : '') + (ST.flash === e.id ? ' flash' : '') + '" data-act="enq-open" data-id="' + e.id + '"><span class="top"><span class="id">' + e.id + ' · ' + esc(S.fmtStamp(e.created)) + '</span>' + pill(e.status) + '</span><b>' + esc(e.guest.name) + '</b><span class="l">' + esc(partyLabel(e.party)) + ' · ' + esc((A.PACES[e.pace] || {}).label || '') + ' · ' + esc(S.fmtDate(e.date, 'short') || 'Date open') + '</span>' + (e.source === 'planner' ? '<span class="l"><span class="pill web">From the website</span></span>' : '') + '</button>';
    }).join('') : '<p class="empty" style="padding:22px 16px">Nothing with this status.</p>') + '</div></div>';
    h += sel ? enqDetail(sel) : '<div class="detail"><div class="detail-b"><p class="empty">Choose an enquiry to read it.</p></div></div>';
    view.innerHTML = h + '</div>';
    ST.flash = null;
  };
  function enqDetail(e) {
    var p = e.party || {}, pr = e.prefs || {}, g = e.guest || {}, it = e.itinerary || {}, s = schedFor(e), q = e.quote;
    var h = '<article class="detail" id="detail"><header class="detail-h"><button type="button" class="tl back" data-act="enq-back">← All enquiries</button><div class="meta"><span class="small">' + e.id + '</span>' + pill(e.status) + (e.source === 'planner' ? '<span class="pill web">From the website</span>' : '<span class="pill sample">Sample enquiry</span>') + '</div><h2>' + esc(g.name) + '</h2><p class="small">Received ' + esc(S.fmtStamp(e.created)) + ', Nassau time</p></header><div class="detail-b">';
    h += '<section class="dsec"><h3>Guest</h3>' + kv([['Email', g.email], ['Telephone', g.phone], ['Prefers to be contacted by', g.contact]]) + '</section>';
    h += '<section class="dsec"><h3>The trip</h3>' + kv([['Travel date', S.fmtDate(e.date, 'long') || 'Flexible'], ['Travelling as', partyLabel(p)], ['Group size', paxLabel(p)], ['Children’s ages', p.ages], ['Special occasion', p.occasion], ['Preferred pace', (A.PACES[e.pace] || {}).label], ['Time available', durLabel(e)], ['Interested in transportation', e.transportInterest ? 'Yes' : 'No']]) + '<div class="tags" style="margin-top:14px">' + (e.interests || []).map(function (i) { return '<span>' + esc(intLabel(i)) + '</span>'; }).join('') + '</div></section>';
    h += '<section class="dsec"><h3>Arrival and pickup</h3>' + kv(pickupRows(e)) + '</section>';
    var prefRows = [['Walking', pr.walking], ['Dietary', pr.dietary], ['Accessibility', pr.access], ['Must-see', pr.must], ['Additional requests', pr.requests]].filter(function (r) { return r[1]; });
    h += '<section class="dsec"><h3>Preferences and requests</h3>' + (prefRows.length ? kv(prefRows) : '<p class="small">Nothing special was asked for.</p>') + '</section>';
    h += '<section class="dsec"><h3>Proposed itinerary' + (it.name ? ': ' + esc(it.name) : '') + '</h3>' + itinHtml(s) + (it.notes ? '<p class="small" style="margin-top:10px">Itinerary note: ' + esc(it.notes) + '</p>' : '') + '<p class="small" style="margin-top:10px">Times are estimates for planning. Admission amounts are as last published and need confirming.</p></section>';
    h += '<section class="dsec"><h3>Quote</h3>';
    if (q) h += '<div class="quotebox"><div class="amt">' + esc(S.money(q.amount)) + '</div><p class="small" style="margin:6px 0 12px">Deposit ' + esc(S.money(q.deposit)) + (q.sentAt ? ' · prepared ' + esc(S.fmtStamp(q.sentAt)) : '') + '. ' + esc(q.note || 'Sample figure for demonstration only.') + '</p><div class="actions"><a class="b gold sm" href="booking.html?id=' + e.id + '">Open the guest’s proposal</a><button type="button" class="b line sm" data-act="quote-open">Change the quote</button></div></div>';
    else if (!ST.quoteOpen) h += '<p class="small">No quote yet. Prepare one here, or build it line by line in the itinerary builder.</p>';
    if (ST.quoteOpen) h += '<form class="quotebox" data-form="quote" style="margin-top:12px"><div class="fgrid"><div class="f"><label for="q-amt">Total for the group (US$)</label><input id="q-amt" type="number" inputmode="decimal" min="0" step="1" value="' + (q ? esc(q.amount) : '') + '" placeholder="Type your price"></div><div class="f"><label for="q-dep">Deposit to confirm (US$)</label><input id="q-dep" type="number" inputmode="decimal" min="0" step="1" value="' + (q ? esc(q.deposit) : '') + '" placeholder="Usually a quarter"></div></div><div class="f" style="margin-top:12px"><label for="q-note">Note to the guest</label><input id="q-note" type="text" value="' + esc(q && q.note || '') + '" placeholder="Optional"></div><p class="small" style="margin:10px 0 12px">You type the figures. The demo never suggests a price for you.</p><div class="actions"><button type="submit" class="b gold sm">Save quote and mark as sent</button><button type="button" class="b quiet sm" data-act="quote-close">Cancel</button></div></form>';
    h += '</section>';
    h += '<section class="dsec"><h3>Internal notes</h3>' + ((e.notes || []).length ? '<ul class="notes">' + e.notes.map(function (n) { return '<li>' + esc(n.t) + '<time>' + esc(S.fmtStamp(n.at)) + '</time></li>'; }).join('') + '</ul>' : '<p class="small" style="margin-bottom:10px">Only you see these.</p>') + '<form class="inline" data-form="note"><div class="f"><label for="note-t">Add a note</label><input id="note-t" type="text" placeholder="For example: called, left a message"></div><button type="submit" class="b line sm">Add note</button></form></section>';
    h += '<section class="dsec"><h3>Actions</h3><div class="actions">' +
      '<button type="button" class="b sm" data-act="enq-status" data-s="reviewing">Review</button>' +
      '<a class="b line sm" href="#builder/' + e.id + '">Create itinerary</a>' +
      '<button type="button" class="b line sm" data-act="quote-open">Prepare quote</button>' +
      '<button type="button" class="b line sm" data-act="enq-status" data-s="approved">Approve</button>' +
      '<button type="button" class="b line sm" data-act="enq-status" data-s="info">Request more information</button>' +
      '<button type="button" class="b danger sm" data-act="enq-status" data-s="archived">Archive</button></div>' +
      '<p class="small" style="margin-top:12px">On the finished system, Approve and Request more information would also email the guest. Here they only change the status.</p></section>';
    return h + '</div></article>';
  }
  ACT['enq-filter'] = function (el) { ST.enqFilter = el.getAttribute('data-f'); ST.enqId = null; ST.quoteOpen = false; go('enquiries'); render(); };
  ACT['enq-open'] = function (el) { ST.quoteOpen = false; go('enquiries/' + el.getAttribute('data-id')); };
  ACT['enq-back'] = function () { ST.enqId = null; ST.quoteOpen = false; go('enquiries'); render(); };
  ACT['enq-status'] = function (el) {
    var st = el.getAttribute('data-s'), msg = { reviewing: 'Marked as in review.', approved: 'Approved. The guest would be notified on the live system.', info: 'Marked as awaiting more information from the guest.', archived: 'Archived. Find it under the Archived filter.' }[st];
    S.updateEnquiry(ST.enqId, { status: st }, 'Enquiry ' + ST.enqId + ': ' + STATUS[st].toLowerCase());
    if (ST.enqFilter !== 'all' && ST.enqFilter !== st) ST.enqFilter = 'all';
    render(); toast(msg);
  };
  ACT['quote-open'] = function () { ST.quoteOpen = true; render(); var i = $('#q-amt'); if (i) { i.focus(); i.scrollIntoView({ block: 'center' }); } };
  ACT['quote-close'] = function () { ST.quoteOpen = false; render(); };
  function submitQuote() {
    var amt = parseFloat($('#q-amt').value), dep = parseFloat($('#q-dep').value);
    if (!(amt > 0)) { toast('Type a total for the group first.'); $('#q-amt').focus(); return; }
    if (!(dep >= 0)) dep = Math.round(amt * 0.25);
    if (dep > amt) { toast('The deposit cannot be more than the total.'); $('#q-dep').focus(); return; }
    var e = S.enquiry(ST.enqId), old = e.quote || {};
    S.updateEnquiry(ST.enqId, { quote: { amount: amt, deposit: dep, note: $('#q-note').value.trim() || 'Sample figure for demonstration only.', sentAt: S.now(), lines: old.lines && old.amount === amt ? old.lines : [{ label: 'Private guide and vehicle', amount: amt }] }, status: 'quoted' }, 'Quote prepared for ' + ST.enqId);
    ST.quoteOpen = false; if (ST.enqFilter !== 'all' && ST.enqFilter !== 'quoted') ST.enqFilter = 'all'; render(); toast('Quote saved. Open the guest’s proposal to see what they would receive.');
  }
  function submitNote() {
    var i = $('#note-t'), v = i.value.trim(); if (!v) { toast('Write the note first.'); i.focus(); return; }
    var e = S.enquiry(ST.enqId), notes = (e.notes || []).concat([{ t: v, at: S.now() }]);
    S.updateEnquiry(ST.enqId, { notes: notes }, 'Note added to ' + ST.enqId); render(); toast('Note added.');
  }

  /* =====================================================================
     3. ITINERARY BUILDER
     ===================================================================== */
  function bLoad(id) {
    var e = id && S.enquiry(id);
    if (e) {
      var it = e.itinerary || {}, q = e.quote;
      ST.b = { enqId: e.id, name: it.name || '', ids: (it.ids || []).filter(function (i) { return A.stop(i); }), start: it.start != null ? it.start : 540, dwell: copy(it.dwell || {}), pace: e.pace || 'balanced', hub: hubFor(e), transport: it.transport != null ? !!it.transport : !!e.transportInterest, notes: it.notes || '',
        lines: q && q.lines && q.lines.length ? copy(q.lines) : [{ label: 'Private guide and vehicle', amount: q ? q.amount : 480, sample: true }], deposit: q ? q.deposit : '' };
    } else ST.b = { enqId: '', name: 'A new island day', ids: [], start: 540, dwell: {}, pace: 'balanced', hub: 'port', transport: false, notes: '', lines: [{ label: 'Private guide and vehicle', amount: 480, sample: true }], deposit: '' };
  }
  function bSched() { var b = ST.b; return A.schedule(b.ids, { pace: b.pace, hub: b.hub, start: b.start, dwell: b.dwell }); }
  function bTotal() { return ST.b.lines.reduce(function (a, l) { return a + (parseFloat(l.amount) || 0); }, 0); }
  R.builder = function () {
    if (!ST.b) bLoad(ST.builderId || '');
    var b = ST.b, s = S.get(), e = b.enqId ? S.enquiry(b.enqId) : null;
    var h = head('Itinerary builder', 'Shape the day, <em>then</em> the quote', 'Start from a guest’s request or a blank page. Add and reorder stops, set the minutes at each, and the times and the chart keep up.');
    h += '<div class="bgrid"><div class="stack">';
    h += '<section class="panel"><div class="fgrid"><div class="f"><label for="b-enq">Working on</label><select id="b-enq" data-ch="b-enq"><option value="">A blank itinerary</option>' + s.enquiries.filter(function (x) { return x.status !== 'archived'; }).map(function (x) { return '<option value="' + x.id + '"' + (x.id === b.enqId ? ' selected' : '') + '>' + x.id + ' · ' + esc(x.guest.name) + '</option>'; }).join('') + '</select></div><div class="f"><label for="b-name">Itinerary name</label><input id="b-name" type="text" data-in="b-name" value="' + esc(b.name) + '"></div></div>';
    h += '<div class="fgrid three" style="margin-top:14px"><div class="f"><label for="b-start">Pickup time</label><input id="b-start" type="time" data-ch="b-start" value="' + min2hm(b.start) + '"></div><div class="f"><label for="b-pace">Pace</label><select id="b-pace" data-ch="b-pace">' + Object.keys(A.PACES).map(function (k) { return '<option value="' + k + '"' + (k === b.pace ? ' selected' : '') + '>' + A.PACES[k].label + '</option>'; }).join('') + '</select></div><div class="f"><label for="b-hub">Pickup point</label><select id="b-hub" data-ch="b-hub">' + A.HUBS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === b.hub ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></div></div>';
    if (e) h += '<p class="small" style="margin-top:12px">' + esc(e.guest.name) + ' \u00b7 ' + esc(partyLabel(e.party)) + ', ' + esc(paxLabel(e.party)) + ', ' + esc(durLabel(e)) + ', for ' + esc(S.fmtDate(e.date) || 'a flexible date') + '.</p>';
    h += '</section>';
    h += '<section class="panel"><div class="panel-h"><h2>Stops</h2><span class="small">Drag on a computer, or use the arrows</span></div><div id="b-stops"></div>';
    h += '<div class="badd"><div class="f"><label for="b-add">Add a destination</label><select id="b-add"></select></div><button type="button" class="b sm" data-act="b-add">Add stop</button></div><div class="actions" id="b-lunch" style="margin-top:12px"></div></section>';
    h += '<section class="panel"><div class="panel-h"><h2>Extras and notes</h2></div><label class="switch"><input type="checkbox" data-ch="b-transport"' + (b.transport ? ' checked' : '') + '><i></i><span>Include private transportation<small>Shown on the proposal as part of the day</small></span></label><div class="f" style="margin-top:12px"><label for="b-notes">Notes for the guest</label><textarea id="b-notes" data-in="b-notes" placeholder="What to wear, what to bring, a personal touch">' + esc(b.notes) + '</textarea></div></section>';
    h += '<section class="panel"><div class="panel-h"><h2>Quote</h2><span class="tag">You type every amount</span></div><div id="b-lines"></div><div class="actions" style="margin-top:12px"><button type="button" class="b line sm" data-act="b-line" data-l="Private guide and vehicle">Add guide + vehicle</button><button type="button" class="b line sm" data-act="b-line" data-l="Park admissions, paid for the group">Add admissions</button><button type="button" class="b line sm" data-act="b-line" data-l="">Add another line</button></div>' +
      '<div class="fgrid" style="margin-top:16px"><div class="f"><label for="b-dep">Deposit to confirm (US$)</label><input id="b-dep" type="number" inputmode="decimal" min="0" step="1" data-in="b-dep" value="' + esc(b.deposit) + '" placeholder="Leave empty for a quarter"></div></div></section>';
    h += '</div><aside class="bside"><div class="panel" style="padding:14px"><div class="chart-frame" id="b-map">' + Art.mapSvg({ id: 'bm' }) + '</div><p class="chart-cap">A sketch of the day on the island chart. Not driving directions.</p></div><div id="b-sum"></div><div id="b-warn"></div><div class="panel"><div class="actions"><button type="button" class="b gold" data-act="b-save" style="flex:1 1 100%">Save to enquiry</button><button type="button" class="b line" data-act="b-print" style="flex:1 1 100%">Generate printable proposal</button></div><p class="small" style="margin-top:10px" id="b-hint"></p></div></aside></div>';
    view.innerHTML = h; bStops(); bLines(); bDragInit();
  };
  function bStops() {
    var b = ST.b, s = bSched(), wrap = $('#b-stops'); if (!wrap) return;
    wrap.innerHTML = b.ids.length ? '<ol class="bstops">' + s.rows.map(function (r, i) {
      return '<li class="bstop" draggable="true" data-i="' + i + '"><span class="grip" aria-hidden="true" title="Drag to reorder">≡</span><span class="num">' + (i + 1) + '</span><span class="nm"><b>' + esc(r.stop.name) + '</b><span>Arrive ' + A.fmtClock(r.arrive) + ' after about ' + r.drive + ' min drive · ' + esc(r.stop.kind) + '</span></span><span class="ctl"><label for="m-' + i + '">Minutes</label><input class="in mins" id="m-' + i + '" type="number" inputmode="numeric" min="5" max="300" step="5" value="' + r.dwell + '" data-ch="b-min" data-id="' + r.id + '"><button type="button" class="ib" data-act="b-up" data-i="' + i + '" aria-label="Move ' + esc(r.stop.short) + ' earlier"' + (i === 0 ? ' disabled' : '') + '>↑</button><button type="button" class="ib" data-act="b-down" data-i="' + i + '" aria-label="Move ' + esc(r.stop.short) + ' later"' + (i === b.ids.length - 1 ? ' disabled' : '') + '>↓</button><button type="button" class="ib" data-act="b-rm" data-i="' + i + '" aria-label="Remove ' + esc(r.stop.short) + '">×</button></span></li>';
    }).join('') + '</ol>' : '<p class="empty">No stops yet. Add the first destination below.</p>';
    var add = $('#b-add'); if (add) add.innerHTML = A.STOPS.filter(function (x) { return b.ids.indexOf(x.id) === -1; }).map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + ' (' + esc(x.kind) + ')</option>'; }).join('');
    var hasLunch = b.ids.some(function (i) { return A.stop(i).lunch; }), lunch = $('#b-lunch');
    if (lunch) lunch.innerHTML = hasLunch ? '<span class="small">A lunch stop is in the day.</span>' : '<button type="button" class="b line sm" data-act="b-lunch" data-id="arawak">Add lunch at Arawak Cay</button><button type="button" class="b line sm" data-act="b-lunch" data-id="westlunch">Add lunch out west</button>';
    // summary
    var e = b.enqId ? S.enquiry(b.enqId) : null, avail = availMin(e);
    $('#b-sum').innerHTML = '<dl class="sumgrid"><div><dt>Stops</dt><dd>' + b.ids.length + '</dd></div><div><dt>Door to door</dt><dd>' + (b.ids.length ? A.fmtDur(s.total) : 'Not set') + '</dd></div><div><dt>Back by</dt><dd>' + (b.ids.length ? A.fmtClock(s.end) : 'Not set') + '</dd></div><div><dt>Driving</dt><dd>' + (b.ids.length ? A.fmtDur(s.driveTotal) : 'Not set') + '</dd></div></dl>';
    var w = '';
    if (b.ids.length && avail && s.total > avail + 15) w += '<div class="warn"><b>Longer than the guest asked for</b>This day runs about ' + A.fmtDur(s.total) + '. The guest has ' + A.fmtDur(avail) + '. Remove a stop or trim the minutes.</div>';
    if (b.ids.length && e && e.pickup) {
      var ab = hm2min(e.pickup.aboard), ar = hm2min(e.pickup.arrive);
      if (ab != null && s.end > ab - 60) w += '<div class="warn"><b>Too close to all aboard</b>The day ends at ' + A.fmtClock(s.end) + ' and the ship’s all aboard is ' + S.fmtTime(e.pickup.aboard) + '. Keep at least an hour in hand.</div>';
      if (ar != null && b.start < ar + 30) w += '<div class="warn"><b>Pickup is before the guest can be ashore</b>The ship arrives at ' + S.fmtTime(e.pickup.arrive) + '. Allow at least 30 minutes to get off.</div>';
    }
    if (b.ids.length && s.end > 20 * 60) w += '<div class="warn"><b>A late finish</b>This day ends after 8:00 pm.</div>';
    if (b.ids.length && !w) w = '<div class="okline">This day fits' + (avail ? ' the ' + A.fmtDur(avail) + ' the guest has' : '') + (e && e.pickup && e.pickup.aboard ? ', with time before all aboard' : '') + '.</div>';
    $('#b-warn').innerHTML = w;
    $('#b-hint').textContent = b.enqId ? 'Saving attaches this itinerary' + (bTotal() > 0 ? ' and quote' : '') + ' to ' + b.enqId + '.' : 'Choose an enquiry under “Working on” to save or print. A blank itinerary is a scratch pad.';
    bMap();
  }
  function bMap() {
    var b = ST.b, svg = $('#bm'); if (!svg) return;
    var order = {}; b.ids.forEach(function (id, i) { order[id] = i + 1; });
    $('#bm-pins').innerHTML = A.STOPS.slice().sort(function (x, y) { return y.lat - x.lat; }).map(function (st) { return Art.pin(st, order[st.id] || 0, order[st.id] ? 'on' : 'dim'); }).join('');
    var hub = A.byId(A.HUBS, b.hub), p = Art.xy(hub);
    $('#bm-hubs').innerHTML = '<g class="hub" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle class="h1" r="8"/><circle r="2.8" fill="#C9A66B"/><text y="-14" text-anchor="middle" paint-order="stroke" stroke="#FAF7EF" stroke-width="3.4">Pickup</text></g>';
    var d = b.ids.length ? Art.routePath(b.ids, b.hub, false) : '';
    $('#bm-routes').innerHTML = d ? '<path class="route-under" d="' + d + '"/><path class="route-line" d="' + d + '"/>' : '';
    // frame the chart on the part of the island in use
    var regs = {}; b.ids.forEach(function (i) { regs[A.stop(i).region] = 1; });
    var vb = [0, 0, 1200, 561];
    if (b.ids.length && !regs.west && !regs.mid && p[0] > 690) vb = [690, 40, 430, 201]; else if (b.ids.length && !regs.town && !regs.east && p[0] < 600) vb = [40, 90, 560, 262];
    svg.setAttribute('viewBox', vb.join(' '));
  }
  function bLines() {
    var b = ST.b, wrap = $('#b-lines'); if (!wrap) return;
    wrap.innerHTML = '<table class="lines"><tbody>' + b.lines.map(function (l, i) {
      return '<tr><td><label class="lab" for="l-' + i + '" style="position:absolute;left:-9999px">Line ' + (i + 1) + '</label><input class="in" id="l-' + i + '" type="text" data-in="b-llabel" data-i="' + i + '" value="' + esc(l.label) + '" placeholder="What this covers">' + (l.sample ? '<span class="pill sample" style="margin-top:6px">Sample figure: replace with your own</span>' : '') + '</td><td class="a"><input class="in" type="number" inputmode="decimal" min="0" step="1" aria-label="Amount in US dollars for line ' + (i + 1) + '" data-in="b-lamt" data-i="' + i + '" value="' + esc(l.amount) + '" placeholder="0"></td><td class="x"><button type="button" class="ib" data-act="b-lrm" data-i="' + i + '" aria-label="Remove this line">×</button></td></tr>';
    }).join('') + '<tr class="total"><td>Total for the group</td><td class="a" id="b-total" colspan="2">' + esc(S.money(bTotal())) + '</td></tr></tbody></table>' + (b.lines.length ? '' : '<p class="small">No lines yet. Add one below.</p>');
  }
  function bDragInit() {
    var wrap = $('#b-stops'), from = null; if (!wrap) return;
    wrap.addEventListener('dragstart', function (ev) { var li = ev.target.closest && ev.target.closest('.bstop'); if (!li) return; from = +li.getAttribute('data-i'); li.classList.add('drag'); try { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', String(from)); } catch (x) {} });
    wrap.addEventListener('dragover', function (ev) { var li = ev.target.closest && ev.target.closest('.bstop'); if (from == null || !li) return; ev.preventDefault(); $$('.bstop.over', wrap).forEach(function (n) { n.classList.remove('over'); }); li.classList.add('over'); });
    wrap.addEventListener('drop', function (ev) { var li = ev.target.closest && ev.target.closest('.bstop'); if (from == null || !li) return; ev.preventDefault(); var to = +li.getAttribute('data-i'), ids = ST.b.ids, m = ids.splice(from, 1)[0]; ids.splice(to, 0, m); from = null; bStops(); toast('Stops reordered.'); });
    wrap.addEventListener('dragend', function () { from = null; $$('.bstop', wrap).forEach(function (n) { n.classList.remove('drag', 'over'); }); });
  }
  CH['b-enq'] = function (el) { bLoad(el.value); ST.builderId = el.value; go(el.value ? 'builder/' + el.value : 'builder', true); render(); toast(el.value ? 'Loaded the request from ' + el.value + '.' : 'Started a blank itinerary.'); };
  CH['b-start'] = function (el) { var m = hm2min(el.value); if (m != null && !isNaN(m)) { ST.b.start = m; bStops(); } };
  CH['b-pace'] = function (el) { ST.b.pace = el.value; ST.b.dwell = {}; bStops(); toast('Minutes reset to the ' + A.PACES[el.value].label.toLowerCase() + ' pace.'); };
  CH['b-hub'] = function (el) { ST.b.hub = el.value; bStops(); };
  CH['b-min'] = function (el) { var v = Math.max(5, Math.min(300, parseInt(el.value, 10) || 0)); ST.b.dwell[el.getAttribute('data-id')] = v; bStops(); };
  CH['b-transport'] = function (el) { ST.b.transport = el.checked; toast(el.checked ? 'Transportation will show on the proposal.' : 'Transportation removed from the proposal.'); };
  ACT['b-add'] = function () { var sel = $('#b-add'); if (!sel || !sel.value) { toast('Every destination is already in the day.'); return; } ST.b.ids.push(sel.value); bStops(); toast(A.stop(ST.b.ids[ST.b.ids.length - 1]).short + ' added.'); };
  ACT['b-lunch'] = function (el) { var id = el.getAttribute('data-id'), ids = ST.b.ids; ids.splice(Math.max(1, Math.round(ids.length * 0.62)), 0, id); if (!ids.length) ids.push(id); bStops(); toast('Lunch added: ' + A.stop(id).short + '.'); };
  ACT['b-up'] = function (el) { var i = +el.getAttribute('data-i'), ids = ST.b.ids; if (i > 0) { ids.splice(i - 1, 0, ids.splice(i, 1)[0]); bStops(); var n = $('[data-act=b-up][data-i="' + (i - 1) + '"]'); n && n.focus(); } };
  ACT['b-down'] = function (el) { var i = +el.getAttribute('data-i'), ids = ST.b.ids; if (i < ids.length - 1) { ids.splice(i + 1, 0, ids.splice(i, 1)[0]); bStops(); var n = $('[data-act=b-down][data-i="' + (i + 1) + '"]'); n && n.focus(); } };
  ACT['b-rm'] = function (el) { var i = +el.getAttribute('data-i'), id = ST.b.ids.splice(i, 1)[0]; delete ST.b.dwell[id]; bStops(); toast(A.stop(id).short + ' removed.'); };
  ACT['b-line'] = function (el) { ST.b.lines.push({ label: el.getAttribute('data-l') || '', amount: '' }); bLines(); var ins = $$('[data-in=b-lamt]'); ins.length && ins[ins.length - 1].focus(); };
  ACT['b-lrm'] = function (el) { ST.b.lines.splice(+el.getAttribute('data-i'), 1); bLines(); bStops(); };
  function bPersist() {
    var b = ST.b; if (!b.enqId) { toast('Choose an enquiry under “Working on” first. A blank itinerary cannot be saved.'); var s = $('#b-enq'); s && s.focus(); return false; }
    if (!b.ids.length) { toast('Add at least one stop before saving.'); return false; }
    var e = S.enquiry(b.enqId), total = bTotal(), patch = { pace: b.pace, itinerary: { name: b.name.trim() || (e.itinerary && e.itinerary.name) || 'Your island day', ids: b.ids.slice(), start: b.start, dwell: copy(b.dwell), notes: b.notes.trim(), transport: b.transport } };
    if (total > 0) {
      var dep = parseFloat(b.deposit); if (!(dep >= 0) || dep > total) dep = Math.round(total * 0.25);
      patch.quote = { amount: total, deposit: dep, note: (e.quote && e.quote.note) || 'Sample figure for demonstration only.', sentAt: S.now(), lines: b.lines.filter(function (l) { return (parseFloat(l.amount) || 0) > 0; }).map(function (l) { return { label: l.label || 'Item', amount: parseFloat(l.amount), sample: !!l.sample }; }) };
      if (['new', 'reviewing', 'info', 'approved'].indexOf(e.status) > -1) patch.status = 'quoted';
    }
    S.updateEnquiry(b.enqId, patch, 'Itinerary ' + (total > 0 ? 'and quote ' : '') + 'saved for ' + b.enqId);
    return true;
  }
  ACT['b-save'] = function () { if (bPersist()) toast(bTotal() > 0 ? 'Saved. Itinerary and quote are attached to ' + ST.b.enqId + '.' : 'Saved. Itinerary attached to ' + ST.b.enqId + '. Add amounts to include a quote.'); };
  ACT['b-print'] = function () {
    if (!ST.b.enqId) { toast('Choose an enquiry first. The proposal is addressed to a guest.'); return; }
    if (!(bTotal() > 0)) { toast('Type at least one amount in the quote so the proposal has a total.'); return; }
    if (bPersist()) { window.open('booking.html?id=' + ST.b.enqId + '&print=1', '_blank'); toast('Opening the branded proposal in a new tab.'); }
  };

  /* =====================================================================
     4. BOOKING CALENDAR
     ===================================================================== */
  function dayBookings(date) { return S.get().bookings.filter(function (b) { return b.date === date && b.status !== 'cancelled'; }).sort(byDateTime); }
  R.calendar = function () {
    var s = S.get(), c = ST.cal, t = S.today();
    var h = head('Booking calendar', 'The road <em>ahead</em>', 'Tours and transfers by month, week or day. Block the dates you are away and the demo will refuse to book over them.');
    h += '<div class="grid2"><div class="stack"><section class="panel"><div class="calbar"><h2>' + (c.view === 'day' ? esc(S.fmtDate(c.day, 'long')) : c.view === 'week' ? 'Week of ' + esc(S.fmtDate(S.addDays(c.day, -S.dow(c.day)), 'short')) : esc(monthLabel(c.cursor))) + '</h2><div class="calnav"><button type="button" class="ib" data-act="cal-prev" aria-label="Previous">←</button><button type="button" class="b quiet sm" data-act="cal-today">Today</button><button type="button" class="ib" data-act="cal-next" aria-label="Next">→</button></div></div>';
    h += '<div class="seg" role="group" aria-label="Calendar view" style="margin-bottom:14px">' + [['month', 'Month'], ['week', 'Week'], ['day', 'Day']].map(function (v) { return '<button type="button" data-act="cal-view" data-v="' + v[0] + '" aria-pressed="' + (c.view === v[0]) + '">' + v[1] + '</button>'; }).join('') + '</div>';
    if (c.view === 'month') {
      var first = c.cursor + '-01', start = S.addDays(first, -S.dow(first)), cells = '';
      for (var i = 0; i < 42; i++) {
        var d = S.addDays(start, i); if (i >= 35 && d.slice(0, 7) !== c.cursor) break;
        var bs = dayBookings(d), bl = s.blocked.indexOf(d) > -1;
        cells += '<button type="button" class="day' + (d.slice(0, 7) !== c.cursor ? ' out' : '') + (d === t ? ' today' : '') + (d === c.day ? ' sel' : '') + (bl ? ' blocked' : '') + '" data-act="cal-pick" data-date="' + d + '" aria-label="' + esc(S.fmtDate(d, 'long')) + ', ' + bs.length + ' booking' + (bs.length === 1 ? '' : 's') + (bl ? ', blocked' : '') + '"><span class="dn">' + (+d.slice(8)) + '</span>' + (bl ? '<span class="bl">Blocked</span>' : '') + bs.slice(0, 3).map(function (b) { return '<span class="ev ' + esc(b.kind) + ' ' + esc(b.status) + '">' + esc(S.fmtTime(b.start).replace(':00', '')) + ' ' + esc(b.title) + '</span>'; }).join('') + '<span class="dots">' + bs.slice(0, 4).map(function (b) { return '<i class="' + esc(b.kind) + '"></i>'; }).join('') + '</span></button>';
      }
      h += '<div class="month">' + DOW.map(function (d) { return '<div class="dw">' + d + '</div>'; }).join('') + cells + '</div><div class="legend"><span><i></i>Tour</span><span><i class="lg-t"></i>Transfer</span><span><i class="lg-b"></i>Blocked date</span></div>';
    } else if (c.view === 'week') {
      var ws = S.addDays(c.day, -S.dow(c.day)), cols = '';
      for (var k = 0; k < 7; k++) {
        var wd = S.addDays(ws, k), wb = dayBookings(wd), wbl = s.blocked.indexOf(wd) > -1;
        cols += '<div class="wday' + (wd === t ? ' today' : '') + (wbl ? ' blocked' : '') + '"><h3><small>' + DOW[k] + '</small>' + (+wd.slice(8)) + '</h3><div>' + (wbl ? '<p class="small" style="color:#B5472F;font-weight:600">Blocked</p>' : '') + (wb.length ? wb.map(function (b) { return '<button type="button" class="wev ' + esc(b.kind) + '" data-act="cal-pick" data-date="' + wd + '" data-day="1"><b>' + esc(S.fmtTime(b.start)) + '</b>' + esc(b.title) + '</button>'; }).join('') : (wbl ? '' : '<p class="small">Free</p>')) + '</div></div>';
      }
      h += '<div class="week">' + cols + '</div>';
    }
    if (c.view !== 'week') h += dayPanel(c.day, c.view === 'day');
    h += '</section></div><div class="stack">';
    var up = s.bookings.filter(function (b) { return b.date >= t && b.status !== 'cancelled' && b.status !== 'completed' && b.kind !== 'transfer'; }).sort(byDateTime).slice(0, 6);
    h += '<section class="panel"><div class="panel-h"><h2>Upcoming tours</h2></div>' + (up.length ? '<ul class="rows">' + up.map(function (b) { return bookRow(b, true); }).join('') + '</ul>' : '<p class="empty">No tours booked ahead.</p>') + '</section>';
    h += '<section class="panel"><div class="panel-h"><h2>Add a demo reservation</h2><span class="tag">Sample only</span></div><form data-form="resv" novalidate><div class="f"><label for="r-guest">Guest name</label><input id="r-guest" type="text" placeholder="Demo Guest: name"></div><div class="f" style="margin-top:12px"><label for="r-title">Experience</label><select id="r-title">' + A.TOURS.map(function (x) { return '<option>' + esc(x.name) + '</option>'; }).join('') + '<option value="Private transfer" data-k="transfer">Private transfer (concept)</option></select></div><div class="f" style="margin-top:12px"><label for="r-date">Date</label><input id="r-date" type="date" value="' + c.day + '"></div><div class="fgrid" style="margin-top:12px"><div class="f"><label for="r-start">Pickup</label><input id="r-start" type="time" value="09:00"></div><div class="f"><label for="r-end">Return</label><input id="r-end" type="time" value="13:00"></div></div><div class="fgrid" style="margin-top:12px"><div class="f"><label for="r-pax">Guests</label><input id="r-pax" type="number" inputmode="numeric" min="1" max="40" value="2"></div><div class="f"><label for="r-pick">Pickup place</label><input id="r-pick" type="text" placeholder="Hotel, port or address"></div></div><div id="r-msg"></div><button type="submit" class="b" style="margin-top:14px;width:100%">Add to the calendar</button></form></section>';
    h += '<section class="panel"><div class="panel-h"><h2>Blocked dates</h2></div>' + (s.blocked.length ? '<ul class="rows">' + s.blocked.slice().sort().map(function (d) { return '<li><div class="d"><b>' + esc(S.fmtDate(d, 'long')) + '</b></div><button type="button" class="tl" data-act="cal-block" data-date="' + d + '">Reopen</button></li>'; }).join('') + '</ul>' : '<p class="empty">No dates are blocked.</p>') + '<p class="small" style="margin-top:10px">Pick any day on the calendar, then use Block this date.</p></section>';
    view.innerHTML = h + '</div></div>';
  };
  function dayPanel(d, full) {
    var bs = dayBookings(d), bl = S.get().blocked.indexOf(d) > -1;
    var h = '<div class="dayview" id="dayview" style="margin-top:20px;border-top:1px solid var(--navy);padding-top:16px"><div class="panel-h">' + (full ? '<h2 style="font-size:24px">Day itinerary</h2>' : '<h2 style="font-size:24px">' + esc(S.fmtDate(d, 'long')) + '</h2>') + '<button type="button" class="b ' + (bl ? 'line' : 'quiet') + ' sm" data-act="cal-block" data-date="' + d + '">' + (bl ? 'Reopen this date' : 'Block this date') + '</button></div>';
    if (bl) h += '<div class="warn" style="margin:0 0 10px"><b>This date is blocked</b>New reservations are refused until you reopen it.</div>';
    h += bs.length ? bs.map(function (b) { return '<div class="bk"><div class="t">' + esc(S.fmtTime(b.start)) + '<small>to ' + esc(S.fmtTime(b.end)) + '</small></div><div><b>' + esc(b.title) + '</b> ' + pill(b.status, { confirmed: 'Confirmed', completed: 'Completed', pending: 'Pending' }) + '<p>' + esc(b.guest) + ', ' + (+b.pax || 0) + ' guest' + (+b.pax === 1 ? '' : 's') + '. Pickup: ' + esc(b.pickup || 'To be agreed') + '.</p><p>Ref ' + esc(b.id) + ' · ' + esc(S.money(b.total)) + ' total, ' + esc(S.money(b.paid)) + ' paid (sample figures)</p></div></div>'; }).join('') : '<p class="empty">' + (bl ? 'Nothing booked.' : 'Nothing booked. The day is open.') + '</p>';
    return h + '</div>';
  }
  ACT['cal-view'] = function (el) { ST.cal.view = el.getAttribute('data-v'); ST.cal.cursor = ST.cal.day.slice(0, 7); render(); };
  ACT['cal-prev'] = function () { calStep(-1); }; ACT['cal-next'] = function () { calStep(1); };
  function calStep(n) { var c = ST.cal; if (c.view === 'month') { c.cursor = shiftMonth(c.cursor, n); if (c.day.slice(0, 7) !== c.cursor) c.day = c.cursor + '-01'; } else { c.day = S.addDays(c.day, c.view === 'week' ? 7 * n : n); c.cursor = c.day.slice(0, 7); } render(); }
  ACT['cal-today'] = function () { ST.cal.day = S.today(); ST.cal.cursor = ST.cal.day.slice(0, 7); render(); };
  ACT['cal-pick'] = function (el) { ST.cal.day = el.getAttribute('data-date'); if (el.getAttribute('data-day')) ST.cal.view = 'day'; ST.cal.cursor = ST.cal.day.slice(0, 7); render(); var dv = $('#dayview'); if (dv && window.innerWidth < 900) dv.scrollIntoView({ block: 'nearest' }); };
  ACT['cal-block'] = function (el) {
    var d = el.getAttribute('data-date'), isBlocked = S.get().blocked.indexOf(d) > -1, bs = dayBookings(d);
    if (!isBlocked && bs.length) { toast('There ' + (bs.length === 1 ? 'is a booking' : 'are ' + bs.length + ' bookings') + ' on this date already. It is blocked for anything new.'); }
    var now = S.toggleBlocked(d); render(); if (isBlocked || !bs.length) toast(now ? S.fmtDate(d) + ' is blocked.' : S.fmtDate(d) + ' is open again.');
  };
  function submitResv() {
    var msg = $('#r-msg'), guest = $('#r-guest').value.trim(), date = $('#r-date').value, st = $('#r-start').value, en = $('#r-end').value, pax = parseInt($('#r-pax').value, 10) || 0, tsel = $('#r-title'), title = tsel.value, kind = tsel.options[tsel.selectedIndex].getAttribute('data-k') || 'tour';
    var fail = function (t, b, f) { msg.innerHTML = '<div class="warn" role="alert"><b>' + t + '</b>' + b + '</div>'; f && f.focus(); };
    if (!guest) return fail('A name is needed', 'Type who the reservation is for.', $('#r-guest'));
    if (!date) return fail('Choose a date', 'Pick the day of the tour.', $('#r-date'));
    if (date < S.today()) return fail('That date has passed', 'Today in Nassau is ' + esc(S.fmtDate(S.today())) + '. Choose today or later.', $('#r-date'));
    if (!st || !en || en <= st) return fail('Check the times', 'The return time has to be after the pickup time.', $('#r-end'));
    if (pax < 1) return fail('How many guests?', 'Enter at least one guest.', $('#r-pax'));
    var c = S.conflicts(date, st, en);
    if (c.length && c[0].blocked) return fail('That date is blocked', esc(S.fmtDate(date, 'long')) + ' is marked unavailable. Reopen it under Blocked dates, or choose another day.', $('#r-date'));
    if (c.length) return fail('That time is already taken', c.map(function (b) { return esc(b.title) + ' for ' + esc(b.guest) + ' runs ' + esc(S.fmtTime(b.start)) + ' to ' + esc(S.fmtTime(b.end)) + '.'; }).join(' ') + ' Choose a time that does not overlap.', $('#r-start'));
    var b = S.addBooking({ enquiryId: '', kind: kind, title: title, guest: /^demo guest/i.test(guest) ? guest : 'Demo Guest: ' + guest, pax: pax, date: date, start: st, end: en, total: 0, paid: 0, status: 'confirmed', pickup: $('#r-pick').value.trim() || 'To be agreed', demo: true });
    ST.cal.day = date; ST.cal.cursor = date.slice(0, 7); render(); toast('Reservation ' + b.id + ' added for ' + S.fmtDate(date) + '.');
  }

  /* =====================================================================
     5. TRANSPORTATION (proposed future service)
     ===================================================================== */
  var VEH_OPTS = ['To be assigned', '2024 Chevrolet Suburban High Country', 'Luxury sedan (illustrative)', 'Executive van (illustrative)'];
  var DRV_OPTS = ['To be assigned', 'Anthea', 'Partner driver (illustrative)'];
  R.transport = function () {
    var s = S.get(), list = s.transport.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }), t = S.today();
    var h = head('Transportation', 'Arrivals, transfers and <em>the car</em>', 'How private transportation could sit beside the tours in the same desk: one schedule, one calendar, one guest list.');
    h += '<div class="concept"><b>Proposed future service: concept</b><span>Nothing here is offered yet. The only real vehicle is your 2024 Chevrolet Suburban High Country. Every other vehicle and driver is illustrative until you confirm what you want to offer.</span></div>';
    h += '<section class="panel" style="margin-bottom:24px"><div class="panel-h"><h2>Pickup schedule</h2><span class="tag">Sample requests</span></div><table class="sched"><thead><tr><th>When</th><th>Route</th><th>Party</th><th>Vehicle</th><th>Driver</th><th>Status</th></tr></thead><tbody>' + list.map(function (r) {
      return '<tr><td data-l="When"><b>' + esc(S.fmtDate(r.date, 'short')) + '</b>, ' + esc(S.fmtTime(r.time)) + (r.date === t ? ' <span class="pill new">Today</span>' : '') + '</td><td data-l="Route">' + esc(r.pickup) + ' to ' + esc(r.dropoff) + '</td><td data-l="Party">' + (+r.pax || 0) + ' pax, ' + (+r.bags || 0) + ' bags</td><td data-l="Vehicle">' + esc(vehName(r)) + '</td><td data-l="Driver">' + esc(r.driver || 'To be assigned') + '</td><td data-l="Status">' + pill(r.status, TSTATUS) + '</td></tr>';
    }).join('') + '</tbody></table></section>';
    h += '<datalist id="veh-opts">' + VEH_OPTS.map(function (v) { return '<option value="' + esc(v) + '">'; }).join('') + '</datalist><datalist id="drv-opts">' + DRV_OPTS.map(function (v) { return '<option value="' + esc(v) + '">'; }).join('') + '</datalist>';
    h += list.map(function (r) {
      var svc = A.byId(A.TRANSPORT, r.service), vc = A.byId(A.VEHICLES, r.vehicle), g = r.guest || {};
      return '<article class="tcard" id="tr-' + r.id + '"><header class="tcard-h"><div><b>' + esc(svc ? svc.name : 'Private transportation') + '</b><div class="when">' + r.id + ' · ' + esc(S.fmtDate(r.date)) + ' at ' + esc(S.fmtTime(r.time)) + (r.trip === 'round' ? ' · return ' + esc(S.fmtDate(r.returnDate || r.date, 'short')) + ' at ' + esc(S.fmtTime(r.returnTime)) : ' · one way') + '</div></div>' + pill(r.status, TSTATUS) + '</header><div class="tcard-b"><div><p class="route">' + esc(r.pickup) + '<i>→</i>' + esc(r.dropoff) + '</p>' + kv([['Guest', g.name], ['Contact', [g.phone, g.email].filter(Boolean).join(' · ')], ['Passengers', r.pax], ['Luggage', (+r.bags || 0) + ' bag' + (+r.bags === 1 ? '' : 's')], ['Vehicle category asked for', vc ? vc.name + ' (illustrative)' : 'No preference'], ['Flight or ship', r.flight], ['Notes', r.notes]]) + '</div><div><div class="f"><label for="tv-' + r.id + '">Assign vehicle</label><input id="tv-' + r.id + '" type="text" list="veh-opts" data-ch="tr-veh" data-id="' + r.id + '" value="' + esc(vehName(r) === 'To be assigned' ? '' : vehName(r)) + '" placeholder="To be assigned"></div><div class="f" style="margin-top:12px"><label for="td-' + r.id + '">Assign driver</label><input id="td-' + r.id + '" type="text" list="drv-opts" data-ch="tr-drv" data-id="' + r.id + '" value="' + esc(r.driver || '') + '" placeholder="To be assigned"></div><div class="f" style="margin-top:12px"><label for="ts-' + r.id + '">Trip status</label><select id="ts-' + r.id + '" data-ch="tr-status" data-id="' + r.id + '">' + Object.keys(TSTATUS).map(function (k) { return '<option value="' + k + '"' + (k === r.status ? ' selected' : '') + '>' + TSTATUS[k] + '</option>'; }).join('') + '</select></div></div></div></article>';
    }).join('');
    if (!list.length) h += '<p class="empty">No transportation requests.</p>';
    view.innerHTML = h;
  };
  function vehName(r) { var v = r.assigned || ''; if (!v) return 'To be assigned'; return /^suburban$/i.test(v) ? '2024 Chevrolet Suburban High Country' : v; }
  CH['tr-veh'] = function (el) { var id = el.getAttribute('data-id'), v = el.value.trim(); S.updateTransport(id, { assigned: v === 'To be assigned' ? '' : v }, 'Vehicle ' + (v ? 'assigned' : 'cleared') + ' for ' + id); keepScroll(render); toast(v && v !== 'To be assigned' ? 'Vehicle assigned: ' + v + '.' : 'Vehicle left to be assigned.'); };
  CH['tr-drv'] = function (el) { var id = el.getAttribute('data-id'), v = el.value.trim(); S.updateTransport(id, { driver: v === 'To be assigned' ? '' : v }, 'Driver ' + (v ? 'assigned' : 'cleared') + ' for ' + id); keepScroll(render); toast(v && v !== 'To be assigned' ? 'Driver assigned: ' + v + '.' : 'Driver left to be assigned.'); };
  CH['tr-status'] = function (el) { var id = el.getAttribute('data-id'); S.updateTransport(id, { status: el.value }, 'Transportation request ' + id + ': ' + TSTATUS[el.value].toLowerCase()); keepScroll(render); toast(id + ' is now ' + TSTATUS[el.value].toLowerCase() + '.'); };
  function keepScroll(fn) { var y = window.scrollY; fn(); window.scrollTo(0, y); }

  /* =====================================================================
     6. WEBSITE (draft > preview > publish)
     ===================================================================== */
  function pubBar() {
    var dirty = S.isDirty(), at = S.get().site.publishedAt;
    return '<div class="pubbar' + (dirty ? ' dirty' : '') + '" id="pubbar"><div><b>' + (dirty ? 'Unpublished changes' : 'Everything is published') + '</b><span>' + (dirty ? 'Guests still see the last published version. Preview first, then publish.' : (at ? 'Last published ' + esc(S.fmtStamp(at)) + ', Nassau time.' : 'The demo website is showing its original content.')) + '</span></div><div class="ph-act">' + (dirty ? '<a class="b line sm" href="./?preview=1" target="_blank" rel="noopener">Preview</a><button type="button" class="b gold sm" data-act="site-publish">Publish</button><button type="button" class="b quiet sm" data-act="site-discard">Discard</button>' : '<a class="b line sm" href="./" target="_blank" rel="noopener">Open the website</a>') + '</div></div>';
  }
  function refreshPub() { var p = $('#pubbar'); if (p) p.outerHTML = pubBar(); }
  function tourThumb(t, d) { var k = (d && d.photo) || t.hero, m = IMG[k] || IMG[t.hero]; return m ? '<img src="' + esc(m.src) + '" alt="' + esc(m.alt) + '" loading="lazy">' : ''; }
  R.website = function () {
    var d = S.site('draft'), keys = Object.keys(IMG).filter(function (k) { return k !== 'logo' && !/portrait|anthea/.test(k); });
    var h = head('Website', 'Your site, <em>your</em> hands', 'Change what guests see without calling a developer. Edits wait as a draft until you publish them.');
    h += pubBar();
    h += '<div class="grid2"><div class="stack"><section class="panel"><div class="panel-h"><h2>Experiences</h2></div>';
    h += A.TOURS.map(function (t) {
      var td = d.tours[t.id] || (d.tours[t.id] = { enabled: true, blurb: '', price: '' });
      return '<div class="tourcard' + (td.enabled ? '' : ' paused') + '" data-tc="' + t.id + '"><div class="th">' + tourThumb(t, td) + '</div><div><h3>' + esc(t.name) + '</h3><div class="row"><label class="switch"><input type="checkbox" data-ch="site-tour-on" data-id="' + t.id + '"' + (td.enabled ? ' checked' : '') + '><i></i><span>' + (td.enabled ? 'Showing on the site' : 'Paused: temporarily unavailable') + '</span></label><label class="radio"><input type="radio" name="featured" data-ch="site-featured" value="' + t.id + '"' + (d.featured === t.id ? ' checked' : '') + '>Featured experience</label></div><div class="f"><label for="tb-' + t.id + '">Short description</label><textarea id="tb-' + t.id + '" data-in="site-tour-blurb" data-id="' + t.id + '" placeholder="' + esc(t.blurb) + '" style="min-height:74px">' + esc(td.blurb || '') + '</textarea><span class="hint">Leave empty to keep the current wording.</span></div><div class="fgrid" style="margin-top:12px"><div class="f"><label for="tp-' + t.id + '">Price shown on the site</label><input id="tp-' + t.id + '" type="text" data-in="site-tour-price" data-id="' + t.id + '" value="' + esc(td.price || '') + '" placeholder="Empty: quoted personally"><span class="hint">Shown only if you type one.</span></div><div class="f"><label for="tph-' + t.id + '">Change photo (demonstration)</label><select id="tph-' + t.id + '" data-ch="site-tour-photo" data-id="' + t.id + '"><option value="">Current photo</option>' + keys.map(function (k) { return '<option value="' + k + '"' + (td.photo === k ? ' selected' : '') + '>' + esc((IMG[k].alt || k).slice(0, 52)) + '</option>'; }).join('') + '</select><span class="hint">Uploading your own photos comes with the production build.</span></div></div></div></div>';
    }).join('') + '</section></div><div class="stack">';
    h += '<section class="panel"><div class="panel-h"><h2>Announcement bar</h2></div><label class="switch"><input type="checkbox" data-ch="site-ann-on"' + (d.announcement.on ? ' checked' : '') + '><i></i><span>Show an announcement at the top of every page</span></label><div class="f" style="margin-top:12px"><label for="ann-t">Message</label><input id="ann-t" type="text" maxlength="140" data-in="site-ann-text" value="' + esc(d.announcement.text || '') + '"></div></section>';
    h += '<section class="panel"><div class="panel-h"><h2>Transportation services</h2><span class="tag">Concept</span></div><label class="switch"><input type="checkbox" data-ch="site-tr-on"' + (d.transport.enabled ? ' checked' : '') + '><i></i><span>Show the transportation page in the menu<small>Switch it on when you are ready to offer it</small></span></label><div class="svc" style="margin-top:10px;border-top:1px solid var(--line);padding-top:10px">' + A.TRANSPORT.map(function (t) { return '<label class="switch"><input type="checkbox" data-ch="site-svc" data-id="' + t.id + '"' + (d.transport.services[t.id] !== false ? ' checked' : '') + '><i></i><span>' + esc(t.name) + '</span></label>'; }).join('') + '</div></section>';
    h += '<section class="panel"><div class="panel-h"><h2>How publishing works</h2></div><ol style="margin:0;padding-left:20px;font-size:15px"><li>Change anything on this page. It is saved as a draft straight away.</li><li>Preview opens the website with your draft, marked clearly.</li><li>Publish makes it what every guest sees. Discard throws the draft away.</li></ol><p class="small" style="margin-top:12px">Page titles and descriptions for Google are edited under <a href="#seo">Google visibility</a> and publish the same way.</p></section>';
    view.innerHTML = h + '</div></div>';
  };
  function tdraft(id, fn, note) { S.setDraft(function (d) { if (!d.tours[id]) d.tours[id] = { enabled: true, blurb: '', price: '' }; fn(d.tours[id], d); }, note); refreshPub(); }
  CH['site-tour-on'] = function (el) { var id = el.getAttribute('data-id'), t = A.byId(A.TOURS, id); tdraft(id, function (x) { x.enabled = el.checked; }, t.name + (el.checked ? ' switched on (draft)' : ' paused (draft)')); var c = el.closest('.tourcard'); c.classList.toggle('paused', !el.checked); $('.switch span', c).textContent = el.checked ? 'Showing on the site' : 'Paused: temporarily unavailable'; toast(el.checked ? t.name + ' will show again once published.' : t.name + ' will be marked as paused once published.'); };
  CH['site-featured'] = function (el) { S.setDraft(function (d) { d.featured = el.value; }, 'Featured experience changed (draft)'); refreshPub(); toast(A.byId(A.TOURS, el.value).name + ' is the featured experience in your draft.'); };
  CH['site-tour-photo'] = function (el) { var id = el.getAttribute('data-id'); tdraft(id, function (x) { if (el.value) x.photo = el.value; else delete x.photo; }, 'Photo choice changed (draft)'); var t = A.byId(A.TOURS, id); $('.th', el.closest('.tourcard')).innerHTML = tourThumb(t, S.site('draft').tours[id]); toast('Photo choice saved to the draft. A demonstration of the control.'); };
  CH['site-ann-on'] = function (el) { S.setDraft(function (d) { d.announcement.on = el.checked; }, 'Announcement ' + (el.checked ? 'switched on' : 'switched off') + ' (draft)'); refreshPub(); toast(el.checked ? 'The announcement will show once published.' : 'The announcement will be hidden once published.'); };
  CH['site-tr-on'] = function (el) { S.setDraft(function (d) { d.transport.enabled = el.checked; }, 'Transportation page ' + (el.checked ? 'shown' : 'hidden') + ' (draft)'); refreshPub(); toast(el.checked ? 'Transportation will appear in the menu once published.' : 'Transportation will leave the menu once published.'); };
  CH['site-svc'] = function (el) { var id = el.getAttribute('data-id'); S.setDraft(function (d) { d.transport.services[id] = el.checked; }, A.byId(A.TRANSPORT, id).name + (el.checked ? ' on' : ' off') + ' (draft)'); refreshPub(); toast(A.byId(A.TRANSPORT, id).name + (el.checked ? ' will be listed.' : ' will be hidden.')); };
  var IN = {};
  IN['site-tour-blurb'] = function (el) { tdraft(el.getAttribute('data-id'), function (x) { x.blurb = el.value; }, 'Description edited (draft)'); };
  IN['site-tour-price'] = function (el) { tdraft(el.getAttribute('data-id'), function (x) { x.price = el.value; }, 'Price text edited (draft)'); };
  IN['site-ann-text'] = function (el) { S.setDraft(function (d) { d.announcement.text = el.value; }, 'Announcement text edited (draft)'); refreshPub(); };
  IN['b-name'] = function (el) { ST.b.name = el.value; };
  IN['b-notes'] = function (el) { ST.b.notes = el.value; };
  IN['b-dep'] = function (el) { ST.b.deposit = el.value; };
  IN['b-llabel'] = function (el) { var l = ST.b.lines[+el.getAttribute('data-i')]; if (l) l.label = el.value; };
  IN['b-lamt'] = function (el) { var l = ST.b.lines[+el.getAttribute('data-i')]; if (!l) return; l.amount = el.value; if (l.sample) { l.sample = false; var p = $('.pill.sample', el.closest('tr')); p && p.remove(); } $('#b-total').textContent = S.money(bTotal()); $('#b-hint').textContent = ST.b.enqId ? 'Saving attaches this itinerary' + (bTotal() > 0 ? ' and quote' : '') + ' to ' + ST.b.enqId + '.' : $('#b-hint').textContent; };
  ACT['site-publish'] = function () { S.publish(); render(); toast('Published. The demo website now shows your changes.'); };
  ACT['site-discard'] = function () { ask('Discard the draft?', '<p>Your unpublished changes will be thrown away and the draft will match what guests see now.</p>', 'Discard draft', function () { S.discardDraft(); render(); toast('Draft discarded.'); }, true); };

  /* =====================================================================
     7. GOOGLE VISIBILITY (SEO)
     ===================================================================== */
  function seoVal(p) { var d = S.site('draft').seo[p.key] || {}; return { title: d.title != null && d.title !== '' ? d.title : p.title, desc: d.desc != null && d.desc !== '' ? d.desc : p.desc, edited: !!(d.title || d.desc) }; }
  function seoChecks(p) {
    var v = seoVal(p), others = SEO.filter(function (o) { return o.key !== p.key; }).map(seoVal);
    var tl = v.title.length, dl = v.desc.length;
    return [
      [!!v.title.trim(), 'Has a page title', 'The page title is missing'],
      [!!v.desc.trim(), 'Has a description', 'The description is missing'],
      [tl >= 30 && tl <= 62, 'Title length is comfortable (' + tl + ' characters)', 'Title is ' + (tl < 30 ? 'short' : 'long') + ' at ' + tl + ' characters: aim for about 50 to 60'],
      [dl >= 110 && dl <= 165, 'Description length is comfortable (' + dl + ' characters)', 'Description is ' + (dl < 110 ? 'short' : 'long') + ' at ' + dl + ' characters: aim for about 120 to 160'],
      [!others.some(function (o) { return o.title === v.title; }), 'Title is unique among your pages', 'Another page uses the same title'],
      [!others.some(function (o) { return o.desc === v.desc; }), 'Description is unique among your pages', 'Another page uses the same description']
    ];
  }
  function slug(p) { return p.file === 'index.html' ? '' : p.file.replace('.html', ''); }
  function serp(p) { var v = seoVal(p); return '<div class="serp"><div class="u"><i>' + Art.emblem(16, { color: '#C9A66B', color2: '#EF806C' }) + '</i><span><b>At YOUR Pace Private Tours</b>yourdomain.com' + (slug(p) ? ' › ' + esc(slug(p)) : '') + '</span></div><div class="t">' + esc(v.title.length > 62 ? v.title.slice(0, 60) + ' ...' : v.title) + '</div><div class="d">' + esc(v.desc.length > 160 ? v.desc.slice(0, 157) + ' ...' : v.desc) + '</div></div>'; }
  function seoItemBody(p) {
    var v = seoVal(p), ch = seoChecks(p), tl = v.title.length, dl = v.desc.length;
    return '<div><div class="f"><label for="st-' + p.key + '">Page title</label><input id="st-' + p.key + '" type="text" data-in="seo-title" data-key="' + p.key + '" value="' + esc(v.title) + '"><div class="cnt ' + (tl >= 30 && tl <= 62 ? 'ok' : 'off') + '" data-cnt="t"><span>About 50 to 60 characters reads best</span><b>' + tl + '</b></div></div><div class="f"><label for="sd-' + p.key + '">Description</label><textarea id="sd-' + p.key + '" data-in="seo-desc" data-key="' + p.key + '" style="min-height:110px">' + esc(v.desc) + '</textarea><div class="cnt ' + (dl >= 110 && dl <= 165 ? 'ok' : 'off') + '" data-cnt="d"><span>About 120 to 160 characters reads best</span><b>' + dl + '</b></div></div>' + (v.edited ? '<button type="button" class="tl" data-act="seo-reset" data-key="' + p.key + '" style="margin-top:10px">Restore the built-in wording</button>' : '') + '</div><div><p class="serp-lab">How it could look on Google</p><div data-serp>' + serp(p) + '</div><ul class="checks" data-checks>' + ch.map(function (c) { return '<li' + (c[0] ? '' : ' class="no"') + '>' + esc(c[0] ? c[1] : c[2]) + '</li>'; }).join('') + '</ul></div>';
  }
  function seoScore(p) { var ch = seoChecks(p), bad = ch.filter(function (c) { return !c[0]; }).length; return bad ? '<span class="sc fix">' + bad + ' to review</span>' : '<span class="sc good">Ready</span>'; }
  R.seo = function () {
    var keysAll = Object.keys(IMG), withAlt = keysAll.filter(function (k) { return (IMG[k].alt || '').trim().length > 4; }), noAlt = keysAll.filter(function (k) { return withAlt.indexOf(k) === -1; });
    var h = head('Google visibility', 'Found by the guests <em>looking for you</em>', 'Every page has its own title and description, written for the searches travelers make. Edit them here and see how the result could read.');
    h += pubBar();
    h += '<div class="grid2"><div>';
    if (!SEO.length) h += '<div class="panel"><p class="empty">The page list is produced when the full site is built.</p></div>';
    h += SEO.map(function (p) { var v = seoVal(p); return '<details class="seo-item" data-key="' + p.key + '"' + (ST.seoOpen === p.key ? ' open' : '') + '><summary><span><b>' + esc(v.title) + '</b><small>yourdomain.com' + (slug(p) ? '/' + esc(slug(p)) : '') + '</small></span><span data-score>' + seoScore(p) + '</span></summary><div class="seo-b">' + seoItemBody(p) + '</div></details>'; }).join('');
    h += '<p class="small" style="margin-top:12px">Previews are an approximation of a search result. No rankings, traffic or analytics are shown here because none exist for a private preview, and none are invented.</p></div><div class="stack">';
    h += '<section class="panel"><div class="panel-h"><h2>Readiness</h2></div><ul class="ready">' +
      '<li><div><b>Page indexing</b><span>Preview is intentionally hidden from Google: noindex. Switches on at launch.</span></div><span class="pill quoted">Held for launch</span></li>' +
      '<li><div><b>Sitemap</b><span>A sitemap listing ' + SEO.length + ' pages is prepared: <a href="sitemap-prepared.xml" target="_blank" rel="noopener">sitemap-prepared.xml</a>. It is submitted once the real domain is connected.</span></div><span class="pill approved">Prepared</span></li>' +
      '<li><div><b>Google Search Console</b><span>Ready to connect at launch, so you can see which searches bring guests.</span></div><span class="pill info">At launch</span></li>' +
      '<li><div><b>Google Analytics</b><span>Ready to connect at launch. Nothing is tracked in this preview.</span></div><span class="pill info">At launch</span></li>' +
      '<li><div><b>Business details for Google</b><span>Structured data for a local tour business is built into the pages.</span></div><span class="pill approved">Built in</span></li></ul></section>';
    h += '<section class="panel"><div class="panel-h"><h2>Photo descriptions</h2></div><p style="font:500 34px/1 var(--serif);color:var(--navy)">' + withAlt.length + ' of ' + keysAll.length + '</p><div class="meter"><i style="width:' + (keysAll.length ? Math.round(withAlt.length / keysAll.length * 100) : 0) + '%"></i></div><p class="small">photos in the site library carry a written description (alt text), which helps Google and guests who use screen readers.</p>' + (noAlt.length ? '<p class="warn">Missing a description: ' + noAlt.map(esc).join(', ') + '</p>' : (keysAll.length ? '<p class="okline">Every photo has a description.</p>' : '<p class="small">The photo library loads with the full site build.</p>')) + '</section>';
    h += '<section class="panel"><div class="panel-h"><h2>Local business information</h2></div>' + kv([['Business name', A.BIZ.name], ['Owner', A.BIZ.owner], ['Telephone', A.BIZ.phone], ['Email', A.BIZ.email], ['Location', A.BIZ.city], ['Recognition', A.BIZ.award.name + ', ' + A.BIZ.award.year]]).replace('class="kv"', 'class="kv wide"') + '<p class="small" style="margin-top:12px">These details are used consistently on every page so local searches can match them. A Google Business Profile is set up or claimed with you at launch.</p></section>';
    view.innerHTML = h + '</div></div>';
  };
  function seoSet(el, field) {
    var key = el.getAttribute('data-key'), p = SEO.filter(function (x) { return x.key === key; })[0]; if (!p) return;
    S.setDraft(function (d) { var cur = d.seo[key] || {}; cur[field] = el.value === p[field] ? '' : el.value; if (!cur.title && !cur.desc) delete d.seo[key]; else d.seo[key] = cur; }, 'Google ' + (field === 'title' ? 'title' : 'description') + ' edited for ' + (slug(p) || 'home') + ' (draft)');
    var item = el.closest('.seo-item'), v = seoVal(p), n = el.value.length, ok = field === 'title' ? (n >= 30 && n <= 62) : (n >= 110 && n <= 165), cnt = $('[data-cnt=' + (field === 'title' ? 't' : 'd') + ']', item);
    cnt.className = 'cnt ' + (ok ? 'ok' : 'off'); $('b', cnt).textContent = n;
    $('[data-serp]', item).innerHTML = serp(p);
    $('[data-checks]', item).innerHTML = seoChecks(p).map(function (c) { return '<li' + (c[0] ? '' : ' class="no"') + '>' + esc(c[0] ? c[1] : c[2]) + '</li>'; }).join('');
    $('[data-score]', item).innerHTML = seoScore(p); if (field === 'title') $('summary b', item).textContent = v.title;
    refreshPub();
  }
  IN['seo-title'] = function (el) { seoSet(el, 'title'); };
  IN['seo-desc'] = function (el) { seoSet(el, 'desc'); };
  ACT['seo-reset'] = function (el) { var key = el.getAttribute('data-key'); S.setDraft(function (d) { delete d.seo[key]; }, 'Google wording restored (draft)'); ST.seoOpen = key; keepScroll(render); toast('Built-in wording restored in your draft.'); };

  /* =====================================================================
     shell: routing, counts, events
     ===================================================================== */
  function go(hash, silent) { if (silent) { history.replaceState(null, '', '#' + hash); return; } if (location.hash === '#' + hash) render(); else location.hash = hash; }
  function parse() {
    var h = (location.hash || '#overview').slice(1).split('/'), r = ROUTES.indexOf(h[0]) > -1 ? h[0] : 'overview';
    if (r === 'enquiries') { if (h[1]) ST.enqId = h[1]; }
    if (r === 'builder') { if (h[1] && S.enquiry(h[1]) && (!ST.b || ST.b.enqId !== h[1])) { bLoad(h[1]); ST.builderId = h[1]; } }
    return r;
  }
  function counts() {
    var s = S.get(), c = { enquiries: s.enquiries.filter(function (e) { return e.status === 'new'; }).length, transport: s.transport.filter(function (r) { return r.status === 'new'; }).length, website: S.isDirty() ? 1 : 0 };
    $$('[data-count]').forEach(function (n) { var v = c[n.getAttribute('data-count')] || 0; n.hidden = !v; n.textContent = n.getAttribute('data-count') === 'website' ? '•' : v; });
    var rd = $('#rail-date'); if (rd) rd.textContent = S.fmtDate(S.today()) + ', ' + S.fmtTime(S.now().slice(11, 16));
  }
  function render() {
    var r = parse(), changed = r !== ST.route; ST.route = r;
    $$('[data-nav]').forEach(function (n) { var on = n.getAttribute('data-nav') === r; n.classList.toggle('on', on); if (on) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); });
    R[r](); counts();
    document.title = ({ overview: 'Overview', enquiries: 'Tour enquiries', builder: 'Itinerary builder', calendar: 'Booking calendar', transport: 'Transportation', website: 'Website', seo: 'Google visibility' })[r] + ' | Concierge Desk | At YOUR Pace (demo)';
    if (changed) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', function () { closeSheet(); render(); });

  var sheet = $('#more');
  function closeSheet() { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); var b = $('.tabs [data-act=more]'); b && b.setAttribute('aria-expanded', 'false'); }
  ACT.more = function (el) { var open = !sheet.classList.contains('open'); sheet.classList.toggle('open', open); sheet.setAttribute('aria-hidden', String(!open)); el.setAttribute('aria-expanded', String(open)); };
  ACT['more-close'] = closeSheet;
  ACT.reset = function () { closeSheet(); ask('Reset the demo data?', '<p>This puts the sample enquiries, bookings, transportation requests and website settings back to how they started. Anything you tried in this browser is cleared.</p>', 'Reset demo data', function () { S.reset(); ST.b = null; ST.builderId = ''; ST.enqId = null; ST.enqFilter = 'all'; ST.quoteOpen = false; ST.cal = { view: 'month', cursor: S.today().slice(0, 7), day: S.today() }; go('overview'); render(); toast('Demo data reset. Fresh sample loaded.'); }, true); };
  ACT['modal-no'] = closeModal;
  ACT['modal-yes'] = function () { var fn = modalOk; closeModal(); fn && fn(); };

  document.addEventListener('click', function (ev) {
    if (ev.target === sheet) return closeSheet();
    if (ev.target === modal) return closeModal();
    var el = ev.target.closest('[data-act]'); if (!el) return;
    var fn = ACT[el.getAttribute('data-act')]; if (!fn) return;
    if (el.tagName === 'BUTTON') ev.preventDefault();
    fn(el, ev);
  });
  document.addEventListener('change', function (ev) { var el = ev.target.closest('[data-ch]'); if (el && CH[el.getAttribute('data-ch')]) CH[el.getAttribute('data-ch')](el); });
  document.addEventListener('input', function (ev) { var el = ev.target.closest('[data-in]'); if (el && IN[el.getAttribute('data-in')]) { IN[el.getAttribute('data-in')](el); counts(); } });
  document.addEventListener('submit', function (ev) {
    var f = ev.target.closest('[data-form]'); if (!f) return; ev.preventDefault();
    ({ quote: submitQuote, note: submitNote, resv: submitResv })[f.getAttribute('data-form')]();
  });
  document.addEventListener('toggle', function (ev) { var d = ev.target; if (d.classList && d.classList.contains('seo-item') && d.open) { ST.seoOpen = d.getAttribute('data-key'); } }, true);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { closeModal(); closeSheet(); } });

  /* live updates when the website planner (another tab) submits an enquiry or anything else changes */
  var known = S.get().enquiries.length, knownTop = (S.get().enquiries[0] || {}).id;
  S.on(function (s) {
    counts();
    var top = (s.enquiries[0] || {}).id;
    if (s.enquiries.length > known && top !== knownTop) {
      var e = s.enquiries[0]; ST.flash = e.id;
      toast('New enquiry from the website: ' + e.guest.name + '.');
      if (ST.route === 'overview' || (ST.route === 'enquiries' && !ST.quoteOpen && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)))) render();
    }
    known = s.enquiries.length; knownTop = top;
  });
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (ST.route === 'enquiries' && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) render(); }, 200); });
  setInterval(counts, 30000);
  render();
})();
