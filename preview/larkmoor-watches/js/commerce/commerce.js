/* Commerce service: the ONLY thing pages and components talk to.
 *
 *   Commerce.getProducts({collection})   Commerce.getProduct(handle)
 *   Commerce.getCollections()            Commerce.search(query)
 *   Commerce.getCart()  addToCart(variantId, qty)  updateLine(id, qty)  removeLine(id)
 *   Commerce.checkout()                  Commerce.onCartChange(fn)
 *
 * It picks an adapter from config.js. Wishlist and recently viewed are kept in
 * the browser for both adapters (Shopify has no storefront wishlist).
 */
(function () {
  var cfg = window.LARKMOOR_CONFIG || {};
  var adapters = window.LARKMOOR_ADAPTERS || {};
  var adapter = adapters.mock;
  if (cfg.source === 'shopify') {
    if (adapters.shopify && adapters.shopify.isConfigured()) adapter = adapters.shopify;
    else console.warn('[LARKMOOR] source is "shopify" but no store domain / public token is set. Showing demo data.');
  }

  var listeners = [];
  function emit(cart) { listeners.forEach(function (fn) { fn(cart); }); return cart; }

  function store(key) {
    return {
      get: function () { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } },
      set: function (v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} return v; }
    };
  }
  var wish = store('larkmoor.wishlist.v1'), recent = store('larkmoor.recent.v1');
  var wishListeners = [];

  window.Commerce = {
    isDemo: adapter.isDemo,
    source: adapter.name,

    getCollections: function () { return adapter.getCollections(); },
    getProducts: function (opts) { return adapter.getProducts(opts || {}); },
    getProduct: function (handle) { return adapter.getProduct(handle); },

    search: function (query) {
      var q = (query || '').trim().toLowerCase();
      if (!q) return Promise.resolve([]);
      var words = q.split(/\s+/);
      return adapter.getProducts({}).then(function (list) {
        return list.filter(function (p) {
          var hay = [p.title, p.vendor, p.collections.join(' '), p.style, p.materials.join(' '), p.features.join(' ')]
            .concat(p.options.map(function (o) { return o.values.map(function (v) { return v.name; }).join(' '); }))
            .join(' ').toLowerCase().replace(/’/g, "'");
          return words.every(function (w) { return hay.indexOf(w.replace(/’/g, "'")) > -1; });
        });
      });
    },

    getCart: function () { return adapter.getCart(); },
    addToCart: function (variantId, qty) { return adapter.addLine(variantId, qty || 1).then(emit); },
    updateLine: function (lineId, qty) { return adapter.updateLine(lineId, qty).then(emit); },
    removeLine: function (lineId) { return adapter.removeLine(lineId).then(emit); },
    onCartChange: function (fn) { listeners.push(fn); },

    /* Live: send the shopper to Shopify's hosted checkout. Demo: resolves to null. */
    checkout: function () {
      return adapter.getCart().then(function (cart) {
        if (cart.checkoutUrl) { window.location.href = cart.checkoutUrl; return cart.checkoutUrl; }
        return null;
      });
    },

    wishlist: {
      all: function () { return wish.get(); },
      has: function (handle) { return wish.get().indexOf(handle) > -1; },
      toggle: function (handle) {
        var l = wish.get(), i = l.indexOf(handle);
        if (i > -1) l.splice(i, 1); else l.push(handle);
        wish.set(l); wishListeners.forEach(function (fn) { fn(l); });
        return i === -1;
      },
      onChange: function (fn) { wishListeners.push(fn); }
    },

    recent: {
      all: function () { return recent.get(); },
      add: function (handle) {
        var l = recent.get().filter(function (h) { return h !== handle; });
        l.unshift(handle); recent.set(l.slice(0, 6));
      }
    },

    formatMoney: function (m) {
      try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: m.currencyCode, minimumFractionDigits: m.amount % 1 ? 2 : 0 }).format(m.amount); }
      catch (e) { return '$' + m.amount; }
    }
  };
})();
