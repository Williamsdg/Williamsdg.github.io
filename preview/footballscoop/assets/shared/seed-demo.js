/* FootballScoop concept: DEMO data (fictional).
 * Real content (stories, carousel, jobs, open dates) is in seed-real.js, generated from footballscoop.com.
 * Everything here is invented for the pitch: forum threads, members, tips, traffic numbers.
 * Forum posts stay generic on purpose: no claims about real coaches or schools. */
window.FS_DEMO = {
  feeds: [
    { id: 'scoop', name: 'The Scoop', short: 'Scoop', note: 'Every move, as it breaks' },
    { id: 'carousel', name: '26-27 Carousel', short: 'Carousel', note: 'Head coaching changes' },
    { id: 'coord', name: 'Coordinator Carousel', short: 'Coordinators', note: 'OC, DC and special teams changes' },
    { id: 'hs', name: 'High School Scoop', short: 'High school', note: 'High school jobs and news' },
    { id: 'strength', name: 'Strength Scoop', short: 'Strength', note: 'Strength and performance staff' },
    { id: 'news', name: 'News', short: 'News', note: 'Features and analysis' },
    { id: 'nfl', name: 'NFL', short: 'NFL', note: 'Pro staff moves' }
  ],

  quick: [
    { id: 'q1', feed: 'scoop', school: 'Jackson State', tag: 'FCS - MS', text: "Jackson State has filled its defensive coordinator job. Ryan Lewis, most recently DC at Florida A&M, joins T.C. Taylor's staff along with co-DC/DL coach Milton Patterson and WR coach Kendrick Wade.", at: '2026-12-08T02:20:00Z', premium: false, author: 'Scott Roussel', storySlug: 'jackson-state-adds-ryan-lewis-defensive-coordinator-milton-patterson-kendrick-wade' },
    { id: 'q2', feed: 'hs', school: 'Rogers', tag: 'AL', text: 'Head coach Daniel Garrett has resigned at Rogers HS.', at: '2026-12-07T21:05:00Z', premium: true, author: 'Doug Samuels' },
    { id: 'q3', feed: 'strength', school: 'Purdue', tag: 'FBS', text: 'Jamil Walker, an assistant strength coach at South Carolina, has been tabbed as the new head strength coach in West Lafayette, per On3. He replaces Kiero Small, who led the program the last four seasons after arriving to work with Ryan Walters.', at: '2026-12-07T19:40:00Z', premium: true, author: 'Zach Barnett' },
    { id: 'q4', feed: 'strength', school: 'Sacramento State', tag: 'FBS', text: 'Sacramento State is hiring a paid part-time strength and conditioning coach for an entry-level, developmental role. Candidates need a bachelor’s degree, experience training athletes, and a CSCS or CSCCa certification. Paid, part-time at $34K; target start date January 11, 2027.', at: '2026-12-07T16:10:00Z', premium: true, author: 'Doug Samuels' }
  ],

  forumCats: [
    { id: 'carousel', name: 'Carousel talk', note: 'Hires, firings and staff moves. Sourced posts only.' },
    { id: 'jobs', name: 'Job hunt', note: 'Applying, interviewing, résumés and references.' },
    { id: 'film', name: "X's and O's", note: 'Schemes, install, film study and teaching.' },
    { id: 'hs', name: 'High school', note: 'Running a program, staffing and the jump to college.' },
    { id: 'strength', name: 'Strength and performance', note: 'Programming, certifications and staff roles.' },
    { id: 'dates', name: 'Open dates and scheduling', note: 'Find a game. Fill a date.' },
    { id: 'ops', name: 'Ops and recruiting', note: 'Visits, travel, budgets and tools.' }
  ],

  members: [
    { id: 'm1', name: 'Jordan Hayes', handle: 'HashMarkHayes', title: 'Graduate assistant', level: 'D-II', plan: 'free', joined: '2026-08-14', posts: 41, state: 'OK' },
    { id: 'm2', name: 'Marcus Tate', handle: 'TateOC', title: 'Offensive coordinator', level: 'FCS', plan: 'premium', joined: '2021-02-03', posts: 312, state: 'TX' },
    { id: 'm3', name: 'Elena Ruiz', handle: 'RuizPerformance', title: 'Assistant strength coach', level: 'FBS', plan: 'premium', joined: '2023-06-20', posts: 88, state: 'FL' },
    { id: 'm4', name: 'Darnell Brooks', handle: 'CoachDB', title: 'Head coach', level: 'High school', plan: 'premium', joined: '2019-09-01', posts: 507, state: 'GA' },
    { id: 'm5', name: 'Casey Lindqvist', handle: 'NorthernFronts', title: 'Defensive line coach', level: 'NAIA', plan: 'free', joined: '2025-12-02', posts: 19, state: 'ND' },
    { id: 'm6', name: 'Tyler Okafor', handle: 'QCtoOC', title: 'Quality control', level: 'FBS', plan: 'free', joined: '2026-01-11', posts: 64, state: 'OH' },
    { id: 'm7', name: 'Ben Castellano', handle: 'WedgeAndDrive', title: 'Offensive line coach', level: 'D-III', plan: 'premium', joined: '2017-03-27', posts: 1204, state: 'PA' },
    { id: 'm8', name: 'Aisha Grant', handle: 'OpsGrant', title: 'Director of football operations', level: 'FCS', plan: 'premium', joined: '2022-07-15', posts: 156, state: 'VA' },
    { id: 'm9', name: 'Luis Ortega', handle: 'Ortega_DC', title: 'Defensive coordinator', level: 'JUCO', plan: 'free', joined: '2024-04-09', posts: 97, state: 'CA' },
    { id: 'm10', name: 'Sam Whitfield', handle: 'FridayNightSam', title: 'Assistant coach', level: 'High school', plan: 'free', joined: '2026-10-30', posts: 6, state: 'AL' }
  ],

  threads: [
    { id: 't1', cat: 'carousel', title: 'Carousel 2026: daily thread', by: 'staff', at: '2026-12-07T13:00:00Z', pinned: true, locked: false, views: 18422, storySlug: null },
    { id: 't2', cat: 'jobs', title: 'First GA cycle. How many places is too many to apply?', by: 'm1', at: '2026-12-06T15:22:00Z', pinned: false, locked: false, views: 2311 },
    { id: 't3', cat: 'film', title: 'Teaching run fits against 11 personnel: clips that clicked for your linebackers', by: 'm5', at: '2026-12-05T02:10:00Z', pinned: false, locked: false, views: 1544 },
    { id: 't4', cat: 'hs', title: 'Leaving a high school coordinator job for a college GA spot at 31. Worth it?', by: 'm10', at: '2026-12-04T23:45:00Z', pinned: false, locked: false, views: 3980 },
    { id: 't5', cat: 'strength', title: 'CSCS or CSCCa for a first full-time hire?', by: 'm3', at: '2026-12-07T17:30:00Z', pinned: false, locked: false, views: 902 },
    { id: 't6', cat: 'dates', title: 'D-III, Midwest: need a Week 1 game in 2027. Home or away.', by: 'm7', at: '2026-12-03T14:00:00Z', pinned: false, locked: false, views: 611 },
    { id: 't7', cat: 'ops', title: 'What are you using to build official visit itineraries?', by: 'm8', at: '2026-12-02T18:05:00Z', pinned: false, locked: false, views: 1207 },
    { id: 't8', cat: 'jobs', title: 'Quality control résumé: one page or two?', by: 'm6', at: '2026-12-01T12:12:00Z', pinned: false, locked: false, views: 2876 },
    { id: 't9', cat: 'film', title: 'Installing a tempo package in spring with a young quarterback room', by: 'm2', at: '2026-11-29T20:40:00Z', pinned: false, locked: false, views: 2045 },
    { id: 't10', cat: 'carousel', title: 'How long after a head coach is named does the full staff usually come together?', by: 'm9', at: '2026-12-07T04:18:00Z', pinned: false, locked: false, views: 1733 }
  ],

  posts: [
    { id: 'p1', thread: 't1', by: 'staff', at: '2026-12-07T13:00:00Z', text: "One thread for the day's moves. Link a source when you post news, keep it about the jobs, and send anything you know but can't post to the tip line. It stays anonymous.", likes: 64 },
    { id: 'p2', thread: 't1', by: 'm7', at: '2026-12-07T15:41:00Z', text: 'Busiest Monday I can remember. The tracker filter by level is the only way I can keep up with D-III.', likes: 22 },
    { id: 'p3', thread: 't1', by: 'm4', at: '2026-12-07T18:02:00Z', text: 'For the high school guys: the HS Scoop feed has been moving fast too. Keep an eye on it if you are looking to move up.', likes: 17 },
    { id: 'p4', thread: 't2', by: 'm1', at: '2026-12-06T15:22:00Z', text: "Finishing my first year as a GA and the program I'm at isn't keeping me. I've applied to 14 spots in two weeks. Is that normal, or am I spraying résumés?", likes: 9 },
    { id: 'p5', thread: 't2', by: 'm2', at: '2026-12-06T17:03:00Z', text: 'Fourteen is fine if every one has a call behind it. A résumé with no phone call from someone who knows the staff is a lottery ticket. Get your head coach to make two calls for you this week.', likes: 48 },
    { id: 'p6', thread: 't2', by: 'm8', at: '2026-12-06T19:30:00Z', text: 'From the ops side: we read every GA application, but the ones with a short note tailored to our scheme get read first.', likes: 31 },
    { id: 'p7', thread: 't3', by: 'm5', at: '2026-12-05T02:10:00Z', text: 'Our backers keep fitting the wrong gap when the tight end motions across. What cut-ups helped yours see it?', likes: 7 },
    { id: 'p8', thread: 't3', by: 'm7', at: '2026-12-05T13:45:00Z', text: 'We build a 12-clip cut of just the motion, freeze on the snap, and make them call the fit out loud before we play it. Boring, but it sticks.', likes: 19 },
    { id: 'p9', thread: 't4', by: 'm10', at: '2026-12-04T23:45:00Z', text: 'Teaching job, coordinator for four years, wife is on board. A GA spot opened up two states away. Anyone made this jump this late?', likes: 12 },
    { id: 'p10', thread: 't4', by: 'm4', at: '2026-12-05T01:20:00Z', text: 'Did it at 29. Hardest two years of my life and I would do it again. Go in knowing the money is the cost of the network.', likes: 40 },
    { id: 'p11', thread: 't5', by: 'm3', at: '2026-12-07T17:30:00Z', text: "Saw a listing today that takes either. For the people doing the hiring: does one actually carry more weight?", likes: 5 },
    { id: 'p12', thread: 't6', by: 'm7', at: '2026-12-03T14:00:00Z', text: 'Lost a 2027 opener. Willing to travel within about six hours. I also posted it on Open Dates so the details are there for members.', likes: 3 },
    { id: 'p13', thread: 't7', by: 'm8', at: '2026-12-02T18:05:00Z', text: 'We are still on shared spreadsheets and a group text. Curious what other ops staffs use.', likes: 14 },
    { id: 'p14', thread: 't8', by: 'm6', at: '2026-12-01T12:12:00Z', text: 'Two years of QC, one year of GA. Trying to keep it to a page but cutting the film work feels wrong.', likes: 8 },
    { id: 'p15', thread: 't8', by: 'm2', at: '2026-12-01T15:55:00Z', text: 'One page plus a link to a cut-up. Nobody hiring a QC reads page two, but they will click a two-minute video.', likes: 36 },
    { id: 'p16', thread: 't9', by: 'm2', at: '2026-11-29T20:40:00Z', text: 'Three quarterbacks, none with a college snap. How much tempo do you install in spring before it costs you the base offense?', likes: 11 },
    { id: 'p17', thread: 't10', by: 'm9', at: '2026-12-07T04:18:00Z', text: 'Asking for everyone sitting by the phone. In your experience, how many weeks between the head coach announcement and a full staff?', likes: 15 },
    { id: 'p18', thread: 't10', by: 'm8', at: '2026-12-07T06:02:00Z', text: 'The coordinators usually land in the first ten days. Position coaches can take through the early signing period, and a couple of spots often wait until January.', likes: 21 }
  ],

  tips: [
    { id: 'tip1', at: '2026-12-07T23:12:00Z', text: 'Hearing a D-II head coach in the Midwest has interviewed for an FCS job this week. Second interview could be Thursday.', school: '', coach: '', contact: '', status: 'new' },
    { id: 'tip2', at: '2026-12-07T20:48:00Z', text: 'Strength staff change coming at a Big Ten school. Announcement expected after the bowl.', school: '', coach: '', contact: 'Prefers text', status: 'new' },
    { id: 'tip3', at: '2026-12-06T16:30:00Z', text: 'High school in north Texas posting its head coaching job Monday. Teaching unit attached.', school: '', coach: '', contact: '', status: 'working' }
  ],

  reports: [
    { id: 'r1', post: 'p3', reason: 'Off topic', by: 'm6', at: '2026-12-07T19:10:00Z', status: 'open' }
  ],

  pending: [
    { id: 'pj1', kind: 'job', title: 'Linebackers coach', school: 'Demo submission: Northfield College', level: 'D-III', state: 'MN', cat: 'Position Coach', at: '2026-12-07T22:00:00Z', contact: 'athletics office' },
    { id: 'pd1', kind: 'date', school: 'Demo submission: Lakeshore University', level: 'NAIA', state: 'MI', dates: 'Sep 4, 2027 · either', at: '2026-12-07T18:30:00Z' }
  ],

  traffic: [41, 38, 44, 52, 47, 61, 58, 66, 72, 69, 81, 96, 88, 104],

  personas: [
    { id: 'free', name: 'Jordan Hayes', handle: 'HashMarkHayes', title: 'Graduate assistant · D-II', plan: 'free', role: 'member', memberId: 'm1', blurb: 'Free account. Can post in the Staff Room and save stories. Job details stay locked.' },
    { id: 'premium', name: 'Marcus Tate', handle: 'TateOC', title: 'Offensive coordinator · FCS', plan: 'premium', role: 'member', memberId: 'm2', blurb: 'Premium. Ad-free, premium feeds, full job and open date details.' },
    { id: 'staff', name: 'FootballScoop staff', handle: 'FootballScoop', title: 'Editor', plan: 'premium', role: 'staff', memberId: null, blurb: 'Staff. Everything above, plus the Desk to post and moderate.' }
  ]
};
