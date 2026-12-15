/* GiGi's Bham concept — homepage. Every block reads the published website content,
   so what staff change in the dashboard's Website editor shows up here. */
(function () {
  'use strict';
  var G = window.GG, U = window.GGUI, L = window.GGLook, esc = G.esc, $ = U.$, $$ = U.$$;
  var S = G.site();
  function inStock(p) { return p.inStock; }
  function mine(list) { var d = G.dept(); return d ? list.filter(function (p) { return G.inDept(p, d); }) : list; }
  function stk(h) { return 'img/st/' + h + '.webp'; }
  var HAS = {}; (window.GG_STICKERS || []).forEach(function (h) { HAS[h] = 1; });

  /* cover */
  function cover() {
    var h = S.hero;
    $('#heroIssue').textContent = h.issue || ''; $('#heroH').textContent = h.headline; $('#heroSub').textContent = h.sub;
    var c = $('#heroCta'); c.textContent = h.cta; c.href = h.ctaHref || 'shop.html?new=1';
    var st = (h.stickers || []).filter(function (x) { return HAS[x] && G.product(x); }).slice(0, 5);
    $('#heroArt').innerHTML = '<span class="cover__tape" aria-hidden="true"></span>' +
      '<div class="cover__photo"><img src="' + esc(h.photo) + '" alt="Two girls laughing outside the store, in GiGi’s sweaters" fetchpriority="high"></div>' +
      '<span class="burst cover__burst" aria-hidden="true">Be<br>you!</span>' +
      st.map(function (x, i) { var p = G.product(x); return '<a class="stk stk--' + (i + 1) + '" href="' + U.pUrl(p) + '" aria-label="' + esc(p.t) + '"><img src="' + stk(x) + '" alt="" ' + (i < 2 ? '' : 'loading="lazy"') + '></a>'; }).join('');
    requestAnimationFrame(function () { $('#cover').classList.add('is-in'); });
  }

  /* three doors: the size range is the graphic, and the chips go straight to that size */
  function doors() {
    var defs = [['tween', 'multi-stripe-shirt-26', 'Girls’ sizes 7 to 16. You’ve got smarts, heart, and energy.'], ['junior', 'black-check-ruffle-cardigan', 'Junior sizes XS to L, plus denim by waist.'], ['women', 'blue-gingham-ruffle-blouse', 'For moms. We appreciate the beauty of every girl, even the grown-up ones!']];
    $('#doors').innerHTML = defs.map(function (d) {
      var k = d[0], D = G.DEPTS[k], n = G.products().filter(function (p) { return p.inStock && G.inDept(p, k) && p.d !== 'all'; }).length;
      var sf = G.SIZE_FILTERS[k === 'tween' ? 'tween' : 'junior'];
      return '<div class="door door--' + k + '">' + (HAS[d[1]] ? '<img class="door__stk" src="' + stk(d[1]) + '" alt="" loading="lazy">' : '') +
        '<div class="door__range" aria-hidden="true">' + D.range + '</div><h2 class="door__name d3">Shop ' + D.name + '</h2><p style="max-width:22em">' + d[2] + '</p>' +
        '<p class="small" style="font-weight:700">' + n + ' pieces in stock. Jump to a size:</p>' +
        '<div class="door__sizes">' + sf.map(function (s) { return '<a class="chip" href="shop.html?d=' + k + '&size=' + s[0] + '&stock=1" aria-label="' + D.name + ' size ' + s[1] + '">' + s[1] + '</a>'; }).join('') + '</div>' +
        '<a class="btn ' + (k === 'women' ? 'btn--white' : 'btn--ink') + '" href="shop.html?d=' + k + '">Shop all ' + D.name + '</a></div>';
    }).join('');
  }

  function rails() {
    var all = G.products().filter(inStock), d = G.dept();
    var nw = mine(all.filter(function (p) { return p.nw || G.isNew(p); })).sort(function (a, b) { return (a.nw || 99) - (b.nw || 99) || (a.pub < b.pub ? 1 : -1); });
    if (nw.length < 4) nw = mine(all).slice(0, 10);
    $('#newRail').innerHTML = nw.slice(0, 10).map(function (p) { return U.card(p); }).join('');
    $('#newNote').textContent = d ? 'Showing ' + G.DEPTS[d].name + '. Change who you’re shopping for at the top of the page.' : 'Fresh on the racks at Heights Village and online.';
    $('#newAll').href = 'shop.html?new=1' + (d ? '&d=' + d : '');
    // trending = staff picks from the Website editor (falls back to best sellers)
    var tr = (S.trending || []).map(G.product).filter(function (p) { return p && !p.hidden && p.inStock; });
    var feat = G.products().filter(function (p) { return p.feat && p.inStock; });
    feat.forEach(function (p) { if (tr.indexOf(p) === -1) tr.unshift(p); });
    if (tr.length < 5) all.filter(function (p) { return p.bs != null; }).sort(function (a, b) { return a.bs - b.bs; }).forEach(function (p) { if (tr.length < 5 && tr.indexOf(p) === -1) tr.push(p); });
    $('#trend').innerHTML = tr.slice(0, 5).map(function (p) { return U.card(p); }).join('');
    var best = mine(all.filter(function (p) { return p.bs != null; })).sort(function (a, b) { return a.bs - b.bs; });
    $('#bestRail').innerHTML = best.slice(0, 10).map(function (p, i) { return U.card(p, { rank: i + 1 }); }).join('');
    var gd = all.filter(function (p) { return p.occ.indexOf('gameday') > -1; });
    $('#gdRail').innerHTML = mine(gd).concat(gd).filter(function (p, i, a) { return a.indexOf(p) === i; }).slice(0, 8).map(function (p) { return U.card(p); }).join('');
    var ex = all.filter(function (p) { return p.g === 'accessories'; }).slice(0, 4);
    if (ex.length) {
      $('#extras-sec').hidden = false;
      var gift = G.meta.gift;
      $('#extras').innerHTML = ex.slice(0, gift ? 3 : 4).map(function (p) { return U.card(p); }).join('') +
        (gift ? '<article class="pc"><a class="pc__media" href="gift-cards.html" style="background:var(--hot);display:grid;place-items:center" aria-label="GiGi’s gift card"><span class="d2" aria-hidden="true">$' + gift.amounts[0] + '–$' + gift.amounts[gift.amounts.length - 1] + '</span></a><div class="pc__body"><span class="pc__brand">GiGi’s Bham</span><a class="pc__title" href="gift-cards.html">GiGi’s gift card</a><span class="pc__stock">Sent by email</span></div></article>' : '');
    }
  }

  /* shop the look: one outfit per occasion tab, sized and added together */
  function looks() {
    var occs = ['gameday', 'school', 'vacation', 'special', 'casual', 'seasonal'], all = G.outfits(), d = G.dept(), cur = '';
    function pick(o) { var l = all.filter(function (x) { return x.occ === o; }); var m = d ? l.filter(function (x) { return x.dept === (d === 'women' ? 'junior' : d); }) : l; return (m.length ? m : l)[0]; }
    var have = occs.filter(pick); if (!have.length) { $('#shop-the-look').hidden = true; return; }
    function show(o) {
      cur = o;
      $('#lookTabs').innerHTML = have.map(function (x) { return '<button type="button" class="chip" role="tab" aria-selected="' + (x === o) + '" aria-pressed="' + (x === o) + '" data-occ="' + x + '">' + G.OCCS[x] + '</button>'; }).join('');
      L.shop($('#lookBox'), pick(o), { more: true });
    }
    $('#lookTabs').onclick = function (e) { var b = e.target.closest('[data-occ]'); if (b) show(b.dataset.occ); };
    show(have.indexOf('seasonal') > -1 ? 'seasonal' : have[0]);
  }

  function brands() {
    var have = {}; (G.meta.brands || []).forEach(function (b) { have[b.n.toLowerCase()] = b.n; });
    var list = (S.brands || []).map(function (n) { return { n: n, real: have[n.toLowerCase()] }; });
    var one = list.map(function (b) { return '<a href="' + (b.real ? 'shop.html?brand=' + encodeURIComponent(b.real) : 'brands.html') + '">' + esc(b.n) + '</a>'; }).join('');
    $('#brandTrack').innerHTML = one + one.replace(/<a /g, '<a aria-hidden="true" tabindex="-1" ');
  }
  function gameday() {
    $('#gdChips').innerHTML = '<a class="chip" href="gameday.html?team=crimson"><span class="sw sw--split" style="--a:#9E1B32;--b:#fff"></span>Crimson and white</a><a class="chip" href="gameday.html?team=navy-orange"><span class="sw sw--split" style="--a:#0C2340;--b:#E87722"></span>Navy and orange</a>';
  }
  function seasonal() {
    var art = { christmas: 'red-merry-sweater', sweaters: 'leopard-pullover', pajamas: 'ornament-print-pj-set', coats: 'green-gingham-puffer-vest', gameday: 'grey-roll-tide-sweatshirt-llm', denim: 'dk-ind-destructed-barrel-crop' };
    // order comes from Marketing > Featured collections; titles, blurbs and on/off from the Website editor
    var byId = {}; (S.seasonal || []).forEach(function (s) { byId[s.id] = s; });
    var ids = (G.mkt().featured || []).slice(); (S.seasonal || []).forEach(function (s) { if (ids.indexOf(s.id) === -1) ids.push(s.id); });
    var list = ids.map(function (id) { return byId[id] || (G.COLLECTIONS[id] ? { id: id, on: true, title: G.COLLECTIONS[id].title, blurb: '' } : null); }).filter(function (s) { return s && s.on && G.COLLECTIONS[s.id]; }).slice(0, 4);
    $('#seas').innerHTML = list.map(function (s) {
      var n = G.products().filter(function (p) { return p.inStock && G.COLLECTIONS[s.id].test(p); }).length;
      return '<a class="seas__t" href="shop.html?col=' + s.id + '">' + (HAS[art[s.id]] ? '<img src="' + stk(art[s.id]) + '" alt="" loading="lazy">' : '') + '<h3 class="ital">' + esc(s.title) + '</h3><p>' + esc(s.blurb) + '</p><p class="small" style="font-weight:700">' + n + ' pieces</p></a>';
    }).join('');
    $('#seas').closest('section').hidden = !list.length;
  }
  function gallery() {
    var pages = []; G.books().forEach(function (b) { b.pages.forEach(function (p) { pages.push(p); }); });
    var photos = pages.filter(function (p) { return !/^img\/looks\//.test(p.img); }), boards = pages.filter(function (p) { return /^img\/looks\//.test(p.img); });
    var mix = []; while (photos.length || boards.length) { if (photos.length) mix.push(photos.shift()); if (boards.length) mix.push(boards.shift()); }
    $('#gal').innerHTML = mix.slice(0, 5).map(function (p) { return '<div class="gal__i">' + L.board(p, { w: 700 }) + '</div>'; }).join('');
  }
  function visit() {
    var st = S.store;
    $('#visAddr').innerHTML = esc(st.addr1) + '<br>' + esc(st.addr2);
    $('#visHours').innerHTML = st.hours.map(function (h) { return '<div><span>' + esc(h[0]) + '</span><b>' + esc(h[1]) + '</b></div>'; }).join('');
    $('#visDir').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('GiGi\'s ' + st.addr1 + ' ' + st.addr2);
    var t = $('#visTel'); t.textContent = 'Call ' + st.phone; t.href = 'tel:+1' + st.phone.replace(/\D/g, '');
  }
  function newsletter() {
    var p = S.promo, sec = $('#newsletter'); if (!p || !p.on) { sec.hidden = true; return; }
    $('#nlTitle').textContent = p.title; $('#nlText').textContent = p.text;
    $('#nlForm').addEventListener('submit', function (e) {
      e.preventDefault(); var v = $('#nlEmail').value.trim(), ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
      $('#nlErr').hidden = ok; if (!ok) { $('#nlEmail').focus(); return; }
      $('#nlForm').innerHTML = '<div class="card"><p class="d4">You’re on the list.</p><p style="margin-top:6px">Your first-order code is <b>' + esc(p.code || 'Be You') + '</b>. (Demonstration: no email was sent.)</p></div>';
    });
  }
  cover(); doors(); rails(); looks(); brands(); gameday(); seasonal(); gallery(); visit(); newsletter();
  document.addEventListener('gg:dept', function () { rails(); looks(); });
})();
