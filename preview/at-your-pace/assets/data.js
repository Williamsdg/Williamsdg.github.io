/* At YOUR Pace Private Tours — shared content + planner data.
   Loaded by the build (node) and by the browser (window.AYP).
   Every fact marked src:'wix' / 'tbl' comes from the business's own published pages
   (see FACTS.md). Dwell times, drive times and pace logic are CONCEPT suggestions. */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.AYP = factory();
})(this, function () {
  var BIZ = {
    name: 'At YOUR Pace Private Tours',
    short: 'At YOUR Pace',
    owner: 'Anthea Lewis',
    role: 'Founder & Private Tour Operator',
    phone: '+1 (242) 443-8890',
    phoneHref: 'tel:+12424438890',
    email: 'atyourpaceprivatetours@gmail.com',
    city: 'Nassau, New Providence, The Bahamas',
    tz: 'America/Nassau',
    instagram: 'https://instagram.com/atyourpaceprivatetours/',
    twitter: 'https://twitter.com/atyourpace242',
    youtube: 'https://www.youtube.com/channel/UC2gLRJpJ2VXZLkqGq-FPM1Q/featured',
    tbl: 'https://www.toursbylocals.com/tour-guides/bahamas/nassau/guide-profile/anthea-l-664d21e196689af34333d426',
    award: { name: 'Travel & Hospitality Award winner', year: 2022, url: 'https://thawards.com/at-your-pace-private-tours-is-a-travel-hospitality-award-winner-for-2022/' },
    credentials: [
      { t: 'Bahama Host Certification', by: 'The Bahamas Ministry of Tourism' },
      { t: 'Ambassador Certification', by: 'The Bahamas Ministry of Tourism' },
      { t: 'Tour Operator Business License', by: 'The Bahamas Ministry of Finance' },
      { t: 'Public Service Driver’s License', by: 'Road Traffic Department' },
      { t: 'First Aid & CPR Certification', by: 'The Bahamas Red Cross Society' }
    ],
    rating: { value: '5.0', count: 5, source: 'ToursByLocals' },
    groupMax: 6,
    included: ['Private guide: Anthea, all day', 'Private, air-conditioned transportation', 'Unlimited bottled water', 'Mixed soft drinks and a local cocktail', 'Cool towels'],
    excluded: ['Admission fees, where they apply', 'Food, lunch and snacks', 'Personal expenses and souvenirs']
  };

  /* ---- Places. lat/lon from OpenStreetMap. dwell = suggested minutes at [relaxed, balanced, adventurous]. ---- */
  var STOPS = [
    { id: 'downtown', name: 'Downtown Nassau', short: 'Downtown', lat: 25.07784, lon: -77.34047, region: 'town', kind: 'Historic district', art: 'parliament',
      tags: ['history', 'architecture', 'photography', 'shopping', 'luxury', 'family'], dwell: [40, 35, 30], walk: 1, img: 'parliament',
      desc: 'Parliament Square and the pink Georgian government buildings, Bay Street and the harbour front. An easy stroll with plenty of shade and stories.', fee: 'No admission' },
    { id: 'staircase', name: 'Queen’s Staircase', short: 'Queen’s Staircase', lat: 25.0732, lon: -77.33763, region: 'town', kind: 'Heritage landmark', art: 'stairs',
      tags: ['history', 'architecture', 'photography', 'hidden', 'family'], dwell: [20, 25, 30], walk: 2, img: 'staircase',
      desc: 'Sixty-six steps cut by hand into solid limestone in the late 1700s, shaded by a canyon of palms. View it from the foot, or climb to Fort Fincastle.', fee: 'No admission' },
    { id: 'fincastle', name: 'Fort Fincastle', short: 'Fort Fincastle', lat: 25.07362, lon: -77.33853, region: 'town', kind: 'Fort', art: 'fort',
      tags: ['history', 'forts', 'photography', 'family'], dwell: [25, 30, 30], walk: 1, img: 'fincastle',
      desc: 'The paddle-steamer-shaped fort on Bennet’s Hill, with the island’s best view back over the harbour. The second fort on Anthea’s Forts of Nassau Experience.', fee: '$5.00 per person, as last published', src: 'tbl' },
    { id: 'charlotte', name: 'Fort Charlotte', short: 'Fort Charlotte', lat: 25.07703, lon: -77.35813, region: 'town', kind: 'Fort', art: 'fort2',
      tags: ['history', 'forts', 'hidden', 'family', 'photography'], dwell: [30, 35, 45], walk: 2, img: 'charlotte',
      desc: 'The largest of the three forts: a dry moat, drawbridge, underground passageways and cannon looking out to the harbour mouth.', fee: '$5.00 per person, as last published', src: 'tbl' },
    { id: 'montagu', name: 'Fort Montagu', short: 'Fort Montagu', lat: 25.07365, lon: -77.30662, region: 'east', kind: 'Fort', art: 'fort3',
      tags: ['history', 'forts', 'photography'], dwell: [20, 25, 25], walk: 1, img: 'montagu',
      desc: 'The oldest fort still standing on the island, guarding the eastern harbour beside Montagu Beach. The first stop on the Forts of Nassau Experience.', fee: '$5.00 per person, as last published', src: 'tbl' },
    { id: 'arawak', name: 'Arawak Cay', short: 'Arawak Cay', lat: 25.0803, lon: -77.3588, region: 'town', kind: 'Bahamian food', art: 'conch', lunch: true,
      tags: ['food', 'culture', 'family', 'hidden'], dwell: [55, 45, 35], walk: 1, img: 'arawak',
      desc: 'The Fish Fry: brightly painted restaurants across from Fort Charlotte, and where the Forts tour stops for a native lunch and a little beach time.', fee: 'Lunch is paid directly', src: 'tbl' },
    { id: 'cable', name: 'Cable Beach', short: 'Cable Beach', lat: 25.0776, lon: -77.4035, region: 'mid', kind: 'Beach', art: 'umbrella',
      tags: ['beaches', 'luxury', 'family', 'photography'], dwell: [60, 45, 30], walk: 1, img: 'cable',
      desc: 'A long sweep of pale sand and calm, clear water on the north shore, lined with the island’s resorts.', fee: 'No admission' },
    { id: 'caves', name: 'The Caves of West Bay Street', short: 'The Caves', lat: 25.0701, lon: -77.4398, region: 'west', kind: 'Hidden landmark', art: 'cave',
      tags: ['caves', 'nature', 'hidden', 'history', 'photography', 'hiking'], dwell: [20, 20, 35], walk: 2, img: 'caves',
      desc: 'Across the street from picturesque Caves Beach, go underground and deep into The Caves.', fee: 'No entrance fee', src: 'wix' },
    { id: 'primeval', name: 'Primeval Forest National Park', short: 'Primeval Forest', lat: 25.0136, lon: -77.51701, region: 'west', kind: 'National park', art: 'forest',
      tags: ['nature', 'hiking', 'caves', 'hidden', 'photography'], dwell: [30, 30, 50], walk: 3, img: 'primeval',
      desc: 'This relatively undisturbed area features a diverse collection of plant and animal life, along with sinkholes and limestone caverns up to 50 feet long and over 30 feet deep.', fee: '$12.00 per person, as last published', src: 'wix' },
    { id: 'clifton', name: 'Clifton Heritage National Park', short: 'Clifton Heritage', lat: 25.00756, lon: -77.5471, region: 'west', kind: 'National park', art: 'ruin',
      tags: ['history', 'nature', 'beaches', 'hiking', 'snorkeling', 'photography', 'culture'], dwell: [40, 40, 70], walk: 3, img: 'clifton',
      desc: 'At this park, you can find remnants of the historical and cultural legacy of three important groups that had an impact on The Bahamas: the Lucayans, the Loyalists and the Africans, plus lots of surprise attractions.', fee: '$22.40 per person, as last published', src: 'wix' },
    { id: 'westlunch', name: 'Bahamian lunch out west', short: 'Native lunch', lat: 25.0178, lon: -77.5448, region: 'west', kind: 'Bahamian food', art: 'conch', lunch: true,
      tags: ['food', 'culture', 'beaches'], dwell: [50, 35, 30], walk: 1, img: 'fish',
      desc: 'A native lunch at a nearby hut, the way the Out West tour is meant to end. Fresh fish, conch and cold Kalik, with your feet in the sand.', fee: 'Lunch is paid directly', src: 'tbl' },
    { id: 'westbeach', name: 'Beach time out west', short: 'West-end beach', lat: 25.0195, lon: -77.5462, region: 'west', kind: 'Beach', art: 'umbrella',
      tags: ['beaches', 'snorkeling', 'family', 'photography'], dwell: [45, 25, 30], walk: 1, img: 'westbeach',
      desc: 'Relaxing time at a quiet beach on the western shore. Swim, float, or simply sit. Anthea picks the cove on the day, by the weather.', fee: 'No admission', src: 'tbl' },
    { id: 'village', name: 'Historic native village drive', short: 'Village drive', lat: 25.0613, lon: -77.4777, region: 'west', kind: 'Scenic drive', art: 'house',
      tags: ['culture', 'history', 'hidden', 'luxury', 'photography'], dwell: [15, 15, 15], walk: 0, img: 'village',
      desc: 'If time permits, a sightseeing drive through a nearby historical native village, at no extra cost.', fee: 'No extra cost', src: 'tbl' },
    { id: 'pompey', name: 'Pompey Museum of Slavery & Emancipation', short: 'Pompey Museum', lat: 25.07843, lon: -77.34429, region: 'town', kind: 'Museum', art: 'museum',
      tags: ['history', 'culture', 'art'], dwell: [30, 30, 30], walk: 1, img: 'pompey',
      desc: 'Named in honor of a courageous slave, Pompey, from The Exumas. A permanent exhibit which features the history of slavery, abolition and emancipation in The Bahamas.', fee: '$3.00 per person, as last published', src: 'wix' },
    { id: 'pirates', name: 'Pirates of Nassau', short: 'Pirates of Nassau', lat: 25.07751, lon: -77.34465, region: 'town', kind: 'Interactive museum', art: 'ship',
      tags: ['history', 'family', 'culture'], dwell: [40, 40, 40], walk: 1, img: 'pirates',
      desc: 'This interactive museum places you back in the Golden Age of Piracy, allowing you to see the sights, hear the sounds, and envision being a pirate.', fee: '$13.50 per person, as last published', src: 'wix' },
    { id: 'doongalik', name: 'Doongalik Studios & Art Gallery', short: 'Doongalik Studios', lat: 25.06758, lon: -77.30969, region: 'east', kind: 'Art gallery', art: 'easel',
      tags: ['art', 'culture', 'shopping', 'hidden'], dwell: [30, 30, 30], walk: 1, img: 'doongalik',
      desc: 'Formed in the 1970s by the late Jackson Burnside III, architect, artist and cultural advocate, and his wife, Pam, who have spent a lifetime promoting the country’s outstanding artistic talent.', fee: 'No entrance fee', src: 'wix' },
    { id: 'junkanoo', name: 'The Junkanoo Shack', short: 'Junkanoo Shack', lat: 25.0668, lon: -77.3455, region: 'town', kind: 'Cultural workshop', art: 'mask', secret: true,
      tags: ['culture', 'art', 'hidden', 'family', 'photography'], dwell: [30, 30, 30], walk: 1, img: 'junkanoo',
      desc: 'A year-round working Junkanoo shack, where the costumes are built by hand. Its location is kept a surprise: you will know it when you arrive.', fee: 'Ask Anthea', src: 'tbl' },
    { id: 'straw', name: 'Bay Street & the Straw Market', short: 'Straw Market', lat: 25.0787, lon: -77.3449, region: 'town', kind: 'Local shopping', art: 'basket',
      tags: ['shopping', 'culture', 'family'], dwell: [40, 30, 20], walk: 1, img: 'street',
      desc: 'Hand-plaited straw work, wood carving and Bay Street’s shops. A stop guests have asked Anthea to add to their day.', fee: 'No admission', src: 'tbl-review' },
    { id: 'ardastra', name: 'Ardastra Gardens', short: 'Ardastra Gardens', lat: 25.07593, lon: -77.36211, region: 'town', kind: 'Wildlife', art: 'flamingo',
      tags: ['nature', 'family', 'photography'], dwell: [60, 60, 50], walk: 2, img: 'flamingo',
      desc: 'Tropical gardens beside Fort Charlotte, home to the marching flamingos, the national bird. A favourite with families in Anthea’s own photo gallery.', fee: 'Admission applies: Anthea confirms', src: 'wix-gallery' },
    { id: 'atlantis', name: 'Paradise Island photo stop', short: 'Paradise Island', lat: 25.08505, lon: -77.32259, region: 'east', kind: 'Scenic stop', art: 'bridge',
      tags: ['luxury', 'photography', 'family'], dwell: [25, 25, 20], walk: 1, img: 'atlantis',
      desc: 'Over the bridge for the harbour view and the fountains in front of the resort towers.', fee: 'No admission', src: 'wix-gallery' },
    { id: 'montagubeach', name: 'Montagu Beach', short: 'Montagu Beach', lat: 25.07396, lon: -77.3052, region: 'east', kind: 'Beach', art: 'umbrella',
      tags: ['beaches', 'food', 'hidden'], dwell: [30, 25, 20], walk: 1, img: 'beach',
      desc: 'A local beach on the eastern foreshore, reached along East Bay Street on the way to the first fort.', fee: 'No admission', src: 'tbl' }
  ];

  /* Pick-up points shown on the map (not stops). */
  var HUBS = [
    { id: 'port', name: 'Nassau Cruise Port', lat: 25.0806, lon: -77.3412 },
    { id: 'airport', name: 'Lynden Pindling International Airport', lat: 25.04065, lon: -77.46933 },
    { id: 'cablehotels', name: 'Cable Beach resorts', lat: 25.0745, lon: -77.3985 },
    { id: 'paradise', name: 'Paradise Island resorts', lat: 25.0851, lon: -77.3205 },
    { id: 'townhotels', name: 'Downtown hotels', lat: 25.0779, lon: -77.3462 },
    { id: 'west', name: 'Western New Providence', lat: 25.0305, lon: -77.5270 }
  ];

  var INTERESTS = [
    { id: 'beaches', label: 'Beaches & relaxation', img: 'i-beaches' },
    { id: 'food', label: 'Bahamian food & local cuisine', img: 'i-food' },
    { id: 'history', label: 'History & heritage', img: 'i-history' },
    { id: 'forts', label: 'Forts & architecture', img: 'i-forts', also: ['architecture'] },
    { id: 'art', label: 'Art & culture', img: 'i-art', also: ['culture'] },
    { id: 'nature', label: 'Nature & wildlife', img: 'i-nature' },
    { id: 'hiking', label: 'Hiking & exploration', img: 'i-hiking' },
    { id: 'caves', label: 'Caves & hidden landmarks', img: 'i-caves' },
    { id: 'snorkeling', label: 'Snorkeling', img: 'i-snorkel' },
    { id: 'photography', label: 'Photography', img: 'i-photo' },
    { id: 'shopping', label: 'Local shopping', img: 'i-shopping' },
    { id: 'family', label: 'Family-friendly experiences', img: 'i-family' },
    { id: 'hidden', label: 'Hidden gems', img: 'i-hidden' },
    { id: 'luxury', label: 'Luxury sightseeing', img: 'i-luxury' }
  ];

  var PACES = {
    relaxed: { id: 'relaxed', label: 'Relaxed', line: 'Take your time, enjoy the scenery and make fewer stops.', i: 0, stops: { few: 2, half: 3, full: 5 }, walkMax: 2, walkLabel: 'Gentle: short, level walks with places to sit', breath: 'Long, unhurried stops' },
    balanced: { id: 'balanced', label: 'Balanced', line: 'A comfortable mix of exploration, sightseeing and relaxation.', i: 1, stops: { few: 3, half: 4, full: 6 }, walkMax: 3, walkLabel: 'Moderate: some steps and uneven ground', breath: 'A steady rhythm with a proper lunch' },
    adventurous: { id: 'adventurous', label: 'Adventurous', line: 'An active day filled with discovery and outdoor experiences.', i: 2, stops: { few: 4, half: 5, full: 8 }, walkMax: 3, walkLabel: 'Active: trails, stairs and cave floors', breath: 'More ground covered, shorter pauses' }
  };

  var DURATIONS = { few: { id: 'few', label: 'A few hours', min: 180 }, half: { id: 'half', label: 'Half day', min: 240 }, full: { id: 'full', label: 'Full day', min: 420 }, custom: { id: 'custom', label: 'Custom duration', min: 300 } };

  var PARTY = [
    { id: 'solo', label: 'Solo traveler', adults: 1, kids: 0 },
    { id: 'couple', label: 'Couples', adults: 2, kids: 0 },
    { id: 'family', label: 'Families', adults: 2, kids: 2 },
    { id: 'friends', label: 'Friends', adults: 4, kids: 0 },
    { id: 'group', label: 'Larger private groups', adults: 8, kids: 0 }
  ];

  var PICKUPS = [
    { id: 'cruise', label: 'Cruise ship', hub: 'port' },
    { id: 'hotel', label: 'Hotel or resort', hub: 'cablehotels' },
    { id: 'rental', label: 'Vacation rental', hub: 'cablehotels' },
    { id: 'residence', label: 'Private residence', hub: 'townhotels' },
    { id: 'other', label: 'Other meeting location', hub: 'townhotels' }
  ];

  /* ---- The four featured experiences (names exactly as on the current site). ---- */
  var TOURS = [
    { id: 'out-west', slug: 'out-west-eco-heritage-tour', name: 'Out West Eco & Heritage Tour', kicker: 'Nature · Caves · Heritage', hero: 'h-caves-sign',
      duration: '4 hours', group: 'Private, 1 to 6 guests', activity: 'Minimal to moderate, by your choice of pace', vehicle: 'A clean, modern, air-conditioned van',
      blurb: 'Caves, national parks and heritage sites along the island’s quiet western shore, ending with a native lunch and time at the beach.',
      overview: ['This private eco and heritage experience is an outdoor adventure through the nature, wildlife and heritage sites unique to Nassau. From your pickup we travel west along West Bay Street, with the sea on our right the whole way.',
        'We visit The Caves of West Bay Street, Primeval Forest National Park and Clifton Heritage National Park, then settle in for a native lunch at a nearby hut and relaxing time at the beach. If time permits, we add a sightseeing drive through a nearby historical native village at no extra cost.'],
      stops: ['caves', 'primeval', 'clifton', 'westlunch', 'westbeach'], optional: ['village'], pace: 'balanced', interests: ['nature', 'caves', 'history', 'hiking', 'beaches', 'food'],
      fees: [['The Caves of West Bay Street', 'No entrance fee'], ['Primeval Forest National Park', '$12.00 per person'], ['Clifton Heritage National Park', '$22.40 per person']],
      bring: ['Comfortable clothing and closed shoes for walking', 'A hat, sunscreen and sunglasses', 'A camera', 'A swimsuit and towel if you would like beach time', 'Cash or a card for park admission and lunch'],
      faqs: [['Is this tour suitable for children and older travelers?', 'Yes. The tour is listed as kid friendly with minimal walking, and Anthea sets the pace to the slowest walker in your group. Tell her about any mobility concerns and she will choose which parts of each park to visit.'],
        ['Are admission fees included?', 'No. Admission fees are not included. The Caves are free to enter; Primeval Forest and Clifton Heritage charge per person at the gate. Anthea confirms current rates with your quote.'],
        ['Is lunch included?', 'Lunch is your own choice and is paid directly at the lunch stop. Bottled water, soft drinks, a local cocktail and cool towels are included in the vehicle.'],
        ['Can you pick us up from the cruise port?', 'Yes. Pickup can be arranged from your hotel, the cruise terminal, the airport or another agreed spot, and the day is planned backwards from your all-aboard time.'],
        ['Can we change the route?', 'Because it is your vacation, you are free to make changes. Use the planner to add or swap stops and Anthea will confirm what fits.']] },
    { id: 'forts', slug: 'forts-of-nassau-experience', name: 'Forts of Nassau Experience', kicker: 'Pirates · Privateers · Harbour views', hero: 'charlotte',
      duration: '4 hours', group: 'Private, 1 to 6 guests', activity: 'Minimal walking', vehicle: 'A 2024 Chevrolet Suburban High Country',
      blurb: 'The three most popular forts of Nassau and the days of pirates, privateers and buccaneers, with a native lunch at Arawak Cay.',
      overview: ['A private historical experience telling the story of our days of pirates, privateers and buccaneers, from the late 1600s until 1725, inside three of Nassau’s most popular forts.',
        'We set out along East Bay Street to Montagu Beach and Fort Montagu, turn west toward downtown for Fort Fincastle, then on to Fort Charlotte. Across the street, Arawak Cay is waiting with a native lunch and a relaxing beach. If time permits, a drive through an “over the hill” native village can be added at no extra cost.'],
      stops: ['montagu', 'fincastle', 'charlotte', 'arawak'], optional: ['staircase', 'village'], pace: 'balanced', interests: ['forts', 'history', 'photography', 'food'],
      fees: [['Fort Montagu', '$5.00 per person'], ['Fort Fincastle', '$5.00 per person'], ['Fort Charlotte', '$5.00 per person']],
      bring: ['Comfortable shoes', 'A hat and sunscreen: the ramparts are open to the sun', 'A camera for the harbour views', 'Cash or a card for admission, lunch and souvenirs'],
      faqs: [['How much walking is there?', 'Minimal. The tour is listed as suitable for kids, seniors and travelers with mobility concerns, and as wheelchair accessible. The underground passages at Fort Charlotte are optional.'],
        ['Are admission fees included?', 'No. Each fort charges admission per person, for adults and children. Anthea confirms current rates with your quote.'],
        ['Can we add the Queen’s Staircase?', 'Yes. It sits at the foot of Fort Fincastle and guests often add it. Use the planner to include it.'],
        ['We have already seen one of the forts. Can we skip it?', 'Of course. Tell Anthea what you have seen and she will quote a version that spends the time elsewhere.']] },
    { id: 'art-culture', slug: 'bahamas-art-culture', name: 'Bahamas Art & Culture', kicker: 'Museums · Junkanoo · Local artists', hero: 'h-art',
      duration: '4 hours', group: 'Private, 1 to 6 guests', activity: 'Minimal walking', vehicle: 'A clean, air-conditioned, modern minivan',
      blurb: 'Museums, a working Junkanoo shack and a studio visit with local artists: the Bahamas beyond the beach.',
      overview: ['A private, customizable cultural experience. You are driven to places where you are often the only guests, meeting local artists and artisans and stepping inside a year-round Junkanoo workshop to see how the costumes are made.',
        'We begin with the Golden Age of Piracy at Pirates of Nassau, then the Pompey Museum of Slavery & Emancipation, the Junkanoo Shack and Doongalik Studios, where you are welcome to buy local hand-made crafts. A native lunch and beach time can be added at the end.'],
      stops: ['pirates', 'pompey', 'junkanoo', 'doongalik'], optional: ['arawak', 'straw'], pace: 'balanced', interests: ['art', 'history', 'shopping', 'family'],
      fees: [['Pirates of Nassau', '$13.50 per person'], ['Pompey Museum', '$3.00 per person'], ['Doongalik Studios & Art Gallery', 'No entrance fee']],
      bring: ['Comfortable, casual clothing and walking shoes', 'Cash or a card for admission, crafts and souvenirs', 'Sunscreen and a hat if you add the beach stop'],
      faqs: [['Is this a good tour for a rainy day?', 'Yes. Most of the stops are indoors or under cover, so it is the experience guests choose when the weather turns.'],
        ['Where is the Junkanoo Shack?', 'That stays a surprise. It is a working shack away from the usual visitor route, and part of the pleasure is arriving.'],
        ['Are admission fees included?', 'No. Admission fees are paid per person at each museum. Doongalik Studios has no entrance fee. Anthea confirms current rates with your quote.'],
        ['Can we shop along the way?', 'Yes. Doongalik sells local art and craft, and Bay Street and the Straw Market can be added in the planner.']] },
    { id: 'design-your-own', slug: 'design-your-own-experience', name: 'Design Your Own Experience', kicker: 'Your interests · Your schedule · Your pace', hero: 'h-dock',
      duration: 'You decide', group: 'Solo travelers to larger private groups', activity: 'You decide', vehicle: 'Matched to your group',
      blurb: 'Let us work together to create your own experience, designed to suit the interests and needs of your travel group.',
      overview: ['Let us work together to create your own experience, specifically designed to suit the interests and needs of your travel group. Sightseeing, nature hiking, snorkeling, food tasting, local beer sampling, and so much more.',
        'Start with the planner. Choose who is traveling, the pace you like and what interests you, and it will sketch a day for Anthea to refine with you. Price depends on your requests and is quoted personally.'],
      stops: [], optional: [], pace: 'balanced', interests: [], fees: [],
      bring: ['Whatever your day calls for. Anthea sends a short list with your confirmed itinerary.'],
      faqs: [['How does it work?', 'You tell us what you enjoy, how active you want to be and how long you have. The planner suggests a route, and Anthea reviews every request personally before anything is confirmed.'],
        ['How is the price worked out?', 'Each custom day is quoted individually, based on the time, the stops and the size of your group. There is no charge to ask.'],
        ['Can a custom day include snorkeling or a beer tasting?', 'Yes. Those are among the experiences Anthea arranges. Mention them in the planner and she will suggest where and when.']] }
  ];

  /* Verified reviews: short quotes from ToursByLocals guide profile (public). */
  var REVIEWS = [
    { q: 'Ms Anthea was exactly what I needed.', who: 'Kareem C.', where: 'United States', when: 'December 2023', tour: 'Bahamas History, Art & Culture' },
    { q: 'Anthea more than delivered.', who: 'Erica S.', where: 'Travel advisor', when: 'August 2023', tour: 'Custom evening tour' },
    { q: 'Anthea was a great person to tour with.', who: 'Mark B.', where: 'United States', when: 'January 2023', tour: 'Custom private tour' },
    { q: 'Anthea was gracious to provide a wonderful tour to me and my teen son while in Nassau.', who: 'Susan S.', where: 'United States', when: 'July 2022', tour: 'Forts of Nassau' },
    { q: 'Anthea is an experienced and knowledgeable guide.', who: 'Cindy M.', where: '', when: 'November 2021', tour: 'Out West Eco & Heritage' }
  ];

  /* Proposed future transportation services: a CONCEPT until Anthea confirms each one. */
  var TRANSPORT = [
    { id: 'airport', name: 'Private airport transfers', line: 'Met at Lynden Pindling International, bags handled, straight to your door.' },
    { id: 'resort', name: 'Resort & hotel transportation', line: 'Between Cable Beach, Paradise Island and downtown, on your schedule.' },
    { id: 'cruise', name: 'Cruise port transfers', line: 'From the gangway to the beach or the boutique, and back before all-aboard.' },
    { id: 'chauffeur', name: 'Private chauffeur service', line: 'A driver and vehicle at your disposal for the day or the evening.' },
    { id: 'executive', name: 'Executive transportation', line: 'Quiet, punctual travel between meetings, the airport and dinner.' },
    { id: 'wedding', name: 'Wedding & event transportation', line: 'The couple, the family and the guests, moved gracefully and on time.' },
    { id: 'hourly', name: 'Hourly luxury transportation', line: 'Keep the car waiting while you shop, dine or explore.' },
    { id: 'sightseeing', name: 'Private sightseeing transportation', line: 'A scenic drive with a local at the wheel and no fixed route.' }
  ];
  var VEHICLES = [
    { id: 'sedan', name: 'Luxury sedan', seats: 3, bags: 3, art: 'sedan', line: 'For couples and executives.' },
    { id: 'suv', name: 'Full-size luxury SUV', seats: 6, bags: 6, art: 'suv', line: 'For families and small groups.' },
    { id: 'van', name: 'Executive van', seats: 12, bags: 12, art: 'van', line: 'For wedding parties and larger groups.' }
  ];

  /* ---------- helpers shared by planner, map and dashboard ---------- */
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function stop(id) { return byId(STOPS, id); }
  function km(a, b) {
    var R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLon = (b.lon - a.lon) * Math.PI / 180;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  /* Rough island drive time in minutes (roads wind; ~32 km/h door to door). An estimate, never navigation. */
  function drive(a, b) { if (!a || !b) return 0; var d = km(a, b) * 1.3; return Math.max(5, Math.round((d / 40) * 60 / 5) * 5); }
  function fmtDur(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + ' hr' + (h > 1 ? 's' : '') : '') + (h && m ? ' ' : '') + (m ? m + ' min' : (h ? '' : '0 min')); }
  function fmtClock(minOfDay) { var h = Math.floor(minOfDay / 60) % 24, m = minOfDay % 60, ap = h >= 12 ? 'pm' : 'am', h12 = h % 12 || 12; return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap; }

  /* Order stops into the shortest sensible loop from the pick-up: lunch falls after most of the sightseeing,
     and a beach beside the lunch stop comes after it. Small sets, so every order is tried. */
  function orderStops(ids, hub) {
    var list = ids.map(stop).filter(Boolean), n = list.length;
    if (n < 2) return list.map(function (s) { return s.id; });
    if (n > 8) list = list.slice(0, 8), n = 8;
    var li = -1; list.forEach(function (s, i) { if (s.lunch && li < 0) li = i; });
    var minBefore = li < 0 ? 0 : Math.ceil((n - 1) * 0.6);
    var D = list.map(function (a) { return list.map(function (b) { return km(a, b); }); });
    var H = list.map(function (a) { return km(hub, a); });
    var best = null, bestCost = 1e9, perm = [], used = [];
    (function rec(cost) {
      if (cost >= bestCost) return;
      if (perm.length === n) {
        var c = cost + H[perm[n - 1]] * 0.85;           // the drive home counts a little less than the day itself
        if (c < bestCost) { bestCost = c; best = perm.slice(); }
        return;
      }
      for (var i = 0; i < n; i++) {
        if (used[i]) continue;
        if (i === li && perm.length < minBefore) continue;
        if (li > -1 && !used[li] && list[i].kind === 'Beach' && D[i][li] < 2.5) continue; // beach after lunch
        used[i] = 1; perm.push(i);
        rec(cost + (perm.length === 1 ? H[i] : D[perm[perm.length - 2]][i]));
        perm.pop(); used[i] = 0;
      }
    })(0);
    return (best || list.map(function (_, i) { return i; })).map(function (i) { return list[i].id; });
  }

  /* Build a timed schedule for an ordered list of stop ids. */
  function schedule(ids, opt) {
    opt = opt || {};
    var pace = PACES[opt.pace] || PACES.balanced, hub = byId(HUBS, opt.hub) || HUBS[0];
    var t = opt.start != null ? opt.start : 9 * 60, rows = [], cur = hub, total = 0, walkMax = 0, driveTotal = 0;
    ids.forEach(function (id) {
      var s = stop(id); if (!s) return;
      var d = drive(cur, s), dw = (opt.dwell && opt.dwell[id]) || s.dwell[pace.i];
      t += d; rows.push({ id: id, arrive: t, drive: d, dwell: dw, stop: s }); t += dw; total += d + dw; driveTotal += d; cur = s;
      walkMax = Math.max(walkMax, Math.min(s.walk, pace.i === 0 ? Math.max(1, s.walk - 1) : s.walk));
    });
    var back = ids.length ? drive(cur, hub) : 0; total += back; driveTotal += back;
    return { rows: rows, total: total, back: back, end: t + back, start: opt.start != null ? opt.start : 9 * 60, driveTotal: driveTotal, walk: walkMax, hub: hub };
  }

  /* Suggest a day from the guest's answers. Returns {ids, pool, notes}. */
  function suggest(state) {
    var pace = PACES[state.pace] || PACES.balanced;
    var durKey = state.duration || 'half';
    var avail = durKey === 'custom' ? Math.max(120, (state.customHours || 5) * 60) : DURATIONS[durKey].min;
    var want = durKey === 'custom' ? Math.max(2, Math.min(8, Math.round(avail / (pace.i === 0 ? 85 : pace.i === 1 ? 62 : 52)))) : pace.stops[durKey];
    var hub = byId(HUBS, state.hub) || HUBS[0];
    var ints = (state.interests || []).slice();
    var expanded = {};
    ints.forEach(function (i) { expanded[i] = 1; var def = byId(INTERESTS, i); (def && def.also || []).forEach(function (a) { expanded[a] = 0.6; }); });
    var tour = state.tour ? byId(TOURS, state.tour) : null;
    if (tour && tour.stops.length && durKey !== 'few') want = Math.max(want, tour.stops.length + (pace.i - 1));
    var scored = STOPS.map(function (s) {
      var sc = 0;
      s.tags.forEach(function (t) { if (expanded[t]) sc += expanded[t] * 3; });
      if (tour && tour.stops.indexOf(s.id) > -1) sc += 6;
      if (tour && tour.optional.indexOf(s.id) > -1) sc += 1.5;
      if (!ints.length && !tour) sc += { downtown: 3, staircase: 2.6, charlotte: 2.2, arawak: 2.4, cable: 1.6, caves: 1.8 }[s.id] || 0.4;
      if (pace.i === 0 && s.walk >= 3) sc -= 2.2;       // relaxed: fewer demanding stops
      if (pace.i === 2 && s.walk >= 2) sc += 1.2;       // adventurous: favour active stops
      if (pace.i === 2 && s.walk === 0) sc -= 0.6;
      if (state.kids > 0 && s.tags.indexOf('family') > -1) sc += 1.1;
      if (state.must && state.must.indexOf(s.id) > -1) sc += 20;
      if (state.removed && state.removed.indexOf(s.id) > -1) sc = -99;
      sc -= km(hub, s) * (avail <= 200 ? 0.16 : avail <= 260 ? 0.07 : 0.02); // short days stay close to the pick-up
      return { s: s, sc: sc };
    }).filter(function (x) { return x.sc > -50; }).sort(function (a, b) { return b.sc - a.sc; });

    // cluster: a short day should not zig-zag between the far west and the east end
    var regW = { west: 0, town: 0, east: 0, mid: 0 };
    scored.slice(0, want + 2).forEach(function (x) { regW[x.s.region] += Math.max(0, x.sc); });
    var westHeavy = regW.west > (regW.town + regW.east) * 0.9;
    var picked = [];
    scored.forEach(function (x) {
      if (picked.length >= want) return;
      if (x.sc <= 0 && picked.length >= 2) return;
      if (avail < 400) {
        if (westHeavy && (x.s.region === 'east')) return;
        if (!westHeavy && x.s.region === 'west' && !(state.must && state.must.indexOf(x.s.id) > -1) && !(tour && tour.stops.indexOf(x.s.id) > -1)) return;
      }
      if (x.s.lunch && picked.some(function (p) { return p.lunch; })) return;
      picked.push(x.s);
    });
    // a day over ~3.5 hours wants a lunch stop
    var wantsLunch = avail >= 215 || expanded.food;
    if (wantsLunch && !picked.some(function (p) { return p.lunch; })) {
      var lunch = stop(westHeavy ? 'westlunch' : 'arawak');
      if (!(state.removed && state.removed.indexOf(lunch.id) > -1)) { if (!tour && picked.length >= want && picked.length > 2) picked.pop(); picked.push(lunch); }
    }
    var ids = orderStops(picked.map(function (p) { return p.id; }), hub);
    // fit to the time available: drop the lowest-value stop until the day fits
    var notes = [], rank = {}; scored.forEach(function (x, i) { rank[x.s.id] = i; });
    var sch = schedule(ids, { pace: state.pace, hub: hub.id });
    var guard = 0;
    while (sch.total > avail + 15 && ids.length > 2 && guard++ < 8) {
      var drop = ids.slice().filter(function (id) { return !(state.must && state.must.indexOf(id) > -1) && !(wantsLunch && stop(id).lunch); }).sort(function (a, b) { return rank[b] - rank[a]; })[0];
      if (!drop) break;
      ids = ids.filter(function (id) { return id !== drop; });
      notes.push(stop(drop).short + ' was left out to keep the day inside your ' + fmtDur(avail) + '.');
      sch = schedule(ids, { pace: state.pace, hub: hub.id });
    }
    var pool = scored.filter(function (x) { return ids.indexOf(x.s.id) === -1; }).slice(0, 6).map(function (x) { return x.s.id; });
    return { ids: ids, pool: pool, notes: notes, avail: avail };
  }

  /* Friendly itinerary name from the answers. */
  function nameDay(state, ids) {
    var has = function (t) { return (state.interests || []).indexOf(t) > -1; };
    var west = ids.filter(function (id) { return stop(id) && stop(id).region === 'west'; }).length;
    var tn = { forts: 'Forts of Nassau', 'art-culture': 'Art & Culture', 'out-west': 'Out West' }[state.tour];
    var base = tn ? tn : west >= Math.max(2, ids.length / 2) ? 'Out West' : has('forts') ? 'Forts & Harbour' : has('art') ? 'Art & Culture' : has('beaches') && has('food') ? 'Sand & Flavour' : has('food') ? 'A Taste of Nassau' : has('beaches') ? 'Easy Shores' : has('history') ? 'Old Nassau' : has('nature') ? 'Wild Nassau' : 'Nassau';
    var tone = { relaxed: 'Slow & Scenic', balanced: 'Island Day', adventurous: 'Explorer’s Day' }[state.pace || 'balanced'];
    return base + ': ' + tone;
  }

  return { BIZ: BIZ, STOPS: STOPS, HUBS: HUBS, INTERESTS: INTERESTS, PACES: PACES, DURATIONS: DURATIONS, PARTY: PARTY, PICKUPS: PICKUPS, TOURS: TOURS, REVIEWS: REVIEWS, TRANSPORT: TRANSPORT, VEHICLES: VEHICLES,
    byId: byId, stop: stop, km: km, drive: drive, fmtDur: fmtDur, fmtClock: fmtClock, orderStops: orderStops, schedule: schedule, suggest: suggest, nameDay: nameDay };
});
