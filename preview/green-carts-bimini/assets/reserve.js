/* Green Carts Bimini concept: reservation wizard and confirmation page.
   Demonstration only: no card details are collected, no payment is taken and no message is sent. */
(function () {
  'use strict';
  var GC = window.GC, A = window.GCA, P = window.GCP, S = window.GCS, D = GC.data, e = GC.esc, $ = S.$, $$ = S.$$;
  var SKEY = 'gcb-wizard-v1';
  function ic(n) { return A.icon(n); }

  /* ================================================================== wizard */
  var W, stepEl, sumEl, err = '';
  function fresh() {
    var t = GC.today();
    return { step: 1, max: 1, start: GC.addDays(t, 1), end: GC.addDays(t, 1), pickupTime: '09:00', returnTime: '17:00', pax: 2, method: '', a: { cruiseLine: '', ship: '', arrivalTime: '08:00', allAboard: '17:00', preferredReturn: '', hotel: D.arrival.hotels[0], pickupPref: 'Hilton main entrance', flight: '', airTime: '', marina: D.arrival.marinas[0], islandPref: 'Hilton main entrance' },
      carts: null, extras: [], promoCode: '', customer: { name: '', email: '', phone: '', whatsapp: '' }, waSame: true, notes: '', driverOk: false, itineraryId: '' };
  }
  function load() {
    try { W = JSON.parse(sessionStorage.getItem(SKEY)); } catch (x) { W = null; }
    if (!W || !W.start || W.start < GC.today()) W = fresh();
    var q = S.qs, t = GC.today(), fromUrl = false;
    if (/^\d{4}-\d\d-\d\d$/.test(q('start')) && q('start') >= t) { W.start = q('start'); W.end = /^\d{4}-\d\d-\d\d$/.test(q('end')) && q('end') >= W.start ? q('end') : W.start; fromUrl = true; }
    if (+q('pax') > 0) { W.pax = Math.min(18, +q('pax')); W.carts = null; fromUrl = true; }
    if (q('arrive') && D.arrival.methods.some(function (m) { return m.id === q('arrive'); })) { W.method = q('arrive'); fromUrl = true; }
    if (q('cart') && GC.model(q('cart'))) { W.carts = [q('cart')]; if (GC.model(q('cart')).seats < W.pax) W.pax = Math.min(W.pax, GC.model(q('cart')).seats); fromUrl = true; }
    if (q('it')) W.itineraryId = q('it');
    if (fromUrl) { W.step = 1; W.max = Math.max(W.max, 1); }
  }
  function save() { try { sessionStorage.setItem(SKEY, JSON.stringify(W)); } catch (x) { /* private mode */ } }

  function arrival() {
    var a = W.a, m = W.method;
    if (m === 'cruise') return { method: m, cruiseLine: a.cruiseLine, ship: a.ship, arrivalTime: a.arrivalTime, allAboard: a.allAboard, preferredReturn: a.preferredReturn };
    if (m === 'resort') return { method: m, hotel: a.hotel, pickupPref: a.pickupPref };
    if (m === 'air') return { method: m, flight: a.flight, arrivalTime: a.airTime };
    if (m === 'boat') return { method: m, marina: a.marina };
    return { method: 'island', pickupPref: a.islandPref };
  }
  function pickupLocation() {
    var a = W.a, def = GC.settings().pickupDefault;
    if (W.method === 'boat') return 'Delivery to ' + a.marina;
    if (W.method === 'air') return 'Delivery to Government Dock, Alice Town';
    if (W.method === 'resort' && a.pickupPref !== 'Hilton main entrance') return 'Delivery to ' + a.hotel;
    if (W.method === 'island' && a.islandPref !== 'Hilton main entrance') return 'Delivery in Alice Town, spot agreed by WhatsApp';
    return def;
  }
  function asRes() {
    var c = W.customer;
    return { customer: { name: c.name.trim(), email: c.email.trim(), phone: c.phone.trim(), whatsapp: (W.waSame ? c.phone : c.whatsapp).trim() }, pax: W.pax, carts: (W.carts || []).slice(), start: W.start, end: W.end, pickupTime: W.pickupTime, returnTime: W.returnTime,
      arrival: arrival(), pickupLocation: pickupLocation(), extras: W.extras.slice(), promoCode: W.promoCode, notes: W.notes.trim(), driverConfirmed: W.driverOk, itineraryId: W.itineraryId };
  }
  function quote() { return GC.quote({ carts: W.carts || [], start: W.start, end: W.end, pickupTime: W.pickupTime, returnTime: W.returnTime, extras: W.extras, promoCode: W.promoCode }); }
  function seats() { return (W.carts || []).reduce(function (a, id) { var m = GC.model(id); return a + (m ? m.seats : 0); }, 0); }
  function ensureCarts() {
    // drop anything no longer available, then fall back to the recommendation
    if (W.carts) { var cnt = {}; W.carts = W.carts.filter(function (id) { var m = GC.model(id); if (!m || !m.active) return false; cnt[id] = (cnt[id] || 0) + 1; return cnt[id] <= GC.availableCount(id, W.start, W.end); }); }
    if (!W.carts || !W.carts.length) { var rec = GC.recommend(W.pax, W.start, W.end); W.carts = rec.ok ? rec.carts : []; }
  }

  /* ---- step bodies ---- */
  function field(label, html, cls, hint) { return '<label class="field ' + (cls || '') + '">' + label + html + (hint ? '<span class="hint">' + hint + '</span>' : '') + '</label>'; }
  function inp(path, type, extra) { return '<input type="' + (type || 'text') + '" data-w="' + path + '" value="' + e(get(path)) + '" ' + (extra || '') + '>'; }
  function sel(path, opts) { var v = get(path); return '<select data-w="' + path + '">' + opts.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + e(o) + '</option>'; }).join('') + '</select>'; }
  function get(path) { var o = W; path.split('.').forEach(function (k) { o = o == null ? '' : o[k]; }); return o == null ? '' : o; }
  function set(path, v) { var ks = path.split('.'), o = W; for (var i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = v; }

  var STEP = {
    1: function () {
      return '<h2 tabindex="-1">Plan your visit</h2><p class="wz-intro">When are you on the island, and how many are riding? You will see an estimate before you commit to anything.</p><div class="wz-fields">' +
        field('Arrival date', inp('start', 'date', 'min="' + GC.today() + '" required')) + field('Departure date', inp('end', 'date', 'min="' + W.start + '" required')) +
        field('Pickup time', inp('pickupTime', 'time', 'required')) + field('Return time', inp('returnTime', 'time', 'required')) +
        '<div class="field full">Number of passengers<div><div class="stepper"><button type="button" data-pax="-1" aria-label="One fewer passenger">' + ic('minus') + '</button><output aria-live="polite">' + W.pax + '</output><button type="button" data-pax="1" aria-label="One more passenger">' + ic('plus') + '</button></div></div><span class="hint">Groups over six ride in two or more carts. We work that out for you.</span></div></div>' +
        '<p class="note" style="margin-top:18px">All times are Bimini time. Right now it is <b>' + GC.fmtTime(GC.nowTime()) + '</b> on the island.</p>';
    },
    2: function () {
      var h = '<h2 tabindex="-1">How are you arriving?</h2><p class="wz-intro">This tells us where to meet you and how to time your day.</p><div class="wz-arr" role="radiogroup" aria-label="Arrival method">' +
        D.arrival.methods.map(function (m) { return '<label><input type="radio" name="method" value="' + m.id + '"' + (W.method === m.id ? ' checked' : '') + '><span>' + ic(A.arrivalIcon[m.id]) + m.name + '</span></label>'; }).join('') + '</div><div class="wz-fields">';
      if (W.method === 'cruise') {
        var lim = GC.hhmm(GC.mins(W.a.allAboard || '17:00') - GC.settings().cruiseBufferMin);
        h += field('Cruise line', sel('a.cruiseLine', [''].concat(D.arrival.cruiseLines))) + field('Ship name', inp('a.ship', 'text', 'autocomplete="off"')) + field('Ship arrival time', inp('a.arrivalTime', 'time')) + field('All-aboard time', inp('a.allAboard', 'time')) +
          field('Preferred return time', inp('a.preferredReturn', 'time'), 'full', 'We ask for the cart back by ' + GC.fmtTime(lim) + ', ' + GC.settings().cruiseBufferMin + ' minutes before all-aboard.') +
          '<p class="note full" style="margin:0">Walk or take the tram from the pier to shore. Your cart is waiting at the ' + e(GC.settings().pickupDefault) + '.</p>';
      } else if (W.method === 'resort') {
        h += field('Hotel or resort', sel('a.hotel', D.arrival.hotels), 'full') + field('Preferred pickup location', sel('a.pickupPref', ['Hilton main entrance', 'Bring it to where I am staying']), 'full');
      } else if (W.method === 'air') {
        h += field('Flight information', inp('a.flight', 'text', 'placeholder="Airline and flight number" autocomplete="off"')) + field('Arrival time', inp('a.airTime', 'time')) +
          '<p class="note full" style="margin:0">Flights land on South Bimini. A short water taxi brings you across to Alice Town, and we bring your cart to you there. There is no road between the islands.</p>';
      } else if (W.method === 'boat') {
        h += field('Marina or docking location', sel('a.marina', D.arrival.marinas), 'full') + '<p class="note full" style="margin:0">We bring the cart to your dock. Message us when you are tied up.</p>';
      } else if (W.method === 'island') {
        h += field('Where should we meet you?', sel('a.islandPref', ['Hilton main entrance', 'Bring it to me in Alice Town']), 'full');
      } else h += '<p class="full" style="margin:0;color:var(--ink-2)">Choose one to continue.</p>';
      return h + '</div>';
    },
    3: function () {
      ensureCarts(); var q = quote(), cnt = {}; W.carts.forEach(function (id) { cnt[id] = (cnt[id] || 0) + 1; });
      var rec = GC.recommend(W.pax, W.start, W.end), rows = GC.models(true).map(function (m) {
        var free = GC.availableCount(m.id, W.start, W.end), n = cnt[m.id] || 0, isRec = rec.carts.indexOf(m.id) >= 0;
        return '<div class="wz-cartrow' + (n ? ' is-picked' : '') + (free ? '' : ' is-out') + '"><img src="' + e(m.photo.indexOf('img/') === 0 && m.thumb ? m.thumb : m.photo) + '" alt="' + e(m.name) + '" width="132" height="99"><div><h3>' + e(m.name) + (isRec ? ' <span class="pill pill-sun">Suggested</span>' : '') + '</h3><p>' + m.seats + ' passengers, $' + GC.rateFor(m.id, W.start) + ' a day</p><p>' + (free ? '<span class="pill pill-green">' + free + ' free for your dates</span>' : '<span class="pill pill-coral">Booked for your dates</span>') + '</p></div>' +
          '<div class="wz-qty" role="group" aria-label="' + e(m.name) + ' quantity"><button type="button" data-qty="-1" data-id="' + m.id + '"' + (n ? '' : ' disabled') + ' aria-label="Remove one ' + e(m.name) + '">' + ic('minus') + '</button><output>' + n + '</output><button type="button" data-qty="1" data-id="' + m.id + '"' + (n < free ? '' : ' disabled') + ' aria-label="Add one ' + e(m.name) + '">' + ic('plus') + '</button></div></div>';
      }).join(''), s = seats();
      var note = !W.carts.length ? '<p class="wz-seatnote is-warn" role="status">No carts are free for those dates online. Go back to change dates, or message us on WhatsApp.</p>' : s >= W.pax ? '<p class="wz-seatnote" role="status">' + s + ' seats for your ' + W.pax + (W.pax === 1 ? ' guest' : ' guests') + '. You are set.</p>' : '<p class="wz-seatnote is-warn" role="status">' + s + ' seats for ' + W.pax + ' guests. Add another cart or choose a larger one.</p>';
      return '<h2 tabindex="-1">Choose your cart</h2><p class="wz-intro">Showing what is free from ' + GC.dateRange(W.start, W.end) + ' for ' + W.pax + (W.pax === 1 ? ' guest' : ' guests') + '. ' + q.days + (q.days === 1 ? ' rental day.' : ' rental days.') + '</p><div class="wz-carts">' + rows + '</div>' + note +
        '<p class="hint" style="font-size:.88rem;color:var(--ink-2);margin-top:12px">Sample inventory for this demonstration. ' + e(GC.content().policies.pricing) + '</p>';
    },
    4: function () {
      var q = quote(), list = GC.content().extras.filter(function (x) { return x.active; });
      return '<h2 tabindex="-1">Customize your rental</h2><p class="wz-intro">Optional extras. Skip this step if you just want the cart.</p>' +
        '<p class="note note-flag">These extras are <b>proposed add-ons, not currently offered</b> by Green Carts. Names and prices are samples the owner can change or switch off in Green Carts HQ.</p><div class="wz-extras" style="margin-top:16px">' +
        (list.length ? list.map(function (x) { return '<label class="wz-extra"><input type="checkbox" data-extra="' + x.id + '"' + (W.extras.indexOf(x.id) >= 0 ? ' checked' : '') + '><span><b>' + e(x.name) + '</b>' + (x.proposed ? '<span class="gp-tag">proposed, not currently offered</span>' : '') + '</span><span class="price">' + GC.money(x.price) + '<small>' + (x.per === 'day' ? 'per day' : 'per rental') + ', sample price</small></span></label>'; }).join('') : '<p>No extras are switched on right now.</p>') + '</div>' +
        '<div class="wz-fields" style="margin-top:20px">' + field('Offer code, if you have one', inp('promoCode', 'text', 'autocomplete="off" style="text-transform:uppercase"'), '', W.promoCode ? (GC.findPromo(W.promoCode) ? 'Offer applied: ' + GC.money(q.discount) + ' off.' : 'That code is not active.') : '') + '</div>';
    },
    5: function () {
      return '<h2 tabindex="-1">Your details</h2><p class="wz-intro">So we know who to hand the keys to and how to reach you on the day.</p><div class="wz-fields">' +
        field('Full name', inp('customer.name', 'text', 'autocomplete="name" required')) + field('Email', inp('customer.email', 'email', 'autocomplete="email" required')) +
        field('Mobile phone', inp('customer.phone', 'tel', 'autocomplete="tel" required')) +
        (W.waSame ? '<div class="field">WhatsApp number<label class="wz-check" style="padding:11px 14px"><input type="checkbox" data-wasame checked>Same as my mobile</label></div>' : field('WhatsApp number', inp('customer.whatsapp', 'tel', 'autocomplete="tel"'), '', '<a href="#" data-wasame-on>Use my mobile number</a>')) +
        '<label class="field full">Special requests<textarea data-w="notes" placeholder="Anything we should know?">' + e(W.notes) + '</textarea></label>' +
        '<label class="wz-check full"><input type="checkbox" data-driver' + (W.driverOk ? ' checked' : '') + '><span>I confirm the driver is 18 or older and holds a valid driver’s license, and will bring it to pickup.</span></label></div>' +
        '<p class="hint" style="font-size:.86rem;color:var(--ink-2);margin-top:14px">Concept preview: use made-up details. They stay in this browser.</p>';
    },
    6: function () {
      var r = asRes(), q = quote(), st = GC.settings(), pol = GC.content().policies;
      var payLine = q.rule === 'full' ? 'One-day rentals are paid in full to confirm: <b>' + GC.money(q.dueNow) + ' today</b>.' : 'A refundable deposit of ' + GC.money(st.depositAmount) + ' per cart holds your booking: <b>' + GC.money(q.dueNow) + ' today</b>, ' + GC.money(q.dueLater) + ' at pickup.';
      return '<h2 tabindex="-1">Review and reserve</h2><p class="wz-intro">Check the details, then choose how you would like to reserve.</p><div class="wz-review">' +
        '<div class="panel"><h3 style="font-size:1.3rem">Your rental</h3><div class="wz-ticket-body" style="padding:0">' + sumRows(r) + '</div><p style="margin:14px 0 0"><button type="button" class="link" data-goto="1" style="background:none;border:0;padding:0">Change dates</button> &nbsp; <button type="button" class="link" data-goto="3" style="background:none;border:0;padding:0">Change cart</button> &nbsp; <button type="button" class="link" data-goto="5" style="background:none;border:0;padding:0">Change details</button></p></div>' +
        '<div class="panel"><h3 style="font-size:1.3rem">Itemised estimate</h3><table class="gp-est">' + P.estimateRows(q) + '</table><div class="wz-due" style="margin-top:12px">' + payLine + ' Accepted: ' + e(st.methods.join(', ')) + '.</div>' +
        '<p style="font-size:.9rem;color:var(--ink-2);margin:10px 0 0">' + e(pol.refund) + ' ' + (st.taxPct ? '' : 'No taxes or fees are added in this estimate.') + '</p></div>' +
        '<div class="wz-paths"><div class="wz-path"><h3>Request by WhatsApp</h3><p>We write the message for you with every detail filled in. Send it to ' + e(GC.content().business.whatsapp) + ' and Green Carts confirms and tells you how to pay.</p><button type="button" class="btn btn-wa" data-path="wa">' + ic('wa') + 'Preview WhatsApp request</button></div>' +
        '<div class="wz-path"><h3>Reserve online</h3><p>Pay ' + GC.money(q.dueNow) + ' now and get your digital rental pass straight away. This is a simulated checkout: no card is charged.</p><button type="button" class="btn btn-sun" data-path="pay">' + ic('card') + 'Continue to sample checkout</button></div></div></div>';
    }
  };
  function sumRows(r) {
    var rows = '<div class="wz-row">' + ic('cal') + '<div><b>' + GC.dateRange(r.start, r.end) + '</b><span>' + GC.fmtTime(r.pickupTime) + ' pickup, ' + GC.fmtTime(r.returnTime) + ' return</span></div></div><div class="wz-row">' + ic('users') + '<div><b>' + r.pax + (r.pax === 1 ? ' passenger' : ' passengers') + '</b></div></div>';
    if (W.method) rows += '<div class="wz-row">' + ic(A.arrivalIcon[W.method]) + '<div><b>' + GC.arrivalLabel(r.arrival) + '</b><span>' + e(P.arrivalLines(r).map(function (x) { return x[0] + ': ' + x[1]; }).join(' · ')) + '</span></div></div><div class="wz-row">' + ic('pin') + '<div><b>' + e(r.pickupLocation) + '</b></div></div>';
    if (W.step >= 3 && r.carts.length) rows += '<div class="wz-row">' + ic('cart') + '<div><b>' + e(r.carts.map(function (id) { return GC.model(id).name; }).join(' + ')) + '</b><span>' + seats() + ' seats</span></div></div>';
    if (W.step >= 5 && r.customer.name) rows += '<div class="wz-row">' + ic('key') + '<div><b>' + e(r.customer.name) + '</b><span>' + e([r.customer.phone, r.customer.email].filter(Boolean).join(' · ')) + '</span></div></div>';
    return rows;
  }
  function renderSum() {
    var r = asRes(), q = quote(), has = W.step >= 3 && r.carts.length;
    sumEl.innerHTML = '<div class="wz-ticket"><h2>Your rental' + (has ? '<span>' + GC.money(q.total) + '</span>' : '') + '</h2><div class="wz-ticket-body">' + sumRows(r) +
      (has ? '<table class="gp-est">' + P.estimateRows(q) + '</table><div class="wz-due">' + (q.rule === 'full' ? '<b>' + GC.money(q.dueNow) + '</b> to pay now. One-day rentals are paid in full.' : '<b>' + GC.money(q.dueNow) + '</b> deposit now, ' + GC.money(q.dueLater) + ' at pickup.') + '</div>' : '<p style="margin:0;color:var(--ink-2);font-size:.94rem">Your estimate appears here once you choose a cart.</p>') + '</div></div>';
    $('#wz-bar-txt').textContent = has ? 'Your rental: ' + GC.money(q.total) + ' estimate' : 'Your rental so far';
  }
  function render(focus) {
    stepEl.innerHTML = STEP[W.step]() + (err ? '<p class="wz-err" role="alert">' + e(err) + '</p>' : '');
    $$('.wz-road li[data-stop]').forEach(function (li) { var n = +li.dataset.stop, b = $('button', li); li.classList.toggle('is-done', n < W.step); li.classList.toggle('is-now', n === W.step); b.disabled = n > W.max; if (n === W.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    var cartEl = $('.wz-cart'), now = $('.wz-road li.is-now'); if (cartEl && now) cartEl.style.left = (now.offsetLeft + 4) + 'px';
    $('#wz-back').hidden = W.step === 1; $('#wz-next').hidden = W.step === 6; $('#wz-next').textContent = W.step === 5 ? 'Review my rental' : 'Continue';
    renderSum(); save();
    if (focus) { var h = $('h2', stepEl); if (h) h.focus({ preventScroll: true }); var top = $('.wz-sec').getBoundingClientRect().top + window.scrollY - 80; if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' }); }
  }
  function validate(n) {
    var t = GC.today();
    if (n === 1) {
      if (!W.start || W.start < t) return 'Choose an arrival date from today onward.';
      if (!W.end || W.end < W.start) return 'Your departure date needs to be on or after your arrival date.';
      if (!W.pickupTime || !W.returnTime) return 'Add a pickup time and a return time.';
      if (W.start === W.end && GC.mins(W.returnTime) <= GC.mins(W.pickupTime)) return 'On a one-day rental the return time needs to be after the pickup time.';
      if (W.start === t && GC.mins(W.pickupTime) < GC.mins(GC.nowTime())) return 'That pickup time has already passed in Bimini. It is ' + GC.fmtTime(GC.nowTime()) + ' there now.';
    }
    if (n === 2) {
      if (!W.method) return 'Choose how you are arriving.';
      if (W.method === 'cruise') {
        if (!W.a.allAboard) return 'Add your all-aboard time so we can plan your return.';
        var lim = GC.mins(W.a.allAboard) - GC.settings().cruiseBufferMin, want = W.a.preferredReturn ? GC.mins(W.a.preferredReturn) : GC.mins(W.returnTime);
        if (W.start === W.end) { W.returnTime = GC.hhmm(Math.min(want, lim)); if (W.a.arrivalTime && GC.mins(W.pickupTime) < GC.mins(W.a.arrivalTime) + 30) W.pickupTime = GC.hhmm(GC.mins(W.a.arrivalTime) + 45); if (GC.mins(W.returnTime) <= GC.mins(W.pickupTime)) return 'Those ship times leave no time with the cart. Check the arrival and all-aboard times.'; }
      }
    }
    if (n === 3) { ensureCarts(); if (!W.carts.length) return 'Choose at least one golf cart.'; if (seats() < W.pax) return 'You have ' + seats() + ' seats for ' + W.pax + ' guests. Add another cart or choose a larger one.'; }
    if (n === 5) {
      var c = W.customer; if (!c.name.trim()) return 'Add the name for the booking.';
      if (!/^\S+@\S+\.\S+$/.test(c.email.trim())) return 'Add an email address so we can send your confirmation.';
      if (c.phone.replace(/\D/g, '').length < 7) return 'Add a mobile number we can reach you on.';
      if (!W.driverOk) return 'Please confirm the driver is 18 or older with a valid license.';
    }
    return '';
  }
  function go(n) {
    if (n > W.step) { for (var i = W.step; i < n; i++) { err = validate(i); if (err) { W.step = i; render(true); return; } } }
    err = ''; W.step = n; W.max = Math.max(W.max, n); render(true);
  }

  /* ---- reserve paths ---- */
  var dlg;
  function openDlg(html) { dlg.innerHTML = '<div class="wz-dlg-in">' + html + '</div>'; if (!dlg.open) dlg.showModal(); }
  function finish(opt) {
    for (var i = 1; i <= 5; i++) { var v = validate(i); if (v) { dlg.close(); err = v; W.step = i; render(true); return null; } }
    try { var r = GC.createReservation(asRes(), opt); sessionStorage.removeItem(SKEY); try { sessionStorage.setItem('gcb-last-ref', r.ref); } catch (x) { /* ignore */ } return r; }
    catch (x) { dlg.close(); err = x.message || 'That did not go through. Check your dates and try again.'; W.step = x.code === 'unavailable' ? 3 : 6; W.carts = x.code === 'unavailable' ? null : W.carts; render(true); return null; }
  }
  function pathWa() {
    var msg = P.waMessage(asRes(), quote()), b = GC.content().business;
    openDlg('<h2>Your WhatsApp request</h2><p style="margin:0">This is the message, ready to send to <b>' + e(b.whatsapp) + '</b>.</p><pre class="wz-msg" id="wz-msg" tabindex="0">' + e(msg) + '</pre>' +
      '<div class="wz-dlg-btns"><button type="button" class="btn btn-sun" data-dlg="copy">' + ic('copy') + 'Copy message</button><button type="button" class="btn btn-wa" data-dlg="open">' + ic('wa') + 'Open WhatsApp</button></div>' +
      '<p class="note" id="wz-wa-note" style="margin:0" hidden>On the live site this button opens WhatsApp with the message filled in for ' + e(b.whatsapp) + '. It is switched off in this preview so no sample requests reach Green Carts. Use Copy message to see the result.</p>' +
      '<div class="wz-dlg-btns"><button type="button" class="btn btn-deep" data-dlg="request">Save as a request and see what happens next</button><button type="button" class="btn btn-ghost" data-dlg="close">Back to review</button></div>');
  }
  function pathPay() {
    var q = quote();
    openDlg('<h2>Sample checkout</h2><p class="note note-flag" style="margin:0"><b>Demonstration only.</b> No card details are collected and nothing is charged. The live site would hand this step to the payment provider Green Carts chooses.</p>' +
      '<div class="wz-card"><small>Sample card</small><b>•••• •••• •••• 0000</b><small>' + e(W.customer.name || 'Guest') + ' · no real details needed</small></div>' +
      '<table class="gp-est">' + P.estimateRows(q) + '<tr><td>' + (q.rule === 'full' ? 'To pay now, in full' : 'Deposit to pay now') + '</td><td>' + GC.money(q.dueNow) + '</td></tr>' + (q.dueLater ? '<tr><td>Due at pickup</td><td>' + GC.money(q.dueLater) + '</td></tr>' : '') + '</table>' +
      '<div class="wz-dlg-btns"><button type="button" class="btn btn-sun" data-dlg="pay">Pay ' + GC.money(q.dueNow) + ' (simulated)</button><button type="button" class="btn btn-ghost" data-dlg="close">Back to review</button></div>');
  }
  function onDlg(ev) {
    var b = ev.target.closest('[data-dlg]'); if (!b) return; var k = b.dataset.dlg, r;
    if (k === 'close') dlg.close();
    else if (k === 'copy') S.copy($('#wz-msg').textContent, 'Message copied');
    else if (k === 'open') { $('#wz-wa-note').hidden = false; $('#wz-wa-note').scrollIntoView({ block: 'nearest' }); }
    else if (k === 'request') { r = finish({ source: 'whatsapp', status: 'requested', pay: 'none' }); if (r) location.href = 'confirmation.html?ref=' + r.ref; }
    else if (k === 'pay') {
      openDlg('<h2>Confirming your cart</h2><div class="wz-spin">' + A.cart() + '</div><p style="margin:0;text-align:center" role="status">Simulating payment. Nothing is being charged.</p>');
      setTimeout(function () { r = finish({ source: 'online', status: 'confirmed', pay: 'due', method: 'Card (demo)' }); if (r) location.href = 'confirmation.html?ref=' + r.ref; }, 1300);
    }
  }

  function initWizard() {
    stepEl = $('#wz-step'); sumEl = $('#wz-sum'); dlg = $('#wz-dlg'); load();
    document.addEventListener('input', function (ev) {
      var t = ev.target; if (!t.dataset || !t.dataset.w) return; set(t.dataset.w, t.dataset.w === 'promoCode' ? t.value.toUpperCase() : t.value);
      if (t.dataset.w === 'start') { if (W.end < W.start) { W.end = W.start; var en = $('[data-w="end"]'); if (en) { en.value = W.end; en.min = W.start; } } W.carts = null; }
      if (t.dataset.w === 'end') W.carts = null;
      err = ''; var er = $('.wz-err', stepEl); if (er) er.remove(); renderSum(); save();
    });
    document.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.name === 'method') { W.method = t.value; err = ''; render(); var c = $('input[name=method]:checked'); if (c) c.focus(); }
      else if (t.dataset.extra) { var i = W.extras.indexOf(t.dataset.extra); if (t.checked && i < 0) W.extras.push(t.dataset.extra); if (!t.checked && i >= 0) W.extras.splice(i, 1); renderSum(); save(); }
      else if (t.hasAttribute('data-driver')) { W.driverOk = t.checked; save(); }
      else if (t.hasAttribute('data-wasame')) { W.waSame = t.checked; render(); }
      else if (t.dataset.w && (t.tagName === 'SELECT' || t.dataset.w === 'promoCode' || t.dataset.w === 'a.allAboard')) setTimeout(function () { var f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.w : ''; render(); var el = f && $('[data-w="' + f + '"]'); if (el) el.focus(); }, 0);
    });
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-pax],[data-qty],[data-goto],[data-path],[data-wasame-on]'); if (!t) return;
      if (t.dataset.pax) { W.pax = Math.max(1, Math.min(18, W.pax + (+t.dataset.pax))); W.carts = null; render(); var b = $('[data-pax="' + t.dataset.pax + '"]'); if (b) b.focus(); }
      else if (t.dataset.qty) { var id = t.dataset.id; if (+t.dataset.qty > 0) W.carts.push(id); else { var k = W.carts.lastIndexOf(id); if (k >= 0) W.carts.splice(k, 1); } err = ''; render(); var nb = $('[data-qty="' + t.dataset.qty + '"][data-id="' + id + '"]'); if (nb && !nb.disabled) nb.focus(); }
      else if (t.dataset.goto) { var n = +t.dataset.goto; if (n <= W.max || n < W.step) go(n); }
      else if (t.dataset.path) { for (var i = 1; i <= 5; i++) { var v = validate(i); if (v) { err = v; W.step = i; render(true); return; } } if (t.dataset.path === 'wa') pathWa(); else pathPay(); }
      else if (t.hasAttribute('data-wasame-on')) { ev.preventDefault(); W.waSame = true; render(); }
    });
    $('#wz-next').addEventListener('click', function () { go(W.step + 1); });
    $('#wz-back').addEventListener('click', function () { go(W.step - 1); });
    dlg.addEventListener('click', onDlg);
    var side = $('.wz-side'), bar = $('#wz-bar-btn');
    bar.addEventListener('click', function () { var o = !side.classList.contains('is-open'); side.classList.toggle('is-open', o); bar.setAttribute('aria-expanded', o); });
    window.addEventListener('resize', function () { var cartEl = $('.wz-cart'), now = $('.wz-road li.is-now'); if (cartEl && now) cartEl.style.left = (now.offsetLeft + 4) + 'px'; });
    GC.on(function () { if (W.step === 3 || W.step === 6) render(); else renderSum(); });
    render();
  }

  /* ================================================================== confirmation */
  function initConfirm() {
    var root = $('#cf-root'), ref = S.qs('ref') || (function () { try { return sessionStorage.getItem('gcb-last-ref') || ''; } catch (x) { return ''; } })();
    function draw() {
      var r = GC.res(ref);
      if (!r) { root.innerHTML = '<div class="panel" style="max-width:640px"><h1 style="font-size:2.2rem">We could not find that booking</h1><p>Check the reference, or start a new reservation. Sample bookings live in this browser only and are cleared when the demo data is reset.</p><div class="cf-actions"><a class="btn btn-sun" href="reserve.html">Reserve a cart</a><a class="btn" href="portal.html">Look up a booking</a></div></div>'; return; }
      var req = r.status === 'requested', bal = GC.balance(r), paid = GC.paidTotal(r.ref), b = GC.content().business;
      document.title = r.ref + ' confirmation | Green Carts Bimini';
      root.innerHTML = '<div class="cf-top"><div><span class="kicker">' + (req ? 'almost there' : 'you are booked') + '</span><h1>' + (req ? 'Request saved, ' : 'See you in Bimini, ') + e(r.customer.name.split(' ')[0]) + '</h1><p class="lede">' +
        (req ? 'Your request is with Green Carts. Once payment is arranged by WhatsApp your booking is confirmed and this pass turns green.' : 'Your cart is reserved. Keep this pass handy: it is all you need at pickup, along with your driver’s license.') + '</p></div>' +
        A.stamp('GREEN CARTS BIMINI', req ? 'REQUESTED' : 'CONFIRMED', GC.fmtDate(r.start, 'full').toUpperCase(), req ? A.C.coral : A.C.deep, -10) + '</div>' +
        '<div class="cf-grid"><div>' + P.pass(r) + '<div class="cf-actions"><button type="button" class="btn btn-sun" data-cf="ics">' + ic('cal') + 'Add to calendar</button><button type="button" class="btn" data-cf="dl">' + ic('dl') + 'Download confirmation</button><button type="button" class="btn" data-cf="print">' + ic('print') + 'Print</button></div>' +
        '<div class="cf-note" style="margin-top:22px"><b>Concept note.</b> This sample reservation was saved in this browser and is already showing in Green Carts HQ, the owner’s dashboard. Nothing was sent to Green Carts and nothing was charged. <a href="admin.html#reservations">Open Green Carts HQ</a></div></div>' +
        '<div style="display:grid;gap:20px"><div class="panel"><h2 style="font-size:1.5rem">Pickup instructions</h2><ol class="cf-steps">' + P.pickupSteps(r).map(function (s) { return '<li>' + e(s) + '</li>'; }).join('') + '</ol></div>' +
        '<div class="panel"><h2 style="font-size:1.5rem">Payment</h2><table class="gp-est">' + P.estimateRows(r.pricing) + '<tr><td>' + (paid ? 'Paid (simulated)' : 'Paid') + '</td><td>' + GC.money(paid) + '</td></tr><tr><td>Balance due at pickup</td><td>' + GC.money(bal) + '</td></tr></table>' +
        (req ? '<p class="note note-flag" style="margin:12px 0 0">Not paid yet. Green Carts replies on WhatsApp with payment instructions.</p>' : '') + '</div>' +
        '<div class="panel panel-sand"><h2 style="font-size:1.5rem">Next</h2><div class="cf-actions" style="margin-top:0"><a class="btn btn-deep" href="portal.html?ref=' + e(r.ref) + '">Manage my rental</a><a class="btn" href="explore.html?date=' + e(r.start) + '&ref=' + e(r.ref) + '#builder">Plan my island day</a><a class="btn btn-wa" href="https://wa.me/' + e(b.whatsappHref) + '">' + ic('wa') + 'WhatsApp us</a></div></div></div></div>';
    }
    root.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-cf]'), r = GC.res(ref); if (!t || !r) return;
      if (t.dataset.cf === 'ics') { S.download('green-carts-' + r.ref + '.ics', P.ics(r), 'text/calendar'); S.toast('Calendar file downloaded'); }
      if (t.dataset.cf === 'dl') { S.download('green-carts-' + r.ref + '-confirmation.html', P.confirmDoc(r), 'text/html'); S.toast('Confirmation downloaded'); }
      if (t.dataset.cf === 'print') window.print();
    });
    draw(); GC.on(draw);
  }

  document.addEventListener('DOMContentLoaded', function () { if ($('#wz-step')) initWizard(); if ($('#cf-root')) initConfirm(); });
})();
