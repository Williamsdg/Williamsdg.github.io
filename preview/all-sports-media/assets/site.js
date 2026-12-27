window.ASM_GAME_DIRS=["hatton-east-lawrence","demo-gbb-lc-el","demo-vb-hat-lc","demo-sb-el-hat","demo-bsb-lc-el","demo-sb-hat-lc","demo-gbb-hat-lc","demo-bsb-hat-el","demo-vb-el-hat","demo-sb-lc-el"];
/* ALL Sports Media concept: public site shell. One page load, client-side routes, so the radio keeps playing. */
(function () {
  'use strict';
  var A = window.ASM, D = A.D, T = A.T, V = window.ASMV, ART = window.ASMART, esc = V.esc, ic = ART.icon;
  var BASE = new URL(window.ASM_ROOT || './', location.href).pathname;
  var S = window.ASMSITE = { ui: {}, pages: {}, act: {}, BASE: BASE };
  var main, app, lastKey = '';

  S.href = function (r) { return BASE + (r || ''); };
  S.gameHref = function (g) { return S.href('game/' + (g.demo && S.GAME_DIRS.indexOf(g.id) >= 0 ? g.id + '/' : '?id=' + encodeURIComponent(g.id))); };
  S.GAME_DIRS = window.ASM_GAME_DIRS || [];
  S.schoolHref = function (id) { return S.href('schools/' + D.SCHOOLS[id].slug + '/'); };
  S.fav = function () { var f = A.visitor().fav; return D.SCHOOLS[f] ? f : ''; };
  S.order = function () { var f = S.fav(); return f ? [f].concat(D.ORDER.filter(function (x) { return x !== f; })) : D.ORDER.slice(); };

  function where() {
    var p = location.pathname; if (p.indexOf(BASE) === 0) p = p.slice(BASE.length);
    p = p.replace(/index\.html$/, ''); if (p && p.slice(-1) !== '/') p += '/';
    return { path: p, q: new URLSearchParams(location.search), hash: location.hash.slice(1) };
  }
  function resolve(w) {
    var p = w.path, m;
    if (p === '') return { name: 'home' };
    if ((m = p.match(/^schools\/([a-z-]+)\/$/))) { var id = D.ORDER.filter(function (k) { return D.SCHOOLS[k].slug === m[1]; })[0]; return id ? { name: 'school', id: id } : { name: 'missing' }; }
    if ((m = p.match(/^game\/([a-z0-9-]+)\/$/))) return { name: 'game', id: m[1] };
    var map = { 'listen/': 'listen', 'schools/': 'schools', 'scores/': 'scores', 'schedule/': 'schedule', 'game/': 'game', 'news/': 'news', 'news/story/': 'story', 'athletes/': 'athletes', 'alumni/': 'alumni', 'glory-days/': 'glory', 'glory-days/episode/': 'episode', 'podcasts/': 'podcasts', 'replays/': 'replays', 'advertise/': 'advertise', 'community/': 'community', 'about/': 'about', 'privacy/': 'privacy', 'accessibility/': 'accessibility', 'search/': 'search', 'credits/': 'credits' };
    return map[p] ? { name: map[p], id: w.q.get('id') || '' } : { name: 'missing' };
  }

  /* ---------- chrome ---------- */
  var NAV = [
    ['Home', ''], ['Listen Live', 'listen/'],
    ['Schools', 'schools/', D.ORDER.map(function (id) { return [D.SCHOOLS[id].name + ' ' + D.SCHOOLS[id].mascot, 'schools/' + D.SCHOOLS[id].slug + '/']; })],
    ['Scores', 'scores/'], ['Schedule', 'schedule/'],
    ['Sports', 'scores/', Object.keys(D.SPORTS).filter(function (k) { return k !== 'track'; }).map(function (k) { return [D.SPORTS[k].name, 'scores/?sport=' + k]; })],
    ['Athlete Spotlights', 'athletes/'], ['Podcasts', 'podcasts/'], ['News', 'news/'], ['Advertise', 'advertise/'],
    ['More', '', [['Where Are They Now', 'alumni/'], ['Glory Days', 'glory-days/'], ['Broadcast Replays', 'replays/'], ['Community', 'community/'], ['About and Contact', 'about/'], ['Search', 'search/']]]
  ];
  function anyLive() { return A.games({ state: 'live' }).filter(function (g) { return g.station; }); }
  function navHtml(mobile) {
    var w = where();
    return NAV.map(function (n, i) {
      var cur = n[1] === w.path && !n[2] ? ' aria-current="page"' : '';
      if (!n[2]) return '<li><a href="' + S.href(n[1]) + '"' + cur + (n[0] === 'Listen Live' ? ' class="nav-listen"' : '') + '>' + n[0] + '</a></li>';
      var sub = n[2].map(function (s) { return '<li><a href="' + S.href(s[1]) + '">' + esc(s[0]) + '</a></li>'; }).join('');
      if (mobile) return '<li class="m-group"><span>' + n[0] + '</span><ul>' + sub + '</ul></li>';
      return '<li class="has-sub"><button type="button" aria-expanded="false" aria-controls="sub' + i + '" data-act="sub">' + n[0] + ic('down', 'ic ic-s') + '</button><ul id="sub' + i + '" class="sub">' + sub + '</ul></li>';
    }).join('');
  }
  function stripGame(g) {
    var h = A.team(g.home), a = A.team(g.away), w = A.winner(g), live = A.isLive(g), sc = V.showScore(g);
    function row(t, id, side) { return '<span class="sbt' + (w && w !== side ? ' lost' : '') + '" style="--tc:' + t.c1 + '">' + V.logo(id) + '<b>' + esc(t.abbr) + '</b><em>' + (sc ? A.pts(g, side) : '') + '</em></span>'; }
    var st = live ? '<span class="sb-live"><i class="pulse"></i>' + esc(g.status === 'live' ? A.periodLabel(g) : A.statusLabel(g)) + '</span>' + (g.status === 'live' && A.hasClock(g) ? '<span class="sb-clock" data-clock="' + g.id + '">' + A.clockText(g) + '</span>' : '')
      : '<span class="sb-st">' + esc(g.status === 'scheduled' ? T.rel(g.at).replace(/,.*$/, '') : A.periodLabel(g)) + '</span><span class="sb-sub">' + esc(g.status === 'scheduled' ? (g.timeTBD ? 'TBA' : T.time(g.at)) : g.status === 'pregame' ? T.time(g.at) : T.md(g.at)) + '</span>';
    return '<li class="sb' + (live ? ' is-live' : '') + '"><a class="sb-a" href="' + S.gameHref(g) + '" aria-label="' + esc(a.name + ' at ' + h.name + ', ' + V.sportName(g) + ', ' + A.statusLabel(g)) + '"><span class="sb-sp">' + esc(D.SPORTS[g.sport].short) + (g.demo ? ' <i>Demo</i>' : '') + '</span><span class="sb-teams">' + row(a, g.away, 'a') + row(h, g.home, 'h') + '</span><span class="sb-meta">' + st + '</span></a>' +
      (g.station && (live || g.status === 'pregame') ? '<button class="sb-listen" type="button" data-act="listen" data-station="' + g.station + '" aria-label="Listen to ' + esc(A.school(g.station).station) + '">' + ic('play', 'ic ic-s') + 'Listen</button>' : '') + '</li>';
  }
  function stripGames() {
    var now = Date.now(), fav = S.fav();
    var live = A.games({ state: 'live' }), up = A.games({ from: now - 4 * 3600000, to: now + 9 * 86400000 }).filter(function (g) { return !A.isLive(g) && !A.isOver(g); }).slice(0, 9),
      fin = A.games({ state: 'final', desc: true }).slice(0, 5);
    var list = live.concat(up, fin);
    if (fav) list.sort(function (x, y) { var fx = (x.home === fav || x.away === fav) ? 0 : 1, fy = (y.home === fav || y.away === fav) ? 0 : 1, lx = A.isLive(x) ? 0 : 1, ly = A.isLive(y) ? 0 : 1; return lx - ly || fx - fy || 0; });
    return list;
  }
  function stripHtml() {
    var sp = A.sponsorsFor('scoreboard')[0];
    return '<div class="strip-in"><div class="strip-h"><b>Scores</b>' + (sp ? '<span>Presented by ' + esc(sp.name) + ' <i>Demo</i></span>' : '<span>Central Time</span>') + '</div>' +
      '<ul class="strip-list" tabindex="0" aria-label="Scores and upcoming games, scroll sideways">' + stripGames().map(stripGame).join('') + '</ul><a class="strip-all" href="' + S.href('scores/') + '">View all scores' + ic('right', 'ic ic-s') + '</a></div>';
  }
  function headerHtml() {
    var live = anyLive(), fav = S.fav();
    return '<div class="hdr-top"><a class="brand" href="' + S.href('') + '"><img src="' + V.asset('img/asm-badge-192.png') + '" alt="" width="64" height="64"><span><b>ALL Sports Media</b><i>Lawrence County, Alabama</i></span></a>' +
      '<div class="hdr-tools">' + (fav ? '<a class="fav-chip" href="' + S.schoolHref(fav) + '" style="' + V.theme(fav) + '">' + V.logo(fav) + '<span>My school<b>' + esc(A.school(fav).name) + '</b></span></a>' : '') +
      '<a class="tool" href="' + S.href('search/') + '" aria-label="Search">' + ic('search') + '</a>' +
      '<button class="btn btn-live' + (live.length ? ' on' : '') + '" type="button" data-act="listen">' + (live.length ? '<i class="pulse"></i>' : ic('radio')) + '<span>Listen Live</span></button>' +
      '<button class="tool menu-btn" type="button" data-act="menu" aria-expanded="false" aria-controls="mnav" aria-label="Menu">' + ic('menu') + '</button></div></div>' +
      '<nav class="nav" aria-label="Main"><a class="nav-badge" href="' + S.href('') + '" aria-label="ALL Sports Media home"><img src="' + V.asset('img/asm-badge-96.png') + '" alt="" width="40" height="40"></a><ul>' + navHtml(false) + '</ul>' +
      '<button class="btn btn-live btn-sm nav-live' + (live.length ? ' on' : '') + '" type="button" data-act="listen">' + (live.length ? '<i class="pulse"></i>' : ic('radio')) + '<span>Listen Live</span></button></nav>' +
      '<div class="mnav" id="mnav" hidden><ul>' + navHtml(true) + '</ul></div>';
  }
  function footerHtml() {
    var stories = A.state.stories.filter(function (s) { return s.status === 'published'; }).sort(function (a, b) { return (a.demo ? 1 : 0) - (b.demo ? 1 : 0) || (a.date < b.date ? 1 : -1); }).slice(0, 4);
    return '<div class="ftr-yard" aria-hidden="true"></div><div class="wrap ftr-grid">' +
      '<div class="ftr-brand"><img src="' + V.asset('img/asm-badge-192.png') + '" alt="ALL Sports Media" width="96" height="96" loading="lazy"><p class="ftr-motto">Positively promoting local athletes</p><p>' + esc(D.network.mission) + '</p>' +
      '<p class="ftr-contact"><a href="' + D.network.phoneHref + '">' + ic('phone') + D.network.phone + '</a><a href="mailto:' + D.network.email + '">' + ic('mail') + D.network.email + '</a></p></div>' +
      '<div class="ftr-col"><h3>Schools</h3><ul>' + D.ORDER.map(function (id) { var s = D.SCHOOLS[id]; return '<li><a href="' + S.schoolHref(id) + '">' + s.name + ' ' + s.mascot + '</a></li>'; }).join('') + '</ul>' +
      '<h3>Live radio</h3><ul>' + D.ORDER.map(function (id) { var s = D.SCHOOLS[id]; return '<li><button type="button" class="linkish" data-act="listen" data-station="' + id + '">' + s.station + '</button></li>'; }).join('') + '</ul></div>' +
      '<div class="ftr-col"><h3>Coverage</h3><ul><li><a href="' + S.href('schedule/') + '">Broadcast schedule</a></li><li><a href="' + S.href('scores/') + '">Scores</a></li><li><a href="' + S.href('replays/') + '">Broadcast replays</a></li><li><a href="' + S.href('podcasts/') + '">Podcasts</a></li><li><a href="' + S.href('glory-days/') + '">Glory Days</a></li><li><a href="' + S.href('athletes/') + '">Athlete spotlights</a></li><li><a href="' + S.href('alumni/') + '">Where are they now</a></li></ul></div>' +
      '<div class="ftr-col"><h3>Latest stories</h3><ul class="ftr-stories">' + stories.map(function (s) { return '<li><a href="' + S.href('news/story/?id=' + s.id) + '">' + esc(s.title) + '</a></li>'; }).join('') + '</ul>' +
      '<h3>Work with us</h3><ul><li><a href="' + S.href('advertise/') + '">Advertising and sponsorship</a></li><li><a href="' + S.href('community/') + '">Send a score, story or photo</a></li><li><a href="' + S.href('about/') + '">About and contact</a></li></ul></div>' +
      '<form class="ftr-news" data-form="newsletter" novalidate><h3>The weekly rundown</h3><p>Scores, the broadcast schedule and the Athlete of the Week, once a week.</p><label class="sr" for="nl-email">Email address</label><div class="ftr-news-row"><input id="nl-email" name="email" type="email" placeholder="Email address" autocomplete="email" required><button class="btn btn-pri" type="submit">Sign up</button></div><p class="form-msg" role="status"></p></form></div>' +
      '<div class="wrap ftr-base"><p>&copy; 2026 ALL Sports Media. Social links are left off until the official accounts are confirmed.</p><p><a href="' + S.href('privacy/') + '">Privacy policy</a><a href="' + S.href('accessibility/') + '">Accessibility</a><a href="' + S.href('credits/') + '">Photo credits</a></p>' +
      '<p class="ftr-wd">Concept preview by Williams Digital. Demonstration data is stored only in this browser.</p></div>';
  }
  function previewBar() {
    return '<div class="pv-in"><span><b>Private concept preview</b> for ALL Sports Media. Games and people tagged Demo or Sample are illustrations, not real results.</span><span class="pv-links"><a href="' + S.href('admin.html') + '" target="_blank" rel="noopener">Open the dashboard</a><button type="button" data-act="resetDemo">Reset demo</button></span></div>';
  }

  /* ---------- render ---------- */
  function keep(el) { /* carry typed form values across a re-render */
    var o = {}; el.querySelectorAll('form[data-form]').forEach(function (f) { var k = f.getAttribute('data-form') + '|' + (f.getAttribute('data-key') || ''); o[k] = {}; Array.prototype.forEach.call(f.elements, function (x) { if (x.name && x.type !== 'file') o[k][x.name] = x.type === 'checkbox' ? x.checked : x.value; }); o[k].__msg = (f.querySelector('.form-msg') || {}).innerHTML; o[k].__done = f.classList.contains('is-done'); });
    return o;
  }
  function restore(el, o) {
    el.querySelectorAll('form[data-form]').forEach(function (f) { var k = f.getAttribute('data-form') + '|' + (f.getAttribute('data-key') || ''), v = o[k]; if (!v) return; Array.prototype.forEach.call(f.elements, function (x) { if (x.name && x.name in v && x.type !== 'file') { if (x.type === 'checkbox') x.checked = v[x.name]; else x.value = v[x.name]; } }); var m = f.querySelector('.form-msg'); if (m && v.__msg) m.innerHTML = v.__msg; if (v.__done) f.classList.add('is-done'); });
  }
  function renderMain(fresh) {
    var w = where(), r = resolve(w), page = S.pages[r.name] || S.pages.missing, key = r.name + '|' + (r.id || '') + '|' + location.search;
    var ctx = { w: w, q: w.q, id: r.id, fresh: fresh || key !== lastKey };
    var out = page(ctx) || {};
    var focusId = !ctx.fresh && document.activeElement && main.contains(document.activeElement) ? document.activeElement.id : '', sel = null;
    if (focusId) { try { sel = [document.activeElement.selectionStart, document.activeElement.selectionEnd]; } catch (e) { sel = null; } }
    var forms = ctx.fresh ? {} : keep(main), sx = {};
    if (!ctx.fresh) main.querySelectorAll('[data-scroll]').forEach(function (n) { sx[n.getAttribute('data-scroll')] = n.scrollLeft; });
    main.innerHTML = out.html || '';
    main.className = 'main pg-' + r.name; main.setAttribute('style', out.theme ? V.theme(out.theme) : '');
    document.body.setAttribute('data-page', r.name);
    restore(main, forms);
    main.querySelectorAll('[data-scroll]').forEach(function (n) { var k = n.getAttribute('data-scroll'); if (sx[k]) n.scrollLeft = sx[k]; });
    if (focusId) { var f = document.getElementById(focusId); if (f) { f.focus({ preventScroll: true }); if (sel && sel[0] != null) { try { f.setSelectionRange(sel[0], sel[1]); } catch (e2) {} } } }
    if (ctx.fresh) {
      document.title = (out.title ? out.title + ' | ' : '') + 'ALL Sports Media';
      if (w.hash && document.getElementById(w.hash)) document.getElementById(w.hash).scrollIntoView(); else window.scrollTo(0, 0);
    }
    lastKey = key; if (out.after) out.after(main, ctx);
    tick();
  }
  function renderChrome() {
    document.getElementById('strip').innerHTML = stripHtml();
    var hdr = document.getElementById('hdr'), open = !document.getElementById('mnav') ? false : !document.getElementById('mnav').hidden;
    var st = (hdr.querySelector('.strip-list') || {}).scrollLeft;
    hdr.querySelector('.hdr-main').innerHTML = headerHtml();
    if (open) toggleMenu(true);
    var ft = document.getElementById('ftr'), fh = footerHtml(); if (S._ftr !== fh) { var kf = keep(ft); ft.innerHTML = fh; restore(ft, kf); S._ftr = fh; }
    if (S.player) S.player.render();
    var sl = document.querySelector('#strip .strip-list'); if (sl && S._stripX) sl.scrollLeft = S._stripX;
    document.documentElement.classList.toggle('has-live', anyLive().length > 0);
    if (S.setOff) S.setOff();
  }
  S.render = function (fresh) { var sl = document.querySelector('#strip .strip-list'); S._stripX = sl ? sl.scrollLeft : 0; renderChrome(); renderMain(fresh); };
  S.rerender = function () { renderMain(false); };
  S.go = function (url, replace) { if (url.indexOf(BASE) !== 0 && url.charAt(0) !== '/') url = BASE + url; history[replace ? 'replaceState' : 'pushState'](null, '', url); toggleMenu(false); closeSubs(); S.render(true); var m = document.getElementById('main'); if (!location.hash) m.focus({ preventScroll: true }); };
  S.setQuery = function (patch) { var q = new URLSearchParams(location.search); Object.keys(patch).forEach(function (k) { if (patch[k]) q.set(k, patch[k]); else q.delete(k); }); var s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); renderMain(false); };

  function tick() {
    document.querySelectorAll('[data-cd]').forEach(function (n) { n.innerHTML = V.countdown(+n.getAttribute('data-cd')); });
    document.querySelectorAll('[data-clock]').forEach(function (n) { var g = A.game(n.getAttribute('data-clock')); if (g) n.textContent = A.clockText(g); });
  }
  S.tick = tick;

  /* ---------- small UI services ---------- */
  var toastT = 0;
  S.toast = function (msg) { var t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 4200); };
  S.modal = function (html, label) {
    var m = document.getElementById('modal'); S._lastFocus = document.activeElement;
    m.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true" aria-label="' + esc(label || 'Dialog') + '" tabindex="-1"><button class="modal-x" type="button" data-act="closeModal" aria-label="Close">' + ic('close') + '</button>' + html + '</div>';
    m.hidden = false; document.documentElement.classList.add('modal-open'); m.querySelector('.modal-card').focus();
  };
  S.closeModal = function () { var m = document.getElementById('modal'); if (m.hidden) return; m.hidden = true; m.innerHTML = ''; document.documentElement.classList.remove('modal-open'); if (S._lastFocus && S._lastFocus.focus) S._lastFocus.focus(); };
  S.download = function (name, text, type) { var b = new Blob([text], { type: type || 'text/plain' }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); };
  S.share = function (title, url) {
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { S.toast('Link copied: ' + url); }, function () { S.toast(url); }); else S.toast(url);
  };
  function toggleMenu(on) { var m = document.getElementById('mnav'), b = document.querySelector('.menu-btn'); if (!m || !b) return; m.hidden = !on; b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.innerHTML = ic(on ? 'close' : 'menu'); document.documentElement.classList.toggle('menu-open', !!on); }
  function closeSubs(except) { document.querySelectorAll('.has-sub > button[aria-expanded="true"]').forEach(function (b) { if (b !== except) b.setAttribute('aria-expanded', 'false'); }); }

  /* ---------- actions ---------- */
  var act = S.act;
  act.menu = function () { toggleMenu(document.getElementById('mnav').hidden); };
  act.sub = function (el) { var on = el.getAttribute('aria-expanded') === 'true'; closeSubs(el); el.setAttribute('aria-expanded', on ? 'false' : 'true'); };
  act.closeModal = function () { S.closeModal(); };
  act.listen = function (el) { S.player.open(el.getAttribute('data-station') || ''); };
  act.resetDemo = function () { if (window.confirm('Reset the demonstration? Scores, sponsors, stories and submissions made in this browser go back to the starting data.')) { A.reset(); S.toast('Demonstration data reset'); } };
  act.fav = function (el) { var id = el.getAttribute('data-school'), cur = S.fav(); A.setVisitor({ fav: cur === id ? '' : id }); S.toast(cur === id ? 'No longer following ' + A.school(id).name : 'Following ' + A.school(id).name + '. Their games and stories come first now.'); };
  act.ics = function (el) { var g = A.game(el.getAttribute('data-game')); if (!g) return; S.download(A.slug(A.team(g.away).name + '-at-' + A.team(g.home).name) + '.ics', A.ics(g), 'text/calendar'); S.toast('Calendar file downloaded. Open it to add the game.'); };
  act.remind = function (el) { var id = el.getAttribute('data-game'), v = A.visitor(), r = v.reminders || {}; if (r[id]) delete r[id]; else r[id] = Date.now(); A.setVisitor({ reminders: r }); S.toast(r[id] ? 'Reminder saved on this device. Text and email reminders switch on with the production site.' : 'Reminder removed'); };
  act.share = function (el) { S.share(el.getAttribute('data-title') || document.title, new URL(el.getAttribute('data-url') || location.href, location.href).href); };
  act.set = function (el) { var k = el.getAttribute('data-k').split('.'), v = el.getAttribute('data-v'); S.ui[k[0]] = S.ui[k[0]] || {}; S.ui[k[0]][k[1]] = v; renderMain(false); };
  act.q = function (el) { var o = {}; o[el.getAttribute('data-k')] = el.getAttribute('data-v'); S.setQuery(o); };

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (b && !b.disabled) { var fn = act[b.getAttribute('data-act')]; if (fn) { if (b.tagName === 'A') e.preventDefault(); fn(b, e); return; } }
    if (!e.target.closest('.has-sub')) closeSubs();
    if (e.target.id === 'modal') { S.closeModal(); return; }
    var a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target === '_blank' || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname.indexOf(BASE) !== 0 || /admin\.html$|\/overlay\/|\/board\//.test(u.pathname) || /\.(ics|png|jpg|webp|pdf)$/.test(u.pathname)) return;
    e.preventDefault();
    if (u.pathname === location.pathname && u.search === location.search && u.hash) { var t = document.getElementById(u.hash.slice(1)); if (t) t.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', u.href); return; }
    S.go(u.pathname + u.search + u.hash);
  });
  document.addEventListener('change', function (e) {
    var el = e.target.closest('[data-bind]'); if (!el) return;
    var k = el.getAttribute('data-bind').split('.'); if (k[0] === 'q') { var o = {}; o[k[1]] = el.value; S.setQuery(o); return; }
    S.ui[k[0]] = S.ui[k[0]] || {}; S.ui[k[0]][k[1]] = el.type === 'checkbox' ? el.checked : el.value; renderMain(false);
  });
  var inT = 0;
  document.addEventListener('input', function (e) {
    var el = e.target.closest('[data-input]'); if (!el) return;
    var k = el.getAttribute('data-input').split('.'); S.ui[k[0]] = S.ui[k[0]] || {}; S.ui[k[0]][k[1]] = el.value; clearTimeout(inT); inT = setTimeout(function () { renderMain(false); }, 120);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
    if (S.forms && S.forms.handle) S.forms.handle(f);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!document.getElementById('modal').hidden) S.closeModal(); else if (!document.getElementById('mnav').hidden) { toggleMenu(false); document.querySelector('.menu-btn').focus(); } else closeSubs(); }
  });
  window.addEventListener('popstate', function () { toggleMenu(false); S.render(true); });

  /* ---------- boot ---------- */
  S.boot = function () {
    app = document.getElementById('app');
    app.innerHTML = '<div class="pv" id="pv">' + previewBar() + '</div><header class="hdr" id="hdr"><div class="strip" id="strip" aria-label="Scoreboard"></div><div class="hdr-main"></div></header>' +
      '<main id="main" class="main" tabindex="-1"></main><footer class="ftr" id="ftr"></footer><div id="dock" class="dock"></div><div id="toast" class="toast" role="status" aria-live="polite"></div><div id="modal" class="modal" hidden></div>';
    main = document.getElementById('main');
    S.player.init(document.getElementById('dock'));
    S.render(true);
    A.subscribe(function () { S.render(false); });
    setInterval(tick, 1000);
    var hdr = document.getElementById('hdr'), last = false, off = 0;
    S.setOff = function () { var nav = hdr.querySelector('.nav'), top = hdr.querySelector('.hdr-top'); if (!nav || !top) return; var keepEl = getComputedStyle(nav).display === 'none' ? top : nav; off = keepEl.offsetTop; hdr.style.setProperty('--hdr-off', off + 'px'); };
    function onScroll() { var st = window.scrollY > off + 4; if (st !== last) { last = st; hdr.classList.toggle('is-stuck', st); } }
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', function () { S.setOff(); onScroll(); }); S.setOff(); onScroll();
    document.documentElement.classList.add('ready');
  };
})();

