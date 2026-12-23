/* At YOUR Pace concept: isolated DEMO storage.
   Everything lives in this browser's localStorage under one key. Nothing is sent anywhere.
   Used by the planner, transportation request, booking flow and the Concierge Desk dashboard. */
(function (root) {
  var KEY = 'ayp-demo-v1', TZ = 'America/Nassau', listeners = [];

  /* ---------- Nassau-time helpers ---------- */
  function nassauParts(d) {
    var f = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
    var o = {}; f.formatToParts(d || new Date()).forEach(function (p) { o[p.type] = p.value; });
    return o;
  }
  function today() { var p = nassauParts(); return p.year + '-' + p.month + '-' + p.day; }           // YYYY-MM-DD in Nassau
  function nowStamp() { var p = nassauParts(); return p.year + '-' + p.month + '-' + p.day + 'T' + (p.hour === '24' ? '00' : p.hour) + ':' + p.minute; }
  function addDays(iso, n) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dow(iso) { return new Date(iso + 'T12:00:00Z').getUTCDay(); }
  function fmtDate(iso, style) {
    if (!iso) return '';
    var d = new Date(iso.slice(0, 10) + 'T12:00:00Z');
    var opt = style === 'short' ? { month: 'short', day: 'numeric' } : style === 'long' ? { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    opt.timeZone = 'UTC'; return new Intl.DateTimeFormat('en-US', opt).format(d);
  }
  function fmtTime(hm) { if (!hm) return ''; var a = hm.split(':'), h = +a[0], m = a[1] || '00'; return (h % 12 || 12) + ':' + m + ' ' + (h >= 12 ? 'pm' : 'am'); }
  function fmtStamp(st) { if (!st) return ''; return fmtDate(st.slice(0, 10), 'short') + (st.length > 10 ? ', ' + fmtTime(st.slice(11, 16)) : ''); }
  function money(n) { return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function code(prefix, len) { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < (len || 5); i++) s += a[Math.floor(Math.random() * a.length)]; return prefix + s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- default website content (what the dashboard can edit) ---------- */
  function defaultSite() {
    return {
      announcement: { on: false, text: 'Now planning winter season private days. Tell us your dates.' },
      featured: 'out-west',
      tours: {
        'out-west': { enabled: true, blurb: '', price: '' }, 'forts': { enabled: true, blurb: '', price: '' },
        'art-culture': { enabled: true, blurb: '', price: '' }, 'design-your-own': { enabled: true, blurb: '', price: '' }
      },
      transport: { enabled: true, services: { airport: true, resort: true, cruise: true, chauffeur: true, executive: true, wedding: true, hourly: true, sightseeing: true } },
      seo: {}   // pageKey -> {title, desc}; empty means "use the built-in value"
    };
  }

  /* ---------- demo seed: clearly fictional guests, dated around today ---------- */
  function seed() {
    var t = today(), d = function (n) { return addDays(t, n); };
    var enq = [
      { id: 'ENQ-1047', created: d(0) + 'T08:12', status: 'new', guest: { name: 'Demo Guest: Priya Raman', email: 'priya@example.com', phone: '+1 555 010 0147', contact: 'Email' }, party: { type: 'family', adults: 2, kids: 2, ages: '7 and 11', occasion: '' }, pace: 'relaxed', interests: ['beaches', 'food', 'family', 'nature'], duration: 'half', date: d(9), pickup: { type: 'cruise', ship: 'Sample Ship (demo)', arrive: '08:00', aboard: '16:30' }, prefs: { walking: 'Short walks only', dietary: 'One vegetarian', access: 'Stroller', requests: 'Would love to see flamingos.' }, transportInterest: false, itinerary: { name: 'Sand & Flavour: Slow & Scenic', ids: ['ardastra', 'arawak', 'cable'], start: 570 } },
      { id: 'ENQ-1046', created: d(-1) + 'T19:40', status: 'new', guest: { name: 'Demo Guest: Marcus Bell', email: 'marcus@example.com', phone: '+1 555 010 0113', contact: 'WhatsApp' }, party: { type: 'couple', adults: 2, kids: 0, ages: '', occasion: '10th anniversary' }, pace: 'adventurous', interests: ['caves', 'nature', 'hiking', 'snorkeling', 'photography'], duration: 'full', date: d(14), pickup: { type: 'hotel', hotel: 'Cable Beach resort (demo)', time: '08:30' }, prefs: { walking: 'Happy to hike', dietary: '', access: '', requests: 'Sunset photo spot if possible.' }, transportInterest: true, itinerary: { name: 'Out West: Explorer’s Day', ids: ['caves', 'primeval', 'clifton', 'westlunch', 'westbeach', 'village'], start: 510 } },
      { id: 'ENQ-1045', created: d(-2) + 'T14:05', status: 'reviewing', guest: { name: 'Demo Guest: The Okafor Family', email: 'okafor@example.com', phone: '+1 555 010 0188', contact: 'Phone' }, party: { type: 'group', adults: 7, kids: 3, ages: '4 to 15', occasion: 'Family reunion' }, pace: 'balanced', interests: ['history', 'forts', 'food', 'family'], duration: 'half', date: d(20), pickup: { type: 'rental', address: 'Vacation rental, west Nassau (demo)', time: '09:00' }, prefs: { walking: 'One grandparent uses a cane', dietary: 'No shellfish for two', access: 'Step-free where possible', requests: '' }, transportInterest: true, itinerary: { name: 'Forts of Nassau: Island Day', ids: ['montagu', 'fincastle', 'charlotte', 'arawak'], start: 540 },
        notes: [{ t: 'Ten guests: will need a second vehicle or the larger van.', at: d(-2) + 'T15:10' }] },
      { id: 'ENQ-1044', created: d(-3) + 'T10:22', status: 'quoted', guest: { name: 'Demo Guest: Hannah Lindqvist', email: 'hannah@example.com', phone: '+1 555 010 0121', contact: 'Email' }, party: { type: 'friends', adults: 4, kids: 0, ages: '', occasion: 'Birthday' }, pace: 'balanced', interests: ['art', 'shopping', 'food', 'hidden'], duration: 'half', date: d(11), pickup: { type: 'hotel', hotel: 'Downtown hotel (demo)', time: '10:00' }, prefs: { walking: '', dietary: '', access: '', requests: 'A stop for local rum cake.' }, transportInterest: false, itinerary: { name: 'Art & Culture: Island Day', ids: ['pirates', 'pompey', 'junkanoo', 'doongalik', 'arawak'], start: 600 },
        quote: { amount: 640, deposit: 160, note: 'Sample figure for demonstration only.', sentAt: d(-2) + 'T09:00' } },
      { id: 'ENQ-1043', created: d(-5) + 'T16:48', status: 'info', guest: { name: 'Demo Guest: Robert Hale', email: 'robert@example.com', phone: '+1 555 010 0166', contact: 'Email' }, party: { type: 'solo', adults: 1, kids: 0, ages: '', occasion: '' }, pace: 'relaxed', interests: ['history', 'photography'], duration: 'few', date: d(6), pickup: { type: 'cruise', ship: 'Sample Ship (demo)', arrive: '11:00', aboard: '17:00' }, prefs: { walking: 'Uses a wheelchair', dietary: '', access: 'Wheelchair accessible vehicle needed', requests: '' }, transportInterest: false, itinerary: { name: 'Old Nassau: Slow & Scenic', ids: ['downtown', 'fincastle'], start: 720 },
        notes: [{ t: 'Asked which wheelchair: folding or power chair.', at: d(-4) + 'T08:30' }] },
      { id: 'ENQ-1041', created: d(-9) + 'T12:15', status: 'booked', guest: { name: 'Demo Guest: Elena Marchetti', email: 'elena@example.com', phone: '+1 555 010 0102', contact: 'Email' }, party: { type: 'couple', adults: 2, kids: 0, ages: '', occasion: 'Honeymoon' }, pace: 'relaxed', interests: ['beaches', 'luxury', 'food'], duration: 'half', date: d(2), pickup: { type: 'hotel', hotel: 'Paradise Island resort (demo)', time: '10:30' }, prefs: { walking: '', dietary: '', access: '', requests: '' }, transportInterest: true, itinerary: { name: 'Easy Shores: Slow & Scenic', ids: ['downtown', 'arawak', 'cable'], start: 630 },
        quote: { amount: 520, deposit: 130, note: 'Sample figure for demonstration only.', sentAt: d(-8) + 'T09:00' }, bookingId: 'AYP-HM4Q7' }
    ];
    enq.forEach(function (e) { e.demo = true; e.source = 'demo'; e.notes = e.notes || []; });
    var tr = [
      { id: 'TR-2212', created: d(0) + 'T07:30', status: 'new', trip: 'oneway', service: 'airport', pickup: 'Lynden Pindling International Airport', dropoff: 'Paradise Island resort (demo)', date: d(4), time: '14:20', pax: 4, bags: 6, vehicle: 'suv', flight: 'Sample flight 418 (demo)', notes: 'Two child seats.', guest: { name: 'Demo Guest: Aiden Clarke', email: 'aiden@example.com', phone: '+1 555 010 0175' }, driver: '', assigned: '' },
      { id: 'TR-2211', created: d(-1) + 'T18:02', status: 'quoted', trip: 'round', service: 'wedding', pickup: 'Cable Beach resort (demo)', dropoff: 'Wedding venue, eastern Nassau (demo)', date: d(18), time: '15:00', returnDate: d(18), returnTime: '22:30', pax: 11, bags: 0, vehicle: 'van', flight: '', notes: 'Wedding party. Ribbons welcome.', guest: { name: 'Demo Guest: Sofia Alvarez', email: 'sofia@example.com', phone: '+1 555 010 0139' }, driver: '', assigned: '' },
      { id: 'TR-2210', created: d(-2) + 'T09:44', status: 'confirmed', trip: 'oneway', service: 'cruise', pickup: 'Nassau Cruise Port', dropoff: 'Cable Beach', date: d(1), time: '09:15', pax: 2, bags: 0, vehicle: 'sedan', flight: 'Sample Ship (demo)', notes: 'Back at the port by 3:30 pm.', guest: { name: 'Demo Guest: Grace Whitfield', email: 'grace@example.com', phone: '+1 555 010 0150' }, driver: 'Anthea', assigned: 'Suburban' },
      { id: 'TR-2209', created: d(-4) + 'T11:20', status: 'confirmed', trip: 'oneway', service: 'executive', pickup: 'Lynden Pindling International Airport', dropoff: 'Downtown Nassau', date: d(3), time: '11:05', pax: 1, bags: 2, vehicle: 'suv', flight: 'Sample flight 92 (demo)', notes: 'Meeting at noon.', guest: { name: 'Demo Guest: Daniel Osei', email: 'daniel@example.com', phone: '+1 555 010 0119' }, driver: 'Anthea', assigned: 'Suburban' }
    ];
    tr.forEach(function (x) { x.demo = true; });
    var bk = [
      { id: 'AYP-HM4Q7', enquiryId: 'ENQ-1041', kind: 'tour', title: 'Easy Shores: Slow & Scenic', guest: 'Demo Guest: Elena Marchetti', pax: 2, date: d(2), start: '10:30', end: '14:30', total: 520, paid: 130, status: 'confirmed', pickup: 'Paradise Island resort (demo)' },
      { id: 'AYP-K2T9B', enquiryId: '', kind: 'tour', title: 'Out West Eco & Heritage Tour', guest: 'Demo Guest: The Nguyen Family', pax: 5, date: d(0), start: '09:00', end: '13:00', total: 700, paid: 700, status: 'confirmed', pickup: 'Nassau Cruise Port' },
      { id: 'AYP-R8W3D', enquiryId: '', kind: 'tour', title: 'Forts of Nassau Experience', guest: 'Demo Guest: Julia & Sam Porter', pax: 2, date: d(5), start: '09:30', end: '13:30', total: 560, paid: 140, status: 'confirmed', pickup: 'Downtown hotel (demo)' },
      { id: 'AYP-P6L1X', enquiryId: '', kind: 'tour', title: 'Bahamas Art & Culture', guest: 'Demo Guest: Ines Duarte', pax: 3, date: d(8), start: '10:00', end: '14:00', total: 600, paid: 150, status: 'confirmed', pickup: 'Cable Beach resort (demo)' },
      { id: 'AYP-C4N7M', enquiryId: '', kind: 'transfer', title: 'Cruise port transfer', guest: 'Demo Guest: Grace Whitfield', pax: 2, date: d(1), start: '09:15', end: '09:45', total: 60, paid: 60, status: 'confirmed', pickup: 'Nassau Cruise Port' },
      { id: 'AYP-V9E2H', enquiryId: '', kind: 'transfer', title: 'Executive airport transfer', guest: 'Demo Guest: Daniel Osei', pax: 1, date: d(3), start: '11:05', end: '11:45', total: 85, paid: 0, status: 'confirmed', pickup: 'Lynden Pindling International Airport' },
      { id: 'AYP-B3G5S', enquiryId: '', kind: 'tour', title: 'Design Your Own Experience', guest: 'Demo Guest: The Castellano Party', pax: 6, date: d(-3), start: '09:00', end: '15:00', total: 980, paid: 980, status: 'completed', pickup: 'Vacation rental (demo)' },
      { id: 'AYP-T7J4A', enquiryId: '', kind: 'tour', title: 'Out West Eco & Heritage Tour', guest: 'Demo Guest: Peter Lang', pax: 2, date: d(-6), start: '09:00', end: '13:00', total: 620, paid: 620, status: 'completed', pickup: 'Cable Beach resort (demo)' }
    ];
    bk.forEach(function (b) { b.demo = true; });
    var site = defaultSite();
    return { v: 1, seededOn: t, enquiries: enq, transport: tr, bookings: bk, blocked: [d(7)], site: { published: site, draft: JSON.parse(JSON.stringify(site)), publishedAt: '' }, log: [{ at: nowStamp(), t: 'Demo data loaded' }] };
  }

  /* ---------- load / save ---------- */
  var cache = null;
  function load() {
    if (cache) return cache;
    try { var raw = localStorage.getItem(KEY); if (raw) { cache = JSON.parse(raw); if (cache && cache.v === 1) return cache; } } catch (e) {}
    cache = seed(); persist(); return cache;
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {} listeners.forEach(function (fn) { try { fn(cache); } catch (e) {} }); }
  function save(note) { if (note) { cache.log.unshift({ at: nowStamp(), t: note }); cache.log = cache.log.slice(0, 60); } persist(); }
  function reset() { cache = seed(); persist(); return cache; }
  root.addEventListener && root.addEventListener('storage', function (e) { if (e.key === KEY) { cache = null; load(); listeners.forEach(function (fn) { try { fn(cache); } catch (x) {} }); } });

  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function nextNum(list, prefix, start) { var max = start; list.forEach(function (x) { var n = parseInt(String(x.id).replace(prefix, ''), 10); if (n > max) max = n; }); return prefix + (max + 1); }

  var Store = {
    KEY: KEY, TZ: TZ,
    get: load, save: save, reset: reset,
    on: function (fn) { listeners.push(fn); },
    today: today, now: nowStamp, addDays: addDays, dow: dow, fmtDate: fmtDate, fmtTime: fmtTime, fmtStamp: fmtStamp, money: money, esc: esc, code: code,

    /* enquiries */
    addEnquiry: function (e) {
      var s = load(); e.id = nextNum(s.enquiries, 'ENQ-', 1047); e.created = nowStamp(); e.status = 'new'; e.notes = e.notes || []; e.source = e.source || 'planner';
      s.enquiries.unshift(e); save('New tour enquiry ' + e.id + ' from the website planner'); return e;
    },
    enquiry: function (id) { return find(load().enquiries, id); },
    updateEnquiry: function (id, patch, note) { var e = find(load().enquiries, id); if (!e) return null; for (var k in patch) e[k] = patch[k]; save(note || ('Enquiry ' + id + ' updated')); return e; },

    /* transportation requests */
    addTransport: function (r) { var s = load(); r.id = nextNum(s.transport, 'TR-', 2212); r.created = nowStamp(); r.status = 'new'; r.driver = ''; r.assigned = ''; s.transport.unshift(r); save('New transportation request ' + r.id); return r; },
    transportReq: function (id) { return find(load().transport, id); },
    updateTransport: function (id, patch, note) { var r = find(load().transport, id); if (!r) return null; for (var k in patch) r[k] = patch[k]; save(note || ('Transportation request ' + id + ' updated')); return r; },

    /* bookings + calendar */
    booking: function (id) { return find(load().bookings, id); },
    conflicts: function (date, start, end, ignoreId) {
      var s = load(); if (s.blocked.indexOf(date) > -1) return [{ blocked: true }];
      return s.bookings.filter(function (b) { return b.id !== ignoreId && b.date === date && b.status !== 'cancelled' && !(end <= b.start || start >= b.end); });
    },
    addBooking: function (b) { var s = load(); b.id = b.id || code('AYP-', 5); b.status = b.status || 'confirmed'; s.bookings.push(b); save('Booking ' + b.id + ' confirmed'); return b; },
    updateBooking: function (id, patch, note) { var b = find(load().bookings, id); if (!b) return null; for (var k in patch) b[k] = patch[k]; save(note || ('Booking ' + id + ' updated')); return b; },
    toggleBlocked: function (date) { var s = load(), i = s.blocked.indexOf(date); if (i > -1) s.blocked.splice(i, 1); else s.blocked.push(date); save((i > -1 ? 'Reopened ' : 'Blocked ') + date); return i === -1; },

    /* website content: draft > publish. Public pages read `published`; ?preview=1 reads `draft`. */
    defaultSite: defaultSite,
    site: function (mode) { var s = load().site; return mode === 'draft' ? s.draft : s.published; },
    setDraft: function (mutator, note) { var s = load(); mutator(s.site.draft); save(note || 'Website draft edited'); return s.site.draft; },
    isDirty: function () { var s = load().site; return JSON.stringify(s.draft) !== JSON.stringify(s.published); },
    publish: function () { var s = load(); s.site.published = JSON.parse(JSON.stringify(s.site.draft)); s.site.publishedAt = nowStamp(); save('Website changes published'); return s.site.published; },
    discardDraft: function () { var s = load(); s.site.draft = JSON.parse(JSON.stringify(s.site.published)); save('Website draft discarded'); }
  };
  root.AYPStore = Store;
})(typeof window !== 'undefined' ? window : this);
