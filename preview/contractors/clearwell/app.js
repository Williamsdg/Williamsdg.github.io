/* Clearwell Air & Plumbing — concept site behaviour. Vanilla JS, no dependencies.
   Everything here runs in the browser only. No form sends data anywhere. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PHONE = '(334) 555-0119';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(id, size) {
    size = size || 22;
    return '<svg width="' + size + '" height="' + size + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
  }
  function scrollToEl(el) {
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  function fmtDate(d, opts) {
    return d.toLocaleDateString('en-US', opts || { weekday: 'long', month: 'long', day: 'numeric' });
  }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }

  /* ---------- form helpers ---------- */
  var REQUIRED = {
    'em-phone': 'Enter the number we should call.', 'em-zip': 'Enter your ZIP code.',
    'sc-name': 'Enter your full name.', 'sc-phone': 'Enter your mobile number.', 'sc-email': 'Enter your email address.',
    'sc-addr': 'Enter the service address.', 'sc-city': 'Choose your city.', 'remind-email': 'Enter your email address.'
  };
  function fieldError(input, msg) {
    var wrap = input.closest('.field');
    var err = wrap ? $('.err', wrap) : null;
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      if (err) {
        if (!err.id) err.id = input.id + '-err';
        err.textContent = msg; err.hidden = false;
        input.setAttribute('aria-describedby', err.id);
      }
    } else {
      input.removeAttribute('aria-invalid');
      if (err) { err.hidden = true; err.textContent = ''; }
    }
    return !msg;
  }
  function validate(input) {
    var v = input.value.trim();
    if (input.required && !v) return fieldError(input, REQUIRED[input.id] || 'This field is needed.');
    if (v && input.type === 'tel' && v.replace(/\D/g, '').length < 10) {
      return fieldError(input, 'Enter a 10-digit phone number, area code first.');
    }
    if (v && input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      return fieldError(input, 'That email address looks incomplete. Check for the @ and the ending.');
    }
    if (v && input.getAttribute('data-rule') === 'zip' && !/^\d{5}$/.test(v)) {
      return fieldError(input, 'Enter a 5-digit ZIP code.');
    }
    return fieldError(input, '');
  }
  function validateAll(form) {
    var ok = true, first = null;
    $$('input:not([type=radio]):not([type=checkbox]), select, textarea', form).forEach(function (i) {
      if (!validate(i)) { ok = false; first = first || i; }
    });
    return { ok: ok, first: first };
  }
  function wireLiveValidation(form) {
    $$('input:not([type=radio]):not([type=checkbox]), select, textarea', form).forEach(function (i) {
      i.addEventListener('blur', function () { if (i.value.trim() || i.hasAttribute('aria-invalid')) validate(i); });
      i.addEventListener('input', function () { if (i.hasAttribute('aria-invalid')) validate(i); });
    });
  }
  function busy(btn, label, done) {
    var old = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span>' + label;
    setTimeout(function () { btn.disabled = false; btn.innerHTML = old; done(); }, 900);
  }
  function downloadIcs(title, start, minutes, desc) {
    function z(n) { return (n < 10 ? '0' : '') + n; }
    function stamp(d) { return d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + 'T' + z(d.getHours()) + z(d.getMinutes()) + '00'; }
    var end = new Date(start.getTime() + minutes * 60000);
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Clearwell demo//EN', 'BEGIN:VEVENT',
      'UID:' + Date.now() + '@clearwell.example', 'DTSTAMP:' + stamp(new Date()),
      'DTSTART:' + stamp(start), 'DTEND:' + stamp(end),
      'SUMMARY:' + title, 'DESCRIPTION:' + desc.replace(/[,;]/g, ' '), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    a.download = 'clearwell-demo-visit.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------- generic tabs ---------- */
  function wireTabs(list, onChange) {
    var tabs = $$('[role="tab"]', list);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel && !onChange) panel.hidden = !on;
      });
      if (focus) tab.focus();
      if (onChange) onChange(tab);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    return select;
  }

  /* ================= header + mobile menu ================= */
  (function () {
    var head = $('.site-head'), btn = $('.menu-btn'), menu = $('#mobile-menu');
    function onScroll() { head.classList.toggle('scrolled', window.scrollY > 12); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    function setOpen(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      $('.menu-label', btn).textContent = open ? 'Close' : 'Menu';
      menu.hidden = !open;
      head.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1080) setOpen(false); });
  })();

  /* ================= thermostat + airflow ================= */
  var comfortTone = { heat: 0, active: 1 }; // read by the canvas
  (function () {
    var MIN = 60, MAX = 85;
    var st = { set: 72, indoor: 76, mode: 'auto', outdoor: 94, hum: 48, filter: 38 };
    var panel = $('#comfort'), dial = $('#dial'), handle = $('#dial-handle'), valPath = $('#dial-value');
    var indoorDot = $('#dial-indoor'), ticks = $('#dial-ticks');
    var CX = 130, CY = 130, R = 104;
    function ang(temp) { return (-135 + 270 * (temp - MIN) / (MAX - MIN)) * Math.PI / 180; }
    function pt(temp, r) { var a = ang(temp); return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; }

    var html = '';
    for (var t = MIN; t <= MAX; t++) {
      var major = t % 5 === 0, a = pt(t, 84), b = pt(t, major ? 74 : 79);
      html += '<line' + (major ? ' class="major"' : '') + ' x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"/>';
    }
    html += '<text x="46" y="232">60°</text><text x="214" y="232">85°</text>';
    ticks.setAttribute('class', 'dial-ticks');
    ticks.innerHTML = html;

    function state() {
      var d = st.indoor - st.set;
      if (st.mode !== 'heat' && d > 0.15) return 'cool';
      if (st.mode !== 'cool' && d < -0.15) return 'heat';
      return 'idle';
    }
    function render() {
      var s = state();
      panel.setAttribute('data-state', s);
      $('#th-set').textContent = st.set;
      $('#th-in').textContent = st.indoor.toFixed(1);
      var msg = s === 'cool' ? 'Cooling to ' + st.set + '°' : s === 'heat' ? 'Heating to ' + st.set + '°'
        : Math.abs(st.indoor - st.set) <= 0.15 ? 'Holding at ' + st.set + '°'
        : st.mode === 'cool' ? 'Idle. Room is already below ' + st.set + '°' : 'Idle. Room is already above ' + st.set + '°';
      var stateEl = $('#th-state');
      if (stateEl.textContent !== msg) stateEl.textContent = msg;
      valPath.style.strokeDasharray = (270 * (st.set - MIN) / (MAX - MIN)).toFixed(1) + ' 270';
      var h = pt(st.set, R);
      handle.setAttribute('transform', 'translate(' + h[0].toFixed(1) + ' ' + h[1].toFixed(1) + ')');
      var ind = pt(Math.max(MIN, Math.min(MAX, st.indoor)), R);
      indoorDot.setAttribute('cx', ind[0].toFixed(1)); indoorDot.setAttribute('cy', ind[1].toFixed(1));
      var c = s === 'heat' ? ['#FFD9B8', '#FF9A52'] : s === 'cool' ? ['#BFE6FF', '#5CC8FF'] : ['#C9D8F0', '#9FB4D8'];
      $('#dg-a').setAttribute('stop-color', c[0]); $('#dg-b').setAttribute('stop-color', c[1]);
      dial.setAttribute('aria-valuenow', st.set);
      dial.setAttribute('aria-valuetext', st.set + ' degrees, ' + msg.toLowerCase());
      $('#th-hum').textContent = Math.round(st.hum);
      $('#th-hum-note').textContent = st.hum > 55 ? 'Sticky. Above the comfort range' : st.hum < 35 ? 'Dry. Below the comfort range' : 'In the comfort range';
      comfortTone.heat = s === 'heat' ? 1 : 0;
      comfortTone.active = s === 'idle' ? 0.35 : 1;
      if (comfortTone.redraw) comfortTone.redraw();
    }
    function setTemp(v) { st.set = Math.max(MIN, Math.min(MAX, Math.round(v))); render(); }

    // pointer drag on the dial
    var dragging = false;
    function fromPointer(e) {
      var r = dial.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var deg = Math.atan2(dx, -dy) * 180 / Math.PI;
      if (deg > 135) deg = 135; if (deg < -135) deg = -135;
      setTemp(MIN + (deg + 135) / 270 * (MAX - MIN));
    }
    [$('#dial-hit'), handle].forEach(function (el) {
      el.addEventListener('pointerdown', function (e) {
        dragging = true; el.setPointerCapture(e.pointerId); fromPointer(e); e.preventDefault(); dial.focus({ preventScroll: true });
      });
      el.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { el.addEventListener(n, function () { dragging = false; }); });
    });
    dial.addEventListener('keydown', function (e) {
      var k = e.key, d = 0;
      if (k === 'ArrowUp' || k === 'ArrowRight') d = 1;
      else if (k === 'ArrowDown' || k === 'ArrowLeft') d = -1;
      else if (k === 'PageUp') d = 5; else if (k === 'PageDown') d = -5;
      else if (k === 'Home') { e.preventDefault(); return setTemp(MIN); }
      else if (k === 'End') { e.preventDefault(); return setTemp(MAX); }
      if (d) { e.preventDefault(); setTemp(st.set + d); }
    });
    $('#th-minus').addEventListener('click', function () { setTemp(st.set - 1); });
    $('#th-plus').addEventListener('click', function () { setTemp(st.set + 1); });
    $$('.comfort .seg button').forEach(function (b) {
      b.addEventListener('click', function () {
        st.mode = b.getAttribute('data-mode');
        $$('.comfort .seg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        render();
      });
    });
    $('#th-filter-reset').addEventListener('click', function () {
      st.filter = 90;
      $('#th-filter').textContent = '90';
      $('#th-filter-bar').style.width = '100%';
      this.textContent = 'Changed today';
    });

    // the room slowly follows the set point, so the panel feels alive
    setInterval(function () {
      if (document.hidden) return;
      var s = state();
      if (s === 'cool') { st.indoor = Math.max(st.set, st.indoor - 0.1); st.hum = Math.max(44, st.hum - 0.25); }
      else if (s === 'heat') { st.indoor = Math.min(st.set, st.indoor + 0.1); st.hum = Math.max(38, st.hum - 0.15); }
      else { st.hum = Math.min(53, st.hum + 0.1); }
      st.indoor = Math.round(st.indoor * 10) / 10;
      render();
    }, 1100);
    render();
  })();

  (function () {
    var cv = $('#airflow'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, visible = true, raf = 0;
    var tone = 0, act = 1, t0 = performance.now();
    var lines = [];
    for (var i = 0; i < 15; i++) {
      lines.push({ y: 0.1 + 0.82 * i / 14, amp: 14 + (i * 7 % 5) * 7, freq: 0.0032 + (i * 3 % 4) * 0.0009, phase: i * 1.7, speed: 0.22 + (i * 5 % 7) * 0.04, dash: 300 + (i * 37 % 5) * 90 });
    }
    function size() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function colour(a) {
      var r = Math.round(92 + (255 - 92) * tone), g = Math.round(200 + (165 - 200) * tone), b = Math.round(255 + (105 - 255) * tone);
      return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
    }
    function draw(now) {
      var t = (now - t0) / 1000;
      tone += (comfortTone.heat - tone) * 0.06;
      act += (comfortTone.active - act) * 0.06;
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round';
      var step = W < 700 ? 14 : 20;
      for (var i = 0; i < lines.length; i++) {
        var L = lines[i], base = L.y * H;
        ctx.beginPath();
        for (var x = -20; x <= W + 20; x += step) {
          var y = base + L.amp * Math.sin(x * L.freq + L.phase + t * L.speed) + L.amp * 0.45 * Math.sin(x * L.freq * 2.3 - t * L.speed * 0.6 + i);
          if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.setLineDash([]);
        ctx.lineWidth = 1;
        ctx.strokeStyle = colour(0.07 + 0.05 * act);
        ctx.stroke();
        ctx.setLineDash([70 + (i % 3) * 30, L.dash]);
        ctx.lineDashOffset = -t * (40 + L.speed * 120) * (0.4 + act * 0.6) - i * 90;
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = colour(0.16 + 0.3 * act);
        ctx.stroke();
      }
    }
    function loop(now) { draw(now); if (visible && !reduced) raf = requestAnimationFrame(loop); }
    function start() { cancelAnimationFrame(raf); if (reduced) { tone = comfortTone.heat; act = comfortTone.active; draw(t0 + 4000); } else raf = requestAnimationFrame(loop); }
    size(); start();
    window.addEventListener('resize', function () { size(); start(); });
    if (reduced) comfortTone.redraw = function () { tone = comfortTone.heat; act = comfortTone.active; draw(t0 + 4000); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) start(); else cancelAnimationFrame(raf);
      }).observe(cv);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden && visible) start(); });
  })();

  /* ================= scheduler ================= */
  var SERVICES = [
    { id: 'ac', ico: 'snow', name: 'AC repair', sub: 'Not cooling, leaking or noisy', trade: 'hvac' },
    { id: 'heat', ico: 'flame', name: 'Heating repair', sub: 'Heat pump or furnace', trade: 'hvac' },
    { id: 'tuneup', ico: 'wrench', name: 'Maintenance tune-up', sub: 'Seasonal check and clean', trade: 'hvac' },
    { id: 'energy', ico: 'meter', name: 'Efficiency check', sub: 'High bills, duct testing', trade: 'hvac' },
    { id: 'plumbing', ico: 'pipe', name: 'Plumbing repair', sub: 'Leaks, drains, fixtures', trade: 'plumb' },
    { id: 'wh', ico: 'drop', name: 'Water heater', sub: 'Repair, flush or replace', trade: 'plumb' },
    { id: 'leak', ico: 'home', name: 'Leak detection', sub: 'Hidden and slab leaks', trade: 'plumb' },
    { id: 'member', ico: 'shield', name: 'Membership setup visit', sub: 'First tune-up on your plan', trade: 'hvac' }
  ];
  var WINDOWS = [['8:00', '10:00 am', 8], ['10:00', '12:00 pm', 10], ['12:00', '2:00 pm', 12], ['2:00', '4:00 pm', 14], ['4:00', '6:00 pm', 16]];
  var TECHS = {
    hvac: { name: 'Marcus T.', init: 'MT', role: 'Lead HVAC technician, 11 years with Clearwell' },
    plumb: { name: 'Dana R.', init: 'DR', role: 'Licensed plumber, leak detection specialist' }
  };
  var bookWith;
  (function () {
    var root = $('#sched'), state = { step: 1, service: null, day: null, win: null };
    var stepsEl = $$('#sched-steps li'), back = $('#sched-back'), form = $('#sched-form');
    var svcWrap = $('#sched-services'), daysWrap = $('#sched-days'), winWrap = $('#sched-windows');
    var note = $('#sched-prefill');

    svcWrap.innerHTML = SERVICES.map(function (s) {
      return '<button type="button" class="opt" role="radio" aria-checked="false" data-id="' + s.id + '"><span class="ico">' + icon(s.ico) + '</span><span><b>' + s.name + '</b><small>' + s.sub + '</small></span></button>';
    }).join('');

    var today = new Date(); today.setHours(0, 0, 0, 0);
    var days = [];
    for (var i = 1; days.length < 12; i++) {
      var d = addDays(today, i);
      if (d.getDay() === 0) continue;
      var slots = WINDOWS.map(function (w, wi) {
        if (d.getDay() === 6 && wi > 1) return false;
        return ((d.getDate() * 31 + d.getMonth() * 7 + wi * 13) % 4) !== 0;
      });
      days.push({ date: d, slots: slots, open: slots.filter(Boolean).length });
    }
    $('#sched-month').textContent = 'The next two weeks, starting ' + fmtDate(days[0].date) + '. Closed Sundays, short hours Saturday.';
    daysWrap.innerHTML = days.map(function (d, idx) {
      var full = d.open === 0;
      return '<button type="button" class="day" role="radio" aria-checked="false" data-i="' + idx + '"' + (full ? ' disabled' : '') +
        ' aria-label="' + fmtDate(d.date) + ', ' + (full ? 'fully booked' : d.open + ' windows open') + '">' +
        '<span class="dow">' + d.date.toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + d.date.toLocaleDateString('en-US', { month: 'short' }) + '</span>' +
        '<span class="num">' + d.date.getDate() + '</span>' +
        '<span class="left' + (d.open <= 2 && !full ? ' few' : '') + '">' + (full ? 'Full' : d.open + ' open') + '</span></button>';
    }).join('');

    function svc() { return SERVICES.filter(function (s) { return s.id === state.service; })[0]; }
    function go(n, focus) {
      state.step = n;
      $$('.sched-step', root).forEach(function (el) { el.hidden = +el.getAttribute('data-step') !== n; });
      stepsEl.forEach(function (li) {
        var s = +li.getAttribute('data-s');
        if (s === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
        li.classList.toggle('done', s < n);
      });
      back.hidden = n === 1 || n === 5;
      if (n === 3) renderWindows();
      if (n === 4) $('#sched-summary').textContent = svc().name + ', ' + fmtDate(days[state.day].date) + ', arriving ' + winLabel(state.win) + '.';
      if (focus !== false) {
        var h = $('.sched-step[data-step="' + n + '"] h3', root) || $('#sched-confirm');
        if (h) h.focus({ preventScroll: true });
        var top = root.getBoundingClientRect().top;
        if (top < 70 || top > window.innerHeight * 0.6) scrollToEl(root);
      }
    }
    function winLabel(i) { return WINDOWS[i][0] + ' to ' + WINDOWS[i][1]; }
    function renderWindows() {
      var d = days[state.day];
      $('#sched-daylabel').textContent = fmtDate(d.date) + '. Your technician texts when they are 20 minutes out.';
      winWrap.innerHTML = WINDOWS.map(function (w, i) {
        if (d.date.getDay() === 6 && i > 1) return '';
        var open = d.slots[i];
        return '<button type="button" class="win" role="radio" aria-checked="false" data-i="' + i + '"' + (open ? '' : ' disabled') + '><span>' + winLabel(i) + '</span><small>' + (open ? 'Available' : 'Booked') + '</small></button>';
      }).join('');
    }
    function pick(wrap, btn) {
      $$('[role="radio"]', wrap).forEach(function (b) { b.setAttribute('aria-checked', b === btn ? 'true' : 'false'); });
    }
    svcWrap.addEventListener('click', function (e) {
      var b = e.target.closest('.opt'); if (!b) return;
      state.service = b.getAttribute('data-id'); pick(svcWrap, b); go(2);
    });
    daysWrap.addEventListener('click', function (e) {
      var b = e.target.closest('.day'); if (!b || b.disabled) return;
      state.day = +b.getAttribute('data-i'); state.win = null; pick(daysWrap, b); go(3);
    });
    winWrap.addEventListener('click', function (e) {
      var b = e.target.closest('.win'); if (!b || b.disabled) return;
      state.win = +b.getAttribute('data-i'); pick(winWrap, b); go(4);
    });
    back.addEventListener('click', function () { go(state.step - 1); });

    wireLiveValidation(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var res = validateAll(form);
      if (!res.ok) { res.first.focus(); return; }
      busy($('button[type=submit]', form), 'Checking the schedule', confirm);
    });
    function confirm() {
      var s = svc(), d = days[state.day], tech = TECHS[s.trade];
      var f = form.elements, ref = 'CW-' + (10000 + Math.floor(Math.random() * 89999));
      var box = $('#sched-confirm');
      box.innerHTML =
        '<div class="confirm-head"><span class="done-ring">' + icon('check', 28) + '</span><div><h3>Appointment requested</h3><p>Demo confirmation ' + ref + '. Nothing was sent or saved.</p></div></div>' +
        '<div class="confirm-card"><dl class="confirm-rows">' +
        '<div><dt>Service</dt><dd>' + s.name + '</dd></div>' +
        '<div><dt>When</dt><dd>' + fmtDate(d.date) + ', ' + winLabel(state.win) + '</dd></div>' +
        '<div><dt>Where</dt><dd>' + esc(f.address.value.trim()) + ', ' + esc(f.city.value) + '</dd></div>' +
        '<div><dt>Contact</dt><dd>' + esc(f.name.value.trim()) + ', ' + esc(f.phone.value.trim()) + '</dd></div>' +
        '</dl><div class="tech"><span class="avatar" aria-hidden="true">' + tech.init + '</span><div><b>' + tech.name + ' is your technician</b><span>' + tech.role + '</span><br><span class="tag tag-dark">Sample technician</span></div></div></div>' +
        '<p class="confirm-next"><b>What happens next:</b> on a live site you would get a confirmation email at ' + esc(f.email.value.trim()) + ' within a minute, a reminder the evening before, and a text with ' + tech.name.split(' ')[0] + '\'s photo and live location when the truck is 20 minutes away.</p>' +
        '<div class="confirm-actions"><button type="button" class="btn btn-navy" id="sched-ics">' + icon('cal', 18) + 'Add to my calendar</button><button type="button" class="btn btn-quiet" id="sched-new">Book another visit</button></div>';
      $('#sched-ics').addEventListener('click', function () {
        var start = new Date(d.date); start.setHours(WINDOWS[state.win][2], 0, 0, 0);
        downloadIcs('Clearwell demo visit: ' + s.name, start, 120, 'Demo appointment from the Clearwell website concept. Technician ' + tech.name + '. Reference ' + ref + '.');
        this.innerHTML = icon('check', 18) + 'Calendar file downloaded';
      });
      $('#sched-new').addEventListener('click', reset);
      go(5);
    }
    function reset() {
      state.service = state.day = state.win = null;
      $$('[role="radio"]', root).forEach(function (b) { b.setAttribute('aria-checked', 'false'); });
      form.reset(); note.hidden = true;
      $$('[aria-invalid]', form).forEach(function (i) { fieldError(i, ''); });
      go(1);
    }

    bookWith = function (id, text, source) {
      if (state.step === 5) reset();
      var b = $('.opt[data-id="' + id + '"]', svcWrap);
      if (!b) return;
      state.service = id; pick(svcWrap, b);
      if (text) {
        $('#sc-notes').value = text;
        note.innerHTML = '<span><b>' + esc(source || 'Pre-filled') + ':</b> ' + esc(text) + '</span><button type="button">Clear</button>';
        note.hidden = false;
        $('button', note).addEventListener('click', function () { note.hidden = true; $('#sc-notes').value = ''; });
      } else { note.hidden = true; }
      go(state.day == null ? 2 : (state.win == null ? 3 : 4), false);
      scrollToEl($('#schedule'));
      setTimeout(function () { var h = $('.sched-step:not([hidden]) h3', root); if (h) h.focus({ preventScroll: true }); }, reduced ? 0 : 600);
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-book]'); if (!a) return;
      e.preventDefault();
      var plan = a.getAttribute('data-plan');
      if (plan) {
        var annual = $('[data-bill="annual"]').getAttribute('aria-pressed') === 'true';
        bookWith('member', 'Plan chosen: ' + plan + ', billed ' + (annual ? 'annually' : 'monthly') + '.', 'From the plans');
      } else bookWith(a.getAttribute('data-book'));
    });
    go(1, false);
  })();

  /* ================= Home Comfort Advisor ================= */
  (function () {
    var body = $('#adv-body'), prog = $('#adv-prog');
    var GAS = 'If you smell gas or see sparking, leave the home and call 911 or your utility first.';
    var B = {
      ac: {
        ico: 'snow', label: "My AC isn't cooling.",
        qs: [
          { q: 'What is the system doing right now?', o: [['warm', 'Running, but the air from the vents is warm'], ['dead', 'Nothing happens when I turn it on'], ['ice', 'There is ice on the copper lines or the outdoor unit'], ['water', 'Water is pooling around the indoor unit']] },
          { q: 'How warm is it inside?', o: [['ok', 'Under 80°. Uncomfortable but fine'], ['hot', '80 to 85°'], ['vhot', 'Above 85°, or someone elderly, very young or unwell is home']] },
          { q: 'When was the air filter last changed?', o: [['new', 'Within the last two months'], ['old', 'Longer ago than that'], ['unk', "I'm not sure"]] }
        ],
        result: function (a) {
          var r = { service: 'ac', self: [], we: [] };
          r.level = a[1] === 'vhot' ? 'today' : (a[0] === 'water' || a[0] === 'ice' || a[1] === 'hot') ? 'soon' : 'routine';
          if (a[0] === 'ice') {
            r.title = 'A frozen coil. Turn it off before it does damage.';
            r.self = ['Set the thermostat to Off and the fan to On so the ice can melt. Allow three to four hours.', 'Do not chip at the ice or run the system while it is frozen.'];
            r.we = ['Check the refrigerant charge and search for a leak with an electronic detector.', 'Measure airflow across the coil and inspect the blower.', 'Quote a leak repair against replacement if the coil has failed.'];
          } else if (a[0] === 'water') {
            r.title = 'Most likely a blocked condensate drain.';
            r.self = ['Switch the system off at the thermostat to stop more water forming.', 'Find the white PVC drain line outside. If it is not dripping while the AC runs, it is blocked.', 'Move anything stored near the air handler and towel up standing water.'];
            r.we = ['Clear the drain line with nitrogen or a wet vacuum and treat it for algae.', 'Test or fit a float switch that shuts the system off before the pan overflows.', 'Check the drain pan and ceiling below for damage.'];
          } else if (a[0] === 'dead') {
            r.title = 'No power to the system, or a safety switch has tripped.';
            r.self = ['Check the thermostat has power and is set to Cool. Replace its batteries if it has them.', 'Look at the breaker panel for a tripped AC or air handler breaker. Reset it once only.', 'Check the drain pan under the indoor unit. A full pan trips a float switch that shuts everything off.'];
            r.we = ['Test the capacitor, contactor and low-voltage circuit.', 'Find out why a breaker tripped before resetting it again.', 'Clear the condensate drain if the float switch was the cause.'];
          } else {
            r.title = 'Running without cooling usually means airflow or refrigerant.';
            r.self = ['Go outside. Is the fan on the outdoor unit spinning? If the unit hums but the fan is still, switch the system off.', 'Rinse grass clippings and cottonwood off the outdoor coil with a garden hose, gently, from the top down.'];
            r.we = ['Test the capacitor and compressor, the two most common summer failures.', 'Measure refrigerant pressures, superheat and subcooling.', 'Check the temperature split across the indoor coil.'];
          }
          if (a[2] !== 'new') r.self.unshift('Replace the air filter. A clogged filter alone can freeze a coil or halve the airflow.');
          if (a[1] === 'vhot') r.self.push('Close blinds, run ceiling fans, and move anyone vulnerable somewhere cooler while you wait.');
          r.note = 'AC not cooling: ' + this.qs[0].o.filter(function (o) { return o[0] === a[0]; })[0][1].toLowerCase() + '. Indoor temperature ' + (a[1] === 'ok' ? 'under 80' : a[1] === 'hot' ? '80 to 85' : 'above 85 or vulnerable person home') + '.';
          return r;
        }
      },
      wh: {
        ico: 'drop', label: "My water heater isn't working.",
        qs: [
          { q: 'What kind of water heater do you have?', o: [['gas', 'A tank, gas'], ['elec', 'A tank, electric'], ['tankless', 'Tankless'], ['unk', "I'm not sure"]] },
          { q: 'What is it doing?', o: [['none', 'No hot water at all'], ['short', 'Hot water runs out much faster than it used to'], ['leak', 'Water at the base of the heater'], ['noise', 'Rumbling or popping noises'], ['code', 'An error code on the display']] },
          { q: 'Roughly how old is it?', o: [['new', 'Under 8 years'], ['mid', '8 to 12 years'], ['old', 'Over 12 years'], ['unk', "I don't know"]] }
        ],
        result: function (a) {
          var r = { service: 'wh', self: [], we: [] };
          var gas = a[0] === 'gas' || a[0] === 'tankless' || a[0] === 'unk';
          r.level = a[1] === 'leak' ? 'today' : a[1] === 'none' || a[1] === 'code' ? 'soon' : 'routine';
          if (gas) r.safety = GAS;
          if (a[1] === 'leak') {
            r.title = 'A leaking tank will not fix itself. Shut it down now.';
            r.self = ['Close the cold water valve on the pipe entering the top of the heater.', a[0] === 'elec' ? 'Switch off the water heater breaker at the panel.' : 'Turn the gas control knob on the heater to Off. For electric units, switch off the breaker.', 'Check whether the water is coming from a fitting on top or from the tank itself. A fitting can be repaired. A tank cannot.'];
            r.we = ['Find the source: supply fitting, relief valve, drain valve or the tank shell.', 'Repair the fitting or valve if that is all it is.', 'If the tank has failed, quote a same-day replacement, tank or tankless.'];
          } else if (a[1] === 'none') {
            r.title = a[0] === 'elec' ? 'Likely a tripped breaker, a failed element or a thermostat.' : 'Likely the pilot, igniter or gas control.';
            r.self = a[0] === 'elec' ? ['Check the breaker panel. Reset a tripped water heater breaker once only.', 'Press the red reset button behind the upper access panel only if you are comfortable doing so with the breaker off.'] : ['Look through the sight glass for a pilot flame. Follow the lighting instructions on the tank label if it is out.', 'Check that the gas valve on the supply line is parallel with the pipe, which means open.'];
            r.we = ['Test elements and thermostats, or the thermocouple, igniter and gas valve.', 'Check the venting and combustion air on gas units.', 'Confirm the temperature is set to a safe 120°F.'];
          } else if (a[1] === 'code') {
            r.title = 'An error code tells us exactly where to look.';
            r.self = ['Write down the code and take a photo of the display.', 'Check that the gas and water valves under the unit are open and the inlet filter is not blocked.', 'Switch the unit off for 30 seconds and back on. If the code returns, leave it off.'];
            r.we = ['Read the fault history from the control board.', 'Descale the heat exchanger. Scale is behind most tankless error codes in hard-water areas.', 'Check gas pressure under load and clean the flame sensor.'];
          } else if (a[1] === 'noise') {
            r.title = 'Rumbling means sediment has built up in the tank.';
            r.self = ['It is not dangerous in the short term. The noise is water boiling under a layer of mineral scale.', 'Check the temperature dial is not set above 120°F.'];
            r.we = ['Flush the tank and check how much sediment comes out.', 'Inspect the anode rod, which protects the tank from rusting through.', 'Tell you plainly whether the tank has years left or months.'];
          } else {
            r.title = 'Running out fast points to a dip tube, an element or sediment.';
            r.self = ['Check whether it changed suddenly or slowly. Sudden suggests a failed lower element or dip tube.', 'Rule out a new showerhead, extra guests or a dripping hot tap.'];
            r.we = ['Test both heating elements or the burner output.', 'Check the dip tube and flush sediment that is taking up tank volume.', 'Size a replacement or a tankless unit if the household has outgrown the tank.'];
          }
          if (a[2] === 'old') { r.we.push('At over 12 years, compare the repair cost with a new unit before spending money on this one.'); if (r.level === 'routine') r.level = 'soon'; }
          r.note = 'Water heater (' + (a[0] === 'unk' ? 'type unknown' : a[0] === 'elec' ? 'electric tank' : a[0] === 'gas' ? 'gas tank' : 'tankless') + '): ' + this.qs[1].o.filter(function (o) { return o[0] === a[1]; })[0][1].toLowerCase() + '. Age: ' + this.qs[2].o.filter(function (o) { return o[0] === a[2]; })[0][1].toLowerCase() + '.';
          return r;
        }
      },
      bill: {
        ico: 'meter', label: 'My energy bill is too high.',
        qs: [
          { q: 'Which bill jumped?', o: [['summer', 'Electric, in the summer'], ['winter', 'Electric or gas, in the winter'], ['water', 'Water'], ['all', 'Electric, all year round']] },
          { q: 'How old is your heating and cooling system?', o: [['new', 'Under 10 years'], ['mid', '10 to 15 years'], ['old', 'Over 15 years'], ['unk', "I don't know"]] },
          { q: 'Have you noticed any of these?', o: [['rooms', 'Some rooms are much warmer or cooler than others'], ['runs', 'The system seems to run constantly'], ['humid', 'The house feels sticky even when it is cool'], ['none', 'None of these']] }
        ],
        result: function (a) {
          var r = { service: a[0] === 'water' ? 'leak' : 'energy', level: 'routine', self: [], we: [] };
          if (a[0] === 'water') {
            r.title = 'A water bill that jumps is a leak until proven otherwise.';
            r.self = ['Turn off every tap and appliance, then watch the water meter for ten minutes. Any movement means a leak.', 'Put a few drops of food colouring in each toilet tank. Colour in the bowl after 15 minutes means a worn flapper.', 'Walk the yard between the meter and the house looking for a soft, green or wet strip.'];
            r.we = ['Pressure test the supply lines and isolate the leak to the house or the yard line.', 'Use acoustic and thermal equipment to locate a slab leak without opening the floor.', 'Check the pressure regulator. High pressure wastes water at every fixture.'];
            r.level = 'soon';
          } else {
            r.title = a[0] === 'winter' ? 'In winter, the usual suspect is backup heat running too often.' : 'High cooling bills come from lost airflow, lost refrigerant or leaky ducts.';
            r.self = ['Replace the air filter and make sure no supply or return vents are blocked by furniture.', a[0] === 'winter' ? 'Watch the thermostat for an "Aux" or "Emergency heat" indicator. If it is on during mild weather, something is wrong.' : 'Hose off the outdoor coil and trim plants back two feet on every side.', 'Check the attic hatch and any visible duct joints for gaps you can feel air through.'];
            r.we = ['Run a full tune-up: refrigerant charge, coil condition, capacitor health and amp draw.', 'Measure duct leakage and static pressure. Leaky attic ducts are common in older Montgomery homes.', a[0] === 'winter' ? 'Check the heat pump defrost cycle and the outdoor thermostat that controls the heat strips.' : 'Check that the system is removing humidity, not just lowering temperature.'];
            if (a[2] === 'rooms') r.we.push('Balance the dampers and look for a crushed or disconnected duct run to the problem rooms.');
            if (a[2] === 'humid') r.we.push('Check blower speed and coil temperature. An oversized or fast-running system cools without drying the air.');
            if (a[1] === 'old') r.we.push('Show you what a current SEER2 system would use, so you can weigh repair against replacement with real numbers.');
          }
          r.note = 'High bill (' + this.qs[0].o.filter(function (o) { return o[0] === a[0]; })[0][1].toLowerCase() + '). System age: ' + this.qs[1].o.filter(function (o) { return o[0] === a[1]; })[0][1].toLowerCase() + '. Noticed: ' + this.qs[2].o.filter(function (o) { return o[0] === a[2]; })[0][1].toLowerCase() + '.';
          return r;
        }
      },
      leak: {
        ico: 'pipe', label: 'I have a plumbing leak.',
        qs: [
          { q: 'Where is the water?', o: [['fixture', 'Under a sink or at a toilet or tap'], ['ceiling', 'A stain or drip from a ceiling or wall'], ['slab', 'A warm or damp spot on the floor, or the sound of running water'], ['yard', 'Outside, in the yard or at the meter'], ['burst', 'A pipe is actively spraying or pouring']] },
          { q: 'Have you been able to stop the water?', o: [['fix', 'Yes, I closed the valve at the fixture'], ['main', 'Yes, I shut off the main'], ['no', "No, it's still running"], ['where', "I don't know where the shutoff is"]] },
          { q: 'Is water anywhere near outlets, light fittings or the electrical panel?', o: [['yes', 'Yes'], ['no', 'No'], ['unk', "I can't tell"]] }
        ],
        result: function (a) {
          var r = { service: a[0] === 'slab' || a[0] === 'yard' || a[0] === 'ceiling' ? 'leak' : 'plumbing', self: [], we: [] };
          var running = a[1] === 'no' || a[1] === 'where';
          r.level = (a[0] === 'burst' || a[2] === 'yes' || (running && a[0] !== 'yard' && a[0] !== 'fixture')) ? 'today' : (a[0] === 'fixture' && !running) ? 'routine' : 'soon';
          if (a[2] !== 'no') r.safety = 'Water near electricity is dangerous. Do not touch wet outlets, switches or the panel. If you see sparking, leave the home and call 911 or your utility first.';
          if (running) r.self.push('Shut off the main. It is usually in the meter box by the street, under a round or rectangular lid, or where the line enters the house. Turn the valve a quarter turn so the handle sits across the pipe.');
          if (a[0] === 'burst') {
            r.title = 'Stop the water first. Then call.';
            r.self.push('Open a tap on the lowest floor to drain pressure from the lines.', 'Move rugs, electronics and furniture, and take photos for your insurer before cleaning up.');
            r.we = ['Arrive with repair fittings for copper, PEX, CPVC and galvanized pipe.', 'Cut out and replace the failed section and pressure test the repair.', 'Check the pressure regulator. Bursts are often the first sign pressure is too high.'];
          } else if (a[0] === 'slab') {
            r.title = 'These are the classic signs of a slab leak.';
            r.self.push('Confirm it at the meter: with every tap closed, the dial should not move.', 'If the warm spot is on a hot line, turn off the water heater to stop it running constantly.');
            r.we = ['Locate the leak under the concrete with acoustic listening and thermal imaging.', 'Price both options: open one small section of slab, or reroute the line overhead.', 'Check the rest of the system. One slab leak in old copper often means more to come.'];
          } else if (a[0] === 'ceiling') {
            r.title = 'Water travels. The stain is rarely directly under the leak.';
            r.self.push('Put a bucket under the drip and poke a small hole in a bulging ceiling to release water safely.', 'Note whether it only happens when a shower, toilet or the AC runs. That narrows it down fast.');
            r.we = ['Trace the source: supply line, drain, shower pan, roof or the AC condensate line.', 'Open the smallest section of drywall needed to make the repair.', 'Check for moisture left behind in the cavity.'];
          } else if (a[0] === 'yard') {
            r.title = 'Probably the service line between the meter and the house.';
            r.self.push('Check the meter with the house shutoff closed. If it still moves, the leak is in the yard line.', 'Keep people and pets away from any sinkhole or soft ground.');
            r.we = ['Locate the leak along the yard line electronically before digging.', 'Repair the section or replace the whole line if it is old polybutylene or galvanized.', 'Handle the utility locate request before any excavation.'];
          } else {
            r.title = 'A fixture leak. Contained, but worth fixing before the cabinet swells.';
            r.self.push('Close the small oval or round stop valve under the sink or behind the toilet, turning it clockwise.', 'Dry the area and put a pan underneath so you can see whether it is the supply line or the drain.');
            r.we = ['Replace the failed supply line, stop valve, trap or faucet cartridge.', 'Check the other stop valves in the house. They tend to fail at the same age.'];
          }
          r.note = 'Plumbing leak: ' + this.qs[0].o.filter(function (o) { return o[0] === a[0]; })[0][1].toLowerCase() + '. Water stopped: ' + this.qs[1].o.filter(function (o) { return o[0] === a[1]; })[0][1].toLowerCase() + '. Near electrical: ' + this.qs[2].o.filter(function (o) { return o[0] === a[2]; })[0][1].toLowerCase() + '.';
          return r;
        }
      }
    };
    var LEVELS = {
      today: ['Needs attention today', 'Call now rather than booking online. Members are dispatched first.'],
      soon: ['Book within a day or two', 'Not an emergency if you follow the steps below, but it will get worse.'],
      routine: ['Book when convenient', 'Safe to schedule at a time that suits you this week or next.']
    };
    var cur = null, answers = [];

    function home(focus) {
      cur = null; answers = []; prog.style.width = '0%';
      body.innerHTML = '<h3 class="adv-q" tabindex="-1">What brings you here today?</h3><div class="adv-problems">' +
        Object.keys(B).map(function (k) {
          return '<button type="button" class="adv-problem" data-b="' + k + '"><span class="ico">' + icon(B[k].ico, 26) + '</span><span>' + B[k].label + '</span>' + icon('arrow', 20) + '</button>';
        }).join('') + '</div><p class="adv-disclaimer">A triage guide for general direction. It is not a professional diagnosis and not a way to reach emergency help.</p>';
      if (focus) $('.adv-q', body).focus({ preventScroll: true });
    }
    function question() {
      var b = B[cur], i = answers.length, q = b.qs[i];
      prog.style.width = ((i + 1) / (b.qs.length + 1) * 100) + '%';
      body.innerHTML = '<p class="adv-step">' + esc(b.label) + ' Question ' + (i + 1) + ' of ' + b.qs.length + '</p><h3 class="adv-q" tabindex="-1">' + q.q + '</h3><div class="adv-opts">' +
        q.o.map(function (o) { return '<button type="button" class="adv-opt" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') +
        '</div><div class="adv-nav"><button type="button" class="btn btn-quiet" data-act="back">' + icon('back', 18) + 'Back</button></div>';
      $('.adv-q', body).focus({ preventScroll: true });
    }
    function result() {
      var b = B[cur], r = b.result(answers), L = LEVELS[r.level];
      var s = SERVICES.filter(function (x) { return x.id === r.service; })[0];
      prog.style.width = '100%';
      body.innerHTML = '<p class="adv-step">' + esc(b.label) + ' Our read on it</p><h3 class="adv-q" tabindex="-1">' + r.title + '</h3>' +
        (r.safety ? '<p class="adv-safety">' + icon('alert', 20) + '<span>' + r.safety + '</span></p>' : '') +
        '<div class="urgency" data-level="' + r.level + '"><b>' + L[0] + '</b><span>' + L[1] + '</span><div class="meter" aria-hidden="true"><i></i><i></i><i></i></div></div>' +
        '<div class="adv-cols" style="margin-top:18px"><div><h4>What you can safely check</h4><ul>' + r.self.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
        '<div class="we"><h4>What our technician would do</h4><ul>' + r.we.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>' +
        '<p class="adv-rec"><b>Recommended visit:</b> ' + s.name + '. Your answers go with the request so the technician arrives prepared.</p>' +
        '<div class="adv-nav">' +
        (r.level === 'today' ? '<a class="btn btn-alert" href="tel:+13345550119">' + icon('phone', 18) + 'Call ' + PHONE + '</a>' : '') +
        '<button type="button" class="btn btn-navy" data-act="book">' + icon('cal', 18) + 'Request this appointment</button>' +
        '<button type="button" class="btn btn-quiet" data-act="restart">Start over</button></div>' +
        '<p class="adv-disclaimer">This is triage guidance based on three answers. It is not a professional diagnosis and does not replace emergency services. Only do the checks you are comfortable with.</p>';
      body._res = r;
      $('.adv-q', body).focus({ preventScroll: true });
    }
    body.addEventListener('click', function (e) {
      var p = e.target.closest('.adv-problem'), o = e.target.closest('.adv-opt'), act = e.target.closest('[data-act]');
      if (p) { cur = p.getAttribute('data-b'); answers = []; question(); }
      else if (o) { answers.push(o.getAttribute('data-v')); if (answers.length < B[cur].qs.length) question(); else result(); }
      else if (act) {
        var a = act.getAttribute('data-act');
        if (a === 'back') { if (answers.length) { answers.pop(); question(); } else home(true); }
        if (a === 'restart') home(true);
        if (a === 'book') bookWith(body._res.service, body._res.note, 'From the Home Comfort Advisor');
      }
    });
    home(false);
  })();

  /* ================= air tabs + SEER ================= */
  $$('.sec-air [role="tablist"], .acct-tabs').forEach(function (l) { wireTabs(l); });
  (function () {
    var o = $('#seer-old'), n = $('#seer-new');
    function upd() {
      var a = +o.value, b = +n.value;
      // SEER2 runs about 4.5% lower than SEER for the same equipment
      var newAsSeer = b / 0.955, save = Math.max(0, 1 - a / newAsSeer), pct = Math.round(save * 100);
      $('#seer-old-out').textContent = a + ' SEER';
      $('#seer-new-out').textContent = b.toFixed(1) + ' SEER2';
      $('#seer-pct').textContent = pct > 0 ? 'About ' + pct + '% less' : 'No meaningful change in';
      $('#seer-usd').textContent = pct > 0 ? 'On a $180 summer cooling bill that is near $' + Math.round(180 * save) + ' a month.' : 'These two ratings are about the same.';
      $('#seer-bar-new').style.width = Math.max(8, 100 - pct) + '%';
    }
    o.addEventListener('input', upd); n.addEventListener('input', upd); upd();
  })();

  /* ================= emergency form ================= */
  (function () {
    var form = $('#em-form'), live = $('#em-live'), done = $('#em-done'), issueErr = $('#em-issue-err');
    wireLiveValidation(form);
    form.addEventListener('change', function (e) { if (e.target.name === 'em-issue') issueErr.hidden = true; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var issue = $('input[name="em-issue"]:checked', form);
      issueErr.hidden = !!issue;
      var res = validateAll(form);
      if (!issue) { $('input[name="em-issue"]', form).focus(); return; }
      if (!res.ok) { res.first.focus(); return; }
      busy($('button[type=submit]', form), 'Paging the dispatcher', function () {
        $('#em-done-txt').textContent = issue.value + ' in ' + form.elements.zip.value + '. On a live site the dispatcher would call ' + form.elements.phone.value.trim() + ' within about 10 minutes and give you an arrival time. If it gets worse before then, call ' + PHONE + '.';
        live.hidden = true; done.hidden = false; done.focus();
      });
    });
    $('#em-again').addEventListener('click', function () { form.reset(); done.hidden = true; live.hidden = false; $('input[name="em-issue"]', form).focus(); });
  })();

  /* ================= comfort checklist ================= */
  (function () {
    var G = [
      { name: 'Air', ico: 'wind', items: [
        ['Air filter changed in the last 60 days', '', 12, 'Change the air filter. In a humid Alabama summer a one-inch filter lasts about 60 days, less with pets.'],
        ['Heating and cooling tuned up in the last 12 months', '', 14, 'Book a tune-up. A yearly check keeps the manufacturer warranty valid and catches weak capacitors before July.'],
        ['Condensate drain line flushed this year', 'The white PVC pipe that drips outside', 10, 'Have the condensate drain flushed. A cup of algae in that line is the most common summer shutdown we see.'],
        ['Outdoor unit clear of plants and debris, two feet all round', '', 8, 'Trim back shrubs and hose off the outdoor coil so the unit can reject heat.'],
        ['Every room holds within a few degrees of the thermostat', '', 10, 'Ask for a duct and airflow check. Uneven rooms usually mean leaks or poor balancing, not a weak unit.']
      ] },
      { name: 'Water', ico: 'drop', items: [
        ['Water heater flushed in the last 12 months', '', 10, 'Flush the water heater. Sediment makes it noisy, slow and expensive to run.'],
        ['I know where the main water shutoff is, and it turns', '', 12, 'Find and test your main shutoff today. In a burst pipe it is the difference between a mop and a claim.'],
        ['No dripping taps, running toilets or damp cabinet floors', '', 8, 'Fix the small leaks. A running toilet can waste 200 gallons a day.'],
        ['Water pressure tested at 80 psi or lower', '', 6, 'Have the pressure tested. High pressure quietly wears out supply lines, valves and appliances.']
      ] },
      { name: 'Safety', ico: 'shield', items: [
        ['Carbon monoxide alarm on every floor with gas appliances', '', 10, 'Fit a carbon monoxide alarm near bedrooms if you have a gas furnace, water heater or range.']
      ] }
    ];
    var wrap = $('#check-groups'), n = 0;
    wrap.innerHTML = G.map(function (g) {
      return '<div class="check-group"><h3>' + icon(g.ico, 20) + g.name + '</h3>' + g.items.map(function (it) {
        var id = 'ck-' + (n++);
        return '<label class="check" for="' + id + '"><input type="checkbox" id="' + id + '" data-w="' + it[2] + '" data-tip="' + esc(it[3]) + '"><span class="box">' + icon('check', 18) + '</span><span class="txt">' + it[0] + (it[1] ? '<small>' + it[1] + '</small>' : '') + '</span></label>';
      }).join('') + '</div>';
    }).join('');
    var boxes = $$('input', wrap);
    function upd() {
      var score = 0, missing = [];
      boxes.forEach(function (b) { if (b.checked) score += +b.getAttribute('data-w'); else missing.push(b); });
      $('#score-num').textContent = score;
      var ring = $('#ring-val');
      ring.setAttribute('stroke-dasharray', score + ' 100');
      ring.style.opacity = score ? 1 : 0;
      ring.style.stroke = score >= 80 ? '#6BE3A8' : score >= 45 ? '#5CC8FF' : '#FFB070';
      var done = boxes.length - missing.length;
      $('#score-label').textContent = done === 0 ? 'Start ticking to see your score.' : score === 100 ? 'Everything is covered. Keep it up.' : score >= 80 ? 'In good shape, with a little to tidy up.' : score >= 45 ? 'A decent start. A few gaps to close.' : 'Several things are overdue.';
      missing.sort(function (a, b) { return b.getAttribute('data-w') - a.getAttribute('data-w'); });
      var tips = missing.slice(0, 3).map(function (b) { return '<li><span>' + b.getAttribute('data-tip') + '</span></li>'; });
      if (!tips.length) tips = ['<li><span>Nothing overdue. A membership plan keeps it that way without you tracking dates.</span></li>'];
      $('#score-tips').innerHTML = tips.join('');
    }
    wrap.addEventListener('change', upd); upd();
  })();

  /* ================= plans ================= */
  (function () {
    var btns = $$('[data-bill]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var annual = b.getAttribute('data-bill') === 'annual';
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $$('.plan').forEach(function (p) {
          var amt = $('.amt', p), note = $('.price-note', p);
          amt.textContent = '$' + amt.getAttribute(annual ? 'data-a' : 'data-m');
          $('.per', p).textContent = annual ? '/year' : '/month';
          note.textContent = note.getAttribute(annual ? 'data-note-a' : 'data-note-m');
        });
      });
    });
  })();

  /* ================= seasonal ================= */
  (function () {
    var S = {
      Spring: { when: 'March to May', line: 'Get ahead of the first 90-degree day.', items: [
        ['snow', 'Cooling tune-up', 'Refrigerant charge, capacitor test, coil cleaning and a temperature-split reading before the system is under load.', 1],
        ['wind', 'Flush the condensate drain', 'Pollen and algae build up over winter. Clearing the line now prevents a ceiling stain in June.', 1],
        ['home', 'Change the filter and open every vent', 'Closed vents raise duct pressure and make leaks worse.', 0],
        ['drop', 'Check outdoor taps for freeze damage', 'Run each hose bibb and look inside for drips on the wall behind it.', 0]] },
      Summer: { when: 'June to August', line: 'Humidity is the enemy. Keep air and water moving.', items: [
        ['home', 'Change the filter every 30 to 60 days', 'The system runs for most of the day now, so filters load up twice as fast.', 0],
        ['wind', 'Watch the drain line', 'It should drip steadily outside while the AC runs. If it stops, call before the pan overflows.', 0],
        ['meter', 'Mid-season efficiency check', 'If the bill is climbing faster than the temperature, we measure charge and duct leakage.', 1],
        ['drop', 'Water heater flush', 'Warm incoming water makes summer the easiest time to drain and flush the tank.', 1]] },
      Fall: { when: 'September to November', line: 'A short window to get the heat ready.', items: [
        ['flame', 'Heating tune-up', 'Heat pump defrost test, heat strip amp draw, or burner and carbon monoxide check on a gas furnace.', 1],
        ['shield', 'Test carbon monoxide alarms', 'Replace batteries, and replace any alarm older than seven years.', 0],
        ['pipe', 'Insulate exposed pipes', 'Crawl space, attic and garage lines are the ones that freeze in a January cold snap.', 0],
        ['wrench', 'Check the water heater anode', 'A worn anode rod is cheap to replace. A rusted tank is not.', 1]] },
      Winter: { when: 'December to February', line: 'Mild most days, with the odd hard freeze.', items: [
        ['pipe', 'Know your freeze plan', 'On nights below 25°F, open sink cabinets on outside walls and let the far tap drip.', 0],
        ['flame', 'Watch for backup heat', 'If "Aux heat" shows on a mild day, the heat pump needs attention before the next bill.', 0],
        ['home', 'Change the filter', 'Heating season is shorter here, but the filter still needs replacing every 60 days.', 0],
        ['drop', 'Plumbing inspection and pressure test', 'The quiet season is the best time to find slow leaks and failing shutoff valves.', 1]] }
    };
    var names = ['Spring', 'Summer', 'Fall', 'Winter'];
    var m = new Date().getMonth();
    var now = m <= 1 || m === 11 ? 'Winter' : m <= 4 ? 'Spring' : m <= 7 ? 'Summer' : 'Fall';
    var tabs = $('#season-tabs'), bodyEl = $('#season-body');
    tabs.innerHTML = names.map(function (n) {
      return '<button role="tab" type="button" id="st-' + n + '" aria-controls="season-body" aria-selected="' + (n === now) + '"' + (n === now ? '' : ' tabindex="-1"') + ' data-s="' + n + '">' + n + (n === now ? ' <span class="now">Now</span>' : '') + '</button>';
    }).join('');
    function show(tab) {
      var k = tab.getAttribute('data-s'), s = S[k];
      bodyEl.setAttribute('aria-labelledby', tab.id);
      bodyEl.innerHTML = '<div class="season-body-head"><h3>' + s.line + '</h3><span>' + s.when + '</span></div><ul class="season-list">' +
        s.items.map(function (it) {
          return '<li><span class="ico">' + icon(it[0]) + '</span><div><b>' + it[1] + '</b><p>' + it[2] + '</p><span class="who' + (it[3] ? ' pro' : '') + '">' + (it[3] ? 'A Clearwell visit' : 'Do it yourself') + '</span></div></li>';
        }).join('') + '</ul>';
    }
    wireTabs(tabs, show);
    show($('#st-' + now));
    var pre = $('#remind-seasons input[value="' + names[(names.indexOf(now) + 1) % 4] + '"]');
    if (pre) pre.checked = true;

    var form = $('#remind-form'), live = $('#remind-live'), done = $('#remind-done'), sErr = $('#remind-seasons-err');
    wireLiveValidation(form);
    form.addEventListener('change', function (e) { if (e.target.name === 'rs') sErr.hidden = true; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var picked = $$('input[name="rs"]:checked', form).map(function (i) { return i.value; });
      sErr.hidden = picked.length > 0;
      var res = validateAll(form);
      if (!picked.length) { $('input[name="rs"]', form).focus(); return; }
      if (!res.ok) { res.first.focus(); return; }
      busy($('button[type=submit]', form), 'Setting reminders', function () {
        var list = picked.length > 1 ? picked.slice(0, -1).join(', ') + ' and ' + picked[picked.length - 1] : picked[0];
        $('#remind-done-txt').textContent = 'On a live site, ' + form.elements.email.value.trim() + ' would get one checklist email at the start of ' + list + ', with a link to book the visit that is due.';
        live.hidden = true; done.hidden = false; done.focus();
      });
    });
    $('#remind-again').addEventListener('click', function () { done.hidden = true; live.hidden = false; $('#remind-email').focus(); });
  })();

  /* ================= My Clearwell account preview ================= */
  (function () {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var short = { month: 'short', day: 'numeric', year: 'numeric' };
    function ago(days) { return fmtDate(addDays(today, -days), short); }
    function life(label, pct, watch) {
      return '<div class="life"><span><i style="font-style:normal">' + label + '</i><i style="font-style:normal">' + pct + '%</i></span><div class="bar' + (watch ? ' watch' : '') + '"><i style="width:' + pct + '%"></i></div></div>';
    }
    $('#ap-equip').innerHTML = '<div class="equip-grid">' +
      '<article class="equip"><div class="equip-top"><span class="ico">' + icon('snow') + '</span><span class="status">Healthy</span></div><h3>Heat pump, 3 ton</h3><p class="model">Outdoor unit, 16.2 SEER2 / 8.1 HSPF2</p><dl><div><dt>Installed</dt><dd>Apr 2021</dd></div><div><dt>Parts warranty</dt><dd>To Apr 2031</dd></div><div><dt>Refrigerant</dt><dd>R-410A</dd></div><div><dt>Last service</dt><dd>' + ago(64) + '</dd></div></dl>' + life('Expected life used', 34) + '</article>' +
      '<article class="equip"><div class="equip-top"><span class="ico">' + icon('wind') + '</span><span class="status watch">Filter due soon</span></div><h3>Air handler</h3><p class="model">Attic, variable-speed blower, 10 kW heat strips</p><dl><div><dt>Installed</dt><dd>Apr 2021</dd></div><div><dt>Filter size</dt><dd>20 x 25 x 4</dd></div><div><dt>Float switch</dt><dd>Fitted</dd></div><div><dt>Drain flushed</dt><dd>' + ago(64) + '</dd></div></dl>' + life('Filter life used', 82, true) + '</article>' +
      '<article class="equip"><div class="equip-top"><span class="ico">' + icon('drop') + '</span><span class="status">Healthy</span></div><h3>Tankless water heater</h3><p class="model">Garage wall, natural gas, 199,000 BTU</p><dl><div><dt>Installed</dt><dd>Sep 2023</dd></div><div><dt>Heat exchanger</dt><dd>To Sep 2035</dd></div><div><dt>Set to</dt><dd>120°F</dd></div><div><dt>Last descale</dt><dd>' + ago(201) + '</dd></div></dl>' + life('Time to next descale', 55) + '</article>' +
      '</div>';

    var H = [
      [64, 'Fall heating tune-up', 'Included', 'Marcus T.', ['Defrost cycle tested, 4 minutes 10 seconds', 'Heat strips drawing 41 amps, within range', 'Condensate drain flushed and treated', 'Noted: filter at 60%, replace before January']],
      [201, 'Tankless descale and service', 'Included', 'Dana R.', ['Heat exchanger flushed with descaling solution for 45 minutes', 'Inlet filter cleaned', 'Gas pressure 7.2 in. w.c. under full fire']],
      [247, 'Spring cooling tune-up', 'Included', 'Marcus T.', ['Subcooling 10°F, charge correct', 'Run capacitor at 96% of rating', 'Outdoor coil washed', 'Temperature split 19°F']],
      [388, 'Kitchen sink shutoff valves replaced', '$186.00', 'Dana R.', ['Two seized multi-turn stops replaced with quarter-turn valves', 'Braided supply lines replaced', 'Member discount of 15% applied']],
      [512, 'Refrigerant leak repair at service valve', '$412.00', 'Marcus T.', ['Leak found at Schrader core with electronic detector', 'Core replaced, system evacuated to 400 microns', 'Recharged by weight, 1.4 lb added', 'Covered by two-year repair guarantee']]
    ];
    $('#ap-hist').innerHTML = '<div class="hist">' + H.map(function (h, i) {
      return '<div class="hist-row"><button type="button" aria-expanded="false" aria-controls="hd-' + i + '"><span class="when">' + ago(h[0]) + '</span><span class="what">' + h[1] + '</span><span class="amt2">' + h[2] + '<i class="chev" aria-hidden="true"></i></span></button>' +
        '<div class="hist-detail" id="hd-' + i + '" hidden><ul>' + h[4].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><p class="techline">Technician: ' + h[3] + ' (sample)</p></div></div>';
    }).join('') + '</div>';
    $('#ap-hist').addEventListener('click', function (e) {
      var b = e.target.closest('.hist-row button'); if (!b) return;
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
    });

    var renew = addDays(today, 143);
    $('#ap-mem').innerHTML = '<div class="mem-grid"><div class="mem-card"><span class="tag tag-dark">Active member</span><h3 style="margin-top:12px">Comfort plan</h3><p>$24 a month. Renews ' + fmtDate(renew, short) + '.</p>' +
      '<div class="visits"><span><i style="font-style:normal">Visits used this year</i><i style="font-style:normal">2 of 3</i></span><div class="bar"><i style="width:66%"></i></div></div>' +
      '<div class="visit-actions"><a class="btn btn-ice" href="#plans">Compare plans</a></div></div>' +
      '<div class="acct-box"><h3>What it has saved you</h3><ul><li><span>Repair discount, 15%</span><b>$105.53</b></li><li><span>After-hours fees waived</span><b>$89.00</b></li><li><span>Tune-ups and descale included</span><b>$357.00</b></li><li><span>Plan cost so far this year</span><b>$168.00</b></li></ul><p class="fine">Sample figures for this preview.</p></div></div>';

    var visit = addDays(today, 9); if (visit.getDay() === 0) visit = addDays(visit, 1);
    var win = '10:00 to 12:00 pm', startHour = 10;
    function renderVisit(msg) {
      $('#ap-visit').innerHTML = '<div class="visit-grid"><div class="visit-main"><div class="visit-date"><div class="cal"><i>' + visit.toLocaleDateString('en-US', { month: 'short' }) + '</i><b>' + visit.getDate() + '</b></div><div><h3>Water heater flush and plumbing inspection</h3><p>' + fmtDate(visit) + ', arriving ' + win + '</p></div></div>' +
        '<div class="tech" style="border-radius:14px"><span class="avatar" aria-hidden="true">DR</span><div><b>Dana R.</b><span>Licensed plumber. She serviced this heater last time.</span><br><span class="tag tag-dark">Sample technician</span></div></div>' +
        '<div class="visit-actions"><button type="button" class="btn btn-navy" id="visit-ics">' + icon('cal', 18) + 'Add to my calendar</button><button type="button" class="btn btn-quiet" id="visit-move" aria-expanded="false" aria-controls="visit-resched">Reschedule</button></div>' +
        '<div class="resched" id="visit-resched" hidden><p>Pick another window that week</p><div class="chips chips-light">' +
        [[1, '8:00 to 10:00 am', 8], [1, '2:00 to 4:00 pm', 14], [2, '10:00 to 12:00 pm', 10]].map(function (o, i) {
          var d = addDays(visit, o[0]); if (d.getDay() === 0) d = addDays(d, 1);
          return '<label><input type="radio" name="resched" value="' + i + '" data-d="' + d.getTime() + '" data-w="' + o[1] + '" data-h="' + o[2] + '"><span>' + d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + o[1] + '</span></label>';
        }).join('') + '</div></div>' + (msg ? '<p class="toast" role="status">' + msg + '</p>' : '') + '</div>' +
        '<div class="acct-box"><h3>Before we arrive</h3><ul><li><span>Clear a path to the garage water heater</span></li><li><span>Secure pets</span></li><li><span>Hot water will be off for about 40 minutes</span></li></ul><p class="fine">Covered by your Comfort plan. Nothing to pay on the day.</p></div></div>';
    }
    renderVisit();
    $('#ap-visit').addEventListener('click', function (e) {
      if (e.target.closest('#visit-ics')) {
        var s = new Date(visit); s.setHours(startHour, 0, 0, 0);
        downloadIcs('Clearwell demo visit: water heater flush', s, 120, 'Demo appointment from the My Clearwell account preview.');
        e.target.closest('#visit-ics').innerHTML = icon('check', 18) + 'Calendar file downloaded';
      }
      var mv = e.target.closest('#visit-move');
      if (mv) {
        var open = mv.getAttribute('aria-expanded') !== 'true';
        mv.setAttribute('aria-expanded', open ? 'true' : 'false');
        $('#visit-resched').hidden = !open;
      }
    });
    $('#ap-visit').addEventListener('change', function (e) {
      if (e.target.name !== 'resched') return;
      visit = new Date(+e.target.getAttribute('data-d')); win = e.target.getAttribute('data-w'); startHour = +e.target.getAttribute('data-h');
      renderVisit('Moved to ' + fmtDate(visit) + ', ' + win + '. This is a preview, so the change lasts until you reload.');
      $('#visit-move').focus();
    });
    var foot = document.createElement('p');
    foot.className = 'acct-foot';
    foot.textContent = 'Account preview with fictional data. The full client portal has invoices, documents and messaging.';
    $('#acct').appendChild(foot);
  })();

  /* ================= service area ================= */
  (function () {
    var T = {
      montgomery: { n: 'Montgomery', x: 250, y: 262, eta: 'Usually same day', txt: 'Our main shop. Midtown, Cloverdale, Dalraida, East Montgomery and the Eastern Boulevard corridor.', zips: '36104 to 36117' },
      prattville: { n: 'Prattville', x: 96, y: 132, eta: 'Usually same day', txt: 'Second dispatch point, covering Prattville, Pine Level and the Cobbs Ford Road area.', zips: '36066, 36067' },
      millbrook: { n: 'Millbrook', x: 214, y: 62, eta: 'Same or next day', txt: 'Millbrook, Coosada and Elmore along the Highway 14 corridor.', zips: '36054' },
      wetumpka: { n: 'Wetumpka', x: 384, y: 96, eta: 'Next day for routine visits', txt: 'Wetumpka, Redland and the Lake Jordan side. Emergency calls are still same day.', zips: '36092, 36093' },
      pikeroad: { n: 'Pike Road', x: 404, y: 330, eta: 'Same or next day', txt: 'Pike Road, The Waters and the Vaughn Road and Chantilly Parkway growth areas.', zips: '36064' }
    };
    var pins = $('#map-pins'), routes = $('#map-routes'), info = $('#town-info'), btns = $$('#town-btns button');
    var hub = T.montgomery, ph = '', rh = '';
    Object.keys(T).forEach(function (k) {
      var t = T[k], left = t.x > 430;
      ph += '<g class="pin" data-town="' + k + '"><circle class="halo" cx="' + t.x + '" cy="' + t.y + '" r="26"/><circle class="dot" cx="' + t.x + '" cy="' + t.y + '" r="' + (k === 'montgomery' ? 10 : 7.5) + '"/><text x="' + (t.x + (left ? -16 : 16)) + '" y="' + (t.y + 5) + '"' + (left ? ' text-anchor="end"' : '') + '>' + t.n + '</text></g>';
      if (k !== 'montgomery') {
        var mx = (hub.x + t.x) / 2 + (t.y - hub.y) * 0.18, my = (hub.y + t.y) / 2 - (t.x - hub.x) * 0.18;
        rh += '<path class="route" data-town="' + k + '" d="M' + hub.x + ' ' + hub.y + 'Q' + mx.toFixed(0) + ' ' + my.toFixed(0) + ' ' + t.x + ' ' + t.y + '"/>';
      }
    });
    pins.innerHTML = ph; routes.innerHTML = rh;
    function sel(k) {
      var t = T[k];
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-town') === k ? 'true' : 'false'); });
      $$('.pin', pins).forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-town') === k || p.getAttribute('data-town') === 'montgomery'); });
      $$('.route', routes).forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-town') === k); });
      info.innerHTML = '<b>' + t.n + ': ' + t.eta.toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }) + '</b><p>' + t.txt + ' ZIP codes ' + t.zips + '.</p><span class="tag">Sample response times</span>';
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { sel(b.getAttribute('data-town')); }); });
    pins.addEventListener('click', function (e) { var p = e.target.closest('.pin'); if (p) sel(p.getAttribute('data-town')); });
    sel('montgomery');
  })();

  /* ================= sticky mobile CTA ================= */
  (function () {
    var bar = $('#sticky-cta'), seen = { hero: true, foot: false, sched: false };
    function upd() { bar.classList.toggle('show', !seen.hero && !seen.foot && !seen.sched); }
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target.id === 'hero-cta') seen.hero = en.isIntersecting || en.boundingClientRect.top > 0;
        else if (en.target.id === 'footer') seen.foot = en.isIntersecting;
        else seen.sched = en.isIntersecting;
      });
      upd();
    });
    io.observe($('#hero-cta')); io.observe($('#footer')); io.observe($('#sched'));
  })();
})();