/* ALL Sports Media concept: the persistent radio player.
   It plays the three real stream addresses from the current site. It never autoplays and never fakes audio:
   if a stream does not answer, the player says the station is off air. Demo game states are labelled separately. */
(function () {
  'use strict';
  var A = window.ASM, D = A.D, T = A.T, V = window.ASMV, ART = window.ASMART, S = window.ASMSITE, esc = V.esc, ic = ART.icon;
  var el, audio, timer = 0;
  var P = S.player = { station: '', status: 'idle', min: false, shown: false, vol: 0.8, muted: false, picker: false, checked: {}, wanted: false };
  /* status: idle | connecting | playing | offline | paused */

  function st(id) { return A.state.stations[id]; }
  function save() { A.setVisitor({ player: { station: P.station, vol: P.vol, min: P.min } }); }
  function nextOn(id) { var g = A.stationGame(id); if (g && !A.isOver(g) && g.status !== 'postponed') return g; var list = A.games({ station: id }).filter(function (x) { return !A.isOver(x) && x.status !== 'postponed' && x.at > Date.now() - 3 * 3600000; }); return list[0] || null; }
  P.nextOn = nextOn;
  function stop() { clearTimeout(timer); if (audio) { try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) {} } }
  function connect() {
    if (!P.station) return; stop(); P.status = 'connecting'; P.wanted = true; P.render();
    var url = st(P.station).url; audio.src = url + (url.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(); audio.volume = P.vol; audio.muted = P.muted;
    var pr = audio.play(); if (pr && pr.catch) pr.catch(function () { if (P.status === 'connecting') offline(); });
    timer = setTimeout(function () { if (P.status === 'connecting') offline(); }, 12000);
  }
  function offline() { clearTimeout(timer); P.status = 'offline'; P.wanted = false; P.checked[P.station] = { on: false, at: Date.now() }; stop(); P.render(); S.rerender(); }
  P.open = function (id) {
    P.shown = true; P.min = false;
    if (id && D.SCHOOLS[id]) { if (id !== P.station) { stop(); P.status = 'idle'; } P.station = id; P.picker = false; save(); connect(); return; }
    var f = S.fav(); if (!P.station && f) { P.station = f; save(); connect(); return; }
    P.picker = true; P.render(); var d = el.querySelector('.dk-pick button'); if (d) d.focus();
  };
  P.toggle = function () { if (P.status === 'playing' || P.status === 'connecting') { stop(); P.status = 'paused'; P.wanted = false; P.render(); S.rerender(); } else connect(); };
  P.setVol = function (v) { P.vol = v; P.muted = false; if (audio) { audio.volume = v; audio.muted = false; } var d = el && el.querySelector('[data-pvol]'); if (d) d.value = Math.round(v * 100); clearTimeout(P._sv); P._sv = setTimeout(save, 400); };
  P.isPlaying = function (id) { return P.station === id && P.status === 'playing'; };
  P.stateOf = function (id) { return P.station === id ? P.status : 'idle'; };
  /* a light check of the real stream, used on the Listen page: load metadata only, then let go */
  P.probe = function (id, done) {
    var c = P.checked[id]; if (c && Date.now() - c.at < 90000) { done && done(c.on); return; }
    if (P.isPlaying(id)) { P.checked[id] = { on: true, at: Date.now() }; done && done(true); return; }
    var a = new Audio(), fin = false, t = setTimeout(function () { end(false); }, 9000);
    function end(on) { if (fin) return; fin = true; clearTimeout(t); try { a.removeAttribute('src'); a.load(); } catch (e) {} P.checked[id] = { on: on, at: Date.now() }; done && done(on); }
    a.preload = 'metadata'; a.muted = true; a.addEventListener('loadedmetadata', function () { end(true); }); a.addEventListener('canplay', function () { end(true); }); a.addEventListener('error', function () { end(false); });
    a.src = st(id).url + '?probe=' + Date.now();
  };
  P.checkText = function (id) { var c = P.checked[id]; if (P.isPlaying(id)) return 'Stream is on the air'; if (!c) return 'Stream not checked yet'; return (c.on ? 'Stream is on the air' : 'Stream is off the air') + ', checked ' + T.time(c.at); };

  function demoLine(id) {
    var g = A.stationGame(id); if (!g) return '';
    var live = A.isLive(g) || g.status === 'pregame' || g.status === 'postgame';
    return live ? '<span class="tag tag-demo" title="This game state is set from the demonstration dashboard. It is not the real stream.">Demo game: ' + esc(A.statusLabel(g)) + '</span>' : '';
  }
  P.render = function () {
    if (!el) return;
    document.documentElement.classList.toggle('dock-on', P.shown && !P.min);
    if (!P.shown) { el.className = 'dock'; el.innerHTML = fab(); return; }
    var s = P.station ? A.school(P.station) : null, g = s ? nextOn(P.station) : null, cls = 'dock on' + (P.min ? ' min' : '') + (P.picker || !s ? ' picking' : '') + ' is-' + P.status;
    el.className = cls; el.setAttribute('style', s ? V.theme(P.station) : '');
    var pick = '<div class="dk-pick" role="group" aria-label="Choose a station">' + S.order().map(function (id) { var x = A.school(id), gg = nextOn(id); return '<button type="button" data-act="pStation" data-station="' + id + '" style="' + V.theme(id) + '"' + (id === P.station ? ' aria-pressed="true"' : '') + '>' + V.logo(id) + '<span><b>' + esc(x.station) + '</b><i>' + esc(x.name + ' ' + x.mascot) + '</i><em>' + (gg ? esc(A.team(gg.away).abbr + ' at ' + A.team(gg.home).abbr + ', ' + (A.isLive(gg) ? A.statusLabel(gg) : T.rel(gg.at) + ' ' + T.time(gg.at))) : 'No broadcast scheduled') + '</em></span>' + ic('play') + '</button>'; }).join('') + '</div>';
    if (!s) { el.innerHTML = '<div class="dk dk-choose"><div class="dk-head"><b>' + ic('radio') + 'Listen live</b><span>Pick your school’s station</span><button class="dk-b" type="button" data-act="pClose" aria-label="Close the player">' + ic('close') + '</button></div>' + pick + '</div>'; return; }
    var playing = P.status === 'playing', busy = P.status === 'connecting', off = P.status === 'offline';
    var title = g ? esc(A.team(g.away).name + ' at ' + A.team(g.home).name) : 'No broadcast scheduled', sub = g ? esc(V.sportName(g) + ', ' + (A.isLive(g) ? A.periodLabel(g) : T.rel(g.at) + ' at ' + T.time(g.at))) : esc(s.station);
    var state = playing ? '<span class="dk-state live"><i class="pulse"></i>Live audio</span>' : busy ? '<span class="dk-state">Connecting to the stream</span>' : off ? '<span class="dk-state off">Off air</span>' : '<span class="dk-state">Ready</span>';
    if (P.min) {
      el.innerHTML = '<div class="dk dk-min"><button class="dk-play" type="button" data-act="pToggle" aria-label="' + (playing || busy ? 'Pause' : 'Play') + ' ' + esc(s.station) + '">' + ic(playing || busy ? 'pause' : 'play') + '</button>' + V.logo(P.station) + '<span class="dk-mt"><b>' + esc(s.station) + '</b>' + state + '</span>' + (playing ? ART.wave(8, 'on') : '') + '<button class="dk-b" type="button" data-act="pMin" aria-label="Expand the player">' + ic('up') + '</button></div>';
      return;
    }
    el.innerHTML = '<div class="dk"><div class="dk-id">' + V.logo(P.station) + '<span><b>' + esc(s.station) + '</b><i>' + esc(s.name + ' ' + s.mascot) + ' radio</i></span></div>' +
      '<button class="dk-play" type="button" data-act="pToggle" aria-label="' + (playing || busy ? 'Pause' : 'Play') + ' ' + esc(s.station) + '">' + (busy ? '<i class="spin"></i>' : ic(playing ? 'pause' : 'play')) + '</button>' +
      '<div class="dk-now"><div class="dk-line">' + state + demoLine(P.station) + '</div><b class="dk-title">' + title + '</b><span class="dk-sub">' + sub + (g ? V.demoTag(g) : '') + '</span></div>' +
      ART.wave(28, playing ? 'on' : '') +
      '<div class="dk-vol"><button class="dk-b" type="button" data-act="pMute" aria-label="' + (P.muted ? 'Unmute' : 'Mute') + '" aria-pressed="' + P.muted + '">' + ic(P.muted || P.vol === 0 ? 'mute' : 'vol') + '</button><input type="range" min="0" max="100" value="' + Math.round(P.vol * 100) + '" aria-label="Volume" data-pvol></div>' +
      '<div class="dk-tools">' + (playing ? '<button class="dk-t" type="button" data-act="pLive">' + ic('bolt') + 'Return to live</button>' : '') +
      '<button class="dk-t" type="button" data-act="pPick" aria-expanded="' + P.picker + '">' + ic('radio') + 'Change station</button><a class="dk-t" href="' + esc(st(P.station).url) + '" target="_blank" rel="noopener">' + ic('ext') + 'Open original stream</a>' +
      '<button class="dk-t" type="button" data-act="pShare">' + ic('share') + 'Share</button><button class="dk-b" type="button" data-act="pMin" aria-label="Minimize the player">' + ic('down') + '</button><button class="dk-b" type="button" data-act="pClose" aria-label="Close the player">' + ic('close') + '</button></div>' +
      (off ? '<div class="dk-off" role="status"><b>' + esc(s.name) + ' is currently off air.</b><span>' + (g ? 'Next broadcast: ' + title + ', ' + T.rel(g.at) + ' at ' + T.time(g.at) + ' CT.' + (g.demo ? ' (Demo schedule)' : '') : 'No broadcast is scheduled yet.') + '</span><span class="dk-off-b"><button class="btn btn-sm btn-line" type="button" data-act="pToggle">Try again</button><a class="btn btn-sm btn-line" href="' + esc(st(P.station).url) + '" target="_blank" rel="noopener">Open the original stream</a></span></div>' : '') +
      (P.picker ? pick : '') + '</div>';
  };
  function fab() { var live = A.games({ state: 'live' }).filter(function (g) { return g.station; }).length; return '<button class="fab btn btn-live' + (live ? ' on' : '') + '" type="button" data-act="listen">' + (live ? '<i class="pulse"></i>' : ic('radio')) + '<span>Listen Live</span></button>'; }

  S.act.pToggle = function () { P.toggle(); };
  S.act.pStation = function (b) { P.open(b.getAttribute('data-station')); };
  S.act.pPick = function () { P.picker = !P.picker; P.render(); };
  S.act.pMin = function () { P.min = !P.min; P.picker = false; save(); P.render(); };
  S.act.pClose = function () { stop(); P.status = 'idle'; P.shown = false; P.picker = false; P.wanted = false; P.render(); S.rerender(); };
  S.act.pMute = function () { P.muted = !P.muted; if (audio) audio.muted = P.muted; P.render(); };
  S.act.pLive = function () { connect(); S.toast('Rejoining the live stream'); };
  S.act.pShare = function () { var s = A.school(P.station); S.share(s.station + ' on ALL Sports Media', S.href('listen/?station=' + s.slug)); };

  P.init = function (node) {
    el = node; audio = new Audio(); audio.preload = 'none';
    var v = A.visitor().player || {}; if (typeof v.vol === 'number') P.vol = v.vol; if (v.station && D.SCHOOLS[v.station]) P.station = v.station; P.min = !!v.min;
    audio.addEventListener('playing', function () { clearTimeout(timer); P.status = 'playing'; P.checked[P.station] = { on: true, at: Date.now() }; P.render(); S.rerender(); meta(); });
    audio.addEventListener('error', function () { if (P.wanted) offline(); });
    audio.addEventListener('ended', function () { if (P.wanted) offline(); });
    audio.addEventListener('waiting', function () { if (P.status === 'playing') { clearTimeout(timer); timer = setTimeout(function () { if (audio.readyState < 3 && P.wanted) offline(); }, 15000); } });
    el.addEventListener('input', function (e) { if (e.target.hasAttribute('data-pvol')) { P.vol = e.target.value / 100; audio.volume = P.vol; if (P.muted && P.vol > 0) { P.muted = false; audio.muted = false; } } });
    el.addEventListener('change', function (e) { if (e.target.hasAttribute('data-pvol')) { save(); P.render(); } });
    P.render();
  };
  function meta() {
    if (!('mediaSession' in navigator) || !P.station) return; var s = A.school(P.station), g = nextOn(P.station);
    try { navigator.mediaSession.metadata = new MediaMetadata({ title: g ? A.team(g.away).name + ' at ' + A.team(g.home).name : s.station, artist: s.station + ', ALL Sports Media', artwork: [{ src: new URL(V.asset('img/logo-' + P.station + '.png'), location.href).href, sizes: '400x400', type: 'image/png' }] }); navigator.mediaSession.setActionHandler('pause', function () { P.toggle(); }); navigator.mediaSession.setActionHandler('play', function () { connect(); }); } catch (e) {}
  }
})();

