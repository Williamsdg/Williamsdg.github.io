/* Collection page — shop.html?c=<collection handle> mirrors /collections/<handle> on Shopify. */
(function () {
  'use strict';
  const M = window.MS; if (!M) return;
  const { D, P, $, esc, card } = M;
  const CHIPS = ['new-arrivals', 'clothing', 'dresses', 'tops', 'sweaters', 'bottoms', 'skirts', 'outerwear', 'sets', 'pajamas', 'shoes', 'jewelry', 'handbags', 'scarves', 'sale'];
  const LEDE = { 'new-arrivals': 'The newest pieces in the shop.', sale: 'Marked down, while sizes last.' };
  const q = new URLSearchParams(location.search);
  let c = D.cols[q.get('c')] ? q.get('c') : null;
  let sort = q.get('sort') || 'featured', inStock = q.get('all') !== '1', shown = 24;
  $('#sort').value = sort; $('#instock').checked = inStock;

  const all = () => c ? D.cols[c] : Object.keys(D.p);
  function list() {
    let hs = all().filter(h => P(h));
    if (inStock) hs = hs.filter(h => P(h).av);
    if (sort === 'new') hs = hs.slice().sort((a, b) => P(b).ca.localeCompare(P(a).ca));
    if (sort === 'low') hs = hs.slice().sort((a, b) => P(a).pr - P(b).pr);
    if (sort === 'high') hs = hs.slice().sort((a, b) => P(b).pr - P(a).pr);
    return hs;
  }
  function render() {
    const title = c ? D.colMeta[c].t : 'Everything';
    document.title = title + ' | Magnolia + Salt';
    $('#col-title').textContent = title; $('#crumb').textContent = title;
    const total = all().length, avail = all().filter(h => P(h) && P(h).av).length;
    $('#col-lede').textContent = (LEDE[c] ? LEDE[c] + ' ' : '') + avail + ' of ' + total + ' pieces in stock.';
    $('#cat-chips').innerHTML = '<a href="shop.html"' + (!c ? ' aria-current="page"' : '') + '>Everything<span>' + Object.keys(D.p).length + '</span></a>' +
      CHIPS.map(h => '<a href="shop.html?c=' + h + '"' + (h === c ? ' aria-current="page"' : '') + '>' + D.colMeta[h].t + '<span>' + D.colMeta[h].n + '</span></a>').join('');
    const hs = list();
    const promo = (!c || ['new-arrivals', 'clothing', 'bottoms'].includes(c)) && hs.length > 8;
    let html = hs.slice(0, shown).map(h => card(h, { sizes: '(max-width:980px) 46vw, 23vw' }));
    if (promo) html.splice(8, 0, '<div class="feature-row"><img src="assets/img/look-linen-1122.webp" alt="The linen stripe look on a dress form: striped top, dark bootcut jeans, camel mules and bag" loading="lazy" style="object-position:50% 35%"><div><h2 class="h-m">One piece, two ways</h2><p class="lede">Our High Waisted Dark Wash Bootcut, styled twice. Pick your sizes, swap the accessories and add the whole outfit at once.</p><p style="margin-top:22px"><a class="btn" href="index.html#two-ways">Style the bootcut</a></p></div></div>');
    $('#grid').innerHTML = html.join('') || '<div class="empty" style="grid-column:1/-1">' + (window.MS_SPRIG || '') + '<p class="serif" style="font-size:26px;margin:0 0 8px">Everything in ' + esc(title.toLowerCase()) + ' is sold out right now.</p><p class="small" style="margin:0 0 18px">You can still browse what sold.</p><button class="btn ghost" type="button" id="show-out">Show sold-out pieces</button></div>';
    $('#grid-foot').innerHTML = hs.length > shown ? '<p>Showing ' + shown + ' of ' + hs.length + '</p><button class="btn ghost" type="button" id="more">Show more</button>' : (hs.length ? '<p>Showing all ' + hs.length + '</p>' : '');
    const cur = $('#cat-chips [aria-current]'); cur && cur.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function sync() { const u = new URLSearchParams(); if (c) u.set('c', c); if (sort !== 'featured') u.set('sort', sort); if (!inStock) u.set('all', '1'); history.replaceState(null, '', 'shop.html' + (u.toString() ? '?' + u : '')); }
  $('#sort').addEventListener('change', e => { sort = e.target.value; shown = 24; sync(); render(); });
  $('#instock').addEventListener('change', e => { inStock = e.target.checked; shown = 24; sync(); render(); });
  document.addEventListener('click', e => {
    if (e.target.id === 'more') { shown += 24; render(); }
    if (e.target.id === 'show-out') { inStock = false; $('#instock').checked = false; sync(); render(); }
  });
  render();
})();
