/* Clean Slate Junk Co. (fictional demo) — procedural low-poly junk scenes.
   One module, two variants: 'rolloff' (hero dumpster) and 'truck' (load-size bed). */
let THREE = null;
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export async function loadThree () {
  if (THREE) return THREE;
  THREE = await import(THREE_URL);
  return THREE;
}

const C = {
  teal: 0x0f6e68, tealDeep: 0x0a4f4b, tealRim: 0x3f9c95, mint: 0xcfe9e1, mintDark: 0xb9ddd3,
  white: 0xf3f3ee, cream: 0xf4f0e2, grey: 0x9aa0a6, dark: 0x2a2e33, navy: 0x2f4858, wood: 0x8b5a2b,
  tan: 0xc9995b, tanDark: 0xa87b45, mango: 0xffa62b, coral: 0xff6b57, blue: 0x6f9bd1, mustard: 0xe0a82e,
  rose: 0xd98a8a, olive: 0x7d8f5a, maroon: 0x7a2e3b, sky: 0xbfe3f2
};
const COUCH_COLORS = [C.mustard, C.blue, C.rose, C.olive, C.teal];
const BOOK_COLORS = [C.coral, C.mango, C.blue, C.teal, C.maroon, C.olive];

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function mat (color, extra) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.82, metalness: 0.02 }, extra || {}));
}
function box (w, h, d, color, x = 0, y = 0, z = 0, extra) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, extra));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function cyl (r, h, color, x = 0, y = 0, z = 0, seg = 20, extra) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat(color, extra));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}

