/* Churn & Orchard: the 3D scoop counter. three.js only.
   Scoops are procedural (noise-shaped, with the ruffled skirt a real scoop leaves),
   mix-ins are instanced geometry, sorbet is clear-coated and sparkles, and an ink
   outline keeps it in the same hand-drawn world as the rest of the site. */
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FLAVORS } from './flavors.js';

const byId = Object.fromEntries(FLAVORS.map(f => [f.id, f]));
const INK = new THREE.Color('#2A1621');
const V2 = THREE.Vector2;
const STEP = 1 / 120;
const GRAVITY = 26;
const AUTO_SPIN = 0.32;
const SCOOP_GAP = 1.38;
const CAM_K = 0.24;

export function supported() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
  catch (e) { return false; }
}

/* ---------- noise ---------- */
function rng(seed) {
  let h = 2166136261 >>> 0;
  const s = String(seed);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const GRAD = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
function makeNoise(R) {
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
  const perm = new Uint8Array(512); for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dot = (h, x, y, z) => { const g = GRAD[h % 12]; return g[0] * x + g[1] * y + g[2] * z; };
  return (x, y, z) => {
    const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
    const X = fx & 255, Y = fy & 255, Z = fz & 255;
    x -= fx; y -= fy; z -= fz;
    const u = fade(x), v = fade(y), w = fade(z);
    const A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z, B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
    return lerp(
      lerp(lerp(dot(perm[AA], x, y, z), dot(perm[BA], x - 1, y, z), u), lerp(dot(perm[AB], x, y - 1, z), dot(perm[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(dot(perm[AA + 1], x, y, z - 1), dot(perm[BA + 1], x - 1, y, z - 1), u), lerp(dot(perm[AB + 1], x, y - 1, z - 1), dot(perm[BB + 1], x - 1, y - 1, z - 1), u), v), w);
  };
}
const smooth = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- shared bits ---------- */
let BASE = null;
function baseSphere() {
  if (!BASE) {
    let g = new THREE.IcosahedronGeometry(1, 18);
    g.deleteAttribute('normal'); g.deleteAttribute('uv');
    BASE = mergeVertices(g);
  }
  return BASE;
}
function outlineMaterial(thickness) {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: INK }, thickness: { value: thickness } },
    vertexShader: 'uniform float thickness; void main(){ vec3 p = position + normal * thickness; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform vec3 color; void main(){ gl_FragColor = vec4(color, 1.0); }',
    side: THREE.BackSide
  });
}
let OUT_SCOOP = null, OUT_VESSEL = null;
function outlines() { if (!OUT_SCOOP) { OUT_SCOOP = outlineMaterial(0.03); OUT_VESSEL = outlineMaterial(0.032); } }

const BIT_GEO = {};
function bitGeo(type) {
  if (!BIT_GEO[type]) {
    BIT_GEO[type] = {
      chips: () => new THREE.TetrahedronGeometry(0.08, 0),
      pecans: () => new THREE.DodecahedronGeometry(0.075, 0),
      berries: () => new THREE.IcosahedronGeometry(0.062, 1),
      crumbs: () => new THREE.DodecahedronGeometry(0.052, 0),
      specks: () => new THREE.CylinderGeometry(0.014, 0.014, 0.006, 6),
      seeds: () => new THREE.SphereGeometry(0.02, 6, 4),
      flecks: () => new THREE.BoxGeometry(0.05, 0.006, 0.02),
      zest: () => new THREE.BoxGeometry(0.045, 0.006, 0.012)
    }[type]();
  }
  return BIT_GEO[type];
}
const BIT_COUNT = { chips: 40, pecans: 16, berries: 20, crumbs: 44, specks: 170, seeds: 90, flecks: 46, zest: 60 };
const BIT_SCALE = { pecans: [1.7, 0.75, 1.0], chips: [1.15, 0.6, 1.4], crumbs: [1.1, 0.85, 1.25], seeds: [1, 0.7, 1.4], berries: [1.2, 0.8, 1.2] };
const CHUNKY = { chips: 1, pecans: 1, berries: 1, crumbs: 1 };

