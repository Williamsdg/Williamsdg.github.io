/* Shop: faceted filtering over the whole catalog, synced to the URL so every view is linkable.
   Params: c r o b l (comma lists), min max (dollars), sale new pre (1), q, sort. */
(function () {
  'use strict';
  var $ = LF.$, $$ = LF.$$, esc = LF.esc, D = LF.D, P = LF.P;
  var PAGE = 24;
  var mql = window.matchMedia('(max-width: 960px)');
  var PRICES = [
    { key: 'u10', label: 'Under $10', max: 999 },
    { key: '10-25', label: '$10 to $25', min: 1000, max: 2500 },
    { key: '25-50', label: '$25 to $50', min: 2500, max: 5000 },
    { key: '50-100', label: '$50 to $100', min: 5000, max: 10000 },
    { key: '100', label: '$100 and up', min: 10000 }
  ];
  var SWATCH = { jewelry: 'pat-sprig', bath: 'pat-bows', candles: 'pat-gingham', treats: 'pat-gingham', kids: 'pat-confetti', home: 'pat-plaid', wear: 'pat-stripes', paper: 'pat-sprig', giftcard: 'pat-bows' };
  var IL = { jewelry: 'jewelry', bath: 'bath', candles: 'candles', treats: 'treats', kids: 'kids', home: 'home', wear: 'wear', paper: 'paper', giftcard: 'giftcard', her: 'her', him: 'him', little: 'kids', host: 'host', fan: 'fan', you: 'you' };

  /* ---------- state from the URL ---------- */
  function list(q, k) { var v = q.get(k); return v ? v.split(',').filter(Boolean) : []; }
  function nums(q, k) { return list(q, k).map(Number).filter(function (n) { return !isNaN(n); }); }
  function read() {
    var q = new URLSearchParams(location.search);
    var s = { c: list(q, 'c'), r: list(q, 'r'), o: list(q, 'o'), b: nums(q, 'b'), l: nums(q, 'l'),
      min: q.get('min') ? Math.round(+q.get('min') * 100) : null, max: q.get('max') ? Math.round(+q.get('max') * 100) : null,
      sale: q.get('sale') === '1', isNew: q.get('new') === '1', pre: q.get('pre') === '1', q: q.get('q') || '', sort: q.get('sort') || 'best' };
    return s;
  }
  var S = read();
  var shown = PAGE;
  function write(push) {
    var q = new URLSearchParams();
    ['c', 'r', 'o', 'b', 'l'].forEach(function (k) { if (S[k].length) q.set(k, S[k].join(',')); });
    if (S.min != null) q.set('min', S.min / 100);
    if (S.max != null) q.set('max', S.max / 100);
    if (S.sale) q.set('sale', 1);
    if (S.isNew) q.set('new', 1);
    if (S.pre) q.set('pre', 1);
    if (S.q) q.set('q', S.q);
    if (S.sort !== 'best') q.set('sort', S.sort);
    var u = location.pathname + (q.toString() ? '?' + q.toString().replace(/%2C/g, ',') : '');
    history[push ? 'pushState' : 'replaceState'](null, '', u);
    LF.navState();
  }
  window.addEventListener('popstate', function () { S = read(); shown = PAGE; render(); LF.navState(); });

  function f(skip) {
    var o = {};
    ['c', 'r', 'o', 'b', 'l'].forEach(function (k) { if (k !== skip && S[k].length) o[k] = S[k]; });
    if (skip !== 'price') { if (S.min != null) o.min = S.min; if (S.max != null) o.max = S.max; }
    if (skip !== 'sale' && S.sale) o.sale = true;
    if (skip !== 'isNew' && S.isNew) o.isNew = true;
    if (skip !== 'pre' && S.pre) o.pre = true;
    if (S.q) o.q = S.q;
    return o;
  }
  function priceKey() {
    for (var i = 0; i < PRICES.length; i++) { var p = PRICES[i]; if ((p.min || null) === S.min && (p.max || null) === S.max) return p.key; }
    return S.min == null && S.max == null ? '' : 'custom';
  }
  function priceLabel() {
    var k = priceKey();
    if (k && k !== 'custom') return PRICES.filter(function (p) { return p.key === k; })[0].label;
    if (S.min != null && S.max != null) return LF.money0(S.min) + ' to ' + LF.money0(S.max);
    if (S.max != null) return LF.money0(S.max) + ' and under';
    if (S.min != null) return LF.money0(S.min) + ' and up';
    return '';
  }
  function priceTitle() {
    if (priceKey() === 'u10') return 'Gifts under $10';
    if (S.min != null && S.max != null) return 'Gifts from ' + LF.money0(S.min) + ' to ' + LF.money0(S.max);
    if (S.max != null) return 'Gifts ' + LF.money0(S.max) + ' and under';
    return 'Gifts ' + LF.money0(S.min) + ' and up';
  }
  function activeCount() { return S.c.length + S.r.length + S.o.length + S.b.length + S.l.length + (priceKey() ? 1 : 0) + (S.sale ? 1 : 0) + (S.isNew ? 1 : 0) + (S.pre ? 1 : 0); }

  /* ---------- heading ---------- */
  function heading(res) {
    var t = 'Shop all gifts', crumb = 'All gifts', sw = 'pat-confetti', il = 'box';
    if (S.q) { t = 'Results for “' + S.q + '”'; crumb = 'Search'; il = ''; }
    else if (S.c.length === 1) { t = LF.CAT[S.c[0]].label; crumb = t; sw = SWATCH[S.c[0]]; il = IL[S.c[0]]; }
    else if (S.b.length === 1) { t = D.brands[S.b[0]].label; crumb = t; sw = 'pat-sprig'; il = ''; }
    else if (S.l.length === 1) { t = D.locals[S.l[0]].label; crumb = t; sw = 'pat-stripes'; il = 'you'; }
    else if (S.o.length === 1) { t = LF.OCC[S.o[0]].label + ' gifts'; crumb = t; sw = S.o[0] === 'christmas' ? 'pat-plaid' : (S.o[0] === 'valentines' ? 'pat-bows' : 'pat-confetti'); il = 'box'; }
    else if (S.r.length === 1) { t = 'Gifts ' + LF.REC[S.r[0]].label.toLowerCase(); crumb = t; sw = 'pat-bows'; il = IL[S.r[0]]; }
    else if (priceKey() && activeCount() === 1) { t = priceTitle(); crumb = t; sw = 'pat-gingham'; il = 'gift'; }
    else if (S.sale && activeCount() === 1) { t = 'Marked down'; crumb = t; sw = 'pat-stripes'; il = 'box'; }
    else if (S.isNew && activeCount() === 1) { t = 'New arrivals'; crumb = t; sw = 'pat-confetti'; il = 'box'; }
    else if (S.pre && activeCount() === 1) { t = 'Pre-orders'; crumb = t; sw = 'pat-sprig'; il = 'box'; }
    $('[data-title]').textContent = t;
    $('[data-crumb]').textContent = crumb;
    document.title = t + ' | The Local Findery';
    var sw$ = $('[data-swatch]');
    sw$.className = 'shop-swatch ' + sw;
    $('[data-swatch-il]').innerHTML = il === 'gift' ? LF.icon('gift') : (il ? LF.il(il) : LF.icon('search'));

    /* lede: count plus the brands that make up the view, straight from the data */
    var n = res.length, b = {}, top;
    res.forEach(function (p) { if (p.b > -1) b[p.b] = (b[p.b] || 0) + 1; });
    top = Object.keys(b).sort(function (x, y) { return b[y] - b[x]; }).slice(0, 3).map(function (i) { return D.brands[i].label; });
    var lede = n ? LF.plural(n, 'piece') + ' in stock' : 'Nothing matches yet';
    if (n && top.length > 1 && S.b.length !== 1) lede += ', including ' + top.slice(0, -1).join(', ') + ' and ' + top[top.length - 1];
    if (S.l.length === 1) lede = LF.plural(n, 'piece') + ' from a local vendor at the shop in Hazel Green';
    $('[data-lede]').textContent = lede + '.';
  }

  /* quick chips under the heading: categories on the all view, recipients inside a category */
  function quick() {
    var box = $('[data-quick]'), html = '';
    if (S.q || S.b.length || S.l.length) { box.innerHTML = ''; return; }
    if (!S.c.length) {
      html = D.cats.filter(function (c) { return c.key !== 'giftcard'; }).map(function (c) {
        return '<li><a class="chip" href="shop.html?c=' + c.key + '" data-qc="' + c.key + '">' + LF.il(IL[c.key]) + esc(c.label) + '</a></li>';
      }).join('');
    } else if (S.c.length === 1) {
      html = D.recs.map(function (r) {
        var n = LF.filter({ c: S.c, r: [r.key] }).length;
        if (!n) return '';
        var on = S.r.indexOf(r.key) > -1;
        return '<li><button class="chip" type="button" data-qr="' + r.key + '" aria-pressed="' + on + '">' + esc(r.label) + ' <span class="n">' + n + '</span></button></li>';
      }).join('');
    }
    box.innerHTML = html;
  }

  /* ---------- filter panel ---------- */
  function group(id, title, body, open) {
    return '<details class="fg" ' + (open ? 'open' : '') + ' data-fg="' + id + '"><summary>' + title + LF.icon('down') + '</summary><div class="fg-body">' + body + '</div></details>';
  }
  function checks(key, opts, max) {
    var hidden = 0;
    var rows = opts.map(function (o, i) {
      var on = S[key].indexOf(o.v) > -1;
      if (!o.n && !on) return '';
      var cls = max && i >= max && !on ? ' fo--more' : '';
      if (cls) hidden++;
      return '<label class="fo' + cls + '"><input type="checkbox" data-f="' + key + '" value="' + esc(String(o.v)) + '"' + (on ? ' checked' : '') + '><span class="fo-box" aria-hidden="true">' + LF.icon('check') + '</span><span class="fo-t">' + esc(o.label) + '</span><span class="fo-n">' + o.n + '</span></label>';
    }).join('');
    return rows + (hidden ? '<button class="textbtn fo-toggle" type="button" data-more-opts aria-expanded="false">Show ' + hidden + ' more</button>' : '');
  }
  function counts(key, field, values) {
    var base = LF.filter(f(key)), m = {};
    base.forEach(function (p) {
      var v = p[field];
      if (Array.isArray(v)) v.forEach(function (x) { m[x] = (m[x] || 0) + 1; });
      else m[v] = (m[v] || 0) + 1;
    });
    return values.map(function (x) { return { v: x.v, label: x.label, n: m[x.v] || 0 }; });
  }
  function renderFilters() {
    var body = $('[data-fbody]');
    var openState = {};
    $$('[data-fg]', body).forEach(function (d) { openState[d.getAttribute('data-fg')] = d.open; });
    var focusKey = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-f') ? document.activeElement.getAttribute('data-f') + '|' + document.activeElement.value : null;
    var isOpen = function (k, def) { return k in openState ? openState[k] : def; };

    var cats = counts('c', 'k', D.cats.map(function (c) { return { v: c.key, label: c.label }; }));
    var recs = counts('r', 'r', D.recs.map(function (r) { return { v: r.key, label: r.label }; }));
    var occs = counts('o', 'o', D.occs.map(function (o) { return { v: o.key, label: o.label }; }));
    var brands = counts('b', 'b', D.brands.map(function (b, i) { return { v: i, label: b.label }; })).sort(function (a, b) { return (S.b.indexOf(b.v) > -1) - (S.b.indexOf(a.v) > -1) || b.n - a.n || a.label.localeCompare(b.label); });
    var locals = counts('l', 'l', D.locals.map(function (l, i) { return { v: i, label: l.label }; }));
    var pbase = LF.filter(f('price')), pk = priceKey();
    var prices = '<div class="fo-radios" role="radiogroup" aria-label="Price">' +
      [{ key: '', label: 'Any price' }].concat(PRICES).map(function (p) {
        var n = p.key ? pbase.filter(function (x) { return (p.min == null || x.p >= p.min) && (p.max == null || x.p <= p.max); }).length : pbase.length;
        return '<label class="fo fo--radio"><input type="radio" name="price" data-price="' + p.key + '"' + (pk === p.key ? ' checked' : '') + '><span class="fo-box" aria-hidden="true"></span><span class="fo-t">' + p.label + '</span><span class="fo-n">' + n + '</span></label>';
      }).join('') +
      (pk === 'custom' ? '<label class="fo fo--radio"><input type="radio" name="price" checked data-price="custom"><span class="fo-box" aria-hidden="true"></span><span class="fo-t">' + esc(priceLabel()) + '</span><span class="fo-n">' + LF.filter(f()).length + '</span></label>' : '') + '</div>';
    var more = [['sale', 'On sale', 'sale'], ['isNew', 'New arrivals', 'isNew'], ['pre', 'Pre-order', 'pre']].map(function (x) {
      var o = f(x[0]); o[x[2]] = true;
      var n = LF.filter(o).length;
      if (!n && !S[x[0]]) return '';
      return '<label class="fo"><input type="checkbox" data-flag="' + x[0] + '"' + (S[x[0]] ? ' checked' : '') + '><span class="fo-box" aria-hidden="true">' + LF.icon('check') + '</span><span class="fo-t">' + x[1] + '</span><span class="fo-n">' + n + '</span></label>';
    }).join('');

    body.innerHTML =
      '<div class="field fg-search"><label for="fq">Search within</label><input id="fq" type="search" placeholder="Try candle, bracelet, pecans" value="' + esc(S.q) + '" data-fq autocomplete="off"></div>' +
      group('c', 'Category', checks('c', cats), isOpen('c', true)) +
      group('r', 'Who it is for', checks('r', recs), isOpen('r', true)) +
      group('o', 'Occasion', checks('o', occs), isOpen('o', !!S.o.length || !mql.matches)) +
      group('price', 'Price', prices, isOpen('price', !!pk || !mql.matches)) +
      group('b', 'Brand', checks('b', brands, 8), isOpen('b', !!S.b.length)) +
      group('l', 'Local vendors', checks('l', locals), isOpen('l', !!S.l.length)) +
      (more ? group('more', 'More', more, isOpen('more', S.sale || S.isNew || S.pre)) : '');
    if (focusKey) { var parts = focusKey.split('|'); var el = body.querySelector('[data-f="' + parts[0] + '"][value="' + CSS.escape(parts[1]) + '"]'); if (el) el.focus({ preventScroll: true }); }
  }

  /* ---------- active chips ---------- */
  function renderActive() {
    var a = [];
    S.c.forEach(function (k) { a.push(['c', k, LF.CAT[k].label]); });
    S.r.forEach(function (k) { a.push(['r', k, LF.REC[k].label]); });
    S.o.forEach(function (k) { a.push(['o', k, LF.OCC[k].label]); });
    S.b.forEach(function (k) { a.push(['b', k, D.brands[k].label]); });
    S.l.forEach(function (k) { a.push(['l', k, D.locals[k].label]); });
    if (priceKey()) a.push(['price', '', priceLabel()]);
    if (S.sale) a.push(['sale', '', 'On sale']);
    if (S.isNew) a.push(['isNew', '', 'New arrivals']);
    if (S.pre) a.push(['pre', '', 'Pre-order']);
    if (S.q) a.push(['q', '', '“' + S.q + '”']);
    var box = $('[data-active]');
    box.innerHTML = a.map(function (x) {
      return '<li><button class="chip chip--x" type="button" data-unset="' + x[0] + '" data-v="' + esc(String(x[1])) + '" aria-label="Remove filter: ' + esc(x[2]) + '">' + esc(x[2]) + LF.icon('x') + '</button></li>';
    }).join('') + (a.length > 1 ? '<li><button class="textbtn" type="button" data-clear>Clear all</button></li>' : '');
    box.hidden = !a.length;
    var n = activeCount(), fc = $('[data-fcount]');
    fc.hidden = !n; fc.textContent = n;
  }

  /* ---------- results ---------- */
  function sorted(res) {
    if (S.sort === 'best') {
      /* best sellers first, then newest; pieces without a photo sink to the end */
      return res.filter(function (p) { return p.im.length; }).concat(res.filter(function (p) { return !p.im.length; }));
    }
    return LF.sort(res, S.sort);
  }
  var lastRes = [];
  function render(o) {
    o = o || {};
    var res = sorted(LF.filter(f()));
    lastRes = res;
    heading(res); quick(); renderActive();
    if (!o.keepPanel) renderFilters();
    $('[data-sort]').value = S.sort;
    var grid = $('[data-grid]');
    if (!res.length) {
      grid.innerHTML = '<div class="empty shop-empty"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#il-box"/></svg><p class="h3">No gifts match all of those.</p><p class="muted">Take a filter off, or start again from everything in stock.</p><div class="shop-empty-act">' +
        (activeCount() ? '<button class="btn" type="button" data-clear>Clear all filters</button>' : '') + (S.q ? '<button class="btn btn--ghost" type="button" data-unset="q">Clear the search</button>' : '') + '</div></div>';
    } else {
      grid.innerHTML = res.slice(0, shown).map(function (p) { return LF.card(p); }).join('');
    }
    var more = $('[data-more]');
    more.hidden = res.length <= shown;
    more.textContent = 'Show ' + Math.min(PAGE, res.length - shown) + ' more';
    $('[data-shown]').textContent = res.length ? 'Showing ' + Math.min(shown, res.length) + ' of ' + res.length.toLocaleString('en-US') : '';
    $('[data-resn]').innerHTML = '<b>' + res.length.toLocaleString('en-US') + '</b> ' + (res.length === 1 ? 'gift' : 'gifts');
    $('[data-fshow]').textContent = res.length ? 'Show ' + res.length.toLocaleString('en-US') + ' ' + (res.length === 1 ? 'gift' : 'gifts') : 'No matches';
  }
  function change(o) { shown = PAGE; write(); render(o); }

  /* ---------- events ---------- */
  var panel = $('[data-filters]');
  panel.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-f]')) {
      var k = t.getAttribute('data-f'), v = k === 'b' || k === 'l' ? +t.value : t.value;
      var i = S[k].indexOf(v);
      if (t.checked && i < 0) S[k].push(v); else if (!t.checked && i > -1) S[k].splice(i, 1);
      change();
    } else if (t.matches('[data-price]')) {
      var p = PRICES.filter(function (x) { return x.key === t.getAttribute('data-price'); })[0];
      if (t.getAttribute('data-price') === 'custom') return;
      S.min = p && p.min != null ? p.min : null; S.max = p && p.max != null ? p.max : null;
      change();
    } else if (t.matches('[data-flag]')) {
      S[t.getAttribute('data-flag')] = t.checked; change();
    }
  });
  var qT;
  panel.addEventListener('input', function (e) {
    if (!e.target.matches('[data-fq]')) return;
    clearTimeout(qT);
    qT = setTimeout(function () { S.q = e.target.value.trim(); change({ keepPanel: true }); refreshCounts(); }, 220);
  });
  /* while typing, refresh counts without stealing focus from the search box */
  function refreshCounts() {
    var q = $('[data-fq]'), pos = q ? q.selectionStart : 0, val = q ? q.value : '';
    renderFilters();
    var nq = $('[data-fq]'); if (nq) { nq.value = val; nq.focus({ preventScroll: true }); try { nq.setSelectionRange(pos, pos); } catch (e) {} }
  }
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-unset]'))) {
      var k = t.getAttribute('data-unset'), v = t.getAttribute('data-v');
      if (k === 'price') { S.min = S.max = null; }
      else if (k === 'q') S.q = '';
      else if (k === 'sale' || k === 'isNew' || k === 'pre') S[k] = false;
      else S[k] = S[k].filter(function (x) { return String(x) !== v; });
      change();
      var first = $('[data-active] button') || $('[data-sort]'); if (first) first.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('[data-clear]')) {
      S = { c: [], r: [], o: [], b: [], l: [], min: null, max: null, sale: false, isNew: false, pre: false, q: '', sort: S.sort };
      change();
      return;
    }
    if ((t = e.target.closest('[data-qr]'))) {
      var r = t.getAttribute('data-qr');
      S.r = S.r.indexOf(r) > -1 ? [] : [r];
      change();
      return;
    }
    if ((t = e.target.closest('[data-qc]'))) {
      e.preventDefault();
      S.c = [t.getAttribute('data-qc')];
      shown = PAGE; write(true); render();
      $('#shop-h').scrollIntoView({ block: 'start', behavior: LF.reduced() ? 'auto' : 'smooth' });
      return;
    }
    if ((t = e.target.closest('[data-more-opts]'))) {
      var g = t.closest('.fg-body'), on = t.getAttribute('aria-expanded') !== 'true';
      g.classList.toggle('show-all', on);
      t.setAttribute('aria-expanded', on);
      t.textContent = on ? 'Show fewer' : 'Show ' + $$('.fo--more', g).length + ' more';
      return;
    }
    if (e.target.closest('[data-more]')) {
      var before = shown;
      shown += PAGE;
      render({ keepPanel: true });
      var next = $$('[data-grid] .pc')[before];
      if (next) { var a = next.querySelector('.pc-title'); if (a) a.focus({ preventScroll: true }); }
    }
  });
  $('[data-sort]').addEventListener('change', function (e) { S.sort = e.target.value; change({ keepPanel: true }); });

  /* the panel is a sidebar on desktop and a sheet on phones */
  function syncPanel() {
    if (mql.matches) {
      if (LF.isOpen() !== 'filters') { panel.setAttribute('inert', ''); panel.setAttribute('aria-hidden', 'true'); }
      panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    } else {
      if (LF.isOpen() === 'filters') LF.close(true);
      panel.removeAttribute('inert'); panel.removeAttribute('aria-hidden'); panel.removeAttribute('role'); panel.removeAttribute('aria-modal');
      panel.classList.remove('on');
    }
  }
  if (mql.addEventListener) mql.addEventListener('change', syncPanel);
  syncPanel();

  render();
})();
