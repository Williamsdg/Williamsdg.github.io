/* Resort & marina map */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, MP = window.BGMAP, e = BG.esc, $ = U.$, $$ = U.$$;
  var mode = null, sel = null;
  var KIND = { dine: ['Dining', 'fork'], amenity: ['Amenity', 'star'], service: ['Service', 'info'], shop: ['Shop', 'glass'], arrive: ['Arriving', 'pin'], stay: ['Staying', 'home'], adventure: ['Adventure', 'wave'], dock: ['Dock', 'anchor'], other: ['Also on the plan', 'info'] };
  var places = D.map.places, byId = {}; places.forEach(function (p) { byId[p.id] = p; });
  function pos(p) { return 'left:' + (MP.X(p.x) / MP.W * 100).toFixed(2) + '%;top:' + (MP.Y(p.y) / MP.H * 100).toFixed(2) + '%'; }
  function short(p) { var v = p.venue && BG.content().venues[p.venue]; return v ? v.short : p.name.replace('Neal Watson’s ', '').replace(' & Entrance', '').replace('Front Office & Marina Check-in', 'Check-in').replace('Game Room, Showers & Bathrooms', 'Game room · showers').replace('Outfitters & Liquors', 'Outfitters').replace('Hotel Rooms & Suites', 'Rooms').replace('Waterfront Cottages', 'Cottages').replace('Fish Cleaning Station', 'Cleaning station').replace('Bahamas Customs', 'Customs').replace('Swimming Pool', 'Pool').replace('Golf Cart Parking', 'Parking'); }

  function marks() {
    var hl = mode ? D.map.modes[mode].highlight : [];
    $('[data-marks]').innerHTML = places.map(function (p) {
      var k = KIND[p.kind] || KIND.other, on = hl.indexOf(p.id) > -1, n = on && p.kind === 'dine' ? hl.filter(function (id) { return byId[id].kind === 'dine'; }).indexOf(p.id) + 1 : 0;
      return '<button type="button" class="mk mk-' + p.kind + (on ? ' is-hl' : '') + (mode && !on ? ' is-dim' : '') + (sel === p.id ? ' is-sel' : '') + '" style="' + pos(p) + '" data-place="' + p.id + '" aria-label="' + e(p.name) + '" aria-pressed="' + (sel === p.id ? 'true' : 'false') + '"><i>' + (n ? '<b>' + n + '</b>' : A.icon(k[1])) + '</i><span>' + e(short(p)) + '</span></button>';
    }).join('');
    $('[data-routes]').innerHTML = mode ? MP.routes[D.map.modes[mode].route].map(function (d, i) { return '<path class="route-bg" d="' + d + '"/><path class="route" d="' + d + '" style="animation-delay:' + (i * -.400) + 's"/>'; }).join('') : '';
    $$('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === mode ? 'true' : 'false'); });
  }
  function venueBlock(p) {
    var c = BG.content(), v = c.venues[p.venue]; if (!v) return '';
    var tn = BG.featureOn(c, BG.now().key), tonight = tn.f.venue === v.id && !tn.f.cancelled ? '<p class="pn-tonight"><span class="caps">Tonight here</span><b>' + e(tn.f.name) + '</b><span>' + e(BG.timeLabel(tn.f)) + '</span></p>' : '';
    return '<p class="status">' + U.statusHTML(v.id) + '</p>' + tonight + U.hoursHTML(v.id) + '<div class="pn-actions"><a class="btn btn-coral btn-s" href="' + v.page + '">' + A.icon('chev') + 'Visit ' + e(v.short) + '</a><a class="btn btn-s" href="menus.html?m=' + (v.id === 'seafood' ? 'lunch-dinner' : v.id) + '">' + A.icon('fork') + 'Menu</a></div>';
  }
  function panel() {
    var el = $('[data-panel]'), html = '';
    if (sel) {
      var p = byId[sel], k = KIND[p.kind] || KIND.other;
      html = '<button type="button" class="pn-x" data-unsel aria-label="Close">' + A.icon('x') + '</button><p class="caps pn-kind">' + A.icon(k[1]) + e(k[0]) + '</p><h2>' + e(p.name) + '</h2><p class="pn-note">' + e(p.note) + '</p>' + (p.venue ? venueBlock(p) : '') +
        (p.kind === 'dock' ? '<div class="pn-actions"><a class="btn btn-s" href="' + D.biz.bookSlip + '" target="_blank" rel="noopener">' + A.icon('ext') + 'Book a slip on Dockwa</a></div>' : '') +
        (mode ? '<button type="button" class="link pn-back" data-unsel>' + A.icon('chev') + 'Back to ' + e(D.map.modes[mode].label.toLowerCase().replace('i’m ', 'I’m ')) + '</button>' : '');
    } else if (mode) {
      var m = D.map.modes[mode], c = BG.content(), dine = m.highlight.filter(function (id) { return byId[id].kind === 'dine'; });
      html = '<p class="caps pn-kind">' + A.icon(mode === 'boat' ? 'boat' : mode === 'stay' ? 'home' : 'pin') + 'Your way in</p><h2>' + e(m.label) + '</h2><p class="pn-note">' + e(m.lede) + '</p>' +
        '<ol class="pn-dine">' + dine.map(function (id, i) { var p2 = byId[id], v = c.venues[p2.venue]; return '<li><button type="button" data-place="' + id + '"><b>' + (i + 1) + '</b><span><strong>' + e(v.name) + '</strong><span class="status">' + U.statusHTML(v.id) + '</span></span>' + A.icon('chev') + '</button></li>'; }).join('') + '</ol>' +
        '<ul class="pn-steps">' + m.steps.map(function (s) { return '<li>' + e(s) + '</li>'; }).join('') + '</ul><p class="pn-fine">Dotted routes are illustrative, based on the club’s property plan.</p>';
    } else {
      html = '<p class="caps pn-kind">' + A.icon('anchor') + 'Start here</p><h2>How are you arriving?</h2><p class="pn-note">Pick one above and the map highlights the dining spots that make sense for you, with a route from where you’ll be standing. Or tap any marker for details.</p>' +
        '<div class="pn-start">' + Object.keys(D.map.modes).map(function (k2) { return '<button type="button" class="btn btn-s" data-mode="' + k2 + '">' + e(D.map.modes[k2].label) + '</button>'; }).join('') + '</div>';
    }
    el.innerHTML = html; el.classList.toggle('is-open', !!(sel || mode)); document.body.classList.toggle('has-panel', !!(sel || mode));
  }
  function list() {
    var groups = {}, order = [];
    places.forEach(function (p) { if (!groups[p.kind]) { groups[p.kind] = []; order.push(p.kind); } groups[p.kind].push(p); });
    $('[data-list]').innerHTML = order.map(function (k) { return '<div class="pl-g"><h3>' + A.icon((KIND[k] || KIND.other)[1]) + e((KIND[k] || KIND.other)[0]) + '</h3>' + groups[k].map(function (p) { return '<button type="button" data-place="' + p.id + '" data-jump><span>' + e(p.name) + '</span>' + A.icon('chev') + '</button>'; }).join('') + '</div>'; }).join('');
  }
  function center(id) {
    var sc = $('[data-scroll]'), mk = $('.mk[data-place="' + id + '"]'); if (!sc || !mk) return;
    if (sc.scrollWidth > sc.clientWidth + 4) sc.scrollTo({ left: Math.max(0, mk.offsetLeft - sc.clientWidth / 2), behavior: U.reduce ? 'auto' : 'smooth' });
  }
  function url() { var u = new URL(window.location.href); u.search = ''; if (mode) u.searchParams.set('mode', mode); if (sel) u.searchParams.set('to', sel); if (BG.preview) u.searchParams.set('preview', '1'); try { history.replaceState(null, '', u.pathname + u.search); } catch (er) { } }
  function lift() { if (window.innerWidth > 760) return; var sc = $('[data-scroll]'), hd = $('[data-hdr]'), top = sc.getBoundingClientRect().top + window.scrollY - (hd ? hd.offsetHeight : 64) - 6; if (Math.abs(window.scrollY - top) > 40) window.scrollTo({ top: top, behavior: U.reduce ? 'auto' : 'smooth' }); }
  function setMode(m) { mode = mode === m ? null : m; sel = null; marks(); panel(); url(); if (mode) { center(mode === 'town' ? 'gate' : 'seafood'); lift(); } }
  function setSel(id, jump) { sel = sel === id && !jump ? null : id; marks(); panel(); url(); if (sel) { center(sel); if (!jump) lift(); if (jump) { var t = $('.mapsec'); window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 80, behavior: U.reduce ? 'auto' : 'smooth' }); } } }

  window.BGPAGE = {
    init: function () {
      var qm = U.qs.get('mode'), qt = U.qs.get('to'); if (qm && D.map.modes[qm]) mode = qm; if (qt && byId[qt]) sel = qt;
      document.addEventListener('click', function (ev) {
        var m = ev.target.closest('[data-mode]'); if (m) { setMode(m.getAttribute('data-mode')); return; }
        var p = ev.target.closest('[data-place]'); if (p) { setSel(p.getAttribute('data-place'), p.hasAttribute('data-jump')); return; }
        if (ev.target.closest('[data-unsel]')) { sel = null; marks(); panel(); url(); }
      });
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && sel) { sel = null; marks(); panel(); url(); } });
      list();
      setTimeout(function () { var sc = $('[data-scroll]'); if (sc && sc.scrollWidth > sc.clientWidth + 4) { var mk = $('.mk[data-place="' + (sel || 'seafood') + '"]'); if (mk) sc.scrollLeft = Math.max(0, mk.offsetLeft - sc.clientWidth / 2); } }, 80);
    },
    render: function () { marks(); panel(); },
    tick: function () { panel(); }
  };
})();
