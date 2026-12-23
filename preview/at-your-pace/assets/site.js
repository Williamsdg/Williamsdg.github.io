/* At YOUR Pace concept: shared page behaviour. No external calls; nothing is sent anywhere. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var A = window.AYP, Art = window.AYPArt, Store = window.AYPStore;
  document.documentElement.classList.remove('no-js');

  /* ---------- toast + dialog ---------- */
  var toastEl;
  window.aypToast = function (msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 3600);
  };
  window.aypDialog = function (title, html) {
    var d = $('#ayp-dialog');
    if (!d) { d = document.createElement('div'); d.id = 'ayp-dialog'; d.className = 'dialog'; d.innerHTML = '<div class="dialog-in" role="dialog" aria-modal="true" aria-labelledby="ayp-dialog-t"><button class="x" aria-label="Close">×</button><h3 id="ayp-dialog-t"></h3><div class="dialog-b"></div></div>'; document.body.appendChild(d); d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.x')) d.classList.remove('open'); }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape') d.classList.remove('open'); }); }
    $('#ayp-dialog-t', d).textContent = title; $('.dialog-b', d).innerHTML = html; d.classList.add('open'); $('.x', d).focus(); return d;
  };

  /* ---------- website content the dashboard controls (published, or draft with ?preview=1) ---------- */
  var preview = /[?&]preview=1/.test(location.search);
  var site = Store ? Store.site(preview ? 'draft' : 'published') : null;
  window.aypSite = site;
  if (site) {
    var ann = $('#announce');
    if (ann && site.announcement && site.announcement.on && site.announcement.text) { ann.textContent = site.announcement.text; ann.hidden = false; }
    $$('[data-tour]').forEach(function (el) {
      var t = site.tours[el.getAttribute('data-tour')]; if (!t) return;
      if (!t.enabled) { el.classList.add('off'); var h = $('h3', el); if (h && !$('.badge-off', h)) h.insertAdjacentHTML('beforeend', ' <span class="badge-off">Paused</span>'); }
      if (t.blurb) { var b = $('[data-tour-blurb]', el); if (b) b.textContent = t.blurb; }
      if (t.price) { var p = $('[data-tour-price]', el); if (p) { p.textContent = t.price; p.hidden = false; } }
      if (t.photo && window.AYP_IMG && window.AYP_IMG[t.photo]) { var im = $('.exp-img img', el), ph = window.AYP_IMG[t.photo]; if (im) { im.removeAttribute('srcset'); im.src = ph.full; im.alt = ph.alt; } }
      if (site.featured === el.getAttribute('data-tour')) el.classList.add('featured');
    });
    var pageTour = document.body.getAttribute('data-page-tour');
    if (pageTour && site.tours[pageTour]) {
      var pt = site.tours[pageTour];
      if (pt.blurb) $$('[data-page-blurb]').forEach(function (n) { n.textContent = pt.blurb; });
      if (pt.price) $$('[data-page-price]').forEach(function (n) { n.textContent = pt.price; n.closest('[hidden]') && (n.closest('[hidden]').hidden = false); });
      if (!pt.enabled) $$('[data-page-paused]').forEach(function (n) { n.hidden = false; });
      if (pt.photo && window.AYP_IMG && window.AYP_IMG[pt.photo]) { var hi = $('.phero > img'), hp = window.AYP_IMG[pt.photo]; if (hi) { hi.removeAttribute('srcset'); hi.src = hp.full; hi.alt = hp.alt; } }
    }
    if (site.transport) {
      if (!site.transport.enabled) $$('[data-transport-link]').forEach(function (n) { n.hidden = true; });
      $$('[data-service]').forEach(function (n) { if (site.transport.services[n.getAttribute('data-service')] === false) n.hidden = true; });
    }
    var key = document.body.getAttribute('data-page');
    if (key && site.seo && site.seo[key]) { if (site.seo[key].title) document.title = site.seo[key].title; var md = $('meta[name=description]'); if (md && site.seo[key].desc) md.setAttribute('content', site.seo[key].desc); }
    if (preview) {
      var bar = document.createElement('div'); bar.className = 'announce'; bar.style.background = '#F7C79E'; bar.innerHTML = 'Previewing unpublished changes from the Concierge Desk. <a href="admin.html#website">Back to the dashboard</a>'; document.body.insertBefore(bar, document.body.firstChild);
      $$('a[href]').forEach(function (a) { var h = a.getAttribute('href'); if (/^[a-z0-9-]+\.html(#.*)?$/.test(h) && h.indexOf('admin') !== 0) a.setAttribute('href', h.replace('.html', '.html?preview=1')); else if (h === './') a.setAttribute('href', './?preview=1'); });
    }
  }

  /* ---------- navigation ---------- */
  var nav = $('.nav');
  if (nav) {
    var over = nav.classList.contains('over'), last = -1;
    var onScroll = function () { var y = window.scrollY > (over ? 60 : 8); if (y !== last) { nav.classList.toggle('solid', y || !over); last = y; } };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    if (over) { var place = function () { var r = $('.ribbon'), a = $('#announce'), h = 0; [r, a].concat($$('body > .announce')).forEach(function (n) { if (n && !n.hidden) h += n.offsetHeight; }); nav.style.top = Math.max(0, h - window.scrollY) + 'px'; }; place(); window.addEventListener('scroll', place, { passive: true }); window.addEventListener('resize', place); }
  }
  var drawer = $('.drawer'), burger = $('.burger');
  if (drawer && burger) {
    var setDrawer = function (open) { drawer.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; if (open) $('.x', drawer).focus(); };
    burger.addEventListener('click', function () { setDrawer(true); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('.x') || e.target.closest('a')) setDrawer(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });
  }
  var sticky = $('.sticky-cta');
  if (sticky) { document.body.classList.add('has-sticky'); var sc = function () { var foot = $('.cta-band'), fy = foot ? foot.getBoundingClientRect().top : 1e9; sticky.classList.toggle('show', window.scrollY > window.innerHeight * 0.7 && fy > window.innerHeight * 0.9); }; sc(); window.addEventListener('scroll', sc, { passive: true }); }

  /* ---------- reveals ---------- */
  var rv = $$('.rv,.rv-img');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (n) { io.observe(n); });
    setTimeout(function () { rv.forEach(function (n) { if (n.getBoundingClientRect().top < window.innerHeight) n.classList.add('in'); }); }, 900);
  } else rv.forEach(function (n) { n.classList.add('in'); });

  /* ---------- hero sequence ---------- */
  var slides = $$('.hero-slides figure');
  if (slides.length > 1) {
    var cur = 0, dots = $$('.hero-dots button'), cap = $('.hero-dots span'), timer;
    var go = function (i) { cur = (i + slides.length) % slides.length; slides.forEach(function (s, k) { s.classList.toggle('on', k === cur); }); dots.forEach(function (d, k) { d.classList.toggle('on', k === cur); d.setAttribute('aria-current', k === cur ? 'true' : 'false'); }); if (cap) cap.textContent = slides[cur].getAttribute('data-cap') || ''; };
    var play = function () { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(cur + 1); }, 6500); };
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); play(); }); });
    go(0); play();
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else play(); });
  }

  /* ---------- gentle parallax ---------- */
  var par = $$('[data-par]');
  if (par.length && !reduce && window.innerWidth > 820) {
    var tick = false, run = function () { tick = false; var vh = window.innerHeight; par.forEach(function (n) { var r = n.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return; var k = parseFloat(n.getAttribute('data-par')) || 0.1; n.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) * -k).toFixed(1) + 'px,0)'; }); };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true }); run();
  }

  /* ---------- journey route down the homepage ---------- */
  var jr = $('.journey');
  if (jr && !reduce) {
    var host = jr.parentNode, svg = $('svg', jr), trail, done, car, len = 0;
    var build = function () {
      var H = host.offsetHeight; jr.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 64 ' + H); svg.setAttribute('height', H);
      var d = 'M32 0', y = 0, side = 1; while (y < H - 200) { d += 'C' + (32 + 30 * side) + ' ' + (y + 120) + ' ' + (32 + 30 * side) + ' ' + (y + 240) + ' 32 ' + (y + 360); y += 360; side = -side; } d += 'L32 ' + H;
      svg.innerHTML = '<path class="trail" d="' + d + '"/><path class="done" d="' + d + '"/><g class="jcar">' + (Art ? Art.carDot() : '') + '</g>';
      trail = $('.trail', svg); done = $('.done', svg); car = $('.jcar', svg); len = done.getTotalLength(); done.style.strokeDasharray = len; move();
    };
    var move = function () { if (!len) return; var r = host.getBoundingClientRect(), p = Math.max(0, Math.min(1, (window.innerHeight * 0.55 - r.top) / r.height)); done.style.strokeDashoffset = len * (1 - p); var pt = done.getPointAtLength(len * p), p2 = done.getPointAtLength(Math.min(len, len * p + 2)); car.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ') rotate(' + (Math.atan2(p2.y - pt.y, p2.x - pt.x) * 180 / Math.PI) + ')'); };
    build(); window.addEventListener('resize', build); window.addEventListener('load', build);
    var jt = false; window.addEventListener('scroll', function () { if (!jt) { jt = true; requestAnimationFrame(function () { jt = false; move(); }); } }, { passive: true });
  }

  /* ---------- homepage pace teaser ---------- */
  var pt = $('[data-pace-teaser]');
  if (pt && A) {
    var out = $('.pace-out-in', pt), btns = $$('.pace-opt', pt);
    var show = function (pace) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pace') === pace); });
      var st = { pace: pace, duration: 'half', interests: ['history', 'food', 'beaches'], hub: 'port' }, r = A.suggest(st), s = A.schedule(r.ids, { pace: pace, hub: 'port' }), P = A.PACES[pace];
      out.innerHTML = '<h3>A half day, <em>' + P.label.toLowerCase() + '</em></h3><div class="pace-meta"><span><b>' + r.ids.length + '</b> stops</span><span><b>About ' + A.fmtDur(s.total) + '</b> door to door</span><span>' + P.walkLabel + '</span></div><ul class="pace-stops">' + r.ids.map(function (id, i) { return '<li style="--i:' + i + '">' + A.stop(id).short + '</li>'; }).join('') + '</ul>';
      var link = $('.pace-go', pt); if (link) link.href = 'plan-your-tour.html?pace=' + pace;
    };
    btns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-pace')); }); });
    show('balanced');
  }

  /* ---------- island chart ---------- */
  var VIEWS = { island: [0, 0, 1200, 561], town: [690, 40, 430, 201], west: [30, 64, 660, 309] };
  function Chart(root, opt) {
    opt = opt || {}; var svg = $('svg.chart', root), id = svg.id, self = this, vb = VIEWS.island.slice(), anim;
    this.svg = svg; this.sel = null; this.route = []; this.hub = opt.hub || null;
    var pins = $('#' + id + '-pins'), routes = $('#' + id + '-routes'), hubs = $('#' + id + '-hubs'), travel = $('#' + id + '-travel');
    this.view = function (name) {
      var to = VIEWS[name] || VIEWS.island; svg.setAttribute('data-view', name); $$('.chart-tools button', root).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === name); });
      if (reduce) { svg.setAttribute('viewBox', to.join(' ')); vb = to.slice(); return; }
      var from = vb.slice(), t0 = performance.now(); cancelAnimationFrame(anim);
      (function step(t) { var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); vb = from.map(function (v, i) { return v + (to[i] - v) * e; }); svg.setAttribute('viewBox', vb.map(function (v) { return v.toFixed(1); }).join(' ')); if (k < 1) anim = requestAnimationFrame(step); })(t0);
    };
    this.drawPins = function () {
      var order = {}; self.route.forEach(function (sid, i) { order[sid] = i + 1; });
      var list = A.STOPS.slice().sort(function (a, b) { return b.lat - a.lat; });
      pins.innerHTML = list.map(function (s) { return Art.pin(s, order[s.id] || 0, (order[s.id] ? 'on ' : (self.route.length && opt.dimOthers ? 'dim ' : '')) + (self.sel === s.id ? 'sel' : '')); }).join('');
    };
    this.drawRoute = function () {
      var hub = self.hub && A.byId(A.HUBS, self.hub);
      hubs.innerHTML = hub ? (function () { var p = Art.xy(hub); return '<g class="hub" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle class="h1" r="7.5"/><circle r="2.6" fill="#C9A66B"/><text y="-13" text-anchor="middle" paint-order="stroke" stroke="#FAF7EF" stroke-width="3.2">Pick-up</text></g>'; })() : '';
      if (self.route.length < (hub ? 1 : 2)) { routes.innerHTML = ''; travel.innerHTML = ''; return; }
      var d = Art.routePath(self.route, self.hub, false);
      routes.innerHTML = '<path class="route-under" d="' + d + '"/><path class="route-line" id="' + id + '-live" d="' + d + '"/>';
      var line = $('.route-line', routes), under = $('.route-under', routes);
      if (!reduce) {
        var L = line.getTotalLength(); under.style.strokeDasharray = L; under.style.strokeDashoffset = L; under.getBoundingClientRect(); under.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1)'; under.style.strokeDashoffset = 0;
        line.style.opacity = 0; line.style.transition = 'opacity .6s .5s'; requestAnimationFrame(function () { line.style.opacity = 1; });
        travel.innerHTML = '<g class="car-run">' + Art.carDot() + '<animateMotion dur="' + Math.max(9, Math.round(L / 42)) + 's" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;0.92;1" calcMode="linear"><mpath href="#' + id + '-live"/></animateMotion></g>';
      } else travel.innerHTML = '';
    };
    this.set = function (route, hub) { self.route = route.slice(); if (hub !== undefined) self.hub = hub; self.drawPins(); self.drawRoute(); };
    this.select = function (sid) { self.sel = sid; self.drawPins(); if (opt.onSelect) opt.onSelect(sid); };
    this.fit = function () {
      if (!self.route.length) return self.view('island');
      var regs = {}; self.route.forEach(function (i) { regs[A.stop(i).region] = 1; });
      var hub = self.hub && A.byId(A.HUBS, self.hub), hx = hub ? Art.xy(hub)[0] : null;
      if (!regs.west && !regs.mid && (hx == null || hx > 690)) self.view('town'); else if (!regs.town && !regs.east && (hx == null || hx < 690)) self.view('west'); else self.view('island');
    };
    pins.addEventListener('click', function (e) { var p = e.target.closest('.pin'); if (p) self.select(p.getAttribute('data-stop')); });
    pins.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var p = e.target.closest('.pin'); if (p) { e.preventDefault(); self.select(p.getAttribute('data-stop')); var again = $('.pin[data-stop="' + self.sel + '"]', pins); again && again.focus(); } } });
    $$('.chart-tools button', root).forEach(function (b) { b.addEventListener('click', function () { self.view(b.getAttribute('data-view')); }); });
    this.drawPins(); if (opt.route) this.set(opt.route, opt.hub);
  }
  window.AYPChart = Chart;

  /* stop card HTML shared by the explore map and the planner */
  window.aypStopCard = function (s, inDay, btnLabel) {
    var IM = window.AYP_IMG || {}, im = IM[s.img];
    return '<article class="stopcard">' + (im ? '<figure><img src="' + im.src + '" alt="' + (im.alt || s.name).replace(/"/g, '&quot;') + '" loading="lazy" width="' + im.w + '" height="' + im.h + '"></figure>' : '') + '<div class="sc-in"><div class="kind">' + s.kind + '</div><h3>' + s.name + '</h3><p>' + s.desc + '</p><dl><dt>Suggested time</dt><dd>' + s.dwell[0] + ' to ' + Math.max(s.dwell[1], s.dwell[2], s.dwell[0] + 10) + ' min, by pace</dd><dt>Walking</dt><dd>' + ['None: a scenic drive', 'Easy and level', 'Some steps or uneven ground', 'Trails and stairs'][s.walk] + '</dd><dt>Admission</dt><dd>' + s.fee + '</dd></dl><button class="btn ' + (inDay ? 'line' : 'navy') + ' plain" data-add="' + s.id + '">' + (inDay ? 'Remove from my day' : (btnLabel || 'Add to my day')) + '</button></div></article>';
  };

  /* explore map (home + Discover Nassau): pick stops, then carry them into the planner */
  var ex = $('[data-explore]');
  if (ex && A && Art) {
    var day = []; try { day = JSON.parse(sessionStorage.getItem('ayp-myday') || '[]'); } catch (e) {}
    var card = $('.stop-panel', ex), my = $('.myday', ex);
    var chart = new Chart(ex, { onSelect: function (sid) { render(sid); } });
    var sync = function () {
      try { sessionStorage.setItem('ayp-myday', JSON.stringify(day)); } catch (e) {}
      var ordered = day.length > 1 ? A.orderStops(day, A.byId(A.HUBS, 'port')) : day.slice(); chart.set(ordered, day.length ? 'port' : null);
      if (my) { my.hidden = !day.length; my.innerHTML = '<h4>My day so far</h4><ol>' + ordered.map(function (i) { return '<li>' + A.stop(i).short + '<button data-rm="' + i + '" aria-label="Remove ' + A.stop(i).short + '">remove</button></li>'; }).join('') + '</ol><a class="btn sm" href="plan-your-tour.html?stops=' + ordered.join(',') + '">Plan this day</a>'; }
      $$('.stoplist button', ex).forEach(function (b) { b.setAttribute('aria-pressed', day.indexOf(b.getAttribute('data-stop')) > -1); });
    };
    var render = function (sid) { var s = A.stop(sid); if (!s || !card) return; card.innerHTML = window.aypStopCard(s, day.indexOf(sid) > -1); if (window.innerWidth < 980) card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); };
    ex.addEventListener('click', function (e) {
      var a = e.target.closest('[data-add]'), r = e.target.closest('[data-rm]'), l = e.target.closest('.stoplist button');
      if (a) { var id = a.getAttribute('data-add'), i = day.indexOf(id); if (i > -1) day.splice(i, 1); else day.push(id); sync(); render(id); chart.sel = id; chart.drawPins(); }
      if (r) { day.splice(day.indexOf(r.getAttribute('data-rm')), 1); sync(); }
      if (l) { chart.select(l.getAttribute('data-stop')); }
    });
    sync(); chart.sel = ex.getAttribute('data-explore') || 'caves'; chart.drawPins(); render(chart.sel);
  }

  /* ---------- tour page: itinerary story, pace compare, route ---------- */
  var tp = $('[data-tourpage]');
  if (tp && A && Art) {
    var tour = A.byId(A.TOURS, tp.getAttribute('data-tourpage')), story = $('.story', tp), sum = $('.compare-sum', tp), IMG = window.AYP_IMG || {};
    var tchart = $('[data-tourmap]') ? new Chart($('[data-tourmap]'), { dimOthers: true }) : null;
    var VAR = JSON.parse(tp.getAttribute('data-variants') || '{}');
    var draw = function (pace) {
      var v = VAR[pace] || { ids: tour.stops }, ids = v.ids, hub = 'cablehotels', s = A.schedule(ids, { pace: pace, hub: hub, start: 9 * 60 }), P = A.PACES[pace], h = '';
      h += '<div class="leg drive"><span class="dot"></span><div class="when">' + A.fmtClock(s.start) + ' · example start</div><h3>Private pickup</h3><p>' + (v.pickup || 'Anthea collects you from your hotel, the cruise terminal or another agreed spot, with cold water and cool towels waiting.') + '</p></div>';
      s.rows.forEach(function (r, i) {
        var st = r.stop, im = IMG[st.img], note = (v.notes && v.notes[st.id]) || st.desc;
        if (i === 0 && tour.id === 'out-west') h += '<div class="leg drive"><span class="dot"></span><div class="when">About ' + r.drive + ' min</div><h3>The scenic West Bay Street drive</h3><p>' + (v.drive || 'West along the north shore with the sea on your right: past Cable Beach, Sandyport and the old coast road.') + '</p></div>';
        h += '<div class="leg"><span class="dot">' + (i + 1) + '</span><div class="when">' + A.fmtClock(r.arrive) + ' · about ' + r.dwell + ' min</div><h3>' + st.name + '</h3><p>' + note + '</p>' + (im ? '<figure class="leg-img"><img src="' + im.src + '" alt="' + (im.alt || st.name).replace(/"/g, '&quot;') + '" loading="lazy" width="' + im.w + '" height="' + im.h + '"></figure>' : '') + '<div class="meta"><span>' + st.kind + '</span><span>' + ['Scenic drive', 'Easy, level walking', 'Some steps or uneven ground', 'Trails and stairs'][Math.min(st.walk, pace === 'relaxed' ? Math.max(1, st.walk - 1) : st.walk)] + '</span><span>' + st.fee + '</span></div></div>';
      });
      h += '<div class="leg drive"><span class="dot"></span><div class="when">About ' + A.fmtClock(s.end) + '</div><h3>Return journey</h3><p>Back to your door, or to the ship with time to spare. Total time is about ' + A.fmtDur(s.total) + ' at this pace.</p></div>';
      story.innerHTML = '<svg class="car-v" viewBox="-12 -18 24 36" aria-hidden="true"><g transform="rotate(90)">' + Art.carDot() + '</g></svg>' + h;
      if (sum) sum.innerHTML = '<div><dt>Stops</dt><dd>' + ids.length + '</dd></div><div><dt>Time, door to door</dt><dd>About ' + A.fmtDur(s.total) + '</dd></div><div><dt>Walking</dt><dd>' + P.walkLabel.split(':')[0] + '</dd></div>';
      $$('.compare button', tp).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pace') === pace); });
      $$('[data-customize]').forEach(function (a) { a.href = 'plan-your-tour.html?tour=' + tour.id + '&pace=' + pace; });
      if (tchart) { tchart.set(ids, hub); tchart.fit(); }
      carMove();
    };
    var carMove = function () { var c = $('.car-v', story); if (!c) return; var r = story.getBoundingClientRect(), y = Math.max(0, Math.min(r.height - 30, window.innerHeight * 0.5 - r.top)); c.style.top = y + 'px'; };
    window.addEventListener('scroll', function () { requestAnimationFrame(carMove); }, { passive: true });
    $$('.compare button', tp).forEach(function (b) { b.addEventListener('click', function () { draw(b.getAttribute('data-pace')); }); });
    draw(tp.getAttribute('data-pace') || 'balanced');
  }

  /* ---------- gallery lightbox ---------- */
  var gal = $('.gal');
  if (gal) {
    var lb = document.createElement('div'); lb.className = 'lightbox'; lb.innerHTML = '<button class="x" aria-label="Close">×</button><div><img alt=""><p></p></div>'; document.body.appendChild(lb);
    gal.addEventListener('click', function (e) { var f = e.target.closest('figure'); if (!f) return; var im = $('img', f); $('img', lb).src = im.getAttribute('data-full') || im.src; $('img', lb).alt = im.alt; $('p', lb).textContent = ($('figcaption', f) || {}).textContent || ''; lb.classList.add('open'); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('.x')) lb.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('open'); });
  }

  /* ---------- contact form (demonstration only) ---------- */
  var cf = $('#contact-form');
  if (cf) cf.addEventListener('submit', function (e) {
    e.preventDefault(); var ok = true;
    $$('[required]', cf).forEach(function (i) { var bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)); var f = i.closest('.field'); f.classList.toggle('err', bad); var m = $('.msg', f); if (bad && !m) f.insertAdjacentHTML('beforeend', '<span class="msg">' + (i.type === 'email' ? 'Please enter a valid email address.' : 'Please fill this in.') + '</span>'); if (!bad && m) m.remove(); if (bad && ok) { ok = false; i.focus(); } });
    if (!ok) return;
    window.aypDialog('Thank you. This is a demonstration.', '<p>On the finished website this message would go straight to Anthea’s inbox, with a copy saved in her dashboard.</p><p class="small">Nothing was sent and nothing was stored.</p>'); cf.reset();
  });

  /* stamps appear as you explore */
  $$('.stamp').forEach(function (s, i) { s.classList.add('rv'); s.style.setProperty('--d', '.2s'); if ('IntersectionObserver' in window && !reduce) { var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { s.classList.add('in'); o.disconnect(); } }); }, { threshold: 0.4 }); o.observe(s); } else s.classList.add('in'); });
})();
