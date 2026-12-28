/* One Piece, Two Ways — the signature feature.
   One anchor piece (their High Waisted Dark Wash Bootcut) and two complete outfits:
   look 0 = the pairing from THEIR December "Shop the Look" page; look 1 = concept styling made for this preview.
   Every price, size and stock state comes from MS_DATA (their live feed, fetched 2026-12-27). */
(function () {
  'use strict';
  const M = window.MS; if (!M) return;
  const { P, $, $$, esc, money, img } = M;
  const root = document.getElementById('two-ways'); if (!root) return;

  const ANCHOR = 'high-waisted-dark-wash-bootcut';
  // board photo per product (index into its images) and how it sits in a tile
  const IMG = { 'ms-modal-long-sleeve-v-neck-relaxed-fit-t-shirt-t249-white': 2, 'winona-quilted-multi-compartment-crossbody': 1, 'brown-leopard-wild-rag-western-scarf': 3, 'earth-tones-paisley-wild-rag-western-scarf': 1 };
  const CONTAIN = new Set(['sheena-07-knot-detail-mules', 'rubis-black-italian-leather-crossbody-handbag', 'islander-pearl-bracelet-gold', 'baroque-pearl-earrings-gold-jdprln4', 'winona-quilted-multi-compartment-crossbody', 'on-point-click-hoop-gld-one-size', 'on-point-click-hoop-silver', 'chunky-monaco-bracelet-gold-one-size', 'valentina-bracelet-gld-one-size', 'claudia-huggie-mixed-metal', 'americana-huggies-pink-conch-gold-one-size']);
  const POS = { 'ineza-top': [50, 64, '50% 14%'], 'ms-modal-long-sleeve-v-neck-relaxed-fit-t-shirt-t249-white': [50, 50, '50% 30%'], [ANCHOR]: [47, 60, '50% 70%'], 'mock-neckline-suede-top': [50, 46, '50% 10%'], 'trench-jacket': [52, 62, '50% 22%'], 'lizbeth-woven-knot-clutch': [44, 50, '50% 50%'] };
  const PREFER = { 'rubis-black-italian-leather-crossbody-handbag': { Color: 'Black' }, 'lizbeth-woven-knot-clutch': { Color: 'Black Ivory Checkerboard' } };

  const LOOKS = [
    { name: 'Linen & pearls', short: 'From their December look', kind: 'shop',
      credit: 'Paired by Magnolia + Salt for their December look. Photographed in the shop.',
      shopPhoto: { src: 'assets/img/look-linen-1122.webp', small: 'assets/img/look-linen-600.webp', pins: [[0, 37, 24], [1, 51, 17], [2, 44, 66], [3, 55, 94], [4, 38, 44]] },
      pieces: [
        { slot: 'a', role: 'Top', h: 'ineza-top' },
        { slot: 'b', role: 'Underneath', h: 'ms-modal-long-sleeve-v-neck-relaxed-fit-t-shirt-t249-white' },
        { slot: 'j', role: 'The one piece', h: ANCHOR },
        { slot: 's', role: 'Shoes', h: 'sheena-07-knot-detail-mules', alts: ['ms-the-soho-leopard-ballet-fall-flat-with-buckle-leopard'] },
        { slot: 'g', role: 'Bag', h: 'rubis-black-italian-leather-crossbody-handbag', prefer: { Color: 'Camel' }, alts: ['winona-quilted-multi-compartment-crossbody'] },
        { slot: 'e', role: 'Earrings', h: 'baroque-pearl-earrings-gold-jdprln4', alts: ['claudia-huggie-mixed-metal', 'americana-huggies-pink-conch-gold-one-size'] },
        { slot: 'r', role: 'Bracelet', h: 'islander-pearl-bracelet-gold', alts: ['valentina-bracelet-gld-one-size'] }
      ] },
    { name: 'Trench & boots', short: 'Concept styling', kind: 'concept',
      credit: 'Concept styling: a new pairing made for this preview from pieces in the shop today. Not one of their published looks.',
      pieces: [
        { slot: 'a', role: 'Top', h: 'mock-neckline-suede-top' },
        { slot: 'b', role: 'Layer', h: 'trench-jacket' },
        { slot: 'j', role: 'The one piece', h: ANCHOR },
        { slot: 's', role: 'Boots', h: 'ms-the-bronco-coffee-knee-high-embroidered-cowboy-fall-boot-coffee', alts: ['ms-the-soho-wine-ballet-fall-flat-with-buckle-wine'] },
        { slot: 'g', role: 'Bag', h: 'winona-quilted-multi-compartment-crossbody', alts: ['rubis-black-italian-leather-crossbody-handbag', 'lizbeth-woven-knot-clutch'] },
        { slot: 'e', role: 'Earrings', h: 'on-point-click-hoop-gld-one-size', alts: ['on-point-click-hoop-silver'] },
        { slot: 'r', role: 'Bracelet', h: 'chunky-monaco-bracelet-gold-one-size', alts: ['valentina-bracelet-gld-one-size'] },
        { slot: 'x', role: 'Wild rag', h: 'brown-leopard-wild-rag-western-scarf', alts: ['earth-tones-paisley-wild-rag-western-scarf', 'black-white-paisley-wild-rag-western-scarf'] }
      ] }
  ];
  // live state: per look, per piece {h, sel, inc}; the anchor's selection is shared by both looks
  const S = { look: 0, anchorSel: null, looks: LOOKS.map(L => L.pieces.map(pc => ({ h: pc.h, sel: M.defaultSel(P(pc.h), pc.prefer), inc: true }))) };
  S.anchorSel = M.defaultSel(P(ANCHOR));
  const st = (li, i) => S.looks[li][i];
  const selOf = (li, i) => (LOOKS[li].pieces[i].h === ANCHOR ? S.anchorSel : st(li, i).sel);

  function boardImage(h, sel) {
    const p = P(h);
    const ci = M.optIndex(p, 'Color');
    if (ci >= 0 && sel && sel[ci]) { const v = p.v.find(x => x[1][ci] === sel[ci] && x[5] >= 0); if (v) return p.im[v[5]][0]; }
    return (p.im[IMG[h] ?? 0] || p.im[0])[0];
  }
  function faceHTML(h, sel, cls) {
    const p = P(h), pos = POS[h], src = boardImage(h, sel);
    const w = h === ANCHOR ? 900 : 600;
    return '<div class="face' + (CONTAIN.has(h) ? ' contain' : '') + (cls ? ' ' + cls : '') + '"><img src="' + img(src, w) + '" srcset="' + img(src, Math.round(w / 2)) + ' ' + Math.round(w / 2) + 'w, ' + img(src, w) + ' ' + w + 'w" sizes="(max-width:980px) 50vw, 25vw" alt="' + esc(p.t) + '"' + (pos ? ' style="object-position:' + pos[2] + '"' : '') + '></div>';
  }
  function pinHTML(h, n) { const pos = POS[h] || [50, 54]; return '<span class="pin" style="left:' + pos[0] + '%;top:' + pos[1] + '%" aria-hidden="true">' + n + '</span>'; }

  /* ---------- board ---------- */
  const board = $('.board', root);
  function tileFor(slot) { return board.querySelector('.tile[data-slot="' + slot + '"]'); }
  function buildBoard() {
    board.innerHTML = ['a', 'j', 'b', 'x', 's', 'g', 'e', 'r'].map(s => '<button type="button" class="tile" data-slot="' + s + '"></button>').join('');
    renderBoard(false);
  }
  function tileInner(li, slot) {
    const L = LOOKS[li], i = L.pieces.findIndex(pc => pc.slot === slot);
    if (i < 0 && slot === 'x' && L.shopPhoto) return { html: '<div class="face"><img src="' + L.shopPhoto.small + '" alt="The linen look on a dress form in the shop" style="object-position:50% 30%"></div><span class="shop-note">As styled in the shop. Tap to explore.</span>', label: 'See this look as styled in the shop, with hotspots' };
    const s = st(li, i), p = P(s.h);
    return { html: faceHTML(s.h, selOf(li, i)) + pinHTML(s.h, i + 1) + (slot === 'j' ? '<span class="one">The one piece</span>' : ''), label: (i + 1) + '. ' + L.pieces[i].role + ': ' + p.t + ', ' + money(priceOf(li, i)) };
  }
  function renderBoard(animate, onlySlot) {
    const li = S.look, L = LOOKS[li];
    ['a', 'j', 'b', 'x', 's', 'g', 'e', 'r'].forEach((slot, k) => {
      if (onlySlot && slot !== onlySlot) return;
      const t = tileFor(slot), inner = tileInner(li, slot);
      const i = L.pieces.findIndex(pc => pc.slot === slot);
      t.dataset.i = i; t.setAttribute('aria-label', inner.label);
      t.classList.toggle('off', i >= 0 && !st(li, i).inc);
      const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
      if (!animate || reduce || (slot === 'j' && !onlySlot)) {
        if (slot === 'j' && animate && !onlySlot) { t.setAttribute('aria-label', inner.label); t.querySelector('.pin').textContent = i + 1; return; }
        t.innerHTML = inner.html; return;
      }
      // flip: new face wipes up over the old one
      const old = Array.from(t.children);
      const wrap = document.createElement('div'); wrap.innerHTML = inner.html;
      const nodes = Array.from(wrap.children);
      nodes.forEach(n => { if (n.classList.contains('face')) n.classList.add('entering'); n.style.transitionDelay = (onlySlot ? 0 : k * 55) + 'ms'; t.appendChild(n); });
      requestAnimationFrame(() => requestAnimationFrame(() => nodes.forEach(n => n.classList.remove('entering'))));
      setTimeout(() => old.forEach(o => o.remove()), 760 + (onlySlot ? 0 : k * 55));
    });
  }

  /* ---------- panel ---------- */
  const list = $('.pieces', root);
  function priceOf(li, i) { const p = P(st(li, i).h), v = M.resolve(p, selOf(li, i)); return v ? v[2] : p.pr; }
  function pieceHTML(li, i) {
    const L = LOOKS[li], pc = L.pieces[i], s = st(li, i), p = P(s.h), sel = selOf(li, i), v = M.resolve(p, sel);
    const si = M.sizeIdx(p);
    const availSizes = si >= 0 ? M.optionValues(p, si).filter(val => p.v.some(x => x[3] && x[1][si] === val)).length : 0;
    const allSizes = si >= 0 ? M.optionValues(p, si).length : 0;
    const opts = M.chipsHTML(p, sel, 'tw' + i);
    const options = [pc.h].concat(pc.alts || []);
    const swaps = options.length > 1 ? '<div class="swaps" role="group" aria-label="Swap the ' + esc(pc.role.toLowerCase()) + '"><span>Swap</span>' + options.map(h => {
      const q = P(h); const src = h === s.h ? boardImage(h, sel) : (q.im[IMG[h] ?? 0] || q.im[0])[0];
      return '<button type="button" class="swap" data-swap="' + i + '" data-h="' + h + '" aria-pressed="' + (h === s.h) + '" aria-label="' + esc(q.t) + ', ' + money(q.pr) + '" title="' + esc(q.t) + ' — ' + money(q.pr) + '"><img src="' + img(src, 120) + '" alt="" loading="lazy"></button>';
    }).join('') + '</div>' : '';
    const thumb = boardImage(s.h, sel);
    return '<div class="piece' + (s.inc ? '' : ' off') + '" id="tw-p' + i + '" data-i="' + i + '">' +
      '<span class="p-num" aria-hidden="true">' + (i + 1) + '</span>' +
      '<img class="p-thumb" src="' + img(thumb, 140) + '" alt="" loading="lazy">' +
      '<div class="p-main"><div class="p-role">' + esc(pc.role) + '</div><a class="p-title" href="product.html?p=' + s.h + '">' + esc(p.t) + '</a><div class="p-ven">' + esc(p.ven) + '</div></div>' +
      '<div class="p-right"><span class="price">' + money(v ? v[2] : p.pr) + '</span><label class="p-inc"><input type="checkbox" data-inc="' + i + '"' + (s.inc ? ' checked' : '') + '> In outfit</label></div>' +
      '<div class="p-opts">' + opts +
      (si >= 0 && availSizes < allSizes && availSizes > 0 ? '<div class="p-left">' + availSizes + ' of ' + allSizes + ' sizes in stock</div>' : '') +
      (!p.av ? '<div class="p-need">Sold out right now</div>' : '') +
      '<div class="p-need" data-need hidden></div>' + swaps + '</div></div>';
  }
  function renderPanel() {
    const li = S.look, L = LOOKS[li];
    $('.panel-top h3', root).textContent = L.name;
    const flag = $('.panel-top .flag', root); flag.textContent = L.short; flag.classList.toggle('concept', L.kind === 'concept');
    list.innerHTML = L.pieces.map((pc, i) => pieceHTML(li, i)).join('');
    $('.board-cap .credit', root).textContent = L.credit;
    renderTotal();
  }
  function refreshPiece(i) { const el = $('#tw-p' + i, root); if (!el) return; const tmp = document.createElement('div'); tmp.innerHTML = pieceHTML(S.look, i); el.replaceWith(tmp.firstElementChild); }
  function missing() { const li = S.look; return LOOKS[li].pieces.map((pc, i) => i).filter(i => st(li, i).inc && P(st(li, i).h).av && !M.resolve(P(st(li, i).h), selOf(li, i))); }
  function renderTotal() {
    const li = S.look; const inc = LOOKS[li].pieces.map((pc, i) => i).filter(i => st(li, i).inc && P(st(li, i).h).av);
    const total = inc.reduce((a, i) => a + priceOf(li, i), 0);
    const need = missing();
    const label = need.length ? 'Choose ' + need.length + ' size' + (need.length === 1 ? '' : 's') : 'Add ' + inc.length + ' piece' + (inc.length === 1 ? '' : 's') + ' to bag';
    $$('[data-tw-total]').forEach(el => el.textContent = money(total));
    $$('[data-tw-count]').forEach(el => el.textContent = inc.length + ' of ' + LOOKS[li].pieces.length + ' pieces');
    $$('[data-tw-add]').forEach(b => { b.textContent = label; b.disabled = !inc.length; });
  }

  /* ---------- switching ---------- */
  const sw = $('.tw-switch', root);
  function setLook(li, animate = true) {
    if (li === S.look && animate) return;
    S.look = li; sw.dataset.look = li;
    $$('button[role=tab]', sw).forEach((b, k) => { b.setAttribute('aria-selected', k === li); b.tabIndex = k === li ? 0 : -1; });
    renderBoard(animate); renderPanel();
  }
  sw.addEventListener('click', e => { const b = e.target.closest('button[role=tab]'); if (b) setLook(+b.dataset.look); });
  sw.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = S.look ? 0 : 1; setLook(n); $$('button[role=tab]', sw)[n].focus(); } });

  /* ---------- interactions ---------- */
  function flash(i) {
    $$('.piece.hot', root).forEach(x => x.classList.remove('hot'));
    $$('.tile.hot', root).forEach(x => x.classList.remove('hot'));
    const row = $('#tw-p' + i, root); if (!row) return;
    row.classList.add('hot'); const t = board.querySelector('.tile[data-i="' + i + '"]'); t && t.classList.add('hot');
    setTimeout(() => { row.classList.remove('hot'); t && t.classList.remove('hot'); }, 1800);
    return row;
  }
  board.addEventListener('click', e => {
    const t = e.target.closest('.tile'); if (!t) return;
    const i = +t.dataset.i;
    if (i < 0) { openShopPhoto(); return; }
    const row = flash(i);
    if (row) { const r = row.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 80) row.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); const f = row.querySelector('.chip:not(.out), a'); f && f.focus({ preventScroll: true }); }
  });
  list.addEventListener('mouseover', e => { const r = e.target.closest('.piece'); $$('.tile', board).forEach(t => t.classList.toggle('hot', !!r && t.dataset.i === r.dataset.i)); });
  list.addEventListener('mouseleave', () => $$('.tile.hot', board).forEach(t => t.classList.remove('hot')));
  list.addEventListener('click', e => {
    const li = S.look;
    const c = e.target.closest('.chip');
    if (c) {
      if (c.classList.contains('out')) return;
      const i = +c.dataset.k.slice(2), oi = +c.dataset.i, sel = selOf(li, i);
      sel[oi] = sel[oi] === c.dataset.val ? null : c.dataset.val;
      refreshPiece(i); renderTotal();
      if (M.optIndex(P(st(li, i).h), 'Color') === oi) renderBoard(true, LOOKS[li].pieces[i].slot);
      const again = $('#tw-p' + i + ' .chip[data-i="' + oi + '"][data-val="' + CSS.escape(c.dataset.val) + '"]', root); again && again.focus();
      return;
    }
    const s = e.target.closest('[data-swap]');
    if (s) {
      const i = +s.dataset.swap, h = s.dataset.h, cur = st(li, i);
      if (cur.h === h) return;
      cur.h = h; cur.sel = M.defaultSel(P(h), h === LOOKS[li].pieces[i].h ? LOOKS[li].pieces[i].prefer : PREFER[h]);
      refreshPiece(i); renderTotal(); renderBoard(true, LOOKS[li].pieces[i].slot);
      const again = $('#tw-p' + i + ' [data-h="' + h + '"]', root); again && again.focus();
      M.toast('Swapped in ' + P(h).t);
    }
  });
  list.addEventListener('change', e => {
    const c = e.target.closest('[data-inc]'); if (!c) return;
    const i = +c.dataset.inc; st(S.look, i).inc = c.checked;
    $('#tw-p' + i, root).classList.toggle('off', !c.checked);
    tileFor(LOOKS[S.look].pieces[i].slot).classList.toggle('off', !c.checked);
    renderTotal();
  });

  function addOutfit() {
    const li = S.look, need = missing();
    $$('[data-need]', root).forEach(n => n.hidden = true);
    if (need.length) {
      need.forEach(i => { const n = $('#tw-p' + i + ' [data-need]', root); n.hidden = false; n.textContent = 'Choose a size for this piece.'; });
      const row = $('#tw-p' + need[0], root); row.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(need[0]);
      const f = row.querySelector('.chip:not(.out)'); f && f.focus({ preventScroll: true });
      M.toast(need.length === 1 ? 'Choose a size for 1 piece first' : 'Choose sizes for ' + need.length + ' pieces first');
      return;
    }
    const items = LOOKS[li].pieces.map((pc, i) => i).filter(i => st(li, i).inc && P(st(li, i).h).av).map(i => ({ id: M.resolve(P(st(li, i).h), selOf(li, i))[0], q: 1 }));
    M.cart.add(items);
    M.toast('Added ' + items.length + ' pieces to your bag', 'View bag', () => M.openDrawer('bag'));
  }
  $$('[data-tw-add]').forEach(b => b.addEventListener('click', addOutfit));

  function saveOutfit() {
    const li = S.look, L = LOOKS[li];
    M.saved.add({
      name: L.name, note: L.kind === 'concept' ? 'Concept styling.' : 'From their December look.', look: li, at: Date.now(),
      pieces: L.pieces.map((pc, i) => ({ h: st(li, i).h, sel: selOf(li, i).slice(), inc: st(li, i).inc, role: pc.role }))
    });
    const b = $('[data-tw-save]', root); b.classList.add('saved'); b.setAttribute('aria-label', 'Outfit saved'); setTimeout(() => { b.classList.remove('saved'); b.setAttribute('aria-label', 'Save outfit'); }, 2400);
    M.toast('Outfit saved on this device', 'View saved', () => M.openDrawer('saved'));
  }
  $$('[data-tw-save]').forEach(b => b.addEventListener('click', saveOutfit));

  /* restore a saved outfit (?outfit=n) */
  function restore() {
    const n = new URLSearchParams(location.search).get('outfit'); if (n == null) return;
    const o = M.saved.list[+n]; if (!o || o.look == null || !o.pieces) return;
    o.pieces.forEach((x, i) => { const s = st(o.look, i); if (!s || !P(x.h)) return; s.h = x.h; s.inc = x.inc; if (LOOKS[o.look].pieces[i].h === ANCHOR) S.anchorSel = x.sel.slice(); else s.sel = x.sel.slice(); });
    S.look = -1; setLook(o.look, false);
  }

  /* their photo, with hotspots on the photo itself */
  function openShopPhoto() {
    const L = LOOKS[0], d = $('#shopphoto-body'); if (!d) return;
    d.innerHTML = '<p class="small" style="color:var(--ink-2);margin:6px 0 14px">This is how the shop styled the bootcut for December. Tap a dot to see the piece.</p><div class="spot"><img src="' + L.shopPhoto.src + '" alt="The linen stripe look on a dress form: striped linen top over a white tee, dark bootcut jeans, camel mules and a camel crossbody bag">' +
      L.shopPhoto.pins.map(([i, x, y]) => '<button type="button" class="pin" style="left:' + x + '%;top:' + y + '%" data-spot="' + i + '" aria-expanded="false" aria-label="' + esc(P(L.pieces[i].h).t) + '">' + (i + 1) + '</button>').join('') + '</div><div id="spot-card"></div>';
    M.openDrawer('shopphoto');
    showSpot(2);
  }
  function showSpot(i) {
    const L = LOOKS[0], pc = L.pieces[i], p = P(pc.h);
    $$('#shopphoto-body .pin').forEach(b => b.setAttribute('aria-expanded', +b.dataset.spot === i));
    const v = M.resolve(p, M.defaultSel(p, pc.prefer));
    $('#spot-card').innerHTML = '<div class="spot-card"><img src="' + img(boardImage(pc.h, M.defaultSel(p, pc.prefer)), 140) + '" alt=""><div><div class="p-role">' + esc(pc.role) + '</div><a class="p-title" href="product.html?p=' + pc.h + '">' + esc(p.t) + '</a></div><span class="price">' + money(v ? v[2] : p.pr) + '</span></div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-spot]'); if (b) showSpot(+b.dataset.spot); });

  /* mobile: a slim bar with the subtotal while the section is on screen */
  const bar = $('.tw-bar');
  if (bar && 'IntersectionObserver' in window) {
    let inSec = false, footSeen = false;
    const upd = () => { const on = inSec && !footSeen; bar.classList.toggle('show', on); document.body.classList.toggle('tw-bar-on', on && getComputedStyle(bar).display !== 'none'); };
    new IntersectionObserver(es => { inSec = es[0].isIntersecting; upd(); }, { rootMargin: '-35% 0px -20% 0px' }).observe(root);
    new IntersectionObserver(es => { footSeen = es[0].isIntersecting; upd(); }).observe($('.panel-foot', root));
  }

  buildBoard(); renderPanel(); setLook(0, false); restore();
})();
