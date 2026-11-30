/* Shared pieces for the J&M Bookstore concept: header, footer, bag, product cards, store status. */
(function () {
  'use strict';
  var D = window.JM_DATA || { products: [], home: {}, groups: [] };
  var byId = {};
  D.products.forEach(function (p) { byId[p.id] = p; });

  var JM = window.JM = { data: D, byId: byId };

  JM.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  JM.img = function (id, w, h) {
    return 'https://cdn.shoplightspeed.com/shops/648113/files/' + id + '/' + w + 'x' + h + 'x2/image.jpg';
  };
  JM.money = function (n) { return '$' + Number(n).toFixed(2); };

  JM.card = function (p, opts) {
    opts = opts || {};
    var flag = !p.av ? '<span class="jm-flag is-out">Sold out online</span>' : (p.nw ? '<span class="jm-flag">New</span>' : '');
    return '<a class="jm-card" href="product.html?id=' + p.id + '">' +
      '<div class="jm-card-img"><img src="' + JM.img(p.im, 480, 600) + '" alt="" loading="' + (opts.eager ? 'eager' : 'lazy') + '" width="480" height="600"></div>' +
      flag +
      (p.b ? '<span class="jm-card-b">' + JM.esc(p.b) + '</span>' : '<span class="jm-card-b">&nbsp;</span>') +
      '<span class="jm-card-t">' + JM.esc(p.t) + '</span>' +
      '<span class="jm-card-p">' + JM.money(p.p) + '</span></a>';
  };

  /* ---------- store hours (from their Store Hours page), Central time ---------- */
  var HOURS = { 0: null, 1: [9, 17], 2: [9, 17], 3: [9, 17], 4: [9, 17], 5: [9, 17], 6: [10, 17] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function h12(h) { return (h % 12 || 12) + (h < 12 ? 'am' : 'pm'); }
  JM.status = function (now) {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false })
      .formatToParts(now || new Date()).forEach(function (x) { parts[x.type] = x.value; });
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    var t = (Number(parts.hour) % 24) + Number(parts.minute) / 60;
    var today = HOURS[day];
    if (today && t >= today[0] && t < today[1]) {
      return { open: true, day: day, short: 'Open until ' + h12(today[1]), long: 'Open now until ' + h12(today[1]) };
    }
    if (today && t < today[0]) {
      return { open: false, day: day, short: 'Opens ' + h12(today[0]), long: 'Closed now. Opens today at ' + h12(today[0]) };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (day + i) % 7;
      if (HOURS[d]) {
        var when = i === 1 ? 'tomorrow' : DAYS[d];
        return { open: false, day: day, short: 'Opens ' + (i === 1 ? 'tomorrow ' : DAYS[d].slice(0, 3) + ' ') + h12(HOURS[d][0]), long: 'Closed now. Opens ' + when + ' at ' + h12(HOURS[d][0]) };
      }
    }
  };
  JM.hoursRows = function () {
    var st = JM.status();
    return [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var h = HOURS[d];
      return '<tr' + (d === st.day ? ' class="is-today"' : '') + '><th scope="row">' + DAYS[d] + '</th><td>' + (h ? h12(h[0]) + ' to ' + h12(h[1]) : 'Closed') + '</td></tr>';
    }).join('');
  };

  /* ---------- bag ---------- */
  var KEY = 'jm-concept-bag';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(b) { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { /* private mode */ } }
  var bag = load().filter(function (l) { return byId[l.id]; });
  JM.add = function (id, variant, img) {
    var key = id + '|' + (variant || '');
    var line = bag.filter(function (l) { return l.key === key; })[0];
    if (line) line.q++; else bag.push({ key: key, id: id, v: variant || '', im: img || byId[id].im, q: 1 });
    save(bag); drawBag(); openDrawer('bag');
  };
  function count() { return bag.reduce(function (n, l) { return n + l.q; }, 0); }
  function drawBag() {
    var c = document.querySelector('.jm-count');
    if (c) { c.textContent = count(); c.hidden = !count(); }
    var body = document.getElementById('jm-bag-body'), foot = document.getElementById('jm-bag-foot');
    if (!body) return;
    if (!bag.length) {
      body.innerHTML = '<p class="jm-empty">Your bag is empty.</p><a class="jm-btn is-navy is-wide" href="shop.html">Shop everything</a>';
      foot.hidden = true; return;
    }
    var total = 0;
    body.innerHTML = bag.map(function (l, i) {
      var p = byId[l.id]; total += p.p * l.q;
      return '<div class="jm-line"><img src="' + JM.img(l.im, 144, 180) + '" alt="">' +
        '<div><b>' + JM.esc(p.t) + '</b>' + (l.v ? '<small>' + JM.esc(l.v) + '</small><br>' : '') +
        '<span class="jm-qty"><button type="button" data-q="-1" data-i="' + i + '" aria-label="One fewer">&minus;</button><span>' + l.q + '</span><button type="button" data-q="1" data-i="' + i + '" aria-label="One more">+</button></span></div>' +
        '<div style="text-align:right"><b>' + JM.money(p.p * l.q) + '</b><button type="button" class="jm-rm" data-rm="' + i + '">Remove</button></div></div>';
    }).join('');
    foot.hidden = false;
    document.getElementById('jm-bag-total').textContent = JM.money(total);
  }

  /* ---------- drawers ---------- */
  var lastFocus = null;
  function openDrawer(name) {
    closeDrawers(true);
    lastFocus = document.activeElement;
    var el = document.getElementById('jm-' + name);
    el.classList.add('is-on'); el.removeAttribute('inert');
    document.querySelector('.jm-veil').classList.add('is-on');
    document.documentElement.style.overflow = 'hidden';
    el.querySelector('.jm-drawer-top button').focus({ preventScroll: true });
  }
  function closeDrawers(silent) {
    [].forEach.call(document.querySelectorAll('.jm-drawer'), function (d) { d.classList.remove('is-on'); d.setAttribute('inert', ''); });
    var v = document.querySelector('.jm-veil'); if (v) v.classList.remove('is-on');
    document.documentElement.style.overflow = '';
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  JM.toast = function (msg) {
    var t = document.querySelector('.jm-toast');
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(JM._tt); JM._tt = setTimeout(function () { t.classList.remove('is-on'); }, 3200);
  };

  /* ---------- chrome ---------- */
  var NAV = [['Shirts', 'shirts'], ['Outerwear', 'outerwear'], ['Youth', 'youth'], ['Headwear', 'headwear'], ['Tailgate', 'tailgate'], ['Drinkware', 'drinkware'], ['Auto', 'auto'], ['LocAL Market', 'local-market']];
  var ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg>'
  };
  function chrome() {
    var cur = new URLSearchParams(location.search).get('cat');
    var st = JM.status();
    var head = document.createElement('header');
    head.className = 'jm-head';
    head.innerHTML =
      '<div class="jm-wrap jm-head-in">' +
        '<button type="button" class="jm-icon jm-menu-btn" data-open="menu" aria-label="Menu">' + ICON.menu + '</button>' +
        '<a class="jm-logo" href="index.html" aria-label="J&amp;M Bookstore home"><img src="assets/logo.png" alt="J&amp;M Bookstore" width="245" height="82"></a>' +
        '<nav class="jm-nav" aria-label="Shop">' + NAV.map(function (n) {
          return '<a href="shop.html?cat=' + n[1] + '"' + (cur === n[1] ? ' aria-current="page"' : '') + '>' + n[0] + '</a>';
        }).join('') + '</nav>' +
        '<div class="jm-tools">' +
          '<a class="jm-open' + (st.open ? ' is-open' : '') + '" href="index.html#visit"><i></i><span>' + st.short + '<span class="jm-open-long"> on College St</span></span></a>' +
          '<button type="button" class="jm-icon" data-search aria-label="Search" aria-expanded="false">' + ICON.search + '</button>' +
          '<button type="button" class="jm-icon" data-open="bag" aria-label="Bag">' + ICON.bag + '<span class="jm-count" hidden>0</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="jm-search" hidden><form class="jm-wrap" action="shop.html" role="search"><label class="jm-sr" for="jm-q">Search the store</label><input id="jm-q" name="q" type="search" placeholder="Search tees, hats, tumblers…" autocomplete="off"><button class="jm-btn" type="submit">Search</button></form></div>';
    document.body.insertBefore(head, document.body.firstChild);

    var extra = document.createElement('div');
    extra.innerHTML =
      '<div class="jm-veil"></div>' +
      '<aside class="jm-drawer is-left" id="jm-menu" aria-label="Menu" inert><div class="jm-drawer-top"><h2>Shop</h2><button type="button" class="jm-icon" data-close aria-label="Close menu">' + ICON.x + '</button></div>' +
        '<div class="jm-drawer-body"><ul class="jm-menu-list"><li><a href="shop.html">Everything</a></li><li><a href="shop.html?sort=new">New arrivals</a></li>' +
        NAV.map(function (n) { return '<li><a href="shop.html?cat=' + n[1] + '">' + n[0] + '</a></li>'; }).join('') +
        '<li><a href="index.html#visit">Hours and directions</a></li></ul><p class="jm-note">' + st.long + '. 115 South College Street.</p></div></aside>' +
      '<aside class="jm-drawer" id="jm-bag" aria-label="Your bag" inert><div class="jm-drawer-top"><h2>Your bag</h2><button type="button" class="jm-icon" data-close aria-label="Close bag">' + ICON.x + '</button></div>' +
        '<div class="jm-drawer-body" id="jm-bag-body"></div>' +
        '<div class="jm-drawer-foot" id="jm-bag-foot" hidden><div class="jm-total"><span>Subtotal</span><span id="jm-bag-total"></span></div>' +
        '<button type="button" class="jm-btn is-wide" id="jm-checkout">Check out</button><p class="jm-note">Shipping and tax are added at checkout.</p></div></aside>' +
      '<div class="jm-toast" role="status"></div>';
    while (extra.firstChild) document.body.appendChild(extra.firstChild);

    var foot = document.createElement('footer');
    foot.className = 'jm-foot';
    foot.innerHTML =
      '<div class="jm-wrap"><div class="jm-foot-in">' +
        '<div><h3>J&amp;M Bookstore</h3><p>115 South College Street<br>Auburn, AL 36830</p><p style="margin-top:10px"><a href="tel:+13348877007">(334) 887-7007</a><br>Toll free <a href="tel:+18003231405">1-800-323-1405</a></p></div>' +
        '<div class="jm-foot-shop"><h3>Shop</h3><ul>' + NAV.slice(0, 6).map(function (n) { return '<li><a href="shop.html?cat=' + n[1] + '">' + n[0] + '</a></li>'; }).join('') + '</ul></div>' +
        '<div><h3>Help</h3><ul><li><a href="index.html#visit">Store hours and contact</a></li><li><a href="index.html#shipping">Shipping and returns</a></li><li><a href="https://www.jmbooks.com/service/privacy-policy/">Privacy policy</a></li><li><a href="https://www.jmbooks.com/service/general-terms-conditions/">Terms and conditions</a></li></ul></div>' +
        '<div><h3>Follow</h3><ul><li><a href="https://www.instagram.com/jmbooks_auburn/">Instagram</a></li><li><a href="https://www.facebook.com/jmbooksauburn/">Facebook</a></li><li><a href="https://twitter.com/j_mbooks">X / Twitter</a></li></ul></div>' +
      '</div><div class="jm-foot-base"><span>&copy; 2026 J&amp;M Bookstore Downtown</span><span>Design concept by Williams Digital. Products, prices and photos are from jmbooks.com.</span></div></div>';
    document.body.appendChild(foot);

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open],[data-close],[data-search],[data-q],[data-rm],.jm-veil,#jm-checkout');
      if (!t) return;
      if (t.matches('[data-open]')) openDrawer(t.getAttribute('data-open'));
      else if (t.matches('[data-close]') || t.matches('.jm-veil')) closeDrawers();
      else if (t.matches('[data-search]')) {
        var s = document.querySelector('.jm-search'); s.hidden = !s.hidden;
        t.setAttribute('aria-expanded', String(!s.hidden));
        if (!s.hidden) document.getElementById('jm-q').focus();
      }
      else if (t.matches('[data-q]')) {
        var l = bag[+t.getAttribute('data-i')]; l.q += +t.getAttribute('data-q');
        if (l.q < 1) bag.splice(bag.indexOf(l), 1);
        save(bag); drawBag();
      }
      else if (t.matches('[data-rm]')) { bag.splice(+t.getAttribute('data-rm'), 1); save(bag); drawBag(); }
      else if (t.id === 'jm-checkout') JM.toast('This is a design preview, so checkout is not connected.');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawers(); });
    drawBag();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chrome); else chrome();
})();
