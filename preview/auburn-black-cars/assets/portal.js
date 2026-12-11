/* Auburn Black Cars portal demo. Sample data only, kept in this browser (localStorage). */
(function () {
  'use strict';
  var APP = document.body.getAttribute('data-app');
  if (APP !== 'rider' && APP !== 'dispatch') return;
  var KEY = 'abc-portal-v3', PHONE = '205-641-8250';
  var root = document.getElementById('app');
  var MARK = document.getElementById('mark').innerHTML;

  /* ---------- helpers ---------- */
  var MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return MAP[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); } // local date, not UTC
  function day(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  var TODAY = day(0);
  function t12(v) {
    if (!v) return 'Time to be set';
    var p = v.split(':'), h = +p[0], m = +p[1], ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + pad(m) + ' ' + ap;
  }
  function dfmt(s, o) { return parse(s).toLocaleDateString('en-US', o); }
  function shortDay(s) { return s === TODAY ? 'Today' : s === day(1) ? 'Tomorrow' : dfmt(s, { weekday: 'short', month: 'short', day: 'numeric' }); }
  function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function money(n) { return '$' + Number(n).toFixed(2); }
  var SVG = {
    home: '<path d="M3 11l9-7 9 7v9H3z"/><path d="M9.5 20v-6h5v6"/>',
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    list: '<path d="M5 4h14v17l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 9h6M9 13h6"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.500h18M8 4v16"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1.500 3h5L16 13h5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    car: '<path d="M2.500 15v-3l2.400-.8L8 6.500h8.600l3.600 4.700 1.800.8v3h-1.600M9.400 15h5.200M2.500 15h1.900"/><circle cx="6.900" cy="15.400" r="2.200"/><circle cx="17.100" cy="15.400" r="2.200"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SVG[k] + '</svg>'; }

  var VEHICLES = ['Executive SUV XL', 'Sprinter Van', '24-Passenger Mini Bus', 'Motor Coach'];
  var UNITS = [
    { id: 'suv1', n: 'Executive SUV XL', s: 'Ford Expedition MAX · 6 passengers', v: 'Executive SUV XL' },
    { id: 'suv2', n: 'Executive SUV XL', s: 'Tahoe · 6 passengers', v: 'Executive SUV XL' },
    { id: 'sprinter', n: 'Sprinter Van', s: 'Mercedes-Benz Sprinter · 13 passengers', v: 'Sprinter Van' },
    { id: 'minibus', n: '24-Passenger Mini Bus', s: '24 passengers', v: '24-Passenger Mini Bus' },
    { id: 'coach', n: 'Motor Coach', s: '50+ passengers · large luggage bay', v: 'Motor Coach' }
  ];
  var DRIVERS = ['Daniel R.', 'Tasha M.', 'Greg P.', 'Alicia W.'];
  var STATUS = { requested: 'Requested', confirmed: 'Confirmed', assigned: 'Chauffeur assigned', enroute: 'On the way', complete: 'Complete', declined: 'Declined', cancelled: 'Cancelled' };
  var FLOW = ['requested', 'confirmed', 'assigned', 'enroute', 'complete'];
  var ME = 'Avery Thompson';

  function seed() {
    var r = function (o) { return o; };
    return {
      n: 1060,
      rides: [
        r({ id: 'R-1042', mine: 1, rider: ME, type: 'Airport', from: 'Home · N College St, Auburn', to: 'Hartsfield-Jackson Atlanta (ATL) · North Terminal', date: day(2), time: '03:30', pax: 2, bags: 3, vehicle: 'Executive SUV XL', unit: 'suv1', driver: 'Daniel R.', status: 'assigned', flight: 'DL 1187 · departs 7:00 AM', amount: 285 }),
        r({ id: 'R-1049', mine: 1, rider: ME, type: 'Game day', from: 'Hotel · S College St, Auburn', to: 'Jordan-Hare Stadium', date: day(9), time: '08:30', pax: 8, bags: 0, vehicle: 'Sprinter Van', unit: '', driver: '', status: 'confirmed', flight: '', amount: 0 }),
        r({ id: 'R-1011', mine: 1, rider: ME, type: 'Airport', from: 'Hartsfield-Jackson Atlanta (ATL) · South Terminal', to: 'Home · N College St, Auburn', date: day(-12), time: '16:40', pax: 2, bags: 3, vehicle: 'Executive SUV XL', unit: 'suv2', driver: 'Tasha M.', status: 'complete', flight: 'DL 2214 · landed 4:12 PM', amount: 285 }),
        r({ id: 'R-0987', mine: 1, rider: ME, type: 'Airport', from: 'Home · N College St, Auburn', to: 'Birmingham-Shuttlesworth (BHM)', date: day(-31), time: '05:00', pax: 1, bags: 1, vehicle: 'Executive SUV XL', unit: 'suv1', driver: 'Daniel R.', status: 'complete', flight: 'WN 618 · departed 8:05 AM', amount: 255 }),
        r({ id: 'R-0954', mine: 1, rider: ME, type: 'Hourly', from: 'Home · N College St, Auburn', to: 'Dinner in Opelika · 3 hours', date: day(-58), time: '18:00', pax: 4, bags: 0, vehicle: 'Executive SUV XL', unit: 'suv2', driver: 'Greg P.', status: 'complete', flight: '', amount: 240 }),

        r({ id: 'R-1050', rider: 'Morgan Ellis', type: 'Airport', from: 'Auburn', to: 'ATL · South Terminal', date: day(0), time: '04:15', pax: 1, bags: 2, vehicle: 'Executive SUV XL', unit: 'suv2', driver: 'Tasha M.', status: 'complete', flight: 'UA 402 · departed 7:45 AM' }),
        r({ id: 'R-1051', rider: 'Priya Shah', type: 'Airport', from: 'BHM arrivals', to: 'Auburn Research Park', date: day(0), time: '08:30', pax: 2, bags: 2, vehicle: 'Executive SUV XL', unit: 'suv1', driver: 'Daniel R.', status: 'enroute', flight: 'AA 3312 · landed 12 min late' }),
        r({ id: 'R-1052', rider: 'Coastal Supply Co. · 4 guests', type: 'Corporate', from: 'Auburn Research Park', to: 'Montgomery Regional (MGM)', date: day(0), time: '11:00', pax: 4, bags: 4, vehicle: 'Executive SUV XL', unit: 'suv2', driver: 'Tasha M.', status: 'assigned', flight: 'DL 5051 · on time' }),
        r({ id: 'R-1053', rider: 'Whitfield wedding party', type: 'Wedding', from: 'Venue in Opelika', to: 'Hotel · downtown Auburn', date: day(0), time: '14:00', pax: 22, bags: 0, vehicle: '24-Passenger Mini Bus', unit: 'minibus', driver: 'Greg P.', status: 'assigned', flight: '' }),
        r({ id: 'R-1054', rider: 'Jordan Lee · group of 10', type: 'Airport', from: 'Auburn', to: 'ATL · International Terminal', date: day(0), time: '17:30', pax: 10, bags: 12, vehicle: 'Sprinter Van', unit: '', driver: '', status: 'confirmed', flight: 'DL 84 · on time' }),

        r({ id: 'R-1055', rider: 'Sam Okafor', type: 'Airport', from: 'Opelika', to: 'ATL · North Terminal', date: day(1), time: '05:00', pax: 2, bags: 2, vehicle: 'Executive SUV XL', unit: 'suv2', driver: 'Alicia W.', status: 'assigned', flight: 'DL 1620 · on time' }),
        r({ id: 'R-1056', rider: 'Lee County prom group', type: 'Prom', from: 'Auburn', to: 'Venue and back', date: day(5), time: '17:00', pax: 20, bags: 0, vehicle: '24-Passenger Mini Bus', unit: 'minibus', driver: 'Greg P.', status: 'assigned', flight: '' }),
        r({ id: 'R-1060', rider: 'Hartwell Partners · 3 guests', type: 'Corporate', from: 'ATL · North Terminal', to: 'Hotel · S College St, Auburn', date: day(6), time: '13:15', pax: 3, bags: 3, vehicle: 'Executive SUV XL', unit: 'suv1', driver: 'Daniel R.', status: 'assigned', flight: 'DL 730 · on time' }),

        r({ id: 'R-1057', rider: 'Dana Whitley', type: 'Concert', from: 'Auburn', to: 'State Farm Arena, Atlanta', date: day(3), time: '15:30', pax: 10, bags: 0, vehicle: 'Sprinter Van', unit: '', driver: '', status: 'requested', flight: '', notes: 'Round trip, leaving after the show.' }),
        r({ id: 'R-1058', rider: 'Chris Nolan', type: 'Airport', from: 'Opelika', to: 'Birmingham-Shuttlesworth (BHM)', date: day(4), time: '05:00', pax: 1, bags: 1, vehicle: 'Executive SUV XL', unit: '', driver: '', status: 'requested', flight: 'AA 1456 · departs 8:10 AM', notes: '' }),
        r({ id: 'R-1059', rider: 'Bradford family tailgate', type: 'Game day', from: 'Hotel in Opelika', to: 'Jordan-Hare Stadium', date: day(9), time: '08:00', pax: 22, bags: 0, vehicle: '24-Passenger Mini Bus', unit: '', driver: '', status: 'requested', flight: '', notes: 'Pickup after the game on our call.' })
      ],
      places: [
        { n: 'Home', a: 'N College St, Auburn' },
        { n: 'Office', a: 'Auburn Research Park' },
        { n: 'ATL', a: 'Hartsfield-Jackson Atlanta (ATL)' },
        { n: 'BHM', a: 'Birmingham-Shuttlesworth (BHM)' }
      ],
      people: [{ n: 'Avery Thompson', a: 'Account holder' }, { n: 'Casey Thompson', a: 'Family' }]
    };
  }
  var db;
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    // sample dates are relative to the day they were seeded, so reseed on a new day
    if (!db || db.seeded !== TODAY) { db = seed(); db.seeded = TODAY; save(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  function ride(id) { return db.rides.filter(function (x) { return x.id === id; })[0]; }
  function byWhen(a, b) { return (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')); }
  var LIVE = ['requested', 'confirmed', 'assigned', 'enroute'];
  function isLive(r) { return LIVE.indexOf(r.status) > -1; }

  /* ---------- toast + modal ---------- */
  var toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl);
  var tt;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove('show'); }, 3200); }
  var modalEl = document.createElement('div'); modalEl.className = 'modal'; modalEl.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" tabindex="-1"></div>'; document.body.appendChild(modalEl);
  var sheet = modalEl.firstChild, lastFocus;
  function openModal(html) { lastFocus = document.activeElement; sheet.innerHTML = html; modalEl.classList.add('open'); sheet.focus(); }
  function closeModal() { modalEl.classList.remove('open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  modalEl.addEventListener('click', function (e) { if (e.target === modalEl || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ---------- shell ---------- */
  var NAVS = APP === 'rider'
    ? [['home', 'My rides', 'home'], ['book', 'Book a ride', 'plus'], ['history', 'Receipts', 'list'], ['saved', 'Saved', 'pin']]
    : [['today', 'Today', 'board'], ['requests', 'Requests', 'inbox'], ['week', 'Week', 'cal'], ['fleet', 'Fleet', 'car']];
  var view = (location.hash || '').replace('#', '');
  if (!NAVS.some(function (n) { return n[0] === view; })) view = NAVS[0][0];

  function reqCount() { return db.rides.filter(function (r) { return r.status === 'requested'; }).length; }
  function navBtns() {
    return NAVS.map(function (n) {
      var badge = n[0] === 'requests' && reqCount() ? '<span class="badge">' + reqCount() + '</span>' : '';
      return '<button type="button" data-go="' + n[0] + '" aria-current="' + (view === n[0]) + '">' + ico(n[2]) + '<span>' + n[1] + '</span>' + badge + '</button>';
    }).join('');
  }
  function shell(inner) {
    var other = APP === 'rider' ? ['dispatch.html', 'Dispatch view'] : ['rider.html', 'Rider view'];
    return '<div class="shell">' +
      '<aside class="side"><a class="brand" href="../index.html"><span class="brand-mark">' + MARK + '</span><span class="brand-t"><span class="brand-n">Auburn Black Cars</span></span></a>' +
      '<div class="side-role">' + (APP === 'rider' ? 'Rider portal' : 'Dispatch') + '</div>' +
      '<nav aria-label="Portal">' + navBtns() + '</nav>' +
      '<div class="side-foot"><a href="' + other[0] + '">Switch to ' + other[1].toLowerCase() + '</a><button type="button" data-act="reset">Reset demo data</button><a href="index.html">Sign out</a>' +
      '<p class="sample">Demo portal. Riders, trips, chauffeurs and amounts are samples.</p></div></aside>' +
      '<div><div class="mtop"><a class="brand" href="../index.html"><span class="brand-mark">' + MARK + '</span><span class="brand-t"><span class="brand-n">' + (APP === 'rider' ? 'Rider portal' : 'Dispatch') + '</span></span></a><a class="sw" href="' + other[0] + '">' + other[1] + '</a></div>' +
      '<div class="main" id="main">' + inner + '</div></div></div>' +
      '<nav class="tabs" aria-label="Portal sections">' + navBtns() + '</nav>';
  }
  function head(eyebrow, h1, p, action) {
    return '<div class="top"><div><span class="eyebrow">' + eyebrow + '</span><h1>' + h1 + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + (action || '') + '</div>';
  }
  function pill(s) { return '<span class="pill ' + s + '">' + STATUS[s] + '</span>'; }

  /* ---------- rider views ---------- */
  function nextCard(r) {
    var idx = FLOW.indexOf(r.status);
    return '<section class="next" aria-label="Your next ride"><span class="lbl">Your next ride · ' + esc(r.id) + '</span>' +
      '<div class="next-when">' + dfmt(r.date, { weekday: 'long', month: 'long', day: 'numeric' }) + '<br>' + t12(r.time) + ' pickup</div>' +
      '<div class="route"><i class="from"></i><div><b>' + esc(r.from) + '</b><small>Pickup</small></div><i class="to"></i><div><b>' + esc(r.to) + '</b><small>Drop-off</small></div></div>' +
      '<div class="facts"><div><span class="lbl">Vehicle</span><b>' + esc(r.vehicle) + '</b></div><div><span class="lbl">Chauffeur</span><b>' + esc(r.driver || 'Assigned before the trip') + '</b></div><div><span class="lbl">Riding</span><b>' + pl(r.pax, 'passenger') + ' · ' + pl(r.bags, 'bag') + '</b></div><div><span class="lbl">Flight</span><b>' + esc(r.flight || 'None on this ride') + '</b></div></div>' +
      '<ol class="steps5">' + FLOW.map(function (s, i) { return '<li class="' + (i <= idx ? 'on' : '') + '">' + STATUS[s] + '</li>'; }).join('') + '</ol>' +
      '<div class="next-act"><button class="btn btn-primary btn-sm" data-act="change" data-id="' + r.id + '">Change this ride</button><a class="btn btn-line btn-sm" href="sms:+12056418250">Text dispatch</a><button class="btn btn-quiet btn-sm" data-act="cancel" data-id="' + r.id + '">Cancel ride</button></div></section>';
  }
  function riderRow(r, past) {
    var act = past
      ? '<button class="btn btn-line mini" data-act="receipt" data-id="' + r.id + '">Receipt</button><button class="btn btn-navy mini" data-act="again" data-id="' + r.id + '">Book again</button>'
      : (isLive(r) ? '<button class="btn btn-line mini" data-act="change" data-id="' + r.id + '">Change</button>' : '');
    return '<div class="r"><div class="r-when"><b>' + shortDay(r.date) + '</b><span>' + t12(r.time) + '</span></div>' +
      '<div class="r-main"><b>' + esc(r.from) + ' → ' + esc(r.to) + '</b><span>' + esc(r.type) + ' · ' + esc(r.vehicle) + (r.driver ? ' · ' + esc(r.driver) : '') + '</span></div>' +
      '<div>' + pill(r.status) + (past && r.amount ? '<span class="r-sub" style="margin-top:6px">' + money(r.amount) + '</span>' : '') + '</div>' +
      '<div class="r-act">' + act + '</div></div>';
  }
  function vRiderHome() {
    var mine = db.rides.filter(function (r) { return r.mine; }).sort(byWhen);
    var up = mine.filter(function (r) { return r.date >= TODAY && isLive(r); });
    var h = new Date().getHours(), hi = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    var out = head('Rider portal', hi + ', Avery.', up.length ? 'You have ' + up.length + ' ride' + (up.length > 1 ? 's' : '') + ' coming up.' : 'No rides on the calendar yet.', '<button class="btn btn-primary" data-go="book">Book a ride</button>');
    out += '<div class="grid2"><div>' + (up[0] ? nextCard(up[0]) : '<div class="panel"><h2>No upcoming rides</h2><p class="empty">Book one and it shows up here with its status.</p></div>') + '</div>' +
      '<div><div class="panel"><div class="panel-h"><h2>Book it again</h2></div><div class="quick">' +
      '<button data-act="quick" data-q="ATL"><span>Airport</span>Home to ATL</button><button data-act="quick" data-q="BHM"><span>Airport</span>Home to BHM</button>' +
      '<button data-act="quick" data-q="GD"><span>Game day</span>Jordan-Hare</button><button data-act="quick" data-q="HR"><span>Hourly</span>Night out</button></div></div>' +
      '<div class="panel"><span class="lbl">Need us sooner?</span><p style="margin:6px 0 14px;color:var(--muted)">Dispatch answers calls and texts.</p><a class="btn btn-line btn-sm" href="tel:+12056418250" style="width:100%">Call or text ' + PHONE + '</a></div></div></div>';
    var rest = up.slice(1);
    out += '<div class="panel"><div class="panel-h"><h2>Also coming up</h2></div><div class="rows">' + (rest.length ? rest.map(function (r) { return riderRow(r); }).join('') : '<p class="empty">Nothing else booked.</p>') + '</div></div>';
    return out;
  }
  var draft = null;
  function vBook() {
    var d = draft || {}; draft = null;
    var opt = function (list, sel) { return list.map(function (v) { return '<option' + (v === sel ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join(''); };
    var chips = db.places.map(function (p, i) { return '<button type="button" data-place="' + i + '">' + esc(p.n) + '</button>'; }).join('');
    return head('Book a ride', 'Where to next?', 'Your request goes to dispatch. A driver confirms, and that car is yours.') +
      '<div class="grid2"><form class="panel pform" id="bookf" novalidate>' +
      '<div class="f2"><label class="fld"><span>Ride type</span><select name="type">' + opt(['Airport', 'Game day', 'Hourly', 'Corporate', 'Wedding', 'Concert', 'Custom event'], d.type) + '</select></label>' +
      '<label class="fld"><span>Vehicle</span><select name="vehicle">' + opt(VEHICLES, d.vehicle) + '</select></label></div>' +
      '<label class="fld"><span>Pickup</span><input name="from" required value="' + esc(d.from || '') + '" placeholder="Address, hotel or terminal"></label><div class="saved" data-for="from">' + chips + '</div>' +
      '<label class="fld"><span>Drop-off</span><input name="to" required value="' + esc(d.to || '') + '" placeholder="Airport, stadium or venue"></label><div class="saved" data-for="to">' + chips + '</div>' +
      '<div class="f2"><label class="fld"><span>Date</span><input type="date" name="date" required min="' + TODAY + '" value="' + esc(d.date || '') + '"></label><label class="fld"><span>Pickup time</span><input type="time" name="time" required value="' + esc(d.time || '') + '"></label></div>' +
      '<div class="f3"><label class="fld"><span>Passengers</span><input type="number" name="pax" min="1" max="60" inputmode="numeric" value="' + (d.pax || 2) + '"></label><label class="fld"><span>Bags</span><input type="number" name="bags" min="0" max="60" inputmode="numeric" value="' + (d.bags != null ? d.bags : 2) + '"></label><label class="fld"><span>Flight (optional)</span><input name="flight" placeholder="Airline and number"></label></div>' +
      '<label class="fld"><span>Notes for your chauffeur</span><textarea name="notes" placeholder="Stops, return trip, timing"></textarea></label>' +
      '<p data-err role="alert" style="color:#A32A1B;font-weight:600;margin-top:10px" hidden></p>' +
      '<button class="btn btn-primary" type="submit" style="margin-top:18px;width:100%">Send request to dispatch</button></form>' +
      '<div><div class="panel"><h2 style="font-size:1.25rem">Flying out?</h2><p style="color:var(--muted);margin-top:8px">For a morning flight out of Atlanta, we usually suggest leaving Auburn about three and a half hours before departure. Birmingham needs closer to three hours.</p></div>' +
      '<div class="panel"><h2 style="font-size:1.25rem">Game day?</h2><p style="color:var(--muted);margin-top:8px">For the Iron Bowl, homecoming, A-Day, or a ranked SEC opponent, book as soon as the kickoff time is announced.</p></div></div></div>';
  }
  function vHistory() {
    var past = db.rides.filter(function (r) { return r.mine && (r.status === 'complete' || r.status === 'cancelled' || r.status === 'declined'); }).sort(byWhen).reverse();
    return head('Receipts', 'Past rides and receipts.', 'Every completed ride, with a receipt you can print or forward.') +
      '<div class="panel"><div class="rows">' + (past.length ? past.map(function (r) { return riderRow(r, r.status === 'complete'); }).join('') : '<p class="empty">No past rides yet.</p>') + '</div></div>';
  }
  function vSaved() {
    var li = function (arr, kind) {
      return arr.map(function (p, i) { return '<li><div><b>' + esc(p.n) + '</b><span>' + esc(p.a) + '</span></div><button class="x" data-act="rm" data-kind="' + kind + '" data-i="' + i + '" aria-label="Remove ' + esc(p.n) + '">×</button></li>'; }).join('') || '<li><span>Nothing saved yet.</span></li>';
    };
    return head('Saved', 'Places and passengers.', 'Saved places show up as one-tap choices when you book.') +
      '<div class="grid2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="panel"><div class="panel-h"><h2>Places</h2></div><ul class="list">' + li(db.places, 'places') + '</ul>' +
      '<form class="add" data-add="places"><input name="n" placeholder="Name" aria-label="Place name" required><input name="a" placeholder="Address" aria-label="Address" required><button class="btn btn-navy mini" type="submit">Add</button></form></div>' +
      '<div class="panel"><div class="panel-h"><h2>Passengers</h2></div><ul class="list">' + li(db.people, 'people') + '</ul>' +
      '<form class="add" data-add="people"><input name="n" placeholder="Name" aria-label="Passenger name" required><input name="a" placeholder="Note, such as family or assistant" aria-label="Note"><button class="btn btn-navy mini" type="submit">Add</button></form></div></div>';
  }

  /* ---------- dispatch views ---------- */
  function unitName(id) { var u = UNITS.filter(function (x) { return x.id === id; })[0]; return u ? u.n + (u.s.indexOf('·') > -1 && u.v === 'Executive SUV XL' ? ' · ' + u.s.split(' · ')[0] : '') : ''; }
  function vToday() {
    var t = db.rides.filter(function (r) { return r.date === TODAY && r.status !== 'declined' && r.status !== 'cancelled'; }).sort(byWhen);
    var k = function (l, v, hot) { return '<div class="kpi' + (hot ? ' hot' : '') + '"><span class="lbl">' + l + '</span><b>' + v + '</b></div>'; };
    var out = head('Dispatch', dfmt(TODAY, { weekday: 'long', month: 'long', day: 'numeric' }) + '.', 'Every ride on the board today, in pickup order.', reqCount() ? '<button class="btn btn-primary" data-go="requests">' + reqCount() + ' request' + (reqCount() > 1 ? 's' : '') + ' to confirm</button>' : '');
    out += '<div class="kpis">' + k('Rides today', t.length) + k('Awaiting confirmation', reqCount(), reqCount() > 0) + k('On the road now', t.filter(function (r) { return r.status === 'enroute'; }).length) + k('Flights being watched', t.filter(function (r) { return r.flight && r.status !== 'complete'; }).length) + '</div>';
    out += '<div class="panel"><div class="panel-h"><h2>Today\'s board</h2></div><div class="rows">' + (t.length ? t.map(function (r) {
      var nx = r.status === 'confirmed' ? ['assign', 'Assign'] : r.status === 'assigned' ? ['adv', 'Mark on the way'] : r.status === 'enroute' ? ['adv', 'Mark complete'] : null;
      return '<div class="r d"><div class="r-when"><span>' + t12(r.time) + '</span></div>' +
        '<div class="r-main"><b>' + esc(r.rider) + '</b><span>' + esc(r.from) + ' → ' + esc(r.to) + '</span></div>' +
        '<div><span class="r-sub" style="color:var(--ink);font-weight:600">' + esc(r.unit ? unitName(r.unit) : r.vehicle) + '</span><span class="r-sub">' + esc(r.driver || 'No chauffeur yet') + ' · ' + r.pax + ' riding</span></div>' +
        '<div><span class="r-sub">' + esc(r.flight || r.type) + '</span></div>' +
        '<div class="r-act">' + pill(r.status) + (nx ? '<button class="btn btn-line mini" data-act="' + nx[0] + '" data-id="' + r.id + '">' + nx[1] + '</button>' : '') + '</div></div>';
    }).join('') : '<p class="empty">Nothing on the board today.</p>') + '</div></div>';
    return out;
  }
  function assignFields(r) {
    var first = UNITS.filter(function (u) { return u.v === r.vehicle; })[0];
    var uo = UNITS.map(function (u) { return '<option value="' + u.id + '"' + (first && u.id === first.id ? ' selected' : '') + '>' + esc(u.n + (u.v === 'Executive SUV XL' ? ' · ' + u.s.split(' · ')[0] : '')) + '</option>'; }).join('');
    return '<div class="req-a"><label><span class="sr">Vehicle</span><select class="mini-sel" data-unit style="width:100%">' + uo + '</select></label>' +
      '<label><span class="sr">Chauffeur</span><select class="mini-sel" data-driver style="width:100%">' + DRIVERS.map(function (d) { return '<option>' + d + '</option>'; }).join('') + '</select></label></div>';
  }
  function vRequests() {
    var q = db.rides.filter(function (r) { return r.status === 'requested'; }).sort(byWhen);
    return head('Requests', q.length ? q.length + ' waiting on you.' : 'All caught up.', 'Confirm a request and the rider sees it in their portal right away.') +
      (q.length ? '<div class="reqs">' + q.map(function (r) {
        return '<article class="req" data-req="' + r.id + '"><span class="lbl">' + esc(r.type) + ' · ' + esc(r.id) + (r.mine ? ' · from the rider portal' : '') + '</span><h3>' + esc(r.rider) + '</h3>' +
          '<dl><dt>When</dt><dd>' + dfmt(r.date, { weekday: 'short', month: 'short', day: 'numeric' }) + ' at ' + t12(r.time) + '</dd><dt>Route</dt><dd>' + esc(r.from) + ' → ' + esc(r.to) + '</dd><dt>Riding</dt><dd>' + pl(r.pax, 'passenger') + ' · ' + pl(r.bags, 'bag') + ' · asked for ' + esc(r.vehicle) + '</dd>' +
          (r.flight ? '<dt>Flight</dt><dd>' + esc(r.flight) + '</dd>' : '') + (r.notes ? '<dt>Notes</dt><dd>' + esc(r.notes) + '</dd>' : '') + '</dl>' +
          assignFields(r) + '<div class="req-b"><button class="btn btn-primary btn-sm" data-act="confirm" data-id="' + r.id + '">Confirm and assign</button><button class="btn btn-danger btn-sm" data-act="decline" data-id="' + r.id + '">Decline</button></div></article>';
      }).join('') + '</div>' : '<div class="panel"><p class="empty">No open requests. New ones from the website and the rider portal land here.</p></div>');
  }
  function vWeek() {
    var out = head('Week', 'The next seven days.', 'Dashed entries are requests that still need a yes.') + '<div class="week">';
    for (var i = 0; i < 7; i++) {
      var d = day(i), rs = db.rides.filter(function (r) { return r.date === d && isLive(r) || (r.date === d && r.status === 'complete'); }).sort(byWhen);
      out += '<div class="day' + (i === 0 ? ' today' : '') + '"><h3>' + dfmt(d, { weekday: 'short' }) + '<b>' + parse(d).getDate() + '</b></h3>' +
        (rs.length ? rs.map(function (r) { return '<span class="ev ' + r.status + '"><b>' + t12(r.time) + '</b>' + esc(r.type) + ' · ' + esc(r.vehicle) + '</span>'; }).join('') : '<span class="none r-sub">Open</span>') + '</div>';
    }
    return out + '</div>';
  }
  function vFleet() {
    var t = db.rides.filter(function (r) { return r.date === TODAY && isLive(r); });
    var u = UNITS.map(function (x) {
      var on = t.filter(function (r) { return r.unit === x.id; }), out = on.filter(function (r) { return r.status === 'enroute'; }).length;
      return '<div class="unit"><div><b>' + esc(x.n) + '</b><span class="s">' + esc(x.s) + '</span></div>' + (out ? '<span class="pill enroute">On a trip</span>' : on.length ? '<span class="pill confirmed">' + on.length + ' booked today</span>' : '<span class="pill assigned">Available</span>') + '</div>';
    }).join('');
    var d = DRIVERS.map(function (n) {
      var on = t.filter(function (r) { return r.driver === n; }), out = on.filter(function (r) { return r.status === 'enroute'; }).length;
      return '<div class="unit"><div><b>' + esc(n) + '</b><span class="s">' + (on.length ? on.length + ' ride' + (on.length > 1 ? 's' : '') + ' left today' : 'Nothing assigned today') + '</span></div>' + (out ? '<span class="pill enroute">Driving</span>' : '<span class="pill assigned">Available</span>') + '</div>';
    }).join('');
    return head('Fleet', 'Vehicles and chauffeurs.', 'Who and what is out right now, and what is still free today.') +
      '<div class="panel"><div class="panel-h"><h2>Vehicles</h2></div><div class="units">' + u + '</div></div>' +
      '<div class="panel"><div class="panel-h"><h2>Chauffeurs</h2></div><div class="units">' + d + '</div></div>';
  }

  var VIEWS = { home: vRiderHome, book: vBook, history: vHistory, saved: vSaved, today: vToday, requests: vRequests, week: vWeek, fleet: vFleet };
  function render(keepScroll) {
    root.innerHTML = shell(VIEWS[view]());
    if (!keepScroll) window.scrollTo(0, 0);
  }
  function go(v) { view = v; history.replaceState(null, '', '#' + v); render(); }

  /* ---------- actions ---------- */
  function changeSheet(r) {
    openModal('<span class="lbl">' + esc(r.id) + '</span><h2 style="margin-top:6px">Change this ride</h2><p style="color:var(--muted);margin-top:6px">' + esc(r.from) + ' → ' + esc(r.to) + '</p>' +
      '<form id="chg"><div class="f2"><label class="fld"><span>Date</span><input type="date" name="date" min="' + TODAY + '" value="' + r.date + '" required></label><label class="fld"><span>Pickup time</span><input type="time" name="time" value="' + r.time + '" required></label></div>' +
      '<div class="f2"><label class="fld"><span>Passengers</span><input type="number" name="pax" min="1" max="60" value="' + r.pax + '"></label><label class="fld"><span>Bags</span><input type="number" name="bags" min="0" max="60" value="' + r.bags + '"></label></div>' +
      '<div class="sheet-b"><button class="btn btn-line btn-sm" type="button" data-close>Keep as is</button><button class="btn btn-primary btn-sm" type="submit">Send change</button></div><input type="hidden" name="id" value="' + r.id + '"></form>');
  }
  function receiptSheet(r) {
    openModal('<span class="lbl">Receipt · ' + esc(r.id) + '</span><h2 style="margin-top:6px">Auburn Black Cars</h2>' +
      '<dl><dt>Date</dt><dd>' + dfmt(r.date, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }) + '</dd><dt>Pickup</dt><dd>' + t12(r.time) + ' · ' + esc(r.from) + '</dd><dt>Drop-off</dt><dd>' + esc(r.to) + '</dd><dt>Vehicle</dt><dd>' + esc(r.vehicle) + '</dd><dt>Chauffeur</dt><dd>' + esc(r.driver) + '</dd><dt>Rider</dt><dd>' + esc(r.rider) + '</dd></dl>' +
      '<div class="total"><span>Paid</span><span>' + money(r.amount) + '</span></div><p class="lbl" style="margin-top:8px">Sample amount for this demo</p>' +
      '<div class="sheet-b"><button class="btn btn-line btn-sm" type="button" data-close>Close</button><button class="btn btn-navy btn-sm" type="button" data-print>Print</button></div>');
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g) { go(g.getAttribute('data-go')); return; }
    if (e.target.closest('[data-print]')) { window.print(); return; }
    var pl = e.target.closest('[data-place]');
    if (pl) { var f = document.getElementById('bookf'), p = db.places[+pl.getAttribute('data-place')]; f.elements[pl.parentNode.getAttribute('data-for')].value = p.n === p.a ? p.a : (p.a.indexOf('(') > -1 ? p.a : p.n + ' · ' + p.a); return; }
    var a = e.target.closest('[data-act]'); if (!a) return;
    var act = a.getAttribute('data-act'), r = a.getAttribute('data-id') ? ride(a.getAttribute('data-id')) : null;
    if (act === 'reset') { db = seed(); db.seeded = TODAY; save(); render(); toast('Demo data reset.'); }
    else if (act === 'change') changeSheet(r);
    else if (act === 'receipt') receiptSheet(r);
    else if (act === 'cancel') {
      openModal('<h2>Cancel this ride?</h2><p style="color:var(--muted);margin-top:8px">' + dfmt(r.date, { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + t12(r.time) + ', ' + esc(r.from) + ' → ' + esc(r.to) + '.</p><div class="sheet-b"><button class="btn btn-line btn-sm" type="button" data-close>Keep ride</button><button class="btn btn-danger btn-sm" type="button" data-act="cancel-yes" data-id="' + r.id + '">Cancel ride</button></div>');
    }
    else if (act === 'cancel-yes') { r.status = 'cancelled'; save(); closeModal(); render(); toast('Ride cancelled. Dispatch has been told.'); }
    else if (act === 'again') { draft = { type: r.type, vehicle: r.vehicle, from: r.from, to: r.to, pax: r.pax, bags: r.bags }; go('book'); }
    else if (act === 'quick') {
      var q = a.getAttribute('data-q'), home = 'Home · N College St, Auburn';
      draft = q === 'ATL' ? { type: 'Airport', from: home, to: 'Hartsfield-Jackson Atlanta (ATL)' } : q === 'BHM' ? { type: 'Airport', from: home, to: 'Birmingham-Shuttlesworth (BHM)' } : q === 'GD' ? { type: 'Game day', from: home, to: 'Jordan-Hare Stadium', vehicle: 'Sprinter Van', pax: 8, bags: 0 } : { type: 'Hourly', from: home, to: '', bags: 0 };
      go('book');
    }
    else if (act === 'rm') { db[a.getAttribute('data-kind')].splice(+a.getAttribute('data-i'), 1); save(); render(true); }
    else if (act === 'adv') { r.status = FLOW[FLOW.indexOf(r.status) + 1]; save(); render(true); toast(r.rider + ': ' + STATUS[r.status].toLowerCase() + '.'); }
    else if (act === 'assign') {
      openModal('<span class="lbl">' + esc(r.id) + '</span><h2 style="margin-top:6px">Assign ' + esc(r.rider) + '</h2><p style="color:var(--muted);margin:6px 0 16px">' + t12(r.time) + ' · ' + esc(r.from) + ' → ' + esc(r.to) + '</p><div data-req="' + r.id + '">' + assignFields(r) + '<div class="sheet-b"><button class="btn btn-line btn-sm" type="button" data-close>Not yet</button><button class="btn btn-primary btn-sm" type="button" data-act="confirm" data-id="' + r.id + '">Assign</button></div></div>');
    }
    else if (act === 'confirm') {
      var box = a.closest('[data-req]'), u = box.querySelector('[data-unit]').value;
      r.unit = u; r.vehicle = UNITS.filter(function (x) { return x.id === u; })[0].v; r.driver = box.querySelector('[data-driver]').value; r.status = 'assigned';
      save(); closeModal(); render(true); toast(r.rider + ' confirmed with ' + r.driver + '.');
    }
    else if (act === 'decline') { r.status = 'declined'; save(); render(true); toast('Request declined.'); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; e.preventDefault();
    if (f.id === 'bookf') {
      var err = f.querySelector('[data-err]'), bad = ['from', 'to', 'date', 'time'].filter(function (n) { return !f.elements[n].value.trim(); })[0];
      if (bad) { err.hidden = false; err.textContent = 'Please add the ' + (bad === 'from' ? 'pickup' : bad === 'to' ? 'drop-off' : bad === 'time' ? 'pickup time' : 'date') + '.'; f.elements[bad].focus(); return; }
      var id = 'R-' + (++db.n);
      db.rides.push({ id: id, mine: 1, rider: ME, type: f.elements.type.value, from: f.elements.from.value.trim(), to: f.elements.to.value.trim(), date: f.elements.date.value, time: f.elements.time.value, pax: +f.elements.pax.value || 1, bags: +f.elements.bags.value || 0, vehicle: f.elements.vehicle.value, unit: '', driver: '', status: 'requested', flight: f.elements.flight.value.trim(), notes: f.elements.notes.value.trim(), amount: 0 });
      save(); go('home'); toast('Request ' + id + ' sent. Dispatch will confirm.');
    } else if (f.id === 'chg') {
      var r = ride(f.elements.id.value);
      r.date = f.elements.date.value; r.time = f.elements.time.value; r.pax = +f.elements.pax.value || r.pax; r.bags = +f.elements.bags.value || 0;
      save(); closeModal(); render(true); toast('Change sent to dispatch.');
    } else if (f.getAttribute('data-add')) {
      var n = f.elements.n.value.trim(); if (!n) return;
      db[f.getAttribute('data-add')].push({ n: n, a: f.elements.a.value.trim() }); save(); render(true);
    }
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); render(true); } });

  load(); render();
})();
