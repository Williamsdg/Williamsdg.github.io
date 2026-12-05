/* Corevolt Electric & Power — demo concept by Williams Digital. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };

  /* ---------------- header, menu, scroll spy ---------------- */
  var hdr = $('.hdr'), menu = $('#menu'), menuBtn = $('.menu-btn'), rail = $('.rail'), mcta = $('#mcta');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    hdr.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    updateCta();
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1080 && !menu.hidden) setMenu(false); });

  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      hdr.classList.toggle('is-solid', window.scrollY > 16);
      var max = document.documentElement.scrollHeight - window.innerHeight;
      rail.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var spyLinks = $$('.nav a, .rail a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id || 'top';
        spyLinks.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + id;
          a.classList.toggle('is-cur', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
        rail.classList.toggle('on-light', id === 'ev' || id === 'emergency');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach(function (s) { spy.observe(s); });

    var tr = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); tr.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('.tag.trace').forEach(function (t) { tr.observe(t); });
  } else {
    $$('.tag.trace').forEach(function (t) { t.classList.add('in'); });
  }

  /* sticky mobile CTA: hidden while the hero buttons or the footer are on screen */
  var ctaBlock = { hero: true, footer: false, menu: false, typing: false };
  function updateCta() {
    ctaBlock.menu = !menu.hidden;
    mcta.classList.toggle('is-off', ctaBlock.hero || ctaBlock.footer || ctaBlock.menu || ctaBlock.typing);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { ctaBlock[e.target.id === 'hero-cta' ? 'hero' : 'footer'] = e.isIntersecting; });
      updateCta();
    });
    co.observe($('#hero-cta')); co.observe($('#footer'));
  } else { ctaBlock.hero = false; }
  document.addEventListener('focusin', function (e) { ctaBlock.typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'radio'; updateCta(); });
  document.addEventListener('focusout', function () { ctaBlock.typing = false; updateCta(); });
  updateCta();

  /* ---------------- hero: one-line diagram power-up ---------------- */
  (function () {
    var svg = $('#oneline'); if (!svg) return;
    var srcEl = $('#hero-src'), roV = $('#ro-v'), roS = $('#ro-s'), btn = $('#outage-btn'), note = $('#outage-note');
    var T = {}, timers = [], onGen = false;
    $$('.tr', svg).forEach(function (p) {
      var on = p.cloneNode(false); on.setAttribute('class', 'tr-on'); on.setAttribute('pathLength', '1');
      var fl = p.cloneNode(false); fl.setAttribute('class', 'tr-fl');
      p.parentNode.appendChild(on); p.parentNode.appendChild(fl);
      T[p.getAttribute('data-k')] = [on, fl];
    });
    function trace(k, on) { T[k].forEach(function (el) { el.classList.toggle('on', on); }); }
    function node(n, on) { $('[data-n="' + n + '"]', svg).classList.toggle('on', on); }
    function load(i, on) {
      $('[data-l="' + i + '"]', svg).classList.toggle('on', on);
      $('[data-b="' + i + '"]', svg).classList.toggle('on', on);
      trace('b' + i, on);
    }
    function read(v, s) { roV.textContent = v; roS.textContent = s; }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function run(steps) {
      clear();
      var t = 0;
      steps.forEach(function (st) {
        t += reduce ? 0 : st[0];
        if (t === 0) st[1](); else timers.push(setTimeout(st[1], t));
      });
    }
    function loadsSteps(on, gap) {
      return [0, 1, 2, 3, 4, 5].map(function (i) { return [gap, function () { load(i, on); }]; });
    }
    function energise(fromGen) {
      return [
        [350, function () { node('ats', true); trace('feed', true); }],
        [350, function () { node('panel', true); read('240 V', fromGen ? 'on generator' : 'bus energised'); }]
      ].concat(loadsSteps(true, 130));
    }
    function startup() {
      read('0 V', 'powering up');
      run([
        [300, function () { node('util', true); trace('util', true); }],
        [420, function () { node('meter', true); trace('util2', true); read('120 V', 'powering up'); }]
      ].concat(energise(false)));
    }
    function outage() {
      onGen = true;
      btn.textContent = 'Restore utility power'; btn.setAttribute('aria-pressed', 'true');
      srcEl.textContent = 'Source: outage';
      note.textContent = 'Utility lost. The transfer switch senses it, starts the generator and moves the house over.';
      run([
        [0, function () {
          ['util', 'util2', 'feed'].forEach(function (k) { trace(k, false); });
          ['util', 'meter', 'ats', 'panel'].forEach(function (n) { node(n, false); });
          [0, 1, 2, 3, 4, 5].forEach(function (i) { load(i, false); });
          read('0 V', 'utility lost');
        }],
        [900, function () { node('gen', true); read('0 V', 'generator starting'); }],
        [700, function () { trace('gen', true); }],
        [500, function () { svg.classList.add('on-gen'); srcEl.textContent = 'Source: generator'; }]
      ].concat(energise(true)).concat([[200, function () {
        note.textContent = 'Running on generator. In a real install this takes roughly 10 to 30 seconds, hands-free.';
      }]]));
    }
    function restore() {
      onGen = false;
      btn.textContent = 'Simulate an outage'; btn.setAttribute('aria-pressed', 'false');
      note.textContent = 'Utility is back. The switch returns to the grid and the generator cools down and stops.';
      run([
        [0, function () { node('util', true); trace('util', true); }],
        [400, function () { node('meter', true); trace('util2', true); }],
        [500, function () { svg.classList.remove('on-gen'); srcEl.textContent = 'Source: utility'; read('240 V', 'bus energised'); }],
        [900, function () { trace('gen', false); node('gen', false); }]
      ]);
    }
    btn.addEventListener('click', function () { if (onGen) restore(); else outage(); });
    startup();
  })();

  /* ---------------- services: panel directory ---------------- */
  (function () {
    var btns = $$('.svc-b');
    var wide = window.matchMedia('(min-width: 920px)');
    function open(b, scroll) {
      var was = b.classList.contains('is-on');
      btns.forEach(function (x) {
        var on = x === b ? (wide.matches ? true : !was) : false;
        x.classList.toggle('is-on', on);
        x.setAttribute('aria-expanded', String(on));
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (scroll && !wide.matches && !was) {
        var top = b.getBoundingClientRect().top;
        if (top < 70 || top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + top - 80, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { open(b, true); });
      b.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        var n = btns[(i + (e.key === 'ArrowDown' ? 1 : btns.length - 1)) % btns.length];
        n.focus(); if (wide.matches) open(n);
      });
    });
    wide.addEventListener('change', function () { if (wide.matches && !$('.svc-b.is-on')) open(btns[0]); });
  })();

  /* ---------------- home electrical diagram ---------------- */
  (function () {
    var svg = $('#house-svg'); if (!svg) return;
    var Z = {
      service: { k: 'Zone 1 / utility drop, 120/240 V', t: 'Service drop and meter', d: 'Power arrives overhead from the utility pole, runs down the mast and through the meter. This is where a service upgrade begins, and the only part of the job the utility has to switch off for us.',
        l: ['100A to 200A service upgrades', 'Mast, weatherhead and meter base replacement after storm damage', 'Utility disconnect and reconnect scheduled for you'], a: 'Ask about a service upgrade', s: 'Panel upgrade' },
      panel: { k: 'Zone 2 / 200 A, 120/240 V', t: 'Main panel', d: 'The panel is where every circuit starts. If yours is full, warm, rusted, a fuse box or an obsolete brand, it limits everything else on this diagram.',
        l: ['200A panel replacements and service upgrades', 'AFCI/GFCI breakers and whole-home surge protection', 'Typed, accurate circuit directory'], a: 'Request a panel assessment', s: 'Panel upgrade' },
      kitchen: { k: 'Zone 3 / 20 A small-appliance circuits', t: 'Kitchen circuits', d: 'Kitchens carry more load per square foot than any other room. Code wants at least two 20A countertop circuits with GFCI protection, plus dedicated circuits for the fridge, dishwasher, disposal and microwave.',
        l: ['Remodel wiring and added countertop circuits', 'GFCI and AFCI protection brought up to code', 'Under-cabinet and island lighting'], a: 'Request residential service', s: 'Residential electrical' },
      hvac: { k: 'Zone 4 / 240 V, 30 to 60 A', t: 'Heating and cooling', d: 'Switching from a gas furnace to a heat pump, or adding a second system upstairs, changes the load on the panel. We run the new circuit and disconnect, and check the service can start the compressor without dimming the house.',
        l: ['Dedicated 240V circuits and outdoor disconnects', 'Heat pump and mini-split wiring', 'Load calculation before new equipment is ordered'], a: 'Request residential service', s: 'Residential electrical' },
      ev: { k: 'Zone 5 / 240 V, 48 A on a 60 A breaker', t: 'Garage EV charger', d: 'A hardwired Level 2 charger on its own 60A circuit adds roughly 25 to 40 miles of range per hour. We size the wire for the run, mount the unit where the cable reaches the port, and get it permitted and inspected.',
        l: ['Level 2 chargers, hardwired or plug-in', 'Load management when the panel is near capacity', 'Second-vehicle and detached-garage runs'], a: 'Read the EV install guide', s: '', h: '#ev' },
      generator: { k: 'Zone 6 / standby, 14 to 26 kW class', t: 'Generator and transfer switch', d: 'The generator sits on a pad outside. The automatic transfer switch sits between the meter and the panel, and it is the part that keeps generator power from feeding back onto the utility line while crews are working on it.',
        l: ['Standby generators on natural gas or propane', 'Service-rated automatic transfer switches', 'Annual maintenance before storm season'], a: 'Open the Generator Planning Tool', s: '', h: '#generators' },
      lighting: { k: 'Zone 7 / 120 V and low-voltage', t: 'Exterior lighting', d: 'Wall wash, soffit, path and driveway lighting on a photocell or timer. Done properly it uses wet-rated fittings, buried cable at the right depth and GFCI protection, so it still works after the third summer.',
        l: ['Entry, garage and soffit fixtures', 'Low-voltage landscape and dock lighting', 'Photocells, timers and smart controls'], a: 'Request a lighting visit', s: 'Lighting installation' }
    };
    $$('.ck', svg).forEach(function (p) {
      var f = p.cloneNode(false); f.setAttribute('class', 'ck-fl'); p.parentNode.appendChild(f);
    });
    var card = { k: $('#zc-k'), t: $('#zc-t'), d: $('#zc-d'), l: $('#zc-l'), a: $('#zc-a') };
    var cur = '';
    function activate(z) {
      if (z === cur || !Z[z]) return; cur = z;
      $$('[data-z]', svg).forEach(function (el) { el.classList.toggle('is-on', el.getAttribute('data-z') === z); });
      $$('.zone-list button').forEach(function (b) {
        var on = b.getAttribute('data-z') === z; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
      });
      var d = Z[z];
      card.k.textContent = d.k; card.t.textContent = d.t; card.d.textContent = d.d;
      card.l.innerHTML = ''; d.l.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; card.l.appendChild(li); });
      card.a.textContent = d.a; card.a.setAttribute('href', d.h || '#request');
      if (d.s) card.a.setAttribute('data-svc', d.s); else card.a.removeAttribute('data-svc');
    }
    $$('.zone', svg).forEach(function (g) {
      var z = g.getAttribute('data-z');
      g.addEventListener('mouseenter', function () { activate(z); });
      g.addEventListener('focus', function () { activate(z); });
      g.addEventListener('click', function () { activate(z); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(z); } });
    });
    $$('.zone-list button').forEach(function (b) { b.addEventListener('click', function () { activate(b.getAttribute('data-z')); }); });
    activate('panel');
  })();

  /* ---------------- Generator Planning Tool ---------------- */
  var planner = (function () {
    var box = $('#gp-chips'); if (!box) return null;
    /* SAMPLE planning assumptions only. run = running watts, start = extra watts while a motor starts.
       Arrays are indexed by the home-size choice. */
    var LOADS = [
      { id: 'lights', n: 'Lights and outlets', run: [900, 1200, 1600, 2200], start: 0, ess: 1, on: 1 },
      { id: 'fridge', n: 'Refrigerator', run: 700, start: 1400, ess: 1, on: 1 },
      { id: 'net', n: 'Internet, garage door, alarm', run: 400, start: 0, ess: 1, on: 1 },
      { id: 'hvac', n: 'Central HVAC', s: 'HVAC', run: [2800, 3800, 4800, 6200], start: [1700, 2200, 2700, 3000] },
      { id: 'well', n: 'Well pump', run: 1000, start: 1000, ess: 1 },
      { id: 'sump', n: 'Sump pump', run: 800, start: 500, ess: 1 },
      { id: 'med', n: 'Medical equipment', run: 400, start: 0, ess: 1 },
      { id: 'micro', n: 'Microwave, coffee, small appliances', run: 1500, start: 0, ess: 1 },
      { id: 'wh', n: 'Electric water heater', s: 'water heater', run: 4500, start: 0 },
      { id: 'range', n: 'Electric range', s: 'range', run: 3000, start: 0 },
      { id: 'dryer', n: 'Electric dryer', s: 'dryer', run: 5000, start: 0 },
      { id: 'ev', n: 'EV charger (Level 2)', s: 'EV charger', run: 11500, start: 0 }
    ];
    var SIZES = ['Under 1,500 sq ft', '1,500 to 2,500 sq ft', '2,500 to 3,500 sq ft', 'Over 3,500 sq ft'];
    var FUEL = { ng: 'Natural gas', lp: 'Propane (LP)', unsure: 'Not sure yet' };
    var BANDS = [
      { max: 5.5, t: 'Portable or small standby', c: '5 to 8 kW class, on an interlock or inlet', cov: 0.14 },
      { max: 10, t: 'Essential circuits', c: '10 to 14 kW class', cov: 0.33 },
      { max: 16, t: 'Managed whole-home', c: '18 to 22 kW class, with load management', cov: 0.62 },
      { max: 22, t: 'Whole-home', c: '22 to 26 kW class', cov: 0.86 },
      { max: 1e9, t: 'Large whole-home', c: '30 kW and up, often liquid-cooled', cov: 1 }
    ];
    var MAXKW = 36;
    var state = { size: 1, fuel: 'ng', on: {} };
    var pick = function (v) { return Array.isArray(v) ? v[state.size] : v; };

    LOADS.forEach(function (l) {
      state.on[l.id] = !!l.on;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.setAttribute('data-id', l.id); b.setAttribute('aria-pressed', String(!!l.on));
      b.innerHTML = '<b></b><small></small>';
      b.firstChild.textContent = l.n;
      b.addEventListener('click', function () { state.on[l.id] = !state.on[l.id]; b.setAttribute('aria-pressed', String(state.on[l.id])); update(); });
      box.appendChild(b);
    });
    /* gauge ticks */
    var ticks = $('#m-ticks'), NS = 'http://www.w3.org/2000/svg';
    for (var k = 0; k <= MAXKW; k += 6) {
      var a = Math.PI * (1 - k / MAXKW), cx = 150, cy = 160;
      var ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', cx + 130 * Math.cos(a)); ln.setAttribute('y1', cy - 130 * Math.sin(a));
      ln.setAttribute('x2', cx + 138 * Math.cos(a)); ln.setAttribute('y2', cy - 138 * Math.sin(a));
      var tx = document.createElementNS(NS, 'text');
      tx.setAttribute('x', cx + 100 * Math.cos(a)); tx.setAttribute('y', cy - 100 * Math.sin(a) + 4); tx.textContent = k;
      ticks.appendChild(ln); ticks.appendChild(tx);
    }

    var el = { kw: $('#gp-kw'), run: $('#gp-run'), surge: $('#gp-surge'), count: $('#gp-count'), band: $('#gp-band'), cat: $('#gp-cat'), text: $('#gp-text'),
      fac: $('#gp-factors'), fill: $('#m-fill'), needle: $('#m-needle'), cov: $('#cov-bar'), sel: $('#lc-sel') };
    var shown = 0, raf = 0;
    function tween(to) {
      cancelAnimationFrame(raf);
      if (reduce) { shown = to; el.kw.textContent = to.toFixed(1); return; }
      var from = shown, t0 = performance.now();
      (function step(now) {
        var p = Math.min(1, (now - t0) / 600), e = 1 - Math.pow(1 - p, 3);
        shown = from + (to - from) * e; el.kw.textContent = shown.toFixed(1);
        if (p < 1) raf = requestAnimationFrame(step);
      })(t0);
    }
    function update() {
      var run = 0, start = 0, names = [], n = 0, nonEss = [];
      LOADS.forEach(function (l) {
        var r = pick(l.run), s = pick(l.start);
        var chip = $('.chip[data-id="' + l.id + '"] small', box);
        chip.textContent = fmt(r) + ' W' + (s ? ' / +' + fmt(s) + ' start' : '');
        if (!state.on[l.id]) return;
        n++; run += r; if (s > start) start = s; names.push(l.n + ' (' + fmt(r) + ' W)');
        if (!l.ess) nonEss.push(l.s || l.n);
      });
      var peak = (run + start) / 1000;
      var band = BANDS.filter(function (b) { return peak <= b.max; })[0];
      var frac = Math.min(1, peak / MAXKW);
      el.run.textContent = fmt(run) + ' W'; el.surge.textContent = '+' + fmt(start) + ' W'; el.count.textContent = n + ' of ' + LOADS.length;
      el.fill.style.strokeDasharray = (frac * 100).toFixed(2) + ' 100';
      el.needle.style.transform = 'rotate(' + (-90 + 180 * frac).toFixed(1) + 'deg)';
      tween(peak);
      var txt, facs = [];
      if (n === 0) {
        el.band.textContent = 'Nothing selected yet'; el.cat.textContent = 'General size category: none';
        el.cov.style.setProperty('--c', 0);
        txt = 'Switch on the circuits you would want during an outage and the summary will build here.';
      } else {
        el.band.textContent = band.t; el.cat.textContent = 'General size category: ' + band.c;
        el.cov.style.setProperty('--c', band.cov);
        txt = 'With ' + n + ' circuit' + (n > 1 ? 's' : '') + ' on, this sketch peaks near ' + peak.toFixed(1) + ' kW using sample wattages. ';
        if (!nonEss.length) txt += 'Everything you picked is an essential load, so a smaller unit feeding a dedicated essentials panel is a common approach.';
        else if (peak > 22) txt += 'That is a lot to run at once. Most homes get here with load management, which holds off the ' + nonEss.slice(-1)[0] + ' while other large loads are running, instead of a bigger generator.';
        else txt += 'Adding ' + nonEss.slice(0, 2).join(' and ') + ' moves you past essentials. A load management module can stagger large appliances so the generator does not have to carry them all together.';
      }
      if (state.fuel === 'ng') facs.push('Natural gas: your meter and gas line have to deliver enough volume at full load. We coordinate that check with the gas utility.');
      if (state.fuel === 'lp') facs.push('Propane: tank size sets how long you can run. A larger generator on a small tank can mean days, not a week.');
      if (state.fuel === 'unsure') facs.push('Fuel: we will check for gas service at the street and talk through propane tank options on the visit.');
      if (state.on.hvac) facs.push('HVAC starting current is often the single biggest factor. A soft-start kit can lower it.');
      if (state.on.well || state.on.sump) facs.push('Pump motors draw two to three times their running watts for a moment at start.');
      if (state.on.ev) facs.push('EV charging is usually paused or throttled on generator power instead of sized for.');
      if (state.on.med) facs.push('Medical equipment: tell us. We plan battery backup to cover the seconds of transfer time.');
      facs.push('Your actual nameplates, panel size and the electrical code decide the final answer.');
      el.text.textContent = txt;
      el.fac.innerHTML = ''; facs.slice(0, 4).forEach(function (f) { var li = document.createElement('li'); li.textContent = f; el.fac.appendChild(li); });
      el.sel.value = 'Home size: ' + SIZES[state.size] + '\nFuel: ' + FUEL[state.fuel] + '\nHoping to power: ' + (names.length ? names.join(', ') : 'nothing selected') +
        '\nIllustrative peak: ' + peak.toFixed(1) + ' kW (sample wattages)' + (n ? '\nGeneral category: ' + band.t + ', ' + band.c : '');
    }
    $$('input[name="gp-size"]').forEach(function (r) { r.addEventListener('change', function () { state.size = +r.value; update(); }); });
    $$('input[name="gp-fuel"]').forEach(function (r) { r.addEventListener('change', function () { state.fuel = r.value; update(); }); });
    update();
    return { update: update };
  })();

  /* ---------------- EV guide stepper ---------------- */
  (function () {
    var btns = $$('#ev-steps button'); if (!btns.length) return;
    var S = [
      { k: 'about 45 minutes on site', t: 'Assess the panel', d: 'We open the panel, note the service size and run a load calculation to see what capacity is spare. A 200A service usually has room for a 60A charger circuit. A 100A service often needs load management or an upgrade.', you: 'Tell us the charger and vehicle, and where you park.', us: 'Load calculation, panel photos, written options.' },
      { k: 'same visit', t: 'Design the circuit', d: 'A 48A charger is a continuous load, so it goes on a 60A two-pole breaker with copper sized for the length of the run. We plan the route from panel to parking spot, surface conduit or through the attic, and price it as a fixed number.', you: 'Choose the mounting spot and approve the price.', us: 'Wire size, breaker, route and a fixed quote.' },
      { k: 'typically 2 to 5 working days', t: 'Pull the permit', d: 'EV charger circuits need an electrical permit in Tuscaloosa and Northport. We file it, pay the fee and include it in the quote. Some chargers also qualify for a utility rebate, and we give you the paperwork.', you: 'Nothing. We email you a copy of the permit.', us: 'Permit application, fee and scheduling.' },
      { k: 'usually half a day', t: 'Install', d: 'We run the circuit, mount and hardwire the charger, torque every termination to the manufacturer’s spec and label the breaker. Power is off for about an hour while we land the new breaker.', you: 'Clear the wall and park outside for the morning.', us: 'Circuit, charger, commissioning and clean-up.' },
      { k: 'within a few days of install', t: 'Inspection', d: 'The city or county inspector checks the work against the permit. We meet them on site. Once it passes you get the signed card, the load calculation and photos for your records, and the charger is yours to use.', you: 'Let the inspector in, or leave the garage open.', us: 'Meet the inspector and hand over documents.' }
    ];
    var cur = 0, list = $('#ev-steps'), svg = $('#st-svg'), prev = $('#st-prev'), next = $('#st-next');
    function go(i, focus) {
      cur = Math.max(0, Math.min(S.length - 1, i));
      btns.forEach(function (b, n) {
        b.classList.toggle('is-on', n === cur); b.classList.toggle('is-done', n < cur);
        b.setAttribute('aria-expanded', String(n === cur));
        if (n === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      list.style.setProperty('--sp', cur / (S.length - 1));
      var s = S[cur];
      $('#st-k').textContent = 'Step ' + (cur + 1) + ' of ' + S.length + ' / ' + s.k;
      $('#st-t').textContent = s.t; $('#st-d').textContent = s.d; $('#st-you').textContent = s.you; $('#st-us').textContent = s.us;
      svg.setAttribute('data-step', cur);
      prev.disabled = cur === 0;
      next.textContent = cur === S.length - 1 ? 'Request an EV charger install' : 'Next step';
      if (focus) btns[cur].focus();
    }
    btns.forEach(function (b, n) {
      b.addEventListener('click', function () { go(n); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(cur + 1, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(cur - 1, true); }
      });
    });
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () {
      if (cur < S.length - 1) { go(cur + 1); return; }
      presetService('EV charger installation'); jump('#request');
    });
    go(0);
  })();

  /* ---------------- commercial portfolio filter ---------------- */
  (function () {
    var cards = $$('.pf-c'), fb = $$('.filters button'), count = $('#pf-count'), wrap = $('#pf');
    fb.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f'), n = 0;
        fb.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
        cards.forEach(function (c) {
          var show = f === 'all' || c.getAttribute('data-cat').split(' ').indexOf(f) > -1;
          c.hidden = !show; c.classList.remove('pop');
          if (show) { c.style.animationDelay = (n * 50) + 'ms'; void c.offsetWidth; c.classList.add('pop'); n++; }
        });
        count.textContent = 'Showing ' + n + ' sample ' + (f === 'all' ? '' : f + ' ') + 'project' + (n === 1 ? '' : 's');
        wrap.scrollLeft = 0;
      });
    });
  })();

  /* ---------------- service area ---------------- */
  (function () {
    var note = $('#area-note'); if (!note) return;
    var A = {
      tuscaloosa: ['Tuscaloosa', 'Our shop and stock room. Same-day service calls most weekdays.'],
      northport: ['Northport', 'Across the river, about 10 minutes from the shop. Same-day or next-day visits.'],
      lake: ['Lake Tuscaloosa', 'Lake homes, docks and boathouses. Generator installs here are our most common job.'],
      cottondale: ['Cottondale', 'East along the interstate. Warehouses, shops and new subdivisions. Next-day visits.'],
      moundville: ['Moundville', 'About 25 minutes south. Scheduled visits Tuesdays and Thursdays, emergencies any day.']
    };
    function pickTown(t) {
      $$('.area-list button').forEach(function (b) { var on = b.getAttribute('data-t') === t; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      $$('#area-map [data-t]').forEach(function (n) { n.classList.toggle('is-on', n.getAttribute('data-t') === t); });
      note.innerHTML = '<b></b><span></span> <em class="smp">Sample response times</em>';
      note.firstChild.textContent = A[t][0]; note.children[1].textContent = A[t][1];
    }
    $$('.area-list button').forEach(function (b) { b.addEventListener('click', function () { pickTown(b.getAttribute('data-t')); }); });
    $$('#area-map .am-n').forEach(function (n) { n.addEventListener('click', function () { pickTown(n.getAttribute('data-t')); }); });
  })();

  /* ---------------- links that pre-select a service ---------------- */
  function presetService(name, urgent) {
    var sel = $('#rq-svc');
    $$('option', sel).forEach(function (o) { if (o.textContent === name) sel.value = o.value || o.textContent; });
    if (urgent) { var u = $('input[name="urgency"][value="Urgent"]'); if (u) u.checked = true; }
    var form = $('#req-form'), ok = form.nextElementSibling;
    if (form.hidden) { form.hidden = false; ok.hidden = true; }
  }
  function jump(hash) {
    var t = $(hash); if (!t) return;
    t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-svc]') : null;
    if (a) presetService(a.getAttribute('data-svc'), a.hasAttribute('data-urgent'));
  });

  /* ---------------- forms: validate, loading, success ---------------- */
  var RULES = {
    name: function (v) { return v.trim().length >= 2 ? '' : 'Enter your name so we know who to ask for.'; },
    phone: function (v) { return v.replace(/\D/g, '').length === 10 ? '' : 'Enter a 10-digit phone number, for example (205) 555-0100.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.'; },
    zip: function (v) { return /^\d{5}$/.test(v.trim()) ? '' : 'Enter a 5-digit ZIP code.'; },
    service: function (v) { return v ? '' : 'Choose the service you need.'; },
    town: function (v) { return v ? '' : 'Choose the town the house is in.'; }
  };
  function check(input) {
    var rule = RULES[input.name]; if (!rule) return true;
    var msg = rule(input.value), err = document.getElementById(input.id + '-e');
    input.classList.toggle('bad', !!msg);
    if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', err.id); } else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
    err.textContent = msg;
    return !msg;
  }
  $$('form.frm').forEach(function (form) {
    var ok = form.nextElementSibling, btn = $('button[type="submit"]', form), label = btn.textContent, kind = form.getAttribute('data-kind');
    $$('input,select,textarea', form).forEach(function (i) {
      i.addEventListener('blur', function () { if (i.value || i.classList.contains('bad')) check(i); });
      i.addEventListener('input', function () { if (i.classList.contains('bad')) check(i); });
      i.addEventListener('change', function () { if (i.classList.contains('bad')) check(i); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('input,select,textarea', form).filter(function (i) { return !check(i); });
      if (bad.length) { bad[0].focus(); return; }
      btn.classList.add('is-busy'); btn.textContent = 'Sending'; btn.setAttribute('aria-busy', 'true');
      setTimeout(function () {
        btn.classList.remove('is-busy'); btn.textContent = label; btn.removeAttribute('aria-busy');
        var d = new FormData(form), first = (d.get('name') || '').trim().split(/\s+/)[0];
        var ref = 'CV-' + String(Date.now()).slice(-5);
        var rows = kind === 'load calculation'
          ? [['Reference', ref + ' (demo)'], ['Town', d.get('town')], ['Selections', d.get('selections')]]
          : [['Reference', ref + ' (demo)'], ['Service', d.get('service')], ['Timing', d.get('urgency')], ['ZIP', d.get('zip')]];
        var next = kind === 'load calculation'
          ? 'Next step: an electrician would call ' + d.get('phone') + ' within one business day to book a 45-minute visit. Have your gas or propane details handy.'
          : (d.get('urgency') === 'Urgent'
            ? 'Next step: a coordinator would call ' + d.get('phone') + ' within the hour. If anything is sparking or smells of burning, call 911 or the utility now.'
            : 'Next step: a coordinator would call ' + d.get('phone') + ' within one business day with a time window.');
        ok.innerHTML = '<svg viewBox="0 0 54 54" aria-hidden="true"><rect x="1" y="1" width="52" height="52" fill="none" stroke="#FFB000" stroke-width="2"/><path d="M15 28l9 9 16-19" fill="none" stroke="#FFB000" stroke-width="4" stroke-linecap="square"/></svg>' +
          '<h3></h3><p></p><dl></dl><p class="fine">This is a demo. Nothing was sent or stored.</p><button type="button" class="btn btn-line" style="margin-top:18px">Start another request</button>';
        $('h3', ok).textContent = 'Thanks, ' + first + '. Your ' + kind + ' is in.';
        $('p', ok).textContent = next;
        var dl = $('dl', ok);
        rows.forEach(function (r) { var w = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1]; w.appendChild(dt); w.appendChild(dd); dl.appendChild(w); });
        $('button', ok).addEventListener('click', function () {
          var keep = $('#lc-sel', form) ? $('#lc-sel').value : null;
          form.reset(); if (keep !== null) { $('#lc-sel').value = keep; if (planner) planner.update(); }
          ok.hidden = true; form.hidden = false; $('input:not([readonly])', form).focus();
        });
        form.hidden = true; ok.hidden = false; ok.focus();
      }, 900);
    });
  });
})();