/* ---------- a scoop ---------- */
function scoopGeometry(f, seed) {
  const R = rng(f.id + ':' + seed), noise = makeNoise(R);
  const sorbet = f.kind === 'sorbet';
  const g = baseSphere().clone();
  const pos = g.attributes.position, n = pos.count;
  const col = new Float32Array(n * 3);
  const cBase = new THREE.Color(f.base), cDark = new THREE.Color(f.dark), cLight = new THREE.Color(f.light), cBit = new THREE.Color(f.bit);
  const amp = sorbet ? 0.045 : 0.08, ruffle = sorbet ? 0.075 : 0.15, groove = sorbet ? 0.008 : 0.02, crag = sorbet ? 0.006 : 0.016;
  const gdir = new THREE.Vector3(R() - 0.5, 0.35, R() - 0.5).normalize();
  const sdir = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
  const o1 = R() * 40, o2 = R() * 40, rph = R() * 6.3;
  const d = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    const n1 = noise(d.x * 1.7 + o1, d.y * 1.7, d.z * 1.7);
    const n2 = noise(d.x * 4.6 + o2, d.y * 4.6, d.z * 4.6);
    const n3 = noise(d.x * 11 + o1, d.y * 11 + o2, d.z * 11);
    let r = 1 + amp * (0.7 * n1 + 0.3 * n2) + crag * n3;
    const upper = smooth(d.y, -0.1, 0.7);
    r += groove * Math.sin(d.dot(gdir) * 15 + n1 * 2.5) * upper;
    const ang = Math.atan2(d.z, d.x);
    const band = Math.exp(-Math.pow((d.y + 0.3) / 0.13, 2));
    r += ruffle * band * (0.55 + 0.45 * Math.sin(ang * 6 + rph + n1 * 5));
    r -= 0.05 * smooth(-d.y, 0.5, 0.9);
    let x = d.x * r, y = d.y * r * 0.94, z = d.z * r;
    if (y < -0.52) { const t = y + 0.52; y = -0.52 + t * 0.3; const k = 1 + t * 0.3; x *= k; z *= k; }
    pos.setXYZ(i, x, y, z);

    const m = 0.5 + 0.5 * noise(d.x * 3 + o2, d.y * 3 + o1, d.z * 3);
    c.copy(cBase).lerp(m > 0.5 ? cLight : cDark, Math.abs(m - 0.5) * (sorbet ? 0.7 : 1.1));
    c.lerp(cDark, (1 - upper) * 0.28 + band * 0.12);
    if (f.bits === 'swirl') {
      const s = Math.abs(Math.sin(d.dot(sdir) * 4.2 + n1 * 2.4));
      if (s < 0.2) c.lerp(cBit, Math.min(1, (1 - s / 0.2) * 1.6) * 0.92);
    }
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

function scoopBits(f, geo, seed) {
  const type = f.bits;
  if (!BIT_COUNT[type]) return null;
  const R = rng('bits:' + f.id + ':' + seed);
  const count = BIT_COUNT[type];
  const mat = new THREE.MeshStandardMaterial({ roughness: type === 'chips' || type === 'seeds' ? 0.45 : 0.8, envMapIntensity: 0.6 });
  const mesh = new THREE.InstancedMesh(bitGeo(type), mat, count);
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const p = new THREE.Vector3(), nn = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const q = new THREE.Quaternion(), tw = new THREE.Quaternion(), tilt = new THREE.Quaternion(), e = new THREE.Euler();
  const s = new THREE.Vector3(), m = new THREE.Matrix4(), c = new THREE.Color(), base = new THREE.Color(f.bit);
  let placed = 0, tries = 0;
  while (placed < count && tries < count * 40) {
    tries++;
    const i = Math.floor(R() * pos.count);
    p.fromBufferAttribute(pos, i);
    if (p.y < -0.25) continue;
    nn.fromBufferAttribute(nor, i);
    p.addScaledVector(nn, CHUNKY[type] ? -0.008 : 0.002);
    q.setFromUnitVectors(up, nn);
    tw.setFromAxisAngle(up, R() * Math.PI * 2); q.multiply(tw);
    if (CHUNKY[type]) { e.set(R() * 0.9 - 0.45, 0, R() * 0.9 - 0.45); tilt.setFromEuler(e); q.multiply(tilt); }
    const sc = BIT_SCALE[type] || [1, 1, 1], k = 0.75 + R() * 0.6;
    s.set(sc[0] * k, sc[1] * k, sc[2] * k);
    m.compose(p, q, s); mesh.setMatrixAt(placed, m);
    c.copy(base).offsetHSL(0, 0, (R() - 0.5) * 0.1); mesh.setColorAt(placed, c);
    placed++;
  }
  mesh.count = placed;
  return mesh;
}

function sparkles(geo, seed, pixelRatio) {
  const R = rng('spark:' + seed), pos = geo.attributes.position, nor = geo.attributes.normal, N = 40;
  const arr = new Float32Array(N * 3), ph = new Float32Array(N), p = new THREE.Vector3(), nn = new THREE.Vector3();
  let k = 0, tries = 0;
  while (k < N && tries < 2000) {
    tries++;
    const i = Math.floor(R() * pos.count); p.fromBufferAttribute(pos, i);
    if (p.y < -0.15) continue;
    nn.fromBufferAttribute(nor, i); p.addScaledVector(nn, 0.012);
    arr.set([p.x, p.y, p.z], k * 3); ph[k] = R() * 40; k++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  g.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, size: { value: 34 * pixelRatio } },
    vertexShader: 'attribute float phase; uniform float time; uniform float size; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vA = pow(max(0.0, sin(time * 1.9 + phase)), 8.0); gl_PointSize = size * vA / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float a = max(0.0, 1.0 - abs(c.x) * 10.0) * max(0.0, 1.0 - abs(c.y) * 2.1) + max(0.0, 1.0 - abs(c.y) * 10.0) * max(0.0, 1.0 - abs(c.x) * 2.1) + max(0.0, 1.0 - length(c) * 4.0) * 0.7; a *= vA; if (a < 0.02) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, min(1.0, a)); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  return new THREE.Points(g, mat);
}

function scoopMaterial(f) {
  if (f.kind === 'sorbet') return new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, metalness: 0, clearcoat: 0.85, clearcoatRoughness: 0.2, envMapIntensity: 1.1 });
  return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, envMapIntensity: 0.55 });
}

