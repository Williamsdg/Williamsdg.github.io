/* Fernhollow concept site — vanilla JS, no dependencies. Williams Digital. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.2,.7,.2,1)';

  /* image dimensions (w,h) for every local photo */
  var DIM = { 'hero': [1920, 1281], 'dusk-pool': [1600, 1067], 'kitchen': [1400, 934], 'pool-aerial': [1200, 674], 'pool-white': [1400, 934], 'pool-lagoon': [1200, 800], 'pool-steps': [1200, 801], 'pool-modern': [1400, 934], 'pool-plunge': [1200, 800], 'pool-formal': [1200, 803], 'pool-palms': [1400, 934], 'deck-dining': [1200, 801], 'shade-lounge': [1200, 800], 'spa-ring': [1200, 800], 'steps-bougainvillea': [1100, 1375], 'rose-path': [1400, 788], 'palm-path': [1200, 800], 'muhly': [900, 1350], 'live-oak': [1400, 935], 'oak-alley': [900, 1350], 'entry-lit': [1200, 801], 'house-dusk': [1400, 934], 'patio-dusk': [1200, 800], 'myrtle-walk': [900, 1359], 'pergola-night': [1400, 933], 'pergola-day': [1400, 933], 'pergola-glow': [1200, 800], 'wall-steps': [1200, 800], 'wall-terrace': [1200, 800], 'wall-house': [1200, 800], 'wall-lawn': [1200, 800], 'wall-curve': [1200, 801], 'paver-path': [1100, 1650], 'stone-detail': [1100, 1665], 'front-lawn': [1200, 801], 'bare-yard': [1400, 934], 'plain-lawn': [1400, 951], 'firepit-dusk': [1400, 934], 'string-b': [1100, 1650], 'fire-board': [1100, 1650], 'fire-bowl': [1200, 753], 'camellia': [1100, 1650], 'jungle': [900, 1350], 'evening-yard': [1200, 900], 'modern-dusk': [1200, 800], 'garden-bed': [1200, 800], 'terrace-autumn': [1200, 801], 'lawn-close': [1200, 675] };
  function img(name, alt, extra) {
    var d = DIM[name] || [1200, 800];
    return '<img src="img/' + name + '.webp" width="' + d[0] + '" height="' + d[1] + '" loading="lazy" decoding="async" alt="' + alt + '" ' + (extra || '') + ' onerror="this.hidden=true">';
  }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- hero headline split (re-run when the dashboard edits content) ---------- */
  function splitHeadline() {
    var h = $('.hero-h'); if (!h) return;
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', words.join(' '));
    h.innerHTML = words.map(function (w, i) {
      var inner = i === words.length - 1 ? '<em>' + esc(w) + '</em>' : esc(w);
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + inner + '</span></span>';
    }).join(' ');
    h.classList.add('split');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  splitHeadline();
  document.addEventListener('wd:content', function () {
    var h = $('.hero-h'); if (h && !h.querySelector('.w')) splitHeadline();
  });

  /* ---------- nav ---------- */
  var nav = $('#nav'), menu = $('#menu'), menuBtn = $('#menuBtn');
  function onScrollNav() { nav.classList.toggle('is-solid', window.scrollY > 40); }
  onScrollNav(); window.addEventListener('scroll', onScrollNav, { passive: true });
  function setMenu(open) {
    menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    $('.menu-txt', menuBtn).textContent = open ? 'Close' : 'Menu';
    document.documentElement.classList.toggle('menu-open', open);
    if (open) { var a = $('a', menu); if (a) a.focus(); }
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1120 && !menu.hidden) setMenu(false); });

  /* ---------- botanical fronds, drawn procedurally so no two are alike ---------- */
  $$('svg[data-frond]').forEach(function (svg, k) {
    var n = +svg.getAttribute('data-frond') || 10, r = rng(7 + k * 13), out = '';
    function stem(t) { var a = 1 - t; return [a * a * 100 + 2 * a * t * 58 + t * t * 112, a * a * 515 + 2 * a * t * 262 + t * t * 12]; }
    out += '<path pathLength="1" d="M100 515Q58 262 112 12"/>';
    for (var i = 0; i < n; i++) {
      var t = 0.12 + (i / (n - 1)) * 0.82, p = stem(t), q = stem(t + 0.02);
      var ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
      var len = (26 + 62 * Math.pow(Math.sin(Math.PI * (0.12 + t * 0.8)), 0.9)) * (0.9 + r() * 0.2);
      [-1, 1].forEach(function (side) {
        var a = ang + side * (1.15 + r() * 0.2);
        var ex = p[0] + Math.cos(a) * len, ey = p[1] + Math.sin(a) * len;
        var cx = p[0] + Math.cos(a - side * 0.5) * len * 0.55, cy = p[1] + Math.sin(a - side * 0.5) * len * 0.55;
        var bx = p[0] + Math.cos(a + side * 0.42) * len * 0.5, by = p[1] + Math.sin(a + side * 0.42) * len * 0.5;
        out += '<path pathLength="1" style="transition-delay:' + (300 + i * 110) + 'ms" d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'Q' + bx.toFixed(1) + ' ' + by.toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + '"/>';
      });
    }
    svg.innerHTML = out;
  });

  /* ---------- reveal (arches unveil, fronds draw). Class is added here, so no JS = fully visible ---------- */
  var revealEls = $$('.intro .arch, .consult-img, .season-main');
  revealEls.forEach(function (el) { el.classList.add('rv'); });
  var toWatch = revealEls.concat($$('.frond'));
  if ('IntersectionObserver' in window && !reduce) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    toWatch.forEach(function (el) { rio.observe(el); });
    setTimeout(function () { toWatch.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight) el.classList.add('in'); }); }, 1200);
  } else { toWatch.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- parallax: desktop pointers only, off for reduced motion and touch ---------- */
  var canParallax = !reduce && window.matchMedia('(hover:hover) and (pointer:fine) and (min-width:860px)').matches;
  if (canParallax) {
    var pEls = $$('[data-parallax]').map(function (el) { return { el: el, f: parseFloat(el.getAttribute('data-parallax')) }; });
    var ticking = false;
    var runP = function () {
      ticking = false; var vh = window.innerHeight;
      pEls.forEach(function (o) {
        var r = o.el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var off = (r.top + r.height / 2 - vh / 2) * o.f;
        o.el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(runP); } }, { passive: true });
    runP();
  }

  /* ---------- shared overlay: lightbox + fullscreen transformations ---------- */
  var ov = $('#ov'), ovStage = $('#ovStage'), ovCap = $('#ovCap'), ovCount = $('#ovCount');
  var ovState = null, ovOpener = null;
  function ovRender() {
    var it = ovState.items[ovState.i];
    ovStage.innerHTML = '';
    if (ovState.mode === 'ba') {
      var b = makeBA(it, true); ovStage.appendChild(b);
      ovCap.innerHTML = '<b>' + it.title + '</b><span>' + it.where + '. ' + it.text + '</span><span class="tag">Illustrative before / after</span>';
      ov.setAttribute('aria-label', 'Fullscreen transformation: ' + it.title);
      setTimeout(function () { var rg = $('input', b); if (rg) rg.focus({ preventScroll: true }); }, 30);
    } else {
      ovStage.innerHTML = img(it.img, it.alt, 'loading="eager"').replace('loading="lazy" ', '');
      ovCap.innerHTML = '<b>' + it.title + '</b><span>' + it.text + '</span>' + (it.tag ? '<span class="tag">' + it.tag + '</span>' : '');
      ov.setAttribute('aria-label', 'Photo viewer: ' + it.title);
    }
    ovCount.textContent = (ovState.i + 1) + ' of ' + ovState.items.length;
    var many = ovState.items.length > 1; $('#ovPrev').hidden = !many; $('#ovNext').hidden = !many;
  }
  function ovOpen(mode, items, i, opener) {
    ovState = { mode: mode, items: items, i: i }; ovOpener = opener || document.activeElement;
    ov.hidden = false; document.documentElement.classList.add('ov-open');
    ovRender(); if (mode !== 'ba') $('#ovClose').focus();
  }
  function ovClose() {
    if (ov.hidden) return;
    ov.hidden = true; ovStage.innerHTML = ''; document.documentElement.classList.remove('ov-open');
    if (ovOpener && ovOpener.focus) ovOpener.focus({ preventScroll: true });
    ovState = null;
  }
  function ovStep(d) { if (!ovState) return; var n = ovState.items.length; ovState.i = (ovState.i + d + n) % n; ovRender(); }
  $('#ovClose').addEventListener('click', ovClose);
  $('#ovPrev').addEventListener('click', function () { ovStep(-1); });
  $('#ovNext').addEventListener('click', function () { ovStep(1); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!ov.hidden) { ovClose(); return; } if (!menu.hidden) { setMenu(false); menuBtn.focus(); } return; }
    if (ov.hidden) return;
    var onRange = document.activeElement && document.activeElement.type === 'range';
    if (ovState.mode === 'ba') {
      if (e.key === 'PageDown') { e.preventDefault(); ovStep(1); } else if (e.key === 'PageUp') { e.preventDefault(); ovStep(-1); }
    } else if (!onRange) {
      if (e.key === 'ArrowRight') ovStep(1); else if (e.key === 'ArrowLeft') ovStep(-1);
    }
    if (e.key === 'Tab') {
      var f = $$('button:not([hidden]), input', ov).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!ov.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  });
  var tsx = null;
  ovStage.addEventListener('touchstart', function (e) { tsx = ovState && ovState.mode !== 'ba' ? e.touches[0].clientX : null; }, { passive: true });
  ovStage.addEventListener('touchend', function (e) {
    if (tsx == null) return; var dx = e.changedTouches[0].clientX - tsx; tsx = null;
    if (Math.abs(dx) > 50) ovStep(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ---------- portfolio ---------- */
  var CATS = { pools: 'Pools & patios', kitchens: 'Outdoor kitchens', planting: 'Planting & gardens', lighting: 'Lighting', walls: 'Walls & hardscape' };
  var WORK = [
    { img: 'pool-aerial', cat: 'pools', title: 'Sweetbay Court', place: 'Fairhope', cls: 'wide', alt: 'Aerial view of a freeform pool, flagstone terraces and dense planting behind a house', text: 'A lagoon-edge pool tucked into existing canopy, with a dining terrace above and a fire terrace below, linked by one sweeping flagstone path.' },
    { img: 'steps-bougainvillea', cat: 'planting', title: 'Bougainvillea steps', place: 'Point Clear', cls: 'tall', alt: 'Pale limestone steps curving between bougainvillea, groundcover and terracotta pots', text: 'A four-foot drop to the bay lawn became a planted stair: dry-laid limestone treads, creeping juniper and bougainvillea trained up cedar posts.' },
    { img: 'kitchen', cat: 'kitchens', title: 'Travertine kitchen court', place: 'Spanish Fort', alt: 'Outdoor kitchen with built-in grill under a pergola on a travertine patio', text: 'Grill, fridge and a raised bar under a steel-and-timber pergola, on French-pattern travertine that stays cool through August.', pos: '80% 50%' },
    { img: 'entry-lit', cat: 'lighting', title: 'Front walk at dusk', place: 'Daphne', alt: 'A stone and timber entry at dusk, warmly lit with uplights on the stonework and planting', text: 'Eleven brass fixtures, none of them visible from the street. Stone is grazed, steps are marked and the door glows.' },
    { img: 'wall-steps', cat: 'walls', title: 'Fieldstone terraces', place: 'Spanish Fort', alt: 'Curving fieldstone retaining walls with clipped hedges and stone steps', text: 'Two curving gravity walls turned an unmowable bank into a stair and two planted terraces. Drains behind every course.' },
    { img: 'paver-path', cat: 'walls', title: 'Side-yard bluestone run', place: 'Daphne', cls: 'tall', alt: 'A narrow side yard paved in large stone slabs with a river rock drainage strip along a cedar fence', text: 'The forgotten side yard: full-range bluestone on a drained base, a river rock strip to carry roof water and a new cedar fence.' },
    { img: 'pool-lagoon', cat: 'pools', title: 'Shade-sail pool terrace', place: 'Orange Beach', alt: 'A freeform pool on a stamped stone terrace with white shade sails and palms', text: 'A canal-side pool terrace built for full sun: tensioned shade sails, sabal palms and a spa ringed in ledgestone.' },
    { img: 'myrtle-walk', cat: 'lighting', title: 'Crape myrtle walk', place: 'Fairhope', cls: 'tall', alt: 'A brick walk under an arching allee of crape myrtles with uplights at their trunks', text: 'An old brick walk relaid on a proper base, with a single uplight at each crape myrtle trunk. It reads as lanterns from the porch.' },
    { img: 'deck-dining', cat: 'kitchens', title: 'Dining pergola', place: 'Point Clear', alt: 'A long dining table on a timber deck framed by a dark steel pergola', text: 'A twelve-seat table on an ipe deck, framed in powder-coated steel so vines have something to climb and the breeze still gets through.' },
    { img: 'rose-path', cat: 'planting', title: 'The long border', place: 'Fairhope', cls: 'wide', alt: 'A straight garden path edged in clipped box with flowering shrubs either side', text: 'Clipped boxwood holds the line, sasanqua camellias and shrub roses do the talking, and a crushed-brick path stays dry after rain.' },
    { img: 'pool-steps', cat: 'pools', title: 'Stepping-stone lawn', place: 'Daphne', alt: 'Square stepping pads set in lawn leading to a rectangular pool with a timber deck', text: 'Limestone pads floated in zoysia lead to a lap pool and an ipe deck. Mowing takes eleven minutes.' },
    { img: 'wall-curve', cat: 'walls', title: 'Curved seat wall', place: 'Fairhope', alt: 'A sweeping lawn with a curved terrace wall and bench below a brick house', text: 'A low curved wall catches the lawn, hides a French drain and doubles as seating for forty at a graduation party.' },
    { img: 'dusk-pool', cat: 'lighting', title: 'Pool court after dark', place: 'Point Clear', alt: 'A pool at dusk with the house, terrace and steps softly lit', text: 'Pool, steps and the far planting are each on their own dimmer. The water does most of the work.' },
    { img: 'live-oak', cat: 'planting', title: 'Under the live oak', place: 'Daphne', alt: 'A huge live oak draped in Spanish moss shading a lawn', text: 'A shade lawn rebuilt around a 150-year-old oak: no trenching in the root zone, ferns and cast iron plant where grass gave up.' },
    { img: 'shade-lounge', cat: 'kitchens', title: 'Poolside bar run', place: 'Orange Beach', alt: 'Loungers, a bar-height table and shade sails beside a pool', text: 'A bar-height counter and prep kitchen under the house, facing the pool, with everything rated for salt air.' },
    { img: 'pool-formal', cat: 'pools', title: 'The formal pool', place: 'Fairhope', alt: 'A symmetrical pool with planters at its corners and a row of clipped evergreens', text: 'A T-shaped pool on the centre line of the house, brick coping to match, and a clipped screen that makes the neighbours disappear.' }
  ];
  var grid = $('#workGrid'), curFilter = 'all';
  grid.innerHTML = WORK.map(function (w, i) {
    return '<button type="button" class="wk ' + (w.cls || '') + '" data-cat="' + w.cat + '" data-i="' + i + '" aria-label="' + w.title + ', ' + w.place + '. ' + CATS[w.cat] + '. Open project notes">' +
      img(w.img, w.alt, w.pos ? 'style="object-position:' + w.pos + '"' : '') +
      '<span class="wk-kind">' + CATS[w.cat] + '</span><span class="wk-cap"><b>' + w.title + '</b><span>' + w.place + '</span></span></button>';
  }).join('');
  $$('#filters .chip').forEach(function (c) {
    var f = c.dataset.f; $('span', c).textContent = f === 'all' ? WORK.length : WORK.filter(function (w) { return w.cat === f; }).length;
    c.addEventListener('click', function () { applyFilter(f); });
  });
  function applyFilter(f) {
    if (f === curFilter) return; curFilter = f;
    $$('#filters .chip').forEach(function (c) { var on = c.dataset.f === f; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
    var items = $$('.wk', grid), first = new Map();
    items.forEach(function (el) { first.set(el, el.getBoundingClientRect()); });
    items.forEach(function (el) { el.classList.toggle('is-out', !(f === 'all' || el.dataset.cat === f)); });
    grid.scrollLeft = 0;
    var shown = 0;
    items.forEach(function (el) {
      if (el.classList.contains('is-out')) return; shown++;
      if (reduce || !el.animate) return;
      var a = first.get(el), b = el.getBoundingClientRect();
      if (!a.width) { el.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: EASE, delay: 80 }); return; }
      var dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(a.width - b.width) < 1) return;
      el.animate([{ transformOrigin: '0 0', transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')' }, { transformOrigin: '0 0', transform: 'none' }], { duration: 620, easing: EASE });
    });
    $('#workStatus').textContent = 'Showing ' + shown + ' ' + (f === 'all' ? 'projects' : CATS[f].toLowerCase() + ' projects');
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.wk'); if (!b) return;
    var vis = $$('.wk:not(.is-out)', grid), list = vis.map(function (el) { var w = WORK[+el.dataset.i]; return { img: w.img, alt: w.alt, title: w.title + ', ' + w.place, text: w.text, tag: 'Sample project' }; });
    ovOpen('lightbox', list, vis.indexOf(b), b);
  });

  /* ---------- services tabs ---------- */
  var tabs = $$('.svc-tab'), panels = $$('.svc-panel');
  function setSvc(i, focus) {
    tabs.forEach(function (t, k) { var on = k === i; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    panels.forEach(function (p, k) { p.hidden = k !== i; p.classList.toggle('is-on', k === i); });
    if (focus) tabs[i].focus();
    if (tabs[i].scrollIntoView && window.innerWidth < 1200) { var tl = tabs[i].parentElement; tl.scrollTo({ left: tabs[i].offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' }); }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setSvc(i); });
    t.addEventListener('keydown', function (e) {
      var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
      if (e.key === 'Home') { e.preventDefault(); setSvc(0, true); } else if (e.key === 'End') { e.preventDefault(); setSvc(tabs.length - 1, true); }
      else if (d) { e.preventDefault(); setSvc((i + d + tabs.length) % tabs.length, true); }
    });
  });

  /* ---------- process: scroll-driven plan ---------- */
  var proc = $('#proc'), steps = $$('.proc-step');
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target.dataset.step; proc.dataset.step = n;
        steps.forEach(function (s) { s.classList.toggle('is-on', s === e.target); });
      });
    }, { rootMargin: '-48% 0px -48% 0px', threshold: 0 });
    steps.forEach(function (s) { pio.observe(s); });
    steps[0].classList.add('is-on');
  } else { proc.dataset.step = '5'; steps.forEach(function (s) { s.classList.add('is-on'); }); }

  /* ---------- before / after ---------- */
  var TRANS = [
    { id: 'lot', title: 'From builder\'s lot to pool court', where: 'Fairhope, sample project', before: 'bare-yard', after: 'pool-white', bAlt: 'A bare dirt back yard behind a new white house with a wooden fence', aAlt: 'A freeform stone-edged pool and planted terrace behind a white house', text: 'A new-build lot with red clay, a fence and nothing else. We regraded so storm water leaves by the side yard, set a freeform pool where the kitchen window looks out, and wrapped it in a dry-laid stone terrace with a planted bank behind.', scope: ['Regrading and drains', 'Gunite pool', 'Flagstone terrace', 'Screen planting'], short: 'Bare lot to pool court', labels: ['Before', 'After'] },
    { id: 'night', title: 'The same terrace, after dark', where: 'Daphne, sample project', before: 'pergola-day', after: 'pergola-night', bAlt: 'A timber pergola with built-in benches around a stone fire pit in daylight', aAlt: 'The same pergola at night with warm festoon lights along the rafters', text: 'Lighting is the cheapest square footage you can add. Warm festoon lamps under the cypress pergola, a soft wash across the stacked-stone fire pit and nothing aimed at the neighbours.', scope: ['Low-voltage lighting', 'Dimmable zones', 'Cypress pergola', 'Stone fire pit'], short: 'Daylight to after dark', labels: ['Daylight', 'After dark'], pos: '72% 50%' },
    { id: 'lawn', title: 'A lawn with nowhere to go, solved', where: 'Spanish Fort, sample project', before: 'plain-lawn', after: 'pool-modern', bAlt: 'A plain mown lawn behind a house with a covered porch', aAlt: 'A long rectangular pool with a timber deck and stepping pads set in lawn', text: 'Good grass and a covered porch, but no reason to step off it. A lap pool on the porch axis, an ipe deck and limestone pads set into zoysia turned a view into a destination.', scope: ['Lap pool', 'Ipe deck', 'Limestone stepping pads', 'Zoysia lawn'], short: 'Empty lawn to lap pool', labels: ['Before', 'After'] }
  ];
  function makeBA(t, big) {
    var d = document.createElement('div'); d.className = 'ba'; d.style.setProperty('--p', '50%');
    var pos = t.pos ? 'style="object-position:' + t.pos + '"' : '';
    d.innerHTML = img(t.after, t.aAlt, pos + (big ? ' data-big' : '')) + img(t.before, t.bAlt, 'class="ba-b" ' + pos) +
      '<span class="ba-lab l">' + t.labels[0] + '</span><span class="ba-lab r">' + t.labels[1] + '</span>' +
      '<input type="range" min="0" max="100" value="50" step="1" aria-label="' + t.title + ': drag to compare ' + t.labels[0].toLowerCase() + ' and ' + t.labels[1].toLowerCase() + '" aria-valuetext="Half ' + t.labels[0].toLowerCase() + ', half ' + t.labels[1].toLowerCase() + '">' +
      '<span class="ba-handle" aria-hidden="true"></span>';
    if (big) $$('img', d).forEach(function (i) { i.loading = 'eager'; });
    var rg = $('input', d);
    function set(v) { d.style.setProperty('--p', v + '%'); rg.setAttribute('aria-valuetext', v + '% ' + t.labels[0].toLowerCase() + ', ' + (100 - v) + '% ' + t.labels[1].toLowerCase()); }
    rg.addEventListener('input', function () { d.dataset.touched = '1'; set(+rg.value); });
    d._set = function (v) { rg.value = v; set(Math.round(v)); };
    /* exact pointer and touch dragging; the range input stays for keyboard and screen readers */
    var drag = false;
    function at(e) { var r = d.getBoundingClientRect(); var v = Math.max(0, Math.min(100, Math.round((e.clientX - r.left) / r.width * 100))); d.dataset.touched = '1'; rg.value = v; set(v); }
    d.addEventListener('pointerdown', function (e) { if (e.button) return; drag = true; try { d.setPointerCapture(e.pointerId); } catch (err) { } at(e); });
    d.addEventListener('pointermove', function (e) { if (drag) at(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { d.addEventListener(n, function () { drag = false; }); });
    return d;
  }
  var baMain = $('#baMain'), baPicks = $('#baPicks'), baCur = 0, baNudged = false;
  function nudge(ba) {
    if (reduce || baNudged) return; baNudged = true;
    var t0 = performance.now();
    (function f(now) {
      if (ba.dataset.touched) return;
      var k = Math.min(1, (now - t0) / 1800);
      ba._set(50 + Math.sin(k * Math.PI * 2) * 16 * (1 - k * 0.3));
      if (k < 1) requestAnimationFrame(f); else ba._set(50);
    })(t0);
  }
  function showBA(i) {
    baCur = i; var t = TRANS[i];
    baMain.innerHTML = '';
    var ba = makeBA(t);
    var info = document.createElement('div'); info.className = 'ba-info';
    info.innerHTML = '<p class="where">' + t.where + '</p><h3>' + t.title + '</h3><p>' + t.text + '</p><ul>' + t.scope.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
      '<button type="button" class="btn btn-copper" id="baFull"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>View full screen</button>';
    baMain.appendChild(ba); baMain.appendChild(info);
    $('#baFull', info).addEventListener('click', function (e) { ovOpen('ba', TRANS, baCur, e.currentTarget); });
    $$('.ba-pick', baPicks).forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
    return ba;
  }
  baPicks.innerHTML = TRANS.map(function (t, i) {
    return '<button type="button" class="ba-pick" data-i="' + i + '" aria-pressed="false"><span class="th">' + img(t.after, '', t.pos ? 'style="object-position:' + t.pos + '"' : '') + '</span><span>' + t.short + '<small>' + t.where.split(',')[0] + '</small></span></button>';
  }).join('');
  baPicks.addEventListener('click', function (e) { var b = e.target.closest('.ba-pick'); if (b) showBA(+b.dataset.i); });
  var firstBA = showBA(0);
  if ('IntersectionObserver' in window) {
    var bio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { nudge($('.ba', baMain)); bio.disconnect(); } }); }, { threshold: 0.5 });
    bio.observe(firstBA);
  }

  /* ---------- materials ---------- */
  function swatch(kind) {
    var r = rng(kind.length * 97 + kind.charCodeAt(0)), s = '', i, x, y;
    var open = '<svg viewBox="0 0 300 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
    if (kind === 'travertine') {
      s += '<rect width="300" height="240" fill="#EDE4D0"/>';
      for (i = 0; i < 26; i++) { y = r() * 240; s += '<path d="M0 ' + y.toFixed(0) + 'c60 ' + (r() * 10 - 5).toFixed(0) + ' 140 ' + (r() * 12 - 6).toFixed(0) + ' 300 ' + (r() * 8 - 4).toFixed(0) + '" stroke="#D5C5A6" stroke-width="' + (0.6 + r() * 2).toFixed(1) + '" fill="none" opacity="' + (0.3 + r() * 0.5).toFixed(2) + '"/>'; }
      for (i = 0; i < 60; i++) s += '<ellipse cx="' + (r() * 300).toFixed(0) + '" cy="' + (r() * 240).toFixed(0) + '" rx="' + (1 + r() * 3).toFixed(1) + '" ry="' + (0.6 + r()).toFixed(1) + '" fill="#C9B894" opacity=".55"/>';
      s += '<path d="M0 80h300M0 160h180M180 80v160M90 0v80M230 0v80M60 160v80" stroke="#F9F4E8" stroke-width="3" fill="none"/>';
    } else if (kind === 'bluestone') {
      var cols = ['#70808C', '#7F8E97', '#63727E', '#8A979C', '#5A6976', '#76858B'];
      s += '<rect width="300" height="240" fill="#E9E2D2"/>';
      [[0, 0, 96, 70], [100, 0, 120, 110], [224, 0, 76, 60], [0, 74, 96, 96], [224, 64, 76, 106], [100, 114, 60, 126], [164, 114, 56, 56], [0, 174, 96, 66], [164, 174, 136, 66]].forEach(function (b, k) { s += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="3" fill="' + cols[k % 6] + '"/>'; });
      for (i = 0; i < 40; i++) s += '<path d="M' + (r() * 300).toFixed(0) + ' ' + (r() * 240).toFixed(0) + 'l' + (10 + r() * 30).toFixed(0) + ' ' + (r() * 6 - 3).toFixed(0) + '" stroke="#fff" opacity=".1" stroke-width="2"/>';
    } else if (kind === 'brick') {
      var bc = ['#A8553A', '#B56A4B', '#8F4630', '#9C5038', '#BD7A5C'];
      s += '<rect width="300" height="240" fill="#D8CBB0"/><g transform="rotate(45 150 120) translate(-90 -110)">';
      for (y = 0; y < 12; y++) for (x = 0; x < 12; x++) { var hx = x * 44 + (y % 2) * 22, hy = y * 44; s += '<rect x="' + hx + '" y="' + hy + '" width="40" height="18" rx="1.5" fill="' + bc[Math.floor(r() * 5)] + '"/><rect x="' + (hx + 22) + '" y="' + (hy + 22) + '" width="18" height="40" rx="1.5" fill="' + bc[Math.floor(r() * 5)] + '" transform="translate(-22 -22) translate(22 0)"/>'; }
      s += '</g>';
    } else if (kind === 'ipe') {
      var wc = ['#7A5236', '#8A6040', '#6B4630', '#80583A', '#93684A'];
      for (i = 0; i < 8; i++) { s += '<rect x="0" y="' + (i * 30) + '" width="300" height="28" fill="' + wc[Math.floor(r() * 5)] + '"/>'; for (x = 0; x < 5; x++) s += '<path d="M' + (r() * 260).toFixed(0) + ' ' + (i * 30 + 4 + r() * 20).toFixed(0) + 'c30 -3 60 3 ' + (60 + r() * 80).toFixed(0) + ' 0" stroke="#4E3322" stroke-width=".8" fill="none" opacity=".5"/>'; }
      s = '<rect width="300" height="240" fill="#3C281B"/>' + s;
    } else if (kind === 'shell' || kind === 'gravel') {
      var pc = kind === 'shell' ? ['#FFFFFF', '#F1EADB', '#DDD1BA', '#CFC2A8', '#E8DFCC'] : ['#8F8A7E', '#A39C8C', '#B7AE9B', '#77736A', '#C7BDA8', '#9B8C78'];
      s += '<rect width="300" height="240" fill="' + (kind === 'shell' ? '#E6DCC8' : '#6E6A60') + '"/>';
      var n = kind === 'shell' ? 520 : 240;
      for (i = 0; i < n; i++) { var rx = kind === 'shell' ? 2 + r() * 5 : 6 + r() * 9; s += '<ellipse cx="' + (r() * 300).toFixed(0) + '" cy="' + (r() * 240).toFixed(0) + '" rx="' + rx.toFixed(1) + '" ry="' + (rx * (0.5 + r() * 0.4)).toFixed(1) + '" fill="' + pc[Math.floor(r() * pc.length)] + '" transform="rotate(' + (r() * 180).toFixed(0) + ' ' + (r() * 300).toFixed(0) + ' ' + (r() * 240).toFixed(0) + ')"/>'; }
    } else if (kind === 'sun') {
      s += '<rect width="300" height="240" fill="#E9E0C9"/>';
      for (i = 0; i < 17; i++) { var a = -Math.PI + (i / 16) * Math.PI; s += '<path d="M92 236Q' + (92 + Math.cos(a) * 60).toFixed(0) + ' ' + (150 + Math.sin(a) * 50).toFixed(0) + ' ' + (92 + Math.cos(a) * 128).toFixed(0) + ' ' + (190 + Math.sin(a) * 150).toFixed(0) + '" stroke="#3F6B4C" stroke-width="3.4" fill="none" stroke-linecap="round"/>'; }
      for (i = 0; i < 46; i++) { x = 190 + r() * 110; s += '<path d="M' + (236 + r() * 20 - 10).toFixed(0) + ' 240Q' + (x - 20).toFixed(0) + ' ' + (150 + r() * 30).toFixed(0) + ' ' + x.toFixed(0) + ' ' + (60 + r() * 70).toFixed(0) + '" stroke="' + (i % 3 ? '#D58FA8' : '#6F8F4E') + '" stroke-width="' + (i % 3 ? 1.2 : 2) + '" fill="none" opacity=".9"/>'; }
    } else {
      s += '<rect width="300" height="240" fill="#22402F"/>';
      [[60, 250, -22], [150, 260, 4], [236, 250, 24]].forEach(function (f) {
        s += '<g transform="translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[2] + ')" stroke="#7FA882" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M0 0V-190"/>';
        for (i = 0; i < 12; i++) { var yy = -24 - i * 14, L = 44 - i * 3; s += '<path d="M0 ' + yy + 'q' + (L * 0.5) + ' -16 ' + L + ' -8M0 ' + yy + 'q' + (-L * 0.5) + ' -16 ' + (-L) + ' -8"/>'; }
        s += '</g>';
      });
      [[104, 70, 20], [206, 110, 16], [40, 120, 13]].forEach(function (c) { s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#C4476A"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (c[2] * 0.6) + '" fill="#D96D8B"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (c[2] * 0.22) + '" fill="#F2C94C"/>'; });
    }
    return open + s + '</svg>';
  }
  var MATS = [
    { id: 'travertine', name: 'Ivory travertine', kind: 'Pool decks and terraces', hook: 'Stays cool at noon', text: 'French-pattern travertine, tumbled so it grips when wet. The pale stone reflects heat, which is why you can cross it barefoot in July.', props: [['Underfoot in July', 'Cool'], ['Salt and chlorine', 'Excellent'], ['Upkeep', 'Seal every 2 to 3 years']] },
    { id: 'bluestone', name: 'Full-range bluestone', kind: 'Walks, steps and wall caps', hook: 'The colour of a storm over the bay', text: 'Dense sandstone in blues, greys and rust. Thermal-finished treads for steps, natural cleft for garden paths. Happiest in part shade.', props: [['Underfoot in July', 'Warm in full sun'], ['Slip resistance', 'Very good'], ['Upkeep', 'Almost none']] },
    { id: 'brick', name: 'Old Mobile brick', kind: 'Paths, edging and courtyards', hook: 'Looks a century old on day one', text: 'Reclaimed and wood-mould clay pavers laid in herringbone on a sand bed, so rain drains through the joints and roots can breathe.', props: [['Character', 'Softens with age'], ['Drainage', 'Permeable joints'], ['Upkeep', 'Re-sand now and then']] },
    { id: 'ipe', name: 'Ipe and cypress', kind: 'Decks, pergolas and benches', hook: 'Hardwood that shrugs off humidity', text: 'Ipe for anything you walk on, sinker cypress for anything overhead. Hidden fasteners, stainless hardware, and it silvers gracefully if you let it.', props: [['Lifespan', '25 years and up'], ['Splinters', 'Next to none'], ['Upkeep', 'Oil yearly, or let it silver']] },
    { id: 'shell', name: 'Crushed oyster shell', kind: 'Drives, paths and fire pit courts', hook: 'The Gulf Coast original', text: 'Bright, crunchy and fully permeable. It packs down firm, glows under moonlight and tells you when someone is coming up the path.', props: [['Drainage', 'Fully permeable'], ['Barefoot', 'Sandals advised'], ['Upkeep', 'Top up every few years']] },
    { id: 'gravel', name: 'River rock and pea gravel', kind: 'Drain strips and dry creek beds', hook: 'Where the summer rain goes', text: 'Rounded stone in three sizes turns a drainage problem into a garden feature: a dry creek that runs for an hour after a storm and looks good the rest of the year.', props: [['Handles', 'Three inches an hour'], ['Weeds', 'Fabric underlay'], ['Upkeep', 'Rake after big storms']] },
    { id: 'sun', name: 'Coastal sun palette', kind: 'Planting for salt, wind and heat', hook: 'Sabal palm, pink muhly, yaupon', text: 'Sabal palm, pink muhly grass, yaupon holly, dwarf palmetto, lantana and sea oats near the dune line. Tough, salt-tolerant and at its best in October.', props: [['Salt tolerance', 'High'], ['Water once settled', 'Low'], ['Peak', 'September to November']] },
    { id: 'shade', name: 'Under-the-oaks palette', kind: 'Planting for dry shade', hook: 'Camellia, azalea, holly fern', text: 'Camellias and native azaleas for bloom, holly fern, cast iron plant and oakleaf hydrangea for texture. Planted in pockets so no oak root is cut.', props: [['Light', 'Dappled shade'], ['Root competition', 'Tolerant'], ['Peak', 'December to April']] }
  ];
  var picked = [];
  var matGrid = $('#matGrid');
  matGrid.innerHTML = MATS.map(function (m) {
    return '<div class="mat" data-id="' + m.id + '"><div class="mat-in">' +
      '<button type="button" class="mat-front" aria-expanded="false" aria-label="' + m.name + ', ' + m.kind + '. Turn card over for details"><span class="mat-sw">' + swatch(m.id) + '</span><span class="mat-pick">In your brief</span><span class="mat-meta"><b>' + m.name + '</b><span>' + m.kind + '</span><i>' + m.hook + '</i></span></button>' +
      '<div class="mat-back" inert><h3>' + m.name + '</h3><p>' + m.text + '</p><dl>' + m.props.map(function (p) { return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="mat-btns"><button type="button" class="btn mat-add" aria-pressed="false">Add to my brief</button><button type="button" class="mat-turn">Turn back</button></div></div></div></div>';
  }).join('');
  function flip(card, on) {
    card.classList.toggle('is-flipped', on);
    var f = $('.mat-front', card), b = $('.mat-back', card);
    f.setAttribute('aria-expanded', String(on));
    if (on) { b.removeAttribute('inert'); f.setAttribute('inert', ''); $('.mat-add', card).focus({ preventScroll: true }); }
    else { f.removeAttribute('inert'); b.setAttribute('inert', ''); f.focus({ preventScroll: true }); }
  }
  function matCount() {
    var n = picked.length;
    $('#matCount').textContent = n ? n + (n === 1 ? ' material' : ' materials') + ' in your brief: ' + picked.map(function (id) { return MATS.filter(function (m) { return m.id === id; })[0].name; }).join(', ') : 'Nothing in your brief yet';
  }
  matGrid.addEventListener('click', function (e) {
    var card = e.target.closest('.mat'); if (!card) return;
    if (e.target.closest('.mat-front')) { $$('.mat.is-flipped', matGrid).forEach(function (c) { if (c !== card) { c.classList.remove('is-flipped'); $('.mat-front', c).removeAttribute('inert'); $('.mat-front', c).setAttribute('aria-expanded', 'false'); $('.mat-back', c).setAttribute('inert', ''); } }); flip(card, true); }
    else if (e.target.closest('.mat-turn')) flip(card, false);
    else if (e.target.closest('.mat-add')) {
      var id = card.dataset.id, k = picked.indexOf(id), btn = $('.mat-add', card);
      if (k > -1) picked.splice(k, 1); else picked.push(id);
      var on = k === -1; card.classList.toggle('is-picked', on); btn.setAttribute('aria-pressed', String(on)); btn.textContent = on ? 'Added. Remove from brief' : 'Add to my brief';
      matCount(); if (!$('#briefWrap').hidden) renderBrief(false);
    }
  });

  /* ---------- seasons ---------- */
  var SEASONS = {
    spring: { months: 'March to May', title: 'Azaleas, new sod and the last easy digging weather', body: 'The soil is warm, the rain is regular and everything you plant now roots in before the heat arrives. It is also when everyone else calls, so crews book out fast.', list: ['Lay St. Augustine or zoysia sod after the last frost, usually mid-March', 'Install lighting while beds are open and easy to trench', 'Lock in a pool start to be swimming by July'], bloom: 'In bloom: native azalea, Confederate jasmine, Louisiana iris', img: 'rose-path', alt: 'A garden path between clipped hedges and shrubs in spring flower', img2: 'steps-bougainvillea', alt2: 'Stone steps through bougainvillea in flower', topic: 'Planting and garden design' },
    summer: { months: 'June to August', title: 'Pool season, and storm season', body: 'Afternoon downpours show you exactly where your yard holds water. Walk it with us after a storm, then design through the heat so we can build the moment it breaks.', list: ['Have drains, dry wells and gutters checked before the tropics wake up', 'Add shade where you actually sit: sails, pergolas and palms', 'Start design now for a fall build'], bloom: 'In bloom: crape myrtle, hibiscus, plumbago', img: 'pool-palms', alt: 'A pool terrace surrounded by tall palms in full summer sun', img2: 'jungle', alt2: 'Dense tropical foliage and palms', topic: 'Pool and patio' },
    fall: { months: 'September to November', title: 'Football, fire pits and the best planting weather of the year', body: 'Ask any Gulf Coast gardener: fall is the real spring. Warm soil, cooler air, and trees planted now are a full year ahead of the ones planted in April.', list: ['Plant trees, palms and shrubs while the soil is still warm', 'Finish the outdoor kitchen before the Iron Bowl', 'Build the fire pit court for the first cool Friday night'], bloom: 'In bloom: pink muhly grass, sasanqua camellia, cassia', img: 'firepit-dusk', alt: 'Adirondack chairs facing a fire pit terrace at dusk in autumn', img2: 'muhly', alt2: 'Pink muhly grass in full plume', topic: 'Outdoor kitchen' },
    winter: { months: 'December to February', title: 'Quiet lawns, long evenings and the smartest time to build', body: 'The grass is dormant, so heavy work leaves no scars. Stone, walls and pool shells go in now, and the yard is finished and planted before you want to be outside all day.', list: ['Build walls, paving and pools while the lawn sleeps', 'Add lighting for five o\'clock sunsets', 'Start design this month to swim by Memorial Day'], bloom: 'In bloom: camellia japonica, paperwhites, winter honeysuckle', img: 'house-dusk', alt: 'A house and front garden softly lit on a winter evening', img2: 'camellia', alt2: 'Deep red camellia flowers against dark foliage', topic: 'Landscape lighting' }
  };
  var seaSec = $('#seasons'), seaTabs = $$('.season-tabs button'), seaPanel = $('#seaPanel');
  function setSeason(s, focus) {
    var d = SEASONS[s]; seaSec.dataset.season = s;
    seaTabs.forEach(function (t) { var on = t.dataset.s === s; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on) { seaPanel.setAttribute('aria-labelledby', t.id); if (focus) t.focus(); } });
    $('#seaMonths').textContent = d.months; $('#seaTitle').textContent = d.title; $('#seaBody').textContent = d.body;
    $('#seaList').innerHTML = d.list.map(function (l) { return '<li>' + l + '</li>'; }).join('');
    $('#seaIn').textContent = d.bloom; $('#seaCta').dataset.topic = d.topic;
    $('#seaCta').textContent = 'Book a ' + s + ' site walk';
    [['#seaImg', d.img, d.alt], ['#seaImg2', d.img2, d.alt2]].forEach(function (a) {
      var el = $(a[0]), src = 'img/' + a[1] + '.webp';
      if (el.getAttribute('src') === src) { el.alt = a[2]; return; }
      el.classList.add('fade');
      setTimeout(function () { el.hidden = false; el.src = src; el.alt = a[2]; el.width = DIM[a[1]][0]; el.height = DIM[a[1]][1]; var done = function () { el.classList.remove('fade'); }; el.onload = done; setTimeout(done, 700); }, reduce ? 0 : 280);
    });
    seaPanel.classList.remove('swap'); void seaPanel.offsetWidth; seaPanel.classList.add('swap');
  }
  seaTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setSeason(t.dataset.s); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); setSeason(seaTabs[(i + d + 4) % 4].dataset.s, true); }
    });
  });
  var mo = new Date().getMonth();
  setSeason(mo < 2 || mo === 11 ? 'winter' : mo < 5 ? 'spring' : mo < 8 ? 'summer' : 'fall');

  /* ---------- inspiration ---------- */
  var INSP = [
    { img: 'oak-alley', title: 'Borrow the canopy', alt: 'A sandy lane under an arching avenue of live oaks', text: 'If you have live oaks, the design is already half done. Keep the ground simple and let the branches be the ceiling.' },
    { img: 'firepit-dusk', title: 'Chairs that face something', alt: 'Two Adirondack chairs facing a fire pit at dusk', text: 'A fire pit works when the chairs have a view past it. Set the court at the edge of the lawn, looking back at the lit house.' },
    { img: 'stone-detail', title: 'Three textures, one line', alt: 'Close view of a stone slab, a strip of river rock and a cedar board meeting', text: 'Bluestone, river rock and cedar meeting in a straight line. The river rock strip is also the drain.' },
    { img: 'string-b', title: 'Light at eye level', alt: 'A small courtyard with string lights, lanterns and floor cushions under an umbrella at night', text: 'Festoon lights on a dimmer, lanterns on the ground and nothing overhead brighter than a candle.' },
    { img: 'pool-palms', title: 'Palms in odd numbers', alt: 'Tall palms around a pool terrace', text: 'Three, five or seven, at different heights, and close enough for the fronds to touch. Never one each side of the door.' },
    { img: 'camellia', title: 'A reason to go out in January', alt: 'Red camellia flowers against dark leaves', text: 'Camellias bloom when nothing else will. Put one where you see it from the kitchen sink.' },
    { img: 'evening-yard', title: 'Leave room for the party', alt: 'A back garden at dusk with string lights, a fire circle and people gathered', text: 'A lawn is the most flexible room you own. Keep one open stretch big enough for a long table.' },
    { img: 'muhly', title: 'Pink muhly in October', alt: 'Pink muhly grass in plume', text: 'Plant it in drifts of nine or more on the west side, so the low sun comes through it.' },
    { img: 'spa-ring', title: 'A spa with an edge to sit on', alt: 'A round spa ringed in ledgestone beside a pool', text: 'Raise the spa eighteen inches and cap it in stone, and it becomes seating for people who are not getting in.' },
    { img: 'jungle', title: 'Layer it like a jungle', alt: 'Layered tropical foliage with palms', text: 'Canopy, understory, shrubs, groundcover. Four layers hide a fence completely in three seasons.' },
    { img: 'modern-dusk', title: 'Light the tree, not the house', alt: 'A modern house at dusk under a large uplit tree', text: 'One well-lit tree does more than twenty path lights, and the house glows on its own from inside.' },
    { img: 'fire-board', title: 'Stumps make fine tables', alt: 'A fire bowl beside log stump tables set with glasses and a board of food', text: 'Keep the rounds when a tree comes down. Sealed on top, they are side tables for the fire pit.' },
    { img: 'garden-bed', title: 'A kitchen bed by the kitchen', alt: 'A raised bed of salad leaves and herbs', text: 'Herbs and greens within twenty steps of the back door get used. Anything further away gets forgotten.' },
    { img: 'terrace-autumn', title: 'Bring the inside out', alt: 'A glazed garden room opening on to a terrace and lawn', text: 'Match the terrace level to the floor inside and the doors disappear. One step down and they do not.' },
    { img: 'palm-path', title: 'A path that wanders', alt: 'Stepping stones through lawn between palms and tropical planting', text: 'Stepping stones set in grass slow you down. Curve them once, around something worth looking at.' },
    { img: 'pergola-glow', title: 'A room without walls', alt: 'A timber pergola with built-in benches lit at night', text: 'Built-in benches on three sides and a pergola overhead make a room. The fourth side stays open to the garden.' }
  ];
  var inspGrid = $('#inspGrid');
  inspGrid.innerHTML = INSP.map(function (it, i) { return '<button type="button" class="in-it" data-i="' + i + '" aria-label="' + it.title + '. Open photo and note">' + img(it.img, it.alt) + '<span>' + it.title + '</span></button>'; }).join('');
  inspGrid.addEventListener('click', function (e) { var b = e.target.closest('.in-it'); if (b) ovOpen('lightbox', INSP, +b.dataset.i, b); });

  /* ---------- Dream Backyard Planner ---------- */
  var FEATS = [
    { id: 'kitchen', name: 'Outdoor kitchen', note: 'Grill, cold storage, a bar', low: 25, wk: 4, icon: '<path d="M8 42h48v12H8zM14 42V32h36v10"/><path d="M22 32c0-9 20-9 20 0M32 21v-5M25 23l-3-4M39 23l3-4M20 48h8M36 48h8"/>' },
    { id: 'firepit', name: 'Fire pit', note: 'A court with seats around it', low: 6, wk: 1, icon: '<path d="M12 46h40l-5 9H17z"/><path d="M32 44c-9-4-9-13-2-20 0 7 6 6 4 15 4-2 6-6 4-11 7 7 3 14-6 16z"/>' },
    { id: 'pool', name: 'Pool', note: 'Lap, plunge or lagoon', low: 60, wk: 10, icon: '<path d="M8 28c0-9 8-14 17-14h14c10 0 17 6 17 15s-7 15-17 15H25C15 44 8 37 8 28z"/><path d="M18 26c3-3 6 3 9 0s6 3 9 0 6 3 9 0M20 34c3-3 6 3 9 0s6 3 9 0"/><path d="M44 54V40M51 54V40M44 47h7"/>' },
    { id: 'patio', name: 'Covered patio', note: 'Shade and a ceiling fan', low: 30, wk: 5, icon: '<path d="M5 27L32 10l27 17M5 27h54M12 27v27M52 27v27M8 54h48"/><path d="M24 54V42h16v12M32 27v6"/>' },
    { id: 'lighting', name: 'Landscape lighting', note: 'Brass, warm and dimmable', low: 6, wk: 1, icon: '<path d="M32 6v8M22 14h20l5 15H17zM32 29v24M23 53h18"/><path d="M11 18l-5-3M53 18l5-3M9 30H3M55 30h6M14 41l-5 3M50 41l5 3"/>' },
    { id: 'turf', name: 'Artificial turf', note: 'Putting, play or pets', low: 10, wk: 1, icon: '<path d="M6 50h52M6 56h52"/><path d="M12 50c0-8 2-13 4-17 0 7 2 11 2 17M23 50c0-11 2-17 5-23 0 9 1 15 1 23M35 50c0-9 2-14 5-19 0 8 1 12 1 19M47 50c0-7 1-10 3-14 0 6 1 9 1 14"/><circle cx="50" cy="24" r="4"/><path d="M50 28v8"/>' },
    { id: 'garden', name: 'Garden and planting design', note: 'Beds, trees and screening', low: 12, wk: 2, icon: '<path d="M32 56V26M14 56h36"/><path d="M32 44c-10-1-15-7-16-16 8 0 14 5 16 12M32 36c9-1 14-7 15-15-8 0-13 5-15 11M32 26c-4-5-4-11 0-17 4 6 4 12 0 17z"/>' }
  ];
  var STYLES = {
    coastal: { name: 'Coastal modern', note: 'Pale stone, straight lines, sea-glass water and silvery planting.', pave: '#E9E0CC', water: '#8FC4BE', wood: '#B9A58A', plant: '#7FA58A', plant2: '#A9BFA4', sw: [['#E9E0CC', 'Ivory travertine'], ['#8FC4BE', 'Sea-glass tile'], ['#B9A58A', 'Weathered cypress'], ['#7FA58A', 'Sabal and muhly']] },
    classic: { name: 'Southern classic', note: 'Old brick, clipped boxwood, camellias and a plan with a centre line.', pave: '#C08E76', water: '#5E8E96', wood: '#3C4A3F', plant: '#2F5D3F', plant2: '#5E8C6A', sw: [['#C08E76', 'Old Mobile brick'], ['#5E8E96', 'Slate-blue plaster'], ['#3C4A3F', 'Charleston green'], ['#2F5D3F', 'Boxwood and camellia']] },
    natural: { name: 'Naturalistic', note: 'Fieldstone, loose grasses and a pool that looks like it was found there.', pave: '#B4AD9A', water: '#79A796', wood: '#8A6B4A', plant: '#6F8F4E', plant2: '#93A86A', sw: [['#B4AD9A', 'Fieldstone'], ['#79A796', 'Pond green'], ['#8A6B4A', 'Cedar'], ['#6F8F4E', 'Fern and grasses']] },
    resort: { name: 'Resort', note: 'Lagoon curves, palms, a sun shelf and somewhere to put a drink.', pave: '#F0E7D6', water: '#49ADB9', wood: '#7A5236', plant: '#2E6B4F', plant2: '#58956F', sw: [['#F0E7D6', 'Honed limestone'], ['#49ADB9', 'Lagoon tile'], ['#7A5236', 'Ipe'], ['#2E6B4F', 'Palm and philodendron']] }
  };
  var BUDGETS = [{ id: 'b1', name: 'Under $25,000', top: 25 }, { id: 'b2', name: '$25,000 to $60,000', top: 60 }, { id: 'b3', name: '$60,000 to $120,000', top: 120 }, { id: 'b4', name: '$120,000 and up', top: 9999 }, { id: 'b0', name: 'Not sure yet', top: 0, note: 'We will bracket it for you at the concept stage' }];
  var TIMES = [{ id: 't1', name: 'This season', note: 'Ready to start design now', wk: 14 }, { id: 't2', name: 'In three to six months', note: 'Time to design properly', wk: 26 }, { id: 't3', name: 'Six to twelve months', note: 'Planning ahead of a move or renovation', wk: 52 }, { id: 't4', name: 'Just dreaming for now', note: 'No pressure at all', wk: 999 }];
  var S = { feats: [], style: '', budget: '', time: '' }, plStepI = 0, lastFeats = [];
  function byId(a, id) { return a.filter(function (x) { return x.id === id; })[0]; }
  function has(f) { return S.feats.indexOf(f) > -1; }

  $('#plFeats').innerHTML = FEATS.map(function (f) { return '<label class="pl-card"><input type="checkbox" name="feat" value="' + f.id + '"><span class="c"><svg viewBox="0 0 64 64" aria-hidden="true">' + f.icon + '</svg><b>' + f.name + '</b><small>' + f.note + '</small><span class="tick" aria-hidden="true"></span></span></label>'; }).join('');
  $('#plStyles').innerHTML = Object.keys(STYLES).map(function (k) { var s = STYLES[k]; return '<label class="pl-card"><input type="radio" name="style" value="' + k + '"><span class="c"><span class="sw" aria-hidden="true">' + s.sw.map(function (c) { return '<i style="background:' + c[0] + '"></i>'; }).join('') + '</span><b>' + s.name + '</b><small>' + s.note + '</small><span class="tick" aria-hidden="true"></span></span></label>'; }).join('');
  function optCards(arr, name) { return arr.map(function (o) { return '<label class="pl-card"><input type="radio" name="' + name + '" value="' + o.id + '"><span class="c"><b>' + o.name + '</b>' + (o.note ? '<small>' + o.note + '</small>' : '') + '<span class="tick" aria-hidden="true"></span></span></label>'; }).join(''); }
  $('#plBudget').innerHTML = optCards(BUDGETS, 'budget');
  $('#plTime').innerHTML = optCards(TIMES, 'time');

  function scallop(cx, cy, r, n, seed) {
    var rr = rng(seed || 1), d = '', i, a0, a1, x0, y0, x1, y1;
    for (i = 0; i < n; i++) {
      a0 = (i / n) * Math.PI * 2; a1 = ((i + 1) / n) * Math.PI * 2;
      var k = r * (0.9 + rr() * 0.2);
      x0 = cx + Math.cos(a0) * k; y0 = cy + Math.sin(a0) * k; x1 = cx + Math.cos(a1) * k; y1 = cy + Math.sin(a1) * k;
      var br = r * 2 * Math.sin(Math.PI / n) * 0.62;
      d += (i ? 'L' : 'M') + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'A' + br.toFixed(1) + ' ' + br.toFixed(1) + ' 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1);
    }
    return d + 'Z';
  }
  function stones(pts) { return pts.map(function (p) { return '<rect x="' + (p[0] - 8) + '" y="' + (p[1] - 5) + '" width="16" height="10" rx="3" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')"/>'; }).join(''); }
  function planSVG(uid) {
    var st = STYLES[S.style || 'coastal'], ink = '#1B2A21', o = '';
    function g(id, inner) { var isNew = lastFeats.indexOf(id) === -1 && uid === 'live'; return '<g class="pf' + (isNew ? ' new' : '') + '" data-f="' + id + '">' + inner + '</g>'; }
    o += '<svg class="plan" viewBox="0 0 600 440" role="img" aria-label="Sketch plan of a back yard showing: ' + (S.feats.length ? S.feats.map(function (f) { return byId(FEATS, f).name.toLowerCase(); }).join(', ') : 'nothing chosen yet') + '">';
    o += '<defs><pattern id="hh' + uid + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0v7" stroke="' + ink + '" stroke-width=".9" opacity=".55"/></pattern><pattern id="tt' + uid + '" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="7" height="14" fill="#7FAE62"/><rect x="7" width="7" height="14" fill="#93BD74"/></pattern></defs>';
    o += '<rect x="14" y="14" width="572" height="412" rx="16" fill="#E3EAD2" stroke="' + ink + '" stroke-width="1.4" stroke-dasharray="7 6"/>';
    o += '<rect x="170" y="14" width="260" height="88" fill="#FBF8F1"/><rect x="170" y="14" width="260" height="88" fill="url(#hh' + uid + ')" stroke="' + ink + '" stroke-width="1.6"/><rect x="262" y="46" width="76" height="22" rx="11" fill="#FBF8F1"/><text x="300" y="61" text-anchor="middle">House</text>';
    o += '<path d="' + scallop(76, 92, 46, 11, 3) + '" fill="' + st.plant2 + '" fill-opacity=".45" stroke="' + ink + '" stroke-width="1.2"/><circle cx="76" cy="92" r="3" fill="' + ink + '"/><text x="76" y="150" text-anchor="middle">Live oak</text>';
    o += '<path d="' + scallop(526, 366, 40, 10, 5) + '" fill="' + st.plant2 + '" fill-opacity=".45" stroke="' + ink + '" stroke-width="1.2"/><circle cx="526" cy="366" r="3" fill="' + ink + '"/>';
    o += '<g fill="none" stroke="' + ink + '" stroke-width="1"><circle cx="548" cy="52" r="15"/><path d="M548 40l4 12-4 12-4-12z" fill="' + ink + '"/></g><text x="548" y="30" text-anchor="middle">N</text>';
    /* landing so the house always opens on to something */
    if (!has('patio')) o += '<rect x="252" y="102" width="96" height="30" rx="3" fill="' + st.pave + '" stroke="' + ink + '" stroke-width="1.2"/>';
    if (has('garden')) {
      var beds = '', k = 0;
      [[42, 190, 22], [40, 232, 18], [46, 272, 20], [556, 150, 20], [560, 192, 17], [554, 232, 21], [552, 276, 17], [310, 404, 18], [346, 408, 15], [382, 402, 19], [418, 408, 15], [470, 398, 17], [150, 46, 16], [124, 60, 13], [454, 60, 15], [478, 80, 12]].forEach(function (b) { beds += '<path d="' + scallop(b[0], b[1], b[2], 8, 11 + k) + '" fill="' + (k++ % 2 ? st.plant : st.plant2) + '" stroke="' + ink + '" stroke-width="1"/>'; });
      beds += '<text x="556" y="316" text-anchor="middle">Planting</text>';
      o += g('garden', beds);
    }
    if (has('turf')) o += g('turf', '<rect x="56" y="336" width="210" height="70" rx="35" fill="url(#tt' + uid + ')" stroke="' + ink + '" stroke-width="1.3"/><circle cx="222" cy="371" r="4" fill="#FBF8F1" stroke="' + ink + '"/><path d="M222 371v-22l12 5-12 5" fill="#B5703E" stroke="' + ink + '" stroke-width="1"/><rect x="104" y="360" width="76" height="20" rx="10" fill="#FBF8F1"/><text x="142" y="374" text-anchor="middle">Turf lawn</text>');
    if (has('pool')) {
      var sh, coping, extra = '';
      if (S.style === 'classic') sh = 'M112 212h146a46 46 0 0 1 0 92H112a46 46 0 0 1 0-92z';
      else if (S.style === 'natural') sh = 'M84 262c-6-34 30-58 70-52 30 4 44-10 80 0 44 12 60 62 26 86-30 20-60 0-96 8-44 10-74-8-80-42z';
      else if (S.style === 'resort') { sh = 'M80 266c-8-36 28-62 72-54 28 5 40-14 78-4 46 12 64 60 30 86-28 22-62 0-98 10-44 12-76-6-82-38z'; extra = '<circle cx="292" cy="212" r="22" fill="' + st.water + '" stroke="' + st.pave + '" stroke-width="8"/><circle cx="292" cy="212" r="22" fill="none" stroke="' + ink + '" stroke-width="1.2"/>'; }
      else { sh = 'M78 208h216a6 6 0 0 1 6 6v84a6 6 0 0 1-6 6H78a6 6 0 0 1-6-6v-84a6 6 0 0 1 6-6z'; extra = '<path d="M250 208v96" stroke="#FBF8F1" stroke-width="1.4" stroke-dasharray="4 4"/>'; }
      coping = '<path d="' + sh + '" fill="' + st.water + '" stroke="' + st.pave + '" stroke-width="16" stroke-linejoin="round"/><path d="' + sh + '" fill="none" stroke="' + ink + '" stroke-width="1.3"/>';
      o += g('pool', coping + extra + '<path d="M120 250c8-6 16 6 24 0s16 6 24 0M150 272c8-6 16 6 24 0s16 6 24 0" fill="none" stroke="#FBF8F1" stroke-width="1.4" stroke-linecap="round"/><text x="196" y="246" text-anchor="middle" fill="#1B2A21">Pool</text>');
    }
    if (has('patio')) {
      var raf = ''; for (var x = 222; x < 390; x += 14) raf += '<path d="M' + x + ' 102v72"/>';
      o += g('patio', '<rect x="208" y="102" width="184" height="72" fill="' + st.pave + '" stroke="' + ink + '" stroke-width="1.5"/><g stroke="' + st.wood + '" stroke-width="2.2" opacity=".85">' + raf + '</g><rect x="250" y="128" width="100" height="20" rx="10" fill="#FBF8F1"/><text x="300" y="142" text-anchor="middle">Covered patio</text>');
    }
    if (has('kitchen')) o += g('kitchen', '<path d="M400 102h76v26h-50v46h-26z" fill="' + st.wood + '" stroke="' + ink + '" stroke-width="1.4"/><rect x="434" y="107" width="34" height="16" rx="3" fill="#FBF8F1" stroke="' + ink + '" stroke-width="1"/><path d="M440 111v8M446 111v8M452 111v8M458 111v8" stroke="' + ink + '" stroke-width="1"/><circle cx="413" cy="150" r="6" fill="#FBF8F1" stroke="' + ink + '"/><text x="486" y="150">Kitchen</text>');
    if (has('firepit') || has('garden') || has('pool')) {
      var pts = [];
      if (has('firepit') || has('garden')) pts = pts.concat([[318, 188, 30], [340, 208, 40], [364, 228, 44], [388, 248, 40]]);
      if (has('pool') && S.style !== 'resort') pts = pts.concat([[266, 186, -40]]);
      o += '<g fill="' + st.pave + '" stroke="' + ink + '" stroke-width="1">' + stones(pts) + '</g>';
    }
    if (has('firepit')) o += g('firepit', '<circle cx="444" cy="292" r="52" fill="' + st.pave + '" stroke="' + ink + '" stroke-width="1.3"/><circle cx="444" cy="292" r="16" fill="#B9B3A4" stroke="' + ink + '" stroke-width="1.3"/><circle cx="444" cy="292" r="7" fill="#B5703E"/>' + [20, 110, 200, 290].map(function (a) { var rad = a * Math.PI / 180; var cx = 444 + Math.cos(rad) * 36, cy = 292 + Math.sin(rad) * 36; return '<rect x="' + (cx - 9).toFixed(1) + '" y="' + (cy - 7).toFixed(1) + '" width="18" height="14" rx="4" fill="' + st.wood + '" stroke="' + ink + '" stroke-width="1" transform="rotate(' + (a + 90) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')"/>'; }).join('') + '<text x="444" y="360" text-anchor="middle">Fire pit</text>');
    if (has('lighting')) {
      var L = [[76, 92], [526, 366], [228, 192], [372, 192], [330, 240]];
      if (has('pool')) L.push([62, 258], [312, 262]);
      if (has('firepit')) L.push([500, 250], [392, 336]);
      if (has('garden')) L.push([548, 212], [364, 392]);
      o += g('lighting', L.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="#F2B25C" opacity=".4"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2" fill="#8F5226"/>'; }).join(''));
    }
    if (!S.feats.length) o += '<text x="300" y="262" text-anchor="middle" style="font:italic 400 19px Fraunces,Georgia,serif" fill="#4A584E">Choose a feature to start the sketch</text>';
    o += '<text x="26" y="418" style="font-size:9px">Sketch only, not to scale</text></svg>';
    return o;
  }
  function drawLive() {
    $('#plLive').innerHTML = planSVG('live'); lastFeats = S.feats.slice();
    var st = S.style ? STYLES[S.style].name + '. ' : '';
    $('#plLiveCap').textContent = S.feats.length ? st + S.feats.length + (S.feats.length === 1 ? ' feature' : ' features') + ' sketched. Not to scale.' : 'Your yard, sketched as you choose. Not to scale.';
  }
  drawLive();
  var NEXT = ['Next: style', 'Next: budget', 'Next: timing', 'Create my brief'];
  function plGo(i, focus) {
    plStepI = i;
    $$('.pl-step').forEach(function (s, k) { s.hidden = k !== i; s.classList.toggle('is-on', k === i); });
    $$('#plProg li').forEach(function (li, k) { li.classList.toggle('is-on', k === i); li.classList.toggle('is-done', k < i); var b = $('button', li); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    $('#plBack').hidden = i === 0; $('#plNext').textContent = NEXT[i]; $('#plErr').hidden = true;
    if (focus) { var inp = $('.pl-step.is-on input:checked') || $('.pl-step.is-on input'); if (inp) inp.focus({ preventScroll: true }); var top = $('#plForm').getBoundingClientRect().top; if (top < 70 || top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + top - 90, behavior: reduce ? 'auto' : 'smooth' }); }
  }
  function plValid(i) {
    var msg = i === 0 && !S.feats.length ? 'Choose at least one feature to carry on.' : i === 1 && !S.style ? 'Pick the style that feels closest. You can change it later.' : i === 2 && !S.budget ? 'Choose a range, or "Not sure yet".' : i === 3 && !S.time ? 'Choose a rough timeframe.' : '';
    var e = $('#plErr'); e.textContent = msg; e.hidden = !msg; return !msg;
  }
  $('#plForm').addEventListener('change', function (e) {
    var t = e.target; if (!t.name) return;
    if (t.name === 'feat') S.feats = $$('input[name=feat]:checked').map(function (i) { return i.value; });
    else S[t.name] = t.value;
    $('#plErr').hidden = true; drawLive();
  });
  $('#plNext').addEventListener('click', function () {
    if (!plValid(plStepI)) return;
    if (plStepI < 3) plGo(plStepI + 1, true); else renderBrief(true);
  });
  $('#plBack').addEventListener('click', function () { plGo(plStepI - 1, true); });
  $('#plProg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var to = +b.dataset.go;
    if (to <= plStepI) { plGo(to, true); return; }
    for (var k = plStepI; k < to; k++) { if (!plValid(k)) { plGo(k, true); plValid(k); return; } }
    plGo(to, true);
  });
  function preselect(id) {
    var inp = $('input[name=feat][value="' + id + '"]'); if (!inp) return;
    if (!inp.checked) { inp.checked = true; S.feats = $$('input[name=feat]:checked').map(function (i) { return i.value; }); drawLive(); }
    if (!$('#briefWrap').hidden) { $('#briefWrap').hidden = true; $('#plShell').hidden = false; }
    plGo(0);
  }
  $$('[data-add]').forEach(function (a) { a.addEventListener('click', function () { preselect(a.dataset.add); }); });

  function briefRef() { var h = 0, s = S.feats.join('') + S.style + S.budget + S.time; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9000; return 'FH-' + (1000 + h); }
  function renderBrief(scroll) {
    var st = STYLES[S.style], bud = byId(BUDGETS, S.budget), tm = byId(TIMES, S.time);
    var feats = FEATS.filter(function (f) { return has(f.id); });
    var low = feats.reduce(function (a, f) { return a + f.low; }, 0);
    var wk = Math.max.apply(null, feats.map(function (f) { return f.wk; })) + Math.round(feats.reduce(function (a, f) { return a + f.wk; }, 0) * 0.35);
    var first = has('pool') ? 'A site walk and a drainage survey. Where the pool can go, and where storm water leaves the yard, decides everything else.'
      : (has('kitchen') || has('patio')) ? 'Trace gas, water and power from the house. Utilities decide where the kitchen and the roof can sit, so we find them first.'
        : (has('firepit') || has('lighting')) ? 'An evening site walk. We mark where you already sit at dusk and build out from there.'
          : 'A soil and sun reading. Ten minutes with a probe and a compass tells us what will thrive and where.';
    var order = ['Grading and drainage'];
    if (has('pool')) order.push('Pool shell and coping');
    if (has('patio') || has('kitchen') || has('firepit')) order.push('Paving' + (has('firepit') ? ' and the fire pit court' : ''));
    if (has('patio') || has('kitchen')) order.push((has('patio') ? 'Patio roof' : '') + (has('patio') && has('kitchen') ? ' and ' : '') + (has('kitchen') ? 'kitchen' : ''));
    if (has('turf')) order.push('Turf base and install');
    if (has('garden')) order.push('Trees, beds and mulch');
    if (has('lighting')) order.push('Lighting, aimed after dark');
    order.push('Grow-in visits through the first summer');
    order = order.map(function (s) { return s.charAt(0).toUpperCase() + s.slice(1); });
    var fit = !bud.top ? 'We will bracket the cost for two directions at the concept stage.'
      : low > bud.top ? 'Honest note: a list like this usually starts above this range. We would phase it over two seasons, beginning with ' + (has('pool') ? 'drainage and the pool' : feats[0].name.toLowerCase()) + '.'
        : 'This range is a comfortable fit for a list like this.';
    var rush = tm.wk < 6 + wk ? ' To be using it ' + tm.name.toLowerCase() + ', design would need to begin right away.' : '';
    var mats = picked.map(function (id) { return byId(MATS, id).name; });
    var d = new Date(), date = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    var h = '<header class="brief-top"><div class="bt-l"><span class="bm"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 37V9M20 30c-6-1-9-4-10-9 5 0 8 3 10 7M20 30c6-1 9-4 10-9-5 0-8 3-10 7M20 21c-5-1-7-4-8-8 4 0 7 2 8 6M20 21c5-1 7-4 8-8-4 0-7 2-8 6"/></svg>Fernhollow</span><h3>Your backyard <em>brief</em></h3></div><p class="bt-r">Brief ' + briefRef() + '<br>' + date + '<br>Prepared with the Dream Backyard Planner</p></header>';
    h += '<div class="brief-body"><div class="brief-col"><div class="brief-plan">' + planSVG('brief') + '<p>' + st.name + ' sketch plan. Positions are indicative and will change once we have walked the site.</p></div>';
    h += '<section class="b-first"><h4>Suggested first step</h4><p>' + first + '</p></section>';
    h += '<section><h4>The order we would build it</h4><ol class="b-order">' + order.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></section></div><div class="brief-col">';
    h += '<section><h4>What is in it</h4><ul class="b-feats">' + feats.map(function (f) { return '<li><svg viewBox="0 0 64 64" aria-hidden="true">' + f.icon + '</svg>' + f.name + '</li>'; }).join('') + '</ul></section>';
    h += '<section><h4>Style and palette</h4><p class="b-style">' + st.name + '</p><p>' + st.note + '</p><ul class="b-pal">' + st.sw.map(function (c) { return '<li><i style="background:' + c[0] + '"></i>' + c[1] + '</li>'; }).join('') + '</ul></section>';
    if (mats.length) h += '<section><h4>Materials you picked</h4><ul class="b-mats">' + mats.map(function (m) { return '<li>' + m + '</li>'; }).join('') + '</ul></section>';
    h += '<section class="b-two"><div><h4>Investment range</h4><b>' + bud.name + '</b><small>' + fit + ' Illustrative only.</small></div><div><h4>Timing</h4><b>' + tm.name + '</b><small>About ' + wk + ' weeks of building after six weeks of design, weather allowing.' + rush + ' Illustrative only.</small></div></section>';
    h += '</div></div><footer class="brief-foot"><span>Ranges and durations are illustrative for this demo. A real proposal follows a site walk.</span><span>Fernhollow, Fairhope, Alabama. (251) 555-0163</span></footer>';
    var b = $('#brief'); b.innerHTML = h;
    $('#plShell').hidden = true; $('#briefWrap').hidden = false; $('#briefActions').hidden = false; $('#briefDone').hidden = true; $('#briefSend').hidden = true;
    var chip = $('#briefChip'); chip.hidden = false;
    chip.innerHTML = '<b>Brief ' + briefRef() + ' will ride along.</b> ' + st.name + ', ' + feats.length + (feats.length === 1 ? ' feature' : ' features') + ', ' + bud.name.toLowerCase() + '.';
    if (scroll) {
      b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
      var top = b.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); b.focus({ preventScroll: true });
    }
  }
  $('#briefEdit').addEventListener('click', function () { $('#briefWrap').hidden = true; $('#plShell').hidden = false; plGo(0, true); });
  $('#briefPrint').addEventListener('click', function () { window.print(); });
  $('#briefSendOpen').addEventListener('click', function () { var f = $('#briefSend'); f.hidden = false; $('#bsName').focus(); });

  /* ---------- forms (demo: nothing is sent) ---------- */
  var TICK = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><path d="M15 25l6 6 12-14"/></svg>';
  function check(inp) {
    var v = inp.value.trim(), kind = inp.dataset.kind, msg = '';
    var lab = (inp.closest('.f').querySelector('label').firstChild.textContent || 'This').trim();
    var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), digits = v.replace(/\D/g, '').length;
    if (inp.required && !v) msg = inp.tagName === 'SELECT' ? 'Please choose an option.' : lab + ' is required.';
    else if (kind === 'email' && v && !isEmail) msg = 'That email does not look right. Try name@example.com.';
    else if (kind === 'phone' && v && digits < 10) msg = 'Enter a ten-digit phone number.';
    else if (kind === 'contact' && v && !isEmail && digits < 10) msg = 'Enter an email address or a ten-digit phone number.';
    var wrap = inp.closest('.f'), err = $('.f-err', wrap);
    wrap.classList.toggle('bad', !!msg); inp.setAttribute('aria-invalid', String(!!msg));
    if (err) { err.textContent = msg; err.hidden = !msg; if (!err.id) err.id = inp.id + 'Err'; if (msg) inp.setAttribute('aria-describedby', err.id); else inp.removeAttribute('aria-describedby'); }
    return !msg;
  }
  function wireForm(form, onDone) {
    var fields = $$('input:not([type=radio]), select, textarea', form);
    fields.forEach(function (f) {
      f.addEventListener('blur', function () { if (f.value || f.closest('.f').classList.contains('bad')) check(f); });
      f.addEventListener('input', function () { if (f.closest('.f').classList.contains('bad')) check(f); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = fields.filter(function (f) { return !check(f); });
      if (bad.length) { bad[0].focus(); return; }
      var btn = $('button[type=submit]', form), lab = $('.btn-l', btn), old = lab.textContent;
      btn.classList.add('is-busy'); btn.disabled = true; lab.textContent = 'Sending';
      setTimeout(function () { btn.classList.remove('is-busy'); btn.disabled = false; lab.textContent = old; onDone(new FormData(form)); }, 900);
    });
  }
  wireForm($('#briefSend'), function (fd) {
    var first = esc(String(fd.get('name')).trim().split(/\s+/)[0]), d = $('#briefDone');
    $('#briefSend').hidden = true; $('#briefActions').hidden = true;
    d.innerHTML = TICK + '<h3>Thank you, ' + first + '. Brief ' + briefRef() + ' is ready for the studio.</h3><p>Here is what would happen next on the real site:</p><ol><li>A designer reads your brief and calls or writes to ' + esc(String(fd.get('contact'))) + ' within one business day.</li><li>We set a time to walk the yard in ' + esc(String(fd.get('town'))) + ', ideally after a rain.</li><li>You get two concept directions with a budget bracket for each.</li></ol><button type="button" class="btn btn-ghost" id="briefAgain">Back to my brief</button><p class="fine">Demo form. Nothing was sent or stored.</p>';
    d.hidden = false; d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    $('#briefAgain').addEventListener('click', function () { d.hidden = true; $('#briefActions').hidden = false; $('#brief').focus(); });
  });
  wireForm($('#consultForm'), function (fd) {
    var first = esc(String(fd.get('name')).trim().split(/\s+/)[0]), d = $('#consultDone'), form = $('#consultForm');
    var how = fd.get('reach') === 'Email' ? 'email ' + esc(String(fd.get('email'))) : String(fd.get('reach')).toLowerCase() + ' ' + esc(String(fd.get('phone')));
    form.hidden = true;
    d.innerHTML = TICK + '<h3>Thank you, ' + first + '. Your site walk request is in.</h3><p>On the real site, this is what happens next:</p><ol><li>We ' + how + ' within one business day to set a time.</li><li>A designer walks the yard with you for about ninety minutes, no charge.</li><li>You receive written notes and a rough budget bracket that week.</li></ol>' + ($('#briefChip').hidden ? '' : '<p>Your planner brief ' + briefRef() + ' is attached to the request.</p>') + '<button type="button" class="btn btn-ghost" id="consultAgain">Send another request</button><p class="fine">Demo form. Nothing was sent or stored.</p>';
    d.hidden = false; d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    $('#consultAgain').addEventListener('click', function () { form.reset(); d.hidden = true; form.hidden = false; $('#cfName').focus(); });
  });
  /* links that pre-fill the consultation topic */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-topic]'); if (!a || !a.dataset.topic) return;
    var sel = $('#cfType'); $$('option', sel).forEach(function (o) { if (o.textContent === a.dataset.topic) sel.value = o.value; });
    if ($('#consultForm').hidden) { $('#consultDone').hidden = true; $('#consultForm').hidden = false; }
  });

  /* ---------- service area ---------- */
  var AREA = {
    'spanish-fort': ['Spanish Fort', 'Bluff lots and big grade changes. Most of our wall and drainage work happens here. Site walks on Tuesdays.'],
    'daphne': ['Daphne', 'Established yards under mature oaks: shade gardens, pool renovations and a lot of drainage. Site walks Tuesdays and Thursdays.'],
    'fairhope': ['Fairhope', 'Home base. The studio and nursery yard are here and crews are in town every weekday.'],
    'point-clear': ['Point Clear', 'Bayfront properties with salt spray, wind and views worth framing. Site walks on Wednesdays.'],
    'orange-beach': ['Orange Beach', 'Gulf-side and canal homes: sand, salt and tight access. We schedule beach projects in blocks, mostly fall through spring.']
  };
  function setTown(t) {
    $$('#areaTowns button').forEach(function (b) { var on = b.dataset.t === t; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    $$('#areaSvg .m-town').forEach(function (g) { g.classList.toggle('is-on', g.dataset.t === t); });
    $('#areaNote').innerHTML = '<b>' + AREA[t][0] + '</b><p>' + AREA[t][1] + '</p>';
  }
  $('#areaTowns').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setTown(b.dataset.t); });
  $$('#areaSvg .m-town').forEach(function (g) { g.addEventListener('click', function () { setTown(g.dataset.t); }); });
  setTown('fairhope');

  /* ---------- sticky mobile CTA: hides while the hero CTA or the footer is on screen ---------- */
  var mcta = $('#mcta'), seen = { hero: true, foot: false };
  mcta.hidden = false;
  function mUp() { mcta.classList.toggle('is-up', !seen.hero && !seen.foot); }
  if ('IntersectionObserver' in window) {
    var mio = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.target.id === 'heroCta' ? 'hero' : 'foot'] = e.isIntersecting; }); mUp(); }, { threshold: 0 });
    mio.observe($('#heroCta')); mio.observe($('#foot'));
  }
})();
