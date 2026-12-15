/* Cahaba Heights public site: core. Page bodies live in pages.js (window.PAGES). */
(function () {
  'use strict';
  var CH = window.CH, U = CH.util, esc = U.esc;
  var params = new URLSearchParams(location.search);
  var S = window.S = { params: params, preview: params.get('preview') === 'draft', page: document.body.getAttribute('data-page') || 'home', map: null };

  /* ---------- data access (what the public is allowed to see) ---------- */
  function vis(r) { return r.status === 'published' || (S.preview && r.status === 'draft'); }
  S.C = function () { return CH.content(S.preview ? 'draft' : 'published'); };
  S.settings = function () { return CH.db().settings || {}; };
  S.businesses = function () { return CH.list('businesses').filter(vis).slice().sort(function (a, b) { return a.name.replace(/^the /i, '').localeCompare(b.name.replace(/^the /i, '')); }); };
  S.biz = function (id) { var b = CH.find('businesses', id); return b && vis(b) ? b : null; };
  S.events = function () { return CH.list('events').filter(vis); };
  S.event = function (id) { var e = CH.find('events', id); return e && vis(e) ? e : null; };
  S.news = function () { return CH.list('news').filter(vis).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }); };
  S.gallery = function () { return CH.list('gallery').filter(vis); };
  S.promos = function (bizId) {
    var today = U.todayISO();
    return CH.list('promos').filter(function (p) {
      return p.status === 'published' && (!p.starts || p.starts <= today) && (!p.ends || p.ends >= today) && (!bizId || p.bizId === bizId) && S.biz(p.bizId);
    });
  };
  S.upcoming = function () {
    var now = new Date(), far = new Date(now.getFullYear() + 2, 0, 1), out = [];
    S.events().forEach(function (e) {
      var w = CH.eventWhen(e);
      if (w === 'tba') {
        var est = null;
        if (e.typicalMonth) { est = new Date(now.getFullYear(), e.typicalMonth - 1, 15); if (est < now) est = new Date(now.getFullYear() + 1, e.typicalMonth - 1, 15); }
        out.push({ ev: e, when: 'tba', at: null, est: est });
      }
      else if (w === 'upcoming') {
        var occ = CH.occurrences(e, new Date(now.getFullYear(), now.getMonth(), now.getDate()), far);
        out.push({ ev: e, when: 'upcoming', at: occ[0] || U.parse(e.start) });
      }
    });
    out.sort(function (a, b) {
      if (!!a.ev.sample !== !!b.ev.sample) return a.ev.sample ? 1 : -1;   /* demonstration entries last */
      if (!!a.at !== !!b.at) return a.at ? -1 : 1;           /* confirmed dates first */
      var x = a.at || a.est, y = b.at || b.est;
      if (!x && !y) return a.ev.name.localeCompare(b.ev.name); if (!x) return 1; if (!y) return -1;
      return (x - y) || a.ev.name.localeCompare(b.ev.name);
    });
    return out;
  };
  S.past = function () {
    return S.events().filter(function (e) { return CH.eventWhen(e) === 'past'; }).sort(function (a, b) { return String(b.start).localeCompare(String(a.start)); });
  };
  S.link = function (href) {
    if (!S.preview || /^(https?:|mailto:|tel:|#)/.test(href)) return href;
    var parts = href.split('#'), base = parts[0];
    return base + (base.indexOf('?') === -1 ? '?' : '&') + 'preview=draft' + (parts[1] ? '#' + parts[1] : '');
  };

  /* ---------- icons + illustration ---------- */
  var IC = {
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.500a3 3 0 016 0V8"/>',
    cup: '<path d="M5 10h11v4a5 5 0 01-5 5h-1a5 5 0 01-5-5v-4z"/><path d="M16 11h1.500a2.500 2.500 0 010 5H16M8 3.500v3M12 3.500v3"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14z"/><path d="M5 19l9-9"/>',
    mirror: '<circle cx="12" cy="9" r="6"/><path d="M12 15v6M8.500 21h7"/>',
    key: '<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M16 16l-2 2M19 19l-2 2"/>',
    house: '<path d="M4 11l8-7 8 7v9H4v-9z"/><path d="M10 20v-5h4v5"/>',
    kite: '<path d="M12 3l6 7-6 9-6-9 6-7z"/><path d="M12 3v16M6 10h12M12 19c0 1.500 2 1.500 2 3"/>',
    ticket: '<path d="M4 8h16v3a1.500 1.500 0 000 3v3H4v-3a1.500 1.500 0 000-3V8z"/><path d="M14 8v9"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    pin: '<path d="M12 21s7-6.200 7-11.500A7 7 0 005 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    phone: '<path d="M6 3h4l1.500 5-2.500 1.500a12 12 0 005.500 5.500L16 12.500l5 1.500v4a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.200 3 14.800 0 18M12 3c-3 3.200-3 14.800 0 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
    calendar: '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>',
    left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', down: '<path d="M2 3.500l4 4 4-4"/>',
    directions: '<path d="M12 2.500l9.500 9.500-9.500 9.500L2.500 12 12 2.500z"/><path d="M9 14v-2.500a1.500 1.500 0 011.500-1.500H15M13 8l2 2-2 2"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.600"/><circle cx="16.700" cy="7.300" r=".6" fill="currentColor"/>',
    facebook: '<path d="M14 21v-7h2.500l.5-3H14V9.200c0-1 .4-1.700 1.800-1.700H17V4.800c-.5-.1-1.300-.2-2.200-.2-2.400 0-3.800 1.400-3.800 4V11H8.500v3H11v7"/>',
    mail: '<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>', star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.900 6.800 19.600l1-5.800L3.500 9.700l5.900-.8L12 3.500z"/>',
    parking: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M10 17V8h3a2.500 2.500 0 010 5h-3"/>'
  };
  S.icon = function (name, size) {
    var vb = name === 'down' ? '0 0 12 12' : '0 0 24 24';
    return '<svg viewBox="' + vb + '" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[name] || '') + '</svg>';
  };
  /* The mark: a Cahaba lily inside a double ring. */
  S.crest = function () {
    var petals = '', stamens = '';
    for (var i = 0; i < 6; i++) {
      petals += '<path transform="rotate(' + (i * 60) + ' 32 32)" d="M32 32c2.600-5 2.600-13.500 0-20-2.600 6.500-2.600 15 0 20z"/>';
      stamens += '<path transform="rotate(' + (i * 60 + 30) + ' 32 32)" d="M32 26.500v-8"/><circle transform="rotate(' + (i * 60 + 30) + ' 32 32)" cx="32" cy="17.500" r="1" fill="currentColor" stroke="none"/>';
    }
    return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="30" stroke-width="1.500"/><circle cx="32" cy="32" r="26.500" stroke-width=".7"/>' +
      '<g stroke-width="1.150">' + petals + '</g><g stroke-width=".8">' + stamens + '</g>' +
      '<circle cx="32" cy="32" r="5.600" stroke-width="1.150" fill="var(--crest-fill,transparent)"/><circle cx="32" cy="32" r="1.300" fill="currentColor" stroke="none"/></svg>';
  };
  S.sprig = function () {
    return '<svg class="sprig" viewBox="0 0 92 18" fill="none" stroke="currentColor" stroke-width="1.200" stroke-linecap="round" aria-hidden="true"><path d="M2 9h32M58 9h32"/><path d="M46 2c2 2.500 2 11.500 0 14-2-2.500-2-11.500 0-14z"/><path d="M39 5c2.800 1 5.600 3.800 6.500 6.500M53 5c-2.800 1-5.600 3.800-6.500 6.500"/></svg>';
  };
  /* A drawn street elevation: storefronts, trees and the hills behind. Generic by design (not real buildings). */
  S.street = function () {
    var G = 168, o = '';
    function shop(x, w, h, opt) {
      opt = opt || {};
      var top = G - h, s = '<path class="st-fill" d="M' + x + ' ' + G + 'V' + top + 'H' + (x + w) + 'V' + G + '"/>';
      if (opt.roof === 'gable') s += '<path class="st-fill" d="M' + (x - 5) + ' ' + top + 'L' + (x + w / 2) + ' ' + (top - w * 0.28) + 'L' + (x + w + 5) + ' ' + top + '"/>';
      else if (opt.roof === 'step') s += '<path d="M' + (x + w * 0.25) + ' ' + top + 'v-10h' + (w * 0.5) + 'v10"/>';
      else if (opt.roof === 'arch') s += '<path d="M' + (x + w * 0.2) + ' ' + top + 'q' + (w * 0.3) + ' -22 ' + (w * 0.6) + ' 0"/>';
      else s += '<path d="M' + (x - 4) + ' ' + top + 'h' + (w + 8) + 'M' + (x - 4) + ' ' + (top + 5) + 'h' + (w + 8) + '"/>';
      var sfTop = G - 46, dw = 16, dx = opt.door === 'left' ? x + 10 : opt.door === 'right' ? x + w - 10 - dw : x + w / 2 - dw / 2;
      s += '<path d="M' + dx + ' ' + G + 'V' + (sfTop + 8) + 'h' + dw + 'V' + G + '"/><circle cx="' + (dx + dw - 4) + '" cy="' + (G - 18) + '" r=".9" fill="currentColor" stroke="none"/>';
      var a = x + 8, b = dx - 7;
      if (b - a > 16) s += '<path d="M' + a + ' ' + (G - 12) + 'V' + (sfTop + 8) + 'H' + b + 'V' + (G - 12) + 'Z' + (b - a > 34 ? 'M' + ((a + b) / 2) + ' ' + (sfTop + 8) + 'V' + (G - 12) : '') + '"/>';
      a = dx + dw + 7; b = x + w - 8;
      if (b - a > 16) s += '<path d="M' + a + ' ' + (G - 12) + 'V' + (sfTop + 8) + 'H' + b + 'V' + (G - 12) + 'Z' + (b - a > 34 ? 'M' + ((a + b) / 2) + ' ' + (sfTop + 8) + 'V' + (G - 12) : '') + '"/>';
      if (opt.awning) {
        var ax = x + 3, aw = w - 6, n = Math.max(4, Math.round(aw / 11)), sc = '';
        for (var i = 0; i < n; i++) sc += 'q' + (aw / n / 2) + ' 6 ' + (aw / n) + ' 0';
        s += '<path d="M' + (ax + 5) + ' ' + (sfTop - 8) + 'h' + (aw - 10) + 'l5 12h-' + aw + 'l5-12M' + ax + ' ' + (sfTop + 4) + sc + '"/>';
        if (opt.awning === 'stripe') for (var j = 1; j < n; j++) s += '<path d="M' + (ax + 5 + (aw - 10) / n * j) + ' ' + (sfTop - 8) + 'L' + (ax + aw / n * j) + ' ' + (sfTop + 4) + '" opacity=".6"/>';
      } else {
        s += '<path d="M' + (x + w * 0.2) + ' ' + (sfTop - 3) + 'h' + (w * 0.6) + 'v-10h-' + (w * 0.6) + 'z"/><path d="M' + (x + w * 0.3) + ' ' + (sfTop - 8) + 'h' + (w * 0.4) + '" opacity=".6"/>';
      }
      if (h > 92) {
        var k = Math.max(2, Math.floor(w / 30)), gap = w / (k + 1);
        for (var m = 1; m <= k; m++) {
          var wx = x + gap * m - 6, wy = top + 16;
          s += opt.win === 'arch'
            ? '<path d="M' + wx + ' ' + (wy + 22) + 'v-15a6 6 0 0112 0v15zM' + wx + ' ' + (wy + 11) + 'h12"/>'
            : '<path d="M' + wx + ' ' + wy + 'h12v22h-12zM' + wx + ' ' + (wy + 11) + 'h12M' + (wx + 6) + ' ' + wy + 'v22"/>';
        }
      }
      return s;
    }
    function tree(x, r, h) {
      var cy = G - h;
      return '<path d="M' + x + ' ' + G + 'V' + (cy + r * 0.5) + 'M' + x + ' ' + (cy + r * 1.1) + 'l' + (-r * 0.45) + ' ' + (-r * 0.5) + 'M' + x + ' ' + (cy + r * 0.9) + 'l' + (r * 0.4) + ' ' + (-r * 0.45) + '"/>' +
        '<path class="st-fill" d="M' + (x - r) + ' ' + (cy + r * 0.3) + 'a' + (r * 0.55) + ' ' + (r * 0.55) + ' 0 01' + (r * 0.35) + ' ' + (-r * 0.85) + 'a' + (r * 0.6) + ' ' + (r * 0.6) + ' 0 01' + (r * 0.95) + ' ' + (-r * 0.3) + 'a' + (r * 0.6) + ' ' + (r * 0.6) + ' 0 01' + (r * 0.75) + ' ' + (r * 0.85) + 'a' + (r * 0.5) + ' ' + (r * 0.5) + ' 0 01' + (-r * 0.35) + ' ' + (r * 0.8) + 'a' + (r * 0.9) + ' ' + (r * 0.7) + ' 0 01' + (-r * 1.7) + ' ' + (-r * 0.5) + 'z"/>';
    }
    function lamp(x) { return '<path d="M' + x + ' ' + G + 'v-44M' + (x - 5) + ' ' + (G - 44) + 'h10l-2-8h-6zM' + (x - 3) + ' ' + G + 'h6"/>'; }
    function bike(x) {
      var y = G - 9;
      return '<circle cx="' + x + '" cy="' + y + '" r="8.500"/><circle cx="' + (x + 27) + '" cy="' + y + '" r="8.500"/><path d="M' + x + ' ' + y + 'l8-14h13l6 14M' + (x + 8) + ' ' + (y - 14) + 'l7 14h-15M' + (x + 21) + ' ' + (y - 14) + 'l-6 14M' + (x + 5) + ' ' + (y - 17) + 'h7M' + (x + 19) + ' ' + (y - 18) + 'h6"/>';
    }
    o += '<g opacity=".55"><path d="M0 92c90-34 170-40 260-18s150 30 250 4 190-52 300-30 180 46 390 10"/><path d="M0 116c120-26 200-22 300-6s170 14 260-8 200-34 310-14 200 30 330 6" opacity=".7"/></g>';
    o += tree(46, 22, 78) + shop(86, 118, 84, { awning: 'stripe', door: 'left' }) + shop(204, 92, 118, { roof: 'step', win: 'arch', awning: true }) + lamp(312) +
      shop(330, 136, 76, { roof: 'gable', door: 'center' }) + tree(492, 26, 96) + bike(520) + shop(566, 104, 110, { awning: 'stripe', door: 'right', win: 'sq' }) +
      shop(670, 126, 82, { roof: 'arch', awning: true, door: 'center' }) + lamp(812) + tree(846, 19, 70) + shop(876, 96, 122, { roof: 'step', win: 'sq', door: 'left' }) +
      shop(972, 132, 80, { awning: 'stripe', door: 'center' }) + tree(1136, 24, 88) + tree(1174, 15, 58);
    return '<svg viewBox="0 0 1200 176" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" preserveAspectRatio="xMidYMax meet">' + o +
      '<path class="st-ground" d="M0 ' + G + 'h1200" stroke-width="1.800"/><path class="st-ground" d="M0 ' + (G + 5) + 'h1200" stroke-width=".7" stroke-dasharray="2 7"/></svg>';
  };

  /* ---------- pictures ---------- */
  S.img = function (src, alt, attrs) {
    var u = CH.img(src);
    return u ? '<img src="' + esc(u) + '" alt="' + esc(alt || '') + '"' + (attrs && attrs.indexOf('loading=') !== -1 ? '' : ' loading="lazy"') + ' decoding="async"' + (attrs ? ' ' + attrs : '') + '>' : '';
  };
  S.photoSrc = function (p) { return p ? (typeof p === 'string' ? p : p.src) : ''; };
  S.bizPhoto = function (b) { return b.photos && b.photos.length ? S.photoSrc(b.photos[0]) : ''; };
  /* tile picture: a photo, else the logo on white, else a monogram in the category colour */
  S.bizPicture = function (b) {
    var p = S.bizPhoto(b), cat = CH.category(b.category);
    if (p && CH.img(p)) return S.img(p, b.name);
    if (b.logo && CH.img(b.logo)) return '<div class="mono mono--logo' + (b.logoBg === 'dark' ? ' is-dark' : '') + '">' + S.img(b.logo, b.name + ' logo') + '</div>';
    var initial = (b.name.replace(/^the\s+/i, '').match(/[A-Za-z0-9]/) || ['C'])[0].toUpperCase();
    return '<div class="mono" style="background:' + esc(cat.color) + '"><span>' + esc(initial) + '</span>' + S.icon(cat.icon, 34) + '</div>';
  };

  /* ---------- hours ---------- */
  var DKEY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  S.DKEY = DKEY;
  function ranges(str) {
    if (!str || /closed/i.test(str)) return [];
    if (/24\s*hours/i.test(str)) return [[0, 1440]];
    var out = [];
    String(str).split(/,|;|&|\band\b/).forEach(function (part) {
      var m = part.match(/(\d{1,2})(?::(\d{2}))?\s*(a|p)?\.?m?\.?\s*(?:–|—|-|to)\s*(\d{1,2})(?::(\d{2}))?\s*(a|p)\.?m?\.?/i);
      if (!m) return;
      var ap2 = m[6].toLowerCase(), ap1 = (m[3] || ap2).toLowerCase();
      var t = function (h, mm, ap) { h = +h % 12; if (ap === 'p') h += 12; return h * 60 + (+mm || 0); };
      var a = t(m[1], m[2], ap1), b = t(m[4], m[5], ap2);
      if (!m[3] && a >= b) a = t(m[1], m[2], 'a');
      if (b <= a) b += 1440;
      out.push([a, b]);
    });
    return out;
  }
  function clock(min) { min = min % 1440; var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + ap; }
  /* -> null when hours are not listed, else {open, text} */
  S.openStatus = function (b) {
    if (!b.hours) return null;
    var now = new Date(), d = now.getDay(), min = now.getHours() * 60 + now.getMinutes();
    var today = ranges(b.hours[DKEY[d]]), y = ranges(b.hours[DKEY[(d + 6) % 7]]);
    for (var i = 0; i < y.length; i++) if (y[i][1] > 1440 && min < y[i][1] - 1440) return { open: true, text: 'Open now until ' + clock(y[i][1]) };
    for (var j = 0; j < today.length; j++) if (min >= today[j][0] && min < today[j][1]) return { open: true, text: 'Open now until ' + clock(today[j][1]) };
    for (var k = 0; k < today.length; k++) if (min < today[k][0]) return { open: false, text: 'Opens today at ' + clock(today[k][0]) };
    for (var n = 1; n <= 7; n++) {
      var r = ranges(b.hours[DKEY[(d + n) % 7]]);
      if (r.length) return { open: false, text: 'Closed now. Opens ' + (n === 1 ? 'tomorrow' : U.DAYS[(d + n) % 7]) + ' at ' + clock(r[0][0]) };
    }
    return { open: false, text: 'Closed now' };
  };

  /* ---------- shared pieces ---------- */
  S.bizTile = function (b, opts) {
    opts = opts || {};
    var cat = CH.category(b.category), st = S.openStatus(b);
    var street = String(b.address || '').split(',')[0];
    return '<a class="biz" href="' + S.link('business.html?b=' + encodeURIComponent(b.id)) + '">' +
      '<div class="biz__img">' + S.bizPicture(b) + (b.member ? '<span class="tag tag--member">Association member</span>' : '') + '</div>' +
      '<div><h3 class="biz__n">' + esc(b.name) + '</h3>' +
      '<div class="biz__m"><i>' + esc(b.subcategory || cat.name) + '</i><span>' + esc(street) + '</span>' +
      (st && !opts.noStatus ? '<span' + (st.open ? ' style="color:var(--pine-mid);font-weight:600"' : '') + '>' + esc(st.open ? st.text : st.text.split('.')[0]) + '</span>' : '') + '</div>' +
      (opts.desc ? '<p class="biz__d">' + esc(b.description) + '</p>' : '') + '</div></a>';
  };
  S.dateBlock = function (item) {
    if (!item.at) {
      var lab = item.ev.seasonLabel || (item.ev.typicalMonth ? U.MONTHS[item.ev.typicalMonth - 1] : '');
      return '<div class="ledger__date ledger__date--tba">' + (lab ? '<span>usually</span><b>' + esc(lab) + '</b>' : '<b>To be announced</b>') + '</div>';
    }
    return '<div class="ledger__date"><span>' + U.MONTHS[item.at.getMonth()].slice(0, 3) + ' ' + item.at.getFullYear() + '</span><b>' + item.at.getDate() + '</b></div>';
  };
  S.eventRow = function (item) {
    var e = item.ev, past = item.when === 'past';
    var tags = (past ? '<span class="tag tag--past">Past event</span>' : item.when === 'tba' ? '<span class="tag tag--tba">Returning</span>' : '<span class="tag tag--up">Upcoming</span>') +
      (e.sample ? ' <span class="tag tag--sample">Sample entry</span>' : '') + (e.recurrence && !past ? ' <span class="tag">Repeats ' + esc(e.recurrence.freq) + '</span>' : '');
    var time = item.at && U.hasTime(e.start) ? U.fmtTime(e.start) + (e.end && U.hasTime(e.end) ? ' to ' + U.fmtTime(e.end) : '') : (item.at ? U.DAYS[item.at.getDay()] : 'Date not announced');
    return '<a class="ledger__row" href="' + S.link('event.html?e=' + encodeURIComponent(e.id)) + '">' + S.dateBlock(item) +
      '<div><h3 class="ledger__n">' + esc(e.name) + '</h3><p class="ledger__s">' + esc(e.summary || '') + '</p></div>' +
      '<div class="ledger__w"><b>' + esc(time) + '</b>' + esc((e.location && e.location.name) || '') + '</div>' +
      '<div class="ledger__tags">' + tags + '</div></a>';
  };
  S.ticket = function (p) {
    var b = S.biz(p.bizId); if (!b) return '';
    var end = p.ends ? U.parse(p.ends) : null;
    return '<a class="ticket" href="' + S.link('business.html?b=' + encodeURIComponent(b.id)) + '">' +
      '<div class="ticket__stub">' + (end ? '<span><b>' + end.getDate() + '</b>through ' + U.MONTHS[end.getMonth()].slice(0, 3) + '</span>' : '<span>Ongoing offer</span>') + '</div>' +
      '<div class="ticket__b"><em>' + esc(b.name) + '</em><h3>' + esc(p.title) + '</h3><p>' + esc(p.detail || '') + '</p>' + (p.sample ? '<span><span class="tag tag--sample">Sample offer</span></span>' : '') + '</div></a>';
  };
  S.phead = function (o) {
    var crumbs = '<nav class="crumbs" aria-label="Breadcrumb"><a href="' + S.link('index.html') + '">Home</a>' + (o.crumbs || []).map(function (c) { return '<span>' + (c.href ? '<a href="' + S.link(c.href) + '">' + esc(c.label) + '</a>' : esc(c.label)) + '</span>'; }).join('') + '</nav>';
    var photo = o.photo && CH.img(o.photo);
    return '<section class="phead' + (photo ? ' phead--photo' : '') + (o.compact ? ' phead--compact' : '') + '">' + (photo ? S.img(o.photo, '', 'loading="eager"') : '') +
      '<div class="wrap"><div class="phead__in">' + crumbs + (o.pre || '') + '<h1 class="' + (o.small ? 'd2' : 'd1') + '" style="font-size:' + (o.small ? '' : 'clamp(42px,6.4vw,88px)') + '">' + esc(o.title) + '</h1>' +
      (o.lede ? '<p class="lede">' + esc(o.lede) + '</p>' : '') + (o.extra || '') + '</div></div></section>';
  };
  S.directions = function (name, address) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent((name ? name + ', ' : '') + (address || 'Cahaba Heights, Vestavia Hills, AL')); };
  S.tel = function (p) { return 'tel:+1' + String(p || '').replace(/\D/g, '').replace(/^1/, ''); };
  S.host = function (u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
  S.paras = function (arr) { return (arr || []).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); };
  S.socialLinks = function () {
    var so = S.C().social || {}, st = S.settings().social || {}, ig = so.instagram || st.instagram, fb = so.facebook || st.facebook, out = '';
    if (ig) out += '<a href="' + esc(ig) + '" target="_blank" rel="noopener">' + S.icon('instagram') + 'Instagram</a>';
    if (fb) out += '<a href="' + esc(fb) + '" target="_blank" rel="noopener">' + S.icon('facebook') + 'Facebook</a>';
    return out ? '<div class="social">' + out + '</div>' : '';
  };

  /* ---------- calendar files ---------- */
  S.ics = function (e, at) {
    var s = at || U.parse(e.start), dur = (e.end && U.parse(e.end) > U.parse(e.start)) ? U.parse(e.end) - U.parse(e.start) : 2 * 3600e3, en = new Date(s.getTime() + dur);
    var f = function (d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00'; };
    var x = function (t) { return String(t || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); };
    var loc = e.location ? [e.location.name, e.location.address].filter(Boolean).join(', ') : '';
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cahaba Heights//Community calendar//EN', 'BEGIN:VEVENT', 'UID:' + e.id + '-' + f(s) + '@cahabaheights', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(s), 'DTEND:' + f(en), 'SUMMARY:' + x(e.name), 'DESCRIPTION:' + x(e.summary), 'LOCATION:' + x(loc), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  };
  S.gcal = function (e, at) {
    var s = at || U.parse(e.start), dur = (e.end && U.parse(e.end) > U.parse(e.start)) ? U.parse(e.end) - U.parse(e.start) : 2 * 3600e3, en = new Date(s.getTime() + dur);
    var f = function (d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00'; };
    var loc = e.location ? [e.location.name, e.location.address].filter(Boolean).join(', ') : '';
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.name) + '&dates=' + f(s) + '/' + f(en) + '&details=' + encodeURIComponent(e.summary || '') + '&location=' + encodeURIComponent(loc) + '&ctz=America/Chicago';
  };

  /* ---------- forms: every public form saves into the shared store ---------- */
  S.demoNote = '<p class="demo-note">Demonstration: this is saved in your browser and appears in the dashboard right away. On the live site it also emails the association.</p>';
  S.wireForms = function (root) {
    root.querySelectorAll('form[data-form]').forEach(function (form) {
      form.addEventListener('input', function () { form.setAttribute('data-dirty', '1'); });
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!form.reportValidity()) return;
        var data = {};
        new FormData(form).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
        form.querySelectorAll('input[type=checkbox]').forEach(function (c) { data[c.name] = c.checked; });
        var handler = S.forms[form.getAttribute('data-form')];
        S.submitting = true;              /* keep the page still so the confirmation is not wiped by a re-render */
        var msg; try { msg = handler ? handler(data, form) : null; } finally { S.submitting = false; }
        if (msg === false) return;
        form.removeAttribute('data-dirty');
        var ok = document.createElement('div');
        ok.className = 'ok'; ok.setAttribute('role', 'status'); ok.tabIndex = -1;
        ok.innerHTML = '<b>' + esc((msg && msg.title) || 'Sent') + '</b><span>' + esc((msg && msg.text) || 'Thank you.') + '</span>';
        form.replaceWith(ok); ok.focus({ preventScroll: true });
      });
    });
  };
  S.forms = {
    newsletter: function (d) {
      var email = String(d.email || '').toLowerCase();
      if (CH.list('subscribers').some(function (s) { return String(s.email).toLowerCase() === email; })) return { title: 'You are already on the list', text: email + ' is signed up for the newsletter.' };
      CH.save('subscribers', { id: U.uid('sub'), email: email, name: d.name || '', joined: U.todayISO(), source: d.source || 'Website' }, { actor: 'Public form', action: 'Newsletter sign-up', noun: 'subscriber' });
      return { title: 'You are on the list', text: 'Watch for the next note from the Heights at ' + email + '.' };
    },
    contact: function (d) {
      CH.save('messages', { id: U.uid('msg'), received: U.nowISO(), status: 'new', name: d.name, email: d.email, topic: d.topic || 'General', message: d.message }, { actor: 'Public form', action: 'Message received', noun: 'message' });
      return { title: 'Message sent', text: 'Thank you, ' + d.name + '. Someone from the association will write back.' };
    },
    business: function (d) {
      var hours = null;
      if (!d.noHours) { hours = {}; DKEY.forEach(function (k) { hours[k] = d['h_' + k] || 'Closed'; }); }
      CH.save('applications', { id: U.uid('app'), submitted: U.nowISO(), status: 'pending', wantsMembership: !!d.wantsMembership,
        data: { name: d.name, category: d.category, subcategory: d.subcategory, description: d.description, address: d.address, phone: d.phone, website: d.website, instagram: d.instagram, facebook: d.facebook, hours: hours, contactName: d.contactName, contactEmail: d.contactEmail } },
        { actor: 'Public form', action: 'Business application received', noun: 'application' });
      return { title: 'Listing sent for review', text: d.name + ' is waiting for the association to approve it. You will hear back at ' + d.contactEmail + '.' };
    },
    event: function (d) {
      CH.save('eventSubmissions', { id: U.uid('sub'), submitted: U.nowISO(), status: 'pending',
        data: { name: d.name, summary: d.summary, start: d.date ? d.date + (d.startTime ? 'T' + d.startTime : '') : '', end: d.date && d.endTime ? d.date + 'T' + d.endTime : '', locationName: d.locationName, address: d.address, category: d.category, contactName: d.contactName, contactEmail: d.contactEmail } },
        { actor: 'Public form', action: 'Event submitted', noun: 'event submission' });
      return { title: 'Event sent for review', text: d.name + ' is waiting for the association to approve it before it appears on the calendar.' };
    },
    register: function (d, form) {
      var e = CH.find('events', form.getAttribute('data-event'));
      CH.save('registrations', { id: U.uid('reg'), eventId: e ? e.id : '', name: d.name, email: d.email, qty: Number(d.qty) || 1, at: U.nowISO() }, { actor: 'Public form', action: 'Event registration', noun: 'registration' });
      return { title: 'You are registered', text: 'We saved ' + (Number(d.qty) || 1) + ' spot' + (Number(d.qty) > 1 ? 's' : '') + ' for ' + d.name + (e ? ' at ' + e.name : '') + '. No payment was taken.' };
    },
    vendor: function (d, form) {
      var e = CH.find('events', form.getAttribute('data-event'));
      if (!e) return false;
      e.workspace = e.workspace || { tasks: [], vendors: [], sponsors: [], participants: [] };
      e.workspace.vendors = e.workspace.vendors || [];
      e.workspace.vendors.push({ id: U.uid('v'), name: d.name, type: d.type, status: 'pending', fee: 0, contact: d.contactName, email: d.email, submitted: U.nowISO() });
      CH.save('events', e, { actor: 'Public form', action: 'Vendor application received', noun: 'event' });
      return { title: 'Application sent', text: 'The organizers will review ' + d.name + ' and write back to ' + d.email + '.' };
    },
    inquiry: function (d, form) {
      var topic = form.getAttribute('data-topic') || 'General';
      CH.save('messages', { id: U.uid('msg'), received: U.nowISO(), status: 'new', name: d.name, email: d.email, topic: topic, message: (d.business ? d.business + '. ' : '') + (d.level ? 'Interested in: ' + d.level + '. ' : '') + (d.message || '') }, { actor: 'Public form', action: topic + ' inquiry received', noun: 'message' });
      return { title: 'Thank you', text: 'Your note is with the association. Expect a reply at ' + d.email + '.' };
    }
  };

  /* ---------- lightbox ---------- */
  S.lightbox = function (items, index) {
    var i = index || 0, prev = document.activeElement;
    var box = document.createElement('div');
    box.className = 'light'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo viewer');
    function draw() {
      var it = items[i];
      box.innerHTML = '<img src="' + esc(CH.img(it.src)) + '" alt="' + esc(it.caption || '') + '"><figcaption>' + esc(it.caption || '') + (it.credit ? ' <span style="opacity:.75">Photo: ' + esc(it.credit) + '</span>' : '') + '</figcaption>' +
        '<button class="light__x" aria-label="Close">' + S.icon('x') + '</button>' + (items.length > 1 ? '<button class="light__nav light__nav--p" aria-label="Previous photo">' + S.icon('left') + '</button><button class="light__nav light__nav--n" aria-label="Next photo">' + S.icon('right') + '</button>' : '');
      box.querySelector('.light__x').focus();
    }
    function close() { box.remove(); document.removeEventListener('keydown', key); document.documentElement.style.overflow = ''; if (prev) prev.focus(); }
    function key(e) { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') { i = (i + 1) % items.length; draw(); } if (e.key === 'ArrowLeft') { i = (i - 1 + items.length) % items.length; draw(); } }
    box.addEventListener('click', function (e) {
      if (e.target.closest('.light__x') || e.target === box) return close();
      if (e.target.closest('.light__nav--n')) { i = (i + 1) % items.length; draw(); }
      if (e.target.closest('.light__nav--p')) { i = (i - 1 + items.length) % items.length; draw(); }
    });
    document.addEventListener('keydown', key);
    document.documentElement.style.overflow = 'hidden';
    document.body.appendChild(box); draw();
  };

  /* ---------- map ---------- */
  S.pinSvg = function (color, sel) {
    return '<svg viewBox="0 0 30 38"><path d="M15 37S28 24.500 28 14.500A13 13 0 002 14.500C2 24.500 15 37 15 37z" fill="' + color + '" stroke="#FAF5E8" stroke-width="2"/><circle cx="15" cy="14.500" r="' + (sel ? 6 : 4.500) + '" fill="#FAF5E8"/></svg>';
  };
  S.center = function () {
    var bs = S.businesses().filter(function (b) { return b.lat && b.lng; });
    if (!bs.length) return [33.4566, -86.7301];
    var la = 0, ln = 0; bs.forEach(function (b) { la += +b.lat; ln += +b.lng; });
    return [la / bs.length, ln / bs.length];
  };
  /* opts: {el, businesses, events, parking, onSelect(biz|null), zoom, interactive, fit} */
  S.makeMap = function (opts) {
    if (!window.L || !opts.el) return null;
    var L = window.L, map = L.map(opts.el, { scrollWheelZoom: false, zoomControl: opts.interactive !== false, dragging: opts.interactive !== false || !L.Browser.mobile, attributionControl: true }).setView(opts.center || S.center(), opts.zoom || 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    map.on('click', function () { map.scrollWheelZoom.enable(); });
    var api = { map: map, markers: {}, selected: null, layer: L.layerGroup().addTo(map), extra: L.layerGroup().addTo(map) };
    api.select = function (id, pan) {
      if (api.selected && api.markers[api.selected]) setIcon(api.selected, false);
      api.selected = id && api.markers[id] ? id : null;
      if (api.selected) { setIcon(id, true); if (pan) map.panTo(api.markers[id].getLatLng()); }
    };
    function icon(b, sel) { return L.divIcon({ className: '', html: '<div class="pin' + (sel ? ' is-sel' : '') + '">' + S.pinSvg(CH.category(b.category).color, sel) + '</div>', iconSize: [30, 38], iconAnchor: [15, 37] }); }
    function setIcon(id, sel) { var b = S.biz(id); if (b) { api.markers[id].setIcon(icon(b, sel)); api.markers[id].setZIndexOffset(sel ? 1000 : 0); } }
    api.setBusinesses = function (list) {
      api.layer.clearLayers(); api.markers = {};
      list.forEach(function (b) {
        if (!b.lat || !b.lng) return;
        var m = L.marker([+b.lat, +b.lng], { icon: icon(b, false), title: b.name, alt: b.name, keyboard: true }).addTo(api.layer);
        m.on('click', function (ev) { L.DomEvent.stopPropagation(ev); api.select(b.id); if (opts.onSelect) opts.onSelect(b); });
        api.markers[b.id] = m;
      });
      if (api.selected && !api.markers[api.selected]) { api.selected = null; if (opts.onSelect) opts.onSelect(null); }
    };
    api.setExtras = function (events, parking) {
      api.extra.clearLayers();
      (events || []).forEach(function (e) {
        if (!e.location || !e.location.lat) return;
        var ic = L.divIcon({ className: '', html: '<div class="pin pin--event"><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#B38D3F" stroke="#FAF5E8" stroke-width="2"/><path d="M15 7.500l2.200 4.600 5 .700-3.600 3.500.900 5-4.500-2.400-4.500 2.400.900-5-3.600-3.500 5-.700z" fill="#FAF5E8"/></svg></div>', iconSize: [30, 30], iconAnchor: [15, 15] });
        L.marker([+e.location.lat, +e.location.lng], { icon: ic, title: e.name }).addTo(api.extra)
          .bindPopup('<b style="font:400 18px var(--serif-d)">' + esc(e.name) + '</b><br>' + esc(e.location.name || '') + '<br><a href="' + S.link('event.html?e=' + encodeURIComponent(e.id)) + '">Event details</a>');
      });
      (parking || []).forEach(function (p) {
        var ic = L.divIcon({ className: '', html: '<div class="pin pin--park"><svg viewBox="0 0 30 30"><rect x="2" y="2" width="26" height="26" rx="4" fill="#2F5878" stroke="#FAF5E8" stroke-width="2"/><path d="M12 22V9h4.500a3.800 3.800 0 010 7.600H12" fill="none" stroke="#FAF5E8" stroke-width="2.400"/></svg></div>', iconSize: [30, 30], iconAnchor: [15, 15] });
        L.marker([+p.lat, +p.lng], { icon: ic, title: p.name }).addTo(api.extra).bindPopup('<b>' + esc(p.name) + '</b><br>' + esc(p.note || ''));
      });
    };
    api.fit = function () {
      var pts = Object.keys(api.markers).map(function (k) { return api.markers[k].getLatLng(); });
      if (pts.length > 1) map.fitBounds(L.latLngBounds(pts).pad(0.12), { maxZoom: 17, animate: false });
      else if (pts.length === 1) map.setView(pts[0], 17);
    };
    api.setBusinesses(opts.businesses || []);
    api.setExtras(opts.events, opts.parking);
    if (opts.fit !== false) api.fit();
    setTimeout(function () { if (!api.dead) { try { map.invalidateSize(); } catch (e) { /* map was replaced */ } } }, 200);
    return api;
  };
  S.mapCard = function (b) {
    var st = S.openStatus(b);
    return '<div class="mapcard" role="region" aria-label="' + esc(b.name) + '"><div class="mapcard__top"><div class="biz__img">' + S.bizPicture(b) + '</div>' +
      '<div><h3>' + esc(b.name) + '</h3><p class="small">' + esc(b.subcategory || CH.category(b.category).name) + '</p><p class="small">' + esc(String(b.address || '').split(',')[0]) + '</p></div>' +
      '<button class="mapcard__x" type="button" aria-label="Close">' + S.icon('x', 18) + '</button></div>' +
      (st ? '<p class="small" style="font-weight:600;color:' + (st.open ? 'var(--pine-mid)' : 'var(--bark2)') + '">' + esc(st.text) + '</p>' : '') +
      '<div class="btnrow"><a class="btn btn--sm" href="' + S.link('business.html?b=' + encodeURIComponent(b.id)) + '">View profile</a>' +
      '<a class="btn btn--sm btn--line" href="' + esc(S.directions(b.name, b.address)) + '" target="_blank" rel="noopener">Directions</a>' +
      (b.phone ? '<a class="btn btn--sm btn--line" href="' + S.tel(b.phone) + '">Call</a>' : '') + '</div></div>';
  };

  /* ---------- chrome: banner, header, footer ---------- */
  function renderChrome() {
    var C = S.C(), set = S.settings();
    var bn = document.getElementById('banner'), b = C.banner || {};
    bn.innerHTML = (S.preview ? '<div class="previewbar">Draft preview. Visitors do not see this until you publish.</div>' : '') +
      (b.on && b.text ? '<div class="banner banner--' + esc(b.tone || 'gold') + '"><span>' + esc(b.text) + '</span>' + (b.linkLabel && b.linkHref ? '<a href="' + esc(S.link(b.linkHref)) + '">' + esc(b.linkLabel) + '</a>' : '') + '</div>' : '');
    document.body.classList.toggle('has-banner', !!(b.on && b.text));
    var here = (location.pathname.split('/').pop() || 'index.html');
    var brand = '<a class="brand" href="' + S.link('index.html') + '" aria-label="' + esc(set.siteName || 'Cahaba Heights') + ' home">' + S.crest() + '<span><b>' + esc(set.siteName || 'Cahaba Heights') + '</b><i>Vestavia Hills, Alabama</i></span></a>';
    var nav = (C.nav || []).map(function (n) {
      var kids = n.children || [], cur = n.href === here || kids.some(function (k) { return k.href === here; });
      if (!kids.length) return '<div class="nav__item"><a class="nav__link" href="' + esc(S.link(n.href)) + '"' + (cur ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a></div>';
      return '<div class="nav__item"><a class="nav__link" href="' + esc(S.link(n.href)) + '" aria-haspopup="true"' + (cur ? ' aria-current="page"' : '') + '>' + esc(n.label) + S.icon('down', 10) + '</a><div class="nav__menu">' +
        kids.map(function (k) { return '<a href="' + esc(S.link(k.href)) + '">' + esc(k.label) + '</a>'; }).join('') + '</div></div>';
    }).join('');
    var hdr = document.getElementById('hdr');
    hdr.className = 'hdr' + (S.page === 'home' ? ' hdr--over' : '');
    hdr.innerHTML = '<div class="wrap hdr__in">' + brand + '<nav class="nav" aria-label="Main">' + nav + '</nav>' +
      '<a class="btn btn--sm btn--line hdr__cta" href="' + S.link('submit-business.html') + '">List your business</a>' +
      '<button class="hdr__menu" type="button" aria-expanded="false" aria-controls="drawer">' + S.icon('menu', 18) + 'Menu</button></div>';
    var dr = document.getElementById('drawer');
    if (!dr) { dr = document.createElement('div'); dr.id = 'drawer'; dr.className = 'drawer'; dr.setAttribute('aria-label', 'Menu'); document.body.appendChild(dr); }
    dr.innerHTML = '<div class="drawer__top">' + brand + '<button class="drawer__x" type="button" aria-label="Close menu">' + S.icon('x') + '</button></div><nav class="drawer__nav" aria-label="Menu">' +
      (C.nav || []).map(function (n) {
        return '<div class="drawer__grp"><a href="' + esc(S.link(n.href)) + '">' + esc(n.label) + '</a>' + ((n.children || []).length ? '<ul>' + n.children.map(function (k) { return '<li><a href="' + esc(S.link(k.href)) + '">' + esc(k.label) + '</a></li>'; }).join('') + '</ul>' : '') + '</div>';
      }).join('') + '</nav><div class="drawer__foot"><a class="btn btn--brass" href="' + S.link('submit-business.html') + '">List your business</a><a class="btn btn--ghost" href="merchant.html">Merchant sign-in</a></div>';
    var btn = hdr.querySelector('.hdr__menu');
    function toggle(open) { dr.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); document.documentElement.style.overflow = open ? 'hidden' : ''; if (open) dr.querySelector('.drawer__x').focus(); else btn.focus(); }
    btn.onclick = function () { toggle(true); };
    dr.querySelector('.drawer__x').onclick = function () { toggle(false); };
    dr.onkeydown = function (e) { if (e.key === 'Escape') toggle(false); };

    var F = C.footer || {}, T = C.taglines || {};
    document.getElementById('ftr').className = 'ftr';
    document.getElementById('ftr').innerHTML = '<div class="ftr__street">' + S.street() + '</div><div class="wrap"><div class="ftr__in"><div class="ftr__about">' + brand +
      '<p class="ftr__tag">' + esc(T.secondary || '') + '</p><p>' + esc(F.blurb || '') + '</p>' + S.socialLinks() + '</div>' +
      (F.columns || []).map(function (c) { return '<div><h3>' + esc(c.title) + '</h3><ul>' + (c.links || []).map(function (l) { return '<li><a href="' + esc(S.link(l.href)) + '">' + esc(l.label) + '</a></li>'; }).join('') + '</ul></div>'; }).join('') +
      '</div><div class="ftr__base"><span>' + esc(F.fine || '') + '</span><nav aria-label="Sign in"><a href="merchant.html">Merchant sign-in</a><a href="admin.html">Association dashboard</a><a href="' + S.link('contact.html') + '">Contact</a></nav></div></div>';
    var bh = bn.offsetHeight; document.documentElement.style.setProperty('--banner-h', bh + 'px');
  }
  function onScroll() {
    var hdr = document.getElementById('hdr');
    if (S.page === 'home') hdr.classList.toggle('is-stuck', window.scrollY > (document.getElementById('banner').offsetHeight || 0) + 40);
  }

  /* ---------- render loop ---------- */
  function reveal(root) {
    var els = root.querySelectorAll('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (n) { n.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(function (n) { io.observe(n); });
  }
  var first = true;
  S.render = function (source) {
    var main = document.getElementById('main');
    if (S.submitting) return;
    if (source !== 'first' && main.querySelector('form[data-dirty]')) { renderChrome(); return; }   /* never wipe a form someone is filling in */
    var y = window.scrollY;
    if (S.map) { S.map.dead = true; try { S.map.map.stop(); S.map.map.remove(); } catch (e) { /* ignore */ } S.map = null; }
    renderChrome();
    var page = (window.PAGES || {})[S.page];
    var out = page ? page.html() : '<section class="sec"><div class="wrap"><h1 class="d2">Page not found</h1></div></section>';
    main.innerHTML = out;
    if (!first) { main.style.animation = 'none'; main.querySelectorAll('.rv').forEach(function (n) { n.classList.add('in'); }); main.querySelectorAll('.load-seq').forEach(function (n) { n.classList.remove('load-seq'); }); }
    if (page && page.title) document.title = page.title() + ' | ' + (S.settings().siteName || 'Cahaba Heights');
    S.wireForms(main);
    if (page && page.wire) page.wire(main);
    if (first) reveal(main); else window.scrollTo(0, y);
    first = false; onScroll();
  };

  CH.ready.then(function () {
    S.render('first');
    CH.on(function (src) { S.render(src); });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { document.documentElement.style.setProperty('--banner-h', document.getElementById('banner').offsetHeight + 'px'); });
    if (location.hash) setTimeout(function () { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }, 120);
  });
})();
