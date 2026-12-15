/* Collection page: multi-select filters, size availability, in-stock toggle, sorting, URL-synced. */
(function () {
  'use strict';
  var LP = window.LP, esc = LP.esc, qs = LP.qs, qsa = LP.qsa;
  var ARR = ['age', 's', 'c', 'b', 'col', 'o'], PAGE = 24, shown = PAGE;
  var SW = { pink: '#E7A1AE', blue: '#8FB1DA', navy: '#2B3F66', red: '#C8393F', green: '#6F9A54', white: '#ffffff', yellow: '#EBCB5A', purple: '#B49AD0', neutral: '#C7A77E', grey: '#9AA3AD' };
  var q = LP.params(), F = { g: q.g || '', pmin: q.pmin || '', pmax: q.pmax || '', stock: q.stock === '0' ? 0 : 1, sale: q.sale || '', 'new': q['new'] ? 1 : 0, best: q.best ? 1 : 0, fam: q.fam || '', sm: q.sm ? 1 : 0, q: q.q || '', sort: q.sort || (q.best ? 'best' : q['new'] ? 'new' : 'feat') };
  ARR.forEach(function (k) { F[k] = q[k] ? q[k].split(',').filter(Boolean) : []; });
  var kidOff = q.kid === '0';
  var brandBySlug = {}; LP.M.brands.forEach(function (b) { brandBySlug[LP.slug(b)] = b; });

  function eff() {
    // the filter actually applied: the shopper's own choices, else the active child's sizes
    var f = JSON.parse(JSON.stringify(F)), k = kidOff ? null : LP.kids.active();
    f.kid = null;
    if (k && !F.s.length && !F.age.length && !/^(shoes|bows|books|accessories)$/.test(F.c.join(''))) { f.s = k.sizes.slice(); if (!F.g && k.g) f.g = k.g; f.kid = k; }
    if (!f.stock) delete f.stock;
    return f;
  }
  function sync() {
    var p = new URLSearchParams();
    if (F.g) p.set('g', F.g);
    ARR.forEach(function (k) { if (F[k].length) p.set(k, F[k].join(',')); });
    ['pmin', 'pmax', 'sale', 'fam', 'q'].forEach(function (k) { if (F[k]) p.set(k, F[k]); });
    if (F['new']) p.set('new', 1); if (F.best) p.set('best', 1); if (F.sm) p.set('sm', 1);
    if (!F.stock) p.set('stock', 0);
    if (F.sort !== 'feat') p.set('sort', F.sort);
    if (kidOff) p.set('kid', 0);
    if (q.preview) p.set('preview', q.preview);
    var s = p.toString().replace(/%2C/g, ',');
    history.replaceState(null, '', 'shop.html' + (s ? '?' + s : ''));
  }
  function without(f, key) { var c = JSON.parse(JSON.stringify(f)); if (ARR.indexOf(key) > -1) c[key] = []; else c[key] = ''; if (key === 's') c.age = []; if (key === 'price') { c.pmin = ''; c.pmax = ''; } return c; }
  function count(base, test) { var n = 0; for (var i = 0; i < base.length; i++) if (test(base[i])) n++; return n; }

  function title(f) {
    var base;
    if (F.q) base = 'Results for “' + F.q + '”';
    else if (F.fam && LP.M.fams[F.fam - 1]) base = LP.M.fams[F.fam - 1][0];
    else if (F.o.length === 1) base = LP.OCC.filter(function (o) { return o.key === F.o[0]; })[0].label;
    else if (F.o.length > 1 && F.o.indexOf('heirloom') > -1) base = 'Special occasions';
    else if (F.c.length === 1) base = LP.CAT[F.c[0]];
    else if (F.c.join() === 'bows,accessories') base = 'Accessories';
    else if (F['new']) base = 'New arrivals';
    else if (F.best) base = 'Best sellers';
    else if (F.sale) base = F.sale === '1' ? 'Sale' : F.sale + '% off';
    else if (F.sm) base = 'Smocked styles';
    else if (F.b.length === 1 && brandBySlug[F.b[0]]) base = brandBySlug[F.b[0]];
    else if (F.age.length === 1) base = { nb: 'Preemie & newborn', infant: 'Infant', toddler: 'Toddler', child: 'Children', youth: 'Youth, sizes 7 to 16' }[F.age[0]];
    else if (F.age.join() === 'nb,infant') base = 'Baby';
    else base = '';
    var g = F.g === 'girl' ? 'Girls' : F.g === 'boy' ? 'Boys' : '';
    if (!base) return g || 'Shop all';
    return g ? g + '’ ' + base.charAt(0).toLowerCase() + base.slice(1) : base;
  }

  function group(label, body, open, n) {
    return '<details class="acc fgroup"' + (open ? ' open' : '') + '><summary>' + label + (n ? ' <span class="fcount">' + n + '</span>' : '') + LP.IC.down + '</summary><div class="acc-in">' + body + '</div></details>';
  }
  function chip(key, val, label, on, n, extra) {
    return '<button type="button" class="chip' + (extra || '') + '" data-f="' + key + '" data-v="' + esc(val) + '" aria-pressed="' + !!on + '"' + (n === 0 && !on ? ' disabled' : '') + '>' + label + (n != null ? ' <small>' + n + '</small>' : '') + '</button>';
  }
  function renderFilters(f) {
    var keysSel = LP.sizeKeysFor({ s: f.s, age: [] });
    // sizes (counts ignore the size facet itself)
    var baseS = LP.filter(without(f, 's')), stock = !!f.stock;
    var sizeHtml = LP.GROUPS.map(function (g) {
      var chips = LP.LAD.filter(function (l) { return l.group === g[0]; }).map(function (l) {
        var n = count(baseS, function (p) { return LP.fits(p, [l.key], stock).length; });
        if (!n && keysSel.indexOf(l.key) < 0) return '';
        return chip('s', l.key, esc(l.label), F.s.indexOf(l.key) > -1 || (f.kid && f.s.indexOf(l.key) > -1), null);
      }).join('');
      if (!chips) return '';
      var on = F.age.indexOf(g[0]) > -1;
      return '<div class="fsize"><button type="button" class="fsize-all' + (on ? ' is-on' : '') + '" data-f="age" data-v="' + g[0] + '" aria-pressed="' + on + '">' + esc(g[1]) + '</button><div class="chips">' + chips + '</div></div>';
    }).join('');
    var baseG = LP.filter(without(f, 'g'));
    var gHtml = '<div class="chips">' + chip('g', 'girl', 'Girls', f.g === 'girl', count(baseG, function (p) { return p.g !== 'b'; })) + chip('g', 'boy', 'Boys', f.g === 'boy', count(baseG, function (p) { return p.g !== 'g'; })) + '</div>';
    var baseC = LP.filter(without(f, 'c')), cc = {}; baseC.forEach(function (p) { cc[p.k] = (cc[p.k] || 0) + 1; });
    var cHtml = '<div class="flist">' + LP.M.cats.filter(function (c) { return c[0] !== 'giftcard' && (cc[c[0]] || F.c.indexOf(c[0]) > -1); }).map(function (c) { return check('c', c[0], c[1], F.c.indexOf(c[0]) > -1, cc[c[0]] || 0); }).join('') + '</div>';
    var baseB = LP.filter(without(f, 'b')), bc = {}; baseB.forEach(function (p) { bc[p.brand] = (bc[p.brand] || 0) + 1; });
    var brands = Object.keys(bc).sort(function (a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); });
    var bHtml = '<input class="input fsearch" type="search" placeholder="Find a brand" aria-label="Find a brand" data-brand-search><div class="flist flist-scroll" data-brand-list>' + brands.map(function (b) { return check('b', LP.slug(b), esc(b), F.b.indexOf(LP.slug(b)) > -1, bc[b]); }).join('') + '</div>';
    var baseCol = LP.filter(without(f, 'col')), colc = {}; baseCol.forEach(function (p) { p.cl.forEach(function (c) { colc[LP.COL[c].key] = (colc[LP.COL[c].key] || 0) + 1; }); });
    var colHtml = '<div class="chips">' + LP.COL.filter(function (c) { return colc[c.key]; }).map(function (c) { return '<button type="button" class="chip swatch" data-f="col" data-v="' + c.key + '" aria-pressed="' + (F.col.indexOf(c.key) > -1) + '"><i style="background:' + SW[c.key] + '"></i>' + esc(c.label) + '</button>'; }).join('') + '</div><p class="hint">Read from product names, so a few pieces may be missing.</p>';
    var PR = [['', '25', 'Under $25'], ['25', '50', '$25 to $50'], ['50', '75', '$50 to $75'], ['75', '', '$75 and up']];
    var pHtml = '<div class="chips">' + PR.map(function (r) { var on = F.pmin === r[0] && F.pmax === r[1]; return '<button type="button" class="chip" data-price="' + r[0] + '-' + r[1] + '" aria-pressed="' + on + '">' + r[2] + '</button>'; }).join('') + '</div>' +
      '<div class="frange"><label>From<input class="input" type="number" inputmode="numeric" min="0" step="1" placeholder="$0" value="' + esc(F.pmin) + '" data-pmin></label><label>To<input class="input" type="number" inputmode="numeric" min="0" step="1" placeholder="$275" value="' + esc(F.pmax) + '" data-pmax></label></div>';
    var baseO = LP.filter(without(f, 'o')), oc = {}; baseO.forEach(function (p) { p.o.forEach(function (o) { oc[LP.OCC[o].key] = (oc[LP.OCC[o].key] || 0) + 1; }); });
    var oHtml = '<div class="flist">' + LP.OCC.filter(function (o) { return oc[o.key] || F.o.indexOf(o.key) > -1; }).map(function (o) { return check('o', o.key, esc(o.label), F.o.indexOf(o.key) > -1, oc[o.key] || 0); }).join('') + '</div>';
    var baseSale = LP.filter(without(f, 'sale')), sc = { 25: 0, 30: 0, 40: 0 }, sAll = 0; baseSale.forEach(function (p) { if (p.c) { sAll++; var d = LP.pct(p); if (sc[d] != null) sc[d]++; } });
    var sHtml = '<div class="chips">' + chip('sale', '1', 'All sale', F.sale === '1', sAll) + chip('sale', '25', '25% off', F.sale === '25', sc[25]) + chip('sale', '30', '30% off', F.sale === '30', sc[30]) + chip('sale', '40', '40% off', F.sale === '40', sc[40]) + '</div><p class="hint">40% off and more is final sale.</p>' +
      '<div class="chips" style="margin-top:10px">' + chip('new', '1', 'New arrivals', F['new'], null) + chip('sm', '1', 'Smocked', F.sm, null) + '</div>';
    var html = group('Size', sizeHtml + '<p class="hint"><button type="button" class="linkbtn" data-open="size-guide">Size guide</button> · <button type="button" class="linkbtn" data-open="kid-sheet">Save my child\'s size</button></p>', true, F.s.length + F.age.length) +
      group('Shopping for', gHtml, true) +
      group('Category', cHtml, true, F.c.length) +
      group('Brand', bHtml, F.b.length > 0, F.b.length) +
      group('Color', colHtml, F.col.length > 0, F.col.length) +
      group('Price', pHtml, !!(F.pmin || F.pmax)) +
      group('Occasion and season', oHtml, F.o.length > 0, F.o.length) +
      group('Sale and more', sHtml, !!(F.sale || F['new'] || F.sm));
    qsa('[data-filters]').forEach(function (el) {
      var open = {}; qsa('.fgroup', el).forEach(function (d, i) { open[i] = d.open; });
      var had = el.children.length, sc2 = qs('[data-brand-list]', el), st = sc2 ? sc2.scrollTop : 0;
      el.innerHTML = html;
      if (had) qsa('.fgroup', el).forEach(function (d, i) { if (open[i] != null) d.open = open[i]; });
      var nl = qs('[data-brand-list]', el); if (nl) nl.scrollTop = st;
    });
  }
  function check(key, val, label, on, n) {
    return '<button type="button" class="fcheck" role="checkbox" aria-checked="' + !!on + '" data-f="' + key + '" data-v="' + esc(val) + '"><i>' + LP.IC.check + '</i><span>' + label + '</span><small>' + n + '</small></button>';
  }
  function activeChips(f) {
    var a = [];
    function add(label, key, val) { a.push('<button type="button" class="chip chip-x" data-rm="' + key + '" data-v="' + esc(val == null ? '' : val) + '" aria-label="Remove filter: ' + esc(label) + '">' + esc(label) + LP.IC.x + '</button>'); }
    if (f.kid) add(f.kid.name + '’s size: ' + LP.kids.sizeText(f.kid), 'kid');
    if (F.q) add('“' + F.q + '”', 'q');
    if (F.g) add(F.g === 'girl' ? 'Girls' : 'Boys', 'g');
    F.age.forEach(function (g) { add(LP.GROUPS.filter(function (x) { return x[0] === g; })[0][1], 'age', g); });
    F.s.forEach(function (s) { add('Size ' + LP.LKEY[s].label, 's', s); });
    F.c.forEach(function (c) { add(LP.CAT[c], 'c', c); });
    F.b.forEach(function (b) { add(brandBySlug[b] || b, 'b', b); });
    F.col.forEach(function (c) { add(LP.COL.filter(function (x) { return x.key === c; })[0].label, 'col', c); });
    F.o.forEach(function (o) { add(LP.OCC.filter(function (x) { return x.key === o; })[0].label, 'o', o); });
    if (F.pmin || F.pmax) add(F.pmin && F.pmax ? '$' + F.pmin + ' to $' + F.pmax : F.pmin ? '$' + F.pmin + ' and up' : 'Under $' + F.pmax, 'price');
    if (F.sale) add(F.sale === '1' ? 'On sale' : F.sale + '% off', 'sale');
    if (F['new']) add('New arrivals', 'new');
    if (F.best) add('Best sellers', 'best');
    if (F.sm) add('Smocked', 'sm');
    if (F.fam && LP.M.fams[F.fam - 1]) add(LP.M.fams[F.fam - 1][0] + ' print', 'fam');
    if (a.length > 1) a.push('<button type="button" class="linkbtn" data-clear>Clear all</button>');
    return a.join('');
  }

  var results = [];
  function render(keepShown) {
    var f = eff();
    LP.ctxSizes = f.s.length ? f.s : null;
    results = LP.sortList(LP.filter(f), F.sort);
    if (!keepShown) shown = PAGE;
    var t = title(f);
    qs('[data-shop-title]').textContent = t; qs('[data-shop-crumb]').textContent = t; document.title = t + ' | The Lili Pad';
    var sizeTxt = f.s.length ? f.s.map(function (s) { return LP.SHORT[s] || LP.LKEY[s].label; }).join(', ') : '';
    qs('[data-shop-sub]').textContent = f.kid ? 'Showing what is in stock in ' + LP.kids.sizeText(f.kid) + ' for ' + f.kid.name + '.' : (sizeTxt && f.stock ? 'Only pieces in stock in ' + sizeTxt + '.' : '');
    qs('[data-count]').textContent = results.length ? results.length + (results.length === 1 ? ' style' : ' styles') + (f.stock ? ' in stock' : '') + (sizeTxt ? ' in ' + sizeTxt : '') : '';
    qs('[data-grid]').innerHTML = results.slice(0, shown).map(function (p, i) { return LP.card(p, { eager: i < 6 }); }).join('');
    var more = qs('[data-more]'); more.hidden = results.length <= shown; more.textContent = 'Show ' + Math.min(PAGE, results.length - shown) + ' more (' + shown + ' of ' + results.length + ' shown)';
    var em = qs('[data-empty]'); em.hidden = results.length > 0;
    if (!results.length) {
      var wider = LP.filter(Object.assign({}, f, { stock: 0 })).length;
      em.innerHTML = '<h3>Nothing matches just yet</h3><p>' + (wider ? wider + ' matching ' + (wider === 1 ? 'style is' : 'styles are') + ' sold out in that size right now. ' : '') + 'Try removing a filter, or call the shop at <a href="tel:+12052981811">205.298.1811</a> and we will look for you.</p><p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' + (wider ? '<button class="btn btn-line" type="button" data-show-soldout>Include sold-out styles</button>' : '') + '<button class="btn btn-primary" type="button" data-clear>Clear all filters</button></p>';
    }
    qs('[data-active]').innerHTML = activeChips(f);
    qs('[data-stock]').checked = !!F.stock; qs('[data-sort]').value = F.sort;
    var n = F.s.length + F.age.length + F.c.length + F.b.length + F.col.length + F.o.length + (F.g ? 1 : 0) + (F.pmin || F.pmax ? 1 : 0) + (F.sale ? 1 : 0) + (F['new'] ? 1 : 0) + (F.sm ? 1 : 0);
    qs('[data-filter-n]').textContent = n ? '(' + n + ')' : '';
    qs('[data-show-n]').textContent = 'Show ' + results.length + (results.length === 1 ? ' result' : ' results');
    renderFilters(f); sync();
  }
  function clearAll() { ARR.forEach(function (k) { F[k] = []; }); F.g = ''; F.pmin = ''; F.pmax = ''; F.sale = ''; F['new'] = 0; F.best = 0; F.fam = ''; F.sm = 0; F.q = ''; kidOff = !!LP.kids.active(); render(); }

  document.addEventListener('click', function (e) {
    var el, t = e.target;
    if ((el = t.closest('[data-f]'))) {
      var k = el.getAttribute('data-f'), v = el.getAttribute('data-v');
      if (ARR.indexOf(k) > -1) {
        if (k === 's' && !F.s.length && !kidOff && LP.kids.active() && !F.age.length) { F.s = LP.kids.active().sizes.slice(); } // start from the child's sizes
        var i = F[k].indexOf(v); if (i > -1) F[k].splice(i, 1); else F[k].push(v);
        if (k === 'age') F.s = F.s.filter(function (s) { return F.age.indexOf(LP.LKEY[s].group) < 0; });
        if (k === 's') F.age = F.age.filter(function (g) { return g !== LP.LKEY[v].group; });
      } else if (k === 'new' || k === 'sm') F[k] = F[k] ? 0 : 1;
      else F[k] = F[k] === v ? '' : v;
      var id = el.closest('[data-filters]'); render();
      var again = id && qs('[data-f="' + k + '"][data-v="' + (window.CSS && CSS.escape ? CSS.escape(v) : v) + '"]', id); if (again) again.focus({ preventScroll: true });
      return;
    }
    if ((el = t.closest('[data-price]'))) { var r = el.getAttribute('data-price').split('-'); if (F.pmin === r[0] && F.pmax === r[1]) { F.pmin = ''; F.pmax = ''; } else { F.pmin = r[0]; F.pmax = r[1]; } render(); return; }
    if ((el = t.closest('[data-rm]'))) {
      var key = el.getAttribute('data-rm'), val = el.getAttribute('data-v');
      if (key === 'kid') kidOff = true; else if (key === 'price') { F.pmin = ''; F.pmax = ''; } else if (ARR.indexOf(key) > -1) F[key] = F[key].filter(function (x) { return x !== val; }); else if (key === 'new' || key === 'best' || key === 'sm') F[key] = 0; else F[key] = '';
      render(); return;
    }
    if (t.closest('[data-clear]')) { clearAll(); return; }
    if (t.closest('[data-more]')) { var first = shown; shown += PAGE; render(true); var c = qsa('.pc', qs('[data-grid]'))[first]; if (c) { var a = qs('.pc-title', c); if (a) a.focus({ preventScroll: true }); } return; }
    if (t.closest('[data-show-soldout]')) { F.stock = 0; render(); return; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-stock]')) { F.stock = t.checked ? 1 : 0; render(); }
    else if (t.matches('[data-sort]')) { F.sort = t.value; render(); }
    else if (t.matches('[data-pmin]')) { F.pmin = t.value ? String(Math.max(0, parseInt(t.value, 10) || 0)) : ''; render(); }
    else if (t.matches('[data-pmax]')) { F.pmax = t.value ? String(Math.max(0, parseInt(t.value, 10) || 0)) : ''; render(); }
  });
  document.addEventListener('input', function (e) {
    if (!e.target.matches('[data-brand-search]')) return;
    var v = e.target.value.toLowerCase(), list = qs('[data-brand-list]', e.target.parentNode);
    qsa('.fcheck', list).forEach(function (b) { b.hidden = v && b.textContent.toLowerCase().indexOf(v) < 0; });
  });
  LP.onKidChange = function () { kidOff = false; F.s = []; F.age = []; render(); };
  LP.on(function (what) { if (what === 'kids') { /* header already updated */ } });
  render();
  var top = qs('[data-search-input]'); if (top && F.q) top.value = F.q;
  var rec = LP.recent.list().map(function (h) { return LP.byH[h]; });
  if (rec.length) { qs('[data-recent-sec]').hidden = false; LP.rail(qs('[data-recent]'), rec); }
})();
