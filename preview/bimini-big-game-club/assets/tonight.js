/* Tonight at Big Game: the seven-night carousel. Always starts on today's date in America/Nassau. */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, e = BG.esc, $ = U.$, $$ = U.$$;
  var T = window.BGT = {};
  var ABBR = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  T.dayLabel = function (rec, i) { return (i === 0 ? 'Tonight · ' : i === 1 ? 'Tomorrow · ' : '') + BG.fmtDate(rec.key); };
  T.shareText = function (rec) { var f = rec.f; return BG.fmtDate(rec.key) + ' at Bimini Big Game Club: ' + f.name + (f.from || f.timeNote ? ', ' + BG.timeLabel(f).replace(/^From /, 'from ') : '') + '.'; };
  T.menuHref = function (f) { return 'menus.html?m=' + (f.menuRef || (f.theme === 'nye' ? 'nye' : 'lunch-dinner')); };

  T.facts = function (rec) {
    var f = rec.f, c = BG.content(), v = c.venues[f.venue] || c.venues.seafood, out = [];
    out.push(['When', BG.timeLabel(f), 'clock']);
    out.push(['Where', v.name, 'pin', v.where]);
    if (f.entertainment) out.push(['Music', f.entertainment, 'music']);
    out.push(['Price', f.price || 'Not published', 'star', f.priceNote]);
    return out;
  };

  T.night = function (rec, i, o) {
    o = o || {}; var f = rec.f, c = BG.content(), custom = !rec.flag && U.changed(rec.dayId);
    var facts = T.facts(rec).map(function (x) { return '<div><dt>' + A.icon(x[2]) + x[0] + '</dt><dd>' + e(x[1]) + (x[3] ? '<small>' + e(x[3]) + '</small>' : '') + '</dd></div>'; }).join('');
    var menu = (f.menu || []).filter(function (m) { return m.n; }).map(function (m) { return '<li><span class="nm-n">' + e(m.n) + (m.d ? '<small>' + e(m.d) + '</small>' : '') + '</span><span class="nm-dots" aria-hidden="true"></span><span class="nm-p">' + (m.p === '' || m.p == null ? '<i>ask</i>' : e(BG.money(m.p))) + '</span></li>'; }).join('');
    var perks = (f.perks || []).map(function (p) { return '<li>' + A.icon('check') + '<span>' + e(p) + '</span></li>'; }).join('');
    var reg = f.regularMenu === 'no' ? '<p class="night-alert">' + A.icon('info') + '<span><b>Heads up:</b> the regular dinner menu is not available on ' + e(f.day) + 's.</span></p>' : (f.regularMenu === 'yes' ? '<p class="night-alt">The regular menu is served as well.</p>' : '');
    var flag = '';
    if (rec.flag === 'special') flag = '<p class="night-flag">' + A.icon('star') + '<span><b>Special evening.</b> ' + e(f.note || ('In place of the usual ' + rec.base.name + '.')) + '</span></p>';
    if (rec.flag === 'cancel') flag = '<p class="night-flag night-flag-x">' + A.icon('info') + '<span><b>' + e(rec.base.name) + ' is not running on this date.</b> ' + e(f.changeNote || '') + '</span></p>';
    if (rec.flag === 'change') flag = '<p class="night-flag">' + A.icon('info') + '<span><b>Change for this date.</b> ' + e(f.changeNote || '') + '</span></p>';
    var src = f.src && f.src.url ? '<a href="' + e(f.src.url) + '" target="_blank" rel="noopener">' + e(f.src.label) + '</a>' : '';
    var saved = BG.hasPlan(rec.key);
    return '<article class="night th-' + e(f.theme || 'crab') + (f.cancelled ? ' is-cancelled' : '') + '" id="night-' + rec.key + '" data-key="' + rec.key + '" data-i="' + i + '" role="tabpanel" aria-label="' + e(f.name + ', ' + BG.fmtDate(rec.key)) + '">' +
      '<div class="wrap night-in">' +
      '<div class="night-media"><div class="nm-photo">' + U.pic(f.img, f.name + ' at Bimini Big Game Club', { sizes: '(max-width: 900px) 100vw, 46vw', eager: i === 0 }) + '</div>' +
      '<div class="nm-stamp">' + A.stamp('BIG GAME CLUB', ABBR[rec.dow], (f.from ? BG.fmtTime(f.from).replace(':00', '') : 'BIMINI') + ' · ALICE TOWN') + '</div><div class="nm-art">' + A.line(f.art || 'fish') + '</div></div>' +
      '<div class="night-body">' +
      '<p class="night-day caps">' + e(T.dayLabel(rec, i)) + '</p>' +
      '<h3 class="night-name">' + e(f.name) + '</h3>' +
      (f.tagline ? '<p class="night-tag hand">' + e(f.tagline) + '</p>' : '') + flag +
      '<p class="night-desc">' + e(f.desc) + '</p>' +
      '<dl class="night-facts">' + facts + '</dl>' +
      (menu ? '<div class="night-menu"><h4>' + e(f.menuTitle || 'On the table') + '</h4><ul>' + menu + '</ul></div>' : '') +
      (perks ? '<ul class="night-perks">' + perks + '</ul>' : '') + reg +
      '<div class="night-actions">' +
      '<a class="btn btn-accent" href="' + T.menuHref(f) + '">' + A.icon('fork') + 'See the menu</a>' +
      '<button class="btn" type="button" data-act="share">' + A.icon('share') + 'Share</button>' +
      '<button class="btn" type="button" data-act="cal">' + A.icon('cal') + 'Add to calendar</button>' +
      '<a class="btn" href="map.html?to=' + e(f.venue || 'seafood') + '&mode=boat">' + A.icon('map') + 'From the marina</a>' +
      '<button class="btn' + (saved ? ' is-on' : '') + '" type="button" data-act="save" aria-pressed="' + (saved ? 'true' : 'false') + '">' + A.icon(saved ? 'check' : 'plus') + '<span>' + (saved ? 'Saved' : 'Save this night') + '</span></button>' +
      '</div>' +
      '<p class="src-line">' + (custom ? '<span class="badge badge-demo">Demo edit</span><span>Changed in the demonstration dashboard on this device. Not real restaurant information.</span>' : '<span class="badge badge-ok">' + A.icon('check') + 'Published by the club</span>' + (src ? '<span>Source: ' + src + '</span>' : '')) + '</p>' +
      '</div></div></article>';
  };

  T.tab = function (rec, i) {
    var f = rec.f;
    return '<button class="tn-tab th-' + e(f.theme || 'crab') + '" type="button" role="tab" aria-selected="false" aria-controls="night-' + rec.key + '" data-i="' + i + '" data-key="' + rec.key + '">' +
      '<span class="tt-day">' + (i === 0 ? 'Tonight' : ABBR[rec.dow]) + '</span><span class="tt-num">' + BG.parseKey(rec.key).d + '</span><span class="tt-name">' + e(f.name) + '</span>' + (rec.flag ? '<span class="tt-flag" title="Changed for this date"></span>' : '') + '</button>';
  };

  T.mount = function (rail, stage, o) {
    o = o || {}; var recs = [], active = 0, scrollT, lock = false;
    function select(i, smooth, focusTab) {
      i = Math.max(0, Math.min(recs.length - 1, i)); active = i;
      $$('.tn-tab', rail).forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; if (j === i) { if (focusTab) b.focus({ preventScroll: true }); var r = rail.getBoundingClientRect(), br = b.getBoundingClientRect(); if (br.left < r.left || br.right > r.right) rail.scrollTo({ left: b.offsetLeft - 16, behavior: U.reduce ? 'auto' : 'smooth' }); } });
      var th = recs[i].f.theme || 'crab'; stage.setAttribute('data-theme', th);
      var sec = stage.closest('section'); if (sec) sec.setAttribute('data-theme', th);
      if (smooth !== null) { lock = true; stage.scrollTo({ left: stage.clientWidth * i, behavior: smooth && !U.reduce ? 'smooth' : 'auto' }); clearTimeout(scrollT); scrollT = setTimeout(function () { lock = false; }, 500); }
      if (o.onSelect) o.onSelect(recs[i], i);
    }
    function render(keep) {
      var c = BG.content(), now = BG.now(); recs = BG.week(c, now, 7);
      var keepKey = keep && recs[active] ? stage.querySelector('.night[data-i="' + active + '"]') && stage.querySelector('.night[data-i="' + active + '"]').getAttribute('data-key') : null;
      rail.innerHTML = recs.map(T.tab).join(''); stage.innerHTML = recs.map(function (r, i) { return T.night(r, i); }).join('');
      var want = 0, q = U.qs.get('night'), qd = U.qs.get('day');
      if (keepKey) recs.forEach(function (r, i) { if (r.key === keepKey) want = i; });
      else if (q) recs.forEach(function (r, i) { if (r.key === q) want = i; });
      else if (qd) recs.forEach(function (r, i) { if (r.dayId === qd && !want) want = i; });
      select(want, false);
      var td = $('[data-today]'); if (td) td.textContent = BG.fmtDate(now.key);
    }
    rail.addEventListener('click', function (ev) { var b = ev.target.closest('.tn-tab'); if (b) select(+b.getAttribute('data-i'), true); });
    rail.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowRight') { ev.preventDefault(); select(active + 1, true, true); } if (ev.key === 'ArrowLeft') { ev.preventDefault(); select(active - 1, true, true); } });
    stage.addEventListener('scroll', function () { if (lock) return; clearTimeout(scrollT); scrollT = setTimeout(function () { var i = Math.round(stage.scrollLeft / Math.max(1, stage.clientWidth)); if (i !== active) select(i, null); }, 90); }, { passive: true });
    window.addEventListener('resize', function () { stage.scrollTo({ left: stage.clientWidth * active, behavior: 'auto' }); });
    stage.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-act]'); if (!b) return; var art = b.closest('.night'), key = art.getAttribute('data-key'), rec = BG.featureOn(BG.content(), key), act = b.getAttribute('data-act');
      if (act === 'share') U.share({ title: rec.f.name, text: T.shareText(rec), url: U.abs('index.html?night=' + key + '#tonight') });
      if (act === 'cal') { U.download('big-game-' + rec.dayId + '-' + key + '.ics', BG.icsFor(BG.content(), [key]), 'text/calendar'); U.toast('Calendar file saved: ' + rec.f.name + ', ' + BG.fmtDate(key, 'short')); }
      if (act === 'save') { var on = BG.togglePlan(key); U.toast(on ? 'Saved to My Weekend' : 'Removed from My Weekend'); }
    });
    return {
      render: render, select: select, next: function () { select(active + 1, true); }, prev: function () { select(active - 1, true); },
      guest: function () { $$('.night', stage).forEach(function (n) { var b = $('[data-act="save"]', n), on = BG.hasPlan(n.getAttribute('data-key')); if (!b) return; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.innerHTML = A.icon(on ? 'check' : 'plus') + '<span>' + (on ? 'Saved' : 'Save this night') + '</span>'; }); },
      recs: function () { return recs; }, active: function () { return active; }
    };
  };
})();
