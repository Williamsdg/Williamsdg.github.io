/* Clean Slate Junk Co. — every name, number and review here is invented for the demo. */
window.CSJ = {
  brand: 'Clean Slate Junk Co.',
  city: 'Riverbend',
  phone: '(555) 010-0177',
  email: 'hello@cleanslatejunk.example',
  address: '40 Harbor Street, Riverbend',
  hours: '7 am to 7 pm, seven days a week',

  take: [
    { cat: 'Furniture', slug: 'furniture', tint: '#dff3ee', icon: 'couch', item3d: 'couch',
      ex: 'Couches, dressers, tables, bed frames',
      yes: ['couch', 'sofa', 'sectional', 'loveseat', 'recliner', 'dresser', 'table', 'chair', 'chairs', 'desk', 'bookshelf', 'bookcase', 'cabinet', 'bed frame', 'headboard', 'nightstand', 'armoire', 'wardrobe', 'futon', 'ottoman', 'patio furniture', 'furniture'],
      also: ['Sleeper sofas and futons', 'Office desks and chairs', 'Patio sets', 'Pianos (uprights only)'],
      not: 'Pianos over 600 lb need a two-truck booking' },
    { cat: 'Appliances', slug: 'appliances', tint: '#e3f0f8', icon: 'fridge', item3d: 'fridge',
      ex: 'Fridges, washers, dryers, stoves, dishwashers',
      yes: ['fridge', 'refrigerator', 'freezer', 'washer', 'dryer', 'washing machine', 'stove', 'oven', 'range', 'dishwasher', 'microwave', 'water heater', 'ac unit', 'air conditioner', 'appliance', 'appliances', 'furnace'],
      also: ['Water heaters', 'Window AC units', 'Chest freezers', 'Treadmills and ellipticals'],
      not: 'Fridges and ACs are drained of refrigerant before recycling. No extra charge.' },
    { cat: 'Mattresses', slug: 'mattresses', tint: '#fff1d9', icon: 'mattress', item3d: 'mattress',
      ex: 'Any size, with or without the box spring',
      yes: ['mattress', 'mattresses', 'box spring', 'boxspring', 'bed', 'crib mattress', 'futon mattress'],
      also: ['Box springs and foundations', 'Crib and bunk mattresses', 'Adjustable bases'],
      not: 'Mattresses go to a recycler that pulls the steel, foam and fabric apart.' },
    { cat: 'Electronics', slug: 'electronics', tint: '#eee9f6', icon: 'tv', item3d: 'tv',
      ex: 'TVs, computers, printers, speakers',
      yes: ['tv', 'television', 'computer', 'monitor', 'printer', 'laptop', 'speaker', 'stereo', 'electronics', 'console', 'xbox', 'playstation', 'router', 'cables'],
      also: ['Old CRT sets (the heavy ones)', 'Desktop towers and monitors', 'Printers and scanners'],
      not: 'E-waste goes to a certified recycler, never the landfill.' },
    { cat: 'Yard waste', slug: 'yard', tint: '#e6f2dc', icon: 'leaf', item3d: 'rug',
      ex: 'Brush, limbs, leaves, old fencing, pavers',
      yes: ['brush', 'branches', 'limbs', 'leaves', 'yard waste', 'yard', 'shrubs', 'bushes', 'stump', 'tree', 'fence', 'fencing', 'pavers', 'bricks', 'soil', 'dirt', 'mulch', 'firewood', 'logs', 'pallets', 'lumber'],
      also: ['Storm debris', 'Old fence panels and posts', 'Pallets and scrap lumber', 'Playsets and swing sets'],
      not: 'Dirt, rock and concrete price by weight. Ask for a load quote.' },
    { cat: 'Garage and attic', slug: 'cleanouts', tint: '#dff3ee', icon: 'garage', item3d: 'cardboard',
      ex: 'Whole cleanouts, boxes, bikes, tools, toys',
      yes: ['garage', 'attic', 'basement', 'cleanout', 'clean out', 'boxes', 'box', 'bikes', 'bike', 'tools', 'toys', 'clutter', 'junk', 'stuff', 'storage unit', 'shed', 'estate', 'hoarding', 'moving'],
      also: ['Estate and move-out cleanouts', 'Storage unit cleanouts', 'Shed teardowns'],
      not: 'We sort as we load, so donations never ride with the trash.' },
    { cat: 'Renovation debris', slug: 'construction', tint: '#fbe6e2', icon: 'hammer', item3d: 'paintcan',
      ex: 'Drywall, cabinets, flooring, tile, shingles',
      yes: ['drywall', 'sheetrock', 'cabinets', 'flooring', 'tile', 'carpet', 'shingles', 'roofing', 'debris', 'demo', 'demolition', 'remodel', 'renovation', 'construction', 'scrap metal', 'metal', 'insulation', 'lumber', 'doors', 'windows', 'toilet', 'sink', 'bathtub', 'tub', 'vanity'],
      also: ['Toilets, tubs and vanities', 'Doors and windows', 'Scrap metal and wire'],
      not: 'No asbestos or lead paint chips. We will point you to the right disposal site.' },
    { cat: 'Hot tubs and big stuff', slug: 'bigstuff', tint: '#e3f0f8', icon: 'hottub', item3d: 'washer',
      ex: 'Hot tubs, pianos, safes, pool tables',
      yes: ['hot tub', 'hottub', 'spa', 'jacuzzi', 'piano', 'safe', 'pool table', 'trampoline', 'swing set', 'playset', 'above ground pool', 'gazebo', 'treadmill', 'exercise equipment'],
      also: ['Trampolines and playsets', 'Above-ground pools', 'Pool tables (we break them down)'],
      not: 'Hot tubs are cut up on site. Give us a clear path to the truck.' }
  ],

  // Things the fictional company will not haul, with a plain reason.
  refuse: [
    { k: ['paint', 'wet paint', 'chemicals', 'chemical', 'solvent', 'pesticide', 'fertilizer', 'pool chemicals', 'bleach'], why: 'Liquid paint and chemicals are hazardous waste. Riverbend County runs a free drop-off on Saturdays.' },
    { k: ['asbestos', 'lead paint'], why: 'Asbestos and lead need a licensed abatement crew, not a hauler.' },
    { k: ['gas', 'gasoline', 'fuel', 'oil', 'motor oil', 'propane', 'propane tank'], why: 'Fuel, oil and propane cannot ride in our trucks. Most auto shops take oil and tanks.' },
    { k: ['medical waste', 'needles', 'sharps', 'medication', 'pills'], why: 'Medical waste and medications have their own take-back programs.' },
    { k: ['fireworks', 'ammunition', 'ammo', 'explosives'], why: 'Fireworks and ammunition go to the fire department, not the landfill.' },
    { k: ['tires', 'tire'], why: 'We take up to four tires per load for a recycling fee. Bigger tire piles need a tire recycler.' , soft: true }
  ],

  // Load sizes for the demo pricer. frac drives the 3D bed fill.
  tiers: [
    { key: 'single', label: 'Single item', price: 95,  frac: 0.08, desc: 'One couch, one fridge, one mattress. Out the door in fifteen minutes.' },
    { key: 'eighth', label: 'Minimum load', price: 149, frac: 0.16, desc: 'A pickup bed worth. A few boxes and a chair or two.' },
    { key: 'quarter', label: 'Quarter truck', price: 229, frac: 0.3, desc: 'A small bedroom set or a garage corner.' },
    { key: 'half', label: 'Half truck', price: 389, frac: 0.52, desc: 'Most garage cleanouts and apartment move-outs land here.' },
    { key: 'threeq', label: 'Three-quarter truck', price: 519, frac: 0.76, desc: 'A full living room plus the attic above it.' },
    { key: 'full', label: 'Full truck', price: 649, frac: 1.0, desc: 'Whole-house cleanouts and renovation debris. We bring the big truck.' }
  ],

  areas: [
    'Riverbend (downtown)', 'Harbor Row', 'Oak Hollow', 'Maple Grove', 'Cedar Point', 'Westfield Heights',
    'Larkspur', 'Millbrook', 'Fenwick', 'Sunnyside Flats', 'Northgate', 'Juniper Hills'
  ],

  reviews: [
    { q: 'They quoted the price on the porch, carried a sectional down two flights, and swept the stairs on the way out. Forty minutes.', who: 'Priya N.', where: 'Oak Hollow' },
    { q: 'Our garage had thirty years in it. Two trucks, one morning, and they sent a photo of the bikes going to the youth center.', who: 'The Delgado family', where: 'Maple Grove' },
    { q: 'Hot tub gone before lunch. I did not have to touch a thing, and the deck underneath was clean.', who: 'Tom R.', where: 'Harbor Row' }
  ]
};
