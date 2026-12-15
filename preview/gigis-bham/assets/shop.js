/* GiGi's Bham concept — collection browsing: filters, sort, search, URL state. Used by shop.html and gameday.html. */
(function () {
  'use strict';
  var G = window.GG, U = window.GGUI, esc = G.esc, $ = U.$, $$ = U.$$;
  var fixed = {}; var fx = $('[data-fixed]'); if (fx) fx.getAttribute('data-fixed').split('&').forEach(function (kv) { var a = kv.split('='); fixed[a[0]] = a[1]; });
  var MULTI = ['c', 'brand', 'size', 'color', 'occ'];
  var st = { d: '', g: '', col: '', q: '', sort: '', min: '', max: '', stock: '', sale: '', new: '', team: '', c: [], brand: [], size: [], color: [], occ: [] };
  var shown = 24;

  function readUrl() {
    var q = new URLSearchParams(location.search);
    Object.keys(st).forEach(function (k) {
      var v = q.get(k); if (MULTI.indexOf(k) > -1) st[k] = v ? v.split(',').filter(Boolean) : []; else st[k] = v || '';
    });
    Object.keys(fixed).forEach(function (k) { st[k] = fixed[k]; });
    if (!q.has('d') && G.dept()) st.d = G.dept();          // the header's "Shopping for" choice follows you here
    if (st.d && !G.DEPTS[st.d]) st.d = '';
  }
  function writeUrl() {
    var q = new URLSearchParams();
    Object.keys(st).forEach(function (k) { if (fixed[k]) return; var v = MULTI.indexOf(k) > -1 ? st[k].join(',') : st[k]; if (v) q.set(k, v); });
    if (G.previewDraft) q.set('preview', 'draft');
    var s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }

  /* one predicate per filter, so counts can leave one filter out */
  var TEST = {
    d: function (p) { return !st.d || G.inDept(p, st.d); },
    g: function (p) { return !st.g || p.g === st.g; },
    col: function (p) { return !st.col || (G.COLLECTIONS[st.col] ? G.COLLECTIONS[st.col].test(p) : true); },
    new: function (p) { return !st.new || !!(p.nw || G.isNew(p)); },
    sale: function (p) { return !st.sale || !!p.sale; },
    team: function (p) { return !st.team || p.team === st.team; },
    c: function (p) { return !st.c.length || st.c.indexOf(p.c) > -1; },
    brand: function (p) { return !st.brand.length || st.brand.indexOf(p.b) > -1; },
    color: function (p) { return !st.color.length || p.col.some(function (c) { return st.color.indexOf(c) > -1; }); },
    occ: function (p) { return !st.occ.length || p.occ.some(function (o) { return st.occ.indexOf(o) > -1; }); },
    size: function (p) { return !st.size.length || st.size.some(function (k) { return G.hasSize(p, k, true); }); },   // a size filter always means "in stock in that size"
    price: function (p) { return (!st.min || p.p >= +st.min) && (!st.max || p.p <= +st.max); },
    stock: function (p) { return !st.stock || p.inStock; }
  };
  function pool() { return st.q ? U.search(st.q) : G.products(); }
  function match(skip) { return pool().filter(function (p) { for (var k in TEST) { if (k !== skip && !TEST[k](p)) return false; } return true; }); }
  function sorted(list) {
    var s = st.sort, l = list.slice();
    if (s === 'low') l.sort(function (a, b) { return a.p - b.p; });
    else if (s === 'high') l.sort(function (a, b) { return b.p - a.p; });
    else if (s === 'az') l.sort(function (a, b) { return a.t.localeCompare(b.t); });
    else if (s === 'new' || st.new) l.sort(function (a, b) { return (a.nw || 99) - (b.nw || 99) || (a.pub < b.pub ? 1 : a.pub > b.pub ? -1 : 0); });
    else if (st.col === 'best') l.sort(function (a, b) { return a.bs - b.bs; });
    else if (!st.q) l.sort(function (a, b) { return (b.inStock - a.inStock) || ((a.bs == null ? 999 : a.bs) - (b.bs == null ? 999 : b.bs)) || (a.pub < b.pub ? 1 : a.pub > b.pub ? -1 : 0); });
    else l.sort(function (a, b) { return b.inStock - a.inStock; });
    return l;
  }
  function sizeName(k) { var all = G.SIZE_FILTERS.tween.concat(G.SIZE_FILTERS.junior, G.SIZE_FILTERS.waist), h = all.filter(function (s) { return s[0] === k; })[0]; return h ? (k.charAt(0) === 'W' ? 'Waist ' + h[1] : k.indexOf('J-') === 0 ? 'Juniors ' + h[1] : 'Size ' + h[1]) : k; }

  function title() {
    var parts = [], t;
    if (st.q) t = 'Results for “' + st.q + '”';
    else if (st.col && G.COLLECTIONS[st.col]) t = G.COLLECTIONS[st.col].title;
    else if (st.new) t = 'New arrivals';
    else if (st.c.length === 1) t = G.CATS[st.c[0]];
    else if (st.g) t = G.GROUPS[st.g];
    else if (st.brand.length === 1) t = st.brand[0];
    else if (st.occ.length === 1) t = G.OCCS[st.occ[0]];
    else t = st.d ? 'Everything' : 'Shop everything';
    if (st.d) t = G.DEPTS[st.d].name + (t === 'Everything' ? '' : ' ' + t.charAt(0).toLowerCase() + t.slice(1));
    return t;
  }
  function sub() {
    if (st.q) return '';
    if (st.d === 'women') return 'From our Ladies collection, in junior sizing XS to L. At GiGi’s we appreciate the beauty of every girl, even the grown-up ones!';
    if (st.d === 'tween') return 'Girls’ sizes 7 to 16. Clothes that are fun, fashionable, comfy, and high quality.';
    if (st.d === 'junior') return 'Junior sizes XS (00) to L (8–10), plus denim by waist.';
    if (st.col === 'sale') return 'Sale merchandise 40% off or greater is final sale. 21% to 39% off can be returned for store credit or exchange within 30 days.';
    if (st.col === 'best') return 'Ranked by what shoppers are buying on gigisbham.com.';
    return 'Fun fashion for girls, sizes 7 to 16 and juniors.';
  }

  /* ---------- filters ---------- */
  function counts(key, val, fn) { var l = match(key); return l.filter(fn).length; }
  function group(name, label, body, open) { return '<details class="flt__g" data-g="' + name + '"' + (open ? ' open' : '') + '><summary>' + label + '</summary>' + body + '</details>'; }
  var openState = {};
  function filtersHtml() {
    var h = '';
    h += '<label class="tgl" style="border-top:2px solid var(--ink);padding:10px 0"><span>In stock only</span><input type="checkbox" data-t="stock" ' + (st.stock ? 'checked' : '') + '></label>';
    if (!fixed.d) h += group('d', 'Age group', '<div class="flt__opts">' + [['', 'Everyone'], ['tween', 'Tween'], ['junior', 'Juniors'], ['women', 'Women’s']].map(function (o) { return '<button type="button" class="chip" data-one="d" data-v="' + o[0] + '" aria-pressed="' + (st.d === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>', true);
    var sz = '';
    function sizeSet(label, list) { return (label ? '<p class="small muted" style="padding-top:10px">' + label + '</p>' : '') + '<div class="flt__opts">' + list.map(function (s) { var n = counts('size', s[0], function (p) { return G.hasSize(p, s[0], true); }); return '<button type="button" class="chip' + (n ? '' : ' is-out') + '" data-multi="size" data-v="' + s[0] + '" aria-pressed="' + (st.size.indexOf(s[0]) > -1) + '" ' + (n || st.size.indexOf(s[0]) > -1 ? '' : 'disabled') + ' aria-label="' + esc(sizeName(s[0])) + ', ' + n + ' in stock">' + s[1] + (s[2] ? '<small>' + s[2] + '</small>' : '') + '</button>'; }).join('') + '</div>'; }
    if (st.d === 'tween') sz = sizeSet('', G.SIZE_FILTERS.tween) + sizeSet('Denim by waist', G.SIZE_FILTERS.waist);
    else if (st.d) sz = sizeSet('', G.SIZE_FILTERS.junior) + sizeSet('Denim by waist', G.SIZE_FILTERS.waist);
    else sz = sizeSet('Tween', G.SIZE_FILTERS.tween) + sizeSet('Juniors and Women’s', G.SIZE_FILTERS.junior);
    h += group('size', 'Size', sz + '<p class="small muted" style="padding-top:10px">Shows only pieces in stock in that size. Tween letter sizes are matched the way GiGi’s labels them: S is 7–8, M is 10–12, L is 14, XL is 16.</p>', true);
    function list(key, opts, label, open) {
      var rows = opts.map(function (o) { var n = counts(key, o[0], o[2]); if (!n && st[key].indexOf(o[0]) === -1) return ''; return '<label><input class="check" type="checkbox" data-multi="' + key + '" data-v="' + esc(o[0]) + '" ' + (st[key].indexOf(o[0]) > -1 ? 'checked' : '') + '>' + esc(o[1]) + '<span>' + n + '</span></label>'; }).join('');
      return rows ? group(key, label, '<div class="flt__list">' + rows + '</div>', open) : '';
    }
    h += list('c', Object.keys(G.CATS).map(function (c) { return [c, G.CATS[c], function (p) { return p.c === c; }]; }), 'Type of clothing', true);
    h += list('brand', (G.meta.brands || []).map(function (b) { return [b.n, b.n, function (p) { return p.b === b.n; }]; }), 'Brand', st.brand.length > 0);
    h += group('color', 'Color', '<div class="flt__opts">' + Object.keys(G.COLORS).map(function (c) { var n = counts('color', c, function (p) { return p.col.indexOf(c) > -1; }); if (!n && st.color.indexOf(c) === -1) return ''; return '<button type="button" class="swatch" style="background:' + G.COLORS[c][1] + '" data-multi="color" data-v="' + c + '" aria-pressed="' + (st.color.indexOf(c) > -1) + '" aria-label="' + G.COLORS[c][0] + ', ' + n + ' pieces" title="' + G.COLORS[c][0] + '"></button>'; }).join('') + '</div>', true);
    h += group('price', 'Price', '<div class="flt__opts">' + [['', '30', 'Under $30'], ['30', '50', '$30 to $50'], ['50', '75', '$50 to $75'], ['75', '', '$75 and up']].map(function (r) { return '<button type="button" class="chip" data-price="' + r[0] + '|' + r[1] + '" aria-pressed="' + (st.min === r[0] && st.max === r[1] && (r[0] || r[1] ? true : false)) + '">' + r[2] + '</button>'; }).join('') + '</div>' +
      '<div class="range"><div><label class="sr" for="pmin' + filtersHtml.n + '">Lowest price</label><input class="input" id="pmin' + filtersHtml.n + '" inputmode="numeric" placeholder="Min $" data-num="min" value="' + esc(st.min) + '"></div><span>to</span><div><label class="sr" for="pmax' + filtersHtml.n + '">Highest price</label><input class="input" id="pmax' + filtersHtml.n + '" inputmode="numeric" placeholder="Max $" data-num="max" value="' + esc(st.max) + '"></div></div>', true);
    if (!fixed.col) h += group('occ', 'Occasion', '<div class="flt__opts">' + ['school', 'gameday', 'special', 'holiday', 'cozy', 'vacation', 'active'].map(function (o) { var n = counts('occ', o, function (p) { return p.occ.indexOf(o) > -1; }); if (!n) return ''; return '<button type="button" class="chip" data-multi="occ" data-v="' + o + '" aria-pressed="' + (st.occ.indexOf(o) > -1) + '">' + G.OCCS[o] + '</button>'; }).join('') + '</div>', st.occ.length > 0);
    h += '<label class="tgl" style="border-top:2px solid var(--ink);padding:10px 0"><span>On sale</span><input type="checkbox" data-t="sale" ' + (st.sale ? 'checked' : '') + '></label>';
    filtersHtml.n++;
    return h;
  }
  filtersHtml.n = 0;
  function drawFilters() {
    [$('#flt'), $('#fltDrawerBody')].forEach(function (el) {
      if (!el) return;
      $$('details[data-g]', el).forEach(function (d) { openState[d.dataset.g] = d.open; });
      var wrap = el.id === 'fltDrawerBody' ? '<div class="flt">' + filtersHtml() + '</div>' : filtersHtml();
      el.innerHTML = wrap;
      $$('details[data-g]', el).forEach(function (d) { if (openState[d.dataset.g] != null) d.open = openState[d.dataset.g]; });
    });
  }
  function active() {
    var a = [];
    function add(label, fn) { a.push([label, fn]); }
    if (st.q) add('Search: ' + st.q, function () { st.q = ''; });
    if (st.d && !fixed.d) add(G.DEPTS[st.d].name, function () { st.d = ''; G.setDept(''); });
    if (st.g) add(G.GROUPS[st.g], function () { st.g = ''; });
    if (st.col && !fixed.col && G.COLLECTIONS[st.col]) add(G.COLLECTIONS[st.col].title, function () { st.col = ''; });
    if (st.new) add('New arrivals', function () { st.new = ''; });
    if (st.team) add(st.team === 'crimson' ? 'Crimson and white' : st.team === 'navy-orange' ? 'Navy and orange' : 'Any team', function () { st.team = ''; });
    st.c.forEach(function (v) { add(G.CATS[v], function () { st.c.splice(st.c.indexOf(v), 1); }); });
    st.size.forEach(function (v) { add(sizeName(v), function () { st.size.splice(st.size.indexOf(v), 1); }); });
    st.brand.forEach(function (v) { add(v, function () { st.brand.splice(st.brand.indexOf(v), 1); }); });
    st.color.forEach(function (v) { add(G.COLORS[v][0], function () { st.color.splice(st.color.indexOf(v), 1); }); });
    st.occ.forEach(function (v) { add(G.OCCS[v], function () { st.occ.splice(st.occ.indexOf(v), 1); }); });
    if (st.min || st.max) add(st.min && st.max ? '$' + st.min + ' to $' + st.max : st.min ? '$' + st.min + ' and up' : 'Under $' + st.max, function () { st.min = ''; st.max = ''; });
    if (st.stock) add('In stock only', function () { st.stock = ''; });
    if (st.sale) add('On sale', function () { st.sale = ''; });
    return a;
  }
  var acts = [];
  function draw(keepShown) {
    if (!keepShown) shown = 24;
    var list = sorted(match()), n = list.length;
    var tEl = $('#shopTitle'); if (tEl && !fixed.col) { tEl.textContent = title(); var c = $('#crumb'); if (c) c.textContent = title(); document.title = title() + ' | GiGi’s Bham'; var sEl = $('#shopSub'); if (sEl) sEl.textContent = sub(); }
    $('#shopCount').textContent = n + ' piece' + (n === 1 ? '' : 's');
    var one = st.size.length === 1 ? st.size[0] : '';
    $('#shopGrid').innerHTML = list.slice(0, shown).map(function (p) {
      var note = '', pre = '';
      if (one) { var s = p.sz.filter(function (z) { return z.a && z.f.indexOf(one) > -1; })[0]; if (s) { note = 'In stock in ' + G.sizeLabel(s); pre = s.k; } }
      var html = U.card(p, { sizeNote: note }); return pre ? html.replace('<article class="pc"', '<article class="pc" data-size="' + esc(pre) + '"') : html;
    }).join('');
    acts = active();
    $('#act').innerHTML = acts.map(function (a, i) { return '<button type="button" class="chip" data-act="' + i + '" aria-label="Remove filter: ' + esc(a[0]) + '">' + esc(a[0]) + '</button>'; }).join('') + (acts.length > 1 ? '<button type="button" class="link small" data-clear style="align-self:center;margin-left:6px">Clear all</button>' : '');
    $('#shopMore').innerHTML = n > shown ? '<p class="muted small">Showing ' + shown + ' of ' + n + '</p><button type="button" class="btn btn--white" id="moreBtn">Show ' + Math.min(24, n - shown) + ' more</button>' : '';
    if (!n) $('#shopGrid').innerHTML = '<div class="empty" style="grid-column:1/-1"><p class="d3">Nothing matches all of those filters.</p><p class="muted" style="margin:8px 0 18px">' + (st.size.length ? 'Try another size, or take one filter off.' : 'Take one filter off, or clear them and start again.') + '</p><button type="button" class="btn" data-clear>Clear all filters</button></div>';
    var fo = $('#fltOpen'); if (fo) fo.textContent = 'Filters' + (acts.length ? ' (' + acts.length + ')' : '');
    var fd = $('#fltDone'); if (fd) fd.textContent = 'Show ' + n + ' piece' + (n === 1 ? '' : 's');
    drawFilters(); writeUrl(); teamChips();
  }
  function clearAll() { Object.keys(st).forEach(function (k) { if (fixed[k]) return; st[k] = MULTI.indexOf(k) > -1 ? [] : ''; }); G.setDept(''); syncDept(); }
  function syncDept() { $$('[data-dept-switch] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.dept === (G.dept() || ''))); }); }
  function teamChips() {
    var el = $('#teamChips'); if (!el) return;
    el.innerHTML = [['', 'All game day'], ['crimson', 'Crimson and white', '#9E1B32', '#fff'], ['navy-orange', 'Navy and orange', '#0C2340', '#E87722'], ['neutral', 'Goes with any team', '#fff', '#A7A7A7']].map(function (t) { return '<button type="button" class="chip" data-team="' + t[0] + '" aria-pressed="' + (st.team === t[0]) + '">' + (t[2] ? '<span class="sw sw--split" style="--a:' + t[2] + ';--b:' + t[3] + '"></span>' : '') + t[1] + '</button>'; }).join('');
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-one],button[data-multi],[data-price],[data-act],[data-clear],#moreBtn,[data-team]'); if (!t) return;
    if (t.id === 'moreBtn') { shown += 24; draw(true); return; }
    if (t.hasAttribute('data-one')) { st.d = t.dataset.v; G.setDept(st.d); st.size = []; syncDept(); }
    else if (t.hasAttribute('data-multi')) { var k = t.dataset.multi, v = t.dataset.v, i = st[k].indexOf(v); if (i > -1) st[k].splice(i, 1); else st[k].push(v); }
    else if (t.hasAttribute('data-price')) { var r = t.dataset.price.split('|'); if (st.min === r[0] && st.max === r[1]) { st.min = ''; st.max = ''; } else { st.min = r[0]; st.max = r[1]; } }
    else if (t.hasAttribute('data-act')) { acts[+t.dataset.act][1](); syncDept(); }
    else if (t.hasAttribute('data-clear')) clearAll();
    else if (t.hasAttribute('data-team')) st.team = t.dataset.team;
    draw();
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('input[data-multi]')) { var k = t.dataset.multi, v = t.dataset.v, i = st[k].indexOf(v); if (t.checked && i === -1) st[k].push(v); if (!t.checked && i > -1) st[k].splice(i, 1); draw(); }
    else if (t.matches('[data-t]')) { st[t.dataset.t] = t.checked ? '1' : ''; draw(); }
    else if (t.matches('[data-num]')) { st[t.dataset.num] = t.value.replace(/[^\d.]/g, ''); draw(); }
    else if (t.id === 'sort') { st.sort = t.value; draw(); }
  });
  document.addEventListener('gg:dept', function (e) { if (fixed.d) return; st.d = e.detail || ''; st.size = []; draw(); });

  function recent() {
    var r = G.recent().map(G.product).filter(Boolean), sec = $('#recentSec'); if (!sec || !r.length || !$('#recentRail')) return;
    sec.hidden = false; $('#recentRail').innerHTML = r.slice(0, 10).map(function (p) { return U.card(p); }).join('');
  }
  readUrl(); var so = $('#sort'); if (so) so.value = st.sort; draw(); recent();
  var gl = $('#gdLookBox'); if (gl && window.GGLook) { var o = G.outfits().filter(function (x) { return x.occ === 'gameday'; }); var d = G.dept(); var pick = o.filter(function (x) { return d && x.dept === (d === 'women' ? 'junior' : d); })[0] || o[0]; if (pick) GGLook.shop(gl, pick, {}); else $('#gdLooks').hidden = true; }
})();
