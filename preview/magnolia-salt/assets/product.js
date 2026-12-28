/* Product page — product.html?p=<handle> mirrors /products/<handle> on Shopify. */
(function () {
  'use strict';
  const M = window.MS; if (!M) return;
  const { D, P, $, $$, esc, money, img, srcset, card } = M;
  const h = new URLSearchParams(location.search).get('p');
  const p = P(h);
  const root = $('#pdp');
  if (!p) {
    root.style.display = 'block';
    root.innerHTML = '<div class="empty" style="padding:80px 0">' + (window.MS_SPRIG || '') + '<h1 class="h-m" style="margin-bottom:10px">This piece isn’t in the shop right now</h1><p class="small" style="margin:0 0 20px">It may have sold, or the link is out of date.</p><a class="btn" href="shop.html?c=new-arrivals">Shop new arrivals</a></div>';
    $('#pdp-more').hidden = true; return;
  }
  const ARROW_L = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', ARROW_R = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
  const COLTITLE = c => D.colMeta[c] ? D.colMeta[c].t : 'Shop';
  const home = p.c.find(c => !['new-arrivals', 'weekly-picks', 'home-featured', 'sale', 'clothing'].includes(c)) || p.c[0];
  document.title = p.t + ' | Magnolia + Salt';
  $('#crumbs').innerHTML = '<a href="index.html">Home</a> / <a href="shop.html?c=' + home + '">' + esc(COLTITLE(home)) + '</a> / <span>' + esc(p.t) + '</span>';
  // Their product copy, split into readable lines; wholesale pack counts are left out.
  const desc = ((window.MS_DESC || {})[h] || []).flatMap(l => l.split(/\s*•\s*/)).map(l => l.trim()).filter(l => l && !/prepack|in a pack of/i.test(l));
  let sel = M.defaultSel(p);
  const si = M.sizeIdx(p);

  const looks = (window.MS_LOOKS || []).filter(L => L.pieces.some(([x]) => x === h));
  const inTwoWays = ['high-waisted-dark-wash-bootcut', 'ineza-top', 'ms-modal-long-sleeve-v-neck-relaxed-fit-t-shirt-t249-white', 'mock-neckline-suede-top', 'trench-jacket'].includes(h);

  root.innerHTML =
    '<div class="gal"><div class="gal-thumbs" role="group" aria-label="Photos">' + p.im.map((im, i) => '<button type="button" data-g="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + p.im.length + '"' + (i ? '' : ' aria-current="true"') + '><img src="' + img(im[0], 160) + '" alt="" loading="lazy"></button>').join('') + '</div>' +
    '<div><div class="gal-main"><div class="gal-track" id="track" style="aspect-ratio:' + (p.im[0] ? Math.min(1, Math.max(0.66, p.im[0][1] / p.im[0][2])).toFixed(3) : '0.8') + '" tabindex="0" aria-label="' + esc(p.t) + ' photos, swipe or use arrow keys">' + p.im.map((im, i) => '<figure data-zoom-src="' + img(im[0], 1600) + '"><img src="' + img(im[0], 900) + '" srcset="' + srcset(im[0], [540, 720, 900, 1200, 1600]) + '" sizes="(max-width:980px) 100vw, 52vw" alt="' + esc(p.t) + (p.im.length > 1 ? ', photo ' + (i + 1) : '') + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '></figure>').join('') + '</div>' +
    (p.im.length > 1 ? '<div class="gal-arrows"><button type="button" data-step="-1" aria-label="Previous photo">' + ARROW_L + '</button><button type="button" data-step="1" aria-label="Next photo">' + ARROW_R + '</button></div><span class="gal-count" id="gcount">1 / ' + p.im.length + '</span>' : '') + '</div>' +
    (p.im.length > 1 ? '<div class="gal-dots" aria-hidden="true">' + p.im.map((x, i) => '<i' + (i ? '' : ' class="on"') + '></i>').join('') + '</div>' : '') + '</div></div>' +
    '<div class="pdp-info"><div class="ven">' + esc(p.ven) + '</div><h1>' + esc(p.t) + '</h1><div class="price' + (p.cp ? ' sale' : '') + '" id="pp"></div><div class="stock" id="stock"></div>' +
    '<div id="opts"></div><div class="pdp-buy"><button type="button" class="btn" id="add"></button>' +
    (inTwoWays ? '<a class="btn ghost" href="index.html#two-ways">Style it two ways</a>' : '') + '</div>' +
    '<div class="perks"><div><svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg><span>Complimentary shipping on orders over $100.</span></div><div><svg viewBox="0 0 24 24"><path d="M4 10l8-6 8 6v10H4z"/><path d="M10 20v-6h4v6"/></svg><span>Free local pickup at 215 N Court St, Florence. Tuesday to Saturday, 10 to 5.</span></div></div>' +
    (looks.length ? looks.map(L => '<a class="in-look" href="index.html?look=' + L.id + '#looks"><img src="assets/img/' + L.photo + '-600.webp" alt=""><div><b>' + esc(L.name) + '</b><span>Styled in their December look with ' + (L.pieces.length - 1) + ' other piece' + (L.pieces.length > 2 ? 's' : '') + '. Shop the whole look.</span></div></a>').join('') : '') +
    '<div class="acc">' +
    (desc.length ? '<details open><summary>Details</summary><div class="acc-b">' + desc.map(l => '<p>' + esc(l) + '</p>').join('') + '</div></details>' : '') +
    '<details><summary>Shipping &amp; pickup</summary><div class="acc-b"><p>Complimentary shipping on orders over $100. Prefer to skip the wait? Free local pickup is available in Florence, AL.</p></div></details>' +
    '<details><summary>Returns &amp; exchanges</summary><div class="acc-b"><p>We accept returns on clothing &amp; shoes in unused, perfect condition with tags attached, for exchange or store credit only, within 14 days. No exchanges or store credit on jewelry.</p></div></details>' +
    '</div></div>';

  function draw() {
    const v = M.resolve(p, sel);
    const price = v ? v[2] : p.pr, cmp = v ? v[4] : p.cp;
    $('#pp').innerHTML = money(price) + (cmp > price ? '<span class="was">' + money(cmp) + '</span>' : '');
    if (si >= 0) {
      const vals = M.optionValues(p, si), ok = vals.filter(val => p.v.some(x => x[3] && x[1][si] === val)).length;
      $('#stock').textContent = !p.av ? 'Sold out in every size right now.' : ok === vals.length ? 'Every size in stock.' : ok + ' of ' + vals.length + ' sizes in stock.';
    } else $('#stock').textContent = p.av ? 'In stock.' : 'Sold out right now.';
    $('#opts').innerHTML = M.chipsHTML(p, sel, 'pd');
    const b = $('#add');
    if (!p.av) { b.textContent = 'Sold out'; b.disabled = true; }
    else if (!v) { b.textContent = 'Choose ' + p.o.filter((o, i) => sel[i] == null).join(' & ').toLowerCase(); b.disabled = false; }
    else if (!v[3]) { b.textContent = 'Sold out in this ' + (si >= 0 ? 'size' : 'option'); b.disabled = true; }
    else { b.textContent = 'Add to bag, ' + money(v[2]); b.disabled = false; }
  }
  draw();
  document.addEventListener('click', e => {
    const c = e.target.closest('.chip[data-k="pd"]');
    if (c) {
      if (c.classList.contains('out')) return;
      const i = +c.dataset.i; sel[i] = sel[i] === c.dataset.val ? null : c.dataset.val; draw();
      const again = $('.chip[data-k="pd"][data-i="' + i + '"][data-val="' + CSS.escape(c.dataset.val) + '"]'); again && again.focus();
      const ci = M.optIndex(p, 'Color'); if (ci === i && sel[i]) { const v = p.v.find(x => x[1][ci] === sel[i] && x[5] >= 0); if (v) go(v[5]); }
      return;
    }
    if (e.target.closest('#add')) {
      const v = M.resolve(p, sel);
      if (!v) { const miss = p.o.findIndex((o, i) => sel[i] == null); const f = $('.chip[data-k="pd"][data-i="' + miss + '"]:not(.out)'); f && f.focus(); M.toast('Choose a ' + p.o[miss].toLowerCase() + ' first'); return; }
      M.cart.add([{ id: v[0], q: 1 }]); M.toast('Added ' + p.t, 'View bag', () => M.openDrawer('bag'));
    }
    const g = e.target.closest('[data-g]'); if (g) go(+g.dataset.g);
    const st = e.target.closest('[data-step]'); if (st) go(cur + +st.dataset.step);
    const z = e.target.closest('[data-zoom-src]'); if (z) M.openLight(z.dataset.zoomSrc, p.t);
  });

  // gallery
  const track = $('#track'); let cur = 0;
  function go(i) { i = Math.max(0, Math.min(p.im.length - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / track.clientWidth); if (i === cur) return; cur = i;
    $$('.gal-thumbs button').forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    $$('.gal-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    const gc = $('#gcount'); gc && (gc.textContent = (i + 1) + ' / ' + p.im.length);
  }, { passive: true });
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });

  // complete the look (their December looks) + more from the collection
  if (looks.length) {
    const L = looks[0];
    $('#pdp-look').hidden = false;
    $('#look-h').textContent = 'Complete the look';
    $('#look-l').textContent = 'From their December look, ' + L.name.replace(/^The /, 'the ') + '.';
    $('#rail-look').innerHTML = L.pieces.filter(([x]) => x !== h).map(([x]) => card(x)).join('');
  }
  const more = D.cols[home].filter(x => x !== h && P(x).av).slice(0, 10);
  $('#more-h').textContent = 'More ' + COLTITLE(home).toLowerCase();
  $('#more-link').href = 'shop.html?c=' + home; $('#more-link').textContent = 'Shop all ' + COLTITLE(home).toLowerCase();
  $('#rail-more').innerHTML = more.map(x => card(x)).join('');
  if (!more.length) $('#pdp-more').hidden = true;
})();
