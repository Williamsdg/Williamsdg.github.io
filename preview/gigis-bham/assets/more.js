/* GiGi's Bham concept — looks, lookbook, Style Finder, wishlist, gift cards, bag, account, forms. */
(function () {
  'use strict';
  var G = window.GG, U = window.GGUI, L = window.GGLook, esc = G.esc, money = G.money, $ = U.$, $$ = U.$$;
  var page = document.body.getAttribute('data-page'), S = G.site();
  var EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

  /* store details on any page */
  function store() {
    var st = S.store, dir = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('GiGi\'s ' + st.addr1 + ' ' + st.addr2);
    $$('[data-store-hours]').forEach(function (e) { e.innerHTML = st.hours.map(function (h) { return '<div><span>' + esc(h[0]) + '</span><b>' + esc(h[1]) + '</b></div>'; }).join(''); });
    $$('[data-store-dir]').forEach(function (e) { e.href = dir; });
    $$('[data-store-tel]').forEach(function (e) { e.textContent = 'Call ' + st.phone; e.href = 'tel:+1' + st.phone.replace(/\D/g, ''); });
    $$('[data-store-email]').forEach(function (e) { e.textContent = st.email; e.href = 'mailto:' + st.email; });
    $$('[data-store-addr-inline]').forEach(function (e) { e.textContent = st.addr1 + ', ' + st.addr2; });
  }

  /* ---------- shop the look ---------- */
  function outfitTotal(o) { return o.items.reduce(function (n, i) { var p = G.product(i.h); return n + (p ? p.p : 0); }, 0); }
  function openOutfit(o) { var box = U.modal('<div class="modal__pad"><div id="lkModal"></div></div>'); L.shop($('#lkModal', box), o, {}); }
  function looks() {
    var occs = ['', 'gameday', 'school', 'vacation', 'special', 'casual', 'seasonal'], q = new URLSearchParams(location.search), cur = q.get('occ') || '';
    function draw() {
      var d = G.dept(), dd = d === 'women' ? 'junior' : d, all = G.outfits();
      var list = all.filter(function (o) { return (!cur || o.occ === cur) && (!dd || o.dept === dd); });
      $('#lkTabs').innerHTML = occs.map(function (o) { var n = all.filter(function (x) { return (!o || x.occ === o) && (!dd || x.dept === dd); }).length; return n || !o ? '<button type="button" class="chip" data-occ="' + o + '" aria-pressed="' + (o === cur) + '">' + (o ? G.OCCS[o] : 'All outfits') + '<small>' + n + '</small></button>' : ''; }).join('');
      $('#lkNote').textContent = d ? 'Showing ' + G.DEPTS[d].name + ' outfits. Change who you’re shopping for at the top of the page.' : '';
      $('#lkGrid').innerHTML = list.length ? list.map(function (o) {
        return '<button type="button" class="lk" data-lk="' + esc(o.id) + '" aria-label="Open outfit: ' + esc(o.name) + '"><div class="board"><img src="' + G.img(o.img, 700) + '" alt="" loading="lazy" width="1200" height="1500"></div><div class="lk__meta"><b class="d4">' + esc(o.name) + '</b><span>' + money(outfitTotal(o)) + '</span></div><p class="small muted" style="padding:0 2px">' + esc(G.OCCS[o.occ] || '') + ', ' + esc(G.DEPTS[o.dept] ? G.DEPTS[o.dept].name : '') + ', ' + o.items.length + ' pieces</p></button>';
      }).join('') : '<div class="empty" style="grid-column:1/-1"><p class="d4">No outfits here yet.</p><p class="muted" style="margin-top:6px">Try another occasion, or choose Everyone at the top of the page.</p></div>';
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-occ]'); if (t && t.closest('#lkTabs')) { cur = t.dataset.occ; draw(); return; }
      var k = e.target.closest('[data-lk]'); if (k) { var o = G.outfit(k.dataset.lk); if (o) openOutfit(o); }
    });
    document.addEventListener('gg:dept', draw);
    draw();
    function fromHash() { var hash = location.hash.slice(1); if (hash) { var o = G.outfit(hash); if (o && o.status === 'published') setTimeout(function () { openOutfit(o); }, 150); } }
    window.addEventListener('hashchange', fromHash); fromHash();
  }

  /* ---------- lookbook ---------- */
  function lookbook() {
    var books = G.books(), cur = new URLSearchParams(location.search).get('book') || (books[0] && books[0].id);
    if (!books.length) { $('#lb').innerHTML = '<div class="empty" style="grid-column:1/-1"><p class="d4">The next lookbook is on its way.</p></div>'; return; }
    function draw() {
      var b = books.filter(function (x) { return x.id === cur; })[0] || books[0];
      $('#lbTitle').textContent = b.title; $('#lbSeason').textContent = b.season || '';
      $('#lbTabs').innerHTML = books.length > 1 ? books.map(function (x) { return '<button type="button" class="chip" data-book="' + esc(x.id) + '" aria-pressed="' + (x.id === b.id) + '">' + esc(x.title) + '</button>'; }).join('') : '';
      $('#lb').innerHTML = b.pages.map(function (pg, i) {
        var prods = (pg.spots || []).map(function (s) { return G.product(s.h); }).filter(Boolean);
        return '<article class="lb__pg">' + L.board(pg, { eager: i < 2, alt: pg.caption }) +
          '<p class="lb__cap ital"><span class="lb__n">' + (i + 1) + '/' + b.pages.length + '</span><span>' + esc(pg.caption || '') + '</span></p>' +
          '<div class="lb__tags">' + prods.map(function (p) { return '<a class="chip" href="' + U.pUrl(p) + '">' + esc(p.t) + '<small>' + money(p.p) + '</small></a>'; }).join('') +
          (prods.length ? '<button type="button" class="btn btn--sm" data-shop-pg="' + i + '">Shop this look</button>' : '') + '</div></article>';
      }).join('');
      $('#lb').onclick = function (e) { var t = e.target.closest('[data-shop-pg]'); if (!t) return; var pg = b.pages[+t.dataset.shopPg]; openOutfit({ id: pg.id, name: pg.caption || b.title, occ: '', dept: '', img: pg.img, w: pg.w, h: pg.h, items: pg.spots }); };
    }
    $('#lbTabs').onclick = function (e) { var t = e.target.closest('[data-book]'); if (t) { cur = t.dataset.book; draw(); } };
    draw();
  }

  /* ---------- Style Finder: rules over the live catalog, nothing stored ---------- */
  function finder() {
    var el = $('#qz'), step = 0, a = { d: G.dept() || '', size: '', colors: [], style: '', occ: '', max: '' };
    var STYLES = [
      ['preppy', 'Preppy and polished', 'Plaid, stripes, collars, tweed', /plaid|gingham|stripe|collar|tweed|cardigan|pleat|scallop|varsity|check|polo/],
      ['sporty', 'Sporty', 'Sweatshirts, tanks, joggers', /sweatshirt|hoodie|hood|jogger|tank|short|athletic|legging|tee|varsity/],
      ['sweet', 'Sweet and girly', 'Ruffles, bows, puff sleeves', /ruffle|bow|puff|floral|lace|smock|eyelet|tiered|heart|peplum|flower/],
      ['cozy', 'Cozy', 'Knits, fleece, fuzzy things', /sweater|fleece|fuzzy|plush|knit|cord|cozy|velour|fur|cable/],
      ['trend', 'Trend-forward', 'Wide legs, crops, statement pieces', /wide leg|barrel|crop|halter|metallic|leopard|denim|flare|baggy|asymmetric|sequin|suede/]
    ];
    var OCC = [['', 'Anything'], ['school', 'School and everyday'], ['gameday', 'Game day'], ['special', 'A special occasion'], ['holiday', 'The holidays'], ['cozy', 'Cozy at home'], ['vacation', 'A trip']];
    var MAX = [['30', 'Under $30'], ['50', 'Under $50'], ['75', 'Under $75'], ['', 'No limit']];
    function results() {
      var sty = STYLES.filter(function (s) { return s[0] === a.style; })[0];
      return G.products().filter(function (p) {
        return p.inStock && p.d !== 'all' && G.inDept(p, a.d) && G.hasSize(p, a.size, true) && (!a.max || p.p <= +a.max);
      }).map(function (p) {
        var s = 0, why = [];
        if (a.colors.length && p.col.some(function (c) { return a.colors.indexOf(c) > -1; })) { s += 3; why.push('color'); }
        if (sty && sty[3].test(p.t.toLowerCase())) { s += 3; why.push('style'); }
        if (a.occ && p.occ.indexOf(a.occ) > -1) { s += 3; why.push('occasion'); }
        if (p.bs != null) s += 1;
        return { p: p, s: s, why: why };
      }).filter(function (r) { return (!a.occ || a.occ === 'school' || r.why.indexOf('occasion') > -1 || r.s >= 3); }).sort(function (x, y) { return y.s - x.s || (x.p.pub < y.p.pub ? 1 : -1); });
    }
    function sizeOpts() { var sf = G.SIZE_FILTERS[a.d === 'tween' ? 'tween' : 'junior']; return sf.map(function (s) { return '<button type="button" class="opt opt--c" data-set="size" data-v="' + s[0] + '" aria-pressed="' + (a.size === s[0]) + '">' + s[1] + (s[2] ? '<small>' + s[2] + '</small>' : '') + '</button>'; }).join(''); }
    function draw() {
      var h = '<div class="qz__prog" role="img" aria-label="Question ' + Math.min(step + 1, 5) + ' of 5">' + [0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (i <= step ? 'is-on' : '') + '"></i>'; }).join('') + '</div>';
      if (step === 0) {
        h += '<h2 class="d3">Who are we shopping for, and what size?</h2><div class="qz__opts">' + ['tween', 'junior', 'women'].map(function (d) { return '<button type="button" class="opt" data-set="d" data-v="' + d + '" aria-pressed="' + (a.d === d) + '">' + G.DEPTS[d].name + '<small>' + G.DEPTS[d].note + '</small></button>'; }).join('') + '</div>' +
          (a.d ? '<p style="font-weight:700">' + (a.d === 'tween' ? 'Her size' : 'Size') + '</p><div class="qz__opts qz__opts--sm" style="margin-top:10px">' + sizeOpts() + '</div>' + (a.d === 'tween' ? '<p class="small muted">Wears letter sizes? Per GiGi’s tags, S is 7–8, M is 10–12, L is 14 and XL is 16.</p>' : '') : '');
      } else if (step === 1) {
        h += '<h2 class="d3">Which colors does she reach for?</h2><p class="muted">Pick as many as you like, or skip it.</p><div class="qz__opts qz__opts--sm">' + Object.keys(G.COLORS).map(function (c) { return '<button type="button" class="opt opt--c" data-tog="' + c + '" aria-pressed="' + (a.colors.indexOf(c) > -1) + '"><span class="sw" style="background:' + G.COLORS[c][1] + '"></span>' + G.COLORS[c][0] + '</button>'; }).join('') + '</div>';
      } else if (step === 2) {
        h += '<h2 class="d3">What’s her style?</h2><div class="qz__opts">' + STYLES.map(function (s) { return '<button type="button" class="opt" data-set="style" data-v="' + s[0] + '" aria-pressed="' + (a.style === s[0]) + '">' + s[1] + '<small>' + s[2] + '</small></button>'; }).join('') + '<button type="button" class="opt" data-set="style" data-v="" aria-pressed="' + (a.style === '') + '">A bit of everything<small>Show me a mix</small></button></div>';
      } else if (step === 3) {
        h += '<h2 class="d3">What’s the occasion?</h2><div class="qz__opts">' + OCC.map(function (o) { return '<button type="button" class="opt opt--c" data-set="occ" data-v="' + o[0] + '" aria-pressed="' + (a.occ === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
      } else if (step === 4) {
        h += '<h2 class="d3">What’s the budget for each piece?</h2><div class="qz__opts">' + MAX.map(function (o) { return '<button type="button" class="opt opt--c" data-set="max" data-v="' + o[0] + '" aria-pressed="' + (a.max === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
      } else {
        var r = results(), szName = (G.SIZE_FILTERS[a.d === 'tween' ? 'tween' : 'junior'].filter(function (s) { return s[0] === a.size; })[0] || [])[1];
        var bits = [G.DEPTS[a.d].name + ' size ' + szName]; if (a.colors.length) bits.push(a.colors.map(function (c) { return G.COLORS[c][0].toLowerCase(); }).join(', '));
        var sty = STYLES.filter(function (s) { return s[0] === a.style; })[0]; if (sty) bits.push(sty[1].toLowerCase()); var oc = OCC.filter(function (o) { return o[0] === a.occ; })[0]; if (a.occ && oc) bits.push(oc[1].toLowerCase()); if (a.max) bits.push('under $' + a.max);
        var link = 'shop.html?d=' + a.d + '&size=' + a.size + '&stock=1' + (a.colors.length ? '&color=' + a.colors.join(',') : '') + (a.occ ? '&occ=' + a.occ : '') + (a.max ? '&max=' + a.max : '');
        h = '<h2 class="d2">Your rack</h2><p class="lede muted" style="margin:10px 0 6px">' + (r.length ? r.length + ' piece' + (r.length === 1 ? '' : 's') + ' in stock for: ' + esc(bits.join('; ')) + '.' : '') + '</p>';
        if (r.length) h += '<p class="small muted" style="margin-bottom:20px">Best matches first. Quick add uses the size you picked.</p><div class="grid grid--3">' + r.slice(0, 12).map(function (x) {
          var s = x.p.sz.filter(function (z) { return z.a && z.f.indexOf(a.size) > -1; })[0];
          return U.card(x.p, { sizeNote: 'In stock in ' + G.sizeLabel(s) + (x.why.length ? '. Matches your ' + x.why.join(' and ') : '') }).replace('<article class="pc"', '<article class="pc" data-size="' + esc(s.k) + '"');
        }).join('') + '</div><div class="more">' + (r.length > 12 ? '<a class="btn" href="' + link + '">See all ' + r.length + ' matches</a>' : '') + '<button type="button" class="link" data-restart>Start over</button></div>';
        else h += '<div class="empty"><p class="d4">Nothing in stock matches all five answers right now.</p><p class="muted" style="margin:8px 0 16px">Loosen the budget or the occasion and try again.</p><button type="button" class="btn" data-back>Change my answers</button></div>';
        el.innerHTML = h; return;
      }
      var can = step !== 0 || (a.d && a.size);
      h += '<div class="qz__nav">' + (step ? '<button type="button" class="link" data-back>Back</button>' : '<span></span>') + '<button type="button" class="btn" data-next ' + (can ? '' : 'disabled') + '>' + (step === 4 ? 'Show my rack' : 'Next') + '</button></div>' +
        (step === 0 ? '<p class="small muted" style="margin-top:18px">We don’t ask for a name or an email, and your answers aren’t saved anywhere.</p>' : '');
      el.innerHTML = h;
    }
    el.onclick = function (e) {
      var t = e.target.closest('[data-set],[data-tog],[data-next],[data-back],[data-restart]'); if (!t) return;
      if (t.hasAttribute('data-set')) { var k = t.dataset.set; if (k === 'd' && a.d !== t.dataset.v) a.size = ''; a[k] = t.dataset.v; }
      else if (t.hasAttribute('data-tog')) { var c = t.dataset.tog, i = a.colors.indexOf(c); if (i > -1) a.colors.splice(i, 1); else a.colors.push(c); }
      else if (t.hasAttribute('data-next')) { step++; window.scrollTo({ top: 0, behavior: 'smooth' }); }
      else if (t.hasAttribute('data-back')) { step = Math.max(0, Math.min(step, 5) - 1); }
      else if (t.hasAttribute('data-restart')) { step = 0; a = { d: '', size: '', colors: [], style: '', occ: '', max: '' }; }
      draw();
    };
    draw();
  }

  /* ---------- wishlist: yours, or one somebody shared with you ---------- */
  function wishlist() {
    var q = new URLSearchParams(location.search), shared = q.get('list'), who = (q.get('for') || '').slice(0, 30);
    var el = $('#wl');
    function items() {
      if (shared) return shared.split(',').map(function (x) { var a = x.split('~'); return { h: a[0], k: a[1] || '' }; }).filter(function (w) { return G.product(w.h); });
      return G.wish().filter(function (w) { return G.product(w.h); });
    }
    function draw() {
      var list = items();
      if (shared) {
        $('#wlTitle').textContent = who ? who + '’s wishlist' : 'A GiGi’s wishlist';
        $('#wlSub').textContent = 'Picked out at GiGi’s, with the sizes already chosen. Add what you’d like to give to your bag.';
        var ready = list.filter(function (w) { var p = G.product(w.h); return w.k && p.sz.some(function (s) { return s.k === w.k && s.a; }); });
        $('#wlShare').innerHTML = '<div class="note note--white" style="margin-bottom:22px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center"><span>' + list.length + ' piece' + (list.length === 1 ? '' : 's') + ' on this list.' + (ready.length ? ' ' + ready.length + ' in stock in the chosen size.' : '') + '</span>' + (ready.length ? '<button type="button" class="btn btn--sm" id="wlAddAll">Add all ' + ready.length + ' to bag</button>' : '') + '</div>';
        var b = $('#wlAddAll'); if (b) b.onclick = function () { ready.forEach(function (w) { U.addBag(w.h, w.k, true); }); U.toast(ready.length + ' pieces added. <a href="cart.html">View bag</a>'); U.open('bagDrawer'); };
      } else {
        $('#wlSub').textContent = list.length ? 'Pick the size you want for each piece, then share the list. Whoever opens the link sees exactly what you chose.' : '';
        $('#wlShare').innerHTML = list.length ? '<div class="card" style="margin-bottom:26px"><h2 class="d4">Share this list</h2><p class="muted small" style="margin:4px 0 12px">Great for birthdays and holidays: send it to parents and grandparents.</p><div class="field" style="max-width:320px"><label for="wlFor">Whose list is it? <span class="hint">(optional, shown at the top)</span></label><input class="input" id="wlFor" maxlength="30" placeholder="First name"></div><div class="share"><label class="sr" for="wlLink">Share link</label><input class="input" id="wlLink" readonly><button type="button" class="btn" id="wlCopy">Copy link</button></div><p class="small muted" style="margin-top:8px">The link holds the pieces and sizes only. No account needed.</p></div>' : '';
      }
      if (!list.length) { el.innerHTML = '<div class="empty" style="grid-column:1/-1"><p class="d3">' + (shared ? 'This list is empty.' : 'Nothing saved yet.') + '</p><p class="muted" style="margin:8px 0 18px">Tap the heart on anything you like and it lands here.</p><a class="btn" href="shop.html?new=1">Shop new arrivals</a></div>'; return; }
      el.innerHTML = list.map(function (w) {
        var p = G.product(w.h), s = p.sz.filter(function (x) { return x.k === w.k; })[0], ok = s && s.a;
        return '<article class="pc" data-h="' + esc(p.h) + '"><a class="pc__media" href="' + U.pUrl(p) + (w.k ? '&size=' + encodeURIComponent(w.k) : '') + '"><img class="pc__img" src="' + G.img(p.im[0].s, 500) + '" alt="' + esc(p.t) + '" loading="lazy"></a>' +
          (shared ? '' : '<button class="pc__heart" type="button" data-heart="' + esc(p.h) + '" aria-pressed="true" aria-label="Remove ' + esc(p.t) + ' from your wishlist">' + U.HEART + '</button>') +
          '<div class="pc__body"><span class="pc__brand">' + esc(p.b) + '</span><a class="pc__title" href="' + U.pUrl(p) + '">' + esc(p.t) + '</a><span class="pc__price">' + money(p.p) + (p.cp ? '<s>' + money(p.cp) + '</s>' : '') + '</span>' +
          (shared ? '<span class="pc__stock">' + (w.k ? (ok ? 'Wants size ' + esc(G.sizeLabel(s)) + ', in stock' : 'Wants size ' + esc(s ? G.sizeLabel(s) : w.k) + ', sold out right now') : 'No size chosen: ' + esc(U.stockLine(p))) + '</span>'
            : '<div class="wl__size"><label class="sr" for="ws-' + esc(p.h) + '">Size for ' + esc(p.t) + '</label><select class="input" id="ws-' + esc(p.h) + '" data-wsize="' + esc(p.h) + '"><option value="">Choose a size</option>' + p.sz.map(function (z) { return '<option value="' + esc(z.k) + '"' + (z.k === w.k ? ' selected' : '') + (z.a ? '' : ' disabled') + '>' + esc(G.sizeLabel(z)) + (z.a ? '' : ', sold out') + '</option>'; }).join('') + '</select></div>') +
          '<button type="button" class="btn btn--sm btn--block" style="margin-top:10px" data-wadd="' + esc(p.h) + '" data-k="' + esc(w.k) + '" ' + (p.inStock ? '' : 'disabled') + '>' + (!p.inStock ? 'Sold out' : ok ? 'Add to bag' : 'Choose a size') + '</button></div></article>';
      }).join('');
      if (!shared) link();
    }
    function link() {
      var inp = $('#wlLink'); if (!inp) return; var name = ($('#wlFor').value || '').trim();
      inp.value = location.origin + location.pathname + '?list=' + G.wish().map(function (w) { return encodeURIComponent(w.h) + (w.k ? '~' + encodeURIComponent(w.k) : ''); }).join(',') + (name ? '&for=' + encodeURIComponent(name) : '');
    }
    document.addEventListener('input', function (e) { if (e.target.id === 'wlFor') link(); });
    document.addEventListener('change', function (e) { var t = e.target.closest('[data-wsize]'); if (t) { G.setWishSize(t.dataset.wsize, t.value); draw(); } });
    document.addEventListener('click', function (e) {
      var c = e.target.closest('#wlCopy'); if (c) { var v = $('#wlLink').value; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { U.toast('Link copied.'); }, function () { $('#wlLink').select(); U.toast('Press copy on your keyboard to copy the link.'); }); return; }
      var a = e.target.closest('[data-wadd]'); if (a) { var k = a.dataset.k; if (!k) { var p = G.product(a.dataset.wadd), av = U.avail(p); if (av.length === 1) k = av[0].k; else if (shared) { location.href = U.pUrl(p); return; } else { U.toast('Choose a size first.'); var s = document.getElementById('ws-' + a.dataset.wadd); if (s) s.focus(); return; } } U.addBag(a.dataset.wadd, k); }
    });
    document.addEventListener('gg:wish', function () { if (!shared) draw(); });
    draw();
  }

  /* ---------- gift cards ---------- */
  function gift() {
    var g = G.meta.gift || { amounts: [10, 25, 50, 100] }, amt = g.amounts[1] || g.amounts[0];
    function draw() { $('#gcAmts').innerHTML = g.amounts.map(function (a) { return '<button type="button" class="chip" data-amt="' + a + '" aria-pressed="' + (a === amt) + '">' + money(a) + '</button>'; }).join(''); $('#gcAmt').textContent = money(amt); }
    $('#gcAmts').onclick = function (e) { var t = e.target.closest('[data-amt]'); if (t) { amt = +t.dataset.amt; draw(); } };
    $('#gcAdd').onclick = function () { var b = G.bag(), hit = b.filter(function (l) { return l.gift && l.amount === amt; })[0]; if (hit) hit.q++; else b.push({ gift: 1, amount: amt, q: 1 }); G.saveBag(b); U.counters(); U.renderBag(); U.toast(money(amt) + ' gift card added. <a href="cart.html">View bag</a>'); U.open('bagDrawer'); };
    draw();
  }

  /* ---------- bag + demonstration checkout ---------- */
  function cart() {
    var el = $('#cart'), ship = 'ship';
    function draw() {
      var lines = G.bagLines(), sub = lines.reduce(function (n, l) { return n + l.total; }, 0);
      if (!lines.length) { el.style.display = 'block'; el.innerHTML = '<div class="empty" style="margin-bottom:80px"><p class="d3">Your bag is empty.</p><p class="muted" style="margin:8px 0 18px">New pieces land most weeks.</p><a class="btn" href="shop.html?new=1">Shop new arrivals</a></div>'; return; }
      var onlyGift = lines.every(function (l) { return l.gift; }), fee = onlyGift ? 0 : ship === 'ship' ? 12 : 0;
      el.style.display = '';
      el.innerHTML = '<div>' + lines.map(function (l, i) {
        var q = '<div><span class="qty"><button type="button" data-q="' + i + '" data-d="-1" aria-label="One fewer">–</button><span>' + l.q + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="One more">+</button></span><button type="button" class="rm" data-rm="' + i + '">Remove</button></div>';
        if (l.gift) return '<div class="bl"><div class="bl__gift">' + money(l.amount) + '</div><div><b>GiGi’s gift card</b><div class="small muted">Sent by email</div>' + q + '</div><b>' + money(l.total) + '</b></div>';
        return '<div class="bl"><a href="' + U.pUrl(l.p) + '"><img src="' + G.img(l.p.im[0].s, 200) + '" alt="' + esc(l.p.t) + '"></a><div><span class="small muted">' + esc(l.p.b) + '</span><br><a class="pc__title" href="' + U.pUrl(l.p) + '">' + esc(l.p.t) + '</a><div class="small">Size ' + esc(l.s ? G.sizeLabel(l.s) : l.line.k) + (l.p.final ? ' <span class="tag tag--cherry">Final sale</span>' : '') + '</div>' + q + '</div><b>' + money(l.total) + '</b></div>';
      }).join('') + '<p style="margin-top:18px"><a class="link" href="shop.html">Keep shopping</a></p></div>' +
        '<aside class="card cart__sum"><h2 class="d4" style="margin-bottom:12px">How would you like to get it?</h2>' +
        (onlyGift ? '<p class="small muted" style="margin-bottom:12px">Gift cards are sent by email, so there’s nothing to ship.</p>' :
          '<label class="radio"><input type="radio" name="ship" value="ship" ' + (ship === 'ship' ? 'checked' : '') + '><span><b>Ship it</b><br><span class="small muted">$12 flat rate by UPS. Order by 1 PM, ships the same day Monday to Friday.</span></span></label>' +
          '<label class="radio"><input type="radio" name="ship" value="pickup" ' + (ship === 'pickup' ? 'checked' : '') + '><span><b>Pick up in store</b><br><span class="small muted">' + esc(S.store.addr1) + '. We’ll let you know when it’s ready.</span></span></label>') +
        '<div class="tot" style="margin-top:8px"><span>Subtotal</span><b>' + money(sub) + '</b></div><div class="tot"><span>' + (ship === 'ship' && !onlyGift ? 'Shipping' : onlyGift ? 'Delivery by email' : 'In-store pickup') + '</span><b>' + (fee ? money(fee) : 'Free') + '</b></div>' +
        '<div class="tot tot--big"><span>Total</span><span>' + money(sub + fee) + '</span></div><p class="small muted" style="margin:4px 0 14px">Tax is calculated at checkout. Have a code like Be You? Enter it at checkout.</p>' +
        '<button type="button" class="btn btn--block" id="checkout">Checkout</button></aside>';
      $$('input[name=ship]', el).forEach(function (r) { r.onchange = function () { ship = r.value; draw(); }; });
      $('#checkout').onclick = function () {
        var box = U.modal('<div class="modal__pad"><span class="tag">Demonstration</span><h2 class="d3" style="margin:10px 0">This is where Shopify checkout takes over</h2><p>On the live site this button hands your bag to GiGi’s secure Shopify checkout, the same one the store uses today, for payment, tax and discount codes.</p><p style="margin-top:10px">This concept takes no payment and places no real order. You can place a pretend one to see how it shows up in the account page and the staff dashboard.</p><div class="cover__cta"><button type="button" class="btn" id="demoOrder">Place a demo order</button><button type="button" class="link" data-close>Back to my bag</button></div></div>', true);
        $('#demoOrder', box).onclick = function () {
          var o = G.addOrder({ lines: lines.map(function (l) { return l.gift ? { gift: 1, t: 'GiGi’s gift card', q: l.q, p: l.amount } : { h: l.p.h, t: l.p.t, k: l.line.k, sizeLabel: l.s ? G.sizeLabel(l.s) : l.line.k, q: l.q, p: l.p.p }; }), subtotal: sub, shipping: fee, total: sub + fee, fulfil: onlyGift ? 'email' : ship, method: onlyGift ? 'email' : ship, name: 'Demo shopper', status: 'Paid' });
          G.saveBag([]); U.counters(); U.renderBag(); U.closeAll();
          el.style.display = 'block';
          el.innerHTML = '<div class="card" style="max-width:720px;margin-bottom:80px"><span class="tag">Demo order ' + esc(o.id) + '</span><h2 class="d2" style="margin:12px 0">Thank you!</h2><p class="lede">' + (o.fulfil === 'pickup' ? 'We’ll let you know when it’s ready to pick up at ' + esc(S.store.addr1) + '.' : o.fulfil === 'email' ? 'Gift cards arrive by email.' : 'Orders placed by 1 PM ship the same day, Monday to Friday.') + '</p><p class="muted" style="margin:10px 0 20px">No payment was taken and nothing will ship. This order exists only in this browser.</p><div class="cover__cta"><a class="btn" href="account.html">See it in order history</a><a class="link" href="admin.html">See it in the staff dashboard</a></div></div>';
          window.scrollTo({ top: 0 });
        };
      };
    }
    document.addEventListener('gg:bag', draw); draw();
  }

  /* ---------- account (demonstration) ---------- */
  function account() {
    var el = $('#acct'), on = G.read(G.K.acct, null);
    function fmt(d) { return new Date(d).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }); }
    function draw() {
      if (!on) {
        el.innerHTML = '<div class="split"><div class="card"><span class="tag">Demonstration</span><h2 class="d3" style="margin:10px 0">Sign in</h2><p>On the live site, customers sign in with the GiGi’s account they already have. Accounts, addresses and order history stay in Shopify.</p><p class="muted" style="margin:10px 0 18px">This concept doesn’t ask for an email or a password. Open the sample account to look around.</p><button type="button" class="btn" id="acctIn">Open the sample account</button></div>' +
          '<div class="card"><h2 class="d4">What’s in an account</h2><ul class="acc__bd stack" style="margin-top:12px"><li>Order history and order status</li><li>Her sizes, so every page shows what’s in stock for her</li><li>Your wishlist and back-in-stock requests</li></ul></div></div>'; $('#acctIn').onclick = function () { on = { since: new Date().toISOString() }; G.write(G.K.acct, on); draw(); }; return;
      }
      var orders = G.orders(), wish = G.wish().length, bis = G.inbox().bis.filter(function (b) { return b.live; }), d = G.dept();
      el.innerHTML = '<div class="split split--wide"><div><div class="sec__hd" style="margin-bottom:12px"><h2 class="d3">Order history</h2></div>' +
        (orders.length ? orders.map(function (o) {
          return '<div class="ord"><div class="ord__hd"><b>Order ' + esc(o.id) + ' <span class="tag">Demo</span></b><span class="muted">' + fmt(o.at) + '</span></div><ul class="small stack">' + o.lines.map(function (l) { return '<li>' + (l.h ? '<a class="link" href="product.html?h=' + encodeURIComponent(l.h) + '">' + esc(l.t) + '</a>' : esc(l.t)) + (l.sizeLabel ? ', size ' + esc(l.sizeLabel) : '') + ' × ' + l.q + '</li>'; }).join('') + '</ul><div class="ord__hd" style="margin:10px 0 0"><span>' + (o.fulfil === 'pickup' ? 'In-store pickup: we’ll let you know when it’s ready' : o.fulfil === 'email' ? 'Sent by email' : 'Shipping by UPS') + '</span><b>' + money(o.total) + '</b></div></div>';
        }).join('') : '<div class="empty"><p class="d4">No orders yet.</p><p class="muted" style="margin:6px 0 14px">Add something to your bag and place a demo order to see it here.</p><a class="btn btn--sm" href="shop.html?new=1">Shop new arrivals</a></div>') + '</div>' +
        '<div class="stack"><div class="card"><span class="tag">Sample account</span><h2 class="d4" style="margin-top:8px">Shopping for</h2><p class="muted small" style="margin:4px 0 10px">Sets what the whole site shows first.</p><div class="sizes">' + [['', 'Everyone'], ['tween', 'Tween'], ['junior', 'Juniors'], ['women', 'Women’s']].map(function (o) { return '<button type="button" class="chip" data-acct-dept="' + o[0] + '" aria-pressed="' + (d === o[0]) + '" style="min-height:44px;min-width:0;flex-direction:row">' + o[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="card"><h2 class="d4">Wishlist</h2><p style="margin:6px 0 10px">' + wish + ' piece' + (wish === 1 ? '' : 's') + ' saved.</p><a class="link" href="wishlist.html">Open your wishlist</a></div>' +
        '<div class="card"><h2 class="d4">Back-in-stock requests</h2>' + (bis.length ? '<ul class="small stack" style="margin-top:8px">' + bis.map(function (b) { return '<li>' + esc(b.title || b.h) + ', size ' + esc(b.sizeLabel) + '</li>'; }).join('') + '</ul>' : '<p class="muted" style="margin-top:6px">None yet. Tap a sold-out size on any product to ask for an email.</p>') + '</div>' +
        '<button type="button" class="link" id="acctOut">Sign out of the sample account</button></div></div>';
      $('#acctOut').onclick = function () { on = null; G.write(G.K.acct, null); draw(); };
      $$('[data-acct-dept]', el).forEach(function (b) { b.onclick = function () { G.setDept(b.dataset.acctDept); $$('[data-dept-switch] button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.dept === b.dataset.acctDept)); }); draw(); }; });
    }
    draw();
  }

  /* ---------- forms that land in the dashboard inbox ---------- */
  function form(id, kind, fields, done) {
    var f = document.getElementById(id); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var data = {}, bad = null;
      fields.forEach(function (x) { var el = document.getElementById(x[0]); data[x[1]] = el.value.trim(); if (!bad && x[2] && (!data[x[1]] || (el.type === 'email' && !EMAIL.test(data[x[1]])))) bad = [el, x[2]]; });
      var err = f.querySelector('.err');
      if (bad) { err.hidden = false; err.textContent = bad[1]; bad[0].focus(); return; }
      G.addInbox(kind, data);
      f.innerHTML = '<span class="tag">Demonstration</span><h2 class="d3" style="margin:10px 0">' + done + '</h2><p>Nothing was emailed. The message is waiting in the staff dashboard in this browser.</p><p style="margin-top:14px"><a class="link" href="admin.html#customers">Open the staff dashboard</a></p>';
    });
  }
  function brands() {
    var have = G.meta.brands || [], counts = {};
    G.products().forEach(function (p) { if (p.inStock) counts[p.b] = (counts[p.b] || 0) + 1; });
    var list = have.filter(function (b) { return counts[b.n]; }).sort(function (a, b) { return a.n.toLowerCase() < b.n.toLowerCase() ? -1 : 1; });
    var own = counts['GiGi’s Bham'] || counts["GiGi's Bham"] || 0;
    $('#brandGrid').innerHTML = list.map(function (b) { return '<a class="bcard" href="shop.html?brand=' + encodeURIComponent(b.n) + '">' + esc(b.n) + '<span>' + counts[b.n] + ' piece' + (counts[b.n] === 1 ? '' : 's') + '</span></a>'; }).join('') +
      (own ? '<a class="bcard" href="shop.html?brand=' + encodeURIComponent("GiGi's Bham") + '">GiGi’s picks<span>' + own + ' pieces</span></a>' : '');
  }

  store();
  if (page === 'looks') looks();
  else if (page === 'lookbook') lookbook();
  else if (page === 'style-finder') finder();
  else if (page === 'wishlist') wishlist();
  else if (page === 'gift-cards') gift();
  else if (page === 'cart') cart();
  else if (page === 'account') account();
  else if (page === 'brands') brands();
  else if (page === 'contact') form('contactForm', 'inquiries', [['cName', 'name', 'Enter your name.'], ['cEmail', 'email', 'Enter an email address like name@example.com.'], ['cTopic', 'topic'], ['cMsg', 'message', 'Write your message.']], 'Message sent.');
  else if (page === 'personal-shopping') {
    if (!(S.personalShopping && S.personalShopping.on)) { $('#psWrap').innerHTML = '<div class="empty" style="grid-column:1/-1"><p class="d4">Personal shopping requests are turned off right now.</p><p class="muted" style="margin:6px 0 14px">Call the store and we’ll help you over the phone.</p><a class="btn" href="visit.html">Store hours and phone</a></div>'; }
    else form('psForm', 'shopping', [['psName', 'name', 'Enter your name.'], ['psEmail', 'email', 'Enter an email address like name@example.com.'], ['psDept', 'dept'], ['psSize', 'size', 'Tell us her size.'], ['psOcc', 'occasion'], ['psBudget', 'budget'], ['psNotes', 'notes']], 'Request sent.');
  }
})();
