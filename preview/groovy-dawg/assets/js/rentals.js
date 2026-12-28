// Rentals: filter by category, wet-ready toggle, sort by price.
(function () {
  const GD = window.GD, { $, $$ } = GD;
  const chips = $$('[data-filter]'), wet = $('[data-wet-only]'), sortSel = $('[data-sort]');
  const blocks = $$('[data-block]'), sorted = $('[data-sorted]'), sortedGrid = $('[data-sorted-grid]'), empty = $('[data-empty]');
  const cards = $$('.pcard');
  const home = new Map(cards.map(c => [c, c.parentElement]));
  let cat = 'all';

  function apply() {
    const wetOnly = wet.checked, mode = sortSel.value;
    let shown = 0;
    cards.forEach(c => {
      const ok = (cat === 'all' || c.dataset.cat === cat) && (!wetOnly || c.dataset.wet === '1');
      c.hidden = !ok; if (ok) shown++;
    });
    if (mode === 'cat') {
      sorted.hidden = true;
      cards.forEach(c => { if (c.parentElement !== home.get(c)) home.get(c).appendChild(c); });
      // restore original order inside each grid
      blocks.forEach(b => { const g = $('.grid', b); [...cards].filter(c => home.get(c) === g).forEach(c => g.appendChild(c)); });
      blocks.forEach(b => { b.hidden = !$$('.pcard', b).some(c => !c.hidden); });
    } else {
      blocks.forEach(b => { b.hidden = true; });
      sorted.hidden = false;
      [...cards].sort((a, b) => (mode === 'lo' ? 1 : -1) * (a.dataset.price - b.dataset.price)).forEach(c => sortedGrid.appendChild(c));
    }
    empty.hidden = shown > 0;
  }
  function pick(k, scroll) {
    cat = k;
    chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.filter === k));
    apply();
    const chip = chips.find(c => c.dataset.filter === k);
    if (chip) chip.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (scroll) window.scrollTo({ top: $('.filters').offsetTop - 70, behavior: GD.reduce ? 'auto' : 'smooth' });
  }
  chips.forEach(c => c.addEventListener('click', () => { pick(c.dataset.filter, true); history.replaceState(null, '', c.dataset.filter === 'all' ? location.pathname : '#' + c.dataset.filter); }));
  wet.addEventListener('change', apply);
  sortSel.addEventListener('change', apply);

  function fromHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return;
    if (chips.some(c => c.dataset.filter === h)) { pick(h, true); return; }
    const card = document.getElementById(h);
    if (card && card.classList.contains('pcard')) {
      pick('all');
      setTimeout(() => { card.scrollIntoView({ block: 'center' }); GD.openDetails(card.dataset.id); }, 60);
    }
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