/* ---------- item builders: each returns {group, w, h, d}; base sits on y=0, then recentred ---------- */
const BUILDERS = {
  couch () {
    const g = new THREE.Group(); const col = pick(COUCH_COLORS);
    g.add(box(1.6, 0.42, 0.72, col, 0, 0.12 + 0.21, 0));
    g.add(box(1.6, 0.55, 0.2, col, 0, 0.12 + 0.42 + 0.2, -0.26));
    g.add(box(0.2, 0.62, 0.72, col, -0.7, 0.12 + 0.31, 0));
    g.add(box(0.2, 0.62, 0.72, col, 0.7, 0.12 + 0.31, 0));
    [[-0.7, 0.3], [0.7, 0.3], [-0.7, -0.3], [0.7, -0.3]].forEach(([x, z]) => g.add(box(0.08, 0.12, 0.08, C.wood, x, 0.06, z)));
    return { group: g, w: 1.6, h: 1.15, d: 0.74 };
  },
  fridge () {
    const g = new THREE.Group();
    g.add(box(0.76, 1.6, 0.7, C.white, 0, 0.8, 0));
    g.add(box(0.78, 0.02, 0.72, C.grey, 0, 1.05, 0));
    g.add(box(0.05, 0.42, 0.05, C.grey, 0.26, 1.3, 0.37));
    g.add(box(0.05, 0.6, 0.05, C.grey, 0.26, 0.6, 0.37));
    return { group: g, w: 0.76, h: 1.6, d: 0.7 };
  },
  mattress () {
    const g = new THREE.Group();
    g.add(box(1.9, 0.26, 1.3, C.cream, 0, 0.13, 0));
    g.add(box(1.92, 0.03, 1.32, C.blue, 0, 0.27, 0));
    g.add(box(1.92, 0.03, 1.32, C.blue, 0, 0.01, 0));
    return { group: g, w: 1.9, h: 0.3, d: 1.3 };
  },
  tire () {
    const g = new THREE.Group();
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 12, 28), mat(C.dark, { roughness: 0.95 }));
    t.rotation.x = Math.PI / 2; t.position.y = 0.14; t.castShadow = true; t.receiveShadow = true; g.add(t);
    g.add(cyl(0.24, 0.1, C.grey, 0, 0.14, 0, 16));
    return { group: g, w: 1.0, h: 0.28, d: 1.0 };
  },
  cardboard () {
    const s = rnd(0.6, 1.0); const g = new THREE.Group();
    g.add(box(0.8 * s, 0.7 * s, 0.7 * s, C.tan, 0, 0.35 * s, 0));
    g.add(box(0.12 * s, 0.012, 0.72 * s, C.tanDark, 0, 0.705 * s, 0));
    return { group: g, w: 0.8 * s, h: 0.7 * s, d: 0.7 * s };
  },
  tv () {
    const g = new THREE.Group();
    g.add(box(0.95, 0.72, 0.7, C.dark, 0, 0.36, 0));
    g.add(box(0.72, 0.52, 0.04, C.navy, 0, 0.38, 0.36, { roughness: 0.4 }));
    g.add(box(0.95, 0.06, 0.7, C.grey, 0, 0.03, 0));
    return { group: g, w: 0.95, h: 0.72, d: 0.74 };
  },
  lamp () {
    const g = new THREE.Group();
    g.add(cyl(0.24, 0.06, C.dark, 0, 0.03, 0));
    g.add(cyl(0.03, 1.25, C.grey, 0, 0.65, 0, 10));
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.4, 24, 1, true), mat(C.coral, { side: THREE.DoubleSide }));
    shade.position.y = 1.4; shade.castShadow = true; g.add(shade);
    return { group: g, w: 0.68, h: 1.6, d: 0.68 };
  },
  washer () {
    const g = new THREE.Group();
    g.add(box(0.8, 0.95, 0.78, C.white, 0, 0.475, 0));
    const door = cyl(0.27, 0.05, C.navy, 0, 0.5, 0.4, 24, { roughness: 0.35 }); door.rotation.x = Math.PI / 2; g.add(door);
    g.add(box(0.8, 0.12, 0.78, C.teal, 0, 1.0, 0));
    return { group: g, w: 0.8, h: 1.06, d: 0.78 };
  },
  paintcan () {
    const g = new THREE.Group(); const lid = pick([C.mango, C.blue, C.coral, C.teal]);
    g.add(cyl(0.21, 0.32, C.grey, 0, 0.16, 0));
    g.add(cyl(0.22, 0.03, lid, 0, 0.335, 0));
    return { group: g, w: 0.44, h: 0.35, d: 0.44 };
  },
  chair () {
    const g = new THREE.Group();
    g.add(box(0.5, 0.06, 0.5, C.wood, 0, 0.5, 0));
    g.add(box(0.5, 0.5, 0.06, C.wood, 0, 0.78, -0.22));
    [[-0.22, 0.22], [0.22, 0.22], [-0.22, -0.22], [0.22, -0.22]].forEach(([x, z]) => g.add(box(0.05, 0.5, 0.05, C.wood, x, 0.25, z)));
    return { group: g, w: 0.5, h: 1.03, d: 0.5 };
  },
  shelf () {
    const g = new THREE.Group();
    g.add(box(0.9, 1.4, 0.04, C.wood, 0, 0.7, -0.15));
    g.add(box(0.04, 1.4, 0.34, C.wood, -0.43, 0.7, 0));
    g.add(box(0.04, 1.4, 0.34, C.wood, 0.43, 0.7, 0));
    [0.02, 0.48, 0.94, 1.38].forEach(y => g.add(box(0.9, 0.04, 0.34, C.wood, 0, y, 0)));
    for (let i = 0; i < 5; i++) g.add(box(0.1, 0.36, 0.26, pick(BOOK_COLORS), -0.32 + i * 0.14, 0.04 + 0.18, 0));
    for (let i = 0; i < 4; i++) g.add(box(0.11, 0.4, 0.26, pick(BOOK_COLORS), -0.3 + i * 0.16, 0.5 + 0.2, 0));
    return { group: g, w: 0.9, h: 1.4, d: 0.34 };
  },
  rug () {
    const g = new THREE.Group();
    const r = cyl(0.17, 1.6, C.maroon, 0, 0.17, 0, 18); r.rotation.z = Math.PI / 2; g.add(r);
    return { group: g, w: 1.6, h: 0.34, d: 0.34 };
  }
};
export const ITEM_TYPES = Object.keys(BUILDERS);

function buildItem (type) {
  const b = BUILDERS[type] ? BUILDERS[type]() : BUILDERS.cardboard();
  b.group.children.forEach(ch => { ch.position.y -= b.h / 2; });   // recentre so rotation pivots at the middle
  b.type = type; return b;
}

function disposeGroup (g) {
  g.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
  });
}

