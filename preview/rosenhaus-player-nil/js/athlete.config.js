/* ATHLETE CONFIG
 * The whole site renders from this one object. To launch a site for another
 * athlete, copy this file, change the values, and change STORE_NS below so the
 * two sites keep separate dashboard data. Nothing else needs rebuilding.
 * Every person, number and brand in here is fictional demo content.
 */
window.STORE_NS = 'jc7';

window.ATHLETE_DEFAULT = {
  athlete: {
    first: 'Jaylen',
    last: 'Cross',
    number: '7',
    position: 'Wide Receiver',
    positionShort: 'WR',
    classYear: 'Junior',
    height: '6\'2"',
    weight: '198 lb',
    hometown: 'Gulf Coast, USA',
    tagline: 'More than the game.',
    shortBio: 'Junior wide receiver, team captain, and the first in his family to play college football. On Saturdays he runs routes. The rest of the week he is building something that lasts longer than a season.',
    bio: [
      'Jaylen Cross grew up two blocks from a public field with one working light tower. He played quarterback until tenth grade, when a coach moved him outside and told him to stop throwing the ball and start taking it away from people.',
      'Three college seasons later he is a captain and his team\'s leading receiver. He studies business, runs a summer camp for kids from his old neighborhood, and answers every partnership inquiry himself before it goes to his representation.'
    ],
    background: 'A converted quarterback who reads coverage like one. He lines up at all three receiver spots and has caught a pass in 26 straight games.',
    values: [
      { title: 'Family first', text: 'His grandmother has missed two home games in three years. Both times she called at halftime.' },
      { title: 'Earn the next rep', text: 'First on the field for 6 a.m. route work since his freshman spring.' },
      { title: 'Bring people with you', text: 'Every partnership includes something for the neighborhood he came from.' }
    ],
    interests: ['Film photography', 'His grandmother\'s recipes', 'Chess', 'Business coursework'],
    accomplishments: [
      'Team captain, junior season',
      'Team leader in receptions, receiving yards and touchdowns, junior season',
      'A catch in 26 consecutive games',
      'Dean\'s list, three semesters'
    ]
  },

  brand: { accent: '#C6FF1A', mark: '' },

  home: {
    line2: 'More than the game.',
    intro: 'Wide receiver. Captain. Open for partnerships that mean something.',
    featuredHighlight: 'h1',
    heroImage: 'lights'
  },

  /* Media library. In production these are uploads; here they are the bundled files in /img. */
  library: ['lights', 'field', 'blur', 'cleats', 'sideline', 'dusk'],

  seasons: [
    { year: '2024', cls: 'Freshman', games: 11, rec: 28, yds: 412, td: 3 },
    { year: '2025', cls: 'Sophomore', games: 13, rec: 61, yds: 938, td: 8 },
    { year: '2026', cls: 'Junior', games: 13, rec: 74, yds: 1186, td: 11 }
  ],

  timeline: [
    { year: '2020', title: 'Moves from quarterback to receiver', text: 'Tenth grade. Catches a touchdown in his first game at the new position.' },
    { year: '2022', title: 'First varsity captaincy', text: 'Voted captain as a high school junior.' },
    { year: '2024', title: 'First college catch', text: 'An 11-yard out on third down in the season opener.' },
    { year: '2025', title: 'Becomes a starter', text: '61 catches and 8 touchdowns as a sophomore.' },
    { year: '2026', title: 'Captain and leading receiver', text: '74 catches, 1,186 yards, 11 touchdowns.' }
  ],

  community: [
    { title: 'Cross Routes Camp', text: 'A free two-day summer camp for 120 kids, run on the field he grew up next to.' },
    { title: 'Seven Books', text: 'Reads with second graders seven times each school year and leaves a book with every student.' },
    { title: 'Holiday coat drive', text: 'Collects winter coats at the last home game and delivers them himself.' }
  ],

  highlights: [
    { id: 'h1', type: 'video', cat: 'Plays', title: '2026 season reel', length: '2:47', img: 'lights', note: 'Every touchdown from the junior season.', url: '' },
    { id: 'h2', type: 'video', cat: 'Plays', title: 'One-hand grab on third and nine', length: '0:24', img: 'blur', note: '', url: '' },
    { id: 'h3', type: 'video', cat: 'Plays', title: '74 yards after the catch', length: '0:31', img: 'field', note: '', url: '' },
    { id: 'h4', type: 'video', cat: 'Media', title: 'Post-game: on being named captain', length: '4:12', img: 'sideline', note: '', url: '' },
    { id: 'h5', type: 'video', cat: 'Behind the scenes', title: 'Route work at 6 a.m.', length: '3:05', img: 'dusk', note: '', url: '' },
    { id: 'h6', type: 'video', cat: 'Media', title: 'Campus radio: life outside football', length: '18:40', img: 'cleats', note: '', url: '' },
    { id: 'p1', type: 'photo', cat: 'Game photos', title: 'Under the lights', img: 'lights' },
    { id: 'p2', type: 'photo', cat: 'Game photos', title: 'At the line', img: 'blur' },
    { id: 'p3', type: 'photo', cat: 'Game photos', title: 'Sideline, fourth quarter', img: 'cleats' },
    { id: 'p4', type: 'photo', cat: 'Game photos', title: 'Between plays', img: 'sideline' },
    { id: 'p5', type: 'photo', cat: 'Behind the scenes', title: 'Empty field, Thursday night', img: 'field' },
    { id: 'p6', type: 'photo', cat: 'Behind the scenes', title: 'Warm-ups at dusk', img: 'dusk' }
  ],

  partnerships: {
    intro: 'Jaylen takes a small number of partners each season so each one gets real attention. Tell us what you have in mind and his team will come back with a plan.',
    categories: [
      { title: 'Social media campaigns', text: 'Posts, stories and short video across his channels, planned around your launch dates.' },
      { title: 'Sponsored video content', text: 'Training, day-in-the-life and product features, filmed and edited to your brief.' },
      { title: 'Brand ambassador', text: 'A season-long relationship with regular content and first call on appearances.' },
      { title: 'Product collaborations', text: 'Co-designed products and limited runs carrying the JC7 mark.' },
      { title: 'Event appearances', text: 'Store openings, company events, fan days and hospitality.' },
      { title: 'Autograph sessions', text: 'Signings for customers, staff or a charity you support.' },
      { title: 'Community campaigns', text: 'Campaigns that fund camps, books and coats in his hometown.' },
      { title: 'Merchandise collaborations', text: 'Your brand and his, on apparel sold through this site.' }
    ],
    packages: [
      { id: 'pk1', name: 'Kickoff', range: '$500 to $1,500', summary: 'One activation to test the fit.', items: ['1 feed post and 2 stories', 'Product or location feature', 'Usage rights for 30 days'] },
      { id: 'pk2', name: 'Drive', range: '$2,500 to $7,500', summary: 'A campaign across a month.', items: ['4 posts and 8 stories', '1 sponsored video', '1 in-person appearance', 'Usage rights for 90 days'] },
      { id: 'pk3', name: 'Season', range: '$10,000 and up', summary: 'A named partner for the year.', items: ['Monthly content', '3 appearances', 'Co-branded merchandise', 'Logo on this site', 'Community campaign in your name'] }
    ],
    sponsorsShow: true,
    sponsors: [
      { name: 'Halvern Motors', role: 'Vehicle partner' },
      { name: 'Brightwick Coffee', role: 'Game-day coffee' },
      { name: 'Corvane Fitness', role: 'Training partner' }
    ]
  },

  audience: {
    platforms: [
      { name: 'Instagram', handle: '@jaylencross7', followers: 48200, url: '' },
      { name: 'TikTok', handle: '@jaylencross7', followers: 61500, url: '' },
      { name: 'X', handle: '@jaylencross7', followers: 14300, url: '' },
      { name: 'YouTube', handle: 'Jaylen Cross', followers: 9000, url: '' }
    ],
    engagement: '6.4%',
    ages: [
      { label: '13 to 17', pct: 14 },
      { label: '18 to 24', pct: 41 },
      { label: '25 to 34', pct: 27 },
      { label: '35 and over', pct: 18 }
    ],
    region: 'Mostly within 200 miles of campus'
  },

  mediaKit: {
    headline: 'A captain with a hometown following and a business mind.',
    deliverables: [
      'Feed posts and stories with brand tagging',
      'Short-form video, 15 to 60 seconds',
      'Long-form video feature',
      'In-person appearance, 2 hours',
      'Signed items for giveaways',
      'Photo shoot day with usage rights'
    ]
  },

  merch: [
    { id: 'm1', name: 'Signature 7 Tee', price: 32, kind: 'tee', collection: 'Core', desc: 'Heavyweight cotton tee with the 7 across the chest.', sizes: ['S', 'M', 'L', 'XL', '2XL'] },
    { id: 'm2', name: 'Route Tree Tee', price: 34, kind: 'tee2', collection: 'Core', desc: 'The full route tree, drawn the way he learned it.', sizes: ['S', 'M', 'L', 'XL', '2XL'] },
    { id: 'm3', name: 'More Than The Game Hoodie', price: 68, kind: 'hoodie', collection: 'Core', desc: 'Midweight fleece hoodie with the tagline down the sleeve.', sizes: ['S', 'M', 'L', 'XL', '2XL'] },
    { id: 'm4', name: 'JC7 Dad Hat', price: 30, kind: 'hat', collection: 'Core', desc: 'Unstructured cotton cap, adjustable strap.', sizes: ['One size'] },
    { id: 'm5', name: 'Signed 8 x 10 Photo', price: 45, kind: 'photo', collection: 'Autographed', desc: 'Memorabilia concept: a signed print with a numbered certificate.', sizes: ['One size'] },
    { id: 'm6', name: 'Signed Mini Helmet', price: 120, kind: 'helmet', collection: 'Autographed', desc: 'Memorabilia concept: an unbranded mini helmet, signed.', sizes: ['One size'] },
    { id: 'm7', name: 'Captain\'s Drop Hoodie', price: 85, kind: 'hoodie2', collection: 'Limited', desc: 'Limited run of 77. Each one numbered inside the collar.', sizes: ['S', 'M', 'L', 'XL'] },
    { id: 'm8', name: 'Numbered Poster, 1 of 77', price: 40, kind: 'poster', collection: 'Limited', desc: '18 x 24 poster, hand-numbered.', sizes: ['One size'] }
  ],

  appearanceTypes: ['Speaking engagement', 'Football camp', 'Autograph signing', 'Corporate event', 'Community appearance', 'Sponsored event'],

  events: [
    { id: 'e1', date: '2026-12-13', title: 'Holiday coat drive', place: 'Stadium gate C', kind: 'Community' },
    { id: 'e2', date: '2027-01-17', title: 'Autograph session', place: 'Downtown sporting goods store', kind: 'Signing' },
    { id: 'e3', date: '2027-02-21', title: 'Youth receivers clinic', place: 'City recreation fields', kind: 'Camp' },
    { id: 'e4', date: '2027-04-10', title: 'Spring game fan day', place: 'Home stadium', kind: 'Fan event' },
    { id: 'e5', date: '2027-06-12', title: 'Cross Routes Camp', place: 'Hometown field', kind: 'Camp' }
  ],

  news: [
    { id: 'n1', date: '2026-11-29', title: 'Eleven touchdowns and a captain\'s season', text: 'Jaylen closed the regular season with 74 catches for 1,186 yards.' },
    { id: 'n2', date: '2026-10-18', title: 'Camp registration fills in a day', text: 'All 120 places at next summer\'s Cross Routes Camp were claimed in 22 hours.' },
    { id: 'n3', date: '2026-09-05', title: 'Named team captain', text: 'Teammates voted him one of four captains before the opener.' }
  ],

  behindScenes: [
    { title: 'What is in the bag', text: 'Two pairs of gloves, a film camera, and a chess clock.' },
    { title: 'Sunday reset', text: 'Film at nine, his grandmother\'s kitchen by one.' },
    { title: 'The 6 a.m. group', text: 'Four receivers, one quarterback, and whoever unlocks the gate.' }
  ],

  contact: {
    businessEmail: 'partnerships@jaylencross.example',
    mediaEmail: 'media@jaylencross.example',
    representation: 'Representation contact goes here',
    location: 'Available in person within the region, and nationally by arrangement'
  }
};

