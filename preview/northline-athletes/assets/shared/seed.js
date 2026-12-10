/* Northline Athlete Group: seed content for a FICTIONAL brand concept by Williams Digital.
 *
 * One file feeds the agency site, both athlete sites and the demo dashboard.
 * The build reads it in Node; the browser reads it as window.T5_SEED.
 *
 * Everything here is invented: the agency, its founder, both featured athletes, their schools,
 * statistics and quotes. Records marked sample:true are extra demo filler and are labelled on screen.
 * Photography is public domain (U.S. military academy football, via Wikimedia Commons) or CC0.
 * Bump `v` whenever this shape changes, so saved demo edits in a visitor's browser are discarded.
 */
(function (root) {
  var SEED = {
    v: 1,
    sources: {},

    /* ------------------------------------------------------------ agency */
    agency: {
      name: 'Northline Athlete Group',
      email: 'hello@northlineathletes.com',
      socials: [],
      hero: {
        kicker: 'NIL + athlete management',
        line1: 'Built by experience.',
        line2: 'Powered by legacy.',
        sub: 'Athlete development, representation and brand growth, guided by someone who has played on the biggest stage.'
      },
      philosophy: {
        statement: 'Every career needs a true north.',
        body: 'Northline is athlete-led. No layers of junior agents and no hand-offs: you work directly with people who have worn the pads, signed the contracts and lived with the attention, and you get the kind of management usually reserved for the pros.',
        pillars: [
          { h: 'Direction', t: 'A clear plan for the next five years, not just the next deal.' },
          { h: 'Discipline', t: 'Professional habits on and off the field, long before a professional contract.' },
          { h: 'Legacy', t: 'A name that still means something when the playing days are over.' }
        ]
      },
      quote: {
        text: 'Nobody handed me a map. I learned contracts, cameras and money the hard way, one mistake at a time. I started Northline so the next kid in my position has someone in his corner who has already walked the road. We are a business, but we run it like a locker room: you look after the person next to you.',
        short: 'I started Northline so the next kid has someone in his corner who has already walked the road.',
        by: 'Andre “Ace” Whitlock',
        role: 'Founder, Northline Athlete Group',
        src: ''
      },
      beyond: {
        heading: 'Beyond the game',
        on: {
          label: 'On the field',
          items: [
            { h: 'A professional standard', t: 'Training, recovery and film habits from someone who kept them for eleven professional seasons.' },
            { h: 'Locker room IQ', t: 'Handling coaches, teammates and pressure when every snap is being watched.' },
            { h: 'The next level', t: 'What really changes between the top of a high school roster and the bottom of a college depth chart.' }
          ]
        },
        off: {
          label: 'Off the field',
          items: [
            { h: 'Your name, handled right', t: 'NIL and brand partnerships that fit who you are, from local businesses to national campaigns.' },
            { h: 'Camera ready', t: 'Media training, interview prep and professional content built around your story.' },
            { h: 'Money and life', t: 'Plain-language planning for the first paycheck, the first contract and everything after.' }
          ]
        }
      },
      partners: {
        heading: 'Put your brand next to the next generation.',
        body: 'Northline connects companies with athletes whose stories fit the campaign. Tell us what you are building and who you want to reach. Every inquiry comes straight to the agency.',
        types: ['Social content', 'Appearance or event', 'Product seeding', 'Camp or clinic', 'Local market campaign', 'National campaign', 'Something else']
      },
      join: {
        heading: 'Join the family.',
        body: 'Tell us who you are, where you play and where you want to go. Someone from Northline will reach out.'
      },
      contact: {
        heading: 'Get in touch',
        body: 'Athletes, families, brands and media: send a note and the right person at Northline will get back to you.'
      },
      featured: ['easton-reyes', 'dante-marlowe'],

      services: [
        {
          id: 'standard', n: '01', title: 'The Pro Standard', short: 'Mentorship', art: 'play',
          lede: 'Professional habits, taught by someone who kept them for eleven seasons.',
          points: [
            { h: 'Veteran mentorship', t: 'Regular one-on-one time with former professionals on pressure, preparation and what coaches actually look for.' },
            { h: 'Performance habits', t: 'A season-long plan for training, recovery, nutrition and film study that holds up at the next level.' }
          ]
        },
        {
          id: 'media', n: '02', title: 'Media & Athlete Content', short: 'Media', art: 'wave',
          lede: 'Own the camera instead of being caught by it.',
          points: [
            { h: 'Media training', t: 'Interview practice, press-conference prep and social media judgment, rehearsed until it feels natural.' },
            { h: 'Content studio', t: 'Professional highlight reels, photography and brand lookbooks that sponsors take seriously.' }
          ]
        },
        {
          id: 'direct', n: '03', title: 'One Line, Direct', short: 'Access', art: 'line',
          lede: 'No layers. No hand-offs.',
          points: [
            { h: 'One point of contact', t: 'You and your family deal directly with the people making decisions, not an assistant to an assistant.' },
            { h: 'Family first', t: 'Parents and guardians are part of every important conversation, especially for athletes still in high school.' }
          ]
        },
        {
          id: 'brands', n: '04', title: 'Brand Partnerships', short: 'Brands', art: 'grid',
          lede: 'The right deals, not just the first ones.',
          points: [
            { h: 'Partnership scouting', t: 'Matching athletes with apparel, beverage, tech and local brands that fit their story and their market.' },
            { h: 'In the room', t: 'Introductions at events and showcases where brand decisions are made face to face.' }
          ]
        },
        {
          id: 'nil', n: '05', title: 'NIL & Portal Strategy', short: 'Strategy', art: 'map',
          lede: 'Treat every decision window like a professional would.',
          points: [
            { h: 'Market picture', t: 'A clear view of what an athlete’s name is worth in different markets before any big decision.' },
            { h: 'Compliance first', t: 'Every opportunity checked against school, state and NCAA rules, so eligibility is never at risk.' }
          ]
        },
        {
          id: 'life', n: '06', title: 'Money & Life Planning', short: 'Life', art: 'ledger',
          lede: 'Ready for the money and the attention before they arrive.',
          points: [
            { h: 'First-contract workshops', t: 'Budgeting, taxes and saving, explained in plain language for athletes and their families.' },
            { h: 'Life after the game', t: 'Education, networking and career planning that starts on day one, not on the last day.' }
          ]
        }
      ],

      media: [
        { id: 'm1', kind: 'Feature', title: 'Ace Whitlock on why he started Northline', dur: '', poster: 'nl-helmet-raise', url: '', sample: true },
        { id: 'm2', kind: 'Interview', title: 'The mentorship conversation', dur: '', poster: 'chalk-talk', url: '', sample: true },
        { id: 'm3', kind: 'Athlete', title: 'Welcome to the family: Easton Reyes', dur: '', poster: 'nl-stadium-gold-c', url: '', sample: true },
        { id: 'm4', kind: 'Athlete', title: 'Welcome to the family: Dante “Deuce” Marlowe', dur: '', poster: 'nl-dark-walk', url: '', sample: true }
      ],

      news: [
        { id: 'n1', date: '2026', title: 'Welcome to the family: Easton Reyes', text: 'Northline welcomes quarterback Easton Reyes of Crestview High School, a Harbor State commit in the class of 2027.', athlete: 'easton-reyes', sample: true },
        { id: 'n2', date: '2026', title: 'Welcome to the family: Dante “Deuce” Marlowe', text: 'Northline welcomes linebacker Dante Marlowe, out of Ironwood High School in Norfolk, Virginia, now at Vale University.', athlete: 'dante-marlowe', sample: true },
        { id: 'n3', date: '2026', title: 'Inside the First-Contract Workshop', text: 'A look at the sessions Ace Whitlock leads on money, attention and the first year at the next level.', athlete: '', sample: true }
      ],

      testimonials: [
        { id: 't1', quote: 'They sat at our kitchen table for two hours and explained every option, including the ones that made them no money.', name: 'Parent of a Northline athlete', role: 'Sample testimonial', approved: true },
        { id: 't2', quote: 'Coach Ace told me what nobody else would. That is why I trust him.', name: 'High school senior', role: 'Sample testimonial', approved: true }
      ]
    },

    /* ------------------------------------------------------------ founder (fictional) */
    founder: {
      name: 'Andre Whitlock', nick: 'Ace', number: '24',
      intro: 'Andre “Ace” Whitlock spent eleven seasons as a professional running back, won two championships and retired as his franchise’s all-time leading rusher. Then he went looking for the thing he never had as a young player: someone in his corner who had already walked the road.',
      achievements: [
        { big: '2×', label: 'Pro champion', note: 'Back-to-back titles in his ninth and tenth seasons' },
        { big: '5×', label: 'All-Star', note: '' },
        { big: '9,814', label: 'Career rushing yards', note: 'His franchise’s all-time record' },
        { big: '11', label: 'Professional seasons', note: '' },
        { big: '2023', label: 'Hall of Fame', note: 'Inducted by his franchise' }
      ],
      counters: [
        { to: 2, suffix: '×', label: 'Pro champion' },
        { to: 5, suffix: '×', label: 'All-Star' },
        { to: 9814, suffix: '', label: 'Career rushing yards, a franchise record' },
        { to: 11, suffix: '', label: 'Professional seasons' }
      ],
      timeline: [
        { year: '1987', title: 'Gary, Indiana', text: 'Born and raised on the south side, the youngest of four. Football is the way out and the way in.', img: '' },
        { year: '2005', title: 'Lakeshore State', text: 'A walk-on who becomes a three-year starter and leaves as the program’s second-leading rusher.', img: 'nl-fog-run', cap: 'Stock photo' },
        { year: '2009', title: 'Drafted in the fourth round', text: 'Ninety-eight players are picked before him. He keeps the list.', img: '' },
        { year: '2012', title: 'First All-Star season', text: '1,402 yards and 11 touchdowns. The first of five All-Star selections.', img: 'nl-fog-pile', cap: 'Stock photo' },
        { year: '2015', title: 'The record', text: 'Becomes his franchise’s all-time leading rusher in his seventh season.', img: '' },
        { year: '2017', title: 'Champion', text: 'Wins his first title, then a second the following year.', img: 'nl-helmet-raise', cap: 'Stock photo' },
        { year: '2019', title: 'Last snap', text: 'Retires after eleven seasons and 9,814 rushing yards.', img: '' },
        { year: '2023', title: 'Hall of Fame', text: 'Inducted into his franchise’s Hall of Fame.', img: '' },
        { year: 'Now', title: 'Northline', text: 'From the player to the architect: an agency built to give young athletes the guide he never had.', img: 'nl-smoke-a', cap: 'Stock photo' }
      ],
      informs: [
        { h: 'Eleven seasons in the locker room', t: 'become mentorship on standards, pressure and how a professional building really works.' },
        { h: 'A second career behind the microphone', t: 'becomes media training from someone who has done hundreds of interviews.' },
        { h: 'Life after the last snap', t: 'becomes honest planning for money, attention and what comes next.' }
      ]
    },

    /* ------------------------------------------------------------ athletes (fictional) */
    athletes: [
      {
        slug: 'easton-reyes', name: 'Easton Reyes', first: 'Easton', last: 'Reyes', nick: '',
        sport: 'Football', position: 'Quarterback', pos: 'QB', level: 'High School', classYear: '2027',
        school: 'Crestview High School', location: 'Charlotte, North Carolina', next: 'Harbor State',
        status: 'welcomed', visible: true, approved: true, photo: 'nl-qb',
        bio: 'Dual-threat quarterback at Crestview High School in Charlotte, North Carolina, and a Harbor State commit in the class of 2027.',
        about: [
          'Easton Reyes plays quarterback for Crestview High School in Charlotte, North Carolina. As a junior in 2025 he led the Falcons to a 13-1 season and their first state championship in 22 years, and was named MVP of the title game.',
          'He threw for 3,104 yards and ran for 612 more. In June 2026 he committed to Harbor State, where he will enroll early in January 2027.'
        ],
        facts: [
          { k: 'Position', v: 'Quarterback, dual-threat', src: '' },
          { k: 'Class', v: '2027', src: '' },
          { k: 'High school', v: 'Crestview High School, Charlotte, N.C.', src: '' },
          { k: 'College', v: 'Harbor State, committed June 2026', src: '' },
          { k: 'Height / weight', v: '6-2, 205', src: '' },
          { k: 'Number', v: '7', src: '' }
        ],
        stats: [
          { value: '13-1', label: 'Crestview’s record in 2025', src: '' },
          { value: '3,104', label: 'Passing yards, junior season', src: '' },
          { value: '34', label: 'Passing touchdowns', src: '' },
          { value: '612', label: 'Rushing yards', src: '' },
          { value: '9', label: 'Rushing touchdowns', src: '' }
        ],
        honors: [
          { t: 'Class 7A state champion, 2025', src: '' },
          { t: 'State championship game MVP', src: '' },
          { t: 'Conference Offensive Player of the Year', src: '' }
        ],
        milestones: [
          { when: '2023', title: 'Freshman call-up', text: 'Dresses for varsity as a ninth-grader.', src: '' },
          { when: '2024', title: 'Takes the job', text: 'Wins the starting role and throws 19 touchdowns as a sophomore.', src: '' },
          { when: '2025', title: 'Thirteen and one', text: '3,104 passing yards and 34 touchdowns, plus 612 yards on the ground.', src: '' },
          { when: 'Dec 2025', title: 'State champions', text: 'Crestview wins its first title in 22 years. Reyes is named MVP.', src: '' },
          { when: 'June 2026', title: 'Commits to Harbor State', text: 'Chooses the Mariners over 24 other offers.', src: '' },
          { when: '2026', title: 'Joins Northline', text: 'Welcomed to the Northline family.', src: '' },
          { when: 'Jan 2027', title: 'Early enrollment', text: 'Set to arrive on campus for spring practice.', src: '' }
        ],
        review: ['Add the 2025 highlight reel link.'],
        site: {
          enabled: true, layout: 'a', domain: '',
          colors: { accent: '#2B6BFF', ink: '#050A1A', paper: '#F2F5FB' },
          hero: { kicker: 'Quarterback · Class of 2027', headline: 'Easton Reyes', tagline: 'Dual-threat quarterback. State champion. Harbor State commit.', image: 'lights-mist-c' },
          storyHeading: 'Thirteen wins. One title. Twenty-two years in the making.',
          videos: [
            { id: 'v1', kind: 'Highlights', title: '2025 season highlights', url: '', sample: true },
            { id: 'v2', kind: 'Game film', title: 'The state championship', url: '', sample: true },
            { id: 'v3', kind: 'Feature', title: 'Commitment day', url: '', sample: true }
          ],
          gallery: [
            { img: 'nl-stadium-gold-c', cap: 'Friday night' },
            { img: 'nl-fog-run', cap: 'Breaking contain' },
            { img: 'hash', cap: 'Between the hashes' },
            { img: 'nl-scrimmage', cap: 'Under center' },
            { img: 'lights-mist-c', cap: 'Under the lights' },
            { img: 'helmets', cap: 'Practice' }
          ],
          news: [
            { id: 'en1', date: '2026-06-14', title: 'Committed to Harbor State', text: 'Easton announces his commitment to the Mariners.' },
            { id: 'en2', date: '2026-07-01', title: 'Joining the Northline family', text: 'Easton signs with Northline Athlete Group.' }
          ],
          sponsors: [], socials: [], merch: ''
        }
      },
      {
        slug: 'dante-marlowe', name: 'Dante Marlowe', first: 'Dante', last: 'Marlowe', nick: 'Deuce',
        sport: 'Football', position: 'Linebacker', pos: 'LB', level: 'College', classYear: '2026',
        school: 'Vale University', location: 'Norfolk, Virginia', next: '',
        status: 'welcomed', visible: true, approved: true, photo: 'nl-helmet',
        bio: 'Linebacker at Vale University out of Ironwood High School in Norfolk, Virginia. A four-star signee in the class of 2026.',
        about: [
          'Dante “Deuce” Marlowe grew up in Norfolk, Virginia, and earned his nickname as a two-way player in Pop Warner. At Ironwood High School he was a sideline-to-sideline linebacker who also lined up at nickel and on every special-teams unit.',
          'He made 112 tackles as a senior, 14 of them for loss, and signed with Vale University in December 2025. He played in all twelve games as a true freshman.'
        ],
        facts: [
          { k: 'Position', v: 'Linebacker, plays nickel', src: '' },
          { k: 'Class', v: '2026', src: '' },
          { k: 'High school', v: 'Ironwood High School, Norfolk, Va.', src: '' },
          { k: 'College', v: 'Vale University', src: '' },
          { k: 'Height / weight', v: '6-2, 228', src: '' },
          { k: 'Number', v: '37', src: '' }
        ],
        stats: [
          { value: '112', label: 'Tackles, senior season', src: '' },
          { value: '14', label: 'Tackles for loss', src: '' },
          { value: '6', label: 'Sacks', src: '' },
          { value: '4★', label: 'Recruiting rating', src: '' }
        ],
        honors: [
          { t: 'All-State first team, 2025', src: '' },
          { t: 'Region Defensive Player of the Year', src: '' },
          { t: 'Four-star prospect, class of 2026', src: '' }
        ],
        milestones: [
          { when: '2022', title: 'Day one', text: 'Starts at Ironwood as a freshman, the first in 15 years to do it at linebacker.', src: '' },
          { when: '2024', title: 'Breakout', text: '87 tackles and his first scholarship offers.', src: '' },
          { when: 'Nov 2025', title: '112 and counting', text: 'Finishes his senior year with 112 tackles and 14 for loss.', src: '' },
          { when: 'Dec 2025', title: 'Signs with Vale', text: 'Makes it official on early signing day.', src: '' },
          { when: '2026', title: 'Joins Northline', text: 'Welcomed to the Northline family.', src: '' }
        ],
        review: ['Confirm the sponsor list before turning on the partners block.'],
        site: {
          enabled: true, layout: 'b', domain: '',
          colors: { accent: '#D7FF1F', ink: '#0B0B0C', paper: '#EFEDE6' },
          hero: { kicker: 'Linebacker · Vale University', headline: 'Deuce', tagline: 'From the 757 to Saturday afternoons.', image: 'nl-dark-walk' },
          storyHeading: '757 to Saturday.',
          videos: [
            { id: 'v1', kind: 'Highlights', title: 'Defensive highlights', url: '', sample: true },
            { id: 'v2', kind: 'Highlights', title: 'Ironwood senior season', url: '', sample: true },
            { id: 'v3', kind: 'Interview', title: 'Signing day', url: '', sample: true },
            { id: 'v4', kind: 'Feature', title: 'From Norfolk to Vale', url: '', sample: true }
          ],
          gallery: [
            { img: 'nl-tunnel', cap: 'Before kickoff' },
            { img: 'nl-fog-pile', cap: 'In the pile' },
            { img: 'nl-helmet', cap: 'Thirty-seven' },
            { img: 'nl-smoke-b', cap: 'Lights' },
            { img: 'nl-scrimmage', cap: 'Reading the line' },
            { img: 'seats', cap: 'Saturdays' }
          ],
          news: [
            { id: 'mn1', date: '2025-12-03', title: 'Signed with Vale', text: 'Dante signs with Vale University on early signing day.' },
            { id: 'mn2', date: '2026-02-01', title: 'Joining the Northline family', text: 'Deuce signs with Northline Athlete Group.' }
          ],
          sponsors: [], socials: [], merch: ''
        }
      }
    ].concat([
      ['sample-wr', 'Sample Wide Receiver', 'Football', 'Wide Receiver', 'WR', 'College'],
      ['sample-rb', 'Sample Running Back', 'Football', 'Running Back', 'RB', 'High School'],
      ['sample-cb', 'Sample Cornerback', 'Football', 'Cornerback', 'CB', 'College'],
      ['sample-pg', 'Sample Point Guard', 'Basketball', 'Point Guard', 'PG', 'High School'],
      ['sample-sprinter', 'Sample Sprinter', 'Track & Field', 'Sprinter', '100M', 'College'],
      ['sample-pitcher', 'Sample Pitcher', 'Baseball', 'Pitcher', 'RHP', 'High School']
    ].map(function (a, i) {
      return {
        slug: a[0], name: a[1], first: 'Sample', last: a[3], nick: '',
        sport: a[2], position: a[3], pos: a[4], level: a[5], classYear: '', school: '', location: '', next: '',
        status: 'sample', visible: true, approved: false, photo: '',
        bio: 'A sample profile, here to show how the directory sorts and filters. Replace it with a real athlete in the dashboard.',
        about: ['This is a sample profile. Nothing here describes a real person.'],
        facts: [{ k: 'Position', v: a[3], src: '' }, { k: 'Level', v: a[5], src: '' }, { k: 'Sport', v: a[2], src: '' }],
        stats: [], honors: [], milestones: [], review: [],
        site: {
          enabled: false, layout: i % 2 ? 'b' : 'a', domain: '',
          colors: { accent: i % 2 ? '#FFD60A' : '#1463FF', ink: '#0B0B0C', paper: '#F3F6FB' },
          hero: { kicker: a[3] + ' · ' + a[5], headline: a[1], tagline: 'Sample site.', image: i % 2 ? 'nl-dark-walk' : 'lights-mist-c' },
          storyHeading: 'Sample story.', videos: [], gallery: [], news: [], sponsors: [], socials: [], merch: ''
        }
      };
    })),


    /* ------------------------------------------------------------ media library */
    media: [
      { key: 'nl-tunnel', label: 'Tunnel, smoke and lights', group: 'Game day' },
      { key: 'nl-silhouette', label: 'Silhouette under the lights', group: 'Game day' },
      { key: 'nl-helmet-raise', label: 'Helmet raised', group: 'Game day' },
      { key: 'nl-smoke-a', label: 'Smoke and spotlight', group: 'Game day' },
      { key: 'nl-smoke-b', label: 'Light rig in smoke', group: 'Game day' },
      { key: 'nl-dark-walk', label: 'Lineman between plays', group: 'Action' },
      { key: 'nl-helmet', label: 'Helmet, number 37', group: 'Action' },
      { key: 'nl-fog-run', label: 'Breakaway in fog', group: 'Action' },
      { key: 'nl-fog-pile', label: 'Pile at the line', group: 'Action' },
      { key: 'nl-scrimmage', label: 'Line of scrimmage, wide', group: 'Action' },
      { key: 'nl-stadium-gold-c', label: 'Stadium at golden hour', group: 'Stadium' },
      { key: 'nl-stadium-gold', label: 'Stadium, black and white', group: 'Stadium' },
      { key: 'lights-mist-c', label: 'Floodlights in mist', group: 'Stadium' },
      { key: 'lights-mist', label: 'Floodlights in mist, black and white', group: 'Stadium' },
      { key: 'field-night-c', label: 'Field at night', group: 'Stadium' },
      { key: 'floodlight-c', label: 'Light tower, blue sky', group: 'Stadium' },
      { key: 'seats', label: 'Empty seats', group: 'Stadium' },
      { key: 'tunnel', label: 'Tunnel', group: 'Stadium' },
      { key: 'hash', label: 'Hash marks', group: 'Field' },
      { key: 'helmets', label: 'Helmets on the fence', group: 'Field' },
      { key: 'cleats', label: 'Sideline', group: 'Field' },
      { key: 'goal-line', label: 'Goal line', group: 'Field' },
      { key: 'mics', label: 'Microphones', group: 'Media' },
      { key: 'chalk-talk', label: 'Chalk talk, 1970s', group: 'Media' }
    ],

    /* ------------------------------------------------------------ dashboard sample records (all invented) */
    inquiries: [
      { id: 'q1', type: 'brand', status: 'new', daysAgo: 0, name: 'Avery Lindqvist', org: 'Sample Apparel Co.', email: 'avery@sample-apparel.example', athletes: ['Open to recommendations'], campaign: 'Social content', timeline: 'Within 3 months', message: 'We are planning a back-to-school campaign and would like to feature two football athletes in short-form video. Sample inquiry.', sample: true },
      { id: 'q2', type: 'application', status: 'new', daysAgo: 1, name: 'Sample Applicant', org: '', email: 'family@sample-mail.example', sport: 'Football', position: 'Safety', level: 'High School', gradYear: '2028', school: 'Sample High School', location: 'Sample City, PA', minor: true, guardian: 'Parent or guardian (sample)', guardianEmail: 'guardian@sample-mail.example', links: '', message: 'Two-year starter looking for guidance on recruiting and NIL. Sample application.', sample: true },
      { id: 'q3', type: 'brand', status: 'review', daysAgo: 3, name: 'Rohan Castellanos', org: 'Sample Hydration Brand', email: 'rohan@sample-hydration.example', athletes: ['Sample Wide Receiver'], campaign: 'Appearance or event', timeline: 'This month', message: 'Interested in an athlete appearance at a regional retail launch. Sample inquiry.', sample: true },
      { id: 'q4', type: 'message', status: 'new', daysAgo: 4, name: 'Imani Okafor', org: 'Sample Youth Football League', email: 'imani@sample-league.example', message: 'Would Northline be open to speaking with our coaches about NIL basics for families? Sample message.', sample: true },
      { id: 'q5', type: 'application', status: 'contacted', daysAgo: 6, name: 'Sample Applicant', org: '', email: 'athlete@sample-mail.example', sport: 'Basketball', position: 'Guard', level: 'College', gradYear: '2027', school: 'Sample University', location: 'Sample City, NJ', minor: false, guardian: '', guardianEmail: '', links: '', message: 'Sophomore guard entering the portal window and looking for representation. Sample application.', sample: true },
      { id: 'q6', type: 'brand', status: 'contacted', daysAgo: 9, name: 'Mirela Antonescu', org: 'Sample Auto Group', email: 'mirela@sample-auto.example', athletes: ['Sample Cornerback', 'Sample Running Back'], campaign: 'Local market campaign', timeline: 'Within 3 months', message: 'Regional dealership group exploring a local athlete ambassador program. Sample inquiry.', sample: true },
      { id: 'q7', type: 'message', status: 'closed', daysAgo: 14, name: 'Teodor Blackwood', org: 'Sample Media Outlet', email: 'teodor@sample-media.example', message: 'Requesting an interview with the founder about the agency launch. Sample message.', sample: true },
      { id: 'q8', type: 'application', status: 'review', daysAgo: 2, name: 'Sample Applicant', org: '', email: 'parent@sample-mail.example', sport: 'Football', position: 'Running Back', level: 'High School', gradYear: '2027', school: 'Sample Prep', location: 'Sample City, VA', minor: true, guardian: 'Parent or guardian (sample)', guardianEmail: 'parent@sample-mail.example', links: '', message: 'Junior running back with several offers. Family would like to understand the process. Sample application.', sample: true }
    ],
    opportunities: [
      { id: 'o1', title: 'Back-to-school short-form video', brand: 'Sample Apparel Co.', stage: 'Proposal', athletes: ['sample-wr', 'sample-cb'], dueIn: 12, history: [{ daysAgo: 5, text: 'Inquiry received through the Partner form.' }, { daysAgo: 3, text: 'Intro call held. Two athletes suggested.' }, { daysAgo: 1, text: 'Concept outline sent to the brand.' }], sample: true },
      { id: 'o2', title: 'Retail launch appearance', brand: 'Sample Hydration Brand', stage: 'In discussion', athletes: ['sample-wr'], dueIn: 5, history: [{ daysAgo: 3, text: 'Inquiry received through the Partner form.' }, { daysAgo: 2, text: 'Availability requested from the athlete’s family.' }], sample: true },
      { id: 'o3', title: 'Local ambassador program', brand: 'Sample Auto Group', stage: 'Lead', athletes: ['sample-rb'], dueIn: 30, history: [{ daysAgo: 9, text: 'Inquiry received through the Partner form.' }], sample: true },
      { id: 'o4', title: 'Youth camp weekend', brand: 'Sample Youth Football League', stage: 'Confirmed', athletes: ['sample-rb', 'sample-cb'], dueIn: 45, history: [{ daysAgo: 20, text: 'Request received.' }, { daysAgo: 12, text: 'School compliance office notified.' }, { daysAgo: 6, text: 'Date confirmed.' }], sample: true }
    ],
    subscribers: [],
    analytics: {
      note: 'Sample numbers. Real figures appear once the sites are live.',
      days: 14,
      sites: {
        agency: { label: 'Agency site', visits: [212, 248, 231, 305, 290, 344, 402, 371, 390, 455, 438, 512, 498, 561] },
        'easton-reyes': { label: 'Easton Reyes', visits: [64, 71, 58, 90, 120, 133, 127, 150, 162, 158, 190, 204, 199, 231] },
        'dante-marlowe': { label: 'Dante Marlowe', visits: [41, 38, 55, 62, 60, 77, 91, 85, 102, 96, 118, 131, 127, 140] }
      },
      top: [['Homepage', 38], ['Easton Reyes site', 21], ['Athletes', 14], ['Dante Marlowe site', 12], ['Partner with Northline', 9], ['Join', 6]]
    },
    activity: [
      { daysAgo: 0, text: 'Brand inquiry received from Sample Apparel Co.' },
      { daysAgo: 1, text: 'Athlete application received (Football, Safety).' },
      { daysAgo: 2, text: 'Easton Reyes: news item “Committed to Harbor State” published.' },
      { daysAgo: 3, text: 'Dante Marlowe: hero image updated.' },
      { daysAgo: 5, text: 'Homepage: featured athletes reordered.' }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SEED;
  else root.T5_SEED = SEED;
})(typeof window !== 'undefined' ? window : this);

