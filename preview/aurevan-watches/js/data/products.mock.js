/* AUREVAN concept: MOCK catalogue.
 *
 * This file is the only place demo product data lives. It is shaped like the
 * normalised objects the Shopify adapter returns (see commerce/shopify-adapter.js),
 * so swapping the data source needs no change to any page or component.
 *
 * Known from the client's Shopify admin screenshot: the two product titles and
 * their variant counts (30 and 13). Everything else here (option names, prices,
 * which combinations exist, photography) is a placeholder for the demo.
 */
(function (root) {
  var IMG = 'img/';

  function img(id, alt, finish, pos) {
    return { id: id, src: IMG + id + '.webp', thumb: IMG + id + '-sm.webp', alt: alt, finish: finish || null, pos: pos || '50% 50%' };
  }

  var FINISH = {
    'Gold': '#C9A655',
    'Silver': '#C9CCD1',
    'Rose gold': '#D9A58E',
    'Two-tone': 'linear-gradient(135deg,#C9CCD1 0 50%,#C9A655 50% 100%)',
    'Black': '#1B1B1D'
  };
  var DIAL = { 'Ivory': '#EFE9DC', 'Champagne': '#D8C7A0', 'Midnight': '#1E2433' };

  function swatches(names, map) {
    return names.map(function (n) { return { name: n, swatch: map ? map[n] : null }; });
  }

  /* Build every combination of the options, minus the ones listed in `skip`. */
  function buildVariants(handle, options, price, skip) {
    var combos = [{}];
    options.forEach(function (opt) {
      var next = [];
      combos.forEach(function (c) {
        opt.values.forEach(function (v) {
          var n = {}; for (var k in c) n[k] = c[k];
          n[opt.name] = v.name; next.push(n);
        });
      });
      combos = next;
    });
    return combos.filter(function (c) {
      return !(skip || []).some(function (s) {
        return Object.keys(s).every(function (k) { return c[k] === s[k]; });
      });
    }).map(function (c, i) {
      return {
        id: 'mock-variant/' + handle + '/' + (i + 1),
        title: options.map(function (o) { return c[o.name]; }).join(' / '),
        selectedOptions: c,
        price: { amount: price, currencyCode: 'USD' },
        availableForSale: true
      };
    });
  }

  var raquelOptions = [
    { name: 'Finish', values: swatches(['Gold', 'Silver', 'Rose gold', 'Two-tone', 'Black'], FINISH) },
    { name: 'Dial', values: swatches(['Ivory', 'Champagne', 'Midnight'], DIAL) },
    { name: 'Band', values: swatches(['Bracelet', 'Mesh']) }
  ];

  var mensOptions = [
    { name: 'Finish', values: swatches(['Gold', 'Silver', 'Rose gold', 'Black'], FINISH) },
    { name: 'Strap', values: swatches(['Steel bracelet', 'Black leather', 'Brown leather', 'Mesh']) }
  ];

  var products = [
    {
      id: 'mock-product/fossil-raquel',
      handle: 'fossil-raquel-womens-quartz-watch',
      title: 'Fossil Raquel Women’s Quartz Watch',
      shortTitle: 'Fossil Raquel',
      vendor: 'Fossil',
      collections: ['women'],
      style: 'classic',
      materials: ['metal'],
      features: ['Quartz movement'],
      summary: 'A slim everyday watch in five finishes.',
      description: 'Placeholder description. The Raquel is listed in the store as a women’s quartz watch; the final description, measurements and materials will be pulled from the product record in Shopify.',
      priceIsPlaceholder: true,
      options: raquelOptions,
      variants: buildVariants('raquel', raquelOptions, 165),
      images: [
        img('w-gold', 'Small rectangular gold-tone watch on a link bracelet, reflected in a mirror', 'Gold', '50% 42%'),
        img('w-silver', 'Silver-tone women’s watch with a link bracelet', 'Silver', '40% 45%'),
        img('w-rose', 'Rose gold-tone women’s watch resting on a grey stand', 'Rose gold', '72% 45%'),
        img('w-twotone', 'Two-tone women’s watch worn with a camel coat', 'Two-tone', '70% 50%'),
        img('w-black', 'Dark-dial women’s watch with a mesh band, worn outdoors', 'Black', '60% 35%'),
        img('w-life', 'Woman in a check blazer wearing a small rose gold-tone watch', null, '50% 55%'),
        img('w-life-2', 'Gold-tone watch worn with a floral dress', null, '45% 50%')
      ]
    },
    {
      id: 'mock-product/mens-quartz-calendar',
      handle: 'mens-quartz-calendar-watch',
      title: 'Men’s Quartz Calendar Watch',
      shortTitle: 'Quartz Calendar',
      vendor: '',
      collections: ['men'],
      style: 'contemporary',
      materials: ['metal', 'leather'],
      features: ['Quartz movement', 'Calendar display'],
      summary: 'A date watch on steel, mesh or leather.',
      description: 'Placeholder description. This watch is listed in the store as a men’s quartz watch with a calendar; the final description, measurements and materials will be pulled from the product record in Shopify.',
      priceIsPlaceholder: true,
      options: mensOptions,
      /* 4 finishes x 4 straps = 16, less three combinations = the 13 variants in Shopify. */
      variants: buildVariants('mens', mensOptions, 95, [
        { 'Finish': 'Gold', 'Strap': 'Mesh' },
        { 'Finish': 'Rose gold', 'Strap': 'Black leather' },
        { 'Finish': 'Black', 'Strap': 'Brown leather' }
      ]),
      images: [
        img('m-silver', 'Steel watch with a black dial on dark fabric', 'Silver', '50% 55%'),
        img('m-gold', 'Gold-tone watch on a deep blue surface', 'Gold', '62% 50%'),
        img('m-rose', 'Rose gold-tone watch with a dark dial in raking light', 'Rose gold', '55% 50%'),
        img('m-black', 'Black watch with a date window on a brown leather strap', 'Black', '50% 50%'),
        img('m-silver-2', 'Steel watch photographed across black and white card', 'Silver', '50% 60%'),
        img('m-gold-2', 'Gold-tone chronograph-style watch in low light', 'Gold', '55% 55%'),
        img('m-rose-2', 'Rose gold-tone watch seen from the side', 'Rose gold', '60% 50%'),
        img('m-life', 'Man in black with a watch on his wrist', null, '60% 70%')
      ]
    }
  ];

  var collections = [
    { handle: 'all', title: 'Shop all', description: 'Every watch in the store, in every finish.' },
    { handle: 'men', title: 'Men’s watches', description: 'Bold design. Timeless character.' },
    { handle: 'women', title: 'Women’s watches', description: 'Effortless elegance. Every day.' }
  ];

  root.AUREVAN_MOCK = { products: products, collections: collections };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.AUREVAN_MOCK;
})(typeof window !== 'undefined' ? window : globalThis);
