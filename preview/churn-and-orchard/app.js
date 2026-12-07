/* Churn & Orchard: the scoop builder. Pick a cone, cup or pint, then tap flavors.
   The 3D stage is progressive: a rendered poster shows first, WebGL takes over when
   it is ready, and a stacked-image version stands in where WebGL is missing. */
import { FLAVORS, SEASONS } from './flavors.js';

const PRICE = { scoops: [0, 4.5, 6.5, 8], cone: 1, pint: 11 };
const MAX = 3;
const PINT_ART = ['dark-chocolate', 'strawberry-buttermilk', 'raspberry-rose', 'mango-lime', 'mint-chip'];
const money = n => '$' + n.toFixed(2).replace(/\.00$/, '');
const byId = Object.fromEntries(FLAVORS.map(f => [f.id, f]));

export function seasonNow() {
  const q = new URLSearchParams(location.search).get('season');
  if (q && SEASONS[q]) return q;
  const m = new Date().getMonth() + 1;
  return Object.keys(SEASONS).find(k => SEASONS[k].months.includes(m)) || 'winter';
}
const SEASON = seasonNow();
const seasonIds = new Set(SEASONS[SEASON].flavors.map(f => f.id));
const allSeasonal = new Set(Object.values(SEASONS).flatMap(s => s.flavors.map(f => f.id)));
const onNow = f => !allSeasonal.has(f.id) || seasonIds.has(f.id);
const MENU = FLAVORS.filter(onNow);

function list(names) { return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]; }

function tubHTML(f) {
  return '<li><button type="button" class="tub" data-flavor="' + f.id + '"' + (f.df ? ' data-df' : '') + '>' +
    '<img src="img/scoop-' + f.id + '.webp" alt="" width="200" height="200" loading="lazy">' +
    '<span class="tub-nm">' + f.name + '</span>' +
    (seasonIds.has(f.id) ? '<span class="tub-tag season">' + SEASONS[SEASON].label + '</span>' : '') +
    (f.df && f.kind !== 'sorbet' ? '<span class="tub-tag">dairy-free</span>' : '') +
    '</button></li>';
}

