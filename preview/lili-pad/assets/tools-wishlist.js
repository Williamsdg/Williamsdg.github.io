/* Wishlist: saved in this browser. A shared link (?w=handles) opens a read-only copy. */
(function () {
  'use strict';
  var LP = window.LP, esc = LP.esc, qs = LP.qs, qsa = LP.qsa, root = qs('[data-wl]'); if (!root) return;
  var q = LP.params(), shared = q.w ? q.w.split(',').map(decodeURIComponent).filter(function (h) { return LP.byH[h]; }) : null;
  var pending = null;
  function shareUrl() { return location.origin + location.pathname + '?w=' + LP.wish.list().map(encodeURIComponent).join(','); }
  function render() {
    var head = qs('[data-wl-head]');
    if (shared) {
      var mineSet = LP.wish.list(), missing = shared.filter(function (h) { return mineSet.indexOf(h) < 0; });
      head.innerHTML = '<p class="crumbs"><a href="index.html">Home</a> / Wishlist</p><h1>A wishlist shared with you</h1><p>' + shared.length + ' saved piece' + (shared.length === 1 ? '' : 's') + '. Sizes in stock are as of today.</p>';
      root.innerHTML = (shared.length ? '<div class="tl-wl-bar"><p class="muted">Viewing a shared list. Adding to your bag works as usual.</p><div class="tl-wl-actions">' + (missing.length ? '<button type="button" class="btn btn-line btn-sm" data-wl-saveall>Save all ' + missing.length + ' to my wishlist</button>' : '') + '<a class="btn btn-soft btn-sm" href="wishlist.html">Open my wishlist</a></div></div><div class="grid">' + shared.map(function (h) { return LP.card(LP.byH[h]); }).join('') + '</div>'
        : '<div class="empty-state"><h3>This shared list is empty</h3><p>The pieces on it may no longer be in the shop.</p><a class="btn btn-primary" href="shop.html?new=1">Shop new arrivals</a></div>');
      return;
    }
    var l = LP.wish.list(), k = LP.kids.active();
    head.innerHTML = '<p class="crumbs"><a href="index.html">Home</a> / Wishlist</p><h1>Your wishlist</h1><p>' + (l.length ? l.length + ' saved piece' + (l.length === 1 ? '' : 's') + (k ? ', with what is in stock for ' + esc(k.name || 'your child') : '') + '.' : 'Tap the heart on anything you love and it will wait for you here.') + '</p>';
    if (!l.length) { root.innerHTML = '<div class="empty-state"><h3>Nothing saved yet</h3><p>Hearts live on every product. Save a few and come back when you are ready.</p><a class="btn btn-primary" href="shop.html?new=1">Shop new arrivals</a></div>'; return; }
    var inn = l.filter(function (h) { return LP.inStock(LP.byH[h]); }).length;
    root.innerHTML = '<div class="tl-wl-bar"><p><b>' + inn + ' of ' + l.length + '</b> in stock today</p><div class="tl-wl-actions"><button type="button" class="btn btn-line btn-sm" data-wl-share>Copy a link to share this list</button></div></div><div class="grid">' +
      l.map(function (h) {
        var p = LP.byH[h];
        return LP.card(p, { extra: '<span class="tl-wl-row">' + (LP.inStock(p) ? '<button type="button" class="btn btn-primary btn-sm" data-wl-move="' + esc(h) + '">Move to bag</button>' : '<a class="btn btn-line btn-sm" href="product.html?h=' + encodeURIComponent(h) + '">Tell me when it\'s back</a>') + '<button type="button" class="linkbtn" data-wl-remove="' + esc(h) + '">Remove</button></span>' });
      }).join('') + '</div><p class="demo-note">Your wishlist is saved on this device in this preview. With Shopify connected it would follow you to any device when you sign in.</p>';
  }
  function recent() {
    var r = LP.recent.list().filter(function (h) { return !LP.wish.has(h); }), sec = qs('[data-wl-recent]');
    sec.hidden = !r.length; if (r.length) LP.rail(qs('#rail-recent'), r.map(function (h) { return LP.byH[h]; }));
  }
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-wl-remove]'))) { LP.wish.toggle(b.getAttribute('data-wl-remove')); LP.toast('Removed from your wishlist.'); }
    else if ((b = t.closest('[data-wl-move]'))) {
      var h = b.getAttribute('data-wl-move'), p = LP.byH[h], before = LP.bag.count();
      pending = h; LP.quickAdd(h, b.closest('.pc'));
      if (LP.bag.count() > before) moved(h);
    }
    else if (t.closest('[data-wl-share]')) { copy(shareUrl(), 'Link copied. Anyone who opens it sees this list.'); }
    else if (t.closest('[data-wl-saveall]')) { shared.forEach(function (h) { if (!LP.wish.has(h)) LP.wish.toggle(h); }); LP.toast('Saved to your wishlist.'); }
  }, true);
  function moved(h) { pending = null; if (LP.wish.has(h)) LP.wish.toggle(h); }
  var lastCount = LP.bag.count();
  LP.on(function (w) {
    if (w === 'bag') { var c = LP.bag.count(); if (pending && c > lastCount && LP.bag.items().some(function (x) { return x.h === pending; })) { var h = pending; setTimeout(function () { moved(h); }, 0); } lastCount = c; }
    if (w === 'wish' || w === 'kids') { render(); recent(); }
  });
  function copy(text, msg) {
    function done() { LP.toast(msg); }
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  LP.onKidChange = function () { render(); };
  window.LPWL = { shareUrl: shareUrl };
  render(); recent();
})();
