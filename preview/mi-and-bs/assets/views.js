/* Mi & B's concept — shared rendering. Pure functions: (document, context) -> HTML string.
   The build runs these in Node to pre-render every page; site.js runs the same functions in the browser
   to re-render a region the moment the dashboard publishes a change. window.MBV / module.exports.
   ctx = { base: path back to the site root ("", "../", "../../"), when: Date (defaults to now), icons: { name: svg } } */
(function (root) {
  'use strict';
  var MB = root.MB || (typeof require !== 'undefined' ? require('./store.js') : null);
  var ICONS = root.MB_ICONS || {}, PHOTOS = root.MB_PHOTOS || {};
  function setAssets(icons, photos) { if (icons) ICONS = icons; if (photos) PHOTOS = photos; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(name, cls) { return (ICONS[name] || '').replace('class="ic"', 'class="ic' + (cls ? ' ' + cls : '') + '"'); }
  function slug(s) { return String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  var money = function (n) { return MB.money(n); };
  /* responsive <img> for a bundled photo slug or a dashboard upload */
  function img(ref, ctx, alt, o) {
    o = o || {}; if (!ref) return '';
    var up = String(ref).indexOf('u:') === 0, src = MB.photo(ref, ctx.base), m = PHOTOS[ref];
    if (!src) return '';
    var a = ' alt="' + esc(alt || '') + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"';
    if (up) return '<img src="' + src + '"' + a + '>';
    return '<img src="' + src + '" srcset="' + MB.photo(ref, ctx.base, true) + ' 560w, ' + (ref === 'veranda' ? src.replace('.webp', '-md.webp') + ' 1100w, ' : '') + src + ' ' + (m ? m[0] : 1200) + 'w" sizes="' + (o.sizes || '(min-width: 900px) 40vw, 92vw') + '"' + (m ? ' width="' + m[0] + '" height="' + m[1] + '"' : '') + a + '>';
  }
  function menuUrl(ctx, id) { return ctx.base + 'menus/' + id + '/'; }
  var LINKS = { brunch: 'brunch/', catering: 'catering/', takeaway: 'takeaway/', menus: 'menus/', visit: 'visit/', story: 'story/', contact: 'contact/' };
  function linkUrl(ctx, key) { if (!key) return ''; if (/^https?:/.test(key)) return key; return ctx.base + (LINKS[key] || (MB.menu(MB.live(), key) ? 'menus/' + key + '/' : key)); }

  /* ---------- announcement strip + weather notice ---------- */
  function announce(d, ctx) {
    var out = '', n = d.hours.notice || {}, a = d.announce || {};
    if (n.on && n.text) out += '<div class="strip strip--notice" role="status">' + ic('umbrella') + '<span>' + esc(n.text) + '</span></div>';
    if (a.on && a.text) { var u = linkUrl(ctx, a.link); out += '<div class="strip">' + (u ? '<a href="' + u + '">' : '<span>') + esc(a.text) + (u ? '</a>' : '</span>') + '</div>'; }
    return out;
  }
  /* ---------- open / closed ---------- */
  function status(d, ctx) {
    var s = MB.status(d, ctx.when);
    return '<span class="status ' + (s.open ? 'is-open' : 'is-closed') + '"><span class="status-dot" aria-hidden="true"></span><span class="status-text"><b>' + s.label + '</b> ' + esc(s.sub) + '</span></span>';
  }
  function statusLong(d, ctx) {
    var s = MB.status(d, ctx.when), n = MB.nas(ctx.when), sv = MB.servingNow(d, ctx.when), m = sv && MB.menu(d, sv), t = MB.todaysMenu(d, ctx.when), tm = MB.menu(d, t.menu);
    var line = s.open ? (m ? m.name + ' is being served now' : 'The kitchen is between services') : (s.name ? esc(s.name) + '. ' : '') + (tm && t.from ? 'Next up: ' + tm.name.toLowerCase() + ', ' + (t.ymd === n.ymd ? 'today' : MB.DOW[MB.dowOf(t.ymd)]) + ' from ' + MB.t12(t.from) : '');
    return '<div class="status-long ' + (s.open ? 'is-open' : 'is-closed') + '"><p class="status-big"><span class="status-dot" aria-hidden="true"></span>' + s.label + ' <span>' + esc(s.sub) + '</span></p><p class="status-line">' + line + '. <span class="status-clock">It is ' + MB.t12(n.hm) + ' in Nassau.</span></p></div>';
  }
  function hoursTable(d, ctx) {
    var rows = MB.weekRows(d, ctx.when).map(function (r) {
      var t = r.closed ? 'Closed' : r.periods.map(function (p) { return MB.range12(p[0], p[1]); }).join('<br>');
      return '<tr' + (r.today ? ' class="is-today"' : '') + '><th scope="row">' + r.day + (r.today ? ' <span class="today-mark">today</span>' : '') + (r.name ? '<span class="hours-note">' + esc(r.name) + '</span>' : '') + '</th><td>' + t + '</td></tr>';
    }).join('');
    return '<table class="hours"><caption class="sr">Opening hours this week, Nassau time</caption><tbody>' + rows + '</tbody></table>';
  }
  /* when each menu is served */
  function serviceList(d, ctx) {
    var sv = MB.servingNow(d, ctx.when);
    return '<ul class="service">' + d.menus.filter(function (m) { return m.id !== 'catering'; }).map(function (m) {
      return '<li><a href="' + menuUrl(ctx, m.id) + '"><span class="service-name">' + esc(m.name) + (sv === m.id ? ' <span class="now-mark">on now</span>' : '') + '</span><span class="service-when">' + esc(m.when) + '</span></a></li>';
    }).join('') + '</ul>';
  }
  function todayLink(d, ctx) {
    var t = MB.todaysMenu(d, ctx.when), m = MB.menu(d, t.menu) || d.menus[0], n = MB.nas(ctx.when);
    var w = t.isNow ? 'On now' : t.ymd === n.ymd ? 'Today from ' + MB.t12(t.from) : MB.DOW[MB.dowOf(t.ymd)] + ' from ' + MB.t12(t.from);
    return '<a class="today-link" href="' + menuUrl(ctx, m.id) + '"><span class="today-when">' + w + '</span><span class="today-name">The ' + esc(m.name.toLowerCase()) + ' menu</span></a>';
  }

  /* ---------- dishes ---------- */
  function tags(it) {
    var out = '';
    (it.diet || []).forEach(function (t) { var al = MB.ALLERGENS.indexOf(t) >= 0; out += '<span class="tag ' + (al ? 'tag--contains' : 'tag--diet') + '">' + (al ? 'Contains ' + esc(t.toLowerCase()) : esc(t)) + '</span>'; });
    return out;
  }
  function dishRow(it, m, ctx) {
    var can = MB.orderable(it, m), diets = (it.diet || []).map(slug).join(' ');
    var price = it.p != null ? '<span class="dish-price">' + money(it.p) + '</span>' : '';
    var vars = it.v && it.v.length ? '<span class="dish-vars">' + it.v.map(function (v) { return '<span><span class="var-name">' + esc(v[0]) + '</span> <b>' + money(v[1]) + '</b></span>'; }).join('') + '</span>' : '';
    return '<li class="dish' + (it.sold ? ' is-sold' : '') + (it.photo ? ' has-photo' : '') + '" id="' + esc(it.id) + '" data-diet="' + diets + '" data-text="' + esc((it.n + ' ' + it.d).toLowerCase()) + '">' +
      '<button type="button" class="dish-open" data-dish="' + esc(it.id) + '" aria-haspopup="dialog">' +
      (it.photo ? '<span class="dish-thumb">' + img(it.photo, ctx, '', { sizes: '96px' }) + '</span>' : '') +
      '<span class="dish-body"><span class="dish-top"><span class="dish-name">' + esc(it.n) + (it.heart ? ' <span class="heart" title="A house favourite">' + ic('heart') + '<span class="sr">House favourite</span></span>' : '') + '</span><span class="dish-dots" aria-hidden="true"></span>' + price + '</span>' +
      (it.d ? '<span class="dish-desc">' + esc(it.d) + '</span>' : '') + vars +
      ((it.diet || []).length || it.sold ? '<span class="dish-tags">' + (it.sold ? '<span class="tag tag--sold">Sold out today</span>' : '') + tags(it) + '</span>' : '') + '</span></button>' +
      (can ? '<button type="button" class="dish-add" data-dish="' + esc(it.id) + '" data-add="1" aria-label="Add ' + esc(it.n) + ' to your pickup order">' + ic('plus') + '</button>' : '') + '</li>';
  }
  function menuSections(d, ctx, id) {
    var m = MB.menu(d, id); if (!m) return '';
    return m.sections.filter(function (s) { return s.items.length; }).map(function (s) {
      var simple = s.items.every(function (it) { return !it.d && !it.photo; });
      return '<section class="msec' + (simple ? ' msec--list' : '') + '" id="' + esc(s.id) + '" data-section><header class="msec-head"><h2>' + esc(s.name) + '</h2>' + (s.note ? '<p>' + esc(s.note) + '</p>' : '') + '</header><ul class="dishes">' + s.items.map(function (it) { return dishRow(it, m, ctx); }).join('') + '</ul></section>';
    }).join('') + (id === 'catering' ? cateringFillings(d) : '');
  }
  function menuTabs(d, ctx, id) {
    var m = MB.menu(d, id); if (!m) return '';
    return m.sections.filter(function (s) { return s.items.length; }).map(function (s) { return '<a href="#' + esc(s.id) + '" data-spy="' + esc(s.id) + '">' + esc(s.name) + '</a>'; }).join('');
  }
  function cateringFillings(d) {
    return '<section class="msec msec--fill" id="ca-fillings" data-section><header class="msec-head"><h2>Platter fillings</h2><p>Mix and match on any sandwich or wrap platter.</p></header><ul class="fillings">' + (d.cateringFillings || []).map(function (f) { return '<li><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></li>'; }).join('') + '</ul></section>';
  }
  /* the six menu covers on the All menus page */
  var COVER = { breakfast: ['coffee', 'gold'], brunch: ['citrus', 'pink'], lunch: ['sandwich', 'seafoam'], dinner: ['sunset', 'coral'], drinks: ['cocktail', 'turq'], catering: ['people', 'sand'] };
  function menuIndex(d, ctx) {
    var sv = MB.servingNow(d, ctx.when);
    return d.menus.map(function (m) {
      var c = COVER[m.id] || ['fork', 'sand'], n = 0; m.sections.forEach(function (s) { n += s.items.length; });
      return '<a class="cover cover--' + c[1] + (sv === m.id ? ' is-now' : '') + '" href="' + menuUrl(ctx, m.id) + '"><span class="cover-ic">' + ic(c[0]) + '</span><span class="cover-name">' + esc(m.name) + '</span><span class="cover-when">' + esc(m.when) + '</span><span class="cover-blurb">' + esc(m.blurb) + '</span><span class="cover-foot">' + (sv === m.id ? '<span class="now-mark">on now</span>' : '') + '<span>' + n + ' ' + (m.id === 'drinks' ? 'pours' : 'dishes') + '</span></span></a>';
    }).join('');
  }

  /* ---------- homepage: featured favourites ---------- */
  function favNote(it, m) { return it.heart ? 'a house favourite' : (it.diet || []).indexOf('Vegetarian') >= 0 ? 'vegetarian' : 'from the ' + m.name.toLowerCase() + ' menu'; }
  function favorites(d, ctx) {
    var tiles = [];
    (d.featured || []).forEach(function (id) {
      var f = MB.find(d, id); if (!f) return; var it = f.item, i = tiles.length;
      tiles.push('<li class="fav' + (it.photo ? '' : ' fav--ticket') + (it.sold ? ' is-sold' : '') + '" style="order:' + i + '"><button type="button" class="fav-open" data-dish="' + esc(it.id) + '" aria-haspopup="dialog">' +
        (it.photo ? '<span class="fav-photo reveal">' + img(it.photo, ctx, it.n + ' at Mi & B’s', { sizes: '(min-width: 900px) 34vw, 76vw' }) + '</span>' : '<span class="fav-ticket-art" aria-hidden="true">' + ic(i % 2 ? 'sandwich' : 'fork') + '</span>') +
        '<span class="fav-text"><span class="fav-note">' + favNote(it, f.menu) + '</span><span class="fav-name">' + esc(it.n) + '</span><span class="fav-desc">' + esc(it.d) + '</span><span class="fav-price">' + MB.priceLabel(it) + (it.sold ? ' <span class="tag tag--sold">Sold out today</span>' : '') + '</span></span></button></li>');
    });
    tiles.push('<li class="fav fav--pour" style="order:' + tiles.length + '"><a class="fav-open" href="' + menuUrl(ctx, 'drinks') + '"><span class="fav-photo reveal">' + img(d.home.cocktailPhoto, ctx, 'A cocktail on the veranda at Mi & B’s', { sizes: '(min-width: 900px) 26vw, 76vw' }) + '</span><span class="fav-text"><span class="fav-note">shaken to order</span><span class="fav-name">Fresh cocktails</span><span class="fav-desc">Signatures, classics and mocktails, poured all day.</span><span class="fav-price">See the drinks menu</span></span></a></li>');
    /* three staggered columns on wide screens; one swipe row on phones (CSS flattens the columns and uses the order above) */
    var cols = [[], [], []]; tiles.forEach(function (t, i) { cols[i % 3].push(t); });
    return cols.map(function (c) { return '<ul class="fav-col">' + c.join('') + '</ul>'; }).join('');
  }
  /* what the kitchen is serving today, for the "stay awhile" card */
  function todayBoard(d, ctx) {
    var n = MB.nas(ctx.when), dp = MB.dayPeriods(d, n.ymd), sv = MB.servingOn(d, n.ymd, ctx.when), h = '<p class="board-h">' + MB.DOW[n.dow] + ' at the table</p>';
    if (dp.closed || !sv.length) { var st = MB.status(d, ctx.when); return h + '<p class="board-closed">' + (dp.name ? esc(dp.name) + '. ' : '') + 'We’re closed today' + (st.next ? ', back ' + (st.next.ymd === MB.addDays(n.ymd, 1) ? 'tomorrow' : MB.DOW[MB.dowOf(st.next.ymd)]) + ' at ' + MB.t12(st.next.hm) : '') + '.</p>'; }
    return h + '<ul class="board">' + sv.map(function (x) { var m = MB.menu(d, x.menu); return '<li><a href="' + menuUrl(ctx, x.menu) + '"><span>' + esc(m ? m.name : x.menu) + (x.now ? ' <span class="now-mark">on now</span>' : '') + '</span><b>' + MB.range12(x.from, x.to) + '</b></a></li>'; }).join('') + '<li><a href="' + menuUrl(ctx, 'drinks') + '"><span>Drinks</span><b>all day</b></a></li></ul>';
  }
  /* ---------- weekend brunch special ---------- */
  function special(d, ctx) {
    var s = d.special || {}, st = MB.specialState(d, ctx.when);
    if (st !== 'live') return '';
    var until = s.end ? '<span class="special-until">Through ' + MB.longDate(s.end) + '</span>' : '';
    return '<article class="special"><div class="special-photo reveal">' + img(s.photo, ctx, s.title, { sizes: '(min-width: 900px) 30vw, 88vw' }) + '</div><div class="special-text"><p class="special-tag">' + esc(s.tag || 'This weekend') + '</p><h3>' + esc(s.title) + '</h3><p>' + esc(s.desc) + '</p><p class="special-foot">' + (s.price !== '' && s.price != null ? '<span class="special-price">' + money(s.price) + '</span>' : '') + until + '</p></div></article>';
  }
  function miniDish(d, ctx, id) {
    var f = MB.find(d, id); if (!f) return ''; var it = f.item;
    return '<li class="mini' + (it.sold ? ' is-sold' : '') + '"><button type="button" data-dish="' + esc(it.id) + '" aria-haspopup="dialog">' + (it.photo ? '<span class="mini-photo">' + img(it.photo, ctx, '', { sizes: '120px' }) + '</span>' : '') + '<span class="mini-text"><span class="mini-name">' + esc(it.n) + '</span><span class="mini-desc">' + esc(it.d) + '</span></span><span class="mini-price">' + MB.priceLabel(it) + '</span></button></li>';
  }
  function brunchPicks(d, ctx) { return (d.brunchPicks || []).map(function (id) { return miniDish(d, ctx, id); }).join(''); }
  function brunchPours(d, ctx) { return (d.brunchPours || []).map(function (id) { var f = MB.find(d, id); return f ? '<li><button type="button" data-dish="' + esc(id) + '" aria-haspopup="dialog"><span>' + esc(f.item.n) + '</span><b>' + MB.priceLabel(f.item) + '</b></button></li>' : ''; }).join(''); }
  function brunchHours(d, ctx) {
    var rows = MB.weekRows(d, ctx.when).filter(function (r) { return r.day === 'Saturday' || r.day === 'Sunday'; }); rows.reverse();
    var sv = (d.hours.service || []).filter(function (s) { return s.menu === 'brunch'; })[0];
    return rows.map(function (r) { return '<li><b>' + r.day + '</b> ' + (r.closed ? 'Closed' : sv ? MB.range12(sv.from, sv.to) : MB.range12(r.periods[0][0], r.periods[0][1])) + '</li>'; }).join('');
  }
  /* ---------- sunrise to sunset ---------- */
  var PARTS = {
    morning: { tab: 'Morning', h: 'Coffee first.', p: 'Weekday breakfast on the veranda: eggs any style, guava French toast and a latte while the canal wakes up.' },
    midday: { tab: 'Midday', h: 'Lunch from the deli.', p: 'Sandwiches on Bahamian bread, bowls and big salads. Sit by the water or take it back to the boat.' },
    weekend: { tab: 'Weekend', h: 'Brunch by the water.', p: 'Saturday and Sunday are for pancake stacks, bennies, shrimp and grits and something sparkling.' },
    evening: { tab: 'Evening', h: 'Dinner at sunset.', p: 'Thursday to Saturday the kitchen stays open late: flatbreads, short rib and cocktails as the sky turns coral.' }
  };
  function dayparts(d, ctx) {
    var now = MB.dayPart(d, ctx.when);
    return ['morning', 'midday', 'weekend', 'evening'].map(function (k) {
      var c = PARTS[k], p = (d.dayparts || {})[k] || {}, m = MB.menu(d, p.menu) || d.menus[0];
      return '<div class="daypanel" id="day-' + k + '" role="tabpanel" aria-labelledby="daytab-' + k + '" data-part="' + k + '"' + (k === now ? '' : ' hidden') + '><div class="daypanel-photo">' + img(p.photo, ctx, m.name + ' at Mi & B’s', { sizes: '(min-width: 900px) 30vw, 80vw' }) + '</div><div class="daypanel-text"><p class="daypanel-when">' + esc(m.when) + '</p><h3>' + c.h + '</h3><p>' + c.p + '</p><ul class="minis">' + (p.items || []).map(function (id) { return miniDish(d, ctx, id); }).join('') + '</ul><a class="btn btn--light" href="' + menuUrl(ctx, m.id) + '">See the ' + m.name.toLowerCase() + ' menu</a></div></div>';
    }).join('');
  }
  function daytabs(d, ctx) {
    var now = MB.dayPart(d, ctx.when), icn = { morning: 'coffee', midday: 'sun', weekend: 'umbrella', evening: 'sunset' };
    return ['morning', 'midday', 'weekend', 'evening'].map(function (k) { return '<button type="button" role="tab" id="daytab-' + k + '" aria-controls="day-' + k + '" aria-selected="' + (k === now) + '" data-part="' + k + '"' + (k === now ? '' : ' tabindex="-1"') + '>' + ic(icn[k]) + '<span>' + PARTS[k].tab + '</span></button>'; }).join('');
  }
  /* ---------- homepage promo + takeaway picks ---------- */
  function promo(d, ctx) {
    var h = d.home; if (!h.promoOn || !h.promoTitle) return '';
    return '<div class="promo"><div><h3>' + esc(h.promoTitle) + '</h3><p>' + esc(h.promoText) + '</p></div>' + (h.promoLink ? '<a class="btn" href="' + linkUrl(ctx, h.promoLink) + '">' + (h.promoLink === 'catering' ? 'Plan your catering' : 'Find out more') + '</a>' : '') + '</div>';
  }
  /* a few real, orderable dishes for the "build a sample pickup order" strip on the homepage */
  function quickPicks(d, ctx) {
    var ids = (d.featured || []).filter(function (id) { var f = MB.find(d, id); return f && MB.orderable(f.item, f.menu); }).slice(0, 4);
    return ids.map(function (id) { var it = MB.find(d, id).item; return '<li><button type="button" class="pick" data-dish="' + esc(id) + '" data-add="1"><span class="pick-plus">' + ic('plus') + '</span><span class="pick-name">' + esc(it.n) + '</span><span class="pick-price">' + MB.priceLabel(it) + '</span></button></li>'; }).join('');
  }
  /* ---------- takeaway ordering ---------- */
  function takeawayMenus(d) {
    var out = [];
    d.menus.forEach(function (m) { var items = 0; m.sections.forEach(function (s) { s.items.forEach(function (it) { if (MB.orderable(it, m) || ((m.order || it.to) && it.sold)) items++; }); }); if (items) out.push(m); });
    return out;
  }
  function takeawayTabs(d, ctx) {
    var t = MB.todaysMenu(d, ctx.when), list = takeawayMenus(d), cur = list.filter(function (m) { return m.id === t.menu; })[0] ? t.menu : (list[0] || {}).id;
    return list.map(function (m) { return '<button type="button" role="tab" aria-selected="' + (m.id === cur) + '" data-tk="' + m.id + '">' + esc(m.name) + '</button>'; }).join('');
  }
  function takeawayCard(it, m, ctx) {
    return '<li class="tk' + (it.sold ? ' is-sold' : '') + (it.photo ? '' : ' tk--plain') + '"><button type="button" class="tk-open" data-dish="' + esc(it.id) + '" data-add="1" ' + (it.sold ? 'disabled' : '') + '>' + (it.photo ? '<span class="tk-photo">' + img(it.photo, ctx, '', { sizes: '(min-width: 700px) 240px, 44vw' }) + '</span>' : '') + '<span class="tk-text"><span class="tk-name">' + esc(it.n) + '</span>' + (it.d ? '<span class="tk-desc">' + esc(it.d) + '</span>' : '') + '<span class="tk-foot"><b>' + (it.v ? 'from ' + money(MB.fromPrice(it)) : money(it.p)) + '</b>' + (it.sold ? '<span class="tag tag--sold">Sold out today</span>' : '<span class="tk-add">' + ic('plus') + 'Add</span>') + '</span></span></button></li>';
  }
  function takeawayPanels(d, ctx) {
    var t = MB.todaysMenu(d, ctx.when), list = takeawayMenus(d), cur = list.filter(function (m) { return m.id === t.menu; })[0] ? t.menu : (list[0] || {}).id;
    return list.map(function (m) {
      var body = m.sections.map(function (s) { var its = s.items.filter(function (it) { return m.order || it.to; }); return its.length ? '<h3>' + esc(s.name) + '</h3><ul class="tks">' + its.map(function (it) { return takeawayCard(it, m, ctx); }).join('') + '</ul>' : ''; }).join('');
      return '<div class="tk-panel" data-tk-panel="' + m.id + '"' + (m.id === cur ? '' : ' hidden') + '><p class="tk-when">' + esc(m.when) + '</p>' + body + '</div>';
    }).join('');
  }
  /* ---------- catering builder rows ---------- */
  function cateringRows(d) {
    var m = MB.menu(d, 'catering'); if (!m) return '';
    return m.sections.map(function (s) {
      return '<fieldset class="cb-group"><legend>' + esc(s.name) + '</legend>' + (s.note ? '<p class="cb-note">' + esc(s.note) + '</p>' : '') + s.items.map(function (it) {
        return '<div class="cb-item"><div class="cb-item-head"><b>' + esc(it.n) + '</b>' + (it.d ? '<span>' + esc(it.d) + '</span>' : '') + '</div>' + (it.v || [[' ', it.p]]).map(function (v, i) {
          return '<div class="cb-row" data-cb="' + esc(it.id) + '|' + i + '" data-name="' + esc(it.n + ', ' + v[0]) + '" data-price="' + v[1] + '"><span class="cb-size">' + esc(v[0]) + '</span><span class="cb-price">' + money(v[1]) + '</span><span class="stepper"><button type="button" data-step="-1" aria-label="One less ' + esc(it.n + ' ' + v[0]) + '">' + ic('minus') + '</button><output aria-live="polite">0</output><button type="button" data-step="1" aria-label="One more ' + esc(it.n + ' ' + v[0]) + '">' + ic('plus') + '</button></span></div>';
        }).join('') + '</div>';
      }).join('') + '</fieldset>';
    }).join('');
  }
  function fillingChecks(d) { return (d.cateringFillings || []).map(function (f, i) { return '<label class="check"><input type="checkbox" name="fill" value="' + esc(f[0]) + '"><span>' + esc(f[0]) + '</span></label>'; }).join(''); }
  /* ---------- contact blocks ---------- */
  function address(d) { return d.biz.addr.map(esc).join('<br>'); }
  function socials(d) {
    var s = d.biz.social || {}, n = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok' };
    return Object.keys(n).filter(function (k) { return s[k]; }).map(function (k) { return '<a href="' + esc(s[k]) + '" target="_blank" rel="noopener nofollow">' + ic(k) + '<span>' + n[k] + '</span></a>'; }).join('');
  }

  var REGIONS = {
    announce: announce, status: status, 'status-long': statusLong, hours: hoursTable, service: serviceList, today: todayLink,
    favorites: favorites, 'today-board': todayBoard, special: special, 'brunch-picks': brunchPicks, 'brunch-pours': brunchPours, 'brunch-hours': brunchHours,
    dayparts: dayparts, daytabs: daytabs, promo: promo, picks: quickPicks, 'menu-index': menuIndex,
    'takeaway-tabs': takeawayTabs, 'takeaway-panels': takeawayPanels, 'catering-rows': cateringRows, 'filling-checks': fillingChecks,
    address: address, socials: socials
  };
  /* region name may carry an argument: "menu:lunch", "tabs:lunch" */
  function render(name, d, ctx) {
    var p = name.split(':');
    if (p[0] === 'menu') return menuSections(d, ctx, p[1]);
    if (p[0] === 'tabs') return menuTabs(d, ctx, p[1]);
    return REGIONS[p[0]] ? REGIONS[p[0]](d, ctx) : '';
  }
  var api = { render: render, esc: esc, ic: ic, img: img, slug: slug, tags: tags, menuUrl: menuUrl, linkUrl: linkUrl, setAssets: setAssets, PARTS: PARTS, LINKS: LINKS, dishRow: dishRow };
  root.MBV = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
