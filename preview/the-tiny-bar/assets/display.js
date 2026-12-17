/* The Tiny Bar concept: TV display. Reads the same store as the website; the dashboard's signage
   controls (TB.signage) change it live. ?mode=specials|cocktails|wine|events|happy|gameday|promo|rotate
   overrides the dashboard for previews. ?embed=1 hides the hint. */
(function () {
  'use strict';
  var TB = window.TB, A = window.TBArt, esc = TB.esc, C = A.C;
  var Q = new URLSearchParams(location.search), override = Q.get('mode'), stage = document.getElementById('stage'), box = document.getElementById('slides');
  var d, sg, order = [], idx = 0, timer = null, startAt = 0, current = '';
  if (Q.get('embed') === '1' || window.self !== window.top) document.body.classList.add('embed');

  function fit() { stage.style.setProperty('--k', Math.min(window.innerWidth / 1920, window.innerHeight / 1080)); }
  window.addEventListener('resize', fit); fit();

  function gdGame() { return (TB.gamedayOn(d) && TB.modeGame(d)) || TB.nextGame(d); }
  function gdActive() { var g = gdGame(); return sg.forceGameday || TB.gamedayOn(d) || (g && g.date === TB.chi().ymd); }
  function mi(it, flag) {
    return '<div class="tv-mi' + (it.soldOut ? ' out' : '') + '"><b>' + esc(it.name) + (it.style ? ' <i>' + esc(it.style) + '</i>' : '') + (flag && !it.soldOut ? '<span class="flag">HOUSE FAVORITE</span>' : '') + (it.soldOut ? '<span class="flag" style="background:var(--ink);color:var(--ivory)">SOLD OUT</span>' : '') + '</b><span class="p">' + esc(TB.price(it)) + '</span>' + ((it.notes || it.origin) ? '<span class="n">' + esc([it.origin, it.notes].filter(Boolean).join(' – ')) + '</span>' : '') + '</div>';
  }
  function feat(it) { return (sg.featured || []).indexOf(it.id) > -1 || it.featured; }

  var S = {
    specials: function () {
      var c = TB.chi(), open = !TB.hoursFor(c.ymd, d).closed, list = d.specials.filter(function (s) { return s.active && !s.happy; });
      var sp = open ? TB.specialsFor(c.ymd, d).filter(function (s) { return !s.happy; })[0] : null, label = 'Tonight at The Tiny Bar', when = '';
      if (!sp) { var best = null; list.forEach(function (s) { var y = TB.nextSpecialDate(s, d); if (y && (!best || y < best.y)) best = { s: s, y: y }; }); if (best) { sp = best.s; label = 'Coming up ' + TB.DOW[TB.dowOf(best.y)]; } }
      if (!sp) return '<section class="slide s-specials"><div><p class="kicker">This week</p><h1 class="big">See your bartender for tonight’s specials</h1></div></section>';
      when = TB.specialWhen(sp);
      var week = list.slice().sort(function (a, b) { return a.days[0] - b.days[0]; }).map(function (s) { return '<div class="' + (s.id === sp.id ? 'now' : '') + '"><b>' + esc(s.days.length === 1 ? TB.DOW[s.days[0]] : TB.days(s.days)) + '</b><span>' + esc(s.name) + '</span></div>'; }).join('');
      var hh = TB.happy(d); if (hh) week += '<div><b>' + esc(TB.days(hh.days)) + '</b><span>Happy Hour ' + TB.range(hh.start, hh.end) + '</span></div>';
      return '<section class="slide s-specials"><div><p class="kicker">' + label + '</p><h1 class="big">' + esc(sp.name) + '</h1><ul class="offers">' + sp.offers.slice(0, 4).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul><p class="when">' + esc(when) + '</p></div><div class="tv-napkin"><div class="tv-napkin__in">' + A.spot(sp.art || 'happy') + '</div></div><div class="weekrow">' + week + '</div></section>';
    },
    cocktails: function () {
      var cs = TB.menu(d, 'cocktails'), ms = TB.menu(d, 'mocktails');
      return '<section class="slide s-cocktails"><div><h1 class="kicker">Cocktails</h1>' + cs.slice(0, 5).map(function (i) { return mi(i, feat(i)); }).join('') + (ms.length ? '<h3>and a mocktail</h3>' + ms.slice(0, 1).map(function (i) { return mi(i); }).join('') : '') + '</div><div class="tv-art">' + A.coupe({ liquid: C.rose, cloud: true }) + '</div></section>';
    },
    wine: function () {
      var groups = [], seen = {}; TB.menu(d, 'wine').forEach(function (i) { var g = i.group || 'Wine'; if (!(g in seen)) { seen[g] = groups.length; groups.push({ name: g, items: [] }); } groups[seen[g]].items.push(i); });
      return '<section class="slide s-wine"><div class="head"><h1>Wine</h1><p>Glass / bottle</p></div><div class="cols">' + groups.slice(0, 3).map(function (g) { return '<div><h2>' + esc(g.name) + '</h2>' + g.items.slice(0, 6).map(function (i) { return mi(i, feat(i)); }).join('') + '</div>'; }).join('') + '</div></section>';
    },
    events: function () {
      var list = TB.upcoming(d, 12), seen = {}; list = list.filter(function (o) { if (o.repeat !== 'weekly') return true; if (seen[o.id]) return false; seen[o.id] = 1; return true; }).slice(0, 4);
      return '<section class="slide s-events"><h1>What’s Happening</h1>' + (list.map(function (o) {
        return '<article class="tv-ticket" data-type="' + esc(o.type) + '"><div class="d"><span>' + TB.DOW3[TB.dowOf(o.date)].toUpperCase() + '</span><b>' + (+o.date.slice(8)) + '</b><i>' + TB.MON3[+o.date.slice(5, 7) - 1] + '</i></div><div class="b"><h2>' + esc(o.title) + (o.sample ? '<span class="sample">SAMPLE</span>' : '') + '</h2><p>' + esc([TB.eventWhen(o), o.repeat === 'weekly' ? 'Every ' + TB.DOW[+o.dow] : '', o.price].filter(Boolean).join(' · ')) + '</p></div><div class="a">' + (o.photo ? '<img src="' + esc(TB.photo(o.photo, true)) + '" alt="">' : A.spot(o.art || o.type, o.type === 'gameday' ? { ink: C.navy } : {})) + '</div></article>';
      }).join('') || '<p class="kicker">Ask your bartender what’s coming up</p>') + '</section>';
    },
    happy: function () {
      var hh = TB.happy(d), c = TB.chi(), state = '', live = false;
      if (!hh) return '';
      var on = TB.specialOn(hh, c.ymd) && !TB.hoursFor(c.ymd, d).closed, s = +hh.start.slice(0, 2) * 60 + +hh.start.slice(3), e = +hh.end.slice(0, 2) * 60 + +hh.end.slice(3);
      if (on && c.mins >= s && c.mins < e) { live = true; state = 'On right now. ' + (e - c.mins) + ' minutes left!'; }
      else if (on && c.mins < s) state = 'Starts today at ' + TB.t12(hh.start);
      else { var y = TB.nextSpecialDate(hh, d, new Date(TB.now().getTime() + 864e5)); state = y ? 'Back ' + TB.DOW[TB.dowOf(y)] + ' at ' + TB.t12(hh.start) : ''; }
      return '<section class="slide s-happy"><div><p class="kicker">The first hour is the happy one</p><h1 class="big">Happy Hour</h1><p class="hrs">' + TB.range(hh.start, hh.end) + '</p><p class="days">' + esc(TB.days(hh.days)) + '</p>' + (hh.offers.length ? '<p class="days" style="font-weight:500">' + hh.offers.slice(0, 2).map(esc).join(' · ') + '</p>' : '') + (state ? '<p class="state' + (live ? ' live' : '') + '">' + state + '</p>' : '') + '</div><div class="tv-art">' + A.citrus() + A.martini() + '</div></section>';
    },
    gameday: function () {
      var g = gdGame(); if (!g) return '';
      var word = g.sport === 'football' ? 'Kickoff' : g.sport === 'mbb' ? 'Tip-off' : 'First pitch', sp = (d.gameday.specials || []).slice(0, 2), drinks = (d.gameday.drinks || []).map(function (id) { return TB.item(d, id); }).filter(Boolean).slice(0, 4 - sp.length), h = TB.hoursFor(g.date, d);
      var opp = (g.oppShort || g.opp).toUpperCase(), size = opp.length > 13 ? 62 : opp.length > 10 ? 82 : opp.length > 8 ? 100 : 118;
      return '<section class="slide s-gameday"><div class="gd-top"><h1>GAME DAY' + (g.note ? ' · ' + esc(g.note.toUpperCase()) : '') + '</h1><p>War Eagle. Cheers, y’all.</p></div>'
        + '<div class="gd-match"><div class="gd-team"><b>AUBURN</b><span>TIGERS</span></div><div class="gd-vs">' + (g.site === 'away' ? 'at' : 'vs.') + '</div><div class="gd-team gd-team--them"><b style="font-size:' + size + 'px">' + esc(opp) + '</b><span>' + TB.siteLabel(g).toUpperCase() + '</span></div></div>'
        + '<div class="gd-mid"><div><div class="gd-facts"><span class="site">' + TB.dLong(g.date).toUpperCase() + '</span>' + (g.time ? '<span>' + word + ' ' + TB.t12(g.time, true) + ' Central</span>' : '<span style="border-style:dashed">' + word + ' time to be announced</span>') + (g.tv ? '<span>' + esc(g.tv) + '</span>' : '') + '<span>Bar ' + (h.closed ? 'closed that day' : 'open ' + TB.range(h.open, h.close)) + '</span></div><div id="gd-count" data-game="' + esc(g.id) + '"></div></div>'
        + '<div class="gd-list"><h2>GAME DAY AT THE BAR</h2><ul>' + sp.map(function (s) { return '<li><span>' + esc(s.text) + '</span>' + (s.sample ? '<em style="font:600 20px var(--f-sans);letter-spacing:.06em;opacity:.8">SAMPLE</em>' : '') + '</li>'; }).join('') + drinks.map(function (it) { return '<li><span>' + esc(it.name) + '</span><em>' + esc(TB.price(it)) + '</em></li>'; }).join('') + '</ul></div></div>'
        + '<div class="gd-strip" aria-hidden="true">' + A.oaks({ ink: C.ivory, leaf: C.orange, trunk: C.ivory, paper: C.sun }) + A.samford({ ink: C.ivory, brick: C.orange, roof: C.ivory, trim: C.navy }) + A.stadium({ ink: C.ivory, fill: C.navy, deck: C.orange, roof: C.ivory }) + '</div><div class="gd-stripes" aria-hidden="true">' + A.stripes() + '</div></section>';
    },
    promo: function () {
      return '<section class="slide s-promo">' + A.balloons() + '<div><p class="kicker">Big celebrations. Tiny bar.</p><h1 class="big">' + esc(sg.promoTitle || 'Book the bar') + '</h1><p class="sub">' + esc(sg.promoSub || '') + '</p></div><figure><img src="assets/img/storefront.webp" alt=""><figcaption>Dressed up for a party</figcaption></figure></section>';
    }
  };
  var ORDER = ['specials', 'cocktails', 'wine', 'events', 'happy', 'gameday', 'promo'];

  function plan() {
    d = TB.data(); sg = TB.signage.get();
    var mode = override || sg.mode || 'rotate';
    if (mode !== 'rotate' && S[mode]) order = [mode];
    else order = ORDER.filter(function (k) { if (sg.slides && sg.slides[k] === false) return false; if (k === 'gameday') return gdActive() && !!gdGame(); return true; });
    if (!order.length) order = ['specials'];
    stage.classList.toggle('is-gameday', gdActive() || mode === 'gameday');
    if (idx >= order.length) idx = 0;
  }
  function show(force) {
    var key = order[idx], html = S[key]() || S.specials();
    if (!force && key === current && order.length === 1) { box.querySelector('.slide.on').outerHTML = html.replace('class="slide ', 'class="slide on '); tickCount(); return; }
    var old = box.querySelector('.slide.on'), tmp = document.createElement('div'); tmp.innerHTML = html; var el = tmp.firstChild;
    box.appendChild(el); void el.offsetWidth; el.classList.add('on');
    if (old) { old.classList.remove('on'); old.classList.add('off'); setTimeout(function () { old.remove(); }, 1200); }
    current = key; startAt = Date.now(); tickCount();
  }
  function schedule() {
    clearInterval(timer); var secs = Math.max(5, +sg.seconds || 12);
    timer = setInterval(function () {
      var bar = document.getElementById('tv-progress');
      if (order.length < 2) { bar.style.width = '0'; return; }
      var t = (Date.now() - startAt) / (secs * 1000); bar.style.width = Math.min(100, t * 100) + '%';
      if (t >= 1) { idx = (idx + 1) % order.length; show(true); }
    }, 200);
  }
  function tickCount() {
    var el = document.getElementById('gd-count'); if (!el) return;
    var g = d.gameday.games.filter(function (x) { return x.id === el.dataset.game; })[0], c = g && TB.countdown(g); if (!c) return;
    el.innerHTML = c.tba ? '<p class="gd-count--tba">' + (c.days <= 0 ? 'It’s today!' : c.text + ' to go') + '</p>' : c.live ? '<p class="gd-count--tba">Underway. War Eagle!</p>' : '<div class="gd-count"><div><b>' + c.d + '</b><span>DAYS</span></div><div><b>' + TB.pad(c.h) + '</b><span>HOURS</span></div><div><b>' + TB.pad(c.m) + '</b><span>MIN</span></div><div><b>' + TB.pad(c.s) + '</b><span>SEC</span></div></div>';
  }
  function bar() {
    var s = TB.status(d), c = TB.chi(), st = document.getElementById('tv-status');
    st.className = 'tv-bar__status' + (s.open ? ' is-open' : ''); st.innerHTML = '<i></i>' + esc(s.open ? 'Open until ' + TB.t12(s.closesAt ? TB.chi(s.closesAt).hm : '') : s.short) + ' · 550 Main St · ' + esc(d.settings.instagramHandle || '');
    document.getElementById('tv-clock').textContent = TB.DOW[c.dow] + ' ' + TB.t12(c.hm, true);
  }
  function refresh() { var before = order.join(); plan(); bar(); if (order.join() !== before) { idx = 0; show(true); } else show(false); schedule(); }
  plan(); bar(); show(true); schedule();
  TB.on(refresh);
  setInterval(function () { tickCount(); }, 1000);
  setInterval(function () { d = TB.data(); bar(); if (order.length === 1) show(false); }, 30000);

  /* full screen + hint */
  var hint = document.getElementById('tv-hint'); setTimeout(function () { hint.classList.add('gone'); }, 7000);
  function full() { var el = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(function () {}); hint.classList.add('gone'); }
  document.querySelector('.room').addEventListener('click', full);
  document.addEventListener('keydown', function (e) { if (e.key === 'f' || e.key === 'F') full(); if (e.key === 'ArrowRight' && order.length > 1) { idx = (idx + 1) % order.length; show(true); } });
})();
