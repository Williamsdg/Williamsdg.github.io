/* Home page: 3D hero watch, featured watches, the look-closer tour, watch finder. */
(function () {
  var C = window.Commerce, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- hero: the watch itself, in 3D, keeping the visitor's time ----- */
  (function hero() {
    var host = $('[data-hero-watch]'); if (!host) return;
    U.watch3d(host, { config: JSON.parse(host.getAttribute('data-config')), pose: 'rest' }).catch(function () { /* the still image stays */ });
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

  /* ----- look closer: each tab moves the camera in on one part of the watch ----- */
  (function details() {
    var root = $('[data-details]'); if (!root) return;
    var tabs = $$('[data-detail-tab]', root), panes = $$('[data-detail-pane]', root);
    var host = $('[data-details-watch]', root), viewer = null, key = 'dial', asked = false;
    var config = JSON.parse(host.getAttribute('data-config'));

    function load() {
      if (asked) return; asked = true;
      U.watch3d(host, { config: config, pose: key, intro: false }).then(function (w) { viewer = w; w.set(config); w.pose(key); })
        .catch(function () { root.classList.add('is-flat'); });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '400px' });
      io.observe(host);
    } else load();

    function show(k, focus) {
      key = k;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-detail-tab') === k;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panes.forEach(function (p) { p.hidden = p.getAttribute('data-detail-pane') !== k; });
      if (viewer) viewer.pose(k);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.getAttribute('data-detail-tab')); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault();
        show(tabs[(i + d + tabs.length) % tabs.length].getAttribute('data-detail-tab'), true);
      });
    });
    show('dial');

    /* dress the watch: metal, dial and strap change on the model itself */
    var dress = $('[data-dress]', root), now = $('[data-dress-now]', root);
    dress.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dress-key]'); if (!b) return;
      var k = b.getAttribute('data-dress-key');
      config[k] = b.getAttribute('data-dress-value');
      $$('[data-dress-key="' + k + '"]', dress).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var names = ['finish', 'dial', 'strap'].map(function (g) { return $('[data-dress-key="' + g + '"][aria-pressed="true"]', dress).getAttribute('aria-label'); });
      now.textContent = names[0] + ', ' + names[1].toLowerCase() + ' dial, ' + names[2].toLowerCase();
      if (viewer) viewer.set(config);
    });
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
