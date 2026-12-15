/* The Lili Pad concept: about, visit, contact, questions, shipping, gift cards, account, brands.
   Everything customer-specific here is demonstration state kept in this browser. */
(function () {
  'use strict';
  var LP = window.LP; if (!LP) return;
  var qs = LP.qs, qsa = LP.qsa, esc = LP.esc, money = LP.money, IC = LP.IC;
  var page = document.body.getAttribute('data-page');

  /* open-now line (visit, contact) */
  qsa('[data-in-open]').forEach(function (el) {
    var on = LP.openNow(); if (!on) return;
    el.textContent = on.text; el.classList.toggle('is-open', on.open);
  });

  /* ---------------- contact ---------------- */
  var cform = qs('[data-in-contact-form]');
  if (cform) {
    var cerr = qs('[data-in-contact-err]'), csent = qs('[data-in-contact-sent]');
    cform.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = cform.elements.name.value.trim(), email = cform.elements.email.value.trim(), msg = cform.elements.msg.value.trim();
      var bad = !name ? ['name', 'Add your name so we know who to answer.'] : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? ['email', 'Add an email address we can reply to, like you@example.com.'] : !msg ? ['msg', 'Add a message so we know how to help.'] : null;
      if (bad) { cerr.textContent = bad[1]; cerr.hidden = false; cform.elements[bad[0]].focus(); return; }
      cerr.hidden = true;
      var list = LP.load('lp_inq_v1', []);
      // the email address is deliberately not stored
      list.unshift({ name: name.slice(0, 60), topic: cform.elements.topic.value, msg: msg.slice(0, 1200), at: new Date().toISOString() });
      LP.save('lp_inq_v1', list.slice(0, 40));
      qs('[data-in-contact-thanks]').textContent = 'Thank you, ' + name.split(' ')[0] + '. We have your note about "' + cform.elements.topic.value.toLowerCase() + '".';
      cform.hidden = true; csent.hidden = false; csent.focus();
    });
    qs('[data-in-contact-again]').addEventListener('click', function () { cform.reset(); csent.hidden = true; cform.hidden = false; cform.elements.name.focus(); });
  }

  /* ---------------- questions ---------------- */
  var fq = qs('[data-in-faq-q]');
  if (fq) {
    var items = qsa('[data-in-faq]'), groups = qsa('[data-in-faq-group]'), none = qs('[data-in-faq-none]'), count = qs('[data-in-faq-count]');
    items.forEach(function (d) { d._text = d.textContent.toLowerCase(); });
    var filterFaq = function () {
      var toks = fq.value.toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
      items.forEach(function (d) {
        var ok = toks.every(function (t) { return d._text.indexOf(t) > -1; });
        d.hidden = !ok; if (ok) shown++;
        if (toks.length && ok && shown <= 3) d.open = true; else if (!toks.length) d.open = false;
      });
      groups.forEach(function (g) { g.hidden = !qsa('[data-in-faq]', g).some(function (d) { return !d.hidden; }); });
      none.hidden = shown > 0;
      count.textContent = toks.length ? shown + (shown === 1 ? ' question matches' : ' questions match') : '';
      qsa('[data-in-faq-nav] a').forEach(function (a) { var g = qs(a.getAttribute('href')); a.hidden = g && g.hidden; });
    };
    fq.addEventListener('input', filterFaq);
    if (LP.params().q) { fq.value = LP.params().q; filterFaq(); }
    if (location.hash && qs(location.hash + ' details')) qs(location.hash + ' details').open = true;
  }

  /* ---------------- gift cards ---------------- */
  var gc = qs('[data-in-gc]');
  if (gc) {
    var card = LP.byH['lili-pad-gift-card'], amts = qs('[data-in-gc-amts]'), picked = null;
    // face value comes from the denomination label itself ("$25.00"), never from the feed's sale price
    var opts = card ? card.s.map(function (s) { return { label: s.l, face: parseFloat(String(s.l).replace(/[^0-9.]/g, '')), a: s.a }; }).filter(function (o) { return o.face > 0; }) : [];
    var setAmt = function (o) {
      picked = o;
      qsa('[data-in-gc-amt]', amts).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-in-gc-amt') === o.label); });
      qs('[data-in-gc-price]').textContent = money(o.face);
      qs('[data-in-gc-art]').textContent = money(o.face);
    };
    if (!opts.length) { gc.innerHTML = '<h1>Lili Pad Gift Card</h1><div class="empty-state"><h3>Gift cards are not in the catalog right now</h3><p>Call the shop at <a href="tel:+12052981811">205.298.1811</a>.</p></div>'; }
    else {
      amts.innerHTML = opts.map(function (o) { return '<button type="button" class="chip" data-in-gc-amt="' + esc(o.label) + '" aria-pressed="false"' + (o.a ? '' : ' disabled') + '>' + money(o.face) + '</button>'; }).join('');
      amts.addEventListener('click', function (e) { var b = e.target.closest('[data-in-gc-amt]'); if (!b) return; setAmt(opts.filter(function (o) { return o.label === b.getAttribute('data-in-gc-amt'); })[0]); });
      setAmt(opts[1] || opts[0]);
      qs('[data-in-gc-to]').addEventListener('input', function (e) { qs('[data-in-gc-art-to]').textContent = e.target.value.trim() ? 'for ' + e.target.value.trim() : ''; });
      qs('[data-in-gc-add]').addEventListener('click', function () {
        if (!picked) { LP.toast('Choose an amount first.'); return; }
        if (LP.bag.add(card.h, picked.label)) LP.toast(esc(money(picked.face)) + ' gift card added to your bag. <a href="#" data-open="bag">View bag</a>', true);
      });
    }
  }

  /* ---------------- brands ---------------- */
  var az = qs('[data-in-az]');
  if (az) {
    var bc = {}, bs = {}, total = 0;
    LP.P.forEach(function (p) { if (p.hidden || p.k === 'giftcard') return; total++; bc[p.brand] = (bc[p.brand] || 0) + 1; if (LP.inStock(p)) bs[p.brand] = (bs[p.brand] || 0) + 1; });
    delete bc.Set;   // a vendor field left as "Set" in the catalog, not a brand
    var names = Object.keys(bc).sort(function (a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); });
    qs('[data-in-brand-sub]').textContent = names.length + ' brands and ' + total + ' pieces in the shop today, from layette to youth.';
    qs('[data-in-brand-top]').innerHTML = names.filter(function (b) { return b !== 'The Lili Pad'; }).sort(function (a, b) { return bc[b] - bc[a]; }).slice(0, 12)
      .map(function (b) { return '<li><a href="shop.html?b=' + esc(LP.slug(b)) + '">' + esc(b) + '</a></li>'; }).join('');
    var by = {};
    names.forEach(function (b) { var L = b.charAt(0).toUpperCase(); if (!/[A-Z]/.test(L)) L = '#'; (by[L] = by[L] || []).push(b); });
    var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    qs('[data-in-letters]').innerHTML = letters.map(function (L) { return by[L] ? '<a href="#in-l-' + L + '" aria-label="Brands starting with ' + L + '">' + L + '</a>' : '<span aria-hidden="true">' + L + '</span>'; }).join('');
    az.innerHTML = Object.keys(by).sort().map(function (L) {
      return '<section class="in-az-group" id="in-l-' + L + '" data-in-az-group><h2>' + L + '</h2><ul class="in-az-list">' + by[L].map(function (b) {
        var n = bc[b], st = bs[b] || 0;
        return '<li data-in-brand="' + esc(b.toLowerCase()) + '"><a href="shop.html?b=' + esc(LP.slug(b)) + '"><b>' + esc(b) + '</b><span>' + n + (n === 1 ? ' piece' : ' pieces') + ', ' + st + ' in stock</span></a></li>';
      }).join('') + '</ul></section>';
    }).join('');
    qs('[data-in-brand-q]').addEventListener('input', function (e) {
      var q = e.target.value.trim().toLowerCase(), shown = 0;
      qsa('[data-in-brand]', az).forEach(function (li) { var ok = li.getAttribute('data-in-brand').indexOf(q) > -1; li.hidden = !ok; if (ok) shown++; });
      qsa('[data-in-az-group]', az).forEach(function (g) { g.hidden = !qsa('[data-in-brand]', g).some(function (li) { return !li.hidden; }); });
      qs('[data-in-brand-none]').hidden = shown > 0;
    });
  }

  /* ---------------- account ---------------- */
  var acct = qs('[data-in-acct]');
  if (acct) {
    var out = qs('[data-in-signedout]'), inn = qs('[data-in-signedin]');
    var fmtDate = function (iso) { try { return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); } catch (e) { return ''; } };
    var withPhoto = function (a) { return a.filter(function (p) { return p.i; }); };
    var firstSize = function (p) { var s = p.s.filter(function (s) { return s.a; })[0] || p.s[0]; return s ? s.l : ''; };
    var sampleOrders = function () {
      var best = withPhoto(LP.sortList(LP.filter({ best: 1, stock: 1 }), 'best')), fresh = withPhoto(LP.sortList(LP.filter({ 'new': 1, stock: 1 }), 'new'));
      var mk = function (id, at, ful, status, ready, ps) {
        var items = ps.filter(Boolean).map(function (p) { return { h: p.h, s: firstSize(p), q: 1, price: p.p }; });
        var sub = items.reduce(function (n, x) { return n + x.price * x.q; }, 0);
        return { id: id, at: at, ful: ful, status: status, ready: ready, sample: true, items: items, total: sub + (ful === 'ship' ? 12 : 0) };
      };
      return [
        mk('Sample order A', '2026-12-09T15:20:00Z', 'pickup', 'Ready for pickup', true, [fresh[0], fresh[3]]),
        mk('Sample order B', '2026-11-21T17:05:00Z', 'ship', 'Shipped', false, [best[0], best[2], best[5]])
      ].filter(function (o) { return o.items.length; });
    };
    var demoOrders = function () {
      return LP.load('lp_orders_demo', []).filter(function (o) { return o && o.items && o.items.length; }).map(function (o) {
        return { id: 'Demonstration order ' + String(o.id || '').replace(/^#?/, '#'), at: o.at, ful: o.ful, status: o.ful === 'pickup' ? 'Pickup requested' : 'Placed', demo: true, items: o.items.filter(function (x) { return LP.byH[x.h]; }), total: o.total };
      });
    };
    var allOrders = function () { return demoOrders().concat(sampleOrders()); };
    var sizeLabel = function (p, label) { var s = p.s.filter(function (s) { return s.l === label; })[0]; return s && s.c.length ? 'Size ' + LP.disp(s) : (label || ''); };
    var orderHtml = function (o, i, open) {
      return '<details class="in-order" data-in-order="' + i + '"' + (open ? ' open' : '') + '><summary><span class="in-order-id">' + esc(o.id) + '<small>' + esc(fmtDate(o.at)) + ' · ' + o.items.length + (o.items.length === 1 ? ' item' : ' items') + '</small></span>' +
        '<span><span class="in-status' + (o.ready ? ' is-ready' : '') + '">' + esc(o.status) + '</span></span><span class="in-order-total">' + money(o.total) + '</span>' + IC.down + '</summary>' +
        '<div class="in-order-body">' + o.items.map(function (x) {
          var p = LP.byH[x.h];
          return '<div class="in-line">' + (p.i ? '<img src="' + esc(LP.img(p, 160)) + '" alt="" loading="lazy" width="56" height="72">' : '<span class="in-ph"></span>') +
            '<span><a href="product.html?h=' + encodeURIComponent(p.h) + '">' + esc(p.t) + '</a><small>' + esc(p.brand) + (sizeLabel(p, x.s) ? ' · ' + esc(sizeLabel(p, x.s)) : '') + ' · Qty ' + x.q + '</small></span><span>' + money(x.price * x.q) + '</span></div>';
        }).join('') +
        '<div class="in-order-foot"><span class="muted">' + (o.ful === 'pickup' ? 'Pick up in store, Cahaba Heights' : 'Shipped by UPS, $12 flat rate') + (o.sample ? ' <span class="tag tag-demo">Sample data</span>' : ' <span class="tag tag-demo">Demonstration, no order was placed</span>') + '</span>' +
        '<button class="btn btn-line btn-sm" type="button" data-in-reorder="' + i + '">Add these to my bag again</button></div></div></details>';
    };
    var kidRow = function (k, act) {
      var on = act && act.id === k.id;
      return '<li class="kid-row' + (on ? ' is-on' : '') + '"><span class="nt-in"><b>' + esc(k.name || 'My child') + '</b></span><span class="kid-meta">' + (k.g === 'girl' ? 'Girl' : k.g === 'boy' ? 'Boy' : 'Girl or boy') + ' · ' + esc(LP.kids.sizeText(k)) + (on ? ' · shopping for now' : '') + '</span>' +
        '<span class="kid-btns">' + (on ? '<a class="btn btn-primary btn-sm" href="shop.html">Shop for ' + esc(k.name || 'them') + '</a>' : '<button class="btn btn-primary btn-sm" type="button" data-kid-use="' + esc(k.id) + '">Shop for ' + esc(k.name || 'them') + '</button>') +
        '<button class="linkbtn" type="button" data-in-kid-edit="' + esc(k.id) + '">Edit</button><button class="linkbtn" type="button" data-in-kid-del="' + esc(k.id) + '">Remove</button></span></li>';
    };
    var panel = function (k) { return qs('[data-in-panel="' + k + '"]'); };
    var orders = [];
    var render = function () {
      var kids = LP.kids.list(), act = LP.kids.active(), wish = LP.wish.list().map(function (h) { return LP.byH[h]; }), reg = (LP.load('lp_reg_v1', null) || {}).mine;
      orders = allOrders();
      /* overview */
      panel('overview').innerHTML = '<div class="in-tiles">' +
        '<button class="in-tile" type="button" data-in-go="children"><b>' + kids.length + '</b><span>' + (kids.length === 1 ? 'child profile' : 'child profiles') + '</span></button>' +
        '<button class="in-tile" type="button" data-in-go="orders"><b>' + orders.length + '</b><span>' + (orders.length === 1 ? 'order' : 'orders') + '</span></button>' +
        '<button class="in-tile" type="button" data-in-go="wishlist"><b>' + wish.length + '</b><span>saved to your wishlist</span></button>' +
        '<button class="in-tile" type="button" data-in-go="registry"><b>' + (reg && reg.items ? reg.items.length : 0) + '</b><span>' + (reg ? 'gifts on your registry' : 'registry not started') + '</span></button></div>' +
        (act ? '<p class="note" style="margin-bottom:26px">You are shopping for <strong>' + esc(act.name || 'my child') + '</strong> in ' + esc(LP.kids.sizeText(act)) + '. <a href="shop.html">See what is in stock</a></p>' : '') +
        (orders.length ? '<div class="in-panel-h"><h2>Most recent order</h2><button class="linkbtn" type="button" data-in-go="orders">See all orders</button></div>' + orderHtml(orders[0], 0, false) : '');
      /* children */
      panel('children').innerHTML = '<div class="in-panel-h"><h2>My children</h2><button class="btn btn-line btn-sm" type="button" data-in-kid-edit="new">Add a child</button></div>' +
        (kids.length ? '<ul class="in-kids">' + kids.map(function (k) { return kidRow(k, act); }).join('') + '</ul>' + (act ? '<p><button class="linkbtn" type="button" data-kid-use="">Show every size again</button></p>' : '')
          : '<div class="empty-state"><h3>No profiles yet</h3><p>Save a nickname and a clothing size, and every page shows what is in stock in that size.</p><button class="btn btn-primary" type="button" data-in-kid-edit="new">Add a child</button></div>') +
        '<p class="demo-note" style="max-width:66ch">We keep a nickname and clothing sizes, plus any favorite styles and brands you add. We never ask for a birthday or a photo, and you can edit or remove a profile at any time. In this preview, profiles are saved on this device only.</p>';
      /* orders */
      panel('orders').innerHTML = '<div class="in-panel-h"><h2>Order history</h2></div>' + orders.map(function (o, i) { return orderHtml(o, i, i === 0); }).join('') +
        '<p class="demo-note" style="max-width:66ch">On the live site this list comes straight from Shopify, with tracking and pickup status. Orders marked Demonstration were made with this preview\'s bag; no order was placed and no payment was taken.</p>';
      /* wishlist */
      panel('wishlist').innerHTML = '<div class="in-panel-h"><h2>Wishlist</h2>' + (wish.length ? '<a class="tlink" href="wishlist.html">Open my wishlist</a>' : '') + '</div>' +
        (wish.length ? '<div class="grid">' + wish.slice(0, 8).map(function (p) { return LP.card(p); }).join('') + '</div>'
          : '<div class="empty-state"><h3>Nothing saved yet</h3><p>Tap the heart on anything you love and it will wait for you here.</p><a class="btn btn-primary" href="shop.html?new=1">Shop new arrivals</a></div>');
      /* registry */
      panel('registry').innerHTML = '<div class="in-panel-h"><h2>My registry</h2></div>' +
        (reg ? '<div class="panel in-reg"><div><h3>' + esc(reg.title || 'My registry') + '</h3><p>' + (reg.items ? reg.items.length : 0) + ' gifts on the list' + (reg.due ? ' · ' + esc(reg.due) : '') + '</p></div><a class="btn btn-primary" href="registry.html">Open my registry</a></div>'
          : '<div class="empty-state"><h3>No registry yet</h3><p>Make a list, share one link, and family can see the sizes you asked for.</p><a class="btn btn-primary" href="registry.html">Start a registry</a></div>');
    };
    var tabs = qsa('[data-in-tab]');
    var show = function (k, focus) {
      if (!panel(k)) k = 'overview';
      tabs.forEach(function (t) { var on = t.getAttribute('data-in-tab') === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      qsa('[data-in-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-in-panel') !== k; });
      try { history.replaceState(null, '', '#' + k); } catch (e) {}
    };
    var state = function () {
      var on = LP.load('lp_acct_demo', false);
      out.hidden = !!on; inn.hidden = !on;
      if (on) { render(); show((location.hash || '#overview').slice(1)); }
    };
    acct.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-in-signin]'))) { LP.save('lp_acct_demo', true); state(); window.scrollTo(0, 0); return; }
      if ((b = e.target.closest('[data-in-signout]'))) { LP.save('lp_acct_demo', false); state(); LP.toast('Signed out of the demonstration account.'); return; }
      if ((b = e.target.closest('[data-in-tab]'))) { show(b.getAttribute('data-in-tab')); return; }
      if ((b = e.target.closest('[data-in-go]'))) { show(b.getAttribute('data-in-go'), true); return; }
      if ((b = e.target.closest('[data-in-kid-edit]'))) {
        var id = b.getAttribute('data-in-kid-edit');
        LP.open('kid-sheet');
        var inner = qs('#kid-sheet [data-kid-edit="' + id + '"]'); if (inner) inner.click();
        return;
      }
      if ((b = e.target.closest('[data-in-kid-del]'))) { LP.kids.remove(b.getAttribute('data-in-kid-del')); LP.toast('Profile removed.'); return; }
      if ((b = e.target.closest('[data-in-reorder]'))) {
        var o = orders[+b.getAttribute('data-in-reorder')]; if (!o) return;
        var added = 0, missed = 0;
        o.items.forEach(function (x) {
          var p = LP.byH[x.h], s = p && p.s.filter(function (s) { return s.l === x.s; })[0];
          if (s && s.a && LP.bag.add(x.h, x.s)) added++; else missed++;
        });
        LP.toast(added ? added + (added === 1 ? ' item' : ' items') + ' added to your bag.' + (missed ? ' ' + missed + (missed === 1 ? ' is' : ' are') + ' sold out in that size.' : '') + ' <a href="#" data-open="bag">View bag</a>' : 'Those sizes are sold out right now.', true);
        return;
      }
    });
    qs('.in-tabs').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; show(n.getAttribute('data-in-tab'), true);
    });
    // stay on this page when a profile is saved or switched, and keep the panels current
    LP.onKidChange = function () { if (LP.load('lp_acct_demo', false)) { var cur = (qs('[data-in-tab][aria-selected="true"]') || {}).getAttribute ? qs('[data-in-tab][aria-selected="true"]').getAttribute('data-in-tab') : 'overview'; render(); show(cur); } };
    LP.on(function (what) { if ((what === 'kids' || what === 'wish') && LP.load('lp_acct_demo', false)) LP.onKidChange(); });
    state();
  }
})();
