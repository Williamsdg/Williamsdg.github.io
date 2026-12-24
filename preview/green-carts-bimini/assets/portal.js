/* Green Carts Bimini concept: customer rental portal. Reads and writes the shared demo store only. */
(function () {
  'use strict';
  var GC = window.GC, P = window.GCP, A = window.GCA, R = window.GCR, S = window.GCS, e = GC.esc;
  var SKEY = 'gcb-portal-ref', SAMPLE = 'GCB-2417';
  var app, ref = '', built = false, pending = false;
  var ui = { signErr: '', signRef: '', signWho: '', road: fresh(), ext: { date: '', err: '' }, agree: { name: '', ok: false, err: '' } };
  function fresh() { return { type: '', detail: '', photo: '', loc: null, locState: '', busy: false, sentId: '', err: '' }; }
  function ic(n) { return A.icon(n); }
  function res() { return GC.res(ref); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(v) { try { if (v) sessionStorage.setItem(SKEY, v); else sessionStorage.removeItem(SKEY); } catch (err) { /* private mode */ } }
  function stored() { try { return sessionStorage.getItem(SKEY) || ''; } catch (err) { return ''; } }

  /* ------------------------------------------------------------ sign in */
  function signIn() {
    var b = GC.content().business;
    return '<div class="pt-sign"><div class="panel pt-sign-card"><h2>Find your booking</h2><p class="pt-muted">Enter the reference from your confirmation, for example GCB-2417, and the last name or email on the booking.</p>' +
      '<form id="pt-sign-form" novalidate><label class="field' + (ui.signErr ? ' is-bad' : '') + '">Booking reference<input name="ref" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" placeholder="GCB-0000" value="' + e(ui.signRef) + '" required></label>' +
      '<label class="field" style="margin-top:12px">Last name or email<input name="who" autocomplete="family-name" value="' + e(ui.signWho) + '" required></label>' +
      '<p class="pt-err" role="alert"' + (ui.signErr ? '' : ' hidden') + '>' + e(ui.signErr) + '</p>' +
      '<div class="pt-sign-btns"><button class="btn btn-sun" type="submit">Open my rental</button></div></form>' +
      '<div class="pt-sample"><p><b>Looking around?</b> This is a concept preview, so there is a sample booking ready to open.</p><button type="button" class="btn btn-s" data-act="sample">Use the sample booking</button></div></div>' +
      '<div class="pt-sign-side"><div class="panel panel-sand"><h3>What you can do here</h3><ul class="ticks" style="margin:.6em 0 0"><li>' + ic('check') + 'See your cart, dates and pickup instructions</li><li>' + ic('check') + 'Show your digital rental pass at pickup</li><li>' + ic('check') + 'Check what is paid and what is due</li><li>' + ic('check') + 'Ask to keep the cart longer</li><li>' + ic('check') + 'Report a problem from the roadside</li></ul></div>' +
      '<div class="panel"><h3>No reference yet?</h3><p class="pt-muted">Reserve a cart first, or message us and we will find your booking.</p><div class="pt-row"><a class="btn btn-sun btn-s" href="reserve.html">Reserve a cart</a><a class="btn btn-wa btn-s" href="https://wa.me/' + e(b.whatsappHref) + '">' + ic('wa') + 'WhatsApp us</a></div></div></div></div>';
  }
  function trySign(refIn, who, direct) {
    var r = GC.res(refIn);
    ui.signRef = String(refIn || '').trim().toUpperCase(); ui.signWho = who || '';
    if (!ui.signRef) { ui.signErr = 'Enter your booking reference.'; return false; }
    if (!r) { ui.signErr = 'We could not find ' + ui.signRef + '. Check the reference on your confirmation, or message us on WhatsApp and we will look it up.'; return false; }
    if (!direct) {
      var w = String(who || '').trim().toLowerCase(), name = r.customer.name.toLowerCase(), mail = (r.customer.email || '').toLowerCase();
      if (!w) { ui.signErr = 'Enter the last name or email on the booking.'; return false; }
      if (!(w === mail || (w.length >= 2 && name.split(/\s+/).indexOf(w) >= 0) || name === w)) { ui.signErr = 'That name or email does not match booking ' + r.ref + '. Try the last name exactly as you gave it.'; return false; }
    }
    ref = r.ref; ui.signErr = ''; store(ref); ui.road = fresh(); ui.ext = { date: '', err: '' }; ui.agree = { name: '', ok: false, err: '' };
    return true;
  }

  /* ------------------------------------------------------------ sections */
  function statusPill(r) { var cls = { requested: 'pill-coral', confirmed: 'pill-sun', out: 'pill-turq', returned: 'pill-green', cancelled: '' }[r.status] || ''; return '<span class="pill ' + cls + '">' + P.statusLabel(r) + '</span>'; }
  function headline(r) {
    var t = GC.today(), d = GC.diffDays(t, r.start);
    if (r.status === 'cancelled') return 'This reservation was cancelled.';
    if (r.status === 'returned') return 'Returned ' + GC.fmtDate((r.inAt || r.end).slice(0, 10)) + '. Thanks for riding with us.';
    if (r.status === 'out') return 'Your cart is on the road. Due back ' + (r.end === t ? 'today' : GC.fmtDate(r.end)) + ' by ' + GC.fmtTime(P.returnBy(r)) + '.';
    if (r.status === 'requested') return 'We have your request. Your cart is held once payment is received.';
    if (d <= 0) return 'Pickup is today at ' + GC.fmtTime(r.pickupTime) + '.';
    return 'Pickup in ' + d + (d === 1 ? ' day' : ' days') + ': ' + GC.fmtDate(r.start) + ' at ' + GC.fmtTime(r.pickupTime) + '.';
  }
  function cartCards(r) {
    return r.carts.map(function (c) {
      var m = GC.model(c.modelId) || GC.model(c.modelId, GC.state.content) || { name: c.modelId, seats: '', thumb: '', photo: '' }, u = c.unitId ? GC.unit(c.unitId) : null;
      return '<div class="pt-cart"><img src="' + e(m.photo.indexOf('img/') === 0 && m.thumb ? m.thumb : m.photo) + '" alt="' + e(m.name) + ' golf cart" width="520" height="455" loading="lazy"><div><b>' + e(m.name) + '</b><span>' + (m.seats ? m.seats + ' passengers' : '') + (u && u.color ? ', ' + e(u.color.toLowerCase()) : '') + '</span>' +
        (c.unitId ? '<span class="pill pill-green">' + ic('cart') + 'Cart ' + e(c.unitId) + '</span>' : '<span class="pill">Your cart is being assigned</span>') + '</div></div>';
    }).join('');
  }
  function extrasList(r) {
    var ex = GC.content().extras; return (r.extras || []).map(function (id) { var x = ex.filter(function (q) { return q.id === id; })[0]; return x ? e(x.name) + (x.proposed ? ' <span class="gp-tag">proposed extra</span>' : '') : ''; }).filter(Boolean).join('<br>');
  }
  function extBlock(r) {
    if (r.status === 'returned' || r.status === 'cancelled') return '';
    var x = r.extension, h = '<div class="panel pt-ext"><h3>Need the cart longer?</h3>';
    if (x && x.status === 'pending') h += '<p class="pt-ext-state"><span class="pill pill-sun">Pending approval</span> You asked to keep the cart until <b>' + GC.fmtDate(x.requestedEnd) + '</b>.</p><p class="pt-muted">' + (x.available ? 'The cart looks free for those days. Green Carts will confirm.' : 'The cart may already be promised to another guest. Green Carts will check and offer another if needed.') + ' Nothing changes until it is approved.</p>';
    else if (x && x.status === 'approved') h += '<p class="pt-ext-state"><span class="pill pill-green">Approved</span> Your new return date is <b>' + GC.fmtDate(r.end) + '</b>. Your estimate has been updated.</p>';
    else if (x && x.status === 'declined') h += '<p class="pt-ext-state"><span class="pill pill-coral">Not available</span> We could not extend to ' + GC.fmtDate(x.requestedEnd) + '. Your return date is still <b>' + GC.fmtDate(r.end) + '</b>. Message us and we will try another cart.</p>';
    if (!x || x.status !== 'pending') {
      var min = GC.addDays(r.end, 1), est = '';
      if (ui.ext.date && ui.ext.date >= min) { var q = GC.quote({ carts: r.carts.map(function (c) { return c.modelId; }), start: r.start, end: ui.ext.date, pickupTime: r.pickupTime, returnTime: r.returnTime, extras: r.extras, promoCode: r.promoCode }), more = Math.max(0, q.total - r.pricing.total); est = '<p class="pt-muted" style="margin:10px 0 0">Estimate: about ' + GC.money(more) + ' more, for ' + q.days + (q.days === 1 ? ' day' : ' days') + ' in total.</p>'; }
      h += '<p class="pt-muted">Your cart is due back ' + GC.fmtDate(r.end) + '. Pick a new return date and we will check it is free.</p><form id="pt-ext-form" class="pt-ext-form" novalidate><label class="field">New return date<input type="date" name="ext" min="' + min + '" value="' + e(ui.ext.date) + '"></label><button class="btn btn-sun" type="submit">Request extension</button></form>' + est +
        '<p class="pt-err" role="alert"' + (ui.ext.err ? '' : ' hidden') + '>' + e(ui.ext.err) + '</p>';
    }
    return h + '</div>';
  }
  function secRental(r) {
    var rows = [['Dates', GC.dateRange(r.start, r.end)], ['Pickup', GC.fmtTime(r.pickupTime)], ['Return by', GC.fmtTime(P.returnBy(r))], ['Guests', String(r.pax)], ['Arriving by', GC.arrivalLabel(r.arrival)]]
      .concat(P.arrivalLines(r)).concat([['Pickup location', r.pickupLocation]]).map(function (x) { return '<div><dt>' + e(x[0]) + '</dt><dd>' + e(x[1]) + '</dd></div>'; }).join('');
    var ex = extrasList(r); if (ex) rows += '<div><dt>Extras</dt><dd>' + ex + '</dd></div>';
    if (r.notes) rows += '<div><dt>Your requests</dt><dd>' + e(r.notes) + '</dd></div>';
    return '<div class="panel pt-hero"><div class="pt-hero-top">' + statusPill(r) + '<span class="pt-ref">' + e(r.ref) + '</span></div><h2>Hello, ' + e(r.customer.name) + '</h2><p class="pt-when">' + e(headline(r)) + '</p><div class="pt-carts">' + cartCards(r) + '</div></div>' +
      '<div class="pt-grid"><div class="panel"><h3>Reservation details</h3><dl class="pt-dl">' + rows + '</dl></div>' +
      '<div class="panel panel-sand"><h3>Pickup and return</h3><ol class="pt-steps">' + P.pickupSteps(r).map(function (s) { return '<li>' + e(s) + '</li>'; }).join('') + '</ol></div></div>' + extBlock(r);
  }
  function secPass(r) {
    return '<h2 class="pt-h">Your rental pass</h2><div class="pt-pass-wrap">' + P.pass(r) + '<div class="pt-pass-side"><p class="pt-muted">Show this pass and your driver’s license at pickup. The QR code opens this page.</p>' +
      '<button type="button" class="btn btn-sun" data-act="ics">' + ic('cal') + 'Add to calendar</button><button type="button" class="btn" data-act="doc">' + ic('dl') + 'Download confirmation</button><button type="button" class="btn btn-ghost" data-act="link">' + ic('copy') + 'Copy link to this page</button></div></div>';
  }
  function secPay(r) {
    var st = GC.payStatus(r), bal = GC.balance(r), paid = GC.paidTotal(r.ref), pol = GC.content().policies, pays = GC.state.payments.filter(function (p) { return p.ref === r.ref; });
    var cls = { paid: 'pill-green', deposit: 'pill-sun', unpaid: 'pill-coral', refunded: '' }[st];
    var note = r.status === 'cancelled' ? 'This reservation was cancelled.' : bal > 0 ? (st === 'unpaid' ? 'Payment is needed to confirm your cart. We send instructions by WhatsApp or email.' : 'The balance is settled at pickup.') + ' Accepted: ' + GC.settings().methods.join(', ') + '.' : 'Nothing more to pay. Thank you.';
    var kinds = { deposit: 'Deposit', balance: 'Balance', full: 'Paid in full', refund: 'Refund' };
    return '<h2 class="pt-h">Payment</h2><div class="pt-grid"><div class="panel"><div class="pt-pay-top"><div><span class="pill ' + cls + '">' + P.payLabel(r) + '</span><p class="pt-bal"><small>Remaining balance</small>' + GC.money(bal) + '</p></div><p class="pt-muted">' + e(note) + '</p></div>' +
      '<table class="gp-est"><tbody>' + P.estimateRows(r.pricing) + '<tr><td>Paid so far</td><td>' + GC.money(paid) + '</td></tr><tr><td>Balance</td><td>' + GC.money(bal) + '</td></tr></tbody></table><p class="pt-fine">An estimate from the website. ' + e(pol.pricing) + '</p></div>' +
      '<div><div class="panel"><h3>Payment history</h3>' + (pays.length ? '<ul class="pt-hist">' + pays.map(function (p) { return '<li><div><b>' + (kinds[p.kind] || 'Payment') + '</b><span>' + GC.fmtStamp(p.at) + ', ' + e(p.method) + '</span><span class="pt-rcpt">Receipt ' + e(p.id) + '</span></div><b class="' + (p.amount < 0 ? 'pt-neg' : '') + '">' + GC.money(p.amount) + '</b></li>'; }).join('') + '</ul>' : '<p class="pt-muted">No payments recorded yet.</p>') + '</div>' +
      '<div class="panel panel-sand" style="margin-top:18px"><h3>How payment works</h3><ul class="ticks" style="margin:.6em 0 0"><li>' + ic('check') + e(pol.deposit) + '</li><li>' + ic('check') + e(pol.payment) + '</li><li>' + ic('check') + e(pol.refund) + '</li></ul></div></div></div>';
  }
  function secAgree(r) {
    var pol = GC.content().policies, a = r.agreement, terms = [['Who can drive', pol.requirements + ' ' + pol.road], ['Pickup and return', pol.pickup], ['Deposit', pol.deposit], ['Payment', pol.payment], ['Refunds', pol.refund], ['Pricing', pol.pricing]];
    var h = '<h2 class="pt-h">Rental agreement</h2><div class="panel pt-agree"><p class="note note-flag"><b>Sample agreement.</b> Built from the policies published on the website. Final wording to come from Green Carts.</p><dl class="pt-terms">' + terms.map(function (t) { return '<div><dt>' + e(t[0]) + '</dt><dd>' + e(t[1]) + '</dd></div>'; }).join('') + '</dl>';
    if (a) h += '<div class="pt-signed"><span class="hand">' + e(a.name) + '</span><p>Signed ' + GC.fmtStamp(a.at) + ' Bimini time, for booking ' + e(r.ref) + '.</p></div>';
    else if (r.status === 'cancelled') h += '<p class="pt-muted">This reservation was cancelled, so there is nothing to sign.</p>';
    else h += '<form id="pt-agree-form" novalidate><label class="pt-check"><input type="checkbox" name="ok"' + (ui.agree.ok ? ' checked' : '') + '><span>I have read these terms and the driver is 18 or older with a valid driver’s license.</span></label>' +
      '<div class="pt-agree-row"><label class="field">Type your full name to sign<input name="sig" autocomplete="name" value="' + e(ui.agree.name) + '"></label><button class="btn btn-sun" type="submit">Sign agreement</button></div><p class="pt-err" role="alert"' + (ui.agree.err ? '' : ' hidden') + '>' + e(ui.agree.err) + '</p></form>';
    return h + '</div>';
  }
  function secTrip(r) {
    var it = r.itineraryId ? GC.itinerary(r.itineraryId) : null, h = '<h2 class="pt-h">Your island itinerary</h2>';
    if (!it) return h + '<div class="panel panel-sand pt-notrip"><div><h3>No itinerary saved yet</h3><p class="pt-muted">Pick beaches, bites and photo stops on the island map and we will work out the drive times. Save it and it shows up here.</p></div><a class="btn btn-ocean" href="explore.html#builder">' + ic('route') + 'Build my island day</a></div>';
    var stops = it.stops.map(function (id) { return GC.poi(id); }).filter(function (p) { return p && p.cart; }), plan = R.plan(stops, GC.settings().cartSpeedMph), a = r.arrival || {};
    var li = stops.map(function (p, i) {
      var leg = i > 0 ? plan.legs[i - 1] : null, first = i === 0, last = i === stops.length - 1;
      return (leg && leg.min ? '<li class="pt-leg">' + ic('cart') + 'about ' + leg.min + ' min drive</li>' : '') + '<li class="pt-stop"><span class="pt-n">' + (first ? ic('key') : last ? ic('flag') : i) + '</span><div><b>' + e(p.name) + '</b><span>' + (first ? 'Pick up your cart' : last ? 'Return your cart' : e(p.sub) + (p.stay ? ', about ' + R.dur(p.stay) + ' here' : '')) + '</span></div></li>';
    }).join('');
    var warn = a.method === 'cruise' && a.allAboard ? '<p class="note" style="margin-top:14px"><b>Back to the ship:</b> have the cart back by ' + GC.fmtTime(P.returnBy(r)) + ', ' + GC.settings().cruiseBufferMin + ' minutes before all-aboard at ' + GC.fmtTime(a.allAboard) + '.</p>' : '';
    return h + '<div class="pt-grid"><div class="panel"><p class="hand pt-tripname">' + e(it.name) + '</p><ol class="pt-route">' + li + '</ol></div><div><div class="panel panel-ocean"><h3>The day at a glance</h3><dl class="pt-glance"><div><dt>Stops</dt><dd>' + Math.max(0, stops.length - 2) + '</dd></div><div><dt>Driving</dt><dd>' + R.dur(plan.driveMin) + '</dd></div><div><dt>Distance</dt><dd>' + plan.miles + ' mi</dd></div><div><dt>Whole day</dt><dd>' + R.dur(plan.totalMin) + '</dd></div></dl><p style="font-size:.86rem;opacity:.85">Travel times are estimates.</p><a class="btn btn-sun" href="explore.html?it=' + encodeURIComponent(it.id) + '#builder">' + ic('route') + 'Open on the island map</a></div>' + warn + '</div></div>';
  }
  var TYPE_ICON = { 'Flat tire': 'target', 'Cart will not start': 'key', 'Mechanical issue': 'wrench', 'Lost key': 'key', 'Accident': 'alert', 'Other issue': 'msg' };
  var ISSUE_STATUS = { 'new': ['pill-sun', 'Received at Green Carts HQ'], acknowledged: ['pill-turq', 'Acknowledged, help is being arranged'], resolved: ['pill-green', 'Resolved'] };
  function roadside(r) {
    var rd = ui.road, mine = GC.state.issues.filter(function (i) { return i.ref === r.ref; }), sent = rd.sentId ? mine.filter(function (i) { return i.id === rd.sentId; })[0] : null;
    var h = '<div class="panel pt-road" id="pt-road"><h3>Roadside assistance</h3>' +
      '<div class="pt-emerg" role="note">' + ic('alert') + '<p><b>This preview does not contact anyone.</b> In a real emergency in The Bahamas, call <a href="tel:919">919</a> or <a href="tel:911">911</a>.</p></div>';
    if (sent) {
      var s = ISSUE_STATUS[sent.status] || ISSUE_STATUS['new'];
      h += '<div class="pt-sent" tabindex="-1"><p class="pt-sent-id">' + ic('check') + 'Report ' + e(sent.id) + ' sent</p><p>It appeared in Green Carts HQ and the crew app the moment you sent it. In the live system the team would call or WhatsApp you' + (r.customer.phone ? ' on ' + e(r.customer.phone) : '') + '.</p><p class="pt-live" role="status" aria-live="polite">Status: <span class="pill ' + s[0] + '">' + s[1] + '</span></p><button type="button" class="btn btn-s" data-act="road-again">Report something else</button></div>';
    } else {
      if (rd.type === 'Accident') h += '<div class="pt-emerg pt-emerg-big" role="alert">' + ic('alert') + '<p><b>If anyone is hurt or in danger, call 919 or 911 now.</b> Move to a safe place off the road before you do anything else. This form is a sample and reaches no one.</p></div>';
      h += '<p class="pt-muted">What has happened?</p><div class="pt-types" role="group" aria-label="Type of problem">' + GC.ISSUE_TYPES.map(function (t) { return '<button type="button" class="pt-type" data-type="' + e(t) + '" aria-pressed="' + (rd.type === t) + '">' + ic(TYPE_ICON[t] || 'info') + '<span>' + e(t) + '</span></button>'; }).join('') + '</div>';
      if (rd.type) {
        h += '<form id="pt-road-form" novalidate><label class="field">Tell us a little more<textarea name="detail" placeholder="Where are you, and what is the cart doing?">' + e(rd.detail) + '</textarea></label>' +
          '<div class="pt-road-add"><div class="pt-photo">' + (rd.photo ? '<img src="' + rd.photo + '" alt="Photo attached to your report"><button type="button" class="btn btn-s" data-act="photo-x">Remove photo</button>' : '<label class="btn btn-s pt-file">' + ic('cam') + 'Add a photo<input type="file" name="photo" accept="image/*" class="sr"></label>') + '</div>' +
          '<div class="pt-loc">' + (rd.loc ? '<p class="pt-loc-ok">' + ic('pin') + 'Location attached: ' + rd.loc.lat.toFixed(5) + ', ' + rd.loc.lon.toFixed(5) + '</p><button type="button" class="btn btn-s" data-act="loc-x">Remove location</button>' : '<button type="button" class="btn btn-s" data-act="loc"' + (rd.locState === 'asking' ? ' disabled' : '') + '>' + ic('target') + (rd.locState === 'asking' ? 'Finding you…' : 'Share my location') + '</button>' + (rd.locState === 'denied' ? '<p class="pt-muted" role="status">Location was not shared. Describe where you are instead, for example the nearest beach or bar.</p>' : '')) + '</div></div>' +
          '<p class="pt-err" role="alert"' + (rd.err ? '' : ' hidden') + '>' + e(rd.err) + '</p><button class="btn btn-coral pt-send" type="submit">Send report</button><p class="pt-fine">Sample report: saved in this browser and shown in Green Carts HQ. Photo and location are optional.</p></form>';
      }
    }
    var older = mine.filter(function (i) { return !sent || i.id !== sent.id; });
    if (older.length) h += '<div class="pt-reports"><h4>Your earlier reports</h4><ul>' + older.map(function (i) { var s2 = ISSUE_STATUS[i.status] || ISSUE_STATUS['new']; return '<li><div><b>' + e(i.type) + '</b><span>' + e(i.id) + ', ' + GC.fmtStamp(i.at) + '</span></div><span class="pill ' + s2[0] + '">' + s2[1] + '</span></li>'; }).join('') + '</ul></div>';
    return h + '</div>';
  }
  function secHelp(r) {
    var b = GC.content().business, pol = GC.content().policies;
    return '<h2 class="pt-h">Help</h2><div class="pt-grid pt-grid-help">' + roadside(r) + '<div><div class="panel"><h3>Contact Green Carts</h3><p class="pt-muted">Quote booking ' + e(r.ref) + ' and we will have your details ready.</p><div class="pt-contact"><a class="btn btn-wa" href="https://wa.me/' + e(b.whatsappHref) + '">' + ic('wa') + 'WhatsApp ' + e(b.whatsapp) + '</a><a class="btn" href="tel:' + e(b.phoneHref) + '">' + ic('phone') + e(b.phone) + '</a><a class="btn btn-ghost" href="mailto:' + e(b.email) + '?subject=' + encodeURIComponent('Booking ' + r.ref) + '">' + ic('mail') + e(b.email) + '</a></div></div>' +
      '<div class="panel panel-sand" style="margin-top:18px"><h3>Need to cancel or change?</h3><p>Changes and cancellations are handled by the team, not online. Message us on WhatsApp or call with your booking reference.</p><p class="pt-muted" style="margin:0">' + e(pol.refund) + ' ' + e(pol.deposit) + '</p></div></div></div>';
  }
  var SECS = [['rental', 'Rental', secRental], ['pass', 'Pass', secPass], ['pay', 'Payment', secPay], ['agree', '', secAgree], ['trip', 'Itinerary', secTrip], ['help', 'Help', secHelp]];

  /* ------------------------------------------------------------ paint */
  function build() {
    app.innerHTML = '<nav class="pt-nav" aria-label="Your rental"><div class="pt-nav-in">' + SECS.filter(function (s) { return s[1]; }).map(function (s) { return '<a href="#pt-' + s[0] + '">' + s[1] + '</a>'; }).join('') + '</div></nav>' +
      '<p class="pt-switch"><span>Booking <b data-pt-ref></b></span><button type="button" class="link pt-linkbtn" data-act="out">Not you? Look up another booking</button></p>' +
      SECS.map(function (s) { return '<section class="pt-block" id="pt-' + s[0] + '" data-sec="' + s[0] + '"></section>'; }).join('');
    built = true; document.body.classList.add('pt-in'); measure();
  }
  function measure() { var h = $('.hdr'); if (h) document.documentElement.style.setProperty('--pt-top', Math.round(h.getBoundingClientRect().height) + 'px'); }
  // force: repaint even where the visitor is typing (used after their own actions)
  function paint(force) {
    var r = res();
    if (!r) { built = false; document.body.classList.remove('pt-in'); if (ref) { ui.signErr = 'Booking ' + ref + ' is no longer in the demo data. It may have been reset.'; ref = ''; store(''); } app.innerHTML = signIn(); return; }
    if (!built) build();
    $('[data-pt-ref]', app).textContent = r.ref;
    var act = document.activeElement; pending = false;
    SECS.forEach(function (s) {
      var el = $('[data-sec="' + s[0] + '"]', app), html = s[2](r);
      if (el.__h === html) return;
      if (!force && act && el.contains(act) && /^(INPUT|TEXTAREA|SELECT)$/.test(act.tagName)) { pending = true; return; }
      el.innerHTML = html; el.__h = html;
    });
  }
  function refocus(sel) { var el = $(sel, app); if (el) el.focus({ preventScroll: true }); }

  /* ------------------------------------------------------------ actions */
  function onClick(ev) {
    var t = ev.target.closest('[data-act],[data-type]'); if (!t || !app.contains(t)) return;
    var r = res(), rd = ui.road, act = t.dataset.act;
    if (t.dataset.type) { rd.type = t.dataset.type; rd.err = ''; paint(true); refocus('[data-type="' + t.dataset.type.replace(/"/g, '') + '"]'); return; }
    if (act === 'sample') { if (trySign(SAMPLE, '', true)) { paint(true); window.scrollTo(0, 0); } else paint(true); return; }
    if (act === 'out') { ref = ''; store(''); built = false; ui.signErr = ''; ui.signRef = ''; ui.signWho = ''; document.body.classList.remove('pt-in'); app.innerHTML = signIn(); try { history.replaceState(null, '', location.pathname); } catch (err) { /* file url */ } window.scrollTo(0, 0); return; }
    if (!r) return;
    if (act === 'ics') { S.download(r.ref + '-green-carts-bimini.ics', P.ics(r), 'text/calendar'); S.toast('Calendar file downloaded'); }
    else if (act === 'doc') { S.download(r.ref + '-confirmation.html', P.confirmDoc(r), 'text/html'); S.toast('Confirmation downloaded'); }
    else if (act === 'link') S.copy(P.portalUrl(r.ref), 'Link copied');
    else if (act === 'photo-x') { rd.photo = ''; paint(true); }
    else if (act === 'loc-x') { rd.loc = null; rd.locState = ''; paint(true); refocus('[data-act="loc"]'); }
    else if (act === 'road-again') { ui.road = fresh(); paint(true); refocus('.pt-type'); }
    else if (act === 'loc') {
      if (!navigator.geolocation) { rd.locState = 'denied'; paint(true); return; }
      rd.locState = 'asking'; paint(true);
      navigator.geolocation.getCurrentPosition(function (pos) { rd.loc = { lat: pos.coords.latitude, lon: pos.coords.longitude }; rd.locState = 'ok'; paint(true); }, function () { rd.locState = 'denied'; paint(true); refocus('[data-act="loc"]'); }, { timeout: 8000, maximumAge: 60000 });
    }
  }
  function onInput(ev) {
    var t = ev.target, n = t.name;
    if (n === 'detail') ui.road.detail = t.value; else if (n === 'sig') ui.agree.name = t.value; else if (n === 'ok') ui.agree.ok = t.checked;
    else if (n === 'ref') ui.signRef = t.value; else if (n === 'who') ui.signWho = t.value;
  }
  function onChange(ev) {
    var t = ev.target;
    if (t.name === 'ext') { ui.ext.date = t.value; ui.ext.err = ''; paint(true); refocus('[name="ext"]'); }
    if (t.name === 'photo' && t.files && t.files[0]) GC.readPhoto(t.files[0], 720, function (url) { if (url) { ui.road.photo = url; ui.road.err = ''; } else ui.road.err = 'That file could not be read as a photo. Try another, or send the report without one.'; paint(true); });
  }
  function onSubmit(ev) {
    var f = ev.target, r = res(); ev.preventDefault();
    if (f.id === 'pt-sign-form') { trySign(f.elements.ref.value, f.elements.who.value, false); paint(true); if (ref) window.scrollTo(0, 0); else refocus('[name="ref"]'); return; }
    if (!r) return;
    if (f.id === 'pt-ext-form') {
      ui.ext.date = f.elements.ext.value;
      if (!ui.ext.date) { ui.ext.err = 'Choose the date you would like to return the cart.'; paint(true); refocus('[name="ext"]'); return; }
      try { GC.requestExtension(r.ref, ui.ext.date); ui.ext = { date: '', err: '' }; S.toast('Extension requested'); } catch (err) { ui.ext.err = err.message; }
      paint(true);
    } else if (f.id === 'pt-agree-form') {
      var name = f.elements.sig.value.trim(); ui.agree.name = name; ui.agree.ok = f.elements.ok.checked;
      if (!ui.agree.ok) ui.agree.err = 'Tick the box to accept the terms.'; else if (name.length < 3) ui.agree.err = 'Type your full name to sign.'; else ui.agree.err = '';
      if (ui.agree.err) { paint(true); refocus(ui.agree.ok ? '[name="sig"]' : '[name="ok"]'); return; }
      r.agreement = { name: name, at: GC.stamp() }; GC.log('Rental agreement signed by ' + name + ' for ' + r.ref, 'agreement', r.ref); S.toast('Agreement signed'); paint(true);
    } else if (f.id === 'pt-road-form') {
      var rd = ui.road; rd.detail = f.elements.detail.value.trim();
      if (!rd.type) { rd.err = 'Choose what has happened.'; paint(true); return; }
      var it = GC.reportIssue({ ref: r.ref, type: rd.type, detail: rd.detail, photo: rd.photo, location: rd.loc });
      ui.road = fresh(); ui.road.sentId = it.id; paint(true); refocus('.pt-sent'); S.toast('Report ' + it.id + ' sent');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    app = document.getElementById('portal-app'); if (!app) return;
    var q = S.qs('ref');
    if (q) { if (!trySign(q, '', true)) ref = ''; }
    else if (stored() && GC.res(stored())) ref = GC.res(stored()).ref;
    app.addEventListener('click', onClick); app.addEventListener('input', onInput); app.addEventListener('change', onChange); app.addEventListener('submit', onSubmit);
    app.addEventListener('focusout', function () { if (pending) setTimeout(function () { if (pending) paint(false); }, 0); });
    window.addEventListener('resize', measure); window.addEventListener('scroll', measure, { passive: true });
    paint(true);
    GC.on(function () { if (ref || built) paint(false); });
  });
})();
