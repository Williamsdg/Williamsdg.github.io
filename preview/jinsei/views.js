/* Jinsei concept — every piece of the public pages that staff can change, rendered from the store.
   The build runs these in Node to pre-render each page; site.js re-runs them in the browser whenever
   Jinsei Management publishes, or an item is 86'd, so the pages always match the dashboard. window.JV */
(function (root) {
  'use strict';
  var JZ = root.JZ, A = root.JZArt, esc = JZ.esc;

  /* ---------- photos ---------- */
  function img(key, o) {
    o = o || {}; var p = JZ.photo(key, o.want || 1600); if (!p) return '';
    var fx = p.focal ? p.focal[0] + '% ' + p.focal[1] + '%' : '50% 50%';
    return '<img class="' + (o.cls || 'ph') + '" src="' + p.src + '"' + (p.srcset ? ' srcset="' + p.srcset + '" sizes="' + (o.sizes || '100vw') + '"' : '') +
      ' alt="' + esc(o.alt != null ? o.alt : p.alt) + '" width="' + p.w + '" height="' + p.h + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" style="object-position:' + fx + ';background-color:' + p.tone + '">';
  }
  function credit(key) { var p = JZ.photo(key); return p ? (p.kind === 'stock' ? 'Stand-in photo' : p.kind === 'upload' ? 'Uploaded' : 'Photo: ' + p.credit) : ''; }
  function isStock(key) { var p = JZ.photo(key); return p && p.kind === 'stock'; }

  /* ---------- small pieces ---------- */
  function price(n) { return n == null || n === '' ? '' : JZ.money(n); }
  var CAT = {};
  function catOf(s, id) { if (!CAT[id]) s.categories.forEach(function (c) { CAT[c.id] = c; }); return CAT[id] || { name: id, id: id }; }
  function badges(s, it, o) {
    o = o || {}; var b = [];
    if (it.raw) b.push('<span class="tag tag-raw" title="Served raw or undercooked">' + A.icon.raw + 'Raw</span>');
    if (it.gf) b.push('<span class="tag tag-diet" title="Gluten free">GF</span>');
    if (it.v) b.push('<span class="tag tag-diet" title="Vegetarian">V</span>');
    if (!o.quiet) {
      if (it.classic) b.push('<span class="tag tag-classic">Jinsei classic</span>');
      if (it.isNew) b.push('<span class="tag tag-new">New</span>');
      if (it.staffPick) b.push('<span class="tag tag-pick">Staff pick' + (it.staffPickSample ? '<em class="smp"> · sample</em>' : '') + '</span>');
    }
    var st = JZ.itemStatus(it);
    if (st === 'limited') b.push('<span class="tag tag-limited">Limited tonight</span>');
    if (st === 'soldout') b.push('<span class="tag tag-out">Sold out tonight</span>');
    return b.length ? '<span class="tags">' + b.join('') + '</span>' : '';
  }
  function sample(on, txt) { return on ? '<span class="tag tag-sample" title="Demonstration content for this concept">' + (txt || 'Sample') + '</span>' : ''; }

  /* ---------- announcement bar ---------- */
  function announce(s) {
    var list = JZ.activeAnnouncements(s); if (!list.length) return '';
    var n = list.length;
    return '<div class="ann-in"><span class="ann-mark" aria-hidden="true"></span><div class="ann-list">' + list.map(function (a, i) {
      return '<p class="ann-i"' + (i ? ' hidden' : '') + '><strong>' + esc(a.title) + '</strong>' + (a.body ? ' <span>' + esc(a.body) + '</span>' : '') +
        (a.link && a.link.href ? ' <a href="' + esc(a.link.href) + '">' + esc(a.link.label || 'Details') + '</a>' : '') + (a.sample ? ' ' + sample(true) : '') + '</p>';
    }).join('') + '</div>' +
      (n > 1 ? '<button class="ann-more" type="button" aria-label="Show the next announcement, 1 of ' + n + '"><span>1 of ' + n + '</span>' + A.icon.arrowR + '</button>' : '') +
      '<button class="ann-x" type="button" aria-label="Dismiss ' + (n > 1 ? 'announcements' : 'announcement') + '">' + A.icon.close + '</button></div>';
  }

  /* ---------- live status ---------- */
  function statusPill(s) {
    var st = JZ.status(s);
    return '<span class="status status-' + st.tone + '" data-phase="' + st.phase + '"><i aria-hidden="true"></i><span class="status-l">' + esc(st.label) + '</span>' + (st.sub ? '<span class="status-s">' + esc(st.sub) + '</span>' : '') + '</span>';
  }

  /* ---------- tonight at Jinsei (a typeset card) ---------- */
  function tonight(s) {
    var st = JZ.status(s), d = st.today, hh = st.hh, sp = JZ.activeSpecials(s), fe = null;
    var feat = sp.filter(function (x) { return !x.sample; }).pop() || sp.filter(function (x) { return x.itemId || x.drinkId; })[0] || sp[0];
    if (feat) fe = { title: feat.title, price: feat.price, kind: feat.kind || 'Tonight’s special', href: feat.itemId ? 'menu.html#' + feat.itemId : feat.drinkId ? 'drinks.html#' + feat.drinkId : 'menu.html#specials', sample: feat.sample };
    else { var it = JZ.findItem(s, s.content.signature[0]); if (it) fe = { title: it.name, price: it.price, kind: 'Featured', href: 'menu.html#' + it.id }; }
    var hhTxt = hh ? (hh.active ? '<b data-count="' + hh.endAt.getTime() + '" data-fmt="left">' + JZ.span(hh.ms) + ' left</b>' : (hh.ymd === st.ymd ? 'Today ' : JZ.when(hh.startAt).day.replace(/^./, function (c) { return c.toUpperCase(); }) + ' ') + JZ.t12(hh.start)) : 'Not scheduled';
    var dayName = JZ.DOW[d.dow] + ', ' + JZ.dMD(d.ymd);
    return '<div class="tn-head"><p class="tn-k">Tonight</p><p class="tn-date">' + dayName + '</p>' + A.seal({ cls: 'seal tn-seal' }) + '</div>' +
      '<dl class="tn-grid">' +
      '<div class="tn-c"><dt>Hours</dt><dd><span class="tn-big">' + (d.closed ? 'Closed' : JZ.range(d.open, d.close)) + '</span><span class="tn-s" data-region="statusline">' + esc(st.label) + '</span></dd></div>' +
      '<div class="tn-c"><dt>' + (hh && hh.active ? hh.name + ', now' : 'Next happy hour') + '</dt><dd><span class="tn-big">' + (hh ? esc(hh.name) : '—') + '</span><span class="tn-s">' + hhTxt + '</span></dd></div>' +
      (fe ? '<div class="tn-c"><dt>' + esc(fe.kind) + '</dt><dd><a class="tn-big tn-link" href="' + fe.href + '">' + esc(fe.title) + '</a><span class="tn-s">' + (fe.price != null && fe.price !== '' ? price(fe.price) : 'Tonight only') + (fe.sample ? ' ' + sample(true) : '') + '</span></dd></div>' : '') +
      '<div class="tn-c"><dt>Reservations</dt><dd><a class="tn-big tn-link" href="reservations.html">Reserve a table</a><span class="tn-s">Walk-ins welcome as space allows</span></dd></div>' +
      '<div class="tn-c"><dt>Find us</dt><dd><a class="tn-big tn-link" href="' + esc(s.restaurant.links.maps) + '" target="_blank" rel="noopener">Directions</a><span class="tn-s">' + esc(s.restaurant.address.area) + ', ' + esc(s.restaurant.address.city) + '</span></dd></div>' +
      '</dl>';
  }

  /* ---------- dishes ---------- */
  function plateFor(it) { return it.art && A.PLATES.indexOf(it.art) >= 0 && it.art !== 'empty' ? A.plate(it.art, { label: 'Ink drawing: ' + it.name }) : A.plate('empty', { label: 'Photo to come' }); }
  function dishVisual(s, it, o) {
    o = o || {};
    if (it.photo && JZ.photo(it.photo)) return '<div class="dv dv-photo">' + img(it.photo, { sizes: o.sizes || '(min-width: 900px) 34vw, 82vw', want: o.want || 960, alt: o.alt }) + (isStock(it.photo) ? '<span class="dv-cr">Stand-in photo</span>' : '') + '</div>';
    var c = catOf(s, it.cat);
    return '<div class="dv dv-plate"><span class="dv-jp" aria-hidden="true">' + esc(c.jp || '') + '</span>' + plateFor(it) + '<span class="dv-name" aria-hidden="true">' + esc(it.name) + '</span>' + A.seal({ cls: 'seal dv-seal' }) + '</div>';
  }
  function signature(s) {
    var ids = (s.content.signature || []).filter(function (id) { var it = JZ.findItem(s, id); return it && JZ.shown(it); });
    return ids.map(function (id, i) {
      var it = JZ.findItem(s, id), c = catOf(s, it.cat), st = JZ.itemStatus(it);
      return '<li class="sig-card' + (st === 'soldout' ? ' is-out' : '') + '" data-id="' + it.id + '">' +
        '<button class="sig-hit" type="button" aria-haspopup="dialog" aria-label="' + esc(it.name) + ': more about this dish">' + dishVisual(s, it) + '</button>' +
        '<div class="sig-cap"><p class="sig-k">' + esc(c.name) + '</p>' +
        '<h3 class="sig-name">' + esc(it.name) + '</h3><p class="sig-desc">' + esc(it.desc) + '</p>' +
        '<p class="sig-price">' + price(it.price) + (it.price2 != null ? '<span> / ' + price(it.price2) + '</span><em>nigiri / sashimi</em>' : '') + '</p>' + badges(s, it, { quiet: true }) + '</div></li>';
    }).join('');
  }
  /* the dish dialog body */
  function dishDetail(s, it) {
    var c = catOf(s, it.cat), st = JZ.itemStatus(it), hp = JZ.hhPrice(s, it);
    var add = it.price2 != null
      ? '<button class="btn btn-line" data-add="' + it.id + '" data-opt="nigiri" type="button">' + A.icon.plus + 'Nigiri · ' + price(it.price) + '</button><button class="btn btn-line" data-add="' + it.id + '" data-opt="sashimi" type="button">' + A.icon.plus + 'Sashimi · ' + price(it.price2) + '</button>'
      : '<button class="btn btn-line" data-add="' + it.id + '" type="button">' + A.icon.plus + 'Add to My Table</button>';
    return '<div class="dd-vis">' + dishVisual(s, it, { sizes: '(min-width: 900px) 50vw, 100vw', want: 1600 }) + '</div><div class="dd-body">' +
      '<p class="dd-k">' + esc(c.name) + ' <span lang="ja">' + esc(c.jp || '') + '</span></p><h2 class="dd-name" id="dd-title">' + esc(it.name) + '</h2>' +
      '<p class="dd-desc">' + esc(it.desc) + '</p>' + badges(s, it) +
      '<p class="dd-price">' + price(it.price) + (it.price2 != null ? ' <span>nigiri, two pieces</span><br>' + price(it.price2) + ' <span>sashimi, three pieces</span>' : '') + '</p>' +
      (it.addons && it.addons.length ? '<ul class="dd-add">' + it.addons.map(function (a) { return '<li>+ ' + esc(a.name) + '<span>' + price(a.price) + '</span></li>'; }).join('') + '</ul>' : '') +
      (hp != null ? '<p class="dd-hh">' + (it.cat === 'cold' ? 'On happy hour as a tasting portion' : 'Happy hour: ' + price(hp)) + '</p>' : '') +
      (st === 'soldout' ? '<p class="dd-out">Sold out tonight. Back at the next service.</p>' : '') +
      '<div class="dd-act">' + add + '<a class="btn-text" href="menu.html#' + it.cat + '">See all ' + esc(c.name.toLowerCase()) + '</a></div>' +
      (it.raw ? '<p class="dd-raw">' + esc(s.restaurant.policies.rawShort) + '</p>' : '') + '</div>';
  }

  /* ---------- happy hour (home split) ---------- */
  function hhSplit(s) {
    var hh = s.happyHour, nx = JZ.nextHH(s), today = JZ.chi(JZ.now()).ymd;
    function side(w, cls, photo) {
      var on = nx && nx.active && nx.kind === cls;
      var line = w.end === 'close' ? JZ.t12(w.start) + ' – Close' : JZ.range(w.start, w.end);
      return '<article class="hh-side hh-' + cls + (on ? ' is-on' : '') + '">' + img(photo, { cls: 'ph hh-ph', sizes: '(min-width: 900px) 50vw, 100vw', want: 1600, alt: '' }) +
        '<div class="hh-in"><p class="hh-k">' + (cls === 'first' ? 'Early evening' : 'Late evening') + '</p><h3 class="hh-name">' + esc(w.name) + '</h3><p class="hh-time">' + line + '</p>' +
        '<p class="hh-state">' + (on ? '<b>On now</b> · <span data-count="' + nx.endAt.getTime() + '" data-fmt="left">' + JZ.span(nx.ms) + ' left</span>' : (nx && nx.kind === cls ? 'Next: ' + (nx.ymd === today ? 'today' : JZ.when(nx.startAt).day) + ' at ' + JZ.t12(nx.start) : '')) + '</p></div></article>';
    }
    if (!hh.enabled) return '<p class="hh-off">Happy hour is taking a short break. Check back soon.</p>';
    return '<div class="hh-sides">' + side(hh.first, 'first', 'bar-pour') + side(hh.last, 'last', 'red-pour') + '</div>' +
      '<div class="hh-clock" aria-live="polite">' + hhClock(s) + '</div>';
  }
  function hhClock(s) {
    var nx = JZ.nextHH(s); if (!nx) return '';
    var t = nx.active ? nx.endAt : nx.startAt, p = JZ.clockParts(nx.ms);
    var lab = nx.active ? nx.name + ' ends in' : nx.name + ' begins in';
    return '<p class="clk-l">' + esc(lab) + '</p><p class="clk" data-clock="' + t.getTime() + '">' +
      (p.d ? '<span><b>' + p.d + '</b><i>day' + (p.d > 1 ? 's' : '') + '</i></span>' : '') +
      '<span><b>' + String(p.h).padStart(2, '0') + '</b><i>hr</i></span><span><b>' + String(p.m).padStart(2, '0') + '</b><i>min</i></span><span><b>' + String(p.s).padStart(2, '0') + '</b><i>sec</i></span></p>' +
      (nx.active ? '<p class="clk-sub">' + esc(nx.name) + ' is on: ' + hhSummary(s) + '</p>' : '<p class="clk-sub">' + (nx.ymd === JZ.chi(JZ.now()).ymd ? 'Today' : JZ.when(nx.startAt).day.replace(/^./, function (c) { return c.toUpperCase(); })) + ', ' + esc(nx.label) + '</p>');
  }
  function hhSummary(s) {
    var hh = s.happyHour;
    return (hh.discount ? (hh.discount === 50 ? 'half price on ' : hh.discount + '% off ') : '') + hh.kitchen.map(function (x) { return x.replace(/^All /, '').toLowerCase(); }).join(', ') + ', plus ' + hh.bar.map(function (x) { return x.replace(/^All /, '').toLowerCase(); }).join(', ');
  }
  function hhIncluded(s) {
    var hh = s.happyHour;
    return '<div class="hhi-col"><h4>At the bar</h4><ul>' + hh.bar.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="hhi-col"><h4>From the kitchen</h4><ul>' + hh.kitchen.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="hhi-col hhi-note">' + (hh.discount ? '<p class="hhi-big">' + (hh.discount === 50 ? 'Half price' : hh.discount + '% off') + '</p>' : '') + '<p>' + esc(hh.exclusions) + ' ' + esc(hh.portions) + '</p><p>' + esc(hh.where) + '</p></div>';
  }

  /* ---------- cocktails ---------- */
  function drinkVisual(d) {
    if (d.photo && JZ.photo(d.photo)) return '<div class="cx-photo">' + img(d.photo, { sizes: '(min-width: 900px) 40vw, 90vw', want: 1600 }) + (isStock(d.photo) ? '<span class="dv-cr">Stand-in photo</span>' : '') + '</div>';
    return '<div class="cx-glass" style="--liq:' + esc(d.color || '#c98a4b') + '">' + A.glass(d.glass || 'coupe', { id: d.id }) + '</div>';
  }
  function cocktailList(s, o) {
    o = o || {};
    var list = s.drinks.filter(function (d) { return (o.secs || ['cocktails']).indexOf(d.sec) >= 0 && !d.hidden && d.status !== 'hidden'; });
    if (o.featured) { var f = list.filter(function (d) { return d.featured; }); if (f.length >= 4) list = f; }
    return list.sort(function (a, b) { return a.order - b.order; });
  }
  function cocktailExplorer(s, o) {
    var list = cocktailList(s, o); if (!list.length) return '';
    var nav = list.map(function (d, i) {
      return '<li><button class="cx-n' + (i === 0 ? ' is-on' : '') + '" type="button" role="tab" aria-selected="' + (i === 0) + '" aria-controls="cx-' + d.id + '" id="cxt-' + d.id + '" data-i="' + i + '" tabindex="' + (i === 0 ? 0 : -1) + '">' +
        '<span class="cx-nn">' + esc(d.name) + '</span>' + (d.cotw ? '<span class="cx-cotw">This week' + (d.cotwSample ? ' · sample' : '') + '</span>' : '') + (d.status === 'soldout' ? '<span class="cx-cotw">Out tonight</span>' : '') + '</button></li>';
    }).join('');
    var panes = list.map(function (d, i) {
      var hh = JZ.drinkHH(s, d);
      return '<div class="cx-pane' + (i === 0 ? ' is-on' : '') + '" role="tabpanel" id="cx-' + d.id + '" aria-labelledby="cxt-' + d.id + '"' + (i === 0 ? '' : ' hidden') + '>' +
        '<div class="cx-vis">' + drinkVisual(d) + '</div><div class="cx-text"><h3 class="cx-title">' + esc(d.name) + '</h3>' +
        '<ol class="cx-ing">' + (d.ingredients || []).map(function (x) { return '<li>' + esc(String(x).charAt(0).toUpperCase() + String(x).slice(1)) + '</li>'; }).join('') + '</ol>' +
        (d.note ? '<p class="cx-note">' + esc(d.note) + '</p>' : '') +
        '<p class="cx-price">' + price(d.prices[0]) + (hh ? '<span class="tag tag-hh">On happy hour</span>' : '') + '</p></div></div>';
    }).join('');
    return '<ul class="cx-nav" role="tablist" aria-label="Cocktails">' + nav + '</ul><div class="cx-stage">' + panes + '</div>';
  }
  function drinkList(s, sec) {
    var S = s.drinkSections.filter(function (x) { return x.id === sec; })[0]; if (!S) return '';
    var list = s.drinks.filter(function (d) { return d.sec === sec && !d.hidden && d.status !== 'hidden'; }).sort(function (a, b) { return a.order - b.order; });
    var cols = S.cols || [];
    return '<div class="dl-head"><h3 class="dl-title">' + esc(S.name) + '</h3><span class="dl-jp" lang="ja">' + esc(S.jp || '') + '</span>' + (cols.length ? '<span class="dl-cols">' + cols.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</span>' : '') + '</div>' +
      '<ul class="dl">' + list.map(function (d) {
        var hh = JZ.drinkHH(s, d);
        return '<li class="dl-row' + (d.status === 'soldout' ? ' is-out' : '') + '" id="' + d.id + '"><div class="dl-name">' + esc(d.name) + (d.desc && !cols.length ? '<span class="dl-desc">' + esc(d.desc) + '</span>' : '') +
          (hh ? '<span class="tag tag-hh">Happy hour</span>' : '') + (d.cotw ? '<span class="tag tag-pick">Cocktail of the week' + (d.cotwSample ? '<em class="smp"> · sample</em>' : '') + '</span>' : '') + (d.status === 'soldout' ? '<span class="tag tag-out">Out tonight</span>' : '') + '</div>' +
          '<div class="dl-p' + (cols.length ? ' dl-p' + cols.length : '') + '">' + (cols.length ? d.prices.map(function (p) { return '<span>' + (p == null ? '<i aria-label="not offered">–</i>' : price(p)) + '</span>'; }).join('') : '<span>' + price(d.prices[0]) + '</span>') + '</div></li>';
      }).join('') + '</ul>';
  }

  /* ---------- the menu ---------- */
  function menuItem(s, it) {
    var st = JZ.itemStatus(it), hp = JZ.hhPrice(s, it);
    var flags = [it.v ? 'v' : '', it.gf ? 'gf' : '', it.featured ? 'feat' : '', it.staffPick ? 'pick' : '', hp != null ? 'hh' : '', it.raw ? 'raw' : ''].filter(Boolean).join(' ');
    var pr = it.price2 != null ? '<span class="mi-p2"><span>' + price(it.price) + '</span><span>' + price(it.price2) + '</span></span>' : price(it.price);
    return '<li class="mi' + (st === 'soldout' ? ' is-out' : '') + (st === 'limited' ? ' is-limited' : '') + '" id="' + it.id + '" data-flags="' + flags + '" data-name="' + esc((it.name + ' ' + it.desc + ' ' + (it.addons || []).map(function (a) { return a.name; }).join(' ')).toLowerCase()) + '">' +
      '<div class="mi-row"><button class="mi-open" type="button" aria-expanded="false" aria-controls="' + it.id + '-more"><span class="mi-name">' + esc(it.name) + (it.raw ? '<sup class="mi-star" aria-label="raw">*</sup>' : '') + '</span>' +
      (it.jp ? '<span class="mi-jp" lang="ja">' + esc(it.jp) + '</span>' : '') + '</button><span class="mi-price">' + pr + '</span>' +
      '<button class="mi-add" type="button" data-add="' + it.id + '"' + (it.price2 != null ? ' data-opt="nigiri"' : '') + ' aria-label="Save ' + esc(it.name) + ' to My Table">' + A.icon.plus + '</button></div>' +
      '<p class="mi-desc">' + esc(it.desc) + '</p>' + badges(s, it) +
      (it.featured ? '<span class="mi-sig">Signature</span>' : '') +
      '<div class="mi-more" id="' + it.id + '-more" hidden>' + (it.photo && JZ.photo(it.photo) ? '<div class="mi-ph">' + img(it.photo, { sizes: '(min-width: 900px) 30vw, 90vw', want: 960 }) + (isStock(it.photo) ? '<span class="dv-cr">Stand-in photo</span>' : '') + '</div>' : '') +
      '<div class="mi-mtext">' + (it.addons && it.addons.length ? '<ul class="mi-addons">' + it.addons.map(function (a) { return '<li>+ ' + esc(a.name) + ' <span>' + price(a.price) + '</span></li>'; }).join('') + '</ul>' : '') +
      (hp != null ? '<p class="mi-hh">' + (it.cat === 'cold' ? 'On happy hour as a tasting portion' : 'Happy hour ' + price(hp)) + '</p>' : '') +
      (it.raw ? '<p class="mi-raw">Served raw. ' + esc(s.restaurant.policies.rawShort) + '</p>' : '') +
      (it.price2 != null ? '<p class="mi-btns"><button class="btn btn-line btn-s" data-add="' + it.id + '" data-opt="nigiri" type="button">Save nigiri · ' + price(it.price) + '</button><button class="btn btn-line btn-s" data-add="' + it.id + '" data-opt="sashimi" type="button">Save sashimi · ' + price(it.price2) + '</button></p>'
        : '<p class="mi-btns"><button class="btn btn-line btn-s" data-add="' + it.id + '" type="button">Save to My Table · ' + price(it.price) + '</button></p>') +
      (st === 'soldout' ? '<p class="mi-outnote">Sold out tonight. Back at the next service.</p>' : '') + '</div></div></li>';
  }
  function menu(s) {
    return s.categories.map(function (c) {
      var list = JZ.itemsIn(s, c.id); if (!list.length) return '';
      var note = c.id === 'handrolls' ? s.notes.handrolls : c.id === 'nigiri' ? s.notes.nigiri : '';
      return '<section class="mc" id="' + c.id + '" aria-labelledby="h-' + c.id + '"><header class="mc-head"><span class="mc-jp" lang="ja" aria-hidden="true">' + esc(c.jp) + '</span>' +
        '<h2 class="mc-title" id="h-' + c.id + '">' + esc(c.name) + '</h2><p class="mc-blurb">' + esc(c.id === 'nigiri' ? 'From the sushi bar.' : c.blurb) + '</p>' + (note ? '<p class="mc-note">' + esc(note) + '</p>' : '') +
        '</header><div class="mc-body">' + (c.id === 'nigiri' ? '<p class="mn-nigiri-head" aria-hidden="true"><span></span><span><span>Nigiri</span><span>Sashimi</span></span><span></span></p>' : '') +
        '<ul class="mc-list' + (c.id === 'nigiri' ? ' mc-nigiri' : '') + '">' + list.map(function (it) { return menuItem(s, it); }).join('') + '</ul></div></section>';
    }).join('');
  }
  function handrollList(s) {
    return '<ul class="hrl">' + JZ.itemsIn(s, 'handrolls').map(function (it, i) {
      var hp = JZ.hhPrice(s, it), st = JZ.itemStatus(it);
      return '<li class="hrl-i' + (st === 'soldout' ? ' is-out' : '') + '" id="hr-' + it.id + '"><span class="hrl-n">' + String(i + 1).padStart(2, '0') + '</span><div class="hrl-t"><h3>' + esc(it.name) + '</h3><p>' + esc(it.desc) + '</p>' + badges(s, it, { quiet: true }) + '</div>' +
        '<p class="hrl-p">' + price(it.price) + (hp != null ? '<span>' + price(hp) + ' at happy hour</span>' : '') + '</p>' +
        '<button class="mi-add" type="button" data-add="' + it.id + '" aria-label="Save ' + esc(it.name) + ' hand roll to My Table">' + A.icon.plus + '</button></li>';
    }).join('') + '</ul>';
  }

  /* ---------- specials ---------- */
  function specials(s) {
    var list = JZ.activeSpecials(s); if (!list.length) return '';
    return '<div class="spx-head"><h2 class="spx-title">Tonight’s specials</h2><p class="spx-sub">Changed at the pass, updated here the moment they do.</p></div><ul class="spx">' + list.map(function (x) {
      var exp = x.expires ? 'Until ' + JZ.t12(JZ.chi(new Date(x.expires)).hm) : '';
      return '<li class="spx-i">' + (x.photo && JZ.photo(x.photo) ? '<div class="spx-ph">' + img(x.photo, { sizes: '(min-width:900px) 22vw, 70vw', want: 960 }) + '</div>' : '<div class="spx-ph spx-ink">' + A.seal({ cls: 'seal' }) + '</div>') +
        '<div class="spx-t"><p class="spx-k">' + esc(x.kind) + ' ' + sample(x.sample) + '</p><h3>' + esc(x.title) + '</h3><p>' + esc(x.desc) + '</p>' +
        '<p class="spx-m">' + (x.price != null ? '<b>' + price(x.price) + '</b>' : '') + (x.qty ? '<span>' + x.qty + ' left tonight</span>' : '') + (exp ? '<span>' + exp + '</span>' : '') + '</p></div></li>';
    }).join('') + '</ul>';
  }

  /* ---------- hours ---------- */
  function hoursTable(s, o) {
    o = o || {}; var t = JZ.chi(JZ.now()), rows = '';
    var order = [0, 1, 2, 3, 4, 5, 6];
    /* group identical consecutive days like their sign: Sun – Wed, Thu – Sat */
    var groups = [];
    order.forEach(function (dw) { var h = s.hours[dw], k = h.closed ? 'closed' : h.open + '-' + h.close, g = groups[groups.length - 1]; if (g && g.k === k) g.to = dw; else groups.push({ k: k, from: dw, to: dw, h: h }); });
    if (o.byDay) groups = order.map(function (dw) { return { from: dw, to: dw, h: s.hours[dw] }; });
    rows = groups.map(function (g) {
      var on = t.dow >= g.from && t.dow <= g.to;
      return '<tr' + (on ? ' class="is-today"' : '') + '><th scope="row">' + JZ.DOW3[g.from] + (g.to !== g.from ? ' – ' + JZ.DOW3[g.to] : '') + (on ? '<span class="today-dot" aria-label="today"></span>' : '') + '</th><td>' + (g.h.closed ? 'Closed' : JZ.range(g.h.open, g.h.close)) + '</td></tr>';
    }).join('');
    var ex = (s.exceptions || []).filter(function (x) { return x.date >= t.ymd && x.date <= JZ.addDays(t.ymd, 30); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var exr = ex.map(function (x) { return '<tr class="is-ex"><th scope="row">' + JZ.dShort(x.date) + '</th><td>' + (x.type === 'closed' ? 'Closed' : x.type === 'early' ? 'Until ' + JZ.t12(x.close) : JZ.range(x.open, x.close)) + (x.label ? '<span>' + esc(x.label) + '</span>' : '') + '</td></tr>'; }).join('');
    return '<table class="hours"><caption class="sr">Opening hours</caption><tbody>' + rows + '</tbody>' + (exr ? '<tbody class="hours-ex"><tr><th colspan="2" scope="rowgroup">Coming up</th></tr>' + exr + '</tbody>' : '') + '</table>';
  }
  function hhTimes(s) {
    var hh = s.happyHour; if (!hh.enabled) return '<p>Happy hour is paused.</p>';
    return '<p class="hht"><span>' + esc(hh.first.name) + '</span>' + JZ.range(hh.first.start, hh.first.end) + '</p><p class="hht"><span>' + esc(hh.last.name) + '</span>' + JZ.range(hh.last.start, hh.last.end) + '</p>';
  }

  /* ---------- gallery + instagram ---------- */
  function mosaic(s) {
    var g = (s.content.gallery || []).slice(0, 6);
    return g.map(function (x, i) { return '<figure class="mo mo-' + (i + 1) + '"><button class="mo-hit" type="button" data-lb="' + i + '" aria-label="Open photo: ' + esc(x.caption) + '">' + img(x.photo, { sizes: i === 0 ? '(min-width:900px) 60vw, 100vw' : '(min-width:900px) 30vw, 50vw', want: i === 0 ? 1600 : 960 }) + '</button><figcaption>' + esc(x.caption) + (isStock(x.photo) ? ' <span class="cr">Stand-in</span>' : '') + '</figcaption></figure>'; }).join('');
  }
  function galleryGrid(s, group) {
    return (s.content.gallery || []).map(function (x, i) {
      if (group && group !== 'All' && x.group !== group) return '';
      return '<figure class="gg" data-group="' + esc(x.group) + '"><button class="mo-hit" type="button" data-lb="' + i + '" aria-label="Open photo: ' + esc(x.caption) + '">' + img(x.photo, { sizes: '(min-width:900px) 33vw, 50vw', want: 960 }) + '</button><figcaption>' + esc(x.caption) + '<span class="cr">' + credit(x.photo) + '</span></figcaption></figure>';
    }).join('');
  }
  function instagram(s) {
    var L = s.restaurant.links;
    return (s.content.instagram || []).map(function (x, i) { return '<li class="ig-i ig-' + (i % 4) + '"><a href="' + esc(L.instagram) + '" target="_blank" rel="noopener" aria-label="' + esc(x.caption) + ', on Instagram">' + img(x.photo, { sizes: '(min-width:900px) 18vw, 44vw', want: 560, alt: x.caption }) + (isStock(x.photo) ? '<span class="dv-cr">Stand-in</span>' : '') + '</a></li>'; }).join('');
  }

  /* ---------- hero ---------- */
  function heroSlides(s) {
    return (s.content.hero.slides || []).map(function (x, i) {
      return '<figure class="hs' + (i === 0 ? ' is-on' : '') + '" data-i="' + i + '">' + img(x.photo, { cls: 'ph hs-ph', eager: i === 0, sizes: '100vw', want: 2400, alt: i === 0 ? JZ.photo(x.photo) && JZ.photo(x.photo).alt : '' }) + '</figure>';
    }).join('');
  }
  function heroIndex(s) {
    var sl = s.content.hero.slides || [];
    return '<ol class="hx">' + sl.map(function (x, i) { return '<li' + (i === 0 ? ' class="is-on"' : '') + '><button type="button" data-go="' + i + '" aria-label="Show photo ' + (i + 1) + ': ' + esc(x.caption) + '"><span>' + String(i + 1).padStart(2, '0') + '</span><i></i></button></li>'; }).join('') + '</ol>' +
      '<p class="hx-cap" aria-live="polite">' + esc(sl[0] ? sl[0].caption : '') + (sl[0] && isStock(sl[0].photo) ? '<span class="cr">Stand-in photo</span>' : '') + '</p>';
  }

  /* ---------- tuna cuts (Hand Roll Bar page) ---------- */
  var CUTS = {
    akami: { jp: '赤身', name: 'Akami', line: 'The lean, deep-red meat of the loin, from the back and along the spine.', body: 'Clean, savoury and iron-rich. The cut most people picture when they think of tuna.' },
    toro: { jp: 'トロ', name: 'Toro', line: 'Fattier meat from the belly, behind the richest cut.', body: 'Softer and sweeter than akami, with visible marbling. Chopped, it becomes negitoro.' },
    otoro: { jp: '大トロ', name: 'O-Toro', line: 'The fattiest bluefin: the lower belly toward the head.', body: 'Pale, heavily marbled and almost melting. Each fish yields very little of it.' },
    kama: { jp: 'カマ', name: 'Kama', line: 'The collar, just behind the gills.', body: 'A rich cut prized for grilling. At Jinsei the collar on the menu is yellowtail, salt-grilled as Hamachi Kama.' }
  };
  function cutPanel(s, cut) {
    var c = CUTS[cut]; if (!c) return '';
    var items = s.items.filter(function (it) { return it.cut === cut && JZ.shown(it); });
    if (cut === 'kama') items = s.items.filter(function (it) { return it.id === 'hot-hamachi-kama'; });
    return '<p class="cut-jp" lang="ja">' + c.jp + '</p><h3 class="cut-name">' + c.name + '</h3><p class="cut-line">' + c.line + '</p><p class="cut-body">' + c.body + '</p>' +
      (items.length ? '<ul class="cut-items">' + items.map(function (it) { return '<li><a href="menu.html#' + it.id + '">' + esc(catOf(s, it.cat).name) + ': <b>' + esc(it.name) + '</b></a><span>' + price(it.price) + (it.price2 != null ? ' / ' + price(it.price2) : '') + '</span></li>'; }).join('') + '</ul>' : '');
  }

  /* ---------- the week of happy hours (Happy Hour page) ---------- */
  function hhWeek(s) {
    var t = JZ.chi(JZ.now()).ymd, out = '';
    for (var i = 0; i < 7; i++) {
      var d = JZ.addDays(t, i), info = JZ.dayInfo(s, d), ws = JZ.hhWindows(s, d);
      out += '<li class="wk-i' + (i === 0 ? ' is-today' : '') + '"><p class="wk-d"><b>' + (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : JZ.DOW[info.dow]) + '</b><span>' + JZ.dMD(d) + '</span></p>' +
        (info.closed ? '<p class="wk-x">Closed' + (info.note ? ' · ' + esc(info.note) : '') + '</p>' : ws.length ? ws.map(function (w) { return '<p class="wk-w wk-' + w.kind + '"><span>' + esc(w.name) + '</span>' + w.label + (w.sample ? ' ' + sample(true) : '') + '</p>'; }).join('') : '<p class="wk-x">No happy hour' + ((s.happyHour.off || []).indexOf(d) >= 0 ? ' today' : '') + '</p>') + '</li>';
    }
    return out;
  }
  function hhKitchen(s) {
    var hh = s.happyHour;
    return hh.categories.map(function (cid) {
      var c = catOf(s, cid), list = JZ.itemsIn(s, cid).filter(function (it) { return JZ.hhEligible(s, it); });
      return '<section class="hhk"><h3>' + esc(c.name) + ' <span lang="ja">' + esc(c.jp) + '</span></h3><ul>' + list.map(function (it) {
        var hp = JZ.hhPrice(s, it), st = JZ.itemStatus(it);
        return '<li' + (st === 'soldout' ? ' class="is-out"' : '') + '><span class="hhk-n">' + esc(it.name) + (it.raw ? '<sup>*</sup>' : '') + '</span><span class="hhk-p"><s>' + price(it.price) + '</s>' + (cid === 'cold' ? '<b>tasting</b>' : '<b>' + price(hp) + '</b>') + '</span></li>';
      }).join('') + '</ul></section>';
    }).join('');
  }

  /* the drinks that are on happy hour, by section */
  function hhBar(s) {
    var secs = s.drinkSections.filter(function (S) { return s.drinks.some(function (d) { return d.sec === S.id && !d.hidden && d.status !== 'hidden' && JZ.drinkHH(s, d); }); });
    return secs.map(function (S) {
      var list = s.drinks.filter(function (d) { return d.sec === S.id && !d.hidden && d.status !== 'hidden' && JZ.drinkHH(s, d); }).sort(function (a, b) { return a.order - b.order; });
      return '<section class="hhk"><h3>' + esc(S.id === 'cocktails' ? 'Cocktails of the week' : S.name) + ' <span lang="ja">' + esc(S.jp || '') + '</span></h3><ul>' + list.map(function (d) {
        return '<li' + (d.status === 'soldout' ? ' class="is-out"' : '') + '><span class="hhk-n">' + esc(d.name) + (d.cotwSample ? ' ' + sample(true) : '') + '</span><span class="hhk-p">' + (d.prices[0] != null ? '<s>' + price(d.prices[0]) + '</s>' : '') + '<b>' + (S.cols && S.cols.length ? 'by the ' + S.cols[0].toLowerCase() : 'on') + '</b></span></li>';
      }).join('') + '</ul></section>';
    }).join('');
  }
  /* editable headline couplets: first half roman, second half italic */
  function couplet(text, tag, cls) {
    var w = String(text || '').trim().split(/\s+/), cut = Math.ceil(w.length / 2);
    var i = w.indexOf('at'); if (i > 0 && i < w.length - 1 && w.length <= 6) cut = i;
    var a = w.slice(0, cut).join(' '), b = w.slice(cut).join(' ');
    return '<' + tag + ' class="' + cls + '"><span class="ln"><span>' + esc(a) + '</span></span>' + (b ? '<span class="ln it"><span>' + esc(b) + '</span></span>' : '') + '</' + tag + '>';
  }
  function heroText(s) {
    var h = s.content.hero;
    return couplet(h.headline, 'h1', 'dsp hero-h') + '<p class="hero-sub">' + esc(h.sub) + '</p>';
  }
  function retText(s) {
    var t = s.content.returnTitle || [];
    return '<h2 class="dsp ret-title"><span class="ln">' + esc(t[0] || '') + '</span><span class="ln it">' + esc(t[1] || '') + '</span></h2><p class="ret-body">' + esc(s.content.returnBody) + '</p>';
  }
  function storyIntro(s) { return esc(s.content.storyIntro); }

  /* every live region on every page, by name; the build pre-renders them and site.js keeps them current */
  var regions = {
    announce: announce, status: statusPill, tonight: tonight, signature: signature,
    hhSplit: hhSplit, hhClock: hhClock, hhIncluded: hhIncluded, hhWeek: hhWeek, hhKitchen: hhKitchen, hhBar: hhBar, hhTimes: hhTimes,
    cocktails: function (s) { return cocktailExplorer(s, { featured: true }); },
    cocktailsAll: function (s) { return cocktailExplorer(s, {}); },
    drinks: function (s, arg) { return drinkList(s, arg); },
    menu: menu, handrolls: handrollList, specials: specials,
    hours: function (s) { return hoursTable(s); }, hoursByDay: function (s) { return hoursTable(s, { byDay: true }); },
    mosaic: mosaic, gallery: function (s) { return galleryGrid(s); }, instagram: instagram,
    hhLine: function (s) { var hh = s.happyHour; return hh.enabled ? esc(hhSummary(s).replace(/^./, function (c) { return c.toUpperCase(); }) + '. ' + hh.exclusions + ' ' + hh.portions) : 'Happy hour is paused for now.'; },
    policy: function (s, k) { return esc((s.restaurant.policies || {})[k] || ''); },
    heroSlides: heroSlides, heroIndex: heroIndex, heroText: heroText, retText: retText, storyIntro: storyIntro,
    cut: function (s, arg) { return cutPanel(s, arg || 'akami'); }
  };
  /* countdown text changes every second; compare regions without it */
  function norm(h) { return String(h).replace(/(data-count="\d+"[^>]*>)[^<]*/g, '$1').replace(/(data-clock="\d+"[^>]*>)[\s\S]*?<\/p>/g, '$1</p>'); }
  function hash(h) { h = norm(h); var x = 5381; for (var i = 0; i < h.length; i++) x = ((x << 5) + x + h.charCodeAt(i)) | 0; return (x >>> 0).toString(36); }

  var api = { regions: regions, norm: norm, hash: hash, couplet: couplet, hhBar: hhBar, img: img, credit: credit, isStock: isStock, price: price, badges: badges, sample: sample, announce: announce, statusPill: statusPill, tonight: tonight, signature: signature, dishDetail: dishDetail, dishVisual: dishVisual,
    hhSplit: hhSplit, hhClock: hhClock, hhSummary: hhSummary, hhIncluded: hhIncluded, hhWeek: hhWeek, hhKitchen: hhKitchen, hhTimes: hhTimes,
    cocktailExplorer: cocktailExplorer, drinkList: drinkList, menu: menu, menuItem: menuItem, handrollList: handrollList, specials: specials,
    hoursTable: hoursTable, mosaic: mosaic, galleryGrid: galleryGrid, instagram: instagram, heroSlides: heroSlides, heroIndex: heroIndex, cutPanel: cutPanel, CUTS: CUTS };
  root.JV = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
