/* Destin Marina concept: public site behaviour.
   Reads the shared demo state (data.js) and re-renders whenever the dashboard changes it. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');
  var qs = function (s, c) { return (c || d).querySelector(s); };
  var qsa = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PAGE = d.body.getAttribute('data-page') || '';
  var last = new WeakMap();
  var prevBait = null;

  function setHTML(n, html) { if (last.get(n) === html) return false; last.set(n, html); n.innerHTML = html; return true; }
  function shade(hex, f) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return null;
    var n = parseInt(m[1], 16), r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- hydrate from shared state ---------- */
  var baitFilter = { q: '', cat: 'all', status: 'all' };
  var storeFilter = { q: '', cat: 'all' };
  function hydrate(fromOutside) {
    var s = DM.load(), b = s.business;
    qsa('[data-r]').forEach(function (n) { var f = R.regions[n.getAttribute('data-r')]; if (f) setHTML(n, f(s)); });
    qsa('[data-t]').forEach(function (n) { var v = R.text(s, n.getAttribute('data-t')); if (n.textContent !== v) n.textContent = v; });
    qsa('[data-tel]').forEach(function (n) { n.href = R.tel(b.phone); });
    qsa('[data-mail]').forEach(function (n) { n.href = 'mailto:' + b.email; });
    qsa('[data-dir]').forEach(function (n) { n.href = R.mapsUrl(b); });
    var hero = qs('[data-img="hero"]');
    if (hero && s.content.hero.img && hero.getAttribute('src') !== s.content.hero.img) {
      hero.removeAttribute('srcset'); hero.src = s.content.hero.img;
    }
    qsa('[data-site]').forEach(function (n) { n.hidden = s.settings.site[n.getAttribute('data-site')] === false; });
    var acc = s.settings.brand.accent;
    if (acc && acc.toUpperCase() !== '#B84C14') { root.style.setProperty('--buoy', acc); root.style.setProperty('--buoy-dk', shade(acc, 0.82) || acc); }
    else { root.style.removeProperty('--buoy'); root.style.removeProperty('--buoy-dk'); }
    if (PAGE === 'bait') renderBait();
    if (PAGE === 'store') renderStore();
    applyWxBar();
    flashBait(s, fromOutside);
  }
  function flashBait(s, fromOutside) {
    var now = {};
    s.bait.forEach(function (x) { now[x.id] = x.status + '|' + x.hidden + '|' + x.price; });
    if (prevBait && fromOutside && !reduce) {
      var changed = Object.keys(now).filter(function (k) { return prevBait[k] !== now[k]; });
      if (changed.length) {
        changed.forEach(function (id) { var row = qs('.bait-row[data-id="' + id + '"]'); if (row) { row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash'); } });
        var pv = qs('[data-r="baitPreview"]'); if (pv) { pv.classList.remove('flash'); void pv.offsetWidth; pv.classList.add('flash'); }
      }
    }
    prevBait = now;
  }
  function renderBait() { var n = qs('#bait-board'); if (n) setHTML(n, R.baitBoard(DM.load(), baitFilter)); }
  function renderStore() {
    var s = DM.load(), n = qs('#store-catalog'); if (n) setHTML(n, R.storeCatalog(s, storeFilter));
    var cats = qs('#store-cats');
    if (cats) setHTML(cats, '<button type="button" data-cat="all" aria-pressed="' + (storeFilter.cat === 'all') + '">Everything</button>' + s.categories.map(function (c) { return '<button type="button" data-cat="' + R.esc(c.id) + '" aria-pressed="' + (storeFilter.cat === c.id) + '">' + R.esc(c.name) + '</button>'; }).join(''));
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = qs('.menu-btn'), drawer = qs('#drawer'), hdr = qs('.hdr');
    if (btn && drawer) {
      var close = function () { drawer.hidden = true; btn.setAttribute('aria-expanded', 'false'); d.body.style.overflow = ''; };
      btn.addEventListener('click', function () {
        if (drawer.hidden) { drawer.hidden = false; btn.setAttribute('aria-expanded', 'true'); d.body.style.overflow = 'hidden'; var a = qs('a', drawer); if (a) a.focus(); }
        else close();
      });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) { close(); btn.focus(); } });
      window.addEventListener('resize', function () { if (window.innerWidth > 1180 && !drawer.hidden) close(); });
    }
    if (hdr && d.body.classList.contains('home')) {
      var on = function () { hdr.classList.toggle('is-stuck', window.scrollY > 40); };
      on(); window.addEventListener('scroll', on, { passive: true });
    }
  }

  /* ---------- reveal + route line ---------- */
  function initMotion() {
    var rv = qsa('.rv');
    if (reduce || !('IntersectionObserver' in window)) rv.forEach(function (n) { n.classList.add('in'); });
    else {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
      rv.forEach(function (n) { io.observe(n); });
    }
    var route = qs('.route'), line = qs('.route-line path');
    if (route && line && !reduce) {
      var tick = false;
      var draw = function () {
        tick = false;
        var r = route.getBoundingClientRect(), vh = window.innerHeight;
        var p = Math.max(0, Math.min(1, (vh * 0.72 - r.top) / r.height));
        line.ownerSVGElement.style.setProperty('--draw', String(1 - p));
      };
      draw();
      window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(draw); } }, { passive: true });
      window.addEventListener('resize', draw);
    }
  }

  /* ---------- chart ---------- */
  function initCharts() {
    qsa('.chart').forEach(function (c) {
      var pick = function (k) {
        qsa('[data-stop]', c).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-stop') === k)); });
        qsa('[data-panel]', c).forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== k; });
        qsa('[data-course]', c).forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-course') === k); });
      };
      c.addEventListener('click', function (e) { var b = e.target.closest('[data-stop]'); if (b) pick(b.getAttribute('data-stop')); });
      pick('crab');
    });
  }

  /* ---------- bait + store filters ---------- */
  function initFilters() {
    var bq = qs('#bait-q'), bs = qs('#bait-status');
    if (bq) bq.addEventListener('input', function () { baitFilter.q = bq.value; renderBait(); });
    if (bs) bs.addEventListener('change', function () { baitFilter.status = bs.value; renderBait(); });
    qsa('.baitpage .chips').forEach(function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-cat]'); if (!b) return;
        baitFilter.cat = b.getAttribute('data-cat');
        qsa('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        renderBait();
      });
    });
    var sq = qs('#store-q'), sc = qs('#store-cats');
    if (sq) sq.addEventListener('input', function () { storeFilter.q = sq.value; renderStore(); });
    if (sc) sc.addEventListener('click', function (e) { var b = e.target.closest('button[data-cat]'); if (!b) return; storeFilter.cat = b.getAttribute('data-cat'); renderStore(); var nb = qs('button[data-cat="' + storeFilter.cat + '"]', sc); if (nb) nb.focus(); });
  }

  /* ---------- live weather (National Weather Service) + tides (NOAA) ---------- */
  var WX_KEY = 'destinMarina.wx.v1', wx = null;
  var COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  function getJSON(url) { return fetch(url, { headers: { Accept: 'application/geo+json, application/json' } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function val(o) { return o && o.value !== null && o.value !== undefined ? o.value : null; }
  function loadWx() {
    try { var c = JSON.parse(sessionStorage.getItem(WX_KEY) || 'null'); if (c && Date.now() - c.at < 10 * 60000) { wx = c; return Promise.resolve(wx); } } catch (e) { /* no cache */ }
    return getJSON('https://api.weather.gov/stations/KDTS/observations/latest').then(function (j) {
      var p = j.properties, t = val(p.temperature), w = val(p.windSpeed), g = val(p.windGust), dir = val(p.windDirection), h = val(p.relativeHumidity);
      wx = { at: Date.now(), ts: p.timestamp, desc: p.textDescription || '',
        tempF: t === null ? null : Math.round(t * 9 / 5 + 32),
        windMph: w === null ? null : Math.round(w * 0.621371), gustMph: g === null ? null : Math.round(g * 0.621371),
        dir: dir === null ? '' : COMPASS[Math.round(dir / 22.5) % 16], hum: h === null ? null : Math.round(h) };
      try { sessionStorage.setItem(WX_KEY, JSON.stringify(wx)); } catch (e) { /* ignore */ }
      return wx;
    });
  }
  function windText(w) { if (w.windMph === null) return ''; if (w.windMph === 0) return 'calm'; return (w.dir ? w.dir + ' ' : '') + w.windMph + ' mph' + (w.gustMph ? ', gusts ' + w.gustMph : ''); }
  function applyWxBar() {
    var n = qs('[data-wx-line]'); if (!n) return;
    var site = DM.load().settings.site; var bar = n.closest('.sb-wx'); if (bar) bar.hidden = site.showWeather === false;
    if (wx === 'fail') { n.innerHTML = '<a href="https://forecast.weather.gov/MapClick.php?lat=30.3957&lon=-86.5137" target="_blank" rel="noopener">See the forecast on weather.gov</a>'; return; }
    if (!wx) return;
    var parts = []; if (wx.tempF !== null) parts.push(wx.tempF + '°F'); if (wx.desc) parts.push(wx.desc.toLowerCase()); var wt = windText(wx); if (wt) parts.push('wind ' + wt);
    n.textContent = parts.join(', ');
    var k = n.parentNode.querySelector('.sb-k'); if (k) k.textContent = 'Weather (NWS, ' + R.fmtClock(Date.parse(wx.ts)) + ')';
  }
  function initWx() {
    if (!qs('[data-wx-line]') && PAGE !== 'resources') return;
    loadWx().then(function () { applyWxBar(); renderWxNow(); }).catch(function () { wx = 'fail'; applyWxBar(); renderWxNow(); });
    if (PAGE === 'resources') { loadForecast(); loadAlerts(); loadTides(); }
  }
  function renderWxNow() {
    var n = qs('[data-wx="now"]'); if (!n) return;
    if (wx === 'fail' || !wx) { if (wx === 'fail') n.innerHTML = '<p>The National Weather Service did not answer just now. <a href="https://forecast.weather.gov/MapClick.php?lat=30.3957&lon=-86.5137" target="_blank" rel="noopener">Open the Destin forecast on weather.gov</a>.</p>'; return; }
    n.innerHTML = '<p class="wx-temp">' + (wx.tempF === null ? 'n/a' : wx.tempF + '°F') + '</p><p class="wx-desc">' + R.esc(wx.desc || 'Conditions not reported') + '</p>' +
      '<dl class="wx-list"><div><dt>Wind</dt><dd>' + R.esc(windText(wx) || 'not reported') + '</dd></div>' + (wx.hum !== null ? '<div><dt>Humidity</dt><dd>' + wx.hum + '%</dd></div>' : '') + '</dl>' +
      '<p class="wx-time">Observed ' + R.esc(R.stamp(Date.parse(wx.ts))) + ' at the Destin airport</p>';
  }
  function loadForecast() {
    var n = qs('[data-wx="forecast"]'); if (!n) return;
    getJSON('https://api.weather.gov/gridpoints/MOB/111,58/forecast').then(function (j) {
      n.innerHTML = j.properties.periods.slice(0, 5).map(function (p) {
        return '<article><h3>' + R.esc(p.name) + '</h3><p>' + R.esc(p.shortForecast) + ', ' + (p.isDaytime ? 'high ' : 'low ') + p.temperature + '°' + R.esc(p.temperatureUnit) + '<span class="wx-wind">Wind ' + R.esc(p.windDirection || '') + ' ' + R.esc(p.windSpeed || '') + '</span></p></article>';
      }).join('');
    }).catch(function () { n.innerHTML = '<p>The forecast did not load. <a href="https://forecast.weather.gov/MapClick.php?lat=30.3957&lon=-86.5137" target="_blank" rel="noopener">Read it on weather.gov</a>.</p>'; });
  }
  function loadAlerts() {
    var n = qs('[data-wx="alerts"]'); if (!n) return;
    Promise.all([getJSON('https://api.weather.gov/alerts/active?point=30.3957,-86.5137'), getJSON('https://api.weather.gov/alerts/active?zone=GMZ655')]).then(function (res) {
      var seen = {}, list = [];
      res.forEach(function (j) { (j.features || []).forEach(function (f) { if (!seen[f.properties.id]) { seen[f.properties.id] = 1; list.push(f.properties); } }); });
      n.innerHTML = list.map(function (a) { return '<div class="wx-alert" role="status"><strong>' + R.esc(a.event) + '</strong><span>' + R.esc(a.headline || '') + '</span></div>'; }).join('');
    }).catch(function () { /* alerts are optional; the forecast link above still works */ });
  }
  function loadTides() {
    var n = qs('#tide'); if (!n) return;
    var day = R.dayKey(Date.now()).replace(/-/g, '');
    getJSON('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&station=8729511&begin_date=' + day + '&range=48&interval=hilo&datum=MLLW&time_zone=lst_ldt&units=english&format=json&application=marina_site_concept').then(function (j) {
      var pr = j.predictions || []; if (!pr.length) throw new Error('empty');
      var base = Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8));
      var pts = pr.map(function (p) { var m = /^(\d+)-(\d+)-(\d+) (\d+):(\d+)/.exec(p.t); return { h: (Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - base) / 3600000, v: parseFloat(p.v), type: p.type, t: p.t }; });
      var np = new Intl.DateTimeFormat('en-US', { timeZone: R.TZ, hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()), nh = 0;
      np.forEach(function (x) { if (x.type === 'hour') nh += (+x.value % 24); if (x.type === 'minute') nh += +x.value / 60; });
      var W = 720, H = 230, padL = 30, padR = 30, padT = 42, padB = 48, span = 48;
      var vs = pts.map(function (p) { return p.v; }), lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs); if (hi - lo < 0.2) { hi += 0.1; lo -= 0.1; }
      var X = function (h) { return padL + (h / span) * (W - padL - padR); }, Y = function (v) { return padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB); };
      var path = '', i, k;
      for (i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1];
        for (k = 0; k <= 24; k++) { var f = k / 24, hh = a.h + (b.h - a.h) * f, vv = a.v + (b.v - a.v) * (1 - Math.cos(Math.PI * f)) / 2; path += (path ? 'L' : 'M') + X(hh).toFixed(1) + ' ' + Y(vv).toFixed(1); }
      }
      var clock = function (p) { var m = /(\d+):(\d+)$/.exec(p.t); return R.h12(m[1] + ':' + m[2]); };
      var dayName = function (p) { return p.h < 24 ? 'Today' : 'Tomorrow'; };
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Predicted tide curve for the next two days at East Pass">' +
        '<line x1="' + X(24) + '" y1="' + padT + '" x2="' + X(24) + '" y2="' + (H - padB) + '" stroke="#0F2536" stroke-opacity=".25" stroke-dasharray="3 4"/>' +
        '<text x="' + (padL + 4) + '" y="' + (H - 10) + '" font-family="Newsreader,serif" font-style="italic" font-size="14" fill="#0F2536">Today</text><text x="' + (X(24) + 8) + '" y="' + (H - 10) + '" font-family="Newsreader,serif" font-style="italic" font-size="14" fill="#0F2536">Tomorrow</text>' +
        '<path d="' + path + '" fill="none" stroke="#0E7C6B" stroke-width="3" stroke-linecap="round"/>' +
        pts.map(function (p) { return '<circle cx="' + X(p.h).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="4.5" fill="#FFFDF8" stroke="#0F2536" stroke-width="2"/><text x="' + X(p.h).toFixed(1) + '" y="' + (p.type === 'H' ? Y(p.v) - 10 : Y(p.v) + 20).toFixed(1) + '" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="700" font-size="12" fill="#0F2536">' + p.v.toFixed(1) + ' ft</text>'; }).join('') +
        (nh <= span ? '<line x1="' + X(nh).toFixed(1) + '" y1="' + padT + '" x2="' + X(nh).toFixed(1) + '" y2="' + (H - padB) + '" stroke="#B84C14" stroke-width="2"/><text x="' + X(nh).toFixed(1) + '" y="14" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="800" font-size="12" fill="#983D0C">now</text>' : '') +
        '</svg>';
      n.innerHTML = svg + '<ul class="tide-list">' + pts.map(function (p) { return '<li><strong>' + (p.type === 'H' ? 'High' : 'Low') + ' ' + p.v.toFixed(1) + ' ft</strong><span>' + dayName(p) + ', ' + clock(p) + '</span></li>'; }).join('') + '</ul>';
    }).catch(function () { n.innerHTML = '<p>The tide predictions did not load. <a href="https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id=8729511" target="_blank" rel="noopener">See them on NOAA Tides and Currents</a>.</p>'; });
  }

  /* ---------- checklist ---------- */
  function initChecklist() {
    var boxes = qsa('[data-check]'); if (!boxes.length) return;
    var KEY = 'destinMarina.checklist.v1', saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
    var count = qs('#check-count');
    var upd = function () { var n = boxes.filter(function (b) { return b.checked; }).length; if (count) count.textContent = n + ' of ' + boxes.length + ' done'; };
    boxes.forEach(function (b) {
      b.checked = !!saved[b.getAttribute('data-check')];
      b.addEventListener('change', function () { saved[b.getAttribute('data-check')] = b.checked; try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* ignore */ } upd(); });
    });
    var clr = qs('#check-clear'); if (clr) clr.addEventListener('click', function () { saved = {}; boxes.forEach(function (b) { b.checked = false; }); try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } upd(); });
    upd();
  }

  /* ---------- contact form (demo: saved in this browser only) ---------- */
  function initContact() {
    var f = qs('#contact-form'); if (!f) return;
    var err = qs('#contact-err'), done = qs('#contact-done');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = f.elements.name.value.trim(), contact = f.elements.contact.value.trim(), msg = f.elements.message.value.trim();
      var missing = !name ? 'name' : !contact ? 'contact' : !msg ? 'message' : '';
      if (missing) { err.hidden = false; err.textContent = missing === 'name' ? 'Add your name so we know who to ask for.' : missing === 'contact' ? 'Add a phone number or email so we can reach you.' : 'Write a short message.'; f.elements[missing].focus(); return; }
      err.hidden = true;
      var ok = DM.update(function (s) {
        s.inquiries.unshift({ id: DM.uid('q'), name: name, contact: contact, category: f.elements.category.value, message: msg, received: Date.now(), status: 'new', notes: [], followUp: '', demo: false });
      });
      if (!ok) { err.hidden = false; err.textContent = 'This browser would not save the message (storage is full or blocked).'; return; }
      f.hidden = true; done.hidden = false; done.focus();
    });
    qs('#contact-again').addEventListener('click', function () { f.reset(); f.hidden = false; done.hidden = true; f.elements.name.focus(); });
  }

  /* ---------- go ---------- */
  hydrate(false);
  DM.subscribe(function (s, local) { hydrate(!local); });
  setInterval(function () { hydrate(false); }, 60000);
  initNav(); initMotion(); initCharts(); initFilters(); initChecklist(); initContact(); initWx();
})();
