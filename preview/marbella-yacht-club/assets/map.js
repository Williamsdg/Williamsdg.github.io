/* Marbella Yacht Club concept: marina chart (SVG).
   MYCMap.mount(host, { mode:'public'|'admin', mini:false, getSlips:()=>[...], getDocks:()=>[...], onSelect:id=>{}, inset:()=>px, aerial:'path.jpg' })
     -> { render(), select(id|null, {quiet}), setFilter(fn|null), focusSlip(id, zoom), reset(), setAerial(bool) }
   A slip: { id, dock, label, len, beam, status, hull?:'sport'|'console'|'cruiser'|'sail'|null, hullLen? }
   The dock geometry is traced from public-domain aerial imagery (USDA NAIP via USGS). Where each sample slip sits along
   a dock is an approximation: slips are laid out in order along each dock's runs. It is a diagram, not a survey. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const STATUS = {
    available: 'Available', occupied: 'Occupied', reserved: 'Reserved', pending: 'Pending inquiry',
    owner: 'Owner use', maintenance: 'Maintenance', unavailable: 'Temporarily unavailable',
  };
  // ---- traced geometry, in pixels of the reference aerial (1900 x 1387, 2.52 px per foot, north up) ----
  const PXFT = 2.52, ROT = -28.5 * Math.PI / 180, AW = 1900, AH = 1387;
  const RAW = {
    shore: [[-420, -420], [-160, -270], [80, -95], [170, -112], [300, -45], [440, 0], [640, 90], [800, 170], [960, 270], [1100, 400], [1180, 440], [1260, 560], [1400, 660], [1560, 720], [1700, 760], [1900, 800], [2140, 830], [2500, 960]],
    building: [[985, 255], [985, 105], [1040, -90], [1150, -210], [1600, -210], [1700, -90], [1700, 300], [1650, 470], [1500, 470], [1385, 432], [1340, 500], [1170, 480], [1150, 300]],
    bname: [1300, 392],
    walks: [[[1190, 420], [990, 632]], [[1725, 762], [1725, 850]], [[362, 8], [372, -10], [440, -85]]],
    docks: {
      A: { label: [505, 150], wood: [[[362, 8], [395, 95], [430, 170], [470, 245], [520, 312]]],
        runs: [{ t: 'along', pts: [[366, 18], [395, 95], [430, 170], [478, 258]], toward: [150, 300], ang: 160, cap: 5 }] },
      B: { label: [735, 300], wood: [[[520, 315], [560, 318], [640, 326], [720, 370], [790, 450], [830, 540]], [[520, 318], [340, 412]], [[340, 412], [398, 518]]],
        runs: [{ t: 'tie', a: [506, 320], b: [362, 395], toward: [380, 290] }, { t: 'tie', a: [350, 428], b: [396, 514], toward: [470, 470] },
          { t: 'along', pts: [[548, 318], [640, 326], [720, 370], [790, 450], [824, 520]], toward: [590, 570], cap: 7 }] },
      C: { label: [905, 505], wood: [[[830, 548], [680, 550]], [[684, 550], [690, 657]], [[690, 658], [540, 662]], [[545, 662], [548, 770]], [[830, 540], [900, 580], [990, 635], [1040, 700], [1075, 760], [1092, 820], [1100, 885]], [[1100, 885], [957, 910]], [[960, 912], [1012, 1114]], [[1012, 1116], [905, 1137]]],
        runs: [{ t: 'along', pts: [[700, 553], [836, 553]], toward: [770, 720], cap: 3 }, { t: 'along', pts: [[685, 560], [690, 652]], toward: [500, 606], cap: 2 }, { t: 'along', pts: [[552, 665], [700, 665]], toward: [626, 820], cap: 3 },
          { t: 'along', pts: [[912, 590], [990, 635], [1040, 700], [1075, 760], [1094, 834]], toward: [840, 830], cap: 6 },
          { t: 'tie', a: [978, 925], b: [1016, 1082], toward: [1120, 990] }, { t: 'along', pts: [[1062, 892], [1102, 885]], toward: [1085, 1000], cap: 1 }, { t: 'tie', a: [1008, 1128], b: [910, 1147], toward: [960, 1230] },
          { t: 'along', pts: [[963, 928], [1008, 1104]], toward: [780, 1040], cap: 4 }] },
      D: { label: [1600, 800], wood: [[[1080, 770], [1150, 750], [1250, 745], [1350, 790], [1430, 850]], [[1440, 855], [1465, 912]], [[1465, 915], [1372, 945]], [[1430, 850], [1560, 852], [1725, 850], [1895, 852]]],
        runs: [{ t: 'along', pts: [[1138, 756], [1250, 745], [1350, 790], [1422, 842]], toward: [1250, 1010], cap: 7 }, { t: 'tie', a: [1460, 926], b: [1378, 952], toward: [1400, 1010] },
          { t: 'along', pts: [[1500, 853], [1892, 853]], toward: [1700, 1010], cap: 10 }] },
    },
  };
  const rot = p => [p[0] * Math.cos(ROT) - p[1] * Math.sin(ROT), p[0] * Math.sin(ROT) + p[1] * Math.cos(ROT)];
  const woodPts = []; Object.values(RAW.docks).forEach(d => d.wood.forEach(l => l.forEach(p => woodPts.push(rot(p)))));
  const minX = Math.min(...woodPts.map(p => p[0])), maxX = Math.max(...woodPts.map(p => p[0])), minY = Math.min(...woodPts.map(p => p[1])), maxY = Math.max(...woodPts.map(p => p[1]));
  const PADL = 215, PADR = 70, PADT = 250, PADB = 215, W = 1100;
  const S = W / (maxX - minX + PADL + PADR), H = Math.round((maxY - minY + PADT + PADB) * S), FT = PXFT * S, DOCK = 7.5;
  const tf = p => { const r = rot(p); return [(r[0] - minX + PADL) * S, (r[1] - minY + PADT) * S]; };
  const IMG_M = `matrix(${S * Math.cos(ROT)} ${S * Math.sin(ROT)} ${-S * Math.sin(ROT)} ${S * Math.cos(ROT)} ${(-minX + PADL) * S} ${(-minY + PADT) * S})`;

  const el = (tag, attrs, kids) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    (kids || []).forEach(c => n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return n;
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const path = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');

  // top-down hull in unit space: stern at x=0, bow at x=1, beam -0.5..0.5
  const HULL = 'M0,-.4 L.6,-.46 Q.88,-.36 1,0 Q.88,.36 .6,.46 L0,.4 Z';
  const DETAIL = {
    sport: 'M.08,-.3 H.34 V.3 H.08 Z M.4,-.3 Q.62,-.3 .68,0 Q.62,.3 .4,.3 Z',
    console: 'M.36,-.16 H.56 V.16 H.36 Z M.06,-.3 H.14 V.3 H.06',
    cruiser: 'M.2,-.3 H.52 Q.7,-.24 .74,0 Q.7,.24 .52,.3 H.2 Z M.32,-.3 V.3',
    sail: 'M.1,0 H.9 M.52,-.2 V.2',
  };

  function polyAt(pts, f) {          // point + unit tangent at fraction f of a polyline
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
    let d = f * total;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) { const t = seg[i] ? d / seg[i] : 0, a = pts[i], b = pts[i + 1]; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], t: [(b[0] - a[0]) / seg[i], (b[1] - a[1]) / seg[i]], total }; }
      d -= seg[i];
    }
  }
  // Slips are assigned to a dock's runs in order; the last run takes any extras (so adding a slip redraws the dock).
  function layout(docks, slips) {
    const byId = {}; slips.forEach(s => (byId[s.id] = s));
    const out = [];
    docks.forEach(d => {
      const def = RAW.docks[d.id] || RAW.docks.D, list = d.slips.map(id => byId[id]).filter(Boolean);
      let i = 0;
      def.runs.forEach((r, ri) => {
        const last = ri === def.runs.length - 1, n = last ? list.length - i : Math.min(r.t === 'tie' ? 1 : r.cap, list.length - i);
        if (n <= 0) return;
        const mine = list.slice(i, i + n); i += n;
        if (r.t === 'tie') {
          const a = tf(r.a), b = tf(r.b), tw = tf(r.toward), L = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
          let nx = -dir[1], ny = dir[0]; if ((tw[0] - a[0]) * nx + (tw[1] - a[1]) * ny < 0) { nx = -nx; ny = -ny; }
          mine.forEach((s, k) => { const h = Math.max(13, s.beam * FT), w = Math.min(s.len * FT, L); out.push({ s, x: a[0] + nx * (DOCK / 2 + h / 2 + 1.5 + k * (h + 3)), y: a[1] + ny * (DOCK / 2 + h / 2 + 1.5 + k * (h + 3)), ang: Math.atan2(dir[1], dir[0]), w, h, pile: false }); });
          return;
        }
        const pts = r.pts.map(tf), tw = tf(r.toward);
        mine.forEach((s, k) => {
          const at = polyAt(pts, (k + .5) / n), spacing = at.total / n;
          let nx = -at.t[1], ny = at.t[0]; if ((tw[0] - at.p[0]) * nx + (tw[1] - at.p[1]) * ny < 0) { nx = -nx; ny = -ny; }
          let ang = Math.atan2(ny, nx); if (r.ang != null) ang = r.ang * Math.PI / 180 + ROT;
          const h = Math.max(9, Math.min(s.beam * FT, spacing - 3));
          out.push({ s, x: at.p[0] + Math.cos(ang) * (DOCK / 2 + .5), y: at.p[1] + Math.sin(ang) * (DOCK / 2 + .5), ang, w: s.len * FT, h, pile: true });
        });
      });
    });
    out.forEach(o => { o.cx = o.x + Math.cos(o.ang) * o.w / 2; o.cy = o.y + Math.sin(o.ang) * o.w / 2; });
    return out;
  }

  function mount(host, opt) {
    opt = Object.assign({ mode: 'public', mini: false, onSelect() {} }, opt);
    host.classList.add('mmap'); if (opt.mini) host.classList.add('mmap-mini');
    host.style.setProperty('--map-ar', (W / H).toFixed(4));
    host.innerHTML = '';
    const svg = el('svg', { class: 'mmap-svg', role: 'group', 'aria-label': 'Marina map. Slips are listed as buttons in dock order.' });
    const world = el('g', { class: 'mmap-world' });
    svg.appendChild(defs()); svg.appendChild(world); host.appendChild(svg);
    let ctl = null;
    if (!opt.mini) {
      ctl = document.createElement('div'); ctl.className = 'mmap-ctl';
      ctl.innerHTML = '<button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button><button type="button" data-z="fit" aria-label="Show the whole marina">Fit</button>';
      host.appendChild(ctl);
    }
    const tip = document.createElement('div'); tip.className = 'mmap-tip'; tip.setAttribute('aria-hidden', 'true'); host.appendChild(tip);

    const view = { k: 1, x: 0, y: 0, k0: 1, kMin: 1 };
    let selected = null, filter = null, geo = [], drawn = false, aerial = false;
    const inset = () => (opt.inset ? Math.max(0, Math.min(host.clientWidth * .5, opt.inset() || 0)) : 0);

    function fit() {
      const cw = host.clientWidth || 800, ch = host.clientHeight || 500, contain = Math.min(cw / W, ch / H);
      view.k0 = (!opt.mini && cw / ch < 1.05) ? ch / H : contain;          // tall containers: fill height, pan sideways
      view.kMin = Math.min(view.k0, contain);
    }
    function clamp() {
      const cw = host.clientWidth, ch = host.clientHeight, w = W * view.k, h = H * view.k;
      const hi = w <= cw ? (cw - w) / 2 : 0, lo = Math.min(hi, cw - inset() - w);   // may slide left to clear a side panel
      view.x = Math.min(hi, Math.max(lo, view.x));
      view.y = h <= ch ? (ch - h) / 2 : Math.min(0, Math.max(ch - h, view.y));
    }
    let animT;
    function apply(anim) {
      if (anim) { host.classList.add('is-anim'); clearTimeout(animT); animT = setTimeout(() => host.classList.remove('is-anim'), 420); }
      clamp(); world.setAttribute('transform', `translate(${view.x.toFixed(1)} ${view.y.toFixed(1)}) scale(${view.k.toFixed(4)})`);
      host.classList.toggle('is-zoomed', view.k > view.k0 * 1.02);
    }
    function zoomAt(f, px, py, anim) {
      const k = Math.max(view.kMin, Math.min(view.k0 * 6, view.k * f));
      const r = k / view.k; view.x = px - (px - view.x) * r; view.y = py - (py - view.y) * r; view.k = k; apply(anim);
    }
    function reset(center) {
      fit(); view.k = view.k0;
      const cw = host.clientWidth, ch = host.clientHeight;
      view.x = (cw - W * view.k) / 2; view.y = (ch - H * view.k) / 2;
      if (center != null) view.x = cw / 2 - center * view.k;
      apply(true);
    }
    function focusSlip(id, zoom) {
      const g = geo.find(o => o.s.id === id); if (!g) return;
      const cw = host.clientWidth - inset(), ch = host.clientHeight;
      if (zoom && view.k < view.k0 * 1.5) view.k = Math.min(view.k0 * 2.2, Math.max(view.k, view.k0 * 1.7));
      const sx = view.x + g.cx * view.k, sy = view.y + g.cy * view.k, m = g.w * view.k / 2 + 14;
      if (zoom || sx < m || sx > cw - m) view.x = cw / 2 - g.cx * view.k;
      if (zoom || sy < m || sy > ch - m) view.y = ch / 2 - g.cy * view.k;
      apply(true);
    }

    function render() {
      const docks = opt.getDocks(), slips = opt.getSlips();
      geo = layout(docks, slips);
      world.innerHTML = '';
      world.classList.toggle('is-aerial', aerial);
      // water + contour lines
      world.appendChild(el('rect', { x: -600, y: -600, width: W + 1200, height: H + 1200, fill: '#D9E6EA' }));
      const cg = el('g', { class: 'mmap-contours' + (drawn ? '' : ' draw') });
      [[H - 150, 16, '#9DBBC8'], [H - 105, 20, '#A9C4CF'], [H - 62, 13, '#B6CDD6'], [H - 26, 16, '#C2D5DC']].forEach(([y, a, c], i) => {
        let d = `M-60 ${y}`; for (let x = -60, j = 0; x <= W + 60; x += 140, j++) d += ` Q${x + 70} ${y + ((j + i) % 2 ? a : -a)} ${x + 140} ${y}`;
        cg.appendChild(el('path', { d, fill: 'none', stroke: c, 'stroke-width': 1.1, pathLength: 1, style: `--i:${i}` }));
      });
      world.appendChild(cg);
      // land (shoreline traced from the aerial), building plan, walkways
      const sh = RAW.shore.map(tf), land = path(sh) + ` L${sh[sh.length - 1][0] + 600} -900 L-900 -900 Z`;
      world.appendChild(el('path', { d: land, fill: '#EADFC6' }));
      world.appendChild(el('path', { d: land, fill: 'url(#mm-land)' }));
      world.appendChild(el('path', { d: path(sh), fill: 'none', stroke: '#5A4E3A', 'stroke-width': 1.6 }));
      const b = el('g', { class: 'mmap-bldg' });
      b.appendChild(el('path', { d: path(RAW.building.map(tf)) + ' Z', fill: '#F6F1E6', stroke: '#0C1A2B', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }));
      const bn = tf(RAW.bname);
      b.appendChild(el('text', { x: bn[0], y: bn[1], 'text-anchor': 'middle', class: 'mmap-bname' }, [opt.placeName || 'Marbella']));
      const hb = tf([150, -330]); b.appendChild(el('text', { x: hb[0], y: hb[1], class: 'mmap-street' }, ['to Harbor Boulevard (US 98)']));
      world.appendChild(b);
      if (aerial && opt.aerial) world.appendChild(el('image', { href: opt.aerial, width: AW, height: AH, transform: IMG_M, class: 'mmap-aerial', preserveAspectRatio: 'none' }));
      const dg = el('g', { class: 'mmap-docks' });
      RAW.walks.forEach(wk => { dg.appendChild(el('path', { d: path(wk.map(tf)), class: 'mmap-wood-o', 'stroke-width': DOCK * .8 + 1.6 })); dg.appendChild(el('path', { d: path(wk.map(tf)), class: 'mmap-wood', 'stroke-width': DOCK * .8 })); });
      Object.keys(RAW.docks).forEach(k => RAW.docks[k].wood.forEach(l => dg.appendChild(el('path', { d: path(l.map(tf)), class: 'mmap-wood-o', 'stroke-width': DOCK + 1.6 }))));
      Object.keys(RAW.docks).forEach(k => RAW.docks[k].wood.forEach(l => dg.appendChild(el('path', { d: path(l.map(tf)), class: 'mmap-wood', 'stroke-width': DOCK }))));
      world.appendChild(dg);
      // slips
      const sg = el('g', { class: 'mmap-slips' });
      geo.forEach(o => {
        const s = o.s, on = !filter || filter(s), deg = o.ang * 180 / Math.PI;
        const g = el('g', {
          class: `mmap-slip s-${s.status}` + (on ? '' : ' is-dim') + (selected === s.id ? ' is-sel' : ''),
          tabindex: 0, role: 'button', 'data-id': s.id,
          'aria-label': `Slip ${s.label}, ${STATUS[s.status]}` + (opt.mode === 'public' && s.len && s.showDims !== false ? `, up to ${s.len} feet` : ''),
          'aria-pressed': selected === s.id ? 'true' : 'false',
        });
        const r = el('g', { transform: `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) rotate(${deg.toFixed(1)})` });
        r.appendChild(el('rect', { x: 0, y: -o.h / 2, width: o.w, height: o.h, class: 'mmap-berth' }));
        if (o.pile) { r.appendChild(el('circle', { cx: o.w, cy: -o.h / 2 - 1.5, r: 1.6, class: 'mmap-pile' })); r.appendChild(el('circle', { cx: o.w, cy: o.h / 2 + 1.5, r: 1.6, class: 'mmap-pile' })); }
        if (s.hull) {
          const hl = Math.min(.92, Math.max(.6, (s.hullLen || s.len * .86) / s.len)) * o.w, hb = Math.min(o.h - 3.5, hl * .34);
          const t = `translate(2.5 0) scale(${hl.toFixed(2)} ${hb.toFixed(2)})`;
          r.appendChild(el('path', { d: HULL, transform: t, class: 'mmap-hull' }));
          r.appendChild(el('path', { d: DETAIL[s.hull] || DETAIL.cruiser, transform: t, class: 'mmap-hull-d' }));
        }
        g.appendChild(r);
        g.appendChild(el('text', { x: o.cx.toFixed(1), y: (o.cy + 3.2).toFixed(1), 'text-anchor': 'middle', class: 'mmap-num' + (s.hull ? ' on-hull' : '') }, [s.label]));
        sg.appendChild(g);
      });
      world.appendChild(sg);
      docks.forEach(d => { const def = RAW.docks[d.id]; if (!def) return; const p = tf(def.label); world.appendChild(el('text', { x: p[0], y: p[1], 'text-anchor': 'middle', class: 'mmap-dock' }, [d.name])); });
      world.appendChild(el('text', { x: W * .44, y: H - 40, class: 'mmap-water', 'text-anchor': 'middle' }, [opt.waterName || 'Destin Harbor']));
      // compass + plate note
      const comp = el('g', { class: 'mmap-compass', transform: `translate(${W - 58} ${H - 64}) rotate(${(ROT * 180 / Math.PI).toFixed(1)})` });
      comp.appendChild(el('circle', { r: 30, fill: '#F6F1E6', 'fill-opacity': .82, stroke: '#0C1A2B', 'stroke-width': .8 }));
      comp.appendChild(el('circle', { r: 24, fill: 'none', stroke: '#0C1A2B', 'stroke-width': .4, 'stroke-dasharray': '1 3.2' }));
      comp.appendChild(el('path', { d: 'M0,-26 L5,0 L0,6 L-5,0 Z', fill: '#0C1A2B' }));
      comp.appendChild(el('path', { d: 'M0,26 L5,0 L0,-6 L-5,0 Z', fill: '#F6F1E6', stroke: '#0C1A2B', 'stroke-width': .8 }));
      comp.appendChild(el('text', { y: -33, 'text-anchor': 'middle', class: 'mmap-n' }, ['N']));
      world.appendChild(comp);
      const note = el('g', { class: 'mmap-plate', transform: `translate(22 ${H - 84})` });
      note.appendChild(el('rect', { width: 286, height: 64, fill: '#F6F1E6', stroke: '#0C1A2B', 'stroke-width': .8 }));
      note.appendChild(el('rect', { x: 3, y: 3, width: 280, height: 58, fill: 'none', stroke: '#0C1A2B', 'stroke-width': .35 }));
      note.appendChild(el('text', { x: 14, y: 23, class: 'mmap-plate-t' }, ['Docks traced from aerial imagery']));
      note.appendChild(el('text', { x: 14, y: 39, class: 'mmap-plate-s' }, ['Slip positions and numbers are illustrative.']));
      note.appendChild(el('text', { x: 14, y: 52, class: 'mmap-plate-s' }, ['Not a survey. Not for navigation.']));
      world.appendChild(note);
      drawn = true;
      apply();
    }

    function select(id, o) {
      selected = id || null;
      world.querySelectorAll('.mmap-slip').forEach(g => {
        const on = g.dataset.id === selected; g.classList.toggle('is-sel', on); g.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) g.parentNode.appendChild(g);
      });
      if (id && !(o && o.quiet)) opt.onSelect(id);
    }

    // interaction
    let moved = false; const pts = new Map(); let last = null, pinch = 0;
    svg.addEventListener('click', e => { if (moved) return; const g = e.target.closest('.mmap-slip'); if (g) select(g.dataset.id); });
    svg.addEventListener('keydown', e => {
      const g = e.target.closest && e.target.closest('.mmap-slip');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(g.dataset.id); }
      if (opt.mini) return;
      if (e.key === '+' || e.key === '=') zoomAt(1.3, host.clientWidth / 2, host.clientHeight / 2, true);
      if (e.key === '-') zoomAt(1 / 1.3, host.clientWidth / 2, host.clientHeight / 2, true);
      if (e.key === '0') reset();
    });
    svg.addEventListener('focusin', e => { const g = e.target.closest && e.target.closest('.mmap-slip'); if (g && g.matches(':focus-visible')) focusSlip(g.dataset.id); });
    svg.addEventListener('pointermove', e => {
      const g = e.target.closest && e.target.closest('.mmap-slip');
      if (!g || e.pointerType === 'touch' || pts.size) { tip.classList.remove('on'); return; }
      const s = opt.getSlips().find(x => x.id === g.dataset.id); if (!s) return;
      const hr = host.getBoundingClientRect();
      tip.innerHTML = `<b>Slip ${esc(s.label)}</b> ${esc(STATUS[s.status])}`;
      tip.style.left = Math.min(hr.width - 190, Math.max(8, e.clientX - hr.left + 14)) + 'px'; tip.style.top = (e.clientY - hr.top + 16) + 'px';
      tip.classList.add('on');
    });
    svg.addEventListener('pointerleave', () => tip.classList.remove('on'));
    if (!opt.mini) {
      svg.addEventListener('pointerdown', e => {
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; last = { x: e.clientX, y: e.clientY };
        if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
      });
      svg.addEventListener('pointermove', e => {
        if (!pts.has(e.pointerId)) return;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const hr = host.getBoundingClientRect();
        if (pts.size === 2) {
          const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinch) zoomAt(d / pinch, (a.x + b.x) / 2 - hr.left, (a.y + b.y) / 2 - hr.top);
          pinch = d; moved = true; return;
        }
        const dx = e.clientX - last.x, dy = e.clientY - last.y;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        if (!moved) { moved = true; try { svg.setPointerCapture(e.pointerId); } catch (_) {} host.classList.add('is-drag'); }
        view.x += dx; view.y += dy; last = { x: e.clientX, y: e.clientY }; apply();
      });
      const up = e => { pts.delete(e.pointerId); pinch = 0; host.classList.remove('is-drag'); setTimeout(() => (moved = false), 0); };
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      svg.addEventListener('wheel', e => {
        if (!(e.ctrlKey || e.metaKey)) return;
        e.preventDefault(); const hr = host.getBoundingClientRect();
        zoomAt(Math.exp(-e.deltaY * .01), e.clientX - hr.left, e.clientY - hr.top);
      }, { passive: false });
      svg.addEventListener('dblclick', e => { const hr = host.getBoundingClientRect(); zoomAt(1.6, e.clientX - hr.left, e.clientY - hr.top, true); });
      ctl.addEventListener('click', e => {
        const z = e.target.closest('button'); if (!z) return;
        const cx = host.clientWidth / 2, cy = host.clientHeight / 2;
        if (z.dataset.z === 'in') zoomAt(1.4, cx, cy, true); else if (z.dataset.z === 'out') zoomAt(1 / 1.4, cx, cy, true); else reset();
      });
    }
    let rz; const ro = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { const z = view.k / (view.k0 || 1); fit(); if (z < 1.05) reset(); else apply(); }, 60); });
    ro.observe(host);

    fit(); render(); reset();
    return { render, select, setFilter(fn) { filter = fn; render(); }, focusSlip, reset, setAerial(on) { aerial = !!on; render(); }, host };
  }

  function defs() {
    const d = el('defs');
    const hatch = (id, color, bg, cross) => {
      const p = el('pattern', { id, width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
      p.appendChild(el('rect', { width: 5, height: 5, fill: bg }));
      p.appendChild(el('path', { d: 'M0 0 V5', stroke: color, 'stroke-width': 1.8 }));
      if (cross) p.appendChild(el('path', { d: 'M0 2.5 H5', stroke: color, 'stroke-width': 1.1 }));
      return p;
    };
    d.appendChild(hatch('mm-pending', '#C9A96A', '#FBF6E8'));
    d.appendChild(hatch('mm-unavail', '#A39B8B', '#ECE8DF'));
    d.appendChild(hatch('mm-maint', '#B5643C', '#F6E6DB', true));
    const land = el('pattern', { id: 'mm-land', width: 9, height: 9, patternUnits: 'userSpaceOnUse' });
    land.appendChild(el('circle', { cx: 2, cy: 2, r: .55, fill: '#B9A77F' })); land.appendChild(el('circle', { cx: 6.5, cy: 6.5, r: .45, fill: '#C7B78F' }));
    d.appendChild(land);
    return d;
  }

  window.MYCMap = { mount, STATUS, ASPECT: W / H };
})();
