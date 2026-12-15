/* Bag page. Demonstration only: the checkout step shows where Shopify takes over and never places an order. */
(function () {
  'use strict';
  var LP = window.LP, esc = LP.esc, qs = LP.qs, qsa = LP.qsa, root = qs('[data-cart]'); if (!root) return;
  var view = 'bag', codeMsg = '', lastOrder = null;
  function sizeOf(p, label) { return p.s.filter(function (s) { return s.l === label; })[0] || null; }
  function lines() {
    return LP.bag.items().map(function (x, i) {
      var p = LP.byH[x.h], s = sizeOf(p, x.s), rt = LP.returnTerms(p);
      var sizeTxt = p.k === 'giftcard' ? x.s : (s && s.c.length && LP.LAD[s.c[0]].key !== 'OS' ? 'Size ' + LP.disp(s) : (x.s && s && !s.c.length ? x.s : ''));
      return '<li class="tl-line"><a class="tl-line-img" href="product.html?h=' + encodeURIComponent(p.h) + '">' + LP.media(p, 300) + '</a>' +
        '<div class="tl-line-info"><span class="pc-brand">' + esc(p.brand) + '</span><a class="pc-title" href="product.html?h=' + encodeURIComponent(p.h) + '">' + esc(p.t) + '</a>' + (sizeTxt ? '<span class="tl-line-size">' + esc(sizeTxt) + '</span>' : '') +
        '<span class="tl-line-tags">' + (x.reg ? '<span class="tag tag-new">Registry gift</span>' : '') + (LP.pct(p) >= 40 ? '<span class="tag tag-sale">Final sale</span>' : p.c ? '<span class="tag tag-sale">' + LP.pct(p) + '% off</span>' : '') + '</span>' +
        '<span class="tl-line-ret"><b>' + esc(rt.label) + '.</b> ' + esc(rt.text) + '</span>' +
        '<span class="tl-line-ctl"><span class="qty"><button type="button" data-qty="' + i + '" data-d="-1" aria-label="One fewer of ' + esc(p.t) + '">−</button><span>' + x.q + '</span><button type="button" data-qty="' + i + '" data-d="1" aria-label="One more of ' + esc(p.t) + '">+</button></span>' +
        '<button type="button" class="linkbtn" data-qty="' + i + '" data-d="-99">Remove</button><button type="button" class="linkbtn" data-cart-save="' + i + '">Save for later</button></span></div>' +
        '<div class="tl-line-price">' + LP.money(p.p * x.q) + (p.c ? '<s>' + LP.money(p.c * x.q) + '</s>' : '') + (x.q > 1 ? '<small>' + LP.money(p.p) + ' each</small>' : '') + '</div></li>';
    }).join('');
  }
  function summary() {
    var sub = LP.bag.total(), ful = LP.bag.ful(), ship = ful === 'ship' ? 12 : 0, n = LP.bag.count();
    return '<aside class="tl-sum panel" aria-labelledby="sum-h"><h2 id="sum-h">Order summary</h2>' +
      '<fieldset class="tl-ful"><legend class="label">How would you like to get your order?</legend>' +
      '<label><input type="radio" name="ful" value="ship"' + (ful === 'ship' ? ' checked' : '') + '><span><b>Ship it</b>$12 flat rate by UPS. Orders placed by 1 PM Monday to Friday are processed the same day.</span></label>' +
      '<label><input type="radio" name="ful" value="pickup"' + (ful === 'pickup' ? ' checked' : '') + '><span><b>Pick up in store</b>We\'ll let you know when it\'s ready.</span></label></fieldset>' +
      (ful === 'pickup' ? '<div class="tl-pickup"><p><b>The Lili Pad, Cahaba Heights</b><br>3138 Heights Village, Birmingham, AL 35243<br><a href="tel:+12052981811">205.298.1811</a></p><p class="muted">' + LP.hoursHtml('short') + '</p></div>' : '') +
      '<form class="tl-code" data-cart-code><label for="cart-code">Gift card or discount code</label><div class="tl-code-row"><input class="input" id="cart-code" type="text" autocomplete="off" placeholder="Enter a code"><button class="btn btn-line btn-sm" type="submit">Apply</button></div>' + (codeMsg ? '<p class="note tl-code-msg" role="status">' + codeMsg + '</p>' : '') + '</form>' +
      '<div class="bag-row"><span>Subtotal, ' + n + ' item' + (n === 1 ? '' : 's') + '</span><span>' + LP.money(sub) + '</span></div>' +
      '<div class="bag-row"><span>' + (ful === 'ship' ? 'Shipping, UPS flat rate' : 'Store pickup') + '</span><span>' + (ful === 'ship' ? LP.money(ship) : 'No shipping charge') + '</span></div>' +
      '<div class="bag-row"><span>Tax</span><span class="muted">Calculated at checkout</span></div>' +
      '<div class="bag-row total"><span>Total before tax</span><span>' + LP.money(sub + ship) + '</span></div>' +
      '<button class="btn btn-primary btn-block" type="button" data-cart-checkout>Check out</button>' +
      '<p class="demo-note">Demonstration bag. Nothing is charged and no order is placed in this preview.</p></aside>';
  }
  function bagView() {
    var it = LP.bag.items(), n = LP.bag.count();
    qs('[data-cart-h]').textContent = n ? 'Your bag, ' + n + ' item' + (n === 1 ? '' : 's') : 'Your bag';
    if (!it.length) { root.className = 'wrap tl-cart is-empty'; root.innerHTML = '<div class="empty-state"><h3>Your bag is empty</h3><p>Pick your child\'s size and see what is in stock today.</p><p class="tl-empty-cta"><a class="btn btn-primary" href="shop.html?new=1">Shop new arrivals</a><a class="btn btn-line" href="gift-finder.html">Find a gift</a></p></div>'; return; }
    root.className = 'wrap tl-cart';
    root.innerHTML = '<div class="tl-cart-main"><ul class="tl-lines">' + lines() + '</ul><p class="tl-cart-keep"><a class="tlink" href="shop.html">Keep shopping</a></p></div>' + summary();
  }
  function checkoutView() {
    var sub = LP.bag.total(), ful = LP.bag.ful(), ship = ful === 'ship' ? 12 : 0, n = LP.bag.count();
    root.className = 'wrap tl-cart is-checkout';
    qs('[data-cart-h]').textContent = 'Checkout';
    root.innerHTML = '<section class="panel tl-handoff"><span class="tag tag-demo">Demonstration</span><h2 tabindex="-1">This is where Shopify\'s secure checkout takes over</h2>' +
      '<p>On the live site, pressing Check out sends the shopper to The Lili Pad\'s own Shopify checkout with this bag already in it. Shopify collects the address and payment, applies gift cards and discount codes, calculates tax, and creates the order. None of that is rebuilt here.</p>' +
      '<ol class="tl-handoff-steps"><li><b>Bag</b><span>' + n + ' item' + (n === 1 ? '' : 's') + ', ' + LP.money(sub) + '</span></li><li><b>' + (ful === 'ship' ? 'Shipping' : 'Store pickup') + '</b><span>' + (ful === 'ship' ? '$12 flat rate by UPS' : 'Cahaba Heights. The shop lets the customer know when it is ready.') + '</span></li><li><b>Payment</b><span>Handled by Shopify. This preview never asks for a card.</span></li></ol>' +
      '<div class="tl-handoff-cta"><button class="btn btn-primary" type="button" data-cart-finish>Finish the demonstration</button><button class="btn btn-line" type="button" data-cart-back>Back to bag</button></div>' +
      '<p class="demo-note">Finishing saves a sample order to this browser so you can see it in the account order history and the staff dashboard. No order is placed and nothing is charged.</p></section>';
    var h = qs('h2', root); try { h.focus({ preventScroll: true }); } catch (e) {} window.scrollTo({ top: 0 });
  }
  function doneView() {
    var o = lastOrder; root.className = 'wrap tl-cart is-checkout';
    qs('[data-cart-h]').textContent = 'Demonstration complete';
    root.innerHTML = '<section class="panel tl-handoff tl-done"><span class="tag tag-demo">Sample order ' + esc(o.id) + '</span><h2 tabindex="-1">No order was placed and nothing was charged</h2>' +
      '<p>This is the point where a shopper would see their Shopify order confirmation. For the demonstration we saved a sample order with ' + (function (n) { return n + ' item' + (n === 1 ? '' : 's'); })(o.items.reduce(function (n, x) { return n + x.q; }, 0)) + ', ' + (o.ful === 'ship' ? 'shipping by UPS' : 'store pickup') + ', total before tax ' + LP.money(o.total) + '.</p>' +
      '<ul class="tl-done-items">' + o.items.map(function (x) { var p = LP.byH[x.h]; return '<li>' + (p && p.i ? '<img src="' + esc(LP.img(p, 120)) + '" alt="" width="120" height="160">' : '') + '<span>' + esc(p ? p.t : x.h) + '<small>' + (function () { var z = p && sizeOf(p, x.s); return z && z.c.length && LP.LAD[z.c[0]].key !== 'OS' ? 'Size ' + esc(LP.disp(z)) + ', ' : (x.s && p && p.k === 'giftcard' ? esc(x.s) + ', ' : ''); })() + 'Qty ' + x.q + ', ' + LP.money(x.price * x.q) + '</small></span></li>'; }).join('') + '</ul>' +
      '<div class="tl-handoff-cta"><a class="btn btn-primary" href="account.html#orders">See it in order history</a><a class="btn btn-line" href="shop.html?new=1">Keep shopping</a></div></section>';
    var h = qs('h2', root); try { h.focus({ preventScroll: true }); } catch (e) {} window.scrollTo({ top: 0 });
  }
  function more() {
    var sec = qs('[data-cart-more]'), it = LP.bag.items();
    if (!it.length || view !== 'bag') { sec.hidden = true; return; }
    var inBag = {}; it.forEach(function (x) { inBag[x.h] = 1; });
    var picks = [], seen = {};
    function push(p) { if (p && p.i && !inBag[p.h] && !seen[p.h] && LP.inStock(p) && picks.length < 4) { seen[p.h] = 1; picks.push(p); } }
    it.forEach(function (x) { var p = LP.byH[x.h]; if (p.f) LP.P.forEach(function (o) { if (o.f === p.f) push(o); }); });
    it.forEach(function (x) {
      var p = LP.byH[x.h], s = sizeOf(p, x.s), keys = s ? s.c.map(function (c) { return LP.LAD[c].key; }) : [];
      var f = { b: [LP.slug(p.brand)], stock: 1 }; if (keys.length && keys[0] !== 'OS') f.s = keys; if (p.g === 'g') f.g = 'girl'; if (p.g === 'b') f.g = 'boy';
      LP.sortList(LP.filter(f), 'new').filter(function (o) { return o.k !== p.k; }).slice(0, 3).forEach(push);
    });
    sec.hidden = !picks.length; qs('[data-cart-more-grid]').innerHTML = picks.map(function (p) { return LP.card(p); }).join('');
  }
  function render() { if (view === 'checkout' && LP.bag.items().length) checkoutView(); else if (view === 'done') doneView(); else { view = 'bag'; bagView(); } more(); }
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if (t.closest('[data-cart-checkout]')) { view = 'checkout'; render(); }
    else if (t.closest('[data-cart-back]')) { view = 'bag'; render(); }
    else if ((b = t.closest('[data-cart-save]'))) { var x = LP.bag.items()[+b.getAttribute('data-cart-save')]; if (x) { if (!LP.wish.has(x.h)) LP.wish.toggle(x.h); LP.bag.setQty(+b.getAttribute('data-cart-save'), 0); LP.toast('Saved to your wishlist.'); } }
    else if (t.closest('[data-cart-finish]')) {
      var orders = LP.load('lp_orders_demo', []), ful = LP.bag.ful(), sub = LP.bag.total();
      lastOrder = { id: 'DEMO-' + (1042 + orders.length), at: new Date().toISOString(), items: LP.bag.items().map(function (x) { return { h: x.h, s: x.s, q: x.q, price: LP.byH[x.h].p }; }), ful: ful, total: Math.round((sub + (ful === 'ship' ? 12 : 0)) * 100) / 100 };
      orders.unshift(lastOrder); LP.save('lp_orders_demo', orders.slice(0, 20));
      view = 'done'; LP.bag.clear();
    }
  });
  document.addEventListener('submit', function (e) {
    if (!e.target.matches('[data-cart-code]')) return;
    e.preventDefault();
    var v = qs('#cart-code').value.trim();
    if (!v) codeMsg = 'Type a gift card number or discount code first.';
    else if (v.toLowerCase() === 'hello') codeMsg = '<b>Hello</b> is the welcome offer: 15% off a first order for new subscribers to the list. Shopify applies it at checkout, so this demonstration total does not change.';
    else codeMsg = 'Gift cards and discount codes are checked by Shopify at checkout. Nothing is applied in this demonstration.';
    render(); var i = qs('#cart-code'); if (i) i.value = v;
  });
  LP.on(function (w) { if (w === 'bag') render(); });
  LP.onKidChange = function () { more(); };
  render();
})();
