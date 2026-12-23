/* Booking and payment preview: enquiry > proposal > approval > sample availability > simulated payment > confirmation.
   A demonstration only. No card details, no real payment, no network requests. State lives in AYPStore (this browser). */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var A = window.AYP, Art = window.AYPArt, Store = window.AYPStore, app = $('#bk-app'), track = $('#bk-track');
  if (!app || !A || !Store) return;
  var esc = Store.esc, money = Store.money, q = new URLSearchParams(location.search), id = q.get('id'), wantPrint = q.get('print') === '1';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mapHost = $('#bk-map'), emblem = ($('#bk-emblem') || {}).innerHTML || '', chart = null;
  var ui = { step: 'proposal', date: '', pay: 'deposit', month: '' };
  var YOUR = '<span class="your">YOUR</span>';

  /* ---------- helpers ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(min) { return pad(Math.floor(min / 60) % 24) + ':' + pad(min % 60); }
  function hubFor(e) {
    var pk = e.pickup || {}, txt = [pk.hotel, pk.address, pk.place, pk.location].join(' ').toLowerCase(), p = A.byId(A.PICKUPS, pk.type);
    if (pk.type === 'cruise') return 'port';
    if (/paradise|atlantis/.test(txt)) return 'paradise'; if (/downtown|bay street/.test(txt)) return 'townhotels'; if (/cable|baha mar/.test(txt)) return 'cablehotels'; if (/west|lyford|clifton|love beach/.test(txt)) return 'west'; if (/airport/.test(txt)) return 'airport';
    return p ? p.hub : 'port';
  }
  function sched(e) { var it = e.itinerary || { ids: [] }; return A.schedule(it.ids, { pace: e.pace, hub: hubFor(e), start: it.start, dwell: it.dwell }); }
  function pickupLabel(e) {
    var p = e.pickup || {};
    if (p.type === 'cruise') return 'Nassau Cruise Port' + (p.ship ? ', ' + p.ship : '');
    return p.hotel || p.address || p.place || p.location || (A.byId(A.PICKUPS, p.type) || {}).label || 'To be agreed with Anthea';
  }
  function party(e) { var p = e.party || {}, a = p.adults || 0, k = p.kids || 0; return a + (a === 1 ? ' adult' : ' adults') + (k ? ', ' + k + (k === 1 ? ' child' : ' children') : ''); }
  function pax(e) { var p = e.party || {}; return (p.adults || 0) + (p.kids || 0); }
  function guestName(e) { return (e.guest && e.guest.name) || 'Guest'; }
  function firstName(e) { return guestName(e).replace(/^Demo Guest:\s*/, ''); }
  function monthOf(iso) { return iso.slice(0, 7); }
  function setTrack(done, now) {
    $$('li', track).forEach(function (li) { var n = +li.getAttribute('data-n'); li.classList.toggle('done', n <= done); li.classList.toggle('now', n === now); if (n === now) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); $('.t', li).setAttribute('data-of', 'Step ' + n + ' of 8'); });
  }
  if (!$('.bk-track-toggle')) { var tg = document.createElement('button'); tg.type = 'button'; tg.className = 'bk-track-toggle'; tg.textContent = 'Show all eight steps'; tg.setAttribute('aria-expanded', 'false'); track.insertAdjacentElement('afterend', tg); tg.addEventListener('click', function () { var o = track.classList.toggle('open'); tg.textContent = o ? 'Show current step only' : 'Show all eight steps'; tg.setAttribute('aria-expanded', o); }); }
  function show(html) { if (mapHost.parentNode !== mapHost._home && mapHost._home) { mapHost.hidden = true; mapHost._home.appendChild(mapHost); } app.innerHTML = html; }
  mapHost._home = mapHost.parentNode;
  function mountMap(e) {
    var slot = $('#bk-map-slot'); if (!slot || !window.AYPChart || !Art) return;
    slot.appendChild(mapHost); mapHost.hidden = false;
    if (!chart) chart = new window.AYPChart(mapHost, { dimOthers: true });
    chart.set(e.itinerary.ids, hubFor(e)); chart.fit();
  }
  function top() { var y = track.getBoundingClientRect().top + window.scrollY - 110; window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' }); }
  function summary(e, extra) {
    var s = sched(e), qd = e.quote, dep = ui.pay === 'full' ? qd.amount : qd.deposit;
    return '<aside class="bk-sum"><div class="who">' + esc(firstName(e)) + '</div><h3>' + esc(e.itinerary.name) + '</h3><dl>' +
      '<div><dt>Date</dt><dd>' + (ui.date ? Store.fmtDate(ui.date) : 'Choose a date') + '</dd></div>' +
      '<div><dt>Time</dt><dd>' + A.fmtClock(s.start) + ' to about ' + A.fmtClock(s.end) + '</dd></div>' +
      '<div><dt>Party</dt><dd>' + party(e) + '</dd></div><div><dt>Pickup</dt><dd>' + esc(pickupLabel(e)) + '</dd></div>' +
      '<div class="tot"><dt>Sample price</dt><dd>' + money(qd.amount) + '</dd></div>' +
      (extra ? '<div><dt>Paying today</dt><dd>' + money(dep) + '</dd></div><div><dt>Remaining balance</dt><dd>' + money(qd.amount - dep) + '</dd></div>' : '') +
      '</dl><p>Sample figures for demonstration. Times are Nassau time.</p></aside>';
  }

  /* ---------- views ---------- */
  function viewList(msg) {
    setTrack(0, 1);
    var s = Store.get(), withQuote = s.enquiries.filter(function (e) { return e.quote && e.itinerary; }), waiting = s.enquiries.filter(function (e) { return !e.quote && e.itinerary && e.status !== 'archived'; });
    var sample = withQuote.filter(function (e) { return !e.bookingId; })[0] || withQuote[0] || waiting[0];
    var row = function (e) { return '<a href="booking.html?id=' + encodeURIComponent(e.id) + '"><b>' + esc(e.itinerary.name) + '</b><span>' + esc(guestName(e)) + ' \u00b7 ' + esc(e.id) + ' \u00b7 ' + Store.fmtDate(e.date, 'short') + '</span><em' + (e.bookingId ? ' class="done"' : '') + '>' + (e.bookingId ? 'Booked' : e.quote ? 'Proposal ready' : 'In review') + '</em></a>'; };
    show('<div class="bk-card">' + (msg ? '<p class="demo-note" style="margin-bottom:22px">' + msg + '</p>' : '') + '<p class="eyebrow">Choose a request to follow</p><h2>Pick up the story at the proposal.</h2><p class="bk-lead">Each of these sample enquiries came through the tour planner. Open one to see what the guest would receive, then approve it, choose a date and walk through a simulated payment.</p>' +
      (sample ? '<div class="bk-acts"><a class="btn navy" href="booking.html?id=' + encodeURIComponent(sample.id) + '">Start the demo with a sample proposal</a><a class="btn line" href="plan-your-tour.html">Or send your own enquiry first</a></div>' : '') +
      (withQuote.length ? '<p class="bk-sub">Proposals sent</p><div class="bk-list">' + withQuote.map(row).join('') + '</div>' : '') +
      (waiting.length ? '<p class="bk-sub">Waiting for Anthea</p><div class="bk-list">' + waiting.map(row).join('') + '</div>' : '') + '</div>');
  }

  function viewReview(e) {
    setTrack(1, 2);
    var s = sched(e);
    show('<div class="bk-card"><p class="eyebrow">Request ' + esc(e.id) + ' received</p><h2>Anthea is reviewing your request.</h2><p class="bk-lead">Thank you, ' + esc(firstName(e)) + '. Your preferences for \u201c' + esc(e.itinerary.name) + '\u201d are with Anthea. She reads every request personally, checks her calendar and replies with a finished itinerary and a price.</p>' +
      '<dl class="bk-facts"><div><dt>Requested date</dt><dd>' + (e.date ? Store.fmtDate(e.date) : 'Flexible') + '</dd></div><div><dt>Party</dt><dd>' + party(e) + '</dd></div><div><dt>Pace</dt><dd>' + esc((A.PACES[e.pace] || {}).label || '') + '</dd></div><div><dt>Stops suggested</dt><dd>' + e.itinerary.ids.length + '</dd></div><div><dt>Time, door to door</dt><dd>About ' + A.fmtDur(s.total) + '</dd></div></dl>' +
      '<div class="bk-demo"><b>Demonstration control</b><p>In real life this step happens in Anthea\u2019s dashboard. To keep the story moving, you can play her part here.</p><button class="btn navy plain" type="button" id="bk-play">Play Anthea\u2019s part: send a sample proposal</button> <a class="tlink" style="margin-left:14px" href="admin.html#enquiries">Or open it in the Concierge Desk</a></div></div>');
    $('#bk-play').addEventListener('click', function () {
      var amount = Math.max(300, Math.round(s.total / 60 * 150 / 10) * 10), deposit = Math.round(amount * 0.25 / 10) * 10;
      Store.updateEnquiry(e.id, { status: 'quoted', quote: { amount: amount, deposit: deposit, note: 'Sample figure for demonstration only.', sentAt: Store.now() } }, 'Sample proposal sent for ' + e.id + ' (demo)');
      if (window.aypToast) window.aypToast('Sample proposal sent. This is what the guest would open.');
      ui.step = 'proposal'; render(); top();
    });
  }

  function proposalBody(e, s) {
    var rows = '<li class="drive"><time>' + A.fmtClock(s.start) + '</time><b>Private pickup</b><span>' + esc(pickupLabel(e)) + '</span></li>';
    s.rows.forEach(function (r, i) { rows += '<li data-n="' + (i + 1) + '"><time>' + A.fmtClock(r.arrive) + ' \u00b7 about ' + r.dwell + ' min</time><b>' + esc(r.stop.name) + '</b><span>' + esc(r.stop.kind) + ' \u00b7 ' + esc(r.stop.fee) + '</span></li>'; });
    rows += '<li class="drive"><time>About ' + A.fmtClock(s.end) + '</time><b>Return journey</b><span>Back to your door. About ' + A.fmtDur(s.total) + ' in all.</span></li>';
    return '<div class="bk-two"><div><h3>Your day, stop by stop</h3><ol class="bk-stops">' + rows + '</ol></div><div><div id="bk-map-slot"></div>' +
      '<div class="bk-incl"><div><h4>Included</h4><ul class="ticks">' + A.BIZ.included.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div><div><h4>Not included</h4><ul class="ticks no">' + A.BIZ.excluded.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div>' +
      '<p class="note">Admission fees are paid separately at each site and are not part of this price. Anthea confirms current rates with your itinerary.</p></div></div>';
  }
  function propHead(e, label) {
    return '<header class="bk-prop-head"><div class="bk-brand">' + emblem + '<span>At ' + YOUR + ' Pace<small>Private Tours \u00b7 Nassau</small></span></div><div class="bk-ref">' + label + ' <b>' + esc(e.id) + '</b><br>Prepared ' + Store.fmtStamp((e.quote && e.quote.sentAt) || e.created) + ', Nassau time</div></header>';
  }
  function viewProposal(e) {
    setTrack(3, 4);
    var s = sched(e), qd = e.quote;
    show('<article class="bk-card bk-prop">' + propHead(e, 'Proposal') +
      '<p class="bk-for">For ' + esc(firstName(e)) + '</p><h2>' + esc(e.itinerary.name) + '</h2><p class="bk-lead">A private day shaped around what you told us. Read it through, then approve it or ask Anthea to change anything.</p>' +
      '<dl class="bk-facts"><div><dt>Requested date</dt><dd>' + (e.date ? Store.fmtDate(e.date) : 'Flexible') + '</dd></div><div><dt>Party</dt><dd>' + party(e) + (e.party && e.party.occasion ? ', ' + esc(e.party.occasion) : '') + '</dd></div><div><dt>Pace</dt><dd>' + esc((A.PACES[e.pace] || {}).label || '') + '</dd></div><div><dt>Pickup</dt><dd>' + esc(pickupLabel(e)) + '</dd></div><div><dt>Time, door to door</dt><dd>About ' + A.fmtDur(s.total) + '</dd></div></dl>' +
      proposalBody(e, s) +
      '<div class="bk-price"><div><div class="lab">Sample price for your party</div><div class="amt">' + money(qd.amount) + '<small>private tour, ' + pax(e) + (pax(e) === 1 ? ' guest' : ' guests') + '</small></div><p>' + esc(qd.note || 'Sample figure for demonstration only.') + ' This itinerary is a suggestion, subject to Anthea\u2019s confirmation.</p></div><div class="dep">Deposit to reserve<b>' + money(qd.deposit) + '</b>Balance ' + money(qd.amount - qd.deposit) + '</div></div>' +
      '<div class="bk-acts"><button class="btn navy" type="button" id="bk-approve">Approve this experience</button><button class="btn line plain" type="button" id="bk-change">Ask for a change</button><button class="btn line plain" type="button" id="bk-print">Print itinerary</button></div>' +
      '<p class="bk-fine noprint">Approving does not charge anything. In this demonstration the next steps are sample availability and a simulated payment.</p></article>');
    mountMap(e);
    $('#bk-approve').addEventListener('click', function () { ui.step = 'date'; if (!ui.date && e.date && e.date >= Store.today() && !unavailable(e, e.date)) ui.date = e.date; ui.month = monthOf(ui.date || (e.date && e.date >= Store.today() ? e.date : Store.today())); render(); top(); });
    $('#bk-print').addEventListener('click', function () { window.print(); });
    $('#bk-change').addEventListener('click', function () {
      var d = window.aypDialog('Ask Anthea for a change', '<p>Tell Anthea what you would like to add, swap or slow down. She would reply with an updated proposal.</p><div class="field"><label for="bk-chg">Your message</label><textarea id="bk-chg" placeholder="For example: could we spend longer at the beach?"></textarea></div><button class="btn navy plain" type="button" id="bk-chg-send">Send to Anthea (demo)</button><p class="small" style="margin-top:12px">Nothing is sent. The note is added to this enquiry in the sample dashboard.</p>');
      $('#bk-chg-send', d).addEventListener('click', function () {
        var v = $('#bk-chg', d).value.trim(); if (!v) { $('#bk-chg', d).focus(); return; }
        var notes = (e.notes || []).slice(); notes.push({ t: 'Guest asked for a change: ' + v, at: Store.now() });
        Store.updateEnquiry(e.id, { notes: notes }, 'Guest asked for a change on ' + e.id + ' (demo)');
        d.classList.remove('open'); if (window.aypToast) window.aypToast('Noted on the enquiry. Nothing was sent.');
      });
    });
    if (wantPrint) { wantPrint = false; setTimeout(function () { window.print(); }, 900); }
  }

  function unavailable(e, iso) { var s = sched(e); return Store.conflicts(iso, hhmm(s.start), hhmm(s.end), e.bookingId || '').length > 0; }
  function calendar(e) {
    var t = Store.today(), ym = ui.month || monthOf(t), y = +ym.slice(0, 4), m = +ym.slice(5, 7), first = ym + '-01', lead = Store.dow(first), days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    var name = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(first + 'T12:00:00Z'));
    var h = '<div class="bk-cal-head"><button type="button" id="bk-prev" aria-label="Previous month"' + (ym <= monthOf(t) ? ' disabled' : '') + '>\u2039</button><b aria-live="polite">' + name + '</b><button type="button" id="bk-nextm" aria-label="Next month">\u203a</button></div><div class="bk-cal" role="group" aria-label="Sample availability for ' + name + '">';
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(function (d) { h += '<span class="dow">' + d + '</span>'; });
    for (var i = 0; i < lead; i++) h += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var iso = ym + '-' + pad(d), past = iso < t, taken = !past && unavailable(e, iso), cls = [];
      if (taken) cls.push('taken'); if (iso === e.date) cls.push('req'); if (iso === ui.date) cls.push('sel'); if (iso === t) cls.push('today');
      h += '<button type="button" data-date="' + iso + '"' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + (past || taken ? ' disabled' : '') + ' aria-pressed="' + (iso === ui.date) + '" aria-label="' + Store.fmtDate(iso, 'long') + (taken ? ', unavailable' : past ? ', past' : iso === e.date ? ', your requested date' : '') + '">' + d + '</button>';
    }
    return h + '</div><div class="bk-legend"><span><i class="req"></i>Your requested date</span><span><i class="taken"></i>Unavailable</span><span><i class="sel"></i>Selected</span></div>';
  }
  function viewDate(e) {
    setTrack(4, 5);
    var qd = e.quote, reqTaken = e.date && e.date >= Store.today() && unavailable(e, e.date);
    show('<div class="bk-flow"><div class="bk-card"><p class="eyebrow">Approved. Thank you.</p><h2>Choose your day.</h2><p class="bk-lead">Sample availability from Anthea\u2019s calendar. Days she has blocked, and days where another tour overlaps yours, cannot be chosen.</p>' +
      '<div id="bk-calwrap">' + calendar(e) + '</div><p class="bk-picked' + (reqTaken && !ui.date ? ' warn' : '') + '" id="bk-picked">' + pickedText(e, reqTaken) + '</p>' +
      '<p class="bk-sub">How would you like to reserve?</p><div class="bk-pay" role="radiogroup" aria-label="Payment choice">' +
      '<label><input type="radio" name="bkpay" value="deposit"' + (ui.pay === 'deposit' ? ' checked' : '') + '><b>Pay the deposit</b><span class="amt">' + money(qd.deposit) + '</span><span>Reserve the day now. Remaining balance ' + money(qd.amount - qd.deposit) + '.</span></label>' +
      '<label><input type="radio" name="bkpay" value="full"' + (ui.pay === 'full' ? ' checked' : '') + '><b>Pay in full</b><span class="amt">' + money(qd.amount) + '</span><span>Nothing left to settle on the day.</span></label></div>' +
      '<p class="bk-fine">When and how a balance is settled would follow Anthea\u2019s own terms. These amounts are samples.</p>' +
      '<div class="bk-next"><button class="btn navy" type="button" id="bk-tocheckout"' + (ui.date ? '' : ' disabled') + '>Continue to secure checkout</button><button class="bk-back" type="button" id="bk-back">Back to the proposal</button></div></div>' + summary(e, true) + '</div>');
    bindDate(e);
  }
  function pickedText(e, reqTaken) { return ui.date ? 'Selected: ' + Store.fmtDate(ui.date, 'long') + '.' : reqTaken ? 'Your requested date, ' + Store.fmtDate(e.date) + ', is not available in this sample calendar. Please choose another day.' : 'Choose a day to continue.'; }
  function bindDate(e) {
    var wrap = $('#bk-calwrap');
    wrap.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-date]'), reqTaken = e.date && e.date >= Store.today() && unavailable(e, e.date);
      if (b && !b.disabled) { ui.date = b.getAttribute('data-date'); refreshDate(e); var again = $('[data-date="' + ui.date + '"]', wrap); if (again) again.focus(); }
      if (ev.target.closest('#bk-prev')) { ui.month = shiftMonth(ui.month, -1); wrap.innerHTML = calendar(e); }
      if (ev.target.closest('#bk-nextm')) { ui.month = shiftMonth(ui.month, 1); wrap.innerHTML = calendar(e); }
      void reqTaken;
    });
    $$('input[name=bkpay]').forEach(function (r) { r.addEventListener('change', function () { ui.pay = r.value; refreshDate(e); }); });
    $('#bk-tocheckout').addEventListener('click', function () { if (!ui.date) return; if (unavailable(e, ui.date)) { ui.date = ''; render(); return; } ui.step = 'checkout'; render(); top(); });
    $('#bk-back').addEventListener('click', function () { ui.step = 'proposal'; render(); top(); });
  }
  function refreshDate(e) {
    $('#bk-calwrap').innerHTML = calendar(e); var p = $('#bk-picked'); p.textContent = pickedText(e, false); p.classList.remove('warn');
    $('#bk-tocheckout').disabled = !ui.date; var old = $('.bk-sum'); if (old) old.outerHTML = summary(e, true);
  }
  function shiftMonth(ym, d) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) + d; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } return y + '-' + pad(m); }

  function viewCheckout(e) {
    setTrack(5, 6);
    var qd = e.quote, s = sched(e), today = ui.pay === 'full' ? qd.amount : qd.deposit;
    show('<div class="bk-flow"><div class="bk-card"><p class="eyebrow">Simulated secure checkout</p><h2>Review and pay.</h2>' +
      '<dl class="bk-lines"><div><dt>Experience</dt><dd>' + esc(e.itinerary.name) + '</dd></div><div><dt>Date</dt><dd>' + Store.fmtDate(ui.date, 'long') + '</dd></div><div><dt>Time</dt><dd>' + A.fmtClock(s.start) + ' to about ' + A.fmtClock(s.end) + '</dd></div><div><dt>Party</dt><dd>' + party(e) + '</dd></div><div><dt>Sample price</dt><dd>' + money(qd.amount) + '</dd></div><div class="big"><dt>' + (ui.pay === 'full' ? 'Paying in full today' : 'Deposit today') + '</dt><dd>' + money(today) + '</dd></div><div><dt>Remaining balance</dt><dd>' + money(qd.amount - today) + '</dd></div></dl>' +
      '<div class="bk-gate"><svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="19" width="28" height="19" rx="2"/><path d="M14 19v-6a8 8 0 0 1 16 0v6M22 26v5"/></svg><div><p>This is where a secure, hosted payment page from the chosen provider would open. No card details are collected in this demonstration.</p><small>The booking system is built so a payment provider that serves businesses in The Bahamas can be connected later, without rebuilding these steps.</small></div></div>' +
      '<div class="bk-next"><button class="btn navy plain" type="button" id="bk-paynow">Simulate a successful payment</button><button class="bk-back" type="button" id="bk-back">Change date or amount</button></div></div>' + summary(e, true) + '</div>');
    $('#bk-back').addEventListener('click', function () { ui.step = 'date'; render(); top(); });
    $('#bk-paynow').addEventListener('click', function () {
      var btn = this; btn.classList.add('busy'); btn.textContent = 'Simulating payment\u2026';
      setTimeout(function () {
        if (unavailable(e, ui.date)) { if (window.aypToast) window.aypToast('That day was just taken in the sample calendar. Please choose another.'); ui.date = ''; ui.step = 'date'; render(); return; }
        var b = Store.addBooking({ enquiryId: e.id, kind: 'tour', title: e.itinerary.name, guest: guestName(e), pax: pax(e), date: ui.date, start: hhmm(s.start), end: hhmm(s.end), total: qd.amount, paid: today, status: 'confirmed', pickup: pickupLabel(e), demo: true, source: 'website' });
        Store.updateEnquiry(e.id, { status: 'booked', bookingId: b.id, date: ui.date }, 'Enquiry ' + e.id + ' booked as ' + b.id + ' (demo payment)');
        render(); top();
      }, reduce ? 50 : 900);
    });
  }

  function icsText(b, e) {
    var x = function (t) { return String(t || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); };
    var d = b.date.replace(/-/g, ''), st = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var stops = (e && e.itinerary ? e.itinerary.ids.map(function (i) { return (A.stop(i) || {}).name; }).filter(Boolean).join(', ') : '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//At YOUR Pace Private Tours//Concept Demonstration//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE', 'TZID:America/Nassau', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0400', 'TZNAME:EDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
      'BEGIN:STANDARD', 'TZOFFSETFROM:-0400', 'TZOFFSETTO:-0500', 'TZNAME:EST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD', 'END:VTIMEZONE',
      'BEGIN:VEVENT', 'UID:' + b.id + '@atyourpace-concept.demo', 'DTSTAMP:' + st, 'DTSTART;TZID=America/Nassau:' + d + 'T' + b.start.replace(':', '') + '00', 'DTEND;TZID=America/Nassau:' + d + 'T' + b.end.replace(':', '') + '00',
      'SUMMARY:' + x('At YOUR Pace: ' + b.title), 'LOCATION:' + x('Pickup: ' + b.pickup + ', Nassau, The Bahamas'),
      'DESCRIPTION:' + x('Private tour with Anthea Lewis (demonstration booking ' + b.id + ').' + (stops ? '\nStops: ' + stops + '.' : '') + '\nParty of ' + b.pax + '.\nAt YOUR Pace Private Tours, +1 (242) 443-8890.'), 'STATUS:CONFIRMED', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
  }
  function viewConfirmed(e, b) {
    setTrack(8, 0);
    var s = sched(e), bal = (b.total || 0) - (b.paid || 0);
    show('<article class="bk-card bk-prop">' + propHead(e, 'Booking') +
      '<div class="bk-ok">' + (Art ? Art.stamp('NASSAU \u00b7 BAHAMAS', 'CONFIRMED', 'AT YOUR PACE', { color: '#064E49', rot: -6, size: 132 }) : '') + '<div class="lab">Confirmation number</div><div class="bk-code" id="bk-code">' + esc(b.id) + '</div><p>Thank you, ' + esc(firstName(e)) + '. Your day is reserved and already sits in Anthea\u2019s calendar. This is a demonstration: no payment was taken and no tour is booked.</p></div>' +
      '<dl class="bk-conf"><div><dt>Experience</dt><dd>' + esc(b.title) + '</dd></div><div><dt>Date</dt><dd>' + Store.fmtDate(b.date, 'long') + '</dd></div><div><dt>Time, Nassau</dt><dd>' + Store.fmtTime(b.start) + ' to about ' + Store.fmtTime(b.end) + '</dd></div><div><dt>Party</dt><dd>' + party(e) + '</dd></div><div><dt>Pickup</dt><dd>' + esc(b.pickup) + '</dd></div><div><dt>Guide</dt><dd>Anthea Lewis</dd></div><div><dt>Sample price</dt><dd>' + money(b.total) + '</dd></div><div><dt>Paid (simulated)</dt><dd>' + money(b.paid) + '</dd></div><div><dt>Remaining balance</dt><dd>' + money(bal) + '</dd></div></dl>' +
      '<div class="bk-acts"><button class="btn navy plain" type="button" id="bk-ics">Add to calendar</button><button class="btn line plain" type="button" id="bk-print">Print itinerary</button><a class="btn line" href="admin.html#calendar">See it in Anthea\u2019s calendar</a></div>' +
      '<div style="margin-top:clamp(30px,4vw,48px)">' + proposalBody(e, s) + '</div>' +
      '<div class="bk-demo"><b>Demonstration control</b><p>Want to show this again? Replaying removes this sample booking and returns the enquiry to the proposal step.</p><button class="bk-back" type="button" id="bk-replay">Replay from the proposal</button></div></article>');
    mountMap(e);
    $('#bk-print').addEventListener('click', function () { window.print(); });
    $('#bk-ics').addEventListener('click', function () {
      var blob = new Blob([icsText(b, e)], { type: 'text/calendar;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'at-your-pace-' + b.id + '.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      if (window.aypToast) window.aypToast('Calendar file downloaded.');
    });
    $('#bk-replay').addEventListener('click', function () {
      var st = Store.get(); st.bookings = st.bookings.filter(function (x) { return x.id !== b.id; }); delete e.bookingId; e.status = 'quoted'; Store.save('Demo booking ' + b.id + ' replayed');
      ui = { step: 'proposal', date: '', pay: 'deposit', month: '' }; render(); top();
    });
    if (wantPrint) { wantPrint = false; setTimeout(function () { window.print(); }, 900); }
  }

  function render() {
    if (!id) return viewList();
    var e = Store.enquiry(id);
    if (!e) return viewList('We could not find request ' + esc(id) + ' in this browser. The sample data may have been reset. Choose another below.');
    if (!e.itinerary || !e.itinerary.ids || !e.itinerary.ids.length) return viewList('Request ' + esc(id) + ' has no itinerary yet. Choose another below.');
    var b = e.bookingId && Store.booking(e.bookingId);
    if (b) return viewConfirmed(e, b);
    if (!e.quote) return viewReview(e);
    if (ui.step === 'date') return viewDate(e);
    if (ui.step === 'checkout' && ui.date) return viewCheckout(e);
    return viewProposal(e);
  }
  render();
})();
