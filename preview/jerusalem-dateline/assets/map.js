/* Jerusalem Dateline concept: Walk Through Scripture map */
(function () {
  'use strict';
  const V = window.JDV, D = document;
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  function init(S, params, qs) {
    const atlas = $('[data-atlas]'); if (!atlas) return;
    const box = $('[data-map]', atlas), svg = $('[data-svg]', atlas), pinsEl = $('[data-pins]', atlas), panel = $('[data-panel]', atlas), routes = $('[data-routes]', atlas);
    const views = S.map.views;
    const pins = $$('.pin', pinsEl).map(el => {
      const [x, y] = V.proj(S, +el.dataset.lon, +el.dataset.lat);
      return { el, id: el.dataset.pin, alt: el.dataset.alt != null, x, y, name: $('.pin__name', el).textContent };
    });
    let cw = 0, ch = 0, vb = null, anim = 0;
    let mode = { type: 'intro' };
    box.tabIndex = 0;
    box.setAttribute('aria-label', 'Map. Drag or use the arrow keys to move, plus and minus to zoom.');

    const fitRect = ([x0, y0, x1, y1]) => {
      let w = x1 - x0, h = y1 - y0; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, a = cw / ch;
      if (w / h < a) w = h * a; else h = w / a;
      return { x: cx - w / 2, y: cy - h / 2, w, h };
    };
    const clampVb = v => { const maxW = (views.holyland[2] - views.holyland[0]) * 1.5; const minW = 14; const w = Math.min(maxW, Math.max(minW, v.w)); const h = w * ch / cw; const cx = v.x + v.w / 2, cy = v.y + v.h / 2; return { x: cx - w / 2, y: cy - h / 2, w, h }; };

    function apply() {
      svg.setAttribute('viewBox', `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`);
      const k = vb.w / cw; svg.style.setProperty('--k', k.toFixed(5));
      atlas.dataset.z = vb.w < 140 ? 'city' : vb.w < 700 ? 'region' : 'land';
      layout();
    }
    function layout() {
      const s = cw / vb.w;
      const scr = pins.map(p => ({ p, sx: (p.x - vb.x) * s, sy: (p.y - vb.y) * s }));
      const placed = [], labels = [];
      const prio = p => (mode.type === 'journey' && mode.ids.includes(p.id) ? 0 : 1) + (p.alt ? 2 : 0) + (p.el.classList.contains('is-active') ? -5 : 0);
      scr.sort((a, b) => prio(a.p) - prio(b.p));
      scr.forEach(o => {
        const { p, sx, sy } = o;
        const off = sx < -60 || sy < -60 || sx > cw + 60 || sy > ch + 60;
        p.el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -50%)`;
        p.el.querySelector('.pin__num')?.remove();
        if (off) { p.el.classList.add('is-hidden'); return; }
        const near = placed.find(q => Math.hypot(q.sx - sx, q.sy - sy) < (p.alt ? 18 : 28));
        if (near) { p.el.classList.add('is-hidden'); near.members.push(p); return; }
        p.el.classList.remove('is-hidden');
        const o2 = { p, sx, sy, members: [] }; placed.push(o2);
      });
      placed.forEach(o => {
        const { p, sx, sy } = o;
        if (o.members.length) { const b = D.createElement('span'); b.className = 'pin__num'; b.textContent = '+' + o.members.length; $('.pin__dot', p.el).appendChild(b); p.el.dataset.cluster = '1'; p.el.setAttribute('aria-label', `${p.name} and ${o.members.length} nearby place${o.members.length > 1 ? 's' : ''}: zoom in`); }
        else { delete p.el.dataset.cluster; p.el.setAttribute('aria-label', p.name); }
        o.cluster = o.members;
        const w = p.name.length * 8.6 + 14, r = { x0: sx + 14, y0: sy - 11, x1: sx + 14 + w, y1: sy + 11 };
        const clash = labels.some(q => !(r.x1 < q.x0 || r.x0 > q.x1 || r.y1 < q.y0 || r.y0 > q.y1)) || placed.some(q => q !== o && q.sx > r.x0 - 14 && q.sx < r.x1 + 14 && Math.abs(q.sy - sy) < 22) || r.x1 > cw - 8;
        p.el.classList.toggle('is-labelless', clash);
        if (!clash) labels.push(r);
      });
      clusters = placed;
    }
    let clusters = [];

    function go(target, instant) {
      const to = clampVb(target);
      cancelAnimationFrame(anim);
      if (instant || RM || !vb) { vb = to; apply(); return Promise.resolve(); }
      const from = { ...vb }, t0 = performance.now(), dur = 950;
      const lf = Math.log(from.w), lt = Math.log(to.w);
      const fc = [from.x + from.w / 2, from.y + from.h / 2], tc = [to.x + to.w / 2, to.y + to.h / 2];
      return new Promise(res => {
        const step = now => {
          const u = Math.min(1, (now - t0) / dur), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
          const w = Math.exp(lf + (lt - lf) * e), h = w * ch / cw;
          const cx = fc[0] + (tc[0] - fc[0]) * e, cy = fc[1] + (tc[1] - fc[1]) * e;
          vb = { x: cx - w / 2, y: cy - h / 2, w, h }; apply();
          if (u < 1) anim = requestAnimationFrame(step); else res();
        };
        anim = requestAnimationFrame(step);
      });
    }
    const goView = (name, instant) => { $$('[data-view]', box).forEach(b => b.getAttribute('aria-pressed') !== null && b.setAttribute('aria-pressed', String(b.dataset.view === name))); return go(fitRect(views[name]), instant); };
    const around = (pts, minW) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const pad = Math.max(x1 - x0, y1 - y0) * .35 + 1; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad; if (x1 - x0 < minW) { const c = (x0 + x1) / 2; x0 = c - minW / 2; x1 = c + minW / 2; } if (y1 - y0 < minW * .75) { const c = (y0 + y1) / 2; y0 = c - minW * .375; y1 = c + minW * .375; } return fitRect([x0, y0, x1, y1]); };
    const JR = views.jerusalem;
    const inJlm = ([x, y]) => x > JR[0] - 25 && x < JR[2] + 25 && y > JR[1] - 25 && y < JR[3] + 25;
    const placeXY = id => { const p = V.place(S, id); return V.proj(S, p.lon, p.lat); };

    /* ---------- panel ---------- */
    function setPanel(html) {
      panel.innerHTML = html;
      const back = D.createElement('button'); back.type = 'button'; back.className = 'atlas__tomap'; back.innerHTML = `${V.i('map')}Back to the map`;
      back.addEventListener('click', () => box.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }));
      panel.prepend(back);
      $$('[data-panel-back]', panel).forEach(b => b.addEventListener('click', () => { intro(); push({}); }));
      $$('[data-journey]', panel).forEach(a => a.addEventListener('click', e => { e.preventDefault(); journey(a.dataset.journey, 0); push({ journey: a.dataset.journey }); }));
      $$('[data-jstep]', panel).forEach(b => b.addEventListener('click', () => { journey(mode.j.id, mode.k + +b.dataset.jstep); push({ journey: mode.j.id, stop: mode.k }, true); }));
      $$('[data-jgo]', panel).forEach(b => b.addEventListener('click', () => { journey(mode.j.id, +b.dataset.jgo); push({ journey: mode.j.id, stop: mode.k }, true); }));
      JD.media.hydrate(panel);
      panel.scrollTop = 0;
    }
    function clearMarks() { pins.forEach(p => p.el.classList.remove('is-active', 'is-dim', 'is-stop')); routes.innerHTML = ''; }
    function intro() { mode = { type: 'intro' }; clearMarks(); setPanel(V.walkIntro(S)); goView('holyland'); }
    function select(id, opts = {}) {
      const p = V.place(S, id); if (!p) return intro();
      mode = { type: 'place', id };
      clearMarks();
      pins.filter(x => x.id === id).forEach(x => x.el.classList.add('is-active'));
      setPanel(V.placePanel(S, p));
      const pts = [placeXY(id), ...(p.alternates || []).map(a => V.proj(S, a.lon, a.lat))];
      go(around(pts, inJlm(pts[0]) ? 26 : 200), opts.instant);
      if (opts.scroll && innerWidth < 1100) setTimeout(() => panel.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }), 80);
    }
    function legs(pts) {
      const out = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        if (p1[0] === p2[0] && p1[1] === p2[1]) { out.push(null); continue; }
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        out.push(`M${p1[0].toFixed(2)} ${p1[1].toFixed(2)}C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`);
      }
      return out;
    }
    function journey(jid, k) {
      const j = S.journeys.find(x => x.id === jid); if (!j) return intro();
      k = Math.max(0, Math.min(j.stops.length - 1, k || 0));
      const ids = [...new Set(j.stops.map(s => s.place))];
      mode = { type: 'journey', j, k, ids };
      clearMarks();
      pins.forEach(p => { p.el.classList.toggle('is-dim', !ids.includes(p.id)); p.el.classList.toggle('is-stop', ids.includes(p.id)); p.el.classList.toggle('is-active', p.id === j.stops[k].place && !p.alt); });
      setPanel(V.journeyPanel(S, j, k));
      const pts = j.stops.map(s => placeXY(s.place));
      const L = legs(pts);
      const mk = (d, cls, extra) => { const e = D.createElementNS(NS, 'path'); e.setAttribute('d', d); e.setAttribute('class', cls); if (extra) Object.entries(extra).forEach(([a, v]) => e.setAttribute(a, v)); routes.appendChild(e); return e; };
      L.forEach((d, i) => { if (!d) return; mk(d, 'route__under'); });
      L.forEach((d, i) => { if (!d) return; if (i >= k) mk(d, 'route__ghost'); });
      L.forEach((d, i) => {
        if (!d || i >= k) return;
        const e = mk(d, 'route__line', { pathLength: '1' });
        if (i === k - 1 && !RM) { e.style.strokeDasharray = '1'; e.style.strokeDashoffset = '1'; e.getBoundingClientRect(); e.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.45,.05,.3,1) .35s'; requestAnimationFrame(() => { e.style.strokeDashoffset = '0'; }); }
      });
      const cur = pts[k], prev = pts[Math.max(0, k - 1)];
      const focus = k === 0 ? pts : [prev, cur];
      const jl = focus.every(inJlm);
      go(around(focus, jl ? 30 : k === 0 ? 300 : 170));
    }
    function push(st, replace) {
      const u = new URL(location.href); ['place', 'journey', 'stop'].forEach(x => u.searchParams.delete(x));
      Object.entries(st).forEach(([a, v]) => { if (v !== undefined && v !== '' && !(a === 'stop' && !v)) u.searchParams.set(a, v); });
      history[replace ? 'replaceState' : 'pushState'](st, '', u);
    }
    function fromUrl(instant) {
      const q = new URLSearchParams(location.search);
      if (q.get('journey')) journey(q.get('journey'), +(q.get('stop') || 0));
      else if (q.get('place')) select(q.get('place'), { instant });
      else if (location.hash && V.place(S, location.hash.slice(1))) select(location.hash.slice(1), { instant });
      else { mode = { type: 'intro' }; clearMarks(); setPanel(V.walkIntro(S)); goView('holyland', instant); }
    }

    /* ---------- events ---------- */
    pinsEl.addEventListener('click', e => {
      const b = e.target.closest('.pin'); if (!b) return;
      const p = pins.find(x => x.el === b);
      const cl = clusters.find(c => c.p === p);
      if (b.dataset.cluster && cl && cl.members.length) { go(around([[p.x, p.y], ...cl.members.map(m => [m.x, m.y])], 24)); return; }
      if (mode.type === 'journey' && mode.ids.includes(p.id)) { const k = mode.j.stops.findIndex(s => s.place === p.id); journey(mode.j.id, k); push({ journey: mode.j.id, stop: k }, true); return; }
      select(p.id, { scroll: true }); push({ place: p.id });
    });
    $$('[data-view]', box).forEach(b => b.addEventListener('click', () => goView(b.dataset.view)));
    const zoomBy = f => go({ x: vb.x + vb.w * (1 - 1 / f) / 2, y: vb.y + vb.h * (1 - 1 / f) / 2, w: vb.w / f, h: vb.h / f });
    $$('[data-zoom]', box).forEach(b => b.addEventListener('click', () => zoomBy(+b.dataset.zoom > 0 ? 1.7 : 1 / 1.7)));
    box.addEventListener('keydown', e => {
      if (e.target !== box) return;
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (d) { e.preventDefault(); vb = { ...vb, x: vb.x + d[0] * vb.w * .12, y: vb.y + d[1] * vb.h * .12 }; apply(); }
      if (e.key === '+' || e.key === '=') zoomBy(1.5); if (e.key === '-') zoomBy(1 / 1.5);
    });
    /* drag + pinch (no wheel hijacking; trackpad pinch arrives as ctrl+wheel) */
    const ptrs = new Map(); let pinch0 = null, moved = 0;
    box.addEventListener('pointerdown', e => {
      if (e.target.closest('button, a')) return;
      box.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; cancelAnimationFrame(anim);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), vb: { ...vb }, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; }
      box.classList.add('is-drag');
    });
    box.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2 && pinch0) {
        const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const f = d / pinch0.d;
        const r = box.getBoundingClientRect(); const mx = pinch0.m[0] - r.left, my = pinch0.m[1] - r.top;
        const w = Math.max(14, pinch0.vb.w / f), h = w * ch / cw; const ux = pinch0.vb.x + mx / cw * pinch0.vb.w, uy = pinch0.vb.y + my / ch * pinch0.vb.h;
        vb = { x: ux - mx / cw * w, y: uy - my / ch * h, w, h }; apply(); return;
      }
      const k = vb.w / cw, dx = e.clientX - prev[0], dy = e.clientY - prev[1]; moved += Math.abs(dx) + Math.abs(dy);
      vb = { ...vb, x: vb.x - dx * k, y: vb.y - dy * k }; apply();
    });
    const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = null; if (!ptrs.size) box.classList.remove('is-drag'); };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('wheel', e => {
      if (!e.ctrlKey) return; e.preventDefault();
      const r = box.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; const f = Math.exp(-e.deltaY * .01);
      const w = Math.max(14, vb.w / f), h = w * ch / cw, ux = vb.x + mx / cw * vb.w, uy = vb.y + my / ch * vb.h;
      vb = { x: ux - mx / cw * w, y: uy - my / ch * h, w, h }; apply();
    }, { passive: false });
    addEventListener('popstate', () => fromUrl(false));
    const ro = new ResizeObserver(() => {
      const r = box.getBoundingClientRect(); if (!r.width || !r.height) return;
      const first = !cw; const cx = vb ? vb.x + vb.w / 2 : 0, cy = vb ? vb.y + vb.h / 2 : 0, w = vb ? vb.w : 0;
      cw = r.width; ch = r.height;
      if (first) fromUrl(true); else { vb = { x: cx - w / 2, y: cy - (w * ch / cw) / 2, w, h: w * ch / cw }; apply(); }
    });
    ro.observe(box);
  }
  window.JDMap = { init };
})();
