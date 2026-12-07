/* Mock commerce adapter: same interface as shopify-adapter.js.
 * Products come from LARKMOOR_MOCK; the bag lives in localStorage. */
(function () {
  var KEY = 'larkmoor.cart.v1';
  var BASE = (document.documentElement.getAttribute('data-base') || '');

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function withBase(p) {
    p = clone(p);
    p.images.forEach(function (i) { i.src = BASE + i.src; i.thumb = BASE + i.thumb; });
    p.url = BASE + 'product/' + p.handle + '/';
    return p;
  }

  function all() { return window.LARKMOOR_MOCK.products.map(withBase); }

  function readCart() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { lines: [] }; }
    catch (e) { return { lines: [] }; }
  }
  function writeCart(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* private mode: bag lasts for this page only */ }
    return c;
  }

  function findVariant(variantId) {
    var hit = null;
    all().forEach(function (p) {
      p.variants.forEach(function (v) { if (v.id === variantId) hit = { product: p, variant: v }; });
    });
    return hit;
  }

  function hydrate(cart) {
    var lines = [];
    cart.lines.forEach(function (l) {
      var f = findVariant(l.variantId);
      if (!f) return;
      var finish = f.variant.selectedOptions.Finish;
      var image = f.product.images.filter(function (i) { return i.finish === finish; })[0] || f.product.images[0];
      lines.push({
        id: l.id, quantity: l.quantity, variantId: l.variantId,
        title: f.product.title, variantTitle: f.variant.title, url: f.product.url + '?variant=' + encodeURIComponent(f.variant.id),
        image: image, price: f.variant.price,
        lineTotal: { amount: f.variant.price.amount * l.quantity, currencyCode: f.variant.price.currencyCode }
      });
    });
    return {
      lines: lines,
      totalQuantity: lines.reduce(function (n, l) { return n + l.quantity; }, 0),
      subtotal: { amount: lines.reduce(function (n, l) { return n + l.lineTotal.amount; }, 0), currencyCode: 'USD' },
      checkoutUrl: null,          // demo: there is no checkout
      isDemo: true
    };
  }

  window.LARKMOOR_ADAPTERS = window.LARKMOOR_ADAPTERS || {};
  window.LARKMOOR_ADAPTERS.mock = {
    name: 'mock',
    isDemo: true,
    getCollections: function () { return Promise.resolve(clone(window.LARKMOOR_MOCK.collections)); },
    getProducts: function (opts) {
      var c = opts && opts.collection;
      return Promise.resolve(all().filter(function (p) { return !c || c === 'all' || p.collections.indexOf(c) > -1; }));
    },
    getProduct: function (handle) {
      return Promise.resolve(all().filter(function (p) { return p.handle === handle; })[0] || null);
    },
    getCart: function () { return Promise.resolve(hydrate(readCart())); },
    addLine: function (variantId, quantity) {
      var c = readCart();
      var line = c.lines.filter(function (l) { return l.variantId === variantId; })[0];
      if (line) line.quantity = Math.min(10, line.quantity + (quantity || 1));
      else c.lines.push({ id: 'line-' + Date.now(), variantId: variantId, quantity: quantity || 1 });
      return Promise.resolve(hydrate(writeCart(c)));
    },
    updateLine: function (lineId, quantity) {
      var c = readCart();
      c.lines = c.lines.map(function (l) {
        if (l.id === lineId) l.quantity = Math.max(1, Math.min(10, quantity));
        return l;
      });
      return Promise.resolve(hydrate(writeCart(c)));
    },
    removeLine: function (lineId) {
      var c = readCart();
      c.lines = c.lines.filter(function (l) { return l.id !== lineId; });
      return Promise.resolve(hydrate(writeCart(c)));
    }
  };
})();
