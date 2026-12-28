/* Local demo state: cart, wishlist and Birthday Bucket live only in this browser (localStorage). Nothing is sent anywhere. */
(function () {
  const KEY = 'fit-demo-v1';
  const blank = () => ({ cart: [], wish: [], bucket: [] });
  let st = load();

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && Array.isArray(s.cart) && Array.isArray(s.wish) && Array.isArray(s.bucket)) return s;
    } catch (e) { /* storage off or corrupt: start fresh */ }
    return blank();
  }
  function save(type, detail) {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode: keep in memory */ }
    document.dispatchEvent(new CustomEvent('fit:change', { detail: Object.assign({ type }, detail || {}) }));
  }
  window.addEventListener('storage', e => {
    if (e.key === KEY) { st = load(); document.dispatchEvent(new CustomEvent('fit:change', { detail: { type: 'sync' } })); }
  });

  const valid = h => !!(window.FIT && FIT.get(h));
  const S = {
    get: () => st,
    cartCount: () => st.cart.reduce((n, l) => n + l.qty, 0),
    cartTotal: () => st.cart.reduce((n, l) => { const p = FIT.get(l.h); return n + (p ? p.p * l.qty : 0); }, 0),
    addCart(h, qty, variant) {
      if (!valid(h)) return;
      const l = st.cart.find(x => x.h === h && (x.variant || '') === (variant || ''));
      if (l) l.qty = Math.min(99, l.qty + (qty || 1)); else st.cart.push({ h, qty: qty || 1, variant: variant || '' });
      save('cart', { h, added: true });
    },
    setQty(idx, qty) {
      if (!st.cart[idx]) return;
      if (qty <= 0) st.cart.splice(idx, 1); else st.cart[idx].qty = Math.min(99, qty);
      save('cart');
    },
    removeCart(idx) { st.cart.splice(idx, 1); save('cart'); },
    inWish: h => st.wish.includes(h),
    toggleWish(h) {
      if (!valid(h)) return false;
      const i = st.wish.indexOf(h);
      if (i >= 0) st.wish.splice(i, 1); else st.wish.unshift(h);
      save('wish', { h, added: i < 0 });
      return i < 0;
    },
    inBucket: h => st.bucket.includes(h),
    addBucket(h) {
      if (!valid(h) || st.bucket.includes(h)) return false;
      st.bucket.push(h); save('bucket', { h, added: true }); return true;
    },
    removeBucket(h) {
      const i = st.bucket.indexOf(h);
      if (i < 0) return;
      st.bucket.splice(i, 1); save('bucket', { h, added: false });
    },
    clearBucket() { st.bucket = []; save('bucket', { cleared: true }); },
    bucketTotal: () => st.bucket.reduce((n, h) => { const p = FIT.get(h); return n + (p ? p.p : 0); }, 0),
    reset() { st = blank(); save('reset'); },
  };
  window.FITS = S;
})();