class Scoop {
  constructor(item, pixelRatio) {
    outlines();
    const f = byId[item.id] || item.flavor;
    this.uid = item.uid; this.id = item.id; this.f = f;
    const R = rng('place:' + item.uid);
    this.geo = scoopGeometry(f, item.uid);
    this.mat = scoopMaterial(f);
    this.group = new THREE.Group();
    this.inner = new THREE.Group();
    this.group.add(this.inner);
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.inner.add(this.mesh, new THREE.Mesh(this.geo, OUT_SCOOP));
    this.bits = scoopBits(f, this.geo, item.uid);
    if (this.bits) this.inner.add(this.bits);
    this.spark = f.kind === 'sorbet' ? sparkles(this.geo, item.uid, pixelRatio) : null;
    if (this.spark) this.inner.add(this.spark);
    this.offX = (R() - 0.5) * 0.14; this.offZ = (R() - 0.5) * 0.14;
    this.inner.rotation.set((R() - 0.5) * 0.14, R() * Math.PI * 2, (R() - 0.5) * 0.14);
    this.y = 0; this.vy = 0; this.target = 0; this.sq = 1; this.sqv = 0; this.appear = 1; this.leaving = -1;
  }
  apply(t) {
    const a = this.appear < 1 ? 1 - Math.pow(1 - this.appear, 3) : 1;
    let k = 1, lift = 0;
    if (this.leaving >= 0) { k = 1 - this.leaving * this.leaving; lift = this.leaving * 1.4; }
    const xz = (1 / Math.sqrt(this.sq)) * a * k, yy = this.sq * a * k;
    this.group.position.set(this.offX, this.y + lift, this.offZ);
    this.inner.scale.set(xz, yy, xz);
    this.inner.position.y = 0.52 * (this.sq - 1);
    if (this.spark) this.spark.material.uniforms.time.value = t;
  }
  dispose() {
    this.geo.dispose(); this.mat.dispose();
    if (this.bits) this.bits.material.dispose();
    if (this.spark) { this.spark.geometry.dispose(); this.spark.material.dispose(); }
  }
}

