(function () {
  'use strict';

  /* ---------- Ceiling of signed dollar bills ---------- */
  var ceiling = document.getElementById('ceiling');
  var SIGS = ['Sláinte', 'Erin go bragh', 'Go Navy', 'Fly Navy', "P'cola", 'Kissed the moose', 'First timer',
    'Honeymoon', 'Happy 21st', 'Back again', 'Still thirsty', 'Est. 1977', 'Soup x4', 'Mom was right',
    'One more', 'Shift over', '3 Wakes', 'Class of 98', 'Gulf Coast', 'Hwy 98', 'Lucky', 'Cheers', 'I O U',
    'Pipes + drums', 'Ran the 5K', 'Date night', 'Wish you were here', 'Never left'];
  var INKS = ['', '', 'red', 'blk'];
  var KEY = 'mcg-signed-bills';

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function makeBill(x, r, opts) {
    var el = document.createElement('span');
    el.className = 'bill' + (opts.ink ? ' ' + opts.ink : '') + (opts.yours ? ' yours' : '');
    el.style.setProperty('--x', x + '%');
    el.style.setProperty('--r', r + 'deg');
    if (opts.y) el.style.setProperty('--y', opts.y + 'px');
    el.style.setProperty('--a', (opts.a || 10) + 'deg');
    el.style.setProperty('--d', (opts.d || 3) + 's');
    el.appendChild(document.createElement('i'));
    var b = document.createElement('b');
    b.textContent = opts.text || '';
    el.appendChild(b);
    return el;
  }

  function savedBills() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]').slice(-5); } catch (e) { return []; }
  }

  var lastW = 0;
  function buildCeiling() {
    if (!ceiling) return;
    var w = ceiling.clientWidth;
    if (Math.abs(w - lastW) < 40) return;
    lastW = w;
    ceiling.textContent = '';
    var rand = rng(1977);
    var small = w < 640;
    var rows = [
      { cls: 'back', gap: small ? 19 : 26 },
      { cls: 'mid', gap: small ? 25 : 34 },
      { cls: 'front', gap: small ? 32 : 44 }
    ];
    rows.forEach(function (row) {
      var layer = document.createElement('div');
      layer.className = 'bills ' + row.cls;
      var n = Math.ceil(w / row.gap) + 1;
      for (var i = 0; i < n; i++) {
        var x = (i / (n - 1)) * 100 + (rand() - .5) * (100 / n) * .7;
        var r = (rand() - .5) * 24;
        var y = -Math.round(rand() * (small ? 18 : 30));
        if (rand() < .07) continue; // a few gaps, so the rows behind show through
        layer.appendChild(makeBill(x.toFixed(2), r.toFixed(1), {
          y: y,
          text: SIGS[Math.floor(rand() * SIGS.length)],
          ink: INKS[Math.floor(rand() * INKS.length)],
          a: 6 + rand() * 12,
          d: 2.4 + rand() * 2.4
        }));
      }
      ceiling.appendChild(layer);
    });
    var front = ceiling.querySelector('.front');
    savedBills().forEach(function (name, i) { hangYours(front, name, i, false); });
  }

  function hangYours(front, name, i, fresh) {
    var spots = [50, 34, 66, 22, 78];
    var bill = makeBill(spots[i % spots.length], (i % 2 ? 5 : -4), { text: name, yours: true });
    if (!fresh) bill.style.animation = 'none';
    front.appendChild(bill);
  }

  if (ceiling) {
    buildCeiling();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(buildCeiling, 200); });
    ceiling.addEventListener('pointerover', function (e) {
      var bill = e.target.closest && e.target.closest('.front .bill');
      if (!bill || bill.classList.contains('swing')) return;
      bill.style.animation = '';
      bill.classList.add('swing');
      bill.addEventListener('animationend', function () {
        bill.classList.remove('swing');
        bill.style.animation = 'none';
      }, { once: true });
    });
  }

  var form = document.getElementById('sign');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('sign-name');
      var note = document.getElementById('sign-note');
      var name = input.value.replace(/\s+/g, ' ').trim().slice(0, 16);
      if (!name) { note.textContent = 'Write a name on it first.'; input.focus(); return; }
      var list = savedBills();
      list.push(name);
      list = list.slice(-5);
      try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (err) { /* private mode: still hang it */ }
      var front = ceiling.querySelector('.front');
      var mine = front.querySelectorAll('.yours');
      if (mine.length >= 5) mine[0].remove();
      hangYours(front, name, list.length - 1, true);
      input.value = '';
      note.textContent = 'Stapled, ' + name + '. The real one waits for you at the pub, with a card naming you an honorary Irishman.';
    });
  }

  /* ---------- Open now (Pensacola is on Central time) ---------- */
  function pensacolaNow() {
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric',
      month: 'numeric', day: 'numeric', hour12: false
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return {
      day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday),
      hour: Number(o.hour) % 24, minute: Number(o.minute), month: Number(o.month), date: Number(o.day)
    };
  }
  function isHoliday(n) {
    if (n.month === 12 && n.date === 25) return true;
    return n.month === 11 && n.day === 4 && n.date >= 22 && n.date <= 28; // fourth Thursday
  }
  function setStatus() {
    var n = pensacolaNow();
    var opens = n.day === 0 ? 10 : 11;
    var text, shut = false;
    if (n.hour < 2 && !isHoliday({ month: n.month, date: n.date - 1, day: (n.day + 6) % 7 })) {
      text = 'Open now in Pensacola until 2am';
    } else if (isHoliday(n)) {
      text = 'Closed today in Pensacola for the holiday'; shut = true;
    } else if (n.hour >= opens) {
      text = 'Open now in Pensacola until 2am';
    } else {
      text = 'Pensacola opens today at ' + opens + 'am'; shut = true;
    }
    ['status-hero', 'status-visit'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = text;
      el.classList.toggle('shut', shut);
      el.hidden = false;
    });
    var serviceDay = n.hour < 2 ? (n.day + 6) % 7 : n.day;
    document.querySelectorAll('.hours tr[data-days]').forEach(function (tr) {
      tr.classList.toggle('today', tr.getAttribute('data-days').split(',').indexOf(String(serviceDay)) > -1);
    });
  }
  try { setStatus(); } catch (e) { /* no Intl time zones: leave the status hidden */ }

  /* ---------- Beer flight key ---------- */
  var BEERS = [
    ['McGuire’s Seasonal Wheat', 'Wheat beer that changes with the season. 4% ABV.'],
    ['McGuire’s Old Fashioned Ale', 'House ale. 4% ABV.'],
    ['McGuire’s IPA', 'India pale ale. 6.5% ABV.'],
    ['McGuire’s Irish Red', 'Red ale. 5% ABV.'],
    ['McGuire’s Porter', 'Dark ale. 6% ABV.'],
    ['McGuire’s Irish Stout', 'The one the critics single out. Gayot: “The handcrafted beers, particularly the stouts, earn raves.”']
  ];
  var glasses = document.querySelectorAll('.glass');
  glasses.forEach(function (g) {
    g.addEventListener('click', function () {
      glasses.forEach(function (o) { o.setAttribute('aria-pressed', String(o === g)); });
      var beer = BEERS[Number(g.getAttribute('data-i'))];
      document.getElementById('pour-name').textContent = beer[0];
      document.getElementById('pour-text').textContent = beer[1];
    });
  });

  /* ---------- Phone menu ---------- */
  var btn = document.querySelector('.menu-btn');
  var drawer = document.getElementById('drawer');
  function setDrawer(open) {
    drawer.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }
  if (btn && drawer) {
    btn.addEventListener('click', function () { setDrawer(drawer.hidden); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) { setDrawer(false); btn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1100 && !drawer.hidden) setDrawer(false); });
  }

  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
