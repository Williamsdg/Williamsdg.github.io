/* Shop: working filters over the full catalogue, kept in the URL so every view can be linked. */
(function () {
  const { $, $$, card, esc } = FITUI;
  const M = FIT.M, A = window.FIT_ART;
  const PER = 24;
  const SHOW = [['best', 'Best sellers'], ['new', 'New arrivals'], ['staff', 'Staff picks'], ['sale', 'On sale'], ['edu', 'Learning toys'], ['outdoor', 'Outdoor play'], ['local', 'Fairhope and Alabama']];
  const q = new URLSearchParams(location.search);
  const list = k => (q.get(k) || '').split(',').map(s => s.trim()).filter(Boolean);
  const st = {
    q: q.get('q') || '', show: list('show'), age: list('age'), interest: list('interest'), price: list('price'),
    cat: list('cat'), brand: q.getAll('brand').flatMap(b => b.split('|')).filter(Boolean), skill: list('skill'), sort: q.get('sort') || 'featured',
  };
  let shown = PER;

  const opts = (o) => ({
    q: o.q, flags: o.show, ages: o.age, ints: o.interest, prices: o.price, cats: o.cat.map(Number), brands: o.brand, skills: o.skill.map(Number), sort: o.sort,
  });
  const without = k => Object.assign({}, st, { [k]: [] });
  const countFor = (k, vals) => {
    const base = FIT.filter(opts(without(k)));
    return vals.map(v => base.filter(p => test(k, v, p)).length);
  };
  function test(k, v, p) {
    if (k === 'age') return p.ages >> FIT.ageIdx(v) & 1;
    if (k === 'interest') return p.ints >> FIT.intIdx(v) & 1;
    if (k === 'price') { const b = FIT.PRICE_BANDS.find(x => x.id === v); return p.p >= b.min && p.p <= b.max; }
    if (k === 'cat') return p.cat === +v;
    if (k === 'brand') return p.v === v;
    if (k === 'skill') return p.skills >> +v & 1;
    if (k === 'show') return v === 'new' ? p.created >= FIT.NEW_SINCE : p.flags & FIT.F[v.toUpperCase()];
    return true;
  }

  const brandsAll = FIT.brandsCount();
  let brandQuery = '';
  const openGroups = new Set(['show', 'age', 'price']);

  function group(k, title, items, o) {
    o = o || {};
    const counts = countFor(k, items.map(i => i[0]));
    const rows = items.map((it, i) => {
      const [v, label, icon] = it, n = counts[i], on = st[k].includes(String(v));
      if (!n && !on && o.hideZero) return '';
      return `<label class="fopt"><input type="checkbox" data-k="${k}" value="${esc(v)}"${on ? ' checked' : ''}${!n && !on ? ' disabled' : ''}>${icon ? A.icon(icon) : ''}<span>${esc(label)}</span><span class="n">${n}</span></label>`;
    }).join('');
    const many = o.more && items.length > 8;
    return `<div class="fgroup"><fieldset><legend>${title}</legend>${o.pre || ''}<div class="fopts${many && !openGroups.has(k + '-all') ? ' more-hidden' : ''}" data-g="${k}">${rows}</div>${many ? `<button type="button" class="text-btn" data-more="${k}">${openGroups.has(k + '-all') ? 'Show fewer' : 'Show all ' + items.length}</button>` : ''}</fieldset></div>`;
  }

  function renderFilters() {
    const brands = brandsAll.filter(([b]) => !brandQuery || b.toLowerCase().includes(brandQuery.toLowerCase()) || st.brand.includes(b));
    const html =
      group('show', 'Show me', SHOW) +
      group('age', 'Age', M.ages.map(a => [a.id, a.label + ' (' + a.range + ')', A.AGE_ICON[a.id]])) +
      group('interest', 'Interest', M.interests.map(a => [a.id, a.label, A.INTEREST_ICON[a.id]]), { more: true }) +
      group('price', 'Price', FIT.PRICE_BANDS.map(b => [b.id, b.label])) +
      group('skill', 'Builds the skill', M.skills.map((s, i) => [String(i), s])) +
      group('cat', 'Category', M.cats.map((c, i) => [String(i), c]), { hideZero: true, more: true }) +
      group('brand', 'Brand', brands.slice(0, brandQuery ? 60 : 40).map(([b]) => [b, b]), { more: true, hideZero: true,
        pre: `<label class="sr" for="brand-q">Find a brand</label><input class="fbrand-search" id="brand-q" type="search" placeholder="Find a brand" value="${esc(brandQuery)}">` });
    const f = $('#filter-form');
    const focusId = document.activeElement && document.activeElement.id;
    const pos = document.activeElement && document.activeElement.selectionStart;
    f.innerHTML = html;
    if (focusId === 'brand-q') { const i = $('#brand-q'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) { /* ignore */ } }
  }

  function labelFor(k, v) {
    if (k === 'age') { const a = M.ages.find(x => x.id === v); return a ? a.label : v; }
    if (k === 'interest') { const a = M.interests.find(x => x.id === v); return a ? a.label : v; }
    if (k === 'price') { const b = FIT.PRICE_BANDS.find(x => x.id === v); return b ? b.label : v; }
    if (k === 'cat') return M.cats[+v] || v;
    if (k === 'skill') return M.skills[+v] || v;
    if (k === 'show') return (SHOW.find(s => s[0] === v) || [v, v])[1];
    return v;
  }

  function render(keepCount) {
    if (!keepCount) shown = PER;
    const L = FIT.filter(opts(st));
    $('#grid').innerHTML = L.length ? L.slice(0, shown).map((p, i) => card(p, { eager: i < 8 })).join('')
      : `<div class="no-results" style="grid-column:1/-1">${A.icon('squish')}<h2 style="font-size:30px">No toys match all of that</h2><p class="muted">Try removing a filter, or call a Toy Expert at ${FITUI.STORE.phone}. They know every shelf.</p><button type="button" class="btn btn-sun" id="clear-2">Clear all filters</button></div>`;
    const title = st.q ? `${L.length.toLocaleString()} ${L.length === 1 ? 'toy' : 'toys'} for “${esc(st.q)}”` : `${L.length.toLocaleString()} ${L.length === 1 ? 'toy' : 'toys'}`;
    $('#count-l').innerHTML = title;
    $('#done-n').textContent = L.length.toLocaleString() + ' toys';
    $('#more-wrap').hidden = shown >= L.length;
    $('#more-l').textContent = `Showing ${Math.min(shown, L.length)} of ${L.length.toLocaleString()}`;
    const chips = [];
    if (st.q) chips.push(['q', st.q, `Search: ${st.q}`]);
    ['show', 'age', 'interest', 'price', 'skill', 'cat', 'brand'].forEach(k => st[k].forEach(v => chips.push([k, v, labelFor(k, v)])));
    $('#active').innerHTML = chips.map(([k, v, l]) => `<span class="af">${esc(l)}<button type="button" data-rmf="${k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(l)}">&times;</button></span>`).join('') +
      (chips.length > 1 ? '<button type="button" class="text-btn" id="clear-all">Clear all</button>' : '');
    renderFilters();
    // heading tweaks for common entry points
    const h1 = $('.page-head h1');
    if (h1) {
      const only = chips.length === 1 ? chips[0] : null;
      h1.textContent = only && only[0] !== 'q' ? (only[0] === 'age' ? 'Toys for ' + only[2].toLowerCase() : only[0] === 'brand' ? only[2] : only[2]) : st.q ? 'Results for \u201c' + st.q + '\u201d' : 'Shop all toys';
      document.title = h1.textContent + ' | Fantasy Island Toys, Fairhope';
    }
    syncURL();
    FITUI.syncButtons();
  }

  function syncURL() {
    const p = new URLSearchParams();
    if (st.q) p.set('q', st.q);
    ['show', 'age', 'interest', 'price', 'skill', 'cat'].forEach(k => st[k].length && p.set(k, st[k].join(',')));
    if (st.brand.length) p.set('brand', st.brand.join('|'));
    if (st.sort !== 'featured') p.set('sort', st.sort);
    const s = p.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }

  document.addEventListener('change', e => {
    const i = e.target;
    if (i.dataset && i.dataset.k) {
      const k = i.dataset.k, v = i.value, arr = st[k];
      if (i.checked) { if (!arr.includes(v)) arr.push(v); } else st[k] = arr.filter(x => x !== v);
      render();
      const again = $(`[data-k="${k}"][value="${CSS.escape(v)}"]`); again && again.focus();
    }
    if (i.id === 'sort') { st.sort = i.value; render(); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'brand-q') { brandQuery = e.target.value; openGroups.add('brand-all'); renderFilters(); } });
  document.addEventListener('click', e => {
    const r = e.target.closest('[data-rmf]');
    if (r) { const k = r.dataset.rmf; if (k === 'q') { st.q = ''; $('#q').value = ''; } else st[k] = st[k].filter(x => x !== r.dataset.v); render(); return; }
    if (e.target.closest('#clear-all, #clear-2, #filters-clear')) { Object.assign(st, { q: '', show: [], age: [], interest: [], price: [], cat: [], brand: [], skill: [] }); $('#q').value = ''; render(); return; }
    const m = e.target.closest('[data-more]');
    if (m) { const k = m.dataset.more + '-all'; openGroups.has(k) ? openGroups.delete(k) : openGroups.add(k); renderFilters(); return; }
    if (e.target.closest('#more')) { shown += PER; render(true); return; }
    if (e.target.closest('#filters-open')) { $('#filters').classList.add('open'); $('.fsheet-head').hidden = false; document.body.style.overflow = 'hidden'; $('#filters-close').focus(); return; }
    if (e.target.closest('#filters-close, #filters-done')) { $('#filters').classList.remove('open'); document.body.style.overflow = ''; $('#filters-open').focus(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#filters').classList.contains('open')) { $('#filters').classList.remove('open'); document.body.style.overflow = ''; } });
  $('#sort').value = st.sort;
  render();
})();
