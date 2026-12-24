/* Green Carts Bimini concept: interactive island map + itinerary builder (explore.html, map.html).
   Geography: OpenStreetMap coastline and roads. Routes follow the real road network; times are estimates. */
(function () {
  'use strict';
  var GC = window.GC, A = window.GCA, R = window.GCR, M = window.GCMAP, S = window.GCS, e = GC.esc, $ = S.$, $$ = S.$$, C = A.C;
  var NS = 'http://www.w3.org/2000/svg', DKEY = 'gcb-myday-v1';
  var root, svg, vb = { x: 40, y: 300, w: 560, h: 640 }, sel = null, filter = 'all', tab = 'places', day, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VIEWS = { strip: [40, 300, 560, 640], island: [0, 30, 1000, 1010], north: [320, 300, 230, 250], middle: [200, 560, 210, 200], alice: [88, 762, 190, 160] };
  function ic(n) { return A.icon(n); }
  function pois() { return GC.content().pois; }
  function poi(id) { return GC.poi(id); }
  function xy(p) { return R.xy(p); }
  function r1(n) { return Math.round(n * 10) / 10; }

  /* ------------------------------------------------------------------ my day (state) */
  function loadDay() {
    try { day = JSON.parse(localStorage.getItem(DKEY)); } catch (x) { day = null; }
    if (!day || !Array.isArray(day.stops)) day = { name: 'My Bimini day', stops: [], start: '09:30', cruise: false, allAboard: '17:00', date: GC.addDays(GC.today(), 1), id: '', ref: '' };
    var q = S.qs;
    if (q('trip')) { var it = GC.content().itineraries.filter(function (i) { return i.id === q('trip'); })[0]; if (it) setStops(it.stops, it.name); }
    if (q('it')) { var sv = GC.itinerary(q('it')); if (sv) { setStops(sv.stops, sv.name); day.id = sv.id; if (sv.date) day.date = sv.date; } }
    if (q('stops')) { setStops(q('stops').split('.'), 'Shared Bimini day'); if (/^\d{4}$/.test(q('start'))) day.start = q('start').slice(0, 2) + ':' + q('start').slice(2); }
    if (/^\d{4}-\d\d-\d\d$/.test(q('date'))) day.date = q('date');
    if (q('ref')) { var r = GC.res(q('ref')); if (r) { day.ref = r.ref; day.date = r.start; day.start = r.pickupTime; if (r.arrival.method === 'cruise' && r.arrival.allAboard) { day.cruise = true; day.allAboard = r.arrival.allAboard; } if (r.itineraryId && GC.itinerary(r.itineraryId) && !q('trip')) { var s2 = GC.itinerary(r.itineraryId); setStops(s2.stops, s2.name); day.id = s2.id; } } }
    if (day.date < GC.today()) day.date = GC.today();
    if (q('trip') || q('it') || q('stops') || q('ref')) tab = 'day';
  }
  // stops exclude the fixed start and end (the pickup point)
  function setStops(ids, name) { day.stops = ids.filter(function (id) { var p = poi(id); return p && p.cart && id !== 'hilton'; }).map(function (id) { return { id: id, stay: poi(id).stay || 20 }; }); if (name) day.name = name; day.id = ''; }
  function saveDay() { try { localStorage.setItem(DKEY, JSON.stringify(day)); } catch (x) { /* private mode */ } }
  function fullStops() { var h = poi('hilton'); return [h].concat(day.stops.map(function (s) { var p = poi(s.id); return p ? Object.assign({}, p, { stay: s.stay }) : null; }).filter(Boolean), [h]); }
  function plan() { return R.plan(fullStops(), GC.settings().cartSpeedMph); }
  function schedule(pl) {
    var t = GC.mins(day.start), out = [{ arrive: t, depart: t }], st = fullStops();
    pl.legs.forEach(function (l, i) { var a = t + l.min, stay = i < pl.legs.length - 1 ? (st[i + 1].stay || 0) : 0; out.push({ arrive: a, depart: a + stay }); t = a + stay; });
    return out;
  }
  function inDay(id) { return day.stops.some(function (s) { return s.id === id; }); }

  /* ------------------------------------------------------------------ map drawing */
  function el(tag, attrs, html) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (html != null) n.innerHTML = html; return n; }
  function buildMap() {
    var north = M.land.filter(function (l) { return l.k === 'north'; })[0].d, south = M.land.filter(function (l) { return l.k === 'south'; })[0];
    var h = '<defs><pattern id="mp-sea" width="64" height="26" patternUnits="userSpaceOnUse"><path d="M4 14q7-5 14 0t14 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".32"/></pattern><clipPath id="mp-east"><rect x="476" y="0" width="560" height="1100"/></clipPath></defs>';
    h += '<rect x="-400" y="-300" width="1800" height="1700" fill="' + C.turq + '"/><rect x="-400" y="-300" width="1800" height="1700" fill="url(#mp-sea)"/>';
    if (south) h += '<path d="' + south.d + '" fill="' + C.sand2 + '" stroke="#fff" stroke-width="3" opacity=".75"/>';
    h += '<path d="' + north + '" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" opacity=".85"/><path d="' + north + '" fill="' + C.sand + '" stroke="#e3cf9c" stroke-width="1.2"/>';
    h += '<path d="' + north + '" fill="' + C.green + '" opacity=".34" clip-path="url(#mp-east)"/>';
    h += M.land.filter(function (l) { return l.k === 'cay'; }).map(function (l) { return '<path d="' + l.d + '" fill="' + C.sand + '" stroke="#fff" stroke-width="2"/><path d="' + l.d + '" fill="' + C.green + '" opacity=".3"/>'; }).join('');
    h += '<g fill="none" stroke="#9b7a4c" stroke-width=".7" opacity=".7">' + M.piers.map(function (p) { return '<path d="' + p + '"/>'; }).join('') + '</g>';
    h += '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#d9c38c" stroke-width="1.6">' + M.roads.filter(function (r) { return r.m !== 1; }).map(function (r) { return '<path d="' + r.d + '"/>'; }).join('') + '</g>';
    h += '<g stroke="' + C.ocean + '" stroke-width="4.6">' + M.roads.filter(function (r) { return r.m === 1; }).map(function (r) { return '<path d="' + r.d + '"/>'; }).join('') + '</g><g stroke="' + C.sun + '" stroke-width="1" stroke-dasharray="5 5">' + M.roads.filter(function (r) { return r.m === 1; }).map(function (r) { return '<path d="' + r.d + '"/>'; }).join('') + '</g></g>';
    h += '<g fill="none" stroke="#8a6a44" stroke-width="3.2" stroke-linecap="round">' + M.cruisePier.map(function (p) { return '<path d="' + p + '"/>'; }).join('') + '</g>';
    var dock = xy(poi('ferry-dock') || { lat: 25.72345, lon: -79.2982 }), sdock = M.project(25.71899, -79.29828);
    h += '<path d="M' + r1(dock[0]) + ' ' + r1(dock[1]) + 'L' + r1(sdock[0]) + ' ' + r1(sdock[1]) + '" stroke="' + C.ocean + '" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round" fill="none"/>';
    function lab(x, y, t, size, rot, col, op) { return '<text x="' + x + '" y="' + y + '" font-family="Caveat,cursive" font-weight="700" font-size="' + size + '" fill="' + (col || C.ocean) + '" opacity="' + (op || 1) + '"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '>' + t + '</text>'; }
    h += '<g class="mp-labels" aria-hidden="true">' + lab(150, 560, 'Gulf Stream', 27, -58, '#fff', .9) + lab(392, 770, 'Bimini Harbour', 22, -8, '#fff', .9) + lab(650, 610, 'mangrove flats', 30, -10, C.deep, .75) + lab(640, 640, 'no roads out here', 17, -10, C.deep, .6) +
      lab(232, 1010, 'South Bimini', 22, 0, C.ocean, .8) + lab(232, 1028, 'airport side, no road across', 13, 0, C.ocean, .7) + lab(214, 936, 'water taxi', 10, -62, C.ocean, .8) + lab(262, 462, 'cruise pier', 11, 32, C.ocean, .85) + '</g>';
    h += '<g class="mp-towns" aria-hidden="true" font-family="\'Bricolage Grotesque\',sans-serif" font-weight="800" fill="' + C.ocean + '" letter-spacing=".3">' + [['Alice Town', 216, 822, 9], ['Bailey Town', 266, 714, 9], ['Porgy Bay', 306, 668, 8], ['Resorts World', 436, 492, 9]].map(function (t) { return '<text x="' + t[1] + '" y="' + t[2] + '" font-size="' + t[3] + '" paint-order="stroke" stroke="' + C.sand + '" stroke-width="2.6">' + t[0] + '</text>'; }).join('') + '</g>';
    h += '<g id="mp-route"></g><g id="mp-pins"></g><g id="mp-cart" style="display:none"><g class="mp-cart-in">' + A.cart().replace('<svg ', '<svg x="-22" y="-27" width="44" height="30" ') + '</g></g>';
    h += '<g id="mp-fixed"><g id="mp-compass">' + A.compass() + '</g><g id="mp-scale"><path d="M0 0v-5M0 -2.5h126.300M126.300 0v-5" stroke="' + C.ocean + '" stroke-width="1.6" fill="none"/><text x="63" y="-9" text-anchor="middle" font-family="\'DM Sans\',sans-serif" font-weight="700" font-size="11" fill="' + C.ocean + '">1 km</text></g></g>';
    svg.innerHTML = h;
  }
  function k() { var w = svg.clientWidth || 600; return vb.w / w; } // map units per screen pixel
  function drawPins() {
    var g = $('#mp-pins', svg), kk = k(), small = kk > 0.62, order = day.stops.map(function (s) { return s.id; }), h = '';
    pois().slice().sort(function (a, b) { return (inDay(a.id) ? 1 : 0) - (inDay(b.id) ? 1 : 0) || a.lat - b.lat; }).forEach(function (p) {
      var q = xy(p), n = order.indexOf(p.id), on = filter === 'all' || p.cats.indexOf(filter) >= 0 || n >= 0 || p.id === 'hilton', isSel = sel === p.id, col = A.catColor[p.cats[0]] || C.sand, inner;
      if (p.id === 'hilton') inner = '<circle r="16" fill="' + C.deep + '" stroke="#fff" stroke-width="3"/>' + A.clover(0, -1, 9, '#fff');
      else if (n >= 0) inner = '<circle r="15" fill="' + C.coral + '" stroke="' + C.ink + '" stroke-width="2.5"/><text y="5.5" text-anchor="middle" font-family="\'Bricolage Grotesque\',sans-serif" font-weight="800" font-size="16" fill="' + C.ink + '">' + (n + 1) + '</text>';
      else if (small && !isSel) inner = '<circle r="7.5" fill="' + col + '" stroke="' + C.ocean + '" stroke-width="2"/>';
      else inner = '<circle r="14" fill="' + col + '" stroke="' + C.ocean + '" stroke-width="2.5"/>' + A.icon(A.catIcon[p.cats[0]] || 'pin').replace('<svg ', '<svg x="-9" y="-9" width="18" height="18" color="' + C.ocean + '" ');
      var showName = isSel || p.id === 'hilton' || kk < 0.3 || (n >= 0 && kk < 0.5);
      h += '<g class="mp-pin' + (isSel ? ' is-sel' : '') + (on ? '' : ' is-dim') + (p.cart ? '' : ' is-boat') + '" data-pin="' + p.id + '" transform="translate(' + r1(q[0]) + ' ' + r1(q[1]) + ') scale(' + r1(kk * 100) / 100 + ')" tabindex="' + (on ? 0 : -1) + '" role="button" aria-label="' + e(p.name) + (n >= 0 ? ', stop ' + (n + 1) : '') + (p.cart ? '' : ', by boat only') + '">' +
        (isSel ? '<circle r="23" fill="none" stroke="' + C.coral + '" stroke-width="3" stroke-dasharray="4 4"/>' : '') + inner +
        (showName ? '<text x="' + (n >= 0 || p.id === 'hilton' ? 21 : 19) + '" y="5" font-family="\'DM Sans\',sans-serif" font-weight="700" font-size="13.5" fill="' + C.ocean + '" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">' + e(p.id === 'hilton' ? 'Pickup' : p.name) + '</text>' : '') + '</g>';
    });
    g.innerHTML = h;
    var fx = $('#mp-compass', svg), sc = $('#mp-scale', svg);
    fx.setAttribute('transform', 'translate(' + r1(vb.x + vb.w - 48 * kk) + ' ' + r1(vb.y + (svg.clientWidth < 520 ? 104 : 60) * kk) + ') scale(' + r1(kk * 100) / 100 + ')');
    sc.setAttribute('transform', 'translate(' + r1(vb.x + 16 * kk) + ' ' + r1(vb.y + vb.h - 14 * kk) + ')');
    var ci = $('.mp-cart-in', svg); if (ci) ci.setAttribute('transform', 'scale(' + r1(kk * 100) / 100 + ')' + (cartFlip ? ' scale(-1 1)' : ''));
  }
  var animId = 0, cartFlip = false, routeLen = 0;
  function drawRoute(play) {
    var g = $('#mp-route', svg), cart = $('#mp-cart', svg), pl = plan(); cancelAnimationFrame(animId);
    if (!day.stops.length) { g.innerHTML = ''; cart.style.display = 'none'; return pl; }
    var d = 'M' + pl.legs.map(function (l) { return l.pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L'); }).join('L');
    g.innerHTML = '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path id="mp-line" d="' + d + '" fill="none" stroke="' + C.coral + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 7"/>';
    var line = $('#mp-line', svg); routeLen = line.getTotalLength(); cart.style.display = '';
    function at(t) { var p = line.getPointAtLength(routeLen * t), p2 = line.getPointAtLength(Math.min(routeLen, routeLen * t + 2)); if (Math.abs(p2.x - p.x) > 0.05) cartFlip = p2.x < p.x; cart.setAttribute('transform', 'translate(' + r1(p.x) + ' ' + r1(p.y) + ')'); var ci = $('.mp-cart-in', svg); ci.setAttribute('transform', 'scale(' + r1(k() * 100) / 100 + ')' + (cartFlip ? ' scale(-1 1)' : '')); }
    if (reduce || !play) { at(0); return pl; }
    var t0 = performance.now(), dur = Math.min(14000, Math.max(5000, routeLen * 9));
    (function step(now) { var t = Math.min(1, (now - t0) / dur); at(t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); if (t < 1) animId = requestAnimationFrame(step); })(t0);
    return pl;
  }
  function fit(b) { var w = svg.clientWidth || 600, hgt = svg.clientHeight || 600, ar = w / hgt, x = b[0], y = b[1], bw = b[2], bh = b[3]; if (bw / bh > ar) { var nh = bw / ar; y -= (nh - bh) / 2; bh = nh; } else { var nw = bh * ar; x -= (nw - bw) / 2; bw = nw; } return { x: x, y: y, w: bw, h: bh }; }
  var viewAnim = 0;
  function applyView() { svg.setAttribute('viewBox', r1(vb.x) + ' ' + r1(vb.y) + ' ' + r1(vb.w) + ' ' + r1(vb.h)); drawPins(); }
  function setView(b, instant) {
    var to = fit(b), from = { x: vb.x, y: vb.y, w: vb.w, h: vb.h }; cancelAnimationFrame(viewAnim);
    if (reduce || instant) { vb = to; applyView(); return; }
    var t0 = performance.now();
    (function step(now) { var t = Math.min(1, (now - t0) / 420), q = 1 - Math.pow(1 - t, 3); vb = { x: from.x + (to.x - from.x) * q, y: from.y + (to.y - from.y) * q, w: from.w + (to.w - from.w) * q, h: from.h + (to.h - from.h) * q }; applyView(); if (t < 1) viewAnim = requestAnimationFrame(step); })(t0);
  }
  function zoom(f, cx, cy) { var nw = Math.max(90, Math.min(1500, vb.w * f)), s = nw / vb.w; cx = cx == null ? vb.x + vb.w / 2 : cx; cy = cy == null ? vb.y + vb.h / 2 : cy; setView([cx - (cx - vb.x) * s, cy - (cy - vb.y) * s, nw, vb.h * s]); }
  function focusOn(p) { var q = xy(p), w = Math.min(vb.w, 300); setView([q[0] - w / 2, q[1] - w * 0.42, w, w * 0.84]); }
  function fitRoute() { var st = fullStops(); if (st.length < 3) return; var xs = [], ys = []; st.forEach(function (p) { var q = xy(p); xs.push(q[0]); ys.push(q[1]); }); var x0 = Math.min.apply(null, xs) - 50, x1 = Math.max.apply(null, xs) + 110, y0 = Math.min.apply(null, ys) - 86, y1 = Math.max.apply(null, ys) + 96; setView([x0, y0, x1 - x0, y1 - y0]); }
  function pan() {
    var pts = {}, last = null, moved = false, pinch = 0;
    svg.addEventListener('pointerdown', function (ev) { pts[ev.pointerId] = { x: ev.clientX, y: ev.clientY }; last = { x: ev.clientX, y: ev.clientY }; moved = false; var ids = Object.keys(pts); if (ids.length === 2) pinch = Math.hypot(pts[ids[0]].x - pts[ids[1]].x, pts[ids[0]].y - pts[ids[1]].y); });
    svg.addEventListener('pointermove', function (ev) {
      if (!pts[ev.pointerId]) return; pts[ev.pointerId] = { x: ev.clientX, y: ev.clientY }; var ids = Object.keys(pts), kk = k();
      if (ids.length === 2) { var d = Math.hypot(pts[ids[0]].x - pts[ids[1]].x, pts[ids[0]].y - pts[ids[1]].y); if (pinch && Math.abs(d - pinch) > 4) { var f = pinch / d, nw = Math.max(90, Math.min(1500, vb.w * f)), s = nw / vb.w, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2; vb = { x: cx - vb.w * s / 2, y: cy - vb.h * s / 2, w: nw, h: vb.h * s }; applyView(); pinch = d; moved = true; } return; }
      var dx = ev.clientX - last.x, dy = ev.clientY - last.y; if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { try { svg.setPointerCapture(ev.pointerId); } catch (x) { /* ignore */ } svg.classList.add('is-drag'); }
      moved = true; vb.x -= dx * kk; vb.y -= dy * kk; last = { x: ev.clientX, y: ev.clientY }; applyView();
    });
    function up(ev) { delete pts[ev.pointerId]; pinch = 0; svg.classList.remove('is-drag'); if (moved) { svg.__justDragged = true; setTimeout(function () { svg.__justDragged = false; }, 60); } }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('wheel', function (ev) { if (!ev.ctrlKey && !ev.metaKey) return; ev.preventDefault(); var r = svg.getBoundingClientRect(), kk = k(); zoom(ev.deltaY > 0 ? 1.25 : 0.8, vb.x + (ev.clientX - r.left) * kk, vb.y + (ev.clientY - r.top) * kk); }, { passive: false });
  }

  /* ------------------------------------------------------------------ panels */
  function photo(p, big) {
    if (p.img) return '<img src="' + e(p.img) + (big ? '' : '-sm') + '.webp" alt="' + e(p.name) + '" loading="lazy" width="' + (big ? 1100 : 480) + '" height="' + (big ? 700 : 300) + '">';
    return A.postcard(p.art || 'town');
  }
  function catPills(p) { return p.cats.map(function (c) { var cat = GC.data.cats.filter(function (x) { return x.id === c; })[0]; return '<span class="pill">' + ic(A.catIcon[c] || 'pin') + e(cat ? cat.name : c) + '</span>'; }).join(''); }
  function placeHTML(p) {
    var leg = p.cart && p.id !== 'hilton' ? R.leg(poi('hilton'), p) : null, mph = GC.settings().cartSpeedMph, n = day.stops.map(function (s) { return s.id; }).indexOf(p.id);
    return '<div class="mp-place"><button type="button" class="mp-back" data-act="back">' + ic('chev') + 'All places</button><figure class="mp-photo">' + photo(p, true) + (p.credit ? '<figcaption>Photo: ' + e(p.credit) + '</figcaption>' : '<figcaption>Illustration. No photo on file yet.</figcaption>') + '</figure>' +
      '<h3 tabindex="-1">' + e(p.name) + '</h3><p class="mp-sub">' + e(p.sub) + '</p><div class="mp-cats">' + catPills(p) + (p.cart ? '' : '<span class="pill pill-coral">' + ic('boat') + 'By boat only</span>') + '</div><p>' + e(p.text) + '</p>' +
      '<p class="mp-dir">' + ic('route') + '<span><b>Getting there.</b> ' + e(p.dir) + (leg ? ' About ' + R.minutes(leg.m, mph) + ' minutes by cart from the pickup point (' + r1(leg.m / 1609.34) + ' miles, estimate).' : '') + '</span></p>' +
      (p.src === 'approx' ? '<p class="mp-approx">' + ic('info') + 'Map position is approximate and will be checked on the ground before launch.</p>' : '') +
      '<div class="mp-actions">' + (p.id === 'hilton' ? '<span class="pill pill-green">Every route starts and ends here</span>' : !p.cart ? '<span class="pill">Not part of driving routes</span>' : n >= 0 ? '<button type="button" class="btn btn-s" data-act="remove" data-id="' + p.id + '">' + ic('minus') + 'Remove from my day</button><button type="button" class="btn btn-s btn-ocean" data-act="tab" data-tab="day">See my day</button>' : '<button type="button" class="btn btn-s btn-sun" data-act="add" data-id="' + p.id + '">' + ic('plus') + 'Add to my day</button>') + '</div></div>';
  }
  function placesHTML() {
    if (sel && poi(sel)) return placeHTML(poi(sel));
    var cats = [{ id: 'all', name: 'Everything' }].concat(GC.data.cats.filter(function (c) { return ['beaches', 'food', 'attractions', 'shopping', 'photo', 'local'].indexOf(c.id) >= 0; }));
    var list = pois().filter(function (p) { return filter === 'all' || p.cats.indexOf(filter) >= 0; });
    return '<div class="mp-filters" role="group" aria-label="Filter places">' + cats.map(function (c) { return '<button type="button" class="mp-chip" data-filter="' + c.id + '" aria-pressed="' + (filter === c.id) + '">' + (c.id === 'all' ? '' : ic(A.catIcon[c.id])) + e(c.name) + '</button>'; }).join('') + '</div>' +
      '<ul class="mp-list">' + list.map(function (p) { return '<li><button type="button" data-pin="' + p.id + '"><span class="mp-thumb">' + photo(p) + '</span><span class="mp-li-t"><b>' + e(p.name) + '</b><small>' + e(p.sub) + '</small></span>' + (inDay(p.id) ? '<span class="pill pill-coral">In my day</span>' : '') + ic('chev') + '</button></li>'; }).join('') + '</ul>';
  }
  function dayHTML() {
    var pl = plan(), sc = schedule(pl), st = fullStops(), buf = GC.settings().cruiseBufferMin, mph = GC.settings().cartSpeedMph, its = GC.content().itineraries;
    var h = '<div class="mp-sugg"><p class="mp-h">Start from a ready-made day</p><div class="mp-sugg-row">' + its.map(function (i) { return '<button type="button" class="mp-chip" data-trip="' + i.id + '" aria-pressed="' + (day.name === i.name) + '">' + e(i.name) + '</button>'; }).join('') + '</div></div>';
    if (!day.stops.length) return h + '<div class="mp-empty">' + A.cart() + '<p><b>Your day is a blank map.</b> Pick a ready-made day above, or tap any pin and choose Add to my day.</p></div>';
    h += '<ol class="mp-stops">';
    st.forEach(function (p, i) {
      var first = i === 0, last = i === st.length - 1, leg = i > 0 ? pl.legs[i - 1] : null, s = sc[i];
      if (leg) h += '<li class="mp-leg" aria-label="Drive">' + ic('cart') + (leg.min ? leg.min + ' min drive, ' + r1(leg.m / 1609.34) + ' mi' : 'Same spot') + '</li>';
      if (first || last) h += '<li class="mp-stop is-end"><span class="mp-num mp-num-end">' + A.icon(first ? 'key' : 'flag') + '</span><div class="mp-stop-main"><b>' + (first ? 'Pick up your cart' : 'Return your cart') + '</b><small>' + e(GC.settings().pickupDefault) + ', ' + GC.fmtTime(GC.hhmm(s.arrive)) + '</small></div></li>';
      else h += '<li class="mp-stop" draggable="true" data-i="' + (i - 1) + '"><span class="mp-num">' + i + '</span><div class="mp-stop-main"><button type="button" class="mp-stop-name" data-pin="' + p.id + '">' + e(p.name) + '</button><small>Arrive about ' + GC.fmtTime(GC.hhmm(s.arrive)) + '</small>' +
        '<div class="mp-stay"><button type="button" data-stay="-15" data-i="' + (i - 1) + '" aria-label="15 minutes less at ' + e(p.name) + '">' + ic('minus') + '</button><span>' + R.dur(p.stay) + ' here</span><button type="button" data-stay="15" data-i="' + (i - 1) + '" aria-label="15 minutes more at ' + e(p.name) + '">' + ic('plus') + '</button></div></div>' +
        '<div class="mp-stop-btns"><button type="button" data-move="-1" data-i="' + (i - 1) + '" aria-label="Move ' + e(p.name) + ' earlier"' + (i === 1 ? ' disabled' : '') + '>' + ic('up') + '</button><button type="button" data-move="1" data-i="' + (i - 1) + '" aria-label="Move ' + e(p.name) + ' later"' + (i === st.length - 2 ? ' disabled' : '') + '>' + ic('down') + '</button><button type="button" data-act="remove" data-id="' + p.id + '" aria-label="Remove ' + e(p.name) + '">' + ic('x') + '</button></div></li>';
    });
    h += '</ol>';
    var end = sc[sc.length - 1].arrive, dl = GC.mins(day.allAboard) - buf, over = end - dl;
    h += '<div class="mp-totals"><div><b>' + R.dur(pl.totalMin) + '</b><small>door to door</small></div><div><b>' + R.dur(pl.driveMin) + '</b><small>driving</small></div><div><b>' + pl.miles + ' mi</b><small>on the road</small></div><div><b>' + GC.fmtTime(GC.hhmm(end)) + '</b><small>cart back</small></div></div>' +
      '<p class="mp-est">' + ic('info') + 'Travel times are estimates at about ' + mph + ' mph on real road distances. Allow extra for photos, chickens and conch salad queues.</p>';
    h += '<div class="mp-plan"><label class="field">Day<input type="date" data-day="date" value="' + e(day.date) + '" min="' + GC.today() + '"></label><label class="field">Set off at<input type="time" data-day="start" value="' + e(day.start) + '"></label>' +
      '<label class="mp-cruise"><input type="checkbox" data-day="cruise"' + (day.cruise ? ' checked' : '') + '><span>I am on a cruise ship</span></label>' + (day.cruise ? '<label class="field">All aboard<input type="time" data-day="allAboard" value="' + e(day.allAboard) + '"></label>' : '') + '</div>';
    if (day.cruise) h += over > 0 ? '<p class="mp-warn" role="status">' + ic('alert') + '<span><b>Back to the ship late.</b> This plan returns the cart at ' + GC.fmtTime(GC.hhmm(end)) + ', ' + R.dur(over) + ' after your ' + GC.fmtTime(GC.hhmm(dl)) + ' return time. Remove a stop or shorten a visit.</span></p>' :
      '<p class="mp-ok" role="status">' + ic('check') + '<span><b>Back in good time.</b> Cart returned by ' + GC.fmtTime(GC.hhmm(end)) + '. Your return time is ' + GC.fmtTime(GC.hhmm(dl)) + ', ' + buf + ' minutes before all-aboard, so you have ' + R.dur(-over) + ' to spare.</span></p>';
    h += '<div class="mp-day-actions"><a class="btn btn-sun" data-act="reserve" href="reserve.html?start=' + e(day.date) + '&end=' + e(day.date) + (day.cruise ? '&arrive=cruise' : '') + '">' + ic('key') + 'Reserve a cart for ' + GC.fmtDate(day.date, 'md') + '</a>' +
      '<button type="button" class="btn btn-s" data-act="play">' + ic('cart') + 'Drive the route</button><button type="button" class="btn btn-s" data-act="save">' + ic('heart') + 'Save</button><button type="button" class="btn btn-s" data-act="share">' + ic('share') + 'Share</button><button type="button" class="btn btn-s" data-act="print">' + ic('dl') + 'Printable itinerary</button><button type="button" class="btn btn-s btn-ghost" data-act="clear">Start over</button></div>' +
      (day.ref ? '<p class="mp-est">' + ic('key') + 'Planning for booking ' + e(day.ref) + '. Save to attach this day to your rental.</p>' : '');
    return h;
  }
  function renderPanel(focus) {
    var body = $('#mp-body'); body.innerHTML = tab === 'places' ? placesHTML() : dayHTML();
    $$('[data-tabbtn]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tabbtn === tab); });
    $('#mp-count').textContent = day.stops.length || ''; $('#mp-count').hidden = !day.stops.length;
    root.classList.toggle('has-sel', !!sel && tab === 'places');
    if (focus) { var hd = $('.mp-place h3', body); if (hd) hd.focus({ preventScroll: true }); }
  }
  function refresh(play, keepPanel) { drawRoute(play); drawPins(); if (!keepPanel) renderPanel(); saveDay(); }
  function select(id, fromList) { sel = id; tab = 'places'; var p = poi(id); drawPins(); renderPanel(true); if (p) focusOn(p); if (window.innerWidth < 900) { var pn = $('.mp-panel'); pn.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }

  function printable() {
    var pl = plan(), sc = schedule(pl), st = fullStops(), b = GC.content().business, rows = '';
    st.forEach(function (p, i) { var first = i === 0, last = i === st.length - 1; if (i > 0) rows += '<tr class="leg"><td></td><td>' + (pl.legs[i - 1].min ? 'Drive about ' + pl.legs[i - 1].min + ' min (' + r1(pl.legs[i - 1].m / 1609.34) + ' mi)' : '') + '</td></tr>'; rows += '<tr><td>' + GC.fmtTime(GC.hhmm(sc[i].arrive)) + '</td><td><b>' + (first ? 'Pick up your cart' : last ? 'Return your cart' : e(p.name)) + '</b><br>' + (first || last ? e(GC.settings().pickupDefault) : e(p.dir) + '<br><i>' + R.dur(p.stay) + ' here</i>') + '</td></tr>'; });
    var map = svg.cloneNode(true); map.removeAttribute('id'); var cart = map.querySelector('#mp-cart'); if (cart) cart.remove();
    return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + e(day.name) + ' | Green Carts Bimini</title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:24px auto;padding:0 18px;color:#0B2B26;line-height:1.45}h1{color:#075C43;margin:0}table{width:100%;border-collapse:collapse;margin:14px 0}td{padding:8px 6px;border-bottom:1px solid #e6d7b4;vertical-align:top}td:first-child{white-space:nowrap;font-weight:700;width:86px}.leg td{color:#3d5651;font-size:.9em;border-bottom:0;padding:2px 6px}svg{width:100%;height:auto;border:2px solid #0B2B26;border-radius:14px;max-height:520px}small{color:#3d5651}@media print{button{display:none}}</style></head><body><h1>' + e(day.name) + '</h1><p>' + GC.fmtDate(day.date, 'long') + ' &nbsp; ' + R.dur(pl.totalMin) + ' door to door, ' + pl.miles + ' miles</p>' + new XMLSerializer().serializeToString(map) + '<table>' + rows + '</table><p><small>Travel times are estimates. In The Bahamas we drive on the left. Green Carts Bimini: ' + e(b.phone) + ', WhatsApp ' + e(b.whatsapp) + '. Map data © OpenStreetMap contributors.</small></p><button onclick="print()">Print</button></body></html>';
  }

  /* ------------------------------------------------------------------ events */
  function wire() {
    root.addEventListener('click', function (ev) {
      if (svg.__justDragged) return;
      var t = ev.target.closest('[data-pin],[data-filter],[data-act],[data-tabbtn],[data-trip],[data-move],[data-stay],[data-zoom],[data-view-to]'); if (!t) return; var d = t.dataset, i;
      if (d.pin) select(d.pin);
      else if (d.filter) { filter = d.filter; drawPins(); renderPanel(); var fb = $('[data-filter="' + filter + '"]'); if (fb) fb.focus(); }
      else if (d.tabbtn) { tab = d.tabbtn; if (tab === 'day') sel = null; drawPins(); renderPanel(); if (tab === 'day' && day.stops.length) fitRoute(); }
      else if (d.trip) { var it = GC.content().itineraries.filter(function (x) { return x.id === d.trip; })[0]; if (it) { setStops(it.stops, it.name); sel = null; refresh(true); fitRoute(); S.toast(it.name + ' loaded'); } }
      else if (d.move) { i = +d.i; var j = i + (+d.move); if (j >= 0 && j < day.stops.length) { var x = day.stops.splice(i, 1)[0]; day.stops.splice(j, 0, x); day.id = ''; refresh(false); var nb = $('[data-move="' + d.move + '"][data-i="' + j + '"]'); if (nb && !nb.disabled) nb.focus(); else { var ob = $('.mp-stop[data-i="' + j + '"] [data-move]:not([disabled])'); if (ob) ob.focus(); } } }
      else if (d.stay) { i = +d.i; day.stops[i].stay = Math.max(5, Math.min(240, day.stops[i].stay + (+d.stay))); refresh(false); var sb = $('[data-stay="' + d.stay + '"][data-i="' + i + '"]'); if (sb) sb.focus(); }
      else if (d.zoom) zoom(+d.zoom);
      else if (d.viewTo) { setView(VIEWS[d.viewTo]); $$('[data-view-to]').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); }
      else if (d.act === 'back') { sel = null; drawPins(); renderPanel(); }
      else if (d.act === 'tab') { tab = d.tab; sel = null; drawPins(); renderPanel(); fitRoute(); }
      else if (d.act === 'add') { if (!inDay(d.id)) { day.stops.push({ id: d.id, stay: poi(d.id).stay || 20 }); day.id = ''; if (!day.name || GC.content().itineraries.some(function (x) { return x.name === day.name; })) day.name = 'My Bimini day'; } refresh(true); S.toast(poi(d.id).name + ' added to your day'); }
      else if (d.act === 'remove') { day.stops = day.stops.filter(function (s) { return s.id !== d.id; }); day.id = ''; refresh(false); S.toast('Stop removed'); }
      else if (d.act === 'clear') { day.stops = []; day.id = ''; day.name = 'My Bimini day'; refresh(false); setView(VIEWS.strip); }
      else if (d.act === 'play') { drawRoute(true); fitRoute(); if (window.innerWidth < 900) $('.mp-stage').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
      else if (d.act === 'save') { var sv = GC.saveItinerary({ id: day.id || '', name: day.name, stops: ['hilton'].concat(day.stops.map(function (s) { return s.id; }), ['hilton']), date: day.date }); day.id = sv.id; if (day.ref && GC.res(day.ref)) { GC.res(day.ref).itineraryId = sv.id; GC.save('itinerary'); } saveDay(); S.toast(day.ref ? 'Saved to booking ' + day.ref : 'Itinerary saved on this device'); }
      else if (d.act === 'share') { var url = location.href.replace(/[?#].*$/, '') + '?stops=' + day.stops.map(function (s) { return s.id; }).join('.') + '&start=' + day.start.replace(':', '') + '#builder'; if (navigator.share) navigator.share({ title: day.name, text: 'Our Bimini day by golf cart', url: url }).catch(function () { S.copy(url, 'Link copied'); }); else S.copy(url, 'Link copied'); }
      else if (d.act === 'print') { S.download('bimini-day-green-carts.html', printable(), 'text/html'); S.toast('Printable itinerary downloaded'); }
      else if (d.act === 'reserve') { if (day.stops.length) { var s2 = GC.saveItinerary({ id: day.id || '', name: day.name, stops: ['hilton'].concat(day.stops.map(function (s) { return s.id; }), ['hilton']), date: day.date }); day.id = s2.id; saveDay(); t.href = t.getAttribute('href').replace(/&it=[^&]*/, '') + '&it=' + s2.id; } }
    });
    root.addEventListener('keydown', function (ev) { var p = ev.target.closest && ev.target.closest('.mp-pin'); if (p && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); select(p.dataset.pin); } });
    root.addEventListener('change', function (ev) { var t = ev.target; if (!t.dataset.day) return; if (t.dataset.day === 'cruise') day.cruise = t.checked; else if (t.value) day[t.dataset.day] = t.value; var f = t.dataset.day; drawRoute(false); renderPanel(); saveDay(); var again = $('[data-day="' + f + '"]'); if (again) again.focus(); });
    // drag to reorder (pointer devices); the arrow buttons do the same job for touch and keyboard
    var dragI = -1;
    root.addEventListener('dragstart', function (ev) { var li = ev.target.closest && ev.target.closest('.mp-stop[draggable]'); if (!li) return; dragI = +li.dataset.i; li.classList.add('is-dragging'); try { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', String(dragI)); } catch (x) { /* ignore */ } });
    root.addEventListener('dragover', function (ev) { var li = ev.target.closest && ev.target.closest('.mp-stop[draggable]'); if (li && dragI >= 0) { ev.preventDefault(); $$('.mp-stop.is-over').forEach(function (n) { n.classList.remove('is-over'); }); li.classList.add('is-over'); } });
    root.addEventListener('drop', function (ev) { var li = ev.target.closest && ev.target.closest('.mp-stop[draggable]'); if (!li || dragI < 0) return; ev.preventDefault(); var to = +li.dataset.i, x = day.stops.splice(dragI, 1)[0]; day.stops.splice(to, 0, x); dragI = -1; day.id = ''; refresh(false); });
    root.addEventListener('dragend', function () { dragI = -1; $$('.mp-stop.is-dragging,.mp-stop.is-over').forEach(function (n) { n.classList.remove('is-dragging', 'is-over'); }); });
    document.addEventListener('click', function (ev) { var a = ev.target.closest('a.trip[href*="trip="], [data-place-link]'); if (!a || !root) return; ev.preventDefault(); if (a.dataset.placeLink) { select(a.dataset.placeLink); $('.mp-stage').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); return; } var id = /trip=([^&#]+)/.exec(a.getAttribute('href'))[1], it = GC.content().itineraries.filter(function (x) { return x.id === id; })[0]; if (it) { setStops(it.stops, it.name); sel = null; tab = 'day'; refresh(true); fitRoute(); $('#builder').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { setView([vb.x, vb.y, vb.w, vb.h], true); }, 120); });
    GC.on(function (why) { if (why === 'publish' || why === 'sync' || why === 'reset' || why === 'settings') { day.stops = day.stops.filter(function (s) { return poi(s.id); }); drawRoute(false); drawPins(); renderPanel(); } });
  }

  document.addEventListener('DOMContentLoaded', function () {
    root = $('#mp'); if (!root) return; svg = $('#mp-svg'); loadDay(); buildMap(); pan(); wire();
    vb = fit(day.stops.length ? VIEWS.strip : VIEWS.strip); applyView(); renderPanel(); drawRoute(true); if (day.stops.length) fitRoute();
    if (location.hash === '#builder') setTimeout(function () { $('#builder').scrollIntoView({ block: 'start' }); }, 60);
  });
})();
