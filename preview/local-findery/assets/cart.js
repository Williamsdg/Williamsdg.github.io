/* Cart page + demo checkout.
   On a Shopify theme the lines come from /cart.js and "Check out" posts to /cart (name="checkout"), which hands off
   to Shopify's checkout; LF.cart.shopifyItems() and LF.cart.permalink() give the same lines in Shopify's shapes. */
(function () {
  'use strict';
  var $ = LF.$, $$ = LF.$$, esc = LF.esc;
  var STATES = 'AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|DC District of Columbia|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming'.split('|');
  $('[data-states]').innerHTML = STATES.map(function (s) { var k = s.slice(0, 2); return '<option value="' + k + '"' + (k === 'AL' ? ' selected' : '') + '>' + s.slice(3) + '</option>'; }).join('');

  var step = 1, details = null, placed = null;

  function render() {
    var L = LF.cart.detailed(), sub = LF.cart.subtotal(), n = LF.cart.count();
    var co = $('[data-checkout]');
    if (placed) return;
    $('[data-cart-sub]').textContent = n ? LF.plural(n, 'item') + ', ' + LF.money(sub) : '';
    if (!L.length) {
      $('[data-cart-main]').classList.add('is-empty');
      var wl = LF.wish.list().map(function (h) { return LF.byH[h]; }).filter(function (p) { return p && LF.avail(p).length; });
      $('[data-lines]').innerHTML = '<div class="empty cart-empty"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#il-box"/></svg><p class="h3">Your bag is empty</p><p class="muted">Set a budget and fill a gift bag, or browse everything in stock.</p><div class="cart-empty-act"><a class="btn btn--coral" href="gift-bag.html">' + LF.icon('bagplus') + 'Fill a gift bag</a><a class="btn btn--ghost" href="shop.html">Shop all gifts</a></div></div>' +
        (wl.length ? '<div class="cart-wl"><h2 class="h3">From your wishlist</h2><div class="grid">' + wl.slice(0, 4).map(function (p) { return LF.card(p); }).join('') + '</div></div>' : '');
      $('[data-sum]').hidden = true;
      co.hidden = true;
      return;
    }
    $('[data-cart-main]').classList.remove('is-empty');
    $('[data-sum]').hidden = false;
    $('[data-lines]').innerHTML = L.map(function (l) { return LF.lineHtml(l, { save: true }); }).join('');
    var free = sub >= LF.FREE_SHIP;
    $('[data-sum-body]').innerHTML = LF.shipMeter(sub) +
      '<div class="sum-row"><span>Subtotal</span><span class="price">' + LF.money(sub) + '</span></div>' +
      '<div class="sum-row"><span>Shipping</span><span>' + (free ? '<b class="ok">Free</b>' : 'At checkout') + '</span></div>' +
      '<div class="sum-row"><span>Tax</span><span>At checkout</span></div>' +
      '<div class="sum-row total"><span>Estimated total</span><span class="price">' + LF.money(sub) + '</span></div>' +
      '<a class="btn btn--block" href="#checkout" data-go-checkout>Check out</a>' +
      '<a class="btn btn--ghost btn--block" href="shop.html">Keep shopping</a>' +
      '<p class="fine">All sales are final. The shop does not offer refunds, exchanges or returns, so check sizes and scents before you order.</p>';
    if (step === 2) review();
  }

  /* ---------- checkout ---------- */
  function openCheckout(focus) {
    if (!LF.cart.count()) return;
    var co = $('[data-checkout]');
    co.hidden = false;
    show(step);
    if (focus) {
      co.scrollIntoView({ behavior: LF.reduced() ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { co.focus({ preventScroll: true }); }, LF.reduced() ? 0 : 400);
    }
  }
  function show(s) {
    step = s;
    $$('[data-step]').forEach(function (el) { el.hidden = +el.getAttribute('data-step') !== s; });
    $$('[data-step-mark]').forEach(function (el) {
      var k = +el.getAttribute('data-step-mark');
      if (k === s) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
      el.classList.toggle('is-done', k < s);
    });
  }
  function fieldErr(input, msg) {
    var e = input.parentNode.querySelector('.err');
    if (e) { e.textContent = msg || ''; e.hidden = !msg; }
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg && e) { e.id = e.id || input.id + '-err'; input.setAttribute('aria-describedby', e.id); } else input.removeAttribute('aria-describedby');
  }
  function validate(form) {
    var bad = null;
    $$('input[required], select[required]', form).forEach(function (i) {
      var v = i.value.trim(), msg = '';
      if (!v) msg = 'Enter your ' + i.previousElementSibling.textContent.toLowerCase() + '.';
      else if (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Enter an email like name@example.com.';
      else if (i.name === 'zip' && !/^\d{5}(-\d{4})?$/.test(v)) msg = 'Enter a 5-digit ZIP code.';
      fieldErr(i, msg);
      if (msg && !bad) bad = i;
    });
    return bad;
  }
  function review() {
    var L = LF.cart.detailed(), sub = LF.cart.subtotal(), d = details, free = sub >= LF.FREE_SHIP;
    $('[data-review]').innerHTML =
      '<div class="co-rev-grid"><div><h3 class="co-rev-h">Contact</h3><p>' + esc(d.email) + '</p></div>' +
      '<div><h3 class="co-rev-h">Ship to</h3><p>' + esc(d.first + ' ' + d.last) + '<br>' + esc(d.addr) + '<br>' + esc(d.city) + ', ' + esc(d.state) + ' ' + esc(d.zip) + '</p></div></div>' +
      '<h3 class="co-rev-h">Items</h3><ul class="co-items">' + L.map(function (l) {
        return '<li>' + (l.p.im.length ? '<img src="' + LF.pimg(l.p, 120, l.v[5] || 0) + '" alt="">' : '<span></span>') + '<span><b>' + esc(l.p.t) + '</b>' + (l.v[1] ? '<span>' + esc(l.v[1]) + '</span>' : '') + '</span><span class="co-q">× ' + l.q + '</span><span class="price">' + LF.money(l.total) + '</span></li>';
      }).join('') + '</ul>' +
      '<div class="co-totals"><div class="sum-row"><span>Subtotal</span><span class="price">' + LF.money(sub) + '</span></div>' +
      '<div class="sum-row"><span>Shipping</span><span>' + (free ? '<b class="ok">Free</b>' : 'Worked out by Shopify from your address') + '</span></div>' +
      '<div class="sum-row"><span>Tax</span><span>Worked out by Shopify</span></div>' +
      '<div class="sum-row total"><span>Total before shipping and tax</span><span class="price">' + LF.money(sub) + '</span></div></div>';
  }
  function done() {
    var L = LF.cart.detailed(), sub = LF.cart.subtotal();
    var no = 'DEMO-' + String(Math.floor(1000 + Math.random() * 9000));
    placed = { no: no };
    $('[data-done]').innerHTML =
      '<div class="co-done-ic" aria-hidden="true">' + LF.icon('check') + '</div>' +
      '<h3 class="h2">Thank you, ' + esc(details.first) + '</h3>' +
      '<p class="lede">Demo order <b>' + no + '</b> was placed in this preview only. Nothing was charged and the shop did not receive an order.</p>' +
      '<ul class="co-items">' + L.map(function (l) { return '<li>' + (l.p.im.length ? '<img src="' + LF.pimg(l.p, 120, l.v[5] || 0) + '" alt="">' : '<span></span>') + '<span><b>' + esc(l.p.t) + '</b>' + (l.v[1] ? '<span>' + esc(l.v[1]) + '</span>' : '') + '</span><span class="co-q">× ' + l.q + '</span><span class="price">' + LF.money(l.total) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="sum-row total"><span>Subtotal</span><span class="price">' + LF.money(sub) + '</span></div>' +
      '<div class="co-act"><a class="btn" href="shop.html">Back to the shop</a><a class="btn btn--ghost" href="gift-bag.html">Fill a gift bag</a></div>';
    show(3);
    $('[data-cart-main]').hidden = true;
    $('[data-cart-h]').textContent = 'Order placed';
    $('[data-cart-sub]').textContent = 'A demonstration order. Nothing was charged.';
    LF.cart.clear();
    var co = $('[data-checkout]');
    co.scrollIntoView({ behavior: 'auto', block: 'start' });
    co.focus({ preventScroll: true });
  }

  $('[data-step="1"]').addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = validate(e.target);
    if (bad) { bad.focus(); return; }
    var fd = new FormData(e.target);
    details = {}; fd.forEach(function (v, k) { details[k] = String(v).trim(); });
    review(); show(2);
    $('[data-checkout]').scrollIntoView({ behavior: LF.reduced() ? 'auto' : 'smooth', block: 'start' });
    var h = $('[data-step="2"] .co-rev-h'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  });
  $('[data-step="1"]').addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') fieldErr(e.target, ''); });

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-go-checkout]')) { e.preventDefault(); history.replaceState(null, '', '#checkout'); openCheckout(true); return; }
    if (e.target.closest('[data-sample]')) {
      var f = $('[data-step="1"]');
      var sample = { email: 'jordan.ellis@example.com', first: 'Jordan', last: 'Ellis', addr: '100 Example Lane', city: 'Hazel Green', state: 'AL', zip: '35750' };
      Object.keys(sample).forEach(function (k) { var i = f.elements[k]; if (i) { i.value = sample[k]; fieldErr(i, ''); } });
      return;
    }
    if (e.target.closest('[data-back]')) { show(1); $('#co-email').focus(); return; }
    if (e.target.closest('[data-place]')) {
      var ok = $('[data-agree]').checked;
      $('[data-agree-err]').hidden = ok;
      if (!ok) { $('[data-agree]').focus(); return; }
      if (!LF.cart.count()) return;
      done();
    }
  });

  LF.on(function (what) { if (what === 'lf_cart_v1') render(); });
  render();
  if (location.hash === '#checkout') openCheckout(true);
  window.addEventListener('hashchange', function () { if (location.hash === '#checkout') { LF.close(true); openCheckout(true); } });
  /* the drawer's "Check out" link points here; on this page, close the drawer and jump down instead of reloading */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="cart.html#checkout"]');
    if (!a) return;
    e.preventDefault(); LF.close(true); history.replaceState(null, '', '#checkout'); openCheckout(true);
  });
})();