/* ---------- vessels ---------- */
function waffleCanvas(bump) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = bump ? '#000' : '#D99D52'; x.fillRect(0, 0, 256, 256);
  if (!bump) {
    const R = rng('waffle');
    for (let i = 0; i < 240; i++) {
      x.fillStyle = 'rgba(' + (150 + R() * 70 | 0) + ',' + (88 + R() * 44 | 0) + ',' + (28 + R() * 24 | 0) + ',' + (0.07 + R() * 0.1).toFixed(2) + ')';
      x.beginPath(); x.arc(R() * 256, R() * 256, 4 + R() * 14, 0, 7); x.fill();
    }
  }
  const passes = bump ? [['#fff', 10, 0]] : [['#9A5D21', 8, 0], ['#EEC384', 2.2, -2.5]];
  passes.forEach(([color, w, off]) => {
    x.strokeStyle = color; x.lineWidth = w;
    for (let i = -9; i <= 9; i++) {
      x.beginPath(); x.moveTo(i * 32 + off, -4); x.lineTo(i * 32 + 260 + off, 256 + 4); x.stroke();
      x.beginPath(); x.moveTo(i * 32 + off, 260); x.lineTo(i * 32 + 260 + off, -4); x.stroke();
    }
  });
  return c;
}
function stripeCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#FBF4E6'; x.fillRect(0, 0, 512, 128);
  x.fillStyle = '#C8284F';
  for (let i = 0; i < 16; i++) x.fillRect(i * 32, 0, 16, 128);
  x.fillStyle = '#2A1621'; x.fillRect(0, 118, 512, 4); x.fillRect(0, 6, 512, 4);
  return c;
}
function labelCanvas(f) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 704;
  const x = c.getContext('2d');
  x.fillStyle = '#FBF4E6'; x.fillRect(0, 0, 1024, 704);
  x.fillStyle = '#C8284F'; x.fillRect(0, 0, 1024, 92); x.fillRect(0, 612, 1024, 92);
  x.fillStyle = '#2A1621'; x.fillRect(0, 92, 1024, 8); x.fillRect(0, 604, 1024, 8);
  x.textAlign = 'center'; x.fillStyle = '#2A1621';
  x.font = '700 44px Figtree, sans-serif';
  if ('letterSpacing' in x) x.letterSpacing = '9px';
  x.fillText('CHURN & ORCHARD', 512, 218);
  if ('letterSpacing' in x) x.letterSpacing = '0px';
  const words = f.name.split(' '), lines = [];
  let line = '';
  x.font = '900 118px Fraunces, Georgia, serif';
  words.forEach(w => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > 800 && line) { lines.push(line); line = w; } else line = t; });
  lines.push(line);
  const y0 = lines.length > 1 ? 330 : 390;
  lines.forEach((l, i) => x.fillText(l, 512, y0 + i * 118));
  x.font = '600 36px Figtree, sans-serif'; x.fillStyle = '#6B4A5C';
  x.fillText(f.plain ? 'HAND-PACKED · ANY FLAVOR' : f.kind === 'sorbet' ? 'FRUIT SORBET · DAIRY-FREE · 1 PINT' : 'ICE CREAM · HAND-PACKED · 1 PINT', 512, 556);
  return c;
}
function tex(canvas, repeat, srgb) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  return t;
}
function withOutline(group, mesh) { group.add(mesh); const o = new THREE.Mesh(mesh.geometry, OUT_VESSEL); o.position.copy(mesh.position); o.rotation.copy(mesh.rotation); o.scale.copy(mesh.scale); group.add(o); return mesh; }

