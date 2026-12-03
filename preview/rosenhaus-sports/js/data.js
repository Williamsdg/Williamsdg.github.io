/* RSR concept — demo data + local store.
   Everything the admin demo can change lives here and is saved in this browser only
   (localStorage). No server, no accounts, nothing is sent anywhere. */
(function () {
  var KEY = 'rsr:v1';

  var DEFAULTS = {
    site: {
      heroLine1: 'The business',
      heroLine2: 'of winning.',
      heroMotto: 'Determination. Hard Work. Loyalty. Results.',
      announcement: '',
      nilHeadline: 'A career is bigger than a contract.',
      nilBody: 'RSR’s marketing division works on the earnings that happen away from the field. This concept gives that work its own stage: what the agency does for a client’s name, and a direct line for brands that want to work with one.'
    },
    athletes: [
      { id: 'a1', name: 'Teo Marchetti-Banks', sport: 'football', position: 'Wide receiver', level: 'Professional', img: 'back2', pos: '55% 35%', published: true,
        bio: 'Sample profile. This paragraph is where a client’s story goes: where he is from, how he plays, and what he cares about away from the game. RSR supplies the words and approves every line before it is published.',
        career: [['Year 1', 'Sample entry: drafted or signed, and by whom.'], ['Year 3', 'Sample entry: a contract milestone negotiated by RSR.'], ['Today', 'Sample entry: current team and role.']],
        clips: ['Sample clip: season highlights', 'Sample clip: mic’d up', 'Sample clip: community day'], social: ['Instagram', 'X', 'TikTok'] },
      { id: 'a2', name: 'Dashiell Okoro', sport: 'football', position: 'Edge rusher', level: 'Professional', img: 'dive', pos: '40% 40%', published: true,
        bio: 'Sample profile. Use this space for a short, direct biography. Two or three sentences read best on a phone.',
        career: [['Year 1', 'Sample entry: rookie season.'], ['Year 4', 'Sample entry: contract extension.']],
        clips: ['Sample clip: pass-rush reel', 'Sample clip: press conference'], social: ['Instagram', 'X'] },
      { id: 'a3', name: 'Rennick Hale', sport: 'football', position: 'Quarterback', level: 'Draft prospect', img: 'dusk-qb', pos: '18% 30%', published: true,
        bio: 'Sample profile. For a draft prospect this page can carry measurables, all-star game invitations and pro day dates as RSR confirms them.',
        career: [['College', 'Sample entry: school and seasons played.'], ['Pre-draft', 'Sample entry: all-star game and pro day schedule.']],
        clips: ['Sample clip: pro day throws', 'Sample clip: interview'], social: ['Instagram', 'YouTube'] },
      { id: 'a4', name: 'Kofi Brannagh', sport: 'football', position: 'Running back', level: 'College (NIL)', img: 'blur38', pos: '78% 30%', published: true,
        bio: 'Sample profile. A college client’s page can point to his own NIL website, where brands see partnership options and send inquiries.',
        career: [['Season 1', 'Sample entry: first season on campus.'], ['Season 2', 'Sample entry: honors and role.']],
        clips: ['Sample clip: game highlights', 'Sample clip: brand shoot'], social: ['Instagram', 'TikTok'] },
      { id: 'a5', name: 'Ignacio Verdejo', sport: 'baseball', position: 'Right-handed pitcher', level: 'Professional', img: 'pitcher', pos: '50% 50%', published: true,
        bio: 'Sample profile. Baseball clients get the same layout with their own career lines: organization, level, and the milestones RSR wants on record.',
        career: [['Signed', 'Sample entry: signing year and organization.'], ['Debut', 'Sample entry: first appearance at the top level.']],
        clips: ['Sample clip: strikeout reel', 'Sample clip: bullpen session'], social: ['Instagram', 'X'] },
      { id: 'a6', name: 'Whit Lanaghan', sport: 'baseball', position: 'Shortstop', level: 'Professional', img: 'ball', pos: '50% 50%', published: true,
        bio: 'Sample profile. Replace this with the client’s biography and approved photography.',
        career: [['Drafted', 'Sample entry: round and club.'], ['Today', 'Sample entry: current club.']],
        clips: ['Sample clip: defensive plays'], social: ['Instagram'] },
      { id: 'a7', name: 'Aldous Penhallow', sport: 'coaching', position: 'Head coach', level: 'Collegiate', img: 'chalk', pos: '70% 40%', published: true,
        bio: 'Sample profile. Coaches and executives can have a quieter page: career stops, record, and a contact route for speaking and media requests.',
        career: [['First post', 'Sample entry: first coordinator role.'], ['Current', 'Sample entry: current program.']],
        clips: ['Sample clip: press conference'], social: ['X'] },
      { id: 'a8', name: 'Marisol Trevanion', sport: 'coaching', position: 'Front-office executive', level: 'Professional', img: 'huddle-sky', pos: '60% 70%', published: false,
        bio: 'Sample profile, currently hidden. Publish it from the admin demo to see it appear on the site.',
        career: [['Current', 'Sample entry: current role.']], clips: [], social: [] }
    ],
    news: [
      { id: 'n1', date: '2026-11-24', kind: 'Signing', img: 'kneel', published: true, title: 'Sample headline: RSR announces its draft class',
        summary: 'Demonstration story. A signing announcement would list each prospect, position and school.',
        body: 'This is demonstration text. In the live version, RSR staff would write the announcement in the admin, attach a photo, and publish it. The story would appear here, on the homepage, and on each named client’s profile.\n\nNo real signing is described on this page.' },
      { id: 'n2', date: '2026-11-18', kind: 'Contract', img: 'cleats', published: true, title: 'Sample headline: contract extension agreed',
        summary: 'Demonstration story. Contract news would carry the terms RSR chooses to make public.',
        body: 'This is demonstration text. Contract stories can show length, value and guarantees, or simply confirm the deal. RSR decides what is published.\n\nNo real contract is described on this page.' },
      { id: 'n3', date: '2026-11-11', kind: 'Interview', img: 'refs', published: true, title: 'Sample headline: Drew Rosenhaus on national television',
        summary: 'Demonstration story. Media appearances would link to the network clip.',
        body: 'This is demonstration text. An appearance entry would name the program, the date and the topic, and embed or link the clip once RSR has it.' },
      { id: 'n4', date: '2026-11-04', kind: 'Agency', img: 'lights', published: true, title: 'Sample headline: agency update',
        summary: 'Demonstration story. Staff news, new divisions and office announcements live here.',
        body: 'This is demonstration text for an agency update.' },
      { id: 'n5', date: '2026-10-28', kind: 'Video', img: 'field-night', published: true, title: 'Sample headline: video interview with a client',
        summary: 'Demonstration story. Video posts open a player on the page.',
        body: 'This is demonstration text. A video story would open with the player and carry a short written summary underneath.' },
      { id: 'n6', date: '2026-10-20', kind: 'Signing', img: 'blur', published: false, title: 'Sample headline: unpublished draft',
        summary: 'Demonstration draft, hidden from the site until published in the admin.', body: 'Draft.' }
    ],
    inquiries: [
      { id: 'q1', at: '2026-11-29T15:12:00', type: 'brand', name: 'Sample contact', org: 'Sample Beverage Co.', email: 'partnerships@example.com', athlete: 'Teo Marchetti-Banks', message: 'Demo record. Interested in a regional campaign for next season.', status: 'New', demo: true },
      { id: 'q2', at: '2026-11-27T10:40:00', type: 'athlete', name: 'Sample prospect', org: 'Senior, offensive tackle', email: 'prospect@example.com', athlete: '', message: 'Demo record. Would like to talk about representation ahead of the draft.', status: 'Replied', demo: true },
      { id: 'q3', at: '2026-11-26T09:05:00', type: 'media', name: 'Sample producer', org: 'Sample Sports Network', email: 'booking@example.com', athlete: '', message: 'Demo record. Requesting an interview slot this week.', status: 'New', demo: true },
      { id: 'q4', at: '2026-11-22T17:30:00', type: 'brand', name: 'Sample contact', org: 'Sample Apparel', email: 'team@example.com', athlete: 'Kofi Brannagh', message: 'Demo record. Product seeding and two social posts.', status: 'In progress', demo: true },
      { id: 'q5', at: '2026-11-20T13:15:00', type: 'general', name: 'Sample contact', org: 'Sample Events Group', email: 'hello@example.com', athlete: '', message: 'Demo record. General business question.', status: 'Closed', demo: true }
    ],
    nil: [
      { id: 'o1', athlete: 'Kofi Brannagh', brand: 'Sample Apparel', kind: 'Social campaign', value: 12000, status: 'In discussion', note: 'Demo record.' },
      { id: 'o2', athlete: 'Rennick Hale', brand: 'Sample Auto Group', kind: 'Appearance', value: 5000, status: 'Proposal sent', note: 'Demo record.' },
      { id: 'o3', athlete: 'Kofi Brannagh', brand: 'Sample Nutrition', kind: 'Brand ambassador', value: 30000, status: 'New', note: 'Demo record.' },
      { id: 'o4', athlete: 'Teo Marchetti-Banks', brand: 'Sample Trading Cards', kind: 'Autograph signing', value: 8000, status: 'Confirmed', note: 'Demo record.' }
    ],
    media: []
  };

  var LIBRARY = [
    ['kneel', 'Player kneeling'], ['lights', 'Field lights at night'], ['back2', 'Player facing the stands'], ['cleats', 'Sideline, cleats'],
    ['dive', 'Diving for the line'], ['blur', 'Line play, motion'], ['blur38', 'Running back, motion'],
    ['dusk-qb', 'Quarterback at dusk'], ['refs', 'Officials and players'], ['field-night', 'Empty field at night'], ['chalk', 'Locker-room chalk talk'],
    ['huddle-sky', 'Coin toss from below'], ['pitcher', 'Pitcher mid-delivery'], ['ball', 'Hand on the seams'], ['park-night', 'Ballpark at night'],
    ['park-top', 'Ballpark from above'], ['vintage', 'Archive catch']
  ];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULTS);
      var d = JSON.parse(raw), base = clone(DEFAULTS);
      Object.keys(base).forEach(function (k) { if (d[k] === undefined) d[k] = base[k]; });
      Object.keys(base.site).forEach(function (k) { if (d.site[k] === undefined) d.site[k] = base.site[k]; });
      return d;
    } catch (e) { return clone(DEFAULTS); }
  }
  var state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; }
  }

  window.RSR = {
    get: function () { return state; },
    save: save,
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} state = clone(DEFAULTS); },
    uid: function (p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); },
    library: LIBRARY,
    /* image reference -> URL. "u:<id>" is an upload stored in the media library. */
    img: function (ref, base, small) {
      if (ref && ref.indexOf('u:') === 0) {
        var m = state.media.filter(function (x) { return 'u:' + x.id === ref; })[0];
        return m ? m.data : base + 'img/lights-sm.webp';
      }
      return base + 'img/' + (ref || 'lights') + (small ? '-sm' : '') + '.webp';
    },
    sports: { football: 'Football', baseball: 'Baseball', coaching: 'Coaching & Executives' },
    esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    fmtDate: function (iso) {
      var d = new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };
})();
