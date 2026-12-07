/* Shopify Storefront API adapter: NOT ACTIVE in the concept.
 *
 * It becomes active when config.js has source:'shopify' plus a store domain and
 * a PUBLIC storefront token. It returns the same shapes as mock-adapter.js, so
 * no page or component changes when the switch is made.
 *
 * What stays in Shopify: products, images, variants, prices, inventory,
 * collections, orders, fulfilment and the checkout itself. This file only reads
 * the catalogue and manages a cart, then hands the shopper to cart.checkoutUrl.
 *
 * Untested against the client's store (no credentials were requested or used).
 */
(function () {
  var cfg = (window.LARKMOOR_CONFIG || {}).shopify || {};
  var BASE = (document.documentElement.getAttribute('data-base') || '');
  var CART_KEY = 'larkmoor.shopifyCartId';

  function gql(query, variables) {
    return fetch('https://' + cfg.domain + '/api/' + cfg.apiVersion + '/graphql.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': cfg.storefrontToken },
      body: JSON.stringify({ query: query, variables: variables || {} })
    }).then(function (r) {
      if (!r.ok) throw new Error('Storefront API responded ' + r.status);
      return r.json();
    }).then(function (j) {
      /* Shopify can return data AND errors together (for example when one field
         such as quantityAvailable is not permitted). Keep the data; only fail
         when there is none. */
      if (j.errors) console.warn('[LARKMOOR] Storefront API reported errors', j.errors);
      if (!j.data) throw new Error('Storefront API returned no data');
      return j.data;
    });
  }

  var PRODUCT = [
    'fragment P on Product {',
    '  id handle title vendor description productType tags',
    '  options { name optionValues { name swatch { color } } }',
    '  images(first: 30) { nodes { id url altText } }',
    '  variants(first: 100) { nodes {',
    '    id title availableForSale',
    '    price { amount currencyCode }',
    '    selectedOptions { name value }',
    '    image { id url altText }',
    '  } }',
    '  collections(first: 10) { nodes { handle } }',
    '}'
  ].join('\n');

  var CART = [
    'fragment C on Cart {',
    '  id checkoutUrl totalQuantity',
    '  cost { subtotalAmount { amount currencyCode } }',
    '  lines(first: 50) { nodes { id quantity',
    '    cost { totalAmount { amount currencyCode } }',
    '    merchandise { ... on ProductVariant { id title price { amount currencyCode }',
    '      image { id url altText } product { title handle } } }',
    '  } }',
    '}'
  ].join('\n');

  function money(m) { return { amount: parseFloat(m.amount), currencyCode: m.currencyCode }; }
  function image(i, finish) {
    return { id: i.id, src: i.url + '&width=1600', thumb: i.url + '&width=800', alt: i.altText || '', finish: finish || null, pos: '50% 50%' };
  }

  function collectionKey(handles) {
    var map = cfg.collections || {}, out = [];
    Object.keys(map).forEach(function (k) { if (handles.indexOf(map[k]) > -1) out.push(k); });
    return out;
  }

  function normaliseProduct(p) {
    /* Tie each image to a colour through the variant that uses it, so choosing
       a swatch can change the photograph. */
    var colourOption = (p.options.filter(function (o) { return /colou?r|finish/i.test(o.name); })[0] || p.options[0] || {}).name;
    var finishByImage = {};
    p.variants.nodes.forEach(function (v) {
      var sel = v.selectedOptions.filter(function (s) { return s.name === colourOption; })[0];
      if (v.image && sel) finishByImage[v.image.id] = sel.value;
    });
    return {
      id: p.id, handle: p.handle, title: p.title, shortTitle: p.title, vendor: p.vendor,
      url: BASE + 'product/?handle=' + encodeURIComponent(p.handle),
      collections: collectionKey(p.collections.nodes.map(function (c) { return c.handle; })),
      style: (p.tags.filter(function (t) { return /^(classic|contemporary)$/i.test(t); })[0] || '').toLowerCase(),
      materials: p.tags.filter(function (t) { return /^(metal|leather)$/i.test(t); }).map(function (t) { return t.toLowerCase(); }),
      features: [], summary: '', description: p.description, priceIsPlaceholder: false,
      options: p.options.map(function (o) {
        return { name: o.name, values: o.optionValues.map(function (v) { return { name: v.name, swatch: v.swatch && v.swatch.color }; }) };
      }),
      variants: p.variants.nodes.map(function (v) {
        var sel = {}; v.selectedOptions.forEach(function (s) { sel[s.name] = s.value; });
        return { id: v.id, title: v.title, selectedOptions: sel, price: money(v.price), availableForSale: v.availableForSale };
      }),
      images: p.images.nodes.map(function (i) { return image(i, finishByImage[i.id]); })
    };
  }

  function normaliseCart(c) {
    if (!c) return { lines: [], totalQuantity: 0, subtotal: { amount: 0, currencyCode: 'USD' }, checkoutUrl: null, isDemo: false };
    return {
      lines: c.lines.nodes.map(function (l) {
        var m = l.merchandise;
        return {
          id: l.id, quantity: l.quantity, variantId: m.id, title: m.product.title, variantTitle: m.title,
          url: BASE + 'product/?handle=' + encodeURIComponent(m.product.handle),
          image: m.image ? image(m.image) : null, price: money(m.price), lineTotal: money(l.cost.totalAmount)
        };
      }),
      totalQuantity: c.totalQuantity,
      subtotal: money(c.cost.subtotalAmount),
      checkoutUrl: c.checkoutUrl,           // Shopify-hosted checkout
      isDemo: false
    };
  }

  function cartId() { try { return localStorage.getItem(CART_KEY); } catch (e) { return null; } }
  function saveCartId(id) { try { localStorage.setItem(CART_KEY, id); } catch (e) {} }

  function ensureCart() {
    var id = cartId();
    if (id) return Promise.resolve(id);
    return gql(CART + ' mutation { cartCreate { cart { ...C } } }').then(function (d) {
      saveCartId(d.cartCreate.cart.id); return d.cartCreate.cart.id;
    });
  }

  window.LARKMOOR_ADAPTERS = window.LARKMOOR_ADAPTERS || {};
  window.LARKMOOR_ADAPTERS.shopify = {
    name: 'shopify',
    isDemo: false,
    isConfigured: function () { return !!(cfg.domain && cfg.storefrontToken); },
    getCollections: function () {
      return gql('{ collections(first: 20) { nodes { handle title description } } }').then(function (d) { return d.collections.nodes; });
    },
    getProducts: function (opts) {
      var key = opts && opts.collection, handle = key && key !== 'all' ? (cfg.collections || {})[key] : null;
      if (handle) {
        return gql(PRODUCT + ' query($h: String!) { collection(handle: $h) { products(first: 100) { nodes { ...P } } } }', { h: handle })
          .then(function (d) { return d.collection ? d.collection.products.nodes.map(normaliseProduct) : []; });
      }
      return gql(PRODUCT + ' { products(first: 100) { nodes { ...P } } }').then(function (d) { return d.products.nodes.map(normaliseProduct); });
    },
    getProduct: function (handle) {
      return gql(PRODUCT + ' query($h: String!) { product(handle: $h) { ...P } }', { h: handle })
        .then(function (d) { return d.product ? normaliseProduct(d.product) : null; });
    },
    getCart: function () {
      var id = cartId();
      if (!id) return Promise.resolve(normaliseCart(null));
      return gql(CART + ' query($id: ID!) { cart(id: $id) { ...C } }', { id: id }).then(function (d) { return normaliseCart(d.cart); });
    },
    addLine: function (variantId, quantity) {
      return ensureCart().then(function (id) {
        return gql(CART + ' mutation($id: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $id, lines: $lines) { cart { ...C } } }',
          { id: id, lines: [{ merchandiseId: variantId, quantity: quantity || 1 }] });
      }).then(function (d) { return normaliseCart(d.cartLinesAdd.cart); });
    },
    updateLine: function (lineId, quantity) {
      return gql(CART + ' mutation($id: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $id, lines: $lines) { cart { ...C } } }',
        { id: cartId(), lines: [{ id: lineId, quantity: quantity }] }).then(function (d) { return normaliseCart(d.cartLinesUpdate.cart); });
    },
    removeLine: function (lineId) {
      return gql(CART + ' mutation($id: ID!, $ids: [ID!]!) { cartLinesRemove(cartId: $id, lineIds: $ids) { cart { ...C } } }',
        { id: cartId(), ids: [lineId] }).then(function (d) { return normaliseCart(d.cartLinesRemove.cart); });
    }
  };
})();
