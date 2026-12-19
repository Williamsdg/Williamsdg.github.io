/* Jinsei concept — every illustration, drawn as SVG. window.JZArt (also module.exports for the build).
   All originals: the wordmark is redrawn from Jinsei's sign; the ginkgo follows the dining room mural;
   the lattice follows the vermilion shutters at the entrance. */
(function (root) {
  'use strict';

  /* ---------- the wordmark: J I N S 人生 I (monoline, wide, the kanji stacked in vermilion) ---------- */
  function logo(o) {
    o = o || {};
    var ink = o.ink || 'currentColor', red = o.red || 'var(--shu-sign, #d4412f)', sw = o.weight || 6.4;
    var label = o.label === false ? 'aria-hidden="true"' : 'role="img" aria-label="Jinsei"';
    return '<svg class="' + (o.cls || 'logo') + '" viewBox="-6 -88 520 194" ' + label + ' fill="none" stroke-linecap="butt" stroke-linejoin="miter">' +
      '<g stroke="' + ink + '" stroke-width="' + sw + '">' +
      '<path d="M44 3V64Q44 97 22 97Q3 97 3 75"/>' +                 /* J */
      '<path d="M94 0V100"/>' +                                       /* I */
      '<path d="M139 100V2L198 98V0"/>' +                             /* N */
      '<path d="M325 3H262Q244 3 244 21V31Q244 50 262 50H307Q325 50 325 69V79Q325 97 307 97H243"/>' + /* S */
      '<path d="M504 0V100"/>' +                                      /* I */
      '</g><g stroke="' + red + '" stroke-width="' + (sw * 0.95) + '" stroke-linecap="round">' +
      '<path d="M413 -84Q411 -40 362 -10"/><path d="M412 -50Q426 -24 466 -10"/>' +   /* 人 */
      '<path d="M381 4Q374 26 361 42"/><path d="M372 30H456"/><path d="M413 6V96"/><path d="M377 63H449"/><path d="M362 97H466"/>' + /* 生 */
      '</g></svg>';
  }
  /* the kanji alone, stacked, for the mark and favicon */
  function mark(o) {
    o = o || {}; var red = o.red || 'var(--shu-sign, #d4412f)', sw = o.weight || 7;
    return '<svg class="' + (o.cls || 'mark') + '" viewBox="350 -92 128 196" ' + (o.label ? 'role="img" aria-label="' + o.label + '"' : 'aria-hidden="true"') + ' fill="none" stroke="' + red + '" stroke-width="' + sw + '" stroke-linecap="round">' +
      '<path d="M413 -84Q411 -40 362 -10"/><path d="M412 -50Q426 -24 466 -10"/><path d="M381 4Q374 26 361 42"/><path d="M372 30H456"/><path d="M413 6V96"/><path d="M377 63H449"/><path d="M362 97H466"/></svg>';
  }
  /* a red seal with 人生 cut in reverse; a little ink bleed via displacement */
  var sealN = 0;
  function seal(o) {
    o = o || {}; var id = 'sl' + (++sealN) + (o.id || '');
    return '<svg class="' + (o.cls || 'seal') + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<defs><filter id="' + id + '" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="' + (sealN * 7) + '" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/></filter></defs>' +
      '<g filter="url(#' + id + ')"><rect x="6" y="6" width="88" height="88" rx="9" fill="' + (o.color || 'var(--shu, #a33a2b)') + '"/>' +
      '<rect x="12" y="12" width="76" height="76" rx="5" fill="none" stroke="' + (o.paper || 'var(--washi, #f3eee5)') + '" stroke-width="2.2"/>' +
      '<g fill="none" stroke="' + (o.paper || 'var(--washi, #f3eee5)') + '" stroke-width="5.2" stroke-linecap="round" transform="translate(50 50) scale(.33) translate(-414 -6)">' +
      '<path d="M413 -84Q411 -40 362 -10"/><path d="M412 -50Q426 -24 466 -10"/><path d="M381 4Q374 26 361 42"/><path d="M372 30H456"/><path d="M413 6V96"/><path d="M377 63H449"/><path d="M362 97H466"/></g></g></svg>';
  }

  /* ---------- ginkgo: leaves and branches after the mural on the dining room wall ---------- */
  function leaf(x, y, rot, s, fill, stroke) {
    /* a ginkgo fan: straight sides from the petiole, a broad gently lobed outer edge, a notch at the centre */
    var d = 'M0 0L0 -14L-31 -38Q-33 -47 -25 -52Q-14 -58 -3 -55L0 -47L3 -55Q14 -58 25 -52Q33 -47 31 -38Z';
    var veins = '';
    for (var i = -5; i <= 5; i++) { var a = i * 0.17; veins += 'M0 -15L' + (Math.sin(a) * 36).toFixed(1) + ' ' + (-15 - Math.cos(a) * 36).toFixed(1); }
    return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(1) + ') scale(' + s.toFixed(2) + ')">' +
      '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (0.9 / s).toFixed(2) + '" stroke-linejoin="round"/>' +
      '<path d="' + veins + '" stroke="' + stroke + '" stroke-width="' + (0.5 / s).toFixed(2) + '" fill="none" opacity=".45"/></g>';
  }
  function rand(seed) { var x = seed || 1; return function () { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }
  /* a branch drawn left to right across a w x h box; leaves grow in clusters of 3 to 5 from short spur shoots */
  function ginkgo(o) {
    o = o || {}; var w = o.w || 600, h = o.h || 260, r = rand(o.seed || 7), fill = o.fill || 'var(--ginkgo, #bda57c)', stroke = o.stroke || 'rgba(16,17,16,.6)', sc = o.scale || 1;
    var out = '', twigs = '', y0 = h * (o.y || 0.55), pts = [], N = o.n || 9;
    for (var i = 0; i <= 24; i++) { var t = i / 24; pts.push([t * w, y0 - Math.sin(t * 2.4 + 0.5) * h * 0.16 - t * h * 0.1]); }
    var main = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L');
    for (var j = 0; j < N; j++) {
      var t2 = (j + 0.6 + r() * 0.5) / (N + 0.4), idx = Math.min(24, Math.round(t2 * 24)), p = pts[idx];
      var up = (j % 2 === 0) !== (r() < 0.25), dir = up ? -90 : 90, len = 14 + r() * 22;
      var ang = (dir + (r() - 0.5) * 50) * Math.PI / 180, sx = p[0] + Math.cos(ang) * len, sy = p[1] + Math.sin(ang) * len;
      twigs += 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + sx.toFixed(1) + ' ' + sy.toFixed(1);
      var n = 3 + Math.floor(r() * 3), spread = 150;
      for (var k = 0; k < n; k++) {
        var rot = dir + 90 - spread / 2 + spread * (k + 0.5) / n + (r() - 0.5) * 22;
        out += leaf(sx, sy, rot, (0.62 + r() * 0.42) * sc, fill, stroke);
      }
    }
    return '<svg class="' + (o.cls || 'ginkgo') + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' +
      '<path d="' + main + '" fill="none" stroke="' + (o.branch || fill) + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="' + twigs + '" fill="none" stroke="' + (o.branch || fill) + '" stroke-width="1.6" stroke-linecap="round"/>' + out + '</svg>';
  }
  function singleLeaf(o) {
    o = o || {};
    return '<svg class="' + (o.cls || 'leaf') + '" viewBox="-32 -58 64 62" aria-hidden="true">' + leaf(0, 0, 0, 1, o.fill || 'none', o.stroke || 'currentColor') + '</svg>';
  }

  /* ---------- patterns ---------- */
  function seigaiha(o) {
    o = o || {}; var id = 'sg' + (o.id || ''), c = o.color || 'currentColor', s = o.size || 48;
    var arcs = '';
    for (var i = 1; i <= 4; i++) { var rr = s / 2 * i / 4; arcs += '<path d="M' + (s / 2 - rr) + ' ' + s / 2 + 'A' + rr + ' ' + rr + ' 0 0 1 ' + (s / 2 + rr) + ' ' + s / 2 + '"/>'; }
    var cell = '<g fill="none" stroke="' + c + '" stroke-width="' + (o.weight || 0.8) + '">' + arcs + '</g>';
    return '<svg class="' + (o.cls || 'pattern') + '" aria-hidden="true" width="100%" height="100%"><defs><pattern id="' + id + '" width="' + s + '" height="' + s / 2 + '" patternUnits="userSpaceOnUse">' +
      '<g transform="translate(0 ' + (-s / 4) + ')">' + cell + '</g><g transform="translate(' + (-s / 2) + ' 0)">' + cell + '</g><g transform="translate(' + s / 2 + ' 0)">' + cell + '</g></pattern></defs>' +
      '<rect width="100%" height="100%" fill="url(#' + id + ')"/></svg>';
  }
  /* the entrance shutters: vertical slats, paired rails */
  function lattice(o) {
    o = o || {}; var id = 'lt' + (o.id || ''), c = o.color || 'currentColor', w = o.w || 22, h = o.h || 96;
    return '<svg class="' + (o.cls || 'pattern') + '" aria-hidden="true" width="100%" height="100%"><defs><pattern id="' + id + '" width="' + w + '" height="' + h + '" patternUnits="userSpaceOnUse">' +
      '<path d="M' + (w / 2) + ' 0V' + h + '" stroke="' + c + '" stroke-width="' + (o.weight || 1) + '"/>' +
      '<path d="M0 ' + (h * 0.12) + 'H' + w + 'M0 ' + (h * 0.12 + 5) + 'H' + w + '" stroke="' + c + '" stroke-width="' + ((o.weight || 1) * 0.8) + '"/></pattern></defs>' +
      '<rect width="100%" height="100%" fill="url(#' + id + ')"/></svg>';
  }

  /* ---------- the ink brush: one stroke, used as a mask to reveal a photograph ---------- */
  var BRUSH = 'M-40 360C60 250 170 190 300 176C430 162 520 232 650 226C790 220 870 120 1040 96';
  function brushMask(id) {
    /* three overlapping strokes of different widths + a dry-brush edge; animate --p (0..1) via stroke-dashoffset */
    return '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1200" height="700">' +
      '<filter id="' + id + 'f" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".012 .09" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<g filter="url(#' + id + 'f)" fill="none" stroke="#fff" stroke-linecap="round">' +
      '<path class="bp bp1" d="' + BRUSH + '" stroke-width="300" pathLength="1"/>' +
      '<path class="bp bp2" d="M-40 470C120 420 260 380 420 384C600 388 760 330 1040 300" stroke-width="210" pathLength="1"/>' +
      '<path class="bp bp3" d="M-40 140C140 120 260 70 430 66C620 62 820 20 1040 -10" stroke-width="190" pathLength="1"/>' +
      '</g></mask>';
  }
  /* a standalone decorative stroke (used for dividers and the hand-roll reveal) */
  function brushStroke(o) {
    o = o || {};
    return '<svg class="' + (o.cls || 'brush') + '" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><filter id="bs' + (o.id || '') + '"><feTurbulence type="fractalNoise" baseFrequency=".02 .4" numOctaves="2" seed="' + (o.seed || 3) + '"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter></defs>' +
      '<path d="M10 70C180 40 340 86 520 62C700 38 840 74 990 52" fill="none" stroke="' + (o.color || 'currentColor') + '" stroke-width="' + (o.weight || 18) + '" stroke-linecap="round" filter="url(#bs' + (o.id || '') + ')" pathLength="1"/></svg>';
  }

  /* ---------- the bluefin: an anatomical side profile with the cuts used at Jinsei ---------- */
  var TUNA_BODY = 'M58 204C70 182 112 150 168 132C230 112 330 92 440 92C560 92 690 128 800 182L822 194L800 214C690 262 560 304 440 304C330 304 236 290 172 266C116 246 74 222 58 204Z';
  function tuna(o) {
    o = o || {}; var ink = o.ink || 'var(--washi, #f3eee5)', id = 'tu' + (o.id || '');
    var finletsTop = '', finletsBot = '';
    for (var i = 0; i < 8; i++) {
      var x = 618 + i * 22, yt = 112 + i * 9.2, yb = 286 - i * 8.6;
      finletsTop += '<path d="M' + x + ' ' + yt + 'l9 -11l6 13z"/>';
      finletsBot += '<path d="M' + x + ' ' + yb + 'l9 11l6 -13z"/>';
    }
    var regions = [
      { key: 'kama', d: 'M226 80Q262 200 236 320L338 320Q352 200 330 80Z' },
      { key: 'otoro', d: 'M330 222Q430 206 560 226L560 330L330 330Z' },
      { key: 'toro', d: 'M560 226Q660 222 790 206L800 330L560 330ZM330 80L800 80L800 150Q640 104 440 104Q380 104 330 112Z' },
      { key: 'akami', d: 'M330 112Q380 104 440 104Q640 104 800 150L800 206Q660 222 560 226Q430 206 330 222Z' }
    ];
    return '<svg class="' + (o.cls || 'tuna') + '" viewBox="20 20 960 360" role="img" aria-labelledby="' + id + 't">' +
      '<title id="' + id + 't">Side profile of a bluefin tuna showing where each cut comes from</title>' +
      '<defs><clipPath id="' + id + 'c"><path d="' + TUNA_BODY + '"/></clipPath>' +
      '<pattern id="' + id + 'h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V7" stroke="' + ink + '" stroke-width=".6" opacity=".35"/></pattern></defs>' +
      /* fins behind the body */
      '<g fill="none" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round">' +
      '<path class="fin" d="M334 98C346 70 372 56 402 54C392 70 396 84 420 94" />' +            /* first dorsal (spiny) */
      '<path class="fin" d="M524 104C548 74 568 44 590 30C590 60 596 92 610 118" />' +            /* second dorsal (sickle) */
      '<path class="fin" d="M560 292C580 316 600 344 616 362C620 336 622 308 628 282" />' +        /* anal */
      '<path class="fin" d="M810 194C850 150 892 98 936 50C916 120 904 160 902 198C904 236 916 276 936 346C892 298 850 246 810 206Z" />' + /* lunate tail */
      '</g><g fill="' + ink + '" opacity=".5">' + finletsTop + finletsBot + '</g>' +
      /* the cuts, clipped to the body */
      '<g clip-path="url(#' + id + 'c)" class="cuts">' + regions.map(function (r) { return '<path class="cut cut-' + r.key + '" data-cut="' + r.key + '" d="' + r.d + '"/>'; }).join('') + '</g>' +
      /* the body and its details */
      '<g fill="none" stroke="' + ink + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="' + TUNA_BODY + '" stroke-width="2"/>' +
      '<path d="M232 126C252 170 254 226 238 274" opacity=".85"/>' +                               /* gill cover */
      '<path d="M214 136C226 172 228 222 216 258" opacity=".4"/>' +
      '<path d="M62 204C84 208 104 210 128 208" />' +                                             /* mouth */
      '<circle cx="152" cy="180" r="13"/><circle cx="152" cy="180" r="6" fill="' + ink + '"/>' +
      '<path d="M258 214C300 220 350 232 400 252C352 246 300 236 262 226Z" fill="url(#' + id + 'h)"/>' + /* pectoral fin */
      '<path d="M440 100C560 110 690 150 806 196" stroke-dasharray="2 6" opacity=".45"/>' +       /* lateral line */
      '<path d="M786 186L812 194L786 204" opacity=".7"/>' +                                       /* keel */
      '</g>' +
      /* labels */
      '<g class="tuna-labels" font-family="var(--sans, sans-serif)" font-size="15" letter-spacing="2" fill="' + ink + '">' +
      '<g class="lbl" data-cut="kama"><path d="M282 72V44H252" stroke="' + ink + '" fill="none" stroke-width=".8"/><text x="248" y="40" text-anchor="end">KAMA</text></g>' +
      '<g class="lbl" data-cut="akami"><path d="M600 168V60H680" stroke="' + ink + '" fill="none" stroke-width=".8"/><text x="686" y="64">AKAMI</text></g>' +
      '<g class="lbl" data-cut="otoro"><path d="M440 286V352H392" stroke="' + ink + '" fill="none" stroke-width=".8"/><text x="386" y="356" text-anchor="end">O-TORO</text></g>' +
      '<g class="lbl" data-cut="toro"><path d="M690 262V352H748" stroke="' + ink + '" fill="none" stroke-width=".8"/><text x="754" y="356">TORO</text></g>' +
      '</g></svg>';
  }

  /* ---------- an open-faced hand roll, in layers (nori, rice, fish, garnish) for the scroll sequence ---------- */
  function handroll(o) {
    o = o || {}; var ink = o.ink || 'var(--washi, #f3eee5)';
    var grains = '', r = rand(11);
    for (var i = 0; i < 70; i++) { var gx = 250 + r() * 300, gy = 196 + r() * 64; if (Math.abs(gy - 228) > 30 + Math.sin(gx / 40) * 4) continue; grains += '<ellipse cx="' + gx.toFixed(1) + '" cy="' + gy.toFixed(1) + '" rx="5.2" ry="2.6" transform="rotate(' + ((r() - 0.5) * 70).toFixed(0) + ' ' + gx.toFixed(1) + ' ' + gy.toFixed(1) + ')"/>'; }
    var fish = '', r2 = rand(23);
    for (var j = 0; j < 26; j++) { var fx = 290 + r2() * 220, fy = 196 + r2() * 34 - Math.sin((fx - 290) / 220 * Math.PI) * 20; var s = 9 + r2() * 9; fish += '<rect x="' + fx.toFixed(1) + '" y="' + fy.toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + (s * 0.8).toFixed(1) + '" rx="2" transform="rotate(' + ((r2() - 0.5) * 50).toFixed(0) + ' ' + fx.toFixed(1) + ' ' + fy.toFixed(1) + ')" fill="' + ['#9e2b2e', '#b63b3a', '#c95a52', '#d77d6f'][j % 4] + '"/>'; }
    var scal = '', r3 = rand(5);
    for (var k = 0; k < 16; k++) { var sx = 320 + r3() * 160, sy = 186 + r3() * 18 - Math.sin((sx - 320) / 160 * Math.PI) * 18; scal += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="' + (3 + r3() * 2.4).toFixed(1) + '"/>'; }
    var noriTex = '';
    for (var n = 0; n < 18; n++) noriTex += '<path d="M' + (170 + n * 26) + ' 150q8 70 -4 150" />';
    return '<svg class="' + (o.cls || 'handroll') + '" viewBox="120 90 560 300" role="img" aria-label="An open-faced hand roll built in four layers: nori, rice, chopped bluefin toro and scallion">' +
      '<g class="hr-layer hr-nori"><path d="M160 150Q400 120 640 150L626 300Q400 330 174 300Z" fill="#1c2420" stroke="' + ink + '" stroke-width="1.2"/>' +
      '<g stroke="#2c3a33" stroke-width="1.4" fill="none" opacity=".9">' + noriTex + '</g></g>' +
      '<g class="hr-layer hr-rice"><path d="M236 232Q240 196 300 192Q400 184 500 192Q566 198 566 232Q560 266 500 270Q400 278 300 270Q238 266 236 232Z" fill="#efe9dd"/>' +
      '<g fill="#fffdf6" stroke="#d9d0bf" stroke-width=".6">' + grains + '</g></g>' +
      '<g class="hr-layer hr-fish">' + fish + '</g>' +
      '<g class="hr-layer hr-garnish"><g fill="#6c9a46" stroke="#a9c97c" stroke-width=".8">' + scal + '</g>' +
      '<path d="M520 206q12 -10 22 0q-4 12 -22 0z" fill="#9fb85a" stroke="#c9d98f" stroke-width=".8"/></g>' +
      '<g class="hr-labels" fill="none" stroke="' + ink + '" stroke-width=".8">' +
      '<g class="hl hl-nori"><path d="M610 160L650 120H676"/></g>' +
      '<g class="hl hl-rice"><path d="M260 262L214 320H190"/></g>' +
      '<g class="hl hl-fish"><path d="M420 200L430 120H470"/></g>' +
      '<g class="hl hl-garnish"><path d="M532 206L582 340H612"/></g></g>' +
      '</svg>';
  }

  /* ---------- glassware for the cocktail explorer; liquid colour + fill level come from CSS vars ---------- */
  var GLASS = {
    coupe: { body: 'M60 40H180Q178 104 120 112Q62 104 60 40Z', liquid: 'M66 52H174Q168 100 120 106Q72 100 66 52Z', stem: 'M120 112V214M86 222H154' },
    martini: { body: 'M44 36H196L120 124Z', liquid: 'M58 46H182L120 116Z', stem: 'M120 124V214M84 222H156' },
    rocks: { body: 'M66 90H174L166 214H74Z', liquid: 'M72 124H168L162 206H78Z', stem: 'M74 214H166' },
    highball: { body: 'M84 40H156L150 220H90Z', liquid: 'M88 70H152L147 212H93Z', stem: 'M90 220H150' }
  };
  function glass(kind, o) {
    o = o || {}; var g = GLASS[kind] || GLASS.coupe, ink = o.ink || 'var(--washi, #f3eee5)', id = 'gl' + (o.id || kind);
    return '<svg class="glass glass-' + kind + '" viewBox="20 10 200 230" aria-hidden="true">' +
      '<defs><clipPath id="' + id + '"><path d="' + g.liquid + '"/></clipPath>' +
      '<linearGradient id="' + id + 'g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".25" stop-color="#fff" stop-opacity=".22"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<g clip-path="url(#' + id + ')"><rect class="liq" x="20" y="10" width="200" height="230" fill="var(--liq, #c98a4b)"/>' +
      (kind === 'rocks' || kind === 'highball' ? '<g class="ice" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".35"><rect x="96" y="' + (kind === 'rocks' ? 140 : 96) + '" width="34" height="30" rx="4" transform="rotate(12 113 150)"/><rect x="118" y="' + (kind === 'rocks' ? 162 : 140) + '" width="30" height="28" rx="4" transform="rotate(-9 133 176)"/></g>' : '') +
      '</g>' +
      '<path d="' + g.body + '" fill="url(#' + id + 'g)" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="' + g.stem + '" fill="none" stroke="' + ink + '" stroke-width="1.6" stroke-linecap="round"/></svg>';
  }

  /* ---------- ink plates for dishes Jinsei has not photographed yet ---------- */
  var PLATES = {
    empty: function () { return '<ellipse cx="200" cy="152" rx="150" ry="96"/><ellipse cx="200" cy="152" rx="132" ry="82" opacity=".4"/>'; },
    scallop: function (ink, red) {
      var s = '', r = rand(3);
      for (var i = 0; i < 5; i++) { var a = -0.9 + i * 0.45, x = 200 + Math.cos(a) * 62, y = 150 + Math.sin(a) * 62 * 0.62; s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="34" ry="26" fill="#efe4d2" fill-opacity=".1"/><ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="34" ry="26"/><ellipse cx="' + (x - 3).toFixed(1) + '" cy="' + (y - 2).toFixed(1) + '" rx="22" ry="15" opacity=".5"/>'; }
      for (var j = 0; j < 14; j++) { var cx = 130 + r() * 140, cy = 105 + r() * 90; s += '<path d="M' + cx.toFixed(0) + ' ' + cy.toFixed(0) + 'l' + (10 + r() * 14).toFixed(0) + ' ' + ((r() - 0.5) * 6).toFixed(0) + '" stroke="#8fb35a"/>'; }
      return '<ellipse cx="200" cy="152" rx="150" ry="96"/><ellipse cx="200" cy="152" rx="132" ry="82" opacity=".4"/>' + s +
        '<g fill="' + red + '" stroke="none"><circle cx="176" cy="122" r="1.8"/><circle cx="232" cy="170" r="1.6"/><circle cx="210" cy="132" r="1.4"/></g>';
    },
    kadoma: function (ink, red) {
      var s = '';
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
        var x = 108 + j * 64 + i * 10, y = 82 + i * 50;
        s += '<path d="M' + x + ' ' + (y + 28) + 'l46 0l6 14l-46 0z" fill="#c99a5a" fill-opacity=".18"/><path d="M' + x + ' ' + (y + 28) + 'l46 0l6 14l-46 0z"/>' +
          '<path d="M' + (x + 4) + ' ' + (y + 28) + 'q22 -26 44 0" fill="#b63b3a" fill-opacity=".35"/><path d="M' + (x + 4) + ' ' + (y + 28) + 'q22 -26 44 0"/>' +
          '<circle cx="' + (x + 26) + '" cy="' + (y + 12) + '" r="6" stroke="#8fb35a"/><circle cx="' + (x + 26) + '" cy="' + (y + 12) + '" r="2.4" stroke="#8fb35a"/>';
      }
      return '<rect x="84" y="88" width="250" height="168" rx="6" transform="rotate(-4 200 172)"/>' + s;
    },
    gulf: function (ink, red) {
      var fan = '';
      for (var i = 0; i < 7; i++) fan += '<path d="M' + (150 + i * 16) + ' 214q22 -40 54 -54" stroke="#d8c27a"/>';
      return '<path d="M70 120C110 92 170 82 230 88C270 92 300 104 320 118L352 96L346 132L356 166L320 146C300 160 266 172 230 174C170 178 112 166 70 136C64 130 64 126 70 120Z"/>' +
        '<circle cx="104" cy="118" r="5"/><path d="M140 96C150 116 150 142 142 162" opacity=".7"/><path d="M180 88L196 66L232 64L268 90" opacity=".7"/>' +
        '<path d="M170 172l14 18l22 -14" opacity=".7"/><path d="M110 128q80 10 210 4" stroke-dasharray="2 6" opacity=".45"/>' + fan +
        '<g fill="' + red + '" stroke="none"><circle cx="300" cy="214" r="2"/></g>';
    },
    collar: function (ink, red) {
      return '<ellipse cx="200" cy="168" rx="160" ry="92"/><path d="M110 196C120 136 160 94 214 84C260 78 300 98 312 128C292 140 262 150 236 176C210 202 170 222 128 222C116 216 110 206 110 196Z" fill="#c99a5a" fill-opacity=".14"/>' +
        '<path d="M110 196C120 136 160 94 214 84C260 78 300 98 312 128C292 140 262 150 236 176C210 202 170 222 128 222C116 216 110 206 110 196Z"/>' +
        '<path d="M214 84C222 120 220 156 204 194" opacity=".6"/><path d="M236 176C262 196 284 222 290 248C266 232 248 214 236 194" opacity=".8"/>' +
        '<path d="M270 102l-10 22M286 110l-12 22M252 96l-8 22" opacity=".5"/>' +
        '<path d="M300 210q24 -4 36 14q-22 14 -36 -14z" fill="#e6cf6a" fill-opacity=".2" stroke="#d8c27a"/>';
    },
    lobster: function (ink, red) {
      var segs = '';
      for (var i = 0; i < 6; i++) segs += '<path d="M' + (180 + i * 22) + ' ' + (130 - i * 2) + 'q4 26 0 52" opacity=".7"/>';
      return '<path d="M96 156C110 128 150 120 186 126L300 116C322 116 342 130 348 152C342 174 322 186 300 186L186 180C150 186 110 182 96 156Z" fill="' + red + '" fill-opacity=".12"/>' +
        '<path d="M96 156C110 128 150 120 186 126L300 116C322 116 342 130 348 152C342 174 322 186 300 186L186 180C150 186 110 182 96 156Z"/>' + segs +
        '<path d="M348 152l28 -16l10 18l-10 18z"/><path d="M96 150C70 118 60 92 64 64M100 146C84 112 90 84 104 60" opacity=".7"/>' +
        '<path d="M140 132C122 106 100 94 72 96C60 106 62 120 76 124C96 118 112 122 126 138"/><path d="M140 180C122 206 100 218 72 216C60 206 62 192 76 188C96 194 112 190 126 174"/>' +
        '<path d="M200 182l-8 22M226 182l-6 22M252 180l-4 22M200 124l-8 -22M226 122l-6 -22" opacity=".6"/><circle cx="118" cy="148" r="2.4" fill="' + ink + '"/>';
    }
  };
  function plate(kind, o) {
    o = o || {}; var ink = o.ink || 'var(--ginkgo, #bda57c)', red = o.red || 'var(--shu, #a33a2b)';
    var f = PLATES[kind]; if (!f) return '';
    return '<svg class="plate plate-' + kind + '" viewBox="40 30 340 250" role="img" aria-label="' + (o.label || 'Ink drawing of the dish') + '">' +
      '<g fill="none" stroke="' + ink + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + f(ink, red) + '</g></svg>';
  }

  /* ---------- small marks ---------- */
  var ICON = {
    raw: '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 9c2.4-3.8 6.4-4.6 10-2l2-2v6l-2-2c-3.6 2.6-7.6 1.8-10-2z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="5" cy="8.4" r=".9" fill="currentColor"/></svg>',
    plus: '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.4"/></svg>',
    check: '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    arrowL: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    arrowR: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    close: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="1.4"/></svg>',
    menu: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18M3 16h18" stroke="currentColor" stroke-width="1.4"/></svg>',
    phone: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5l2.6 3.2-1.6 2.2c1 2.2 2.9 4.1 5.2 5.2l2.2-1.6 3.2 2.6-1.4 3.2C10.5 18 6 13.5 3.4 6.9z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    pin: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0113 0c0 4.8-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="10" r="2.2" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    bag: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    book: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    cal: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14" rx="1" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" stroke="currentColor" stroke-width="1.3"/></svg>',
    table: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16M6 9l-1 10M18 9l1 10M8 5h8" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    search: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="1.3"/></svg>',
    print: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    ig: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="16.8" cy="7.2" r=".9" fill="currentColor"/></svg>',
    fb: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 20v-7h2.4l.4-2.8h-2.8V8.5c0-.8.3-1.4 1.4-1.4h1.5V4.6c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7v2h-2.4V13h2.4v7" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    expand: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
  };

  var api = { logo: logo, mark: mark, seal: seal, ginkgo: ginkgo, leaf: singleLeaf, seigaiha: seigaiha, lattice: lattice, brushMask: brushMask, brushStroke: brushStroke, BRUSH: BRUSH, tuna: tuna, handroll: handroll, glass: glass, plate: plate, PLATES: Object.keys(PLATES), icon: ICON };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.JZArt = api;
})(typeof window !== 'undefined' ? window : globalThis);
