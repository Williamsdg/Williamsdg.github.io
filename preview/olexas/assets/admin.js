/* Olexa's concept: staff dashboard (demonstration).
   One page, fifteen sections, section + open record kept in the URL hash (admin.html#inquiries/CK-1048).
   Website editors write to state.draft; Publish copies draft -> live. Operational data saves straight away.
   Everything stays in this browser's localStorage through window.OX (assets/store.js). */
(function () {
  'use strict';
  var OX = window.OX;
  function byId(id) { return document.getElementById(id); }
  var main = byId('ad-main');
  if (!OX) { main.innerHTML = '<p class="ad-loading">The demonstration data did not load (assets/store.js). Reload the page to try again.</p>'; return; }

  var E = OX.esc;
  var app = byId('ad-app'), side = byId('ad-side'), topBar = byId('ad-top'), drawerRoot = byId('ad-drawer-root'), dialogRoot = byId('ad-dialog-root'),
    toasts = byId('ad-toasts'), navScrim = byId('ad-navscrim'), pubBtn = byId('ad-pub-btn'), menuBtn = byId('ad-menu-btn');

  /* ================= small helpers ================= */
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var ACTIVE = ['Confirmed', 'In production', 'Ready'];
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad2(n) { return ('0' + n).slice(-2); }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function tIso() { return OX.iso(today()); }
  function dIso(n) { return OX.iso(OX.addDays(today(), n)); }
  function mondayOf(d) { return OX.addDays(d, -((d.getDay() + 6) % 7)); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function tmin(s) { var m = /(\d{1,2})(?::(\d{2}))?\s*([ap])/i.exec(s || ''); if (!m) return 9999; var h = +m[1] % 12; if (/p/i.test(m[3])) h += 12; return h * 60 + (+m[2] || 0); }
  function clock(d) { var h = d.getHours(); return ((h % 12) || 12) + ':' + pad2(d.getMinutes()) + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function stamp(ts) {
    if (!ts) return ''; var d = new Date(ts); if (isNaN(d)) return '';
    var day = OX.iso(d), lbl = day === tIso() ? 'Today' : day === dIso(-1) ? 'Yesterday' : MON[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
    return lbl + ', ' + clock(d);
  }
  function dayWord(isoDate) { var n = OX.daysUntil(isoDate); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : ''; }
  function away(isoDate) { var n = OX.daysUntil(isoDate); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 1 ? 'in ' + n + ' days' : n === -1 ? 'yesterday' : Math.abs(n) + ' days ago'; }
  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, p, v) { var ks = p.split('.'), last = ks.pop(), t = ks.reduce(function (a, k) { return a[k]; }, o); t[last] = v; }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function chip(status) { return '<span class="ad-chip ad-chip--' + slug(status) + '">' + E(status) + '</span>'; }
  function cssEsc(s) { return window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&'); }
  function byKey(k) { return k ? document.querySelector('[data-k="' + cssEsc(k) + '"]') : null; }
  function focusKey() { var a = document.activeElement; return (a && a.getAttribute && a.getAttribute('data-k')) || null; }

  var ICONS = {
    menu: 'M4 7h16M4 12h16M4 17h16', close: 'M6 6l12 12M18 6L6 18', left: 'M14 6l-6 6 6 6', right: 'M10 6l6 6-6 6', up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6',
    plus: 'M12 5v14M5 12h14', trash: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10 11v5M14 11v5', star: 'M12 4l2.4 5 5.6.7-4.1 3.8 1 5.5-4.9-2.7L7.1 19l1-5.5L4 9.7 9.6 9z',
    ext: 'M14 5h5v5M19 5l-8 8M11 7H6v11h11v-5', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4 4', check: 'M5 12.5l4.5 4.5L19 7.5',
    front: 'M6 5h12M12 19V9M8 13l4-4 4 4', edit: 'M5 19h4L19 9l-4-4L5 15v4zM14 6l4 4', reset: 'M5 12a7 7 0 107-7H8M8 5l3-3M8 5l3 3',
    warn: 'M12 5l8 14H4zM12 10v4M12 16.5h.01', info: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 11v5M12 8h.01'
  };
  function icon(n, sm) { return '<svg class="ad-ic' + (sm ? ' ad-ic--sm' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONS[n] + '"/></svg>'; }

  /* ================= ui state (not stored) ================= */
  var ui = {
    section: 'overview', drawerId: null, drawerShown: null, opener: null, navOpen: false,
    inq: { q: '', rush: false, wedding: false, site: false, view: 'board' },
    cal: { mode: 'month', ym: null, wk: null },
    pick: 'today',
    leads: { catering: { q: '', status: '' }, event: { q: '', status: '' } },
    cust: { q: '' }, menuSec: '', gal: 'wedding', galShow: 'all', quoteTag: '', outbox: ''
  };
  var uid = 0;
  function nid() { return 'ad-f' + (++uid); }

  /* ================= store access ================= */
  var soft = false;
  /* soft = the edit came from a text field: save it and refresh the chrome, but leave the form in place so typing and tabbing are never interrupted */
  function commit(fn, isSoft) {
    soft = !!isSoft; var ok;
    try { ok = OX.update(fn); } finally { soft = false; }
    if (ok === false) toast('This browser\u2019s storage is full, so the last change is held in memory only until the page is reloaded.');
    return ok;
  }
  function logTo(s, text) { s.activity.unshift({ at: new Date().toISOString(), text: text }); if (s.activity.length > 60) s.activity.length = 60; }
  function mailTo(s, to, subject, kind) { s.outbox.unshift({ at: new Date().toISOString(), to: to, subject: subject, kind: kind }); if (s.outbox.length > 80) s.outbox.length = 80; }
  function cakes(st) { return st.inquiries.filter(function (q) { return q.kind === 'cake' || q.kind === 'wedding'; }); }
  function findInq(st, id) { return st.inquiries.filter(function (q) { return q.id === id; })[0] || null; }
  function findConsult(st, id) { return st.consults.filter(function (c) { return c.id === id; })[0] || null; }
  function byTime(a, b) { return tmin(a.pickupTime) - tmin(b.pickupTime) || (a.id < b.id ? -1 : 1); }
  function lastAt(q) { var h = q.history || [], n = q.notes || [], a = q.createdAt || ''; h.concat(n).forEach(function (x) { if (x.at && x.at > a) a = x.at; }); return a; }
  function flavorOf(st, name) {
    if (!name) return null; var n = String(name).toLowerCase();
    var list = st.live.flavors;
    return list.filter(function (f) { return f.name.toLowerCase() === n || f.id === n; })[0] || list.filter(function (f) { return n.indexOf(f.name.toLowerCase()) >= 0; })[0] || null;
  }
  function isRush(q) {
    if (q.rush) return true;
    if ((q.kind !== 'cake' && q.kind !== 'wedding') || !q.eventDate || !q.createdAt) return false;
    var c = new Date(q.createdAt); if (isNaN(c)) return false;
    return OX.notice(q.eventDate, OX.live().pricing, c).rush;
  }
  function isSpecial(st, q) { var f = flavorOf(st, q.flavor); return !!(f && f.type === 'special'); }
  function badges(q) {
    var h = '';
    if (isRush(q)) h += '<span class="ad-tag ad-tag--rush">Rush</span>';
    if (q.kind === 'wedding') h += '<span class="ad-tag ad-tag--wedding">Wedding</span>';
    if (q.fromSite) h += '<span class="ad-tag ad-tag--site">From the website</span>';
    return h;
  }
  function custName(q) { return (q.customer && q.customer.name) || q.couple || 'No name given'; }
  function itemLine(q) { return [q.size || (q.servings ? q.servings + ' servings' : ''), q.flavor].filter(Boolean).join(', '); }
  function paidTag(q, st) {
    if (q.paid) return '<span class="ad-tag ad-tag--paid">Paid</span>';
    var due = typeof q.quote === 'number' && q.quote >= st.live.pricing.prepayOver;
    return '<span class="ad-tag ad-tag--unpaid">Unpaid' + (due ? ', pre-pay needed' : '') + '</span>';
  }
  function custKey(name, email) { return String(email || name || 'unknown').toLowerCase().trim(); }
  function customers(st) {
    var map = {}, list = [];
    function get(name, email, phone) {
      var key = custKey(name, email);
      if (!map[key]) { map[key] = { key: key, name: name || '', email: email || '', phone: phone || '', inquiries: [], consults: [], last: '', quoted: 0 }; list.push(map[key]); }
      var c = map[key]; if (!c.phone && phone) c.phone = phone; if (!c.name && name) c.name = name; return c;
    }
    st.inquiries.forEach(function (q) {
      var cu = q.customer || {}, c = get(cu.name, cu.email, cu.phone); c.inquiries.push(q);
      var a = lastAt(q); if (a > c.last) c.last = a; if (typeof q.quote === 'number') c.quoted += q.quote;
    });
    st.consults.forEach(function (x) { var c = get(x.couple, x.email, x.phone); c.consults.push(x); if (x.createdAt && x.createdAt > c.last) c.last = x.createdAt; });
    list.sort(function (a, b) { return a.last === b.last ? (a.name < b.name ? -1 : 1) : (a.last > b.last ? -1 : 1); });
    return list;
  }
  function photoSrc(p) { return typeof p === 'string' ? p : (p && (p.src || p.data || p.url)) || ''; }
  function inqHref(id) { return '#' + ui.section + '/' + encodeURIComponent(id); }

  /* ================= form field builders ================= */
  function txt(label, path, o) {
    o = o || {}; var id = nid(), v = getPath(OX.load(), path), attrs = ' id="' + id + '" data-bind="' + path + '" data-k="b:' + path + '"' + (o.req ? ' data-req="1"' : '') + (o.email ? ' data-email="1"' : '') + (o.toast ? ' data-toast="' + E(o.toast) + '"' : '');
    var inp = o.area ? '<textarea class="ad-textarea" rows="' + (o.rows || 2) + '"' + attrs + '>' + E(v) + '</textarea>'
      : '<input class="ad-input" type="' + (o.type || 'text') + '"' + attrs + ' value="' + E(v) + '"' + (o.ph ? ' placeholder="' + E(o.ph) + '"' : '') + ' autocomplete="off">';
    return '<div class="ad-field' + (o.cls ? ' ' + o.cls : '') + '"><label class="' + (o.sr ? 'ad-sr' : 'ad-label') + '" for="' + id + '">' + E(label) + '</label>' + inp + (o.hint ? '<span class="ad-hint">' + E(o.hint) + '</span>' : '') + '</div>';
  }
  function num(label, path, o) {
    o = o || {}; var id = nid(), v = getPath(OX.load(), path);
    var inp = '<input class="ad-input ad-num" type="number" inputmode="decimal" min="0" step="' + (o.int ? '1' : '0.01') + '" id="' + id + '" data-bind="' + path + '" data-k="b:' + path + '" data-num="1"' + (o.int ? ' data-int="1"' : '') + ' value="' + E(v) + '">';
    if (o.money) inp = '<span class="ad-money"><span aria-hidden="true">$</span>' + inp + '</span>';
    return '<div class="ad-field"><label class="' + (o.sr ? 'ad-sr' : 'ad-label') + '" for="' + id + '">' + E(label) + '</label>' + inp + (o.hint ? '<span class="ad-hint">' + E(o.hint) + '</span>' : '') + '</div>';
  }
  /* switch: o.label (visible) or o.sr (hidden) + the state written out in words */
  function sw(path, o) {
    var v = !!getPath(OX.load(), path), state = v ? (o.on || 'On') : (o.off || 'Off');
    return '<label class="ad-sw"><input type="checkbox" data-bind="' + path + '" data-k="b:' + path + '"' + (v ? ' checked' : '') + (o.toast ? ' data-toast="' + E(o.toast) + '"' : '') + '>' +
      '<span class="ad-sw-track" aria-hidden="true"></span><span class="ad-sw-text">' + (o.label ? E(o.label) + '<small>' + E(state) + '</small>' : '<span class="ad-sr">' + E(o.sr || '') + ': </span>' + E(state)) + '</span></label>';
  }
  function seg(label, opts, cur, attrs) {
    return '<div class="ad-seg" role="group" aria-label="' + E(label) + '">' + opts.map(function (o) {
      return '<button type="button" class="ad-btn ad-btn--sm" aria-pressed="' + (String(cur) === String(o[0])) + '" ' + attrs(o[0]) + '>' + E(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  function uiSeg(label, path, opts) { return seg(label, opts, getPath(ui, path), function (v) { return 'data-act="ui" data-p="' + path + '" data-v="' + E(v) + '" data-k="ui:' + path + ':' + E(v) + '"'; }); }
  function uiToggle(label, path) { var on = !!getPath(ui, path); return '<button type="button" class="ad-btn ad-btn--sm" aria-pressed="' + on + '" data-act="ui" data-p="' + path + '" data-v="toggle" data-k="ui:' + path + '">' + E(label) + '</button>'; }
  function searchBox(label, path) {
    var id = nid();
    return '<div class="ad-search"><label class="ad-sr" for="' + id + '">' + E(label) + '</label>' + icon('search') + '<input class="ad-input" type="search" id="' + id + '" data-in="' + path + '" data-k="in:' + path + '" value="' + E(getPath(ui, path)) + '" placeholder="' + E(label) + '" autocomplete="off"></div>';
  }
  function hit(q, hay) { q = q.trim().toLowerCase(); return !q || hay.filter(Boolean).join(' ').toLowerCase().indexOf(q) >= 0; }
  function editedTag(a, b) { return a === undefined ? '<span class="ad-tag ad-tag--edited">New, not published</span>' : same(a, b) ? '' : '<span class="ad-tag ad-tag--edited">Edited, not published</span>'; }

  /* ================= sections ================= */
  var NAV = [
    { g: 'Today', items: ['overview'] },
    { g: 'Cakes', items: ['inquiries', 'calendar', 'pickups', 'consults'] },
    { g: 'Catering and events', items: ['catering', 'events'] },
    { g: 'People', items: ['customers', 'photos'] },
    { g: 'Website', items: ['flavors', 'pricing', 'menu', 'content', 'gallery'] },
    { g: 'Settings', items: ['notify'] }
  ];
  var SEC = {};
  function groupOf(key) { return NAV.filter(function (g) { return g.items.indexOf(key) >= 0; })[0].g; }

  /* ---------- 1. overview ---------- */
  SEC.overview = { nav: 'Overview', title: function () { return OX.fmtDate(tIso()); }, eyebrow: 'Today at Olexa\u2019s',
    sub: 'What needs a hand today: pickups, new inquiries, consultations and anything waiting to be published.',
    render: function (st) {
      var t = today(), tI = OX.iso(t), p = st.live.pricing;
      var todays = cakes(st).filter(function (q) { return q.eventDate === tI && ACTIVE.concat('Completed').indexOf(q.status) >= 0; }).sort(byTime);
      var toHand = todays.filter(function (q) { return q.status !== 'Completed'; }).length;
      var open = st.inquiries.filter(function (q) { return q.status === 'New'; }).sort(function (a, b) { return (isRush(b) - isRush(a)) || (a.createdAt < b.createdAt ? -1 : 1); });
      var rushN = open.filter(isRush).length;
      var cons = st.consults.filter(function (c) { return c.date >= tI && (c.status === 'Requested' || c.status === 'Confirmed'); }).sort(consultSort).slice(0, 5);
      var mon = mondayOf(t), wk = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return OX.iso(OX.addDays(mon, i)); });
      var prod = cakes(st).filter(function (q) { return ACTIVE.indexOf(q.status) >= 0 && wk.indexOf(q.eventDate) >= 0; });
      var pend = OX.pending();
      var h = '<div class="ad-ledger">' +
        '<a href="#pickups" data-k="led-pickups"><span class="ad-ledger-n ad-num">' + todays.length + '</span><span class="ad-ledger-l">' + (todays.length === 1 ? 'Pickup or delivery today' : 'Pickups and deliveries today') + '</span><span class="ad-ledger-s">' + (t.getDay() === 0 ? 'The caf\u00e9 is closed on Sundays' : toHand + ' still to hand over') + '</span></a>' +
        '<a href="#inquiries" data-k="led-inq"><span class="ad-ledger-n ad-num">' + open.length + '</span><span class="ad-ledger-l">' + (open.length === 1 ? 'Inquiry waiting for a reply' : 'Inquiries waiting for a reply') + '</span><span class="ad-ledger-s">' + (rushN ? plural(rushN, 'rush order') + ' first' : 'No rush orders') + '</span></a>' +
        '<a href="#calendar" data-k="led-cal"><span class="ad-ledger-n ad-num">' + prod.length + '</span><span class="ad-ledger-l">' + (prod.length === 1 ? 'Cake on this week\u2019s production list' : 'Cakes on this week\u2019s production list') + '</span><span class="ad-ledger-s">Confirmed, in production or ready</span></a>' +
        '<a href="#content" data-k="led-pub" data-act="publish-open"><span class="ad-ledger-n ad-num">' + pend.length + '</span><span class="ad-ledger-l">' + (pend.length === 1 ? 'Website section with unpublished changes' : 'Website sections with unpublished changes') + '</span><span class="ad-ledger-s">' + (pend.length ? 'Review and publish' : 'The website matches your drafts') + '</span></a></div>';

      var pick = todays.length ? '<ul class="ad-list">' + todays.map(function (q) {
        return '<li><span class="ad-list-time">' + E(q.pickupTime || 'No time') + '</span><span class="ad-list-main"><a href="' + inqHref(q.id) + '" data-k="ov-p-' + q.id + '">' + E(custName(q)) + '</a><span class="ad-list-meta"><span class="ad-id">' + E(q.id) + '</span> \u00b7 ' + E(q.fulfil || 'Pickup') + ' \u00b7 ' + E(itemLine(q)) + '</span></span>' + chip(q.status) + paidTag(q, st) + '</li>';
      }).join('') + '</ul>' : '<p class="ad-empty">' + (t.getDay() === 0 ? 'The caf\u00e9 is closed on Sundays. Nothing is scheduled.' : 'No pickups or deliveries are scheduled for today.') + '</p>';

      var reply = open.length ? '<ul class="ad-list">' + open.map(function (q) {
        var sec = q.kind === 'catering' ? 'catering' : q.kind === 'event' ? 'events' : 'inquiries', what = q.kind === 'catering' || q.kind === 'event' ? (q.eventType || 'Inquiry') + ', ' + (q.guests || '?') + ' guests' : (q.occasion || 'Cake') + ', ' + (q.servings || '?') + ' servings';
        return '<li><span class="ad-list-main"><a href="' + inqHref(q.id) + '" data-k="ov-r-' + q.id + '">' + E(custName(q)) + '</a><span class="ad-list-meta"><span class="ad-id">' + E(q.id) + '</span> \u00b7 ' + E(what) + (q.eventDate ? ' \u00b7 for ' + E(OX.fmtDate(q.eventDate, true)) : '') + ' \u00b7 received ' + E(stamp(q.createdAt)) + '</span></span><span class="ad-tags">' + badges(q) + '<span class="ad-tag">' + E(SEC[sec].nav) + '</span></span></li>';
      }).join('') + '</ul>' : '<p class="ad-empty">Every inquiry has been answered.</p>';

      var con = cons.length ? '<ul class="ad-list">' + cons.map(function (c) {
        return '<li><span class="ad-list-time">' + E(c.time) + '</span><span class="ad-list-main"><a href="' + inqHref(c.id) + '" data-k="ov-c-' + c.id + '">' + E(c.couple) + '</a><span class="ad-list-meta">' + E(OX.fmtDate(c.date, true)) + (c.weddingDate ? ' \u00b7 wedding ' + E(OX.fmtDate(c.weddingDate, true)) : '') + (c.guests ? ' \u00b7 ' + E(c.guests) + ' guests' : '') + '</span></span>' + chip(c.status) + '</li>';
      }).join('') + '</ul>' : '<p class="ad-empty">No upcoming consultations are booked.</p>';

      var week = '<div class="ad-week" role="list">' + wk.map(function (d) {
        var dt = OX.parse(d), n = prod.filter(function (q) { return q.eventDate === d; }).length, closed = dt.getDay() === 0;
        return '<div role="listitem" class="' + (d === tI ? 'ad-week-today' : '') + (closed ? ' ad-week-closed' : '') + '"><span class="ad-week-d">' + DOW[dt.getDay()].slice(0, 3) + ' ' + dt.getDate() + '</span><span class="ad-week-n ad-num">' + (closed && !n ? 'Closed' : n) + '</span><span class="ad-sr">' + (closed && !n ? '' : (n === 1 ? ' cake' : ' cakes')) + (d === tI ? ', today' : '') + '</span></div>';
      }).join('') + '</div>';

      var pub = pend.length ? '<div class="ad-panel-body"><ul class="ad-publist">' + pend.map(function (x) { return '<li>' + E(x.label) + '</li>'; }).join('') + '</ul><button type="button" class="ad-btn ad-btn--primary" data-act="publish-open" data-k="ov-publish">Review and publish</button></div>'
        : '<p class="ad-empty">The website matches your drafts.' + (st.publishedAt ? ' Last published ' + E(stamp(st.publishedAt)) + '.' : '') + '</p>';

      var act = st.activity.length ? '<ul class="ad-activity">' + st.activity.slice(0, 10).map(function (a) { return '<li><time>' + E(stamp(a.at)) + '</time><span>' + E(a.text) + '</span></li>'; }).join('') + '</ul>' : '<p class="ad-empty">No activity yet.</p>';

      function panel(title, link, body, note) { return '<section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">' + title + '</h2>' + (link || '') + '</div>' + body + (note ? '<p class="ad-panel-note">' + note + '</p>' : '') + '</section>'; }
      return h + '<div class="ad-cols"><div class="ad-stack">' +
        panel('Today\u2019s pickups and deliveries', '<a href="#pickups" class="ad-small">Pickup schedule</a>', pick) +
        panel('Needs a reply', '<a href="#inquiries" class="ad-small">Cake inquiries</a>', reply, 'Rush orders are listed first. Same-day and next-day orders carry a ' + E(OX.money(p.rushFee)) + ' fee.') +
        panel('Recent activity', '', act) +
        '</div><div class="ad-stack">' +
        panel('This week\u2019s production', '<a href="#calendar" class="ad-small">Production calendar</a>', week, plural(prod.length, 'cake') + ' confirmed, in production or ready, Monday to Saturday.') +
        panel('Next wedding consultations', '<a href="#consults" class="ad-small">All consultations</a>', con) +
        panel('Unpublished website changes', '', pub) +
        '</div></div>';
    } };

  /* ---------- 2. cake inquiries ---------- */
  function inqMatch(st) {
    var f = ui.inq;
    return function (q) {
      if (f.rush && !isRush(q)) return false; if (f.wedding && q.kind !== 'wedding') return false; if (f.site && !q.fromSite) return false;
      var cu = q.customer || {};
      return hit(f.q, [q.id, cu.name, cu.email, cu.phone, q.occasion, q.flavor, q.message, q.size, q.status]);
    };
  }
  SEC.inquiries = { nav: 'Cake inquiries', title: 'Cake inquiries', sub: 'Every cake and wedding cake request, from first inquiry to pickup. An inquiry is never an order until it is confirmed here.',
    render: function (st) {
      var all = cakes(st), list = all.filter(inqMatch(st));
      var h = '<div class="ad-toolbar">' + searchBox('Search name, order number or flavor', 'inq.q') +
        '<div class="ad-row" role="group" aria-label="Filters">' + uiToggle('Rush', 'inq.rush') + uiToggle('Wedding', 'inq.wedding') + uiToggle('From the website', 'inq.site') + '</div>' +
        '<span class="ad-spacer"></span>' + uiSeg('View', 'inq.view', [['board', 'Board'], ['list', 'List']]) + '</div>' +
        '<p class="ad-muted ad-small" style="margin:-6px 0 14px">Showing ' + list.length + ' of ' + plural(all.length, 'inquiry', 'inquiries') + '.</p>';
      if (ui.inq.view === 'board') {
        h += '<div class="ad-board" data-sc="board" tabindex="0" role="region" aria-label="Inquiry board, scrolls sideways">' + OX.cakeStatuses.map(function (s) {
          var col = list.filter(function (q) { return q.status === s; }).sort(function (a, b) { return (isRush(b) - isRush(a)) || ((a.eventDate || '') < (b.eventDate || '') ? -1 : 1); });
          return '<section class="ad-col ad-col--' + slug(s) + '" aria-label="' + E(s) + ', ' + col.length + '"><div class="ad-col-head">' + chip(s) + '<span class="ad-col-n">' + col.length + '</span></div>' +
            (col.length ? col.map(function (q) { return inqCard(q, st); }).join('') : '<p class="ad-col-empty">None</p>') + '</section>';
        }).join('') + '</div>';
      } else {
        var rows = list.slice().sort(function (a, b) { return OX.cakeStatuses.indexOf(a.status) - OX.cakeStatuses.indexOf(b.status) || ((a.eventDate || '') < (b.eventDate || '') ? -1 : 1); });
        h += '<div class="ad-panel">' + (rows.length ? '<table class="ad-table ad-table--stack"><thead><tr><th>Order</th><th>Customer</th><th>Occasion</th><th>Event date</th><th>Cake</th><th>Status</th><th class="ad-r">Quote</th></tr></thead><tbody>' + rows.map(function (q) {
          return '<tr><td data-l="Order"><span><a href="' + inqHref(q.id) + '" data-k="row-' + q.id + '">' + E(q.id) + '</a></span></td><td data-l="Customer"><span>' + E(custName(q)) + ' <span class="ad-tags" style="display:inline-flex;vertical-align:middle">' + badges(q) + '</span></span></td><td data-l="Occasion">' + E(q.occasion || '') + '</td><td data-l="Event date">' + E(OX.fmtDate(q.eventDate, true)) + '</td><td data-l="Cake">' + E(itemLine(q)) + '</td><td data-l="Status"><span>' + chip(q.status) + '</span></td><td data-l="Quote" class="ad-r ad-num">' + (typeof q.quote === 'number' ? E(OX.money(q.quote)) + (q.paid ? ' paid' : '') : 'Not quoted') + '</td></tr>';
        }).join('') + '</tbody></table>' : '<p class="ad-empty">No inquiries match these filters.</p>') + '</div>';
      }
      return h;
    } };
  function inqCard(q, st) {
    var b = badges(q);
    return '<a class="ad-card' + (isRush(q) ? ' ad-card--rush' : '') + '" href="' + inqHref(q.id) + '" data-k="card-' + q.id + '"><span class="ad-card-top"><span class="ad-id">' + E(q.id) + '</span>' + b + '</span>' +
      '<span class="ad-card-name">' + E(custName(q)) + '</span><span class="ad-card-meta">' + E(q.occasion || 'Cake') + (q.eventDate ? ' \u00b7 ' + E(OX.fmtDate(q.eventDate, true)) : '') + '</span>' +
      '<span class="ad-card-meta">' + E([q.servings ? q.servings + ' servings' : '', q.flavor].filter(Boolean).join(' \u00b7 ')) + '</span>' +
      (typeof q.quote === 'number' ? '<span class="ad-card-meta">Quoted ' + E(OX.money(q.quote)) + (q.paid ? ', paid' : ', unpaid') + '</span>' : '') + '</a>';
  }

  /* ---------- 3. production calendar ---------- */
  function calMap(st) {
    var m = {}; cakes(st).forEach(function (q) { if (ACTIVE.indexOf(q.status) >= 0 && q.eventDate) (m[q.eventDate] = m[q.eventDate] || []).push(q); });
    Object.keys(m).forEach(function (k) { m[k].sort(byTime); }); return m;
  }
  function calItem(q, st, full) {
    var sp = isSpecial(st, q);
    if (!full) return '<a class="ad-cal-item ad-cal-item--' + slug(q.status) + '" href="' + inqHref(q.id) + '" data-k="cal-' + q.id + '"><b>' + E(q.pickupTime || 'No time') + '</b> ' + E(itemLine(q)) + '<span class="ad-cal-st">' + E(q.status) + '</span><span class="ad-sr">, ' + E(custName(q)) + '</span></a>';
    return '<a class="ad-card" href="' + inqHref(q.id) + '" data-k="cal-' + q.id + '"><span class="ad-card-top"><span class="ad-id">' + E(q.id) + '</span>' + chip(q.status) + '</span><span class="ad-card-name">' + E(q.pickupTime || 'No time') + ' \u00b7 ' + E(q.fulfil || 'Pickup') + '</span>' +
      '<span class="ad-card-meta">' + E(itemLine(q)) + '</span><span class="ad-card-meta">' + E(q.finish || '') + '</span><span class="ad-card-meta">' + E(custName(q)) + '</span>' + (sp ? '<span class="ad-tags"><span class="ad-tag ad-tag--special">Special-order flavor</span></span>' : '') + '</a>';
  }
  SEC.calendar = { nav: 'Production calendar', title: 'Production calendar', sub: 'Confirmed work by event date: cakes that are confirmed, in production or ready. The caf\u00e9 is open Monday to Saturday.',
    render: function (st) {
      var c = ui.cal, t = today(), tI = OX.iso(t), map = calMap(st), title, body;
      if (c.mode === 'month') {
        var ym = c.ym || (t.getFullYear() + '-' + pad2(t.getMonth() + 1)), y = +ym.slice(0, 4), m = +ym.slice(5) - 1, last = new Date(y, m + 1, 0), d = mondayOf(new Date(y, m, 1)), cells = '', agenda = '';
        title = MON[m] + ' ' + y;
        for (;;) {
          var di = OX.iso(d), items = map[di] || [], out = d.getMonth() !== m, closed = d.getDay() === 0, special = items.some(function (q) { return isSpecial(st, q); });
          cells += '<div class="ad-cal-cell' + (out ? ' ad-cal-cell--out' : '') + (closed ? ' ad-cal-cell--closed' : '') + (di === tI ? ' ad-cal-cell--today' : '') + '"><div class="ad-cal-top"><span class="ad-cal-date" aria-hidden="true">' + d.getDate() + '</span><span class="ad-sr">' + E(OX.fmtDate(di)) + (items.length ? ', ' + plural(items.length, 'cake') : '') + '</span>' +
            (di === tI ? '<span class="ad-cal-today">Today</span>' : '') + (closed ? '<span class="ad-cal-closed">Closed</span>' : '') + (items.length ? '<span class="ad-cal-n" aria-hidden="true">' + items.length + '</span>' : '') + '</div>' +
            (special ? '<span class="ad-cal-flag">Special order</span>' : '') + items.map(function (q) { return calItem(q, st); }).join('') + '</div>';
          if (!out && items.length) agenda += '<div class="ad-day"><div class="ad-day-head"><h3 class="ad-h2">' + E(OX.fmtDate(di, true)) + '</h3></div><div class="ad-wk-items" style="padding:0">' + items.map(function (q) { return calItem(q, st, true).replace('data-k="cal-', 'data-k="ag-'); }).join('') + '</div></div>';
          d = OX.addDays(d, 1); if (d > last && d.getDay() === 1) break;
        }
        body = '<div class="ad-cal">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (x) { return '<div class="ad-cal-dow" aria-hidden="true">' + x + '</div>'; }).join('') + cells + '</div>' +
          '<div class="ad-agenda"><h2 class="ad-h3" style="margin-bottom:12px">This month, day by day</h2>' + (agenda || '<p class="ad-muted">No confirmed cakes this month.</p>') + '</div>';
      } else {
        var w0 = OX.parse(c.wk || OX.iso(mondayOf(t))), w6 = OX.addDays(w0, 6);
        title = MON[w0.getMonth()].slice(0, 3) + ' ' + w0.getDate() + ' to ' + MON[w6.getMonth()].slice(0, 3) + ' ' + w6.getDate() + ', ' + w6.getFullYear();
        body = '<div class="ad-wk">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) {
          var dd = OX.addDays(w0, i), dI = OX.iso(dd), its = map[dI] || [], cl = dd.getDay() === 0;
          return '<section class="ad-wk-day' + (dI === tI ? ' ad-wk-day--today' : '') + (cl ? ' ad-wk-day--closed' : '') + '"><div class="ad-wk-head"><strong>' + DOW[dd.getDay()].slice(0, 3) + ' ' + dd.getDate() + '</strong><span class="ad-small ad-muted">' + (dI === tI ? 'Today' : cl ? 'Closed' : plural(its.length, 'cake')) + '</span></div>' +
            (its.length ? '<div class="ad-wk-items">' + its.map(function (q) { return calItem(q, st, true); }).join('') + '</div>' : '<p class="ad-wk-none">' + (cl ? 'Closed on Sundays' : 'Nothing confirmed') + '</p>') + '</section>';
        }).join('') + '</div>';
      }
      return '<div class="ad-toolbar"><div class="ad-row"><button type="button" class="ad-ib" data-act="cal-step" data-d="-1" data-k="cal-prev" aria-label="Previous ' + c.mode + '">' + icon('left') + '</button>' +
        '<button type="button" class="ad-ib" data-act="cal-step" data-d="1" data-k="cal-next" aria-label="Next ' + c.mode + '">' + icon('right') + '</button>' +
        '<button type="button" class="ad-btn ad-btn--sm" data-act="cal-step" data-d="0" data-k="cal-today">Today</button></div>' +
        '<h2 class="ad-cal-title" aria-live="polite">' + E(title) + '</h2><span class="ad-spacer"></span>' + uiSeg('Calendar view', 'cal.mode', [['month', 'Month'], ['week', 'Week']]) + '</div>' + body +
        '<div class="ad-legend"><span>Key:</span>' + chip('Confirmed') + chip('In production') + chip('Ready') + '<span class="ad-tag ad-tag--special">Special-order flavor</span><span>Special-order flavors need ' + E(st.live.pricing.noticeDays) + ' days of notice. Sundays are closed.</span></div>';
    } };

  /* ---------- 4. pickup schedule ---------- */
  SEC.pickups = { nav: 'Pickup schedule', title: 'Pickup schedule', sub: 'Pickups and deliveries in time order. Mark a cake ready when it is boxed, and picked up when it leaves.',
    render: function (st) {
      var days = ui.pick === 'today' ? [0] : ui.pick === 'tomorrow' ? [1] : [0, 1, 2, 3, 4, 5, 6];
      var list = cakes(st).filter(function (q) { return ACTIVE.concat('Completed').indexOf(q.status) >= 0; });
      var h = '<div class="ad-toolbar">' + uiSeg('Days shown', 'pick', [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['week', 'Next 7 days']]) + '</div>';
      days.forEach(function (n) {
        var dI = dIso(n), dt = OX.parse(dI), its = list.filter(function (q) { return q.eventDate === dI; }).sort(byTime), left = its.filter(function (q) { return q.status !== 'Completed'; }).length;
        if (days.length > 1 && !its.length && dt.getDay() !== 0 && n > 1) return;
        h += '<section class="ad-day"><div class="ad-day-head"><h2 class="ad-h2">' + (dayWord(dI) ? dayWord(dI) + ', ' : '') + E(OX.fmtDate(dI)) + '</h2><span class="ad-muted ad-small">' + (its.length ? plural(its.length, 'order') + ', ' + left + ' still to hand over' : '') + '</span></div><div class="ad-panel">' +
          (its.length ? '<ul class="ad-pick">' + its.map(function (q) {
            var done = q.status === 'Completed', del = /deliver/i.test(q.fulfil || ''), act;
            if (done) act = '<span class="ad-row ad-small">' + icon('check', 1) + (del ? 'Delivered' : 'Picked up') + '</span>';
            else if (q.status === 'Ready') act = '<button type="button" class="ad-btn ad-btn--primary ad-btn--sm" data-act="status" data-id="' + E(q.id) + '" data-v="Completed" data-k="pick-' + q.id + '">' + (del ? 'Mark delivered' : 'Mark picked up') + '</button>';
            else act = '<button type="button" class="ad-btn ad-btn--sm" data-act="status" data-id="' + E(q.id) + '" data-v="Ready" data-k="pick-' + q.id + '">Mark ready</button>';
            return '<li class="' + (done ? 'ad-pick--done' : '') + '" data-pick="' + E(q.id) + '"><div><span class="ad-pick-time ad-num">' + E(q.pickupTime || 'No time') + '</span><span class="ad-pick-how">' + E(del ? 'Delivery' : 'Pickup') + '</span></div>' +
              '<div class="ad-pick-main"><a href="' + inqHref(q.id) + '" data-k="pk-' + q.id + '">' + E(custName(q)) + '</a><span class="ad-list-meta"><span class="ad-id">' + E(q.id) + '</span> \u00b7 ' + E(itemLine(q)) + (q.message ? ' \u00b7 \u201c' + E(q.message) + '\u201d' : '') + '</span></div>' +
              '<div class="ad-pick-act">' + chip(q.status) + paidTag(q, st) + act + '</div></li>';
          }).join('') + '</ul>' : '<p class="ad-empty">' + (dt.getDay() === 0 ? 'Closed on Sundays.' : 'Nothing is scheduled.') + '</p>') + '</div></section>';
      });
      return h + '<p class="ad-ref">Cake and cupcake orders of ' + E(OX.money(st.live.pricing.prepayOver)) + ' or more must be pre-paid. Marking an order ready logs a simulated "ready for pickup" email when that notification is switched on.</p>';
    } };

  /* ---------- 5. wedding consultations ---------- */
  function consultSort(a, b) { return a.date === b.date ? tmin(a.time) - tmin(b.time) : (a.date < b.date ? -1 : 1); }
  function slotTaken(st, date, time, exceptId) { return st.consults.filter(function (c) { return c.date === date && c.time === time && c.id !== exceptId && c.status !== 'Cancelled'; }); }
  function openSlots(st, exceptId) {
    var out = [], t = today();
    for (var i = 0; i < 70; i++) { var d = OX.addDays(t, i); if (d.getDay() < 2 || d.getDay() > 4) continue; var di = OX.iso(d);
      OX.consultSlots.forEach(function (tm) { if (!slotTaken(st, di, tm, exceptId).length) out.push([di + '|' + tm, OX.fmtDate(di, true) + ', ' + tm]); }); }
    return out;
  }
  SEC.consults = { nav: 'Wedding consultations', title: 'Wedding consultations', sub: 'Consultations with Diane Olexa are held Tuesdays, Wednesdays and Thursdays at 2:00 PM and 3:00 PM.',
    actions: '<button type="button" class="ad-btn ad-btn--primary" data-act="consult-add" data-k="consult-add">' + icon('plus', 1) + 'Add a consultation</button>',
    render: function (st) {
      var t = today(), tI = OX.iso(t), mon = mondayOf(t), p = st.live.pricing, grid = '';
      for (var w = 0; w < 6; w++) {
        var wm = OX.addDays(mon, w * 7);
        if (w === 0 && t.getDay() > 4) continue;            // this week's slots are all behind us
        grid += '<div class="ad-slot-week"><div class="ad-slot-wk">Week of <strong>' + MON[wm.getMonth()].slice(0, 3) + ' ' + wm.getDate() + '</strong></div>' + [1, 2, 3].map(function (off) {
          var d = OX.addDays(wm, off), di = OX.iso(d), past = di < tI;
          return '<div class="ad-slot-day"><span class="ad-slot-date">' + E(OX.fmtDate(di, true)) + (di === tI ? ' \u00b7 Today' : '') + '</span>' + OX.consultSlots.map(function (tm) {
            var cs = slotTaken(st, di, tm);
            if (cs.length) return cs.map(function (c) { return '<a class="ad-slot ad-slot--' + slug(c.status) + (past ? ' ad-slot--past' : '') + '" href="' + inqHref(c.id) + '" data-k="slot-' + c.id + '"><span class="ad-slot-t">' + E(tm) + '</span><span><span class="ad-slot-who">' + E(c.couple) + '</span>' + chip(c.status) + '</span></a>'; }).join('');
            if (past) return '<div class="ad-slot ad-slot--past" style="cursor:default"><span class="ad-slot-t">' + E(tm) + '</span><span>Past</span></div>';
            return '<button type="button" class="ad-slot ad-slot--open" data-act="consult-add" data-slot="' + di + '|' + E(tm) + '" data-k="slot-' + di + '-' + slug(tm) + '"><span class="ad-slot-t">' + E(tm) + '</span><span>Open<span class="ad-sr">, book ' + E(OX.fmtDate(di, true)) + '</span></span></button>';
          }).join('') + '</div>';
        }).join('') + '</div>';
      }
      var all = st.consults.slice().sort(consultSort);
      var table = all.length ? '<table class="ad-table ad-table--stack"><thead><tr><th>When</th><th>Couple</th><th>Wedding date</th><th class="ad-r">Guests</th><th>Status</th><th><span class="ad-sr">Actions</span></th></tr></thead><tbody>' + all.map(function (c) {
        var quick = c.status === 'Requested' ? '<button type="button" class="ad-btn ad-btn--sm ad-btn--primary" data-act="consult-set" data-id="' + E(c.id) + '" data-v="Confirmed" data-k="cq-' + c.id + '">Confirm</button>'
          : c.status === 'Confirmed' ? '<button type="button" class="ad-btn ad-btn--sm" data-act="consult-set" data-id="' + E(c.id) + '" data-v="Completed" data-k="cq-' + c.id + '">Mark completed</button>' : '';
        return '<tr data-consult="' + E(c.id) + '"><td data-l="When"><span><a href="' + inqHref(c.id) + '" data-k="crow-' + c.id + '">' + E(OX.fmtDate(c.date, true)) + ', ' + E(c.time) + '</a></span></td><td data-l="Couple"><span>' + E(c.couple) + (c.fromSite ? ' <span class="ad-tag ad-tag--site">From the website</span>' : '') + '</span></td><td data-l="Wedding date">' + E(OX.fmtDate(c.weddingDate, true) || 'Not given') + '</td><td data-l="Guests" class="ad-r ad-num">' + E(c.guests || '') + '</td><td data-l="Status"><span>' + chip(c.status) + '</span></td><td data-l="" class="ad-r">' + quick + '</td></tr>';
      }).join('') + '</tbody></table>' : '<p class="ad-empty">No consultations yet.</p>';
      return '<div class="ad-ref" style="margin-bottom:20px"><strong>From the wedding cake price sheet</strong><ul><li>A ' + E(OX.money(p.weddingDeposit)) + ' deposit holds the wedding date. It is non-refundable and non-transferable.</li><li>Finalize appointments are requested 3 weeks prior to the wedding date.</li><li>Wedding and tiered cakes start at ' + E(OX.money(p.weddingPerSlice)) + ' per slice.</li></ul></div>' +
        '<h2 class="ad-h3" style="margin-bottom:10px">Next six weeks</h2><div class="ad-slots">' + grid + '</div>' +
        '<div class="ad-legend" style="margin-bottom:26px"><span>Key:</span>' + chip('Open') + chip('Requested') + chip('Confirmed') + chip('Completed') + '<span>Choose an open slot to book it by hand.</span></div>' +
        '<section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">All consultations</h2></div>' + table + '</section>';
    } };

  /* ---------- 6. customers ---------- */
  SEC.customers = { nav: 'Customers', title: 'Customers', sub: 'Everyone who has sent an inquiry or booked a consultation, grouped by email address.',
    render: function (st) {
      var all = customers(st), list = all.filter(function (c) { return hit(ui.cust.q, [c.name, c.email, c.phone]); });
      return '<div class="ad-toolbar">' + searchBox('Search name, email or phone', 'cust.q') + '<span class="ad-muted ad-small">' + list.length + ' of ' + plural(all.length, 'customer') + '</span></div><div class="ad-panel">' +
        (list.length ? '<table class="ad-table ad-table--stack"><thead><tr><th>Name</th><th>Contact</th><th class="ad-r">Inquiries</th><th>Last activity</th><th class="ad-r">Total quoted</th></tr></thead><tbody>' + list.map(function (c) {
          return '<tr><td data-l="Name"><span><a href="#customers/' + encodeURIComponent('c~' + c.key) + '" data-k="cust-' + E(c.key) + '">' + E(c.name || c.email) + '</a></span></td><td data-l="Contact"><span class="ad-break">' + E(c.email) + (c.phone ? '<br>' + E(c.phone) : '') + '</span></td><td data-l="Inquiries" class="ad-r ad-num"><span>' + c.inquiries.length + (c.consults.length ? ' <span class="ad-muted">+ ' + plural(c.consults.length, 'consultation') + '</span>' : '') + '</span></td><td data-l="Last activity">' + E(stamp(c.last) || 'No activity yet') + '</td><td data-l="Total quoted" class="ad-r ad-num">' + (c.quoted ? E(OX.money(c.quoted)) : 'None') + '</td></tr>';
        }).join('') + '</tbody></table>' : '<p class="ad-empty">No customers match that search.</p>') + '</div>';
    } };

  /* ---------- 7. inspiration photos ---------- */
  function thumb(src, label, attrs) { return '<button type="button" class="ad-ph-img" ' + attrs + ' aria-label="' + E(label) + '"><img src="' + E(OX.img(src)) + '" alt="" loading="lazy" decoding="async"></button>'; }
  SEC.photos = { nav: 'Inspiration photos', title: 'Inspiration photos', sub: 'Every photo a customer attached to an inquiry, either chosen from the gallery or uploaded in the cake builder.',
    render: function (st) {
      var groups = st.inquiries.filter(function (q) { return q.photos && q.photos.length; }), total = groups.reduce(function (n, q) { return n + q.photos.length; }, 0);
      if (!groups.length) return '<div class="ad-panel"><p class="ad-empty">No inquiry has a photo attached.</p></div>';
      return '<p class="ad-muted" style="margin-bottom:18px">' + plural(total, 'photo') + ' across ' + plural(groups.length, 'inquiry', 'inquiries') + '.</p>' + groups.map(function (q) {
        return '<section class="ad-photo-group"><div class="ad-photo-head"><h2 class="ad-h2">' + E(custName(q)) + '</h2><span class="ad-id">' + E(q.id) + '</span><span class="ad-muted ad-small">' + E(q.occasion || q.eventType || '') + (q.eventDate ? ', ' + E(OX.fmtDate(q.eventDate, true)) : '') + '</span>' + chip(q.status) + (q.fromSite ? '<span class="ad-tag ad-tag--site">From the website</span>' : '') +
          '<span class="ad-spacer"></span><a href="' + inqHref(q.id) + '" data-k="ph-open-' + q.id + '">Open inquiry</a></div><ul class="ad-thumbs">' + q.photos.map(function (p, i) {
            var src = photoSrc(p), up = /^data:/.test(src);
            return '<li class="ad-ph">' + thumb(src, 'View photo ' + (i + 1) + ' from ' + q.id, 'data-act="photo-view" data-id="' + E(q.id) + '" data-i="' + i + '" data-k="ph-' + q.id + '-' + i + '"') +
              '<div class="ad-ph-body"><span class="ad-small ad-muted">' + (up ? 'Uploaded by the customer' : 'Chosen from the gallery') + '</span></div><div class="ad-ph-ctl"><button type="button" class="ad-btn ad-btn--sm ad-btn--danger" data-act="photo-rm" data-id="' + E(q.id) + '" data-i="' + i + '" data-k="ph-rm-' + q.id + '-' + i + '">Remove photo</button></div></li>';
          }).join('') + '</ul></section>';
      }).join('');
    } };

  /* ---------- 8. cake flavors ---------- */
  SEC.flavors = { nav: 'Cake flavors', title: 'Cake flavors and availability', draft: ['flavors'], sub: 'What the cake builder offers. Weekly flavors can be ordered any time; special-order flavors need notice.',
    render: function (st) {
      var d = st.draft.flavors, nd = st.draft.pricing.noticeDays;
      return '<p class="ad-ref" style="margin-bottom:18px">Special-order flavors need ' + E(nd) + ' days of notice (set under <a href="#pricing">Pricing</a>). The cake builder will not offer them for a closer date, and it hides flavors marked unavailable.</p>' +
        '<section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">Flavors</h2><span class="ad-muted ad-small">' + d.filter(function (f) { return f.on; }).length + ' of ' + d.length + ' available</span></div>' +
        (d.length ? '<ul class="ad-edit-list">' + d.map(function (f, i) {
          var liveF = st.live.flavors.filter(function (x) { return x.id === f.id; })[0], base = 'draft.flavors.' + i;
          return '<li class="ad-flavor' + (f.on ? '' : ' ad-off') + '" data-flavor="' + E(f.id) + '">' + txt('Flavor name', base + '.name', { sr: 1, req: 1 }) +
            seg('When ' + f.name + ' can be ordered', [['weekly', 'Available weekly'], ['special', 'Special order']], f.type, function (v) { return 'data-act="set" data-p="' + base + '.type" data-v="' + v + '" data-k="fl-' + E(f.id) + '-' + v + '"'; }) +
            '<div class="ad-row">' + sw(base + '.on', { sr: f.name, on: 'Available', off: 'Unavailable' }) + editedTag(liveF, f) + '</div>' +
            '<button type="button" class="ad-ib ad-ib--danger" data-act="rm" data-p="draft.flavors" data-i="' + i + '" data-c="' + E(f.name) + '" data-k="fl-rm-' + E(f.id) + '" aria-label="Remove ' + E(f.name) + '">' + icon('trash') + '</button></li>';
        }).join('') + '</ul>' : '<p class="ad-empty">No flavors yet. Add one below.</p>') + '</section>' +
        '<form class="ad-panel" data-form="flavor-add" style="margin-top:20px" novalidate><div class="ad-panel-head"><h2 class="ad-h2">Add a flavor</h2></div><div class="ad-panel-body"><div class="ad-grid3">' +
        '<div class="ad-field"><label class="ad-label" for="ad-fl-name">Flavor name</label><input class="ad-input" id="ad-fl-name" name="name" data-k="fl-new-name" data-keep="1" autocomplete="off"></div>' +
        '<div class="ad-field"><label class="ad-label" for="ad-fl-type">Availability</label><select class="ad-select" id="ad-fl-type" name="type" data-k="fl-new-type"><option value="special">Special order (' + E(nd) + ' days of notice)</option><option value="weekly">Available weekly</option></select></div>' +
        '<div class="ad-field" style="align-self:end"><button type="submit" class="ad-btn" data-k="fl-new-add">' + icon('plus', 1) + 'Add flavor</button></div></div></div></form>';
    } };

  /* ---------- 9. pricing ---------- */
  function sizeTable(title, key, st, note) {
    var rows = st.draft.pricing[key];
    return '<section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">' + title + '</h2>' + (same(rows, st.live.pricing[key]) ? '' : '<span class="ad-tag ad-tag--edited">Edited, not published</span>') + '</div><div class="ad-scroll"><table class="ad-table ad-table--tight"><thead><tr><th>Size</th><th>Serves</th><th>Starting price</th></tr></thead><tbody>' + rows.map(function (r, i) {
      return '<tr><td>' + E(r.size) + '</td><td class="ad-num">' + E(r.serves || (r.min + ' to ' + r.max)) + '</td><td style="width:150px">' + num('Starting price for ' + r.size + ' ' + title.toLowerCase(), 'draft.pricing.' + key + '.' + i + '.price', { sr: 1, money: 1 }) + '</td></tr>';
    }).join('') + '</tbody></table></div>' + (note ? '<p class="ad-panel-note">' + note + '</p>' : '') + '</section>';
  }
  SEC.pricing = { nav: 'Pricing', title: 'Pricing and order policies', draft: ['pricing'], sub: 'The published starting prices and the rules the cake builder applies. Starting prices are a guide; every quote is confirmed by staff.',
    render: function (st) {
      var p = st.draft.pricing;
      function textList(title, key) {
        return '<section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">' + title + '</h2>' + (same(p[key], st.live.pricing[key]) ? '' : '<span class="ad-tag ad-tag--edited">Edited, not published</span>') + '</div><div class="ad-panel-body"><div class="ad-rows">' + p[key].map(function (x, i) { return txt(x.name, 'draft.pricing.' + key + '.' + i + '.price', { req: 1 }); }).join('') + '</div></div></section>';
      }
      return '<section class="ad-panel" style="margin-bottom:20px"><div class="ad-panel-head"><h2 class="ad-h2">Policies and starting prices</h2></div><div class="ad-panel-body"><div class="ad-grid4">' +
        num('Rush fee', 'draft.pricing.rushFee', { money: 1, hint: 'Added to same-day and next-day cake orders.' }) +
        num('Special-order notice, in days', 'draft.pricing.noticeDays', { int: 1, hint: 'Notice needed for special-order flavors.' }) +
        num('Pre-pay threshold', 'draft.pricing.prepayOver', { money: 1, hint: 'Cake and cupcake orders at or above this must be pre-paid.' }) +
        num('Occasion cakes start at', 'draft.pricing.occasionFrom', { money: 1 }) +
        num('Cupcakes start at, each', 'draft.pricing.cupcakeFrom', { money: 1 }) +
        num('Wedding cake base, per slice', 'draft.pricing.weddingPerSlice', { money: 1 }) +
        num('Wedding deposit', 'draft.pricing.weddingDeposit', { money: 1, hint: 'Non-refundable and non-transferable.' }) +
        num('Sales tax, percent', 'draft.pricing.taxRate', {}) +
        num('Card fee, percent', 'draft.pricing.cardFee', {}) +
        '</div></div><p class="ad-panel-note">Amounts cannot be blank or negative. Changes are saved to your draft as you leave each box and reach the website when you publish.</p></section>' +
        '<div class="ad-cols"><div class="ad-stack">' + sizeTable('Round cakes', 'rounds', st) + sizeTable('Sheet cakes', 'sheets', st) + textList('Occasion cake extras', 'extras') + '</div><div class="ad-stack">' + sizeTable('Square cakes', 'squares', st) +
        '<section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">Wedding cake delivery</h2>' + (same(p.delivery, st.live.pricing.delivery) ? '' : '<span class="ad-tag ad-tag--edited">Edited, not published</span>') + '</div><div class="ad-scroll"><table class="ad-table ad-table--tight"><thead><tr><th>Tiers</th><th>Serves</th><th>Delivery fee</th></tr></thead><tbody>' + p.delivery.map(function (r, i) {
          return '<tr><td class="ad-num">' + E(r.tiers) + '</td><td class="ad-num">' + E(r.serves) + '</td><td style="width:150px">' + num('Delivery fee for ' + r.tiers + ' tiers', 'draft.pricing.delivery.' + i + '.price', { sr: 1, money: 1 }) + '</td></tr>';
        }).join('') + '</tbody></table></div></section>' + textList('Wedding cake extras', 'weddingExtras') + '</div></div>';
    } };

  /* ---------- 10. café menu ---------- */
  SEC.menu = { nav: 'Caf\u00e9 menu', title: 'Caf\u00e9 menu', draft: ['menu'], sub: 'Edit items, mark something 86\u2019d for the day, feature a favorite and set the daily soup and quiche.',
    render: function (st) {
      var menu = st.draft.menu, si = Math.max(0, menu.map(function (s) { return s.id; }).indexOf(ui.menuSec)), s = menu[si], liveS = st.live.menu.filter(function (x) { return x.id === s.id; })[0], base = 'draft.menu.' + si;
      var off = s.items.filter(function (x) { return !x.on; }).length;
      return '<section class="ad-panel" style="margin-bottom:22px"><div class="ad-panel-head"><h2 class="ad-h2">Today\u2019s specials</h2>' + (st.draft.content.soupOfDay === st.live.content.soupOfDay && st.draft.content.quicheOfDay === st.live.content.quicheOfDay ? '' : '<span class="ad-tag ad-tag--edited">Edited, not published</span>') + '</div><div class="ad-panel-body"><div class="ad-grid2">' +
        txt('Soup of the day', 'draft.content.soupOfDay', { ph: 'For example: Tomato Basil Bisque', hint: 'Leave blank to show no soup of the day.' }) + txt('Quiche of the day', 'draft.content.quicheOfDay', { ph: 'For example: Spinach and Tomato', hint: 'Leave blank to show no quiche of the day.' }) + '</div></div></section>' +
        '<div class="ad-tabs" data-sc="menutabs" role="group" aria-label="Menu sections">' + menu.map(function (x) {
          var n86 = x.items.filter(function (y) { return !y.on; }).length;
          return '<button type="button" class="ad-btn ad-btn--sm" aria-pressed="' + (x.id === s.id) + '" data-act="ui" data-p="menuSec" data-v="' + E(x.id) + '" data-k="ms-' + E(x.id) + '">' + E(x.title) + (n86 ? ' <span class="ad-sr">, </span>(' + n86 + ' off)' : '') + '</button>';
        }).join('') + '</div>' +
        '<section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">' + E(s.title) + '</h2><span class="ad-row"><span class="ad-muted ad-small">' + plural(s.items.length, 'item') + (off ? ', ' + off + ' off the menu today' : '') + '</span><button type="button" class="ad-btn ad-btn--sm" data-act="menu-add" data-i="' + si + '" data-k="menu-add">' + icon('plus', 1) + 'Add an item</button></span></div>' +
        '<div class="ad-panel-body" style="border-bottom:1px solid var(--line)">' + txt('Section note, shown under the heading', base + '.note', { area: 1, rows: 2 }) + '<p class="ad-hint" style="margin-top:8px">Prices are written the way they should read on the menu.</p></div>' +
        (s.items.length ? '<ul class="ad-edit-list">' + s.items.map(function (x, i) {
          var b = base + '.items.' + i, liveX = liveS ? liveS.items.filter(function (y) { return y.id === x.id; })[0] : undefined, tag = editedTag(liveX, x), lastI = s.items.length - 1;
          return '<li class="ad-item' + (x.on ? '' : ' ad-off') + '" data-item="' + E(x.id) + '"><div class="ad-item-fields">' + txt('Item name', b + '.name', { req: 1 }) + txt('Price', b + '.price') + txt('Description', b + '.desc', { area: 1, rows: 2, cls: 'ad-field--wide' }) + '</div>' +
            '<div class="ad-item-ctl">' + sw(b + '.on', { sr: x.name, on: 'On the menu', off: '86\u2019d today' }) +
            '<button type="button" class="ad-ib" aria-pressed="' + !!x.star + '" data-act="flip" data-p="' + b + '.star" data-k="star-' + E(x.id) + '" aria-label="Feature ' + E(x.name) + '" title="Featured item">' + icon('star') + '</button>' +
            '<button type="button" class="ad-ib" data-act="mv" data-p="' + base + '.items" data-i="' + i + '" data-d="-1" data-k="up-' + E(x.id) + '" aria-disabled="' + (i === 0) + '" aria-label="Move ' + E(x.name) + ' up">' + icon('up') + '</button>' +
            '<button type="button" class="ad-ib" data-act="mv" data-p="' + base + '.items" data-i="' + i + '" data-d="1" data-k="dn-' + E(x.id) + '" aria-disabled="' + (i === lastI) + '" aria-label="Move ' + E(x.name) + ' down">' + icon('down') + '</button>' +
            '<button type="button" class="ad-ib ad-ib--danger" data-act="rm" data-p="' + base + '.items" data-i="' + i + '" data-c="' + E(x.name) + '" data-k="del-' + E(x.id) + '" aria-label="Delete ' + E(x.name) + '">' + icon('trash') + '</button></div>' +
            (tag || x.star ? '<div class="ad-item-meta">' + (x.star ? '<span class="ad-tag ad-tag--wedding">Featured</span>' : '') + tag + '</div>' : '') + '</li>';
        }).join('') + '</ul>' : '<p class="ad-empty">This section has no items.</p>') + '</section>';
    } };

  /* ---------- 11 + 12. catering and private event inquiries ---------- */
  function leadSection(kind, navLabel, title, sub) {
    return { nav: navLabel, title: title, sub: sub, render: function (st) {
      var f = ui.leads[kind], all = st.inquiries.filter(function (q) { return q.kind === kind; });
      var list = all.filter(function (q) { var cu = q.customer || {}; return (!f.status || q.status === f.status) && hit(f.q, [q.id, cu.name, cu.email, q.eventType, q.service, q.message, q.location]); })
        .sort(function (a, b) { return OX.leadStatuses.indexOf(a.status) - OX.leadStatuses.indexOf(b.status) || ((a.eventDate || '') < (b.eventDate || '') ? -1 : 1); });
      var opts = [['', 'All (' + all.length + ')']].concat(OX.leadStatuses.map(function (s) { return [s, s + ' (' + all.filter(function (q) { return q.status === s; }).length + ')']; }));
      return '<div class="ad-toolbar">' + searchBox('Search name, order number or event', 'leads.' + kind + '.q') + '</div><div class="ad-toolbar"><div class="ad-tabs" style="margin:0;padding-bottom:2px" data-sc="leadtabs">' + opts.map(function (o) {
        return '<button type="button" class="ad-btn ad-btn--sm" aria-pressed="' + (f.status === o[0]) + '" data-act="ui" data-p="leads.' + kind + '.status" data-v="' + E(o[0]) + '" data-k="ls-' + slug(o[0] || 'all') + '">' + E(o[1]) + '</button>';
      }).join('') + '</div></div><div class="ad-panel">' +
        (list.length ? '<table class="ad-table ad-table--stack"><thead><tr><th>Inquiry</th><th>Customer</th><th>Event</th><th>Date</th><th class="ad-r">Guests</th><th>Status</th></tr></thead><tbody>' + list.map(function (q) {
          return '<tr><td data-l="Inquiry"><span><a href="' + inqHref(q.id) + '" data-k="row-' + q.id + '">' + E(q.id) + '</a></span></td><td data-l="Customer"><span>' + E(custName(q)) + (q.fromSite ? ' <span class="ad-tag ad-tag--site">From the website</span>' : '') + '</span></td><td data-l="Event"><span>' + E(q.eventType || '') + (q.service ? '<span class="ad-list-meta">' + E(q.service) + '</span>' : '') + '</span></td><td data-l="Date"><span>' + E(OX.fmtDate(q.eventDate, true)) + (q.eventDate ? '<span class="ad-list-meta">' + E(away(q.eventDate)) + '</span>' : '') + '</span></td><td data-l="Guests" class="ad-r ad-num">' + E(q.guests || '') + '</td><td data-l="Status"><span>' + chip(q.status) + '</span></td></tr>';
        }).join('') + '</tbody></table>' : '<p class="ad-empty">No inquiries match.</p>') + '</div>';
    } };
  }
  SEC.catering = leadSection('catering', 'Catering inquiries', 'Catering inquiries', 'Corporate lunches, holiday catering, trays and pickup platters requested through the website.');
  SEC.events = leadSection('event', 'Private events', 'Private event inquiries', 'Rehearsal dinners, luncheons and after-hours venue rentals.');

  /* ---------- 13. website content ---------- */
  function contentPreview(st) {
    var c = st.draft.content, a = c.announcement;
    var hours = '<dl>' + c.hours.rows.map(function (r) { return '<div><dt>' + E(r.days) + '</dt><dd>' + E(r.time) + '</dd></div>'; }).join('') + '</dl>';
    return '<div class="ad-preview-cap">Announcement bar</div>' + (a.on && a.text ? '<div class="ad-pv-bar">' + E(a.text) + (a.label ? '<u>' + E(a.label) + '</u>' : '') + '</div>' : '<p class="ad-pv-off">The announcement bar is switched off.</p>') +
      '<div class="ad-preview-cap" style="border-top:1px solid var(--line)">Home page heading</div><div class="ad-pv-hero"><small>' + E(c.hero.eyebrow) + '</small><strong>' + E(c.hero.title) + '</strong><span>' + E(c.hero.lede) + '</span></div>' +
      '<div class="ad-preview-cap" style="border-top:1px solid var(--line)">Hours card</div><div class="ad-pv-hours"><h4>Hours</h4>' + hours +
      (c.holiday.on ? '<h4>' + E(c.holiday.title) + '</h4><dl>' + c.holiday.rows.map(function (r) { return '<div><dt>' + E(r.days) + '</dt><dd>' + E(r.time) + '</dd></div>'; }).join('') + '</dl>' : '') +
      (c.hours.note ? '<p>' + E(c.hours.note) + '</p>' : '') + (c.cafeNote ? '<p>' + E(c.cafeNote) + '</p>' : '') + '</div>';
  }
  function hourRows(path, rows) {
    return '<div class="ad-rows">' + rows.map(function (r, i) {
      return '<div class="ad-rowedit">' + txt('Days', path + '.' + i + '.days', { req: 1, sr: i > 0 }) + txt('Hours', path + '.' + i + '.time', { req: 1, sr: i > 0 }) +
        '<button type="button" class="ad-ib ad-ib--danger" data-act="rm" data-p="' + path + '" data-i="' + i + '" data-c="' + E(r.days || 'this row') + '" data-k="rm:' + path + ':' + i + '" aria-label="Remove ' + E(r.days || 'row') + '">' + icon('trash') + '</button></div>';
    }).join('') + '</div><button type="button" class="ad-btn ad-btn--sm" style="margin-top:10px" data-act="row-add" data-p="' + path + '" data-k="add:' + path + '">' + icon('plus', 1) + 'Add a row</button>';
  }
  var QTAGS = [['', 'All'], ['wedding', 'Weddings'], ['cake', 'Cakes'], ['cafe', 'Caf\u00e9'], ['events', 'Events']];
  SEC.content = { nav: 'Website content', title: 'Website content', draft: ['content', 'quotes'], sub: 'The announcement bar, home page heading, hours and the customer quotes shown across the site.',
    render: function (st) {
      var c = st.draft.content, L = st.live.content;
      function panel(title, changed, body) { return '<section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">' + title + '</h2>' + (changed ? '<span class="ad-tag ad-tag--edited">Edited, not published</span>' : '') + '</div><div class="ad-panel-body ad-stack" style="gap:14px">' + body + '</div></section>'; }
      var quotes = st.draft.quotes, shown = quotes.map(function (q, i) { return [q, i]; }).filter(function (x) { return !ui.quoteTag || x[0].tag === ui.quoteTag; });
      return '<div class="ad-cols"><div class="ad-stack">' +
        panel('Announcement bar', !same(c.announcement, L.announcement), sw('draft.content.announcement.on', { label: 'Show the announcement bar', on: 'Showing on every page', off: 'Hidden' }) + txt('Announcement', 'draft.content.announcement.text', { area: 1, rows: 2, req: 1 }) + txt('Link label', 'draft.content.announcement.label', { hint: 'Links to ' + c.announcement.href + '. Leave blank for no link.' })) +
        panel('Home page heading', !same(c.hero, L.hero), txt('Small line above the heading', 'draft.content.hero.eyebrow') + txt('Heading', 'draft.content.hero.title', { req: 1 }) + txt('Introduction', 'draft.content.hero.lede', { area: 1, rows: 3 })) +
        panel('Regular hours', !same(c.hours, L.hours), hourRows('draft.content.hours.rows', c.hours.rows) + txt('Note under the hours', 'draft.content.hours.note', { area: 1, rows: 2 })) +
        panel('Holiday hours', !same(c.holiday, L.holiday), sw('draft.content.holiday.on', { label: 'Show holiday hours', on: 'Showing with the regular hours', off: 'Hidden' }) + txt('Title', 'draft.content.holiday.title', { req: 1 }) + hourRows('draft.content.holiday.rows', c.holiday.rows)) +
        panel('Caf\u00e9 note', c.cafeNote !== L.cafeNote, txt('Short note shown with the caf\u00e9 hours', 'draft.content.cafeNote', { area: 1, rows: 2 })) +
        '</div><div class="ad-stack" style="position:sticky;top:76px"><section aria-label="Preview of your draft"><h2 class="ad-h3" style="margin-bottom:8px">Preview of your draft</h2><div class="ad-preview" id="ad-pv">' + contentPreview(st) + '</div><p class="ad-hint" style="margin-top:8px">A sketch of how the draft will read. The live pages only change when you publish.</p></section></div></div>' +
        '<section class="ad-panel" style="margin-top:24px"><div class="ad-panel-head"><h2 class="ad-h2">Customer quotes</h2><span class="ad-muted ad-small">' + quotes.filter(function (q) { return q.on; }).length + ' of ' + quotes.length + ' shown, ' + quotes.filter(function (q) { return q.on && q.feature; }).length + ' featured</span></div>' +
        '<div class="ad-panel-body" style="border-bottom:1px solid var(--line)"><div class="ad-row">' + uiSeg('Quote type', 'quoteTag', QTAGS) + (same(quotes, st.live.quotes) ? '' : '<span class="ad-tag ad-tag--edited">Edited, not published</span>') + '</div><p class="ad-hint" style="margin-top:8px">Quotes are shown exactly as customers gave them, so the wording is not editable here. Featured quotes are used on the home page.</p></div>' +
        '<ul class="ad-edit-list">' + shown.map(function (x) {
          var q = x[0], i = x[1];
          return '<li class="ad-quote' + (q.on ? '' : ' ad-off') + '"><div><blockquote>' + E(q.text) + '</blockquote><cite>' + E(q.by) + ' \u00b7 ' + E((QTAGS.filter(function (t) { return t[0] === q.tag; })[0] || ['', q.tag])[1]) + '</cite></div><div class="ad-quote-ctl">' +
            sw('draft.quotes.' + i + '.on', { sr: 'Quote from ' + q.by, on: 'Shown', off: 'Hidden' }) + sw('draft.quotes.' + i + '.feature', { sr: 'Feature the quote from ' + q.by, on: 'Featured', off: 'Not featured' }) + '</div></li>';
        }).join('') + '</ul></section>';
    } };

  /* ---------- 14. gallery ---------- */
  var GALS = [['wedding', 'Wedding cakes'], ['occasion', 'Occasion cakes'], ['cupcakes', 'Cupcakes'], ['events', 'Catering and events']];
  function galTags(key) { return key === 'wedding' ? OX.weddingTags : key === 'occasion' ? OX.occasionTags : null; }
  SEC.gallery = { nav: 'Gallery', title: 'Photo galleries', draft: ['gallery'], sub: 'Choose which photos appear, the order they appear in, and the tags the gallery filters use.',
    render: function (st) {
      var key = ui.gal, list = st.draft.gallery[key], tags = galTags(key), live = st.live.gallery[key];
      var shown = list.map(function (p, i) { return [p, i]; }).filter(function (x) { return ui.galShow === 'all' || (ui.galShow === 'on') === !!x[0].on; });
      function tagLabel(t) { var m = (tags || []).filter(function (x) { return x[0] === t; })[0]; return m ? m[1] : t; }
      return '<div class="ad-tabs" data-sc="galtabs" role="group" aria-label="Gallery">' + GALS.map(function (g) {
        var l = st.draft.gallery[g[0]];
        return '<button type="button" class="ad-btn ad-btn--sm" aria-pressed="' + (g[0] === key) + '" data-act="ui" data-p="gal" data-v="' + g[0] + '" data-k="gal-' + g[0] + '">' + E(g[1]) + ' (' + l.filter(function (p) { return p.on; }).length + ' of ' + l.length + ')</button>';
      }).join('') + '</div><div class="ad-toolbar">' + uiSeg('Photos shown here', 'galShow', [['all', 'All'], ['on', 'On the website'], ['off', 'Hidden']]) + (same(list, live) ? '' : '<span class="ad-tag ad-tag--edited">Edited, not published</span>') +
        '<span class="ad-muted ad-small">The number on each photo is its place in the gallery.</span></div>' +
        (shown.length ? '<ul class="ad-gal">' + shown.map(function (x) {
          var p = x[0], i = x[1], base = 'draft.gallery.' + key;
          return '<li class="ad-ph' + (p.on ? '' : ' ad-ph--off') + '" data-photo="' + E(p.id) + '"><button type="button" class="ad-ph-img" data-act="gal-edit" data-i="' + i + '" data-k="gimg-' + E(p.id) + '" aria-label="Edit photo ' + (i + 1) + ': ' + E(p.alt) + '"><img src="' + E(OX.img(p.src)) + '" alt="" loading="lazy" decoding="async" width="300" height="375"><span class="ad-ph-pos ad-num" aria-hidden="true">' + (i + 1) + '</span>' + (p.on ? '' : '<span class="ad-chip ad-chip--completed ad-chip--plain ad-ph-hidden" style="background:var(--paper)">Hidden</span>') + '</button>' +
            '<div class="ad-ph-body"><p class="ad-ph-alt">' + E(p.alt) + '</p>' + (p.tags && p.tags.length ? '<div class="ad-tags">' + p.tags.map(function (t) { return '<span class="ad-tag">' + E(tagLabel(t)) + '</span>'; }).join('') + '</div>' : '') + sw(base + '.' + i + '.on', { sr: 'Photo ' + (i + 1), on: 'On the website', off: 'Hidden' }) + '</div>' +
            '<div class="ad-ph-ctl"><button type="button" class="ad-ib" data-act="front" data-p="' + base + '" data-i="' + i + '" data-k="gf-' + E(p.id) + '" aria-disabled="' + (i === 0) + '" aria-label="Move photo ' + (i + 1) + ' to the front" title="Move to the front">' + icon('front') + '</button>' +
            '<button type="button" class="ad-ib" data-act="mv" data-p="' + base + '" data-i="' + i + '" data-d="-1" data-k="ge-' + E(p.id) + '" aria-disabled="' + (i === 0) + '" aria-label="Move photo ' + (i + 1) + ' earlier" title="Move earlier">' + icon('left') + '</button>' +
            '<button type="button" class="ad-ib" data-act="mv" data-p="' + base + '" data-i="' + i + '" data-d="1" data-k="gl-' + E(p.id) + '" aria-disabled="' + (i === list.length - 1) + '" aria-label="Move photo ' + (i + 1) + ' later" title="Move later">' + icon('right') + '</button>' +
            '<button type="button" class="ad-ib" data-act="gal-edit" data-i="' + i + '" data-k="gedit-' + E(p.id) + '" aria-label="Edit description and tags for photo ' + (i + 1) + '" title="Edit description and tags">' + icon('edit') + '</button></div></li>';
        }).join('') + '</ul>' : '<div class="ad-panel"><p class="ad-empty">No photos in this view.</p></div>');
    } };

  /* ---------- 15. notification settings ---------- */
  var N_STAFF = [['newCake', 'New cake inquiry'], ['newWedding', 'New wedding cake inquiry or consultation request'], ['newCatering', 'New catering inquiry'], ['newEvent', 'New private event inquiry'], ['rush', 'Rush orders, same day or next day'], ['dailyDigest', 'Daily summary']];
  var N_CUST = [['received', 'Inquiry received'], ['quoted', 'Quote ready'], ['confirmed', 'Order confirmed or event booked'], ['ready', 'Cake ready for pickup'], ['completed', 'Thank you after pickup']];
  SEC.notify = { nav: 'Notifications', title: 'Notification settings', sub: 'Who is told what, and when. In this demonstration every message is only written to the log below.',
    render: function (st) {
      var n = st.notify, saved = 'Notification settings saved in this browser.', times = ['6:00 AM', '6:30 AM', '7:00 AM', '7:30 AM', '8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM'];
      if (times.indexOf(n.digestTime) < 0) times.push(n.digestTime);
      var box = st.outbox.filter(function (m) { return !ui.outbox || m.kind === ui.outbox; });
      return '<div class="ad-cols" style="margin-bottom:24px"><section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">Staff alerts</h2></div><div class="ad-panel-body ad-stack" style="gap:14px"><div class="ad-grid2">' +
        txt('Send staff alerts to', 'notify.to', { type: 'email', req: 1, email: 1, toast: saved }) + txt('Text alerts to, optional', 'notify.sms', { type: 'tel', toast: saved, ph: '(205) 555-0100' }) + '</div>' +
        '<fieldset><legend class="ad-label" style="margin-bottom:4px">Alert staff about</legend><div class="ad-grid2">' + N_STAFF.map(function (x) { return sw('notify.staff.' + x[0], { label: x[1], toast: saved }); }).join('') + '</div></fieldset>' +
        '<div class="ad-field" style="max-width:220px"><label class="ad-label" for="ad-digest">Daily summary time</label><select class="ad-select" id="ad-digest" data-bind="notify.digestTime" data-k="b:notify.digestTime" data-toast="' + E(saved) + '">' + times.map(function (t) { return '<option' + (t === n.digestTime ? ' selected' : '') + '>' + E(t) + '</option>'; }).join('') + '</select></div>' +
        '</div></section><section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">Emails to customers</h2></div><div class="ad-panel-body ad-stack" style="gap:14px"><fieldset><legend class="ad-label" style="margin-bottom:4px">Email the customer when</legend><div class="ad-stack" style="gap:2px">' +
        N_CUST.map(function (x) { return sw('notify.customer.' + x[0], { label: x[1], toast: saved }); }).join('') + '</div></fieldset><p class="ad-ref">A "received" email never confirms an order. It tells the customer the caf\u00e9 has the inquiry and will reply with a quote.</p></div></section></div>' +
        '<section class="ad-panel"><div class="ad-panel-head"><h2 class="ad-h2">Simulated outbox: messages that were not sent</h2><span class="ad-muted ad-small">' + plural(st.outbox.length, 'message') + ' logged</span></div>' +
        '<div class="ad-panel-body" style="border-bottom:1px solid var(--line)"><p class="ad-ref" style="margin-bottom:12px">Demonstration only. Nothing in this list left the browser: no email or text message was sent to anyone.</p>' + uiSeg('Messages shown', 'outbox', [['', 'All'], ['customer', 'To customers'], ['staff', 'To staff']]) + '</div>' +
        (box.length ? '<table class="ad-table ad-table--stack"><thead><tr><th>Logged</th><th>To</th><th>Subject</th><th>Kind</th></tr></thead><tbody>' + box.map(function (m) {
          return '<tr><td data-l="Logged">' + E(stamp(m.at)) + '</td><td data-l="To"><span class="ad-break">' + E(m.to) + '</span></td><td data-l="Subject">' + E(m.subject) + '</td><td data-l="Kind"><span><span class="ad-tag">Simulated, ' + (m.kind === 'staff' ? 'staff alert' : 'customer email') + '</span></span></td></tr>';
        }).join('') + '</tbody></table>' : '<p class="ad-empty">No messages in this view.</p>') + '</section>';
    } };

  /* ================= drawers ================= */
  function dl(rows) { return '<dl class="ad-dl">' + rows.filter(function (r) { return r && r[1] !== '' && r[1] != null; }).map(function (r) { return '<dt>' + E(r[0]) + '</dt><dd>' + (r[2] ? r[1] : E(r[1])) + '</dd>'; }).join('') + '</dl>'; }
  function sec(title, body) { return '<section class="ad-sec"><h3 class="ad-h3">' + title + '</h3>' + body + '</section>'; }
  function startPrice(q, p) {
    var n = +q.servings || 0, shape = q.shape || 'Round';
    if (q.kind === 'wedding' || /tier/i.test(shape)) return 'Wedding and tiered cakes start at ' + OX.money(p.weddingPerSlice) + ' per slice.' + (n ? ' ' + n + ' servings would start at ' + OX.money(n * p.weddingPerSlice) + ', before design work and delivery.' : '');
    if (/cupcake/i.test(shape)) return 'Cupcakes start at ' + OX.money(p.cupcakeFrom) + ' each.' + (n ? ' ' + n + ' would start at ' + OX.money(n * p.cupcakeFrom) + '.' : '');
    if (!n) return 'No serving count was given, so no size can be matched. Occasion cakes start at ' + OX.money(p.occasionFrom) + '.';
    if (/sheet/i.test(shape)) {
      var sh = p.sheets.filter(function (s) { var m = /(\d+)\D*$/.exec(s.serves); return m && +m[1] >= n; })[0];
      return sh ? sh.size + ' sheet, serves ' + sh.serves + ': starts at ' + OX.money(sh.price) + '.' : 'No single sheet size on the price list covers ' + n + ' servings.';
    }
    var s = OX.sizeFor(n, shape, p);
    return s ? s.size + ' ' + (shape === 'Square' ? 'square' : 'round') + ', serves ' + s.min + ' to ' + s.max + ': starts at ' + OX.money(s.price) + '.' : 'No single size on the price list covers ' + n + ' servings. A tiered cake may be needed.';
  }
  function policyList(q, st) {
    var p = st.live.pricing, out = [];
    function add(k, html) { out.push('<li class="ad-policy--' + k + '">' + icon(k === 'ok' ? 'check' : k === 'info' ? 'info' : 'warn') + '<span>' + html + '</span></li>'); }
    if (!q.eventDate) { add('warn', 'No event date was given.'); return out.join(''); }
    var now = OX.notice(q.eventDate, p), made = q.createdAt ? new Date(q.createdAt) : null, at = made && !isNaN(made) ? OX.notice(q.eventDate, p, made) : now, f = flavorOf(st, q.flavor);
    if (now.past) add('info', '<strong>The event date has passed</strong> (' + E(away(q.eventDate)) + '). The order was placed ' + plural(Math.max(0, at.days), 'day') + ' ahead.');
    else add(now.days <= 1 ? 'warn' : 'ok', '<strong>' + (now.days === 0 ? 'The event is today' : now.days === 1 ? 'The event is tomorrow' : plural(now.days, 'day') + ' of notice from today') + '.</strong> The inquiry arrived ' + plural(Math.max(0, at.days), 'day') + ' before the event date.');
    if (q.kind === 'wedding') {
      add('info', 'A ' + E(OX.money(p.weddingDeposit)) + ' deposit holds the date. It is non-refundable and non-transferable.');
      add('info', 'Finalize appointments are requested 3 weeks prior to the wedding date: by ' + E(OX.fmtDate(OX.iso(OX.addDays(OX.parse(q.eventDate), -21)), true)) + '.');
    } else if (at.rush || q.rush) add('warn', '<strong>Rush order.</strong> Same-day and next-day orders carry the ' + E(OX.money(p.rushFee)) + ' fee.');
    else add('ok', 'No rush fee: the order was placed more than one day ahead.');
    if (f && f.type === 'special') {
      if (at.short) add('bad', '<strong>' + E(f.name) + ' is a special-order flavor</strong> and needs ' + p.noticeDays + ' days of notice. This order gave ' + Math.max(0, at.days) + '.');
      else add('ok', E(f.name) + ' is a special-order flavor. The ' + p.noticeDays + ' days of notice were met.');
    } else if (f) add('ok', E(f.name) + ' is available weekly.');
    else if (q.flavor) add('warn', '\u201c' + E(q.flavor) + '\u201d is not on the current flavor list. Check with the customer.');
    if (f && !f.on) add('warn', E(f.name) + ' is marked unavailable on the website right now.');
    if (now.sunday) add('warn', 'The event date is a Sunday. The caf\u00e9 is open Monday to Saturday.');
    return out.join('');
  }
  var KNOWN = 'id kind status sample createdAt customer occasion eventDate fulfil pickupTime servings shape size flavor finish details budget message instructions photos rush quote paid notes history fromSite eventType guests service location'.split(' ');
  var XLABEL = { contactPref: 'Prefers to hear back by', address: 'Delivery address', guidePrice: 'Guide price shown in the builder' };
  function extras(q) {
    return Object.keys(q).filter(function (k) { return KNOWN.indexOf(k) < 0; }).map(function (k) {
      var v = q[k]; if (v == null || v === '' || (Array.isArray(v) && !v.length)) return null;
      if (Array.isArray(v)) v = v.filter(function (x) { return typeof x !== 'object'; }).join(', '); else if (typeof v === 'object') v = Object.keys(v).map(function (x) { return x + ': ' + v[x]; }).join(', '); else if (typeof v === 'boolean') v = v ? 'Yes' : 'No';
      v = String(v); if (/^data:/.test(v)) return null; if (v.length > 400) v = v.slice(0, 400) + '\u2026';
      if (k === 'guidePrice' && isFinite(+v)) v = OX.money(+v);
      return [XLABEL[k] || k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); }), v];
    }).filter(Boolean);
  }
  function notesBlock(q) {
    var notes = q.notes || [];
    return sec('Internal notes', (notes.length ? '<ul class="ad-notes">' + notes.map(function (n) { return '<li><time>' + E(stamp(n.at)) + '</time>' + E(n.text) + '</li>'; }).join('') + '</ul>' : '<p class="ad-muted ad-small" style="margin-bottom:10px">No notes yet. Notes are for staff only.</p>') +
      '<form data-form="note-add" data-id="' + E(q.id) + '" novalidate><div class="ad-field"><label class="ad-label" for="ad-note">Add a note</label><textarea class="ad-textarea" id="ad-note" name="note" rows="2" data-k="note-text" data-keep="1"></textarea></div><div class="ad-row" style="margin-top:8px"><button type="submit" class="ad-btn" data-k="note-add">Add note</button></div></form>');
  }
  function historyBlock(q) {
    var h = q.history || [];
    return sec('Status history', h.length ? '<ol class="ad-hist">' + h.map(function (x) { return '<li><span><strong style="font-weight:500">' + E(x.status) + '</strong><time>' + E(stamp(x.at)) + '</time></span></li>'; }).join('') + '</ol>' : '<p class="ad-muted">No history recorded.</p>');
  }
  function statusBlock(q, list) {
    return sec('Status', '<div class="ad-status-row" role="group" aria-label="Move this inquiry to">' + list.map(function (s) {
      return '<button type="button" class="ad-btn ad-btn--sm" aria-pressed="' + (q.status === s) + '" data-act="status" data-id="' + E(q.id) + '" data-v="' + E(s) + '" data-k="st-' + slug(s) + '">' + E(s) + '</button>';
    }).join('') + '</div><p class="ad-hint" style="margin-top:8px">' + (list === OX.cakeStatuses ? 'Moving to Quoted, Confirmed or Ready logs a simulated customer email when that notification is on.' : 'Moving to Booked logs a simulated customer email when that notification is on.') + '</p>');
  }
  function contactBlock(name, email, phone) {
    return sec('Customer', dl([['Name', name], ['Email', email ? '<a href="mailto:' + E(email) + '">' + E(email) + '</a>' : '', 1], ['Phone', phone ? '<a href="tel:' + E(String(phone).replace(/[^\d+]/g, '')) + '">' + E(phone) + '</a>' : '', 1]]) +
      '<p style="margin-top:10px"><a href="#customers/' + encodeURIComponent('c~' + custKey(name, email)) + '" data-k="to-customer">Open the customer record</a></p>');
  }
  function drawerInquiry(q, st) {
    var isCake = q.kind === 'cake' || q.kind === 'wedding', cu = q.customer || {}, p = st.live.pricing, body = '', photos = q.photos || [], ex = extras(q);
    body += statusBlock(q, isCake ? OX.cakeStatuses : OX.leadStatuses);
    if (isCake) {
      var f = flavorOf(st, q.flavor), details = Array.isArray(q.details) ? q.details.join(', ') : q.details;
      body += sec('What the customer asked for', dl([['Occasion', q.occasion], ['Event date', q.eventDate ? OX.fmtDate(q.eventDate) + ' (' + away(q.eventDate) + ')' : ''], ['Pickup or delivery', [q.fulfil, q.pickupTime].filter(Boolean).join(', ') + (q.status === 'New' || q.status === 'Reviewing' || q.status === 'Quoted' ? ' (requested, to be confirmed)' : '')],
        ['Servings', q.servings], ['Shape', q.shape], ['Size', q.size], ['Flavor', q.flavor ? E(q.flavor) + (f && f.type === 'special' ? ' <span class="ad-tag ad-tag--special">Special order</span>' : '') : '', 1], ['Frosting and finish', q.finish], ['Design details', details], ['Budget', q.budget],
        ['Message on cake', q.message ? '\u201c' + q.message + '\u201d' : ''], ['Instructions', q.instructions]].concat(ex)));
      body += sec('Policy check', '<ul class="ad-policy">' + policyList(q, st) + '</ul>');
      var due = typeof q.quote === 'number' && q.quote >= p.prepayOver && !q.paid;
      body += sec('Price and payment', '<p class="ad-ref" style="margin-bottom:14px"><strong>Published starting price.</strong> ' + E(startPrice(q, p)) + ' The quote below is yours to set.</p>' +
        '<form data-form="quote-save" data-id="' + E(q.id) + '" novalidate><div class="ad-quote-row"><div class="ad-field"><label class="ad-label" for="ad-quote">Quote</label><span class="ad-money"><span aria-hidden="true">$</span><input class="ad-input ad-num" id="ad-quote" name="quote" type="number" inputmode="decimal" min="0" step="0.01" value="' + (typeof q.quote === 'number' ? q.quote : '') + '" data-k="quote-input" data-keep="1"></span></div><button type="submit" class="ad-btn" data-k="quote-save">Save quote</button></div></form>' +
        '<div class="ad-row" style="margin-top:12px"><label class="ad-sw"><input type="checkbox" data-ch="paid" data-id="' + E(q.id) + '" data-k="paid-toggle"' + (q.paid ? ' checked' : '') + '><span class="ad-sw-track" aria-hidden="true"></span><span class="ad-sw-text"><span class="ad-sr">Payment: </span>' + (q.paid ? 'Paid' : 'Not paid') + '</span></label>' + (due ? '<span class="ad-tag ad-tag--unpaid">Pre-payment needed before production</span>' : '') + '</div>' +
        '<p class="ad-hint" style="margin-top:6px">Their price sheet: cake and cupcake orders of ' + E(OX.money(p.prepayOver)) + ' or more must be pre-paid.</p>');
    } else {
      body += sec('What the customer asked for', dl([['Event', q.eventType], ['Date', q.eventDate ? OX.fmtDate(q.eventDate) + ' (' + away(q.eventDate) + ')' : ''], ['Guests', q.guests], ['Service', q.service], ['Location', q.location], ['Message', q.message]].concat(ex)));
    }
    if (photos.length) body += sec('Inspiration photos', '<ul class="ad-thumbs ad-thumbs--sm">' + photos.map(function (ph, i) { return '<li class="ad-ph">' + thumb(photoSrc(ph), 'View inspiration photo ' + (i + 1), 'data-act="photo-view" data-id="' + E(q.id) + '" data-i="' + i + '" data-k="dph-' + i + '"') + '</li>'; }).join('') + '</ul>');
    body += contactBlock(cu.name, cu.email, cu.phone) + notesBlock(q) + historyBlock(q);
    var kindLabel = { cake: 'Cake inquiry', wedding: 'Wedding cake inquiry', catering: 'Catering inquiry', event: 'Private event inquiry' }[q.kind] || 'Inquiry';
    return { top: '<span class="ad-id">' + E(q.id) + '</span><span class="ad-small ad-muted">' + kindLabel + ', received ' + E(stamp(q.createdAt)) + '</span>', title: custName(q), tags: chip(q.status) + badges(q), body: body };
  }
  function drawerConsult(c, st) {
    var p = st.live.pricing, open = openSlots(st, c.id), acts = '';
    if (c.status === 'Requested') acts += '<button type="button" class="ad-btn ad-btn--primary" data-act="consult-set" data-id="' + E(c.id) + '" data-v="Confirmed" data-k="cs-confirm">Confirm</button>';
    if (c.status === 'Confirmed') acts += '<button type="button" class="ad-btn ad-btn--primary" data-act="consult-set" data-id="' + E(c.id) + '" data-v="Completed" data-k="cs-complete">Mark completed</button>';
    if (c.status === 'Requested' || c.status === 'Confirmed') acts += '<button type="button" class="ad-btn" data-act="consult-move" data-id="' + E(c.id) + '" data-k="cs-move">Reschedule</button><button type="button" class="ad-btn ad-btn--danger" data-act="consult-set" data-id="' + E(c.id) + '" data-v="Cancelled" data-k="cs-cancel">Cancel</button>';
    if (c.status === 'Cancelled' || c.status === 'Completed') acts += '<button type="button" class="ad-btn" data-act="consult-set" data-id="' + E(c.id) + '" data-v="Requested" data-k="cs-reopen">Reopen as requested</button>';
    var body = sec('Appointment', dl([['When', OX.fmtDate(c.date) + ', ' + c.time], ['With', 'Diane Olexa'], ['Wedding date', c.weddingDate ? OX.fmtDate(c.weddingDate) + ' (' + away(c.weddingDate) + ')' : 'Not given'], ['Guests', c.guests],
      ['Finalize by', c.weddingDate ? OX.fmtDate(OX.iso(OX.addDays(OX.parse(c.weddingDate), -21)), true) + ' (3 weeks prior)' : '']]) + '<div class="ad-row" style="margin-top:14px">' + acts + '</div>' +
      (open.length ? '' : '<p class="ad-hint" style="margin-top:8px">No open slots in the next ten weeks.</p>')) +
      sec('Notes', '<form data-form="consult-notes" data-id="' + E(c.id) + '" novalidate><div class="ad-field"><label class="ad-label" for="ad-cnotes">Consultation notes</label><textarea class="ad-textarea" id="ad-cnotes" name="notes" rows="4" data-k="consult-notes" data-keep="1">' + E(c.notes || '') + '</textarea></div><div class="ad-row" style="margin-top:8px"><button type="submit" class="ad-btn" data-k="consult-notes-save">Save notes</button></div></form>') +
      contactBlock(c.couple, c.email, c.phone) +
      sec('For reference', '<div class="ad-ref"><ul><li>A ' + E(OX.money(p.weddingDeposit)) + ' deposit holds the wedding date. It is non-refundable and non-transferable.</li><li>Finalize appointments are requested 3 weeks prior to the wedding date.</li><li>Consultations are Tuesdays, Wednesdays and Thursdays at ' + E(OX.consultSlots.join(' and ')) + '.</li></ul></div>');
    return { top: '<span class="ad-id">' + E(c.id) + '</span><span class="ad-small ad-muted">Wedding consultation</span>', title: c.couple, tags: chip(c.status) + (c.fromSite ? '<span class="ad-tag ad-tag--site">From the website</span>' : '') + (c.byStaff ? '<span class="ad-tag">Added by staff</span>' : ''), body: body };
  }
  function drawerCustomer(c, st) {
    var note = (st.customerNotes || {})[c.key] || '';
    var body = sec('Contact', dl([['Name', c.name], ['Email', c.email ? '<a href="mailto:' + E(c.email) + '">' + E(c.email) + '</a>' : '', 1], ['Phone', c.phone ? '<a href="tel:' + E(c.phone.replace(/[^\d+]/g, '')) + '">' + E(c.phone) + '</a>' : '', 1], ['Last activity', stamp(c.last) || 'None yet'], ['Total quoted', c.quoted ? OX.money(c.quoted) : 'None']])) +
      sec('Staff note', '<form data-form="cust-note" data-key="' + E(c.key) + '" novalidate><div class="ad-field"><label class="ad-label" for="ad-custnote">Note about this customer</label><textarea class="ad-textarea" id="ad-custnote" name="note" rows="3" data-k="cust-note" data-keep="1">' + E(note) + '</textarea><span class="ad-hint">Only staff see this. Saved in this browser.</span></div><div class="ad-row" style="margin-top:8px"><button type="submit" class="ad-btn" data-k="cust-note-save">Save note</button></div></form>') +
      sec('Inquiries', c.inquiries.length ? '<ul class="ad-list ad-list--flush">' + c.inquiries.map(function (q) {
        return '<li><span class="ad-list-main"><a href="#customers/' + encodeURIComponent(q.id) + '" data-k="ch-' + q.id + '">' + E(q.id) + '</a><span class="ad-list-meta">' + E(q.occasion || q.eventType || '') + (q.eventDate ? ', ' + E(OX.fmtDate(q.eventDate, true)) : '') + (typeof q.quote === 'number' ? ', quoted ' + E(OX.money(q.quote)) : '') + '</span></span>' + chip(q.status) + '</li>';
      }).join('') + '</ul>' : '<p class="ad-muted">No inquiries.</p>') +
      (c.consults.length ? sec('Consultations', '<ul class="ad-list ad-list--flush">' + c.consults.map(function (x) { return '<li><span class="ad-list-main"><a href="#customers/' + encodeURIComponent(x.id) + '" data-k="cc-' + x.id + '">' + E(OX.fmtDate(x.date, true)) + ', ' + E(x.time) + '</a><span class="ad-list-meta">' + E(x.id) + '</span></span>' + chip(x.status) + '</li>'; }).join('') + '</ul>') : '');
    return { top: '<span class="ad-small ad-muted">Customer record</span>', title: c.name || c.email, tags: '<span class="ad-tag">' + plural(c.inquiries.length, 'inquiry', 'inquiries') + '</span>' + (c.consults.length ? '<span class="ad-tag">' + plural(c.consults.length, 'consultation') + '</span>' : ''), body: body };
  }
  function drawerTarget(st, id) {
    if (!id) return null;
    if (id.indexOf('c~') === 0) { var c = customers(st).filter(function (x) { return x.key === id.slice(2); })[0]; return c ? drawerCustomer(c, st) : null; }
    var q = findInq(st, id); if (q) return drawerInquiry(q, st);
    var co = findConsult(st, id); return co ? drawerConsult(co, st) : null;
  }
  function renderDrawer(st) {
    var d = drawerTarget(st, ui.drawerId);
    if (!d) { if (drawerRoot.firstChild) drawerRoot.innerHTML = ''; ui.drawerShown = null; return false; }
    var fresh = ui.drawerShown !== ui.drawerId; ui.drawerShown = ui.drawerId;
    drawerRoot.innerHTML = '<div class="ad-scrim" data-act="drawer-close"></div><aside class="ad-drawer' + (fresh ? ' ad-drawer--in' : '') + '" role="dialog" aria-modal="true" aria-labelledby="ad-drawer-h"><div class="ad-drawer-head"><div class="ad-drawer-title"><div class="ad-row">' + d.top + '</div>' +
      '<h2 id="ad-drawer-h" tabindex="-1">' + E(d.title) + '</h2><div class="ad-tags" style="margin-top:8px">' + d.tags + '</div></div><button type="button" class="ad-ib" data-act="drawer-close" data-k="drawer-close" aria-label="Close this panel">' + icon('close') + '</button></div><div class="ad-drawer-body" data-sc="drawer">' + d.body + '</div></aside>';
    return true;
  }

  /* ================= chrome + render ================= */
  var navHtml = '';
  function chrome(st) {
    var tI = tIso(), pend = OX.pending(), pk = pend.map(function (x) { return x.key; });
    var counts = {
      inquiries: cakes(st).filter(function (q) { return q.status === 'New'; }).length,
      catering: st.inquiries.filter(function (q) { return q.kind === 'catering' && q.status === 'New'; }).length,
      events: st.inquiries.filter(function (q) { return q.kind === 'event' && q.status === 'New'; }).length,
      consults: st.consults.filter(function (c) { return c.status === 'Requested'; }).length,
      pickups: cakes(st).filter(function (q) { return q.eventDate === tI && ACTIVE.indexOf(q.status) >= 0; }).length
    };
    var word = { inquiries: 'new', catering: 'new', events: 'new', consults: 'requested', pickups: 'today' };
    var h = '<div class="ad-side-head"><span>Sections</span><button type="button" class="ad-ib ad-ib--bare" data-act="nav-close" data-k="nav-close" aria-label="Close the section menu">' + icon('close') + '</button></div>' + NAV.map(function (g, gi) {
      return '<div class="ad-nav-group"><p class="ad-nav-label" id="ad-ng' + gi + '">' + E(g.g) + '</p><ul aria-labelledby="ad-ng' + gi + '">' + g.items.map(function (k) {
        var s = SEC[k], dr = s.draft && s.draft.some(function (x) { return pk.indexOf(x) >= 0; }), n = counts[k];
        return '<li><a class="ad-nav-link" href="#' + k + '" data-k="nav-' + k + '"' + (ui.section === k ? ' aria-current="page"' : '') + '><span>' + E(s.nav) + '</span>' + (n ? '<span class="ad-nav-n">' + n + '<span class="ad-sr"> ' + word[k] + '</span></span>' : dr ? '<span class="ad-nav-draft">Draft<span class="ad-sr">, unpublished changes</span></span>' : '') + '</a></li>';
      }).join('') + '</ul></div>';
    }).join('') + '<div class="ad-side-foot"><a class="ad-btn ad-btn--quiet ad-side-site" href="index.html" target="_blank" rel="noopener" data-k="side-site">' + icon('ext', 1) + 'View website<span class="ad-sr"> (opens in a new tab)</span></a>' +
      '<button type="button" class="ad-btn ad-btn--quiet" data-act="reset" data-k="reset">' + icon('reset', 1) + 'Reset demo data</button><p class="ad-side-credit">Demonstration by Williams Digital. Sample data, stored only in this browser.</p></div>';
    if (h !== navHtml) { side.innerHTML = h; navHtml = h; }
    var label = 'Publish' + (pend.length ? ' <span class="ad-pub-count">' + pend.length + '</span><span class="ad-sr"> ' + (pend.length === 1 ? 'section has' : 'sections have') + ' unpublished changes</span>' : '');
    if (pubBtn.innerHTML !== label) pubBtn.innerHTML = label;
    pubBtn.setAttribute('data-n', pend.length);
  }
  function render() {
    var st = OX.load(), s = SEC[ui.section], k = focusKey(), a = document.activeElement, sel = null, keep = {}, sc = {};
    if (k && a) { try { if (typeof a.selectionStart === 'number') sel = [a.selectionStart, a.selectionEnd]; } catch (e) { sel = null; } }
    qsa('[data-keep]').forEach(function (el) { keep[el.getAttribute('data-k')] = el.value; });
    qsa('[data-sc]').forEach(function (el) { sc[el.getAttribute('data-sc')] = [el.scrollLeft, el.scrollTop]; });
    uid = 0;
    chrome(st);
    var title = typeof s.title === 'function' ? s.title(st) : s.title;
    main.innerHTML = '<header class="ad-head"><div><p class="ad-eyebrow">' + E(s.eyebrow || groupOf(ui.section)) + '</p><h1 class="ad-h1" id="ad-h1" tabindex="-1">' + E(title) + '</h1><p class="ad-sub">' + E(s.sub) + '</p></div>' + (s.actions ? '<div class="ad-head-actions">' + s.actions + '</div>' : '') + '</header>' + s.render(st);
    document.title = s.nav + ' \u00b7 Olexa\u2019s staff dashboard (demonstration)';
    var had = renderDrawer(st);
    if (ui.drawerId && !had) { ui.drawerId = null; history.replaceState(null, '', '#' + ui.section); }
    layers();
    qsa('[data-keep]').forEach(function (el) { var kk = el.getAttribute('data-k'); if (Object.prototype.hasOwnProperty.call(keep, kk) && ui.keepFor === ui.section + '/' + ui.drawerId) el.value = keep[kk]; });
    ui.keepFor = ui.section + '/' + ui.drawerId;
    qsa('[data-sc]').forEach(function (el) { var v = sc[el.getAttribute('data-sc')]; if (v) { el.scrollLeft = v[0]; el.scrollTop = v[1]; } });
    if (k) { var el = byKey(k); if (el && el !== document.activeElement) { el.focus({ preventScroll: true }); if (sel) { try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text field */ } } } }
  }
  function softRefresh() {
    var st = OX.load(); chrome(st);
    if (ui.section === 'content') { var pv = byId('ad-pv'); if (pv) pv.innerHTML = contentPreview(st); }
  }
  OX.on(function () { if (soft) softRefresh(); else render(); });

  /* ================= layers: nav drawer, record drawer, dialog ================= */
  var dlg = null, mqNav = window.matchMedia('(max-width: 939px)');
  function layers() {
    var drawerOpen = !!drawerRoot.firstChild;
    app.inert = !!(dlg || drawerOpen);
    drawerRoot.inert = !!dlg;
    main.inert = ui.navOpen; topBar.inert = ui.navOpen;
    navScrim.hidden = !ui.navOpen;
    document.body.classList.toggle('ad-nav-open', ui.navOpen);
    document.body.classList.toggle('ad-lock', !!(dlg || drawerOpen || ui.navOpen));
    menuBtn.setAttribute('aria-expanded', String(ui.navOpen));
  }
  function refocus(k) {
    var el = byKey(k) || (ui.drawerId ? drawerRoot.querySelector('[data-k="drawer-close"]') : null) || byId('ad-h1');
    if (el) el.focus({ preventScroll: true });
  }
  function openNav() { ui.navOpen = true; layers(); var c = side.querySelector('[aria-current="page"]') || side.querySelector('a,button'); if (c) c.focus(); }
  function closeNav(returnFocus) { if (!ui.navOpen) return; ui.navOpen = false; layers(); if (returnFocus) menuBtn.focus(); }
  function closeDrawer() { if (ui.drawerId) location.hash = '#' + ui.section; }

  function fieldHtml(f, i) {
    var id = 'ad-df' + i, v = f.value == null ? '' : f.value, inp;
    if (f.type === 'checks') return '<fieldset class="ad-field"><legend class="ad-label">' + E(f.label) + '</legend><div class="ad-checks">' + f.options.map(function (o) { return '<label class="ad-check"><input type="checkbox" name="' + f.name + '" value="' + E(o[0]) + '"' + (v.indexOf(o[0]) >= 0 ? ' checked' : '') + '>' + E(o[1]) + '</label>'; }).join('') + '</div></fieldset>';
    if (f.type === 'select') inp = '<select class="ad-select" id="' + id + '" name="' + f.name + '">' + f.options.map(function (o) { return '<option value="' + E(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select>';
    else if (f.type === 'textarea') inp = '<textarea class="ad-textarea" id="' + id + '" name="' + f.name + '" rows="' + (f.rows || 3) + '">' + E(v) + '</textarea>';
    else inp = '<input class="ad-input" id="' + id + '" name="' + f.name + '" type="' + (f.type || 'text') + '" value="' + E(v) + '"' + (f.type === 'number' ? ' min="0" inputmode="numeric"' : '') + ' autocomplete="off">';
    return '<div class="ad-field"><label class="ad-label" for="' + id + '">' + E(f.label) + (f.required ? '' : ' <span class="ad-muted">(optional)</span>') + '</label>' + inp + (f.hint ? '<span class="ad-hint">' + E(f.hint) + '</span>' : '') + '</div>';
  }
  /* o: { title, html, fields, ok, cancel, danger, wide, onOk(values) -> error text or nothing, extra:[{label, danger, fn}] } */
  function dialog(o) {
    o.opener = o.opener || (dlg ? dlg.opener : focusKey());
    dlg = o;
    var fields = (o.fields || []).map(fieldHtml).join(''), plain = !o.fields && o.ok;
    dialogRoot.innerHTML = '<div class="ad-dialog-wrap"><div class="ad-scrim" data-act="dlg-cancel"></div><form class="ad-dialog' + (o.wide ? ' ad-dialog--wide' : '') + '" role="' + (plain ? 'alertdialog' : 'dialog') + '" aria-modal="true" aria-labelledby="ad-dlg-t"' + (o.html ? ' aria-describedby="ad-dlg-d"' : '') + ' novalidate>' +
      '<h2 id="ad-dlg-t" tabindex="-1">' + E(o.title) + '</h2>' + (o.html ? '<div id="ad-dlg-d">' + o.html + '</div>' : '') + (fields ? '<div class="ad-dialog-fields">' + fields + '</div>' : '') + '<div class="ad-dialog-err" role="alert" hidden></div><div class="ad-dialog-actions">' +
      (o.extra || []).map(function (x, i) { return '<button type="button" class="ad-btn' + (x.danger ? ' ad-btn--danger' : '') + '" data-act="dlg-extra" data-i="' + i + '" data-dlg="x' + i + '">' + E(x.label) + '</button>'; }).join('') +
      '<button type="button" class="ad-btn" data-act="dlg-cancel" data-dlg="cancel">' + E(o.cancel || 'Cancel') + '</button>' + (o.ok ? '<button type="submit" class="ad-btn ' + (o.danger ? 'ad-btn--danger' : 'ad-btn--primary') + '" data-dlg="ok">' + E(o.ok) + '</button>' : '') + '</div></form></div>';
    layers();
    var first = dialogRoot.querySelector('.ad-dialog-fields input, .ad-dialog-fields select, .ad-dialog-fields textarea') || dialogRoot.querySelector(o.danger || !o.ok ? '[data-dlg="cancel"]' : '[data-dlg="ok"]');
    first.focus();
  }
  function closeDialog() { if (!dlg) return; var k = dlg.opener; dlg = null; dialogRoot.innerHTML = ''; layers(); refocus(k); }
  function ask(title, text, ok, fn, danger) { dialog({ title: title, html: '<p class="ad-dialog-intro">' + text + '</p>', ok: ok, danger: danger !== false, onOk: fn }); }
  dialogRoot.addEventListener('submit', function (e) {
    e.preventDefault(); if (!dlg) return;
    var form = e.target, vals = {}, err = '';
    (dlg.fields || []).forEach(function (f) {
      if (f.type === 'checks') { vals[f.name] = qsa('input[name="' + f.name + '"]:checked', form).map(function (x) { return x.value; }); return; }
      var el = form.elements[f.name], v = el.value.trim(), bad = '';
      vals[f.name] = v;
      if (f.required && !v) bad = f.label + ' is needed.';
      else if (v && f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) bad = 'Enter a full email address, like name@example.com.';
      else if (v && f.type === 'number' && (!isFinite(+v) || +v < 0)) bad = f.label + ' must be a number, 0 or more.';
      if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
      if (bad && !err) { err = bad; el.focus(); }
    });
    if (!err && dlg.onOk) err = dlg.onOk(vals) || '';
    if (err) { var box = form.querySelector('.ad-dialog-err'); box.textContent = err; box.hidden = false; } else closeDialog();
  });

  function toast(msg) {
    var el = document.createElement('div'); el.className = 'ad-toast';
    el.innerHTML = '<p>' + E(msg) + '</p><button type="button" data-act="toast-x" aria-label="Dismiss this message">' + icon('close', 1) + '</button>';
    toasts.appendChild(el);
    while (toasts.children.length > 3) toasts.removeChild(toasts.firstChild);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 7000);
  }

  /* ================= actions ================= */
  var ACT = {}, FORMS = {};
  ACT['nav-open'] = function () { openNav(); };
  ACT['nav-close'] = function () { closeNav(true); };
  ACT['drawer-close'] = function () { closeDrawer(); };
  ACT['dlg-cancel'] = function () { closeDialog(); };
  ACT['dlg-extra'] = function (el) { dlg.extra[+el.dataset.i].fn(); };
  ACT['toast-x'] = function (el) { var t = el.closest('.ad-toast'); if (t) t.parentNode.removeChild(t); };
  ACT.ui = function (el) { var p = el.dataset.p, v = el.dataset.v; setPath(ui, p, v === 'toggle' ? !getPath(ui, p) : v); render(); };
  ACT.set = function (el) { var p = el.dataset.p, v = el.dataset.v; commit(function (s) { setPath(s, p, v); }); };
  ACT.flip = function (el) { var p = el.dataset.p; commit(function (s) { setPath(s, p, !getPath(s, p)); }); };
  ACT.mv = function (el) { var p = el.dataset.p, i = +el.dataset.i, d = +el.dataset.d; commit(function (s) { var a = getPath(s, p), j = i + d; if (j < 0 || j >= a.length) return; var x = a.splice(i, 1)[0]; a.splice(j, 0, x); }); };
  ACT.front = function (el) { var p = el.dataset.p, i = +el.dataset.i; commit(function (s) { var a = getPath(s, p); a.unshift(a.splice(i, 1)[0]); }); toast('Moved to the front of the gallery draft.'); };
  ACT.rm = function (el) {
    var p = el.dataset.p, i = +el.dataset.i, name = el.dataset.c || 'this item', isDraft = p.indexOf('draft.') === 0;
    ask('Remove ' + name + '?', E(name) + ' will be removed from ' + (isDraft ? 'your draft. The website keeps showing it until you publish.' : 'this list.'), 'Remove', function () { commit(function (s) { getPath(s, p).splice(i, 1); }); });
  };
  ACT['row-add'] = function (el) {
    var p = el.dataset.p;
    dialog({ title: 'Add a row of hours', ok: 'Add to draft', fields: [{ name: 'days', label: 'Days', required: true, hint: 'For example: Saturday, December 26th' }, { name: 'time', label: 'Hours', required: true, hint: 'For example: 11am to 2pm, or CLOSED' }],
      onOk: function (v) { commit(function (s) { getPath(s, p).push({ days: v.days, time: v.time }); }); } });
  };
  ACT.reset = function () {
    closeNav(false);
    ask('Reset the demonstration data?', 'Every inquiry, note, setting and draft goes back to the starting sample data, and the demonstration website returns to its original content. This only affects this browser.', 'Reset demo data', function () {
      ui.inq = { q: '', rush: false, wedding: false, site: false, view: ui.inq.view }; ui.leads = { catering: { q: '', status: '' }, event: { q: '', status: '' } }; ui.cust.q = ''; ui.keepFor = null;
      OX.reset(); toast('The demonstration data was reset to the starting sample.');
    });
  };
  ACT['publish-open'] = function (el, e) {
    if (e) e.preventDefault();
    var st = OX.load(), p = OX.pending();
    var when = st.publishedAt ? 'Last published ' + stamp(st.publishedAt) + '.' : 'Nothing has been published in this demonstration yet.';
    if (!p.length) { dialog({ title: 'Nothing to publish', html: '<p class="ad-dialog-intro">The website matches your drafts. ' + E(when) + '</p><p class="ad-hint">Edit the menu, flavors, pricing, galleries or website content and the changes will wait here until you publish them.</p>', cancel: 'Close' }); return; }
    dialog({ title: 'Publish website changes', html: '<p class="ad-dialog-intro">' + (p.length === 1 ? 'This section has' : 'These ' + p.length + ' sections have') + ' draft changes that the website does not show yet.</p><ul class="ad-publist">' + p.map(function (x) { return '<li>' + E(x.label) + '</li>'; }).join('') + '</ul><p class="ad-hint">Publishing copies your drafts to the demonstration website in this browser. Keep the website open in another tab to watch it change. ' + E(when) + '</p>',
      ok: 'Publish ' + plural(p.length, 'section'), cancel: 'Not now',
      extra: [{ label: 'Discard drafts', danger: true, fn: function () {
        ask('Discard every draft change?', 'Your unpublished edits to ' + E(p.map(function (x) { return x.label; }).join(', ')) + ' will be thrown away and the drafts will match the website again.', 'Discard drafts', function () { OX.discard(); toast('Draft changes discarded. Your drafts match the website again.'); });
      } }],
      onOk: function () { var done = OX.publish(); toast('Published ' + plural(done.length, 'section') + ' to the demonstration website: ' + done.map(function (x) { return x.label; }).join(', ') + '.'); } });
  };
  ACT.status = function (el) {
    var id = el.dataset.id, v = el.dataset.v, st = OX.load(), q = findInq(st, id); if (!q || q.status === v) return;
    var top = st.outbox[0]; OX.setStatus(id, v);
    var now = OX.load().outbox[0], mailed = now !== top && now && now.kind === 'customer';
    toast(id + ' moved to ' + v + '.' + (mailed ? ' A simulated customer email was logged in the outbox. Nothing was actually sent.' : ''));
  };
  ACT['photo-view'] = function (el) {
    var q = findInq(OX.load(), el.dataset.id), i = +el.dataset.i; if (!q || !q.photos || !q.photos[i]) return; var src = photoSrc(q.photos[i]);
    dialog({ title: 'Inspiration photo ' + (i + 1) + ' of ' + q.photos.length + ', ' + q.id, wide: true, cancel: 'Close', html: '<img class="ad-light" src="' + E(OX.img(src)) + '" alt="Inspiration photo attached to inquiry ' + E(q.id) + ' by ' + E(custName(q)) + '"><p class="ad-hint" style="margin-top:10px">' + (/^data:/.test(src) ? 'Uploaded by the customer in the cake builder.' : 'Chosen by the customer from the website gallery.') + '</p>' });
  };
  ACT['photo-rm'] = function (el) {
    var id = el.dataset.id, i = +el.dataset.i;
    ask('Remove this photo?', 'The photo will be removed from inquiry ' + E(id) + '. This cannot be undone.', 'Remove photo', function () { commit(function (s) { var q = findInq(s, id); if (q && q.photos) { q.photos.splice(i, 1); logTo(s, 'Inspiration photo removed from ' + id); } }); toast('Photo removed from ' + id + '.'); });
  };
  ACT['cal-step'] = function (el) {
    var d = +el.dataset.d, c = ui.cal, t = today();
    if (!d) { c.ym = null; c.wk = null; }
    else if (c.mode === 'month') { var ym = c.ym || (t.getFullYear() + '-' + pad2(t.getMonth() + 1)), nd = new Date(+ym.slice(0, 4), +ym.slice(5) - 1 + d, 1); c.ym = nd.getFullYear() + '-' + pad2(nd.getMonth() + 1); }
    else c.wk = OX.iso(OX.addDays(OX.parse(c.wk || OX.iso(mondayOf(t))), d * 7));
    render();
  };
  ACT['consult-set'] = function (el) {
    var id = el.dataset.id, v = el.dataset.v, mailed = false;
    function go() {
      commit(function (s) {
        var c = findConsult(s, id); if (!c || c.status === v) return;
        c.status = v; logTo(s, 'Consultation ' + id + ' marked ' + v.toLowerCase());
        if (v === 'Confirmed' && s.notify.customer.confirmed && c.email) { mailTo(s, c.email, 'Your wedding cake consultation is confirmed (' + id + ')', 'customer'); mailed = true; }
      });
      toast('Consultation ' + id + ' is now ' + v.toLowerCase() + '.' + (mailed ? ' A simulated customer email was logged in the outbox. Nothing was actually sent.' : ''));
    }
    if (v === 'Cancelled') ask('Cancel this consultation?', 'The slot will open up again for another couple. The consultation stays on record as cancelled.', 'Cancel consultation', go); else go();
  };
  ACT['consult-move'] = function (el) {
    var id = el.dataset.id, st = OX.load(), c = findConsult(st, id), open = openSlots(st, id); if (!c) return;
    if (!open.length) { toast('There are no open slots in the next ten weeks.'); return; }
    dialog({ title: 'Reschedule ' + c.couple, html: '<p class="ad-dialog-intro">Currently ' + E(OX.fmtDate(c.date, true)) + ' at ' + E(c.time) + '. Choose another open slot.</p>', ok: 'Move consultation',
      fields: [{ name: 'slot', label: 'New slot', type: 'select', required: true, options: open, value: c.date + '|' + c.time }],
      onOk: function (v) { var p = v.slot.split('|'); commit(function (s) { var x = findConsult(s, id); x.date = p[0]; x.time = p[1]; logTo(s, 'Consultation ' + id + ' moved to ' + OX.fmtDate(p[0], true) + ' at ' + p[1]); }); toast('Consultation moved to ' + OX.fmtDate(p[0], true) + ' at ' + p[1] + '.'); } });
  };
  ACT['consult-add'] = function (el) {
    var st = OX.load(), open = openSlots(st);
    if (!open.length) { toast('There are no open slots in the next ten weeks.'); return; }
    dialog({ title: 'Add a consultation', html: '<p class="ad-dialog-intro">For a couple who called or stopped by. Consultations are with Diane Olexa.</p>', ok: 'Add consultation', wide: true,
      fields: [{ name: 'couple', label: 'Couple', required: true }, { name: 'slot', label: 'Slot', type: 'select', required: true, options: open, value: el.dataset.slot || open[0][0] },
        { name: 'status', label: 'Status', type: 'select', required: true, options: [['Confirmed', 'Confirmed'], ['Requested', 'Requested, not yet confirmed']], value: 'Confirmed' },
        { name: 'email', label: 'Email', type: 'email' }, { name: 'phone', label: 'Phone', type: 'tel' }, { name: 'weddingDate', label: 'Wedding date', type: 'date' }, { name: 'guests', label: 'Guests', type: 'number' }, { name: 'notes', label: 'Notes', type: 'textarea' }],
      onOk: function (v) {
        var p = v.slot.split('|'), id;
        if (slotTaken(OX.load(), p[0], p[1]).length) return 'That slot was just taken. Choose another.';
        commit(function (s) {
          id = 'WC-' + (s.seq.consult++);
          s.consults.push({ id: id, sample: false, byStaff: true, createdAt: new Date().toISOString(), date: p[0], time: p[1], couple: v.couple, email: v.email, phone: v.phone, weddingDate: v.weddingDate, guests: v.guests ? +v.guests : '', status: v.status, notes: v.notes });
          logTo(s, 'Consultation ' + id + ' added by staff for ' + OX.fmtDate(p[0], true) + ' at ' + p[1]);
        });
        toast('Consultation ' + id + ' added for ' + OX.fmtDate(p[0], true) + ' at ' + p[1] + '.');
      } });
  };
  ACT['menu-add'] = function (el) {
    var si = +el.dataset.i, sec0 = OX.load().draft.menu[si];
    dialog({ title: 'Add an item to ' + sec0.title, ok: 'Add item', fields: [{ name: 'name', label: 'Item name', required: true }, { name: 'price', label: 'Price', hint: 'Written the way it should read on the menu, for example 14.99' }, { name: 'desc', label: 'Description', type: 'textarea' }],
      onOk: function (v) { commit(function (s) { var m = s.draft.menu[si]; m.items.push({ name: v.name, price: v.price, desc: v.desc, on: true, id: m.id + '-n' + Date.now().toString(36) }); }); toast(v.name + ' added to your draft of ' + sec0.title + '. Publish to show it on the website.'); } });
  };
  ACT['gal-edit'] = function (el) {
    var key = ui.gal, i = +el.dataset.i, p = OX.load().draft.gallery[key][i], tags = galTags(key); if (!p) return;
    var fields = [{ name: 'alt', label: 'Description, read aloud by screen readers', type: 'textarea', rows: 2, required: true, value: p.alt }];
    if (tags) fields.push({ name: 'tags', label: 'Tags used by the gallery filters', type: 'checks', options: tags, value: p.tags || [] });
    dialog({ title: 'Photo ' + (i + 1) + ' details', wide: true, ok: 'Save to draft', html: '<img class="ad-light" style="max-height:38vh" src="' + E(OX.img(p.lg || p.src)) + '" alt="' + E(p.alt) + '">', fields: fields,
      onOk: function (v) { commit(function (s) { var x = s.draft.gallery[key][i]; x.alt = v.alt; if (tags) x.tags = v.tags; }); } });
  };

  FORMS['note-add'] = function (form) {
    var id = form.dataset.id, ta = form.elements.note, text = ta.value.trim(); if (!text) { ta.focus(); return; }
    ta.value = '';
    commit(function (s) { var q = findInq(s, id); if (!q) return; q.notes = q.notes || []; q.notes.push({ at: new Date().toISOString(), text: text }); });
    toast('Note added to ' + id + '.');
  };
  FORMS['quote-save'] = function (form) { saveQuote(form, true); };
  function saveQuote(form, loud) {
    var id = form.dataset.id, inp = form.elements.quote, raw = inp.value.trim(), v = raw === '' ? null : Number(raw);
    if (raw !== '' && (!isFinite(v) || v < 0)) { invalid(inp, 'Enter the quote as a number, 0 or more.'); return; }
    if (raw === '' && inp.validity && inp.validity.badInput) { invalid(inp, 'Enter the quote as a number, 0 or more.'); return; }
    valid(inp);
    var q = findInq(OX.load(), id); if (!q) return; var was = typeof q.quote === 'number' ? q.quote : null; if (was === v) return;
    commit(function (s) { findInq(s, id).quote = v; logTo(s, v === null ? 'Quote cleared on ' + id : id + ' quoted at ' + OX.money(v)); }, !loud);
    if (loud) toast(v === null ? 'Quote cleared on ' + id + '.' : 'Quote of ' + OX.money(v) + ' saved on ' + id + '.');
  }
  FORMS['consult-notes'] = function (form) { var id = form.dataset.id, text = form.elements.notes.value.trim(); commit(function (s) { var c = findConsult(s, id); if (c) c.notes = text; }); toast('Notes saved on ' + id + '.'); };
  FORMS['cust-note'] = function (form) { var key = form.dataset.key, text = form.elements.note.value.trim(); commit(function (s) { s.customerNotes = s.customerNotes || {}; if (text) s.customerNotes[key] = text; else delete s.customerNotes[key]; }); toast('Customer note saved.'); };
  FORMS['flavor-add'] = function (form) {
    var inp = form.elements.name, name = inp.value.trim(), type = form.elements.type.value, d = OX.load().draft.flavors;
    if (!name) { invalid(inp, 'Give the flavor a name.'); inp.focus(); return; }
    if (d.some(function (f) { return f.name.toLowerCase() === name.toLowerCase(); })) { invalid(inp, 'That flavor is already on the list.'); inp.focus(); return; }
    inp.value = '';
    commit(function (s) { var id = slug(name) || 'flavor', n = 1, base = id; while (s.draft.flavors.some(function (f) { return f.id === id; })) id = base + '-' + (++n); s.draft.flavors.push({ id: id, name: name, type: type, on: true }); });
    toast(name + ' added to your draft. Publish to offer it in the cake builder.');
  };

  /* ================= field validation + binding ================= */
  function invalid(el, msg) {
    el.setAttribute('aria-invalid', 'true');
    var host = el.closest('.ad-field') || el.parentNode, err = host.querySelector('.ad-err');
    if (!err) { err = document.createElement('span'); err.className = 'ad-err'; err.id = (el.id || nid()) + '-err'; err.setAttribute('role', 'alert'); host.appendChild(err); }
    err.textContent = msg; el.setAttribute('aria-describedby', err.id);
  }
  function valid(el) { if (!el.hasAttribute('aria-invalid')) return; el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); var host = el.closest('.ad-field') || el.parentNode, err = host.querySelector('.ad-err'); if (err) err.parentNode.removeChild(err); }
  function onBind(el) {
    var path = el.dataset.bind, v, hard = false;
    if (el.type === 'checkbox') { v = el.checked; hard = true; }
    else if (el.dataset.num) {
      var raw = el.value.trim(); v = Number(raw);
      if (raw === '' || !isFinite(v) || v < 0) { invalid(el, 'Enter a number, 0 or more. Not saved.'); return; }
      if (el.dataset.int && v % 1) { invalid(el, 'Enter a whole number. Not saved.'); return; }
    } else {
      v = el.value.trim(); hard = el.tagName === 'SELECT';
      if (el.dataset.req && !v) { invalid(el, 'This cannot be blank. Not saved.'); return; }
      if (el.dataset.email && !/^\S+@\S+\.\S+$/.test(v)) { invalid(el, 'Enter a full email address. Not saved.'); return; }
    }
    valid(el);
    if (same(getPath(OX.load(), path), v)) return;
    commit(function (s) { setPath(s, path, v); }, !hard);
    if (el.dataset.toast) toast(el.dataset.toast);
  }

  /* ================= events ================= */
  document.addEventListener('click', function (e) {
    var nav = e.target.closest && e.target.closest('.ad-nav-link'); if (nav) { closeNav(false); return; }
    var el = e.target.closest && e.target.closest('[data-act]'); if (!el) return;
    if (el.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
    var fn = ACT[el.dataset.act]; if (!fn) throw new Error('Dashboard: unknown action "' + el.dataset.act + '"');
    fn(el, e);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.dataset || !f.dataset.form) return;
    e.preventDefault(); var fn = FORMS[f.dataset.form]; if (!fn) throw new Error('Dashboard: unknown form "' + f.dataset.form + '"'); fn(f);
  });
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el.dataset) return;
    if (el.dataset.bind) { onBind(el); return; }
    if (el.dataset.ch === 'paid') { var id = el.dataset.id, v = el.checked; commit(function (s) { var q = findInq(s, id); if (q) { q.paid = v; logTo(s, id + ' marked ' + (v ? 'paid' : 'not paid')); } }); toast(id + ' marked ' + (v ? 'paid' : 'not paid') + '.'); return; }
    if (el.name === 'quote' && el.form && el.form.dataset.form === 'quote-save') saveQuote(el.form, false);
  });
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el.dataset || !el.dataset.in) return;
    setPath(ui, el.dataset.in, el.value); render();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (dlg) { e.preventDefault(); closeDialog(); } else if (ui.drawerId) { e.preventDefault(); closeDrawer(); } else if (ui.navOpen) { e.preventDefault(); closeNav(true); }
      return;
    }
    if (e.key !== 'Tab') return;
    var scope = dlg ? dialogRoot : drawerRoot.firstChild ? drawerRoot : (ui.navOpen ? side : null); if (!scope) return;
    var f = qsa('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]', scope).filter(function (x) { return x.offsetParent !== null || x === document.activeElement; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (e.shiftKey && (a === first || !scope.contains(a))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (a === last || !scope.contains(a))) { e.preventDefault(); first.focus(); }
  });
  if (mqNav.addEventListener) mqNav.addEventListener('change', function () { closeNav(false); });

  /* ================= routing ================= */
  function parseHash() {
    var raw = location.hash.replace(/^#/, ''), h; try { h = decodeURIComponent(raw); } catch (e) { h = raw; }
    var parts = h.split('/'), s = parts[0];
    return { section: SEC[s] ? s : 'overview', id: SEC[s] ? (parts.slice(1).join('/') || null) : null };
  }
  function route(first) {
    var p = parseHash(), changed = p.section !== ui.section, wasOpen = ui.drawerId, opening = p.id && p.id !== ui.drawerId;
    if (opening && !wasOpen) ui.opener = focusKey();
    if (dlg) { dlg = null; dialogRoot.innerHTML = ''; }
    ui.navOpen = false; ui.section = p.section; ui.drawerId = p.id;
    render();
    if (first === true) return;
    if (changed) window.scrollTo(0, 0);
    if (ui.drawerId && opening) { var h = byId('ad-drawer-h'); if (h) h.focus(); var b = drawerRoot.querySelector('.ad-drawer-body'); if (b) b.scrollTop = 0; }
    else if (!ui.drawerId && wasOpen && !changed) refocus(ui.opener);
    else if (changed && !ui.drawerId) { var h1 = byId('ad-h1'); if (h1) h1.focus({ preventScroll: true }); }
  }
  window.addEventListener('hashchange', function () { route(false); });
  route(true);
})();
