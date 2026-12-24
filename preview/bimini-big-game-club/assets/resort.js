/* Bonus resort concept */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, e = BG.esc, $ = U.$, $$ = U.$$;
  var R = D.resort, cur = 'boat', IMG = { boat: 'marina-wide', fish: 'mahi', dive: 'ray', romance: 'sunset2', family: 'poolplay' };
  var ALT = { boat: 'Boats tied up in the marina', fish: 'An angler holding a mahi-mahi', dive: 'A diver beside a stingray', romance: 'A sportfisher at the dock under a pink sunset', family: 'Children playing in the resort pool' };
  function href(k) { return k === 'slip' ? D.biz.bookSlip : k === 'stay' ? D.biz.bookStay : k === 'dive' ? D.biz.dive : k; }
  function adv() {
    var a = R.adventures[cur];
    $$('[data-adv]').forEach(function (b) { var on = b.getAttribute('data-adv') === cur; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    $('[data-adv-out]').innerHTML = '<div class="adv-photo">' + U.pic(IMG[cur], ALT[cur], { sizes: '(max-width: 900px) 100vw, 44vw' }) + '</div><div class="adv-text"><p class="hand adv-lede">' + e(a.lede) + '</p><ol class="adv-list">' + a.picks.map(function (p, i) {
      var h = href(p[2]), ext = /^https?:/.test(h), inner = '<b>' + (i + 1) + '</b><span><strong>' + e(p[0]) + '</strong>' + e(p[1]) + '</span>' + (h ? A.icon(ext ? 'ext' : 'chev') : '');
      return '<li>' + (h ? '<a href="' + e(h) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a>' : '<div>' + inner + '</div>') + '</li>';
    }).join('') + '</ol></div>';
    try { localStorage.setItem('bgc-adv', cur); } catch (er) { }
  }
  function gd(i) { $$('[data-gd]').forEach(function (n) { n.classList.toggle('on', +n.getAttribute('data-gd') === i); }); }
  function dine() { var c = BG.content(), now = BG.now(), f = BG.featureOn(c, now.key).f, el = $('[data-rdine]'); if (el) el.innerHTML = '<span class="caps">Tonight</span><b>' + e(f.name) + '</b><span>' + e(BG.timeLabel(f)) + ' · ' + e((c.venues[f.venue] || c.venues.seafood).short) + '</span>'; }
  window.BGPAGE = {
    init: function () {
      try { var s = localStorage.getItem('bgc-adv'); if (s && R.adventures[s]) cur = s; } catch (er) { }
      var q = U.qs.get('for'); if (q && R.adventures[q]) cur = q;
      document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-adv]'); if (b) { cur = b.getAttribute('data-adv'); adv(); return; } var g = ev.target.closest('[data-gd]'); if (g) gd(+g.getAttribute('data-gd')); });
      document.addEventListener('keydown', function (ev) { var g = ev.target.closest && ev.target.closest('g[data-gd]'); if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); gd(+g.getAttribute('data-gd')); } });
      $('.adv-pick').addEventListener('keydown', function (ev) { var ks = Object.keys(R.adventures), i = ks.indexOf(cur); if (ev.key === 'ArrowRight') i++; else if (ev.key === 'ArrowLeft') i--; else return; ev.preventDefault(); cur = ks[(i + ks.length) % ks.length]; adv(); $('[data-adv="' + cur + '"]').focus(); });
      gd(0);
    },
    render: function () { adv(); dine(); }, tick: dine
  };
})();
