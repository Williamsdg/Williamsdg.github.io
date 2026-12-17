/* The Tiny Bar concept: one shared demo store for the public pages, the staff dashboard and the TV display.
   Everything lives in this browser's localStorage. Nothing is sent anywhere.
   window.TB is the whole API. Works in Node too (build.js loads it for defaults). */
(function (root) {
  'use strict';
  var TZ = 'America/Chicago';
  var K = { live: 'tb.live.v1', draft: 'tb.draft.v1', inbox: 'tb.inbox.v1', sign: 'tb.signage.v1', meta: 'tb.meta.v1', subs: 'tb.subs.v1' };
  var LS = (function () { try { var s = root.localStorage; s.getItem('x'); return s; } catch (e) { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; } })();
  var SS = (function () { try { var s = root.sessionStorage; s.getItem('x'); return s; } catch (e) { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; } })();
  var SCHED = root.TB_SCHEDULE || { games: [], checked: null };

  /* ---------- time, always America/Chicago ---------- */
  var DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DOW3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var fmtParts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23' });
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function chi(d) {
    var o = {}; fmtParts.formatToParts(d || now()).forEach(function (p) { o[p.type] = p.value; });
    var r = { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, dow: DOW3.indexOf(o.weekday) };
    r.ymd = r.y + '-' + pad(r.m) + '-' + pad(r.d); r.hm = pad(r.h) + ':' + pad(r.mi); r.mins = r.h * 60 + r.mi;
    return r;
  }
  /* wall-clock time in Auburn -> a real Date, daylight saving handled */
  function chiDate(ymd, hm) {
    var a = ymd.split('-').map(Number), b = (hm || '00:00').split(':').map(Number);
    var want = Date.UTC(a[0], a[1] - 1, a[2], b[0], b[1] || 0), t = want;
    for (var i = 0; i < 3; i++) { var p = chi(new Date(t)); t += want - Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi); }
    return new Date(t);
  }
  function addDays(ymd, n) { var a = ymd.split('-').map(Number); var d = new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function dowOf(ymd) { var a = ymd.split('-').map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay(); }
  function diffDays(a, b) { return Math.round((Date.UTC.apply(null, splitYmd(b)) - Date.UTC.apply(null, splitYmd(a))) / 864e5); }
  function splitYmd(s) { var a = s.split('-').map(Number); return [a[0], a[1] - 1, a[2]]; }
  /* the demo clock: ?now=2026-12-19T18:30 (Auburn time) pins "now" for this tab so any day can be shown */
  var nowOffset = 0;
  (function () {
    try {
      var q = root.location && new URLSearchParams(root.location.search).get('now');
      if (q === 'real') { SS.removeItem('tb.now'); }
      else if (q && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(q)) { SS.setItem('tb.now', String(chiDate(q.slice(0, 10), q.slice(11, 16)).getTime() - Date.now())); }
      nowOffset = +(SS.getItem('tb.now') || 0) || 0;
    } catch (e) {}
  })();
  function now() { return new Date(Date.now() + nowOffset); }
  function t12(hm, long) {
    if (!hm) return '';
    var a = hm.split(':').map(Number), h = a[0] % 12 || 12, ap = a[0] < 12 ? 'am' : 'pm';
    return h + (a[1] ? ':' + pad(a[1]) : (long ? ':00' : '')) + (long ? ' ' + ap.toUpperCase() : ap);
  }
  function dLong(ymd) { var a = splitYmd(ymd); return DOW[dowOf(ymd)] + ', ' + MON[a[1]] + ' ' + a[2]; }
  function dShort(ymd) { var a = splitYmd(ymd); return DOW3[dowOf(ymd)] + ', ' + MON3[a[1]] + ' ' + a[2]; }
  function dMD(ymd) { var a = splitYmd(ymd); return MON3[a[1]] + ' ' + a[2]; }
  function range(a, b) {
    if (!a) return '';
    if (!b) return t12(a);
    var sa = a.split(':')[0] < 12, sb = b.split(':')[0] < 12;
    return (sa === sb ? t12(a).replace(/am|pm/, '') : t12(a)) + ' to ' + t12(b);
  }
  function days(list) {
    var s = list.slice().sort(), runs = [], i = 0;
    while (i < s.length) { var j = i; while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++; runs.push(j > i ? (j - i > 1 ? DOW3[s[i]] + ' to ' + DOW3[s[j]] : DOW3[s[i]] + ' and ' + DOW3[s[j]]) : DOW[s[i]] + 's'); i = j + 1; }
    return runs.join(', ');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid(p) { return (p || 'x') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- the starting content ----------
     verified:true  = taken from thetinybarauburn.com (text or their menu image), December 2026
     sample:true    = demonstration content, labelled as such wherever it shows */
  function defaults() {
    var today = chi(new Date()).ymd;
    function nextDow(dow, weeks) { var d = (dow - dowOf(today) + 7) % 7; return addDays(today, d + 7 * (weeks || 0)); }
    var M = function (cat, group, name, style, notes, origin, price, extra) {
      var o = { id: (cat + '-' + name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), cat: cat, group: group || '', name: name, style: style || '', notes: notes || '', origin: origin || '', price: price, soldOut: false, featured: false, photo: '', from: '', to: '', verified: true };
      if (extra) for (var k in extra) o[k] = extra[k];
      return o;
    };
    return {
      settings: {
        name: 'The Tiny Bar', street: '550 Main St', city: 'Auburn', state: 'AL', zip: '36830',
        email: 'thetinybarauburn@gmail.com', phone: '',
        instagram: 'https://www.instagram.com/thetinybarauburn/', instagramHandle: '@thetinybarauburn', facebook: 'https://www.facebook.com/thetinybar',
        heroHeadline: 'A Little Slice of the Coast in the Heart of Auburn.',
        heroSub: 'Good wine, great cocktails, small bites, and even better company.',
        heroPhotos: ['cheers', 'storefront', 'clink', 'toast'],
        replyWindow: 'The Tiny Bar responds to all messages within 72 hours.',
        sections: { today: true, menu: true, specials: true, auburn: true, events: true, privateEvents: true, story: true, gallery: true, visit: true },
        notify: { inquiryEmail: true, inquiryText: false, weeklyDigest: true, lowStock: false }
      },
      hours: {
        /* 0 Sunday … 6 Saturday; null = closed */
        regular: { 0: null, 1: null, 2: null, 3: { open: '16:00', close: '22:00' }, 4: { open: '16:00', close: '22:00' }, 5: { open: '16:00', close: '23:00' }, 6: { open: '16:00', close: '23:00' } },
        footballNote: 'Open some select home game Sundays, and earlier on Saturdays during football season.',
        special: [] /* {id, date, kind:'closed'|'hours', open, close, label} */
      },
      announcements: [],  /* {id, text, link, linkText, start, end, active} */
      menu: {
        source: 'Menu and prices are from the menu image on thetinybarauburn.com (August 2026).',
        categories: [
          { id: 'cocktails', name: 'Cocktails', tone: 'coral', blurb: '' },
          { id: 'wine', name: 'Wine', tone: 'teal', blurb: 'By the glass or the bottle.' },
          { id: 'beer', name: 'Beer', tone: 'sun', blurb: '' },
          { id: 'mocktails', name: 'Mocktails', tone: 'seafoam', blurb: '' },
          { id: 'bites', name: 'Small Bites', tone: 'sand', blurb: '' },
          { id: 'pizza', name: 'Pizza', tone: 'coral2', blurb: '' }
        ],
        items: [
          M('cocktails', '', 'The Blush Cloud Rita', '', 'Tequila, pomegranate liqueur, sparkling water, lemon juice, grenadine, cotton candy cloud', '', [11], { featured: true }),
          M('cocktails', '', 'The Espresso Martini', '', 'Whipped vodka, crème de cacao, cold brew, simple syrup', '', [10]),
          M('cocktails', '', 'The Auburn Sunset', '', 'Bourbon, lemon juice, honey syrup', '', [10], { featured: true }),
          M('cocktails', '', 'High Noon', '', 'Black cherry or pineapple', '', [6]),
          M('wine', 'Sparkling & Rosé', 'Maison de Madeleine', 'Brut', 'Lemon zest, Granny Smith apple', 'France', [8, 26]),
          M('wine', 'Sparkling & Rosé', 'Gruet Elderflower', 'Lemon Spritz', 'Elderflower, honey, wild rose', 'New Mexico', [9, 30]),
          M('wine', 'Sparkling & Rosé', 'Lange', 'Rosé of Pinot Noir', 'Raspberry jam, apricot, sea salt', 'Oregon', [9, 30], { featured: true }),
          M('wine', 'Sparkling & Rosé', 'Mionetto', 'Prosecco', 'Golden apple, honey, white peach', 'Italy', [8, 26]),
          M('wine', 'Sparkling & Rosé', 'Mimosa', '', 'Maison de Madeleine Brut', '', [7]),
          M('wine', 'Whites', 'Oyster Bay', 'Pinot Grigio', 'Pear, lemon, nectarine', 'New Zealand', [9, 30]),
          M('wine', 'Whites', 'Dr. L', 'Riesling', 'White peach, lemon zest, mineral', 'Germany', [8, 26]),
          M('wine', 'Whites', 'The Crossings', 'Sauvignon Blanc', 'Flowering herbs, tropical fruits, citrus', 'New Zealand', [8, 26]),
          M('wine', 'Whites', 'Raeburn', 'Chardonnay', 'Honeysuckle, toasted vanilla, cream', 'California', [9, 30]),
          M('wine', 'Whites', 'Villa Pozzi', 'Moscato', 'Apricot, candied orange', 'Italy', [8, 26]),
          M('wine', 'Reds', 'Casillero del Diablo', 'Red Blend', 'Cocoa, black cherry, baking spice', 'Chile', [8, 26]),
          M('wine', 'Reds', 'Evvai', 'Lambrusco', 'Candied cherry, raspberry', 'Italy', [8, 26]),
          M('wine', 'Reds', 'Highlands 41', 'Cabernet Sauvignon', 'Plum, black cherry, tobacco', 'California', [9, 30]),
          M('wine', 'Reds', 'Argyle Bloomhouse', 'Pinot Noir', 'Blackberry, red cherry, black tea', 'Oregon', [10, 30]),
          M('beer', '', 'Kona Brewing Big Wave', 'Golden / Blonde Ale', '4.4% ABV', '', [5]),
          M('beer', '', 'Oyster City Apalach', 'IPA', '6.9% ABV', '', [5]),
          M('beer', '', 'Goat Island Blood Orange', 'Berliner Weisse', '5% ABV', '', [4]),
          M('beer', '', 'Golden Road Mango Cart', 'Fruit Wheat Ale, 16oz', '4.0% ABV', '', [5]),
          M('beer', '', 'Michelob Ultra', 'Light Lager', '4.25% ABV', '', [4]),
          M('beer', '', 'Busch Light', 'Light Lager', '4.1% ABV', '', [3]),
          M('mocktails', '', 'The Pink Fizz', '', 'Cranberry cosmo, sparkling water, simple syrup', '', [6]),
          M('bites', '', 'Garlic Knots', '', 'Marinara sauce', '', [8]),
          M('bites', '', 'Southwest Egg Rolls', '', 'Salsa', '', [9]),
          M('pizza', '', 'Personal Pizza', '8 inch', 'Cheese or pepperoni', '', [8, 9])
        ]
      },
      specials: [
        { id: 'white-wine-wednesday', name: 'White Wine Wednesday', days: [3], start: '', end: '', offers: ['$2 off white wine glasses', '$5 off white wine bottles', '$2 sangria', '$2 off southwest egg rolls'], blurb: '', art: 'white', active: true, from: '', to: '', verified: true },
        { id: 'thursday-bingo', name: 'Thursday Bingo', days: [4], start: '19:00', end: '', offers: ['Bingo at seven o\u2019clock', 'Put on by Blazin Beatz Bingo'], blurb: '', art: 'bingo', active: true, from: '', to: '', verified: true },
        { id: 'red-wine-friday', name: 'Red Wine Friday', days: [5], start: '', end: '', offers: ['$2 off red wine glasses', '$5 off red wine bottles', '$2 off garlic knots'], blurb: '', art: 'red', active: true, from: '', to: '', verified: true },
        { id: 'sparkling-saturday', name: 'Sparkling Saturday', days: [6], start: '', end: '', offers: ['$2 off sparkling wine glasses', '$5 off sparkling wine bottles', '$2 off pizzas'], blurb: '', art: 'sparkling', active: true, from: '', to: '', verified: true },
        { id: 'happy-hour', name: 'Happy Hour', days: [3, 4, 5, 6], start: '16:00', end: '17:00', offers: [], blurb: 'The first hour, Wednesday through Saturday.', art: 'happy', active: true, from: '', to: '', verified: true, happy: true }
      ],
      events: [
        { id: 'bingo', title: 'Bingo Night', type: 'bingo', repeat: 'weekly', dow: 4, date: '', until: '', start: '19:00', end: '', desc: 'Every Thursday at seven. Put on by Blazin Beatz Bingo.', price: '', link: '', linkText: '', art: 'bingo', photo: '', publishAt: '', verified: true },
        { id: 'smp-tasting', title: 'Wine Tasting Night', type: 'tasting', repeat: '', dow: 0, date: nextDow(3, 3), until: '', start: '18:00', end: '21:00', desc: 'Five wines poured and talked through, with live music on the patio. Modeled on the tasting The Tiny Bar hosted in August.', price: '', link: '', linkText: 'RSVP', art: 'tasting', photo: 'bottlepick', publishAt: '', sample: true },
        { id: 'smp-paint', title: 'Sip & Paint', type: 'paint', repeat: '', dow: 0, date: nextDow(3, 1), until: '', start: '19:00', end: '', desc: 'A glass in one hand, a brush in the other. Modeled on the Sip & Paint night from August.', price: '', link: '', linkText: 'Save a seat', art: 'paint', photo: '', publishAt: '', sample: true },
        { id: 'smp-music', title: 'Live Music on the Patio', type: 'music', repeat: '', dow: 0, date: nextDow(5, 0) === today ? nextDow(5, 1) : nextDow(5, 0), until: '', start: '19:00', end: '22:00', desc: 'An acoustic set under the string lights.', price: '', link: '', linkText: '', art: 'music', photo: 'music', publishAt: '', sample: true },
        { id: 'smp-celebrate', title: 'Sparkling Saturday Social', type: 'celebration', repeat: '', dow: 0, date: nextDow(6, 3), until: '', start: '17:00', end: '', desc: 'A dressed-up Saturday with bubbles by the glass and the bottle.', price: '', link: '', linkText: '', art: 'celebration', photo: 'roseglass', publishAt: '', sample: true },
        { id: 'smp-season', title: 'Patio Season Kickoff', type: 'seasonal', repeat: '', dow: 0, date: nextDow(6, 5), until: '', start: '16:00', end: '', desc: 'The patio opens up for the season.', price: '', link: '', linkText: '', art: 'seasonal', photo: 'storefront', publishAt: '', sample: true }
      ],
      gameday: {
        mode: { enabled: false, gameId: '', date: '', expires: '', banner: 'It\u2019s game day in Auburn. War Eagle, y\u2019all.', useHours: false, open: '11:00', close: '23:00' },
        games: clone(SCHED.games || []),
        checked: SCHED.checked || '',
        drinks: ['cocktails-the-auburn-sunset', 'cocktails-high-noon', 'beer-michelob-ultra', 'beer-busch-light'],
        specials: [{ id: 'gd-1', text: '$2 off The Auburn Sunset from open until kickoff', sample: true }, { id: 'gd-2', text: 'Pizza and a pitcher for the table', sample: true }],
        dates: clone(SCHED.dates || []),   /* campus calendar: {id, label, start, end, kind, note, tba} */
        entertainment: '',
        notes: []   /* scheduled weekend announcements: {id, text, start, end} */
      },
      gallery: [
        { id: 'g1', img: 'cheers', caption: 'Cheers under the string lights', home: true },
        { id: 'g2', img: 'roseglass', caption: 'Ros\u00e9, handed over', home: true },
        { id: 'g3', img: 'storefront', caption: 'The patio, all dressed up', home: true },
        { id: 'g4', img: 'clink', caption: 'Everybody in', home: true },
        { id: 'g5', img: 'barstools', caption: 'Two seats at the bar', home: true },
        { id: 'g6', img: 'couple', caption: 'Date night', home: true },
        { id: 'g7', img: 'laugh', caption: 'The walk back from the bar', home: false },
        { id: 'g8', img: 'music', caption: 'Live music on the patio', home: true },
        { id: 'g9', img: 'winebar', caption: 'Follow the neon', home: false },
        { id: 'g10', img: 'pour', caption: 'A proper pour', home: false },
        { id: 'g11', img: 'toast', caption: 'To us', home: true },
        { id: 'g12', img: 'redglass', caption: 'Red, inside', home: false },
        { id: 'g13', img: 'longtable', caption: 'The long table', home: false },
        { id: 'g14', img: 'bottlepick', caption: 'Picking the next bottle', home: false },
        { id: 'g15', img: 'winetable', caption: 'Lined up and chilled', home: false },
        { id: 'g16', img: 'flowers', caption: 'Flowers on the table', home: false },
        { id: 'g17', img: 'welcome', caption: 'First glass is the best glass', home: false }
      ]
    };
  }
  function signageDefaults() {
    return { mode: 'rotate', seconds: 12, slides: { specials: true, cocktails: true, wine: true, events: true, happy: true, gameday: true, promo: true }, promoTitle: 'Book the bar for your next celebration', promoSub: 'Birthdays, showers, graduations, alumni weekends. Ask your bartender or visit the website.', featured: ['cocktails-the-blush-cloud-rita', 'cocktails-the-auburn-sunset', 'wine-lange'], forceGameday: false };
  }
  function inboxDefaults() {
    var t = chi(new Date()).ymd;
    return [
      { id: 'inq-s1', sample: true, name: 'Sample: Graduation party', email: 'guest@example.com', phone: '(334) 555-0142', type: 'Graduation celebration', date: addDays(t, 142), guests: 30, budget: '$1,000 to $2,000', notes: 'Saturday of spring commencement. Patio if the weather holds.', status: 'new', created: chiDate(addDays(t, -1), '14:12').toISOString(), internal: [] },
      { id: 'inq-s2', sample: true, name: 'Sample: Bridal shower', email: 'guest@example.com', phone: '(334) 555-0177', type: 'Bridal shower', date: addDays(t, 51), guests: 18, budget: '$500 to $1,000', notes: 'Afternoon, sparkling wine and small bites.', status: 'contacted', created: chiDate(addDays(t, -4), '09:40').toISOString(), internal: [{ at: chiDate(addDays(t, -3), '11:05').toISOString(), text: 'Sent menu and open dates.' }] },
      { id: 'inq-s3', sample: true, name: 'Sample: Alumni weekend meetup', email: 'guest@example.com', phone: '(205) 555-0109', type: 'Alumni gathering', date: addDays(t, 23), guests: 40, budget: '$2,000 to $3,500', notes: 'Class reunion the Friday before a home game.', status: 'booked', created: chiDate(addDays(t, -9), '16:30').toISOString(), internal: [{ at: chiDate(addDays(t, -8), '10:00').toISOString(), text: 'Deposit taken, patio reserved 5 to 8.' }] }
    ];
  }

  /* ---------- storage ---------- */
  function read(k) { try { var v = LS.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  var listeners = [], chan = null;
  try { if (!root.document) throw 0; chan = new root.BroadcastChannel('tb-demo'); chan.onmessage = function (e) { fire(e.data || 'sync', true); }; } catch (e) { chan = null; }
  if (root.addEventListener) root.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('tb.') === 0) fire('sync', true); });
  function fire(what, remote) { listeners.slice().forEach(function (fn) { try { fn(what, !!remote); } catch (e) { root.console && console.error(e); } }); }
  function write(k, v, what) {
    try { if (v === null) LS.removeItem(k); else LS.setItem(k, JSON.stringify(v)); }
    catch (e) { fire('quota'); throw new Error('This browser\u2019s demo storage is full. Remove an uploaded photo or reset the demo.'); }
    fire(what || 'change'); if (chan) try { chan.postMessage(what || 'change'); } catch (e2) {}
  }
  function previewing() { try { var q = new URLSearchParams(root.location.search).get('preview'); if (q === '1') SS.setItem('tb.preview', '1'); if (q === '0') SS.removeItem('tb.preview'); return SS.getItem('tb.preview') === '1'; } catch (e) { return false; } }
  var PREVIEW = previewing();
  /* content the public sees ('live'), or the dashboard's working copy ('draft' falls back to live) */
  function data(mode) {
    mode = mode || (PREVIEW ? 'draft' : 'live');
    var d = (mode === 'draft' && read(K.draft)) || read(K.live) || defaults();
    return d;
  }
  var TB = {
    TZ: TZ, K: K, DOW: DOW, DOW3: DOW3, MON: MON, MON3: MON3,
    esc: esc, uid: uid, clone: clone, pad: pad,
    now: now, chi: chi, chiDate: chiDate, addDays: addDays, dowOf: dowOf, diffDays: diffDays,
    t12: t12, range: range, days: days, dLong: dLong, dShort: dShort, dMD: dMD,
    clockPinned: function () { return !!nowOffset; },
    preview: PREVIEW,
    defaults: defaults,
    data: data,
    on: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; },
    hasDraft: function () { return !!read(K.draft); },
    meta: function () { return read(K.meta) || { publishedAt: '', draftAt: '' }; },
    /* dashboard edits: TB.edit(d => { d.hours.regular[0] = {...} })  -> saved as a draft */
    edit: function (fn) {
      var d = clone(data('draft')); fn(d); write(K.draft, d, 'draft');
      var m = TB.meta(); m.draftAt = new Date().toISOString(); LS.setItem(K.meta, JSON.stringify(m));
      return d;
    },
    publish: function () {
      var d = read(K.draft); if (!d) return false;
      var m = TB.meta(); m.publishedAt = new Date().toISOString(); m.draftAt = ''; LS.setItem(K.meta, JSON.stringify(m));
      LS.removeItem(K.draft); write(K.live, d, 'publish'); return true;
    },
    discard: function () { var m = TB.meta(); m.draftAt = ''; LS.setItem(K.meta, JSON.stringify(m)); write(K.draft, null, 'discard'); },
    reset: function () { [K.live, K.draft, K.inbox, K.sign, K.meta, K.subs].forEach(function (k) { LS.removeItem(k); }); fire('reset'); if (chan) try { chan.postMessage('reset'); } catch (e) {} },
    /* private event inquiries: saved straight away (no draft step), this browser only */
    inbox: {
      list: function () { return read(K.inbox) || inboxDefaults(); },
      add: function (q) { var l = TB.inbox.list(); q.id = uid('inq'); q.status = 'new'; q.created = new Date().toISOString(); q.internal = []; l.unshift(q); write(K.inbox, l, 'inbox'); return q; },
      update: function (id, patch) { var l = TB.inbox.list(); l.forEach(function (q) { if (q.id === id) for (var k in patch) q[k] = patch[k]; }); write(K.inbox, l, 'inbox'); },
      remove: function (id) { write(K.inbox, TB.inbox.list().filter(function (q) { return q.id !== id; }), 'inbox'); }
    },
    subs: { list: function () { return read(K.subs) || []; }, add: function (email) { var l = TB.subs.list(); l.unshift({ email: email, at: new Date().toISOString() }); write(K.subs, l, 'subs'); } },
    /* TV display settings: also saved straight away so the screen follows the dashboard live */
    signage: {
      get: function () { var s = read(K.sign), d = signageDefaults(); if (!s) return d; for (var k in d) if (!(k in s)) s[k] = d[k]; return s; },
      set: function (patch) { var s = TB.signage.get(); for (var k in patch) s[k] = patch[k]; write(K.sign, s, 'signage'); return s; }
    },
    photo: function (ref, small) { if (!ref) return ''; return /^(data:|https?:|assets\/)/.test(ref) ? ref : 'assets/img/' + ref + (small ? '-sm' : '') + '.webp'; },
    /* shrink an uploaded image in the browser so it fits in demo storage */
    shrink: function (file, max) {
      return new Promise(function (res, rej) {
        var fr = new FileReader(); fr.onerror = function () { rej(new Error('That file could not be read.')); };
        fr.onload = function () {
          var im = new Image(); im.onerror = function () { rej(new Error('That file is not an image this browser can open.')); };
          im.onload = function () { var m = max || 900, s = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .72)); };
          im.src = fr.result;
        }; fr.readAsDataURL(file);
      });
    }
  };

  /* ---------- hours ---------- */
  TB.gamedayOn = function (d, at) {
    var m = d.gameday.mode; if (!m.enabled) return false;
    return !m.expires || (at || now()).getTime() < new Date(m.expires).getTime();
  };
  /* hours for one calendar day in Auburn. source: closed-special | special | gameday | regular */
  TB.hoursFor = function (ymd, d, at) {
    d = d || data();
    var sp = (d.hours.special || []).filter(function (s) { return s.date === ymd; })[0];
    if (sp) return sp.kind === 'closed' ? { closed: true, label: sp.label || 'Closed', source: 'special' } : { open: sp.open, close: sp.close, label: sp.label || 'Special hours', source: 'special' };
    var m = d.gameday.mode;
    if (TB.gamedayOn(d, at) && m.useHours && m.date === ymd) return { open: m.open, close: m.close, label: 'Game day hours', source: 'gameday' };
    var r = d.hours.regular[dowOf(ymd)];
    return r ? { open: r.open, close: r.close, label: '', source: 'regular' } : { closed: true, label: '', source: 'regular' };
  };
  TB.status = function (d, at) {
    d = d || data(); at = at || now();
    var c = chi(at), h = TB.hoursFor(c.ymd, d, at);
    function mins(hm) { var a = hm.split(':').map(Number); return a[0] * 60 + a[1]; }
    if (!h.closed && c.mins >= mins(h.open) && c.mins < mins(h.close)) return { open: true, today: h, label: 'Open now', detail: 'until ' + t12(h.close), short: 'Open until ' + t12(h.close), closesAt: chiDate(c.ymd, h.close) };
    if (!h.closed && c.mins < mins(h.open)) return { open: false, today: h, label: 'Closed', detail: 'opens today at ' + t12(h.open), short: 'Opens at ' + t12(h.open) + ' today', opensAt: chiDate(c.ymd, h.open) };
    for (var i = 1; i <= 21; i++) {
      var y = addDays(c.ymd, i), n = TB.hoursFor(y, d, at);
      if (!n.closed) { var when = i === 1 ? 'tomorrow' : DOW[dowOf(y)]; return { open: false, today: h, label: 'Closed', detail: 'opens ' + when + ' at ' + t12(n.open), short: 'Opens ' + (i === 1 ? 'tomorrow' : DOW3[dowOf(y)]) + ' at ' + t12(n.open), opensAt: chiDate(y, n.open), nextDay: y }; }
    }
    return { open: false, today: h, label: 'Closed', detail: '', short: 'Closed' };
  };
  /* the regular week as rows, joined where neighbouring days match: Wed to Thu 4 to 10pm */
  TB.weekRows = function (d) {
    d = d || data(); var rows = [], order = [1, 2, 3, 4, 5, 6, 0];
    order.forEach(function (dw) {
      var r = d.hours.regular[dw], key = r ? r.open + '-' + r.close : 'closed', last = rows[rows.length - 1];
      if (last && last.key === key) last.to = dw; else rows.push({ key: key, from: dw, to: dw, hours: r });
    });
    return rows.map(function (r) { return { days: r.from === r.to ? DOW[r.from] : DOW[r.from] + ' to ' + DOW[r.to], text: r.hours ? range(r.hours.open, r.hours.close) : 'Closed', closed: !r.hours, has: function (dw) { var i = order.indexOf(dw); return i >= order.indexOf(r.from) && i <= order.indexOf(r.to); } }; });
  };
  TB.upcomingSpecialHours = function (d, at, n) {
    d = d || data(); var t = chi(at || now()).ymd;
    return (d.hours.special || []).filter(function (s) { return s.date >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, n || 6);
  };
  TB.banners = function (d, at) {
    d = d || data(); at = at || now(); var t = at.getTime(), out = [];
    (d.announcements || []).forEach(function (a) {
      if (!a.active) return;
      if (a.start && chiDate(a.start, '00:00').getTime() > t) return;
      if (a.end && chiDate(addDays(a.end, 1), '00:00').getTime() <= t) return;
      out.push({ id: a.id, text: a.text, link: a.link, linkText: a.linkText, kind: 'notice' });
    });
    (d.gameday.notes || []).forEach(function (a) {
      if (a.start && chiDate(a.start, '00:00').getTime() > t) return;
      if (a.end && chiDate(addDays(a.end, 1), '00:00').getTime() <= t) return;
      out.push({ id: a.id, text: a.text, kind: 'gameday' });
    });
    return out;
  };

  /* ---------- specials ---------- */
  TB.specialOn = function (s, ymd) { return s.active && s.days.indexOf(dowOf(ymd)) > -1 && (!s.from || s.from <= ymd) && (!s.to || s.to >= ymd); };
  TB.specialsFor = function (ymd, d) { d = d || data(); return d.specials.filter(function (s) { return TB.specialOn(s, ymd); }); };
  TB.happy = function (d) { d = d || data(); return d.specials.filter(function (s) { return s.happy && s.active; })[0] || null; };
  TB.specialWhen = function (s) { return s.start ? (s.end ? range(s.start, s.end) : 'Starts at ' + t12(s.start)) : 'All evening'; };
  /* the next date (today included) a special runs, only on days the bar is open */
  TB.nextSpecialDate = function (s, d, at) {
    d = d || data(); var c = chi(at || now()), t = c.ymd, h0 = TB.hoursFor(t, d, at), from = (!h0.closed && c.hm >= h0.close) ? 1 : 0;
    for (var i = from; i < 60; i++) { var y = addDays(t, i); if (TB.specialOn(s, y) && !TB.hoursFor(y, d, at).closed) return y; }
    return null;
  };

  /* ---------- events ---------- */
  TB.EVENT_TYPES = { tasting: 'Wine tasting', bingo: 'Bingo night', paint: 'Sip and paint', music: 'Live music', celebration: 'Celebration', seasonal: 'Seasonal', gameday: 'Auburn game day' };
  /* every dated occurrence between two days, recurring events expanded, game days folded in */
  TB.occurrences = function (d, fromYmd, toYmd, opt) {
    d = d || data(); opt = opt || {}; var out = [], nowT = (opt.at || now()).getTime();
    d.events.forEach(function (e) {
      if (e.publishAt && chiDate(e.publishAt, '00:00').getTime() > nowT && !opt.all) return;
      if (e.repeat === 'weekly') {
        var y = fromYmd, guard = 0;
        while (y <= toYmd && guard++ < 400) {
          if (dowOf(y) === +e.dow && (!e.date || y >= e.date) && (!e.until || y <= e.until) && !TB.hoursFor(y, d).closed) out.push(occ(e, y));
          y = addDays(y, 1);
        }
      } else if (e.date && e.date >= fromYmd && e.date <= toYmd) out.push(occ(e, e.date));
    });
    if (opt.games !== false) d.gameday.games.forEach(function (g) {
      if (g.sport !== 'football' || g.date < fromYmd || g.date > toYmd) return;
      out.push({ id: g.id, key: g.id, title: 'Auburn ' + (g.site === 'away' ? 'at ' : 'vs. ') + (g.oppShort || g.opp), type: 'gameday', date: g.date, start: g.time || '', end: '', desc: [g.note ? g.note + '.' : '', g.site === 'home' ? 'Home game at Jordan-Hare Stadium.' : (g.venue ? g.venue + (g.city ? ', ' + g.city : '') + '.' : ''), g.time ? 'Kickoff ' + t12(g.time, true) + ' Central' + (g.tv ? ' on ' + g.tv : '') + '.' : 'Kickoff time not announced yet.'].filter(Boolean).join(' '), price: '', link: 'auburn-weekends.html', linkText: 'Game day details', art: 'gameday', photo: '', game: g, tba: !g.time });
    });
    out.forEach(function (o) { o.startAt = chiDate(o.date, o.start || '00:00'); o.endAt = o.end ? chiDate(o.date, o.end) : (o.type === 'gameday' ? chiDate(o.date, '23:59') : (function () { var h = TB.hoursFor(o.date, d); return chiDate(o.date, h.closed ? '23:59' : h.close); })()); });
    out.sort(function (a, b) { return a.startAt - b.startAt; });
    return out;
    function occ(e, y) { var o = clone(e); o.key = e.id + '@' + y; o.date = y; return o; }
  };
  /* upcoming = not finished yet. Finished events drop off on their own. */
  TB.upcoming = function (d, n, opt) {
    opt = opt || {}; var at = opt.at || now(), t = chi(at).ymd;
    return TB.occurrences(d, t, addDays(t, opt.days || 120), opt).filter(function (o) { return o.endAt.getTime() > at.getTime(); }).slice(0, n || 50);
  };
  TB.eventWhen = function (o) { return o.tba ? 'Time to be announced' : (o.start ? (o.end ? range(o.start, o.end) : t12(o.start)) : ''); };

  /* ---------- Auburn games ---------- */
  TB.SPORTS = { football: 'Football', mbb: 'Men\u2019s basketball', baseball: 'Baseball' };
  TB.gameAt = function (g) { return chiDate(g.date, g.time || '12:00'); };
  TB.games = function (d, sport, at, opt) {
    d = d || data(); at = at || now(); opt = opt || {}; var t = chi(at).ymd;
    return d.gameday.games.filter(function (g) { return (!sport || g.sport === sport) && (opt.all || g.date >= t) && (!opt.home || g.site === 'home'); }).sort(function (a, b) { return TB.gameAt(a) - TB.gameAt(b); });
  };
  /* the game to feature: the one staff picked, else the next football game, else the next game of any sport */
  TB.nextGame = function (d, at) {
    d = d || data(); at = at || now(); var t = chi(at).ymd;
    function live(g) { return g && (g.date > t || (g.date === t && (!g.time || chiDate(g.date, g.time).getTime() + 4 * 36e5 > at.getTime()))); }
    var pick = d.gameday.games.filter(function (g) { return g.featured && live(g); }).sort(function (a, b) { return TB.gameAt(a) - TB.gameAt(b); })[0];
    return pick || TB.games(d, 'football', at).filter(live)[0] || TB.games(d, '', at).filter(live)[0] || null;
  };
  TB.modeGame = function (d) { var m = d.gameday.mode; return d.gameday.games.filter(function (g) { return g.id === m.gameId; })[0] || null; };
  TB.countdown = function (g, at) {
    if (!g) return null; at = at || now();
    if (!g.time) { var n = diffDays(chi(at).ymd, g.date); return { tba: true, days: n, text: n <= 0 ? 'Today' : n === 1 ? 'Tomorrow' : n + ' days' }; }
    var ms = chiDate(g.date, g.time).getTime() - at.getTime(); if (ms <= 0) return { live: true, text: 'Kicked off' };
    var s = Math.floor(ms / 1000); return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  };
  TB.siteLabel = function (g) { return g.site === 'home' ? 'Home' : g.site === 'away' ? 'Away' : 'Neutral site'; };
  /* turn on game day mode for a game; it switches itself off at the end of that day */
  TB.armGameday = function (d, gameId) {
    var g = d.gameday.games.filter(function (x) { return x.id === gameId; })[0], m = d.gameday.mode, t = chi(now()).ymd;
    m.enabled = true; m.gameId = g ? g.id : ''; m.date = g && g.date >= t ? g.date : t;
    m.expires = chiDate(addDays(m.date, 1), '02:00').toISOString();
    return m;
  };
  /* live check against ESPN's public schedule feed. Games staff have locked are left alone. */
  var ESPN = { football: 'football/college-football', mbb: 'basketball/mens-college-basketball', baseball: 'baseball/college-baseball' };
  TB.espn = {
    normalise: function (sport, j) {
      return (j.events || []).map(function (e) {
        var c = e.competitions[0], us = c.competitors.filter(function (x) { return x.team.id === '2'; })[0], them = c.competitors.filter(function (x) { return x.team.id !== '2'; })[0];
        if (!us || !them) return null;
        var p = chi(new Date(e.date)), valid = c.timeValid !== false;
        return { id: 'espn-' + e.id, sport: sport, date: valid ? p.ymd : e.date.slice(0, 10), time: valid ? p.hm : '', opp: them.team.displayName || them.team.location, oppShort: them.team.location || them.team.displayName, site: c.neutralSite ? 'neutral' : us.homeAway, venue: (c.venue && c.venue.fullName) || '', city: (c.venue && c.venue.address && [c.venue.address.city, c.venue.address.state].filter(Boolean).join(', ')) || '', tv: (c.broadcasts || []).map(function (b) { return b.media && b.media.shortName; }).filter(Boolean).join(', '), note: (c.notes && c.notes[0] && c.notes[0].headline) || '', done: c.status && c.status.type && c.status.type.completed, featured: false, locked: false, source: 'ESPN' };
      }).filter(Boolean);
    },
    fetch: function (sport, season) {
      var ctl = root.AbortController ? new root.AbortController() : null, to = ctl && setTimeout(function () { ctl.abort(); }, 9000);
      return root.fetch('https://site.api.espn.com/apis/site/v2/sports/' + ESPN[sport] + '/teams/2/schedule' + (season ? '?season=' + season : ''), ctl ? { signal: ctl.signal } : {}).then(function (r) { clearTimeout(to); if (!r.ok) throw new Error('ESPN answered ' + r.status); return r.json(); }).then(function (j) { return TB.espn.normalise(sport, j); });
    },
    /* merge fresh games into a games list: update unlocked matches, add new ones. Returns {games, added, updated} */
    merge: function (games, fresh) {
      var by = {}, added = 0, updated = 0; games.forEach(function (g) { by[g.id] = g; });
      fresh.forEach(function (f) {
        if (f.done) return; var g = by[f.id];
        if (!g) { games.push(f); added++; return; }
        if (g.locked) return;
        ['date', 'time', 'tv', 'venue', 'city', 'site', 'note', 'opp'].forEach(function (k) { if (f[k] && f[k] !== g[k]) { g[k] = f[k]; updated++; } });
      });
      return { games: games, added: added, updated: updated };
    }
  };

  /* ---------- menu ---------- */
  TB.price = function (it) { return (it.price || []).map(function (p) { return '$' + p; }).join(' / '); };
  TB.inSeason = function (it, at) { var t = chi(at || now()).ymd; return (!it.from || it.from <= t) && (!it.to || it.to >= t); };
  TB.menu = function (d, cat, at) { d = d || data(); return d.menu.items.filter(function (i) { return (!cat || i.cat === cat) && TB.inSeason(i, at); }); };
  TB.item = function (d, id) { return d.menu.items.filter(function (i) { return i.id === id; })[0] || null; };

  /* ---------- calendar files ---------- */
  var VTZ = 'BEGIN:VTIMEZONE\r\nTZID:America/Chicago\r\nBEGIN:STANDARD\r\nDTSTART:19701101T020000\r\nRRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU\r\nTZOFFSETFROM:-0500\r\nTZOFFSETTO:-0600\r\nTZNAME:CST\r\nEND:STANDARD\r\nBEGIN:DAYLIGHT\r\nDTSTART:19700308T020000\r\nRRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU\r\nTZOFFSETFROM:-0600\r\nTZOFFSETTO:-0500\r\nTZNAME:CDT\r\nEND:DAYLIGHT\r\nEND:VTIMEZONE\r\n';
  function icsEsc(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function icsLocal(ymd, hm) { return ymd.replace(/-/g, '') + 'T' + hm.replace(':', '') + '00'; }
  /* o: {title, date, start, end, desc, rule ('WE,TH' weekly days) } */
  TB.ics = function (o, d) {
    d = d || data(); var s = d.settings, h = TB.hoursFor(o.date, d), start = o.start || (h.closed ? '16:00' : h.open), end = o.end || (h.closed ? '22:00' : h.close);
    if (end <= start) end = pad(Math.min(23, +start.split(':')[0] + 2)) + ':' + start.split(':')[1];
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Tiny Bar concept//Williams Digital//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    var ev = ['BEGIN:VEVENT', 'UID:' + (o.key || uid('ev')).replace(/[^a-zA-Z0-9-]/g, '-') + '@thetinybar-concept', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''),
      'DTSTART;TZID=America/Chicago:' + icsLocal(o.date, start), 'DTEND;TZID=America/Chicago:' + icsLocal(o.date, end)];
    if (o.rule) ev.push('RRULE:FREQ=WEEKLY;BYDAY=' + o.rule);
    ev.push('SUMMARY:' + icsEsc(o.title + ' at The Tiny Bar'), 'LOCATION:' + icsEsc('The Tiny Bar, ' + s.street + ', ' + s.city + ', ' + s.state + ' ' + s.zip));
    if (o.desc) ev.push('DESCRIPTION:' + icsEsc(o.desc));
    ev.push('END:VEVENT');
    return lines.join('\r\n') + '\r\n' + VTZ + ev.join('\r\n') + '\r\nEND:VCALENDAR\r\n';
  };
  TB.download = function (name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/calendar' })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  TB.mapsDir = function (d, from) { d = d || data(); var s = d.settings; return 'https://www.google.com/maps/dir/?api=1' + (from ? '&origin=' + encodeURIComponent(from) : '') + '&destination=' + encodeURIComponent('The Tiny Bar, ' + s.street + ', ' + s.city + ', ' + s.state + ' ' + s.zip); };
  TB.address = function (d) { d = d || data(); var s = d.settings; return s.street + ', ' + s.city + ', ' + s.state + ' ' + s.zip; };

  root.TB = TB;
  if (typeof module !== 'undefined' && module.exports) module.exports = TB;
})(typeof window !== 'undefined' ? window : globalThis);
