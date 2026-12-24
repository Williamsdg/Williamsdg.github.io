/* The illustrated resort & marina plan. Geometry is traced from the club's own published property map
   (property-map-includes-b-dock-t-head-b21-b22.pdf, 1500 x 911). Illustrative, not to scale. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BGMAP = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var W = 1000, H = 640, K = .740, OX = 78, OY = 96, PY = 28;
  var X = function (x) { return +((x - OX) * K).toFixed(1); }, Y = function (y) { return +((y - OY) * K + PY).toFixed(1); };
  var R = function (x1, y1, x2, y2, cls, extra) { return '<rect class="' + cls + '" x="' + X(x1) + '" y="' + Y(y1) + '" width="' + (X(x2) - X(x1)).toFixed(1) + '" height="' + (Y(y2) - Y(y1)).toFixed(1) + '"' + (extra || '') + '/>'; };
  var P = function (pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1]); }).join(''); };
  var Tx = function (x, y, t, cls, anchor) { return '<text class="' + (cls || 'mt') + '" x="' + X(x) + '" y="' + Y(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + t + '</text>'; };
  var palm = function (x, y, s) { s = s || 1; return '<g class="m-palm" transform="translate(' + X(x) + ' ' + Y(y) + ') scale(' + s + ')"><path d="M0 0c-9-5-18-4-24 2 8-2 16-1 24-2zm0 0c-4-9-12-13-21-11 8 2 15 6 21 11zm0 0c1-10 8-16 17-16-7 4-12 9-17 16zm0 0c8-6 18-6 25 0-9-1-17-1-25 0zm0 0c8 1 14 6 17 14-5-5-11-10-17-14z"/></g>'; };
  var boat = function (x, y, len, flip) { var w = 15 * K, l = len * K; return '<path class="m-boat" transform="translate(' + X(x) + ' ' + Y(y) + ')' + (flip ? ' scale(-1 1)' : '') + '" d="M0 ' + (-w / 2).toFixed(1) + 'h' + (l * .700).toFixed(1) + 'q' + (l * .300).toFixed(1) + ' ' + (w / 2).toFixed(1) + ' 0 ' + w.toFixed(1) + 'H0z"/>'; };

  function build() {
    var s = '', i, y;
    // water texture
    var waves = ''; for (i = 0; i < 46; i++) { var wx = (i * 137) % 980 + 10, wy = 420 + ((i * 71) % 210); if (wy < 440 && wx > 100 && wx < 900) continue; waves += '<path d="M' + wx + ' ' + wy + 'q6-5 12 0t12 0"/>'; }
    for (i = 0; i < 10; i++) waves += '<path d="M' + ((i * 53) % 60 + 6) + ' ' + (60 + i * 34) + 'q6-5 12 0t12 0"/>';
    s += '<rect class="m-sea" width="' + W + '" height="' + H + '"/><g class="m-waves">' + waves + '</g>';
    // soundings (decorative depth marks, clearly not navigational)
    // land
    s += '<path class="m-land" d="' + P([[112, 112], [1322, 112], [1322, 240], [1306, 240], [1306, 546], [120, 546], [120, 318], [112, 318]]) + 'z"/>';
    s += '<path class="m-shore" d="' + P([[120, 546], [1306, 546]]) + '"/>';
    // highway + entrance
    s += R(92, 82, 1326, 116, 'm-road') + '<path class="m-roadline" d="M' + X(100) + ' ' + Y(99) + 'H' + X(1320) + '"/>';
    s += Tx(700, 104, 'THE HIGHWAY · ALICE TOWN', 'mt mt-road', 'middle');
    s += Tx(640, 72, 'RADIO BEACH: FOOTSTEPS ACROSS THE ROAD ↑', 'mt mt-tiny', 'middle');
    s += '<path class="m-path" d="' + P([[368, 116], [368, 250], [338, 250], [338, 500], [520, 500]]) + '"/><path class="m-path" d="' + P([[338, 250], [500, 250], [500, 356], [610, 356]]) + '"/><path class="m-path" d="' + P([[610, 356], [870, 356], [870, 500]]) + '"/>';
    // boardwalk + docks
    s += R(120, 546, 1332, 566, 'm-deck') + R(1288, 240, 1306, 566, 'm-deck');
    var dock = function (x, top, bot, fingers, w) { var o = R(x - 7, top, x + 7, bot, 'm-deck'); fingers.forEach(function (fy) { o += R(x - w, fy, x + w, fy + 7, 'm-deck m-finger'); }); return o; };
    s += R(120, 566, 134, 858, 'm-deck') + R(120, 690, 200, 700, 'm-deck m-finger') + R(120, 770, 186, 778, 'm-deck m-finger') + R(120, 846, 186, 858, 'm-deck m-finger');
    s += dock(475, 566, 858, [578, 604, 672, 704, 760, 848], 50) + dock(913, 566, 858, [578, 604, 628, 664, 692, 848], 56) + dock(1296, 566, 858, [580, 616, 672, 700, 848], 62);
    // slip numbers, as printed on the club's plan
    var nums = function (letter, lx, rx, y0) { var o = ''; for (var k = 0; k < 11; k++) { var yy = y0 + k * 24.800; o += Tx(lx, yy, letter + (k * 2 + 2), 'mt mt-slip', 'middle') + Tx(rx, yy, letter + (k * 2 + 1), 'mt mt-slip', 'middle'); } return o; };
    s += nums('B', 383, 567, 610) + nums('C', 807, 1011, 604) + nums('D', 1210, 1376, 610);
    [['A7', 330, 600], ['A9', 330, 627], ['A11', 200, 731], ['A13', 200, 757], ['A15', 200, 784], ['A17', 200, 810], ['A21', 200, 836]].forEach(function (a) { s += Tx(a[1], a[2], a[0], 'mt mt-slip', 'middle'); });
    s += Tx(160, 536, 'DOCK A', 'mt mt-dock', 'middle') + Tx(475, 536, 'DOCK B', 'mt mt-dock', 'middle') + Tx(913, 536, 'DOCK C', 'mt mt-dock', 'middle') + Tx(1252, 536, 'DOCK D', 'mt mt-dock', 'middle');
    // a few boats in their slips (decorative)
    [[412, 622, 50, 0], [412, 696, 44, 0], [498, 646, 52, 0], [498, 796, 46, 0], [412, 820, 42, 0], [846, 646, 56, 0], [936, 620, 58, 0], [936, 744, 50, 0], [846, 794, 48, 0], [1228, 646, 54, 0], [1318, 720, 50, 0], [1228, 794, 46, 0], [146, 740, 40, 0], [146, 812, 36, 0]].forEach(function (b) { s += boat(b[0], b[1], b[2], b[3]); });
    // buildings
    var B = function (x1, y1, x2, y2, cls, lines, small) { var o = R(x1, y1, x2, y2, 'm-bld ' + (cls || '')); if (lines) { var cy = (y1 + y2) / 2 - (lines.length - 1) * (small ? 5.500 : 7.500); lines.forEach(function (ln, k) { o += Tx((x1 + x2) / 2, cy + k * (small ? 11.500 : 15) + 4, ln, 'mt mt-b' + (small ? ' mt-sm' : ''), 'middle'); }); } return o; };
    s += B(120, 142, 215, 250, 'm-svc', ['Storage &', 'Management'], 1) + B(128, 256, 222, 320, 'm-svc', ['Engineering'], 1) + B(240, 284, 300, 320, 'm-svc', ['Prep'], 1);
    s += R(215, 142, 333, 250, 'm-park') + Tx(274, 190, 'GOLF CART', 'mt mt-sm', 'middle') + Tx(274, 204, 'PARKING', 'mt mt-sm', 'middle');
    s += B(392, 140, 462, 255, 'm-svc');
    s += B(464, 172, 662, 246, 'm-stay', ['Rooms 201–206', 'Suites 401 & 402']) + B(709, 175, 960, 246, 'm-stay', ['Rooms 101–114 · 207–221']);
    s += '<path class="m-bld m-stay" d="' + P([[960, 175], [1105, 215], [1088, 282], [960, 246]]) + 'z"/>';
    s += B(345, 257, 462, 320, 'm-shop') + B(345, 322, 462, 434, 'm-svc2');
    s += B(138, 322, 222, 434, 'm-adv') + B(240, 322, 313, 434, 'm-svc', ['Event Tent', '· Security'], 1);
    s += B(511, 248, 598, 350, 'm-dine');
    s += '<path class="m-pool" d="M' + X(640) + ' ' + Y(290) + 'c8-30 60-40 96-22 34 16 70 20 62 56-8 34-56 44-92 30-30-12-76-24-66-64z"/>' ;
    s += B(511, 367, 857, 493, 'm-dine m-dine-main') + Tx(600, 388, 'UPSTAIRS: RESTAURANT & CONCH BAR', 'mt mt-tiny') + Tx(600, 484, 'DOWNSTAIRS: GAME ROOM · SHOWERS', 'mt mt-tiny');
    s += '<g class="m-stairs">' + R(585, 352, 603, 367, 'm-stair') + R(838, 352, 856, 367, 'm-stair') + R(820, 478, 838, 493, 'm-stair') + '</g>';
    [[878, 287, 957, 354, '301·302'], [985, 320, 1064, 388, '305·306'], [1098, 320, 1178, 388, '307·308'], [1197, 310, 1278, 376, '311·312'], [921, 397, 1000, 463, '303·304'], [1199, 395, 1279, 461, '309·310']].forEach(function (c) { s += B(c[0], c[1], c[2], c[3], 'm-cot', [c[4]], 1); });
    s += B(138, 568, 238, 602, 'm-other') + B(138, 610, 238, 652, 'm-adv', ['Watersports'], 1) + R(240, 566, 316, 656, 'm-park') + Tx(278, 608, 'outdoor', 'mt mt-sm', 'middle') + Tx(278, 620, 'seating', 'mt mt-sm', 'middle');
    s += '<g class="m-tower" transform="translate(' + X(368) + ' ' + Y(470) + ')"><path d="M-7 14 0-16 7 14M-5 4h10M-3-6h6"/></g>' ;
    s += Tx(136, 466, 'Bimini Blue & dive boats', 'mt mt-sm') + Tx(136, 508, 'Floating dock · seaplane', 'mt mt-sm') + Tx(196, 680, '← cleaning station', 'mt mt-sm');
    s += '<g class="m-palms">' + [[250, 470, 1], [300, 505, .800], [480, 520, .900], [640, 250, .800], [822, 270, .900], [900, 380, 1], [1040, 300, .800], [1090, 430, 1], [1180, 480, .900], [1250, 300, .800], [1000, 500, 1], [620, 520, .800], [900, 520, .800], [1220, 250, .700]].map(function (p) { return palm(p[0], p[1], p[2]); }).join('') + '</g>';
    // compass
    // orientation: the club says Dock A is the southernmost pier, so north is to the right of this plan
    s += '<g class="m-rose" transform="translate(' + (W - 66) + ' 66)"><circle r="30"/><path class="m-rose-n" d="M30 0 0-7v14z"/><path d="M-30 0 0-7v14zM0-30-7 0h14zM0 30-7 0h14z"/><text x="40" y="5">N</text></g>';
    return s;
  }
  var ROUTES = {
    boat: [P([[128, 700], [128, 556], [1296, 556], [1296, 700]]), P([[475, 700], [475, 556]]), P([[913, 700], [913, 556]]), P([[829, 556], [829, 493]]), P([[560, 556], [560, 500], [594, 500], [594, 367]])],
    stay: [P([[800, 246], [800, 254], [870, 254], [870, 356], [847, 356], [847, 367]]), P([[800, 254], [612, 254], [612, 300], [598, 300]]), P([[1090, 395], [1090, 500], [870, 500], [870, 478], [838, 478]])],
    town: [P([[368, 116], [368, 250], [500, 250], [500, 300], [511, 300]]), P([[500, 300], [500, 356], [594, 356], [594, 367]])]
  };
  return { W: W, H: H, X: X, Y: Y, svg: build, routes: ROUTES };
});
