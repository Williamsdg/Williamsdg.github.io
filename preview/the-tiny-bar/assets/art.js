/* The Tiny Bar concept: every illustration on the site, drawn here as SVG.
   One look throughout: flat screenprint colour sitting slightly off its ink line, like a vintage
   Florida postcard. Works in Node (build.js) and in the browser (dashboard, TV display).
   All artwork is original. No university marks or logos are used. */
(function (root) {
  'use strict';
  var C = { coral: '#F47F91', seafoam: '#A8DCD1', teal: '#176B70', ivory: '#FFF8EB', sand: '#EBDCC5', sun: '#FFD477', navy: '#0C2340', orange: '#E87722', ink: '#123C40', pink: '#FF6FA5', wine: '#8E2B45', white: '#FFFDF7', leaf: '#2F8F86', brick: '#C9604A', berry: '#B02E4C', rose: '#F7B0A6', gold: '#F2C24B', sky: '#CFEDE6' };
  function circ(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z'; }
  function rect(x, y, w, h, r) { r = r || 0; return r ? 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + r + 'h' + (-(w - 2 * r)) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + (-r) + 'v' + (-(h - 2 * r)) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (-r) + 'Z' : 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'Z'; }
  function n(v) { return Math.round(v * 10) / 10; }
  /* build one illustration: s() = colour + line, f() = colour only, l() = line only, raw() = anything */
  function art(vb, o, fn) {
    o = o || {}; var fills = '', lines = '', extra = '', ink = o.ink || 'currentColor';
    var api = {
      s: function (d, fill, cls) { fills += '<path d="' + d + '" fill="' + fill + '"' + (cls ? ' class="' + cls + '"' : '') + '/>'; lines += '<path d="' + d + '"/>'; return api; },
      f: function (d, fill, cls) { fills += '<path d="' + d + '" fill="' + fill + '"' + (cls ? ' class="' + cls + '"' : '') + '/>'; return api; },
      l: function (d, cls) { lines += '<path d="' + d + '"' + (cls ? ' class="' + cls + '"' : '') + '/>'; return api; },
      raw: function (svg) { extra += svg; return api; }
    };
    fn(api);
    return '<svg class="art ' + (o.cls || '') + '" viewBox="' + vb + '" aria-hidden="true" focusable="false"' + (o.attrs || '') + '><g transform="translate(' + (o.off || '2.4 1.8') + ')">' + fills + '</g><g fill="none" stroke="' + ink + '" stroke-width="' + (o.sw || 2.2) + '" stroke-linecap="round" stroke-linejoin="round">' + lines + '</g>' + extra + '</svg>';
  }
  function wedges(x, y, r, k) { var d = ''; for (var i = 0; i < k; i++) { var a = (i / k) * Math.PI * 2; d += 'M' + x + ' ' + y + 'L' + n(x + r * Math.cos(a)) + ' ' + n(y + r * Math.sin(a)); } return d; }
  function bubbles(list, ink) { return '<g class="bubbles" fill="none" stroke="' + (ink || 'currentColor') + '" stroke-width="1.6">' + list.map(function (b, i) { return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" style="--i:' + i + '"/>'; }).join('') + '</g>'; }

  var A = { C: C, art: art, circ: circ, rect: rect };

  /* ---- citrus slice (the little wheel on their logo's martini) ---- */
  A.citrus = function (o) {
    o = o || {}; var rind = o.rind || C.orange, flesh = o.flesh || C.sun;
    return art('0 0 100 100', { cls: 'art-citrus ' + (o.cls || ''), ink: o.ink, off: '1.6 1.2' }, function (a) {
      a.s(circ(50, 50, 44), rind).s(circ(50, 50, 37), C.ivory).f(circ(50, 50, 33), flesh).l(wedges(50, 50, 33, 8)).l(circ(50, 50, 4));
    });
  };
  A.citrusHalf = function (o) {
    o = o || {};
    return art('0 0 100 56', { cls: 'art-citrus-half ' + (o.cls || ''), ink: o.ink, off: '1.6 1.2' }, function (a) {
      a.s('M6 6h88a44 44 0 0 1-88 0Z', o.rind || C.coral).s('M13 6h74a37 37 0 0 1-74 0Z', C.ivory).f('M17 6h66a33 33 0 0 1-66 0Z', o.flesh || C.rose).l('M50 6v33M50 6l23 23M50 6L27 29');
    });
  };

  /* ---- glasses ---- */
  A.martini = function (o) {
    o = o || {}; var liq = o.liquid || C.coral;
    return art('0 0 130 170', { cls: 'art-martini ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M14 34h92L60 92Z', C.white).f('M28 48h64L60 88Z', liq, 'liq')
        .l('M60 92v54M36 150q24-9 48 0')
        .s(circ(100, 30, 17), C.orange).f(circ(100, 30, 12.5), C.sun).l(wedges(100, 30, 12.5, 6))
        .l('M40 20l44 56');
      if (o.stripes) a.raw('<g fill="' + C.navy + '" opacity=".9"><path d="M38 52l10 2-6 8zM52 54l12 1-8 12zM70 55l12-1-12 14z"/></g>');
      if (o.bubbles !== false) a.raw(bubbles([[50, 62, 2.4], [66, 58, 1.8], [58, 72, 2]], o.ink));
    });
  };
  A.coupe = function (o) {
    o = o || {}; var liq = o.liquid || C.sun;
    return art('0 0 130 170', { cls: 'art-coupe ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M18 44q2 44 47 46q45-2 47-46Z', C.white).f('M23 56q6 30 42 31q36-1 42-31Z', liq, 'liq').l('M65 90v52M40 148q25-9 50 0');
      a.raw(bubbles([[52, 68, 2.4], [70, 62, 1.8], [80, 72, 2.2], [62, 76, 1.6]], o.ink));
      if (o.cloud) a.s('M38 44c-8 0-10-12-1-13c0-10 14-13 19-5c5-8 19-6 20 4c9-2 13 10 4 14Z', C.rose);
    });
  };
  A.wine = function (o) {
    o = o || {}; var liq = o.liquid || C.wine;
    return art('0 0 130 190', { cls: 'art-wine ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M36 14c-8 40-2 78 29 80c31-2 37-40 29-80Z', C.white).f('M32.5 52c1 26 12 39 32.500 40c20.500-1 31.500-14 32.500-40Z'.replace(/500/g, '5'), liq, 'liq').l('M65 94v70M40 170q25-9 50 0');
      if (o.stripes) a.raw('<g fill="' + C.navy + '"><path d="M36 60l12 3-9 9zM50 66l13 1-9 13zM70 67l13-3-11 15zM86 58l10-5-7 14z"/></g>');
      if (o.sparkle) a.raw(bubbles([[54, 70, 2.2], [70, 62, 1.8], [78, 76, 2], [62, 80, 1.6]], o.ink));
    });
  };
  A.flute = function (o) {
    o = o || {};
    return art('0 0 110 200', { cls: 'art-flute ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M36 12c-5 50 0 92 19 100c19-8 24-50 19-100Z', C.white).f('M34.500 44c0 36 6 58 20.500 64c14.500-6 20.500-28 20.500-64Z'.replace(/500/g, '5'), o.liquid || C.sun, 'liq').l('M55 112v60M34 180q21-8 42 0');
      a.raw(bubbles([[50, 90, 2], [58, 76, 1.6], [52, 62, 2.2], [60, 54, 1.5], [55, 98, 1.4]], o.ink));
    });
  };
  A.highball = function (o) {
    o = o || {};
    return art('0 0 120 180', { cls: 'art-highball ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M30 30h60l-8 130h-44Z', C.white).f('M32.500 56h55l-6.500 102h-42Z'.replace(/500/g, '5'), o.liquid || C.rose, 'liq')
        .s(rect(40, 68, 17, 17, 3), C.white).s(rect(60, 92, 17, 17, 3), C.white).l('M72 14l-18 130')
        .s('M86 22a16 16 0 0 1 0 32Z', C.orange);
      a.raw(bubbles([[48, 120, 2.2], [66, 132, 1.8], [56, 100, 1.6], [72, 76, 2]], o.ink));
    });
  };
  A.pint = function (o) {
    o = o || {};
    return art('0 0 120 180', { cls: 'art-pint ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M30 34h60l-9 126h-42Z', o.liquid || C.gold).s('M26 34c-6-14 8-22 16-15c5-12 23-12 27-1c9-8 26 0 21 16Z', C.white).l('M42 60l5 84M78 60l-5 84');
      a.raw(bubbles([[56, 96, 2], [64, 120, 1.7], [58, 136, 1.5]], o.ink));
    });
  };
  A.bottle = function (o) {
    o = o || {};
    return art('0 0 90 230', { cls: 'art-bottle ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M36 10h18v46c0 14 16 18 16 40v112q0 8-8 8h-34q-8 0-8-8v-112c0-22 16-26 16-40Z', o.glass || C.teal).s('M36 10h18v22h-18Z', o.foil || C.coral)
        .s(rect(24, 118, 42, 54, 3), o.label || C.ivory).l('M32 134h26M32 144h18M32 156h22');
    });
  };
  /* bottle tipping into a glass; the stream and the fill are animated in CSS */
  A.pour = function (o) {
    o = o || {}; var liq = o.liquid || C.wine;
    return '<svg class="art art-pour ' + (o.cls || '') + '" viewBox="0 0 260 230" aria-hidden="true" focusable="false"><defs><clipPath id="pourclip' + (o.id || '') + '"><path d="M150 96c-6 34-1 66 27 68c28-2 33-34 27-68Z"/></clipPath></defs>'
      + '<g transform="translate(2.4 1.8)"><g transform="rotate(118 86 60)"><path d="M77 -30h18v40c0 12 14 16 14 34v84q0 7-7 7h-32q-7 0-7-7v-84c0-18 14-22 14-34Z" fill="' + C.teal + '"/><path d="M77 -30h18v18h-18Z" fill="' + C.coral + '"/><path d="M66 62h40v40h-40Z" fill="' + C.ivory + '"/></g>'
      + '<path d="M150 96c-6 34-1 66 27 68c28-2 33-34 27-68Z" fill="' + C.white + '"/><g clip-path="url(#pourclip' + (o.id || '') + ')"><rect class="pour-fill" x="140" y="96" width="76" height="72" fill="' + liq + '"/></g></g>'
      + '<path class="pour-stream" d="M134 70q26 6 40 30v58" fill="none" stroke="' + liq + '" stroke-width="5" stroke-linecap="round"/>'
      + '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(118 86 60)"><path d="M77 -30h18v40c0 12 14 16 14 34v84q0 7-7 7h-32q-7 0-7-7v-84c0-18 14-22 14-34Z"/><path d="M77 -12h18M66 62h40v40h-40Z"/></g><path d="M150 96c-6 34-1 66 27 68c28-2 33-34 27-68ZM177 164v44M156 214q21-8 42 0"/></g></svg>';
  };

  /* ---- coast ---- */
  A.palm = function (o) {
    o = o || {}; var col = o.fill || C.leaf, d = '', L = 14;
    /* a frond: spine from (10,150) arcing to (190,30), leaflets either side */
    for (var i = 1; i <= L; i++) {
      var t = i / (L + 1), x = 10 + 180 * t, y = 150 - 120 * Math.sin(t * Math.PI / 2 * 1.05) - 8 * t, len = 26 + 30 * Math.sin(t * Math.PI), ang = -0.6 + t * 0.9;
      var ux = Math.cos(ang - 1.25), uy = Math.sin(ang - 1.25), lx = Math.cos(ang + 1.1), ly = Math.sin(ang + 1.1);
      d += 'M' + n(x) + ' ' + n(y) + 'q' + n(ux * len * .5 + 6) + ' ' + n(uy * len * .5 - 4) + ' ' + n(ux * len) + ' ' + n(uy * len) + 'q' + n(-ux * len * .4 - 8) + ' ' + n(-uy * len * .4 + 2) + ' ' + n(-ux * len) + ' ' + n(-uy * len) + 'Z';
      d += 'M' + n(x) + ' ' + n(y) + 'q' + n(lx * len * .5 + 6) + ' ' + n(ly * len * .5 + 2) + ' ' + n(lx * len * .9) + ' ' + n(ly * len * .9) + 'q' + n(-lx * len * .4 - 8) + ' ' + n(-ly * len * .4 - 2) + ' ' + n(-lx * len * .9) + ' ' + n(-ly * len * .9) + 'Z';
    }
    return art('0 0 220 200', { cls: 'art-palm ' + (o.cls || ''), ink: o.ink, sw: 1.8, off: '2 1.6' }, function (a) { a.s(d, col).l('M10 150C60 120 130 60 196 24'); });
  };
  A.umbrella = function (o) {
    o = o || {}; var s1 = o.a || C.coral, s2 = o.b || C.white;
    return art('0 0 180 190', { cls: 'art-umbrella ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.l('M96 60l-22 118').s('M18 92C22 44 62 14 102 18c40 4 66 40 62 86q-10-12-21-3q-9-13-22-5q-9-14-22-7q-9-14-22-9q-10-14-22-10q-10-11-21-9q-9-8-16 1Z', s1)
        .f('M102 18c-22 12-36 40-40 60q12-4 22 10c2-26 8-52 18-70Z', s2).f('M102 18c16 14 26 44 20 80q11-9 21 3c4-32-12-68-41-83Z', s2)
        .l('M102 18c-22 12-36 40-40 60M102 18c-10 18-16 44-18 70M102 18c8 24 10 52 4 73M102 18c16 14 26 44 20 80M102 18c26 14 44 50 41 83').l(circ(102, 15, 3));
    });
  };
  A.oyster = function (o) {
    o = o || {};
    return art('0 0 150 120', { cls: 'art-oyster ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M20 70C10 40 36 12 74 14c36 2 62 26 58 58c-3 22-28 36-62 34C44 104 26 92 20 70Z', C.sand).s('M34 68C28 46 46 28 74 29c26 1 44 18 42 40c-2 16-20 25-44 24C54 92 38 84 34 68Z', C.white)
        .l('M22 50q8 4 14 2M30 34q8 6 15 5M48 21q5 8 11 9M92 18q-2 8 3 13M116 32q-7 5-6 11M128 52q-8 2-11 8').s(circ(80, 64, 10), C.rose).l('M76 60q3-3 6-1');
    });
  };
  A.sun = function (o) {
    o = o || {}; var rays = '';
    for (var i = 0; i <= 8; i++) { var a = Math.PI + (i / 8) * Math.PI; rays += 'M' + n(100 + 58 * Math.cos(a)) + ' ' + n(96 + 58 * Math.sin(a)) + 'L' + n(100 + 86 * Math.cos(a)) + ' ' + n(96 + 86 * Math.sin(a)); }
    return art('0 0 200 110', { cls: 'art-sun ' + (o.cls || ''), ink: o.ink }, function (a2) { a2.s('M54 96a46 46 0 0 1 92 0Z', o.fill || C.sun).l(rays).l('M10 96h180'); });
  };
  A.balloons = function (o) {
    o = o || {}; var pts = [[40, 120, 26, C.sun], [78, 98, 30, C.rose], [112, 66, 26, C.coral], [60, 66, 22, C.orange], [96, 30, 22, C.pink], [134, 100, 20, C.rose], [30, 80, 16, C.coral]];
    return art('0 0 170 160', { cls: 'art-balloons ' + (o.cls || ''), ink: o.ink }, function (a) { pts.forEach(function (p) { a.s(circ(p[0], p[1], p[2]), p[3]); a.l('M' + (p[0] - p[2] * .45) + ' ' + (p[1] - p[2] * .35) + 'q' + n(p[2] * .2) + ' ' + n(-p[2] * .3) + ' ' + n(p[2] * .5) + ' ' + n(-p[2] * .35)); }); });
  };

  /* ---- bar things ---- */
  A.bingo = function (o) {
    o = o || {}; var g = '';
    for (var i = 1; i < 4; i++) g += 'M' + (22 + i * 22) + ' 40v88M22 ' + (40 + i * 22) + 'h88';
    return art('0 0 170 150', { cls: 'art-bingo ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s(rect(22, 18, 88, 110, 5), C.white).f('M22 23a5 5 0 0 1 5-5h78a5 5 0 0 1 5 5v17h-88Z', C.coral).l('M22 40h88' + g)
        .f(circ(55, 73, 8), C.sun).f(circ(77, 95, 8), C.seafoam).f(circ(99, 51, 8), C.coral).f(circ(33, 117, 8), C.sun)
        .s(circ(132, 106, 26), C.sun).s(circ(132, 106, 13), C.white);
      a.raw('<text x="66" y="35" text-anchor="middle" font-family="Graduate,Georgia,serif" font-size="15" fill="' + C.white + '" letter-spacing="6">BINGO</text><text x="132" y="112" text-anchor="middle" font-family="Graduate,Georgia,serif" font-size="15" fill="' + C.ink + '">B7</text>');
    });
  };
  A.pizza = function (o) {
    o = o || {};
    return art('0 0 160 160', { cls: 'art-pizza ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s(circ(80, 80, 66), '#E9B872').s(circ(80, 80, 55), C.sun).l(wedges(80, 80, 55, 6))
        .s(circ(62, 56, 8), C.brick).s(circ(100, 62, 8), C.brick).s(circ(108, 96, 8), C.brick).s(circ(74, 108, 8), C.brick).s(circ(50, 88, 7), C.brick).s(circ(84, 80, 6), C.brick);
    });
  };
  A.knots = function (o) {
    o = o || {};
    return art('0 0 170 120', { cls: 'art-knots ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M14 86q71 34 142 0q-6 22-71 22T14 86Z', C.white)
        .s('M30 72c-8-22 14-36 30-24c16-10 34 6 24 24c-6 14-46 16-54 0Z', '#E9B872').l('M44 58q10 10 24 2M52 76q10-8 20-2')
        .s('M82 76c-8-22 14-36 30-24c16-10 34 6 24 24c-6 14-46 16-54 0Z', '#E9B872').l('M96 62q10 10 24 2M104 80q10-8 20-2')
        .s('M58 42c-6-18 12-30 26-20c14-8 28 6 20 20c-5 12-40 13-46 0Z', '#F0C98A').l('M70 30q8 8 20 2');
    });
  };
  A.guitar = function (o) {
    o = o || {};
    return art('0 0 150 190', { cls: 'art-guitar ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M92 14l14 10-34 70-14-8Z', C.sand).s('M100 6l18 12-8 14-18-12Z', C.teal)
        .s('M52 82c-14-6-28 6-24 22c2 10-10 18-10 36c0 24 22 40 46 36c24-4 38-26 30-48c-5-14-18-14-18-26c0-14-10-16-24-20Z', C.coral).s(circ(60, 128, 14), C.ink).l('M44 158h34');
    });
  };
  A.palette = function (o) {
    o = o || {};
    return art('0 0 170 150', { cls: 'art-palette ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M78 22c38-4 70 20 70 52c0 22-18 22-32 20c-12-2-18 6-14 16c6 14-6 22-24 22C44 132 16 108 18 76C20 46 46 25 78 22Z', C.sand)
        .s(circ(56, 58, 10), C.coral).s(circ(88, 46, 10), C.sun).s(circ(118, 62, 10), C.seafoam).s(circ(46, 90, 10), C.teal).s(circ(66, 112, 8), C.white)
        .s('M118 124l34-88 8 3-30 90Z', C.white).s('M118 124l12 5-9 14q-8 2-8-6Z', C.coral);
    });
  };
  A.matchbook = function (o) {
    o = o || {}; var heads = '';
    for (var i = 0; i < 6; i++) heads += rect(22 + i * 15, 14, 9, 26, 4);
    return art('0 0 130 180', { cls: 'art-matchbook ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s(heads, C.coral).s(rect(12, 34, 106, 134, 4), o.fill || C.teal).s(rect(12, 34, 106, 22, 4), o.flap || C.sun).s(rect(12, 146, 106, 22, 4), C.ink).l('M22 157h86');
      a.raw('<text x="65" y="92" text-anchor="middle" font-family="Yellowtail,cursive" font-size="20" fill="' + C.ivory + '">the</text><text x="65" y="118" text-anchor="middle" font-family="Rozha One,Georgia,serif" font-size="20" fill="' + C.ivory + '" letter-spacing="1.5">TINY BAR</text><text x="65" y="136" text-anchor="middle" font-family="Jost,Arial,sans-serif" font-size="8.5" fill="' + C.seafoam + '" letter-spacing="2.4">AUBURN, ALA.</text>');
    });
  };
  /* perforated postage stamp; inner is any svg markup drawn in a 100 x 120 box */
  A.stamp = function (o) {
    o = o || {}; var w = 130, h = 156, r = 4.2, d = 'M8 8', k;
    for (k = 0; k < 9; k++) d += 'h4.2a' + r + ' ' + r + ' 0 0 0 ' + (2 * r) + ' 0';
    d += 'h0.6'; for (k = 0; k < 11; k++) d += 'v4.2a' + r + ' ' + r + ' 0 0 0 0 ' + (2 * r); d += 'v1.4';
    for (k = 0; k < 9; k++) d += 'h-4.2a' + r + ' ' + r + ' 0 0 0 ' + (-2 * r) + ' 0'; d += 'h-0.6';
    for (k = 0; k < 11; k++) d += 'v-4.2a' + r + ' ' + r + ' 0 0 0 0 ' + (-2 * r); d += 'Z';
    return '<svg class="art art-stamp ' + (o.cls || '') + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false"><path d="' + d + '" fill="' + (o.paper || C.ivory) + '"/><rect x="19" y="19" width="92" height="118" fill="' + (o.fill || C.seafoam) + '" stroke="' + (o.ink || C.ink) + '" stroke-width="1.6"/>'
      + '<svg x="19" y="19" width="92" height="92" viewBox="0 0 100 100" overflow="visible">' + (o.inner || '') + '</svg>'
      + '<text x="65" y="122" text-anchor="middle" font-family="Jost,Arial,sans-serif" font-weight="600" font-size="9.5" letter-spacing="2" fill="' + (o.ink || C.ink) + '">' + (o.label || 'AUBURN, ALA.') + '</text><text x="65" y="133" text-anchor="middle" font-family="Jost,Arial,sans-serif" font-size="7" letter-spacing="1.6" fill="' + (o.ink || C.ink) + '">' + (o.sub || '36830') + '</text>'
      + (o.value ? '<text x="103" y="35" text-anchor="end" font-family="Rozha One,Georgia,serif" font-size="14" fill="' + (o.ink || C.ink) + '">' + o.value + '</text>' : '') + '</svg>';
  };
  /* round postmark with wavy cancellation lines */
  A.postmark = function (o) {
    o = o || {}; var id = 'pm' + (o.id || Math.random().toString(36).slice(2, 7)), ink = o.ink || 'currentColor', waves = '';
    for (var i = 0; i < 5; i++) waves += '<path d="M128 ' + (40 + i * 13) + 'q14-9 28 0t28 0t28 0t28 0"/>';
    return '<svg class="art art-postmark ' + (o.cls || '') + '" viewBox="0 0 250 130" aria-hidden="true" focusable="false"><g fill="none" stroke="' + ink + '" stroke-width="2"><circle cx="66" cy="65" r="56"/><circle cx="66" cy="65" r="38"/>' + waves + '</g><defs><path id="' + id + '" d="M66 65m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0"/></defs>'
      + '<text font-family="Jost,Arial,sans-serif" font-weight="600" font-size="10.5" letter-spacing="2.6" fill="' + ink + '"><textPath href="#' + id + '" startOffset="1%">' + (o.ring || 'AUBURN, ALABAMA • 550 MAIN ST • 36830 •') + '</textPath></text>'
      + '<text x="66" y="60" text-anchor="middle" font-family="Rozha One,Georgia,serif" font-size="17" fill="' + ink + '">' + (o.top || 'OPEN') + '</text><text x="66" y="78" text-anchor="middle" font-family="Jost,Arial,sans-serif" font-weight="600" font-size="10" letter-spacing="1.5" fill="' + ink + '">' + (o.bottom || 'WED – SAT') + '</text></svg>';
  };
  /* string lights: n swags across a 1200-wide strip; bulbs take turns glowing */
  A.lights = function (o) {
    o = o || {}; var sw = o.swags || 4, W = 1200, seg = W / sw, wire = 'M0 14', bulbs = '', per = o.per || 6, k = 0;
    for (var i = 0; i < sw; i++) {
      var x0 = i * seg, dip = 46; wire += 'Q' + n(x0 + seg / 2) + ' ' + (14 + dip * 2) + ' ' + n(x0 + seg) + ' 14';
      for (var j = 1; j <= per; j++) { var t = j / (per + 1), x = x0 + seg * t, y = 14 + 2 * dip * 2 * t * (1 - t); bulbs += '<g transform="translate(' + n(x) + ' ' + n(y) + ')" style="--i:' + (k++ % 7) + '"><rect x="-3" y="0" width="6" height="6" fill="' + (o.cap || C.ink) + '"/><path class="bulb" d="M-6 9a6 7 0 1 0 12 0q0-3-6-3t-6 3Z" fill="' + (o.bulb || C.sun) + '"/></g>'; }
    }
    return '<svg class="art art-lights ' + (o.cls || '') + '" viewBox="0 0 1200 90" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><path d="' + wire + '" fill="none" stroke="' + (o.wire || C.ink) + '" stroke-width="2"/>' + bulbs + '</svg>';
  };

  /* ---- Auburn, drawn from scratch ---- */
  A.football = function (o) {
    o = o || {};
    return art('0 0 160 110', { cls: 'art-football ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M12 58C30 18 96 6 146 16c8 44-26 82-86 84C34 100 14 86 12 58Z', '#9A5632').f('M110 12q20 0 36 4q2 16-2 30Q124 34 110 12Z', C.white).f('M12 58q0 14 8 24q14 12 32 16Q26 86 12 58Z', C.white)
        .l('M56 74l44-34M60 62l10 12M70 55l10 12M80 47l10 12M90 40l10 12');
    });
  };
  A.pennant = function (o) {
    o = o || {}; var fill = o.fill || C.navy, trim = o.trim || C.orange, txt = o.text || 'AUBURN';
    return '<svg class="art art-pennant ' + (o.cls || '') + '" viewBox="0 0 300 120" aria-hidden="true" focusable="false"><g transform="translate(2.4 1.8)"><path d="M22 14l268 46-268 46Z" fill="' + fill + '"/><path d="M22 14l30 5.200v81.600l-30 5.200Z" fill="' + trim + '"/></g>'
      + '<g fill="none" stroke="' + (o.ink || C.navy) + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M22 14l268 46-268 46ZM52 19v82M14 6v110"/><path d="M22 30h-8M22 90h-8"/></g>'
      + '<text x="64" y="70" font-family="Graduate,Georgia,serif" font-size="' + (o.size || 27) + '" letter-spacing="3" fill="' + (o.color || C.ivory) + '">' + txt + '</text></svg>';
  };
  /* hand-cut tiger stripes, used as an accent strip */
  A.stripes = function (o) {
    o = o || {}; var d = '', xs = [0, 58, 104, 168, 220, 282, 330, 392, 446, 508, 560];
    xs.forEach(function (x, i) {
      var up = i % 2, w = 20 + (i * 7) % 16;
      d += up ? 'M' + x + ' 0q' + (w * .6) + ' 26 ' + (w * .3) + ' 60q' + (w * .5) + '-30 ' + w + '-60Z' : 'M' + x + ' 64q' + (w * .5) + '-24 ' + (w * .2) + '-58q' + (w * .7) + ' 28 ' + w + ' 58Z';
    });
    return '<svg class="art art-stripes ' + (o.cls || '') + '" viewBox="0 0 600 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="600" height="64" fill="' + (o.bg || C.orange) + '"/><path d="' + d + '" fill="' + (o.fill || C.navy) + '"/></svg>';
  };
  A.baseball = function (o) {
    o = o || {};
    return art('0 0 120 120', { cls: 'art-baseball ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s(circ(60, 60, 46), C.white).l('M30 26q22 34 0 68M90 26q-22 34 0 68').l('M36 38l8-3M39 50l9-1M39 62l9 1M36 74l8 3M84 38l-8-3M81 50l-9-1M81 62l-9 1M84 74l-8 3', 'stitch');
    });
  };
  A.gradcap = function (o) {
    o = o || {};
    return art('0 0 170 130', { cls: 'art-gradcap ' + (o.cls || ''), ink: o.ink }, function (a) {
      a.s('M46 62v30q39 24 78 0v-30Z', C.navy).s('M10 50l75-34l75 34l-75 34Z', C.orange).l('M85 50l52 10v34').s('M131 94h12l3 22h-18Z', C.sun);
    });
  };
  /* Samford Hall: brick, two towers, the taller one with the clock. Inner markup for a 400 x 300 box. */
  A.samfordInner = function (o) {
    o = o || {}; var brick = o.brick || C.brick, roof = o.roof || C.navy, trim = o.trim || C.ivory, ink = o.ink || C.navy, win = '';
    var rows = [[196, 22], [236, 22]], cols = [44, 76, 108, 250, 282, 314, 346];
    cols.forEach(function (x) { rows.forEach(function (r) { win += '<path d="M' + x + ' ' + (r[0] + r[1]) + 'v-' + (r[1] - 6) + 'a7 7 0 0 1 14 0v' + (r[1] - 6) + 'Z"/>'; }); });
    return '<g transform="translate(2.4 1.8)"><path d="M26 286v-104h348v104Z" fill="' + brick + '"/><path d="M20 182l10-16h340l10 16Z" fill="' + roof + '"/>'
      + '<path d="M150 286V96h62v190Z" fill="' + brick + '"/><path d="M146 96l35-78l35 78Z" fill="' + roof + '"/><path d="M150 96h62v14h-62Z" fill="' + trim + '"/>'
      + '<path d="M224 286V136h44v150Z" fill="' + brick + '"/><path d="M220 136l26-46l26 46Z" fill="' + roof + '"/>'
      + '<circle cx="181" cy="138" r="17" fill="' + trim + '"/><path d="M166 286v-34a15 15 0 0 1 30 0v34Z" fill="' + roof + '"/>'
      + '<g fill="' + trim + '">' + win + '<path d="M238 190v-22a8 8 0 0 1 16 0v22Z"/><path d="M172 206v-26a9 9 0 0 1 18 0v26Z"/></g></g>'
      + '<g fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M26 286v-104h124M268 182h106v104M20 182l10-16h120M268 166h102l10 16M150 286V96h62v190M146 96l35-78l35 78ZM150 110h62M224 286V136h44v150M220 136l26-46l26 46ZM181 18V4M181 4h10v6h-10M166 286v-34a15 15 0 0 1 30 0v34M8 286h384"/><circle cx="181" cy="138" r="17"/><path d="M181 127v11l8 5"/><g stroke-width="1.6">' + win + '<path d="M238 190v-22a8 8 0 0 1 16 0v22ZM172 206v-26a9 9 0 0 1 18 0v26Z"/></g></g>';
  };
  A.samford = function (o) { o = o || {}; return '<svg class="art art-samford ' + (o.cls || '') + '" viewBox="0 0 400 300" aria-hidden="true" focusable="false">' + A.samfordInner(o) + '</svg>'; };
  /* two oaks at the corner, rolled in white streamers, with the brick gate posts. Inner markup for 400 x 300. */
  A.oaksInner = function (o) {
    o = o || {}; var leaf = o.leaf || C.leaf, trunk = o.trunk || '#7A4A2E', ink = o.ink || C.navy, paper = o.paper || C.white;
    function tree(x, s) {
      function k(v) { return n(v * s); }
      var crown = 'M' + n(x - 70 * s) + ' 150c' + k(-34) + ' -6 ' + k(-40) + ' -52 ' + k(-8) + ' -64c' + k(-6) + ' -36 ' + k(40) + ' -52 ' + k(60) + ' -30c' + k(18) + ' -30 ' + k(70) + ' -22 ' + k(72) + ' 14c' + k(36) + ' 4 ' + k(44) + ' 52 ' + k(10) + ' 66c' + k(-10) + ' 26 ' + k(-56) + ' 30 ' + k(-70) + ' 8c' + k(-18) + ' 20 ' + k(-56) + ' 18 ' + k(-64) + ' 6Z';
      var tr = 'M' + n(x - 12 * s) + ' 286c4-40 2-76-6-112l14 4l8-22l10 24l14-8c-10 40-10 76-4 114Z';
      var st = [[-52, 96, 70], [-22, 78, 96], [10, 70, 110], [40, 84, 88], [66, 104, 60], [-70, 122, 44]].map(function (p, i) { var sx = x + p[0] * s; return 'M' + n(sx) + ' ' + p[1] + 'q' + (i % 2 ? 7 : -7) + ' ' + n(p[2] * .5) + ' 0 ' + p[2]; }).join('');
      return { crown: crown, trunk: tr, st: st };
    }
    var a = tree(118, 1), b = tree(292, .92);
    return '<g transform="translate(2.4 1.8)"><path d="' + a.trunk + b.trunk + '" fill="' + trunk + '"/><path d="' + a.crown + b.crown + '" fill="' + leaf + '"/>'
      + '<path d="M190 286v-46h24v46ZM186 240h32v-10h-32Z" fill="' + C.brick + '"/><circle cx="202" cy="222" r="8" fill="' + C.ivory + '"/></g>'
      + '<g fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="' + a.trunk + b.trunk + a.crown + b.crown + '"/><path d="M190 286v-46h24v46M186 240h32v-10h-32ZM8 286h384"/><circle cx="202" cy="222" r="8"/></g>'
      + '<g class="streamers" fill="none" stroke="' + paper + '" stroke-width="4.5" stroke-linecap="round"><path d="' + a.st + b.st + '"/></g>';
  };
  A.oaks = function (o) { o = o || {}; return '<svg class="art art-oaks ' + (o.cls || '') + '" viewBox="0 0 400 300" aria-hidden="true" focusable="false">' + A.oaksInner(o) + '</svg>'; };
  /* a football stadium from the street: decks, ramps, light towers. Inner markup for 400 x 300. */
  A.stadiumInner = function (o) {
    o = o || {}; var ink = o.ink || C.navy, conc = o.fill || C.sand, deck = o.deck || C.orange, cols = '';
    for (var i = 0; i < 9; i++) cols += 'M' + (52 + i * 37) + ' 286v-78';
    var seats = ''; for (var j = 0; j < 12; j++) seats += 'M' + (48 + j * 27) + ' 122l-4 46';
    return '<g transform="translate(2.4 1.8)"><path d="M30 286v-84h340v84Z" fill="' + conc + '"/><path d="M22 202l24-88h308l24 88Z" fill="' + deck + '"/><path d="M40 114l10-26h300l10 26Z" fill="' + (o.roof || C.navy) + '"/>'
      + '<path d="M60 46h36v20h-36ZM304 46h36v20h-36Z" fill="' + C.ivory + '"/><path d="M168 286v-40a32 32 0 0 1 64 0v40Z" fill="' + (o.roof || C.navy) + '"/></g>'
      + '<g fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M30 286v-84h340v84M22 202l24-88h308l24 88ZM40 114l10-26h300l10 26ZM78 88V66M322 88V66M60 46h36v20h-36ZM304 46h36v20h-36ZM168 286v-40a32 32 0 0 1 64 0v40M8 286h384"/><path stroke-width="1.5" d="' + cols + seats + 'M34 168h332M68 46v20M78 46v20M88 46v20M312 46v20M322 46v20M332 46v20M60 56h36M304 56h36"/></g>';
  };
  A.stadium = function (o) { o = o || {}; return '<svg class="art art-stadium ' + (o.cls || '') + '" viewBox="0 0 400 300" aria-hidden="true" focusable="false">' + A.stadiumInner(o) + '</svg>'; };
  /* basketball arena: low drum with a swooping roof */
  A.arenaInner = function (o) {
    o = o || {}; var ink = o.ink || C.navy, m = ''; for (var i = 0; i < 10; i++) m += 'M' + (58 + i * 32) + ' 286v-86';
    return '<g transform="translate(2.4 1.8)"><path d="M40 286v-90h320v90Z" fill="' + C.sand + '"/><path d="M24 196q176-96 352 0Z" fill="' + C.orange + '"/><path d="M150 286v-52h100v52Z" fill="' + C.navy + '"/></g>'
      + '<g fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M40 286v-90h320v90M24 196q176-96 352 0ZM150 286v-52h100v52M200 234v52M8 286h384"/><path stroke-width="1.5" d="' + m + 'M70 176q130-56 260 0"/></g>';
  };
  /* The Tiny Bar from the street, after their own patio photo: white board-and-batten building,
     dark canopy over the patio, palms in white urns, planter fence, high-tops in pink linen. 1200 x 340. */
  A.storefront = function (o) {
    o = o || {}; var ink = o.ink || C.ink, bat = '', pal = '';
    for (var i = 0; i < 30; i++) bat += 'M' + (332 + i * 18) + ' 96v128';
    function palmTree(x, flip) {
      var f = flip ? -1 : 1, fr = '';
      [[-70, -64], [-84, -22], [-52, -96], [0, -112], [50, -98], [84, -30], [70, -66]].forEach(function (p) { fr += '<path d="M' + x + ' 150q' + (p[0] * .3 * f) + ' ' + (p[1] * .9) + ' ' + (p[0] * f) + ' ' + p[1] + 'q' + (-p[0] * .2 * f) + ' ' + (-p[1] * .1 + 26) + ' ' + (-p[0] * f) + ' ' + (-p[1]) + 'Z"/>'; });
      return { fr: fr, trunk: 'M' + (x - 7) + ' 262q3-60 1-112h12q-2 52 1 112Z', urn: 'M' + (x - 34) + ' 262h68q4 34-12 58h-44q-16-24-12-58Z' };
    }
    var p1 = palmTree(236, 0), p2 = palmTree(900, 1);
    return '<svg class="art art-storefront ' + (o.cls || '') + '" viewBox="0 0 1200 340" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">'
      + '<g transform="translate(3 2)">'
      + '<path d="M320 224V96l250-64l250 64v128Z" fill="' + C.white + '"/><path d="M300 100l270-72l270 72l-10 12l-260-68l-260 68Z" fill="' + (o.roof || C.teal) + '"/>'
      + '<path d="M392 224v-62q178-74 356 0v62Z" fill="' + C.ink + '"/><path d="M392 224v-40h356v40Z" fill="' + C.sky + '"/><path d="M520 224v-52h100v52Z" fill="' + C.ivory + '"/>'
      + '<path d="M120 320v-50h340v50ZM700 320v-50h360v50Z" fill="#E3C79A"/>'
      + '<path d="M500 320l14-70h40l14 70ZM632 320l14-70h40l14 70Z" fill="' + C.rose + '"/>'
      + '<g fill="' + C.leaf + '">' + p1.fr + p2.fr + '</g><path d="' + p1.trunk + p2.trunk + '" fill="#B98A5A"/><path d="' + p1.urn + p2.urn + '" fill="' + C.white + '"/>'
      + '</g><g fill="none" stroke="' + ink + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'
      + '<path d="M320 224V96l250-64l250 64v128M300 100l270-72l270 72l-10 12l-260-68l-260 68ZM392 224v-62q178-74 356 0v62M392 184h356M520 224v-52h100v52M570 172v52M120 320v-50h340v50M700 320v-50h360v50M500 320l14-70h40l14 70M632 320l14-70h40l14 70M506 250h56M638 250h56M20 320h1160"/>'
      + '<path stroke-width="1.3" opacity=".55" d="' + bat + '"/><path stroke-width="1.6" d="M120 286h340M700 286h360M120 303h340M700 303h360"/>'
      + '<g>' + p1.fr + p2.fr + '</g><path d="' + p1.trunk + p2.trunk + p1.urn + p2.urn + '"/></g>'
      + '<path d="M400 190q85 30 170 0q85 30 170 0" fill="none" stroke="' + ink + '" stroke-width="1.6"/><g class="sf-bulbs" fill="' + C.sun + '" stroke="' + ink + '" stroke-width="1.2">' + [0, 1].map(function (h) { return [1, 2, 3, 4, 5].map(function (j2) { var t = j2 / 6, x = 400 + h * 170 + 170 * t, y = 190 + 60 * t * (1 - t); return '<circle cx="' + n(x) + '" cy="' + n(y + 5) + '" r="4.4" style="--i:' + ((h * 5 + j2) % 7) + '"/>'; }).join(''); }).join('') + '</g>'
      + '<text x="880" y="298" text-anchor="middle" font-family="Yellowtail,cursive" font-size="30" fill="' + C.berry + '">Wine Bar</text>'
      + '</svg>';
  };

  /* "Greetings from AUBURN": a big-letter postcard. The scene shows through the letters. */
  A.bigLetters = function (o) {
    o = o || {}; var id = 'bl' + (o.id || '1'), word = o.word || 'AUBURN';
    var scene = '<rect width="1000" height="360" fill="' + C.sun + '"/><rect y="0" width="1000" height="70" fill="' + C.orange + '"/><rect y="70" width="1000" height="50" fill="#F29A4A"/><rect y="120" width="1000" height="44" fill="#F7B86A"/>'
      + '<circle cx="500" cy="250" r="150" fill="' + C.ivory + '"/><circle cx="500" cy="250" r="112" fill="' + C.sun + '"/>'
      + '<g transform="translate(40 70) scale(.92)">' + A.oaksInner({ ink: C.navy }) + '</g><g transform="translate(330 44) scale(.98)">' + A.samfordInner({ ink: C.navy }) + '</g><g transform="translate(640 78) scale(.9)">' + A.stadiumInner({ ink: C.navy }) + '</g>'
      + '<rect y="330" width="1000" height="40" fill="' + C.leaf + '"/>';
    return '<svg class="art art-bigletters ' + (o.cls || '') + '" viewBox="0 0 1000 360" role="img" aria-label="Greetings from Auburn, Alabama: a vintage postcard with Samford Hall, the Toomer’s Corner oaks and the stadium inside the letters"><defs><clipPath id="' + id + '"><text x="500" y="318" text-anchor="middle" font-family="Alfa Slab One,Rockwell,Georgia,serif" font-size="300" textLength="960" lengthAdjust="spacingAndGlyphs">' + word + '</text></clipPath></defs>'
      + '<text x="509" y="326" text-anchor="middle" font-family="Alfa Slab One,Rockwell,Georgia,serif" font-size="300" textLength="960" lengthAdjust="spacingAndGlyphs" fill="' + C.orange + '">' + word + '</text>'
      + '<g clip-path="url(#' + id + ')">' + scene + '</g>'
      + '<text x="500" y="318" text-anchor="middle" font-family="Alfa Slab One,Rockwell,Georgia,serif" font-size="300" textLength="960" lengthAdjust="spacingAndGlyphs" fill="none" stroke="' + C.navy + '" stroke-width="5" stroke-linejoin="round">' + word + '</text></svg>';
  };

  /* small spot illustration by name, for specials, events and menu categories */
  A.spot = function (name, o) {
    o = o || {};
    switch (name) {
      case 'white': return A.wine({ liquid: '#F3E3A0', ink: o.ink, cls: o.cls });
      case 'red': return A.wine({ liquid: C.wine, ink: o.ink, cls: o.cls });
      case 'sparkling': return A.flute({ ink: o.ink, cls: o.cls });
      case 'happy': return A.martini({ ink: o.ink, cls: o.cls });
      case 'bingo': return A.bingo(o);
      case 'cocktails': return A.coupe({ liquid: C.rose, cloud: true, ink: o.ink, cls: o.cls });
      case 'wine': return A.wine({ liquid: C.wine, ink: o.ink, cls: o.cls });
      case 'beer': return A.pint(o);
      case 'mocktails': return A.highball(o);
      case 'bites': return A.knots(o);
      case 'pizza': return A.pizza(o);
      case 'tasting': return A.bottle({ ink: o.ink, cls: o.cls });
      case 'paint': return A.palette(o);
      case 'music': return A.guitar(o);
      case 'celebration': return A.balloons(o);
      case 'seasonal': return A.umbrella(o);
      case 'gameday': return A.football(o);
      default: return A.citrus(o);
    }
  };

  root.TBArt = A;
  if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
