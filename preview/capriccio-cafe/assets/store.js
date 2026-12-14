/* Capriccio Cafe concept: shared demonstration data.
   Everything the public pages, the dashboard and the in-store display show comes from here.
   It lives in this browser's localStorage only. It is NOT a production database and NOT secure storage. */
(function () {
  'use strict';
  var KEY = 'capriccio-demo-v1';
  var DRAFT_KEY = 'capriccio-demo-draft-v1';
  var CLOVER = 'https://capriccio-cafe-destin.cloveronline.com';
  var TZ = 'America/Chicago';

  function slug(s) { return String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid(p) { return (p || 'x') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- time, always in the café's own time zone ---------- */
  function nowCT(d) {
    d = d || new Date();
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), minutes: (+p.hour) * 60 + (+p.minute), date: p.year + '-' + p.month + '-' + p.day };
  }
  function addDays(dateStr, n) {
    var d = new Date(dateStr + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function dayOf(dateStr) { return new Date(dateStr + 'T12:00:00Z').getUTCDay(); }
  function mins(hhmm) { var a = String(hhmm || '0:0').split(':'); return (+a[0]) * 60 + (+a[1]); }
  function fmtTime(hhmm) {
    var m = mins(hhmm), h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12; return h + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap;
  }
  function fmtDate(dateStr, opts) {
    return new Date(dateStr + 'T12:00:00Z').toLocaleDateString('en-US', Object.assign({ timeZone: 'UTC', month: 'short', day: 'numeric' }, opts || {}));
  }
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ---------- seed: verified from thecapricciocafe.com and the Clover storefront, Dec 2026 ---------- */
  function seed() {
    var today = nowCT().date, n = 0, items = [];
    function I(cat, name, price, desc, clover, o) {
      var it = Object.assign({ id: cat + '-' + slug(name), cat: cat, name: name, desc: desc || '', price: price, photo: '', featured: false, available: true, seasonal: false, dietary: [], clover: clover ? '/menu/' + clover : '', order: n++ }, o || {});
      items.push(it); return it;
    }
    var cats = [
      { id: 'breakfast', group: 'food', name: 'Breakfast', note: '', anchor: 'Croissant' },
      { id: 'pastries', group: 'food', name: 'Pastries', note: '', anchor: 'Croissant' },
      { id: 'sweet-crepes', group: 'food', name: 'Sweet Crepes', note: 'Add bananas, strawberries or pecans: $2.00', anchor: 'Crepes' },
      { id: 'savory-crepes', group: 'food', name: 'Savory Crepes', note: 'Gluten free: add $3.00', anchor: 'Crepes' },
      { id: 'frittatas', group: 'food', name: 'Frittatas', note: 'A frittata is an egg-based Italian dish similar to an omelet or crustless quiche, enriched with additional ingredients such as meats, cheeses, and vegetables.', anchor: 'Frittata' },
      { id: 'salads', group: 'food', name: 'Salads', note: '', anchor: 'Salads' },
      { id: 'sandwiches', group: 'food', name: 'Sandwiches', note: '', anchor: 'Sandwiches' },
      { id: 'coffee', group: 'drinks', name: 'Brewed Coffee', note: '', anchor: 'Coffee' },
      { id: 'espresso', group: 'drinks', name: 'Espresso', note: 'Hot or iced. Milk options: whole, 2%, skim, soy, almond, breve. Upgrade to almond, oat, soy, or breve for $1.50.', anchor: 'Espresso' },
      { id: 'house', group: 'drinks', name: 'House Selections', note: 'Hot or iced.', anchor: 'Espresso' },
      { id: 'frappes', group: 'drinks', name: 'Frappes & Smoothies', note: '', anchor: 'Frap%2FSmoothie' },
      { id: 'tea', group: 'drinks', name: 'Teas', note: 'Hot or iced.', anchor: 'Tea' },
      { id: 'other', group: 'drinks', name: 'Other Beverages', note: '', anchor: 'O%2F%20Drinks' },
      { id: 'take-home', group: 'retail', name: 'To Take Home', note: '', anchor: 'LB%20Coffee' }
    ];

    I('breakfast', 'Croissant Sandwich', 8.5, 'Warm croissant with cheese, Parmacotto ham', 'croissant-sandwich-regular-9S04G1YKDH0RJ');
    I('breakfast', 'Croissant Sandwich with Prosciutto', 9, '', 'croissant-sandwich-prosciutto-Q26Z1X3TRNNHY');
    I('breakfast', 'Croissant Sandwich with Speck', 9.5, '', 'croissant-sandwich-speck-VSQ63W1TJ0D34');
    I('breakfast', 'Croissant Sandwich, Fully Loaded', 9.5, '', 'croissant-sandwich-fully-loaded-8GMY8KP5PZB46', { photo: 'img/croissant-750.webp', featured: true });
    I('breakfast', 'Blueberry Muffin', 5, '', 'muffin-blueberries-S62G88W7ZT780');
    I('breakfast', 'Chocolate Chip Muffin', 5, '', 'muffin-chocolate-chip-1NEHHN2P8W1EM');

    I('pastries', 'Plain Croissant', 5, 'Soft and buttery Italian pastry dusted with powdered sugar, baked fresh for a light and delicate sweet treat.', 'plain-croissant-DCP1RT0GRSCHE');
    I('pastries', 'Custard Cream Croissant', 6, 'Fresh baked butter croissant filled with custard cream and finished with a light dusting of powdered sugar. Crispy outside, soft and creamy inside.', 'croissant-custard-cream-751AZYREGX608');
    I('pastries', 'Nutella Croissant', 6, 'Freshly baked buttery croissant filled with rich Nutella and lightly dusted with powdered sugar for a sweet and flaky treat.', 'croissant-nutella-FAFZCC1XGY9TP');
    I('pastries', 'Pistachio Kataifi Croissant', 6.5, 'Buttery croissant filled with rich pistachio cream and crispy kataifi, finished with powdered sugar for a sweet and crunchy bite.', 'croissant-pistacio-kataifi-5QHK9RZQBC0DR', { featured: true });
    I('pastries', 'Raspberry Preserves Croissant', 6, 'Butter croissant filled with red raspberry preserves, lightly dusted with powdered sugar. Flaky, buttery, and baked fresh daily.', 'crorissant-preserves-8S8RF1N497X9W');
    I('pastries', 'Sfogliatella', 3, '', 'sfogliatella-2CJ51WRNPQYTR');
    I('pastries', 'Focaccia Slice', 3, '', 'focaccia-slice-F2ES05EKBRVN2');

    I('sweet-crepes', 'Fluffer Nutter', 11, 'Peanut butter, marshmallow fluff', 'crepe-fluffer-nutter-SNTMFXHN9WENC');
    I('sweet-crepes', 'Honey', 11, 'Local honey, powdered sugar', 'crepe-honey-CPPDYY4HGBHKR');
    I('sweet-crepes', 'Maple', 11, 'Maple syrup, powdered sugar', 'crepe-syrup-1H29YQYV5XRHE');
    I('sweet-crepes', 'Nutella', 11, 'Nutella, chocolate drizzle, powdered sugar', 'crepe-nutella-TNWSYN98CW7DP', { photo: 'img/crepe-nutella-800.webp', featured: true });
    I('sweet-crepes', 'Nutella & PB', 11, '', 'crepe-nutella-pb-92C0KNA54BHWG');
    I('sweet-crepes', 'Preserves', 11, 'Raspberry preserves, powdered sugar', 'crepe-preserves-0XP09P5AP6PZR');
    I('sweet-crepes', 'Plain', 10, '', 'crepe-plain-HBNNE50RY2SSG');

    I('savory-crepes', 'The American', 12, 'Parmacotto ham or speck, cheese, egg', 'crepe-american-AHTD5DSJ2V31P');
    I('savory-crepes', 'Campagna', 12, 'Grilled seasonal veggies, cheese', 'crepe-campagna-5H1J2X4S19PZA');
    I('savory-crepes', 'Firenze', 12, 'Scrambled egg, baby spinach, cheese', 'crepe-firenze-5VSWRPBWGCEV4');
    I('savory-crepes', 'Napoli', 10, 'Fresh mozzarella, tomatoes, extra virgin olive oil', 'crepe-napoli-ZN1392N7NJY6W');
    I('savory-crepes', 'Parma', 13, 'Prosciutto, fresh mozzarella, extra virgin olive oil', 'crepe-parma-XGT71QH75Q7JR', { featured: true });
    I('savory-crepes', 'Pasticcio', 12, 'Mascarpone, strawberries, bananas', 'crepe-pasticcio-EJ0ZJNX17PHRM');
    I('savory-crepes', 'The Roman', 14, 'Grilled chicken, romaine, tomatoes, Vidalia onions, cheese, Caesar dressing', 'crepe-roman-JMKRJE8A4EXB4');

    I('frittatas', 'Veggie Frittata', 13, '', 'frittata-veggie-5D1MDKWQ4FM5C');
    I('frittatas', 'Frittata with Meat', 15, '', 'frittata-meat-7TFSVY72NBFE2');
    I('frittatas', '“The Arizona” Frittata', 15, '', 'frittata-arizona-DDCQBV0J1K2PT');
    I('frittatas', '“The Colorado” Frittata', 15, '', 'frittata-colorado-Q1B5Q758ECQAM');
    I('frittatas', '“Special” Frittata', 17, '', 'frittata-special-JQ1TTKNB9CZBA');

    I('salads', 'Chicken Caesar', 14, 'Grilled chicken, romaine, tomatoes, Vidalia onions, cheese, Caesar dressing', 'chicken-caesar-salad-EQPXPF0B28FEE');
    I('salads', 'Destin', 16, 'Grilled shrimp, baby spinach, citrus, pecans, balsamic vinaigrette', '');
    I('salads', 'Gulf', 17, 'Grilled tuna, greens, Vidalia onions, Kalamata olives, cheese, balsamic vinaigrette', '');
    I('salads', 'Ocean', 17, 'Grilled salmon, greens, tomatoes, Kalamata olives, cheese, balsamic vinaigrette', 'ocean-salad-QA1NBNT0PPCC2');
    I('salads', 'Runner', 15, 'Bresaola, greens, tomatoes, extra virgin olive oil, lemon pepper', '');

    I('sandwiches', 'Cotto and Cheese', 13, 'Parmacotto (all natural ham), cheese, greens, extra virgin olive oil on focaccia', 'focaccia-cotto-cheese-QWSD4SN1W02EC');
    I('sandwiches', 'Grilled Salmon', 17, 'Grilled salmon, greens, roma tomatoes, onions, house tartar sauce on a hoagie', 'focaccia-salmon-ADQ1BP125BMN0');
    I('sandwiches', 'Grilled Tuna', 17, 'Grilled tuna, greens, roma tomatoes, onions, house tartar sauce on focaccia', '');
    I('sandwiches', 'Mortadella di Bologna', 14, 'Imported mortadella, cheese and roasted peppers on focaccia', 'focaccia-mortadella-T6AW2726B2A78', { featured: true });
    I('sandwiches', 'Prosciutto', 14, 'Prosciutto crudo (cured pork), cheese, greens, extra virgin olive oil on focaccia', 'focaccia-prosciutto-parma-B9PDXFWCKGH9T');
    I('sandwiches', 'Veggie', 13, 'Grilled seasonal vegetables and cheese on focaccia', 'focaccia-veggie-ZHRW339ZGAK2E');
    I('sandwiches', 'Focaccia with Cheese', 8, '', 'focaccia-cheese-ZSV0RN4Z7EPDM');

    I('coffee', 'Brewed Coffee', 2.5, 'Morning, dark or decaf', 'brewed-coffee-C9JD00VSKMZYC');
    I('coffee', 'Café au Lait', 3.5, 'Brewed coffee with steamed milk', 'au-lait-16T72T5J7NHEW', { guide: 'aulait' });
    I('coffee', 'Iced Coffee', 5.5, '', 'iced-coffee-M89FXK8128G9C');
    I('coffee', 'Pour Over', 5, '', 'pour-over-7GGGJBV67MP7G');

    I('espresso', 'Espresso', 2, '', 'espresso-3HYCB2FPPATM8', { guide: 'espresso' });
    I('espresso', 'Doppio', null, '2 shots', '', { guide: 'doppio' });
    I('espresso', 'Espresso con Panna', null, 'Doppio with a dollop of whipped cream', '', { guide: 'conpanna' });
    I('espresso', 'Espresso Macchiato', null, 'Doppio with a dollop of milk foam', '', { guide: 'macchiato' });
    I('espresso', 'Cappuccino', 4.5, 'Espresso with steamed milk and extra foam', 'cappuccino-NR71G9ZD4PZAW', { guide: 'cappuccino', featured: true });
    I('espresso', 'Latte', 4.5, 'Espresso with steamed milk and light foam', 'latte-BK7T8061PB2KE', { guide: 'latte' });
    I('espresso', 'Flavored Latte', 4.5, '', 'flavored-latte-YD98RXB8NW72M');
    I('espresso', 'Long Italian', 3, 'Also known as an Americano: espresso with water', 'long-italian-H38BK800H1NGT', { guide: 'long' });
    I('espresso', 'Nutella Doppio', null, '2 shots with Nutella', '', { guide: 'nutella' });

    [['Black and White', 'Latte with dark and white chocolate, topped with whipped cream'],
     ['Candy Bar', 'Latte with mocha, caramel, almond, and whipped cream'],
     ['Caramel Macchiato', 'Steamed milk, vanilla, espresso, caramel drizzle'],
     ['Caramel Mocha', 'Latte with caramel and mocha, topped with whipped cream and chocolate and caramel drizzle'],
     ['Cherry Bomb', 'Latte with dark and white chocolate and cherry, topped with whipped cream'],
     ['Cinnamon Stick', 'Latte with cinnamon, topped with whipped cream and sprinkles'],
     ['Destin Dream', 'Iced only. Iced coffee, soda, vanilla, white mocha, peppermint, and half and half'],
     ['French Vanilla', 'Latte with vanilla and hazelnut'],
     ['Mocha', 'Latte with dark chocolate, topped with whipped cream'],
     ['Peppermint Mocha', 'Latte with chocolate, peppermint, and whipped cream. Also available with white mocha'],
     ['Salted Caramel Mocha', 'Latte with chocolate toffee nut, whip, caramel, sweet salt. Also available with white mocha'],
     ['Spiked Hot Chocolate', 'Latte with mocha, vanilla, whip, chocolate drizzle'],
     ['Sugar & Spiced', 'Latte with cinnamon, white chocolate, peppermint, whip'],
     ['Thin Mint', 'Latte with mocha, peppermint, vanilla, whip'],
     ['Truffle', 'Latte with dark and white mocha, hazelnut, whip, drizzle'],
     ['White Mocha', 'Latte with white chocolate, whip']
    ].forEach(function (h) { I('house', h[0], null, h[1], ''); });

    I('frappes', 'Frappe', 6.5, 'Caramel, mocha or vanilla', 'frap-C920EY527TRAT');
    I('frappes', 'Smoothie', 6.05, 'Mango, strawberry or wildberry', 'smoothie-9NYWYXKRCABST');

    I('tea', 'Brewed Tea', 2, '', 'brewed-tea-2PQEXAQG26TRW');
    I('tea', 'Iced Tea', 3, '', 'iced-tea-W197137RJV2NA');
    I('tea', 'Mighty Leaf', 2, '', 'mighty-leaf-HSBBMT9SV7XM6');
    I('tea', 'Brodies', null, '', '');
    I('tea', 'Chai Tea Latte', 5, '', 'chai-latte-74JG663HBCX8T');
    I('tea', 'Tea Latte', 3, '', 'tea-latte-Q8RMBPPBDGBJA');
    I('tea', 'Matcha', 5.5, '', 'matcha-562FY20Y3E1R6');

    I('other', 'Hot Chocolate', 3, '', 'hot-chocolate-E8XCVQMQA9JHP');
    I('other', 'Steamer', null, '', '');
    I('other', 'Milk', 2, '', 'milk-WFSFPPMZ1J484');
    I('other', 'San Pellegrino', 2.75, '', 'san-pellegrino-E508S0TWP3VZ4');
    I('other', 'Dasani Water', 2.75, '', 'dasani-591-ml-RS06D72GFBWE2');
    I('other', 'Coca-Cola Zero', 2.75, '', 'coca-cola-zero-591-ml-0PGE5664KE1S4');
    I('other', 'Diet Coke', 2.75, '', 'diet-coke-591-ml-VE32SV6WS70PJ');
    I('other', 'Fanta Orange', 2.75, '', 'fanta-orange-591-ml-V1XWB676A256T');
    I('other', 'Monster Energy', 4.5, '', 'monter-energy-A9NZZYH2TD81P');
    I('other', 'Monster Energy Zero Ultra', 4.5, '', 'monster-energy-zero-ultra-2VXYRNKMEM17W');

    I('take-home', 'Espresso, 12 oz bag', 16, '', 'espresso-bag-12oz-JY01405BASSM6');
    I('take-home', 'Espresso Bag', 50, '', 'espresso-bag-R6YH7RY1TQKZ4');
    I('take-home', 'Snowflake', 16, '', 'snowflake-APGXTR29SCPD6');
    I('take-home', 'Colombia', 15, '', 'columbia-DNRW673B2C1TM');
    I('take-home', 'Ethiopia', 16, '', 'ethiopia-K3ZDBBRZ70B7W');
    I('take-home', 'Sumatra', 16, '', 'sumatra-1V0FBFJ7E5YSY');
    I('take-home', 'Decaf', 16, '', 'decaf-lb-1M4KRQ3CBS73C');
    I('take-home', 'French Vanilla', 15, '', 'french-vanilla-6RZG4WNAQPMZY');
    I('take-home', 'Southern Pecan', 15, '', 'southern-pecan-WW635819D4GP6');
    I('take-home', 'Caramel Pecan', 15, '', 'caramel-pecan-A69PPP8WM9Z5E');
    I('take-home', 'Local Honey', 14.99, '', 'local-honey-9FMPRXG4KAJH2');

    return {
      v: 1, touched: false, seededOn: today,
      biz: {
        name: 'Capriccio Cafe',
        address: '810 Hwy 98 E', city: 'Destin', region: 'FL', zip: '32541',
        phone: '(850) 460-7050', email: 'thecapricciocafe@gmail.com',
        mapQuery: 'Capriccio Cafe, 810 Hwy 98 E, Destin, FL 32541',
        hours: [0, 1, 2, 3, 4, 5, 6].map(function (d) { return { open: '06:00', close: '14:30', closed: d === 3 }; }),
        kitchenClose: '14:15',
        holidays: [],
        closure: { on: false, message: '', until: '' },
        announcement: { on: false, text: '', until: '' },
        social: { facebook: 'https://www.facebook.com/thecapricciocafe/', tripadvisor: 'https://www.tripadvisor.com/Restaurant_Review-g34182-d4802328-Reviews-Capriccio_Cafe-Destin_Florida.html', yelp: 'https://www.yelp.com/biz/capriccio-cafe-destin' },
        clover: { url: CLOVER + '/menu/all', placements: { header: true, hero: true, menuItems: true, specials: true, mobileBar: true } }
      },
      cats: cats, items: items,
      flavors: { regular: 'Vanilla, Caramel, Hazelnut, Cinnamon, Toffee Nut, Mocha, White Mocha, Classic, Cupcake, Cherry, Peppermint, Almond', sugarFree: 'Vanilla, Caramel, Hazelnut, Mocha, White Chocolate Mocha' },
      specials: seedSpecials(today),
      inquiries: [
        { id: 'inq-1', demo: true, name: 'Sample guest A', contact: 'guest.a@example.com', category: 'Menu question', message: 'Sample message: Is the gluten free crepe available for all of the savory crepes?', date: addDays(today, -1), status: 'New', notes: '' },
        { id: 'inq-2', demo: true, name: 'Sample guest B', contact: '(555) 010-0142', category: 'Online order help', message: 'Sample message: I scheduled a pickup for tomorrow morning and wanted to confirm the time went through.', date: addDays(today, -2), status: 'Reviewing', notes: 'Sample note: checked Clover, order is there.' },
        { id: 'inq-3', demo: true, name: 'Sample guest C', contact: 'guest.c@example.com', category: 'General question', message: 'Sample message: Do you have Wi-Fi? Looking for a place to work for a couple of hours.', date: addDays(today, -5), status: 'Responded', notes: '' }
      ],
      content: {
        heroHeadline: 'A little taste of Italy in Destin.',
        heroSub: 'Gourmet coffee, pastries, crepes, sandwiches and salads. Our coffee, meats and cheeses are imported from Italy.',
        heroPhoto: 'img/crepe-mocha.webp',
        storyTitle: 'Much more than coffee',
        story: [
          'We are a locally owned Italian café in the heart of Destin, Florida. We specialize in gourmet coffee, pastries, crepes, sandwiches, and salads. Our coffee, meats, and cheeses are imported from Italy and our owner is from Milan.',
          'Our café is the perfect environment to relax, study, or meet with a friend. Come join us for breakfast or lunch, and stay as long as you like. The Wi-Fi is free.',
          'In true Italian fashion, the atmosphere is friendly, fun and relaxed. We want you to enjoy great coffee, great food and great friends. Come for an hour or hang out all day.'
        ],
        ownerName: 'Marco Sironi',
        ownerBio: [
          'Owner Marco Sironi has brought the taste of Italy to Destin, Florida. Marco is from Milan.',
          'You will not find this coffee and food anywhere else in the area. Capriccio Café imports all its coffee, meats, and cheeses from Italy. Everything we serve is of the finest quality and taste.',
          'Our coffee shop is a great place for your next meeting or meet up.'
        ],
        coffeeIntro: 'We hand-brew our imported Italian coffee daily. Our espresso is divine and our cold coffee carries an extra kick since it’s brewed cold from the start.',
        coffeePromise: 'If you seek the highest-quality coffee, with bold flavor, made to perfection by professional baristas, come to Capriccio Café. Our staff will work to make your food and drink exactly what you desire.',
        faqs: [
          { q: 'When are you open?', a: '{hours}' },
          { q: 'Are you open for dinner?', a: 'No. We serve breakfast and lunch. {kitchen}' },
          { q: 'Can I order ahead?', a: 'Yes. Order and pay through our Clover online ordering page, then pick up at the café. When we are closed you can schedule an order for later.' },
          { q: 'Do you have Wi-Fi?', a: 'Yes, the Wi-Fi is free. The café is a good place to relax, study, or meet with a friend.' },
          { q: 'Do you have a gluten free option?', a: 'Savory crepes can be made gluten free for an extra $3.00. Ask at the counter about anything else.' },
          { q: 'Where does your coffee come from?', a: 'Our coffee is imported from Italy, along with our meats and cheeses.' }
        ],
        gallery: ['img/crepe-nutella.webp', 'img/croissant.webp', 'img/crepe-mocha.webp', 'img/storefront-wide.webp']
      },
      log: [{ t: Date.now(), text: 'Demo data loaded from the current website and Clover menu' }]
    };
  }

  function seedSpecials(today) {
    function S(name, kind, price, desc, s, e, o) {
      return Object.assign({ id: 'sp-' + slug(name), name: name, kind: kind, price: price, desc: desc, photo: '', start: addDays(today, s), end: addDays(today, e), soldOut: false, home: true, clover: '', demo: true }, o || {});
    }
    return [
      S('Nutella Crepe', 'Featured crepe', 11, 'Nutella, chocolate drizzle, powdered sugar. Add strawberries or bananas for $2.00.', -1, 4, { photo: 'img/crepe-nutella-800.webp', clover: '/menu/crepe-nutella-TNWSYN98CW7DP' }),
      S('Cappuccino', 'Featured coffee', 4.5, 'Espresso with steamed milk and extra foam.', 0, 6, { clover: '/menu/cappuccino-NR71G9ZD4PZAW' }),
      S('Pistachio Kataifi Croissant', 'Limited time', 6.5, 'Buttery croissant filled with rich pistachio cream and crispy kataifi.', 0, 2, { clover: '/menu/croissant-pistacio-kataifi-5QHK9RZQBC0DR' }),
      S('Crepe Parma', 'Lunch special', 13, 'Prosciutto, fresh mozzarella, extra virgin olive oil.', 3, 9, { clover: '/menu/crepe-parma-XGT71QH75Q7JR', home: false }),
      S('Sfogliatella', 'Breakfast special', 3, 'Italian pastry.', -9, -2, { clover: '/menu/sfogliatella-2CJ51WRNPQYTR' })
    ];
  }

  /* ---------- load, save, sync ---------- */
  var state, listeners = [], bc = null;
  try { bc = new BroadcastChannel(KEY); } catch (e) {}

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.v === 1 && s.items && s.biz) return s; }
    } catch (e) {}
    return null;
  }
  function load() {
    state = read();
    if (!state) { state = seed(); persist(); }
    else if (!state.touched && state.seededOn !== nowCT().date) {
      /* nobody has edited the demo, so keep the sample specials current */
      state.seededOn = nowCT().date; state.specials = seedSpecials(state.seededOn); persist();
    }
    return state;
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function emit(src) { listeners.slice().forEach(function (fn) { try { fn(state, src); } catch (e) { console.error(e); } }); }

  function update(mutator, logText) {
    state = read() || state;
    mutator(state);
    state.touched = true;
    if (logText) { state.log.unshift({ t: Date.now(), text: logText }); state.log = state.log.slice(0, 40); }
    persist();
    if (bc) bc.postMessage('changed');
    emit('local');
    return state;
  }
  function refreshFromOther() { var s = read(); if (s) { state = s; emit('remote'); } }
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === DRAFT_KEY) refreshFromOther(); });
  if (bc) bc.onmessage = refreshFromOther;

  function reset() {
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
    state = seed(); persist(); if (bc) bc.postMessage('changed'); emit('local');
  }

  /* ---------- menu draft (edit, preview, then publish) ---------- */
  var draft = {
    get: function () { try { var r = localStorage.getItem(DRAFT_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } },
    ensure: function () { var d = draft.get(); if (!d) { d = { cats: clone(state.cats), items: clone(state.items), changes: [] }; draft.save(d); } return d; },
    save: function (d) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch (e) {} if (bc) bc.postMessage('changed'); emit('local'); },
    change: function (label, fn) { var d = draft.ensure(); fn(d); if (d.changes.indexOf(label) < 0) d.changes.push(label); draft.save(d); return d; },
    discard: function () { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} if (bc) bc.postMessage('changed'); emit('local'); },
    publish: function () {
      var d = draft.get(); if (!d) return 0;
      var count = d.changes.length;
      update(function (s) { s.cats = d.cats; s.items = d.items; }, 'Menu published: ' + (count === 1 ? d.changes[0] : count + ' changes'));
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      if (bc) bc.postMessage('changed'); emit('local');
      return count;
    }
  };

  /* ---------- derived ---------- */
  function hoursFor(s, dateStr) {
    var h = (s.biz.holidays || []).filter(function (x) { return x.date === dateStr; })[0];
    if (h) return { closed: !!h.closed, open: h.open || '06:00', close: h.close || '14:30', label: h.label, holiday: true };
    var c = s.biz.closure;
    if (c && c.on && (!c.until || dateStr <= c.until)) return { closed: true, label: c.message || 'Temporarily closed', closure: true };
    var r = s.biz.hours[dayOf(dateStr)];
    return { closed: r.closed, open: r.open, close: r.close };
  }
  function openStatus(s, now) {
    now = now || nowCT();
    var t = hoursFor(s, now.date);
    if (!t.closed && now.minutes >= mins(t.open) && now.minutes < mins(t.close))
      return { open: true, text: 'Open now until ' + fmtTime(t.close), short: 'Open until ' + fmtTime(t.close) };
    if (!t.closed && now.minutes < mins(t.open))
      return { open: false, text: 'Closed now. Opens today at ' + fmtTime(t.open), short: 'Opens ' + fmtTime(t.open) };
    for (var i = 1; i <= 14; i++) {
      var d = addDays(now.date, i), h = hoursFor(s, d);
      if (!h.closed) return { open: false, text: 'Closed now. Opens ' + (i === 1 ? 'tomorrow' : DAYS[dayOf(d)]) + ' at ' + fmtTime(h.open), short: 'Opens ' + (i === 1 ? 'tomorrow' : DAYS[dayOf(d)].slice(0, 3)) + ' ' + fmtTime(h.open), reason: t.label };
    }
    return { open: false, text: t.label || 'Temporarily closed', short: 'Closed' };
  }
  /* groups consecutive days with the same hours, starting Monday */
  function hoursRows(s) {
    var order = [1, 2, 3, 4, 5, 6, 0], rows = [];
    order.forEach(function (d) {
      var h = s.biz.hours[d], val = h.closed ? 'Closed' : fmtTime(h.open) + ' to ' + fmtTime(h.close), last = rows[rows.length - 1];
      if (last && last.val === val) last.to = d; else rows.push({ from: d, to: d, val: val, closed: h.closed });
    });
    return rows.map(function (r) { return { days: r.from === r.to ? DAYS[r.from] : DAYS[r.from] + ' to ' + DAYS[r.to], hours: r.val, closed: r.closed }; });
  }
  function hoursSentence(s) {
    var open = hoursRows(s).filter(function (r) { return !r.closed; }).map(function (r) { return r.days + ', ' + r.hours; }).join('; ');
    var closed = s.biz.hours.map(function (h, i) { return h.closed ? DAYS[i] + 's' : null; }).filter(Boolean);
    return open + (closed.length ? '. Closed on ' + closed.join(' and ') : '') + '.';
  }
  function kitchenSentence(s) { return s.biz.kitchenClose ? 'The kitchen closes at ' + fmtTime(s.biz.kitchenClose) + '.' : ''; }
  function upcomingHolidays(s) { var t = nowCT().date; return (s.biz.holidays || []).filter(function (h) { return h.date >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }); }
  function specialState(sp, today) { today = today || nowCT().date; return sp.end && sp.end < today ? 'expired' : (sp.start && sp.start > today ? 'upcoming' : 'active'); }
  function activeSpecials(s, today) { return s.specials.filter(function (sp) { return specialState(sp, today) === 'active'; }); }
  function announcement(s) {
    var a = s.biz.announcement, c = s.biz.closure, t = nowCT().date;
    if (c && c.on && (!c.until || t <= c.until)) return { kind: 'closure', text: (c.message || 'Temporarily closed') + (c.until ? ' Back ' + fmtDate(addDays(c.until, 1), { weekday: 'long' }) + '.' : '') };
    if (a && a.on && a.text && (!a.until || t <= a.until)) return { kind: 'note', text: a.text };
    return null;
  }
  function price(n) { return n == null || n === '' || isNaN(n) ? '' : '$' + Number(n).toFixed(2); }
  function cloverUrl(s, pathOrItem) {
    var p = pathOrItem && typeof pathOrItem === 'object' ? pathOrItem.clover : pathOrItem;
    if (p && /^https?:/.test(p)) return p;
    var base = (s.biz.clover.url || CLOVER + '/menu/all').replace(/\/menu\/.*$/, '').replace(/\/$/, '');
    return p ? base + p : (s.biz.clover.url || CLOVER + '/menu/all');
  }
  function addressLine(s) { return s.biz.address + ', ' + s.biz.city + ', ' + s.biz.region + ' ' + s.biz.zip; }
  function telHref(s) { return 'tel:+1' + s.biz.phone.replace(/\D/g, ''); }
  function mapsUrl(s) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(s.biz.mapQuery || addressLine(s)); }
  function mapEmbed(s) { return 'https://www.google.com/maps?q=' + encodeURIComponent(s.biz.mapQuery || addressLine(s)) + '&z=15&output=embed'; }
  function itemsIn(src, catId) { return src.items.filter(function (i) { return i.cat === catId; }).sort(function (a, b) { return a.order - b.order; }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fillTokens(s, text) { return String(text).replace('{hours}', hoursSentence(s) + ' ' + kitchenSentence(s)).replace('{kitchen}', 'We close at ' + fmtTime(s.biz.hours[1].close) + '. ' + kitchenSentence(s)); }

  load();
  window.Cap = {
    get state() { return state; },
    update: update, on: function (fn) { listeners.push(fn); }, reset: reset, draft: draft,
    CLOVER: CLOVER, DAYS: DAYS, PREVIEW_BASE: 'https://williamsdigital.io/preview/capriccio-cafe/',
    nowCT: nowCT, addDays: addDays, dayOf: dayOf, mins: mins, fmtTime: fmtTime, fmtDate: fmtDate, uid: uid, slug: slug, clone: clone, esc: esc,
    hoursFor: hoursFor, openStatus: openStatus, hoursRows: hoursRows, hoursSentence: hoursSentence, kitchenSentence: kitchenSentence, upcomingHolidays: upcomingHolidays,
    specialState: specialState, activeSpecials: activeSpecials, announcement: announcement,
    price: price, cloverUrl: cloverUrl, addressLine: addressLine, telHref: telHref, mapsUrl: mapsUrl, mapEmbed: mapEmbed, itemsIn: itemsIn, fillTokens: fillTokens
  };
})();
