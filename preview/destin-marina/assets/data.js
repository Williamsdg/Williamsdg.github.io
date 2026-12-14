/* Destin Marina concept: shared demo data + store.
   Loaded by the public pages, the dashboard, and the static build (Node).
   Everything lives in this browser's localStorage. Nothing is sent anywhere. */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m; else root.DM = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KEY = 'destinMarina.concept.v1';
  var MIN = 60000, HOUR = 3600000, DAY = 86400000;

  var STATUSES = {
    in:       { label: 'In stock',             short: 'In stock' },
    limited:  { label: 'Limited availability', short: 'Limited' },
    out:      { label: 'Sold out',             short: 'Sold out' },
    seasonal: { label: 'Seasonal',             short: 'Seasonal' },
    soon:     { label: 'Expected soon',        short: 'Expected soon' }
  };
  var STATUS_ORDER = ['in', 'limited', 'out', 'seasonal', 'soon'];
  var MARINA = { open: 'Open', limited: 'Limited service', closed: 'Closed' };
  var LAUNCH = { open: 'Ramp open', busy: 'Ramp busy', closed: 'Ramp closed' };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var ROLES = {
    owner:   { label: 'Owner',          can: ['overview', 'quick', 'bait', 'launch', 'store', 'content', 'inquiries', 'settings'] },
    manager: { label: 'Store manager',  can: ['overview', 'quick', 'bait', 'launch', 'store', 'content', 'inquiries'] },
    dock:    { label: 'Dock attendant', can: ['overview', 'quick', 'bait', 'launch'] }
  };

  function seed(now) {
    now = now || Date.now();
    var b = function (id, name, category, status, art, qty, low, note, agoMin) {
      return { id: id, name: name, category: category, status: status, art: art, img: '', price: null, unit: '',
        qty: qty, low: low, note: note || '', hidden: false, updatedAt: now - agoMin * MIN };
    };
    var p = function (id, name, category, avail, note, featured, seasonal) {
      return { id: id, name: name, category: category, price: null, avail: avail || 'in', note: note || '',
        featured: !!featured, seasonal: !!seasonal, img: '' };
    };
    return {
      v: 1,
      seededAt: now,
      business: {
        name: 'Destin Marina',
        tagline: 'Family owned and operated',
        est: '1970',
        phone: '850-837-2470',
        email: 'destinmarina@gmail.com',
        street: '7 Calhoun Avenue',
        city: 'Destin', state: 'FL', zip: '32541',
        lat: 30.39692, lon: -86.51555,
        facebook: 'https://www.facebook.com/destinmarina70/',
        instagram: ''
      },
      status: {
        marina: 'open', marinaNote: '',
        launch: 'open', launchNote: '',
        closure: { active: false, title: 'Boat launch closed', message: '', until: '' },
        updatedAt: now - 38 * MIN
      },
      /* Hours are NOT published on the marina's current site. These are sample values. */
      hours: {
        sample: true,
        days: [0, 1, 2, 3, 4, 5, 6].map(function () { return { open: '06:00', close: '18:00', closed: false }; }),
        seasons: [
          { id: 's1', name: 'Summer season', from: '05-23', to: '09-07', open: '05:30', close: '19:00', active: false },
          { id: 's2', name: 'Winter season', from: '11-01', to: '02-28', open: '06:30', close: '17:00', active: false }
        ],
        updatedAt: now - 3 * DAY
      },
      /* Prices below are the ones published on thedestinmarina.com/our-services-2 (page last edited April 2026). */
      rates: [
        { id: 'r1', group: 'launch',  name: 'Boat launch',                    price: 30, unit: 'per launch', note: 'Dock attendants are on hand to help. Tips are appreciated.' },
        { id: 'r2', group: 'launch',  name: 'Kayak or paddle board launch',   price: 15, unit: 'per launch', note: '' },
        { id: 'r3', group: 'parking', name: 'Vehicle parking without a trailer', price: 15, unit: '',        note: '' }
      ],
      ratesUpdatedAt: now - 9 * DAY,
      arrival: {
        steps: [
          'Head for 7 Calhoun Avenue. The marina is on the bay side of town, just north of the Destin bridge.',
          'Launching a boat is $30. Kayaks and paddle boards are $15.',
          'Dock attendants are on hand to help you launch. Tips are appreciated.',
          'Parking a vehicle without a trailer is $15. Trailers cannot be left overnight.'
        ],
        trailer: 'Trailers cannot be left overnight. Call ahead with any questions about trailer parking for the day.',
        payment: ''
      },
      /* Bait TYPES come from the marina's services page. Stock levels, counts and statuses are sample data. */
      bait: [
        b('b1', 'Live shrimp',    'live',   'in',       'shrimp',  14, 4, 'Harder to come by from mid-June through July, when shrimp move to deeper water.', 22),
        b('b2', 'Pinfish',        'live',   'limited',  'pinfish',  3, 4, '', 22),
        b('b3', 'Bull minnows',   'live',   'soon',     'minnow',   0, 2, 'We carry these now and then.', 190),
        b('b4', 'Fiddler crabs',  'live',   'seasonal', 'fiddler',  0, 2, 'We carry these now and then.', 2900),
        b('b5', 'Cigar minnows',  'frozen', 'in',       'cigar',   26, 6, '', 64),
        b('b6', 'Squid',          'frozen', 'in',       'squid',   18, 5, '', 64),
        b('b7', 'Finger mullet',  'frozen', 'out',      'mullet',   0, 4, '', 96),
        b('b8', 'Frozen shrimp',  'frozen', 'in',       'shrimp',  21, 5, '', 64),
        b('b9', 'Chum',           'frozen', 'in',       'chum',    12, 3, '', 64),
        b('b10', 'Bonito',        'frozen', 'limited',  'bonito',   2, 3, '', 41)
      ],
      baitNotice: 'Bait sells through fast on busy mornings. Call before you drive over if you are counting on something.',
      /* Product lines come from the marina's services page and its own store photos. No prices are published. */
      categories: [
        { id: 'merch',  name: 'Marina merchandise', photo: 'counter',     blurb: 'Destin Marina shirts, hats and stickers, on the rack by the counter.' },
        { id: 'snacks', name: 'Snacks and drinks',  photo: 'snacks',      blurb: 'Chips, snacks and cold drinks for the cooler.' },
        { id: 'ice',    name: 'Ice',                photo: '',            blurb: 'Bagged ice in two sizes.' },
        { id: 'tackle', name: 'Bait and tackle',    photo: 'store-floor', blurb: 'Tackle on the wall, bait in the freezer and the tanks.' },
        { id: 'sun',    name: 'Sun care',           photo: 'sunscreen',   blurb: 'Sunscreen by the door, so nobody leaves the dock without it.' }
      ],
      products: [
        p('p1', 'T-shirts', 'merch', 'in', '', true),
        p('p2', 'Long-sleeve dry-fit shirts', 'merch', 'in', '', true),
        p('p3', 'Hats', 'merch', 'in', '', true),
        p('p4', 'Hoodies', 'merch', 'low', '', false, true),
        p('p5', 'Koozies', 'merch', 'in'),
        p('p6', 'Stickers', 'merch', 'in'),
        p('p7', 'Frito-Lay chips and snacks', 'snacks', 'in'),
        p('p8', 'Beer', 'snacks', 'in', 'Anheuser-Busch and Miller.'),
        p('p9', 'Seltzers', 'snacks', 'in', 'White Claw, High Noon and Nutrl.'),
        p('p10', 'Ice, 7 lb bag', 'ice', 'in'),
        p('p11', 'Ice, 16 lb bag', 'ice', 'in'),
        p('p12', 'Tackle', 'tackle', 'in'),
        p('p13', 'Frozen bait', 'tackle', 'in', 'Cigar minnows, squid, finger mullet, shrimp, chum and bonito. See the bait board for today.'),
        p('p14', 'Panama Jack sunscreen', 'sun', 'in')
      ],
      content: {
        hero: {
          headline: 'Your Day on the Water Starts Here.',
          sub: 'Launch on the bay side of the Destin bridge, with Crab Island and the pass to the Gulf right off the dock. Bait, ice and cold drinks are in the store.',
          img: 'assets/img/aerial-2000.webp'
        },
        promo: { active: false, title: '', body: '' },
        services: [
          { id: 'sv1', icon: 'ramp',   title: 'Boat launch', body: 'A staffed ramp on the bay, the closest launch to both Crab Island and the pass out to the Gulf. $30 per launch, and dock attendants are there to help.' },
          { id: 'sv2', icon: 'kayak',  title: 'Kayak and paddle board launch', body: 'Put in for $15 and paddle straight out toward Crab Island.' },
          { id: 'sv3', icon: 'hook',   title: 'Live and frozen bait', body: 'Live shrimp and pinfish in season, and now and then bull minnows and fiddler crabs. The freezer has cigar minnows, squid, finger mullet, shrimp, chum and bonito.' },
          { id: 'sv4', icon: 'fuel',   title: 'Fuel', body: 'Gas and diesel at the dock.' },
          { id: 'sv5', icon: 'slip',   title: 'Boat slips', body: 'Eight slips for daily or nightly rental. The slips do not have fresh water, wash-down or flush-out. Call to check what is open.' },
          { id: 'sv6', icon: 'cooler', title: 'Snacks, drinks and beer', body: 'Frito-Lay chips and snacks, Anheuser-Busch and Miller beer, and seltzers including White Claw, High Noon and Nutrl.' },
          { id: 'sv7', icon: 'ice',    title: 'Ice', body: 'Bagged ice, 7 lb or 16 lb.' },
          { id: 'sv8', icon: 'shirt',  title: 'Marina merchandise', body: 'T-shirts, long-sleeve dry-fit shirts, hats, hoodies, koozies and stickers.' }
        ],
        faqs: [
          { id: 'f1', page: 'launch', q: 'How much does it cost to launch a boat?', a: '$30 per launch.' },
          { id: 'f2', page: 'launch', q: 'Can I launch a kayak or paddle board?', a: 'Yes. Kayak and paddle board launches are $15.' },
          { id: 'f3', page: 'launch', q: 'Will someone help me at the ramp?', a: 'Yes. Dock attendants are on hand to help you launch. Tips are appreciated.' },
          { id: 'f4', page: 'launch', q: 'I am meeting friends and do not have a trailer. Can I park?', a: 'Yes. Parking a vehicle without a trailer is $15.' },
          { id: 'f5', page: 'launch', q: 'Can I leave my trailer overnight?', a: 'No. Trailers cannot be left overnight.' },
          { id: 'f6', page: 'launch', q: 'How close is Crab Island?', a: 'It is the sandbar just across the water from our docks. Of the boat launches in Destin, ours is the closest to both Crab Island and the pass out to the Gulf.' },
          { id: 'f7', page: 'bait', q: 'Do you have live shrimp all year?', a: 'Live shrimp are seasonal. In the heat of summer they move into deeper water and get hard to catch, so we may not have any from mid-June through the end of July.' },
          { id: 'f8', page: 'bait', q: 'What frozen bait do you carry?', a: 'Cigar minnows, squid, finger mullet, shrimp, chum and bonito.' },
          { id: 'f9', page: 'general', q: 'Do you run charters or tours?', a: 'No. We sold our charter boats years ago to put our attention on the launch and the bait shop. We are glad to point you toward our neighbors on the water.' },
          { id: 'f10', page: 'general', q: 'Do you sell ice and drinks?', a: 'Yes. Ice comes in 7 lb and 16 lb bags, and the store has snacks, cold drinks, beer and seltzers.' }
        ],
        announcements: [
          { id: 'a1', title: 'Live shrimp are seasonal', body: 'Shrimp move to deeper water in the heat of summer. From mid-June through July we may not have any.', level: 'info', published: true, start: '', end: '', sample: false },
          { id: 'a2', title: 'Sample announcement: holiday hours', body: 'This is a sample of a scheduled announcement. Staff would post holiday hours, ramp work or weather closures here.', level: 'notice', published: false, start: '', end: '', sample: true }
        ],
        gallery: [
          { id: 'g1', src: 'assets/img/aerial-band.webp', alt: 'Aerial view of the Destin Marina docks, store and launch area from over the bay', caption: 'The marina from over the bay', show: true },
          { id: 'g2', src: 'assets/img/ramp.webp', alt: 'The concrete launch ramp running down to the water beside the Destin Marina store', caption: 'The ramp and the store', show: true },
          { id: 'g3', src: 'assets/img/sign.webp', alt: 'Red Destin Marina sign over the dock with boats moored behind it', caption: 'The sign on the dock', show: true },
          { id: 'g4', src: 'assets/img/counter.webp', alt: 'The store counter with a rack of Destin Marina shirts in front', caption: 'Inside the store', show: true },
          { id: 'g5', src: 'assets/img/dock-2.webp', alt: 'Looking down the dock toward the bay in the morning sun', caption: 'Morning on the dock', show: true },
          { id: 'g6', src: 'assets/img/dock-3.webp', alt: 'Docks and pilings on the bay', caption: 'Looking out at the bay', show: true }
        ],
        resources: [
          { id: 'l1', group: 'Weather and tides', org: 'National Weather Service', title: 'Destin point forecast', url: 'https://forecast.weather.gov/MapClick.php?lat=30.3957&lon=-86.5137' },
          { id: 'l2', group: 'Weather and tides', org: 'National Weather Service', title: 'Marine forecast, Okaloosa-Walton line to Pensacola out 20 NM', url: 'https://forecast.weather.gov/shmrn.php?mz=gmz655' },
          { id: 'l3', group: 'Weather and tides', org: 'NOAA Tides and Currents', title: 'Tide predictions, East Pass (Destin)', url: 'https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id=8729511' },
          { id: 'l4', group: 'Fishing regulations', org: 'Florida Fish and Wildlife', title: 'Saltwater recreational fishing regulations', url: 'https://myfwc.com/fishing/saltwater/recreational/' },
          { id: 'l5', group: 'Fishing regulations', org: 'Florida Fish and Wildlife', title: 'Fishing licenses and permits', url: 'https://myfwc.com/license/recreational/saltwater-fishing/' },
          { id: 'l6', group: 'Boating safety', org: 'Florida Fish and Wildlife', title: 'Boating regulations', url: 'https://myfwc.com/boating/regulations/' },
          { id: 'l7', group: 'Boating safety', org: 'Florida Fish and Wildlife', title: 'Boater education and safety', url: 'https://myfwc.com/boating/safety-education/' },
          { id: 'l8', group: 'Boating safety', org: 'U.S. Coast Guard', title: 'Boating safety division', url: 'https://www.uscgboating.org/' }
        ]
      },
      /* Fictional inquiries, for the demonstration only. */
      inquiries: [
        { id: 'q1', name: 'Sample customer A', contact: 'sample-a@example.com', category: 'Bait', message: 'Sample inquiry: do you expect live shrimp Saturday morning? We are launching around 6.', received: now - 55 * MIN, status: 'new', notes: [], followUp: '', demo: true },
        { id: 'q2', name: 'Sample customer B', contact: '(555) 010-0142', category: 'Boat launch', message: 'Sample inquiry: is the ramp OK for a 24 foot bay boat at low tide?', received: now - 5 * HOUR, status: 'open', notes: [{ t: now - 4 * HOUR, text: 'Sample note: left a voicemail, will try again after lunch.' }], followUp: '', demo: true },
        { id: 'q3', name: 'Sample customer C', contact: 'sample-c@example.com', category: 'Boat slips', message: 'Sample inquiry: looking for a slip for two nights next weekend for a 22 foot center console.', received: now - 1 * DAY - 3 * HOUR, status: 'open', notes: [], followUp: '', demo: true },
        { id: 'q4', name: 'Sample customer D', contact: '(555) 010-0177', category: 'Store', message: 'Sample inquiry: do you have the long-sleeve shirts in youth sizes?', received: now - 3 * DAY, status: 'done', notes: [{ t: now - 3 * DAY + HOUR, text: 'Sample note: called back, answered.' }], followUp: '', demo: true }
      ],
      settings: {
        role: 'owner',
        notify: { inquiryEmail: true, inquiryText: false, lowStock: true, dailySummary: false },
        site: { showWeather: true, showTides: true, showBaitOnHome: true, showStoreOnHome: true },
        brand: { accent: '#B84C14' }
      },
      log: [
        { t: now - 22 * MIN, who: 'Dock attendant', text: 'Pinfish marked Limited availability' },
        { t: now - 41 * MIN, who: 'Store manager', text: 'Bonito count set to 2' },
        { t: now - 96 * MIN, who: 'Store manager', text: 'Finger mullet marked Sold out' },
        { t: now - 9 * DAY, who: 'Owner', text: 'Launch and parking rates reviewed' }
      ]
    };
  }

  /* ---------- store ---------- */
  var listeners = [];
  var mem = null;
  var chan = null;
  function hasLS() { try { return typeof localStorage !== 'undefined' && !!localStorage; } catch (e) { return false; } }
  function load() {
    if (mem) return mem;
    if (hasLS()) {
      try {
        var raw = localStorage.getItem(KEY);
        if (raw) { var s = JSON.parse(raw); if (s && s.v === 1) { mem = s; return mem; } }
      } catch (e) { /* fall through to a fresh seed */ }
    }
    mem = seed();
    persist();
    return mem;
  }
  function persist() {
    if (!hasLS()) return true;
    try { localStorage.setItem(KEY, JSON.stringify(mem)); return true; }
    catch (e) { return false; }
  }
  function emit(local) { listeners.slice().forEach(function (fn) { try { fn(mem, !!local); } catch (e) { if (typeof console !== 'undefined') console.error(e); } }); }
  /* Apply a change. `text` is the plain-language line for the "recent website changes" list. */
  function update(fn, text) {
    var s = load();
    fn(s);
    if (text) {
      var role = (ROLES[s.settings.role] || ROLES.owner).label;
      s.log.unshift({ t: Date.now(), who: role, text: text });
      if (s.log.length > 60) s.log.length = 60;
    }
    var ok = persist();
    if (chan) { try { chan.postMessage('changed'); } catch (e) { /* ignore */ } }
    emit(true);
    return ok;
  }
  function reset() {
    mem = seed();
    persist();
    if (chan) { try { chan.postMessage('changed'); } catch (e) { /* ignore */ } }
    emit(true);
  }
  function subscribe(fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; }
  function reread() { mem = null; load(); emit(false); }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', function (e) { if (e.key === KEY) reread(); });
    if ('BroadcastChannel' in window) { try { chan = new BroadcastChannel(KEY); chan.onmessage = reread; } catch (e) { chan = null; } }
  }
  function uid(prefix) { return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

  return { KEY: KEY, STATUSES: STATUSES, STATUS_ORDER: STATUS_ORDER, MARINA: MARINA, LAUNCH: LAUNCH, DAYS: DAYS, ROLES: ROLES,
    seed: seed, load: load, update: update, reset: reset, subscribe: subscribe, uid: uid };
});
