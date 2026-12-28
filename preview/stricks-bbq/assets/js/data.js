/* Strick's BBQ & Catering: every fact the site and the catering planner use.
   Sources are in FACTS.md. Runs in Node (build) and the browser (window.STRICKS). */
(function (root) {
  const SQ = 'https://stricks-bbq.square.site/';
  const D = {
    name: "Strick's BBQ & Catering",
    phone: '(601) 264-2502', tel: '+16012642502',
    email: 'catering@stricksbbq.com',
    address: { street: '3802 West 4th Street', city: 'Hattiesburg', state: 'MS', zip: '39401' },
    maps: 'https://www.google.com/maps/search/?api=1&query=Strick%27s+BBQ+3802+West+4th+Street+Hattiesburg+MS+39401',
    mapsEmbed: 'https://www.google.com/maps?q=Strick%27s+BBQ,+3802+West+4th+Street,+Hattiesburg,+MS+39401&output=embed',
    order: SQ,
    facebook: 'https://www.facebook.com/stricksbbq',
    instagram: 'https://www.instagram.com/stricks_bbq/',
    meats: 'https://www.stricksmeats.com',
    company: 'S&S Food Service, Inc.',
    tz: 'America/Chicago',

    /* weekday 0 = Sunday. [open hour, close hour] in Hattiesburg time */
    hours: { 2: [11, 18], 3: [11, 18], 4: [11, 20], 5: [11, 20], 6: [11, 20] },
    hoursRows: [['Tuesday – Wednesday', '11 am – 6 pm', [2, 3]], ['Thursday – Saturday', '11 am – 8 pm', [4, 5, 6]], ['Sunday & Monday', 'Closed', [0, 1]]],
    /* posted Christmas hours (homepage graphic) */
    special: { '2026-12-22': [11, 18], '2026-12-23': [11, 18], '2026-12-24': [8, 15] },
    closures: [{ from: '2026-12-25', to: '2027-01-04', label: 'Christmas break', back: '2027-01-05' }],
    holidayNotice: {
      show: { from: '2026-12-01', to: '2027-01-05' },
      title: 'Christmas hours',
      rows: [['Tuesday, Dec 22', '11 am – 6 pm'], ['Wednesday, Dec 23', '11 am – 6 pm'], ['Thursday, Dec 24', '8 am – 3 pm'], ['Friday, Dec 25 – Monday, Jan 4', 'Closed']],
      foot: 'Back Tuesday, January 5 with normal hours.'
    },

    /* ---------------- restaurant menu ---------------- */
    menu: [
      { id: 'combos', title: 'Combos', icon: 'tray', note: 'Meat choices: pulled pork, smoked chicken, sausage, ribs or brisket.', items: [
        { n: 'Solo meat', p: '$14', d: '1 meat, 2 sides, 1 bread', x: '+$2 ribs, +$4 brisket', sq: 'product/solo-meat-combo/204' },
        { n: 'Double meat', p: '$18', d: '2 meats, 2 sides, 1 bread', sq: 'product/double-meat-combo/205', img: 'double-meat' },
        { n: 'Triple meat', p: '$24', d: '3 meats, 2 sides, 1 bread', sq: 'product/triple-meat-combo/206' },
        { n: 'The Feast', p: '$29', d: '4 meats, 3 sides, 2 breads. Feeds 2.', sq: 'product/the-feast-combo-feeds-2-/207' },
        { n: 'Fried catfish plate', p: '$18', d: 'U.S. farm-raised catfish fillets, 2 sides, 1 bread', sq: 'product/fried-catfish-platter/31', img: 'catfish' },
        { n: 'Chicken tender basket', p: '$12', d: '4 chicken tenders, 1 side, 1 bread', sq: 'product/chicken-tender-basket/83' },
        { n: 'Vegetable plate', p: '$10', d: '4 sides, 1 bread', sq: 'product/veggie-plate/141' }
      ] },
      { id: 'meats', title: 'Smoked meats', icon: 'pig', note: 'By the pound. Half orders available.', items: [
        { n: 'Pork ribs', p: '$27', u: 'slab', d: 'A slab has about 12 bones.', sq: 'product/pork-ribs/42', img: 'ribs-held' },
        { n: 'Pulled pork', p: '$14', u: 'lb', d: 'One pound makes 3 to 4 sandwiches.', sq: 'product/pulled-pork/44', img: 'pulled-pork' },
        { n: 'Chicken half', p: '$9', u: 'each', sq: 'product/smoked-chicken/51', img: 'smoked-chicken' },
        { n: 'Brisket', p: '$23', u: 'lb', d: 'Sliced or chopped.', sq: 'product/sliced-brisket/49', img: 'brisket-slice' },
        { n: 'Sausage', p: '$14', u: 'lb', sq: 'product/smoked-sausage/48' }
      ] },
      { id: 'wings', title: 'Smoked wings', icon: 'wing', note: "Hickory smoked for flavor, flash fried 'til crispy. Get them plain, dry rubbed or sauced. Wings aren't available on combos.", items: [
        { n: '6 wings', p: '$8', sq: 'product/6-wings/208', img: 'wing-dip' },
        { n: '12 wings', p: '$15', sq: 'product/12-wings/211', img: 'wings' },
        { n: 'Add 2 sides & bread', p: '$6', d: '6 wing combo $14, 12 wing combo $21 online.', sq: 'product/12-wings-combo/210', img: 'wings-combo' }
      ] },
      { id: 'sandwiches', title: 'Sandwiches', icon: 'bun', note: 'Every sandwich comes with one side. Add cheese $1, add cole slaw topping $1.', items: [
        { n: 'Pork sandwich', p: '$11', d: "A Strick's classic. Pulled hickory-smoked pork with Original BBQ sauce.", alt: 'Sandwich only $8', sq: 'product/pork-sandwich/39', img: 'pork-sandwich' },
        { n: 'Brisket sandwich', p: '$14', d: 'Slow-smoked beef brisket on a bun.', alt: 'Sandwich only $11', sq: 'product/brisket-sandwich/43', img: 'brisket-sandwich' },
        { n: 'Chicken sandwich', p: '$12', d: 'Hand-pulled hickory-smoked half chicken on a bun.', alt: 'Sandwich only $9', sq: 'product/chicken-sandwich/37', img: 'chicken-sandwich' },
        { n: 'Sausage sandwich', p: '$11', d: 'House-made smoked pork sausage on a brioche bun.', alt: 'Sandwich only $8', sq: 'product/sausage-sandwich/38', img: 'sausage-sandwich' },
        { n: 'Smokehouse turkey sandwich', p: '$13', d: 'Smoked turkey, smoked bacon, mayo, lettuce, tomato.', alt: 'Sandwich only $10', sq: 'product/smokehouse-turkey-sandwich/212', img: 'turkey-sandwich' },
        { n: 'Dirty Bird sandwich', p: '$14', d: 'Pulled chicken, smoked bacon, cheddar cheese, white BBQ sauce.', alt: 'Sandwich only $11', sq: 'product/dirty-bird-sandwich/214', img: 'dirty-bird' },
        { n: 'The Pig Stack sandwich', p: '$15', d: 'Pulled pork, sausage, pickles, onions, cole slaw.', alt: 'Sandwich only $12', sq: 'product/pig-stack-sandwich/217', img: 'pig-stack' }
      ] },
      { id: 'more', title: '& more', icon: 'taco', items: [
        { n: 'Brisket quesadilla', p: '$12', d: 'Flour tortilla stuffed with chopped brisket and cheese. Served with one side and BBQ sauce.', sq: 'product/brisket-quesadilla/108', img: 'quesadilla' },
        { n: 'BBQ tacos', p: '$13', d: '2 pulled pork or 2 chopped brisket tacos, cheese, lettuce, Mexican corn, chipotle sauce and sour cream, with tortilla chips and queso.', sq: 'product/bbq-tacos/107', img: 'tacos' },
        { n: 'Pulled pork nacho', p: '$13', d: 'House-made potato chips topped with pulled pork, creamy queso, honey BBQ sauce, jalapeños and sour cream.', x: 'Sub pork for brisket +$3, sub chips for fries +$3', sq: 'product/pulled-pork-nacho/133', img: 'nacho' }
      ] },
      { id: 'salad', title: 'Salad', icon: 'leaf', items: [
        { n: 'Southern salad', p: '$10', d: 'Lettuce, tomato, red onion, shredded cheese and croutons with ranch, 1000 Island, balsamic vinaigrette or honey mustard.', x: 'Add pork +$4, brisket +$5, fried chicken +$4', sq: 'product/southern-salad/203' },
        { n: 'Side salad', p: '$4', d: '+$1 to swap it in for a side.', sq: 'product/side-salad/239' }
      ] },
      { id: 'piglets', title: 'Piglets', icon: 'piglet', note: 'Kids meals come with a side and a drink.', items: [
        { n: "Kid's pork sandwich", p: '$7', d: '2 mini pork sandwiches, 1 side, drink', sq: 'product/kid-s-pork-sandwich-with-drink/153' },
        { n: "Kid's brisket sandwich", p: '$7', d: '2 mini brisket sandwiches, 1 side, drink', sq: 'product/kid-s-brisket-sandwich-with-drink/154' },
        { n: "Kid's chicken tenders", p: '$7', d: '2 chicken tenders, 1 side, 1 bread, drink', sq: 'product/kid-s-chicken-tenders-with-drink/156' },
        { n: "Kid's catfish", p: '$8', d: '1 catfish fillet, 1 side, 1 bread, drink', sq: 'product/kid-s-catfish-with-drink/155' },
        { n: "Kid's wings", p: '$8', d: '3 wings, 1 side, 1 bread, drink', sq: 'product/kid-s-wings-with-drink/157' }
      ] },
      { id: 'sides', title: 'Side orders', icon: 'pot', note: 'Small $3, pint $5, quart $10.', list: ['Baked beans', 'Potato salad', 'Cole slaw', 'Mac and cheese', 'French fries', 'Fried okra', 'Turnip greens', 'House-made chips'], plus: ['Homemade banana pudding', 'Bourbon pecan Brussels sprouts', 'Marinated cucumbers & onions'], plusNote: '+$1', items: [
        { n: 'Small side', p: '$3', sq: 'product/small-side/188' },
        { n: 'Pint', p: '$5', sq: 'product/large-side/187' },
        { n: 'Quart', p: '$10', sq: 'product/quart-side/186' }
      ] },
      { id: 'sauce', title: 'BBQ sauce', icon: 'bottle', note: 'Extra sauce cups 65¢. A 12 oz bottle is $6 online.', sauces: [
        { n: 'Original', t: 'Smoky, bold', c: '#7A2216', sq: 'product/original-bbq-sauce/91' },
        { n: 'Honey', t: 'Sweet, smooth', c: '#B9741A', sq: 'product/honey-bbq-sauce/90' },
        { n: 'Go Gold', t: 'Tangy, mustard', c: '#D9A21B', sq: 'product/go-gold-bbq-sauce/93' },
        { n: 'White', t: 'Mayo-based, vinegar', c: '#EFE6D2', sq: 'product/white-bbq-sauce/95' },
        { n: 'Spicy', t: 'Hot, smoky', c: '#A3261B', sq: 'product/spicy-bbq-sauce/94' },
        { n: 'Black Label', t: 'Sweet, tang, spice', c: '#2A1C17', sq: 'product/black-label-bbq-sauce/102' }
      ], items: [
        { n: '12 oz bottle of BBQ sauce', p: '$6', sq: 'product/bottle-bbq-sauce-12oz/89' }
      ] },
      { id: 'sweets', title: 'Sweets', icon: 'cake', items: [
        { n: "Trisha's homemade cakes", p: '$6', u: 'slice', alt: 'Whole cake $50', d: 'Fresh strawberry, coconut, caramel, Italian creme, red velvet, carrot, double chocolate, German chocolate. Call to check which flavors are in today.', sq: 'product/slice-of-cake/58', img: 'cake' },
        { n: 'Homemade banana pudding', p: '$10', d: 'Small pan feeds 4–6. Medium $15 feeds 6–8. Large $30 feeds 15–20.', sq: 'product/-10-banana-pudding/23' },
        { n: 'Southern-style pies', p: '$3', u: 'slice', alt: 'Whole pie $16', d: 'Pecan or sweet potato.', sq: 'product/slice-of-pie/59' },
        { n: 'German chocolate brownie', p: '$3', u: 'each', alt: 'Dozen $27', d: 'Made with coconut and pecans.', sq: 'product/german-chocolate-brownie/60' }
      ] },
      { id: 'bread', title: 'Bread & drinks', icon: 'cup', items: [
        { n: 'Cornbread or Mexican cornbread', p: '75¢', u: 'each', alt: 'Dozen $8', sq: 'product/dozen-cornbread/19' },
        { n: 'Dinner roll', p: '50¢', alt: '12-pack $4.50', sq: 'product/12-pack-of-rolls/18' },
        { n: 'Buns', p: '85¢', u: 'each', alt: '6-pack $5', sq: 'product/6-pack-of-buns/139' },
        { n: 'Texas toast', p: '75¢', sq: 'product/texas-toast/WTODSN6CYZHFI2XA7DPQDWIU' },
        { n: '3 hushpuppies', p: '$1.50', sq: 'product/3-hushpuppies/82' },
        { n: 'Pork skins', p: '$4.50', sq: 'product/pork-skins/158' },
        { n: 'Fountain drink', p: '$3.50', d: '32 oz.', sq: 'product/fountain-drink-32oz/468' },
        { n: 'Gallon of tea or lemonade', p: '$6', d: 'Sweet, unsweet or half & half tea. Lemonade, strawberry lemonade or pineapple lemonade.', sq: 'product/gallon-of-sweet-tea/142' },
        { n: 'Bag of ice', p: '$2', sq: 'product/bag-of-ice/172' }
      ] },
      { id: 'seasonal', title: 'Seasonal & specials', icon: 'pot', note: "These come and go. When they're on, they show up in the online ordering menu.", items: [
        { n: 'Gumbo', p: '$7', u: 'bowl', alt: 'Quart $12, gallon $50 (no rice)', d: 'Shrimp, chicken and sausage, served with rice.', sq: 'product/bowl-of-gumbo/465', seasonal: true },
        { n: 'Fried shrimp po-boy', p: '$14', d: 'Hand-breaded fried shrimp on 8" French bread, with one side.', sq: 'product/fried-shrimp-poboy/463', img: 'shrimp-poboy', seasonal: true },
        { n: 'Swamp nachos', p: '$15', d: 'House-made tortilla chips topped with seafood gumbo, creamy queso and fried Gulf shrimp.', sq: 'product/swamp-nachos/464', img: 'swamp-nachos', seasonal: true },
        { n: 'Royal reds', p: '$9', u: '½ lb', alt: 'Pound $18', sq: 'product/royal-reds/466', seasonal: true },
        { n: 'Fried shrimp', p: '$6.50', u: '½ lb', alt: 'Pound $13. Combo with 2 sides and hushpuppies from $13.50', sq: 'product/fried-shrimp/461', seasonal: true },
        { n: 'Bowl of brisket chili', p: '$7', sq: 'product/bowl-of-brisket-chili/241', img: 'chili', seasonal: true },
        { n: 'Fried pork chop plate', p: '$10', d: 'Wednesday special. Boneless fried pork chop, 2 sides, 1 bread and white gravy.', sq: 'product/fried-pork-chop-plate/201', img: 'pork-chop', seasonal: true }
      ] }
    ],

    familyMeals: {
      note: 'Includes 3 sides, rolls or buns, BBQ sauce and banana pudding.',
      rows: [['Pork ribs', 70, 140], ['Pulled pork', 60, 120], ['Chicken halves', 65, 130], ['Brisket', 75, 150]],
      sq5: 'product/family-meals-for-5/L4MOA3DI5EALEQ4VR2PVJL36', sq10: 'product/family-meals-for-10/190'
    },

    /* order follows the popularity ranking in Strick's Square Online catalog (Dec 2026) */
    popular: [
      { n: 'Double meat combo', p: '$18', img: 'double-meat', sq: 'product/double-meat-combo/205', line: '2 meats, 2 sides and a bread.' },
      { n: 'Smoked chicken half', p: '$9', img: 'smoked-chicken', sq: 'product/smoked-chicken/51', line: 'Hickory-smoked, sold by the half.' },
      { n: 'Smoked wings', p: '12 for $15', img: 'wings', sq: 'product/12-wings/211', line: "Smoked for flavor, flash fried 'til crispy." },
      { n: 'Pulled pork', p: '$14 a pound', img: 'pulled-pork', sq: 'product/pulled-pork/44', line: 'A pound makes 3 to 4 sandwiches.' },
      { n: 'Fried catfish plate', p: '$18', img: 'catfish', sq: 'product/fried-catfish-platter/31', line: 'U.S. farm-raised fillets, 2 sides, a bread.' },
      { n: 'Pork ribs', p: '$27 a slab', img: 'ribs-held', sq: 'product/pork-ribs/42', line: 'About a dozen bones to the slab.' },
      { n: 'Brisket quesadilla', p: '$12', img: 'quesadilla', sq: 'product/brisket-quesadilla/108', line: 'Chopped brisket and cheese, with a side.' },
      { n: 'Pulled pork nacho', p: '$13', img: 'nacho', sq: 'product/pulled-pork-nacho/133', line: 'House chips, queso, honey BBQ, jalapeños.' }
    ],

    /* ---------------- catering (catering menu + formal menu) ---------------- */
    catering: {
      eventTypes: [
        { id: 'office', n: 'Office lunch or meeting', suggest: ['boxed', 'buffet'] },
        { id: 'family', n: 'Family gathering or reunion', suggest: ['buffet', 'taco'] },
        { id: 'party', n: 'Birthday or party', suggest: ['buffet', 'taco'] },
        { id: 'church', n: 'Church, school or team event', suggest: ['buffet', 'boxed'] },
        { id: 'tailgate', n: 'Tailgate', suggest: ['buffet', 'taco'] },
        { id: 'wedding', n: 'Wedding or rehearsal dinner', suggest: ['classic', 'prime', 'buffet'] },
        { id: 'formal', n: 'Formal or company event', suggest: ['classic', 'seafood', 'prime'] },
        { id: 'holiday', n: 'Holiday party', suggest: ['buffet', 'classic'] },
        { id: 'other', n: 'Something else', suggest: [] }
      ],
      styles: [
        { id: 'buffet', n: 'BBQ catering package', short: 'Buffet', min: 10, kind: 'buffet', price: 'From $14 a person', tiers: { 1: 14, 2: 16, 3: 18 },
          blurb: 'Pick 1, 2 or 3 meats and 2 sides. $14, $16 or $18 a person.',
          includes: 'Paper goods, serving utensils, rolls or buns, BBQ sauce, tea and ice.' },
        { id: 'boxed', n: 'Boxed lunches', short: 'Boxed', min: 10, kind: 'boxed', price: '$12 a box', base: 12,
          blurb: 'A BBQ sandwich and 1 side, boxed one per person.',
          includes: 'Utensils, BBQ sauce, tea and ice.' },
        { id: 'taco', n: 'BBQ taco bar', short: 'Taco bar', min: 10, kind: 'taco', price: '$12 a person', base: 12,
          blurb: 'Flour tortillas, shredded cheese, lettuce, chipotle sauce, Mexican corn and sour cream, with chips and queso.',
          includes: 'Paper goods, serving utensils, tea and ice.' },
        { id: 'classic', n: 'Formal: Classic package', short: 'Classic', min: 50, kind: 'formal', price: 'Starting at $20 a person', base: 20, formal: true,
          fixed: ['Oven-roasted chicken breast', 'Sliced smoked brisket', 'Garlic-ranch mashed potatoes', 'Seasoned green beans', 'Yeast rolls'] },
        { id: 'seafood', n: 'Formal: Seafood boil', short: 'Seafood boil', min: 50, kind: 'formal', price: 'Starting at $25 a person', base: 25, formal: true,
          fixed: ['Boiled Gulf shrimp', 'Seafood gumbo', 'Cajun boiled corn and potatoes', 'Garlic French bread', 'Garden salad'] },
        { id: 'prime', n: 'Formal: Prime rib', short: 'Prime rib', min: 50, kind: 'formal', price: 'Starting at $40 a person', base: 40, formal: true,
          fixed: ['Hand-carved smoked prime rib', 'Baked potatoes', 'Seasoned green beans', 'Garlic French bread', 'Garden salad'] }
      ],
      formalIncludes: 'Clear plastic paper goods, serving utensils, beverages and ice. Packages may be altered and desserts are available.',
      meats: [
        { id: 'pork', n: 'Pulled pork', up: 0 },
        { id: 'chicken', n: 'Smoked chicken', up: 0 },
        { id: 'sausage', n: 'Sausage', up: 0 },
        { id: 'ribs', n: 'Ribs', up: 1 },
        { id: 'brisket', n: 'Sliced brisket', up: 2 }
      ],
      sandwichMeats: [{ id: 'pork', n: 'Pulled pork', up: 0 }, { id: 'brisket', n: 'Chopped brisket', up: 2 }],
      sides: ['Baked beans', 'Potato salad', 'Cole slaw', 'Mac & cheese', 'Turnip greens'],
      pudding: 2.5,
      extras: [
        { id: 'x-ribs', g: 'Extra smoked meat', n: 'Pork ribs', p: 27, u: 'slab' },
        { id: 'x-pork', g: 'Extra smoked meat', n: 'Pulled pork', p: 14, u: 'lb' },
        { id: 'x-brisket', g: 'Extra smoked meat', n: 'Smoked brisket', p: 23, u: 'lb' },
        { id: 'x-sausage', g: 'Extra smoked meat', n: 'Sausage', p: 14, u: 'lb' },
        { id: 'x-chicken', g: 'Extra smoked meat', n: 'Chicken half', p: 9, u: 'each' },
        { id: 'x-wings', g: 'Extra smoked meat', n: 'Smoked wings', p: 15, u: 'dozen' },
        { id: 'x-quart', g: 'Extra sides', n: 'Side by the quart', p: 10, u: 'quart', d: '32 oz, feeds 6', pick: 'side' },
        { id: 'x-pan', g: 'Extra sides', n: 'Side by the large pan', p: 30, u: 'pan', d: '9" x 13", feeds 15–20', pick: 'side' },
        { id: 'x-bp15', g: 'Desserts', n: 'Banana pudding, feeds 8', p: 15, u: 'pan' },
        { id: 'x-bp30', g: 'Desserts', n: 'Banana pudding, feeds 15–20', p: 30, u: 'pan' },
        { id: 'x-cake', g: 'Desserts', n: "Trisha's whole cake", p: 50, u: 'cake', pick: 'cake' },
        { id: 'x-pie', g: 'Desserts', n: 'Whole pie', p: 16, u: 'pie', pick: 'pie' },
        { id: 'x-brownie', g: 'Desserts', n: 'German chocolate brownies', p: 27, u: 'dozen' },
        { id: 'x-tea', g: 'Drinks & bread', n: 'Gallon of tea or lemonade', p: 6, u: 'gallon', pick: 'drink' },
        { id: 'x-rolls', g: 'Drinks & bread', n: 'Soft dinner rolls', p: 4.5, u: 'dozen' },
        { id: 'x-buns', g: 'Drinks & bread', n: 'Buns', p: 5, u: '6-pack' },
        { id: 'x-cornbread', g: 'Drinks & bread', n: 'Cornbread', p: 8, u: 'dozen' }
      ],
      picks: {
        side: ['Baked beans', 'Potato salad', 'Cole slaw', 'Mac & cheese', 'Turnip greens'],
        cake: ['Fresh strawberry', 'Coconut', 'Caramel', 'Italian creme', 'Red velvet', 'Carrot', 'Double chocolate', 'German chocolate'],
        pie: ['Pecan', 'Sweet potato'],
        drink: ['Sweet tea', 'Unsweet tea', 'Lemonade']
      },
      byThePound: [['Small', '⅓ lb'], ['Hungry', '½ lb'], ['Starving', '¾ lb']]
    },

    /* ---------------- holiday menu ---------------- */
    holiday: {
      leadDays: 7,
      meats: [
        { id: 'h-turkey', n: 'Whole turkey', p: 65, d: '10–14 lb, feeds 15' },
        { id: 'h-ham', n: 'Half ham', p: 65, d: '8–10 lb, feeds 15' },
        { id: 'h-brisket', n: 'Whole brisket', p: 130, d: '6–8 lb, feeds 15' },
        { id: 'h-butt', n: 'Pork butt', p: 45, d: '5–6 lb, feeds 12–15' }
      ],
      packages: [
        { id: 'h-small', n: 'Small holiday package', p: 85, feeds: 'Feeds 6–8', items: ['2 lbs sliced turkey or ham', 'Small cornbread dressing', 'Small sweet potato casserole', 'Small green beans', '12 rolls', 'Pint of chicken gravy', '8 oz cranberry sauce'], pick: 'turkeyham' },
        { id: 'h-large', n: 'Large holiday package', p: 175, feeds: 'Feeds 12–15', items: ['Whole turkey or ½ ham', 'Large cornbread dressing', 'Large sweet potato casserole', 'Large green beans', '24 rolls', 'Quart of chicken gravy', 'Pint of cranberry sauce'], pick: 'turkeyham' }
      ],
      custom: { n: 'Custom smoking', d: "Bring your own ham or turkey and Strick's will smoke it.", p: 1.79, u: 'lb' },
      sides: { names: ['Cornbread dressing', 'Sweet potato casserole', 'Green beans', 'Mac-n-cheese', 'Baked beans', 'Potato salad', 'Cole slaw', 'Turnip greens'],
        sizes: [{ id: 'small', n: 'Small pan', p: 15, d: '5" x 11", feeds 6–8' }, { id: 'large', n: 'Large pan', p: 30, d: '9" x 13", feeds 12–15' }] },
      extras: [
        { id: 'h-rolls', n: '12-pack dinner rolls', p: 4.5 },
        { id: 'h-cornbread', n: 'Dozen cornbread', p: 8 },
        { id: 'h-jcornbread', n: 'Dozen jalapeño cornbread', p: 8 },
        { id: 'h-gravy-p', n: 'Chicken gravy, pint', p: 5 },
        { id: 'h-gravy-q', n: 'Chicken gravy, quart', p: 10 },
        { id: 'h-cran-p', n: 'Cranberry sauce, pint', p: 5 },
        { id: 'h-cran-q', n: 'Cranberry sauce, quart', p: 10 }
      ],
      sweets: [
        { id: 'h-bp10', n: 'Banana pudding, 7" round', d: 'Feeds 4–6', p: 10 },
        { id: 'h-bp15', n: 'Banana pudding, 9" round', d: 'Feeds 6–8', p: 15 },
        { id: 'h-bp30', n: 'Banana pudding, 9" x 13"', d: 'Feeds 12–15', p: 30 },
        { id: 'h-pecan', n: 'Pecan pie', p: 16 },
        { id: 'h-sweetpotato', n: 'Sweet potato pie', p: 16 },
        { id: 'h-cake', n: "Trisha's whole cake", d: 'Fresh strawberry, coconut, carrot, Italian cream, red velvet, double chocolate or German chocolate', p: 50, pick: 'cake' }
      ],
      byPound: [
        { id: 'h-lb-turkey', n: 'Sliced turkey', p: 15, u: 'lb' }, { id: 'h-lb-ham', n: 'Sliced ham', p: 15, u: 'lb' },
        { id: 'h-lb-ribs', n: 'Pork ribs', p: 27, u: 'slab' }, { id: 'h-lb-brisket', n: 'Smoked brisket', p: 23, u: 'lb' },
        { id: 'h-lb-pork', n: 'Pulled pork', p: 14, u: 'lb' }, { id: 'h-lb-chicken', n: 'Chicken half', p: 9, u: 'each' },
        { id: 'h-lb-sausage', n: 'Sausage', p: 14, u: 'lb' }, { id: 'h-lb-wings', n: 'Smoked wings', p: 15, u: 'dozen' }
      ],
      cakeFlavors: ['Fresh strawberry', 'Coconut', 'Carrot', 'Italian cream', 'Red velvet', 'Double chocolate', 'German chocolate']
    },

    story: [
      { when: '1980', title: 'A country store called Strick’s', body: 'The Strickland family store sold gasoline, groceries, fresh produce, some of the best fried chicken in the South, smoked sausage from the nearby smokehouse, and a few fireworks for the holidays.' },
      { when: 'July 4th weekend, 1980', title: 'A grill from home', body: 'With the family tied up in another holiday rush, J.S. Strickland brought the grill from home and cooked ribs and chicken so they could celebrate while they worked.' },
      { when: 'That same weekend', title: 'Gone in no time', body: 'He cooked a few extra slabs and a few extra chickens and set them on the counter next to the fried chicken. They sold out, and customers kept asking for more.' },
      { when: 'The years after', title: 'A weekend tradition', body: 'Barbecue at Strick’s became a weekend habit, and people came from miles away to try what everyone was talking about.' },
      { when: 'Today', title: 'Same recipe, more grills', body: 'Over 45 years later there are a few more grills and a lot more help. Strick’s is still family-owned and operated, and the catering side can feed thousands.' }
    ]
  };
  D.sq = (path) => SQ + path;
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.STRICKS = D;
})(typeof window !== 'undefined' ? window : this);
