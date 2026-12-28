/* Shared UI: store hours, header (menus, search), drawers, product cards, toasts and the "fly into the bag" animation. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const A = window.FIT_ART;

  /* ---------- store facts (verified 2026-12-27; see README) ---------- */
  const STORE = {
    phone: '(251) 928-1720', tel: '+12519281720', email: 'hello@fantasyislandtoys.com',
    street: '335 Fairhope Ave', city: 'Fairhope, AL 36532',
    maps: 'https://www.google.com/maps/search/?api=1&query=Fantasy+Island+Toys+335+Fairhope+Ave+Fairhope+AL+36532',
    hours: [[12, 16], [10, 17], [10, 17], [10, 17], [10, 17], [10, 17], [10, 17]], // Sun..Sat, 24h
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  };
  const fmtH = h => (h % 12 || 12) + (h < 12 ? ' am' : ' pm');
  function centralNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const g = t => (parts.find(p => p.type === t) || {}).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
    return { day, mins: (+g('hour') % 24) * 60 + (+g('minute')) };
  }
  function status() {
    const { day, mins } = centralNow();
    const [o, c] = STORE.hours[day];
    if (mins >= o * 60 && mins < c * 60) return { open: true, text: `Open today until ${fmtH(c)}`, day };
    if (mins < o * 60) return { open: false, text: `Closed now. Opens today at ${fmtH(o)}`, day };
    const nd = (day + 1) % 7;
    return { open: false, text: `Closed now. Opens ${nd === (day + 1) % 7 ? 'tomorrow' : STORE.days[nd]} at ${fmtH(STORE.hours[nd][0])}`, day };
  }

  /* ---------- icons used by the UI ---------- */
  const IC = {
    heart: '<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M48 82 C30 68 12 54 12 36 C12 24 22 16 32 16 C40 16 46 22 48 28 C50 22 56 16 64 16 C74 16 84 24 84 36 C84 54 66 68 48 82 Z"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pail: A ? A.icon('pail') : '',
  };

  /* ---------- product card ---------- */
  function card(p, o) {
    o = o || {};
    const href = 'toy.html?h=' + encodeURIComponent(p.h);
    const sale = p.c > p.p;
    const badge = sale ? '<span class="card-badge sale">Sale</span>' : p.flags & FIT.F.BEST ? '<span class="card-badge">Best seller</span>' : p.flags & FIT.F.STAFF ? '<span class="card-badge staff">Staff pick</span>' : p.created >= FIT.NEW_SINCE ? '<span class="card-badge">New</span>' : '';
    const wished = FITS.inWish(p.h), inB = FITS.inBucket(p.h);
    const t = esc(p.t);
    const actions = o.bucket
      ? `<div class="card-actions"><button type="button" class="btn btn-sm ${inB ? 'in-bucket' : 'btn-sun'}" data-act="bucket" data-h="${esc(p.h)}" aria-pressed="${inB}">${inB ? 'In the bucket' : 'Add to bucket'}</button></div>`
      : `<div class="card-actions"><button type="button" class="btn btn-sm btn-red" data-act="cart" data-h="${esc(p.h)}">Add to cart</button><button type="button" class="pail-btn" data-act="bucket" data-h="${esc(p.h)}" aria-pressed="${inB}" aria-label="${inB ? 'Remove ' + t + ' from' : 'Add ' + t + ' to'} your Birthday Bucket" title="Birthday Bucket">${IC.pail}</button></div>`;
    return `<article class="card" data-h="${esc(p.h)}">
      <a class="card-img" href="${href}" tabindex="-1" aria-hidden="true"><img src="${FIT.img(p.img, 360)}" alt="" loading="${o.eager ? 'eager' : 'lazy'}" decoding="async" width="360" height="360"></a>
      ${badge}
      <button type="button" class="heart" data-act="wish" data-h="${esc(p.h)}" aria-pressed="${wished}" aria-label="Save ${t} to your wishlist">${IC.heart}</button>
      <div class="card-body"><p class="card-brand">${esc(p.v)}</p><h3 class="card-title"><a href="${href}">${t}</a></h3>
      <p class="price"><span class="tag${sale ? ' sale' : ''}">${FIT.money(p.p)}</span>${sale ? `<span class="was"><span class="sr">was </span>${FIT.money(p.c)}</span>` : ''}${p.variants ? '<span class="small muted">' + p.variants + ' styles</span>' : ''}</p>
      ${actions}</div></article>`;
  }

  /* ---------- toast ---------- */
  let toastT;
  function toast(html) {
    const t = $('#toast');
    if (!t) return;
    t.innerHTML = html;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 3600);
  }

  /* ---------- fly an image into a target ---------- */
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fly(fromImg, target, done) {
    if (!fromImg || !target || reduce()) { done && done(); return; }
    const a = fromImg.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!a.width || !b.width) { done && done(); return; }
    const f = document.createElement('img');
    f.src = fromImg.currentSrc || fromImg.src; f.className = 'flyer'; f.alt = '';
    const size = Math.min(a.width, 160);
    Object.assign(f.style, { left: a.left + (a.width - size) / 2 + 'px', top: a.top + (a.height - size) / 2 + 'px', width: size + 'px', height: size + 'px' });
    document.body.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const lift = Math.min(-80, dy * .35 - 140);
    const end = Math.max(.22, 46 / size);
    const anim = f.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * .45}px, ${lift}px) scale(.75) rotate(-14deg)`, opacity: 1, offset: .45 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end}) rotate(12deg)`, opacity: .9 },
    ], { duration: 720, easing: 'cubic-bezier(.45,.05,.4,1)' });
    anim.onfinish = () => { f.remove(); done && done(); };
  }
  function bump(el) { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  /* ---------- delegated actions ---------- */
  const bucketHook = { target: null, onAdd: null };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const h = b.dataset.h, act = b.dataset.act, p = FIT.get(h);
    if (!p && act !== 'open-cart' && act !== 'open-wish') return;
    const cardImg = b.closest('.card, .line-item, [data-fly-root]');
    const img = cardImg ? cardImg.querySelector('img') : null;
    if (act === 'cart') {
      const variant = b.dataset.variant ? ($(b.dataset.variant) || {}).value || '' : '';
      const qty = b.dataset.qty ? Math.max(1, +(($(b.dataset.qty) || {}).value || 1)) : 1;
      fly(img, $('#cart-btn'), () => bump($('#cart-btn')));
      FITS.addCart(h, qty, variant);
      toast(`Added to cart: ${esc(p.t)} <button type="button" class="text-btn" style="color:var(--sun)" data-act="open-cart">View cart</button>`);
    } else if (act === 'wish') {
      const on = FITS.toggleWish(h);
      b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      if (on) bump($('#wish-btn'));
      toast(on ? `Saved to your wishlist: ${esc(p.t)}` : `Removed from your wishlist: ${esc(p.t)}`);
    } else if (act === 'bucket') {
      if (FITS.inBucket(h)) {
        FITS.removeBucket(h);
        toast(`Taken out of your Birthday Bucket: ${esc(p.t)}`);
      } else {
        const target = bucketHook.target && bucketHook.target() || $('#bucket-btn');
        fly(img, target, () => { bump($('#bucket-btn')); bucketHook.onAdd && bucketHook.onAdd(h); });
        FITS.addBucket(h);
        if (!bucketHook.target) toast(`In your Birthday Bucket: ${esc(p.t)} <a href="birthday-bucket.html#builder">Open the bucket</a>`);
      }
    } else if (act === 'open-cart') { openDrawer('cart'); }
    else if (act === 'open-wish') { openDrawer('wish'); }
  });

  /* keep every card button in sync with state */
  function syncButtons() {
    $$('[data-act="wish"][data-h]').forEach(b => b.setAttribute('aria-pressed', FITS.inWish(b.dataset.h)));
    $$('[data-act="bucket"][data-h]').forEach(b => {
      const on = FITS.inBucket(b.dataset.h);
      b.setAttribute('aria-pressed', on);
      if (b.classList.contains('btn')) {
        b.classList.toggle('in-bucket', on); b.classList.toggle('btn-sun', !on);
        if (!b.dataset.keepLabel) b.textContent = on ? 'In the bucket' : 'Add to bucket';
      } else {
        const t = (FIT.get(b.dataset.h) || {}).t || '';
        b.setAttribute('aria-label', (on ? 'Remove ' + t + ' from' : 'Add ' + t + ' to') + ' your Birthday Bucket');
      }
    });
    const set = (id, n) => { const c = $(id + ' .count'); if (c) { c.textContent = n || ''; c.dataset.n = n; } };
    set('#cart-btn', FITS.cartCount()); set('#wish-btn', FITS.get().wish.length); set('#bucket-btn', FITS.get().bucket.length);
    $$('[data-cart-count]').forEach(el => { el.textContent = FITS.cartCount(); });
    if ($('#cart-dr') && $('#cart-dr').open) renderCart();
    if ($('#wish-dr') && $('#wish-dr').open) renderWish();
  }
  document.addEventListener('fit:change', syncButtons);

  /* ---------- drawers ---------- */
  function renderCart() {
    const st = FITS.get(), body = $('#cart-dr .dr-body'), foot = $('#cart-dr .dr-foot');
    if (!st.cart.length) {
      body.innerHTML = `<div class="empty">${A.icon('gift')}<p><b>Your cart is empty.</b></p><p class="muted">Find something by age, interest or budget.</p><p><a class="btn btn-sun" href="gift-finder.html">Open the Gift Finder</a></p></div>`;
      foot.hidden = true; return;
    }
    foot.hidden = false;
    body.innerHTML = st.cart.map((l, i) => {
      const p = FIT.get(l.h); if (!p) return '';
      return `<div class="line-item"><img src="${FIT.img(p.img, 160)}" alt="">
        <div><a class="li-t" href="toy.html?h=${encodeURIComponent(p.h)}">${esc(p.t)}</a><div class="li-v">${esc(p.v)}${l.variant ? ', ' + esc(l.variant) : ''}</div>
        <div class="li-row"><div class="qty" role="group" aria-label="Quantity for ${esc(p.t)}"><button type="button" data-qty="${i}" data-d="-1" aria-label="One fewer">&minus;</button><output aria-live="polite">${l.qty}</output><button type="button" data-qty="${i}" data-d="1" aria-label="One more">+</button></div>
        <b>${FIT.money(p.p * l.qty)}</b></div><button type="button" class="text-btn" data-rm="${i}">Remove</button></div></div>`;
    }).join('');
    $('#cart-dr .sum-v').textContent = FIT.money(FITS.cartTotal());
  }
  function renderWish() {
    const st = FITS.get(), body = $('#wish-dr .dr-body');
    if (!st.wish.length) {
      body.innerHTML = `<div class="empty">${A.icon('heart')}<p><b>No saved toys yet.</b></p><p class="muted">Tap the heart on any toy to keep it here for later.</p></div>`;
      return;
    }
    body.innerHTML = st.wish.map(h => {
      const p = FIT.get(h); if (!p) return '';
      return `<div class="line-item"><img src="${FIT.img(p.img, 160)}" alt="">
        <div><a class="li-t" href="toy.html?h=${encodeURIComponent(p.h)}">${esc(p.t)}</a><div class="li-v">${esc(p.v)}, ${FIT.money(p.p)}</div>
        <div class="li-row"><button type="button" class="btn btn-sm btn-red" data-act="cart" data-h="${esc(h)}">Add to cart</button><button type="button" class="btn btn-sm ${FITS.inBucket(h) ? 'in-bucket' : 'btn-sun'}" data-act="bucket" data-h="${esc(h)}">${FITS.inBucket(h) ? 'In the bucket' : 'Add to bucket'}</button></div>
        <button type="button" class="text-btn" data-unwish="${esc(h)}">Remove</button></div></div>`;
    }).join('');
  }
  function openDrawer(which) {
    const d = $('#' + which + '-dr');
    if (!d) return;
    $$('dialog[open]').forEach(x => x !== d && x.close());
    which === 'cart' ? renderCart() : renderWish();
    if (!d.open) d.showModal();
  }
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-qty]');
    if (q) { const i = +q.dataset.qty, l = FITS.get().cart[i]; if (l) FITS.setQty(i, l.qty + +q.dataset.d); return; }
    const r = e.target.closest('[data-rm]');
    if (r) { FITS.removeCart(+r.dataset.rm); return; }
    const u = e.target.closest('[data-unwish]');
    if (u) { FITS.toggleWish(u.dataset.unwish); return; }
    const c = e.target.closest('[data-close]');
    if (c) { const d = c.closest('dialog'); d && d.close(); return; }
    const ck = e.target.closest('#checkout-btn');
    if (ck) { $('#checkout-note').hidden = false; return; }
    if (e.target.tagName === 'DIALOG' && e.target.open) {  // click on backdrop
      const r2 = e.target.getBoundingClientRect();
      if (e.clientX < r2.left || e.clientX > r2.right || e.clientY < r2.top || e.clientY > r2.bottom) e.target.close();
    }
  });

  /* ---------- header: menus, search, status ---------- */
  function initHeader() {
    const s = status();
    $$('[data-status]').forEach(el => { el.textContent = s.text; el.classList.toggle('closed', !s.open); });
    $$('[data-door-sign]').forEach(el => { el.textContent = s.open ? 'OPEN' : 'CLOSED'; });
    $$('table.hours tr[data-day]').forEach(tr => tr.classList.toggle('today', +tr.dataset.day === s.day));

    const head = $('.head');
    if (head) {
      const setH = () => document.documentElement.style.setProperty('--head-h', head.offsetHeight + 'px');
      setH(); new ResizeObserver(setH).observe(head);
    }
    // mega menus
    $$('.nav-btn').forEach(btn => {
      const panel = $('#' + btn.getAttribute('aria-controls'));
      const li = btn.closest('li');
      let t;
      const open = v => { btn.setAttribute('aria-expanded', v); panel.hidden = !v; };
      btn.addEventListener('click', e => { const isOpen = btn.getAttribute('aria-expanded') === 'true'; const v = (e.detail > 0 && isOpen && matchMedia('(hover:hover)').matches) ? true : !isOpen; $$('.nav-btn').forEach(b => b !== btn && (b.setAttribute('aria-expanded', 'false'), $('#' + b.getAttribute('aria-controls')).hidden = true)); open(v); });
      li.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) { clearTimeout(t); open(true); } });
      li.addEventListener('mouseleave', () => { if (matchMedia('(hover:hover)').matches) t = setTimeout(() => open(false), 160); });
      li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) open(false); });
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') $$('.nav-btn[aria-expanded="true"]').forEach(b => { b.setAttribute('aria-expanded', 'false'); $('#' + b.getAttribute('aria-controls')).hidden = true; b.focus(); });
    });
    $('#menu-btn') && $('#menu-btn').addEventListener('click', () => $('#mnav').showModal());
    $('#cart-btn') && $('#cart-btn').addEventListener('click', () => openDrawer('cart'));
    $('#wish-btn') && $('#wish-btn').addEventListener('click', () => openDrawer('wish'));

    // search with suggestions
    const form = $('#search'), input = $('#q'), box = $('#suggest');
    // the full placeholder is cut off on phones; keep the count, drop the list
    if (input && matchMedia('(max-width: 640px)').matches) input.placeholder = input.placeholder.replace(/ toys, games and books$/, ' toys');
    if (form) {
      let sel = -1, items = [];
      const params = new URLSearchParams(location.search);
      if (params.get('q') && /shop\.html$/.test(location.pathname)) input.value = params.get('q');
      const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); sel = -1; };
      const render = () => {
        const q = input.value.trim();
        if (q.length < 2) return close();
        items = FIT.filter({ q }).slice(0, 6);
        box.innerHTML = (items.length ? items.map((p, i) => `<a role="option" id="sg-${i}" aria-selected="false" href="toy.html?h=${encodeURIComponent(p.h)}"><img src="${FIT.img(p.img, 120)}" alt=""><span><span class="s-t">${esc(p.t)}</span><br><span class="s-v">${esc(p.v)}</span></span><span class="s-p">${FIT.money(p.p)}</span></a>`).join('')
          : `<div class="s-none">No toys match “${esc(q)}”. Try a brand, a toy, or an interest like “dinosaur”.</div>`) +
          `<a class="s-all" href="shop.html?q=${encodeURIComponent(q)}">See every result for “${esc(q)}”</a>`;
        box.hidden = false; input.setAttribute('aria-expanded', 'true'); sel = -1;
      };
      let deb;
      input.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(render, 90); });
      input.addEventListener('focus', () => input.value.trim().length > 1 && render());
      input.addEventListener('keydown', e => {
        const opts = $$('[role="option"]', box);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          if (box.hidden || !opts.length) return;
          e.preventDefault();
          sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
          opts.forEach((o, i) => o.setAttribute('aria-selected', i === sel));
          input.setAttribute('aria-activedescendant', 'sg-' + sel);
        } else if (e.key === 'Enter' && sel >= 0 && opts[sel]) { e.preventDefault(); location.href = opts[sel].href; }
        else if (e.key === 'Escape') close();
      });
      document.addEventListener('click', e => { if (!form.contains(e.target)) close(); });
      form.addEventListener('submit', e => { e.preventDefault(); const q = input.value.trim(); location.href = 'shop.html' + (q ? '?q=' + encodeURIComponent(q) : ''); });
    }
    syncButtons();
  }

  /* rails: arrow buttons */
  function initRails(root) {
    $$('.rail', root).forEach(r => {
      const tr = $('.rail-track', r), prev = $('[data-prev]', r.parentElement), next = $('[data-next]', r.parentElement);
      if (!tr || !prev) return;
      const upd = () => { prev.disabled = tr.scrollLeft < 8; next.disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 8; };
      prev.onclick = () => tr.scrollBy({ left: -tr.clientWidth * .9, behavior: reduce() ? 'auto' : 'smooth' });
      next.onclick = () => tr.scrollBy({ left: tr.clientWidth * .9, behavior: reduce() ? 'auto' : 'smooth' });
      tr.addEventListener('scroll', upd, { passive: true }); upd();
      new ResizeObserver(upd).observe(tr);
    });
  }

  window.FITUI = { $, $$, esc, card, toast, fly, bump, STORE, status, fmtH, IC, openDrawer, bucketHook, initRails, syncButtons };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHeader); else initHeader();
})();
