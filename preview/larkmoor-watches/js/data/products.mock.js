/* LARKMOOR concept: MOCK catalogue.
 *
 * Larkmoor is a made-up brand. Every watch, price and specification in this file
 * is invented for the demonstration. This is the only place demo product data
 * lives, and it is shaped like the objects the Shopify adapter returns
 * (see commerce/shopify-adapter.js), so swapping the data source needs no change
 * to any page or component.
 *
 * `model` describes the 3D watch (js/watch3d.js). `looks` says which dial and
 * strap each finish is photographed in, and is what a finish opens on.
 */
(function (root) {
  var IMG = 'img/';
  var FINISH = { 'Steel': '#C9CCD1', 'Gold': '#C9A655', 'Rose gold': '#D9A58E', 'Black': '#1B1B1D' };
  var DIAL = { 'Salmon': '#D7997D', 'Ivory': '#EBE3D0', 'Midnight': '#17264A', 'Forest': '#1E4234', 'Onyx': '#141416', 'Silver': '#CFD2D3' };
  var VIEWS = [
    ['', 'three-quarter view'],
    ['-face', 'seen straight on'],
    ['-side', 'seen from the crown side'],
    ['-top', 'seen from above, showing the strap']
  ];

  function swatches(names, map) {
    return names.map(function (n) { return { name: n, swatch: map ? map[n] : null }; });
  }
  function key(name) { return String(name).toLowerCase().replace(/\s+/g, '-'); }

  /* Four rendered views of every finish. */
  function images(code, title, looks) {
    var out = [];
    Object.keys(looks).forEach(function (finish) {
      var l = looks[finish], strap = l.Strap || l.Band;
      VIEWS.forEach(function (v) {
        var id = code + '-' + key(finish) + v[0];
        out.push({
          id: id, src: IMG + id + '.webp', thumb: IMG + id + '-sm.webp', finish: finish, pos: '50% 50%',
          alt: title + ' in ' + finish.toLowerCase() + ' with a ' + l.Dial.toLowerCase() + ' dial and ' + strap.toLowerCase() + ', ' + v[1]
        });
      });
    });
    return out;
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

  function watch(o) {
    o.id = 'mock-product/' + o.handle;
    o.variants = buildVariants(o.code, o.options, o.price, o.skip);
    o.images = images(o.code, o.title, o.looks);
    o.priceIsPlaceholder = false;
    return o;
  }

  var products = [
    watch({
      code: 'a39', handle: 'arden-39-small-seconds', title: 'Arden 39 Small Seconds', shortTitle: 'Arden 39', vendor: 'Larkmoor',
      collections: ['men'], style: 'classic', materials: ['metal', 'leather'], price: 385,
      features: ['Small seconds', 'Automatic movement'],
      summary: 'A dress watch with the seconds on their own small dial.',
      description: 'The Arden is the watch Larkmoor started with. A sunray dial, twelve applied markers and a small seconds dial at six, in a 39 millimetre case that sits flat under a shirt cuff.',
      specs: [['Case', '39 mm across, 9.5 mm thick'], ['Crystal', 'Domed sapphire'], ['Movement', 'Automatic, 41-hour reserve'], ['Water resistance', '50 metres'], ['Strap width', '20 mm, quick-release']],
      model: { size: 39, feature: 'smallsec', indices: 'baton', name: 'Arden' },
      options: [
        { name: 'Finish', values: swatches(['Steel', 'Gold', 'Rose gold'], FINISH) },
        { name: 'Dial', values: swatches(['Salmon', 'Ivory', 'Midnight'], DIAL) },
        { name: 'Strap', values: swatches(['Brown leather', 'Black leather', 'Mesh bracelet']) }
      ],
      skip: [{ 'Finish': 'Rose gold', 'Strap': 'Mesh bracelet' }],
      looks: {
        'Steel': { Dial: 'Salmon', Strap: 'Brown leather', bg: 'pine' },
        'Gold': { Dial: 'Midnight', Strap: 'Black leather', bg: 'bone' },
        'Rose gold': { Dial: 'Ivory', Strap: 'Brown leather', bg: 'clay' }
      }
    }),
    watch({
      code: 'l32', handle: 'lune-32', title: 'Lune 32', shortTitle: 'Lune 32', vendor: 'Larkmoor',
      collections: ['women'], style: 'contemporary', materials: ['metal', 'leather'], price: 295,
      features: ['Two hands', 'Automatic movement'],
      summary: 'Two hands, a clean dial and a fine mesh bracelet.',
      description: 'The Lune keeps only what a watch needs: two hands and a marker at each quarter. At 32 millimetres it is small without being fiddly, and the mesh bracelet adjusts to any wrist.',
      specs: [['Case', '32 mm across, 8.5 mm thick'], ['Crystal', 'Domed sapphire'], ['Movement', 'Automatic, 38-hour reserve'], ['Water resistance', '30 metres'], ['Band width', '16 mm, quick-release']],
      model: { size: 32, feature: 'none', indices: 'dot', name: 'Lune' },
      options: [
        { name: 'Finish', values: swatches(['Gold', 'Rose gold', 'Steel'], FINISH) },
        { name: 'Dial', values: swatches(['Ivory', 'Salmon', 'Midnight'], DIAL) },
        { name: 'Band', values: swatches(['Mesh bracelet', 'Tan leather']) }
      ],
      looks: {
        'Gold': { Dial: 'Ivory', Band: 'Mesh bracelet', bg: 'bone' },
        'Rose gold': { Dial: 'Salmon', Band: 'Mesh bracelet', bg: 'clay' },
        'Steel': { Dial: 'Midnight', Band: 'Tan leather', bg: 'ink' }
      }
    }),
    watch({
      code: 'a40', handle: 'arden-40-calendar', title: 'Arden 40 Calendar', shortTitle: 'Arden 40', vendor: 'Larkmoor',
      collections: ['men'], style: 'contemporary', materials: ['metal', 'leather'], price: 425,
      features: ['Calendar display', 'Automatic movement', 'Centre seconds'],
      summary: 'The Arden with a date window and a sweeping seconds hand.',
      description: 'A slightly larger Arden for every day. The date sits in a framed window at three, and a slim centre seconds hand sweeps the whole dial.',
      specs: [['Case', '40 mm across, 10 mm thick'], ['Crystal', 'Domed sapphire'], ['Movement', 'Automatic with date, 41-hour reserve'], ['Water resistance', '50 metres'], ['Strap width', '20 mm, quick-release']],
      model: { size: 40, feature: 'date', indices: 'baton', name: 'Arden' },
      options: [
        { name: 'Finish', values: swatches(['Steel', 'Black', 'Gold'], FINISH) },
        { name: 'Dial', values: swatches(['Forest', 'Onyx', 'Silver'], DIAL) },
        { name: 'Strap', values: swatches(['Green leather', 'Black leather', 'Mesh bracelet']) }
      ],
      skip: [{ 'Finish': 'Black', 'Dial': 'Silver' }],
      looks: {
        'Steel': { Dial: 'Forest', Strap: 'Green leather', bg: 'bone' },
        'Black': { Dial: 'Onyx', Strap: 'Black leather', bg: 'clay' },
        'Gold': { Dial: 'Silver', Strap: 'Mesh bracelet', bg: 'pine' }
      }
    }),
    watch({
      code: 'l34', handle: 'lune-34-small-seconds', title: 'Lune 34 Small Seconds', shortTitle: 'Lune 34', vendor: 'Larkmoor',
      collections: ['women'], style: 'classic', materials: ['leather'], price: 325,
      features: ['Small seconds', 'Automatic movement'],
      summary: 'The Lune with applied markers and a small seconds dial.',
      description: 'A little more watch than the Lune 32. Applied markers, a small seconds dial at six and a stitched leather strap, in a 34 millimetre case.',
      specs: [['Case', '34 mm across, 9 mm thick'], ['Crystal', 'Domed sapphire'], ['Movement', 'Automatic, 38-hour reserve'], ['Water resistance', '30 metres'], ['Strap width', '16 mm, quick-release']],
      model: { size: 34, feature: 'smallsec', indices: 'baton', name: 'Lune' },
      options: [
        { name: 'Finish', values: swatches(['Steel', 'Gold'], FINISH) },
        { name: 'Dial', values: swatches(['Silver', 'Forest', 'Ivory'], DIAL) },
        { name: 'Strap', values: swatches(['Navy leather', 'Tan leather']) }
      ],
      looks: {
        'Steel': { Dial: 'Silver', Strap: 'Navy leather', bg: 'ink' },
        'Gold': { Dial: 'Forest', Strap: 'Tan leather', bg: 'bone' }
      }
    })
  ];

  var collections = [
    { handle: 'all', title: 'Shop all', description: 'Every Larkmoor watch, in every finish.' },
    { handle: 'men', title: 'Men’s watches', description: 'The Arden, in two sizes.' },
    { handle: 'women', title: 'Women’s watches', description: 'The Lune, in two sizes.' }
  ];

  root.LARKMOOR_MOCK = { products: products, collections: collections };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.LARKMOOR_MOCK;
})(typeof window !== 'undefined' ? window : globalThis);
