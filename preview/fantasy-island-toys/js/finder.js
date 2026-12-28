/* Gift Finder: age + interests + budget -> a shelf of ideas, kept in the URL. */
(function () {
  const { $, $$, card, esc } = FITUI;
  const form = $('#finder');
  const q = new URLSearchParams(location.search);
  (q.get('age') ? [q.get('age')] : []).forEach(v => { const i = $(`input[name=age][value="${CSS.escape(v)}"]`); if (i) i.checked = true; });
  (q.get('interest') || '').split(',').filter(Boolean).forEach(v => { const i = $(`input[name=int][value="${CSS.escape(v)}"]`); if (i) i.checked = true; });
  (q.get('price') || '').split(',').filter(Boolean).forEach(v => { const i = $(`input[name=price][value="${CSS.escape(v)}"]`); if (i) i.checked = true; });

  function run(scroll) {
    const age = (form.querySelector('input[name=age]:checked') || {}).value || '';
    const ints = $$('input[name=int]:checked', form).map(i => i.value);
    const prices = $$('input[name=price]:checked', form).map(i => i.value);
    // three interests max
    $$('input[name=int]', form).forEach(i => { i.disabled = !i.checked && ints.length >= 3; });
    const L = FIT.filter({ ages: age ? [age] : [], ints, prices }).filter(p => FIT.M.cats[p.cat] !== 'Jewelry & accessories' || ints.length);
    const parts = [];
    if (age) parts.push('for ' + FIT.M.ages.find(a => a.id === age).label.toLowerCase());
    if (ints.length) parts.push('who love ' + ints.map(id => FIT.M.interests.find(a => a.id === id).label.toLowerCase()).join(' or '));
    if (prices.length) parts.push(prices.map(id => FIT.PRICE_BANDS.find(b => b.id === id).label.toLowerCase()).join(' or '));
    $('#res-l').textContent = L.length ? `${L.length.toLocaleString()} ${L.length === 1 ? "idea" : "ideas"}${parts.length ? ' ' + parts.join(', ') : ''}. ${L.length > 12 ? 'Here are the top 12.' : ''}`.trim() : 'Nothing matches all of that. Try another budget or fewer interests.';
    $('#res-cards').innerHTML = L.slice(0, 12).map(p => card(p)).join('');
    const p = new URLSearchParams();
    if (age) p.set('age', age); if (ints.length) p.set('interest', ints.join(',')); if (prices.length) p.set('price', prices.join(','));
    $('#res-all').href = 'shop.html' + (p.toString() ? '?' + p : '');
    $('#res-all').hidden = !L.length;
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    FITUI.syncButtons();
    if (scroll && age && innerWidth > 920) { /* keep place: results update below */ }
  }
  form.addEventListener('change', () => run(true));
  run(false);
})();
