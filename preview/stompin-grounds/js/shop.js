/* Shop, makers, ceramic shelf, gift cards: all from the store's real catalog (Dec 27 copy). */
(function () {
  'use strict';
  const S = window.SG, U = window.SGU;
  const { esc, money, money2, icon, $, $$ } = U;
  const P = S.products || [];
  const byH = {}; P.forEach((p) => { byH[p.h] = p; });
  const MK = {}; (S.makers || []).forEach((m) => { MK[m.k] = m; });
  const colorVar = { terracotta: 'var(--clay)', sage: 'var(--sage)', blue: 'var(--blue)', mustard: 'var(--mustard)' };

  const minPrice = (p) => Math.min(...p.vs.filter((v) => v.a).map((v) => v.p).concat(p.vs.map((v) => v.p)));
  const multi = (p) => p.vs.filter((v) => v.a).length > 1;
  function priceHTML(p) {
    const v = p.vs.find((x) => x.a) || p.vs[0];
    const from = multi(p) && new Set(p.vs.map((x) => x.p)).size > 1 ? 'From ' : '';
    return `<span class="price">${from}${money2(minPrice(p))}${v.c ? `<s>${money2(v.c)}</s>` : ''}</span>`;
  }
  function cardHTML(p) {
    return `<article class="prod">
      <button type="button" class="pimg" data-p="${esc(p.h)}" aria-label="Quick look: ${esc(p.t)}">${p.m ? '<span class="ms-badge">Mississippi made</span>' : ''}
        <img src="${esc(p.img)}" alt="" loading="lazy" width="${p.iw}" height="${p.ih}"></button>
      <span class="maker">${esc(p.v)}</span>
      <h3><button type="button" data-p="${esc(p.h)}">${esc(p.t)}</button></h3>
      <div class="row">${priceHTML(p)}${multi(p) ? `<button type="button" class="add-btn" data-p="${esc(p.h)}">Choose</button>` : `<button type="button" class="add-btn" data-add="${esc(p.h)}" aria-label="Add ${esc(p.t)} to cart">${icon('plus')} Add</button>`}</div>
    </article>`;
  }
  function addOne(p, v, qty = 1) {
    window.Cart.add({ id: v.id, handle: p.h, title: p.t, variant: v.t, price: v.p, qty, img: p.img, kind: 'product' });
  }
  function quick(p, ev) {
    const avail = p.vs.filter((v) => v.a);
    const desc = (p.desc || '').split(/\*{3,}|Return Policy/i)[0].trim();
    const html = `<article class="wsd">
      <div class="wsd-photos"><div class="main" style="background:#fff;aspect-ratio:1"><img src="${esc(p.img)}" alt="${esc(p.t)}" width="${p.iw}" height="${p.ih}"></div></div>
      <div>${p.m ? `<a class="note note--sage" href="makers.html#${esc(p.m)}">Made in Mississippi by ${esc(MK[p.m] ? MK[p.m].name : p.v)}</a>` : `<span class="maker" style="color:var(--ink-3);font-weight:600">${esc(p.v)}</span>`}
        <h2>${esc(p.t)}</h2>
        <p style="font-size:24px;font-weight:750;margin-bottom:14px" data-qprice>${money2((avail[0] || p.vs[0]).p)}</p>
        <form class="reg" data-qform>
          ${avail.length > 1 ? `<div class="field"><label for="qv">${esc(p.opt.join(' / ') || 'Option')}</label><select class="select" id="qv">${p.vs.map((v) => `<option value="${v.id}"${v.a ? '' : ' disabled'}>${esc(v.t)}${v.a ? '' : ' (sold out)'}</option>`).join('')}</select></div>` : ''}
          <div class="tool-row" style="justify-content:space-between"><span style="font-weight:650">Quantity</span><div class="stepper" role="group" aria-label="Quantity"><button type="button" data-s="-1" aria-label="One fewer">−</button><output aria-live="polite">1</output><button type="button" data-s="1" aria-label="One more">+</button></div></div>
          <button class="btn" type="submit">${icon('bag')} Add to cart</button>
        </form>
        ${desc ? `<h3>About it</h3><p class="raw" style="white-space:pre-line">${esc(desc.slice(0, 520))}${desc.length > 520 ? '…' : ''}</p>` : ''}
        <p class="src-line">All sales are final on online orders, per the store's policy. <a href="${esc(S.store.shop)}/products/${esc(p.h)}" target="_blank" rel="noopener">Open the current listing</a></p>
      </div></article>`;
    const m = U.modal({ html, label: p.t, origin: U.originOf(ev) });
    const f = $('[data-qform]', m.body);
    let q = 1;
    const sel = $('#qv', f);
    const cur = () => (sel ? p.vs.find((v) => String(v.id) === sel.value) : avail[0] || p.vs[0]);
    if (sel) { sel.value = String((avail[0] || p.vs[0]).id); sel.addEventListener('change', () => { $('[data-qprice]', m.body).textContent = money2(cur().p); }); }
    f.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) { q = Math.max(1, Math.min(20, q + +b.dataset.s)); $('output', f).textContent = q; } });
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = cur(); if (!v.a) return; addOne(p, v, q); m.close(); });
  }
  function wireCards(root) {
    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-add]');
      if (a) { const p = byH[a.dataset.add]; if (p) addOne(p, p.vs.find((v) => v.a) || p.vs[0]); return; }
      const q = e.target.closest('[data-p]');
      if (q) { const p = byH[q.dataset.p]; if (p) quick(p, e); }
    });
  }

  /* ---------------------------------------------------------------- shop page */
  function shopPage(root) {
    const q = new URLSearchParams(location.search);
    const st = { d: S.depts[q.get('cat')] ? q.get('cat') : '', m: MK[q.get('maker')] ? q.get('maker') : '', q: q.get('q') || '', sort: q.get('sort') || 'featured', n: 24 };
    const counts = {}; P.forEach((p) => { counts[p.d] = (counts[p.d] || 0) + 1; });
    root.innerHTML = `<div class="toolbar">
      <div class="chips" role="group" aria-label="Department"><button type="button" class="chip" data-d="" aria-pressed="false">Everything <span class="count">${P.length}</span></button>
        ${Object.entries(S.depts).map(([k, l]) => `<button type="button" class="chip" data-d="${k}" aria-pressed="false">${esc(l)} <span class="count">${counts[k] || 0}</span></button>`).join('')}</div>
      <div class="tool-row">
        <div class="search"><label class="sr" for="sq">Search the shop</label>${icon('search')}<input class="input" id="sq" type="search" placeholder="Search earrings, pottery, candles…" value="${esc(st.q)}"></div>
        <div class="field" style="min-width:210px"><label class="sr" for="sm">Maker</label><select class="select" id="sm"><option value="">All makers and brands</option>${(S.makers || []).map((m) => `<option value="${m.k}">${esc(m.name)}</option>`).join('')}</select></div>
        <div class="field" style="min-width:190px"><label class="sr" for="ss">Sort</label><select class="select" id="ss"><option value="featured">Sort: Featured</option><option value="new">Newest in</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></div>
        <span class="result-note" data-count aria-live="polite"></span>
      </div></div>
      <div class="pgrid" data-grid></div>`;
    $('#sm', root).value = st.m; $('#ss', root).value = st.sort;
    const grid = $('[data-grid]', root);
    const paint = () => {
      $$('[data-d]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.d === st.d)));
      const term = st.q.trim().toLowerCase();
      let list = P.filter((p) => (!st.d || p.d === st.d) && (!st.m || p.m === st.m) && (!term || (p.t + ' ' + p.v + ' ' + p.type).toLowerCase().includes(term)));
      if (st.sort === 'low') list.sort((a, b) => minPrice(a) - minPrice(b));
      if (st.sort === 'high') list.sort((a, b) => minPrice(b) - minPrice(a));
      if (st.sort === 'new') list.sort((a, b) => (a.at < b.at ? 1 : -1));
      const shown = list.slice(0, st.n);
      grid.innerHTML = list.length ? shown.map(cardHTML).join('') + (list.length > st.n ? `<div style="grid-column:1/-1;text-align:center"><button class="btn btn--ghost" type="button" data-more>Show ${Math.min(24, list.length - st.n)} more</button></div>` : '') : `<div class="empty" style="grid-column:1/-1"><span class="note">Nothing here</span><p style="margin:8px auto 14px">No products in this preview match that. The full shop has about 3,600 items.</p><button class="btn btn--sm" type="button" data-clear>Clear filters</button></div>`;
      $('[data-count]', root).textContent = `Showing ${shown.length} of ${list.length}${list.length < P.length ? ` (from ${P.length} hand-picked pieces)` : ' hand-picked pieces'}`;
      const u = new URL(location.href);
      ['cat', 'maker', 'q', 'sort'].forEach((k) => u.searchParams.delete(k));
      if (st.d) u.searchParams.set('cat', st.d); if (st.m) u.searchParams.set('maker', st.m); if (st.q) u.searchParams.set('q', st.q); if (st.sort !== 'featured') u.searchParams.set('sort', st.sort);
      try { history.replaceState(null, '', u.pathname + u.search); } catch (e) { /* */ }
    };
    root.addEventListener('click', (e) => {
      const d = e.target.closest('[data-d]'); if (d) { st.d = d.dataset.d; st.n = 24; paint(); }
      if (e.target.closest('[data-more]')) { const from = st.n; st.n += 24; paint(); const nx = grid.children[from]; if (nx) { const b = nx.querySelector('button'); if (b) b.focus({ preventScroll: true }); } }
      if (e.target.closest('[data-clear]')) { st.d = ''; st.m = ''; st.q = ''; $('#sq', root).value = ''; $('#sm', root).value = ''; paint(); }
    });
    $('#sq', root).addEventListener('input', (e) => { st.q = e.target.value; st.n = 24; paint(); });
    $('#sm', root).addEventListener('change', (e) => { st.m = e.target.value; if (st.m) st.d = ''; st.n = 24; paint(); });
    $('#ss', root).addEventListener('change', (e) => { st.sort = e.target.value; paint(); });
    wireCards(grid);
    paint();
    const ph = q.get('p'); if (ph && byH[ph]) quick(byH[ph]);
  }

  /* ---------------------------------------------------------------- rails + maker cards */
  function rail(el) {
    const kind = el.dataset.rail;
    let list;
    if (kind === 'handmade') {
      const groups = {};
      P.filter((p) => p.m || /tab boren/i.test(p.v)).forEach((p) => { const k = p.m || 'tab'; (groups[k] = groups[k] || []).push(p); });
      list = [];
      for (let i = 0; i < 4; i++) Object.values(groups).forEach((g) => { if (g[i]) list.push(g[i]); });
      list = list.slice(0, 14);
    } else if (kind.startsWith('maker:')) {
      list = P.filter((p) => p.m === kind.slice(6)).slice(0, 12);
    } else {
      list = P.filter((p) => p.d === kind).slice(0, 12);
    }
    el.innerHTML = list.map(cardHTML).join('');
    wireCards(el);
  }
  function makerCards(el) {
    el.innerHTML = (S.makers || []).map((m) => `<a class="maker-card mc-${m.color}" href="makers.html#${m.k}">
      <div><h3>${esc(m.name)}</h3><p class="makes" style="margin:8px 0 0">${esc(m.makes.join(', ') || 'Handmade goods')}</p></div>
      <span class="n">${m.available} pieces in the shop</span></a>`).join('');
  }
  function makersPage(root) {
    root.innerHTML = (S.makers || []).map((m) => {
      const ps = P.filter((p) => p.m === m.k);
      const tiles = ps.map(cardHTML).join('') + m.nophoto.slice(0, Math.max(0, 8 - ps.length)).map((x) => `<article class="prod"><div class="notile" style="--c:${colorVar[m.color]};opacity:.9">${esc(x.t)}</div><span class="maker">${esc(m.name)}</span><div class="row"><span class="price">${money2(x.p)}</span><a class="add-btn" href="${esc(S.store.shop)}/products/${esc(x.h)}" target="_blank" rel="noopener">View</a></div></article>`).join('');
      return `<section class="maker-sec" id="${m.k}"><div class="maker-banner"><div><span class="note" style="color:${colorVar[m.color]};filter:brightness(.7)">${esc(m.makes.join(', ') || 'Handmade goods')}</span><h2>${esc(m.name)}</h2></div>
        <div class="btn-row"><span class="muted small">${m.available} of ${m.listings} listings in stock</span><a class="btn btn--sm btn--ghost" href="shop.html?maker=${m.k}">Shop ${esc(m.name)}</a></div></div>
        <div class="pgrid" data-mgrid>${tiles}</div></section>`;
    }).join('<div style="height:clamp(40px,6vw,80px)"></div>');
    $$('[data-mgrid]', root).forEach(wireCards);
  }

  /* ---------------------------------------------------------------- ceramic shelf */
  const pieceName = (t) => t.replace(/^Ceramic\s+/i, '');
  function pieceHTML(c) {
    return `<button type="button" class="piece" data-c="${esc(c.h)}" style="border:0;background:none;padding:0;color:inherit" aria-label="${esc(pieceName(c.t))}, ${money(c.p)}">
      <div class="pimg"><img src="${esc(c.img)}" alt="" loading="lazy" width="${c.iw}" height="${c.ih}"><span class="tag" aria-hidden="true">${money(c.p)}</span></div>
      <h3>${esc(pieceName(c.t))}</h3></button>`;
  }
  function pieceQuick(c, ev) {
    const st = S.store;
    U.modal({
      size: 'sm', label: pieceName(c.t), origin: U.originOf(ev),
      html: `<div style="background:#fff;border-radius:18px;padding:18px;display:grid;place-items:center"><img src="${esc(c.img)}" alt="${esc(pieceName(c.t))}, unpainted" style="max-height:340px;width:auto;mix-blend-mode:multiply"></div>
      <span class="note" style="margin-top:16px">Paint it yourself</span><h2 style="font-size:32px;margin:8px 0 6px">${esc(pieceName(c.t))}</h2><p style="font-size:22px;font-weight:750">${money(c.p)}</p>
      <p>Walk in ${esc(st.hours.replace(',', ''))}, pick it off the shelf and paint it at the studio table. Shelf stock changes, so call <a href="tel:${st.phoneHref}">${st.phone}</a> if you're coming for this one.</p>
      <div class="btn-row"><a class="btn" href="visit.html">${icon('pin')} Plan a visit</a><a class="btn btn--ghost" href="parties.html">Bring a group</a></div>`,
    });
  }
  function shelf(el) {
    const mode = el.dataset.shelf;
    const C = S.ceramics || [];
    const by = {}; C.forEach((c) => { by[c.h] = c; });
    const open = (root) => root.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b && by[b.dataset.c]) pieceQuick(by[b.dataset.c], e); });
    if (mode === 'rail') {
      const kinds = {}; C.forEach((c) => (kinds[c.k] = kinds[c.k] || []).push(c));
      const mix = []; for (let i = 0; i < 4; i++) Object.values(kinds).forEach((k) => { if (k[i]) mix.push(k[i]); });
      el.innerHTML = `<div class="shelf shelf--rail">${mix.slice(0, 16).map(pieceHTML).join('')}</div><div class="shelf-plank" aria-hidden="true"></div>`;
      open(el); return;
    }
    const prices = C.map((c) => c.p);
    const st = { k: '', max: Math.ceil(Math.max(...prices) / 5) * 5, n: 24 };
    const pMax = st.max;
    el.innerHTML = `<div class="cal-tools" style="margin-bottom:30px"><div class="tool-row">
        <div class="chips" role="group" aria-label="Kind of piece"><button type="button" class="chip" data-k="" aria-pressed="true">All pieces</button>${Object.entries(S.cerKinds).map(([k, l]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>
        <div class="tool-group"><label class="lbl" for="cp">Price</label><div class="range"><input id="cp" type="range" min="5" max="${pMax}" step="5" value="${pMax}"><output data-pout></output></div></div></div></div>
      <div class="shelf" data-shelfgrid></div><p class="result-note" data-n style="margin-top:22px"></p>`;
    const grid = $('[data-shelfgrid]', el);
    const paint = () => {
      $$('[data-k]', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === st.k)));
      const r = $('#cp', el); r.style.setProperty('--p', ((st.max - 5) / (pMax - 5)) * 100 + '%');
      $('[data-pout]', el).textContent = st.max >= pMax ? 'Any price' : `Up to ${money(st.max)}`;
      const list = C.filter((c) => (!st.k || c.k === st.k) && c.p <= st.max);
      const shown = list.slice(0, st.n);
      grid.innerHTML = list.length ? shown.map(pieceHTML).join('') + (list.length > st.n ? `<div style="grid-column:1/-1;text-align:center"><button class="btn btn--ghost" type="button" data-more>Show ${Math.min(24, list.length - st.n)} more pieces</button></div>` : '') : '<p class="muted">No pieces at that price. Try a higher amount.</p>';
      const filtered = st.k || st.max < pMax;
      $('[data-n]', el).textContent = `Showing ${shown.length} of ${list.length} pieces${filtered ? ' that match' : ' with photos'}. The shop lists ${S.ceramicStats.available} paint-your-own pieces in all, and shelf stock in the studio changes.`;
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]'); if (b) { st.k = b.dataset.k; st.n = 24; paint(); }
      if (e.target.closest('[data-more]')) { const from = st.n; st.n += 24; paint(); const nx = grid.children[from]; if (nx && nx.focus) nx.focus({ preventScroll: true }); }
    });
    $('#cp', el).addEventListener('input', (e) => { st.max = +e.target.value; st.n = 24; paint(); });
    open(grid); paint();
  }

  /* ---------------------------------------------------------------- gift cards */
  const GC_COL = { 10: 'var(--sage-deep)', 25: 'var(--blue-deep)', 50: 'var(--clay)', 100: 'var(--mustard-deep)' };
  const GC_HEX = { 10: '#47654a', 25: '#3d5d79', 50: '#c4623f', 100: '#8c600b' };
  function giftcards(el) {
    const g = S.giftcard; if (!g) return;
    const vs = g.vs.filter((v) => v.a);
    let cur = vs.find((v) => v.p === 50) || vs[0], qty = 1;
    el.innerHTML = `<div class="gc-stage"><div class="gcard" data-gcard aria-hidden="true"><span class="swash"></span><span class="swash s2"></span><span class="amt" data-amt></span>
        <img class="logo" src="img/logo.webp" alt=""><span class="lbl">Gift card</span></div>
      <div><div class="field"><span class="lbl" id="gc-amt">Amount</span><div class="amounts" role="group" aria-labelledby="gc-amt">${vs.map((v) => `<button type="button" data-v="${v.id}" aria-pressed="false">${money(v.p)}</button>`).join('')}</div></div>
        <div class="tool-row" style="margin:20px 0"><span style="font-weight:650">How many</span><div class="stepper" role="group" aria-label="How many gift cards"><button type="button" data-s="-1" aria-label="One fewer">−</button><output aria-live="polite">1</output><button type="button" data-s="1" aria-label="One more">+</button></div></div>
        <button class="btn" type="button" data-gc-add>${icon('gift')} <span data-gc-label></span></button>
        <p class="small muted" style="margin-top:14px">${esc(g.desc)}</p></div></div>`;
    const card = $('[data-gcard]', el);
    const paint = () => {
      $$('[data-v]', el).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === cur.id)));
      card.style.setProperty('--g', GC_COL[cur.p] || 'var(--clay)');
      $('[data-amt]', el).textContent = money(cur.p);
      $('output', el).textContent = qty;
      $('[data-gc-label]', el).textContent = `Add ${qty > 1 ? qty + ' × ' : ''}${money(cur.p)} gift card${qty > 1 ? 's' : ''}`;
    };
    el.addEventListener('click', (e) => {
      const v = e.target.closest('[data-v]'); if (v) { cur = vs.find((x) => x.id === +v.dataset.v); paint(); }
      const s = e.target.closest('[data-s]'); if (s) { qty = Math.max(1, Math.min(20, qty + +s.dataset.s)); paint(); }
      if (e.target.closest('[data-gc-add]')) window.Cart.add({ id: cur.id, handle: g.h, title: "The Stompin' Grounds gift card", variant: money(cur.p), price: cur.p, qty, kind: 'giftcard', color: GC_HEX[cur.p] || '#a24c2c' });
    });
    paint();
  }

  function wireMosaicParty() {
    const mp = S.mosaicParty;
    $$('[data-mosaic-party]').forEach((b) => {
      if (!mp) { b.hidden = true; return; }
      b.addEventListener('click', () => { const v = mp.vs[0]; window.Cart.add({ id: v.id, handle: mp.h, title: 'Mosaic party down payment', variant: '', price: v.p, qty: 1, kind: 'product', img: 'img/s/mosaic-hands-s.webp' }); });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const sp = $('#shop'); if (sp) shopPage(sp);
    const mp = $('#makers'); if (mp) makersPage(mp);
    $$('[data-rail]').forEach(rail);
    $$('[data-makers]').forEach(makerCards);
    $$('[data-shelf]').forEach(shelf);
    $$('[data-giftcard]').forEach(giftcards);
    wireMosaicParty();
  });
})();
