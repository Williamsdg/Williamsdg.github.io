/* Ward's Tours concept: the illustrated island map.
   Routes, the little van, the tour chooser, destination panels, filters and "My Adventure". */
(function () {
  var R = window.WTR, A = window.WTA, WT = window.WT, $ = WT.$, $$ = WT.$$;
  var M = WT.map = {};
  var ADV = 'wt-adv';
  M.adv = function () { try { return JSON.parse(localStorage.getItem(ADV) || '[]'); } catch (e) { return []; } };
  M.setAdv = function (list) { try { localStorage.setItem(ADV, JSON.stringify(list)); } catch (e) {} document.dispatchEvent(new CustomEvent('wt:adv', { detail: list })); };

  /* Draw a route through the stops and number the markers. */
  M.setRoute = function (svg, stops, o) {
    o = o || {}; if (!svg || !WT.content) return { km: 0 };
    var c = WT.content, rt = stops.length > 1 ? R.route(c, stops) : { d: '', km: 0 };
    var path = $('.route', svg); path.setAttribute('d', rt.d); $('.route-under', svg).setAttribute('d', rt.d);
    $$('.mk', svg).forEach(function (g) { var n = stops.indexOf(g.dataset.dest); g.classList.toggle('on', n >= 0); $('.num', g).textContent = n >= 0 ? n + 1 : ''; });
    var van = $('.map-van', svg); if (van) van.style.display = 'none';
    cancelAnimationFrame(svg.__raf);
    if (o.animate && rt.d && !WT.reduce) { path.classList.remove('draw'); void path.getBoundingClientRect(); path.classList.add('draw'); if (o.van !== false) M.drive(svg, 400); }
    return rt;
  };
  /* Send the van along the current route. */
  M.drive = function (svg, delay) {
    var path = $('.route', svg), van = $('.map-van', svg); if (!path || !van || !path.getAttribute('d')) return;
    var len = path.getTotalLength(); if (!len) return;
    if (WT.reduce) { var e0 = path.getPointAtLength(len); van.style.display = ''; van.setAttribute('transform', 'translate(' + e0.x + ' ' + e0.y + ')'); return; }
    var dur = Math.min(9000, Math.max(2600, len * 7)), t0 = null;
    cancelAnimationFrame(svg.__raf);
    var step = function (ts) {
      if (!t0) t0 = ts + (delay || 0); var k = Math.min(1, Math.max(0, (ts - t0) / dur));
      var e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, p = path.getPointAtLength(len * e), p2 = path.getPointAtLength(Math.min(len, len * e + 3));
      var ang = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI, flip = Math.abs(ang) > 90;
      van.style.display = ''; van.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + (flip ? ang + 180 : ang).toFixed(1) + ') scale(' + (flip ? -1 : 1) + ' 1)');
      if (k < 1) svg.__raf = requestAnimationFrame(step);
    };
    svg.__raf = requestAnimationFrame(step);
  };

  /* ---------- How much time do you have? ---------- */
  var chosen = null;
  function showKind(kind, animate) {
    var box = $('[data-chooser]'); if (!box || !WT.content) return;
    var tabs = $$('.sign', box), pan = null;
    if (!tabs.some(function (t) { return t.dataset.kind === kind; })) kind = tabs[0] && tabs[0].dataset.kind;
    chosen = kind;
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.kind === kind)); t.tabIndex = t.dataset.kind === kind ? 0 : -1; });
    $$('.chooser-panel', box).forEach(function (p) { p.hidden = p.dataset.kind !== kind; if (!p.hidden) pan = p; });
    if (!pan) return;
    var stops = pan.dataset.stops ? pan.dataset.stops.split(',') : [];
    var rt = M.setRoute($('#chooser-map'), stops, { animate: animate });
    var km = $('[data-km]', box); if (km) km.textContent = rt.km ? 'About ' + rt.km + ' km between these stops by road. ' : '';
  }
  document.addEventListener('click', function (e) { var s = e.target.closest('.sign'); if (s) showKind(s.dataset.kind, true); });
  document.addEventListener('keydown', function (e) {
    var s = e.target.closest && e.target.closest('.sign'); if (!s || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    var tabs = $$('.sign'), i = tabs.indexOf(s), n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); showKind(n.dataset.kind, true);
  });

  /* ---------- destination panels ---------- */
  var selected = null;
  function openDest(id, wrap) {
    wrap = wrap || $('[data-mapwrap]'); if (!wrap) return;
    var panel = $('[data-dest-panel]', wrap), c = WT.content; if (!panel || !R.byId(c.destinations, id)) return;
    selected = id;
    panel.innerHTML = '<button class="dp-close" aria-label="Close">' + A.icon('x', 22) + '</button>' + R.destPanel(c, id, M.adv().indexOf(id) >= 0);
    panel.classList.add('open');
    $$('.mk', wrap).forEach(function (g) { g.classList.toggle('sel', g.dataset.dest === id); });
    if (window.matchMedia('(min-width:761px) and (max-width:1000px)').matches) panel.scrollIntoView({ behavior: WT.reduce ? 'auto' : 'smooth', block: 'nearest' });
  }
  M.openDest = openDest;
  document.addEventListener('click', function (e) {
    if (WT.edit) return;
    var mk = e.target.closest('.mk'); if (mk && mk.closest('[data-mapwrap]')) { openDest(mk.dataset.dest, mk.closest('[data-mapwrap]')); return; }
    var od = e.target.closest('[data-open-dest]'); if (od) { openDest(od.dataset.openDest); var w = $('[data-mapwrap]'); if (w && window.innerWidth > 760) w.scrollIntoView({ behavior: WT.reduce ? 'auto' : 'smooth', block: 'start' }); return; }
    if (e.target.closest('.dp-close')) { var p = e.target.closest('[data-dest-panel]'); p.classList.remove('open'); $$('.mk.sel').forEach(function (g) { g.classList.remove('sel'); }); selected = null; return; }
    var add = e.target.closest('[data-add-dest]');
    if (add) {
      var id = add.dataset.addDest, list = M.adv(), i = list.indexOf(id), name = R.destName(WT.content, id);
      if (i >= 0) { list.splice(i, 1); WT.toast(name + ' removed from My Adventure.'); } else { list.push(id); WT.toast(name + ' added to My Adventure.'); }
      M.setAdv(list); if (selected === id) openDest(id, add.closest('[data-mapwrap]') || undefined);
      if (!$('[data-explore]') && i < 0) setTimeout(function () { WT.toast('Open "Plan my day" to see your route.'); }, 2400);
    }
  });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('mk')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

  /* ---------- Explore: filters and My Adventure ---------- */
  var cat = 'all';
  function applyFilter() {
    $$('[data-cat]').forEach(function (b) { var on = b.dataset.cat === cat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    $$('.pg-explore .mk, .pg-explore .dcard').forEach(function (el) { var ok = cat === 'all' || (el.dataset.cats || '').split('|').indexOf(cat) >= 0; el.classList.toggle('dim', !ok); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('.filters [data-cat]'); if (b) { cat = b.dataset.cat; applyFilter(); } });
  function syncAdv(animate) {
    var ex = $('[data-explore]'); if (!ex) return;
    var list = M.adv().filter(function (id) { var d = R.byId(WT.content.destinations, id); return d && !d.hidden; });
    var rt = M.setRoute($('#explore-map'), list, { animate: animate, van: false });
    var bar = $('[data-adv]'); bar.hidden = !list.length;
    $('[data-adv-count]').textContent = list.length + (list.length === 1 ? ' place' : ' places') + ' in My Adventure' + (rt.km ? ' · about ' + rt.km + ' km by road' : '');
    $('[data-adv-names]').textContent = list.map(function (id) { return R.destName(WT.content, id); }).join(' → ');
    $$('.dcard [data-add-dest]').forEach(function (b) { var on = list.indexOf(b.dataset.addDest) >= 0; b.querySelector('span').textContent = on ? 'Added. Remove?' : 'Add to My Adventure'; });
  }
  document.addEventListener('wt:adv', function () { syncAdv(true); });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-adv-clear]')) M.setAdv([]);
    if (e.target.closest('[data-adv-drive]')) { var svg = $('#explore-map'); svg.scrollIntoView({ behavior: WT.reduce ? 'auto' : 'smooth', block: 'center' }); M.drive(svg, 500); }
  });

  /* ---------- after every (re)draw ---------- */
  var seenTour = false;
  document.addEventListener('wt:applied', function () {
    if ($('[data-chooser]')) showKind(chosen || 'half', false);
    applyFilter(); syncAdv(false);
    if (selected && $('[data-dest-panel].open')) openDest(selected);
    var qd = new URLSearchParams(location.search).get('place'); if (qd && !selected) openDest(qd);
    // tour page: draw the route when it scrolls into view
    var tm = $('#tour-map');
    if (tm && !seenTour && 'IntersectionObserver' in window && !WT.edit) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { seenTour = true; io.disconnect(); var stops = $$('.mk.on', tm).sort(function (a, b) { return +$('.num', a).textContent - +$('.num', b).textContent; }).map(function (g) { return g.dataset.dest; }); M.setRoute(tm, stops, { animate: true }); } }, { threshold: .4 });
      io.observe(tm);
    }
  });
  // the chooser draws its first route when it first comes into view
  var ch = $('[data-chooser]');
  if (ch && 'IntersectionObserver' in window) { var io2 = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io2.disconnect(); showKind(chosen || 'half', true); } }, { threshold: .25 }); io2.observe(ch); }
})();