/* ---------- side label as a canvas texture ---------- */
function labelTexture (text, bg = '#0f6e68', fg = '#ffffff') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = fg; x.font = '800 150px "Bricolage Grotesque", "Arial Black", Arial, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 512, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ---------- containers ---------- */
function buildRolloff (label) {
  const g = new THREE.Group(); const W = 3.7, D = 1.9, H = 1.45, T = 0.08;
  g.add(box(W, T, D, C.tealDeep, 0, T / 2, 0));
  g.add(box(W, H, T, C.teal, 0, H / 2, -D / 2 + T / 2));
  g.add(box(W, H, T, C.teal, 0, H / 2, D / 2 - T / 2));
  g.add(box(T, H, D, C.teal, -W / 2 + T / 2, H / 2, 0));
  g.add(box(T, H, D, C.teal, W / 2 - T / 2, H / 2, 0));
  // rim
  g.add(box(W + 0.06, 0.07, T + 0.06, C.tealRim, 0, H, -D / 2 + T / 2));
  g.add(box(W + 0.06, 0.07, T + 0.06, C.tealRim, 0, H, D / 2 - T / 2));
  g.add(box(T + 0.06, 0.07, D + 0.06, C.tealRim, -W / 2 + T / 2, H, 0));
  g.add(box(T + 0.06, 0.07, D + 0.06, C.tealRim, W / 2 - T / 2, H, 0));
  // skids
  g.add(box(W * 0.9, 0.1, 0.12, C.dark, 0, -0.05, -D * 0.3));
  g.add(box(W * 0.9, 0.1, 0.12, C.dark, 0, -0.05, D * 0.3));
  // ribs on the front wall
  for (let i = -1; i <= 1; i++) g.add(box(0.1, H * 0.86, 0.05, C.tealRim, i * 1.15, H / 2, D / 2 + 0.02));
  if (label) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.64), new THREE.MeshStandardMaterial({ map: labelTexture(label), roughness: 0.8 }));
    p.position.set(0, H * 0.56, D / 2 + 0.055); g.add(p);
  }
  return { group: g, inner: { x: -W / 2 + T, z: -D / 2 + T, w: W - 2 * T, d: D - 2 * T }, floorY: T, wallTop: H, lift: 0.1 };
}

function buildTruck (label) {
  const g = new THREE.Group(); const W = 3.0, D = 1.6, H = 0.95, T = 0.07, FLOOR = 0.62;
  const bed = new THREE.Group();
  bed.add(box(W, T, D, C.tealDeep, 0, FLOOR, 0));
  bed.add(box(W, H, T, C.teal, 0, FLOOR + H / 2, -D / 2 + T / 2));
  bed.add(box(W, H, T, C.teal, 0, FLOOR + H / 2, D / 2 - T / 2));
  bed.add(box(T, H, D, C.teal, -W / 2 + T / 2, FLOOR + H / 2, 0));       // tailgate (back)
  bed.add(box(T, H + 0.25, D, C.teal, W / 2 - T / 2, FLOOR + (H + 0.25) / 2, 0)); // headboard
  bed.add(box(W + 0.04, 0.06, T + 0.04, C.tealRim, 0, FLOOR + H, -D / 2 + T / 2));
  bed.add(box(W + 0.04, 0.06, T + 0.04, C.tealRim, 0, FLOOR + H, D / 2 - T / 2));
  g.add(bed);
  // chassis + cab
  g.add(box(W + 1.9, 0.22, D - 0.25, C.dark, 0.9, FLOOR - 0.16, 0));
  const cab = new THREE.Group();
  cab.add(box(1.25, 1.05, D, C.teal, W / 2 + 0.7, FLOOR + 0.5, 0));
  cab.add(box(0.7, 0.55, D - 0.1, C.sky, W / 2 + 0.72, FLOOR + 0.78, 0, { roughness: 0.3 })); // windows
  cab.add(box(1.3, 0.08, D + 0.04, C.tealRim, W / 2 + 0.7, FLOOR + 1.04, 0));
  cab.add(box(0.75, 0.62, D + 0.1, C.teal, W / 2 + 1.7, FLOOR + 0.3, 0));  // hood
  cab.add(box(0.1, 0.2, D - 0.2, C.dark, W / 2 + 2.1, FLOOR + 0.25, 0));   // grille
  cab.add(box(0.08, 0.14, 0.22, C.mango, W / 2 + 2.08, FLOOR + 0.42, -0.5)); // headlights
  cab.add(box(0.08, 0.14, 0.22, C.mango, W / 2 + 2.08, FLOOR + 0.42, 0.5));
  g.add(cab);
  // wheels
  [[-W / 2 + 0.5, -D / 2 - 0.02], [-W / 2 + 0.5, D / 2 + 0.02], [W / 2 + 1.5, -D / 2 - 0.02], [W / 2 + 1.5, D / 2 + 0.02]].forEach(([x, z]) => {
    const w = cyl(0.36, 0.26, C.dark, x, 0.36, z, 22); w.rotation.x = Math.PI / 2; g.add(w);
    const hub = cyl(0.17, 0.28, C.grey, x, 0.36, z, 16); hub.rotation.x = Math.PI / 2; g.add(hub);
  });
  if (label) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.5), new THREE.MeshStandardMaterial({ map: labelTexture(label), roughness: 0.8 }));
    p.position.set(0, FLOOR + H * 0.52, D / 2 + 0.045); g.add(p);
  }
  return { group: g, inner: { x: -W / 2 + T, z: -D / 2 + T, w: W - 2 * T, d: D - 2 * T }, floorY: FLOOR + T, wallTop: FLOOR + H, lift: 0 };
}

