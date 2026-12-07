/* LARKMOOR concept: the watch, modelled in code.
 *
 * Nothing here is a downloaded 3D file. Case, bezel, crystal, dial, hands, crown,
 * lugs and strap are built from measurements (1 unit = 1 mm) so one model can be
 * re-dressed for every finish, dial and strap in the catalogue.
 *
 *   import { createWatch } from './watch3d.js';
 *   var w = createWatch(canvas, { config: { finish: 'steel', dial: 'salmon' } });
 *   w.set({ finish: 'gold' });  w.pose('crown');  w.destroy();
 */
import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;

export const FINISHES = {
  steel: { color: 0xd4d7da, polish: 0.1, brush: 0.34, metal: 1 },
  gold: { color: 0xe3bb6c, polish: 0.1, brush: 0.32, metal: 1 },
  rose: { color: 0xe0a585, polish: 0.1, brush: 0.32, metal: 1 },
  black: { color: 0x202124, polish: 0.24, brush: 0.42, metal: 0.92 }
};
export const DIALS = {
  salmon: { color: '#d7997d', ink: '#3a211a', metal: 0.5, rough: 0.42 },
  ivory: { color: '#ebe3d0', ink: '#2a2620', metal: 0.05, rough: 0.5 },
  midnight: { color: '#17264a', ink: '#eef0f5', metal: 0.55, rough: 0.4 },
  forest: { color: '#1e4234', ink: '#f0efe6', metal: 0.55, rough: 0.4 },
  onyx: { color: '#141416', ink: '#f1efe9', metal: 0.4, rough: 0.38 },
  silver: { color: '#cfd2d3', ink: '#1c1d20', metal: 0.6, rough: 0.4 }
};
export const STRAPS = {
  brown: { color: '#4a2a1b', thread: '#d9c7a4' },
  black: { color: '#19191b', thread: '#3a3a3d' },
  tan: { color: '#a56c3c', thread: '#f0e2c4' },
  green: { color: '#21382c', thread: '#cfc8a8' },
  navy: { color: '#1b2740', thread: '#d6d9e0' },
  mesh: { mesh: true }
};
const DEFAULTS = { size: 39, finish: 'steel', dial: 'salmon', strap: 'brown', feature: 'smallsec', indices: 'baton', name: 'Arden' };

/* Camera positions for the "look closer" tour. yaw/pitch turn the watch, dist and
   aim move the camera. Values are tuned by eye against the 39 mm model. */
export const POSES = {
  rest: { yaw: -24, pitch: 10, dist: 150, aim: [0, 2, 0], sway: 1 },
  face: { yaw: 0, pitch: 0, dist: 150, aim: [0, 0, 0], sway: 0.25 },
  dial: { yaw: 9, pitch: 6, dist: 80, aim: [0, 0, 2], sway: 0.3 },
  case: { yaw: -68, pitch: 6, dist: 92, aim: [0, 0, 0], sway: 0.35 },
  strap: { yaw: 30, pitch: -50, dist: 140, aim: [-8, -11, -10], sway: 0.3 },
  crown: { yaw: -46, pitch: 14, dist: 62, aim: [15, 0, 0], sway: 0.3 },
  feature: { yaw: 6, pitch: 8, dist: 46, aim: [0, -8, 2], sway: 0.2 },
  back: { yaw: 162, pitch: 8, dist: 150, aim: [0, 0, 0], sway: 0.4 }
};

