/* Seeds concept cart. Lines follow the shape of Shopify's Ajax Cart API (/cart.js):
   { key, id (variant id), product_id, handle, title, variant_title, price (cents), quantity,
     selling_plan, selling_plan_name, properties, image, requires_shipping }.
   In this preview the cart lives in localStorage. On the live store, the LocalAdapter below is
   replaced by Shopify's /cart/add.js, /cart/change.js and /cart.js with the same payloads. */
(function () {
  const S = window.SEEDS;
  const KEY = 'seeds-demo-cart-v1';

  // every purchasable variant in the catalogue, by id
  const V = {};
  S.ALL.forEach(p => p.variants.forEach(v => {
    V[v.id] = { kind: p.kind === 'giftcard' ? 'one-time' : 'one-time', product_id: p.id, handle: p.handle, title: p.title, variant_title: p.variants.length > 1 || p.optionName ? v.title : '', price: v.price, image: p.label || p.img, contain: p.kind === 'gear', requires_shipping: !p.digital, available: v.available };
  }));
  ['classics', 'connoisseur'].forEach(t => {
    const sub = S.SUBS[t];
    Object.entries(sub.variants).forEach(([size, [id, price]]) => {
      V[id] = { kind: 'subscription', tier: t, product_id: sub.id, handle: sub.handle, title: sub.title + ' Subscription', variant_title: S.SUBS.sizes[size].label, price, image: sub.box, requires_shipping: true, available: true, plans: sub.plans };
    });
  });
  S.SUBS.gifts.forEach(g => {
    V[g.variant] = { kind: 'gift', product_id: g.id, handle: g.handle, title: g.title, variant_title: 'The Classics, 12 oz monthly', price: g.price, image: g.img, requires_shipping: false, available: true, months: g.months };
  });

  const planName = (info, planId) => {
    if (!planId || !info.plans) return null;
    const weeks = Number(Object.keys(info.plans).find(k => String(info.plans[k]) === String(planId)));
    return weeks ? 'Delivery every ' + (weeks === 1 ? 'week' : weeks + ' weeks') : null;
  };
  const weeksOf = (info, planId) => info.plans ? Number(Object.keys(info.plans).find(k => String(info.plans[k]) === String(planId))) : null;

  const LocalAdapter = {
    read() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.items)) return s; } catch (e) { /* fall through */ } return { items: [], code: null }; },
    write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode: keep in memory */ } },
  };
  /* Live-store equivalent, for reference when this concept becomes the Shopify theme:
     add:    fetch('/cart/add.js',    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ id, quantity, selling_plan, properties }] }) })
     change: fetch('/cart/change.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: key, quantity }) })
     read:   fetch('/cart.js')
     code:   fetch('/discount/SUBSCRIPTION25') before checkout, then location = '/checkout' */

  let state = LocalAdapter.read();
  const emit = () => document.dispatchEvent(new CustomEvent('cart:change', { detail: Cart.totals() }));
  window.addEventListener('storage', e => { if (e.key === KEY) { state = LocalAdapter.read(); emit(); } });

  const lineKey = (id, plan, props) => [id, plan || '', JSON.stringify(props || {})].join('|');

  const Cart = {
    variants: V,
    info: id => V[id],
    get items() { return state.items; },
    get code() { return state.code; },
    add({ id, quantity = 1, selling_plan = null, properties = {} }) {
      const info = V[id];
      if (!info) throw new Error('Unknown variant ' + id);
      if (!info.available) throw new Error('That option is sold out.');
      if (info.kind === 'subscription' && !selling_plan) throw new Error('Choose a delivery frequency.');
      const clean = {};
      Object.entries(properties).forEach(([k, v]) => { if (v != null && String(v).trim() !== '') clean[k] = String(v).trim(); });
      const key = lineKey(id, selling_plan, clean);
      const found = state.items.find(l => l.key === key);
      if (found) found.quantity = Math.min(99, found.quantity + quantity);
      else state.items.push({
        key, id: Number(id), product_id: info.product_id, handle: info.handle, title: info.title, variant_title: info.variant_title,
        price: info.price, quantity, selling_plan: selling_plan ? Number(selling_plan) : null,
        selling_plan_name: planName(info, selling_plan), weeks: weeksOf(info, selling_plan), properties: clean,
        image: info.image, contain: !!info.contain, line_kind: info.kind, months: info.months || null, requires_shipping: info.requires_shipping,
      });
      LocalAdapter.write(state); emit();
      return state.items.find(l => l.key === key);
    },
    change(key, quantity) {
      const l = state.items.find(x => x.key === key);
      if (!l) return;
      if (quantity <= 0) state.items = state.items.filter(x => x.key !== key); else l.quantity = Math.min(99, quantity);
      LocalAdapter.write(state); emit();
    },
    remove(key) { this.change(key, 0); },
    clear() { state = { items: [], code: null }; LocalAdapter.write(state); emit(); },
    applyCode(code) {
      const c = String(code || '').trim().toUpperCase();
      if (!c) { state.code = null; LocalAdapter.write(state); emit(); return { ok: true }; }
      if (c !== S.SUBS.code.code) return { ok: false, msg: 'That code isn’t valid. Check the spelling and try again.' };
      state.code = c; LocalAdapter.write(state); emit();
      const has = state.items.some(l => l.line_kind === 'subscription');
      return { ok: true, msg: has ? '25% off your subscription items is applied.' : 'Saved. It takes 25% off subscription items, so add one to see the saving.' };
    },
    count() { return state.items.reduce((n, l) => n + l.quantity, 0); },
    totals() {
      const items = state.items;
      const subtotal = items.reduce((s, l) => s + l.price * l.quantity, 0);
      const subItems = items.filter(l => l.line_kind === 'subscription');
      const discount = state.code ? Math.round(subItems.reduce((s, l) => s + l.price * l.quantity, 0) * S.SUBS.code.pct / 100) : 0;
      return { count: this.count(), subtotal, discount, total: subtotal - discount, items, code: state.code, hasSub: subItems.length > 0, hasGift: items.some(l => l.line_kind === 'gift'), shipping: items.some(l => l.requires_shipping) };
    },
    // payload a live Shopify store would receive for the same cart
    toShopify() { return state.items.map(l => ({ id: l.id, quantity: l.quantity, selling_plan: l.selling_plan || undefined, properties: Object.keys(l.properties).length ? l.properties : undefined })); },
  };
  window.Cart = Cart;
})();
