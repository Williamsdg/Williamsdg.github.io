/* Clean Slate Junk Co. demo — page behaviour */
import { createJunkScene } from './junk3d.js?v=20261210a';
const D = window.CSJ;
const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches;

/* icons for the take cards (inline SVG, stroke style) */
const S = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = {
  couch: `<svg viewBox="0 0 48 48" ${S}><path d="M8 22V16a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v6"/><path d="M6 24a3 3 0 0 1 3 3v3h30v-3a3 3 0 0 1 6 0v9H3v-9a3 3 0 0 1 3-3z"/><path d="M9 36v4M39 36v4M24 30V12"/></svg>`,
  fridge: `<svg viewBox="0 0 48 48" ${S}><rect x="12" y="4" width="24" height="40" rx="3"/><path d="M12 19h24M31 10v5M31 24v9"/></svg>`,
  mattress: `<svg viewBox="0 0 48 48" ${S}><rect x="4" y="18" width="40" height="14" rx="4"/><path d="M4 25h40M12 18v14M24 18v14M36 18v14"/><path d="M8 36h32"/></svg>`,
  tv: `<svg viewBox="0 0 48 48" ${S}><rect x="5" y="10" width="38" height="26" rx="3"/><path d="M16 42h16M24 36v6M10 15h20"/></svg>`,
  leaf: `<svg viewBox="0 0 48 48" ${S}><path d="M8 40c0-16 10-28 32-30-2 22-14 32-30 32"/><path d="M8 40 30 18"/><path d="M18 30l8 1M22 26l1 7"/></svg>`,
  garage: `<svg viewBox="0 0 48 48" ${S}><path d="M4 22 24 8l20 14"/><path d="M8 20v22h32V20"/><path d="M14 42V26h20v16M14 31h20M14 36h20"/></svg>`,
  hammer: `<svg viewBox="0 0 48 48" ${S}><path d="M14 34 34 14"/><path d="M28 8l12 12-4 4-12-12z"/><path d="M9 39l5-5 4 4-5 5a2.8 2.8 0 0 1-4-4z"/><path d="M34 14l6-6"/></svg>`,
  hottub: `<svg viewBox="0 0 48 48" ${S}><path d="M6 22h36v8a10 10 0 0 1-10 10H16A10 10 0 0 1 6 30z"/><path d="M12 22c0-4 4-4 4-8M22 22c0-4 4-4 4-8M32 22c0-4 4-4 4-8"/><path d="M12 40v4M36 40v4"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.5L12 17.3 6.1 20.5l1.3-6.5L2.5 9.4l6.6-.8z"/></svg>`,
  flip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.7-5.6"/><path d="M18 3v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.6"/><path d="M6 21v-4h4"/></svg>`
};

/* ---------- nav ---------- */
const nav = $('#nav'), burger = $('#burger');
burger.addEventListener('click', () => { const open = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', open); });
$('#navLinks').addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });
$('#year').textContent = new Date().getFullYear();

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
const watch = () => document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));

