/* THE WOOD concept — helpers shared by the public pages (both concepts). */
(function () {
  'use strict';
  var W = window.Wood, esc = W.esc;

  /* yellow tape marquee: repeats the phrases until the strip is full, then loops */
  function tape(el, phrases) {
    if (!el) return;
    var one = phrases.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('');
    var reps = Math.max(2, Math.ceil(10 / Math.max(1, phrases.length)));
    var half = ''; for (var i = 0; i < reps; i++) half += one;
    el.innerHTML = '<div class="tape__run" aria-hidden="true">' + half + half + '</div><span class="sr">' + esc(phrases.join('. ')) + '</span>';
  }

  /* lightbox over a list of {src, caption} */
  var lb = null, items = [], at = 0, lastFocus = null;
  function ensureLb() {
    if (lb) return lb;
    lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<div class="lb__bar"><span class="tag" id="lbCount"></span><div class="lb__nav"><button class="lb__btn" type="button" data-d="-1" aria-label="Previous photo">&lt;</button><button class="lb__btn" type="button" data-d="1" aria-label="Next photo">&gt;</button><button class="lb__btn" type="button" data-x aria-label="Close">X</button></div></div><div class="lb__stage"><img alt=""></div><div class="lb__cap"></div>';
    document.body.appendChild(lb);
    lb.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b && b.dataset.d) show(at + (+b.dataset.d));
      else if ((b && 'x' in b.dataset) || e.target.classList.contains('lb__stage')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1);
    });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); x0 = null; });
    return lb;
  }
  function show(i) {
    at = (i + items.length) % items.length;
    var it = items[at];
    lb.querySelector('img').src = it.src; lb.querySelector('img').alt = it.caption || '';
    lb.querySelector('.lb__cap').textContent = it.caption || '';
    lb.querySelector('#lbCount').textContent = (at + 1) + ' of ' + items.length;
  }
  function open(list, i) { ensureLb(); items = list; lastFocus = document.activeElement; lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; show(i || 0); lb.querySelector('[data-x]').focus(); }
  function close() { lb.classList.remove('open'); document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  /* scroll reveal: only elements that exist right now, and never if motion is reduced */
  var io = null;
  function reveal(root) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call((root || document).querySelectorAll('[data-rv]:not(.rv)'), function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92) return;           /* already on screen: leave it alone */
      el.classList.add('rv'); io.observe(el);
    });
  }

  /* little bar that links the demo pieces together */
  function dock(o) {
    var d = document.createElement('nav');
    d.className = 'dock'; d.setAttribute('aria-label', 'Concept navigation');
    d.innerHTML = '<span class="dock__label">' + esc(o.label) + '</span>' + o.links.map(function (l) { return '<a href="' + l.href + '"><span class="dk-l">' + esc(l.text) + '</span><span class="dk-s">' + esc(l.short || l.text) + '</span></a>'; }).join('');
    document.body.appendChild(d);
  }

  window.WoodSite = { tape: tape, lightbox: open, reveal: reveal, dock: dock };
})();
