/* Lazy Fiddler demo (fictional company): interactions */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var still = root.classList.contains('still');
  var reduce = still || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* nav: solid on scroll, mobile dock after the first screen */
  var nav = $('#nav'), dock = $('#dock');
  var solid = nav && nav.classList.contains('nav--solid');
  function onScroll() {
    var y = window.scrollY || 0;
    if (nav && !solid) nav.classList.toggle('is-stuck', y > 40);
    if (dock) dock.classList.toggle('is-on', y > 420);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* drawer */
  var drawer = $('#drawer'), toggle = $('.nav__toggle'), lastFocus = null;
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    doc.body.style.overflow = open ? 'hidden' : '';
    if (open) { lastFocus = doc.activeElement; $('.drawer__close', drawer).focus(); }
    else if (lastFocus) lastFocus.focus();
  }
  if (toggle) toggle.addEventListener('click', function () { setDrawer(true); });
  if (drawer) {
    $('.drawer__close', drawer).addEventListener('click', function () { setDrawer(false); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
  }

  /* photo reveals */
  var reveals = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) reveals.forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
    // keyboard focus must never land on something still wiped out
    doc.addEventListener('focusin', function (e) { var r = e.target.closest && e.target.closest('.reveal'); if (r) r.classList.add('in'); });
  }

  /* hero foliage parallax */
  var par = $$('[data-par]');
  if (par.length && !reduce) {
    var base = par.map(function (el) { return getComputedStyle(el).transform; });
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < window.innerHeight * 1.2) par.forEach(function (el, i) {
          el.style.transform = 'translate3d(0,' + (y * parseFloat(el.dataset.par)).toFixed(1) + 'px,0) ' + (base[i] === 'none' ? '' : base[i]);
        });
        tick = false;
      });
    }, { passive: true });
  }

  /* illustrated map: the boat travels the dotted route */
  $$('[data-route]').forEach(function (card) {
    var path = $('#chartRoute', card), boat = $('#chartBoat', card), replay = $('[data-route-replay]', card);
    if (!path || !boat) return;
    var len = path.getTotalLength(), raf = 0;
    function place(t) { var p = path.getPointAtLength(len * t); boat.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')'); }
    function run() {
      cancelAnimationFrame(raf);
      if (reduce) { place(1); return; }
      var t0 = performance.now(), dur = 5200;
      (function step(now) {
        var t = Math.min(1, (now - t0) / dur);
        place(t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
        if (t < 1) raf = requestAnimationFrame(step);
      })(t0);
    }
    place(reduce ? 1 : 0);
    if (replay) replay.addEventListener('click', run);
    if ('IntersectionObserver' in window && !reduce) {
      var mo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); mo.disconnect(); } }, { threshold: 0.45 });
      mo.observe(card);
    }
  });

  /* boat hotspots */
  $$('[data-hotspots]').forEach(function (box) {
    var pins = $$('.hot__pin', box), items = $$('.hot__item', box), n = $('[data-hot-n]', box), cur = 0;
    function show(i) {
      cur = (i + pins.length) % pins.length;
      pins.forEach(function (p, k) { p.setAttribute('aria-pressed', String(k === cur)); });
      items.forEach(function (it, k) { it.hidden = k !== cur; });
      if (n) n.textContent = cur + 1;
    }
    pins.forEach(function (p, i) { p.addEventListener('click', function () { show(i); }); });
    var prev = $('[data-hot-prev]', box), next = $('[data-hot-next]', box);
    if (prev) prev.addEventListener('click', function () { show(cur - 1); });
    if (next) next.addEventListener('click', function () { show(cur + 1); });
  });

  /* day timeline: the tiki boat rides the rope as you scroll */
  $$('[data-day]').forEach(function (day) {
    var boat = $('.day__boat', day), steps = $$('.day__step', day);
    function upd() {
      var r = day.getBoundingClientRect(), vh = window.innerHeight;
      var t = Math.max(0, Math.min(1, (vh * 0.55 - r.top) / r.height));
      var max = day.offsetHeight - boat.offsetHeight;
      boat.style.transform = 'translate3d(0,' + (t * max).toFixed(1) + 'px,0)';
      var mid = t * day.offsetHeight;
      steps.forEach(function (s) { s.classList.toggle('is-on', s.offsetTop + s.offsetHeight * 0.3 <= mid + 30); });
    }
    if (reduce) { steps.forEach(function (s) { s.classList.add('is-on'); }); boat.style.display = 'none'; return; }
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  });

  /* packing checklist */
  $$('[data-pack]').forEach(function (bag) {
    var boxes = $$('input[type=checkbox]', bag), msg = $('[data-pack-msg]', bag);
    function upd() {
      var k = boxes.filter(function (b) { return b.checked; }).length;
      msg.textContent = k === boxes.length ? 'All ' + k + ' packed. See you at the dock.' : k + ' of ' + boxes.length + ' packed';
    }
    boxes.forEach(function (b) { b.addEventListener('change', upd); });
    upd();
  });

  /* gallery filter */
  $$('[data-gfilter]').forEach(function (bar) {
    var btns = $$('button', bar), tiles = $$('[data-tag]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var tag = b.dataset.f;
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        tiles.forEach(function (t) { t.hidden = !(tag === 'all' || t.dataset.tag === tag); });
      });
    });
  });

  /* lightbox */
  var lb = $('#lb');
  if (lb) {
    var img = $('#lbImg'), cap = $('#lbCap'), count = $('#lbCount'), set = [], at = 0, opener = null;
    function draw() {
      var b = set[at];
      img.src = b.dataset.full; img.alt = ($('img', b) || {}).alt || '';
      cap.textContent = b.dataset.cap || ''; count.textContent = (at + 1) + ' / ' + set.length;
    }
    function open(b) {
      var group = b.closest('[data-lightbox]');
      set = $$('.gbtn', group).filter(function (x) { var t = x.closest('[data-tag]'); return !(t && t.hidden) && x.offsetParent !== null; });
      at = Math.max(0, set.indexOf(b)); opener = b;
      lb.classList.add('is-open'); doc.body.style.overflow = 'hidden'; draw(); $('#lbClose').focus();
    }
    function close() { lb.classList.remove('is-open'); doc.body.style.overflow = ''; img.removeAttribute('src'); if (opener) opener.focus(); }
    function move(d) { at = (at + d + set.length) % set.length; draw(); }
    doc.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.gbtn'); if (b) open(b); });
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', function () { move(-1); });
    $('#lbNext').addEventListener('click', function () { move(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__stage')) close(); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (lb.classList.contains('is-open')) close(); else if (drawer && drawer.classList.contains('is-open')) setDrawer(false); }
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1); sx = null; });
  }

  /* FAQ: one open at a time inside a group */
  $$('.faq').forEach(function (g) {
    var ds = $$('details', g);
    ds.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) ds.forEach(function (o) { if (o !== d) o.open = false; }); }); });
  });

  /* demo explainer: anything that would leave the demo opens this instead */
  var DEMO = {
    book: ['Booking', 'this button opens your booking system with the trip already selected.'],
    checkout: ['Checkout', 'this is where your booking system takes over. We connect to the one you already use (FareHarbor, WaveRez, Peek, Rezdy and others), so your calendar, payments and waivers stay where they are.'],
    call: ['Tap to call', 'this starts a phone call on a phone and shows your number on a computer.'],
    email: ['Email', 'this opens a new email addressed to you.'],
    directions: ['Directions', 'this opens Google Maps or Apple Maps with directions to your dock.'],
    social: ['Social links', 'these go to your Instagram, Facebook and Google profiles.'],
    legal: ['Policies', 'these open your privacy policy and your terms and conditions.'],
    reviews: ['Reviews', 'this shows your live Google rating and links to your review profile. The rating and reviews here are samples.'],
    form: ['Message sent (demo)', 'the message is emailed to you and saved, and your guest gets a confirmation. Nothing was sent just now.']
  };
  var dm = $('#dm'), dmLast = null;
  function openDemo(kind) {
    var d = DEMO[kind] || DEMO.book;
    $('#dmTitle').textContent = d[0];
    $('#dmText').textContent = 'On your site, ' + d[1];
    dmLast = doc.activeElement; dm.hidden = false; doc.body.style.overflow = 'hidden'; $('#dmClose').focus();
  }
  function closeDemo() { dm.hidden = true; doc.body.style.overflow = ''; if (dmLast && dmLast.focus) dmLast.focus(); }
  if (dm) {
    doc.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-demo]');
      if (!t) return;
      e.preventDefault();
      if (t.getAttribute('aria-disabled') === 'true') return;
      if (drawer && drawer.classList.contains('is-open')) setDrawer(false);
      openDemo(t.dataset.demo);
    });
    $('#dmClose').addEventListener('click', closeDemo);
    dm.addEventListener('click', function (e) { if (e.target === dm) closeDemo(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dm.hidden) closeDemo(); });
  }

  /* contact form (demo): validates, then explains what a real one does */
  $$('form[data-demo-form]').forEach(function (f) {
    var status = $('.form__status', f), re = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = f.elements.name.value.trim(), email = f.elements.email.value.trim(), msg = f.elements.message.value.trim();
      if (!name || !re.test(email) || !msg) {
        status.textContent = !name ? 'Add your name so we know who is writing.' : !re.test(email) ? 'Add an email address we can reply to.' : 'Write a short message before sending.';
        (!name ? f.elements.name : !re.test(email) ? f.elements.email : f.elements.message).focus();
        return;
      }
      status.textContent = 'Thanks, ' + name.split(' ')[0] + '. This is a demo, so nothing was sent.';
      f.reset();
      openDemo('form');
    });
  });

  /* hero illustration: frame the boat on narrow screens */
  var scene = $('.scene');
  if (scene) {
    var wide = scene.getAttribute('viewBox'), mq = window.matchMedia('(max-width: 900px)');
    var setScene = function () { scene.setAttribute('viewBox', mq.matches ? '600 150 820 750' : wide); };
    setScene();
    if (mq.addEventListener) mq.addEventListener('change', setScene); else if (mq.addListener) mq.addListener(setScene);
  }

  /* sample booking flow: trip, date, time, guests, live price */
  var bk = $('[data-bk]');
  if (bk) {
    var DATA = JSON.parse($('#bkData').textContent);
    var st = { key: null, len: null, date: null, time: null, guests: 2 };
    var now = new Date(), view = new Date(now.getFullYear(), now.getMonth(), 1), first = new Date(view);
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var money = function (n) { return '$' + n.toLocaleString('en-US'); };
    // sample availability: the same date always gives the same answer
    function avail(d, key) {
      var n = (d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate()) * 7 + key.length * 13, h = (n * 2654435761) % 4294967296;
      var r = (h >>> 8) % 10;
      return r < 2 ? 'out' : r < 4 ? 'few' : 'open';
    }
    function drawCal() {
      var grid = $('[data-cal-grid]', bk); grid.innerHTML = '';
      $('[data-cal-title]', bk).textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
      var lead = new Date(view.getFullYear(), view.getMonth(), 1).getDay(), days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      for (var i = 0; i < lead; i++) grid.appendChild(doc.createElement('span'));
      for (var d = 1; d <= days; d++) {
        var date = new Date(view.getFullYear(), view.getMonth(), d), b = doc.createElement('button');
        var a = date <= today ? 'past' : avail(date, st.key || 'x');
        b.type = 'button'; b.textContent = d; b.className = 'cal__d cal__d--' + a;
        b.disabled = a === 'past' || a === 'out';
        b.setAttribute('aria-label', DAYS[date.getDay()] + ', ' + MONTHS[date.getMonth()] + ' ' + d + (a === 'out' ? ', sold out' : a === 'few' ? ', a few seats left' : a === 'past' ? ', not available' : ', open'));
        if (st.date && +st.date === +date) b.setAttribute('aria-pressed', 'true');
        (function (dt) { b.addEventListener('click', function () { st.date = dt; drawCal(); show('details'); draw(); }); })(date);
        grid.appendChild(b);
      }
      $('[data-cal-prev]', bk).disabled = view <= first;
      $('[data-cal-next]', bk).disabled = (view.getFullYear() - first.getFullYear()) * 12 + view.getMonth() - first.getMonth() >= 5;
    }
    function chips(box, items, cur, on) {
      box.innerHTML = '';
      items.forEach(function (it) {
        var b = doc.createElement('button'); b.type = 'button'; b.textContent = it.label; b.setAttribute('aria-pressed', String(it.value === cur));
        b.addEventListener('click', function () { on(it.value); draw(); });
        box.appendChild(b);
      });
    }
    function show(step) { var el = $('[data-bk-step="' + step + '"]', bk); if (el && el.hidden) { el.hidden = false; } }
    function draw() {
      var t = DATA[st.key]; if (!t) return;
      var lens = Object.keys(t.base);
      if (lens.indexOf(String(st.len)) < 0) st.len = lens[0];
      if (t.times.indexOf(st.time) < 0) st.time = t.times[0];
      st.guests = Math.max(1, Math.min(t.max, st.guests));
      $('[data-bk-len-wrap]', bk).hidden = lens.length < 2;
      chips($('[data-bk-len]', bk), lens.map(function (l) { return { value: l, label: l + ' hours' }; }), String(st.len), function (v) { st.len = v; });
      chips($('[data-bk-time]', bk), t.times.map(function (x) { return { value: x, label: x }; }), st.time, function (v) { st.time = v; });
      $('[data-bk-guests]', bk).textContent = st.guests;
      $('[data-bk-minus]', bk).disabled = st.guests <= 1; $('[data-bk-plus]', bk).disabled = st.guests >= t.max;
      var base = t.base[st.len], lines = [], total;
      if (t.perPerson) { total = base * st.guests; lines.push([st.guests + ' × ' + money(base) + ' per person', money(total)]); }
      else {
        var extra = Math.max(0, st.guests - t.included); total = base + extra * t.extra;
        lines.push([t.kind + ', up to ' + t.included + ' guests', money(base)]);
        if (extra) lines.push([extra + ' extra guest' + (extra > 1 ? 's' : '') + ' × ' + money(t.extra), money(extra * t.extra)]);
      }
      $('[data-bk-empty]', bk).hidden = true; $('[data-bk-summary]', bk).hidden = false;
      $('[data-s-trip]', bk).textContent = t.name + (lens.length > 1 ? ', ' + st.len + ' hours' : '');
      $('[data-s-date]', bk).textContent = st.date ? DAYS[st.date.getDay()].slice(0, 3) + ', ' + MONTHS[st.date.getMonth()] + ' ' + st.date.getDate() : 'Choose a date';
      $('[data-s-time]', bk).textContent = st.time;
      $('[data-s-guests]', bk).textContent = st.guests + (st.guests === 1 ? ' guest' : ' guests');
      var box = $('[data-bk-lines]', bk); box.hidden = false; box.innerHTML = '';
      lines.forEach(function (l) { var p = doc.createElement('p'), a = doc.createElement('span'), b2 = doc.createElement('span'); a.textContent = l[0]; b2.textContent = l[1]; p.appendChild(a); p.appendChild(b2); box.appendChild(p); });
      $('[data-bk-totalwrap]', bk).hidden = false; $('[data-bk-total]', bk).textContent = money(total);
      $('[data-bk-go]', bk).setAttribute('aria-disabled', String(!st.date));
    }
    var picks = $$('[data-pick] button', bk);
    function choose(key, scroll) {
      if (!DATA[key]) return;
      st.key = key; st.date = null; st.len = null; st.time = null;
      picks.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === key)); });
      show('date'); drawCal(); draw();
      if (scroll) $('[data-bk-step="date"]', bk).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    }
    picks.forEach(function (b) { b.addEventListener('click', function () { choose(b.dataset.key, true); }); });
    $('[data-cal-prev]', bk).addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); drawCal(); });
    $('[data-cal-next]', bk).addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); drawCal(); });
    $('[data-bk-minus]', bk).addEventListener('click', function () { st.guests--; draw(); });
    $('[data-bk-plus]', bk).addEventListener('click', function () { st.guests++; draw(); });
    var m = /[?&]tour=(shared|private|sunset)/.exec(location.search);
    if (m) choose(m[1], false);
  }
})();
