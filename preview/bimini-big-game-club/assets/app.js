self.BGIMG={"hero":[1600,1200,800],"sunset":[1400,1050,700],"dusk":[1200,900,640],"sunset2":[1200,900,640],"aerial":[1400,1050,700],"aerial2":[1000,750,560],"sf-ext":[1000,650,560],"sf-deck":[1000,650,560],"sf-room":[1170,593,600],"waterfront":[1170,658,600],"sf-in":[1000,493,560],"fishfry":[1000,493,560],"fishfry2":[471,577,471],"ribs":[1000,493,560],"bbq":[1000,493,560],"tacos":[1000,750,560],"tacos2":[600,496,560],"pizza":[572,577,560],"pizza2":[1000,493,560],"lobster":[1000,750,560],"lobster2":[1000,493,560],"conchsalad":[1000,750,560],"fritters":[1000,750,560],"fishrice":[1000,750,560],"combo":[1000,750,560],"reuben":[1000,750,560],"salad":[1000,750,560],"wings":[1000,750,560],"ribsplate":[1000,750,560],"spread":[1000,493,560],"quesadilla":[538,577,538],"bartender":[1000,750,560],"server":[1000,750,560],"frozen":[600,566,560],"colada":[700,484,560],"pool":[1000,472,560],"billiards":[1000,493,560],"poolplay":[1000,750,560],"foosball":[1000,750,560],"band":[1000,750,560],"room-king":[1000,750,560],"room-queens":[1000,750,560],"suite":[1000,750,560],"cottage":[1000,750,560],"room-new":[1000,750,560],"dockwalk":[1000,750,560],"marina-wide":[1000,750,560],"marina3":[1000,750,560],"marina4":[1000,750,560],"fight":[1000,750,560],"reels":[1000,750,560],"wahoo":[1000,750,560],"bonefish":[1000,665,560],"mahi":[1000,665,560],"weigh":[1000,665,560],"flats":[1000,750,560],"hammerhead":[1000,750,560],"biminiblue":[1000,750,560],"diver":[1000,750,560],"dolphin":[500,292,500],"ray":[1000,750,560],"beachsign":[1000,665,560],"sandbar":[1000,665,560],"beach":[1000,665,560],"wedding":[1000,665,560],"wedding2":[1000,667,560],"hammock":[1000,750,560],"hammock2":[1000,650,560],"lawn":[1000,750,560],"marlinwall":[1333,750,640],"welcome":[1000,750,560],"island":[1000,750,560],"toast":[1000,750,560],"crew":[1000,750,560]};
/* Bimini Big Game Club dining concept: seed data.
   Everything marked src:'site' was read from biggameclubbimini.com (pages, menu PDFs, flyers, property map) on 2026-12-24.
   Anything marked demo:true is demonstration content for the concept and is labelled as such on screen. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BGDATA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var U = 'https://biggameclubbimini.com/wp-content/uploads/';
  var slug = function (s) { return String(s).toLowerCase().replace(/&/g, 'and').replace(/[’'“”"]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };

  var biz = {
    name: 'Bimini Big Game Club Resort & Marina', short: 'Big Game Club', town: 'Alice Town, North Bimini', country: 'The Bahamas',
    address: 'Kings Highway, Alice Town, North Bimini, Bahamas',
    phone: '242.347.3391', phoneHref: '+12423473391', tollFree: '866.826.6225', tollFreeHref: '+18668266225', email: 'info@biggameclubbimini.com',
    gps: '25° 43.34′ N · 79° 17.45′ W', lat: 25.7223, lon: -79.2908, vhf: 'VHF 16, then 9',
    site: 'https://biggameclubbimini.com/', bookStay: 'https://us01.iqwebbook.com/BBGCRM618/',
    bookSlip: 'https://dockwa.com/explore/destination/16c9dd-bimini-big-game-club-resort-marina?form=transient',
    dive: 'https://www.biminiscubacenter.com/book', flights: 'https://flytropic.com/',
    facebook: 'https://www.facebook.com/BiminiBigGameClub', instagram: 'https://www.instagram.com/bimini_big_game/',
    tax: 'All menu items are plus Gov’t VAT and 18% service charge.',
    preview: 'https://williamsdigital.io/preview/bimini-big-game-club/'
  };

  /* ---------- Venues (hours as published on the Dining page) ---------- */
  var ALL = [0, 1, 2, 3, 4, 5, 6];
  var venues = {
    seafood: {
      id: 'seafood', page: 'seafood.html', name: 'Bimini Seafood Company & Conch Bar', short: 'Bimini Seafood Co.', kind: 'Waterfront restaurant',
      where: 'Upstairs, overlooking the marina', mapId: 'seafood', logo: 'logo-seafood', img: 'sf-deck', gallery: ['sf-deck', 'sf-ext', 'conchsalad', 'sf-room', 'fritters', 'lobster', 'waterfront', 'combo', 'sf-in'],
      blurb: 'Perched over the marina and the bonefish flats beyond: casual waterfront dining, indoors or out on the deck, for breakfast, lunch and dinner.',
      hours: [
        { label: 'Breakfast', days: ALL, from: '07:30', to: '11:00' },
        { label: 'Lunch', days: ALL, from: '11:00', to: '17:00' },
        { label: 'Dinner', days: ALL, from: '17:00', to: '21:30' }
      ],
      notes: ['Reservations are not required. For groups over 6 the club suggests calling 242-347-3391.'],
      closures: [], notice: ''
    },
    hemingways: {
      id: 'hemingways', page: 'hemingways.html', name: 'Hemingway’s Poolside Rum Club', short: 'Hemingway’s', kind: 'Poolside rum bar',
      where: 'Beside the pool', mapId: 'hemingways', logo: 'logo-hemingways', img: 'bartender', gallery: ['bartender', 'frozen', 'pool', 'server', 'colada', 'billiards', 'foosball'],
      blurb: 'Raise a glass to Papa in the shade by the pool. The island’s largest selection of high-end rums from around the Caribbean, with friendly table service.',
      hours: [
        { label: 'Open', days: [1, 2], from: '13:00', to: '21:00' },
        { label: 'Open', days: [3, 4, 5, 6, 0], from: '13:00', to: '24:00' }
      ],
      notes: ['Friday: Ladies Happy Hour, 7:00 to 9:00 PM.', 'Saturday: local DJ until midnight.', 'Hours are subject to weather and seasonality.'],
      closures: [], notice: ''
    },
    pizza: {
      id: 'pizza', page: 'pizza.html', name: 'Bimini Pizza', short: 'Bimini Pizza', kind: 'Hand-made pizza, served poolside',
      where: 'Served from Hemingway’s, by the pool', mapId: 'pizza', logo: 'logo-pizza', img: 'pizza2', gallery: ['pizza2', 'pizza', 'poolplay', 'pool'],
      blurb: 'Made to order from the freshest ingredients, with the house Italian sauce. Choose your own toppings or go for a specialty pie.',
      hours: [{ label: 'Open', days: ALL, from: '12:00', to: '21:00' }],
      notes: ['Take-out is available, but must be ordered on premise.', 'Delivery is not currently offered.', 'Please allow 30 minutes: every pizza is made to order.'],
      closures: [], notice: ''
    }
  };

  /* ---------- Weekly dining lineup ---------- */
  var W = 'Weekly-Events-Winter-2026-new.pdf';
  var week = {
    mon: {
      id: 'mon', dow: 1, day: 'Monday', name: 'Crazy Crab Monday', official: 'Crazy Crab Legs Extravaganza', theme: 'crab', img: 'sunset2', art: 'crab',
      venue: 'seafood', from: '18:00', to: '21:00', timeNote: '',
      tagline: 'Crack on.',
      desc: 'Dive into the club’s crab leg specialties, served with the chef’s creamy Alfredo pasta and coleslaw, while the beer specials pour.',
      menuTitle: 'On the table', menu: [{ n: 'Crab leg specialties', d: 'Served with chef’s creamy Alfredo pasta and coleslaw', p: '' }],
      price: '', priceNote: 'Price is not published. Ask your server.',
      perks: ['Beer specials: schooner draft beer', 'Kalik and Heineken on draft'],
      entertainment: '', regularMenu: 'yes',
      src: { label: 'Crazy Crab Mondays flyer', url: U + '2026/02/crazy-crab-mondays.jpg' }
    },
    tue: {
      id: 'tue', dow: 2, day: 'Tuesday', name: 'Taco Tuesday', official: 'Taco Tuesdays', theme: 'taco', img: 'tacos', art: 'taco',
      venue: 'seafood', from: '17:00', to: '', timeNote: '5:00 PM until',
      tagline: 'Mojitos & Margarita Madness.',
      desc: 'It’s fiesta time. Fresh fish and ground steak taco plates with a specialty side of rice, rumoured to have been created by Hemingway himself. Tequila drink specials and mojitos add to the flair.',
      menuTitle: 'On the table', menu: [{ n: 'Fresh fish taco plate', d: 'With the specialty side of rice', p: '' }, { n: 'Ground steak taco plate', d: 'With the specialty side of rice', p: '' }],
      price: '', priceNote: 'Taco plate prices are not published. The regular menu is still offered.',
      perks: ['Mojitos & Margarita Madness', 'Meet the giant 16 oz drink special'],
      entertainment: 'Latin music night', regularMenu: 'yes',
      src: { label: 'Winter 2026 weekly flyer', url: U + '2026/02/' + W }
    },
    wed: {
      id: 'wed', dow: 3, day: 'Wednesday', name: 'Beach BBQ', official: 'Beach BBQ Wednesdays', theme: 'bbq', img: 'ribs', art: 'flame',
      venue: 'seafood', from: '17:00', to: '', timeNote: '5:00 PM until',
      tagline: 'Bahamas style, off the coals.',
      desc: 'Bahamas-style, authentic Bimini beach BBQ. Grill entrées come with baked potato or peas & rice, and corn on da cob.',
      menuTitle: 'From the grill', menu: [
        { n: 'Chef David’s Coal Fire Grilled Ribs', d: '', p: 36.95 }, { n: 'Authentic Bahamian BBQ Chicken', d: '', p: 29.95 },
        { n: '8oz Grilled Bimini Mahi Filet', d: '', p: 35.95 }, { n: 'Bahamian Spiny Lobster Tail', d: '', p: 46.95 },
        { n: 'Bimini’s Best Combo Platter', d: 'Choice of two: conch, snapper, ribs or chicken', p: 45.95 }
      ],
      price: 'From $29.95', priceNote: '',
      perks: ['Grill entrées served with baked potato or peas & rice, and corn on da cob'],
      entertainment: 'Live music from 6 PM with Bimini’s Bahamian band “Prime Time” (weather and season permitting)', regularMenu: 'yes',
      menuRef: 'wed-bbq', src: { label: 'Wednesday Bimini BBQ menu', url: U + '2025/12/wed-bimini-bbq-menu-dec-2025.pdf' }
    },
    thu: {
      id: 'thu', dow: 4, day: 'Thursday', name: 'Italian Night', official: 'Italian Night', theme: 'italian', img: 'pizza', art: 'pasta',
      venue: 'seafood', from: '18:00', to: '21:00', timeNote: '',
      tagline: 'Thursday nights are all about Italian.',
      desc: 'Pasta upstairs at the Seafood Company, and Pizza Pizzazz down by the pool at Bimini Pizza and Hemingway’s.',
      menuTitle: 'Tonight’s pastas', menu: [
        { n: 'Rasta Pasta Alfredo', d: 'Penne and sautéed vegetables in creamy Alfredo, topped with Parmigiano-Reggiano', p: 29.95 },
        { n: 'Bistro Chicken Parmigiana', d: 'Tender chicken breast with penne and your choice of marinara or Alfredo', p: 36.95 },
        { n: 'Seafood Lover’s Frutti di Mare', d: 'Shrimp, mussels, mahi and calamari in lemon garlic butter with penne', p: 46.95 }
      ],
      price: 'From $29.95', priceNote: '',
      perks: ['Pizza Pizzazz, 6 to 9 PM: served only at Bimini Pizza and Hemingway’s Poolside Rum Club'],
      entertainment: '', regularMenu: 'yes',
      menuRef: 'thu-italian', src: { label: 'Italian Night menu', url: U + '2025/12/Italian-Night-Thursdays-12-25.pdf' }
    },
    fri: {
      id: 'fri', dow: 5, day: 'Friday', name: 'Bimini Fish Fry', official: 'Bimini Fish Fry Fridays', theme: 'fishfry', img: 'fishfry', art: 'fish',
      venue: 'seafood', from: '18:00', to: '21:00', timeNote: '',
      tagline: 'A real Bahamian fish fry.',
      desc: 'A celebration of local food with local favourites: fried or grilled fish, Bahamian peas ’n rice and mac and cheese, rounded off with a side of coleslaw. Island-style seasoned whole fish, with Bahamian music from 6.',
      menuTitle: 'The special', menu: [
        { n: 'Bahama Fried Snapper Special', d: 'Prepared fried or grilled. Served with peas & rice, mac-n-cheese and coleslaw', p: 34.95 },
        { n: 'Genista’s Bahamian “Panny Cakes” (2)', d: '', p: 5.95 }
      ],
      price: '$34.95', priceNote: '',
      perks: ['Ladies Night with drink specials at Hemingway’s Bar', 'Ladies Happy Hour at Hemingway’s, 7 to 9 PM'],
      entertainment: 'Bahamian music every Friday night at 6 PM', regularMenu: 'no',
      menuRef: 'fri-fishfry', src: { label: 'Friday Night Fish Fry menu', url: U + '2026/03/friday-fish-fry-menu-marc-2026.pdf' }
    },
    sat: {
      id: 'sat', dow: 6, day: 'Saturday', name: 'Prime Rib Night', official: 'Prime Rib Saturdays', theme: 'primerib', img: 'sunset', art: 'coupe',
      venue: 'seafood', from: '18:00', to: '21:00', timeNote: '',
      tagline: 'Saturday is date night.',
      desc: 'Casual elegance after the fish fry. The most desirable cut of premium beef, cooked to perfection, with a lover’s music mix in the air.',
      menuTitle: 'The cuts', menu: [
        { n: 'Queen Cut, 10 oz', d: 'Stir fry garden vegetables. Choice of baked potato, chef’s smashed potatoes or french fries', p: 44.95 },
        { n: 'King Cut, 14 oz', d: 'Stir fry garden vegetables. Choice of baked potato, chef’s smashed potatoes or french fries', p: 49.95 }
      ],
      price: 'From $44.95', priceNote: '',
      perks: ['Ladies receive one free glass of champagne with the dinner prime rib special', 'Local DJ at Hemingway’s until midnight'],
      entertainment: 'Featuring the Lover’s Music Mix', regularMenu: 'yes',
      menuRef: 'sat-primerib', src: { label: 'Saturday Night menu', url: U + '2025/12/sat-prime-rib-menu-dec-2025.pdf' }
    },
    sun: {
      id: 'sun', dow: 0, day: 'Sunday', name: 'Lobster Sunday', official: 'Lobster Sundays', theme: 'lobster', img: 'lobster', art: 'lobster',
      venue: 'seafood', from: '', to: '', timeNote: 'Serving time is not published',
      tagline: 'Forever known as Lobster Sundays.',
      desc: 'A three-course dinner for lobster lovers: conch fritters, then the island’s best conch chowder or a garden salad, then an 8 oz lobster tail prepared to your liking.',
      menuTitle: 'Three courses', menu: [
        { n: 'Course one', d: 'Conch fritters with dipping sauce', p: '' },
        { n: 'Course two', d: 'Cup of Bimini’s best homemade conch chowder, or the house salad with homemade dressing', p: '' },
        { n: 'Entrée: 8 oz lobster tail', d: 'Cracked, blackened, broiled, curried or thermidor. With baked potato or peas and rice, and a fresh vegetable medley', p: '' }
      ],
      price: '', priceNote: 'Price is not published. Ask your server.',
      perks: ['Heineken draft beer, 2 for 1'],
      entertainment: '', regularMenu: 'yes',
      src: { label: 'Lobster Sundays flyer', url: U + '2026/01/Sunday-Lobster-Night.pdf' }
    }
  };
  var dayOrder = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  var byDow = { 0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat' };

  /* Date-specific changes. The New Year's Eve dinner is published by the club. */
  var exceptions = [
    {
      id: 'nye-2026', date: '2026-12-31', type: 'special', status: 'live', src: 'site',
      name: 'New Year’s Eve Dinner', tagline: 'See in 2027 on the water.', theme: 'nye', img: 'sunset', art: 'coupe', venue: 'seafood',
      from: '17:00', to: '', timeNote: 'Dinner from 5:00 PM',
      desc: 'Celebrate New Year’s Eve with dinner starting at 5:00 PM. Meet new friends, share great food and enjoy a memorable evening.',
      menuTitle: 'New Year’s Eve menu', menu: [
        { n: 'Soup or salad', d: 'A cup of creamy conch chowder with garlic bread sticks, or crab cakes over sautéed greens with Calypso aioli', p: '' },
        { n: 'Entrée', d: 'Fried grouper with Cajun cream sauce, or grilled 16 oz bone-in rib eye steak with herb butter', p: '' },
        { n: 'Sides', d: 'Garlic-roasted potatoes, and buttered asparagus or stir-fried fresh vegetables', p: '' },
        { n: 'Dessert', d: 'New York cheesecake with a milk chocolate sauce', p: '' }
      ],
      price: '$69.95++ per person', priceNote: 'Half price for children 12 & under. Reservations suggested on tables over 6.',
      perks: ['Regular menu also available'], entertainment: '', regularMenu: 'yes',
      note: 'Italian Night is not confirmed for this date.',
      srcRef: { label: 'New Year’s Eve menu', url: U + '2026/11/new-year-eve-2026-bimini.pdf' }
    }
  ];

  /* ---------- Menus ---------- */
  // item: [name, price | [[label, price], ...] | '', description, tags]
  function M(id, venue, name, o, sections) {
    return {
      id: id, venue: venue, name: name, hours: o.hours || '', note: o.note || '', pdf: o.pdf || '', pdfLabel: o.pdfLabel || 'Original menu (PDF)', group: o.group || 'Everyday', season: o.season || '',
      sections: sections.map(function (s) {
        return {
          id: id + '.' + slug(s[0]), name: s[0], note: s[1] || '', items: s[2].map(function (it) {
            var price = it[1], item = { id: id + '.' + slug(it[0]), name: it[0], desc: it[2] || '', tags: it[3] || [], img: it[4] || '' };
            if (Array.isArray(price)) item.prices = price.map(function (p) { return { label: p[0], price: p[1] }; }); else item.price = price;
            return item;
          })
        };
      })
    };
  }
  var SF = ['seafood'], LAND = ['land'], FAV = ['favourite'];
  var menus = [
    M('breakfast', 'seafood', 'Sunrise Waterfront Breakfast', { hours: 'Served 7:30 to 10:30 AM', pdf: U + '2025/12/bimini-breakfast-dec-2025.pdf', group: 'Breakfast' }, [
      ['Seaside Breakfast Platters', 'All come with choice of ham, bacon (2) or sausage link (2), and breakfast potatoes or buttered grits. Served with a fresh slice of Bimini bread toast where appropriate.', [
        ['Deckhand Ultimate Omelette, Made to Order', 15.95, 'Choice of three: onion, pepper, tomato, mushroom, ham, bacon, sausage, Swiss or American cheese. Add lobster $6.00.'],
        ['Heart Healthy Egg White Omelette', 15.95, 'Fresh vegetables sautéed to include diced onions and bell peppers, turkey bacon or turkey sausage links.', ['hearthealthy']],
        ['The Day Break', 15.95, 'Two eggs any style.'],
        ['Bimini French Toast Platter (2 piece)', 16.95, 'Authentic Bimini bread recipe. Our best seller.', FAV],
        ['Pirates Breakfast Platter', 16.95, 'Two eggs any style, plus two pancakes.']
      ]],
      ['Sunrise Breakfasts', 'The chef suggests adding a breakfast side below for a combo your way.', [
        ['Breakfast Sandwich', 14.95, 'Two eggs, fried or scrambled, topped with cheese and bacon or ham. Served with crisp lettuce and sliced tomato.'],
        ['Bimini French Toast (4 piece)', 14.95, ''],
        ['Golden Buttermilk Stack of Three Pancakes', 13.95, '']
      ]],
      ['Breakfast Sides', '', [
        ['One Large Egg or Egg Whites', 2.95, ''], ['Two Buttermilk Sand Dollar Pancakes', 9.95, ''], ['Breakfast Potatoes or Grits', 3.95, ''],
        ['Bacon (3), Sausage Links (3) or Ham Slice', 5.95, ''], ['Toasted Bagel with Cream Cheese', 5.95, ''], ['Toasted Bimini Bread, Butter, Smucker’s Jam', 2.95, '']
      ]],
      ['Beverages', '', [
        ['Coffee, Hot Tea or Sweet Tea', 3.95, 'Fresh brewed unlimited Green Mountain specialty regular or decaf coffee, hot tea selection, sweet tea.'],
        ['Juice or Milk', 4.95, 'Orange, apple, grapefruit, V-8 Fusion, milk, pineapple, cranberry or Bahama punch.'],
        ['Bimini Pure Bottle Water', 2.95, '']
      ]],
      ['Children’s Breakfast', 'Age 12 & under, dine in only please.', [
        ['Children’s Breakfast', 7.95, 'Pick one egg, or one pancake, or one French toast. With choice of bacon or sausage.', ['kids']]
      ]]
    ]),
    M('bahamian-breakfast', 'seafood', 'Authentic Bahamian Breakfast', { hours: '7:30 to 10:30 AM daily', note: 'Bimini locals’ favourites. Available for dine-in or take-out. Served with freshly baked Bimini bread toast or grits.', pdf: U + '2026/03/authentic-bahamian-breakfast-march-2026.pdf', group: 'Breakfast' }, [
      ['Bimini Locals’ Favourites', '', [
        ['Tuna Fish & Grits', 10.95, '', SF], ['Fire Engine & Grits', 11.95, ''], ['Bimini Shrimp & Grits', 21.95, '', SF],
        ['Traditional Boiled Fish', 21.95, '', SF], ['Bahamian Stew Fish', 21.95, '', SF]
      ]]
    ]),
    M('lunch-dinner', 'seafood', 'Lunch & Dinner', { hours: 'Lunch 11 AM to 5 PM · Dinner 5 to 9 PM', note: 'Lunch and dinner meals come with two sides. Feel free to add more.', pdf: U + '2025/12/conch-bar-2025-dec-26.pdf', group: 'Everyday' }, [
      ['Conch Bar Favorites', '11 AM to 9 PM', [
        ['Bahama Mama’s Chunky Conch Chowder', [['Cup, 8 oz', 12.95], ['Bowl, 12 oz', 14.95]], '', SF],
        ['Bimini’s Best Conchy Conch Fritters (6)', 14.95, 'With island remoulade sauce.', SF, 'fritters'],
        ['Cracked Conch or Cracked Breast of Chicken Appetizer', 20.95, '', SF],
        ['Authentic Conch Salad', 14.95, 'With pepper on the side.', SF, 'conchsalad']
      ]],
      ['Tingums to Share', '11 AM to 9 PM', [
        ['World Famous Spicy Island Shrimp (6)', 22.95, 'With bang bang sauce.', SF],
        ['Hot Spinach & Artichoke Dip with Tortilla Chips', 17.95, 'Served with crispy fresh fried-to-order corn chips and salsa on the side.'],
        ['Wings Over Bimini (6)', 17.95, 'Buffalo mild or hot, Jamaican jerk, sweet chili guava, BBQ or just plain skinny dippin’ naked.', LAND, 'wings'],
        ['Crunchy Mahi Mahi Fish Fingers', 21.95, 'With tartar sauce.', SF],
        ['Crispy Calamari', 19.95, 'With cocktail sauce.', SF],
        ['Classic Mussels', 19.95, 'Steamed in white wine, butter, garlic and parsley with fresh lemon.', SF],
        ['Cheese Quesadilla', [['Cheese', 16.95], ['Chicken', 21.95], ['Shrimp', 24.95], ['Lobster', 27.95]], 'Served with sour cream & salsa.', [], 'quesadilla'],
        ['Margarita’s Drunken Shrimp (6)', 22.95, 'Sautéed with tequila key lime butter, roasted garlic, onions and peppers. Served with fresh locally baked Bimini bread toast for dipping.', SF],
        ['Fire Grilled Calypso Bamboo Shrimp Skewer (6)', 22.95, 'Served with chef’s aioli sauce.', SF],
        ['Pan Seared Tuna Tataki (6 oz)', 23.95, 'Ginger, pepper & sesame crusted tuna, sliced with a bed of wakame seaweed salad. With mandarin sections, served with our wasabi aioli & soy sauce.', SF]
      ]],
      ['Chef’s Entrée Salads', '11 AM to 9 PM. Choice of Italian, ranch, blue cheese, Thousand Island, Caesar or house vinaigrette. Add chicken +$9, grilled mahi +$10, shrimp +$12, lobster +$16.', [
        ['Androsian Farmer’s Market Salad', 18.95, 'Island mixed fresh greens, tomato, shredded carrot, bell pepper, black olives with candied pecans, dried cranberries, mandarin orange sections, topped with today’s sliced boiled egg and homemade croutons.'],
        ['Traditional Caesar Salad', 17.95, 'Crisp romaine lettuce, creamy dressing, topped with Parmigiano-Reggiano cheese & croutons. Anchovies free on request.'],
        ['Contessa Shrimp Salad', 26.95, 'Citrus garlic hibachi broiled shrimp (5), served over island fresh greens, topped with croutons. Served with our chef’s citrus house vinaigrette.', SF],
        ['Sesame Seared Crusted Grilled Yellow Fin Tuna Salad', 27.95, 'Flame broiled 6 oz tuna steak, sliced thin over artesian greens, with mandarin sections & fresh boiled egg wedges. Featured with fresh seaweed salad garni and our house citrus vinaigrette.', SF]
      ]],
      ['Signature Tacos & Beach Wraps', '11 AM to 5 PM', [
        ['Classic Caesar Wrap', 15.95, 'Greens & grated cheese hand rolled in our freshly grilled wrap. Add chicken +$9, cracked conch +$9, grilled mahi +$10, shrimp +$12, lobster +$16.'],
        ['Famous Bimini Style Lobster Wrap', 29.95, 'Local island divers deliver our lobster fresh daily. (In season)', SF],
        ['Outstanding Out Island Fish Taco Platter (3)', 28.95, 'Mahi-mahi fillet marinated with island spices, your choice of grilled, blackened or fried, served with lettuce & grated cheddar cheese in authentic Mexican fire grilled soft tortillas. House coleslaw for stuffing your tacos. Served with sour cream, fresh guacamole and pico de gallo salsa.', SF, 'tacos']
      ]],
      ['Hand Held Lunch Sandwiches', '11 AM to 5 PM. Served with our native coleslaw or Boardwalk fries. Add bacon topper $2.', [
        ['Caribbean Chicken Burger', 20.95, 'Served with lettuce, tomato & onion. Guacamole & salsa on request.', LAND],
        ['Mahi Reuben', 21.95, 'The club’s top seller. Mouth watering grilled mahi-mahi marinated with island spices. On grilled Bimini bread with Swiss cheese, coleslaw & Thousand Island dressing.', ['seafood', 'favourite']],
        ['The Original Famous Philly Cheesesteak', 21.95, 'Layer upon layer of wafer thin steak, grilled with sautéed onions and green peppers. Smothered with cheese, served on a soft Italian steak roll.', LAND],
        ['BFCB “Bimini Fresh Catch Burger Melt”', [['Cracked Conch', 21.95], ['Mahi Mahi', 21.95], ['Snapper', 22.95], ['Grouper', 23.95], ['Tuna', 24.95]], '', SF],
        ['Hickory Smoked Applewood Bacon BLT', 18.95, 'Served on grilled Bimini bread with melted pepper Jack cheese. Make it a chicken BLT +$6.', LAND]
      ]],
      ['Beach Burgers', '11 AM to 9 PM. Served with our native coleslaw or Boardwalk fries. Add bacon topper $2.', [
        ['Angus Beef Half Pound Cheese Burger in Paradise', 21.95, 'Flame grilled to your liking!', LAND],
        ['Impossible Burger', 21.95, 'A delicious 6 oz plant-based vegan burger with your choice of melted cheese, lettuce, sliced tomato, grilled onion and a pickle spear on grilled Bimini bread.', ['plant']]
      ]],
      ['Native Specialty Luncheon Entrée Platters', '11 AM to 5 PM only. Served with our native coleslaw or Boardwalk fries. Available flame broiled, fried, pan seared or blackened where applicable. Add house garden side salad $9.95.', [
        ['Chicken Breast', 24.95, '', LAND], ['Cracked Local Conch', 27.95, '', SF], ['Mahi Mahi Fillet', 27.95, '', SF],
        ['Red Snapper', 28.95, '', SF], ['Grouper Fillet', 29.95, '', SF], ['Yellow Fin Tuna', 29.95, '', SF]
      ]],
      ['Sunset Dinners by the Sea', '5 PM to 9 PM. Served with your choice of two sides: seasonal fresh vegetables, roasted garlic potatoes, peas n’ rice, Boardwalk fries or baked potato where applicable.', [
        ['Out Island Chicken', 30.95, 'Grilled flame broiled 8 oz chicken breast with our Calypso sauce.', LAND],
        ['Bahamian Fish Piccata', 35.95, 'Pan sautéed mahi with fresh lemon butter, tomatoes, peppers, roast garlic, capers & white wine.', SF],
        ['Chef David’s Coal Fire Grilled Ribs', 36.95, 'St. Louis style ribs with signature spice dry-rub, charcoal fire grilled. Served with fresh hand cut sweet potato fries & coleslaw.', LAND, 'ribsplate'],
        ['Treasure Island Coconut Curry Shrimp (6)', 35.95, 'Served with sweet potato fries.', SF],
        ['Native Cracked Conch or Mahi Fingers (6 oz)', 33.95, 'House specialty and the #1 entrée seller. A Bahamian delight marinated in lime and island spices, fried tender.', ['seafood', 'favourite']],
        ['8 oz Grilled Bimini Mahi Filet', 35.95, 'Your choice of flame grilled, fried or blackened.', SF],
        ['Seared Tuna Filet', 36.95, 'Yellow-fin tuna rolled in olive oil & sesame seeds, pan seared. Served with seaweed salad garni, ginger, soy & wasabi aioli.', SF],
        ['Rasta Pasta Alfredo', 30.95, 'Penne pasta & sautéed vegetables tossed in our creamy Alfredo sauce. Topped with Parmigiano-Reggiano cheese. Add bacon $4, chicken +$9, shrimp (6) +$14, lobster $16.'],
        ['Your Fish or Lobster, Cooked Your Way', [['Your fish', 28.95], ['Your lobster', 30.95]], 'Bring your cleaned catch 2 hours prior to dining, select two sides. Served family style, we’ll take it from there!', SF],
        ['Creole Catch of the Day', 37.95, 'Cajun-Caribbean steamed style fish with stewed tomato & sweet onion.', SF],
        ['Offshore Grouper', 42.95, 'Locally caught filet of marinated fish: grilled, fried, Cajun or pan sauté.', SF],
        ['Delmonico Ribeye Steak with Onion Rings', 44.95, '10 oz hand carved boneless centre cut, dry aged 21 days, flame broiled to order.', LAND],
        ['Bahamian Spiny Lobster Tail', 46.95, 'Local Bimini lobster tail, available cracked, Cajun or flame broiled.', SF, 'lobster'],
        ['Fisherman’s Fish & Shrimp (4) or Conch & Shrimp (4) Combo Platter', 45.95, '', SF],
        ['Treasure Chest Seafood Triple Play Platter', 57.95, 'Lobster tail, shrimp (4) and choice of fish, prepared to your liking.', SF]
      ]],
      ['Don’t Forget the Sides', '11 AM to 9 PM, except where noted', [
        ['Boardwalk Fries', 5.95, ''], ['Sweet Plantain', 5.95, ''], ['Coleslaw', 3.95, ''], ['Fresh Cut Sweet Potato Fries', 5.95, ''],
        ['Garden Side Salad with Dressing', 9.95, ''], ['Caesar Side Salad', 9.95, ''], ['Edamame with Coarse Sea Salt', 9.95, ''],
        ['Mac-n-Cheese', 5.45, 'After 5 PM.'], ['Bahamian Peas n Rice', 5.45, 'After 5 PM.'], ['Sautéed Vegetables', 5.95, 'After 5 PM.'],
        ['Baked Potato', 5.95, 'After 5 PM.'], ['Oven Roasted Garlic Mashed Potatoes', 5.95, 'After 5 PM.']
      ]]
    ]),
    M('kids', 'seafood', 'Kids Menu', { hours: 'Lunch 11 AM to 5 PM · Dinner 5 to 9 PM', note: 'For ages 12 years & under, for dining in only. Valid for registered hotel guests only. Limit 2 children per table. All served with french fries or coleslaw. Children 6 and under eat free when parents dine in the restaurant and enjoy an entrée or sandwich.', pdf: U + '2026/07/bbgc-kids-menu-july-2026.pdf', group: 'Everyday' }, [
      ['Kids Menu', '', [
        ['Fish Fingers', 12, '', ['kids', 'seafood']], ['Chicken Fingers', 12, '', ['kids']], ['Cheese Burger', 12, '', ['kids']],
        ['Nachos & Cheese', 10, '', ['kids']], ['Grilled Cheese', 10, '', ['kids']]
      ]]
    ]),
    M('drinks', 'seafood', 'Cocktails & Drinks', { hours: '', note: 'The Bimini Seafood Company’s four-page drink menu.', pdf: U + '2026/05/Bimini-Seafood-Co-Drink-Menu-May-2026-2.pdf', group: 'Drinks' }, [
      ['Bahamian Made Legends', '', [
        ['Bahama Mama', 16, 'Light rum, dark rum, coconut rum, pineapple & orange juices and a grenadine splash.', ['rum']],
        ['Bahama Papa', 16, 'Gold rum, apricot brandy, pineapple & orange juices, grenadine and dash of bitters.', ['rum']],
        ['Bimini Splash Cocktail', 15, 'Bimini Bomb shot, pineapple rum, cranberry & pineapple juice.', ['rum']],
        ['Goombay Smash', 16, 'Gold rum, coconut rum, pineapple and orange juice, dash of grenadine.', ['rum']],
        ['Rum Runner', 16, 'Light rum, dark rum, banana liqueur, blackberry liqueur & pineapple juice.', ['rum']],
        ['Sky Juice aka Gully Wash', 15, 'Beefeater gin, coconut water, condensed milk, dash of nutmeg.'],
        ['Spiked Switcha', 15, 'Red Turtle vodka, key lime juice, lemon juice & simple syrup.'],
        ['Yellow Bird', 16, 'Light rum, dark rum, Galliano liqueur, OJ, fresh squeezed lime.', ['rum']]
      ]],
      ['House Specialty Cocktails', '', [
        ['Blue Hawaiian', 16, 'Light rum, Blue Curaçao, pineapple juice and cream of coconut.', ['rum']],
        ['Islander Mai Tai', 16, 'Spiced rum, Cointreau, orange & lime juice with a 151 dark rum floater.', ['rum']],
        ['Bitter End Pain Killer', 16, 'Dark rum, pineapple & orange juice, cream of coconut. Topped with nutmeg, orange slice and cherry garnish.', ['rum']],
        ['Long Island Iced Tea', 17, 'Light rum, gin, vodka, tequila, triple sec, fresh lemon & lime juice with a Coca-Cola splash.'],
        ['Zombie', 17, 'Light rum, dark rum, apricot brandy, pineapple & lime & grenadine.', ['rum']]
      ]],
      ['Frozen Specialties', '', [
        ['Bimini Splash', 16, 'Our house specialty: 3 rums. Bimini Bomb shot, made with Watling’s amber rum, 150 proof dark rum, pineapple rum, maraschino, cranberry & orange juices.', ['rum', 'favourite', 'frozen']],
        ['Bushwacker', 16, 'Dark rum, coffee liqueur, dark crème de cacao and Oasis cream of coconut in a chocolate syrup lined glass.', ['rum', 'frozen']],
        ['Frozen Peach & Mango Bellini', 15, 'Peach schnapps, champagne, mango rum & simple syrup.', ['frozen']],
        ['Lime Daiquiri', 15, 'Light rum, simple syrup and fresh lemon lime.', ['rum', 'frozen']],
        ['Miami Vice', 15, 'Coconut rum, Oasis strawberry and piña colada combined.', ['rum', 'frozen']],
        ['Original Hemingway Daiquiri', 16, '2 oz Havana Club 7 year rum, grapefruit juice, maraschino syrup & lime juice.', ['rum', 'frozen']],
        ['Pineapple Freeze', 15, 'Pineapple rum, real chunk pineapple & simple syrup.', ['rum', 'frozen']],
        ['Strawberry Daiquiri', 15, 'White rum, Oasis strawberry, simple syrup & lime juice.', ['rum', 'frozen']]
      ]],
      ['Coladas', 'Puerto Rico’s national #1 drink', [
        ['The Original Piña Colada', 16, 'By creator Ramón “Monchito” Marrero in 1954 at the Caribe Hilton: coconut rum, white rum, cream of coconut, pineapple wedge.', ['rum', 'frozen']],
        ['Blackberry Colada', 16, 'White rum, blackberry liqueur, Oasis cream of coconut.', ['rum', 'frozen']],
        ['Peach Colada', 16, 'Peach rum, pineapple rum and Oasis cream of coconut.', ['rum', 'frozen']],
        ['Strawberry Colada', 16, 'Light rum, Oasis strawberry and cream of coconut.', ['rum', 'frozen']],
        ['Key Lime Colada', 16, 'Dark rum, coconut rum, key lime juice and cream of coconut.', ['rum', 'frozen']],
        ['Mango Colada', 16, 'Mango rum, coconut rum, pineapple rum and Oasis cream of coconut.', ['rum', 'frozen']]
      ]],
      ['Mojitos', '', [
        ['Bimini’s Cuban Mojito', 15, 'Sir Francis Drake may have created the original first mojito, now our best selling Bimini cooler cocktail, made with John Watling’s amber rum, muddled with mint and cane sugar.', ['rum', 'favourite']],
        ['Hemingway Mojito', 16, 'Hemingway’s recipe originated in Cuba at “La Bodeguita del Medio”, one of his favourite drinkeries. This version is made with Havana Club 7 rum, club soda, simple syrup, muddled mint & fresh lime.', ['rum']],
        ['Peach Mojito', 16, 'Light rum, peach schnapps, club soda, simple syrup, muddled mint & fresh lime.', ['rum']],
        ['Pineapple Mojito', 15, 'Pineapple rum, club soda, simple syrup, muddled mint & fresh lime.', ['rum']],
        ['Passion Fruit Mojito', 15, 'Malibu passion fruit rum, club soda, simple syrup, muddled mint & fresh lime.', ['rum']],
        ['Ginger Mojito', 16, 'Havana Club 7 rum, ginger beer, simple syrup, muddled mint & fresh lime.', ['rum']],
        ['Blackberry Mojito', 15, 'Blackberry brandy, club soda, simple syrup, muddled mint & fresh lime.'],
        ['Raspberry Mojito', 15, 'Bacardi Razz black rum, club soda, simple syrup, muddled mint & fresh lime.', ['rum']],
        ['Strawberry Mojito', 15, 'Light rum, strawberry Oasis, club soda, muddled mint & fresh lime.', ['rum']],
        ['Key Lime Mojito', 15, 'Light rum, club soda, simple syrup, muddled mint & authentic key lime juice.', ['rum']]
      ]],
      ['Margarita Madness', '', [
        ['Cherry Margarita', 15, 'Silver tequila, triple sec, maraschino cherry & lime juice.'],
        ['French Margarita', 16, 'Grand Marnier, Chambord, silver tequila, orange & lime juice.'],
        ['Golden Margarita', 15, 'Jose Cuervo Gold tequila, triple sec, orange & lime juice.'],
        ['Cadillac Grand Margarita', 16, 'Patrón Reposado, Grand Marnier, lime juice, dash of bitters.'],
        ['Grapefruit Margarita', 15, 'Patrón Silver tequila, triple sec, simple syrup, lime juice.'],
        ['Perfect Premium Patrón Margarita', 16, 'Patrón Añejo tequila, Cointreau and fresh lime juice.'],
        ['Pomegranate Margarita', 15, 'Tequila, Cointreau, pomegranate juice, lime juice.'],
        ['Raspberry Margarita', 16, 'Patrón Añejo tequila, raspberry liqueur, triple sec and lime juice.'],
        ['Skinny Peach Margarita', 16, 'Tequila, peach schnapps, triple sec and lime juice.'],
        ['Silver Margarita', 15, 'Jose Cuervo Silver tequila, triple sec and lime juice.'],
        ['Top Shelf Margarita', 16, 'Don Julio Blanco tequila, Grand Marnier, Cointreau and fresh lime juice.'],
        ['Watermelon Margarita Mimosa', 16, 'Silver tequila, watermelon liqueur, triple sec, fresh lime juice, simple syrup and chilled champagne.'],
        ['Coconut Cream & Lime Margarita', 15, 'Jose Cuervo Silver tequila, orange liqueur, lime juice and cream of coconut.']
      ]],
      ['Caribbean Concoctions', '', [
        ['Bay Breeze', 15, 'Cîroc Berry vodka, cranberry & pineapple juice, lime garnish.'],
        ['Bimini Bloody Mary', 15, 'Red Turtle vodka, tomato & lime juices, Worcestershire, dash Tabasco, black pepper, celery, salt rim.'],
        ['Black Russian', 15, 'Tito’s vodka, coffee liqueur on the rocks.'],
        ['Cuban Passion', 15, 'Captain Morgan spiced rum, passion & orange juices, grenadine.', ['rum']],
        ['Dark & Stormy', 15, 'Myers’s dark rum, ginger beer, lime juice, Angostura bitters.', ['rum']],
        ['Hummingbird', 15, 'Light rum, coffee liqueur, banana rum, cream of coconut.', ['rum']],
        ['Key West Lemonade', 15, 'Absolut Citron vodka, cranberry juice, sour mix, Sprite, fresh squeeze of lime & lemon juice.'],
        ['Purple Haze', 16, 'Grape vodka, Blue Curaçao, lemonade, grenadine.'],
        ['Planters Punch', 15, 'Myers’s dark rum, pineapple & lime juice, grenadine, simple syrup and club soda.', ['rum']],
        ['Sea Breeze', 15, 'Red Turtle vodka, cranberry, grapefruit & lime garnish.'],
        ['Sex on Bimini Radio Beach', 16, 'Peach schnapps, vodka, cranberry & orange juice.']
      ]],
      ['End of the World Martinis', '', [
        ['Almond Joy Martini', 16, 'Coconut rum, dark crème de cacao, amaretto, cream of coconut.'],
        ['After Dark Martini', 16, 'Vodka, green crème de menthe, white crème de cacao, dry vermouth in a chocolate rim glass.'],
        ['Bikini Martini', 15, 'Coconut rum, pineapple juice, grenadine, orange & maraschino cherry juice.'],
        ['Bimini Cosmo', 16, 'Original 1939 recipe. Cointreau, vodka, cranberry & lime juice.'],
        ['Bimini Rass-tini', 16, 'Bacardi Razz black rum, Irish cream, raspberry vodka, cream, chocolate drizzle.'],
        ['Bimini Twist Apple Martini', 16, 'Cîroc Apple vodka, Cointreau, apple & lime juices.'],
        ['Bellini Martini', 15, 'Prosecco, peach schnapps & lime juice.'],
        ['Caribbean Cosmo', 15, 'Citron vodka, coconut rum, triple sec, cranberry juice.'],
        ['Dreamsicle Martini', 15, 'Pinnacle Whipped vodka, half & half, orange juice.'],
        ['Espresso Martini', 16, 'Absolut vodka, Kahlúa, espresso.'],
        ['Godiva Chocolate Martini', 15, 'Godiva chocolate liqueur, crème de cacao, vodka, half & half cream, chocolate drizzle & topped with Hershey’s cacao.'],
        ['Key Lime Pie Martini', 15, 'Vanilla vodka, half & half cream, key lime juice, dash of OJ.'],
        ['Lemon Drop Martini', 16, 'Cîroc Lemon vodka, triple sec, lemon juice & simple syrup, sugar rim, lemon garnish.'],
        ['Passion Fruit Martini', 15, 'Vanilla vodka, passion fruit liqueur, fresh lime juice and prosecco.'],
        ['Pomegranate Martini', 16, 'Citron vodka, Cointreau, pomegranate & lime juice.'],
        ['Vodka & Gin Lover’s Martini', 16, 'Absolut vodka, Bombay gin, sweet vermouth, lemon twist.'],
        ['Watermelon Martini', 15, 'Vodka, watermelon liqueur, sweet vermouth, simple syrup.']
      ]],
      ['Moscow Mules Kick', '', [
        ['Classic Moscow Mule', 15, 'Vodka, ginger beer, fresh lime juice, mint garnish.'], ['Citrus Mule', 15, 'Vodka, grapefruit juice, lemon juice, ginger ale.'],
        ['Kentucky Mule', 15, 'Maker’s Mark bourbon, ginger ale, lime juice.'], ['London Mule', 15, 'Dry Bombay gin, ginger beer, lime juice.']
      ]],
      ['Ice Cream Drinks', '', [
        ['Brandy Alexander', 16, 'Brandy, dark crème de cacao and coffee liqueur.', ['frozen']],
        ['Chocolata Coffee Frappe', 16, 'Coffee liqueur & dark crème de cacao.', ['frozen']],
        ['Dirty Banana', 16, 'Banana rum & coffee liqueur.', ['rum', 'frozen']],
        ['Grasshopper Ice Creamsickle', 16, 'Green crème de menthe, white crème de cacao.', ['frozen']],
        ['Iced Creamsickle Shake', 16, 'Pinnacle Whipped vodka, ice cream mix.', ['frozen']],
        ['Mudslide', 16, 'Vodka, Irish cream and coffee liqueur.', ['frozen']],
        ['Orange Creamsickle', 16, 'Pinnacle Whipped vodka, orange juice with zest.', ['frozen']]
      ]],
      ['House Shots & Shooters', '', [
        ['Bimini Bomb', 12, 'Our house specialty. Bahamian John Watling’s amber rum, 151 dark rum & infused maraschino cherries in their juice.', ['rum', 'favourite']],
        ['B-52', 15, 'Irish cream, Grand Marnier, coffee liqueur.'], ['Blue Tequila Kamikaze', 15, 'Blue Curaçao, silver tequila, fresh lime juice.'],
        ['Broken Down Golf Cart', 15, 'Melon liqueur, amaretto, fresh lime juice.'],
        ['Irish Car Bomb', 14, 'Irish cream, Jameson Irish whiskey, Guinness beer.'], ['Jolly Rancher', 14, 'Apple vodka, peach schnapps, cranberry juice.'],
        ['Lemon Drop', 14, 'Absolut Citron, fresh lemon juice and simple syrup.'], ['Nutty Irishman', 14, 'Irish cream, Jameson Irish whiskey, amaretto.'],
        ['Melon Ball', 14, 'Absolut Citron vodka, melon liqueur and pineapple juice.']
      ]],
      ['Bahamian Local Beers, Drafts & Radlers', '', [
        ['Kalik Draft or Heineken Draft, 16 oz', 9, ''], ['Kalik or Kalik Light', 7.5, ''], ['Kalik Light Platinum', 8, ''], ['Kalik Gold', 8, ''], ['Kalik Radler', 7.5, ''],
        ['Sands Light Draft, 16 oz', 9, ''], ['Sands or Sands Light', 7.5, ''], ['Sands Radler', 7.5, ''], ['High Rock Lager or Strong Back Stout', 7.5, ''],
        ['Bush Crack Lager, 16 oz', 7.5, ''], ['Guinness Stout', 9, '']
      ]],
      ['International Beers & Seltzers', '', [
        ['Coors Light or Michelob Ultra', 8, ''], ['Corona or Corona Light', 8, ''], ['Heineken', 8, ''], ['Budweiser or Bud Light', 8, ''], ['Presidente', 8, ''],
        ['O’Doul’s Non Alcohol', 7, ''], ['“Truly” Seltzers', 9, 'Raspberry, lime, peach or orange.']
      ]],
      ['Wine, Champagne & Sparkling', '', [
        ['Wine: Pinot Noir, Red Blend, Chardonnay or Cabernet', [['Glass', 16], ['Bottle', 64]], ''],
        ['Wine: Pinot Grigio, Sauvignon Blanc, Chardonnay, Merlot or Cabernet', [['Glass', 13], ['Bottle', 47]], ''],
        ['André Brut', [['Glass', 15], ['Bottle', 28]], ''], ['Sperone Prosecco', [['Glass', 16], ['Bottle', 38]], ''],
        ['Sperone Celebration', [['Glass', 15], ['Bottle', 32]], ''], ['Henkell Trocken Brut', [['Glass', 15], ['Bottle', 29]], ''],
        ['Pearly Bay Sparkling Wine', [['Bottle', 26]], ''],
        ['Mimosa Royale', 16, 'Orange, mango pineapple, watermelon, berry or apple.']
      ]],
      ['After Dinner', '', [
        ['Irish Coffee', 14, 'Irish whiskey, sugar, coffee, topped with cream & whipped cream.'],
        ['French Connection Coffee', 15, 'Brandy, amaretto, coffee, whipped cream.'],
        ['Kahlúa Coffee', 14, 'Kahlúa, coffee, cream, chocolate drizzle, whipped cream.'],
        ['Nutty Irishman Coffee', 15, 'Amaretto, Irish whiskey, coffee, whipped cream.'],
        ['Baileys Irish Cream', 14, ''], ['Napoleon Brandy', 11, ''], ['Grand Marnier', 14, ''], ['Kahlúa', 14, ''], ['Sambuca', 14, ''], ['Ouzo', '', '']
      ]],
      ['Refreshing Water', '', [
        ['Perrier Sparkling, 25 oz', 16.95, ''], ['Fiji Fine Still Water, 1 L', 12.95, ''], ['Perrier Sparkling, 11.5 oz', 7.5, ''], ['Pure Life Bottle, 16.9 oz', 2.95, '']
      ]]
    ]),
    M('hemingways', 'hemingways', 'Hemingway’s Poolside Rum Club', { hours: '', note: 'Rums are listed by the club without prices. Ask your bartender.', pdf: U + '2026/07/Hemingways-Menu-July-26.pdf', group: 'Poolside' }, [
      ['Ernest Hemingway’s Cocktails', '', [
        ['Cuba Libre', 15, 'Havana Club 3 Yr, Coca-Cola, lime. The classic.', ['rum']],
        ['Hemingway Daiquiri', 16, 'Bacardi 8 Yr, grapefruit juice, maraschino syrup, lime.', ['rum']],
        ['Mojito, Hemingway Cuban Recipe', 16, 'Bacardi rum, club soda, simple syrup, mashed mint, lime.', ['rum']],
        ['Ernesto’s Top Shelf Rita', 15, 'Don Julio tequila, Grand Marnier, Cointreau, lime.'],
        ['Original Piña Colada', 15, 'Created 1959. Coconut rum, white rum, cream of coconut, pineapple.', ['rum']]
      ]],
      ['Featured Rums of The Bahamas', '', [
        ['Ricardo House Specialty Rums', '', 'Añejo, dark, gold or white.', ['rum', 'bahamas']],
        ['Ricardo Flavored Rums', '', 'Banana, coconut, mango or pineapple.', ['rum', 'bahamas']],
        ['John Watling’s House Specialty Rums', '', 'Gun Cay: white, gold, navy or 151 proof.', ['rum', 'bahamas']],
        ['John Watling’s Premium Rums', '', 'Pale, amber, Buena Vista or single barrel.', ['rum', 'bahamas']]
      ]],
      ['Caribbean Region: Finest Specialty & Aged Rums', '', [
        ['Barbados', '', 'Mount Gay Eclipse or Extra Old.', ['rum', 'island']],
        ['Cuba', '', 'Havana Club: 3 Yr, 7 Yr, Añejo Blanco or Reserva.', ['rum', 'island']],
        ['Dominican Republic', '', 'Brugal Añejo Supremo, Blanco Especial or Extra Viejo 8 Yr.', ['rum', 'island']],
        ['Guatemala', '', 'Zacapa Centenario, 23 Yr or XO.', ['rum', 'island']],
        ['Haiti', '', 'Barbancourt, 15 Yr.', ['rum', 'island']],
        ['Jamaica', '', 'Appleton, 14 Yr or Myers’s Dark Rum.', ['rum', 'island']],
        ['Nicaragua', '', 'Flor de Caña, 12 Yr.', ['rum', 'island']],
        ['Puerto Rico', '', 'Bacardi Añejo, Gold, Silver, Limón, Razz or Reserva 8 Yr.', ['rum', 'island']],
        ['Trinidad', '', 'Angostura 1919 10 Yr or 1781 15 Yr.', ['rum', 'island']],
        ['St. Croix', '', 'Cruzan single barrel.', ['rum', 'island']]
      ]],
      ['Hemingway’s Favorites', '', [
        ['Bahama Mama’s Chunky Conch Chowder', [['Cup, 8 oz', 12.95], ['Bowl, 12 oz', 14.95]], '', SF],
        ['Conchy Conch Fritters (6)', 14.95, 'With island remoulade sauce.', SF, 'fritters'],
        ['Cracked Conch or Cracked Breast of Chicken Appetizer', 20.95, '', SF]
      ]],
      ['Tingums to Share, Poolside', '', [
        ['Spicy Island Shrimp (6)', 22.95, 'With bang bang sauce.', SF],
        ['Wings Over Bimini (6)', 17.95, 'Buffalo mild or hot, Jamaican jerk, sweet chili guava, BBQ or just plain skinny dippin’ naked.', LAND, 'wings'],
        ['Mahi Mahi Fish Fingers', 21.95, 'With tartar sauce.', SF],
        ['Cheese Quesadilla', [['Cheese', 16.95], ['Chicken', 21.95], ['Shrimp', 24.95], ['Lobster', 27.95]], 'Available 12 PM to 5 PM. Served with sour cream & salsa.', [], 'quesadilla'],
        ['Margarita’s Drunken Shrimp (6)', 22.95, 'Sautéed with tequila key lime butter, roasted garlic, onions and peppers, served with fresh locally baked Bimini bread toast for dipping.', SF]
      ]],
      ['Salads, Wraps & Burgers, Poolside', 'Sandwiches and burgers are served with native coleslaw or Boardwalk fries.', [
        ['Androsian Farmer’s Market Salad', 18.95, 'Add chicken +$9, grilled mahi +$10, shrimp +$12, lobster +$16.'],
        ['Traditional Caesar Salad', 17.95, ''],
        ['Classic Caesar Wrap', 15.95, 'Available 11 AM to 5 PM.'],
        ['Bimini Style Lobster Wrap', 29.95, 'Available 11 AM to 5 PM. In season.', SF],
        ['Out Island Fish Taco Platter (3)', 28.95, 'Mahi-mahi, grilled, blackened or fried.', SF, 'tacos'],
        ['Caribbean Chicken Burger', 20.95, 'Available 12 PM to 5 PM.', LAND],
        ['Mahi Reuben', 21.95, 'Available 12 PM to 5 PM.', SF],
        ['Bimini Fresh Catch Burger Melt', [['Cracked Conch', 21.95], ['Mahi Mahi', 21.95]], 'Available 12 PM to 5 PM.', SF],
        ['Angus Beef Half Pound Cheese Burger in Paradise', 21.95, 'Flame grilled to your liking!', LAND],
        ['Impossible Burger', 21.95, 'A delicious 6 oz plant-based vegan burger with your choice of melted cheese.', ['plant']]
      ]]
    ]),
    M('pizza', 'pizza', 'Bimini Pizza', { hours: 'Daily, 12:00 to 9:00 PM', note: 'Made to order and topped with our Italian sauce. Served with complimentary Parmesan cheese and red pepper flakes. Please allow 30 minutes to prepare to perfection.', pdf: U + '2023/02/bimini-pizza-menu-2023.pdf', group: 'Poolside' }, [
      ['Create Your Own Specialty', '', [
        ['Sand Dollar Cheese Pizza', [['Medium 12″', 26.5], ['Extra Large 16″', 30]], ''],
        ['Extra Toppings', [['Medium 12″', 1.5], ['Extra Large 16″', 1.95]], 'Green peppers, mushrooms, tomatoes, black olives, hot peppers, sweet onions, pineapple, pepperoni, ham, sausage, ground beef & extra cheese.']
      ]],
      ['Specialty Pizzas', '', [
        ['Pepperoni Lovers', [['Medium 12″', 28], ['Extra Large 16″', 32]], 'Extra cheese & pepperoni.', LAND],
        ['Veggie Lovers', [['Medium 12″', 29], ['Extra Large 16″', 33]], ''],
        ['Hawaiian Treasure', [['Medium 12″', 30], ['Extra Large 16″', 34]], ''],
        ['Meat Lovers', [['Medium 12″', 31], ['Extra Large 16″', 35]], '', LAND],
        ['Supreme Gourmet', [['Medium 12″', 34], ['Extra Large 16″', 38]], '']
      ]],
      ['On the Side', '', [['Garden Fresh Salad', 8.95, '']]]
    ]),
    M('wed-bbq', 'seafood', 'Wednesday Bimini Beach BBQ', { hours: 'Wednesdays from 5 PM', note: 'Grill entrées served with baked potato or peas & rice, and corn on da cob.', pdf: U + '2025/12/wed-bimini-bbq-menu-dec-2025.pdf', group: 'Weekly nights' }, [
      ['From the Land Grill', '', [
        ['Chef David’s Coal Fire Grilled Ribs', 36.95, '', LAND, 'ribs'], ['Authentic Bahamian BBQ Chicken', 29.95, '', LAND, 'bbq'],
        ['Delmonico Ribeye Steak with Onion Rings', 44.95, '', LAND], ['Fish Tacos (3)', 28.95, '', SF]
      ]],
      ['Sea Grill Specials', '', [
        ['8oz Grilled Bimini Mahi Filet', 35.95, '', SF], ['Bahamian Spiny Lobster Tail', 46.95, '', SF], ['Offshore Grouper', 42.95, '', SF],
        ['Bimini’s Best Combo Platter', 45.95, 'Choice of two: conch, snapper, ribs or chicken.', SF]
      ]],
      ['Islander Starters & Sandwiches', '', [
        ['Bimini’s Best Conch Fritters (6)', 14.95, '', SF], ['Cracked Conch Appetizer', 20.95, '', SF], ['Crunchy Mahi Mahi Fish Fingers', 21.95, '', SF],
        ['Hot Wings Over Bimini (6)', 17.95, '', LAND], ['Bahamian Conch Chowder Bowl 12 oz', 14.95, '', SF], ['World Famous Spicy Island Shrimp (6)', 22.95, '', SF],
        ['Angus Beef ½ Lb Cheeseburger with Fries', 21.95, '', LAND], ['“Impossible” Burger with Fries', 21.95, '', ['plant']]
      ]],
      ['Don’t Forget the Sides', '', [
        ['Boardwalk Fries', 5.95, ''], ['Fresh Cut Sweet Potato Fries', 5.95, ''], ['Sweet Plantains', 5.95, ''], ['Coleslaw', 3.95, ''],
        ['Mac N Cheese', 5.45, ''], ['Bahamian Peas N Rice', 5.45, ''], ['Sautéed Vegetables', 5.95, ''], ['Baked Potato', 5.95, ''],
        ['Oven Roasted Garlic Mashed Potatoes', 5.95, ''], ['Baked Spinach Maria', 5.95, ''], ['Buttered Corn On Da Cob', 5.95, ''],
        ['Garden Side Salad with Dressing', 8.95, ''], ['Caesar Side Salad', 9.95, ''], ['Edamame with Coarse Sea Salt', 9.95, '']
      ]]
    ]),
    M('thu-italian', 'seafood', 'Italian Night', { hours: 'Thursdays, 6 to 9 PM', note: 'Pizza Pizzazz is served only at Bimini Pizza and Hemingway’s Poolside Rum Club.', pdf: U + '2025/12/Italian-Night-Thursdays-12-25.pdf', group: 'Weekly nights' }, [
      ['Italian Night at the Seafood Company', '', [
        ['Rasta Pasta Alfredo', 29.95, 'Penne pasta & sautéed vegetables tossed in our creamy Alfredo sauce. Topped with grated Parmigiano-Reggiano cheese. Add bacon +$4, chicken +$7, shrimp (6) +$12, lobster +$14.'],
        ['Bistro Chicken Parmigiana', 36.95, 'Tender chicken breast tossed with penne pasta and choice of our marinara or Alfredo sauce.', LAND],
        ['Seafood Lover’s Frutti di Mare', 46.95, 'Shrimp, mussels, mahi and calamari sautéed with lemon garlic butter, tossed with penne pasta and choice of our marinara or Alfredo sauce.', SF]
      ]]
    ]),
    M('fri-fishfry', 'seafood', 'Friday Islander Fish Fry', { hours: 'Fridays, 6 to 9 PM', note: 'Bahamian music every Friday night at 6 PM. Regular dinner menus are not available on Fridays.', pdf: U + '2026/03/friday-fish-fry-menu-marc-2026.pdf', group: 'Weekly nights' }, [
      ['The Fish Fry', '', [
        ['Bahama Fried Snapper Special', 34.95, 'Prepared fried or grilled, served with peas & rice, mac-n-cheese, coleslaw.', ['seafood', 'favourite'], 'fishfry'],
        ['Genista’s Bahamian “Panny Cakes” (2)', 5.95, '']
      ]],
      ['Local Sea Grille Specials', '', [
        ['8 oz Grilled Mahi Fillet', 35.95, '', SF], ['Bimini Spiny Lobster Tail', 46.95, '', SF], ['Offshore Grouper', 42.95, '', SF],
        ['Bimini’s Best Combo Platter', 45.95, 'Choice of two: conch, snapper, mahi or ribs.', SF]
      ]],
      ['From the Land Grille', '', [
        ['Chef David’s Coal Fired Grilled Ribs', 36.95, '', LAND], ['Ribeye Steak with Onion Rings', 44.95, '', LAND], ['Fish Tacos (3)', 28.95, '', SF]
      ]],
      ['Islander Starters & Sandwiches', '', [
        ['Bimini’s Best Conch Fritters (6)', 14.95, '', SF], ['Cracked Conch Appetizer', 20.95, '', SF], ['Crunchy Mahi Mahi Fish Fingers', 21.95, '', SF],
        ['Hot Wings Over Bimini (6)', 17.95, '', LAND], ['Bahamian Conch Chowder Bowl 12 oz', 14.95, '', SF], ['World Famous Spicy Island Shrimp (6)', 22.95, '', SF],
        ['Angus Beef ½ Lb Cheeseburger with Fries', 21.95, '', LAND], ['“Impossible” Burger with Fries', 21.95, '', ['plant']]
      ]],
      ['Sides', '', [
        ['Boardwalk Fries', 5.95, ''], ['Fresh Cut Sweet Potato Fries', 5.95, ''], ['Sweet Plantains', 5.95, ''], ['Coleslaw', 3.95, ''],
        ['Mac N Cheese', 5.95, ''], ['Bahamian Peas N Rice', 4.95, ''], ['Sautéed Vegetables', 5.95, ''], ['Baked Potato', 5.95, ''],
        ['Oven Roasted Garlic Mashed Potatoes', 5.95, ''], ['Garden Side Salad with Dressing', 8.95, ''], ['Caesar Side Salad', 9.95, ''], ['Edamame with Coarse Sea Salt', 9.95, '']
      ]],
      ['Frozen Wonders & Sweet Treats', '', [
        ['Frozen Wonders', '', 'Piña Colada, RumRunner, Mango Tango, Goombay Smash, Bahama Mama, Strawberry Margarita, Mudslide.', ['frozen']],
        ['Sweet Treats', 9.5, 'Key lime pie, cheese cake or chocolate cake.']
      ]]
    ]),
    M('sat-primerib', 'seafood', 'Saturday Prime Rib Night', { hours: 'Saturdays, 6 to 9 PM', note: 'Ladies receive one free glass of champagne with the dinner prime rib special. Featuring the Lover’s Music Mix.', pdf: U + '2025/12/sat-prime-rib-menu-dec-2025.pdf', group: 'Weekly nights' }, [
      ['Top Grade Beef Prime Rib', 'Stir fry garden vegetables. Choice of baked potato, chef’s smashed potatoes or french fries.', [
        ['Prime Rib, Queen Cut 10 oz', 44.95, 'Cooked to perfection.', ['land', 'favourite']], ['Prime Rib, King Cut 14 oz', 49.95, 'Cooked to perfection.', ['land', 'favourite']]
      ]],
      ['Local Sea Grille Specials', '', [
        ['8oz Grilled Mahi Fillet', 35.95, '', SF], ['Bimini Spiny Lobster Tail', 46.95, '', SF], ['Offshore Grouper', 42.95, '', SF],
        ['Bimini’s Best Combo Platter', 45.95, 'Choice of two: conch, snapper, mahi or ribs.', SF],
        ['Rasta Pasta Alfredo', 30.95, 'Add chicken +$9, shrimp +$14, lobster +$16.']
      ]],
      ['From the Land Grille', '', [
        ['Chef David’s Coal Fired Grilled Ribs', 36.95, '', LAND], ['Ribeye Steak with Onion Rings', 44.95, '', LAND], ['Fish Tacos (3)', 28.95, '', SF]
      ]],
      ['Islander Starters & Sandwiches', '', [
        ['Crispy Calamari', 19.95, '', SF], ['Classic Mussels', 19.95, '', SF], ['Conch Salad', 14.95, '', SF],
        ['Bimini’s Best Conch Fritters (6)', 14.95, '', SF], ['Cracked Conch Appetizer', 20.95, '', SF], ['Crunchy Mahi Mahi Fish Fingers', 21.95, '', SF],
        ['Hot Wings Over Bimini (6)', 17.95, '', LAND], ['Bahamian Conch Chowder Bowl 12 oz', 14.95, '', SF], ['World Famous Spicy Island Shrimp (6)', 22.95, '', SF],
        ['Angus Beef ½ Lb Cheeseburger with Fries', 21.95, '', LAND], ['“Impossible” Burger with Fries', 21.95, '', ['plant']]
      ]],
      ['Sides', '', [
        ['Boardwalk Fries', 5.95, ''], ['Baked Sweet Potato', 5.95, ''], ['Sweet Plantains', 5.95, ''], ['Coleslaw', 3.95, ''],
        ['Mac N Cheese', 5.45, ''], ['Bahamian Peas N Rice', 5.45, ''], ['Grilled Fresh Corn', 4.95, ''], ['Sautéed Vegetables', 5.95, ''],
        ['Baked Potato', 5.95, ''], ['Oven Roasted Garlic Mashed Potatoes', 5.95, ''], ['Garden Side Salad with Dressing', 8.95, ''],
        ['Caesar Side Salad', 9.95, ''], ['Edamame with Coarse Sea Salt', 9.95, '']
      ]],
      ['Frozen Wonders & Sweet Treats', '', [
        ['Frozen Wonders', '', 'Piña Colada, RumRunner, Mango Tango, Goombay Smash, Bahama Mama, Strawberry Margarita, Mudslide.', ['frozen']],
        ['Sweet Treats', 9.5, 'Key lime pie, cheese cake or chocolate cake.']
      ]]
    ]),
    M('nye', 'seafood', 'New Year’s Eve Dinner', { hours: 'Thursday, December 31, 2026, from 5:00 PM', season: '2026-12-31', note: '$69.95++ per person. Half price for children 12 & under. Reservations suggested on tables over 6. Regular menu also available.', pdf: U + '2026/11/new-year-eve-2026-bimini.pdf', group: 'Seasonal' }, [
      ['Soup or Salad', 'Choice of one', [['A Cup of Creamy Conch Chowder', '', 'Served with garlic bread sticks.', SF], ['Crab Cakes', '', 'Served over sautéed greens with Calypso aioli.', SF]]],
      ['Entrée', '', [['Fried Grouper with Cajun Cream Sauce', '', '', SF], ['Grilled 16 oz Bone-in Rib Eye Steak with Herb Butter', '', '', LAND]]],
      ['Sides', 'Served with garlic-roasted potatoes and your choice of', [['Buttered Asparagus', '', ''], ['Stir-Fried Fresh Vegetables', '', '']]],
      ['Dessert', '', [['New York Cheesecake', '', 'With a milk chocolate sauce.']]]
    ])
  ];

  /* ---------- Events ---------- */
  var events = [
    { id: 'nye-dinner', date: '2026-12-31', end: '', type: 'special', title: 'New Year’s Eve Dinner', time: 'From 5:00 PM', where: 'Bimini Seafood Company & Conch Bar', note: '$69.95++ per person. Regular menu also available.', status: 'live', src: 'site' },
    { id: 'deep-drop', date: '2027-07-09', end: '2027-07-11', type: 'tournament', title: 'Bimini Deep Drop', time: '', where: 'Bimini Big Game Club', note: 'More details to follow soon.', status: 'live', src: 'site' },
    { id: 'wahoo', date: '2026-12-05', end: '', type: 'tournament', title: 'Slicker Wahoo Tournament', time: '', where: 'Bimini Big Game Club', note: 'Listed on the club’s events page.', status: 'live', src: 'site' },
    { id: 'demo-live', date: '2027-01-09', end: '', type: 'entertainment', title: 'Sample: Rake ’n scrape on the deck', time: '7:00 PM', where: 'Bimini Seafood Company deck', note: 'Demonstration entry, not a real booking.', status: 'draft', demo: true },
    { id: 'demo-private', date: '2027-01-16', end: '', type: 'private', title: 'Sample: Private dinner, yacht club group', time: '6:30 PM', where: 'Great Lawn', note: 'Demonstration entry, not a real booking.', status: 'draft', demo: true },
    { id: 'demo-promo', date: '2027-01-23', end: '', type: 'promo', title: 'Sample: Stone crab weekend announcement', time: '', where: '', note: 'Demonstration entry, not a real promotion.', status: 'draft', demo: true }
  ];
  var eventTypes = { special: 'Special dinner', tournament: 'Fishing tournament', entertainment: 'Live entertainment', holiday: 'Holiday event', 'private': 'Private event', promo: 'Promotion' };
  var recurring = [
    { dow: 3, title: 'Live music with “Prime Time”', time: 'From 6 PM', where: 'Seafood Company', note: 'Weather and season permitting' },
    { dow: 5, title: 'Bahamian music', time: '6 PM', where: 'Seafood Company' },
    { dow: 5, title: 'Ladies Happy Hour', time: '7 to 9 PM', where: 'Hemingway’s' },
    { dow: 6, title: 'Local DJ', time: 'Until midnight', where: 'Hemingway’s' }
  ];

  /* ---------- Announcements (drafts are samples) ---------- */
  var notices = [
    { id: 'wx-sample', text: 'Sample: Breezy tonight, so dinner moves inside. The deck reopens tomorrow.', kind: 'weather', status: 'draft', demo: true },
    { id: 'promo-sample', text: 'Sample: Stone crab is in. Ask your server about tonight’s catch.', kind: 'promo', status: 'draft', demo: true }
  ];

  /* ---------- QR placements ---------- */
  var qr = {
    placements: [
      { id: 'checkin', name: 'Marina check-in desk', target: 'index.html#tonight', size: 'tent', line: 'Just tied up? See what’s on the table tonight.' },
      { id: 'slips', name: 'Boat slips', target: 'index.html#tonight', size: 'slip', line: 'Scan from the cockpit. Dinner is a short walk up the dock.' },
      { id: 'rooms', name: 'Hotel room welcome cards', target: 'weekend.html', size: 'card', line: 'Welcome to Bimini. Here is your weekend at the table.' },
      { id: 'tables', name: 'Restaurant tables', target: 'menus.html', size: 'tent', line: 'Menus, drinks and tonight’s special on your phone.' },
      { id: 'pool', name: 'Poolside signage', target: 'hemingways.html', size: 'poster', line: 'Rum, pizza and frozen things, without leaving the pool.' },
      { id: 'frontdesk', name: 'Front desk', target: 'index.html', size: 'card', line: 'Dining hours, menus and the resort map.' },
      { id: 'weekly', name: 'Weekly dining specials', target: 'index.html#tonight', size: 'poster', line: 'Seven nights, seven island traditions.' }
    ],
    targets: [
      ['index.html#tonight', 'Tonight at Big Game'], ['index.html', 'Dining guide home'], ['weekend.html', 'Weekend guide'], ['menus.html', 'All menus'],
      ['seafood.html', 'Bimini Seafood Company'], ['hemingways.html', 'Hemingway’s Rum Club'], ['pizza.html', 'Bimini Pizza'], ['map.html', 'Resort & marina map']
    ]
  };

  /* ---------- Editable website text ---------- */
  var text = {
    heroKicker: 'Bimini Big Game Club · Est. 1936',
    heroL1: 'Dock Here.', heroL2: 'Dine Here.', heroL3: 'Stay Awhile.',
    heroSub: 'Fresh catches, island cocktails and unforgettable evenings on the water in North Bimini.',
    tonightKicker: 'Seven nights, seven island traditions',
    tonightTitle: 'Tonight at Big Game',
    tableKicker: 'Three places to pull up a chair',
    tableTitle: 'Where the docks meet dinner',
    tableLede: 'One resort, three very different tables: a waterfront dining room above the marina, a rum club in the shade of the pool, and hand-made pizza for the whole crew.',
    weekendTitle: 'Your Weekend at Big Game',
    weekendSub: 'Two nights. Two island traditions. One unforgettable weekend.'
  };
  var img = { hero: 'hero', table: 'sf-deck' };

  /* ---------- Map (drawn from the club's two published property maps) ---------- */
  // Positions are pixel coordinates on the club's own published property plan (1500 x 911), converted for display by map code.
  var map = {
    places: [
      { id: 'seafood', name: 'Bimini Seafood Company & Conch Bar', kind: 'dine', venue: 'seafood', x: 684, y: 418, note: 'Upstairs: inside and outside dining above the marina. Stairs at both ends of the building.' },
      { id: 'hemingways', name: 'Hemingway’s Poolside Rum Club', kind: 'dine', venue: 'hemingways', x: 555, y: 264, note: 'Beside the pool, with friendly table service.' },
      { id: 'pizza', name: 'Bimini Pizza', kind: 'dine', venue: 'pizza', x: 555, y: 336, note: 'Served from Hemingway’s, poolside.' },
      { id: 'pool', name: 'Swimming Pool', kind: 'amenity', x: 718, y: 304, note: 'Reserved for registered resort, marina and dining guests. No glass, please.' },
      { id: 'games', name: 'Game Room, Showers & Bathrooms', kind: 'amenity', x: 770, y: 470, note: 'Downstairs in the breezeway beneath the restaurant: billiards, ping-pong, ring toss, showers and bathrooms.' },
      { id: 'reception', name: 'Front Office & Marina Check-in', kind: 'service', x: 403, y: 378, note: 'Resort reception and marina check-in. Landing dock fees are paid here, 7 AM to 7 PM.' },
      { id: 'outfitters', name: 'Outfitters & Liquors', kind: 'shop', x: 403, y: 288, note: 'Logo merchandise, sundries, beer, wine and liquor, novelty ice cream, plus fishing bait and ice. Open daily from 8:30 AM to as late as 8:00 PM (hours vary by season, occupancy and weather).' },
      { id: 'customs', name: 'Bahamas Customs', kind: 'service', x: 427, y: 196, note: 'On-property Customs office. Bahamas Immigration is nearby, just across the street.' },
      { id: 'gate', name: 'Front Gate & Entrance', kind: 'arrive', x: 368, y: 136, note: 'The entrance from the highway. Radio Beach is footsteps away across the road.' },
      { id: 'parking', name: 'Golf Cart Parking', kind: 'arrive', x: 274, y: 196, note: 'Beside the front gate.' },
      { id: 'rooms', name: 'Hotel Rooms & Suites', kind: 'stay', x: 800, y: 208, note: 'Rooms 101 to 114 and 201 to 221, with penthouse suites 401 and 402.' },
      { id: 'cottages', name: 'Waterfront Cottages', kind: 'stay', x: 1090, y: 372, note: 'Cottages 301 to 312, set among the palms beside the docks.' },
      { id: 'scuba', name: 'Neal Watson’s Bimini Scuba Center', kind: 'adventure', x: 180, y: 378, note: 'Dive and adventure check-in. The Bimini Blue and the dive boats dock just outside.' },
      { id: 'weigh', name: 'Fish Weigh Tower', kind: 'amenity', x: 368, y: 470, note: 'Where the day’s catch goes up on the board.' },
      { id: 'sharkies', name: 'Sharkies Bar & Grill', kind: 'other', x: 188, y: 586, note: 'Shown on the club’s property map at the foot of Dock A. Hours and menu are not currently published, so it is not listed as a dining stop here.' },
      { id: 'cleaning', name: 'Fish Cleaning Station', kind: 'amenity', x: 160, y: 676, note: 'Visit the cleaning table to see the resident Bimini sharks that come to visit.' },
      { id: 'dockA', name: 'Dock A', kind: 'dock', x: 128, y: 770, note: 'The southernmost pier.' },
      { id: 'dockB', name: 'Dock B', kind: 'dock', x: 475, y: 770, note: 'Slips B1 to B22.' },
      { id: 'dockC', name: 'Dock C', kind: 'dock', x: 913, y: 770, note: 'Slips C1 to C22.' },
      { id: 'dockD', name: 'Dock D', kind: 'dock', x: 1296, y: 770, note: 'The northernmost pier. Monohull sailboat special rates apply on the D Dock interior slips.' }
    ],
    modes: {
      boat: { label: 'I’m arriving by boat', lede: 'Walk up your dock to the boardwalk. Dinner is upstairs, straight ahead.', highlight: ['seafood', 'games', 'reception', 'customs', 'outfitters', 'hemingways', 'pizza'], route: 'boat', steps: ['Clear in at Bahamas Customs on property, then check in at the Front Office.', 'Bimini Seafood Company is upstairs in the waterfront building at the head of the docks.', 'Showers and bathrooms are in the breezeway directly beneath the restaurant.', 'Ice, bait and provisions are at Outfitters by the front gate.'] },
      stay: { label: 'I’m staying at the resort', lede: 'Everything is a short stroll from your door.', highlight: ['hemingways', 'pizza', 'seafood', 'pool', 'games'], route: 'stay', steps: ['Hemingway’s and Bimini Pizza are beside the pool, in front of the hotel rooms.', 'Breakfast, lunch and dinner are upstairs at Bimini Seafood Company, on the water side of the pool.', 'The game room is downstairs beneath the restaurant.'] },
      town: { label: 'I’m visiting from town', lede: 'Come in through the front gate on the highway.', highlight: ['gate', 'seafood', 'hemingways', 'pizza', 'pool'], route: 'town', steps: ['Enter at the Front Gate on the highway, about 5 minutes from the Bimini ferry dock.', 'Hemingway’s and Bimini Pizza are straight ahead at the pool.', 'Bimini Seafood Company is upstairs on the waterfront.', 'Dining guests are welcome to use the resort pool and the game room.'] }
    }
  };

  /* ---------- Resort page facts (all from the club's site) ---------- */
  var resort = {
    history: [
      { y: '1935', t: 'Hemingway arrives', d: 'His friendship with Michael Lerner brings Ernest Hemingway to Bimini, travelling back and forth from Key West to his “Island in the Stream”.' },
      { y: '1936', t: 'The legend is born', d: 'Nassau entrepreneur Neville Stuart opens the Bimini Big Game Fishing Club, a formal dining club, and begins organizing big game tournaments.' },
      { y: '1954', t: 'A marina and six cottages', d: 'The club moves to its current location with the completion of a marina and six cottages for visitors.' },
      { y: '1963', t: 'The main hotel opens', d: 'Firmly establishing Alice Town as a mecca for big-game fishing.' },
      { y: '1972', t: 'The Bacardi years', d: 'After two years of renovation the Bacardi family reopens the resort as one of the world’s foremost big game angling resorts.' },
      { y: 'Today', t: 'Custodians of the legacy', d: 'Out-island hospitality and sportsmanship, for discriminating sportsmen and their families.' }
    ],
    rooms: [
      { n: 'Islandview Deluxe King', d: 'King bed, queen sofa bed and a private balcony or terrace, with views of the pool, marina and gardens.', img: 'room-king' },
      { n: 'Islandview Deluxe Two Queens', d: 'Two queen beds, table and chairs, private balcony or terrace, decorated in island colours.', img: 'room-queens' },
      { n: 'Waterfront Cottage', d: 'Set among towering palms and hibiscus gardens, with kitchenette and an island bar counter. Step off your patio and onto the docks.', img: 'cottage' },
      { n: 'Poolview Penthouse Suite', d: 'King bedroom, full living room with pull-out queen, wet bar and a balcony overlooking the marina or pool.', img: 'suite' }
    ],
    marina: [['75', 'slips'], ['140 ft', 'max LOA'], ['9 ft', 'controlling depth, MLW'], ['4', 'docks, A to D'], ['24 hr', 'security patrol'], ['On site', 'Bahamas Customs']],
    crossings: [
      { port: 'Lake Worth Inlet', city: 'Palm Beach', lat: 26.7725, lon: -80.0238, course: '329°T / 149°T', nm: 74.3 },
      { port: 'Boca Raton', city: 'Boca Raton', lat: 26.3347, lon: -80.065, course: '312°T / 132°T', nm: 55.4 },
      { port: 'Port Everglades', city: 'Ft. Lauderdale', lat: 26.0917, lon: -80.08, course: '299°T / 119°T', nm: 47.6 },
      { port: 'Government Cut', city: 'Miami', lat: 25.7667, lon: -80.0833, course: '275°T / 095°T', nm: 42.1 }
    ],
    dives: [
      { n: 'The Sapona', d: 'A ferro-cement ship grounded by a 1926 hurricane, half exposed in only 18 feet of water.' },
      { n: 'Atlantis Road', d: 'Large, square blocks in two nearly parallel lines. Geology or lost continent? Decide for yourself.' },
      { n: 'The Bimini Barge', d: 'Upright in less than 100 feet of water, a couple of football fields from the wall and the rush of the Gulf Stream.' },
      { n: 'Tuna Alley & Victory Reef', d: 'Wall diving at 60 to 100 feet, with overhangs, caverns and swim-throughs.' },
      { n: 'Rainbow Reef', d: 'A protected marine sanctuary in 15 to 25 feet. A long-time favourite of photographers.' },
      { n: 'Great Hammerhead Safaris', d: 'A limited season each year, November to April, with Neal Watson’s Bimini Scuba Center.' }
    ],
    guide: [
      { n: 'Radio Beach', d: 'Bimini’s most legendary sugar-soft sand beach, across the street.', ring: 0, a: 300 },
      { n: 'Dolphin House', d: 'Ashley Saunders’ house built from recycled seashore materials since 1993.', ring: 0, a: 20 },
      { n: 'Bimini Museum', d: 'Built in 1921 as the Commissioner’s office and jail, with photographs of Ernest Hemingway.', ring: 0, a: 200 },
      { n: 'Bimini Craft Center', d: '17 stalls offering authentically Bahamian products.', ring: 0, a: 110 },
      { n: 'Fountain of Youth', d: 'A small well believed to have been visited by Ponce de León in 1513. South Bimini.', ring: 1, a: 160 },
      { n: 'Ansil Saunders Boat Yard', d: 'Workshop of the creator of “The Bimini Bonefisher”.', ring: 2, a: 30 },
      { n: 'Bimini Nature Trail', d: 'A hiking trail through Bimini’s plants and animals in their natural environment. South Bimini.', ring: 2, a: 190 },
      { n: 'Bimini Biological Field Station', d: 'The Shark Lab. Tours organized through Bimini Scuba Center. South Bimini.', ring: 3, a: 150 }
    ],
    rings: ['Short walk', '1 mile', '2 miles', '3 miles'],
    adventures: {
      boat: { label: 'Arriving by boat', lede: 'Clear Customs on property, tie up, and walk to dinner.', picks: [['Book a slip', 'Dockwa reservations for 75 slips, up to 140 ft LOA.', 'slip'], ['Customs on the dock', 'An on-property Bahamas Customs office, with Immigration across the street.', ''], ['Tonight’s table', 'The Seafood Company is upstairs at the head of the docks.', 'index.html#tonight'], ['Provision at Outfitters', 'Ice, bait, liquor and sundries by the front gate.', 'map.html']] },
      fish: { label: 'Fishing adventure', lede: 'The Big Game Fishing Capital of the World, since the 1930s.', picks: [['Offshore charters', 'Adrenaline Adventures runs the 50-foot sportfish “Jezebel” from the club.', ''], ['Bonefish the flats', 'Catch and release with the legends of Bimini bonefishing.', ''], ['Your catch, cooked', 'Bring your cleaned catch 2 hours before dining and the kitchen takes it from there.', 'menus.html?m=lunch-dinner'], ['Tournaments', 'Bimini Deep Drop, July 9 to 11, 2027.', '']] },
      dive: { label: 'Diving vacation', lede: 'Six dive boats leave from the foot of the property.', picks: [['Neal Watson’s Bimini Scuba Center', 'A PADI Dive Center on site, with a 60-foot glass bottom boat.', 'dive'], ['Great Hammerhead Safaris', 'November to April, limited availability.', 'dive'], ['The Sapona & reef sharks', 'Snorkel and dive a 1911 concrete ship.', ''], ['Atlantis Road', 'Snorkel the famous underwater stones.', '']] },
      romance: { label: 'Romantic getaway', lede: 'Sunsets, cottages on the docks and Saturday’s prime rib.', picks: [['Waterfront cottage', 'Step off your patio and onto the docks at daybreak.', 'stay'], ['Prime Rib Saturday', 'Date night, with a lover’s music mix.', 'weekend.html#sat'], ['Radio Beach at sunset', 'Across the street, footsteps from the gate.', ''], ['Weddings on the Great Lawn', 'Intimate events for a chosen few, or a sit-down dinner for 60.', '']] },
      family: { label: 'Family vacation', lede: 'Pool, pizza and the resident sharks at the cleaning table.', picks: [['Bimini Pizza by the pool', 'Hand-made, every day from noon.', 'pizza.html'], ['Kids menu', 'Children 6 and under eat free when parents dine in the restaurant with an entrée or sandwich.', 'menus.html?m=kids'], ['Game room', 'Billiards, ping-pong, foosball, ring toss and horseshoes.', 'map.html'], ['Snorkel trips', 'Wild dolphins, stingrays and reefs with the Scuba Center.', 'dive']] }
    }
  };

  var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var filters = [['all', 'Everything'], ['favourite', 'Club favourites'], ['seafood', 'From the sea'], ['land', 'From the land'], ['plant', 'Plant-based'], ['kids', 'Kids']];

  return {
    biz: biz, days: days, dayOrder: dayOrder, byDow: byDow, eventTypes: eventTypes, recurring: recurring, filters: filters, map: map, resort: resort, slug: slug,
    // Everything under `content` can be edited in Big Game Management.
    content: { contact: { phone: biz.phone, email: biz.email }, text: text, img: img, venues: venues, week: week, exceptions: exceptions, menus: menus, events: events, notices: notices, qr: qr, soldOut: {}, featured: {}, schedule: [] }
  };
});

