/* Anvilcrest Roofing & Exteriors — demo concept by Williams Digital. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };

  /* number roll, wall-clock timed */
  function roll(el, to, fmt) {
    var from = parseFloat(el.getAttribute('data-n') || '0');
    el.setAttribute('data-n', to);
    if (reduced || from === to) { el.textContent = fmt(to); return; }
    var t0 = performance.now(), dur = 650;
    if (el._raf) cancelAnimationFrame(el._raf);
    (function tick(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (k < 1) el._raf = requestAnimationFrame(tick);
    })(t0);
  }
  function goTo(el, focusEl) {
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (focusEl) setTimeout(function () { focusEl.focus({ preventScroll: true }); }, reduced ? 0 : 600);
  }
  /* roving radio groups built from buttons */
  function radioGroup(group, onPick) {
    var items = $$('[role="radio"]', group);
    function pick(btn, focus) {
      items.forEach(function (b) { var on = b === btn; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; b.classList.toggle('is-on', on); });
      if (focus) btn.focus();
      onPick(btn);
    }
    items.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(b); });
      b.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        pick(items[(i + d + items.length) % items.length], true);
      });
    });
    return pick;
  }

  /* ---------- header + menu ---------- */
  var hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
  function onScroll() { hdr.classList.toggle('is-stuck', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function setMenu(open) {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open);
    $('.burger-t', burger).textContent = open ? 'Close' : 'Menu';
    hdr.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var a = $('a', menu); if (a) a.focus(); }
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  window.matchMedia('(min-width:1180px)').addEventListener('change', function (m) { if (m.matches && !menu.hidden) setMenu(false); });

  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-cur', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- hero headline: split into roofline steps ---------- */
  var h1 = $('.hero-h');
  function splitHead() {
    if ($('.hl', h1)) return;
    var text = h1.textContent.trim();
    var parts = text.match(/[^.!?]+[.!?]+/g);
    if (!parts || parts.length < 2 || parts.length > 4 || parts.join('').length !== text.length) { h1.classList.remove('is-split'); h1.classList.add('is-in'); return; }
    h1.textContent = '';
    parts.forEach(function (p, i) {
      var line = document.createElement('span'); line.className = 'hl'; line.style.setProperty('--n', i);
      var inner = document.createElement('span'); inner.textContent = p.trim();
      line.appendChild(inner); h1.appendChild(line);
      if (i < parts.length - 1) h1.appendChild(document.createTextNode(' '));
    });
    h1.classList.add('is-split');
    fitHead();
  }
  /* keep the longest line inside the column at any width */
  function fitHead() {
    h1.style.fontSize = '';
    var lines = $$('.hl > span', h1); if (!lines.length) return;
    var avail = h1.clientWidth, worst = 0;
    lines.forEach(function (l) {
      var ml = parseFloat(getComputedStyle(l.parentNode).marginLeft) || 0;
      worst = Math.max(worst, l.scrollWidth + ml);
    });
    if (worst > avail) h1.style.fontSize = (parseFloat(getComputedStyle(h1).fontSize) * avail / worst * 0.985) + 'px';
  }
  splitHead();
  requestAnimationFrame(function () { requestAnimationFrame(function () { h1.classList.add('is-in'); }); });
  document.addEventListener('wd:content', function () { splitHead(); h1.classList.add('is-in'); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHead);
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(fitHead, 120); });

  /* ---------- form helpers ---------- */
  function setErr(input, msg) {
    var f = input.closest('.field'); var e = document.getElementById(input.id + 'E');
    if (f) f.classList.toggle('is-bad', !!msg);
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    if (e) e.textContent = msg || '';
    return !msg;
  }
  var rules = {
    name: function (v) { return v.trim().length < 2 ? 'Enter your name so we know who to ask for.' : ''; },
    phone: function (v) { return v.replace(/\D/g, '').length < 10 ? 'Enter a 10-digit phone number, area code first.' : ''; },
    zip: function (v) { return /^\d{5}$/.test(v.trim()) ? '' : 'Enter the 5-digit ZIP code of the property.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@email.example.'; },
    address: function (v) { return v.trim().length < 5 ? 'Enter the street address of the property.' : ''; },
    city: function (v) { return v ? '' : 'Choose the town the property is in.'; }
  };
  function check(input) { var r = rules[input.name]; return r ? setErr(input, r(input.value)) : true; }
  function checkAll(inputs) {
    var bad = null;
    inputs.forEach(function (i) { if (!check(i) && !bad) bad = i; });
    if (bad) bad.focus();
    return !bad;
  }
  $$('input[required],select[required]').forEach(function (i) {
    i.addEventListener('blur', function () { if (i.value) check(i); });
    i.addEventListener('input', function () { if (i.getAttribute('aria-invalid')) check(i); });
  });
  $$('input[type=tel]').forEach(function (i) {
    i.addEventListener('input', function () {
      var d = i.value.replace(/\D/g, '').slice(0, 10), o = d;
      if (d.length > 6) o = '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
      else if (d.length > 3) o = '(' + d.slice(0, 3) + ') ' + d.slice(3);
      i.value = o;
    });
  });
  function busy(btn, then) { btn.classList.add('is-busy'); btn.setAttribute('aria-busy', 'true'); setTimeout(function () { btn.classList.remove('is-busy'); btn.removeAttribute('aria-busy'); then(); }, 900); }
  function showDone(form, done) { $('.form-body', form).hidden = true; done.hidden = false; done.focus({ preventScroll: true }); if (form.getBoundingClientRect().top < 80) form.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }
  $$('[data-reset]').forEach(function (b) {
    b.addEventListener('click', function () {
      var form = document.getElementById(b.getAttribute('data-reset'));
      form.reset(); $$('.is-bad', form).forEach(function (f) { f.classList.remove('is-bad'); }); $$('.err', form).forEach(function (e) { e.textContent = ''; });
      $('.form-done', form).hidden = true; $('.form-body', form).hidden = false;
      form.dispatchEvent(new CustomEvent('wd:reset'));
      var first = $('input,select', form); if (first) first.focus();
    });
  });

  /* ---------- storm form ---------- */
  var stormForm = $('#stormForm'), leakNote = $('#leakNote');
  function leakSync() { leakNote.hidden = stormForm.elements.stormLeak.value !== 'yes'; }
  $$('input[name=stormLeak]', stormForm).forEach(function (r) { r.addEventListener('change', leakSync); });
  stormForm.addEventListener('wd:reset', leakSync);
  stormForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!checkAll([stormForm.elements.name, stormForm.elements.phone, stormForm.elements.zip])) return;
    busy($('button[type=submit]', stormForm), function () {
      var leak = stormForm.elements.stormLeak.value === 'yes';
      $('#stormDoneT').textContent = 'Thanks, ' + stormForm.elements.name.value.trim().split(' ')[0] + '. ' + stormForm.elements.stormType.value + ' damage in ' + stormForm.elements.zip.value + (leak ? ', with an active leak: you are flagged for same-day dry-in.' : '.') + ' In a live site this would reach the dispatch desk. Here is what would happen next:';
      showDone(stormForm, $('#stormDone'));
    });
  });

  /* ---------- services ---------- */
  var svcs = $$('.svc'), svcWide = window.matchMedia('(min-width:1000px)');
  function openSvc(el) {
    svcs.forEach(function (s) { var on = s === el; s.classList.toggle('is-open', on); $('.svc-btn', s).setAttribute('aria-expanded', svcWide.matches ? on : true); });
  }
  svcs.forEach(function (s) {
    s.addEventListener('click', function (e) { if (!svcWide.matches || e.target.closest('a')) return; openSvc(s); });
    $('.svc-btn', s).addEventListener('focus', function () { if (svcWide.matches) openSvc(s); });
  });
  svcWide.addEventListener('change', function () { openSvc($('.svc.is-open') || svcs[0]); });
  openSvc(svcs[0]);
  [$('#svcRail'), $('#services')].forEach(function (el) { el.addEventListener('scroll', function () { if ((svcWide.matches || el.id === 'services') && el.scrollLeft) el.scrollLeft = 0; }); });

  /* ---------- roof system diagram ---------- */
  var stage = $('#sysStage'), sysList = $('#sysList'), sysToggle = $('#sysToggle');
  var layers = $$('.sys-layer', stage), sysSel = null;
  function setExploded(on) {
    stage.classList.toggle('is-exploded', on);
    sysToggle.setAttribute('aria-pressed', on);
    sysToggle.textContent = on ? 'Assemble the roof' : 'Explode the layers';
  }
  function selectLayer(key, from) {
    sysSel = (key === sysSel) ? null : key;
    stage.classList.toggle('has-sel', !!sysSel);
    layers.forEach(function (g) { var on = g.getAttribute('data-layer') === sysSel; g.classList.toggle('is-sel', on); g.setAttribute('aria-pressed', on); });
    $$('li', sysList).forEach(function (li) {
      var b = $('button', li), on = b.getAttribute('data-layer') === sysSel;
      li.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on);
      if (on && from === 'svg') li.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    });
  }
  layers.forEach(function (g) {
    g.addEventListener('click', function () { selectLayer(g.getAttribute('data-layer'), 'svg'); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectLayer(g.getAttribute('data-layer'), 'svg'); } });
  });
  $$('button', sysList).forEach(function (b) { b.addEventListener('click', function () { selectLayer(b.getAttribute('data-layer'), 'list'); }); });
  sysToggle.addEventListener('click', function () { setExploded(!stage.classList.contains('is-exploded')); });
  if ('IntersectionObserver' in window && !reduced) {
    stage.classList.add('is-pre');
    var sysIO = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      sysIO.disconnect();
      stage.classList.add('is-building'); setExploded(true);
      requestAnimationFrame(function () { stage.classList.remove('is-pre'); });
      setTimeout(function () { stage.classList.remove('is-building'); }, 2100);
    }, { threshold: 0.3 });
    sysIO.observe(stage);
  } else { setExploded(true); }

  /* ---------- materials ---------- */
  var MAT = {
    arch: { name: 'Architectural asphalt', desc: 'Two bonded layers give the dimensional look most new homes in Madison County already have. The best value per year of service, and every crew knows how to repair it.', look: 'Layered, shadowed courses in charcoal, weathered wood or slate grey', best: 'Most homes, and anyone selling within 15 years', m: [['Lifespan', '22 to 30 years', .5], ['Wind rating', '130 mph', .78], ['Hail resistance', 'Class 3', .6], ['Installed cost', '$450 to $600 per square', .32]] },
    impact: { name: 'Impact-rated shingle', desc: 'A rubberised asphalt blend that flexes under a hailstone instead of fracturing. Some insurers discount premiums for a Class 4 roof. Ask yours before you choose.', look: 'Nearly identical to architectural from the street', best: 'Open lots and anyone who has already claimed for hail once', m: [['Lifespan', '28 to 35 years', .62], ['Wind rating', '130 mph', .78], ['Hail resistance', 'Class 4, the top rating', 1], ['Installed cost', '$560 to $740 per square', .42]] },
    metal: { name: 'Standing-seam metal', desc: 'Continuous steel panels from eave to ridge with raised, locked seams and no exposed screws. Reflects summer heat and sheds a downpour faster than anything else we install.', look: 'Clean vertical lines in matte black, bronze, charcoal or galvalume', best: 'The house you plan to stay in, low slopes, and porch accents', m: [['Lifespan', '40 to 60 years', 1], ['Wind rating', '140 mph and up', .92], ['Hail resistance', 'Class 4, may dent cosmetically', .9], ['Installed cost', '$1,050 to $1,450 per square', .8]] },
    slate: { name: 'Synthetic slate', desc: 'Moulded polymer tiles cast from real quarried slate. A third of the weight, so most roof framing takes it without reinforcement, and a tile will not shatter when a limb comes down.', look: 'Chiselled-edge slate in mixed greys, hard to tell from stone at the kerb', best: 'Historic districts and steep, showpiece rooflines', m: [['Lifespan', '40 to 50 years', .85], ['Wind rating', '110 mph', .66], ['Hail resistance', 'Class 4', .95], ['Installed cost', '$1,250 to $1,700 per square', .95]] }
  };
  var matKey = 'arch', matMeters = $('#matMeters');
  function showMat(key) {
    matKey = key; var d = MAT[key];
    $('#matName').textContent = d.name; $('#matDesc').textContent = d.desc; $('#matLook').textContent = d.look; $('#matBest').textContent = d.best;
    if (!matMeters.children.length) {
      d.m.forEach(function () {
        var dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.innerHTML = '<b></b><span></span>'; dd.innerHTML = '<i></i><u></u><u></u><u></u>';
        matMeters.appendChild(dt); matMeters.appendChild(dd);
      });
    }
    var others = Object.keys(MAT).filter(function (k) { return k !== key; });
    d.m.forEach(function (row, i) {
      var dt = matMeters.children[i * 2], dd = matMeters.children[i * 2 + 1];
      $('b', dt).textContent = row[0]; $('span', dt).textContent = row[1];
      $('i', dd).style.setProperty('--v', row[2]);
      $$('u', dd).forEach(function (u, j) { u.style.setProperty('--v', MAT[others[j]].m[i][2]); u.title = MAT[others[j]].name; });
    });
  }
  radioGroup($('#matCards'), function (b) { showMat(b.getAttribute('data-mat')); });
  showMat('arch');
  $('#matToEst').addEventListener('click', function () { $('#estMat').value = matKey; calcEst(); goTo($('#estimator'), $('#estMat')); });

  /* ---------- before / after ---------- */
  var baStage = $('#baStage'), baRange = $('#baRange'), baTabs = $$('#baTabs [role=tab]');
  var BA = [
    'Madison. A 14-year-old three-tab roof bruised by spring hail, replaced with a Class 4 impact-rated shingle and new seamless gutters.',
    'Hampton Cove. A 24-year-old roof with algae streaking and curled tabs, replaced with matte black standing-seam metal.',
    'Decatur. Wind took the ridge and two slopes of shingles. Tarped the same evening, then re-roofed in architectural shingle with new gutters.'
  ];
  baRange.addEventListener('input', function () { baStage.style.setProperty('--pos', baRange.value + '%'); });
  function showBa(i, focus) {
    baTabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
    baStage.setAttribute('data-proj', i); baStage.setAttribute('aria-labelledby', 'baTab' + i);
    $('#baCap').textContent = BA[i];
    baRange.value = 50; baStage.style.setProperty('--pos', '50%');
    if (focus) baTabs[i].focus();
  }
  baTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showBa(i); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      e.preventDefault(); showBa((i + d + baTabs.length) % baTabs.length, true);
    });
  });
  showBa(0);

  /* ---------- estimator ---------- */
  var EST = {
    mat: { arch: ['Architectural asphalt', 450, 600], impact: ['Impact-rated shingle', 560, 740], metal: ['Standing-seam metal', 1050, 1450], slate: ['Synthetic slate', 1250, 1700] },
    pitch: { low: ['low pitch', 1.06, 1], std: ['standard pitch', 1.12, 1], steep: ['steep pitch', 1.25, 1.12] },
    when: { plan: 'Planning ahead: typical start in 3 to 5 weeks', season: 'This season: typical start in 2 to 3 weeks', leak: 'Leaking now: emergency dry-in within 24 hours' }
  };
  var estForm = $('#estForm'), estSize = $('#estSize'), estMat = $('#estMat'), est = {};
  function fillRange(r) { r.style.setProperty('--f', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }
  function calcEst() {
    var sqft = +estSize.value, stories = +estForm.elements.estStories.value, p = EST.pitch[estForm.elements.estPitch.value], m = EST.mat[estMat.value], when = estForm.elements.estWhen.value;
    var footprint = sqft / stories, area = footprint * p[1] * 1.1, squares = area / 100;
    var labour = p[2] * (stories === 2 ? 1.06 : 1);
    var lo = squares * m[1] * labour, hi = squares * m[2] * labour;
    if (when === 'leak') { lo += 350; hi += 750; }
    lo = Math.round(lo / 100) * 100; hi = Math.round(hi / 100) * 100;
    est = { lo: lo, hi: hi, sqft: sqft, stories: stories, pitch: p[0], mat: m[0], matKey: estMat.value, when: when, squares: squares };
    fillRange(estSize);
    $('#estSizeO').textContent = sqft.toLocaleString('en-US') + ' sq ft';
    roll($('#estLo'), lo, money); roll($('#estHi'), hi, money);
    $('#estSr').textContent = 'Preliminary estimate ' + money(lo) + ' to ' + money(hi) + '.';
    $('#estArea').textContent = (Math.round(area / 10) * 10).toLocaleString('en-US') + ' sq ft';
    $('#estSq').textContent = squares.toFixed(1);
    $('#estWhenO').textContent = EST.when[when];
    var a = [
      'Roof footprint taken as floor area divided by storeys: ' + Math.round(footprint).toLocaleString('en-US') + ' sq ft.',
      'Pitch factor ' + p[1].toFixed(2) + ' for ' + p[0] + ', plus 10% for overhangs and waste.',
      m[0] + ' at a sample ' + money(m[1]) + ' to ' + money(m[2]) + ' per square, installed.',
      'Includes tear-off of one existing layer, synthetic underlayment, ice and water shield at eaves and valleys, drip edge and ridge vent.'
    ];
    if (p[2] > 1) a.push('Steep-slope labour and safety set-up adds 12%.');
    if (stories === 2) a.push('Two-storey access adds 6%.');
    if (when === 'leak') a.push('Emergency tarp and dry-in adds a sample $350 to $750.');
    a.push('Not included: replacement decking, skylights, chimney rebuilds, gutters or permits.');
    $('#estAssume').innerHTML = a.map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }
  estForm.addEventListener('input', calcEst); estForm.addEventListener('change', calcEst);
  calcEst();

  /* ---------- roof age assessment ---------- */
  var AGEQ = [
    { q: 'How old is the roof?', hint: 'If you bought the house with it on, the inspection report usually says.', a: [['Under 8 years', 0], ['8 to 14 years', 2], ['15 to 20 years', 4], ['Over 20 years', 6], ['No idea', 3]] },
    { q: 'What is it made of?', a: [['Flat three-tab shingles', 2], ['Layered architectural shingles', 1], ['Metal', 0], ['Not sure', 1]] },
    { q: 'Standing in the yard, what do you see?', hint: 'Binoculars help. Please stay off the roof.', a: [['Nothing unusual', 0], ['Dark streaks, or granules in the gutters', 2], ['Curled, cracked or lifted shingles', 4], ['Missing shingles or bare patches', 6]] },
    { q: 'Any water stains on ceilings or in the attic?', a: [['None', 0], ['An old stain that has not grown', 2], ['A stain that is new or getting bigger', 5], ['It drips when it rains', 9]] },
    { q: 'Has hail or strong wind hit your street in the last year?', a: [['No', 0], ['Yes, and the roof was checked afterwards', 1], ['Yes, and nobody has looked', 3], ['Not sure', 1]] },
    { q: 'How does the upstairs or attic feel in summer?', a: [['Comfortable', 0], ['Warmer than the rest of the house', 1], ['Stifling, or the attic smells musty', 2]] }
  ];
  var AGER = [
    { h: 'Likely healthy', p: 'Nothing in your answers points to a roof in trouble. Keep up the seasonal checks and it should serve for years yet.', l: ['Run through the roof care checklist each season', 'Get a free inspection after any hail or 60 mph wind event'], cta: 'Book a free check-up' },
    { h: 'On the watch list', p: 'The roof is doing its job, with early signs of wear. Small repairs made now are what keep it out of the next category.', l: ['Have it inspected some time in the next 12 months', 'Ask about pipe boots, flashing and ridge caps, the usual first failures', 'Photograph each slope now as a baseline'], cta: 'Book a free inspection' },
    { h: 'Start planning a replacement', p: 'Your answers suggest a roof in the last stretch of its service life. It may have a few seasons left, but you want to choose the timing instead of a storm choosing it.', l: ['Book an inspection this season', 'Use the estimator above to set a budget', 'If a storm was involved, check your policy before the claim window closes'], cta: 'Book a free inspection' },
    { h: 'Act now', p: 'Signs like active leaks, missing shingles or growing stains mean water is likely reaching the deck. Every rain adds to the repair.', l: ['Request an inspection today. We can tarp the same day.', 'Move valuables and put a bucket under any drip', 'Photograph interior damage for your insurer'], cta: 'Request an urgent inspection' }
  ];
  var ageQ = $('#ageQ'), ageRes = $('#ageRes'), ageBack = $('#ageBack'), ageCount = $('#ageCount'), ageAns = [], ageI = 0;
  function ageShow(focus) {
    var d = AGEQ[ageI];
    ageRes.hidden = true; ageQ.hidden = false; $('.age-nav').hidden = false;
    $('#ageBar').style.setProperty('--p', ageI / AGEQ.length);
    ageBack.hidden = ageI === 0;
    ageCount.textContent = 'Question ' + (ageI + 1) + ' of ' + AGEQ.length;
    ageQ.innerHTML = '<h3 id="ageQH">' + d.q + '</h3>' + (d.hint ? '<p class="hint">' + d.hint + '</p>' : '') + '<div class="age-opts" role="group" aria-labelledby="ageQH">' +
      d.a.map(function (o, j) { return '<button type="button" data-j="' + j + '"' + (ageAns[ageI] === j ? ' class="is-pick" aria-pressed="true"' : '') + '>' + o[0] + '</button>'; }).join('') + '</div>';
    ageQ.classList.remove('is-swap'); void ageQ.offsetWidth; ageQ.classList.add('is-swap');
    if (focus) ageQ.focus({ preventScroll: true });
  }
  function ageDone() {
    var score = 0, drip = false;
    ageAns.forEach(function (j, i) { score += AGEQ[i].a[j][1]; if (i === 3 && j === 3) drip = true; });
    var band = score <= 4 ? 0 : score <= 10 ? 1 : score <= 16 ? 2 : 3; if (drip) band = 3;
    var r = AGER[band];
    ageQ.hidden = true; $('.age-nav').hidden = true; ageRes.hidden = false;
    $('#ageBar').style.setProperty('--p', 1);
    $('#ageResH').textContent = r.h; $('#ageResP').textContent = r.p; $('#ageToReq').textContent = r.cta;
    $('#ageResL').innerHTML = r.l.map(function (t) { return '<li>' + t + '</li>'; }).join('');
    var at = Math.min(.97, Math.max(.03, band * .25 + .125 + (drip ? .06 : 0)));
    $('#ageMeter').setAttribute('aria-label', 'Result: ' + r.h + '. Score ' + score + ' of 28.');
    $('#ageMeterI').style.setProperty('--at', 0.03);
    requestAnimationFrame(function () { requestAnimationFrame(function () { $('#ageMeterI').style.setProperty('--at', at); }); });
    ageRes.focus({ preventScroll: true });
  }
  ageQ.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-j]'); if (!b) return;
    ageAns[ageI] = +b.getAttribute('data-j');
    if (ageI < AGEQ.length - 1) { ageI++; ageShow(true); } else ageDone();
  });
  ageBack.addEventListener('click', function () { if (ageI > 0) { ageI--; ageShow(true); } });
  $('#ageAgain').addEventListener('click', function () { ageAns = []; ageI = 0; ageShow(true); });
  ageShow(false);

  /* ---------- financing ---------- */
  var PLANS = [{ n: 12, apr: 0, label: '12 months, 0% if paid in full' }, { n: 60, apr: 8.99, label: '60 months at 8.99% APR' }, { n: 120, apr: 10.99, label: '120 months at 10.99% APR' }];
  var finAmt = $('#finAmt'), finPlan = 1;
  function calcFin() {
    var P = +finAmt.value, pl = PLANS[finPlan], r = pl.apr / 1200;
    var pay = r ? P * r / (1 - Math.pow(1 + r, -pl.n)) : P / pl.n;
    fillRange(finAmt);
    $('#finAmtO').textContent = money(P);
    roll($('#finPay'), Math.round(pay), money);
    $('#finTot').textContent = pl.label + '. Total of payments ' + money(pay * pl.n) + (r ? ', of which ' + money(pay * pl.n - P) + ' is interest.' : ', no interest in this sample.');
  }
  finAmt.addEventListener('input', calcFin);
  radioGroup($('#finPlans'), function (b) { finPlan = +b.getAttribute('data-plan'); calcFin(); });
  calcFin();

  /* ---------- roof care ---------- */
  var careBtns = $$('#careAcc h3 button');
  careBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      careBtns.forEach(function (o) { var on = o === b && open; o.setAttribute('aria-expanded', on); document.getElementById(o.getAttribute('aria-controls')).hidden = !on; });
    });
  });
  var careBoxes = $$('#careAcc input[type=checkbox]');
  function careSync() { var n = careBoxes.filter(function (c) { return c.checked; }).length; $('#careCount').textContent = n + ' of ' + careBoxes.length + ' checked. Ticks are not saved.'; }
  careBoxes.forEach(function (c) { c.addEventListener('change', careSync); }); careSync();

  /* ---------- service area ---------- */
  var TOWNS = {
    huntsville: ['Huntsville', 'Home base. Crews leave the yard off Memorial Parkway at 6:30 each morning, so Five Points, Jones Valley and Blossomwood are first on the board.', 'Under 2 hours', 'Next business day', 'Architectural shingle, low-slope sections on mid-century ranches'],
    madison: ['Madison', 'Fifteen minutes down I-565. Lots of 2000s subdivisions whose original builder-grade roofs are all reaching the end together.', '2 to 3 hours', 'Next business day', 'First replacements on 18 to 22-year-old three-tab'],
    decatur: ['Decatur', 'Across the river. Open exposure off Wheeler Lake means more wind-lift and ridge damage than we see anywhere else.', '3 to 4 hours', 'Within 2 business days', 'Wind repairs, metal on lake houses'],
    athens: ['Athens', 'Up I-65 in Limestone County. Farmhouses, new builds and plenty of metal already on barns and shops.', '3 to 4 hours', 'Within 2 business days', 'Standing-seam metal, hail claims'],
    hampton: ['Hampton Cove', 'Over the mountain on 431. Steep, cut-up rooflines with lots of valleys, where flashing and ice and water shield matter most.', '2 to 3 hours', 'Next business day', 'Steep-slope architectural and impact-rated shingle'],
    ocr: ['Owens Cross Roads', 'South-east of the cove along the Flint River. Tree cover means debris damage and gutters that need real capacity.', '3 hours', 'Within 2 business days', 'Tree and debris repairs, six-inch gutters']
  };
  var townEls = $$('#towns .town'), townBtns = $$('#areaPick button');
  function showTown(key) {
    var d = TOWNS[key];
    townEls.forEach(function (g) { var on = g.getAttribute('data-town') === key; g.classList.toggle('is-on', on); g.setAttribute('aria-pressed', on); if (on) g.parentNode.appendChild(g); });
    townBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-town') === key); });
    $('#areaName').textContent = d[0]; $('#areaBlurb').textContent = d[1]; $('#areaTarp').textContent = d[2]; $('#areaInsp').textContent = d[3]; $('#areaRoof').textContent = d[4];
  }
  townEls.forEach(function (g) {
    g.addEventListener('click', function () { showTown(g.getAttribute('data-town')); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showTown(g.getAttribute('data-town')); g.focus(); } });
  });
  townBtns.forEach(function (b) { b.addEventListener('click', function () { showTown(b.getAttribute('data-town')); }); });
  showTown('huntsville');

  /* ---------- multi-step request ---------- */
  var reqForm = $('#reqForm'), steps = $$('.step', reqForm), reqNext = $('#reqNext'), reqBack = $('#reqBack'), reqI = 0, attached = null;
  var STEP_NAMES = ['Project', 'Property', 'Contact', 'Review'], NEXT = ['Next: property', 'Next: contact', 'Next: review', 'Send request'];
  function reqShow(i, back, focus) {
    reqI = i;
    steps.forEach(function (s, j) { s.hidden = j !== i; s.classList.remove('is-in', 'is-in-back'); });
    steps[i].classList.add(back ? 'is-in-back' : 'is-in');
    $('.btn-t', reqNext).textContent = NEXT[i];
    reqBack.hidden = i === 0;
    $('#reqBar').setAttribute('aria-valuenow', i + 1); $('#reqBar i').style.setProperty('--p', (i + 1) / steps.length);
    $$('#reqDots li').forEach(function (li, j) { li.classList.toggle('is-on', j === i); li.classList.toggle('is-done', j < i); });
    $('#reqStepSr').textContent = 'Step ' + (i + 1) + ' of ' + steps.length + ': ' + STEP_NAMES[i];
    if (i === 3) reqReview();
    if (focus) { var lg = $('legend', steps[i]); lg.tabIndex = -1; lg.focus({ preventScroll: true }); var top = reqForm.getBoundingClientRect().top; if (top < 70) window.scrollBy({ top: top - 90, behavior: reduced ? 'auto' : 'smooth' }); }
  }
  function reqValid(i) {
    if (i === 0) {
      var ok = !!reqForm.elements.service.value;
      $('#reqServiceE').textContent = ok ? '' : 'Choose the closest match. You can explain more on the next step.';
      if (!ok) $('input[name=service]', reqForm).focus();
      return ok;
    }
    if (i === 1) return checkAll([reqForm.elements.address, reqForm.elements.city]);
    if (i === 2) return checkAll([reqForm.elements.name, reqForm.elements.phone, reqForm.elements.email]);
    return true;
  }
  function reqReview() {
    var rows = [['Service', reqForm.elements.service.value], ['Timing', reqForm.elements.when.value], ['Property', reqForm.elements.address.value + ', ' + reqForm.elements.city.value], ['Roof age', reqForm.elements.roofAge.value || 'Not sure'], ['Name', reqForm.elements.name.value], ['Phone', reqForm.elements.phone.value], ['Email', reqForm.elements.email.value], ['Confirm by', reqForm.elements.contact.value]];
    if (reqForm.elements.notes.value.trim()) rows.splice(4, 0, ['Notes', reqForm.elements.notes.value.trim()]);
    if (attached) rows.splice(2, 0, ['Estimate', attached]);
    var dl = $('#reqReview'); dl.textContent = '';
    rows.forEach(function (r) { var d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1]; d.appendChild(dt); d.appendChild(dd); dl.appendChild(d); });
  }
  $$('input[name=service]', reqForm).forEach(function (r) { r.addEventListener('change', function () { $('#reqServiceE').textContent = ''; }); });
  reqNext.addEventListener('click', function () {
    if (!reqValid(reqI)) return;
    if (reqI < steps.length - 1) { reqShow(reqI + 1, false, true); return; }
    busy(reqNext, function () {
      var ref = 'AC-' + String(Math.floor(10000 + Math.random() * 89999));
      $('#reqDoneT').textContent = 'Thanks, ' + reqForm.elements.name.value.trim().split(' ')[0] + '. Demo reference ' + ref + ' for ' + reqForm.elements.service.value.toLowerCase() + ' at ' + reqForm.elements.address.value.trim() + ', ' + reqForm.elements.city.value + '. On a live site this is where the office would take over:';
      showDone(reqForm, $('#reqDone'));
    });
  });
  reqBack.addEventListener('click', function () { if (reqI > 0) reqShow(reqI - 1, true, true); });
  reqForm.addEventListener('submit', function (e) { e.preventDefault(); reqNext.click(); });
  reqForm.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('input:not([type=radio])')) { e.preventDefault(); reqNext.click(); } });
  function setAttached(t) { attached = t; $('#reqEst').hidden = !t; $('#reqEstT').textContent = t || ''; }
  $('#reqEstX').addEventListener('click', function () { setAttached(null); if (reqI === 3) reqReview(); });
  reqForm.addEventListener('wd:reset', function () { setAttached(null); reqShow(0); });
  reqShow(0);

  /* estimator -> request, pre-filled */
  $('#estGo').addEventListener('click', function () {
    var svc = est.matKey === 'metal' ? 'Standing-seam metal roof' : 'Roof replacement';
    $$('input[name=service]', reqForm).forEach(function (r) { r.checked = r.value === svc; });
    $('#reqServiceE').textContent = '';
    reqForm.elements.when.value = est.when === 'leak' ? 'It is leaking now' : est.when === 'season' ? 'This season' : 'Planning ahead';
    setAttached(money(est.lo) + ' to ' + money(est.hi) + ' preliminary. ' + est.mat + ', ' + est.sqft.toLocaleString('en-US') + ' sq ft, ' + (est.stories === 2 ? 'two storeys' : 'one storey') + ', ' + est.pitch + '.');
    if (!$('.form-body', reqForm).hidden) reqShow(1, false, false); else { $('.form-done', reqForm).hidden = true; $('.form-body', reqForm).hidden = false; reqShow(1); }
    goTo($('#request'), reqForm.elements.address);
  });

  /* ---------- sticky mobile CTA ---------- */
  var mcta = $('#mcta');
  if ('IntersectionObserver' in window) {
    var seen = {};
    var ctaIO = new IntersectionObserver(function (es) {
      es.forEach(function (en) { seen[en.target.id] = en.isIntersecting; });
      var on = !seen.heroCta && !seen.ftr && !seen.reqForm && !seen.stormForm && !seen.sysList;
      mcta.classList.toggle('is-on', on);
      mcta.setAttribute('aria-hidden', !on);
      $$('a', mcta).forEach(function (a) { a.tabIndex = on ? 0 : -1; });
    }, { threshold: 0 });
    ['heroCta', 'ftr', 'reqForm', 'stormForm', 'sysList'].forEach(function (id) { seen[id] = id === 'heroCta'; ctaIO.observe(document.getElementById(id)); });
  }
})();
