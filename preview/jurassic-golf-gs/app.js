/* Jurassic Golf Gulf Shores — concept interactions. No dependencies. */
(function () {
  'use strict';
  var JG = window.JG;
  var doc = document, root = doc.documentElement;
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = function () { return mqReduce.matches; };
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  root.classList.add('js');

  /* ================= Pricing (pure, also exposed for tests) ================= */
  var CENTS = {
    general: Math.round(JG.prices.general * 100), kid: Math.round(JG.prices.kid * 100), replay: Math.round(JG.prices.replay * 100),
    toddlerAlone: Math.round(JG.prices.toddlerAlone * 100), discount: Math.round(JG.prices.discount * 100),
  };
  function quote(s) {
    var g = s.general | 0, k = s.kids | 0, t = s.toddlers | 0, r = s.replays | 0, d = Math.min(s.discount | 0, g);
    var toddlersFree = g >= 1;
    var lines = [];
    if (g) lines.push({ key: 'general', label: g + ' general admission' + (g > 1 ? 's' : ''), cents: g * CENTS.general });
    if (d) lines.push({ key: 'discount', label: 'Discount, ' + d + ' × $1 off', cents: -d * CENTS.discount, minus: true });
    if (k) lines.push({ key: 'kids', label: k + (k > 1 ? ' kids' : ' kid') + ' 4 to 12', cents: k * CENTS.kid });
    if (t) lines.push({ key: 'toddlers', label: t + ' little one' + (t > 1 ? 's' : '') + ', 3 and under', cents: toddlersFree ? 0 : t * CENTS.toddlerAlone, free: toddlersFree });
    if (r) lines.push({ key: 'replays', label: r + ' replay round' + (r > 1 ? 's' : ''), cents: r * CENTS.replay });
    var total = lines.reduce(function (a, l) { return a + l.cents; }, 0);
    var people = g + k + t;
    return { lines: lines, total: total, people: people, toddlersFree: toddlersFree, discountApplied: d,
      groups: Math.ceil(people / 6), saveWithGeneral: (!toddlersFree && t * CENTS.toddlerAlone > CENTS.general) ? t * CENTS.toddlerAlone - CENTS.general : 0 };
  }
  var fmt = function (c) { var neg = c < 0; c = Math.abs(c); return (neg ? '−$' : '$') + Math.floor(c / 100) + '.' + String(c % 100).padStart(2, '0'); };
  window.JGquote = quote;

  /* ================= Central-time clock + hours ================= */
  var H = JG.hours;
  var nowOverride = (function () { var m = /[?&]now=(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(location.search); return m ? { date: m[1], min: +m[2] * 60 + +m[3] } : null; })();
  function centralNow() {
    if (nowOverride) return { date: nowOverride.date, min: nowOverride.min };
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: H.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    return { date: o.year + '-' + o.month + '-' + o.day, min: (+o.hour % 24) * 60 + +o.minute };
  }
  function addDays(dateStr, n) { var d = new Date(dateStr + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dayName(dateStr) { return new Date(dateStr + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }); }
  function dayLabel(dateStr) { return new Date(dateStr + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }); }
  function schedule(dateStr) {
    var sp = H.special.filter(function (s) { return s.date === dateStr; })[0];
    if (sp && sp.closed) return { closed: true, note: sp.note };
    var open = sp && sp.open != null ? sp.open : H.open, close = sp && sp.close != null ? sp.close : H.close;
    return { open: open, close: close, last: close - H.lastGameBefore, end: close + H.endAfter, note: sp ? sp.note : '' };
  }
  function t12(min) { var h = Math.floor(min / 60) % 24, m = min % 60, ap = h >= 12 ? 'PM' : 'AM', hh = h % 12 || 12; return hh + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + ap; }
  function nextOpen(fromDate) {
    for (var i = 1; i <= 8; i++) { var d = addDays(fromDate, i), s = schedule(d); if (!s.closed) return { date: d, s: s, i: i }; }
    return null;
  }
  function status() {
    var now = centralNow(), s = schedule(now.date), st;
    var when = function (n) { return n.i === 1 ? 'tomorrow' : dayName(n.date); };
    if (s.closed) { var n = nextOpen(now.date); st = { state: 'closed', short: 'Closed today', long: 'Closed today' + (s.note ? ' for ' + s.note : '') + '. Back ' + when(n) + ' at ' + t12(n.s.open) + '.' }; }
    else if (now.min < s.open) st = { state: 'closed', short: 'Opens today at ' + t12(s.open), long: 'Opens today at ' + t12(s.open) + '. Last game is sold at ' + t12(s.last) + '.' };
    else if (now.min < s.last) {
      var left = s.last - now.min;
      st = { state: left <= 60 ? 'closing' : 'open', short: 'Open now until ' + t12(s.close), long: left <= 60 ? 'Open now. The last game is sold at ' + t12(s.last) + ', in ' + left + ' minute' + (left === 1 ? '' : 's') + '.' : 'Open now until ' + t12(s.close) + '. Last game is sold at ' + t12(s.last) + '.' };
    } else if (now.min < s.close) { var n2 = nextOpen(now.date); st = { state: 'closing', short: 'Last game sold for today', long: 'The last game of the day has been sold. Back ' + when(n2) + ' at ' + t12(n2.s.open) + '.' }; }
    else { var n3 = nextOpen(now.date); st = { state: 'closed', short: 'Opens ' + when(n3) + ' at ' + t12(n3.s.open), long: (now.min < s.end ? 'Closed for new games. Everyone on the course wraps up by ' + t12(s.end) + '. ' : 'Closed now. ') + 'Back ' + when(n3) + ' at ' + t12(n3.s.open) + '.' }; }
    st.now = now; st.s = s; return st;
  }
  function renderHours() {
    var st = status(), s = st.s;
    $$('[data-status-short]').forEach(function (el) { el.textContent = st.short; });
    var lineEl = $('[data-status-line]'); if (lineEl) lineEl.textContent = st.state === 'closed' ? st.short + '.' : st.short + '.';
    $$('[data-status-pill], .hero-note, .dock-status, .hours-status').forEach(function (el) { el.setAttribute('data-state', st.state); });
    var long = $('[data-status-long]');
    if (long) long.innerHTML = '<span class="live-dot" aria-hidden="true"></span><span>' + st.long + '</span>';
    var ls = $('[data-lastsale]'); if (ls && !s.closed) ls.textContent = t12(s.last);
    // day line: 11 AM to 10 PM
    var dl = $('[data-dayline]');
    if (dl) {
      var lo = 11 * 60, hi = 22 * 60, pct = function (m) { return clamp((m - lo) / (hi - lo) * 100, 0, 100) + '%'; };
      var base = s.closed ? schedule(nextOpen(st.now.date).date) : s;
      var seg = function (k, a, b) { var el = $('[data-seg="' + k + '"]', dl); el.style.left = pct(a); el.style.width = 'calc(' + pct(b) + ' - ' + pct(a) + ')'; };
      seg('open', base.open, base.last); seg('last', base.last, base.close); seg('end', base.close, base.end);
      $('[data-k="open"]', dl).textContent = t12(base.open); $('[data-k="last"]', dl).textContent = t12(base.last);
      $('[data-k="close"]', dl).textContent = t12(base.close); $('[data-k="end"]', dl).textContent = t12(base.end);
      var nowEl = $('[data-now]', dl);
      if (!s.closed && st.now.min >= lo && st.now.min <= hi) { nowEl.hidden = false; nowEl.style.left = pct(st.now.min); $('[data-now-label]', dl).textContent = 'Now, ' + t12(st.now.min); }
      else nowEl.hidden = true;
    }
    // upcoming special hours (next 21 days)
    var ul = $('[data-special]');
    if (ul) {
      var upcoming = H.special.filter(function (x) { return x.date >= st.now.date && x.date <= addDays(st.now.date, 21); });
      ul.hidden = !upcoming.length;
      ul.innerHTML = upcoming.map(function (x) { return '<li><b>' + dayLabel(x.date) + ' (' + x.note + '):</b> ' + (x.closed ? 'Closed' : t12(x.open) + ' to ' + t12(x.close)) + '</li>'; }).join('');
    }
  }
  renderHours();
  setInterval(renderHours, 30000);

  /* ================= Header, menu, dock ================= */
  var top = $('[data-top]'), menuBtn = $('[data-menu]'), nav = $('#nav'), dock = $('[data-dock]');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open);
    menuBtn.querySelector('.menu-word').textContent = open ? 'Close' : 'Menu';
    if (open) { var a = nav.querySelector('a'); a && a.focus({ preventScroll: true }); }
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });
  if (dock) dock.hidden = false;

  /* ================= Hero: intro, parallax, spores ================= */
  var hero = $('.hero'), heroPhoto = $('.hero-photo'), dinoWrap = $('.dino-wrap'), folBL = $('.fol-bl'), folBR = $('.fol-br');
  var heroImg = $('.hero-photo img');
  function ready() { requestAnimationFrame(function () { root.classList.add('is-ready'); }); }
  if (heroImg && !heroImg.complete) { var done = false; var go = function () { if (!done) { done = true; ready(); } }; heroImg.addEventListener('load', go); heroImg.addEventListener('error', go); setTimeout(go, 1200); } else ready();
  var px = 0, py = 0;
  if (finePointer) hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5; requestTick(); });

  var spores = (function () {
    var cv = $('.spores'); if (!cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, Hh = 0, parts = [], running = false, visible = true, raf = 0;
    var cols = ['69,255,142', '34,240,230', '194,155,255', '255,194,61'];
    function size() { W = cv.clientWidth; Hh = cv.clientHeight; cv.width = W * dpr; cv.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); var n = W < 700 ? 18 : 42; parts = []; for (var i = 0; i < n; i++) parts.push(seed({}, true)); }
    function seed(p, any) { p.x = Math.random() * W; p.y = any ? Math.random() * Hh : Hh + 10; p.r = .8 + Math.random() * 2.2; p.vy = -(.12 + Math.random() * .35); p.vx = (Math.random() - .5) * .2; p.c = cols[(Math.random() * cols.length) | 0]; p.ph = Math.random() * 6.28; return p; }
    function frame(t) {
      ctx.clearRect(0, 0, W, Hh);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i]; p.y += p.vy; p.x += p.vx + Math.sin(t / 1600 + p.ph) * .15;
        if (p.y < -10) seed(p, false);
        var a = .35 + .35 * Math.sin(t / 700 + p.ph);
        ctx.beginPath(); ctx.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(2) + ')'; ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(' + p.c + ',.9)'; ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (running || reduce() || !visible || doc.hidden) return; running = true; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    size(); window.addEventListener('resize', debounce(size, 200));
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(hero);
    doc.addEventListener('visibilitychange', function () { doc.hidden ? stop() : start(); });
    mqReduce.addEventListener && mqReduce.addEventListener('change', function () { reduce() ? stop() : start(); });
    start();
    return { start: start, stop: stop };
  })();

  /* ================= Footprint trail ================= */
  var trail = $('[data-trail]'), prints = [], trailIdx = 0;
  function buildTrail() {
    if (!trail) return;
    var vw = doc.documentElement.clientWidth, docH = doc.body.offsetHeight, sy = window.scrollY;
    trail.setAttribute('height', docH); trail.style.height = docH + 'px'; trail.setAttribute('viewBox', '0 0 ' + vw + ' ' + docH); trail.setAttribute('width', vw);
    var wrapW = Math.min(1200, vw), gutter = (vw - wrapW) / 2;
    var small = vw < 720, size = small ? 14 : 24, step = small ? 56 : 88;
    var leftX = small ? 10 : Math.max(18, gutter - 44), rightX = vw - leftX;
    var secs = $$('main > section, .foot').filter(function (s) { return !s.classList.contains('hero'); });
    var heroR = hero.getBoundingClientRect();
    var pts = [[vw / 2, heroR.bottom + sy + 6]];
    secs.forEach(function (s, i) {
      var r = s.getBoundingClientRect(), y0 = r.top + sy, y1 = r.bottom + sy, x = i % 2 ? rightX : leftX;
      if (s.classList.contains('foot')) { pts.push([x, y0 + 80]); pts.push([vw * (i % 2 ? .62 : .38), y0 + 120]); return; }
      pts.push([x, y0 + 30]); pts.push([x, y1 - 60]);
    });
    // Catmull-Rom → dense polyline
    var poly = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (var t = 0; t < 1; t += .02) {
        var t2 = t * t, t3 = t2 * t;
        poly.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    poly.push(pts[pts.length - 1]);
    // walk at fixed spacing
    var out = [], acc = 0, side = 1, glowAt = secs.map(function (s) { return { y: s.getBoundingClientRect().top + sy, c: s.getAttribute('data-glow') || 'green' }; });
    for (var j = 1; j < poly.length; j++) {
      var a = poly[j - 1], b = poly[j], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      acc += len;
      while (acc >= step) {
        acc -= step; var f = 1 - acc / len, x = a[0] + dx * f, y = a[1] + dy * f, ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
        var nx = -dy / len, ny = dx / len; side = -side;
        var c = 'green'; for (var k = 0; k < glowAt.length; k++) if (y >= glowAt[k].y - 40) c = glowAt[k].c;
        out.push({ x: clamp(x + nx * side * (size * .45), size * .6, vw - size * .6), y: y + ny * side * (size * .45), a: ang, c: c });
      }
    }
    var html = '';
    out.forEach(function (p) { html += '<use href="#foot" class="fp fp-' + p.c + '" width="' + size + '" height="' + (size * 1.2) + '" transform="translate(' + (p.x - size / 2).toFixed(1) + ' ' + (p.y - size * .6).toFixed(1) + ') rotate(' + p.a.toFixed(1) + ' ' + (size / 2) + ' ' + (size * .6) + ')"/>'; });
    trail.innerHTML = html;
    prints = $$('.fp', trail).map(function (el, i) { return { el: el, y: out[i].y }; });
    trailIdx = 0; revealTrail(true);
  }
  function revealTrail(force) {
    if (!prints.length) return;
    var edge = window.scrollY + window.innerHeight * .82;
    if (force) { trailIdx = 0; prints.forEach(function (p) { p.el.classList.remove('on'); }); }
    while (trailIdx < prints.length && prints[trailIdx].y < edge) { prints[trailIdx].el.classList.add('on'); trailIdx++; }
  }

  /* ================= Course map ================= */
  var cmap = $('.cmap'), cLine, cGlow, cBall, cLen = 0, holes = [], holeOut = $('[data-hole]');
  if (cmap) {
    cLine = $('.cmap-line', cmap); cGlow = $('.cmap-glow', cmap); cBall = $('.cmap-ball', cmap);
    cLen = cLine.getTotalLength();
    var hg = $('.cmap-holes', cmap), hs = '';
    for (var h = 0; h < 18; h++) { var at = (h + .5) / 18 * cLen, pt = cLine.getPointAtLength(at); holes.push(at); hs += '<g class="cmap-hole" transform="translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')"><circle r="11"/><text>' + (h + 1) + '</text></g>'; }
    hg.innerHTML = hs;
    [cLine, cGlow].forEach(function (p) { p.style.strokeDasharray = cLen; p.style.strokeDashoffset = cLen; });
  }
  var holeEls = cmap ? $$('.cmap-hole', cmap) : [];
  function courseProgress() {
    if (!cmap) return;
    var sec = $('#course'), r = sec.getBoundingClientRect(), vh = window.innerHeight;
    var p = reduce() ? 1 : clamp((vh * .7 - r.top) / (r.height - vh * .35), 0, 1);
    var at = p * cLen;
    cLine.style.strokeDashoffset = cLen - at; cGlow.style.strokeDashoffset = cLen - at;
    var pt = cLine.getPointAtLength(Math.max(.01, at)); cBall.setAttribute('cx', pt.x); cBall.setAttribute('cy', pt.y);
    var n = 0; holeEls.forEach(function (el, i) { var on = holes[i] <= at + 1; el.classList.toggle('on', on); if (on) n = i + 1; });
    if (holeOut) holeOut.textContent = Math.max(1, n);
  }

  /* ================= Scroll loop ================= */
  var ticking = false;
  function requestTick() { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }
  function onFrame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    top.classList.toggle('is-solid', y > 40);
    if (y < vh * 1.1 && !reduce()) {
      heroPhoto.style.transform = 'translate3d(' + (px * -10).toFixed(1) + 'px,' + (y * .18 + py * -8).toFixed(1) + 'px,0) scale(1.04)';
      if (root.classList.contains('is-ready') && dinoWrap.getAnimations && !dinoWrap.getAnimations().some(function (a) { return a.playState === 'running'; })) {
        dinoWrap.style.transform = 'translate3d(' + (px * 18).toFixed(1) + 'px,' + (y * -.12 + py * 10).toFixed(1) + 'px,0)';
        dinoWrap.style.animation = 'none'; dinoWrap.style.opacity = '1';
      }
      folBL.style.translate = (px * -26).toFixed(1) + 'px ' + (y * -.28).toFixed(1) + 'px';
      folBR.style.translate = (px * -20).toFixed(1) + 'px ' + (y * -.22).toFixed(1) + 'px';
    }
    revealTrail(false);
    courseProgress();
    if (dock) dockCheck();
    navHere();
  }
  window.addEventListener('scroll', requestTick, { passive: true });

  var dockHideZones = $$('.hero, #directions, .foot'), plan = $('#plan');
  function dockCheck() {
    var vh = window.innerHeight, hide = dockHideZones.some(function (z) { var r = z.getBoundingClientRect(); return r.top < vh - 80 && r.bottom > 80; });
    dock.classList.toggle('is-hidden', hide || nav.classList.contains('is-open'));
  }
  var navLinks = $$('.nav a'), navTargets = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  function navHere() {
    var mid = window.innerHeight * .4, cur = -1;
    navTargets.forEach(function (t, i) { if (t) { var r = t.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) cur = i; } });
    navLinks.forEach(function (a, i) { a.classList.toggle('is-here', i === cur); });
  }

  /* ================= Blacklight photo explorer ================= */
  (function () {
    var ex = $('[data-explorer]'); if (!ex) return;
    var stage = $('[data-stage]', ex), imgs = $$('[data-stage-img]', ex), tags = $$('[data-scene]', ex), lightsBtn = $('[data-lights]', ex);
    var nameEl = $('[data-scene-name]', ex), textEl = $('[data-scene-text]', ex);
    var bx = .5, by = .45, tx = .5, ty = .45, R = 0, targetR = 0, lit = false, touched = false, inView = false, raf = 0, t0 = performance.now();
    function baseR() { return Math.max(90, Math.min(190, stage.clientWidth * .2)); }
    function apply() { stage.style.setProperty('--x', (bx * 100).toFixed(2) + '%'); stage.style.setProperty('--y', (by * 100).toFixed(2) + '%'); stage.style.setProperty('--r', R.toFixed(1) + 'px'); }
    function loop(t) {
      if (!touched && !lit && !reduce()) { tx = .5 + Math.sin(t / 2300) * .3; ty = .5 + Math.sin(t / 1700 + 1) * .22; }
      bx += (tx - bx) * .14; by += (ty - by) * .14; R += (targetR - R) * .12;
      apply();
      if (inView && (Math.abs(tx - bx) > .001 || Math.abs(ty - by) > .001 || Math.abs(targetR - R) > .5 || (!touched && !lit))) raf = requestAnimationFrame(loop); else raf = 0;
    }
    function kick() { if (!raf && !reduce()) raf = requestAnimationFrame(loop); if (reduce()) { bx = tx; by = ty; R = targetR; apply(); } }
    function setLit(v) { lit = v; ex.classList.toggle('is-lit', v); lightsBtn.setAttribute('aria-pressed', String(v)); lightsBtn.textContent = v ? 'Back to the flashlight' : 'Turn every light on'; targetR = v ? Math.hypot(stage.clientWidth, stage.clientHeight) * 1.1 : baseR(); kick(); }
    stage.addEventListener('pointermove', function (e) { if (lit) return; var r = stage.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; if (!touched) { touched = true; ex.classList.add('is-touched'); } kick(); });
    stage.addEventListener('pointerdown', function (e) { if (lit) return; var r = stage.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; touched = true; ex.classList.add('is-touched'); kick(); });
    stage.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { touched = false; kick(); } });
    lightsBtn.addEventListener('click', function () { setLit(!lit); });
    tags.forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-scene'), s = JG.scenes[i];
        tags.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        imgs.forEach(function (im) { im.srcset = 'img/' + s.id + '-640.webp 640w, img/' + s.id + '-1024.webp 1024w, img/' + s.id + '-1600.webp 1600w'; im.src = 'img/' + s.id + '-1024.webp'; });
        stage.classList.remove('is-swap'); void stage.offsetWidth; stage.classList.add('is-swap');
        stage.setAttribute('aria-label', s.name + ': ' + s.text);
        nameEl.textContent = s.name; textEl.textContent = s.text;
      });
    });
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) { targetR = lit ? targetR : baseR(); if (!R) R = reduce() ? targetR : 0; kick(); } }, { threshold: .15 }).observe(stage);
    window.addEventListener('resize', debounce(function () { targetR = lit ? Math.hypot(stage.clientWidth, stage.clientHeight) * 1.1 : baseR(); kick(); }, 150));
    if (reduce()) setLit(true); // with reduced motion, start with the room fully lit
    window.JGexplorer = { setLit: setLit, state: function () { return { lit: lit, R: R, x: bx, y: by }; } };
  })();

  /* ================= Family cost calculator ================= */
  (function () {
    var calc = $('[data-calc]'); if (!calc) return;
    var state = { general: 2, kids: 2, toddlers: 1, replays: 0, discount: 0 }; // a sample family to start; Start over clears it
    var max = { general: 40, kids: 40, toddlers: 40, replays: 60, discount: 40 };
    var linesEl = $('[data-lines]', calc), notesEl = $('[data-notes]', calc), lineup = $('[data-lineup]', calc), odo = $('[data-odo]', calc), sr = $('[data-total-sr]', calc);
    var lastLineup = { general: 2, kids: 2, toddlers: 1 }, lastNotesKey = '';
    function setVal(key, v) {
      var lim = key === 'discount' ? state.general : key === 'replays' ? (state.general + state.kids + state.toddlers ? max.replays : 0) : max[key];
      state[key] = clamp(Math.round(+v || 0), 0, lim);
      if (key === 'general' && state.discount > state.general) state.discount = state.general;
      if (state.general + state.kids + state.toddlers === 0) state.replays = 0;
      render();
    }
    $$('[data-step]', calc).forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-step'); setVal(k, state[k] + +b.getAttribute('data-d')); }); });
    $$('[data-in]', calc).forEach(function (inp) {
      inp.addEventListener('input', function () { if (inp.value === '') return; setVal(inp.getAttribute('data-in'), inp.value); });
      inp.addEventListener('blur', function () { setVal(inp.getAttribute('data-in'), inp.value); });
      inp.addEventListener('focus', function () { inp.select(); });
    });
    $('[data-reset]', calc).addEventListener('click', function () { Object.keys(state).forEach(function (k) { state[k] = 0; }); render(); });
    calc.addEventListener('click', function (e) { var b = e.target.closest('[data-add-general]'); if (b) setVal('general', state.general + 1); });

    // Odometer
    var odoCols = [];
    function odoSet(cents) {
      var s = '$' + Math.floor(cents / 100) + '.' + String(cents % 100).padStart(2, '0');
      var digits = s.replace(/[^0-9]/g, '').length;
      if (odo.getAttribute('data-n') !== String(digits)) {
        odo.setAttribute('data-n', digits); odo.innerHTML = ''; odoCols = [];
        s.split('').forEach(function (ch) {
          if (/\d/.test(ch)) {
            var d = doc.createElement('span'); d.className = 'odo-d'; var col = doc.createElement('span'); col.className = 'odo-col';
            for (var i = 0; i <= 9; i++) { var n = doc.createElement('span'); n.textContent = i; col.appendChild(n); }
            d.appendChild(col); odo.appendChild(d); odoCols.push(col);
          } else { var x = doc.createElement('span'); x.className = ch === '.' ? 'odo-s odo-dot' : 'odo-s'; x.textContent = ch; odo.appendChild(x); }
        });
        void odo.offsetWidth;
      }
      var ds = s.replace(/[^0-9]/g, '').split('');
      odoCols.forEach(function (c, i) { c.style.transform = 'translateY(' + (-+ds[i] * 10) + '%)'; });
      odo.setAttribute('data-value', s);
    }
    function lineupRender() {
      var cap = 24, html = '', shown = 0, total = state.general + state.kids + state.toddlers;
      var kinds = [['general', 'lu-g'], ['kids', 'lu-k'], ['toddlers', 'lu-t']];
      kinds.forEach(function (k) {
        for (var i = 0; i < state[k[0]] && shown < cap; i++, shown++) {
          var isNew = i >= lastLineup[k[0]];
          html += '<svg class="lu ' + k[1] + '" viewBox="0 0 40 48"' + (isNew ? '' : ' style="animation:none"') + '><use href="#foot"/></svg>';
        }
      });
      if (total > cap) html += '<span class="lu-more">+' + (total - cap) + ' more</span>';
      lineup.innerHTML = total ? html : '<p class="lineup-empty">Add a player to start your trail.</p>';
      lastLineup = { general: state.general, kids: state.kids, toddlers: state.toddlers };
    }
    function render() {
      var q = quote(state);
      Object.keys(state).forEach(function (k) {
        var inp = $('[data-in="' + k + '"]', calc); if (doc.activeElement !== inp || inp.value !== '') inp.value = state[k];
        var lim = k === 'discount' ? state.general : k === 'replays' ? (q.people ? max.replays : 0) : max[k];
        var row = $('[data-row="' + k + '"]', calc);
        $('[data-step="' + k + '"][data-d="-1"]', calc).disabled = state[k] <= 0;
        $('[data-step="' + k + '"][data-d="1"]', calc).disabled = state[k] >= lim;
        row.classList.toggle('is-off', lim === 0);
      });
      var trow = $('[data-row="toddlers"]', calc);
      trow.classList.toggle('is-paid', !q.toddlersFree && state.toddlers > 0);
      $('[data-price="toddlers"]', calc).textContent = q.toddlersFree || !state.toddlers ? 'Free' : fmt(CENTS.toddlerAlone);
      $('[data-detail="toddlers"]', calc).textContent = q.toddlersFree ? 'Free, because your party has a general admission' : 'Free with at least one general admission, otherwise $10.00';
      $('[data-detail="discount"]', calc).textContent = state.general ? 'Military, police, fire, EMT or over 55: $1 off a general admission' : 'Add a general admission first. The $1 discount applies to those only';
      $('[data-detail="replays"]', calc).textContent = q.people ? '$6.00 per player, per extra round' : 'Add a player first. Replays follow a first round';
      linesEl.innerHTML = q.lines.length ? q.lines.map(function (l) { return '<li class="' + (l.free ? 'free' : '') + (l.minus ? ' minus' : '') + '"><span>' + l.label + '</span><b>' + (l.free ? 'Free' : fmt(l.cents)) + '</b></li>'; }).join('') : '<li class="empty">Nothing added yet.</li>';
      odoSet(q.total);
      sr.textContent = 'Estimated total before tax: ' + fmt(q.total) + (q.people ? ', for ' + q.people + (q.people === 1 ? ' player' : ' players') : '');
      // Notes
      var notes = [];
      if (state.toddlers && q.toddlersFree) notes.push(['ok', 'Your little one' + (state.toddlers > 1 ? 's play' : ' plays') + ' free with your general admission. They use the plastic putters provided.']);
      if (state.toddlers && !q.toddlersFree) notes.push(['warn', 'Without a general admission in your party, children 3 and under are $10.00 each.' + (q.saveWithGeneral ? ' Adding one general admission ($14.50) makes them free and saves ' + fmt(q.saveWithGeneral) + '. <button type="button" data-add-general>Add one general admission</button>' : '')]);
      if (q.people > 6) notes.push(['info', 'Groups on the course are limited to six players, so your party of ' + q.people + ' will tee off in ' + q.groups + ' groups.']);
      if (q.people > 20) notes.push(['warn', 'More than 20 people? Please call <a href="tel:' + JG.tel + '">' + JG.phone + '</a> at least 24 hours ahead and leave a message. Church, school and civic groups may qualify for group rates.']);
      if ((state.kids || state.toddlers) && !state.general) notes.push(['info', 'Players 15 and under must be with a responsible adult the whole time.']);
      var key = notes.map(function (n) { return n[0] + n[1]; }).join('|');
      if (key !== lastNotesKey) { notesEl.innerHTML = notes.map(function (n) { return '<p class="note ' + (n[0] === 'ok' ? '' : n[0]) + '">' + '<span>' + n[1] + '</span></p>'; }).join(''); lastNotesKey = key; }
      lineupRender();
    }
    render();
    window.JGcalc = { state: state, set: setVal, render: render };
  })();

  /* ================= Gift card tilt ================= */
  (function () {
    var zone = $('[data-tilt-zone]'); if (!zone || !finePointer) return;
    var cards = $$('[data-tilt]', zone);
    zone.addEventListener('pointermove', function (e) {
      if (reduce()) return;
      var r = zone.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      cards.forEach(function (c, i) { var k = i ? .7 : 1; c.style.setProperty('--ry', (x * 18 * k).toFixed(1) + 'deg'); c.style.setProperty('--rx', (-y * 14 * k).toFixed(1) + 'deg'); c.style.setProperty('--sheen', (x * 80).toFixed(0) + '%'); });
    });
    zone.addEventListener('pointerleave', function () { cards.forEach(function (c) { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--sheen', '-30%'); }); });
  })();

  /* ================= House rules dialog ================= */
  (function () {
    var dlg = $('[data-rules]'), opener = $('[data-open-rules]'); if (!dlg || !opener) return;
    opener.addEventListener('click', function () { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
    $('[data-close-rules]', dlg).addEventListener('click', function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { opener.focus(); });
  })();

  /* ================= Map on demand ================= */
  (function () {
    var btn = $('[data-load-map]'); if (!btn) return;
    btn.addEventListener('click', function () {
      var f = doc.createElement('iframe'); f.src = JG.embed; f.title = 'Map to Jurassic Golf at Pelican Place, Gulf Shores'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      var slot = $('[data-map]'); slot.innerHTML = ''; slot.appendChild(f);
      setTimeout(buildTrail, 400);
    });
  })();

  /* ================= Misc ================= */
  var y = $('[data-year]'); if (y) y.textContent = centralNow().date.slice(0, 4);
  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
  var rebuild = debounce(function () { buildTrail(); requestTick(); }, 180);
  window.addEventListener('resize', rebuild);
  if (window.ResizeObserver) { var lastH = 0; new ResizeObserver(function () { var h = doc.body.offsetHeight; if (Math.abs(h - lastH) > 40) { lastH = h; rebuild(); } }).observe(doc.body); }
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(rebuild);
  window.addEventListener('load', function () { buildTrail(); requestTick(); });
  buildTrail(); requestTick();
  window.JGtrail = { count: function () { return prints.length; }, lit: function () { return prints.filter(function (p) { return p.el.classList.contains('on'); }).length; } };
})();