function makeCone() {
  outlines();
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new V2(0.02 + t * 0.98, -2.75 + t * 2.75)); }
  const map = tex(waffleCanvas(false), [3.5, 1.7], true), bump = tex(waffleCanvas(true), [3.5, 1.7]);
  const mat = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.6, roughness: 0.72, side: THREE.DoubleSide, envMapIntensity: 0.45 });
  withOutline(g, new THREE.Mesh(new THREE.LatheGeometry(pts, 56), mat));
  const rimMat = new THREE.MeshStandardMaterial({ color: '#C98A40', roughness: 0.6, envMapIntensity: 0.45 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.085, 12, 72), rimMat);
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.04;
  withOutline(g, rim);
  g.userData = { bottom: -2.75, base: 0.42, top: 0.3, footR: 0.35, dispose: [map, bump, mat, rimMat] };
  return g;
}
function makeCup() {
  outlines();
  const g = new THREE.Group();
  const map = tex(stripeCanvas(), [1, 1], true);
  const outer = new THREE.MeshStandardMaterial({ map, roughness: 0.6, envMapIntensity: 0.4 });
  const inner = new THREE.MeshStandardMaterial({ color: '#F3E6CF', roughness: 0.7, side: THREE.BackSide, envMapIntensity: 0.3 });
  const geo = new THREE.CylinderGeometry(1.12, 0.82, 1.7, 64, 1, true);
  const body = new THREE.Mesh(geo, outer); body.position.y = -0.65;
  withOutline(g, body);
  const lining = new THREE.Mesh(geo, inner); lining.position.y = -0.65; g.add(lining);
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.82, 48), inner); base.rotation.x = Math.PI / 2; base.position.y = -1.5; g.add(base);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.045, 10, 72), new THREE.MeshStandardMaterial({ color: '#FBF4E6', roughness: 0.5 }));
  lip.rotation.x = Math.PI / 2; lip.position.y = 0.2; withOutline(g, lip);
  g.userData = { bottom: -1.5, base: 0.3, top: 0.4, footR: 1.0, dispose: [map, outer, inner, lip.material] };
  return g;
}
function makePint(flavorId) {
  outlines();
  const f = flavorId === 'plain' ? Object.assign({}, FLAVORS[0], { name: 'One pint', plain: true }) : (byId[flavorId] || FLAVORS[0]);
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(1.1, 0.95, 2.2, 72, 1, true);
  const map = tex(labelCanvas(f), [2, 1], true); map.offset.x = 0.5;
  const outer = new THREE.MeshStandardMaterial({ map, roughness: 0.55, envMapIntensity: 0.4 });
  const body = new THREE.Mesh(geo, outer); body.position.y = -0.15;
  withOutline(g, body);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 10, 72), new THREE.MeshStandardMaterial({ color: '#FBF4E6', roughness: 0.5 }));
  lip.rotation.x = Math.PI / 2; lip.position.y = 0.96; withOutline(g, lip);
  const topGeo = scoopGeometry(f, 'pint');
  const topMat = scoopMaterial(f);
  const top = new THREE.Mesh(topGeo, topMat);
  top.scale.set(1.06, 0.46, 1.06); top.position.y = 1.08;
  withOutline(g, top);
  const bits = scoopBits(f, topGeo, 'pint');
  if (bits) { bits.scale.copy(top.scale); bits.position.copy(top.position); g.add(bits); }
  g.userData = { bottom: -1.25, base: 1.4, top: 1.62, footR: 1.1, dispose: [map, outer, lip.material, topGeo, topMat] };
  return g;
}

