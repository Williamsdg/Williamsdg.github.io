/* Green Carts Bimini concept: original SVG illustration (window.GCA). Runs in Node (build) and the browser. */
(function (g) {
  'use strict';
  var C = { deep: '#075C43', green: '#48B749', turq: '#00C9C8', ocean: '#063C51', sand: '#FFF7E8', sand2: '#F3E2BD', sun: '#FFD34E', coral: '#FF765C', white: '#fff', ink: '#0B2B26' };
  var A = { C: C };

  /* four-leaf clover, the mark in their logo */
  A.clover = function (cx, cy, r, fill) {
    var l = '', s = r / 10;
    [0, 90, 180, 270].forEach(function (a) { l += '<path transform="rotate(' + a + ' ' + cx + ' ' + cy + ')" d="M' + cx + ' ' + cy + 'c' + (-6 * s) + ' ' + (-3 * s) + ' ' + (-7 * s) + ' ' + (-10 * s) + ' ' + (-2.6 * s) + ' ' + (-10 * s) + 'c' + (1.8 * s) + ' 0 ' + (2.6 * s) + ' ' + (1.2 * s) + ' ' + (2.6 * s) + ' ' + (2.2 * s) + 'c0 ' + (-1 * s) + ' ' + (0.8 * s) + ' ' + (-2.2 * s) + ' ' + (2.6 * s) + ' ' + (-2.2 * s) + 'c' + (4.4 * s) + ' 0 ' + (3.4 * s) + ' ' + (7 * s) + ' ' + (-2.6 * s) + ' ' + (10 * s) + 'z"/>'; });
    return '<g fill="' + (fill || C.deep) + '">' + l + '<path d="M' + cx + ' ' + cy + 'q' + (3 * s) + ' ' + (6 * s) + ' ' + (1.5 * s) + ' ' + (11 * s) + '" fill="none" stroke="' + (fill || C.deep) + '" stroke-width="' + (1.4 * s) + '" stroke-linecap="round"/></g>';
  };

  /* side-view golf cart, 220 x 150. opts: seats 4|6, body colour, cls */
  A.cart = function (o) {
    o = o || {}; var body = o.body || C.green, six = o.seats === 6, w = six ? 262 : 220, dx = six ? 42 : 0;
    function wheel(x) { return '<g class="gc-wheel" style="transform-origin:' + x + 'px 118px"><circle cx="' + x + '" cy="118" r="18" fill="' + C.ink + '"/><circle cx="' + x + '" cy="118" r="8.5" fill="' + C.sand + '"/><path d="M' + x + ' 110v16M' + (x - 8) + ' 118h16" stroke="' + C.ink + '" stroke-width="2.2" stroke-linecap="round"/></g>'; }
    function bench(x) { return '<rect x="' + x + '" y="46" width="11" height="36" rx="5" fill="' + C.sand2 + '" stroke="' + C.ink + '" stroke-width="2"/><rect x="' + (x + 4) + '" y="70" width="40" height="14" rx="6" fill="' + C.sand2 + '" stroke="' + C.ink + '" stroke-width="2"/>'; }
    var s = '<svg class="gc-cart ' + (o.cls || '') + '" viewBox="0 0 ' + w + ' 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">';
    s += '<ellipse cx="' + (w / 2) + '" cy="139" rx="' + (w / 2 - 22) + '" ry="6" fill="' + C.ink + '" opacity=".16"/>';
    s += '<path d="M40 24L34 92M' + (156 + dx) + ' 24l20 62" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>' + (six ? '<path d="M118 24v60" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/>' : '');
    s += '<path d="M' + (158 + dx) + ' 30l17 52" stroke="' + C.turq + '" stroke-width="7" stroke-linecap="round" opacity=".5"/>';
    s += '<rect x="22" y="12" width="' + (150 + dx) + '" height="13" rx="6.5" fill="' + C.sand + '" stroke="' + C.ink + '" stroke-width="2.5"/>';
    s += bench(62 + dx) + (six ? bench(62) : '');
    s += '<rect x="' + (six ? 20 : 40) + '" y="52" width="10" height="32" rx="5" fill="' + C.sand2 + '" stroke="' + C.ink + '" stroke-width="2" transform="rotate(-8 45 70)"/>';
    s += '<path d="M' + (146 + dx) + ' 86l-12-22" stroke="' + C.ink + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="' + (132 + dx) + '" cy="61" r="7.5" fill="none" stroke="' + C.ink + '" stroke-width="3.5"/>';
    s += '<path d="M16 112V96a10 10 0 0 1 10-10h' + (128 + dx) + 'l24 3a26 26 0 0 1 24 20v3z" fill="' + body + '" stroke="' + C.ink + '" stroke-width="2.5" stroke-linejoin="round"/>';
    s += '<path d="M16 104h' + (186 + dx) + '" stroke="' + C.ink + '" stroke-width="2" opacity=".25"/>';
    s += '<rect x="6" y="104" width="22" height="7" rx="3.5" fill="' + C.ink + '"/><circle cx="' + (194 + dx) + '" cy="100" r="4.5" fill="' + C.sun + '" stroke="' + C.ink + '" stroke-width="1.5"/>';
    s += '<circle cx="' + (104 + dx / 2) + '" cy="99" r="9.5" fill="' + C.white + '" stroke="' + C.ink + '" stroke-width="1.5"/>' + A.clover(104 + dx / 2, 98, 7, C.deep);
    s += wheel(58) + wheel(164 + dx) + '</svg>';
    return s;
  };

  A.palmG = function (x, y, h, lean, cls) {
    var tx = x + lean, ty = y - h, f = '', i, fr = [[-70, 10, 1], [-52, -34, 1], [-18, -58, 0], [22, -56, 1], [56, -30, 0], [72, 14, 1], [-30, 30, 0], [34, 32, 0]];
    for (i = 0; i < fr.length; i++) { var a = fr[i], ex = tx + a[0] * h / 150, ey = ty + a[1] * h / 150, mx = tx + a[0] * 0.45 * h / 150, my = ty + (a[1] - 26) * 0.55 * h / 150;
      f += '<path d="M' + tx + ' ' + ty + 'Q' + mx + ' ' + my + ' ' + ex + ' ' + ey + 'Q' + (mx + 6) + ' ' + (my + 16 * h / 150) + ' ' + tx + ' ' + ty + 'z" fill="' + (a[2] ? C.deep : '#0d7a52') + '"/>'; }
    return '<g class="gc-palm ' + (cls || '') + '"><path d="M' + (x - 5) + ' ' + y + 'Q' + (x + lean * 0.2) + ' ' + (y - h * 0.5) + ' ' + (tx - 3) + ' ' + ty + 'h7Q' + (x + lean * 0.2 + 9) + ' ' + (y - h * 0.5) + ' ' + (x + 6) + ' ' + y + 'z" fill="#8a5a36"/><g class="gc-fronds" style="transform-origin:' + tx + 'px ' + ty + 'px">' + f + '<circle cx="' + (tx - 3) + '" cy="' + (ty + 5) + '" r="4.5" fill="#8a5a36"/><circle cx="' + (tx + 5) + '" cy="' + (ty + 6) + '" r="4" fill="#6f4627"/></g></g>';
  };
  A.leaf = function (cls) { return '<svg class="gc-leaf ' + (cls || '') + '" viewBox="0 0 200 120" aria-hidden="true" focusable="false"><path d="M4 110C40 30 110 4 196 8c-18 70-84 104-192 102z" fill="' + C.deep + '"/><path d="M8 108C60 62 120 30 190 12M40 84l-6-26M70 62l-4-28M104 44l-2-24M138 30l2-18M52 78l28 8M84 58l30 6M118 42l30 2" stroke="' + C.green + '" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/></svg>'; };
  A.cloud = function (cls) { return '<svg class="gc-cloud ' + (cls || '') + '" viewBox="0 0 220 80" aria-hidden="true" focusable="false"><path d="M30 70a24 24 0 0 1 2-48 34 34 0 0 1 64-10 30 30 0 0 1 52 14 22 22 0 0 1 40 22 14 14 0 0 1-8 22z" fill="#fff"/></svg>'; };

  /* wave divider: fills with `fill`, sits on top of the next section */
  A.wave = function (fill, cls) { return '<svg class="gc-wave ' + (cls || '') + '" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 34c120-30 240-30 360 0s240 30 360 0 240-30 360 0 240 30 360 0v36H0z" fill="' + fill + '"/></svg>'; };

  /* hero: Bimini shoreline with the coast road. viewBox 1440 x 340, anchored to the bottom. Tall palms are a separate layer. */
  A.heroScene = function () {
    var s = '<svg class="gc-scene" viewBox="0 0 1440 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">';
    s += '<rect y="44" width="1440" height="180" fill="' + C.turq + '"/><rect y="44" width="1440" height="30" fill="' + C.ocean + '" opacity=".28"/><rect y="74" width="1440" height="30" fill="' + C.ocean + '" opacity=".12"/>';
    s += '<path d="M700 44c40-16 96-22 150-16 30-14 80-14 110 4 44-6 96 0 128 12z" fill="' + C.deep + '" opacity=".75"/>';
    s += '<g transform="translate(470 22)"><path d="M0 22h44l-8 9H8z" fill="' + C.white + '"/><path d="M22 20V-14l20 34z" fill="' + C.white + '"/><path d="M19 20V-6L4 20z" fill="' + C.sun + '"/></g>';
    s += '<g class="gc-swell" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3" opacity=".55"><path d="M-80 116q20-9 40 0t40 0 40 0 40 0M300 134q20-9 40 0t40 0 40 0M700 110q20-9 40 0t40 0 40 0 40 0M1090 138q20-9 40 0t40 0 40 0M1300 104q20-9 40 0t40 0"/></g>';
    s += '<g class="gc-swell gc-swell-b" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3" opacity=".4"><path d="M120 160q20-9 40 0t40 0 40 0M520 170q20-9 40 0t40 0 40 0 40 0M930 156q20-9 40 0t40 0M1240 172q20-9 40 0t40 0 40 0"/></g>';
    s += '<path d="M0 192c180-26 330-8 520 2s330-28 520-18 270 24 400 6v80H0z" fill="#fff" opacity=".7" class="gc-foam"/>';
    s += '<path d="M0 202c180-26 330-8 520 2s330-28 520-18 270 24 400 6v140H0z" fill="' + C.sand2 + '"/>';
    s += '<path d="M0 240c240-12 480-8 720-3s480-5 720-11v100H0z" fill="#e9d3a2"/>';
    s += '<path d="M0 254h1440v86H0z" fill="' + C.ocean + '"/><path d="M0 250h1440v8H0z" fill="' + C.green + '"/>';
    s += '<path class="gc-dashes" d="M-40 299h1520" stroke="' + C.sun + '" stroke-width="5" stroke-dasharray="46 34" fill="none"/>';
    s += A.palmG(96, 256, 130, 20, 'gc-sway gc-sway-b');
    s += '<g transform="translate(1010 166)"><path d="M17 26v64" stroke="' + C.ink + '" stroke-width="5"/><rect x="-14" y="-10" width="62" height="62" rx="9" transform="rotate(45 17 21)" fill="' + C.sun + '" stroke="' + C.ink + '" stroke-width="3.5"/><path d="M34 21H4m10-11L3 21l11 11" fill="none" stroke="' + C.ink + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>';
    s += '</svg>'; return s;
  };
  A.palms = function (cls) { return '<svg class="gc-palms ' + (cls || '') + '" viewBox="0 0 330 330" aria-hidden="true" focusable="false" style="overflow:visible">' + A.palmG(120, 330, 280, 44, 'gc-sway') + A.palmG(262, 330, 196, -28, 'gc-sway gc-sway-b') + '</svg>'; };

  /* footer: sunset waterfront. viewBox 1440 x 400 */
  A.footerScene = function () {
    function house(x, w, h, col, roof) { var y = 300 - h; return '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + col + '"/><path d="M' + (x - 8) + ' ' + y + 'l' + (w / 2 + 8) + '-34l' + (w / 2 + 8) + ' 34z" fill="' + roof + '"/><rect x="' + (x + w * 0.16) + '" y="' + (y + h * 0.3) + '" width="' + (w * 0.22) + '" height="' + (h * 0.3) + '" fill="' + C.ocean + '" opacity=".75"/><rect x="' + (x + w * 0.6) + '" y="' + (y + h * 0.3) + '" width="' + (w * 0.22) + '" height="' + (h * 0.7) + '" fill="' + C.ocean + '" opacity=".55"/><path d="M' + x + ' ' + (y + h * 0.18) + 'h' + w + '" stroke="#fff" stroke-width="4" opacity=".7"/></g>'; }
    var s = '<svg class="gc-scene gc-sunset" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">';
    s += '<rect width="1440" height="400" fill="' + C.coral + '"/><rect y="90" width="1440" height="70" fill="#ff9468"/><rect y="150" width="1440" height="60" fill="#ffb659"/><rect y="200" width="1440" height="40" fill="' + C.sun + '"/>';
    s += '<circle cx="720" cy="236" r="92" fill="' + C.sand + '"/><circle cx="720" cy="236" r="130" fill="' + C.sand + '" opacity=".25"/>';
    s += '<rect y="236" width="1440" height="80" fill="' + C.ocean + '"/><g stroke="' + C.sun + '" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="M650 250h140M676 264h88M610 278h220M690 292h60"/></g><g stroke="' + C.turq + '" stroke-width="3" stroke-linecap="round" opacity=".5"><path d="M120 256h90M300 276h120M980 262h110M1180 284h130M440 250h60M1300 252h70"/></g>';
    s += '<path d="M0 300h1440v100H0z" fill="' + C.ink + '"/><path d="M0 296h1440v10H0z" fill="#1c4f47"/>';
    s += house(120, 120, 86, C.turq, C.ink) + house(262, 96, 110, C.sun, C.deep) + house(380, 130, 78, '#ff9c8a', C.ink) + house(980, 110, 96, C.sand, C.deep) + house(1108, 130, 74, C.turq, C.ink) + house(1256, 96, 104, '#ff9c8a', C.deep);
    s += A.palmG(60, 302, 170, 26, 'gc-sway') + A.palmG(560, 302, 200, -30, 'gc-sway gc-sway-b') + A.palmG(900, 302, 150, 24, 'gc-sway') + A.palmG(1400, 302, 190, -22, 'gc-sway gc-sway-b');
    s += '<g stroke="' + C.ink + '" stroke-width="7" stroke-linecap="round"><path d="M640 300v-30M690 300v-30M740 300v-30M790 300v-30"/><path d="M632 272h166" stroke-width="9"/></g>';
    s += '<path d="M0 340h1440" stroke="' + C.sun + '" stroke-width="4" stroke-dasharray="40 30" opacity=".85"/>';
    s += '</svg>'; return s;
  };

  /* passport-style stamp */
  A.stamp = function (top, mid, bottom, color, rot) {
    var id = 'st' + Math.abs((top + mid).split('').reduce(function (a, c) { return (a * 31 + c.charCodeAt(0)) | 0; }, 7));
    return '<svg class="gc-stamp" viewBox="0 0 200 200" style="--rot:' + (rot || -8) + 'deg;color:' + (color || C.deep) + '" role="img" aria-label="' + top + '. ' + mid + (bottom ? '. ' + bottom : '') + '"><defs><path id="' + id + 'a" d="M30 100a70 70 0 0 1 140 0"/><path id="' + id + 'b" d="M24 100a76 76 0 0 0 152 0"/></defs><g fill="none" stroke="currentColor"><circle cx="100" cy="100" r="94" stroke-width="5"/><circle cx="100" cy="100" r="84" stroke-width="1.6" stroke-dasharray="3 5"/><circle cx="100" cy="100" r="52" stroke-width="2"/></g><g fill="currentColor" font-family="\'Bricolage Grotesque\',sans-serif" font-weight="700" text-anchor="middle"><text font-size="15.5" letter-spacing="2.2"><textPath href="#' + id + 'a" startOffset="50%">' + top + '</textPath></text><text font-size="13.5" letter-spacing="2"><textPath href="#' + id + 'b" startOffset="50%">' + (bottom || '') + '</textPath></text><text x="100" y="' + (mid.length > 7 ? 107 : 110) + '" font-size="' + (mid.length > 9 ? 15.5 : mid.length > 7 ? 19 : 26) + '">' + mid + '</text></g></svg>';
  };

  A.compass = function () { return '<g class="gc-compass"><circle r="34" fill="' + C.sand + '" stroke="' + C.ocean + '" stroke-width="2.5"/><path d="M0-27L7 0 0 27-7 0z" fill="' + C.ocean + '"/><path d="M0-27L7 0H-7z" fill="' + C.coral + '"/><path d="M-27 0L0-5 27 0 0 5z" fill="' + C.ocean + '" opacity=".35"/><text y="-39" text-anchor="middle" font-family="\'Bricolage Grotesque\',sans-serif" font-weight="800" font-size="15" fill="' + C.ocean + '">N</text></g>'; };

  /* hand-drawn arrow */
  A.arrow = function (cls) { return '<svg class="gc-arrow ' + (cls || '') + '" viewBox="0 0 120 70" aria-hidden="true" focusable="false"><path d="M6 12c30 44 62 52 104 40M92 36l18 16-22 10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };

  /* icons, 24 x 24, stroke currentColor */
  var I = {
    seat: '<path d="M7 4v9a3 3 0 0 0 3 3h7M7 13h8a3 3 0 0 1 3 3v4M6 20h12"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500c0 5.300 7 11.500 7 11.500z"/><circle cx="12" cy="9.500" r="2.500"/>',
    phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
    wa: '<path d="M4 20l1.300-4.200A8.500 8.500 0 1 1 8.400 18.800z"/><path d="M9 8.500c0 3.500 3 6.500 6.500 6.500l1-1.800-2-1-1 .9c-1-.4-1.800-1.200-2.300-2.300l.9-1-1-2z"/>',
    check: '<path d="M4.500 12.500l5 5L19.500 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    chev: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M5 9l7 7 7-7"/>', up: '<path d="M5 15l7-7 7 7"/>',
    ship: '<path d="M3 15l2 5h14l2-5-9-3zM6 13.500V8h12v5.500M10 8V4.500h4V8M2 21.500c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1"/>',
    resort: '<path d="M4 21V8l8-5 8 5v13M9 21v-5h6v5M8 11h2M14 11h2M8 14.500h2M14 14.500h2"/>',
    plane: '<path d="M10.500 13.500L3 11l1.500-2 7 1.500 4.500-5a2 2 0 0 1 3 3l-5 4.500 1.500 7-2 1.500-2.500-7.500L7 18l.500 3-1.500 1-1.500-3.500L1 17l1-1.500 3 .500z"/>',
    boat: '<path d="M3 16h18l-2.500 4.500h-13zM12 3v11M12 4l6 8.500h-6M11 6l-4.500 6.500H11"/>',
    island: '<path d="M2 20c4-3 16-3 20 0M12 18.500V9M12 9c-1.500-3-4.500-3.500-7-2 2.500 0 4.500 1 5.500 3M12 9c1.500-3 4.500-3.500 7-2-2.500 0-4.500 1-5.500 3M12 9c-.500-2.500.500-5 3-6-1 2-1.200 4-1 6"/>',
    beach: '<path d="M3 20h18M12 20V8M4 9a8 8 0 0 1 16 0zM8 9c0-3 1.500-5.500 4-6 2.500.500 4 3 4 6"/>',
    food: '<path d="M6 3v7a2 2 0 0 0 4 0V3M8 12v9M16 3c-2 1-3 3.500-3 6.500s1 3.500 3 3.500v8"/>',
    star: '<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.800L12 16.800l-5.200 2.800 1-5.800-4.300-4.100 5.900-.800z"/>',
    bag: '<path d="M5 8h14l-1 12.500H6zM9 8V6.500a3 3 0 0 1 6 0V8"/>',
    cam: '<path d="M3 8.500h3.500L8 6h8l1.500 2.500H21V19H3z"/><circle cx="12" cy="13.500" r="3.500"/>',
    heart: '<path d="M12 20s-8-5-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15 12 20 12 20z"/>',
    anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8 11h8"/>',
    flag: '<path d="M5 21V4M5 5h12l-2.500 4L17 13H5"/>',
    wrench: '<path d="M14.500 6a4.500 4.500 0 0 0 5.800 5.800L11 21.100a2.200 2.200 0 0 1-3.100-3.100l9.300-9.300A4.500 4.500 0 0 0 14.500 6z" transform="rotate(-8 12 12)"/>',
    key: '<circle cx="8" cy="14" r="4"/><path d="M11 11.500L20 3M16 7l2.500 2.500M13.500 9.500L15.500 11.500"/>',
    users: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 5.200a3.500 3.500 0 0 1 0 6.600M17.500 14.500a6.500 6.500 0 0 1 4 5.500"/>',
    card: '<rect x="2.500" y="5" width="19" height="14" rx="3"/><path d="M2.500 10h19M6 15h4"/>',
    cart: '<path d="M3 15v-3h12l4 1.500V16M5 6h11M6 6l-1 6M14 6l2 6"/><circle cx="7" cy="17.500" r="2"/><circle cx="16.500" cy="17.500" r="2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V6.500A2.500 2.500 0 0 0 13.500 4h-7A2.500 2.500 0 0 0 4 6.500v7A2.500 2.500 0 0 0 6.500 16H8"/>',
    dl: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>',
    share: '<circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="6" r="2.500"/><circle cx="18" cy="18" r="2.500"/><path d="M8.200 10.900l7.600-3.800M8.200 13.100l7.600 3.800"/>',
    print: '<path d="M7 9V4h10v5M7 17H4.500v-8h15v8H17M7 14h10v6H7z"/>',
    route: '<circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="6" r="2.500"/><path d="M8.500 18H14a3.500 3.500 0 0 0 0-7h-4a3.500 3.500 0 0 1 0-7h5.500"/>',
    alert: '<path d="M12 4l9 16H3zM12 10v4.500M12 17.500v.500"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.500v.500"/>',
    grip: '<path d="M9 6v.010M15 6v.010M9 12v.010M15 12v.010M9 18v.010M15 18v.010" stroke-width="3"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    edit: '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500zM14.500 6l3 3"/>',
    trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>',
    eye: '<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    list: '<path d="M8.500 6.500h11M8.500 12h11M8.500 17.500h11M4.500 6.500v.010M4.500 12v.010M4.500 17.500v.010" stroke-width="2.200"/>',
    home: '<path d="M3.500 11L12 4l8.500 7M6 9.500V20h12V9.500M10 20v-5.500h4V20"/>',
    chart: '<path d="M4 20V5M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>',
    truck: '<path d="M2.500 6h11v10h-11zM13.500 10h4.500l3.500 3.500V16h-8M7 16.500v.010M17.500 16.500v.010"/><circle cx="7" cy="17.500" r="2"/><circle cx="17.500" cy="17.500" r="2"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.500 3.500 8.500s-1 6-3.500 8.500c-2.500-2.500-3.500-5.500-3.500-8.500s1-6 3.500-8.500z"/>',
    msg: '<path d="M4 5h16v11H9l-5 4z"/>',
    undo: '<path d="M8 7L4 11l4 4M4 11h10a5 5 0 0 1 0 10h-3"/>',
    photo: '<rect x="3" y="4.500" width="18" height="15" rx="3"/><circle cx="8.500" cy="10" r="1.800"/><path d="M4 17l5-4.500 3.500 3 3-2.500L20 17"/>'
  };
  A.icon = function (name, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (I[name] || I.info) + '</svg>'; };
  A.icons = Object.keys(I);
  A.catIcon = { beaches: 'beach', food: 'food', attractions: 'star', shopping: 'bag', photo: 'cam', local: 'heart', marinas: 'anchor', places: 'flag' };
  A.catColor = { beaches: C.sun, food: C.coral, attractions: '#8fd4ff', shopping: '#ffb3d1', photo: C.white, local: C.green, marinas: C.turq, places: C.sand };
  A.arrivalIcon = { cruise: 'ship', resort: 'resort', air: 'plane', boat: 'boat', island: 'island' };

  /* illustrated postcard for places with no licensed photograph */
  A.postcard = function (kind) {
    var art = {
      dolphin: '<rect width="400" height="260" fill="' + C.turq + '"/><path d="M0 190c60-20 120-20 200 0s140 20 200 0v70H0z" fill="' + C.ocean + '"/><path d="M96 150c30-70 110-96 176-66-8-18-4-30 8-40 4 16 12 26 26 34 26 16 40 40 42 66-18-18-40-26-66-24 6 14 4 26-8 38-2-14-10-24-24-30-50-10-104 0-154 22z" fill="' + C.sand + '" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/><circle cx="296" cy="96" r="5" fill="' + C.ink + '"/><g fill="' + C.sun + '"><circle cx="60" cy="50" r="8"/><circle cx="92" cy="34" r="5"/><circle cx="340" cy="210" r="7"/></g>',
      food: '<rect width="400" height="260" fill="' + C.sun + '"/><circle cx="200" cy="146" r="92" fill="' + C.sand + '" stroke="' + C.ink + '" stroke-width="4"/><circle cx="200" cy="146" r="62" fill="none" stroke="' + C.ink + '" stroke-width="2" stroke-dasharray="4 7"/><path d="M168 150c0-22 14-36 32-36s32 14 32 36c-8 12-18 18-32 18s-24-6-32-18z" fill="' + C.coral + '" stroke="' + C.ink + '" stroke-width="4"/><path d="M186 132l8 26M204 126v34M220 134l-8 24" stroke="' + C.ink + '" stroke-width="3" stroke-linecap="round"/><path d="M64 60v70M52 60v26a12 12 0 0 0 24 0V60M338 60c-12 8-16 22-16 40s6 22 16 22v50" fill="none" stroke="' + C.ink + '" stroke-width="5" stroke-linecap="round"/>',
      town: '<rect width="400" height="260" fill="#bfeeee"/><rect y="196" width="400" height="64" fill="' + C.sand2 + '"/><g stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"><path d="M30 196v-70h84v70zM20 126l52-36 52 36z" fill="' + C.coral + '"/><path d="M140 196v-92h80v92zM130 104l50-34 50 34z" fill="' + C.sun + '"/><path d="M246 196v-64h92v64zM236 132l56-34 56 34z" fill="' + C.turq + '"/></g><g fill="' + C.ocean + '"><rect x="52" y="146" width="16" height="22"/><rect x="84" y="146" width="16" height="50"/><rect x="158" y="124" width="16" height="22"/><rect x="186" y="150" width="18" height="46"/><rect x="268" y="150" width="18" height="22"/><rect x="302" y="150" width="18" height="46"/></g><path d="M0 228h400" stroke="' + C.white + '" stroke-width="4" stroke-dasharray="26 20"/>',
      bar: '<rect width="400" height="260" fill="' + C.deep + '"/><rect y="204" width="400" height="56" fill="' + C.sand2 + '"/><path d="M110 204V96h180v108z" fill="' + C.sand + '" stroke="' + C.ink + '" stroke-width="4"/><path d="M92 100l108-46 108 46z" fill="' + C.coral + '" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round"/><rect x="176" y="136" width="48" height="68" fill="' + C.ocean + '"/><g font-family="Caveat,cursive" font-size="20" fill="' + C.ink + '"><text x="122" y="128">Kofi 24</text><text x="236" y="150">B+J</text><text x="126" y="176">we were here</text><text x="234" y="190">2026</text></g>'
    };
    return '<svg class="gc-postcard-art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration">' + (art[kind] || art.town) + '</svg>';
  };

  g.GCA = A;
  if (typeof module !== 'undefined') module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
