/* Shared interactive menu pieces: item rows, dish detail, My Dockside Picks. */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, e = BG.esc, $ = U.$, $$ = U.$$;
  var M = window.BGM = {};
  var TAG = { seafood: 'From the sea', land: 'From the land', plant: 'Plant-based', kids: 'Kids', frozen: 'Frozen', rum: 'Rum', hearthealthy: 'Heart Healthy', bahamas: 'Bahamian rum', island: 'Caribbean rum' };
  var ART = { drinks: 'cocktail', hemingways: 'rum', pizza: 'pizza', breakfast: 'bell', 'bahamian-breakfast': 'conch', kids: 'fish', 'wed-bbq': 'flame', 'thu-italian': 'pasta', 'fri-fishfry': 'fish', 'sat-primerib': 'steak', nye: 'coupe', 'lunch-dinner': 'conch' };
  M.artFor = function (menu, item) { if (item && item.tags.indexOf('rum') > -1 && menu.id === 'hemingways') return 'rum'; return ART[menu.id] || 'fish'; };

  M.price = function (item) {
    var c = BG.content();
    if (item.prices) return '<span class="mi-prices">' + item.prices.map(function (p) { return '<span><i>' + e(p.label) + '</i><b>' + e(BG.money(p.price)) + '</b></span>'; }).join('') + '</span>';
    var p = BG.priceOf(c, item); if (p === '' || p == null) return '<span class="mi-ask">ask</span>';
    return '<b class="mi-p">' + e(BG.money(p)) + '</b>';
  };
  M.row = function (rec, o) {
    o = o || {}; var c = BG.content(), it = rec.item, sold = BG.isSoldOut(c, it), fav = BG.isFeatured(c, it), pick = BG.hasPick(it.id);
    var marks = (fav ? '<span class="mi-fav" title="Club favourite">' + A.icon('star') + (it.tags.indexOf('favourite') > -1 ? 'Club favourite' : 'Featured') + '</span>' : '') +
      (it.tags.indexOf('plant') > -1 ? '<span class="mi-tag">Plant-based</span>' : '') + (it.tags.indexOf('hearthealthy') > -1 ? '<span class="mi-tag">Heart Healthy</span>' : '') + (sold ? '<span class="mi-sold">Sold out today</span>' : '');
    return '<li class="mi' + (sold ? ' is-sold' : '') + (fav ? ' is-fav' : '') + '" data-id="' + e(it.id) + '">' +
      '<button class="mi-main" type="button" data-open-item="' + e(it.id) + '" aria-label="' + e(it.name) + ', details"><span class="mi-top"><span class="mi-name">' + e(it.name) + '</span><span class="mi-dots" aria-hidden="true"></span>' + M.price(it) + '</span>' +
      (marks ? '<span class="mi-marks">' + marks + '</span>' : '') + (it.desc ? '<span class="mi-desc">' + e(it.desc) + '</span>' : '') +
      (o.where ? '<span class="mi-where">' + e(rec.menu.name) + ' · ' + e(rec.section.name) + '</span>' : '') + '</button>' +
      '<button class="mi-pick' + (pick ? ' is-on' : '') + '" type="button" data-pick="' + e(it.id) + '" aria-pressed="' + (pick ? 'true' : 'false') + '" aria-label="' + (pick ? 'Remove ' : 'Save ') + e(it.name) + (pick ? ' from' : ' to') + ' My Dockside Picks">' + A.icon('heart') + '</button></li>';
  };
  M.section = function (menu, s, o) {
    return '<section class="ms" id="s-' + e(s.id.replace(/\./g, '-')) + '" data-sec="' + e(s.id) + '"><header class="ms-h"><h3>' + e(s.name) + '</h3>' + (s.note ? '<p>' + e(s.note) + '</p>' : '') + '</header><ul class="ms-list">' +
      s.items.map(function (it) { return M.row({ item: it, menu: menu, section: s }, o); }).join('') + '</ul></section>';
  };

  M.open = function (id) {
    var c = BG.content(), rec = BG.findItem(c, id); if (!rec) { U.toast('That dish is no longer on the menu.'); return; }
    var it = rec.item, v = c.venues[rec.menu.venue], sold = BG.isSoldOut(c, it), pick = BG.hasPick(id);
    var tags = it.tags.filter(function (t) { return TAG[t]; }).map(function (t) { return '<span class="badge">' + e(TAG[t]) + '</span>'; }).join('');
    var head = it.img ? '<div class="dish-photo">' + U.pic(it.img, it.name, { sizes: '(max-width: 760px) 100vw, 620px', eager: true }) + '<span>Photo: the club’s dining gallery</span></div>' : '<div class="dish-art th-art">' + A.line(M.artFor(rec.menu, it)) + '</div>';
    var d = U.dialog(head + '<div class="dlg-body dish"><p class="caps dish-where">' + e(v ? v.short : '') + ' · ' + e(rec.menu.name) + '</p><h2>' + e(it.name) + '</h2>' +
      (sold ? '<p class="dish-sold">' + A.icon('info') + 'Sold out today. Ask your server what’s fresh.</p>' : '') +
      (it.desc ? '<p class="dish-desc">' + e(it.desc) + '</p>' : '') +
      '<div class="dish-price">' + (it.prices ? it.prices.map(function (p) { return '<div><span>' + e(p.label) + '</span><b>' + e(BG.money(p.price)) + '</b></div>'; }).join('') : (BG.priceLabel(c, it) ? '<div><span>Price</span><b>' + e(BG.priceLabel(c, it)) + '</b></div>' : '<div><span>Price</span><b class="hand">ask your server</b></div>')) + '</div>' +
      (rec.section.note ? '<p class="dish-note"><b>' + e(rec.section.name) + ':</b> ' + e(rec.section.note) + '</p>' : '') + (tags ? '<p class="dish-tags">' + tags + '</p>' : '') +
      '<p class="dish-tax">' + e(D.biz.tax) + '</p>' +
      '<div class="dish-actions"><button class="btn btn-coral" type="button" data-dlg-pick>' + A.icon(pick ? 'check' : 'heart') + '<span>' + (pick ? 'In My Dockside Picks' : 'Add to My Dockside Picks') + '</span></button><button class="btn" type="button" data-dlg-share>' + A.icon('share') + 'Share this dish</button></div>' +
      (rec.menu.pdf ? '<p class="src-line"><span class="badge badge-ok">' + A.icon('check') + 'Published by the club</span><a href="' + e(rec.menu.pdf) + '" target="_blank" rel="noopener">' + e(rec.menu.pdfLabel) + '</a></p>' : '') + '</div>', { label: it.name, cls: 'dlg-dish' });
    d.el.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-dlg-pick]')) { var on = BG.togglePick(id), b = $('[data-dlg-pick]', d.el); b.innerHTML = A.icon(on ? 'check' : 'heart') + '<span>' + (on ? 'In My Dockside Picks' : 'Add to My Dockside Picks') + '</span>'; U.toast(on ? 'Saved to My Dockside Picks' : 'Removed from My Dockside Picks'); }
      if (ev.target.closest('[data-dlg-share]')) { d.close(); setTimeout(function () { U.share({ title: it.name, text: it.name + (BG.priceLabel(c, it) ? ' (' + BG.priceLabel(c, it) + ')' : '') + ' at ' + (v ? v.name : 'Bimini Big Game Club') + '.', url: U.abs('menus.html?item=' + encodeURIComponent(id)) }); }, 280); }
    });
    return d;
  };

  M.syncPicks = function (root) {
    $$('[data-pick]', root || document).forEach(function (b) { var on = BG.hasPick(b.getAttribute('data-pick')); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    var n = BG.guest().picks.length; $$('[data-picks-n]').forEach(function (x) { x.textContent = n; x.hidden = !n; });
  };
  M.bind = function (root) {
    (root || document).addEventListener('click', function (ev) {
      var p = ev.target.closest('[data-pick]'); if (p) { var on = BG.togglePick(p.getAttribute('data-pick')); p.classList.add('pop'); setTimeout(function () { p.classList.remove('pop'); }, 400); U.toast(on ? 'Saved to My Dockside Picks' : 'Removed from My Dockside Picks'); return; }
      var o = ev.target.closest('[data-open-item]'); if (o) M.open(o.getAttribute('data-open-item'));
    });
  };
})();