export function supported() {
  try {
    var c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

/* ------------------------------------------------------------------ textures */
function canvas(size) { var c = document.createElement('canvas'); c.width = c.height = size; return c; }
function rand(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function spaced(ctx, text, x, y, gap) {
  /* centred text with letter-spacing, drawn one glyph at a time */
  var widths = text.split('').map(function (ch) { return ctx.measureText(ch).width; });
  var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (text.length - 1);
  var cx = x - total / 2;
  ctx.textAlign = 'left';
  text.split('').forEach(function (ch, i) { ctx.fillText(ch, cx, y); cx += widths[i] + gap; });
  ctx.textAlign = 'center';
}

function drawDial(cfg, size, fonts) {
  var d = DIALS[cfg.dial] || DIALS.salmon, c = canvas(size), ctx = c.getContext('2d');
  var R = size / 2, r = rand(7);
  ctx.translate(R, R);
  ctx.fillStyle = d.color; ctx.fillRect(-R, -R, size, size);

  /* sunray: hundreds of faint wedges, plus two broad sheens */
  for (var i = 0; i < 900; i++) {
    var a0 = r() * TAU, w = 0.002 + r() * 0.012, light = r() > 0.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R * 1.05, a0, a0 + w); ctx.closePath();
    ctx.fillStyle = (light ? 'rgba(255,255,255,' : 'rgba(0,0,0,') + (0.015 + r() * 0.05).toFixed(3) + ')';
    ctx.fill();
  }
  if (ctx.createConicGradient) {
    var g = ctx.createConicGradient(-0.9, 0, 0);
    [[0, 0.16], [0.12, 0], [0.38, 0], [0.5, 0.14], [0.62, 0], [0.88, 0], [1, 0.16]].forEach(function (s) { g.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')'); });
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
  }
  var v = ctx.createRadialGradient(0, 0, R * 0.35, 0, 0, R);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.26)');
  ctx.fillStyle = v; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();

  ctx.strokeStyle = d.ink; ctx.fillStyle = d.ink; ctx.lineCap = 'butt';

  /* minute track */
  ctx.globalAlpha = 0.9;
  for (var m = 0; m < 60; m++) {
    var five = m % 5 === 0;
    ctx.save(); ctx.rotate(m * TAU / 60);
    ctx.lineWidth = R * (five ? 0.012 : 0.006);
    ctx.beginPath(); ctx.moveTo(0, -R * 0.975); ctx.lineTo(0, -R * (five ? 0.915 : 0.94)); ctx.stroke();
    ctx.restore();
  }
  ctx.lineWidth = R * 0.005;
  ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.arc(0, 0, R * 0.905, 0, TAU); ctx.stroke();
  if (cfg.indices === 'baton') { ctx.beginPath(); ctx.arc(0, 0, R * 0.62, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;

  /* small seconds at six */
  if (cfg.feature === 'smallsec') {
    var sy = R * 0.46, sr = R * 0.235;
    ctx.save(); ctx.translate(0, sy);
    ctx.beginPath(); ctx.arc(0, 0, sr, 0, TAU); ctx.fillStyle = d.color; ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.fill();
    for (var k = 1; k < 22; k++) {
      ctx.beginPath(); ctx.arc(0, 0, sr * k / 22, 0, TAU);
      ctx.strokeStyle = k % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.16)'; ctx.lineWidth = sr / 44; ctx.stroke();
    }
    ctx.strokeStyle = d.ink; ctx.globalAlpha = 0.85;
    for (var s = 0; s < 60; s += 5) {
      ctx.save(); ctx.rotate(s * TAU / 60); ctx.lineWidth = R * (s % 15 === 0 ? 0.009 : 0.005);
      ctx.beginPath(); ctx.moveTo(0, -sr * 0.95); ctx.lineTo(0, -sr * (s % 15 === 0 ? 0.74 : 0.82)); ctx.stroke(); ctx.restore();
    }
    ctx.lineWidth = R * 0.006; ctx.beginPath(); ctx.arc(0, 0, sr, 0, TAU); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
  }

  /* date at three: shows today's date */
  if (cfg.feature === 'date') {
    var dw = R * 0.2, dh = R * 0.15, dx = R * 0.6;
    ctx.fillStyle = '#f4f1e8'; ctx.fillRect(dx - dw / 2, -dh / 2, dw, dh);
    var sh = ctx.createLinearGradient(0, -dh / 2, 0, dh / 2);
    sh.addColorStop(0, 'rgba(0,0,0,.28)'); sh.addColorStop(0.3, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh; ctx.fillRect(dx - dw / 2, -dh / 2, dw, dh);
    ctx.fillStyle = '#17181a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '600 ' + (dh * 0.78) + 'px ' + fonts.sans;
    ctx.fillText(String(cfg.day || new Date().getDate()), dx, dh * 0.04);
  }

  /* printed names */
  ctx.fillStyle = d.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '500 ' + (R * 0.082) + 'px ' + fonts.serif;
  spaced(ctx, 'LARKMOOR', 0, -R * 0.36, R * 0.03);
  ctx.globalAlpha = 0.8;
  ctx.font = 'italic 400 ' + (R * 0.062) + 'px ' + fonts.serif;
  ctx.fillText(cfg.name || '', 0, -R * 0.255);
  if (cfg.feature !== 'smallsec') {
    ctx.font = '500 ' + (R * 0.04) + 'px ' + fonts.sans;
    spaced(ctx, cfg.feature === 'date' ? 'CALENDAR' : 'AUTOMATIC', 0, R * 0.36, R * 0.022);
  }
  ctx.globalAlpha = 1;

  /* dot markers are printed, baton markers are separate pieces of metal */
  if (cfg.indices === 'dot') {
    for (var h = 0; h < 12; h++) {
      if (cfg.feature === 'date' && h === 3) continue;
      ctx.save(); ctx.rotate(h * TAU / 12);
      ctx.beginPath(); ctx.arc(0, -R * 0.8, R * (h % 3 === 0 ? 0 : 0.016), 0, TAU); ctx.fill(); ctx.restore();
    }
  }
  var t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function drawBack(size, fonts) {
  var c = canvas(size), ctx = c.getContext('2d'), R = size / 2, r = rand(3);
  ctx.translate(R, R); ctx.fillStyle = '#9a9a9a'; ctx.fillRect(-R, -R, size, size);
  for (var i = 0; i < 260; i++) {
    ctx.beginPath(); ctx.arc(0, 0, r() * R, 0, TAU);
    ctx.strokeStyle = (r() > 0.5 ? 'rgba(255,255,255,' : 'rgba(0,0,0,') + (0.03 + r() * 0.07).toFixed(3) + ')';
    ctx.lineWidth = 1 + r() * 2; ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  var text = 'LARKMOOR  •  CONCEPT WATCH  •  NOT A REAL PRODUCT  •  ';
  ctx.font = '500 ' + (R * 0.075) + 'px ' + fonts.sans;
  for (var k = 0; k < text.length; k++) {
    ctx.save(); ctx.rotate(k / text.length * TAU); ctx.fillText(text[k], 0, -R * 0.8); ctx.restore();
  }
  ctx.lineWidth = R * 0.006; ctx.strokeStyle = 'rgba(0,0,0,.5)';
  ctx.beginPath(); ctx.arc(0, 0, R * 0.7, 0, TAU); ctx.stroke();
  ctx.font = '500 ' + (R * 0.14) + 'px ' + fonts.serif;
  spaced(ctx, 'LARKMOOR', 0, 0, R * 0.05);
  var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function leatherTextures(st) {
  var S = 512, c = canvas(S), ctx = c.getContext('2d'), b = canvas(S), bx = b.getContext('2d'), r = rand(11);
  ctx.fillStyle = st.color; ctx.fillRect(0, 0, S, S);
  bx.fillStyle = '#808080'; bx.fillRect(0, 0, S, S);
  for (var i = 0; i < 5200; i++) {
    var x = r() * S, y = r() * S, rad = 0.6 + r() * 2.2, light = r() > 0.55;
    ctx.fillStyle = (light ? 'rgba(255,255,255,' : 'rgba(0,0,0,') + (0.02 + r() * 0.06).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    bx.fillStyle = light ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.2)';
    bx.beginPath(); bx.arc(x, y, rad, 0, TAU); bx.fill();
  }
  /* burnished edges */
  var e = ctx.createLinearGradient(0, 0, S, 0);
  e.addColorStop(0, 'rgba(0,0,0,.5)'); e.addColorStop(0.07, 'rgba(0,0,0,0)'); e.addColorStop(0.93, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.5)');
  ctx.fillStyle = e; ctx.fillRect(0, 0, S, S);
  /* stitching: five stitches per tile, both edges */
  [0.115, 0.885].forEach(function (u) {
    bx.fillStyle = 'rgba(0,0,0,.35)'; bx.fillRect(u * S - 5, 0, 10, S);
    for (var k = 0; k < 5; k++) {
      var y0 = (k + 0.18) * S / 5, len = S / 5 * 0.64;
      ctx.fillStyle = st.thread; roundRect(ctx, u * S - 3.5, y0, 7, len, 3.5); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.18)'; roundRect(ctx, u * S + 1, y0, 2.5, len, 1.2); ctx.fill();
      bx.fillStyle = '#e8e8e8'; roundRect(bx, u * S - 3.5, y0, 7, len, 3.5); bx.fill();
    }
  });
  var map = new THREE.CanvasTexture(c), bump = new THREE.CanvasTexture(b);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bump].forEach(function (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; });
  return { map: map, bump: bump };
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function meshTexture() {
  /* Milanese weave: rows of interlocked slanted links, used as a bump map */
  var S = 128, b = canvas(S), bx = b.getContext('2d');
  bx.fillStyle = '#3a3a3a'; bx.fillRect(0, 0, S, S);
  bx.lineCap = 'round'; bx.lineWidth = 15;
  for (var row = -1; row < 5; row++) {
    for (var col = -1; col < 5; col++) {
      var x = col * 32 + (row % 2 ? 16 : 0), y = row * 32, up = row % 2 === 0;
      var g = bx.createLinearGradient(x, y, x + 26, y + 26);
      g.addColorStop(0, '#8c8c8c'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#8c8c8c');
      bx.strokeStyle = g; bx.beginPath();
      bx.moveTo(x + 4, y + (up ? 26 : 6)); bx.lineTo(x + 28, y + (up ? 6 : 26)); bx.stroke();
    }
  }
  var t = new THREE.CanvasTexture(b); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

/* ------------------------------------------------------------------ geometry */
function lathe(points, segs) {
  /* points are [radius, height]; turned so height runs along +z (towards the viewer) */
  var g = new THREE.LatheGeometry(points.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), segs || 96);
  g.rotateX(Math.PI / 2);
  return g;
}
function lugGeometry(R, thick) {
  var s = new THREE.Shape();
  s.moveTo(R - 7, 0.7); s.lineTo(R - 1.5, 0.55);
  s.bezierCurveTo(R + 1.2, 0.3, R + 3.3, -0.9, R + 4.0, -2.5);
  s.bezierCurveTo(R + 4.3, -3.4, R + 3.6, -3.9, R + 2.8, -3.8);
  s.lineTo(R - 7, -3.6); s.closePath();
  var g = new THREE.ExtrudeGeometry(s, { depth: thick - 0.8, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 4, curveSegments: 20 });
  g.translate(0, 0, -(thick - 0.8) / 2);
  /* shape X -> y (outwards), shape Y -> z (height), extrusion -> x (lug thickness) */
  g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
  return g;
}
function crownGeometry(rad, len) {
  var s = new THREE.Shape(), teeth = 30;
  for (var i = 0; i <= teeth * 2; i++) {
    var a = i / (teeth * 2) * TAU, rr = rad * (i % 2 ? 0.9 : 1);
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  var g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 2 });
  g.rotateY(Math.PI / 2);          /* extrusion now runs along +x */
  return g;
}
function handGeometry(len, width, tail, ridge) {
  /* dauphine hand: a long kite with a raised centre line, four flat facets */
  var T = [0, -tail, 0], Rr = [width / 2, 0, 0], P = [0, len, 0], L = [-width / 2, 0, 0], M = [0, 0, ridge], N = [0, len * 0.5, ridge * 0.6];
  var tri = [T, Rr, M, Rr, N, M, Rr, P, N, P, L, N, L, M, N, L, T, M];
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([].concat.apply([], tri), 3));
  g.computeVertexNormals();
  return g;
}
function strapGeometry(o) {
  /* A band swept around an ellipse (the wrist). side = +1 for the twelve o'clock half. */
  var n = 72, across = 8, pos = [], uv = [], idx = [], run = 0, prev = null;
  for (var i = 0; i <= n; i++) {
    var f = i / n, th = o.t0 + (Math.PI - o.t0) * f;
    var y = o.side * o.a * Math.sin(th), z = o.zc + o.b * Math.cos(th);
    var ny = o.side * o.b * Math.sin(th), nz = o.a * Math.cos(th), nl = Math.hypot(ny, nz); ny /= nl; nz /= nl;
    if (prev) run += Math.hypot(y - prev[0], z - prev[1]);
    prev = [y, z];
    var w = o.w0 + (o.w1 - o.w0) * Math.min(1, f * 1.6), t = o.th0 + (o.th1 - o.th0) * Math.min(1, f * 2.2);
    for (var k = 0; k <= across; k++) {           /* top surface, slightly padded */
      var s = k / across - 0.5, edge = Math.pow(Math.abs(s) * 2, 6), h = t * (1 - o.crown * 4 * s * s) * (1 - 0.55 * edge);
      pos.push(s * w, y + ny * h, z + nz * h); uv.push(k / across, run / o.w0);
    }
    for (var k2 = across; k2 >= 0; k2--) {        /* underside */
      var s2 = k2 / across - 0.5;
      pos.push(s2 * w * 0.985, y, z); uv.push(k2 / across, run / o.w0);
    }
  }
  var ring = (across + 1) * 2;
  for (var i2 = 0; i2 < n; i2++) for (var j = 0; j < ring; j++) {
    var a = i2 * ring + j, b = i2 * ring + (j + 1) % ring, c = a + ring, d = b + ring;
    if (o.side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ lighting */
function studio(renderer) {
  /* A photographer's set built from glowing panels, baked into a reflection map. */
  var s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x2c2e33, side: THREE.BackSide })));
  function panel(w, h, x, y, z, color, power) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  panel(20, 13, 2, 15, 10, 0xfff4e6, 6);      /* overhead softbox */
  panel(2.2, 22, -14, 2, 9, 0xffe9d2, 11);      /* warm strip, left */
  panel(1.6, 22, 15, 0, 6, 0xe2ecff, 8);        /* cool strip, right */
  panel(22, 8, 0, -13, 12, 0xffffff, 2.2);      /* low fill */
  panel(12, 6, 0, 6, -17, 0xfff0dc, 3.5);       /* rim from behind */
  panel(7, 7, -8, 9, 16, 0xffffff, 3);
  panel(9, 14, 10, 4, 17, 0xf4f6ff, 1.6);
  panel(34, 34, 0, 0, 19.6, 0xffffff, 0.75);     /* broad front fill so flat polished faces never go black */
  panel(3, 16, 19, -2, -4, 0xffffff, 3);
  var pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(s, 0.035).texture;
  pm.dispose();
  s.traverse(function (o) { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
  return tex;
}

/* ------------------------------------------------------------------ the watch */
function buildWatch(cfg, fonts, texSize) {
  var root = new THREE.Group(), keep = [];
  var F = FINISHES[cfg.finish] || FINISHES.steel, R = cfg.size / 2, small = cfg.size < 36;
  var k = cfg.size / 39;                           /* everything on the dial scales with the case */
  function M(o) { var m = new THREE.MeshStandardMaterial(o); keep.push(m); return m; }
  var polished = M({ color: F.color, metalness: F.metal, roughness: F.polish });
  var brushed = M({ color: F.color, metalness: F.metal, roughness: F.brush });
  function add(geo, mat, parent) { var m = new THREE.Mesh(geo, mat); keep.push(geo); (parent || root).add(m); return m; }

  /* case, bezel, back */
  add(lathe([[R - 3.4, -4.5], [R - 1.5, -4.3], [R - 0.35, -3.3], [R, -1.6], [R, 0.9], [R - 0.45, 1.75]]), brushed);
  add(lathe([[R - 0.45, 1.75], [R - 0.6, 2.55], [R - 1.25, 3.05], [R - 2.1, 3.1], [R - 2.35, 2.9], [R - 2.75, 1.62]]), polished);
  var backTex = drawBack(512, fonts); keep.push(backTex);
  var back = add(new THREE.CircleGeometry(R - 3.3, 72), M({ map: backTex, metalness: 1, roughness: 0.36, color: F.color }));
  back.position.z = -4.5; back.rotation.y = Math.PI;

  /* dial */
  var dialR = R - 2.7, dTex = drawDial(cfg, texSize, fonts), D = DIALS[cfg.dial] || DIALS.salmon; keep.push(dTex);
  var dialMat = M({ map: dTex, metalness: D.metal, roughness: D.rough });
  var dial = add(new THREE.CircleGeometry(dialR, 96), dialMat); dial.position.z = 1.6;

  /* applied hour markers */
  if (cfg.indices === 'baton') {
    var one = new THREE.BoxGeometry(0.85 * k, 3.3 * k, 0.5), half = new THREE.BoxGeometry(0.7 * k, 3.3 * k, 0.5); keep.push(one, half);
    for (var h = 0; h < 12; h++) {
      if (cfg.feature === 'date' && h === 3) continue;
      if (cfg.feature === 'smallsec' && h === 6) continue;
      var g = new THREE.Group(); g.rotation.z = -h * TAU / 12; root.add(g);
      if (h === 0) {
        [-0.62, 0.62].forEach(function (dx) { var m = new THREE.Mesh(half, polished); m.position.set(dx * k, dialR * 0.775, 1.86); g.add(m); });
      } else { var b = new THREE.Mesh(one, polished); b.position.set(0, dialR * 0.775, 1.86); g.add(b); }
    }
  } else {
    var bar = new THREE.BoxGeometry(0.7 * k, 2.6 * k, 0.45); keep.push(bar);
    [0, 3, 6, 9].forEach(function (h) {
      if (cfg.feature === 'date' && h === 3) return;
      var g = new THREE.Group(); g.rotation.z = -h * TAU / 12; root.add(g);
      var b = new THREE.Mesh(bar, polished); b.position.set(0, dialR * 0.8, 1.84); g.add(b);
    });
  }
  if (cfg.feature === 'date') {     /* a thin metal frame around the date */
    var fs = new THREE.Shape(), dw = dialR * 0.2, dh = dialR * 0.15, bd = 0.28;
    fs.moveTo(-dw / 2 - bd, -dh / 2 - bd); fs.lineTo(dw / 2 + bd, -dh / 2 - bd); fs.lineTo(dw / 2 + bd, dh / 2 + bd); fs.lineTo(-dw / 2 - bd, dh / 2 + bd); fs.closePath();
    var hole = new THREE.Path(); hole.moveTo(-dw / 2, -dh / 2); hole.lineTo(-dw / 2, dh / 2); hole.lineTo(dw / 2, dh / 2); hole.lineTo(dw / 2, -dh / 2); hole.closePath(); fs.holes.push(hole);
    var fr = add(new THREE.ExtrudeGeometry(fs, { depth: 0.22, bevelEnabled: false }), polished); fr.position.set(dialR * 0.6, 0, 1.62);
  }

  /* hands */
  var hands = {};
  function hand(name, geo, z, mat) { var g = new THREE.Group(); g.position.z = z; g.add(new THREE.Mesh(geo, mat || polished)); keep.push(geo); root.add(g); hands[name] = g; return g; }
  hand('h', handGeometry(dialR * 0.52, 1.7 * k, 1.6 * k, 0.32), 2.12);
  hand('m', handGeometry(dialR * 0.8, 1.35 * k, 1.8 * k, 0.3), 2.42);
  var accent = M({ color: cfg.finish === 'black' ? 0xd89a80 : F.color, metalness: 1, roughness: 0.2 });
  if (cfg.feature === 'smallsec') {
    var ss = hand('s', handGeometry(dialR * 0.2, 0.55 * k, 1.1 * k, 0.16), 1.95, accent); ss.position.y = -dialR * 0.46;
    var pin = add(new THREE.CylinderGeometry(0.42 * k, 0.42 * k, 0.3, 20), polished); pin.rotation.x = Math.PI / 2; pin.position.set(0, -dialR * 0.46, 2);
  } else if (cfg.feature === 'date') {
    var sg = new THREE.BoxGeometry(0.2, dialR * 1.06, 0.14); sg.translate(0, dialR * 0.33, 0);
    hand('s', sg, 2.72, accent);
  }
  var cap = add(new THREE.CylinderGeometry(0.95 * k, 1.05 * k, 1.35, 28), polished); cap.rotation.x = Math.PI / 2; cap.position.z = 2.3;

  /* crystal: reflections only, added over whatever sits behind it */
  var glass = new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: 0.03, envMapIntensity: 1.25, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  keep.push(glass);
  var dome = [], rim = R - 2.2;
  for (var i = 0; i <= 14; i++) { var f = i / 14; dome.push([rim * f, 3.0 + 1.05 * Math.cos(f * Math.PI / 2)]); }
  add(lathe(dome, 72), glass).renderOrder = 5;

  /* crown at three */
  var cr = small ? 2.3 : 2.9, crown = add(crownGeometry(cr, small ? 2.1 : 2.6), polished);
  crown.position.set(R + 0.9, 0, -0.7);
  var stem = add(new THREE.CylinderGeometry(cr * 0.62, cr * 0.62, 1.4, 24), brushed); stem.rotation.z = Math.PI / 2; stem.position.set(R + 0.3, 0, -0.7);

  /* lugs */
  var W = small ? 16 : 20, lugT = small ? 2.5 : 3.0, lg = lugGeometry(R, lugT); keep.push(lg);
  [[1, 0], [-1, 0], [1, Math.PI], [-1, Math.PI]].forEach(function (p) {
    var holder = new THREE.Group(); holder.rotation.z = p[1]; root.add(holder);
    var m = new THREE.Mesh(lg, polished); m.position.x = p[0] * (W / 2 + lugT / 2 + 0.15); holder.add(m);
  });

  /* strap or bracelet */
  var S = STRAPS[cfg.strap] || STRAPS.brown, a = R + 4.2, b = small ? 20 : 23, y0 = R + 0.45;
  var t0 = Math.asin(y0 / a), zc = -3.5 - b * Math.cos(t0), strapMat;
  if (S.mesh) {
    var mt = meshTexture(); keep.push(mt); mt.repeat.set(W / 2.4, W / 2.4);
    strapMat = M({ color: F.color, metalness: F.metal, roughness: 0.3, bumpMap: mt, bumpScale: 1.6 });
  } else {
    var lt = leatherTextures(S); keep.push(lt.map, lt.bump);
    strapMat = M({ map: lt.map, bumpMap: lt.bump, bumpScale: 1.1, roughness: 0.62, metalness: 0 });
  }
  [1, -1].forEach(function (side) {
    add(strapGeometry({ side: side, a: a, b: b, zc: zc, t0: t0, w0: W - 0.3, w1: W - (S.mesh ? 0.3 : 2.3), th0: S.mesh ? 1.1 : 2.6, th1: S.mesh ? 1.1 : 1.9, crown: S.mesh ? 0 : 0.22 }), strapMat);
  });
  /* buckle or clasp underneath */
  var bw = W - (S.mesh ? 0.3 : 2.3), bz = zc - b;
  if (S.mesh) {
    var plate = add(new THREE.BoxGeometry(bw + 0.6, 11, 1.5), polished); plate.position.set(0, 0, bz - 1.4);
  } else {
    var bs = new THREE.Shape(); roundShape(bs, bw + 0.9, 7.4, 1.2);
    var bh = new THREE.Path(); roundShape(bh, bw - 1.6, 4.4, 0.7); bs.holes.push(bh);
    var buckle = add(new THREE.ExtrudeGeometry(bs, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 2 }), polished);
    buckle.position.set(0, 3, bz - 3.5);
    var tongue = add(new THREE.BoxGeometry(1.3, 7.4, 0.9), polished); tongue.position.set(0, 3, bz - 3.7);
    var loop = add(new THREE.BoxGeometry(bw + 0.7, 3.2, 3.0), strapMat); loop.position.set(0, -9, bz - 0.95);
  }

  return {
    root: root, hands: hands, feature: cfg.feature, dialR: dialR,
    redraw: function () {
      var t = drawDial(cfg, texSize, fonts), old = dialMat.map;
      dialMat.map = t; dialMat.needsUpdate = true; keep.push(t); old.dispose();
    },
    dispose: function () { keep.forEach(function (x) { x.dispose(); }); }
  };
}
function roundShape(s, w, h, r) {
  var x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
}

/* ------------------------------------------------------------------ the viewer */
export function createWatch(el, opts) {
  opts = opts || {};
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var fonts = { serif: opts.serif || '"Fraunces", Georgia, serif', sans: opts.sans || '"Manrope", "Helvetica Neue", Arial, sans-serif' };
  var cfg = Object.assign({}, DEFAULTS, opts.config || {});
  var renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure || 1.05;
  renderer.setClearColor(0x000000, 0);
  var maxRatio = opts.pixelRatio || (coarse ? 2 : 2);

  var scene = new THREE.Scene();
  scene.environment = studio(renderer);
  var key = new THREE.DirectionalLight(0xfff3e2, 1.6); key.position.set(-30, 60, 90); scene.add(key);
  var camera = new THREE.PerspectiveCamera(26, 1, 5, 800);
  var rig = new THREE.Group(); scene.add(rig);
  var texSize = opts.texSize || (coarse ? 1024 : 2048);
  var watch = buildWatch(cfg, fonts, texSize); rig.add(watch.root);

  function poseOf(p) { var q = typeof p === 'string' ? POSES[p] : p; return Object.assign({}, POSES.rest, q || {}); }
  var target = poseOf(opts.pose || 'rest');
  if (target.aim && watch.feature === 'date' && opts.pose === 'feature') target.aim = [watch.dialR * 0.6, 0, 2];
  var now = { yaw: target.yaw + (opts.intro === false || calm ? 0 : -70), pitch: target.pitch, dist: target.dist * (opts.intro === false || calm ? 1 : 1.12), aim: target.aim.slice(), sway: 0 };
  var drag = { on: false, x: 0, y: 0, vx: 0, idle: 0 };
  var running = false, visible = true, raf = 0, last = 0, clock = 0, fit = 1, destroyed = false, painted = false;

  function resize() {
    var w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxRatio));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    /* keep the whole case in view on narrow canvases */
    fit = camera.aspect < 0.62 ? 0.62 / camera.aspect : 1;
    camera.updateProjectionMatrix();
  }

  function setHands(d) {
    var ms = d.getMilliseconds(), s = d.getSeconds() + (calm || opts.time ? 0 : ms / 1000), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    watch.hands.h.rotation.z = -h * TAU / 12;
    watch.hands.m.rotation.z = -m * TAU / 60;
    if (watch.hands.s) watch.hands.s.rotation.z = -s * TAU / 60;
  }
  function fixedTime() {
    var p = String(opts.time).split(':').map(Number), d = new Date(2000, 0, 1, p[0] || 10, p[1] || 9, p[2] || 36); return d;
  }

  function frame(t) {
    if (destroyed) return;
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; clock += dt;
    var ease = 1 - Math.exp(-dt * (painted ? 3.2 : 60));
    if (!drag.on) {
      if (Math.abs(drag.vx) > 0.01) { target.yaw += drag.vx * dt * 60; drag.vx *= Math.pow(0.92, dt * 60); }
      drag.idle += dt;
    }
    var swayGoal = (drag.on || drag.idle < 1.8 || calm || opts.sway === false) ? 0 : target.sway;
    now.sway += (swayGoal - now.sway) * (1 - Math.exp(-dt * 1.4));
    ['yaw', 'pitch', 'dist'].forEach(function (k) { now[k] += (target[k] - now[k]) * ease; });
    for (var i = 0; i < 3; i++) now.aim[i] += (target.aim[i] - now.aim[i]) * ease;
    rig.rotation.set(0, 0, 0);
    rig.rotation.y = (now.yaw + Math.sin(clock * 0.42) * 26 * now.sway) * DEG;
    rig.rotation.x = (now.pitch + Math.sin(clock * 0.31 + 1) * 5 * now.sway) * DEG;
    camera.position.set(now.aim[0], now.aim[1], now.dist * fit);
    camera.lookAt(now.aim[0], now.aim[1], now.aim[2]);
    setHands(opts.time ? fixedTime() : new Date());
    renderer.render(scene, camera);
    if (!painted) { painted = true; el.classList.add('is-live'); el.dispatchEvent(new CustomEvent('watch3d:painted', { bubbles: true })); }
    if (running && visible) raf = requestAnimationFrame(frame);
  }
  function kick() { cancelAnimationFrame(raf); if (running && visible && !destroyed) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* drag to turn: sideways on touch so the page still scrolls */
  function down(e) {
    if (opts.drag === false) return;
    drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.vx = 0;
    try { el.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ }
    el.classList.add('is-dragging');
  }
  function move(e) {
    if (!drag.on) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    target.yaw += dx * 0.45; now.yaw += dx * 0.45; drag.vx = dx * 0.45;
    if (e.pointerType !== 'touch') { target.pitch = Math.max(-70, Math.min(70, target.pitch + dy * 0.3)); now.pitch = target.pitch; }
  }
  function up() { if (!drag.on) return; drag.on = false; drag.idle = 0; el.classList.remove('is-dragging'); }
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return;
    e.preventDefault(); target.yaw += d * 20; drag.idle = 0;
  });
  el.style.touchAction = 'pan-y';

  var ro = 'ResizeObserver' in window ? new ResizeObserver(function () { resize(); if (!running) once(); }) : null;
  if (ro) ro.observe(el);
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }, { rootMargin: '120px' }) : null;
  if (io) io.observe(el);
  function vis() { if (!document.hidden) kick(); }
  document.addEventListener('visibilitychange', vis);
  el.addEventListener('webglcontextlost', function (e) { e.preventDefault(); el.classList.remove('is-live'); running = false; });

  /* the dial lettering is drawn with the page's own typefaces, so redraw once they arrive */
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load('500 40px ' + fonts.serif), document.fonts.load('italic 400 40px ' + fonts.serif), document.fonts.load('600 40px ' + fonts.sans)])
      .then(function () { if (!destroyed) { watch.redraw(); if (!running) once(); } }).catch(function () {});
  }

  function once() { if (destroyed) return; last = performance.now(); frame(last); }
  resize();

  var api = {
    el: el,
    start: function () { running = true; kick(); return api; },
    stop: function () { running = false; cancelAnimationFrame(raf); return api; },
    render: function () { resize(); once(); return api; },
    config: function () { return Object.assign({}, cfg); },
    state: function () { return { yaw: now.yaw, pitch: now.pitch, dist: now.dist, goal: Object.assign({}, target), running: running, visible: visible, painted: painted }; },
    set: function (next) {
      var merged = Object.assign({}, cfg, next || {}), same = Object.keys(merged).every(function (k) { return merged[k] === cfg[k]; });
      if (same) return api;
      cfg = merged; rig.remove(watch.root); watch.dispose();
      watch = buildWatch(cfg, fonts, texSize); rig.add(watch.root);
      if (!running) once();
      return api;
    },
    pose: function (p, instant) {
      var q = poseOf(p);
      if (p === 'feature') q.aim = watch.feature === 'date' ? [watch.dialR * 0.6, 0, 2] : watch.feature === 'smallsec' ? [0, -watch.dialR * 0.46, 2] : [0, 0, 2];
      /* take the short way round */
      var turns = Math.round((now.yaw - q.yaw) / 360); q.yaw += turns * 360;
      target = q; drag.vx = 0; drag.idle = 9;
      if (instant) { now.yaw = q.yaw; now.pitch = q.pitch; now.dist = q.dist; now.aim = q.aim.slice(); now.sway = 0; }
      if (!running) once();
      return api;
    },
    destroy: function () {
      destroyed = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      watch.dispose(); if (scene.environment) scene.environment.dispose(); renderer.dispose();
    }
  };
  return api;
}

if (typeof window !== 'undefined') window.Watch3D = { createWatch: createWatch, supported: supported, POSES: POSES };
