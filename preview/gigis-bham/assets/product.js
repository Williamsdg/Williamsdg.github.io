/* GiGi's Bham concept — product page. */
(function () {
  'use strict';
  var G = window.GG, U = window.GGUI, esc = G.esc, money = G.money, $ = U.$, $$ = U.$$;
  var h = new URLSearchParams(location.search).get('h'), p = h && G.product(h);
  if (!p || p.hidden) {
    $('#pdpWrap').innerHTML = '<div class="empty" style="margin:40px 0 80px"><h1 class="d3">We can’t find that piece.</h1><p class="muted" style="margin:8px 0 18px">It may have sold out and come off the site.</p><a class="btn" href="shop.html?new=1">Shop new arrivals</a></div>'; return;
  }
  document.title = p.t + ' | GiGi’s Bham';
  var avail = U.avail(p), st = { k: avail.length === 1 ? avail[0].k : '', img: 0, bis: '' };
  var want = new URLSearchParams(location.search).get('size'); if (want && avail.some(function (s) { return s.k === want; })) st.k = want;
  var deptKey = p.d === 'junior' ? 'junior' : p.d === 'tween' ? 'tween' : '';

  function returnsLine() {
    if (p.off >= 40) return 'This piece is ' + p.off + '% off, so it is final sale and can’t be returned.';
    if (p.off >= 21) return 'This piece is ' + p.off + '% off, so it can be returned for store credit or exchange within 30 days of purchase.';
    return 'Return it unworn with tags within 10 days for a full refund, or within 30 days to exchange or receive store credit.';
  }
  function sizeGuide() {
    U.modal('<div class="modal__pad"><h2 class="d3">How GiGi’s sizes run</h2><p class="muted" style="margin:8px 0 16px">These are the size labels GiGi’s uses on its tags. Fit still varies by brand.</p>' +
      '<h3 class="d4" style="margin-bottom:6px">Tween (girls’ 7 to 16)</h3><table class="tbl"><thead><tr><th>Letter size</th><th>Number size</th></tr></thead><tbody><tr><td>XS</td><td>6</td></tr><tr><td>S</td><td>7–8</td></tr><tr><td>M</td><td>10–12</td></tr><tr><td>L</td><td>14</td></tr><tr><td>XL</td><td>16</td></tr></tbody></table>' +
      '<h3 class="d4" style="margin:20px 0 6px">Juniors and Women’s</h3><table class="tbl"><thead><tr><th>Letter size</th><th>Number size</th></tr></thead><tbody><tr><td>XS</td><td>00</td></tr><tr><td>S</td><td>0–2</td></tr><tr><td>M</td><td>4–6</td></tr><tr><td>L</td><td>8–10</td></tr><tr><td>XL</td><td>12</td></tr></tbody></table>' +
      '<p style="margin-top:16px">Jeans in juniors are sized by waist, 24 to 30.</p><p class="note" style="margin-top:16px">Between sizes? Call the store at ' + esc(U.site.store.phone) + ' and we’ll check the piece for you.</p></div>', true);
  }
  function draw() {
    var im = p.im[st.img] || p.im[0], sel = p.sz.filter(function (s) { return s.k === st.k; })[0];
    var sib = (p.sib || []).map(G.product).filter(function (x) { return x && !x.hidden; });
    var cat = G.CATS[p.c];
    $('#pdpCrumbs').innerHTML = '<a href="index.html">Home</a><span>/</span>' + (deptKey ? '<a href="shop.html?d=' + deptKey + '">' + G.DEPTS[deptKey].name + '</a><span>/</span>' : '') + '<a href="shop.html?' + (deptKey ? 'd=' + deptKey + '&' : '') + 'c=' + p.c + '">' + cat + '</a>';
    var html = '<div class="gallery' + (p.im.length > 1 ? '' : ' gallery--one') + '">' +
      (p.im.length > 1 ? '<div class="thumbs" role="group" aria-label="Product photos">' + p.im.map(function (x, i) { return '<button type="button" data-img="' + i + '" aria-current="' + (i === st.img) + '" aria-label="Photo ' + (i + 1) + ' of ' + p.im.length + '"><img src="' + G.img(x.s, 160) + '" alt=""></button>'; }).join('') + '</div>' : '') +
      '<div class="stage" id="stage" tabindex="0" role="button" aria-label="Zoom photo"><img id="stageImg" src="' + G.img(im.s, 1100) + '" srcset="' + U.srcset(im.s, [600, 900, 1400]) + '" sizes="(max-width:860px) 100vw, 640px" alt="' + esc(p.t) + '" fetchpriority="high"><span class="stage__hint">Click to zoom</span></div></div>';
    html += '<div><a class="link small" href="shop.html?brand=' + encodeURIComponent(p.b) + '">' + esc(p.b) + '</a><h1 class="pdp__title">' + esc(p.t) + '</h1>' +
      '<p class="pdp__price">' + money(p.p) + (p.cp ? '<s aria-label="was ' + money(p.cp) + '">' + money(p.cp) + '</s><span class="tag tag--pink">' + p.off + '% off</span>' : '') + (p.final ? '<span class="tag tag--cherry">Final sale</span>' : '') + ((p.nw || G.isNew(p)) ? '<span class="tag">New</span>' : '') + '</p>';
    if (sib.length) html += '<div class="pdp__sec" style="margin-top:16px"><div class="pdp__row"><b>Color</b><span class="small muted">' + (sib.length + 1) + ' colors</span></div><div class="colors"><a href="' + U.pUrl(p) + '" aria-current="true" aria-label="This color"><img src="' + G.img(p.im[0].s, 140) + '" alt=""></a>' + sib.map(function (x) { return '<a href="' + U.pUrl(x) + '" aria-label="' + esc(x.t) + (x.inStock ? '' : ', sold out') + '" title="' + esc(x.t) + '"><img src="' + G.img(x.im[0].s, 140) + '" alt="" loading="lazy"' + (x.inStock ? '' : ' style="opacity:.4"') + '></a>'; }).join('') + '</div></div>';
    html += '<div class="pdp__sec"' + (sib.length ? '' : ' style="margin-top:16px"') + '><div class="pdp__row"><b>Size' + (sel ? ': ' + esc(G.sizeLabel(sel)) : '') + '</b>' + (p.sz.length > 1 ? '<button type="button" class="link small" id="sgBtn">Size guide</button>' : '') + '</div>' +
      '<div class="sizes" role="group" aria-label="Size">' + p.sz.map(function (s) { return '<button type="button" class="chip' + (s.a ? '' : ' is-out') + '" data-size="' + esc(s.k) + '" aria-pressed="' + (st.k === s.k || st.bis === s.k) + '" aria-label="Size ' + esc(G.sizeLabel(s)) + (s.a ? ', in stock' : ', sold out. Get an email when it is back') + '">' + esc(s.l) + (s.s && s.s !== 'waist' ? '<small>' + esc(s.s) + '</small>' : '') + '</button>'; }).join('') + '</div>' +
      '<p class="small" style="margin-top:10px">' + (p.inStock ? '<b style="color:var(--ok)">In stock online:</b> ' + avail.map(function (s) { return esc(s.l); }).join(', ') + (avail.length < p.sz.length ? '. Tap a crossed-out size to get an email when it’s back.' : '.') : '<b>Sold out online.</b> Tap a size to get an email when it’s back.') + '</p></div>';
    if (st.bis) {
      var bs = p.sz.filter(function (s) { return s.k === st.bis; })[0];
      html += '<form class="note note--lav" id="bisForm" novalidate style="margin-bottom:16px"><p style="font-weight:700;margin-bottom:8px">Size ' + esc(G.sizeLabel(bs)) + ' is sold out. Want an email when it’s back?</p><div class="inline"><label class="sr" for="bisEmail">Email address</label><input class="input" id="bisEmail" type="email" autocomplete="email" placeholder="you@example.com" required><button class="btn btn--ink btn--sm" type="submit">Email me</button></div><p class="err" id="bisErr" hidden style="margin-top:6px">Enter an email address like name@example.com.</p><p class="small" style="margin-top:8px">We’d use it for this one email only. Demonstration: the request goes to the staff dashboard, no email is sent.</p></form>';
    }
    html += '<div class="buy"><button type="button" class="btn" id="addBtn" ' + (p.inStock ? '' : 'disabled') + '>' + (!p.inStock ? 'Sold out' : st.k ? 'Add to bag, ' + money(p.p) : 'Choose a size') + '</button>' +
      '<button type="button" class="heartbtn" data-heart="' + esc(p.h) + '" aria-pressed="' + G.inWish(p.h) + '" aria-label="Save to your wishlist">' + U.HEART + '</button></div>' +
      '<ul class="small stack" style="margin:18px 0 6px"><li><b>Pick up in store:</b> choose in-store pickup at checkout and we’ll let you know when it’s ready at ' + esc(U.site.store.addr1) + '.</li><li><b>Shipping:</b> $12 flat rate by UPS. Orders placed by 1 PM ship the same day, Monday to Friday.</li><li><b>Returns:</b> ' + returnsLine() + '</li></ul>' +
      '<details class="acc" open><summary>Details</summary><div class="acc__bd">' + (p.desc.length ? '<ul>' + p.desc.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' : '<p class="muted">Ask us about fabric and fit. We’re happy to check the tag.</p>') + (p.sku ? '<p class="small muted" style="margin-top:10px">Style number ' + esc(p.sku) + '</p>' : '') + '</div></details>' +
      '<details class="acc"><summary>Shipping and returns</summary><div class="acc__bd stack"><p>We offer $12 flat rate shipping via UPS. Orders placed by 1 PM are processed the same day, Monday to Friday. Orders placed after 1 PM Friday through Sunday are processed on Monday.</p><p>' + returnsLine() + ' Return shipping is the customer’s responsibility; if you’re exchanging, we pay to ship the exchanged item back to you.</p><p><a class="link" href="shipping-returns.html">Read the full policy</a></p></div></details>' +
      '<details class="acc" style="border-bottom:1.5px solid var(--line)"><summary>Pick up in store</summary><div class="acc__bd stack"><p>Choose in-store pickup at checkout. We’ll notify you when your order is ready.</p><p>' + esc(U.site.store.addr1) + ', ' + esc(U.site.store.addr2) + '<br>' + U.site.store.hours.map(function (x) { return esc(x[0]) + ' ' + esc(x[1]); }).join('<br>') + '</p></div></details></div>';
    $('#pdp').innerHTML = html;
    var sb = $('#stickyBuy'); sb.innerHTML = '<div style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(p.t) + '</b><span class="small">' + money(p.p) + (sel ? ', size ' + esc(sel.l) : '') + '</span></div><button type="button" class="btn btn--sm" id="addBtn2" ' + (p.inStock ? '' : 'disabled') + '>' + (!p.inStock ? 'Sold out' : st.k ? 'Add to bag' : 'Choose a size') + '</button>';
    bind(); if (typeof sticky === 'function') sticky();
  }
  function add() {
    if (!st.k) { U.toast('Choose a size first.'); var s = $('.sizes'); if (s) s.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (U.addBag(p.h, st.k, true)) { U.toast('Added to your bag.'); U.open('bagDrawer'); }
  }
  function bind() {
    $$('[data-size]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-size'), s = p.sz.filter(function (x) { return x.k === k; })[0]; if (s.a) { st.k = k; st.bis = ''; if (G.inWish(p.h)) G.setWishSize(p.h, k); } else { st.bis = st.bis === k ? '' : k; } draw(); if (st.bis) { var f = $('#bisEmail'); if (f && !matchMedia('(pointer:coarse)').matches) f.focus(); } }; });
    $$('[data-img]').forEach(function (b) { b.onclick = function () { st.img = +b.dataset.img; draw(); }; });
    var sg = $('#sgBtn'); if (sg) sg.onclick = sizeGuide;
    $('#addBtn').onclick = add; $('#addBtn2').onclick = add;
    var stage = $('#stage'), im = $('#stageImg');
    function big() { U.modal('<div style="overflow:auto;max-height:88vh;touch-action:pinch-zoom pan-x pan-y"><img src="' + G.img((p.im[st.img] || p.im[0]).s, 1800) + '" alt="' + esc(p.t) + '" style="width:100%;height:auto;background:#fff"></div>'); }
    stage.onclick = function (e) {
      if (matchMedia('(pointer:coarse)').matches || window.innerWidth < 861) { big(); return; }
      var on = stage.classList.toggle('is-zoom'); move(e); $('.stage__hint').textContent = on ? 'Click to zoom out' : 'Click to zoom';
    };
    stage.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); big(); } };
    function move(e) { var r = stage.getBoundingClientRect(); im.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; }
    stage.onmousemove = function (e) { if (stage.classList.contains('is-zoom')) move(e); };
    stage.onmouseleave = function () { stage.classList.remove('is-zoom'); $('.stage__hint').textContent = 'Click to zoom'; };
    var bf = $('#bisForm'); if (bf) bf.onsubmit = function (e) {
      e.preventDefault(); var v = $('#bisEmail').value.trim(), ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); $('#bisErr').hidden = ok; if (!ok) { $('#bisEmail').focus(); return; }
      var s = p.sz.filter(function (x) { return x.k === st.bis; })[0];
      G.addInbox('bis', { h: p.h, k: st.bis, sizeLabel: G.sizeLabel(s), email: v, title: p.t });
      bf.innerHTML = '<p style="font-weight:700">Got it. We’ll email you when size ' + esc(G.sizeLabel(s)) + ' is back.</p><p class="small" style="margin-top:4px">Demonstration: see it under Customers, Back-in-stock requests in the <a class="link" href="admin.html#customers">staff dashboard</a>.</p>';
    };
  }

  /* ---------- recommendations (rules, no tracking) ---------- */
  var NEUTRAL = { white: 1, black: 1, grey: 1, brown: 1 };
  var PAIR = { tops: ['skirts', 'shorts', 'pants', 'jeans'], sweaters: ['skirts', 'pants', 'jeans'], sweatshirts: ['shorts', 'pants', 'jeans', 'skirts', 'activewear'], skirts: ['tops', 'sweaters', 'sweatshirts'], shorts: ['tops', 'sweatshirts'], pants: ['tops', 'sweaters', 'sweatshirts'], jeans: ['tops', 'sweaters', 'sweatshirts'], dresses: ['outerwear', 'sweaters'], sets: ['outerwear', 'sweatshirts'], outerwear: ['dresses', 'tops', 'jeans'], pajamas: ['pajamas', 'sweatshirts'], activewear: ['sweatshirts', 'tops'], swim: ['shorts', 'tops'], accessories: ['sweatshirts', 'shorts'] };
  function hash(s) { var n = 0; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 9973; return n; }
  function sizeOverlap(a, b) { var f = {}; a.sz.forEach(function (s) { if (s.a) s.f.forEach(function (k) { f[k] = 1; }); }); return b.sz.some(function (s) { return s.a && s.f.some(function (k) { return f[k]; }); }); }
  function pairs() {
    var want = PAIR[p.c] || ['tops'];
    return G.products().filter(function (x) { return x.h !== p.h && x.inStock && want.indexOf(x.c) > -1 && (p.d === 'all' || x.d === p.d) && (p.d === 'all' || sizeOverlap(p, x)); }).map(function (x) {
      var s = 0;
      if (x.col.some(function (c) { return NEUTRAL[c]; }) || x.dn) s += 2;
      if (x.col.some(function (c) { return p.col.indexOf(c) > -1; })) s += 2;
      if (x.occ.some(function (o) { return o !== 'school' && p.occ.indexOf(o) > -1; })) s += 3;
      if (x.bs != null) s += 1;
      return { x: x, s: s * 100 + (hash(p.h + x.h) % 90) };
    }).sort(function (a, b) { return b.s - a.s; }).map(function (r) { return r.x; });
  }
  function extras() {
    var of = G.outfits().filter(function (o) { return o.items.some(function (i) { return i.h === p.h; }); })[0];
    var pr = pairs();
    if (of && window.GGLook) { $('#ctlSec').hidden = false; $('#ctlNote').textContent = 'This piece is part of “' + of.name + '”. Pick your sizes and add them together.'; GGLook.shop($('#ctlBox'), of, { more: true }); }
    else if (pr.length) {
      // build a one-off outfit from this piece + its best match, so the same picker works
      var mate = pr.shift(); $('#ctlSec').hidden = false; $('#ctlNote').textContent = 'Matched by color, occasion and the sizes in stock.';
      GGLook.shop($('#ctlBox'), { id: 'pair', name: 'Pair it with the ' + mate.t, occ: '', dept: '', items: [{ h: p.h, x: 36, y: 35 }, { h: mate.h, x: 64, y: 65 }] }, {});
    }
    var seenCat = {}, rec = pr.filter(function (x) { if (seenCat[x.c] >= 2) return false; seenCat[x.c] = (seenCat[x.c] || 0) + 1; return true; }).slice(0, 3);
    if (rec.length) { $('#recSec').hidden = false; $('#recBox').innerHTML = rec.map(function (x) { return U.card(x); }).join(''); }
    var rel = G.products().filter(function (x) { return x.h !== p.h && x.inStock && x.c === p.c && (x.d === p.d); }).map(function (x) { return { x: x, s: (x.b === p.b ? 3 : 0) + (x.col.some(function (c) { return p.col.indexOf(c) > -1; }) ? 2 : 0) + (hash(x.h + p.h) % 10) / 10 }; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 10).map(function (r) { return r.x; });
    if (rel.length) { $('#relSec').hidden = false; $('#relRail').innerHTML = rel.map(function (x) { return U.card(x); }).join(''); }
    var rc = G.recent().filter(function (x) { return x !== p.h; }).map(G.product).filter(Boolean);
    if (rc.length) { $('#recentSec').hidden = false; $('#recentRail').innerHTML = rc.slice(0, 10).map(function (x) { return U.card(x); }).join(''); }
    G.seen(p.h);
  }
  draw(); extras();
  // phone: show the sticky add bar once the main button scrolls away
  function sticky() { var b = $('#addBtn'); if (!b) return; var r = b.getBoundingClientRect(); $('#stickyBuy').classList.toggle('is-on', r.bottom < 60 || r.top > window.innerHeight); }
  window.addEventListener('scroll', sticky, { passive: true }); window.addEventListener('resize', sticky); sticky();
  document.addEventListener('gg:wish', function () { if (G.inWish(p.h) && st.k) G.setWishSize(p.h, st.k); });
})();
