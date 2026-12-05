/* Halden & Rowe Custom Homes: demo concept by Williams Digital. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function init(name, fn) { try { fn(); } catch (e) { console.error('[halden-rowe] ' + name + ' failed', e); } }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* ---------- nav + mobile menu ---------- */
  init('nav', function () {
    var nav = $('#nav'), btn = $('#menuBtn'), menu = $('#menu'), label = $('.menu-btn-label', btn);
    var open = false, t;
    function solid() { nav.classList.toggle('is-solid', window.scrollY > 40 || open); }
    function setOpen(v) {
      open = v;
      clearTimeout(t);
      btn.setAttribute('aria-expanded', String(v));
      label.textContent = v ? 'Close' : 'Menu';
      document.body.classList.toggle('menu-open', v);
      if (v) {
        menu.hidden = false;
        void menu.offsetWidth;
        menu.classList.add('is-open');
      } else {
        menu.classList.remove('is-open');
        t = setTimeout(function () { menu.hidden = true; }, reduce ? 0 : 400);
      }
      solid();
    }
    btn.addEventListener('click', function () { setOpen(!open); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open) { setOpen(false); btn.focus(); }
      if (e.key === 'Tab' && open) {
        var f = [btn].concat($$('a', menu)), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', function () { if (open && window.innerWidth > 1180) setOpen(false); });
    window.addEventListener('scroll', solid, { passive: true });
    solid();
  });

  /* ---------- hero headline: split after concept.js has applied any edits ---------- */
  init('hero', function () {
    var h = $('#heroTitle'), hero = $('.hero');
    function split() {
      var text = h.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      h.setAttribute('aria-label', text);
      var lines = text.match(/[^.!?]+[.!?]*\s*/g) || [text];
      var i = 0;
      h.textContent = '';
      lines.forEach(function (line, li) {
        if (li) h.appendChild(document.createTextNode(' '));
        var ln = document.createElement('span');
        ln.className = 'ln';
        ln.setAttribute('aria-hidden', 'true');
        line.trim().split(' ').forEach(function (word, n) {
          if (n) ln.appendChild(document.createTextNode(' '));
          var w = document.createElement('span'), inner = document.createElement('span');
          w.className = 'w';
          inner.textContent = word;
          inner.style.setProperty('--i', i++);
          w.appendChild(inner);
          ln.appendChild(w);
        });
        h.appendChild(ln);
      });
      h.classList.add('is-split');
    }
    // concept.js rewrites the h1 as plain text when the dashboard edits it: split again when that happens
    document.addEventListener('wd:content', function () { if (!h.querySelector('.ln')) split(); });
    split();
    requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('is-in'); hero.classList.add('is-in'); }); });
  });

  /* ---------- reveals ---------- */
  init('reveals', function () {
    var els = $$('.rv, .wipe');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  });

  /* ---------- portfolio filter + lightbox ---------- */
  init('portfolio', function () {
    var items = $$('.pf'), chips = $$('.pf-filter .chip'), count = $('#pfCount');
    var names = { all: 'photographs', custom: 'custom home photographs', reno: 'renovation photographs', lake: 'lake home photographs' };
    function visible() { return items.filter(function (b) { return !b.hidden; }); }
    function apply(f) {
      var n = 0;
      items.forEach(function (b) {
        var show = f === 'all' || b.getAttribute('data-cat') === f;
        b.hidden = !show;
        b.classList.remove('is-enter');
        if (show) { b.style.setProperty('--n', n++); void b.offsetWidth; b.classList.add('is-enter'); }
      });
      chips.forEach(function (c) {
        var on = c.getAttribute('data-filter') === f;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
      });
      count.textContent = 'Showing ' + n + ' ' + names[f];
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.getAttribute('data-filter')); }); });

    var lb = $('#lb'), stage = $('#lbStage'), a = $('#lbA'), b = $('#lbB');
    var title = $('#lbTitle'), meta = $('#lbMeta'), cnt = $('#lbCount');
    var list = [], idx = 0, front = a, opener = null, token = 0;
    function show(i) {
      idx = (i + list.length) % list.length;
      var it = list[idx], img = $('img', it), next = front === a ? b : a, prev = front, my = ++token;
      title.textContent = it.getAttribute('data-title');
      meta.textContent = it.getAttribute('data-meta');
      cnt.textContent = (idx + 1) + ' of ' + list.length;
      function swap() {
        if (my !== token) return;
        next.alt = img.alt;
        next.classList.add('is-on');
        prev.classList.remove('is-on');
        front = next;
      }
      next.onload = swap;
      next.onerror = swap;
      next.src = img.getAttribute('src');
      if (next.complete && next.naturalWidth) swap();
    }
    function openAt(btn) {
      list = visible(); opener = btn;
      a.classList.remove('is-on'); b.classList.remove('is-on');
      if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
      document.body.classList.add('menu-open');
      show(list.indexOf(btn));
    }
    function close() {
      if (lb.open && typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open');
    }
    lb.addEventListener('close', function () {
      document.body.classList.remove('menu-open');
      if (opener) opener.focus();
    });
    items.forEach(function (it) { it.addEventListener('click', function () { openAt(it); }); });
    $('#lbPrev').addEventListener('click', function () { show(idx - 1); });
    $('#lbNext').addEventListener('click', function () { show(idx + 1); });
    $('#lbClose').addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === stage) close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
    });
    a.draggable = false; b.draggable = false;
    var sx = null, sy = 0;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    stage.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) show(idx + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener('pointercancel', function () { sx = null; });
  });

  /* ---------- process timeline: line draws with scroll ---------- */
  init('timeline', function () {
    var tl = $('#timeline'), fill = $('#tlFill'), steps = $$('.tl-step', tl), tick = false;
    function update() {
      tick = false;
      var vh = window.innerHeight, r = tl.getBoundingClientRect(), mark = vh * 0.62;
      var p = reduce ? 1 : clamp((mark - r.top - 12) / Math.max(1, r.height - 24), 0, 1);
      fill.style.setProperty('--p', p.toFixed(4));
      steps.forEach(function (s) {
        var past = reduce || s.getBoundingClientRect().top + 14 < mark;
        s.classList.toggle('is-past', past);
      });
    }
    function req() { if (!tick) { tick = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  });

  /* ---------- custom vs renovation tabs ---------- */
  init('paths', function () {
    var tabs = $$('.paths-tabs [role=tab]');
    function pick(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).classList.toggle('is-on', on);
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(tabs[(i + 1) % tabs.length], true); }
      });
    });
  });

  /* ---------- before / after ---------- */
  init('before-after', function () {
    var ba = $('#ba'), range = $('#baRange');
    function set() { ba.style.setProperty('--pos', range.value + '%'); range.setAttribute('aria-valuetext', range.value + ' percent before, ' + (100 - range.value) + ' percent after'); }
    range.addEventListener('input', set);
    range.addEventListener('change', set);
    set();
  });

  /* ---------- floor plans ---------- */
  init('plans', function () {
    var plans = { main: $('#planMain'), upper: $('#planUpper') };
    var levelNames = { main: 'Main level, 4,310 sq ft', upper: 'Upper level, 2,140 sq ft' };
    var defaults = { main: 'Great room', upper: 'Bunk room' };
    var chips = $('#planChips'), nameEl = $('#planRoom'), dimEl = $('#planDim'), noteEl = $('#planNote'), lvlEl = $('#planLevelName');
    var segs = $$('.seg button'), level = 'main';
    function rooms() { return $$('.room', plans[level]); }
    function select(room, viaChip) {
      rooms().forEach(function (r) { r.classList.toggle('is-on', r === room); r.setAttribute('aria-pressed', String(r === room)); });
      $$('button', chips).forEach(function (c) {
        var on = c.textContent === room.getAttribute('data-room');
        c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on));
      });
      nameEl.textContent = room.getAttribute('data-room');
      dimEl.textContent = room.getAttribute('data-dim');
      noteEl.textContent = room.getAttribute('data-note');
    }
    function build() {
      chips.textContent = '';
      rooms().forEach(function (r) {
        var c = document.createElement('button');
        c.type = 'button';
        c.textContent = r.getAttribute('data-room');
        c.setAttribute('aria-pressed', 'false');
        c.addEventListener('click', function () { select(r, true); });
        chips.appendChild(c);
      });
      lvlEl.textContent = levelNames[level];
      var d = rooms().filter(function (r) { return r.getAttribute('data-room') === defaults[level]; })[0] || rooms()[0];
      select(d);
    }
    Object.keys(plans).forEach(function (k) {
      $$('.room', plans[k]).forEach(function (r) {
        r.setAttribute('tabindex', '0');
        r.setAttribute('role', 'button');
        r.setAttribute('aria-pressed', 'false');
        r.setAttribute('aria-label', r.getAttribute('data-room') + ', ' + r.getAttribute('data-dim'));
        r.addEventListener('click', function () { select(r); });
        r.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) select(r); });
        r.addEventListener('focus', function () { select(r); });
        r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(r); } });
      });
    });
    segs.forEach(function (s) {
      s.addEventListener('click', function () {
        level = s.getAttribute('data-level');
        segs.forEach(function (x) { var on = x === s; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
        Object.keys(plans).forEach(function (k) { plans[k].toggleAttribute('hidden', k !== level); plans[k].classList.remove('is-swap'); });
        void plans[level].getBoundingClientRect();
        plans[level].classList.add('is-swap');
        build();
      });
    });
    build();
  });

  /* ---------- materials ---------- */
  init('materials', function () {
    var mats = $$('.mat'), detail = $('#matDetail');
    var out = { name: $('#matName'), origin: $('#matOrigin'), use: $('#matUse'), age: $('#matAge') };
    function pick(m) {
      mats.forEach(function (x) { var on = x === m; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      Object.keys(out).forEach(function (k) { out[k].textContent = m.getAttribute('data-' + k); });
      detail.classList.remove('is-swap'); void detail.offsetWidth; detail.classList.add('is-swap');
    }
    mats.forEach(function (m) { m.addEventListener('click', function () { pick(m); }); });
  });

  /* ---------- Design Your Dream Home ---------- */
  init('brief', function () {
    var panels = $$('.wz-panel'), stepsEl = $$('#wzSteps li');
    var back = $('#wzBack'), next = $('#wzNext'), hint = $('#wzHint'), nav = $('#wzNav');
    var sendRow = $('#wzSendRow'), send = $('#wzSend'), sent = $('#wzSent');
    var state, step;
    var hints = ['Choose one to continue', 'Choose one to continue', 'Choose at least one', 'Choose one to see your brief'];
    var times = {
      s: [['Design', '3 to 4 mo', 3.5], ['Selections', '2 mo', 2], ['Permits', '1 to 2 mo', 1.5], ['Construction', '10 to 12 mo', 11], '16 to 20 months'],
      m: [['Design', '4 mo', 4], ['Selections', '2 mo', 2], ['Permits', '2 mo', 2], ['Construction', '12 to 14 mo', 13], '18 to 22 months'],
      l: [['Design', '4 to 5 mo', 4.5], ['Selections', '2 to 3 mo', 2.5], ['Permits', '2 mo', 2], ['Construction', '14 to 17 mo', 15.5], '22 to 27 months'],
      xl: [['Design', '5 to 6 mo', 5.5], ['Selections', '3 mo', 3], ['Permits', '2 to 3 mo', 2.5], ['Construction', '18 to 22 mo', 20], '28 to 34 months']
    };
    var tier = { s: 1, m: 2, l: 3, xl: 4 };
    var openers = {
      'Warm modern': 'Warm modern lives or dies on its details: where timber meets glass, and how the roof edge is drawn.',
      'Modern pavilion': 'A pavilion is the least forgiving style to build, because there is no trim to hide behind.',
      'Shingle style': 'Shingle style is about porches and proportion, and it rewards a generous site.',
      'Classic revival': 'Classic revival depends on real materials at the right thickness: true plaster, true steel, true timber.',
      'Timber lake house': 'A timber lake house starts with the water: which way it faces, and how you get down to it.'
    };
    var priNotes = [
      ['Primary suite on the main level', 'A main-level primary suite shapes the whole footprint, so we would settle that before anything else.'],
      ['Ageing in place', 'Ageing in place is nearly free if it is drawn in from day one: step-free entries, wider doors, a future lift shaft stacked as closets.'],
      ['Indoor and outdoor living', 'For indoor and outdoor living we would walk your lot at four in the afternoon to see where the shade actually falls.'],
      ['A serious kitchen', 'A serious kitchen usually wants a scullery behind it, which we would rather plan now than squeeze in later.'],
      ['Pool and terrace', 'A pool changes grading, drainage and setbacks, so the site plan comes before the floor plan.'],
      ['Room for grandchildren', 'Room for grandchildren usually means a bunk room and a second laundry upstairs, well away from your bedroom.'],
      ['Guest or in-law quarters', 'Guest quarters work best with their own entrance and their own thermostat.'],
      ['Energy performance', 'Energy performance is decided in the wall section and the window schedule, long before any equipment is chosen.'],
      ['A quiet home office', 'A quiet office is an acoustic question first: where it sits relative to the kitchen and the garage.'],
      ['Wine room or bar', 'A wine room wants an interior wall and its own cooling, which is simple to plan and awkward to retrofit.'],
      ['Workshop or collector garage', 'A workshop or collector garage often sits best as its own building, which also quiets the house.'],
      ['Low maintenance', 'Low maintenance means choosing materials that weather rather than ones that need repainting.']
    ];

    function valid(s) {
      if (s === 0) return !!state.style;
      if (s === 1) return !!state.size;
      if (s === 2) return state.pri.length > 0;
      if (s === 3) return !!state.budget;
      return true;
    }
    function refreshNav() {
      back.hidden = step === 0;
      next.hidden = step === 4;
      hint.hidden = step === 4 || valid(step);
      hint.textContent = hints[step] || '';
      next.disabled = !valid(step);
      next.textContent = step === 3 ? 'See my brief' : 'Continue';
    }
    function go(s, focus) {
      step = s;
      panels.forEach(function (p, i) {
        p.hidden = i !== s;
        p.classList.remove('is-enter');
        if (i === s) { void p.offsetWidth; p.classList.add('is-enter'); }
      });
      stepsEl.forEach(function (li, i) {
        li.classList.toggle('is-on', i === s);
        li.classList.toggle('is-done', i < s);
        if (i === s) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      if (s === 4) render();
      refreshNav();
      if (focus) {
        var h = $('h3', panels[s]);
        if (h) h.focus({ preventScroll: true });
        var top = $('#wz').getBoundingClientRect().top;
        if (top < 70 || top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + top - 90, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    function radio(group, key, extra) {
      var btns = $$('[role=radio]', group);
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () {
          btns.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
          state[key] = b.getAttribute('data-val');
          if (extra) extra(b);
          refreshNav();
        });
        b.addEventListener('keydown', function (e) {
          var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
          if (d) { e.preventDefault(); btns[(i + d + btns.length) % btns.length].focus(); }
        });
      });
    }
    radio(panels[0], 'style', function (b) { state.img = b.getAttribute('data-img'); });
    radio(panels[1], 'size', function (b) { state.sizeK = b.getAttribute('data-k'); });
    radio(panels[3], 'budget', function (b) { state.budgetK = +b.getAttribute('data-k'); });
    $$('.pill', panels[2]).forEach(function (p) {
      p.addEventListener('click', function () {
        var on = p.getAttribute('aria-pressed') !== 'true';
        p.setAttribute('aria-pressed', String(on));
        state.pri = $$('.pill[aria-pressed="true"]', panels[2]).map(function (x) { return x.getAttribute('data-val'); });
        refreshNav();
      });
    });

    function render() {
      var d = new Date();
      $('#shRef').textContent = 'Brief HR-' + String(d.getTime()).slice(-4);
      $('#shDate').textContent = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      var img = $('#shImg'); img.hidden = false; img.src = state.img; img.alt = state.style + ' reference photograph';
      var article = /^[aeiou]/i.test(state.style) ? 'An ' : 'A ';
      $('#shTitle').textContent = article + state.style.toLowerCase() + (state.style.indexOf('house') > -1 ? '' : ' residence') + ', ' + state.size.replace(' sq ft', '').toLowerCase() + ' square feet';
      $('#shStyle').textContent = state.style;
      $('#shSize').textContent = state.size;
      $('#shBudget').textContent = state.budget === 'To be discussed' ? 'To be discussed' : state.budget + ', excluding land';
      var ul = $('#shPri'); ul.textContent = '';
      state.pri.forEach(function (p) { var li = document.createElement('li'); li.textContent = p; ul.appendChild(li); });

      var talk = [openers[state.style]];
      var hits = priNotes.filter(function (n) { return state.pri.indexOf(n[0]) > -1; }).slice(0, 2);
      hits.forEach(function (n) { talk.push(n[1]); });
      var t = tier[state.sizeK];
      if (!state.budgetK) talk.push('And we would have the budget conversation before the design one, so the drawings never outrun the numbers.');
      else if (state.budgetK < t) talk.push('At that size, the budget you have in mind is tight for our level of finish. We would talk first about building a little smaller and better, or phasing part of the plan.');
      else if (state.budgetK > t) talk.push('Your budget leaves room to spend where you will feel it every day: windows, millwork and the kitchen.');
      else talk.push('Your size and budget are in sensible proportion, which means the first meeting can be about the house rather than the arithmetic.');
      $('#shTalk').textContent = talk.join(' ');

      var tm = times[state.sizeK], band = $('#shBand'); band.textContent = '';
      tm.slice(0, 4).forEach(function (seg) {
        var div = document.createElement('div'), b = document.createElement('b');
        div.style.setProperty('--f', seg[2]);
        b.textContent = seg[0];
        div.appendChild(b); div.appendChild(document.createTextNode(seg[1]));
        band.appendChild(div);
      });
      band.setAttribute('aria-label', 'Timeline: ' + tm.slice(0, 4).map(function (s) { return s[0] + ' ' + s[1]; }).join(', '));
      $('#shTotal').textContent = 'About ' + tm[4] + ' from first meeting to move-in, for a home of this size.';
      sent.hidden = true; sendRow.hidden = false; send.disabled = false; send.classList.remove('is-loading'); send.textContent = 'Send to our studio';
    }
    function reset() {
      state = { style: '', img: '', size: '', sizeK: '', pri: [], budget: '', budgetK: 0 };
      $$('[role=radio]', $('#wz')).forEach(function (b) { b.setAttribute('aria-checked', 'false'); });
      $$('.pill', $('#wz')).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    }
    next.addEventListener('click', function () { if (valid(step) && step < 4) go(step + 1, true); });
    back.addEventListener('click', function () { if (step > 0) go(step - 1, true); });
    $('#wzReset').addEventListener('click', function () { reset(); go(0, true); });
    send.addEventListener('click', function () {
      send.classList.add('is-loading'); send.disabled = true; send.textContent = 'Sending';
      setTimeout(function () {
        send.classList.remove('is-loading'); send.textContent = 'Sent (demo)';
        sent.hidden = false;
      }, 900);
    });
    $('#wzPrint').addEventListener('click', function () {
      var root = $('#printRoot');
      if (!root) { root = document.createElement('div'); root.id = 'printRoot'; document.body.appendChild(root); }
      root.textContent = '';
      var copy = $('#sheet').cloneNode(true);
      copy.removeAttribute('id');
      $$('[id]', copy).forEach(function (n) { n.removeAttribute('id'); });
      root.appendChild(copy);
      document.body.classList.add('print-brief');
      var done = function () { document.body.classList.remove('print-brief'); root.textContent = ''; window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      window.print();
    });
    reset(); go(0, false);
  });

  /* ---------- areas map ---------- */
  init('areas', function () {
    var notes = {
      mb: 'Mountain Brook: our home ground. We know the Village design review calendar by heart, and most of our lots here involve a tree worth saving.',
      hw: 'Homewood: mostly renovations and additions to 1920s bungalows in Edgewood and Hollywood, on tight lots with close neighbours.',
      vh: 'Vestavia Hills: ridge lots with long views and steep grades. We budget for rock before we find it.',
      rm: 'Redmont and Forest Park: historic district work, with every exterior change taken through design review.',
      hv: 'Hoover and Greystone: larger estate lots, golf-course setbacks and community architectural committees.',
      sc: 'Shoal Creek: estate homes on acreage, often with guest cottages, barns and long drives to build first.',
      lm: 'Lake Martin: a dedicated lake crew, barge logistics and shoreline permits handled in house. About ninety minutes from the studio.',
      sl: 'Smith Lake: steep, wooded shoreline and deep water. Foundations here are an engineering project of their own.'
    };
    var btns = $$('#areaList button'), pts = $$('#map .map-pt[data-area]'), note = $('#areaNote');
    function pick(k) {
      btns.forEach(function (b) { var on = b.getAttribute('data-area') === k; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      pts.forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-area') === k); });
      note.textContent = notes[k];
    }
    btns.forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { pick(b.getAttribute('data-area')); });
    });
    pts.forEach(function (p) { p.addEventListener('click', function () { pick(p.getAttribute('data-area')); }); });
  });

  /* ---------- consultation form ---------- */
  init('consult', function () {
    var form = $('#consultForm'), done = $('#consultDone'), submit = $('#cSubmit'), label = $('.f-submit-label', submit);
    var date = $('#cDate');
    function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    var tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    date.min = iso(tomorrow);
    var rules = {
      cName: function (v) { return v.trim().length < 2 ? 'Please enter your full name.' : ''; },
      cPhone: function (v) { return v.replace(/\D/g, '').length < 10 ? 'Enter a phone number with area code, for example 205 555 0100.' : ''; },
      cEmail: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.'; },
      cType: function (v) { return v ? '' : 'Choose the kind of project.'; },
      cArea: function (v) { return v ? '' : 'Choose where the project is.'; },
      cDate: function (v) {
        if (!v) return 'Choose a preferred date.';
        if (v < date.min) return 'Choose a date from tomorrow onward.';
        var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
        return d.getDay() === 0 ? 'We do not meet on Sundays. Choose another day.' : '';
      }
    };
    function show(id, msg) {
      var input = $('#' + id), err = $('#' + id + 'Err'), wrap = input.closest('.f');
      err.textContent = msg; err.hidden = !msg;
      wrap.classList.toggle('is-bad', !!msg);
      if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', err.id); }
      else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
      return !msg;
    }
    function checkLot() {
      var ok = !!form.querySelector('input[name=lot]:checked'), err = $('#cLotErr');
      err.textContent = ok ? '' : 'Let us know whether you have the lot or house yet.';
      err.hidden = ok;
      return ok;
    }
    Object.keys(rules).forEach(function (id) {
      var el = $('#' + id);
      el.addEventListener('blur', function () { show(id, rules[id](el.value)); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) show(id, rules[id](el.value)); });
      el.addEventListener('change', function () { if (el.getAttribute('aria-invalid')) show(id, rules[id](el.value)); });
    });
    $$('input[name=lot]', form).forEach(function (r) { r.addEventListener('change', checkLot); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(rules).forEach(function (id) { if (!show(id, rules[id]($('#' + id).value)) && !firstBad) firstBad = $('#' + id); });
      if (!checkLot() && !firstBad) firstBad = form.querySelector('input[name=lot]');
      if (firstBad) { firstBad.focus(); return; }
      submit.disabled = true; submit.classList.add('is-loading'); label.textContent = 'Sending request';
      setTimeout(function () {
        var p = date.value.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
        var first = $('#cName').value.trim().split(/\s+/)[0];
        $('#consultDoneMsg').textContent = 'Thank you, ' + first + '. Your request: ' + $('#cType').value.toLowerCase() + ', ' + $('#cArea').value + ', ' +
          d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + $('#cTime').value.toLowerCase() + '.';
        form.hidden = true; done.hidden = false; done.focus();
        submit.disabled = false; submit.classList.remove('is-loading'); label.textContent = 'Request a consultation';
      }, 900);
    });
    $('#consultAgain').addEventListener('click', function () {
      form.reset(); done.hidden = true; form.hidden = false; $('#cName').focus();
    });
  });

  /* ---------- sticky mobile CTA: hidden while the hero CTA or footer is on screen ---------- */
  init('sticky-cta', function () {
    var bar = $('#stickyCta'), heroCta = $('#heroCta'), foot = $('#foot');
    bar.hidden = false;
    if (!('IntersectionObserver' in window)) { bar.classList.add('is-up'); return; }
    var seen = { hero: true, foot: false };
    function upd() { bar.classList.toggle('is-up', !seen.hero && !seen.foot); }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen[en.target === heroCta ? 'hero' : 'foot'] = en.isIntersecting; });
      upd();
    });
    io.observe(heroCta); io.observe(foot);
  });
})();
