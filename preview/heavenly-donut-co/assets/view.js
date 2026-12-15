/* The Heavenly Donut Co. concept: every piece of the public site that can change.
   The build prints these into the static pages, and site.js prints them again in the
   browser when the clock moves on or someone edits the dashboard. One source, two uses. */
(function () {
  'use strict';
  var HD = window.HD, esc = HD.esc, DOW = HD.DOW;
  var V = {};

  /* ---------- illustrated icons (ink line + one colour) ---------- */
  var ICONS = {
    clock: '<circle cx="12" cy="12" r="9" fill="var(--ic,#FBE3A6)"/><path d="M12 7v5l3.5 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z" fill="var(--ic,#FBD3DD)"/><circle cx="12" cy="9.5" r="2.4" fill="#fff"/>',
    phone: '<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200Z" fill="var(--ic,#BFE6D2)"/>',
    car: '<path d="M3 16v-3.500l2-5a2 2 0 0 1 1.900-1.300h10.200A2 2 0 0 1 19 7.500l2 5V16Z" fill="var(--ic,#D5EDF5)"/><path d="M5.500 12.500h13"/><circle cx="7.500" cy="16.500" r="2" fill="#fff"/><circle cx="16.500" cy="16.500" r="2" fill="#fff"/>',
    bag: '<path d="M5 8h14l-1 12H6Z" fill="var(--ic,#FBD3DD)"/><path d="M9 8V6.500a3 3 0 0 1 6 0V8"/>',
    gift: '<rect x="4" y="10" width="16" height="10" rx="1.500" fill="var(--ic,#FBD3DD)"/><rect x="3" y="7" width="18" height="3.500" rx="1" fill="#fff"/><path d="M12 7v13M12 7c-4-5-7 0-3.500 0M12 7c4-5 7 0 3.500 0"/>',
    star: '<path d="m12 3.500 2.600 5.300 5.900.900-4.300 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.300-4.100 5.900-.900Z" fill="var(--ic,#FBE3A6)"/>',
    truck: '<path d="M2.500 6.500h11v10h-11Z" fill="var(--ic,#D5EDF5)"/><path d="M13.500 9.500h4l3.500 3.500v3.500h-7.500Z" fill="#fff"/><circle cx="7" cy="17.500" r="2" fill="#fff"/><circle cx="17" cy="17.500" r="2" fill="#fff"/>',
    cup: '<path d="M6 8h12l-1.300 12H7.300Z" fill="var(--ic,#fff)"/><path d="M5 5.500h14V8H5Z" fill="var(--ic2,#3A2408)"/>',
    cal: '<rect x="3.500" y="5.500" width="17" height="15" rx="2" fill="var(--ic,#fff)"/><path d="M3.500 10h17M8 3.500v4M16 3.500v4"/>',
    arrow: '<path d="M5 12h13M13 6.500l5.500 5.500-5.500 5.500"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    search: '<circle cx="11" cy="11" r="6.500" fill="var(--ic,#fff)"/><path d="m16 16 4.500 4.500"/>',
    mail: '<rect x="3" y="5.500" width="18" height="13" rx="2" fill="var(--ic,#fff)"/><path d="m3.500 7 8.500 6.500L20.500 7"/>',
    ext: '<path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/>',
    list: '<path d="M4 6.500h16M4 12h16M4 17.500h10"/>',
    heart: '<path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20Z" fill="var(--ic,#FBD3DD)"/>',
    donut: '<path d="M12 3.200 19.600 7.600v8.800L12 20.800 4.400 16.400V7.600Z" fill="var(--ic,#FBD3DD)"/><circle cx="12" cy="12" r="2.600" fill="#fff"/>',
    fb: '<path d="M14 21v-7h2.500l.500-3H14V9.200c0-1 .400-1.700 1.800-1.700H17V4.800c-.500-.100-1.300-.200-2.300-.200-2.300 0-3.700 1.400-3.700 3.900V11H8.500v3H11v7Z" fill="currentColor" stroke="none"/>',
    ig: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.600"/><circle cx="16.800" cy="7.200" r=".900" fill="currentColor" stroke="none"/>',
    x: '<path d="M4.500 4.500 19.500 19.500M19.500 4.500 4.500 19.500"/>'
  };
  V.icon = function (name, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '').replace(/(\d)\.(\d)00/g, '$1.$2') + '</svg>';
  };

  function C() { return HD.content(); }
  function link(key) { return C().links[key] || ''; }
  V.link = link;
  function extA(href, inner, cls, note) { return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(href) + '" target="_blank" rel="noopener">' + inner + '<span class="sr"> (' + (note || 'opens in a new tab') + ')</span></a>'; }
  V.extA = extA;
  V.orderBtn = function (text, cls, href) { return extA(href || link('order') || HD.TOAST, V.icon('bag') + '<span>' + (text || 'Order Online') + '</span>', 'btn ' + (cls || 'btn--pink'), 'opens Toast ordering in a new tab'); };
  function thumb(it, opt) {
    opt = opt || {};
    if (it.photo) return '<img class="thumb__img' + (/^c-/.test(it.photo) ? ' is-cut' : '') + '" src="' + esc(HD.img(it.photo, true)) + '" alt="" loading="lazy" decoding="async" width="360" height="360">';
    return HD.art(it, { n: opt.n || '' });
  }
  V.thumb = thumb;
  function dirHref(l) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(l.mapsQuery); }
  V.dirHref = dirHref;

  /* ---------- announcement bar ---------- */
  V.announce = function () {
    var list = HD.liveAnnouncements();
    if (!list.length) return '';
    return '<div class="ann__in"><span class="ann__tag">' + V.icon('donut') + '</span><div class="ann__track" data-count="' + list.length + '">' +
      list.map(function (a, i) {
        return '<p class="ann__item' + (i ? '' : ' is-on') + '" data-kind="' + esc(a.kind) + '"><span>' + esc(a.text) + '</span>' + (a.link ? ' <a href="' + esc(a.link) + '">' + esc(a.linkLabel || 'More') + '</a>' : '') + '</p>';
      }).join('') + '</div>' + (list.length > 1 ? '<button class="ann__next" type="button" aria-label="Next announcement">' + V.icon('arrow') + '</button>' : '') + '</div>';
  };

  /* ---------- open / closed ---------- */
  V.chip = function (locId, opt) {
    opt = opt || {};
    var s = HD.status(locId), l = s.loc, out;
    out = '<span class="chip chip--' + (s.open ? 'open' : 'closed') + '"><i></i><b>' + (opt.name === false ? '' : esc(l.short) + ': ') + s.label + '</b> <span>' + esc(s.sub) + (s.note ? ' · ' + esc(s.note) : '') + '</span></span>';
    if (s.drive && opt.drive !== false) out += '<span class="chip chip--' + (s.drive.open ? 'open' : 'closed') + ' chip--drive">' + V.icon('car') + '<b>' + s.drive.label + '</b> <span>' + esc(s.drive.sub) + '</span></span>';
    return out;
  };
  V.heroStatus = function () {
    return HD.state.locations.map(function (l) { return '<a class="hstat" href="locations.html#' + l.id + '">' + V.chip(l.id) + '</a>'; }).join('');
  };
  V.hoursTable = function (locId) {
    var l = HD.loc(locId), t = HD.now();
    return '<table class="hours"><caption class="sr">Weekly hours, ' + esc(l.name) + '</caption><tbody>' + HD.hoursRows(l).map(function (r) {
      var today = r.days.indexOf(t.dow) > -1;
      return '<tr' + (today ? ' class="is-today"' : '') + '><th scope="row">' + r.label + (today ? ' <em>Today</em>' : '') + '</th><td>' + r.text + (r.note ? ' <small>' + esc(r.note) + '</small>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>';
  };
  /* dated exceptions (holiday hours, closures) coming up */
  V.exceptions = function (locId) {
    var l = HD.loc(locId), t = HD.now().ymd, list = l.exceptions.filter(function (x) { return x.date >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 6);
    var out = l.notice ? '<p class="notice">' + V.icon('star') + '<span>' + esc(l.notice) + '</span></p>' : '';
    if (!list.length) return out;
    return out + '<div class="exc"><p class="hlab">Holiday hours and closures</p><ul>' + list.map(function (x) {
      return '<li><b>' + HD.fmtDate(x.date, { long: true }) + '</b><span>' + (x.closed ? 'Closed' : (x.open && x.close ? HD.fmtHM(x.open) + ' to ' + HD.fmtHM(x.close) : 'Regular hours')) + (x.label ? ' · ' + esc(x.label) : '') + (x.driveClosed ? ' · Drive-thru closed' : '') + '</span></li>';
    }).join('') + '</ul></div>';
  };
  /* the week as one strip, Monday first: counter hours on top, the drive-thru window underneath */
  V.weekBar = function (locId) {
    var l = HD.loc(locId), t = HD.now(), W = 10080, order = [1, 2, 3, 4, 5, 6, 0], out, pos = function (dow, mins) { return ((order.indexOf(dow) * 1440 + mins) / W * 100); };
    function bar(a, b, cls) { return '<i class="wk__bar ' + cls + '" style="left:' + a.toFixed(3) + '%;width:' + (b - a).toFixed(3) + '%"></i>'; }
    var lobby = '', drive = '';
    order.forEach(function (dow) { var h = l.hours[dow]; if (h) { var o = HD.toMins(h[0]), c = HD.toMins(h[1]); lobby += bar(pos(dow, o), c > o ? pos(dow, c) : pos(dow, 1440), 'wk__bar--lobby'); } });
    var d = l.driveThru;
    if (d && d.on) { var a = pos(d.openDow, HD.toMins(d.openAt)), b = pos(d.closeDow, HD.toMins(d.closeAt)); drive = a < b ? bar(a, b, 'wk__bar--drive') : bar(a, 100, 'wk__bar--drive') + bar(0, b, 'wk__bar--drive'); }
    out = '<div class="wk" role="img" aria-label="' + esc(l.name) + ' week at a glance. ' + esc(HD.hoursRows(l).map(function (r) { return r.label + ' ' + r.text; }).join('. ')) + (d && d.on ? '. Drive-thru open from ' + HD.fmtHM(d.openAt) + ' ' + DOW[d.openDow] + ' to ' + HD.fmtHM(d.closeAt) + ' ' + DOW[d.closeDow] + '.' : '') + '">';
    out += '<div class="wk__days">' + order.map(function (dow) { return '<span' + (dow === t.dow ? ' class="is-today"' : '') + '>' + DOW[dow].slice(0, 3) + '</span>'; }).join('') + '</div>';
    out += '<div class="wk__row"><b>Counter</b><div class="wk__track">' + lobby + '</div></div>';
    if (drive) out += '<div class="wk__row"><b>Drive-thru</b><div class="wk__track">' + drive + '</div></div>';
    out += '<i class="wk__now" style="--x:' + pos(t.dow, t.mins).toFixed(3) + '"><span>Now</span></i></div>';
    return out;
  };

  /* ---------- donut of the day ---------- */
  V.dotd = function () {
    var d = HD.dotd(), t = HD.now(), week = HD.dotdWeek(), it = d.item, head, sub, sat = t.dow === 6;
    if (it) { head = 'Today is <em>' + esc(it.name) + '</em> day.'; sub = d.note ? esc(d.note) : DOW[t.dow] + '’s donut of the day' + (it.price != null ? ', ' + HD.money(it.price) : '') + '. ' + (it.desc ? esc(it.desc) : 'When it is gone, it is gone until next week.'); }
    else if (d.source === 'override') { head = 'No donut of the day <em>today</em>.'; sub = esc(d.note || 'The regular schedule is back tomorrow.'); }
    else if (sat) { head = 'Saturday means <em>beignets</em>.'; sub = 'Hot from 7:00 AM to Noon. The donut of the day returns ' + (d.next ? DOW[d.next.dow] + ' with ' + esc(d.next.item.name) : 'next week') + '.'; }
    else { head = 'Next up: <em>' + (d.next ? esc(d.next.item.name) : 'to be announced') + '</em>.'; sub = 'There is no donut of the day on ' + DOW[t.dow] + 's. ' + (d.next ? 'The rotation picks back up on ' + DOW[d.next.dow] + '.' : ''); }
    var show = it || (d.next && d.next.item);
    var out = '<div class="dotd__stage"><div class="dotd__plate">' + V.ringText('dotdring', 'Donut of the day • Donut of the day • Donut of the day • ', 'dotd__ring') + '<div class="dotd__donut' + (it ? '' : ' is-next') + '">' + (show ? thumb(show, { n: 'd' }) : '') + '</div>' +
      (it ? '<span class="stamp stamp--today">Today</span>' : (show ? '<span class="stamp">' + DOW[d.next.dow] + '</span>' : '')) + '</div></div>';
    out += '<div class="dotd__copy"><p class="eyebrow">Donut of the day</p><h2 class="h-xl">' + head + '</h2><p class="lede">' + sub + '</p>';
    out += '<ol class="week">' + week.filter(function (w) { return w.item || w.source === 'override' || w.dow === 6; }).map(function (w) {
      var nm = w.item ? esc(w.item.name) : (w.source === 'override' ? 'No donut of the day' : 'Beignets, 7 to Noon');
      return '<li class="week__d' + (w.today ? ' is-today' : '') + (w.source === 'override' ? ' is-swap' : '') + '"><span class="week__dow">' + DOW[w.dow].slice(0, 3) + '</span><span class="week__art">' + (w.item ? thumb(w.item, { n: 'w' + w.dow }) : (w.dow === 6 && w.source !== 'override' ? HD.art({ kind: 'beignet' }, { n: 'wb' }) : '')) + '</span><span class="week__name">' + nm + (w.source === 'override' && w.item ? ' <small>Swapped in</small>' : '') + '</span></li>';
    }).join('') + '</ol>';
    out += '<div class="btns">' + V.orderBtn(it ? 'Order today’s donut' : 'Order Online') + '<a class="btn btn--line" href="menu.html">See the full menu</a></div></div>';
    return out;
  };
  V.dotdStrip = function () {
    return '<ol class="week week--strip">' + HD.dotdWeek().filter(function (w) { return w.item || w.source === 'override'; }).map(function (w) {
      return '<li class="week__d' + (w.today ? ' is-today' : '') + '"><span class="week__dow">' + DOW[w.dow].slice(0, 3) + '</span><span class="week__art">' + (w.item ? thumb(w.item, { n: 's' + w.dow }) : '') + '</span><span class="week__name">' + (w.item ? esc(w.item.name) : 'None today') + (w.today ? ' <small>Today</small>' : '') + '</span></li>';
    }).join('') + '</ol>';
  };
  /* text set on a circle (curved type). id must be unique on the page */
  V.ringText = function (id, text, cls, r) {
    r = r || 92;
    return '<svg class="ringtext ' + (cls || '') + '" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="' + id + '" d="M100 100m-' + r + ' 0a' + r + ' ' + r + ' 0 1 1 ' + (r * 2) + ' 0a' + r + ' ' + r + ' 0 1 1 -' + (r * 2) + ' 0"/></defs><text><textPath href="#' + id + '" startOffset="0">' + esc(text) + '</textPath></text></svg>';
  };

  /* ---------- beignets ---------- */
  V.beignetWhen = function () {
    var t = HD.now(), b = HD.item('beignets');
    if (!b) return '';
    if (t.dow === 6 && t.mins >= 420 && t.mins < 720) return '<b>Hot right now.</b> Beignets are on until Noon today.';
    var add = (6 - t.dow + 7) % 7; if (add === 0) add = 7;
    if (t.dow === 6 && t.mins < 420) add = 0;
    return '<b>Next beignet morning:</b> ' + (add === 0 ? 'today' : HD.fmtDate(HD.dayAdd(add, t.ymd), { long: true })) + ', 7:00 AM to Noon.';
  };

  /* ---------- home: category tiles get their "from" price from the live menu ---------- */
  V.fromPrice = function (catId) {
    var p = HD.itemsIn(catId).map(function (i) { return i.price; }).filter(function (x) { return x != null; });
    return p.length ? HD.money(Math.min.apply(null, p)) : '';
  };
  V.featured = function () {
    var ids = C().featured || [], list = ids.map(HD.item).filter(function (i) { return i && !i.hidden; });
    if (!list.length) return '';
    return list.map(function (it, n) {
      var av = HD.availability(it);
      return '<li class="shelf__it' + (av === 'soldout' ? ' is-out' : '') + '"><a href="menu.html#' + it.cat + '"><span class="shelf__art">' + thumb(it, { n: 'f' + n }) + '</span><b>' + esc(it.name) + '</b><span>' + (av === 'soldout' ? 'Sold out today' : (it.price != null ? HD.money(it.price) : '')) + (it.tags.length ? ' · ' + esc(it.tags[0]) : '') + '</span></a></li>';
    }).join('');
  };
  V.banners = function () {
    return (C().banners || []).filter(function (b) { return b.on; }).map(function (b) {
      var ext = /^https?:/.test(b.link || '');
      return '<div class="promo"><div class="promo__in"><p class="promo__t">' + esc(b.title) + '</p><p class="promo__x">' + esc(b.text) + '</p>' + (b.link ? '<a class="btn btn--choc" href="' + esc(b.link) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(b.cta || 'Learn more') + '</a>' : '') + '</div></div>';
    }).join('');
  };

  /* ---------- locations ---------- */
  V.locBody = function (locId, opt) {
    opt = opt || {};
    var l = HD.loc(locId), out = '';
    out += '<div class="loc__status" data-live="chips" data-arg="' + l.id + '">' + V.chip(l.id, { name: false }) + '</div>';
    out += '<address class="loc__addr">' + V.icon('pin') + '<span>' + esc(l.address1) + '<br>' + esc(l.city) + '</span></address>';
    out += l.phone ? '<p class="loc__phone">' + V.icon('phone') + '<a href="' + HD.telHref(l.phone) + '">' + esc(l.phone) + '</a></p>' : (l.phoneNote ? '<p class="loc__phone loc__phone--note">' + V.icon('phone') + '<span>' + esc(l.phoneNote) + '</span></p>' : '');
    out += V.exceptions(l.id);
    out += '<div class="loc__hours"><p class="hlab">' + (l.driveThru && l.driveThru.on ? 'Counter hours' : 'Hours') + '</p>' + V.hoursTable(l.id) + '</div>';
    if (l.driveThru && l.driveThru.on) out += '<div class="loc__drive"><p class="hlab">' + V.icon('car') + 'Drive-thru</p><p>' + esc(l.driveThru.note) + '</p></div>';
    out += V.weekBar(l.id);
    out += '<div class="btns">' + (l.orderUrl ? V.orderBtn('Order from ' + l.short, 'btn--pink', l.orderUrl) : '') + extA(dirHref(l), V.icon('pin') + '<span>Get Directions</span>', 'btn btn--line', 'opens Google Maps in a new tab') + (l.phone ? '<a class="btn btn--line" href="' + HD.telHref(l.phone) + '">' + V.icon('phone') + '<span>Call</span></a>' : '') + '</div>';
    if (!l.orderUrl && l.orderNote) out += '<p class="fine">' + esc(l.orderNote) + '</p>';
    return out;
  };

  /* the two shops side by side, worked out from the same hours the dashboard edits */
  V.compare = function () {
    var ls = HD.state.locations, order = [1, 2, 3, 4, 5, 6, 0];
    function latest(l) {
      var best = -1, days = [];
      order.forEach(function (dow) { var h = l.hours[dow]; if (!h) return; var c = HD.toMins(h[1]); if (c <= HD.toMins(h[0])) c += 1440; if (c > best) { best = c; days = [dow]; } else if (c === best) days.push(dow); });
      if (best < 0) return 'Closed';
      var close = l.hours[days[0]][1], span = days.length === 7 ? 'every day' : (days.length > 1 && order.indexOf(days[days.length - 1]) - order.indexOf(days[0]) === days.length - 1 ? DOW[days[0]] + ' to ' + DOW[days[days.length - 1]] : days.map(function (d) { return DOW[d]; }).join(', '));
      return 'Until ' + HD.fmtHM(close) + ' ' + span;
    }
    function row(icon, name, fn) { return '<div role="row" class="cmp__r"><span role="rowheader">' + V.icon(icon) + name + '</span>' + ls.map(function (l) { return '<span role="cell">' + fn(l) + '</span>'; }).join('') + '</div>'; }
    return '<div role="row" class="cmp__r cmp__r--h"><span role="columnheader"><span class="sr">Feature</span></span>' + ls.map(function (l) { return '<span role="columnheader"><a href="#' + l.id + '">' + esc(l.name) + '</a></span>'; }).join('') + '</div>' +
      row('car', 'Drive-thru', function (l) { var d = l.driveThru; return d && d.on ? '<b>Yes.</b> ' + HD.fmtHM(d.openAt) + ' ' + DOW[d.openDow] + ' straight through to ' + HD.fmtHM(d.closeAt) + ' ' + DOW[d.closeDow] : 'Walk in'; }) +
      row('cal', 'Mondays', function (l) { var h = l.hours[1]; return h ? '<b>Open,</b> ' + HD.fmtHM(h[0]) + ' to ' + HD.fmtHM(h[1]) + (l.dayNotes[1] ? ', ' + esc(l.dayNotes[1].toLowerCase()) : '') : 'Closed'; }) +
      row('clock', 'Evenings', latest) +
      row('bag', 'Online ordering', function (l) { return l.orderUrl ? '<b>Yes,</b> through Toast' : 'Walk in'; }) +
      row('phone', 'Phone', function (l) { return l.phone ? '<a href="' + HD.telHref(l.phone) + '">' + esc(l.phone) + '</a>' : 'Use the main line'; });
  };

  /* ---------- the menu ---------- */
  function tagsFor(it, locId, quietLoc) {
    var out = [], av = HD.availability(it, locId || null);
    if (av === 'season') out.push('<span class="tag tag--season">Back ' + (it.season && it.season.label ? esc(it.season.label) : 'in season') + '</span>');
    else if (it.season) out.push('<span class="tag tag--season">Seasonal: ' + esc(it.season.label || '') + '</span>');
    (it.tags || []).forEach(function (t) { if (t !== 'Seasonal') out.push('<span class="tag">' + esc(t) + '</span>'); });
    if (locId) { if (av === 'soldout') out.push('<span class="tag tag--out">Sold out today</span>'); }
    else HD.state.locations.forEach(function (l) {
      if (!it.locs[l.id]) return;
      if (it.soldOut[l.id]) out.push('<span class="tag tag--out">Sold out at ' + esc(l.short) + '</span>');
    });
    if (!locId && !quietLoc) { var only = HD.state.locations.filter(function (l) { return it.locs[l.id]; }); if (only.length === 1) out.push('<span class="tag tag--loc">' + esc(only[0].short) + ' only</span>'); }
    return out.join('');
  }
  function priceHtml(it) {
    if (it.price == null) return '<span class="price price--ask">Ask at the counter</span>';
    var out = '<span class="price"><b>' + HD.money(it.price) + '</b>' + (it.priceNote ? '<small>' + esc(it.priceNote) + '</small>' : '') + '</span>';
    if (it.onlinePrice != null && +it.onlinePrice !== +it.price) out += '<span class="price price--online"><b>' + HD.money(it.onlinePrice) + '</b><small>online</small></span>';
    return out;
  }
  V.menuItem = function (it, locId, n, quietLoc, tag) {
    tag = tag || 'h3';
    var av = HD.availability(it, locId || null);
    return '<li class="mi' + (av === 'soldout' ? ' is-out' : '') + (av === 'season' ? ' is-off' : '') + '" data-name="' + esc((it.name + ' ' + it.desc + ' ' + it.group + ' ' + (it.tags || []).join(' ')).toLowerCase()) + '"><span class="mi__art">' + thumb(it, { n: 'm' + n }) + '</span><div class="mi__body"><' + tag + ' class="mi__n">' + esc(it.name) + '</' + tag + '>' + (it.desc ? '<p>' + esc(it.desc) + '</p>' : '') + (it.hours ? '<p class="mi__when">' + V.icon('clock') + esc(it.hours) + '</p>' : '') + '<div class="mi__tags">' + tagsFor(it, locId, quietLoc) + '</div></div><div class="mi__price">' + priceHtml(it) + '</div></li>';
  };
  V.menuCat = function (catId, locId) {
    var c = HD.cat(catId), list = HD.itemsIn(catId).filter(function (i) { return !locId || i.locs[locId]; }), groups = [], seen = {}, n = 0;
    list.forEach(function (i) { var g = i.group || ''; if (!(g in seen)) { seen[g] = groups.length; groups.push({ name: g, items: [] }); } groups[seen[g]].items.push(i); });
    if (!list.length) return '<p class="menu__none">' + (locId && catId === 'coffee' && locId === 'homewood' ? 'Homewood shares its café with Baba Java Coffee. This coffee menu is poured at Cahaba River Road.' : 'Nothing from this part of the case at ' + esc(HD.loc(locId).name) + ' right now.') + '</p>';
    /* when a whole category is carried at one shop only, say it once instead of on every row */
    var carried = HD.state.locations.filter(function (l) { return list.every(function (i) { return i.locs[l.id]; }); }), one = !locId && carried.length === 1 && list.every(function (i) { return HD.state.locations.filter(function (l) { return i.locs[l.id]; }).length === 1; });
    return (one ? '<p class="mcat__where">' + V.icon('pin') + '<span>Poured at ' + esc(carried[0].name) + '.' + (catId === 'coffee' ? ' Homewood shares its café with Baba Java Coffee.' : '') + '</span></p>' : '') + groups.map(function (g) {
      return (g.name ? '<h3 class="menu__group">' + esc(g.name) + '</h3>' : '') + '<ul class="menu__list menu__list--' + catId + '">' + g.items.map(function (i) { return V.menuItem(i, locId, catId + (n++), one, g.name ? 'h4' : 'h3'); }).join('') + '</ul>';
    }).join('');
  };
  /* dozen and half-dozen prices worked out from their published rule */
  V.boxTable = function () {
    var tiers = [['Regular glazed', 'regular-glazed'], ['Other glazed and iced', 'chocolate-glazed'], ['Topped', 'sprinkles'], ['Premium', 'maple-bacon']];
    return '<table class="box"><caption class="sr">Single, half dozen and dozen prices</caption><thead><tr><th scope="col">Donut</th><th scope="col">Each</th><th scope="col">Half dozen</th><th scope="col">Dozen</th></tr></thead><tbody>' + tiers.map(function (t) {
      var it = HD.item(t[1]); if (!it || it.price == null) return '';
      return '<tr><th scope="row">' + t[0] + '</th><td>' + HD.money(it.price) + '</td><td>' + HD.money(HD.boxPrice(it.price, 6)) + '</td><td>' + HD.money(HD.boxPrice(it.price, 12)) + '</td></tr>';
    }).join('') + '</tbody></table>';
  };

  /* ---------- press, testimonials, gallery ---------- */
  function pressLink(p) {
    if (p.check === 'dead') return '<span class="press__dead">The original page is no longer online.</span>' + (p.altUrl ? ' ' + extA(p.altUrl, esc(p.altLabel || 'Read a report of it') + V.icon('ext'), 'press__a') : '');
    return p.url ? extA(p.url, 'Read it at ' + esc(p.outlet) + V.icon('ext'), 'press__a') : '';
  }
  V.pressHome = function () {
    return C().press.filter(function (p) { return p.on && p.national; }).slice(0, 6).map(function (p, i) {
      return '<li class="clip clip--' + (i % 6) + '"><p class="clip__out">' + esc(p.outlet) + '</p><p class="clip__t">' + esc(p.title) + '</p>' + (p.line ? '<p class="clip__l">' + esc(p.line) + '</p>' : '') + '</li>';
    }).join('');
  };
  V.pressList = function (national) {
    var list = C().press.filter(function (p) { return p.on && !!p.national === !!national; });
    if (!list.length) return '<li class="press__none">Nothing here yet.</li>';
    return list.map(function (p, i) {
      return '<li class="press"><div class="press__n">' + (national ? ('0' + (i + 1)).slice(-2) : '') + '</div><div class="press__b"><p class="press__out">' + esc(p.outlet) + (p.year ? ' <span>' + esc(p.year) + '</span>' : '') + '</p><h3>' + esc(p.title) + '</h3>' + (p.line ? '<p>' + esc(p.line) + '</p>' : '') + (p.quote ? '<blockquote>“' + esc(p.quote) + '”</blockquote>' : '') + '<p class="press__links">' + pressLink(p) + '</p></div></li>';
    }).join('');
  };
  V.testimonials = function (kind) {
    return C().testimonials.filter(function (t) { return t.on && (!kind || t.kind === kind); }).map(function (t) {
      return '<figure class="say say--' + esc(t.kind) + '"><blockquote>“' + esc(t.quote) + '”</blockquote><figcaption><b>' + esc(t.who) + '</b>' + (t.where ? ', ' + esc(t.where) : '') + '</figcaption></figure>';
    }).join('');
  };
  V.gallery = function () {
    return C().gallery.filter(function (g) { return g.on; }).map(function (g, i) {
      return '<figure class="shot shot--' + (i % 9) + '"><img src="' + esc(HD.img(g.img, true)) + '"' + (/^data:|^https?:/.test(g.img) ? '' : ' srcset="' + esc(HD.img(g.img, true)) + ' 640w, ' + esc(HD.img(g.img)) + ' 1400w" sizes="(max-width:700px) 60vw, 30vw"') + ' alt="' + esc(g.alt) + '"' + (HD.SIZES && HD.SIZES[g.img] ? ' width="' + HD.SIZES[g.img][0] + '" height="' + HD.SIZES[g.img][1] + '"' : '') + ' loading="lazy" decoding="async">' + (g.credit ? '<figcaption>Photo: ' + esc(g.credit) + '</figcaption>' : '') + '</figure>';
    }).join('');
  };

  /* ---------- events, faqs, careers ---------- */
  V.events = function () {
    var list = HD.upcomingEvents();
    if (!list.length) return '';
    return '<ol class="evs">' + list.map(function (e) {
      var d = HD.parseYmd(e.date), ext = /^https?:/.test(e.link || '');
      return '<li class="ev"><div class="ev__date"><span>' + HD.MON[d.getMonth()].slice(0, 3) + '</span><b>' + d.getDate() + '</b><span>' + DOW[d.getDay()].slice(0, 3) + '</span></div><div class="ev__b"><h3>' + esc(e.title) + '</h3><p class="ev__meta">' + [e.start ? HD.fmtHM(e.start) + (e.end ? ' to ' + HD.fmtHM(e.end) : '') : '', e.where || ''].filter(Boolean).map(esc).join(' · ') + '</p>' + (e.desc ? '<p>' + esc(e.desc) + '</p>' : '') + (e.link ? '<a class="btn btn--line btn--sm" href="' + esc(e.link) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>Details</a>' : '') + '</div></li>';
    }).join('') + '</ol>';
  };
  V.eventsBlock = function () {
    var list = V.events(), l = C().links;
    if (list) return list;
    return '<div class="empty"><div class="empty__art">' + HD.art({ kind: 'ring', top: '#FBD3DD', sprinkles: true }, { n: 'empty' }) + '<span></span><span></span><span></span></div><h2 class="h-lg">Nothing on the calendar <em>right now.</em></h2><p>Ticketed events hosted in-store at 4911 Cahaba River Road are listed here as soon as they are announced.</p><div class="btns">' + (l.mailing ? extA(l.mailing, V.icon('mail') + '<span>Join the mailing list</span>', 'btn btn--pink', 'opens Toast in a new tab') : '') + '<a class="btn btn--line" href="donut-truck.html#book">' + V.icon('truck') + '<span>Book the donut truck</span></a></div></div>';
  };
  V.faqs = function (onlyGroup) {
    var groups = [], seen = {};
    C().faqs.filter(function (f) { return f.on && (!onlyGroup || f.group === onlyGroup); }).forEach(function (f) { if (!(f.group in seen)) { seen[f.group] = groups.length; groups.push({ name: f.group, list: [] }); } groups[seen[f.group]].list.push(f); });
    return groups.map(function (g) {
      return '<section class="faqg">' + (onlyGroup ? '' : '<h2>' + esc(g.name) + '</h2>') + g.list.map(function (f) { return '<details class="faq"><summary><span>' + esc(f.q) + '</span></summary><div class="faq__a"><p>' + esc(f.a) + '</p></div></details>'; }).join('') + '</section>';
    }).join('');
  };
  V.openings = function () {
    var c = C().careers, list = c.openings.filter(function (o) { return o.on; });
    return list.length ? '<ul class="jobs">' + list.map(function (o) { return '<li><h3>' + esc(o.title) + '</h3><p class="jobs__w">' + esc(o.where) + '</p><p>' + esc(o.note) + '</p></li>'; }).join('') + '</ul>' : '<p class="fine">No specific openings are posted right now, but applications are always welcome.</p>';
  };
  V.giftAction = function () {
    var g = link('gift');
    return g ? extA(g, V.icon('gift') + '<span>Send a gift card online</span>', 'btn btn--pink') : '<p class="cnote"><b>Concept note.</b> The online gift card link on the current site no longer opens. Once the owners choose where it should point, it is one field in the dashboard and this becomes a button.</p>';
  };
  V.social = function (cls) {
    var l = C().links, out = '';
    if (l.instagram) out += extA(l.instagram, V.icon('ig') + '<span>Instagram</span>', cls || 'soc');
    if (l.facebook) out += extA(l.facebook, V.icon('fb') + '<span>Facebook</span>', cls || 'soc');
    if (l.twitter) out += extA(l.twitter, V.icon('x') + '<span>X / Twitter</span>', cls || 'soc');
    return out;
  };
  V.heroHead = function () {
    /* "A Little Slice of Heaven. With a Hole in the Middle." -> second sentence set apart */
    var h = C().hero.head, m = /^(.*?[.!?])\s+(.+)$/.exec(h);
    return m ? '<span>' + esc(m[1]) + '</span> <em>' + esc(m[2]) + '</em>' : '<span>' + esc(h) + '</span>';
  };
  V.heroSub = function () { return esc(C().hero.sub); };

  HD.view = V;
})();
