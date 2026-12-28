/* Wishlist: saved pieces, add to bag, start a gift bag from them, share as a link (?w=handle,handle). */
(function () {
  'use strict';
  var $ = LF.$, esc = LF.esc;
  var BUDGETS = [2500, 5000, 7500, 10000, 15000];
  var shared = (LF.param('w') || '').split(',').filter(function (h) { return LF.byH[h]; });
  var viewingShared = shared.length > 0;

  function items() {
    var hs = viewingShared ? shared : LF.wish.list();
    return hs.map(function (h) { return LF.byH[h]; }).filter(Boolean);
  }
  function budgetFor(c) { for (var i = 0; i < BUDGETS.length; i++) if (BUDGETS[i] >= c) return BUDGETS[i]; return Math.ceil(c / 2500) * 2500; }

  function render() {
    var L = items();
    var avail = L.filter(function (p) { return LF.avail(p).length; });
    $('[data-wl-h]').textContent = viewingShared ? 'A wishlist to shop from' : 'Your wishlist';
    $('[data-wl-sub]').textContent = L.length ? LF.plural(L.length, 'piece') + (viewingShared ? ' someone saved for you to see.' : ' saved on this device.') : '';
    var sh = $('[data-wl-shared]');
    sh.hidden = !viewingShared;
    if (viewingShared) sh.innerHTML = '<p>' + LF.icon('link') + '<span>You are looking at a shared list. Save it to keep these pieces in your own wishlist.</span></p><button class="btn btn--sm" type="button" data-wl-keep>Save to my wishlist</button><a class="textbtn" href="wishlist.html">See my own wishlist</a>';

    var act = $('[data-wl-act]');
    if (avail.length) {
      var singles = avail.filter(function (p) { return !LF.multi(p); });
      var total = avail.reduce(function (t, p) { return t + LF.defaultV(p)[2]; }, 0);
      var gb = 'gift-bag.html?budget=' + budgetFor(total) / 100 + '&i=' + avail.slice(0, 18).map(function (p) { return p.h + ':' + LF.defaultV(p)[0]; }).join(',');
      act.innerHTML = (singles.length ? '<button class="btn" type="button" data-wl-all>' + LF.icon('bag') + 'Add ' + (singles.length === avail.length ? 'all' : singles.length) + ' to bag</button>' : '') +
        '<a class="btn btn--coral" href="' + esc(gb) + '">' + LF.icon('bagplus') + 'Put them in a gift bag</a>' +
        (!viewingShared ? '<button class="btn btn--ghost" type="button" data-wl-share>' + LF.icon('link') + 'Share list</button>' : '') +
        (singles.length && singles.length < avail.length ? '<p class="fine">' + (avail.length - singles.length === 1 ? '1 piece needs a size or scent picked on its page first.' : (avail.length - singles.length) + ' pieces need a size or scent picked on their pages first.') + '</p>' : '');
    } else act.innerHTML = '';

    var grid = $('[data-wl-grid]'), empty = $('[data-wl-empty]');
    if (!L.length) {
      grid.innerHTML = ''; grid.hidden = true; empty.hidden = false;
      var picks = LF.P.filter(LF.giftable).slice(0, 8);
      empty.innerHTML = '<div class="empty wl-empty"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#il-her"/></svg><p class="h3">Nothing saved yet</p><p class="muted">Tap the heart on anything in the shop and it will wait for you here.</p></div>' +
        '<h2 class="h3 wl-pop">Popular at the shop right now</h2><div class="grid">' + picks.map(function (p) { return LF.card(p); }).join('') + '</div>';
      return;
    }
    grid.hidden = false; empty.hidden = true;
    grid.innerHTML = L.map(function (p) {
      var ok = LF.avail(p).length;
      return LF.card(p, { extra: '<div class="wl-tools">' + (ok ? '' : '<span class="badge badge--note">Sold out</span>') + (viewingShared ? '' : '<button class="textbtn" type="button" data-wl-rm="' + esc(p.h) + '">Remove</button>') + '</div>' });
    }).join('');
  }

  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-wl-rm]'))) {
      var h = t.getAttribute('data-wl-rm'), p = LF.byH[h];
      LF.wish.remove(h);
      LF.toast('<span>Removed ' + esc(p.t) + '</span><button type="button" data-wl-undo="' + esc(h) + '">Undo</button>', 4200);
      var next = $('[data-wl-grid] .pc .pc-title') || $('[data-wl-act] .btn') || $('#main');
      if (next && next.focus) next.focus({ preventScroll: true });
      return;
    }
    if ((t = e.target.closest('[data-wl-undo]'))) { LF.wish.toggle(t.getAttribute('data-wl-undo')); LF.toast('Back on your wishlist'); return; }
    if (e.target.closest('[data-wl-all]')) {
      var added = 0;
      items().forEach(function (p) { if (LF.avail(p).length && !LF.multi(p)) { LF.cart.add(LF.defaultV(p)[0], 1); added++; } });
      var multi = items().filter(function (p) { return LF.multi(p); }).length;
      LF.bump();
      LF.toast(LF.icon('check') + '<span>Added ' + LF.plural(added, 'piece') + ' to your bag' + (multi ? '. ' + LF.plural(multi, 'piece') + ' need a size or scent picked first.' : '') + '</span><button type="button" data-open="cart">View bag</button>', 5000);
      return;
    }
    if (e.target.closest('[data-wl-share]')) {
      var url = location.href.split('?')[0].split('#')[0] + '?w=' + LF.wish.list().join(',');
      var ok = function () { LF.toast(LF.icon('link') + '<span>Link copied. Anyone who opens it sees this list.</span>'); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(ok, function () { prompt('Copy this link', url); });
      else prompt('Copy this link', url);
      return;
    }
    if (e.target.closest('[data-wl-keep]')) {
      shared.forEach(function (h) { if (!LF.wish.has(h)) LF.wish.toggle(h); });
      viewingShared = false;
      history.replaceState(null, '', location.pathname);
      LF.toast(LF.icon('heart') + '<span>Saved ' + LF.plural(shared.length, 'piece') + ' to your wishlist</span>');
      render();
    }
  });
  LF.on(function (what) { if (what === 'lf_wish_v1' && !viewingShared) render(); });
  render();
})();
