/* Green Carts Bimini concept: seed content + demonstration data.
   Facts marked (site) come from greencartsbimini.com as read on 2026-12-24. Everything under `demo` is fictional. */
(function (g) {
  'use strict';

  var business = {
    name: 'Green Carts Bimini',
    line: 'Golf cart rentals',
    address: 'Alice Town, Bimini, The Bahamas',
    phone: '+1 242-465-7157',
    phoneHref: '+12424657157',
    whatsapp: '+1 242-442-7813',
    whatsappHref: '12424427813',
    email: 'info@greencartsbimini.com',
    coords: '25.7272° N, 79.2966° W',
    googleReviews: 118
  };

  var home = {
    h1: ['Your Island.', 'Your Ride.', 'Your Adventure.'],
    sub: 'From the cruise port to the coastline, discover Bimini at your own pace.',
    meetTitle: 'Meet your island ride',
    meetBody: 'Green Carts Bimini gives you a simple way to see the island: a clean, reliable golf cart and the freedom to go where the day takes you. Arriving on a cruise, staying at a resort or tying up at a marina, your cart is ready when you are.',
    finalTitle: 'Island time starts here',
    finalBody: 'Pick your dates, choose your cart and we will have it waiting.'
  };

  var announcement = { on: false, text: '', link: '' };

  /* Fleet (site): names, seats and starting day rates as published. Blurbs are theirs. Features are only what the photos show. */
  var models = [
    {
      id: 'express-l6', name: 'Express L6', seats: 6, rate: 150, active: true,
      blurb: 'Bring the whole crew along in our spacious six-passenger cart, built for shared island days.',
      best: 'Families and groups of five or six',
      photo: 'img/fleet-express-l6.webp', thumb: 'img/fleet-express-l6-sm.webp',
      gallery: ['img/fleet-express-l6.webp', 'img/d06.webp', 'img/g06.webp', 'img/g07.webp', 'img/d05.webp'],
      features: ['Three rows of seating', 'Roof canopy for shade', 'Fold-down windshield', 'Headlights', 'All-terrain tires']
    },
    {
      id: 'express-s4', name: 'Express S4', seats: 4, rate: 120, active: true,
      blurb: 'A lifted, easy-driving island favorite with room for four and plenty of coastal character.',
      best: 'Couples and groups of up to four',
      photo: 'img/fleet-express-s4.webp', thumb: 'img/fleet-express-s4-sm.webp',
      gallery: ['img/fleet-express-s4.webp', 'img/g12.webp', 'img/g16.webp', 'img/g10.webp', 'img/g02.webp'],
      features: ['Lifted ride height', 'Rear-facing back seat with grab bar', 'Roof canopy for shade', 'Fold-down windshield', 'All-terrain tires']
    },
    {
      id: 'ezgo-rxv', name: 'EZ GO RXV', seats: 4, rate: 120, active: true,
      blurb: 'A smooth, dependable four-seater that makes every trip around Bimini feel effortless.',
      best: 'Easy cruising for two to four',
      photo: 'img/fleet-ezgo-rxv.webp', thumb: 'img/fleet-ezgo-rxv-sm.webp',
      gallery: ['img/fleet-ezgo-rxv.webp', 'img/g03.webp', 'img/g05.webp', 'img/g08.webp', 'img/g04.webp'],
      features: ['Rear-facing back seat', 'Roof canopy for shade', 'Fold-down windshield', 'Headlights', 'All-terrain tires']
    }
  ];

  /* Policies (site). Wording tidied, meaning unchanged. The deposit and pay-in-full rules both appear on the current site. */
  var policies = {
    pickup: 'Carts are picked up outside the main entrance of the Hilton at Resorts World Bimini. Arriving by boat or by air? We can bring the cart to you.',
    requirements: 'Drivers must be 18 or older and hold a valid driver’s license.',
    refund: 'There are no refunds on the day of your reservation if you decide not to take the cart.',
    deposit: 'A $30 refundable deposit holds your cart. Deposits are refundable before your booking date, not on the day.',
    payment: 'One-day rentals are paid in full by Zelle or credit card to confirm the booking.',
    pricing: 'Pricing may vary depending on your selected date and availability.',
    road: 'In The Bahamas we drive on the left.'
  };

  var faqs = [
    { q: 'Is a deposit required to reserve?', a: 'Yes. A $30 refundable deposit holds your cart. Deposits are refundable before your booking date, not on the day.' },
    { q: 'How do I pay for a one-day rental?', a: 'One-day rentals are paid in full by Zelle or credit card to confirm and secure the booking.' },
    { q: 'How can I make a deposit?', a: 'After you reserve, we send you instructions for making your deposit.' },
    { q: 'Where do I pick up the golf cart?', a: 'Outside the main entrance of the Hilton at Resorts World Bimini. If you are arriving by boat or by air, we can drop the cart to you.' },
    { q: 'What is the age requirement?', a: 'Drivers must be 18 or older and hold a valid driver’s license.' },
    { q: 'What is the refund policy?', a: 'There are no refunds on the day of your reservation if you decide not to take the cart. This helps us plan carts for every guest.' },
    { q: 'Which side of the road do we drive on?', a: 'The left. In The Bahamas traffic keeps left, and we show you the cart before you set off.' }
  ];

  /* Extras: none are offered on the current site. All are proposals with sample prices for the owner to edit or switch off. */
  var extras = [
    { id: 'cooler', name: 'Cooler with ice', price: 15, per: 'rental', proposed: true, active: true },
    { id: 'beach-kit', name: 'Beach kit: umbrella and two chairs', price: 20, per: 'day', proposed: true, active: true },
    { id: 'phone-mount', name: 'Phone mount and charger', price: 5, per: 'rental', proposed: true, active: true },
    { id: 'speaker', name: 'Bluetooth speaker', price: 10, per: 'day', proposed: true, active: true }
  ];

  var promos = [
    { id: 'p-sample', title: 'Sample offer: midweek island days', text: 'Example promotion created in Green Carts HQ. Switch it on to show it on the website.', code: 'MIDWEEK10', type: 'pct', value: 10, active: false }
  ];
  var seasons = [
    { id: 's-sample', name: 'Sample season: Spring Break', start: '03-08', end: '03-22', adjustPct: 15, active: false }
  ];

  /* Reviews (site): excerpts from Google reviews shown on greencartsbimini.com. */
  var reviews = [
    { id: 'r1', name: 'Kerri', rating: 5, source: 'Google', featured: true, reply: '', text: 'He met us at the location with our golf cart and even gave us a quick tour around the island before leaving us. The pick up and drop off was effortless.' },
    { id: 'r2', name: 'Carla V.', rating: 5, source: 'Google', featured: true, reply: '', text: 'Dion was wonderful to deal with. He communicated with us immediately when we had questions and delivered a nice 4-seater cart on-time when we arrived in Bimini.' },
    { id: 'r3', name: 'S. Dominguez', rating: 5, source: 'Google', featured: true, reply: '', text: 'The cart itself was in excellent condition: clean, comfortable, and perfect for getting around the island.' },
    { id: 'r4', name: 'Brianna C.', rating: 5, source: 'Google', featured: true, reply: '', text: 'The meet up and drop off was seamless and the golf cart was beautiful. We left our towels on the cart and within a few minutes he tracked it down and returned them.' },
    { id: 'r5', name: 'Cindy M.', rating: 5, source: 'Google', featured: true, reply: '', text: 'The entire company made the experience so simple and welcoming. Super responsive and top notch customer service.' },
    { id: 'r6', name: 'Niki B.', rating: 5, source: 'Google', featured: false, reply: '', text: 'We went to the wrong hotel and they went out of their way to bring us our golf carts! Super easy to work with and friendly.' },
    { id: 'r7', name: 'Yurien E.', rating: 5, source: 'Google', featured: false, reply: '', text: 'He met us on time, gave us some suggestions and was extremely helpful and pleasant. The communication before arrival was excellent.' },
    { id: 'r8', name: 'John', rating: 5, source: 'Google', featured: false, reply: '', text: 'He met us on time at location with a beautiful golf cart. Experience was effortless!' }
  ];

  var gallery = [
    { src: 'img/g02.webp', sm: 'img/g02-sm.webp', cap: 'Feet up on the beach', w: 4, h: 3 },
    { src: 'img/g12.webp', sm: 'img/g12-sm.webp', cap: 'Parked under the casuarinas', w: 3, h: 4 },
    { src: 'img/g16.webp', sm: 'img/g16-sm.webp', cap: 'A front-row seat to the water', w: 3, h: 4 },
    { src: 'img/g04.webp', sm: 'img/g04-sm.webp', cap: 'Room for the whole family', w: 4, h: 3 },
    { src: 'img/g13.webp', sm: 'img/g13-sm.webp', cap: 'Pickup at the resort entrance', w: 4, h: 3 },
    { src: 'img/g03.webp', sm: 'img/g03-sm.webp', cap: 'Ready to roll', w: 3, h: 4 },
    { src: 'img/g08.webp', sm: 'img/g08-sm.webp', cap: 'Island day, sorted', w: 3, h: 4 },
    { src: 'img/g11.webp', sm: 'img/g11-sm.webp', cap: 'Keys in hand', w: 16, h: 9 },
    { src: 'img/g09.webp', sm: 'img/g09-sm.webp', cap: 'Future driver', w: 3, h: 4 },
    { src: 'img/g14.webp', sm: 'img/g14-sm.webp', cap: 'Carts lined up at Resorts World', w: 4, h: 3 },
    { src: 'img/g05.webp', sm: 'img/g05-sm.webp', cap: 'Rolling through town', w: 3, h: 4 },
    { src: 'img/g10.webp', sm: 'img/g10-sm.webp', cap: 'Lifted and ready', w: 3, h: 4 },
    { src: 'img/g06.webp', sm: 'img/g06-sm.webp', cap: 'Six seats, shaded', w: 3, h: 4 },
    { src: 'img/g07.webp', sm: 'img/g07-sm.webp', cap: 'Waiting under the palms', w: 3, h: 4 },
    { src: 'img/g15.webp', sm: 'img/g15-sm.webp', cap: 'Morning at the resort steps', w: 4, h: 3 },
    { src: 'img/g01.webp', sm: 'img/g01-sm.webp', cap: 'Blue sky kind of day', w: 3, h: 4 }
  ];

  /* Island guide. Positions: `src:'osm'` come from OpenStreetMap, `src:'approx'` are placed from published descriptions
     and need a local check. `cart:false` places are shown on the map but never added to a driving route. */
  var pois = [
    { id: 'hilton', name: 'Resorts World Bimini', sub: 'Green Carts pickup point', cats: ['places'], lat: 25.75088, lon: -79.27941, src: 'osm', cart: true, stay: 0, img: 'img/g13', credit: 'Green Carts Bimini',
      text: 'The Hilton, casino and marina at the north end of the island. Your cart is waiting outside the main hotel entrance.', dir: 'Follow King’s Highway north until it becomes Bimini Bay Way. The hotel entrance is on your left.' },
    { id: 'cruise-port', name: 'Bimini Cruise Port', sub: 'Where the ships dock', cats: ['places', 'photo'], lat: 25.74820, lon: -79.28255, src: 'osm', cart: true, stay: 10, img: 'img/poi-cruiseport', credit: 'StarrySkye1205, CC0',
      text: 'The long pier on the ocean side of the island. Passengers walk or ride the tram down the pier; carts meet you on shore, not on the pier itself.', dir: 'The pier gate is beside King’s Highway, just south of Resorts World.' },
    { id: 'fishermans', name: 'Fisherman’s Village', sub: 'Shops and bites on the marina', cats: ['shopping', 'food', 'marinas'], lat: 25.74765, lon: -79.28163, src: 'osm', cart: true, stay: 30, img: 'img/poi-marina', credit: 'Daniel Piraino, public domain',
      text: 'A cluster of shops, a pizzeria and a rum bar around the marina at the south edge of Resorts World.', dir: 'Turn toward the harbour at the Resorts World gateway.' },
    { id: 'rw-marina', name: 'Resorts World Bimini Marina', sub: 'Mega-yacht watching', cats: ['marinas'], lat: 25.75233, lon: -79.27793, src: 'osm', cart: true, stay: 15, img: 'img/poi-marina', credit: 'Daniel Piraino, public domain',
      text: 'The big marina on the harbour side of the resort. A good first stop if you are meeting a boat.', dir: 'Behind the casino, on the harbour side.' },
    { id: 'paradise-beach', name: 'Paradise Beach', sub: 'North-end sand', cats: ['beaches', 'photo'], lat: 25.75908, lon: -79.27774, src: 'osm', cart: true, stay: 60, img: 'img/g16', credit: 'Green Carts Bimini',
      text: 'Soft sand and loungers on the ocean side, north of the hotel. Calm, clear and close to the pickup point.', dir: 'Continue north past the hotel on Bimini Bay Way.' },
    { id: 'three-sisters', name: 'Three Sisters Rocks', sub: 'Rocks just offshore', cats: ['photo', 'attractions'], lat: 25.76040, lon: -79.27800, src: 'osm', cart: true, stay: 15, img: 'img/poi-shore', credit: 'Pietro Valocchi, CC BY 3.0',
      text: 'Three rocks standing in the shallows off the north-west shore. Park near the beach and walk to the water for the view.', dir: 'At the north end of the ocean-side road, past Paradise Beach.' },
    { id: 'spook-hill', name: 'Spook Hill Beach', sub: 'The quiet one', cats: ['beaches', 'local'], lat: 25.74352, lon: -79.28728, src: 'osm', cart: true, stay: 45, img: 'img/poi-sunset', credit: 'SerenityNow, CC BY-SA 3.0',
      text: 'Quieter than the beaches to the south and good for families. It takes its name from the cemetery nearby.', dir: 'Turn toward the ocean at Spook Hill, north of Porgy Bay.' },
    { id: 'ediths', name: 'Edith’s Pizza', sub: 'Porgy Bay', cats: ['food', 'local'], lat: 25.74112, lon: -79.28705, src: 'osm', cart: true, stay: 40, img: '', art: 'food',
      text: 'Pizza and Bahamian food on King’s Highway in Porgy Bay.', dir: 'On King’s Highway in Porgy Bay.' },
    { id: 'stuarts', name: 'Stuart’s Conch Salad Stand', sub: 'Fresh conch, harbour side', cats: ['food', 'local'], lat: 25.73925, lon: -79.28924, src: 'osm', cart: true, stay: 35, img: 'img/poi-conchs', credit: 'SerenityNow, CC BY-SA 3.0',
      text: 'Conch salad made in front of you beside the harbour. Bring cash and an appetite.', dir: 'On the harbour side of King’s Highway between Bailey Town and Porgy Bay.' },
    { id: 'bailey-town', name: 'Bailey Town', sub: 'Where Bimini lives', cats: ['places', 'local'], lat: 25.73418, lon: -79.29256, src: 'osm', cart: true, stay: 15, img: '', art: 'town',
      text: 'The island’s largest settlement: churches, corner shops and bright houses strung along King’s Highway.', dir: 'King’s Highway runs straight through it.' },
    { id: 'nates', name: 'Nate’s Bimini Bread', sub: 'Warm, sweet loaves', cats: ['food', 'local'], lat: 25.73328, lon: -79.29433, src: 'osm', cart: true, stay: 15, img: '', art: 'food',
      text: 'A Bailey Town bakery known for sweet Bimini bread. Go early; loaves sell out.', dir: 'In Bailey Town, on the ocean side of King’s Highway.' },
    { id: 'blister', name: 'Blister Beach', sub: 'Long white sand', cats: ['beaches'], lat: 25.73500, lon: -79.29380, src: 'approx', cart: true, stay: 45, img: 'img/poi-sunset-palms', credit: 'SerenityNow, CC BY-SA 3.0',
      text: 'The middle stretch of the ocean-side beach, with fewer visitors than Radio Beach.', dir: 'Along Queen’s Highway on the ocean side of Bailey Town.' },
    { id: 'dolphin-house', name: 'The Dolphin House', sub: 'Ashley Saunders’ museum', cats: ['attractions', 'photo', 'local'], lat: 25.72960, lon: -79.29620, src: 'approx', cart: true, stay: 40, img: '', art: 'dolphin',
      text: 'A house and museum built by hand since 1993 by Bimini historian Ashley Saunders, covered in shells, sea glass and dolphin mosaics. Visits are by tour, so call ahead.', dir: 'On Saunders Street, off Queen’s Highway in Alice Town.' },
    { id: 'memorial', name: 'Memorial Park', sub: 'Flags over the harbour road', cats: ['attractions', 'photo'], lat: 25.72771, lon: -79.29562, src: 'osm', cart: true, stay: 10, img: 'img/poi-memorial', credit: 'Pietro, CC BY-SA 4.0',
      text: 'The Bimini War Veterans Memorial, a small park beside King’s Highway in Alice Town.', dir: 'On King’s Highway near the police station.' },
    { id: 'alice-town', name: 'Alice Town', sub: 'The gateway to The Bahamas', cats: ['places', 'photo'], lat: 25.72720, lon: -79.29655, src: 'osm', cart: true, stay: 20, img: 'img/poi-gateway', credit: 'Pietro, CC BY-SA 4.0',
      text: 'Bimini’s main town: marinas on one side, beach on the other and one main street between them.', dir: 'At the south end of King’s Highway.' },
    { id: 'big-game', name: 'Bimini Big Game Club', sub: 'Resort and marina', cats: ['marinas', 'food'], lat: 25.72681, lon: -79.29552, src: 'osm', cart: true, stay: 30, img: 'img/poi-boardwalk', credit: 'Pietro, CC BY-SA 4.0',
      text: 'A classic sport-fishing marina with a bar and grill on the harbour.', dir: 'On the harbour side of King’s Highway in Alice Town.' },
    { id: 'blue-water', name: 'Bimini Blue Water Marina', sub: 'Harbour docks', cats: ['marinas'], lat: 25.72480, lon: -79.29768, src: 'osm', cart: true, stay: 10, img: 'img/poi-dock', credit: 'SerenityNow, CC BY-SA 3.0',
      text: 'Docks on the Alice Town harbour front. If you arrive here by boat, we can bring your cart to you.', dir: 'On the harbour side of King’s Highway.' },
    { id: 'museum', name: 'Bimini Museum', sub: 'Island history upstairs', cats: ['attractions'], lat: 25.72380, lon: -79.29860, src: 'approx', cart: true, stay: 30, img: 'img/poi-museum', credit: 'Pietro, CC BY-SA 4.0',
      text: 'Bimini’s story in an old two-storey building near the straw market: fishing legends, Hemingway and the rum-running years.', dir: 'On King’s Highway, a short walk from the Government Dock.' },
    { id: 'straw-market', name: 'Straw Market', sub: 'Bimini Craft Centre', cats: ['shopping', 'local'], lat: 25.72350, lon: -79.29845, src: 'approx', cart: true, stay: 30, img: 'img/poi-straw', credit: 'Pietro, CC BY-SA 4.0',
      text: 'Stalls of straw work, T-shirts and souvenirs beside the Government Dock.', dir: 'Next to the Government Dock in Alice Town.' },
    { id: 'ferry-dock', name: 'Government Dock', sub: 'Water taxi to South Bimini', cats: ['places', 'marinas'], lat: 25.72345, lon: -79.29820, src: 'osm', cart: true, stay: 5, img: 'img/poi-craft', credit: 'Pietro, CC BY-SA 4.0',
      text: 'The water taxi to South Bimini and the airport leaves from here. Carts stay on North Bimini; there is no road between the islands.', dir: 'At the south end of King’s Highway.' },
    { id: 'radio-beach', name: 'Radio Beach', sub: 'The lively one', cats: ['beaches', 'photo'], lat: 25.72450, lon: -79.29990, src: 'approx', cart: true, stay: 60, img: 'img/poi-radio', credit: 'Pietro, CC BY-SA 4.0',
      text: 'The closest beach to Alice Town, with beach bars, music and bright water.', dir: 'On Queen’s Highway, on the ocean side of Alice Town.' },
    { id: 'cjs', name: 'CJ’s Deli and Sherri’s Beach Bar', sub: 'Beach bars on Radio Beach', cats: ['food', 'local'], lat: 25.72446, lon: -79.29935, src: 'osm', cart: true, stay: 45, img: 'img/poi-kalik', credit: 'SerenityNow, CC BY-SA 3.0',
      text: 'Cold Kalik, cracked conch and burgers with your feet nearly in the sand.', dir: 'On Queen’s Highway at Radio Beach.' },
    { id: 'end-of-world', name: 'End of the World Sand Bar', sub: 'Sign the wall', cats: ['food', 'attractions', 'local'], lat: 25.72218, lon: -79.29955, src: 'osm', cart: true, stay: 30, img: '', art: 'bar',
      text: 'A small bar with a sand floor at the south end of Alice Town, covered in names left by visitors.', dir: 'Near the south end of King’s Highway.' },
    { id: 'wreck', name: 'Gallant Lady shipwreck', sub: 'Rust on the rocks', cats: ['photo', 'attractions'], lat: 25.72290, lon: -79.30060, src: 'approx', cart: true, stay: 15, img: 'img/poi-wreck', credit: 'SerenityNow, CC BY-SA 3.0',
      text: 'The rusting remains of a freighter on the rocky shore near the south end of the island.', dir: 'Follow Queen’s Highway south past Radio Beach and walk to the shore.' },
    { id: 'bimini-road', name: 'Bimini Road', sub: 'By boat only', cats: ['attractions'], lat: 25.76725, lon: -79.27794, src: 'osm', cart: false, stay: 0, img: 'img/poi-sandflats', credit: 'SerenityNow, CC BY-SA 3.0',
      text: 'A line of underwater limestone blocks off Paradise Point, also called the Atlantis Road. It is a snorkel or dive trip, not a drive.', dir: 'Offshore. Book a boat trip; golf carts cannot reach it.' }
  ];

  var cats = [
    { id: 'beaches', name: 'Beaches' }, { id: 'food', name: 'Food and Drinks' }, { id: 'attractions', name: 'Attractions' },
    { id: 'shopping', name: 'Shopping' }, { id: 'photo', name: 'Photography' }, { id: 'local', name: 'Local Favorites' },
    { id: 'marinas', name: 'Marinas' }, { id: 'places', name: 'Towns and landmarks' }
  ];

  var itineraries = [
    { id: 'three-hours', name: 'Three Hours in Bimini', note: 'Short on time? One beach, one bite, one story.', stops: ['hilton', 'stuarts', 'dolphin-house', 'radio-beach', 'hilton'] },
    { id: 'cruise-day', name: 'The Perfect Cruise Ship Day', note: 'Off the ship, round the island and back with time to spare.', stops: ['hilton', 'dolphin-house', 'straw-market', 'radio-beach', 'cjs', 'stuarts', 'hilton'] },
    { id: 'beach-hopper', name: 'Bimini Beach Hopper', note: 'Four beaches, north to south, towel never dry.', stops: ['hilton', 'paradise-beach', 'spook-hill', 'blister', 'radio-beach', 'hilton'] },
    { id: 'food-culture', name: 'Food and Culture', note: 'Bread, conch, history and a sand-floor bar.', stops: ['hilton', 'nates', 'dolphin-house', 'museum', 'straw-market', 'end-of-world', 'stuarts', 'hilton'] },
    { id: 'full-day', name: 'A Full Day on the Island', note: 'Top to bottom and back again.', stops: ['hilton', 'three-sisters', 'paradise-beach', 'fishermans', 'spook-hill', 'nates', 'dolphin-house', 'alice-town', 'museum', 'wreck', 'radio-beach', 'cjs', 'stuarts', 'hilton'] }
  ];

  var arrival = {
    methods: [
      { id: 'cruise', name: 'Cruise Ship' }, { id: 'resort', name: 'Staying at a Resort' }, { id: 'air', name: 'Arriving by Air' },
      { id: 'boat', name: 'Private Boat' }, { id: 'island', name: 'Already on the Island' }
    ],
    hotels: ['Hilton at Resorts World Bimini', 'Bimini Big Game Club Resort & Marina', 'Bimini Blue Water Resort', 'Sea Crest Hotel & Marina', 'Vacation rental or other'],
    marinas: ['Resorts World Bimini Marina', 'Fisherman’s Village Marina', 'Bimini Big Game Club Marina', 'Bimini Blue Water Marina', 'Sea Crest Marina', 'Browns Marina', 'Other dock'],
    cruiseLines: ['Carnival Cruise Line', 'Royal Caribbean', 'Virgin Voyages', 'Celebrity Cruises', 'Norwegian Cruise Line', 'Other']
  };

  var seo = {
    home: { title: 'Golf Cart Rentals in Bimini, Bahamas | Green Carts Bimini', desc: 'Rent a golf cart in Bimini with Green Carts. Four and six passenger carts from $120 a day, pickup at Resorts World Bimini, delivery for boat and air arrivals.' },
    fleet: { title: 'Our Golf Carts | Green Carts Bimini', desc: 'Compare the Express L6, Express S4 and EZ GO RXV. Find the right golf cart for your group and check availability for your dates in Bimini.' },
    explore: { title: 'Explore Bimini by Golf Cart | Green Carts Bimini', desc: 'An interactive map of North Bimini with beaches, conch stands, the Dolphin House and ready-made golf cart itineraries.' },
    cruise: { title: 'Bimini Cruise Port Golf Cart Rental Guide | Green Carts Bimini', desc: 'Arriving in Bimini by cruise ship? How to pick up a golf cart, what to see in a few hours and how to be back before all-aboard.' },
    faq: { title: 'Bimini Golf Cart Rental FAQ | Green Carts Bimini', desc: 'Deposits, pickup, driver requirements and refunds for golf cart rentals with Green Carts Bimini.' },
    about: { title: 'About Green Carts Bimini', desc: 'Green Carts Bimini is a locally run golf cart rental company in Alice Town, Bimini, The Bahamas.' },
    gallery: { title: 'Photo Gallery | Green Carts Bimini', desc: 'Guests, golf carts and island days: photos from Green Carts Bimini.' },
    contact: { title: 'Contact Green Carts Bimini', desc: 'Call +1 242-465-7157, WhatsApp +1 242-442-7813 or email info@greencartsbimini.com to rent a golf cart in Bimini.' },
    how: { title: 'How Renting a Golf Cart Works | Green Carts Bimini', desc: 'Three steps from choosing your dates to driving off: how reservations, payment and pickup work at Green Carts Bimini.' },
    reserve: { title: 'Reserve a Golf Cart | Green Carts Bimini', desc: 'Check availability and reserve your Bimini golf cart online or by WhatsApp.' }
  };

  var settings = {
    depositAmount: 30, oneDayFull: true, dayBasis: '24h', taxPct: 0, taxLabel: 'VAT',
    methods: ['Zelle', 'Credit card'], provider: 'Not connected (demo)',
    cruiseBufferMin: 60, minAge: 18, openTime: '08:00', closeTime: '18:00', cartSpeedMph: 10,
    pickupDefault: 'Hilton main entrance, Resorts World Bimini',
    staff: ['Sample Employee', 'Sample Technician', 'Sample Dispatcher'],
    ownerConfirm: { paymentRules: false }
  };

  /* ------------------------------------------------------------ demonstration operations data (all fictional) */
  var demo = {
    units: [
      ['GC-001', 'express-l6', 'Blue'], ['GC-002', 'express-l6', 'White'], ['GC-003', 'express-l6', 'Navy'], ['GC-004', 'express-l6', 'Silver'],
      ['GC-005', 'express-s4', 'Graphite'], ['GC-006', 'express-s4', 'Orange'], ['GC-007', 'express-s4', 'Silver'], ['GC-008', 'express-s4', 'Orange'],
      ['GC-009', 'ezgo-rxv', 'White'], ['GC-010', 'ezgo-rxv', 'Blue'], ['GC-011', 'ezgo-rxv', 'Steel blue'], ['GC-012', 'ezgo-rxv', 'Steel blue']
    ],
    people: [
      ['Marcus Bellamy', 'marcus.bellamy@example.com', '+1 305-555-0142'], ['Priya Raman', 'priya.raman@example.com', '+1 404-555-0177'],
      ['Tom and Erin Whitaker', 'whitakers@example.com', '+1 615-555-0119'], ['Daniela Ortiz', 'daniela.ortiz@example.com', '+1 786-555-0163'],
      ['Graham Holloway', 'g.holloway@example.com', '+1 954-555-0128'], ['Simone Laurent', 'simone.laurent@example.com', '+1 212-555-0191'],
      ['Kofi Mensah', 'kofi.mensah@example.com', '+1 678-555-0106'], ['Hannah Lindqvist', 'hannah.l@example.com', '+1 312-555-0154'],
      ['Reggie Thompson', 'reggie.t@example.com', '+1 561-555-0137'], ['Aiko Tanaka', 'aiko.tanaka@example.com', '+1 415-555-0185'],
      ['Luis Carvalho', 'luis.carvalho@example.com', '+1 407-555-0122'], ['Beth Kowalski', 'beth.k@example.com', '+1 216-555-0148'],
      ['Devon Clarke', 'devon.clarke@example.com', '+1 242-555-0110'], ['Natalie Greer', 'natalie.greer@example.com', '+1 843-555-0169'],
      ['Omar Haddad', 'omar.haddad@example.com', '+1 713-555-0131'], ['Rosa Delgado', 'rosa.delgado@example.com', '+1 305-555-0158'],
      ['Ian McBride', 'ian.mcbride@example.com', '+1 904-555-0114'], ['Chloe Bennett', 'chloe.bennett@example.com', '+1 617-555-0172'],
      ['Victor Nwosu', 'victor.nwosu@example.com', '+1 469-555-0126'], ['Emily Sato', 'emily.sato@example.com', '+1 206-555-0193'],
      ['Jack Fontaine', 'jack.fontaine@example.com', '+1 504-555-0145'], ['Maya Petrov', 'maya.petrov@example.com', '+1 720-555-0108'],
      ['Sam Okafor', 'sam.okafor@example.com', '+1 813-555-0151'], ['Lena Fischer', 'lena.fischer@example.com', '+1 646-555-0187'],
      ['Carlos Mendez', 'carlos.mendez@example.com', '+1 786-555-0116'], ['Grace Whitfield', 'grace.w@example.com', '+1 770-555-0139']
    ],
    ships: [['Carnival Cruise Line', 'Carnival Conquest'], ['Virgin Voyages', 'Scarlet Lady'], ['Royal Caribbean', 'Freedom of the Seas'], ['Celebrity Cruises', 'Celebrity Reflection']]
  };

  g.GCDATA = {
    business: business, home: home, announcement: announcement, models: models, policies: policies, faqs: faqs, extras: extras,
    promos: promos, seasons: seasons, reviews: reviews, gallery: gallery, pois: pois, cats: cats, itineraries: itineraries,
    arrival: arrival, seo: seo, settings: settings, demo: demo
  };
  if (typeof module !== 'undefined') module.exports = g.GCDATA;
})(typeof window !== 'undefined' ? window : globalThis);
