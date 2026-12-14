/* Nonna's Ristorante concept — seed data.
   Every menu item, price, wine, event and policy below is transcribed from nonnasristorante.com
   and the menu documents it embeds (read Dec 13, 2026). Anything fictional is flagged demo:true. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NONNA_SEED = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var SITE = 'https://nonnasristorante.com';
  var ABOUT = SITE + '/about-nonnas-ristorante-by-chef-tim-creehan';

  var biz = {
    name: "Nonna's Ristorante",
    byline: 'by Chef Tim Creehan',
    phone: '850-842-2604',
    email: 'GuestRelations@NonnasRistorante.com',
    street: '2 Harbor Blvd',
    place: 'HarborWalk Village',
    city: 'Destin, FL 32541',
    dress: 'Resort casual',
    hoursLine: 'Dinner nightly, 4 – 9:30pm',
    hoursNote: 'Seasonal hours. Off-season nightly hours vary; orders must be placed by 8:15pm.',
    hours: [ // 0 = Sunday
      { d: 'Sunday', open: '16:00', close: '21:30' }, { d: 'Monday', open: '16:00', close: '21:30' },
      { d: 'Tuesday', open: '16:00', close: '21:30' }, { d: 'Wednesday', open: '16:00', close: '21:30' },
      { d: 'Thursday', open: '16:00', close: '21:30' }, { d: 'Friday', open: '16:00', close: '21:30' },
      { d: 'Saturday', open: '16:00', close: '21:30' }
    ],
    orderingHours: 'Online ordering for delivery and takeout, 4 – 9pm',
    parkingLine: 'Full parking validation with purchase',
    parking: [
      'Any of the spots in front of the restaurant or to the east, on the north side of the Emerald Grande, are the most convenient for parking.',
      'If these are occupied, you can enter the parking garage directly to the east of the restaurant, park on the second level, and walk straight back up the ramp to the restaurant.',
      'If you park on the third level, head to the northwest corner where you will see a wall sign that says HarborWalk Village. Follow that sign down a flight of stairs and you will see the wooden bridge that connects to our bar entrance.'
    ],
    notice: { on: false, text: '', until: '' },
    links: {
      reserve: 'https://www.opentable.com/r/nonnas-ristorante-destin',
      order: 'https://order.toasttab.com/online/nonnas-ristorante-destin',
      giftcards: 'https://order.toasttab.com/egiftcards/nonnas-ristorante-destin',
      giftbalance: 'https://www.toasttab.com/nonnas-ristorante-destin/findcard',
      rewardsSignup: 'https://www.toasttab.com/nonnas-ristorante-destin/rewardsSignup',
      rewardsLookup: 'https://www.toasttab.com/nonnas-ristorante-destin/rewardsLookup',
      doordash: "https://doordash.com/store/nonna's-ristorante-destin-45644985/",
      ubereats: 'https://www.ubereats.com/store/nonnas-ristorante-destin/LWjv38-uUkuZ5uyGdaoRLA',
      appstore: 'https://apps.apple.com/app/nonnas-ristorante-destin/id6775928019',
      playstore: 'https://play.google.com/store/apps/details?id=com.toasttab.nonnasristorantedestin',
      newsletter: 'http://visitor.constantcontact.com/d.jsp?m=1101336246012&p=oi',
      facebook: 'https://www.facebook.com/nonnasristorante',
      instagram: 'https://www.instagram.com/nonnasdestin',
      x: 'https://x.com/nonnasdestin',
      linkedin: 'https://www.linkedin.com/company/nonnas-ristorante-destin/',
      youtube: 'https://www.youtube.com/@timcreehancompany',
      cityParking: 'https://www.cityofdestin.com/563/Parking',
      harborwalk: 'https://www.emeraldgrande.com/harborwalk-village',
      emeraldGrande: 'https://www.emeraldgrande.com/',
      chefSite: 'https://timcreehan.com',
      careers: ABOUT + '/careers-at-nonnas-ristorante-in-destin-florida/',
      map: 'https://www.google.com/maps/search/?api=1&query=Nonna%27s+Ristorante+2+Harbor+Blvd+Destin+FL+32541'
    }
  };

  var content = {
    heroHeadline: 'A Taste of Italy on the Emerald Coast.',
    heroSub: 'Handmade pastas, pizzas and classic Italian cooking by Chef Tim Creehan, overlooking the Destin Harbor at HarborWalk Village.',
    heroImages: ['deck-sunset', 'vongole-harbor', 'room-damask'],
    about: [
      'Nonna’s Ristorante is a new authentic Italian cuisine concept overlooking the emerald waters and sugar white sands of the Gulf Coast in Destin’s hottest destination location at HarborWalk Village.',
      'The newest casual concept from renowned Chef Tim Creehan, the restaurant offers handmade pasta, pizzas, and a stunning array of dishes authentic to classic Mediterranean gastronomy and its indigenous comfort foods. Named as an honorific to Creehan’s grandmother, Nonna’s Ristorante is a fresh perspective on the traditional trattoria.',
      'The mouthwatering menu offerings include Antipasto, Salads, Pastas, Pizzas, Seafood, Steaks, and molto delizioso desserts, all complemented by carefully curated wine selections highlighted by, of course, premium Italian vintages, as well as cocktails, beers, and more. Nonna’s offers dine-in service as well as takeout, delivery and exclusive room service to the Emerald Grande hotel.'
    ],
    chefShort: 'Commonly dubbed the Gulf Coast’s “celebrity chef”, Creehan has appeared on numerous television shows, including as host of the Emerald Coast Chefs series. Tim Creehan grew up in Baton Rouge, Louisiana and trained under Cordon Bleu French Chef Philippe Parola. Creehan invented and patented Grill Plus instant marinade in 1997, and he has published three cookbooks.',
    privateIntro: 'The Destin region’s newest catering and event venue is a picturesque setting overlooking the Destin Harbor. Nonna’s Ristorante offers several areas suitable for various types and sizes of catering, events and more.',
    gallery: ['deck-sunset', 'deck-day', 'room-wide', 'vongole-harbor', 'room-day2', 'c-table', 'room-day', 'exterior-bar', 'room-damask', 'outside-deck', 'c-passed', 'foyer', 'venue-lighted', 'wall-decor', 'room-1', 'table-spread'],
    policies: {
      groups: [
        'Parties of 8 or more may be subject to auto-gratuity at management discretion.',
        'We can not book parties over 6 guests between 6:30-7:30pm.',
        'Please note that availability for larger parties may be impacted by seasonality.',
        'A valid credit card authorization is required to secure all reservations. Debit or prepaid cards not accepted.'
      ],
      cancel: [
        ['General', '$25 per guest. Voicemails regarding guest relations, including reservations and cancellations, must include name and phone number, and will be returned during business hours Monday through Friday. We cannot guarantee guest relations availability by phone on weekends, and the cancellation notification timeframes are predicated on business days.'],
        ['Parties of 5-8 guests', 'You must call Nonna’s Ristorante 24 hours in advance of your reservation to cancel your reservation or decrease the size of your party to avoid a cancellation fee of $25 per guest on the credit card used to secure the reservation.'],
        ['Parties of 5-8 guests made during dining hours of 5-10 pm', 'If you do not show up this evening to honor your reservation, or your party size decreases substantially, you will be charged $25 per guest on the credit card used to secure the reservation.'],
        ['Parties of 9 or more guests', 'You must call Nonna’s Ristorante 48 hours in advance of your reservation to cancel your reservation or decrease the size of your party to avoid a cancellation fee of $35 per guest on the credit card used to secure the reservation. Note that parties of 16 or more may require a deposit.'],
        ['Holiday reservations', 'You must call Nonna’s Ristorante 72 hours in advance of your holiday reservation to cancel or decrease the size of your party to avoid a cancellation fee of $60 per person on the credit card used to secure the reservation.'],
        ['Ticketed or prepaid event reservations', 'You must call Nonna’s Ristorante 72 hours in advance of your prepaid event reservation with any questions regarding your reservation. Ticketed events such as wine dinners are nonrefundable, but you may gift or resell your purchased tickets.']
      ]
    },
    faqs: [
      ['How do I reserve a table?', 'Book online through OpenTable, or call 850-842-2604. For same-day reservations, please call. A valid credit card authorization is required to secure all reservations.'],
      ['When are you open?', 'Dinner is served 4 – 9:30pm daily. Hours are seasonal, and off-season nightly hours vary, so orders must be placed by 8:15pm.'],
      ['Is parking free?', 'Nonna’s Ristorante guests receive full parking validation with purchase. The spots in front of the restaurant, or to the east on the north side of the Emerald Grande, are the most convenient.'],
      ['What is the dress code?', 'Resort casual.'],
      ['Can you seat a large party?', 'Yes. Parties of 8 or more may be subject to auto-gratuity at management discretion, parties over 6 cannot be booked between 6:30 and 7:30pm, and parties of 16 or more may require a deposit. Availability for larger parties may be impacted by seasonality.'],
      ['Is Happy Hour available in the dining room?', 'Happy Hour runs 4 – 6pm nightly on the Bar & Deck. Happy Hour specials and prices are not available in the dining room.'],
      ['Is there a fee for paying by card?', 'Menu prices are cash payments; credit card payments add a 3% convenience fee.'],
      ['Can I order takeout or delivery?', 'Yes. Place your order online for delivery and takeout from 4 – 9pm, use the Nonna’s Ristorante app, or find us on DoorDash and Uber Eats. Room service is exclusive to the Emerald Grande hotel.'],
      ['Are wine dinner tickets refundable?', 'Ticketed events such as wine dinners are nonrefundable, but you may gift or resell your purchased tickets.']
    ]
  };

  /* ---------- MENUS ---------- */
  var NOTES = [
    'Non-Seed Oils used on all Sautéed and Roasted Foods • Beef Tallow used for Fried Foods',
    'Happy Hour Specials and Prices are not available in the Dining Room',
    '*Consumption of Raw or Undercooked Food May Pose a Health Risk',
    'Menu prices are cash payments; credit card payments add 3% convenience fee.'
  ];
  var menus = [
    { id: 'dinner', name: 'Dinner Menu', kind: 'dinner', status: 'active', publishAt: '', expireAt: '', source: 'Dinner menu dated 10/22/26',
      intro: 'Focaccia is our complimentary meal starter. Additional servings may incur a charge.', notes: NOTES,
      sections: [
        { id: 'antipasta', name: 'Antipasta' },
        { id: 'insalata', name: 'Insalata' },
        { id: 'pizza', name: 'Pizza', sub: '10 Inch Hand Tossed, Ultra-Thin (Pizza Romana-Tonda)', foot: 'Additional Toppings 3. (each): Garlic Mushrooms • Caramelized Onions • Roasted Sweet Peppers • Fresh Jalapeno • Ricotta • Whipped Romano Cream' },
        { id: 'primi', name: 'Primi', sub: 'Stuffed Pastas made daily in house', foot: 'Add Shrimp 9. Add Chicken 8.' },
        { id: 'secondo', name: 'Secondo', sub: 'Add Side Spaghetti Pomodoro or Alfredo to Entrée 6.' },
        { id: 'contorni', name: 'Contorni' },
        { id: 'dolce', name: 'Dolce' }
      ] },
    { id: 'bar', name: 'Bar Menu', kind: 'bar', status: 'active', publishAt: '', expireAt: '', source: 'Bar menu pages dated 10/06/26 and 08/13/26',
      intro: 'Happy Hour in the Bar, 4 – 6pm: up to 50% off.', notes: ['Menu prices are cash payments; credit card payments add 3% convenience fee.'],
      sections: [
        { id: 'g-sparkling', name: 'Sparkling and Champagne', group: 'By the glass', sub: 'Splits, 187ml', wine: true },
        { id: 'g-white', name: 'White Wine', group: 'By the glass', wine: true },
        { id: 'g-rose', name: 'Rosé Wine', group: 'By the glass', wine: true },
        { id: 'g-red', name: 'Red Wine', group: 'By the glass', wine: true },
        { id: 'c-hand', name: 'Handcrafted Cocktails', group: 'Cocktails' },
        { id: 'c-martini', name: 'Specialty Martinis', group: 'Cocktails' },
        { id: 'c-spritz', name: 'Mimosas & Spritzes', group: 'Cocktails' },
        { id: 'c-frozen', name: 'Frozen Drinks', group: 'Cocktails' },
        { id: 'c-mock', name: 'Mocktails', group: 'Cocktails' },
        { id: 'beer', name: 'Beers', group: 'Beer & spirits' },
        { id: 'spirits', name: 'Spirits', group: 'Beer & spirits', list: true },
        { id: 'bev', name: 'Beverages', group: 'Coffee & soft drinks' },
        { id: 'coffee', name: 'Coffees', group: 'Coffee & soft drinks' }
      ] },
    { id: 'winelist', name: 'Wine List by the Bottle', kind: 'wine', status: 'active', publishAt: '', expireAt: '', source: 'Wine list page dated 09/17/26',
      intro: '', notes: ['Menu prices are cash payments; credit card payments add 3% convenience fee.'],
      sections: [
        { id: 'b-sparkling', name: 'Sparkling and Champagne', group: 'By the bottle', wine: true },
        { id: 'b-white', name: 'White Wine', group: 'By the bottle', wine: true },
        { id: 'b-red', name: 'Red Wine', group: 'By the bottle', wine: true }
      ] },
    { id: 'early', name: 'Early Dinner', kind: 'special', status: 'active', publishAt: '', expireAt: '', source: 'Early Dinner page',
      when: '4 – 6pm, Sunday – Thursday', price: 19.95,
      intro: 'Enjoy a full dinner of Nonna’s delicious dishes at a hearty 40% discount, full parking validation with purchase, and complimentary Destin waterfront sunset views.', notes: [],
      sections: [
        { id: 'e-first', name: 'First course', sub: 'Select soup or salad' },
        { id: 'e-main', name: 'Main course', sub: 'Choose from our 4 most popular pastas' }
      ] },
    { id: 'happy', name: 'Happy Hour', kind: 'special', status: 'active', publishAt: '', expireAt: '', source: 'Happy Hour page',
      when: '4 – 6pm nightly, on the Bar & Deck overlooking the Destin Harbor',
      intro: 'Authentic Italian hand-made pizzas and discounted drinks, affordable sunset dining in Destin never tasted so good.', notes: ['Happy Hour Specials and Prices are not available in the Dining Room'],
      sections: [{ id: 'h-deals', name: 'The specials', plain: true }] },
    { id: 'boat', name: 'Holiday on the Harbor Dinner', kind: 'special', status: 'scheduled', publishAt: '2026-11-20', expireAt: '2026-12-20', source: 'Holiday on the Harbor dinner menu, December 20, 2026', event: 'boat-parade',
      when: 'December 20, 2026', intro: 'Focaccia is our complimentary meal starter. Additional servings may incur a charge.', notes: NOTES.concat(['Items subject to change based on market availability.']),
      sections: [
        { id: 'bp-1', name: 'First course', sub: 'Select one' }, { id: 'bp-2', name: 'Second course', sub: 'Select one' }, { id: 'bp-3', name: 'Dessert course', sub: 'Select one' }
      ] },
    { id: 'nye', name: 'New Year’s Eve Dinner', kind: 'special', status: 'scheduled', publishAt: '2026-11-20', expireAt: '2026-12-31', source: 'New Year’s Eve dinner menu, December 31, 2026', event: 'nye',
      when: 'December 31, 2026', intro: 'Focaccia is our complimentary meal starter. Additional servings may incur a charge.', notes: NOTES.concat(['Seasonal Holiday Chef Features not depicted and subject to change. All items subject to change based on market availability.']),
      sections: [
        { id: 'ny-1', name: 'First course', sub: 'Select one' }, { id: 'ny-2', name: 'Second course', sub: 'Select one' },
        { id: 'ny-3', name: 'Third course', sub: 'Select one' }, { id: 'ny-4', name: 'Dessert course', sub: 'Select one' }
      ] },
    { id: 'lunch', name: 'Summer Lunch Menu', kind: 'special', status: 'archived', publishAt: '2026-05-26', expireAt: '', source: 'Summer lunch menu dated 05/26/26, no longer shown on the current site',
      when: 'Summer 2026', intro: '', notes: NOTES,
      sections: [
        { id: 'l-soup', name: 'Soup' }, { id: 'l-salad', name: 'Salad', foot: 'Add Grilled Chicken 8.' }, { id: 'l-pasta', name: 'Pastas', foot: 'Add Grilled Chicken 8.' },
        { id: 'l-sand', name: 'Sandwiches' }, { id: 'l-pizza', name: 'Pizzas', sub: 'Hand Tossed, Ultra-Thin (Pizza Romana-Tonda)', foot: 'Additional Toppings 3. (each): Garlic Mushrooms, Caramelized Onions, Roasted Sweet Peppers, Fresh Jalapeno, Ricotta, Whipped Romano Cream' },
        { id: 'l-dolce', name: 'Desserts' }
      ] }
  ];

  var items = []; var n = 0;
  function add(menu, sec, name, desc, price, x) {
    var it = { id: 'i' + (++n), menu: menu, sec: sec, name: name, desc: desc || '', price: price == null ? null : price,
      it: '', photo: '', popular: false, chef: false, seasonal: false, diet: [], avail: true, hidden: false, order: n, opts: [], wine: null };
    if (x) for (var k in x) it[k] = x[k];
    items.push(it); return it;
  }
  // ---- Dinner
  add('dinner', 'antipasta', 'Beef Carpaccio', 'Arugula, Olive Oil, Lemon, Pecorino, Black Pepper', 15);
  add('dinner', 'antipasta', 'Vignone (Nonna) Meatballs', 'Sunday Gravy, Romano Whipped Cream, Basil', 14, { it: 'Polpette della Nonna', photo: 'd-polpette', feature: true });
  add('dinner', 'antipasta', 'Shrimp, Sauté', 'Spicy-Red-Garlic Butter, White Wine and Lemon', 16);
  add('dinner', 'antipasta', 'Crispy Fried Calamari', 'Shrimp, Seasonal Zucchini (shareable plate, serves 3-4)', 26);
  add('dinner', 'antipasta', 'Tuscan White Bean Soup with Ham', '', 10);
  add('dinner', 'insalata', 'Caesar Salad', 'Romaine Hearts, Eggplant Croutons, Classic Dressing', 9);
  add('dinner', 'insalata', 'Local Fresh Greens', 'Arugula, Tomato, Cucumber, Red Onion, Carrot, Balsamic Vinaigrette', 8);
  add('dinner', 'insalata', 'Burrata Mozzarella', 'Pear, Pistachio, Olive Oil and Balsamic Fig Glaze', 15);
  add('dinner', 'pizza', 'Tre Formaggi Bianco', 'Three Cheese White – White Sauce, Fontina, Mozzarella, Pecorino', 17);
  add('dinner', 'pizza', 'Napoletana', 'Our Margherita, Nonna’s Pizza Sauce, Mozzarella, Pecorino, Basil', 17, { photo: 'd-pizza-napoletana', feature: true });
  add('dinner', 'pizza', 'Salame Piccante', 'Pepperoni – Nonna’s Pizza Sauce, Mozzarella, Pepperoni, Pecorino', 17, { photo: 'd-pizza-salame' });
  add('dinner', 'pizza', 'Bolognese', 'Meat & Sausage – Bolognese Sauce, Mozzarella, Fontina, Pecorino', 18, { photo: 'd-pizza-bolognese' });
  add('dinner', 'pizza', 'Pollo al Barbecue', 'Pulled BBQ Chicken, Spicy or Regular Kinder’s BBQ Sauce, Caramelized Onions, Fontina, Mozzarella, Green Onions', 18, { photo: 'd-pizza-pollo' });
  add('dinner', 'pizza', 'Verdura', 'Vegetable Pizza, Nonna’s Pizza Sauce, Grilled Eggplant, Zucchini, Roasted Peppers, Mushrooms, Mozzarella, Pecorino, Basil', 18, { photo: 'd-pizza-verdura' });
  add('dinner', 'primi', 'Spinach Lasagna', 'Bolognese, Bechamel Sauces, Pecorino Romano, Burrata', 25);
  add('dinner', 'primi', 'Ricotta Ravioli', 'Spicy “John Travolta” Sauce, Pepperoni, Pecorino', 24);
  add('dinner', 'primi', 'Manicotti Vignone', 'Ricotta Cheese Stuffed Pasta Crepes, House-made Meatball, Sunday Red Gravy', 26);
  add('dinner', 'primi', 'Linguine Vongole', 'White or Rossa, Baby Clams, Garlic, White Wine', 29, { it: 'Linguine alle Vongole', photo: 'd-vongole', feature: true });
  add('dinner', 'primi', 'Spaghetti Pomodoro', 'San Marzano Tomato, Olive Oil, Basil', 24, { it: 'Spaghetti al Pomodoro', photo: 'd-pomodoro', popular: true });
  add('dinner', 'primi', 'Spaghetti, Lemon Cream', 'Crispy Zucchini, Romano', 24, { it: 'Pasta al Limone con Zucchini Croccanti', photo: 'd-limone' });
  add('dinner', 'primi', 'Rigatoni Cacio e Pepe', 'Tube Shaped Pasta, Mushroom, Cheese and Pepper', 25, { popular: true, photo: 'd-rigatoni' });
  add('dinner', 'primi', 'Tagliatelle', 'Large Ribbon Pasta, Rich Bolognese Sauce, Pecorino', 26, { it: 'Tagliatelle al Ragù', photo: 'd-tagliatelle', popular: true, feature: true });
  add('dinner', 'primi', 'Fettuccine Alfredo', 'Ribbon Pasta, Cream, Pecorino', 25, { popular: true, photo: 'd-alfredo' });
  add('dinner', 'primi', 'Fettuccine Carbonara', 'Ribbon Pasta, Cream, Pancetta, Pecorino', 26, { photo: 'd-carbonara' });
  add('dinner', 'secondo', 'Snapper Al Limone e Capperi', 'Pan Seared Local Snapper, Tomatoes, Capers, Arugula, Garlic Lemon Butter Sauce', 32);
  add('dinner', 'secondo', 'Veal Scallopini Piccata', 'Thinly Sliced, Roasted Fingerling Potatoes, Lemon Sauce (capers upon request)', 32);
  add('dinner', 'secondo', 'Veal Marsala', 'Thinly Sliced, Roasted Fingerling Potatoes, Marsala Mushroom Sauce', 29);
  add('dinner', 'secondo', 'Chicken Piccata', 'Lemon Butter Sauce, Pasta Alfredo (capers upon request)', 25);
  add('dinner', 'secondo', 'Veal Chop', 'Pounded, Crispy Breadcrumbs, Lemon, Arugula, Grape Tomatoes', 42);
  add('dinner', 'secondo', 'Beef Osso Bucca', 'Crispy Fingerling Smashed Potatoes, Natural Red Wine Reduction, White Bean, Rosemary', 38, { photo: 'd-ossobuco', feature: true });
  add('dinner', 'contorni', 'Meatballs', 'Sunday Gravy', 12);
  add('dinner', 'contorni', 'Potatoes, Roasted', '', 6, { it: 'Patate Arrosto', photo: 'd-potatoes' });
  add('dinner', 'contorni', 'Crispy Fried Zucchini', '', 6);
  add('dinner', 'dolce', 'Flourless Chocolate Tart', 'Chocolate Semi Freddo', 9);
  add('dinner', 'dolce', 'Tiramisu', 'Lady Fingers, Espresso, Mascarpone Cream, Cocoa', 9, { photo: 'd-tiramisu', feature: true });
  add('dinner', 'dolce', 'Corleone', 'Vanilla Bean Gelato Ball, Rolled in White & Dark Chocolate, Almonds, Pecans, Cinnamon, Nutmeg, Topped with Natural Honey', 9, { photo: 'd-corleone' });
  add('dinner', 'dolce', 'New York Cheesecake', '(shareable plate, serves 2)', 18);
  add('dinner', 'dolce', 'Gelato or Sorbet', 'Today’s Selections', 9);
  add('dinner', 'dolce', 'Limoncello Cream', '', 10);
  add('dinner', 'dolce', 'Affogato', 'Vanilla Gelato, Espresso', 9, { opts: [{ label: 'Add Bailey’s Irish Cream', price: 5 }] });

  // ---- Bar: wines by the glass
  function wine(menu, sec, name, w) {
    return add(menu, sec, name, w.blend || '', null, { wine: {
      type: w.type, region: w.region || '', country: w.country || '', grape: w.grape || '', vintage: w.vintage || '', size: w.size || '',
      glass: w.glass == null ? null : w.glass, hh: w.hh == null ? null : w.hh, bottle: w.bottle == null ? null : w.bottle, bin: w.bin || '', pairing: '' } });
  }
  wine('bar', 'g-sparkling', 'Poggio Costa Prosecco Brut DOC', { type: 'Sparkling', region: 'Veneto', country: 'Italy', grape: 'Prosecco', vintage: 'NV', size: '187ml', glass: 13, hh: 8 });
  wine('bar', 'g-sparkling', 'Ca’ Furlan ‘Cuvée Mariana’ Prosecco Rosé', { type: 'Sparkling', region: 'Veneto', country: 'Italy', grape: 'Prosecco', vintage: 'NV', size: '187ml', glass: 13, hh: 8 });
  wine('bar', 'g-sparkling', 'Les Allies Brut', { type: 'Sparkling', region: 'Côte d’Or, Burgundy', country: 'France', vintage: 'NV', size: '187ml', glass: 14, hh: 8 });
  wine('bar', 'g-white', 'Giuliano Rosati Pinot Grigio', { type: 'White', region: 'Friuli', country: 'Italy', grape: 'Pinot Grigio', vintage: '2025', glass: 13, hh: 6.5, bottle: 48 });
  wine('bar', 'g-white', 'Mastroberardino Falanghina del Sannio', { type: 'White', region: 'Campania', country: 'Italy', grape: 'Falanghina', vintage: '2024', glass: 13, hh: 6.5, bottle: 48 });
  wine('bar', 'g-white', 'Tenuta Antonini Trebbiano d’Abruzzo', { type: 'White', region: 'Abruzzo', country: 'Italy', grape: 'Trebbiano', vintage: '2024', glass: 14, hh: 7, bottle: 52 });
  wine('bar', 'g-white', 'Il Palazzo, Vermentino', { type: 'White', region: 'Toscana', country: 'Italy', grape: 'Vermentino', vintage: '2025', glass: 13, hh: 6.5, bottle: 56 });
  wine('bar', 'g-white', 'Michele Chiarlo Nivole Moscato d’Asti', { type: 'White', region: 'Piedmont', country: 'Italy', grape: 'Moscato', vintage: '2025', glass: 13, hh: 6.5, bottle: 48 });
  wine('bar', 'g-white', 'Sonoma-Cutrer Chardonnay', { type: 'White', region: 'Sonoma, California', country: 'United States', grape: 'Chardonnay', vintage: '2024', glass: 13, hh: 6.5, bottle: 48 });
  wine('bar', 'g-white', 'Toi Toi Sauvignon Blanc', { type: 'White', region: 'Marlborough', country: 'New Zealand', grape: 'Sauvignon Blanc', vintage: '2025', glass: 13, hh: 6.5, bottle: 48 });
  wine('bar', 'g-rose', 'Poggio del Moro ‘Galio’ Rosato', { type: 'Rosé', region: 'Toscana', country: 'Italy', vintage: '2025', glass: 14, hh: 7, bottle: 52 });
  wine('bar', 'g-red', 'Nozzole, Chianti Riserva', { type: 'Red', region: 'Toscana', country: 'Italy', vintage: '2022', glass: 17, hh: 8.5, bottle: 64 });
  wine('bar', 'g-red', 'Insoglio', { type: 'Red', region: 'Toscana', country: 'Italy', vintage: '2023', blend: 'Syrah/Merlot/Cabernet Franc/Cabernet Sauvignon/Petite Verdot', grape: 'Syrah', glass: 18, hh: 9, bottle: 68 });
  wine('bar', 'g-red', 'Luccarelli Primitivo', { type: 'Red', region: 'Puglia', country: 'Italy', grape: 'Primitivo', vintage: '2024', glass: 14, hh: 7, bottle: 52 });
  wine('bar', 'g-red', 'Cembra Schiava', { type: 'Red', region: 'Trentino', country: 'Italy', grape: 'Schiava', vintage: '2024', glass: 12, hh: 6, bottle: 44 });
  wine('bar', 'g-red', 'Tenuta Antonini ‘P.121’ Montepulciano d’Abruzzo', { type: 'Red', region: 'Abruzzo', country: 'Italy', grape: 'Montepulciano', vintage: '2022', glass: 15, hh: 7.5, bottle: 56 });
  wine('bar', 'g-red', 'Fattoria Le Pupille, Morellino di Scansano', { type: 'Red', region: 'Toscana', country: 'Italy', vintage: '2023', blend: 'Sangiovese/Alicante/Ciliegiolo', grape: 'Sangiovese', glass: 15, hh: 7.5, bottle: 56 });
  wine('bar', 'g-red', 'Icario Vino Nobile di Montepulciano DOCG', { type: 'Red', region: 'Toscana', country: 'Italy', vintage: '2021', glass: 19, hh: 9.5, bottle: 72 });
  wine('bar', 'g-red', 'Guado al Melo ‘Rute’ Bolgheri Rosso', { type: 'Red', region: 'Toscana', country: 'Italy', vintage: '2022', glass: 20, hh: 10, bottle: 76 });
  wine('bar', 'g-red', 'Broadley, Pinot Noir', { type: 'Red', region: 'Willamette Valley, Oregon', country: 'United States', grape: 'Pinot Noir', vintage: '2024', glass: 18, hh: 9, bottle: 68 });
  wine('bar', 'g-red', '75 Feliz Creek, Cabernet Sauvignon', { type: 'Red', region: 'Mendocino, California', country: 'United States', grape: 'Cabernet Sauvignon', vintage: '2023', glass: 19, hh: 9.5, bottle: 72 });
  // ---- Bar: cocktails
  add('bar', 'c-hand', 'Grilled Pineapple Margatini', 'Pocho Fino Grilled Pineapple Tequila, Fresh Lime Juice, Agave, Cointreau, Tajin Rim', 16);
  add('bar', 'c-hand', 'Old Fashioned Banana Bread', 'Four Roses Bourbon, Oleo Saccharum Syrup, Chocolate Bitters, Banana Chip', 16);
  add('bar', 'c-hand', 'Nonna’s Old Fashioned', 'Four Roses Bourbon, Simple Syrup, Bitters', 14);
  add('bar', 'c-hand', 'New Old Fashioned', 'Michter’s Rye, Foro Amaro, Simple Syrup, Dual Bitters', 14);
  add('bar', 'c-hand', 'Classic Manhattan', 'Michter’s Rye, Sweet Vermouth, Bitters', 14);
  add('bar', 'c-martini', 'Nonna’s Standard Martini', 'Three Olives Vodka or Bombay Gin, served with Olives or a Lemon Twist', 15);
  add('bar', 'c-martini', 'Pearflower Martini', 'Three Olives Vodka, Elderflower Liqueur, Fresh Citrus Juices, Mint, Splash of Prosecco', 15);
  add('bar', 'c-martini', 'Cosmopolitan', 'Three Olives Vodka, Triple Sec, Simple Syrup, Lime and Cranberry Juice', 15);
  add('bar', 'c-martini', 'Lemondrop', 'Three Olives Vodka, Lemon Juice, Simple Syrup, Sugar Rim', 15);
  add('bar', 'c-martini', 'Espresso Martini', 'Three Olives Vodka, Lavazza Espresso, Bailey’s Irish Cream, Kahlúa Liqueur', 15);
  add('bar', 'c-martini', 'Chocolate Martini', 'Three Olives Vodka, Dorda Double Chocolate Liqueur, Splash of Cream', 15);
  add('bar', 'c-spritz', 'Aperol Spritz', 'Aperol, Club Soda, Orange Wedge, French Sparkling', 14);
  add('bar', 'c-spritz', 'Hugo Spritz', 'Elderflower Liqueur, Club Soda, Mint Leaf, French Sparkling', 14);
  add('bar', 'c-spritz', 'Limoncello Spritz', 'Limoncello, Club Soda, Orange Wedge, French Sparkling', 14);
  add('bar', 'c-spritz', 'Mimosa', 'Orange Juice, Prosecco or French Sparkling Split', 13);
  add('bar', 'c-spritz', 'Bellini', 'Peach Purée, Prosecco or French Sparkling Split', 13);
  add('bar', 'c-spritz', 'Poinsettia', 'Cranberry Juice, Prosecco or French Sparkling Split', 13);
  add('bar', 'c-frozen', 'Limoncello Freeze', '', 12);
  add('bar', 'c-frozen', 'Bushwacker', '', 16);
  add('bar', 'c-mock', 'Copacabana', '', 12);
  add('bar', 'c-mock', 'Pear Flower Mocktini', '', 12);
  add('bar', 'c-mock', 'Mintberry Lemonade', '', 12);
  add('bar', 'c-mock', 'Mocktail Mule', '', 12);
  [['Peroni Nastro Azzurro Lager', ''], ['Birra Moretti ‘L’Autentica’', 'Italian Lager'], ['Stella Artois', 'Belgian Pilsner'], ['Michelob Ultra', ''], ['Peroni Nastro Azzurro 0.0%', ''],
   ['Oyster City Tates Helles', 'German Style Lager'], ['Founders ‘All Day’ IPA', ''], ['Oyster City ‘Apalach’ IPA', '']].forEach(function (b) { add('bar', 'beer', b[0], b[1], 6); });
  [['Cordials', 'Aperol, Bailey’s Irish Cream, Campari, Disaronno Amaretto, Double Dorda Chocolate, Foro Amaro, Frangelico, Grand Marnier, Kahlúa, Lillet, Limoncello, Sambuca, St. Elderflower, St. Elder Hazelnut'],
   ['Vodkas', 'Chopin, Grey Goose, Three Olives, Tito’s'], ['Gins', 'Bombay, Hendrick’s, Monkey 47'],
   ['Rums', 'Wicked Dolphin Crystal, Wicked Dolphin Dark, Wicked Dolphin Spiced, Wicked Dolphin Coconut'],
   ['Tequilas', 'Campo Bravo Plata, Don Julio Reposado, Lalo Blanco'], ['Ryes', 'Michter’s Rye, Bulleit Rye'],
   ['Bourbons', 'Basil Hayden, Buffalo Trace, Four Roses'], ['Whiskey', 'Crown Royal, Jack Daniels Old No. 07, Jameson Irish Whiskey'],
   ['Scotch', 'Balvenie 12 Yr Doublewood, Chivas Regal 12 Yr, Johnny Walker Red, Dewar’s White Label']].forEach(function (s) { add('bar', 'spirits', s[0], s[1], null); });
  [['San Pellegrino Limonata', 7], ['San Pellegrino Aranciata', 7], ['Coca Cola, Diet Coke, Sprite', 5], ['Iced Tea', 5, 'Sweetened or Unsweetened'], ['Lemonade', 5], ['Ginger Ale', 5], ['Shirley Temple', 6], ['Roy Rogers', 6]]
    .forEach(function (b) { add('bar', 'bev', b[0], b[2] || '', b[1]); });
  [['Lavazza Espresso', 5], ['Lavazza Cappuccino', 7], ['Lavazza Latte', 7], ['Lavazza Americano', 6]].forEach(function (b) { add('bar', 'coffee', b[0], 'Regular or Decaf', b[1]); });
  add('bar', 'coffee', 'Hot Tea', '', 5);
  // ---- Wine list by the bottle
  var IT = 'Italy', US = 'United States', FR = 'France', NZ = 'New Zealand';
  [['b-sparkling', '40', 'Nino Franco Rustico Prosecco Superiore', 'Sparkling', 'Valdobbiadene', IT, 'Prosecco', 'NV', 57],
   ['b-sparkling', '51', 'Schramsberg, Brut Rosé', 'Sparkling', 'Napa Valley, California', US, '', 'NV', 85],
   ['b-sparkling', '47', 'Taittinger, Brut La Française', 'Sparkling', 'Champagne', FR, '', 'NV', 115],
   ['b-white', '10', 'Jermann, Pinot Grigio', 'White', 'Venezia Giulia', IT, 'Pinot Grigio', '2025', 42],
   ['b-white', '11', 'Vie di Romans ‘Dessimis’ Pinot Grigio', 'White', 'Friuli Isonzo', IT, 'Pinot Grigio', '2023', 85],
   ['b-white', '34', 'Il Palazzo Vermentino', 'White', 'Toscana', IT, 'Vermentino', '2025', 45],
   ['b-white', '35', 'Alta Mora Etna Bianco', 'White', 'Sicilia', IT, '', '2024', 65],
   ['b-white', '15', 'Peregrine, Sauvignon Blanc', 'White', 'Central Otago', NZ, 'Sauvignon Blanc', '2024', 56],
   ['b-white', '16', 'Krutz ‘Beckstoffer Melrose Vineyard’ Sauvignon Blanc', 'White', 'Napa, California', US, 'Sauvignon Blanc', '2023', 105],
   ['b-white', '31', 'Krutz ‘Soberanes Vineyard’ Chardonnay', 'White', 'Santa Lucia Highlands, California', US, 'Chardonnay', '2023', 110],
   ['b-white', '32', 'Thompson ‘Bacigalupi’, Chardonnay', 'White', 'Sonoma, California', US, 'Chardonnay', '2021', 110],
   ['b-white', '33', 'Domaine Della ‘Ritchie Vineyard’, Chardonnay', 'White', 'Sonoma, California', US, 'Chardonnay', '2023', 155],
   ['b-white', '02', 'Domaine Della Rosé of Pinot Noir', 'Rosé', 'Russian River Valley, California', US, 'Pinot Noir', '2024', 65],
   ['b-white', '01', 'Chateau Minuty, Rosé et Or', 'Rosé', 'Provence', FR, '', '2024', 67],
   ['b-red', '402', 'Venturini, Amarone della Valpolicella Classico', 'Red', 'Veneto', IT, '', '2021', 110],
   ['b-red', '403', 'Marchese Antinori, Chianti Classico Riserva', 'Red', 'Toscana', IT, '', '2022', 110],
   ['b-red', '404', 'G.D. Vajra Barolo Albe', 'Red', 'Piedmont', IT, '', '2021', 75],
   ['b-red', '405', 'Poggio Antico, Brunello di Montalcino ‘Riserva’', 'Red', 'Toscana', IT, '', '2015', 215],
   ['b-red', '406', 'Zenato Ripassa', 'Red', 'Veneto', IT, '', '2021', 65],
   ['b-red', '407', 'Poggio Del Moro Rosso', 'Red', 'Toscana', IT, '', '2020', 57],
   ['b-red', '408', 'Tenuta di Sesta Brunello di Montalcino', 'Red', 'Toscana', IT, '', '2019', 90],
   ['b-red', '409', 'Fattoria Le Pupille ‘Saffredi’ Rosso', 'Red', 'Toscana', IT, 'Cabernet Sauvignon', '2022', 195, 'Cabernet Sauvignon/Merlot/Petit Verdot'],
   ['b-red', '200', 'Thompson ‘Nonna’s Cuvee’ Pinot Noir', 'Red', 'Russian River Valley, California', US, 'Pinot Noir', '2024', 100],
   ['b-red', '201', 'Thompson, Pinot Noir', 'Red', 'Russian River Valley, California', US, 'Pinot Noir', '2018', 65],
   ['b-red', '202', 'Krutz ‘Soberanes’, Pinot Noir', 'Red', 'Santa Lucia Highlands, California', US, 'Pinot Noir', '2023', 110],
   ['b-red', '301', 'Krutz ‘Blue Label’, Cabernet Sauvignon', 'Red', 'Napa, California', US, 'Cabernet Sauvignon', '2023', 80],
   ['b-red', '203', 'Broadley ‘Jessica’, Pinot Noir', 'Red', 'Willamette Valley, Oregon', US, 'Pinot Noir', '2022', 110],
   ['b-red', '204', 'Domaine Della ‘Earl Stephens Vineyard’, Pinot Noir', 'Red', 'Russian River Valley, California', US, 'Pinot Noir', '2023', 155],
   ['b-red', '205', 'Riverain ‘Generations’ Silver Eagle Vineyard, Pinot Noir', 'Red', 'Sonoma Coast, California', US, 'Pinot Noir', '2022', 150],
   ['b-red', '306', 'Riverain, Cabernet Sauvignon', 'Red', 'Oakville, Napa, California', US, 'Cabernet Sauvignon', '2021', 300],
   ['b-red', '307', 'Riverain ‘The Reserve’', 'Red', 'Oakville, Napa, California', US, '', '2021', 425, 'Winemaker Thomas River Brown'],
   ['b-red', '302', 'Burgess, Cabernet Sauvignon', 'Red', 'Napa, California', US, 'Cabernet Sauvignon', '2018', 85],
   ['b-red', '303', 'Louis M. Martini ‘The Gryphon’', 'Red', 'Napa, California', US, '', '2021', 110],
   ['b-red', '401', 'Pazzo ‘Call Me Crazy’, Sangiovese', 'Red', 'Napa, California', US, 'Sangiovese', '2022', 80]
  ].forEach(function (w) { wine('winelist', w[0], w[2], { bin: w[1], type: w[3], region: w[4], country: w[5], grape: w[6], vintage: w[7], bottle: w[8], blend: w[9] || '' }); });

  // ---- Early dinner / happy hour
  add('early', 'e-first', 'Soup or salad', '', null);
  add('early', 'e-main', 'Fettuccine Alfredo', '', null, { photo: 'd-alfredo' });
  add('early', 'e-main', 'Spaghetti Pomodoro', '', null, { photo: 'd-pomodoro' });
  add('early', 'e-main', 'Bolognese Tagliatelle', '', null, { photo: 'd-tagliatelle' });
  add('early', 'e-main', 'Rigatoni Cacio e Pepe', '', null, { photo: 'd-rigatoni' });
  add('happy', 'h-deals', 'BOGO pizzas', '', null);
  add('happy', 'h-deals', '50% off wines by the glass', '', null);
  add('happy', 'h-deals', '50% off beers', '', null);
  add('happy', 'h-deals', '25% off cocktails and frozen cocktails', '', null);

  // ---- Holiday prix fixe menus
  var SOUP = ['Tuscan White Bean Soup with Ham', ''], CAESAR = ['Caesar Salad', 'Romaine Hearts, Eggplant Croutons, Classic Dressing'],
      GREENS = ['Local Fresh Greens', 'Arugula, Tomato, Cucumber, Red Onion, Carrot, Balsamic Vinaigrette'];
  var MAINS = [['Spaghetti Pomodoro', 'San Marzano Tomato, Olive Oil, Basil'], ['Rigatoni Cacio e Pepe with Chicken', 'Tube Shaped Pasta, Mushroom, Cheese and Pepper'],
    ['Tagliatelle', 'Large Ribbon Pasta, Rich Bolognese Sauce, Pecorino'], ['Fettuccine Alfredo with Chicken or Shrimp', 'Ribbon Pasta, Cream, Pecorino'],
    ['Snapper Al Limone e Capperi', 'Pan Seared Local Snapper, Tomatoes, Capers, Arugula, Garlic Lemon Butter Sauce'],
    ['Veal Marsala', 'Thinly Sliced, Roasted Fingerling Potatoes, Marsala Mushroom Sauce'], ['Chicken Piccata', 'Lemon Butter Sauce, Pasta Alfredo (capers upon request)'],
    ['Beef Osso Bucca', 'Crispy Fingerling Smashed Potatoes, Natural Red Wine Reduction, White Bean, Rosemary']];
  var SWEETS = [['Tiramisu', 'Lady Fingers, Espresso, Mascarpone Cream, Cocoa'],
    ['Corleone', 'Vanilla Bean Gelato Ball, Rolled in White & Dark Chocolate, Almonds, Pecans, Cinnamon, Nutmeg, Topped with Natural Honey'],
    ['New York Cheesecake', 'Berries and Chocolate Sauce'], ['Gelato', 'Amaretto Peach Cobbler, Italian Butter Pecan, Chocolate, Vanilla'], ['Sorbet', 'Limoncello, Raspberry, Mango']];
  function course(menu, sec, list) { list.forEach(function (d) { add(menu, sec, d[0], d[1], null); }); }
  course('boat', 'bp-1', [SOUP, CAESAR, GREENS]); course('boat', 'bp-2', MAINS); course('boat', 'bp-3', SWEETS);
  course('nye', 'ny-1', [['Beef Carpaccio', 'Arugula, Olive Oil, Lemon, Pecorino, Black Pepper'], ['Crispy Fried Calamari', 'Gulf Shrimp and Zucchini with Sunday Gravy'],
    ['Vignone Meatballs', 'Sunday Gravy, Romano Whipped Cream'], ['Gulf Shrimp, Sauté', 'Spicy Red Garlic Butter, White Wine, Lemon']]);
  course('nye', 'ny-2', [SOUP, CAESAR, GREENS]); course('nye', 'ny-3', MAINS); course('nye', 'ny-4', SWEETS);

  // ---- Summer lunch (archived)
  add('lunch', 'l-soup', 'Tuscan White Bean Soup with Ham', '', 9);
  add('lunch', 'l-salad', 'Caesar Salad', 'Romaine Hearts, Focaccia Croutons, Classic Dressing', 9);
  add('lunch', 'l-pasta', 'Rich Bolognese Sauce', 'Fettuccine, Ribbon Pasta, Pecorino', 22);
  add('lunch', 'l-pasta', 'Fettuccine Alfredo', 'Ribbon Pasta, Cream, Pecorino', 19);
  add('lunch', 'l-sand', 'Calabrian Pesto Grilled Chicken Piadina', 'Fontina Cheese, Smoked Italian Country Ham, Arugula, Served with Crispy Parmesan Smash Potatoes, Parmesan Aioli', 18);
  add('lunch', 'l-sand', 'Focaccia Meatball Sandwich', 'Vignone Meatballs, Sunday Gravy, Fontina Cheese, Served with Crispy Parmesan Smash Potatoes, Parmesan Aioli', 18);
  [['Tre Formaggi Bianco', 'Three Cheese White – White Sauce, Fontina, Mozzarella, Pecorino', 17, 24], ['Napoletana', 'Our Margherita, Nonna’s Pizza Sauce, Mozzarella, Pecorino, Basil', 17, 24],
   ['Salame Piccante', 'Pepperoni – Nonna’s Pizza Sauce, Mozzarella, Pepperoni, Pecorino', 17, 24], ['Bolognese', 'Meat & Sausage – Bolognese Sauce, Mozzarella, Fontina, Pecorino', 18, 25],
   ['Pollo al Barbecue', 'Pulled BBQ Chicken, Spicy or Regular Kinder’s BBQ Sauce, Caramelized Onions, Fontina, Mozzarella, Green Onions', 18, 25],
   ['Verdura', 'Vegetable Pizza, Nonna’s Pizza Sauce, Grilled Eggplant, Zucchini, Roasted Peppers, Mushrooms, Mozzarella, Pecorino, Basil', 18, 25]]
    .forEach(function (p) { add('lunch', 'l-pizza', p[0], p[1], null, { opts: [{ label: '10” Pizza', price: p[2] }, { label: '16” Pizza', price: p[3] }] }); });
  add('lunch', 'l-dolce', 'Flourless Chocolate Tart', 'Chocolate Semi Freddo', 9);
  add('lunch', 'l-dolce', 'Tiramisu', 'Lady Fingers, Espresso, Mascarpone Cream, Cocoa', 9);
  add('lunch', 'l-dolce', 'Corleone', 'Vanilla Bean Gelato Ball, Rolled in White & Dark Chocolate, Almonds, Pecans, Cinnamon, Nutmeg, Topped with Natural Honey', 9);
  add('lunch', 'l-dolce', 'Gelato or Sorbet', 'Today’s Selections', 8);
  add('lunch', 'l-dolce', 'Affogato', 'Vanilla Gelato, Espresso', 8, { opts: [{ label: 'Add Bailey’s Irish Cream to Affogato', price: 5 }] });

  /* ---------- EVENTS ---------- */
  var UNC = ABOUT + '/italia-uncorked/';
  var DINNER_DESC = function (r) { return 'You’re invited to a molto delizioso three course wine dinner & dessert featuring unique vintages from Italy’s ' + r + ' wine region, paired with Chef Tim Creehan’s award winning cuisine. Hosted by certified sommelier Kevin Moran and special guests.'; };
  var CLASS_DESC = function (r) { return 'Join us for an exciting and educational afternoon overlooking the Destin Harbor while exploring Italy’s ' + r + ' wine region, hosted by certified sommelier Kevin Moran. Enjoy artisanal charcuterie boards while exploring choice vintages.'; };
  var events = [
    { id: 'iu-tuscany-dinner', kind: 'wine-dinner', series: 'Italia Uncorked', region: 'Tuscany', title: 'Tuscany Wine Dinner', start: '2026-10-06T17:30', priceText: '$100 per person', image: 'w-tuscany',
      desc: DINNER_DESC('Tuscany (Toscana)'), link: UNC + 'italia-uncorked-tuscany-october/', availability: 'Tickets closed',
      courses: [['First Course', 'Il Palazzo, Vermentino, Toscana, Italy 2025', 'Prosciutto e Melone (Cantaloupe)'], ['Second Course', 'Icario, Vino Nobile di Montepulciano, Sangiovese, Toscana, Italy 2021', 'Spaghetti Pomodoro, San Marzano Tomato, Olive Oil, Basil'],
        ['Third Course', 'Guado al Melo ‘Rute’, Cabernet Sauvignon/Syrah, Bolgheri, Toscana, Italy 2022', 'Beef Osso Bucco, Crispy Fingerling Smashed Potatoes, Natural Red Wine Reduction, White Beans, Rosemary'], ['Dolce Course', '', 'Torta della Nonna']] },
    { id: 'iu-tuscany-class', kind: 'wine-class', series: 'Italia Uncorked', region: 'Tuscany', title: 'Tuscany Wine Class', start: '2026-10-17T14:00', priceText: '$25 per person', image: 'w-class',
      desc: CLASS_DESC('Tuscany (Toscana)'), link: UNC + 'italia-uncorked-tuscany-october/', availability: 'Tickets closed',
      wines: ['Il Palazzo, Vermentino, Toscana, Italy 2025', 'Poggio Del Moro, Gallio Toscana Rosato, Sangiovese, Toscana, Italy 2025', 'Fattoria le Pupille, Morellino di Scansano, Toscana, Italy 2023', 'Icario, Vino Nobile di Montepulciano, Sangiovese, Toscana, Italy 2021', 'Guado al Melo ‘Rute’, Cabernet Sauvignon/Syrah, Bolgheri, Toscana, Italy 2022', 'Brunello Di Montalcino, Tenuta Di Sesta, Toscana, Italy 2019'] },
    { id: 'iu-piedmont-dinner', kind: 'wine-dinner', series: 'Italia Uncorked', region: 'Piedmont', title: 'Piedmont Wine Dinner', start: '2026-11-03T17:30', priceText: '$100 per person', image: 'w-piedmont',
      desc: DINNER_DESC('Piedmont'), link: UNC + 'italia-uncorked-piedmont-november/', availability: 'Tickets closed',
      courses: [['First Course', 'Damilano, Langhe, Arneis, Piedmont, IT 2025', 'Burrata Mozzarella, Pear, Pistachio, Olive Oil and Balsamic Fig Glaze'], ['Second Course', 'Vietti, Barbera d’Alba, Barbera, Piedmont, IT 2023', 'Ricotta Ravioli, Spicy “John Travolta” Sauce, Pepperoni, Pecorino'],
        ['Third Course', 'Paolo Scavino, Langhe, Nebbiolo, Piedmont, IT 2024', 'Veal Scaloppine ai Funghi al Vino Rosso'], ['Dolce Course', '', 'Corleone - Vanilla Bean Gelato Ball, Rolled in White & Dark Chocolate, Almonds, Pecans, Cinnamon, Nutmeg, Topped with Natural Honey']] },
    { id: 'iu-piedmont-class', kind: 'wine-class', series: 'Italia Uncorked', region: 'Piedmont', title: 'Piedmont Wine Class', start: '2026-11-07T14:00', priceText: '$25 per person', image: 'w-class',
      desc: CLASS_DESC('Piedmont'), link: UNC + 'italia-uncorked-piedmont-november/', availability: 'Tickets closed',
      wines: ['Damilano Arneis, Piedmont, IT 2025', 'Vietti Barbera d’Alba, Piedmont, IT 2023', 'Paolo Scavino Nebbiolo Langhe, Piedmont, IT 2024', 'G.D. Vajra Barolo Albe, Piedmont, IT 2021', 'Michele Chiarlo Nivole Moscato d’Asti, Piedmont, IT 2025'] },
    { id: 'iu-lombardy-dinner', kind: 'wine-dinner', series: 'Italia Uncorked', region: 'Lombardy', title: 'Lombardy Wine Dinner', start: '2026-12-01T17:30', priceText: '$100 per person', image: 'w-lombardy',
      desc: DINNER_DESC('Lombardy'), link: UNC + 'italia-uncorked-lombardy-december/', availability: 'Tickets closed',
      courses: [['First Course', 'Monzio Compagnoni ‘Millesimato’ Brut Rosé, Franciacorta, Lombardia, IT 2012', 'Crispy Fried Calamari, Shrimp and Seasonal Zucchini'], ['Second Course', 'Cà dei Frati ‘I Frati’ Lugana, Lombardia, IT 2025', 'Saffron Risotto, Arborio Rice, Slow Simmered with Saffron and Pecorino'],
        ['Third Course', 'Nino Negri ‘Inferno’ Valtellina DOC, Lombardia, IT 2022', 'Vitello alla Milanese, Breaded Veal Chop, Fresh Arugula and Lemon'], ['Dolce Course', '', 'Stracciatella Gelato']] },
    { id: 'iu-lombardy-class', kind: 'wine-class', series: 'Italia Uncorked', region: 'Lombardy', title: 'Lombardy Wine Class', start: '2026-12-05T14:00', priceText: '$25 per person', image: 'w-class',
      desc: CLASS_DESC('Lombardy'), link: UNC + 'italia-uncorked-lombardy-december/', availability: 'Tickets closed',
      wines: ['Monzio Compagnoni ‘Millesimato’ Brut Rose, Franciacorta, Lombardia, IT 2012', 'Guido Berlucchi ’61 Extra Brut, Franciacorta, Lombardia, IT', 'Cà dei Frati ‘I Frati’ Lugana DOC, Lombardia, IT 2025', 'Nino Negri ‘Inferno’ Valtellina Superiore DOCG, Lombardia, IT 2022'] },
    { id: 'boat-parade', kind: 'holiday', title: 'Destin Boat Parade Dinner', start: '2026-12-20T16:30', priceText: '$95 per person, tax + validated parking included', image: 'vongole-harbor', menu: 'boat', featured: true,
      desc: 'Join us December 20th for Destin’s annual Holiday on the Harbor Lighted Boat Parade with the best view in town at Nonna’s Ristorante. Enjoy this joyous Christmas season event with a wonderful three course dinner featuring Chef Tim Creehan’s culinary artistry, followed by an elevated sunset viewing party from our heated deck of the parade and fireworks.',
      link: ABOUT + '/destin-holiday-on-the-harbor-boat-parade/', availability: 'Limited seating, reservations required' },
    { id: 'christmas-eve', kind: 'holiday', title: 'Christmas Eve Dinner', start: '2026-12-24T16:00', priceText: '', image: 'bar-sunset', menu: 'dinner', featured: true,
      desc: 'Join us December 24th for Christmas Eve dinner with the best view in town from our heated deck overlooking the Destin Harbor at Nonna’s Ristorante. Enjoy this very merry holiday event with a wonderful Italian dinner featuring Chef Tim Creehan’s culinary artistry set against a stunning sunset view of the Emerald Coast.',
      link: ABOUT + '/christmas/', availability: 'Limited seating, reservations required' },
    { id: 'closed-christmas', kind: 'closure', title: 'Closed on Christmas Day', start: '2026-12-25T00:00', end: '2026-12-25T23:59', desc: 'Closed on Christmas Day.', image: '', link: '' },
    { id: 'nye', kind: 'holiday', title: 'Nonna’s New Year’s Eve', start: '2026-12-31T17:15', priceText: '$125-$145 per person, tax + validated parking included', image: 'deck-sunset', menu: 'nye', featured: true,
      desc: 'You’re invited to Nonna’s New Year’s Eve Dinner December 31st with complimentary champagne and the best view in town of the Destin Fireworks Show from our heated deck overlooking the Destin Harbor at Nonna’s Ristorante. Dinner seatings at 5:15pm and 8:30pm are bound by Destin’s two scheduled firework shows at 8pm and midnight.',
      link: ABOUT + '/new-years-eve/', availability: 'Limited seating, reservations required' },
    { id: 'closed-newyear', kind: 'closure', title: 'Closed on New Year’s Day', start: '2027-01-01T00:00', end: '2027-01-01T23:59', desc: 'Closed on New Year’s Day.', image: '', link: '' },
    { id: 'iu-veneto-dinner', kind: 'wine-dinner', series: 'Italia Uncorked', region: 'Veneto', title: 'Veneto Wine Dinner', start: '2027-01-05T17:30', timeTBC: true, priceText: '', image: '',
      desc: '', link: UNC + 'italia-uncorked-veneto-january/', availability: 'Coming soon' },
    { id: 'iu-veneto-class', kind: 'wine-class', series: 'Italia Uncorked', region: 'Veneto', title: 'Veneto Wine Class', start: '2027-01-09T14:00', timeTBC: true, priceText: '', image: '', desc: '', link: UNC + 'italia-uncorked-veneto-january/', availability: 'Coming soon' },
    { id: 'iu-campania-dinner', kind: 'wine-dinner', series: 'Italia Uncorked', region: 'Campania', title: 'Campania Wine Dinner', start: '2027-02-02T17:30', timeTBC: true, priceText: '', image: '',
      desc: '', link: UNC + 'italia-uncorked-campania-february/', availability: 'Coming soon' },
    { id: 'iu-campania-class', kind: 'wine-class', series: 'Italia Uncorked', region: 'Campania', title: 'Campania Wine Class', start: '2027-02-06T14:00', timeTBC: true, priceText: '', image: '', desc: '', link: UNC + 'italia-uncorked-campania-february/', availability: 'Coming soon' },
    { id: 'iu-sicily-dinner', kind: 'wine-dinner', series: 'Italia Uncorked', region: 'Sicily', title: 'Sicily Wine Dinner', start: '2027-03-02T17:30', timeTBC: true, priceText: '', image: '',
      desc: '', link: UNC + 'italia-uncorked-sicily-march/', availability: 'Coming soon' },
    { id: 'iu-sicily-class', kind: 'wine-class', series: 'Italia Uncorked', region: 'Sicily', title: 'Sicily Wine Class', start: '2027-03-06T14:00', timeTBC: true, priceText: '', image: '', desc: '', link: UNC + 'italia-uncorked-sicily-march/', availability: 'Coming soon' }
  ];
  events.forEach(function (e) { e.visible = true; e.featured = !!e.featured; if (!e.end) e.end = ''; });

  var regions = {
    Tuscany: 'This iconic region is home to exceptional wine zones, including Chianti Classico, Bolgheri, Montalcino, and Montepulciano, each showcasing indigenous varieties such as Sangiovese and Canaiolo. Savor exquisite Brunello di Montalcino, or indulge in the refined Super Tuscans that define Tuscany’s unique character.',
    Piedmont: 'Famous for Barolo, Barbaresco, Barbera and Dolcetto reds but also respected for Arneis and Gavi’s. Nestled at the foot of the Alps, it features steep hillside vineyards and cool autumn fogs that create legendary, age-worthy red and sparkling wines.',
    Lombardy: 'Lombardy is one of Italy’s largest and most populous regions in the central north of the country. It is home to handful of popular and well-known wine styles including the bright, cherry-scented Valtellina and the high-quality sparkling wine of Franciacorta and Oltrepo Pavese Metodo Classico.',
    Veneto: 'Located in northeastern Italy stretching from the Alps to the Adriatic Sea, it produces a massive volume of both crisp whites and rich reds across 14 DOCG and 29 DOC classifications. Famous for Prosecco, Amarone, and Soave.',
    Campania: 'Campania is a prominent southern Italian wine region anchored by Naples, famous for ancient volcanic terroirs and indigenous grapes like Aglianico, Fiano, and Greco. One of the oldest regions, it features 4 DOCG and 15 DOC appellations producing structured reds and mineral-driven whites.',
    Sicily: 'Homeland of the iconic fortified Marsala, Sicily is Italy’s southernmost wine region as well as the largest island in the Mediterranean Sea. For more than 2500 years it has been a significant center of Mediterranean viniculture.'
  };

  /* ---------- DEMONSTRATION DATA (fictional) ---------- */
  var STAGES = ['New Inquiry', 'Reviewing', 'Awaiting Information', 'Proposal Prepared', 'Approved', 'Confirmed', 'Completed', 'Declined'];
  var STAFF = ['Guest Relations', 'Events Consultant', 'General Manager'];
  function inq(id, kind, type, date, guests, exp, budget, name, org, status, assignee, created, notes, extra) {
    var o = { id: id, demo: true, kind: kind, type: type, date: date, guests: guests, experience: exp, budget: budget, menuPrefs: '', requirements: '',
      name: name, org: org || '', email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com', phone: '(555) 01' + ('' + (10 + id.length * 7 + guests)).slice(-2) + '-0' + ('' + (100 + guests * 3)).slice(-3),
      contactPref: 'Email', status: status, assignee: assignee || '', followUp: '', created: created, notes: notes || [], proposal: null };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }
  var inquiries = [
    inq('q1', 'private', 'Rehearsal dinner', '2027-03-19', 42, 'Seated dinner', '$5,000 – $7,500', 'Marisol Whitaker', '', 'New Inquiry', '', '2026-12-12T15:20', [], { menuPrefs: 'Family style pastas, a pizza course for the kids', requirements: 'Two high chairs. Would love the deck at sunset if it is available.' }),
    inq('q2', 'private', 'Corporate dinner', '2027-01-22', 28, 'Seated dinner', '$3,000 – $5,000', 'Grant Okafor', 'Sample Company, Inc.', 'Reviewing', 'Events Consultant', '2026-12-10T10:05', [{ ts: '2026-12-11T09:30', by: 'Events Consultant', text: 'Asked about a private area and a projector. Checking room options.' }]),
    inq('q3', 'private', 'Anniversary', '2027-02-13', 16, 'Seated dinner', '$1,500 – $3,000', 'Delaney Brooks', '', 'Awaiting Information', 'Guest Relations', '2026-12-08T18:40', [{ ts: '2026-12-09T11:00', by: 'Guest Relations', text: 'Sent a note asking for final guest count and wine preferences.' }], { followUp: '2026-12-16' }),
    inq('q4', 'catering', 'Corporate dinner', '2027-01-15', 60, 'Catering, off site', '$5,000 – $7,500', 'Priya Raman', 'Example Realty Group', 'Proposal Prepared', 'Events Consultant', '2026-12-04T13:15', [{ ts: '2026-12-07T16:20', by: 'Events Consultant', text: 'Demonstration proposal drafted. Waiting on review before sending.' }],
      { proposal: { ts: '2026-12-07T16:20', perGuest: 95, notes: 'Passed appetizers on arrival, two pastas, one entrée, dessert.' } }),
    inq('q5', 'private', 'Birthday', '2026-12-28', 14, 'Seated dinner', '$1,500 – $3,000', 'Theo Lindqvist', '', 'Confirmed', 'General Manager', '2026-11-28T12:00', [{ ts: '2026-12-02T10:10', by: 'General Manager', text: 'Deposit note recorded. Table for 14 in the main dining room.' }]),
    inq('q6', 'private', 'Family celebration', '2027-01-09', 22, 'Reception', '$3,000 – $5,000', 'Camila Ferreira', '', 'Approved', 'Events Consultant', '2026-12-01T09:45', []),
    inq('q7', 'catering', 'Private gathering', '2026-12-06', 35, 'Catering, off site', '$3,000 – $5,000', 'Jonah Feldman', '', 'Completed', 'Events Consultant', '2026-11-10T14:30', [{ ts: '2026-12-07T09:00', by: 'Events Consultant', text: 'Event completed. Thank-you note queued.' }]),
    inq('q8', 'private', 'Corporate dinner', '2026-12-18', 80, 'Full buyout', '$10,000 and up', 'Avery Castellanos', 'Sample Holdings', 'Declined', 'General Manager', '2026-11-20T08:15', [{ ts: '2026-11-21T12:00', by: 'General Manager', text: 'Date unavailable. Offered two alternate dates.' }])
  ];
  var demoStats = {
    note: 'Demonstration figures. Not real restaurant analytics, sales or Toast data.',
    itemViews: { i18: 412, i22: 388, i2: 351, i10: 297, i19: 268, i30: 241, i35: 205, i23: 198, i21: 176, i16: 143 },
    categoryViews: { Primi: 1840, Pizza: 1310, Antipasta: 905, Secondo: 760, Dolce: 655, Insalata: 410, Contorni: 180 },
    qr: { dinner: 624, bar: 281, wine: 137, all: 96, event: 58 },
    weekly: [
      { w: 'Nov 9', visits: 1180, menu: 720, reserve: 96 }, { w: 'Nov 16', visits: 1260, menu: 790, reserve: 104 }, { w: 'Nov 23', visits: 1490, menu: 910, reserve: 131 },
      { w: 'Nov 30', visits: 1320, menu: 840, reserve: 112 }, { w: 'Dec 7', visits: 1410, menu: 905, reserve: 126 }
    ]
  };
  var specials = [
    { id: 's1', demo: true, title: 'Gelato or Sorbet, today’s selections', desc: 'Gelato: Amaretto Peach Cobbler, Italian Butter Pecan, Chocolate, Vanilla. Sorbet: Limoncello, Raspberry, Mango.', price: 9, on: true,
      note: 'Sample entry. Flavors are taken from the restaurant’s December holiday menus.' }
  ];

  return {
    v: 3,
    biz: biz, content: content, regions: regions,
    menus: menus, items: items, events: events,
    specials: specials, inquiries: inquiries, demoStats: demoStats,
    STAGES: STAGES, STAFF: STAFF,
    DIET: ['Vegetarian', 'Vegan', 'Gluten-free', 'Dairy-free', 'Contains nuts', 'Contains shellfish']
  };
});

