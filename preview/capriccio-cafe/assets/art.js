/* Capriccio Cafe concept: hand-drawn illustration set (inline SVG, no image requests). */
(function () {
  'use strict';
  var uidN = 0;
  var INK = 'var(--ink, #2a1a13)';

  /* one wobble filter per page so every line looks drawn by hand */
  function defs() {
    if (document.getElementById('art-defs')) return;
    var d = document.createElement('div');
    d.id = 'art-defs'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = '<svg width="0" height="0"><filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/></filter>' +
      '<filter id="ink-lg" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter></svg>';
    document.body.appendChild(d);
  }

  var LAYER = {
    espresso: { fill: '#3b2014', label: 'Espresso' },
    crema: { fill: '#b98248', label: 'Crema' },
    milk: { fill: '#ead9bd', label: 'Steamed milk' },
    foam: { fill: '#fbf5e9', label: 'Milk foam' },
    water: { fill: '#8f5f3c', label: 'Water' },
    coffee: { fill: '#4a2a1a', label: 'Brewed coffee' },
    nutella: { fill: '#6a3b22', label: 'Nutella' }
  };
  /* bottom to top; numbers are share of the cup, drawn for clarity and not to scale */
  var DRINKS = {
    espresso: { name: 'Espresso', size: 's', layers: [['espresso', 34], ['crema', 8]] },
    doppio: { name: 'Doppio', size: 's', layers: [['espresso', 62], ['crema', 9]] },
    conpanna: { name: 'Espresso con Panna', size: 's', layers: [['espresso', 58], ['crema', 8]], top: 'cream' },
    macchiato: { name: 'Espresso Macchiato', size: 's', layers: [['espresso', 58], ['crema', 6], ['foam', 16]] },
    nutella: { name: 'Nutella Doppio', size: 's', layers: [['nutella', 20], ['espresso', 50], ['crema', 8]] },
    cappuccino: { name: 'Cappuccino', size: 'm', layers: [['espresso', 24], ['milk', 30], ['foam', 38]] },
    latte: { name: 'Latte', size: 'l', layers: [['espresso', 18], ['milk', 60], ['foam', 12]] },
    long: { name: 'Long Italian', size: 'm', layers: [['espresso', 30], ['water', 56], ['crema', 5]] },
    aulait: { name: 'Café au Lait', size: 'l', layers: [['coffee', 46], ['milk', 44]] }
  };
  var CUPS = {
    s: { w: 78, h: 62, y: 96 },
    m: { w: 112, h: 78, y: 80 },
    l: { w: 104, h: 104, y: 54 }
  };

  /* cup(type, {labels, steam}) -> SVG string, 240 x 200 viewBox */
  function cup(type, o) {
    o = o || {};
    var d = DRINKS[type] || DRINKS.espresso, c = CUPS[d.size], id = 'cup' + (++uidN);
    var cx = 108, top = c.y, bot = c.y + c.h, hw = c.w / 2, bw = hw * 0.62;
    var bowl = 'M' + (cx - hw) + ' ' + top + ' C' + (cx - hw) + ' ' + (top + c.h * 0.7) + ' ' + (cx - bw - 6) + ' ' + bot + ' ' + (cx - bw + 6) + ' ' + bot +
      ' L' + (cx + bw - 6) + ' ' + bot + ' C' + (cx + bw + 6) + ' ' + bot + ' ' + (cx + hw) + ' ' + (top + c.h * 0.7) + ' ' + (cx + hw) + ' ' + top + ' Z';
    var y = bot, bands = '', labels = '', inner = c.h - 4;
    d.layers.forEach(function (l, i) {
      var h = inner * l[1] / 100, L = LAYER[l[0]];
      y -= h;
      bands += '<rect class="cup-layer" style="--i:' + i + '" x="' + (cx - hw - 2) + '" y="' + y.toFixed(1) + '" width="' + (c.w + 4) + '" height="' + (h + 0.6).toFixed(1) + '" fill="' + L.fill + '"/>';
      if (o.labels) {
        var ly = y + h / 2;
        labels += '<g class="cup-label" style="--i:' + i + '"><path d="M' + (cx + hw - 6) + ' ' + ly.toFixed(1) + ' L176 ' + ly.toFixed(1) + '" stroke="' + INK + '" stroke-width="1" stroke-dasharray="2 3" fill="none"/>' +
          '<text x="180" y="' + (ly + 4).toFixed(1) + '">' + L.label + '</text></g>';
      }
    });
    var topping = '';
    if (d.top === 'cream') {
      var ty = y;
      topping = '<g class="cup-label" style="--i:' + d.layers.length + '"><path d="M' + (cx - 20) + ' ' + (ty + 2) + ' q4 -16 14 -12 q2 -12 12 -6 q10 -6 12 6 q8 2 4 12 Z" fill="#fffaf0" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        (o.labels ? '<path d="M' + (cx + 18) + ' ' + (ty - 8) + ' L176 ' + (ty - 8) + '" stroke="' + INK + '" stroke-width="1" stroke-dasharray="2 3" fill="none"/><text x="180" y="' + (ty - 4) + '">Whipped cream</text>' : '') + '</g>';
    }
    var hy = top + c.h * 0.22;
    var handle = '<path ' + (o.labels ? 'transform="translate(' + (cx * 2) + ' 0) scale(-1 1)" ' : '') + 'd="M' + (cx + hw - 1) + ' ' + hy + ' c' + (hw * 0.55) + ' -4 ' + (hw * 0.55) + ' ' + (c.h * 0.45) + ' ' + (-hw * 0.16) + ' ' + (c.h * 0.42) + '" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>';
    var saucer = '<path d="M' + (cx - hw - 16) + ' ' + (bot + 5) + ' q' + (hw + 16) + ' 13 ' + (c.w + 32) + ' 0" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>';
    var steam = o.steam === false ? '' : '<g class="steam" fill="none" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round" opacity=".55">' +
      '<path d="M' + (cx - 16) + ' ' + (top - 12) + ' q-7 -10 0 -19 q7 -9 0 -19"/><path d="M' + cx + ' ' + (top - 16) + ' q-7 -10 0 -19 q7 -9 0 -19"/><path d="M' + (cx + 16) + ' ' + (top - 12) + ' q-7 -10 0 -19 q7 -9 0 -19"/></g>';
    return '<svg class="cup cup-' + d.size + '" viewBox="' + (o.labels ? '0 0 300 200' : '24 0 176 184') + '" role="img" aria-label="Illustration of a ' + d.name + (o.labels ? ', showing its layers' : '') + '">' +
      '<defs><clipPath id="' + id + '"><path d="' + bowl + '"/></clipPath></defs>' + steam +
      '<g filter="url(#ink)"><path d="' + bowl + '" fill="#fffaf0"/><g clip-path="url(#' + id + ')">' + bands + '</g>' +
      '<path d="' + bowl + '" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' + handle + saucer + '</g>' + topping + labels + '</svg>';
  }

  function bean(rot) {
    return '<svg class="bean" viewBox="0 0 40 52" aria-hidden="true" style="transform:rotate(' + (rot || 0) + 'deg)"><g filter="url(#ink)"><ellipse cx="20" cy="26" rx="15" ry="22" fill="currentColor"/><path d="M22 5 C12 18 30 30 18 47" fill="none" stroke="var(--paper,#f4ead6)" stroke-width="2.4" stroke-linecap="round"/></g></svg>';
  }

  /* folded crepe with fruit, line drawing */
  function crepe() {
    return '<svg class="crepe-art" viewBox="0 0 300 170" role="img" aria-label="Illustration of a folded crepe with strawberries on a plate"><g filter="url(#ink)" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<ellipse cx="150" cy="112" rx="138" ry="46" fill="#fffaf0"/><ellipse cx="150" cy="110" rx="104" ry="30" stroke-width="1.2" opacity=".5"/>' +
      '<path d="M52 104 C70 60 150 44 236 66 C254 72 258 92 244 108 C200 138 100 138 62 122 C50 118 48 112 52 104 Z" fill="#f0d9a2"/>' +
      '<path d="M62 108 C110 86 190 84 246 100" stroke-width="1.6"/>' +
      '<path d="M84 76 q6 18 -2 34 M112 64 q8 22 0 46 M142 58 q8 26 0 52 M172 58 q8 26 0 52 M202 62 q8 22 0 44" stroke="#5a3320" stroke-width="3"/>' +
      '<path d="M96 70 l14 -6 l6 14 l-12 8 Z M150 60 l14 -4 l5 13 l-13 7 Z M204 74 l12 -5 l6 12 l-11 8 Z" fill="#c8452f"/>' +
      '<path d="M228 124 q10 -18 24 -6 q14 -6 14 10 q-18 14 -38 -4 Z" fill="#fffaf0"/></g></svg>';
  }

  /* postage stamp: perforated edge, cup inside, value text */
  function stamp(o) {
    o = o || {};
    var holes = '', i;
    for (i = 0; i < 9; i++) { holes += '<circle cx="' + (10 + i * 15) + '" cy="0" r="4.4"/><circle cx="' + (10 + i * 15) + '" cy="176" r="4.4"/>'; }
    for (i = 0; i < 11; i++) { holes += '<circle cx="0" cy="' + (13 + i * 15) + '" r="4.4"/><circle cx="140" cy="' + (13 + i * 15) + '" r="4.4"/>'; }
    var id = 'st' + (++uidN);
    return '<svg class="stamp" viewBox="-4 -4 148 184" role="img" aria-label="Illustrated postage stamp with an espresso cup">' +
      '<defs><mask id="' + id + '"><rect x="-4" y="-4" width="148" height="184" fill="#fff"/><g fill="#000">' + holes + '</g></mask></defs>' +
      '<g mask="url(#' + id + ')"><rect width="140" height="176" fill="#fbf3e2"/><rect x="11" y="11" width="118" height="154" fill="' + (o.fill || 'var(--onda,#5580b4)') + '"/>' +
      '<rect x="15" y="15" width="110" height="146" fill="none" stroke="#fbf3e2" stroke-width="1"/></g>' +
      '<g transform="translate(22 30) scale(.44)" style="--ink:#fbf3e2">' + cup('espresso', { steam: true }).replace(/<svg[^>]*>|<\/svg>/g, '').replace(/#fffaf0/g, 'none') + '</g>' +
      '<text x="70" y="140" text-anchor="middle" class="stamp-t1">' + (o.top || 'Caffè') + '</text>' +
      '<text x="70" y="154" text-anchor="middle" class="stamp-t2">' + (o.bottom || 'Destin · Florida') + '</text></svg>';
  }

  function postmark(text) {
    return '<svg class="postmark" viewBox="0 0 220 110" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" filter="url(#ink)">' +
      '<circle cx="55" cy="55" r="46"/><circle cx="55" cy="55" r="31"/>' +
      '<path d="M106 28 q14 -8 28 0 t28 0 t28 0 t28 0 M106 46 q14 -8 28 0 t28 0 t28 0 t28 0 M106 64 q14 -8 28 0 t28 0 t28 0 t28 0 M106 82 q14 -8 28 0 t28 0 t28 0 t28 0"/></g>' +
      '<path id="pm-arc" d="M18 55 a37 37 0 0 1 74 0" fill="none"/><text class="postmark-t"><textPath href="#pm-arc" startOffset="50%" text-anchor="middle">' + (text || 'DESTIN FL') + '</textPath></text>' +
      '<text x="55" y="60" text-anchor="middle" class="postmark-t">32541</text></svg>';
  }

  /* Italy, simplified from approximate coordinates. Illustration only. */
  var ITALY = [[7.5,43.8],[7.0,44.2],[6.9,44.7],[6.7,45.1],[7.0,45.9],[7.9,46.0],[8.4,46.4],[9.0,46.0],[9.3,46.5],[10.4,46.9],[11.3,47.0],[12.2,47.1],[12.4,46.7],[13.7,46.5],[13.6,46.1],[13.8,45.6],[13.1,45.7],[12.3,45.4],[12.5,44.9],[12.3,44.3],[12.6,44.0],[13.5,43.6],[13.9,42.9],[14.2,42.5],[14.7,42.1],[15.2,41.9],[16.1,41.95],[16.2,41.75],[15.9,41.6],[16.0,41.4],[16.9,41.1],[17.9,40.7],[18.5,40.1],[18.4,39.8],[18.0,39.95],[17.9,40.3],[17.2,40.5],[16.6,40.1],[16.5,39.7],[17.1,39.05],[16.6,38.8],[16.5,38.4],[16.1,37.9],[15.7,37.93],[15.65,38.2],[15.9,38.7],[16.2,39.0],[16.0,39.5],[15.7,40.0],[15.3,40.0],[14.9,40.25],[14.8,40.65],[14.35,40.6],[14.25,40.83],[13.8,41.2],[13.0,41.25],[12.2,41.7],[11.8,42.1],[11.1,42.4],[10.5,42.95],[10.3,43.5],[10.1,44.0],[9.8,44.08],[8.9,44.4],[8.2,44.0]];
  var SICILY = [[12.4,38.0],[13.3,38.2],[14.5,38.0],[15.6,38.3],[15.1,37.5],[15.3,37.0],[15.1,36.7],[14.5,36.8],[13.5,37.3],[12.5,37.6]];
  var SARDINIA = [[8.2,40.9],[8.6,41.0],[9.2,41.25],[9.6,41.0],[9.8,40.5],[9.7,39.9],[9.55,39.15],[9.0,39.0],[8.4,39.0],[8.45,39.9],[8.15,40.6]];
  var PLACES = [
    { id: 'milano', name: 'Milano', lon: 9.19, lat: 45.46, dx: -12, anchor: 'end' },
    { id: 'parma', name: 'Parma', lon: 10.33, lat: 44.8, dx: -12, anchor: 'end' },
    { id: 'bologna', name: 'Bologna', lon: 11.34, lat: 44.49, dx: 12, anchor: 'start' },
    { id: 'firenze', name: 'Firenze', lon: 11.25, lat: 43.77, dx: -12, anchor: 'end' },
    { id: 'roma', name: 'Roma', lon: 12.5, lat: 41.9, dx: -12, anchor: 'end' },
    { id: 'napoli', name: 'Napoli', lon: 14.27, lat: 40.85, dx: 12, anchor: 'start' }
  ];
  function proj(p) { return [((p[0] - 5.2) * 34.5).toFixed(1), ((47.6 - p[1]) * 46).toFixed(1)]; }
  function poly(pts) {
    /* quadratic smoothing through edge midpoints, so the coast reads as drawn rather than plotted */
    var P = pts.map(function (p) { return proj(p).map(Number); }), n = P.length, d = '';
    function mid(a, b) { return [((a[0] + b[0]) / 2).toFixed(1), ((a[1] + b[1]) / 2).toFixed(1)]; }
    for (var i = 0; i < n; i++) {
      var a = P[i], b = P[(i + 1) % n], m = mid(a, b);
      d += (i === 0 ? 'M' + mid(P[n - 1], a).join(' ') : '') + ' Q' + a[0] + ' ' + a[1] + ' ' + m.join(' ');
    }
    return d + ' Z';
  }
  function italy() {
    var pins = PLACES.map(function (p, i) {
      var xy = proj([p.lon, p.lat]);
      return '<g class="pin" data-place="' + p.id + '" tabindex="0" role="button" aria-label="' + p.name + '" style="--i:' + i + '"><circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="24" fill="transparent"/><circle class="pin-dot" cx="' + xy[0] + '" cy="' + xy[1] + '" r="5.5"/>' +
        '<text x="' + (+xy[0] + p.dx) + '" y="' + (+xy[1] + 5) + '" text-anchor="' + p.anchor + '">' + p.name + '</text></g>';
    }).join('');
    return '<svg class="italy" viewBox="0 0 480 520" role="group" aria-label="Illustrated map of Italy with the places named on the Capriccio menu">' +
      '<g filter="url(#ink-lg)" class="italy-land"><path d="' + poly(ITALY) + '"/><path d="' + poly(SICILY) + '"/><path d="' + poly(SARDINIA) + '"/></g>' +
      '<g class="italy-sea" fill="none" stroke-linecap="round"><path d="M40 330 q10 -8 20 0 t20 0 M70 420 q10 -8 20 0 t20 0 M372 250 q10 -8 20 0 t20 0 M300 470 q10 -8 20 0 t20 0"/></g>' + pins + '</svg>';
  }

  /* small flourish used between menu sections */
  function divider() {
    return '<svg class="divider" viewBox="0 0 240 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M4 12 H92 M148 12 H236"/><path d="M100 12 q10 -12 20 0 q10 12 20 0"/><circle cx="120" cy="12" r="2.2" fill="currentColor"/></g></svg>';
  }

  window.Art = { defs: defs, cup: cup, bean: bean, crepe: crepe, stamp: stamp, postmark: postmark, italy: italy, divider: divider, DRINKS: DRINKS, LAYER: LAYER, PLACES: PLACES };
  if (document.body) defs(); else document.addEventListener('DOMContentLoaded', defs);
})();
