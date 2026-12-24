/* Interactive menus */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, M = window.BGM, e = BG.esc, $ = U.$, $$ = U.$$;
  var cur = null, filter = 'all', q = '', spyLock = false, spyT;
  function menus() { var c = BG.content(), now = BG.now(); return c.menus.filter(function (m) { return !m.season || m.season >= now.key; }); }
  function getMenu(id) { return menus().filter(function (m) { return m.id === id; })[0] || menus()[0]; }
  function match(it, f) { if (f === 'all') return true; if (f === 'favourite') return BG.isFeatured(BG.content(), it); return it.tags.indexOf(f) > -1; }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ''); }

  function bar() {
    var groups = {}, order = [];
    menus().forEach(function (m) { if (!groups[m.group]) { groups[m.group] = []; order.push(m.group); } groups[m.group].push(m); });
    $('[data-menus]').innerHTML = order.map(function (g) { return '<span class="mn-g"><i>' + e(g) + '</i>' + groups[g].map(function (m) { return '<a href="menus.html?m=' + m.id + '" data-menu="' + m.id + '"' + (cur && m.id === cur.id && !q ? ' aria-current="true"' : '') + '>' + e(m.name) + '</a>'; }).join('') + '</span>'; }).join('');
    var a = $('[data-menus] [aria-current]'); if (a) { var box = $('[data-menus]'); box.scrollLeft = Math.max(0, a.offsetLeft - 20); }
  }
  function head() {
    var c = BG.content(), m = cur, v = c.venues[m.venue], n = m.sections.reduce(function (a, s) { return a + s.items.length; }, 0);
    $('[data-menu-head]').innerHTML = '<p class="caps mh-v">' + e(v ? v.name : '') + '</p><h2 class="mh-n">' + e(m.name) + '</h2>' + (m.hours ? '<p class="mh-h">' + A.icon('clock') + e(m.hours) + '</p>' : '') + (m.note ? '<p class="mh-note">' + e(m.note) + '</p>' : '') +
      '<p class="mh-count">' + n + ' items</p>' +
      '<div class="mh-actions"><button type="button" class="btn btn-s" data-do="print">' + A.icon('print') + 'Print</button><button type="button" class="btn btn-s" data-do="qr">' + A.icon('qr') + 'QR code</button><button type="button" class="btn btn-s" data-do="share">' + A.icon('share') + 'Share</button>' +
      (m.pdf ? '<a class="btn btn-s" href="' + e(m.pdf) + '" target="_blank" rel="noopener">' + A.icon('ext') + 'Original PDF</a>' : '') + '</div>';
    $('[data-secs]').innerHTML = m.sections.map(function (s, i) { return '<a href="#s-' + e(s.id.replace(/\./g, '-')) + '" data-sec-link="' + e(s.id) + '"' + (i === 0 ? ' class="on"' : '') + '>' + e(s.name) + '<span>' + s.items.length + '</span></a>'; }).join('');
  }
  function filters() {
    var c = BG.content(), all = q ? BG.items(c) : BG.items(c).filter(function (r) { return r.menu.id === cur.id; });
    $('[data-filters]').innerHTML = D.filters.filter(function (f) { return f[0] === 'all' || all.some(function (r) { return match(r.item, f[0]); }); }).map(function (f) { return '<button type="button" class="chip' + (filter === f[0] ? ' on' : '') + '" data-filter="' + f[0] + '" aria-pressed="' + (filter === f[0] ? 'true' : 'false') + '">' + (f[0] === 'favourite' ? A.icon('star') : '') + e(f[1]) + '</button>'; }).join('');
  }
  function results() {
    var c = BG.content(), out = '';
    if (q) {
      var terms = norm(q).split(/\s+/).filter(Boolean), seen = {}, hits = BG.items(c).filter(function (r) { if (r.menu.season && r.menu.season < BG.now().key) return false; var hay = norm(r.item.name + ' ' + r.item.desc + ' ' + r.section.name + ' ' + r.menu.name); return terms.every(function (t) { return hay.indexOf(t) > -1; }) && match(r.item, filter); });
      hits.sort(function (a, b) { var an = norm(a.item.name).indexOf(terms[0]) > -1 ? 0 : 1, bn = norm(b.item.name).indexOf(terms[0]) > -1 ? 0 : 1; return an - bn; });
      out = '<header class="mr-h"><h2>' + hits.length + (hits.length === 1 ? ' result' : ' results') + ' for “' + e(q) + '”</h2><button type="button" class="link" data-clear>Clear search ' + A.icon('x') + '</button></header>' +
        (hits.length ? '<ul class="ms-list">' + hits.slice(0, 80).map(function (r) { return M.row(r, { where: true }); }).join('') + '</ul>' + (hits.length > 80 ? '<p class="mn-fine">Showing the first 80. Add another word to narrow it down.</p>' : '') : '<div class="mr-none"><span class="hand">Nothing on the line.</span><p>No dish or drink matches that. Try a shorter word, like “conch”, “rum” or “pizza”.</p></div>');
    } else {
      var any = false;
      out = cur.sections.map(function (s) { var items = s.items.filter(function (it) { return match(it, filter); }); if (!items.length) return ''; any = true; return M.section(cur, { id: s.id, name: s.name, note: s.note, items: items }); }).join('');
      if (!any) out = '<div class="mr-none"><span class="hand">Nothing here.</span><p>No items on this menu match that filter.</p></div>';
    }
    $('[data-results]').innerHTML = out; document.body.classList.toggle('is-searching', !!q);
    var cl = $('.mn-search [data-clear]'); if (cl) cl.hidden = !q;
  }
  function url() { var u = new URL(window.location.href); u.search = ''; if (q) u.searchParams.set('q', q); else if (cur) u.searchParams.set('m', cur.id); if (BG.preview) u.searchParams.set('preview', '1'); try { history.replaceState(null, '', u.pathname + u.search); } catch (er) { } }
  function show(id, scroll) { cur = getMenu(id); q = ''; var inp = $('[data-q]'); if (inp) inp.value = ''; if (!D.filters.some(function (f) { return f[0] === filter; })) filter = 'all'; bar(); head(); filters(); results(); url(); M.syncPicks(); if (scroll) { var b = $('.mn-body'); window.scrollTo({ top: b.getBoundingClientRect().top + window.scrollY - barH() + 2, behavior: 'auto' }); } }
  function barH() { var h = $('[data-hdr]'), b = $('[data-bar]'); return (h ? h.offsetHeight : 0) + (b ? b.offsetHeight : 0); }
  function spy() {
    if (q || spyLock) return; var best = null, top = barH() + 30;
    $$('.ms', $('[data-results]')).forEach(function (s) { if (s.getBoundingClientRect().top <= top) best = s; });
    var id = best ? best.getAttribute('data-sec') : (cur.sections[0] && cur.sections[0].id);
    $$('[data-sec-link]').forEach(function (a) { var on = a.getAttribute('data-sec-link') === id; a.classList.toggle('on', on); if (on && window.innerWidth <= 900) { var box = a.parentNode; box.scrollLeft = Math.max(0, a.offsetLeft - 16); } });
  }

  function picks() {
    var c = BG.content(), g = BG.guest().picks, rows = g.map(function (id) { return BG.findItem(c, id); }).filter(Boolean);
    var d = U.dialog('<div class="dlg-body picks"><span class="kicker">The short list</span><h2>My Dockside Picks</h2>' +
      (rows.length ? '<ul class="ms-list">' + rows.map(function (r) { return M.row(r, { where: true }); }).join('') + '</ul><div class="share-grid"><button class="btn btn-navy" type="button" data-pk="share">' + A.icon('share') + 'Share my picks</button><button class="btn" type="button" data-pk="clear">' + A.icon('trash') + 'Clear the list</button></div>' : '<p>Tap the heart beside any dish or drink and it lands here, ready to show your server or send to your table.</p><p class="hand picks-empty">Nothing saved yet.</p>') +
      '<p class="dish-tax">Saved on this device only. Showing this list to your server is the fastest way to order: nothing here is sent to the kitchen.</p></div>', { label: 'My Dockside Picks', cls: 'dlg-picks' });
    d.el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-pk]'); if (!b) { if (ev.target.closest('[data-pick]')) setTimeout(function () { d.close(); setTimeout(picks, 280); }, 150); if (ev.target.closest('[data-open-item]')) d.close(); return; }
      if (b.getAttribute('data-pk') === 'clear') { BG.clearPicks(); d.close(); U.toast('List cleared'); }
      if (b.getAttribute('data-pk') === 'share') { d.close(); setTimeout(function () { U.share({ title: 'My Dockside Picks', text: 'What I want to try at Bimini Big Game Club: ' + rows.map(function (r) { return r.item.name; }).join(', ') + '.', url: U.abs('menus.html') + '?picks=' + g.join(',') }); }, 280); }
    });
  }
  function sharedPicks() {
    var p = U.qs.get('picks'); if (!p) return; if (p === '1') { setTimeout(picks, 300); return; }
    var c = BG.content(), ids = p.split(',').filter(function (id) { return BG.findItem(c, id); }); if (!ids.length) return;
    var rows = ids.map(function (id) { return BG.findItem(c, id); });
    var d = U.dialog('<div class="dlg-body picks"><span class="kicker">Sent from the dock</span><h2>A friend’s Dockside Picks</h2><ul class="ms-list">' + rows.map(function (r) { return M.row(r, { where: true }); }).join('') + '</ul><div class="share-grid"><button class="btn btn-coral" type="button" data-take>' + A.icon('heart') + 'Add all to my picks</button><button class="btn" type="button" data-close>Just looking</button></div></div>', { label: 'Shared picks' });
    d.el.addEventListener('click', function (ev) { if (ev.target.closest('[data-take]')) { ids.forEach(function (id) { if (!BG.hasPick(id)) BG.togglePick(id); }); d.close(); U.toast('Added to My Dockside Picks'); } });
  }
  function qr() {
    var link = U.abs('menus.html?m=' + cur.id), code = window.qrcode(0, 'M'); code.addData(link); code.make();
    var n = code.getModuleCount(), cell = 8, pad = 4, size = (n + pad * 2) * cell, cv = document.createElement('canvas'); cv.width = cv.height = size; var x = cv.getContext('2d');
    x.fillStyle = '#FFFCF5'; x.fillRect(0, 0, size, size); x.fillStyle = '#082D3A'; for (var r = 0; r < n; r++) for (var cc = 0; cc < n; cc++) if (code.isDark(r, cc)) x.fillRect((cc + pad) * cell, (r + pad) * cell, cell, cell);
    var d = U.dialog('<div class="dlg-body qr-dlg"><span class="kicker">Point a camera at it</span><h2>' + e(cur.name) + '</h2><div class="qr-box"></div><p>Opens this menu on any phone. Print it for a table tent, or see the full set of signs on the <a href="qr.html">QR materials page</a>.</p><div class="share-grid"><button class="btn btn-navy" type="button" data-qr-dl>' + A.icon('download') + 'Download PNG</button><button class="btn" type="button" data-qr-copy>' + A.icon('copy') + 'Copy link</button></div><code class="share-url">' + e(link) + '</code></div>', { label: 'QR code' });
    $('.qr-box', d.el).appendChild(cv); window.__lastQR = link;
    d.el.addEventListener('click', function (ev) { if (ev.target.closest('[data-qr-dl]')) cv.toBlob(function (b) { U.download('big-game-menu-' + cur.id + '-qr.png', b); }); if (ev.target.closest('[data-qr-copy]')) U.copy(link).then(function () { U.toast('Link copied'); }); });
  }

  window.BGPAGE = {
    init: function () {
      var c = BG.content(), it = U.qs.get('item'), rec = it && BG.findItem(c, it);
      cur = getMenu(rec ? rec.menu.id : U.qs.get('m')); q = (U.qs.get('q') || '').trim();
      var inp = $('[data-q]'); if (q) inp.value = q;
      var t; inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { q = inp.value.trim(); bar(); filters(); results(); url(); M.syncPicks(); }, 120); });
      $('[data-search-form]').addEventListener('submit', function (ev) { ev.preventDefault(); inp.blur(); var b = $('.mn-body'); window.scrollTo({ top: b.getBoundingClientRect().top + window.scrollY - barH() + 2, behavior: U.reduce ? 'auto' : 'smooth' }); });
      document.addEventListener('click', function (ev) {
        var m = ev.target.closest('[data-menu]'); if (m) { ev.preventDefault(); show(m.getAttribute('data-menu'), true); return; }
        var f = ev.target.closest('[data-filter]'); if (f) { filter = f.getAttribute('data-filter'); filters(); results(); M.syncPicks(); return; }
        if (ev.target.closest('[data-clear]')) { q = ''; inp.value = ''; bar(); filters(); results(); url(); M.syncPicks(); inp.focus(); return; }
        if (ev.target.closest('[data-open-picks]')) { picks(); return; }
        var s = ev.target.closest('[data-sec-link]'); if (s) { ev.preventDefault(); var el = document.getElementById(s.getAttribute('href').slice(1)); if (el) { spyLock = true; $$('[data-sec-link]').forEach(function (a) { a.classList.toggle('on', a === s); }); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - barH() - 14, behavior: U.reduce ? 'auto' : 'smooth' }); clearTimeout(spyT); spyT = setTimeout(function () { spyLock = false; }, 700); } return; }
        var d = ev.target.closest('[data-do]'); if (d) { var a = d.getAttribute('data-do'); if (a === 'print') window.print(); if (a === 'qr') qr(); if (a === 'share') U.share({ title: cur.name, text: cur.name + ' at Bimini Big Game Club.', url: U.abs('menus.html?m=' + cur.id) }); }
      });
      window.addEventListener('scroll', function () { window.requestAnimationFrame(spy); }, { passive: true });
      M.bind(document);
      if (rec) setTimeout(function () { M.open(it); }, 350);
      sharedPicks();
    },
    render: function () { cur = getMenu(cur && cur.id); bar(); head(); filters(); results(); M.syncPicks(); },
    guest: function () { M.syncPicks(); }
  };
})();
