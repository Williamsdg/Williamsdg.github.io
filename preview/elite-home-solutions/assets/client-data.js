/* Customer portal demo data. Loaded by the portal and the owner dashboard only, never by the public website.
   Every person, project, photo and document here is made up. */
(function (g) {
function ph(L) { return L.map(function (x, i) { return { id: 'c-' + x[0], stage: x[1], cap: x[2], n: i }; }); }
function job(id, slug, customer, title, cats, city, done, short, desc, scope, materials, photos, cmp, pos) {
  var P = ph(photos);
  seed.projects.push({ id: id, slug: slug, seed: false, sample: true, status: 'draft', publishedAt: 0, updatedAt: 0, live: null, draft: { title: title, cats: cats, city: city, state: 'AL', short: short, desc: desc, scope: scope, materials: materials, photos: [], cover: '', pos: pos || [50, 55], ba: null, opt: { portfolio: true, services: true, ba: false, loc: true, similar: true }, home: false } });
  seed.access[id] = { customer: customer, portal: true, done: done, cover: P[0].id, photos: P, cmps: cmp.map(function (c, i) { return { id: id + '-c' + i, title: c[0], text: c[1], before: 'c-' + c[2], after: 'c-' + c[3] }; }) };
}
var seed = { v: 1, customers: [
  { id: 'johnson', first: 'Michael & Sarah', last: 'Johnson', city: 'Auburn', state: 'AL', phone: '(334) 555-0121', email: 'johnson.family@example.com', contact: 'Text message', portal: true, sample: true },
  { id: 'parker', first: 'David & Emily', last: 'Parker', city: 'Opelika', state: 'AL', phone: '(334) 555-0136', email: 'parker.home@example.com', contact: 'Email', portal: true, sample: true },
  { id: 'mitchell', first: 'James & Lauren', last: 'Mitchell', city: 'Dadeville', state: 'AL', phone: '(256) 555-0149', email: 'mitchell.lakehouse@example.com', contact: 'Phone call', portal: true, sample: true },
  { id: 'davis', first: 'Andrew & Jessica', last: 'Davis', city: 'Phenix City', state: 'AL', phone: '(334) 555-0158', email: 'davis.home@example.com', contact: 'Text message', portal: true, sample: true }
], projects: [], access: {}, photos: {}, docs: [], mine: {} };

job('cp-yard', 'backyard-outdoor-living', 'johnson', 'Backyard Outdoor Living', ['outdoor', 'patios'], 'Auburn', '2026-10', 'A covered patio with a stone fireplace and outdoor kitchen beside the pool.',
  'The Johnson family wanted an outdoor space where they could entertain friends, watch football and spend time together throughout the year.\n\nThe project included a custom-built covered patio, exposed timber beams, a stone fireplace, recessed lighting and an outdoor kitchen overlooking their existing pool.',
  ['Vaulted timber ceiling', 'Custom stone fireplace', 'Outdoor television', 'Built-in grilling station', 'Recessed lighting', 'Ceiling fans', 'Concrete patio extension', 'Outdoor seating area'], 'Cedar ceiling and beams, gray fieldstone, dark granite, stainless steel, concrete',
  [['yard-hero', 'after', 'The finished patio at dusk'], ['yard-g1-1', 'after', 'Stone fireplace and television'], ['yard-g1-2', 'after', 'Built-in grilling station'], ['yard-g1-3', 'after', 'Looking out to the pool'], ['yard-g1-4', 'after', 'The view from across the pool'],
   ['yard-det-1', 'detail', 'Timber truss and cedar ceiling'], ['yard-det-2', 'detail', 'Rough wood mantel'], ['yard-det-3', 'detail', 'Grill and granite counter'], ['yard-det-4', 'detail', 'Cedar post on its stone base'],
   ['yard-dur-1', 'during', 'Forms and steel for the new slab'], ['yard-dur-2', 'during', 'Posts, beams and rafters going up'], ['yard-dur-3', 'during', 'Stone going on the fireplace'], ['yard-dur-4', 'during', 'First ceiling boards'],
   ['yard-before', 'before', 'The backyard before'], ['yard-bef-1', 'before', 'From the back door'], ['yard-bef-2', 'before', 'The old slab'], ['yard-bef-3', 'before', 'The back wall'], ['yard-bef-4', 'before', 'From the far end of the pool']],
  [['Backyard transformation', 'The house and the pool stayed put. Everything between them is new: the slab, the roof, the fireplace and the outdoor kitchen.', 'yard-before', 'yard-hero']]);
job('cp-kit', 'custom-kitchen-renovation', 'johnson', 'Custom Kitchen Renovation', ['kitchens', 'flooring'], 'Auburn', '2026-05', 'A brighter kitchen with a large island and room to gather.',
  'A complete kitchen renovation designed to create a brighter and more functional gathering space for the family.',
  ['Custom cabinetry', 'Quartz countertops', 'Oversized kitchen island', 'Designer backsplash', 'Updated lighting', 'New flooring', 'Built-in appliances', 'Additional storage'], 'Cream and navy shaker cabinets, white quartz, handmade tile, oak flooring, brushed brass',
  [['kit-hero', 'after', 'The finished kitchen'], ['kit-g1-1', 'after', 'Island and sink window'], ['kit-g1-2', 'after', 'Range wall and plaster hood'], ['kit-g1-3', 'after', 'Looking toward the dining room'], ['kit-g1-4', 'after', 'Built-in ovens and refrigerator'],
   ['kit-det-1', 'detail', 'Farmhouse sink and brass faucet'], ['kit-det-2', 'detail', 'Handmade tile'], ['kit-det-3', 'detail', 'Quartz edge on the island'], ['kit-det-4', 'detail', 'Drawer organizer'],
   ['kit-dur-1', 'during', 'Down to the studs'], ['kit-dur-2', 'during', 'New drywall and plumbing'], ['kit-dur-3', 'during', 'Cabinets going in'], ['kit-dur-4', 'during', 'Setting the tile'], ['kit-before', 'before', 'The kitchen before']],
  [['Kitchen transformation', 'Same room and the same window. The wall of upper cabinets gave way to an open range wall and an island that seats four.', 'kit-before', 'kit-hero']]);
job('cp-bath', 'primary-bathroom-remodel', 'johnson', 'Primary Bathroom Remodel', ['bathrooms'], 'Auburn', '2026-02', 'A calm, modern bathroom with natural finishes and better storage.',
  'A complete transformation of an outdated primary bathroom into a comfortable, modern space with natural finishes and improved storage.',
  ['Frameless glass shower', 'Custom tile work', 'Double vanity', 'Freestanding bathtub', 'Updated lighting', 'Brushed brass fixtures', 'Built-in shower niche'], 'White oak vanity, limestone-look porcelain tile, quartz, brushed brass, frameless glass',
  [['bath-hero', 'after', 'The finished bathroom'], ['bath-g1-1', 'after', 'Freestanding tub'], ['bath-g1-2', 'after', 'Double vanity'], ['bath-g1-3', 'after', 'Walk-in shower'], ['bath-g1-4', 'detail', 'Shower niche'],
   ['bath-dur-1', 'during', 'Down to the studs'], ['bath-dur-2', 'during', 'Waterproofing the shower'], ['bath-dur-3', 'during', 'Tile going up'], ['bath-dur-4', 'during', 'Vanity set in place'], ['bath-before', 'before', 'The bathroom before']],
  [['Bathroom transformation', 'The built-in tub and small shower came out. A freestanding tub sits under the window now, next to a full glass shower.', 'bath-before', 'bath-hero']]);
job('cp-scr', 'screened-in-back-porch', 'parker', 'Screened-In Back Porch', ['screened', 'patios'], 'Opelika', '2026-08', 'A gabled screened porch with a pine ceiling off the back of the house.',
  'David and Emily wanted to eat outside in July without the mosquitoes. This porch gives them a covered room off the back door with a vaulted pine ceiling, a fan and lamps they can leave out all year.',
  ['Gabled roof tied into the house', 'Vaulted pine ceiling', 'Screened walls and gable', 'Ceiling fan', 'Recessed lighting', 'Brick steps'], 'Pine tongue-and-groove ceiling, painted trim, porch screen, plank flooring',
  [['scr-hero', 'after', 'The finished porch'], ['scr-g-1', 'after', 'Inside the porch'], ['scr-g-2', 'detail', 'Pine ceiling and fan'], ['scr-g-3', 'during', 'Framing'], ['scr-g-4', 'during', 'Roof on, trim painted'], ['scr-before', 'before', 'The back of the house before']],
  [['A room where the patio was', 'A small patio and a door became a full screened room under its own gable.', 'scr-before', 'scr-hero']]);
job('cp-deck', 'custom-deck-and-staircase', 'parker', 'Custom Deck and Staircase', ['decks'], 'Opelika', '2025-09', 'A wide composite deck with lit stairs down to the yard.',
  'The old steps dropped straight into the grass. The new deck runs the width of the back of the house, with a wide staircase and lights in the risers for getting down to the yard after dark.',
  ['Composite decking', 'Wide central staircase', 'Riser lighting', 'White posts with black balusters', 'New concrete footings'], 'Composite deck boards, treated framing, composite posts, aluminum balusters',
  [['deck-hero', 'after', 'The finished deck'], ['deck-g-1', 'after', 'Looking along the deck'], ['deck-g-2', 'detail', 'Stairs with riser lights'], ['deck-g-3', 'during', 'Frame on new footings'], ['deck-g-4', 'during', 'Boards going down'], ['deck-before', 'before', 'The backyard before']],
  [['From three steps to a full deck', 'The deck runs the width of the house now, with one wide staircase to the yard.', 'deck-before', 'deck-hero']]);
job('cp-okit', 'lake-house-outdoor-kitchen', 'mitchell', 'Outdoor Kitchen', ['outdoor'], 'Dadeville', '2026-07', 'A fieldstone kitchen and bar on the lake side of the house.',
  'James does the cooking and Lauren wanted a place for everyone else to sit while he does it. The counter wraps around the grill and ends in a bar that faces the water.',
  ['Fieldstone counters', 'Built-in grill', 'Ceramic cooker', 'Sink and under-counter refrigerator', 'Bar seating for three', 'Covered cooking area'], 'Fieldstone, pale granite, stained timber, cedar ceiling, flagstone',
  [['okit-hero', 'after', 'The finished outdoor kitchen'], ['okit-g-2', 'after', 'Bar seating by the lake'], ['okit-g-1', 'detail', 'Grill and ceramic cooker'], ['okit-g-4', 'during', 'Counter bases and roof framing'], ['okit-g-3', 'before', 'The side of the house before']],
  [['A blank wall, put to work', 'This side of the house was siding and gravel. It is the busiest spot on the property now.', 'okit-g-3', 'okit-hero']]);
job('cp-gar', 'detached-garage', 'mitchell', 'Detached Garage', ['garages'], 'Dadeville', '2025-11', 'A two-bay garage with a loft, built to match the lake house.',
  'A place for the truck, the trailer and a real workbench. The siding, roof and stone match the house so the garage looks like it has always been there.',
  ['Two bays with carriage-style doors', 'Loft storage', 'Built-in workbench', 'Sealed concrete floor', 'New concrete driveway'], 'Board and batten siding, metal roof, fieldstone skirt, stained wood doors',
  [['gar-hero', 'after', 'The finished garage'], ['gar-g-1', 'after', 'Lit up at dusk'], ['gar-g-2', 'after', 'Workbench and loft'], ['gar-g-4', 'during', 'Walls and trusses'], ['gar-g-3', 'before', 'The clearing before']],
  [['From a clearing to a garage', 'The big pines stayed. The garage was set between them.', 'gar-g-3', 'gar-hero']]);
job('cp-pav', 'lake-house-pavilion', 'mitchell', 'Poolside Pavilion', ['outdoor', 'pools'], 'Dadeville', '2025-08', 'A timber pavilion with a fireplace at the end of the pool.',
  'The pool was already here, but there was no shade and nowhere to eat. The pavilion sits at the far end with a fireplace, a long table and a view back across the water.',
  ['Timber frame with king-post truss', 'Cedar ceiling', 'Stone fireplace', 'Dining for eight', 'New stone pool deck', 'Landscape lighting'], 'Stained timber, cedar, fieldstone, travertine pavers, metal roof',
  [['pav-hero', 'after', 'The finished pavilion'], ['pav-g-1', 'after', 'Looking back over the pool'], ['pav-g-2', 'detail', 'Timber posts on stone'], ['pav-g-4', 'during', 'Framing at the end of the pool'], ['pav-g-3', 'before', 'The pool before']],
  [['The other end of the pool', 'Same pool, same trees. The lawn at the far end became the place everyone sits.', 'pav-g-3', 'pav-hero']]);
job('cp-lake', 'lake-martin-covered-porch', 'mitchell', 'Lake Martin Covered Porch', ['patios', 'decks'], 'Dadeville', '2025-04', 'A timber porch that faces the water.',
  'The house had a low, uncovered deck that was too hot to use by noon. The new porch puts a timber roof over it, with a swing on the lake side and stone steps down to the yard.',
  ['Timber frame roof', 'Cedar ceiling with fans', 'Porch swing', 'Cable railing', 'Stone post bases and steps'], 'Stained timber, cedar, fieldstone, black cable railing, metal roof',
  [['lake-hero', 'after', 'The finished porch'], ['lake-g-1', 'after', 'The swing at sunset'], ['lake-g-2', 'detail', 'Truss and cedar ceiling'], ['lake-g-3', 'during', 'Framing by the lake'], ['lake-g-4', 'during', 'Stone on the post bases'], ['lake-before', 'before', 'The old deck']],
  [['A porch that faces the lake', 'The old deck had no roof and no reason to stay outside past noon.', 'lake-before', 'lake-hero']]);

function doc(id, customer, pid, name, at) { seed.docs.push({ id: id, customer: customer, pid: pid, name: name, file: id, type: 'application/pdf', at: at, sample: true }); }
doc('outdoor-living-care-guide', 'johnson', 'cp-yard', 'Outdoor Living Care Guide.pdf', '2026-10-28');
doc('kitchen-materials-and-finishes', 'johnson', 'cp-kit', 'Kitchen Materials and Finishes.pdf', '2026-05-20');
doc('bathroom-maintenance-guide', 'johnson', 'cp-bath', 'Bathroom Maintenance Guide.pdf', '2026-02-24');
doc('product-warranty-information', 'johnson', '', 'Product Warranty Information.pdf', '2026-10-28');
doc('paint-colors-and-material-selections', 'johnson', 'cp-kit', 'Paint Colors and Material Selections.pdf', '2026-05-20');
doc('screened-porch-care-guide', 'parker', 'cp-scr', 'Screened Porch Care Guide.pdf', '2026-08-27');
doc('deck-care-and-cleaning', 'parker', 'cp-deck', 'Deck Care and Cleaning.pdf', '2025-09-30');
doc('lake-porch-care-guide', 'mitchell', 'cp-lake', 'Lake Porch Care Guide.pdf', '2025-04-29');
doc('outdoor-kitchen-care-guide', 'mitchell', 'cp-okit', 'Outdoor Kitchen Care Guide.pdf', '2026-07-30');
doc('garage-finishes-and-colors', 'mitchell', 'cp-gar', 'Garage Finishes and Colors.pdf', '2025-11-21');

/* saved ideas point at the real public portfolio */
function idea(id, name, pid, col, note, photo) { return { id: id, name: name, pid: pid, photo: photo || '', col: col, note: note, at: 0 }; }
seed.mine = {
  johnson: { favs: ['c-yard-hero', 'c-yard-g1-1', 'c-kit-g1-3', 'c-bath-g1-1'], cols: [{ id: 'k1', name: 'Back porch' }, { id: 'k2', name: 'Pool and pavilion' }, { id: 'k3', name: 'Someday' }], items: [
    idea('i1', 'Screened-in back porch', 'pine-ceiling-screened-porch', 'k1', 'Love the pine ceiling. Could this go off the breakfast room?'),
    idea('i2', 'Custom swimming pool', 'pool-with-stone-waterfall', 'k2', 'The stone wall and waterfall, if we ever redo ours.'),
    idea('i3', 'Detached garage', 'three-bay-garage', 'k3', 'Same black doors, but standing on its own past the driveway.'),
    idea('i4', 'Outdoor stone fireplace', 'outdoor-kitchen-pavilion', 'k2', '', 'okitchen-wide'),
    idea('i5', 'Poolside pavilion', 'poolside-pavilion', 'k2', 'For the far end of the pool. Room for a table and two loungers.'),
    idea('i6', 'Custom entertainment space', 'gabled-patio-cover', 'k3', '')] },
  parker: { favs: ['c-scr-g-1', 'c-deck-hero'], cols: [{ id: 'k1', name: 'Backyard' }], items: [idea('i1', 'Outdoor kitchen', 'outdoor-kitchen-pavilion', 'k1', 'Close to the deck stairs, so we can carry plates up.'), idea('i2', 'New bathroom', 'marble-look-walk-in-shower', '', '')] },
  mitchell: { favs: ['c-lake-g-1', 'c-pav-hero', 'c-okit-g-2'], cols: [{ id: 'k1', name: 'Inside the house' }], items: [idea('i1', 'Kitchen for the lake house', 'black-cabinet-kitchen', 'k1', 'Black lowers with the wood floor.'), idea('i2', 'Bunk room addition', 'blue-gray-home-addition', 'k1', '')] },
  davis: { favs: [], cols: [], items: [idea('i1', 'Covered back patio', 'lakefront-covered-porch', '', 'We like the wood ceiling.'), idea('i2', 'Outdoor kitchen', 'outdoor-kitchen-pavilion', '', '', 'okitchen-counter'), idea('i3', 'Screened porch', 'second-story-screened-porch', '', '')] }
};
g.EHS_CLIENT_SEED = seed;
if (g.EHS) g.EHS.load();
})(typeof globalThis !== 'undefined' ? globalThis : window);
