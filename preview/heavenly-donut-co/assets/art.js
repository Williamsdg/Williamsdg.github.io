/* The Heavenly Donut Co. concept: hand-drawn menu illustrations.
   HD.art(item) returns an inline SVG for any menu item that has no photograph.
   Heavenly's donuts are cut six-sided, so the rings here are too. */
(function () {
  'use strict';
  var HD = window.HD;
  var INK = '#3A2408', DOUGH = '#E0A24A', DOUGH_DK = '#C4822E', CREAM = '#FFF8EC';
  var CONFETTI = ['#F0668D', '#7CC4DC', '#F2B632', '#8FD3B0', '#FFFFFF', '#B79AE0'];
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function f(n) { return (Math.round(n * 10) / 10).toString(); }
  function polar(cx, cy, r, a) { return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  /* polygon with rounded corners: k = how far along each edge the curve starts */
  function rounded(pts, k) {
    var d = '', n = pts.length;
    for (var i = 0; i < n; i++) {
      var v = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      var A = [v[0] + (a[0] - v[0]) * k, v[1] + (a[1] - v[1]) * k], B = [v[0] + (b[0] - v[0]) * k, v[1] + (b[1] - v[1]) * k];
      d += (i ? 'L' : 'M') + f(A[0]) + ' ' + f(A[1]) + 'Q' + f(v[0]) + ' ' + f(v[1]) + ' ' + f(B[0]) + ' ' + f(B[1]);
    }
    return d + 'Z';
  }
  function ringPts(cx, cy, R, n, rot, wob, rand) { var p = []; for (var i = 0; i < n; i++) p.push(polar(cx, cy, R + (rand() - 0.5) * wob, rot + (i / n) * Math.PI * 2)); return p; }
  function lobes(cx, cy, R, n, depth, rot) { var p = []; for (var i = 0; i < n * 2; i++) p.push(polar(cx, cy, i % 2 ? R - depth : R, rot + (i / (n * 2)) * Math.PI * 2)); return p; }
  function circle(cx, cy, r) { return 'M' + f(cx - r) + ' ' + f(cy) + 'a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(r * 2) + ' 0a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(-r * 2) + ' 0Z'; }
  function st(w) { return ' stroke="' + INK + '" stroke-width="' + (w || 4) + '" stroke-linejoin="round" stroke-linecap="round"'; }

  function toppings(a, rand, rMin, rMax) {
    var out = '', i, p, ang;
    function spot() { return polar(100, 100, rMin + rand() * (rMax - rMin), rand() * Math.PI * 2); }
    if (a.specks) for (i = 0; i < 9; i++) { p = spot(); out += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(2.5 + rand() * 2) + '" fill="' + a.specks + '"/>'; }
    if (a.sprinkles) for (i = 0; i < 20; i++) { p = polar(100, 100, rMin + ((i * 7) % 10) / 10 * (rMax - rMin), (i / 20) * Math.PI * 2 + rand() * 0.25); out += '<rect x="' + f(p[0] - 6) + '" y="' + f(p[1] - 2.2) + '" width="12" height="4.4" rx="2.2" fill="' + CONFETTI[i % CONFETTI.length] + '" stroke="' + INK + '" stroke-width="1" transform="rotate(' + f(rand() * 180) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"/>'; }
    if (a.candy) for (i = 0; i < 9; i++) { p = polar(100, 100, (rMin + rMax) / 2 + (i % 2 ? 7 : -7), (i / 9) * Math.PI * 2 + rand() * 0.3); out += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="7.5" fill="' + ['#D93A3A', '#F2B632', '#2F8F5B', '#2E74C9', '#E07A2C', '#7A4A22'][i % 6] + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M' + f(p[0] - 3.5) + ' ' + f(p[1] - 2.5) + 'q2.5-3 5-2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>'; }
    if (a.crumbs) for (i = 0; i < 26; i++) { p = spot(); out += '<rect x="' + f(p[0] - 3) + '" y="' + f(p[1] - 2.5) + '" width="' + f(4 + rand() * 4) + '" height="' + f(3.5 + rand() * 3) + '" rx="1.6" fill="' + a.crumbs + '" transform="rotate(' + f(rand() * 90) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"/>'; }
    if (a.flakes) for (i = 0; i < 34; i++) { p = spot(); ang = rand() * Math.PI; out += '<path d="M' + f(p[0]) + ' ' + f(p[1]) + 'l' + f(Math.cos(ang) * 9) + ' ' + f(Math.sin(ang) * 9) + '" stroke="' + a.flakes + '" stroke-width="2.6" stroke-linecap="round"/><path d="M' + f(p[0]) + ' ' + f(p[1]) + 'l' + f(Math.cos(ang) * 9) + ' ' + f(Math.sin(ang) * 9) + '" stroke="' + INK + '" stroke-width=".5" stroke-linecap="round" opacity=".35"/>'; }
    if (a.bacon) for (i = 0; i < 9; i++) { p = polar(100, 100, (rMin + rMax) / 2 + (i % 2 ? 8 : -6), (i / 9) * Math.PI * 2 + 0.2); out += '<g transform="rotate(' + f(rand() * 180) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"><rect x="' + f(p[0] - 9) + '" y="' + f(p[1] - 4) + '" width="18" height="8" rx="2.5" fill="#9B3B22" stroke="' + INK + '" stroke-width="1.2"/><path d="M' + f(p[0] - 7) + ' ' + f(p[1]) + 'h14" stroke="#E7B08A" stroke-width="2"/></g>'; }
    if (a.dust) for (i = 0; i < 60; i++) { p = spot(); out += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(1 + rand() * 1.6) + '" fill="' + a.dust + '"/>'; }
    return out;
  }
  function drizzle(color, id) {
    var d = ''; for (var y = 40; y <= 170; y += 22) d += 'M20 ' + y + 'q40 -26 80 -8t80 -14';
    return '<g clip-path="url(#' + id + ')"><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/></g>';
  }
  function shine(r) { var a = polar(100, 100, r, Math.PI * 1.08), b = polar(100, 100, r, Math.PI * 1.42); return '<path d="M' + f(a[0]) + ' ' + f(a[1]) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(b[0]) + ' ' + f(b[1]) + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>'; }

  var draw = {
    ring: function (a, rand, id) {
      var rot = -Math.PI / 2 + (rand() - 0.5) * 0.3;
      var body = rounded(ringPts(100, 100, 90, 6, rot, 5, rand), 0.3) + circle(100, 100, 20);
      var topPts = ringPts(100, 100, 74, 12, rot, 9, rand), top = rounded(topPts, 0.5) + circle(100, 100, 26);
      return '<defs><clipPath id="' + id + '"><path clip-rule="evenodd" d="' + top + '"/></clipPath></defs>' +
        '<path fill-rule="evenodd" d="' + body + '" fill="' + (a.dough || DOUGH) + '"' + st() + '/>' +
        '<path fill-rule="evenodd" d="' + top + '" fill="' + a.top + '"' + (a.glaze ? ' opacity=".92"' : '') + st(3) + '/>' +
        (a.drizzle ? drizzle(a.drizzle, id) : '') + toppings(a, rand, 36, 62) + shine(62);
    },
    oldfashioned: function (a, rand) {
      var body = rounded(lobes(100, 100, 90, 8, 12, rand()), 0.5) + circle(100, 100, 18);
      var top = rounded(lobes(100, 100, 76, 8, 10, 0.2), 0.5) + circle(100, 100, 27), cracks = '';
      for (var i = 0; i < 8; i++) { var p = polar(100, 100, 44, (i / 8) * Math.PI * 2 + 0.4), q = polar(100, 100, 66, (i / 8) * Math.PI * 2 + 0.55); cracks += 'M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(q[0]) + ' ' + f(q[1]); }
      return '<path fill-rule="evenodd" d="' + body + '" fill="' + (a.dough || DOUGH_DK) + '"' + st() + '/><path fill-rule="evenodd" d="' + top + '" fill="' + a.top + '"' + (a.glaze ? ' opacity=".9"' : '') + st(3) + '/><path d="' + cracks + '" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" opacity=".45"/>' + shine(60);
    },
    filled: function (a, rand, id) {
      var body = rounded(ringPts(100, 102, 88, 10, rand(), 6, rand), 0.5), top = rounded(ringPts(100, 100, 70, 11, rand(), 10, rand), 0.5), out;
      out = '<defs><clipPath id="' + id + '"><path d="' + top + '"/></clipPath></defs><path d="' + body + '" fill="' + (a.dough || DOUGH) + '"' + st() + '/>';
      if (a.fill) out += '<circle cx="172" cy="112" r="11" fill="' + a.fill + '"' + st(3) + '/>';
      out += '<path d="' + top + '" fill="' + a.top + '"' + (a.glaze ? ' opacity=".92"' : '') + st(3) + '/>' + (a.drizzle ? drizzle(a.drizzle, id) : '') + toppings(a, rand, 30, 58);
      if (a.swirl) out += '<path d="M100 100c0-9 14-9 14 2s-18 16-26 2 4-32 22-28 26 22 16 38-34 18-46 4" fill="none" stroke="' + CREAM + '" stroke-width="13" stroke-linecap="round"/><path d="M100 100c0-9 14-9 14 2s-18 16-26 2 4-32 22-28 26 22 16 38-34 18-46 4" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" opacity=".5"/>';
      return out + shine(58);
    },
    holes: function (a) {
      var spots = [[66, 78, 34], [132, 74, 32], [100, 128, 36], [46, 136, 26], [156, 132, 27]], out = '';
      spots.forEach(function (s, i) { out += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '" fill="' + (i % 2 ? '#C98F45' : DOUGH) + '"' + st() + '/><path d="M' + (s[0] - s[2] * 0.55) + ' ' + (s[1] - s[2] * 0.3) + 'q' + s[2] * 0.3 + ' -' + s[2] * 0.45 + ' ' + s[2] * 0.7 + ' -' + s[2] * 0.4 + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'; });
      return out;
    },
    beignet: function (a, rand) {
      var out = '', sq = [[58, 120, -14], [128, 124, 12], [96, 78, -4]];
      sq.forEach(function (s) { out += '<g transform="rotate(' + s[2] + ' ' + s[0] + ' ' + s[1] + ')"><path d="' + rounded([[s[0] - 44, s[1] - 34], [s[0] + 44, s[1] - 36], [s[0] + 46, s[1] + 34], [s[0] - 46, s[1] + 36]], 0.34) + '" fill="#E3A650"' + st() + '/><path d="M' + (s[0] - 26) + ' ' + (s[1] + 18) + 'q26 12 52 0" fill="none" stroke="' + DOUGH_DK + '" stroke-width="4" stroke-linecap="round"/></g>'; });
      out += '<path d="M44 96c2-22 26-40 54-40s52 16 56 38c-18 12-36 4-54 10s-40 4-56-8Z" fill="#fff" opacity=".96"/><path d="M58 78c10-12 24-18 40-18" fill="none" stroke="#E9DFCB" stroke-width="3" stroke-linecap="round"/>';
      for (var i = 0; i < 70; i++) out += '<circle cx="' + f(22 + rand() * 156) + '" cy="' + f(60 + rand() * 116) + '" r="' + f(1.2 + rand() * 2.6) + '" fill="#fff"/>';
      return out;
    },
    kolache: function () {
      return '<g transform="rotate(-16 100 100)"><rect x="18" y="62" width="164" height="78" rx="39" fill="#E8B04E"' + st() + '/><ellipse cx="170" cy="101" rx="13" ry="22" fill="#8A3F22"' + st(3) + '/><path d="M44 84q52 -18 104 -2" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/><path d="M60 122q40 10 82 0" fill="none" stroke="' + DOUGH_DK + '" stroke-width="4" stroke-linecap="round"/></g>';
    },
    fritter: function (a, rand) {
      var body = rounded(ringPts(100, 100, 82, 11, rand(), 26, rand), 0.5), out = '<path d="' + body + '" fill="#B9742C"' + st() + '/>';
      for (var i = 0; i < 7; i++) { var p = polar(100, 100, 18 + rand() * 40, (i / 7) * Math.PI * 2); out += '<path d="' + rounded(ringPts(p[0], p[1], 13 + rand() * 7, 6, rand() * 3, 7, rand), 0.5) + '" fill="#F4E3B6" opacity=".85"/>'; }
      for (i = 0; i < 5; i++) { p = polar(100, 100, 34 + rand() * 26, (i / 5) * Math.PI * 2 + 0.5); out += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="5" fill="#7A4318"/>'; }
      return out + shine(56);
    },
    twist: function () {
      var d1 = 'M56 168C96 150 60 118 96 104S112 62 146 36', d2 = 'M76 172C120 150 90 122 122 108S128 70 158 50', out = '';
      [d2, d1].forEach(function (d, i) { out += '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="42" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + (i ? '#E3A650' : '#CF8E3A') + '" stroke-width="34" stroke-linecap="round"/>'; });
      return out + '<path d="M64 150q14 -12 8 -24M92 118q16 -8 14 -24M118 84q14 -10 12 -22" fill="none" stroke="#7A4318" stroke-width="5" stroke-linecap="round"/><path d="M50 160q10 -8 12 -18M130 52q8 -8 14 -10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>';
    },
    roll: function () {
      return '<circle cx="100" cy="102" r="82" fill="#E3A650"' + st() + '/><path d="M100 102c0-12 20-12 20 4s-26 24-38 4 4-46 30-42 40 30 26 56-52 28-68 6-10-62 18-76" fill="none" stroke="#7A4318" stroke-width="7" stroke-linecap="round"/><path d="M38 92q30 -20 44 8t40 -6 44 18" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M52 132q24 -14 44 4t48 -2" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>';
    },
    cup: function (a) {
      var out = '<g class="steam" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".55"><path d="M82 40q-10 -12 0 -22t0 -16"/><path d="M106 44q-10 -12 0 -22t0 -18"/><path d="M130 40q-10 -12 0 -22t0 -16"/></g>';
      out += '<path d="M52 70h96l-12 112a8 8 0 0 1 -8 7H72a8 8 0 0 1 -8 -7Z" fill="#fff"' + st() + '/><path d="M58 104h84l-6 52H64Z" fill="#B88A54"' + st(3) + '/><circle cx="100" cy="130" r="15" fill="#7CC4DC" stroke="' + INK + '" stroke-width="2.5"/>';
      out += a.whip ? '<path d="M56 70c-4-16 14-22 22-14 4-14 28-16 34-2 12-8 30 0 30 16Z" fill="' + CREAM + '"' + st(3) + '/>' : '<path d="M46 56a8 8 0 0 1 8 -8h92a8 8 0 0 1 8 8v14H46Z" fill="' + (a.milk ? '#F4E3B6' : INK) + '"' + st(3) + '/>';
      return out;
    },
    cold: function (a) {
      var out = '<path d="M132 12l-14 52" stroke="#F0668D" stroke-width="9" stroke-linecap="round"/><path d="M132 12l-14 52" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" opacity=".4"/>';
      out += '<path d="M54 62h92l-12 120a8 8 0 0 1 -8 7H74a8 8 0 0 1 -8 -7Z" fill="#8A5632"' + st() + '/><path d="M58 96h84l-3 30H61Z" fill="#6B3A1E" opacity=".6"/><rect x="72" y="104" width="22" height="20" rx="4" fill="#fff" opacity=".7" transform="rotate(-12 83 114)"/><rect x="106" y="126" width="22" height="20" rx="4" fill="#fff" opacity=".6" transform="rotate(14 117 136)"/>';
      out += a.whip ? '<path d="M50 62c-2-22 20-30 30-18 6-16 32-16 38 0 12-8 32 2 30 18Z" fill="' + CREAM + '"' + st(3) + '/>' : '<path d="M48 62q52 -34 104 0Z" fill="#fff" opacity=".85"' + st(3) + '/>';
      return out;
    },
    demi: function () {
      return '<g class="steam" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" opacity=".55"><path d="M88 52q-10 -12 0 -22t0 -16"/><path d="M112 52q-10 -12 0 -22t0 -16"/></g><ellipse cx="100" cy="156" rx="76" ry="14" fill="#fff"' + st() + '/><path d="M56 84h88v26a44 44 0 0 1 -88 0Z" fill="#fff"' + st() + '/><path d="M144 92c22-4 24 28 -6 30" fill="none"' + st() + '/><ellipse cx="100" cy="85" rx="40" ry="8" fill="#4A2713"' + st(3) + '/>';
    },
    bottle: function (a) {
      return '<path d="M82 22h36v22c0 10 16 18 16 40v92a10 10 0 0 1 -10 10H76a10 10 0 0 1 -10 -10V84c0-22 16-30 16-40Z" fill="' + (a.milk ? '#fff' : '#CDE9F2') + '"' + st() + '/><rect x="80" y="14" width="40" height="14" rx="4" fill="' + (a.milk ? '#F0668D' : '#7CC4DC') + '"' + st(3) + '/><rect x="66" y="100" width="68" height="44" fill="' + (a.milk ? '#7CC4DC' : '#fff') + '"' + st(3) + '/><path d="M78 60q-4 14 -4 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>';
    }
  };

  /* HD.art(itemOrSpec, { cls, title }) */
  function art(it, opt) {
    opt = opt || {};
    var a = (it && it.art) || it || { kind: 'ring', top: '#F3DCA6' }, key = (it && it.id) || JSON.stringify(a), seed = hash(key);
    var fn = draw[a.kind] || draw.ring, id = 'da' + seed.toString(36) + (opt.n || '');
    return '<svg class="art ' + (opt.cls || '') + '" viewBox="0 0 200 200" ' + (opt.title ? 'role="img" aria-label="' + HD.esc(opt.title) + '"' : 'aria-hidden="true"') + '>' + fn(a, rng(seed), id) + '</svg>';
  }
  HD.art = art; HD.INK = INK; HD.CONFETTI = CONFETTI;
})();
