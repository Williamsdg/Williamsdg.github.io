/* Home page: hero clock, featured watches, detail showcase, style finder. */
(function () {
  var C = window.Commerce, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- hero: a chapter ring that keeps the visitor's own time ----- */
  (function clock() {
    var ring = $('[data-ring]'); if (!ring) return;
    var ticks = '';
    for (var i = 0; i < 60; i++) {
      var major = i % 5 === 0;
      ticks += '<line x1="100" y1="' + (major ? 6 : 9) + '" x2="100" y2="' + (major ? 20 : 14) + '" transform="rotate(' + i * 6 + ' 100 100)" class="' + (major ? 'ring__major' : 'ring__minor') + '"/>';
    }
    $('[data-ring-ticks]', ring).innerHTML = ticks;
    var h = $('[data-hand-h]', ring), m = $('[data-hand-m]', ring), s = $('[data-hand-s]', ring), read = $('[data-ring-time]');
    var lastSecond = -1;
    function frame() {
      var d = new Date(), ms = d.getMilliseconds(), sec = d.getSeconds(), min = d.getMinutes(), hr = d.getHours();
      var sAngle = (sec + (calm ? 0 : ms / 1000)) * 6;
      s.setAttribute('transform', 'rotate(' + sAngle + ' 100 100)');
      if (sec !== lastSecond) {
        lastSecond = sec;
        m.setAttribute('transform', 'rotate(' + (min * 6 + sec / 10) + ' 100 100)');
        h.setAttribute('transform', 'rotate(' + ((hr % 12) * 30 + min / 2) + ' 100 100)');
        if (read) read.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      }
      if (calm) setTimeout(frame, 1000); else requestAnimationFrame(frame);
    }
    frame();
  })();

  /* ----- hero parallax ----- */
  (function parallax() {
    var img = $('[data-parallax]'); if (!img || calm) return;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, window.innerHeight);
        img.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0) scale(1.06)';
        ticking = false;
      });
    }, { passive: true });
  })();

  /* ----- featured ----- */
  C.getProducts({}).then(function (products) {
    var grid = $('[data-featured]');
    if (grid) grid.innerHTML = products.slice(0, 2).map(function (p) {
      return U.productCard(p, { large: true, sizes: '(min-width: 900px) 46vw, 92vw' });
    }).join('');
    finder(products);
  }).catch(function () {
    var grid = $('[data-featured]');
    if (grid) grid.innerHTML = '<p class="load-fail">The watches could not be loaded. Please refresh the page.</p>';
  });

  /* ----- detail showcase ----- */
  (function details() {
    var root = $('[data-details]'); if (!root) return;
    var tabs = $$('[data-detail-tab]', root), panes = $$('[data-detail-pane]', root), shots = $$('[data-detail-shot]', root);
    function show(key, focus) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-detail-tab') === key;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panes.forEach(function (p) { p.hidden = p.getAttribute('data-detail-pane') !== key; });
      shots.forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-detail-shot') === key); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.getAttribute('data-detail-tab')); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault();
        show(tabs[(i + d + tabs.length) % tabs.length].getAttribute('data-detail-tab'), true);
      });
    });
    show(tabs[0].getAttribute('data-detail-tab'));
  })();

  /* ----- find your style ----- */
  function finder(products) {
    var root = $('[data-finder]'); if (!root) return;
    var ways = U.colourways(products), state = {};
    var out = $('[data-finder-results]', root), status = $('[data-finder-status]', root);

    function matches(w, s) {
      if (s.who && w.product.collections.indexOf(s.who) === -1) return false;
      if (s.style && w.product.style !== s.style) return false;
      if (s.strap && w.materials.indexOf(s.strap) === -1) return false;
      if (s.finish && U.finishKey(w.finish) !== s.finish) return false;
      return true;
    }
    function mini(w) {
      var p = w.product, im = U.imagesFor(p, w.finish)[0];
      var url = p.url + (p.url.indexOf('?') > -1 ? '&' : '?') + 'finish=' + U.finishKey(w.finish);
      return '<a class="mini" href="' + esc(url) + '"><img src="' + esc(im.thumb) + '" alt="' + esc(im.alt) + '" loading="lazy" style="object-position:' + im.pos + '">' +
        '<span class="mini__t">' + esc(p.shortTitle || p.title) + '</span><span class="mini__f">' + esc(w.finish) + '</span></a>';
    }
    function draw() {
      var keys = Object.keys(state).filter(function (k) { return state[k]; });
      var hits = ways.filter(function (w) { return matches(w, state); });
      var qs = keys.map(function (k) { return k + '=' + encodeURIComponent(state[k]); }).join('&');
      var shopUrl = U.BASE + 'shop/' + (qs ? '?' + qs : '');
      if (hits.length) {
        status.textContent = !keys.length ? 'Showing every finish. Pick anything on the left to narrow it down.'
          : hits.length + (hits.length === 1 ? ' match' : ' matches');
        out.innerHTML = '<div class="finder__grid">' + hits.slice(0, 4).map(mini).join('') + '</div>' +
          '<a class="btn btn--dark" href="' + esc(shopUrl) + '">' + (hits.length > 4 ? 'See all ' + hits.length + ' matches' : 'Shop these') + '</a>';
        return;
      }
      /* Nothing fits everything: drop the last answers one at a time and show the nearest. */
      var relaxed = {}, near = [];
      keys.forEach(function (k) { relaxed[k] = state[k]; });
      keys.slice().reverse().some(function (k) {
        delete relaxed[k];
        near = ways.filter(function (w) { return matches(w, relaxed); });
        return near.length;
      });
      status.textContent = 'No watch fits all of those yet. These are the closest.';
      out.innerHTML = '<div class="finder__grid">' + near.slice(0, 4).map(mini).join('') + '</div>' +
        '<button type="button" class="btn btn--line-dark" data-finder-reset>Clear choices</button>';
    }
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-finder-reset]')) { state = {}; $$('[data-pick]', root).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); draw(); return; }
      var b = e.target.closest('[data-pick]'); if (!b) return;
      var k = b.getAttribute('data-pick'), v = b.getAttribute('data-value');
      state[k] = state[k] === v ? null : v;
      $$('[data-pick="' + k + '"]', root).forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-value') === state[k]); });
      draw();
    });
    draw();
  }
})();
