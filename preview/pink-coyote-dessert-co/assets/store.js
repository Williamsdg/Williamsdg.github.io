/* Pink Coyote Dessert Co. concept: shared demonstration data.
   One browser-local store that the public site, the dashboard and the in-store
   screen all read. It is a demo: localStorage is not a database or a login. */
(function () {
  'use strict';
  var KEY = 'pcdc-demo-v3';
  var SQUARE = 'https://pink-coyote-dessert-co.square.site/';

  /* ---------- small helpers ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayAdd(n, from) { var d = from ? (typeof from === 'string' ? parseYmd(from) : new Date(from)) : new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return ymd(d); }
  function parseYmd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function iso(minsAgo) { return new Date(Date.now() - (minsAgo || 0) * 60000).toISOString(); }
  function uid(p) { return (p || 'x') + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmtDate(s, opt) {
    if (!s) return '';
    var d = s instanceof Date ? s : (/^\d{4}-\d{2}-\d{2}$/.test(s) ? parseYmd(s) : new Date(s));
    if (isNaN(d)) return '';
    opt = opt || {};
    var out = (opt.dow === false ? '' : DOW[d.getDay()].slice(0, 3) + ', ') + MON[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
    if (opt.year) out += ', ' + d.getFullYear();
    return out;
  }
  function fmtClock(d) {
    d = d instanceof Date ? d : new Date(d);
    var h = d.getHours(), m = d.getMinutes();
    return ((h % 12) || 12) + ':' + pad(m) + (h < 12 ? ' am' : ' pm');
  }
  function fmtHM(hm) { // '21:30' -> '9:30 pm'
    if (!hm) return '';
    var p = hm.split(':'), h = +p[0], m = +p[1];
    return ((h % 12) || 12) + (m ? ':' + pad(m) : '') + (h < 12 ? ' am' : ' pm');
  }
  function ago(isoStr) {
    var s = Math.max(0, (Date.now() - new Date(isoStr).getTime()) / 1000);
    if (s < 45) return 'just now';
    if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) { var h = Math.round(s / 3600); return h + (h === 1 ? ' hour ago' : ' hours ago'); }
    var d = Math.round(s / 86400); return d + (d === 1 ? ' day ago' : ' days ago');
  }
  function stamp(isoStr) { // 'Today 2:14 pm' / 'Sat, Dec 12 2:14 pm'
    var d = new Date(isoStr), t = new Date();
    var same = d.toDateString() === t.toDateString();
    return (same ? 'Today' : fmtDate(d)) + ' at ' + fmtClock(d);
  }
  function money(n) { n = +n; return '$' + (n % 1 ? n.toFixed(2) : n.toFixed(0)); }

  /* ---------- vocab ---------- */
  var STATUS = {
    scooping: { label: 'Scooping Today', short: 'Scooping', available: true },
    low: { label: 'Running Low', short: 'Low', available: true },
    seasonal: { label: 'Seasonal Favorite', short: 'Seasonal', available: true },
    out: { label: 'Sold Out', short: 'Sold out', available: false },
    soon: { label: 'Coming Soon', short: 'Soon', available: false }
  };
  var STATUS_ORDER = ['scooping', 'low', 'seasonal', 'out', 'soon'];
  var FLAVOR_CATS = { classic: 'Classics', specialty: 'Specialty', seasonal: 'Seasonal' };
  var DIETARY = { 'dairy-free': 'Dairy-free', vegan: 'Vegan', 'gluten-free': 'Gluten-free' };
  var INQUIRY_STAGES = [
    ['new', 'New Inquiry'], ['reviewing', 'Reviewing'], ['awaiting', 'Awaiting Customer Information'],
    ['quoted', 'Quote Prepared'], ['approved', 'Approved'], ['payment', 'Payment Pending'],
    ['production', 'In Production'], ['ready', 'Ready for Pickup'], ['completed', 'Completed'], ['declined', 'Declined']
  ];
  var CATERING_STAGES = [
    ['new', 'New Inquiry'], ['reviewing', 'Reviewing'], ['quoted', 'Quote Sent'],
    ['deposit', 'Awaiting Rental Fee'], ['booked', 'Booked'], ['prep', 'In Prep'], ['completed', 'Completed'], ['declined', 'Declined']
  ];
  var PREP_STAGES = [
    ['ingredients', 'Ingredients Needed'], ['scheduled', 'Scheduled'], ['preparing', 'Preparing'],
    ['decorating', 'Decorating'], ['ready', 'Ready'], ['pickedup', 'Picked Up']
  ];
  var EVENT_TYPES = {
    pickup: 'Custom dessert pickup', catering: 'Catering event', launch: 'Flavor launch',
    prep: 'Prep reminder', promo: 'Promotion', closure: 'Closure'
  };
  var PROMO_KINDS = {
    holiday: 'Holiday desserts', flavor: 'Seasonal flavor', event: 'Special event',
    limited: 'Limited-time product', hours: 'Change to hours', closure: 'Temporary closure'
  };
  var SETUPS = {
    cooler: { name: 'Canyon Cooler', serves: 30, flavors: 4 },
    crocks: { name: 'Ice Cream Crocks', serves: 50, flavors: 1 },
    cart: { name: 'Umbrella Cart', serves: 200, flavors: 4 },
    venue: { name: 'Reserve our space', serves: null, flavors: null }
  };
  /* Roles come from Pink Coyote's own job listings. No real staff names are used. */
  var STAFF = ['Owner', 'Baker', 'Key holder', 'Scooper (day)', 'Scooper (night)'];

  /* Custom dessert options. Everything here is on their Square page or website. */
  var DESSERTS = [
    { id: 'cake', name: 'Custom ice cream cake', lead: 5, leadText: '5 calendar days', listed: 'Listed at $45 on Square', img: 'cake',
      blurb: 'Homemade cake layered with homemade ice cream, finished in buttercream.',
      square: SQUARE + 'product/custom-pre-order-ice-cream-cake/SHDJIEVGRRCRF4H2QT5WBT2Z',
      fields: [
        { k: 'cake', label: 'Cake', type: 'one', opts: ['Vanilla cake', 'Chocolate cake'] },
        { k: 'icecream', label: 'Ice cream layer', type: 'one', opts: ['Cookies & Cream', 'Salty Caramel', 'Sweet Cream', 'Cookie Creature'] },
        { k: 'base', label: 'Base buttercream', type: 'one', opts: ['Vanilla buttercream', 'Chocolate buttercream'] },
        { k: 'accent', label: 'Accent buttercream', type: 'one', opts: ['Vanilla buttercream', 'Chocolate buttercream'] },
        { k: 'drip', label: 'Drip', type: 'one', optional: true, opts: ['No drip', 'Chocolate', 'Strawberry', 'Lemon', 'Orange', 'Bright green', 'Bright blue', 'Black'] },
        { k: 'extras', label: 'Finishing touches', type: 'many', opts: ['Oreos', 'Chocolate chip cookies', 'Sprinkles', 'Birthday candles', 'Gold candles'] },
        { k: 'topper', label: 'Happy Birthday topper', type: 'one', optional: true, opts: ['No topper', 'Pink', 'Turquoise', 'Navy'] }
      ] },
    { id: 'pie', name: 'Ice cream pie', lead: 7, leadText: 'Ask when you inquire', listed: 'Priced by Pink Coyote', img: null, art: 'pie',
      blurb: 'Pies for special occasion celebrations. Pink Coyote confirms flavors and price.',
      fields: [{ k: 'flavors', label: 'Ice cream you have in mind', type: 'flavors', max: 2 }] },
    { id: 'babycakes', name: 'Baby cakes, half dozen', lead: 6, leadText: '6 days', listed: 'Listed at $21 on Square', img: null, art: 'cookie',
      blurb: 'Six baby cakes with your choice of homemade buttercream.',
      square: SQUARE + 'product/pre-order-half-dozen-baby-cakes/CISXA4UQP62BHZO2LEHO3ZBV',
      fields: [{ k: 'style', label: 'Style', type: 'one', opts: ['Chocolate chip, mini chocolate chip garnish', 'Vegan vanilla, sprinkle garnish', 'Graham, key lime buttercream'] }] },
    { id: 'cookies', name: 'Large chocolate chip cookies, half dozen', lead: 2, leadText: '2 days', listed: 'Listed at $21 on Square', img: 'ccc',
      blurb: 'Half a dozen homemade chocolate chip cookies.',
      square: SQUARE + 'product/pre-order-half-dozen-large-chocolate-chip-cookies/XCBTWNJOBRQHTUCEPHNTQ7RN', fields: [] },
    { id: 'creampies', name: 'Oatmeal cream pies', lead: 5, leadText: '5 days', listed: 'Listed at $35 on Square', img: 'sandwich',
      blurb: 'Six giant oatmeal cookie sandwiches filled with buttercream.',
      square: SQUARE + 'product/pre-order-oatmeal-cream-pies/MVYE5V7OUZHFOWYXTVCMSNEC', fields: [] },
    { id: 'poptarts', name: 'Homemade poptarts, half dozen', lead: 6, leadText: '6 days', listed: 'Listed at $33 on Square', img: null, art: 'cookie',
      blurb: 'Frosted with vanilla frosting and sprinkles.',
      square: SQUARE + 'product/pre-order-half-dozen-poptarts/5UJJL74KMOLV6MTBCSW7AFBN', fields: [] },
    { id: 'baked', name: 'Special or large-quantity baked goods', lead: 7, leadText: '7 business days', listed: 'Priced by Pink Coyote', img: 'cookies',
      blurb: 'A bigger batch from the pastry case for your event.',
      fields: [{ k: 'items', label: 'What would you like baked?', type: 'text', ph: 'For example: four dozen cookies' }] },
    { id: 'pints', name: 'Pints in large quantities', lead: 7, leadText: 'Ask when you inquire', listed: 'Priced by Pink Coyote', img: 'peach-pint',
      blurb: 'Order ahead in large quantities, or ask about special pint drops.',
      fields: [{ k: 'flavors', label: 'Flavors', type: 'flavors', max: 4 }] },
    { id: 'cottoncandy', name: 'Homemade cotton candy', lead: 7, leadText: 'Ask when you inquire', listed: 'Priced by Pink Coyote', img: null, art: 'cone',
      blurb: 'Homemade cotton candy for your next party.', fields: [] }
  ];
  var OCCASIONS = ['Birthday', 'Wedding', 'Anniversary', 'Corporate event', 'Baby shower', 'Holiday celebration', 'Just because'];

  /* ---------- seed ---------- */
  function seed() {
    var S = SQUARE + 'product/';
    var flavors = [
      { id: 'sweet-cream', name: 'Sweet Cream', category: 'classic', status: 'scooping', featured: true,
        desc: 'The scoop behind every Avalanche, the affogato and the root beer float.',
        source: 'Dessert menu, December 2026', colors: { base: '#F6EAD3', swirl: '#E6D3AF', chunk: '' } },
      { id: 'very-vanilla', name: 'Very Vanilla', category: 'classic', status: 'scooping',
        desc: 'The menu calls it "our best vanilla." Order it brûléed.',
        source: 'Dessert menu; named "Very Vanilla" in 2022 press', colors: { base: '#F4DFAE', swirl: '#E7C987', chunk: '#6A4A2E' } },
      { id: 'chocolate', name: 'Chocolate', category: 'classic', status: 'scooping',
        desc: 'Layered with Oreo dirt, gummy worms and hot fudge in the Dirt Cup.',
        source: 'Dessert menu, December 2026', colors: { base: '#6B3D2A', swirl: '#4E2A1C', chunk: '' } },
      { id: 'salty-caramel', name: 'Salty Caramel', category: 'classic', status: 'scooping', featured: true,
        desc: 'Brûléed to order, or floated in root beer as the Blonde Bomber.',
        source: 'Dessert menu; Square cake options', colors: { base: '#D79B55', swirl: '#B4722E', chunk: '' } },
      { id: 'cookies-cream', name: 'Cookies & Cream', category: 'classic', status: 'out',
        desc: 'One of four ice creams you can have layered into a custom cake.',
        source: 'Square cake options', colors: { base: '#EFE6DA', swirl: '#DDD0C0', chunk: '#2F2522' } },
      { id: 'cookie-creature', name: 'Cookie Creature', category: 'specialty', status: 'low', featured: true,
        desc: 'On the custom cake list alongside Sweet Cream, Salty Caramel and Cookies & Cream.',
        source: 'Square cake options', colors: { base: '#EBDABE', swirl: '#D9C29C', chunk: '#6E4429' } },
      { id: 'berry-cobbler', name: 'Berry Cobbler', category: 'specialty', status: 'seasonal', seasonal: true,
        desc: 'One of the four always-on flavors when Pink Coyote first opened in Destin.',
        source: 'Get The Coast, Sept. 2022. Confirm it is still in rotation', colors: { base: '#EAD3DA', swirl: '#96345A', chunk: '#C99A5B' } },
      { id: 'sorbet', name: 'Sorbet of the Day', category: 'specialty', status: 'scooping',
        desc: 'Ask which fruit is in the case. Try it as a Sorbet Sparkler with soda water and lemonade.',
        source: 'Dessert menu, December 2026', colors: { base: '#F08FA2', swirl: '#DF6583', chunk: '' } },
      { id: 'peach-pudding', name: 'Peach Pudding', category: 'seasonal', status: 'soon', seasonal: true,
        desc: 'Seen on a Pink Coyote pint in the shop\'s own photography.',
        source: 'Pint label in Pink Coyote photography', colors: { base: '#F3C594', swirl: '#E79F66', chunk: '#F8E9CC' }, availableOn: dayAdd(14), photo: 'peach-pint' }
    ].map(function (f, i) {
      f.order = i; f.hidden = false; f.dietary = []; f.ingredients = ''; f.featured = !!f.featured; f.seasonal = !!f.seasonal;
      f.photo = f.photo || ''; f.availableOn = f.availableOn || ''; f.updatedAt = iso(18 + i * 7); return f;
    });
    flavors[4].updatedAt = iso(6); flavors[5].updatedAt = iso(11);

    var cats = [
      { id: 'scoops', group: 'Desserts', name: 'Scoops', note: 'All of our ice cream is made in-house and flavors rotate seasonally.' },
      { id: 'sundaes', group: 'Desserts', name: 'Sundaes + Shakes', note: '' },
      { id: 'avalanche', group: 'Desserts', name: 'Avalanche', note: 'Ice cream thickly blended with mix-ins, served in a 16 oz. cup. $11.' },
      { id: 'floats', group: 'Desserts', name: 'Floats', note: 'Prices are not printed on the current menu. Ask at the counter.' },
      { id: 'baked', group: 'Desserts', name: 'Baked Goods + Pre-Orders', note: 'All pastries are made in small batches in-house from scratch. Check the pastry case for today\'s selections.' },
      { id: 'coffee', group: 'Bevs', name: 'Classic Coffees', note: 'Oat or almond milk $1. Add a flavor 50¢.' },
      { id: 'specials', group: 'Bevs', name: 'House Specials', note: '' },
      { id: 'tea', group: 'Bevs', name: 'Tea', note: '' },
      { id: 'sodas', group: 'Bevs', name: 'Sodas + Energy', note: 'Add a shot of energy to any drink for $3.' },
      { id: 'imbibe', group: 'Bevs', name: 'Imbibe', note: 'The hard stuff. Mixers: Coke, Diet Coke, soda, Sprite, tonic, espresso. Plus local beer, seltzer and canned wine from the cooler.' }
    ].map(function (c, i) { c.order = i; c.hidden = false; return c; });

    function it(cat, name, desc, prices, extra) {
      var o = { id: uid('m'), cat: cat, name: name, desc: desc || '', prices: prices || [], square: '', photo: '', featured: false, seasonal: false, hidden: false, dietary: [] };
      if (extra) for (var k in extra) o[k] = extra[k];
      return o;
    }
    function P() { var a = [], i; for (i = 0; i < arguments.length; i += 2) a.push({ label: arguments[i], price: arguments[i + 1] }); return a; }
    var items = [
      it('scoops', 'Small', 'Up to 2 flavors.', P('', 5.75)),
      it('scoops', 'Large', 'Up to 2 flavors.', P('', 8.5)),
      it('scoops', 'Ice Cream Flight', 'Sample 6 flavors.', P('', 10), { featured: true }),
      it('scoops', 'Cup', 'No extra charge.', []),
      it('scoops', 'Cake Cone', '', P('add', 0.65)),
      it('scoops', 'Homemade Waffle Cone', '', P('add', 1.25), { photo: 'waffle' }),
      it('scoops', 'Gluten Free Sugar Cone', '', P('add', 0.95)),

      it('sundaes', 'Cookie Sundae', 'Warm cookie from the case topped with a scoop of your choice of ice cream, hot fudge and caramel.', P('', 10.5), { featured: true }),
      it('sundaes', 'Vanilla or Salty Caramel Brûlée', 'Our best vanilla or salty caramel ice cream, brûléed to perfection.', P('', 9)),
      it('sundaes', 'Affogato', 'Hot espresso over sweet cream ice cream. Available in decaf.', P('', 6.95)),
      it('sundaes', 'Banana Split', 'Three flavors of your choice of ice cream with a banana, hot fudge, caramel, whipped cream, peanuts and a cherry.', P('', 11)),
      it('sundaes', 'Milk Shake or Malt', 'Choose any flavor ice cream.', P('', 9)),
      it('sundaes', 'Cold Brew Milkshake', 'Sweet cream, milk, and house cold brew.', P('', 9.5)),
      it('sundaes', 'Dirt Cup', 'Chocolate ice cream layered with Oreo dirt and topped with gummy worms and hot fudge.', P('', 9.45)),
      it('sundaes', 'Turtle Sundae', 'Sweet cream ice cream topped with warm chocolate, caramel and pecans.', P('', 9.45)),

      it('avalanche', 'The Griswold', 'Sweet cream ice cream thickly blended with peanut butter, Reeses, and Oreo dirt.', P('', 11), { seasonal: true }),
      it('avalanche', 'Santa\'s Cookies', 'Sweet cream ice cream thickly blended with cookie butter, speculoos cookies, and caramel, topped with whipped cream.', P('', 11), { seasonal: true }),
      it('avalanche', 'Peppermint Bark', 'Sweet cream ice cream thickly blended with peppermint sauce, white chocolate and peppermint candy.', P('', 11), { seasonal: true }),
      it('avalanche', 'Hot Cocoa', 'Sweet cream ice cream thickly blended with chocolate sauce, marshmallow fluff and marshmallows.', P('', 11), { seasonal: true }),
      it('avalanche', 'Create Your Own', 'Choose any flavor of ice cream and add up to three mix-ins.', P('', 11)),
      it('avalanche', 'Toppings + mix-ins', 'Banana, caramel, cherry, chocolate chips, cone pieces, gummy worms, hot fudge, marshmallow fluff, olive oil + sea salt, Oreo dirt, peanut butter, peanuts, pecans, Reeses, sprinkles, strawberry syrup, white chocolate, whipped cream.', P('each', 1)),

      it('floats', 'Root Beer', 'Sweet cream ice cream + root beer.', []),
      it('floats', 'Blonde Bomber', 'Salted caramel + root beer.', []),
      it('floats', 'Sorbet Sparkler', 'Sorbet of the day + soda water + lemonade.', []),

      it('baked', 'Custom Pre-Order Ice Cream Cake', 'Homemade cake (chocolate or vanilla) layered with homemade ice cream, with your buttercream base and accent. 5 day lead time.', P('from', 45), { square: S + 'custom-pre-order-ice-cream-cake/SHDJIEVGRRCRF4H2QT5WBT2Z', photo: 'cake', featured: true }),
      it('baked', 'Half Dozen Large Chocolate Chip Cookies', 'Pre-order. 2 days lead time.', P('', 21), { square: S + 'pre-order-half-dozen-large-chocolate-chip-cookies/XCBTWNJOBRQHTUCEPHNTQ7RN', photo: 'ccc' }),
      it('baked', 'Half Dozen Baby Cakes', 'Six baby cakes with your choice of homemade buttercream. Six day lead time.', P('', 21), { square: S + 'pre-order-half-dozen-baby-cakes/CISXA4UQP62BHZO2LEHO3ZBV' }),
      it('baked', 'Half Dozen Poptarts', 'Homemade, frosted with vanilla frosting and sprinkles. Six day lead time.', P('', 33), { square: S + 'pre-order-half-dozen-poptarts/5UJJL74KMOLV6MTBCSW7AFBN' }),
      it('baked', 'Oatmeal Cream Pies', 'Six giant oatmeal cookie sandwiches filled with buttercream. 5 days lead time.', P('', 35), { square: S + 'pre-order-oatmeal-cream-pies/MVYE5V7OUZHFOWYXTVCMSNEC', photo: 'sandwich' }),
      it('baked', 'Christmas Sugar Cookie Decorating Kit', 'Six holiday sugar cookies with three colors of frosting for decorating at home, or hang out in the shop.', P('', 21), { square: S + 'christmas-sugar-cookie-decorating-kit/YTQ75AMGYOIEDCRZZGUYMNOX', photo: 'kit', seasonal: true }),

      it('coffee', 'New Moon', 'A classic Red Eye: house drip coffee with a double shot of espresso.', P('12 oz', 4.95, '16 oz', 5.5), { square: S + 'new-moon-red-eye-/34' }),
      it('coffee', 'Quarter Moon', 'A classic misto: house drip coffee with steamed milk. Hot only.', P('12 oz', 4.95, '16 oz', 5.5), { square: S + 'quarter-moon-misto-/35' }),
      it('coffee', 'Half Moon', 'A classic latte: shots of espresso with steamed milk and light foam.', P('12 oz hot', 4.95, '16 oz', 5.5, '20 oz iced', 6.25), { square: S + 'half-moon-latte-/37', featured: true }),
      it('coffee', 'Full Moon', 'A classic cappuccino: shots of espresso with light steamed milk and heavy foam.', P('8 oz', 4.35)),
      it('coffee', 'Cortado', 'Double shot of espresso + lightly steamed milk.', P('8 oz', 4.35), { square: S + 'cortado/36' }),
      it('coffee', 'Cafe con Leche', 'Double shot of espresso + sweetened steamed milk.', P('8 oz', 4.35), { square: S + 'cafe-con-leche/39' }),
      it('coffee', 'Cold Brew', '', P('16 oz', 5, '20 oz', 6), { square: S + 'cold-brew/40' }),
      it('coffee', 'Bottomless House Drip', 'Regular or decaf.', P('12 oz', 3.55, '16 oz', 3.95), { square: S + 'house-drip/42' }),
      it('coffee', 'Espresso', 'Regular or decaf.', P('double', 2, 'triple', 3)),
      it('coffee', 'Syrups', 'Blackberry, Brown Sugar, Blue Raspberry, Caramel, Cherry, Chocolate*, Coconut, Cranberry, Desert Pear, Gingerbread, Hazelnut*, Honey, Huckleberry, Lavender, Macadamia, Mango Puree (+50¢), Peppermint Bark, Pineberry, Pistachio, Pumpkin Spice, Raspberry*, Rosemary, Strawberry, Vanilla*, White Chocolate*. *Available in sugar free. Brown Sugar, Coconut, Cranberry, Gingerbread, Honey, Lavender, Rosemary and Vanilla are made in-house.', P('add', 0.5)),

      it('specials', 'Pink Coyote Latte', 'White mocha and raspberry syrups, topped with whipped cream and pink sprinkles. Available sugar free.', P('12 oz hot', 4.95, '16 oz', 5.5, '20 oz iced', 6.5), { square: S + 'pink-coyote-latte/44', photo: 'latte', featured: true }),
      it('specials', 'Martha May', 'Espresso, tonic, house made rosemary & cranberry simple, orange bitters, and grapefruit zest.', P('16 oz', 5.35, '20 oz', 6.25), { square: S + 'marth-may-espresso-tonic/GDQMSJ4EXN3LL6QBLCXNHG2Z', seasonal: true }),
      it('specials', 'Gingerbread Cold Brew', 'Cold brew with house made gingerbread syrup and sweet cream cold foam.', P('16 oz', 5.5, '20 oz', 6.5), { seasonal: true }),
      it('specials', 'Iced Weekend Desperado', 'Cold brew coffee with a double shot of espresso, sweetened with brown sugar syrup and finished with a dash of milk and caramel drizzle.', P('16 oz', 5.5, '20 oz', 6.5), { square: S + 'iced-weekend-desperado/45' }),
      it('specials', 'Peppermint Brownie', 'Peppermint bark + chocolate syrup, and house made vanilla syrup with espresso and warm milk.', P('12 oz hot', 4.95, '16 oz', 5.5, '20 oz iced', 6.5), { seasonal: true }),
      it('specials', 'Grinchy Marshmallow Matcha', 'Vanilla and marshmallow fluff in matcha will warm any Grinch\'s heart.', P('12 oz hot', 4.95, '16 oz', 5.65, '20 oz iced', 6.5), { seasonal: true }),
      it('specials', 'Hot Cocoa', 'Served with marshmallows. Add peppermint schnapps $5.', P('12 oz hot', 4.4, '16 oz', 5.15, '20 oz iced', 6), { square: S + 'hot-cocoa/175' }),
      it('specials', 'Brown Sugar Cinnamon Chai Latte', 'Spiced chai and house made brown sugar syrup with cinnamon.', P('12 oz hot', 4.95, '16 oz', 5.35, '20 oz iced', 6)),

      it('tea', 'Hot Tea', '', P('12 oz', 2.5, '16 oz', 3), { square: S + 'hot-tea/48' }),
      it('tea', 'Iced Black Tea', '', P('16 oz', 2.65, '20 oz', 3), { square: S + 'ice-black-tea/49' }),
      it('tea', 'Matcha Latte', '', P('12 oz hot', 4.95, '16 oz', 5.35, '20 oz iced', 6)),
      it('tea', 'Spicy Chai Latte', '', P('12 oz hot', 4.95, '16 oz', 5.35, '20 oz iced', 6), { square: S + 'spicy-chai-latte/50' }),

      it('sodas', 'Fountain Soda', 'Coke, Diet Coke, Dr. Pepper, Sprite.', P('16 oz', 2.5, '20 oz', 3), { square: S + 'fountain-soda/24' }),
      it('sodas', 'Dirty Soda', 'Fountain soda, house coconut simple, and fresh lime.', P('16 oz', 3.5, '20 oz', 4), { square: S + 'dirty-soda/70' }),
      it('sodas', 'Italian Cream Soda', '', P('16 oz', 3, '20 oz', 3.75), { square: S + 'italian-cream-soda/23' }),
      it('sodas', 'Coconut Cloud Energy', 'Blue Lotus Energy, Sprite, coconut, and blackberry.', P('20 oz', 6), { square: S + 'coconut-cloud-energy/233' }),
      it('sodas', 'Oasis Energy', 'Purple Lotus Energy, huckleberry, prickly pear, and soda water.', P('20 oz', 7), { square: S + 'oasis-energy/232' }),
      it('sodas', 'Create Your Own Energy', 'Red, Pink, White, Golden, Blue (zero sugar), Power Up or Purple Lotus with up to two syrups and one soda.', P('20 oz', 7), { square: S + 'create-your-own-energy/234' }),

      it('imbibe', 'House Espresso Martini', 'House simple, Tito\'s, Kahlua, and espresso.', P('', 12), { featured: true }),
      it('imbibe', 'Aperol Spritz', 'Aperol, sparkling wine, and orange slice.', P('', 12)),
      it('imbibe', 'Bailey\'s', '', P('', 12)),
      it('imbibe', 'Elijah Craig Small Batch Bourbon', '', P('', 10)),
      it('imbibe', 'Jameson', '', P('', 10)),
      it('imbibe', 'Kahlua', '', P('', 8.5)),
      it('imbibe', 'Tito\'s', '', P('', 7)),
      it('imbibe', 'Captain Morgan', '', P('', 7)),
      it('imbibe', 'Tanqueray', '', P('', 6.5)),
      it('imbibe', 'Sauza Hacienda Silver Tequila', '', P('', 5.5)),
      it('imbibe', 'Peppermint Schnapps', '', P('', 5))
    ];
    items.forEach(function (m, i) { m.order = i; m.id = 'm' + (100 + i); });

    /* --- sample custom dessert inquiries (fictional people, example.com addresses) --- */
    function inq(n, stage, daysAgo, o) {
      var b = { id: 'q' + n, ref: 'PC-' + (1040 + n), createdAt: iso(daysAgo * 1440 + n * 37), stage: stage, sample: true,
        customer: { name: '', email: '', phone: '', prefer: 'Email' }, occasion: '', dessert: 'cake', dessertName: 'Custom ice cream cake',
        choices: {}, eventDate: '', pickupDate: '', servings: '', guests: '', flavors: [], colors: '', theme: '', message: '', dietary: '', notes: '', budget: '',
        images: [], internalNotes: [], quote: { amount: '', status: 'none', note: '' }, payment: { status: 'none', invoice: '' } };
      for (var k in o) b[k] = o[k];
      return b;
    }
    var inquiries = [
      inq(1, 'new', 0, { customer: { name: 'Maya Castellanos', email: 'maya@example.com', phone: '(850) 555-0142', prefer: 'Text' }, occasion: 'Birthday',
        choices: { cake: 'Chocolate cake', icecream: 'Cookie Creature', base: 'Vanilla buttercream', accent: 'Chocolate buttercream', drip: 'Bright blue', extras: ['Sprinkles', 'Birthday candles'], topper: 'Turquoise' },
        eventDate: dayAdd(9), pickupDate: dayAdd(9), servings: '12', guests: '12', theme: 'Under the sea', message: 'Happy 7th Birthday Leo', budget: '$50 to $75', notes: 'Can the drip be more teal than blue?' }),
      inq(2, 'new', 1, { customer: { name: 'Priya Raman', email: 'priya@example.com', phone: '(850) 555-0177', prefer: 'Email' }, occasion: 'Baby shower', dessert: 'babycakes', dessertName: 'Baby cakes, half dozen',
        choices: { style: 'Vegan vanilla, sprinkle garnish' }, eventDate: dayAdd(15), pickupDate: dayAdd(15), servings: '24', guests: '20', colors: 'Soft yellow and white', budget: '$75 to $150', dietary: 'One guest is vegan. Please confirm what is safe for her.', notes: 'Four half dozens if possible.' }),
      inq(3, 'reviewing', 2, { customer: { name: 'Jordan Blake', email: 'jordan@example.com', phone: '(850) 555-0119', prefer: 'Call' }, occasion: 'Corporate event', dessert: 'baked', dessertName: 'Special or large-quantity baked goods',
        choices: { items: 'Eight dozen large chocolate chip cookies, individually bagged' }, eventDate: dayAdd(18), pickupDate: dayAdd(18), servings: '96', guests: '90', budget: '$300 to $500', notes: 'Office client appreciation day. Would like the logo sticker on the bags.',
        internalNotes: [{ at: iso(1900), text: 'Checked oven schedule. Two bake days needed.' }] }),
      inq(4, 'awaiting', 3, { customer: { name: 'Dana Whitfield', email: 'dana@example.com', phone: '(850) 555-0103', prefer: 'Email' }, occasion: 'Anniversary', dessert: 'pie', dessertName: 'Ice cream pie',
        choices: {}, flavors: ['Salty Caramel'], eventDate: dayAdd(11), pickupDate: dayAdd(10), servings: '8', guests: '8', message: 'Ten years', budget: 'Under $50',
        internalNotes: [{ at: iso(3000), text: 'Emailed to ask about crust preference and pickup time.' }] }),
      inq(5, 'quoted', 4, { customer: { name: 'Elena Marsh', email: 'elena@example.com', phone: '(850) 555-0168', prefer: 'Email' }, occasion: 'Wedding',
        choices: { cake: 'Vanilla cake', icecream: 'Sweet Cream', base: 'Vanilla buttercream', accent: 'Vanilla buttercream', drip: 'No drip', extras: [], topper: 'No topper' },
        eventDate: dayAdd(34), pickupDate: dayAdd(34), servings: '30', guests: '120', colors: 'Ivory and blush', theme: 'Simple cutting cake', budget: '$150 to $300', notes: 'Cutting cake only. Umbrella Cart inquiry sent separately.',
        quote: { amount: '165', status: 'sent', note: 'Two-tier cutting cake, vanilla on vanilla.' } }),
      inq(6, 'approved', 5, { customer: { name: 'Marcus Tran', email: 'marcus@example.com', phone: '(850) 555-0131', prefer: 'Text' }, occasion: 'Birthday',
        choices: { cake: 'Vanilla cake', icecream: 'Cookies & Cream', base: 'Chocolate buttercream', accent: 'Vanilla buttercream', drip: 'Chocolate', extras: ['Oreos'], topper: 'Navy' },
        eventDate: dayAdd(8), pickupDate: dayAdd(8), servings: '12', guests: '10', message: 'Happy 40th, Dad', budget: '$50 to $75', quote: { amount: '49', status: 'accepted', note: '' } }),
      inq(7, 'payment', 6, { customer: { name: 'Hannah Lowell', email: 'hannah@example.com', phone: '(850) 555-0155', prefer: 'Email' }, occasion: 'Holiday celebration', dessert: 'creampies', dessertName: 'Oatmeal cream pies',
        choices: {}, eventDate: dayAdd(6), pickupDate: dayAdd(6), servings: '18', guests: '16', budget: '$75 to $150', notes: 'Three boxes for a cookie swap.',
        quote: { amount: '105', status: 'accepted', note: 'Three boxes of six.' }, payment: { status: 'pending', invoice: 'https://squareup.com/pay-invoice/demo-0007' } }),
      inq(8, 'production', 7, { customer: { name: 'Sam Okafor', email: 'sam@example.com', phone: '(850) 555-0188', prefer: 'Text' }, occasion: 'Birthday',
        choices: { cake: 'Chocolate cake', icecream: 'Salty Caramel', base: 'Chocolate buttercream', accent: 'Chocolate buttercream', drip: 'Strawberry', extras: ['Chocolate chip cookies', 'Gold candles'], topper: 'Pink' },
        eventDate: dayAdd(2), pickupDate: dayAdd(2), servings: '12', guests: '14', message: 'Sweet Sixteen Ava', budget: '$50 to $75', quote: { amount: '52', status: 'accepted', note: '' }, payment: { status: 'paid', invoice: 'https://squareup.com/pay-invoice/demo-0008' } }),
      inq(9, 'ready', 9, { customer: { name: 'Lucia Ferrer', email: 'lucia@example.com', phone: '(850) 555-0114', prefer: 'Call' }, occasion: 'Just because', dessert: 'cookies', dessertName: 'Large chocolate chip cookies, half dozen',
        choices: {}, eventDate: dayAdd(0), pickupDate: dayAdd(0), servings: '12', guests: '', budget: 'Under $50', quote: { amount: '42', status: 'accepted', note: 'Two half dozens.' }, payment: { status: 'paid', invoice: 'https://squareup.com/pay-invoice/demo-0009' } }),
      inq(10, 'completed', 14, { customer: { name: 'Ben Hartley', email: 'ben@example.com', phone: '(850) 555-0126', prefer: 'Email' }, occasion: 'Birthday',
        choices: { cake: 'Chocolate cake', icecream: 'Sweet Cream', base: 'Vanilla buttercream', accent: 'Chocolate buttercream', drip: 'Chocolate', extras: ['Sprinkles'], topper: 'Pink' },
        eventDate: dayAdd(-4), pickupDate: dayAdd(-4), servings: '12', guests: '9', budget: '$50 to $75', quote: { amount: '47', status: 'accepted', note: '' }, payment: { status: 'paid', invoice: 'https://squareup.com/pay-invoice/demo-0010' } }),
      inq(11, 'declined', 12, { customer: { name: 'Riley Shaw', email: 'riley@example.com', phone: '(850) 555-0199', prefer: 'Email' }, occasion: 'Wedding',
        choices: { cake: 'Vanilla cake', icecream: 'Sweet Cream', base: 'Vanilla buttercream', accent: 'Vanilla buttercream' }, eventDate: dayAdd(1), pickupDate: dayAdd(1), servings: '60', guests: '150', budget: '$300 to $500',
        internalNotes: [{ at: iso(15000), text: 'Inside the 5 day lead time and freezer is full that weekend. Declined with thanks.' }] })
    ];

    function cat(n, stage, daysAgo, o) {
      var b = { id: 'c' + n, ref: 'PCC-' + (210 + n), createdAt: iso(daysAgo * 1440 + n * 53), stage: stage, sample: true,
        customer: { name: '', email: '', phone: '', prefer: 'Email' }, occasion: '', setup: 'cooler', eventDate: '', startTime: '', hours: '', guests: '', flavors: [], staffed: false,
        location: '', pkg: '', quote: { amount: '', status: 'none' }, deposit: 'none', notes: '', prep: '', staff: [], invoice: '' };
      for (var k in o) b[k] = o[k];
      return b;
    }
    var catering = [
      cat(1, 'new', 0, { customer: { name: 'Elena Marsh', email: 'elena@example.com', phone: '(850) 555-0168', prefer: 'Email' }, occasion: 'Wedding', setup: 'cart', eventDate: dayAdd(34), startTime: '18:00', hours: '2', guests: '120',
        flavors: ['Sweet Cream', 'Salty Caramel', 'Chocolate', 'Sorbet of the Day'], staffed: true, location: 'Bayfront venue, Fort Walton Beach', notes: 'Would like the cart out after dinner.' }),
      cat(2, 'reviewing', 2, { customer: { name: 'Coastline Realty Group', email: 'events@example.com', phone: '(850) 555-0150', prefer: 'Call' }, occasion: 'Corporate event', setup: 'crocks', eventDate: dayAdd(13), startTime: '12:00', guests: '90',
        flavors: ['Very Vanilla', 'Chocolate'], location: 'Office courtyard, Fort Walton Beach', notes: 'Two crocks. Summer in December staff lunch.', pkg: '2 Ice Cream Crocks' }),
      cat(3, 'quoted', 4, { customer: { name: 'Theo Alvarez', email: 'theo@example.com', phone: '(850) 555-0171', prefer: 'Text' }, occasion: 'Birthday party', setup: 'cooler', eventDate: dayAdd(7), startTime: '14:00', guests: '28',
        flavors: ['Cookie Creature', 'Chocolate', 'Sweet Cream'], location: 'Backyard party, Shalimar', pkg: '1 Canyon Cooler, 30 pre-packaged scoops', quote: { amount: '', status: 'sent' } }),
      cat(4, 'deposit', 5, { customer: { name: 'Okaloosa Paddle Club', email: 'hello@example.com', phone: '(850) 555-0138', prefer: 'Email' }, occasion: 'Community event', setup: 'cooler', eventDate: dayAdd(20), startTime: '10:00', guests: '55',
        flavors: ['Salty Caramel', 'Sorbet of the Day', 'Very Vanilla', 'Chocolate'], location: 'Liza Jackson Park', pkg: '2 Canyon Coolers', quote: { amount: '', status: 'accepted' }, deposit: 'requested', notes: 'Outdoors all morning.' }),
      cat(5, 'booked', 8, { customer: { name: 'Nora and James Pell', email: 'nora@example.com', phone: '(850) 555-0109', prefer: 'Email' }, occasion: 'Wedding shower', setup: 'cart', eventDate: dayAdd(4), startTime: '15:00', hours: '2', guests: '60',
        flavors: ['Sweet Cream', 'Berry Cobbler', 'Chocolate'], staffed: false, location: 'Private home, Destin', pkg: 'Umbrella Cart, self-serve, 2 hours', quote: { amount: '', status: 'accepted' }, deposit: 'paid',
        prep: 'Pre-package 60 scoops the day before. Load cart with dry ice.', staff: ['Key holder'], invoice: 'https://squareup.com/pay-invoice/demo-c005' }),
      cat(6, 'booked', 10, { customer: { name: 'Avery Dunn', email: 'avery@example.com', phone: '(850) 555-0162', prefer: 'Text' }, occasion: 'Birthday party', setup: 'venue', eventDate: dayAdd(10), startTime: '17:00', hours: '3', guests: '35',
        location: 'Pink Coyote patio', pkg: 'Outside space rental', deposit: 'paid', notes: 'Outside space only. Bringing their own decorations.', staff: ['Scooper (night)'] }),
      cat(7, 'completed', 16, { customer: { name: 'Gulf Breeze Dental', email: 'office@example.com', phone: '(850) 555-0145', prefer: 'Email' }, occasion: 'Corporate event', setup: 'crocks', eventDate: dayAdd(-6), startTime: '12:30', guests: '45',
        flavors: ['Cookies & Cream'], location: 'Office break room', pkg: '1 Ice Cream Crock', deposit: 'paid', quote: { amount: '', status: 'accepted' } })
    ];

    var tasks = [
      { id: 't1', title: 'Sweet Sixteen cake for Ava', stage: 'decorating', due: dayAdd(2), assignee: 'Owner', linked: 'q8', notes: 'Strawberry drip, cookies on top, gold candles in the box.' },
      { id: 't2', title: 'Two half dozens, chocolate chip cookies', stage: 'ready', due: dayAdd(0), assignee: 'Baker', linked: 'q9', notes: 'Boxed and labeled on the pickup shelf.' },
      { id: 't3', title: 'Oatmeal cream pies, three boxes', stage: 'scheduled', due: dayAdd(6), assignee: 'Baker', linked: 'q7', notes: 'Bake the day before pickup.' },
      { id: 't4', title: '40th birthday cake, cookies & cream', stage: 'ingredients', due: dayAdd(8), assignee: 'Owner', linked: 'q6', notes: 'Need Oreos and navy topper.' },
      { id: 't5', title: 'Pre-package 60 scoops for the Pell shower', stage: 'scheduled', due: dayAdd(3), assignee: 'Key holder', linked: 'c5', notes: 'Three flavors, 20 each.' },
      { id: 't6', title: 'Christmas cookie kits, weekend batch', stage: 'preparing', due: dayAdd(1), assignee: 'Baker', linked: '', notes: 'Twelve kits. Three frosting colors each.' },
      { id: 't7', title: 'Birthday cake, sweet cream', stage: 'pickedup', due: dayAdd(-4), assignee: 'Owner', linked: 'q10', notes: '' }
    ];

    var events = [
      { id: 'e1', type: 'pickup', title: 'Pickup: cookies for Lucia F.', date: dayAdd(0), time: '16:00', notes: 'Two half dozens.', linked: 'q9' },
      { id: 'e2', type: 'prep', title: 'Bake day: cookie kits', date: dayAdd(1), time: '07:00', notes: 'Ovens on, butter out.', linked: '' },
      { id: 'e3', type: 'pickup', title: 'Pickup: Sweet Sixteen cake', date: dayAdd(2), time: '13:00', notes: 'Sam O.', linked: 'q8' },
      { id: 'e4', type: 'prep', title: 'Pre-package scoops for the Pell shower', date: dayAdd(3), time: '09:00', notes: '60 scoops.', linked: 'c5' },
      { id: 'e5', type: 'catering', title: 'Umbrella Cart: Pell wedding shower', date: dayAdd(4), time: '15:00', notes: 'Destin. Self-serve, 2 hours.', linked: 'c5' },
      { id: 'e6', type: 'pickup', title: 'Pickup: oatmeal cream pies', date: dayAdd(6), time: '11:30', notes: 'Hannah L.', linked: 'q7' },
      { id: 'e7', type: 'catering', title: 'Canyon Cooler: Alvarez birthday', date: dayAdd(7), time: '14:00', notes: 'Quote sent, not confirmed.', linked: 'c3' },
      { id: 'e8', type: 'pickup', title: 'Pickup: 40th birthday cake', date: dayAdd(8), time: '15:30', notes: 'Marcus T.', linked: 'q6' },
      { id: 'e9', type: 'catering', title: 'Patio rental: Dunn birthday', date: dayAdd(10), time: '17:00', notes: 'Outside space.', linked: 'c6' },
      { id: 'e10', type: 'launch', title: 'Flavor launch: Peach Pudding', date: dayAdd(14), time: '', notes: 'Move to Scooping Today on the board.', linked: '' },
      { id: 'e11', type: 'promo', title: 'Christmas cookie kit pre-orders close', date: dayAdd(9), time: '', notes: '', linked: '' },
      { id: 'e12', type: 'closure', title: 'Closed: Christmas Day', date: nextFixed(11, 25), time: '', notes: 'Sample closure. Confirm holiday hours.', linked: '' },
      { id: 'e13', type: 'catering', title: 'Crocks: Coastline Realty lunch', date: dayAdd(13), time: '12:00', notes: 'Two crocks.', linked: 'c2' },
      { id: 'e14', type: 'prep', title: 'Order dairy for holiday pints', date: dayAdd(5), time: '08:00', notes: '', linked: '' }
    ];

    var promos = [
      { id: 'p1', title: 'Christmas sugar cookie decorating kits', body: 'Six holiday sugar cookies with three colors of frosting. Pre-order on Square.', kind: 'holiday', start: dayAdd(-6), end: dayAdd(9), link: S + 'christmas-sugar-cookie-decorating-kit/YTQ75AMGYOIEDCRZZGUYMNOX', sample: false },
      { id: 'p2', title: 'Holiday Avalanches are on the board', body: 'The Griswold, Santa\'s Cookies, Peppermint Bark and Hot Cocoa. $11.', kind: 'limited', start: dayAdd(-10), end: dayAdd(18), link: 'menu.html#avalanche', sample: false },
      { id: 'p3', title: 'Sample notice: closing early for a private event', body: 'This one expired yesterday, so the website has already stopped showing it.', kind: 'hours', start: dayAdd(-3), end: dayAdd(-1), link: '', sample: true },
      { id: 'p4', title: 'Sample notice: Peach Pudding returns', body: 'Scheduled to appear on the website when the flavor launches.', kind: 'flavor', start: dayAdd(14), end: dayAdd(40), link: 'flavors.html', sample: true }
    ];

    var content = {
      heroHeadline: 'Stay Sweet. Stay Wild.',
      heroSub: 'Fort Walton Beach & Destin\'s only homemade ice cream.',
      heroPhoto: 'triple-cone',
      creed: [
        'At Pink Coyote Dessert Co. we know that dessert is more than just dessert, dessert is a tradition and an experience. In every scoop of ice cream we make, in every treat we bake; we source the highest quality ingredients from local and small batch makers to create the perfect sweet bite.',
        'Our rotating selection of handcrafted recipes bring you your tried-and-true favorites (but better) and new flavor combinations you\'ve never experienced before. If it\'s better scratch made, then that\'s how we do it! From our handcrafted ice cream and baked goods to our artisan snowballs you\'re sure to fall in love with our treats.',
        'We hope that with every taste you are transported to a treasured memory or a place where taste and smell introduce you to a new story.',
        'Come on in and meet your new favorite dessert!'
      ],
      iceCream: 'Our ice cream starts with rBST-free milk from Florida dairy farming families and is sweetened with non-GMO cane sugar before we add in our scratch made chunks and swirls. If it\'s better homemade that\'s how we do it!',
      customIntro: 'Need a special order for some baked treats? Want to have our homemade cotton candy at your next party? Tell us what you are celebrating and we will take it from there. Orders are not final until confirmed and paid.',
      cateringIntro: 'Frozen Pink Coyote treats for weddings, company picnics, backyard parties, and any moment worth celebrating.',
      sustainabilityIntro: 'In an inherently polluting industry we are committed to mitigating our impacts to the best of our abilities. Here are some ways we offset our impact.',
      sustainability: [
        { title: 'Ice Cream + Snoballs', lines: ['Unbleached cups, made from plant fiber, and compostable.', 'Carbon-neutral shipping.', 'Multi-use ice cream tubs.'] },
        { title: 'Pints', lines: ['Compostable, unbleached PFAS-free containers.', 'Labels from FSC-certified paper, compostable and recyclable with soy-based inks.', 'Carbon-neutral shipping.'] },
        { title: 'Baked Goods', lines: ['Rice paper tape with non-toxic adhesive, home compostable.', 'Carbon-neutral shipping.', 'Recycled, unbleached bakery bags.'] }
      ],
      faqs: [
        { id: 'f1', page: 'catering', q: 'How do I reserve a date?', a: 'A non-refundable rental fee is required to reserve your date. After booking, Pink Coyote reaches out by email to confirm your event details and sends an invoice for the servings you select.' },
        { id: 'f2', page: 'catering', q: 'What is the cancellation policy?', a: 'For the Canyon Cooler and Ice Cream Crocks, cancelling within 7 days of your event forfeits the rental fee. The Umbrella Cart rental fee is non-refundable for cancellations made within 30 days of the event.' },
        { id: 'f3', page: 'catering', q: 'How many flavors can we choose?', a: 'Up to four flavors for the Canyon Cooler and the Umbrella Cart. Each Ice Cream Crock holds one flavor.' },
        { id: 'f4', page: 'catering', q: 'How long does the ice cream stay frozen?', a: 'Ice Cream Crocks keep your ice cream frozen for 2 to 4 hours. The Canyon Cooler is built to handle heat, outdoor gatherings, and full event days.' },
        { id: 'f5', page: 'catering', q: 'Can someone scoop for us?', a: 'The Umbrella Cart can be upgraded to a fully staffed experience with on-site scooping for an additional fee. Staffed service is quoted at a separate rate.' },
        { id: 'f6', page: 'custom', q: 'How far ahead do I need to order?', a: 'Custom ice cream cakes need 5 calendar days. Special or large-quantity baked goods need 7 business days (Monday to Friday). If a rush order can be accommodated, a rush surcharge is added.' },
        { id: 'f7', page: 'custom', q: 'When is my order final?', a: 'Orders are not final until confirmed and paid.' },
        { id: 'f8', page: 'custom', q: 'How long will you hold my cake?', a: 'If a cake is not picked up within 72 hours of the selected time it is forfeit. Freezer space is extremely limited.' }
      ],
      gallery: ['cheers', 'waffle', 'cookies', 'triple-cone', 'sandwich', 'tarra-cup', 'dining'],
      social: { instagram: 'https://www.instagram.com/pinkcoyotedessertco', facebook: 'https://www.facebook.com/pinkcoyotedessertco/' },
      contact: { phone: '(850) 374-3327', email: 'info@pinkcoyotedessertco.com', street: '30 Walter Martin Rd NE', city: 'Fort Walton Beach, FL 32548' }
    };

    var hours = [
      { d: 0, open: '12:00', close: '21:00', closed: false },
      { d: 1, open: '11:00', close: '21:30', closed: false },
      { d: 2, open: '11:00', close: '21:30', closed: false },
      { d: 3, open: '11:00', close: '21:30', closed: false },
      { d: 4, open: '11:00', close: '21:30', closed: false },
      { d: 5, open: '11:00', close: '22:00', closed: false },
      { d: 6, open: '09:00', close: '22:00', closed: false }
    ];

    var activity = [
      { at: iso(6), kind: 'flavor', text: 'Cookies & Cream marked Sold Out from the counter' },
      { at: iso(11), kind: 'flavor', text: 'Cookie Creature marked Running Low' },
      { at: iso(52), kind: 'inquiry', text: 'New custom dessert inquiry from Maya Castellanos (birthday cake)' },
      { at: iso(140), kind: 'catering', text: 'New catering inquiry: Umbrella Cart for a wedding, 120 guests' },
      { at: iso(300), kind: 'promo', text: 'Published "Christmas sugar cookie decorating kits"' },
      { at: iso(1500), kind: 'menu', text: 'Menu updated: holiday Avalanches added' }
    ];

    /* demo report series: fictional, never Square sales */
    var reports = {
      flavorPicks: [['Sweet Cream', 212], ['Salty Caramel', 187], ['Cookie Creature', 171], ['Chocolate', 164], ['Very Vanilla', 139], ['Cookies & Cream', 131], ['Berry Cobbler', 96], ['Sorbet of the Day', 74]],
      soldOutHours: [['Mon', 0], ['Tue', 1], ['Wed', 0], ['Thu', 2], ['Fri', 3], ['Sat', 5], ['Sun', 4]],
      inquiriesByWeek: [3, 4, 2, 5, 6, 4, 7, 9],
      cateringByMonth: [['Jul', 6], ['Aug', 5], ['Sep', 3], ['Oct', 4], ['Nov', 5], ['Dec', 7]],
      seasonalInterest: [['Holiday Avalanches', 64], ['Cookie decorating kits', 48], ['Gingerbread Cold Brew', 37], ['Peach Pudding (waitlist views)', 22]]
    };

    return {
      v: 3, seededAt: iso(0), flavors: flavors, flavorsUpdatedAt: iso(6),
      menu: { categories: cats, items: items, updatedAt: iso(1500) },
      inquiries: inquiries, catering: catering, tasks: tasks, events: events, promos: promos,
      content: content, hours: hours, hoursNote: '', activity: activity, reports: reports,
      square: { catalogSync: false, inventorySync: false, invoiceLinks: false }
    };
  }
  function nextFixed(m, d) { var t = new Date(), y = t.getFullYear(); var x = new Date(y, m, d, 12); if (x < t) x = new Date(y + 1, m, d, 12); return ymd(x); }

  /* ---------- persistence + live sync ---------- */
  var state = null, subs = [], chan = null, memOnly = false;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.v === 3) return s; }
    } catch (e) { memOnly = true; }
    var fresh = seed();
    try { localStorage.setItem(KEY, JSON.stringify(fresh)); } catch (e) { memOnly = true; }
    return fresh;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { memOnly = true; } }
  function notify(remote) { subs.slice().forEach(function (fn) { try { fn(state, !!remote); } catch (e) { console.error(e); } }); }
  function reload() { try { var raw = localStorage.getItem(KEY); if (raw) { state = JSON.parse(raw); notify(true); } } catch (e) { /* ignore */ } }
  state = load();
  try { chan = new BroadcastChannel('pcdc-demo'); chan.onmessage = reload; } catch (e) { chan = null; }
  window.addEventListener('storage', function (e) { if (e.key === KEY) reload(); });

  function log(text, kind) {
    state.activity.unshift({ at: iso(0), kind: kind || 'site', text: text });
    if (state.activity.length > 60) state.activity.length = 60;
  }
  /* The one way to change anything: PC.update(function (s) { ... }, 'What happened', 'kind') */
  function update(fn, text, kind) {
    fn(state);
    if (text) log(text, kind);
    save(); notify(false);
    if (chan) { try { chan.postMessage('changed'); } catch (e) { /* ignore */ } }
  }
  function reset() { state = seed(); save(); notify(false); if (chan) { try { chan.postMessage('changed'); } catch (e) { /* ignore */ } } }

  /* ---------- domain helpers ---------- */
  function flavor(id) { return state.flavors.filter(function (f) { return f.id === id; })[0]; }
  function sortedFlavors(includeHidden) {
    return state.flavors.filter(function (f) { return includeHidden || !f.hidden; }).sort(function (a, b) { return a.order - b.order; });
  }
  function setFlavorStatus(id, status) {
    update(function (s) {
      var f = flavor(id); if (!f) return;
      f.status = status; f.updatedAt = iso(0); s.flavorsUpdatedAt = iso(0);
    }, (flavor(id) ? flavor(id).name : 'Flavor') + ' marked ' + STATUS[status].label, 'flavor');
  }
  function touchFlavors(s) { s.flavorsUpdatedAt = iso(0); }
  function counts() {
    var c = { scooping: 0, low: 0, out: 0, soon: 0, seasonal: 0, available: 0, total: 0 };
    sortedFlavors().forEach(function (f) { c[f.status]++; c.total++; if (STATUS[f.status].available) c.available++; });
    return c;
  }
  function activePromos(dateStr) {
    var t = dateStr || ymd(new Date());
    return state.promos.filter(function (p) { return p.start <= t && p.end >= t; });
  }
  function promoState(p, dateStr) { var t = dateStr || ymd(new Date()); return p.end < t ? 'expired' : (p.start > t ? 'scheduled' : 'live'); }
  /* Shop clock runs on Fort Walton Beach time (Central). */
  function shopNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), mins: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), mins: n.getHours() * 60 + n.getMinutes() }; }
  }
  function toMins(hm) { var p = hm.split(':'); return +p[0] * 60 + (+p[1]); }
  function openState() {
    var n = shopNow(), h = state.hours[n.d];
    if (h && !h.closed && n.mins >= toMins(h.open) && n.mins < toMins(h.close)) return { open: true, text: 'Open now until ' + fmtHM(h.close), today: h };
    if (h && !h.closed && n.mins < toMins(h.open)) return { open: false, text: 'Opens today at ' + fmtHM(h.open), today: h };
    for (var i = 1; i <= 7; i++) { var x = state.hours[(n.d + i) % 7]; if (x && !x.closed) return { open: false, text: 'Closed now. Opens ' + (i === 1 ? 'tomorrow' : DOW[x.d]) + ' at ' + fmtHM(x.open), today: h }; }
    return { open: false, text: 'Closed', today: h };
  }
  function hoursRows() { // grouped the way the shop writes them
    var order = [1, 2, 3, 4, 5, 6, 0], rows = [], i = 0;
    while (i < order.length) {
      var a = state.hours[order[i]], j = i;
      while (j + 1 < order.length) { var b = state.hours[order[j + 1]]; if (b.closed === a.closed && b.open === a.open && b.close === a.close) j++; else break; }
      var label = i === j ? DOW[a.d] : DOW[a.d] + ' through ' + DOW[state.hours[order[j]].d];
      rows.push({ label: label, text: a.closed ? 'Closed' : fmtHM(a.open) + ' to ' + fmtHM(a.close), days: order.slice(i, j + 1) });
      i = j + 1;
    }
    return rows;
  }
  function addInquiry(o) {
    var n = 1052 + state.inquiries.filter(function (q) { return !q.sample; }).length;
    o.id = uid('q'); o.ref = 'PC-' + n; o.createdAt = iso(0); o.stage = 'new'; o.sample = false;
    o.internalNotes = []; o.quote = { amount: '', status: 'none', note: '' }; o.payment = { status: 'none', invoice: '' };
    update(function (s) { s.inquiries.unshift(o); }, 'New custom dessert inquiry from ' + (o.customer.name || 'a customer') + ' (' + o.dessertName.toLowerCase() + ')', 'inquiry');
    return o;
  }
  function addCatering(o) {
    var n = 218 + state.catering.filter(function (q) { return !q.sample; }).length;
    o.id = uid('c'); o.ref = 'PCC-' + n; o.createdAt = iso(0); o.stage = 'new'; o.sample = false;
    o.quote = { amount: '', status: 'none' }; o.deposit = 'none'; o.prep = ''; o.staff = []; o.pkg = o.pkg || ''; o.invoice = '';
    update(function (s) { s.catering.unshift(o); }, 'New catering inquiry: ' + SETUPS[o.setup].name + (o.guests ? ', ' + o.guests + ' guests' : ''), 'catering');
    return o;
  }
  function stageLabel(list, id) { for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i][1]; return id; }
  function img(name, small) { return /^data:|^https?:|\//.test(name) ? name : 'assets/img/' + name + (small ? '-sm' : '') + '.webp'; }

  /* ---------- illustration: a tub seen from above, the way it sits in the dipping cabinet ---------- */
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seedN) { var a = seedN; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function tubSVG(f, opt) {
    opt = opt || {};
    var c = f.colors || {}, base = c.base || '#F2E4CB', swirl = c.swirl || '#DCC8A2', chunk = c.chunk || '';
    var r = rng(hash(f.id || f.name || 'x')), id = 't' + hash((f.id || '') + (opt.k || '')).toString(36);
    var st = opt.status || f.status, i, s = '';
    var steel = '#D8D2C8', steelD = '#A9A196', steelL = '#F1EEE8';
    s += '<svg class="tub tub--' + st + '" viewBox="0 0 120 120" role="img" aria-label="' + esc(f.name) + ', ' + esc(STATUS[st].label) + '" xmlns="http://www.w3.org/2000/svg">';
    s += '<defs><clipPath id="' + id + '"><circle cx="60" cy="60" r="47"/></clipPath></defs>';
    s += '<circle cx="60" cy="60" r="58" fill="' + steel + '" stroke="' + steelD + '" stroke-width="1.5"/>';
    s += '<circle cx="60" cy="60" r="52.5" fill="none" stroke="' + steelL + '" stroke-width="2.5"/>';
    s += '<g clip-path="url(#' + id + ')">';
    if (st === 'soon') {
      s += '<circle cx="60" cy="60" r="47" fill="#F3E8D6"/>';
      s += '<circle cx="60" cy="60" r="38" fill="none" stroke="#C9B79A" stroke-width="1.5" stroke-dasharray="3 4"/>';
      s += '<circle cx="60" cy="60" r="13" fill="' + base + '" stroke="#7B3A2A" stroke-width="1.5"/>';
      s += '<path d="M22 38 Q60 28 98 38" fill="none" stroke="#E2D3BA" stroke-width="2"/>';
    } else {
      s += '<circle cx="60" cy="60" r="47" fill="' + (st === 'out' ? '#C9C2B6' : base) + '"/>';
      if (st !== 'out') {
        for (i = 0; i < 4; i++) {
          var a0 = r() * 6.28, rad = 14 + r() * 26, cx = 60 + Math.cos(a0) * 10, cy = 60 + Math.sin(a0) * 10;
          var x1 = cx + Math.cos(a0) * rad, y1 = cy + Math.sin(a0) * rad, x2 = cx + Math.cos(a0 + 1.9) * rad, y2 = cy + Math.sin(a0 + 1.9) * rad;
          s += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A' + rad.toFixed(1) + ' ' + rad.toFixed(1) + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" fill="none" stroke="' + swirl + '" stroke-width="' + (5 + r() * 5).toFixed(1) + '" stroke-linecap="round" opacity=".85"/>';
        }
        if (chunk) for (i = 0; i < 16; i++) {
          var ang = r() * 6.28, d = r() * 40, px = 60 + Math.cos(ang) * d, py = 60 + Math.sin(ang) * d, w = 3 + r() * 4;
          s += '<rect x="' + px.toFixed(1) + '" y="' + py.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (w * .8).toFixed(1) + '" rx="1.2" fill="' + chunk + '" transform="rotate(' + Math.round(r() * 90) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"/>';
        }
        s += '<path d="M24 44 Q42 20 70 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>';
      }
      if (st === 'low') {
        s += '<path d="M60 13 A47 47 0 0 1 60 107 A70 70 0 0 0 60 13Z" fill="#C9C2B6"/>';
        s += '<path d="M72 30 Q84 60 72 92" fill="none" stroke="' + base + '" stroke-width="4" stroke-linecap="round" opacity=".7"/>';
        s += '<path d="M86 44 Q92 60 86 78" fill="none" stroke="#B5ADA0" stroke-width="1.5" stroke-linecap="round"/>';
      }
      if (st === 'out') {
        s += '<path d="M26 50 Q44 38 58 52" fill="none" stroke="' + base + '" stroke-width="5" stroke-linecap="round" opacity=".75"/>';
        s += '<path d="M70 84 Q82 80 90 68" fill="none" stroke="' + base + '" stroke-width="4" stroke-linecap="round" opacity=".6"/>';
        s += '<circle cx="60" cy="60" r="30" fill="none" stroke="#B5ADA0" stroke-width="1.2"/>';
        s += '<circle cx="60" cy="60" r="16" fill="none" stroke="#B5ADA0" stroke-width="1"/>';
      }
    }
    s += '</g>';
    s += '<circle cx="60" cy="60" r="47" fill="none" stroke="rgba(60,30,20,.28)" stroke-width="2"/>';
    s += '</svg>';
    return s;
  }
  /* a scoop from the side, for the detail panel, cones and the TV screen */
  function scoopSVG(f, opt) {
    opt = opt || {};
    var c = f.colors || {}, base = c.base || '#F2E4CB', swirl = c.swirl || '#DCC8A2', chunk = c.chunk || '';
    var r = rng(hash((f.id || f.name || 'x') + 's')), s = '', i;
    s += '<svg class="scoop" viewBox="0 0 120 ' + (opt.cone === false ? 96 : 190) + '" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">';
    if (opt.cone !== false) {
      s += '<path d="M28 84 L60 186 L92 84Z" fill="#D9A566" stroke="#7B3A2A" stroke-width="3" stroke-linejoin="round"/>';
      s += '<path d="M36 96 L84 96 M40 110 L80 110 M45 124 L75 124 M49 138 L71 138 M53 152 L67 152 M40 86 L66 168 M80 86 L54 168 M60 86 L60 180" stroke="#7B3A2A" stroke-width="1.5" opacity=".55" fill="none"/>';
    }
    s += '<path d="M14 70 C8 34 32 8 60 8 C88 8 112 34 106 70 C110 80 100 90 92 82 C88 92 76 92 72 84 C66 94 52 94 48 84 C42 92 30 92 28 82 C20 90 10 80 14 70Z" fill="' + base + '" stroke="#7B3A2A" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M30 44 Q48 22 76 26" fill="none" stroke="' + swirl + '" stroke-width="7" stroke-linecap="round"/>';
    s += '<path d="M44 64 Q66 52 88 58" fill="none" stroke="' + swirl + '" stroke-width="6" stroke-linecap="round" opacity=".8"/>';
    if (chunk) for (i = 0; i < 7; i++) { var x = 26 + r() * 66, y = 22 + r() * 46; s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="7" height="6" rx="1.5" fill="' + chunk + '" transform="rotate(' + Math.round(r() * 80) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>'; }
    s += '<path d="M26 40 Q34 22 50 16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>';
    s += '</svg>';
    return s;
  }

  window.PC = {
    KEY: KEY, SQUARE: SQUARE,
    get state() { return state; },
    update: update, subscribe: function (fn) { subs.push(fn); return function () { subs = subs.filter(function (x) { return x !== fn; }); }; },
    reset: reset, log: log, memOnly: function () { return memOnly; },
    STATUS: STATUS, STATUS_ORDER: STATUS_ORDER, FLAVOR_CATS: FLAVOR_CATS, DIETARY: DIETARY,
    INQUIRY_STAGES: INQUIRY_STAGES, CATERING_STAGES: CATERING_STAGES, PREP_STAGES: PREP_STAGES,
    EVENT_TYPES: EVENT_TYPES, PROMO_KINDS: PROMO_KINDS, SETUPS: SETUPS, STAFF: STAFF, DESSERTS: DESSERTS, OCCASIONS: OCCASIONS,
    flavor: flavor, flavors: sortedFlavors, setFlavorStatus: setFlavorStatus, touchFlavors: touchFlavors, counts: counts,
    activePromos: activePromos, promoState: promoState, openState: openState, hoursRows: hoursRows,
    addInquiry: addInquiry, addCatering: addCatering, stageLabel: stageLabel,
    tubSVG: tubSVG, scoopSVG: scoopSVG, img: img,
    uid: uid, esc: esc, ymd: ymd, dayAdd: dayAdd, parseYmd: parseYmd, now: function () { return iso(0); },
    fmtDate: fmtDate, fmtClock: fmtClock, fmtHM: fmtHM, ago: ago, stamp: stamp, money: money, DOW: DOW, MON: MON
  };
})();
