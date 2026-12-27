/* ALL Sports Media concept: browser-source broadcast graphics, 1920 x 1080, transparent background.
   They read the shared demonstration store. Tabs and windows of the same browser stay in step.
   OBS, vMix and other computers keep their own storage, so production needs a shared real-time service. */
(function () {
  'use strict';
  var A = window.ASM, D = A.D, T = A.T, V = window.ASMV, ART = window.ASMART, esc = V.esc;
  var kind = document.body.getAttribute('data-overlay'), q = new URLSearchParams(location.search), stage = document.getElementById('stage');
  var preview = q.get('preview') === '1', clean = q.get('clean') === '1', force = q.get('show') === '1', lastFlash = 0, rot = 0, flashT = 0;
  function game() { return A.game(q.get('game') || A.state.overlay.gameId) || A.game(A.state.settings.gotw) || A.state.games[0]; }
  function fit() { var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080); stage.style.transform = 'scale(' + s + ')'; stage.style.left = Math.max(0, (window.innerWidth - 1920 * s) / 2) + 'px'; stage.style.top = Math.max(0, (window.innerHeight - 1080 * s) / 2) + 'px'; }
  function tcol(t) { return '--tc:' + t.c1 + ';--tc2:' + t.c2; }
  function logo(id) { var t = A.team(id); return t.isSchool ? '<span class="o-lg">' + V.logo(id) + '</span>' : '<span class="o-lg o-lg-t">' + esc(t.abbr) + '</span>'; }
  function demo(g) { return g.demo && !clean ? '<span class="o-demo">Demo data</span>' : ''; }
  function rec(id, g) { var t = A.team(id); if (!t.isSchool) return ''; var r = A.record(id, g.sport, g.sport === 'football' ? '2026' : g.season); return r.any ? r.text : ''; }

  function scoreboard(g) {
    var h = A.team(g.home), a = A.team(g.away), k = A.kindOf(g.sport), s = g.s, mid;
    if (k === 'diamond') mid = '<b>' + esc(A.isOver(g) ? 'Final' : g.status === 'live' ? (s.half === 'top' ? 'Top ' : 'Bot ') + A.ordinal(s.inning) : A.statusLabel(g)) + '</b>' + (g.status === 'live' ? '<i>' + s.balls + '-' + s.strikes + ', ' + s.outs + ' out</i>' : '');
    else if (k === 'volleyball') { var st = s.sets[s.set - 1]; mid = '<b>' + esc(A.isOver(g) ? 'Final' : g.status === 'live' ? 'Set ' + s.set : A.statusLabel(g)) + '</b>' + (g.status === 'live' ? '<i>' + st.a + '-' + st.h + '</i>' : ''); }
    else mid = '<b>' + esc(g.status === 'scheduled' ? T.time(g.at) : A.periodLabel(g)) + '</b>' + (g.status === 'live' ? '<i class="o-clock" data-clock="' + g.id + '">' + A.clockText(g) + '</i>' : '');
    function side(t, id, sd) { return '<div class="o-t" style="' + tcol(t) + '" data-side="' + sd + '">' + logo(id) + '<span class="o-n">' + esc(t.abbr) + '</span><span class="o-s" data-score="' + sd + '">' + A.pts(g, sd) + '</span></div>'; }
    return '<div class="o-bug"><div class="o-brand"><img src="' + V.asset('img/asm-badge-192.png') + '" alt=""></div>' + side(a, g.away, 'a') + side(h, g.home, 'h') + '<div class="o-mid">' + mid + '</div>' + demo(g) + '</div><div class="o-flash" id="o-flash"></div>';
  }
  function lower() {
    var o = A.state.overlay, label = { announcer: 'On the call', athlete: 'Athlete spotlight', potg: 'Player of the Game' }[o.lowerKind] || 'On the call', sp = o.lowerKind === 'potg' ? A.sponsorsFor('potg')[0] : null;
    return '<div class="o-l3 o-l3-' + esc(o.lowerKind) + '"><span class="o-l3-k">' + label + '</span><b>' + esc(o.lowerName || '') + '</b><i>' + esc(o.lowerTitle || '') + '</i>' + (sp ? '<em>Presented by ' + esc(sp.name) + '</em>' : '') + '<img class="o-l3-b" src="' + V.asset('img/asm-badge-192.png') + '" alt=""></div>';
  }
  function sponsor() {
    var o = A.state.overlay, list = A.state.sponsors.filter(function (s) { return s.active; }), sp = o.rotate && list.length ? list[rot % list.length] : (A.sponsor(o.sponsorId) || list[0]);
    if (!sp) return '';
    return '<div class="o-sp"><span>Presented by</span>' + (sp.logo ? '<img src="' + sp.logo + '" alt="">' : '<b style="--pc:' + esc(sp.color || '#164A91') + '"><i>' + esc(sp.mark || '') + '</i>' + esc(sp.name) + '</b>') + '</div>';
  }
  function full(g, type) {
    var h = A.team(g.home), a = A.team(g.away), sp = A.sponsor(g.sponsor), pre = type === 'pregame', title = pre ? (g.note || D.SPORTS[g.sport].name) : type === 'halftime' ? 'Halftime' : A.periodLabel(g), w = A.winner(g);
    function side(t, id, sd) { return '<div class="o-ft o-ft-' + sd + (type === 'final' && w && w !== sd ? ' lost' : '') + '" style="' + tcol(t) + '">' + logo(id) + '<b>' + esc(t.name) + '</b><i>' + esc(t.mascot || '') + (rec(id, g) ? ' · ' + rec(id, g) : '') + '</i>' + (pre ? '' : '<strong>' + A.pts(g, sd) + '</strong>') + '</div>'; }
    return '<div class="o-full o-full-' + type + '"><div class="o-full-top"><img src="' + V.asset('img/asm-badge-192.png') + '" alt=""><span>ALL Sports Media</span><b>' + esc(title) + '</b></div><div class="o-full-teams">' + side(a, g.away, 'a') + '<span class="o-vs">' + (pre ? 'VS' : '') + '</span>' + side(h, g.home, 'h') + '</div>' +
      (type === 'final' ? '<div class="o-full-ls">' + V.lineScore(g) + '</div>' : '') + '<div class="o-full-bot"><span>' + esc(pre ? T.day(g.at) + ', ' + T.time(g.at) + ' CT' : D.SPORTS[g.sport].name) + '</span><span>' + esc(g.venue || '') + '</span>' + (sp ? '<span>Presented by ' + esc(sp.name) + '</span>' : '') + (type === 'final' && g.potg ? '<span>Player of the Game: ' + esc(g.potg) + '</span>' : '') + '</div>' + demo(g) + '</div>';
  }
  function board(g) {
    var h = A.team(g.home), a = A.team(g.away), st = g.station ? A.school(g.station) : null;
    function side(t, id, sd) { return '<div class="b-t" style="' + tcol(t) + '">' + logo(id) + '<b>' + esc(t.name) + '</b><strong>' + (V.showScore(g) ? A.pts(g, sd) : '-') + '</strong></div>'; }
    return '<div class="b-wrap"><header><img src="' + V.asset('img/asm-badge-192.png') + '" alt=""><span>ALL Sports Media scoreboard</span>' + (st ? '<em>' + esc(st.station) + '</em>' : '') + (g.demo ? '<i>Demonstration game</i>' : '') + '</header><div class="b-main">' + side(a, g.away, 'a') + '<div class="b-mid"><span class="b-st' + (A.isLive(g) ? ' live' : '') + '">' + esc(A.statusLabel(g)) + '</span><span class="b-p">' + esc(g.status === 'scheduled' ? T.rel(g.at) + ' ' + T.time(g.at) : A.periodLabel(g)) + '</span>' + (A.hasClock(g) && g.status === 'live' ? '<span class="b-c" data-clock="' + g.id + '">' + A.clockText(g) + '</span>' : '') + '</div>' + side(h, g.home, 'h') + '</div><div class="b-ls">' + (V.showScore(g) ? V.lineScore(g) : '') + '</div><footer>' + esc(D.SPORTS[g.sport].name) + ' · ' + esc(g.venue || '') + ' · ' + T.day(g.at) + '</footer></div>';
  }
  function indexPage() {
    var list = [['scoreboard/', 'Scoreboard'], ['lower-third/', 'Lower third'], ['sponsor/', 'Sponsor'], ['pregame/', 'Pregame matchup'], ['halftime/', 'Halftime'], ['final/', 'Final score'], ['all/', 'Everything in one source']];
    return '<div class="o-index"><img src="' + V.asset('img/asm-badge-192.png') + '" alt=""><h1>Broadcast graphics</h1><p>Browser sources for OBS or vMix, 1920 by 1080, transparent. Switch them from the Broadcast Graphics page of the dashboard.</p><ul>' + list.map(function (l) { return '<li><a href="./' + l[0] + '?preview=1">' + l[1] + '</a></li>'; }).join('') + '</ul><p><a href="../admin.html#graphics">Open the graphics controls</a></p></div>';
  }

  var layers = {};
  function layer(name, on, html) {
    var el = layers[name];
    if (!el) { el = layers[name] = document.createElement('div'); el.className = 'o-layer o-layer-' + name; stage.appendChild(el); }
    if (on) { if (el.getAttribute('data-html') !== html) { el.innerHTML = html; el.setAttribute('data-html', html); } requestAnimationFrame(function () { el.classList.add('on'); }); }
    else el.classList.remove('on');
  }
  function render() {
    var o = A.state.overlay, g = game();
    if (kind === 'index') { document.body.classList.add('ov-solid'); stage.innerHTML = indexPage(); return; }
    if (!g) return;
    if (kind === 'board') { stage.innerHTML = board(g); document.title = A.team(g.away).abbr + ' ' + A.pts(g, 'a') + ', ' + A.team(g.home).abbr + ' ' + A.pts(g, 'h') + ' | Scoreboard'; return; }
    var all = kind === 'all', fullOn = o.pregame || o.halftime || o.final;
    if (all || kind === 'scoreboard') layer('scoreboard', (force || o.scoreboard) && !(all && fullOn), scoreboard(g));
    if (all || kind === 'lower') layer('lower', (force || o.lower) && !(all && fullOn), lower());
    if (all || kind === 'sponsor') layer('sponsor', (force || o.sponsor) && !(all && fullOn), sponsor());
    if (all || kind === 'pregame') layer('pregame', force || o.pregame, full(g, 'pregame'));
    if (all || kind === 'halftime') layer('halftime', force || o.halftime, full(g, 'halftime'));
    if (all || kind === 'final') layer('final', force || o.final, full(g, 'final'));
    var f = o.flash;
    if (f && f.id !== lastFlash && f.gameId === g.id && (all || kind === 'scoreboard')) {
      var first = lastFlash === 0; lastFlash = f.id;
      if (!first || Date.now() - f.id < 4000) { var fl = document.getElementById('o-flash'), t = A.team(f.side === 'h' ? g.home : g.away); if (fl) { fl.setAttribute('style', tcol(t)); fl.innerHTML = '<b>' + esc(f.text) + '</b><span>' + esc(f.team) + '</span>'; fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); var sc = stage.querySelector('[data-score="' + f.side + '"]'); if (sc) { sc.classList.remove('hit'); void sc.offsetWidth; sc.classList.add('hit'); } clearTimeout(flashT); flashT = setTimeout(function () { fl.classList.remove('on'); }, 4200); } }
    } else if (f && lastFlash === 0) lastFlash = f.id; else if (!f && lastFlash === 0) lastFlash = -1;
  }
  function tick() { document.querySelectorAll('[data-clock]').forEach(function (n) { var g = A.game(n.getAttribute('data-clock')); if (g) n.textContent = A.clockText(g); }); }

  if (kind === 'board' || kind === 'index') { document.body.classList.add('ov-solid'); stage.classList.add('fluid'); }
  else { if (preview) document.body.classList.add('ov-preview'); fit(); window.addEventListener('resize', fit); }
  render(); A.subscribe(render);
  setInterval(tick, 250);
  setInterval(function () { rot++; if (A.state.overlay.rotate && (kind === 'all' || kind === 'sponsor')) render(); }, 8000);
  /* a second safety net for browsers that drop storage events in background tabs */
  setInterval(function () { try { var raw = JSON.parse(localStorage.getItem(A.KEY) || 'null'); if (raw && raw.savedAt !== A.state.savedAt) { A.load(); render(); } } catch (e) {} }, 1500);
})();
