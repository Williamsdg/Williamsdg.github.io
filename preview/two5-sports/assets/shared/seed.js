/* TWO5 Sports concept: seed content.
 *
 * One file feeds the agency site, both player sites and the demo dashboard.
 * The build reads it in Node; the browser reads it as window.T5_SEED.
 *
 * Where the facts come from:
 *   - TWO5 Sports copy, services and the founder quote: two5sports.com (About, Services, Contact), read 2026-12-07.
 *   - LeSean McCoy career facts: the brief's verified list, two5sports.com/about-1 and his Wikipedia entry.
 *   - Ethan Royal: NC Football News (June 26, 2026), The Sampson Independent (July 6, 2026), ESPN recruiting profile.
 *   - Markel Dabney: Detroit Free Press via Yahoo Sports (June 27, 2025); signing from a Maize n Brew headline.
 * Anything marked status:'sample' or sample:true is invented demo data and is labelled as such on screen.
 * Bump `v` whenever this shape changes, so saved demo edits in a visitor's browser are discarded.
 */
(function (root) {
  var SRC = {
    two5: { name: 'two5sports.com', url: 'https://www.two5sports.com/about-1' },
    ncfn: { name: 'NC Football News, June 26, 2026', url: 'https://ncfootballnews.com/nc-recruiting-buzz-ethan-royal-hough-commitments-june-26/' },
    sampson: { name: 'The Sampson Independent, July 6, 2026', url: 'https://www.clintonnc.com/sports/140675/clinton-native-chooses-to-join-the-herd' },
    espn: { name: 'ESPN recruiting profile', url: 'https://www.espn.com/college-sports/football/recruiting/player/_/id/268473/ethan-royal' },
    freep: { name: 'Detroit Free Press, June 27, 2025', url: 'https://sports.yahoo.com/article/michigan-football-adds-three-star-235257956.html' },
    mnb: { name: 'Maize n Brew, National Signing Day report', url: 'https://www.maizenbrew.com/michigan-football-recruiting/99614/national-signing-day-michigan-football-recruiting-markel-dabney-signs-brian-jean-mary' },
    brief: { name: 'TWO5 Sports public welcome, 2026 (to be confirmed by the agency)', url: '' }
  };

  var SEED = {
    v: 4,
    sources: SRC,

    /* ------------------------------------------------------------ agency */
    agency: {
      name: 'TWO5 Sports',
      email: 'info@two5sports.com',
      socials: [
        { label: 'Instagram', url: 'https://www.instagram.com/two5sports/' },
        { label: 'X', url: 'https://x.com/CutonDime25', who: 'LeSean McCoy' }
      ],
      hero: {
        kicker: 'NIL + athlete management',
        line1: 'Built by experience.',
        line2: 'Powered by legacy.',
        sub: 'Athlete development, representation, and brand growth guided by championship-level experience.'
      },
      philosophy: {
        statement: 'A family, not a business.',
        body: 'TWO5 Sports is athlete-led. No sub-agents, no middle-men: you deal with someone who has lived the life, and you get the level of management usually reserved for the pros.',
        pillars: [
          { h: 'Empowerment', t: 'Making sure the next generation understands their value beyond the field.' },
          { h: 'Legacy', t: 'Moving from being the talent to being the architect of a sports career.' },
          { h: 'Advocacy', t: 'The real-talk mentorship that only a veteran champion can offer.' }
        ]
      },
      quote: {
        text: 'You can’t fake 12 years of locker room experience. I’ve seen the highs and the lows, and seeing how kids are being navigated through NIL today made me realize they need an advocate who’s been there. TWO5 SPORTS was born out of a sense of duty to give back to the game that shaped me. We treat our athletes like family, because while the industry is a business, the bond between players is forever. It’s time athletes had a seat at the table with one of their own.',
        short: 'It’s time athletes had a seat at the table with one of their own.',
        by: 'LeSean “Shady” McCoy',
        role: 'Founder, TWO5 Sports',
        src: 'two5'
      },
      beyond: {
        heading: 'Beyond the game',
        on: {
          label: 'On the field',
          items: [
            { h: 'A professional standard', t: 'Advice on health, training and recovery during the season, from someone who kept that standard for twelve NFL seasons.' },
            { h: 'Locker room IQ', t: 'How to handle team dynamics, coaching relationships and high-pressure rooms.' },
            { h: 'The next level', t: 'What changes when you go from being the man on campus to a rookie in a professional building.' }
          ]
        },
        off: {
          label: 'Off the field',
          items: [
            { h: 'Your name, handled right', t: 'NIL and brand opportunities scouted beyond the local deal.' },
            { h: 'Camera ready', t: 'Media training and professional content, with access to LeSean’s media world.' },
            { h: 'Money and life', t: 'Workshops on sudden wealth and sudden fame, before either one arrives.' }
          ]
        }
      },
      partners: {
        heading: 'Put your brand next to the next generation.',
        body: 'TWO5 connects companies with athletes whose stories fit the campaign. Tell us what you are building and who you want to reach. Every inquiry goes straight to the agency.',
        types: ['Social content', 'Appearance or event', 'Product seeding', 'Camp or clinic', 'Local market campaign', 'National campaign', 'Something else']
      },
      join: {
        heading: 'Join the family.',
        body: 'We are open to hearing your story. Tell us who you are and where you play, and someone from TWO5 will reach out.'
      },
      contact: {
        heading: 'Get in touch',
        body: 'We are open to hearing your story and helping any young athlete in need of professional support. Send a note and someone from our team will reach out.'
      },
      featured: ['ethan-royal', 'markel-dabney'],

      services: [
        {
          id: 'blueprint', n: '01', title: 'Pro-Ready Blueprint', short: 'Mentorship', art: 'play',
          lede: 'A professional standard, taught by someone who kept one for twelve NFL seasons.',
          points: [
            { h: 'Veteran mentorship', t: 'Direct access to LeSean’s personal experience with high-pressure locker rooms and championship cultures.' },
            { h: 'Performance optimization', t: 'Strategic advice on maintaining a professional standard of health, training and recovery during the season.' }
          ]
        },
        {
          id: 'media', n: '02', title: 'Media Training & Athlete Content', short: 'Media', art: 'wave',
          lede: 'Learn the camera from someone who works in front of one.',
          points: [
            { h: 'Content collaboration', t: 'Opportunities for athletes to appear on, or be featured alongside, LeSean’s content channels.' },
            { h: 'Production quality', t: 'Professional-grade videography and editing, for the hype reels and brand lookbooks that sponsors look for.' }
          ]
        },
        {
          id: 'direct', n: '03', title: 'Direct Communication', short: 'Access', art: 'line',
          lede: 'No sub-agents. No middle-men.',
          points: [
            { h: 'One line', t: 'You deal with someone who has lived the life. A seat at the table with someone who has been in your cleats.' },
            { h: 'Family first', t: 'TWO5 is a family, not a business: the elite management usually reserved for the pros, tailored for the high school athlete.' }
          ]
        },
        {
          id: 'endorsements', n: '04', title: 'Endorsements & Brand Opportunities', short: 'Brands', art: 'grid',
          lede: 'Bigger than the local deal.',
          points: [
            { h: 'National endorsement scouting', t: 'A focus on major national apparel, beverage and tech partnerships, as well as the right local ones.' },
            { h: 'Event access', t: 'Bringing NIL athletes into the room at high-profile events such as Super Bowl week and the Pro Bowl, where introductions happen in person.' }
          ]
        },
        {
          id: 'nil', n: '05', title: 'NIL & Transfer-Portal Strategy', short: 'Strategy', art: 'map',
          lede: 'Treat the portal window the way a pro treats free agency.',
          points: [
            { h: 'Market value dossier', t: 'Before an athlete enters the portal, TWO5 prepares a valuation report: a picture of their NIL floor and ceiling in specific markets.' },
            { h: 'Negotiation with context', t: 'If an athlete is staying put, knowing current market rates supports the conversation with their collective.' }
          ]
        },
        {
          id: 'life', n: '06', title: 'Financial & Life Planning', short: 'Life', art: 'ledger',
          lede: 'Ready for the money and the attention before they show up.',
          points: [
            { h: 'Rookie Transition Program', t: 'Workshops led by LeSean on managing the sudden wealth and sudden fame that come with NIL and the jump to the pros.' },
            { h: 'Locker room etiquette', t: 'Mentorship on team dynamics, coaching relationships, and the move from being the man in college to a professional rookie.' }
          ]
        }
      ],

      /* Video slots. url is empty on purpose: no footage is rights-cleared yet. Paste a YouTube or Vimeo link in the dashboard to fill one. */
      media: [
        { id: 'm1', kind: 'Feature', title: 'Shady on why he started TWO5', dur: '', poster: 'shady-smile', url: '', sample: true },
        { id: 'm2', kind: 'Interview', title: 'A seat at the table: the mentorship conversation', dur: '', poster: 'chalk-talk', url: '', sample: true },
        { id: 'm3', kind: 'Athlete', title: 'Welcome to the family: Ethan Royal', dur: '', poster: 'lights-mist', url: '', sample: true },
        { id: 'm4', kind: 'Athlete', title: 'Welcome to the family: Markel “Kel” Dabney', dur: '', poster: 'scrimmage', url: '', sample: true }
      ],

      news: [
        { id: 'n1', date: '2026', title: 'Welcome to the family: Ethan Royal', text: 'TWO5 Sports welcomes quarterback Ethan Royal of Hough High School, a Marshall commit in the class of 2027.', athlete: 'ethan-royal', sample: true },
        { id: 'n2', date: '2026', title: 'Welcome to the family: Markel “Kel” Dabney', text: 'TWO5 Sports welcomes Michigan linebacker Markel Dabney, out of Huguenot High School in Richmond, Virginia.', athlete: 'markel-dabney', sample: true },
        { id: 'n3', date: '2026', title: 'Inside the Rookie Transition Program', text: 'A look at the workshops LeSean leads on money, attention and the first year as a professional.', athlete: '', sample: true }
      ],

      /* None published. TWO5's live site has an empty testimonial slider, and this concept does not invent quotes. */
      testimonials: []
    },

    /* ------------------------------------------------------------ founder */
    founder: {
      name: 'LeSean McCoy', nick: 'Shady', number: '25',
      intro: 'From the snow-covered fields of Philadelphia to the Super Bowl stage, LeSean “Shady” McCoy defined an era of NFL football. Over a twelve-season career he became known for cut-on-a-dime agility and a highlight-reel running style.',
      achievements: [
        { big: '2×', label: 'Super Bowl champion', note: 'LIV with Kansas City, LV with Tampa Bay' },
        { big: '6×', label: 'Pro Bowler', note: '' },
        { big: '6,792', label: 'Rushing yards as an Eagle', note: 'Philadelphia’s all-time leading rusher' },
        { big: '2010s', label: 'NFL All-Decade Team', note: '' },
        { big: '2024', label: 'Eagles Hall of Fame', note: '' }
      ],
      counters: [
        { to: 2, suffix: '×', label: 'Super Bowl champion' },
        { to: 6, suffix: '×', label: 'Pro Bowler' },
        { to: 6792, suffix: '', label: 'Rushing yards as an Eagle, the franchise record' },
        { to: 12, suffix: '', label: 'NFL seasons' }
      ],
      timeline: [
        { year: '1988', title: 'Harrisburg, Pennsylvania', text: 'Born July 12. He goes on to star at Bishop McDevitt High School.', img: '' },
        { year: '2007', title: 'Pittsburgh', text: 'More than 1,300 rushing yards and 14 touchdowns in his first college season. In 2008 he is named a second-team All-American.', img: '' },
        { year: '2009', title: 'Drafted by Philadelphia', text: 'The Eagles select him in the second round of the NFL Draft.', img: 'shady-camp-2009', cap: 'Eagles training camp, 2009' },
        { year: '2011', title: 'First-team All-Pro', text: 'Leads the NFL with 17 rushing touchdowns.', img: 'shady-hero', cap: 'Philadelphia, 2012' },
        { year: '2013', title: 'The rushing title', text: 'Leads the league with 1,607 yards, breaking an Eagles single-season record that had stood for 34 years.', img: 'shady-probowl', cap: 'Pro Bowl, January 2014' },
        { year: '2014', title: 'Eagles’ all-time leading rusher', text: 'Passes Wilbert Montgomery and finishes his Philadelphia years with 6,792 rushing yards.', img: 'shady-eagles', cap: 'Philadelphia, December 2014' },
        { year: '2015', title: 'Buffalo', text: 'Three Pro Bowls in his first three seasons with the Bills, and a part in ending a 17-year playoff drought.', img: 'shady-cut', cap: 'Buffalo, December 2015' },
        { year: '2019', title: 'Super Bowl LIV', text: 'A champion with the Kansas City Chiefs.', img: '' },
        { year: '2020', title: 'Super Bowl LV', text: 'A second straight ring, this time with the Tampa Bay Buccaneers. He is also named to the NFL 2010s All-Decade Team.', img: '' },
        { year: '2021', title: 'Retires an Eagle', text: 'He closes his playing career where it began, then moves into sports media.', img: '' },
        { year: '2024', title: 'Eagles Hall of Fame', text: 'Philadelphia inducts its all-time leading rusher.', img: '' },
        { year: 'Now', title: 'TWO5 Sports', text: 'From the talent to the architect: an agency built to give athletes an advocate who has been there.', img: 'shady-portrait', cap: 'LeSean McCoy' }
      ],
      informs: [
        { h: 'Twelve seasons in the locker room', t: 'becomes mentorship on standards, pressure and how a professional building really works.' },
        { h: 'A second career in sports media', t: 'becomes media training and content made alongside someone who does it on air.' },
        { h: 'Life after the last snap', t: 'becomes honest planning for money, attention and what comes next.' }
      ]
    },

    /* ------------------------------------------------------------ athletes */
    athletes: [
      {
        slug: 'ethan-royal', name: 'Ethan Royal', first: 'Ethan', last: 'Royal', nick: '',
        sport: 'Football', position: 'Quarterback', pos: 'QB', level: 'High School', classYear: '2027',
        school: 'Hough High School', location: 'Cornelius, North Carolina', next: 'Marshall',
        status: 'welcomed', visible: true, approved: false, photo: '',
        bio: 'Dual-threat quarterback at Hough High School in Cornelius, North Carolina, and a Marshall commit in the class of 2027.',
        about: [
          'Ethan Royal plays quarterback for Hough High School in Cornelius, North Carolina. In 2025 he led Hough to a 14-0 season and the first 8A state championship in NCHSAA history, and was named MVP of the title game.',
          'More than 30 Division I programs offered. On June 25, 2026 he committed to Marshall, where he is set to take the field in the fall of 2027.'
        ],
        facts: [
          { k: 'Position', v: 'Quarterback, dual-threat', src: 'espn' },
          { k: 'Class', v: '2027', src: 'espn' },
          { k: 'High school', v: 'Hough High School, Cornelius, N.C.', src: 'ncfn' },
          { k: 'College', v: 'Marshall, committed June 25, 2026', src: 'ncfn' },
          { k: 'Offers', v: 'More than 30 Division I programs', src: 'sampson' }
        ],
        stats: [
          { value: '14-0', label: 'Hough’s record in 2025', src: 'ncfn' },
          { value: '2,272', label: 'Passing yards, junior season', src: 'ncfn' },
          { value: '29', label: 'Passing touchdowns', src: 'ncfn' },
          { value: '721', label: 'Rushing yards', src: 'ncfn' },
          { value: '14', label: 'Rushing touchdowns', src: 'ncfn' }
        ],
        honors: [
          { t: 'NCHSAA 8A state champion, 2025', src: 'ncfn' },
          { t: 'MVP of the 8A state championship game', src: 'ncfn' },
          { t: 'Conference Player of the Year', src: 'ncfn' }
        ],
        milestones: [
          { when: '2024', title: 'Sophomore season', text: '381 passing yards and six touchdowns at Hough.', src: 'ncfn' },
          { when: '2025', title: 'Fourteen and zero', text: '2,272 passing yards and 29 touchdowns, plus 721 yards and 14 scores on the ground.', src: 'ncfn' },
          { when: '2025', title: 'State champions', text: 'Hough wins the first 8A state championship in NCHSAA history. Royal is named MVP of the game.', src: 'ncfn' },
          { when: '2026', title: 'Thirty-plus offers', text: 'More than 30 Division I programs extend scholarship offers.', src: 'sampson' },
          { when: 'June 25, 2026', title: 'Commits to Marshall', text: 'He chooses the Thundering Herd.', src: 'ncfn' },
          { when: '2026', title: 'Welcomed by TWO5 Sports', text: 'Joins the TWO5 family.', src: 'brief' },
          { when: 'Fall 2027', title: 'Huntington', text: 'Set to take the field at Marshall.', src: 'sampson' }
        ],
        /* Height and weight are left out on purpose: sources disagree (6-0, 205 and 6-1, 190). */
        review: ['Height and weight: sources disagree (6-0, 205 in one report; 6-1, 190 in another). Left off the site until TWO5 confirms.', 'Jersey number is not in any public source checked. Add it once confirmed.', 'Photography: none is rights-cleared yet. The site uses labelled placeholders.'],
        site: {
          enabled: true, layout: 'a', domain: '',
          colors: { accent: '#1463FF', ink: '#04060B', paper: '#F3F6FB' },
          hero: { kicker: 'Quarterback · Class of 2027', headline: 'Ethan Royal', tagline: 'Dual-threat quarterback. State champion. Marshall commit.', image: 'lights-mist-c' },
          storyHeading: 'Fourteen wins. Zero losses. One first.',
          videos: [
            { id: 'v1', kind: 'Highlights', title: '2025 season highlights', url: '', sample: true },
            { id: 'v2', kind: 'Game film', title: 'The 8A state championship', url: '', sample: true },
            { id: 'v3', kind: 'Feature', title: 'Commitment day', url: '', sample: true }
          ],
          gallery: [
            { img: 'lights-mist-c', cap: 'Friday night' },
            { img: 'hash', cap: 'Between the hashes' },
            { img: 'helmets', cap: 'Practice' },
            { img: 'field-night-c', cap: 'Under the lights' },
            { img: 'cleats', cap: 'Sideline' },
            { img: 'floodlight-c', cap: 'Game day' }
          ],
          news: [
            { id: 'en1', date: '2026-06-25', title: 'Committed to Marshall', text: 'Ethan announces his commitment to the Thundering Herd.' },
            { id: 'en2', date: '2026', title: 'Joining the TWO5 Sports family', text: 'Ethan is welcomed by TWO5 Sports.' }
          ],
          sponsors: [], socials: [], merch: ''
        }
      },
      {
        slug: 'markel-dabney', name: 'Markel Dabney', first: 'Markel', last: 'Dabney', nick: 'Kel',
        sport: 'Football', position: 'Linebacker', pos: 'LB', level: 'College', classYear: '2026',
        school: 'Michigan', location: 'Richmond, Virginia', next: '',
        status: 'welcomed', visible: true, approved: false, photo: '',
        bio: 'Michigan linebacker out of Huguenot High School in Richmond, Virginia. Signed in the class of 2026.',
        about: [
          'Markel “Kel” Dabney is a linebacker from Huguenot High School in Richmond, Virginia. He was recruited as a hybrid: a linebacker who can also play nickel.',
          'He first committed to SMU in May 2025, took an official visit to Ann Arbor in June, and on June 27, 2025 announced he was headed to Michigan. His post that day said it in four letters: VA to AA.'
        ],
        facts: [
          { k: 'Position', v: 'Linebacker, hybrid nickel', src: 'freep' },
          { k: 'Class', v: '2026', src: 'freep' },
          { k: 'High school', v: 'Huguenot High School, Richmond, Va.', src: 'freep' },
          { k: 'College', v: 'Michigan', src: 'freep' },
          { k: 'Listed', v: '6-1, 205 (June 2025)', src: 'freep' },
          { k: 'Rated', v: 'Three stars, No. 20 in Virginia (247Sports composite, June 2025)', src: 'freep' }
        ],
        stats: [
          { value: '6-1', label: 'Listed height, June 2025', src: 'freep' },
          { value: '205', label: 'Listed weight, June 2025', src: 'freep' },
          { value: '3★', label: '247Sports composite', src: 'freep' },
          { value: 'No. 20', label: 'In Virginia, class of 2026', src: 'freep' }
        ],
        honors: [
          { t: 'Three-star prospect, class of 2026', src: 'freep' },
          { t: 'No. 20 player in Virginia (247Sports composite, June 2025)', src: 'freep' }
        ],
        milestones: [
          { when: 'May 13, 2025', title: 'Commits to SMU', text: 'Pledges as a hybrid linebacker and potential nickel back.', src: 'freep' },
          { when: 'June 13, 2025', title: 'Official visit to Ann Arbor', text: 'A weekend at Michigan.', src: 'freep' },
          { when: 'June 27, 2025', title: 'VA to AA', text: 'Flips his commitment to Michigan.', src: 'freep' },
          { when: 'Signing Day', title: 'Signs with Michigan', text: 'Makes it official with the Wolverines.', src: 'mnb' },
          { when: '2026', title: 'Welcomed by TWO5 Sports', text: 'Joins the TWO5 family.', src: 'brief' }
        ],
        review: ['The nickname “Kel” comes from the concept brief. Confirm it is how he wants to be billed.', 'Jersey number is not in any public source checked. Add it once confirmed.', 'Photography and Michigan marks: none are rights-cleared. The site uses labelled placeholders and no school logos.'],
        site: {
          enabled: true, layout: 'b', domain: '',
          colors: { accent: '#FFD60A', ink: '#0B0B0C', paper: '#EFEDE6' },
          hero: { kicker: 'Linebacker · Michigan', headline: 'Kel', tagline: 'From Richmond, Virginia to Ann Arbor.', image: 'scrimmage' },
          storyHeading: 'VA to AA.',
          videos: [
            { id: 'v1', kind: 'Highlights', title: 'Defensive highlights', url: '', sample: true },
            { id: 'v2', kind: 'Highlights', title: 'Huguenot senior season', url: '', sample: true },
            { id: 'v3', kind: 'Interview', title: 'Signing Day', url: '', sample: true },
            { id: 'v4', kind: 'Feature', title: 'From Richmond to Ann Arbor', url: '', sample: true }
          ],
          gallery: [
            { img: 'scrimmage', cap: 'Across the line' },
            { img: 'goal-line', cap: 'Goal line' },
            { img: 'overhead', cap: 'All-22' },
            { img: 'tackle', cap: 'Pursuit' },
            { img: 'cleats', cap: 'Sideline' },
            { img: 'seats', cap: 'Saturdays' }
          ],
          news: [
            { id: 'mn1', date: '2025-06-27', title: 'VA to AA', text: 'Markel announces his commitment to Michigan.' },
            { id: 'mn2', date: '2026', title: 'Joining the TWO5 Sports family', text: 'Kel is welcomed by TWO5 Sports.' }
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
          hero: { kicker: a[3] + ' · ' + a[5], headline: a[1], tagline: 'Sample site.', image: i % 2 ? 'scrimmage' : 'lights-mist-c' },
          storyHeading: 'Sample story.', videos: [], gallery: [], news: [], sponsors: [], socials: [], merch: ''
        }
      };
    })),

    /* ------------------------------------------------------------ media library */
    media: [
      { key: 'lights-mist-c', label: 'Floodlights in mist', group: 'Stadium' },
      { key: 'lights-mist', label: 'Floodlights in mist, black and white', group: 'Stadium' },
      { key: 'field-night-c', label: 'Field at night', group: 'Stadium' },
      { key: 'field-night', label: 'Field at night, black and white', group: 'Stadium' },
      { key: 'floodlight-c', label: 'Light tower, blue sky', group: 'Stadium' },
      { key: 'floodlight', label: 'Light tower, black and white', group: 'Stadium' },
      { key: 'seats', label: 'Empty seats', group: 'Stadium' },
      { key: 'tunnel', label: 'Tunnel', group: 'Stadium' },
      { key: 'hash', label: 'Hash marks', group: 'Field' },
      { key: 'hash-c', label: 'Hash marks, colour', group: 'Field' },
      { key: 'helmets', label: 'Helmets on the fence', group: 'Field' },
      { key: 'cleats', label: 'Sideline', group: 'Field' },
      { key: 'scrimmage', label: 'Line of scrimmage', group: 'Action' },
      { key: 'goal-line', label: 'Goal line', group: 'Action' },
      { key: 'tackle', label: 'Pursuit', group: 'Action' },
      { key: 'overhead', label: 'Overhead, 1970s', group: 'Action' },
      { key: 'back-two', label: 'Facing the stadium', group: 'Action' },
      { key: 'qb-dusk', label: 'Drop back at dusk', group: 'Action' },
      { key: 'mics', label: 'Microphones', group: 'Media' },
      { key: 'chalk-talk', label: 'Chalk talk, 1970s', group: 'Media' }
    ],

    /* ------------------------------------------------------------ dashboard sample records (all invented) */
    inquiries: [
      { id: 'q1', type: 'brand', status: 'new', daysAgo: 0, name: 'Avery Lindqvist', org: 'Sample Apparel Co.', email: 'avery@sample-apparel.example', athletes: ['Open to recommendations'], campaign: 'Social content', timeline: 'Within 3 months', message: 'We are planning a back-to-school campaign and would like to feature two football athletes in short-form video. Sample inquiry.', sample: true },
      { id: 'q2', type: 'application', status: 'new', daysAgo: 1, name: 'Sample Applicant', org: '', email: 'family@sample-mail.example', sport: 'Football', position: 'Safety', level: 'High School', gradYear: '2028', school: 'Sample High School', location: 'Sample City, PA', minor: true, guardian: 'Parent or guardian (sample)', guardianEmail: 'guardian@sample-mail.example', links: '', message: 'Two-year starter looking for guidance on recruiting and NIL. Sample application.', sample: true },
      { id: 'q3', type: 'brand', status: 'review', daysAgo: 3, name: 'Rohan Castellanos', org: 'Sample Hydration Brand', email: 'rohan@sample-hydration.example', athletes: ['Sample Wide Receiver'], campaign: 'Appearance or event', timeline: 'This month', message: 'Interested in an athlete appearance at a regional retail launch. Sample inquiry.', sample: true },
      { id: 'q4', type: 'message', status: 'new', daysAgo: 4, name: 'Imani Okafor', org: 'Sample Youth Football League', email: 'imani@sample-league.example', message: 'Would TWO5 be open to speaking with our coaches about NIL basics for families? Sample message.', sample: true },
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
        'ethan-royal': { label: 'Ethan Royal', visits: [64, 71, 58, 90, 120, 133, 127, 150, 162, 158, 190, 204, 199, 231] },
        'markel-dabney': { label: 'Markel Dabney', visits: [41, 38, 55, 62, 60, 77, 91, 85, 102, 96, 118, 131, 127, 140] }
      },
      top: [['Homepage', 38], ['Ethan Royal site', 21], ['Athletes', 14], ['Markel Dabney site', 12], ['Partner with TWO5', 9], ['Join', 6]]
    },
    activity: [
      { daysAgo: 0, text: 'Brand inquiry received from Sample Apparel Co.' },
      { daysAgo: 1, text: 'Athlete application received (Football, Safety).' },
      { daysAgo: 2, text: 'Ethan Royal: news item “Committed to Marshall” published.' },
      { daysAgo: 3, text: 'Markel Dabney: hero image updated.' },
      { daysAgo: 5, text: 'Homepage: featured athletes reordered.' }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SEED;
  else root.T5_SEED = SEED;
})(typeof window !== 'undefined' ? window : this);
