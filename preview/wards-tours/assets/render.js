/* Ward's Tours concept: shared rendering.
   The same functions draw the pages at build time (Node) and redraw them in the browser
   when the content changes, so the dashboard and the website can never drift apart.
   Content comes in as plain data (see content/site-content.json). No design lives in the content. */
(function (root) {
  var isNode = typeof module !== 'undefined' && typeof window === 'undefined';
  var A = isNode ? require('./art.js') : root.WTA;
  var GEO = isNode ? require('../gen/geo.js') : root.WT_GEO;
  var R = { blobUrls: {}, images: isNode ? {} : (root.WT_IMAGES || {}) };
  var esc = R.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var paras = R.paras = function (s) { return String(s || '').split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean); };
  R.setImages = function (m) { R.images = m; };

  /* ---------- photos ---------- */
  R.photo = function (content, id) {
    if (R.images[id]) return R.images[id];
    var u = (content.uploads || []).filter(function (x) { return x.id === id; })[0];
    if (u) return { id: id, src: R.blobUrls[id] || '', sm: R.blobUrls[id] || '', w: u.w, h: u.h, smw: u.w, alt: u.alt || '', credit: 'Uploaded in this demo', source: 'upload' };
    return null;
  };
  R.img = function (content, ref, o) {
    o = o || {}; if (typeof ref === 'string') ref = { id: ref };
    ref = ref || {}; var m = R.photo(content, ref.id);
    if (!m) return '<span class="ph ph-missing' + (o.cls ? ' ' + o.cls : '') + '"' + (o.attr ? ' ' + o.attr : '') + '></span>';
    var pos = ref.pos || m.focal || '50% 50%';
    var up = m.source === 'upload';
    var srcset = up || o.small ? '' : ' srcset="' + m.sm + ' ' + m.smw + 'w, ' + m.src + ' ' + m.w + 'w" sizes="' + (o.sizes || '(max-width:760px) 100vw, 50vw') + '"';
    return '<img class="ph' + (o.cls ? ' ' + o.cls : '') + (ref.mpos ? ' has-mpos' : '') + '" src="' + (o.small ? m.sm : m.src) + '"' + srcset + ' alt="' + esc(o.alt != null ? o.alt : m.alt) + '" width="' + m.w + '" height="' + m.h + '"' +
      (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" style="--pos:' + esc(pos) + (ref.mpos ? ';--mpos:' + esc(ref.mpos) : '') + '"' + (o.attr ? ' ' + o.attr : '') + '>';
  };

  /* ---------- content paths: one way to read or change any editable thing ----------
     text:KEY | set:FIELD | pickup:FIELD | tour:ID:FIELD | dest:ID:FIELD | faq:ID:q|a | tfaq:ID:q|a
     photos -> slot:KEY | tour:ID:cover | dest:ID */
  function byId(list, id) { return (list || []).filter(function (x) { return x.id === id; })[0]; }
  R.byId = byId;
  R.get = function (c, path) {
    var p = path.split(':');
    if (p[0] === 'text') return c.text[p.slice(1).join(':')];
    if (p[0] === 'set') return c.settings[p[1]];
    if (p[0] === 'pickup') return c.pickup[p[1]];
    if (p[0] === 'tour') { var t = byId(c.tours, p[1]); return t ? t[p[2]] : ''; }
    if (p[0] === 'dest') { var d = byId(c.destinations, p[1]); return d ? d[p[2]] : ''; }
    if (p[0] === 'faq') { var f = byId(c.faqs, p[1]); return f ? f[p[2]] : ''; }
    if (p[0] === 'tfaq') { var g = byId(c.transferFaqs, p[1]); return g ? g[p[2]] : ''; }
    return '';
  };
  R.set = function (c, path, v) {
    var p = path.split(':');
    if (p[0] === 'text') c.text[p.slice(1).join(':')] = v;
    else if (p[0] === 'set') { c.settings[p[1]] = v; if (p[1] === 'phone') c.settings.phoneHref = 'tel:+' + v.replace(/\D/g, ''); }
    else if (p[0] === 'pickup') c.pickup[p[1]] = v;
    else if (p[0] === 'tour') { var t = byId(c.tours, p[1]); if (t) t[p[2]] = v; }
    else if (p[0] === 'dest') { var d = byId(c.destinations, p[1]); if (d) d[p[2]] = v; }
    else if (p[0] === 'faq') { var f = byId(c.faqs, p[1]); if (f) f[p[2]] = v; }
    else if (p[0] === 'tfaq') { var g = byId(c.transferFaqs, p[1]); if (g) g[p[2]] = v; }
    return c;
  };
  R.getPhoto = function (c, path) {
    var p = path.split(':');
    if (p[0] === 'slot') return c.photos[p.slice(1).join(':')];
    if (p[0] === 'tour') { var t = byId(c.tours, p[1]); return t ? t.cover : null; }
    if (p[0] === 'dest') { var d = byId(c.destinations, p[1]); return d ? { id: d.photo, pos: d.pos || '', mpos: '' } : null; }
    return null;
  };
  R.setPhoto = function (c, path, ref) {
    var p = path.split(':');
    if (p[0] === 'slot') c.photos[p.slice(1).join(':')] = ref;
    else if (p[0] === 'tour') { var t = byId(c.tours, p[1]); if (t) { t.cover = ref; if (t.photos.indexOf(ref.id) < 0) t.photos.unshift(ref.id); } }
    else if (p[0] === 'dest') { var d = byId(c.destinations, p[1]); if (d) { d.photo = ref.id; d.pos = ref.pos; } }
    return c;
  };
  /* Friendly name for a path, used by the editor panel. */
  R.label = function (c, path, schema) {
    var p = path.split(':');
    if (p[0] === 'text') return ((schema.labels[p.slice(1).join(':')] || {}).label) || 'Text';
    if (p[0] === 'slot') return ((schema.slotLabels[p.slice(1).join(':')] || {}).label) || 'Photo';
    if (p[0] === 'set') return ({ phone: 'Phone number', email: 'Email address', address1: 'Address, first line', address2: 'Address, second line' })[p[1]] || 'Contact detail';
    if (p[0] === 'pickup') return ({ hotel: 'Hotel pickup', port: 'Cruise port pickup', airport: 'Airport pickup', other: 'Villas and other places', luggage: 'Luggage', wait: 'Waiting time', delay: 'If you are delayed' })[p[1]] || 'Pickup information';
    if (p[0] === 'tour') { var t = byId(c.tours, p[1]) || {}; return (t.name || 'Tour') + ': ' + ({ name: 'tour name', short: 'short description', full: 'full description', duration: 'duration', price: 'display price', cover: 'cover photo', info: 'additional information' })[p[2]]; }
    if (p[0] === 'dest') { var d = byId(c.destinations, p[1]) || {}; return (d.name || 'Place') + ': ' + (p[2] ? ({ blurb: 'description', visit: 'suggested visit', name: 'name' })[p[2]] : 'photo'); }
    if (p[0] === 'faq' || p[0] === 'tfaq') return p[2] === 'q' ? 'Question' : 'Answer';
    return 'Content';
  };
  var ed = R.ed = function (path) { return ' data-edit="' + path + '"'; };
  var edp = R.edp = function (path) { return 'data-photo="' + path + '"'; };

  /* ---------- tours ---------- */
  R.KIND = { half: 'Half day', full: 'Full day', custom: 'Custom' };
  R.tours = function (c, withDrafts) { return (c.tours || []).filter(function (t) { return t.status === 'published' || (withDrafts && t.status === 'draft'); }); };
  R.tourUrl = function (t, q) { return 'tour.html?t=' + encodeURIComponent(t.slug) + (q || ''); };
  R.slug = function (s) { return String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'tour'; };
  R.bookAttrs = function (t, c) {
    if (t.inquiryOnly || !t.bookingUrl) return { href: 'contact.html?tour=' + encodeURIComponent(t.name), label: 'Ask about this tour', ext: false };
    return { href: t.bookingUrl, label: 'Book Now', ext: true };
  };
  function bookBtn(t, c, cls) { var b = R.bookAttrs(t, c); return '<a class="btn ' + (cls || 'btn-gold') + '" href="' + esc(b.href) + '"' + (b.ext ? ' target="_blank" rel="noopener" data-book' : '') + '>' + b.label + (b.ext ? '<span class="sr"> (opens Ward’s booking page in a new tab)</span>' : '') + '</a>'; }
  R.bookBtn = bookBtn;
  function destName(c, id) { var d = byId(c.destinations, id); return d ? d.name : (c.places[id] ? c.places[id].short : id); }
  R.destName = destName;

  /* ---------- map ---------- */
  var P = GEO.proj;
  R.proj = function (lat, lon) { return [P.px + (lon - P.lon0) * P.kx * P.s, P.py + (P.lat1 - lat) * P.s]; };
  R.unproj = function (x, y) { return [P.lat1 - (y - P.py) / P.s, P.lon0 + (x - P.px) / (P.kx * P.s)]; };
  R.nodePos = function (c, id) {
    var d = byId(c.destinations, id) || c.places[id]; if (!d) return null;
    var xy = R.proj(d.lat, d.lon); if (d.nudge) { xy[0] += d.nudge[0]; xy[1] += d.nudge[1]; } return xy;
  };
  /* Road-following line through a list of stops. Falls back to a straight hop where no road data exists. */
  R.route = function (c, ids) {
    var pts = [], km = 0, known = true;
    for (var i = 0; i < ids.length - 1; i++) {
      var a = ids[i], b = ids[i + 1]; if (a === b) continue;
      var r = GEO.routes[a + '|' + b], rev = false; if (!r) { r = GEO.routes[b + '|' + a]; rev = true; }
      var seg = [], pa = R.nodePos(c, a), pb = R.nodePos(c, b); if (!pa || !pb) continue;
      if (r) { for (var k = 0; k < r.p.length; k += 2) seg.push([r.p[k], r.p[k + 1]]); if (rev) seg.reverse(); km += r.km; seg.unshift(pa); seg.push(pb); }
      else { known = false; seg = [pa, pb]; var ll1 = byId(c.destinations, a) || c.places[a], ll2 = byId(c.destinations, b) || c.places[b]; km += Math.hypot((ll1.lat - ll2.lat) * 111, (ll1.lon - ll2.lon) * 108) * 1.4; }
      if (pts.length) seg.shift(); pts = pts.concat(seg);
    }
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('');
    return { d: d, km: Math.round(km), pts: pts, known: known };
  };
  var LAB = { 'animal-flower-cave': ['l', -2], 'north-point': ['r', -2], 'st-nicholas-abbey': ['l', -3], 'wildlife-reserve': ['l', 7], 'cherry-tree-hill': ['r', -5], 'morgan-lewis-windmill': ['r', 9], 'speightstown': ['l', 0], 'holetown': ['l', 0], 'harrisons-cave': ['l', 0], 'huntes-gardens': ['r', 0], 'bathsheba': ['r', 0], 'bridgetown': ['l', 0], 'carlisle-bay': ['l', 6], 'garrison': ['r', 9], 'oistins': ['b', 0], 'crane-beach': ['r', 0] };
  R.mapSvg = function (c, o) {
    o = o || {}; var id = o.id || 'map'; var stops = o.stops || []; var rt = stops.length > 1 ? R.route(c, stops) : { d: '', km: 0 };
    var s = '<svg class="imap' + (o.mini ? ' imap-mini' : '') + '" id="' + id + '" viewBox="' + GEO.vb.join(' ') + '" role="group" aria-label="Illustrated map of Barbados showing places to visit">';
    // sea
    s += '<rect class="sea-bg" width="720" height="810" rx="18"/><g class="sea-ticks" fill="none" stroke-linecap="round">';
    [[560, 120], [610, 250], [650, 420], [590, 520], [640, 700], [470, 760], [300, 770], [60, 140], [40, 330], [70, 560], [50, 740], [330, 30], [520, 40], [180, 760]].forEach(function (p, i) { s += '<path d="M' + p[0] + ' ' + p[1] + 'q7-5 14 0t14 0' + (i % 2 ? 'M' + (p[0] + 10) + ' ' + (p[1] + 11) + 'q7-5 14 0t14 0' : '') + '"/>'; });
    s += '</g><text class="sea-name" x="628" y="330" transform="rotate(78 628 330)" text-anchor="middle">Atlantic Ocean</text><text class="sea-name" x="56" y="470" transform="rotate(-84 56 470)" text-anchor="middle">Caribbean Sea</text>';
    s += '<g transform="translate(640 96)">' + A.compassShape() + '</g><text class="coords" x="24" y="792">13°10′ N &#160; 59°32′ W &#160;·&#160; Barbados, West Indies</text>';
    // island
    s += '<path class="isle-shadow" d="' + GEO.outline + '" transform="translate(5 7)"/><path class="isle" d="' + GEO.outline + '"/><g class="parishes">';
    GEO.parishes.forEach(function (p) { s += '<path d="' + p.d + '"/>'; });
    s += '</g>';
    if (!o.mini) { s += '<g class="parish-names">'; GEO.parishes.forEach(function (p) { s += '<text x="' + p.c[0] + '" y="' + p.c[1] + '" text-anchor="middle">' + esc(p.name.replace('Saint ', 'St. ')) + '</text>'; }); s += '</g>'; }
    // route
    s += '<path class="route-under" d="' + rt.d + '"/><path class="route" d="' + rt.d + '" pathLength="1"/>';
    // airport and cruise terminal
    var ap = R.nodePos(c, 'airport'), cp = R.nodePos(c, 'cruise-port');
    s += '<g class="poi" transform="translate(' + ap[0].toFixed(1) + ' ' + ap[1].toFixed(1) + ')" data-place="airport"><circle r="11"/><g transform="translate(-8 -8) scale(.68)" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + A.icons.plane + '</g>' + (o.mini ? '' : '<text class="lbl" x="15" y="4">Airport (BGI)</text>') + '</g>';
    s += '<g class="poi" transform="translate(' + cp[0].toFixed(1) + ' ' + cp[1].toFixed(1) + ')" data-place="cruise-port"><circle r="11"/><g transform="translate(-8 -8) scale(.68)" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + A.icons.ship + '</g>' + (o.mini ? '' : '<text class="lbl" x="-15" y="-9" text-anchor="end">Cruise terminal</text>') + '</g>';
    // destination markers
    s += '<g class="markers">';
    (c.destinations || []).forEach(function (d) {
      if (d.hidden) return; var xy = R.nodePos(c, d.id); var n = stops.indexOf(d.id);
      var lab = o.mini ? [xy[0] > 400 ? 'l' : 'r', 0] : (LAB[d.id] || [xy[0] < 300 ? 'l' : 'r', 0]); var lx = lab[0] === 'l' ? -13 : lab[0] === 'r' ? 13 : 0, ly = lab[0] === 'b' ? 22 : 4 + lab[1];
      s += '<g class="mk' + (n >= 0 ? ' on' : '') + '" data-dest="' + d.id + '" data-cats="' + esc(d.cats.join('|')) + '" transform="translate(' + xy[0].toFixed(1) + ' ' + xy[1].toFixed(1) + ')" tabindex="0" role="button" aria-label="' + esc(d.name + ', ' + d.parish) + '"><circle class="hit" r="17"/><circle class="ring" r="11"/><circle class="dot" r="6.5"/><text class="num" y="3.6" text-anchor="middle">' + (n >= 0 ? n + 1 : '') + '</text>' +
        '<text class="lbl" x="' + lx + '" y="' + ly + '" text-anchor="' + (lab[0] === 'l' ? 'end' : lab[0] === 'r' ? 'start' : 'middle') + '">' + esc(d.name) + '</text></g>';
    });
    s += '</g><g class="map-van" style="display:none"><g transform="translate(-17 -17) scale(.5)">' + A.vanShape('#FFFFFF') + '</g></g></svg>';
    return s;
  };

  /* ---------- blocks: every repeating part of the site ---------- */
  var B = R.blocks = {};
  function ticks(list, cls) { return '<ul class="ticks ' + (cls || '') + '">' + (list || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function stopsList(c, t, o) {
    o = o || {};
    return '<ol class="stops">' + t.stops.map(function (s, i) {
      var d = byId(c.destinations, s.dest) || { name: s.dest, parish: '' };
      return '<li><span class="stop-n" aria-hidden="true">' + (i + 1) + '</span><div><strong>' + esc(d.name) + '</strong>' + (o.detail && d.parish ? '<span class="stop-p">' + esc(d.parish) + '</span>' : '') + (s.note ? '<p>' + esc(s.note) + '</p>' : '') +
        (o.detail ? '<p class="stop-meta">' + (s.time ? 'Suggested stop: ' + esc(s.time) : '') + (d.fee ? (s.time ? ' · ' : '') + 'Admission paid on the day' : '') + '</p>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  R.tourStops = function (t) { return t.stops.map(function (s) { return s.dest; }); };

  /* How much time do you have? */
  B.chooser = function (c) {
    var kinds = ['half', 'full', 'custom'], subs = { half: 'About 3 to 4 hours', full: 'About 5 to 6 hours', custom: 'You choose the stops' };
    var picks = kinds.map(function (k) { return R.tours(c).filter(function (t) { return t.kind === k; })[0]; });
    var first = picks.filter(Boolean)[0];
    var h = '<div class="chooser" data-chooser><div class="signs" role="tablist" aria-label="Choose how long you have">';
    kinds.forEach(function (k, i) { if (!picks[i]) return; h += '<button class="sign sign-' + k + '" role="tab" id="tab-' + k + '" aria-controls="pan-' + k + '" aria-selected="' + (picks[i] === first) + '" data-kind="' + k + '"><span class="sign-t">' + R.KIND[k] + (k === 'custom' ? ' tour' : '') + '</span><span class="sign-s">' + subs[k] + '</span></button>'; });
    h += '</div><div class="chooser-body"><div class="chooser-panels">';
    kinds.forEach(function (k, i) {
      var t = picks[i]; if (!t) return;
      h += '<section class="chooser-panel" role="tabpanel" id="pan-' + k + '" aria-labelledby="tab-' + k + '" data-kind="' + k + '" data-stops="' + R.tourStops(t).join(',') + '"' + (t === first ? '' : ' hidden') + '>' +
        '<div class="chooser-photo">' + R.img(c, t.cover, { attr: edp('tour:' + t.id + ':cover'), sizes: '(max-width:900px) 100vw, 38vw' }) + '<span class="chooser-dur">' + A.icon('clock', 16) + esc(t.duration) + '</span></div>' +
        '<div class="chooser-text"><h3' + ed('tour:' + t.id + ':name') + '>' + esc(t.name) + '</h3><p class="chooser-short"' + ed('tour:' + t.id + ':short') + '>' + esc(t.short) + '</p>' +
        '<div class="chooser-cols"><div><h4>Sample route <span class="tagline">ideas, not a fixed plan</span></h4>' + stopsList(c, t) + '</div>' +
        '<div><h4>Always included <span class="tagline">confirmed with every booking</span></h4>' + ticks(t.included.slice(0, 4)) + '<p class="chooser-pick">' + A.icon('pin', 16) + 'Pickup at your hotel, villa, the cruise port or the airport.</p></div></div>' +
        '<div class="btn-row"><a class="btn btn-line" href="' + R.tourUrl(t) + '">View Tour</a>' + bookBtn(t, c) + '</div></div></section>';
    });
    h += '</div><div class="chooser-map"><div class="map-frame">' + R.mapSvg(c, { id: 'chooser-map', stops: first ? R.tourStops(first) : [], mini: true }) + '</div><p class="map-cap"><span data-km></span>Illustrated map. Routes follow main roads to show the shape of the day; your guide chooses the way on the day.</p></div></div></div>';
    return h;
  };

  function tourCard(c, t, o) {
    o = o || {};
    return '<article class="tcard" data-tour="' + t.id + '" data-kind="' + t.kind + '" data-search="' + esc((t.name + ' ' + t.short + ' ' + t.stops.map(function (s) { return destName(c, s.dest); }).join(' ')).toLowerCase()) + '">' +
      '<a class="tcard-photo" href="' + R.tourUrl(t) + '" tabindex="-1" aria-hidden="true">' + R.img(c, t.cover, { attr: edp('tour:' + t.id + ':cover'), sizes: '(max-width:760px) 100vw, 33vw', alt: '' }) + '<span class="kind kind-' + t.kind + '">' + R.KIND[t.kind] + '</span></a>' +
      '<div class="tcard-body"><p class="tcard-meta">' + A.icon('clock', 15) + '<span' + ed('tour:' + t.id + ':duration') + '>' + esc(t.duration) + '</span>' + (t.price ? '<span class="tcard-price"' + ed('tour:' + t.id + ':price') + '>' + esc(t.price) + '</span>' : '') + '</p>' +
      '<h3><a href="' + R.tourUrl(t) + '"' + ed('tour:' + t.id + ':name') + '>' + esc(t.name) + '</a></h3><p' + ed('tour:' + t.id + ':short') + '>' + esc(t.short) + '</p>' +
      (o.stops ? '<p class="tcard-stops">' + t.stops.map(function (s) { return '<span>' + esc(destName(c, s.dest)) + '</span>'; }).join('') + '</p>' : '') +
      '<div class="btn-row"><a class="btn btn-line" href="' + R.tourUrl(t) + '">View Tour</a>' + bookBtn(t, c) + '</div></div></article>';
  }
  B['tours-featured'] = function (c) {
    var list = R.tours(c).filter(function (t) { return t.featured; }); if (!list.length) list = R.tours(c).slice(0, 3);
    return '<div class="tgrid">' + list.slice(0, 6).map(function (t) { return tourCard(c, t); }).join('') + '</div>';
  };
  B['tours-all'] = function (c) {
    var list = R.tours(c);
    return '<div class="tgrid tgrid-all">' + list.map(function (t) { return tourCard(c, t, { stops: true }); }).join('') + '</div><p class="empty" data-empty hidden>No tours match that search. Try another word, or <a href="plan.html">build your own day</a>.</p>';
  };

  B.pickup = function (c) {
    var p = c.pickup, row = function (ic, title, key) { return p[key] ? '<div class="pick"><span class="pick-ic">' + A.icon(ic, 22) + '</span><div><h4>' + title + '</h4><p' + ed('pickup:' + key) + '>' + esc(p[key]) + '</p></div></div>' : ''; };
    return '<div class="picks">' + row('home', 'Hotels', 'hotel') + row('ship', 'Cruise port', 'port') + row('plane', 'Airport', 'airport') + row('pin', 'Villas and other places', 'other') + row('bag', 'Luggage', 'luggage') + row('clock', 'Waiting time', 'wait') + '</div>' + (p.delay ? '<p class="pick-delay"' + ed('pickup:delay') + '>' + esc(p.delay) + '</p>' : '');
  };
  B['pickup-short'] = function (c) {
    var p = c.pickup, row = function (ic, title, key) { return p[key] ? '<div class="pick"><span class="pick-ic">' + A.icon(ic, 22) + '</span><div><h4>' + title + '</h4><p' + ed('pickup:' + key) + '>' + esc(p[key]) + '</p></div></div>' : ''; };
    return '<div class="picks picks-2">' + row('home', 'Hotels', 'hotel') + row('ship', 'Cruise port', 'port') + row('plane', 'Airport', 'airport') + row('pin', 'Villas and other places', 'other') + '</div>';
  };

  function faqList(list, kind) {
    return '<div class="faqs">' + (list || []).map(function (f) { return '<details class="faq"><summary><span' + ed(kind + ':' + f.id + ':q') + '>' + esc(f.q) + '</span></summary><div class="faq-a"><p' + ed(kind + ':' + f.id + ':a') + '>' + esc(f.a) + '</p></div></details>'; }).join('') + '</div>';
  }
  B.faq = function (c) { return faqList(c.faqs, 'faq'); };
  B['faq-transfers'] = function (c) { return faqList(c.transferFaqs, 'tfaq'); };

  function reviewCard(r, long) {
    var t = r.text, cut = !long && t.length > 300; if (cut) t = t.slice(0, t.lastIndexOf(' ', 290)) + '…';
    return '<figure class="rev"><div class="rev-stars" role="img" aria-label="5 out of 5">' + [1, 2, 3, 4, 5].map(function () { return A.icon('star', 15); }).join('') + '</div>' + (r.title ? '<h3>' + esc(r.title) + '</h3>' : '') + '<blockquote><p>' + esc(t) + '</p></blockquote><figcaption><strong>' + esc(r.name) + '</strong><span>Posted on ' + esc(r.source) + '</span></figcaption></figure>';
  }
  B['reviews-home'] = function (c) {
    var list = c.reviews.filter(function (r) { return r.featured && !r.hidden; }).slice(0, 6);
    return '<div class="revs" data-swipe>' + list.map(function (r) { return reviewCard(r); }).join('') + '</div>';
  };
  B['reviews-all'] = function (c) { return '<div class="revs revs-all">' + c.reviews.filter(function (r) { return !r.hidden; }).map(function (r) { return reviewCard(r, true); }).join('') + '</div>'; };
  B['review-summary'] = function (c) {
    var s = c.reviewSummary;
    return '<div class="rsum"><a href="' + esc(c.settings.tripadvisor) + '" target="_blank" rel="noopener"><strong>Tripadvisor</strong><span>' + esc(s.tripadvisor) + '</span></a><a href="' + esc(c.settings.googleReview) + '" target="_blank" rel="noopener"><strong>Google</strong><span>' + esc(s.google) + '</span></a><p>' + esc(s.checked) + '</p></div>';
  };

  B.gallery = function (c) {
    return '<div class="gal" data-swipe tabindex="0" aria-label="Photo gallery. Swipe or scroll sideways.">' + (c.gallery || []).map(function (id, i) {
      var m = R.photo(c, id); if (!m) return '';
      return '<figure class="gal-i gal-' + (i % 4) + '"><button class="gal-b" data-zoom="' + id + '" aria-label="View larger: ' + esc(m.alt) + '">' + R.img(c, id, { sizes: '(max-width:760px) 78vw, 30vw', small: true }) + '</button></figure>';
    }).join('') + '</div>';
  };

  B.values = function (c) { return '<ul class="values">' + (c.values || []).map(function (v) { return '<li><strong>' + esc(v[0]) + '</strong><span>' + esc(v[1]) + '</span></li>'; }).join('') + '</ul>'; };

  B['contact-lines'] = function (c) {
    var s = c.settings;
    return '<ul class="clines"><li>' + A.icon('wa', 22) + '<a href="' + esc(s.whatsapp) + '" target="_blank" rel="noopener">Message us on WhatsApp</a></li><li>' + A.icon('phone', 22) + '<a href="' + esc(s.phoneHref) + '"' + ed('set:phone') + '>' + esc(s.phone) + '</a></li><li>' + A.icon('mail', 22) + '<a href="mailto:' + esc(s.email) + '"' + ed('set:email') + '>' + esc(s.email) + '</a></li><li>' + A.icon('pin', 22) + '<span><span' + ed('set:address1') + '>' + esc(s.address1) + '</span><br><span' + ed('set:address2') + '>' + esc(s.address2) + '</span></span></li></ul>';
  };

  B['map-home'] = function (c) { return '<div class="map-frame">' + R.mapSvg(c, { id: 'home-map' }) + '</div>'; };
  B['map-explore'] = function (c) { return '<div class="map-frame">' + R.mapSvg(c, { id: 'explore-map' }) + '</div>'; };
  B['dest-cards'] = function (c) {
    return '<div class="dcards">' + c.destinations.filter(function (d) { return !d.hidden; }).map(function (d) {
      return '<article class="dcard" data-dest="' + d.id + '" data-cats="' + esc(d.cats.join('|')) + '"><button class="dcard-photo" data-open-dest="' + d.id + '" aria-label="Show ' + esc(d.name) + ' on the map">' + R.img(c, { id: d.photo, pos: d.pos }, { attr: edp('dest:' + d.id), small: true, alt: '' }) + '</button><div><h3' + ed('dest:' + d.id + ':name') + '>' + esc(d.name) + '</h3><p class="dcard-par">' + esc(d.parish) + '</p><p' + ed('dest:' + d.id + ':blurb') + '>' + esc(d.blurb) + '</p><button class="link-btn" data-add-dest="' + d.id + '">' + A.icon('plus', 16) + '<span>Add to My Adventure</span></button></div></article>';
    }).join('') + '</div>';
  };
  /* The panel that opens when a marker is chosen. */
  R.destPanel = function (c, id, inPlan) {
    var d = byId(c.destinations, id); if (!d) return '';
    return '<div class="dp-photo">' + R.img(c, { id: d.photo, pos: d.pos }, { sizes: '(max-width:760px) 100vw, 420px' }) + '</div><div class="dp-body"><p class="dp-par">' + A.icon('pin', 15) + esc(d.parish) + ', Barbados</p><h3>' + esc(d.name) + '</h3><p>' + esc(d.blurb) + '</p>' +
      '<dl class="dp-facts"><div><dt>Suggested visit</dt><dd>' + esc(d.visit) + '</dd></div><div><dt>Good for</dt><dd>' + esc(d.cats.join(', ')) + '</dd></div></dl>' +
      (d.fee ? '<p class="dp-note">Admission is paid at the attraction on the day and is not part of the tour price.</p>' : '') +
      '<p class="dp-note">Visit times are planning suggestions. Your guide sets the pace on the day.</p>' +
      '<div class="btn-row"><button class="btn btn-gold" data-add-dest="' + d.id + '">' + (inPlan ? A.icon('check', 18) + 'Added to My Adventure' : A.icon('plus', 18) + 'Add to My Adventure') + '</button></div></div>';
  };

  /* A full tour page. */
  B['tour-detail'] = function (c, o) {
    o = o || {}; var t = (c.tours || []).filter(function (x) { return x.slug === o.slug || x.id === o.slug; })[0];
    if (!t || (t.status !== 'published' && !o.preview)) return '<section class="sec"><div class="wrap narrow center"><h1>We could not find that tour.</h1><p>It may have been renamed or removed. See all the current tours instead.</p><p><a class="btn btn-gold" href="tours.html">See all private tours</a></p></div></section>';
    var st = R.tourStops(t), rt = R.route(c, st), b = R.bookAttrs(t, c);
    var h = '<section class="thero"><div class="thero-photo">' + R.img(c, t.cover, { attr: edp('tour:' + t.id + ':cover'), eager: true, sizes: '100vw' }) + '</div><div class="wrap thero-in"><p class="crumbs"><a href="tours.html">Private tours</a> <span aria-hidden="true">/</span> ' + R.KIND[t.kind] + (t.status === 'draft' ? ' <span class="draft-flag">Draft preview, not published</span>' : '') + '</p><h1' + ed('tour:' + t.id + ':name') + '>' + esc(t.name) + '</h1>' +
      '<p class="thero-meta"><span>' + A.icon('clock', 18) + '<span' + ed('tour:' + t.id + ':duration') + '>' + esc(t.duration) + '</span></span><span>' + A.icon('users', 18) + 'Private: only your group</span>' + (t.price ? '<span>' + A.icon('card', 18) + '<span' + ed('tour:' + t.id + ':price') + '>' + esc(t.price) + '</span></span>' : '') + '</p></div></section>';
    h += '<section class="sec tbody"><div class="wrap tlayout"><div class="tmain"><p class="lead"' + ed('tour:' + t.id + ':short') + '>' + esc(t.short) + '</p><div class="prose"' + ed('tour:' + t.id + ':full') + '>' + paras(t.full).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>';
    if (t.stops.length) h += '<h2>The route</h2><p class="sample-note">' + A.icon('route', 18) + '<span><strong>Sample route.</strong> These stops are suggestions to show the shape of the day. Your guide confirms the final plan with you.</span></p><div class="troute"><div>' + stopsList(c, t, { detail: true }) + '</div><div class="troute-map"><div class="map-frame">' + R.mapSvg(c, { id: 'tour-map', stops: st, mini: true }) + '</div><p class="map-cap">' + (rt.km ? 'Roughly ' + rt.km + ' km between these stops by road, before pickup and drop-off. ' : '') + 'Illustrated map, not driving directions.</p></div></div>';
    h += '<div class="incl"><div><h2>What’s included</h2><p class="tagline">Confirmed with every booking of this tour.</p>' + ticks(t.included) + '</div>' + (t.excluded && t.excluded.length ? '<div><h2>Not included</h2>' + ticks(t.excluded, 'ticks-x') + '</div>' : '') + (t.bring && t.bring.length ? '<div><h2>What to bring</h2>' + ticks(t.bring, 'ticks-dot') + '</div>' : '') + '</div>';
    h += '<h2>Pickup</h2>' + B['pickup-short'](c) + (t.pickupNote ? '<p class="prose">' + esc(t.pickupNote) + '</p>' : '');
    if (t.info) h += '<h2>Good to know</h2><p class="prose"' + ed('tour:' + t.id + ':info') + '>' + esc(t.info) + '</p>';
    if (t.photos && t.photos.length > 1) h += '<h2>Photos</h2><div class="gal gal-tour" data-swipe tabindex="0" aria-label="Tour photos. Swipe or scroll sideways.">' + t.photos.map(function (id) { var m = R.photo(c, id); return m ? '<figure class="gal-i"><button class="gal-b" data-zoom="' + id + '" aria-label="View larger: ' + esc(m.alt) + '">' + R.img(c, id, { small: true, sizes: '(max-width:760px) 78vw, 300px' }) + '</button></figure>' : ''; }).join('') + '</div>';
    h += '</div><aside class="tbook" aria-label="Book this tour"><div class="tbook-card">' + A.stamp('BARBADOS', 'PRIVATE TOUR', { cls: 'tbook-stamp', color: '#003F87', id: 'tb' }) + '<p class="tbook-k">' + R.KIND[t.kind] + ' private tour</p><p class="tbook-d">' + esc(t.duration) + '</p>' + (t.price ? '<p class="tbook-p">' + esc(t.price) + '<small>See the live price for your date on the booking page.</small></p>' : '') +
      '<a class="btn btn-gold btn-block" href="' + esc(b.href) + '"' + (b.ext ? ' target="_blank" rel="noopener" data-book' : '') + '>' + b.label + '</a>' + (b.ext ? '<p class="tbook-n">You will continue to Ward’s secure booking page to choose a date and pay.</p>' : '<p class="tbook-n">This tour is arranged by message. Tell us your dates and group size and we will reply.</p>') +
      '<a class="btn btn-line btn-block" href="' + esc(c.settings.whatsapp) + '" target="_blank" rel="noopener">' + A.icon('wa', 18) + 'Ask on WhatsApp</a><a class="tbook-plan" href="plan.html?from=' + encodeURIComponent(t.id) + '">Change the stops in the day planner</a></div></aside></div></section>';
    var others = R.tours(c).filter(function (x) { return x.id !== t.id; }).slice(0, 3);
    if (others.length) h += '<section class="sec sec-ivory2"><div class="wrap"><h2 class="h2">More private tours</h2><div class="tgrid">' + others.map(function (x) { return tourCard(c, x); }).join('') + '</div></div></section>';
    return h;
  };

  /* Footer details that depend on settings */
  B['foot-contact'] = function (c) {
    var s = c.settings;
    return '<ul><li><a href="' + esc(s.phoneHref) + '">' + esc(s.phone) + '</a></li><li><a href="mailto:' + esc(s.email) + '" class="brk">' + esc(s.email) + '</a></li><li>' + esc(s.address1) + '<br>' + esc(s.address2) + '</li></ul>';
  };
  B['foot-tours'] = function (c) { return '<ul>' + R.tours(c).slice(0, 6).map(function (t) { return '<li><a href="' + R.tourUrl(t) + '">' + esc(t.name) + '</a></li>'; }).join('') + '</ul>'; };

  root.WTR = R;
  if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
