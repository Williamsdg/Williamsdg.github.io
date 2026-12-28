/* The Stompin' Grounds concept: shared behaviour (cart, drawer, modal, page wipe, forms). */
(function () {
  'use strict';
  const S = window.SG || {};
  const store = S.store || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ utils */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0);
  const money2 = (n) => '$' + n.toFixed(2);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const icon = (name) => {
    const P = {
      bag: '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
      arrow: '<path d="M4 12h15"/><path d="M13 6l6 6-6 6"/>',
      left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
      cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
      clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
      tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0Z"/><circle cx="8" cy="8" r="1.4"/>',
      user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c.8-3.8 3.9-6 7.5-6s6.7 2.2 7.5 6"/>',
      pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
      phone: '<path d="M6.6 3.5h2.6l1.4 4-2 1.4a11 11 0 0 0 6.5 6.5l1.4-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"/>',
      mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
      x: '<path d="M6 6l12 12M18 6 6 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
      plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
      search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
      grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
      list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
      seat: '<path d="M7 11V6.5A2.5 2.5 0 0 1 9.5 4h5A2.5 2.5 0 0 1 17 6.5V11"/><path d="M5 11h14v4H5zM7 15v5M17 15v5"/>',
      gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-2-4-6-4-6-1.5S9 8 12 8Zm0 0c2-4 6-4 6-1.5S15 8 12 8Z"/>',
      brush: '<path d="M14.5 4.5l5 5-7.5 7.5-5-5Z"/><path d="M7 12c-2.5 0-3.5 2-3.5 4 0 1.5-.5 3-1.5 3.5 3.5 1 7 0 8-3"/>',
      download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
      ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
  };

  /* ------------------------------------------------------------------ cart store */
  const KEY = 'sg-cart-v1';
  const Cart = {
    lines() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } },
    save(lines) { localStorage.setItem(KEY, JSON.stringify(lines)); document.dispatchEvent(new CustomEvent('cart:change')); },
    key(id, props) { return id + '|' + JSON.stringify(props || {}); },
    add(item) {
      const lines = Cart.lines();
      const k = Cart.key(item.id, item.props);
      const hit = lines.find((l) => l.key === k);
      if (hit) hit.qty += item.qty || 1; else lines.push(Object.assign({ qty: 1 }, item, { key: k }));
      Cart.save(lines);
      bumpCount();
      toast(`${esc(item.title)} ${(item.qty || 1) > 1 ? `(×${item.qty}) ` : ''}added to your cart`);
    },
    setQty(k, q) { let lines = Cart.lines(); lines.forEach((l) => { if (l.key === k) l.qty = q; }); lines = lines.filter((l) => l.qty > 0); Cart.save(lines); },
    remove(k) { Cart.save(Cart.lines().filter((l) => l.key !== k)); },
    clear() { Cart.save([]); },
    count() { return Cart.lines().reduce((a, l) => a + l.qty, 0); },
    subtotal() { return Cart.lines().reduce((a, l) => a + l.qty * l.price, 0); },
    permalink() { return (store.shop || 'https://thestompingroundsms.com') + '/cart/' + Cart.lines().map((l) => `${l.id}:${l.qty}`).join(','); },
  };
  window.addEventListener('storage', (e) => { if (e.key === KEY) document.dispatchEvent(new CustomEvent('cart:change')); });

  function bumpCount() { $$('.cart-count').forEach((c) => { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }); }
  function paintCount() { const n = Cart.count(); $$('.cart-count').forEach((c) => { c.textContent = n; c.dataset.n = n; }); $$('[data-cart-label]').forEach((b) => b.setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`)); }

  /* ------------------------------------------------------------------ line rendering (drawer + cart page) */
  function lineHTML(l) {
    const props = Object.entries(l.props || {}).filter(([, v]) => v).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join('<br>');
    const art = l.kind === 'giftcard'
      ? `<div class="giftcard-art" style="background:${esc(l.color || '#a24c2c')}">${money(l.price)}</div>`
      : (l.img ? `<img src="${esc(l.img)}" alt="" loading="lazy">` : '');
    return `<div class="line" data-key="${esc(l.key)}">
      <div class="limg">${art}</div>
      <div><h3>${esc(l.title)}</h3><div class="props">${l.variant ? esc(l.variant) + (props ? '<br>' : '') : ''}${props}</div>
        <div class="stepper" role="group" aria-label="Quantity for ${esc(l.title)}">
          <button type="button" data-q="-1" aria-label="One fewer">−</button><span aria-live="polite">${l.qty}</span><button type="button" data-q="1" aria-label="One more">+</button>
        </div><br><button type="button" class="rm">Remove</button></div>
      <div class="lprice">${money2(l.price * l.qty)}</div></div>`;
  }
  function wireLines(root) {
    root.addEventListener('click', (e) => {
      const line = e.target.closest('.line'); if (!line) return;
      const k = line.dataset.key; const l = Cart.lines().find((x) => x.key === k); if (!l) return;
      const q = e.target.closest('[data-q]');
      if (q) Cart.setQty(k, Math.max(0, Math.min(99, l.qty + +q.dataset.q)));
      if (e.target.closest('.rm')) Cart.remove(k);
    });
  }
  const emptyHTML = () => `<div class="cart-empty"><span class="hand">Nothing in here yet</span><p>Grab a workshop seat, a gift card, or something made in Mississippi.</p>
    <div class="btn-row" style="justify-content:center"><a class="btn btn--sm" href="workshops.html">See workshops</a><a class="btn btn--sm btn--sage" href="shop.html">Shop gifts</a></div></div>`;

  /* ------------------------------------------------------------------ drawer */
  let drawer;
  function buildDrawer() {
    drawer = document.createElement('div');
    drawer.className = 'drawer'; drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = `<div class="drawer-scrim" data-close></div>
      <section class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="dr-h" tabindex="-1">
        <div class="drawer-head"><h2 id="dr-h">Your cart</h2><button class="icon-btn" type="button" data-close aria-label="Close cart">${icon('x')}</button></div>
        <div class="drawer-lines"></div>
        <div class="drawer-foot"></div>
      </section>`;
    document.body.appendChild(drawer);
    drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDrawer(); });
    drawer.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); trap(e, $('.drawer-panel', drawer)); });
    wireLines($('.drawer-lines', drawer));
    $('.drawer-foot', drawer).addEventListener('click', (e) => { if (e.target.closest('[data-checkout]')) { closeDrawer(); checkout(e); } });
    renderDrawer();
  }
  function renderDrawer() {
    if (!drawer) return;
    const lines = Cart.lines();
    $('.drawer-lines', drawer).innerHTML = lines.length ? lines.map(lineHTML).join('') : emptyHTML();
    $('.drawer-foot', drawer).innerHTML = lines.length ? `<div class="subtotal"><span>Subtotal</span><span>${money2(Cart.subtotal())}</span></div>
      <p class="small muted" style="margin:0">Taxes are added at checkout.</p>
      <div class="btn-row"><a class="btn btn--ghost" href="cart.html" style="flex:1">View cart</a><button class="btn" type="button" data-checkout style="flex:1">Check out</button></div>` : '';
  }
  let lastFocus;
  function openDrawer() {
    if (!drawer) buildDrawer();
    lastFocus = document.activeElement;
    renderDrawer(); drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); lockScroll(true);
    setTimeout(() => $('.drawer-panel', drawer).focus(), 30);
  }
  function closeDrawer() { if (!drawer) return; drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); lockScroll(false); if (lastFocus) lastFocus.focus(); }

  /* ------------------------------------------------------------------ toast */
  let toastEl, toastT;
  function toast(msg, withCart = true) {
    if (!toastEl) {
      toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
      toastEl.addEventListener('click', (e) => { if (e.target.closest('button')) { toastEl.classList.remove('is-on'); openDrawer(); } });
    }
    toastEl.innerHTML = `<span>${msg}</span>${withCart ? '<button type="button">View cart</button>' : ''}`;
    toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 4200);
  }

  /* ------------------------------------------------------------------ modal (opens as a paint splash from the click point) */
  function lockScroll(on) {
    const n = +(document.documentElement.dataset.locks || 0) + (on ? 1 : -1);
    document.documentElement.dataset.locks = Math.max(0, n);
    document.documentElement.style.overflow = n > 0 ? 'hidden' : '';
  }
  function trap(e, root) {
    if (e.key !== 'Tab') return;
    const f = $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])', root).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function modal({ html, label = 'Details', size = '', origin, onClose }) {
    const prev = document.activeElement;
    const m = document.createElement('div');
    m.className = 'modal' + (size ? ' modal--' + size : '');
    m.innerHTML = `<div class="modal-scrim" data-close></div><div class="modal-card" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">
      <button class="icon-btn modal-x" type="button" data-close aria-label="Close">${icon('x')}</button><div class="modal-body">${html}</div></div>`;
    const card = $('.modal-card', m);
    if (origin) { card.style.setProperty('--ox', origin.x + 'px'); card.style.setProperty('--oy', origin.y + 'px'); }
    document.body.appendChild(m); lockScroll(true);
    if (origin) {
      // origin is in viewport coords; convert to card coords after layout
      const r = card.getBoundingClientRect();
      card.style.setProperty('--ox', (origin.x - r.left) + 'px'); card.style.setProperty('--oy', (origin.y - r.top) + 'px');
    }
    requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('is-open')));
    const close = () => {
      if (m.classList.contains('is-closing')) return;
      m.classList.add('is-closing'); m.classList.remove('is-open');
      setTimeout(() => { m.remove(); lockScroll(false); if (prev && prev.focus) prev.focus(); if (onClose) onClose(); }, reduce ? 0 : 380);
    };
    m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
    m.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); trap(e, card); });
    setTimeout(() => card.focus({ preventScroll: true }), 40);
    return { el: m, body: $('.modal-body', m), close };
  }
  const originOf = (e) => (e && e.clientX ? { x: e.clientX, y: e.clientY } : (e && e.currentTarget && e.currentTarget.getBoundingClientRect ? (() => { const r = e.currentTarget.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })() : null));

  /* ------------------------------------------------------------------ checkout hand-off (no payment details are ever collected here) */
  function checkout(e) {
    const lines = Cart.lines();
    if (!lines.length) { openDrawer(); return; }
    const pays = ['Shop Pay', 'Apple Pay', 'Google Pay', 'Visa', 'Mastercard', 'American Express', 'Discover', 'Diners Club'];
    modal({
      label: 'Checkout', size: 'sm', origin: originOf(e),
      html: `<span class="note">Checkout lives on Shopify</span>
        <h2 style="margin:12px 0 14px;font-size:34px">Your cart is ready for Shopify</h2>
        <p>In the live site, this button hands the cart to The Stompin' Grounds' own Shopify checkout. The variant IDs below are the real ones from their store, so prices, stock, taxes and the payment methods they already take stay in Shopify.</p>
        <div class="pay-logos" aria-label="Payment methods the store lists">${pays.map((p) => `<span>${p}</span>`).join('')}</div>
        <h3 style="font-size:16px;margin:20px 0 8px">The cart link Shopify would receive</h3>
        <code class="permalink">${esc(Cart.permalink())}</code>
        <p class="small muted" style="margin-top:10px">Workshop choices and phone numbers travel with each line as order notes (Shopify line-item properties).</p>
        <div class="subtotal" style="margin:18px 0 14px"><span>Subtotal</span><span>${money2(Cart.subtotal())}</span></div>
        <div class="btn-row"><button class="btn" type="button" aria-disabled="true" disabled>Checkout is off in this preview</button><button class="btn btn--ghost" type="button" data-clear>Empty the demo cart</button></div>`,
    }).el.addEventListener('click', (ev) => { if (ev.target.closest('[data-clear]')) { Cart.clear(); ev.target.closest('.modal').querySelector('[data-close]').click(); toast('Demo cart emptied', false); } });
  }

  /* ------------------------------------------------------------------ "About this preview" */
  function aboutPreview(e) {
    modal({
      label: 'About this preview', size: 'sm', origin: originOf(e),
      html: `<span class="note note--blue">About this preview</span>
      <h2 style="margin:12px 0 14px;font-size:32px">A redesign concept, not the live store</h2>
      <ul class="concept-list">
        <li><b>Real:</b> products, prices, makers, classes, class photos, store hours, address, phone and policies all come from thestompingroundsms.com (catalog read on Dec 27, 2026).</li>
        <li><b>Workshop calendar:</b> reads the store's Classes &amp; Events collection when it can, so new classes posted in Shopify appear here without anyone touching the site. If the store can't be reached it uses the Dec 27 copy. Dates are never made up; a class that has passed moves to the past-projects gallery on its own.</li>
        <li><b>Lifestyle photos</b> of people making things are licensed Adobe Stock images standing in for the studio's own photos.</li>
        <li><b>Demo only:</b> the cart lives in this browser, checkout is switched off, and forms show a confirmation without sending anything.</li>
      </ul>
      <p class="small muted" style="margin-top:14px">Concept by Williams Digital. Hidden from search engines.</p>`,
    });
  }

  /* ------------------------------------------------------------------ page wipe between pages */
  function wireWipe() {
    if (reduce) return;
    const html = document.documentElement;
    if (html.classList.contains('is-entering')) setTimeout(() => html.classList.remove('is-entering'), 900);
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download') || a.dataset.noWipe != null) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash
      if (!/\.html$|\/$/.test(url.pathname)) return;
      e.preventDefault();
      try { sessionStorage.setItem('sg-wipe', '1'); } catch (_) {}
      html.classList.add('is-leaving');
      setTimeout(() => { location.href = url.href; }, 470);
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted) html.classList.remove('is-leaving', 'is-entering'); });
  }

  /* ------------------------------------------------------------------ header + menu */
  function wireHeader() {
    const head = $('.site-head');
    const onScroll = () => head && head.classList.toggle('is-scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    $$('[data-open-cart]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openDrawer(); }));
    const sheet = $('.menu-sheet');
    const mb = $('.menu-btn');
    if (sheet && mb) {
      const set = (on) => {
        sheet.classList.toggle('is-open', on); sheet.setAttribute('aria-hidden', String(!on)); mb.setAttribute('aria-expanded', String(on)); lockScroll(on);
        if (on) setTimeout(() => $('a', sheet).focus(), 120); else mb.focus();
        sheet.inert = !on;
      };
      sheet.inert = true;
      mb.addEventListener('click', () => set(true));
      sheet.addEventListener('click', (e) => { if (e.target.closest('[data-close-menu]')) set(false); });
      sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); trap(e, sheet); });
    }
    $$('[data-concept]').forEach((b) => b.addEventListener('click', aboutPreview));
    $$('[data-checkout]').forEach((b) => b.addEventListener('click', checkout));
  }

  /* ------------------------------------------------------------------ demo forms (validate, confirm, never send) */
  function wireForms() {
    $$('form[data-demo]').forEach((f) => {
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const bad = $$('[required]', f).find((i) => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)));
        let msg = $('.form-msg', f);
        if (!msg) { msg = document.createElement('div'); msg.className = 'form-msg'; msg.setAttribute('role', 'status'); f.appendChild(msg); }
        if (bad) { msg.className = 'form-msg err'; msg.textContent = `Add ${bad.dataset.label || bad.name || 'that field'} so the studio can reach you.`; bad.focus(); return; }
        msg.className = 'form-msg done';
        msg.textContent = f.dataset.demo || 'Got it. (Preview: nothing was sent.)';
        $$('input,select,textarea,button', f).forEach((i) => { if (i.type !== 'hidden') i.disabled = true; });
      });
    });
  }

  /* ------------------------------------------------------------------ cart page */
  function wireCartPage() {
    const root = $('#cart-page'); if (!root) return;
    const linesEl = $('[data-lines]', root), sum = $('[data-summary]', root);
    wireLines(linesEl);
    const paint = () => {
      const lines = Cart.lines();
      linesEl.innerHTML = lines.length ? lines.map(lineHTML).join('') : emptyHTML();
      sum.hidden = !lines.length;
      $('[data-sub]', sum).textContent = money2(Cart.subtotal());
      $('[data-count]', sum).textContent = `${Cart.count()} item${Cart.count() === 1 ? '' : 's'}`;
    };
    document.addEventListener('cart:change', paint); paint();
  }

  document.addEventListener('cart:change', () => { paintCount(); renderDrawer(); });

  function init() {
    paintCount(); wireHeader(); wireWipe(); wireForms(); wireCartPage();
    $$('[data-year]').forEach((y) => { y.textContent = new Date().getFullYear(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.SGU = { esc, money, money2, $, $$, icon, modal, toast, openDrawer, checkout, originOf, lockScroll, reduce };
  window.Cart = Cart;
})();