function init(root) {
  const stage = root.querySelector('[data-stage]'), canvas = root.querySelector('[data-canvas]'), stack = root.querySelector('[data-stack]');
  const nameEl = root.querySelector('[data-order-name]'), chipsEl = root.querySelector('[data-order-chips]');
  const priceEls = root.querySelectorAll('[data-order-price]'), noteEl = root.querySelector('[data-order-note]');
  const orderBtn = root.querySelector('[data-order-btn]'), hintEl = root.querySelector('[data-shelf-hint]');
  root.querySelector('[data-shelf="ice"]').innerHTML = MENU.filter(f => f.kind === 'ice').map(tubHTML).join('');
  root.querySelector('[data-shelf="sorbet"]').innerHTML = MENU.filter(f => f.kind === 'sorbet').map(tubHTML).join('');

  const q = new URLSearchParams(location.search);
  const state = { vessel: ['cone', 'cup', 'pint'].includes(q.get('v')) ? q.get('v') : 'cone', scoops: [], pint: 'raspberry-rose' };
  let uid = 0;
  const fromUrl = (q.get('s') || '').split(',').filter(id => byId[id] && onNow(byId[id]));
  if (state.vessel === 'pint') { if (fromUrl[0]) state.pint = fromUrl[0]; state.scoops = ['strawberry-buttermilk', 'mango-lime'].map(id => ({ id, uid: 'u' + uid++ })); }
  else state.scoops = (fromUrl.length ? fromUrl.slice(0, MAX) : ['strawberry-buttermilk', 'dark-chocolate', 'mango-lime']).map(id => ({ id, uid: 'u' + uid++ }));
  root.querySelector('#v-' + state.vessel).checked = true;

  let counter = null, first = true;
  const sizeStack = () => { if (stack) stack.style.setProperty('--sh', stage.clientHeight + 'px'); };
  sizeStack();
  if ('ResizeObserver' in window) new ResizeObserver(sizeStack).observe(stage); else window.addEventListener('resize', sizeStack);

  function draw() {
    const pint = state.vessel === 'pint';
    if (counter) counter.set(pint ? [] : state.scoops, state.vessel, { pint: state.pint, stagger: first });
    first = false;
    if (stack) {
      const ids = pint ? [state.pint] : state.scoops.map(s => s.id).reverse();
      const art = pint && PINT_ART.includes(state.pint);
      stack.innerHTML = (art ? [] : ids).map((id, i) => '<img class="st-scoop" style="z-index:' + (ids.length - i) + '" src="img/scoop-' + id + '.webp" alt="">').join('') +
        '<img class="st-vessel" src="img/' + (pint ? 'pint-' + (art ? state.pint : 'plain') : 'vessel-' + state.vessel) + '.webp" alt="">';
      stack.dataset.vessel = pint ? (art ? 'pint' : 'pint-plain') : state.vessel;
    }
    const fl = pint ? [byId[state.pint]] : state.scoops.map(s => byId[s.id]);
    const n = fl.length;
    let title, price = 0;
    if (pint) { title = 'A pint of ' + fl[0].name; price = PRICE.pint; }
    else if (!n) title = state.vessel === 'cone' ? 'An empty waffle cone' : 'An empty cup';
    else {
      title = ['', 'Single', 'Double', 'Triple'][n] + ' ' + (state.vessel === 'cone' ? 'waffle cone' : 'cup') + ': ' + list(fl.map(f => f.name));
      price = PRICE.scoops[n] + (state.vessel === 'cone' ? PRICE.cone : 0);
    }
    nameEl.textContent = title;
    priceEls.forEach(el => { el.textContent = price ? money(price) : ''; });
    chipsEl.innerHTML = pint ? '' : state.scoops.map((s, i) =>
      '<li><button type="button" class="chip" data-remove="' + s.uid + '"><i style="background:' + byId[s.id].base + '"></i>' + byId[s.id].name +
      '<span class="sr"> (scoop ' + (i + 1) + ', remove)</span><b aria-hidden="true">×</b></button></li>').join('');
    const allDf = n && fl.every(f => f.df);
    noteEl.textContent = !n ? 'Tap a flavor below to add a scoop.' :
      allDf && state.vessel !== 'cone' ? (pint ? 'This pint is dairy-free.' : 'Everything in this cup is dairy-free.') :
      !pint && n < MAX ? 'Room for ' + (MAX - n) + ' more.' : '';
    orderBtn.disabled = !n;
    hintEl.textContent = pint ? 'Pick the flavor for your pint.' : 'Tap a flavor to add a scoop. Three is the limit.';
    root.querySelectorAll('.tub').forEach(b => {
      if (pint) b.setAttribute('aria-pressed', b.dataset.flavor === state.pint ? 'true' : 'false');
      else b.removeAttribute('aria-pressed');
    });
    const u = new URL(location.href);
    u.searchParams.set('v', state.vessel);
    u.searchParams.set('s', pint ? state.pint : state.scoops.map(s => s.id).join(','));
    history.replaceState(null, '', u);
  }

  root.addEventListener('click', e => {
    const tub = e.target.closest('.tub'), rm = e.target.closest('[data-remove]');
    if (tub) {
      const id = tub.dataset.flavor;
      if (state.vessel === 'pint') state.pint = id;
      else if (state.scoops.length >= MAX) { window.coToast && window.coToast('Three scoops is the limit. Tap a scoop above to swap it out.'); return; }
      else state.scoops.push({ id, uid: 'u' + uid++ });
      tub.classList.remove('pop'); void tub.offsetWidth; tub.classList.add('pop');
      draw();
    } else if (rm) {
      state.scoops = state.scoops.filter(s => s.uid !== rm.dataset.remove);
      draw();
      const next = chipsEl.querySelector('.chip') || root.querySelector('.tub'); if (next) next.focus({ preventScroll: true });
    } else if (e.target.closest('[data-reset]')) { state.scoops = []; draw(); }
  });
  root.addEventListener('change', e => {
    if (e.target.name === 'vessel') { state.vessel = e.target.value; draw(); }
    if (e.target.matches('[data-df-toggle]')) root.classList.toggle('df-only', e.target.checked);
    if (e.target.name === 'shelf') root.dataset.show = e.target.value;
  });
  orderBtn.addEventListener('click', () => {
    window.coDemo && window.coDemo('Your order: ' + nameEl.textContent + (priceEls[0].textContent ? ' · ' + priceEls[0].textContent : ''),
      'On a live site this button sends the order straight into the shop’s ordering system, with the flavors already filled in, and lets the customer choose a shop and a pick up time.');
  });

  draw();

  // 3D takes over once it has drawn a frame; until then (and without WebGL) the stacked images stand in
  const start = () => {
    // no WebGL: stay on the stacked images and never download the 3D library
    let gl = null;
    try { const probe = document.createElement('canvas'); gl = probe.getContext('webgl2') || probe.getContext('webgl'); } catch (e) { gl = null; }
    if (!gl) { stage.classList.add('no-3d'); return; }
    import('./scoop3d.js').then(m => {
      counter = m.createCounter(canvas, { onFirstFrame: () => stage.classList.add('is-3d') });
      first = true; draw();
      window.coCounter = counter;
      // phones can drop the graphics context when the tab is backgrounded: fall back rather than show a blank stage
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); counter = null; stage.classList.remove('is-3d'); stage.classList.add('no-3d'); });
    }).catch(() => { counter = null; stage.classList.add('no-3d'); });
  };
  if (new URLSearchParams(location.search).get('gl') === '0') stage.classList.add('no-3d');
  else if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1200 }); else setTimeout(start, 200);
}

document.querySelectorAll('[data-builder]').forEach(init);

/* seasonal blocks elsewhere on the page */
document.querySelectorAll('[data-season-name]').forEach(el => { el.textContent = SEASONS[SEASON].label; });
document.querySelectorAll('[data-season-list]').forEach(el => {
  el.innerHTML = SEASONS[SEASON].flavors.map(f =>
    '<li class="seasonal"><div class="seasonal-img"><img src="img/scoop-' + f.id + '.webp" alt="" width="200" height="200" loading="lazy"></div>' +
    '<div><h3>' + f.name + '</h3><p class="kind">' + (f.kind === 'sorbet' ? 'Sorbet · dairy-free' : 'Ice cream') + '</p><p>' + f.note + '</p></div></li>').join('');
});
document.querySelectorAll('[data-season]').forEach(el => { el.classList.toggle('now', el.dataset.season === SEASON); });
