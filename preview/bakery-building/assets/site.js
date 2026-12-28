/* The Venue at the Bakery Building: concept interactions.
   Forms are demonstrations: nothing leaves the browser. The planner explains
   which rental periods are offered by weekday and never states availability. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var D = JSON.parse(document.getElementById('bb-data').textContent);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STORE = 'bb-plan-v1';

  function srcOf(id, w) {
    var p = D.photos[id]; var s = p.s; var best = s[0];
    for (var i = 0; i < s.length; i++) if (s[i] <= w) best = s[i];
    return 'assets/img/' + id + '-' + best + '.webp';
  }
  function srcsetOf(id) { return D.photos[id].s.map(function (w) { return 'assets/img/' + id + '-' + w + '.webp ' + w + 'w'; }).join(', '); }
  function bigSrc(id) {
    var need = Math.min(2400, (window.innerWidth || 1200) * Math.min(window.devicePixelRatio || 1, 2));
    var s = D.photos[id].s; var pick = s[s.length - 1];
    for (var i = 0; i < s.length; i++) if (s[i] >= need) { pick = s[i]; break; }
    return 'assets/img/' + id + '-' + pick + '.webp';
  }
  function swapImg(a, b, id, sizes, done) {
    // load into the hidden layer b, then cross-dissolve
    b.onload = null;
    b.alt = D.photos[id].alt;
    if (sizes) { b.sizes = sizes; b.srcset = srcsetOf(id); } else { b.removeAttribute('srcset'); }
    b.src = sizes ? srcOf(id, 1600) : bigSrc(id);
    var go = function () { b.classList.add('is-on'); a.classList.remove('is-on'); a.alt = ''; if (done) done(); };
    if (b.complete && b.naturalWidth) go();
    else if (b.decode) b.decode().then(go, go);
    else b.onload = go;
  }

  /* ---------- dates ---------- */
  function today() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parse(s) { if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d) ? null : d; }
  function longDate(d) { return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }
  function dayName(d) { return d.toLocaleDateString('en-US', { weekday: 'long' }); }
  function periodsFor(d) { return d ? D.week[d.getDay()] : []; }
  function ruleFor(d) { var w = d.getDay(); return w === 6 ? D.rules.sat : (w === 0 || w === 5) ? D.rules.fs : D.rules.mt; }

  /* ---------- header, menu, nav state ---------- */
  var hdr = $('[data-hdr]'); var hero = $('[data-hero]');
  function onScrollHeader() {
    var lim = hero ? hero.offsetHeight - 90 : 10;
    hdr.classList.toggle('is-solid', window.scrollY > lim);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  var menu = $('[data-menu]'); var menuBtn = $('[data-menu-open]');
  function openMenu() {
    menu.hidden = false; menuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    var f = $('[data-menu-close]', menu); if (f) f.focus();
  }
  function closeMenu(back) {
    menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (back) menuBtn.focus();
  }
  menuBtn.addEventListener('click', openMenu);
  $('[data-menu-close]').addEventListener('click', function () { closeMenu(true); });
  $$('[data-menu-link]').forEach(function (a) { a.addEventListener('click', function () { closeMenu(false); }); });
  menu.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu(true);
    if (e.key === 'Tab') {
      var f = $$('button, a', menu); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  if ('IntersectionObserver' in window) {
    var navLinks = $$('.hdr-nav a');
    var map = {}; navLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = map[e.target.id]; if (!a) return;
        if (e.isIntersecting) { navLinks.forEach(function (x) { x.removeAttribute('aria-current'); }); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* ---------- hero film ---------- */
  (function () {
    if (!hero) return;
    var frames = $$('.hero-frame', hero); var ticks = $$('.tick', hero);
    var cap = $('[data-hero-cap]', hero); var btn = $('[data-hero-pause]', hero);
    var i = 0, timer = null, paused = reduce, visible = true, DUR = 7000;
    hero.style.setProperty('--tick', DUR + 'ms');
    var first = $('img', frames[0]);
    var ready = function () { requestAnimationFrame(function () { hero.classList.add('is-ready'); }); };
    if (first.complete) ready(); else { first.addEventListener('load', ready); first.addEventListener('error', ready); setTimeout(ready, 1800); }

    function show(n) {
      frames[i].classList.remove('is-on'); ticks[i].classList.remove('is-on'); ticks[i].classList.add('is-done');
      if (n === 0) ticks.forEach(function (t) { t.classList.remove('is-done'); });
      i = n;
      var img = $('img', frames[i]);
      var go = function () {
        frames[i].classList.add('is-on');
        void ticks[i].offsetWidth; ticks[i].classList.add('is-on');
        cap.classList.add('is-fading');
        setTimeout(function () { cap.textContent = frames[i].getAttribute('data-cap'); cap.classList.remove('is-fading'); }, 600);
      };
      if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
    }
    function tick() { show((i + 1) % frames.length); }
    function run() { stop(); if (!paused && visible && !document.hidden) timer = setInterval(tick, DUR); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    function setPaused(p) {
      paused = p; hero.classList.toggle('is-paused', p);
      btn.textContent = p ? 'Play slideshow' : 'Pause slideshow';
      btn.setAttribute('aria-pressed', String(p));
      run();
    }
    btn.addEventListener('click', function () { setPaused(!paused); });
    document.addEventListener('visibilitychange', run);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; run(); }).observe(hero);
    if (reduce) { setPaused(true); ticks[0].classList.add('is-done'); } else { ticks[0].classList.add('is-on'); run(); }
  })();

  /* ---------- parallax ---------- */
  (function () {
    if (reduce) return;
    var heroLayer = $('[data-parallax]'); var inner = $$('[data-parallax-in]');
    var ticking = false;
    function frame() {
      ticking = false;
      var vh = window.innerHeight; var y = window.scrollY;
      if (heroLayer && y < vh * 1.2) heroLayer.style.transform = 'translate3d(0,' + (y * parseFloat(heroLayer.getAttribute('data-parallax'))).toFixed(1) + 'px,0)';
      inner.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var c = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = 'translate3d(0,' + (c * -parseFloat(el.getAttribute('data-parallax-in')) * r.height).toFixed(1) + 'px,0)';
      });
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    frame();
  })();

  /* ---------- film grain ---------- */
  (function () {
    var g = $('.grain'); if (!g) return;
    try {
      var c = document.createElement('canvas'); c.width = c.height = 180;
      var x = c.getContext('2d'); var im = x.createImageData(180, 180); var d = im.data;
      for (var i = 0; i < d.length; i += 4) { var v = Math.random() * 255 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      x.putImageData(im, 0, 0);
      g.style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')';
    } catch (e) { g.remove(); }
  })();

  /* ---------- line drawings ---------- */
  (function () {
    if (reduce || !('IntersectionObserver' in window)) return;
    var svgs = $$('svg.facade').filter(function (s) { return !s.closest('[data-menu]'); });
    svgs.forEach(function (s) {
      s.setAttribute('data-draw', '');
      $$('path, circle', s).forEach(function (p, i) { p.style.transitionDelay = (i * 0.07).toFixed(2) + 's'; });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-drawn'); io.unobserve(e.target); } });
    }, { threshold: 0.25 });
    svgs.forEach(function (s) { io.observe(s); });
  })();

  /* ---------- lightbox ---------- */
  var LB = (function () {
    var dlg = $('[data-lightbox]'); if (!dlg || !dlg.showModal) return null;
    var a = $('[data-lb-a]', dlg), b = $('[data-lb-b]', dlg);
    var cap = $('[data-lb-cap]', dlg), count = $('[data-lb-count]', dlg);
    var list = [], i = 0, opener = null;
    function render(first) {
      var id = list[i];
      if (first) { a.src = bigSrc(id); a.alt = D.photos[id].alt; a.classList.add('is-on'); b.classList.remove('is-on'); }
      else { swapImg(a, b, id, null); var t = a; a = b; b = t; }
      cap.textContent = D.photos[id].alt;
      count.textContent = (i + 1) + ' of ' + list.length;
      [list[(i + 1) % list.length], list[(i - 1 + list.length) % list.length]].forEach(function (n) { var p = new Image(); p.src = bigSrc(n); });
    }
    function go(d) { if (list.length < 2) return; i = (i + d + list.length) % list.length; render(false); }
    function open(l, idx, from) { list = l; i = idx; opener = from || document.activeElement; dlg.showModal(); document.body.style.overflow = 'hidden'; render(true); $('[data-lb-close]', dlg).focus(); }
    dlg.addEventListener('close', function () { document.body.style.overflow = ''; if (opener && opener.focus) opener.focus(); });
    $('[data-lb-close]', dlg).addEventListener('click', function () { dlg.close(); });
    $('[data-lb-prev]', dlg).addEventListener('click', function () { go(-1); });
    $('[data-lb-next]', dlg).addEventListener('click', function () { go(1); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    var sx = null, stage = $('[data-lb-stage]', dlg);
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    stage.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); });
    return { open: open };
  })();

  /* ---------- venue explorer ---------- */
  var Explorer = (function () {
    var root = $('[data-ex]'); if (!root) return null;
    var tabs = $$('.ex-tab'); var strip = $('[data-ex-strip]', root);
    var A = $('[data-ex-a]', root), B = $('[data-ex-b]', root);
    var cap = $('[data-ex-cap]', root), count = $('[data-ex-count]', root);
    var info = $('[data-ex-info]', root);
    var SIZES = '(min-width: 1000px) 62vw, 100vw';
    var space = D.spaces[0], idx = 0;

    function thumbs() {
      strip.innerHTML = '';
      space.photos.forEach(function (id, n) {
        var t = document.createElement('button');
        t.type = 'button'; t.className = 'ex-thumb';
        t.setAttribute('aria-label', 'Photograph ' + (n + 1) + ': ' + D.photos[id].alt);
        if (n === idx) t.setAttribute('aria-current', 'true');
        var im = document.createElement('img'); im.src = srcOf(id, 480); im.alt = ''; im.loading = 'lazy';
        im.width = Math.round(72 * D.photos[id].w / D.photos[id].h); im.height = 72;
        t.appendChild(im);
        t.addEventListener('click', function () { setPhoto(n); });
        strip.appendChild(t);
      });
    }
    function setPhoto(n) {
      if (n === idx && A.getAttribute('src')) return;
      idx = n;
      var id = space.photos[idx];
      swapImg(A, B, id, SIZES); var t = A; A = B; B = t;
      cap.textContent = D.photos[id].alt;
      count.textContent = (idx + 1) + ' of ' + space.photos.length;
      $$('.ex-thumb', strip).forEach(function (el, k) { if (k === idx) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); });
    }
    function setSpace(id, focusTab) {
      var s = D.spaces.filter(function (x) { return x.id === id; })[0]; if (!s) return;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-space') === id;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        if (on) { root.setAttribute('aria-labelledby', t.id); if (focusTab) t.focus(); }
      });
      if (s === space) return;
      space = s; idx = -1;
      info.classList.add('is-swapping');
      setTimeout(function () {
        $('[data-ex-title]', info).textContent = s.name;
        $('[data-ex-lede]', info).textContent = s.lede;
        $('[data-ex-text]', info).textContent = s.body;
        $('[data-ex-facts]', info).innerHTML = s.facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('');
        info.classList.remove('is-swapping');
      }, reduce ? 0 : 320);
      idx = 0; thumbs(); idx = -1; setPhoto(0);
    }
    tabs.forEach(function (t, n) {
      t.addEventListener('click', function () { setSpace(t.getAttribute('data-space')); });
      t.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowLeft: -1, Home: 'h', End: 'e' }[e.key]; if (k == null) return;
        e.preventDefault();
        var m = k === 'h' ? 0 : k === 'e' ? tabs.length - 1 : (n + k + tabs.length) % tabs.length;
        setSpace(tabs[m].getAttribute('data-space'), true);
      });
    });
    $('[data-ex-open]', root).addEventListener('click', function (e) { if (LB) LB.open(space.photos.slice(), Math.max(0, idx), e.currentTarget); });
    var sx = null, stage = $('[data-ex-open]', root);
    stage.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') sx = e.clientX; });
    stage.addEventListener('pointerup', function (e) {
      if (sx == null) return; var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { e.preventDefault(); stage.dataset.swiped = '1'; setPhoto((idx + (dx < 0 ? 1 : -1) + space.photos.length) % space.photos.length); }
    });
    stage.addEventListener('click', function (e) { if (stage.dataset.swiped) { e.stopImmediatePropagation(); delete stage.dataset.swiped; } }, true);
    $$('[data-goto-space]').forEach(function (a) {
      a.addEventListener('click', function () { var k = a.getAttribute('data-goto-space'); var s = D.spaces.filter(function (x) { return x.key === k || x.id === k; })[0]; if (s) setSpace(s.id); });
    });
    $('[data-ex-gallery]', root).addEventListener('click', function () { if (window.Gallery) window.Gallery.filter(space.key); });
    thumbs();
    return { set: setSpace };
  })();

  /* ---------- gallery ---------- */
  window.Gallery = (function () {
    var wrap = $('[data-masonry]'); if (!wrap) return null;
    var items = $$('.m-item', wrap); var btns = $$('[data-filter]');
    var more = $('[data-gal-more]'); var current = 'all'; var expanded = false;
    var LIMIT = function () { return window.innerWidth < 700 ? 10 : 15; };
    function visibleIds() { return items.filter(function (li) { return !li.classList.contains('is-out'); }).map(function (li) { return $('.m-btn', li).getAttribute('data-photo'); }); }
    function apply(animate) {
      var shown = 0; var match = 0;
      items.forEach(function (li) {
        var ok = current === 'all' || (' ' + li.getAttribute('data-tags') + ' ').indexOf(' ' + current + ' ') > -1;
        if (ok) match++;
        var vis = ok && (expanded || shown < LIMIT());
        if (vis) shown++;
        li.classList.toggle('is-out', !vis);
        li.classList.remove('is-in');
        if (vis && animate && !reduce) { void li.offsetWidth; li.classList.add('is-in'); }
      });
      more.hidden = expanded || match <= shown;
      more.textContent = 'Show all ' + match + ' photographs';
    }
    function filter(k) {
      current = k; expanded = false;
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === k)); });
      apply(true);
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { filter(b.getAttribute('data-filter')); }); });
    more.addEventListener('click', function () { expanded = true; apply(true); });
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('.m-btn'); if (!b || !LB) return;
      var ids = visibleIds(); LB.open(ids, ids.indexOf(b.getAttribute('data-photo')), b);
    });
    apply(false);
    return { filter: filter };
  })();

  /* ---------- planner ---------- */
  var plan = { date: null, period: null, type: null, guests: null };
  try { var saved = JSON.parse(localStorage.getItem(STORE) || 'null'); if (saved) plan = Object.assign(plan, saved); } catch (e) { }
  var T0 = today();
  if (plan.date && (!parse(plan.date) || parse(plan.date) < T0)) { plan.date = null; plan.period = null; }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(plan)); } catch (e) { } }

  var Planner = (function () {
    var root = $('[data-planner]'); if (!root) return null;
    var grid = $('[data-cal-grid]', root), monthEl = $('[data-cal-month]', root);
    var prev = $('[data-cal-prev]', root), next = $('[data-cal-next]', root);
    var view = parse(plan.date) || T0; view = new Date(view.getFullYear(), view.getMonth(), 1);
    var MIN = new Date(T0.getFullYear(), T0.getMonth(), 1);
    var MAX = new Date(T0.getFullYear() + 3, T0.getMonth(), 1);
    var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var focusDate = null;
    var periodBox = $('[data-period]', root), periodEmpty = $('[data-period-empty]', root);
    var opts = $('[data-period-opts]', root);
    var typesBox = $('[data-types]', root);
    var gIn = $('[data-guests]', root);
    var sum = $('[data-plan-sum]', root), msg = $('[data-plan-msg]', root);
    var SMALL = { '4': 'The shortest period', multi: 'At special rates' };

    grid.setAttribute('role', 'group');
    function cal() {
      monthEl.textContent = view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      prev.disabled = view <= MIN; next.disabled = view >= MAX;
      var h = DOW.map(function (d) { return '<span class="cal-dow" aria-hidden="true">' + d + '</span>'; }).join('');
      var first = view.getDay(); for (var b = 0; b < first; b++) h += '<span class="cal-blank" aria-hidden="true"></span>';
      var days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      var sel = plan.date;
      var tab = sel && parse(sel) && parse(sel).getMonth() === view.getMonth() && parse(sel).getFullYear() === view.getFullYear() ? sel : null;
      for (var d = 1; d <= days; d++) {
        var dt = new Date(view.getFullYear(), view.getMonth(), d); var k = iso(dt); var past = dt < T0;
        if (!tab && !past) tab = k;
        h += '<button type="button" class="cal-day' + (k === iso(T0) ? ' is-today' : '') + '" data-d="' + k + '" aria-label="' + longDate(dt) + '"' +
          (past ? ' aria-disabled="true"' : '') + ' aria-pressed="' + (k === sel) + '"' + (k === sel ? ' aria-selected="true"' : '') + ' tabindex="-1">' + d + '</button>';
      }
      grid.innerHTML = h;
      var t = $('[data-d="' + (focusDate || tab) + '"]', grid) || $('.cal-day:not([aria-disabled])', grid);
      if (t) t.tabIndex = 0;
      if (focusDate && t) { t.focus(); focusDate = null; }
    }
    prev.addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); cal(); });
    next.addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); cal(); });
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.cal-day'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
      pickDate(b.getAttribute('data-d'), true);
    });
    grid.addEventListener('keydown', function (e) {
      var b = e.target.closest('.cal-day'); if (!b) return;
      var step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
      if (!step) return;
      e.preventDefault();
      var d = parse(b.getAttribute('data-d')); d.setDate(d.getDate() + step);
      if (d < T0) return;
      var m = new Date(d.getFullYear(), d.getMonth(), 1); if (m > MAX) return;
      focusDate = iso(d);
      if (m.getTime() !== view.getTime()) { view = m; cal(); }
      else { $$('.cal-day', grid).forEach(function (x) { x.tabIndex = -1; }); var t = $('[data-d="' + focusDate + '"]', grid); t.tabIndex = 0; t.focus(); focusDate = null; }
    });

    function pickDate(k, user) {
      var d = parse(k); plan.date = k;
      var ps = periodsFor(d); var note = '';
      if (plan.period && ps.indexOf(plan.period) < 0) {
        note = dayName(d) + 's do not offer ' + D.periods[plan.period].toLowerCase().replace('all day, ', '') + ', so the rental period was cleared.';
        plan.period = null;
      }
      if (ps.length === 1) { if (plan.period !== ps[0] && user) note = dayName(d) + ' rentals are all day (16 hours) only, so that period is selected.'; plan.period = ps[0]; }
      save(); cal(); renderPeriods(); renderSum(); msg.textContent = note;
      $$('.week tbody tr').forEach(function (tr, n) { tr.classList.toggle('is-picked', (n + 1) % 7 === d.getDay()); });
    }
    function renderPeriods() {
      var d = parse(plan.date);
      periodBox.hidden = !d; periodEmpty.hidden = !!d;
      root.querySelector('[data-step="date"]').classList.toggle('is-done', !!d);
      root.querySelector('[data-step="period"]').classList.toggle('is-done', !!plan.period);
      if (!d) return;
      $('[data-period-day]', root).textContent = longDate(d);
      $('[data-period-rule]', root).textContent = ruleFor(d);
      var ps = periodsFor(d);
      opts.innerHTML = ps.map(function (p) {
        var on = plan.period === p;
        return '<button type="button" class="opt-card" role="radio" aria-checked="' + on + '" tabindex="' + (on || (!plan.period && p === ps[0]) ? 0 : -1) + '" data-p="' + p + '"><b>' + D.periods[p] + '</b>' + (SMALL[p] ? '<small>' + SMALL[p] + '</small>' : '') + '</button>';
      }).join('');
    }
    function radios(box, attr, getv, setv) {
      box.addEventListener('click', function (e) { var b = e.target.closest('[role="radio"]'); if (!b) return; setv(b.getAttribute(attr)); });
      box.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return;
        e.preventDefault();
        var all = $$('[role="radio"]', box); var n = all.indexOf(document.activeElement);
        var t = all[(n + k + all.length) % all.length]; setv(t.getAttribute(attr)); var nt = $('[' + attr + '="' + t.getAttribute(attr) + '"]', box); if (nt) nt.focus();
      });
    }
    radios(opts, 'data-p', null, function (v) { plan.period = v; msg.textContent = ''; save(); renderPeriods(); renderSum(); });

    function renderTypes() {
      typesBox.innerHTML = D.types.map(function (t, n) {
        var on = plan.type === t;
        return '<button type="button" class="chip" role="radio" aria-checked="' + on + '" tabindex="' + (on || (!plan.type && n === 0) ? 0 : -1) + '" data-t="' + t + '">' + t + '</button>';
      }).join('');
      root.querySelector('[data-step="type"]').classList.toggle('is-done', !!plan.type);
    }
    radios(typesBox, 'data-t', null, function (v) { plan.type = v; save(); renderTypes(); renderSum(); });

    function setGuests(v) {
      v = parseInt(v, 10);
      plan.guests = isNaN(v) || v < 1 ? null : Math.min(v, 5000);
      save(); renderSum();
      root.querySelector('[data-step="guests"]').classList.toggle('is-done', !!plan.guests);
    }
    gIn.addEventListener('input', function () { setGuests(gIn.value); });
    $$('.g-btn', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var cur = parseInt(gIn.value, 10); if (isNaN(cur)) cur = 0;
        var n = Math.max(1, Math.min(5000, cur + parseInt(b.getAttribute('data-g'), 10)));
        gIn.value = n; setGuests(n);
      });
    });

    function renderSum() {
      var d = parse(plan.date); var rows = [];
      if (d) rows.push(['Date', longDate(d)]);
      if (plan.period) rows.push(['Rental period', D.periods[plan.period]]);
      if (plan.type) rows.push(['Event', plan.type]);
      if (plan.guests) rows.push(['Guests', 'About ' + plan.guests]);
      sum.innerHTML = rows.length ? '<dl>' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>' : '';
    }

    $('[data-plan-go]', root).addEventListener('click', function () {
      if (!plan.date || !plan.period) {
        msg.textContent = !plan.date ? 'Choose a day first, then a rental period.' : 'Choose a rental period for ' + longDate(parse(plan.date)) + '.';
        var tgt = !plan.date ? $('.cal-day[tabindex="0"]', grid) : $('[role="radio"][tabindex="0"]', opts);
        if (tgt) tgt.focus();
        return;
      }
      msg.textContent = '';
      if (Form) Form.carry(plan);
    });

    if (plan.guests) gIn.value = plan.guests;
    cal(); renderPeriods(); renderTypes(); renderSum();
    if (plan.date) $$('.week tbody tr').forEach(function (tr, n) { tr.classList.toggle('is-picked', (n + 1) % 7 === parse(plan.date).getDay()); });
    root.querySelector('[data-step="guests"]').classList.toggle('is-done', !!plan.guests);
    return {};
  })();

  /* ---------- tour form (demonstration) ---------- */
  var Form = (function () {
    var form = $('[data-form]'); if (!form) return null;
    var f = function (n) { return form.elements[n]; };
    var carryBox = $('[data-carry]'), carryList = $('[data-carry-list]');
    var done = $('[data-done]'), doneList = $('[data-done-list]');
    var pHint = $('#h-period');
    f('type').innerHTML = '<option value="">Choose one</option>' + D.types.map(function (t) { return '<option>' + t + '</option>'; }).join('');
    f('eventDate').min = iso(T0); f('tourDate').min = iso(T0);

    function fillPeriods(keep) {
      var d = parse(f('eventDate').value); var sel = f('period'); var prevV = keep != null ? keep : sel.value;
      if (!d || d < T0) { sel.innerHTML = '<option value="">Choose an event date first</option>'; pHint.textContent = ''; return; }
      var ps = periodsFor(d);
      sel.innerHTML = (ps.length > 1 ? '<option value="">Choose a rental period</option>' : '') + ps.map(function (p) { return '<option value="' + p + '">' + D.periods[p] + '</option>'; }).join('');
      if (ps.indexOf(prevV) > -1) sel.value = prevV;
      else if (ps.length === 1) sel.value = ps[0];
      pHint.textContent = ruleFor(d) + (prevV && ps.indexOf(prevV) < 0 ? ' The earlier choice is not offered on a ' + dayName(d) + ', so please choose again.' : '');
    }
    f('eventDate').addEventListener('change', function () { fillPeriods(); syncCarry(); });
    ['period', 'type', 'guests'].forEach(function (n) { f(n).addEventListener('change', syncCarry); f(n).addEventListener('input', syncCarry); });

    function rows() {
      var d = parse(f('eventDate').value); var r = [];
      if (d) r.push(['Event date', longDate(d)]);
      if (f('period').value) r.push(['Rental period', D.periods[f('period').value]]);
      if (f('type').value) r.push(['Event', f('type').value]);
      if (f('guests').value) r.push(['Guests', 'About ' + f('guests').value]);
      return r;
    }
    var dl = function (r) { return r.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1].replace(/</g, '&lt;') + '</dd>'; }).join(''); };
    function syncCarry() { if (!carryBox.hidden) carryList.innerHTML = dl(rows()); }

    function carry(p) {
      f('eventDate').value = p.date; fillPeriods(p.period);
      if (p.type) f('type').value = p.type;
      if (p.guests) f('guests').value = p.guests;
      carryBox.hidden = false; carryList.innerHTML = dl(rows());
      done.hidden = true; form.hidden = false;
      document.getElementById('tour').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      carryBox.classList.remove('is-flash'); void carryBox.offsetWidth; carryBox.classList.add('is-flash');
      setTimeout(function () { f('name').focus({ preventScroll: true }); }, reduce ? 0 : 700);
    }

    function err(n, id, text) {
      var el = f(n); var e = document.getElementById(id);
      e.textContent = text || '';
      if (text) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id); }
      else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
      return !text;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = parse(f('eventDate').value); var g = parseInt(f('guests').value, 10);
      var ok = [
        err('name', 'e-name', f('name').value.trim() ? '' : 'Enter your name.'),
        err('email', 'e-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f('email').value.trim()) ? '' : 'Enter an email address, like name@example.com.'),
        err('eventDate', 'e-date', !d ? 'Choose an event date.' : d < T0 ? 'Choose a date from today onward.' : ''),
        err('period', 'e-period', f('period').value ? '' : 'Choose a rental period for that day.'),
        err('type', 'e-type', f('type').value ? '' : 'Choose the type of event.'),
        err('guests', 'e-guests', g >= 1 ? '' : 'Enter an approximate guest count.'),
      ];
      if (ok.indexOf(false) > -1) { var bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
      var r = [['Name', f('name').value.trim()], ['Email', f('email').value.trim()]].concat(rows());
      var td = parse(f('tourDate').value);
      r.push(['Tour', (td ? longDate(td) + ', ' : 'No day chosen, ') + f('tourTime').value.toLowerCase()]);
      doneList.innerHTML = dl(r);
      form.hidden = true; carryBox.hidden = true; done.hidden = false;
      done.focus();
      done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    $('[data-done-reset]').addEventListener('click', function () { done.hidden = true; form.hidden = false; f('name').focus(); });
    return { carry: carry };
  })();

  /* ---------- mobile dock ---------- */
  (function () {
    var dock = $('[data-dock]'); if (!dock || !('IntersectionObserver' in window)) return;
    var inHero = true, inPlan = false;
    var upd = function () { dock.classList.toggle('is-on', !inHero && !inPlan); };
    new IntersectionObserver(function (es) { inHero = es[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(hero);
    var seen = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      inPlan = seen.size > 0; upd();
    }, { rootMargin: '-12% 0px -8% 0px' });
    $$('#planner, #tour, .foot').forEach(function (el) { io.observe(el); });
  })();
})();
