/* Wild Wood Cabins concept: stay search, gallery, plan, compare, map. No availability or prices are invented here:
   every booking path hands off to the owners' OwnerRez pages with the guest's dates and party size. */
(function () {
  'use strict';
  var DATA = JSON.parse(document.getElementById('ww-data').textContent);
  var LIST = {}; DATA.listings.forEach(function (l) { LIST[l.key] = l; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mqMobile = window.matchMedia('(max-width: 760px)');
  var ICON = {
    close: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    photos: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>'
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- dates ---------- */
  var DAY = 864e5;
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fromIso(s) { if (!s) return null; var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d) ? null : d; }
  function nice(d, withYear) { return d.toLocaleDateString('en-US', withYear ? { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric' }); }
  function nights(a, b) { return Math.round((b - a) / DAY); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  var MAX = addDays(today(), 730);

  /* ---------- shared stay state ---------- */
  var S = { arrive: null, leave: null, adults: 2, children: 0 };
  try {
    var saved = JSON.parse(sessionStorage.getItem('ww-stay') || 'null');
    if (saved) {
      var a = fromIso(saved.arrive), l = fromIso(saved.leave);
      if (a && a >= today()) { S.arrive = a; if (l && l > a) S.leave = l; }
      if (saved.adults >= 1) S.adults = Math.min(12, saved.adults | 0);
      if (saved.children >= 0) S.children = Math.min(12 - S.adults, saved.children | 0);
    }
  } catch (e) { /* private mode */ }
  function save() { try { sessionStorage.setItem('ww-stay', JSON.stringify({ arrive: S.arrive && iso(S.arrive), leave: S.leave && iso(S.leave), adults: S.adults, children: S.children })); } catch (e) { /* ignore */ } }
  function total() { return S.adults + S.children; }
  function guestText() { var t = S.adults + (S.adults === 1 ? ' adult' : ' adults'); if (S.children) t += ', ' + S.children + (S.children === 1 ? ' child' : ' children'); return t; }
  function whenText() {
    if (!S.arrive || !S.leave) return guestText();
    var n = nights(S.arrive, S.leave);
    return nice(S.arrive) + ' to ' + nice(S.leave) + ', ' + n + (n === 1 ? ' night' : ' nights') + ', ' + guestText();
  }
  function renderForms() {
    $$('[data-stay]').forEach(function (f) {
      var ar = $('[data-arrive]', f), lv = $('[data-leave]', f), g = $('[data-guest-label]', f);
      ar.textContent = S.arrive ? nice(S.arrive) : 'Add a date'; ar.classList.toggle('is-empty', !S.arrive);
      lv.textContent = S.leave ? nice(S.leave) : 'Add a date'; lv.classList.toggle('is-empty', !S.leave);
      g.textContent = guestText();
      if (S.arrive && S.leave) f.classList.remove('is-invalid');
    });
    $$('[data-count]').forEach(function (o) { o.textContent = S[o.getAttribute('data-count')]; });
    $$('[data-step]').forEach(function (b) {
      var p = b.getAttribute('data-step').split(':'), k = p[0], dir = +p[1];
      b.disabled = dir < 0 ? (k === 'adults' ? S.adults <= 1 : S.children <= 0) : total() >= 12;
    });
  }

  /* OwnerRez handoff. Their widget reads or_* parameters from the page URL. */
  function handoff(key) {
    var l = LIST[key];
    var q = [];
    if (S.arrive && S.leave) { q.push('or_arrival=' + iso(S.arrive), 'or_departure=' + iso(S.leave)); }
    q.push('or_adults=' + S.adults, 'or_children=' + S.children);
    return DATA.site + '/' + l.slug + '?' + q.join('&');
  }

  /* ---------- popovers (calendar, guests) ---------- */
  var cal = $('[data-cal]'), gp = $('[data-guest-pop]');
  var openPop = null, popAnchor = null, popReturn = null, popCtx = null, backdrop = null, view = null, focusDate = null;

  function placePop(pop, anchor) {
    if (mqMobile.matches) { pop.style.left = ''; pop.style.top = ''; return; }
    var w = pop.offsetWidth, h = pop.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var left, top;
    if (!anchor || !document.body.contains(anchor)) { left = (vw - w) / 2; top = Math.max(12, (vh - h) / 2); }
    else {
      var r = anchor.getBoundingClientRect();
      left = Math.min(Math.max(12, r.left), vw - w - 12);
      top = r.bottom + 10;
      if (top + h > vh - 12) top = r.top - h - 10;
      if (top < 12) top = Math.max(12, (vh - h) / 2);
    }
    pop.style.left = Math.round(left) + 'px'; pop.style.top = Math.round(top) + 'px';
  }
  function showPop(pop, anchor, ret, ctx) {
    if (openPop && openPop !== pop) closePop(false);
    openPop = pop; popAnchor = anchor; popReturn = ret || null; popCtx = ctx || {};
    if (!backdrop) { backdrop = document.createElement('div'); backdrop.className = 'pop-backdrop'; backdrop.addEventListener('click', function () { closePop(true); }); }
    document.body.appendChild(backdrop);
    pop.hidden = false;
    $$('[aria-expanded="true"][aria-haspopup]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (ret && ret.setAttribute) ret.setAttribute('aria-expanded', 'true');
    if (mqMobile.matches) document.documentElement.classList.add('is-locked');
    placePop(pop, anchor);
  }
  function closePop(restore) {
    if (!openPop) return;
    var was = openPop;
    was.hidden = true; openPop = null;
    if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    document.documentElement.classList.remove('is-locked');
    $$('[aria-expanded="true"][aria-haspopup]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (restore !== false && popReturn && document.body.contains(popReturn)) popReturn.focus({ preventScroll: true });
  }
  window.addEventListener('resize', function () { if (openPop) placePop(openPop, popAnchor); });
  window.addEventListener('scroll', function () { if (openPop && !mqMobile.matches) placePop(openPop, popAnchor); }, { passive: true });
  document.addEventListener('mousedown', function (e) {
    if (!openPop || mqMobile.matches) return;
    if (openPop.contains(e.target) || (popAnchor && popAnchor.contains && popAnchor.contains(e.target))) return;
    closePop(false);
  });
  document.addEventListener('keydown', function (e) {
    if (!openPop) return;
    if (e.key === 'Escape') { e.preventDefault(); closePop(true); return; }
    if (e.key === 'Tab') {
      var f = $$('button:not([disabled]), a[href]', openPop).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $$('[data-pop-close]').forEach(function (b) { b.addEventListener('click', function () { closePop(true); }); });

  /* calendar */
  var monthsEl = cal && $('[data-cal-months]', cal), sumEl = cal && $('[data-cal-sum]', cal);
  var prevBtn = cal && $('[data-cal-prev]', cal), nextBtn = cal && $('[data-cal-next]', cal);
  var DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  function monthHtml(y, m) {
    var first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), t = today();
    var h = '<div class="cal-month"><h3>' + first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</h3><div class="cal-grid" role="grid">';
    DOW.forEach(function (d) { h += '<span class="cal-dow" aria-hidden="true">' + d + '</span>'; });
    for (var i = 0; i < first.getDay(); i++) h += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var dt = new Date(y, m, d), k = iso(dt), cls = 'cal-day';
      var off = dt < t || dt > MAX;
      if (+dt === +t) cls += ' is-today';
      if (S.arrive && +dt === +S.arrive) cls += ' is-start' + (S.leave ? ' has-end' : '');
      if (S.leave && +dt === +S.leave) cls += ' is-end';
      if (S.arrive && S.leave && dt > S.arrive && dt < S.leave) cls += ' in-range';
      var label = dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      if (S.arrive && +dt === +S.arrive) label += ', arrival';
      if (S.leave && +dt === +S.leave) label += ', departure';
      h += '<button type="button" class="' + cls + '" data-day="' + k + '" aria-label="' + label + '" aria-pressed="' + (cls.indexOf('is-start') > -1 || cls.indexOf('is-end') > -1) + '" tabindex="-1"' + (off ? ' disabled' : '') + '>' + d + '</button>';
    }
    return h + '</div></div>';
  }
  function renderCal(keepFocus) {
    var n = mqMobile.matches ? 1 : 2, h = '';
    for (var i = 0; i < 2; i++) { var mm = new Date(view.getFullYear(), view.getMonth() + i, 1); h += monthHtml(mm.getFullYear(), mm.getMonth()); }
    monthsEl.innerHTML = h;
    var t = today();
    prevBtn.disabled = view.getFullYear() === t.getFullYear() && view.getMonth() === t.getMonth();
    nextBtn.disabled = new Date(view.getFullYear(), view.getMonth() + n, 1) > MAX;
    if (!S.arrive) sumEl.textContent = 'Pick the day you arrive.';
    else if (!S.leave) sumEl.textContent = 'Arriving ' + nice(S.arrive) + '. Now pick the day you leave.';
    else { var nn = nights(S.arrive, S.leave); sumEl.textContent = nice(S.arrive) + ' to ' + nice(S.leave) + ', ' + nn + (nn === 1 ? ' night.' : ' nights.'); }
    var target = focusDate && $('[data-day="' + iso(focusDate) + '"]', monthsEl);
    if (!target || target.disabled) target = $('.cal-day.is-start', monthsEl) || $('.cal-day:not([disabled])', monthsEl);
    if (target) { target.tabIndex = 0; if (keepFocus) target.focus({ preventScroll: true }); }
  }
  function openCal(anchor, ret, ctx) {
    var base = S.arrive || today();
    view = new Date(base.getFullYear(), base.getMonth(), 1);
    if (!S.arrive && mqMobile.matches && new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate() - base.getDate() < 6) view = new Date(base.getFullYear(), base.getMonth() + 1, 1);
    focusDate = S.leave || S.arrive || null;
    showPop(cal, anchor, ret, ctx);
    renderCal(false);
    placePop(cal, anchor);
    var f = $('.cal-day[tabindex="0"]', monthsEl); if (f) f.focus({ preventScroll: true });
  }
  if (cal) {
    prevBtn.addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCal(false); });
    nextBtn.addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCal(false); });
    monthsEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-day]'); if (!b || b.disabled) return;
      var d = fromIso(b.getAttribute('data-day'));
      if (!S.arrive || S.leave || d <= S.arrive) { S.arrive = d; S.leave = null; }
      else S.leave = d;
      focusDate = d; save(); renderForms(); renderCal(true);
    });
    monthsEl.addEventListener('keydown', function (e) {
      var b = e.target.closest('[data-day]'); if (!b) return;
      var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!step) return;
      e.preventDefault();
      var d = addDays(fromIso(b.getAttribute('data-day')), step);
      if (d < today() || d > MAX) return;
      focusDate = d;
      var shown = mqMobile.matches ? 1 : 2;
      var lastShown = new Date(view.getFullYear(), view.getMonth() + shown, 0);
      if (d < view) view = new Date(d.getFullYear(), d.getMonth(), 1);
      else if (d > lastShown) view = new Date(d.getFullYear(), d.getMonth() - shown + 1, 1);
      renderCal(true);
    });
    $('[data-cal-clear]', cal).addEventListener('click', function () { S.arrive = S.leave = null; focusDate = null; save(); renderForms(); renderCal(true); });
    $('[data-cal-done]', cal).addEventListener('click', function () {
      var ctx = popCtx || {};
      closePop(true);
      if (S.arrive && S.leave && ctx.then === 'results') showResults(ctx.listing || null);
      else if (S.arrive && S.leave && ctx.form) {
        var g = $('[data-guests]', ctx.form); if (g && !ctx.form.hasAttribute('data-listing')) { /* nudge to guests next */ openGuests(ctx.form, g, { form: ctx.form }); }
      }
    });
  }

  /* guests */
  function openGuests(anchor, ret, ctx) { showPop(gp, anchor, ret, ctx); renderForms(); var f = $('[data-step="adults:1"]', gp); if (f) f.focus({ preventScroll: true }); }
  if (gp) {
    $$('[data-step]', gp).forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-step').split(':'), k = p[0], dir = +p[1];
        if (dir > 0 && total() >= 12) return;
        S[k] = Math.max(k === 'adults' ? 1 : 0, S[k] + dir);
        save(); renderForms();
        if (b.disabled) { var other = $('[data-step="' + k + ':' + (-dir) + '"]', gp); if (other) other.focus(); }
      });
    });
    $('[data-guest-done]', gp).addEventListener('click', function () {
      var ctx = popCtx || {};
      closePop(true);
      if (ctx.then === 'results') showResults(ctx.listing || null);
    });
  }

  /* forms */
  $$('[data-stay]').forEach(function (f) {
    $$('[data-dates]', f).forEach(function (b) { b.addEventListener('click', function () { if (openPop === cal && popAnchor === f) { closePop(true); return; } openCal(f, b, { form: f }); }); });
    $('[data-guests]', f).addEventListener('click', function (e) { var b = e.currentTarget; if (openPop === gp && popAnchor === f) { closePop(true); return; } openGuests(f, b, { form: f }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var key = f.getAttribute('data-listing');
      if (!S.arrive || !S.leave) { f.classList.add('is-invalid'); openCal(f, $('[data-dates]', f), { form: f, then: 'results', listing: key }); return; }
      if (key && fitFor(LIST[key]).ok) { window.open(handoff(key), '_blank', 'noopener'); return; }
      showResults(key || null);
    });
  });
  renderForms();

  /* ---------- results ---------- */
  var resDlg = $('[data-results]');
  function fitFor(l) {
    var n = total();
    if (n > l.sleeps) return { ok: false, why: l.name + ' sleeps up to ' + l.sleeps + '.' };
    if (l.min && n < l.min) return { ok: false, why: 'The retreat listing is set up for ' + l.min + ' to ' + l.sleeps + ' guests.' };
    return { ok: true };
  }
  function resCard(l, note) {
    var cabin = l.key !== 'retreat';
    return '<article class="res"><img src="' + l.cover + '" alt="" width="132" height="104" loading="lazy">' +
      '<div><h3>' + esc(l.name) + '</h3><p>' + (note ? '<span class="res-fit">' + esc(note) + '</span><br>' : '') + esc(l.lead) + '</p>' +
      '<div class="res-actions"><a class="btn btn-copper btn-small" href="' + esc(handoff(l.key)) + '" target="_blank" rel="noopener">Check availability &amp; price</a>' +
      (location.pathname.split('/').pop() === l.page ? '' : '<a class="btn btn-line btn-small" href="' + l.page + '">See ' + (cabin ? esc(l.name) : 'the retreat') + '</a>') + '</div></div></article>';
  }
  function showResults(only) {
    if (!resDlg) return;
    var n = total(), list = $('[data-res-list]', resDlg), html = '', title;
    var singles = DATA.listings.filter(function (l) { return l.key !== 'retreat'; });
    var retreat = LIST.retreat;
    if (only) {
      var l = LIST[only], fit = fitFor(l);
      title = fit.ok ? l.name + ' for your stay' : 'A better fit for ' + n + (n === 1 ? ' guest' : ' guests');
      if (fit.ok) html = resCard(l, 'Fits ' + guestText());
      else if (only !== 'retreat') html = '<p class="res-empty">' + esc(fit.why) + ' For ' + n + ' guests, book the whole retreat: all three cabins, up to 12.</p>' + resCard(retreat, 'Fits ' + guestText());
      else html = '<p class="res-empty">' + esc(fit.why) + ' Any single cabin fits ' + guestText() + '.</p>' + singles.map(function (s) { return resCard(s); }).join('');
    } else if (n <= 4) {
      title = n <= 2 ? 'Every cabin fits two' : 'Cabins that fit ' + n;
      html = singles.map(function (s) { return resCard(s, 'Fits ' + guestText()); }).join('');
      if (n >= retreat.min) html += resCard(retreat, 'More room: all three cabins');
    } else if (n <= 12) {
      title = 'The whole retreat fits ' + n;
      html = '<p class="res-empty">Each cabin sleeps up to 4, so a group of ' + n + ' books all three together.</p>' + resCard(retreat, 'Fits ' + guestText());
    } else {
      title = 'Let’s plan a larger group';
      html = '<p class="res-empty">The three cabins sleep 12 together. For more, call <a href="tel:' + DATA.tel + '">' + DATA.phone + '</a>.</p>';
    }
    $('[data-res-title]', resDlg).textContent = title;
    $('[data-res-when]', resDlg).innerHTML = esc(whenText()) + ' <button type="button" class="res-change" data-res-dates>Change dates</button> <button type="button" class="res-change" data-res-guests>Change guests</button>';
    list.innerHTML = html;
    resDlg.setAttribute('data-only', only || '');
    if (!resDlg.open) { resDlg.showModal(); lock(true); }
    var first = $('.res .btn', list); if (first) first.focus();
  }
  if (resDlg) {
    resDlg.addEventListener('click', function (e) {
      if (e.target === resDlg) { resDlg.close(); return; }
      var only = resDlg.getAttribute('data-only') || null;
      if (e.target.closest('[data-res-dates]')) { resDlg.close(); openCal(null, null, { then: 'results', listing: only }); }
      else if (e.target.closest('[data-res-guests]')) { resDlg.close(); openGuests(null, null, { then: 'results', listing: only }); }
    });
    resDlg.addEventListener('close', function () { lock(false); });
  }
  function lock(on) { document.documentElement.classList.toggle('is-locked', !!on); }
  $$('[data-close-dialog]').forEach(function (b) { b.addEventListener('click', function () { var d = b.closest('dialog'); if (d) d.close(); }); });

  function pageListing() { var f = $('[data-stay][data-listing]'); return f ? f.getAttribute('data-listing') : null; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-book], [data-open-dates]');
    if (!b) return;
    var key = b.getAttribute('data-book') || (b.hasAttribute('data-open-dates') ? pageListing() : null);
    if (openPop === cal && popAnchor === b) { closePop(true); return; }
    if (S.arrive && S.leave) { showResults(key); return; }
    openCal(b, b, { then: 'results', listing: key });
  });

  /* ---------- header + menu ---------- */
  var head = $('[data-head]'), menu = $('[data-menu]'), menuBtn = $('[data-menu-btn]');
  function onScroll() { head.classList.toggle('is-solid', window.scrollY > 40 || !!(menu && !menu.hidden)); }
  if (head && head.classList.contains('is-over')) { window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
  function setMenu(open) {
    menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.innerHTML = open ? ICON.close + '<span class="sr">Close menu</span>' : '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span class="sr">Menu</span>';
    lock(open); if (head.classList.contains('is-over')) onScroll();
    if (open) { var a = $('a', menu); if (a) a.focus(); }
  }
  if (menu && menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function (m) { if (m.matches && !menu.hidden) setMenu(false); });
  }

  /* ---------- lightbox ---------- */
  var lb = $('[data-lightbox]');
  var lbList = null, lbI = 0;
  function lbShow(i) {
    var p = lbList.photos, n = p.length; lbI = (i + n) % n;
    var img = $('[data-lb-img]', lb), ph = p[lbI];
    img.src = ph.src; img.alt = ph.alt;
    $('[data-lb-cap]', lb).textContent = ph.alt;
    $('[data-lb-count]', lb).textContent = (lbI + 1) + ' of ' + n;
    $$('[data-lb-strip] button', lb).forEach(function (b, k) { b.setAttribute('aria-current', String(k === lbI)); if (k === lbI) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
    [lbI + 1, lbI - 1].forEach(function (k) { var x = new Image(); x.src = p[(k + n) % n].src; });
  }
  function lbOpen(key, i) {
    lbList = LIST[key]; if (!lbList || !lb) return;
    $('[data-lb-title]', lb).textContent = lbList.name;
    $('[data-lb-strip]', lb).innerHTML = lbList.photos.map(function (p, k) { return '<button type="button" aria-label="Photo ' + (k + 1) + ': ' + esc(p.alt) + '"><img src="' + p.th + '" alt="" loading="lazy" width="72" height="52"></button>'; }).join('');
    if (!lb.open) { lb.showModal(); lock(true); }
    lbShow(i || 0);
    $('[data-lb-next]', lb).focus();
  }
  if (lb) {
    $('[data-lb-prev]', lb).addEventListener('click', function () { lbShow(lbI - 1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { lbShow(lbI + 1); });
    $('[data-lb-strip]', lb).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) lbShow($$('[data-lb-strip] button', lb).indexOf(b)); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbI + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbI - 1); } });
    lb.addEventListener('close', function () { lock(false); var r = lb._ret; if (r && document.body.contains(r)) r.focus({ preventScroll: true }); });
    var sx = null, sy = null;
    var stage = $('[data-lb-stage]', lb);
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    stage.addEventListener('pointerup', function (e) {
      if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) lbShow(lbI + (dx < 0 ? 1 : -1));
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-gallery]'); if (!b) return;
    e.preventDefault(); if (lb) lb._ret = b;
    lbOpen(b.getAttribute('data-gallery'), +b.getAttribute('data-index') || 0);
  });

  /* ---------- property plan ---------- */
  var plan = $('[data-plan]'), planCard = plan && $('[data-plan-card]', plan);
  var activeSite = null;
  function closePlan() { if (!planCard) return; planCard.hidden = true; if (activeSite) { activeSite.classList.remove('is-active'); activeSite.setAttribute('aria-expanded', 'false'); } activeSite = null; }
  function openPlan(site) {
    var key = site.getAttribute('data-cabin'), l = LIST[key];
    if (activeSite === site) { closePlan(); return; }
    if (activeSite) { activeSite.classList.remove('is-active'); activeSite.setAttribute('aria-expanded', 'false'); }
    activeSite = site; site.classList.add('is-active'); site.setAttribute('aria-expanded', 'true');
    planCard.innerHTML = '<img src="' + l.cover + '" alt="" width="300" height="188">' +
      '<div class="plan-card-body"><h3>' + esc(l.name) + '</h3><p>' + esc(l.lead) + '</p><div class="pc-actions">' +
      '<a class="btn btn-small btn-ink" href="' + l.page + '">See ' + esc(l.name) + '</a>' +
      '<button class="btn btn-small btn-line" type="button" data-gallery="' + key + '" data-index="0">' + ICON.photos + l.photos.length + ' photos</button>' +
      '<button class="btn btn-small btn-copper" type="button" data-book="' + key + '">Check dates</button></div></div>' +
      '<button class="icon-btn pc-x" type="button" aria-label="Close ' + esc(l.name) + ' details">' + ICON.close + '</button>';
    planCard.hidden = false;
    if (!mqMobile.matches) {
      var wr = plan.getBoundingClientRect(), sr = $('.pl-hit', site).getBoundingClientRect();
      var cw = planCard.offsetWidth, ch = planCard.offsetHeight;
      var cx = sr.left + sr.width / 2 - wr.left;
      var left = cx < wr.width / 2 ? sr.right - wr.left + 12 : sr.left - wr.left - cw - 12;
      left = Math.min(Math.max(8, left), wr.width - cw - 8);
      var top = Math.min(Math.max(8, sr.top + sr.height / 2 - wr.top - ch / 2), wr.height - ch - 8);
      planCard.style.left = left + 'px'; planCard.style.top = top + 'px';
    } else { planCard.style.left = planCard.style.top = ''; planCard.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    $('.pc-x', planCard).addEventListener('click', function () { var s = activeSite; closePlan(); if (s) s.focus(); });
  }
  if (plan) {
    $$('.pl-site[data-cabin]', plan).forEach(function (s) {
      if (s.getAttribute('role') !== 'button') return;
      s.setAttribute('aria-expanded', 'false');
      s.addEventListener('click', function () { openPlan(s); });
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPlan(s); } });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && activeSite && !openPop && !(lb && lb.open)) { var s = activeSite; closePlan(); s.focus(); } });
    window.addEventListener('resize', function () { if (activeSite) { var s = activeSite; activeSite = null; openPlan(s); } });
  }

  /* ---------- compare ---------- */
  var cmp = $('[data-cmp]');
  if (cmp) {
    var picks = $$('[data-pick]'), diff = $('[data-diff]'), insight = $('[data-cmp-insight]');
    var rows = $$('tr[data-row]', cmp).map(function (tr) {
      var vals = JSON.parse(tr.getAttribute('data-vals'));
      var desc = Object.keys(vals).every(function (k) { return vals[k] === k || vals[k] === 'same'; });
      return { tr: tr, vals: vals, desc: desc, label: $('th', tr).textContent.trim() };
    });
    var name = function (k) { return LIST[k].key === 'retreat' ? 'the whole retreat' : LIST[k].name; };
    var joinList = function (a) { return a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
    var lower = function (s) { return /[A-Z]/.test(s.slice(1)) ? s : s.charAt(0).toLowerCase() + s.slice(1); };
    var updateCmp = function () {
      var on = picks.filter(function (p) { return p.getAttribute('aria-pressed') === 'true'; }).map(function (p) { return p.getAttribute('data-pick'); });
      $$('[data-col]', cmp).forEach(function (c) { c.classList.toggle('is-off', on.indexOf(c.getAttribute('data-col')) < 0); });
      var facts = rows.filter(function (r) { return !r.desc; }), differ = [];
      rows.forEach(function (r) {
        var vs = on.map(function (k) { return r.vals[k]; });
        var same = vs.every(function (v) { return v === vs[0]; });
        var isDiff = !r.desc && !same;
        if (isDiff) differ.push(lower(r.label));
        $$('td', r.tr).forEach(function (td) { td.classList.toggle('is-diff', isDiff && diff.checked); });
        r.tr.classList.toggle('is-hidden', !!(diff.checked && on.length > 1 && !r.desc && same));
      });
      var singles = on.filter(function (k) { return k !== 'retreat'; }), hasR = on.indexOf('retreat') > -1;
      var sDiff = facts.filter(function (r) { var vs = singles.map(function (k) { return r.vals[k]; }); return vs.some(function (v) { return v !== vs[0]; }); }).map(function (r) { return lower(r.label); });
      var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
      var msg = '';
      if (on.length < 2) msg = 'Choose at least two to compare side by side.';
      else {
        if (singles.length > 1) msg = cap(joinList(singles.map(name))) + ' share one floor plan and match on ' + (facts.length - sDiff.length) + ' of ' + facts.length + ' listed details' + (sDiff.length ? '. The difference: ' + sDiff.join(', ') + '.' : '.') + ' Look at the setting, the photos and what guests say.';
        if (hasR) msg += (msg ? ' ' : '') + 'The whole retreat is all three cabins booked together: up to 12 guests, 3 bedrooms and 3 hot tubs' + (singles.length === 1 ? ', three of everything ' + name(singles[0]) + ' has.' : '.');
      }
      insight.textContent = msg;
    };
    picks.forEach(function (p) {
      p.addEventListener('click', function () {
        var on = p.getAttribute('aria-pressed') === 'true';
        var count = picks.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; }).length;
        if (on && count === 1) return;
        p.setAttribute('aria-pressed', String(!on)); p.classList.toggle('is-on', !on);
        updateCmp();
      });
    });
    diff.addEventListener('change', updateCmp);
    updateCmp();
  }

  /* ---------- seasons ---------- */
  var tabs = $$('[data-season]');
  function selectTab(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      var p = document.getElementById(x.getAttribute('aria-controls')); if (p) { p.hidden = !on; p.classList.toggle('is-on', on); }
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (j === undefined) return; e.preventDefault(); selectTab(tabs[(j + tabs.length) % tabs.length], true);
    });
  });
  if (tabs.length) { var m = new Date().getMonth(); var key = m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'fall'; var cur = tabs.filter(function (t) { return t.getAttribute('data-season') === key; })[0]; if (cur) selectTab(cur); }

  /* ---------- area map ---------- */
  var pins = $$('.m-pin[data-place]'), placeBtns = $$('.place[data-place]');
  function selectPlace(key, from) {
    pins.forEach(function (p) { var on = p.getAttribute('data-place') === key; p.classList.toggle('is-on', on); if (on) p.parentNode.appendChild(p); });
    placeBtns.forEach(function (b) {
      var on = b.getAttribute('data-place') === key; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
      if (on && from === 'map' && !mqMobile.matches) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }
  pins.forEach(function (p) {
    var k = p.getAttribute('data-place');
    p.addEventListener('click', function () { selectPlace(k, 'map'); });
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectPlace(k, 'map'); p.focus(); } });
  });
  placeBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { selectPlace(b.getAttribute('data-place'), 'list'); }); });
  if (pins.length) selectPlace('cabins');

  /* ---------- reviews ---------- */
  var themeBtns = $$('[data-theme]'), revGrid = $('[data-rev-grid]');
  themeBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-theme');
      themeBtns.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      $$('.review', revGrid).forEach(function (r) { r.hidden = t !== 'all' && (' ' + r.getAttribute('data-themes') + ' ').indexOf(' ' + t + ' ') < 0; });
      revGrid.scrollLeft = 0;
    });
  });
  $$('[data-more-reviews]').forEach(function (b) {
    b.addEventListener('click', function () {
      var more = $$('.review.is-more[hidden]').slice(0, 10);
      more.forEach(function (r) { r.hidden = false; });
      if (more[0]) { more[0].setAttribute('tabindex', '-1'); more[0].focus({ preventScroll: true }); }
      if (!$$('.review.is-more[hidden]').length) b.parentNode.removeChild(b);
    });
  });

  /* ---------- OwnerRez widgets: only on the owners' own domain, where OwnerRez allows them ---------- */
  if (/(^|\.)wildwoodcabinsmentone\.com$/.test(location.hostname)) {
    var W = { ribbon: ['Ribbon Calendar', '126dbab036f74cc8a081e3db6070ef6f'], calendar: ['Multiple Month Calendar', '59fd9ac5e4214a6a99cc1d3d209af195'] };
    var any = false;
    $$('.or-embed[data-or-embed]').forEach(function (el) {
      var w = W[el.getAttribute('data-or-embed')]; if (!w) return;
      var d = document.createElement('div');
      d.className = 'ownerrez-widget'; d.setAttribute('data-widget-type', w[0]); d.setAttribute('data-widgetId', w[1]);
      if (el.getAttribute('data-property')) d.setAttribute('data-propertyId', el.getAttribute('data-property'));
      el.appendChild(d); any = true;
    });
    if (any) { var s = document.createElement('script'); s.src = 'https://app.ownerrez.com/widget.js'; s.async = true; document.body.appendChild(s); }
  }

  /* ---------- mobile bar: out of the way while a booking form is on screen ---------- */
  var mbar = $('[data-mbar]');
  if (mbar && 'IntersectionObserver' in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      mbar.classList.toggle('is-hidden', seen.size > 0);
    }, { threshold: 0.15 });
    $$('[data-stay], .site-foot').forEach(function (f) { io.observe(f); });
  }
})();
