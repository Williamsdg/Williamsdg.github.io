/* Jinsei concept — public site behaviour. Needs data.js, photos.js, store.js (JZ), art.js (JZArt), views.js (JV).
   Every [data-region] is re-rendered from the store when Jinsei Management publishes or 86s something,
   and every minute in case the clock moved it on (happy hour starting, a sold-out dish coming back). */
(function () {
  'use strict';
  var JZ = window.JZ, JV = window.JV, A = window.JZArt;
  var doc = document, html = doc.documentElement, body = doc.body;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function on(el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt); }
  var SS = (function () { try { sessionStorage.setItem('jz-x', '1'); sessionStorage.removeItem('jz-x'); return sessionStorage; } catch (e) { var m = {}; return { getItem: function (k) { return m[k] || null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; } })();

  /* ================= live regions ================= */
  var AFTER = {};
  var lastRender = 0;
  function renderRegions(force) {
    var s = JZ.state();
    lastRender = Date.now();
    $$('[data-region]').forEach(function (el) {
      var name = el.getAttribute('data-region'), fn = JV.regions[name]; if (!fn) return;
      var h = fn(s, el.getAttribute('data-arg') || undefined), k = JV.hash(h);
      if (!force && k === el.getAttribute('data-h')) return;
      var keep = AFTER[name] && AFTER[name].keep ? AFTER[name].keep(el) : null;
      el.innerHTML = h; el.setAttribute('data-h', k);
      if (AFTER[name]) AFTER[name].run(el, keep);
    });
    syncLive(s);
    tick();
  }
  /* links, phone, handle and address that sit outside regions follow the dashboard too */
  function syncLive(s) {
    var r = s.restaurant, L = r.links, a = r.address, l1 = String(a.line1 || '');
    $$('[data-link]').forEach(function (el) {
      var k = el.getAttribute('data-link'), v = k === 'tel' ? 'tel:' + r.tel : L[k];
      if (v && el.getAttribute('href') !== v) el.setAttribute('href', v);
    });
    var T = { phone: r.phone, ighandle: L.instagramHandle, addr1: l1, street: l1.split(',')[0], suite: l1.split(',').slice(1).join(',').trim(), cityline: a.city + ', ' + a.state + ' ' + a.zip, area: a.area, city: a.city };
    $$('[data-r]').forEach(function (el) { var v = T[el.getAttribute('data-r')]; if (v != null && el.textContent !== v) el.textContent = v; });
    if (window.JZ_reserveLink) window.JZ_reserveLink();
  }
  function after(names, run, keep) { names.split(' ').forEach(function (n) { AFTER[n] = { run: run, keep: keep }; }); }

  /* countdowns: [data-count] = compact "1 hr 12 min left", [data-clock] = hr / min / sec digits */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var now = JZ.now().getTime(), stale = false;
    $$('[data-count]').forEach(function (el) {
      var ms = +el.getAttribute('data-count') - now;
      if (ms <= 0) { stale = true; return; }
      var t = JZ.span(ms) + (el.getAttribute('data-fmt') === 'left' ? ' left' : '');
      if (el.textContent !== t) el.textContent = t;
    });
    $$('[data-clock]').forEach(function (el) {
      var ms = +el.getAttribute('data-clock') - now;
      if (ms <= 0) { stale = true; return; }
      var p = JZ.clockParts(ms), b = el.querySelectorAll('b'), want = p.d ? [p.d, pad(p.h), pad(p.m), pad(p.s)] : [pad(p.h), pad(p.m), pad(p.s)];
      if (b.length !== want.length) { stale = true; return; }
      for (var i = 0; i < b.length; i++) if (b[i].textContent !== String(want[i])) b[i].textContent = want[i];
    });
    if (stale && Date.now() - lastRender > 1500) renderRegions();
  }
  setInterval(tick, 1000);
  setInterval(function () { renderRegions(); }, 30000);
  on(doc, 'visibilitychange', function () { if (!doc.hidden) renderRegions(); });

  JZ.on(function (what, remote) {
    if (what === 'table') { updateTable(); return; }
    if (what === 'draft' && !JZ.previewing) return;
    renderRegions();
    updateTable();
    previewRibbon();
    if (remote && (what === 'live' || what === 'draft')) toast(JZ.previewing ? 'Preview updated with the latest draft.' : 'Updated just now from Jinsei Management.');
  });

  /* ================= header, announcement, preview ribbon ================= */
  var hd = $('#hd'), ann = $('.ann'), pv = $('#pv'), hasHero = body.classList.contains('has-hero');
  function layout() {
    var pvH = pv && !pv.hidden ? pv.offsetHeight : 0;
    html.style.setProperty('--pv-h', pvH + 'px');
    html.style.setProperty('--ann-h', (ann && !ann.classList.contains('is-gone') ? ann.offsetHeight : 0) + pvH + 'px');
    if (hasHero && hd) {
      var annB = ann && !ann.classList.contains('is-gone') && ann.offsetHeight ? ann.getBoundingClientRect().bottom : 0;
      hd.style.setProperty('--hd-top', Math.max(pvH, annB) + 'px');
    }
    var sc = window.scrollY > 40;
    body.classList.toggle('is-scrolled', sc);
    if (hd) hd.classList.toggle('is-solid', sc || !hasHero);
    /* menu + drinks: anchor jumps land below the sticky bars */
    var bar = $('#mn-bar') || $('.dk-nav');
    html.style.scrollPaddingTop = ((hd ? hd.offsetHeight : 70) + pvH + (bar ? bar.offsetHeight : 0) + 16) + 'px';
  }
  var ticking = false;
  on(window, 'scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; layout(); scrollFx(); }); } }, { passive: true });
  on(window, 'resize', function () { layout(); scrollFx(); });

  function annKey() { return ann ? 'jz.ann.' + ann.getAttribute('data-h') : ''; }
  function annState() { if (!ann) return; ann.classList.toggle('is-gone', !ann.innerHTML.trim() || SS.getItem(annKey()) === '1'); layout(); }
  var annI = 0, annTimer = null;
  function annShow(i) {
    var items = ann ? $$('.ann-i', ann) : []; if (!items.length) return;
    annI = (i + items.length) % items.length;
    items.forEach(function (p, k) { p.hidden = k !== annI; });
    var m = $('.ann-more', ann);
    if (m) { $('span', m).textContent = (annI + 1) + ' of ' + items.length; m.setAttribute('aria-label', 'Show the next announcement, ' + (annI + 1) + ' of ' + items.length); }
  }
  function annCycle() {
    clearInterval(annTimer); annTimer = null; annShow(0);
    if (!ann || RM.matches || $$('.ann-i', ann).length < 2) return;
    annTimer = setInterval(function () { if (doc.hidden || ann.matches(':hover') || ann.contains(doc.activeElement)) return; annShow(annI + 1); }, 7000);
  }
  after('announce', function () { annState(); annCycle(); });
  if (ann) annCycle();
  on(doc, 'click', function (e) {
    if (e.target.closest('.ann-x')) { SS.setItem(annKey(), '1'); annState(); }
    else if (e.target.closest('.ann-more')) annShow(annI + 1);
  });

  function previewRibbon() {
    if (!pv) return;
    if (!JZ.previewing) { pv.hidden = true; body.classList.remove('has-pv'); layout(); return; }
    var n = JZ.diff().length;
    var here = location.pathname.split('/').pop() || 'index.html';
    pv.innerHTML = '<div class="pv-in"><p>Preview: ' + (n ? 'you’re seeing ' + n + ' unpublished change' + (n > 1 ? 's' : '') + ' from Jinsei Management. Guests don’t see them yet.' : 'no unpublished changes. This is what guests see.') + '</p><a href="admin.html">Back to Jinsei Management</a><a href="' + here + '?preview=0">Exit preview</a></div>';
    pv.hidden = false; body.classList.add('has-pv'); layout();
  }

  /* ================= full-screen navigation ================= */
  var mnav = $('#mnav'), burger = $('.hd-burger'), lastFocus = null;
  function trap(e, box) {
    if (e.key !== 'Tab') return;
    var f = $$('a[href], button:not([disabled]), input, select, [tabindex="0"]', box).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
  function navOpen(open) {
    if (!mnav) return;
    mnav.classList.toggle('is-open', open); body.classList.toggle('lock', open);
    if (burger) burger.setAttribute('aria-expanded', String(open));
    if (open) { lastFocus = doc.activeElement; setTimeout(function () { var c = $('.mnav-x', mnav); if (c) c.focus(); }, 30); }
    else if (lastFocus) lastFocus.focus();
  }
  on(burger, 'click', function () { navOpen(true); });
  on($('.mnav-x'), 'click', function () { navOpen(false); });
  on(mnav, 'keydown', function (e) { if (e.key === 'Escape') navOpen(false); trap(e, mnav); });
  on(mnav, 'click', function (e) { var a = e.target.closest('a[href]'); if (a && a.getAttribute('href').charAt(0) !== '#') body.classList.remove('lock'); });

  /* ================= toast ================= */
  var toastEl = $('#toast'), toastT;
  function toast(msg, action) {
    if (!toastEl) return;
    toastEl.innerHTML = '<span>' + JZ.esc(msg) + '</span>' + (action ? '<button type="button">' + JZ.esc(action.label) + '</button>' : '');
    if (action) on($('button', toastEl), 'click', action.fn);
    toastEl.classList.add('is-on'); clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3600);
  }

  /* ================= hero: photo sequence + entrance ================= */
  var hero = $('#hero');
  var heroIdx = 0, heroT = null, heroPaused = false, DUR = 7000;
  function heroSlides() { return $$('.hs', hero); }
  function heroGo(i, user) {
    var sl = heroSlides(); if (!sl.length) return;
    heroIdx = (i + sl.length) % sl.length;
    sl.forEach(function (el, j) { el.classList.toggle('is-on', j === heroIdx); });
    $$('.hx li', hero).forEach(function (li, j) {
      li.classList.remove('is-on'); if (j === heroIdx) { void li.offsetWidth; li.classList.add('is-on'); }
    });
    var data = (JZ.state().content.hero.slides || [])[heroIdx], cap = $('.hx-cap', hero);
    if (cap && data) { var p = JZ.photo(data.photo); cap.innerHTML = JZ.esc(data.caption) + (p && p.kind === 'stock' ? '<span class="cr">Stand-in photo</span>' : ''); }
    heroSchedule();
    if (user) heroPause(true);
  }
  function heroSchedule() { clearTimeout(heroT); if (!heroPaused && !RM.matches && !doc.hidden) heroT = setTimeout(function () { heroGo(heroIdx + 1); }, DUR); }
  function heroPause(p) {
    heroPaused = p; hero.classList.toggle('is-paused', p);
    var b = $('.hx-pause', hero);
    if (b) { b.setAttribute('aria-pressed', String(p)); b.setAttribute('aria-label', p ? 'Play the slideshow' : 'Pause the slideshow'); b.innerHTML = p ? '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 2l9 5-9 5z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 2h2.4v10H3zM8.6 2H11v10H8.6z" fill="currentColor"/></svg>'; }
    heroSchedule();
  }
  if (hero) {
    hero.style.setProperty('--hx-dur', DUR + 'ms');
    if (RM.matches) heroPause(true);
    on(hero, 'click', function (e) {
      var b = e.target.closest('[data-go]'); if (b) heroGo(+b.getAttribute('data-go'), true);
      if (e.target.closest('.hx-pause')) heroPause(!heroPaused);
    });
    on(doc, 'visibilitychange', heroSchedule);
    after('heroSlides heroIndex', function () { heroGo(heroIdx >= heroSlides().length ? 0 : heroIdx); });
    var enter = function () { hero.classList.add('is-in'); };
    if (doc.fonts && doc.fonts.ready) { doc.fonts.ready.then(enter); setTimeout(enter, 900); } else enter();
    heroSchedule();
  }

  /* ================= scroll-linked pieces (ink reveal, return years) ================= */
  var ink = $('#ink'), inkPaths = ink ? $$('.bp', ink) : [], inkFull = ink ? $('.ink-full', ink) : null;
  function scrollFx() {
    if (ink) {
      var r = ink.getBoundingClientRect(), vh = window.innerHeight, total = r.height - vh;
      var p = RM.matches ? 1 : Math.min(1, Math.max(0, (vh * 0.5 - r.top) / (vh * 0.5 + total * 0.85)));
      inkPaths.forEach(function (pa, i) { var q = Math.min(1, Math.max(0, (p - i * 0.16) / 0.5)); pa.style.strokeDashoffset = String(1 - q); });
      if (inkFull) inkFull.setAttribute('opacity', String(Math.max(0, Math.min(1, (p - 0.8) / 0.18))));
      ink.classList.toggle('is-done', p > 0.88);
    }
  }
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { (e.target.closest('.ret') || e.target).classList.add('is-seen'); seen.unobserve(e.target); } }); }, { threshold: 0.6 });
    $$('.ret-years').forEach(function (el) { seen.observe(el); });
  } else $$('.ret').forEach(function (el) { el.classList.add('is-seen'); });

  /* ================= signature dishes ================= */
  var track = $('.sig-track'), prog = $('.sig-prog i');
  function sigUpdate() {
    if (!track) return;
    var max = track.scrollWidth - track.clientWidth;
    if (prog) { prog.style.width = Math.min(100, track.clientWidth / track.scrollWidth * 100) + '%'; prog.style.transform = 'translateX(' + (track.scrollLeft / track.clientWidth * 100) + '%)'; }
    var pb = $('[data-sig="prev"]'), nb = $('[data-sig="next"]');
    if (pb) pb.disabled = track.scrollLeft <= 4; if (nb) nb.disabled = track.scrollLeft >= max - 4;
  }
  function sigStep(dir) {
    var card = $('.sig-card', track); if (!card) return;
    var gap = parseFloat(getComputedStyle(track).columnGap) || 20;
    track.scrollBy({ left: dir * (card.offsetWidth + gap) * (window.innerWidth > 900 ? 2 : 1), behavior: RM.matches ? 'auto' : 'smooth' });
  }
  if (track) {
    on(track, 'scroll', function () { requestAnimationFrame(sigUpdate); }, { passive: true });
    on(window, 'resize', sigUpdate); sigUpdate();
    on(doc, 'click', function (e) { var b = e.target.closest('[data-sig]'); if (b) sigStep(b.getAttribute('data-sig') === 'next' ? 1 : -1); });
    on(track, 'keydown', function (e) { if (e.target !== track) return; if (e.key === 'ArrowRight') { e.preventDefault(); sigStep(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); sigStep(-1); } });
    after('signature', sigUpdate);
  }

  /* ================= dish dialog ================= */
  var dish = $('#dish'), dishBody = $('#dish-body'), dishFrom = null;
  function openDish(id) {
    var s = JZ.state(), it = JZ.findItem(s, id); if (!it || !dish) return;
    dishBody.innerHTML = JV.dishDetail(s, it);
    dishFrom = doc.activeElement;
    if (dish.showModal) dish.showModal(); else dish.setAttribute('open', '');
    body.classList.add('lock');
  }
  on(dish, 'close', function () { body.classList.remove('lock'); if (dishFrom) dishFrom.focus(); });
  on(doc, 'click', function (e) {
    var hit = e.target.closest('.sig-hit'); if (hit) { openDish(hit.closest('[data-id]').getAttribute('data-id')); return; }
    var d = e.target.closest('dialog');
    if (e.target.closest('[data-close]') && d) { d.close(); return; }
    if (e.target.tagName === 'DIALOG') e.target.close(); /* backdrop */
  });

  /* ================= My Table ================= */
  var mt = $('#mt'), mtFrom = null;
  function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0); }
  function updateTable() {
    var n = JZ.table.count();
    $$('[data-mt-count]').forEach(function (b) { b.textContent = n; b.hidden = !n; });
    $$('.hd-table').forEach(function (b) { b.hidden = !n; });
    $$('.mi-add').forEach(function (b) { var id = b.getAttribute('data-add'); b.classList.toggle('is-added', JZ.table.has(id)); });
    if (!mt) return;
    var s = JZ.state(), lines = JZ.table.lines(s), list = $('#mt-list'), foot = $('#mt-foot'), L = s.restaurant.links;
    if (!lines.length) {
      list.innerHTML = '<div class="mt-empty"><p>Nothing saved yet.</p><p>Tap <b>+</b> next to any dish on the menu to keep it here while you decide.</p><p style="margin-top:18px"><a class="btn btn-line" href="menu.html">Open the menu</a></p></div>';
      foot.innerHTML = ''; foot.hidden = true; return;
    }
    var sum = 0, out = 0;
    list.innerHTML = lines.map(function (l) {
      if (l.status !== 'soldout') sum += l.total; else out++;
      var opt = l.opt ? '<span>' + (l.opt === 'sashimi' ? 'Sashimi' : 'Nigiri') + '</span>' : '';
      return '<div class="mt-row" data-id="' + l.id + '" data-opt="' + (l.opt || '') + '"><h3>' + JZ.esc(l.item.name) + opt + '</h3><p class="mt-p">' + money(l.total) + '</p>' +
        '<div class="mt-qty"><button type="button" data-q="-1" aria-label="One fewer ' + JZ.esc(l.item.name) + '">−</button><output aria-label="Quantity">' + l.qty + '</output><button type="button" data-q="1" aria-label="One more ' + JZ.esc(l.item.name) + '">+</button></div>' +
        '<button class="mt-rm" type="button" data-rm>Remove</button>' + (l.status === 'soldout' ? '<p class="mt-out">Sold out tonight, not counted below</p>' : '') + '</div>';
    }).join('');
    foot.hidden = false;
    foot.innerHTML = '<p class="mt-sum"><span>Estimated subtotal</span>' + money(sum) + '</p>' +
      '<p class="mt-note">Menu prices before tax and gratuity' + (out ? ', leaving out sold-out dishes' : '') + '. Happy hour prices aren’t applied. Nothing here is sent to Jinsei.</p>' +
      '<div class="btns"><a class="btn btn-red" href="reservations.html">Reserve a Table</a><a class="btn btn-line" href="' + JZ.esc(L.order) + '" target="_blank" rel="noopener">Order Online</a></div>' +
      '<button class="mt-clear" type="button" data-mt-clear>Clear the list</button>';
  }
  function mtOpen(open) {
    if (!mt) return;
    mt.classList.toggle('is-open', open); mt.setAttribute('aria-hidden', String(!open)); body.classList.toggle('lock', open);
    if (open) { mtFrom = doc.activeElement; updateTable(); setTimeout(function () { $('.mt-x', mt).focus(); }, 40); }
    else if (mtFrom) mtFrom.focus();
  }
  on(mt, 'keydown', function (e) { if (e.key === 'Escape') mtOpen(false); trap(e, $('.mt-panel', mt)); });
  on(doc, 'click', function (e) {
    var t = e.target;
    if (t.closest('[data-mt-open]')) { if (dish && dish.open) dish.close(); mtOpen(true); return; }
    if (t.closest('[data-mt-close]')) { mtOpen(false); return; }
    if (t.closest('[data-mt-clear]')) { JZ.table.clear(); toast('Cleared My Table.'); return; }
    var add = t.closest('[data-add]');
    if (add) {
      var id = add.getAttribute('data-add'), opt = add.getAttribute('data-opt') || '', it = JZ.findItem(JZ.state(), id);
      JZ.table.add(id, opt);
      toast('Saved ' + (it ? it.name : 'dish') + (opt ? ' ' + opt : '') + ' to My Table.', { label: 'View', fn: function () { if (dish && dish.open) dish.close(); mtOpen(true); } });
      return;
    }
    var row = t.closest('.mt-row');
    if (row) {
      var rid = row.getAttribute('data-id'), ropt = row.getAttribute('data-opt');
      var q = t.closest('[data-q]');
      if (q) { var cur = JZ.table.get().filter(function (x) { return x.id === rid && (x.opt || '') === ropt; })[0]; if (cur) { var nq = cur.qty + (+q.getAttribute('data-q')); if (nq < 1) JZ.table.remove(rid, ropt); else JZ.table.qty(rid, ropt, nq); } }
      if (t.closest('[data-rm]')) JZ.table.remove(rid, ropt);
    }
  });

  /* ================= the menu ================= */
  var spyLinks = $$('.mn-cats a, .dk-nav a');
  var menuEl = $('#menu'), F = { v: false, gf: false, feat: false, hh: false, q: '' };
  function applyFilters() {
    if (!menuEl) return;
    var words = F.q.toLowerCase().split(/\s+/).filter(Boolean), shown = 0, all = 0;
    $$('.mi', menuEl).forEach(function (el) {
      all++;
      var fl = ' ' + el.getAttribute('data-flags') + ' ', name = el.getAttribute('data-name');
      var ok = (!F.v || fl.indexOf(' v ') >= 0) && (!F.gf || fl.indexOf(' gf ') >= 0) && (!F.feat || fl.indexOf(' feat ') >= 0) && (!F.hh || fl.indexOf(' hh ') >= 0) &&
        words.every(function (w) { return name.indexOf(w) >= 0; });
      if (ok) { el.removeAttribute('data-hide'); shown++; } else el.setAttribute('data-hide', '');
    });
    $$('.mc', menuEl).forEach(function (sec) { if ($$('.mi:not([data-hide])', sec).length) sec.removeAttribute('data-empty'); else sec.setAttribute('data-empty', ''); });
    var active = F.v || F.gf || F.feat || F.hh || words.length;
    var c = $('#mn-count'); if (c) c.textContent = active ? shown + ' of ' + all + ' dishes' : all + ' dishes';
    var none = $('#mn-none'); if (none) none.hidden = !!shown;
    $$('.mn-cats a').forEach(function (a) { var sec = $('#' + a.getAttribute('data-cat')); a.hidden = !!(sec && sec.hasAttribute('data-empty')); });
    spy();
  }
  if (menuEl) {
    var qIn = $('#mn-q'), qT;
    on(qIn, 'input', function () { clearTimeout(qT); qT = setTimeout(function () { F.q = qIn.value.trim(); applyFilters(); }, 120); });
    on(doc, 'click', function (e) {
      var f = e.target.closest('[data-f]');
      if (f) { var k = f.getAttribute('data-f'); F[k] = !F[k]; f.setAttribute('aria-pressed', String(F[k])); applyFilters(); }
      if (e.target.closest('[data-clear-filters]')) { F = { v: false, gf: false, feat: false, hh: false, q: '' }; if (qIn) qIn.value = ''; $$('[data-f]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); applyFilters(); }
      if (e.target.closest('[data-print]')) window.print();
    });
    after('menu', function () { applyFilters(); updateTable(); });
    applyFilters();
  }
  /* dish details open in place (menu) */
  on(doc, 'click', function (e) {
    var b = e.target.closest('.mi-open'); if (!b) return;
    var more = $('#' + b.getAttribute('aria-controls')); if (!more) return;
    var open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); more.hidden = !open;
  });
  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    var el = doc.getElementById(id); if (!el) return;
    if (el.classList.contains('mi')) {
      var b = $('.mi-open', el); if (b && b.getAttribute('aria-expanded') !== 'true') b.click();
      el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash');
      setTimeout(function () { el.scrollIntoView({ block: 'center', behavior: RM.matches ? 'auto' : 'smooth' }); }, 60);
    }
  }
  on(window, 'hashchange', openFromHash);

  /* scrollspy for the menu and drinks bars */
  function spy() {
    if (!spyLinks.length) return;
    var line = (parseFloat(html.style.scrollPaddingTop) || 140) + 120, act = null;
    spyLinks.forEach(function (a) { var sec = doc.getElementById(a.getAttribute('data-cat')); if (sec && !sec.hasAttribute('data-empty') && sec.getBoundingClientRect().top <= line) act = a; });
    if (!act) act = spyLinks.filter(function (a) { return !a.hidden; })[0];
    spyLinks.forEach(function (a) { var on2 = a === act; a.classList.toggle('is-on', on2); if (on2) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (act) { var box = act.parentElement.closest('.mn-cats, ul'); if (box && box.scrollWidth > box.clientWidth) { var l = act.offsetLeft - box.clientWidth / 2 + act.offsetWidth / 2; if (Math.abs(box.scrollLeft - l) > 30) box.scrollTo({ left: l, behavior: 'auto' }); } }
  }
  if (spyLinks.length) on(window, 'scroll', function () { requestAnimationFrame(spy); }, { passive: true });

  /* ================= cocktail explorer ================= */
  function cxSelect(box, btn, focus) {
    if (!btn) return;
    $$('.cx-n', box).forEach(function (b) { var me = b === btn; b.classList.toggle('is-on', me); b.setAttribute('aria-selected', String(me)); b.tabIndex = me ? 0 : -1; });
    $$('.cx-pane', box).forEach(function (p) { var me = p.id === btn.getAttribute('aria-controls'); p.hidden = !me; p.classList.toggle('is-on', me); });
    if (focus) btn.focus();
  }
  on(doc, 'click', function (e) { var b = e.target.closest('.cx-n'); if (b) cxSelect(b.closest('.cx'), b); });
  on(doc, 'keydown', function (e) {
    var b = e.target.closest && e.target.closest('.cx-n'); if (!b) return;
    var all = $$('.cx-n', b.closest('.cx')), i = all.indexOf(b), n = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = all[(i + 1) % all.length];
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = all[(i - 1 + all.length) % all.length];
    if (e.key === 'Home') n = all[0]; if (e.key === 'End') n = all[all.length - 1];
    if (n) { e.preventDefault(); cxSelect(b.closest('.cx'), n, true); }
  });
  after('cocktails cocktailsAll', function (el, keep) { if (keep) cxSelect(el, $('[aria-controls="' + keep + '"]', el)); }, function (el) { var on1 = $('.cx-n.is-on', el); return on1 ? on1.getAttribute('aria-controls') : null; });

  /* ================= hand roll scroll sequence ================= */
  $$('.hrb-grid').forEach(function (grid) {
    var stage = $('.hrb-stage', grid), lab = $('[data-lab]', grid), steps = $$('.hrb-step', grid);
    function set(n) {
      stage.setAttribute('data-step', n);
      steps.forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-step') === String(n)); });
      var h = steps[n - 1] && $('h3', steps[n - 1]); if (lab && h) lab.textContent = h.firstChild.textContent;
    }
    if (!('IntersectionObserver' in window) || RM.matches) { set(4); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) set(+e.target.getAttribute('data-step')); }); }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
  });

  /* ================= bluefin diagram ================= */
  var tunaSvg = $('.tuna-art .tuna');
  function setCut(k) {
    if (!tunaSvg) return;
    $$('.cut', tunaSvg).forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-cut') === k); });
    $$('.lbl', tunaSvg).forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-cut') === k); });
    $$('[data-cut].chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cut') === k)); });
    var panel = $('[data-region="cut"]');
    if (panel && panel.getAttribute('data-arg') !== k) { panel.setAttribute('data-arg', k); panel.setAttribute('data-h', ''); renderRegions(); }
  }
  if (tunaSvg) {
    $$('.cut', tunaSvg).forEach(function (p) {
      var k = p.getAttribute('data-cut'), c = JV.CUTS[k];
      p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', c.name + ': ' + c.line);
      on(p, 'mouseenter', function () { setCut(k); });
      on(p, 'focus', function () { setCut(k); });
      on(p, 'click', function () { setCut(k); });
      on(p, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCut(k); } });
    });
    on(doc, 'click', function (e) { var b = e.target.closest('.chip[data-cut]'); if (b) setCut(b.getAttribute('data-cut')); });
    setCut('akami');
  }

  /* ================= lightbox ================= */
  var lb = $('#lb'), lbItems = [], lbI = 0, lbFrom = null;
  function bigSrc(im) {
    var ss = im.getAttribute('srcset'); if (!ss) return im.currentSrc || im.src;
    var c = ss.split(',').map(function (x) { var p = x.trim().split(/\s+/); return { u: p[0], w: parseInt(p[1], 10) || 0 }; }).sort(function (a, b) { return a.w - b.w; });
    var want = Math.min(2400, window.innerWidth * (window.devicePixelRatio || 1)), pick = c[c.length - 1];
    for (var i = 0; i < c.length; i++) if (c[i].w >= want) { pick = c[i]; break; }
    return pick.u;
  }
  function lbShow(i) {
    lbI = (i + lbItems.length) % lbItems.length;
    var btn = lbItems[lbI], im = $('img', btn), fig = btn.closest('figure'), cap = fig ? $('figcaption', fig) : null;
    var big = $('#lb-img');
    big.src = bigSrc(im); big.alt = im.alt;
    var capEl = $('#lb-cap'), cr = cap ? $('.cr', cap) : null;
    capEl.textContent = cap ? (cap.firstChild && cap.firstChild.nodeType === 3 ? cap.firstChild.textContent.trim() : cap.textContent) : im.alt;
    if (cr) { var c = doc.createElement('span'); c.className = 'lb-cr'; c.textContent = cr.textContent; capEl.appendChild(c); }
    $('#lb-ct').textContent = (lbI + 1) + ' / ' + lbItems.length;
  }
  on(doc, 'click', function (e) {
    var b = e.target.closest('[data-lb]');
    if (b && lb) {
      var g = b.closest('[data-lb-group]') || doc;
      lbItems = $$('[data-lb]', g).filter(function (x) { return x.offsetParent !== null; });
      lbFrom = b; lbShow(lbItems.indexOf(b));
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
      body.classList.add('lock'); return;
    }
    if (e.target.closest('[data-lb-prev]')) lbShow(lbI - 1);
    if (e.target.closest('[data-lb-next]')) lbShow(lbI + 1);
  });
  on(lb, 'keydown', function (e) { if (e.key === 'ArrowLeft') lbShow(lbI - 1); if (e.key === 'ArrowRight') lbShow(lbI + 1); });
  on(lb, 'close', function () { body.classList.remove('lock'); if (lbFrom) lbFrom.focus(); });
  var tx = null;
  on(lb, 'touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  on(lb, 'touchend', function (e) { if (tx == null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 44) lbShow(lbI + (dx < 0 ? 1 : -1)); tx = null; });

  /* gallery filter */
  var ggSel = 'All';
  function ggApply() { $$('.gg').forEach(function (f) { f.hidden = ggSel !== 'All' && f.getAttribute('data-group') !== ggSel; }); }
  on(doc, 'click', function (e) { var b = e.target.closest('[data-gg]'); if (!b) return; ggSel = b.getAttribute('data-gg'); $$('[data-gg]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); ggApply(); });
  after('gallery', ggApply);

  /* ================= reservations hand-off ================= */
  var rs = $('#rs');
  if (rs) {
    var dIn = $('#rs-date'), sIn = $('#rs-size'), tIn = $('#rs-time'), go = $('#rs-go'), msg = $('#rs-msg');
    var fillTimes = function () {
      var s = JZ.state(), ymd = dIn.value, info = ymd ? JZ.dayInfo(s, ymd) : null, keep = tIn.value || '19:00';
      tIn.innerHTML = ''; msg.textContent = ''; msg.className = 'rs-msg';
      if (!info) return;
      if (info.closed) { msg.textContent = 'Jinsei is closed on ' + JZ.dLong(ymd) + (info.note ? ' (' + info.note + ')' : '') + '. Choose another date.'; msg.classList.add('is-warn'); return; }
      var now = JZ.now(), opts = [];
      for (var m = info.openM; m <= info.closeM - 30; m += 15) {
        var hm = JZ.hmOf(m);
        if (JZ.chiDate(ymd, hm) < new Date(now.getTime() + 15 * 60000)) continue;
        opts.push(hm);
      }
      if (!opts.length) { msg.textContent = 'Tonight’s times have passed. Choose another date.'; msg.classList.add('is-warn'); return; }
      tIn.innerHTML = opts.map(function (hm) { return '<option value="' + hm + '">' + JZ.t12(hm) + '</option>'; }).join('');
      tIn.value = opts.indexOf(keep) >= 0 ? keep : opts[Math.min(opts.length - 1, Math.max(0, opts.indexOf('19:00')))] || opts[0];
      if (info.exception && info.note) { msg.textContent = JZ.dLong(ymd) + ': ' + info.note + ', open ' + JZ.range(info.open, info.close) + '.'; }
    };
    var link = function () {
      var ok = !!tIn.value;
      if (ok) {
        var base = JZ.state().restaurant.links.reserve;
        var u = base + (base.indexOf('?') < 0 ? '?' : '&') + 'dateTime=' + encodeURIComponent(dIn.value + 'T' + tIn.value) + '&partySize=' + sIn.value;
        go.href = u; go.removeAttribute('aria-disabled');
      } else { go.setAttribute('aria-disabled', 'true'); }
      if (+sIn.value >= 6 && !msg.classList.contains('is-warn')) msg.textContent = JZ.state().restaurant.policies.gratuity;
    };
    var today = JZ.chi(JZ.now()).ymd; dIn.min = today; if (!dIn.value || dIn.value < today) dIn.value = today;
    on(dIn, 'change', function () { fillTimes(); link(); });
    on(sIn, 'change', function () { if (!msg.classList.contains('is-warn')) msg.textContent = ''; link(); });
    on(tIn, 'change', link);
    on(go, 'click', function (e) { if (go.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
    on(rs, 'submit', function (e) { e.preventDefault(); if (go.getAttribute('aria-disabled') !== 'true') go.click(); });
    fillTimes(); link(); window.JZ_reserveLink = link;
  }

  /* ================= demo clock note ================= */
  var dc = $('[data-demo-clock]');
  if (dc && JZ.clockPinned()) {
    var c = JZ.chi(JZ.now());
    dc.hidden = false; dc.textContent = 'Demo clock set to ' + JZ.dLong(c.ymd) + ', ' + JZ.t12(c.hm) + ' in Birmingham (add ?now=real to the address to reset).';
  }

  /* ================= start ================= */
  previewRibbon();
  renderRegions();
  annState();
  updateTable();
  layout(); scrollFx();
  if (location.hash) setTimeout(openFromHash, 200);
})();