;
/* Big Game concept store. One localStorage document shared by the public guide and Big Game Management.
   live = what guests see. draft = what staff are editing. Publish copies draft to live and tells every open tab. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./data.js'));
  else root.BG = factory(root.BGDATA);
})(typeof self !== 'undefined' ? self : this, function (D) {
  var BG = { KEY: 'bgc-demo-v1', GUEST: 'bgc-guest-v1', VERSION: 5, TZ: 'America/Nassau' };
  var hasWin = typeof window !== 'undefined';
  var mem = {}; // fallback when localStorage is unavailable (private mode, Node)
  var ls = {
    get: function (k) { try { return hasWin ? window.localStorage.getItem(k) : mem[k] || null; } catch (e) { return mem[k] || null; } },
    set: function (k, v) { try { if (hasWin) window.localStorage.setItem(k, v); else mem[k] = v; return true; } catch (e) { mem[k] = v; return false; } },
    del: function (k) { try { if (hasWin) window.localStorage.removeItem(k); } catch (e) { } delete mem[k]; }
  };
  var clone = BG.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  BG.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  BG.seed = function () { return clone(D.content); };

  /* ---------- state ---------- */
  var state = null, subs = [], chan = null;
  function fresh() { return { v: BG.VERSION, rev: 0, live: BG.seed(), draft: BG.seed(), dirty: false, publishedAt: null, savedAt: null, log: [] }; }
  function read() {
    var raw = ls.get(BG.KEY), s = null;
    if (raw) { try { s = JSON.parse(raw); } catch (e) { s = null; } }
    if (!s || s.v !== BG.VERSION || !s.live || !s.draft) s = fresh();
    return s;
  }
  function write() { state.v = BG.VERSION; return ls.set(BG.KEY, JSON.stringify(state)); }
  BG.state = function () { if (!state) state = read(); return state; };
  BG.reload = function () { state = read(); return state; };
  BG.preview = hasWin && /[?&]preview=1/.test(window.location.search);
  BG.content = function (which) { var s = BG.state(); return (which || (BG.preview ? 'draft' : 'live')) === 'draft' ? s.draft : s.live; };
  BG.isCustom = function () { return BG.state().rev > 0 || BG.state().dirty; };

  function emit(type, local) {
    subs.slice().forEach(function (fn) { try { fn(type, local); } catch (e) { if (hasWin && window.console) console.error(e); } });
  }
  function tell(type) {
    emit(type, true);
    try { if (chan) chan.postMessage({ type: type, rev: state.rev, at: Date.now() }); } catch (e) { }
  }
  BG.on = function (fn) { subs.push(fn); return function () { subs = subs.filter(function (f) { return f !== fn; }); }; };
  if (hasWin) {
    try { if ('BroadcastChannel' in window) { chan = new BroadcastChannel('bgc-demo'); chan.onmessage = function (ev) { BG.reload(); emit(ev.data && ev.data.type || 'publish', false); }; } } catch (e) { chan = null; }
    window.addEventListener('storage', function (ev) { if (ev.key === BG.KEY) { BG.reload(); emit('publish', false); } if (ev.key === BG.GUEST) emit('guest', false); });
  }

  /* ---------- editing ---------- */
  BG.edit = function (fn, note) {           // mutate the draft
    var s = BG.state(); fn(s.draft); s.dirty = true; s.savedAt = Date.now();
    var ok = write(); if (note) BG.log(note, true); tell('draft'); return ok;
  };
  BG.setDraft = function (draft) { var s = BG.state(); s.draft = clone(draft); s.dirty = JSON.stringify(s.draft) !== JSON.stringify(s.live); s.savedAt = Date.now(); var ok = write(); tell('draft'); return ok; };
  BG.publish = function (note) {
    var s = BG.state(); s.live = clone(s.draft); s.dirty = false; s.rev += 1; s.publishedAt = Date.now();
    BG.log(note || 'Published changes to the dining guide', true); var ok = write(); tell('publish'); return ok;
  };
  BG.discard = function () { var s = BG.state(); s.draft = clone(s.live); s.dirty = false; write(); tell('draft'); };
  BG.reset = function () { ls.del(BG.KEY); state = fresh(); write(); tell('publish'); };
  BG.log = function (msg, quiet) { var s = BG.state(); s.log.unshift({ t: Date.now(), msg: msg }); s.log = s.log.slice(0, 30); if (!quiet) write(); };
  BG.changes = function () {                // human list of what differs between draft and live
    var s = BG.state(), out = [], a = s.live, b = s.draft;
    D.dayOrder.forEach(function (id) { if (JSON.stringify(a.week[id]) !== JSON.stringify(b.week[id])) out.push(b.week[id].day + ': ' + b.week[id].name); });
    Object.keys(b.venues).forEach(function (id) { if (JSON.stringify(a.venues[id]) !== JSON.stringify(b.venues[id])) out.push(b.venues[id].short + ' details'); });
    if (JSON.stringify(a.menus) !== JSON.stringify(b.menus) || JSON.stringify(a.soldOut) !== JSON.stringify(b.soldOut) || JSON.stringify(a.featured) !== JSON.stringify(b.featured) || JSON.stringify(a.schedule) !== JSON.stringify(b.schedule)) out.push('Menus');
    if (JSON.stringify(a.exceptions) !== JSON.stringify(b.exceptions)) out.push('Schedule changes');
    if (JSON.stringify(a.events) !== JSON.stringify(b.events)) out.push('Events');
    if (JSON.stringify(a.notices) !== JSON.stringify(b.notices)) out.push('Announcements');
    if (JSON.stringify(a.text) !== JSON.stringify(b.text) || JSON.stringify(a.img) !== JSON.stringify(b.img)) out.push('Website text and photos');
    if (JSON.stringify(a.qr) !== JSON.stringify(b.qr)) out.push('QR code destinations');
    return out;
  };

  /* ---------- time (always America/Nassau) ---------- */
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  BG.pad = pad;
  BG.keyOf = function (y, m, d) { return y + '-' + pad(m) + '-' + pad(d); };
  BG.parseKey = function (k) { var p = k.split('-'); return { y: +p[0], m: +p[1], d: +p[2] }; };
  BG.dow = function (k) { var p = BG.parseKey(k); return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay(); };
  BG.addDays = function (k, n) { var p = BG.parseKey(k), t = new Date(Date.UTC(p.y, p.m - 1, p.d + n)); return BG.keyOf(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); };
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  BG.fmtDate = function (k, style) {
    var p = BG.parseKey(k), dw = D.days[BG.dow(k)];
    if (style === 'short') return dw.slice(0, 3) + ' ' + MON[p.m - 1].slice(0, 3) + ' ' + p.d;
    if (style === 'md') return MON[p.m - 1].slice(0, 3) + ' ' + p.d;
    return dw + ', ' + MON[p.m - 1] + ' ' + p.d;
  };
  BG.mins = function (hm) { if (!hm) return null; var p = hm.split(':'); return +p[0] * 60 + +p[1]; };
  BG.fmtTime = function (hm) {
    if (!hm) return ''; var m = BG.mins(hm); if (m >= 1440) return 'midnight'; if (m === 720) return 'noon';
    var h = Math.floor(m / 60), mi = m % 60, ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12; return h12 + (mi ? ':' + pad(mi) : ':00') + ' ' + ap;
  };
  BG.nowOverride = null;
  if (hasWin) { var mm = /[?&]now=(\d{4}-\d\d-\d\dT\d\d:\d\d)/.exec(window.location.search); if (mm) BG.nowOverride = mm[1]; }
  BG.now = function () {
    var y, m, d, h, mi;
    if (BG.nowOverride) { var o = /(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(BG.nowOverride); y = +o[1]; m = +o[2]; d = +o[3]; h = +o[4]; mi = +o[5]; }
    else {
      var parts = {}; try {
        new Intl.DateTimeFormat('en-US', { timeZone: BG.TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
        y = +parts.year; m = +parts.month; d = +parts.day; h = +parts.hour % 24; mi = +parts.minute;
      } catch (e) { var t = new Date(); y = t.getFullYear(); m = t.getMonth() + 1; d = t.getDate(); h = t.getHours(); mi = t.getMinutes(); }
    }
    var key = BG.keyOf(y, m, d);
    return { y: y, m: m, d: d, h: h, mi: mi, key: key, dow: BG.dow(key), mins: h * 60 + mi, clock: BG.fmtTime(pad(h) + ':' + pad(mi)) };
  };

  /* ---------- opening status from published hours ---------- */
  BG.periods = function (venue, dow) { return (venue.hours || []).filter(function (p) { return p.days.indexOf(dow) > -1; }).map(function (p) { return { label: p.label, from: BG.mins(p.from), to: BG.mins(p.to), f: p.from, t: p.to }; }).sort(function (a, b) { return a.from - b.from; }); };
  BG.status = function (venue, now) {
    now = now || BG.now();
    var closed = (venue.closures || []).filter(function (c) { return c.date === now.key; })[0];
    if (closed) return { open: false, label: 'Closed today', detail: closed.note || '', tone: 'closed' };
    var ps = BG.periods(venue, now.dow), cur = ps.filter(function (p) { return now.mins >= p.from && now.mins < p.to; })[0];
    if (cur) {
      var last = cur; ps.forEach(function (p) { if (p.from === last.to) last = p; });   // back-to-back services stay "open"
      var soon = last.to - now.mins <= 45 && last === cur;
      return { open: true, label: soon ? 'Closing soon' : 'Open now', detail: (cur.label !== 'Open' ? cur.label + ' until ' : 'Until ') + BG.fmtTime(cur.t), tone: soon ? 'soon' : 'open', period: cur };
    }
    var next = ps.filter(function (p) { return p.from > now.mins; })[0];
    if (next) return { open: false, label: 'Opens ' + BG.fmtTime(next.f), detail: next.label !== 'Open' ? next.label + ' service' : 'Today', tone: 'later' };
    var tm = BG.periods(venue, (now.dow + 1) % 7)[0];
    return { open: false, label: 'Closed', detail: tm ? 'Opens tomorrow at ' + BG.fmtTime(tm.f) : '', tone: 'closed' };
  };
  BG.hoursRows = function (venue) {          // collapse to readable rows
    var rows = [], names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    (venue.hours || []).forEach(function (p) {
      var days = p.days.length === 7 ? 'Daily' : p.days.map(function (d) { return names[d]; }).join(', ');
      if (p.days.length > 2 && p.days.length < 7) { var seq = p.days.slice(); days = names[seq[0]] + ' to ' + names[seq[seq.length - 1]]; }
      if (p.days.length === 2) days = names[p.days[0]] + ' & ' + names[p.days[1]];
      rows.push({ label: p.label === 'Open' ? days : p.label, sub: p.label === 'Open' ? '' : days, time: BG.fmtTime(p.from) + ' to ' + BG.fmtTime(p.to) });
    });
    return rows;
  };

  /* ---------- the night's feature, with date-specific changes ---------- */
  BG.featureOn = function (content, key) {
    var dow = BG.dow(key), id = D.byDow[dow], base = content.week[id];
    var ex = (content.exceptions || []).filter(function (e) { return e.date === key; })[0];
    var f = base, flag = '';
    if (ex && ex.type === 'special') { f = Object.assign({ id: id, dow: dow, day: base.day, src: ex.srcRef || null }, ex); flag = 'special'; }
    else if (ex && ex.type === 'cancel') { f = Object.assign({}, base, { cancelled: true, changeNote: ex.note || 'Not running on this date.' }); flag = 'cancel'; }
    else if (ex && ex.type === 'change') { f = Object.assign({}, base, ex.patch || {}, { changeNote: ex.note || '' }); flag = 'change'; }
    return { key: key, dow: dow, dayId: id, f: f, base: base, flag: flag, ex: ex || null };
  };
  BG.timeLabel = function (f) {
    if (f.from && f.to) return BG.fmtTime(f.from) + ' to ' + BG.fmtTime(f.to);
    if (f.timeNote) return f.timeNote;
    if (f.from) return 'From ' + BG.fmtTime(f.from);
    return 'Ask the restaurant for tonight’s serving time';
  };
  BG.week = function (content, now, n) { now = now || BG.now(); var out = []; for (var i = 0; i < (n || 7); i++) out.push(BG.featureOn(content, BG.addDays(now.key, i))); return out; };
  BG.nextDow = function (now, dow) { var k = now.key; for (var i = 0; i < 7; i++) { if (BG.dow(k) === dow) return k; k = BG.addDays(k, 1); } return k; };
  BG.weekend = function (now) {               // this coming Friday and Saturday (still "this weekend" on Saturday)
    now = now || BG.now();
    var sat = BG.nextDow(now, 6), fri = BG.addDays(sat, -1);
    return { fri: fri, sat: sat };
  };

  /* ---------- menus ---------- */
  BG.items = function (content) { var out = []; content.menus.forEach(function (m) { m.sections.forEach(function (s) { s.items.forEach(function (it) { out.push({ item: it, menu: m, section: s }); }); }); }); return out; };
  BG.findItem = function (content, id) { return BG.items(content).filter(function (r) { return r.item.id === id; })[0] || null; };
  BG.money = function (n) { if (n === '' || n == null) return ''; if (typeof n === 'string') return n; return '$' + (Math.round(n * 100) % 100 === 0 ? n.toFixed(0) : n.toFixed(2)); };
  BG.priceOf = function (content, item, now) {   // applies scheduled price changes that are due
    now = now || BG.now(); var price = item.price;
    (content.schedule || []).filter(function (s) { return s.itemId === item.id && s.date <= now.key; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (s) { price = s.price; });
    return price;
  };
  BG.priceLabel = function (content, item, now) {
    if (item.prices) return item.prices.map(function (p) { return p.label + ' ' + BG.money(p.price); }).join(' · ');
    var p = BG.priceOf(content, item, now); return p === '' || p == null ? '' : BG.money(p);
  };
  BG.isFeatured = function (content, item) { return !!(content.featured && content.featured[item.id]) || item.tags.indexOf('favourite') > -1; };
  BG.isSoldOut = function (content, item) { return !!(content.soldOut && content.soldOut[item.id]); };

  /* ---------- guest: Dockside Picks and saved nights ---------- */
  BG.guest = function () { var g = null; try { g = JSON.parse(ls.get(BG.GUEST) || 'null'); } catch (e) { } if (!g || !g.picks) g = { picks: [], plan: [] }; if (!g.plan) g.plan = []; return g; };
  function saveGuest(g) { ls.set(BG.GUEST, JSON.stringify(g)); emit('guest', true); try { if (chan) chan.postMessage({ type: 'guest' }); } catch (e) { } }
  BG.togglePick = function (id) { var g = BG.guest(), i = g.picks.indexOf(id); if (i > -1) g.picks.splice(i, 1); else g.picks.push(id); saveGuest(g); return i < 0; };
  BG.hasPick = function (id) { return BG.guest().picks.indexOf(id) > -1; };
  BG.clearPicks = function () { var g = BG.guest(); g.picks = []; saveGuest(g); };
  BG.togglePlan = function (key) { var g = BG.guest(), i = g.plan.indexOf(key); if (i > -1) g.plan.splice(i, 1); else g.plan.push(key); g.plan.sort(); saveGuest(g); return i < 0; };
  BG.hasPlan = function (key) { return BG.guest().plan.indexOf(key) > -1; };
  BG.setPlan = function (keys) { var g = BG.guest(); g.plan = keys.slice().sort(); saveGuest(g); };

  /* ---------- calendar files ---------- */
  BG.icsFor = function (content, keys) {
    var esc = function (s) { return String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); };
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bimini Big Game Club//Dining Guide concept//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    keys.forEach(function (key) {
      var r = BG.featureOn(content, key), f = r.f, v = content.venues[f.venue] || content.venues.seafood, d = key.replace(/-/g, '');
      var desc = f.desc + (f.price ? '\n' + f.price : '') + (f.entertainment ? '\n' + f.entertainment : '') + '\n' + v.name + ', ' + D.biz.name + '. Call ' + D.biz.phone + '.';
      L.push('BEGIN:VEVENT', 'UID:' + key + '-' + r.dayId + '@biggame-concept', 'DTSTAMP:' + stamp);
      if (f.from) {
        var end = f.to || '21:30';
        L.push('DTSTART;TZID=' + BG.TZ + ':' + d + 'T' + f.from.replace(':', '') + '00', 'DTEND;TZID=' + BG.TZ + ':' + d + 'T' + end.replace(':', '') + '00');
      } else { L.push('DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + BG.addDays(key, 1).replace(/-/g, '')); }
      L.push('SUMMARY:' + esc(f.name + ' at Big Game Club'), 'LOCATION:' + esc(v.name + ', ' + D.biz.name + ', ' + D.biz.town), 'DESCRIPTION:' + esc(desc), 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  };

  BG.img = function (v, small) { if (!v) return ''; if (/^(data:|https?:|blob:)/.test(v)) return v; return 'img/' + v + (small ? '-s' : '') + '.webp'; };
  BG.D = D;
  return BG;
});

;
/* Big Game concept: hand-built SVG illustration and icon set. Everything inherits currentColor. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BGA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var A = {};
  var S = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';

  /* ---------- small UI icons (24 grid, 1.7 stroke) ---------- */
  var I = {
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s6.5-5.6 6.5-11A6.5 6.5 0 0 0 5.500 10c0 5.400 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
    phone: '<path d="M6.200 3.500h3l1.400 4-2 1.500a12 12 0 0 0 6.400 6.400l1.500-2 4 1.400v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.200 5.700a2 2 0 0 1 2-2.200z"/>',
    share: '<path d="M12 15V3.500M8 7l4-3.500L16 7"/><path d="M6 11.500H5a1.500 1.500 0 0 0-1.500 1.500v6A1.500 1.500 0 0 0 5 20.500h14a1.500 1.500 0 0 0 1.500-1.500v-6a1.500 1.500 0 0 0-1.500-1.500h-1"/>',
    cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    heart: '<path d="M12 20.500s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.500a4.300 4.300 0 0 1 7.500 2.800c0 5.600-7.500 10.200-7.500 10.200z"/>',
    search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
    x: '<path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/>',
    menu: '<path d="M3.500 7h17M3.500 12h17M3.500 17h11"/>',
    chev: '<path d="m9 5.500 6.500 6.500L9 18.500"/>',
    down: '<path d="m5.500 9 6.500 6.500L18.500 9"/>',
    check: '<path d="m4.500 12.500 5 5 10-11"/>',
    anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v13.500M8 11h8M4.500 14a7.500 7.500 0 0 0 15 0"/>',
    copy: '<rect x="8.500" y="8.500" width="12" height="12" rx="2"/><path d="M15.500 8.500V5.500a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
    print: '<path d="M7 8.500V3.500h10v5"/><rect x="3.500" y="8.500" width="17" height="8" rx="1.500"/><path d="M7 13.500h10v7H7z"/>',
    qr: '<rect x="3.500" y="3.500" width="6.500" height="6.500"/><rect x="14" y="3.500" width="6.500" height="6.500"/><rect x="3.500" y="14" width="6.500" height="6.500"/><path d="M14 14h3v3h-3zM20.500 14v3M17 20.500h3.500v-1.500M14 20.500v-1"/>',
    music: '<path d="M9 17.500V5.500l10-2v12"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>',
    glass: '<path d="M5 4h14l-7 8.500zM12 12.500v7.500M8 20.500h8"/>',
    fork: '<path d="M7 3v6.500a2.500 2.500 0 0 0 5 0V3M9.500 3v18M17 21V3c-2.500 1.500-3.500 4.500-3.500 8.500H17"/>',
    download: '<path d="M12 3.500v11.500M7.500 11l4.500 4.500 4.500-4.500M4.500 20.500h15"/>',
    eye: '<path d="M2.500 12s3.500-6.500 9.500-6.500 9.500 6.500 9.500 6.500-3.500 6.500-9.500 6.500S2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    undo: '<path d="M8 5.500 3.500 10 8 14.500"/><path d="M3.500 10h10.500a6 6 0 0 1 0 12h-3"/>',
    plus: '<path d="M12 4.500v15M4.500 12h15"/>',
    trash: '<path d="M4.500 6.500h15M9.500 6.500V4h5v2.500M6.500 6.500l1 14h9l1-14"/>',
    edit: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z"/><path d="m14 6.500 3.500 3.500"/>',
    star: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
    map: '<path d="M3.500 6.500 9 4l6 2.500 5.500-2.500v13.500L15 20l-6-2.500-5.500 2.500z"/><path d="M9 4v13.500M15 6.500V20"/>',
    home: '<path d="M4 11 12 4l8 7"/><path d="M6 9.500V20h12V9.500"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.700v.2"/>',
    moon: '<path d="M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/>',
    boat: '<path d="M3 15.500h18l-2.500 4.500h-13z"/><path d="M6.500 15.500V11h6.500l3 4.500M9 11V7.500h3"/>',
    ext: '<path d="M10 5H5v14h14v-5M13.500 4.500h6v6M19.500 4.500 11 13"/>',
    wave: '<path d="M2.500 9c2.400 0 2.400 2 4.800 2s2.400-2 4.700-2 2.400 2 4.800 2 2.400-2 4.700-2M2.500 15c2.400 0 2.400 2 4.800 2s2.400-2 4.700-2 2.400 2 4.800 2 2.400-2 4.700-2"/>',
    bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15z"/><path d="M10 20.500a2 2 0 0 0 4 0"/>',
    grid: '<rect x="3.500" y="3.500" width="7" height="7" rx="1"/><rect x="13.500" y="3.500" width="7" height="7" rx="1"/><rect x="3.500" y="13.500" width="7" height="7" rx="1"/><rect x="13.500" y="13.500" width="7" height="7" rx="1"/>',
    photo: '<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.800"/><path d="m4 17.500 5-4.500 4 3 3-2.500 4.500 4"/>',
    play: '<path d="M7 4.500v15l12-7.500z"/>',
    send: '<path d="M21 3.500 10.500 14M21 3.500l-6.500 17-4-7.500-7.500-4z"/>',
    pin2: '<path d="M12 21v-7M7.500 4.500h9l-1 5.500 3 4h-13l3-4z"/>',
    phoneFrame: '<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M10.500 18.500h3"/>',
    desktop: '<rect x="2.500" y="4" width="19" height="12.500" rx="1.500"/><path d="M8.500 20.500h7M12 16.500v4"/>',
    wa: '<path fill="currentColor" stroke="none" d="M12 2.500A9.400 9.400 0 0 0 3.900 16.600L2.600 21.400l4.900-1.300A9.400 9.400 0 1 0 12 2.500zm0 1.700a7.700 7.700 0 1 1-3.900 14.300l-.3-.2-2.900.8.8-2.800-.2-.3A7.700 7.700 0 0 1 12 4.200zM8.700 7.600c-.2 0-.4 0-.6.300-.2.200-.9.800-.9 2s.9 2.400 1 2.500c.1.200 1.700 2.700 4.200 3.700 2.100.8 2.500.7 2.900.6.500 0 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200l-.4-.3-1.500-.7c-.2-.1-.4-.1-.6.100l-.7.900c-.1.100-.3.200-.5.100-.2-.1-1-.4-1.800-1.100-.7-.6-1.100-1.400-1.300-1.600-.1-.2 0-.4.100-.5l.4-.4.200-.4c.1-.2 0-.3 0-.4l-.7-1.700c-.2-.4-.3-.4-.5-.4z"/>'
  };
  A.icon = function (n, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="20" height="20" ' + S + ' stroke-width="1.700" aria-hidden="true">' + (I[n] || '') + '</svg>'; };

  /* ---------- the marlin ---------- */
  A.marlin = function (cls) {
    return '<svg class="marlin ' + (cls || '') + '" viewBox="0 0 420 210" aria-hidden="true">' +
      // body
      '<path class="m-body" fill="currentColor" d="M6 104c30-3 62-5 96-8 6-10 16-20 30-25 22-8 54-7 86-1 40 7 78 17 112 22 16-20 34-38 58-52-7 22-12 42-10 60 2 20 10 40 22 62-26-14-46-32-64-52-30 12-64 26-104 34-36 7-72 8-98-2-12-5-20-14-24-24-4-2-10-6-16-9-28-2-58-3-88-5z"/>' +
      // dorsal sail
      '<path class="m-fin" fill="currentColor" d="M128 74c2-24 10-48 26-66 4 20 12 36 28 46 22 6 60 8 96 20-34-3-70-10-106-9-18 0-32 3-44 9z"/>' +
      // pectoral + pelvic + anal fins
      '<path class="m-fin" fill="currentColor" d="M150 134c14 18 30 38 52 52-8-22-18-40-30-54zM138 140c0 16 2 32 10 46 2-16 2-30 0-44zM268 146c8 12 18 20 30 26-4-12-8-22-14-30z"/>' +
      // belly highlight + eye + stripes
      '<path class="m-belly" fill="#fff" opacity=".9" d="M112 132c26 12 64 12 100 5 40-8 76-22 106-34-36 6-72 12-108 14-36 2-70 2-102-5 0 8 1 14 4 20z"/>' +
      '<circle cx="120" cy="100" r="5.500" fill="#fff"/><circle cx="121" cy="100" r="2.600" fill="#082D3A"/>' +
      '<g stroke="#fff" stroke-width="2.200" opacity=".28" stroke-linecap="round"><path d="M166 76v40M190 76v42M214 80v38M238 84v32M262 90v24M286 96v16"/></g>' +
      '</svg>';
  };

  /* ---------- sportfishing boat, side on ---------- */
  A.boat = function (cls) {
    return '<svg class="sboat ' + (cls || '') + '" viewBox="0 0 300 150" aria-hidden="true">' +
      '<g ' + S + ' stroke-width="1.600" opacity=".9"><path d="M150 62 96 6M150 62 216 4"/><path d="M168 40V10M168 10l14 6"/></g>' +                       // outriggers + antenna
      '<path fill="currentColor" d="M126 62h60l8 22h-76z" opacity=".55"/>' +                                                                               // flybridge windscreen
      '<path fill="currentColor" d="M118 58h78v5h-78z"/><path fill="currentColor" d="M130 40h54v4h-54z"/>' +                                                  // bridge deck + hardtop
      '<g ' + S + ' stroke-width="2"><path d="M134 44v14M180 44v14M156 44v14"/></g>' +
      '<path fill="#FFFCF5" d="M84 84h132l10 26H70z"/><path fill="currentColor" opacity=".8" d="M100 90h30l-3 12H96zM138 90h30v12h-30zM176 90h26l5 12h-31z"/>' +   // cabin + windows
      '<path fill="#FFFCF5" d="M8 104h282c-6 16-18 30-40 36H46C28 134 14 120 8 104z"/>' +                                                                    // hull
      '<path fill="currentColor" d="M22 124c8 8 16 13 26 16h202c12-3 22-9 30-16z"/>' +                                                                        // bottom paint
      '<path ' + S + ' stroke-width="2" d="M8 104h282"/><path ' + S + ' stroke-width="1.600" d="M226 104c18-6 36-8 60-6M250 99v5M270 98v6"/>' +                  // sheer + bow rail
      '<path fill="currentColor" d="M20 96h44v8H16z" opacity=".6"/>' +                                                                                       // cockpit coaming
      '<g ' + S + ' stroke-width="1.600"><path d="M30 96 20 62M44 96 38 66"/></g>' +                                                                           // rods
      '</svg>';
  };

  /* ---------- compass rose ---------- */
  A.compass = function (cls, letters) {
    var p = '', i, a, r;
    for (i = 0; i < 32; i++) { a = i * 11.250 * Math.PI / 180; r = i % 8 === 0 ? 0 : i % 4 === 0 ? 62 : i % 2 === 0 ? 72 : 80; if (r) p += '<path d="M' + (100 + Math.sin(a) * r).toFixed(1) + ' ' + (100 - Math.cos(a) * r).toFixed(1) + 'L' + (100 + Math.sin(a) * 88).toFixed(1) + ' ' + (100 - Math.cos(a) * 88).toFixed(1) + '"/>'; }
    var star = function (len, wid, rot, op) { var s = ''; for (i = 0; i < 4; i++) s += '<path transform="rotate(' + (rot + i * 90) + ' 100 100)" d="M100 ' + (100 - len) + 'L' + (100 + wid) + ' 100 100 100z" fill="currentColor" opacity="' + op + '"/><path transform="rotate(' + (rot + i * 90) + ' 100 100)" d="M100 ' + (100 - len) + 'L' + (100 - wid) + ' 100 100 100z" fill="none" stroke="currentColor" stroke-width="1.200" opacity="' + op + '"/>'; return s; };
    return '<svg class="compass ' + (cls || '') + '" viewBox="0 0 200 200" aria-hidden="true"><g ' + S + ' stroke-width="1.200"><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="88"/><circle cx="100" cy="100" r="54" opacity=".5"/>' + p + '</g>' +
      star(50, 9, 45, .55) + star(84, 12, 0, 1) + '<circle cx="100" cy="100" r="5" fill="currentColor"/>' +
      (letters === false ? '' : '<g fill="currentColor" font-family="Fraunces, Georgia, serif" font-size="15" font-weight="700" text-anchor="middle"><text x="100" y="9" dy="-2">N</text></g>') + '</svg>';
  };

  /* ---------- line illustrations for each night (120 grid) ---------- */
  var L = {
    crab: '<ellipse cx="60" cy="72" rx="26" ry="17"/><path d="M48 58v-8M72 58v-8"/><circle cx="48" cy="47" r="2.500" fill="currentColor"/><circle cx="72" cy="47" r="2.500" fill="currentColor"/>' +
      '<path d="M36 66c-10-2-16-10-16-20M84 66c10-2 16-10 16-20"/><path d="M20 46c-8-4-10-14-4-22 2 6 6 9 11 10-1-5 1-10 5-13 4 9 0 20-12 25zM100 46c8-4 10-14 4-22-2 6-6 9-11 10 1-5-1-10-5-13-4 9 0 20 12 25z"/>' +
      '<path d="M37 78 20 84l-6 12M38 84l-14 9-2 12M44 88l-8 12 2 10M83 78l17 6 6 12M82 84l14 9 2 12M76 88l8 12-2 10"/><path d="M52 76c5 3 11 3 16 0"/>',
    taco: '<path d="M12 84c0-30 22-52 48-52s48 22 48 52z"/><path d="M22 84c0-24 17-41 38-41s38 17 38 41"/><path d="M24 50c3-8 10-6 11-13 6 4 12-2 16-6 4 6 11 2 15-2 3 7 11 4 14 10 6-1 10 5 14 9"/><circle cx="46" cy="66" r="2" fill="currentColor"/><circle cx="62" cy="58" r="2" fill="currentColor"/><circle cx="76" cy="68" r="2" fill="currentColor"/><path d="M52 74l6-4M68 76l5-5M38 76l4-5"/><path d="M8 92h104"/>',
    flame: '<path d="M60 14c4 14 22 22 22 44 0 14-10 24-22 24S38 72 38 58c0-10 6-16 10-24 2 6 5 9 8 10-2-12 0-22 4-30z"/><path d="M60 50c2 6 9 9 9 17a9 9 0 0 1-18 0c0-5 3-8 5-12 1 3 2 4 4 5-1-4-1-7 0-10z"/><path d="M18 92h84M24 100h72M30 108h60M34 92v16M60 92v16M86 92v16"/>',
    pasta: '<path d="M22 70h76c0 22-17 36-38 36S22 92 22 70z"/><path d="M14 70h92"/><path d="M34 70c0-12 8-20 18-20s14 8 12 14-10 6-10 0M52 70c2-16 14-24 26-20s10 16 2 18-8-8-2-8M70 70c8-4 16-2 18 0"/><path d="M84 12v22a5 5 0 0 0 10 0V12M89 12v40M79 12v20M99 12v20"/>',
    fish: '<path d="M10 60c14-20 34-30 54-30 14 0 26 6 34 14 4-6 8-10 14-12-2 10-2 18 0 28-6-2-10-6-14-12-8 8-20 14-34 14-20 0-40-10-54-30z" transform="translate(0 4)"/><circle cx="30" cy="60" r="3" fill="currentColor"/><path d="M44 48c4 8 4 22 0 30M58 44c4 9 4 26 0 36M72 46c3 8 3 22 0 30M22 68c3 2 6 2 9 0"/><path d="M54 34c6-10 14-14 24-14-2 6-2 10 0 14"/>',
    coupe: '<path d="M30 28h60c0 20-13 34-30 34S30 48 30 28z"/><path d="M60 62v34M42 100h36M36 38h48"/><circle cx="52" cy="22" r="2.500"/><circle cx="66" cy="14" r="3"/><circle cx="74" cy="24" r="2"/><circle cx="60" cy="48" r="1.500" fill="currentColor"/><circle cx="50" cy="44" r="1.500" fill="currentColor"/><circle cx="70" cy="46" r="1.500" fill="currentColor"/>',
    lobster: '<path d="M52 44h16l4 12-4 30H52l-4-30z"/><path d="M50 62h20M50 72h20M52 82h16"/><path d="M52 86l-10 18 12-4 6 8 6-8 12 4-10-18"/><path d="M54 44c-2-10-8-16-18-18M66 44c2-10 8-16 18-18"/><path d="M36 26c-10 2-18-4-18-14 6 1 9 4 11 8 0-6 3-10 9-12 2 8 2 14-2 18zM84 26c10 2 18-4 18-14-6 1-9 4-11 8 0-6-3-10-9-12-2 8-2 14 2 18z"/><path d="M56 44c-6-14-14-24-26-32M64 44c6-14 14-24 26-32"/><path d="M48 58l-14 4M48 66l-16 8M72 58l14 4M72 66l16 8"/><circle cx="56" cy="50" r="1.600" fill="currentColor"/><circle cx="64" cy="50" r="1.600" fill="currentColor"/>',
    cocktail: '<path d="M40 22c-2 20 2 34 12 44 5 5 8 10 8 18M80 22c2 20-2 34-12 44-5 5-8 10-8 18"/><path d="M40 22h40M44 100h32M60 84v16M43 40h34"/><path d="M68 30 84 6M80 22c2-8 10-12 18-10-2 8-8 12-18 10z"/><circle cx="52" cy="14" r="5"/><path d="M52 9V5M56 12l4-3"/>',
    rum: '<path d="M50 8h20v14H50zM48 22h24l2 14c8 4 12 10 12 20v52H34V56c0-10 4-16 12-20z"/><path d="M34 64h52M34 94h52"/><path d="M52 72c4 6 12 6 16 0M60 74v12"/>',
    pizza: '<path d="M60 108 18 30c26-14 58-14 84 0z"/><path d="M24 40c22-11 50-11 72 0"/><circle cx="52" cy="52" r="5.500"/><circle cx="72" cy="58" r="5"/><circle cx="60" cy="78" r="5"/><path d="M44 66l4 3M66 44l5-2M78 72l-4 4"/>',
    conch: '<path d="M22 70c0-24 18-44 44-44 20 0 34 12 34 28 0 14-10 24-24 24-10 0-18-6-18-16 0-8 6-13 13-13"/><path d="M22 70c6 18 22 28 42 28 14 0 26-6 34-16"/><path d="M34 44 24 34M46 34l-6-12M60 28l-2-14M76 30l4-12"/><path d="M40 82c8 6 20 8 32 4"/>',
    anchor: '<circle cx="60" cy="22" r="8"/><path d="M60 30v72M42 46h36M20 72c2 18 18 30 40 30s38-12 40-30M20 72l-6 10M20 72l10 6M100 72l6 10M100 72l-10 6"/>',
    steak: '<path d="M24 62c-4-22 14-38 38-38 22 0 38 12 38 30 0 22-20 40-44 40-16 0-28-12-32-32z"/><path d="M42 58c0-12 10-18 22-18 12 0 20 6 20 14 0 12-10 22-24 22-10 0-18-8-18-18z"/><circle cx="60" cy="56" r="5"/>',
    bell: '<path d="M30 80c0-28 10-48 30-48s30 20 30 48z"/><path d="M22 80h76M60 32v-8M54 88a6 6 0 0 0 12 0"/><circle cx="60" cy="20" r="4"/>',
    wheel: '<circle cx="60" cy="60" r="30"/><circle cx="60" cy="60" r="9"/><path d="M60 14v37M60 69v37M14 60h37M69 60h37M27 27l26 26M67 67l26 26M27 93l26-26M67 53l26-26"/>'
  };
  A.line = function (n, cls) { return '<svg class="lineart ' + (cls || '') + '" viewBox="0 0 120 120" ' + S + ' stroke-width="2.400" aria-hidden="true">' + (L[n] || L.fish) + '</svg>'; };
  A.lines = L;

  /* ---------- passport stamp ---------- */
  var stampN = 0;
  A.stamp = function (top, mid, bottom, cls) {
    var id = 'st' + (++stampN);
    return '<svg class="stamp ' + (cls || '') + '" viewBox="0 0 160 160" aria-hidden="true"><defs><path id="' + id + 'a" d="M22 80a58 58 0 0 1 116 0"/><path id="' + id + 'b" d="M26 86a54 54 0 0 0 108 0"/></defs>' +
      '<g fill="none" stroke="currentColor"><circle cx="80" cy="80" r="74" stroke-width="3"/><circle cx="80" cy="80" r="68" stroke-width="1"/><circle cx="80" cy="80" r="44" stroke-width="1" stroke-dasharray="2 4"/></g>' +
      '<g fill="currentColor" font-family="\'Instrument Sans\', Arial, sans-serif" font-weight="700" letter-spacing="3" text-anchor="middle"><text font-size="11"' + (top.length > 15 ? ' textLength="168" lengthAdjust="spacingAndGlyphs"' : '') + '><textPath href="#' + id + 'a" startOffset="50%"' + (top.length > 15 ? ' textLength="168" lengthAdjust="spacingAndGlyphs"' : '') + '>' + top + '</textPath></text><text font-size="10"' + (bottom.length > 15 ? ' textLength="156" lengthAdjust="spacingAndGlyphs"' : '') + '><textPath href="#' + id + 'b" startOffset="50%"' + (bottom.length > 15 ? ' textLength="156" lengthAdjust="spacingAndGlyphs"' : '') + '>' + bottom + '</textPath></text>' +
      '<text x="80" y="90" font-family="Fraunces, Georgia, serif" font-size="30" letter-spacing="1" font-weight="800">' + mid + '</text></g>' +
      '<g fill="currentColor"><path d="M14 80l5-3v6zM146 80l-5-3v6z"/></g></svg>';
  };

  /* ---------- international signal flags (decorative bunting) ---------- */
  var F = {
    B: '<path fill="#D9482B" d="M0 0h40l-9 14 9 14H0z"/>',
    I: '<rect width="40" height="28" fill="#F2C230"/><circle cx="20" cy="14" r="7.500" fill="#0b1b22"/>',
    G: '<rect width="40" height="28" fill="#F2C230"/><path fill="#1F5FA8" d="M6.700 0h6.600v28H6.700zM20 0h6.700v28H20zM33.300 0H40v28h-6.700z"/>',
    A: '<path fill="#FFFCF5" d="M0 0h20v28H0z"/><path fill="#1F5FA8" d="M20 0h20l-9 14 9 14H20z"/>',
    M: '<rect width="40" height="28" fill="#1F5FA8"/><path stroke="#FFFCF5" stroke-width="5" d="M0 0l40 28M40 0 0 28"/>',
    E: '<rect width="40" height="14" fill="#1F5FA8"/><rect y="14" width="40" height="14" fill="#D9482B"/>',
    C: '<rect width="40" height="28" fill="#1F5FA8"/><rect y="5.600" width="40" height="16.800" fill="#FFFCF5"/><rect y="11.200" width="40" height="5.600" fill="#D9482B"/>'
  };
  A.flags = function (word, cls) {
    var out = '', x = 10, n = 0;
    String(word).split('').forEach(function (ch) { if (ch === ' ') { x += 22; return; } if (!F[ch]) return; out += '<g transform="translate(' + x + ' ' + (10 + Math.sin(n * 1.300) * 3).toFixed(1) + ') rotate(' + (Math.sin(n * 2.100) * 4).toFixed(1) + ' 20 0)"><clipPath id="fl' + n + cls + '"><rect width="40" height="28"/></clipPath><g clip-path="url(#fl' + n + cls + ')">' + F[ch] + '</g><rect width="40" height="28" fill="none" stroke="rgba(0,0,0,.25)" stroke-width=".800"/></g>'; x += 50; n++; });
    return '<svg class="flags ' + (cls || '') + '" viewBox="0 0 ' + (x + 10) + ' 48" role="img" aria-label="Signal flags spelling ' + word + '"><path d="M0 8c' + (x / 3).toFixed(0) + ' 6 ' + (x * 2 / 3).toFixed(0) + ' 6 ' + (x + 10) + ' 0" fill="none" stroke="currentColor" stroke-width="1.200" opacity=".6"/>' + out + '</svg>';
  };

  /* ---------- palm frond ---------- */
  A.frond = function (cls, n) {
    var d = '', i, t, x, y, tx, ty, tl, len, k, ex, ey, P0 = [14, 150], P1 = [70, 10], P2 = [204, 62]; n = n || 17;
    for (i = 1; i <= n; i++) {
      t = i / (n + 1.500); x = (1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0]; y = (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1];
      tx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]); ty = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]); tl = Math.sqrt(tx * tx + ty * ty); tx /= tl; ty /= tl;
      len = 58 * Math.sin(Math.PI * Math.pow(t, .700)) + 12;
      for (k = -1; k <= 1; k += 2) {            // one leaflet either side of the rib, swept forward and drooping
        ex = x + (tx * .450 - ty * k * .890) * len; ey = y + (ty * .450 + tx * k * .890) * len + len * .300;
        d += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'Q' + (x + (tx * .500 - ty * k * .600) * len * .600).toFixed(1) + ' ' + (y + (ty * .500 + tx * k * .600) * len * .600 - 2).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
      }
    }
    return '<svg class="frond ' + (cls || '') + '" viewBox="-10 -20 250 220" aria-hidden="true" ' + S + '><path stroke-width="3.500" d="M14 150Q70 10 204 62"/><path stroke-width="4" d="' + d + '"/></svg>';
  };

  /* ---------- water ---------- */
  A.wave = function (cls) { return '<svg class="wave ' + (cls || '') + '" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 30c120-26 240-26 360 0s240 26 360 0 240-26 360 0 240 26 360 0v30H0z"/></svg>'; };
  A.sea = function (cls) {       // three drifting swells
    var w = function (y, amp, op, k) { var d = 'M0 ' + y, x; for (x = 0; x < 2880; x += 240) d += 'q60 ' + (-amp) + ' 120 0t120 0'; return '<path class="swell s' + k + '" d="' + d + 'V140H0z" fill="currentColor" opacity="' + op + '"/>'; };
    return '<svg class="sea ' + (cls || '') + '" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">' + w(38, 14, .35, 1) + w(58, 18, .55, 2) + w(84, 12, 1, 3) + '</svg>';
  };
  A.rope = function (cls) { return '<span class="rope ' + (cls || '') + '" aria-hidden="true"><i></i>' + A.line('anchor', 'rope-knot') + '<i></i></span>'; };

  return A;
});

