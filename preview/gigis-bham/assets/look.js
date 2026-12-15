/* GiGi's Bham concept — outfit boards with hotspots + the "shop the look" picker. */
(function () {
  'use strict';
  var G = window.GG, U = window.GGUI, esc = G.esc, money = G.money, $ = U.$, $$ = U.$$;

  /* photo/board with product hotspots. item = outfit {img,items} or lookbook page {img,spots} */
  function board(item, o) {
    o = o || {}; var spots = item.items || item.spots || [];
    if (!item.img) return '<div class="board board--auto" data-board>' + spots.slice(0, 2).map(function (s, i) { var p = G.product(s.h); return p ? '<img class="ba ba--' + i + '" src="' + G.img(p.im[0].s, 600) + '" alt="' + esc(p.t) + '" loading="lazy">' : ''; }).join('') +
      spots.slice(0, 2).map(function (s, i) { var p = G.product(s.h); return p ? '<button type="button" class="spot" style="left:' + s.x + '%;top:' + s.y + '%" data-spot="' + esc(s.h) + '" data-i="' + i + '" aria-label="Show ' + esc(p.t) + '"></button>' : ''; }).join('') + '</div>';
    return '<div class="board" data-board>' +
      '<img src="' + G.img(item.img, o.w || 1000) + '" alt="' + esc(o.alt || item.name || item.caption || 'Outfit') + '" loading="' + (o.eager ? 'eager' : 'lazy') + '" width="' + (item.w || 1200) + '" height="' + (item.h || 1500) + '">' +
      spots.map(function (s, i) { var p = G.product(s.h); if (!p) return ''; return '<button type="button" class="spot" style="left:' + s.x + '%;top:' + s.y + '%" data-spot="' + esc(s.h) + '" data-i="' + i + '" aria-label="Show ' + esc(p.t) + '"></button>'; }).join('') + '</div>';
  }
  /* popover on a hotspot (lookbook + gallery) */
  document.addEventListener('click', function (e) {
    var s = e.target.closest('[data-spot]'), old = document.querySelector('.pop');
    if (old && (!s || old.dataset.for !== s.dataset.spot + s.dataset.i)) old.remove();
    if (!s) return; var b = s.closest('[data-board]'); if (!b || b.hasAttribute('data-pick')) return;
    if (old && old.dataset.for === s.dataset.spot + s.dataset.i) { old.remove(); return; }
    var p = G.product(s.dataset.spot); if (!p) return;
    var pop = document.createElement('div'); pop.className = 'pop'; pop.dataset.for = s.dataset.spot + s.dataset.i;
    var x = parseFloat(s.style.left), y = parseFloat(s.style.top);
    pop.style.left = (x > 55 ? 'auto' : 'calc(' + x + '% + 14px)'); if (x > 55) pop.style.right = 'calc(' + (100 - x) + '% + 14px)';
    pop.style.top = (y > 62 ? 'auto' : 'calc(' + y + '% + 14px)'); if (y > 62) pop.style.bottom = 'calc(' + (100 - y) + '% + 14px)';
    pop.innerHTML = '<img src="' + G.img(p.im[0].s, 160) + '" alt=""><div><b>' + esc(p.t) + '</b><span class="small">' + money(p.p) + '<br>' + esc(U.stockLine(p)) + '</span><br>' +
      '<button type="button" class="link small" data-qview="' + esc(p.h) + '">Quick view</button></div>';
    b.appendChild(pop);
  });

  /* the interactive picker: choose pieces, choose a size for each, add them together */
  function shop(el, outfit, o) {
    o = o || {};
    var items = outfit.items.map(function (s) { return G.product(s.h); }).filter(Boolean);
    var st = items.map(function (p) { var a = U.avail(p); return { on: p.inStock, k: a.length === 1 ? a[0].k : '' }; });
    function draw() {
      var total = 0, n = 0, missing = 0;
      st.forEach(function (s, i) { if (s.on) { n++; total += items[i].p; if (!s.k) missing++; } });
      el.innerHTML = '<div class="look">' +
        '<div>' + board(outfit, { eager: o.eager }).replace('data-board', 'data-board data-pick') + '</div>' +
        '<div><p class="muted small">' + esc([G.OCCS[outfit.occ], G.DEPTS[outfit.dept] && G.DEPTS[outfit.dept].name].filter(Boolean).join(', ')) + '</p>' +
        '<h3 class="d3" style="margin:2px 0 14px">' + esc(outfit.name) + '</h3><div class="look__items">' +
        items.map(function (p, i) {
          var s = st[i];
          return '<div class="li' + (s.on ? ' is-on' : ' is-off') + '" data-li="' + i + '">' +
            '<input class="check" type="checkbox" ' + (s.on ? 'checked ' : '') + (p.inStock ? '' : 'disabled ') + 'data-on="' + i + '" aria-label="Include ' + esc(p.t) + '">' +
            '<a href="' + U.pUrl(p) + '"><img class="li__img" src="' + G.img(p.im[0].s, 200) + '" alt="' + esc(p.t) + '" loading="lazy"></a>' +
            '<div><span class="small muted">' + esc(p.b) + '</span><br><a class="pc__title" href="' + U.pUrl(p) + '">' + esc(p.t) + '</a> <b style="white-space:nowrap">' + money(p.p) + '</b>' +
            (p.inStock ? '<div class="li__sizes" role="group" aria-label="Size for ' + esc(p.t) + '">' + p.sz.map(function (z) { return '<button type="button" class="chip' + (z.a ? '' : ' is-out') + (s.k === z.k ? ' is-on' : '') + '" ' + (z.a ? 'data-sz="' + i + '|' + esc(z.k) + '"' : 'disabled') + ' aria-pressed="' + (s.k === z.k) + '" aria-label="Size ' + esc(G.sizeLabel(z)) + (z.a ? '' : ', sold out') + '">' + esc(z.l) + '</button>'; }).join('') + '</div>' +
              (s.on && !s.k && o.nudge ? '<p class="err" style="margin-top:6px">Pick a size for this piece.</p>' : '')
              : '<p class="small" style="margin-top:6px">Sold out online right now.</p>') + '</div></div>';
        }).join('') + '</div>' +
        '<div class="look__sum"><div><b style="font-size:1.3rem">' + money(total) + '</b><br><span class="small muted">' + n + ' piece' + (n === 1 ? '' : 's') + ' selected</span></div>' +
        '<button type="button" class="btn" data-addlook ' + (n ? '' : 'disabled') + '>' + (n === items.length && n > 1 ? 'Add the whole outfit' : n > 1 ? 'Add ' + n + ' pieces to bag' : 'Add to bag') + '</button></div>' +
        (o.more ? '<p style="margin-top:18px"><a class="link" href="looks.html">See every outfit</a></p>' : '') + '</div></div>';
    }
    el.onclick = function (e) {
      var t = e.target;
      if (t.matches('[data-on]')) { st[+t.dataset.on].on = t.checked; o.nudge = false; draw(); return; }
      var z = t.closest('[data-sz]'); if (z) { var v = z.dataset.sz.split('|'); st[+v[0]].k = v[1]; st[+v[0]].on = true; draw(); return; }
      var sp = t.closest('[data-spot]'); if (sp) { var row = el.querySelector('[data-li="' + sp.dataset.i + '"]'); if (row) { row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); row.style.boxShadow = '6px 6px 0 var(--ink)'; setTimeout(function () { row.style.boxShadow = ''; }, 900); } return; }
      if (t.closest('[data-addlook]')) {
        var need = st.some(function (s) { return s.on && !s.k; });
        if (need) { o.nudge = true; draw(); U.toast('Pick a size for each piece you’re adding.'); return; }
        var n = 0; st.forEach(function (s, i) { if (s.on && U.addBag(items[i].h, s.k, true)) n++; });
        U.toast(n + ' piece' + (n === 1 ? '' : 's') + ' from “' + esc(outfit.name) + '” added. <a href="cart.html">View bag</a>'); U.open('bagDrawer');
      }
    };
    draw();
  }
  window.GGLook = { board: board, shop: shop };
})();
