/* Product page: toy.html?h=<handle> */
(function () {
  const { $, $$, card, esc, initRails, STORE } = FITUI;
  const A = window.FIT_ART, M = FIT.M;
  const h = new URLSearchParams(location.search).get('h');
  const p = h && FIT.get(h);
  const info = $('#toy-info');
  if (!p) {
    info.innerHTML = `<h1>We couldn’t find that toy</h1><p class="lede">It may have sold out or moved shelves.</p><p><a class="btn btn-sun" href="shop.html">Browse all toys</a></p>`;
    $('#g-main').closest('.gallery-main').innerHTML = A.icon('squish', 'ic', 'A puzzled squishy toy');
    return;
  }
  document.title = p.t + ' | Fantasy Island Toys, Fairhope';
  $('#crumb-t').textContent = p.t;
  const main = $('#g-main');
  main.src = FIT.img(p.img, 800); main.alt = p.t;

  const ages = M.ages.filter((a, i) => p.ages >> i & 1);
  const ints = M.interests.filter((a, i) => p.ints >> i & 1);
  const skills = M.skills.filter((s, i) => p.skills >> i & 1);
  const sale = p.c > p.p, inB = FITS.inBucket(p.h);

  info.innerHTML = `
    <p class="toy-brand"><a href="shop.html?brand=${encodeURIComponent(p.v)}">${esc(p.v)}</a></p>
    <h1>${esc(p.t)}</h1>
    <div class="toy-price"><span class="tag${sale ? ' sale' : ''}">${FIT.money(p.p)}</span>${sale ? `<span class="was"><span class="sr">was </span>${FIT.money(p.c)}</span>` : ''}</div>
    <div id="variant-slot"></div>
    <div class="toy-buy"><div class="qty" role="group" aria-label="Quantity"><button type="button" id="q-minus" aria-label="One fewer">&minus;</button><output id="q-out">1</output><button type="button" id="q-plus" aria-label="One more">+</button></div>
      <button type="button" class="btn btn-red" data-act="cart" data-h="${esc(p.h)}" data-qty="#q-val" data-variant="#variant">Add to cart</button></div>
    <input type="hidden" id="q-val" value="1">
    <div class="toy-more">
      <button type="button" class="btn ${inB ? 'in-bucket' : 'btn-sun'}" data-act="bucket" data-h="${esc(p.h)}" data-keep-label="1" aria-pressed="${inB}">${A.icon('pail')}<span class="bk-l">${inB ? 'In your Birthday Bucket' : 'Add to Birthday Bucket'}</span></button>
      <button type="button" class="btn" data-act="wish" data-h="${esc(p.h)}" aria-pressed="${FITS.inWish(p.h)}"><span class="wl">${FITS.inWish(p.h) ? 'Saved to wishlist' : 'Save to wishlist'}</span></button>
    </div>
    <div class="fit-for">
      ${ages.length ? `<div><h2>Good for</h2><div class="chips">${ages.map(a => `<a class="chip" href="shop.html?age=${a.id}">${A.icon(A.AGE_ICON[a.id])}${esc(a.label)} ${a.range}</a>`).join('')}</div></div>` : ''}
      ${ints.length ? `<div><h2>For kids who love</h2><div class="chips">${ints.slice(0, 5).map(a => `<a class="chip" href="shop.html?interest=${a.id}">${esc(a.label)}</a>`).join('')}</div></div>` : ''}
      ${skills.length ? `<div><h2>Builds</h2><div class="chips">${skills.map(s => `<a class="chip" href="shop.html?skill=${M.skills.indexOf(s)}">${esc(s)}</a>`).join('')}</div></div>` : ''}
    </div>
    <div class="expert">${A.icon('bear')}<p><b>Questions about this toy?</b> Call a Toy Expert at <a href="tel:${STORE.tel}">${STORE.phone}</a>, or ask for it wrapped and ready with Birthday Express.</p></div>
    <div class="desc" id="desc"><p class="muted">Loading the description…</p></div>
    ${p.sku ? `<p class="small muted" style="margin-top:14px">Item number ${esc(p.sku)}</p>` : ''}`;

  // quantity
  let qty = 1;
  const setQ = n => { qty = Math.max(1, Math.min(20, n)); $('#q-out').textContent = qty; $('#q-val').value = qty; };
  $('#q-minus').onclick = () => setQ(qty - 1); $('#q-plus').onclick = () => setQ(qty + 1);

  const relabel = () => {
    const on = FITS.inBucket(p.h), w = FITS.inWish(p.h);
    const b = $('.toy-more [data-act="bucket"]'); b.classList.toggle('in-bucket', on); b.classList.toggle('btn-sun', !on); $('.bk-l', b).textContent = on ? 'In your Birthday Bucket' : 'Add to Birthday Bucket';
    $('.toy-more .wl').textContent = w ? 'Saved to wishlist' : 'Save to wishlist';
  };
  document.addEventListener('fit:change', relabel);

  // description, extra photos, variants
  FIT.desc(p.h).then(([d, imgs, , variants]) => {
    const paras = (d || '').split('\n').filter(Boolean);
    const bullets = paras.filter(x => x.startsWith('•')), text = paras.filter(x => !x.startsWith('•'));
    $('#desc').innerHTML = `<h2 style="font-size:28px;margin-bottom:12px">About this toy</h2>` + (text.map(t => `<p>${esc(t)}</p>`).join('') +
      (bullets.length ? `<ul>${bullets.map(b => `<li>${esc(b.replace(/^•\s*/, ''))}</li>`).join('')}</ul>` : '') || '<p class="muted">Ask a Toy Expert for details on this one.</p>');
    const all = [p.img].concat(imgs || []);
    if (all.length > 1) {
      $('#thumbs').innerHTML = all.map((src, i) => `<button type="button" data-src="${esc(src)}" aria-label="Photo ${i + 1} of ${all.length}" aria-current="${i === 0}"><img src="${FIT.img(src, 160)}" alt=""></button>`).join('');
      $$('#thumbs button').forEach(b => b.onclick = () => { main.src = FIT.img(b.dataset.src, 800); $$('#thumbs button').forEach(x => x.setAttribute('aria-current', x === b)); });
    }
    if (variants && variants.length > 1) {
      $('#variant-slot').innerHTML = `<div class="toy-variant"><label for="variant">Choose a style</label><span class="sel" style="width:100%"><select id="variant">${variants.map(v => `<option>${esc(v)}</option>`).join('')}</select></span></div>`;
    }
  });

  // related: same interests and overlapping ages
  const rel = FIT.all().filter(x => x !== p && (x.ints & p.ints) && (!p.ages || (x.ages & p.ages)))
    .sort((a, b) => (popcount(b.ints & p.ints) - popcount(a.ints & p.ints)) || (b.v === p.v) - (a.v === p.v) || a.i - b.i).slice(0, 12);
  function popcount(n) { let c = 0; while (n) { c += n & 1; n >>>= 1; } return c; }
  $('#rel').innerHTML = (rel.length ? rel : FIT.all().slice(0, 12)).map(x => card(x)).join('');
  initRails(document);
  FITUI.syncButtons();
})();
