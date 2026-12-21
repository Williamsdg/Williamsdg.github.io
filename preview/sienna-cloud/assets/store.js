/* Sienna Cloud demo data layer. Shared by the public site and the dashboard.
   Everything lives in this browser (localStorage + IndexedDB for uploaded photos).
   Nothing is sent anywhere: no payments, email or social posting. */
(function () {
  'use strict';
  var KEY = 'sienna-demo-v3', VKEY = 'sienna-visitor-v1', SEED_VERSION = 3;
  var D = window.SC_DATA || { seed: { items: [] }, images: {} };
  var SC = window.SC = window.SC || {};
  var listeners = [];
  var bc = ('BroadcastChannel' in window) ? new BroadcastChannel('sienna-demo') : null;

  /* ---------- dates (local, never UTC) ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function parse(s) { if (!s) return null; var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function nextDow(dow, from) { var d = from || new Date(); var x = addDays(d, 1); while (x.getDay() !== dow) x = addDays(x, 1); return x; }
  SC.iso = iso; SC.parse = parse; SC.addDays = addDays; SC.today = function () { return iso(new Date()); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  SC.MON = MON; SC.MONL = MONL; SC.DOW = DOW; SC.DOWL = DOWL;
  SC.fdate = function (s, long) { var d = parse(s); if (!d) return ''; return long ? DOWL[d.getDay()] + ', ' + MONL[d.getMonth()] + ' ' + d.getDate() : DOW[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate(); };
  SC.fdateY = function (s) { var d = parse(s); return d ? MONL[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() : ''; };
  SC.ftime = function (t) { if (!t) return ''; var p = t.split(':'), h = +p[0], m = p[1]; var ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m !== '00' ? ':' + m : '') + ' ' + ap; };
  SC.ago = function (ts) { var s = (Date.now() - ts) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' hr ago'; var d = Math.round(s / 86400); return d === 1 ? 'yesterday' : d + ' days ago'; };
  SC.money = function (n) { if (n == null || n === '' || isNaN(n)) return ''; return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  SC.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  SC.uid = function (p) { return (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }

  /* ---------- seed ---------- */
  function seed() {
    var now = new Date(), T = function (n) { return iso(addDays(now, n)); };
    var items = JSON.parse(JSON.stringify(D.seed.items || []));
    items.forEach(function (it) {
      if (it.soldAtOffset != null) { it.soldAt = T(it.soldAtOffset); delete it.soldAtOffset; }
      if (it.source === 'demo') { var age = Math.round((parse(SC.today()) - parse('2026-12-20')) / 864e5); if (age > 0) it.addedAt = T(-Math.round((parse('2026-12-20') - parse(it.addedAt)) / 864e5)); }
      var h = hash(it.id);
      it.views = 40 + h % 360 + (it.featured ? 180 : 0) + (it.kind === 'art' ? 90 : 0);
      it.saves = 2 + h % 31 + (it.featured ? 14 : 0);
      if (it.status === 'sold' && !it.soldAt && it.source !== 'site') it.soldAt = T(-30);
    });
    var sat = nextDow(6, now), sat2 = addDays(sat, 14), fri = addDays(sat, 20);
    var appts = [
      { id: 'a1', name: 'Marisol Pruitt', phone: '(334) 555-0142', email: 'marisol.p@example.com', type: 'private', date: T(2), time: '10:00', party: 2, status: 'requested', items: ['SC-0124'], note: 'Looking at the stereo console for our den. Would like to measure it.', created: Date.now() - 3 * 3600e3, demo: true },
      { id: 'a2', name: 'Ben Okafor', phone: '(334) 555-0187', email: 'ben.okafor@example.com', type: 'piece', date: T(3), time: '14:00', party: 1, status: 'requested', items: ['SC-0201'], note: 'Gift for my wife. She loves cardinals.', created: Date.now() - 20 * 3600e3, demo: true },
      { id: 'a3', name: 'Hattie Lowery', phone: '(334) 555-0110', email: '', type: 'commission', date: T(6), time: '11:00', party: 2, status: 'confirmed', items: [], note: 'Watercolor of our family farmhouse near Brundidge.', created: Date.now() - 2 * 864e5, demo: true },
      { id: 'a4', name: 'Carter Nguyen', phone: '(256) 555-0133', email: 'carter.n@example.com', type: 'private', date: T(9), time: '13:00', party: 3, status: 'confirmed', items: ['SC-0130', 'SC-0137'], note: 'Furnishing a first apartment near campus.', created: Date.now() - 3 * 864e5, demo: true },
      { id: 'a5', name: 'Della Simmons', phone: '(334) 555-0198', email: 'della.s@example.com', type: 'pickup', date: T(-3), time: '15:00', party: 1, status: 'completed', items: ['SC-0148'], note: '', created: Date.now() - 8 * 864e5, demo: true },
      { id: 'a6', name: 'Tom Whitfield', phone: '(850) 555-0161', email: '', type: 'private', date: T(-6), time: '10:00', party: 2, status: 'declined', items: [], note: 'Passing through on the way to the beach.', created: Date.now() - 9 * 864e5, demo: true },
      { id: 'a7', name: 'June Abernathy', phone: '(334) 555-0175', email: 'june.a@example.com', type: 'piece', date: T(-12), time: '11:00', party: 1, status: 'completed', items: ['SC-0122'], note: '', created: Date.now() - 15 * 864e5, demo: true }
    ];
    var inq = [
      { id: 'q1', type: 'product', item: 'SC-0124', name: 'Marisol Pruitt', contact: 'marisol.p@example.com', msg: 'Does the stereo console still have the original legs? And would you hold it until Saturday?', status: 'new', notes: [], created: Date.now() - 2 * 3600e3, demo: true },
      { id: 'q2', type: 'commission', item: null, name: 'Rachel Dunn', contact: '(334) 555-0119', msg: 'I loved the portrait of Sam the mastiff. Could you paint our beagle, Biscuit? Something around 11 × 14.', status: 'new', notes: [], created: Date.now() - 9 * 3600e3, demo: true },
      { id: 'q3', type: 'general', item: null, name: 'Luis Ortega', contact: 'luis.o@example.com', msg: 'Will you be open the Saturday after Christmas? Bringing my parents downtown.', status: 'followup', followUp: T(1), notes: [{ t: Date.now() - 864e5, text: 'Check the open day calendar, then text him back.' }], created: Date.now() - 30 * 3600e3, demo: true },
      { id: 'q4', type: 'product', item: 'SC-0302', name: 'Patsy Holloway', contact: 'patsy.h@example.com', msg: 'Can I buy four of the Troy-Geometry card sets for teacher gifts?', status: 'replied', notes: [{ t: Date.now() - 2 * 864e5, text: 'Said yes; she will pick up Friday.' }], created: Date.now() - 3 * 864e5, demo: true },
      { id: 'q5', type: 'appointment', item: 'SC-0201', name: 'Ben Okafor', contact: 'ben.okafor@example.com', msg: 'Requested a viewing of the cardinal piece.', status: 'new', notes: [], created: Date.now() - 20 * 3600e3, demo: true },
      { id: 'q6', type: 'product', item: 'SC-0207', name: 'Graham Pettus', contact: 'graham.pettus@example.com', msg: 'Is See the Beauty: Morning Glories still available? Do you deliver to Montgomery?', status: 'closed', notes: [{ t: Date.now() - 6 * 864e5, text: 'Answered; he is thinking it over.' }], created: Date.now() - 8 * 864e5, demo: true }
    ];
    var wish = [
      { id: 'w1', name: 'Anna Kate Riley', contact: 'akriley@example.com', want: 'A walnut dresser or chest, six drawers if possible', style: 'Mid-Century Modern', cats: ['furniture', 'mcm'], budget: [200, 450], status: 'open', created: Date.now() - 5 * 864e5, notified: [], demo: true },
      { id: 'w2', name: 'Mike Tran', contact: '(334) 555-0150', want: 'Starburst clock, brass or gold', style: 'Mid-Century Modern', cats: ['mcm', 'decor'], budget: [0, 175], status: 'open', created: Date.now() - 11 * 864e5, notified: [], demo: true },
      { id: 'w3', name: 'Lorraine Bishop', contact: 'lorraine.b@example.com', want: 'Green or amber art glass for a kitchen window sill', style: 'Mid-Century Modern', cats: ['decor'], budget: [20, 80], status: 'open', created: Date.now() - 2 * 864e5, notified: [], demo: true },
      { id: 'w4', name: 'Sam Hendrix', contact: 'sam.hendrix@example.com', want: 'A Birds Inspire original with a bluebird or wren', style: 'Fine art', cats: ['art'], budget: [150, 350], status: 'open', created: Date.now() - 20 * 864e5, notified: [], demo: true },
      { id: 'w5', name: 'Priya Desai', contact: 'priya.d@example.com', want: 'A swag lamp for a reading corner', style: 'Retro', cats: ['lighting'], budget: [50, 200], status: 'found', created: Date.now() - 32 * 864e5, notified: ['SC-0103'], demo: true }
    ];
    return {
      v: SEED_VERSION, seededAt: Date.now(),
      items: items,
      rooms: JSON.parse(JSON.stringify(D.seed.rooms || [])),
      appts: appts, inquiries: inq, wishlists: wish,
      status: { mode: 'appointment', until: null, message: '', updatedAt: Date.now() },
      openDays: [
        { id: 'o1', date: iso(sat), start: '10:00', end: '14:00', title: 'Saturday open studio', demo: true },
        { id: 'o2', date: iso(sat2), start: '10:00', end: '14:00', title: 'Saturday open studio', demo: true },
        { id: 'o3', date: iso(fri), start: '16:00', end: '19:00', title: 'Evening open house', demo: true }
      ],
      announcements: [
        { id: 'n1', text: 'Gift idea: Birds Inspire and Troy-Geometry card sets, ready to wrap.', link: 'prints-cards.html', start: T(-4), end: T(6), demo: true },
        { id: 'n2', text: 'Open studio this weekend with new mid-century pieces.', link: 'visit.html', start: T(-30), end: T(-23), demo: true }
      ],
      blocked: [T(4), iso(new Date(now.getFullYear(), 11, 25)), iso(new Date(now.getFullYear() + 1, 0, 1))].filter(function (v, i, a) { return a.indexOf(v) === i; }),
      settings: {
        durations: { private: 45, piece: 30, commission: 60, pickup: 15 },
        days: [2, 3, 4, 5, 6], slots: ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00']
      },
      content: {
        heroA: 'Some things are found.', heroB: 'Others are created.',
        heroSub: 'Original art, vintage treasures and objects with another story to tell. Collected and created in downtown Troy, Alabama.',
        heroPhoto: 'st-gallery-hall', insidePhoto: 'st-front-room',
        jerry: 'Born and raised in Oklahoma, Jerry arrived in Alabama in the summer of 2000 and chaired the Department of Art and Design at Troy University for a decade, then taught design there until retirement. He has spent more than 40 years in illustration, print and web design, branding, advertising and fine art.',
        lana: 'Lana and Jerry love to \u201cmeander through thrift stores\u201d together. It was Lana who put up the backyard bird feeders that started the Birds Inspire series, and her famous chocolate-chip cookies were on the menu for the studio\u2019s grand opening.',
        phone: '(334) 268-1304', phoneNote: 'Texts welcome', email: 'jjkees@gmail.com',
        address: '113 N. Three Notch Street', city: 'Troy, Alabama 36081', facebook: 'https://www.facebook.com/Sienna-Cloud-106300587999148',
        commissions: 'open', commissionNote: 'Taking a small number of watercolor and portrait commissions. Start with a conversation.'
      },
      journal: [], hiddenPosts: [],
      log: [{ t: Date.now(), text: 'Demo data loaded' }]
    };
  }

  /* ---------- load / save ---------- */
  var state;
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === SEED_VERSION) return s; } catch (e) { }
    var s2 = seed(); try { localStorage.setItem(KEY, JSON.stringify(s2)); } catch (e) { } return s2;
  }
  state = load();
  SC.state = function () { return state; };
  function emit(src) { listeners.forEach(function (fn) { try { fn(src); } catch (e) { console.error(e); } }); }
  SC.on = function (fn) { listeners.push(fn); };
  SC.save = function (mut, logText) {
    if (mut) mut(state);
    if (logText) { state.log.unshift({ t: Date.now(), text: logText }); state.log = state.log.slice(0, 80); }
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { SC.toast && SC.toast('This browser is out of demo storage space. Reset the demo to free it.'); }
    if (bc) bc.postMessage({ k: 'state' });
    emit('local');
  };
  function reloadFromStorage(src) { state = load(); emit(src); }
  window.addEventListener('storage', function (e) { if (e.key === KEY) reloadFromStorage('remote'); if (e.key === VKEY) { visitor = loadV(); emit('remote'); } });
  if (bc) bc.onmessage = function (e) { if (e.data && e.data.k === 'state') reloadFromStorage('remote'); if (e.data && e.data.k === 'visitor') { visitor = loadV(); emit('remote'); } };
  SC.reset = function () {
    localStorage.removeItem(KEY); localStorage.removeItem(VKEY);
    state = load(); visitor = loadV();
    SC.media.clear();
    if (bc) bc.postMessage({ k: 'state' });
    emit('local');
  };

  /* ---------- visitor (favorites + cart) ---------- */
  function loadV() { try { var v = JSON.parse(localStorage.getItem(VKEY)); if (v && v.favs) return v; } catch (e) { } return { favs: [], cart: [] }; }
  var visitor = loadV();
  SC.visitor = function () { return visitor; };
  SC.saveV = function (mut) { mut(visitor); localStorage.setItem(VKEY, JSON.stringify(visitor)); if (bc) bc.postMessage({ k: 'visitor' }); emit('local'); };
  SC.isFav = function (id) { return visitor.favs.indexOf(id) >= 0; };
  SC.toggleFav = function (id) {
    var on = !SC.isFav(id);
    SC.saveV(function (v) { if (on) v.favs.unshift(id); else v.favs = v.favs.filter(function (x) { return x !== id; }); });
    SC.save(function (s) { var it = SC.item(id); if (it) it.saves = Math.max(0, (it.saves || 0) + (on ? 1 : -1)); });
    return on;
  };
  SC.cartCount = function () { return visitor.cart.reduce(function (a, l) { return a + l.qty; }, 0); };
  SC.addToCart = function (id, variant, qty) {
    var it = SC.item(id); if (!it) return false;
    SC.saveV(function (v) {
      var l = v.cart.filter(function (x) { return x.id === id && (x.variant || '') === (variant || ''); })[0];
      var unique = it.kind === 'found' || it.kind === 'art';
      if (l) { if (!unique) l.qty += qty || 1; } else v.cart.push({ id: id, variant: variant || '', qty: unique ? 1 : (qty || 1) });
    });
    return true;
  };

  /* ---------- items ---------- */
  SC.items = function () { return state.items; };
  SC.item = function (k) { for (var i = 0; i < state.items.length; i++) { var it = state.items[i]; if (it.id === k || it.slug === k) return it; } return null; };
  SC.nextId = function () { var m = 0; state.items.forEach(function (it) { var n = parseInt(it.id.replace(/\D/g, ''), 10); if (n < 900 && n > m) m = n; }); var n2 = Math.max(m + 1, 149); while (SC.item('SC-' + ('000' + n2).slice(-4))) n2++; return 'SC-' + ('000' + n2).slice(-4); };
  SC.slugify = function (s) { return String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'piece'; };
  SC.isPublic = function (it) { return it.status !== 'archived' || it.notForSale; };
  SC.CATS = [
    { k: 'antiques', label: 'Antiques & vintage', page: 'antiques-vintage.html' },
    { k: 'mcm', label: 'Mid-century modern', page: 'mid-century-modern.html' },
    { k: 'furniture', label: 'Furniture', page: 'furniture.html' },
    { k: 'decor', label: 'Home decor', page: 'home-decor.html' },
    { k: 'lighting', label: 'Lighting', page: 'collection.html?cat=lighting' },
    { k: 'art', label: 'Original fine art', page: 'fine-art.html' },
    { k: 'prints', label: 'Prints & cards', page: 'prints-cards.html' }
  ];
  SC.catLabel = function (k) { var c = SC.CATS.filter(function (x) { return x.k === k; })[0]; return c ? c.label : k; };
  SC.ORIGINS = { original: 'Original condition', restored: 'Restored', repurposed: 'Repurposed', created: 'Created in the studio' };
  SC.STATUS = { available: 'Available', hold: 'On hold', sold: 'Sold', archived: 'Archived' };
  SC.isNew = function (it) { var d = parse(it.addedAt); return d && (new Date() - d) / 864e5 <= 30 && it.status !== 'sold'; };
  SC.priceText = function (it) { if (it.notForSale) return 'Not for sale'; if (it.price == null || it.price === '') return 'Ask for price'; return SC.money(it.price) + (it.priceNote ? ' ' + it.priceNote : ''); };

  /* ---------- studio status ---------- */
  SC.studio = function () {
    var s = state.status, now = new Date(), today = iso(now);
    var mode = s.mode, until = s.until;
    if (mode === 'open' && until) { var p = until.split(':'); var u = new Date(); u.setHours(+p[0], +p[1], 0, 0); if (now > u) { mode = 'appointment'; until = null; } }
    var upcoming = state.openDays.filter(function (o) { return o.date > today || (o.date === today && o.end > pad(now.getHours()) + ':' + pad(now.getMinutes())); }).sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
    var openToday = upcoming.filter(function (o) { return o.date === today; })[0];
    var hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    if (mode !== 'closed' && openToday && openToday.start <= hm && openToday.end > hm) { mode = 'open'; until = openToday.end; }
    var label = mode === 'open' ? 'Open now' + (until ? ' until ' + SC.ftime(until) : '') : mode === 'closed' ? 'Closed' + (s.message ? ': ' + s.message : '') : 'By appointment';
    var next = upcoming.filter(function (o) { return !(mode === 'open' && o === openToday); })[0] || null;
    return { mode: mode, until: until, label: label, message: s.message, next: next, upcoming: upcoming };
  };
  SC.announcements = function () { var t = SC.today(); return state.announcements.filter(function (a) { return (!a.start || a.start <= t) && (!a.end || a.end >= t); }); };

  /* ---------- appointments ---------- */
  SC.APPT_TYPES = { private: 'Private shopping visit', piece: 'See a specific piece', commission: 'Commission conversation', pickup: 'Pick up a purchase' };
  SC.slotsFor = function (date, type) {
    var d = parse(date); if (!d) return [];
    var st = state, today = SC.today();
    if (date < today || st.blocked.indexOf(date) >= 0 || st.settings.days.indexOf(d.getDay()) < 0) return [];
    var taken = st.appts.filter(function (a) { return a.date === date && (a.status === 'confirmed' || a.status === 'requested'); }).map(function (a) { return a.time; });
    return st.settings.slots.map(function (t) { return { time: t, free: taken.indexOf(t) < 0 }; });
  };

  /* ---------- images ---------- */
  var BASE_IMG = 'img/';
  SC.imgInfo = function (id) { return D.images[id]; };
  SC.pic = function (id, o) {
    o = o || {};
    var alt = SC.esc(o.alt || ''), cls = o.cls ? ' class="' + o.cls + '"' : '';
    if (!id) return '<img' + cls + ' alt="' + alt + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">';
    if (String(id).indexOf('idb:') === 0) return '<img' + cls + ' data-idb="' + id.slice(4) + '" alt="' + alt + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">';
    var m = D.images[id]; if (!m) return '<img' + cls + ' alt="' + alt + '" src="' + BASE_IMG + id + '">';
    var ws = m.ws, srcset = ws.map(function (w) { return BASE_IMG + id + '-' + w + '.webp ' + Math.min(w, m.w) + 'w'; }).join(', ');
    var big = ws[ws.length - 1], first = o.big ? big : ws[Math.min(1, ws.length - 1)];
    var h = Math.round(m.h * Math.min(big, m.w) / m.w), w = Math.min(big, m.w);
    return '<img' + cls + ' src="' + BASE_IMG + id + '-' + first + '.webp" srcset="' + srcset + '" sizes="' + (o.sizes || '(max-width: 700px) 100vw, 50vw') + '" width="' + w + '" height="' + h + '" alt="' + alt + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" style="background:' + m.c + '">';
  };
  SC.ratio = function (id) { var m = D.images[id]; return m ? m.w / m.h : 1; };
  SC.src = function (id, w) { if (String(id).indexOf('idb:') === 0) return null; var m = D.images[id]; if (!m) return BASE_IMG + id; var ws = m.ws; var pick = ws[ws.length - 1]; if (w) { for (var i = 0; i < ws.length; i++) if (ws[i] >= w) { pick = ws[i]; break; } } return BASE_IMG + id + '-' + pick + '.webp'; };

  /* ---------- uploaded photos: IndexedDB ---------- */
  var dbp = null, urlCache = {};
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open('sienna-media', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('img'); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function resize(file, max) {
    return new Promise(function (res, rej) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        try { var d = c.toDataURL('image/jpeg', 0.84), bin = atob(d.split(',')[1]), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); res({ blob: new Blob([u8], { type: 'image/jpeg' }), w: c.width, h: c.height }); } catch (e) { rej(new Error('Could not read that photo')); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('That file is not a photo this browser can read')); };
      img.src = url;
    });
  }
  SC.media = {
    put: function (file) {
      return resize(file, 1600).then(function (r) {
        var id = SC.uid('m');
        return db().then(function (d) { return new Promise(function (res, rej) { var tx = d.transaction('img', 'readwrite'); tx.objectStore('img').put(r.blob, id); tx.oncomplete = function () { res('idb:' + id); }; tx.onerror = function () { rej(tx.error); }; }); });
      });
    },
    url: function (id) {
      if (urlCache[id]) return Promise.resolve(urlCache[id]);
      return db().then(function (d) { return new Promise(function (res) { var rq = d.transaction('img').objectStore('img').get(id); rq.onsuccess = function () { if (rq.result) { urlCache[id] = URL.createObjectURL(rq.result); res(urlCache[id]); } else res(null); }; rq.onerror = function () { res(null); }; }); }).catch(function () { return null; });
    },
    hydrate: function (root) {
      (root || document).querySelectorAll('img[data-idb]').forEach(function (im) {
        var id = im.getAttribute('data-idb'); if (im.dataset.done === id) return;
        SC.media.url(id).then(function (u) { if (u) { im.src = u; im.dataset.done = id; } else { im.alt = im.alt || 'Photo not available in this browser'; im.classList.add('missing'); } });
      });
    },
    clear: function () { urlCache = {}; try { db().then(function (d) { d.transaction('img', 'readwrite').objectStore('img').clear(); }); } catch (e) { } }
  };
  SC.srcAsync = function (id, w) { if (String(id).indexOf('idb:') === 0) return SC.media.url(id.slice(4)); return Promise.resolve(SC.src(id, w)); };

  /* ---------- urls ---------- */
  SC.siteBase = function () {
    var l = location;
    if (l.protocol === 'file:') return 'https://williamsdigital.io/preview/sienna-cloud/';
    return l.origin + l.pathname.replace(/[^/]*$/, '');
  };
  SC.pieceUrl = function (it) { return SC.siteBase() + 'piece.html?id=' + encodeURIComponent(it.id); };
})();