/* ---------- the scene ---------- */
export async function createJunkScene (canvas, opts = {}) {
  await loadThree();
  const o = Object.assign({
    variant: 'rolloff', label: 'CLEAN SLATE', count: 16, autoDrop: true, parallax: true,
    reducedMotion: false, mobile: false, maxItems: 28, interval: 170, startDelay: 350, onLanded: null, itemScale: 1
  }, opts);
  if (o.itemScale === 1 && o.variant === 'truck') o.itemScale = 0.85;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.mobile ? 1.25 : 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  scene.add(new THREE.HemisphereLight(0xdff3ee, 0x6a9a92, 0.95));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.7);
  sun.position.set(5, 9, 4.5); sun.castShadow = true;
  sun.shadow.mapSize.set(o.mobile ? 512 : 1024, o.mobile ? 512 : 1024);
  sun.shadow.camera.left = -6; sun.shadow.camera.right = 6; sun.shadow.camera.top = 7; sun.shadow.camera.bottom = -4;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 30; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbfe3f2, 0.45); fill.position.set(-6, 3, -2); scene.add(fill);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(o.variant === 'truck' ? 4.6 : 3.4, 48), mat(C.mintDark, { roughness: 1 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.002; disc.receiveShadow = true; scene.add(disc);

  const bin = o.variant === 'truck' ? buildTruck(o.label) : buildRolloff(o.label);
  bin.group.position.y = bin.lift; scene.add(bin.group);
  const focus = new THREE.Vector3(o.variant === 'truck' ? 0.75 : 0, bin.wallTop * 0.55, 0);

  // pile model: 3x2 cells over the inner footprint
  const CX = o.variant === 'truck' ? 3 : 4, CZ = 2; const cells = new Array(CX * CZ).fill(bin.floorY + bin.lift);
  const cellCenter = i => {
    const cx = i % CX, cz = Math.floor(i / CX);
    return { x: bin.inner.x + (cx + 0.5) * bin.inner.w / CX, z: bin.inner.z + (cz + 0.5) * bin.inner.d / CZ };
  };
  const lowestCell = () => { let best = 0; for (let i = 1; i < cells.length; i++) if (cells[i] < cells[best] - 1e-6) best = i; return best; };

  const items = []; const dust = [];
  const G = 14.5;

  function spawn (type, instant) {
    type = type || pick(ITEM_TYPES);
    const it = buildItem(type); const cell = lowestCell(); const c = cellCenter(cell);
    const sc = o.itemScale; it.group.scale.setScalar(sc); it.w *= sc; it.h *= sc; it.d *= sc;
    const long = it.w > 1.25 * sc;   // couches, mattresses, rugs lie along the bin
    const yaw = long ? (Math.random() < 0.5 ? 0 : Math.PI) + rnd(-0.18, 0.18) : rnd(0, Math.PI * 2);
    // half-extents of the item's footprint once it is turned to its final yaw
    const hx = Math.abs(Math.cos(yaw)) * it.w / 2 + Math.abs(Math.sin(yaw)) * it.d / 2;
    const hz = Math.abs(Math.sin(yaw)) * it.w / 2 + Math.abs(Math.cos(yaw)) * it.d / 2;
    const GAP = 0.04;
    const clamp = (v, lo, hi) => lo < hi ? Math.min(hi, Math.max(lo, v)) : (lo + hi) / 2;
    const jitterX = (bin.inner.w / CX - Math.min(it.w, bin.inner.w / CX)) * 0.3, jitterZ = (bin.inner.d / CZ - Math.min(it.d, bin.inner.d / CZ)) * 0.3;
    const loX = bin.inner.x + hx + GAP, hiX = bin.inner.x + bin.inner.w - hx - GAP;
    const loZ = bin.inner.z + hz + GAP, hiZ = bin.inner.z + bin.inner.d - hz - GAP;
    const tx = clamp(c.x + rnd(-jitterX, jitterX), loX, hiX);
    const tz = clamp(c.z + rnd(-jitterZ, jitterZ), loZ, hiZ);
    const targetY = cells[cell] + it.h / 2;
    cells[cell] += it.h * (o.variant === 'truck' ? 0.42 : 0.46);
    // neighbours rise a little so the pile reads as a heap, not towers
    const cx = cell % CX, cz = Math.floor(cell / CX);
    for (let i = 0; i < cells.length; i++) { const ix = i % CX, iz = Math.floor(i / CX); if (i !== cell && Math.abs(ix - cx) + Math.abs(iz - cz) === 1) cells[i] = Math.max(cells[i], cells[cell] - it.h * 0.7); }
    // the gate: centre height at which the item's underside is just above the rim. Above it the item may tumble;
    // by the time it reaches it the item is upright, at its final yaw and over its landing spot.
    const rimY = bin.wallTop + bin.lift + it.h / 2 + 0.3;
    const state = {
      obj: it.group, h: it.h, w: it.w, d: it.d, sc, type, cell, tx, tz, targetY, yaw, rimY,
      vy: 0, landed: false, bounces: 0, squash: 0, t: 0,
      tumble: { x: rnd(-2.4, 2.4) * (long ? 0.5 : 1), z: rnd(-2.4, 2.4) * (long ? 0.5 : 1) }, spin: rnd(-1.6, 1.6),
      startX: clamp(tx + rnd(-0.3, 0.3), loX, hiX), startZ: clamp(tz + rnd(-0.2, 0.2), loZ, hiZ)
    };
    if (instant) {
      it.group.position.set(tx, targetY, tz); it.group.rotation.set(0, yaw, 0); state.landed = true;
    } else {
      it.group.position.set(state.startX, Math.max(targetY + 6.5, rimY + 4.2) + rnd(0, 1.8), state.startZ);
      it.group.rotation.set(rnd(0, 6), yaw + rnd(-1.5, 1.5), rnd(0, 6));
    }
    scene.add(it.group); items.push(state);
    if (items.length > o.maxItems) { while (items.length > o.maxItems) { const old = items.shift(); scene.remove(old.obj); disposeGroup(old.obj); } rebuildCells(); }
    return state;
  }

  function rebuildCells () {
    cells.fill(bin.floorY + bin.lift);
    items.forEach(s => {
      cells[s.cell] = Math.max(cells[s.cell], s.targetY + s.h * 0.46);
      const cx = s.cell % CX, cz = Math.floor(s.cell / CX);
      for (let i = 0; i < cells.length; i++) { const ix = i % CX, iz = Math.floor(i / CX); if (i !== s.cell && Math.abs(ix - cx) + Math.abs(iz - cz) === 1) cells[i] = Math.max(cells[i], cells[s.cell] - s.h * 0.7); }
    });
  }

  function puff (x, z, size) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.22, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, Math.max(0.01, 0.01), z); ring.scale.setScalar(size);
    scene.add(ring); dust.push({ m: ring, t: 0 });
  }

  function stepItem (s, dt) {
    if (s.landed) {
      if (s.squash > 0) { s.squash = Math.max(0, s.squash - dt * 5); const q = 1 - 0.14 * Math.sin(s.squash * Math.PI); s.obj.scale.set(s.sc * (1 + (1 - q) * 0.7), s.sc * q, s.sc * (1 + (1 - q) * 0.7)); if (s.squash === 0) s.obj.scale.setScalar(s.sc); }
      return;
    }
    s.t += dt; s.vy -= G * dt;
    const p = s.obj.position; p.y += s.vy * dt;
    const r = s.obj.rotation;
    const remain = Math.max(0, p.y - s.rimY); const k = Math.min(1, remain / 2.8);   // 1 high up, 0 at the rim gate
    if (k > 0) {
      const lat = Math.min(1, dt * (4 + (1 - k) * 12));
      p.x += (s.tx - p.x) * lat; p.z += (s.tz - p.z) * lat;
      r.x += s.tumble.x * dt * k; r.z += s.tumble.z * dt * k; r.y += s.spin * dt * k;
      const ease = Math.min(1, dt * (3 + (1 - k) * 18));
      r.x += (nearestFlat(r.x) - r.x) * ease * (1 - k); r.z += (nearestFlat(r.z) - r.z) * ease * (1 - k);
      r.y += wrap(s.yaw - r.y) * ease * (1 - k);
    } else {
      // inside the bin: locked upright, at its yaw, over its spot. Nothing can touch a wall from here down.
      p.x = s.tx; p.z = s.tz; r.x = nearestFlat(r.x); r.z = nearestFlat(r.z); r.y = s.yaw;
    }
    if (p.y <= s.targetY) {
      p.y = s.targetY; p.x = s.tx; p.z = s.tz; r.x = nearestFlat(r.x); r.z = nearestFlat(r.z); r.y = s.yaw;
      if (s.vy < -3.2 && s.bounces < 2) { s.vy = -s.vy * 0.28; s.bounces++; s.tumble.x = 0; s.tumble.z = 0; s.spin = 0; }
      else { s.vy = 0; s.landed = true; s.squash = 1; if (o.onLanded) o.onLanded(s.type); }
      puff(p.x, p.z, 0.6 + s.w * 0.6);
    }
  }
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const nearestFlat = a => Math.round(a / (Math.PI * 2)) * (Math.PI * 2);   // settle upright (nearest full turn)

  function stepDust (dt) {
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i]; d.t += dt * 2.4; d.m.scale.setScalar(d.m.scale.x + dt * 5.5); d.m.material.opacity = Math.max(0, 0.55 * (1 - d.t));
      if (d.t >= 1) { scene.remove(d.m); d.m.geometry.dispose(); d.m.material.dispose(); dust.splice(i, 1); }
    }
  }

  /* camera framing */
  let W = 1, Hh = 1, narrow = false;
  const camBase = new THREE.Vector3();
  function frame () {
    const parent = canvas.parentElement; W = Math.max(1, parent.clientWidth); Hh = Math.max(1, parent.clientHeight);
    renderer.setSize(W, Hh, false); camera.aspect = W / Hh; narrow = camera.aspect < 0.95;
    const dist = o.variant === 'truck' ? (narrow ? 12.6 : 9.7) : (narrow ? 12.0 : 9.5);
    const side = o.variant === 'truck' ? 0.95 : 1.0;
    camBase.set(focus.x + dist * 0.62 * side, focus.y + dist * 0.46, focus.z + dist * 0.72);
    // on wide hero layouts push the subject right so the headline owns the left
    const shift = (o.variant === 'rolloff' && !narrow && o.offsetX) ? o.offsetX : 0;
    lookTarget.set(focus.x - shift, focus.y + (narrow ? 0.7 : 0.45), focus.z);
    camera.position.copy(camBase); camera.lookAt(lookTarget); camera.updateProjectionMatrix();
  }
  const lookTarget = new THREE.Vector3();
  const ro = new ResizeObserver(() => { frame(); renderOnce(); }); ro.observe(canvas.parentElement);

  /* pointer parallax */
  let px = 0, py = 0, tpx = 0, tpy = 0;
  function onMove (e) { const r = canvas.getBoundingClientRect(); tpx = ((e.clientX - r.left) / r.width - 0.5) * 2; tpy = ((e.clientY - r.top) / r.height - 0.5) * 2; }
  if (o.parallax && !o.reducedMotion && matchMedia('(pointer:fine)').matches) window.addEventListener('pointermove', onMove, { passive: true });

  /* loop with fixed timestep */
  let active = false, last = 0, acc = 0, elapsed = 0, queue = [], nextDrop = 0, raf = 0;
  const STEP = 1 / 60;
  function tick (now) {
    if (!active) return;
    raf = requestAnimationFrame(tick);
    let dt = Math.min(0.12, (now - last) / 1000 || 0); last = now; acc += dt; elapsed += dt;
    let steps = 0;
    while (acc >= STEP && steps < 6) {
      if (queue.length && elapsed >= nextDrop) { spawn(queue.shift(), false); nextDrop = elapsed + o.interval / 1000; }
      items.forEach(s => stepItem(s, STEP)); stepDust(STEP);
      acc -= STEP; steps++;
    }
    px += (tpx - px) * 0.05; py += (tpy - py) * 0.05;
    const sway = o.reducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.25;
    camera.position.set(camBase.x + px * 0.7 + sway, camBase.y - py * 0.35, camBase.z + Math.abs(px) * 0.2);
    camera.lookAt(lookTarget);
    renderer.render(scene, camera);
    // idle: stop rendering when everything is settled and nothing moves (saves battery)
    if (!queue.length && !dust.length && items.every(s => s.landed && s.squash === 0) && o.reducedMotion) stop();
  }
  function start () { if (active) return; active = true; last = performance.now(); raf = requestAnimationFrame(tick); }
  function stop () { active = false; cancelAnimationFrame(raf); }
  function renderOnce () { camera.position.copy(camBase); camera.lookAt(lookTarget); renderer.render(scene, camera); }

  /* visibility: only animate while on screen and tab is visible */
  let onScreen = true, wantActive = true;
  const io = new IntersectionObserver(es => { onScreen = es[0].isIntersecting; sync(); }, { threshold: 0.02 });
  io.observe(canvas);
  const onVis = () => sync(); document.addEventListener('visibilitychange', onVis);
  function sync () { if (wantActive && onScreen && !document.hidden) start(); else stop(); }

  frame();
  if (o.autoDrop) {
    if (o.reducedMotion) { for (let i = 0; i < o.count; i++) spawn(null, true); renderOnce(); }
    else { for (let i = 0; i < o.count; i++) queue.push(null); nextDrop = o.startDelay / 1000; }
  }
  renderOnce(); sync();

  function settleAll () { let guard = 0; while (items.some(s => !s.landed) && guard++ < 2000) { items.forEach(s => stepItem(s, STEP)); } dust.forEach(d => { scene.remove(d.m); d.m.geometry.dispose(); d.m.material.dispose(); }); dust.length = 0; items.forEach(s => { s.squash = 0; s.obj.scale.setScalar(s.sc); }); }

  return {
    drop (type) { if (o.reducedMotion) { spawn(type, true); renderOnce(); } else { queue.push(type || null); nextDrop = Math.min(nextDrop, elapsed); start(); } },
    setCount (n) {
      n = Math.max(0, Math.min(o.maxItems, Math.round(n)));
      const settled = items.length + queue.length;
      if (n > settled) { for (let i = settled; i < n; i++) { if (o.reducedMotion) spawn(null, true); else queue.push(null); } if (!o.reducedMotion) { nextDrop = Math.min(nextDrop, elapsed); start(); } else renderOnce(); }
      else if (n < settled) {
        let remove = settled - n;
        while (remove > 0 && queue.length) { queue.pop(); remove--; }
        while (remove > 0 && items.length) { const s = items.pop(); scene.remove(s.obj); disposeGroup(s.obj); remove--; }
        rebuildCells();
        if (!active) renderOnce();
      }
    },
    count () { return items.length + queue.length; },
    bounds () {
      const b = new THREE.Box3();
      return { inner: bin.inner, rim: bin.wallTop + bin.lift, dbg: { active, raf, queue: queue.length, elapsed: +elapsed.toFixed(2), nextDrop: +nextDrop.toFixed(2), onScreen, wantActive, hidden: document.hidden, acc: +acc.toFixed(3), last: Math.round(last) }, items: items.map(s => { b.setFromObject(s.obj); return { type: s.type, landed: s.landed, minX: b.min.x, maxX: b.max.x, minZ: b.min.z, maxZ: b.max.z, minY: b.min.y, maxY: b.max.y }; }) };
    },
    settle () { settleAll(); renderOnce(); },
    setActive (v) { wantActive = v; sync(); },
    destroy () {
      stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pointermove', onMove);
      items.forEach(s => disposeGroup(s.obj)); disposeGroup(bin.group); disc.geometry.dispose(); disc.material.dispose(); ground.geometry.dispose(); ground.material.dispose(); renderer.dispose();
    }
  };
}
