/* Home page: every shelf below is filled from their live catalog data. */
(function () {
  'use strict';
  var $ = LF.$, $$ = LF.$$, P = LF.P, esc = LF.esc;
  var withImg = LF.giftable;

  /* round-robin across a key so a shelf is not ten of the same thing */
  function mix(list, keyFn, n) {
    var groups = {}, order = [];
    list.forEach(function (p) { var k = keyFn(p); if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(p); });
    var out = [];
    for (var r = 0; out.length < n && r < 40; r++) order.forEach(function (k) { if (out.length < n && groups[k][r]) out.push(groups[k][r]); });
    return out;
  }
  var firstWord = function (p) { return LF.brand(p) || p.t.split(/[\s-]/)[0].toLowerCase(); };

  /* ---------- hero bag: a real $50 bag ---------- */
  var HERO = ['muse-bath-balm', 'wild-flower-red-grapefruit-cassis', 'tyler-candles', 'dillions-candies-peppermint-divinity', 'pecan-roll'];
  var heroRoot = $('[data-hero-bag]');
  if (heroRoot) {
    var items = HERO.map(function (h) { return LF.byH[h]; }).filter(Boolean).map(function (p) { return { p: p, v: LF.defaultV(p), key: p.h }; });
    if (items.length < 4) {
      items = LF.filter({ c: ['bath', 'treats', 'candles'], max: 1800, img: 1 }).slice(0, 5).map(function (p) { return { p: p, v: LF.defaultV(p), key: p.h }; });
    }
    var bag = LF.Bag(heroRoot);
    heroRoot.classList.add('bag--load');
    bag.render(items, { stagger: 0.16, delay: 0.55 });
    var tot = items.reduce(function (s, i) { return s + i.v[2]; }, 0);
    var budget = Math.ceil(tot / 2500) * 2500;
    var r = $('[data-hero-receipt]');
    r.innerHTML = '<h3>A ' + LF.money0(budget) + ' bag, filled</h3><ul>' + items.map(function (i) {
      return '<li><span>' + esc(i.p.t) + '</span><span class="price">' + LF.money(i.v[2]) + '</span></li>';
    }).join('') + '</ul><div class="r-tot"><span>Total</span><span class="price">' + LF.money(tot) + '</span></div>' +
      '<div class="r-left"><span>Left to spend</span><span class="price">' + LF.money(budget - tot) + '</span></div>';
    r.setAttribute('aria-label', 'Example gift bag: ' + items.map(function (i) { return i.p.t + ' ' + LF.money(i.v[2]); }).join(', ') + '. Total ' + LF.money(tot) + ' of ' + LF.money0(budget) + '.');
  }
  var inst = $('[data-instock]');
  if (inst) inst.textContent = P.length.toLocaleString('en-US') + ' gifts in stock now';

  /* ---------- recipients ---------- */
  var ICON = { her: 'her', him: 'him', little: 'kids', host: 'host', fan: 'fan', you: 'you' };
  var NOTE = { her: 'pearls to perfume', him: 'tumblers and grooming', little: 'plush, squishies, PJs', host: 'pecans, plates, candles', fan: 'game-day picks', you: 'bath balms and candles' };
  var tags = $('[data-tags]');
  if (tags) tags.innerHTML = LF.D.recs.map(function (r) {
    return '<li><a class="tag" href="shop.html?r=' + r.key + '"><svg class="tag-shape" viewBox="0 0 200 260" preserveAspectRatio="none" aria-hidden="true"><path d="M44 2H156L198 44V258H2V44Z"/></svg>' +
      LF.il(ICON[r.key]) + '<b>' + esc(r.label) + '</b><span class="n">' + r.n.toLocaleString('en-US') + ' gifts</span><span class="hand">' + esc(NOTE[r.key] || '') + '</span></a></li>';
  }).join('');

  /* ---------- under $25 ---------- */
  var u25 = $('[data-u25-rail]');
  function drawU25(max) {
    var list = mix(LF.filter({ max: max, img: 1 }).filter(withImg), function (p) { return p.k; }, 16);
    u25.innerHTML = list.map(function (p) { return LF.card(p); }).join('');
    u25.scrollLeft = 0;
    var n = LF.filter({ max: max }).length;
    var all = $('[data-u25-all]');
    all.textContent = 'See all ' + n.toLocaleString('en-US') + ' gifts under ' + LF.money0(max);
    all.href = 'shop.html?max=' + max / 100;
  }
  if (u25) {
    drawU25(2500);
    $('[data-u25-chips]').addEventListener('click', function (e) {
      var b = e.target.closest('[data-max]');
      if (!b) return;
      $$('[data-max]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      drawU25(+b.getAttribute('data-max'));
    });
  }

  /* ---------- occasions ---------- */
  var cal = $('[data-cal]');
  if (cal) {
    var order = LF.occOrder();
    var nextKey = order.filter(function (x) { return x.o.key !== 'birthday'; })[0];
    var used = {};
    cal.innerHTML = order.map(function (x) {
      var o = x.o;
      var thumbs = LF.filter({ o: [o.key], img: 1 }).filter(function (p) { return withImg(p) && !used[p.h]; });
      thumbs = mix(thumbs, function (p) { return p.k; }, 3);
      thumbs.forEach(function (p) { used[p.h] = 1; });
      var flag = nextKey && x === nextKey ? '<span class="badge badge--note cal-next">' + (x.now ? 'Happening now' : 'Coming up next') + '</span>' : '';
      return '<li><a class="cal-page" href="shop.html?o=' + o.key + '"><span class="cal-top" aria-hidden="true"></span>' + flag +
        '<span class="cal-body"><span class="cal-when">' + esc(LF.occWhen(o.key)) + '</span><span class="cal-name">' + esc(o.label) + '</span><span class="cal-n">' + LF.plural(o.n, 'gift') + '</span>' +
        '<span class="cal-thumbs" aria-hidden="true">' + thumbs.map(function (p) { return '<img src="' + LF.pimg(p, 120) + '" alt="" loading="lazy">'; }).join('') + '</span></span></a></li>';
    }).join('');
  }

  /* ---------- jewelry ---------- */
  var jb = $('[data-jewel-brands]');
  if (jb) {
    var counts = {};
    P.forEach(function (p) { if (p.k === 'jewelry' && p.b >= 0) counts[p.b] = (counts[p.b] || 0) + 1; });
    var top = Object.keys(counts).map(Number).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 9);
    jb.innerHTML = top.map(function (b) { return '<li><a class="chip" href="shop.html?b=' + b + '">' + esc(LF.D.brands[b].label) + ' <span class="n">' + counts[b] + '</span></a></li>'; }).join('');
  }
  var tray = $('[data-tray]');
  if (tray) {
    var want = ['Julie Vos', 'Dean Davidson', 'Kendra Scott', 'Lenny & Eva'];
    var pool = P.filter(function (p) { return p.k === 'jewelry' && withImg(p) && want.indexOf(LF.brand(p)) > -1; });
    var picks = mix(pool, LF.brand, 6);
    tray.innerHTML = picks.map(function (p) {
      return '<a class="dish" href="product.html?h=' + encodeURIComponent(p.h) + '"><span class="dish-plate"><img src="' + LF.pimg(p, 320) + '" alt="" loading="lazy"></span><span class="dish-t">' + esc(p.t) + '</span><span class="dish-p price">' + LF.priceHtml(p) + '</span></a>';
    }).join('');
  }

  /* ---------- bath shelf ---------- */
  var shelf = $('[data-shelf]');
  if (shelf) {
    var bath = mix(P.filter(function (p) { return p.k === 'bath' && withImg(p); }), firstWord, 6);
    shelf.innerHTML = bath.map(function (p) {
      return '<li><a href="product.html?h=' + encodeURIComponent(p.h) + '"><span class="shelf-stand"><img src="' + LF.pimg(p, 320) + '" alt="" loading="lazy"></span><span class="shelf-label"><b>' + esc(p.t) + '</b><span class="price">' + LF.priceHtml(p) + '</span></span></a></li>';
    }).join('');
  }

  /* ---------- treats ---------- */
  var tr = $('[data-treats]');
  if (tr) tr.innerHTML = mix(P.filter(function (p) { return p.k === 'treats' && withImg(p); }), firstWord, 14).map(function (p) { return LF.card(p); }).join('');

  /* ---------- seasonal boxes ---------- */
  var boxes = $('[data-boxes]');
  if (boxes) {
    var B = [
      { t: 'Christmas, still on the shelves', f: { o: ['christmas'] }, href: 'shop.html?o=christmas', pat: 'pat-stripes', rb: 'var(--coral)' },
      { t: "Valentine's Day", f: { o: ['valentines'] }, href: 'shop.html?o=valentines', pat: 'pat-bows', rb: 'var(--honey)' },
      { t: 'Marked down', f: { sale: 1 }, href: 'shop.html?sale=1', pat: 'pat-gingham', rb: 'var(--blue)' },
      { t: 'New this month', f: { isNew: 1 }, href: 'shop.html?new=1', pat: 'pat-confetti', rb: 'var(--sage)' }
    ];
    var bow = '<svg class="box-bow" viewBox="0 0 96 66" aria-hidden="true"><path d="M48 34C34 6 6 6 8 24s28 16 40 10zm0 0c14-28 42-28 40-10S60 40 48 34z" fill="var(--bw)" stroke="#2B2340" stroke-width="2.4" stroke-linejoin="round"/><path d="M44 36 30 62M52 36l14 26" stroke="#2B2340" stroke-width="2.4" stroke-linecap="round"/><path d="M44 36 30 62M52 36l14 26" stroke="var(--bw)" stroke-width="1" stroke-linecap="round"/><circle cx="48" cy="34" r="7" fill="var(--bw)" stroke="#2B2340" stroke-width="2.4"/></svg>';
    boxes.innerHTML = B.map(function (b) {
      var list = LF.filter(b.f);
      var th = mix(list.filter(withImg), function (p) { return p.k; }, 3);
      return '<li><a class="box ' + b.pat + '" href="' + b.href + '" style="--rb:' + b.rb + ';--bw:' + b.rb + '">' + bow +
        '<span class="box-tag"><b>' + esc(b.t) + '</b><span>' + LF.plural(list.length, 'piece') + '</span><span class="box-thumbs" aria-hidden="true">' +
        th.map(function (p) { return '<img src="' + LF.pimg(p, 100) + '" alt="" loading="lazy">'; }).join('') + '</span></span></a></li>';
    }).join('');
  }

  /* ---------- local vendors ---------- */
  var vend = $('[data-vendors]');
  if (vend) vend.innerHTML = LF.D.locals.map(function (l, i) {
    var th = LF.filter({ l: [i], img: 1 }).filter(withImg).slice(0, 3);
    return '<li><a class="vendor" href="shop.html?l=' + i + '"><span class="vendor-thumbs" aria-hidden="true">' + th.map(function (p) { return '<img src="' + LF.pimg(p, 100) + '" alt="" loading="lazy">'; }).join('') + '</span><b>' + esc(l.label) + '</b><span>' + LF.plural(l.n, 'piece') + ' in stock</span></a></li>';
  }).join('');

  /* ---------- newsletter (demonstration) ---------- */
  var nf = $('[data-news]');
  if (nf) nf.addEventListener('submit', function (e) {
    e.preventDefault();
    var inp = $('#news-email'), msg = $('[data-news-msg]');
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
    if (!ok) { msg.textContent = 'Enter an email address like name@example.com.'; inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; }
    inp.removeAttribute('aria-invalid');
    msg.textContent = 'Thanks, you are on the list. (This is a design preview, so nothing was sent.)';
    nf.reset();
  });

  LF.railNav(document);
})();