;
/* Big Game concept: shared page behaviour (chrome, helpers, live re-render). */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, e = BG.esc;
  var U = window.BGU = {};
  var $ = U.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = U.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var qs = U.qs = new URLSearchParams(window.location.search);
  U.editMode = qs.get('edit') === '1';
  U.framed = qs.get('frame') === '1' || U.editMode;
  var reduce = U.reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (U.framed) document.documentElement.classList.add('is-framed');
  if (U.editMode) document.documentElement.classList.add('is-edit');

  /* ---------- helpers ---------- */
  var toastT;
  U.toast = function (msg) { var t = $('[data-toast]'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600); };
  U.copy = function (text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    return Promise.resolve(fallbackCopy(text));
  };
  function fallbackCopy(text) { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (err) { } ta.remove(); return ok; }
  U.download = function (name, data, mime) {
    var blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'text/plain' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    window.__lastDownload = { name: name, size: blob.size, type: blob.type };
  };
  U.abs = function (rel) { var u = new URL(rel, window.location.href); ['preview', 'edit', 'frame', 'now'].forEach(function (k) { u.searchParams.delete(k); }); return u.href; };
  U.pic = function (key, alt, o) {
    o = o || {}; var m = (window.BGIMG || {})[key];
    if (!key) return '';
    if (/^(data:|https?:|blob:)/.test(key) || !m) return '<img src="' + e(BG.img(key)) + '" alt="' + e(alt || '') + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + ' loading="' + (o.eager ? 'eager' : 'lazy') + '" decoding="async">';
    return '<img src="img/' + key + '-s.webp" srcset="img/' + key + '-s.webp ' + m[2] + 'w, img/' + key + '.webp ' + m[0] + 'w" sizes="' + (o.sizes || '(max-width: 760px) 100vw, 50vw') + '" width="' + m[0] + '" height="' + m[1] + '" alt="' + e(alt || '') + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + ' loading="' + (o.eager ? 'eager' : 'lazy') + '" decoding="async"' + (o.attr || '') + '>';
  };
  U.dialog = function (html, o) {
    o = o || {}; var back = document.createElement('div'); back.className = 'dlg-back' + (o.cls ? ' ' + o.cls : '');
    back.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-label="' + e(o.label || 'Details') + '" tabindex="-1"><button class="dlg-x" type="button" aria-label="Close">' + A.icon('x') + '</button>' + html + '</div>';
    var prev = document.activeElement; document.body.appendChild(back); document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { back.classList.add('on'); });
    var dlg = $('.dlg', back); dlg.focus({ preventScroll: true });
    function close() { back.classList.remove('on'); document.documentElement.style.overflow = ''; document.removeEventListener('keydown', key); setTimeout(function () { back.remove(); }, 260); if (prev && prev.focus) prev.focus({ preventScroll: true }); if (o.onClose) o.onClose(); }
    function key(ev) {
      if (ev.key === 'Escape') close();
      if (ev.key === 'Tab') { var f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', dlg); if (!f.length) return; var first = f[0], last = f[f.length - 1]; if (ev.shiftKey && (document.activeElement === first || document.activeElement === dlg)) { ev.preventDefault(); last.focus(); } else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); } }
    }
    document.addEventListener('keydown', key);
    back.addEventListener('click', function (ev) { if (ev.target === back || ev.target.closest('.dlg-x') || ev.target.closest('[data-close]')) close(); });
    return { el: dlg, close: close };
  };
  U.share = function (o) {       // o: {title, text, url}
    var url = o.url, msg = (o.text ? o.text + ' ' : '') + url;
    var d = U.dialog('<div class="dlg-body"><span class="kicker">Pass it along the dock</span><h2>' + e(o.title) + '</h2><p>' + e(o.text || '') + '</p><div class="share-grid">' +
      '<a class="btn btn-wa" data-wa target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">' + A.icon('wa') + 'WhatsApp</a>' +
      '<button class="btn btn-navy" type="button" data-copy>' + A.icon('copy') + 'Copy link</button>' +
      (navigator.share ? '<button class="btn" type="button" data-native>' + A.icon('share') + 'More options</button>' : '') +
      '<a class="btn" href="sms:?&body=' + encodeURIComponent(msg) + '">' + A.icon('send') + 'Text message</a>' +
      '</div><code class="share-url">' + e(url) + '</code></div>', { label: 'Share' });
    d.el.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-copy]')) U.copy(url).then(function (ok) { U.toast(ok ? 'Link copied. Paste it to your crew.' : 'Press and hold the link to copy it.'); window.__lastCopied = url; });
      if (ev.target.closest('[data-native]')) navigator.share({ title: o.title, text: o.text, url: url }).catch(function () { });
    });
    window.__lastShare = { url: url, wa: 'https://wa.me/?text=' + encodeURIComponent(msg) };
    return d;
  };
  U.statusHTML = function (venueId, o) {
    o = o || {}; var v = BG.content().venues[venueId]; if (!v) return ''; var s = BG.status(v);
    return '<span class="dot ' + s.tone + '"></span>' + (o.name ? '<b>' + e(v.short) + '</b> ' : '') + '<span>' + e(s.label) + (s.detail ? ' <small>· ' + e(s.detail) + '</small>' : '') + '</span>';
  };
  U.hoursHTML = function (venueId) {
    var v = BG.content().venues[venueId]; if (!v) return '';
    return '<table class="hours"><caption class="sr">Opening hours for ' + e(v.name) + '</caption><tbody>' + BG.hoursRows(v).map(function (r) { return '<tr><th scope="row">' + e(r.label) + (r.sub ? '<small>' + e(r.sub) + '</small>' : '') + '</th><td>' + e(r.time) + '</td></tr>'; }).join('') + '</tbody></table>' +
      (v.closures && v.closures.length ? '<ul class="notes">' + v.closures.map(function (c) { return '<li><b>Closed ' + e(BG.fmtDate(c.date)) + '</b>' + (c.note ? ': ' + e(c.note) : '') + '</li>'; }).join('') + '</ul>' : '');
  };
  U.notesHTML = function (venueId) { var v = BG.content().venues[venueId]; return v && v.notes.length ? '<ul class="notes">' + v.notes.map(function (n) { return '<li>' + e(n) + '</li>'; }).join('') + '</ul>' : ''; };
  U.changed = function (dayId) { return JSON.stringify(BG.content().week[dayId]) !== JSON.stringify(D.content.week[dayId]); };

  /* ---------- chrome ---------- */
  function chrome() {
    var c = BG.content(), now = BG.now(), tn = BG.featureOn(c, now.key);
    $$('[data-clock]').forEach(function (n) { n.textContent = now.clock; });
    $$('[data-tonight-name]').forEach(function (n) { n.textContent = tn.f.cancelled ? 'Regular menu' : tn.f.name; });
    $$('[data-status-line]').forEach(function (n) { n.innerHTML = U.statusHTML(n.getAttribute('data-status-line'), { name: true }); });
    $$('[data-status]').forEach(function (n) { n.innerHTML = U.statusHTML(n.getAttribute('data-status')); });
    $$('[data-hours]').forEach(function (n) { n.innerHTML = U.hoursHTML(n.getAttribute('data-hours')); });
    $$('[data-notes]').forEach(function (n) { n.innerHTML = U.notesHTML(n.getAttribute('data-notes')); });
    $$('[data-venue-field]').forEach(function (n) { var p = n.getAttribute('data-venue-field').split('.'); var v = c.venues[p[0]]; if (v && v[p[1]] != null) n.textContent = v[p[1]]; });
    $$('[data-text]').forEach(function (n) { var k = n.getAttribute('data-text'); if (c.text[k] != null && document.activeElement !== n) n.textContent = c.text[k]; });
    $$('[data-img]').forEach(function (n) {
      var k = n.getAttribute('data-img'), v = c.img[k]; if (!v) return;
      var m = (window.BGIMG || {})[v]; var src = BG.img(v);
      if (n.getAttribute('data-cur') === v) return; n.setAttribute('data-cur', v);
      if (m) { n.srcset = 'img/' + v + '-s.webp ' + m[2] + 'w, img/' + v + '.webp ' + m[0] + 'w'; n.src = 'img/' + v + '-s.webp'; } else { n.removeAttribute('srcset'); n.src = src; }
    });
    if (c.contact) $$('[data-phone]').forEach(function (a) { var dg = String(c.contact.phone).replace(/\D/g, ''); a.setAttribute('href', 'tel:+' + (dg.length === 10 ? '1' : '') + dg); var sp = a.querySelector('[data-phone-text]'); if (sp) sp.textContent = c.contact.phone; });
    var nb = $('[data-notices]');
    if (nb) nb.innerHTML = (c.notices || []).filter(function (x) { return x.status === 'live'; }).map(function (x) { return '<div class="notice-bar"><div class="wrap">' + A.icon(x.kind === 'weather' ? 'wave' : 'bell') + '<span>' + e(x.text) + '</span></div></div>'; }).join('');
    var plan = BG.guest().plan.filter(function (k) { return k >= now.key; }).length, mw = $('[data-mb="weekend"]');
    if (mw) { var b = $('b', mw); if (plan) { if (!b) { b = document.createElement('b'); mw.appendChild(b); } b.textContent = plan; } else if (b) b.remove(); }
  }
  U.refresh = function (why) { chrome(); if (window.BGPAGE && window.BGPAGE.render) window.BGPAGE.render(why); };

  /* mobile sheet */
  var sheet = $('#sheet');
  function setSheet(open) {
    if (!sheet) return; sheet.hidden = !open; document.documentElement.style.overflow = open ? 'hidden' : '';
    $$('[data-open-sheet]').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    if (open) { var x = $('[data-close-sheet]', sheet); if (x) x.focus(); }
  }
  document.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-open-sheet]')) setSheet(true);
    else if (ev.target.closest('[data-close-sheet]') || (sheet && !sheet.hidden && ev.target.closest('.sheet-nav a'))) setSheet(false);
    var cx = ev.target.closest('[data-chip-x]'); if (cx) { var chip = $('[data-chip]'); if (chip) chip.remove(); try { sessionStorage.setItem('bgc-chip', '1'); } catch (err) { } }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && sheet && !sheet.hidden) setSheet(false); });
  try { if (sessionStorage.getItem('bgc-chip') || U.framed) { var ch = $('[data-chip]'); if (ch) ch.remove(); } } catch (err) { }

  /* header over the hero */
  var hdr = $('[data-hdr]');
  if (hdr && hdr.classList.contains('hdr-over')) {
    var lb = $('[data-logbar]'), onScroll = function () { hdr.classList.toggle('is-stuck', window.scrollY > (lb ? lb.offsetHeight : 38)); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* reveal on scroll */
  U.observe = function () {
    var els = $$('.rise:not(.in)'); if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window) || U.framed) { els.forEach(function (n) { n.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(function (n) { io.observe(n); });
    setTimeout(function () { $$('.rise:not(.in)').forEach(function (n) { if (n.getBoundingClientRect().top < window.innerHeight) n.classList.add('in'); }); }, 1200);
  };

  /* ---------- website editor hooks (the page is inside Big Game Management) ---------- */
  if (U.editMode) {
    document.addEventListener('DOMContentLoaded', function () { U.$$('[data-img]').forEach(function (im) { var host = im.closest('.hero') || im.parentNode, bn = document.createElement('button'); if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; bn.type = 'button'; bn.className = 'edit-img-btn'; bn.setAttribute('data-img-btn', im.getAttribute('data-img')); bn.innerHTML = A.icon('photo') + 'Change photo'; host.appendChild(bn); }); });
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-text]'), ib = ev.target.closest('[data-img-btn]'), im = ev.target.closest('[data-img]'), a = ev.target.closest('a');
      if (ib) { ev.preventDefault(); ev.stopPropagation(); window.parent.postMessage({ type: 'bgc-img', key: ib.getAttribute('data-img-btn') }, '*'); return; }
      if (t) { ev.preventDefault(); ev.stopPropagation(); if (!t.isContentEditable) { t.setAttribute('contenteditable', 'plaintext-only'); if (t.contentEditable !== 'plaintext-only') t.setAttribute('contenteditable', 'true'); t.focus(); } return; }
      if (im) { ev.preventDefault(); ev.stopPropagation(); window.parent.postMessage({ type: 'bgc-img', key: im.getAttribute('data-img') }, '*'); return; }
      if (a) ev.preventDefault();
    }, true);
    document.addEventListener('focusout', function (ev) { var t = ev.target.closest && ev.target.closest('[data-text]'); if (t) { t.removeAttribute('contenteditable'); window.parent.postMessage({ type: 'bgc-text', key: t.getAttribute('data-text'), value: t.textContent.replace(/\s+/g, ' ').trim() }, '*'); } });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.closest('[data-text]')) { ev.preventDefault(); ev.target.blur(); } });
  }

  /* ---------- boot ---------- */
  BG.on(function (type) { if (type === 'guest') { chrome(); if (window.BGPAGE && window.BGPAGE.guest) window.BGPAGE.guest(); return; } U.refresh(type); });
  U.boot = function () { chrome(); var at = qs.get('at'); if (at) setTimeout(function () { var n = document.getElementById(at); if (n) window.scrollTo(0, Math.max(0, n.getBoundingClientRect().top + window.scrollY - 60)); }, 120); if (window.BGPAGE && window.BGPAGE.init) window.BGPAGE.init(); if (window.BGPAGE && window.BGPAGE.render) window.BGPAGE.render('init'); U.observe(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', U.boot); else setTimeout(U.boot, 0);
  setInterval(function () { chrome(); if (window.BGPAGE && window.BGPAGE.tick) window.BGPAGE.tick(); }, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { BG.reload(); U.refresh('visible'); } });
})();
