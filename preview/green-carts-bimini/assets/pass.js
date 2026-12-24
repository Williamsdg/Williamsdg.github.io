/* Green Carts Bimini concept: rental pass, QR code, calendar file, confirmation download and WhatsApp message (window.GCP).
   Used by the confirmation page, the customer portal and Green Carts HQ. Needs qrcode.js for the QR. */
(function () {
  'use strict';
  var GC = window.GC, A = window.GCA, e = GC.esc, P = {};
  P.base = function () { return location.href.replace(/[^/]*(\?.*)?(#.*)?$/, ''); };
  P.portalUrl = function (ref) { return P.base() + 'portal.html?ref=' + encodeURIComponent(ref); };
  P.qr = function (text) {
    if (!window.qrcode) return '';
    var q = window.qrcode(0, 'M'); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }).replace('<svg ', '<svg role="img" aria-label="QR code for this rental" ');
  };
  P.payLabel = function (r) { var s = GC.payStatus(r); return { paid: 'Paid in full', deposit: 'Deposit paid', unpaid: 'Payment due', refunded: 'Refunded' }[s]; };
  P.statusLabel = function (r) { return { requested: 'Requested', confirmed: 'Confirmed', out: 'On the road', returned: 'Returned', cancelled: 'Cancelled' }[r.status] || r.status; };
  P.arrivalLines = function (r) {
    var a = r.arrival || {}, out = [];
    if (a.method === 'cruise') { if (a.cruiseLine || a.ship) out.push(['Ship', [a.ship, a.cruiseLine].filter(Boolean).join(', ')]); if (a.arrivalTime) out.push(['Ship arrives', GC.fmtTime(a.arrivalTime)]); if (a.allAboard) out.push(['All aboard', GC.fmtTime(a.allAboard)]); }
    if (a.method === 'resort') { if (a.hotel) out.push(['Staying at', a.hotel]); if (a.pickupPref) out.push(['Pickup preference', a.pickupPref]); }
    if (a.method === 'air') { if (a.flight) out.push(['Flight', a.flight]); if (a.arrivalTime) out.push(['Lands', GC.fmtTime(a.arrivalTime)]); }
    if (a.method === 'boat' && a.marina) out.push(['Docking at', a.marina]);
    return out;
  };
  // cruise guests: the cart is due back before all-aboard with the buffer set in Green Carts HQ
  P.returnBy = function (r) { var a = r.arrival || {}; if (a.method === 'cruise' && a.allAboard) { var lim = GC.mins(a.allAboard) - GC.settings().cruiseBufferMin; return GC.hhmm(Math.min(GC.mins(r.returnTime), lim)); } return r.returnTime; };
  P.pickupSteps = function (r) {
    var a = r.arrival || {}, loc = r.pickupLocation, t = GC.fmtTime(r.pickupTime), s = [];
    if (a.method === 'cruise') s.push('Walk or take the tram from the cruise pier to shore.', 'Meet us at ' + loc + ' at ' + t + '. Look for the green clover on the cart.');
    else if (a.method === 'boat' || a.method === 'air' || /^Delivery/.test(loc)) s.push('We bring the cart to you: ' + loc.replace(/^Delivery to /, '') + ', at ' + t + '.', 'Message us on WhatsApp when you are tied up or through arrivals.');
    else s.push('Meet us at ' + loc + ' at ' + t + '. Look for the green clover on the cart.');
    s.push('Have your driver’s license and this pass ready.', 'We walk you round the cart and show you the controls. Remember: keep left.');
    s.push('Return the cart to the same spot by ' + GC.fmtTime(P.returnBy(r)) + ' on ' + GC.fmtDate(r.end) + '.');
    return s;
  };
  P.pass = function (r) {
    var bal = GC.balance(r);
    return '<article class="gp-pass" aria-label="Digital rental pass"><header class="gp-pass-top"><img src="img/logo-192.png" alt="" width="46" height="46"><div><b>Green Carts Bimini</b><span>Digital rental pass</span></div><span class="gp-status gp-' + r.status + '">' + P.statusLabel(r) + '</span></header>' +
      '<div class="gp-pass-main"><div class="gp-pass-info"><p class="gp-ref"><small>Booking reference</small>' + e(r.ref) + '</p><p class="gp-name">' + e(r.customer.name) + '</p>' +
      '<dl class="gp-dl"><div><dt>Cart</dt><dd>' + e(GC.cartsLabel(r)) + '</dd></div><div><dt>Pickup</dt><dd>' + GC.fmtDate(r.start) + ', ' + GC.fmtTime(r.pickupTime) + '</dd></div><div><dt>Return by</dt><dd>' + GC.fmtDate(r.end) + ', ' + GC.fmtTime(P.returnBy(r)) + '</dd></div><div><dt>Where</dt><dd>' + e(r.pickupLocation) + '</dd></div><div><dt>Guests</dt><dd>' + r.pax + '</dd></div><div><dt>Payment</dt><dd>' + P.payLabel(r) + (bal ? ', ' + GC.money(bal) + ' due at pickup' : '') + '</dd></div></dl></div>' +
      '<div class="gp-qr">' + P.qr(P.portalUrl(r.ref)) + '<small>Show this at pickup</small></div></div><footer class="gp-pass-foot">Sample pass from a concept preview. Not a real reservation.</footer></article>';
  };
  function icsDate(d, t) { return d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00'; }
  P.ics = function (r) {
    var esc = function (s) { return String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Green Carts Bimini//Concept//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + r.ref + '@greencartsbimini.com', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART;TZID=America/Nassau:' + icsDate(r.start, r.pickupTime), 'DTEND;TZID=America/Nassau:' + icsDate(r.end, P.returnBy(r)), 'SUMMARY:' + esc('Golf cart rental, Green Carts Bimini (' + r.ref + ')'),
      'LOCATION:' + esc(r.pickupLocation + ', Bimini, The Bahamas'), 'DESCRIPTION:' + esc('Sample reservation from a concept preview. ' + GC.cartsLabel(r) + '. Pickup ' + GC.fmtTime(r.pickupTime) + ', return by ' + GC.fmtTime(P.returnBy(r)) + '. WhatsApp ' + GC.content().business.whatsapp + '.'),
      'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:Golf cart pickup in one hour', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  };
  P.estimateRows = function (pr) { return pr.lines.map(function (l) { return '<tr><td>' + e(l.label) + (l.proposed ? ' <span class="gp-tag">proposed extra</span>' : '') + '</td><td>' + GC.money(l.amount) + '</td></tr>'; }).join('') + '<tr class="gp-total"><td>Estimated total</td><td>' + GC.money(pr.total) + '</td></tr>'; };
  P.confirmDoc = function (r) {
    var b = GC.content().business, bal = GC.balance(r);
    return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + e(r.ref) + ' Green Carts Bimini confirmation</title><style>body{font-family:system-ui,sans-serif;max-width:640px;margin:24px auto;padding:0 18px;color:#0B2B26;line-height:1.5}h1{color:#075C43;margin-bottom:0}table{width:100%;border-collapse:collapse;margin:12px 0}td{padding:7px 0;border-bottom:1px solid #e6d7b4}td:last-child{text-align:right;font-weight:700}.box{background:#FFF7E8;border:2px solid #0B2B26;border-radius:14px;padding:14px 18px;margin:16px 0}small{color:#3d5651}.qr{width:150px}</style></head><body>' +
      '<h1>Green Carts Bimini</h1><p><small>Sample confirmation from a concept preview. Not a real reservation.</small></p><div class="box"><b style="font-size:1.4rem">' + e(r.ref) + '</b><br>' + e(r.customer.name) + '<br>' + e(GC.cartsLabel(r)) + '<br>' + GC.fmtDate(r.start, 'long') + ', ' + GC.fmtTime(r.pickupTime) + ' to ' + GC.fmtDate(r.end, 'long') + ', ' + GC.fmtTime(P.returnBy(r)) + '<br>' + e(r.pickupLocation) + '</div>' +
      '<div class="qr">' + P.qr(P.portalUrl(r.ref)) + '</div><h2>Estimate</h2><table>' + P.estimateRows(r.pricing).replace(/ class="[^"]*"/g, '') + '<tr><td>Paid</td><td>' + GC.money(GC.paidTotal(r.ref)) + '</td></tr><tr><td>Balance</td><td>' + GC.money(bal) + '</td></tr></table>' +
      '<h2>Pickup</h2><ol>' + P.pickupSteps(r).map(function (s) { return '<li>' + e(s) + '</li>'; }).join('') + '</ol><p>' + e(b.phone) + ' &nbsp; WhatsApp ' + e(b.whatsapp) + ' &nbsp; ' + e(b.email) + '</p></body></html>';
  };
  // d: reservation-shaped object (wizard state or stored reservation)
  P.waMessage = function (d, pricing) {
    var L = [], a = d.arrival || {}, carts = (d.carts || []).map(function (c) { var m = GC.model(c.modelId || c); return m ? m.name + ' (' + m.seats + ' passengers)' : ''; }).filter(Boolean);
    L.push('Hello Green Carts Bimini! I would like to reserve a golf cart.', '');
    L.push('*Name:* ' + (d.customer.name || ''), '*Guests:* ' + d.pax, '*Cart:* ' + carts.join(' + '));
    L.push('*Pickup:* ' + GC.fmtDate(d.start, 'long') + ' at ' + GC.fmtTime(d.pickupTime), '*Return:* ' + GC.fmtDate(d.end, 'long') + ' at ' + GC.fmtTime(d.returnTime));
    L.push('*Arriving by:* ' + GC.arrivalLabel(a));
    P.arrivalLines(d).forEach(function (x) { L.push('*' + x[0] + ':* ' + x[1]); });
    if (d.pickupLocation) L.push('*Pickup location:* ' + d.pickupLocation);
    var ex = (d.extras || []).map(function (id) { var x = GC.content().extras.filter(function (q) { return q.id === id; })[0]; return x ? x.name : ''; }).filter(Boolean);
    if (ex.length) L.push('*Extras:* ' + ex.join(', '));
    if (pricing) L.push('*Website estimate:* ' + GC.money(pricing.total) + ' for ' + pricing.days + (pricing.days === 1 ? ' day' : ' days'));
    L.push('', '*Phone:* ' + (d.customer.phone || ''), '*Email:* ' + (d.customer.email || ''));
    if (d.notes) L.push('*Requests:* ' + d.notes);
    L.push('', 'I confirm the driver is 18 or older with a valid license. Please let me know how to pay to confirm. Thank you!');
    return L.join('\n');
  };
  window.GCP = P;
})();
