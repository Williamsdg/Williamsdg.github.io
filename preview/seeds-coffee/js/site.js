/* Seeds concept: shared site behaviour */
(function () {
  const S = window.SEEDS, Cart = window.Cart;
  const ROOT = document.body.dataset.root || '';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = S.moneyExact, short = S.money;
  const IMGS = window.SEEDS_IMGS || {};
  function img(name, want = 700, alt = '', cls = '') {
    const set = IMGS[name];
    if (!set) return '';
    const best = set.find(f => f[1] >= want) || set[set.length - 1];
    const srcset = set.length > 1 ? ` srcset="${set.map(f => ROOT + 'img/' + f[0] + ' ' + f[1] + 'w').join(', ')}" sizes="${want}px"` : '';
    return `<img src="${ROOT}img/${best[0]}"${srcset} width="${best[1]}" height="${best[2]}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} loading="lazy" decoding="async">`;
  }
  window.SeedsUI = { img, esc, $, $$, ROOT };

  /* header */
  const hdr = $('.hdr');
  if (hdr && document.body.classList.contains('has-hero')) {
    hdr.classList.add('over');
    const onScroll = () => hdr.classList.toggle('solid', window.scrollY > 40);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* focus trap for sheet / drawer / modal */
  let lastFocus = null;
  const focusables = el => $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])', el).filter(n => n.offsetParent !== null || n === document.activeElement);
  function trap(el, e) {
    if (e.key !== 'Tab') return;
    const f = focusables(el); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  const scrim = $('.scrim');
  let openLayer = null;
  function openPanel(el, focusEl) {
    if (openLayer && openLayer !== el) closePanel(openLayer, false);
    lastFocus = lastFocus || document.activeElement;
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    if (scrim && el !== sheet) scrim.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    openLayer = el;
    setTimeout(() => (focusEl || focusables(el)[0] || el).focus({ preventScroll: true }), 60);
  }
  function closePanel(el, restore = true) {
    if (!el) return;
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
    if (scrim) scrim.classList.remove('open');
    document.documentElement.style.overflow = '';
    openLayer = null;
    if (restore && lastFocus) { lastFocus.focus({ preventScroll: true }); }
    if (restore) lastFocus = null;
  }
  document.addEventListener('keydown', e => {
    if (!openLayer) return;
    if (e.key === 'Escape') closePanel(openLayer);
    else trap(openLayer, e);
  });
  scrim && scrim.addEventListener('click', () => closePanel(openLayer));

  /* mobile sheet */
  const sheet = $('.sheet');
  $$('[data-menu-open]').forEach(b => b.addEventListener('click', () => { openPanel(sheet); b.setAttribute('aria-expanded', 'true'); }));
  $$('[data-menu-close]').forEach(b => b.addEventListener('click', () => { closePanel(sheet); $$('[data-menu-open]').forEach(x => x.setAttribute('aria-expanded', 'false')); }));
  sheet && $$('a', sheet).forEach(a => a.addEventListener('click', () => closePanel(sheet, false)));

  /* toast */
  const toast = $('.toast');
  let toastT;
  function showToast(html) {
    if (!toast) return;
    $('.toast-msg', toast).innerHTML = html;
    toast.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 4200);
  }
  toast && $('[data-toast-cart]', toast).addEventListener('click', () => { toast.classList.remove('show'); openCart(); });

  /* cart drawer */
  const drawer = $('.drawer');
  function lineHTML(l, big) {
    const plan = l.line_kind === 'subscription' ? `<span class="plan plan-sub">${esc(l.selling_plan_name)}, recurring</span>`
      : l.line_kind === 'gift' ? `<span class="plan plan-gift">Prepaid gift: ${l.months} monthly bags</span>` : '';
    const props = Object.keys(l.properties || {}).length ? `<p class="props">${Object.entries(l.properties).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join('<br>')}</p>` : '';
    return `<div class="line" data-key="${esc(l.key)}">
      <div class="line-img${l.contain ? ' contain' : ''}">${img(l.image, 160, '')}</div>
      <div>
        <h3>${esc(l.title)}</h3>
        ${l.variant_title ? `<p class="v">${esc(l.variant_title)}</p>` : ''}
        ${plan}${props}
        <div class="line-ctl">
          <div class="stepper" role="group" aria-label="Quantity for ${esc(l.title)}">
            <button type="button" data-q="-1" aria-label="Decrease quantity">−</button><span aria-live="polite">${l.quantity}</span><button type="button" data-q="1" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="rm" data-rm>Remove</button>
        </div>
      </div>
      <div class="line-price">${money(l.price * l.quantity)}${l.quantity > 1 ? `<small>${money(l.price)} each</small>` : ''}${l.line_kind === 'subscription' ? `<small>per delivery</small>` : ''}</div>
    </div>`;
  }
  function summaryHTML(t) {
    let h = `<div class="sum-row"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>`;
    if (t.discount) h += `<div class="sum-row disc"><span>${esc(t.code)}: 25% off subscriptions</span><span>−${money(t.discount)}</span></div>`;
    h += `<div class="sum-row big"><span>Due today</span><span>${money(t.total)}</span></div>`;
    const subs = t.items.filter(l => l.line_kind === 'subscription');
    if (subs.length) h += `<p class="demo-note">Then ${subs.map(l => `${money(l.price * l.quantity)} every ${l.weeks === 1 ? 'week' : l.weeks + ' weeks'} for ${esc(l.title.replace(' Subscription', ''))}`).join(', ')}, until you change or cancel.</p>`;
    if (t.hasGift) h += `<p class="demo-note">Gift subscriptions are paid in full today and don’t renew.</p>`;
    return h;
  }
  function renderCart() {
    const t = Cart.totals();
    $$('.cart-count').forEach(c => { c.textContent = t.count; c.dataset.n = t.count; });
    $$('[data-cart-label]').forEach(c => c.setAttribute('aria-label', `Cart, ${t.count} item${t.count === 1 ? '' : 's'}`));
    $$('[data-cart-lines]').forEach(box => {
      box.innerHTML = t.items.length ? t.items.map(l => lineHTML(l)).join('') : `<div class="cart-empty"><p>Your cart is empty.</p><a class="btn btn-dark" href="${ROOT}collections/coffee/">Shop coffee</a><a class="txtlink" href="${ROOT}pages/subscription-service/">Build a subscription</a></div>`;
    });
    $$('[data-cart-summary]').forEach(box => { box.innerHTML = t.items.length ? summaryHTML(t) : ''; });
    $$('[data-cart-foot]').forEach(f => { f.hidden = !t.items.length; });
    $$('[data-code-input]').forEach(i => { if (document.activeElement !== i) i.value = t.code || ''; });
  }
  document.addEventListener('click', e => {
    const line = e.target.closest('.line[data-key]');
    if (line) {
      const key = line.dataset.key, l = Cart.items.find(x => x.key === key);
      if (!l) return;
      const q = e.target.closest('[data-q]');
      if (q) Cart.change(key, l.quantity + Number(q.dataset.q));
      if (e.target.closest('[data-rm]')) { Cart.remove(key); showToast(`Removed ${esc(l.title)}.`); }
    }
  });
  function openCart() { if (drawer) openPanel(drawer, $('.drawer-head h2', drawer)); }
  window.SeedsUI.openCart = openCart; window.SeedsUI.toast = showToast;
  $$('[data-cart-open]').forEach(b => b.addEventListener('click', e => { if (drawer) { e.preventDefault(); openCart(); } }));
  $$('[data-cart-close]').forEach(b => b.addEventListener('click', () => closePanel(drawer)));
  document.addEventListener('cart:change', renderCart);
  renderCart();

  /* discount code (cart page + drawer) */
  $$('[data-code-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const r = Cart.applyCode($('[data-code-input]', f).value);
    const out = $('[data-code-msg]', f);
    if (out) { out.textContent = r.msg || (r.ok ? 'Code removed.' : ''); out.className = r.ok ? 'form-note' : 'err'; }
  }));

  /* checkout (demo) */
  const co = $('#checkout');
  function openCheckout() {
    const t = Cart.totals();
    if (!t.items.length) return;
    const lines = t.items.map(l => {
      const what = l.line_kind === 'subscription' ? `${esc(l.variant_title)}, ${esc(l.selling_plan_name.toLowerCase())}. Renews at ${money(l.price)} per delivery.`
        : l.line_kind === 'gift' ? `Paid once. ${l.months} monthly bags, shipping included.` : esc(l.variant_title || '');
      return `<div class="co-line"><span>${l.quantity} × ${esc(l.title)}<small>${what}</small></span><b>${money(l.price * l.quantity)}</b></div>`;
    }).join('');
    $('.co-body', co).innerHTML = `<div class="co-lines">${lines}
      ${t.discount ? `<div class="co-line"><span>${esc(t.code)}</span><b>−${money(t.discount)}</b></div>` : ''}
      <div class="co-line" style="font-weight:800;font-size:1.1rem"><span>Due today, before shipping and tax</span><b>${money(t.total)}</b></div></div>`;
    openPanel(co, $('h2', co));
  }
  $$('[data-checkout]').forEach(b => b.addEventListener('click', () => { closePanel(drawer, false); setTimeout(openCheckout, 80); }));
  co && $$('[data-co-close]', co).forEach(b => b.addEventListener('click', () => closePanel(co)));
  co && $('[data-co-clear]', co) && $('[data-co-clear]', co).addEventListener('click', () => { Cart.clear(); closePanel(co); showToast('Cart cleared.'); });

  /* adding to cart */
  function added(line, openDrawer) {
    if (openDrawer) openCart();
    else showToast(`Added ${esc(line.title)}${line.variant_title ? ', ' + esc(line.variant_title) : ''}.`);
  }
  window.SeedsUI.added = added;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    e.preventDefault();
    try { const l = Cart.add({ id: Number(b.dataset.add), quantity: 1 }); added(l, false); }
    catch (err) { showToast(esc(err.message)); }
  });

  /* quick view */
  const qv = $('#quickview');
  const kindLabel = p => ({ single: 'Single origin', blend: 'Blend', decaf: 'Decaf', topshelf: 'Top Shelf Series', merch: 'Merch', gear: p.brand + ' brew gear', giftcard: 'Gift card' })[p.kind] || '';
  function optionLegend(p) { return S.COFFEE.includes(p) ? 'Bag size' : (p.optionName || 'Option'); }
  function optionsHTML(p, name) {
    if (p.variants.length < 2) return '';
    const first = p.variants.find(v => v.available) || p.variants[0];
    return `<fieldset class="opts"><legend>${optionLegend(p)}</legend><div class="opt-row">${p.variants.map(v => `<label class="opt"><input type="radio" name="${name}" value="${v.id}" ${v.id === first.id ? 'checked' : ''} ${v.available ? '' : 'disabled'}><span>${esc(v.title)}${S.COFFEE.includes(p) || p.kind === 'gear' ? `<small>${v.available ? money(v.price) : 'Sold out'}</small>` : (v.available ? '' : '<small>Sold out</small>')}</span></label>`).join('')}</div></fieldset>`;
  }
  window.SeedsUI.optionsHTML = optionsHTML;
  function openQuick(handle) {
    const p = S.byHandle[handle];
    if (!p || !qv) return;
    const isCoffee = S.COFFEE.includes(p);
    const media = isCoffee ? p.label : p.img;
    const first = p.variants.find(v => v.available) || p.variants[0];
    $('.qv', qv).innerHTML = `
      <div class="qv-media${p.kind === 'gear' ? ' contain' : ''}${isCoffee ? ' label' : ''}">${img(media, 900, p.title)}</div>
      <div class="qv-body">
        <p class="kind">${kindLabel(p)}</p>
        <h2 class="d3" id="qv-title" tabindex="-1">${esc(p.title)}</h2>
        ${isCoffee ? `<ul class="notes" aria-label="Tasting notes">${p.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        ${p.lede ? `<p class="lede">${esc(p.lede)}</p>` : (p.use ? `<p class="lede">${esc(p.use)}.</p>` : '')}
        ${isCoffee ? `<dl class="blueprint"><div><dt>Origin</dt><dd>${esc(p.country)}</dd></div><div><dt>Process</dt><dd>${esc(p.process)}</dd></div><div><dt>${p.kind === 'blend' || p.kind === 'decaf' ? 'Made for' : 'Producer'}</dt><dd>${esc(p.kind === 'blend' ? (p.handle === 'iron-fist' ? 'Filter and milk drinks' : 'Milk drinks and espresso') : p.kind === 'decaf' ? 'Night owls' : p.producer.split(',')[0])}</dd></div></dl>` : ''}
        <p class="pdp-price" data-qv-price>${money(first.price)}</p>
        <form data-qv-form>
          ${optionsHTML(p, 'qv-variant')}
          <div class="qv-foot">
            <div class="buy-row">
              <div class="stepper" role="group" aria-label="Quantity"><button type="button" data-step="-1" aria-label="Decrease quantity">−</button><input type="number" name="qty" value="1" min="1" max="20" aria-label="Quantity" inputmode="numeric"><button type="button" data-step="1" aria-label="Increase quantity">+</button></div>
              <button class="btn btn-fill" type="submit" ${p.available ? '' : 'disabled'}>${p.available ? 'Add to cart' : 'Sold out'}</button>
            </div>
            <a class="txtlink" href="${ROOT}products/${p.handle}/">See full details${isCoffee ? ' and the producer’s story' : ''}</a>
          </div>
        </form>
      </div>`;
    const form = $('[data-qv-form]', qv);
    wireBuyForm(form, p, line => { closePanel(qv, false); added(line, true); });
    openPanel(qv, $('#qv-title', qv));
  }
  function wireBuyForm(form, p, onAdded) {
    const priceEl = form.closest('.qv-body, .pdp-info').querySelector('[data-qv-price], [data-price]');
    const current = () => { const r = $('input[type=radio]:checked', form); return r ? p.variants.find(v => v.id === Number(r.value)) : (p.variants.find(v => v.available) || p.variants[0]); };
    const qty = $('input[name=qty]', form);
    form.addEventListener('change', () => { const v = current(); if (priceEl) priceEl.textContent = money(v.price); });
    $$('[data-step]', form).forEach(b => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(20, (Number(qty.value) || 1) + Number(b.dataset.step))); }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = current();
      try { const line = Cart.add({ id: v.id, quantity: Math.max(1, Math.min(20, Number(qty.value) || 1)) }); onAdded(line); }
      catch (err) { showToast(esc(err.message)); }
    });
  }
  window.SeedsUI.wireBuyForm = wireBuyForm;
  document.addEventListener('click', e => { const b = e.target.closest('[data-qv]'); if (b) { e.preventDefault(); lastFocus = b; openQuick(b.dataset.qv); } });
  qv && $('.modal-x', qv).addEventListener('click', () => closePanel(qv));
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) closePanel(m); }));

  /* product page buy form */
  const pdp = $('[data-pdp]');
  if (pdp) {
    const p = S.byHandle[pdp.dataset.pdp];
    wireBuyForm($('form', pdp), p, line => added(line, true));
    $$('.thumbs button', pdp).forEach(b => b.addEventListener('click', () => {
      $$('.thumbs button', pdp).forEach(x => x.setAttribute('aria-current', 'false'));
      b.setAttribute('aria-current', 'true');
      $('.pdp-main', pdp).innerHTML = img(b.dataset.img, 1200, b.dataset.alt || '');
    }));
  }

  /* open now (Central time) */
  function central() {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
    return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday), m: Number(parts.hour) * 60 + Number(parts.minute) };
  }
  const fmt = m => { const h = Math.floor(m / 60), mm = m % 60; return (h % 12 || 12) + (mm ? ':' + String(mm).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
  const dayName = d => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d];
  function status() {
    const now = central(), rule = d => S.SHOP.hours.find(h => h.d.includes(d));
    const today = rule(now.d);
    if (today && now.m >= today.o && now.m < today.c) return { open: true, text: `Open now until ${fmt(today.c)}` };
    if (today && now.m < today.o) return { open: false, text: `Closed now. Opens today at ${fmt(today.o)}` };
    for (let i = 1; i <= 7; i++) { const d = (now.d + i) % 7, r = rule(d); if (r) return { open: false, text: `Closed now. Opens ${i === 1 ? 'tomorrow' : dayName(d)} at ${fmt(r.o)}` }; }
    return { open: false, text: 'Closed now' };
  }
  const st = status();
  $$('[data-status]').forEach(el => { el.classList.toggle('closed', !st.open); $('span', el).textContent = st.text; });
  const nowD = central().d;
  $$('.hours tr[data-days]').forEach(tr => { if (tr.dataset.days.split(',').map(Number).includes(nowD)) { tr.classList.add('today'); tr.querySelector('th').insertAdjacentHTML('beforeend', ' <span class="sr">(today)</span>'); } });

  /* lazy map */
  const lazy = $$('iframe[data-src]');
  if (lazy.length) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.src = en.target.dataset.src; io.unobserve(en.target); } }), { rootMargin: '400px' });
    lazy.forEach(f => io.observe(f));
  }

  /* reveal */
  const rv = $$('.reveal');
  if (rv.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
    rv.forEach(n => io.observe(n));
  } else rv.forEach(n => n.classList.add('in'));

  /* seed-to-cup sticky story */
  const frame = $('.story-frame');
  if (frame) {
    const pics = $$('img', frame), count = $('.story-count', frame), steps = $$('.step');
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const i = steps.indexOf(en.target);
      pics.forEach((p, k) => p.classList.toggle('on', k === i));
      if (count) count.textContent = String(i + 1).padStart(2, '0') + ' of ' + String(steps.length).padStart(2, '0');
    }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => io.observe(s));
  }

  /* shelf filter (home) and collection filter + sort */
  $$('[data-filter-group]').forEach(group => {
    const scope = document.getElementById(group.dataset.filterGroup);
    const sort = $('[data-sort]', group.closest('section, main') || document);
    const countEl = $('[data-count]', group.closest('section, main') || document);
    const empty = $('[data-empty]', scope.parentElement);
    function apply() {
      const f = ($('[aria-pressed="true"]', group) || {}).dataset ? $('[aria-pressed="true"]', group).dataset.f : 'all';
      const cards = $$('[data-type]', scope);
      let n = 0;
      cards.forEach(c => { const show = f === 'all' || c.dataset.type.split(' ').includes(f); c.hidden = !show; if (show) n++; });
      if (sort) {
        const by = sort.value;
        const sorted = [...cards].sort((a, b) => by === 'price-asc' ? a.dataset.price - b.dataset.price : by === 'price-desc' ? b.dataset.price - a.dataset.price : by === 'az' ? a.dataset.title.localeCompare(b.dataset.title) : a.dataset.order - b.dataset.order);
        sorted.forEach(c => scope.appendChild(c));
      }
      if (countEl) countEl.textContent = n + (n === 1 ? ' product' : ' products');
      if (empty) empty.hidden = n > 0;
      if (group.dataset.url !== undefined) { const u = new URL(location.href); if (f === 'all') u.searchParams.delete('type'); else u.searchParams.set('type', f); history.replaceState(null, '', u); }
    }
    $$('[data-f]', group).forEach(b => b.addEventListener('click', () => { $$('[data-f]', group).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); apply(); }));
    sort && sort.addEventListener('change', apply);
    const pre = new URLSearchParams(location.search).get('type');
    if (pre && $(`[data-f="${pre}"]`, group)) { $$('[data-f]', group).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.f === pre))); }
    apply();
  });

  /* brew tabs + calculator */
  $$('[data-tabs]').forEach(tl => {
    const tabs = $$('[role=tab]', tl);
    const sel = t => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; sel(n); n.focus(); } });
    });
  });
  $$('[data-calc]').forEach(c => {
    const n = $('[data-n]', c), out = $('[data-out]', c);
    const ratio = Number(c.dataset.ratio), water = Number(c.dataset.water), dose = Number(c.dataset.dose || 0), unit = c.dataset.unit;
    function draw() {
      const k = Number(n.textContent);
      if (dose) out.innerHTML = `${dose * k} g coffee in, about ${dose * ratio * k} g espresso out`;
      else { const w = water * k; out.innerHTML = `${Math.round(w / ratio)} g coffee to ${w} g water`; }
      $('[data-unit]', c).textContent = unit + 's';
    }
    $$('[data-d]', c).forEach(b => b.addEventListener('click', () => { n.textContent = Math.max(1, Math.min(8, Number(n.textContent) + Number(b.dataset.d))); draw(); }));
    draw();
  });

  /* demo forms: newsletter, contact, wholesale */
  $$('form[data-demo]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('[required]', f).filter(i => !i.value.trim() || (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim())));
    $$('.err', f).forEach(x => x.remove());
    $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
    if (bad.length) {
      bad.forEach(i => { i.setAttribute('aria-invalid', 'true'); i.insertAdjacentHTML('afterend', `<span class="err" role="alert">${i.type === 'email' ? 'Enter an email address like name@example.com.' : 'Fill in this field.'}</span>`); });
      bad[0].focus(); return;
    }
    try { const all = JSON.parse(localStorage.getItem('seeds-demo-forms') || '[]'); all.push({ form: f.dataset.demo, at: new Date().toISOString(), data: Object.fromEntries(new FormData(f)) }); localStorage.setItem('seeds-demo-forms', JSON.stringify(all)); } catch (err) { /* ignore */ }
    const msg = { newsletter: 'You’re on the list.', contact: 'Thanks. Your message is ready for the Seeds team.', wholesale: 'Thanks. The Seeds team will be in touch about wholesale.' }[f.dataset.demo];
    const live = f.dataset.demo === 'newsletter' ? 'adds you to the Seeds email list' : 'goes to ' + esc(S.SHOP.email);
    f.innerHTML = `<div class="ok" role="status"><div><b>${msg}</b><p class="form-note">This preview doesn’t send anything. On the live site this form ${live}.</p></div></div>`;
  }));
})();
