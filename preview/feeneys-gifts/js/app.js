/* Feeney's concept storefront. Vanilla JS, no dependencies.
   The cart speaks the Shopify AJAX Cart API's shape (/cart.js, /cart/add.js, /cart/change.js, /cart/update.js).
   In this preview it runs in "local" mode (localStorage). Inside a Shopify theme (window.Shopify.shop set)
   the same calls go to the store's real cart endpoints. Checkout is switched off in the preview. */
(function () {
  'use strict';
  var C = window.FEENEYS_CONFIG, R = window.FEENEYS_RENDER, P = window.FEENEYS_PRODUCTS || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var byId = {}, byH = {};
  P.forEach(function (p) { byId[String(p.id)] = p; byH[p.h] = p; });
  var esc = R.esc, money = R.money, I = R.I;

  /* ---------------- persistence ---------------- */
  var KEY = 'feeneys-concept-v1';
  var S = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  S.cart = S.cart || { items: [], attributes: {}, note: '' };
  S.wish = S.wish || [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  /* ---------------- cart adapter (Shopify AJAX Cart API shape) ---------------- */
  var Cart = (function () {
    var shopify = !!(window.Shopify && window.Shopify.shop);
    function totals(c) {
      c.item_count = c.items.reduce(function (n, i) { return n + i.quantity; }, 0);
      c.total_price = c.items.reduce(function (n, i) { return n + i.price * i.quantity; }, 0);
      return c;
    }
    function json(url, body) {
      return fetch(url, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: body ? JSON.stringify(body) : undefined })
        .then(function (r) { if (!r.ok) throw new Error('Cart request failed (' + r.status + ')'); return r.json(); });
    }
    return {
      mode: shopify ? 'shopify' : 'local',
      get: function () {
        if (shopify) return json('/cart.js').then(function (c) { S.cart = c; return c; });
        return Promise.resolve(totals(S.cart));
      },
      add: function (variantId, quantity, properties) {
        if (shopify) return json('/cart/add.js', { items: [{ id: variantId, quantity: quantity, properties: properties || {} }] }).then(this.get);
        var found = null, p = null, v = null;
        P.some(function (x) { var y = x.vars.filter(function (vv) { return vv.id === variantId; })[0]; if (y) { p = x; v = y; return true; } });
        if (!p) return Promise.reject(new Error('That item is not in this preview.'));
        S.cart.items.forEach(function (i) { if (i.id === variantId) found = i; });
        if (found) found.quantity = Math.min(found.quantity + quantity, 20);
        else S.cart.items.push({
          key: String(variantId), id: variantId, product_id: p.id, handle: p.h, title: p.t, vendor: p.v,
          variant_title: v.t === 'Default Title' ? null : v.t, price: v.p, quantity: quantity,
          image: v.img != null && p.img[v.img] ? p.img[v.img] : p.img[0], properties: properties || {}
        });
        save(); return this.get();
      },
      change: function (key, quantity) {
        if (shopify) return json('/cart/change.js', { id: key, quantity: quantity }).then(function (c) { S.cart = c; return c; });
        S.cart.items = S.cart.items.filter(function (i) { if (i.key === key) i.quantity = quantity; return i.quantity > 0; });
        save(); return this.get();
      },
      update: function (o) {
        if (shopify) return json('/cart/update.js', o).then(function (c) { S.cart = c; return c; });
        if (o.attributes) Object.keys(o.attributes).forEach(function (k) { S.cart.attributes[k] = o.attributes[k]; });
        if (o.note != null) S.cart.note = o.note;
        save(); return this.get();
      }
    };
  })();

  /* ---------------- layers: focus handling ---------------- */
  var stack = [];
  function focusables(el) { return $$('a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])', el).filter(function (x) { return x.offsetParent !== null || x === document.activeElement; }); }
  function openLayer(el, opts) {
    opts = opts || {};
    if (stack.some(function (l) { return l.el === el; })) return;
    stack.push({ el: el, back: document.activeElement, onClose: opts.onClose });
    el.classList.add('open'); el.removeAttribute('inert'); el.setAttribute('aria-hidden', 'false');
    if (opts.scrim !== false) $('.scrim').classList.add('on');
    document.body.classList.add('locked');
    var target = opts.focus ? $(opts.focus, el) : null;
    var doFocus = function () {
      if (el.contains(document.activeElement)) return;
      if (target && !(matchMedia('(pointer:coarse)').matches && /INPUT|TEXTAREA/.test(target.tagName) && !opts.forceFocus)) target.focus({ preventScroll: true });
      else { var f = focusables(el)[0]; if (f) f.focus({ preventScroll: true }); }
    };
    el.getBoundingClientRect(); doFocus(); setTimeout(doFocus, 80);
  }
  function closeLayer(el) {
    var i = -1; stack.forEach(function (l, k) { if (l.el === el) i = k; });
    if (i < 0) return;
    var l = stack.splice(i, 1)[0];
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('inert', '');
    if (!stack.length) { $('.scrim').classList.remove('on'); document.body.classList.remove('locked'); }
    if (l.onClose) l.onClose();
    if (l.back && l.back.focus && document.contains(l.back)) l.back.focus({ preventScroll: true });
  }
  function closeTop() { if (stack.length) closeLayer(stack[stack.length - 1].el); }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (stack.length) { e.preventDefault(); closeTop(); } else closeMegas(); }
    if (e.key === 'Tab' && stack.length) {
      var el = stack[stack.length - 1].el, f = focusables(el); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------------- toast ---------------- */
  var toastT;
  function toast(msg, action) {
    var t = $('.toast'); if (!t) return;
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (action ? '<button type="button">' + esc(action.label) + '</button>' : '');
    if (action) $('button', t).onclick = function () { t.classList.remove('on'); action.fn(); };
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 4200);
  }

  /* ---------------- counts + hearts ---------------- */
  function syncCounts() {
    Cart.get().then(function (c) {
      $$('[data-count="bag"]').forEach(function (el) { el.textContent = c.item_count || ''; el.setAttribute('data-n', c.item_count); });
    });
    $$('[data-count="wish"]').forEach(function (el) { el.textContent = S.wish.length || ''; el.setAttribute('data-n', S.wish.length); });
    $$('[data-wish]').forEach(function (b) {
      var on = S.wish.indexOf(String(b.getAttribute('data-wish'))) > -1;
      if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('wish-on', on);
    });
  }
  function toggleWish(id) {
    id = String(id); var p = byId[id]; if (!p) return;
    var i = S.wish.indexOf(id);
    if (i > -1) { S.wish.splice(i, 1); toast('Removed from your wishlist'); }
    else { S.wish.unshift(id); toast('Saved to your wishlist', { label: 'View wishlist', fn: openWish }); }
    save(); syncCounts(); if ($('#wish').classList.contains('open')) renderWish();
  }

  /* ---------------- bag drawer ---------------- */
  function lineHTML(i) {
    var p = byH[i.handle];
    return '<div class="line" data-key="' + esc(i.key) + '">' +
      '<a class="th" href="' + (p ? R.plink(p) : '#') + '"><img src="' + esc(i.image) + '" alt=""></a>' +
      '<div><h3><a href="' + (p ? R.plink(p) : '#') + '">' + esc(i.title) + '</a></h3>' +
      '<p class="meta">' + esc(i.vendor || '') + (i.variant_title ? ', ' + esc(i.variant_title) : '') + '</p>' +
      '<div class="row"><div class="qty" role="group" aria-label="Quantity of ' + esc(i.title) + '">' +
      '<button type="button" data-qty="-1" aria-label="One fewer">' + I.minus + '</button><span>' + i.quantity + '</span>' +
      '<button type="button" data-qty="1" aria-label="One more">' + I.plus + '</button></div>' +
      '<span class="amt">' + money(i.price * i.quantity) + '</span></div>' +
      '<button class="rm" type="button" data-rm>Remove</button></div></div>';
  }
  function renderBag() {
    return Cart.get().then(function (c) {
      var body = $('#bag .drawer-body'), foot = $('#bag .drawer-foot');
      $('#bag h2 small').textContent = c.item_count ? c.item_count + (c.item_count === 1 ? ' item' : ' items') : '';
      if (!c.items.length) {
        body.innerHTML = '<div class="empty">' + R.ART.bow + '<p>Your bag is empty.</p><a class="btn btn-solid" href="gift-finder.html">Find a gift</a></div>';
        foot.hidden = true; return;
      }
      foot.hidden = false;
      var wrap = c.attributes && c.attributes['Gift wrap'] === 'Yes';
      body.innerHTML = c.items.map(lineHTML).join('') +
        '<div class="wrapbox"><label class="tg"><input type="checkbox" id="wrapChk"' + (wrap ? ' checked' : '') + '><span>Gift wrap my order<small>Complimentary, finished by hand in the shop.</small></span></label>' +
        '<div class="note-wrap"' + (wrap ? '' : ' hidden') + '><label for="tagNote">Write the gift tag</label><textarea id="tagNote" maxlength="90" placeholder="Happy birthday, with love">' + esc(c.note || '') + '</textarea>' +
        '<div class="mini-tag" aria-hidden="true"><p>' + esc(c.note || 'Happy birthday, with love') + '</p></div></div></div>';
      $('#bag .sum b').textContent = money(c.total_price);
    });
  }
  function openBag() { renderBag().then(function () { openLayer($('#bag'), { focus: '.drawer-head .icon-btn' }); }); }
  function bagEvents() {
    var bag = $('#bag'); if (!bag) return;
    bag.addEventListener('click', function (e) {
      var line = e.target.closest('.line'); if (!line) return;
      var key = line.getAttribute('data-key'), it = S.cart.items.filter(function (i) { return i.key === key; })[0];
      var q = e.target.closest('[data-qty]');
      if (q && it) { Cart.change(key, Math.max(0, Math.min(20, it.quantity + Number(q.getAttribute('data-qty'))))).then(function () { renderBag(); syncCounts(); }); }
      if (e.target.closest('[data-rm]')) { Cart.change(key, 0).then(function () { renderBag(); syncCounts(); toast('Removed from your bag'); }); }
    });
    bag.addEventListener('change', function (e) {
      if (e.target.id === 'wrapChk') {
        var on = e.target.checked;
        Cart.update({ attributes: { 'Gift wrap': on ? 'Yes' : 'No' } });
        $('.note-wrap', bag).hidden = !on;
      }
    });
    bag.addEventListener('input', function (e) {
      if (e.target.id === 'tagNote') {
        var v = e.target.value; $('.mini-tag p', bag).textContent = v || 'Happy birthday, with love';
        Cart.update({ note: v });
      }
    });
    $('[data-checkout]', bag).addEventListener('click', function () { openCheckoutNote(); });
  }
  function openCheckoutNote() {
    var m = $('#notice');
    $('.notice-body', m).innerHTML = '<p class="kicker">Design preview</p><h2 class="h3">Checkout is switched off here</h2>' +
      '<p class="lede">Nothing has been charged and no order was placed. On the finished site this button hands your bag, gift-wrap choice and tag message to Shopify’s secure checkout, for pickup at ' + esc(C.store.street) + '.</p>' +
      '<p class="fine" style="margin-top:18px">Need something shipped? Feeney’s ships eligible items by phone: <a href="tel:' + C.store.tel + '">' + C.store.phone + '</a>.</p>' +
      '<div class="btn-row" style="margin-top:22px"><button class="btn btn-solid" type="button" data-close>Keep shopping</button></div>';
    openLayer(m, { focus: '[data-close]' });
  }

  /* ---------------- wishlist drawer ---------------- */
  function renderWish() {
    var body = $('#wish .drawer-body');
    $('#wish h2 small').textContent = S.wish.length ? S.wish.length + (S.wish.length === 1 ? ' piece' : ' pieces') : '';
    var items = S.wish.map(function (id) { return byId[id]; }).filter(Boolean);
    if (!items.length) { body.innerHTML = '<div class="empty">' + R.ART.sprig + '<p>Tap the heart on anything you love and it waits here.</p><a class="btn btn-solid" href="shop-new.html">Browse new arrivals</a></div>'; return; }
    body.innerHTML = items.map(function (p) {
      return '<div class="line" data-id="' + p.id + '"><a class="th" href="' + R.plink(p) + '"><img src="' + esc(p.img[0]) + '" alt=""></a>' +
        '<div><h3><a href="' + R.plink(p) + '">' + esc(p.t) + '</a></h3><p class="meta">' + esc(p.v) + '</p>' +
        '<div class="row"><span class="amt">' + money(p.p) + '</span><button class="btn btn-line" style="min-height:40px;padding:0 16px;font-size:14px" type="button" data-add="' + p.id + '">' + (p.vars.length > 1 ? 'Choose options' : 'Add to bag') + '</button></div>' +
        '<button class="rm" type="button" data-unwish="' + p.id + '">Remove</button></div></div>';
    }).join('');
  }
  function openWish() { if ($('#bag').classList.contains('open')) closeLayer($('#bag')); renderWish(); openLayer($('#wish'), { focus: '.drawer-head .icon-btn' }); }

  /* ---------------- quick view ---------------- */
  function variantSelect(p, idp) {
    if (p.vars.length < 2) return '';
    return '<label class="field"><span>' + esc(p.opt.join(' / ') || 'Option') + '</span><span class="select"><select id="' + idp + 'var">' +
      p.vars.map(function (v) { return '<option value="' + v.id + '">' + esc(v.t) + (v.p !== p.p ? ' — ' + money(v.p) : '') + '</option>'; }).join('') +
      '</select>' + I.chev + '</span></label>';
  }
  function perks() {
    return '<ul class="perks"><li>' + I.gift + '<span>Complimentary gift wrapping, finished by hand.</span></li>' +
      '<li>' + I.pin + '<span>Order online, pick up at ' + esc(C.store.street) + ', Gulfport.</span></li>' +
      '<li>' + I.phone + '<span>Need it shipped? Call <a href="tel:' + C.store.tel + '">' + C.store.phone + '</a>; eligible items only.</span></li></ul>';
  }
  function buyBlock(p, idp) {
    var wished = S.wish.indexOf(String(p.id)) > -1;
    return variantSelect(p, idp) +
      '<div class="buy"><div class="qty" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="One fewer">' + I.minus + '</button><span id="' + idp + 'qty">1</span><button type="button" data-q="1" aria-label="One more">' + I.plus + '</button></div>' +
      '<button class="btn btn-solid" type="button" data-buy="' + p.id + '">Add to bag</button>' +
      '<button class="wish-toggle' + (wished ? ' wish-on' : '') + '" type="button" data-wish="' + p.id + '" aria-pressed="' + wished + '"><span class="sr">Save ' + esc(p.t) + ' to your wishlist</span>' + I.heart + '</button></div>';
  }
  function gallery(p, cls) {
    return '<div class="' + cls + '"><img src="' + esc(p.img[0]) + '" alt="' + esc(p.t) + '" data-main></div>' +
      (p.img.length > 1 ? '<div class="thumbs">' + p.img.map(function (src, k) { return '<button type="button" data-thumb="' + k + '" aria-current="' + (k === 0) + '"><img src="' + esc(src) + '" alt="Photo ' + (k + 1) + ' of ' + esc(p.t) + '"></button>'; }).join('') + '</div>' : '');
  }
  function wireBuy(root, p, idp) {
    var q = 1;
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]');
      if (b) { q = Math.max(1, Math.min(20, q + Number(b.getAttribute('data-q')))); $('#' + idp + 'qty').textContent = q; }
      var t = e.target.closest('[data-thumb]');
      if (t) {
        var k = Number(t.getAttribute('data-thumb')); $('[data-main]', root).src = p.img[k];
        $$('[data-thumb]', root).forEach(function (x) { x.setAttribute('aria-current', String(x === t)); });
      }
      if (e.target.closest('[data-buy]')) {
        var sel = $('#' + idp + 'var'), vid = sel ? Number(sel.value) : p.vars[0].id;
        Cart.add(vid, q).then(function () {
          syncCounts();
          if ($('#qv').classList.contains('open')) closeLayer($('#qv'));
          openBag();
        }).catch(function (err) { toast(err.message); });
      }
    });
    var sel = $('#' + idp + 'var');
    if (sel) sel.addEventListener('change', function () {
      var v = p.vars.filter(function (x) { return String(x.id) === sel.value; })[0];
      if (!v) return;
      var pr = $('[data-price]', root); if (pr) pr.textContent = money(v.p);
      if (v.img != null && p.img[v.img]) $('[data-main]', root).src = p.img[v.img];
    });
  }
  function openQuick(id) {
    var p = byId[String(id)]; if (!p) return;
    var m = $('#qv');
    $('.qv', m).innerHTML = '<div class="qv-media">' + gallery(p, 'qv-main') + '</div>' +
      '<div class="qv-info"><p class="pt-vendor">' + esc(p.v) + '</p><h2 id="qvTitle">' + esc(p.t) + '</h2>' +
      '<p class="qv-price" data-price>' + money(p.p) + '</p>' + buyBlock(p, 'qv') + perks() +
      '<div class="qv-links"><a class="tlink" href="' + R.plink(p) + '">See full details</a>' +
      '<a class="tlink" href="' + R.live(p) + '" target="_blank" rel="noopener">On feeneysfinegifts.com' + I.ext + '</a></div></div>';
    wireBuyOnce(m, p, 'qv');
    syncCounts();
    openLayer(m, { focus: '.modal-x' });
  }
  function wireBuyOnce(m, p, idp) {
    var fresh = $('.qv', m).cloneNode(true); $('.qv', m).replaceWith(fresh); wireBuy(fresh, p, idp);
  }
  function addFromTile(id) {
    var p = byId[String(id)]; if (!p) return;
    if (p.vars.length > 1) { if ($('#wish').classList.contains('open')) closeLayer($('#wish')); openQuick(id); return; }
    Cart.add(p.vars[0].id, 1).then(function () {
      syncCounts();
      if ($('#wish').classList.contains('open')) closeLayer($('#wish'));
      openBag();
    }).catch(function (err) { toast(err.message); });
  }

  /* ---------------- search ---------------- */
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function searchProducts(q) {
    var words = norm(q).split(/\s+/).filter(Boolean); if (!words.length) return [];
    return P.map(function (p) {
      var hay = norm(p.t + ' ' + p.v + ' ' + p.cat.map(function (c) { return C.cats[c] ? C.cats[c].n : ''; }).join(' ') + ' ' + p.season.join(' '));
      var score = 0;
      for (var i = 0; i < words.length; i++) { if (hay.indexOf(words[i]) < 0) return null; score += norm(p.t).indexOf(words[i]) > -1 ? 2 : 1; }
      return { p: p, s: score };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.p; });
  }
  function renderSearch() {
    var q = $('#q').value.trim(), out = $('#search .search-res'), cnt = $('#search .search-count');
    if (!q) { out.innerHTML = ''; cnt.textContent = ''; return; }
    var res = searchProducts(q);
    cnt.innerHTML = res.length ? res.length + (res.length === 1 ? ' piece' : ' pieces') + ' in this preview. <a href="shop-all.html?q=' + encodeURIComponent(q) + '">See them all</a>' :
      'Nothing in this preview matches “' + esc(q) + '”. <a href="' + C.store.live + '/search?q=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">Search the full store</a>';
    out.innerHTML = res.slice(0, 12).map(function (p) { return R.tile(p); }).join('');
  }
  function openSearch() { openLayer($('#search'), { focus: '#q', forceFocus: true }); }

  /* ---------------- header ---------------- */
  var megaT;
  function closeMegas() { $$('.mega.open').forEach(function (m) { m.classList.remove('open'); }); $$('[data-mega]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }
  function header() {
    var hdr = $('.hdr'); if (!hdr) return;
    var onScroll = function () { hdr.classList.toggle('scrolled', window.scrollY > 12); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    $$('[data-mega]').forEach(function (b) {
      var m = document.getElementById(b.getAttribute('aria-controls'));
      var open = function () { clearTimeout(megaT); if (m.classList.contains('open')) return; closeMegas(); m.classList.add('open'); b.setAttribute('aria-expanded', 'true'); };
      b.addEventListener('click', function () { if (m.classList.contains('open')) closeMegas(); else open(); });
      if (matchMedia('(hover:hover)').matches) {
        b.addEventListener('mouseenter', function () { clearTimeout(megaT); megaT = setTimeout(open, 120); });
        b.addEventListener('mouseleave', function () { clearTimeout(megaT); megaT = setTimeout(closeMegas, 260); });
        m.addEventListener('mouseenter', function () { clearTimeout(megaT); });
        m.addEventListener('mouseleave', function () { clearTimeout(megaT); megaT = setTimeout(closeMegas, 260); });
      }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.hdr')) closeMegas(); });
    document.addEventListener('focusin', function (e) { if (!e.target.closest('.hdr')) closeMegas(); });
    /* announcement ribbon */
    var msgs = $$('.ribbon-msg'), k = 0;
    if (msgs.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(function () { msgs[k].classList.remove('on'); k = (k + 1) % msgs.length; msgs[k].classList.add('on'); }, 5200);
  }

  /* ---------------- global click delegation ---------------- */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-wish]')) && !t.closest('#qv .buy, .pdp .buy')) { e.preventDefault(); toggleWish(t.getAttribute('data-wish')); return; }
    if ((t = e.target.closest('.buy [data-wish]'))) { e.preventDefault(); toggleWish(t.getAttribute('data-wish')); return; }
    if ((t = e.target.closest('[data-quick]'))) { e.preventDefault(); openQuick(t.getAttribute('data-quick')); return; }
    if ((t = e.target.closest('[data-add]'))) { e.preventDefault(); addFromTile(t.getAttribute('data-add')); return; }
    if ((t = e.target.closest('[data-unwish]'))) { toggleWish(t.getAttribute('data-unwish')); renderWish(); return; }
    if (e.target.closest('[data-open="bag"]')) { e.preventDefault(); closeMegas(); if ($('#mnav').classList.contains('open')) closeLayer($('#mnav')); openBag(); return; }
    if (e.target.closest('[data-open="wish"]')) { e.preventDefault(); closeMegas(); if ($('#mnav').classList.contains('open')) closeLayer($('#mnav')); openWish(); return; }
    if (e.target.closest('[data-open="search"]')) { e.preventDefault(); closeMegas(); if ($('#mnav').classList.contains('open')) closeLayer($('#mnav')); openSearch(); return; }
    if (e.target.closest('[data-open="menu"]')) { e.preventDefault(); openLayer($('#mnav'), { scrim: false }); return; }
    if (e.target.closest('[data-close]') || e.target.closest('.mnav-scrim')) { closeTop(); return; }
    if (e.target.classList.contains('scrim') || e.target.classList.contains('modal')) { closeTop(); return; }
  });

  /* ---------------- gift finder ---------------- */
  function bandOf(k) { return C.budget.filter(function (b) { return b.k === k; })[0]; }
  function inBand(p, b) { return p.p >= b.min && p.p < b.max; }
  function spread(list) { /* interleave makers so one brand doesn't fill the table */
    var groups = {}, order = [];
    list.forEach(function (p) { if (!groups[p.v]) { groups[p.v] = []; order.push(p.v); } groups[p.v].push(p); });
    var out = [], more = true;
    while (more) { more = false; order.forEach(function (v) { if (groups[v].length) { out.push(groups[v].shift()); more = true; } }); }
    return out;
  }
  function findGifts(sel) {
    var b = sel.budget ? bandOf(sel.budget) : null;
    var ok = function (p, r, o, bb) { return (!r || p.rec.indexOf(r) > -1) && (!o || p.occ.indexOf(o) > -1) && (!bb || inBand(p, bb)); };
    var exact = spread(P.filter(function (p) { return ok(p, sel.rec, sel.occ, b); }));
    var near = [], seen = {};
    exact.forEach(function (p) { seen[p.id] = 1; });
    var filled = [sel.rec, sel.occ, sel.budget].filter(Boolean).length;
    if (exact.length < 8 && filled >= 2) {
      var recN = sel.rec ? C.rec.filter(function (x) { return x.k === sel.rec; })[0].tag : '';
      var tries = [];
      if (b) tries.push({ f: function (p) { return ok(p, sel.rec, sel.occ, null); }, why: function (p) { return p.p < b.min ? 'Under your budget' : 'A little over your budget'; }, sort: function (x, y) { return Math.abs(x.p - (b.min + Math.min(b.max, 20000)) / 2) - Math.abs(y.p - (b.min + Math.min(b.max, 20000)) / 2); } });
      if (sel.occ) tries.push({ f: function (p) { return ok(p, sel.rec, null, b); }, why: function () { return recN ? 'Another favorite for ' + recN : 'Also in your budget'; } });
      if (sel.rec) tries.push({ f: function (p) { return ok(p, null, sel.occ, b); }, why: function () { return 'Right for the occasion'; } });
      tries.forEach(function (t) {
        var xs = P.filter(function (p) { return !seen[p.id] && t.f(p); });
        if (t.sort) xs.sort(t.sort); else xs = spread(xs);
        xs.forEach(function (p) { if (near.length + exact.length < 24) { seen[p.id] = 1; near.push({ p: p, why: t.why(p) }); } });
      });
    }
    return { exact: exact, near: near };
  }
  function finder(root) {
    var form = $('.gf-form', root), out = $('.gf-results', root), tag = $('.gf-tag', root), full = root.hasAttribute('data-full');
    var shown = full ? 12 : 8;
    function sel() { var fd = new FormData(form); return { rec: fd.get('rec') || '', occ: fd.get('occ') || '', budget: fd.get('budget') || '' }; }
    var last = {};
    function paintTag(s) {
      [['rec', C.rec], ['occ', C.occ], ['budget', C.budget]].forEach(function (pair) {
        var k = pair[0], v = s[k], el = $('[data-tag="' + k + '"]', root);
        var item = pair[1].filter(function (x) { return x.k === v; })[0];
        var text = item ? (item.tag || item.n) : ' ';
        if (el.textContent !== text) { el.textContent = text; el.classList.remove('ink'); void el.offsetWidth; if (item) el.classList.add('ink'); }
      });
      if (s.rec !== last.rec || s.occ !== last.occ || s.budget !== last.budget) { tag.classList.remove('nudge'); void tag.offsetWidth; tag.classList.add('nudge'); }
      last = s;
    }
    function run(reset) {
      var s = sel(); paintTag(s);
      if (reset) shown = full ? 12 : 8;
      if (full) { var u = new URL(location.href); ['to', 'for', 'spend'].forEach(function (k, i) { var v = s[['rec', 'occ', 'budget'][i]]; if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); }); history.replaceState(null, '', u); }
      if (!s.rec && !s.occ && !s.budget) { out.innerHTML = '<p class="gf-prompt">Choose who it’s for, the occasion and a budget. Gifts from the shop appear here as you go.</p>'; return; }
      var r = findGifts(s), total = r.exact.length + r.near.length;
      var parts = [];
      if (s.rec) parts.push('for ' + C.rec.filter(function (x) { return x.k === s.rec; })[0].tag);
      if (s.occ) parts.push(C.occ.filter(function (x) { return x.k === s.occ; })[0].n.toLowerCase());
      if (s.budget) parts.push(bandOf(s.budget).n.replace('Under', 'under').replace('and up', 'and up'));
      var head = r.exact.length ? r.exact.length + (r.exact.length === 1 ? ' gift ' : ' gifts ') + parts.join(', ') : 'No exact match ' + parts.join(', ');
      var html = '<div class="gf-sum"><h3>' + esc(head) + '</h3><p>Wrapped at no charge. Pick up on Pass Road.</p></div>';
      if (!r.exact.length && r.near.length) html += '<p class="gf-note">Nothing in the shop fits all three, so here are the closest pieces.</p>';
      var list = r.exact.map(function (p) { return { p: p }; }).concat(r.near);
      if (!list.length) html += '<p class="gf-note">Nothing matches yet. Try a different budget, or call the shop on ' + C.store.phone + ' and they’ll pull a few things for you.</p>';
      html += '<div class="gf-grid">' + list.slice(0, shown).map(function (x) { return R.tile(x.p, { why: x.why }); }).join('') + '</div>';
      if (list.length > shown) html += '<div class="gf-more"><button class="btn btn-ghost-light" type="button" data-more>Show ' + Math.min(8, list.length - shown) + ' more</button></div>';
      out.innerHTML = html; syncCounts();
    }
    form.addEventListener('change', function () { run(true); });
    form.addEventListener('reset', function () { setTimeout(function () { run(true); }, 0); });
    out.addEventListener('click', function (e) { if (e.target.closest('[data-more]')) { shown += 8; run(false); } });
    root.setOccasion = function (k) { var r = $('input[name="occ"][value="' + k + '"]', form); if (r) { r.checked = true; run(true); } };
    if (full) {
      var q = new URLSearchParams(location.search);
      [['to', 'rec'], ['for', 'occ'], ['spend', 'budget']].forEach(function (m) { var v = q.get(m[0]); var r = v && $('input[name="' + m[1] + '"][value="' + CSS.escape(v) + '"]', form); if (r) r.checked = true; });
    }
    run(true);
  }

  /* ---------------- home: occasions peek ---------------- */
  function occasions() {
    var list = $('.occ-list'); if (!list) return;
    var peek = $('.occ-peek'), imgs = peek ? $$('img', peek) : [], cap = peek ? $('figcaption', peek) : null;
    $$('a', list).forEach(function (a, k) {
      var on = function () { imgs.forEach(function (im, j) { im.classList.toggle('on', j === k); }); if (cap) cap.textContent = a.getAttribute('data-cap') || ''; };
      a.addEventListener('mouseenter', on); a.addEventListener('focus', on);
      a.addEventListener('click', function (e) {
        var gf = $('#gift-finder [data-finder]'); if (!gf || !gf.setOccasion) return;
        e.preventDefault(); gf.setOccasion(a.getAttribute('data-occ'));
        $('#gift-finder').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    });
  }

  /* ---------------- seasonal tabs ---------------- */
  function tabs() {
    $$('[role="tablist"]').forEach(function (tl) {
      var ts = $$('[role="tab"]', tl), sec = tl.closest('.season-sec');
      function pick(t, focus) {
        ts.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
        if (sec) sec.setAttribute('data-season', t.getAttribute('data-k'));
        if (focus) t.focus();
      }
      ts.forEach(function (t, i) {
        t.addEventListener('click', function () { pick(t); });
        t.addEventListener('keydown', function (e) {
          var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
          e.preventDefault(); pick(ts[(i + d + ts.length) % ts.length], true);
        });
      });
    });
  }

  /* ---------------- rails ---------------- */
  function rails() {
    $$('[data-rail-ctrl]').forEach(function (c) {
      var rail = document.getElementById(c.getAttribute('data-rail-ctrl')); if (!rail) return;
      $$('button', c).forEach(function (b) { b.addEventListener('click', function () { rail.scrollBy({ left: Number(b.getAttribute('data-dir')) * rail.clientWidth * 0.8, behavior: 'smooth' }); }); });
    });
  }

  /* ---------------- store hours, Mardi Gras countdown ---------------- */
  function central() {
    var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit' });
    var o = {}; f.formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { dow: days[o.weekday], h: Number(o.hour) % 24 + Number(o.minute) / 60, ymd: o.year + '-' + o.month + '-' + o.day };
  }
  function hours() {
    var now = central();
    var fmt = function (h) { return (h > 12 ? h - 12 : h) + (h >= 12 ? ' pm' : ' am'); };
    $$('[data-status]').forEach(function (el) {
      var t = C.store.open[now.dow], open = t && now.h >= t[0] && now.h < t[1], msg;
      if (open) msg = 'Open now until ' + fmt(t[1]);
      else {
        var d = now.dow, n = 0, nx;
        do { d = (d + 1) % 7; n++; nx = C.store.open[d]; } while (!nx && n < 7);
        var today = t && now.h < t[0];
        var name = today ? 'today' : (n === 1 ? 'tomorrow' : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]);
        msg = 'Closed now. Opens ' + name + ' at ' + fmt(today ? t[0] : nx[0]);
      }
      el.innerHTML = '<i></i>' + esc(msg); el.classList.toggle('open', !!open);
    });
    $$('.hours tr[data-days]').forEach(function (tr) { if (tr.getAttribute('data-days').split(',').indexOf(String(now.dow)) > -1) tr.classList.add('today'); });
    $$('[data-mgdays]').forEach(function (el) {
      var a = new Date(now.ymd + 'T12:00:00Z'), b = new Date(C.mardiGrasDay + 'T12:00:00Z'), d = Math.round((b - a) / 864e5);
      el.textContent = d > 1 ? d + ' days to go' : d === 1 ? 'Tomorrow' : d === 0 ? 'Today' : '';
    });
  }

  /* ---------------- reveal (parent observed, never self-clipped) ---------------- */
  function reveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    els.forEach(function (e) { io.observe(e); });
    document.addEventListener('focusin', function (e) { var r = e.target.closest && e.target.closest('.rv'); if (r) r.classList.add('in'); });
    setTimeout(function () { els.forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) e.classList.add('in'); }); }, 1800);
  }

  /* ---------------- forms (preview: nothing is sent) ---------------- */
  function forms() {
    $$('form[data-demo]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var bad = $$('[required]', f).filter(function (x) { return !x.value.trim() || (x.type === 'email' && !/^\S+@\S+\.\S+$/.test(x.value)); });
        var ok = $('.form-ok, .news-ok', f.parentNode);
        if (bad.length) { bad[0].focus(); if (ok) { ok.hidden = false; ok.textContent = bad[0].type === 'email' ? 'Enter an email address like name@example.com.' : 'Fill in the highlighted fields to continue.'; } return; }
        if (ok) { ok.hidden = false; ok.textContent = f.getAttribute('data-demo'); }
        f.reset();
      });
    });
  }

  /* ---------------- shop page ---------------- */
  function shopPage() {
    var root = $('[data-shop]'); if (!root) return;
    var key = root.getAttribute('data-shop'), q = new URLSearchParams(location.search).get('q') || '';
    var base;
    if (q) base = searchProducts(q);
    else if (key === 'all') base = P.slice();
    else if (key === 'new') base = P.slice().sort(function (a, b) { return a.pub < b.pub ? 1 : -1; }).slice(0, 36);
    else if (C.seasons[key]) base = P.filter(function (p) { return p.season.indexOf(key) > -1; });
    else base = P.filter(function (p) { return p.cat.indexOf(key) > -1; });
    if (q) { var h = $('[data-shop-title]'); if (h) h.textContent = 'Results for “' + q + '”'; document.title = 'Search: ' + q + " | Feeney's Fine Gifts & Decor"; }
    var grid = $('.shop-grid', root), band = '', maker = '', sort = key === 'new' ? 'new' : 'featured';
    var makers = {}; base.forEach(function (p) { makers[p.v] = (makers[p.v] || 0) + 1; });
    var ms = $('#maker');
    if (ms) ms.innerHTML = '<option value="">All makers</option>' + Object.keys(makers).sort().map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + ' (' + makers[v] + ')</option>'; }).join('');
    function draw() {
      var xs = base.filter(function (p) { return (!band || inBand(p, bandOf(band))) && (!maker || p.v === maker); });
      if (sort === 'low') xs.sort(function (a, b) { return a.p - b.p; });
      if (sort === 'high') xs.sort(function (a, b) { return b.p - a.p; });
      if (sort === 'new') xs.sort(function (a, b) { return a.pub < b.pub ? 1 : -1; });
      if (sort === 'featured' && !q) xs = spread(xs);
      $('[data-shown]', root).textContent = xs.length + (xs.length === 1 ? ' piece' : ' pieces');
      grid.innerHTML = xs.length ? xs.map(function (p) { return R.tile(p); }).join('') :
        '<div class="empty" style="grid-column:1/-1"><p>Nothing here at that price. Try another range.</p><button class="btn btn-line" type="button" data-clear>Show everything</button></div>';
      syncCounts();
    }
    root.addEventListener('click', function (e) {
      var c = e.target.closest('.fchip');
      if (c) { band = band === c.getAttribute('data-band') ? '' : c.getAttribute('data-band'); $$('.fchip', root).forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-band') === band)); }); draw(); }
      if (e.target.closest('[data-clear]')) { band = ''; maker = ''; if (ms) ms.value = ''; $$('.fchip', root).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); draw(); }
    });
    if (ms) ms.addEventListener('change', function () { maker = ms.value; draw(); });
    var so = $('#sort'); if (so) { so.value = sort; so.addEventListener('change', function () { sort = so.value; draw(); }); }
    draw();
  }

  /* ---------------- product page ---------------- */
  function productPage() {
    var root = $('[data-pdp]'); if (!root) return;
    var h = new URLSearchParams(location.search).get('p'), p = byH[h];
    if (!p) {
      root.innerHTML = '<div class="wrap sec"><h1 class="h2">That piece isn’t in this preview</h1><p class="lede">The preview carries a selection of the shop. Search the full store or browse what’s here.</p><div class="btn-row" style="margin-top:24px"><a class="btn btn-solid" href="shop-all.html">Browse the preview</a><a class="btn btn-line" href="' + C.store.live + (h ? '/products/' + encodeURIComponent(h) : '') + '" target="_blank" rel="noopener">Open feeneysfinegifts.com</a></div></div>';
      return;
    }
    document.title = p.t + " | Feeney's Fine Gifts & Decor";
    var cat = p.season[0] && C.seasons[p.season[0]] ? { k: p.season[0], n: C.seasons[p.season[0]].n } : p.cat[0] ? { k: p.cat[0], n: C.cats[p.cat[0]].n } : { k: 'all', n: 'Shop all' };
    var related = P.filter(function (x) { return x.id !== p.id && x.cat.some(function (c) { return p.cat.indexOf(c) > -1; }); });
    if (related.length < 4) related = related.concat(P.filter(function (x) { return x.id !== p.id && x.rec.some(function (r) { return p.rec.indexOf(r) > -1; }) && related.indexOf(x) < 0; }));
    related = spread(related).slice(0, 10);
    root.innerHTML = '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="shop-' + cat.k + '.html">' + esc(cat.n) + '</a> / <span>' + esc(p.t) + '</span></nav>' +
      '<div class="pdp"><div class="pdp-media">' + gallery(p, 'pdp-main') + '</div>' +
      '<div class="pdp-info"><p class="pt-vendor" style="font-size:18px">' + esc(p.v) + '</p><h1>' + esc(p.t) + '</h1>' +
      '<p class="qv-price" data-price>' + money(p.p) + (p.cp > p.p ? ' <s style="color:var(--muted);font-weight:400">' + money(p.cp) + '</s>' : '') + '</p>' + buyBlock(p, 'pd') + perks() +
      (p.d ? '<p class="desc">' + esc(p.d) + '</p>' : '') +
      '<div class="qv-links"><a class="tlink" href="' + R.live(p) + '" target="_blank" rel="noopener">See it on feeneysfinegifts.com' + I.ext + '</a></div></div></div></div>' +
      (related.length ? '<section class="sec on-paper" style="padding-top:64px;padding-bottom:72px"><div class="wrap"><div class="sec-head"><h2 class="h3">You may also like</h2><div class="rail-ctrl" data-rail-ctrl="relRail"><button type="button" data-dir="-1" aria-label="Scroll back">' + I.left + '</button><button type="button" data-dir="1" aria-label="Scroll forward">' + I.right + '</button></div></div>' +
        '<div class="rail" id="relRail">' + related.map(function (x) { return R.tile(x); }).join('') + '</div></div></section>' : '');
    wireBuy(root, p, 'pd');
    rails(); syncCounts();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    header(); bagEvents();
    var qi = $('#q'); if (qi) { var st; qi.addEventListener('input', function () { clearTimeout(st); st = setTimeout(renderSearch, 120); }); $('#search form').addEventListener('submit', function (e) { e.preventDefault(); if (qi.value.trim()) location.href = 'shop-all.html?q=' + encodeURIComponent(qi.value.trim()); }); }
    $$('[data-finder]').forEach(finder);
    occasions(); tabs(); rails(); hours(); reveal(); forms(); shopPage(); productPage();
    syncCounts();
    window.addEventListener('storage', function (e) { if (e.key === KEY) { try { S = JSON.parse(e.newValue) || S; } catch (x) { } S.cart = S.cart || { items: [], attributes: {}, note: '' }; S.wish = S.wish || []; syncCounts(); } });
    window.FEENEYS = { Cart: Cart, state: function () { return S; }, findGifts: findGifts };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