/* ---------- demo dialog ---------- */
const dlg = $('#demo');
const DEMO = {
  call: ['Calling the yard', `On the real site this dials ${D.phone}. For the demo, the crew is imaginary and the phone is a 555 number.`],
  text: ['Text a photo', 'On the real site this opens your messages app with the yard number filled in. You send a photo, a dispatcher replies with a price range.'],
  email: ['Email the office', `On the real site this opens a new message to ${D.email}. The demo address is not real.`],
  book: ['Booking sent', 'On the real site this request lands in the operator console, the customer gets a text confirmation, and the crew calendar updates. Nothing is sent in the demo.']
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-demo]'); if (!b) return;
  const [h, p] = DEMO[b.dataset.demo] || DEMO.book; $('#demoH').textContent = h; $('#demoP').textContent = p; dlg.showModal();
});
$('#demoClose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- hero scene ---------- */
let hero = null, heroCount = 0;
(async () => {
  const canvas = $('#heroCanvas'); const hint = $('#heroHint');
  try {
    hero = await createJunkScene(canvas, {
      variant: 'rolloff', label: 'CLEAN SLATE', count: mobile ? 10 : 14, mobile, reducedMotion: reduced,
      offsetX: 0.35, maxItems: mobile ? 16 : 22,
      onLanded () { heroCount++; if (heroCount >= 3 && !mobile) hint.textContent = `${heroCount} things in the bin so far. Toss in another.`; }
    });
    window.__csjHero = hero;
    if (reduced) { heroCount = mobile ? 10 : 14; hint.textContent = 'Animation is off because your device prefers reduced motion.'; }
  } catch (err) {
    console.warn('3D hero unavailable, showing flat art', err);
    $('#hero').classList.add('no3d'); hint.hidden = true;
  }
})();
$('#tossBtn').addEventListener('click', () => {
  if (hero) hero.drop();
  else $('#hero').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
});

/* ---------- what we take ---------- */
const grid = $('#takeGrid');
grid.innerHTML = D.take.map((c, i) => `
  <button class="flip reveal" type="button" style="--tint:${c.tint};transition-delay:${(i % 4) * 0.07}s" aria-pressed="false" aria-label="${c.cat}. Press to see details.">
    <span class="flip-inner">
    <span class="flip-face flip-front">
      <span class="flip-icon">${ICONS[c.icon]}</span>
      <span class="flip-h">${c.cat}</span>
      <span class="flip-ex">${c.ex}</span>
      <span class="flip-tap" aria-hidden="true">${ICONS.flip}</span>
    </span>
    <span class="flip-face flip-back">
      <span class="flip-h">Also fine</span>
      <ul class="flip-list">${c.also.map(a => `<li>${a}</li>`).join('')}</ul>
      <span class="flip-not">${c.not}</span>
    </span>
    </span>
  </button>`).join('');
grid.addEventListener('click', e => {
  const f = e.target.closest('.flip'); if (!f) return;
  const on = f.classList.toggle('is-flipped'); f.setAttribute('aria-pressed', on);
  if (on && hero && !reduced) { const cat = D.take[[...grid.children].indexOf(f)]; if (cat) hero.drop(cat.item3d); }
});

/* ---------- lookup ---------- */
const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const hasWord = (q, k) => new RegExp(`(^| )${k.replace(/ /g, ' ')}(s|es)?( |$)`).test(q);
const LOAD_HINT = { furniture: 'a single-item or quarter-truck job', appliances: 'a single-item pickup', mattresses: 'a single-item pickup', electronics: 'a single-item pickup', yard: 'a quarter to half truck', cleanouts: 'a half truck and up', construction: 'priced by the load', bigstuff: 'a flat rate we confirm from a photo' };
function lookup (raw) {
  const q = norm(raw); if (!q) return null;
  for (const r of D.refuse) for (const k of r.k) if (hasWord(q, k)) return { kind: r.soft ? 'maybe' : 'no', head: r.soft ? `Up to four, yes.` : `That one we can't haul.`, body: r.why };
  for (const c of D.take) for (const k of [...c.yes].sort((a, b) => b.length - a.length)) if (hasWord(q, k)) return { kind: 'yes', head: `Yes, we take ${k.endsWith('s') ? k : k + 's'}.`, body: `That is ${LOAD_HINT[c.slug]}. It falls under ${c.cat.toLowerCase()}.` };
  return { kind: 'maybe', head: 'Probably, yes.', body: 'If two people can carry it and it is not a liquid or a chemical, it goes. Text us a photo and we will confirm the price in minutes.' };
}
const out = $('#lookupOut'), input = $('#lookupInput');
$('#lookupForm').addEventListener('submit', e => {
  e.preventDefault(); const r = lookup(input.value); if (!r) return;
  out.className = `lookup-out show ${r.kind}`; out.innerHTML = `${r.head}<small>${r.body}</small>`;
});
const ex = $('#lookupEx');
['couch', 'hot tub', 'paint cans', 'treadmill', 'old TV', 'tires'].forEach(w => { const b = document.createElement('button'); b.type = 'button'; b.textContent = w; b.addEventListener('click', () => { input.value = w; $('#lookupForm').requestSubmit(); }); ex.appendChild(b); });

/* ---------- how it works: truck scrubbed by scroll ---------- */
const truck = $('#truck'), track = $('.how-track'), how = $('#how');
let truckRaf = 0;
function moveTruck () {
  truckRaf = 0; if (mobile || reduced || !truck) return;
  const r = how.getBoundingClientRect(); const vh = innerHeight;
  const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.5)));
  const w = track.clientWidth - truck.clientWidth;
  truck.style.transform = `translateX(${(w * p).toFixed(1)}px)`;
  truck.querySelectorAll('.wheel').forEach(wh => { wh.style.transformOrigin = 'center'; wh.style.transformBox = 'fill-box'; wh.style.transform = `rotate(${(p * 1440).toFixed(0)}deg)`; });
}
addEventListener('scroll', () => { if (!truckRaf) truckRaf = requestAnimationFrame(moveTruck); }, { passive: true });
addEventListener('resize', moveTruck); moveTruck();

