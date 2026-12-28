/* Patio 44 concept: public site behaviour. Everything visible is drawn by views.js; this file wires it up
   and redraws the regions whenever the store changes (dashboard publish, location switch, the clock). */
(function () {
  'use strict';
  var P = window.P44, V = window.P44_V, PH = window.P44_PHOTOS, SEED = P.SEED;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = document.body.getAttribute('data-page') || '';
  var cache = {};

  /* ?loc=gulfport on any link (QR table cards use it) sets the visitor's restaurant */
  var qs = new URLSearchParams(location.search);
  if (qs.get('loc') && SEED.locations[qs.get('loc')] && P.loc() !== qs.get('loc')) P.setLoc(qs.get('loc'));

  function ctxFor(args) { return { loc: (args && args.loc) || P.loc(), t: P.ct() }; }
  function toast(msg) { var t = $('[data-toast]'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 3200); }

  /* ---------- draw ---------- */
  function render(first) {
    var S = P.state();
    $$('[data-region]').forEach(function (el, i) {
      var name = el.getAttribute('data-region'), fn = V[name]; if (!fn) return;
      var args = null; try { args = JSON.parse(el.getAttribute('data-args') || 'null'); } catch (e) {}
      var key = name + '#' + i, html = fn(S, ctxFor(args), args);
      if (first) {
        /* the page arrived pre-rendered from the seed with no location and no clock: only touch what differs */
        var neutral = fn(SEED, { loc: (args && args.loc) || null, t: null }, args);
        cache[key] = neutral;
      }
      if (cache[key] === html) return;
      cache[key] = html; el.innerHTML = html; after(el, name);
    });
    sync();
  }
  function after(el, name) {
    $$('.rvdraw,.sec-head,.ph-copy', el).forEach(function (n) { n.classList.add('in'); });
    if (name === 'hero') hero();
    if (name === 'menuApp') menuRestore();
    if (name === 'planner') planner();
    if (name === 'galleryPage') galleryFilter(galleryTag);
    dates(el); prefill();
  }
  /* things that change without a redraw: open/closed chips, chosen restaurant, today's hours */
  function sync() {
    var S = P.state(), t = P.ct(), loc = P.loc();
    $$('[data-status]').forEach(function (el) {
      var L = S.locations[el.getAttribute('data-status')]; if (!L) return;
      var st = P.status(L, t);
      el.className = el.className.replace(/\s?is-(open|closed|soon)/g, '') + (st.open ? ' is-open' : (st.soon ? ' is-soon' : ' is-closed'));
      var b = $('b', el); if (b && b.textContent !== st.label) b.textContent = st.label;
    });
    $$('[data-todayhours]').forEach(function (el) { var L = S.locations[el.getAttribute('data-todayhours')], st = P.status(L, t); el.textContent = st.detail || ''; });
    $$('[data-todayline]').forEach(function (el) { var L = S.locations[el.getAttribute('data-todayline')], st = P.status(L, t); el.textContent = P.DAYS[t.dow] + ': ' + (st.today ? P.clock(st.today.open) + ' to ' + P.clock(st.today.close) : (st.emergency ? 'closed today' : 'closed')); });
    $$('[data-locname]').forEach(function (el) { el.textContent = loc ? S.locations[loc].name : 'Choose location'; });
    $$('[data-setloc]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-setloc') || '') === (loc || '') && (!!loc || b.textContent.trim() === 'All'))); });
    $$('[data-loccard]').forEach(function (c) { c.classList.toggle('mine', c.getAttribute('data-loccard') === loc); });
    var tel = $('[data-drawer-tel]');
    if (tel) tel.innerHTML = SEED.order.map(function (id) { var L = S.locations[id]; return '<a href="' + V._.tel(L.phone) + '" data-track="call" data-loc="' + id + '">' + L.name + ' ' + L.phone + '</a>'; }).join(' &nbsp; ');
    /* forms follow the chosen restaurant until the visitor picks one in the form itself */
    if (loc) $$('[data-resform] select[name=loc], form[data-form] select[name=loc], [data-planner] select[name=loc]').forEach(function (s) { var f = s.form; if (f && !f.hasAttribute('data-touched') && (s.value !== loc) && (f.hasAttribute('data-resform') || f.hasAttribute('data-planner') || !s.value)) { s.value = loc; if (f.hasAttribute('data-planner')) planner(); } });
    var pb = $('[data-previewbar]'); if (pb) pb.hidden = !P.previewing();
  }

  /* ---------- small behaviours ---------- */
  function dates(root) {
    var t = P.ct();
    $$('input[type=date]', root || document).forEach(function (i) { i.min = t.iso; if (!i.value && i.closest('[data-resform]')) i.value = t.iso; });
  }
  function header() {
    var hd = $('[data-hd]'); if (!hd) return;
    var on = function () { hd.classList.toggle('solid', window.scrollY > 40); };
    on(); window.addEventListener('scroll', on, { passive: true });
  }
  function openDialog(id, opener) {
    var d = document.getElementById(id); if (!d || d.open) return d;
    d.showModal(); d._opener = opener || document.activeElement;
    $$('[data-open="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    return d;
  }
  function closeDialog(d) { if (d && d.open) d.close(); }
  $$('dialog').forEach(function (d) {
    d.addEventListener('close', function () {
      $$('[data-open="' + d.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      if (d.id === 'dish') { var u = new URL(location.href); if (u.searchParams.has('dish')) { u.searchParams.delete('dish'); history.replaceState(history.state, '', u); } }
      if (d._opener && d._opener.focus && document.contains(d._opener)) d._opener.focus();
    });
    d.addEventListener('click', function (e) { if (e.target === d) closeDialog(d); });
  });

  /* hero: a slow crossfade the visitor can pause; no autoplay when motion is reduced */
  var heroTimer = null, heroPaused = reduce;
  function hero() {
    var h = $('.hero'); if (!h) return;
    var slides = $$('.hero-slide', h), dots = $$('[data-hero-go]', h), tog = $('[data-hero-toggle]', h), i = 0;
    clearInterval(heroTimer);
    function show(n) { i = (n + slides.length) % slides.length; slides.forEach(function (s, k) { s.classList.toggle('on', k === i); }); dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); }
    function play() { clearInterval(heroTimer); if (heroPaused || slides.length < 2) return; heroTimer = setInterval(function () { if (!document.hidden) show(i + 1); }, 6800); }
    function label() { if (!tog) return; tog.setAttribute('aria-pressed', String(heroPaused)); tog.setAttribute('aria-label', heroPaused ? 'Play the photo slideshow' : 'Pause the photo slideshow'); h.classList.toggle('run', !heroPaused); }
    hero.show = function (n) { show(n); play(); };
    hero.toggle = function () { heroPaused = !heroPaused; label(); play(); };
    label(); play();
  }
  function reveal() {
    var els = $$('.rvdraw,.sec-head,.ph-copy');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (n) { n.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (n) { io.observe(n); });
  }

  /* ---------- acting on "your" restaurant ---------- */
  function reserveOpen(loc, opener) {
    var d = openDialog('reserve', opener); if (!d) return;
    var sel = $('select[name=loc]', d); if (sel && (loc || P.loc())) sel.value = loc || P.loc();
    dates(d);
  }
  function goExternal(url, kind, loc) { P.track(kind, '', loc); window.open(url, '_blank', 'noopener'); }
  function reserveSubmit(form) {
    var S = P.state(), f = new FormData(form), L = S.locations[f.get('loc')], note = $('.res-note', form), t = P.ct();
    var date = f.get('date'), time = f.get('time'), party = +f.get('party');
    function say(msg, bad) { note.textContent = msg; note.classList.toggle('err', !!bad); }
    if (!L) return say('Choose a restaurant first.', true);
    if (!date) return say('Choose a date first.', true);
    if (date < t.iso) return say('That date has passed. Choose today or later.', true);
    if (party >= 13) return say('For 13 or more, call Patio 44 ' + L.name + ' at ' + L.phone + ' or send a private dining inquiry.', true);
    if (L.closure && L.closure.on && date === t.iso) return say('Patio 44 ' + L.name + ' is closed today. ' + (L.closure.note || ''), true);
    var h = P.hoursOn(L, date);
    if (h.closed) return say('Patio 44 ' + L.name + ' is closed on ' + P.niceDate(date) + '.', true);
    if (P.mins(time) < P.mins(h.open) || P.mins(time) > P.mins(h.close) - 30) return say('Patio 44 ' + L.name + ' is open ' + P.clock(h.open) + ' to ' + P.clock(h.close) + ' on ' + P.niceDate(date) + '. Choose a time inside those hours.', true);
    if (P.loc() !== L.id) P.setLoc(L.id);
    var url = L.links.reserve + (L.links.reserve.indexOf('?') >= 0 ? '&' : '?') + 'partysize=' + party + '&datetime=' + date + 'T' + time;
    say('Opening OpenTable for Patio 44 ' + L.name + ': ' + party + (party === 1 ? ' guest' : ' guests') + ', ' + P.niceDate(date) + ' around ' + P.clock(time) + '. You confirm the reservation there.');
    form.setAttribute('data-last-url', url);
    goExternal(url, 'reserve', L.id);
  }

  /* ---------- dish detail ---------- */
  function dishOpen(id, opener, push) {
    var S = P.state(), html = V.dish(S, ctxFor(), id); if (!html) return false;
    $('[data-dishbody]').innerHTML = html; openDialog('dish', opener);
    var f = P.findItem(S, id); P.track('dish', f.item.name);
    if (push !== false) { var u = new URL(location.href); u.searchParams.set('dish', id); history.replaceState(history.state, '', u); }
    return true;
  }

  /* ---------- the menu ---------- */
  var MF = { q: '', fav: false, chef: false }, WF = { type: '', varietal: '', region: '', max: '', sort: '', glass: false, reserve: false };
  function menuEl() { return $('[data-menubody]'); }
  function menuCat() { var b = menuEl(); return b ? b.getAttribute('data-cat') : null; }
  function menuDraw() {
    var b = menuEl(); if (!b) return;
    var f = { q: MF.q, fav: MF.fav, chef: MF.chef };
    if (menuCat() === 'wine-bourbon') Object.keys(WF).forEach(function (k) { f[k] = WF[k]; });
    b.innerHTML = V.menuBody(P.state(), ctxFor(), { cat: menuCat(), f: f });
    wineSyncControls();
    $$('.rvdraw', b).forEach(function (n) { n.classList.add('in'); });
  }
  function wineSyncControls() {
    var form = $('[data-winetools]'); if (!form) return;
    $$('[data-wf=type]', form).forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === WF.type)); });
    ['varietal', 'region', 'max', 'sort'].forEach(function (k) { if (form.elements[k]) form.elements[k].value = WF[k]; });
    form.elements.glass.checked = WF.glass; form.elements.reserve.checked = WF.reserve;
  }
  function wineRows() {
    var body = $('[data-winerows]'); if (!body) return;
    var f = { q: MF.q }; Object.keys(WF).forEach(function (k) { f[k] = WF[k]; });
    var r = V.wineRows(P.state(), ctxFor(), f); body.innerHTML = r.html; var c = $('[data-winecount]'); if (c) c.textContent = r.count;
  }
  function menuRestore() {
    var q = $('[data-menuq]'); if (q) q.value = MF.q;
    $$('[data-mf]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!MF[b.getAttribute('data-mf')])); });
    if (menuCurrent) menuSet(menuCurrent, false, true); else if (MF.q || MF.fav || MF.chef) menuDraw();
  }
  var menuCurrent = null, TITLES = { brunch: 'Brunch', lunch: 'Lunch', dinner: 'Dinner', cocktails: 'Cocktails', 'wine-bourbon': 'Wine & Bourbon', beer: 'Beer' };
  function menuSet(cat, push, quiet) {
    var b = menuEl(); if (!b || !TITLES[cat]) return;
    menuCurrent = cat; b.setAttribute('data-cat', cat);
    $$('[data-menutabs] a').forEach(function (a) { if (a.getAttribute('data-cat') === cat) { a.setAttribute('aria-current', 'page'); if (!quiet && a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'center' }); } else a.removeAttribute('aria-current'); });
    var h = $('[data-menutitle]'); if (h) h.textContent = TITLES[cat];
    document.title = TITLES[cat] + ' Menu | Patio 44';
    menuDraw();
    if (push) { history.pushState({ cat: cat }, '', cat + '.html' + (P.loc() && qs.get('loc') ? '?loc=' + P.loc() : '')); P.track('menu', TITLES[cat]); }
    if (!quiet) { var tabs = $('[data-menutabs]'); if (tabs && tabs.getBoundingClientRect().top < 0) tabs.scrollIntoView(); }
  }
  window.addEventListener('popstate', function () {
    var m = /([a-z-]+)\.html$/.exec(location.pathname), cat = m && TITLES[m[1]] ? m[1] : null;
    if (menuEl() && cat) menuSet(cat, false); else if (menuEl() && /menus\.html$/.test(location.pathname)) menuSet('dinner', false);
    var d = new URLSearchParams(location.search).get('dish'); if (!d) closeDialog($('#dish'));
  });

  /* ---------- gallery ---------- */
  var galleryTag = '';
  function galleryFilter(tag) {
    galleryTag = tag || '';
    $$('[data-gf]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-gf') === galleryTag)); });
    $$('[data-gal] .gal-item').forEach(function (g) { g.hidden = !!galleryTag && g.getAttribute('data-tag') !== galleryTag; });
  }
  function zoom(key, opener) {
    var m = PH[key], body = $('[data-lightbody]'); if (!body) return;
    body.innerHTML = (m ? '<img src="img/' + key + '-' + m.sizes[m.sizes.length - 1] + '.webp" alt="' + V._.esc(m.alt) + '" width="' + m.w + '" height="' + m.h + '">' : '<img src="' + V._.esc(key) + '" alt="">') + (m ? '<figcaption>' + V._.esc(m.alt) + '</figcaption>' : '');
    openDialog('lightbox', opener);
  }

  /* ---------- catering planner ---------- */
  function planner() {
    var f = $('[data-planner]'); if (!f) return;
    /* only touch the DOM when the answer changed: a redraw between mousedown and mouseup would swallow the click */
    var out = $('[data-planner-out]', f), html = V.plannerOut(P.state(), { guests: f.elements.guests.value, loc: f.elements.loc.value, where: f.elements.where.value });
    if (out._html !== html) { out._html = html; out.innerHTML = html; }
  }

  /* ---------- forms (inquiries stay in this browser) ---------- */
  var LABEL = { event: 'Private dining inquiry', catering: 'Catering inquiry', contact: 'Message', careers: 'Job application', newsletter: 'Newsletter signup' };
  function validate(form) {
    var ok = true, first = null, t = P.ct();
    $$('input,select,textarea', form).forEach(function (el) {
      if (el.type === 'file' || el.type === 'submit') return;
      var v = (el.value || '').trim(), msg = '';
      if (el.required && !v) msg = 'This one is needed.';
      else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'That email address does not look complete.';
      else if (v && el.type === 'tel' && v.replace(/\D/g, '').length < 10) msg = 'Include the area code, 10 digits.';
      else if (v && el.type === 'date' && v < t.iso) msg = 'Choose today or a later date.';
      else if (v && el.type === 'number' && (+v < 1 || +v !== Math.floor(+v))) msg = 'Enter a whole number of guests.';
      var err = document.getElementById(el.id + '-err');
      if (err) err.textContent = msg;
      if (msg) { el.setAttribute('aria-invalid', 'true'); if (err) el.setAttribute('aria-describedby', err.id); ok = false; if (!first) first = el; }
      else { el.removeAttribute('aria-invalid'); }
    });
    if (first) first.focus();
    return ok;
  }
  function submitForm(form) {
    var type = form.getAttribute('data-form'), msg = $('.form-msg', form);
    if (type === 'newsletter') {
      var em = form.elements.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.textContent = 'Enter a full email address to sign up.'; msg.classList.add('err'); form.elements.email.setAttribute('aria-invalid', 'true'); form.elements.email.focus(); return; }
      form.elements.email.removeAttribute('aria-invalid'); msg.classList.remove('err');
      P.addInquiry({ type: 'newsletter', email: em, loc: P.loc() || '' }); form.reset();
      msg.textContent = 'Preview only: saved to the staff dashboard in this browser. Nothing was sent to Patio 44.'; return;
    }
    if (!validate(form)) { msg.textContent = 'A few details still need attention above.'; msg.classList.add('err'); return; }
    var o = { type: type }; new FormData(form).forEach(function (v, k) { if (k === 'resume') { o.resume = v && v.name ? v.name : ''; } else o[k] = String(v).trim(); });
    P.addInquiry(o); form.reset(); form.classList.add('sent'); msg.classList.remove('err');
    msg.textContent = LABEL[type] + ' received. Preview only: it is now in the staff dashboard in this browser, and nothing was sent to Patio 44.';
    dates(form);
  }
  function prefill() {
    var q = new URLSearchParams(location.search), form = $('#inquire form'); if (!form) return;
    if (q.get('loc') && form.elements.loc && !form.elements.loc.value) { form.elements.loc.value = q.get('loc'); form.setAttribute('data-touched', ''); }
    if (q.get('guests') && form.elements.guests && !form.elements.guests.value) form.elements.guests.value = q.get('guests');
  }

  /* ---------- one click handler ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target, el;
    if ((el = t.closest('[data-close]'))) { closeDialog(el.closest('dialog')); }
    if ((el = t.closest('[data-setloc]'))) { var id = el.getAttribute('data-setloc') || null; P.setLoc(id); toast(id ? 'Showing Patio 44 ' + P.state().locations[id].name : 'Showing all three restaurants'); return; }
    if ((el = t.closest('[data-open]'))) { openDialog(el.getAttribute('data-open'), el); return; }
    if ((el = t.closest('[data-act]'))) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      var kind = el.getAttribute('data-act'), loc = el.getAttribute('data-loc') || P.loc(), L = loc && P.state().locations[loc];
      if (kind === 'reserve') { e.preventDefault(); closeDialog($('#mnav')); closeDialog($('#dish')); reserveOpen(loc, el); return; }
      if (L && (kind === 'order' || kind === 'directions' || kind === 'catering')) { e.preventDefault(); goExternal(kind === 'order' ? L.links.order : kind === 'directions' ? L.links.map : L.links.catering, kind, loc); toast((kind === 'order' ? 'Opening online ordering for ' : kind === 'directions' ? 'Opening directions to ' : 'Opening catering for ') + 'Patio 44 ' + L.name); return; }
      return;
    }
    if ((el = t.closest('[data-track]'))) { P.track(el.getAttribute('data-track'), '', el.getAttribute('data-loc') || ''); }
    if ((el = t.closest('[data-dish]'))) { if (e.metaKey || e.ctrlKey) return; if (dishOpen(el.getAttribute('data-dish'), el)) e.preventDefault(); return; }
    if ((el = t.closest('[data-menutabs] a'))) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); menuSet(el.getAttribute('data-cat'), true); return; }
    if ((el = t.closest('[data-mf]'))) { var k = el.getAttribute('data-mf'); MF[k] = !MF[k]; el.setAttribute('aria-pressed', String(MF[k])); menuDraw(); return; }
    if ((el = t.closest('[data-wf]'))) { WF.type = el.getAttribute('data-v'); wineSyncControls(); wineRows(); return; }
    if ((el = t.closest('[data-share]'))) {
      var rel = el.getAttribute('data-share'), url = rel ? new URL(rel, location.href).href : location.href;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast('Link copied'); }, function () { window.prompt('Copy this link', url); });
      return;
    }
    if (t.closest('[data-print]')) { window.print(); return; }
    if ((el = t.closest('[data-hero-toggle]'))) { hero.toggle && hero.toggle(); return; }
    if ((el = t.closest('[data-hero-go]'))) { hero.show && hero.show(+el.getAttribute('data-hero-go')); return; }
    if ((el = t.closest('[data-scroll]'))) { var rail = $('[data-rail]'); if (rail) rail.scrollBy({ left: +el.getAttribute('data-scroll') * Math.max(320, rail.clientWidth * 0.7), behavior: reduce ? 'auto' : 'smooth' }); return; }
    if ((el = t.closest('[data-bar]'))) { barShow(+el.getAttribute('data-bar')); return; }
    if ((el = t.closest('[data-gf]'))) { galleryFilter(el.getAttribute('data-gf')); return; }
    if ((el = t.closest('[data-zoom]'))) { zoom(el.getAttribute('data-zoom'), el); return; }
    if ((el = t.closest('[data-prefill-loc]'))) { var form = $('#inquire form'); if (form) { form.setAttribute('data-touched', ''); if (form.elements.loc) form.elements.loc.value = el.getAttribute('data-prefill-loc'); if (el.getAttribute('data-prefill-guests') && form.elements.guests) form.elements.guests.value = el.getAttribute('data-prefill-guests'); } return; }
    if (t.closest('[data-preview-exit]')) { location.href = location.pathname + '?preview=0'; return; }
    if ((el = t.closest('.ms-nav a'))) { $$('.ms-nav a').forEach(function (a) { a.classList.toggle('on', a === el); }); }
  });
  function barShow(i) {
    $$('[data-bar]').forEach(function (b) { var on = +b.getAttribute('data-bar') === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && document.activeElement && document.activeElement.hasAttribute('data-bar')) b.focus(); });
    $$('[data-bar-panel]').forEach(function (p) { var on = +p.getAttribute('data-bar-panel') === i; p.hidden = !on; p.classList.toggle('on', on); });
  }
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('[data-bar]');
    if (b && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); var all = $$('[data-bar]'), i = all.indexOf(b), n = (i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length; barShow(n); all[n].focus(); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.matches('[data-resform]')) { e.preventDefault(); reserveSubmit(f); }
    else if (f.matches('[data-form]')) { e.preventDefault(); submitForm(f); }
    else if (f.matches('[data-planner],[data-winetools]')) e.preventDefault();
  });
  var qTimer = null;
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.matches('[data-menuq]')) { clearTimeout(qTimer); qTimer = setTimeout(function () { MF.q = t.value.trim(); if (menuCat() === 'wine-bourbon') wineRows(); else menuDraw(); if (MF.q.length > 2) P.track('search', MF.q); }, 160); }
    if (t.closest('[data-planner]')) planner();
    if (t.getAttribute('aria-invalid')) { t.removeAttribute('aria-invalid'); var er = document.getElementById(t.id + '-err'); if (er) er.textContent = ''; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target, wf = t.closest('[data-winetools]');
    if (t.name === 'loc' && t.form) t.form.setAttribute('data-touched', '');
    if (wf) { if (t.type === 'checkbox') WF[t.name] = t.checked; else WF[t.name] = t.value; wineRows(); return; }
    if (t.matches('[data-locselect]') && !t.closest('[data-resform]')) { P.setLoc(t.value || null); toast(t.value ? 'Menu for Patio 44 ' + P.state().locations[t.value].name : 'Menu for all three restaurants'); }
    if (t.closest('[data-planner]')) planner();
  });
  /* map pins and location cards light each other up */
  document.addEventListener('pointerover', function (e) {
    var c = e.target.closest && (e.target.closest('[data-loccard]') || e.target.closest('[data-pin]')); if (!c) return;
    var id = c.getAttribute('data-loccard') || c.getAttribute('data-pin');
    $$('[data-pin]').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-pin') === id); });
    $$('[data-loccard]').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-loccard') === id); });
  });

  /* ---------- go ---------- */
  render(true); header(); hero(); reveal(); dates(); planner(); prefill();
  var m0 = /([a-z-]+)\.html$/.exec(location.pathname); if (menuEl() && m0 && TITLES[m0[1]]) menuCurrent = m0[1];
  if (qs.get('dish')) dishOpen(qs.get('dish'), null, false);
  P.on(function () { render(); });
  setInterval(function () { render(); }, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) render(); });
  P.track('view', page);
  window.P44_SITE = { render: render, menuSet: menuSet, toast: toast };
})();
