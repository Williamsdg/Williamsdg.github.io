/* The Tiny Bar concept: public pages. Everything dynamic is drawn from the shared demo store (store.js),
   so a change published in the dashboard shows up here, in any open tab, without a reload. */
(function () {
  'use strict';
  var TB = window.TB, A = window.TBArt, esc = TB.esc, C = A.C;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var Q = new URLSearchParams(location.search), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { if (Q.get('gameday') === '1') sessionStorage.setItem('tb.gd', '1'); if (Q.get('gameday') === '0') sessionStorage.removeItem('tb.gd'); } catch (e) {}
  var forceGD = (function () { try { return sessionStorage.getItem('tb.gd') === '1'; } catch (e) { return false; } })();
  var d = TB.data(), st = { cat: '', deck: 0, deckKey: '', evView: 'list', evType: '', calMonth: '', calDay: '', step: 0, form: {}, sent: null, plan: '', place: '' };
  var comps = {};
  function gdOn() { return forceGD || TB.gamedayOn(d); }
  function gdGame() { return (TB.gamedayOn(d) && TB.modeGame(d)) || TB.nextGame(d); }
  function toast(msg) { var t = $('.toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 3600); }
  function sample(x) { return x && x.sample ? ' <span class="tag tag--sample">Sample</span>' : ''; }
  function arrow(dir) { return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + (dir === 'l' ? 'M12 4L6 10l6 6' : 'M8 4l6 6-6 6') + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }

  /* ---------- ribbons ---------- */
  comps.ribbons = function (el) {
    var h = '', c = TB.chi();
    if (TB.preview) h += '<div class="ribbon ribbon--preview"><span>Preview: these are unpublished changes from the dashboard.</span><a href="?preview=0">Leave preview</a></div>';
    if (TB.clockPinned()) h += '<div class="ribbon"><span>Demo clock: showing the site as of ' + TB.dLong(c.ymd) + ', ' + TB.t12(c.hm, true) + ' in Auburn.</span><a href="?now=real">Use the real time</a></div>';
    if (gdOn()) { var g = gdGame(); h += '<div class="ribbon ribbon--gameday"><span>' + esc(d.gameday.mode.banner || 'Game day in Auburn') + '</span>' + (g ? '<span><b>Auburn ' + (g.site === 'away' ? 'at' : 'vs.') + ' ' + esc(g.oppShort || g.opp) + '</b></span><span class="ribbon__count" data-countline="' + esc(g.id) + '"></span>' : '') + '<a href="auburn-weekends.html" style="font-family:var(--f-sans)">Game day details</a></div>'; }
    TB.banners(d).forEach(function (b) { h += '<div class="ribbon ribbon--' + (b.kind === 'gameday' ? 'gameday' : 'notice') + '"><span>' + esc(b.text) + '</span>' + (b.link ? '<a href="' + esc(b.link) + '">' + esc(b.linkText || 'More') + '</a>' : '') + '</div>'; });
    el.innerHTML = h;
  };
  comps.status = function (el) {
    var s = TB.status(d); el.classList.toggle('is-open', s.open);
    el.innerHTML = '<i></i><span class="sign__full">' + esc(s.short) + '</span><span class="sign__tiny">' + (s.open ? 'Open' : 'Closed') + '</span>'; el.setAttribute('aria-label', (s.open ? 'Open now, ' : 'Closed, ') + s.detail + '. See hours');
  };

  /* ---------- hero ---------- */
  var DEFAULT_HEAD = 'A Little Slice of the Coast in the Heart of Auburn.';
  comps.heroHeadline = function (el) { var h = d.settings.heroHeadline; if (h && h !== DEFAULT_HEAD) el.textContent = h; };
  comps.heroSub = function (el) { el.textContent = d.settings.heroSub; };
  comps.heroToday = function (el) {
    var c = TB.chi(), s = TB.status(d), h = s.today, sp = TB.specialsFor(c.ymd, d).filter(function (x) { return !x.happy; })[0], out = '';
    out += '<div><dt>Today’s hours</dt><dd>' + (h.closed ? 'Closed today' : TB.range(h.open, h.close)) + '<small>' + esc(s.open ? 'Open now, ' + s.detail : (s.detail ? s.detail.charAt(0).toUpperCase() + s.detail.slice(1) : '')) + '</small></dd></div>';
    if (sp && stillOpenToday()) out += '<div><dt>Tonight’s special</dt><dd>' + esc(sp.name) + '<small>' + esc(sp.offers[0] || TB.specialWhen(sp)) + '</small></dd></div>';
    else { var nx = nextSpecial(); out += '<div><dt>Next special</dt><dd>' + (nx ? esc(nx.s.name) + '<small>' + TB.dShort(nx.date) + '</small>' : 'See the week') + '</dd></div>'; }
    el.innerHTML = out;
  };
  function stillOpenToday() { var c = TB.chi(), h = TB.hoursFor(c.ymd, d); if (h.closed) return false; var a = h.close.split(':'); return c.mins < (+a[0]) * 60 + (+a[1]); }
  function nextSpecial() {
    var best = null; d.specials.forEach(function (s) { if (s.happy || !s.active) return; var y = TB.nextSpecialDate(s, d); if (y && (!best || y < best.date)) best = { s: s, date: y }; });
    return best;
  }
  comps.gdhero = function (el) {
    var g = gdGame(); if (!gdOn() || !g) { el.innerHTML = ''; return; }
    el.innerHTML = '<div><p class="gdhero__title">GAME DAY' + (g.note ? ' · ' + esc(g.note.toUpperCase()) : '') + '</p><p style="font:400 1.5rem/1.1 var(--f-block)">Auburn ' + (g.site === 'away' ? 'at' : 'vs.') + ' ' + esc(g.oppShort || g.opp) + '</p></div><div data-count="' + esc(g.id) + '"></div>';
  };
  comps.deck = function (el) {
    var list = (d.settings.heroPhotos || []).slice(0, 4), key = list.join('|'), box = $('.deck__cards', el);
    if (st.deckKey !== key) {
      st.deckKey = key; st.deck = 0;
      box.innerHTML = list.map(function (p, i) {
        var g = d.gallery.filter(function (x) { return x.img === p; })[0];
        return '<button type="button" class="pc" data-i="' + i + '" data-pos="' + i + '" aria-label="Show the next photo"><img src="' + esc(TB.photo(p)) + '" alt="' + esc(g ? g.caption : 'The Tiny Bar') + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '><span class="pc__cap">' + esc(g ? g.caption : 'The Tiny Bar') + '<small>AUBURN, ALA.</small></span></button>';
      }).join('');
      label();
    }
    function label() { var n = $$('.pc', box).length, s = $('.deck__ctl span', el); if (s) s.textContent = n ? 'Photo ' + (st.deck + 1) + ' of ' + n : ''; }
    if (el.dataset.bound) return; el.dataset.bound = '1';
    function go(dir) {
      var cards = $$('.pc', box), n = cards.length; if (n < 2) return;
      var front = cards.filter(function (c) { return c.dataset.pos === '0'; })[0];
      if (dir > 0) {
        front.classList.add('leaving');
        setTimeout(function () { cards.forEach(function (c) { c.dataset.pos = (+c.dataset.pos - 1 + n) % n; }); front.classList.remove('leaving'); }, reduce ? 0 : 320);
      } else cards.forEach(function (c) { c.dataset.pos = (+c.dataset.pos + 1) % n; });
      st.deck = (st.deck + dir + n) % n; label();
    }
    var auto = null, touched = false;
    function start() { if (reduce || touched) return; stop(); auto = setInterval(function () { if (!document.hidden) go(1); }, 5600); }
    function stop() { clearInterval(auto); }
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-deck]'), card = e.target.closest('.pc'); if (!b && !card) return; touched = true; stop(); go(b && b.dataset.deck === 'prev' ? -1 : 1); });
    el.addEventListener('mouseenter', stop); el.addEventListener('mouseleave', start); start();
  };

  /* ---------- today: the chalkboard ---------- */
  comps.today = function (el) {
    var c = TB.chi(), s = TB.status(d), h = s.today, sp = TB.specialsFor(c.ymd, d).filter(function (x) { return !x.happy; })[0], hh = TB.happy(d), up = TB.upcoming(d, 12, { games: false }), ent = up.filter(function (o) { return o.type === 'music' || o.type === 'bingo'; })[0], nextEv = up.filter(function (o) { return !ent || o.key !== ent.key; })[0];
    function when(o) { var n = TB.diffDays(c.ymd, o.date); return (n === 0 ? 'Tonight' : n === 1 ? 'Tomorrow' : TB.dShort(o.date)) + (o.start ? ' at ' + TB.t12(o.start) : ''); }
    var cols = '';
    cols += '<div class="chalk"><h3>Hours today</h3><p>' + (h.closed ? 'Closed today' : TB.range(h.open, h.close)) + '</p><small>' + (h.label ? esc(h.label) + '. ' : '') + (s.open ? 'Open now, ' + esc(s.detail) : esc(s.detail ? 'We ' + s.detail.replace(/^opens/, 'open') : '')) + '</small></div>';
    if (hh) cols += '<div class="chalk"><h3>Happy hour</h3><p>' + TB.range(hh.start, hh.end) + '</p><small>' + (TB.specialOn(hh, c.ymd) && !h.closed ? 'Today, and ' : '') + TB.days(hh.days) + '</small></div>';
    if (sp && stillOpenToday()) cols += '<div class="chalk"><h3>Tonight’s special</h3><p>' + esc(sp.name) + '</p><ul>' + sp.offers.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul></div>';
    else { var nx = nextSpecial(); if (nx) cols += '<div class="chalk"><h3>Next special</h3><p>' + esc(nx.s.name) + '</p><small>' + TB.dLong(nx.date) + '</small></div>'; }
    if (ent) cols += '<div class="chalk"><h3>On the patio</h3><p>' + esc(ent.title) + '</p><small>' + when(ent) + (ent.sample ? ' (sample event)' : '') + '</small></div>';
    if (nextEv) cols += '<div class="chalk"><h3>Coming up next</h3><p>' + esc(nextEv.title) + '</p><small>' + when(nextEv) + (nextEv.sample ? ' (sample event)' : '') + ' · <a href="events.html">all events</a></small></div>';
    if (gdOn()) { var g = gdGame(); if (g) cols += '<div class="chalk"><h3>Game day</h3><p>Auburn ' + (g.site === 'away' ? 'at' : 'vs.') + ' ' + esc(g.oppShort || g.opp) + '</p><small>' + (g.time ? 'Kickoff ' + TB.t12(g.time) + ' Central' : 'Kickoff time to be announced') + '</small></div>'; }
    el.innerHTML = '<div class="board__top"><p class="board__day"><small>Today at The Tiny Bar</small>' + TB.DOW[c.dow] + '</p><p class="board__status' + (s.open ? ' is-open' : '') + '">' + (s.open ? 'Open now' : 'Closed right now') + '</p></div><div class="board__cols">' + cols + '</div><div class="board__doodle" aria-hidden="true">' + A.martini({ cls: 'art--line', bubbles: false }) + '</div>';
  };

  /* ---------- menu ---------- */
  function miHTML(it) {
    return '<div class="mi' + (it.soldOut ? ' is-out' : '') + '"><span class="mi__name">' + esc(it.name) + (it.style ? ' <i>' + esc(it.style) + '</i>' : '') + (it.featured && !it.soldOut ? '<span class="mi__flag mi__flag--feat">House favorite</span>' : '') + (it.soldOut ? '<span class="mi__flag mi__flag--out">Sold out tonight</span>' : '') + '</span><span class="mi__price">' + esc(TB.price(it)) + '</span>' + ((it.origin || it.notes) ? '<span class="mi__notes">' + esc([it.origin, it.notes].filter(Boolean).join(' – ')) + '</span>' : '') + '</div>';
  }
  var CATPHOTO = { wine: 'roseglass', bites: 'flowers' };
  comps.goods = function (el) {
    var cats = d.menu.categories.filter(function (c) { return TB.menu(d, c.id).length; }); if (!cats.length) return;
    if (!cats.some(function (c) { return c.id === st.cat; })) st.cat = cats[0].id;
    var cat = cats.filter(function (c) { return c.id === st.cat; })[0], items = TB.menu(d, cat.id), tabs = $('.tabs', el);
    tabs.innerHTML = cats.map(function (c) { return '<button class="tab" role="tab" type="button" id="tab-' + c.id + '" aria-selected="' + (c.id === cat.id) + '" tabindex="' + (c.id === cat.id ? 0 : -1) + '" data-cat="' + c.id + '">' + esc(c.name) + '</button>'; }).join('');
    el.dataset.tone = cat.tone || 'coral'; $('.goods__panel', el).setAttribute('aria-labelledby', 'tab-' + cat.id);
    var show = $('.goods__show', el), photo = CATPHOTO[cat.id], custom = items.filter(function (i) { return i.photo; })[0];
    show.innerHTML = (custom || photo) ? '<img src="' + esc(TB.photo(custom ? custom.photo : photo)) + '" alt="" loading="lazy"><div class="goods__coaster">' + A.spot(cat.id) + '</div>' : A.spot(cat.id);
    var first = items.slice(0, 5), more = items.length - first.length;
    $('.menucard__in', el).innerHTML = '<h3>' + esc(cat.name) + '</h3>' + first.map(miHTML).join('') + (more > 0 ? '<p class="small" style="margin-top:.8rem">and ' + more + ' more on the full menu</p>' : '');
    $('.menucard__in', el).classList.add('scallopbox'); $('.menucard', el).classList.add('scallopbox');
    if (el.dataset.bound) return; el.dataset.bound = '1';
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; st.cat = b.dataset.cat; comps.goods(el); var n = $('#tab-' + st.cat); if (n) n.focus(); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; var all = $$('[data-cat]', tabs), i = all.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); st.cat = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length].dataset.cat; comps.goods(el); $('#tab-' + st.cat).focus();
    });
  };
  comps.menunav = function (el) { el.innerHTML = d.menu.categories.filter(function (c) { return TB.menu(d, c.id).length; }).map(function (c) { return '<a class="tab" href="#' + c.id + '">' + esc(c.name) + '</a>'; }).join(''); };
  comps.menu = function (el) {
    el.innerHTML = d.menu.categories.map(function (c) {
      var items = TB.menu(d, c.id); if (!items.length) return '';
      var groups = [], seen = {}; items.forEach(function (i) { var g = i.group || ''; if (!(g in seen)) { seen[g] = groups.length; groups.push({ name: g, items: [] }); } groups[seen[g]].items.push(i); });
      var photo = CATPHOTO[c.id], caps = { wine: 'By the glass or the bottle', bites: 'Made for sharing' };
      return '<section class="mcat" id="' + c.id + '" data-tone="' + esc(c.tone || 'coral') + '"><div class="wrap mcat__grid"><div class="mcat__side"><div class="mcat__badge">' + A.spot(c.id) + '</div><div><h2>' + esc(c.name) + '</h2>' + (c.blurb ? '<p class="small" style="margin-top:.4rem">' + esc(c.blurb) + '</p>' : '') + '</div>' + (photo ? '<figure class="mcat__photo"><img src="' + TB.photo(photo, true) + '" alt="" loading="lazy"><figcaption>' + caps[c.id] + '</figcaption></figure>' : '') + '</div><div>'
        + groups.map(function (g) { return (g.name ? '<h3 class="mcat__group">' + esc(g.name) + '</h3>' : '') + g.items.map(miHTML).join(''); }).join('') + '</div></div></section>';
    }).join('');
  };

  /* ---------- specials ---------- */
  var DAYCODE = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  function specialList() { return d.specials.filter(function (s) { return s.active; }).sort(function (a, b) { return (a.happy ? 9 : 0) - (b.happy ? 9 : 0) || Math.min.apply(null, a.days) - Math.min.apply(null, b.days); }); }
  comps.specials = function (el) {
    var c = TB.chi(), openToday = stillOpenToday();
    el.innerHTML = specialList().map(function (s) {
      var today = openToday && TB.specialOn(s, c.ymd) && !s.happy;
      return '<article class="napkin' + (today ? ' is-today' : '') + '">' + (today ? '<span class="tag tag--tonight">Tonight</span>' : '') + '<div class="napkin__in scallopbox">' + A.spot(s.art || 'happy')
        + '<p class="napkin__day">' + esc(s.days.length === 1 ? TB.DOW[s.days[0]] + 's' : TB.days(s.days)) + '</p><h3>' + esc(s.name) + '</h3>'
        + (s.offers.length ? '<ul>' + s.offers.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' : (s.blurb ? '<p style="font-size:.93rem;line-height:1.3">' + esc(s.blurb) + '</p>' : ''))
        + '<p class="napkin__when">' + esc(TB.specialWhen(s)) + '</p><button type="button" class="btn btn--sm btn--ivory" data-ics-special="' + esc(s.id) + '">Add to Calendar</button></div></article>';
    }).join('') || '<p class="empty">No specials are posted right now.</p>';
  };
  comps.weekbar = function (el) {
    var c = TB.chi();
    el.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (dw) {
      var r = d.hours.regular[dw], sp = d.specials.filter(function (s) { return s.active && s.days.indexOf(dw) > -1; });
      return '<div class="' + (r ? '' : 'is-closed') + (dw === c.dow ? ' is-today' : '') + '"><b>' + TB.DOW3[dw] + '</b><span>' + (r ? TB.range(r.open, r.close) + (sp.length ? '<br>' + sp.map(function (s) { return esc(s.name); }).join('<br>') : '') : 'Closed') + '</span></div>';
    }).join('');
  };
  comps.footballNote = function (el) { el.textContent = d.hours.footballNote || ''; };
  comps.happyLine = function (el) { var h = TB.happy(d); el.innerHTML = h ? '<b>Happy hour</b> ' + TB.range(h.start, h.end) + ', ' + TB.days(h.days) + '.' : ''; };

  /* ---------- Auburn ---------- */
  function countHTML(g) {
    var c = TB.countdown(g); if (!c) return '';
    if (c.tba) return '<p class="count--tba">' + (c.days <= 0 ? 'It’s today. ' : c.text + ' to go. ') + 'Kickoff time not announced yet.</p>';
    if (c.live) return '<p class="count--tba">Underway. War Eagle!</p>';
    return '<div class="count" role="timer" aria-label="Countdown to kickoff"><div><b>' + c.d + '</b><span>DAYS</span></div><div><b>' + TB.pad(c.h) + '</b><span>HOURS</span></div><div><b>' + TB.pad(c.m) + '</b><span>MIN</span></div><div><b>' + TB.pad(c.s) + '</b><span>SEC</span></div></div>';
  }
  function tickCounts() {
    $$('[data-count]').forEach(function (el) { var g = d.gameday.games.filter(function (x) { return x.id === el.dataset.count; })[0]; if (g) el.innerHTML = countHTML(g); });
    $$('[data-countline]').forEach(function (el) { var g = d.gameday.games.filter(function (x) { return x.id === el.dataset.countline; })[0], c = g && TB.countdown(g); if (!c) return; el.textContent = c.tba ? (c.days <= 0 ? 'Today' : c.text + ' to go') : c.live ? 'Underway' : 'Kickoff in ' + (c.d ? c.d + 'd ' : '') + TB.pad(c.h) + ':' + TB.pad(c.m) + ':' + TB.pad(c.s); });
  }
  comps.game = function (el) {
    var g = gdGame();
    if (!g) { el.innerHTML = '<p class="game__kicker">Dear friends,</p><p class="game__match">The next season’s schedule isn’t out yet.</p><p>Check back soon. We’ll post kickoff times here as they’re announced.</p>'; return; }
    var sportWord = g.sport === 'football' ? 'Kickoff' : g.sport === 'mbb' ? 'Tip-off' : 'First pitch', h = TB.hoursFor(g.date, d), where = g.site === 'home' ? (g.venue || 'Auburn') : [g.venue, g.city].filter(Boolean).join(', ');
    var stripe = A.stamp({ fill: C.orange, paper: C.white, ink: C.navy, label: 'WAR EAGLE', sub: 'AUBURN, ALA.', inner: '<g transform="translate(14 0) scale(.54)">' + A.wine({ stripes: true, liquid: C.sun, ink: C.navy }).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>' });
    el.innerHTML = '<div class="game__top"><p class="game__kicker">Next up' + (g.sport !== 'football' ? ', ' + TB.SPORTS[g.sport].toLowerCase() : '') + ':</p><div class="game__stamp" aria-hidden="true">' + stripe + '</div></div>'
      + '<p class="game__match">' + (g.note ? '<small>' + esc(g.note.toUpperCase()) + '</small>' : '') + 'Auburn ' + (g.site === 'away' ? 'at' : 'vs.') + ' ' + esc(g.oppShort || g.opp) + '</p>'
      + '<div class="game__facts"><span class="chip chip--site">' + TB.siteLabel(g).toUpperCase() + '</span><span class="chip">' + TB.dLong(g.date) + (g.end ? ' to ' + TB.dMD(g.end) : '') + '</span>' + (g.time ? '<span class="chip">' + sportWord + ' ' + TB.t12(g.time, true) + ' Central</span>' : '<span class="chip chip--tba">' + sportWord + ' time to be announced</span>') + (g.tv ? '<span class="chip">TV: ' + esc(g.tv) + '</span>' : (g.time ? '' : '<span class="chip chip--tba">TV to be announced</span>')) + (where ? '<span class="chip">' + esc(where) + '</span>' : '') + '</div>'
      + '<div data-count="' + esc(g.id) + '">' + countHTML(g) + '</div>'
      + '<div class="game__bar"><span><b>At The Tiny Bar that day:</b> ' + (h.closed ? 'closed (' + TB.DOW[TB.dowOf(g.date)] + ')' : TB.range(h.open, h.close) + (h.source === 'gameday' ? ', special game day hours' : h.source === 'special' ? ', ' + esc(h.label) : '')) + '</span><span>' + esc(d.hours.footballNote || '') + '</span>'
      + '<div class="btns"><button type="button" class="btn btn--sm btn--cream" data-ics-game="' + esc(g.id) + '">Add to Calendar</button><button type="button" class="btn btn--sm btn--cream" data-share="auburn-weekends.html" data-share-title="Auburn ' + (g.site === 'away' ? 'at' : 'vs.') + ' ' + esc(g.oppShort || g.opp) + ' at The Tiny Bar">Share</button></div></div>';
  };
  comps.aucols = function (el) {
    var drinks = (d.gameday.drinks || []).map(function (id) { return TB.item(d, id); }).filter(Boolean).slice(0, 4), g = gdGame(), c = TB.chi();
    var wkStart = g ? TB.addDays(g.date, -((TB.dowOf(g.date) + 2) % 7)) : c.ymd; if (wkStart < c.ymd) wkStart = c.ymd;
    var ents = TB.occurrences(d, wkStart, TB.addDays(wkStart, 3), { games: false }).filter(function (o) { return o.endAt > TB.now(); }).slice(0, 3);
    if (!ents.length) ents = TB.upcoming(d, 3, { games: false });
    var homes = TB.games(d, 'football', null, { home: true }).slice(0, 4), label = 'Upcoming home game weekends';
    if (homes.length < 2) { homes = TB.games(d, '', null, { home: true }).slice(0, 4); }
    var sp = (d.gameday.specials || []);
    el.innerHTML = '<div><h3>GAME DAY DRINKS</h3><ul>' + drinks.map(function (it, i) { return '<li>' + (i % 2 ? A.martini({ stripes: true, liquid: C.orange, ink: C.ivory, bubbles: false }) : A.wine({ stripes: true, liquid: C.orange, ink: C.ivory })) + '<div><b>' + esc(it.name) + ' · ' + esc(TB.price(it)) + '</b><span>' + esc(it.notes || it.style) + '</span></div></li>'; }).join('')
      + sp.map(function (s) { return '<li>' + A.football({ ink: C.ivory }) + '<div><b>' + esc(s.text) + '</b><span>' + (s.sample ? 'Sample game day special' : 'Game day special') + '</span></div></li>'; }).join('') + '</ul></div>'
      + '<div><h3>WEEKEND ENTERTAINMENT</h3><ul>' + (ents.map(function (o) { return '<li><div class="date">' + TB.DOW3[TB.dowOf(o.date)].toUpperCase() + '<br><b>' + (+o.date.slice(8)) + '</b></div><div><b>' + esc(o.title) + '</b><span>' + esc(TB.eventWhen(o)) + (o.sample ? ' · sample event' : '') + '</span></div></li>'; }).join('') || '<li><div></div><div><span>Nothing posted yet for that weekend.</span></div></li>') + (d.gameday.entertainment ? '<li><div></div><div><span>' + esc(d.gameday.entertainment) + '</span></div></li>' : '') + '</ul></div>'
      + '<div><h3>' + label.toUpperCase() + '</h3><ul>' + (homes.map(function (x) { return '<li><div class="date">' + TB.MON3[+x.date.slice(5, 7) - 1].toUpperCase() + '<br><b>' + (+x.date.slice(8)) + '</b></div><div><b>' + esc(x.oppShort || x.opp) + (x.sport !== 'football' ? ' · ' + TB.SPORTS[x.sport].toLowerCase() : '') + '</b><span>' + (x.date.slice(0, 4) !== String(c.y) ? x.date.slice(0, 4) + ' · ' : '') + (x.time ? TB.t12(x.time, true) + ' Central' : 'time to be announced') + (x.note ? ' · ' + esc(x.note) : '') + '</span></div></li>'; }).join('') || '<li><div></div><div><span>Home dates will appear here when the schedule is announced.</span></div></li>') + '</ul></div>';
  };
  comps.aufine = function (el) { var ck = d.gameday.checked; el.textContent = 'The Tiny Bar is not affiliated with Auburn University. Schedules come from ESPN’s public feed and auburntigers.com' + (ck ? ', last checked ' + TB.dMD(TB.chi(new Date(ck)).ymd) : '') + ', and staff can correct them in the dashboard. Artwork is original.'; };

  /* ---------- events ---------- */
  function ticket(o) {
    var acts = '<button type="button" class="link" data-ics-event="' + esc(o.key) + '">Add to Calendar</button><button type="button" class="link" data-share="events.html" data-share-title="' + esc(o.title) + ' at The Tiny Bar, ' + TB.dShort(o.date) + '">Share Event</button>';
    if (o.type === 'gameday') acts = '<a class="link" href="auburn-weekends.html">Game day details</a>' + acts;
    else if (o.link) acts = '<a class="link" href="' + esc(o.link) + '" target="_blank" rel="noopener">' + esc(o.linkText || 'RSVP') + '</a>' + acts;
    else if (o.linkText) acts = '<button type="button" class="link" data-demo="On the live site this opens the ' + esc(o.linkText.toLowerCase()) + ' page for this event.">' + esc(o.linkText) + '</button>' + acts;
    return '<article class="ticket" data-type="' + esc(o.type) + '"><div class="ticket__date"><span>' + TB.DOW3[TB.dowOf(o.date)].toUpperCase() + '</span><b>' + (+o.date.slice(8)) + '</b><i>' + (o.type === 'gameday' ? 'GAME DAY' : TB.MON3[+o.date.slice(5, 7) - 1]) + '</i></div>'
      + '<div class="ticket__body"><h3>' + esc(o.title) + sample(o) + '</h3><p class="ticket__meta">' + [TB.eventWhen(o), TB.EVENT_TYPES[o.type] || '', o.price ? esc(o.price) : '', o.repeat === 'weekly' ? 'Every ' + TB.DOW[+o.dow] : ''].filter(Boolean).join(' · ') + '</p>' + (o.desc ? '<p>' + esc(o.desc) + '</p>' : '') + '<div class="ticket__acts">' + acts + '</div></div>'
      + '<div class="ticket__art' + (o.photo ? ' ticket__art--photo' : '') + '" aria-hidden="true">' + (o.photo ? '<img src="' + esc(TB.photo(o.photo, true)) + '" alt="" loading="lazy">' : A.spot(o.art || o.type, o.type === 'gameday' ? { ink: C.navy } : {})) + '</div></article>';
  }
  comps.events = function (el) { var list = TB.upcoming(d, +el.dataset.limit || 4); el.innerHTML = list.map(ticket).join('') || '<p class="empty">Nothing on the calendar right now. Thursday bingo will be back soon.</p>'; };
  comps.eventsPage = function (el) {
    var c = TB.chi(), all = TB.upcoming(d, 80, { days: 200 }), types = []; all.forEach(function (o) { if (types.indexOf(o.type) < 0) types.push(o.type); });
    if (st.evType && types.indexOf(st.evType) < 0) st.evType = '';
    $('.filters', el).innerHTML = '<button type="button" data-type="" aria-pressed="' + (!st.evType) + '">Everything</button>' + types.map(function (t) { return '<button type="button" data-type="' + t + '" aria-pressed="' + (st.evType === t) + '">' + esc(TB.EVENT_TYPES[t] || t) + '</button>'; }).join('');
    var seenSeries = {}, list = all.filter(function (o) { if (st.evType && o.type !== st.evType) return false; if (o.repeat !== 'weekly') return true; if (seenSeries[o.id]) return false; seenSeries[o.id] = 1; return true; });
    $$('[data-view]', el).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.view === st.evView); });
    $('[data-pane="list"]', el).hidden = st.evView !== 'list'; $('[data-pane="cal"]', el).hidden = st.evView !== 'cal';
    $('.tickets', el).innerHTML = list.slice(0, 24).map(ticket).join('') || '<p class="empty">No upcoming events of that kind. Try “Everything.”</p>';
    /* calendar */
    if (!st.calMonth) st.calMonth = c.ymd.slice(0, 7);
    var y = +st.calMonth.slice(0, 4), m = +st.calMonth.slice(5, 7), first = st.calMonth + '-01', start = TB.addDays(first, -TB.dowOf(first)), cells = '', byDay = {};
    TB.occurrences(d, start, TB.addDays(start, 41)).filter(function (o) { return (!st.evType || o.type === st.evType); }).forEach(function (o) { (byDay[o.date] = byDay[o.date] || []).push(o); });
    for (var i = 0; i < 42; i++) {
      var day = TB.addDays(start, i), out = day.slice(0, 7) !== st.calMonth, evs = byDay[day] || [], past = day < c.ymd;
      if (i === 35 && out) break;
      cells += '<button type="button" class="cal__day' + (out ? ' is-out' : '') + (day === c.ymd ? ' is-today' : '') + (TB.hoursFor(day, d).closed && !evs.length ? ' is-closed' : '') + '" data-day="' + day + '" aria-pressed="' + (st.calDay === day) + '" aria-label="' + TB.dLong(day) + (evs.length ? ', ' + evs.length + ' event' + (evs.length > 1 ? 's' : '') : ', no events') + '"' + (past ? ' style="opacity:.55"' : '') + '><b>' + (+day.slice(8)) + '</b>' + evs.slice(0, 3).map(function (o) { return '<span class="cal__ev" data-type="' + o.type + '">' + esc(o.type === 'gameday' ? (o.game.oppShort || o.game.opp) : o.title) + '</span>'; }).join('') + '<span class="cal__dots">' + evs.map(function (o) { return '<i data-type="' + o.type + '"></i>'; }).join('') + '</span></button>';
    }
    $('.cal', el).innerHTML = '<div class="cal__head"><button type="button" data-cal="-1" aria-label="Previous month">' + arrow('l') + '</button><h3>' + TB.MON[m - 1] + ' ' + y + '</h3><button type="button" data-cal="1" aria-label="Next month">' + arrow('r') + '</button></div><div class="cal__grid">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (x) { return '<div class="cal__dow">' + x.toUpperCase() + '</div>'; }).join('') + cells + '</div>';
    var det = $('.cal__detail', el), sel = st.calDay && byDay[st.calDay];
    if (st.calDay) { var hh = TB.hoursFor(st.calDay, d); det.innerHTML = '<h3 style="font:400 1.6rem/1.1 var(--f-display);margin-bottom:.9rem">' + TB.dLong(st.calDay) + ' <span class="small" style="font-family:var(--f-sans)">' + (hh.closed ? 'Bar closed' : 'Open ' + TB.range(hh.open, hh.close)) + '</span></h3><div class="tickets">' + ((sel || []).map(ticket).join('') || '<p class="empty">Nothing scheduled that day.</p>') + '</div>'; }
    else det.innerHTML = '<p class="small">Tap a day to see what’s on.</p>';
    if (el.dataset.bound) return; el.dataset.bound = '1';
    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-type]'), v = e.target.closest('[data-view]'), cm = e.target.closest('[data-cal]'), dy = e.target.closest('[data-day]');
      if (v) st.evView = v.dataset.view; else if (cm) { var a = st.calMonth.split('-').map(Number), n = new Date(Date.UTC(a[0], a[1] - 1 + (+cm.dataset.cal), 1)); st.calMonth = n.getUTCFullYear() + '-' + TB.pad(n.getUTCMonth() + 1); st.calDay = ''; }
      else if (dy) st.calDay = dy.dataset.day; else if (t && t.closest('.filters')) st.evType = t.dataset.type; else return;
      var keep = dy ? '[data-day="' + st.calDay + '"]' : cm ? '[data-cal="' + cm.dataset.cal + '"]' : v ? '[data-view="' + st.evView + '"]' : '[data-type="' + st.evType + '"]';
      comps.eventsPage(el); var f = $(keep, el); if (f) f.focus();
    });
  };

  /* ---------- private event inquiry ---------- */
  var TYPES = ['Birthday party', 'Graduation celebration', 'Bridal shower', 'Engagement party', 'Corporate gathering', 'Parents weekend', 'Alumni gathering', 'Private wine tasting', 'Something else'];
  var BUDGETS = ['Not sure yet', 'Under $500', '$500 to $1,000', '$1,000 to $2,000', '$2,000 and up'];
  var STEPS = ['About you', 'Your event', 'The details', 'Review'];
  comps.inq = function (el) {
    var f = st.form, c = TB.chi();
    function field(id, label, html, hint) { return '<div class="field" data-f="' + id + '"><label for="inq-' + id + '">' + label + '</label>' + html + (hint ? '<span class="hint">' + hint + '</span>' : '') + '<span class="err" role="alert" hidden></span></div>'; }
    function inp(id, type, extra) { return '<input id="inq-' + id + '" name="' + id + '" type="' + type + '" value="' + esc(f[id] || '') + '" ' + (extra || '') + '>'; }
    var body;
    if (st.sent) {
      body = '<div class="inq__body done">' + A.balloons() + '<h3>Thank you, ' + esc(st.sent.name.split(' ')[0]) + '. Your inquiry is in.</h3><p>' + esc(d.settings.replyWindow) + '</p>'
        + '<dl class="review" style="text-align:left"><dt>Event</dt><dd>' + esc(st.sent.type) + '</dd><dt>Date</dt><dd>' + (st.sent.date ? TB.dLong(st.sent.date) + ', ' + st.sent.date.slice(0, 4) : 'Flexible') + '</dd><dt>Guests</dt><dd>' + esc(st.sent.guests) + '</dd></dl>'
        + '<p class="demo-note">This is a demonstration. No email was sent and nothing left this browser. On the live site this would email the bar and the guest. <a class="link" href="admin.html#inquiries">See how it lands in the staff dashboard</a></p><button type="button" class="btn btn--ivory" data-inq="again">Start another inquiry</button></div>';
      el.innerHTML = body; return;
    }
    if (st.step === 0) body = '<h3>First, who should we reply to?</h3>' + field('name', 'Your name', inp('name', 'text', 'autocomplete="name" required')) + '<div class="row2">' + field('email', 'Email', inp('email', 'email', 'autocomplete="email" required')) + field('phone', 'Phone', inp('phone', 'tel', 'autocomplete="tel" inputmode="tel"'), 'Optional, if a call is easier.') + '</div>';
    else if (st.step === 1) body = '<h3>What are we celebrating?</h3><fieldset class="picks field" data-f="type"><legend class="sr">Event type</legend>' + TYPES.map(function (t) { return '<label><input type="radio" name="type" value="' + esc(t) + '"' + (f.type === t ? ' checked' : '') + '>' + esc(t) + '</label>'; }).join('') + '<span class="err" role="alert" hidden style="grid-column:1/-1"></span></fieldset><div class="row2">' + field('date', 'Preferred date', inp('date', 'date', 'min="' + c.ymd + '"'), 'Leave blank if you’re flexible.') + field('guests', 'Estimated guest count', inp('guests', 'number', 'min="1" max="500" inputmode="numeric" required')) + '</div>';
    else if (st.step === 2) body = '<h3>Anything else we should know?</h3>' + field('budget', 'Estimated budget', '<select id="inq-budget" name="budget">' + BUDGETS.map(function (b) { return '<option' + (f.budget === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select>') + field('notes', 'Additional information', '<textarea id="inq-notes" name="notes" rows="5">' + esc(f.notes || '') + '</textarea>', 'Timing, the occasion, food and drink ideas, anything helpful.');
    else body = '<h3>Does this look right?</h3><dl class="review"><dt>Name</dt><dd>' + esc(f.name) + '</dd><dt>Email</dt><dd>' + esc(f.email) + '</dd><dt>Phone</dt><dd>' + esc(f.phone || 'Not given') + '</dd><dt>Event</dt><dd>' + esc(f.type) + '</dd><dt>Date</dt><dd>' + (f.date ? TB.dLong(f.date) + ', ' + f.date.slice(0, 4) : 'Flexible') + '</dd><dt>Guests</dt><dd>' + esc(f.guests) + '</dd><dt>Budget</dt><dd>' + esc(f.budget || BUDGETS[0]) + '</dd><dt>Notes</dt><dd>' + esc(f.notes || 'None') + '</dd></dl><p class="demo-note">Demonstration only: sending saves this inquiry in this browser so you can see it arrive in the staff dashboard. Nothing is emailed.</p>';
    el.innerHTML = '<ol class="inq__steps">' + STEPS.map(function (s, i) { return '<li' + (i === st.step ? ' aria-current="step"' : '') + (i < st.step ? ' class="done"' : '') + '><b>' + (i + 1) + '</b><span>' + s + '</span></li>'; }).join('') + '</ol><form novalidate><div class="inq__body">' + body + '</div><div class="inq__foot">' + (st.step ? '<button type="button" class="btn btn--ivory" data-inq="back">Back</button>' : '<span></span>') + '<button type="submit" class="btn btn--teal">' + (st.step === 3 ? 'Send inquiry' : 'Continue') + '</button></div></form>';
    if (el.dataset.bound) return; el.dataset.bound = '1';
    function grab() { $$('input, select, textarea', el).forEach(function (n) { if (n.type === 'radio') { if (n.checked) st.form[n.name] = n.value; } else st.form[n.name] = n.value.trim(); }); }
    function bad(id, msg) { var w = $('[data-f="' + id + '"]', el); if (!w) return; w.classList.add('bad'); var e = $('.err', w); e.textContent = msg; e.hidden = false; return w; }
    function check() {
      $$('.bad', el).forEach(function (n) { n.classList.remove('bad'); }); $$('.err', el).forEach(function (n) { n.hidden = true; });
      var f2 = st.form, firstBad = null;
      if (st.step === 0) { if (!f2.name) firstBad = bad('name', 'Add your name so we know who to reply to.') || firstBad; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f2.email || '')) firstBad = firstBad || bad('email', 'Enter an email address like name@example.com.'); else if (!f2.name) {} }
      if (st.step === 1) { if (!f2.type) firstBad = bad('type', 'Choose the kind of event.'); if (!(+f2.guests > 0)) firstBad = firstBad || bad('guests', 'Add a rough guest count. A guess is fine.'); else if (!f2.type) {} if (f2.date && f2.date < TB.chi().ymd) firstBad = firstBad || bad('date', 'That date has passed. Pick a future date or leave it blank.'); }
      if (firstBad) { var n = $('input, select', firstBad); if (n) n.focus(); return false; } return true;
    }
    el.addEventListener('submit', function (e) {
      e.preventDefault(); grab(); if (!check()) return;
      if (st.step < 3) { st.step++; comps.inq(el); focusTop(); return; }
      var f2 = st.form; st.sent = TB.inbox.add({ name: f2.name, email: f2.email, phone: f2.phone || '', type: f2.type, date: f2.date || '', guests: +f2.guests, budget: f2.budget || BUDGETS[0], notes: f2.notes || '' });
      st.form = {}; st.step = 0; comps.inq(el); focusTop(); toast('Inquiry saved to the demo dashboard');
    });
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-inq]'); if (!b) return; if (b.dataset.inq === 'back') { grab(); st.step--; } else { st.sent = null; } comps.inq(el); focusTop(); });
    function focusTop() { var h = $('h3', el); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
  };

  /* ---------- gallery ---------- */
  comps.gallery = function (el) {
    var list = d.gallery.filter(function (g) { return !el.dataset.home || g.home; }); if (el.dataset.home) list = list.slice(0, 6);
    el.innerHTML = list.map(function (g) { return '<button type="button" class="polaroid" data-lb="' + esc(g.id) + '" aria-label="Open photo: ' + esc(g.caption) + '"><img src="' + esc(TB.photo(g.img, true)) + '" alt="" loading="lazy"><span>' + esc(g.caption) + '</span></button>'; }).join('');
  };
  var lb = null, lbi = 0, lbFrom = null;
  function lbOpen(id, from) {
    var list = d.gallery; lbi = Math.max(0, list.map(function (g) { return g.id; }).indexOf(id)); lbFrom = from;
    if (!lb) {
      lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer'); lb.tabIndex = -1;
      lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><div class="lb__bar"><button type="button" data-lbgo="-1" aria-label="Previous photo">' + arrow('l') + '</button><span></span><button type="button" data-lbgo="1" aria-label="Next photo">' + arrow('r') + '</button><button type="button" data-lbgo="0">Close</button></div>';
      document.body.appendChild(lb);
      lb.addEventListener('click', function (e) { var b = e.target.closest('[data-lbgo]'); if (b) { +b.dataset.lbgo ? lbShow(lbi + (+b.dataset.lbgo)) : lbClose(); } else if (e.target === lb || e.target.tagName === 'FIGURE') lbClose(); });
      lb.addEventListener('keydown', function (e) { if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowRight') lbShow(lbi + 1); if (e.key === 'ArrowLeft') lbShow(lbi - 1); if (e.key === 'Tab') { var f = $$('button', lb), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } });
      var sx = 0; lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true }); lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) lbShow(lbi + (dx < 0 ? 1 : -1)); });
    }
    lbShow(lbi, true); lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; $('[data-lbgo="1"]', lb).focus();
  }
  function lbShow(i, now) {
    var list = d.gallery, n = list.length; lbi = (i + n) % n; var g = list[lbi], im = $('img', lb);
    function set() { im.src = TB.photo(g.img); im.alt = g.caption; $('figcaption', lb).textContent = g.caption; $('.lb__bar span', lb).textContent = (lbi + 1) + ' of ' + n; im.classList.remove('swap'); }
    if (now || reduce) return set(); im.classList.add('swap'); setTimeout(set, 220);
  }
  function lbClose() { lb.classList.remove('open'); document.documentElement.style.overflow = ''; if (lbFrom && document.contains(lbFrom)) lbFrom.focus(); }

  /* ---------- visit ---------- */
  comps.hours = function (el) { var c = TB.chi(); el.innerHTML = '<caption class="sr">Regular hours</caption><tbody>' + TB.weekRows(d).map(function (r) { return '<tr class="' + (r.has(c.dow) ? 'is-today' : '') + (r.closed ? ' is-closed' : '') + '"><th scope="row">' + r.days + '</th><td>' + r.text + '</td></tr>'; }).join('') + '</tbody>'; };
  comps.visitStatus = function (el) { var s = TB.status(d); el.classList.toggle('is-open', s.open); el.innerHTML = '<i></i>' + esc(s.label + (s.detail ? ', ' + s.detail : '')); };
  comps.specialHours = function (el) {
    var list = TB.upcomingSpecialHours(d, null, 8).map(function (s) { return '<li><b>' + TB.dShort(s.date) + '</b><span>' + (s.kind === 'closed' ? 'Closed' : TB.range(s.open, s.close)) + (s.label ? ' · ' + esc(s.label) : '') + '</span></li>'; }), m = d.gameday.mode;
    if (TB.gamedayOn(d) && m.useHours && m.date >= TB.chi().ymd) list.unshift('<li><b>' + TB.dShort(m.date) + '</b><span>' + TB.range(m.open, m.close) + ' · Game day hours</span></li>');
    el.innerHTML = list.join('') || '<li style="display:block">No holiday or special hours are posted right now. When staff add them in the dashboard they appear here and override the regular hours for that day.</li>';
  };
  comps.contact = function (el) { var s = d.settings; el.innerHTML = '<a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a>' + (s.phone ? '<a href="tel:' + esc(s.phone.replace(/[^\d+]/g, '')) + '">' + esc(s.phone) + '</a>' : '') + (s.instagram ? '<a href="' + esc(s.instagram) + '" target="_blank" rel="noopener">Instagram ' + esc(s.instagramHandle || '') + '</a>' : '') + (s.facebook ? '<a href="' + esc(s.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '') + '<span class="small">' + esc(s.replyWindow) + '</span>'; };
  comps.handle = function (el) { el.textContent = d.settings.instagramHandle || ''; };
  comps.news = function (el) {
    if (el.dataset.bound) return; el.dataset.bound = '1';
    el.addEventListener('submit', function (e) { e.preventDefault(); var i = $('input', el), v = i.value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast('Enter an email address like name@example.com'); i.focus(); return; } TB.subs.add(v); i.value = ''; toast('You’re on the list (demo: saved in this browser only)'); });
  };

  /* ---------- Auburn weekends page ---------- */
  function dateRow(label, text, tba) { return '<li><b' + (tba ? ' class="tba"' : '') + '>' + label + '</b><span' + (tba ? ' class="tba"' : '') + '>' + text + '</span></li>'; }
  function yr(ymd) { return ymd.slice(0, 4) !== String(TB.chi().y) ? ' ’' + ymd.slice(2, 4) : ''; }
  function gameRow(g) { return dateRow(TB.dMD(g.date) + (g.end ? '–' + (+g.end.slice(8)) : '') + yr(g.date), esc((g.site === 'away' ? 'at ' : g.site === 'neutral' ? 'vs. ' : '') + (g.oppShort || g.opp)) + (g.note ? ' · ' + esc(g.note) : '') + ' · ' + (g.time ? TB.t12(g.time, true) + ' Central' : 'time to be announced') + (g.site === 'neutral' && g.city ? ' · ' + esc(g.city) : '')); }
  function campus(kinds) { return (d.gameday.dates || []).filter(function (x) { return kinds.indexOf(x.kind) > -1 && (x.tba || (x.end || x.start) >= TB.chi().ymd); }).map(function (x) { return dateRow(x.tba ? 'To come' : TB.dMD(x.start) + (x.end ? '–' + (x.end.slice(5, 7) === x.start.slice(5, 7) ? +x.end.slice(8) : TB.dMD(x.end)) : '') + yr(x.start), esc(x.label) + (x.note ? ' · ' + esc(x.note) : ''), x.tba); }); }
  comps.seasons = function (el) {
    var book = '<a class="link" href="private-events.html">Inquire about a private event</a>', fb = TB.games(d, 'football'), fbHome = fb.filter(function (g) { return g.site === 'home'; });
    var S = [
      ['Football Saturdays', A.football({ ink: C.navy }), esc(d.hours.footballNote || '') + ' Kickoff times go up here as soon as they’re announced.', (fb.filter(function (g) { return g.site !== 'home'; }).slice(0, 1).concat(fbHome)).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 8).map(gameRow), ''],
      ['Basketball season', '<svg class="art" viewBox="0 0 400 300" aria-hidden="true">' + A.arenaInner() + '</svg>', 'Home games at Neville Arena, a short drive from the bar. Stop in before tip-off or after the final buzzer on the nights we’re open.', TB.games(d, 'mbb', null, { home: true }).slice(0, 6).map(gameRow).concat(campus(['basketball'])), ''],
      ['Baseball weekends', A.baseball({ ink: C.navy }), 'Spring series at Plainsman Park. Dates can shift for television, so check back the week of.', TB.games(d, 'baseball', null, { home: true }).slice(0, 6).map(gameRow), ''],
      ['Graduation celebrations', A.gradcap({ ink: C.navy }), 'Raise a glass to the graduate. Commencement weekends fill up, so inquire early.', campus(['graduation']), book],
      ['Parents weekends', A.flute({ ink: C.navy }), 'In town to see your student? Bring them along (if they’re 21) or enjoy the night off.', campus(['parents']), book],
      ['Homecoming', A.pennant({ text: 'WELCOME HOME', size: 19 }), 'Back on the Plains for homecoming weekend.', campus(['homecoming']), ''],
      ['Sorority and fraternity gatherings', A.coupe({ ink: C.navy, liquid: C.rose }), 'Alumnae meetups, date nights and chapter get-togethers for the 21-and-up crowd.', [], book],
      ['Alumni reunions', A.samford(), 'Getting the old crowd back together? Tell us the weekend and the headcount.', [], book],
      ['Special Auburn events', A.oaks(), 'The other dates worth planning around.', campus(['campus', 'football']), '']
    ];
    el.innerHTML = S.map(function (s) { return '<article class="season"><div class="season__art" aria-hidden="true">' + s[1] + '</div><div><h3>' + s[0] + '</h3><p>' + s[2] + '</p>' + (s[4] ? '<p style="margin-top:.7rem">' + s[4] + '</p>' : '') + '</div><ul class="season__dates">' + (s[3].length ? s[3].join('') : (s[4] ? '<li style="display:block" class="tba">Any weekend we’re open. Pick a date in the inquiry form.</li>' : '<li style="display:block" class="tba">Dates will appear here once they’re announced.</li>')) + '</ul></article>'; }).join('');
  };
  function weekends() {
    var c = TB.chi(), fri = TB.addDays(c.ymd, (5 - c.dow + 7) % 7), out = [];
    if (c.dow === 6 || c.dow === 0) fri = TB.addDays(c.ymd, c.dow === 6 ? -1 : -2);
    for (var i = 0; i < 56 && out.length < 16; i++) {
      var f = TB.addDays(fri, i * 7), su = TB.addDays(f, 2);
      var games = d.gameday.games.filter(function (g) { return (g.end || g.date) >= f && g.date <= su; }), dates = (d.gameday.dates || []).filter(function (x) { return x.start && (x.end || x.start) >= f && x.start <= su; });
      var evs = TB.occurrences(d, f, su, { games: false }).filter(function (o) { return o.repeat !== 'weekly'; });
      if (!games.length && !dates.length && !evs.length && i > 1) continue;
      var lead = games.filter(function (g) { return g.sport === 'football'; })[0] || games.filter(function (g) { return g.site === 'home'; })[0] || games[0];
      out.push({ fri: f, label: lead ? TB.SPORTS[lead.sport].replace('Men’s b', 'B') + (lead.site === 'home' ? ' vs. ' : lead.site === 'away' ? ' at ' : ' vs. ') + (lead.oppShort || lead.opp) : dates[0] ? dates[0].label : evs[0] ? evs[0].title : 'An easy weekend', games: games, dates: dates });
    }
    return out;
  }
  comps.planner = function (el) {
    var list = weekends(); if (!list.length) return; if (!list.some(function (w) { return w.fri === st.plan; })) st.plan = list[0].fri;
    var w = list.filter(function (x) { return x.fri === st.plan; })[0];
    $('.plan__list', el).innerHTML = list.map(function (x) { return '<button type="button" data-fri="' + x.fri + '" aria-pressed="' + (x.fri === st.plan) + '"><b>' + TB.dMD(x.fri).toUpperCase() + '–' + (+TB.addDays(x.fri, 2).slice(8)) + '</b><span>' + esc(x.label) + '</span></button>'; }).join('');
    var days = [0, 1, 2].map(function (n) {
      var y = TB.addDays(w.fri, n), h = TB.hoursFor(y, d), items = [];
      if (!h.closed) TB.specialsFor(y, d).forEach(function (s) { items.push(esc(s.name) + (s.happy ? ', ' + TB.range(s.start, s.end) : '')); });
      TB.occurrences(d, y, y, { games: false }).forEach(function (o) { items.push(esc(o.title) + (o.start ? ', ' + TB.t12(o.start) : '') + (o.sample ? ' (sample)' : '')); });
      w.games.filter(function (g) { return g.date <= y && (g.end || g.date) >= y; }).forEach(function (g) { items.push('<b>' + TB.SPORTS[g.sport] + ':</b> ' + (g.site === 'away' ? 'at ' : 'vs. ') + esc(g.oppShort || g.opp) + ', ' + (g.time && !g.end ? TB.t12(g.time, true) + ' Central' : 'time to be announced') + ' (' + TB.siteLabel(g).toLowerCase() + ')'); });
      w.dates.filter(function (x) { return x.start <= y && (x.end || x.start) >= y; }).forEach(function (x) { items.push('<b>Auburn:</b> ' + esc(x.label)); });
      return '<div class="plan__day' + (h.closed ? ' is-closed' : '') + '"><h4>' + TB.dShort(y).toUpperCase() + '</h4><p class="hrs">' + (h.closed ? 'Bar closed' : 'Open ' + TB.range(h.open, h.close)) + (h.label ? ' <span class="small">(' + esc(h.label) + ')</span>' : '') + '</p>' + (items.length ? '<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    }).join('');
    $('.plan__out', el).innerHTML = '<h3>' + esc(w.label) + '</h3><p>' + TB.dLong(w.fri) + ' through ' + TB.dLong(TB.addDays(w.fri, 2)) + '. ' + esc(d.hours.footballNote && w.games.some(function (g) { return g.sport === 'football' && g.site === 'home'; }) ? d.hours.footballNote : '') + '</p><div class="plan__days">' + days + '</div><div class="btns"><a class="btn btn--sm btn--cream" href="' + TB.mapsDir(d) + '" target="_blank" rel="noopener">Directions to the bar</a><a class="btn btn--sm btn--cream" href="private-events.html">Book a group</a><button type="button" class="btn btn--sm btn--cream" data-share="auburn-weekends.html#planner" data-share-title="Auburn weekend at The Tiny Bar: ' + esc(w.label) + '">Share this weekend</button></div>';
    if (el.dataset.bound) return; el.dataset.bound = '1';
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-fri]'); if (!b) return; st.plan = b.dataset.fri; comps.planner(el); var n = $('[data-fri="' + st.plan + '"]', el); if (n) n.focus(); });
  };
  comps.aumap = function (el) {
    if (el.dataset.bound) return; el.dataset.bound = '1';
    function pick(k) {
      st.place = st.place === k ? '' : k;
      $$('.route', el).forEach(function (r) { r.classList.toggle('on', r.dataset.route === st.place); }); $$('.pin', el).forEach(function (p) { p.classList.toggle('on', p.dataset.pin === st.place); });
      $$('[data-place]', el).forEach(function (li) { var on = li.dataset.place === st.place; li.classList.toggle('on', on); $('button', li).setAttribute('aria-expanded', on); });
    }
    el.addEventListener('click', function (e) { var li = e.target.closest('[data-place]'), pin = e.target.closest('[data-pin]'); if (e.target.closest('a')) return; if (li) pick(li.dataset.place); else if (pin) pick(pin.dataset.pin); });
    el.addEventListener('keydown', function (e) { var pin = e.target.closest('[data-pin]'); if (pin && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(pin.dataset.pin); } });
    pick('toomers');
  };

  /* ---------- shared actions: calendar files, share, demo links, lightbox ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-ics-special]'))) {
      var s = d.specials.filter(function (x) { return x.id === b.dataset.icsSpecial; })[0], y = s && TB.nextSpecialDate(s, d); if (!s || !y) return toast('That special is not on the schedule right now');
      TB.download(s.id + '.ics', TB.ics({ key: s.id, title: s.name, date: y, start: s.start, end: s.end, desc: s.offers.join('. '), rule: s.days.map(function (n) { return DAYCODE[n]; }).join(',') }, d)); toast('Calendar file downloaded. It repeats every week.');
    } else if ((b = t.closest('[data-ics-event]'))) {
      var c = TB.chi(), o = TB.occurrences(d, TB.addDays(c.ymd, -1), TB.addDays(c.ymd, 220)).filter(function (x) { return x.key === b.dataset.icsEvent; })[0]; if (!o) return;
      TB.download('tiny-bar-' + o.date + '.ics', TB.ics({ key: o.key, title: o.title, date: o.date, start: o.start, end: o.end, desc: o.desc }, d)); toast('Calendar file downloaded');
    } else if ((b = t.closest('[data-ics-game]'))) {
      var g = d.gameday.games.filter(function (x) { return x.id === b.dataset.icsGame; })[0]; if (!g) return;
      TB.download('auburn-' + g.date + '.ics', TB.ics({ key: g.id, title: 'Auburn ' + (g.site === 'away' ? 'at ' : 'vs. ') + (g.oppShort || g.opp) + ' game day', date: g.date, start: g.time || '', end: '', desc: (g.note ? g.note + '. ' : '') + (g.time ? 'Kickoff ' + TB.t12(g.time, true) + ' Central' + (g.tv ? ' on ' + g.tv : '') : 'Kickoff time not announced yet') }, d)); toast('Calendar file downloaded');
    } else if ((b = t.closest('[data-share]'))) {
      var url = new URL(b.dataset.share, location.href).href.replace(/[?&](preview|now|gameday)=[^&#]*/g, ''), title = b.dataset.shareTitle || document.title;
      if (navigator.share) navigator.share({ title: title, text: title, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(title + ' ' + url).then(function () { toast('Link copied. Paste it to a friend.'); }, function () { toast(url); });
      else toast(url);
    } else if ((b = t.closest('[data-demo]'))) toast(b.dataset.demo);
    else if ((b = t.closest('[data-lb]'))) lbOpen(b.dataset.lb, b);
  });

  /* ---------- page furniture ---------- */
  function drawer() {
    var dr = $('#drawer'), btn = $('.menu-btn'); if (!dr || !btn) return;
    function set(open) { dr.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); document.documentElement.style.overflow = open ? 'hidden' : ''; if (open) dr.focus(); else btn.focus(); }
    btn.addEventListener('click', function () { set(true); }); $('.drawer__close', dr).addEventListener('click', function () { set(false); });
    dr.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); if (e.key === 'Tab') { var f = $$('a, button', dr), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
  }
  function reveal() {
    var els = $$('.rv'); if (reduce || !('IntersectionObserver' in window)) return els.forEach(function (n) { n.classList.add('in'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    els.forEach(function (n) { io.observe(n); });
    /* anything scrolled past in a hurry still shows */
    var tick = 0; window.addEventListener('scroll', function () { if (tick) return; tick = setTimeout(function () { tick = 0; var vh = window.innerHeight; $$('.rv:not(.in)').forEach(function (n) { if (n.getBoundingClientRect().top < vh * .9) n.classList.add('in'); }); }, 120); }, { passive: true });
  }
  function transitions() {
    if (reduce) return;
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target === '_blank') return;
      var u = new URL(a.href, location.href); if (u.origin !== location.origin || u.pathname === location.pathname || /admin|display/.test(u.pathname)) return;
      e.preventDefault(); document.body.classList.add('leaving'); setTimeout(function () { location.href = a.href; }, 170);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });
  }
  function render(only) {
    d = TB.data(); document.body.classList.toggle('gameday', gdOn());
    var sec = d.settings.sections || {}; $$('[data-section]').forEach(function (n) { n.hidden = sec[n.dataset.section] === false; });
    $$('[data-c]').forEach(function (el) { var k = el.dataset.c; if (only && only.indexOf(k) < 0) return; if (comps[k]) try { comps[k](el); } catch (err) { console.error('component ' + k, err); } });
    tickCounts();
  }
  render(); drawer(); reveal(); transitions();
  TB.on(function () { render(); });
  setInterval(tickCounts, 1000);
  setInterval(function () { render(['ribbons', 'status', 'heroToday', 'today', 'visitStatus', 'specials', 'gdhero']); }, 30000);
  var sc = function () { document.body.classList.toggle('scrolled', window.scrollY > 30); }; window.addEventListener('scroll', sc, { passive: true }); sc();
})();
