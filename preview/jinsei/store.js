/* Jinsei concept — one shared store for the public site and Jinsei Management (admin.html).
   Everything lives in this browser's localStorage. Nothing is sent anywhere: no Toast, no OpenTable, no server.
   The shape is ready to move to a database: live/draft documents + an audit log + an uploads table.
   window.JZ is the whole API. Requires data.js (JINSEI_SEED) and photos.js (JINSEI_PHOTOS) first. */
(function (root) {
  'use strict';
  var TZ = 'America/Chicago';
  var K = { live: 'jinsei.live.v1', draft: 'jinsei.draft.v1', undo: 'jinsei.undo.v1', log: 'jinsei.log.v1', up: 'jinsei.uploads.v1', table: 'jinsei.table.v1', saved: 'jinsei.saved.v1' };
  var SEED = root.JINSEI_SEED, PHOTOS = root.JINSEI_PHOTOS || {};
  function mem() { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; }
  var LS = (function () { try { var s = root.localStorage; s.setItem('jz-t', '1'); s.removeItem('jz-t'); return s; } catch (e) { return mem(); } })();
  var SS = (function () { try { var s = root.sessionStorage; s.setItem('jz-t', '1'); s.removeItem('jz-t'); return s; } catch (e) { return mem(); } })();

  /* ================= time, always America/Chicago ================= */
  var DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DOW3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var fmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23' });
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* wall-clock parts in Birmingham for a Date */
  function chi(d) {
    var o = {}; fmt.formatToParts(d || now()).forEach(function (p) { o[p.type] = p.value; });
    var r = { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, dow: DOW3.indexOf(o.weekday) };
    r.ymd = r.y + '-' + pad(r.m) + '-' + pad(r.d); r.hm = pad(r.h) + ':' + pad(r.mi); r.mins = r.h * 60 + r.mi;
    return r;
  }
  /* a Birmingham wall-clock time -> real Date (daylight saving handled). hm may exceed 24:00 */
  function chiDate(ymd, hm) {
    var a = ymd.split('-').map(Number), b = (hm || '00:00').split(':').map(Number);
    var want = Date.UTC(a[0], a[1] - 1, a[2], b[0], b[1] || 0), t = want;
    for (var i = 0; i < 3; i++) { var p = chi(new Date(t)); t += want - Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi); }
    return new Date(t);
  }
  function splitYmd(s) { var a = s.split('-').map(Number); return [a[0], a[1] - 1, a[2]]; }
  function addDays(ymd, n) { var a = splitYmd(ymd); var d = new Date(Date.UTC(a[0], a[1], a[2] + n)); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function dowOf(ymd) { var a = splitYmd(ymd); return new Date(Date.UTC(a[0], a[1], a[2])).getUTCDay(); }
  function mins(hm) { if (!hm) return null; var a = hm.split(':').map(Number); return a[0] * 60 + (a[1] || 0); }
  function hmOf(m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  /* demo clock: ?now=2026-12-19T16:30 pins Birmingham time for this tab; ?now=real clears it */
  var offset = 0;
  (function () {
    try {
      var q = root.location && new URLSearchParams(root.location.search).get('now');
      if (q === 'real') SS.removeItem('jz.now');
      else if (q && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(q)) SS.setItem('jz.now', String(chiDate(q.slice(0, 10), q.slice(11, 16)).getTime() - Date.now()));
      offset = +(SS.getItem('jz.now') || 0) || 0;
    } catch (e) {}
  })();
  function now() { return new Date(Date.now() + offset); }
  function setClock(ymd, hm) { if (!ymd) { offset = 0; SS.removeItem('jz.now'); } else { offset = chiDate(ymd, hm).getTime() - Date.now(); SS.setItem('jz.now', String(offset)); } emit('clock'); }
  function clockPinned() { return offset !== 0; }
  /* "4 PM", "9:30 PM" */
  function t12(hm) {
    if (!hm) return '';
    var m = mins(hm) % 1440, h = Math.floor(m / 60), mi = m % 60, ap = h < 12 ? 'AM' : 'PM';
    if (m === 0) return 'Midnight'; if (m === 720) return 'Noon';
    return (h % 12 || 12) + (mi ? ':' + pad(mi) : '') + ' ' + ap;
  }
  /* "4 – 5 PM", "9 PM – Close" */
  function range(a, b) {
    if (b === 'close') return t12(a) + ' – Close';
    var pa = mins(a) % 1440 < 720, pb = mins(b) % 1440 < 720;
    return (pa === pb ? t12(a).replace(/ (AM|PM)$/, '') : t12(a)) + ' – ' + t12(b);
  }
  function dLong(ymd) { var a = splitYmd(ymd); return DOW[dowOf(ymd)] + ', ' + MON[a[1]] + ' ' + a[2]; }
  function dShort(ymd) { var a = splitYmd(ymd); return DOW3[dowOf(ymd)] + ', ' + MON3[a[1]] + ' ' + a[2]; }
  function dMD(ymd) { var a = splitYmd(ymd); return MON[a[1]] + ' ' + a[2]; }
  function when(date) { var c = chi(date), today = chi(now()).ymd; var day = c.ymd === today ? 'today' : c.ymd === addDays(today, 1) ? 'tomorrow' : DOW[c.dow]; return { day: day, time: t12(c.hm), ymd: c.ymd }; }
  /* compact countdown "1 hr 12 min", "42 min", "38 sec" */
  function span(ms) {
    var s = Math.max(0, Math.round(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    if (d) return d + (d === 1 ? ' day ' : ' days ') + h + ' hr';
    if (h) return h + ' hr ' + (m ? m + ' min' : '');
    if (m) return m + ' min';
    return s + ' sec';
  }
  function clockParts(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 }; }

  /* ================= helpers ================= */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid(p) { return (p || 'x') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function slug(s) { return String(s).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function money(n, cents) { if (n == null || n === '') return ''; n = +n; return (cents || n % 1 ? n.toFixed(2) : String(n)); }
  function read(k) { try { var v = LS.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function write(k, v) {
    try { LS.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { /* out of room: drop undo history first, then retry */
      try { LS.removeItem(K.undo); LS.setItem(k, JSON.stringify(v)); return true; } catch (e2) { return false; }
    }
  }

  /* ================= documents: live (what guests see) and draft (what staff are editing) ================= */
  function ensure() {
    var live = read(K.live);
    if (!live || live.v !== 1) { live = SEED.seed(); live.meta.published = now().toISOString(); write(K.live, live); write(K.draft, live); write(K.log, [{ t: now().toISOString(), kind: 'reset', label: 'Demo data loaded' }]); }
    if (!read(K.draft)) write(K.draft, live);
  }
  ensure();
  function live() { return read(K.live) || SEED.seed(); }
  function draft() { return read(K.draft) || live(); }
  var previewing = (function () {
    try {
      var q = root.location && new URLSearchParams(root.location.search).get('preview');
      if (q === '1') SS.setItem('jz.preview', '1'); else if (q === '0') SS.removeItem('jz.preview');
      return SS.getItem('jz.preview') === '1';
    } catch (e) { return false; }
  })();
  /* the document the current page should show */
  function state() { return previewing ? draft() : live(); }
  function dirty() { return JSON.stringify(stripMeta(draft())) !== JSON.stringify(stripMeta(live())); }
  function stripMeta(s) { var c = clone(s); delete c.meta; return c; }
  var SECTION_NAMES = { restaurant: 'Contact & links', hours: 'Regular hours', exceptions: 'Holiday & temporary hours', happyHour: 'Happy hour', categories: 'Menu categories', items: 'Menu items', drinkSections: 'Drink sections', drinks: 'Cocktails & drinks', notes: 'Menu notes', specials: 'Tonight’s specials', announcements: 'Announcements', content: 'Website content', photos: 'Photos' };
  function diff() {
    var a = live(), b = draft(), out = [];
    Object.keys(SECTION_NAMES).forEach(function (k) { if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) out.push({ key: k, name: SECTION_NAMES[k] }); });
    return out;
  }
  function snapshot(label) {
    var u = read(K.undo) || [];
    u.push({ t: now().toISOString(), label: label, live: LS.getItem(K.live), draft: LS.getItem(K.draft) });
    while (u.length > 12) u.shift();
    write(K.undo, u);
  }
  function log(kind, label) {
    var l = read(K.log) || [];
    l.unshift({ t: now().toISOString(), kind: kind, label: label });
    if (l.length > 80) l.length = 80;
    write(K.log, l);
  }
  /* staff edit -> draft only (guests see it after Publish) */
  function edit(label, fn) {
    snapshot(label);
    var d = draft(); var r = fn(d); if (r && typeof r === 'object' && r.v === 1) d = r;
    d.meta.updated = now().toISOString();
    var ok = write(K.draft, d); log('draft', label); emit('draft');
    return ok;
  }
  /* service-floor change (86 list, close early) -> live AND draft at once */
  function quick(label, fn) {
    snapshot(label);
    var l = live(), d = draft(); fn(l); fn(d);
    l.meta.updated = d.meta.updated = now().toISOString();
    var ok = write(K.live, l) && write(K.draft, d); log('live', label); emit('live');
    return ok;
  }
  function publish(label) {
    snapshot('Publish');
    var d = draft(); d.meta.published = now().toISOString();
    var ok = write(K.live, d) && write(K.draft, d);
    log('publish', label || ('Published: ' + (diff().map(function (x) { return x.name; }).join(', ') || 'no changes')));
    emit('live'); return ok;
  }
  function discard() { snapshot('Discard draft'); write(K.draft, live()); log('draft', 'Discarded unpublished changes'); emit('draft'); }
  function canUndo() { return (read(K.undo) || []).length > 0; }
  function lastUndoLabel() { var u = read(K.undo) || []; return u.length ? u[u.length - 1].label : ''; }
  function undo() {
    var u = read(K.undo) || []; var s = u.pop(); if (!s) return false;
    if (s.live) LS.setItem(K.live, s.live); if (s.draft) LS.setItem(K.draft, s.draft);
    write(K.undo, u); log('undo', 'Undid: ' + s.label); emit('live'); return s.label;
  }
  function reset() {
    [K.live, K.draft, K.undo, K.log, K.up].forEach(function (k) { LS.removeItem(k); });
    ensure(); log('reset', 'Demo data reset'); emit('live');
  }
  function getLog() { return read(K.log) || []; }

  /* ================= uploads (kept out of documents so undo stays small) ================= */
  function uploads() { return read(K.up) || {}; }
  function addUpload(dataUrl, alt) {
    var u = uploads(), key = uid('up');
    u[key] = { src: dataUrl, alt: alt || 'Uploaded photo', credit: 'Uploaded in Jinsei Management', kind: 'upload', t: now().toISOString() };
    if (!write(K.up, u)) return null;
    emit('uploads'); return key;
  }
  function removeUpload(key) { var u = uploads(); delete u[key]; write(K.up, u); emit('uploads'); }

  /* ================= photos ================= */
  var IMG_BASE = root.JZ_IMG_BASE || 'img/';
  function photo(key, want) {
    if (!key) return null;
    if (/^up-/.test(key)) { var u = uploads()[key]; return u ? { key: key, src: u.src, srcset: '', alt: u.alt, credit: u.credit, kind: 'upload', w: 1600, h: 1067, focal: [50, 50], tone: '#2a2622' } : null; }
    var m = PHOTOS[key]; if (!m) return null;
    var sizes = m.sizes, pick = sizes[sizes.length - 1];
    want = want || 1600;
    for (var i = 0; i < sizes.length; i++) if (sizes[i] >= want) { pick = sizes[i]; break; }
    return { key: key, src: IMG_BASE + key + '-' + pick + '.webp', srcset: sizes.map(function (w) { return IMG_BASE + key + '-' + w + '.webp ' + w + 'w'; }).join(', '), alt: m.alt, credit: m.credit, kind: m.kind, w: m.w, h: m.h, focal: m.focal, tone: m.tone };
  }
  function photoKeys() { return Object.keys(PHOTOS).concat(Object.keys(uploads())); }

  /* ================= hours, status and happy hour ================= */
  /* everything about one Birmingham date: base weekly hours, then any exception on that date */
  function dayInfo(s, ymd) {
    var dow = dowOf(ymd), base = s.hours[dow] || { closed: true };
    var info = { ymd: ymd, dow: dow, open: base.open, close: base.close, closed: !!base.closed, exception: null, note: '' };
    (s.exceptions || []).forEach(function (x) {
      if (x.date !== ymd) return;
      info.exception = x; info.note = x.label || '';
      if (x.type === 'closed') info.closed = true;
      else if (x.type === 'hours') { info.closed = false; info.open = x.open || info.open; info.close = x.close || info.close; }
      else if (x.type === 'early') { info.close = x.close || info.close; }
    });
    if (!info.closed) {
      info.openM = mins(info.open); info.closeM = mins(info.close);
      if (info.closeM <= info.openM) info.closeM += 1440; /* past midnight */
      info.openAt = chiDate(ymd, info.open); info.closeAt = new Date(info.openAt.getTime() + (info.closeM - info.openM) * 60000);
    }
    return info;
  }
  /* happy hour windows on a date, clipped to that day's hours */
  function hhWindows(s, ymd) {
    var hh = s.happyHour, info = dayInfo(s, ymd), out = [];
    if (info.closed) return out;
    function add(w, kind, extra) {
      if (!w || !w.start) return;
      var st = mins(w.start), en = w.end === 'close' ? info.closeM : mins(w.end);
      if (en <= st) en += 1440;
      st = Math.max(st, info.openM); en = Math.min(en, info.closeM);
      if (en - st < 5) return;
      var o = { kind: kind, name: w.name, start: hmOf(st), end: w.end === 'close' ? 'close' : hmOf(en), startAt: chiDate(ymd, hmOf(st)), ymd: ymd };
      o.endAt = new Date(o.startAt.getTime() + (en - st) * 60000);
      o.label = range(hmOf(st), w.end === 'close' ? 'close' : hmOf(en));
      if (extra) for (var k in extra) o[k] = extra[k];
      out.push(o);
    }
    if (hh.enabled && hh.days.indexOf(info.dow) >= 0 && (hh.off || []).indexOf(ymd) < 0) {
      add(hh.first, 'first'); add(hh.last, 'last');
    }
    (hh.promos || []).forEach(function (p) { if (p.date === ymd && p.active !== false) add({ name: p.name, start: p.start, end: p.end }, 'promo', { note: p.note || '', sample: !!p.sample, id: p.id }); });
    out.sort(function (a, b) { return a.startAt - b.startAt; });
    return out;
  }
  /* the next (or current) happy hour from a moment */
  function nextHH(s, at) {
    at = at || now(); var today = chi(at).ymd;
    for (var i = 0; i < 10; i++) {
      var ws = hhWindows(s, addDays(today, i));
      for (var j = 0; j < ws.length; j++) {
        var w = ws[j];
        if (w.endAt > at) { w.active = w.startAt <= at; w.ms = w.active ? w.endAt - at : w.startAt - at; return w; }
      }
    }
    return null;
  }
  function nextOpen(s, at) {
    at = at || now(); var today = chi(at).ymd;
    for (var i = 0; i < 21; i++) { var d = dayInfo(s, addDays(today, i)); if (!d.closed && d.openAt > at) return d; }
    return null;
  }
  /* the live restaurant status sentence and everything needed to render it */
  function status(s, at) {
    at = at || now();
    var c = chi(at), today = dayInfo(s, c.ymd), yest = dayInfo(s, addDays(c.ymd, -1));
    var r = { at: at, ymd: c.ymd, today: today, open: false, phase: '', label: '', sub: '', hh: nextHH(s, at), tone: 'closed' };
    /* still inside yesterday's late service (only if hours ever run past midnight) */
    if (!yest.closed && yest.closeAt > at) today = yest;
    var n = nextOpen(s, at), nWhen = n ? when(n.openAt) : null;
    var nTxt = n ? (nWhen.day === 'today' ? 'today' : nWhen.day) + ' at ' + t12(n.open) : '';
    if (today.closed) {
      r.phase = 'closed'; r.label = today.exception ? 'Closed today' + (today.note ? ' for ' + today.note : '') : 'Closed today';
      r.sub = n ? 'Opening ' + nTxt : '';
    } else if (at < today.openAt) {
      r.phase = 'before'; r.tone = 'soon';
      var first = hhWindows(s, today.ymd)[0];
      r.label = 'Opening today at ' + t12(today.open);
      r.sub = first && first.start === hmOf(today.openM) ? first.name + ' begins at ' + t12(first.start) : 'Until ' + t12(today.close) + ' tonight';
    } else if (at < today.closeAt) {
      r.open = true; r.tone = 'open'; r.closesAt = today.closeAt;
      var hh = r.hh && r.hh.active ? r.hh : null;
      if (hh) { r.phase = hh.kind === 'last' ? 'last' : hh.kind === 'first' ? 'first' : 'promo'; r.tone = 'hh'; r.label = hh.name + (hh.kind === 'last' ? ' is happening now' : ' is on now'); r.sub = 'Open tonight until ' + t12(today.close); }
      else { r.phase = 'open'; r.label = 'Open tonight until ' + t12(today.close); r.sub = r.hh && r.hh.ymd === today.ymd ? r.hh.name + ' at ' + t12(r.hh.start) : ''; }
      var left = today.closeAt - at;
      if (left <= 30 * 60000 && !hh) { r.phase = 'closing'; r.label = 'Closing at ' + t12(today.close); }
      if (today.exception && today.exception.type !== 'closed' && today.note) r.sub = (r.sub ? r.sub + ' · ' : '') + today.note;
    } else {
      r.phase = 'after'; r.label = 'Closed for the night'; r.sub = n ? 'Opening ' + nTxt : '';
    }
    r.next = n; r.nextText = nTxt;
    r.todayLine = today.closed ? 'Closed' : range(today.open, today.close);
    return r;
  }
  /* the start of the next service after the current one (used to reset "sold out tonight") */
  function nextServiceStart(s, at) {
    at = at || now(); var c = chi(at), t = dayInfo(s, c.ymd);
    var after = (!t.closed && at < t.closeAt) ? t.closeAt : at;
    var n = nextOpen(s, after);
    return n ? n.openAt : new Date(at.getTime() + 864e5);
  }

  /* ================= menu helpers ================= */
  function itemStatus(it, at) {
    at = at || now();
    if (it.hidden || it.status === 'hidden') return 'hidden';
    if (it.season && (it.season.from || it.season.to)) {
      var ymd = chi(at).ymd;
      if (it.season.from && ymd < it.season.from) return 'scheduled';
      if (it.season.to && ymd > it.season.to) return 'ended';
    }
    if (it.status === 'soldout') return it.until && at >= new Date(it.until) ? 'available' : 'soldout';
    return it.status || 'available';
  }
  function shown(it, at) { var st = itemStatus(it, at); return st !== 'hidden' && st !== 'scheduled' && st !== 'ended'; }
  function itemsIn(s, cat, opts) {
    return s.items.filter(function (it) { return it.cat === cat && (opts && opts.all || shown(it)); }).sort(function (a, b) { return a.order - b.order; });
  }
  function findItem(s, id) { for (var i = 0; i < s.items.length; i++) if (s.items[i].id === id) return s.items[i]; return null; }
  function findDrink(s, id) { for (var i = 0; i < s.drinks.length; i++) if (s.drinks[i].id === id) return s.drinks[i]; return null; }
  function hhEligible(s, it) {
    if (it.hh === false) return false; if (it.hh === true) return true;
    var hh = s.happyHour; if (hh.categories.indexOf(it.cat) < 0) return false;
    /* "Excluding all caviar & lobster" */
    if (/caviar|lobster/i.test(it.name)) return false;
    return true;
  }
  function hhPrice(s, it) {
    if (!hhEligible(s, it) || it.price == null) return null;
    if (it.hhPrice != null && it.hhPrice !== '') return +it.hhPrice;
    return Math.round(it.price * (100 - (s.happyHour.discount || 0))) / 100;
  }
  function drinkHH(s, d) {
    if (d.hh === false) return false; if (d.hh === true) return true;
    if (d.sec === 'cocktails') return !!d.cotw;
    if (s.happyHour.drinkSections.indexOf(d.sec) >= 0) return true;
    if (s.happyHour.drinkGlassWine && /sparkling|white|red/.test(d.sec) && d.prices[0] != null) return true;
    return false;
  }
  function activeSpecials(s, at) {
    at = at || now();
    return (s.specials || []).filter(function (x) {
      if (!x.active) return false;
      if (x.start && at < new Date(x.start)) return false;
      if (x.expires && at >= new Date(x.expires)) return false;
      if (x.qty === 0) return false;
      return true;
    });
  }
  function activeAnnouncements(s, at) {
    at = at || now();
    var RANK = { weather: 0, holiday: 1, limited: 2, dinner: 3, menu: 4, info: 5 };
    var list = (s.announcements || []).map(function (x, i) { return { x: x, i: i }; }).filter(function (o) {
      var x = o.x;
      if (!x.active) return false;
      if (x.start && at < new Date(x.start)) return false;
      if (x.end && at >= new Date(x.end)) return false;
      return true;
    }).sort(function (a, b) {
      var ra = RANK[a.x.kind] != null ? RANK[a.x.kind] : 5, rb = RANK[b.x.kind] != null ? RANK[b.x.kind] : 5;
      return ra - rb || b.i - a.i;
    }).map(function (o) { return o.x; });
    /* an exception today or tomorrow with announce:true speaks for itself */
    var t = chi(at).ymd;
    (s.exceptions || []).forEach(function (x) {
      if (x.announce === false) return;
      if (x.date < t || x.date > addDays(t, 6)) return;
      var line = x.type === 'closed' ? 'Closed ' + (x.date === t ? 'today' : dShort(x.date)) : x.type === 'early' ? 'Closing at ' + t12(x.close) + ' ' + (x.date === t ? 'tonight' : 'on ' + dShort(x.date)) : 'Hours ' + (x.date === t ? 'today' : 'on ' + dShort(x.date)) + ': ' + range(x.open, x.close);
      list.unshift({ id: 'ex-' + x.id, kind: 'holiday', title: line + (x.label ? ' · ' + x.label : ''), body: x.note || '', link: null, auto: true });
    });
    return list;
  }

  /* ================= My Table (a guest's saved dishes, on their own device) ================= */
  var table = {
    get: function () { return read(K.table) || []; },
    has: function (id) { return table.get().some(function (x) { return x.id === id; }); },
    add: function (id, opt) { var t = table.get(); var f = t.filter(function (x) { return x.id === id && (x.opt || '') === (opt || ''); })[0]; if (f) f.qty++; else t.push({ id: id, qty: 1, opt: opt || '' }); write(K.table, t); emit('table'); },
    remove: function (id, opt) { write(K.table, table.get().filter(function (x) { return !(x.id === id && (opt == null || (x.opt || '') === opt)); })); emit('table'); },
    qty: function (id, opt, n) { var t = table.get(); t.forEach(function (x) { if (x.id === id && (x.opt || '') === (opt || '')) x.qty = Math.max(1, Math.min(20, n)); }); write(K.table, t); emit('table'); },
    clear: function () { write(K.table, []); emit('table'); },
    lines: function (s) {
      return table.get().map(function (x) {
        var it = findItem(s, x.id); if (!it) return null;
        var price = x.opt === 'sashimi' && it.price2 != null ? it.price2 : it.price;
        return { id: x.id, opt: x.opt, qty: x.qty, item: it, unit: price, total: price * x.qty, status: itemStatus(it) };
      }).filter(Boolean);
    },
    count: function () { return table.get().reduce(function (a, x) { return a + x.qty; }, 0); }
  };

  /* ================= change events: this tab, other tabs, other windows ================= */
  var subs = [], bc = null;
  try { if (root.document) { bc = new BroadcastChannel('jinsei-demo'); bc.onmessage = function (e) { fire(e.data && e.data.what || 'live', true); }; } } catch (e) {}
  if (root.addEventListener) root.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('jinsei.') === 0) fire(e.key === K.table ? 'table' : e.key === K.draft ? 'draft' : 'live', true); });
  var lastFire = 0;
  function fire(what, remote) { lastFire = Date.now(); subs.slice().forEach(function (fn) { try { fn(what, !!remote); } catch (e) { if (root.console) console.error(e); } }); }
  function emit(what) { fire(what, false); try { bc && bc.postMessage({ what: what, t: Date.now() }); } catch (e) {} }
  function on(fn) { subs.push(fn); return function () { subs = subs.filter(function (f) { return f !== fn; }); }; }

  root.JZ = {
    TZ: TZ, DOW: DOW, DOW3: DOW3, MON: MON, MON3: MON3,
    now: now, chi: chi, chiDate: chiDate, addDays: addDays, dowOf: dowOf, mins: mins, hmOf: hmOf, t12: t12, range: range,
    dLong: dLong, dShort: dShort, dMD: dMD, when: when, span: span, clockParts: clockParts, setClock: setClock, clockPinned: clockPinned,
    clone: clone, esc: esc, uid: uid, slug: slug, money: money,
    live: live, draft: draft, state: state, previewing: previewing, dirty: dirty, diff: diff, SECTION_NAMES: SECTION_NAMES,
    edit: edit, quick: quick, publish: publish, discard: discard, undo: undo, canUndo: canUndo, lastUndoLabel: lastUndoLabel, reset: reset, log: getLog,
    uploads: uploads, addUpload: addUpload, removeUpload: removeUpload, photo: photo, photoKeys: photoKeys, PHOTOS: PHOTOS,
    dayInfo: dayInfo, hhWindows: hhWindows, nextHH: nextHH, nextOpen: nextOpen, status: status, nextServiceStart: nextServiceStart,
    itemStatus: itemStatus, shown: shown, itemsIn: itemsIn, findItem: findItem, findDrink: findDrink, hhEligible: hhEligible, hhPrice: hhPrice, drinkHH: drinkHH,
    activeSpecials: activeSpecials, activeAnnouncements: activeAnnouncements,
    table: table, on: on, emit: emit, KEYS: K
  };
})(typeof window !== 'undefined' ? window : globalThis);
