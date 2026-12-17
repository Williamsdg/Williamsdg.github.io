/* Olexa's concept: public page behaviour. Nothing here talks to a server. */
(function () {
  'use strict';
  var OX = window.OX, V = OX.view, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- live regions: re-render from the published store ---------- */
  function render() {
    var L = OX.live();
    $$('[data-live]').forEach(function (el) {
      var fn = V[el.getAttribute('data-live')]; if (typeof fn !== 'function') return;
      var html = fn(L, el.getAttribute('data-arg') || undefined);
      if (el.__html !== html) { el.innerHTML = html; el.__html = html; }
    });
    $$('[data-val]').forEach(function (el) { var v = V.val(L, el.getAttribute('data-val')); if (el.textContent !== v) el.textContent = v; });
    applyFilters(); applyQuoteFilter();
    document.dispatchEvent(new CustomEvent('ox:render'));
  }

  /* ---------- gallery filters ---------- */
  var active = {};
  function applyFilters() {
    $$('[data-filters]').forEach(function (bar) {
      var id = bar.getAttribute('data-filters'), gal = document.getElementById(id), f = active[id] || ''; if (!gal) return;
      if (f && !$$('.chip', bar).some(function (c) { return c.getAttribute('data-filter') === f; })) f = active[id] = '';
      $$('.chip', bar).forEach(function (c) { var on = c.getAttribute('data-filter') === f; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var n = 0; $$('.gitem', gal).forEach(function (g) { var show = !f || (' ' + g.getAttribute('data-tags') + ' ').indexOf(' ' + f + ' ') >= 0; g.hidden = !show; if (show) n++; });
      var st = document.getElementById(id + '-status'); if (st) st.textContent = n + ' photos shown';
    });
  }
  var qf = '';
  function applyQuoteFilter() {
    $$('[data-qfilters]').forEach(function (bar) {
      var box = document.getElementById(bar.getAttribute('data-qfilters')); if (!box) return;
      $$('.chip', bar).forEach(function (c) { var on = c.getAttribute('data-filter') === qf; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $$('.quote', box).forEach(function (q) { q.hidden = !!qf && q.getAttribute('data-tag') !== qf; });
    });
  }
  document.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip'); if (!chip) return;
    var bar = chip.closest('[data-filters]'), qbar = chip.closest('[data-qfilters]');
    if (bar) { active[bar.getAttribute('data-filters')] = chip.getAttribute('data-filter'); applyFilters(); }
    else if (qbar) { qf = chip.getAttribute('data-filter'); applyQuoteFilter(); }
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lb'), lbImg = lb && $('img', lb), lbCap = lb && $('figcaption', lb), lbList = [], lbI = 0, lbFrom = null;
  function lbShow(i) {
    lbI = (i + lbList.length) % lbList.length; var it = lbList[lbI];
    lbImg.src = it.full; lbImg.alt = it.alt; lbCap.textContent = it.cap + (lbList.length > 1 ? '  (' + (lbI + 1) + ' of ' + lbList.length + ')' : '');
    $('.lb__prev', lb).hidden = $('.lb__next', lb).hidden = lbList.length < 2;
  }
  function lbOpen(list, i, from) { lbList = list; lbFrom = from; lb.hidden = false; document.documentElement.style.overflow = 'hidden'; lbShow(i); $('.lb__x', lb).focus(); }
  function lbClose() { lb.hidden = true; document.documentElement.style.overflow = ''; lbImg.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; if (lbFrom && lbFrom.focus) lbFrom.focus(); }
  if (lb) {
    document.addEventListener('click', function (e) {
      var g = e.target.closest('.gitem'), p = e.target.closest('.poster');
      if (g) { var items = $$('.gitem', g.parentNode).filter(function (x) { return !x.hidden; }); lbOpen(items.map(function (x) { var im = $('img', x); return { full: x.getAttribute('data-full'), alt: im.alt, cap: im.alt }; }), items.indexOf(g), g); }
      else if (p) { var im = $('img', p); lbOpen([{ full: p.getAttribute('data-full'), alt: im.alt, cap: p.getAttribute('data-cap') || im.alt }], 0, p); }
      else if (e.target.closest('.lb__x') || e.target === lb) lbClose();
      else if (e.target.closest('.lb__prev')) lbShow(lbI - 1);
      else if (e.target.closest('.lb__next')) lbShow(lbI + 1);
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowLeft') lbShow(lbI - 1); else if (e.key === 'ArrowRight') lbShow(lbI + 1);
      else if (e.key === 'Tab') { var f = $$('button:not([hidden])', lb), a = document.activeElement, i = f.indexOf(a); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
    var tx = null; lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (tx === null) return; var d = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(d) > 50 && lbList.length > 1) lbShow(lbI + (d < 0 ? 1 : -1)); }, { passive: true });
  }

  /* ---------- navigation ---------- */
  var drawer = $('#drawer'), burger = $('.burger');
  function drawerSet(open) {
    drawer.hidden = !open; burger.setAttribute('aria-expanded', open ? 'true' : 'false'); document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) $('.drawer__x', drawer).focus(); else burger.focus();
  }
  if (drawer && burger) {
    burger.addEventListener('click', function () { drawerSet(true); });
    drawer.addEventListener('click', function (e) { if (e.target === drawer || e.target.closest('.drawer__x')) drawerSet(false); else if (e.target.closest('a')) { drawer.hidden = true; document.documentElement.style.overflow = ''; burger.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) {
      if (drawer.hidden) return;
      if (e.key === 'Escape') drawerSet(false);
      else if (e.key === 'Tab') { var f = $$('a,button', drawer), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    window.addEventListener('resize', function () { if (!drawer.hidden && window.innerWidth > 1100) drawerSet(false); });
  }
  $$('.nav__tog').forEach(function (b) {
    b.addEventListener('click', function () { var li = b.parentNode, open = !li.classList.contains('is-open'); $$('.has-sub.is-open').forEach(function (x) { x.classList.remove('is-open'); $('.nav__tog', x).setAttribute('aria-expanded', 'false'); }); li.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $$('.has-sub.is-open').forEach(function (x) { x.classList.remove('is-open'); var t = $('.nav__tog', x); t.setAttribute('aria-expanded', 'false'); t.focus(); }); });

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
    setTimeout(function () { rv.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in'); }); }, 600);
  } else rv.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- form helpers ---------- */
  function validate(form) {
    var bad = [];
    $$('input,select,textarea', form).forEach(function (el) {
      if (el.type === 'radio' || el.type === 'checkbox' || el.type === 'file' || el.closest('[hidden]')) return;
      var v = el.value.trim(), ok = true;
      if (el.required && !v) ok = false;
      else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) ok = false;
      else if (v && el.type === 'tel' && v.replace(/\D/g, '').length < 10) ok = false;
      else if (v && el.type === 'number' && (isNaN(+v) || +v < (+el.min || 0) || (el.max && +v > +el.max))) ok = false;
      el.classList.toggle('is-bad', !ok); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok) bad.push(el);
    });
    return bad;
  }
  function label(el) { var l = el.closest('label'); return l ? $('span', l).firstChild.textContent.trim() : el.name; }
  function showErr(form, bad, extra) {
    var box = $('.form__err', form); if (!box) return;
    if (!bad.length && !extra) { box.hidden = true; return; }
    box.textContent = extra || ('Please check: ' + bad.map(label).join(', ') + '.'); box.hidden = false; if (bad[0]) bad[0].focus();
  }
  function todayIso() { return OX.iso(new Date()); }
  $$('input[type=date]').forEach(function (d) { if (!d.min) d.min = todayIso(); });
  window.OXForm = { validate: validate, showErr: showErr, label: label };

  /* ---------- catering / private event inquiries (simulated) ---------- */
  $$('form[data-inquiry]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validate(form), d = form.elements;
      if (!bad.length && d.date.value < todayIso()) { d.date.classList.add('is-bad'); bad.push(d.date); }
      if (bad.length) return showErr(form, bad);
      showErr(form, []);
      var type = d.type.value, kind = /cater|corporate|platter|home party|office|appreciation|holiday/i.test(type) ? 'catering' : /venue|luncheon|shower|rehearsal|dinner|gathering|reception|birthday|graduation/i.test(type) ? 'event' : form.getAttribute('data-inquiry');
      var r = OX.addInquiry({ kind: kind, customer: { name: d.name.value.trim(), email: d.email.value.trim(), phone: d.phone.value.trim() }, eventType: type, eventDate: d.date.value, guests: +d.guests.value, service: '', location: '', message: d.message.value.trim() });
      var done = $('.form__done', form); $('[data-ref]', done).textContent = r.id; done.hidden = false; done.focus();
    });
  });

  /* ---------- wedding consultation request (simulated) ---------- */
  var cform = $('#consultForm');
  function slotList() {
    var box = $('#slotList'); if (!box) return;
    var s = OX.load(), chosen = (box.querySelector('input:checked') || {}).value, taken = {}, html = '', d = new Date(), n = 0;
    s.consults.forEach(function (c) { if (c.status !== 'Cancelled') taken[c.date + '|' + c.time] = 1; });
    while (n < 9) {
      d = OX.addDays(d, 1); if (d.getDay() < 2 || d.getDay() > 4) continue; n++;
      OX.consultSlots.forEach(function (t) {
        var v = OX.iso(d) + '|' + t, tk = taken[v];
        html += '<label class="slot' + (tk ? ' is-taken' : '') + '"><input type="radio" name="slot" value="' + v + '"' + (tk ? ' disabled' : '') + (v === chosen && !tk ? ' checked' : '') + '><span><b>' + OX.fmtDate(OX.iso(d), true) + '</b>' + t + (tk ? ', taken' : '') + '</span></label>';
      });
    }
    box.innerHTML = html;
  }
  if (cform) {
    slotList(); document.addEventListener('ox:render', slotList);
    cform.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validate(cform), slot = cform.querySelector('input[name=slot]:checked'), d = cform.elements;
      if (!slot) return showErr(cform, bad, 'Please choose an open appointment' + (bad.length ? ', and check: ' + bad.map(label).join(', ') : '') + '.');
      if (bad.length) return showErr(cform, bad);
      showErr(cform, []);
      var p = slot.value.split('|');
      var id = OX.addConsult({ date: p[0], time: p[1], couple: d.couple.value.trim(), email: d.email.value.trim(), phone: d.phone.value.trim(), weddingDate: d.weddingDate.value, guests: +d.guests.value, notes: d.notes.value.trim() });
      var done = $('.form__done', cform); $('[data-ref]', done).textContent = id; done.hidden = false; done.focus();
    });
  }

  /* ---------- go ---------- */
  render();
  OX.on(render);
})();
