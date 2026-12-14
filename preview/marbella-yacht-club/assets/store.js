/* Marbella Yacht Club concept: shared DEMONSTRATION state for the public site, admin dashboard and owner portal.
   Everything lives in this browser's localStorage. It is not a database and not secure storage.
   MYC.get() -> state · MYC.set(fn) mutate+save+notify · MYC.on(fn) subscribe (also fires on changes from other tabs)
   MYC.reset() · MYC.uid(prefix) · MYC.day(n) ISO date n days from today · MYC.fmt(iso, 'short'|'long'|'md'|'time')
   MYC.log(text, kind) · MYC.publicSlips() · MYC.publicDocks() · MYC.announcements('public'|'owners') · MYC.calendar()
   MYC.STATUS · MYC.STAGES · MYC.MAINT_STATUS · MYC.MAINT_CATS · MYC.DOC_CATS · MYC.ANN_TYPES · MYC.esc(str) */
(function () {
  const KEY = 'myc-demo-v4';
  const STATUS = { available: 'Available', occupied: 'Occupied', reserved: 'Reserved', pending: 'Pending inquiry', owner: 'Owner use', maintenance: 'Maintenance', unavailable: 'Temporarily unavailable' };
  const STAGES = [['new', 'New inquiry'], ['review', 'Under review'], ['awaiting', 'Awaiting information'], ['approved', 'Approved'], ['agreement', 'Agreement pending'], ['confirmed', 'Confirmed'], ['completed', 'Completed'], ['declined', 'Declined']];
  const MAINT_STATUS = ['New', 'Scheduled', 'In progress', 'Waiting on vendor', 'Completed'];
  const MAINT_CATS = ['Dock repairs', 'Electrical', 'Water connections', 'Lighting', 'Security', 'Common areas', 'General maintenance'];
  const DOC_CATS = ['Governing documents', 'Rules and regulations', 'Meeting minutes', 'Notices', 'Forms', 'Insurance information', 'Marina policies', 'Association communications'];
  const ANN_TYPES = ['Marina update', 'Maintenance notice', 'Weather', 'Meeting reminder', 'Temporary access change', 'Community update'];

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + (n || 0)); return iso(d); };
  const stamp = (n, h, m) => { const d = new Date(); d.setDate(d.getDate() + (n || 0)); if (h != null) d.setHours(h, m || 0, 0, 0); return d.toISOString(); };
  const parse = s => (s && s.length <= 10 ? new Date(s + 'T12:00:00') : new Date(s));
  function fmt(s, style) {
    if (!s) return '';
    const d = parse(s); if (isNaN(d)) return '';
    if (style === 'long') return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    if (style === 'md') return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (style === 'time') return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => (p || 'x') + '-' + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 5);

  function seed() {
    // ---- slips (sample dimensions, statuses and rates: demonstration only). Order within a dock follows the map's runs. ----
    const spec = {
      A: [[60, 19, 5.5], [62, 20, 5.5], [65, 20, 6], [65, 21, 6], [70, 22, 6.5]],
      B: [[55, 18, 5], [50, 17, 5], [30, 12, 3], [30, 12, 3], [32, 12, 3.5], [32, 12, 3.5], [34, 13, 3.5], [34, 13, 3.5], [36, 13, 4]],
      C: [[42, 14, 4], [42, 14, 4], [45, 15, 4.5], [55, 19, 5], [55, 19, 5], [55, 19, 5], [55, 19, 5], [56, 19, 5], [38, 14, 4], [38, 14, 4], [40, 14, 4], [40, 14, 4], [40, 15, 4], [42, 15, 4.5], [65, 20, 6], [36, 14, 4], [40, 14, 4], [48, 17, 4.5], [48, 17, 4.5], [50, 17, 5], [50, 17, 5]],
      D: [[32, 13, 3], [32, 13, 3], [34, 13, 3.5], [34, 14, 3.5], [36, 14, 3.5], [36, 16, 3.5], [36, 16, 3.5], [34, 13, 3.5], [28, 12, 3], [28, 12, 3], [28, 12, 3], [28, 12, 3], [30, 13, 3], [30, 13, 3], [30, 13, 3], [30, 15, 3], [30, 15, 3], [30, 15, 3]],
    };
    const stat = {
      owner: 'A1 A4 B3 B6 C1 C6 C9 C12 C16 C19 D1 D4 D7 D10 D14', occupied: 'A2 B1 B4 B8 C2 C4 C8 C11 C14 C17 C20 D2 D5 D9 D13 D16',
      reserved: 'A5 C5 C21 D17', pending: 'B7 C7 D12', maintenance: 'B9 D6', unavailable: 'C13 D18',
    };
    const st = {}; Object.keys(stat).forEach(k => stat[k].split(' ').forEach(id => (st[id] = k)));
    const docks = [], slips = [];
    Object.keys(spec).forEach(id => {
      const ids = [];
      spec[id].forEach(([len, beam, draft], i) => {
        const sid = id + (i + 1); ids.push(sid);
        slips.push({
          id: sid, dock: id, label: sid, len, beam, draft, power: len >= 45 ? '50 amp' : '30 amp', water: true, status: st[sid] || 'available',
          rate: Math.round(len * 21 / 5) * 5, rental: len >= 45 ? ['Long term', 'Short term', 'Transient'] : ['Long term', 'Short term'],
          pub: { dims: true, utilities: true, rate: false, notes: true }, notes: '', internal: '', vesselId: null, ownerId: null, resFrom: null, resTo: null, seasonal: 'Year round',
        });
      });
      docks.push({ id, name: 'Dock ' + id, slips: ids });
    });
    const S = id => slips.find(s => s.id === id);

    // ---- owners + vessels (all fictional) ----
    const own = [
      ['o1', 'Eleanor Whitcombe', ['C6', 'D4'], 'Active'], ['o2', 'Marcus Delacroix', ['D1', 'D10'], 'Active'], ['o3', 'Priya Raman', ['B6', 'D14'], 'Active'],
      ['o4', 'Thomas Aldersgate', ['C1'], 'Active'], ['o5', 'Gwendolyn Farrow', ['C12', 'C19'], 'Active'], ['o6', 'Henrik Solberg', ['A1'], 'Active'],
      ['o7', 'Odessa Laurent', ['A4'], 'Invited'], ['o8', 'Calvin Brightwater', ['B3', 'C5'], 'Active'], ['o9', 'Josephine Tate', ['C9', 'C16'], 'Active'], ['o10', 'Rafael Montoya', ['D7'], 'Suspended'],
    ];
    const owners = own.map(([id, name, sl, status], i) => ({
      id, name, email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com', phone: '(850) 555-01' + pad(10 + i * 7),
      slips: sl, status, since: 2011 + (i * 3) % 12, prefs: { email: true, text: i % 3 === 0, mail: i % 4 === 1 },
      docs: { 'Proof of insurance': i % 4 === 2 ? 'Expires soon' : (i === 6 ? 'Missing' : 'On file'), 'Vessel registration': i === 9 ? 'Expired' : 'On file', 'Owner contact form': i === 6 ? 'Missing' : 'On file' },
      perms: { documents: true, maintenance: true, messages: true, guests: i % 2 === 0, statements: status !== 'Invited' },
      history: [{ date: day(-40 - i * 6), kind: 'Email', text: 'Annual document reminder sent.' }, { date: day(-12 - i * 2), kind: 'Portal', text: 'Signed in to the owner portal.' }],
    }));
    owners.forEach(o => o.slips.forEach(id => { S(id).ownerId = o.id; S(id).ownerRental = 'Not requested'; }));   // ownerRental: 'Not requested' | 'Requested' | 'Approved'
    S('C5').ownerRental = 'Approved'; S('D4').ownerRental = 'Approved';
    // sample fleet: each occupied or owner-use slip gets a vessel that fits it
    const MODELS = [
      ['console', 'Regulator', '28', 28, 9.5, 2], ['console', 'Boston Whaler', '280 Outrage', 28, 9.3, 1.8], ['console', 'Pursuit', 'S 288', 30, 9.5, 2.1], ['console', 'Grady-White', 'Canyon 306', 30.5, 10.6, 1.9],
      ['cruiser', 'Formula', '31 PC', 31.5, 10, 2.7], ['cruiser', 'Sea Ray', 'Sundancer 320', 32, 10.6, 2.9], ['console', 'Scout', '330 LXF', 33, 10.5, 2], ['cruiser', 'Cutwater', 'C-32', 34, 10, 2.4],
      ['cruiser', 'Back Cove', '34O', 36, 11.8, 2.8], ['cruiser', 'Sabre', '38 Salon Express', 38, 13.3, 3.3], ['sail', 'Catalina', '385', 39.2, 13.1, 3.9], ['cruiser', 'Tiara', '39 Coupe', 39, 13.2, 3.6],
      ['cruiser', 'Carver', 'C40', 39.8, 13.5, 3.5], ['cruiser', 'Mainship', '400', 41, 14.2, 3.8], ['sport', 'Luhrs', '41 Open', 43, 15.6, 3.6], ['sport', 'Viking', '44 Open', 45, 16, 3.9],
      ['sport', 'Cabo', '44 HTX', 47, 16.5, 3.9], ['sail', 'Beneteau', 'Oceanis 46.1', 47.9, 14.8, 4.4], ['sport', 'Viking', '48 Convertible', 50.5, 16.5, 4.7], ['sport', 'Ocean Yachts', '54 SS', 54, 16.9, 4.6],
      ['sport', 'Viking', '58 Convertible', 58.9, 17.9, 5], ['sport', 'Hatteras', 'GT59', 59.8, 18.9, 4.9], ['sport', 'Bertram', '61 Convertible', 61, 18.3, 5.3], ['sport', 'Hatteras', 'GT63', 63.3, 20, 5], ['sport', 'Viking', '68 Convertible', 68.6, 19.2, 5.4],
    ];
    const NAMES = ['Second Wind', 'Marguerite', 'Emerald Hour', 'Halcyon', 'Long Reach', 'Sea Glass', 'Northern Light', 'Gulf Rose', 'Blue Heron', 'Meridian', 'Saltwind', 'Quiet Hours', 'Windward', 'Calypso Blue', 'Driftwood', 'Lady Josephine', 'Pelican Run', 'Reel Quiet', 'Starboard Home', 'Azure Line', 'Summer Wages', 'Tidewater', 'Evening Star', 'Low Country', 'Sandpiper', 'Morning Watch', 'Fair Winds', 'Coral Bay', 'Osprey', 'High Cotton', 'Silver Lining', 'Wanderer'];
    const vessels = [];
    slips.filter(x => x.status === 'owner' || x.status === 'occupied').forEach((x, i) => {
      const fit = MODELS.filter(m => m[3] <= x.len && m[4] <= x.beam && m[5] <= x.draft).sort((p, q) => q[3] - p[3]);
      const m = fit[Math.min(fit.length - 1, (i * 2 + 1) % 3)] || MODELS[0], id = 'v' + (i + 1);
      vessels.push({
        id, name: NAMES[i % NAMES.length], type: m[0], make: m[1], model: m[2], len: m[3], beam: m[4], draft: m[5], slipId: x.id, ownerId: x.ownerId || null,
        reg: i === 10 ? 'Expired' : (i === 15 ? 'Pending' : 'Current'), ins: i % 7 === 3 ? 'Expires soon' : (i === 7 ? 'Missing' : 'On file'),
        arrive: x.ownerId ? null : day(-120 + i * 5), depart: x.ownerId ? null : day(12 + i * 9), notes: '',
      });
      x.vesselId = id;
    });
    Object.assign(S('C5'), { resFrom: day(12), resTo: day(19) }); Object.assign(S('A5'), { resFrom: day(3), resTo: day(33) }); Object.assign(S('C21'), { resFrom: day(6), resTo: day(96) }); Object.assign(S('D17'), { resFrom: day(20), resTo: day(110) });
    S('B9').internal = 'Finger pier decking being replaced. See maintenance request.'; S('D6').internal = 'Pedestal breaker on order.'; S('D17').internal = 'Returning seasonal renter (sample).';
    S('C13').internal = 'Held while the adjacent piling is inspected.'; S('C13').notes = 'Not offered for rental at this time. Sample note.'; S('D18').internal = 'Held for dock access during repairs.';
    S('C15').notes = 'Side tie along the outer pier. Sample note.';

    // ---- rental inquiries ----
    const Q = [
      ['Beatrice Holloway', 'Grady-White Freedom 275', 'console', 27, 9.4, 1.8, 'new', 'D12', 'D12', 14, 44, 'Monthly', '30 amp shore power.', 0],
      ['Desmond Achebe', 'Sabre 38 Salon Express', 'cruiser', 38, 13.3, 3.3, 'new', 'C10', null, 21, 28, 'Weekly', 'Arriving from Pensacola. Water hookup.', -1],
      ['Lila Castellanos', 'Viking 52 Convertible', 'sport', 52, 17.5, 4.9, 'review', 'C7', 'C7', 30, 210, 'Seasonal', '50 amp service. Fishing season stay.', -3],
      ['Warren Pike', 'Regulator 31', 'console', 31, 10.3, 2.2, 'awaiting', 'B7', 'B7', 10, 100, 'Monthly', 'Proof of insurance requested.', -5],
      ['Ingrid Olsen', 'Fleming 55', 'cruiser', 55, 16, 5, 'approved', 'C5', 'C5', 12, 19, 'Weekly', 'Two 50 amp cords.', -8],
      ['Samuel Okafor', 'Hatteras GT63', 'sport', 63, 20, 5, 'agreement', 'A5', 'A5', 3, 33, 'Monthly', 'Captain will handle arrival.', -11],
      ['Naomi Fairchild', 'Back Cove 39O', 'cruiser', 39, 13, 3.2, 'confirmed', 'C21', 'C21', 6, 96, 'Seasonal', '', -16],
      ['Theo Vandermeer', 'Jeanneau Sun Odyssey 410', 'sail', 41, 13.1, 7, 'declined', 'C3', null, -2, 12, 'Weekly', 'Draft of 7 ft.', -20],
      ['Clara Estes', 'Tiara 43 LE', 'cruiser', 43, 13, 3.6, 'completed', 'C18', 'C18', -50, -20, 'Monthly', '', -70],
    ];
    const inquiries = Q.map(([name, make, type, len, beam, draft, stage, slipId, assigned, from, to, duration, needs, age], i) => ({
      id: 'q' + (i + 1), created: stamp(age, 9 + i, 12), name, email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com', phone: '(850) 555-01' + pad(40 + i * 5),
      make, type, len, beam, draft, from: day(from), to: day(to), duration, needs, slipId, assigned, stage,
      followUp: ['new', 'review', 'awaiting', 'agreement'].includes(stage) ? day(1 + i) : null,
      agreement: stage === 'confirmed' || stage === 'completed' ? 'Signed' : (stage === 'agreement' ? 'Sent' : 'Not sent'),
      arrive: ['approved', 'agreement', 'confirmed', 'completed'].includes(stage) ? day(from) : null, depart: ['approved', 'agreement', 'confirmed', 'completed'].includes(stage) ? day(to) : null,
      notes: stage === 'declined' ? 'Draft exceeds what this slip is recorded for in the sample data.' : (stage === 'awaiting' ? 'Waiting on insurance certificate.' : ''), source: 'Website',
    }));

    // ---- maintenance ----
    const M = [
      ['Replace finger pier decking', 'B9', 'Dock repairs', 'High', 'Three deck boards are soft near the outer piling.', 'Dock carpenter (sample vendor)', 'In progress', -9, null, 'staff', 'decking'],
      ['Shore power pedestal trips under load', 'D6', 'Electrical', 'Urgent', 'The 50 amp breaker trips when the second cord is connected.', 'Electrical contractor (sample vendor)', 'Waiting on vendor', -6, null, 'staff', 'pedestal'],
      ['Dock light out at the head of Dock B', 'Dock B', 'Lighting', 'Normal', 'The bollard light nearest the gate is not coming on at dusk.', 'Harbor office', 'Scheduled', -4, null, 'o3', 'light'],
      ['Hose bib leaking at slip C1', 'C1', 'Water connections', 'Normal', 'Slow drip at the hose bib even when fully closed.', 'Harbor office', 'New', -1, null, 'o4', 'water'],
      ['Gate keypad slow to respond', 'Parking gate', 'Security', 'High', 'Several owners report pressing twice before the gate releases.', 'Access vendor (sample)', 'Scheduled', -3, null, 'staff', 'gate'],
      ['Pressure wash the main walkway', 'Common areas', 'Common areas', 'Low', 'Seasonal cleaning of the headwalk and ramp.', 'Grounds crew (sample)', 'New', -2, null, 'staff', 'walk'],
      ['Loose cleat on the port side', 'B6', 'Dock repairs', 'Normal', 'The aft cleat has some play in it.', 'Dock carpenter (sample vendor)', 'Completed', -30, -24, 'o3', 'cleat'],
      ['Fish cleaning station drain', 'Common areas', 'General maintenance', 'Normal', 'Drain running slow after the weekend.', 'Harbor office', 'Completed', -18, -16, 'staff', 'drain'],
    ];
    const maintenance = M.map(([title, loc, category, priority, desc, assignee, status, sub, done, by, photo], i) => ({
      id: 'm' + (i + 1), title, loc, category, priority, desc, assignee, status, submitted: day(sub), scheduled: status === 'Scheduled' ? day(2 + i) : null, completed: done == null ? null : day(done), by, photo, notes: '',
      updates: [{ date: day(sub), text: 'Request received.', pub: true }].concat(status !== 'New' ? [{ date: day(sub + 1), text: status === 'Completed' ? 'Work completed and checked.' : 'Assigned to ' + assignee + '.', pub: true }] : []),
    }));

    // ---- announcements ----
    const announcements = [
      { id: 'n1', title: 'Fuel dock hours on the harbor', body: 'Sample announcement. Management could post seasonal reminders for boaters here.', type: 'Marina update', audience: 'public', priority: 'Normal', publish: day(-5), expires: day(25), draft: false },
      { id: 'n2', title: 'Dock B finger pier repairs this week', body: 'Sample notice. Decking is being replaced at slip B9. Please keep carts clear of the work area.', type: 'Maintenance notice', audience: 'owners', priority: 'Important', publish: day(-2), expires: day(6), draft: false },
      { id: 'n3', title: 'Tropical weather preparation', body: 'Sample notice. When a watch is issued, management could post the storm plan and line-doubling reminders here.', type: 'Weather', audience: 'public', priority: 'Urgent', publish: day(-20), expires: day(-12), draft: false },
      { id: 'n4', title: 'Quarterly owners meeting', body: 'Sample reminder. The meeting agenda would be posted in Documents ahead of the meeting.', type: 'Meeting reminder', audience: 'owners', priority: 'Normal', publish: day(-1), expires: day(18), draft: false },
      { id: 'n5', title: 'Parking gate service window', body: 'Sample notice. The keypad is being serviced. The gate may be staffed by hand for a short period.', type: 'Temporary access change', audience: 'owners', priority: 'Important', publish: day(4), expires: day(8), draft: false },
      { id: 'n6', title: 'Holiday boat parade viewing', body: 'Sample community update, saved as a draft.', type: 'Community update', audience: 'public', priority: 'Normal', publish: day(0), expires: null, draft: true },
    ];

    // ---- documents: placeholders only, never real policy text ----
    const D = [
      ['Declaration (placeholder)', 0, 'owners'], ['Bylaws (placeholder)', 0, 'owners'], ['Marina rules (placeholder)', 1, 'owners'], ['Slip use guidelines (placeholder)', 1, 'public'],
      ['Meeting minutes, most recent quarter (placeholder)', 2, 'owners'], ['Meeting minutes, prior quarter (placeholder)', 2, 'owners'], ['Notice of annual meeting (placeholder)', 3, 'owners'],
      ['Vessel information form (placeholder)', 4, 'public'], ['Contractor access form (placeholder)', 4, 'owners'], ['Insurance requirements summary (placeholder)', 5, 'owners'],
      ['Storm preparation policy (placeholder)', 6, 'owners'], ['Board letter to owners (placeholder)', 7, 'board'],
    ];
    const documents = D.map(([title, c, access], i) => ({ id: 'd' + (i + 1), title, cat: DOC_CATS[c], access, added: day(-200 + i * 14), size: (120 + i * 37) + ' KB', kind: 'PDF', sample: true }));

    const events = [
      { id: 'e1', date: day(16), type: 'meeting', title: 'Quarterly owners meeting (sample)', time: '6:00 PM' },
      { id: 'e2', date: day(44), type: 'meeting', title: 'Board work session (sample)', time: '5:30 PM' },
      { id: 'e3', date: day(9), type: 'community', title: 'Dockside social (sample)', time: '5:00 PM' },
      { id: 'e4', date: day(2), type: 'reminder', title: 'Follow up on open insurance certificates' },
      { id: 'e5', date: day(5), type: 'reminder', title: 'Walk the docks before the weekend' },
      { id: 'e6', date: day(23), type: 'community', title: 'Harbor cleanup morning (sample)', time: '8:00 AM' },
    ];
    const messages = [
      { id: 'g1', ownerId: 'o1', from: 'owner', date: stamp(-6, 10, 5), subject: 'Dock box', body: 'Is it all right to replace my dock box with one the same size?', read: true },
      { id: 'g2', ownerId: 'o1', from: 'staff', date: stamp(-5, 14, 30), subject: 'Dock box', body: 'Thank you for asking first. Please send the model and we will confirm. (Sample reply.)', read: true },
      { id: 'g3', ownerId: 'o4', from: 'owner', date: stamp(-1, 8, 45), subject: 'Hose bib at C1', body: 'I submitted a request for the leaking hose bib. No rush, just wanted to flag it.', read: false },
    ];
    const guests = [
      { id: 'r1', ownerId: 'o1', kind: 'Guest', name: 'Sample guest party of four', from: day(8), to: day(10), status: 'Approved', note: '' },
      { id: 'r2', ownerId: 'o1', kind: 'Contractor', name: 'Canvas repair technician (sample)', from: day(4), to: day(4), status: 'Requested', note: 'Bimini repair on board.' },
    ];
    const statements = {};
    owners.forEach((o, i) => { statements[o.id] = [0, 1, 2, 3].map(q => ({ date: day(-15 - q * 91), desc: 'Quarterly assessment (sample)', amount: 900 + o.slips.length * 350, status: q === 0 && i % 5 === 2 ? 'Open' : 'Paid' })); });
    const activity = [
      { date: stamp(0, 8, 12), text: 'New inquiry from Beatrice Holloway for slip D12', kind: 'inquiry' },
      { date: stamp(-1, 16, 40), text: 'Thomas Aldersgate submitted a maintenance request: Hose bib leaking at slip C1', kind: 'maintenance' },
      { date: stamp(-1, 11, 5), text: 'New inquiry from Desmond Achebe for slip C10', kind: 'inquiry' },
      { date: stamp(-2, 9, 30), text: 'Announcement published: Dock B finger pier repairs this week', kind: 'announcement' },
      { date: stamp(-3, 15, 20), text: 'Slip C21 marked Reserved for Naomi Fairchild', kind: 'slip' },
      { date: stamp(-4, 10, 0), text: 'Dock light request scheduled', kind: 'maintenance' },
    ];
    // sample report series (12 months, oldest first)
    const reports = {
      occupancy: [71, 69, 72, 78, 84, 91, 94, 93, 88, 81, 76, 74],
      inquiries: [6, 5, 9, 14, 19, 24, 27, 22, 15, 11, 8, 7],
      confirmed: [2, 2, 4, 6, 9, 11, 13, 10, 7, 5, 3, 3],
      response: [9.5, 8, 7.5, 6, 5.5, 6.5, 7, 5, 4.5, 4, 3.5, 3],
      visits: [410, 380, 520, 760, 980, 1340, 1510, 1290, 870, 640, 500, 450],
      mapViews: [120, 110, 190, 310, 440, 650, 720, 600, 380, 250, 180, 160],
    };
    return { v: 4, seeded: new Date().toISOString(), site: window.MYC_SITE_DEFAULTS ? JSON.parse(JSON.stringify(window.MYC_SITE_DEFAULTS)) : {}, docks, slips, owners, vessels, inquiries, maintenance, announcements, documents, events, messages, guests, statements, activity, reports };
  }

  let state = null; const subs = new Set();
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { state = JSON.parse(raw); if (state && state.v === 4) return; } } catch (e) {}
    state = seed(); save();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function emit(src) { subs.forEach(fn => { try { fn(state, src); } catch (e) { console.error(e); } }); }
  window.addEventListener('storage', e => { if (e.key === KEY) { load(); emit('remote'); } });

  const api = {
    STATUS, STAGES, MAINT_STATUS, MAINT_CATS, DOC_CATS, ANN_TYPES, esc, uid, day, fmt, stamp,
    get() { if (!state) load(); return state; },
    set(fn) { if (!state) load(); fn(state); save(); emit('local'); },
    on(fn) { subs.add(fn); return () => subs.delete(fn); },
    reset() { state = seed(); save(); emit('local'); },
    log(text, kind) { api.get().activity.unshift({ date: new Date().toISOString(), text, kind: kind || 'note' }); state.activity = state.activity.slice(0, 60); },
    stageName(k) { const s = STAGES.find(x => x[0] === k); return s ? s[1] : k; },
    // Public projection: only fields approved for display. No owner, tenant, vessel or internal data leaves here.
    publicSlips() {
      return api.get().slips.map(s => {
        const p = s.pub || {}, o = { id: s.id, dock: s.dock, label: s.label, status: s.status, end: !!s.end, len: s.len, beam: s.beam, rental: s.rental || [], showDims: !!p.dims };
        if (p.dims) o.draft = s.draft;
        if (p.utilities) { o.power = s.power; o.water = s.water; }
        if (p.rate) o.rate = s.rate;
        if (p.notes && s.notes) o.notes = s.notes;
        if (s.status === 'occupied' || s.status === 'owner') o.hull = s.len < 34 ? 'console' : (s.len < 46 ? 'cruiser' : 'sport');   // generic silhouette, not the real vessel
        return o;
      });
    },
    publicDocks() { return api.get().docks.map(d => ({ id: d.id, name: d.name, slips: d.slips.slice() })); },
    announcements(aud) {
      const t = day(0);
      return api.get().announcements.filter(a => !a.draft && a.publish <= t && (!a.expires || a.expires >= t) && (aud === 'owners' ? true : a.audience === 'public'))
        .sort((a, b) => ({ Urgent: 0, Important: 1, Normal: 2 }[a.priority] - { Urgent: 0, Important: 1, Normal: 2 }[b.priority]) || (a.publish < b.publish ? 1 : -1));
    },
    annState(a) { const t = day(0); return a.draft ? 'Draft' : (a.publish > t ? 'Scheduled' : (a.expires && a.expires < t ? 'Expired' : 'Live')); },
    // One list of dated items for the calendar and the overview.
    calendar() {
      const s = api.get(), out = [];
      s.events.forEach(e => out.push({ date: e.date, type: e.type, title: e.title, time: e.time || '', ref: e.id }));
      s.inquiries.forEach(q => {
        if (q.arrive && q.stage !== 'declined') out.push({ date: q.arrive, type: 'arrival', title: `Arrival: ${q.make}`, slip: q.assigned, ref: q.id });
        if (q.depart && q.stage !== 'declined') out.push({ date: q.depart, type: 'departure', title: `Departure: ${q.make}`, slip: q.assigned, ref: q.id });
        if (q.followUp && !['completed', 'declined'].includes(q.stage)) out.push({ date: q.followUp, type: 'reminder', title: `Follow up with ${q.name}`, ref: q.id });
      });
      s.vessels.forEach(v => { if (v.depart) out.push({ date: v.depart, type: 'departure', title: `Departure: ${v.name}`, slip: v.slipId, ref: v.id }); });
      s.slips.forEach(x => { if (x.resFrom) out.push({ date: x.resFrom, end: x.resTo, type: 'reservation', title: `Slip ${x.label} reserved`, slip: x.id, ref: x.id }); });
      s.maintenance.forEach(m => { if (m.scheduled && m.status !== 'Completed') out.push({ date: m.scheduled, type: 'maintenance', title: m.title, slip: /^[A-Z]\d+$/.test(m.loc) ? m.loc : null, where: m.loc, ref: m.id }); });
      out.forEach(o => { if (o.slip) o.dock = o.slip[0]; else if (o.where && /^Dock /.test(o.where)) o.dock = o.where.slice(5); });
      return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    },
    toast(msg) {
      let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
      t.textContent = msg; t.classList.add('on'); clearTimeout(api._t); api._t = setTimeout(() => t.classList.remove('on'), 2600);
    },
  };
  window.MYC = api;
})();
