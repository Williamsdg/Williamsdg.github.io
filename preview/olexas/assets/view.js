/* Olexa's concept: every piece of the public pages that staff can change from the dashboard.
   build.js calls these to write the static HTML; site.js calls the same functions again in the
   browser whenever the store changes, so the page always matches what was published. */
(function (root) {
  'use strict';
  var OX = (typeof module !== 'undefined' && module.exports) ? require('./store.js') : root.OX;
  var esc = OX.esc, V = {};
  function img(p) { return OX.img(p); }
  function price(p) { return /^[\d.]+$/.test(p) ? p : p; }

  /* ----- announcement bar ----- */
  V.announce = function (L) {
    var a = L.content.announcement; if (!a.on || !a.text) return '';
    return '<div class="announce__in"><span>' + esc(a.text) + '</span>' + (a.href ? ' <a href="' + esc(a.href) + '">' + esc(a.label || 'Learn more') + '</a>' : '') + '</div>';
  };

  /* ----- hours ----- */
  V.hoursRows = function (L) {
    return '<dl class="hours">' + L.content.hours.rows.map(function (r) { return '<div><dt>' + esc(r.days) + '</dt><dd>' + esc(r.time) + '</dd></div>'; }).join('') + '</dl>';
  };
  V.hoursNote = function (L) { return esc(L.content.hours.note); };
  V.holiday = function (L) {
    var h = L.content.holiday; if (!h.on || !h.rows.length) return '';
    return '<div class="holiday"><p class="eyebrow">' + esc(h.title) + '</p><dl class="hours hours--tight">' + h.rows.map(function (r) {
      return '<div' + (/closed/i.test(r.time) ? ' class="is-closed"' : '') + '><dt>' + esc(r.days) + '</dt><dd>' + esc(r.time) + '</dd></div>'; }).join('') + '</dl></div>';
  };
  V.hoursLine = function (L) { return L.content.hours.rows.map(function (r) { return esc(r.days) + ': ' + esc(r.time); }).join(' · '); };

  /* ----- home hero ----- */
  V.heroEyebrow = function (L) { return esc(L.content.hero.eyebrow); };
  V.heroTitle = function (L) { return esc(L.content.hero.title); };
  V.heroLede = function (L) { return esc(L.content.hero.lede); };
  V.cafeNote = function (L) { return esc(L.content.cafeNote); };
  V.today = function (L) {
    var c = L.content, out = '';
    if (c.soupOfDay) out += '<p><b>Soup of the day</b> ' + esc(c.soupOfDay) + '</p>';
    if (c.quicheOfDay) out += '<p><b>Quiche of the day</b> ' + esc(c.quicheOfDay) + '</p>';
    return out ? '<div class="today">' + out + '</div>' : '';
  };

  /* ----- café menu ----- */
  function menuItem(x) {
    return '<li class="dish' + (x.star ? ' dish--star' : '') + '"><div class="dish__top"><h4>' + esc(x.name) + '</h4><span class="dish__dots" aria-hidden="true"></span><span class="dish__price">' + esc(price(x.price)) + '</span></div>' +
      (x.desc ? '<p>' + esc(x.desc) + '</p>' : '') + '</li>';
  }
  V.menuSection = function (L, id) {
    var s = L.menu.filter(function (m) { return m.id === id; })[0]; if (!s) return '';
    var items = s.items.filter(function (x) { return x.on; });
    return '<header class="menu__head"><h3>' + esc(s.title) + '</h3></header>' + (items.length ? '<ul class="dishes' + (items.every(function (x) { return !x.desc; }) ? ' dishes--plain' : '') + '">' + items.map(menuItem).join('') + '</ul>' : '<p class="menu__none">Not available today.</p>') +
      (s.note ? '<p class="menu__note">' + esc(s.note) + '</p>' : '');
  };
  V.menu = function (L) {
    return L.menu.filter(function (s) { return s.id !== 'takeout'; }).map(function (s) { return '<section class="menu__sec" id="menu-' + s.id + '">' + V.menuSection(L, s.id) + '</section>'; }).join('');
  };
  V.menuNav = function (L) {
    return L.menu.filter(function (s) { return s.id !== 'takeout'; }).map(function (s) { return '<a href="#menu-' + s.id + '">' + esc(s.title.replace(' Signature Sandwiches', '').replace(' Favorite Sandwiches', ' Sandwiches').replace("Children's Menu", 'Children')) + '</a>'; }).join('');
  };
  /* a short list for the home page: the starred items, else the first desserts */
  V.menuPicks = function (L) {
    var all = []; L.menu.forEach(function (s) { s.items.forEach(function (x) { if (x.on) all.push(x); }); });
    var want = ['soup-0', 'soup-2', 'salads-6', 'panini-0', 'bistro-0', 'dessert-5'];
    var picks = want.map(function (id) { return all.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    return '<ul class="dishes dishes--short">' + picks.map(menuItem).join('') + '</ul>';
  };
  V.slicePrice = function (L) { var d = (L.menu.filter(function (s) { return s.id === 'dessert'; })[0] || { items: [] }).items.filter(function (x) { return x.id === 'dessert-0'; })[0]; return d ? '$' + esc(d.price) : ''; };

  /* ----- flavors ----- */
  V.flavors = function (L) {
    var on = L.flavors.filter(function (f) { return f.on; }), wk = on.filter(function (f) { return f.type === 'weekly'; }), sp = on.filter(function (f) { return f.type === 'special'; });
    function li(f) { return '<li>' + esc(f.name) + '</li>'; }
    return '<div class="flavors"><div><p class="eyebrow">Available weekly</p><ul>' + wk.map(li).join('') + '</ul></div><div><p class="eyebrow">Special order, ' + L.pricing.noticeDays + ' day notice</p><ul>' + sp.map(li).join('') + '</ul></div></div>';
  };
  V.flavorLine = function (L) {
    var on = L.flavors.filter(function (f) { return f.on; });
    function names(t) { var n = on.filter(function (f) { return f.type === t; }).map(function (f) { return f.name; }); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n.join(''); }
    return esc(names('weekly')) + ' cakes are available weekly. ' + esc(names('special')) + ' are special order and require a ' + L.pricing.noticeDays + ' day notice.';
  };

  /* ----- single values (data-val) ----- */
  V.val = function (L, k) {
    var p = L.pricing, m = OX.money;
    return ({ rushFee: m(p.rushFee), noticeDays: String(p.noticeDays), occasionFrom: m(p.occasionFrom), cupcakeFrom: m(p.cupcakeFrom).replace(/^(\$\d+)$/, '$1.00'), perSlice: m(p.weddingPerSlice), deposit: m(p.weddingDeposit),
      prepayOver: m(p.prepayOver), tax: p.taxRate + '%', cardFee: p.cardFee + '%', slice: V.slicePrice(L) })[k] || '';
  };

  /* ----- price tables ----- */
  V.priceRounds = function (L) {
    var p = L.pricing, sq = {}; p.squares.forEach(function (s) { sq[s.size] = s; });
    return '<div class="tablewrap"><table class="ptable"><caption class="sr">Three layer occasion cake sizes, servings and starting prices</caption><thead><tr><th scope="col">Size</th><th scope="col">Round serves</th><th scope="col">Round, three layer</th><th scope="col">Square serves</th><th scope="col">Square, three layer</th></tr></thead><tbody>' +
      p.rounds.map(function (r) { var s = sq[r.size]; return '<tr><th scope="row">' + esc(r.size) + '</th><td>' + r.min + ' to ' + r.max + '</td><td>' + OX.money(r.price) + '</td><td>' + (s ? s.min + ' to ' + s.max : '<span class="na">n/a</span>') + '</td><td>' + (s ? OX.money(s.price) : '<span class="na">n/a</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  };
  V.priceSheets = function (L) {
    return '<div class="tablewrap"><table class="ptable"><caption class="sr">Sheet cake sizes and prices</caption><thead><tr><th scope="col">Sheet cake</th><th scope="col">Serves</th><th scope="col">Price</th></tr></thead><tbody>' +
      L.pricing.sheets.map(function (r) { return '<tr><th scope="row">' + esc(r.size) + '</th><td>' + esc(r.serves) + '</td><td>' + OX.money(r.price) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  };
  V.priceExtras = function (L) {
    return '<ul class="plist">' + L.pricing.extras.map(function (r) { return '<li><span>' + esc(r.name) + '</span><span>' + (/^\d/.test(r.price) ? '$' : '') + esc(r.price) + '</span></li>'; }).join('') + '</ul>';
  };
  V.priceWedding = function (L) {
    var p = L.pricing;
    return '<ul class="plist"><li><span>Buttercreme cake, base price</span><span>' + OX.money(p.weddingPerSlice) + ' per slice</span></li><li><span>Stucco, semi-naked or spackle finish</span><span>' + OX.money(p.weddingPerSlice) + ' per serving</span></li><li><span>Linear and piping</span><span>' + OX.money(p.weddingPerSlice) + ' per serving</span></li>' +
      p.weddingExtras.map(function (r) { return '<li><span>' + esc(r.name) + '</span><span>' + (/^\d/.test(r.price) ? '$' : '') + esc(r.price).replace(/ to (\d)/, ' to $$$1').replace(/ \/ /g, ' / $') + '</span></li>'; }).join('') + '</ul>';
  };
  V.priceDelivery = function (L) {
    return '<div class="tablewrap"><table class="ptable"><caption class="sr">Delivery and set-up in the Birmingham area by number of tiers</caption><thead><tr><th scope="col">Cake</th><th scope="col">Servings</th><th scope="col">Delivery &amp; set-up</th></tr></thead><tbody>' +
      L.pricing.delivery.map(function (r) { return '<tr><th scope="row">' + r.tiers + ' tier</th><td>' + esc(r.serves) + '</td><td>' + OX.money(r.price) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  };

  /* ----- galleries ----- */
  V.gallery = function (L, kind) {
    var list = (L.gallery[kind] || []).filter(function (g) { return g.on; });
    return list.map(function (g, i) {
      return '<button type="button" class="gitem" data-tags="' + esc(g.tags.join(' ')) + '" data-full="' + esc(img(g.lg || g.src)) + '" data-i="' + i + '"><img src="' + esc(img(g.src)) + '" alt="' + esc(g.alt) + '" loading="lazy" decoding="async"></button>';
    }).join('');
  };
  V.galleryCount = function (L, kind) { return String((L.gallery[kind] || []).filter(function (g) { return g.on; }).length); };
  V.filters = function (L, kind) {
    var tags = kind === 'wedding' ? OX.weddingTags : OX.occasionTags, list = (L.gallery[kind] || []).filter(function (g) { return g.on; });
    var out = '<button type="button" class="chip is-on" data-filter="" aria-pressed="true">All <span>' + list.length + '</span></button>';
    tags.forEach(function (t) { var n = list.filter(function (g) { return g.tags.indexOf(t[0]) >= 0; }).length; if (n) out += '<button type="button" class="chip" data-filter="' + t[0] + '" aria-pressed="false">' + esc(t[1]) + ' <span>' + n + '</span></button>'; });
    return out;
  };

  /* ----- customer quotes ----- */
  function quote(q, big) { return '<figure class="quote' + (big ? ' quote--big' : '') + '" data-tag="' + q.tag + '"><blockquote><p>' + esc(q.text) + '</p></blockquote><figcaption>' + esc(q.by) + '</figcaption></figure>'; }
  V.quotes = function (L, arg) {
    var a = (arg || '').split(','), tag = a[0], n = +a[1] || 99, featOnly = a[2] === 'f';
    var list = L.quotes.filter(function (q) { return q.on && (!tag || q.tag === tag) && (!featOnly || q.feature); }).slice(0, n);
    return list.map(function (q) { return quote(q); }).join('');
  };
  V.quoteLead = function (L, arg) {
    var list = L.quotes.filter(function (q) { return q.on && q.feature && (!arg || q.tag === arg); }); return list.length ? quote(list[0], true) : '';
  };

  /* ----- open / closed right now (browser only; Central time is assumed to be the visitor's clock) ----- */
  V.openNow = function (L, now) {
    var d = now || new Date(), dow = d.getDay(), mins = d.getHours() * 60 + d.getMinutes();
    if (dow === 0) return 'Closed Sundays';
    var close = dow === 2 ? 20 * 60 : 14 * 60;
    if (mins < 11 * 60) return 'Opens today at 11 AM';
    if (mins < close) return 'Open now until ' + (dow === 2 ? '8 PM' : '2 PM');
    return dow === 6 ? 'Closed for today, back Monday at 11 AM' : 'Closed for today, back tomorrow at 11 AM';
  };

  /* typographic apostrophes in text (never inside tags or attributes) */
  V.typo = function (html) {
    return String(html).replace(/(^|>)([^<]*)/g, function (m, a, t) { return a + t.replace(/(\w)'(\w)/g, '$1\u2019$2').replace(/(\w)'(?=[\s.,;:!?)]|$)/g, '$1\u2019'); });
  };
  Object.keys(V).forEach(function (k) { if (k === 'typo') return; var f = V[k]; V[k] = function () { return V.typo(f.apply(V, arguments)); }; });
  OX.view = V;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
