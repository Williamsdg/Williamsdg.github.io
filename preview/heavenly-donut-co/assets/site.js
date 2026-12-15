/* The Heavenly Donut Co. concept: public site behaviour.
   Live regions re-print themselves from the shared store (see view.js), so a change
   made in the dashboard shows up here without a reload. */
(function () {
  'use strict';
  var HD = window.HD, V = HD && HD.view;
  if (!HD || !V) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var menuLoc = '';

  /* ---------- live regions ---------- */
  var R = {
    announce: function () { return V.announce(); },
    heroHead: function () { return V.heroHead(); },
    heroSub: function () { return V.heroSub(); },
    heroStatus: function () { return V.heroStatus(); },
    drawerStatus: function () { return V.heroStatus(); },
    chips: function (a) { return V.chip(a, { name: false }); },
    dotd: function () { return V.dotd(); },
    dotdStrip: function () { return V.dotdStrip(); },
    beignetWhen: function () { return V.beignetWhen(); },
    banners: function () { return V.banners(); },
    featured: function () { return V.featured(); },
    fromPrice: function (a) { return V.fromPrice(a); },
    locBody: function (a) { return V.locBody(a); },
    hoursMini: function (a) { return '<ul class="fh">' + HD.hoursRows(HD.loc(a)).map(function (r) { return '<li><span>' + r.label + '</span><span>' + r.text + (r.note ? ' (' + HD.esc(r.note.toLowerCase()) + ')' : '') + '</span></li>'; }).join('') + '</ul>'; },
    compare: function () { return V.compare(); },
    menuCat: function (a) { return V.menuCat(a, menuLoc); },
    boxTable: function () { return V.boxTable(); },
    pressHome: function () { return V.pressHome(); },
    pressList: function (a) { return V.pressList(a === 'national'); },
    testimonials: function (a) { return V.testimonials(a); },
    gallery: function () { return V.gallery(); },
    eventsBlock: function () { return V.eventsBlock(); },
    faqs: function (a) { return V.faqs(a); },
    openings: function () { return V.openings(); },
    giftAction: function () { return V.giftAction(); },
    social: function (a) { return V.social(a); }
  };
  /* these depend on the clock, so they are printed on every load and every minute */
  var CLOCKED = { announce: 1, heroStatus: 1, drawerStatus: 1, chips: 1, dotd: 1, dotdStrip: 1, beignetWhen: 1, locBody: 1, eventsBlock: 1 };
  function paint(el) {
    var name = el.getAttribute('data-live'), fn = R[name];
    if (!fn || !el.isConnected) return;
    var html = fn(el.getAttribute('data-arg') || '');
    if (el.__html === html) return;
    el.__html = html; el.innerHTML = html;
    if (name === 'announce') { el.hidden = !html; rotor(); }
  }
  function paintAll(onlyClocked) {
    $$('[data-live]').forEach(function (el) { var n = el.getAttribute('data-live'); if (n === 'preview') return; if (!onlyClocked || CLOCKED[n]) paint(el); });
    links(); if (window.__menuApply) window.__menuApply(true);
  }
  /* buttons that follow the links the owners manage in the dashboard */
  function links() {
    var l = HD.content().links;
    $$('[data-link]').forEach(function (a) { var v = l[a.getAttribute('data-link')]; if (v) a.setAttribute('href', v); });
  }

  /* ---------- preview banner ---------- */
  function preview() {
    var bar = $('.pvw'), asked = /[?&]preview=draft/.test(location.search);
    if (!bar) return;
    if (!asked) { bar.hidden = true; return; }
    bar.hidden = false;
    bar.innerHTML = HD.previewing() ? 'Preview: this is the site with your unpublished changes. Customers still see the published version. <a href="admin.html#content">Back to the dashboard</a>' : 'Nothing unpublished to preview. This is the published site. <a href="admin.html#content">Back to the dashboard</a>';
    $$('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^[a-z-]+\.html(#.*)?$/.test(h) && h.indexOf('admin.html') !== 0) a.setAttribute('href', h.replace(/^([a-z-]+\.html)/, function (m) { return m + '?preview=draft'; }));
    });
  }

  /* ---------- announcement rotor ---------- */
  var rotorTimer = null;
  function rotor() {
    clearInterval(rotorTimer);
    var items = $$('.ann__item'), i = 0, next = $('.ann__next'), paused = false;
    if (items.length < 2) return;
    function go() { items[i].classList.remove('is-on'); i = (i + 1) % items.length; items[i].classList.add('is-on'); }
    if (next) next.addEventListener('click', go);
    var bar = $('.ann');
    bar.onmouseenter = bar.onfocusin = function () { paused = true; };
    bar.onmouseleave = bar.onfocusout = function () { paused = false; };
    if (!calm) rotorTimer = setInterval(function () { if (!paused && !document.hidden) go(); }, 6500);
  }

  /* ---------- drawer + sheets (one small modal helper) ---------- */
  var lastFocus = null, openEl = null;
  function focusables(el) { return $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', el).filter(function (n) { return n.offsetParent !== null; }); }
  function openModal(el, opener) {
    lastFocus = opener || document.activeElement; openEl = el; el.hidden = false; document.documentElement.style.overflow = 'hidden';
    var f = focusables(el); if (f[0]) f[0].focus();
    if (opener) opener.setAttribute('aria-expanded', 'true');
  }
  function closeModal() {
    if (!openEl) return;
    openEl.hidden = true; openEl = null; document.documentElement.style.overflow = '';
    var m = $('.hdr__menu'); if (m) m.setAttribute('aria-expanded', 'false');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (!openEl) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(openEl); if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : e.target.parentNode;
    var menuBtn = t.closest('.hdr__menu'); if (menuBtn) { openModal($('#drawer'), menuBtn); return; }
    var op = t.closest('[data-open]'); if (op) { openModal(document.getElementById(op.getAttribute('data-open')), op); return; }
    if (t.closest('.drawer__close') || t.closest('[data-close]')) { closeModal(); return; }
    if (openEl && (t === openEl)) { closeModal(); return; }                       // click on the dim backdrop
    if (openEl && t.closest('.drawer a, .sheet a')) { closeModal(); }
    var burstBtn = t.closest('.btn--pink, .btn--gold'); if (burstBtn && !calm) burst(e.clientX, e.clientY);
  });

  /* ---------- sprinkles on the big buttons ---------- */
  function burst(x, y) {
    if (!x && !y) return;
    for (var i = 0; i < 14; i++) {
      var s = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      s.className = 'burst'; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.background = HD.CONFETTI[i % HD.CONFETTI.length];
      s.style.setProperty('--bx', Math.cos(a) * d + 'px'); s.style.setProperty('--by', (Math.sin(a) * d - 30) + 'px'); s.style.setProperty('--br', Math.round(Math.random() * 540) + 'deg');
      document.body.appendChild(s); setTimeout((function (n) { return function () { n.remove(); }; })(s), 820);
    }
  }
  var toastT;
  function toast(msg) { var t = $('.toast'); if (!t) return; t.textContent = msg; t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 3600); }

  /* ---------- scroll: the hero donut turns, the truck drives ---------- */
  function scrollFx() {
    if (calm) return;
    var spin = $('[data-spin]'), drive = $('[data-drive]'), ticking = false;
    if (!spin && !drive) return;
    function frame() {
      ticking = false;
      var y = window.scrollY || 0;
      if (spin && y < 1400) spin.style.setProperty('--spin', (y * 0.09).toFixed(1) + 'deg');
      if (drive) {
        var r = drive.parentNode.getBoundingClientRect(), vh = window.innerHeight;
        if (r.top < vh && r.bottom > 0) {
          var t = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
          t = 0.04 + t * 0.92; drive.style.setProperty('--t', t.toFixed(4)); drive.style.setProperty('--w', Math.round(t * 1400));
        }
      }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    frame();
  }
  /* reveal: only ever applied to elements that exist in the static page */
  function reveals() {
    var els = $$('.shead, .mt, .loc, .ticket, .story__grid > *, .recog__lead, .recog__pic, .evt, .steps li, .mentor, .perk, .lfull__grid > *, .meet__grid > *, .cater__grid > *, .beig__grid > *, .boxmath');
    if (calm || !('IntersectionObserver' in window)) return;
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el, i) { if (el.getBoundingClientRect().top < vh * 0.9) return; el.classList.add('rv'); el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });
    setTimeout(function () { $$('.rv:not(.in)').forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in'); }); }, 2500);
  }

  /* ---------- menu page: search, shop filter, category chips ---------- */
  function menuPage() {
    var root = $('.menu'); if (!root) return;
    var q = '', cat = '', input = $('#msearch'), count = $('#mcount'), empty = $('#mempty');
    function apply(quiet) {
      var total = 0, words = q.toLowerCase().split(/\s+/).filter(Boolean);
      $$('[data-cat]', root).forEach(function (sec) {
        if (sec.tagName !== 'SECTION') return;
        var id = sec.getAttribute('data-cat'), show = !cat || id === cat, n = 0;
        if (id === 'specials') { sec.hidden = !!(cat || words.length); return; }
        $$('.mi', sec).forEach(function (li) {
          var hit = words.every(function (w) { return li.getAttribute('data-name').indexOf(w) > -1; });
          li.hidden = !hit; if (hit) n++;
        });
        $$('.menu__group', sec).forEach(function (g) { var ul = g.nextElementSibling; g.hidden = !!(ul && !$$('.mi:not([hidden])', ul).length); });
        if (words.length && !n) show = false;
        sec.hidden = !show; if (show) total += n;
      });
      empty.hidden = total > 0 || !words.length;
      if (!quiet || words.length) count.textContent = words.length || cat || menuLoc ? total + (total === 1 ? ' item' : ' items') + (menuLoc ? ' at ' + HD.loc(menuLoc).name : '') + (words.length ? ' matching “' + q + '”' : '') : '';
    }
    window.__menuApply = apply;
    function swap(fn) {
      if (calm) { fn(); apply(); return; }
      root.classList.add('is-swapping');
      setTimeout(function () { fn(); apply(); root.classList.remove('is-swapping'); }, 190);
    }
    input.addEventListener('input', function () { q = input.value.trim(); apply(); });
    $('#mclear').addEventListener('click', function () { input.value = ''; q = ''; apply(); input.focus(); });
    $$('input[name=mloc]', root).forEach(function (r) { r.addEventListener('change', function () { swap(function () { menuLoc = r.value; $$('[data-live="menuCat"]', root).forEach(function (el) { el.__html = null; paint(el); }); }); }); });
    $$('.chipb', root).forEach(function (b) {
      b.addEventListener('click', function () {
        swap(function () { cat = b.getAttribute('data-cat'); $$('.chipb', root).forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); });
        var top = $('#mbar').getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > top) window.scrollTo({ top: top, behavior: calm ? 'auto' : 'smooth' });
      });
    });
    apply(true);
  }

  /* ---------- forms: validate, save to the demo dashboard, confirm ---------- */
  var COPY = {
    truck: { h: 'Request received.', kind: 'request' },
    catering: { h: 'Request received.', kind: 'request' },
    job: { h: 'Application received.', kind: 'application' },
    contact: { h: 'Note received.', kind: 'note' }
  };
  function forms() {
    $$('form[data-form]').forEach(function (form) {
      var kind = form.getAttribute('data-form'), done = $('[data-done="' + kind + '"]'), date = $('[name=eventDate]', form);
      if (date) date.min = HD.now().ymd;
      function bad(input, msg) { var f = input.closest('.fld'), e = $('.err', f); f.classList.add('is-bad'); input.setAttribute('aria-invalid', 'true'); e.textContent = msg; e.hidden = false; input.setAttribute('aria-describedby', e.id); }
      function clear(input) { var f = input.closest('.fld'); if (!f || !f.classList.contains('is-bad')) return; f.classList.remove('is-bad'); input.removeAttribute('aria-invalid'); var e = $('.err', f); e.hidden = true; }
      form.addEventListener('input', function (e) { if (e.target.name) clear(e.target); });
      form.addEventListener('change', function (e) { if (e.target.name) clear(e.target); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {}, first = null, errs = 0, box = $('.form__err', form);
        $$('input,select,textarea', form).forEach(function (el) {
          if (!el.name) return;
          if (el.type === 'checkbox') { if (!data[el.name]) data[el.name] = []; if (el.checked) data[el.name].push(el.value); return; }
          var v = el.value.trim(); data[el.name] = v; clear(el);
          var msg = '', lab = $('label', el.closest('.fld')).firstChild.textContent.trim();
          if (el.required && !v) msg = 'Please fill in: ' + lab.toLowerCase() + '.';
          else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'That email address does not look complete.';
          else if (v && el.type === 'tel' && v.replace(/\D/g, '').length < 10) msg = 'Please include the area code.';
          else if (v && el.name === 'eventDate' && v < HD.now().ymd) msg = 'That date has already passed.';
          else if (v && el.name === 'guests' && !(+v >= 1)) msg = 'Enter a number of guests.';
          if (msg) { errs++; bad(el, msg); if (!first) first = el; }
        });
        if (errs) { box.hidden = false; box.textContent = errs === 1 ? 'One field needs a second look.' : errs + ' fields need a second look.'; first.focus(); return; }
        box.hidden = true;
        var btn = $('button[type=submit]', form), label = btn.innerHTML;
        btn.disabled = true; btn.innerHTML = '<span class="spin" aria-hidden="true"></span><span>Sending…</span>';
        setTimeout(function () {
          var type = kind, o;
          if (kind === 'truck' && data.services.length && data.services.indexOf(HD.SERVICES[0]) === -1 && data.services.indexOf('Not sure yet') === -1) type = 'catering';
          if (kind === 'contact' && data.topic === 'A catering order') type = 'catering';
          o = { type: type, name: data.name, org: data.org || '', email: data.email, phone: data.phone || '', eventDate: data.eventDate || '', eventTime: data.eventTime ? HD.fmtHM(data.eventTime) : '', eventLocation: data.eventLocation || '', guests: data.guests || '', eventType: data.eventType || '', services: data.services || [], role: data.role || '', location: data.location || '', message: (data.topic ? '[' + data.topic + '] ' : '') + (data.message || '') };
          var saved = HD.addInquiry(o);
          btn.disabled = false; btn.innerHTML = label;
          form.hidden = true; done.hidden = false; done.innerHTML = confirmHtml(kind, saved); done.focus();
          done.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
          $('[data-again]', done).addEventListener('click', function () { form.reset(); if (date) date.min = HD.now().ymd; done.hidden = true; form.hidden = false; $('input', form).focus(); });
        }, calm ? 60 : 850);
      });
    });
  }
  function confirmHtml(kind, q) {
    var c = COPY[kind], e = HD.esc, rows = [], out;
    function row(k, v) { if (v) rows.push('<dt>' + k + '</dt><dd>' + e(v) + '</dd>'); }
    row('Name', q.name); row('Organization', q.org); row('Email', q.email); row('Phone', q.phone);
    row('Event date', q.eventDate ? HD.fmtDate(q.eventDate, { long: true, year: true }) + (q.eventTime ? ' at ' + q.eventTime : '') : ''); row('Location', q.eventLocation || q.location); row('Guests', q.guests); row('Event type', q.eventType);
    row('Services', (q.services || []).join(', ')); row('Role', q.role);
    out = '<div class="done__art" aria-hidden="true">' + HD.art({ kind: 'ring', top: '#F29BB1', sprinkles: true }, { n: 'done' }) + '</div><h3 class="h-lg">' + c.h + '</h3><p class="done__ref">Reference ' + e(q.ref) + '</p>';
    if (kind === 'truck') out += '<p class="done__warn"><b>This is a request, not a confirmed reservation.</b> The truck is booked only when the shop confirms the date with you.</p>';
    out += '<p>Thank you, ' + e(q.name.split(' ')[0]) + '. Here is what we have:</p><dl>' + rows.join('') + '</dl>';
    out += kind === 'truck' ? '<p><b>What happens next</b></p><ol><li>Someone from the shop reviews your request.</li><li>We get back to you by phone or email to talk through details and pricing.</li><li>Once we both agree, we confirm your date.</li></ol>' : (kind === 'job' ? '<p>Brock and Kimberly read every application. If it looks like a fit, someone will be in touch.</p>' : '<p>Someone from the shop will get back to you. For anything urgent, call (205) 536-7200.</p>');
    out += '<p class="cnote"><b>Concept note.</b> In this preview your ' + c.kind + ' was saved to the demonstration dashboard in this browser, and nothing was sent to the shop. <a href="admin.html#inquiries">See it arrive in the dashboard</a>.</p>';
    out += '<div class="btns"><button class="btn btn--line" type="button" data-again>Send another</button><a class="btn btn--choc" href="index.html">Back to the home page</a></div>';
    return out;
  }

  /* ---------- go ---------- */
  function start() {
    preview();
    paintAll(!(HD.isDirty() || HD.previewing()));
    links(); rotor(); menuPage(); forms(); scrollFx(); reveals();
    HD.subscribe(function () { paintAll(false); });
    setInterval(function () { if (!document.hidden) paintAll(true); }, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) paintAll(true); });
    if (location.hash && $(location.hash)) setTimeout(function () { $(location.hash).scrollIntoView(); }, 350);
  }
  window.HDsite = { toast: toast, paintAll: paintAll };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
