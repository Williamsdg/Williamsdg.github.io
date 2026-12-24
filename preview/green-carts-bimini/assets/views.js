/* Green Carts Bimini concept: content views (window.GCV). The same functions pre-render the pages at build time
   and re-render them in the browser the moment Green Carts HQ publishes a change. */
(function (g) {
  'use strict';
  var GC = g.GC, A = g.GCA, R = g.GCR, e = GC.esc, V = {};
  function c() { return GC.content(); }
  function ic(n, cls) { return A.icon(n, cls); }
  function waLink(b) { return 'https://wa.me/' + b.whatsappHref; }
  V.availChip = function (m) {
    var t = GC.today(), n = GC.availableCount(m.id, t, t);
    return n > 0 ? '<span class="pill pill-green">' + n + ' free today</span>' : '<span class="pill pill-coral">Booked out today</span>';
  };

  V.announce = function () { var a = c().announcement; if (!a || !a.on || !a.text) return ''; return '<div class="announce">' + e(a.text) + (a.link ? ' <a href="' + e(a.link) + '">See details</a>' : '') + '</div>'; };
  V.promo = function () { var p = c().promos.filter(function (x) { return x.active; })[0]; if (!p) return ''; return '<div class="announce" style="background:var(--sun)">' + e(p.title) + ': ' + e(p.text) + ' Use code <b>' + e(p.code) + '</b>.</div>'; };
  V.heroTitle = function () { return c().home.h1.map(function (l) { return '<span>' + e(l) + '</span>'; }).join(''); };
  V.heroSub = function () { return e(c().home.sub); };
  V.meetBody = function () { return e(c().home.meetBody); };

  /* homepage fleet switcher */
  V.stage = function (ds) {
    var ms = GC.models(true), m = GC.model(ds.sel) || ms[0]; if (!m) return '<p>Our fleet is being updated. Call us to reserve.</p>';
    if (!m.active) m = ms[0];
    var dots = ''; for (var i = 0; i < m.seats; i++) dots += '<i></i>';
    return '<div class="stage">' +
      '<div class="stage-photo"><img src="' + e(m.photo) + '" alt="' + e(m.name) + ' golf cart from Green Carts Bimini" width="1300" height="1137">' +
      '<div class="stage-price"><small>starting at</small><b>$' + m.rate + '</b><i> / day</i></div><div class="stage-live">' + V.availChip(m) + '</div></div>' +
      '<div><div class="plates" role="group" aria-label="Choose a golf cart">' + ms.map(function (x) { return '<button type="button" class="plate" data-plate="' + e(x.id) + '" aria-pressed="' + (x.id === m.id) + '">' + e(x.name) + '</button>'; }).join('') + '</div>' +
      '<h3>' + e(m.name) + '</h3><p class="stage-blurb">' + e(m.blurb) + '</p>' +
      '<div class="seats"><span class="seats-dots" aria-hidden="true">' + dots + '</span>' + m.seats + ' passengers</div>' +
      '<ul class="feat">' + m.features.map(function (f) { return '<li>' + ic('check') + e(f) + '</li>'; }).join('') + '</ul>' +
      '<div class="stage-btns"><a class="btn btn-sun" href="reserve.html?cart=' + e(m.id) + '">Reserve this cart</a><a class="btn btn-ghost" href="cart.html?id=' + e(m.id) + '">See the ' + e(m.name) + '</a></div></div></div>';
  };

  /* party size recommender */
  V.party = function (ds) {
    var pax = Math.max(1, Math.min(18, +ds.pax || 2)), rec = GC.recommend(pax), counts = {}, order = [];
    rec.carts.forEach(function (id) { if (!counts[id]) { counts[id] = 0; order.push(id); } counts[id]++; });
    var line = order.map(function (id) { var m = GC.model(id); return (counts[id] === 1 ? 'one ' : counts[id] === 2 ? 'two ' : counts[id] + ' ') + m.seats + '-passenger ' + e(m.name) + (counts[id] > 1 ? 's' : ''); }).join(' and ');
    var total = rec.carts.reduce(function (a, id) { return a + GC.model(id).rate; }, 0);
    var alt = rec.carts.length === 1 ? GC.models(true).filter(function (m) { return m.id !== rec.carts[0] && m.seats === GC.model(rec.carts[0]).seats; })[0] : null;
    if (!rec.ok) return '<p class="party-line">Call us for a party this size and we will line up the carts.</p>';
    return '<div class="party-carts">' + rec.carts.map(function (id) { var m = GC.model(id); return A.cart({ seats: m.seats >= 6 ? 6 : 4 }); }).join('') + '</div>' +
      '<p class="party-line">For ' + pax + (pax === 1 ? ' guest' : ' guests') + ' we suggest ' + line + '.</p>' +
      '<p style="margin:0;color:var(--ink-2)">From ' + GC.money(total) + ' a day in total' + (alt ? ', or pick the ' + e(alt.name) + ' at the same size' : '') + '.</p>' +
      '<div><a class="btn btn-deep btn-s" href="reserve.html?pax=' + pax + '">Reserve for ' + pax + '</a></div>';
  };

  V.fleetCards = function () {
    return GC.models(false).filter(function (m) { return m.active; }).map(function (m) {
      return '<article class="fcard"><div class="fcard-photo"><img src="' + e(m.photo) + '" alt="' + e(m.name) + ' golf cart" loading="lazy" decoding="async" width="1300" height="975">' + V.availChip(m).replace('class="pill', 'class="pill') + '</div>' +
        '<div class="fcard-body"><h3>' + e(m.name) + '</h3><div class="fcard-price">$' + m.rate + ' <small>/ day, starting at</small></div><span class="pill">' + ic('users') + m.seats + ' passengers</span><p>' + e(m.blurb) + '</p>' +
        '<div class="fcard-btns"><a class="btn btn-sun btn-s" href="reserve.html?cart=' + e(m.id) + '">Reserve this cart</a><a class="btn btn-s" href="cart.html?id=' + e(m.id) + '">Details</a></div></div></article>';
    }).join('') || '<p>Our fleet is being updated. Call us to reserve.</p>';
  };

  V.compare = function (ds) {
    var ms = GC.models(true), picks = (ds.picks || '').split(',').filter(Boolean); if (!picks.length) picks = ms.map(function (m) { return m.id; });
    var sel = ms.filter(function (m) { return picks.indexOf(m.id) >= 0; }), best = ds.pax ? GC.recommend(+ds.pax).carts[0] : '';
    function row(label, fn) { return '<tr><th scope="row">' + label + '</th>' + sel.map(function (m) { return '<td' + (m.id === best ? ' class="is-pick"' : '') + '>' + fn(m) + '</td>'; }).join('') + '</tr>'; }
    var t = GC.today();
    return '<div class="cmp-pick" role="group" aria-label="Carts to compare">' + ms.map(function (m) { return '<label><input type="checkbox" data-cmp="' + e(m.id) + '"' + (picks.indexOf(m.id) >= 0 ? ' checked' : '') + '>' + e(m.name) + '</label>'; }).join('') + '</div>' +
      (sel.length ? '<div class="cmp-wrap"><table class="cmp"><thead><tr><th scope="col"><span class="sr">Feature</span></th>' + sel.map(function (m) { return '<th scope="col">' + e(m.name) + (m.id === best ? ' <span class="pill pill-sun">Best fit</span>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
        row('Passengers', function (m) { return '<b>' + m.seats + '</b>'; }) + row('Starting price', function (m) { return '<b>$' + m.rate + '</b> a day'; }) + row('Good for', function (m) { return e(m.best || ''); }) +
        row('Features', function (m) { return m.features.map(e).join('<br>'); }) + row('Free today', function (m) { var n = GC.availableCount(m.id, t, t); return n ? n + (n === 1 ? ' cart' : ' carts') : 'Booked out'; }) +
        row('', function (m) { return '<a class="btn btn-sun btn-s" href="reserve.html?cart=' + e(m.id) + '">Reserve</a>'; }) + '</tbody></table></div>' : '<p>Tick at least one cart to compare.</p>');
  };

  V.detail = function (ds) {
    var m = GC.model(ds.id) || GC.models(true)[0]; if (!m) return '<p>That cart is no longer listed. <a class="link" href="fleet.html">See the fleet</a>.</p>';
    var idx = Math.min(+ds.img || 0, m.gallery.length - 1), p = c().policies, t = GC.today(), n = GC.availableCount(m.id, t, t);
    var photos = m.gallery.slice(); if (photos[0] !== m.photo) photos[0] = m.photo;
    return '<div class="detail"><div><div class="dg-main"><img src="' + e(photos[idx]) + '" alt="' + e(m.name) + ', photo ' + (idx + 1) + ' of ' + photos.length + '" width="1300" height="1040"></div>' +
      '<div class="dg-thumbs" role="group" aria-label="More photos">' + photos.map(function (s, i) { return '<button type="button" data-thumb="' + i + '" aria-pressed="' + (i === idx) + '" aria-label="Photo ' + (i + 1) + '"><img src="' + e(s.replace(/(\.webp)$/, s.indexOf('fleet-') > 0 || /g\d\d\.webp$/.test(s) ? '-sm$1' : '$1')) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' +
      '<p class="hint" style="font-size:.86rem;color:var(--ink-2);margin-top:10px">Photos from the Green Carts gallery. Your cart may differ in colour.</p></div>' +
      '<div><p class="crumbs"><a href="fleet.html">Our golf carts</a> / ' + e(m.name) + '</p><h1>' + e(m.name) + '</h1><p class="lede">' + e(m.blurb) + '</p>' +
      '<div class="facts"><div class="fact"><small>Passengers</small><b>' + m.seats + '</b></div><div class="fact"><small>Starting at</small><b>$' + m.rate + ' a day</b></div><div class="fact"><small>Good for</small><b style="font-size:1.05rem">' + e(m.best || '') + '</b></div><div class="fact"><small>Today</small><b style="font-size:1.05rem">' + (n ? n + (n === 1 ? ' cart free' : ' carts free') : 'Booked out') + '</b></div></div>' +
      '<h2 style="font-size:1.4rem">What is on the cart</h2><ul class="ticks" style="margin-top:.6em">' + m.features.map(function (f) { return '<li>' + ic('check') + e(f) + '</li>'; }).join('') + '</ul>' +
      '<div class="panel panel-sand" data-check="' + e(m.id) + '"><h2 style="font-size:1.4rem">Check your dates</h2><div class="checkdates"><label class="field">Pickup date<input type="date" name="start"></label><label class="field">Return date<input type="date" name="end"></label></div>' +
      '<p class="check-out" role="status" style="margin:12px 0 0;font-weight:700"></p><div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px"><a class="btn btn-sun" data-reserve href="reserve.html?cart=' + e(m.id) + '">Reserve this cart</a></div></div>' +
      '<h2 style="font-size:1.4rem;margin-top:1.4em">Pickup</h2><p>' + e(p.pickup) + '</p><h2 style="font-size:1.4rem">To rent</h2><p>' + e(p.requirements) + ' ' + e(p.road) + '</p><p class="note">' + e(p.pricing) + '</p></div></div>';
  };

  V.faq = function (ds) {
    var list = c().faqs.slice(0, +ds.limit || 99);
    return list.map(function (f, i) { return '<details' + (i === 0 && ds.open ? ' open' : '') + '><summary>' + e(f.q) + '</summary><p>' + e(f.a) + '</p></details>'; }).join('');
  };

  V.reviews = function (ds) {
    var list = GC.state.reviews.filter(function (r) { return r.featured; }), i = ((+ds.i || 0) % list.length + list.length) % list.length;
    if (!list.length) return '';
    return list.map(function (r, k) { return '<blockquote class="rev-q' + (k === i ? ' is-on' : '') + '"' + (k === i ? '' : ' aria-hidden="true"') + '><p>“' + e(r.text) + '”</p><footer><span class="stars" aria-label="' + r.rating + ' out of 5 stars">' + '★★★★★'.slice(0, r.rating) + '</span>' + e(r.name) + ', on ' + e(r.source) + '</footer></blockquote>'; }).join('') +
      '<div class="rev-nav"><button type="button" data-rev="-1" aria-label="Previous review">' + ic('chev') + '</button><button type="button" data-rev="1" aria-label="Next review">' + ic('chev') + '</button><span class="rev-count">' + (i + 1) + ' of ' + list.length + '</span></div>';
  };

  V.trips = function () {
    var mph = GC.settings().cartSpeedMph;
    return c().itineraries.map(function (it) {
      var stops = it.stops.map(function (id) { return GC.poi(id); }).filter(function (p) { return p && p.cart; }), plan = R.plan(stops, mph);
      return '<a class="trip" href="explore.html?trip=' + e(it.id) + '#builder"><h3>' + e(it.name) + '</h3><p>' + e(it.note) + '</p><div class="trip-meta"><span class="pill pill-turq">' + (stops.length - 2) + ' stops</span><span class="pill">about ' + R.dur(plan.totalMin) + '</span></div></a>';
    }).join('');
  };

  V.gallery = function (ds) {
    var list = c().gallery.slice(0, +ds.limit || 99);
    return list.map(function (p, i) { return '<button type="button" class="pola" data-lb="' + i + '"><img src="' + e(p.sm || p.src) + '" alt="' + e(p.cap) + '" loading="lazy" decoding="async" width="' + (p.w * 140) + '" height="' + (p.h * 140) + '"><span>' + e(p.cap) + '</span></button>'; }).join('');
  };

  V.contactWays = function () {
    var b = c().business;
    return '<a class="cway" href="tel:' + e(b.phoneHref) + '">' + ic('phone') + '<span><small>Call</small><b>' + e(b.phone) + '</b></span></a>' +
      '<a class="cway" href="' + waLink(b) + '" data-wa-demo>' + ic('wa') + '<span><small>WhatsApp, any time</small><b>' + e(b.whatsapp) + '</b></span></a>' +
      '<a class="cway" href="mailto:' + e(b.email) + '">' + ic('mail') + '<span><small>Email</small><b>' + e(b.email) + '</b></span></a>' +
      '<div class="cway">' + ic('pin') + '<span><small>Find us</small><b>' + e(b.address) + '</b></span></div>';
  };
  V.footContact = function () {
    var b = c().business;
    return '<li><a href="tel:' + e(b.phoneHref) + '">' + ic('phone') + e(b.phone) + '</a></li><li><a href="' + waLink(b) + '" data-wa-demo>' + ic('wa') + 'WhatsApp ' + e(b.whatsapp) + '</a></li><li><a href="mailto:' + e(b.email) + '">' + ic('mail') + e(b.email) + '</a></li><li>' + ic('pin') + ' ' + e(b.address) + '</li>';
  };
  V.policies = function () {
    var p = c().policies, st = GC.settings();
    return '<h3>Pickup and delivery</h3><p>' + e(p.pickup) + '</p><h3>Who can drive</h3><p>' + e(p.requirements) + ' ' + e(p.road) + '</p><h3>Deposits and payment</h3><p>' + e(p.deposit) + ' ' + e(p.payment) + '</p><h3>Refunds</h3><p>' + e(p.refund) + '</p><h3>Pricing</h3><p>' + e(p.pricing) + '</p>' +
      '<p class="sr">Deposit ' + st.depositAmount + '</p>';
  };
  V.pickupText = function () { return e(c().policies.pickup); };
  V.rulesShort = function () { var p = c().policies; return '<li>' + ic('check') + e(p.requirements) + '</li><li>' + ic('check') + e(p.road) + '</li><li>' + ic('check') + e(p.deposit) + '</li><li>' + ic('check') + e(p.payment) + '</li><li>' + ic('check') + e(p.refund) + '</li>'; };

  /* cruise day planner: when to have the cart back, using the safety buffer set in Green Carts HQ */
  V.portday = function (ds) {
    var arr = GC.mins(ds.arr || '08:00'), aa = GC.mins(ds.aa || '17:00'), buf = GC.settings().cruiseBufferMin, pick = arr + 45, back = aa - buf, free = back - pick;
    function li(t, text, icon, key) { return '<li' + (key ? ' class="is-key"' : '') + '><span class="dot">' + ic(icon) + '</span><b>' + GC.fmtTime(GC.hhmm(t)) + '</b>' + text + '</li>'; }
    if (free < 60) return '<p class="portday-note" style="font-size:1rem;color:#fff">That leaves under an hour on the island. Message us and we will tell you honestly whether a cart is worth it for your stop.</p>';
    return '<ol class="route-line">' + li(arr, 'Your ship docks at the Bimini Cruise Port', 'ship') + li(pick, 'Meet your cart at the Hilton main entrance', 'key') + li(pick + 10, 'About ' + R.dur(free - 10) + ' to explore at your own pace', 'route') + li(back, 'Cart back with us, ' + buf + ' minutes before all-aboard', 'flag', true) + li(aa, 'All aboard', 'check') + '</ol>' +
      '<p class="portday-note">Times are estimates. Ship times change, so check your cruise line\u2019s schedule on the day and use ship time if it differs from Bimini time.</p>';
  };

  g.GCV = V;
  if (typeof module !== 'undefined') module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
