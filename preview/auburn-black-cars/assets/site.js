(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* drawer */
  var drawer = $('#drawer'), mb = $('.menu-btn');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('.drawer-x').focus(); else mb.focus();
  }
  if (mb) mb.addEventListener('click', function () { setDrawer(true); });
  if (drawer) {
    $('.drawer-x').addEventListener('click', function () { setDrawer(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false); });
  }

  /* reveal */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
    setTimeout(function () { rv.forEach(function (el) { el.classList.add('in'); }); }, 2500);
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* time helpers */
  function fmt(mins) {
    mins = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(mins / 60), m = mins % 60, ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }
  function toMin(v) { var p = (v || '').split(':'); return p.length === 2 ? (+p[0]) * 60 + (+p[1]) : null; }

  /* Auburn clock (Central time) */
  var clock = $('[data-clock]');
  if (clock) {
    var tick = function () {
      try {
        clock.textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }).format(new Date()) + ' CT';
      } catch (e) { clock.textContent = ''; }
    };
    tick(); setInterval(tick, 20000);
  }

  /* leave-by tool: ATL 3.5h before departure, BHM 3h (the rule from the airport FAQ) */
  $$('[data-leave]').forEach(function (box) {
    var ap = 'ATL', input = $('[data-flight]', box), out = $('[data-leave-out]', box), note = $('[data-leave-note]', box), cta = $('[data-leave-cta]', box);
    function run() {
      var t = toMin(input.value);
      if (t === null) { out.textContent = 'Set a time'; return; }
      var lead = ap === 'ATL' ? 210 : 180;
      out.textContent = fmt(t - lead);
      note.textContent = ap === 'ATL'
        ? 'For Atlanta we usually suggest leaving about three and a half hours before departure.'
        : 'Birmingham needs closer to three hours before departure.';
      cta.href = 'book.html?s=airport&to=' + ap;
    }
    $$('[data-ap]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        ap = b.getAttribute('data-ap');
        $$('[data-ap]', box).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        run();
      });
    });
    input.addEventListener('input', run); run();
  });

  /* game day clock: Tiger Walk is about two hours before kickoff */
  $$('[data-kick]').forEach(function (box) {
    var input = $('[data-kick-in]', box), tw = $('[data-tw]', box), ko = $('[data-ko]', box);
    function run() {
      var t = toMin(input.value); if (t === null) return;
      ko.textContent = fmt(t); tw.textContent = fmt(t - 120);
      $$('[data-k]', box).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === input.value ? 'true' : 'false'); });
    }
    $$('[data-k]', box).forEach(function (b) { b.addEventListener('click', function () { input.value = b.getAttribute('data-k'); run(); }); });
    input.addEventListener('input', run); run();
  });

  /* quote form */
  var form = $('#quote');
  if (form) {
    var q = new URLSearchParams(location.search);
    var AIRPORTS = { ATL: 'Hartsfield-Jackson Atlanta (ATL)', BHM: 'Birmingham-Shuttlesworth (BHM)', MGM: 'Montgomery Regional (MGM)' };
    var NAMES = { suv: 'Executive SUV XL', sprinter: 'Sprinter Van', minibus: '24-Passenger Mini Bus', coach: 'Motor Coach' };
    var TYPE = { airport: 'airport transfer', gameday: 'game day ride', wedding: 'wedding', corporate: 'corporate ride', prom: 'prom', concert: 'concert ride', blackcar: 'hourly black car', custom: 'custom event' };
    if (q.get('s')) { var r0 = form.querySelector('input[name="type"][value="' + q.get('s') + '"]'); if (r0) r0.checked = true; }
    if (q.get('to') && AIRPORTS[q.get('to')]) form.elements.to.value = AIRPORTS[q.get('to')];
    if (q.get('s') === 'gameday') form.elements.to.value = 'Jordan-Hare Stadium';
    if (q.get('v') && NAMES[q.get('v')]) form.elements.vehicle.value = q.get('v');
    var d = new Date(); form.elements.date.min = d.toISOString().slice(0, 10);

    var fit = $('[data-fit]'), flightFld = $('[data-flight-fld]');
    function hint() {
      var n = +form.elements.pax.value || 0, t;
      if (n <= 0) t = '';
      else if (n <= 6) t = 'The Executive SUV XL seats 6 passengers.';
      else if (n <= 13) t = 'The Sprinter Van seats 13 passengers.';
      else if (n <= 24) t = 'The Mini Bus seats 24 passengers.';
      else t = 'The Motor Coach seats 50 or more. For larger parties we coordinate multiple vehicles that arrive together.';
      fit.textContent = t;
      var type = form.querySelector('input[name="type"]:checked').value;
      flightFld.style.visibility = type === 'airport' ? 'visible' : 'hidden';
    }
    form.addEventListener('input', hint); form.addEventListener('change', hint); hint();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('[data-err]'), bad = null;
      ['from', 'to', 'date', 'pax', 'name', 'phone'].forEach(function (n) {
        var el = form.elements[n]; if (!bad && !String(el.value).trim()) bad = el;
      });
      if (bad) {
        err.hidden = false;
        err.textContent = 'Please fill in ' + bad.closest('label').querySelector('span').textContent.toLowerCase() + '.';
        bad.focus(); return;
      }
      err.hidden = true;
      var type = form.querySelector('input[name="type"]:checked').value;
      var when = new Date(form.elements.date.value + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      var tm = toMin(form.elements.time.value);
      $('[data-done-sum]').textContent = 'Thanks, ' + form.elements.name.value.trim().split(' ')[0] + '. Your ' + TYPE[type] + ' request for ' + when + (tm !== null ? ' at ' + fmt(tm) : '') + ', ' + form.elements.from.value.trim() + ' to ' + form.elements.to.value.trim() + ', is in.';
      form.hidden = true; $('#quote-done').hidden = false;
      $('#quote-done').scrollIntoView({ block: 'center' });
    });
  }
})();
