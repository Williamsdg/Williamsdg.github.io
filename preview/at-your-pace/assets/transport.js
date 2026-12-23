/* Transportation concept: sample quote request with a live route sketch.
   Saves the request in this browser only (AYPStore). Nothing is sent. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var A = window.AYP, Art = window.AYPArt, Store = window.AYPStore, form = $('#tp-form');
  if (!form || !A || !Art || !Store) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DATA = JSON.parse($('#tp-data').textContent), PLACES = DATA.places, VEH = DATA.vehicles, SVC = DATA.services;
  var esc = Store.esc, state = { pax: 1, bags: 0 }, userPickedVehicle = false;
  var el = { service: $('#tp-service'), pickup: $('#tp-pickup'), dropoff: $('#tp-dropoff'), date: $('#tp-date'), time: $('#tp-time'), rdate: $('#tp-rdate'), rtime: $('#tp-rtime'), ret: $('#tp-return'), flight: $('#tp-flight'), flightL: $('#tp-flight-l'), flightH: $('#tp-flight-h'), suggest: $('#tp-suggest'), done: $('#tp-done') };
  var F = { name: $('#tp-name'), email: $('#tp-email'), phone: $('#tp-phone'), notes: $('#tp-notes') };
  var svg = $('#tmap'), gRoute = $('#tmap-route'), gEnds = $('#tmap-ends'), gCar = $('#tmap-car'), gRoads = $('#tmap-roads');

  /* ---- what the dashboard has switched off ---- */
  var site = window.aypSite;
  if (site && site.transport) {
    $$('option', el.service).forEach(function (o) { if (site.transport.services[o.value] === false) o.remove(); });
    if (!site.transport.enabled) { var off = $('#tp-off'); if (off) off.hidden = false; }
  }

  /* ---- schematic road spine (east end > downtown > West Bay Street > Clifton) and the inland airport road ---- */
  var COAST = [[25.0739, -77.3066], [25.0762, -77.32], [25.078, -77.335], [25.0785, -77.345], [25.0775, -77.358], [25.0772, -77.38], [25.0762, -77.40], [25.0742, -77.42], [25.0705, -77.44], [25.066, -77.46], [25.0628, -77.485], [25.052, -77.511], [25.036, -77.535], [25.02, -77.547], [25.008, -77.547]].map(function (p) { return Art.P(p[1], p[0]); });
  var JFK = [[25.050, -77.464], [25.0565, -77.455], [25.0595, -77.445], [25.0585, -77.435], [25.058, -77.425], [25.057, -77.415], [25.055, -77.405], [25.060, -77.385], [25.066, -77.37], [25.070, -77.352]].map(function (p) { return Art.P(p[1], p[0]); });
  var BRIDGE = [Art.P(-77.3215, 25.0772), Art.P(-77.321, 25.0838)];
  gRoads.innerHTML = '<path d="' + Art.curve(COAST) + '"/><path d="' + Art.curve(JFK) + '"/>';
  function spinePos(pt) {
    var best = { d: 1e9 };
    for (var i = 0; i < COAST.length - 1; i++) {
      var a = COAST[i], b = COAST[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      var t = Math.max(0, Math.min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / L)), q = [a[0] + dx * t, a[1] + dy * t], d = Math.hypot(pt[0] - q[0], pt[1] - q[1]);
      if (d < best.d) best = { d: d, i: i, p: q, s: i + t };
    }
    return best;
  }
  function coastLeg(a, b) {
    var pa = spinePos(a), pb = spinePos(b), pts = [a], i;
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 34 || Math.abs(pa.s - pb.s) < 0.35) return [a, b];
    if (pa.d > 5) pts.push(pa.p);
    if (pa.s < pb.s) for (i = pa.i + 1; i <= pb.i; i++) pts.push(COAST[i]); else for (i = pa.i; i > pb.i; i--) pts.push(COAST[i]);
    if (pb.d > 5) pts.push(pb.p);
    pts.push(b); return pts;
  }
  function isAirport(p) { return /Airport/.test(p.n); }
  function isParadise(p) { return /Paradise/.test(p.n); }
  var FOOT = { n: 'bridge foot', lon: -77.3215, lat: 25.0772 };
  function pt(o) { return Art.P(o.lon, o.lat); }
  function path2(from, to) {            // mainland to mainland
    if (isAirport(to) && !isAirport(from)) return path2(to, from).reverse();
    var a = pt(from), b = pt(to);
    if (isAirport(from)) {
      if (to.lon > -77.43) { var tail = coastLeg(JFK[JFK.length - 1], b); return [a].concat(JFK, tail.slice(1)); }
      return [a].concat(coastLeg(Art.P(-77.46, 25.066), b));
    }
    return coastLeg(a, b);
  }
  function routePts(from, to) {
    if (isParadise(from) || isParadise(to)) {
      var par = isParadise(from) ? from : to, other = par === from ? to : from;
      var pts = [pt(par), BRIDGE[1]].concat(path2(FOOT, other));
      return par === from ? pts : pts.reverse();
    }
    return path2(from, to);
  }

  /* ---- recognise a typed place ---- */
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function match(val) {
    var v = norm(val); if (v.length < 3) return null;
    var best = null, score = 0;
    PLACES.forEach(function (p) {
      var n = norm(p.n), s = 0;
      if (n === v) s = 100; else if (v.length >= 4 && n.indexOf(v) === 0) s = 50 + v.length;
      (p.a || []).concat([n]).forEach(function (al) { al = norm(al); if (al && v.indexOf(al) > -1) s = Math.max(s, al.length); });
      if (s > score) { score = s; best = p; }
    });
    return best;
  }

  /* ---- chart ---- */
  var W = 1200, H = 561, vb = [0, 0, W, H], vbAnim;
  function setView(to, instant) {
    var apply = function (v) { svg.setAttribute('viewBox', v.map(function (n) { return n.toFixed(1); }).join(' ')); var k = v[2] / (svg.clientWidth || 600); var fs = Math.max(10, Math.min(30, 11.5 * k)), sc = fs / 13; $$('.tl', svg).forEach(function (t) { var x = +t.getAttribute('data-bx') + t.getAttribute('data-lx') * sc, hw = t.textContent.length * fs * 0.33; var clip = x - hw < v[0] + 2 || x + hw > v[0] + v[2] - 2, on = t.parentNode.classList.contains('on'); if (clip && on) x = Math.min(Math.max(x, v[0] + hw + 6), v[0] + v[2] - hw - 6); t.setAttribute('font-size', fs.toFixed(1)); t.setAttribute('x', x.toFixed(1)); t.setAttribute('y', (+t.getAttribute('data-by') + t.getAttribute('data-ly') * sc).toFixed(1)); t.style.opacity = (clip && !on) ? 0 : 1; }); $$('.tl-g circle', svg).forEach(function (c) { c.setAttribute('r', (3.2 * sc).toFixed(1)); }); };
    cancelAnimationFrame(vbAnim);
    if (reduce || instant) { vb = to.slice(); apply(vb); return; }
    var from = vb.slice(), t0 = performance.now();
    (function step(t) { var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); vb = from.map(function (v, i) { return v + (to[i] - v) * e; }); apply(vb); if (k < 1) vbAnim = requestAnimationFrame(step); })(t0);
  }
  function fitView(pts) {
    var narrow = (svg.clientWidth || 600) < 520, ratio = W / H;
    if (!pts || !pts.length) return narrow ? [392, 6, 790, 790 / ratio] : [0, 0, W, H];
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
    var pad = narrow ? 84 : 130, w = Math.max(narrow ? 420 : 620, x1 - x0 + pad * 2), h = Math.max(w / ratio, y1 - y0 + pad * 1.6); w = h * ratio;
    if (w >= W) return [0, 0, W, H];
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, x = Math.max(0, Math.min(W - w, cx - w / 2)), y = Math.max(0, Math.min(H - h, cy - h / 2));
    return [x, y, w, h];
  }
  var lastKey = '';
  function drawRoute() {
    var from = match(el.pickup.value), to = match(el.dropoff.value), key = (from ? from.n : '') + '>' + (to ? to.n : '');
    $$('[data-place]', svg).forEach(function (g) { var n = g.getAttribute('data-place'); g.classList.toggle('on', !!((from && from.n === n) || (to && to.n === n))); });
    var note = $('#tk-note'), drv = $('#tk-drive');
    $('#tk-from').textContent = el.pickup.value.trim() || 'Pickup'; $('#tk-to').textContent = el.dropoff.value.trim() || 'Destination';
    if (key === lastKey) return; lastKey = key;
    var ends = '';
    [from, to].forEach(function (p, i) { if (!p) return; var q = Art.P(p.lon, p.lat); ends += '<g class="end" transform="translate(' + q[0] + ' ' + q[1] + ')"><circle r="9"/><circle class="dot" r="3.6"' + (i ? ' style="fill:#C9A66B"' : '') + '/></g>'; });
    gEnds.innerHTML = ends;
    if (!from || !to || from === to) {
      gRoute.innerHTML = ''; gCar.innerHTML = ''; drv.textContent = (from && to) ? 'Same place' : 'Add both ends';
      note.textContent = (el.pickup.value.trim() && el.dropoff.value.trim() && !(from && to)) ? 'One of these is an address the sketch map does not know. That is fine: Anthea would confirm the exact pickup point. Drive time appears when both ends are places on the map.' : 'Type a pickup and a destination to sketch the route. Drive time is a rough estimate, not navigation.';
      setView(fitView(from || to ? [Art.P((from || to).lon, (from || to).lat)] : null)); return;
    }
    var pts = routePts(from, to), d = Art.curve(pts);
    gRoute.innerHTML = '<path class="tr-glow" d="' + d + '"/><path class="tr-under" d="' + d + '"/><path class="tr-line" id="tmap-live" d="' + d + '"/>';
    var line = $('.tr-line', gRoute), under = $('.tr-under', gRoute), L = line.getTotalLength();
    if (!reduce) {
      under.style.strokeDasharray = L; under.style.strokeDashoffset = L; under.getBoundingClientRect(); under.style.transition = 'stroke-dashoffset 1.3s cubic-bezier(.2,.7,.2,1)'; under.style.strokeDashoffset = 0;
      line.style.opacity = 0; line.style.transition = 'opacity .6s .5s'; requestAnimationFrame(function () { line.style.opacity = 1; });
      gCar.innerHTML = '<g>' + Art.carDot() + '<animateMotion dur="' + Math.max(7, Math.round(L / 46)) + 's" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;0.9;1" calcMode="linear"><mpath href="#tmap-live"/></animateMotion></g>';
    } else gCar.innerHTML = '';
    var mins = A.drive(from, to); state.mins = mins;
    drv.textContent = 'About ' + A.fmtDur(mins);
    note.textContent = 'A rough estimate for a clear road, for planning only. The line is a sketch of the trip, not driving directions.';
    setView(fitView(pts));
  }

  /* ---- ticket + vehicle suggestion ---- */
  function vehName(id) { var v = A.byId(VEH, id); return v ? v.name : ''; }
  function pickedVehicle() { var r = $('input[name=vehicle]:checked', form); return r ? r.value : ''; }
  function suggest() {
    var fit = VEH.filter(function (v) { return v.seats >= state.pax && v.bags >= state.bags; })[0], msg;
    $$('.tp-vp', form).forEach(function (l) { l.classList.toggle('best', !!fit && $('input', l).value === fit.id); });
    var party = state.pax + (state.pax === 1 ? ' guest' : ' guests') + ' and ' + (state.bags === 0 ? 'no bags' : state.bags + (state.bags === 1 ? ' bag' : ' bags'));
    if (!fit) { msg = 'For ' + party + ', more than one vehicle would be arranged. Choose a category and add a note, and Anthea would plan the rest.'; if (!userPickedVehicle) { var van = $('input[name=vehicle][value=van]', form); if (van) van.checked = true; } }
    else {
      if (!userPickedVehicle) $('input[name=vehicle][value=' + fit.id + ']', form).checked = true;
      var cur = A.byId(VEH, pickedVehicle());
      if (cur && (cur.seats < state.pax || cur.bags < state.bags)) msg = 'The ' + cur.name.toLowerCase() + ' would be a squeeze for ' + party + '. The ' + fit.name.toLowerCase() + ' is the smallest category that fits.';
      else if (cur && cur.id !== fit.id) msg = 'You have chosen the ' + cur.name.toLowerCase() + '. The ' + fit.name.toLowerCase() + ' would also fit ' + party + '.';
      else msg = 'Suggested: the ' + fit.name.toLowerCase() + ', the smallest category that fits ' + party + '.';
    }
    el.suggest.textContent = msg;
  }
  function ticket() {
    var d = el.date.value, t = el.time.value, round = form.trip.value === 'round';
    var when = d ? Store.fmtDate(d, 'short') + (t ? ', ' + Store.fmtTime(t) : '') : 'To be chosen';
    if (round && el.rdate.value) when += '. Return ' + Store.fmtDate(el.rdate.value, 'short') + (el.rtime.value ? ', ' + Store.fmtTime(el.rtime.value) : '');
    $('#tk-when').textContent = when;
    $('#tk-party').textContent = state.pax + (state.pax === 1 ? ' guest' : ' guests') + ', ' + (state.bags ? state.bags + (state.bags === 1 ? ' bag' : ' bags') : 'no bags');
    $('#tk-veh').textContent = vehName(pickedVehicle()) || 'To be chosen';
  }
  function flightLabel() {
    var s = el.service.value, wrap = el.flight.closest('.field');
    if (s === 'cruise') { el.flightL.textContent = 'Ship name'; el.flight.placeholder = 'Optional'; el.flightH.textContent = 'So the day could be planned around all-aboard time.'; }
    else if (s === 'airport' || s === 'executive') { el.flightL.textContent = 'Flight number'; el.flight.placeholder = 'Optional'; el.flightH.textContent = 'So a pickup could be planned around the real arrival.'; }
    else { el.flightL.textContent = 'Flight or ship, if any'; el.flight.placeholder = 'Optional'; el.flightH.textContent = 'Only if this trip meets an arrival or a departure.'; }
    wrap.hidden = false;
  }
  function refresh() { suggest(); ticket(); }

  /* ---- wiring ---- */
  var today = Store.today(); el.date.min = today; el.rdate.min = today;
  ['input', 'change'].forEach(function (ev) { form.addEventListener(ev, function (e) {
    if (e.target === el.pickup || e.target === el.dropoff) drawRoute();
    if (e.target.name === 'vehicle') userPickedVehicle = true;
    if (e.target.name === 'trip') { var r = form.trip.value === 'round'; el.ret.hidden = !r; el.rdate.required = r; el.rtime.required = r; if (r && el.date.value && !el.rdate.value) el.rdate.value = el.date.value; }
    if (e.target === el.date) { el.rdate.min = el.date.value || today; if (el.date.value && (!el.rdate.value || el.rdate.value < el.date.value) && form.trip.value === 'round') el.rdate.value = el.date.value; }
    if (e.target === el.service) flightLabel();
    var f = e.target.closest && e.target.closest('.field.err'); if (f && e.target.value.trim()) { f.classList.remove('err'); var m = $('.msg', f); if (m) m.remove(); }
    refresh();
  }); });
  form.addEventListener('click', function (e) {
    var st = e.target.closest('[data-step]');
    if (st) { var k = st.getAttribute('data-step'), d = +st.getAttribute('data-d'), lim = k === 'pax' ? [1, 24] : [0, 24]; state[k] = Math.max(lim[0], Math.min(lim[1], state[k] + d)); $('#tp-' + k).textContent = state[k]; refresh(); }
  });
  $('#tp-swap').addEventListener('click', function () { var a = el.pickup.value; el.pickup.value = el.dropoff.value; el.dropoff.value = a; drawRoute(); refresh(); });
  $$('[data-pick]').forEach(function (b) { b.addEventListener('click', function () {
    var id = b.getAttribute('data-pick'); if ($('option[value="' + id + '"]', el.service)) el.service.value = id; flightLabel();
    var pre = { airport: ['Lynden Pindling International Airport', ''], cruise: ['Nassau Cruise Port', ''], executive: ['Lynden Pindling International Airport', 'Downtown Nassau'] }[id];
    if (pre) { if (!el.pickup.value) el.pickup.value = pre[0]; if (!el.dropoff.value && pre[1]) el.dropoff.value = pre[1]; drawRoute(); }
    refresh(); $('#quote').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); setTimeout(function () { (el.pickup.value ? el.dropoff : el.pickup).focus({ preventScroll: true }); }, reduce ? 0 : 700);
  }); });
  window.addEventListener('resize', function () { lastKey = ''; drawRoute(); });

  function fail(input, msg) { var f = input.closest('.field'); if (!f) return; f.classList.add('err'); var m = $('.msg', f); if (!m) { m = document.createElement('span'); m.className = 'msg'; f.appendChild(m); } m.textContent = msg; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    $$('.field.err', form).forEach(function (f) { f.classList.remove('err'); var m = $('.msg', f); if (m) m.remove(); });
    var bad = [], round = form.trip.value === 'round', need = function (i, msg, test) { if (test === undefined ? !i.value.trim() : !test) { fail(i, msg); bad.push(i); } };
    need(el.pickup, 'Where should the vehicle meet you?'); need(el.dropoff, 'Where are you going?');
    need(el.date, 'Please choose a date.'); if (el.date.value) need(el.date, 'That date has already passed in Nassau.', el.date.value >= today);
    need(el.time, 'Please choose a pickup time.');
    if (round) { need(el.rdate, 'Please choose a return date.'); if (el.rdate.value && el.date.value) need(el.rdate, 'The return cannot be before the outbound trip.', el.rdate.value >= el.date.value); need(el.rtime, 'Please choose a return time.'); if (el.rdate.value && el.rdate.value === el.date.value && el.rtime.value && el.time.value) need(el.rtime, 'The return pickup must be later than the outbound pickup.', el.rtime.value > el.time.value); }
    need(F.name, 'Please tell us your name.'); need(F.email, 'Please enter a valid email address.', /^\S+@\S+\.\S+$/.test(F.email.value)); need(F.phone, 'Please add a telephone number.', F.phone.value.replace(/\D/g, '').length >= 7);
    if (bad.length) { bad[0].focus(); bad[0].closest('.field').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); return; }
    var r = Store.addTransport({ trip: form.trip.value, service: el.service.value, pickup: el.pickup.value.trim(), dropoff: el.dropoff.value.trim(), date: el.date.value, time: el.time.value, returnDate: round ? el.rdate.value : '', returnTime: round ? el.rtime.value : '', pax: state.pax, bags: state.bags, vehicle: pickedVehicle() || 'suv', flight: el.flight.value.trim(), notes: F.notes.value.trim(), guest: { name: F.name.value.trim(), email: F.email.value.trim(), phone: F.phone.value.trim() }, source: 'website' });
    var svc = A.byId(SVC, r.service), row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>' : ''; };
    el.done.innerHTML = '<p class="ref">Sample request ' + esc(r.id) + '</p><h3>Your request is with Anthea.</h3><p>On the finished service, Anthea would review these details, check her calendar and reply personally with a price. Nothing was sent: this is a demonstration, and the request is saved only in this browser.</p><dl>' +
      row('Service', (svc ? svc.name : '') + (r.trip === 'round' ? ', round-trip' : ', one-way')) + row('Guest', r.guest.name) + row('From', r.pickup) + row('To', r.dropoff) + row('Pickup', Store.fmtDate(r.date) + ', ' + Store.fmtTime(r.time)) + row('Return', r.returnDate ? Store.fmtDate(r.returnDate) + ', ' + Store.fmtTime(r.returnTime) : '') + row('Party', r.pax + (r.pax === 1 ? ' guest' : ' guests') + ', ' + (r.bags ? r.bags + (r.bags === 1 ? ' bag' : ' bags') : 'no bags')) + row('Preferred vehicle', vehName(r.vehicle)) + row(el.flightL.textContent, r.flight) + row('Special requests', r.notes) + row('Drive, roughly', state.mins && match(r.pickup) && match(r.dropoff) ? 'About ' + A.fmtDur(state.mins) + ' (estimate)' : '') +
      '</dl><div class="acts"><a class="btn" href="admin.html#transport">See it arrive in the Concierge Desk</a><button class="btn ghost" type="button" id="tp-again">Start another request</button></div>';
    form.hidden = true; el.done.hidden = false; el.done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); el.done.focus({ preventScroll: true });
    $('#tp-again').addEventListener('click', function () { form.reset(); state.pax = 1; state.bags = 0; state.mins = 0; userPickedVehicle = false; $('#tp-pax').textContent = 1; $('#tp-bags').textContent = 0; el.ret.hidden = true; lastKey = 'x'; drawRoute(); flightLabel(); refresh(); el.done.hidden = true; form.hidden = false; $('#quote').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  });

  /* deep link: ?service=airport&from=...&to=... */
  var q = new URLSearchParams(location.search);
  if (q.get('service') && $('option[value="' + q.get('service') + '"]', el.service)) el.service.value = q.get('service');
  if (q.get('from')) el.pickup.value = q.get('from'); if (q.get('to')) el.dropoff.value = q.get('to');
  flightLabel(); setView(fitView(null), true); drawRoute(); refresh();
})();
