/* Seeds Coffee Co. concept: catalogue and shop facts.
   Every product, price, variant id and selling-plan id below was read from seedscoffee.com
   (Shopify products.json + /products/<handle>.js) on 27 Dec 2026. Handles match the live store,
   so the same URLs (/products/<handle>, /collections/<handle>, /pages/<handle>) keep working on Shopify.
   Prices are in cents, as Shopify's cart API returns them. */
(function (root) {
  const SHOP = {
    name: 'Seeds Coffee Co.',
    street: '174 Oxmoor Road',
    city: 'Birmingham', region: 'AL', zip: '35209',
    phone: '(205) 259-6405', phoneHref: 'tel:+12052596405',
    email: 'info@seedscoffee.com',
    // as published on /pages/general-contact
    hours: [
      { days: 'Monday to Friday', open: '7:00', close: '3:00', d: [1, 2, 3, 4, 5], o: 7 * 60, c: 15 * 60 },
      { days: 'Saturday', open: '8:00', close: '3:00', d: [6], o: 8 * 60, c: 15 * 60 },
    ],
    orderAhead: 'https://www.orderseedscoffee.com/',
    instagram: 'https://www.instagram.com/seedscoffee/',
    facebook: 'https://www.facebook.com/SeedsCoffeeCo/',
    wholesalePortal: 'https://app.bluecart.com/signin',
    mapsQuery: '174 Oxmoor Rd, Birmingham, AL 35209',
    tagline: 'Coffee that tastes good and does good.',
    // printed on the back of every retail bag
    mission: 'Seeds believes in honorably sourcing the highest quality coffee to support communities and share the beautiful stories of coffee producers worldwide.',
  };

  // Coffee. notes = their published "We taste" line; process from the bag label.
  const COFFEE = [
    {
      handle: 'uganda-gamatui', id: 15484866756929, title: 'Uganda Gamatui', kind: 'single', label: 'label-uganda', labelBig: true,
      country: 'Uganda', region: 'Sipi Falls', producer: 'Smallholder farmers of the Gamatui community', station: 'Sipi Falls Washing Station',
      process: 'Natural and anaerobic natural', notes: ['Blackberry', 'Concord grape', "Baker's chocolate"], tone: '#55683F', isNew: true,
      lede: 'Two lots from the Sipi Falls washing station, one traditional natural and one anaerobic natural, brought together for depth and personality.',
      story: [
        'Throughout the Gamatui community, local farmers bring their freshly picked coffee cherries to Sipi Falls, a washing station dedicated to supporting smallholder producers. Here, the cherries are carefully washed, dried, and milled, allowing farmers to focus on what they do best: growing great coffee.',
        'The traditional natural lot is fermented in water for 48 hours before being placed on raised beds to dry, turned regularly so the sweet, fruity flavors work their way into the beans.',
        'The anaerobic natural lot begins with freshly harvested cherries sealed in GrainPro bags for 48 hours of fermentation. The warm climate and natural yeasts of Sipi Falls speed up the process, creating what is known as flash fermentation, which gives the coffee its signature spicy, boozy character.',
      ],
      variants: [[68229827297601, '12 oz', 2200], [68229827330369, '2 lb', 5400], [68229827363137, '5 lb', 12000]],
    },
    {
      handle: 'ethiopia-guji-getachew-copy', id: 10379759386945, title: 'Ethiopia Yirgacheffe Habtamu', kind: 'single', label: 'label-habtamu', labelBig: true,
      country: 'Ethiopia', region: 'Kuri kebele', producer: 'Habtamu Fekadu Aga (Kuri Mountain Coffee)', station: '144 registered outgrowers',
      process: 'Natural', notes: ['Cherry', 'Papaya', 'Lime candy'], tone: '#8B7398',
      lede: 'From Kuri Mountain Coffee, founded in 2015 by the grandson of a coffee farmer in Kuri kebele. Organic and Fair for Life certified.',
      story: [
        'Habtamu Fekadu Aga (Kuri Mountain Coffee) was founded in 2015 by Aaga Dinsa, the grandson of a coffee farmer in Kuri kebele. The farm he inherited from his grandfather is still the center of the export operation: 105 hectares in Kuri kebele and 837 hectares in total, including the farms of 144 registered outgrowers.',
        'Through Fair for Life, the company contributes $0.12 per pound of exports and 5% of company profits to a development fund reinvested in the community: food, clothing, schooling, roads, and healthcare facilities and equipment.',
      ],
      variants: [[52248419172673, '12 oz', 2600], [52248419205441, '2 lb', 6100], [52248419238209, '5 lb', 13600]],
    },
    {
      handle: 'ethiopia-getachew-zekele', id: 10324445102401, title: 'Ethiopia Guji Getachew', kind: 'single', label: 'label-getachew', labelBig: true,
      country: 'Ethiopia', region: 'Shakisso, Guji', producer: 'Getachew Zekele, Dimtu Coffee PLC', station: 'Tero Farm and about 700 outgrowers',
      process: 'Washed', notes: ['Citrus', 'Black tea', 'Honeysuckle'], tone: '#7A4558',
      lede: 'Before he became one of Guji’s most precise producers, Getachew Zekele was an accountant: a literal bean counter.',
      story: [
        'Tero Farm is the flagship farm of Dimtu Coffee PLC, the vertically integrated growing and export operation led by Getachew Zekele: about 150 hectares of mixed forest planted with 74112, 74110 and other local varieties.',
        'After selling a property in Addis Ababa in 2008, he bought land in Shakisso and began planting coffee. In 2016 he formalized Dimtu PLC, pairing his own farm with a washing station and later a dry mill to oversee quality from cherry to export.',
        'His team registers and maps every contributing farm, trains each producer in agronomy and processing, and offers pre-harvest financing, seedlings and premiums tied directly to quality.',
      ],
      variants: [[52010616553793, '12 oz', 2300], [52010616586561, '2 lb', 5500], [52010616619329, '5 lb', 12200]],
    },
    {
      handle: 'top-shelf-series-colombia-alejandro-ruiz', id: 10225849336129, title: 'Top Shelf: Colombia Alejandro Ruiz', kind: 'topshelf', label: 'label-top-shelf', labelBig: true,
      country: 'Colombia', region: 'Huila', producer: 'Alejandro Ruiz, Finca El Rocío and Finca La Esperanza', station: 'Fourth-generation family farm',
      process: 'Natural Caturra', notes: ['Star fruit', 'Guava'], tone: '#2F6F77',
      lede: 'A natural processed Caturra from a fourth-generation producer in Huila, packed in the Top Shelf box that opens into a coffee blueprint.',
      quote: 'Coffee is more than a crop for us. It’s a family tradition and daily passion.',
      story: [
        'Alejandro Ruiz is a fourth-generation coffee producer. He works with his family on Finca El Rocío in Bruselas and Finca La Esperanza in Huila, Colombia.',
        '“Every day, we work to improve our processes and grow better specialty coffees, always aiming for higher quality and a better life for my family and future generations.”',
        'The Top Shelf box opens into a coffee blueprint: the terroir, a semi-simplified tasting wheel, the coffee process laid out visually, and a QR code to the producer’s story.',
      ],
      variants: [[51604722254145, '8 oz', 2800]],
    },
    {
      handle: 'iron-fist', id: 8041133506881, title: 'Iron Fist', kind: 'blend', label: 'label-iron-fist',
      country: 'Blend', region: 'Our first blend', producer: 'Several farms and producers', station: '',
      process: 'Blend', notes: ['Chocolate', 'Nutty', 'Full bodied'], tone: '#2D5C8E',
      lede: 'An approachable blend that shines as filter coffee and tastes amazing in milk. Our very first blend, years in the making.',
      story: [
        'Our goal for this coffee is to create an approachable blend that not only shines as filter coffee but also tastes amazing in milk.',
        'This is our very first blend and it has taken multiple years to bring all of the components together. The farms and producers represented are all beautiful and have solid practices, which is why this blend packs an Iron Fist punch.',
      ],
      variants: [[45465018925377, '12 oz', 2100], [45465018958145, '2 lb', 4800], [49618294604097, '5 lb', 10700]],
    },
    {
      handle: 'thunder-cat', id: 8041129410881, title: 'Thunder Cat', kind: 'blend', label: 'label-thunder-cat',
      country: 'Brazil and Papua New Guinea', region: 'Blend', producer: 'Brazil and Papua New Guinea', station: '',
      process: 'Blend, more developed roast', notes: ["Baker's chocolate", 'Wafer', 'Peanut butter'], tone: '#D49A2A',
      lede: 'Nutty, round Brazil paired with sweet, complex Papua New Guinea, roasted a little further for milk drinks and espresso.',
      story: [
        'We source the Thunder Cat coffees from Brazil and Papua New Guinea. The goal is to pair the nutty, round body of the Brazil with the sweet and complex Papua New Guinea.',
        'With this combination and a more developed roast profile, we create a coffee that mixes well with milk-based and espresso beverages.',
      ],
      variants: [[45465014665537, '12 oz', 1800], [45465014698305, '2 lb', 4600], [49618297389377, '5 lb', 10300]],
    },
    {
      handle: 'sleepy-time-decaf-coffee', id: 8041138815297, title: 'Sleepy Time Decaf', kind: 'decaf', label: 'label-sleepy-time',
      country: 'Rotating origins', region: 'Decaf', producer: 'Rotating origins', station: '',
      process: 'Washed, decaffeinated', notes: ['Chocolate', 'Almonds', 'Bran muffin'], tone: '#3F4A72',
      lede: 'Because coffee time doesn’t have to end when the sun goes down. Smooth, mellow, and made for slowing down.',
      story: [
        'Sleepy Time is our answer for night owls, cozy moments, and the mama who still wants her cup after bedtime stories.',
        'With rotating origins, it’s smooth, mellow, and made for slowing down. Brew it up, wind it down.',
      ],
      variants: [[45465067454785, '12 oz', 2400], [45465067487553, '2 lb', 5700], [51374785560897, '5 lb', 12700]],
    },
  ];

  const MERCH = [
    { handle: 'seeds-spill-man-travel-mug', id: 15437451821377, title: 'Spill-man Travel Mug', kind: 'merch', img: 'travel-mug', imgs: ['travel-mug', 'travel-mug-2', 'travel-mug-3'], ratio: '3/4', isNew: true,
      lede: 'Unspillable coffee for 8 oz hot or iced drinks. Made with @lay.shep and Created Co: the Nomad Flip.',
      story: ['Enjoy your unspillable coffee with our Spill-man travel mug. Perfect for 8 oz hot or iced drinks (cappuccino lovers unite, or cortado, we aren’t prejudiced).', 'Created in collaboration with @lay.shep and Created Co, the Nomad Flip is the perfect addition as your next travel mug.'],
      optionName: 'Size', variants: [[68085473870145, '8 oz', 3600]] },
    { handle: 'support-your-local-barista-hat', id: 15554629960001, title: 'Support Your Local Barista Hat', kind: 'merch', img: 'hat', ratio: '3/2', isNew: true,
      lede: 'Who doesn’t love supporting their local barista? Show your love with our new hat.',
      story: ['Who doesn’t love supporting their local barista? Show your love with our new hat.'],
      variants: [[68502514499905, 'One size', 3400]] },
    { handle: 'embroidered-seeds-green-crewneck', id: 9789944529217, title: 'Embroidered Brown Crewneck', kind: 'merch', img: 'crewneck', ratio: '2/3',
      lede: 'Unisex embroidered sweatshirt. Gildan fleece, 50/50 cotton and polyester, with 50% sustainably and fairly grown USA cotton.',
      story: ['Stay warm, cozy, and fashionable with our embroidered unisex sweatshirt.', 'Gildan fleece, 50/50 cotton and polyester. Made with 50% sustainably and fairly grown USA cotton.'],
      optionName: 'Size', variants: [[51078888259905, 'S', 4800], [49684247445825, 'M', 4800], [49684247478593, 'L', 4800, false], [49684247511361, 'XL', 4800, false], [49684247544129, '2XL', 4800, false]] },
    { handle: 'seeds-coffee-mug', id: 8058496188737, title: 'Seeds Coffee Mug', kind: 'merch', img: 'mug', ratio: '1/1',
      lede: 'The classic Seeds mug that you know and love, with the Mindful Sourcing seal.',
      story: ['The classic Seeds mug that you know and love.'],
      variants: [[44223135056193, 'Mug', 1699]] },
    { handle: 'seeds-blue-and-cream-shirt', id: 9109117927745, title: 'Blue and Cream Shirt', kind: 'merch', img: 'tee', ratio: '2/3',
      lede: 'Simple and cool stone blue shirt with the cream Seeds logo.',
      story: ['Simple n’ cool stone blue shirt with cream Seeds logo. A great way to support your local coffee shop in style.'],
      optionName: 'Size', variants: [[49607506919745, 'S', 1600], [49607506952513, 'M', 1600], [47793184538945, 'L', 1600], [47793184571713, 'XL', 1600], [49607506985281, '2XL', 1600]] },
    { handle: 'chemex-seeds-sticker', id: 10101191115073, title: 'Chemex Seeds Sticker', kind: 'merch', img: 'sticker', imgs: ['sticker', 'sticker-2'], ratio: '3/4',
      lede: 'A fun way to support your local coffee shop. Perfect for water bottles, notebooks and laptops.',
      story: ['A fun way to support your local coffee shop! Perfect for water bottles, notebooks, and laptops.'],
      variants: [[51158794830145, 'Sticker', 200]] },
    { handle: 'loopz-gift-card', id: 8376098488641, title: 'Gift card', kind: 'giftcard', img: 'giftcard', ratio: '10/7', digital: true,
      lede: 'Delivered by email, with instructions on how to redeem it at checkout.',
      story: ['Buy a gift card for someone or yourself. Gift cards are delivered by email and have instructions on how to redeem the gift card at checkout.'],
      optionName: 'Amount', variants: [[45363618840897, '$10', 1000], [45363618873665, '$20', 2000], [45363618939201, '$30', 3000], [45363519455553, '$50', 5000], [45363619004737, '$75', 7500], [45363519488321, '$100', 10000], [45363519521089, '$150', 15000], [45363519553857, '$200', 20000]] },
  ];

  // Fellow equipment Seeds stocks through Shopify Collective
  const GEAR = [
    { handle: 'stagg-pour-over-kettle', id: 10253062242625, title: 'Stagg Pour-Over Kettle', brand: 'Fellow', kind: 'gear', img: 'gear-stagg', use: 'Pour-over', optionName: 'Finish',
      variants: [[51721699721537, 'Matte Black', 8995], [51721699688769, 'Matte White', 8995, false]] },
    { handle: 'clyde-electric-kettle', id: 10253062177089, title: 'Clyde Electric Kettle', brand: 'Fellow', kind: 'gear', img: 'gear-clyde', use: 'Kettle', optionName: 'Finish',
      variants: [[51721699524929, 'Matte Black', 9995], [51721699557697, 'Smoke Green', 9995], [68241835032897, 'Storm Blue', 9995], [68241836966209, 'Malted Chocolate', 9995]] },
    { handle: 'stagg-ekg-pro-electric-kettle', id: 10253062046017, title: 'Stagg EKG Pro Electric Kettle', brand: 'Fellow', kind: 'gear', img: 'gear-ekg-pro', use: 'Pour-over kettle', optionName: 'Finish',
      variants: [[51721699066177, 'Matte Black', 17995], [51721699131713, 'Matte White', 17995], [51721699098945, 'Matte Black + Walnut', 19995], [51721699164481, 'Smoke Green + Maple', 19995], [51721699197249, 'Stone Blue + Walnut', 19995], [51721699230017, 'Matte White + Maple', 19995], [51721699262785, 'Desert Rose + Maple', 19995], [51721699295553, 'Hazy Blue + Maple', 19995], [68241776378177, 'Malted Chocolate + Maple', 19995]] },
    { handle: 'stagg-ekg-pro-electric-kettle-studio-edition', id: 10253062144321, title: 'Stagg EKG Pro, Studio Edition', brand: 'Fellow', kind: 'gear', img: 'gear-ekg-studio', use: 'Pour-over kettle', optionName: 'Finish',
      variants: [[51721699492161, 'Matte Black', 19995], [51721699459393, 'Matte Black + Walnut', 22995]] },
    { handle: 'opus-2-conical-burr-grinder', id: 10258464047425, title: 'Opus 2 Conical Burr Grinder', brand: 'Fellow', kind: 'gear', img: 'gear-opus', use: 'Grinder, espresso to cold brew', optionName: 'Finish',
      variants: [[51741538320705, 'Matte Black', 19995], [51741538353473, 'Matte White', 19995], [51741538386241, 'Matte Black + Walnut', 24995], [51741538419009, 'Cherry Red + Walnut', 24995], [51741538451777, 'Malted Chocolate + Maple', 24995]] },
    { handle: 'ode-brew-grinder-gen-2', id: 10253062111553, title: 'Ode Brew Grinder Gen 2', brand: 'Fellow', kind: 'gear', img: 'gear-ode', use: 'Grinder for filter', optionName: 'Finish',
      variants: [[51721699393857, 'Matte Black', 39995], [51721699426625, 'Matte White', 39995]] },
    { handle: 'aiden-precision-coffee-maker', id: 10253062209857, title: 'Aiden Precision Coffee Maker', brand: 'Fellow', kind: 'gear', img: 'gear-aiden', use: 'Batch brewer', optionName: 'Finish',
      variants: [[51721699590465, 'Matte Black', 39995], [51721699623233, 'Matte White', 39995], [51721699656001, 'Malted Chocolate', 39995], [52256556351809, 'Storm Blue', 39995]] },
    { handle: 'espresso-series-1', id: 10258464014657, title: 'Espresso Series 1', brand: 'Fellow', kind: 'gear', img: 'gear-series1', use: 'Espresso machine', optionName: 'Finish',
      variants: [[51741538222401, 'Black', 149995], [51741538255169, 'Malted Chocolate + Maple', 159995], [51741538287937, 'Cherry Red + Walnut', 159995]] },
  ];

  // Subscriptions: Recharge selling plans (group app 294517), no plan discount; price per delivery.
  const FREQ = [1, 2, 3, 4, 5, 6];
  const SUBS = {
    classics: {
      handle: 'the-classics', id: 9672193016129, title: 'The Classics', box: 'box-classics', char: 'char-classics',
      blurb: 'Iron Fist, Thunder Cat, some single origins and more of our blends.',
      bestFor: 'Good for any brew method, milk drinks and everyday coffee drinking.',
      variants: { '12oz': [49249158791489, 1600], '2lb': [49249158824257, 4000] },
      plans: { 1: 10749051201, 2: 10749083969, 3: 10749116737, 4: 10749149505, 5: 10749182273, 6: 10749215041 },
    },
    connoisseur: {
      handle: 'the-connoisseur', id: 9672195539265, title: 'The Connoisseur', box: 'box-connoisseur', char: 'char-connoisseur',
      blurb: 'Rotating coffees from our higher-end single origins.',
      bestFor: 'Ideal for the curious coffee connoisseur strengthening their palate.',
      variants: { '12oz': [49249158922561, 2200], '2lb': [49249158955329, 5500] },
      plans: { 1: 10748592449, 2: 10748625217, 3: 10748657985, 4: 10748690753, 5: 10748723521, 6: 10748756289 },
    },
    freq: FREQ,
    code: { code: 'SUBSCRIPTION25', pct: 25, text: '25% off your first subscription month', gifts: false },
    terms: 'Change or cancel anytime.',
    consent: 'This item is a deferred, subscription, or recurring purchase. By continuing, I agree to the cancellation policy and authorize you to charge my payment method at the prices, frequency and dates listed on this page until my order is fulfilled or I cancel, if permitted.',
    // Prepaid gifts: Recharge gift products. 12 oz Classics every month, shipping included, paid once.
    gifts: [
      { months: 3, handle: '3-month-gift-subscription-monthly-gift', id: 10065186160961, variant: 51032242094401, price: 6500, img: 'gift-3', title: '3 Month Gift Subscription' },
      { months: 6, handle: '6-month-coffee-subscription-gift', id: 10065179738433, variant: 51032233247041, price: 13000, img: 'gift-6', title: '6 Month Gift Subscription' },
      { months: 12, handle: '1-year-coffee-subscription-monthly-gift', id: 10065165123905, variant: 51032191893825, price: 27000, img: 'gift-12', title: '1 Year Gift Subscription' },
    ],
    sizes: { '12oz': { label: '12 oz', grams: 340 }, '2lb': { label: '2 lb', grams: 907 } },
  };

  const ALL = [...COFFEE, ...MERCH, ...GEAR];
  const byHandle = {};
  ALL.forEach(p => {
    p.variants = p.variants.map(v => Array.isArray(v) ? { id: v[0], title: v[1], price: v[2], available: v[3] !== false } : v);
    p.price = Math.min(...p.variants.map(v => v.price));
    p.available = p.variants.some(v => v.available);
    byHandle[p.handle] = p;
  });

  const money = c => '$' + (c / 100).toFixed(c % 100 ? 2 : 0);
  const moneyExact = c => '$' + (c / 100).toFixed(2);

  const SEEDS = { SHOP, COFFEE, MERCH, GEAR, SUBS, ALL, byHandle, money, moneyExact };
  if (typeof module !== 'undefined') module.exports = SEEDS; else root.SEEDS = SEEDS;
})(typeof window !== 'undefined' ? window : globalThis);
