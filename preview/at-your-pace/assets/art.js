/* Original illustration set for At YOUR Pace Private Tours (concept by Williams Digital).
   Everything here is drawn in code: the island chart, landmark glyphs, compass, palms, stamps,
   vehicles and pace vignettes. Works in node (build) and in the browser (window.AYPArt). */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./geo.js'), require('./data.js'));
  else root.AYPArt = factory(root.AYP_GEO, root.AYP);
})(this, function (GEO, AYP) {
  var C = { navy: '#082D3B', emerald: '#064E49', turq: '#18B8B2', aqua: '#8AE0DB', ivory: '#FAF7EF', gold: '#C9A66B', coral: '#EF806C', palm: '#285C46', peach: '#F7C79E', sand: '#E9DDC7', ink: '#123844' };
  function P(lon, lat) { return [Math.round((lon - GEO.LON0) * GEO.SX * 10) / 10, Math.round((GEO.LAT1 - lat) * GEO.SY * 10) / 10]; }
  function xy(o) { return P(o.lon, o.lat); }
  function line(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ',' + p[1]; }).join(''); }
  /* smooth open curve through points */
  function curve(pts) {
    if (pts.length < 2) return '';
    if (pts.length === 2) { // a gentle arc between two points
      var a = pts[0], b = pts[1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = 0.14;
      return 'M' + a[0] + ',' + a[1] + 'Q' + (mx - dy * k).toFixed(1) + ',' + (my + dx * k).toFixed(1) + ' ' + b[0] + ',' + b[1];
    }
    var d = 'M' + pts[0][0] + ',' + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ',' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ',' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0] + ',' + p2[1];
    }
    return d;
  }

  /* ------------ small landmark glyphs, drawn around 0,0 in a ~40px box ------------ */
  var INK = 'stroke="' + C.ink + '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"';
  var G = {
    fort: '<path d="M-16 10V-2l4-3 3 3h18l3-3 4 3v12z" fill="#D9CDB6" ' + INK + '/><path d="M-12-5v-4h3v4M9-5v-4h3v4M-5 0h3M2 0h3M-3 10V4a3 3 0 0 1 6 0v6" fill="none" ' + INK + '/><path d="M0-9v-9l7 2.5-7 2.5" fill="' + C.coral + '" ' + INK + '/>',
    fort2: '<path d="M-18 10l3-12h30l3 12z" fill="#D9CDB6" ' + INK + '/><path d="M-15-2v-4h4v4m4 0v-4h4v4m4 0v-4h4v4m4 0v-4h3v4" fill="#E6DCC8" ' + INK + '/><path d="M-4 10V5a4 4 0 0 1 8 0v5M-12 3h3M9 3h3" fill="none" ' + INK + '/><path d="M-22 13q22 5 44 0" fill="none" stroke="' + C.turq + '" stroke-width="1.2" stroke-linecap="round"/>',
    fort3: '<path d="M-14 10V0h28v10z" fill="#D9CDB6" ' + INK + '/><path d="M-14 0v-4h5v4m4 0v-4h5v4m4 0v-4h5v4" fill="#E6DCC8" ' + INK + '/><path d="M6 4h12M16 2v4" fill="none" stroke="' + C.ink + '" stroke-width="2" stroke-linecap="round"/><circle cx="-6" cy="5" r="2" fill="' + C.ink + '"/>',
    cave: '<path d="M-18 10q0-22 18-22t18 22z" fill="#C9BFA8" ' + INK + '/><path d="M-8 10q0-12 8-12t8 12z" fill="' + C.navy + '"/><path d="M-12-4l3 5M10-6l-2 5M0-12v4" fill="none" ' + INK + '/><path d="M-22 10h44" ' + INK + '/>',
    forest: '<path d="M-10 10V2M4 10V-2M14 10V4" fill="none" ' + INK + '/><path d="M-10 3c-7-1-8-10 0-13 8 3 7 12 0 13z" fill="' + C.palm + '" ' + INK + '/><path d="M4-1c-9-1-10-13 0-17 10 4 9 16 0 17z" fill="#3D7A5C" ' + INK + '/><path d="M14 5c-6-1-6-8 0-10 6 2 6 9 0 10z" fill="' + C.palm + '" ' + INK + '/><path d="M-20 10h40" ' + INK + '/>',
    ruin: '<path d="M-16 10V-4l5-5 5 5v14" fill="#D9CDB6" ' + INK + '/><path d="M-6 10V-1h7l2-3 3 4h5v10" fill="#E6DCC8" ' + INK + '/><path d="M-13 10V2h4v8M2 3h4v4H2z" fill="none" ' + INK + '/><path d="M-21 10h42" ' + INK + '/><path d="M14-8c-3-4 2-8 4-4 2-4 7 0 4 4l-4 4z" fill="' + C.coral + '" stroke="none"/>',
    conch: '<path d="M-14 6c0-10 8-16 18-14 8 2 10 10 4 14-6 3-10 0-10-4 0-3 4-4 5-1" fill="' + C.peach + '" ' + INK + '/><path d="M-14 6c6 6 18 6 22 0" fill="#F2A98F" ' + INK + '/><path d="M-6-5l-4-5M0-8l-1-6M6-7l3-5" fill="none" ' + INK + '/>',
    umbrella: '<path d="M-16-2a16 12 0 0 1 32 0z" fill="' + C.coral + '" ' + INK + '/><path d="M-6-2a6 12 0 0 1 12 0z" fill="' + C.ivory + '" ' + INK + '/><path d="M0-14v24" fill="none" ' + INK + '/><path d="M-20 12q8-4 16 0t16 0 12 0" fill="none" stroke="' + C.turq + '" stroke-width="1.4" stroke-linecap="round"/>',
    house: '<path d="M-14 10V-2L0-12l14 10v12z" fill="' + C.peach + '" ' + INK + '/><path d="M-17-1L0-14 17-1" fill="none" stroke="' + C.coral + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3 10V2h6v8M-10 0h4v4h-4zM6 0h4v4H6z" fill="' + C.ivory + '" ' + INK + '/>',
    museum: '<path d="M-16 10h32M-14 10V-2M-7 10V-2M0 10V-2M7 10V-2M14 10V-2" fill="none" ' + INK + '/><path d="M-18-2h36L0-13z" fill="' + C.sand + '" ' + INK + '/><circle cx="0" cy="-6.5" r="1.8" fill="' + C.gold + '"/>',
    ship: '<path d="M-16 4h32l-5 8h-22z" fill="#8B5E3C" ' + INK + '/><path d="M0 4v-20M0-15l11 7H0zM0-6l-9 6h9z" fill="' + C.ivory + '" ' + INK + '/><path d="M0-16l5-2-5-2" fill="' + C.navy + '"/>',
    easel: '<path d="M-10 12L-3-12M10 12L3-12M0-12v24" fill="none" ' + INK + '/><rect x="-11" y="-8" width="22" height="15" fill="' + C.ivory + '" ' + INK + '/><circle cx="-4" cy="-2" r="3" fill="' + C.coral + '"/><path d="M-9 5l6-5 4 3 4-6 4 8z" fill="' + C.turq + '"/>',
    mask: '<path d="M-14-6q14-10 28 0 0 14-14 18Q-14 8-14-6z" fill="' + C.gold + '" ' + INK + '/><path d="M-9-3q4-3 7 0-3 3-7 0zM2-3q4-3 7 0-3 3-7 0z" fill="' + C.navy + '"/><path d="M-4 5q4 3 8 0" fill="none" ' + INK + '/><path d="M-10-10l-4-8M0-12v-9M10-10l4-8" stroke="' + C.coral + '" stroke-width="2" stroke-linecap="round"/><path d="M-5-11l-2-8M5-11l2-8" stroke="' + C.turq + '" stroke-width="2" stroke-linecap="round"/>',
    basket: '<path d="M-13-2h26l-3 14h-20z" fill="#D8B77A" ' + INK + '/><path d="M-10 2h20M-9 6h18M-7-2l2 14M0-2v14M7-2l-2 14" fill="none" stroke="#9A7A3E" stroke-width="1"/><path d="M-9-2q9-18 18 0" fill="none" ' + INK + '/>',
    flamingo: '<path d="M-2 2c-8 0-10-8-2-10 6-1 10 4 8 8-1 3-4 2-6 2z" fill="#F29E92" ' + INK + '/><path d="M5-4c2-8 0-12-4-12-3 0-4 3-2 4" fill="none" stroke="#F29E92" stroke-width="2.4" stroke-linecap="round"/><path d="M-1-12l-4 1 3 1z" fill="' + C.navy + '"/><path d="M-1 2v11M2 2l1 6-3 5" fill="none" ' + INK + '/>',
    bridge: '<path d="M-20 6q20-22 40 0" fill="none" stroke="' + C.ink + '" stroke-width="2" stroke-linecap="round"/><path d="M-12 0v8M-4-4v12M4-4v12M12 0v8" fill="none" ' + INK + '/><path d="M-22 11q6-3 11 0t11 0 11 0 11 0" fill="none" stroke="' + C.turq + '" stroke-width="1.4" stroke-linecap="round"/>',
    parliament: '<path d="M-17 10V-3h34v13z" fill="#F4B9B4" ' + INK + '/><path d="M-19-3h38L0-13z" fill="' + C.ivory + '" ' + INK + '/><path d="M-8 10V0M-3 10V0M3 10V0M8 10V0" fill="none" stroke="' + C.ivory + '" stroke-width="2.2"/><path d="M-14 1h3v4h-3zM11 1h3v4h-3z" fill="' + C.palm + '"/><circle cx="0" cy="-7" r="1.7" fill="' + C.navy + '"/>',
    stairs: '<path d="M-16 12V-12h7v24M9 12V-12h7v24" fill="#C9BFA8" ' + INK + '/><path d="M-9 12h18M-9 8h18M-9 4h18M-9 0h18M-9-4h18M-9-8h18" fill="none" ' + INK + '/><path d="M-13-12c-4-6 3-9 4-4M12-12c4-6-3-9-4-4" fill="none" stroke="' + C.palm + '" stroke-width="2" stroke-linecap="round"/>',
    plane: '<path d="M-14 2l10-3 6-11 3 1-3 10 9-2 3-4 2 1-2 6 2 6-2 1-3-4-9-2 3 10-3 1-6-11-10-3z" fill="' + C.ivory + '" ' + INK + '/>',
    anchor: '<circle cx="0" cy="-10" r="3" fill="none" ' + INK + '/><path d="M0-7v19M-6-2h12M-11 4q0 8 11 8t11-8" fill="none" ' + INK + '/>',
    key: '<circle cx="-7" cy="0" r="6" fill="none" ' + INK + '/><path d="M-1 0h16M9 0v5M13 0v4" fill="none" ' + INK + '/>'
  };
  function glyph(name, x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' + (G[name] || G.house) + '</g>'; }

  /* ------------ palms, waves, boats, birds ------------ */
  function palm(x, y, s, lean, tone) {
    tone = tone || C.palm; lean = lean || 0;
    var f = function (rot, len) { return '<path d="M0 0q' + (len * 0.5) + ' ' + (-len * 0.42) + ' ' + len + ' ' + (len * 0.08) + 'q' + (-len * 0.5) + ' ' + (-len * 0.16) + ' ' + (-len) + ' ' + (-len * 0.08) + 'z" transform="rotate(' + rot + ')" fill="' + tone + '"/>'; };
    return '<g class="palm" transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><path d="M0 0q' + (lean * 0.6) + ' -22 ' + lean + ' -44" fill="none" stroke="#7A5A3A" stroke-width="2.6" stroke-linecap="round"/><g class="fronds" transform="translate(' + lean + ' -44)">' + f(-8, 22) + f(-48, 20) + f(-96, 17) + f(-140, 20) + f(-178, 22) + f(22, 18) + f(-205, 16) + '<circle r="2.4" fill="#7A5A3A"/></g></g>';
  }
  function sailboat(x, y, s, cls) { return '<g class="boat ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><path d="M-11 4h22l-4 5h-14z" fill="' + C.navy + '"/><path d="M0 3V-16l10 16z" fill="' + C.ivory + '" stroke="' + C.ink + '" stroke-width=".8"/><path d="M-1 3V-12l-8 12z" fill="' + C.peach + '" stroke="' + C.ink + '" stroke-width=".8"/></g>'; }
  function birds(x, y, s) { var b = function (dx, dy, k) { return '<path d="M' + dx + ' ' + dy + 'q' + (4 * k) + ' ' + (-5 * k) + ' ' + (8 * k) + ' 0q' + (4 * k) + ' ' + (-5 * k) + ' ' + (8 * k) + ' 0" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>'; }; return '<g class="birds" transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' + b(0, 0, 1) + b(22, -9, 0.8) + b(-16, -12, 0.7) + b(40, 2, 0.6) + '</g>'; }
  function waveLine(w, y, amp, n) { var d = 'M0 ' + y, step = w / n; for (var i = 0; i < n; i++) d += 'q' + (step / 4).toFixed(1) + ' ' + (-amp) + ' ' + (step / 2).toFixed(1) + ' 0t' + (step / 2).toFixed(1) + ' 0'; return d; }

  /* ------------ compass rose ------------ */
  function compass(size, opt) {
    opt = opt || {}; var s = size || 120, ink = opt.ink || C.navy, gold = opt.gold || C.gold, o = '';
    o += '<svg class="compass ' + (opt.cls || '') + '" viewBox="-60 -60 120 120" width="' + s + '" height="' + s + '" aria-hidden="true">';
    o += '<circle r="56" fill="none" stroke="' + gold + '" stroke-width=".8"/><circle r="50" fill="none" stroke="' + gold + '" stroke-width="2"/><circle r="38" fill="none" stroke="' + gold + '" stroke-width=".6" stroke-dasharray="1 3"/>';
    for (var i = 0; i < 32; i++) o += '<path d="M0 -50v' + (i % 4 === 0 ? 7 : 3.5) + '" transform="rotate(' + (i * 11.25) + ')" stroke="' + gold + '" stroke-width="' + (i % 4 === 0 ? 1.2 : 0.6) + '"/>';
    o += '<g class="compass-needle">';
    for (var k = 0; k < 4; k++) o += '<g transform="rotate(' + (k * 90 + 45) + ')"><path d="M0 -28L4 0H-4z" fill="' + gold + '" opacity=".55"/></g>';
    for (k = 0; k < 4; k++) o += '<g transform="rotate(' + (k * 90) + ')"><path d="M0 -44L6.5 0H0z" fill="' + (k === 0 ? C.coral : ink) + '"/><path d="M0 -44L-6.5 0H0z" fill="' + (k === 0 ? '#F5A796' : gold) + '"/></g>';
    o += '</g><circle r="4" fill="' + C.ivory + '" stroke="' + ink + '" stroke-width="1.2"/>';
    o += '<text y="-63" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="13" font-weight="600" fill="' + ink + '" dy="8" transform="translate(0 -2)"></text>';
    return o + '</svg>';
  }

  /* ------------ passport stamps ------------ */
  function stamp(top, mid, bot, opt) {
    opt = opt || {}; var col = opt.color || C.coral, rot = opt.rot || -8, id = 'st' + Math.abs((top + mid + bot).split('').reduce(function (a, c) { return (a * 31 + c.charCodeAt(0)) | 0; }, 7));
    if (opt.shape === 'rect') return '<svg class="stamp" viewBox="0 0 170 96" width="' + (opt.size || 170) + '" aria-hidden="true" style="transform:rotate(' + rot + 'deg)"><g fill="none" stroke="' + col + '"><rect x="3" y="3" width="164" height="90" rx="6" stroke-width="2.4"/><rect x="9" y="9" width="152" height="78" rx="3" stroke-width=".8"/><path d="M20 62h130" stroke-width=".8" stroke-dasharray="3 3"/></g><g fill="' + col + '" font-family="DM Sans,sans-serif" text-anchor="middle"><text x="85" y="28" font-size="9.5" letter-spacing="3" font-weight="600">' + top + '</text><text x="85" y="52" font-size="21" font-family="Cormorant Garamond,serif" font-weight="700" letter-spacing="1">' + mid + '</text><text x="85" y="78" font-size="9" letter-spacing="2.4">' + bot + '</text></g></svg>';
    return '<svg class="stamp" viewBox="0 0 140 140" width="' + (opt.size || 140) + '" aria-hidden="true" style="transform:rotate(' + rot + 'deg)"><defs><path id="' + id + 'a" d="M70 70m-52 0a52 52 0 1 1 104 0"/><path id="' + id + 'b" d="M70 70m-55 0a55 55 0 0 0 110 0"/></defs><g fill="none" stroke="' + col + '"><circle cx="70" cy="70" r="66" stroke-width="2.4"/><circle cx="70" cy="70" r="60" stroke-width=".8"/><circle cx="70" cy="70" r="40" stroke-width=".8" stroke-dasharray="2 3"/></g><g fill="' + col + '" font-family="DM Sans,sans-serif" font-weight="600"><text font-size="10" letter-spacing="3.4"><textPath href="#' + id + 'a" startOffset="50%" text-anchor="middle">' + top + '</textPath></text><text font-size="8.6" letter-spacing="2.6"><textPath href="#' + id + 'b" startOffset="50%" text-anchor="middle">' + bot + '</textPath></text><text x="70" y="77" text-anchor="middle" font-size="19" font-family="Cormorant Garamond,serif" font-weight="700">' + mid + '</text></g><path d="M38 84h64" stroke="' + col + '" stroke-width=".8"/><path d="M58 91l12 5 12-5" fill="none" stroke="' + col + '" stroke-width="1.2"/></svg>';
  }

  /* ------------ brand emblem: a calm redraw of the existing mark (sun, cupped hands, heart) ------------ */
  function emblem(size, opt) {
    opt = opt || {}; var a = opt.color || C.gold, b = opt.color2 || a;
    var o = '<svg class="emblem" viewBox="0 0 64 64" width="' + (size || 44) + '" height="' + (size || 44) + '" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">';
    o += '<g stroke="' + a + '" stroke-width="1.7"><path d="M38 12a17 17 0 0 1 14 17"/>';
    [[-58, 0], [-34, 0], [-10, 0], [14, 0], [38, 0]].forEach(function (r) { o += '<path d="M33 29m0 -22v-5" transform="rotate(' + (r[0] + 40) + ' 33 29)"/>'; });
    o += '</g><path d="M32 46c-9-6-13-11-13-16a6.6 6.6 0 0 1 13-2 6.6 6.6 0 0 1 13 2c0 5-4 10-13 16z" stroke="' + b + '" stroke-width="1.9"/>';
    o += '<path d="M9 33c0 12 8 21 20 23M55 33c0 12-8 21-20 23" stroke="' + a + '" stroke-width="1.9"/><path d="M9 33c4 0 6 3 7 7M55 33c-4 0-6 3-7 7" stroke="' + a + '" stroke-width="1.5"/>';
    return o + '</svg>';
  }

  /* ------------ vehicles (illustrative, side profile, gold line) ------------ */
  function vehicle(kind, opt) {
    opt = opt || {}; var s = opt.stroke || C.gold, f = opt.fill || 'rgba(201,166,107,.08)', body, glass, extra = '';
    var wheel = function (x) { return '<circle cx="' + x + '" cy="78" r="13" fill="' + (opt.tyre || '#0b1f29') + '" stroke="' + s + '" stroke-width="1.6"/><circle cx="' + x + '" cy="78" r="6" fill="none" stroke="' + s + '" stroke-width="1"/><path d="M' + x + ' 72v12M' + (x - 6) + ' 78h12" stroke="' + s + '" stroke-width=".7"/>'; };
    if (kind === 'sedan') {
      body = 'M14 76c-3 0-5-2-5-6 0-8 3-12 12-14l34-6c12-12 28-18 52-18h34c20 0 34 7 48 20 22 2 38 6 44 12 3 3 3 10 0 12h-18a17 17 0 0 0-34 0H82a17 17 0 0 0-34 0z';
      glass = 'M66 50c10-9 22-13 40-13h14v13zM126 37h18c14 0 26 5 36 13h-54z';
      extra = '<path d="M122 37v37M60 56h150" stroke="' + s + '" stroke-width=".7" opacity=".7"/>';
      return '<svg class="veh" viewBox="0 0 250 100" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 92h242" stroke="' + s + '" stroke-width=".8" stroke-dasharray="2 5" opacity=".6"/><path d="' + body + '" fill="' + f + '" stroke="' + s + '" stroke-width="1.8"/><path d="' + glass + '" fill="rgba(138,224,219,.14)" stroke="' + s + '" stroke-width="1.1"/>' + extra + wheel(65) + wheel(197) + '<path d="M226 60h10M12 62h8" stroke="' + C.peach + '" stroke-width="2.4"/></svg>';
    }
    if (kind === 'suv') {
      body = 'M12 76c-3 0-5-2-5-6V46c0-6 3-10 10-12l8-2c4-10 10-14 22-14h112c14 0 24 6 34 22l32 6c12 3 16 8 16 16v8c0 4-2 6-5 6h-12a17 17 0 0 0-34 0H86a17 17 0 0 0-34 0z';
      glass = 'M34 34c3-7 8-10 16-10h34v20H30zM92 24h44v20H92zM144 24h16c10 0 18 5 26 20h-42z';
      extra = '<path d="M88 24v50M140 24v50M24 50h204" stroke="' + s + '" stroke-width=".7" opacity=".7"/><path d="M40 16h120" stroke="' + s + '" stroke-width="1.6"/>';
      return '<svg class="veh" viewBox="0 0 250 100" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 92h242" stroke="' + s + '" stroke-width=".8" stroke-dasharray="2 5" opacity=".6"/><path d="' + body + '" fill="' + f + '" stroke="' + s + '" stroke-width="1.8"/><path d="' + glass + '" fill="rgba(138,224,219,.14)" stroke="' + s + '" stroke-width="1.1"/>' + extra + wheel(69) + wheel(197) + '<path d="M232 56h8M8 52h6" stroke="' + C.peach + '" stroke-width="2.4"/></svg>';
    }
    body = 'M12 78c-3 0-5-2-5-6V22c0-8 5-12 14-12h150c12 0 20 5 28 16l14 20 20 6c8 3 11 7 11 14v6c0 4-2 6-5 6h-10a17 17 0 0 0-34 0H84a17 17 0 0 0-34 0z';
    glass = 'M20 20h34v22H20zM62 20h34v22H62zM104 20h34v22h-34zM146 20h22c8 0 14 3 20 12l6 10h-48z';
    extra = '<path d="M58 14v60M100 14v60M142 14v60M14 50h200" stroke="' + s + '" stroke-width=".7" opacity=".7"/>';
    return '<svg class="veh" viewBox="0 0 250 100" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 92h242" stroke="' + s + '" stroke-width=".8" stroke-dasharray="2 5" opacity=".6"/><path d="' + body + '" fill="' + f + '" stroke="' + s + '" stroke-width="1.8"/><path d="' + glass + '" fill="rgba(138,224,219,.14)" stroke="' + s + '" stroke-width="1.1"/>' + extra + wheel(67) + wheel(199) + '<path d="M234 58h8M8 54h6" stroke="' + C.peach + '" stroke-width="2.4"/></svg>';
  }
  /* tiny top-view car that travels the routes */
  function carDot(cls) { return '<g class="car ' + (cls || '') + '"><ellipse cx="0" cy="2.5" rx="9" ry="5" fill="rgba(8,45,59,.25)"/><rect x="-9" y="-4.6" width="18" height="9.2" rx="4" fill="' + C.navy + '" stroke="' + C.gold + '" stroke-width="1"/><rect x="-3.5" y="-3.2" width="7" height="6.4" rx="1.6" fill="' + C.aqua + '" opacity=".85"/><circle cx="8" cy="-2.6" r="1" fill="' + C.peach + '"/><circle cx="8" cy="2.6" r="1" fill="' + C.peach + '"/></g>'; }

  /* ------------ pace vignettes ------------ */
  function paceArt(kind) {
    var sun = '<circle cx="150" cy="34" r="15" fill="' + C.peach + '"/>';
    var sea = '<path d="' + waveLine(200, 92, 3, 8) + '" fill="none" stroke="' + C.turq + '" stroke-width="1.6" stroke-linecap="round"/><path d="' + waveLine(200, 100, 2.4, 10) + '" fill="none" stroke="' + C.aqua + '" stroke-width="1.4" stroke-linecap="round"/>';
    var o = '<svg class="pace-art" viewBox="0 0 200 120" aria-hidden="true">';
    if (kind === 'relaxed') {
      o += sun + '<path d="M0 86q50-10 100-6t100-2v42H0z" fill="' + C.sand + '"/>' + palm(46, 86, 1.05, 10) + palm(128, 84, 0.95, -9) + '<path d="M58 50q34 26 62 -2" fill="none" stroke="' + C.coral + '" stroke-width="3" stroke-linecap="round"/><path d="M60 52q32 20 58 -2" fill="none" stroke="' + C.ivory + '" stroke-width="1" stroke-dasharray="2 4"/>' + sea + sailboat(172, 80, 0.7);
    } else if (kind === 'balanced') {
      o += sun + '<path d="M0 90q60-18 120-8t80-6v44H0z" fill="' + C.sand + '"/>' + glyph('fort', 62, 68, 1.25) + palm(112, 86, 0.9, 6) + '<path d="M10 108q40-14 70-6t60-10 50 2" fill="none" stroke="' + C.navy + '" stroke-width="1.6" stroke-dasharray="1 6" stroke-linecap="round"/><circle cx="10" cy="108" r="3.4" fill="' + C.coral + '"/><circle cx="190" cy="94" r="3.4" fill="' + C.gold + '"/>' + glyph('umbrella', 158, 78, 0.9);
    } else {
      o += sun + '<path d="M0 94l34-46 22 22 26-40 36 48 22-18 60 38v22H0z" fill="' + C.palm + '"/><path d="M82 30l10 14-8-3-6 6z" fill="' + C.ivory + '" opacity=".85"/>' + glyph('cave', 46, 98, 1) + '<path d="M70 110q24-22 36-34t22-18 20-22" fill="none" stroke="' + C.ivory + '" stroke-width="1.8" stroke-dasharray="1 6" stroke-linecap="round"/><path d="M148 36l8-10 2 8z" fill="' + C.coral + '"/><path d="M150 36v-12" stroke="' + C.ivory + '" stroke-width="1.4"/>' + palm(176, 104, 0.8, -6, '#3D7A5C');
    }
    return o + '</svg>';
  }

  /* ------------ the island chart ------------ */
  var ROADS = [
    [[25.0785, -77.345], [25.0775, -77.358], [25.0772, -77.38], [25.0762, -77.40], [25.0742, -77.42], [25.0705, -77.44], [25.066, -77.46], [25.0628, -77.485], [25.052, -77.511], [25.036, -77.535], [25.02, -77.547], [25.008, -77.547]],
    [[25.008, -77.547], [25.012, -77.52], [25.008, -77.49], [25.006, -77.455], [25.01, -77.42], [25.02, -77.39], [25.03, -77.36], [25.045, -77.345], [25.06, -77.34], [25.074, -77.34]],
    [[25.070, -77.352], [25.062, -77.385], [25.054, -77.425], [25.044, -77.462]],
    [[25.078, -77.335], [25.076, -77.32], [25.074, -77.307], [25.066, -77.286], [25.05, -77.276], [25.032, -77.288], [25.022, -77.32], [25.03, -77.36]]
  ];
  var LABELS = [
    { t: 'NASSAU', lat: 25.058, lon: -77.345, cls: 'big' }, { t: 'Cable Beach', lat: 25.0845, lon: -77.405 }, { t: 'Paradise Island', lat: 25.094, lon: -77.318 },
    { t: 'Lake Killarney', lat: 25.04, lon: -77.437, cls: 'water' }, { t: 'Lyford Cay', lat: 25.031, lon: -77.535 }, { t: 'Clifton Point', lat: 24.997, lon: -77.556 },
    { t: 'Coral Harbour', lat: 24.992, lon: -77.47 }, { t: 'Love Beach', lat: 25.07, lon: -77.492 }, { t: 'West Bay Street', lat: 25.0655, lon: -77.455, cls: 'road' },
    { t: 'Northeast Providence Channel', lat: 25.1035, lon: -77.42, cls: 'sea' }, { t: 'Tongue of the Ocean', lat: 24.975, lon: -77.40, cls: 'sea' }
  ];
  function mapSvg(opt) {
    opt = opt || {}; var id = opt.id || 'map', W = GEO.w, H = GEO.h, S = GEO.shapes, o = '';
    o += '<svg class="chart" id="' + id + '" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Illustrated map of New Providence, The Bahamas, showing the places At YOUR Pace Private Tours visits">';
    o += '<defs><pattern id="' + id + '-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0v7" stroke="' + C.palm + '" stroke-width=".7" opacity=".16"/></pattern>';
    o += '<pattern id="' + id + '-swell" width="46" height="18" patternUnits="userSpaceOnUse"><path d="M2 9q5-4 10 0t10 0" fill="none" stroke="#fff" stroke-width=".8" opacity=".33" stroke-linecap="round"/></pattern>';
    o += '<filter id="' + id + '-rough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .03  0 0 0 0 .18  0 0 0 0 .23  0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>';
    o += '<clipPath id="' + id + '-land"><path d="' + S.island + '"/></clipPath></defs>';
    o += '<rect class="sea" width="' + W + '" height="' + H + '" fill="#9FE3DF"/><rect width="' + W + '" height="' + H + '" fill="url(#' + id + '-swell)"/>';
    // shallows: soft bands hugging the coast, like a nautical chart
    o += '<g class="shallows" fill="none" stroke-linejoin="round"><path d="' + S.island + '" stroke="#C9F1EC" stroke-width="64" opacity=".55"/><path d="' + S.island + '" stroke="#DDF7F2" stroke-width="34" opacity=".7"/><path d="' + S.island + '" stroke="#F2FBF6" stroke-width="13" opacity=".9"/><path d="' + S.paradise + ' ' + (S.athol || '') + '" stroke="#DDF7F2" stroke-width="18" opacity=".7"/></g>';
    o += '<g class="graticule" stroke="' + C.navy + '" stroke-width=".5" opacity=".13" stroke-dasharray="2 6">';
    for (var gx = 150; gx < W; gx += 150) o += '<path d="M' + gx + ' 0V' + H + '"/>';
    for (var gy = 140; gy < H; gy += 140) o += '<path d="M0 ' + gy + 'H' + W + '"/>';
    o += '</g>';
    // land
    o += '<g class="land"><path d="' + S.island + '" fill="#F3ECD9" stroke="' + C.ink + '" stroke-width="1.5" stroke-linejoin="round"/><path d="' + S.island + '" fill="url(#' + id + '-hatch)"/>';
    o += '<g clip-path="url(#' + id + '-land)"><path d="' + S.island + '" fill="none" stroke="' + C.gold + '" stroke-width="9" opacity=".33"/><ellipse cx="330" cy="395" rx="150" ry="60" fill="' + C.palm + '" opacity=".11"/><ellipse cx="610" cy="330" rx="170" ry="70" fill="' + C.palm + '" opacity=".09"/><ellipse cx="900" cy="300" rx="130" ry="80" fill="' + C.palm + '" opacity=".07"/></g>';
    ['paradise', 'athol', 'arawakcay', 'longcay', 'silvercay'].forEach(function (k) { if (S[k]) o += '<path d="' + S[k] + '" fill="#F3ECD9" stroke="' + C.ink + '" stroke-width="1.1"/>'; });
    o += '<path d="' + S.killarney + ' ' + S.cunningham + '" fill="#A9E4DF" stroke="' + C.ink + '" stroke-width=".9"/></g>';
    // roads (schematic)
    o += '<g class="roads" fill="none" stroke-linecap="round">';
    ROADS.forEach(function (r) { var d = curve(r.map(function (p) { return P(p[1], p[0]); })); o += '<path d="' + d + '" stroke="#fff" stroke-width="3.4" opacity=".9"/><path d="' + d + '" stroke="' + C.gold + '" stroke-width="1.1" stroke-dasharray="5 4" opacity=".9"/>'; });
    var b1 = P(-77.3215, 25.0772), b2 = P(-77.321, 25.0838); o += '<path d="M' + b1 + 'L' + b2 + '" stroke="' + C.ink + '" stroke-width="2"/>';
    o += '</g>';
    // scattered vegetation
    o += '<g class="veg">';
    [[-77.53, 25.022, .5], [-77.505, 25.03, .42], [-77.5, 25.0, .45], [-77.47, 25.016, .4], [-77.44, 25.0, .46], [-77.4, 25.04, .4], [-77.385, 25.005, .44], [-77.35, 25.02, .4], [-77.315, 25.04, .42], [-77.29, 25.055, .4], [-77.33, 25.0, .4], [-77.42, 25.072, .36], [-77.46, 25.057, .38], [-77.3, 25.022, .4], [-77.365, 25.05, .34]].forEach(function (v, i) { var p = P(v[0], v[1]); o += palm(p[0], p[1], v[2], i % 2 ? 5 : -5, i % 3 ? C.palm : '#3D7A5C'); });
    o += '</g>';
    // labels
    o += '<g class="labels" font-family="Cormorant Garamond,serif" fill="' + C.navy + '">';
    LABELS.forEach(function (l) { var p = P(l.lon, l.lat); var st = l.cls === 'big' ? 'font-size="30" letter-spacing="9" font-weight="600" opacity=".2"' : l.cls === 'sea' ? 'font-size="15" font-style="italic" letter-spacing="7" opacity=".78" fill="' + C.emerald + '"' : l.cls === 'water' ? 'font-size="12.5" font-style="italic" opacity=".9" fill="' + C.emerald + '"' : l.cls === 'road' ? 'font-size="11.5" font-style="italic" opacity=".88" transform="rotate(11 ' + p[0] + ' ' + p[1] + ')"' : 'font-size="14" font-style="italic" opacity=".9"'; o += '<text x="' + p[0] + '" y="' + p[1] + '" text-anchor="middle" ' + st + '>' + l.t + '</text>'; });
    o += '</g>';
    // sea life
    o += '<g class="sealife" color="' + C.navy + '" opacity=".9"><g class="drift-a">' + sailboat(96, 190, 1.1) + '</g><g class="drift-b">' + sailboat(980, 470, 0.9) + '</g><g class="drift-c">' + sailboat(640, 520, 0.7) + '</g><g class="flock">' + birds(560, 46, 1) + '</g><g class="flock flock2">' + birds(1010, 210, 0.8) + '</g></g>';
    o += '<g class="wavelets" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".85"><path class="wl" d="M120 520q6-5 12 0t12 0"/><path class="wl w2" d="M420 60q6-5 12 0t12 0"/><path class="wl w3" d="M820 30q6-5 12 0t12 0"/><path class="wl" d="M1090 380q6-5 12 0t12 0"/><path class="wl w2" d="M300 500q6-5 12 0t12 0"/><path class="wl w3" d="M860 520q6-5 12 0t12 0"/><path class="wl" d="M60 240q6-5 12 0t12 0"/></g>';
    // title cartouche + compass + scale
    o += '<g class="cartouche" transform="translate(46 58)"><rect x="-22" y="-34" width="284" height="96" fill="' + C.ivory + '" stroke="' + C.navy + '" stroke-width="1.2"/><rect x="-17" y="-29" width="274" height="86" fill="none" stroke="' + C.gold + '" stroke-width=".8"/><text x="120" y="-6" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="9" letter-spacing="3.4" fill="' + C.emerald + '">A CHART OF THE ISLAND OF</text><text x="120" y="24" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="29" font-weight="600" fill="' + C.navy + '">New Providence</text><text x="120" y="44" text-anchor="middle" font-family="Cormorant Garamond,serif" font-style="italic" font-size="13" fill="' + C.navy + '" opacity=".8">drawn for guests of At YOUR Pace</text></g>';
    o += '<g transform="translate(' + (W - 96) + ' ' + (H - 92) + ') scale(1.22)">' + compass(120).replace('<svg', '<g').replace('</svg>', '</g>').replace(/viewBox="[^"]*" width="\d+" height="\d+" aria-hidden="true"/, '') + '<text y="-62" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="14" font-weight="700" fill="' + C.navy + '">N</text></g>';
    var s0 = P(-77.30, 24.972), s1 = P(-77.30 + 5 / (111.32 * Math.cos(25.04 * Math.PI / 180)), 24.972);
    o += '<g class="scale" transform="translate(-250 0)" font-family="DM Sans,sans-serif" font-size="9" fill="' + C.navy + '"><path d="M' + s0[0] + ' ' + s0[1] + 'H' + s1[0] + 'M' + s0[0] + ' ' + (s0[1] - 4) + 'v8M' + s1[0] + ' ' + (s1[1] - 4) + 'v8M' + ((s0[0] + s1[0]) / 2) + ' ' + (s0[1] - 3) + 'v6" stroke="' + C.navy + '" stroke-width="1.1" fill="none"/><text x="' + s0[0] + '" y="' + (s0[1] + 16) + '">0</text><text x="' + s1[0] + '" y="' + (s1[1] + 16) + '" text-anchor="end">5 km</text></g>';
    o += '<rect width="' + W + '" height="' + H + '" filter="url(#' + id + '-rough)" opacity=".8" pointer-events="none"/>';
    // dynamic layers
    o += '<g class="routes" id="' + id + '-routes" fill="none"></g><g class="hubs" id="' + id + '-hubs"></g><g class="pins" id="' + id + '-pins"></g><g class="travel" id="' + id + '-travel"></g>';
    if (opt.route) o += staticRoute(opt.route, opt.hub, id);
    return o + '</svg>';
  }
  function pin(s, n, cls) {
    var p = xy(s);
    return '<g class="pin r-' + s.region + ' ' + (cls || '') + '" data-stop="' + s.id + '" transform="translate(' + p[0] + ' ' + p[1] + ')" tabindex="0" role="button" aria-label="' + s.name.replace(/"/g, '') + '"><circle class="pin-hit" cy="-13" r="21" fill="#fff" fill-opacity="0"/><circle class="pin-halo" r="19" fill="' + C.gold + '" opacity="0"/><g class="pin-art" transform="translate(0 -31) scale(.86)">' + (G[s.art] || G.house) + '</g><path class="pin-drop" d="M0 0c-5-8-9-11-9-16a9 9 0 0 1 18 0c0 5-4 8-9 16z" fill="' + C.gold + '" stroke="' + C.navy + '" stroke-width="1.2"/><circle class="pin-eye" cy="-16" r="' + (n ? 6.4 : 3.2) + '" fill="' + C.navy + '"/>' + (n ? '<text class="pin-n" y="-12.6" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="9.5" font-weight="700" fill="' + C.ivory + '">' + n + '</text>' : '') + '</g>';
  }
  /* Routes follow a schematic coast-road spine (east end > downtown > West Bay Street > Clifton). Not navigation. */
  var SPINE = [[25.0739, -77.3066], [25.0762, -77.32], [25.078, -77.335]].concat(ROADS[0]).map(function (p) { return P(p[1], p[0]); });
  function spinePos(pt) { // nearest point on the spine: {i, t, p}
    var best = { d: 1e9 };
    for (var i = 0; i < SPINE.length - 1; i++) {
      var a = SPINE[i], b = SPINE[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      var t = Math.max(0, Math.min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / L)), q = [a[0] + dx * t, a[1] + dy * t];
      var d = Math.hypot(pt[0] - q[0], pt[1] - q[1]);
      if (d < best.d) best = { d: d, i: i, t: t, p: q, s: i + t };
    }
    return best;
  }
  function leg(a, b) { // points from a to b via the spine
    var pa = spinePos(a), pb = spinePos(b), pts = [a];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 34 || Math.abs(pa.s - pb.s) < 0.35) return [a, b];
    if (pa.d > 5) pts.push(pa.p);
    if (pa.s < pb.s) for (var i = pa.i + 1; i <= pb.i; i++) pts.push(SPINE[i]);
    else for (var j = pa.i; j > pb.i; j--) pts.push(SPINE[j]);
    if (pb.d > 5) pts.push(pb.p);
    pts.push(b); return pts;
  }
  function routePoints(ids, hubId, back) {
    var hub = AYP.byId(AYP.HUBS, hubId), nodes = [];
    if (hub) nodes.push(xy(hub));
    ids.forEach(function (i) { var s = AYP.stop(i); if (s) nodes.push(xy(s)); });
    if (back && hub && ids.length) nodes.push(xy(hub));
    var pts = [];
    for (var k = 0; k < nodes.length - 1; k++) { var l = leg(nodes[k], nodes[k + 1]); if (k) l.shift(); pts = pts.concat(l); }
    if (nodes.length === 1) pts = nodes;
    return pts.map(function (p) { return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]; });
  }
  function routePath(ids, hubId, back) { return curve(routePoints(ids, hubId, back)); }
  function staticRoute(ids, hubId, id) {
    var d = routePath(ids, hubId), o = '<g class="static-route"><path d="' + d + '" fill="none" stroke="' + C.ivory + '" stroke-width="6" stroke-linecap="round" opacity=".9"/><path class="route-line" id="' + id + '-rl" d="' + d + '" fill="none" stroke="' + C.coral + '" stroke-width="2.6" stroke-dasharray="1 8" stroke-linecap="round"/>';
    ids.forEach(function (i, k) { var s = AYP.stop(i); if (s) o += pin(s, k + 1, 'on'); });
    var hub = AYP.byId(AYP.HUBS, hubId); if (hub) { var p = xy(hub); o += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><circle r="7" fill="' + C.navy + '" stroke="' + C.ivory + '" stroke-width="2"/><circle r="2.4" fill="' + C.gold + '"/></g>'; }
    o += '<g class="car-run">' + carDot() + '<animateMotion dur="22s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;0.9;1" calcMode="linear"><mpath href="#' + id + '-rl"/></animateMotion></g></g>';
    return o;
  }

  /* ------------ coastline divider + skyline footer ------------ */
  function coastline(fill, opt) {
    opt = opt || {};
    var o = '<svg class="coast" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 150V96c60-10 120-34 220-34 70 0 96 22 170 22 90 0 120-44 230-44 96 0 130 40 220 40 70 0 110-26 190-26 96 0 150 38 240 38 70 0 110-18 170-18v76z" fill="' + fill + '"/></svg>';
    return o;
  }
  function coastScene() { // boats and birds riding above the coastline
    return '<svg class="coast-scene" viewBox="0 0 1440 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g color="' + C.ivory + '" opacity=".9">' + birds(980, 30, 1.2) + birds(420, 54, .8) + '</g>' + sailboat(1130, 62, 1.3, 'bob') + sailboat(330, 84, 0.9, 'bob b2') + '</svg>';
  }
  function skyline(ink, sea) {
    ink = ink || C.gold; sea = sea || C.turq;
    var o = '<svg class="skyline" viewBox="0 0 1440 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true" fill="none" stroke="' + ink + '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">';
    o += '<path d="M0 138h1440" opacity=".5"/>';
    o += '<g transform="translate(120 138)"><path d="M0 0v-26l8-6 6 6h30l6-6 8 6v26M22 0v-12a6 6 0 0 1 12 0v12M28-32v-16l12 4-12 4"/></g>';                         // fort
    o += '<g transform="translate(250 138)"><path d="M0 0v-70h10v70M-6-70h22l-3-12h-16zM-3-82v-8h16v8M5-90v-10"/></g>';                                          // water tower
    o += '<g transform="translate(330 138)"><path d="M0 0v-34h70v34M-4-34h78L35-56zM12 0v-24M24 0v-24M46 0v-24M58 0v-24M30-56v-14l10 3-10 3"/></g>';             // parliament
    o += '<g transform="translate(450 138)"><path d="M0 0v-22l12-10 12 10v22M30 0v-30l14-10 14 10v30M64 0v-18l10-8 10 8v18M8 0v-10h8v10M40 0v-14h8v14"/></g>';   // pastel houses
    o += '<g transform="translate(610 138)"><path d="M0 0q8-30 0-58M0-58q-16-10-30 0M0-58q16-12 32-2M0-58q-10-18-26-18M0-58q10-20 28-16M0-58q0-18-10-28"/></g>'; // palm
    o += '<g transform="translate(700 138)"><path d="M0 0h200l-14-18h-150l-10-12h-18zM40-18v-14h110v14M56-32v-12h78v12M70-44v-12h40v12M84-56v-10M52-25h8M70-25h8M88-25h8M106-25h8M124-25h8"/></g>'; // cruise ship
    o += '<g transform="translate(960 138)"><path d="M0 0q70-74 140 0M20-12v12M45-30v30M70-37v37M95-30v30M120-12v12"/></g>';                                      // bridge
    o += '<g transform="translate(1150 138)"><path d="M0 0v-40h14v40M14-22h16v22M30-52h20v52M-12 0v-26h12M38-52l-8-16 8-16 8 16zM50-30h18v30M58-30v-20"/></g>';     // resort towers
    o += '<g transform="translate(1330 138)"><path d="M-8 0l4-52h8l4 52M-6-52h12v-8H-6zM0-60v-10M-4-30h8M-5-14h10"/><path d="M-22-64l12 4M22-64l-12 4" opacity=".6"/></g>'; // lighthouse
    o += '<g stroke="' + sea + '"><path d="' + waveLine(1440, 150, 3, 36) + '" opacity=".9"/><path d="' + waveLine(1440, 160, 2.4, 48) + '" opacity=".55"/></g>';
    return o + '</svg>';
  }
  /* decorative botanical spray (bougainvillea-like) */
  function botanical(flip) {
    var o = '<svg class="botanical" viewBox="0 0 220 260" aria-hidden="true"' + (flip ? ' style="transform:scaleX(-1)"' : '') + '><g fill="none" stroke="' + C.palm + '" stroke-width="1.6" stroke-linecap="round"><path d="M10 250c20-70 60-130 150-190"/><path d="M60 150c-22-6-36-22-40-44M90 116c-6-24 0-44 14-60M124 86c22 4 40 0 56-12M44 190c20 8 42 6 60-6"/></g>';
    var leaf = function (x, y, r, s) { return '<path d="M0 0c10-14 28-14 38 0-10 14-28 14-38 0z" transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')" fill="' + C.palm + '" opacity=".88"/>'; };
    o += leaf(20, 106, -70, 1) + leaf(60, 150, 200, .9) + leaf(104, 56, -50, 1) + leaf(90, 116, 250, .8) + leaf(180, 74, -30, 1) + leaf(124, 86, 20, .85) + leaf(104, 184, 10, 1) + leaf(44, 190, 150, .8);
    var fl = function (x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 0c-9-12 0-22 0-22s9 10 0 22z" fill="' + c + '"/><path d="M0 0c-9-12 0-22 0-22s9 10 0 22z" transform="rotate(120)" fill="' + c + '" opacity=".88"/><path d="M0 0c-9-12 0-22 0-22s9 10 0 22z" transform="rotate(240)" fill="' + c + '" opacity=".76"/><circle r="2.2" fill="' + C.peach + '"/></g>'; };
    o += fl(160, 60, 1.1, '#E2557B') + fl(136, 96, .9, C.coral) + fl(96, 130, 1, '#E2557B') + fl(70, 178, .85, C.coral) + fl(176, 104, .7, '#E2557B') + fl(40, 226, .8, C.coral);
    return o + '</svg>';
  }

  return { C: C, P: P, xy: xy, curve: curve, glyph: glyph, G: G, palm: palm, sailboat: sailboat, birds: birds, waveLine: waveLine, compass: compass, stamp: stamp, emblem: emblem, vehicle: vehicle, carDot: carDot, paceArt: paceArt, mapSvg: mapSvg, pin: pin, routePath: routePath, routePoints: routePoints, coastline: coastline, coastScene: coastScene, skyline: skyline, botanical: botanical };
});
