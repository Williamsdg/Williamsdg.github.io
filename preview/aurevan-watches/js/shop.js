/* Collection pages: filter, sort and list every finish of every watch. */
(function () {
  var C = window.Commerce, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc;
  var root = $('[data-shop]'); if (!root) return;
  var fixed = root.getAttribute('data-collection');           // 'all' | 'men' | 'women'
  var grid = $('[data-shop-grid]'), count = $('[data-shop-count]'), chips = $('[data-shop-chips]'), sortEl = $('[data-shop-sort]');

  var GROUPS = [
    { key: 'who', label: 'Collection', values: [['men', 'Men’s'], ['women', 'Women’s']], hide: fixed !== 'all' },
    { key: 'finish', label: 'Finish', values: [['gold', 'Gold'], ['silver', 'Silver'], ['rose-gold', 'Rose gold'], ['two-tone', 'Two-tone'], ['black', 'Black']] },
    { key: 'strap', label: 'Strap', values: [['metal', 'Metal'], ['leather', 'Leather']] },
    { key: 'style', label: 'Style', values: [['classic', 'Classic'], ['contemporary', 'Contemporary']] }
  ].filter(function (g) { return !g.hide; });

  var params = new URLSearchParams(location.search), state = {}, sort = params.get('sort') || 'featured';
  GROUPS.forEach(function (g) {
    state[g.key] = (params.get(g.key) || '').split(',').filter(function (v) { return g.values.some(function (x) { return x[0] === v; }); });
  });

  var ways = null;

  function val(w, key) {
    if (key === 'who') return w.product.collections;
    if (key === 'finish') return [U.finishKey(w.finish)];
    if (key === 'strap') return w.materials;
    if (key === 'style') return [w.product.style];
    return [];
  }
  function passes(w, skipKey) {
    return GROUPS.every(function (g) {
      if (g.key === skipKey || !state[g.key].length) return true;
      return val(w, g.key).some(function (v) { return state[g.key].indexOf(v) > -1; });
    });
  }

  function drawFilters() {
    $('[data-shop-filters]').innerHTML = GROUPS.map(function (g) {
      return '<fieldset class="fgroup"><legend>' + esc(g.label) + '</legend>' + g.values.map(function (v) {
        var n = ways.filter(function (w) { return passes(w, g.key) && val(w, g.key).indexOf(v[0]) > -1; }).length;
        var on = state[g.key].indexOf(v[0]) > -1;
        return '<label class="check' + (!n && !on ? ' is-zero' : '') + '"><input type="checkbox" data-filter="' + g.key + '" value="' + v[0] + '"' + (on ? ' checked' : '') + (!n && !on ? ' disabled' : '') + '><span>' + esc(v[1]) + '</span><em>' + n + '</em></label>';
      }).join('') + '</fieldset>';
    }).join('');
  }

  function draw() {
    var list = ways.filter(function (w) { return passes(w); });
    if (sort === 'name') list.sort(function (a, b) { return a.product.title.localeCompare(b.product.title) || a.index - b.index; });
    else if (sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price || a.order - b.order; });
    else if (sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price || a.order - b.order; });
    else list.sort(function (a, b) { return a.index - b.index || a.order - b.order; });   // featured: interleave the watches

    count.textContent = list.length + (list.length === 1 ? ' finish' : ' finishes');
    var active = [];
    GROUPS.forEach(function (g) { state[g.key].forEach(function (v) { active.push([g, v]); }); });
    chips.innerHTML = active.map(function (a) {
      var label = a[0].values.filter(function (x) { return x[0] === a[1]; })[0][1];
      return '<button type="button" class="fchip" data-unfilter="' + a[0].key + '" data-value="' + a[1] + '" aria-label="Remove filter ' + esc(label) + '">' + esc(label) + U.ICON.close + '</button>';
    }).join('') + (active.length ? '<button type="button" class="link-u" data-clear>Clear all</button>' : '');
    $$('[data-filter-count]').forEach(function (n) { n.textContent = active.length ? ' (' + active.length + ')' : ''; });

    grid.innerHTML = list.length ? list.map(function (w) {
      return U.productCard(w.product, { finish: w.finish, price: w.price });
    }).join('') : '<div class="empty empty--wide"><p class="empty__title">No watches match those filters</p><p>Remove a filter to see more.</p><button type="button" class="btn btn--dark" data-clear>Clear all filters</button></div>';

    drawFilters();
    var q = new URLSearchParams();
    GROUPS.forEach(function (g) { if (state[g.key].length) q.set(g.key, state[g.key].join(',')); });
    if (sort !== 'featured') q.set('sort', sort);
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString().replace(/%2C/g, ',') : ''));
  }

  root.addEventListener('change', function (e) {
    var f = e.target.closest('[data-filter]');
    if (f) {
      var k = f.getAttribute('data-filter'), i = state[k].indexOf(f.value);
      if (f.checked && i === -1) state[k].push(f.value); else if (!f.checked && i > -1) state[k].splice(i, 1);
      draw();
      var again = $('[data-filter="' + k + '"][value="' + f.value + '"]', root); if (again) again.focus();
    }
    if (e.target === sortEl) { sort = sortEl.value; draw(); }
  });
  root.addEventListener('click', function (e) {
    var u = e.target.closest('[data-unfilter]');
    if (u) { var k = u.getAttribute('data-unfilter'); state[k] = state[k].filter(function (v) { return v !== u.getAttribute('data-value'); }); draw(); return; }
    if (e.target.closest('[data-clear]')) { GROUPS.forEach(function (g) { state[g.key] = []; }); draw(); return; }
    if (e.target.closest('[data-filters-toggle]')) { root.classList.toggle('filters-open'); return; }
    if (e.target.closest('[data-filters-done]')) { root.classList.remove('filters-open'); }
  });

  sortEl.value = sort;
  C.getProducts({ collection: fixed }).then(function (products) {
    ways = U.colourways(products);
    draw();
  }).catch(function () {
    count.textContent = '';
    grid.innerHTML = '<p class="load-fail">The watches could not be loaded. Please refresh the page.</p>';
  });
})();
