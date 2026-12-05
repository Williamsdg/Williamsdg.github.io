/* Bulwark Concrete & Sitework — demo concept by Williams Digital. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var fmt = function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var onView = function (el, fn, opts) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } }); }, opts || { threshold: 0.3 });
    io.observe(el);
  };

  /* ================= NAV ================= */
  var navToggle = $('#navToggle'), menu = $('#menu');
  function setMenu(open) {
    menu.hidden = !open;
    navToggle.setAttribute('aria-expanded', String(open));
    $('.nav-toggle-t', navToggle).textContent = open ? 'Close' : 'Menu';
    document.documentElement.style.overflow = open ? 'hidden' : '';
    updateMcta();
  }
  navToggle.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); navToggle.focus(); } });
  window.matchMedia('(min-width: 1180px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  if ('IntersectionObserver' in window) {
    var links = $$('.nav-links a');
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ================= HERO HEADLINE ================= */
  var heroH = $('#heroH'), hero = $('.hero');
  var DEFAULT_HEAD = 'Everything great starts with a solid foundation.';
  var DESK = window.matchMedia('(min-width: 900px)');
  function chunk(text) {
    var words = text.trim().split(/\s+/);
    if (DESK.matches && text.trim() === DEFAULT_HEAD) return ['Everything great', 'starts with', 'a solid', 'foundation.'];
    var max = DESK.matches ? 16 : 12, lines = [], cur = '';
    words.forEach(function (w) {
      if (cur && (cur + ' ' + w).length > max) { lines.push(cur); cur = w; } else { cur = cur ? cur + ' ' + w : w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function splitHead() {
    var text = heroH.textContent.replace(/\s+/g, ' ').trim();
    var lines = chunk(text);
    heroH.textContent = '';
    lines.forEach(function (l, i) {
      var o = document.createElement('span'); o.className = 'hl'; o.style.setProperty('--n', i);
      var s = document.createElement('span'); s.textContent = l; s.style.display = 'inline-block';
      o.appendChild(s); heroH.appendChild(o);
      if (i < lines.length - 1) heroH.appendChild(document.createTextNode(' '));
    });
    fitHead();
  }
  function fitHead() {
    var lines = $$('.hl', heroH); if (!lines.length) return;
    var W = heroH.clientWidth, desk = DESK.matches;
    var ind = desk ? [0, 0.13, 0.045, 0] : [0, 0.07, 0, 0.035];
    heroH.style.fontSize = '100px';
    var fs = Infinity;
    lines.forEach(function (l, i) {
      var f = lines.length > 2 ? ind[i % 4] : 0;
      if (i === lines.length - 1) f = 0;
      l.style.setProperty('--in', (f * 100) + '%');
      var w = l.firstChild.getBoundingClientRect().width || 1;
      fs = Math.min(fs, (W * (1 - f) - 2) / w * 100);
    });
    var cap = desk ? Math.max(92, window.innerHeight * 0.148) : window.innerHeight * 0.16;
    if (lines.length > 4) cap = cap * 4 / lines.length;
    heroH.style.fontSize = Math.max(28, Math.min(fs, cap)).toFixed(1) + 'px';
  }
  splitHead();
  document.addEventListener('wd:content', function () {
    if (!$('.hl', heroH) || heroH.childNodes.length === 1) splitHead();
  });
  var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(splitHead, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHead);
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-in'); }); });

  /* ================= SERVICES ================= */
  var SVC = {
    residential: { n: '01', img: 'svc-residential', w: 1200, h: 800, alt: 'Crew raking and screeding a fresh driveway pour from a mixer truck in a neighbourhood', type: 'flatwork',
      lede: 'Driveways, garage slabs, patios and house pads placed on compacted stone, never on topsoil. The base is the part you never see and the reason the slab still looks right in fifteen years.',
      spec: [['Mix', '4000 psi, air-entrained for exterior flatwork'], ['Thickness', '4 in. walks and patios, 5 to 6 in. drives'], ['Reinforcement', '#4 bar on chairs or fibre, by design'], ['Joints', 'Sawcut within 12 hours, 10 to 12 ft spacing']],
      scope: ['Demo and haul-off of failed concrete', 'Proof-roll subgrade, place 4 in. crushed stone base', 'Form, place and finish: broom, exposed or stamped', 'Sawcut control joints, cure and seal', 'Backfill edges and restore final grade'] },
    commercial: { n: '02', img: 'svc-commercial', w: 1200, h: 800, alt: 'A finisher running a power trowel across a large fresh slab with a pump truck boom behind', type: 'slab',
      lede: 'Slabs on grade, post-tension slabs, laser-screeded warehouse floors, dock aprons, paving, curb and gutter. We place it flat, test it, and hand over the report.',
      spec: [['Flatness', 'FF 35 / FL 25 typical, higher where the spec asks'], ['Placement', 'Pumped and laser-screeded, large pours in one mobilisation'], ['Mix', '4000 to 5000 psi, 28-day breaks by an independent lab'], ['Slab types', 'Conventional, post-tension, fibre-reinforced']],
      scope: ['Fine grade, stone base and vapor barrier', 'Rebar, mesh or post-tension tendon layout', 'Pump placement with laser screed', 'Hard-trowel finish, sawcut and joint fill', 'Cylinders, flatness report and closeout documents'] },
    excavation: { n: '03', img: 'svc-excavation', w: 1200, h: 901, alt: 'An excavator seen from directly above, digging a trench in tan soil', type: 'excavation',
      lede: 'Building pads, basements, detention ponds, footings and utility trenches dug to plan elevation, with the 3D model loaded in the cab so the bucket stops where the drawings say.',
      spec: [['Dig depth', 'To 24 ft with benching or trench shields'], ['Machine control', 'GPS on every production excavator'], ['Spoil', 'Stockpiled on site or hauled, tracked by load count'], ['Safety', 'Competent person on every open trench']],
      scope: ['811 locate and potholing of existing utilities', 'Bulk excavation and export', 'Trench, bed and backfill for storm, sewer and water', 'Rock removal by hammer at an agreed unit price', 'Dewatering and trench protection'] },
    grading: { n: '04', img: 'svc-grading', w: 1200, h: 800, alt: 'Two bulldozers working side by side across a wide graded site, seen from above', type: 'grading',
      lede: 'Mass grading and fine grading with GPS machine control. We balance cut and fill on site wherever the soils allow, because every truckload you do not haul is money that stays in the job.',
      spec: [['Tolerance', 'Pads to plus or minus 0.10 ft'], ['Compaction', '95 to 98% standard Proctor, tested per lift'], ['Lifts', '8 in. loose, moisture-conditioned'], ['Drainage', 'Positive fall away from every building']],
      scope: ['Strip and stockpile topsoil', 'Cut and fill to balance the site', 'Moisture-condition and compact in lifts', 'Third-party compaction testing', 'Fine grade for paving, slab or sod'] },
    clearing: { n: '05', img: 'svc-clearing', w: 1200, h: 800, alt: 'A freshly cleared tract with stumps and brush on the ground and standing timber behind', type: 'clearing',
      lede: 'Timber, stumps and brush off, roots raked, and the site left ready to grade. Erosion controls go in before the first stump comes out, so the first rain does not put your topsoil in the neighbour\'s creek.',
      spec: [['Method', 'Forestry mulcher, dozer with root rake, excavator with thumb'], ['Erosion control', 'Silt fence, construction entrance, inlet protection (BMPs)'], ['Debris', 'Mulched, chipped or hauled. Burning only by permit'], ['Permits', 'Construction stormwater paperwork for sites over 1 acre']],
      scope: ['Stake and flag clearing limits', 'Install erosion and sediment controls', 'Fell, grub stumps and rake roots', 'Mulch on site or haul off', 'Seed and straw disturbed areas'] },
    foundations: { n: '06', img: 'svc-foundations', w: 1200, h: 960, alt: 'Two workers checking string lines over a tied rebar mat in a foundation excavation', type: 'foundation',
      lede: 'Footings, stem walls, grade beams, piers and turndown slabs. Dug to bearing, inspected before the pour, and set out from the same control points the steel erector will use.',
      spec: [['Footings', 'Continuous and spread, sized to the geotech bearing value'], ['Stem walls', 'Cast-in-place, 8 to 12 in., formed and poured'], ['Concrete', '3000 to 4000 psi per the structural drawings'], ['Anchor bolts', 'Set by template to plus or minus 1/8 in.']],
      scope: ['Layout from survey control', 'Excavate footings to bearing', 'Tie rebar and call the inspection', 'Form, pour and strip', 'Waterproof, drain and backfill'] },
    walls: { n: '07', img: 'svc-walls', w: 1200, h: 900, alt: 'Masons laying concrete block at the base of a tall shored excavation wall', type: 'wall',
      lede: 'Segmental block and cast-in-place retaining walls, engineered and drained. Walls fail from the water behind them, so the stone and the drain get as much attention as the face.',
      spec: [['Types', 'Segmental (SRW), cast-in-place cantilever, gravity'], ['Height', 'Stamped engineering above 4 ft'], ['Drainage', 'Clean stone backfill, perforated drain to daylight'], ['Reinforcement', 'Geogrid for segmental, rebar for cast-in-place']],
      scope: ['Coordinate the engineer\'s design', 'Excavate and compact the levelling pad', 'Stack block, or form and pour', 'Geogrid, drain stone and backfill in lifts', 'Cap, grade and stabilise'] }
  };
  var svcTabs = $$('.svc-tab'), svcPanel = $('#svcPanel'), svcFig = $('.svc-fig');
  function pickSvc(id, focus) {
    var d = SVC[id]; if (!d) return;
    svcTabs.forEach(function (t) {
      var on = t.dataset.svc === id;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (on) { svcPanel.setAttribute('aria-labelledby', t.id); if (focus) t.focus(); if (t.scrollIntoView && window.innerWidth < 1024) t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }
    });
    var img = $('#svcImg'); img.hidden = false; img.src = 'img/' + d.img + '.webp'; img.width = d.w; img.height = d.h; img.alt = d.alt;
    svcFig.classList.remove('is-swap'); void svcFig.offsetWidth; svcFig.classList.add('is-swap');
    $('#svcNo').textContent = d.n + ' / 07';
    $('#svcLede').textContent = d.lede;
    $('#svcSpec').innerHTML = d.spec.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    $('#svcScope').innerHTML = d.scope.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');
    $('#svcCta').dataset.scopeType = d.type;
  }
  svcTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pickSvc(t.dataset.svc); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = (i + 1) % svcTabs.length;
      else if (k === 'ArrowUp' || k === 'ArrowLeft') n = (i - 1 + svcTabs.length) % svcTabs.length;
      else if (k === 'Home') n = 0; else if (k === 'End') n = svcTabs.length - 1;
      if (n !== null) { e.preventDefault(); pickSvc(svcTabs[n].dataset.svc, true); }
    });
  });
  $('#svcCta').addEventListener('click', function () { sbPreselect(this.dataset.scopeType); });

  /* ================= COUNT-UP ================= */
  onView($('#scaleGrid'), function () {
    if (RM) return;
    var els = $$('[data-count]'), t0 = performance.now(), D = 1500;
    (function tick(now) {
      var p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
      els.forEach(function (el) { el.textContent = fmt(parseFloat(el.dataset.count) * e, +el.dataset.dec); });
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }, { threshold: 0.25 });

  /* ================= CUT / FILL SECTION ================= */
  (function () {
    var cf = $('#cf'), g = $('#cfDyn'); if (!cf) return;
    var PAD = 210, X0 = 130, X1 = 260, X2 = 940, X3 = 1070, BOT = 400;
    var eg = function (x) { return 205 + 58 * Math.sin((x - 560) / 1200 * Math.PI * 2 * 0.95); };
    var des = function (x) {
      if (x <= X0 || x >= X3) return eg(x);
      if (x < X1) return eg(X0) + (PAD - eg(X0)) * (x - X0) / (X1 - X0);
      if (x <= X2) return PAD;
      return PAD + (eg(X3) - PAD) * (x - X2) / (X3 - X2);
    };
    var XC = 577; for (var x = 400; x < 800; x++) { if (eg(x) >= PAD) { XC = x; break; } }
    var pts = function (fn, a, b, rev) { var o = []; for (var x = a; x <= b; x += 10) o.push([x, fn(x)]); if ((b - a) % 10) o.push([b, fn(b)]); if (rev) o.reverse(); return o; };
    var P = function (arr) { return arr.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); };
    var low = function (x) { return Math.max(eg(x), des(x)); };
    var baseSoil = P(pts(low, 0, 1200)) + ' L1200 ' + BOT + ' L0 ' + BOT + ' Z';
    var cutWedge = P(pts(eg, X0, XC).concat(pts(des, X0, XC, true))) + ' Z';
    var fillReg = P(pts(des, XC, X3).concat(pts(eg, XC, X3, true))) + ' Z';
    $('#cfFillClipPath').setAttribute('d', fillReg);
    var h = '';
    h += '<path d="' + baseSoil + '" fill="#1c1c1b"/><path d="' + baseSoil + '" fill="url(#hatchEarth)"/>';
    h += '<g class="cutw"><path d="' + cutWedge + '" fill="#1c1c1b"/><path d="' + cutWedge + '" fill="url(#hatchEarth)"/></g>';
    // step 2: cut hatch + fill outline
    h += '<g class="s2 s2only"><path d="' + cutWedge + '" fill="url(#hatchCut)" opacity=".85"/><path d="' + fillReg + '" fill="url(#dots)" opacity=".55"/><path d="' + fillReg + '" fill="none" stroke="#8C8C88" stroke-width="1.5" stroke-dasharray="6 5"/>';
    h += '<text x="318" y="194" class="t-y">CUT 4,800 CU YD</text><text x="660" y="236" class="t-y">FILL 4,650 CU YD</text></g>';
    // step 3: lifts
    h += '<g clip-path="url(#fillClip)">';
    var maxY = Math.ceil(eg(X2 - 60)) + 14, k = 0;
    for (var y = maxY; y > PAD; y -= 12) {
      var top = Math.max(PAD, y - 12);
      h += '<g class="s3 lift" style="--k:' + k + '"><rect x="' + XC + '" y="' + top + '" width="' + (X3 - XC) + '" height="' + (y - top) + '" fill="' + (k % 2 ? '#77766f' : '#63625c') + '"/><line x1="' + XC + '" x2="' + X3 + '" y1="' + top + '" y2="' + top + '" stroke="#111" stroke-width="1.5"/></g>';
      k++;
    }
    h += '</g>';
    h += '<g class="s3"><path d="M780 250 V292" stroke="#EFEDE6" stroke-width="1.2"/><circle cx="780" cy="250" r="3" fill="#EFEDE6"/><text x="640" y="310">8 IN. LIFTS, EACH TESTED TO 98% PROCTOR</text></g>';
    // existing grade
    h += '<g class="s12"><path d="' + P(pts(eg, 0, 1200)) + '" fill="none" stroke="#EFEDE6" stroke-width="2.5" stroke-dasharray="10 6"/>';
    h += '<text x="30" y="' + (eg(40) - 18).toFixed(0) + '">EXISTING GRADE</text>';
    [[X1, 'EL. 618.4', -18], [XC, 'EL. 612.0', -18], [X2, 'EL. 606.9', 26]].forEach(function (s) {
      var yy = eg(s[0]);
      h += '<path d="M' + (s[0] - 6) + ' ' + (yy - 6).toFixed(1) + 'l12 12m0 -12l-12 12" stroke="#EFEDE6" stroke-width="1.5"/><text x="' + (s[0] + 10) + '" y="' + (yy + s[2]).toFixed(0) + '" class="t-m">' + s[1] + '</text>';
    });
    h += '</g>';
    // finished grade
    h += '<g class="s2"><path class="fgline" pathLength="1" d="' + P(pts(des, X0, X3)) + '" fill="none" stroke="#FFD100" stroke-width="3.5"/><text x="968" y="198" class="t-y">FINISHED GRADE 612.00</text></g>';
    // step 4: base + slab
    h += '<g class="s4"><rect x="300" y="203" width="600" height="7" fill="#3a3a37"/><rect x="300" y="203" width="600" height="7" fill="url(#dots)"/>';
    var slab = 'M300 190 H900 V228 H874 L860 203 H340 L326 228 H300 Z';
    h += '<path d="' + slab + '" fill="#C9C7BF"/><path d="' + slab + '" fill="url(#conc)" opacity=".5"/><path d="' + slab + '" fill="none" stroke="#EFEDE6" stroke-width="1.5"/>';
    h += '<path d="M312 197 H888" stroke="#111" stroke-width="2.4" stroke-dasharray="2 12" stroke-linecap="round"/>';
    h += '<path d="M300 70 V182 M900 70 V182" stroke="#EFEDE6" stroke-width="1" stroke-dasharray="3 4"/><path d="M300 86 H900" stroke="#EFEDE6" stroke-width="1.5"/><path d="M293 93 l14 -14 M893 93 l14 -14" stroke="#FFD100" stroke-width="2.5"/>';
    h += '<text x="600" y="76" text-anchor="middle">PAD 240\'-0"</text>';
    h += '<path d="M470 190 V128" stroke="#EFEDE6" stroke-width="1.2"/><circle cx="470" cy="190" r="3" fill="#EFEDE6"/><text x="478" y="134">5 IN. SLAB, 4000 PSI, LASER-SCREEDED</text>';
    h += '<path d="M560 207 V346" stroke="#EFEDE6" stroke-width="1.2"/><circle cx="560" cy="207" r="3" fill="#EFEDE6"/><text x="420" y="364">4 IN. STONE BASE + 10-MIL VAPOR BARRIER</text>';
    h += '<path d="M313 226 L250 300" stroke="#EFEDE6" stroke-width="1.2"/><circle cx="313" cy="226" r="3" fill="#EFEDE6"/><text x="110" y="318">THICKENED EDGE</text>';
    h += '<path d="M930 172 l9 14 l9 -14 z" fill="none" stroke="#FFD100" stroke-width="1.6"/><text x="954" y="170" class="t-y">FFE 612.50</text></g>';
    g.innerHTML = h;
    $$('text', g).forEach(function (t) { t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke', '#111'); t.setAttribute('stroke-width', '6'); t.setAttribute('stroke-linejoin', 'round'); });

    var CAP = {
      1: ['Existing grade', 'The site as surveyed: six feet higher on one side of the building than the other. The dashed line is the ground we find, with spot elevations from the topo.'],
      2: ['Cut and fill', 'The yellow line is finished grade. Soil above it is cut and soil below it is filled. On a balanced site the two quantities nearly match, so little is hauled in or out.'],
      3: ['Compacted lifts', 'Fill goes down in 8 inch loose lifts, is moisture-conditioned, rolled and tested before the next one. Skip this and the slab settles where the fill is deepest.'],
      4: ['Base and slab', 'Four inches of crushed stone, a 10-mil vapor barrier, then a 4000 psi slab with thickened edges. Cylinders are broken at 7 and 28 days.']
    };
    var timers = [];
    function setStep(n) {
      cf.dataset.step = n;
      $$('.cf-step', cf).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.step === n)); });
      $('#cfCap').innerHTML = '<h3>' + CAP[n][0] + '</h3><p>' + CAP[n][1] + '</p>';
    }
    function stop() { timers.forEach(clearTimeout); timers = []; }
    function play() {
      stop(); setStep(1);
      [2, 3, 4].forEach(function (n, i) { timers.push(setTimeout(function () { setStep(n); }, (i + 1) * (RM ? 900 : 2100))); });
    }
    $$('.cf-step', cf).forEach(function (b) { b.addEventListener('click', function () { stop(); setStep(+b.dataset.step); }); });
    $('#cfPlay').addEventListener('click', play);
    onView($('.cf-stage'), function () { if (!RM) play(); }, { threshold: 0.45 });
  })();

  /* ================= GANTT ================= */
  (function () {
    var gantt = $('#gantt'); if (!gantt) return;
    var rows = $$('.g-row', gantt);
    function pick(r) {
      rows.forEach(function (x) { x.setAttribute('aria-pressed', String(x === r)); });
      $('#ganttTitle').textContent = $('.g-name', r).lastChild.textContent;
      $('#ganttText').innerHTML = r.parentNode.querySelector('.g-detail').innerHTML;
    }
    rows.forEach(function (r) { r.addEventListener('click', function () { pick(r); }); });
    pick(rows[0]);
    var gt; function play() { clearTimeout(gt); gantt.classList.remove('is-play'); void gantt.offsetWidth; gantt.classList.add('is-play'); gt = setTimeout(function () { gantt.classList.remove('is-play'); }, 3200); }
    $('#ganttPlay').addEventListener('click', play);
    onView(gantt, play, { threshold: 0.3 });
  })();

  /* ================= FLEET ================= */
  (function () {
    var FLEET = [
      { id: 'EX', name: 'Excavators', qty: 6, img: 'fl-excavator', w: 1200, h: 800, alt: 'A tracked excavator working the edge of a freshly opened cut in an open field',
        blurb: 'The first machines on site and usually the last to leave. Every production unit carries a 3D model of the job in the cab.',
        spec: [['Operating weight', '49,000 to 81,000 lb'], ['Reach / dig depth', '35 ft / 24 ft'], ['Typical use', 'Bulk excavation, trenching, loading trucks'], ['Machine control', 'GPS, 3D']] },
      { id: 'DZ', name: 'Dozers', qty: 5, img: 'fl-dozer', w: 1200, h: 675, alt: 'A large bulldozer pushing red clay on a mass grading cut',
        blurb: 'Mass grading is dozer work. Ours cut to the model, so the pad is within a tenth before the grader ever shows up.',
        spec: [['Operating weight', '20,000 to 48,000 lb'], ['Blade', '10 to 13 ft, six-way and semi-U'], ['Typical use', 'Mass grading, spreading fill, clearing'], ['Machine control', 'GPS, 3D']] },
      { id: 'MG', name: 'Motor grader', qty: 2, img: 'fl-grader', w: 1200, h: 900, alt: 'A motor grader finishing a red-dirt road under a big sky',
        blurb: 'The finishing tool. Subgrade for paving and long building pads gets its last pass from the moldboard.',
        spec: [['Operating weight', '41,000 lb'], ['Blade', '14 ft moldboard'], ['Typical use', 'Fine grading subgrade, roads and parking fields'], ['Tolerance', 'Plus or minus 0.05 ft']] },
      { id: 'SS', name: 'Skid steers', qty: 9, img: 'fl-skid', w: 1200, h: 675, alt: 'A compact track loader with a toothed bucket on freshly turned ground, backlit by the sun',
        blurb: 'Compact track loaders go where the big iron cannot: backyards, inside footings and between buildings.',
        spec: [['Operating weight', '8,600 to 11,500 lb'], ['Rated capacity', '2,700 to 3,500 lb'], ['Typical use', 'Backfill, fine grade in tight sites, forestry mulching'], ['Attachments', 'Bucket, forks, auger, mulcher, broom']] },
      { id: 'RL', name: 'Compaction rollers', qty: 4, img: 'fl-roller', w: 1200, h: 904, alt: 'A smooth-drum roller compacting a wide strip of sandy subgrade beside a road',
        blurb: 'Smooth drum for stone and sand, padfoot for clay. Every lift is rolled, then tested before the next one goes down.',
        spec: [['Operating weight', '15,000 to 27,000 lb'], ['Drum', '66 to 84 in., smooth and padfoot'], ['Typical use', 'Compacting fill lifts, subgrade and stone base'], ['Target', '95 to 98% standard Proctor']] },
      { id: 'CP', name: 'Concrete pump', qty: 2, img: 'fl-pump', w: 1200, h: 1600, alt: 'A boom pump reaching over formwork and block walls on a building site',
        blurb: 'When the truck cannot reach the pour, the boom can. Owning the pump means the pour happens on our schedule.',
        spec: [['Boom', '38 m truck-mounted'], ['Vertical reach', '124 ft'], ['Output', 'Up to 150 cu yd per hour'], ['Typical use', 'Slabs, walls and footings without truck access']] },
      { id: 'LS', name: 'Laser screed', qty: 2, img: 'fl-screed', w: 1200, h: 800, alt: 'A crew striking off fresh concrete with a powered screed on a wide pour',
        blurb: 'A laser-guided screed head strikes the slab off to a plane the eye cannot check. It is how warehouse floors get their flatness numbers. Photo shows a hand-guided power screed on a smaller pour.',
        spec: [['Screed head', '10 to 12 ft'], ['Guidance', 'Rotating laser, auto-levelling'], ['Flatness', 'FF 50 and above achievable'], ['Typical use', 'Warehouse, retail and industrial floors']] },
      { id: 'HT', name: 'Haul trucks', qty: 11, img: 'fl-haul', w: 1200, h: 900, alt: 'A dump trailer tipped up after unloading large stone at dusk',
        blurb: 'Tri-axles and end-dumps for fill, stone and export. Loads are counted, so the dirt quantities on the pay app are real.',
        spec: [['Capacity', '16 to 18 cu yd per load'], ['Payload', 'About 20 tons'], ['Typical use', 'Import and export of fill, stone delivery, rip-rap'], ['Tracking', 'Load count by ticket']] }
    ];
    var list = $('#fleetList'), fig = $('.fleet-fig');
    list.innerHTML = FLEET.map(function (f, i) { return '<button type="button" class="fl-btn" data-i="' + i + '" data-qty="' + f.qty + (f.qty > 1 ? ' units' : ' unit') + '" aria-pressed="' + (i === 0) + '"><i>' + f.id + '-0' + (i + 1) + '</i><b>' + esc(f.name) + '</b></button>'; }).join('');
    function pick(i, anim) {
      var f = FLEET[i];
      $$('.fl-btn', list).forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
      var img = $('#fleetImg'); img.hidden = false; img.src = 'img/' + f.img + '.webp'; img.width = f.w; img.height = f.h; img.alt = f.alt;
      if (anim) { fig.classList.remove('is-swap'); void fig.offsetWidth; fig.classList.add('is-swap'); }
      $('#fleetId').textContent = f.id + '-0' + (i + 1); $('#fleetQty').textContent = f.qty + ' units';
      $('#fleetName').textContent = f.name; $('#fleetBlurb').textContent = f.blurb;
      $('#fleetSpec').innerHTML = f.spec.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    }
    list.addEventListener('click', function (e) { var b = e.target.closest('.fl-btn'); if (b) pick(+b.dataset.i, true); });
    pick(0, false);
  })();

  /* ================= PROJECTS ================= */
  (function () {
    var PROJ = [
      { img: 'g-paving', w: 1200, h: 799, cat: 'commercial', t: 'Riverfront plaza paving', m: 'Decatur / 38,000 sq ft of site concrete', alt: 'Crews placing a curved concrete plaza with an excavator and loader working behind them', c: 'w6' },
      { img: 'g-dozer', w: 1200, h: 675, cat: 'sitework', t: 'Mass grading, phase 1', m: 'Limestone County / 40 acres', alt: 'A dozer cutting long passes across a wide tract of bare earth, seen from above', c: 'w6 h1' },
      { img: 'g-wall', w: 1200, h: 900, cat: 'walls', t: 'Cast-in-place wall', m: 'Huntsville / 14 ft exposed height', alt: 'A tall cast-in-place concrete retaining wall with a skid steer working at its base', c: 'w3 h1' },
      { img: 'g-drive', w: 1200, h: 800, cat: 'residential', t: 'Driveway replacement', m: 'Hartselle / 5 in., 4000 psi', alt: 'A wide broom-finished concrete driveway leading to a detached garage', c: 'w3 h1' },
      { img: 'g-mat', w: 1200, h: 804, cat: 'commercial', t: 'Mat foundation pour', m: 'Huntsville / pumped, 620 cu yd', alt: 'A worker guiding a pump hose over a dense rebar mat in a deep foundation', c: 'w5' },
      { img: 'g-grader', w: 900, h: 1244, cat: 'sitework', t: 'Subdivision fine grade', m: 'Athens / 61 lots', alt: 'A motor grader on a freshly graded street bed with a worker walking alongside', c: 'w3 h3' },
      { img: 'g-terrace', w: 900, h: 1350, cat: 'walls', t: 'Terraced stone walls', m: 'Cullman / three tiers on a hillside', alt: 'Three tiers of dry-stacked stone retaining walls stepping up a green slope', c: '' },
      { img: 'g-rebar', w: 1200, h: 786, cat: 'commercial', t: 'Distribution centre slab', m: 'Athens / rebar mat before the pour', alt: 'A worker tying reinforcing steel on a very large slab, seen from above', c: 'w5 h1' },
      { img: 'g-footing', w: 900, h: 1200, cat: 'residential', t: 'Garage footings', m: 'Priceville / pumped pier footings', alt: 'Concrete being pumped into a square footing excavation', c: '' },
      { img: 'g-bench', w: 1200, h: 800, cat: 'sitework', t: 'Haul road and bench cut', m: 'Florence / 22 ft of cut', alt: 'A dozer working a haul road cut into a rocky hillside', c: 'w5' },
      { img: 'svc-walls', w: 1200, h: 900, cat: 'walls', t: 'Block wall at a basement cut', m: 'Hartselle / shored excavation', alt: 'Masons laying block at the base of a shored excavation', c: 'w3 h1' },
      { img: 'g-screed', w: 1200, h: 800, cat: 'residential', t: 'Patio pour', m: 'Cullman / hand-screeded, broom finish', alt: 'Hands pulling a screed board across fresh concrete between forms', c: 'h1' },
      { img: 'g-pier', w: 900, h: 1351, cat: 'commercial', t: 'Pier caps and grade beams', m: 'Madison / medical office', alt: 'Reinforcing cages standing in formed pier caps on a foundation', c: 'w3' },
      { img: 'fl-roller', w: 1200, h: 904, cat: 'sitework', t: 'Subgrade compaction', m: 'Decatur / road widening', alt: 'A roller compacting a long strip of sandy subgrade', c: 'w5 h1' },
      { img: 'g-curve', w: 1200, h: 800, cat: 'walls', t: 'Curved wall at a pond edge', m: 'Decatur / 180 lin ft', alt: 'A curved masonry retaining wall beside water with grass growing at its top', c: 'h1' }
    ];
    var grid = $('#projGrid'), count = $('#projCount'), lb = $('#lb'), cur = 0;
    grid.innerHTML = PROJ.map(function (p, i) {
      return '<button type="button" class="p-tile ph ' + p.c + '" data-i="' + i + '" data-cat="' + p.cat + '" aria-label="View photo: ' + esc(p.t) + ', ' + esc(p.m) + '">' +
        '<img src="img/' + p.img + '.webp" width="' + p.w + '" height="' + p.h + '" loading="lazy" alt="' + esc(p.alt) + '" onerror="this.hidden=true">' +
        '<span class="p-cat">' + p.cat + '</span><span class="p-cap"><b>' + esc(p.t) + '</b><span>' + esc(p.m) + '</span></span></button>';
    }).join('');
    var tiles = $$('.p-tile', grid);
    function filter(f) {
      var n = 0;
      tiles.forEach(function (t) {
        var show = f === 'all' || t.dataset.cat === f; t.hidden = !show;
        if (show) { n++; t.classList.remove('is-new'); void t.offsetWidth; t.classList.add('is-new'); }
      });
      $$('#projFilter .chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.f === f)); });
      count.textContent = 'Showing ' + n + ' of ' + tiles.length;
      grid.scrollLeft = 0;
    }
    $('#projFilter').addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (c) filter(c.dataset.f); });
    filter('all');
    function show(i) {
      cur = i; var p = PROJ[i], img = $('#lbImg');
      img.src = 'img/' + p.img + '.webp'; img.width = p.w; img.height = p.h; img.alt = p.alt;
      $('#lbCap').textContent = p.t + '. ' + p.m + '. Sample project, demo caption.';
    }
    function step(d) {
      var vis = tiles.filter(function (t) { return !t.hidden; }).map(function (t) { return +t.dataset.i; });
      var k = vis.indexOf(cur); show(vis[(k + d + vis.length) % vis.length]);
    }
    grid.addEventListener('click', function (e) {
      var t = e.target.closest('.p-tile'); if (!t) return;
      show(+t.dataset.i);
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    });
    $('#lbClose').addEventListener('click', function () { lb.close(); });
    $('#lbPrev').addEventListener('click', function () { step(-1); });
    $('#lbNext').addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
    lb.addEventListener('close', function () { var t = tiles[cur]; if (t && !t.hidden) t.focus(); });
  })();

  /* ================= BEFORE / AFTER (illustrated site plans) ================= */
  (function () {
    var before = $('#baBefore'), after = $('#baAfter'); if (!before) return;
    var seed = 7; var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var b = '<rect width="1200" height="640" fill="#D5D2C7"/>';
    for (var i = -1; i < 14; i++) {
      var d = '';
      for (var x = 0; x <= 1200; x += 30) {
        var y = 20 + i * 50 + 36 * Math.sin(x / 170 + i * 0.7) + 17 * Math.sin(x / 61 + i * 1.9) + x * 0.06;
        d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
      }
      var idx = (i + 1) % 4 === 0;
      b += '<path d="' + d + '" fill="none" stroke="#55554F" stroke-width="' + (idx ? 2.2 : 1) + '"/>';
      if (idx) b += '<text x="372" y="' + (20 + i * 50 + 36 * Math.sin(372 / 170 + i * 0.7) + 17 * Math.sin(372 / 61 + i * 1.9) + 372 * 0.06 - 5).toFixed(0) + '" font-size="15" fill="#111">' + (624 - (i + 1)) + '</text>';
    }
    for (var t = 0; t < 150; t++) {
      var tx = rnd() * 1200, ty = rnd() * 640, r = 9 + rnd() * 15;
      if (tx > 470 && tx < 640 && ty > 380 && ty < 500) continue;
      b += '<circle cx="' + tx.toFixed(0) + '" cy="' + ty.toFixed(0) + '" r="' + r.toFixed(0) + '" fill="rgba(17,17,17,.09)" stroke="#111" stroke-width="1.1" stroke-dasharray="5 2.5"/><circle cx="' + tx.toFixed(0) + '" cy="' + ty.toFixed(0) + '" r="1.6" fill="#111"/>';
    }
    b += '<path d="M40 560 C200 500 300 590 470 540 S720 470 860 520 S1080 600 1180 540" fill="none" stroke="#111" stroke-width="2.4" stroke-dasharray="16 5 3 5"/>';
    b += '<g font-size="16" font-weight="700" fill="#111" paint-order="stroke" stroke="#D5D2C7" stroke-width="6"><text x="640" y="508">CREEK</text><text x="486" y="372">EX. SHED (REMOVE)</text><text x="380" y="92">DENSE HARDWOOD, 6.2 AC</text><text x="380" y="622">EXISTING CONDITIONS, 14 FT OF FALL</text></g>';
    b += '<rect x="490" y="386" width="92" height="62" fill="#D5D2C7" stroke="#111" stroke-width="2"/><path d="M490 386 l92 62 M582 386 l-92 62" stroke="#111" stroke-width="1.2"/>';
    b += '<rect x="26" y="26" width="1148" height="588" fill="none" stroke="#111" stroke-width="2" stroke-dasharray="26 6 4 6"/>';
    before.innerHTML = b;

    var a = '<defs><pattern id="baGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#EFEDE6" stroke-opacity=".08"/></pattern><pattern id="baHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#FFD100" stroke-opacity=".5" stroke-width="1.2"/></pattern><clipPath id="baOut"><path clip-rule="evenodd" d="M0 0H1200V640H0Z M330 140H910V480H330Z"/></clipPath></defs>';
    a += '<rect width="1200" height="640" fill="#111"/><rect width="1200" height="640" fill="url(#baGrid)"/>';
    a += '<g clip-path="url(#baOut)" fill="none" stroke="#FFD100" stroke-opacity=".6" stroke-width="1.1">';
    for (var j = 0; j < 13; j++) { var yy = 26 + j * 50; a += '<path d="M0 ' + yy + ' C300 ' + (yy + 14) + ' 500 ' + (yy - 10) + ' 700 ' + (yy + 6) + ' S1050 ' + (yy + 20) + ' 1200 ' + (yy + 4) + '"/>'; }
    a += '</g>';
    a += '<rect x="26" y="26" width="1148" height="588" fill="none" stroke="#EFEDE6" stroke-width="2" stroke-dasharray="26 6 4 6"/>';
    a += '<rect x="44" y="44" width="1112" height="552" fill="none" stroke="#8C8C88" stroke-width="1.4" stroke-dasharray="3 9"/>';
    a += '<rect x="330" y="140" width="580" height="340" fill="#161615" stroke="#EFEDE6" stroke-width="1.5"/>';
    for (var s = 352; s <= 888; s += 24) a += '<path d="M' + s + ' 432 V478" stroke="#EFEDE6" stroke-width="1" stroke-opacity=".7"/>';
    a += '<path d="M340 432 H900" stroke="#EFEDE6" stroke-width="1" stroke-opacity=".7"/>';
    a += '<rect x="410" y="176" width="420" height="224" fill="url(#baHatch)" stroke="#FFD100" stroke-width="3.5"/>';
    a += '<path d="M300 118 H940" stroke="#EFEDE6" stroke-width="7"/>'; for (var w = 308; w < 940; w += 18) a += '<path d="M' + w + ' 122 l-7 12" stroke="#EFEDE6" stroke-width="1.4"/>';
    a += '<g fill="none" stroke="#EFEDE6"><ellipse cx="1050" cy="505" rx="92" ry="70" stroke-width="2"/><ellipse cx="1050" cy="505" rx="66" ry="48" stroke-width="1" stroke-dasharray="4 4"/><ellipse cx="1050" cy="505" rx="40" ry="27" stroke-width="1" stroke-dasharray="4 4"/></g>';
    a += '<path d="M352 506 H888 L962 506" fill="none" stroke="#FFD100" stroke-width="2.4" stroke-dasharray="12 6"/><rect x="343" y="497" width="18" height="18" fill="#111" stroke="#FFD100" stroke-width="2"/><rect x="879" y="497" width="18" height="18" fill="#111" stroke="#FFD100" stroke-width="2"/>';
    a += '<rect x="560" y="566" width="110" height="46" fill="url(#baHatch)" stroke="#EFEDE6" stroke-width="1.4"/>';
    a += '<g font-size="16" font-weight="700" fill="#EFEDE6" paint-order="stroke" stroke="#111" stroke-width="6"><text x="620" y="280" text-anchor="middle" fill="#FFD100" font-size="22">BUILDING PAD</text><text x="620" y="306" text-anchor="middle">48,000 SF / FFE 612.50</text><text x="620" y="462" text-anchor="middle" font-size="13">PARKING, 4 IN. CONCRETE ON 6 IN. STONE</text><text x="620" y="104" text-anchor="middle">SEGMENTAL RETAINING WALL, 310 LF</text><text x="620" y="540" text-anchor="middle" fill="#FFD100">18 IN. STORM PIPE TO POND</text><text x="1050" y="510" text-anchor="middle" font-size="13">POND</text><text x="686" y="596" font-size="13">STONE ENTRANCE</text><text x="62" y="586" font-size="13" fill="#B9B7AE">SILT FENCE AT LIMITS</text></g>';
    a += '<g transform="translate(1120 96)"><path d="M0 -30 L9 8 L0 1 L-9 8 Z" fill="#EFEDE6"/><text x="-6" y="28" font-size="16" font-weight="700" fill="#EFEDE6">N</text></g>';
    after.innerHTML = a;

    var frame = $('.ba-frame'), range = $('#baRange');
    var set = function () { frame.style.setProperty('--p', range.value + '%'); range.setAttribute('aria-valuetext', range.value + '% existing site shown'); };
    range.addEventListener('input', set); set();
  })();

  /* ================= FORM VALIDATION (shared) ================= */
  var uid = 0;
  function localToday() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function checkField(inp) {
    var v = inp.value.trim(), kind = inp.dataset.v, ok = true;
    if (inp.required && !v) ok = false;
    else if (v && kind === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    else if (v && kind === 'phone') { var dg = v.replace(/\D/g, ''); ok = dg.length === 10 || (dg.length === 11 && dg[0] === '1'); }
    else if (v && kind === 'url') ok = /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(v);
    else if (v && kind === 'future') ok = v >= localToday();
    var err = inp.parentNode.querySelector('.err');
    if (err) {
      if (!err.id) err.id = 'e-' + (++uid);
      err.hidden = ok;
      if (ok) { inp.removeAttribute('aria-invalid'); inp.removeAttribute('aria-describedby'); }
      else { inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', err.id); }
    }
    inp.classList.toggle('is-bad', !ok);
    return ok;
  }
  function wireForm(form) {
    $$('input, textarea', form).forEach(function (inp) {
      inp.addEventListener('blur', function () { if (inp.value.trim() || inp.classList.contains('is-bad')) checkField(inp); });
      inp.addEventListener('input', function () { if (inp.classList.contains('is-bad')) checkField(inp); });
    });
  }
  function validateForm(form) {
    var first = null;
    $$('input[required], input[data-v]', form).forEach(function (inp) { if (!checkField(inp) && !first) first = inp; });
    return first;
  }
  function ref(prefix) {
    var d = new Date(), s = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    var r = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '7');
    return prefix + '-' + s + '-' + r;
  }

  /* ================= PROJECT SCOPE BUILDER ================= */
  var sbPreselect = function () {};
  (function () {
    var sb = $('#sb'), form = $('#sbForm'); if (!sb) return;
    var steps = $$('.sb-step', form), prog = $$('#sbProg button'), back = $('#sbBack'), next = $('#sbNext');
    var NAMES = ['project', 'size', 'site', 'access', 'location', 'timing'];
    var TYPES = {
      slab: { label: 'Building slab or pad', dims: ['len', 'wid', 'thk'], volK: 'Concrete' },
      flatwork: { label: 'Driveway or flatwork', dims: ['len', 'wid', 'thk'], volK: 'Concrete' },
      foundation: { label: 'Foundation', dims: ['len', 'wid'], volK: 'Concrete', noVol: 'By design', hint: 'Enter the building footprint. Footing concrete depends on the structural design, so we take it off the drawings.' },
      grading: { label: 'Site grading', dims: ['acr', 'avg'], volK: 'Earthwork', hint: 'Area to be graded. Add an average depth of cut or fill if you know it and we will estimate the earthwork.' },
      clearing: { label: 'Land clearing', dims: ['acr'], volK: 'Earthwork', noVol: 'None', hint: 'Area to be cleared. An estimate to the nearest half acre is plenty.' },
      excavation: { label: 'Excavation', dims: ['len', 'wid', 'dep'], volK: 'Excavation' },
      wall: { label: 'Retaining wall', dims: ['len', 'hgt'], volK: 'Concrete', noVol: 'By design', hint: 'Wall length and the tallest exposed height. Walls over 4 ft need an engineered design.' }
    };
    var DIM_LAB = { len: 'Length', wid: 'Width', thk: 'Thickness', dep: 'Depth', hgt: 'Exposed height', acr: 'Area', avg: 'Average cut or fill' };
    var DIM_U = { len: 'ft', wid: 'ft', thk: 'in.', dep: 'ft', hgt: 'ft', acr: 'ac', avg: 'ft' };
    var cur = 0, maxSeen = 0, currentRef = '';

    var val = function (n) { var el = form.elements[n]; return el ? el.value : ''; };
    var num = function (n) { var v = parseFloat(val(n)); return isFinite(v) && v > 0 ? v : 0; };
    var checked = function (n) { return $$('input[name="' + n + '"]:checked', form).map(function (i) { return i.value; }); };
    var type = function () { return TYPES[val('ptype')] ? val('ptype') : ''; };

    function compute() {
      var t = type(), T = TYPES[t]; if (!T) return null;
      var o = { area: 0, areaU: 'sq ft', vol: null, volK: T.volK, acres: 0, noVol: T.noVol || '' };
      if (T.dims.indexOf('acr') > -1) {
        o.acres = num('acr'); o.area = o.acres * 43560;
        if (t === 'grading' && num('avg')) o.vol = o.area * num('avg') / 27;
        if (t === 'grading' && !num('avg')) o.noVol = 'Add a depth';
      } else if (t === 'wall') { o.area = num('len') * num('hgt'); o.areaU = 'sq ft of wall face'; }
      else {
        o.area = num('len') * num('wid');
        if (t === 'slab' || t === 'flatwork') o.vol = o.area * (num('thk') / 12) / 27;
        if (t === 'excavation') o.vol = o.area * num('dep') / 27;
      }
      return o;
    }
    function showDims() {
      var T = TYPES[type()]; if (!T) return;
      $$('.f[data-dim]', form).forEach(function (f) { f.hidden = T.dims.indexOf(f.dataset.dim) === -1; });
      $('#sbDimHint').textContent = T.hint || 'Estimates are fine. We measure on the site walk.';
      takeoff();
    }
    function takeoff() {
      var c = compute(); if (!c) return;
      $('#toArea').textContent = c.area ? fmt(c.area, c.area < 100 ? 1 : 0) : '0';
      $('#toAreaU').textContent = c.areaU + (c.acres ? ' (' + fmt(c.acres, 2) + ' ac)' : '');
      $('#toVolK').textContent = c.volK;
      $('#toVol').textContent = c.vol != null ? fmt(c.vol, c.vol < 100 ? 1 : 0) : (c.noVol || '0');
      $('#toVol').style.fontSize = c.vol == null && c.noVol ? '1.6rem' : '';
      $('#toNote').textContent = c.vol != null ? 'Approximate take-off from your numbers. No waste, thickened edges, swell or compaction factor included.' : 'Approximate area from your numbers. Volumes for this type of work come from the drawings or the site walk.';
    }
    function runSheet() {
      var T = TYPES[type()], rows = [], c = compute();
      rows.push(['Project', T ? T.label : 'Not selected yet']);
      if (T && c && c.area) rows.push(['Size', fmt(c.area) + ' ' + c.areaU + (c.vol != null ? ', about ' + fmt(c.vol, c.vol < 100 ? 1 : 0) + ' cu yd' : '')]);
      if (maxSeen >= 2) rows.push(['Site', [val('soil'), val('slope'), val('water')].join('. ')]);
      if (maxSeen >= 3 && checked('access').length) rows.push(['Access', checked('access').join('. ')]);
      if (val('city')) rows.push(['Location', val('city') + (val('addr').trim() ? ', ' + val('addr').trim() : '')]);
      if (val('when')) rows.push(['Timing', val('when')]);
      $('#sbRunList').innerHTML = rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    }
    function setErr(id, bad) { var e = $('#' + id); if (e) e.hidden = !bad; return bad; }
    function validate(i) {
      if (i === 0) return !setErr('err-ptype', !type());
      if (i === 1) {
        var T = TYPES[type()], bad = false;
        T.dims.forEach(function (d) {
          var inp = form.elements[d], need = d !== 'avg', b = need ? !(num(d) > 0) : (inp.value.trim() !== '' && !(num(d) > 0));
          inp.classList.toggle('is-bad', b); if (b) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid');
          bad = bad || b;
        });
        return !setErr('err-dims', bad);
      }
      if (i === 4) { var b2 = !val('city'); form.elements.city.classList.toggle('is-bad', b2); return !setErr('err-city', b2); }
      if (i === 5) return !setErr('err-when', !val('when'));
      return true;
    }
    function go(i, focus) {
      cur = i; maxSeen = Math.max(maxSeen, i);
      steps.forEach(function (s, j) { s.hidden = j !== i; });
      prog.forEach(function (b, j) {
        b.disabled = j > maxSeen;
        b.classList.toggle('is-done', j < i || (j <= maxSeen && j !== i));
        if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      back.hidden = i === 0;
      next.textContent = i === steps.length - 1 ? 'Generate request sheet' : 'Next: ' + NAMES[i + 1];
      if (i === 1) showDims();
      runSheet();
      if (focus) {
        var first = $('input:not([type=hidden]), select, textarea', steps[i]);
        var top = sb.getBoundingClientRect().top + window.scrollY - 80;
        if (Math.abs(window.scrollY - top) > 160) window.scrollTo({ top: top, behavior: RM ? 'auto' : 'smooth' });
        if (first) first.focus({ preventScroll: true });
      }
    }
    next.addEventListener('click', function () {
      if (!validate(cur)) { var bad = $('.is-bad, input[name="ptype"], input[name="when"]', steps[cur]); if (bad) bad.focus(); return; }
      if (cur < steps.length - 1) go(cur + 1, true); else generate();
    });
    back.addEventListener('click', function () { go(cur - 1, true); });
    prog.forEach(function (b, j) { b.addEventListener('click', function () { if (j <= maxSeen && (j < cur || validate(cur))) go(j, true); }); });
    form.addEventListener('input', function (e) {
      if (e.target.name === 'ptype') { setErr('err-ptype', false); showDims(); }
      if (e.target.closest('#sbDims')) { takeoff(); if (e.target.classList.contains('is-bad') && num(e.target.name)) { e.target.classList.remove('is-bad'); } }
      if (e.target.name === 'city' && val('city')) { e.target.classList.remove('is-bad'); setErr('err-city', false); }
      if (e.target.name === 'when') setErr('err-when', false);
      runSheet();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); next.click(); });
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'radio' && e.target.type !== 'checkbox') { e.preventDefault(); next.click(); } });

    sbPreselect = function (t) {
      if (!TYPES[t]) return;
      var r = $('input[name="ptype"][value="' + t + '"]', form); if (!r) return;
      backToForm(); r.checked = true; setErr('err-ptype', false); go(0, false); showDims();
    };

    function sketch(t, c) {
      var W = 520, H = 250, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Dimensioned sketch of the work area">';
      s += '<defs><pattern id="skH" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#111" stroke-width="1" stroke-opacity=".35"/></pattern></defs>';
      var a, b2, la, lb2;
      if (TYPES[t].dims.indexOf('acr') > -1) { var side = Math.sqrt(c.area); a = side; b2 = side; la = 'approx. ' + fmt(side) + ' ft'; lb2 = la; }
      else if (t === 'wall') { a = num('len'); b2 = num('hgt'); la = fmt(a, a % 1 ? 1 : 0) + " ft"; lb2 = fmt(b2, b2 % 1 ? 1 : 0) + ' ft'; }
      else { a = num('len'); b2 = num('wid'); la = fmt(a, a % 1 ? 1 : 0) + ' ft'; lb2 = fmt(b2, b2 % 1 ? 1 : 0) + ' ft'; }
      var ratio = Math.max(0.22, Math.min(4.2, a / b2)), mw = 330, mh = 140, rw = mw, rh = rw / ratio;
      if (rh > mh) { rh = mh; rw = rh * ratio; }
      var x = 60 + (mw - rw) / 2, y = 26 + (mh - rh) / 2;
      s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="url(#skH)" stroke="#111" stroke-width="2.5"/>';
      if (t === 'wall') s += '<path d="M20 ' + (y + rh).toFixed(1) + ' H' + (W - 60) + '" stroke="#111" stroke-width="1.5" stroke-dasharray="8 4"/>';
      var dy = y + rh + 26, dx = x + rw + 26;
      s += '<path d="M' + x.toFixed(1) + ' ' + dy.toFixed(1) + ' H' + (x + rw).toFixed(1) + ' M' + x.toFixed(1) + ' ' + (y + rh + 6).toFixed(1) + ' V' + (dy + 8).toFixed(1) + ' M' + (x + rw).toFixed(1) + ' ' + (y + rh + 6).toFixed(1) + ' V' + (dy + 8).toFixed(1) + '" stroke="#111" stroke-width="1.2" fill="none"/>';
      s += '<path d="M' + (x - 5).toFixed(1) + ' ' + (dy + 5).toFixed(1) + ' l10 -10 M' + (x + rw - 5).toFixed(1) + ' ' + (dy + 5).toFixed(1) + ' l10 -10" stroke="#111" stroke-width="2.4"/>';
      s += '<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (dy + 20).toFixed(1) + '" text-anchor="middle">' + esc(la) + '</text>';
      s += '<path d="M' + dx.toFixed(1) + ' ' + y.toFixed(1) + ' V' + (y + rh).toFixed(1) + ' M' + (x + rw + 6).toFixed(1) + ' ' + y.toFixed(1) + ' H' + (dx + 8).toFixed(1) + ' M' + (x + rw + 6).toFixed(1) + ' ' + (y + rh).toFixed(1) + ' H' + (dx + 8).toFixed(1) + '" stroke="#111" stroke-width="1.2" fill="none"/>';
      s += '<path d="M' + (dx - 5).toFixed(1) + ' ' + (y + 5).toFixed(1) + ' l10 -10 M' + (dx - 5).toFixed(1) + ' ' + (y + rh + 5).toFixed(1) + ' l10 -10" stroke="#111" stroke-width="2.4"/>';
      s += '<text x="' + (dx + 14).toFixed(1) + '" y="' + (y + rh / 2 + 4).toFixed(1) + '">' + esc(lb2) + '</text>';
      s += '<text x="20" y="' + (H - 8) + '" font-size="12">' + (t === 'wall' ? 'ELEVATION' : 'PLAN') + ', PROPORTIONAL SKETCH, NOT TO SCALE</text></svg>';
      return s;
    }
    function generate() {
      for (var i = 0; i < steps.length; i++) { if (!validate(i)) { go(i, true); return; } }
      var t = type(), T = TYPES[t], c = compute();
      currentRef = ref('BW-RFE');
      var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      var dimRows = T.dims.filter(function (d) { return num(d); }).map(function (d) { return [DIM_LAB[d], fmt(num(d), num(d) % 1 ? 2 : 0) + ' ' + DIM_U[d]]; });
      var dl = function (rows) { return '<dl>' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>'; };
      var ul = function (items, none) { return items.length ? '<ul>' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<ul><li>' + none + '</li></ul>'; };
      var qty = '<div class="rfe-qty"><div><span>Area</span><b>' + fmt(c.area, c.area < 100 ? 1 : 0) + '</b><i>' + esc(c.areaU) + (c.acres ? ', ' + fmt(c.acres, 2) + ' ac' : '') + ', approx.</i></div>' +
        '<div><span>' + esc(c.volK) + '</span><b>' + (c.vol != null ? fmt(c.vol, c.vol < 100 ? 1 : 0) : 'TBD') + '</b><i>' + (c.vol != null ? 'cu yd, approx.' : 'from drawings or site walk') + '</i></div></div>';
      var notes = val('notes').trim();
      var h = '<header class="rfe-tb">' +
        '<div class="rfe-co"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" fill="#111"/><path d="M8 8h15a7 7 0 0 1 4.6 12.3A7.4 7.4 0 0 1 24 32H8zm6 5.5v4.6h7.6a2.3 2.3 0 0 0 0-4.6zm0 9.6v3.4h9a1.7 1.7 0 0 0 0-3.4z" fill="#FFD100"/></svg><span>Bulwark<small>Concrete &amp; Sitework, Decatur AL (demo)</small></span></div>' +
        '<div class="rfe-title">Request for estimate<small>Prepared with the Bulwark project scope builder. All quantities approximate.</small></div>' +
        '<div class="rfe-meta"><span>Reference<b>' + currentRef + '</b></span><span>Date<b>' + esc(today) + '</b></span><span>Sheet<b>1 of 1</b></span><span>Pricing<b>Not yet priced</b></span></div>' +
        '</header><div class="rfe-body">' +
        '<section class="rfe-sec"><h4><i>1.0</i>Project</h4>' + dl([['Type', T.label], ['Requested by', val('role')], ['Location', val('city') + ', Alabama'], ['Site', val('addr').trim() || 'Address to be confirmed'], ['Timeframe', val('when')], ['Drawings', val('plans')]]) + '</section>' +
        '<section class="rfe-sec"><h4><i>2.0</i>Dimensions and take-off</h4>' + dl(dimRows) + qty + '</section>' +
        '<section class="rfe-sec rfe-sketch"><h4><i>2.1</i>Sketch</h4>' + sketch(t, c) + '</section>' +
        '<section class="rfe-sec"><h4><i>3.0</i>Site conditions</h4>' + dl([['Soil', val('soil')], ['Slope', val('slope')], ['Water', val('water')]]) + '<h4 style="margin-top:14px"><i>3.1</i>On the ground now</h4>' + ul(checked('exist'), 'Nothing reported') + '</section>' +
        '<section class="rfe-sec"><h4><i>4.0</i>Access limitations</h4>' + ul(checked('access'), 'None reported') + '</section>' +
        '<section class="rfe-sec"><h4><i>4.1</i>Notes from requester</h4><ul><li>' + (notes ? esc(notes) : 'No notes added') + '</li></ul></section>' +
        '<section class="rfe-sec wide"><h4><i>5.0</i>For the estimator</h4><ul><li>Site walk to confirm dimensions, grades and access</li><li>811 utility locate before any pricing of excavation</li><li>Geotechnical report or test pits where soil is unknown or filled</li><li>Written line-item estimate with inclusions, exclusions and unit prices</li></ul></section>' +
        '</div><footer class="rfe-footn"><b>No price is shown on this sheet.</b><span>Quantities are computed from the requester\'s own numbers and are approximate. They exclude waste, swell, compaction factor and anything found on site. Bulwark Concrete &amp; Sitework is a fictional demo company. This document was generated in the browser and has not been sent anywhere.</span></footer>';
      $('#rfeDoc').innerHTML = h;
      form.hidden = true; $('#sbProg').hidden = true; sb.classList.add('is-doc');
      $('#rfeWrap').hidden = false; $('#rfeActions').hidden = false; $('#rfeSubmitOpen').hidden = false; $('#rfeEdit').hidden = false;
      $('#rfeSend').hidden = true; $('#rfeDone').hidden = true;
      var top = sb.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: top, behavior: RM ? 'auto' : 'smooth' });
      $('#rfeDoc').focus({ preventScroll: true });
    }
    function backToForm() {
      form.hidden = false; $('#sbProg').hidden = false; sb.classList.remove('is-doc'); $('#rfeWrap').hidden = true;
    }
    $('#rfeEdit').addEventListener('click', function () { backToForm(); go(0, true); });
    $('#rfePrint').addEventListener('click', function () { window.print(); });
    var send = $('#rfeSend'); wireForm(send);
    $('#rfeSubmitOpen').addEventListener('click', function () { send.hidden = false; this.hidden = true; $('#r-name').focus(); });
    send.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validateForm(send); if (bad) { bad.focus(); return; }
      var btn = $('#rfeSubmit'); btn.classList.add('is-busy'); btn.textContent = 'Sending';
      setTimeout(function () {
        btn.classList.remove('is-busy'); btn.textContent = 'Send request';
        send.hidden = true; $('#rfeEdit').hidden = true;
        $('#rfeDoneRef').textContent = currentRef; $('#rfeDone').hidden = false; $('#rfeDone').focus();
      }, 900);
    });
    $('#rfeRestart').addEventListener('click', function () {
      form.reset(); send.reset(); maxSeen = 0; backToForm();
      $$('.is-bad', sb).forEach(function (x) { x.classList.remove('is-bad'); }); $$('.err', sb).forEach(function (x) { x.hidden = true; });
      go(0, true);
    });
    go(0, false);
  })();

  /* ================= BID FORM ================= */
  (function () {
    var form = $('#bidForm'); if (!form) return;
    wireForm(form);
    $('#b-due').min = localToday();
    var scopeErr = $('#err-bscope');
    form.addEventListener('change', function (e) { if (e.target.name === 'bscope' && $$('input[name="bscope"]:checked', form).length) scopeErr.hidden = true; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validateForm(form), scopes = $$('input[name="bscope"]:checked', form);
      scopeErr.hidden = scopes.length > 0;
      if (!bad && !scopes.length) bad = $('input[name="bscope"]', form);
      if (bad) { bad.focus(); return; }
      var btn = $('#bidSubmit'); btn.classList.add('is-busy'); btn.textContent = 'Sending';
      setTimeout(function () {
        btn.classList.remove('is-busy'); btn.textContent = 'Request a bid';
        var p = form.elements.due.value.split('-'), due = new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
        $('#bidRef').textContent = ref('BW-BID');
        $('#bidDoneText').textContent = 'In a live site, ' + form.elements.project.value.trim() + ' would now be in the estimating queue with ' + scopes.length + (scopes.length === 1 ? ' scope' : ' scopes') + ' to price and bids due ' + due + '. Next step: an estimator confirms receipt by email the same business day and sends any RFIs at least three working days before the due date. This is a demo, so nothing was sent or stored.';
        form.hidden = true; $('#bidDone').hidden = false; $('#bidDone').focus();
      }, 900);
    });
    $('#bidAgain').addEventListener('click', function () { form.reset(); form.hidden = false; $('#bidDone').hidden = true; $('#b-co').focus(); });
  })();

  /* ================= SERVICE AREA ================= */
  (function () {
    var NOTE = {
      decatur: 'Decatur: the yard, the shop and the estimating office. Most crews leave from here by 6:00 a.m.',
      huntsville: 'Huntsville and Madison: most of our commercial slab and site-package work. About 35 minutes from the yard.',
      athens: 'Athens and Limestone County: subdivision grading, industrial pads and a lot of red clay.',
      hartselle: 'Hartselle and Priceville: residential concrete, basements and retaining walls on sloped lots.',
      cullman: 'Cullman: land clearing, farm and shop pads, and commercial flatwork along the interstate.',
      florence: 'Florence and the Shoals: larger sitework packages. Mobilisation is priced into the bid.'
    };
    var btns = $$('#areaList button'), pins = $$('#mapPins .pin');
    function pick(c) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.city === c)); });
      pins.forEach(function (p) { p.classList.toggle('is-on', p.dataset.city === c); });
      $('#areaNote').textContent = NOTE[c];
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.city); }); });
    pins.forEach(function (p) { p.style.cursor = 'pointer'; p.addEventListener('click', function () { pick(p.dataset.city); }); });
  })();

  /* ================= STICKY MOBILE CTA ================= */
  var mcta = $('#mcta'), seen = { cta: true, foot: false };
  function updateMcta() { if (mcta) mcta.classList.toggle('is-on', !seen.cta && !seen.foot && menu.hidden); }
  if (mcta && 'IntersectionObserver' in window) {
    mcta.hidden = false;
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id === 'heroCta' ? 'cta' : 'foot'] = e.isIntersecting; });
      updateMcta();
    });
    mo.observe($('#heroCta')); mo.observe($('#foot'));
  }
})();