/* ALL Sports Media concept: components shared by several public pages, and the community forms. */
(function () {
  'use strict';
  var A = window.ASM, D = A.D, T = A.T, V = window.ASMV, ART = window.ASMART, S = window.ASMSITE, esc = V.esc, ic = ART.icon;
  var C = S.C = {};

  C.head = function (title, sub, extra) { return '<header class="sec-h"><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + (extra || '') + '</header>'; };
  C.chips = function (key, cur, opts, label) { /* opts: [[value,label]] ; key like 'news.school' */
    return '<div class="chips" role="group" aria-label="' + esc(label) + '">' + opts.map(function (o) { return '<button type="button" class="chip" data-act="set" data-k="' + key + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(cur || '') === String(o[0])) + '"' + (o[2] ? ' style="' + o[2] + '"' : '') + '>' + esc(o[1]) + '</button>'; }).join('') + '</div>';
  };
  C.select = function (key, cur, opts, label, id) {
    return '<label class="sel"><span>' + esc(label) + '</span><select data-bind="' + key + '" id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur || '') === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
  };
  C.schoolOpts = function (all) { return (all ? [['', all]] : []).concat(D.ORDER.map(function (id) { return [id, D.SCHOOLS[id].name]; })); };
  C.sportOpts = function (all) { return (all ? [['', all]] : []).concat(Object.keys(D.SPORTS).map(function (k) { return [k, D.SPORTS[k].name]; })); };

  /* schedule row, television-guide style */
  C.guideRow = function (g) {
    var h = A.team(g.home), a = A.team(g.away), st = g.station ? A.school(g.station) : null, sp = A.sponsor(g.sponsor), rem = (A.visitor().reminders || {})[g.id], live = A.isLive(g);
    return '<li class="gd' + (live ? ' is-live' : '') + (g.status === 'postponed' ? ' is-off' : '') + '"><div class="gd-time"><b>' + (g.timeTBD ? 'TBA' : T.time(g.at).replace(' ', '<i>') + '</i>') + '</b><span>' + T.day(g.at) + '</span>' + (st && !A.isOver(g) && g.status !== 'postponed' ? '<em>Pregame ' + T.time(g.at - g.pregameMin * 60000) + '</em>' : '') + '</div>' +
      '<a class="gd-match" href="' + S.gameHref(g) + '"><span class="gd-teams">' + V.teamLine(g, 'a') + V.teamLine(g, 'h') + '</span><span class="gd-info">' + ART.sportIcon(g.sport, 'ic ic-s') + esc(V.sportName(g)) + ' at ' + esc(g.venue || h.name) + (g.note ? '<i>' + esc(g.note) + '</i>' : '') + '</span></a>' +
      '<div class="gd-air">' + (st ? '<span class="gd-stn" style="' + V.theme(g.station) + '">' + ic('radio', 'ic ic-s') + esc(st.station) + '</span><span>' + esc(A.crewText(g)) + '</span>' + (sp ? '<span>Sponsor: ' + esc(sp.name) + '</span>' : '') : '<span class="gd-none">Not on the broadcast schedule</span>' + (g.src ? '<span>' + esc(g.src) + '</span>' : '')) + '</div>' +
      '<div class="gd-act">' + (g.status === 'scheduled' ? '' : V.statusChip(g)) + V.demoTag(g) + (!A.isOver(g) && g.status !== 'postponed' ? '<button type="button" class="mini" data-act="remind" data-game="' + g.id + '" aria-pressed="' + !!rem + '">' + ic('bell', 'ic ic-s') + (rem ? 'Reminder set' : 'Remind me') + '</button><button type="button" class="mini" data-act="ics" data-game="' + g.id + '">' + ic('cal', 'ic ic-s') + 'Add to calendar</button>' : '<a class="mini" href="' + S.gameHref(g) + '">' + (A.isOver(g) ? 'Recap' : 'Details') + '</a>') + '</div></li>';
  };
  /* one result or fixture line */
  C.gameLine = function (g, me) {
    return '<li class="gl"><a href="' + S.gameHref(g) + '"><span class="gl-d"><b>' + T.md(g.at) + '</b><i>' + T.dow(g.at) + '</i></span><span class="gl-t">' + V.teamLine(g, 'a') + V.teamLine(g, 'h') + '</span><span class="gl-s">' + V.statusChip(g) + V.demoTag(g) + (g.note ? '<i>' + esc(g.note) + '</i>' : '') + '</span></a></li>';
  };
  C.storyCard = function (s, cls) {
    return '<a class="story ' + (cls || '') + '" href="' + S.href('news/story/?id=' + s.id) + '"><span class="story-img"><img src="' + V.img(s.img) + '" alt="" loading="lazy"></span><span class="story-b"><span class="story-k">' + esc(s.cat) + (s.demo ? ' <span class="tag tag-demo">Sample</span>' : '') + '</span><b>' + esc(s.title) + '</b>' + (cls && /lead|mid/.test(cls) ? '<span class="story-d">' + esc(s.dek) + '</span>' : '') + '<span class="story-m">' + C.byline(s) + '</span></span></a>';
  };
  C.byline = function (s) { return esc(s.author || 'ALL Sports Media') + ', ' + T.date(s.date); };
  C.stories = function (f) {
    f = f || {}; var fav = S.fav();
    return A.state.stories.filter(function (s) { return s.status === 'published' && (!f.school || s.schools.indexOf(f.school) >= 0) && (!f.cat || s.cat === f.cat) && (!f.sport || s.sport === f.sport); })
      .sort(function (a, b) { var fa = fav && a.schools.indexOf(fav) >= 0 ? 0 : 1, fb = fav && b.schools.indexOf(fav) >= 0 ? 0 : 1; return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || fa - fb || (a.date < b.date ? 1 : -1); });
  };
  /* athlete trading card */
  C.card = function (a, big) {
    var s = A.school(a.school), sp = A.sponsor(a.sponsor);
    return '<article class="tc' + (big ? ' tc-big' : '') + '" style="' + V.theme(a.school) + '"><div class="tc-top"><span class="tc-wk">' + (a.current ? 'Athlete of the Week' : esc(a.week)) + '</span>' + V.sampleTag(a) + '</div>' +
      '<div class="tc-art">' + (a.photo ? '<img class="tc-photo" src="' + a.photo + '" alt="' + esc(a.first + ' ' + a.last) + '">' : ART.jersey(a.num, s.c1, s.c2, s.cOn)) + V.logo(a.school, 'tc-logo') + '<span class="tc-pos">' + esc(a.pos) + '</span></div>' +
      '<div class="tc-name"><b>' + esc(a.first) + '</b><strong>' + esc(a.last) + '</strong></div><p class="tc-line">' + esc(s.name + ' ' + s.mascot) + '<span>' + esc(D.SPORTS[a.sport] ? D.SPORTS[a.sport].name : a.sport) + ', ' + esc(a.cls) + '</span></p>' +
      (big ? '<p class="tc-head">' + esc(a.headline) + '</p><dl class="tc-stats n' + a.stats.length + '">' + a.stats.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl><p class="tc-story">' + esc(a.story) + '</p>' + (sp ? '<p class="tc-sp">Presented by ' + esc(sp.name) + ' <span class="tag tag-demo">Demo sponsor</span></p>' : '') : '<p class="tc-head">' + esc(a.headline) + '</p>') + '</article>';
  };
  C.sponsorBand = function (slot, label, schoolId) {
    var list = A.sponsorsFor(slot, schoolId); if (!list.length) return '';
    return '<aside class="band" aria-label="' + esc(label) + '"><div class="wrap band-in"><span class="band-l">' + esc(label) + '</span>' + list.map(function (s) { return '<span class="band-s">' + ART.placard(s) + '<span><b>' + esc(s.name) + '</b><i>' + esc(s.tagline || '') + '</i></span>' + V.sampleTag(s, 'Demo sponsor') + '</span>'; }).join('') + '<a class="band-cta" href="' + S.href('advertise/') + '">Put your business here' + ic('right', 'ic ic-s') + '</a></div></aside>';
  };
  /* a station console: one per school */
  C.station = function (id, opt) {
    opt = opt || {}; var s = A.school(id), P = S.player, g = P.nextOn(id), ps = P.stateOf(id), playing = ps === 'playing', busy = ps === 'connecting', off = ps === 'offline', sp = g ? A.sponsor(g.sponsor) : null;
    var after = g ? A.games({ station: id }).filter(function (x) { return x.at > g.at && !A.isOver(x) && x.status !== 'postponed'; })[0] : null;
    var demoLive = g && (A.isLive(g) || g.status === 'pregame' || g.status === 'postgame');
    return '<article class="stn is-' + ps + '" style="' + V.theme(id) + '" id="station-' + s.slug + '"><header class="stn-h">' + V.logo(id) + '<div><h3>' + esc(s.station) + '</h3><p>' + esc(s.name + ' ' + s.mascot) + ' radio</p></div><span class="stn-air ' + (playing ? 'on' : off ? 'off' : '') + '">' + (playing ? '<i class="pulse"></i>On the air' : busy ? 'Connecting' : off ? 'Off air' : esc((P.checked[id] ? (P.checked[id].on ? 'On the air' : 'Off air') : 'Press play'))) + '</span></header>' +
      '<div class="stn-now"><p class="stn-k">' + (demoLive ? 'Current broadcast' : 'Next broadcast') + (g ? V.demoTag(g) : '') + (demoLive ? '<span class="tag tag-demo">Demo state: ' + esc(A.statusLabel(g)) + '</span>' : '') + '</p>' +
      (g ? '<a class="stn-match" href="' + S.gameHref(g) + '">' + V.teamLine(g, 'a') + V.teamLine(g, 'h') + '</a><dl class="stn-d"><div><dt>Game time</dt><dd>' + T.rel(g.at) + ', ' + T.time(g.at) + ' CT</dd></div><div><dt>Sport</dt><dd>' + esc(V.sportName(g)) + '</dd></div><div><dt>Announcers</dt><dd>' + esc(A.crewText(g)) + '</dd></div><div><dt>Sponsor</dt><dd>' + (sp ? esc(sp.name) + ' <span class="tag tag-demo">Demo</span>' : 'Open') + '</dd></div></dl>' : '<p class="stn-empty">Nothing is scheduled on this station yet.</p>') + '</div>' +
      '<div class="stn-ctl"><button class="stn-play" type="button" data-act="stnPlay" data-station="' + id + '" aria-label="' + (playing || busy ? 'Pause ' : 'Play ') + esc(s.station) + '">' + (busy ? '<i class="spin"></i>' : ic(playing ? 'pause' : 'play')) + '</button>' + ART.wave(22, playing ? 'on' : '') +
      '<label class="stn-vol"><span class="sr">Volume</span>' + ic(P.muted ? 'mute' : 'vol', 'ic ic-s') + '<input type="range" min="0" max="100" value="' + Math.round(P.vol * 100) + '" data-pvol aria-label="Volume for ' + esc(s.station) + '"></label></div>' +
      (off ? '<p class="stn-off" role="status"><b>' + esc(s.name) + ' is currently off air.</b> ' + (g ? 'Back ' + T.rel(g.at) + ' at ' + T.time(g.at) + ' CT.' : '') + '</p>' : '') +
      '<footer class="stn-f">' + (after ? '<span class="stn-up">Then: ' + esc(A.team(after.away).abbr + ' at ' + A.team(after.home).abbr) + ', ' + T.day(after.at) + '</span>' : '<span class="stn-up">' + esc(P.checkText(id)) + '</span>') +
      (g ? '<a href="' + S.gameHref(g) + '">Broadcast details</a>' : '') + '<a href="' + esc(A.state.stations[id].url) + '" target="_blank" rel="noopener">Original stream' + ic('ext', 'ic ic-s') + '</a></footer></article>';
  };
  S.act.stnPlay = function (b) { var id = b.getAttribute('data-station'), P = S.player; if (P.station === id && (P.status === 'playing' || P.status === 'connecting')) P.toggle(); else P.open(id); };
  document.addEventListener('input', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-pvol') && !e.target.closest('#dock')) { var P = S.player; P.vol = e.target.value / 100; P.muted = false; var au = P._audio; document.querySelectorAll('[data-pvol]').forEach(function (n) { if (n !== e.target) n.value = e.target.value; }); if (P.setVol) P.setVol(P.vol); } });

  /* ---------- community forms ---------- */
  var roles = [['Play-by-play', 'Play-by-play'], ['Color analyst', 'Color analyst'], ['Sideline reporter', 'Sideline reporter'], ['Statistics', 'Statistics'], ['Photography', 'Photography'], ['Writing', 'Writing'], ['Wherever I am needed', 'Wherever I am needed']];
  var who = [['from', 'Your name', 'text', 1, 'name'], ['email', 'Your email', 'email', 1, 'email']];
  var FIELDS = {
    score: [['sport', 'Sport', 'sport', 1], ['home', 'Home team', 'text', 1], ['away', 'Visiting team', 'text', 1], ['score', 'Final score, home team first', 'text', 1, '', '28-14'], ['date', 'Game date', 'date', 0]].concat(who),
    nominate: [['athlete', 'Athlete’s name', 'text', 1], ['school', 'School', 'school', 1], ['sport', 'Sport', 'sport', 1], ['why', 'What did they do this week?', 'area', 1]].concat(who),
    story: [['headline', 'What is the story?', 'text', 1], ['school', 'School', 'school', 0], ['details', 'Details', 'area', 1]].concat(who),
    photo: [['file', 'Photo', 'file', 1], ['caption', 'Caption: who, what, where', 'text', 1], ['school', 'School', 'school', 0], ['rights', 'I took this photo, or I have permission to share it', 'check', 1]].concat(who),
    guest: [['guest', 'Who should we talk to?', 'text', 1], ['school', 'Their school', 'school', 0], ['why', 'Their story, and the years they played or coached', 'area', 1]].concat(who),
    coverage: [['event', 'Game or event', 'text', 1], ['school', 'School', 'school', 1], ['sport', 'Sport', 'sport', 1], ['date', 'Date', 'date', 1], ['venue', 'Where', 'text', 0]].concat(who),
    sponsor: [['business', 'Business name', 'text', 1, 'organization'], ['contact', 'Contact name', 'text', 1, 'name'], ['email', 'Email', 'email', 1, 'email'], ['phone', 'Phone', 'tel', 1, 'tel'], ['school', 'Preferred school', 'school', 0], ['sport', 'Preferred sport', 'sport', 0], ['interest', 'Sponsorship interest', 'slot', 1], ['message', 'Message', 'area', 0]],
    newsletter: [['email', 'Email address', 'email', 1, 'email']],
    team: [['from', 'Your name', 'text', 1, 'name'], ['email', 'Email', 'email', 1, 'email'], ['phone', 'Phone', 'tel', 0, 'tel'], ['role', 'Where would you like to help?', 'role', 1], ['message', 'A little about you', 'area', 0]]
  };
  S.forms = {
    html: function (type, opt) {
      opt = opt || {}; var F = D.FORMS[type], key = opt.key || '';
      var fields = FIELDS[type].map(function (f) {
        var id = 'f-' + type + key + '-' + f[0], req = f[3] ? ' required' : '', ac = f[4] ? ' autocomplete="' + f[4] + '"' : '', pre = opt.preset && opt.preset[f[0]] ? opt.preset[f[0]] : '', ctl;
        if (f[2] === 'area') ctl = '<textarea id="' + id + '" name="' + f[0] + '" rows="3"' + req + '></textarea>';
        else if (f[2] === 'school' || f[2] === 'sport' || f[2] === 'slot' || f[2] === 'role') {
          var o = f[2] === 'school' ? C.schoolOpts(f[3] ? 'Choose a school' : 'Any school') : f[2] === 'sport' ? C.sportOpts(f[3] ? 'Choose a sport' : 'Any sport') : f[2] === 'slot' ? [['', 'Choose a placement']].concat(D.SPONSOR_SLOTS.map(function (x) { return [x[0], x[1]]; })) : [['', 'Choose one']].concat(roles);
          ctl = '<select id="' + id + '" name="' + f[0] + '"' + req + '>' + o.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (pre === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>';
        } else if (f[2] === 'check') return '<label class="fld fld-check" for="' + id + '"><input id="' + id + '" name="' + f[0] + '" type="checkbox"' + req + '><span>' + esc(f[1]) + '</span><em class="err" id="' + id + '-e"></em></label>';
        else if (f[2] === 'file') ctl = '<input id="' + id + '" name="' + f[0] + '" type="file" accept="image/*"' + req + '><span class="fld-prev" data-prev></span>';
        else ctl = '<input id="' + id + '" name="' + f[0] + '" type="' + f[2] + '"' + req + ac + (f[5] ? ' placeholder="' + f[5] + '"' : '') + (f[2] === 'tel' ? ' inputmode="tel"' : '') + '>';
        return '<div class="fld' + (f[2] === 'area' || f[2] === 'file' ? ' fld-wide' : '') + '"><label for="' + id + '">' + esc(f[1]) + (f[3] ? '' : ' <i>optional</i>') + '</label>' + ctl + '<em class="err" id="' + id + '-e"></em></div>';
      }).join('');
      return '<form class="form" data-form="' + type + '" data-key="' + key + '" novalidate aria-label="' + esc(F.title) + '">' + (opt.noTitle ? '' : '<h3>' + esc(F.title) + '</h3>') + '<div class="form-grid">' + fields + '</div><div class="form-foot"><button class="btn btn-pri" type="submit">' + esc(F.verb) + '</button><p class="form-note">Demonstration form. What you type stays in this browser and shows up in the dashboard for review.</p></div><p class="form-msg" role="status"></p></form>';
    },
    handle: function (f) {
      var type = f.getAttribute('data-form'), F = D.FORMS[type], data = {}, bad = null, file = null;
      Array.prototype.forEach.call(f.elements, function (x) {
        if (!x.name) return; var e = document.getElementById(x.id + '-e'), msg = '', v = x.type === 'checkbox' ? x.checked : x.type === 'file' ? (x.files && x.files[0]) : x.value.trim();
        if (x.required && !v) msg = x.type === 'checkbox' ? 'Please confirm this.' : x.type === 'file' ? 'Choose a photo.' : 'This is required.';
        else if (x.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Enter an email address like name@example.com.';
        else if (x.type === 'tel' && v && v.replace(/\D/g, '').length < 10) msg = 'Enter a ten-digit phone number.';
        else if (x.name === 'score' && v && !/^\d{1,3}\s*[-– to]+\s*\d{1,3}$/.test(v)) msg = 'Enter the score like 28-14.';
        else if (x.type === 'file' && v && (!/^image\//.test(v.type) || v.size > 12e6)) msg = 'Choose an image under 12 MB.';
        if (e) e.textContent = msg; x.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (msg) { x.setAttribute('aria-describedby', x.id + '-e'); if (!bad) bad = x; }
        if (x.type === 'file') file = v || null; else data[x.name] = v;
      });
      var m = f.querySelector('.form-msg');
      if (bad) { m.className = 'form-msg bad'; m.textContent = 'Please fix the highlighted field' + (f.querySelectorAll('[aria-invalid="true"]').length > 1 ? 's' : '') + '.'; bad.focus(); return; }
      function finish() {
        var rec = A.submit(type, data);
        f.classList.add('is-done'); m.className = 'form-msg good';
        m.innerHTML = ic('check') + '<span><b>' + esc(F.done) + '</b> Demo record ' + esc(rec.id.slice(-6).toUpperCase()) + ' is waiting in the <a href="' + S.href('admin.html') + '#submissions" target="_blank" rel="noopener">dashboard</a> for review. <button type="button" class="linkish" data-act="formAgain">Send another</button></span>';
        f.reset(); var pv = f.querySelector('[data-prev]'); if (pv) pv.innerHTML = '';
      }
      if (file) { S.shrink(file, 900, function (url) { data.photo = url; data.fileName = file.name; finish(); }); } else finish();
    }
  };
  S.act.formAgain = function (b) { var f = b.closest('form'); f.classList.remove('is-done'); var m = f.querySelector('.form-msg'); m.innerHTML = ''; m.className = 'form-msg'; var x = f.querySelector('input,select,textarea'); if (x) x.focus(); };
  S.act.form = function (b) { var t = b.getAttribute('data-type'); S.modal(S.forms.html(t, { key: 'm', preset: { school: b.getAttribute('data-school') || '', interest: b.getAttribute('data-interest') || '' } }), D.FORMS[t].title); };
  S.shrink = function (file, max, done) {
    var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); done(c.toDataURL(/png/.test(file.type) && k === 1 && file.size < 150000 ? 'image/png' : 'image/jpeg', 0.8)); }; im.onerror = function () { done(''); }; im.src = r.result; }; r.onerror = function () { done(''); }; r.readAsDataURL(file);
  };
  document.addEventListener('change', function (e) { var x = e.target; if (x.type === 'file' && x.closest('form[data-form]')) { var pv = x.parentNode.querySelector('[data-prev]'); if (pv && x.files && x.files[0]) S.shrink(x.files[0], 240, function (u) { pv.innerHTML = u ? '<img src="' + u + '" alt="Selected photo preview">' : ''; }); } });
})();

/* ALL Sports Media concept: the home page. */
(function () {
  'use strict';
  var A = window.ASM, D = A.D, T = A.T, V = window.ASMV, ART = window.ASMART, S = window.ASMSITE, C = S.C, esc = V.esc, ic = ART.icon;
  var PANEL_IMG = { el: 'st-night', hat: 'fb-sunset', lc: 'fb-runner' };
  S.PANEL_IMG = PANEL_IMG;

  /* Game of the Week slate: countdown before, live board during, final after */
  S.slate = function (g, opt) {
    opt = opt || {}; if (!g) return '';
    var h = A.team(g.home), a = A.team(g.away), live = A.isLive(g), over = A.isOver(g), sp = A.sponsor(g.sponsor), st = g.station ? A.school(g.station) : null, sc = V.showScore(g), w = A.winner(g);
    function side(t, id, s) {
      var rec = t.isSchool ? A.record(id, g.sport, g.sport === 'football' ? '2026' : g.season) : null;
      return '<div class="sl-team sl-' + s + (w && w !== s ? ' lost' : '') + '" style="--tc:' + t.c1 + ';--tc2:' + t.c2 + '">' + V.logo(id) + '<b>' + esc(t.name) + '</b><i>' + esc(t.mascot || '') + '</i>' + (rec && rec.any ? '<em>' + rec.text + (g.sport === 'football' ? ' in 2026' : '') + '</em>' : '') + (sc ? '<strong class="sl-pts">' + A.pts(g, s) + '</strong>' : '') + '</div>';
    }
    var mid = sc ? '<div class="sl-mid"><span class="sl-per">' + esc(A.periodLabel(g)) + '</span>' + (g.status === 'live' && A.hasClock(g) ? '<span class="sl-clock" data-clock="' + g.id + '">' + A.clockText(g) + '</span>' : '') + '</div>' : '<div class="sl-mid"><span class="sl-vs">VS</span></div>';
    return '<aside class="slate is-' + g.status + '" aria-label="' + esc(opt.label || 'Game of the Week') + '"><header class="sl-hd"><span class="sl-k">' + (live ? '<i class="pulse"></i>Live now' : over ? 'Final' : esc(opt.label || 'Game of the Week')) + '</span>' + V.demoTag(g, true) + '</header>' +
      '<div class="sl-board">' + side(a, g.away, 'a') + mid + side(h, g.home, 'h') + '</div>' +
      '<p class="sl-info"><b>' + esc(g.note || V.sportName(g)) + '</b><span>' + T.day(g.at) + ', ' + T.time(g.at) + ' CT</span><span>' + esc(g.venue) + '</span></p>' +
      (!sc && g.status !== 'postponed' ? '<div class="cd" data-cd="' + g.at + '" role="timer" aria-label="Time until kickoff">' + V.countdown(g.at) + '</div>' : '') +
      (g.status === 'postponed' ? '<p class="sl-note">Postponed. A new date will be posted here.</p>' : '') +
      (over && g.potg ? '<p class="sl-note">Player of the Game: ' + esc(g.potg) + '</p>' : '') +
      '<div class="sl-cta">' + (over ? '<a class="btn btn-pri" href="' + S.gameHref(g) + '">Recap and replay</a>' : (st ? '<button class="btn btn-live' + (live ? ' on' : '') + '" type="button" data-act="listen" data-station="' + g.station + '">' + (live ? '<i class="pulse"></i>' : ic('radio')) + '<span>Listen on the ' + esc(st.station) + '</span></button>' : '')) +
      '<a class="btn btn-ghost" href="' + S.gameHref(g) + '">' + (live ? 'Open the game center' : 'Game details') + '</a></div>' +
      (sp ? '<p class="sl-sp">Presented by ' + ART.placard(sp, 'plc-s') + '<span class="tag tag-demo">Demo sponsor</span></p>' : '') + '</aside>';
  };

  function hero() {
    var g = A.game(A.state.settings.gotw) || A.games({ broadcast: true, state: 'upcoming' })[0], live = g && A.isLive(g), over = g && A.isOver(g);
    return '<section class="hero' + (live ? ' is-live' : '') + '" aria-label="Welcome"><div class="hero-bg"><img src="' + V.img('hero-night') + '" alt="" fetchpriority="high"><i class="hero-lights" aria-hidden="true"></i></div><div class="wrap hero-in"><div class="hero-copy">' +
      (live ? '<a class="hero-flag" href="' + S.gameHref(g) + '"><i class="pulse"></i>On the air now: ' + esc(A.team(g.away).name + ' at ' + A.team(g.home).name) + ic('right', 'ic ic-s') + '</a>' : over ? '<a class="hero-flag fin" href="' + S.gameHref(g) + '">Final: ' + esc(A.team(g.away).name + ' ' + A.pts(g, 'a') + ', ' + A.team(g.home).name + ' ' + A.pts(g, 'h')) + ic('right', 'ic ic-s') + '</a>' : '') +
      '<h1><span>Three Schools.</span> <span>One Community.</span></h1><p class="hero-sub">Lawrence County’s Home for High School Sports.</p><p class="hero-line">Every game. Every athlete. Every hometown story.</p>' +
      '<div class="hero-cta"><button class="btn btn-live btn-lg' + (live ? ' on' : '') + '" type="button" data-act="listen">' + (live ? '<i class="pulse"></i>' : ic('radio')) + '<span>Listen Live</span></button><a class="btn btn-pri btn-lg" href="#schools">Explore Your School</a><a class="btn btn-ghost btn-lg" href="' + S.href('schedule/') + '">View Broadcast Schedule</a></div>' +
      '<ul class="hero-schools">' + S.order().map(function (id) { var s = A.school(id); return '<li><a href="' + S.schoolHref(id) + '" style="' + V.theme(id) + '">' + V.logo(id) + '<span><b>' + esc(s.name) + '</b>' + esc(s.mascot) + '</span></a></li>'; }).join('') + '</ul></div>' +
      S.slate(g) + '</div><div class="yard" aria-hidden="true"><span>10</span><span>20</span><span>30</span><span>40</span><span>50</span><span>40</span><span>30</span><span>20</span><span>10</span></div></section>';
  }

  function schoolPanels() {
    var fav = S.fav();
    return '<section class="sec sec-schools" id="schools" aria-labelledby="h-schools"><div class="wrap"><header class="sec-h sec-h-dark"><h2 id="h-schools">Choose your school</h2><p>Follow one and its games, stories and station come first everywhere on the site.</p></header></div><div class="panels">' +
      S.order().map(function (id) {
        var s = A.school(id), g = A.nextGame(id), rec = A.record(id, 'football', '2026'), isFav = fav === id;
        return '<article class="panel' + (isFav ? ' is-fav' : '') + '" style="' + V.theme(id) + '"><div class="panel-bg"><img src="' + V.img(PANEL_IMG[id], true) + '" alt="" loading="lazy"></div><div class="panel-in">' + (isFav ? '<span class="panel-fav">' + ic('starFill', 'ic ic-s') + 'Your school</span>' : '') +
          '<div class="panel-mark">' + V.logo(id) + '</div><h3><span>' + esc(s.name) + '</span><strong>' + esc(s.mascot) + '</strong></h3><p class="panel-meta">' + esc(s.town) + ', Alabama<span>' + esc(s.colorNames) + '</span><span>2026 football: ' + rec.text + '</span></p>' +
          '<a class="panel-next" href="' + (g ? S.gameHref(g) : S.schoolHref(id)) + '"><i>Next game' + (g && g.demo ? ' <span class="tag tag-demo">Demo</span>' : '') + '</i>' + (g ? '<b>' + esc((g.home === id ? 'vs ' + A.team(g.away).name : 'at ' + A.team(g.home).name)) + '</b><span>' + esc(V.sportName(g)) + ', ' + T.rel(g.at) + ' ' + T.time(g.at) + '</span>' : '<b>Schedule coming soon</b>') + '</a>' +
          '<div class="panel-cta"><button class="btn btn-live btn-sm" type="button" data-act="listen" data-station="' + id + '">' + ic('radio') + '<span>Listen</span></button><a class="btn btn-solid btn-sm" href="' + S.schoolHref(id) + '">Visit ' + esc(s.mascot) + '</a><button class="btn btn-ghost btn-sm" type="button" data-act="fav" data-school="' + id + '" aria-pressed="' + isFav + '">' + ic(isFav ? 'starFill' : 'star') + '<span>' + (isFav ? 'Following' : 'Follow') + '</span></button></div></div><span class="panel-abbr" aria-hidden="true">' + esc(s.abbr) + '</span></article>';
      }).join('') + '</div></section>';
  }

  function broadcastCenter() {
    return '<section class="sec sec-dark sec-bc" id="broadcast-center" aria-labelledby="h-bc"><div class="wrap"><header class="sec-h sec-h-dark"><h2 id="h-bc">Live broadcast center</h2><p>Three stations, one for each school. Play buttons connect to the real stream addresses. Game states tagged Demo come from the demonstration dashboard.</p><a class="sec-more" href="' + S.href('listen/') + '">Full listening page' + ic('right', 'ic ic-s') + '</a></header><div class="stns">' + S.order().map(function (id) { return C.station(id); }).join('') + '</div></div><span class="bc-mic" aria-hidden="true">' + ART.micArt() + '</span></section>';
  }

  function news() {
    var u = S.ui.news = S.ui.news || { school: '', cat: '' }, list = C.stories(u), lead = list[0], mids = list.slice(1, 3), rest = list.slice(3, 9);
    var filters = '<div class="filters">' + C.chips('news.school', u.school, [['', 'All schools']].concat(D.ORDER.map(function (id) { return [id, D.SCHOOLS[id].name]; })), 'Filter stories by school') + C.select('news.cat', u.cat, [['', 'All sections']].concat(D.CATEGORIES.map(function (c) { return [c, c]; })), 'Section', 'news-cat') + '</div>';
    return '<section class="sec sec-news" id="news" aria-labelledby="h-news"><div class="wrap"><header class="sec-h"><h2 id="h-news">Latest local sports news</h2><a class="sec-more" href="' + S.href('news/') + '">All stories' + ic('right', 'ic ic-s') + '</a></header>' + filters +
      (lead ? '<div class="news-grid"><div class="news-lead">' + C.storyCard(lead, 'lead') + '</div><div class="news-mid">' + mids.map(function (s) { return C.storyCard(s, 'mid'); }).join('') + '</div><div class="news-list"><h3>Headlines</h3><ol>' + (rest.length ? rest : mids).map(function (s) { return '<li><a href="' + S.href('news/story/?id=' + s.id) + '"><span>' + esc(s.cat) + (s.demo ? ' <span class="tag tag-demo">Sample</span>' : '') + '</span><b>' + esc(s.title) + '</b><i>' + T.date(s.date) + '</i></a></li>'; }).join('') + '</ol></div></div>'
        : '<p class="empty">No stories filed in this section yet. <button type="button" class="linkish" data-act="form" data-type="story">Send us one.</button></p>') + '</div></section>';
  }

  function upcoming() {
    var u = S.ui.up = S.ui.up || { tab: 'week' }, today = A.day(Date.now()), t0 = A.at(today, '00:00'), day = 86400000;
    var range = u.tab === 'today' ? [t0, t0 + day] : u.tab === 'tomorrow' ? [t0 + day, t0 + 2 * day] : [t0, t0 + 7 * day];
    var list = A.games({ broadcast: true, from: range[0], to: range[1] }).filter(function (g) { return !A.isOver(g); }), next = A.games({ broadcast: true, from: Date.now() }).filter(function (g) { return !A.isOver(g) && g.status !== 'postponed'; })[0];
    var tabs = '<div class="tabs" role="group" aria-label="Choose a day">' + [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['week', 'This week']].map(function (t) { return '<button type="button" class="tab" data-act="set" data-k="up.tab" data-v="' + t[0] + '" aria-pressed="' + (u.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '<a class="tab" href="' + S.href('schedule/') + '">Full schedule</a></div>';
    return '<section class="sec sec-alt sec-up" id="upcoming" aria-labelledby="h-up"><div class="wrap"><header class="sec-h"><h2 id="h-up">Upcoming broadcasts</h2><p>All times Central.</p></header>' + tabs +
      (list.length ? '<ul class="guide guide-home">' + list.map(C.guideRow).join('') + '</ul>' : '<p class="empty">Nothing on the air ' + (u.tab === 'today' ? 'today' : u.tab === 'tomorrow' ? 'tomorrow' : 'this week') + '.' + (next ? ' Next broadcast: <a href="' + S.gameHref(next) + '">' + esc(A.team(next.away).name + ' at ' + A.team(next.home).name) + '</a>, ' + T.day(next.at) + ' at ' + T.time(next.at) + '.' : '') + '</p>') + '</div></section>';
  }

  function aotw() {
    var cur = A.state.athletes.filter(function (a) { return a.status === 'published' && a.current; }), prev = A.state.athletes.filter(function (a) { return a.status === 'published' && !a.current; }).slice(0, 4), sp = A.sponsorsFor('aotw')[0];
    return '<section class="sec sec-dark sec-aotw" id="athlete-of-the-week" aria-labelledby="h-aotw"><div class="court" aria-hidden="true"></div><div class="wrap"><header class="sec-h sec-h-dark"><h2 id="h-aotw">Athlete of the Week</h2><p>One boy and one girl, every week, from any sport in season.' + (sp ? ' Presented by ' + esc(sp.name) + ' <span class="tag tag-demo">Demo sponsor</span>' : '') + '</p><a class="sec-more" href="' + S.href('athletes/') + '">All spotlights' + ic('right', 'ic ic-s') + '</a></header>' +
      '<div class="aotw-grid"><div class="aotw-cards">' + cur.map(function (a) { return C.card(a, true); }).join('') + '</div><div class="aotw-side"><h3>Previous winners</h3><div class="aotw-prev" data-scroll="aotw">' + prev.map(function (a) { return C.card(a, false); }).join('') + '</div><div class="aotw-nom"><b>Know someone who had a week?</b><p>Coaches, parents and classmates can nominate. Every nomination is reviewed before anything is published.</p><button class="btn btn-pri" type="button" data-act="form" data-type="nominate">Nominate an athlete</button></div></div></div></div></section>';
  }

  S.alumniList = function (u) { return A.state.alumni.filter(function (a) { return (!u.school || a.school === u.school) && (!u.year || String(a.year) === String(u.year)) && (!u.sport || a.sport === u.sport); }); };
  S.alumniCard = function (a) {
    var s = A.school(a.school);
    return '<li class="alum" style="' + V.theme(a.school) + '"><span class="alum-yr"><i>Class of</i><b>' + a.year + '</b></span><div class="alum-b"><h3>' + esc(a.name) + V.sampleTag(a) + '</h3><p class="alum-now">' + esc(a.college) + '<span>' + esc((D.SPORTS[a.sport] || {}).name || a.sport) + ', ' + esc(a.pos) + '</span></p><p>' + esc(a.update) + '</p><p class="alum-f">' + V.logo(a.school) + esc(s.name + ' ' + s.mascot) + (a.interview ? '<a href="' + S.href('podcasts/') + '">' + ic('mic', 'ic ic-s') + 'Hear the interview</a>' : '') + '</p></div></li>';
  };
  S.alumniFilters = function (u) {
    var years = {}; A.state.alumni.forEach(function (a) { years[a.year] = 1; });
    return '<div class="filters">' + C.chips('alumni.school', u.school, [['', 'All schools']].concat(D.ORDER.map(function (id) { return [id, D.SCHOOLS[id].name]; })), 'Filter by school') + C.select('alumni.year', u.year, [['', 'Any class']].concat(Object.keys(years).sort().reverse().map(function (y) { return [y, 'Class of ' + y]; })), 'Graduation year', 'al-year') + C.select('alumni.sport', u.sport, C.sportOpts('Any sport'), 'Sport', 'al-sport') + '</div>';
  };
  function watn() {
    var u = S.ui.alumni = S.ui.alumni || { school: '', year: '', sport: '' }, list = S.alumniList(u);
    return '<section class="sec sec-watn" id="where-are-they-now" aria-labelledby="h-watn"><div class="wrap watn-grid"><div><header class="sec-h"><h2 id="h-watn">Where are they now?</h2><p>Former Lawrence County athletes playing in college and beyond. The entries below are samples until the staff adds the real ones.</p><a class="sec-more" href="' + S.href('alumni/') + '">Everyone we follow' + ic('right', 'ic ic-s') + '</a></header>' + S.alumniFilters(u) +
      (list.length ? '<ul class="alums">' + list.slice(0, 4).map(S.alumniCard).join('') + '</ul>' : '<p class="empty">No one matches those filters yet.</p>') + '</div>' +
      '<aside class="watn-map" aria-label="Lawrence County">' + ART.countyMap({ active: S.fav() }) + '<p>' + ART.alabama() + '<span><b>Lawrence County, Alabama</b>Three high schools, one county seat, and a lot of Friday nights.</span></p></aside></div></section>';
  }

  S.episodeRow = function (e) {
    var s = A.school(e.school);
    return '<li class="ep"><a href="' + S.href('glory-days/episode/?id=' + e.id) + '"><span class="ep-n">No. ' + e.num + '</span><span class="ep-b"><b>' + esc(e.title) + '</b><i>' + esc(s.name) + ', ' + esc(e.era) + '</i></span><span class="ep-g">' + ic('mic', 'ic ic-s') + esc(e.guest) + '</span></a></li>';
  };
  S.audioStub = function (label, len, url) {
    return url ? '<audio class="ep-audio" controls preload="none" src="' + esc(url) + '"></audio>' : '<div class="astub" role="group" aria-label="' + esc(label) + '"><button type="button" disabled aria-label="Play, audio not attached yet">' + ic('play') + '</button><span class="astub-bar"><i></i></span><span class="astub-t">' + (len ? esc(len) : '--:--') + '</span><em>Audio not attached. This is how the player will look once a recording is linked in the dashboard.</em></div>';
  };
  function glory() {
    var eps = A.state.episodes.filter(function (e) { return e.status === 'published'; }), f = eps.filter(function (e) { return e.featured; })[0] || eps[0], sp = A.sponsorsFor('glory')[0];
    if (!f) return '';
    var s = A.school(f.school);
    return '<section class="sec sec-glory" id="glory-days" aria-labelledby="h-glory"><div class="wrap"><div class="gl-mast"><p class="gl-rule"><span>Vol. 1</span><span>Lawrence County, Alabama</span><span>Local Legends</span></p><h2 id="h-glory">Glory Days</h2><p class="gl-tag">The Stories That Built Lawrence County Sports</p></div>' +
      '<div class="gl-grid"><article class="gl-feat"><div class="oldboard" aria-hidden="true"><span class="ob-l">HOME</span><span class="ob-n">' + String(f.era).slice(2, 4) + '</span><span class="ob-l">YEAR</span><span class="ob-n">' + String(f.era).slice(0, 2) + '</span><span class="ob-bulbs"></span></div><p class="gl-k">Featured episode, No. ' + f.num + ' <span class="tag tag-old">Episode outline</span></p><h3><a href="' + S.href('glory-days/episode/?id=' + f.id) + '">' + esc(f.title) + '</a></h3><p>' + esc(f.desc) + '</p><ul class="gl-facts">' + f.facts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' + S.audioStub('Episode audio', '', f.audio) + '<p class="gl-src">Program history: AHSFHS.org. ' + esc(s.full) + '.</p></article>' +
      '<div class="gl-list"><h3>In the works</h3><ol>' + eps.filter(function (e) { return e.id !== f.id; }).map(S.episodeRow).join('') + '</ol><div class="gl-cta"><a class="btn btn-ink" href="' + S.href('glory-days/') + '">All Glory Days episodes</a><button class="btn btn-line-ink" type="button" data-act="form" data-type="guest">Suggest a guest</button></div>' + (sp ? '<p class="gl-sp">Glory Days is presented by ' + esc(sp.name) + ' <span class="tag tag-old">Demo sponsor</span></p>' : '') + '</div></div></div></section>';
  }

  S.sponsorWall = function (schoolId) {
    var groups = schoolId ? [['school', 'School sponsors']] : [['network', 'Presenting sponsor'], ['gotw', 'Game of the Week'], ['pregame', 'Pregame show'], ['halftime', 'Halftime report'], ['postgame', 'Postgame show'], ['aotw', 'Athlete of the Week'], ['school', 'School sponsors'], ['community', 'Community partners']];
    return '<div class="fence">' + groups.map(function (gr) {
      var list = A.sponsorsFor(gr[0], schoolId); if (!list.length) return '';
      return '<div class="fence-g' + (gr[0] === 'network' ? ' fence-top' : '') + '"><h3>' + gr[1] + '</h3><ul>' + list.map(function (sp) { return '<li class="board" style="--pc:' + esc(sp.color || '#164A91') + '">' + (sp.logo ? '<img src="' + sp.logo + '" alt="' + esc(sp.name) + '">' : '<b>' + esc(sp.name) + '</b><i>' + esc(sp.tagline || '') + '</i>') + (gr[0] === 'school' && !schoolId && sp.schools.length ? '<em>' + sp.schools.map(function (x) { return esc(A.school(x).name); }).join(', ') + '</em>' : '') + V.sampleTag(sp, 'Demo placement') + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
  };
  function sponsors() {
    return '<section class="sec sec-spons" id="sponsors" aria-labelledby="h-spons"><div class="wrap"><header class="sec-h"><h2 id="h-spons">Local business sponsors</h2><p>The businesses on these boards are placeholders. Each one marks a placement a Lawrence County business can hold.</p></header>' + S.sponsorWall() + '<div class="spons-cta"><div><b>Put your business in the middle of the action.</b><span>Every broadcast, every school page, every Friday night.</span></div><a class="btn btn-pri btn-lg" href="' + S.href('advertise/') + '">Become a sponsor</a></div></div></section>';
  }

  S.pages.home = function () {
    return { title: 'Lawrence County’s Home for High School Sports', html: hero() + schoolPanels() + broadcastCenter() + news() + upcoming() + C.sponsorBand('banner', 'Website banner sponsor') + aotw() + watn() + glory() + sponsors() };
  };
})();

/* ALL Sports Media concept: listen, schools, scores, schedule and the game center. */
(function () {
  'use strict';
  var A = window.ASM, D = A.D, T = A.T, V = window.ASMV, ART = window.ASMART, S = window.ASMSITE, C = S.C, esc = V.esc, ic = ART.icon;
  var META = window.ASM_IMG_META || {};
  C.credit = function (name) { var m = META[name]; if (!m) return ''; return '<span class="credit">' + (m.local ? esc(m.local) + '. ' : 'Stand-in photo, not a Lawrence County game. ') + 'Photo: ' + esc(m.by || 'Wikimedia Commons') + ', ' + esc(m.lic) + '</span>'; };
  C.pageHead = function (title, sub, cls, extra) { return '<header class="ph ' + (cls || '') + '"><div class="wrap"><h1>' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + (extra || '') + '</div><div class="ph-stripe" aria-hidden="true"></div></header>'; };
  C.dayGroups = function (list, row) {
    var out = '', cur = '';
    list.forEach(function (g) { var d = A.day(g.at); if (d !== cur) { if (cur) out += '</ul>'; cur = d; out += '<h3 class="dayh"><b>' + T.rel(g.at).replace(/,.*/, '') + '</b><span>' + T.long(g.at) + '</span></h3><ul class="' + (row === C.guideRow ? 'guide' : 'cards') + '">'; } out += row(g); });
    return out + (cur ? '</ul>' : '');
  };

  /* ---------- listen ---------- */
  S.pages.listen = function (ctx) {
    var want = ctx.q.get('station'), up = A.games({ broadcast: true, from: Date.now() - 3 * 3600000 }).filter(function (g) { return !A.isOver(g); }).slice(0, 8);
    return { title: 'Listen Live', html: C.pageHead('Listen live', 'Three stations. Pick your school and press play. The player stays on while you move around the site.', 'ph-dark') +
      '<section class="sec sec-dark sec-bc sec-tight"><div class="wrap"><div class="stns">' + S.order().map(function (id) { return C.station(id); }).join('') + '</div>' +
      '<div class="listen-notes"><div><h3>' + ic('radio') + 'About these streams</h3><p>Each play button connects to the stream address published on the current ALL Sports Media site. The stations only carry audio during a broadcast, so between games the player reports the station as off air and shows what is next.</p></div><div><h3>' + ic('bolt') + 'Demo game states</h3><p>For this preview, games can be moved to pregame, live and final from the dashboard. Those states are tagged Demo. They never change what the real stream is doing.</p></div><div><h3>' + ic('bell') + 'Never miss a tip-off</h3><p>Use Remind me or Add to calendar on any broadcast. The calendar file works with iPhone, Android, Outlook and Google Calendar.</p></div></div></div></section>' +
      '<section class="sec sec-alt"><div class="wrap">' + C.head('On the air next', 'All times Central.') + (up.length ? '<ul class="guide">' + up.map(C.guideRow).join('') + '</ul>' : '<p class="empty">No broadcasts are scheduled yet.</p>') + '</div></section>',
      after: function (el, c) {
        if (c.fresh) { D.ORDER.forEach(function (id) { S.player.probe(id, function () { clearTimeout(S._pr); S._pr = setTimeout(S.rerender, 60); }); }); if (want) { var id = D.ORDER.filter(function (k) { return D.SCHOOLS[k].slug === want; })[0], n = id && document.getElementById('station-' + want); if (n) n.scrollIntoView({ block: 'center' }); } }
      } };
  };

  /* ---------- schools ---------- */
  S.pages.schools = function () {
    return { title: 'Schools', html: C.pageHead('The schools we cover', 'East Lawrence, Hatton and Lawrence County. Each one has its own page, its own station and its own colors.') +
      '<section class="sec sec-tight"><div class="wrap sch-index">' + S.order().map(function (id) {
        var s = A.school(id), g = A.nextGame(id), rec = A.record(id, 'football', '2026');
        return '<article class="sch-row" style="' + V.theme(id) + '"><a class="sch-row-mark" href="' + S.schoolHref(id) + '">' + V.logo(id) + '</a><div><h2><a href="' + S.schoolHref(id) + '">' + esc(s.name) + ' <strong>' + esc(s.mascot) + '</strong></a></h2><p>' + esc(s.full) + ', ' + esc(s.town) + '. ' + esc(s.colorNames) + '. ' + esc(s.stadium) + '.</p><dl><div><dt>2026 football</dt><dd>' + rec.text + '</dd></div><div><dt>Station</dt><dd>' + esc(s.station) + '</dd></div><div><dt>Next game</dt><dd>' + (g ? esc((g.home === id ? 'vs ' : 'at ') + A.team(g.home === id ? g.away : g.home).name) + ', ' + T.rel(g.at) : 'To be announced') + '</dd></div></dl></div><div class="sch-row-cta"><a class="btn btn-solid" href="' + S.schoolHref(id) + '">Visit the ' + esc(s.mascot) + '</a><button class="btn btn-live btn-sm" type="button" data-act="listen" data-station="' + id + '">' + ic('radio') + '<span>Listen</span></button></div></article>';
      }).join('') + '</div></section><section class="sec sec-alt"><div class="wrap watn-grid"><div>' + C.head('One county, three programs', 'Moulton, Trinity and the Hatton community sit within about fifteen miles of each other. That is why every county game feels like a rivalry.') + '<p class="lede">' + esc(D.network.welcome) + '</p></div><aside class="watn-map">' + ART.countyMap({ active: S.fav() }) + '</aside></div></section>' };
  };

  function sportTabs(id, cur) {
    var have = {}; A.games({ school: id }).forEach(function (g) { have[g.sport] = 1; });
    return '<div class="tabs tabs-sport" role="group" aria-label="Choose a sport">' + Object.keys(D.SPORTS).map(function (k) { return '<button type="button" class="tab" data-act="set" data-k="sch' + id + '.sport" data-v="' + k + '" aria-pressed="' + (cur === k) + '">' + ART.sportIcon(k, 'ic ic-s') + D.SPORTS[k].name + (have[k] ? '' : '<i class="sr"> (no games listed)</i>') + '</button>'; }).join('') + '</div>';
  }
  S.pages.school = function (ctx) {
    var id = ctx.id, s = A.school(id), key = 'sch' + id, next = A.nextGame(id), nb = S.player.nextOn(id), isFav = S.fav() === id;
    var u = S.ui[key] = S.ui[key] || { sport: next && Date.now() > A.at('2026-12-01', '00:00') ? 'football' : 'football' };
    var sp = u.sport, season = sp === 'football' ? '2026' : '2026-27', list = A.games({ school: id, sport: sp }), rec = A.record(id, sp, season);
    var finals = A.games({ school: id, state: 'final', desc: true }).slice(0, 4), stories = C.stories({ school: id }).slice(0, 4), aths = A.state.athletes.filter(function (a) { return a.school === id && a.status === 'published'; });
    var reps = A.games({ school: id, state: 'final', desc: true }).filter(function (g) { return g.station; }).slice(0, 4), crew = {}; A.games({ station: id }).forEach(function (g) { (g.crew || []).forEach(function (c) { crew[c] = 1; }); });
    var reg = s.fbClass.replace('Class ', '').replace(',', ''), table = D.STANDINGS[reg], roster = A.state.rosters[id + '|' + sp];
    var photos = { el: ['st-night', 'fb-helmets', 'bb-tip', 'bs-pressbox', 'lc-field'], hat: ['fb-sunset', 'tc-signs', 'bb-floor', 'sb-huddle', 'tc-main'], lc: ['fb-runner', 'lc-courthouse', 'bb-gym', 'vb-bump', 'mo-signs'] }[id];
    var recs = Object.keys(D.SPORTS).map(function (k) { var r = A.record(id, k, k === 'football' ? '2026' : '2026-27'); return r.any ? '<li><i>' + D.SPORTS[k].name + '</i><b>' + r.text + '</b><span>' + (k === 'football' ? '2026, ' + s.fb2026.finish : '2026-27 so far' + ' <em class="tag tag-demo">Demo games</em>') + '</span></li>' : ''; }).join('');
    var html = '<header class="mast" style="' + V.theme(id) + '"><div class="mast-bg"><img src="' + V.img(S.PANEL_IMG[id], true) + '" alt=""></div><div class="wrap mast-in"><div class="mast-mark">' + V.logo(id) + '</div><div class="mast-t"><p class="mast-k">' + esc(s.full) + ', ' + esc(s.town) + ', Alabama</p><h1>' + esc(s.name) + ' <strong>' + esc(s.mascot) + '</strong></h1><p class="mast-facts"><span>' + esc(s.colorNames) + '</span><span>' + esc(s.fbClass) + '</span><span>' + esc(s.stadium) + '</span><span>' + esc(s.titles) + '</span></p>' +
      '<div class="mast-cta"><button class="btn btn-live" type="button" data-act="listen" data-station="' + id + '">' + ic('radio') + '<span>Listen on the ' + esc(s.station) + '</span></button><button class="btn btn-ghost" type="button" data-act="fav" data-school="' + id + '" aria-pressed="' + isFav + '">' + ic(isFav ? 'starFill' : 'star') + '<span>' + (isFav ? 'Following' : 'Follow the ' + esc(s.mascot)) + '</span></button><button class="btn btn-ghost" type="button" data-act="share" data-title="' + esc(s.name + ' ' + s.mascot + ' on ALL Sports Media') + '">' + ic('share') + '<span>Share</span></button></div></div><span class="mast-abbr" aria-hidden="true">' + esc(s.abbr) + '</span></div>' +
      '<nav class="subnav" aria-label="' + esc(s.name) + ' sections"><div class="wrap" data-scroll="subnav">' + [['radio', 'Radio'], ['teams', 'Teams'], ['scores', 'Scores'], ['news', 'News'], ['athletes', 'Athletes'], ['replays', 'Replays'], ['photos', 'Photos'], ['history', 'History'], ['sponsors', 'Sponsors'], ['alumni', 'Alumni']].map(function (x) { return '<a href="#' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</div></nav></header>';
    html += '<section class="sec sec-tight" id="radio"><div class="wrap sch-radio">' + C.station(id) + S.slate(nb || next, { label: 'Next broadcast' }) + '</div></section>';
    html += '<section class="sec sec-alt" id="teams"><div class="wrap">' + C.head('Teams', 'Pick a sport for its schedule, results and roster.') + (recs ? '<ul class="recs">' + recs + '</ul>' : '') + sportTabs(id, sp) +
      '<div class="team-grid"><div><h3 class="h-sm">' + D.SPORTS[sp].name + ' ' + season + (rec.any ? '<span class="rec-big">' + rec.text + (sp === 'football' ? ', ' + rec.rw + '-' + rec.rl + ' region' : '') + '</span>' : '') + '</h3>' + (list.length ? '<ul class="gls">' + list.map(function (g) { return C.gameLine(g, id); }).join('') + '</ul>' + (sp === 'football' ? '<p class="src">2026 football results: AHSFHS.org.</p>' : sp === 'boys-basketball' ? '<p class="src">Dates and times from public schedule listings. Confirm with the school before traveling.</p>' : '') : '<p class="empty">No ' + D.SPORTS[sp].name.toLowerCase() + ' games are listed yet. The staff adds each season’s schedule from the dashboard.</p>') + '</div><div>' +
      (sp === 'football' && table ? '<h3 class="h-sm">2026 ' + esc(s.fbClass) + ' standings</h3><table class="tbl"><thead><tr><th scope="col">Team</th><th scope="col">Overall</th><th scope="col">Region</th></tr></thead><tbody>' + table.map(function (r) { return '<tr' + (r[0] === s.name ? ' class="me"' : '') + '><th scope="row">' + esc(r[0]) + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table><p class="src">Source: AHSFHS.org.</p>' +
        '<h3 class="h-sm">2026 ASWA All-State</h3><ul class="honors">' + s.allState.map(function (p) { return '<li><b>' + esc(p[0]) + '</b><span>' + esc(p[1]) + ', ' + esc(p[2]) + '</span><i>' + esc(p[3]) + '</i></li>'; }).join('') + '</ul><p class="src">Alabama Sports Writers Association, as listed by AHSFHS.org. Head coach: ' + esc(s.fbCoach) + '.</p>' : '') +
      (roster ? '<h3 class="h-sm">Roster <span class="tag tag-demo">Sample rows</span></h3><table class="tbl"><thead><tr><th scope="col">No.</th><th scope="col">Name</th><th scope="col">Pos.</th><th scope="col">Class</th></tr></thead><tbody>' + roster.map(function (r) { return '<tr><td>' + r[0] + '</td><th scope="row">' + esc(r[1]) + '</th><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>'; }).join('') + '</tbody></table>' : (sp !== 'football' ? '<h3 class="h-sm">Roster</h3><p class="empty">Rosters are added from the dashboard once the school approves them.</p>' : '')) + '</div></div></div></section>';
    html += '<section class="sec" id="scores"><div class="wrap two"><div>' + C.head('Latest scores') + (finals.length ? '<ul class="gls">' + finals.map(function (g) { return C.gameLine(g, id); }).join('') + '</ul>' : '<p class="empty">No final scores yet.</p>') + '<p><a class="more" href="' + S.href('scores/?school=' + id) + '">All ' + esc(s.name) + ' scores' + ic('right', 'ic ic-s') + '</a></p></div><div id="news">' + C.head('Recent news') + (stories.length ? '<div class="story-stack">' + stories.map(function (x) { return C.storyCard(x, 'row'); }).join('') + '</div>' : '<p class="empty">No stories yet.</p>') + '</div></div></section>';
    html += '<section class="sec sec-dark" id="athletes"><div class="wrap">' + '<header class="sec-h sec-h-dark"><h2>Featured athletes</h2><p>Athlete of the Week winners from ' + esc(s.name) + '.</p></header>' + (aths.length ? '<div class="tc-row" data-scroll="tcrow">' + aths.map(function (a) { return C.card(a, false); }).join('') + '</div>' : '<p class="empty empty-dark">No spotlights yet.</p>') + '<p class="mt"><button class="btn btn-pri" type="button" data-act="form" data-type="nominate" data-school="' + id + '">Nominate a ' + esc(s.mascot.replace(/s$/, '')) + '</button></p></div></section>';
    html += '<section class="sec sec-alt" id="replays"><div class="wrap two"><div>' + C.head('Previous broadcasts') + (reps.length ? '<ul class="reps">' + reps.map(S.replayRow).join('') + '</ul>' : '<p class="empty">No broadcasts in the archive yet.</p>') + '<p><a class="more" href="' + S.href('replays/?school=' + id) + '">Replay library' + ic('right', 'ic ic-s') + '</a></p></div><div>' + C.head('On the call') + '<ul class="crew">' + (Object.keys(crew).length ? Object.keys(crew) : ['wes', 'willie']).map(function (c) { var p = A.state.staff.filter(function (x) { return x.id === c; })[0]; return p ? '<li><span class="mono">' + esc(p.name.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('')) + '</span><b>' + esc(p.name) + '</b><i>' + esc(p.role) + '</i></li>' : ''; }).join('') + '</ul><p class="src">Crew assignments are set per broadcast in the dashboard.</p></div></div></section>';
    html += '<section class="sec" id="photos"><div class="wrap">' + C.head('Photo gallery', 'Stand-in photos for the preview. Local photos are labelled; the rest are placeholders for the school’s own game photos.') + '<div class="gal">' + photos.map(function (p, i) { return '<figure class="gal-' + i + '"><img src="' + V.img(p) + '" alt="" loading="lazy"><figcaption>' + C.credit(p) + '</figcaption></figure>'; }).join('') + '</div><p class="mt"><button class="btn btn-line-ink" type="button" data-act="form" data-type="photo" data-school="' + id + '">' + ic('upload') + 'Submit a photo</button></p></div></section>';
    html += '<section class="sec sec-glory sec-hist" id="history"><div class="wrap"><div class="gl-mast gl-mast-s"><h2>' + esc(s.mascot) + ' football through the years</h2><p class="gl-tag">First team: ' + s.firstTeam + '. ' + esc(s.titles) + '.</p></div><ol class="tline">' + s.timeline.map(function (t) { return '<li><b>' + t[0] + '</b><span>' + esc(t[1]) + '</span></li>'; }).join('') + '</ol><p class="gl-src">Program history: AHSFHS.org.</p></div></section>';
    html += '<section class="sec sec-spons" id="sponsors"><div class="wrap">' + C.head(esc(s.name) + ' sponsors', 'Placeholder boards. A school sponsor appears here, on the ' + esc(s.station) + ' and on every ' + esc(s.mascot) + ' broadcast.') + S.sponsorWall(id) + '<p class="mt"><button class="btn btn-pri" type="button" data-act="form" data-type="sponsor" data-school="' + id + '" data-interest="school">Sponsor the ' + esc(s.mascot) + '</button></p></div></section>';
    var al = S.alumniList({ school: id });
    html += '<section class="sec sec-alt" id="alumni"><div class="wrap">' + C.head('Where are they now?', 'Former ' + esc(s.mascot) + ' playing at the next level.') + (al.length ? '<ul class="alums">' + al.map(S.alumniCard).join('') + '</ul>' : '<p class="empty">No alumni listed yet.</p>') + '</div></section>';
    return { title: s.name + ' ' + s.mascot, theme: id, html: html };
  };

  /* ---------- scores ---------- */
  function scoreCard(g) {
    var st = g.station ? A.school(g.station) : null;
    return '<li class="sc' + (A.isLive(g) ? ' is-live' : '') + '"><div class="sc-h"><span>' + ART.sportIcon(g.sport, 'ic ic-s') + esc(V.sportName(g)) + (g.region ? ', region game' : '') + '</span>' + V.statusChip(g) + V.demoTag(g) + '</div><a class="sc-teams" href="' + S.gameHref(g) + '">' + V.teamLine(g, 'a') + V.teamLine(g, 'h') + '</a>' + (V.showScore(g) ? V.lineScore(g) : '') +
      '<div class="sc-f"><span>' + (V.showScore(g) ? T.md(g.at) : T.time(g.at) + ' CT') + ', ' + esc(g.venue || '') + (g.note ? ', ' + esc(g.note) : '') + '</span>' + (st ? '<span class="sc-stn">' + ic('radio', 'ic ic-s') + esc(st.station) + '</span>' : '') + '<a href="' + S.gameHref(g) + '">' + (A.isOver(g) ? 'Recap' : 'Game center') + '</a></div></li>';
  }
  function calendar(list, month, sel) {
    var a = month.split('-'), y = +a[0], m = +a[1], first = new Date(Date.UTC(y, m - 1, 1, 12)), dim = new Date(Date.UTC(y, m, 0, 12)).getUTCDate(), by = {}, today = A.day(Date.now());
    list.forEach(function (g) { var d = A.day(g.at); (by[d] = by[d] || []).push(g); });
    function mm(n) { var d = new Date(Date.UTC(y, m - 1 + n, 1, 12)); return d.getUTCFullYear() + '-' + (d.getUTCMonth() < 9 ? '0' : '') + (d.getUTCMonth() + 1); }
    var cells = ''; for (var i = 0; i < first.getUTCDay(); i++) cells += '<td class="cal-x"></td>';
    for (var d = 1; d <= dim; d++) {
      var ds = month + '-' + (d < 10 ? '0' : '') + d, gs = by[ds] || [];
      cells += '<td class="' + (ds === today ? 'cal-today ' : '') + (ds === sel ? 'cal-sel ' : '') + (gs.length ? 'cal-has' : '') + '">' + (gs.length ? '<button type="button" data-act="q" data-k="date" data-v="' + (ds === sel ? '' : ds) + '" aria-pressed="' + (ds === sel) + '" aria-label="' + T.date(ds) + ', ' + gs.length + ' game' + (gs.length > 1 ? 's' : '') + '"><b>' + d + '</b><span class="cal-dots">' + gs.slice(0, 4).map(function (g) { var sid = D.SCHOOLS[g.home] ? g.home : g.away; return '<i style="background:' + A.team(sid).c1 + '"></i>'; }).join('') + '</span><em>' + gs.length + ' game' + (gs.length > 1 ? 's' : '') + '</em></button>' : '<b>' + d + '</b>') + '</td>';
      if ((first.getUTCDay() + d) % 7 === 0 && d < dim) cells += '</tr><tr>';
    }
    return '<div class="cal"><div class="cal-h"><button type="button" class="mini" data-act="q" data-k="month" data-v="' + mm(-1) + '" aria-label="Previous month">' + ic('left', 'ic ic-s') + '</button><b>' + T.long(A.at(month + '-15', '12:00')).replace(/^\w+, /, '').replace(/ \d+,/, '') + '</b><button type="button" class="mini" data-act="q" data-k="month" data-v="' + mm(1) + '" aria-label="Next month">' + ic('right', 'ic ic-s') + '</button></div><table><thead><tr>' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (x) { return '<th scope="col">' + x + '</th>'; }).join('') + '</tr></thead><tbody><tr>' + cells + '</tr></tbody></table></div>';
  }
  S.pages.scores = function (ctx) {
    var q = ctx.q, f = { school: q.get('school') || '', sport: q.get('sport') || '', season: q.get('season') || '', state: q.get('state') || '', date: q.get('date') || '', view: q.get('view') || 'list', month: q.get('month') || '' };
    var list = A.games({ school: f.school, sport: f.sport, season: f.season, state: f.state });
    var month = f.month || (f.date ? f.date.slice(0, 7) : A.day(Date.now()).slice(0, 7)), shown = f.date ? list.filter(function (g) { return A.day(g.at) === f.date; }) : list;
    if (!f.date && f.view === 'list') { var now = Date.now(); shown = list.filter(A.isLive).concat(list.filter(function (g) { return !A.isLive(g) && !A.isOver(g); }), list.filter(A.isOver).reverse()); if (!f.state) { var up = shown.filter(function (g) { return !A.isOver(g); }), fin = shown.filter(A.isOver); shown = up.slice(0, 14).concat(fin); } }
    if (f.view === 'cal' && !f.date) shown = list.filter(function (g) { return A.day(g.at).slice(0, 7) === month; });
    function chip(k, v, label) { return '<button type="button" class="chip" data-act="q" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + ((f[k] || '') === v) + '">' + label + '</button>'; }
    var filters = '<div class="filters filters-wide"><div class="chips" role="group" aria-label="School">' + chip('school', '', 'All schools') + D.ORDER.map(function (id) { return chip('school', id, D.SCHOOLS[id].name); }).join('') + '</div><div class="chips" role="group" aria-label="Game state">' + chip('state', '', 'All') + chip('state', 'upcoming', 'Upcoming') + chip('state', 'live', 'Live') + chip('state', 'final', 'Completed') + '</div>' +
      C.select('q.sport', f.sport, C.sportOpts('All sports'), 'Sport', 'sc-sport') + C.select('q.season', f.season, [['', 'All seasons']].concat(A.seasons().map(function (x) { return [x, x]; })), 'Season', 'sc-season') +
      '<label class="sel"><span>Date</span><input type="date" id="sc-date" data-bind="q.date" value="' + esc(f.date) + '"></label>' +
      '<div class="tabs tabs-view" role="group" aria-label="View"><button type="button" class="tab" data-act="q" data-k="view" data-v="" aria-pressed="' + (f.view === 'list') + '">' + ic('list', 'ic ic-s') + 'List</button><button type="button" class="tab" data-act="q" data-k="view" data-v="cal" aria-pressed="' + (f.view === 'cal') + '">' + ic('cal', 'ic ic-s') + 'Calendar</button></div></div>';
    var body = (f.view === 'cal' ? calendar(list, month, f.date) : '') + (shown.length ? C.dayGroups(f.view === 'list' && !f.date ? shown : shown.slice().sort(function (a, b) { return a.at - b.at; }), scoreCard) : '<p class="empty">No games match those filters. <a href="' + S.href('scores/') + '">Clear the filters</a></p>');
    return { title: 'Scores', html: C.pageHead('Scores', 'Every sport, all three schools. Football finals are the real 2026 results. Games tagged Demo are examples that show how each sport is scored.') + '<section class="sec sec-tight"><div class="wrap">' + filters + '<p class="count" role="status">' + shown.length + ' game' + (shown.length === 1 ? '' : 's') + (f.date ? ' on ' + T.date(f.date) : '') + '</p>' + body + '</div></section>' };
  };

  /* ---------- schedule ---------- */
  S.pages.schedule = function () {
    var u = S.ui.sched = S.ui.sched || { school: '', sport: '', air: 'air' };
    var list = A.games({ school: u.school, sport: u.sport, broadcast: u.air === 'air', from: A.at(A.day(Date.now()), '00:00') }).filter(function (g) { return !A.isOver(g); });
    return { title: 'Broadcast schedule', html: C.pageHead('Broadcast schedule', 'What is on the air and when. All times Central.') + '<section class="sec sec-tight sec-alt"><div class="wrap"><div class="filters">' + C.chips('sched.school', u.school, [['', 'All schools']].concat(D.ORDER.map(function (id) { return [id, D.SCHOOLS[id].name]; })), 'School') + C.chips('sched.air', u.air, [['air', 'On the air'], ['all', 'Every game on file']], 'Which games') + C.select('sched.sport', u.sport, C.sportOpts('All sports'), 'Sport', 'sd-sport') + '</div>' +
      (list.length ? C.dayGroups(list, C.guideRow) : '<p class="empty">Nothing scheduled with those filters.</p>') + '<p class="src">Broadcasts tagged Demo are examples. Boys basketball dates and times come from public schedule listings and are not yet confirmed by the schools.</p></div></section>' };
  };

  /* ---------- game center ---------- */
  S.replayRow = function (g) {
    var open = (S.ui.rep || {}).open === g.id, sp = A.sponsor(g.sponsor);
    return '<li class="rep"><div class="rep-m"><span class="rep-d">' + T.mdy(g.at) + '</span><a class="rep-t" href="' + S.gameHref(g) + '">' + V.teamLine(g, 'a') + V.teamLine(g, 'h') + '</a><span class="rep-i">' + esc(V.sportName(g)) + V.demoTag(g) + (g.station ? '<i>' + esc(A.crewText(g)) + '</i>' : '') + (g.replay && g.replay.len ? '<i>' + esc(g.replay.len) + '</i>' : '') + (sp ? '<i>Sponsor: ' + esc(sp.name) + '</i>' : '') + '</span></div><div class="rep-a"><button type="button" class="mini" data-act="set" data-k="rep.open" data-v="' + (open ? '' : g.id) + '" aria-expanded="' + open + '">' + ic('play', 'ic ic-s') + 'Listen to replay</button><a class="mini" href="' + S.gameHref(g) + '">Game recap</a></div>' + (open ? '<div class="rep-p">' + S.audioStub('Broadcast replay', g.replay && g.replay.len, g.replay && g.replay.url) + '</div>' : '') + '</li>';
  };
  S.pages.game = function (ctx) {
    var g = A.game(ctx.id || ctx.q.get('id') || '');
    if (!g) return { title: 'Game not found', html: C.pageHead('That game is not on file', 'It may have been removed, or the demonstration was reset.') + '<section class="sec"><div class="wrap"><a class="btn btn-solid" href="' + S.href('scores/') + '">See all scores</a></div></section>' };
    var h = A.team(g.home), a = A.team(g.away), live = A.isLive(g), over = A.isOver(g), pre = !live && !over, st = g.station ? A.school(g.station) : null, sp = A.sponsor(g.sponsor), sc = V.showScore(g), w = A.winner(g), hs = A.school(g.home);
    var phase = over ? 2 : live ? 1 : 0;
    function side(t, id, s) { var rec = t.isSchool ? A.record(id, g.sport, g.sport === 'football' ? '2026' : g.season) : null; return '<div class="gc-team gc-' + s + (w && w !== s ? ' lost' : '') + '" style="--tc:' + t.c1 + ';--tc2:' + t.c2 + '">' + (t.isSchool ? '<a href="' + S.schoolHref(id) + '">' + V.logo(id) + '</a>' : V.logo(id)) + '<h2>' + esc(t.name) + '<span>' + esc(t.mascot || (s === 'h' ? 'Home' : 'Visitors')) + '</span></h2>' + (rec && rec.any ? '<p>' + rec.text + (g.sport === 'football' ? ', 2026' : '') + '</p>' : '<p>' + (s === 'h' ? 'Home' : 'Visitors') + '</p>') + (sc ? '<strong class="gc-pts">' + A.pts(g, s) + '</strong>' : '') + '</div>'; }
    var last = A.games({ sport: g.sport, state: 'final', desc: true }).filter(function (x) { return x.id !== g.id && !x.demo && ((x.home === g.home && x.away === g.away) || (x.home === g.away && x.away === g.home)); })[0];
    var around = A.games({ from: g.at - 12 * 3600000, to: g.at + 36 * 3600000 }).filter(function (x) { return x.id !== g.id; }).slice(0, 4);
    var addr = hs ? g.venue + ', ' + hs.address : g.venue + ', Alabama';
    var plays = g.log.filter(function (l) { return /Touchdown|Field goal|Extra point|conversion|Safety|Free throw|Three-pointer|scores a run|Set \d|point,/.test(l.text); });
    var html = '<header class="gc-hero is-' + g.status + '"><div class="gc-bg" aria-hidden="true"><i style="background:' + a.c1 + '"></i><i style="background:' + h.c1 + '"></i></div><div class="wrap"><p class="gc-k"><span>' + ART.sportIcon(g.sport, 'ic ic-s') + esc(g.note || V.sportName(g)) + '</span>' + V.statusChip(g) + V.demoTag(g, true) + '</p>' +
      '<div class="gc-board">' + side(a, g.away, 'a') + '<div class="gc-mid">' + (sc ? '<span class="gc-per">' + esc(A.periodLabel(g)) + '</span>' + (g.status === 'live' && A.hasClock(g) ? '<span class="gc-clock" data-clock="' + g.id + '">' + A.clockText(g) + '</span>' : '') + (A.kindOf(g.sport) === 'diamond' && live ? '<span class="gc-count">' + g.s.balls + '-' + g.s.strikes + ', ' + g.s.outs + ' out' + (g.s.outs === 1 ? '' : 's') + '</span>' : '') : '<span class="gc-at">at</span>') + '</div>' + side(h, g.home, 'h') + '</div>' +
      '<p class="gc-when"><span>' + ic('cal', 'ic ic-s') + T.long(g.at) + '</span><span>' + ic('clock', 'ic ic-s') + (g.timeTBD ? 'Time to be announced' : T.time(g.at) + ' CT') + '</span><span>' + ic('pin', 'ic ic-s') + esc(g.venue) + '</span></p>' +
      (pre && g.status !== 'postponed' && !g.timeTBD ? '<div class="cd cd-lg" data-cd="' + g.at + '" role="timer" aria-label="Time until the game starts">' + V.countdown(g.at) + '</div>' : '') + (g.breaking ? '<p class="gc-break"><b>Breaking</b>' + esc(g.breaking) + '</p>' : '') +
      '<div class="gc-cta">' + (st && !over ? '<button class="btn btn-live btn-lg' + (live ? ' on' : '') + '" type="button" data-act="listen" data-station="' + g.station + '">' + (live ? '<i class="pulse"></i>' : ic('radio')) + '<span>Listen on the ' + esc(st.station) + '</span></button>' : '') + (pre ? '<button class="btn btn-ghost" type="button" data-act="ics" data-game="' + g.id + '">' + ic('cal') + '<span>Add to calendar</span></button>' : '') + '<button class="btn btn-ghost" type="button" data-act="share" data-title="' + esc(a.name + ' at ' + h.name) + '">' + ic('share') + '<span>Share this game</span></button></div>' +
      '<ol class="gc-phase" aria-label="Game status"><li' + (phase === 0 ? ' class="on" aria-current="step"' : '') + '>Pregame</li><li' + (phase === 1 ? ' class="on" aria-current="step"' : '') + '>Live</li><li' + (phase === 2 ? ' class="on" aria-current="step"' : '') + '>Final</li></ol><p class="gc-one">One link for the whole night. This page changes by itself when the game goes live and again at the final.</p></div></header>';
    var facts = '<dl class="facts"><div><dt>Start time</dt><dd>' + (g.timeTBD ? 'To be announced' : T.time(g.at) + ' CT') + '</dd></div>' + (st ? '<div><dt>Pregame coverage</dt><dd>' + T.time(g.at - g.pregameMin * 60000) + ' CT on the ' + esc(st.station) + '</dd></div><div><dt>Broadcast crew</dt><dd>' + esc(A.crewText(g)) + '</dd></div>' : '<div><dt>Broadcast</dt><dd>Not on the broadcast schedule</dd></div>') + '<div><dt>Venue</dt><dd>' + esc(g.venue) + '<br><a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(addr) + '" target="_blank" rel="noopener">Directions' + ic('ext', 'ic ic-s') + '</a></dd></div>' + (sp ? '<div><dt>Presenting sponsor</dt><dd>' + esc(sp.name) + ' <span class="tag tag-demo">Demo sponsor</span></dd></div>' : '') + (last ? '<div><dt>Last meeting</dt><dd><a href="' + S.gameHref(last) + '">' + esc(A.team(last.away).name + ' ' + A.pts(last, 'a') + ', ' + A.team(last.home).name + ' ' + A.pts(last, 'h')) + '</a>, ' + T.mdy(last.at) + (last.note ? ' (' + esc(last.note.toLowerCase()) + ')' : '') + '</dd></div>' : '') + (g.src ? '<div><dt>Source</dt><dd>' + esc(g.src) + '</dd></div>' : '') + '</dl>';
    var notes = g.notes.length ? '<ul class="notes">' + g.notes.map(function (n) { return '<li><i>' + T.time(n.t) + '</i>' + esc(n.text) + '</li>'; }).join('') + '</ul>' : '<p class="empty">No game notes yet.</p>';
    var aroundHtml = around.length ? '<ul class="gls">' + around.map(function (x) { return C.gameLine(x); }).join('') + '</ul>' : '<p class="empty">No other games around this one.</p>';
    var spBox = sp ? '<aside class="gc-sp"><span>This broadcast is presented by</span>' + ART.placard(sp) + '<b>' + esc(sp.name) + '</b><i>' + esc(sp.tagline || '') + '</i><span class="tag tag-demo">Demo sponsor</span></aside>' : '';
    var body;
    if (pre) {
      body = '<div class="two"><div>' + C.head('Before the game') + facts + '</div><div>' + C.head('Game notes') + notes + spBox + '</div></div>' + (st ? '<div class="gc-stn">' + C.station(g.station) + '</div>' : '') + '<div class="mt2">' + C.head('Around the county') + aroundHtml + '</div>';
    } else if (live) {
      body = '<div class="two"><div>' + C.head('Scoreboard') + (V.lineScore(g) || '<p class="empty">The line score fills in as the game is scored.</p>') + C.head('Score updates') + (plays.length ? '<ol class="plays">' + plays.slice(0, 12).map(function (l) { return '<li><i>' + T.time(l.t) + '</i>' + esc(l.text) + '</li>'; }).join('') + '</ol>' : '<p class="empty">Scoring plays appear here the moment they are entered.</p>') + '</div><div>' + (st ? C.station(g.station) : '') + C.head('Game notes') + notes + spBox + '</div></div><div class="two mt2"><div>' + C.head('Team information') + facts + '</div><div>' + C.head('Around the county') + aroundHtml + '</div></div>';
    } else {
      var nexts = [g.home, g.away].filter(function (x) { return D.SCHOOLS[x]; }).map(function (x) { var n = A.nextGame(x); return n ? '<li><b>' + esc(A.school(x).name) + '</b><a href="' + S.gameHref(n) + '">' + esc((n.home === x ? 'vs ' : 'at ') + A.team(n.home === x ? n.away : n.home).name) + ', ' + esc(V.sportName(n)) + ', ' + T.rel(n.at) + '</a>' + V.demoTag(n) + '</li>' : ''; }).join('');
      var pics = { football: ['fb-runner', 'fb-helmets', 'st-night'], 'girls-basketball': ['bb-inbound', 'bb-gym', 'bb-floor'], 'boys-basketball': ['bb-tip', 'bb-gym', 'bb-floor'], baseball: ['bs-batter', 'bs-pressbox'], softball: ['sb-batter', 'sb-huddle'], volleyball: ['vb-bump', 'vb-gym'] }[g.sport] || [];
      body = '<div class="two"><div>' + C.head('Final') + (V.lineScore(g) || '') + C.head('Game recap') + (g.recap ? '<p class="recap">' + esc(g.recap) + '</p>' : '<p class="empty">' + (g.demo ? 'No recap has been written yet. Add one in the dashboard.' : 'The final score is from ' + esc(g.src || 'the record') + '. A recap can be added from the dashboard.') + '</p>') + (plays.length ? C.head('Highlights') + '<ol class="plays">' + plays.slice(0, 10).reverse().map(function (l) { return '<li>' + esc(l.text) + '</li>'; }).join('') + '</ol>' : '') + '</div><div>' +
        (g.potg ? '<aside class="potg"><span>Player of the Game' + (g.demo ? ' <em class="tag tag-demo">Sample</em>' : '') + '</span><b>' + esc(g.potg) + '</b>' + (A.sponsorsFor('potg')[0] ? '<i>Presented by ' + esc(A.sponsorsFor('potg')[0].name) + '</i>' : '') + '</aside>' : '') + C.head('Broadcast replay') + (g.station || (g.replay && g.replay.url) ? S.audioStub('Broadcast replay', g.replay && g.replay.len, g.replay && g.replay.url) : '<p class="empty">No recording is attached to this game.</p>') + C.head('Up next') + (nexts ? '<ul class="nexts">' + nexts + '</ul>' : '<p class="empty">Nothing scheduled yet.</p>') + spBox + '</div></div>' +
        (pics.length ? '<div class="mt2">' + C.head('Photo gallery', 'Stand-in photos. The crew’s own shots from the game go here.') + '<div class="gal gal-3">' + pics.map(function (p, i) { return '<figure class="gal-' + i + '"><img src="' + V.img(p) + '" alt="" loading="lazy"><figcaption>' + C.credit(p) + '</figcaption></figure>'; }).join('') + '</div></div>' : '') + '<div class="two mt2"><div>' + C.head('Game information') + facts + '</div><div>' + C.head('Around the county') + aroundHtml + '</div></div>';
    }
    return { title: a.name + ' at ' + h.name, html: html + '<section class="sec sec-tight"><div class="wrap">' + body + '</div></section>' };
  };
})();

/* ALL Sports Media concept: news, athletes, alumni, podcasts, replays, advertising, community and the small pages. */
(function () {
  'use strict';
  var A = window.ASM, D = A.D, T = A.T, V = window.ASMV, ART = window.ASMART, S = window.ASMSITE, C = S.C, esc = V.esc, ic = ART.icon;
  var META = window.ASM_IMG_META || {};

  S.pages.news = function () {
    var u = S.ui.newsp = S.ui.newsp || { school: '', cat: '', q: '' }, list = C.stories(u), q = (u.q || '').toLowerCase().trim();
    if (q) list = list.filter(function (s) { return (s.title + ' ' + s.dek + ' ' + s.body.join(' ')).toLowerCase().indexOf(q) >= 0; });
    return { title: 'News', html: C.pageHead('Local sports news', 'Football finals and honors are written from the published record. Stories tagged Sample show how each section will read.') + '<section class="sec sec-tight"><div class="wrap"><div class="filters filters-wide">' + C.chips('newsp.school', u.school, [['', 'All schools']].concat(D.ORDER.map(function (id) { return [id, D.SCHOOLS[id].name]; })), 'School') + C.select('newsp.cat', u.cat, [['', 'All sections']].concat(D.CATEGORIES.map(function (c) { return [c, c]; })), 'Section', 'np-cat') + '<label class="sel sel-grow"><span>Search stories</span><input type="search" id="np-q" data-input="newsp.q" value="' + esc(u.q) + '" placeholder="Team, player or word"></label></div>' +
      '<p class="count" role="status">' + list.length + ' stor' + (list.length === 1 ? 'y' : 'ies') + '</p>' + (list.length ? '<div class="news-all">' + list.map(function (s, i) { return C.storyCard(s, i === 0 && !q ? 'lead' : 'mid'); }).join('') + '</div>' : '<p class="empty">Nothing filed here yet. <button type="button" class="linkish" data-act="form" data-type="story">Send us a story.</button></p>') + '</div></section>' };
  };
  S.pages.story = function (ctx) {
    var s = A.state.stories.filter(function (x) { return x.id === ctx.id && x.status === 'published'; })[0];
    if (!s) return { title: 'Story not found', html: C.pageHead('That story is not published', 'It may still be a draft in the newsroom.') + '<section class="sec"><div class="wrap"><a class="btn btn-solid" href="' + S.href('news/') + '">All stories</a></div></section>' };
    var rel = C.stories({}).filter(function (x) { return x.id !== s.id && x.schools.some(function (k) { return s.schools.indexOf(k) >= 0; }); }).slice(0, 3);
    return { title: s.title, html: '<article class="art"><header class="art-h"><div class="wrap wrap-n"><p class="art-k"><a href="' + S.href('news/') + '">News</a><span>' + esc(s.cat) + '</span>' + (s.demo ? '<span class="tag tag-demo">Sample story</span>' : '') + '</p><h1>' + esc(s.title) + '</h1><p class="art-d">' + esc(s.dek) + '</p><p class="art-by">' + C.byline(s) + '<span class="art-sch">' + s.schools.map(function (k) { return '<a href="' + S.schoolHref(k) + '" style="' + V.theme(k) + '">' + V.logo(k) + esc(A.school(k).name) + '</a>'; }).join('') + '</span></p></div></header>' +
      '<figure class="art-fig wrap wrap-m"><img src="' + (s.photo || V.img(s.img)) + '" alt="">' + (s.photo ? '' : '<figcaption>' + C.credit(s.img) + '</figcaption>') + '</figure><div class="wrap wrap-n art-b">' + s.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + (s.src ? '<p class="src">Written for this preview from the results and honors published by ' + esc(s.src) + '.</p>' : '') +
      '<p class="art-share"><button class="btn btn-line-ink btn-sm" type="button" data-act="share" data-title="' + esc(s.title) + '">' + ic('share') + 'Share this story</button></p></div></article>' + (rel.length ? '<section class="sec sec-alt"><div class="wrap">' + C.head('More coverage') + '<div class="news-all news-3">' + rel.map(function (x) { return C.storyCard(x, 'mid'); }).join('') + '</div></div></section>' : '') };
  };

  S.pages.athletes = function () {
    var all = A.state.athletes.filter(function (a) { return a.status === 'published'; }), cur = all.filter(function (a) { return a.current; }), prev = all.filter(function (a) { return !a.current; });
    return { title: 'Athlete spotlights', html: C.pageHead('Athlete spotlights', 'Athlete of the Week, for a boy and a girl, across every sport. The cards here are samples so no real student is described before the staff approves it.', 'ph-dark') +
      '<section class="sec sec-dark sec-aotw sec-tight"><div class="court" aria-hidden="true"></div><div class="wrap">' + (cur.length ? '<div class="aotw-cards aotw-wide">' + cur.map(function (a) { return C.card(a, true); }).join('') + '</div>' : '<p class="empty empty-dark">This week’s winners have not been published yet.</p>') + '</div></section>' +
      '<section class="sec"><div class="wrap">' + C.head('Previous winners') + (prev.length ? '<div class="tc-grid">' + prev.map(function (a) { return C.card(a, false); }).join('') + '</div>' : '<p class="empty">No previous winners yet.</p>') + '</div></section>' +
      '<section class="sec sec-alt" id="nominate"><div class="wrap wrap-m">' + C.head('Nominate an athlete', 'Nominations go to the staff. Nothing appears on the site until it is reviewed, approved and published.') + S.forms.html('nominate', { noTitle: true }) + '</div></section>' };
  };
  S.pages.alumni = function () {
    var u = S.ui.alumni = S.ui.alumni || { school: '', year: '', sport: '' }, list = S.alumniList(u);
    return { title: 'Where are they now', html: C.pageHead('Where are they now?', 'Former Lawrence County athletes playing in college and beyond. Sample entries are shown until the staff adds the real ones.') + '<section class="sec sec-tight"><div class="wrap">' + S.alumniFilters(u) + '<p class="count" role="status">' + list.length + ' athlete' + (list.length === 1 ? '' : 's') + '</p>' + (list.length ? '<ul class="alums alums-3">' + list.map(S.alumniCard).join('') + '</ul>' : '<p class="empty">No one matches those filters yet.</p>') + '</div></section><section class="sec sec-alt"><div class="wrap wrap-m">' + C.head('Know someone we should follow?', 'Tell us who they are and where they are playing.') + S.forms.html('story', { noTitle: true, key: 'al' }) + '</div></section>' };
  };

  S.pages.glory = function () {
    var eps = A.state.episodes.filter(function (e) { return e.status === 'published'; });
    return { title: 'Glory Days', html: '<section class="sec sec-glory sec-glory-page"><div class="wrap"><div class="gl-mast"><p class="gl-rule"><span>Local Legends</span><span>Lawrence County, Alabama</span><span>Remembering the glory days</span></p><h1>Glory Days</h1><p class="gl-tag">The Stories That Built Lawrence County Sports</p></div>' +
      '<p class="gl-intro">Taking a stroll down memory lane as we talk with local legends about their glory days. Each episode below is an outline built on the published history of the three programs. Guests and recordings are added from the dashboard.</p>' +
      '<ul class="ep-cards">' + eps.map(function (e) { var s = A.school(e.school); return '<li><a href="' + S.href('glory-days/episode/?id=' + e.id) + '"><span class="ep-yr">' + esc(String(e.era).slice(0, 4)) + '</span><span class="ep-no">Episode ' + e.num + '</span><b>' + esc(e.title) + '</b><i>' + esc(s.name + ' ' + s.mascot) + '</i><span class="ep-go">Open the episode' + ic('right', 'ic ic-s') + '</span></a></li>'; }).join('') + '</ul>' +
      '<div class="gl-hist">' + D.ORDER.map(function (id) { var s = A.school(id); return '<div><h2>' + esc(s.name) + '</h2><ol class="tline tline-v">' + s.timeline.map(function (t) { return '<li><b>' + t[0] + '</b><span>' + esc(t[1]) + '</span></li>'; }).join('') + '</ol></div>'; }).join('') + '</div><p class="gl-src">Program history: AHSFHS.org.</p></div></section>' +
      '<section class="sec sec-alt"><div class="wrap wrap-m">' + C.head('Suggest a Glory Days guest', 'A coach, a player, a statistician, a bus driver. If they have a story, we want to hear it.') + S.forms.html('guest', { noTitle: true }) + '</div></section>' };
  };
  S.pages.episode = function (ctx) {
    var e = A.state.episodes.filter(function (x) { return x.id === ctx.id && x.status === 'published'; })[0];
    if (!e) return { title: 'Episode not found', html: C.pageHead('That episode is not published') + '<section class="sec"><div class="wrap"><a class="btn btn-solid" href="' + S.href('glory-days/') + '">All Glory Days episodes</a></div></section>' };
    var s = A.school(e.school), show = D.SHOWS.filter(function (x) { return x.id === e.show; })[0] || D.SHOWS[1], rel = A.state.episodes.filter(function (x) { return x.id !== e.id && x.status === 'published'; }).slice(0, 3), sp = A.sponsorsFor('glory')[0];
    return { title: e.title, html: '<section class="sec sec-glory sec-glory-page"><div class="wrap ep-page"><div class="ep-art"><img src="' + (e.art || V.asset('img/' + show.art)) + '" alt="' + esc(show.name) + ' show artwork" width="480" height="600"></div><div><p class="gl-k"><a href="' + S.href('glory-days/') + '">Glory Days</a>, Episode ' + e.num + ' <span class="tag tag-old">Episode outline</span></p><h1>' + esc(e.title) + '</h1><dl class="ep-facts"><div><dt>Guest</dt><dd>' + esc(e.guest) + '</dd></div><div><dt>School</dt><dd><a href="' + S.schoolHref(e.school) + '">' + esc(s.name + ' ' + s.mascot) + '</a></dd></div><div><dt>Years</dt><dd>' + esc(e.era) + '</dd></div><div><dt>Show</dt><dd>' + esc(show.name) + '</dd></div></dl><p class="ep-desc">' + esc(e.desc) + '</p>' + S.audioStub('Episode audio', e.len, e.audio) +
      '<ul class="gl-facts">' + e.facts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="gl-src">Program history: AHSFHS.org.' + (sp ? ' Glory Days is presented by ' + esc(sp.name) + ' (demo sponsor).' : '') + '</p><p><button class="btn btn-line-ink btn-sm" type="button" data-act="share" data-title="' + esc(e.title) + '">' + ic('share') + 'Share this episode</button></p></div></div>' +
      '<div class="wrap"><h2 class="gl-h2">Related episodes</h2><ol class="gl-rel">' + rel.map(S.episodeRow).join('') + '</ol></div></section>' };
  };
  S.pages.podcasts = function () {
    var eps = A.state.episodes.filter(function (e) { return e.status === 'published'; });
    return { title: 'Podcasts', html: C.pageHead('Podcasts', 'Three shows from ALL Sports Media. The artwork is theirs; episodes are linked from the dashboard as they are recorded.', 'ph-dark') + '<section class="sec sec-dark sec-tight"><div class="wrap shows">' + D.SHOWS.map(function (sh) { var n = eps.filter(function (e) { return e.show === sh.id; }).length; return '<article class="show"><img src="' + V.asset('img/' + sh.art) + '" alt="' + esc(sh.name) + ' artwork" width="480" height="600" loading="lazy"><div><h2>' + esc(sh.name) + '</h2><p class="show-l">' + esc(sh.line) + '</p><p>' + esc(sh.about) + '</p>' + (sh.id === 'legends' ? '<a class="btn btn-pri btn-sm" href="' + S.href('glory-days/') + '">Glory Days, ' + n + ' episodes planned</a>' : '<p class="show-n">Episodes appear here once they are linked.</p>') + '</div></article>'; }).join('') + '</div></section>' +
      '<section class="sec"><div class="wrap">' + C.head('Latest episodes', 'Outlines for now. Audio is attached from the dashboard.') + '<ol class="gl-rel gl-rel-light">' + eps.map(S.episodeRow).join('') + '</ol></div></section>' };
  };

  S.pages.replays = function (ctx) {
    var u = S.ui.repf = S.ui.repf || { school: ctx.q.get('school') || '', sport: '', season: '', opp: '', date: '', crew: '' };
    var list = A.games({ school: u.school, sport: u.sport, season: u.season, state: 'final', desc: true }).filter(function (g) {
      if (u.date && A.day(g.at) !== u.date) return false; if (u.crew && (g.crew || []).indexOf(u.crew) < 0) return false;
      if (u.opp) { var o = u.opp.toLowerCase(); if ((A.team(g.home).name + ' ' + A.team(g.away).name).toLowerCase().indexOf(o) < 0) return false; } return true;
    });
    return { title: 'Broadcast replays', html: C.pageHead('Broadcast replay library', 'Every final, searchable. No recordings are attached in this preview, so each entry shows the player with its audio marked unavailable.') + '<section class="sec sec-tight"><div class="wrap"><div class="filters filters-wide">' + C.chips('repf.school', u.school, [['', 'All schools']].concat(D.ORDER.map(function (id) { return [id, D.SCHOOLS[id].name]; })), 'School') + C.select('repf.sport', u.sport, C.sportOpts('All sports'), 'Sport', 'rp-sport') + C.select('repf.season', u.season, [['', 'All seasons']].concat(A.seasons().map(function (x) { return [x, x]; })), 'Season', 'rp-season') + C.select('repf.crew', u.crew, [['', 'Any announcer']].concat(A.state.staff.map(function (p) { return [p.id, p.name]; })), 'Announcer', 'rp-crew') + '<label class="sel"><span>Date</span><input type="date" id="rp-date" data-bind="repf.date" value="' + esc(u.date) + '"></label><label class="sel sel-grow"><span>Opponent</span><input type="search" id="rp-opp" data-input="repf.opp" value="' + esc(u.opp) + '" placeholder="Search by team"></label></div>' +
      '<p class="count" role="status">' + list.length + ' broadcast' + (list.length === 1 ? '' : 's') + '</p>' + (list.length ? '<ul class="reps reps-full">' + list.map(S.replayRow).join('') + '</ul>' : '<p class="empty">No broadcasts match. Try clearing a filter.</p>') + '</div></section>' };
  };

  /* ---------- advertise ---------- */
  function adPreview(slot, sp) {
    var pl = ART.placard(sp, 'plc-hot'), g = A.game(A.state.settings.gotw) || A.state.games[0], nm = '<b class="ad-nm">' + esc(sp.name) + '</b>';
    var mock = {
      network: '<div class="mk mk-hdr"><span class="mk-brand"><img src="' + V.asset('img/asm-badge-96.png') + '" alt="">ALL Sports Media</span><span class="mk-pres">Presented by ' + pl + '</span></div><div class="mk-body"><i></i><i></i><i></i></div>',
      school: '<div class="mk mk-school" style="' + V.theme('hat') + '"><span class="mk-sch">' + V.logo('hat') + 'Hatton Hornets</span><span class="mk-pres">Hornets sponsor ' + pl + '</span></div><div class="mk-body"><i></i><i></i></div>',
      gotw: '<div class="mk mk-slate"><span class="mk-k">Game of the Week</span><span class="mk-vs">' + V.logo(g.away) + '<em>VS</em>' + V.logo(g.home) + '</span><span class="mk-pres">Presented by ' + pl + '</span></div>',
      pregame: '<div class="mk mk-lower"><span class="mk-k">Pregame show</span><b>Coming up at 6:30 on the Hornets Nest</b><span class="mk-pres">Brought to you by ' + pl + '</span></div>',
      halftime: '<div class="mk mk-lower"><span class="mk-k">Halftime report</span><b>Eagles 14, Hornets 13</b><span class="mk-pres">Brought to you by ' + pl + '</span></div>',
      postgame: '<div class="mk mk-lower"><span class="mk-k">Postgame show</span><b>Final score and the coach’s interview</b><span class="mk-pres">Brought to you by ' + pl + '</span></div>',
      potg: '<div class="mk mk-potg"><span class="mk-k">Player of the Game</span><b>Sample Athlete</b><span class="mk-pres">Presented by ' + pl + '</span></div>',
      aotw: '<div class="mk mk-card"><span class="mk-k">Athlete of the Week</span>' + ART.jersey(22, '#0057A8', '#04142B', '#fff') + '<span class="mk-pres">Presented by ' + pl + '</span></div>',
      glory: '<div class="mk mk-glory"><span class="mk-gd">Glory Days</span><b>The perfect fall of 1947</b><span class="mk-pres">Presented by ' + pl + '</span></div>',
      scoreboard: '<div class="mk mk-strip"><span class="mk-sc"><b>Scores</b>Presented by ' + nm + '</span><span class="mk-chip">HAT 21<br>EL 14</span><span class="mk-chip">LC 49<br>HAT 54</span>' + pl + '</div><div class="mk-body"><i></i><i></i></div>',
      banner: '<div class="mk-body"><i></i></div><div class="mk mk-banner">' + pl + '<span>' + nm + '<em>' + esc(sp.tagline || 'Proud supporter of Lawrence County athletes') + '</em></span></div><div class="mk-body"><i></i></div>',
      community: '<div class="mk mk-fence"><span class="mk-k">Community partners</span><span class="mk-boards"><i></i>' + pl + '<i></i></span></div>'
    };
    return '<div class="ad-screen" aria-label="Preview of the ' + esc((D.SPONSOR_SLOTS.filter(function (x) { return x[0] === slot; })[0] || [])[1] || '') + ' placement">' + (mock[slot] || mock.network) + '</div>';
  }
  S.pages.advertise = function () {
    var u = S.ui.ad = S.ui.ad || { slot: 'gotw', name: '', logo: '' }, slot = D.SPONSOR_SLOTS.filter(function (x) { return x[0] === u.slot; })[0] || D.SPONSOR_SLOTS[0];
    var sp = { name: (u.name || '').trim() || 'Your Business', tagline: 'Proud supporter of Lawrence County athletes', mark: ((u.name || '').trim() || 'Your Business').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 3).toUpperCase(), color: '#164A91', logo: u.logo };
    return { title: 'Advertise', html: '<header class="ph ph-dark ph-ad"><div class="ph-img"><img src="' + V.img('st-night') + '" alt=""></div><div class="wrap"><h1>Put Your Business in the Middle of the Action.</h1><p>Lawrence County listens to its teams. A sponsorship puts your name in front of the parents, grandparents, alumni and neighbors who never miss a game.</p><p class="ph-cta"><a class="btn btn-pri btn-lg" href="#inquire">Request pricing</a><a class="btn btn-ghost btn-lg" href="#preview">See your name on the site</a></p></div><div class="ph-stripe" aria-hidden="true"></div></header>' +
      '<section class="sec" id="preview"><div class="wrap">' + C.head('See it before you buy it', 'Choose a placement, type your business name and add your logo. The logo stays on your device. Nothing is uploaded.') + '<div class="ad-grid"><div class="ad-opts" role="group" aria-label="Sponsorship placements">' + D.SPONSOR_SLOTS.map(function (x) { return '<button type="button" class="ad-opt" data-act="set" data-k="ad.slot" data-v="' + x[0] + '" aria-pressed="' + (u.slot === x[0]) + '"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></button>'; }).join('') + '</div>' +
      '<div class="ad-stage"><div class="ad-ctl"><label class="sel sel-grow"><span>Business name</span><input type="text" id="ad-name" data-input="ad.name" value="' + esc(u.name) + '" placeholder="Your Business" maxlength="40" autocomplete="organization"></label><label class="sel"><span>Logo, optional</span><input type="file" id="ad-logo" accept="image/*" data-adlogo></label>' + (u.logo ? '<button type="button" class="mini" data-act="adClear">Remove logo</button>' : '') + '</div>' + adPreview(u.slot, sp) + '<p class="ad-cap"><b>' + esc(slot[1]) + '.</b> ' + esc(slot[2]) + '. <button type="button" class="linkish" data-act="adAsk">Request pricing for this placement</button></p></div></div></div></section>' +
      '<section class="sec sec-alt"><div class="wrap">' + C.head('Why local businesses sponsor local sports') + '<ul class="why"><li><b>Three schools</b><span>East Lawrence, Hatton and Lawrence County, each with its own station and school page.</span></li><li><b>Every season</b><span>Football, basketball, baseball, softball, volleyball and more, from August to May.</span></li><li><b>Positive only</b><span>ALL Sports Media promotes local athletes in a positive manner only. Your name sits next to good news.</span></li><li><b>Year-round shows</b><span>Daily Grind, Local Legends and Todays Stars keep the conversation going between games.</span></li></ul><p class="src">Audience numbers are not shown here because none have been measured yet. The dashboard includes a place for them once the site is live.</p></div></section>' +
      '<section class="sec" id="inquire"><div class="wrap wrap-m">' + C.head('Become a partner', 'Tell us about your business. Wesley or Willie will call you with pricing.') + S.forms.html('sponsor', { noTitle: true, preset: { interest: u.slot } }) + '<p class="ad-direct">Prefer to talk? Call <a href="' + D.network.phoneHref + '">' + D.network.phone + '</a> or email <a href="mailto:' + D.network.email + '">' + D.network.email + '</a>.</p></div></section>' };
  };
  S.act.adClear = function () { S.ui.ad.logo = ''; S.rerender(); };
  S.act.adAsk = function () { var f = document.querySelector('form[data-form="sponsor"] [name="interest"]'); if (f) { f.value = S.ui.ad.slot; } var t = document.getElementById('inquire'); if (t) t.scrollIntoView({ behavior: 'smooth' }); };
  document.addEventListener('change', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-adlogo') && e.target.files && e.target.files[0]) { S.shrink(e.target.files[0], 480, function (u) { if (u) { S.ui.ad.logo = u; S.rerender(); S.toast('Logo added to the preview. It stays on this device.'); } else S.toast('That file could not be read as an image.'); }); } });

  /* ---------- community ---------- */
  var CM = [['score', 'Submit a score', 'Send a final from any game, any sport.', 'flag'], ['nominate', 'Nominate an athlete', 'For Athlete of the Week.', 'trophy'], ['story', 'Submit a story', 'A tip, a milestone, a thank-you.', 'news'], ['photo', 'Submit a photo', 'Game shots, team photos, signings.', 'image'], ['guest', 'Suggest a Glory Days guest', 'Who should we sit down with?', 'mic'], ['coverage', 'Request broadcast coverage', 'Ask us to carry a game.', 'radio'], ['sponsor', 'Become a sponsor', 'Request pricing.', 'tag'], ['newsletter', 'Join the newsletter', 'The weekly rundown by email.', 'mail'], ['team', 'Join the broadcast team', 'Announcers, writers, photographers.', 'users']];
  S.pages.community = function () {
    var u = S.ui.cm = S.ui.cm || { open: 'score' };
    return { title: 'Community', html: C.pageHead('Community', 'This network runs on the people in the stands. Everything sent here goes to the staff first. Nothing is published until it is approved.') + '<section class="sec sec-tight"><div class="wrap cm-grid"><div class="cm-list" role="group" aria-label="What would you like to send?">' + CM.map(function (c) { return '<button type="button" class="cm-b" data-act="set" data-k="cm.open" data-v="' + c[0] + '" aria-pressed="' + (u.open === c[0]) + '">' + ic(c[3]) + '<span><b>' + c[1] + '</b><i>' + c[2] + '</i></span></button>'; }).join('') + '</div><div class="cm-form" id="cm-form">' + S.forms.html(u.open, { key: 'cm' }) + '</div></div></section>' };
  };

  S.pages.about = function () {
    return { title: 'About', html: C.pageHead('About ALL Sports Media', 'Positively promoting local athletes.') + '<section class="sec sec-tight"><div class="wrap two"><div><h2 class="h-sm">Our mission</h2><p class="lede">' + esc(D.network.mission) + '</p><p>' + esc(D.network.welcome) + '</p><h2 class="h-sm">Our team</h2><ul class="crew crew-lg">' + A.state.staff.filter(function (p) { return p.real; }).map(function (p) { return '<li><span class="mono">' + esc(p.name.split(' ').map(function (w) { return w[0]; }).join('')) + '</span><b>' + esc(p.name) + '</b><i>' + esc(p.role) + '</i></li>'; }).join('') + '</ul><p class="src">Staff photos are left out of the preview. The photos on the current site are stock images.</p></div>' +
      '<div><h2 class="h-sm">Contact</h2><ul class="contact"><li>' + ic('phone') + '<a href="' + D.network.phoneHref + '">' + D.network.phone + '</a></li><li>' + ic('mail') + '<a href="mailto:' + D.network.email + '">' + D.network.email + '</a></li><li>' + ic('pin') + 'Lawrence County, Alabama</li></ul><div class="watn-map watn-map-s">' + ART.countyMap({ active: S.fav() }) + '</div></div></div></section>' +
      '<section class="sec sec-alt" id="join"><div class="wrap wrap-m">' + C.head('Join the broadcast team', 'Announcers, storytellers, statisticians and photographers. If you love local sports, there is a seat for you.') + S.forms.html('team', { noTitle: true }) + '</div></section>' };
  };
  S.pages.privacy = function () {
    return { title: 'Privacy policy', html: C.pageHead('Privacy policy', 'A plain-language draft for ALL Sports Media to review before launch.') + '<section class="sec sec-tight"><div class="wrap wrap-n prose"><h2>What this preview stores</h2><p>This concept does not send anything you type to a server. Forms, favorite school, reminders and player settings are saved only in your own browser, and the Reset demo button clears the demonstration data.</p><h2>What the live site would collect</h2><p>Only what you choose to send: a score, a nomination, a story, a photo, a sponsorship inquiry or a newsletter sign-up, along with the name and contact details you enter with it.</p><h2>Students</h2><p>Athlete spotlights, photos and nominations about students are reviewed by the staff before anything is published. A parent, athlete or school can ask for something to be removed at any time by calling ' + D.network.phone + ' or emailing ' + D.network.email + '.</p><h2>Advertising</h2><p>Sponsors are local businesses shown as a name and a logo. The site does not sell visitor data or run third-party ad tracking.</p><h2>Radio streams</h2><p>The three stations are served by the network’s streaming provider. Connecting to a stream shares your device’s network address with that provider, as with any internet radio station.</p></div></section>' };
  };
  S.pages.accessibility = function () {
    return { title: 'Accessibility', html: C.pageHead('Accessibility', 'Everyone in the county should be able to follow their team.') + '<section class="sec sec-tight"><div class="wrap wrap-n prose"><h2>How this site is built</h2><ul><li>Every page works with a keyboard: menus, filters, the radio player and the forms.</li><li>Scores and standings are real tables with headings, so screen readers can read them by row and column.</li><li>Text and buttons keep strong contrast against their backgrounds, including on school-colored pages.</li><li>Motion is small, and it is switched off for visitors who ask their device to reduce motion.</li><li>Audio never starts by itself.</li></ul><h2>Tell us what is not working</h2><p>Call ' + D.network.phone + ' or email ' + D.network.email + ' and describe the page and the problem. We will fix it.</p></div></section>' };
  };
  S.pages.search = function () {
    var u = S.ui.search = S.ui.search || { q: '' }, q = (u.q || '').toLowerCase().trim(), res = [];
    if (q.length > 1) {
      D.ORDER.forEach(function (id) { var s = A.school(id); if ((s.name + ' ' + s.mascot + ' ' + s.town + ' ' + s.station + ' ' + s.full).toLowerCase().indexOf(q) >= 0) res.push(['School', s.name + ' ' + s.mascot, s.town + ', ' + s.station, S.schoolHref(id)]); });
      A.state.stories.forEach(function (s) { if (s.status === 'published' && (s.title + ' ' + s.dek + ' ' + s.body.join(' ')).toLowerCase().indexOf(q) >= 0) res.push(['Story', s.title, s.dek, S.href('news/story/?id=' + s.id)]); });
      A.state.games.forEach(function (g) { var h = A.team(g.home), a = A.team(g.away); if ((h.name + ' ' + a.name + ' ' + V.sportName(g)).toLowerCase().indexOf(q) >= 0) res.push(['Game', a.name + ' at ' + h.name, V.sportName(g) + ', ' + T.mdy(g.at) + ', ' + A.statusLabel(g) + (g.demo ? ' (demo)' : ''), S.gameHref(g)]); });
      A.state.episodes.forEach(function (e) { if (e.status === 'published' && (e.title + ' ' + e.desc).toLowerCase().indexOf(q) >= 0) res.push(['Podcast', e.title, 'Glory Days, episode ' + e.num, S.href('glory-days/episode/?id=' + e.id)]); });
      A.state.athletes.forEach(function (a) { if (a.status === 'published' && (a.first + ' ' + a.last + ' ' + a.headline + ' ' + a.pos).toLowerCase().indexOf(q) >= 0) res.push(['Athlete', a.first + ' ' + a.last, a.headline, S.href('athletes/')]); });
      [['Listen live', 'The three stations', 'listen/'], ['Advertise', 'Sponsorships and pricing requests', 'advertise/'], ['Broadcast schedule', 'What is on the air', 'schedule/'], ['Broadcast replays', 'The archive', 'replays/'], ['Community', 'Send a score, story or photo', 'community/']].forEach(function (p) { if ((p[0] + ' ' + p[1]).toLowerCase().indexOf(q) >= 0) res.push(['Page', p[0], p[1], S.href(p[2])]); });
    }
    return { title: 'Search', html: C.pageHead('Search', 'Schools, stories, games, athletes and podcasts.') + '<section class="sec sec-tight"><div class="wrap wrap-m"><label class="search-big"><span class="sr">Search ALL Sports Media</span>' + ic('search') + '<input type="search" id="q" data-input="search.q" value="' + esc(u.q) + '" placeholder="Try Hatton, overtime or volleyball" autocomplete="off"></label><p class="count" role="status">' + (q.length > 1 ? res.length + ' result' + (res.length === 1 ? '' : 's') + ' for “' + esc(u.q.trim()) + '”' : 'Type at least two letters.') + '</p>' + (res.length ? '<ul class="results">' + res.slice(0, 60).map(function (r) { return '<li><a href="' + r[3] + '"><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b><i>' + esc(r[2]) + '</i></a></li>'; }).join('') + '</ul>' : (q.length > 1 ? '<p class="empty">Nothing matched. Try a school name, a sport or an opponent.</p>' : '')) + '</div></section>',
      after: function (el, c) { if (c.fresh) { var i = document.getElementById('q'); if (i && window.matchMedia('(pointer:fine)').matches) i.focus(); } } };
  };
  S.pages.credits = function () {
    return { title: 'Photo credits', html: C.pageHead('Photo credits', 'ALL Sports Media has not supplied game photos yet, so this preview uses freely licensed photos from Wikimedia Commons. Photos of Moulton, Town Creek and Mount Hope are the real places. The game photos are stand-ins from other schools.') + '<section class="sec sec-tight"><div class="wrap"><ul class="credits">' + Object.keys(META).map(function (k) { var m = META[k]; return '<li><img src="' + V.img(k) + '" alt="" loading="lazy"><span><b>' + esc(m.local || m.title.replace(/\.(jpe?g|JPG)$/, '')) + '</b><i>' + esc(m.by) + ', ' + esc(m.lic) + '</i><a href="' + esc(m.page) + '" target="_blank" rel="noopener">Source on Wikimedia Commons' + ic('ext', 'ic ic-s') + '</a></span></li>'; }).join('') + '</ul><p class="src">School marks and the ALL Sports Media badge and show artwork are taken from the current ALL Sports Media site. County and state outlines: US Census Bureau. Football records and history: AHSFHS.org.</p></div></section>' };
  };
  S.pages.missing = function () { return { title: 'Page not found', html: C.pageHead('That page is out of bounds', 'The link may be old. Try one of these.') + '<section class="sec"><div class="wrap"><p class="cta-row"><a class="btn btn-solid" href="' + S.href('') + '">Home</a><a class="btn btn-line-ink" href="' + S.href('scores/') + '">Scores</a><a class="btn btn-line-ink" href="' + S.href('listen/') + '">Listen live</a></p></div></section>' }; };

  S.boot();
})();
