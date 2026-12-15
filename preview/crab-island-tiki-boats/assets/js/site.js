/* Crab Island Tiki Boats concept: interactions */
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

  /* contact form: composes an email in the visitor's own mail app (no server involved) */
  $$('form[data-mailto]').forEach(function (f) {
    var status = $('.form__status', f);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = f.elements.name.value.trim(), email = f.elements.email.value.trim(), msg = f.elements.message.value.trim();
      if (!name || !msg || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        status.textContent = !name ? 'Add your name so we know who is writing.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? 'Add an email address we can reply to.' : 'Write a short message before sending.';
        (!name ? f.elements.name : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? f.elements.email : f.elements.message).focus();
        return;
      }
      var trip = f.elements.trip.value, phone = f.elements.phone.value.trim();
      var body = msg + '\n\nName: ' + name + '\nEmail: ' + email + (phone ? '\nPhone: ' + phone : '') + (trip ? '\nTrip: ' + trip : '');
      var subject = 'Website message from ' + name + (trip ? ' about the ' + trip : '');
      window.location.href = 'mailto:' + f.dataset.mailto + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Your email app should now be open with the message ready to send. If it did not open, call us at (850) 865-5529.';
    });
  });

  /* booking page: pick a trip, load its live WaveRez calendar */
  var pick = $('[data-pick]');
  if (pick) {
    var frameBox = $('#bookframe'), btns = $$('button', pick);
    function choose(key, scroll) {
      var b = btns.filter(function (x) { return x.dataset.key === key; })[0];
      if (!b) return;
      btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $('#bookTitle').textContent = b.dataset.name;
      var link = $('#bookOpen'); link.href = b.dataset.url; link.hidden = false;
      $('#bookEmpty').hidden = true;
      var fr = $('#bookIframe'); fr.hidden = false; fr.title = 'Live availability for the ' + b.dataset.name;
      if (fr.getAttribute('src') !== b.dataset.url) fr.src = b.dataset.url;
      if (scroll) frameBox.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      try { history.replaceState(null, '', '?tour=' + key); } catch (err) {}
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { choose(b.dataset.key, true); }); });
    var m = /[?&]tour=(shared|private|sunset)/.exec(location.search);
    if (m) choose(m[1], false);
  }
})();
