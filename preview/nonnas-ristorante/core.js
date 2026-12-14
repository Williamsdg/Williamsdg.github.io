/* Nonna's Ristorante concept — shared core: demo store (localStorage) + HTML renderers.
   Runs in the browser and in Node (build.js uses the same renderers to pre-render the menus).
   This is a demonstration data layer. localStorage is not a production database or login. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./seed.js'), null);
  else root.Nonna = factory(root.NONNA_SEED, root);
})(typeof self !== 'undefined' ? self : this, function (SEED, win) {
  var KEY = 'nonnas-concept-v3';
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- time (all restaurant times are Central wall-clock strings) ---------- */
  function centralNow() {
    try {
      var p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return p.year + '-' + p.month + '-' + p.day + 'T' + p.hour + ':' + p.minute;
    } catch (e) { return new Date().toISOString().slice(0, 16); }
  }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function parts(s) { var m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(s || ''); if (!m) return null; return { y: +m[1], mo: +m[2], d: +m[3], h: m[4] == null ? null : +m[4], mi: m[5] == null ? 0 : +m[5] }; }
  function dow(s) { var p = parts(s); return p ? new Date(Date.UTC(p.y, p.mo - 1, p.d)).getUTCDay() : 0; }
  function fmtTime(h, mi) { var ap = h >= 12 ? 'pm' : 'am', hh = h % 12 || 12; return hh + (mi ? ':' + ('0' + mi).slice(-2) : '') + ap; }
  function hhmm(t) { var m = /^(\d\d):(\d\d)/.exec(t || ''); return m ? fmtTime(+m[1], +m[2]) : ''; }
  function fmtDate(s, o) {
    var p = parts(s); if (!p) return ''; o = o || {};
    var out = (o.dow ? DAYS[dow(s)] + ', ' : '') + (o.short ? MONTHS[p.mo - 1].slice(0, 3) : MONTHS[p.mo - 1]) + ' ' + p.d + (o.year === false ? '' : ', ' + p.y);
    if (o.time && p.h != null) out += ' at ' + fmtTime(p.h, p.mi);
    return out;
  }
  function addDays(s, n) { var p = parts(s); var d = new Date(Date.UTC(p.y, p.mo - 1, p.d + n)); return d.toISOString().slice(0, 10); }

  /* ---------- state ---------- */
  function fresh() {
    var s = clone(SEED);
    return { v: s.v, biz: s.biz, content: s.content, regions: s.regions,
      published: { menus: clone(s.menus), items: clone(s.items) }, draft: { menus: clone(s.menus), items: clone(s.items) },
      events: s.events, specials: s.specials, inquiries: s.inquiries, messages: [], log: [], versions: [],
      local: { views: {}, cats: {}, qr: {}, pages: 0 }, clock: '', demoStats: s.demoStats, seq: 1000 };
  }
  var state = null, subs = [];
  function load() {
    if (!win) return fresh();
    try { var raw = win.localStorage.getItem(KEY); if (raw) { var s = JSON.parse(raw); if (s && s.v === SEED.v && s.published && s.draft) return s; } } catch (e) {}
    return fresh();
  }
  function get() { if (!state) state = load(); return state; }
  function save(silent) {
    if (win) { try { win.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { if (win.console) console.warn('Demo storage is full; change not saved.', e); } }
    if (!silent) subs.forEach(function (f) { try { f(state); } catch (e) { if (win && win.console) console.error(e); } });
  }
  function update(fn, logText) {
    var s = get(); fn(s);
    if (logText) { s.log.unshift({ ts: nowStr(), text: logText }); if (s.log.length > 60) s.log.length = 60; }
    save();
  }
  function on(fn) { subs.push(fn); }
  function reset() { state = fresh(); save(); }
  function uid(p) { var s = get(); s.seq += 1; return (p || 'x') + s.seq; }
  function nowStr() { var s = get(); return s.clock || centralNow(); }
  function today() { return nowStr().slice(0, 10); }
  if (win) win.addEventListener('storage', function (e) { if (e.key === KEY) { state = load(); subs.forEach(function (f) { try { f(state); } catch (err) {} }); } });

  /* ---------- draft / publish ---------- */
  function pendingChanges() {
    var s = get(), out = [], pub = {}, key;
    s.published.items.forEach(function (i) { pub[i.id] = i; });
    var seen = {};
    s.draft.items.forEach(function (d) {
      seen[d.id] = 1; var p = pub[d.id];
      if (!p) { out.push({ id: d.id, what: 'New item', name: d.name }); return; }
      var diffs = [];
      for (key in d) { if (key === 'order') continue; if (JSON.stringify(d[key]) !== JSON.stringify(p[key])) diffs.push(key); }
      if (d.order !== p.order) diffs.push('position');
      if (diffs.length) out.push({ id: d.id, what: diffs.map(label).join(', '), name: d.name });
    });
    s.published.items.forEach(function (p) { if (!seen[p.id]) out.push({ id: p.id, what: 'Removed', name: p.name }); });
    if (JSON.stringify(s.draft.menus) !== JSON.stringify(s.published.menus)) out.push({ id: 'menus', what: 'Menu settings or schedule', name: 'Menus' });
    return out;
    function label(k) { return ({ price: 'price', desc: 'description', name: 'name', avail: 'availability', hidden: 'visibility', photo: 'photo', sec: 'category', menu: 'menu', chef: 'chef’s recommendation', popular: 'most popular', seasonal: 'seasonal', diet: 'dietary', wine: 'wine details', opts: 'options', it: 'Italian name', feature: 'homepage feature' })[k] || k; }
  }
  function publish(note) {
    var n = pendingChanges().length;
    update(function (s) {
      s.versions.unshift({ ts: nowStr(), note: note || (n + ' change' + (n === 1 ? '' : 's') + ' published'), snapshot: clone(s.published) });
      if (s.versions.length > 8) s.versions.length = 8;
      s.published = clone(s.draft);
    }, 'Published ' + n + ' menu change' + (n === 1 ? '' : 's'));
    return n;
  }
  function discard() { update(function (s) { s.draft = clone(s.published); }, 'Discarded unpublished menu changes'); }
  function restore(i) { update(function (s) { var v = s.versions[i]; if (v) { s.draft = clone(v.snapshot); } }, 'Loaded an earlier menu version into the draft'); }
  /* instant edits (availability, quick price) write to draft and published together */
  function instant(id, fn, logText) {
    update(function (s) { [s.draft.items, s.published.items].forEach(function (list) { list.forEach(function (i) { if (i.id === id) fn(i); }); }); }, logText);
  }

  /* ---------- queries ---------- */
  function menuState(m, day) {
    if (m.status === 'draft') return 'draft';
    if (m.status === 'archived') return 'archived';
    if (m.expireAt && day > m.expireAt) return 'expired';
    if (m.publishAt && day < m.publishAt) return 'scheduled';
    return 'active';
  }
  function menu(id, src) { var s = get(); return (s[src || 'published'].menus.filter(function (m) { return m.id === id; })[0]) || null; }
  function itemsOf(menuId, src) {
    var s = get(); return s[src || 'published'].items.filter(function (i) { return i.menu === menuId; }).sort(function (a, b) { return a.order - b.order; });
  }
  function item(id, src) { var s = get(); return s[src || 'published'].items.filter(function (i) { return i.id === id; })[0] || null; }
  function eventEnd(e) { return e.end || (e.start.slice(0, 10) + 'T23:59'); }
  function isPast(e, now) { return eventEnd(e) < (now || nowStr()); }
  function upcoming(filter) {
    var now = nowStr();
    return get().events.filter(function (e) { return e.visible !== false && !isPast(e, now) && (!e.publishAt || e.publishAt <= now) && (!filter || filter(e)); })
      .sort(function (a, b) { return a.start < b.start ? -1 : 1; });
  }
  function pastEvents(filter) {
    var now = nowStr();
    return get().events.filter(function (e) { return e.visible !== false && isPast(e, now) && e.kind !== 'closure' && e.kind !== 'hours' && e.kind !== 'announcement' && (!filter || filter(e)); })
      .sort(function (a, b) { return a.start < b.start ? 1 : -1; });
  }
  function activeNotice() {
    var s = get(), n = s.biz.notice, day = today();
    if (n && n.on && n.text && (!n.until || n.until >= day)) return { text: n.text, until: n.until };
    var c = s.events.filter(function (e) { return (e.kind === 'closure' || e.kind === 'hours' || e.kind === 'announcement') && e.visible !== false && e.start.slice(0, 10) <= day && eventEnd(e).slice(0, 10) >= day; })[0];
    return c ? { text: c.title + (c.kind === 'hours' && c.desc ? '. ' + c.desc : ''), until: eventEnd(c).slice(0, 10) } : null;
  }
  function tonight() {
    var s = get(), day = today(), h = s.biz.hours[dow(day)];
    var closed = s.events.some(function (e) { return e.kind === 'closure' && e.visible !== false && e.start.slice(0, 10) <= day && eventEnd(e).slice(0, 10) >= day; });
    if (closed || !h || !h.open) return { open: false, text: 'Closed today' };
    return { open: true, text: 'Dinner ' + hhmm(h.open).replace('pm', '') + ' – ' + hhmm(h.close) };
  }
  function hoursRows() {
    var hs = get().biz.hours, rows = [], i = 0;
    while (i < 7) { var j = i; while (j + 1 < 7 && hs[j + 1].open === hs[i].open && hs[j + 1].close === hs[i].close) j++;
      rows.push({ label: i === j ? hs[i].d : (i === 0 && j === 6 ? 'Every day' : hs[i].d + ' – ' + hs[j].d), text: hs[i].open ? hhmm(hs[i].open) + ' – ' + hhmm(hs[i].close) : 'Closed' }); i = j + 1; }
    return rows;
  }

  /* ---------- renderers ---------- */
  function price(n) { if (n == null || n === '') return ''; n = +n; return (Math.round(n * 100) % 100 === 0) ? String(Math.round(n)) : n.toFixed(2); }
  function img(name, o) {
    o = o || {}; var S = (SEED.sizes || {})[name]; var base = o.base || 'img/';
    if (/^data:/.test(name)) return '<img src="' + name + '" alt="' + esc(o.alt || '') + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + ' loading="lazy" decoding="async">';
    var w = S ? S[0] : '', h = S ? S[1] : '';
    var hasSm = S && S[0] > 700;
    var src = base + name + (o.small && hasSm ? '-sm' : '') + '.webp';
    var srcset = (hasSm && !o.small) ? ' srcset="' + base + name + '-sm.webp 640w, ' + base + name + '.webp ' + S[0] + 'w" sizes="' + (o.sizes || '(max-width: 700px) 100vw, 50vw') + '"' : '';
    return '<img src="' + src + '"' + srcset + ' alt="' + esc(o.alt || '') + '"' + (w ? ' width="' + w + '" height="' + h + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function tags(i) {
    var t = [];
    if (i.chef) t.push('<span class="tag tag-chef">Chef’s recommendation</span>');
    if (i.popular) t.push('<span class="tag">Most popular</span>');
    if (i.seasonal) t.push('<span class="tag">Seasonal</span>');
    (i.diet || []).forEach(function (d) { t.push('<span class="tag tag-diet">' + esc(d) + '</span>'); });
    if (!i.avail) t.push('<span class="tag tag-out">Temporarily unavailable</span>');
    return t.length ? '<p class="mi-tags">' + t.join('') + '</p>' : '';
  }
  function itemPrice(i) {
    if (i.wine) return '';
    if (i.opts && i.opts.length && i.price == null) return '<div class="mi-price mi-price-opts">' + i.opts.map(function (o) { return '<span><small>' + esc(o.label) + '</small> ' + price(o.price) + '</span>'; }).join('') + '</div>';
    return i.price == null ? '' : '<div class="mi-price"><span class="sr">Price </span>' + price(i.price) + '</div>';
  }
  function itemHTML(i, o) {
    o = o || {};
    var photo = i.photo ? '<span class="mi-photo">' + img(i.photo, { small: true, alt: '', base: o.base }) + '</span>' : '';
    var open = o.link ? '<a class="mi-open" href="' + o.link + '#' + i.id + '">' : '<button type="button" class="mi-open" data-item="' + i.id + '" aria-haspopup="dialog">';
    var close = o.link ? '</a>' : '</button>';
    return '<li class="mi' + (i.avail ? '' : ' is-out') + (i.photo ? ' has-photo' : '') + '" id="' + i.id + '" data-id="' + i.id + '">' +
      open + photo + '<span class="mi-main"><span class="mi-name">' + esc(i.name) + '</span>' + (i.it ? '<span class="mi-it" lang="it">' + esc(i.it) + '</span>' : '') +
      (i.desc ? '<span class="mi-desc">' + esc(i.desc) + '</span>' : '') + '</span>' + close +
      itemPrice(i) + tags(i) +
      (i.opts && i.opts.length && i.price != null ? '<p class="mi-opt">' + i.opts.map(function (x) { return esc(x.label) + ' ' + price(x.price) + '.'; }).join(' ') + '</p>' : '') + '</li>';
  }
  function wineHTML(i, o) {
    var w = i.wine, meta = [w.region, w.country, w.vintage].filter(Boolean).join(', ');
    var cells = '<span class="w-p"' + (w.glass == null ? ' aria-hidden="true"' : '') + '>' + (w.glass == null ? '' : '<small>' + (w.size ? 'Split' : 'Glass') + '</small>' + price(w.glass)) + '</span>' +
      '<span class="w-p w-hh"' + (w.hh == null ? ' aria-hidden="true"' : '') + '>' + (w.hh == null ? '' : '<small>Happy Hour</small>' + price(w.hh)) + '</span>' +
      '<span class="w-p"' + (w.bottle == null ? ' aria-hidden="true"' : '') + '>' + (w.bottle == null ? '' : '<small>Bottle</small>' + price(w.bottle)) + '</span>';
    return '<li class="mi wine' + (i.avail ? '' : ' is-out') + '" id="' + i.id + '" data-id="' + i.id + '">' +
      '<button type="button" class="mi-open" data-item="' + i.id + '" aria-haspopup="dialog"><span class="mi-main">' +
      (w.bin ? '<span class="w-bin">Bin ' + esc(w.bin) + '</span>' : '') + '<span class="mi-name">' + esc(i.name) + '</span>' +
      '<span class="mi-desc">' + esc(meta) + (w.size ? ', ' + esc(w.size) : '') + (i.desc ? ' <span class="w-blend">(' + esc(i.desc) + ')</span>' : '') + '</span></span></button>' +
      '<div class="w-prices">' + cells + '</div>' + tags(i) + '</li>';
  }
  function matches(i, q) {
    if (!q) return true; q = q.toLowerCase();
    var hay = [i.name, i.it, i.desc, i.wine ? [i.wine.region, i.wine.country, i.wine.grape, i.wine.vintage, i.wine.type].join(' ') : ''].join(' ').toLowerCase();
    return q.split(/\s+/).every(function (t) { return hay.indexOf(t) > -1; });
  }
  /* m: menu object, list: its items (ordered). o: {q, diet:[], filter:fn, base, link, headingLevel} */
  function menuHTML(m, list, o) {
    o = o || {}; var H = o.headingLevel || 2, shown = 0;
    var html = m.sections.map(function (sec) {
      var its = list.filter(function (i) { return i.sec === sec.id && !i.hidden && matches(i, o.q) && (!o.diet || !o.diet.length || o.diet.every(function (d) { return (i.diet || []).indexOf(d) > -1; })) && (!o.filter || o.filter(i)); });
      if (!its.length) return '';
      shown += its.length;
      var body;
      if (sec.list) body = '<dl class="spirits">' + its.map(function (i) { return '<div><dt>' + esc(i.name) + '</dt><dd>' + esc(i.desc) + '</dd></div>'; }).join('') + '</dl>';
      else if (sec.plain) body = '<ul class="plain-list">' + its.map(function (i) { return '<li>' + esc(i.name) + '</li>'; }).join('') + '</ul>';
      else body = '<ul class="mi-list' + (sec.wine ? ' wine-list' : '') + '">' + its.map(function (i) { return i.wine ? wineHTML(i, o) : itemHTML(i, o); }).join('') + '</ul>';
      return '<section class="msec" id="sec-' + sec.id + '" data-sec="' + sec.id + '" aria-labelledby="h-' + sec.id + '">' +
        '<header class="msec-head"><h' + H + ' id="h-' + sec.id + '">' + esc(sec.name) + '</h' + H + '>' + (sec.sub ? '<p class="msec-sub">' + esc(sec.sub) + '</p>' : '') + '</header>' +
        body + (sec.foot ? '<p class="msec-foot">' + esc(sec.foot) + '</p>' : '') + '</section>';
    }).join('');
    return { html: html, count: shown };
  }
  function notesHTML(m) { return (m.notes && m.notes.length) ? '<ul class="menu-notes">' + m.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : ''; }

  var KIND = { 'wine-dinner': 'Wine dinner', 'wine-class': 'Wine class', holiday: 'Holiday dining', special: 'Seasonal special', promotion: 'Promotion', announcement: 'Announcement', hours: 'Hours change', closure: 'Closure', private: 'Private event' };
  function eventWhen(e) {
    var p = parts(e.start); if (!p) return '';
    var t = (p.h != null && !e.timeTBC && (p.h || p.mi)) ? fmtTime(p.h, p.mi) : '';
    return fmtDate(e.start, { dow: true }) + (t ? ' at ' + t : '');
  }
  function eventHTML(e, o) {
    o = o || {}; var p = parts(e.start), past = o.past;
    var more = '';
    if (e.courses && e.courses.length) more += '<details class="ev-more"><summary>See the menu</summary><ol class="courses">' + e.courses.map(function (c) {
      return '<li><span class="c-n">' + esc(c[0]) + '</span><span class="c-d">' + esc(c[2]) + '</span>' + (c[1] ? '<span class="c-w">' + esc(c[1]) + '</span>' : '') + '</li>'; }).join('') + '</ol></details>';
    if (e.wines && e.wines.length) more += '<details class="ev-more"><summary>Wines poured</summary><ul class="pours">' + e.wines.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></details>';
    if (e.menu && !past) more += '<p class="ev-menu"><a href="' + (e.menu === 'dinner' ? 'menu.html' : 'menu.html?m=' + e.menu) + '">View the dinner menu</a></p>';
    var cta = past ? '' : (e.link ? '<a class="btn btn-line" href="' + esc(e.link) + '" target="_blank" rel="noopener">' + (/closed|coming soon/i.test(e.availability || '') ? 'Event details' : 'Reserve this event') + '<span class="sr"> (opens the restaurant’s current site)</span></a>' : '');
    var hasImg = !!(e.image && o.image !== false);
    return '<article class="ev' + (past ? ' is-past' : '') + (e.demo ? ' is-demo' : '') + (hasImg ? '' : ' no-img') + '" id="ev-' + e.id + '">' +
      '<div class="ev-date" aria-hidden="true"><span class="ev-mo">' + MONTHS[p.mo - 1].slice(0, 3) + '</span><span class="ev-d">' + p.d + '</span><span class="ev-y">' + p.y + '</span></div>' +
      '<div class="ev-body"><p class="ev-kind">' + esc(e.series ? e.series + ', ' + (e.region || '') : (KIND[e.kind] || 'Event')) + (e.demo ? ' <span class="demo-chip">Demonstration entry</span>' : '') + '</p>' +
      '<h3>' + esc(e.title) + '</h3><p class="ev-when">' + esc(eventWhen(e)) + (e.timeTBC ? ' <span class="muted">(time to be announced)</span>' : '') + '</p>' +
      (e.desc ? '<p class="ev-desc">' + esc(e.desc) + '</p>' : '') +
      '<p class="ev-meta">' + [e.priceText ? '<span>' + esc(e.priceText) + '</span>' : '', e.availability ? '<span>' + esc(past ? 'This event has passed' : e.availability) + '</span>' : (past ? '<span>This event has passed</span>' : '')].filter(Boolean).join('') + '</p>' +
      more + cta + '</div>' + (hasImg ? '<div class="ev-img">' + img(e.image, { small: true, alt: '', base: o.base }) + '</div>' : '') + '</article>';
  }

  return {
    SEED: SEED, KEY: KEY, esc: esc, clone: clone,
    get: get, update: update, on: on, reset: reset, uid: uid, save: save,
    nowStr: nowStr, today: today, centralNow: centralNow, fmtDate: fmtDate, fmtTime: fmtTime, hhmm: hhmm, parts: parts, dow: dow, addDays: addDays, MONTHS: MONTHS, DAYS: DAYS,
    pendingChanges: pendingChanges, publish: publish, discard: discard, restore: restore, instant: instant,
    menuState: menuState, menu: menu, itemsOf: itemsOf, item: item, eventEnd: eventEnd, isPast: isPast, upcoming: upcoming, pastEvents: pastEvents,
    activeNotice: activeNotice, tonight: tonight, hoursRows: hoursRows,
    price: price, img: img, itemHTML: itemHTML, wineHTML: wineHTML, menuHTML: menuHTML, notesHTML: notesHTML, eventHTML: eventHTML, eventWhen: eventWhen, matches: matches, KIND: KIND
  };
});
