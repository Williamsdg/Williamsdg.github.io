/* Destin Marina concept: render functions shared by the static build and the browser. */
(function (root, factory) {
  var DMref = (typeof module === 'object' && module.exports) ? require('./data.js') : root.DM;
  var m = factory(DMref);
  if (typeof module === 'object' && module.exports) module.exports = m; else root.R = m;
})(typeof self !== 'undefined' ? self : this, function (DM) {
  'use strict';
  var TZ = 'America/Chicago';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtClock(ts) { return new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ }); }
  function fmtDay(ts) { return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: TZ }); }
  function dayKey(ts) { return new Date(ts).toLocaleDateString('en-CA', { timeZone: TZ }); }
  function stamp(ts, now) {
    now = now || Date.now();
    if (dayKey(ts) === dayKey(now)) return 'today at ' + fmtClock(ts);
    if (dayKey(ts) === dayKey(now - 86400000)) return 'yesterday at ' + fmtClock(ts);
    return fmtDay(ts);
  }
  function timeTag(ts, prefix) { return '<time datetime="' + new Date(ts).toISOString() + '">' + (prefix || '') + esc(stamp(ts)) + '</time>'; }
  function h12(hhmm) {
    var p = String(hhmm || '').split(':'), h = +p[0], m = +p[1] || 0;
    if (isNaN(h)) return '';
    var ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
    return h + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + ap;
  }
  function money(n) { if (n === null || n === '' || n === undefined || isNaN(+n)) return ''; n = +n; return '$' + (n % 1 ? n.toFixed(2) : n.toFixed(0)); }
  function tel(phone) { return 'tel:+1' + String(phone).replace(/\D/g, ''); }
  function mapsUrl(b) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(b.name + ', ' + b.street + ', ' + b.city + ', ' + b.state + ' ' + b.zip); }

  /* ---------- icons (24px line) ---------- */
  var I = {
    ramp: '<path d="M2 17l12-5 2-4h4l1 4"/><path d="M2 20c2 0 2-1.4 4-1.4S8 20 10 20s2-1.4 4-1.4 2 1.4 4 1.4 2-1.4 4-1.4"/><path d="M14 12h7"/>',
    kayak: '<path d="M2 15c5 3 15 3 20 0-5-2-15-2-20 0z"/><path d="M6 6l12 14M4.5 4.5l2.5 2M17 19l2.5 2"/>',
    hook: '<path d="M2.5 12c3-5 9-6.5 13.5-3.5l5.5-4v15l-5.5-4C11.5 18.5 5.5 17 2.5 12z"/><circle cx="7.5" cy="11" r=".9"/><path d="M11.5 9.5c1 1.6 1 3.4 0 5"/>',
    fuel: '<path d="M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M3 21h12M6.5 7h5v4h-5z"/><path d="M14 11h2a2 2 0 012 2v4a1.5 1.5 0 003 0V9l-3-3"/>',
    slip: '<path d="M4 3v18M20 3v18M4 8h16"/><path d="M9 20c0-4 1-7 3-9 2 2 3 5 3 9z"/>',
    cooler: '<path d="M4 9h16v10a1 1 0 01-1 1H5a1 1 0 01-1-1zM3 6h18v3H3zM9 6V4h6v2M4 13h16"/>',
    ice: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 6l-2.5-2M12 6l2.5-2M12 18l-2.5 2M12 18l2.5 2"/>',
    shirt: '<path d="M8 3l-6 4 3 4 2-1v11h10V10l2 1 3-4-6-4c-1 2-7 2-8 0z"/>',
    phone: '<path d="M5 3.5h4l1.6 4.4-2.2 1.6a12.5 12.5 0 006.1 6.1l1.6-2.2 4.4 1.6v4A1.5 1.5 0 0119 20.5 16.5 16.5 0 013.5 5 1.5 1.5 0 015 3.5z"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    anchor: '<circle cx="12" cy="4.5" r="2"/><path d="M12 6.5V21M8 10h8M4 13c0 4.5 3.5 8 8 8s8-3.5 8-8l-2.5 1.5M4 13l2.5 1.5"/>',
    wind: '<path d="M3 9h11a3 3 0 10-3-3M3 14h15a3 3 0 11-3 3M3 19h7"/>',
    tide: '<path d="M2 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3.5 6.5l8.5 7 8.5-7"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    trailer: '<path d="M2 15h13l2-6h3M15 15h6M2 15v-3h11"/><circle cx="8" cy="17" r="2.2"/>',
    car: '<path d="M2.5 15v-3l2.4-.8L8 6.5h8.6l3.6 4.7 1.8.8v3h-1.6M9.4 15h5.2M2.5 15h1.9"/><circle cx="6.9" cy="15.4" r="2.2"/><circle cx="17.1" cy="15.4" r="2.2"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 13v6a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h6"/>'
  };
  function ico(k) { return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[k] || I.anchor) + '</svg>'; }

  /* ---------- bait illustrations (120 x 60 line drawings) ---------- */
  var ART = {
    shrimp: '<path d="M93 23C83 11 60 8 45 17 32 25 27 39 34 50"/><path d="M93 23c3 6 1 12-6 14-11-5-25-4-35 4-6 5-9 10-8 14"/><path d="M80 14l-4 19M68 11l-3 21M56 13l1 22M45 19l7 17M37 30l11 11"/><path d="M34 50l-9 4 9 2-3 5 9-5"/><circle cx="90" cy="24.5" r="1.5" fill="currentColor"/><path d="M94 22l15-7M97 25c8 0 15 4 19 11M96 28c5 3 8 8 9 15"/><path d="M82 37l-2 7M75 37l-3 7M68 38l-4 7"/>',
    pinfish: '<path d="M10 31c9-15 33-21 57-14 9 3 16 7 22 13l15-13c-3 9-3 21 0 30L89 34c-6 6-13 10-22 12-24 6-48 0-57-15z"/><circle cx="23" cy="28" r="2.4"/><path d="M33 21c3 6 3 15 0 21M38 33c5 1 8 4 9 8"/><path d="M37 16l3-7 4 6 4-7 4 6 4-6 4 6 4-5 3 6"/><path d="M46 19v24M56 17v28M66 18v26M76 22v19" stroke-dasharray="3 3"/>',
    minnow: '<path d="M8 30c9-9 31-13 57-10 10 1 18 4 24 8 5-4 11-7 18-8-4 6-4 14 0 20-7-1-13-4-18-8-6 4-14 7-24 8-26 3-48-1-57-10z"/><circle cx="20" cy="28" r="2.2"/><path d="M29 22c3 5 3 11 0 16"/><path d="M58 20c4-6 11-7 17-4l-2 6M60 40c4 5 10 6 15 4l-2-5"/><path d="M38 30h44" stroke-dasharray="2 4"/>',
    cigar: '<path d="M5 30c10-7 35-10 64-8 12 1 22 3 30 6l14-11c-3 7-3 19 0 26L99 32c-8 3-18 5-30 6-29 2-54-1-64-8z"/><circle cx="16" cy="28.5" r="2"/><path d="M25 24c2 4 2 8 0 12M30 30h64"/><path d="M52 21l5-6 8 6M72 22l3-3 3 3.5M72 38l3 3 3-3.5"/>',
    mullet: '<path d="M6 30c1-6 7-10 15-11 22-3 44-2 60 4 4 2 8 4 11 7l14-12c-3 8-3 16 0 24L92 30c-3 3-7 5-11 7-16 6-38 7-60 4-8-1-14-5-15-11z"/><circle cx="16" cy="27" r="2.2"/><path d="M26 20c3 6 3 14 0 20"/><path d="M40 18l3-6 6 6M62 19l3-6 7 7M56 41l4 5 6-5M30 33c4 0 7 3 8 6"/>',
    bonito: '<path d="M4 30C16 18 43 12 71 18c9 2 17 5 23 10l15-17c-4 10-4 28 0 38L94 32c-6 5-14 8-23 10-28 6-55 0-67-12z"/><circle cx="17" cy="28" r="2.4"/><path d="M27 21c3 6 3 12 0 18"/><path d="M40 16l7-9 6 9M82 22l3-3 2 4M88 24l3-3 2 4M82 38l3 3 2-4M88 36l3 3 2-4M36 35c5 0 9 3 10 7"/><path d="M36 21l40 1M40 25l42 1M46 29l38 1"/>',
    squid: '<path d="M16 30c0-8 6-13 14-13h38c5 0 8 5 8 13s-3 13-8 13H30c-8 0-14-5-14-13z"/><path d="M22 20L6 12c0 7 3 13 10 18M22 40L6 48c0-7 3-13 10-18"/><path d="M76 22c6 0 10 3 10 8s-4 8-10 8"/><circle cx="81" cy="30" r="2.2"/><path d="M86 25c10-4 19-4 29-1M86 28c11-2 21-1 30 3M86 32c11 2 21 1 30-3M86 35c10 4 19 4 29 1"/><path d="M30 25h30M30 35h30" stroke-dasharray="2 5"/>',
    fiddler: '<path d="M38 27h38l7 13c-9 6-43 6-52 0z"/><path d="M49 27v-9M66 27v-9"/><circle cx="49" cy="16" r="2"/><circle cx="66" cy="16" r="2"/><path d="M83 34c11-1 20-9 21-20 7 7 8 18 1 26-5 6-13 7-22 3"/><path d="M104 14c-8 5-10 13-6 20"/><path d="M38 33c-6 0-11-3-13-8l-5-3M25 25l-6 2"/><path d="M40 42l-13 6-4 8M47 45l-9 7-2 7M68 45l9 7 2 7M75 42l13 6 4 8"/>',
    chum: '<path d="M28 22h54l12 9v20H40l-12-9z"/><path d="M28 22l12 9h54M40 31v20"/><path d="M52 41c4-4 12-5 18-1l5-4v10l-5-4c-6 4-14 3-18-1z"/><path d="M36 15c0-3 2-4 2-7M50 13c0-3 2-4 2-7M64 15c0-3 2-4 2-7"/>',
    fish: '<path d="M8 30c9-13 33-18 57-12 9 2 16 6 22 12l16-13c-4 8-4 18 0 26L87 30c-6 6-13 10-22 12-24 6-48 1-57-12z"/><circle cx="21" cy="27.5" r="2.3"/><path d="M31 21c3 6 3 12 0 18M44 18l6-7 9 7"/>'
  };
  function art(key, img, alt) {
    if (img) return '<img class="bait-photo" src="' + esc(img) + '" alt="' + esc(alt || '') + '">';
    return '<svg class="bait-art" viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ART[key] || ART.fish) + '</svg>';
  }

  /* ---------- status pennants: shape + colour + text, never colour alone ---------- */
  var PENNANT = {
    in: '<path d="M2 1v16"/><path class="f" d="M2 2l15 4.5L2 11z"/>',
    limited: '<path d="M2 1v16"/><path d="M2 2l15 4.5L2 11z"/><path class="f" d="M2 2l7.5 2.250v4.5L2 11z"/>',
    out: '<path d="M2 1v16"/><path d="M2 2h14l-4 4.5 4 4.5H2z"/><path d="M5 4.5l5 4M10 4.5l-5 4"/>',
    seasonal: '<path d="M2 1v16"/><path d="M2 2l15 4.5L2 11z" stroke-dasharray="2.2 2"/>',
    soon: '<path d="M2 1v16"/><path d="M2 2l15 4.5L2 11z"/><circle class="f" cx="6.5" cy="6.5" r="1.6"/>'
  };
  function flag(status, long) {
    var st = DM.STATUSES[status] || DM.STATUSES.in;
    return '<span class="flag flag-' + esc(status) + '"><svg viewBox="0 0 19 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + (PENNANT[status] || PENNANT.in) + '</svg>' + esc(long ? st.label : st.short) + '</span>';
  }

  /* ---------- hours ---------- */
  function nowParts(now) {
    var d = new Date(now || Date.now());
    var f = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', hour: 'numeric', minute: 'numeric', hour12: false, month: '2-digit', day: '2-digit' }).formatToParts(d);
    var o = {}; f.forEach(function (p) { o[p.type] = p.value; });
    return { dow: DM.DAYS.indexOf(o.weekday), mins: (+o.hour % 24) * 60 + +o.minute, md: o.month + '-' + o.day };
  }
  function mins(hhmm) { var p = String(hhmm).split(':'); return +p[0] * 60 + (+p[1] || 0); }
  function todayHours(s, now) {
    var np = nowParts(now);
    var season = (s.hours.seasons || []).filter(function (x) { return x.active; })[0];
    var d = s.hours.days[np.dow] || { closed: true };
    var open = season ? season.open : d.open, close = season ? season.close : d.close;
    var closed = !season && d.closed;
    var isOpen = !closed && np.mins >= mins(open) && np.mins < mins(close);
    return { dow: np.dow, closed: closed, open: open, close: close, isOpen: isOpen, season: season, text: closed ? 'Closed today' : h12(open) + ' to ' + h12(close) };
  }
  function hoursLine(s) {
    var t = todayHours(s);
    return '<span class="hours-line">' + ico('clock') + '<span>Today: ' + esc(t.text) + (t.season ? ' (' + esc(t.season.name) + ')' : '') + '</span></span>' + sampleNote(s);
  }
  function sampleNote(s) { return s.hours.sample ? '<span class="sample-note">Sample hours for this concept. Call to confirm.</span>' : ''; }
  function hoursTable(s) {
    var t = todayHours(s);
    var season = t.season;
    var rows = DM.DAYS.map(function (name, i) {
      var d = s.hours.days[i];
      var txt = season ? h12(season.open) + ' to ' + h12(season.close) : (d.closed ? 'Closed' : h12(d.open) + ' to ' + h12(d.close));
      return '<tr' + (i === t.dow ? ' class="is-today"' : '') + '><th scope="row">' + name + (i === t.dow ? ' <span class="today-tag">today</span>' : '') + '</th><td>' + esc(txt) + '</td></tr>';
    }).join('');
    return '<table class="hours-table"><caption class="sr">Operating hours' + (season ? ', ' + esc(season.name) : '') + '</caption><tbody>' + rows + '</tbody></table>' +
      (season ? '<p class="fine">' + esc(season.name) + ' hours are in effect.</p>' : '') + sampleNote(s);
  }

  /* ---------- status ---------- */
  function effLaunch(s) { return s.status.closure.active ? 'closed' : s.status.launch; }
  function baitCounts(s) {
    var c = { in: 0, limited: 0, out: 0, seasonal: 0, soon: 0, visible: 0, low: 0 };
    s.bait.forEach(function (b) {
      if (b.hidden) return;
      c.visible++; c[b.status] = (c[b.status] || 0) + 1;
    });
    s.bait.forEach(function (b) { if (!b.hidden && (b.status === 'in' || b.status === 'limited') && b.qty <= b.low) c.low++; });
    return c;
  }
  function lastBaitUpdate(s) { return s.bait.reduce(function (m, b) { return Math.max(m, b.updatedAt || 0); }, 0); }
  function lastUpdate(s) { return Math.max(lastBaitUpdate(s), s.status.updatedAt || 0); }
  function statusBar(s) {
    var c = baitCounts(s), L = effLaunch(s), M = s.status.marina;
    var bait = c.in + ' in stock' + (c.limited ? ', ' + c.limited + ' limited' : '') + (c.out ? ', ' + c.out + ' sold out' : '');
    return '<div class="sb-item"><span class="dot dot-' + esc(M) + '" aria-hidden="true"></span><div><span class="sb-k">Marina</span><strong>' + esc(DM.MARINA[M]) + '</strong>' + (s.status.marinaNote ? '<span class="sb-n">' + esc(s.status.marinaNote) + '</span>' : '') + '</div></div>' +
      '<div class="sb-item"><span class="dot dot-' + (L === 'busy' ? 'limited' : L) + '" aria-hidden="true"></span><div><span class="sb-k">Boat launch</span><strong>' + esc(DM.LAUNCH[L]) + '</strong>' + (s.status.launchNote && L !== 'closed' ? '<span class="sb-n">' + esc(s.status.launchNote) + '</span>' : '') + '</div></div>' +
      '<a class="sb-item sb-link" href="bait.html"><span class="sb-ico">' + ico('hook') + '</span><div><span class="sb-k">Bait board</span><strong>' + esc(bait) + '</strong></div></a>' +
      '<div class="sb-item sb-wx" data-wx="bar"><span class="sb-ico">' + ico('wind') + '</span><div><span class="sb-k">Weather</span><strong data-wx-line>Loading from the National Weather Service</strong></div></div>' +
      '<div class="sb-item sb-upd"><div><span class="sb-k">Last updated</span><strong>' + timeTag(lastUpdate(s)) + '</strong></div></div>';
  }
  function launchStatus(s) {
    var L = effLaunch(s), cl = s.status.closure;
    return '<div class="ls ls-' + esc(L) + '"><span class="dot dot-' + (L === 'busy' ? 'limited' : L) + '" aria-hidden="true"></span><div><strong>' + esc(DM.LAUNCH[L]) + '</strong>' +
      (cl.active && cl.message ? '<span>' + esc(cl.message) + '</span>' : (s.status.launchNote ? '<span>' + esc(s.status.launchNote) + '</span>' : '')) +
      '<span class="ls-t">Updated ' + timeTag(s.status.updatedAt) + '</span></div></div>';
  }
  /* Closure banner and published announcements, shown at the top of every page. */
  function notices(s) {
    var out = '', cl = s.status.closure, today = dayKey(Date.now());
    if (cl.active) out += '<div class="notice notice-closure" role="status"><strong>' + esc(cl.title || 'Boat launch closed') + '</strong><span>' + esc(cl.message || 'The boat launch is closed for now.') + (cl.until ? ' Expected to reopen ' + esc(cl.until) + '.' : '') + '</span></div>';
    if (s.status.marina === 'closed') out += '<div class="notice notice-closure" role="status"><strong>The marina is closed right now</strong><span>' + esc(s.status.marinaNote || 'Call ' + s.business.phone + ' for details.') + '</span></div>';
    var pr = s.content.promo;
    if (pr && pr.active && pr.title) out += '<div class="notice notice-promo"><strong>' + esc(pr.title) + '</strong><span>' + esc(pr.body) + '</span></div>';
    return out;
  }
  function announcements(s) {
    var today = dayKey(Date.now());
    var list = s.content.announcements.filter(function (a) { return a.published && (!a.start || a.start <= today) && (!a.end || a.end >= today); });
    if (!list.length) return '';
    return '<ul class="ann">' + list.map(function (a) { return '<li><strong>' + esc(a.title) + '</strong><span>' + esc(a.body) + '</span></li>'; }).join('') + '</ul>';
  }

  /* ---------- rates ---------- */
  var RATE_ICON = { r1: 'ramp', r2: 'kayak', r3: 'car' };
  function rates(s) {
    return '<ul class="rates">' + s.rates.map(function (r) {
      return '<li class="rate"><span class="rate-ico">' + ico(RATE_ICON[r.id] || (r.group === 'parking' ? 'car' : 'ramp')) + '</span><div class="rate-main"><h3>' + esc(r.name) + '</h3>' + (r.note ? '<p>' + esc(r.note) + '</p>' : '') + '</div><div class="rate-price"><span class="rate-num">' + (money(r.price) || 'Call') + '</span>' + (r.unit ? '<span class="rate-unit">' + esc(r.unit) + '</span>' : '') + '</div></li>';
    }).join('') + '</ul>';
  }
  function ratesGroup(s, group) {
    var list = s.rates.filter(function (r) { return r.group === group; });
    if (!list.length) return '<p class="fine">Call ' + esc(s.business.phone) + ' for current rates.</p>';
    return '<dl class="rate-dl">' + list.map(function (r) {
      return '<div><dt>' + esc(r.name) + (r.note ? '<small>' + esc(r.note) + '</small>' : '') + '</dt><dd><span class="rate-num">' + (money(r.price) || 'Call') + '</span>' + (r.unit ? '<span class="rate-unit">' + esc(r.unit) + '</span>' : '') + '</dd></div>';
    }).join('') + '</dl>';
  }
  function arrival(s) {
    return '<ol class="arrive">' + s.arrival.steps.filter(Boolean).map(function (t) { return '<li><span>' + esc(t) + '</span></li>'; }).join('') + '</ol>';
  }
  function payment(s) { return s.arrival.payment ? '<h3>Paying</h3><p>' + esc(s.arrival.payment) + '</p>' : ''; }

  /* ---------- bait ---------- */
  function priceLine(b) { var m = money(b.price); return m ? '<span class="bait-price"><strong>' + m + '</strong>' + (b.unit ? ' ' + esc(b.unit) : '') + '</span>' : ''; }
  function baitRow(b) {
    return '<li class="bait-row is-' + esc(b.status) + '" data-id="' + esc(b.id) + '">' +
      '<div class="bait-pic">' + art(b.art, b.img, b.name) + '</div>' +
      '<div class="bait-main"><h3>' + esc(b.name) + '</h3><p class="bait-meta"><span class="bait-cat">' + (b.category === 'live' ? 'Live' : 'Frozen') + '</span>' + priceLine(b) + '</p>' + (b.note ? '<p class="bait-note">' + esc(b.note) + '</p>' : '') + '</div>' +
      '<div class="bait-side">' + flag(b.status, true) + '<span class="bait-upd">Updated ' + timeTag(b.updatedAt) + '</span></div></li>';
  }
  function baitBoard(s, opt) {
    opt = opt || {};
    var q = (opt.q || '').trim().toLowerCase();
    var list = s.bait.filter(function (b) {
      if (b.hidden) return false;
      if (opt.cat && opt.cat !== 'all' && b.category !== opt.cat) return false;
      if (opt.status && opt.status !== 'all' && b.status !== opt.status) return false;
      if (q && (b.name + ' ' + b.note + ' ' + b.category).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (!list.length) return '<p class="empty">Nothing on the board matches that. Clear the search or pick another filter, or call ' + esc(s.business.phone) + ' and ask.</p>';
    var groups = [['live', 'Live bait'], ['frozen', 'Frozen bait']];
    return groups.map(function (g) {
      var items = list.filter(function (b) { return b.category === g[0]; });
      if (!items.length) return '';
      return '<section class="bait-group"><h2>' + g[1] + '<span>' + items.length + '</span></h2><ul class="bait-list">' + items.map(baitRow).join('') + '</ul></section>';
    }).join('');
  }
  function baitPreview(s) {
    var list = s.bait.filter(function (b) { return !b.hidden; });
    return '<ul class="bp">' + list.map(function (b) {
      return '<li class="bp-row is-' + esc(b.status) + '"><span class="bp-art">' + art(b.art, b.img, '') + '</span><span class="bp-name">' + esc(b.name) + '<small>' + (b.category === 'live' ? 'Live' : 'Frozen') + '</small></span>' + flag(b.status) + '</li>';
    }).join('') + '</ul><p class="bp-foot">Board updated ' + timeTag(lastBaitUpdate(s)) + '</p>';
  }
  function baitSummary(s) {
    var c = baitCounts(s);
    return '<span><strong>' + c.in + '</strong> in stock</span><span><strong>' + c.limited + '</strong> limited</span><span><strong>' + c.out + '</strong> sold out</span><span class="bs-upd">Updated ' + timeTag(lastBaitUpdate(s)) + '</span>';
  }

  /* ---------- store ---------- */
  var AVAIL = { in: 'In the store', low: 'Running low', out: 'Out for now' };
  function prodPrice(p) { return money(p.price); }
  function storeFeatured(s) {
    var list = s.products.filter(function (p) { return p.featured; });
    if (!list.length) return '';
    return '<ul class="feat">' + list.map(function (p) {
      return '<li><span class="feat-name">' + esc(p.name) + '</span>' + (p.seasonal ? '<span class="feat-tag">Seasonal</span>' : '') + (prodPrice(p) ? '<span class="feat-price">' + esc(prodPrice(p)) + '</span>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function storeCatalog(s, opt) {
    opt = opt || {};
    var q = (opt.q || '').trim().toLowerCase();
    var html = s.categories.map(function (c) {
      if (opt.cat && opt.cat !== 'all' && opt.cat !== c.id) return '';
      var items = s.products.filter(function (p) { return p.category === c.id && (!q || (p.name + ' ' + p.note).toLowerCase().indexOf(q) >= 0); });
      if (!items.length) return '';
      var photo = c.photo ? '<figure class="cat-photo"><img src="assets/img/' + esc(c.photo) + '.webp" alt="' + esc(c.name) + ' at the Destin Marina store" loading="lazy"></figure>' : '';
      return '<section class="cat' + (photo ? '' : ' cat-nophoto') + '" id="cat-' + esc(c.id) + '">' + photo + '<div class="cat-body"><h2>' + esc(c.name) + '</h2><p class="cat-blurb">' + esc(c.blurb) + '</p><ul class="prod-list">' + items.map(function (p) {
        var img = p.img ? '<img class="prod-img" src="' + esc(p.img) + '" alt="">' : '';
        return '<li class="prod prod-' + esc(p.avail) + '">' + img + '<div class="prod-main"><h3>' + esc(p.name) + (p.featured ? '<span class="prod-tag">Featured</span>' : '') + (p.seasonal ? '<span class="prod-tag">Seasonal</span>' : '') + '</h3>' + (p.note ? '<p>' + esc(p.note) + '</p>' : '') + '</div><div class="prod-side">' + (prodPrice(p) ? '<span class="prod-price">' + esc(prodPrice(p)) + '</span>' : '') + '<span class="prod-avail">' + AVAIL[p.avail] + '</span></div></li>';
      }).join('') + '</ul></div></section>';
    }).join('');
    return html || '<p class="empty">No products match that search. Clear it to see the whole store.</p>';
  }
  function storeHome(s) {
    return '<ul class="shelf">' + s.categories.map(function (c) {
      var names = s.products.filter(function (p) { return p.category === c.id; }).map(function (p) { return p.name; });
      if (!names.length) return '';
      return '<li><a href="store.html#cat-' + esc(c.id) + '"><strong>' + esc(c.name) + '</strong><span>' + esc(names.join(', ')) + '</span></a></li>';
    }).join('') + '</ul>';
  }

  /* ---------- content ---------- */
  function services(s) {
    return '<ul class="svc">' + s.content.services.map(function (v) {
      return '<li><span class="svc-ico">' + ico(v.icon) + '</span><div><h3>' + esc(v.title) + '</h3><p>' + esc(v.body) + '</p></div></li>';
    }).join('') + '</ul>';
  }
  function faqs(s, pages) {
    var list = s.content.faqs.filter(function (f) { return pages.indexOf(f.page) >= 0; });
    if (!list.length) return '';
    return '<div class="faq">' + list.map(function (f) { return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>'; }).join('') + '</div>';
  }
  function gallery(s) {
    return '<ul class="gal">' + s.content.gallery.filter(function (g) { return g.show; }).map(function (g) {
      return '<li><figure><img src="' + esc(g.src) + '" alt="' + esc(g.alt) + '" loading="lazy"><figcaption>' + esc(g.caption) + '</figcaption></figure></li>';
    }).join('') + '</ul>';
  }
  function links(s) {
    var groups = [];
    s.content.resources.forEach(function (l) { if (groups.indexOf(l.group) < 0) groups.push(l.group); });
    return groups.map(function (g) {
      return '<section class="lk"><h3>' + esc(g) + '</h3><ul>' + s.content.resources.filter(function (l) { return l.group === g; }).map(function (l) {
        return '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener"><span>' + esc(l.title) + '</span><small>' + esc(l.org) + '</small>' + ico('ext') + '</a></li>';
      }).join('') + '</ul></section>';
    }).join('');
  }
  function address(s) { var b = s.business; return esc(b.street) + '<br>' + esc(b.city) + ', ' + esc(b.state) + ' ' + esc(b.zip); }

  /* Plain-text values bound with data-t="key" */
  function text(s, key) {
    var b = s.business, t;
    switch (key) {
      case 'phone': return b.phone;
      case 'email': return b.email;
      case 'street': return b.street;
      case 'cityline': return b.city + ', ' + b.state + ' ' + b.zip;
      case 'hero.headline': return s.content.hero.headline;
      case 'hero.sub': return s.content.hero.sub;
      case 'today': t = todayHours(s); return t.text;
      case 'openNow': t = todayHours(s); return s.status.marina === 'closed' ? 'Closed right now' : (t.isOpen ? 'Open now' : 'Closed right now');
      case 'baitNotice': return s.baitNotice;
      case 'trailer': return s.arrival.trailer;
      default: return '';
    }
  }
  var regions = {
    statusBar: statusBar, notices: notices, announcements: announcements, hoursLine: hoursLine, hoursTable: hoursTable,
    launchStatus: launchStatus, rates: rates, arrival: arrival, payment: payment,
    ratesLaunch: function (s) { return ratesGroup(s, 'launch'); },
    ratesParking: function (s) { return ratesGroup(s, 'parking'); },
    baitPreview: baitPreview, baitSummary: baitSummary, storeFeatured: storeFeatured, storeHome: storeHome,
    services: services, gallery: gallery, links: links, address: address,
    faqLaunch: function (s) { return faqs(s, ['launch']); },
    faqBait: function (s) { return faqs(s, ['bait']); },
    faqAll: function (s) { return faqs(s, ['general', 'bait', 'launch']); },
    faqGeneral: function (s) { return faqs(s, ['general']); }
  };

  return { esc: esc, ico: ico, art: art, ART: ART, flag: flag, money: money, h12: h12, tel: tel, mapsUrl: mapsUrl, stamp: stamp, timeTag: timeTag, fmtClock: fmtClock, dayKey: dayKey,
    todayHours: todayHours, baitCounts: baitCounts, effLaunch: effLaunch, lastBaitUpdate: lastBaitUpdate,
    baitBoard: baitBoard, storeCatalog: storeCatalog, regions: regions, text: text, TZ: TZ };
});
