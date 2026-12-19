/* Jinsei concept — the starting content for the public site and Jinsei Management.
   Every menu item, price, hour and policy is transcribed from jinseisushi.com (read 2026-12-18).
   Story facts come from Bham Now (Grace Howard, 2026-11-17).
   Anything not published by Jinsei carries sample:true and shows a "Sample" tag wherever it appears.
   Works in the browser (window.JINSEI_SEED) and in Node (module.exports). */
(function (root) {
  'use strict';

  function item(cat, name, price, desc, o) {
    var it = {
      id: (cat + '-' + name).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      cat: cat, name: name, desc: desc || '', price: price, price2: null,
      raw: false, gf: false, v: false, addons: [],
      photo: '', featured: false, staffPick: false, classic: false, isNew: false,
      status: 'available', until: null, hidden: false, season: null, hh: null, note: ''
    };
    if (o) for (var k in o) it[k] = o[k];
    return it;
  }
  var A = function (name, price) { return { name: name, price: price }; };

  var categories = [
    { id: 'snacks', name: 'Snacks', jp: 'つまみ', blurb: 'To start, to share, to order another round of.' },
    { id: 'cold', name: 'Cold', jp: '冷菜', blurb: 'Crudo and sashimi, dressed at the last moment.' },
    { id: 'hot', name: 'Hot', jp: '温菜', blurb: 'From the grill and the fryer.' },
    { id: 'handrolls', name: 'Hand Rolls', jp: '手巻き', blurb: 'Eleven open-faced temaki, built to order at the hand-roll bar.' },
    { id: 'rolls', name: 'Rolls', jp: '巻物', blurb: 'Cut rolls, classic and composed.' },
    { id: 'nigiri', name: 'Nigiri & Sashimi', jp: '握り・刺身', blurb: 'Nigiri: two pieces. Sashimi: three pieces. Fresh Japanese wasabi +5.' }
  ];

  var items = [
    /* ---------- Snacks ---------- */
    item('snacks', 'Miso Soup', 6, 'Tofu, wakame, shiitake, scallion', { gf: true }),
    item('snacks', 'Edamame', 8, 'Steamed or grilled, with spicy ponzu', { v: true, photo: 'edamame' }),
    item('snacks', 'Seaweed Sunomono', 8, 'Cucumber, satsuma, ponzu, sesame', { v: true, addons: [A('Blue crab', 6), A('Maine lobster', 12)] }),
    item('snacks', 'Jinsei Farm Salad', 14, 'Local greens, cucumber, radish, avocado, toasted sesame, sesame green goddess', { gf: true, v: true, addons: [A('Maine lobster', 12)] }),
    item('snacks', 'Fresh Blue Crab & Wonton Chips', 25, 'Blue crab, smoked trout roe, chives, house-made wonton chips', { addons: [A('Half-ounce caviar', 38)] }),
    item('snacks', 'Kadoma Tuna', 25, 'Nine pieces of spicy tuna, crispy rice cake, avocado, jalapeño, scallions, tobiko, tempura flakes, eel tare', { classic: true, featured: true, art: 'kadoma' }),
    item('snacks', 'Tempura Sweet Potato & Blistered Shishito', 10, 'Alabama sweet potato, blistered shishito, Jinsei sauce, spicy ponzu'),
    item('snacks', 'Green Beans', 9, 'Organic green beans, tempura-fried, served with Jinsei sauce', { classic: true }),
    item('snacks', 'Gyoza', 14, 'Six pork dumplings, chili vinegar', { photo: 'gyoza' }),
    /* ---------- Cold ---------- */
    item('cold', 'Classic Yellowtail Serrano', 23, 'Japanese hamachi, serrano, cilantro, yuzu-soy', { raw: true }),
    item('cold', 'Hotate Crudo', 22, 'Scallop, lemon tamari sauce, chives, Maldon sea salt, cracked pepper', { raw: true, featured: true, isNew: true, art: 'scallop' }),
    item('cold', 'The Aura King', 24, 'Ora King salmon, yuzu soy, ginger, sesame oil, sesame seeds, chives', { raw: true, photo: 'salmon-sashimi' }),
    item('cold', 'Gulf Crudo', 20, 'Today’s Gulf fish, Honeycrisp apples, chives, ponzu, goat cheese', { raw: true, featured: true, isNew: true, art: 'gulf' }),
    item('cold', 'Bluefin Sashimi', 20, 'Lean akami, smoked soy sauce, olive oil, chives', { raw: true, featured: true, photo: 'tuna-slice', cut: 'akami' }),
    item('cold', 'Hamachi Citrus', 23, 'Japanese hamachi, serrano, cilantro, satsuma, yuzu soy, chili crisp', { raw: true }),
    /* ---------- Hot ---------- */
    item('hot', 'Rock Shrimp Tempura', 16, 'Wild Gulf shrimp, Jinsei sauce, spicy ponzu, yuzu, chives'),
    item('hot', 'Hamachi Kama', 20, 'Yellowtail collar, beurre blanc, ponzu', { featured: true, isNew: true, cut: 'kama', art: 'collar' }),
    item('hot', 'Wagyu Negimaki', 24, 'Six pieces of wagyu, leek, eel tare, Asian pear, avocado', { featured: true, isNew: true, photo: 'wagyu-raw' }),
    item('hot', 'Honey Miso Salmon', 36, 'Ora King, broiled honey miso glaze, side Jinsei Farm Salad', { gf: true }),
    item('hot', 'Wagyu Steak', 54, '6 oz. wagyu striploin, wagyu fat potatoes, arugula, truffle nikiri', { isNew: true, photo: 'wagyu-steak' }),
    /* ---------- Hand Rolls ---------- */
    item('handrolls', 'Spicy Hotate', 10, 'Spicy scallop, tobiko, tempura crunch', { raw: true }),
    item('handrolls', 'Bluefin Tuna', 7, 'Cucumber, smoked tamari', { raw: true, cut: 'whole' }),
    item('handrolls', 'Salmon', 9, 'Ora King, shiso, nikiri', { raw: true }),
    item('handrolls', 'Yellowtail', 7, 'Scallion, yuzu kosho', { raw: true }),
    item('handrolls', 'Crispy Snapper', 9, 'Snapper, Jinsei sauce, tobiko'),
    item('handrolls', 'Negitoro', 12, 'Chopped bluefin toro, kizami wasabi', { raw: true, featured: true, photo: 'handroll-negitoro', cut: 'toro' }),
    item('handrolls', 'Spicy Tuna', 7, 'Spicy tuna, avocado, eel tare, jalapeño', { raw: true }),
    item('handrolls', 'Caviar', 38, 'Half an ounce of Kaluga Royal Amber caviar, wonton crisps, chives', { hh: false }),
    item('handrolls', 'Blue Crab', 11, 'Cucumber, avocado', { photo: 'handroll-cradles' }),
    item('handrolls', 'Maine Lobster', 12, 'Butter-poached, brown butter tare, chives', { hh: false }),
    item('handrolls', 'Caramelized Nasu', 4, 'Caramelized eggplant, sumiso, sesame seeds', { v: true }),
    /* ---------- Rolls ---------- */
    item('rolls', 'Spicy Hotate', 20, 'Spicy scallop, avocado, crab salad, tobiko, tempura crunch, eel tare, sriracha', { raw: true }),
    item('rolls', 'Ginger Hamachi', 19, 'Tuna, hamachi, jalapeño, avocado, cilantro, ponzu, tempura crunch', { raw: true }),
    item('rolls', 'California', 15, 'Kani, avocado, cucumber, masago, sesame', { addons: [A('Fresh blue crab', 10)], photo: 'rolls' }),
    item('rolls', 'Spicy Bluefin Tuna', 17, 'Spicy bluefin tuna, cucumber, sesame seeds', { raw: true, cut: 'whole' }),
    item('rolls', 'The Dragon', 22, 'Spicy tuna tartare, tuna tataki, cucumber, scallions, chili crisp, Jinsei sauce, spicy ponzu', { raw: true }),
    item('rolls', 'Oscar Roll', 23, 'Spicy scallop, spicy tuna, avocado, jalapeño, scallions, tobiko, sesame seeds, eel sauce', { raw: true, photo: 'rolls-sauce' }),
    item('rolls', 'Brown Butter Lobster Roll', 32, 'Poached Maine lobster, tempura crunch, avocado, brown butter tare, candied leeks', { featured: true, art: 'lobster' }),
    /* ---------- Nigiri & Sashimi (price = nigiri, price2 = sashimi) ---------- */
    item('nigiri', 'O-Toro', 19, 'The fattiest bluefin tuna', { price2: 25, raw: true, featured: true, photo: 'otoro-cut', cut: 'otoro', jp: '大トロ' }),
    item('nigiri', 'Toro', 14, 'Fatty bluefin tuna', { price2: 20, raw: true, cut: 'toro', jp: 'トロ', photo: 'toro-sashimi' }),
    item('nigiri', 'Akami', 10, 'Lean bluefin', { price2: 15, raw: true, photo: 'akami-nigiri', cut: 'akami', jp: '赤身' }),
    item('nigiri', 'Sake', 13, 'Ora King salmon', { price2: 18, raw: true, jp: '鮭' }),
    item('nigiri', 'Sake Toro', 14, 'Ora King salmon belly', { price2: 20, raw: true }),
    item('nigiri', 'Hamachi', 12, 'Japanese yellowtail', { price2: 18, raw: true, jp: 'はまち' }),
    item('nigiri', 'Hotate', 13, 'Japanese scallop', { price2: 16, raw: true, jp: '帆立' })
  ];
  /* Staff picks are a dashboard feature; none are published, so these three are labelled samples. */
  ['cold-the-aura-king', 'handrolls-maine-lobster', 'rolls-the-dragon'].forEach(function (id) {
    items.forEach(function (it) { if (it.id === id) { it.staffPick = true; it.staffPickSample = true; } });
  });
  items.forEach(function (it, i) { it.order = i; });

  /* ---------- drinks (jinseisushi.com/dinner-drinks) ---------- */
  var drinkSections = [
    { id: 'cocktails', name: 'Cocktails', jp: 'カクテル', cols: [] },
    { id: 'zero', name: 'Zero-Proof', jp: 'ノンアルコール', cols: [] },
    { id: 'sake', name: 'Sake', jp: '日本酒', cols: ['Glass', 'Carafe', 'Bottle'] },
    { id: 'sparkling', name: 'Sparkling Wine & Champagne', jp: '泡', cols: ['Glass', 'Bottle'] },
    { id: 'white', name: 'White Wine & Rosé', jp: '白・ロゼ', cols: ['Glass', 'Bottle'] },
    { id: 'red', name: 'Red Wine', jp: '赤', cols: ['Glass', 'Bottle'] },
    { id: 'beer', name: 'Beer', jp: 'ビール', cols: [] }
  ];
  function D(sec, name, prices, desc, o) {
    var d = { id: (sec + '-' + name).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), sec: sec, name: name, prices: prices, desc: desc || '', ingredients: [], photo: '', cotw: false, cotwSample: false, hh: null, seasonal: false, status: 'available', hidden: false, note: '' };
    if (o) for (var k in o) d[k] = o[k];
    if (sec === 'cocktails' || sec === 'zero') d.ingredients = (desc.split('.')[0]).split(/,\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
    return d;
  }
  var drinks = [
    D('cocktails', 'The Golden Root', [15], 'Blanco tequila, Cointreau, ginger, yuzu, togarashi salt.', { glass: 'rocks', color: '#d9a441' }),
    D('cocktails', 'Blueberry Mojito', [14], 'White rum, blueberry, mint, lime, soda', { note: 'The Jinsei original, known around the bar as the OB.', photo: 'mojito', glass: 'highball', color: '#4b4a8c', featured: true }),
    D('cocktails', 'Jinsei Satsuma', [16], 'Light rum, Gulf satsuma, lychee, a silky foam, Peychaud’s bitters', { photo: 'martini-pour', glass: 'coupe', color: '#e59a4a', featured: true }),
    D('cocktails', 'John’s Garden', [16], 'Mezcal, cilantro, fresh ginger, green yuzu kosho, yuzu, lime', { glass: 'rocks', color: '#9db35a' }),
    D('cocktails', 'Los Cabos', [18], 'Tequila, Cointreau, lime, Grand Marnier floater', { glass: 'rocks', color: '#e8c35c' }),
    D('cocktails', 'Jade Gimlet', [18], 'Japanese gin or vodka, matcha, cucumber, shiso, lime', { photo: 'matcha-highball', glass: 'coupe', color: '#7fa64a', featured: true }),
    D('cocktails', 'Ume Highball', [16], 'Japanese whisky, Choya plum, sparkling water, lemon', { glass: 'highball', color: '#d8a86a' }),
    D('cocktails', 'Hojicha Highball', [16], 'Japanese whisky, roasted green tea, Amaro Montenegro, lemon, sparkling water', { photo: 'highball', glass: 'highball', color: '#b5773d', featured: true }),
    D('cocktails', 'Black Sesame Espresso Martini', [18], 'Vodka, cold brew, coffee liqueur, black sesame', { photo: 'espresso-martini', glass: 'martini', color: '#3a2418', featured: true }),
    D('cocktails', 'Kuromitsu Old Fashioned', [17], 'Bourbon, Okinawan black sugar, Angostura, orange', { photo: 'old-fashioned', glass: 'rocks', color: '#8a4b1f' }),
    D('cocktails', 'Yuzu Cosmo', [15], 'Citrus vodka, Cointreau, white cranberry, yuzu', { photo: 'cosmo', glass: 'martini', color: '#e9b7b0', featured: true }),
    D('cocktails', 'Calpico Sour', [14], 'Vodka, Calpico, lemon, soda', { glass: 'highball', color: '#efe8d8' }),
    D('zero', 'Lychee Cloud', [12], 'Calpico, satsuma, lychee, soda. Creamy, bright, tangy.', { glass: 'highball', color: '#f1e6d8' }),
    D('zero', 'Ginger-Yuzu Soda', [12], 'Ginger, yuzu, togarashi salt, sparkling water. Bright with a little heat.', { glass: 'highball', color: '#e7cf7a' }),
    D('zero', 'OB Nojito', [12], 'Blueberry, mint, lime, soda. The OB without the rum; ask about the seasonal flavor.', { glass: 'highball', color: '#5b5a9a' }),
    D('zero', 'Jade & Tonic', [12], 'Matcha, cucumber, shiso, lime, Fever-Tree Elderflower Tonic', { glass: 'highball', color: '#8fb35a' }),
    D('sake', 'Choya Umeshu 500ml', [8, 14, 25]),
    D('sake', 'Jinsei House Sake Carafe (Hot or Cold)', [null, 12, null]),
    D('sake', 'Kira Kira Sparkling Sake 300ml', [13, null, 22]),
    D('sake', 'Suigei ‘Drunken Whale’ Tokubetsu Junmai', [13, 35, 60]),
    D('sake', 'Hououbiden Ashi Mai Junmai Daiginjo', [18, 45, 85]),
    D('sake', 'Akabu Junmai Sake', [20, 50, 90]),
    D('sake', 'Rihaku ‘Dreamy Clouds’ Nigori', [18, 45, 85]),
    D('sake', 'Kiku-Masamune Taru Junmai', [16, 40, 70]),
    D('sake', 'Ota Shuzo Dokan Umeshu', [17, 42, 80]),
    D('sparkling', 'Gerard Bertrand Crémant de Limoux NV', [13, 60]),
    D('sparkling', 'Wolfsberger Crémant d’Alsace Brut Rosé NV', [15, 70]),
    D('sparkling', 'Jean Noël Haton Brut Classic NV', [null, 75]),
    D('sparkling', 'Billecart-Salmon Inspiration 1818', [25, 90]),
    D('sparkling', 'Guiborat Grand Cru Extra Brut 2020', [null, 110]),
    D('sparkling', 'Ruinart Blanc de Blancs 375ml', [null, 115]),
    D('sparkling', 'Ruinart Rosé 375ml', [null, 115]),
    D('sparkling', 'Sébastien Mouzon Rosé de Saignée', [null, 120]),
    D('sparkling', 'Laurent-Perrier Rosé NV', [null, 215]),
    D('sparkling', 'Saint Chamant Brut 2006', [null, 130]),
    D('sparkling', 'Veuve Clicquot Yellow Label NV', [null, 130]),
    D('sparkling', 'Veuve Clicquot Rosé NV', [null, 140]),
    D('sparkling', 'Gaston Chiquet Tradition Brut', [null, 140]),
    D('sparkling', 'Pierre Péters ‘Cuvée de Réserve’ Blanc de Blancs Brut NV', [null, 160]),
    D('sparkling', 'Veuve Clicquot Rosé 2015', [null, 230]),
    D('sparkling', 'Dom Pérignon Brut 2017', [null, 450]),
    D('white', 'Château La Mascaronne ‘Folly’ Rosé, Côtes de Provence 2025', [11, 50]),
    D('white', 'Schloss Gobelsburg Grüner Veltliner ‘Gobelsburger’, Austria 2024', [13, 60]),
    D('white', 'Thymiopoulos ‘Atma’ Assyrtiko, Greece 2025', [14, 65]),
    D('white', 'Sandhi Chardonnay, Santa Rita Hills 2023', [16, 75]),
    D('white', 'Domaine de Oliveira Leçestre Petit Chablis 2025', [17, 80]),
    D('white', 'Hermann Dönnhoff Estate Riesling Trocken, Germany 2025', [18, 90]),
    D('white', 'Domaine Jean-Baptiste Boudier Pernand-Vergelesses 2024', [null, 140]),
    D('white', 'Domaine Denizot ‘Ozmoné’ Sancerre 2024', [21, 100]),
    D('white', 'Schloss Gobelsburg ‘Cistercien’ Rosé, Austria 2025', [null, 65]),
    D('red', 'Bouchard Aîné & Fils Vin de France Pinot Noir 2025', [12, 55]),
    D('red', 'Sheep’s Clothing Cabernet Sauvignon, Columbia Valley 2022', [null, 55]),
    D('red', 'Our Lady of Guadalupe ‘Güero’ Gamay, California 2025', [13, 60]),
    D('red', 'Bryn Mawr Pinot Noir, Willamette Valley 2022', [null, 65]),
    D('red', 'Dominio de Pingus ‘PSI’, Ribera del Duero 2020', [null, 75]),
    D('red', 'Vino di Anna ‘Sfuso di Anna’ Rosso, Sicily 2022', [16, 75]),
    D('red', 'Presqu’ile Pinot Noir, Santa Barbara County 2025', [17, 80]),
    D('red', 'King Tide Cabernet Sauvignon, Napa Valley 2024', [19, 90]),
    D('red', 'Caparzo Brunello di Montalcino 2019', [null, 90]),
    D('red', 'Domaine David Moreau Santenay ‘Dalle Nacrée’ 2023', [null, 110]),
    D('red', 'Domaine Nudant Nuits-Saint-Georges 2022', [null, 140]),
    D('red', 'Rombauer Cabernet Sauvignon, Napa Valley 2017', [null, 165]),
    D('red', 'Stag’s Leap ‘Artemis’ Cabernet Sauvignon, Napa Valley 2023', [null, 170]),
    D('beer', 'Sapporo Light', [7]),
    D('beer', 'Kirin Ichiban', [7]),
    D('beer', 'Lucky Dog Session IPA', [9]),
    D('beer', 'Miller High Life Pony', [2]),
    D('beer', 'Michelob Ultra', [6])
  ];
  /* "Cocktails of the Week" are on happy hour but Jinsei does not publish which ones: two labelled samples. */
  drinks.forEach(function (d) { if (d.id === 'cocktails-hojicha-highball' || d.id === 'cocktails-yuzu-cosmo') { d.cotw = true; d.cotwSample = true; } });
  drinks.forEach(function (d, i) { d.order = i; });

  function seed() {
    return {
      v: 1,
      restaurant: {
        name: 'Jinsei',
        fullName: 'Jinsei Sushi Bar & Lounge',
        address: { line1: '1830 29th Ave South, Suite 125', city: 'Homewood', state: 'AL', zip: '35209', area: 'SoHo Square' },
        phone: '205.802.1440', tel: '+12058021440',
        geo: { lat: 33.479819, lng: -86.790475 },
        links: {
          reserve: 'https://www.opentable.com/booking/restref/availability?lang=en-US&restRef=277492&otSource=Restaurant%20website',
          openTableRid: '277492',
          order: 'https://order.toasttab.com/online/jinsei-sushi-1830-29th-ave-s-ste-125',
          instagram: 'https://www.instagram.com/jinseibhm',
          instagramHandle: '@jinseibhm',
          facebook: 'https://www.facebook.com/JinseiSushi',
          review: 'https://www.google.com/search?q=jinsei&ie=utf-8&oe=utf-8#lrd=0x8889197b40751f69:0x717251edd2525b0e,3,',
          maps: 'https://www.google.com/maps/search/?api=1&query=1830+29th+Ave+South+Suite+125+Homewood+AL+35209',
          apple: 'https://maps.apple.com/?address=1830%2029th%20Ave%20S%2C%20Suite%20125%2C%20Homewood%2C%20AL%2035209&q=Jinsei'
        },
        policies: {
          reservations: 'Reservations strongly recommended; walk-ins welcome subject to availability.',
          gratuity: '20% gratuity will be automatically added to parties of six or more.',
          raw: 'Consuming raw or undercooked poultry, seafood, shellfish, or eggs may increase your risk of foodborne illness, especially if you have certain medical conditions. Please tell your server about any allergies.',
          rawShort: 'Please be advised consuming raw food can pose possible health risks.'
        }
      },
      /* Sunday = 0 */
      hours: [
        { dow: 0, open: '16:00', close: '21:30', closed: false },
        { dow: 1, open: '16:00', close: '21:30', closed: false },
        { dow: 2, open: '16:00', close: '21:30', closed: false },
        { dow: 3, open: '16:00', close: '21:30', closed: false },
        { dow: 4, open: '16:00', close: '22:30', closed: false },
        { dow: 5, open: '16:00', close: '22:30', closed: false },
        { dow: 6, open: '16:00', close: '22:30', closed: false }
      ],
      /* date-specific changes: type closed | hours | early. None are published by Jinsei. */
      exceptions: [],
      happyHour: {
        enabled: true,
        discount: 50,
        discountSource: 'Bham Now, Nov 17 2026 (“half-price happy hour”). Jinsei’s own site lists no percentage.',
        days: [0, 1, 2, 3, 4, 5, 6],
        first: { name: 'First Call', start: '16:00', end: '17:00' },
        last: { name: 'Last Call', start: '21:00', end: 'close' },
        where: 'At the bar and in the dining room, seven days a week.',
        bar: ['Cocktails of the Week', 'Wine by the Glass', 'All Sake'],
        kitchen: ['All Hand Rolls', 'All Snacks', 'All Cold'],
        categories: ['snacks', 'cold', 'handrolls'],
        drinkSections: ['sake'],
        drinkGlassWine: true,
        exclusions: 'Excluding all caviar & lobster.',
        portions: 'Hand rolls served full size, crudo in tasting portions.',
        off: [],         /* dates (YYYY-MM-DD) with no happy hour */
        promos: []       /* { id, name, date, start, end, note, sample } */
      },
      categories: categories,
      items: items,
      drinkSections: drinkSections,
      drinks: drinks,
      notes: {
        handrolls: '+ Half-ounce caviar to any roll, 38',
        nigiri: 'Nigiri: two pieces. Sashimi: three pieces. Fresh Japanese wasabi +5.',
        legend: 'GF: Gluten Free · V: Vegetarian'
      },
      specials: [
        { id: 'sp-gulf', kind: 'Featured fish', title: 'Today’s Gulf fish', desc: 'Served as Gulf Crudo with Honeycrisp apple, chives, ponzu and goat cheese. Ask your server what came in this morning.', price: 20, photo: '', itemId: 'cold-gulf-crudo', qty: null, start: null, expires: null, active: true, sample: false },
        { id: 'sp-negitoro', kind: 'Seasonal hand roll', title: 'Negitoro, from this week’s bluefin', desc: 'Chopped bluefin toro and kizami wasabi in an open-faced hand roll.', price: 12, photo: 'handroll-negitoro', itemId: 'handrolls-negitoro', qty: 24, start: null, expires: null, active: true, sample: true },
        { id: 'sp-cotw', kind: 'Cocktail of the week', title: 'Hojicha Highball', desc: 'Japanese whisky, roasted green tea, Amaro Montenegro, lemon, sparkling water.', price: 16, photo: 'highball', drinkId: 'cocktails-hojicha-highball', qty: null, start: null, expires: null, active: true, sample: true }
      ],
      announcements: [
        { id: 'an-res', kind: 'info', title: 'Reservations strongly recommended', body: 'Walk-ins welcome, subject to availability.', link: { label: 'Reserve a table', href: 'reservations.html' }, start: null, end: null, active: true, sample: false }
      ],
      content: {
        hero: {
          headline: 'An Evening at Jinsei.',
          sub: 'Sushi. Hand rolls. Cocktails. In the heart of Homewood.',
          slides: [
            { photo: 'handrolls', caption: 'Open-faced hand rolls, eaten the moment they’re made' },
            { photo: 'nigiri-press', caption: 'Nigiri, two pieces' },
            { photo: 'bar-pour', caption: 'First Call, four o’clock' },
            { photo: 'dining-room', caption: 'The new dining room' },
            { photo: 'tuna-slice', caption: 'Bluefin, broken down in-house each week' },
            { photo: 'red-pour', caption: 'Last Call, nine until close' }
          ],
          video: ''
        },
        signature: ['snacks-kadoma-tuna', 'cold-bluefin-sashimi', 'cold-gulf-crudo', 'hot-wagyu-negimaki', 'cold-hotate-crudo', 'handrolls-negitoro', 'rolls-brown-butter-lobster-roll', 'nigiri-o-toro', 'hot-hamachi-kama'],
        returnTitle: ['A Homewood Original.', 'A New Chapter.'],
        returnBody: 'Jinsei opened in 2006 with the energy of a restaurant you would expect to find in New York or Los Angeles. Twenty years later, John and Lexi Cassimus have brought it back with a complete redesign, a new menu developed with creative partner Paul Qui, and a dedicated hand-roll bar.',
        storyIntro: 'Twenty years of sushi in Homewood, and a reopening built around the things Jinsei has always done best.',
        gallery: [
          { photo: 'dining-room', caption: 'The dining room', group: 'Room' },
          { photo: 'handrolls', caption: 'The hand-roll bar', group: 'Hand rolls' },
          { photo: 'dining-bar', caption: 'The sushi bar', group: 'Room' },
          { photo: 'storefront', caption: 'The entrance on 29th Avenue South', group: 'Room' },
          { photo: 'handroll-hands', caption: 'Folded and eaten at once', group: 'Hand rolls' },
          { photo: 'dining-ginkgo', caption: 'The ginkgo wall', group: 'Room' },
          { photo: 'bar-stir', caption: 'Stirred, never rushed', group: 'Bar' },
          { photo: 'nigiri-set', caption: 'Nigiri', group: 'Kitchen' },
          { photo: 'sake-pour', caption: 'Sake by the glass, carafe or bottle', group: 'Bar' },
          { photo: 'otoro-cut', caption: 'Cutting bluefin belly', group: 'Kitchen' },
          { photo: 'espresso-martini', caption: 'Black Sesame Espresso Martini', group: 'Bar' },
          { photo: 'handroll-cradles', caption: 'Cradles at the hand-roll bar', group: 'Hand rolls' }
        ],
        instagram: [
          { photo: 'handroll-negitoro', caption: 'Negitoro hand roll' },
          { photo: 'dining-ginkgo', caption: 'The ginkgo wall' },
          { photo: 'martini-pour', caption: 'Jinsei Satsuma' },
          { photo: 'akami-nigiri', caption: 'Akami nigiri' },
          { photo: 'storefront-sign', caption: 'On 29th Avenue South' },
          { photo: 'old-fashioned', caption: 'Kuromitsu Old Fashioned' },
          { photo: 'handroll-cradles', caption: 'Hand rolls in their cradles' },
          { photo: 'toro-sashimi', caption: 'Bluefin, this week' }
        ],
        guestbook: { quote: 'Wow. I never would have thought a sushi restaurant in Alabama would have sushi this fresh and delicious. Visiting from Florida, where sushi is pretty darn good, and I’ll tell you this place is right up there with my favorites back home.', name: 'Stephen V.', title: 'I’ll definitely be back!' }
      },
      photos: {}, /* uploads from the dashboard: key -> { src (data URL), alt, credit, kind:'upload' } */
      meta: { updated: null, published: null }
    };
  }

  var api = { seed: seed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.JINSEI_SEED = api;
})(typeof window !== 'undefined' ? window : globalThis);