if (typeof NONNA_SEED !== "undefined") NONNA_SEED.sizes = {"deck-sunset":[800,1014],"vongole-harbor":[800,1062],"dining-room":[1600,1068],"dining-room-main":[1600,900],"bar-sunset":[960,540],"exterior-bar":[1200,800],"deck-day":[1200,800],"outside-deck":[1200,800],"room-damask":[1200,800],"room-wide":[1200,800],"room-day":[1200,800],"room-day2":[1200,800],"room-1":[1200,800],"wall-decor":[1200,800],"foyer":[1200,800],"venue-lighted":[1200,800],"sign":[960,480],"table-spread":[1200,960],"harborwalk":[960,480],"boat-parade":[450,237],"gift-card":[450,295],"d-meatballs":[1400,788],"d-polpette":[1000,1000],"d-vongole":[1400,933],"d-pomodoro":[1400,933],"d-limone":[1400,788],"d-tagliatelle":[1400,788],"d-carbonara":[1400,933],"d-alfredo":[225,225],"d-rigatoni":[225,225],"d-pizza-bolognese":[1400,933],"d-pizza-napoletana":[1400,933],"d-pizza-salame":[1400,933],"d-pizza-pollo":[1400,933],"d-pizza-verdura":[1400,933],"d-potatoes":[1400,788],"d-tiramisu":[1400,788],"d-corleone":[1400,788],"d-ossobuco":[450,450],"chef":[1000,1000],"chef-bw":[550,367],"chef-award":[300,408],"chef-youth":[300,408],"chef-emeril":[300,319],"chef-luca":[300,420],"chef-judge":[300,354],"chef-cochran":[300,390],"chef-kid":[300,225],"chef-youthvillage":[300,225],"chef-grant-gill":[1200,778],"c-table":[1200,800],"c-passed":[1200,702],"c-passed2":[1100,956],"c-ice":[1200,785],"w-class":[895,1200],"w-tuscany":[960,540],"w-piedmont":[960,540],"w-lombardy":[960,540]};
