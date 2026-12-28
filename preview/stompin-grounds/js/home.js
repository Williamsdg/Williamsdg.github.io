/* Hero: a bisque mug that gets painted (on load, and again whenever a glaze pot is picked). */
(function () {
  'use strict';
  const U = window.SGU;
  const GLAZES = {
    clay: { c: '#c4623f', dab: '#f6eedf', name: 'Terracotta' },
    sage: { c: '#8ba888', dab: '#e3a223', name: 'Sage' },
    blue: { c: '#7e9bb5', dab: '#f6eedf', name: 'Dusty blue' },
    mustard: { c: '#e3a223', dab: '#c4623f', name: 'Mustard' },
    ink: { c: '#1d3b35', dab: '#e3a223', name: 'Deep green' },
  };
  function init() {
    const stage = document.querySelector('[data-mug]'); if (!stage) return;
    const svg = stage.querySelector('svg');
    const base = svg.querySelector('#glaze-base'), top = svg.querySelector('#glaze-top'), stroke = svg.querySelector('#paint-path');
    const dabs = svg.querySelectorAll('.dab'), brush = svg.querySelector('#brush'), tip = svg.querySelector('#brush-tip');
    const pots = stage.querySelectorAll('.pot');
    const L = stroke.getTotalLength();
    let anim = null, current = null;

    function setDabs(color, show) { dabs.forEach((d, i) => { d.setAttribute('fill', color); d.style.transition = show ? `transform .35s ${0.06 * i}s cubic-bezier(.3,1.6,.5,1), opacity .2s ${0.06 * i}s` : 'none'; d.style.opacity = show ? 1 : 0; d.style.transform = show ? 'scale(1)' : 'scale(.2)'; }); }
    function paint(key) {
      const g = GLAZES[key]; if (!g || key === current) return;
      pots.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.glaze === key)));
      const label = stage.querySelector('[data-glaze-name]'); if (label) label.textContent = g.name;
      if (anim) cancelAnimationFrame(anim);
      top.setAttribute('fill', g.c); tip.setAttribute('fill', g.c);
      if (U.reduce) { base.setAttribute('fill', g.c); stroke.style.strokeDashoffset = L; setDabs(g.dab, true); current = key; return; }
      setDabs(g.dab, false);
      stroke.style.strokeDasharray = L; stroke.style.strokeDashoffset = L;
      brush.style.opacity = 1;
      const t0 = performance.now(), dur = 1500;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        stroke.style.strokeDashoffset = L * (1 - e);
        const pt = stroke.getPointAtLength(L * e);
        brush.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${(-28 + Math.sin(k * 26) * 9).toFixed(1)})`);
        if (k < 1) anim = requestAnimationFrame(step);
        else {
          base.setAttribute('fill', g.c); stroke.style.strokeDashoffset = L;
          brush.style.opacity = 0; setDabs(g.dab, true); anim = null;
        }
      };
      anim = requestAnimationFrame(step);
      current = key;
    }
    pots.forEach((p) => p.addEventListener('click', () => paint(p.dataset.glaze)));
    // first paint once the page wipe has cleared
    setTimeout(() => paint('clay'), document.documentElement.classList.contains('is-entering') ? 700 : 350);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