function makeNone() { const g = new THREE.Group(); g.userData = { bottom: -0.56, base: 0, top: 1, footR: 0.9, dispose: [] }; return g; }

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(42,22,33,0.34)'); gr.addColorStop(0.55, 'rgba(42,22,33,0.14)'); gr.addColorStop(1, 'rgba(42,22,33,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- the counter ---------- */
export function createCounter(canvas, opts = {}) {
  const staticMode = !!opts.static, manual = !!opts.manual;
  const reduce = staticMode || (!manual && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!staticMode && !manual && opts.hintRoom == null) opts.hintRoom = true;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, opts.pixelRatio || 2);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserve });
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.6;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight('#FFF6E8', '#C9A27E', 1.15));
  const key = new THREE.DirectionalLight('#FFF0DC', 2.1); key.position.set(3, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#FFD3E0', 1.3); rim.position.set(-5, 3, -4); scene.add(rim);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const world = new THREE.Group(); scene.add(world);
  const spinner = new THREE.Group(); world.add(spinner);
  const shadowTex = shadowTexture();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  let vessel = null, vesselName = '', oldVessel = null, vesselT = 1;
  const scoops = [], leaving = [];
  let rotY = opts.angle != null ? opts.angle : 0.5, rotVel = reduce ? 0 : AUTO_SPIN, wob = 0, wobV = 0;
  const cam = { y: 0, d: 12, ty: 0, td: 12 };
  let dragging = false, lastX = 0, lastT = 0, running = false, visible = true, last = 0, acc = 0, onFirst = opts.onFirstFrame || null, disposed = false;

  function disposeVessel(v) {
    if (!v) return;
    (v.userData.dispose || []).forEach(o => o.dispose && o.dispose());
    v.traverse(o => { if (o.geometry && o.geometry !== baseSphere()) o.geometry.dispose(); });
  }
  function setVessel(name, pintFlavor) {
    const key2 = name + (pintFlavor || '');
    if (key2 === vesselName) return false;
    if (oldVessel) { spinner.remove(oldVessel); disposeVessel(oldVessel); }
    oldVessel = vessel;
    vessel = name === 'cup' ? makeCup() : name === 'pint' ? makePint(pintFlavor) : name === 'none' ? makeNone() : makeCone();
    vesselName = key2;
    spinner.add(vessel);
    vesselT = oldVessel && !reduce ? 0 : 1;
    if (vesselT === 1 && oldVessel) { spinner.remove(oldVessel); disposeVessel(oldVessel); oldVessel = null; }
    return true;
  }
  const targetFor = i => vessel.userData.base + i * SCOOP_GAP;

  // Fit top and foot into the frame. The camera sits above and looks down by atan(CAM_K), so a
  // point's screen height depends on its depth as well as its height; solve it instead of guessing.
  function ndcY(y, z, cy, d) {
    const th = Math.atan(CAM_K), sn = Math.sin(th), cs = Math.cos(th);
    const vert = (y - cy) * cs - z * sn, depth = d / cs - (y - cy) * sn - z * cs;
    return vert / (depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  }
  function frameCam(instant) {
    const u = vessel.userData, pint = vesselName.startsWith('pint');
    const shown = Math.max(scoops.length, opts.frameScoops != null ? opts.frameScoops : 2);
    const top = pint || !shown ? u.top : targetFor(shown - 1) + 1.05;
    const footY = u.bottom - (opts.noShadow ? 0.02 : 0.34), footZ = u.footR;
    const m = 1 / (opts.margin || 1.12), mTop = m, mBot = m * (opts.hintRoom ? 0.86 : 1);
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dW = (1.5 * 1.2) / (tanH * camera.aspect) + 0.6;
    const centre = d => { let lo = u.bottom - 2, hi = top + 2; for (let i = 0; i < 24; i++) { const c = (lo + hi) / 2; if (ndcY(top, 0, c, d) / mTop + ndcY(footY, footZ, c, d) / mBot > 0) lo = c; else hi = c; } return (lo + hi) / 2; };
    let lo = 2.5, hi = 60;
    for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; if (ndcY(top, 0, centre(d), d) / mTop > 1) lo = d; else hi = d; }
    cam.td = Math.max(hi, dW); cam.ty = centre(cam.td);
    if (instant) { cam.y = cam.ty; cam.d = cam.td; }
  }

  function set(list, vName, o = {}) {
    const instant = !!o.instant || staticMode;
    if (o.shadow != null) opts.noShadow = !o.shadow;
    if (o.frame != null) opts.frameScoops = o.frame;
    if (o.margin != null) opts.margin = o.margin;
    const vesselChanged = setVessel(vName || 'cone', o.pint);
    const keep = new Map(scoops.map(s => [s.uid, s]));
    const next = [];
    (list || []).forEach((it, i) => {
      let s = keep.get(it.uid);
      if (s && s.id === it.id) keep.delete(it.uid);
      else {
        s = new Scoop(it, pixelRatio);
        spinner.add(s.group);
        if (instant) s.y = targetFor(i);
        else if (reduce) { s.y = targetFor(i); s.appear = 0; }
        else if (o.stagger) { s.y = targetFor(i) + 5.5 + i * 3.4; s.vy = 0; }      // page load: one, two, three
        else { s.y = targetFor(i) + 3.0; s.vy = -8; s.appear = 0; }              // a tap: in view at once, lands in ~0.2s
      }
      s.target = targetFor(i);
      if (vesselChanged && !instant) { s.y = Math.max(s.y, s.target + 0.8); }
      if (instant) s.y = s.target;
      next.push(s);
    });
    keep.forEach(s => { if (instant) { spinner.remove(s.group); s.dispose(); } else { s.leaving = 0; leaving.push(s); } });
    scoops.length = 0; scoops.push(...next);
    frameCam(instant);
    if (staticMode) render(); else wake();
  }

  function step(dt) {
    for (let i = 0; i < scoops.length; i++) {
      const s = scoops[i];
      if (s.y > s.target + 0.0005 || s.vy < 0) {
        s.vy -= GRAVITY * dt; s.y += s.vy * dt;
        if (s.y <= s.target) {
          const v = -s.vy; s.y = s.target; s.vy = 0;
          if (v > 1) {
            s.sqv -= v * 0.26;
            for (let j = 0; j < i; j++) scoops[j].sqv -= v * 0.05 * Math.max(0, 1 - (i - j) * 0.3);
            wobV += v * 0.017 * (s.offX >= 0 ? 1 : -1);
            if (opts.onLand) opts.onLand(s.id, v);
          }
        }
      } else if (s.y < s.target) s.y = Math.min(s.target, s.y + dt * 6);
      const a = -240 * (s.sq - 1) - 13 * s.sqv;
      s.sqv += a * dt; s.sq = Math.min(1.3, Math.max(0.62, s.sq + s.sqv * dt));
      if (s.appear < 1) s.appear = Math.min(1, s.appear + dt * 5);
    }
    for (let k = leaving.length - 1; k >= 0; k--) {
      const s = leaving[k]; s.leaving += dt * 3.2;
      if (s.leaving >= 1) { spinner.remove(s.group); s.dispose(); leaving.splice(k, 1); }
    }
    const wa = -70 * wob - 5 * wobV; wobV += wa * dt; wob += wobV * dt;
    if (!dragging) rotVel += ((reduce ? 0 : AUTO_SPIN) - rotVel) * Math.min(1, dt * 1.4);
    rotY += rotVel * dt;
    if (vesselT < 1) { vesselT = Math.min(1, vesselT + dt * 4); if (vesselT === 1 && oldVessel) { spinner.remove(oldVessel); disposeVessel(oldVessel); oldVessel = null; } }
    const k2 = Math.min(1, dt * 4); cam.y += (cam.ty - cam.y) * k2; cam.d += (cam.td - cam.d) * k2;
  }

  function apply(t) {
    spinner.rotation.y = rotY;
    world.rotation.z = wob;
    const bob = reduce ? 0 : Math.sin(t * 1.3) * 0.05;
    world.position.y = bob;
    scoops.forEach(s => s.apply(t)); leaving.forEach(s => s.apply(t));
    const e = vesselT < 1 ? 1 + 2.2 * Math.pow(vesselT - 1, 3) + 1.2 * Math.pow(vesselT - 1, 2) : 1;
    vessel.scale.setScalar(Math.max(0.001, e));
    if (oldVessel) oldVessel.scale.setScalar(Math.max(0.001, 1 - vesselT));
    const b = vessel.userData.bottom;
    shadow.position.set(0, b - 0.32, 0);
    const sw = (vesselName.startsWith('cone') ? 1.6 : vesselName.startsWith('none') ? 2.6 : 3.0) * (1 - bob * 1.5);
    shadow.visible = !opts.noShadow;
    shadow.scale.set(sw, sw * 0.55, 1);
    camera.position.set(0, cam.y + cam.d * CAM_K, cam.d);
    camera.lookAt(0, cam.y, 0);
  }

  function settled() {
    if (dragging || leaving.length || vesselT < 1) return false;
    if (Math.abs(cam.y - cam.ty) > 0.002 || Math.abs(cam.d - cam.td) > 0.002) return false;
    if (Math.abs(wob) > 0.0005 || Math.abs(rotVel) > 0.001) return false;
    return scoops.every(s => Math.abs(s.y - s.target) < 0.0005 && s.vy === 0 && Math.abs(s.sq - 1) < 0.002 && Math.abs(s.sqv) < 0.01 && s.appear >= 1);
  }

  function render(t) { apply(t != null ? t : performance.now() / 1000); renderer.render(scene, camera); }

  function frame(now) {
    if (!running || disposed) return;
    const dt = Math.min(now - last, 120); last = now; acc += dt;
    let n = 0;
    while (acc >= STEP * 1000 && n < 12) { step(STEP); acc -= STEP * 1000; n++; }
    if (n === 12) acc = 0;
    render(now / 1000);
    if (onFirst) { const f = onFirst; onFirst = null; f(); }
    if (reduce && settled()) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function wake() {
    if (staticMode || manual || running || !visible || document.hidden || disposed) return;
    running = true; last = performance.now(); acc = 0;
    requestAnimationFrame(frame);
  }

  function resize() {
    if (disposed || !canvas.parentElement) return;
    const box = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width)), h = Math.max(1, Math.round(box.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (vessel) { frameCam(true); if (staticMode || !running) render(); }
  }

  if (!staticMode) {
    canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastT = performance.now(); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} wake(); });
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const now = performance.now(), dx = e.clientX - lastX;
      rotY += dx * 0.011;
      rotVel = Math.max(-12, Math.min(12, (dx * 0.011) / Math.max(0.008, (now - lastT) / 1000)));
      lastX = e.clientX; lastT = now;
    });
    const end = () => { dragging = false; wake(); };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('lostpointercapture', end);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); else running = false; }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else wake(); });
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas.parentElement);
  resize();

  let manualT = 0;
  return {
    set,
    render,
    resize,
    advance(sec) { let left = sec; while (left > 1e-9) { step(STEP); left -= STEP; } manualT += sec; render(manualT); },
    setAngle(a) { rotY = a; if (staticMode) render(); },
    spin(v) { rotVel = v; wake(); },
    dispose() { disposed = true; running = false; scoops.concat(leaving).forEach(s => s.dispose()); disposeVessel(vessel); disposeVessel(oldVessel); envTex.dispose(); shadowTex.dispose(); renderer.dispose(); }
  };
}
