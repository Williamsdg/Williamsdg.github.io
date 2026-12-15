/* Product page. Sizes, prices and availability are the feed's; nothing here invents stock or specs. */
(function () {
  'use strict';
  var LP = window.LP, esc = LP.esc, qs = LP.qs, qsa = LP.qsa, q = LP.params();
  var p = LP.byH[q.h], root = qs('[data-pdp]');
  if (!p || p.hidden) {
    root.innerHTML = '<div class="empty-state"><h3>We couldn\'t find that piece</h3><p>It may have sold through. Have a look at what just came in.</p><a class="btn btn-primary" href="shop.html?new=1">Shop new arrivals</a></div>';
    return;
  }
  LP.recent.push(p.h);
  document.title = p.t + ' | The Lili Pad';
  var imgs = [p.i].concat(p.x).filter(Boolean), cur = 0, sel = '', isCard = p.k === 'giftcard';
  var kid = LP.kids.active(), reg = LP.load('lp_reg_v1', null), myReg = reg && reg.mine;
  var gLabel = p.g === 'g' ? ['Girls', 'g=girl'] : p.g === 'b' ? ['Boys', 'g=boy'] : null;
  qs('[data-crumbs]').innerHTML = '<a href="index.html">Home</a> / ' + (gLabel ? '<a href="shop.html?' + gLabel[1] + '">' + gLabel[0] + '</a> / ' : '') + '<a href="shop.html?' + (gLabel ? gLabel[1] + '&amp;' : '') + 'c=' + p.k + '">' + esc(LP.CAT[p.k]) + '</a> / <span>' + esc(p.t) + '</span>';

  function entry(l) { return p.s.filter(function (s) { return s.l === l; })[0]; }
  function gallery() {
    if (!imgs.length) return '<div class="pdp-main"><span class="pc-ph"><span>Photo coming soon</span></span></div>';
    return '<button type="button" class="pdp-main" data-zoom aria-label="Zoom photo of ' + esc(p.t) + '"><img data-main src="' + esc(LP.imgX(imgs[cur], 1100)) + '" alt="' + esc(p.t) + '" width="900" height="1200" fetchpriority="high"><span class="pdp-zoomhint">' + LP.IC.zoom + ' Zoom</span></button>' +
      (imgs.length > 1 ? '<div class="pdp-thumbs" role="group" aria-label="More photos">' + imgs.map(function (im, i) { return '<button type="button" data-thumb="' + i + '" aria-pressed="' + (i === cur) + '" aria-label="Photo ' + (i + 1) + '"><img src="' + esc(LP.imgX(im, 160)) + '" alt="" width="120" height="160"></button>'; }).join('') + '</div>' : '');
  }
  function sizeBtns() {
    var keys = kid ? kid.sizes : [];
    return p.s.map(function (s) {
      var k = s.c.some(function (c) { return keys.indexOf(LP.LAD[c].key) > -1; });
      return '<button type="button" class="sz pdp-sz' + (s.a ? '' : ' is-out') + (k ? ' is-kid' : '') + (sel === s.l ? ' is-on' : '') + '" data-size="' + esc(s.l) + '" aria-pressed="' + (sel === s.l) + '" aria-label="Size ' + esc(LP.disp(s)) + (s.a ? ', in stock' : ', sold out') + '">' + esc(isCard ? s.l.replace('.00', '') : LP.disp(s)) + '</button>';
    }).join('');
  }
  function stateBlock() {
    var s = sel ? entry(sel) : null, av = p.s.filter(function (x) { return x.a; });
    var h = '';
    if (!isCard) {
      var kidFit = kid ? LP.fits(p, kid.sizes, false) : [];
      if (kid && kidFit.length) { var ok = kidFit.filter(function (x) { return x.a; }); h += '<p class="pdp-kid ' + (ok.length ? 'ok' : 'no') + '">' + (ok.length ? 'In stock in ' + ok.map(LP.disp).map(esc).join(', ') : 'Sold out in ' + kidFit.map(LP.disp).map(esc).join(', ')) + ' for <b>' + esc(kid.name) + '</b></p>'; }
    }
    h += '<div class="pdp-sizehead"><span class="label">' + (isCard ? 'Amount' : 'Size') + (s ? ': <b>' + esc(isCard ? s.l.replace('.00', '') : LP.disp(s)) + '</b>' : '') + '</span>' + (isCard ? '' : '<button type="button" class="linkbtn" data-open="size-guide">Size guide</button>') + '</div>';
    h += '<div class="sz-row pdp-sizes" role="group" aria-label="' + (isCard ? 'Amount' : 'Size') + '">' + sizeBtns() + '</div>';
    if (!isCard) {
      h += '<p class="hint pdp-avail">' + (av.length ? '<b>' + av.length + ' of ' + p.s.length + '</b> size' + (p.s.length > 1 ? 's' : '') + ' in stock' : 'Every size is sold out') + (s && s.l && LP.disp(s) !== s.l ? '. The tag in this size reads “' + esc(s.l) + '”' : '') + '.</p>';
    }
    if (s && !s.a) {
      h += '<form class="pdp-notify" data-notify><p><b>Size ' + esc(LP.disp(s)) + ' is sold out.</b> Leave your email and we\'ll write when it\'s back.</p><div class="pdp-notify-row"><label class="sr" for="bis-email">Email</label><input id="bis-email" class="input" type="email" required placeholder="Your email" autocomplete="email"><button class="btn btn-ink" type="submit">Notify me</button></div></form>';
    } else {
      h += '<div class="pdp-cta"><button class="btn btn-primary" type="button" data-add' + (av.length ? '' : ' disabled') + '>' + (av.length ? (s ? 'Add to bag' : 'Choose a size') : 'Sold out') + '</button>' +
        '<button class="btn btn-line pdp-wish" type="button" data-wish="' + esc(p.h) + '" aria-pressed="' + LP.wish.has(p.h) + '">' + (LP.wish.has(p.h) ? 'Saved' : 'Save to wishlist') + '</button></div>';
    }
    if (!isCard && (myReg || q.reg)) h += '<p class="pdp-reg"><button type="button" class="linkbtn" data-reg-add>' + LP.IC.gift + ' Add to my registry' + (myReg && myReg.title ? ', ' + esc(myReg.title) : '') + '</button></p>';
    return h;
  }
  function facts() {
    var rt = LP.returnTerms(p);
    if (isCard) return '';
    return '<ul class="pdp-facts"><li>' + LP.IC.truck + '<span><b>$12 flat-rate shipping by UPS.</b> Orders placed by 1 PM Monday to Friday are processed the same day.</span></li>' +
      '<li>' + LP.IC.store + '<span><b>Pick up at our Cahaba Heights shop.</b> We\'ll let you know when your order is ready. <a href="visit.html">Hours and directions</a></span></li>' +
      '<li>' + LP.IC.check + '<span><b>' + esc(rt.label) + '.</b> ' + esc(rt.text) + '</span></li></ul>';
  }
  function details() {
    var d = p.descOver || (window.LPDESC || {})[p.h] || '';
    var occ = p.o.map(function (i) { return LP.OCC[i]; }).filter(function (o) { return o.key !== 'fall'; });
    var bn = LP.P.filter(function (x) { return x.brand === p.brand && !x.hidden; }), bIn = bn.filter(LP.inStock).length;
    var h = '';
    if (d) h += '<details class="acc" open><summary>Description' + LP.IC.down + '</summary><div class="acc-in"><p>' + esc(d).replace(/\s*•\s*/g, '</p><p>').replace(/<p><\/p>/g, '') + '</p></div></details>';
    if (!isCard) h += '<details class="acc"' + (d ? '' : ' open') + '><summary>Sizes and availability' + LP.IC.down + '</summary><div class="acc-in"><div class="table-scroll"><table class="table"><thead><tr><th>Our size</th><th>Brand\'s tag</th><th>Availability</th></tr></thead><tbody>' +
      p.s.map(function (s) { return '<tr><td>' + esc(LP.disp(s)) + '</td><td class="muted">' + esc(s.l || 'One size') + '</td><td>' + (s.a ? '<span class="ok">In stock</span>' : '<span class="no">Sold out</span>') + '</td></tr>'; }).join('') + '</tbody></table></div><p class="hint">Availability as of ' + esc(asof()) + '. On the live site this reads Shopify inventory in real time.</p></div></details>';
    h += '<details class="acc"><summary>Shipping, pickup and returns' + LP.IC.down + '</summary><div class="acc-in"><p>We offer $12 flat rate shipping via UPS. Orders placed by 1 PM are processed the same day, Monday to Friday. Orders placed after 1 PM Friday through Sunday are processed on Monday.</p><p>Choose store pickup at checkout and we\'ll notify you when your order is ready at 3138 Heights Village.</p><p>' + esc(LP.returnTerms(p).text) + ' Return shipping is the responsibility of the customer. If you are exchanging an item, we pay to ship the exchange back to you.</p><p><a class="tlink" href="shipping-returns.html">Full shipping and return policy</a></p></div></details>';
    if (p.brand !== 'Set') h += '<details class="acc"><summary>About ' + esc(p.brand === 'The Lili Pad' ? 'this collection' : p.brand) + LP.IC.down + '</summary><div class="acc-in"><p>' + (p.brand === 'The Lili Pad' ? 'Part of The Lili Pad collection. ' : 'We carry ' + bn.length + ' ' + esc(p.brand) + ' pieces, ' + bIn + ' of them in stock right now. ') + '</p><p><a class="tlink" href="shop.html?b=' + esc(LP.slug(p.brand)) + '">Shop all ' + esc(p.brand) + '</a></p>' + (occ.length ? '<p class="chips">' + occ.map(function (o) { return '<a class="chip" href="shop.html?o=' + o.key + '">' + esc(o.label) + '</a>'; }).join('') + '</p>' : '') + '</div></details>';
    return h;
  }
  function asof() { var a = LP.M.asof.split('-'); return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+a[1] - 1] + ' ' + (+a[2]) + ', ' + a[0]; }
  function price() {
    if (isCard) { var s = sel ? entry(sel) : null; return '<span class="price pdp-price">' + (s ? esc(s.l.replace('.00', '')) : '$10 to $100') + '</span>'; }
    return '<span class="pdp-price">' + LP.priceHtml(p) + '</span> ' + LP.badges(p);
  }
  function render() {
    root.innerHTML = '<div class="pdp-gallery">' + gallery() + '</div><div class="pdp-info"><a class="pdp-brand" href="shop.html?b=' + esc(LP.slug(p.brand)) + '">' + esc(p.brand) + '</a><h1>' + esc(p.t) + '</h1><p class="pdp-priceline">' + price() + '</p><div data-state>' + stateBlock() + '</div>' + facts() + '<div class="pdp-acc">' + details() + '</div></div>';
    sticky();
  }
  function refresh() { qs('[data-state]').innerHTML = stateBlock(); if (isCard) qs('.pdp-priceline').innerHTML = price(); sticky(); }
  function sticky() {
    var st = qs('[data-sticky]'), av = LP.inStock(p), s = sel ? entry(sel) : null;
    st.innerHTML = '<div class="wrap"><span class="pdp-sticky-t"><b>' + esc(p.t) + '</b><span>' + (isCard ? (s ? esc(s.l.replace('.00', '')) : '') : LP.money(p.p) + (s ? ' · Size ' + esc(LP.disp(s)) : '')) + '</span></span><button class="btn btn-primary" type="button" data-add' + (av && !(s && !s.a) ? '' : ' disabled') + '>' + (!av ? 'Sold out' : s ? (s.a ? 'Add to bag' : 'Sold out') : 'Choose a size') + '</button></div>';
  }
  // preselect: the only size, or the active child's size when exactly one is in stock
  if (p.s.length === 1 && p.s[0].a) sel = p.s[0].l;
  else if (kid) { var okk = LP.fits(p, kid.sizes, true); if (okk.length === 1) sel = okk[0].l; }
  render();

  document.addEventListener('click', function (e) {
    var el, t = e.target;
    if ((el = t.closest('[data-size]'))) { sel = el.getAttribute('data-size'); refresh(); var b = qs('[data-size="' + (window.CSS && CSS.escape ? CSS.escape(sel) : sel) + '"]'); if (b) b.focus({ preventScroll: true }); return; }
    if ((el = t.closest('[data-add]'))) {
      if (!sel) { LP.toast('Choose a size first.'); var f = qs('.pdp-sizes'); if (f) { f.scrollIntoView({ block: 'center', behavior: 'smooth' }); f.classList.add('is-nudge'); setTimeout(function () { f.classList.remove('is-nudge'); }, 900); } return; }
      var s = entry(sel); if (LP.bag.add(p.h, sel, q.reg ? { reg: q.reg } : null)) LP.added(p, isCard ? { c: [] } : s); return;
    }
    if ((el = t.closest('[data-thumb]'))) { cur = +el.getAttribute('data-thumb'); qs('.pdp-gallery').innerHTML = gallery(); return; }
    if ((el = t.closest('[data-zoom]'))) {
      var stage = qs('[data-zoom-stage]');
      stage.innerHTML = '<img src="' + esc(LP.imgX(imgs[cur], 2000)) + '" alt="' + esc(p.t) + '">';
      LP.open('zoom'); return;
    }
    if ((el = t.closest('[data-zoom-stage]'))) { el.classList.toggle('is-in'); return; }
    if ((el = t.closest('[data-reg-add]'))) {
      var r = LP.load('lp_reg_v1', null);
      if (!r || !r.mine) { location.href = 'registry.html'; return; }
      var size = sel || ''; if (!r.mine.items.some(function (x) { return x.h === p.h && x.size === size; })) r.mine.items.push({ h: p.h, size: size, qty: 1 });
      LP.save('lp_reg_v1', r); LP.toast('Added to your registry' + (size ? ' in size ' + LP.disp(entry(size)) : '') + '. <a href="registry.html">View registry</a>', true); return;
    }
  });
  // hover zoom on desktop: follow the pointer
  document.addEventListener('mousemove', function (e) {
    var m = e.target.closest && e.target.closest('.pdp-main'); if (!m || !window.matchMedia('(hover:hover)').matches) return;
    var r = m.getBoundingClientRect(), im = qs('img', m); if (!im) return;
    im.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
  });
  document.addEventListener('submit', function (e) {
    if (!e.target.matches('[data-notify]')) return;
    e.preventDefault(); LP.bis.add(p.h, sel);
    e.target.innerHTML = '<p><b>Request saved for size ' + esc(LP.disp(entry(sel))) + '.</b> In this preview no email is sent or stored. The request now shows in the staff dashboard under back-in-stock requests.</p>';
  });
  LP.onKidChange = function () { location.reload(); };

  /* recommendations: real products, simple rules */
  var myKeys = Object.keys(LP.ladKeys(p));
  function overlap(x) { return !myKeys.length || LP.fits(x, myKeys, true).length; }
  function okG(x) { return p.g === 'u' || x.g === 'u' || x.g === p.g; }
  function show(name, items, opt) { if (!items.length) return; qs('[data-sec="' + name + '"]').hidden = false; LP.rail(qs('[data-rail-' + name + ']'), items, opt); }
  if (p.f) {
    var fam = LP.P.filter(function (x) { return x.f === p.f && x.h !== p.h && x.i && !x.hidden; });
    if (fam.length) { var fm = LP.M.fams[p.f - 1]; qs('[data-fam-sub]').textContent = 'The ' + fm[0] + ' print from ' + fm[1] + ' comes in ' + (fam.length + 1) + ' pieces. Grouped by print name from the catalog.'; qs('[data-fam-link]').href = 'siblings.html#set-' + p.f; show('family', fam); }
  }
  var PAIR = { tops: ['bottoms', 'sweaters', 'outerwear'], bottoms: ['tops', 'sweaters'], dresses: ['bows', 'sweaters', 'shoes', 'outerwear'], sets: ['bows', 'shoes', 'outerwear'], onepiece: ['bows', 'sweaters', 'accessories', 'shoes'], layette: ['accessories', 'layette', 'books'], sweaters: ['bottoms', 'tops'], outerwear: ['tops', 'bottoms'], pajamas: ['books', 'pajamas'], shoes: ['dresses', 'sets'], bows: ['dresses'], accessories: ['layette'], books: ['pajamas'], other: [] };
  var want = PAIR[p.k] || [], seen = {}, outfit = [];
  want.forEach(function (c) {
    var pool = LP.P.filter(function (x) { return x.k === c && x.h !== p.h && x.i && !x.hidden && LP.inStock(x) && okG(x) && (/(bows|books|accessories|shoes)/.test(c) || overlap(x)) && !(c === 'bows' && p.g === 'b'); });
    pool.sort(function (a, b) { return (b.brand === p.brand) - (a.brand === p.brand) || shared(b) - shared(a) || a.d - b.d; });
    pool.slice(0, c === want[0] ? 4 : 2).forEach(function (x) { if (!seen[x.h]) { seen[x.h] = 1; outfit.push(x); } });
  });
  function shared(x) { return x.cl.filter(function (c) { return p.cl.indexOf(c) > -1; }).length; }
  if (outfit.length) { qs('[data-outfit-sub]').textContent = isCard ? '' : 'Pieces that pair with it, in stock in the same sizes.'; show('outfit', outfit.slice(0, 10)); }
  var rel = LP.P.filter(function (x) { return x.k === p.k && x.h !== p.h && x.i && !x.hidden && LP.inStock(x) && okG(x) && overlap(x) && x.f !== (p.f || -1); });
  rel.sort(function (a, b) { return (b.brand === p.brand) - (a.brand === p.brand) || Math.abs(a.p - p.p) - Math.abs(b.p - p.p); });
  if (!isCard) show('related', rel.slice(0, 10));
  var rec = LP.recent.list().filter(function (h) { return h !== p.h; }).map(function (h) { return LP.byH[h]; });
  show('recent', rec.slice(0, 10));
  // sticky add bar on phones once the main button scrolls away
  var st = qs('[data-sticky]');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { st.hidden = en[0].isIntersecting || en[0].boundingClientRect.top > 0; }, { threshold: 0 }).observe(qs('.pdp-info h1'));
  }
})();
