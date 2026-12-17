/* Olexa's concept: one shared store for the public pages and the staff dashboard.
   Everything lives in this browser's localStorage (key OX.KEY). Nothing is sent anywhere.
   `live`  = what the public pages show.   `draft` = what staff are editing; Publish copies draft -> live.
   Operational data (inquiries, consultations, notes, outbox) is sample data seeded relative to today. */
(function (root) {
  'use strict';
  var OX = {};
  OX.KEY = 'olexas-demo-v1';
  OX.VERSION = 3;

  /* ---------- verified business facts (olexas.com, Dec 2026) ---------- */
  OX.biz = {
    name: "Olexa's", full: "Olexa's Café, Cakes & Catering",
    street: '2838 Culver Road', city: 'Mountain Brook', state: 'AL', zip: '35223', area: 'Mountain Brook Village',
    phone: '(205) 871-2060', tel: '+12058712060', fax: '(205) 871-2660', email: 'eat@olexas.com',
    map: 'https://www.google.com/maps/place/2838+Culver+Rd,+Birmingham,+AL+35223/',
    doordash: 'https://www.doordash.com/store/olexas-birmingham-35996281/124448672/',
    instagram: 'https://www.instagram.com/olexascafe/', facebook: 'https://www.facebook.com/olexascafe',
    pdf: {
      menu: 'https://olexas.com/wp-content/uploads/2024/05/Menu-2024-STRAIGHT.pdf',
      wedding: 'https://olexas.com/wp-content/uploads/2025/05/Wedding-and-Tiered-Cake-Pricing-Sheet-2025.pdf',
      occasion: 'https://olexas.com/wp-content/uploads/2025/03/Occasion-Cake-Pricing-2025.pdf',
      luncheon: 'https://olexas.com/wp-content/uploads/2026/09/2026-LUNCHEON-PLANNER.pdf',
      corporate: 'https://olexas.com/wp-content/uploads/2025/12/Corporate-Catering-Menu-2025-2.pdf',
      rehearsal: 'https://olexas.com/wp-content/uploads/2024/07/Rehearsal-Dinner-Packet-2024-1.pdf',
      donation: 'https://olexas.com/wp-content/uploads/2024/03/Donation-Request-Form-2024.docx.pdf'
    }
  };

  /* ---------- gallery (their photos; tags are a visual reading of each cake) ---------- */
  OX.weddingTags = [
    ['florals', 'Florals'], ['piping', 'Piping & lace'], ['textured', 'Textured buttercreme'], ['monogram', 'Monograms'],
    ['metallic', 'Gold & metallic'], ['ribbon', 'Ribbons & bows'], ['seminaked', 'Semi-naked'], ['colour', 'Color'], ['groom', "Groom's cakes"]
  ];
  var W = {
    4: 'florals textured', 9: 'florals textured colour', 8: 'florals colour', 6: 'florals textured', 13: 'florals monogram piping', 10: 'florals colour',
    7: 'florals textured', 5: 'florals textured', 11: 'florals textured', 12: 'florals', 15: 'florals textured', 1: 'piping florals', 3: 'florals colour',
    17: 'florals colour', 25: 'florals colour', 28: 'florals', 19: 'metallic florals', 18: 'metallic florals', 22: 'metallic', 53: 'metallic piping',
    63: 'seminaked metallic', 62: 'seminaked florals', 20: 'monogram florals', 30: 'monogram piping', 40: 'monogram piping colour', 130: 'monogram piping',
    122: 'monogram', 82: 'monogram florals colour', 85: 'monogram florals', 16: 'piping', 23: 'piping', 38: 'piping', 44: 'piping', 46: 'piping florals',
    49: 'piping florals', 69: 'piping', 107: 'piping ribbon', 206: 'piping', 208: 'piping metallic', 21: 'florals piping', 26: 'piping florals',
    24: 'florals ribbon', 27: 'colour piping florals', 29: 'florals colour', 31: 'metallic textured', 36: 'textured', 43: 'florals', 47: 'colour florals',
    52: 'metallic florals colour', 55: 'florals colour textured', 57: 'textured colour', 59: 'textured florals', 60: 'florals textured', 61: 'florals colour',
    66: 'textured florals', 67: 'textured colour', 77: 'florals ribbon monogram', 78: 'colour ribbon', 79: 'ribbon', 175: 'ribbon colour', 90: 'florals',
    126: 'florals', 145: 'florals', 148: 'florals piping', 201: 'florals', 207: 'florals piping', 211: 'florals ribbon', 222: 'florals colour',
    223: 'florals textured', 224: 'ribbon florals colour', 228: 'florals piping', 230: 'ribbon piping colour', 163: 'groom', 140: 'groom', 192: 'groom', 119: 'groom'
  };
  var W_ORDER = [4, 9, 8, 6, 13, 10, 7, 5, 11, 12, 15, 1, 19, 17, 25, 28, 3, 22, 63, 20, 30, 23, 46, 62, 18, 16, 40, 53, 21, 26, 24, 29, 27, 36, 38, 44, 49, 43, 47, 31, 52, 55, 57, 59, 60, 61, 66, 67, 69, 130, 122, 82, 85, 77, 78, 79, 175, 107, 90, 126, 145, 148, 201, 206, 207, 208, 211, 222, 223, 224, 228, 230, 163, 140, 192, 119];
  var W_LARGE = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];
  var W_ALT = {
    4: 'Three ivory tiers with combed buttercreme and blush garden roses on a gold stand', 9: 'Blush striped tiers with piped rosettes and gold leaf',
    8: 'Tiers covered in palette-knife painted flowers', 6: 'Five ivory tiers with a piped monogram and fresh flowers', 13: 'Five-tier ivory cake with a piped monogram and white roses',
    10: 'Seven tiers with a cascade of peonies and garden roses'
  };
  function pad(n) { return ('00' + n).slice(-3); }
  function wItem(n) {
    var t = W[n].split(' ');
    return { id: 'w' + n, src: 'img/w/' + pad(n) + '.webp', lg: W_LARGE.indexOf(n) >= 0 ? 'img/w/' + pad(n) + '-l.webp' : '',
      tags: t, alt: W_ALT[n] || ("Olexa's wedding cake: " + t.map(function (k) { return OX.weddingTags.filter(function (x) { return x[0] === k; })[0][1].toLowerCase(); }).join(', ')), on: true };
  }
  var OCC = [[0, 'baby', 'Twinkle Little Star cake with a moon and clouds'], [1, 'baby', 'Baby buggy cake'], [9, 'celebration', 'Gold textured cake with a monogram'],
    [10, 'birthday', 'Carousel horse cake'], [11, 'celebration', 'Ivory monogram cake with dots'], [12, 'birthday', 'Three-tier pink cupcake-themed birthday cake'],
    [13, 'birthday', 'Candy and lollipop birthday cake'], [14, 'holiday', 'Merry Christmas cake'], [16, 'holiday', 'Thanksgiving sunflower cake'],
    [18, 'birthday', 'Happy Birthday cake with piped flowers'], [19, 'birthday', 'Fiftieth birthday cake in black and white'], [21, 'holiday', 'Pumpkin cake'],
    [24, 'baby', 'Baby carriage cake in soft yellow'], [26, 'celebration', 'Cake with a piped cross'], [30, 'celebration', 'Chocolate scrollwork cake'],
    [31, 'baby', 'Baby shower cake in blue and white'], [32, 'birthday', 'Circus elephant birthday cake'], [41, 'celebration', 'Pastel cake with piped flowers'],
    [42, 'celebration', 'White-on-white script cake'], [44, 'celebration', 'Ivory monogram cake'], [53, 'celebration', 'Yellow cake with piped daisies'],
    [54, 'holiday', 'Easter basket cake'], [55, 'holiday', 'Easter bunny cake'], [74, 'celebration', 'Gift box cake with a pink bow'],
    [76, 'celebration', 'White cake with yellow blossoms'], [78, 'birthday', 'Giant cupcake birthday cake'], [81, 'birthday', 'Daisy birthday cake'],
    [86, 'celebration', 'Peacock feather cake'], [87, 'holiday', 'Rabbit cake'], [5, 'birthday', 'Dog face cake'], [6, 'birthday', 'Paw print cake'],
    [8, 'celebration', 'Black and ivory tiered cake with feathers'], [25, 'birthday', 'Green birthday cake with candles'], [45, 'birthday', 'Construction truck birthday cake'],
    [59, 'celebration', 'Casino-themed cake'], [60, 'birthday', 'Baseball-themed treat tower'], [75, 'birthday', 'Soccer birthday cake'],
    [82, 'birthday', 'Chocolate birthday cake with bright piping'], [85, 'birthday', 'Owl birthday cake']];
  OX.occasionTags = [['birthday', 'Birthdays'], ['baby', 'Baby & showers'], ['celebration', 'Celebrations'], ['holiday', 'Holidays']];
  var CUP = [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
  var CUP_ALT = { 0: 'Tiered stand of decorated cupcakes', 1: 'Cupcakes with piped buttercreme roses', 2: 'Lily pad cupcakes', 4: 'White daisy cupcakes', 5: 'Blue and white swirl cupcakes',
    6: 'Chocolate and vanilla cupcakes with piped flowers', 7: 'Easter egg nest cupcakes', 8: 'Spring green cupcakes', 9: 'Shamrock cupcakes', 10: 'Patriotic cupcakes',
    11: 'Red, white and blue star cupcakes', 12: 'Sunflower cupcakes', 13: 'Confetti chocolate cupcakes', 14: 'Chocolate and strawberry cupcakes', 15: 'Christmas cupcakes',
    16: 'Holiday character cupcakes', 17: 'Mini cupcakes', 18: 'Floral cupcakes' };
  var EVT_ALT = ['Sugar-rimmed cocktails', 'Asparagus wrapped in phyllo', 'Sparkling drinks on a mirrored tray', 'Strawberries and cream', 'Carving station', 'Phyllo-wrapped asparagus',
    'Dessert shooters', 'Tuxedo strawberries', 'Savory tartlets', "A set dining room at Olexa's", 'Buffet with floral centerpiece', 'Cloud Nine in a martini glass', 'Herb-crusted chicken with lemon',
    'Chilled soup shooters with shrimp', 'Chocolate Cloud Nine', 'Stuffed cherry tomatoes', 'Cheese torte with crackers and fruit', 'Stuffed strawberries', 'Petite dessert squares',
    'Sliced tenderloin on a board', 'Hot dip in a chafing dish', 'Layered salad display', 'Reception buffet', 'Passed hors d’oeuvres', 'Tomato tartare bite', 'Glazed chicken skewers',
    'Chocolate dessert display', 'Banana pudding shooters'];

  /* ---------- café menu (transcribed from their printed 2024 menu) ---------- */
  function it(name, price, desc, extra) { var o = { name: name, price: price, desc: desc || '', on: true }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  var MENU = [
    { id: 'appetizers', title: 'Appetizers', note: '', items: [
      it('French Boursin Cheese', '7.99', "A delightful portion of our house made boursin cheese served with buttery crackers. Pair this creamy herbed cheese with a glass of wine and you'll think you are in a courtyard in France!"),
      it('Warm Chicken Salad Pleaser', '10.99', 'A warm scoop of our smoked almond OR caramelized cranberry pecan chicken salad, drizzled with balsamic vinaigrette, topped with green onion, served with crackers.'),
      it('Pimento Cheese', '7.99', 'Our house made pimento cheese served with crackers.'),
      it('Shrimp & Lobstertini', '13.99', 'A delicious blend of shrimp and lobster tossed with our house made Louie dressing and served in a martini glass with lemon and shrimp garnish.'),
      it('Savory Sampling', '14.99', 'Our two chicken salads, dill caper pasta, loaded baked potato salad, pimento cheese, corn and black bean salad, cranberry bacon pecan slaw and seafood louie salad served with crackers.')] },
    { id: 'soup', title: 'Soup, Crepes & Quiche', note: '', items: [
      it('Soup of the Day', '6.79 cup / 10.99 bowl / 17.99 quart', 'Our house made soup served with buttery warm sourdough slices.'),
      it('The Savory Trio', '15.99', 'Our weekly selection of a 1/2 grilled signature panini, specialty salad, and your choice of soup.'),
      it('Seafood Crepes', '19.99 for 3 / 24.99 for 4', 'Lobster and shrimp in a savory sherry cream sauce. Served with a strawberry mandarin side salad with caramelized walnuts and our house balsamic vinaigrette dressing.'),
      it('Chicken Crepes', '16.99 for 3 / 21.99 for 4', 'Tender chicken in a savory sherry cream sauce. Served with a strawberry mandarin side salad with caramelized walnuts and our house balsamic vinaigrette dressing.'),
      it('Quiche of the Day with Salad', '15.99', 'A flaky butter crust filled with savory egg custard and choice fillings of classic Lorraine, spinach & tomato, or our quiche of the day. Spring mix salad with our house made balsamic vinaigrette and a mini muffin.'),
      it('Quiche of the Day with Fruit', '16.99', 'Seasonal chilled fresh fruit, a mini muffin and your choice of quiche.'),
      it('Quiche of the Day with Soup', '17.99', 'Your choice of soup, balsamic vinaigrette dressed spring mix salad, mini muffin and your choice of quiche.')] },
    { id: 'salads', title: 'Salads', note: 'Add grilled chicken 3.99, roast beef 4.99, or smoked almond or caramelized pecan chicken salad 4.99 to the Strawberry Baby Spinach, Walnut & Goat Cheese and Strawberry Mandarin. Add grilled chicken 3.99 or roast beef 4.99 to the Southwest.', items: [
      it('Chicken Salad Signature', '15.99', 'Your choice of our smoked almond OR caramelized pecan chicken salad, basil roma tomato and egg wedges on a bed of spring mix and our house made balsamic vinaigrette dressing.'),
      it('Chicken Salad Special', '15.99', 'Your choice of our savory smoked almond OR caramelized pecan chicken salad with fresh fruit and a mini morning glory muffin.'),
      it('Chicken Salad Sampler', '15.99', 'Delightful portions of our house made smoked almond OR caramelized pecan chicken salad, dill caper pasta salad, loaded baked potato salad and corn and black bean salad, roma tomato, and egg wedges on a bed of spring mix dressed with our house made balsamic vinaigrette.'),
      it('Strawberry Baby Spinach', '14.99', 'Fresh baby spinach, strawberry slices, feta cheese, caramelized walnuts and dried cranberries served with a sweet vidalia onion dressing.'),
      it('Chicken Tomato Bacon Caesar', '17.99', 'Romaine, chopped chicken, applewood smoked bacon, diced tomato, tossed in creamy Caesar dressing topped with shaved parmesan and seasoned croutons.'),
      it('Walnut & Goat Cheese', '14.99', 'Creamy goat cheese, olive tapenade, basil pesto and roma tomato on a bed of spring mix topped with caramelized walnuts and served with our house made balsamic vinaigrette dressing.'),
      it('Strawberry Mandarin', '15.99', 'Fresh strawberry slices, mandarin oranges, bleu cheese and caramelized walnuts on spring mix dressed in our house made balsamic vinaigrette.'),
      it('Seafood Louie', '22.99', 'A delicious blend of shrimp and lobster tossed in our house made Seafood Louie dressing served with delightful portions of dill caper pasta salad and loaded baked potato salad on a bed of spring mix with basil, roma tomato, egg wedges and garnished with shrimp, cocktail sauce and lemon.'),
      it('Southwest', '15.99', 'Corn and Black Bean salad, monterey jack cheese, basil roma tomato, fresh cilantro and red onion on spring mix served with both our house made balsamic vinaigrette and creamy chipotle dressings, garnished with red onion.'),
      it('Southern Cafe Cobb', '17.99', 'Our rendition of the famous...tender chopped chicken, crumbled applewood smoked bacon, bleu cheese, diced red onion, chopped egg and tomato served with ranch dressing and our house balsamic vinaigrette dressing.'),
      it('Black & Bleu', '18.99', 'Tender sliced roast beef, crumbled bleu cheese, red onion and basil roma tomato on a bed of spring mix served with our house made balsamic vinaigrette dressing.')] },
    { id: 'panini', title: 'Hot Panini Signature Sandwiches', note: 'All sandwich plates served with your choice of chips or spring mix salad, lightly dressed in our housemade balsamic vinaigrette. Substitute caesar salad 2.00 or a cup of soup 2.79.', items: [
      it('Turkey Parmesan Panini', '14.99', 'Sliced oven roasted turkey breast with marinated artichoke hearts, roma tomato, parmesan cheese and our special sauce on grilled focaccia.'),
      it('Smokey Turkey Panini', '14.99', 'Smoked turkey, applewood smoked bacon, smoked gouda cheese, caramelized sweet onion, roasted red peppers and smoked mayonnaise on golden grilled sourdough.'),
      it('Turkey Crunch', '14.99', 'Smoked turkey, melted provolone, cranberry bacon pecan slaw, with a zesty sweet vidalia honey mustard sauce on golden grilled sourdough.'),
      it('Beef & Cheddar Chipotle Panini', '14.99', 'Tender sliced roast beef, melted cheddar cheese, red onion and a creamy chipotle sauce on golden grilled sourdough.'),
      it('Spinach and Tomato Veggie', '14.99', 'Spinach, roma tomato, red onion, marinated artichoke hearts, goat cheese and our special sauce on golden grilled sourdough.'),
      it('Bistro Grilled Chicken Panini', '14.99', 'Grilled chicken breast topped with melted provolone, applewood smoked bacon, lettuce, tomato, red onion and our special sauce served on golden grilled sourdough.'),
      it('Chicken and Pesto Provolone Panini', '14.99', 'Grilled chicken, roasted red peppers, caramelized onion and pesto aioli on grilled focaccia.'),
      it('Beef, Bacon & Swiss Panini', '15.99', 'Roast beef, applewood smoked bacon, swiss cheese and smoked mayonnaise on grilled focaccia.')] },
    { id: 'bistro', title: 'Bistro Favorite Sandwiches', note: 'All sandwich plates served with your choice of chips or spring mix salad, lightly dressed in our housemade balsamic vinaigrette. Substitute caesar salad 2.00 or a cup of soup 2.79.', items: [
      it('The “Ultimate” Grilled Cheese', '15.99', 'Golden grilled sourdough with sharp cheddar and monterey jack cheeses, pesto and our special sauce paired with our tomato basil bisque and your choice of chips or salad.'),
      it('Seafood Salad Croissant', '17.99', 'Shrimp and lobster in our house made Louie dressing, lettuce and tomato served on a buttery croissant.'),
      it('The “Ultimate” BLT', '14.99', 'Applewood smoked bacon, cheddar cheese, lettuce, tomato and smoked mayonnaise on golden grilled sourdough.'),
      it('Grilled Pimento Cheese', '14.99', 'House made pimento cheese, lettuce, tomato, on golden grilled sourdough. Add bacon 2.00.'),
      it('Chicken Salad Croissant', '15.99', 'Choose our savory smoked almond OR our caramelized pecan chicken salad with lettuce and tomato on a buttery croissant.'),
      it('Cafe Club', '16.99', 'Smoked turkey, honey ham, applewood smoked bacon, swiss, cheddar, lettuce, tomato and smoked mayonnaise on your choice of white or wheat.'),
      it('French Country Club', '15.99', 'Smoked turkey, applewood smoked bacon, red onion, provolone, spinach and tomato with a tangy sauce served on a buttery croissant.'),
      it('Open Face Ham & Asparagus', '13.99', 'Honey ham, melted monterey jack cheese, topped with asparagus and our special sauce on golden grilled sourdough.')] },
    { id: 'sides', title: 'Sides', note: 'Sides are 4.79 unless noted.', items: [
      it('Creamy Dill & Caper Pasta Salad', '4.79'), it('Corn & Black Bean Salad', '4.79'), it('Chilled Loaded Baked Potato Salad', '4.79'), it('Cranberry Bacon Pecan Slaw', '4.79'),
      it('Spring Mix Salad with balsamic vinaigrette', '4.79'), it('Seasonal Fresh Fruit', '6.50'), it('Side Caesar Salad', '6.50'),
      it('Warm Loaded Baked Potato Salad, double portion', '7.99', 'Garnished with sour cream, sharp cheddar, applewood smoked bacon and green onion.')] },
    { id: 'dessert', title: 'Dessert', note: 'Add a topping (peanut butter, chocolate ganache, fresh berry) 2.49. A la mode: add a scoop of vanilla ice cream to any dessert 5.99.', items: [
      it('Warm French Vanilla Buttercreme Cake', '7.29', 'Served warm with a berry garnish.', { star: true }),
      it('Warm Chocolate Fudge Buttercreme Cake', '7.29', 'Served warm with a berry garnish.', { star: true }),
      it('Chocolate Fudge Cloud Nine', '9.99', 'Our famous chocolate buttercreme cake folded with clouds of real whipped creme and garnished with chocolate ganache and fresh berry.'),
      it('French Vanilla Cloud Nine', '9.99', 'Our famous vanilla buttercreme cake folded with clouds of real whipped creme and served with fresh strawberries and garnished with real whipped creme and berry.'),
      it('Cafe Ice Cream Sundae', '11.99', 'Our chocolate or vanilla cloud nine, vanilla ice cream, chocolate ganache, real whipped creme, garnished with caramelized walnuts and berry.'),
      it('Warm White Chocolate Chunk Bread Pudding', '11.99', 'Served with real whipped creme, butter rum sauce and topped with caramelized walnuts...a house favorite!'),
      it('Morning Glory Mini Muffins', '1.29', 'Moist spiced cake with walnuts, carrots, coconut and dark raisins, topped with caramelized walnuts.'),
      it('Fresh Baked Cookies', '4.39', 'Oatmeal Raisin, Toffee Heath Crunch, Peanut Butter Chocolate, Chocolate Chunk, Sugar Cookie.')] },
    { id: 'children', title: "Children's Menu", note: '', items: [
      it('Peanut Butter & Jam', '9.29', 'On white bread served with chips and a mandarin orange cup.'), it('Grilled Cheese', '9.29', 'On white bread served with chips and a mandarin orange cup.'),
      it('Turkey and Cheddar', '9.29', 'On white bread served with chips and a mandarin orange cup.'), it('Grilled Chicken Strips', '9.29', 'Grilled chicken strips served with chips and a mandarin orange cup.')] },
    { id: 'beverages', title: 'Beverages', note: 'Espresso bar: add a pump of vanilla or caramel syrup .59.', items: [
      it('Soft Drinks', '3.89', 'Coke, Diet Coke, Pibb Xtra, Sprite, Coke Zero.'), it('Iced Tea', '3.89'), it('Lemonade', '3.89'), it('Coffee', '3.89'), it('Hot Specialty Tea', '3.89'),
      it('Perrier', '3.89'), it('Bottled Water', '3.89'), it('Milk (8oz)', '3.89'), it('Orange Juice (8oz)', '4.89'),
      it('Espresso Bar', '4.89', 'Iced coffee, latte, cappuccino, double espresso, americano or macchiato.'),
      it('Raspberry Iced Tea or Raspberry Lemonade, by the carafe', '14.99', 'Serves 1-2 with lemon slices and mixed berries.'),
      it('Moscato D’Asti', '10.99 / 36'), it('Cielo Prosecco', '10.99 / 36'), it('Mimosa', '9.99'), it('Rodney Strong Chard', '10.99 / 43'), it('Bogle Pinot Grigio', '9.99 / 32'),
      it('Bogle Pinot Noir', '9.99 / 32'), it('Bloody Mary', '10.99', 'Spicy tomato juice, vodka, olive tapenade.'), it('Pretty in Pink', '11.99', 'Mixed berries, raspberry lemonade, vodka, Sprite, pink sugar crystal rim.'),
      it('Domestic bottle', '5.99'), it('Import bottle', '6.99')] },
    { id: 'takeout', title: 'Take Out', note: 'Prices from the printed café menu.', items: [
      it('Smoked Almond OR Caramelized Pecan Chicken Salad', '9.99 / 14.99'), it('Loaded Baked Potato Salad, Corn & Black Bean Salad, Dill Caper Pasta', '6.99 / 10.99'),
      it('Cranberry Bacon Pecan Slaw', '8.99 / 13.99'), it('Pimento Cheese or French Boursin Cheese', '9.99 / 14.99'), it('House Balsamic Vinaigrette Dressing', '7.99', '11oz bottle.'),
      it('Housemade Sandwich Special Sauce', '6.99', '11oz bottle.'), it('Caramelized Walnuts or Sugar Spiced Pecans', '14.99', '9oz bag.'), it('Happy Crunch', '10.99', '9oz bag.'),
      it('Whole Quiche of the Day', '24.00'), it('Soup by the Quart', '17.99')] }
  ];
  MENU.forEach(function (s) { s.items.forEach(function (x, i) { x.id = s.id + '-' + i; }); });

  /* ---------- cake flavors + published pricing (their pages + 2025 price sheets) ---------- */
  var FLAVORS = [
    { id: 'vanilla', name: 'French Vanilla', type: 'weekly', on: true }, { id: 'chocolate', name: 'Chocolate Fudge', type: 'weekly', on: true },
    { id: 'carrot', name: 'Carrot', type: 'special', on: true }, { id: 'strawberry', name: 'Strawberry', type: 'special', on: true }, { id: 'lemon', name: 'Lemon', type: 'special', on: true },
    { id: 'cookies', name: 'Cookies and Creme', type: 'special', on: true }, { id: 'redvelvet', name: 'Red Velvet', type: 'special', on: true }
  ];
  var PRICING = {
    rushFee: 20, noticeDays: 7, prepayOver: 65, occasionFrom: 46, cupcakeFrom: 3, weddingPerSlice: 5.95, weddingDeposit: 400, taxRate: 9, cardFee: 3.5,
    rounds: [['6"', 6, 8, 46], ['7"', 8, 12, 56], ['8"', 12, 18, 66], ['9"', 18, 25, 86], ['10"', 25, 30, 116], ['12"', 40, 50, 166], ['13"', 50, 60, 196], ['14"', 60, 80, 276], ['15"', 80, 100, 356], ['16"', 100, 125, 440], ['17"', 125, 150, 526], ['18"', 150, 175, 600], ['20"', 175, 200, 675]]
      .map(function (r) { return { size: r[0], min: r[1], max: r[2], price: r[3] }; }),
    squares: [['6"', 6, 10, 56], ['8"', 15, 20, 86], ['9"', 20, 30, 116], ['10"', 30, 40, 146], ['12"', 40, 50, 196], ['14"', 70, 90, 336], ['16"', 125, 150, 496], ['20"', 200, 225, 756]]
      .map(function (r) { return { size: r[0], min: r[1], max: r[2], price: r[3] }; }),
    sheets: [{ size: 'Quarter (8" x 12")', serves: '12 to 27', price: 60 }, { size: 'Half (11" x 15")', serves: '20 to 45', price: 90 }, { size: 'Full (16" x 24")', serves: '44 to 100', price: 160 }],
    extras: [{ name: 'Smash cake, single layer 6"', price: '18' }, { name: 'Gender reveal / charm cake fee', price: '35' }, { name: 'Sterling silver charms', price: '10 each' },
      { name: 'Cake bites', price: '2.25' }, { name: 'Carrot cake bites', price: '2.50' }, { name: 'Mini cupcakes', price: '2.25' }, { name: 'Cupcake floral décor', price: 'from 4' }],
    weddingExtras: [{ name: 'Smooth finish & specialty flavors', price: '+0.50 to 1.50 per serving' }, { name: 'Florals', price: '65 and up' },
      { name: 'Fondant appliqués (pearls, bows, sashes, cut-outs, monograms)', price: '25 to 400+' }, { name: 'Faux layers', price: '247.50 to 892.50' }, { name: 'Cake stand rentals', price: '55 / 65 / 75 and up' }],
    delivery: [{ tiers: 1, serves: '25 to 200', price: 65 }, { tiers: 2, serves: '50 to 75', price: 95 }, { tiers: 3, serves: '100 to 175', price: 125 }, { tiers: 4, serves: '200 to 275', price: 150 },
      { tiers: 5, serves: '325+', price: 175 }, { tiers: 6, serves: '325+', price: 200 }, { tiers: 7, serves: '400+', price: 225 }]
  };

  /* ---------- customer quotes, verbatim from olexas.com (Talk of the Town, Cakes) ---------- */
  var QUOTES = [
    ['“You can plan the whole rest of the wedding… you can even plan the honeymoon, all I ask is we have an Olexa’s wedding cake.”', 'Groom Harrison King to his bride Sarah, wedding date April 5, 2025', 'wedding', 1],
    ['“I didn’t know anything that I wanted for my wedding but one thing I can promise you that I definitely knew I wanted for my wedding was an Olexa’s wedding cake.”', 'Hannah McDaniel, May 2026 bride', 'wedding', 1],
    ['“The buttercreme cake is so soft in your mouth, it’s like sleeping on your favorite pillow…I feel like I have had a life changing cake experience, period.”', 'Joey Morris', 'cake', 1],
    ['“I live in Germany and have eaten cake all over the world…there is no bakery even in Paris that even comes close to Olexa’s cake…it is so special, it is like angels made it.”', 'Candy Porter, Feb 29, 2024', 'cake', 1],
    ['“Other than saying yes to his proposal, choosing Olexa’s was the easiest decision I made for my wedding.”', 'Emily', 'wedding', 1],
    ['“My guests could not stop bragging on how good the cake was.”', 'Kenya Underwood, Bride', 'wedding', 0],
    ['“Most (of our guests) singled out the rehearsal dinner at Olexa’s as the highlight…we could not recommend you more highly.”', 'Mark & Pam Bourgin, Parents of the Groom', 'events', 1],
    ['“Olexa’s is such a special place!!! Your staff is amazing, and the food was perfect. Please tell your staff how wonderful they are, and thank you again for a perfect start to our wedding weekend!!”', 'Michelle Howard, while enjoying a Bridesmaid’s Luncheon, May 2026', 'events', 1],
    ['“It started 18 years ago with a mom bringing an Olexa’s cake to our dorm room and ever since you have made all the cakes for our family’s celebrations and birthdays.”', 'Hutton Harsh, 3/12/2026, ordering another cake', 'cake', 1],
    ['“Olexa’s tomato basil bisque is the best soup that has ever passed my lips. I am a foodie and when something is this good it deserves to be commended!”', 'Donna from Dothan, 10/30/24', 'cafe', 1],
    ['“I’ve just had lunch at Olexa’s. It’s amazing! Better than anywhere in London!”', 'Crystal from London, who lives in Cambridge, 01/08/2025', 'cafe', 1],
    ['“I have never liked tomato soup, but I love Olexa’s Tomato Basil Bisque!”', 'Scott from Birmingham, 3/3/2026', 'cafe', 0],
    ['“[Olexa’s] was the best lunch or dinner I have eaten since I am in the USA… the best. I ate a seafood crepe. It was wonderful! I love it!”', 'Sylviane from France, October 20, 2022', 'cafe', 0],
    ['“You did my daughter’s wedding cake and it was the best cake I’ve ever put in my mouth!”', 'Coleman Loper, ordering a birthday cake, 1/20/26', 'cake', 0],
    ['“My friends and I have gotten all our wedding cakes from Olexa’s not just because they are the best but because of how you do business.”', 'Groom’s mother ordering wedding cakes, 10/09/24', 'wedding', 0],
    ['“We are so excited about having your delicious cake… it has been a mic drop statement every time anyone asks about our cake plans.”', 'Suzie Weaver, April 2, 2024', 'wedding', 0],
    ['“We toyed with the idea of putting the Olexa’s logo on our wedding invitation knowing that everyone would come if they saw that!”', 'Bride and Groom, Suzie and Derek, wedding date 5/11/24', 'wedding', 0],
    ['“Diane, thank you for being such a blessing. Our experience at Olexa’s was magical! We were so impressed with the food, atmosphere, and attentive staff.”', 'Michelle Smith, rehearsal dinner, 08/04/23', 'events', 0],
    ['“Olexa’s wedding cake is so good we had guests tell us they ate 3 pieces of cake!”', 'Mother of bride Meg Croxson, May 21, 2022', 'wedding', 0],
    ['“I knew I wanted an Olexa’s wedding cake before I found my husband!”', 'Bride at cake tasting, Jan 2021', 'wedding', 0],
    ['“I travel for a living; have tried cake all over the world and Olexa’s cake is the best I have found. I tell everybody about it!”', 'Jonathan Brewer, pilot, as he picked up 4 slices to go, 09/07/2022', 'cake', 0],
    ['“Once we tasted an Olexa’s cake, no other cake has ever compared.”', 'Customer on the phone as she ordered another cake, 5.21.19', 'cake', 0],
    ['“I want Olexa’s warm buttercreme cake to be my last meal before I leave this earth!”', 'Judy Lewis', 'cake', 0],
    ['“Getting Diane Olexa to do your wedding cake is like a date with the Homecoming Queen!”', 'Leigh Noel, Mother of Bride from Atlanta', 'wedding', 0],
    ['“In all my years of enjoying bistro dining, I have never experienced the delicious and exquisite tastes which come together in the Tomato Basil Soup… from the presentation to the last spoonful, it was simply a joy.”', 'Mignon Turner, entertainment journalist of Los Angeles', 'cafe', 0],
    ['“Would someone please just throw my fork on the floor?! I can’t stop eating this buttercream cake!”', 'Karen Lehane, 2013', 'cake', 0],
    ['“I want to thank you again for providing the perfect space to hold Alex’s baby shower last Saturday… The food, drinks and cake were excellent in their taste and presentation.”', 'Lisa Rice, August 2, 2022', 'events', 0]
  ].map(function (q, i) { return { id: 'q' + i, text: q[0], by: q[1], tag: q[2], feature: !!q[3], on: true }; });

  /* ---------- site content staff can edit ---------- */
  var CONTENT = {
    announcement: { on: true, text: 'The 2026 holiday cake designs are here. Call (205) 871-2060 to order.', href: 'occasion-cakes.html#holiday', label: 'See the designs' },
    hero: { eyebrow: 'Café · Cakes · Catering · Mountain Brook Village', title: 'The best for your guests.', lede: 'Wedding cakes, warm buttercreme by the slice and a European café in the heart of Mountain Brook Village, serving guests daily since 2004.' },
    hours: { rows: [{ days: 'Monday – Saturday', time: '11 AM – 2 PM' }, { days: 'Tuesdays, lunch & dinner', time: '11 AM – 8 PM' }], note: 'Guests can enjoy table service or pick up to go orders in our dining room.' },
    holiday: { on: true, title: 'Holiday Hours', rows: [
      { days: 'Wednesday, December 23rd', time: '11am – 2pm' }, { days: 'Thursday, December 24th', time: '11am – 8pm' }, { days: 'Friday, December 25th', time: 'CLOSED' },
      { days: 'Saturday, December 26th', time: '11am – 8pm' }, { days: 'Thursday, December 31st', time: '11am – 2pm' }, { days: 'Friday, January 1st', time: 'CLOSED' }, { days: 'Saturday, January 2nd', time: '11am – 2pm' }] },
    cafeNote: 'Now offering Family Meal Packages and Decorate-At-Home Cake Kits!',
    soupOfDay: '', quicheOfDay: ''
  };

  function defaultsLive() {
    return {
      content: JSON.parse(JSON.stringify(CONTENT)), menu: JSON.parse(JSON.stringify(MENU)), flavors: JSON.parse(JSON.stringify(FLAVORS)), pricing: JSON.parse(JSON.stringify(PRICING)),
      quotes: JSON.parse(JSON.stringify(QUOTES)),
      gallery: {
        wedding: W_ORDER.map(wItem),
        occasion: OCC.map(function (o) { return { id: 'o' + o[0], src: 'img/o/' + pad(o[0]) + '.webp', lg: o[0] === 0 ? 'img/o/000-l.webp' : '', tags: [o[1]], alt: o[2], on: true }; }),
        cupcakes: CUP.map(function (n) { return { id: 'c' + n, src: 'img/c/' + pad(n) + '.webp', lg: n === 18 ? 'img/c/018-l.webp' : '', tags: [], alt: CUP_ALT[n], on: true }; }),
        events: EVT_ALT.map(function (a, n) { return { id: 'e' + n, src: 'img/e/' + pad(n) + '.webp', lg: '', tags: [], alt: a, on: true }; })
      }
    };
  }

  /* ---------- sample operational data (fictional people, clearly labelled in the dashboard) ---------- */
  OX.cakeStatuses = ['New', 'Reviewing', 'Quoted', 'Confirmed', 'In production', 'Ready', 'Completed', 'Declined'];
  OX.leadStatuses = ['New', 'Contacted', 'Proposal sent', 'Booked', 'Completed', 'Declined'];
  OX.consultStatuses = ['Requested', 'Confirmed', 'Completed', 'Cancelled'];
  OX.consultSlots = ['2:00 PM', '3:00 PM'];   // Tue / Wed / Thu, per their wedding page
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addDays(base, n) { var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + n); return d; }
  OX.iso = iso; OX.addDays = addDays;
  OX.parse = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  function nextOpen(d) { while (d.getDay() === 0) d = addDays(d, 1); return d; }
  function nextConsultDay(from, n) { var d = from, c = 0; for (;;) { d = addDays(d, 1); if (d.getDay() >= 2 && d.getDay() <= 4) { c++; if (c === n) return d; } } }

  function seedOps(now) {
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    function day(n) { return iso(nextOpen(addDays(t, n))); }
    function ago(n, h) { var d = addDays(t, -n); d.setHours(h || 10, 12); if (d > now) d = new Date(now.getTime() - (30 + (h || 10)) * 60000); return d.toISOString(); }   // never in the future
    var cake = function (id, status, name, email, phone, o) {
      if (o.ago == null) o.ago = 1;
      var base = { id: id, kind: 'cake', status: status, sample: true, createdAt: ago(o.ago, o.h), customer: { name: name, email: email, phone: phone },
        occasion: o.occasion, eventDate: day(o.inDays), fulfil: o.fulfil || 'Pickup', pickupTime: o.time || '11:30 AM', servings: o.servings, shape: o.shape || 'Round', size: o.size || '',
        flavor: o.flavor, finish: o.finish || 'Smooth buttercreme', details: o.details || [], budget: o.budget || '', message: o.message || '', instructions: o.instructions || '',
        photos: o.photos || [], rush: !!o.rush, quote: o.quote || null, paid: !!o.paid, notes: o.notes || [], history: [{ at: ago(o.ago, o.h), status: 'New' }] };
      if (status !== 'New') base.history.push({ at: ago(Math.max(0, o.ago - 1), 14), status: status });
      return base;
    };
    var inquiries = [
      cake('CK-1048', 'New', 'Sample: Caroline Whitfield', 'caroline.w@example.com', '(205) 555-0142', { ago: 0, h: 9, occasion: 'Birthday', inDays: 10, servings: 24, size: '9" round', flavor: 'French Vanilla', finish: 'Vintage piping', details: ['Name / writing', 'Florals'], budget: '$75 to $150', message: 'Happy 60th, Mom', instructions: 'Soft pinks and ivory, please. Nothing too bright.', photos: ['img/o/018.webp'] }),
      cake('CK-1047', 'New', 'Sample: Marcus Bell', 'm.bell@example.com', '(205) 555-0178', { ago: 0, h: 8, occasion: 'Baby shower', inDays: 1, servings: 15, size: '8" round', flavor: 'Chocolate Fudge', finish: 'Smooth buttercreme', details: ['Name / writing'], budget: 'Under $75', message: 'Welcome Baby Bell', rush: true, instructions: 'I know this is last minute. Pickup right at 11 if possible.' }),
      cake('CK-1046', 'Reviewing', 'Sample: Priya Raman', 'priya.raman@example.com', '(205) 555-0119', { ago: 1, occasion: 'Anniversary', inDays: 12, servings: 40, size: '12" round', flavor: 'Lemon', finish: 'Stucco buttercreme', details: ['Florals', 'Metallics'], budget: '$150 to $300', message: 'Twenty-five years', photos: ['img/w/019.webp'], notes: [{ at: ago(0, 15), text: 'Lemon needs 7 days: date works. Check gold leaf stock.' }] }),
      cake('CK-1045', 'Quoted', 'Sample: The Hendricks family', 'hendricks@example.com', '(205) 555-0164', { ago: 3, occasion: 'Graduation', inDays: 16, servings: 60, shape: 'Sheet', size: 'Full sheet', flavor: 'French Vanilla', finish: 'Smooth buttercreme', details: ['Name / writing', 'Art work or logo'], budget: '$150 to $300', message: 'Congratulations Class of 2027', quote: 180, notes: [{ at: ago(2, 11), text: 'Quoted $160 full sheet + $20 art. Waiting on school crest file.' }] }),
      cake('CK-1044', 'Confirmed', 'Sample: Eleanor Pruitt', 'e.pruitt@example.com', '(205) 555-0133', { ago: 5, occasion: 'Birthday', inDays: 3, time: '12:00 PM', servings: 18, size: '8" round', flavor: 'Strawberry', finish: 'Vintage piping', details: ['Name / writing'], budget: '$75 to $150', message: 'Happy Birthday Nora', quote: 74, paid: true }),
      cake('CK-1043', 'Confirmed', 'Sample: Birch & Co. Realty', 'office@example.com', '(205) 555-0101', { ago: 6, occasion: 'Corporate', inDays: 4, time: '11:00 AM', fulfil: 'Delivery', servings: 48, shape: 'Cupcakes', size: '4 dozen cupcakes', flavor: 'French Vanilla', finish: 'Piped buttercreme', details: ['Art work or logo'], budget: '$150 to $300', quote: 164, paid: true, instructions: 'Deliver to the front desk. Half chocolate if you can.' }),
      cake('CK-1042', 'In production', 'Sample: Grace Okafor', 'grace.o@example.com', '(205) 555-0190', { ago: 8, occasion: 'Bridal shower', inDays: 1, time: '11:15 AM', servings: 25, size: '9" round', flavor: 'Red Velvet', finish: 'Semi-naked', details: ['Florals'], budget: '$75 to $150', quote: 151, paid: true, photos: ['img/w/062.webp'] }),
      cake('CK-1041', 'In production', 'Sample: Tom Avery', 'tavery@example.com', '(205) 555-0155', { ago: 9, occasion: 'Birthday', inDays: 2, time: '1:00 PM', servings: 10, size: '7" round', flavor: 'Chocolate Fudge', finish: 'Smooth buttercreme', details: ['Name / writing', 'Glitter & sprinkles'], budget: 'Under $75', message: 'Happy 8th Birthday Miles', quote: 59.5, paid: true }),
      cake('CK-1040', 'Ready', 'Sample: Lillian Hart', 'lillian.hart@example.com', '(205) 555-0127', { ago: 10, occasion: 'Anniversary', inDays: 0, time: '12:30 PM', servings: 8, size: '6" round', flavor: 'French Vanilla', finish: 'Vintage piping', details: ['Name / writing'], budget: 'Under $75', message: 'Forty years', quote: 52, paid: true }),
      cake('CK-1039', 'Ready', 'Sample: Daniel Ortiz', 'd.ortiz@example.com', '(205) 555-0183', { ago: 11, occasion: 'Holiday', inDays: 0, time: '1:30 PM', servings: 12, size: '7" round', flavor: 'Chocolate Fudge', finish: 'Holiday design: Christmas Tree Forest', details: [], budget: 'Under $75', quote: 56, paid: true }),
      cake('CK-1038', 'Completed', 'Sample: Ruth Callahan', 'ruth.c@example.com', '(205) 555-0109', { ago: 14, occasion: 'Birthday', inDays: -2, servings: 30, size: '10" round', flavor: 'Carrot', finish: 'Stucco buttercreme', details: ['Florals'], budget: '$75 to $150', quote: 181, paid: true }),
      cake('CK-1037', 'Declined', 'Sample: J. Mercer', 'jm@example.com', '(205) 555-0171', { ago: 4, occasion: 'Birthday', inDays: -3, servings: 100, size: '16" round', flavor: 'Cookies and Creme', finish: 'Smooth buttercreme', details: [], budget: '$300 to $600', notes: [{ at: ago(4, 16), text: 'Next-day request for a specialty flavor at 100 servings. Could not accommodate. Offered vanilla sheet instead; no reply.' }] }),
      { id: 'WD-2031', kind: 'wedding', status: 'Reviewing', sample: true, createdAt: ago(2, 13), customer: { name: 'Sample: Anna Sterling & James Cole', email: 'anna.sterling@example.com', phone: '(205) 555-0148' },
        occasion: 'Wedding', eventDate: iso(addDays(t, 145)), fulfil: 'Delivery', pickupTime: '', servings: 180, shape: 'Tiered', size: '4 tiers', flavor: 'French Vanilla', finish: 'Linear buttercreme',
        details: ['Florals', 'Monogram'], budget: '$1,200 and up', message: '', instructions: 'Reception at a venue in Birmingham. Also interested in a groom’s cake.', photos: ['img/w/013.webp', 'img/w/004.webp'], rush: false, quote: null, paid: false,
        notes: [], history: [{ at: ago(2, 13), status: 'New' }, { at: ago(1, 10), status: 'Reviewing' }] }
    ];
    var lead = function (id, kind, status, name, email, phone, o) {
      return { id: id, kind: kind, status: status, sample: true, createdAt: ago(o.ago, o.h), customer: { name: name, email: email, phone: phone }, eventType: o.type, eventDate: iso(addDays(t, o.inDays)),
        guests: o.guests, service: o.service || '', location: o.location || '', message: o.message || '', notes: o.notes || [], history: [{ at: ago(o.ago, o.h), status: 'New' }].concat(status !== 'New' ? [{ at: ago(Math.max(0, o.ago - 1), 15), status: status }] : []) };
    };
    inquiries = inquiries.concat([
      lead('CT-0312', 'catering', 'New', 'Sample: Harbor Dental Group', 'frontdesk@example.com', '(205) 555-0114', { ago: 0, h: 10, type: 'Corporate lunch', inDays: 6, guests: 22, service: 'Individual boxed meals', location: 'Delivery, about 4 miles', message: 'Signature Lunch, half sandwiches, assorted. Two vegetarian.' }),
      lead('CT-0311', 'catering', 'Contacted', 'Sample: Meredith Lane', 'meredith.lane@example.com', '(205) 555-0162', { ago: 2, type: 'Holiday party', inDays: 9, guests: 35, service: 'Catering trays, delivered', location: 'Home in Mountain Brook', message: 'Looking for platters and a dessert display for a family open house.', notes: [{ at: ago(1, 12), text: 'Called. Sending tray options and a Cloud Nine display quote.' }] }),
      lead('CT-0310', 'catering', 'Proposal sent', 'Sample: St. Clair Law', 'events@example.com', '(205) 555-0136', { ago: 5, type: 'Corporate lunch', inDays: 13, guests: 40, service: 'Deluxe Lunch, boxed', location: 'Delivery, downtown', message: 'Monthly partner lunch. Would like to set up a recurring order.' }),
      lead('CT-0309', 'catering', 'Booked', 'Sample: Vestavia Garden Club', 'gardenclub@example.com', '(205) 555-0187', { ago: 9, type: 'Pick up platters', inDays: 5, guests: 30, service: 'Pick up', location: '', message: 'Chicken salad croissants and strawberry mandarin salad for 30.' }),
      lead('EV-0207', 'event', 'New', 'Sample: Katherine Doyle', 'k.doyle@example.com', '(205) 555-0121', { ago: 0, h: 11, type: 'Rehearsal dinner', inDays: 96, guests: 55, service: 'Seated dinner, Beef Tenderloin Medallions', message: 'Friday evening before a Saturday wedding. Would like the screen and projector.' }),
      lead('EV-0206', 'event', 'Contacted', 'Sample: Book club, Laura Finch', 'laura.finch@example.com', '(205) 555-0159', { ago: 3, type: 'Venue rental', inDays: 20, guests: 18, service: 'After-hours rental, 2 hours', message: 'Book club night with desserts and wine.' }),
      lead('EV-0205', 'event', 'Booked', 'Sample: Mrs. Abernathy', 'abernathy@example.com', '(205) 555-0105', { ago: 12, type: 'Bridal luncheon', inDays: 30, guests: 14, service: 'Café luncheon, Signature Party Sampler', message: 'Reservation for 11:00. Custom cake displayed at the table.', notes: [{ at: ago(10, 13), text: 'Luncheon planner returned. Mimosa carafes x3.' }] }),
      lead('EV-0204', 'event', 'Proposal sent', 'Sample: Riverchase Rotary', 'rotary@example.com', '(205) 555-0193', { ago: 6, type: 'Venue rental', inDays: 41, guests: 45, service: 'After-hours rental with passed appetizers', message: 'Fundraiser evening with a guest speaker.' })
    ]);
    var c1 = nextConsultDay(t, 1), c2 = nextConsultDay(t, 2), c3 = nextConsultDay(t, 3), c4 = nextConsultDay(t, 5);
    var consults = [
      { id: 'WC-501', sample: true, date: iso(c1), time: '2:00 PM', couple: 'Sample: Anna Sterling & James Cole', email: 'anna.sterling@example.com', phone: '(205) 555-0148', weddingDate: iso(addDays(t, 145)), guests: 180, status: 'Confirmed', notes: 'Linked to inquiry WD-2031. Wants florals and a monogram; bringing her mother.' },
      { id: 'WC-502', sample: true, date: iso(c1), time: '3:00 PM', couple: 'Sample: Morgan Tate & Will Brandt', email: 'morgan.tate@example.com', phone: '(205) 555-0166', weddingDate: iso(addDays(t, 210)), guests: 250, status: 'Requested', notes: 'Asked about a groom’s cake.' },
      { id: 'WC-503', sample: true, date: iso(c2), time: '2:00 PM', couple: 'Sample: Hollis Greer & Sam Whitaker', email: 'hollis.g@example.com', phone: '(205) 555-0112', weddingDate: iso(addDays(t, 98)), guests: 120, status: 'Confirmed', notes: '' },
      { id: 'WC-504', sample: true, date: iso(c3), time: '3:00 PM', couple: 'Sample: Delia Moreno & Chris Yates', email: 'delia.m@example.com', phone: '(205) 555-0174', weddingDate: iso(addDays(t, 300)), guests: 300, status: 'Requested', notes: 'Finalize appointment is requested 3 weeks prior to the wedding date.' },
      { id: 'WC-505', sample: true, date: iso(c4), time: '2:00 PM', couple: 'Sample: Paige Ellison & Drew Marsh', email: 'paige.e@example.com', phone: '(205) 555-0138', weddingDate: iso(addDays(t, 60)), guests: 150, status: 'Confirmed', notes: 'Finalize appointment. $400 deposit received.' }
    ];
    return {
      inquiries: inquiries, consults: consults, customerNotes: {},
      notify: { to: 'eat@olexas.com', sms: '', staff: { newCake: true, newWedding: true, newCatering: true, newEvent: true, rush: true, dailyDigest: true },
        customer: { received: true, quoted: true, confirmed: true, ready: true, completed: false }, digestTime: '8:00 AM' },
      outbox: [{ at: ago(0, 9), to: 'Staff', subject: 'New cake inquiry CK-1048 (Birthday, 24 servings)', kind: 'staff' }, { at: ago(0, 8), to: 'Staff', subject: 'RUSH: cake inquiry CK-1047 for tomorrow', kind: 'staff' },
        { at: ago(0, 9), to: 'caroline.w@example.com', subject: 'We received your cake inquiry', kind: 'customer' }],
      activity: [{ at: ago(0, 9), text: 'New cake inquiry CK-1048 received from the website' }, { at: ago(0, 8), text: 'Rush inquiry CK-1047 flagged: next-day pickup' }, { at: ago(1, 16), text: 'CK-1042 moved to In production' }],
      seq: { cake: 1049, wedding: 2032, catering: 313, event: 208, consult: 506 }
    };
  }

  OX.defaults = function (now) {
    var live = defaultsLive();
    var s = seedOps(now || new Date());
    s.v = OX.VERSION; s.live = live; s.draft = JSON.parse(JSON.stringify(live)); s.publishedAt = null; s.publishLog = [];
    return s;
  };

  /* ---------- persistence ---------- */
  var cache = null, subs = [], mem = null;
  function ls() { try { return root.localStorage || null; } catch (e) { return null; } }
  OX.load = function () {
    if (cache) return cache;
    var raw = null, L = ls();
    try { raw = L ? L.getItem(OX.KEY) : mem; } catch (e) { raw = mem; }
    if (raw) { try { var s = JSON.parse(raw); if (s && s.v === OX.VERSION && s.live && s.draft) { cache = s; return cache; } } catch (e) {} }
    cache = OX.defaults(); OX.save(); return cache;
  };
  OX.save = function () {
    var raw = JSON.stringify(cache), L = ls();
    try { if (L) L.setItem(OX.KEY, raw); else mem = raw; return true; }
    catch (e) { mem = raw; return false; }   // storage full (large photos): keep going in memory
  };
  OX.update = function (fn) { var s = OX.load(); fn(s); var ok = OX.save(); subs.forEach(function (f) { try { f(s); } catch (e) { if (root.console) console.error(e); } }); return ok; };
  OX.on = function (fn) { subs.push(fn); };
  OX.reset = function () { cache = OX.defaults(); OX.save(); subs.forEach(function (f) { f(cache); }); return cache; };
  OX.live = function () { return OX.load().live; };
  if (root.addEventListener) root.addEventListener('storage', function (e) { if (e.key === OX.KEY) { cache = null; var s = OX.load(); subs.forEach(function (f) { try { f(s); } catch (err) {} }); } });

  /* ---------- publishing ---------- */
  OX.sections = [['content', 'Announcements, hours & home page'], ['menu', 'Café menu'], ['flavors', 'Cake flavors'], ['pricing', 'Pricing & policies'], ['gallery', 'Photo galleries'], ['quotes', 'Customer quotes']];
  OX.pending = function () { var s = OX.load(); return OX.sections.filter(function (x) { return JSON.stringify(s.live[x[0]]) !== JSON.stringify(s.draft[x[0]]); }).map(function (x) { return { key: x[0], label: x[1] }; }); };
  OX.publish = function () { var p = OX.pending(); if (!p.length) return p; OX.update(function (s) { s.live = JSON.parse(JSON.stringify(s.draft)); s.publishedAt = new Date().toISOString(); s.publishLog.unshift({ at: s.publishedAt, what: p.map(function (x) { return x.label; }) }); s.activity.unshift({ at: s.publishedAt, text: 'Website published: ' + p.map(function (x) { return x.label; }).join(', ') }); }); return p; };
  OX.discard = function () { OX.update(function (s) { s.draft = JSON.parse(JSON.stringify(s.live)); }); };

  /* ---------- cake policy helpers (shared by the builder and the dashboard) ---------- */
  OX.daysUntil = function (dateIso, now) { var t = now || new Date(); var a = new Date(t.getFullYear(), t.getMonth(), t.getDate()); return Math.round((OX.parse(dateIso) - a) / 864e5); };
  /* returns { days, rush, short, sunday, past } for an event date */
  OX.notice = function (dateIso, pricing, now) {
    var d = OX.daysUntil(dateIso, now), p = pricing || OX.live().pricing;
    return { days: d, past: d < 0, rush: d >= 0 && d <= 1, short: d >= 0 && d < p.noticeDays, sunday: OX.parse(dateIso).getDay() === 0 };
  };
  OX.flavorAllowed = function (flavor, dateIso, pricing, now) { if (!flavor || flavor.type !== 'special' || !dateIso) return true; return !OX.notice(dateIso, pricing, now).short; };
  /* smallest published size that covers the servings */
  OX.sizeFor = function (servings, shape, pricing) {
    var p = pricing || OX.live().pricing, n = +servings || 0, list = shape === 'Square' ? p.squares : p.rounds;
    for (var i = 0; i < list.length; i++) if (list[i].max >= n) return list[i];
    return null;
  };
  OX.money = function (n) { var v = Math.round(+n * 100) / 100; return '$' + (v % 1 ? v.toFixed(2) : String(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ---------- writes used by the public pages ---------- */
  function log(s, text) { s.activity.unshift({ at: new Date().toISOString(), text: text }); if (s.activity.length > 60) s.activity.length = 60; }
  function mail(s, to, subject, kind) { s.outbox.unshift({ at: new Date().toISOString(), to: to, subject: subject, kind: kind }); if (s.outbox.length > 80) s.outbox.length = 80; }
  OX.addInquiry = function (data) {
    var id, ok = OX.update(function (s) {
      var k = data.kind, pre = { cake: 'CK-', wedding: 'WD-', catering: 'CT-0', event: 'EV-0' }[k];
      id = pre + (s.seq[k]++); data.id = id; data.status = 'New'; data.createdAt = new Date().toISOString(); data.sample = false; data.fromSite = true;
      data.notes = data.notes || []; data.history = [{ at: data.createdAt, status: 'New' }];
      s.inquiries.unshift(data);
      log(s, 'New ' + ({ cake: 'cake', wedding: 'wedding cake', catering: 'catering', event: 'private event' }[k]) + ' inquiry ' + id + ' received from the website');
      var n = s.notify.staff, want = { cake: n.newCake, wedding: n.newWedding, catering: n.newCatering, event: n.newEvent }[k];
      if (data.rush && n.rush) mail(s, 'Staff', 'RUSH: inquiry ' + id + ' needs a same day / next day answer', 'staff'); else if (want) mail(s, 'Staff', 'New inquiry ' + id + ' from the website', 'staff');
      if (s.notify.customer.received && data.customer && data.customer.email) mail(s, data.customer.email, 'We received your inquiry (' + id + ')', 'customer');
    });
    return { id: id, saved: ok };
  };
  OX.addConsult = function (data) {
    var id; OX.update(function (s) { id = 'WC-' + (s.seq.consult++); data.id = id; data.status = 'Requested'; data.sample = false; data.fromSite = true; data.createdAt = new Date().toISOString(); s.consults.push(data);
      log(s, 'Wedding consultation ' + id + ' requested from the website'); if (s.notify.staff.newWedding) mail(s, 'Staff', 'Consultation request ' + id + ' for ' + data.date + ' at ' + data.time, 'staff'); });
    return id;
  };
  OX.setStatus = function (id, status, note) {
    OX.update(function (s) {
      var q = s.inquiries.filter(function (x) { return x.id === id; })[0]; if (!q || q.status === status) return;
      q.status = status; q.history.push({ at: new Date().toISOString(), status: status }); if (note) q.notes.push({ at: new Date().toISOString(), text: note });
      log(s, id + ' moved to ' + status);
      var c = s.notify.customer, map = { Quoted: c.quoted, Confirmed: c.confirmed, Booked: c.confirmed, Ready: c.ready, Completed: c.completed };
      var subj = { Quoted: 'Your quote from Olexa’s', Confirmed: 'Your order is confirmed', Booked: 'Your event is booked', Ready: 'Your cake is ready for pickup', Completed: 'Thank you from Olexa’s' };
      if (map[status] && q.customer && q.customer.email) mail(s, q.customer.email, subj[status] + ' (' + id + ')', 'customer');
    });
  };
  OX.log = function (text) { OX.update(function (s) { log(s, text); }); };
  OX.mail = function (to, subject, kind) { OX.update(function (s) { mail(s, to, subject, kind || 'customer'); }); };

  /* ---------- small format helpers ---------- */
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  OX.fmtDate = function (isoStr, short) { if (!isoStr) return ''; var d = OX.parse(isoStr.slice(0, 10)); return short ? DOW[d.getDay()].slice(0, 3) + ', ' + MON[d.getMonth()].slice(0, 3) + ' ' + d.getDate() : DOW[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); };
  OX.img = function (p) { return /^(data:|https?:|assets\/)/.test(p) ? p : 'assets/' + p; };   // gallery paths are stored relative to assets/
  OX.esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  if (typeof module !== 'undefined' && module.exports) module.exports = OX; else root.OX = OX;
})(typeof window !== 'undefined' ? window : globalThis);
