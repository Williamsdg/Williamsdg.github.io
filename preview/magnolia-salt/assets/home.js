/* Homepage sections. Everything renders from MS_DATA (their live feed) and MS_LOOKS (their December looks). */
(function () {
  'use strict';
  const M = window.MS; if (!M) return;
  const { D, P, $, $$, esc, money, img, card } = M;
  const avail = h => P(h) && P(h).av;

  /* hero: one orchestrated entrance once the display face is ready */
  const hero = $('.hero');
  if (hero) {
    const go = () => requestAnimationFrame(() => hero.classList.add('go'));
    (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]) : Promise.resolve()).then(go);
  }

  /* new arrivals (their collection, in their order) */
  const rn = $('#rail-new');
  if (rn) { rn.innerHTML = D.cols['new-arrivals'].map(h => card(h, { noNew: true })).join(''); }

  /* collection index: typographic list + an arched peek that follows hover/focus */
  const INDEX = [['clothing', 'Clothing'], ['dresses', 'Dresses'], ['tops', 'Tops'], ['sweaters', 'Sweaters'], ['bottoms', 'Bottoms'], ['skirts', 'Skirts'], ['outerwear', 'Outerwear'],
    ['sets', 'Sets'], ['shoes', 'Shoes'], ['jewelry', 'Jewelry'], ['handbags', 'Handbags'], ['scarves', 'Scarves'], ['sale', 'Sale']];
  const PEEK = { clothing: 'mock-neckline-suede-top', dresses: '37260-fringed-detail-gold-button-double-pocket-tweed-dress', tops: 'sleeveless-floral-pattern-top', sweaters: 'gingham-print-trim-button-knit-sweater-cardigan-fw26-s-xl',
    bottoms: 'ms-30-better-butter-wide-leg-jean-in-espresso', skirts: 'stretched-suede-a-line-midi-skirt-fsk0023', outerwear: 'trench-jacket', sets: null, shoes: 'ms-the-soho-wine-ballet-fall-flat-with-buckle-wine',
    jewelry: 'baroque-pearl-earrings-gold-jdprln4', handbags: 'rubis-black-italian-leather-crossbody-handbag', scarves: 'brown-leopard-wild-rag-western-scarf', sale: null };
  const peekFor = c => { const h = PEEK[c] && P(PEEK[c]) ? PEEK[c] : (D.cols[c].find(avail) || D.cols[c][0]); const p = P(h); const i = h === 'brown-leopard-wild-rag-western-scarf' ? 3 : 0; return (p.im[i] || p.im[0])[0]; };
  const idx = $('#index');
  if (idx) {
    const li = ([c, t]) => '<li><a href="shop.html?c=' + c + '" data-peek="' + c + '"><span class="nm">' + t + '</span><span class="ct">' + D.colMeta[c].n + ' pieces</span></a></li>';
    const half = Math.ceil(INDEX.length / 2);
    idx.innerHTML = '<ul class="list">' + INDEX.slice(0, half).map(li).join('') + '</ul><ul class="list">' + INDEX.slice(half).map(li).join('') + '</ul>' +
      '<figure class="index-peek" aria-hidden="true"><img alt="" src="' + img(peekFor('clothing'), 700) + '"><figcaption>Clothing</figcaption></figure>' +
      '<div class="index-tiles">' + INDEX.map(([c, t]) => '<a href="shop.html?c=' + c + '"><div class="im"><img src="' + img(peekFor(c), 480) + '" alt="" loading="lazy"></div><b>' + t + '<span>' + D.colMeta[c].n + '</span></b></a>').join('') + '</div>';
    const fig = $('.index-peek', idx), pim = $('img', fig), cap = $('figcaption', fig);
    let cur = 'clothing';
    const show = c => {
      if (c === cur) return; cur = c;
      const n = new Image(); n.src = img(peekFor(c), 700); n.alt = '';
      n.style.opacity = 0; fig.insertBefore(n, cap);
      n.onload = () => { requestAnimationFrame(() => { n.style.opacity = 1; }); setTimeout(() => { $$('img', fig).slice(0, -1).forEach(o => o.remove()); }, 500); };
      cap.textContent = INDEX.find(x => x[0] === c)[1];
    };
    idx.addEventListener('mouseover', e => { const a = e.target.closest('[data-peek]'); a && show(a.dataset.peek); });
    idx.addEventListener('focusin', e => { const a = e.target.closest('[data-peek]'); a && show(a.dataset.peek); });
  }

  /* weekly picks (their collection) */
  const pg = $('#picks-grid');
  if (pg) pg.insertAdjacentHTML('beforeend', D.cols['weekly-picks'].map(h => card(h, { sizes: '(max-width:980px) 46vw, 30vw' })).join(''));

  /* their December looks */
  const LOOKS = window.MS_LOOKS || [];
  const lookTotal = L => L.pieces.reduce((a, [h, pref]) => { const p = P(h); const v = M.resolve(p, M.defaultSel(p, pref)); return a + (v ? v[2] : p.pr); }, 0);
  const rl = $('#rail-looks');
  if (rl) {
    rl.innerHTML = LOOKS.map((L, k) => '<button type="button" class="look-card" data-look-open="' + k + '" aria-label="Shop ' + esc(L.name) + ', ' + L.pieces.length + ' pieces">' +
      '<div class="lm"><img src="assets/img/' + L.photo + '-600.webp" srcset="assets/img/' + L.photo + '-600.webp 600w, assets/img/' + L.photo + '-1122.webp 1122w" sizes="(max-width:980px) 58vw, 27vw" alt="" loading="lazy"></div>' +
      '<div class="lt"><b>' + esc(L.name) + '</b><span class="price">' + money(lookTotal(L)) + '</span></div><div class="ls">' + L.pieces.length + ' pieces, shop each one</div>' +
      '<div class="lstrip">' + L.pieces.slice(0, 5).map(([h]) => '<img src="' + img(P(h).im[0][0], 120) + '" alt="" loading="lazy">').join('') + '</div></button>').join('');
  }
  let LS = null; // open look state
  function openLook(k) {
    const L = LOOKS[k];
    LS = { k, items: L.pieces.map(([h, pref]) => ({ h, sel: M.defaultSel(P(h), pref), inc: P(h).av })) };
    $('#look-title').textContent = L.name;
    drawLook(); M.openDrawer('look');
  }
  function drawLook() {
    const L = LOOKS[LS.k];
    $('#look-body').innerHTML = '<div style="display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr);gap:18px;align-items:start;padding:12px 0 6px"><img src="assets/img/' + L.photo + '-600.webp" alt="' + esc(L.name) + ' on a dress form in the shop" style="width:100%;border-radius:2px;cursor:zoom-in" data-zoom="assets/img/' + L.photo + '-1122.webp"><p class="small" style="margin:0;color:var(--ink-2)">From the Magnolia + Salt December look. Choose a size for each piece you want, or leave a piece out.</p></div>' +
      L.pieces.map(([h], i) => {
        const it = LS.items[i], p = P(h), v = M.resolve(p, it.sel);
        return '<div class="piece' + (it.inc ? '' : ' off') + '" id="lk-p' + i + '" style="grid-template-columns:58px minmax(0,1fr) auto"><img class="p-thumb" src="' + img(M.variantImage(p, v), 140) + '" alt="" loading="lazy">' +
          '<div class="p-main"><a class="p-title" href="product.html?p=' + h + '">' + esc(p.t) + '</a><div class="p-ven">' + esc(p.ven) + '</div></div>' +
          '<div class="p-right"><span class="price">' + money(v ? v[2] : p.pr) + '</span>' + (p.av ? '<label class="p-inc"><input type="checkbox" data-lk-inc="' + i + '"' + (it.inc ? ' checked' : '') + '> Add</label>' : '<span class="p-need" style="margin:0">Sold out</span>') + '</div>' +
          '<div class="p-opts" style="grid-column:2/-1">' + (p.av ? M.chipsHTML(p, it.sel, 'lk' + i) : '') + '<div class="p-need" data-need hidden>Choose a size for this piece.</div></div></div>';
      }).join('');
    const inc = LS.items.map((x, i) => i).filter(i => LS.items[i].inc);
    const total = inc.reduce((a, i) => { const p = P(LS.items[i].h), v = M.resolve(p, LS.items[i].sel); return a + (v ? v[2] : p.pr); }, 0);
    const need = inc.filter(i => !M.resolve(P(LS.items[i].h), LS.items[i].sel));
    $('#look-foot').innerHTML = '<div class="sum-row"><span>' + inc.length + ' of ' + L.pieces.length + ' pieces</span><span class="price">' + money(total) + '</span></div><button type="button" class="btn block" data-lk-add' + (inc.length ? '' : ' disabled') + '>' + (need.length ? 'Choose ' + need.length + ' size' + (need.length > 1 ? 's' : '') : 'Add ' + inc.length + ' piece' + (inc.length === 1 ? '' : 's') + ' to bag') + '</button>';
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-look-open]'); if (o) { openLook(+o.dataset.lookOpen); return; }
    const z = e.target.closest('[data-zoom]'); if (z) { M.openLight(z.dataset.zoom, z.alt); return; }
    if (!LS) return;
    const c = e.target.closest('.chip[data-k^="lk"]');
    if (c) { if (c.classList.contains('out')) return; const i = +c.dataset.k.slice(2), oi = +c.dataset.i, it = LS.items[i]; it.sel[oi] = it.sel[oi] === c.dataset.val ? null : c.dataset.val; const y = $('#look-body').scrollTop; drawLook(); $('#look-body').scrollTop = y; const a = $('#lk-p' + i + ' .chip[data-i="' + oi + '"][data-val="' + CSS.escape(c.dataset.val) + '"]'); a && a.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-lk-add]')) {
      const inc = LS.items.map((x, i) => i).filter(i => LS.items[i].inc);
      const need = inc.filter(i => !M.resolve(P(LS.items[i].h), LS.items[i].sel));
      if (need.length) { need.forEach(i => { const n = $('#lk-p' + i + ' [data-need]'); n.hidden = false; }); $('#lk-p' + need[0]).scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      M.cart.add(inc.map(i => ({ id: M.resolve(P(LS.items[i].h), LS.items[i].sel)[0], q: 1 })));
      M.closeAll(); M.toast('Added ' + inc.length + ' pieces to your bag', 'View bag', () => M.openDrawer('bag'));
    }
  });
  const deep = new URLSearchParams(location.search).get('look');
  if (deep) { const k = LOOKS.findIndex(L => L.id === deep); if (k >= 0) setTimeout(() => openLook(k), 400); }
  document.addEventListener('change', e => { const c = e.target.closest('[data-lk-inc]'); if (c && LS) { LS.items[+c.dataset.lkInc].inc = c.checked; const y = $('#look-body').scrollTop; drawLook(); $('#look-body').scrollTop = y; } });

  /* seasonal wardrobe essentials: the season comes from today's date */
  const m = new Date().getMonth() + 1;
  const SEASON = m === 12 || m <= 2 ? ['Winter', [['sweaters', 'Sweaters'], ['outerwear', 'Outerwear'], ['scarves', 'Scarves'], ['pajamas', 'Pajamas']], 'The layers we reach for all season.']
    : m <= 5 ? ['Spring', [['dresses', 'Dresses'], ['tops', 'Tops'], ['skirts', 'Skirts'], ['sets', 'Sets']], 'Lighter layers for porch evenings.']
      : m <= 8 ? ['Summer', [['dresses', 'Dresses'], ['tops', 'Tops'], ['sets', 'Sets'], ['shoes', 'Shoes']], 'Easy pieces for lake weekends.']
        : ['Fall', [['sweaters', 'Sweaters'], ['outerwear', 'Outerwear'], ['bottoms', 'Bottoms'], ['skirts', 'Skirts']], 'The first layers of the season.'];
  const eh = $('#ess-h'), et = $('#ess-tabs'), eg = $('#ess-grid');
  if (eh && et && eg) {
    eh.textContent = SEASON[0] + ' wardrobe essentials';
    $('#essentials .lede').textContent = SEASON[2];
    et.innerHTML = SEASON[1].map(([c, t], i) => '<button type="button" class="tab" role="tab" id="ess-t' + i + '" aria-selected="' + (i === 0) + '" data-ess="' + c + '"' + (i ? ' tabindex="-1"' : '') + '>' + t + '</button>').join('');
    const draw = c => {
      const t = SEASON[1].find(x => x[0] === c)[1];
      const hs = D.cols[c].filter(avail); const n = hs.length;
      eg.setAttribute('aria-labelledby', 'ess-t' + SEASON[1].findIndex(x => x[0] === c));
      eg.innerHTML = '<div class="ess-lead" style="grid-row:span 2"><div><div class="n">' + n + '</div><p>' + t.toLowerCase() + ' in stock right now, from ' + D.colMeta[c].n + ' in the collection.</p></div><a class="btn ghost" href="shop.html?c=' + c + '">Shop ' + t.toLowerCase() + '</a></div>' +
        hs.slice(0, 6).map(h => card(h, { sizes: '(max-width:640px) 46vw, 20vw' })).join('');
    };
    et.addEventListener('click', e => { const b = e.target.closest('[data-ess]'); if (!b) return; $$('.tab', et).forEach(x => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; }); draw(b.dataset.ess); });
    et.addEventListener('keydown', e => { if (!/Arrow(Left|Right)/.test(e.key)) return; const bs = $$('.tab', et), i = bs.indexOf(document.activeElement); const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click(); });
    draw(SEASON[1][0][0]);
  }

  /* jewelry tray + handbags */
  const TRAY = ['lover-stone-heart-hoops-pink-shell', 'chunky-monaco-bracelet-gold-one-size', 'conch-shell-earrings-pink-conch-gold-one-size', 'islander-pearl-bracelet-gold', 'on-point-click-hoop-gld-one-size',
    'baroque-pearl-necklace-pearl-one-size-15-2-jdprln4', 'valentina-bracelet-gld-one-size', 'queens-cross-necklace-gold-one-size', 'claudia-huggie-mixed-metal'].filter(h => P(h));
  const tray = $('#tray');
  if (tray) tray.innerHTML = TRAY.map(h => { const p = P(h); return '<a href="product.html?p=' + h + '"><div class="ti"><img src="' + img(p.im[0][0], 400) + '" alt="" loading="lazy"></div><div class="tn">' + esc(p.t) + '</div><div class="tp">' + money(p.pr) + '</div></a>'; }).join('');
  const BAGS = ['rubis-black-italian-leather-crossbody-handbag', 'lola-italian-python-embossed-leather-bag-emerald-green', 'nora-italian-leather-handbag-khaki-dark-brown', '2883'].filter(h => P(h));
  const bags = $('#bags');
  if (bags) bags.innerHTML = BAGS.map(h => card(h, { sizes: '(max-width:980px) 46vw, 22vw' })).join('');
})();
