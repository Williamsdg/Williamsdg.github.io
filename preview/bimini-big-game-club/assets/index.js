/* Homepage */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, T = window.BGT, e = BG.esc, $ = U.$, $$ = U.$$;
  var car;
  function ticket() {
    var c = BG.content(), now = BG.now(), rec = BG.featureOn(c, now.key), f = rec.f, v = c.venues[f.venue] || c.venues.seafood, el = $('[data-hero-ticket]'); if (!el) return;
    el.innerHTML = '<span class="ht-stub"><i>' + ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][now.dow] + '</i><b>' + now.d + '</b></span>' +
      '<span class="ht-main"><span class="caps">Tonight at Big Game</span><strong>' + e(f.name) + '</strong><span class="ht-time">' + e(BG.timeLabel(f)) + '</span><span class="status">' + U.statusHTML(v.id) + '</span></span>' + A.icon('chev');
  }
  function menuIndex() {
    var c = BG.content(), ol = $('[data-menu-index]'); if (!ol) return;
    ol.innerHTML = c.menus.filter(function (m) { return m.group !== 'Seasonal' || !m.season || m.season >= BG.now().key; }).map(function (m) {
      var n = m.sections.reduce(function (a, s) { return a + s.items.length; }, 0), v = c.venues[m.venue];
      return '<li><a href="menus.html?m=' + m.id + '"><span class="ix-n">' + e(m.name) + '</span><span class="ix-dots" aria-hidden="true"></span><span class="ix-c">' + n + (n === 1 ? ' item' : ' items') + '</span><small>' + e(v ? v.short : '') + (m.hours ? ' · ' + e(m.hours) : '') + '</small></a></li>';
    }).join('');
    var pc = $('[data-picks-count]'), k = BG.guest().picks.length; if (pc) pc.textContent = k ? 'My Dockside Picks (' + k + ')' : 'My Dockside Picks';
  }
  function calendar() {
    var c = BG.content(), now = BG.now(), el = $('[data-events]'), sec = $('#calendar'); if (!el) return;
    var evs = (c.events || []).filter(function (x) { return x.status === 'live' && (x.end || x.date) >= now.key; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    el.innerHTML = evs.map(function (x) { var p = BG.parseKey(x.date); return '<li><span class="ce-d"><i>' + e(BG.fmtDate(x.date, 'md').split(' ')[0]) + '</i><b>' + p.d + (x.end ? '–' + BG.parseKey(x.end).d : '') + '</b><em>' + p.y + '</em></span><span class="ce-t"><span class="caps">' + e(D.eventTypes[x.type] || 'Event') + '</span><strong>' + e(x.title) + '</strong><span>' + e([x.time, x.where].filter(Boolean).join(' · ')) + '</span>' + (x.note ? '<small>' + e(x.note) + '</small>' : '') + '</span></li>'; }).join('');
    $('[data-recurring]').innerHTML = D.recurring.map(function (r) { return '<li><b>' + e(D.days[r.dow]) + 's</b><span>' + e(r.title) + ', ' + e(r.time.toLowerCase()) + ' · ' + e(r.where) + (r.note ? ' (' + e(r.note.toLowerCase()) + ')' : '') + '</span></li>'; }).join('');
    sec.hidden = false;
  }
  function weekendDates() { var w = BG.weekend(); var a = $('[data-wk-fri]'), b = $('[data-wk-sat]'); if (a) a.textContent = BG.fmtDate(w.fri); if (b) b.textContent = BG.fmtDate(w.sat); }
  window.BGPAGE = {
    init: function () {
      car = T.mount($('[data-rail]'), $('[data-stage]'));
      var p = $('[data-prev]'), n = $('[data-next]'); if (p) p.addEventListener('click', function () { car.prev(); }); if (n) n.addEventListener('click', function () { car.next(); });
      if ((U.qs.get('night') || U.qs.get('day')) && !window.location.hash && !U.qs.get('at') && !U.framed) setTimeout(function () { var t = $('#tonight'); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 70); }, 60);
    },
    render: function (why) { car.render(why !== 'init'); ticket(); menuIndex(); weekendDates(); calendar(); },
    guest: function () { car.guest(); menuIndex(); },
    tick: function () { ticket(); }
  };
})();
