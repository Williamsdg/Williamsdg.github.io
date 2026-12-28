// Groovy Dawg Inflatables: real inventory and published prices, read from
// groovydawginflatables.com (Event Rental Systems store) on 2026-12-27.
// `url` is the item's own page on their live booking system.
(function (root) {
  const BOOK = 'https://www.groovydawginflatables.com';
  const ORDER_BY_DATE = BOOK + '/order-by-date/?show_instructions=1';
  const PHONE = '256-489-1798';
  const PHONE_HREF = 'tel:+12564891798';
  const EMAIL = 'groovydawginflatables@gmail.com';

  const CATS = [
    { key: 'bounce', name: 'Bounce houses', short: 'Bounce houses', color: 'pink', ers: '/category/bounce_houses/', hero: '73847',
      blurb: 'Classic jumpers, several with a basketball goal inside.' },
    { key: 'slide', name: 'Water slides', short: 'Slides', color: 'turq', ers: '/category/dry_or_water_slides/', hero: '73895',
      blurb: 'Big slides that run wet on hot days or dry any time.' },
    { key: 'combo', name: 'Combo bouncers', short: 'Combos', color: 'tang', ers: '/category/combo_bounce_house_dry_or_water/', hero: '73889',
      blurb: 'Bounce and slide in one unit. Wet or dry.' },
    { key: 'obstacle', name: 'Obstacle course', short: 'Obstacle', color: 'sun', ers: '/category/obstacle_course/', hero: '73876',
      blurb: 'Climb, crawl and race through it, start to finish.' },
    { key: 'games', name: 'Interactive games', short: 'Games', color: 'purple', ers: '/category/interactive_games/', hero: '73868',
      blurb: 'Carnival and sports challenges for older kids and grown-ups.' },
    { key: 'characters', name: 'Character visits', short: 'Characters', color: 'pink', ers: '/category/costumes_with_a_person_for_2_hours/', hero: '73882',
      blurb: 'A costumed character at your party for 2 hours, or rent the costume on its own.' },
    { key: 'concessions', name: 'Concessions & add-ons', short: 'Concessions', color: 'sun', ers: '/category/concessions_and_add-ons/', hero: '73590',
      blurb: 'Sno cones, tables, chairs, a fan and a generator.' },
    { key: 'dj', name: 'DJ services', short: 'DJ', color: 'purple', ers: '/category/dj_services/', hero: null,
      blurb: 'Music for the party, from the same crew that brings the bounce.' }
  ];

  // wet: true = their listing is in a "dry or water" category.
  const P = [
    // Bounce houses
    { id: '73844', name: 'Princess Bounce', cat: 'bounce', price: 175, url: '/items/princess_bounce/' },
    { id: '73845', name: 'Disney Princess Bounce', cat: 'bounce', price: 200, url: '/items/disney_princess_bounce/' },
    { id: '73847', name: 'Sports Bounce', cat: 'bounce', price: 200, url: '/items/sports_bounce/' },
    { id: '73870', name: 'Castle with Basketball & Obstacle', cat: 'bounce', price: 225, url: '/items/castle_with_basketball_and_obstacle/', sheet: true },
    { id: '73890', name: 'Toxic Waste with Basketball Goal', cat: 'bounce', price: 225, url: '/items/toxic_waste_with_basketball_goal/' },
    { id: '73891', name: 'Red, White & Blue with Basketball Goal', cat: 'bounce', price: 225, url: '/items/red_white_and_blue_with_basketball_goal/' },
    { id: '73892', name: 'Winter Bounce with Basketball Goal', cat: 'bounce', price: 225, url: '/items/winter_bounce_with_bb_goal/' },
    // Combos (dry or water)
    { id: '73874', name: 'Bounce Slide Combo', cat: 'combo', price: 275, url: '/items/bounce_slide_combo/', wet: true, sheet: true },
    { id: '73875', name: 'Castle Bounce Slide Combo', cat: 'combo', price: 275, url: '/items/castle_bounce_slide_combo/', wet: true, sheet: true },
    { id: '73894', name: 'Jungle Gym 2-in-1 Double Slide', cat: 'combo', price: 275, url: '/items/jungle_gym_2_in_1_double_slide/', wet: true },
    { id: '73869', name: 'Minecraft Bounce', cat: 'combo', price: 300, url: '/items/minecraft_bounce/', wet: true, sheet: true },
    { id: '73889', name: '4-in-1 Tropical Slide', cat: 'combo', price: 350, url: '/items/4_in_1_tropical_slide/', wet: true },
    // Slides (dry or water)
    { id: '73850', name: '16ft Tropical Slide', cat: 'slide', price: 275, url: '/items/16_tropical_slide/', wet: true },
    { id: '73895', name: '20ft Wild Thing', cat: 'slide', price: 350, url: '/items/20ft_wild_thing/', wet: true },
    { id: '73896', name: '16ft Dolphin Slide', cat: 'slide', price: 350, url: '/items/16ft_dolphin_slide/', wet: true, photoOnly: true },
    { id: '73897', name: '20ft Minion Slide', cat: 'slide', price: 350, url: '/items/20ft_minion_slide/', wet: true },
    { id: '73898', name: 'Red, Blue & Yellow 18ft Slide', cat: 'slide', price: 350, url: '/items/red_ble_yellow_18ft_slide/', wet: true },
    { id: '73872', name: 'Volcano Double Slide', cat: 'slide', price: 375, url: '/items/volcano_double_slide/', wet: true, sheet: true },
    { id: '73873', name: '20ft Zombie Slide', cat: 'slide', price: 375, url: '/items/20ft_zombie_slide/', wet: true, sheet: true },
    // Obstacle
    { id: '73876', name: 'Obstacle Course', cat: 'obstacle', price: 350, url: '/items/obstacle_course/', sheet: true },
    // Interactive games
    { id: '73868', name: 'Sports Interactive', cat: 'games', price: 250, url: '/items/sports_interactive/' },
    { id: '73860', name: 'Grand Carnival Interactive', cat: 'games', price: 250, url: '/items/grand_carnival_interactive/', sheet: true },
    // Characters with a person, 2 hours
    { id: '73882', name: 'Elmo', cat: 'characters', price: 300, url: '/items/elmo/', photo: true, visit: true },
    { id: '73877', name: 'Minnie Mouse', cat: 'characters', price: 300, url: '/items/minnie_mouse/', photo: true, visit: true },
    { id: '73881', name: 'Mickey Mouse', cat: 'characters', price: 300, url: '/items/mickey_mouse/', photo: true, visit: true },
    { id: '73880', name: 'Hello Kitty', cat: 'characters', price: 300, url: '/items/hello_kitty/', photo: true, visit: true },
    { id: '73879', name: 'Leonardo', cat: 'characters', price: 300, url: '/items/leonardo/', photo: true, visit: true },
    { id: '73878', name: 'Bunny Rabbit', cat: 'characters', price: 300, url: '/items/bunny_rabbit/', photo: true, visit: true },
    // Costume only (price includes $50 cleaning fee)
    { id: '73886', name: 'Elmo costume', cat: 'characters', price: 200, url: '/items/elmo_fits_small_to_large_build_58_to_59_140_to_250/', photo: '73882', costume: true, fit: "Fits small to large build, 5'8\" to 5'9\", 140 to 250 lbs" },
    { id: '73883', name: 'Minnie Mouse costume', cat: 'characters', price: 200, url: '/items/minnie_mouse_fits_small_to_medium_52_to_55/', photo: '73877', costume: true, fit: "Fits small to medium, 5'2\" to 5'5\"" },
    { id: '73885', name: 'Mickey Mouse costume', cat: 'characters', price: 200, url: '/items/mickey_mouse_fits_small_to_medium__58_to_59_140_to_150_lbs/', photo: '73881', costume: true, fit: "Fits small to medium, 5'8\" to 5'9\", 140 to 150 lbs" },
    { id: '73884', name: 'Hello Kitty costume', cat: 'characters', price: 200, url: '/items/hello_kitty_fits_small_to_medium_52_to_55/', photo: '73880', costume: true, fit: "Fits small to medium, 5'2\" to 5'5\"" },
    { id: '73887', name: 'Leonardo costume', cat: 'characters', price: 200, url: '/items/leonardo_fits_sm_to_lrg_build_58_to_62_up_to_200lbs/', photo: '73879', costume: true, fit: "Fits small to large build, 5'8\" to 6'2\", up to 200 lbs" },
    { id: '73888', name: 'Bunny Rabbit costume', cat: 'characters', price: 200, url: '/items/bunny_rabbit_fits_small_to_medium_build_56_to_511_150_to_180_lbs/', photo: '73878', costume: true, fit: "Fits small to medium build, 5'6\" to 5'11\", 150 to 180 lbs" },
    // Concessions and add-ons
    { id: '73590', name: 'Sno Cone Machine', cat: 'concessions', price: 60, url: '/items/sno_cone_machine/', group: 'treats' },
    { id: '73839', name: 'Cherry sno cone flavor', cat: 'concessions', price: 10, url: '/items/cherry_sno_cone_flavor_choice/', group: 'flavor', qty: true, swatch: '#E8314A' },
    { id: '73840', name: 'Grape sno cone flavor', cat: 'concessions', price: 10, url: '/items/grape_sno_cone_flavor_choice/', group: 'flavor', qty: true, swatch: '#7B3FBF' },
    { id: '73841', name: 'Lemon-Lime sno cone flavor', cat: 'concessions', price: 10, url: '/items/lemon-lime_sno_cone_flavor_choice/', group: 'flavor', qty: true, swatch: '#7FD23A' },
    { id: '73568', name: 'White Chairs', cat: 'concessions', price: 2, url: '/items/white_chairs/', group: 'seating', qty: true, unit: 'chair' },
    { id: '73569', name: 'Rectangle Tables', cat: 'concessions', price: 10, url: '/items/rectangle_tables/', group: 'seating', qty: true, unit: 'table' },
    { id: '73863', name: 'Round Tables', cat: 'concessions', price: 12, url: '/items/round_tables/', group: 'seating', qty: true, unit: 'table' },
    { id: '73861', name: 'Industrial Fan', cat: 'concessions', price: 50, url: '/items/industrial_fan/', group: 'power' },
    { id: '73864', name: 'Generator', cat: 'concessions', price: 75, url: '/items/generator/', group: 'power', note: 'Four-plug generator' },
    { id: '73838', name: 'Gift Card', cat: 'concessions', price: 100, url: '/items/gift_card_$100/', group: 'gift', banner: true, noParty: true },
    // DJ
    { id: '73865', name: 'DJ Services', cat: 'dj', price: 150, url: '/items/dj_services/', art: 'dj' }
  ];

  P.forEach(p => {
    p.href = BOOK + p.url;
    if (p.photo === true) p.photoSrc = `p/${p.id}-photo.jpg`;
    else if (typeof p.photo === 'string') p.photoSrc = `p/${p.photo}-photo.jpg`;
    if (p.photoOnly) p.photoSrc = `p/${p.id}-photo.jpg`;
    p.img = p.photoSrc || (p.banner ? `p/${p.id}-sheet.jpg` : p.art ? null : `p/${p.id}.webp`);
    p.cut = !p.photoSrc && !p.banner && !p.art;
    if (p.sheet) p.sheetSrc = `p/${p.id}-sheet.jpg`;
    if (p.photoOnly) p.cut = false;
  });

  // Their FAQ, lightly trimmed for reading on a phone. Source: /frequently_asked_questions/
  const FAQ = [
    { q: 'Does the price include delivery and setup?', a: 'Yes. Additional fees may apply for areas farther out, and prices do not include sales tax.', tag: 'delivery' },
    { q: 'Do you deliver to other cities?', a: 'Yes. Travel to farther cities can mean an extra truck and labor, so call the office for a current quote.', tag: 'delivery' },
    { q: 'Does the standard 4-hour rental include setup time?', a: 'No. The crew arrives early to set up, so you get the entire rental time to play.', tag: 'delivery' },
    { q: 'When do you set up?', a: 'Usually 1 to 3 hours before your rental time begins. On very busy days setup can be up to 4 hours early; if so, Groovy Dawg calls the Friday before to make sure someone will be at the party location.', tag: 'delivery' },
    { q: 'Are the inflatables clean?', a: 'Yes. Every unit is cleaned and disinfected after every rental.', tag: 'safety' },
    { q: 'Does it have to stay plugged in?', a: 'Yes. A blower keeps the unit inflated the whole time, so you need an outlet within 50 feet or a generator. The crew brings its own heavy-duty cords, because longer household cords can trip your breaker.', tag: 'setup' },
    { q: 'Can you set up at a park?', a: 'Yes, and parks are great. Most parks do not have electricity, so rent a generator. Park spots are first come, first served, so claim yours early in the day.', tag: 'setup' },
    { q: 'What payments do you take?', a: 'Cash or credit card. If you pay cash, please have exact change; drivers do not carry cash.', tag: 'booking' },
    { q: 'Do you require a deposit?', a: 'Yes. Every order needs a $50 credit card deposit. It is fully refundable if you cancel at least 8 days before your rental date. Cancel 2 to 7 days before and you get a rain check good for 1 year.', tag: 'booking' },
    { q: 'How much space does an inflatable need?', a: 'Check the space listed with each unit; some are very big. Measure your space when in doubt. Units need room for stakes and the blower, and can’t rub against walls or trees. If you have stairs or a tiered yard, call the office to talk through setup.', tag: 'setup' },
    { q: 'Any special requirements for the big units?', a: 'Make sure there is at least 4 feet of clear access to the setup spot. The largest units weigh up to 650 pounds, so the crew needs a clear path.', tag: 'setup' },
    { q: 'What surfaces can you set up on?', a: 'Grass (the favorite, and best for the kids), dirt, asphalt and concrete. Not rocks of any kind: the rubbing wears through the vinyl.', tag: 'setup' },
    { q: 'Can I see the contract and safety rules?', a: 'Yes. A link comes with your receipt after you order, or contact the office.', tag: 'safety' },
    { q: 'Am I responsible if a unit is damaged?', a: 'Not for normal wear and tear. If a seam opens, tell Groovy Dawg right away. Damage from ignoring the safety rules or negligence, like leaving the blower on in high winds, is the renter’s responsibility. You sign the safety rules so you can be the trained operator.', tag: 'safety' }
  ];

  const api = { BOOK, ORDER_BY_DATE, PHONE, PHONE_HREF, EMAIL, CATS, P, FAQ,
    byId: id => P.find(p => p.id === id), inCat: k => P.filter(p => p.cat === k) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GDCat = api;
})(typeof window !== 'undefined' ? window : globalThis);