/* ---------- pricing: the 3D bed ---------- */
const slider = $('#loadSlider'), tierList = $('#tierList');
tierList.innerHTML = D.tiers.map((t, i) => `<li><button class="tier" type="button" data-i="${i}"><b>$${t.price}</b><span>${t.label}</span></button></li>`).join('');
let bed = null;
const BED_MAX = 16;
function applyTier (i, fromSlider) {
  const t = D.tiers[i]; if (!t) return;
  if (!fromSlider) slider.value = i;
  slider.style.setProperty('--fill', `${(i / 5) * 100}%`);
  $('#loadName').textContent = t.label; $('#bedBadge').textContent = t.label;
  $('#loadPrice').innerHTML = `$${t.price} <small>flat</small>`; $('#loadDesc').textContent = t.desc;
  $('#loadCta').href = `quote.html?load=${t.key}`;
  tierList.querySelectorAll('.tier').forEach(b => b.classList.toggle('is-on', +b.dataset.i === i));
  if (bed) bed.setCount(Math.max(1, Math.round(t.frac * BED_MAX)));
}
slider.addEventListener('input', () => applyTier(+slider.value, true));
tierList.addEventListener('click', e => { const b = e.target.closest('.tier'); if (b) applyTier(+b.dataset.i); });
(async () => {
  try {
    bed = await createJunkScene($('#bedCanvas'), { variant: 'truck', label: 'CLEAN SLATE', autoDrop: false, parallax: false, mobile, reducedMotion: reduced, maxItems: BED_MAX, interval: 110 });
    window.__csjBed = bed; applyTier(+slider.value, true);
  } catch (err) { console.warn('3D bed unavailable', err); $('.bed').style.display = 'none'; applyTier(+slider.value, true); }
})();
applyTier(+slider.value, true);

/* ---------- service area: isometric block map ---------- */
(function areaMap () {
  const names = D.areas; const W = 640, H = 420;
  const cells = [[2, 0], [3, 0], [1, 1], [2, 1], [4, 1], [0, 2], [1, 2], [3, 2], [4, 2], [2, 3], [1, 3], [3, 3]]; // grid slots, downtown first
  const iso = (gx, gy) => ({ x: W / 2 + (gx - gy) * 78 - 20, y: 70 + (gx + gy) * 44 });
  const blocks = names.map((n, i) => {
    const [gx, gy] = cells[i]; const { x, y } = iso(gx, gy); const h = i === 0 ? 46 : 18 + ((i * 7) % 4) * 7; const w = 60, d = 34;
    const fill = i === 0 ? '#ffa62b' : (i % 3 === 0 ? '#0f6e68' : i % 3 === 1 ? '#3f9c95' : '#7fbdb4');
    const top = `${x},${y - h} ${x + w},${y - h - d} ${x + 2 * w},${y - h} ${x + w},${y - h + d}`;
    const left = `${x},${y - h} ${x + w},${y - h + d} ${x + w},${y + d} ${x},${y}`;
    const right = `${x + w},${y - h + d} ${x + 2 * w},${y - h} ${x + 2 * w},${y} ${x + w},${y + d}`;
    const label = n.replace(' (downtown)', '');
    return `<g class="blk"><polygon points="${left}" fill="${fill}" opacity=".78"/><polygon points="${right}" fill="${fill}" opacity=".6"/><polygon points="${top}" fill="${fill}" stroke="#fff" stroke-width="1.5"/><text x="${x + w}" y="${y - h + 4}" text-anchor="middle" font-family="Figtree, system-ui, sans-serif" font-weight="700" font-size="${i === 0 ? 13 : 11.5}" fill="${i === 0 ? '#083d3a' : '#fff'}">${label}</text></g>`;
  });
  $('#areaMap').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Stylised map of Riverbend and its neighborhoods">
    <path d="M-10 300 C 120 250, 180 330, 330 290 S 540 230, 660 290" fill="none" stroke="#bfe3f2" stroke-width="34" stroke-linecap="round"/>
    <path d="M-10 300 C 120 250, 180 330, 330 290 S 540 230, 660 290" fill="none" stroke="#9fd3ea" stroke-width="4" stroke-dasharray="14 10" opacity=".7"/>
    <text x="14" y="278" font-family="Figtree, system-ui, sans-serif" font-size="12" font-weight="600" fill="#3e6663">Riverbend River</text>
    ${blocks.join('')}
    <g transform="translate(26 ${H - 56})"><rect width="118" height="40" rx="10" fill="#fff" stroke="#c4e2d9"/><rect x="10" y="12" width="14" height="14" rx="3" fill="#ffa62b"/><text x="32" y="25" font-family="Figtree, system-ui, sans-serif" font-size="11.5" font-weight="600" fill="#0b3b38">Harbor St. yard</text></g>
  </svg>`;
  $('#areaList').innerHTML = names.map(n => `<li>${ICONS.pin}${n}</li>`).join('');
})();

/* ---------- reviews ---------- */
$('#reviewGrid').innerHTML = D.reviews.map((r, i) => `
  <article class="review reveal" style="transition-delay:${i * 0.08}s">
    <div class="stars" aria-label="Five stars">${ICONS.star.repeat(5)}</div>
    <p class="review-q">${r.q}</p>
    <p class="review-who">${r.who}<span>${r.where}</span></p>
  </article>`).join('');

watch();