/* Demo records that appear in the dashboard before anyone submits a form. */
window.ATHLETE_SEED = {
  inquiries: [
    { id: 'JC-1001', demo: true, ts: '2026-11-30T15:10:00Z', company: 'Halvern Motors', contact: 'Dana Whitlow', email: 'dana@halvern.example', phone: '555-0142', category: 'Brand ambassador', budget: '$10,000 and up', date: '2027-02-01', description: 'Season partnership renewal with a spring test-drive event.', status: 'Agreement Pending', notes: [{ ts: '2026-12-01T14:00:00Z', text: 'Sent revised term sheet. Waiting on their legal.' }] },
    { id: 'JC-1002', demo: true, ts: '2026-12-01T18:22:00Z', company: 'Brightwick Coffee', contact: 'Marcus Oyelaran', email: 'marcus@brightwick.example', phone: '555-0177', category: 'Social media campaigns', budget: '$2,500 to $7,500', date: '2027-01-10', description: 'Four posts around a new cold brew launch.', status: 'Proposal Sent', notes: [] },
    { id: 'JC-1003', demo: true, ts: '2026-12-02T09:05:00Z', company: 'Sample Dental Group', contact: 'Priya Raman', email: 'priya@lakemont.example', phone: '555-0109', category: 'Community campaigns', budget: '$500 to $1,500', date: '2027-03-05', description: 'Mouthguard giveaway at the youth clinic.', status: 'New Inquiry', notes: [] },
    { id: 'JC-1004', demo: true, ts: '2026-11-12T20:40:00Z', company: 'Corvane Fitness', contact: 'Eli Brandt', email: 'eli@corvane.example', phone: '555-0131', category: 'Sponsored video content', budget: '$2,500 to $7,500', date: '2026-12-15', description: 'Three training videos filmed at their flagship gym.', status: 'Confirmed', notes: [{ ts: '2026-11-20T16:30:00Z', text: 'Shoot booked for December 15.' }] },
    { id: 'JC-1005', demo: true, ts: '2026-10-02T13:00:00Z', company: 'Sample Barbershop', contact: 'Tre Coleman', email: 'tre@stadiumstreet.example', phone: '555-0165', category: 'Event appearances', budget: '$500 to $1,500', date: '2026-10-25', description: 'Grand opening appearance, two hours.', status: 'Completed', notes: [] },
    { id: 'JC-1006', demo: true, ts: '2026-12-02T21:15:00Z', company: 'Sample Sporting Goods', contact: 'Hannah Voss', email: 'hannah@northgate.example', phone: '555-0188', category: 'Autograph sessions', budget: '$500 to $1,500', date: '2027-01-17', description: 'In-store signing on a Sunday afternoon.', status: 'In Discussion', notes: [] }
  ],
  bookings: [
    { id: 'BK-2001', demo: true, ts: '2026-12-01T11:00:00Z', type: 'Football camp', org: 'Eastside Youth League', contact: 'Coach Renee Tolbert', email: 'renee@eastsideyouth.example', phone: '555-0120', date: '2027-03-14', location: 'Eastside Park', audience: '80 players, ages 9 to 13', details: 'Guest coach for a Saturday morning receivers session.', status: 'Requested', notes: [] },
    { id: 'BK-2002', demo: true, ts: '2026-11-22T16:45:00Z', type: 'Speaking engagement', org: 'Chamber of Commerce', contact: 'Alan Pruett', email: 'alan@chamber.example', phone: '555-0153', date: '2027-02-04', location: 'Convention center', audience: '300 members', details: 'Twenty-minute talk on leadership at the annual breakfast.', status: 'Confirmed', notes: [] }
  ],
  messages: [
    { id: 'MS-3001', demo: true, ts: '2026-12-02T08:30:00Z', path: 'Media request', name: 'Jordan Ellis', email: 'jordan@campusdaily.example', message: 'Requesting ten minutes after Thursday practice for a season review piece.' },
    { id: 'MS-3002', demo: true, ts: '2026-11-28T19:12:00Z', path: 'Fan message', name: 'Micah, age 11', email: 'parent@family.example', message: 'I wear number 7 because of you. Will the camp have a spot for me next year?' }
  ],
  subscribers: [
    { id: 'NL-4001', demo: true, ts: '2026-12-01T12:00:00Z', email: 'fan.one@mail.example' },
    { id: 'NL-4002', demo: true, ts: '2026-12-02T17:30:00Z', email: 'fan.two@mail.example' }
  ],
  cartlog: [
    { id: 'CL-5001', demo: true, ts: '2026-12-02T20:02:00Z', action: 'Added to cart', item: 'Signature 7 Tee', detail: 'Size L' },
    { id: 'CL-5002', demo: true, ts: '2026-12-02T20:04:00Z', action: 'Reached checkout step', item: '2 items', detail: '$100 cart' }
  ],
  /* Simulated analytics for the dashboard home. Not measured from anything. */
  visits: [212, 240, 198, 260, 305, 512, 640, 290, 275, 310, 334, 362, 590, 721]
};
