(function () {
  // mobile menu
  var mb = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    mb.textContent = open ? 'Close' : 'Menu';
  });

  // check-in status, in ranch time (Central)
  var st = document.querySelector('[data-status]');
  if (st) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var h = 0, m = 0;
      parts.forEach(function (p) { if (p.type === 'hour') h = +p.value % 24; if (p.type === 'minute') m = +p.value; });
      var now = h * 60 + m, a = [495, 600], b = [1050, 1140], msg, open = false;
      if (now >= a[0] && now < a[1]) { open = true; msg = 'Check-in is open now, until 10:00 AM.'; }
      else if (now >= b[0] && now < b[1]) { open = true; msg = 'Check-in is open now, until 7:00 PM.'; }
      else if (now < a[0]) msg = 'Closed right now. Check-in opens at 8:15 this morning.';
      else if (now < b[0]) msg = 'Closed right now. Check-in opens again at 5:30 PM.';
      else msg = 'Closed for the night. Check-in opens at 8:15 AM tomorrow.';
      st.classList.toggle('open', open);
      st.querySelector('[data-status-text]').textContent = msg;
    } catch (e) { /* leave the printed hours */ }
  }

  // expo countdown
  var cd = document.querySelector('[data-countdown]');
  if (cd) {
    var days = Math.ceil((new Date(cd.getAttribute('data-countdown') + 'T10:00:00-05:00') - new Date()) / 864e5);
    if (days > 1) cd.textContent = days + ' days to go.';
    else if (days === 1) cd.textContent = 'It is tomorrow.';
    else if (days === 0) cd.textContent = 'It is today.';
  }

  // price a stay
  var form = document.querySelector('[data-calc]');
  if (form) {
    var out = document.querySelector('[data-receipt]'), tot = document.querySelector('[data-total]'), call = document.querySelector('[data-call]');
    var money = function (n) { return '$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0); };
    var clamp = function (v, lo, hi) { v = parseFloat(v); if (isNaN(v)) v = lo; return Math.min(hi, Math.max(lo, v)); };
    var line = function (label, amount) {
      var d = document.createElement('div'); d.className = 'ln';
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label; dd.textContent = amount; d.appendChild(dt); d.appendChild(dd); return d;
    };
    var run = function () {
      var room = form.querySelector('input[name=room]:checked');
      var rate = +room.value, name = room.getAttribute('data-name');
      var nights = Math.round(clamp(form.nights.value, 1, 60)), dogs = Math.round(clamp(form.dogs.value, 1, 8));
      var total = rate * nights * dogs;
      out.textContent = '';
      out.appendChild(line(name + ', ' + nights + (nights === 1 ? ' night' : ' nights') + ' × ' + dogs + (dogs === 1 ? ' dog' : ' dogs'), money(total)));
      if (form.late.checked) { var l = 30 * dogs; total += l; out.appendChild(line('Afternoon pick-up, daycare that day', money(l))); }
      var miles = form.querySelector('[data-miles]');
      miles.hidden = !form.ride.checked;
      if (form.ride.checked) {
        var mi = clamp(form.miles.value, 0, 60), r = 10 + 0.6 * mi; total += r;
        out.appendChild(line('Ranch pick-up and drop-off, ' + mi + ' mi', money(r)));
      }
      tot.textContent = money(total);
    };
    form.addEventListener('input', run); form.addEventListener('change', run); run();
  }

  // litter tabs
  var tabs = document.querySelectorAll('[role=tab]');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (o) {
        var on = o === t; o.setAttribute('aria-selected', on ? 'true' : 'false');
        document.getElementById(o.getAttribute('aria-controls')).hidden = !on;
      });
    });
  });

  // photo viewer
  var lb = document.querySelector('dialog.lb');
  if (lb && lb.showModal) {
    var img = lb.querySelector('img'), set = [], at = 0;
    var show = function (i) { at = (i + set.length) % set.length; img.src = set[at].getAttribute('data-full'); img.alt = set[at].querySelector('img').alt; };
    document.querySelectorAll('.gal').forEach(function (g) {
      var btns = Array.prototype.slice.call(g.querySelectorAll('button'));
      btns.forEach(function (b, i) { b.addEventListener('click', function () { set = btns; show(i); lb.showModal(); }); });
    });
    lb.querySelector('[data-prev]').addEventListener('click', function () { show(at - 1); });
    lb.querySelector('[data-next]').addEventListener('click', function () { show(at + 1); });
    lb.querySelector('[data-close]').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  }
})();
