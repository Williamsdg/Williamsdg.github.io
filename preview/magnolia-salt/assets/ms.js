/* Magnolia + Salt concept — shared runtime.
   Shopify compatibility: products, variants and ids come straight from the store's /products.json (window.MS_DATA).
   The bag stores real variant ids. Checkout hands the bag to Shopify with a cart permalink
   (https://shopmagnoliaandsalt.com/cart/<variant>:<qty>,...). When this front end is served from the shop's own domain
   (as a theme), MS.cart switches to Shopify's Ajax Cart API (/cart/add.js) with the same lines.
   URL map: product.html?p=<handle> = /products/<handle> · shop.html?c=<handle> = /collections/<handle>. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const D = window.MS_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = c => '$' + (c / 100).toFixed(2);
  const P = h => D.p[h];
  const img = (path, w) => path ? (path.startsWith('http') ? path : D.cdn + path) + '?width=' + w : '';
  const srcset = (path, ws = [360, 540, 720, 1000]) => ws.map(w => img(path, w) + ' ' + w + 'w').join(', ');
  const optIndex = (p, name) => p.o.findIndex(o => o.toLowerCase() === name.toLowerCase());
  const sizeIdx = p => p.o.findIndex(o => /size/i.test(o));
  const variantById = id => { for (const h in D.p) { const v = D.p[h].v.find(x => x[0] === id); if (v) return [h, v]; } return [null, null]; };
  const SHOP = 'https://' + D.shop;
  const ICON = {
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/></svg>'
  };

  /* ---------- storage ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep in memory only */ } }
  };

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg, actionLabel, action) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (actionLabel ? '<button type="button">' + esc(actionLabel) + '</button>' : '');
    if (actionLabel) t.querySelector('button').onclick = () => { t.classList.remove('show'); action(); };
    t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 4200);
  }

  /* ---------- drawers ---------- */
  let lastFocus = null;
  function openDrawer(id) {
    const d = document.getElementById(id); if (!d) return;
    closeAll(true);
    lastFocus = document.activeElement;
    d.classList.add('open'); d.removeAttribute('inert'); d.setAttribute('aria-hidden', 'false');
    $('#scrim').classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const f = d.querySelector('[data-autofocus]') || d.querySelector('.drawer-head .iconbtn'); f && f.focus({ preventScroll: true }); }, 60);
  }
  function closeAll(keepFocus) {
    $$('.drawer.open').forEach(d => { d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); d.setAttribute('inert', ''); });
    $('#scrim') && $('#scrim').classList.remove('open');
    document.body.style.overflow = '';
    closeQuick();
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSearch(); closeAll(); closeLight(); } });
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); if (o.dataset.open === 'search') openSearch(); else openDrawer(o.dataset.open); }
    if (e.target.closest('[data-close]') || e.target.id === 'scrim') closeAll();
  });

  /* ---------- cart (bag) ---------- */
  const BAG_KEY = 'ms_bag_v1';
  const cart = {
    lines: store.get(BAG_KEY, []).filter(l => variantById(l.id)[1]),
    onShopify: location.hostname === D.shop || location.hostname === 'www.' + D.shop,
    save() { store.set(BAG_KEY, this.lines); renderBag(); },
    add(items) { // items: [{id, q}]
      items.forEach(it => {
        const ex = this.lines.find(l => l.id === it.id);
        if (ex) ex.q += it.q || 1; else this.lines.push({ id: it.id, q: it.q || 1 });
      });
      this.save();
      if (this.onShopify) fetch('/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: items.map(i => ({ id: i.id, quantity: i.q || 1 })) }) });
    },
    set(id, q) { const l = this.lines.find(x => x.id === id); if (!l) return; if (q <= 0) this.lines = this.lines.filter(x => x.id !== id); else l.q = q; this.save(); },
    count() { return this.lines.reduce((a, l) => a + l.q, 0); },
    total() { return this.lines.reduce((a, l) => { const v = variantById(l.id)[1]; return a + (v ? v[2] * l.q : 0); }, 0); },
    checkoutUrl() { return SHOP + '/cart/' + this.lines.map(l => l.id + ':' + l.q).join(','); }
  };

  function variantLabel(p, v) { return p.o.length ? p.o.map((o, i) => o + ': ' + v[1][i]).join(', ') : ''; }
  function variantImage(p, v) { const i = v && v[5] >= 0 ? v[5] : 0; return (p.im[i] || p.im[0] || [''])[0]; }

  function renderBag() {
    $$('[data-bag-count]').forEach(b => { const n = cart.count(); b.textContent = n ? n : ''; });
    const body = $('#bag-body'); if (!body) return;
    if (!cart.lines.length) {
      body.innerHTML = '<div class="empty">' + (window.MS_SPRIG || '') + '<p class="serif" style="font-size:24px;margin:0 0 6px">Your bag is empty</p><p class="small" style="margin:0 0 20px">Start with what just came in, or build an outfit around one piece.</p><a class="btn ghost" href="shop.html?c=new-arrivals">Shop new arrivals</a></div>';
      $('#bag-foot').hidden = true; return;
    }
    $('#bag-foot').hidden = false;
    body.innerHTML = cart.lines.map(l => {
      const [h, v] = variantById(l.id); const p = P(h);
      return '<div class="line"><a href="product.html?p=' + h + '"><img src="' + img(variantImage(p, v), 200) + '" alt="" loading="lazy"></a><div><h3><a href="product.html?p=' + h + '">' + esc(p.t) + '</a></h3><div class="opt">' + esc(variantLabel(p, v)) + '</div>' +
        '<div class="qty" role="group" aria-label="Quantity for ' + esc(p.t) + '"><button type="button" data-q="' + l.id + '" data-d="-1" aria-label="One fewer">−</button><span>' + l.q + '</span><button type="button" data-q="' + l.id + '" data-d="1" aria-label="One more">+</button></div>' +
        '<button type="button" class="rm" data-rm="' + l.id + '">Remove</button></div><div class="price">' + money(v[2] * l.q) + '</div></div>';
    }).join('');
    const t = cart.total(), left = Math.max(0, 10000 - t);
    $('#bag-ship').innerHTML = left ? 'Add <b>' + money(left) + '</b> for complimentary shipping. Free local pickup in Florence, any order.<div class="bar"><i style="width:' + Math.min(100, t / 100) + '%"></i></div>' : 'Your order ships free. Or pick it up at 215 N Court St.<div class="bar"><i style="width:100%"></i></div>';
    $('#bag-total').textContent = money(t);
    $('#bag-checkout').href = cart.checkoutUrl();
  }
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-q]'); if (q) { const id = +q.dataset.q; const l = cart.lines.find(x => x.id === id); cart.set(id, l.q + +q.dataset.d); }
    const r = e.target.closest('[data-rm]'); if (r) cart.set(+r.dataset.rm, 0);
  });

  /* ---------- saved outfits ---------- */
  const SAVE_KEY = 'ms_saved_v1';
  const saved = {
    list: store.get(SAVE_KEY, []),
    add(o) { this.list.unshift(o); this.list = this.list.slice(0, 12); store.set(SAVE_KEY, this.list); renderSaved(); },
    remove(i) { this.list.splice(i, 1); store.set(SAVE_KEY, this.list); renderSaved(); }
  };
  function renderSaved() {
    $$('[data-saved-count]').forEach(b => b.textContent = saved.list.length || '');
    const body = $('#saved-body'); if (!body) return;
    if (!saved.list.length) {
      body.innerHTML = '<div class="empty">' + (window.MS_SPRIG || '') + '<p class="serif" style="font-size:24px;margin:0 0 6px">No saved outfits yet</p><p class="small" style="margin:0 0 20px">Build one in One piece, two ways and tap Save outfit. It stays on this device.</p><a class="btn ghost" href="index.html#two-ways">Try one piece, two ways</a></div>'; return;
    }
    body.innerHTML = saved.list.map((o, i) => {
      const ps = (o.pieces || []).filter(x => x.inc && P(x.h)).map(x => { const p = P(x.h); return { h: x.h, p, v: resolve(p, x.sel), sel: x.sel }; });
      const total = ps.reduce((a, x) => a + (x.v ? x.v[2] : x.p.pr), 0);
      const ready = ps.every(x => x.v && x.v[3]);
      return '<div class="line" style="grid-template-columns:minmax(0,1fr)"><div><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><h3 style="font:italic 400 22px/1.2 var(--serif)">' + esc(o.name) + '</h3><span class="price">' + money(total) + '</span></div>' +
        '<div class="micro" style="margin:2px 0 10px">' + esc(o.note || '') + ' Saved ' + new Date(o.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + '.</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' + ps.map(x => '<img src="' + img(variantImage(x.p, x.v), 160) + '" alt="' + esc(x.p.t) + '" title="' + esc(x.p.t) + '" style="width:52px;height:65px;object-fit:cover;border-radius:2px;background:#fff">').join('') + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center">' + (ready ? '<button class="btn" type="button" data-saved-add="' + i + '" style="min-height:42px">Add ' + ps.length + ' pieces to bag</button>' : '') +
        '<a class="btn' + (ready ? ' ghost' : '') + '" href="index.html?outfit=' + i + '#two-ways" style="min-height:42px">' + (ready ? 'Open outfit' : 'Open to choose sizes') + '</a>' +
        '<button class="rm" type="button" data-saved-rm="' + i + '">Remove</button></div></div></div>';
    }).join('');
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-saved-add]'); if (a) { const o = saved.list[+a.dataset.savedAdd]; const items = o.pieces.filter(x => x.inc && P(x.h)).map(x => resolve(P(x.h), x.sel)).filter(v => v && v[3]).map(v => ({ id: v[0], q: 1 })); cart.add(items); openDrawer('bag'); }
    const r = e.target.closest('[data-saved-rm]'); if (r) saved.remove(+r.dataset.savedRm);
  });

  /* ---------- variant picking ---------- */
  // sel: array of chosen values (null = not chosen). Returns html chips for each option.
  function optionValues(p, i) { const s = []; p.v.forEach(v => { if (!s.includes(v[1][i])) s.push(v[1][i]); }); return s; }
  function isAvail(p, sel, i, val) { return p.v.some(v => v[3] && v[1][i] === val && v[1].every((x, j) => j === i || sel[j] == null || sel[j] === x)); }
  function resolve(p, sel) { if (!p.o.length) return p.v[0]; if (sel.some(s => s == null)) return null; return p.v.find(v => v[1].every((x, j) => x === sel[j])) || null; }
  function defaultSel(p, prefer) {
    const sel = p.o.map((o, i) => { const vals = optionValues(p, i); return vals.length === 1 ? vals[0] : null; });
    if (prefer) Object.entries(prefer).forEach(([k, val]) => { const i = optIndex(p, k); if (i >= 0) sel[i] = val; });
    return sel;
  }
  function chipsHTML(p, sel, key) {
    return p.o.map((o, i) => {
      const vals = optionValues(p, i); if (vals.length < 2 && !/size/i.test(o)) return '';
      return '<div class="opt-label">' + esc(o) + (sel[i] ? ': <b>' + esc(sel[i]) + '</b>' : '') + '</div><div class="chips" role="group" aria-label="' + esc(o) + '">' + vals.map(val => {
        const ok = isAvail(p, sel, i, val);
        return '<button type="button" class="chip' + (ok ? '' : ' out') + '" data-k="' + key + '" data-i="' + i + '" data-val="' + esc(val) + '" aria-pressed="' + (sel[i] === val) + '"' + (ok ? '' : ' aria-label="' + esc(val) + ', sold out" aria-disabled="true"') + '>' + esc(val) + '</button>';
      }).join('') + '</div>';
    }).join('');
  }

  /* ---------- product card ---------- */
  function card(h, opts = {}) {
    const p = P(h); if (!p) return '';
    const a = p.im[0], b = p.im[1];
    const sizes = opts.sizes || '(max-width:640px) 62vw, (max-width:980px) 32vw, 24vw';
    let tag = '';
    if (!p.av) tag = '<span class="card-tag out">Sold out</span>';
    else if (p.cp) tag = '<span class="card-tag sale">Sale</span>';
    else if (p.c.includes('new-arrivals') && !opts.noNew) tag = '<span class="card-tag">New</span>';
    return '<article class="card"><div class="card-fig">' +
      '<a class="card-media" href="product.html?p=' + h + '" tabindex="-1" aria-hidden="true">' + tag +
      (a ? '<img src="' + img(a[0], 540) + '" srcset="' + srcset(a[0]) + '" sizes="' + sizes + '" alt="" loading="lazy" width="' + a[1] + '" height="' + a[2] + '">' : '') +
      (b ? '<img class="alt" src="' + img(b[0], 540) + '" srcset="' + srcset(b[0]) + '" sizes="' + sizes + '" alt="" loading="lazy">' : '') + '</a>' +
      (p.av ? '<button class="card-quick" type="button" data-quick="' + h + '" aria-label="Quick add ' + esc(p.t) + '">' + ICON.plus + '</button>' : '') +
      '</div><div class="card-body"><a class="card-title" href="product.html?p=' + h + '">' + esc(p.t) + '</a><span class="price' + (p.cp ? ' sale' : '') + '">' + money(p.pr) + (p.cp ? '<span class="was">' + money(p.cp) + '</span>' : '') + '</span>' +
      (opts.ven !== false ? '<span class="card-ven">' + esc(p.ven) + '</span>' : '') + '</div></article>';
  }

  /* ---------- quick add ---------- */
  let qa = null, qaSel = null, qaH = null;
  function closeQuick() { if (qa) { qa.remove(); qa = null; } }
  function openQuick(h, anchor) {
    const p = P(h); closeQuick();
    if (!p.o.length || p.v.length === 1) { const v = p.v[0]; if (v[3]) { cart.add([{ id: v[0], q: 1 }]); toast('Added ' + p.t, 'View bag', () => openDrawer('bag')); } return; }
    qaH = h; qaSel = defaultSel(p);
    qa = document.createElement('div'); qa.className = 'qa'; qa.setAttribute('role', 'dialog'); qa.setAttribute('aria-label', 'Choose options for ' + p.t);
    document.body.appendChild(qa); drawQuick();
    const r = anchor.getBoundingClientRect(), w = qa.offsetWidth, hgt = qa.offsetHeight;
    if (innerWidth < 640) { qa.style.left = '12px'; qa.style.right = '12px'; qa.style.width = 'auto'; qa.style.bottom = 'calc(12px + env(safe-area-inset-bottom))'; }
    else { qa.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w)) + 'px'; qa.style.top = Math.max(12, Math.min(innerHeight - hgt - 12, r.top - hgt - 8 < 12 ? r.bottom + 8 : r.top - hgt - 8)) + 'px'; }
    const f = qa.querySelector('.chip:not(.out)'); f && f.focus();
  }
  function drawQuick() {
    const p = P(qaH), v = resolve(p, qaSel);
    qa.innerHTML = '<button class="iconbtn x" type="button" aria-label="Close" data-qa-close>' + ICON.close + '</button><h3>' + esc(p.t) + '</h3><span class="price">' + money(v ? v[2] : p.pr) + '</span>' + chipsHTML(p, qaSel, 'qa') +
      '<button type="button" class="btn block" style="margin-top:16px" data-qa-add' + (v && v[3] ? '' : ' disabled') + '>' + (v ? (v[3] ? 'Add to bag' : 'Sold out') : 'Choose ' + p.o.filter((o, i) => qaSel[i] == null).join(' & ').toLowerCase()) + '</button>';
  }
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-quick]'); if (q) { e.preventDefault(); openQuick(q.dataset.quick, q); return; }
    if (qa) {
      const c = e.target.closest('.chip[data-k="qa"]');
      if (c) { if (c.classList.contains('out')) return; const i = +c.dataset.i; qaSel[i] = qaSel[i] === c.dataset.val ? null : c.dataset.val; drawQuick(); const again = qa.querySelector('.chip[data-i="' + i + '"][data-val="' + CSS.escape(c.dataset.val) + '"]'); again && again.focus(); return; }
      if (e.target.closest('[data-qa-close]')) { closeQuick(); return; }
      if (e.target.closest('[data-qa-add]')) { const p = P(qaH), v = resolve(p, qaSel); if (v && v[3]) { cart.add([{ id: v[0], q: 1 }]); closeQuick(); toast('Added ' + p.t, 'View bag', () => openDrawer('bag')); } return; }
      if (!e.target.closest('.qa')) closeQuick();
    }
  });
  addEventListener('scroll', () => { if (qa && innerWidth >= 640) closeQuick(); }, { passive: true });

  /* ---------- rails ---------- */
  function rail(root) {
    const r = root.querySelector('.rail'), prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]');
    if (!r || !prev) return;
    const step = () => r.clientWidth * 0.8;
    const upd = () => { prev.disabled = r.scrollLeft < 8; next.disabled = r.scrollLeft + r.clientWidth >= r.scrollWidth - 8; };
    prev.onclick = () => r.scrollBy({ left: -step(), behavior: 'smooth' });
    next.onclick = () => r.scrollBy({ left: step(), behavior: 'smooth' });
    r.addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---------- search ---------- */
  function openSearch() {
    const s = $('#search'); if (!s) return; lastFocus = document.activeElement;
    s.classList.add('open'); s.removeAttribute('inert'); document.body.style.overflow = 'hidden';
    setTimeout(() => $('#search-q').focus(), 50); runSearch();
  }
  function closeSearch() { const s = $('#search'); if (!s || !s.classList.contains('open')) return; s.classList.remove('open'); s.setAttribute('inert', ''); document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
  function runSearch() {
    const q = ($('#search-q').value || '').trim().toLowerCase(), out = $('#search-res');
    if (q.length < 2) { out.innerHTML = '<p class="search-hint">Try “bootcut”, “pearl”, “sweater” or “wild rag”. Showing new arrivals.</p><div class="grid">' + D.cols['new-arrivals'].map(h => card(h, { sizes: '200px' })).join('') + '</div>'; return; }
    const words = q.split(/\s+/);
    const hits = Object.keys(D.p).filter(h => { const p = D.p[h]; const t = (p.t + ' ' + p.ven + ' ' + p.ty + ' ' + p.c.join(' ')).toLowerCase(); return words.every(w => t.includes(w)); })
      .sort((a, b) => D.p[b].av - D.p[a].av);
    out.innerHTML = '<p class="search-hint">' + (hits.length ? hits.length + ' piece' + (hits.length === 1 ? '' : 's') + ' for “' + esc(q) + '”' : 'Nothing matches “' + esc(q) + '”. Try a category, like dresses or jewelry.') + '</p><div class="grid">' + hits.slice(0, 48).map(h => card(h, { sizes: '200px' })).join('') + '</div>';
  }

  /* ---------- lightbox ---------- */
  function openLight(src, alt) { let l = $('#lightbox'); if (!l) { l = document.createElement('div'); l.id = 'lightbox'; l.className = 'lightbox'; l.setAttribute('role', 'dialog'); l.setAttribute('aria-label', 'Image'); l.innerHTML = '<button class="iconbtn x" type="button" aria-label="Close image">' + ICON.close + '</button><img alt="">'; document.body.appendChild(l); l.onclick = closeLight; } l.querySelector('img').src = src; l.querySelector('img').alt = alt || ''; l.classList.add('open'); l.querySelector('.x').focus(); }
  function closeLight() { const l = $('#lightbox'); l && l.classList.remove('open'); }

  /* ---------- header behaviour ---------- */
  function initHeader() {
    const head = $('.site-head');
    const onS = () => head && head.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onS, { passive: true }); onS();
    // announcement: the holiday sale line shows only through Dec 31, 2026 (their own end date)
    const sale = $('[data-until]');
    if (sale && Date.now() > new Date(sale.dataset.until).getTime()) sale.remove();
    const msgs = $$('.announce .msg');
    if (msgs.length > 1 && matchMedia('(max-width:980px)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      let i = 0; setInterval(() => { msgs[i].style.display = 'none'; i = (i + 1) % msgs.length; msgs[i].style.display = 'block'; }, 5200);
    }
    // shop dropdown (desktop)
    const sb = $('#shop-btn'), sp = $('#shop-pop');
    if (sb && sp) {
      const show = v => { sp.hidden = !v; sb.setAttribute('aria-expanded', v); };
      sb.addEventListener('click', () => show(sp.hidden));
      let t; const wrap = sb.closest('.site-head');
      sb.addEventListener('mouseenter', () => { clearTimeout(t); show(true); });
      wrap.addEventListener('mouseleave', () => { t = setTimeout(() => show(false), 180); });
      sp.addEventListener('mouseenter', () => clearTimeout(t));
      document.addEventListener('click', e => { if (!e.target.closest('#shop-pop,#shop-btn')) show(false); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
    }
    const sq = $('#search-q'); sq && sq.addEventListener('input', runSearch);
    $$('[data-close-search]').forEach(b => b.onclick = closeSearch);
    // newsletter (preview): be honest about what happens
    $$('form[data-news]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const em = f.querySelector('input'); if (!em.checkValidity()) { em.reportValidity(); return; } toast('Preview only: sign-ups connect to their list at launch'); f.reset(); }));
    // store hours: mark today
    const today = new Date().getDay(); $$('.hours tr[data-days]').forEach(tr => { if (tr.dataset.days.split(',').map(Number).includes(today)) tr.classList.add('today'); });
    $$('[data-rail]').forEach(rail);
  }

  window.MS = { D, P, $, $$, esc, money, img, srcset, card, cart, saved, toast, openDrawer, closeAll, openLight, optionValues, isAvail, resolve, defaultSel, chipsHTML, sizeIdx, optIndex, variantById, variantImage, variantLabel, rail, ICON, SHOP, store };
  document.addEventListener('DOMContentLoaded', () => { initHeader(); renderBag(); renderSaved(); });
})();

/* Their December looks, exactly as their Shop the Look page pairs them (verified against the product feed, 2026-12-27). */
window.MS_LOOKS = [
  { id: 'linen', name: 'The linen stripe', photo: 'look-linen', pieces: [['ineza-top'], ['ms-modal-long-sleeve-v-neck-relaxed-fit-t-shirt-t249-white'], ['high-waisted-dark-wash-bootcut'], ['sheena-07-knot-detail-mules'], ['rubis-black-italian-leather-crossbody-handbag', { Color: 'Camel' }], ['islander-pearl-bracelet-gold'], ['baroque-pearl-earrings-gold-jdprln4']] },
  { id: 'embroidery', name: 'The embroidered skirt', photo: 'look-embroidery', pieces: [['mock-neckline-suede-top', { Color: 'BLACK' }], ['embroidery-pattern-short-skirt', { Color: 'BLACK' }], ['winona-quilted-multi-compartment-crossbody'], ['on-point-click-hoop-gld-one-size'], ['chunky-monaco-bracelet-gold-one-size']] },
  { id: 'suede', name: 'The suede midi', photo: 'look-suede', pieces: [['sleeveless-floral-pattern-top'], ['stretched-suede-a-line-midi-skirt-fsk0023'], ['ms-the-bronco-coffee-knee-high-embroidered-cowboy-fall-boot-coffee'], ['valentina-bracelet-gld-one-size']] },
  { id: 'cape', name: 'The knit cape', photo: 'look-cape', pieces: [['button-neck-knit-cape-ruana-cardigan-cozy-wrap'], ['mock-neck-long-dolman-sleeve-ribbed-knit-top-t261'], ['brown-plaid-100-cotton-lined-maxi-skirt'], ['ms-the-bronco-coffee-knee-high-embroidered-cowboy-fall-boot-coffee']] },
  { id: 'wine', name: 'The wine knit', photo: 'look-wine', pieces: [['ms-l9894-woven-rayon-spandex-asymmetric-long-sleeve-wine'], ['l9966b-knit-rayon-spandex-ruched-waist-band-midi-skirt'], ['ad2501-c-faux-leather-panel-stitch-jacket-black'], ['rubis-black-italian-leather-crossbody-handbag', { Color: 'Black' }], ['ms-the-soho-leopard-ballet-fall-flat-with-buckle-leopard']] },
  { id: 'tartan', name: 'The tartan midi', photo: 'look-tartan', pieces: [['ms-strapless-tartan-plaid-ruched-midi-dress-red'], ['classic-better-butter-jean-jacket-in-arlyn'], ['ms-the-soho-wine-ballet-fall-flat-with-buckle-wine']] }
];
