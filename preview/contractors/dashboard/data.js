/* Contractor dashboard: per-industry configuration and seed data.
   One engine (dash.js), six configs (below). Everything here is fictional sample data.
   Dates are stored as day offsets from "today" and expanded at seed time, so the
   workspace never looks stale.

   Row formats (kept compact on purpose):
   customers  [name, town, street, type]
   leads      [name, town, service, sourceIdx, stageIdx, daysAgo, value, message, extra, customerIdx|null]
   estimates  [customerIdx, title, status, daysAgo, items[[type M|L|O, desc, qty, unit, price]], extra]
   projects   [customerIdx, name, stageIdx, value, startOffset, dueOffset, crewIdxs, checklistDone, extra]
   appts      [dayOffset, 'HH:MM', minutes, typeIdx, title, crewIdx, customerIdx, projectIdx|null]
   tracker    object rows matching tracker.fields (dates as offsets under keys ending in "_d")
*/
(function () {
  'use strict';

  var EST_STATUS = [
    { k: 'draft', label: 'Draft', tone: 'neutral' },
    { k: 'sent', label: 'Sent', tone: 'info' },
    { k: 'viewed', label: 'Viewed', tone: 'violet' },
    { k: 'approved', label: 'Approved', tone: 'good' },
    { k: 'declined', label: 'Declined', tone: 'bad' }
  ];

  var CFG = {};

  /* ───────────────────────── 01 Halden & Rowe: custom homes ───────────────────────── */
  CFG['halden-rowe'] = {
    user: { name: 'Vivian R.', role: 'Client services director' },
    labels: {
      leads: 'Inquiries', lead: 'Inquiry', estimates: 'Proposals', estimate: 'Proposal',
      projects: 'Client projects', project: 'Project', schedule: 'Schedule', appt: 'Appointment',
      crews: 'Project teams', crew: 'Team', board: 'Team board', customers: 'Clients', customer: 'Client',
      stage: 'Milestone', checklist: 'Completion checklist', kpiProjects: 'Homes under construction'
    },
    taxRate: 4,
    leadStages: ['New inquiry', 'Discovery call', 'Site walk', 'Design proposal', 'Contract signed', 'Not a fit'],
    wonStage: 4, lostStage: 5,
    sources: ['Dream-home brief (website)', 'Architect referral', 'Past client referral', 'Parade of Homes', 'Instagram', 'Realtor referral'],
    services: ['Custom home', 'Whole-home renovation', 'Addition', 'Lake house', 'Pool house', 'Kitchen and bath'],
    leadFields: [
      { k: 'lot', label: 'Lot or site', type: 'text' },
      { k: 'budget', label: 'Budget range', type: 'select', options: ['$750k to $1.2M', '$1.2M to $2M', '$2M to $3.5M', '$3.5M and up'] },
      { k: 'architect', label: 'Architect', type: 'text' }
    ],
    projectStages: ['Pre-construction', 'Foundation', 'Framing', 'Dry-in', 'Mechanical rough-in', 'Interior finishes', 'Punch list', 'Handover'],
    checklist: ['Building permit issued', 'Foundation inspection passed', 'Framing inspection passed', 'Roof and windows dried in', 'Rough-in inspections passed', 'Insulation and drywall complete', 'Cabinetry and millwork installed', 'Client selections installed', 'Punch list walked with client', 'Certificate of occupancy received'],
    apptTypes: ['Site walk', 'Discovery call', 'Design meeting', 'Selections meeting', 'Draw inspection', 'Client walkthrough'],
    crews: [['Team Alder', 'Superintendent Marcus T.'], ['Team Birch', 'Superintendent Elena V.'], ['Finish Carpentry', 'Lead Owen P.'], ['Design Studio', 'Designer Priya N.']],
    payments: { label: 'Construction draws', note: 'Draw schedule tracked for reference. No payments are processed in this demo.', states: ['Upcoming', 'Requested', 'Received'] },
    tracker: {
      key: 'selections', label: 'Selections', singular: 'selection', icon: 'swatch',
      intro: 'Finish selections each client needs to approve before the order date.',
      fields: [
        { k: 'project', label: 'Project', type: 'project', req: true },
        { k: 'item', label: 'Selection', type: 'text', req: true },
        { k: 'choice', label: 'Proposed finish', type: 'text' },
        { k: 'allowance', label: 'Allowance', type: 'money' },
        { k: 'price', label: 'Quoted price', type: 'money' },
        { k: 'due', label: 'Order by', type: 'date' }
      ],
      title: 'item', sub: 'choice', date: 'due', dateLabel: 'Order by',
      statuses: [{ k: 'awaiting', label: 'Awaiting client', tone: 'warn' }, { k: 'approved', label: 'Approved', tone: 'good' }, { k: 'change', label: 'Change requested', tone: 'bad' }, { k: 'ordered', label: 'Ordered', tone: 'info' }],
      attention: 'awaiting', attentionText: 'selections awaiting client approval',
      appt: { label: 'Book selections meeting', type: 3 }
    },
    site: {
      subhead: 'Custom homes designed around the way your family lives, built by one team from first sketch to final walkthrough.',
      cta: 'Begin your home brief',
      services: [['Custom homes', 'Ground-up residences designed with your architect or ours, built on your lot.'], ['Whole-home renovations', 'Structural reworks of older homes that keep the character and replace everything behind it.'], ['Additions', 'New wings, primary suites and garages matched to the original house.'], ['Lake and second homes', 'Retreats on Lake Martin and Smith Lake, managed remotely with weekly photo reports.']],
      faqs: [['How long does a custom home take?', 'Most of our homes take 12 to 18 months from permit to handover, depending on size and site.'], ['Do you work with outside architects?', 'Yes. About half of our projects begin with an architect the client has already chosen.'], ['How are payments structured?', 'Construction is billed in draws tied to milestones, each verified by a site inspection.']],
      testimonials: [['Thomas A.', 'Mountain Brook', 'Every Friday we got photos and a plain summary of the week. We never had to chase an answer.'], ['Marguerite H.', 'Homewood', 'They kept the 1928 staircase and rebuilt the rest of the house around it.'], ['Samir H.', 'Hoover', 'The selections process was organised enough that we actually enjoyed it.']],
      areas: ['Mountain Brook', 'Vestavia Hills', 'Homewood', 'Hoover', 'Greystone', 'Liberty Park', 'Shoal Creek', 'Lake Martin'],
      portfolio: [['Laurel Crest Residence', 'Mountain Brook', 'Custom home', true], ['Edgewood Tudor Renovation', 'Homewood', 'Renovation', true], ['Heron Point Lake House', 'Lake Martin', 'Lake house', true], ['Saddle Creek Pool House', 'Greystone', 'Pool house', false]]
    },
    revenue: [412000, 538000, 469000, 624000, 571000],
    customers: [
      ['Thomas and Claire Abernathy', 'Mountain Brook', '14 Laurel Crest Lane', 'Residential'],
      ['Dr. Naveen Rao', 'Vestavia Hills', '2209 Shades Ridge Road', 'Residential'],
      ['The Okafor Family', 'Greystone', '5 Saddle Creek Trail', 'Residential'],
      ['Marguerite Holt', 'Homewood', '318 Edgewood Boulevard', 'Residential'],
      ['Jonas and Bea Lindqvist', 'Liberty Park', '77 Vestlake Cove', 'Residential'],
      ['Caroline Mercer', 'Mountain Brook', '9 Overhill Road', 'Residential'],
      ['Reid Castellano', 'Shoal Creek', '40 Founders Way', 'Residential'],
      ['Samir and Leila Haddad', 'Hoover', '1120 Riverchase Parkway', 'Residential'],
      ['Whitfield Family Trust', 'Lake Martin', '61 Heron Point', 'Residential'],
      ['Anneliese Brandt', 'Homewood', '204 Poinciana Drive', 'Residential'],
      ['Patrick Dunleavy', 'Vestavia Hills', '3 Tanglewood Court', 'Residential']
    ],
    leads: [
      ['Imogen and Drew Fairbanks', 'Mountain Brook', 'Custom home', 0, 0, 0, 1850000, 'We just closed on a wooded lot off Old Leeds and want to talk about a four-bedroom home with a detached studio.', { lot: 'Old Leeds Road, 1.4 acres', budget: '$1.2M to $2M', architect: 'Not selected yet' }, null],
      ['Gabriel Montrose', 'Vestavia Hills', 'Whole-home renovation', 2, 0, 1, 640000, 'Referred by the Abernathys. 1962 ranch that needs everything, hoping to keep the footprint.', { lot: 'Existing home', budget: '$750k to $1.2M', architect: '' }, null],
      ['Tessa Whitlock', 'Greystone', 'Pool house', 4, 0, 2, 310000, 'Saw the Saddle Creek pool house on Instagram. Could you build something similar by next summer?', { lot: 'Existing home', budget: '$750k to $1.2M', architect: '' }, null],
      ['Henrik Aalto', 'Liberty Park', 'Custom home', 1, 1, 4, 2400000, 'Our architect suggested we speak with you before design development is finished.', { lot: 'Vestlake Ridge lot 12', budget: '$2M to $3.5M', architect: 'Calloway Studio (sample)' }, null],
      ['Rosalind Achebe', 'Homewood', 'Addition', 0, 1, 5, 420000, 'Primary suite addition over the garage, plus a new mudroom entry.', { lot: 'Existing home', budget: '$750k to $1.2M', architect: '' }, null],
      ['Patrick Dunleavy', 'Vestavia Hills', 'Kitchen and bath', 2, 2, 8, 285000, 'Kitchen and both upstairs baths. You built my sister\'s home in Liberty Park.', { lot: 'Existing home', budget: '$750k to $1.2M', architect: '' }, 10],
      ['Colette and Ansel Varga', 'Shoal Creek', 'Custom home', 3, 2, 11, 3100000, 'Toured your Parade home twice. We have plans drawn and a lot under contract.', { lot: 'Shoal Creek lot 48', budget: '$2M to $3.5M', architect: 'Bridgewater Residential (sample)' }, null],
      ['Anneliese Brandt', 'Homewood', 'Whole-home renovation', 0, 3, 15, 780000, '1930s cottage. Want to open the back of the house and add a screened porch.', { lot: 'Existing home', budget: '$750k to $1.2M', architect: 'In-house design' }, 9],
      ['Reid Castellano', 'Shoal Creek', 'Custom home', 5, 3, 19, 2750000, 'Relocating from Nashville. Need a builder who can manage most of this remotely.', { lot: 'Founders Way lot 40', budget: '$2M to $3.5M', architect: 'In-house design' }, 6],
      ['Caroline Mercer', 'Mountain Brook', 'Addition', 2, 4, 34, 560000, 'Two-storey addition with a library and guest suite.', { lot: 'Existing home', budget: '$750k to $1.2M', architect: 'In-house design' }, 5],
      ['Jonas and Bea Lindqvist', 'Liberty Park', 'Custom home', 1, 4, 60, 1920000, 'Scandinavian-influenced home, lots of glass on the south side.', { lot: 'Vestlake Cove lot 77', budget: '$1.2M to $2M', architect: 'Calloway Studio (sample)' }, 4],
      ['Dale Pruitt', 'Hoover', 'Kitchen and bath', 4, 5, 22, 60000, 'Looking for a quick kitchen refresh under $60k.', { lot: 'Existing home', budget: '', architect: '' }, null]
    ],
    estimates: [
      [9, 'Brandt cottage renovation and porch', 'sent', 6, [['L', 'Selective demolition and structural opening', 1, 'lot', 48500], ['M', 'Framing lumber and engineered beams', 1, 'lot', 86400], ['L', 'Carpentry and framing labor', 640, 'hr', 78], ['M', 'Windows and exterior doors', 14, 'ea', 3250], ['O', 'Design, permits and project management', 1, 'lot', 92000]]],
      [6, 'Castellano residence, Founders Way', 'viewed', 9, [['M', 'Foundation and structural concrete', 1, 'lot', 214000], ['M', 'Framing package', 1, 'lot', 388000], ['L', 'Construction labor, all trades', 1, 'lot', 1124000], ['M', 'Interior finish allowance', 1, 'lot', 612000], ['O', 'General conditions and supervision', 14, 'mo', 18500]]],
      [5, 'Mercer library and guest suite addition', 'approved', 3, [['M', 'Structure and envelope materials', 1, 'lot', 168000], ['L', 'Construction labor', 1, 'lot', 236000], ['M', 'Custom millwork, library', 1, 'lot', 74000], ['O', 'Permits and engineering', 1, 'lot', 21500]]],
      [10, 'Dunleavy kitchen and baths', 'draft', 2, [['M', 'Cabinetry, kitchen', 1, 'lot', 68000], ['M', 'Stone countertops', 112, 'sq ft', 165], ['L', 'Tile setting and plumbing labor', 210, 'hr', 92], ['O', 'Dumpster and site protection', 1, 'lot', 3800]]],
      [4, 'Lindqvist residence, Vestlake Cove', 'approved', 48, [['M', 'Foundation, framing and envelope', 1, 'lot', 642000], ['L', 'Construction labor, all trades', 1, 'lot', 708000], ['M', 'Glazing package, south elevation', 1, 'lot', 186000], ['O', 'General conditions', 13, 'mo', 17000]]],
      [2, 'Okafor pool house, phase two terrace', 'declined', 27, [['M', 'Bluestone paving', 1400, 'sq ft', 38], ['L', 'Masonry labor', 320, 'hr', 84], ['O', 'Drainage engineering', 1, 'lot', 9500]]],
      [1, 'Rao residence change order 4, wine room', 'sent', 1, [['M', 'Cooling unit and insulated glass', 1, 'lot', 28400], ['L', 'Millwork and installation', 96, 'hr', 95], ['O', 'Electrical circuit and permit', 1, 'lot', 3200]]]
    ],
    projects: [
      [0, 'Laurel Crest Residence', 5, 2140000, -310, 62, [0, 2, 3], 7, { draws: [['Foundation complete', 321000, 2], ['Framing complete', 428000, 2], ['Dry-in', 321000, 2], ['Rough-ins complete', 321000, 2], ['Interior finishes', 428000, 1], ['Handover', 321000, 0]] }],
      [1, 'Rao Residence', 4, 1680000, -205, 150, [1, 3], 4, { draws: [['Foundation complete', 252000, 2], ['Framing complete', 336000, 2], ['Dry-in', 252000, 2], ['Rough-ins complete', 252000, 1], ['Interior finishes', 336000, 0], ['Handover', 252000, 0]] }],
      [4, 'Lindqvist Residence', 1, 1920000, -40, 380, [0], 1, { draws: [['Foundation complete', 288000, 1], ['Framing complete', 384000, 0], ['Dry-in', 288000, 0], ['Rough-ins complete', 288000, 0], ['Interior finishes', 384000, 0], ['Handover', 288000, 0]] }],
      [3, 'Edgewood Tudor Renovation', 6, 890000, -260, 14, [1, 2], 8, { draws: [['Demolition and structure', 222500, 2], ['Rough-ins complete', 222500, 2], ['Interior finishes', 267000, 2], ['Handover', 178000, 0]] }],
      [8, 'Heron Point Lake House', 2, 2460000, -95, 300, [1], 2, { draws: [['Foundation complete', 369000, 2], ['Framing complete', 492000, 0], ['Dry-in', 369000, 0], ['Rough-ins complete', 369000, 0], ['Interior finishes', 492000, 0], ['Handover', 369000, 0]] }],
      [7, 'Haddad Residence', 7, 1310000, -420, -12, [0, 2], 10, { draws: [['Foundation complete', 196500, 2], ['Framing complete', 262000, 2], ['Dry-in', 196500, 2], ['Rough-ins complete', 196500, 2], ['Interior finishes', 262000, 2], ['Handover', 196500, 2]] }]
    ],
    appts: [
      [-2, '10:00', 60, 4, 'Draw inspection, Rao rough-ins', 1, 1, 1], [-1, '14:00', 90, 3, 'Lighting selections, Abernathy', 3, 0, 0],
      [0, '08:30', 60, 0, 'Site walk, Fairbanks lot', 0, null, null], [0, '11:00', 45, 1, 'Discovery call, Gabriel Montrose', 3, null, null], [0, '13:30', 90, 3, 'Tile and stone selections, Rao', 3, 1, 1], [0, '16:00', 60, 5, 'Punch list walkthrough, Holt', 1, 3, 3],
      [1, '09:00', 120, 2, 'Design review, Brandt cottage', 3, 9, null], [2, '10:30', 60, 0, 'Site walk, Varga lot 48', 0, null, null], [3, '15:00', 60, 4, 'Draw inspection, Lindqvist foundation', 0, 4, 2],
      [5, '09:30', 90, 2, 'Design meeting, Castellano', 3, 6, null], [6, '13:00', 60, 5, 'Framing walkthrough, Whitfield', 1, 8, 4], [8, '10:00', 120, 3, 'Cabinet hardware selections, Abernathy', 3, 0, 0],
      [10, '08:00', 240, 5, 'Final walkthrough and handover, Holt', 1, 3, 3], [13, '11:00', 45, 1, 'Discovery call, Tessa Whitlock', 3, null, null]
    ],
    trackerRows: [
      { project: 0, item: 'Kitchen countertops', choice: 'Honed Calacatta marble, 3 cm', allowance: 28000, price: 31400, due_d: 4, status: 'awaiting' },
      { project: 0, item: 'Primary bath tile', choice: 'Handmade zellige, pearl', allowance: 12000, price: 11200, due_d: 9, status: 'awaiting' },
      { project: 0, item: 'Interior door hardware', choice: 'Unlacquered brass lever sets', allowance: 9500, price: 9500, due_d: -3, status: 'approved' },
      { project: 1, item: 'Hardwood flooring', choice: 'Rift-sawn white oak, 7 inch', allowance: 46000, price: 52800, due_d: 2, status: 'change' },
      { project: 1, item: 'Plumbing fixtures', choice: 'Polished nickel suite', allowance: 24000, price: 23100, due_d: 12, status: 'awaiting' },
      { project: 3, item: 'Pendant lighting, kitchen', choice: 'Hand-blown glass, set of three', allowance: 4200, price: 4650, due_d: -20, status: 'ordered' },
      { project: 4, item: 'Exterior stone', choice: 'Alabama fieldstone, dry-stack', allowance: 88000, price: 88000, due_d: 21, status: 'awaiting' },
      { project: 2, item: 'Window package', choice: 'Slim-profile aluminium clad, black', allowance: 186000, price: 186000, due_d: 6, status: 'approved' }
    ]
  };

  /* ───────────────────────── 02 Anvilcrest: roofing ───────────────────────── */
  CFG['anvilcrest'] = {
    user: { name: 'Dana K.', role: 'Office manager' },
    labels: {
      leads: 'Leads', lead: 'Lead', estimates: 'Estimates', estimate: 'Estimate',
      projects: 'Roofing jobs', project: 'Job', schedule: 'Inspections and schedule', appt: 'Appointment',
      crews: 'Crews', crew: 'Crew', board: 'Crew board', customers: 'Customers', customer: 'Customer',
      stage: 'Stage', checklist: 'Job closeout checklist', kpiProjects: 'Roofs in progress'
    },
    taxRate: 9,
    leadStages: ['New lead', 'Inspection booked', 'Inspected', 'Estimate sent', 'Won', 'Lost'],
    wonStage: 4, lostStage: 5,
    sources: ['Website estimator', 'Storm canvass', 'Insurance agent referral', 'Google Business Profile', 'Yard sign', 'Neighbor referral'],
    services: ['Full roof replacement', 'Storm damage repair', 'Roof inspection', 'Metal roofing', 'Gutters and guards', 'Siding repair'],
    leadFields: [
      { k: 'insured', label: 'Insurance claim', type: 'select', options: ['No claim', 'Claim not filed yet', 'Claim filed', 'Claim approved'] },
      { k: 'carrier', label: 'Carrier', type: 'text' },
      { k: 'claimNo', label: 'Claim number', type: 'text' },
      { k: 'adjuster', label: 'Adjuster meeting', type: 'date' }
    ],
    projectStages: ['Materials ordered', 'Tear-off', 'Dry-in', 'Install', 'Final and cleanup'],
    checklist: ['Permit posted on site', 'Material delivery checked against order', 'Decking inspected, bad sheets replaced', 'Underlayment and ice barrier down', 'Flashing and pipe boots replaced', 'Ridge vent and caps installed', 'Magnet sweep of yard and drive', 'Final photos uploaded', 'Customer walkthrough signed'],
    apptTypes: ['Roof inspection', 'Adjuster meeting', 'Estimate review', 'Material delivery', 'Install day', 'Final walkthrough'],
    crews: [['Crew Ridge', 'Foreman Luis M.'], ['Crew Valley', 'Foreman Terrence B.'], ['Inspection team', 'Inspector Kayla S.'], ['Repair truck', 'Tech Jared N.']],
    tracker: {
      key: 'claims', label: 'Insurance claims', singular: 'claim', icon: 'shield',
      intro: 'Every insurance-related job, from first notice of loss to carrier approval.',
      fields: [
        { k: 'customer', label: 'Customer', type: 'customer', req: true },
        { k: 'carrier', label: 'Carrier', type: 'text', req: true },
        { k: 'claimNo', label: 'Claim number', type: 'text' },
        { k: 'damage', label: 'Damage type', type: 'select', options: ['Hail', 'Wind', 'Fallen tree', 'Hail and wind'] },
        { k: 'adjusterName', label: 'Adjuster', type: 'text' },
        { k: 'meeting', label: 'Adjuster meeting', type: 'date' },
        { k: 'approved', label: 'Approved amount', type: 'money' }
      ],
      title: 'customer', sub: 'carrier', date: 'meeting', dateLabel: 'Adjuster meeting',
      statuses: [{ k: 'filed', label: 'Claim filed', tone: 'neutral' }, { k: 'meeting', label: 'Adjuster meeting set', tone: 'info' }, { k: 'supplement', label: 'Supplement requested', tone: 'warn' }, { k: 'approved', label: 'Approved', tone: 'good' }, { k: 'denied', label: 'Denied', tone: 'bad' }],
      attention: 'supplement', attentionText: 'claims waiting on a supplement',
      appt: { label: 'Add adjuster meeting to schedule', type: 1 }
    },
    site: {
      subhead: 'Storm-rated roofing installed by our own crews across the Tennessee Valley, with inspections booked inside 48 hours.',
      cta: 'Get a roof estimate',
      services: [['Roof replacement', 'Architectural shingle and standing-seam metal systems, torn off and installed in one to two days.'], ['Storm damage repair', 'Emergency tarping the same day, then a documented repair your insurer can follow.'], ['Roof inspections', 'A 21-point inspection with photos, delivered the day we visit.'], ['Gutters and exteriors', 'Seamless gutters, guards, fascia and siding repair.']],
      faqs: [['How long does a replacement take?', 'Most homes are torn off and re-roofed in one day. Larger or steeper roofs take two.'], ['Will you meet my insurance adjuster?', 'Yes. We attend the adjuster meeting and walk the roof with them.'], ['Do you offer a warranty?', 'Sample text: a workmanship warranty is included with every full replacement.']],
      testimonials: [['Renee C.', 'Madison', 'They tarped the roof the night of the storm and met the adjuster two days later.'], ['Oscar L.', 'Hampton Cove', 'Crew showed up at seven, gone by five, and I could not find a single nail in the yard.'], ['Priscilla W.', 'Athens', 'The inspection photos made the whole claim simple.']],
      areas: ['Huntsville', 'Madison', 'Hampton Cove', 'Harvest', 'Meridianville', 'Owens Cross Roads', 'Athens'],
      portfolio: [['Slate-look shingle replacement', 'Madison', 'Replacement', true], ['Standing-seam metal farmhouse', 'Harvest', 'Metal', true], ['Hail restoration, 42 squares', 'Hampton Cove', 'Storm', true], ['Church re-roof', 'Athens', 'Commercial', false]]
    },
    revenue: [186000, 212000, 248000, 231000, 204000], revenueBase: 172000,
    customers: [
      ['Renee Calloway', 'Madison', '118 Hickory Bend', 'Residential'],
      ['Oscar Lindgren', 'Hampton Cove', '2740 Cove Creek Drive', 'Residential'],
      ['Priscilla Wynn', 'Athens', '506 Market Street', 'Residential'],
      ['Bao Tran', 'Harvest', '91 Wheatfield Lane', 'Residential'],
      ['Mount Olive Fellowship Hall', 'Meridianville', '12080 Patterson Lane', 'Commercial'],
      ['Gwen and Hal Stovall', 'Huntsville', '3415 Monte Sano Boulevard', 'Residential'],
      ['Darius Whitaker', 'Owens Cross Roads', '77 Sutton Road', 'Residential'],
      ['Ines Carvalho', 'Madison', '205 Shelton Road', 'Residential'],
      ['Tobias Renner', 'Huntsville', '1409 Locust Avenue', 'Residential'],
      ['Northgate Storage LLC', 'Huntsville', '6200 Pulaski Pike', 'Commercial'],
      ['Felicity Okoro', 'Harvest', '14 Barley Court', 'Residential']
    ],
    leads: [
      ['Marcy Hollins', 'Madison', 'Storm damage repair', 1, 0, 0, 14800, 'Shingles in the yard after Thursday night. Small stain on the hallway ceiling this morning.', { insured: 'Claim not filed yet', carrier: 'Valley Mutual (sample)', claimNo: '', adjuster: null }, null],
      ['Ezra Blackwood', 'Harvest', 'Full roof replacement', 0, 0, 0, 19600, 'Used the estimator on your site. Roof is 22 years old, two layers.', { insured: 'No claim', carrier: '', claimNo: '', adjuster: null }, null],
      ['Simone Dufresne', 'Huntsville', 'Roof inspection', 3, 0, 1, 0, 'Buying a house on Monte Sano and the inspector flagged the roof.', { insured: 'No claim', carrier: '', claimNo: '', adjuster: null }, null],
      ['Calvin Odom', 'Hampton Cove', 'Storm damage repair', 2, 1, 2, 17200, 'My agent said to get a contractor out before the adjuster comes.', { insured: 'Claim filed', carrier: 'Homestead Assurance (sample)', claimNo: 'HA-48-220917', adjuster: 3 }, null],
      ['Yolanda Pruett', 'Athens', 'Metal roofing', 4, 1, 3, 31500, 'Saw your sign on the Wynn house. Want a price on standing seam.', { insured: 'No claim', carrier: '', claimNo: '', adjuster: null }, null],
      ['Felicity Okoro', 'Harvest', 'Storm damage repair', 1, 2, 5, 16400, 'Hail dents on the vents and gutters. Neighbors are all getting new roofs.', { insured: 'Claim filed', carrier: 'Valley Mutual (sample)', claimNo: 'VM-7731045', adjuster: 1 }, 10],
      ['Tobias Renner', 'Huntsville', 'Full roof replacement', 5, 2, 6, 22300, 'Renee Calloway gave me your number.', { insured: 'No claim', carrier: '', claimNo: '', adjuster: null }, 8],
      ['Ines Carvalho', 'Madison', 'Full roof replacement', 0, 3, 9, 18900, 'Three-tab shingles from 2004. Would like architectural, charcoal.', { insured: 'No claim', carrier: '', claimNo: '', adjuster: null }, 7],
      ['Northgate Storage LLC', 'Huntsville', 'Storm damage repair', 2, 3, 12, 86000, 'Wind lifted the metal on buildings C and D.', { insured: 'Claim approved', carrier: 'Ridgeline Commercial (sample)', claimNo: 'RC-C-104558', adjuster: -4 }, 9],
      ['Darius Whitaker', 'Owens Cross Roads', 'Full roof replacement', 1, 4, 20, 21400, 'Approved by insurance, ready to schedule.', { insured: 'Claim approved', carrier: 'Homestead Assurance (sample)', claimNo: 'HA-48-219006', adjuster: -11 }, 6],
      ['Gwen and Hal Stovall', 'Huntsville', 'Gutters and guards', 3, 4, 25, 4800, 'Six-inch gutters with guards, whole house.', { insured: 'No claim', carrier: '', claimNo: '', adjuster: null }, 5],
      ['Brent Maddox', 'Meridianville', 'Siding repair', 4, 5, 18, 2200, 'Went with a handyman for the siding.', { insured: 'No claim', carrier: '', claimNo: '', adjuster: null }, null],
      ['Lorna Fitch', 'Madison', 'Roof inspection', 3, 1, 1, 0, 'Annual inspection before winter.', { insured: 'No claim', carrier: '', claimNo: '', adjuster: null }, null]
    ],
    estimates: [
      [7, 'Carvalho full replacement, 28 squares', 'sent', 4, [['M', 'Architectural shingles, charcoal', 28, 'sq', 148], ['M', 'Synthetic underlayment and ice barrier', 28, 'sq', 42], ['L', 'Tear-off and install labor', 28, 'sq', 165], ['M', 'Ridge vent, flashing and pipe boots', 1, 'lot', 1180], ['O', 'Disposal and permit', 1, 'lot', 860]]],
      [9, 'Northgate Storage, buildings C and D metal', 'viewed', 7, [['M', '26-gauge R-panel, galvalume', 9200, 'sq ft', 3.4], ['L', 'Panel removal and install', 9200, 'sq ft', 2.9], ['M', 'Trim, closures and fasteners', 1, 'lot', 6400], ['O', 'Lift rental', 6, 'day', 420]]],
      [6, 'Whitaker insurance replacement', 'approved', 2, [['M', 'Class 4 impact-rated shingles', 31, 'sq', 172], ['L', 'Tear-off and install labor', 31, 'sq', 165], ['M', 'Seamless gutters, 6 inch', 180, 'ft', 11], ['O', 'Disposal and permit', 1, 'lot', 910]]],
      [10, 'Okoro hail restoration', 'draft', 1, [['M', 'Architectural shingles, weathered wood', 24, 'sq', 148], ['L', 'Tear-off and install labor', 24, 'sq', 165], ['M', 'Box vents and turtle vents', 8, 'ea', 46]]],
      [8, 'Renner replacement with decking allowance', 'sent', 5, [['M', 'Architectural shingles, slate grey', 33, 'sq', 148], ['M', 'Decking replacement allowance', 12, 'sheet', 68], ['L', 'Tear-off and install labor', 33, 'sq', 165], ['O', 'Disposal and permit', 1, 'lot', 940]]],
      [5, 'Stovall gutters and guards', 'approved', 19, [['M', 'Seamless aluminium gutters, 6 inch', 214, 'ft', 11], ['M', 'Micro-mesh guards', 214, 'ft', 8.5], ['L', 'Install labor', 14, 'hr', 72]]],
      [4, 'Fellowship hall re-roof, low-slope section', 'declined', 30, [['M', 'TPO membrane, 60 mil', 3800, 'sq ft', 2.6], ['L', 'Membrane install', 3800, 'sq ft', 2.2], ['O', 'Crane and disposal', 1, 'lot', 2900]]]
    ],
    projects: [
      [6, 'Whitaker replacement, 31 sq', 0, 21400, 3, 5, [0], 0, {}],
      [0, 'Calloway hail restoration', 3, 18600, -1, 0, [0], 5, {}],
      [1, 'Lindgren standing seam', 1, 34200, 0, 3, [1], 2, {}],
      [5, 'Stovall gutters and guards', 4, 4800, -3, -1, [3], 8, {}],
      [2, 'Wynn replacement and chimney flashing', 2, 16900, -1, 1, [1], 4, {}],
      [3, 'Tran repair, valley leak', 4, 2350, -6, -5, [3], 9, {}]
    ],
    appts: [
      [-2, '09:00', 60, 0, 'Roof inspection, Tobias Renner', 2, 8, null], [-1, '13:00', 45, 1, 'Adjuster meeting, Northgate Storage', 2, 9, null],
      [0, '07:00', 600, 4, 'Install day, Calloway', 0, 0, 1], [0, '07:30', 540, 4, 'Tear-off, Lindgren', 1, 1, 2], [0, '09:30', 60, 0, 'Roof inspection, Marcy Hollins', 2, null, null], [0, '14:00', 45, 2, 'Estimate review, Ines Carvalho', 2, 7, null],
      [1, '10:00', 60, 1, 'Adjuster meeting, Felicity Okoro', 2, 10, null], [1, '08:00', 240, 4, 'Dry-in and flashing, Wynn', 1, 2, 4], [2, '11:00', 60, 0, 'Roof inspection, Simone Dufresne', 2, null, null],
      [3, '09:00', 60, 1, 'Adjuster meeting, Calvin Odom', 2, null, null], [3, '07:00', 60, 3, 'Material delivery, Whitaker', 0, 6, 0], [4, '07:00', 600, 4, 'Install day, Whitaker', 0, 6, 0],
      [6, '15:00', 30, 5, 'Final walkthrough, Lindgren', 1, 1, 2], [9, '10:00', 60, 0, 'Roof inspection, Yolanda Pruett', 2, null, null]
    ],
    trackerRows: [
      { customer: 10, carrier: 'Valley Mutual (sample)', claimNo: 'VM-7731045', damage: 'Hail', adjusterName: 'Paul G.', meeting_d: 1, approved: 0, status: 'meeting' },
      { customer: 6, carrier: 'Homestead Assurance (sample)', claimNo: 'HA-48-219006', damage: 'Hail and wind', adjusterName: 'Sharon T.', meeting_d: -11, approved: 21400, status: 'approved' },
      { customer: 9, carrier: 'Ridgeline Commercial (sample)', claimNo: 'RC-C-104558', damage: 'Wind', adjusterName: 'Martin E.', meeting_d: -4, approved: 71200, status: 'supplement' },
      { customer: 0, carrier: 'Valley Mutual (sample)', claimNo: 'VM-7728810', damage: 'Hail', adjusterName: 'Paul G.', meeting_d: -16, approved: 18600, status: 'approved' },
      { customer: 3, carrier: 'Southern Hearth (sample)', claimNo: 'SH-2290-551', damage: 'Fallen tree', adjusterName: 'Not assigned', meeting_d: null, approved: 0, status: 'filed' },
      { customer: 2, carrier: 'Homestead Assurance (sample)', claimNo: 'HA-48-218340', damage: 'Wind', adjusterName: 'Sharon T.', meeting_d: -22, approved: 0, status: 'denied' }
    ]
  };

  /* ───────────────────────── 03 Clearwell: HVAC and plumbing ───────────────────────── */
  CFG['clearwell'] = {
    user: { name: 'Marisol P.', role: 'Dispatcher' },
    labels: {
      leads: 'Requests', lead: 'Request', estimates: 'Quotes', estimate: 'Quote',
      projects: 'Service tickets', project: 'Ticket', schedule: 'Dispatch', appt: 'Visit',
      crews: 'Technicians', crew: 'Technician', board: 'Dispatch board', customers: 'Customers', customer: 'Customer',
      stage: 'Status', checklist: 'Ticket closeout', kpiProjects: 'Open service tickets'
    },
    defaultCalView: 'board',
    taxRate: 10,
    leadStages: ['New request', 'Triaged', 'Visit scheduled', 'Quote sent', 'Booked', 'Closed, no work'],
    wonStage: 4, lostStage: 5,
    sources: ['Home Comfort Advisor (website)', 'Phone call', 'Membership reminder', 'Google Local Services', 'Neighbor referral', 'Emergency line'],
    services: ['AC repair', 'Heat pump replacement', 'Furnace tune-up', 'Water heater', 'Drain clearing', 'Leak repair', 'Indoor air quality'],
    leadFields: [
      { k: 'urgency', label: 'Urgency', type: 'select', options: ['Emergency, no heat or water', 'Within 24 hours', 'This week', 'Flexible'] },
      { k: 'system', label: 'Equipment', type: 'text' },
      { k: 'member', label: 'Member', type: 'select', options: ['Not a member', 'Comfort Club', 'Comfort Club Plus'] }
    ],
    projectStages: ['Unassigned', 'Dispatched', 'On site', 'Parts ordered', 'Completed'],
    checklist: ['Arrival text sent to customer', 'Diagnosis recorded with photos', 'Options reviewed with customer', 'Repair completed and tested', 'Work area cleaned', 'Invoice reviewed with customer'],
    apptTypes: ['Diagnostic visit', 'Repair', 'Install', 'Membership tune-up', 'Emergency call', 'Follow-up'],
    crews: [['Andre W.', 'HVAC lead tech, Van 4'], ['Keisha R.', 'HVAC tech, Van 7'], ['Miguel S.', 'Master plumber, Van 2'], ['Hannah J.', 'Plumbing tech, Van 5'], ['Install crew', 'Rob D. and Tyrell A.']],
    tracker: {
      key: 'memberships', label: 'Memberships', singular: 'membership', icon: 'badge',
      intro: 'Maintenance plan members, renewal dates and the tune-ups that are coming due.',
      fields: [
        { k: 'customer', label: 'Member', type: 'customer', req: true },
        { k: 'plan', label: 'Plan', type: 'select', options: ['Comfort Club', 'Comfort Club Plus'], req: true },
        { k: 'system', label: 'Equipment covered', type: 'text' },
        { k: 'tuneup', label: 'Next tune-up due', type: 'date' },
        { k: 'renewal', label: 'Renews on', type: 'date' },
        { k: 'annual', label: 'Annual price', type: 'money' }
      ],
      title: 'customer', sub: 'plan', date: 'tuneup', dateLabel: 'Tune-up due', date2: 'renewal', date2Label: 'Renews',
      statuses: [{ k: 'active', label: 'Active', tone: 'good' }, { k: 'tuneup', label: 'Tune-up due', tone: 'warn' }, { k: 'renewal', label: 'Renewal due', tone: 'info' }, { k: 'lapsed', label: 'Lapsed', tone: 'bad' }],
      attention: 'tuneup', attentionText: 'members with a tune-up due',
      appt: { label: 'Schedule tune-up', type: 3 }
    },
    site: {
      subhead: 'Heating, cooling and plumbing service across the River Region, with live technician tracking and upfront pricing.',
      cta: 'Book a technician',
      services: [['Heating and cooling repair', 'Same-day diagnostics for heat pumps, furnaces and air conditioners.'], ['System replacement', 'Right-sized equipment with a load calculation, installed in a day.'], ['Plumbing', 'Water heaters, leak repair, drain clearing and repiping.'], ['Comfort Club membership', 'Two tune-ups a year, priority scheduling and member pricing.']],
      faqs: [['Do you charge for a diagnostic visit?', 'Sample text: the diagnostic fee is waived when you approve the repair.'], ['How fast can a technician arrive?', 'Most requests are scheduled the same or next day. Members are scheduled first.'], ['What does a tune-up include?', 'A 20-point check of refrigerant, electrical, airflow and drain lines.']],
      testimonials: [['Latoya B.', 'Prattville', 'I watched the van on the map and Andre was at the door when it said he would be.'], ['Gene M.', 'Pike Road', 'Three options, plain prices, no pressure. Heat was back on by supper.'], ['Ruthanne D.', 'Wetumpka', 'The membership has paid for itself twice.']],
      areas: ['Montgomery', 'Prattville', 'Pike Road', 'Millbrook', 'Wetumpka', 'Deatsville'],
      portfolio: [['Heat pump replacement, 4 ton', 'Pike Road', 'HVAC', true], ['Tankless water heater conversion', 'Prattville', 'Plumbing', true], ['Whole-home repipe', 'Montgomery', 'Plumbing', false], ['Zoned ductless install', 'Millbrook', 'HVAC', true]]
    },
    revenue: [98000, 124000, 131000, 107000, 112000], revenueBase: 104000,
    customers: [
      ['Latoya Bennett', 'Prattville', '412 Sweetgum Court', 'Residential'],
      ['Gene Mabry', 'Pike Road', '88 Bridle Path', 'Residential'],
      ['Ruthanne Dobbs', 'Wetumpka', '1509 Coosa River Road', 'Residential'],
      ['Arjun Mehta', 'Montgomery', '2734 Fairview Avenue', 'Residential'],
      ['Capitol Heights Dental', 'Montgomery', '1820 Madison Avenue', 'Commercial'],
      ['Wendell Pickens', 'Millbrook', '63 Grandview Road', 'Residential'],
      ['Sofia Estrada', 'Montgomery', '915 Cloverdale Road', 'Residential'],
      ['Harold and June Teague', 'Prattville', '207 Autauga Street', 'Residential'],
      ['Nadia Karimi', 'Pike Road', '14 Longleaf Trace', 'Residential'],
      ['Old Cloverdale Bakery', 'Montgomery', '1048 East Fairview Avenue', 'Commercial'],
      ['Curtis Lowery', 'Wetumpka', '330 Bridge Street', 'Residential'],
      ['Bernadette Sims', 'Millbrook', '45 Deer Run', 'Residential']
    ],
    leads: [
      ['Trevor Nash', 'Montgomery', 'AC repair', 5, 0, 0, 480, 'Heat pump is running but blowing cold air. Two small kids in the house.', { urgency: 'Emergency, no heat or water', system: 'Heat pump, about 11 years old', member: 'Not a member' }, null],
      ['Bernadette Sims', 'Millbrook', 'Water heater', 0, 0, 0, 2400, 'Advisor said my water heater may be near end of life. Rusty water on hot side.', { urgency: 'This week', system: '50 gal gas tank, 2011', member: 'Comfort Club' }, 11],
      ['Paloma Reyes', 'Prattville', 'Drain clearing', 1, 0, 0, 320, 'Kitchen sink backing up into the dishwasher.', { urgency: 'Within 24 hours', system: '', member: 'Not a member' }, null],
      ['Curtis Lowery', 'Wetumpka', 'Furnace tune-up', 2, 1, 1, 0, 'Replying to the reminder text, mornings are best.', { urgency: 'Flexible', system: 'Gas furnace, 80k BTU', member: 'Comfort Club' }, 10],
      ['Old Cloverdale Bakery', 'Montgomery', 'Leak repair', 1, 1, 1, 900, 'Slow leak under the three-compartment sink.', { urgency: 'Within 24 hours', system: '', member: 'Not a member' }, 9],
      ['Nadia Karimi', 'Pike Road', 'Indoor air quality', 0, 2, 2, 1800, 'Asthma in the family, interested in filtration and a humidifier.', { urgency: 'Flexible', system: 'Two systems, upstairs and down', member: 'Comfort Club Plus' }, 8],
      ['Dwayne Ferris', 'Montgomery', 'Heat pump replacement', 3, 2, 3, 11800, 'Unit is 18 years old and the last repair quote was high.', { urgency: 'This week', system: '3.5 ton split heat pump', member: 'Not a member' }, null],
      ['Sofia Estrada', 'Montgomery', 'Heat pump replacement', 0, 3, 5, 13400, 'Would like quotes for a variable-speed system.', { urgency: 'Flexible', system: '4 ton heat pump, 2007', member: 'Not a member' }, 6],
      ['Capitol Heights Dental', 'Montgomery', 'Water heater', 1, 3, 6, 5200, 'Need a tankless option for the sterilisation room.', { urgency: 'This week', system: 'Commercial 40 gal electric', member: 'Not a member' }, 4],
      ['Wendell Pickens', 'Millbrook', 'Heat pump replacement', 4, 4, 9, 12600, 'Gene Mabry recommended you. Ready to go ahead.', { urgency: 'This week', system: '3 ton heat pump', member: 'Not a member' }, 5],
      ['Harold and June Teague', 'Prattville', 'Leak repair', 1, 4, 4, 640, 'Hose bib leaking inside the wall.', { urgency: 'Within 24 hours', system: '', member: 'Comfort Club' }, 7],
      ['Lena Voss', 'Pike Road', 'AC repair', 3, 5, 12, 0, 'Breaker was tripped, fixed itself.', { urgency: 'Flexible', system: '', member: 'Not a member' }, null]
    ],
    estimates: [
      [6, 'Estrada variable-speed heat pump, 4 ton', 'sent', 3, [['M', 'Variable-speed heat pump and air handler', 1, 'ea', 8650], ['M', 'Line set, pad and smart thermostat', 1, 'lot', 1240], ['L', 'Install crew, one day', 16, 'hr', 115], ['O', 'Permit and refrigerant recovery', 1, 'lot', 385]]],
      [4, 'Capitol Heights Dental tankless conversion', 'viewed', 4, [['M', 'Commercial tankless water heater', 1, 'ea', 2890], ['M', 'Venting, valves and gas line', 1, 'lot', 760], ['L', 'Plumber labor', 9, 'hr', 128], ['O', 'Permit', 1, 'ea', 140]]],
      [5, 'Pickens heat pump replacement, 3 ton', 'approved', 5, [['M', 'Two-stage heat pump and air handler', 1, 'ea', 7480], ['M', 'Duct transition and pad', 1, 'lot', 620], ['L', 'Install crew, one day', 16, 'hr', 115], ['O', 'Permit and haul-away', 1, 'lot', 340]]],
      [8, 'Karimi filtration and humidifier', 'draft', 1, [['M', 'Media air cleaner, two systems', 2, 'ea', 495], ['M', 'Steam humidifier', 1, 'ea', 980], ['L', 'Technician labor', 5, 'hr', 115]]],
      [11, 'Sims water heater replacement', 'draft', 0, [['M', '50 gal gas water heater', 1, 'ea', 1180], ['M', 'Expansion tank, pan and connectors', 1, 'lot', 210], ['L', 'Plumber labor', 4, 'hr', 128], ['O', 'Haul-away', 1, 'ea', 60]]],
      [1, 'Mabry duct sealing and attic insulation', 'declined', 21, [['M', 'Blown insulation, R-38', 1400, 'sq ft', 1.35], ['L', 'Duct sealing labor', 8, 'hr', 115]]],
      [7, 'Teague hose bib and wall repair', 'approved', 2, [['M', 'Frost-free hose bib and fittings', 1, 'lot', 96], ['L', 'Plumber labor', 3, 'hr', 128], ['O', 'Drywall patch', 1, 'ea', 160]]]
    ],
    projects: [
      [5, 'Heat pump replacement, 3 ton', 1, 12600, 0, 0, [4], 1, { ticket: 'Install' }],
      [7, 'Hose bib leak inside wall', 2, 640, 0, 0, [2], 3, { ticket: 'Plumbing repair' }],
      [0, 'No cooling upstairs, capacitor', 3, 420, -2, 2, [0], 3, { ticket: 'HVAC repair' }],
      [9, 'Leak under three-compartment sink', 0, 900, 0, 1, [], 0, { ticket: 'Plumbing repair' }],
      [3, 'Annual furnace tune-up', 4, 0, -1, -1, [1], 6, { ticket: 'Membership tune-up' }],
      [2, 'Water heater pilot will not stay lit', 1, 380, 0, 0, [3], 1, { ticket: 'Plumbing repair' }],
      [10, 'Furnace tune-up, Comfort Club', 0, 0, 1, 1, [], 0, { ticket: 'Membership tune-up' }]
    ],
    appts: [
      [-1, '09:00', 60, 3, 'Furnace tune-up, Arjun Mehta', 1, 3, 4], [-1, '13:00', 90, 0, 'No cooling, Latoya Bennett', 0, 0, 2],
      [0, '08:00', 480, 2, 'Heat pump install, Wendell Pickens', 4, 5, 0], [0, '08:30', 90, 1, 'Hose bib repair, Teague', 2, 7, 1], [0, '09:00', 60, 4, 'No heat, Trevor Nash', 0, null, null], [0, '10:30', 60, 0, 'Pilot light, Ruthanne Dobbs', 3, 2, 5], [0, '11:30', 60, 3, 'Tune-up, Gene Mabry', 1, 1, null], [0, '13:30', 60, 0, 'Sink backing up, Paloma Reyes', 2, null, null], [0, '14:00', 90, 0, 'Air quality consult, Nadia Karimi', 1, 8, null],
      [1, '08:00', 60, 3, 'Furnace tune-up, Curtis Lowery', 1, 10, 6], [1, '10:00', 90, 1, 'Sink leak, Old Cloverdale Bakery', 3, 9, 3], [2, '09:00', 120, 1, 'Capacitor and contactor, Bennett', 0, 0, 2],
      [3, '13:00', 60, 0, 'Replacement quote visit, Dwayne Ferris', 0, null, null], [5, '08:00', 240, 2, 'Water heater install, Bernadette Sims', 2, 11, null], [7, '09:00', 60, 5, 'Follow-up, Pickens install', 4, 5, 0]
    ],
    trackerRows: [
      { customer: 0, plan: 'Comfort Club', system: '3 ton heat pump, 2019', tuneup_d: 6, renewal_d: 140, annual: 189, status: 'tuneup' },
      { customer: 1, plan: 'Comfort Club Plus', system: 'Two heat pumps and tankless heater', tuneup_d: 0, renewal_d: 64, annual: 329, status: 'active' },
      { customer: 2, plan: 'Comfort Club', system: 'Gas furnace and AC, 2015', tuneup_d: 12, renewal_d: 18, annual: 189, status: 'renewal' },
      { customer: 3, plan: 'Comfort Club', system: 'Gas furnace, 2017', tuneup_d: 180, renewal_d: 210, annual: 189, status: 'active' },
      { customer: 7, plan: 'Comfort Club', system: 'Heat pump, 2012', tuneup_d: 3, renewal_d: 95, annual: 189, status: 'tuneup' },
      { customer: 8, plan: 'Comfort Club Plus', system: 'Two systems, upstairs and down', tuneup_d: 30, renewal_d: 300, annual: 329, status: 'active' },
      { customer: 10, plan: 'Comfort Club', system: 'Gas furnace, 80k BTU', tuneup_d: 1, renewal_d: 44, annual: 189, status: 'tuneup' },
      { customer: 11, plan: 'Comfort Club', system: 'Heat pump and gas water heater', tuneup_d: 45, renewal_d: 8, annual: 189, status: 'renewal' },
      { customer: 6, plan: 'Comfort Club', system: '4 ton heat pump, 2007', tuneup_d: -40, renewal_d: -25, annual: 189, status: 'lapsed' }
    ]
  };

  /* ───────────────────────── 04 Fernhollow: landscaping ───────────────────────── */
  CFG['fernhollow'] = {
    user: { name: 'Juniper A.', role: 'Studio coordinator' },
    labels: {
      leads: 'Inquiries', lead: 'Inquiry', estimates: 'Design proposals', estimate: 'Proposal',
      projects: 'Design projects', project: 'Project', schedule: 'Crew schedule', appt: 'Visit',
      crews: 'Crews', crew: 'Crew', board: 'Crew board', customers: 'Clients', customer: 'Client',
      stage: 'Phase', checklist: 'Project checklist', kpiProjects: 'Gardens in progress'
    },
    taxRate: 10,
    leadStages: ['New inquiry', 'Consultation', 'Concept presented', 'Proposal sent', 'Signed', 'Passed'],
    wonStage: 4, lostStage: 5,
    sources: ['Dream Backyard Planner (website)', 'Garden tour', 'Client referral', 'Instagram', 'Nursery partner', 'Houzz profile'],
    services: ['Full landscape design', 'Outdoor kitchen', 'Pool surround', 'Planting plan', 'Garden maintenance', 'Lighting and irrigation'],
    leadFields: [
      { k: 'style', label: 'Garden style', type: 'select', options: ['Coastal cottage', 'Formal', 'Native and naturalistic', 'Modern courtyard'] },
      { k: 'size', label: 'Property size', type: 'text' },
      { k: 'maintenance', label: 'Wants maintenance plan', type: 'select', options: ['Yes', 'Maybe', 'No'] }
    ],
    projectStages: ['Concept', 'Planting plan', 'Hardscape build', 'Planting', 'Grow-in care'],
    checklist: ['Site survey and soil test complete', 'Concept approved by client', 'Planting plan and plant list signed off', 'Utilities located and marked', 'Hardscape installed', 'Irrigation zones tested', 'Plants installed and mulched', 'Lighting aimed at dusk', 'Care guide delivered to client'],
    apptTypes: ['Garden consultation', 'Concept presentation', 'Build day', 'Planting day', 'Maintenance visit', 'Grow-in check'],
    crews: [['Live Oak crew', 'Lead Mateo C., hardscape'], ['Magnolia crew', 'Lead Shanice T., planting'], ['Maintenance A', 'Lead Brody K., Eastern Shore route'], ['Maintenance B', 'Lead Ivy L., Foley route'], ['Design studio', 'Designer Wren O.']],
    tracker: {
      key: 'routes', label: 'Maintenance routes', singular: 'maintenance plan', icon: 'route',
      intro: 'Recurring garden care. Each property has a day, a crew and a next visit.',
      fields: [
        { k: 'customer', label: 'Property', type: 'customer', req: true },
        { k: 'plan', label: 'Plan', type: 'select', options: ['Weekly garden care', 'Biweekly garden care', 'Monthly irrigation and lighting check', 'Seasonal colour rotation'], req: true },
        { k: 'day', label: 'Route day', type: 'select', options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
        { k: 'crew', label: 'Crew', type: 'crew' },
        { k: 'next', label: 'Next visit', type: 'date' },
        { k: 'monthly', label: 'Monthly price', type: 'money' }
      ],
      title: 'customer', sub: 'plan', date: 'next', dateLabel: 'Next visit', groupBy: 'day',
      statuses: [{ k: 'on', label: 'On schedule', tone: 'good' }, { k: 'weather', label: 'Weather delay', tone: 'warn' }, { k: 'paused', label: 'Paused', tone: 'neutral' }],
      attention: 'weather', attentionText: 'maintenance visits delayed by weather',
      appt: { label: 'Add next visit to schedule', type: 4 },
      complete: { label: 'Mark visit complete', days: 7 }
    },
    site: {
      subhead: 'Gardens, terraces and outdoor rooms designed for the Eastern Shore, then built and cared for by our own crews.',
      cta: 'Plan your backyard',
      services: [['Landscape design', 'A measured concept, planting plan and 3D views before a shovel goes in.'], ['Outdoor living', 'Kitchens, fire features, pergolas and pool surrounds in stone and cypress.'], ['Planting', 'Native and coastal-tolerant plants, sourced from growers we know.'], ['Garden care', 'Weekly and biweekly maintenance by a crew that knows your garden.']],
      faqs: [['When is the best time to plant?', 'Autumn through early spring is ideal on the Gulf Coast. Roots establish before summer heat.'], ['Do you maintain gardens you did not build?', 'Yes, after a walkthrough to understand what is planted and how it has been cared for.'], ['How long does a design take?', 'Concept to signed planting plan usually takes four to six weeks.']],
      testimonials: [['Margot E.', 'Fairhope', 'We use the back garden every evening now. It feels like it has always been there.'], ['Clifton R.', 'Point Clear', 'The crew that planted it is the crew that looks after it.'], ['Asha N.', 'Daphne', 'Wren listened first and drew second.']],
      areas: ['Fairhope', 'Daphne', 'Spanish Fort', 'Point Clear', 'Montrose', 'Foley'],
      portfolio: [['Bayfront terrace and firepit', 'Point Clear', 'Outdoor living', true], ['Courtyard pool surround', 'Fairhope', 'Pool', true], ['Native meadow front garden', 'Daphne', 'Planting', true], ['Cypress pergola kitchen', 'Spanish Fort', 'Outdoor living', false]]
    },
    revenue: [74000, 96000, 108000, 89000, 81000],
    customers: [
      ['Margot Ellery', 'Fairhope', '212 Magnolia Avenue', 'Residential'],
      ['Clifton Rousseau', 'Point Clear', '17400 Scenic Highway 98', 'Residential'],
      ['Asha Nair', 'Daphne', '38 Lake Forest Boulevard', 'Residential'],
      ['The Pemberton Inn', 'Fairhope', '9 South Section Street', 'Commercial'],
      ['Beau and Lottie Graves', 'Spanish Fort', '611 Blakeley Ridge', 'Residential'],
      ['Odessa Franklin', 'Montrose', '25 Rock Creek Road', 'Residential'],
      ['Julian Aldridge', 'Fairhope', '404 Fels Avenue', 'Residential'],
      ['Mirabel Santos', 'Daphne', '120 Bayview Drive', 'Residential'],
      ['Rock Creek Homeowners Association', 'Fairhope', '1 Clubhouse Drive', 'Commercial'],
      ['Theo Lachlan', 'Foley', '880 Juniper Street', 'Residential'],
      ['Winifred Boone', 'Point Clear', '15200 Battles Road', 'Residential']
    ],
    leads: [
      ['Camille Auclair', 'Fairhope', 'Full landscape design', 0, 0, 0, 68000, 'Sent my planner board. Shady back garden, want a place to eat outside and less lawn.', { style: 'Coastal cottage', size: 'About a third of an acre', maintenance: 'Maybe' }, null],
      ['Desmond Yates', 'Spanish Fort', 'Outdoor kitchen', 3, 0, 1, 42000, 'Saw the cypress pergola kitchen. Something like that off our porch?', { style: 'Modern courtyard', size: 'Half acre', maintenance: 'No' }, null],
      ['Winifred Boone', 'Point Clear', 'Garden maintenance', 2, 0, 1, 7200, 'Clifton says your crew is careful with old camellias. I have forty of them.', { style: 'Formal', size: 'Two acres', maintenance: 'Yes' }, 10],
      ['Greta Holmberg', 'Daphne', 'Planting plan', 1, 1, 3, 12500, 'Met Wren on the garden tour. Front beds need rethinking.', { style: 'Native and naturalistic', size: 'Quarter acre', maintenance: 'Maybe' }, null],
      ['Theo Lachlan', 'Foley', 'Pool surround', 0, 1, 4, 54000, 'Pool goes in next month, need the surround and planting designed.', { style: 'Modern courtyard', size: 'Half acre', maintenance: 'Yes' }, 9],
      ['Mirabel Santos', 'Daphne', 'Full landscape design', 5, 2, 8, 96000, 'New build, blank lot with bay view.', { style: 'Native and naturalistic', size: 'One acre', maintenance: 'Yes' }, 7],
      ['Julian Aldridge', 'Fairhope', 'Lighting and irrigation', 2, 2, 9, 14800, 'Path lighting and drip irrigation for existing beds.', { style: 'Coastal cottage', size: 'Quarter acre', maintenance: 'No' }, 6],
      ['Rock Creek Homeowners Association', 'Fairhope', 'Garden maintenance', 4, 3, 12, 38400, 'Entrance beds and clubhouse grounds, annual contract.', { style: 'Formal', size: 'Common areas', maintenance: 'Yes' }, 8],
      ['Odessa Franklin', 'Montrose', 'Outdoor kitchen', 0, 3, 14, 61000, 'Kitchen, firepit and a gravel terrace under the oaks.', { style: 'Coastal cottage', size: 'One acre', maintenance: 'Maybe' }, 5],
      ['Beau and Lottie Graves', 'Spanish Fort', 'Full landscape design', 2, 4, 30, 118000, 'Whole property, phased over two seasons.', { style: 'Native and naturalistic', size: 'Two acres', maintenance: 'Yes' }, 4],
      ['The Pemberton Inn', 'Fairhope', 'Planting plan', 3, 4, 41, 26500, 'Courtyard refresh before spring wedding season.', { style: 'Formal', size: 'Courtyard', maintenance: 'Yes' }, 3],
      ['Silas Monroe', 'Foley', 'Planting plan', 3, 5, 17, 3000, 'Only wanted sod, referred to a lawn company.', { style: '', size: '', maintenance: 'No' }, null]
    ],
    estimates: [
      [5, 'Franklin kitchen, firepit and gravel terrace', 'sent', 5, [['M', 'Bluestone, gravel and edging', 1, 'lot', 14800], ['M', 'Outdoor kitchen cabinetry and grill', 1, 'lot', 16200], ['L', 'Hardscape crew', 220, 'hr', 68], ['M', 'Plants and soil', 1, 'lot', 6400], ['O', 'Design fee', 1, 'lot', 4500]]],
      [8, 'Rock Creek HOA annual grounds care', 'viewed', 8, [['L', 'Weekly maintenance visits', 48, 'visit', 520], ['M', 'Seasonal colour, four rotations', 4, 'ea', 2100], ['M', 'Mulch, twice a year', 60, 'yd', 62], ['O', 'Irrigation audits', 2, 'ea', 380]]],
      [4, 'Graves property, phase one', 'approved', 4, [['M', 'Stone walls and steps', 1, 'lot', 28600], ['L', 'Hardscape crew', 310, 'hr', 68], ['M', 'Trees, shrubs and perennials', 1, 'lot', 19400], ['L', 'Planting crew', 180, 'hr', 58], ['O', 'Design and survey', 1, 'lot', 7800]]],
      [7, 'Santos bay-view garden concept', 'draft', 1, [['O', 'Design fee, concept through planting plan', 1, 'lot', 8500], ['M', 'Planting allowance', 1, 'lot', 32000], ['L', 'Planting crew', 240, 'hr', 58]]],
      [6, 'Aldridge path lighting and drip irrigation', 'sent', 6, [['M', 'Brass path lights and transformer', 18, 'ea', 185], ['M', 'Drip irrigation, six zones', 6, 'zone', 640], ['L', 'Install labor', 46, 'hr', 62]]],
      [3, 'Pemberton Inn courtyard refresh', 'approved', 33, [['M', 'Boxwood, hydrangea and seasonal colour', 1, 'lot', 11800], ['M', 'Antique brick edging', 140, 'ft', 22], ['L', 'Planting crew', 120, 'hr', 58], ['O', 'Design fee', 1, 'lot', 2400]]],
      [9, 'Lachlan pool surround', 'declined', 2, [['M', 'Travertine pavers', 900, 'sq ft', 21], ['L', 'Hardscape crew', 160, 'hr', 68], ['M', 'Screening palms and grasses', 1, 'lot', 8200]]]
    ],
    projects: [
      [4, 'Graves property, phase one', 2, 118000, -24, 40, [0, 4], 4, {}],
      [3, 'Pemberton Inn courtyard', 3, 26500, -18, 6, [1], 6, {}],
      [0, 'Ellery shade garden and dining terrace', 4, 58000, -70, 20, [1], 8, {}],
      [1, 'Rousseau bayfront terrace', 1, 84000, -12, 75, [4], 2, {}],
      [2, 'Nair native meadow', 0, 19500, -3, 50, [4], 1, {}],
      [7, 'Santos bay-view garden', 0, 96000, 2, 120, [4], 0, {}]
    ],
    appts: [
      [-2, '09:00', 90, 1, 'Concept presentation, Mirabel Santos', 4, 7, 5], [-1, '07:30', 480, 2, 'Wall footings, Graves', 0, 4, 0],
      [0, '07:30', 480, 2, 'Stone wall build, Graves', 0, 4, 0], [0, '08:00', 360, 3, 'Planting day, Pemberton Inn', 1, 3, 1], [0, '08:00', 240, 4, 'Eastern Shore route, 6 stops', 2, null, null], [0, '10:00', 60, 0, 'Garden consultation, Camille Auclair', 4, null, null], [0, '15:30', 45, 5, 'Grow-in check, Ellery', 1, 0, 2],
      [1, '08:00', 240, 4, 'Foley route, 5 stops', 3, null, null], [1, '11:00', 60, 0, 'Consultation, Winifred Boone', 4, 10, null], [2, '07:30', 480, 2, 'Steps and capstones, Graves', 0, 4, 0],
      [3, '14:00', 90, 1, 'Concept presentation, Rousseau terrace', 4, 1, 3], [4, '08:00', 240, 4, 'Eastern Shore route, 6 stops', 2, null, null], [6, '09:00', 60, 0, 'Site measure, Theo Lachlan', 4, 9, null],
      [8, '08:00', 360, 3, 'Meadow seeding, Nair', 1, 2, 4], [11, '10:00', 60, 0, 'Consultation, Greta Holmberg', 4, null, null]
    ],
    trackerRows: [
      { customer: 0, plan: 'Weekly garden care', day: 'Monday', crew: 2, next_d: 2, monthly: 480, status: 'on' },
      { customer: 1, plan: 'Weekly garden care', day: 'Monday', crew: 2, next_d: 2, monthly: 720, status: 'on' },
      { customer: 3, plan: 'Weekly garden care', day: 'Tuesday', crew: 2, next_d: 3, monthly: 640, status: 'on' },
      { customer: 6, plan: 'Biweekly garden care', day: 'Tuesday', crew: 2, next_d: 10, monthly: 260, status: 'on' },
      { customer: 8, plan: 'Weekly garden care', day: 'Wednesday', crew: 2, next_d: -1, monthly: 2080, status: 'weather' },
      { customer: 9, plan: 'Biweekly garden care', day: 'Thursday', crew: 3, next_d: 5, monthly: 240, status: 'on' },
      { customer: 2, plan: 'Monthly irrigation and lighting check', day: 'Thursday', crew: 3, next_d: 12, monthly: 95, status: 'on' },
      { customer: 5, plan: 'Seasonal colour rotation', day: 'Friday', crew: 3, next_d: 20, monthly: 180, status: 'paused' },
      { customer: 10, plan: 'Weekly garden care', day: 'Friday', crew: 3, next_d: 6, monthly: 600, status: 'on' }
    ]
  };

  /* ───────────────────────── 05 Corevolt: electrical ───────────────────────── */
  CFG['corevolt'] = {
    user: { name: 'Naomi F.', role: 'Service coordinator' },
    labels: {
      leads: 'Leads', lead: 'Lead', estimates: 'Estimates', estimate: 'Estimate',
      projects: 'Jobs and service calls', project: 'Job', schedule: 'Schedule', appt: 'Appointment',
      crews: 'Electricians', crew: 'Electrician', board: 'Electrician board', customers: 'Customers', customer: 'Customer',
      stage: 'Stage', checklist: 'Job closeout checklist', kpiProjects: 'Open jobs and service calls'
    },
    taxRate: 10,
    leadStages: ['New lead', 'Contacted', 'Site assessment', 'Estimate sent', 'Booked', 'Lost'],
    wonStage: 4, lostStage: 5,
    sources: ['Generator Planning Tool (website)', 'Emergency line', 'Builder referral', 'Google Business Profile', 'Utility rebate list', 'Repeat customer'],
    services: ['Standby generator', 'Service call', 'Panel upgrade', 'EV charger', 'Commercial fit-out', 'Lighting retrofit'],
    leadFields: [
      { k: 'service_size', label: 'Existing service', type: 'select', options: ['100 amp', '150 amp', '200 amp', '400 amp', 'Three-phase', 'Not sure'] },
      { k: 'fuel', label: 'Generator fuel', type: 'select', options: ['Not applicable', 'Natural gas', 'Propane', 'Diesel'] },
      { k: 'load', label: 'Loads to back up', type: 'text' }
    ],
    projectStages: ['Scheduled', 'Permit', 'Rough-in', 'Inspection', 'Energized and closed'],
    checklist: ['Load calculation on file', 'Permit pulled and posted', 'Utility disconnect coordinated', 'Rough-in complete', 'Rough-in inspection passed', 'Devices trimmed and labelled', 'Final inspection passed', 'System tested under load', 'Customer walkthrough and manuals'],
    apptTypes: ['Service call', 'Site assessment', 'Install', 'Rough-in inspection', 'Final inspection', 'Generator maintenance'],
    crews: [['Isaac B.', 'Master electrician, Truck 1'], ['Camila V.', 'Journeyman, Truck 3'], ['Deshawn L.', 'Journeyman, Truck 5'], ['Generator crew', 'Lead Kurt H.']],
    tracker: {
      key: 'permits', label: 'Permits and inspections', singular: 'permit', icon: 'stamp',
      intro: 'Every open permit, the jurisdiction that issued it and the next inspection.',
      fields: [
        { k: 'project', label: 'Job', type: 'project', req: true },
        { k: 'permitNo', label: 'Permit number', type: 'text' },
        { k: 'jurisdiction', label: 'Jurisdiction', type: 'select', options: ['City of Tuscaloosa', 'City of Northport', 'Tuscaloosa County'], req: true },
        { k: 'kind', label: 'Permit type', type: 'select', options: ['Electrical', 'Generator', 'Service upgrade', 'Commercial'] },
        { k: 'inspection', label: 'Next inspection', type: 'date' },
        { k: 'inspector', label: 'Inspector', type: 'text' }
      ],
      title: 'project', sub: 'jurisdiction', date: 'inspection', dateLabel: 'Next inspection',
      statuses: [{ k: 'applied', label: 'Applied', tone: 'neutral' }, { k: 'issued', label: 'Permit issued', tone: 'info' }, { k: 'scheduled', label: 'Inspection scheduled', tone: 'violet' }, { k: 'corrections', label: 'Corrections required', tone: 'bad' }, { k: 'passed', label: 'Passed', tone: 'good' }],
      attention: 'corrections', attentionText: 'permits with corrections required',
      appt: { label: 'Add inspection to schedule', type: 4 }
    },
    site: {
      subhead: 'Licensed electricians for homes and businesses in West Alabama: generators, panel upgrades, EV charging and 24-hour service.',
      cta: 'Plan your generator',
      services: [['Standby generators', 'Sized by load calculation, installed with an automatic transfer switch and serviced yearly.'], ['Panel and service upgrades', '200 and 400 amp upgrades, permitted and inspected.'], ['EV charging', 'Level 2 chargers for garages, driveways and workplace lots.'], ['Commercial electrical', 'Tenant fit-outs, lighting retrofits and three-phase service.']],
      faqs: [['How big a generator do I need?', 'It depends on what you want running in an outage. The planning tool gives a starting size.'], ['Do you handle permits?', 'Yes. We pull the permit, meet the inspector and close it out.'], ['Is there a charge for emergency calls?', 'Sample text: after-hours calls carry a flat dispatch fee quoted before we roll.']],
      testimonials: [['Vernon H.', 'Northport', 'Power went out for two days in March. We did not notice until the neighbors came over.'], ['Alicia P.', 'Tuscaloosa', 'Panel swapped and inspected in a single day.'], ['Grant O.', 'Cottondale', 'Isaac explained every option without talking down to me.']],
      areas: ['Tuscaloosa', 'Northport', 'Cottondale', 'Coker', 'Lake Tuscaloosa', 'Brookwood'],
      portfolio: [['22 kW standby generator', 'Lake Tuscaloosa', 'Generator', true], ['400 amp service upgrade', 'Northport', 'Residential', true], ['Restaurant fit-out', 'Tuscaloosa', 'Commercial', true], ['Six-bay EV charging', 'Tuscaloosa', 'Commercial', false]]
    },
    revenue: [82000, 97000, 118000, 104000, 93000], revenueBase: 31000,
    customers: [
      ['Vernon Hargrove', 'Northport', '1408 Rice Mine Road', 'Residential'],
      ['Alicia Pemberton', 'Tuscaloosa', '26 Guildswood', 'Residential'],
      ['Grant Oyelaran', 'Cottondale', '5120 Keenes Mill Road', 'Residential'],
      ['Black Warrior Brewing Supply', 'Tuscaloosa', '2216 University Boulevard', 'Commercial'],
      ['Louise Tindall', 'Lake Tuscaloosa', '14850 Lakeshore Trace', 'Residential'],
      ['Riverbend Veterinary Clinic', 'Northport', '3900 McFarland Boulevard', 'Commercial'],
      ['Emmett Cho', 'Tuscaloosa', '818 Queen City Avenue', 'Residential'],
      ['Sabine Kessler', 'Coker', '12011 Romulus Road', 'Residential'],
      ['Druid Hills Church', 'Tuscaloosa', '1702 Hackberry Lane', 'Commercial'],
      ['Marcus and Tia Gentry', 'Northport', '77 Flatwoods Road', 'Residential'],
      ['Harlan Custom Builders', 'Tuscaloosa', '401 Lurleen Wallace Boulevard', 'Commercial']
    ],
    leads: [
      ['Ophelia Draper', 'Lake Tuscaloosa', 'Standby generator', 0, 0, 0, 14200, 'Planning tool suggested 22 kW. We have a well pump and two HVAC systems.', { service_size: '200 amp', fuel: 'Propane', load: 'Whole home, well pump' }, null],
      ['Rashad Coleman', 'Tuscaloosa', 'Service call', 1, 0, 0, 380, 'Half the house lost power, breaker will not reset. Smell of something hot at the panel.', { service_size: '150 amp', fuel: 'Not applicable', load: '' }, null],
      ['Sabine Kessler', 'Coker', 'Standby generator', 0, 0, 1, 12800, 'On propane already. Want essentials only: fridge, freezer, well, some lights.', { service_size: '200 amp', fuel: 'Propane', load: 'Essentials panel' }, 7],
      ['Harlan Custom Builders', 'Tuscaloosa', 'Commercial fit-out', 2, 1, 2, 48500, 'Three spec homes on Hargrove Road, need rough-in pricing per plan.', { service_size: '200 amp', fuel: 'Not applicable', load: '' }, 10],
      ['Emmett Cho', 'Tuscaloosa', 'EV charger', 3, 1, 3, 1650, '48 amp charger in a detached garage, about 60 feet from the panel.', { service_size: '200 amp', fuel: 'Not applicable', load: '' }, 6],
      ['Marcus and Tia Gentry', 'Northport', 'Panel upgrade', 4, 2, 5, 4200, 'Old fuse box. Utility rebate letter said we qualify.', { service_size: '100 amp', fuel: 'Not applicable', load: '' }, 9],
      ['Riverbend Veterinary Clinic', 'Northport', 'Standby generator', 5, 2, 6, 38600, 'Need backup for surgery suite and refrigeration.', { service_size: 'Three-phase', fuel: 'Natural gas', load: 'Surgery, refrigeration, servers' }, 5],
      ['Louise Tindall', 'Lake Tuscaloosa', 'Standby generator', 0, 3, 8, 15400, 'Lost power four times this year. Natural gas at the street.', { service_size: '200 amp', fuel: 'Natural gas', load: 'Whole home' }, 4],
      ['Druid Hills Church', 'Tuscaloosa', 'Lighting retrofit', 3, 3, 11, 22800, 'Sanctuary and fellowship hall to LED, dimmable.', { service_size: '400 amp', fuel: 'Not applicable', load: '' }, 8],
      ['Black Warrior Brewing Supply', 'Tuscaloosa', 'Commercial fit-out', 2, 4, 16, 61000, 'New warehouse bay, three-phase for the canning line.', { service_size: 'Three-phase', fuel: 'Not applicable', load: '' }, 3],
      ['Alicia Pemberton', 'Tuscaloosa', 'Panel upgrade', 5, 4, 13, 3900, 'Adding an induction range and a hot tub circuit.', { service_size: '150 amp', fuel: 'Not applicable', load: '' }, 1],
      ['Noel Bridges', 'Cottondale', 'EV charger', 3, 5, 15, 900, 'Decided to use the dealer installer.', { service_size: 'Not sure', fuel: 'Not applicable', load: '' }, null]
    ],
    estimates: [
      [4, 'Tindall 22 kW standby generator', 'sent', 4, [['M', '22 kW air-cooled generator', 1, 'ea', 6480], ['M', '200 amp automatic transfer switch', 1, 'ea', 1390], ['L', 'Electrician and generator crew', 22, 'hr', 105], ['M', 'Pad, gas piping and wire', 1, 'lot', 1860], ['O', 'Permit and startup commissioning', 1, 'lot', 640]]],
      [5, 'Riverbend Veterinary 48 kW generator', 'viewed', 5, [['M', '48 kW liquid-cooled generator', 1, 'ea', 21800], ['M', 'Three-phase transfer switch', 1, 'ea', 4950], ['L', 'Generator crew', 56, 'hr', 105], ['O', 'Crane, pad and commissioning', 1, 'lot', 5400]]],
      [3, 'Brewing Supply warehouse bay fit-out', 'approved', 6, [['M', 'Three-phase panel, feeders and conduit', 1, 'lot', 24600], ['L', 'Electrician labor', 260, 'hr', 98], ['M', 'High-bay LED fixtures', 24, 'ea', 215], ['O', 'Permit and engineering stamp', 1, 'lot', 2100]]],
      [9, 'Gentry 200 amp panel upgrade', 'draft', 1, [['M', '200 amp panel and breakers', 1, 'lot', 1180], ['M', 'Meter base and service entrance cable', 1, 'lot', 640], ['L', 'Electrician labor', 14, 'hr', 105], ['O', 'Permit and utility coordination', 1, 'lot', 290]]],
      [8, 'Druid Hills Church LED retrofit', 'sent', 8, [['M', 'Dimmable LED fixtures and lamps', 86, 'ea', 118], ['M', 'Dimming controls', 1, 'lot', 3400], ['L', 'Electrician labor', 90, 'hr', 98], ['O', 'Lift rental', 4, 'day', 310]]],
      [1, 'Pemberton panel upgrade and two circuits', 'approved', 3, [['M', '200 amp panel and breakers', 1, 'lot', 1180], ['M', 'Range and hot tub circuits', 2, 'ea', 420], ['L', 'Electrician labor', 16, 'hr', 105], ['O', 'Permit', 1, 'ea', 150]]],
      [6, 'Cho 48 amp EV charger, detached garage', 'declined', 14, [['M', 'Hardwired 48 amp charger', 1, 'ea', 620], ['M', 'Conduit and wire, 60 ft', 60, 'ft', 9], ['L', 'Electrician labor', 6, 'hr', 105]]]
    ],
    projects: [
      [3, 'Warehouse bay fit-out, three-phase', 2, 61000, -9, 18, [0, 2], 4, {}],
      [1, 'Panel upgrade and two circuits', 3, 3900, -2, 1, [1], 6, {}],
      [0, '22 kW generator, Rice Mine Road', 4, 14900, -30, -3, [3], 9, {}],
      [2, 'Generator annual service', 0, 340, 1, 1, [3], 0, {}],
      [8, 'Parking lot pole lights, service call', 0, 1250, 0, 0, [2], 1, {}],
      [10, 'Hargrove Road spec home 1 rough-in', 1, 16200, -1, 12, [1], 1, {}],
      [5, 'Exam room circuits, service call', 4, 860, -5, -4, [1], 9, {}]
    ],
    appts: [
      [-2, '08:00', 240, 2, 'Panel swap, Alicia Pemberton', 1, 1, 1], [-1, '10:00', 60, 1, 'Site assessment, Riverbend Veterinary', 0, 5, null],
      [0, '07:30', 480, 2, 'Feeder pull, Brewing Supply', 0, 3, 0], [0, '08:00', 90, 0, 'Partial power loss, Rashad Coleman', 1, null, null], [0, '10:00', 120, 0, 'Pole lights out, Druid Hills Church', 2, 8, 4], [0, '13:00', 60, 1, 'Site assessment, Ophelia Draper', 3, null, null], [0, '15:00', 45, 4, 'Final inspection, Pemberton panel', 1, 1, 1],
      [1, '09:00', 120, 5, 'Generator annual service, Oyelaran', 3, 2, 3], [1, '13:00', 60, 1, 'Site assessment, Sabine Kessler', 3, 7, null], [2, '08:00', 480, 2, 'Rough-in, Hargrove Road spec 1', 1, 10, 5],
      [3, '10:30', 45, 3, 'Rough-in inspection, Brewing Supply', 0, 3, 0], [4, '09:00', 60, 1, 'Site assessment, Gentry fuse box', 2, 9, null], [6, '08:00', 480, 2, 'Fixture install, Brewing Supply', 2, 3, 0],
      [9, '14:00', 60, 1, 'Site assessment, Emmett Cho', 2, 6, null]
    ],
    trackerRows: [
      { project: 0, permitNo: 'TUS-E-26-04418', jurisdiction: 'City of Tuscaloosa', kind: 'Commercial', inspection_d: 3, inspector: 'R. Dawkins (sample)', status: 'scheduled' },
      { project: 1, permitNo: 'TUS-E-26-04502', jurisdiction: 'City of Tuscaloosa', kind: 'Service upgrade', inspection_d: 0, inspector: 'R. Dawkins (sample)', status: 'scheduled' },
      { project: 2, permitNo: 'NPT-G-26-0291', jurisdiction: 'City of Northport', kind: 'Generator', inspection_d: -3, inspector: 'L. Ames (sample)', status: 'passed' },
      { project: 5, permitNo: 'TUS-E-26-04561', jurisdiction: 'City of Tuscaloosa', kind: 'Electrical', inspection_d: null, inspector: '', status: 'issued' },
      { project: 6, permitNo: 'NPT-E-26-0377', jurisdiction: 'City of Northport', kind: 'Electrical', inspection_d: 2, inspector: 'L. Ames (sample)', status: 'corrections' },
      { project: 4, permitNo: '', jurisdiction: 'City of Tuscaloosa', kind: 'Electrical', inspection_d: null, inspector: '', status: 'applied' }
    ]
  };

  /* ───────────────────────── 06 Bulwark: concrete and sitework ───────────────────────── */
  CFG['bulwark'] = {
    user: { name: 'Roy E.', role: 'Estimator and scheduler' },
    labels: {
      leads: 'Bid requests', lead: 'Bid request', estimates: 'Bids', estimate: 'Bid',
      projects: 'Jobs', project: 'Job', schedule: 'Schedule', appt: 'Booking',
      crews: 'Crews', crew: 'Crew', board: 'Crew board', customers: 'Clients and GCs', customer: 'Client',
      stage: 'Phase', checklist: 'Job closeout checklist', kpiProjects: 'Jobs on the ground'
    },
    taxRate: 9,
    leadStages: ['New request', 'Plans received', 'Takeoff', 'Bid submitted', 'Awarded', 'Not awarded'],
    wonStage: 4, lostStage: 5,
    sources: ['Scope Builder (website)', 'GC invitation to bid', 'Plan room', 'Repeat GC', 'Developer referral', 'Municipal posting'],
    services: ['Site clearing', 'Mass grading', 'Underground utilities', 'Foundations', 'Flatwork and paving', 'Retaining walls'],
    leadFields: [
      { k: 'gc', label: 'General contractor', type: 'text' },
      { k: 'bidDue', label: 'Bid due', type: 'date' },
      { k: 'acreage', label: 'Site size', type: 'text' },
      { k: 'plans', label: 'Plans', type: 'select', options: ['Not received', 'Civil set received', 'Full set received', 'Addendum pending'] }
    ],
    estStatus: [
      { k: 'draft', label: 'Takeoff', tone: 'neutral' }, { k: 'sent', label: 'Submitted', tone: 'info' }, { k: 'viewed', label: 'Under review', tone: 'violet' },
      { k: 'approved', label: 'Awarded', tone: 'good' }, { k: 'declined', label: 'Not awarded', tone: 'bad' }
    ],
    estFields: [{ k: 'gc', label: 'General contractor', type: 'text' }, { k: 'bidDue', label: 'Bid due', type: 'date' }],
    projectStages: ['Mobilization', 'Clearing', 'Grading', 'Utilities', 'Pour', 'Closeout'],
    checklist: ['811 utility locate ticket active', 'Erosion controls installed', 'Clearing and grubbing complete', 'Subgrade compaction test passed', 'Storm and sewer lines pressure tested', 'Forms and rebar inspected', 'Concrete break tests on file', 'As-built survey delivered', 'Site demobilized and swept'],
    apptTypes: ['Pre-bid site visit', 'Pour', 'Equipment move', 'Compaction test', 'GC coordination meeting', 'Inspection'],
    crews: [['Dirt crew 1', 'Foreman Wade S., grading'], ['Dirt crew 2', 'Foreman Curtis J., clearing'], ['Pipe crew', 'Foreman Hector R., utilities'], ['Concrete crew', 'Foreman Lamar D., forms and finish']],
    tracker: {
      key: 'equipment', label: 'Equipment', singular: 'unit', icon: 'truck',
      intro: 'Fleet units and the jobs they are booked to. Change a status to move a unit.',
      fields: [
        { k: 'unit', label: 'Unit', type: 'text', req: true },
        { k: 'kind', label: 'Type', type: 'select', options: ['Excavator', 'Dozer', 'Motor grader', 'Compactor', 'Skid steer', 'Dump truck', 'Concrete pump'] },
        { k: 'project', label: 'Booked to job', type: 'project' },
        { k: 'operator', label: 'Operator', type: 'text' },
        { k: 'from', label: 'On site from', type: 'date' },
        { k: 'until', label: 'Booked until', type: 'date' }
      ],
      title: 'unit', sub: 'kind', date: 'until', dateLabel: 'Booked until',
      statuses: [{ k: 'onjob', label: 'On job', tone: 'good' }, { k: 'available', label: 'Available', tone: 'info' }, { k: 'transit', label: 'In transit', tone: 'violet' }, { k: 'shop', label: 'In the shop', tone: 'warn' }],
      attention: 'shop', attentionText: 'units in the shop',
      appt: { label: 'Add equipment move to schedule', type: 2 }
    },
    site: {
      subhead: 'Clearing, grading, utilities and concrete for commercial and civil projects across North Alabama, self-performed with our own fleet.',
      cta: 'Request a bid',
      services: [['Site clearing and grading', 'Clearing, mass grading and fine grading to plan, GPS machine control on every dozer.'], ['Underground utilities', 'Storm, sanitary and water, installed and tested by our own pipe crew.'], ['Concrete', 'Foundations, slabs, tilt-up panels, curbs and paving.'], ['Design-assist bidding', 'Early budgets and value engineering for general contractors.']],
      faqs: [['How do I send plans for a bid?', 'Use the Scope Builder or email the civil set. We confirm receipt the same day.'], ['Do you self-perform?', 'Yes. Clearing, earthwork, utilities and concrete are all done by Bulwark crews.'], ['What size projects do you take?', 'Sample text: from single pads to 40-acre sites.']],
      testimonials: [['Ken V., project manager', 'Decatur', 'Pad was certified two days ahead of the schedule we gave them.'], ['Angela M., developer', 'Madison', 'One sub for dirt, pipe and concrete took three meetings a week off my calendar.'], ['Travis B., superintendent', 'Hartselle', 'Their daily reports are the ones I forward to the owner.']],
      areas: ['Decatur', 'Hartselle', 'Priceville', 'Athens', 'Madison', 'Trinity'],
      portfolio: [['Distribution center pad, 22 acres', 'Decatur', 'Sitework', true], ['Riverfront retaining walls', 'Decatur', 'Concrete', true], ['Subdivision utilities, 64 lots', 'Priceville', 'Utilities', false], ['Tilt-up warehouse slab', 'Athens', 'Concrete', true]]
    },
    revenue: [1180000, 1460000, 2120000, 1640000, 1890000],
    customers: [
      ['Tennessee Valley Constructors', 'Decatur', '2100 Beltline Road', 'General contractor'],
      ['Morgan County Schools', 'Decatur', '235 Highway 67', 'Public'],
      ['Ironbridge Development', 'Madison', '500 Hughes Road', 'Developer'],
      ['Sloan and Pratt Builders', 'Hartselle', '119 Main Street', 'General contractor'],
      ['Wheeler Logistics Park', 'Decatur', '4800 Highway 20', 'Developer'],
      ['City of Priceville', 'Priceville', '242 Marco Drive', 'Public'],
      ['Calder Cold Storage', 'Athens', '1700 Highway 31', 'Commercial'],
      ['Northfield Baptist Church', 'Trinity', '88 Old Trinity Road', 'Commercial'],
      ['Kestrel Homes', 'Priceville', '31 Cedar Lake Road', 'Developer'],
      ['Redstone Mechanical', 'Madison', '920 Palmer Road', 'General contractor'],
      ['Hollis Farm Supply', 'Hartselle', '760 Sparkman Street', 'Commercial']
    ],
    leads: [
      ['Kestrel Homes', 'Priceville', 'Underground utilities', 0, 0, 0, 640000, 'Scope Builder: 38-lot phase two. Storm, sewer and water. Civil set attached.', { gc: 'Owner direct', bidDue: 12, acreage: '14 acres', plans: 'Civil set received' }, 8],
      ['Redstone Mechanical', 'Madison', 'Foundations', 1, 0, 1, 212000, 'Invitation to bid: equipment pads and trench drains for a plant expansion.', { gc: 'Redstone Mechanical', bidDue: 6, acreage: 'Interior and yard', plans: 'Full set received' }, 9],
      ['Hollis Farm Supply', 'Hartselle', 'Flatwork and paving', 0, 0, 1, 96000, 'New loading apron and replace broken slab at the feed dock.', { gc: 'Owner direct', bidDue: 15, acreage: '0.8 acre', plans: 'Not received' }, 10],
      ['City of Priceville', 'Priceville', 'Mass grading', 5, 1, 3, 480000, 'Municipal posting: park and ball fields grading package.', { gc: 'City of Priceville', bidDue: 9, acreage: '18 acres', plans: 'Addendum pending' }, 5],
      ['Sloan and Pratt Builders', 'Hartselle', 'Site clearing', 3, 1, 4, 138000, 'Medical office site, clearing and pad only.', { gc: 'Sloan and Pratt Builders', bidDue: 4, acreage: '3.2 acres', plans: 'Civil set received' }, 3],
      ['Ironbridge Development', 'Madison', 'Mass grading', 4, 2, 6, 1240000, 'Mixed-use site. Heavy cut on the north side, rock expected.', { gc: 'To be selected', bidDue: 10, acreage: '27 acres', plans: 'Full set received' }, 2],
      ['Northfield Baptist Church', 'Trinity', 'Flatwork and paving', 0, 2, 7, 164000, 'Parking lot expansion, 120 spaces, with detention pond.', { gc: 'Owner direct', bidDue: 3, acreage: '2.1 acres', plans: 'Civil set received' }, 7],
      ['Tennessee Valley Constructors', 'Decatur', 'Foundations', 3, 3, 10, 388000, 'Tilt-up warehouse, footings, slab and panels.', { gc: 'Tennessee Valley Constructors', bidDue: -2, acreage: '6 acres', plans: 'Full set received' }, 0],
      ['Morgan County Schools', 'Decatur', 'Underground utilities', 5, 3, 13, 275000, 'Elementary school addition, storm relocation and fire line.', { gc: 'Sloan and Pratt Builders', bidDue: -5, acreage: '4 acres', plans: 'Full set received' }, 1],
      ['Wheeler Logistics Park', 'Decatur', 'Mass grading', 4, 4, 28, 1860000, 'Building 3 pad and truck court.', { gc: 'Tennessee Valley Constructors', bidDue: -20, acreage: '22 acres', plans: 'Full set received' }, 4],
      ['Calder Cold Storage', 'Athens', 'Foundations', 3, 4, 35, 720000, 'Freezer slab with under-slab heat and dock pits.', { gc: 'Redstone Mechanical', bidDue: -27, acreage: '5 acres', plans: 'Full set received' }, 6],
      ['Tri-County Outfitters', 'Athens', 'Retaining walls', 2, 5, 19, 84000, 'Awarded to another sub on price.', { gc: 'Not listed', bidDue: -8, acreage: '1 acre', plans: 'Civil set received' }, null]
    ],
    estimates: [
      [0, 'Tilt-up warehouse: footings, slab and panels', 'sent', 2, [['M', 'Ready-mix concrete, 4000 psi', 2100, 'cu yd', 148], ['M', 'Rebar and wire mesh', 1, 'lot', 86500], ['L', 'Form, place and finish', 1, 'lot', 142000], ['O', 'Pump truck and testing', 1, 'lot', 18400]], { gc: 'Tennessee Valley Constructors', bidDue: -2 }],
      [1, 'School addition: storm relocation and fire line', 'viewed', 5, [['M', 'RCP storm pipe and structures', 1, 'lot', 96200], ['M', 'Ductile iron fire line and valves', 640, 'ft', 78], ['L', 'Pipe crew', 520, 'hr', 86], ['O', 'Traffic control and testing', 1, 'lot', 14800]], { gc: 'Sloan and Pratt Builders', bidDue: -5 }],
      [4, 'Wheeler Logistics building 3 pad and truck court', 'approved', 20, [['L', 'Mass grading, cut and fill', 96000, 'cu yd', 6.4], ['M', 'Crushed aggregate base', 14500, 'ton', 31], ['M', 'Concrete paving, truck court', 5200, 'cu yd', 152], ['O', 'Erosion control and survey', 1, 'lot', 64000]], { gc: 'Tennessee Valley Constructors', bidDue: -20 }],
      [7, 'Northfield parking expansion and detention pond', 'draft', 1, [['L', 'Clearing and grading', 1, 'lot', 38500], ['M', 'Aggregate base and asphalt binder', 1, 'lot', 71200], ['M', 'Curb and gutter', 1850, 'ft', 19], ['O', 'Striping and signage', 1, 'lot', 6800]], { gc: 'Owner direct', bidDue: 3 }],
      [3, 'Medical office: clearing and building pad', 'draft', 0, [['L', 'Clearing and grubbing', 3.2, 'acre', 9400], ['L', 'Pad grading and compaction', 1, 'lot', 58000], ['M', 'Select fill', 4200, 'cu yd', 11.5]], { gc: 'Sloan and Pratt Builders', bidDue: 4 }],
      [6, 'Calder Cold Storage freezer slab and dock pits', 'approved', 27, [['M', 'Concrete and under-slab insulation', 1, 'lot', 318000], ['M', 'Glycol heat tubing', 1, 'lot', 64000], ['L', 'Concrete crew', 1, 'lot', 246000], ['O', 'Testing and engineering', 1, 'lot', 22000]], { gc: 'Redstone Mechanical', bidDue: -27 }],
      [2, 'Ironbridge phase one retaining walls', 'declined', 40, [['M', 'Segmental block and geogrid', 6800, 'sq ft', 21], ['L', 'Wall crew', 900, 'hr', 74], ['O', 'Wall engineering', 1, 'lot', 12500]], { gc: 'To be selected', bidDue: -42 }]
    ],
    projects: [
      [4, 'Wheeler Logistics building 3 pad', 2, 1860000, -16, 55, [0, 1], 3, {}],
      [6, 'Calder Cold Storage freezer slab', 4, 720000, -48, 12, [3], 6, {}],
      [8, 'Cedar Lake phase one utilities', 3, 512000, -62, 20, [2], 5, {}],
      [1, 'Bus loop and drop-off paving', 5, 184000, -90, -4, [3], 9, {}],
      [0, 'Beltline retail outparcel', 1, 96000, -4, 25, [1], 2, {}],
      [5, 'Marco Drive culvert replacement', 0, 148000, 3, 30, [2], 1, {}]
    ],
    appts: [
      [-2, '07:00', 300, 1, 'Pour 3 of 6, Calder freezer slab', 3, 6, 1], [-1, '09:00', 60, 3, 'Compaction test, Wheeler pad lift 4', 0, 4, 0],
      [0, '06:30', 600, 4, 'Mass grading, Wheeler pad', 0, 4, 0], [0, '07:00', 480, 5, 'Sewer main install, Cedar Lake', 2, 8, 2], [0, '07:00', 360, 1, 'Pour 4 of 6, Calder freezer slab', 3, 6, 1], [0, '10:00', 60, 0, 'Pre-bid site visit, Northfield parking', 1, 7, null], [0, '14:00', 60, 4, 'GC coordination, Tennessee Valley', 0, 0, 0],
      [1, '07:00', 240, 2, 'Move EX-204 to Beltline outparcel', 1, 0, 4], [1, '13:00', 60, 0, 'Pre-bid site visit, Sloan and Pratt medical office', 1, 3, null], [2, '09:00', 60, 3, 'Compaction test, Wheeler pad lift 5', 0, 4, 0],
      [3, '07:00', 360, 1, 'Pour 5 of 6, Calder freezer slab', 3, 6, 1], [3, '08:00', 240, 2, 'Mobilize pipe crew, Marco Drive', 2, 5, 5], [5, '10:00', 90, 5, 'Sewer pressure test, Cedar Lake', 2, 8, 2],
      [6, '09:00', 60, 0, 'Pre-bid site visit, Redstone equipment pads', 3, 9, null], [9, '09:00', 60, 0, 'Pre-bid walk, Priceville park', 0, 5, null]
    ],
    trackerRows: [
      { unit: 'EX-204, 36-ton excavator', kind: 'Excavator', project: 0, operator: 'Dale M.', from_d: -16, until_d: 1, status: 'onjob' },
      { unit: 'DZ-118, GPS dozer', kind: 'Dozer', project: 0, operator: 'Ronnie P.', from_d: -16, until_d: 30, status: 'onjob' },
      { unit: 'MG-07, motor grader', kind: 'Motor grader', project: 0, operator: 'Cliff A.', from_d: -6, until_d: 14, status: 'onjob' },
      { unit: 'EX-310, 20-ton excavator', kind: 'Excavator', project: 2, operator: 'Hector R.', from_d: -40, until_d: 20, status: 'onjob' },
      { unit: 'CP-02, boom pump', kind: 'Concrete pump', project: 1, operator: 'Lamar D.', from_d: -2, until_d: 6, status: 'onjob' },
      { unit: 'RC-15, padfoot compactor', kind: 'Compactor', project: 4, operator: 'Not assigned', from_d: 1, until_d: 12, status: 'transit' },
      { unit: 'DT-41, tri-axle dump', kind: 'Dump truck', project: null, operator: '', from_d: null, until_d: null, status: 'available' },
      { unit: 'SS-09, skid steer', kind: 'Skid steer', project: null, operator: '', from_d: null, until_d: null, status: 'shop' },
      { unit: 'DZ-122, dozer', kind: 'Dozer', project: 5, operator: 'Curtis J.', from_d: 3, until_d: 18, status: 'transit' }
    ]
  };

  /* ───────────────────────── seed expansion ───────────────────────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayISO(offset) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset); return iso(d); }
  function ts(daysAgo, hour) { var d = new Date(); d.setDate(d.getDate() - daysAgo); if (daysAgo > 0) d.setHours(hour || 10, 12, 0, 0); else d.setTime(d.getTime() - (hour || 1) * 36e5 * 0.6); return d.getTime(); }
  function emailFor(name) {
    var s = name.toLowerCase().replace(/^(dr\.|the) /, '').replace(/ and /g, ' ').replace(/[^a-z ]/g, '').trim().split(/\s+/);
    return (s.length > 1 ? s[0] + '.' + s[s.length - 1] : s[0]) + '@mail.example';
  }

  function seed(slug, concept) {
    var c = CFG[slug];
    var area = (concept.phone.match(/\((\d{3})\)/) || [0, '205'])[1];
    var phone = function (i) { return '(' + area + ') 555-01' + pad(i % 100); };
    var statuses = c.estStatus || EST_STATUS;
    var S = { v: 3, seq: 100, theme: 'light' };

    S.crews = c.crews.map(function (r, i) { return { id: 'W' + (i + 1), name: r[0], role: r[1] }; });

    S.customers = c.customers.map(function (r, i) {
      return { id: 'C' + (i + 1), name: r[0], town: r[1], address: r[2], type: r[3], phone: phone(10 + i * 3), email: emailFor(r[0]), since: dayISO(-(60 + i * 47)), notes: '' };
    });

    S.leads = c.leads.map(function (r, i) {
      var cust = r[9] != null ? S.customers[r[9]] : null;
      var extra = {};
      Object.keys(r[8] || {}).forEach(function (k) {
        var f = c.leadFields.filter(function (x) { return x.k === k; })[0];
        extra[k] = f && f.type === 'date' ? (r[8][k] == null ? '' : dayISO(r[8][k])) : r[8][k];
      });
      var stage = r[4], days = r[5], history = [], notes = [];
      history.push({ kind: 'web', text: 'Came in via ' + c.sources[r[3]] + '.', at: ts(days, 9) });
      if (stage >= 1) history.push({ kind: 'call', text: 'Called to confirm details and talk through the ' + r[2].toLowerCase() + ' request.', at: ts(Math.max(days - 1, 0), 11) });
      if (stage >= 2) history.push({ kind: 'email', text: 'Emailed a summary of next steps and available times.', at: ts(Math.max(days - 2, 0), 14) });
      if (stage >= 3 && stage !== c.lostStage) history.push({ kind: 'text', text: 'Texted to confirm the ' + c.labels.estimate.toLowerCase() + ' was received.', at: ts(Math.max(days - 4, 0), 16) });
      if (stage >= 1) notes.push({ text: stage === c.lostStage ? r[7] : 'Prefers contact by ' + (i % 2 ? 'text' : 'phone') + ', ' + (i % 3 ? 'afternoons' : 'mornings') + ' are best.', at: ts(Math.max(days - 1, 0), 12), by: c.user.name });
      return {
        id: 'L' + (i + 1), name: r[0], town: r[1], service: r[2], source: c.sources[r[3]], stage: stage, created: ts(days, 8), value: r[6],
        message: r[7], extra: extra, customerId: cust ? cust.id : null,
        phone: cust ? cust.phone : phone(50 + i * 3), email: cust ? cust.email : emailFor(r[0]),
        address: cust ? cust.address : '', notes: notes, history: history.reverse(), estimateId: null
      };
    });

    S.estimates = c.estimates.map(function (r, i) {
      var extra = {};
      Object.keys(r[5] || {}).forEach(function (k) { extra[k] = k === 'bidDue' ? dayISO(r[5][k]) : r[5][k]; });
      return {
        id: 'E' + (i + 1), number: 1040 + i * 3, customerId: S.customers[r[0]].id, title: r[1], status: r[2], created: dayISO(-r[3] - 2), updated: dayISO(-r[3]),
        items: r[4].map(function (it) { return { type: it[0], desc: it[1], qty: it[2], unit: it[3], price: it[4] }; }),
        taxRate: c.taxRate, notes: '', extra: extra
      };
    });
    // link leads to the estimate for the same customer where one exists
    S.leads.forEach(function (l) {
      if (!l.customerId || l.stage < 3) return;
      var e = S.estimates.filter(function (x) { return x.customerId === l.customerId; })[0];
      if (e) { l.estimateId = e.id; e.leadId = l.id; }
    });

    S.projects = c.projects.map(function (r, i) {
      var stageIdx = r[2], tl = [];
      for (var s = 0; s <= stageIdx; s++) {
        var back = Math.round((-r[4]) * (1 - s / Math.max(stageIdx + 1, 1)));
        tl.push({ text: (s === 0 ? 'Started: ' : 'Moved to ') + c.projectStages[s], at: ts(Math.max(back, s === stageIdx ? 1 : 2), 9) });
      }
      var x = r[8] || {};
      var p = {
        id: 'P' + (i + 1), name: r[1], customerId: S.customers[r[0]].id, stage: stageIdx, value: r[3], start: dayISO(r[4]), due: dayISO(r[5]),
        crewIds: r[6].map(function (k) { return S.crews[k].id; }),
        checklist: c.checklist.map(function (t, k) { return { text: t, done: k < r[7] }; }),
        notes: [{ text: 'Gate code and site contact confirmed with the ' + c.labels.customer.toLowerCase() + '.', at: ts(Math.min(Math.max(-r[4], 1), 6), 15), by: c.user.name }],
        photos: [{ ph: 0, cap: c.projectStages[Math.max(stageIdx - 1, 0)] }, { ph: 1, cap: c.projectStages[stageIdx] }, { ph: 2, cap: 'Site overview' }].slice(0, stageIdx === 0 ? 1 : 3),
        timeline: tl.reverse(), tag: x.ticket || ''
      };
      if (x.draws) p.draws = x.draws.map(function (d) { return { label: d[0], amount: d[1], state: d[2] }; });
      return p;
    });

    S.appts = c.appts.map(function (r, i) {
      return {
        id: 'A' + (i + 1), date: dayISO(r[0]), time: r[1], mins: r[2], type: c.apptTypes[r[3]], title: r[4],
        crewId: r[5] != null ? S.crews[r[5]].id : '', customerId: r[6] != null ? S.customers[r[6]].id : '', projectId: r[7] != null ? S.projects[r[7]].id : '', notes: ''
      };
    });

    S.tracker = c.trackerRows.map(function (r, i) {
      var o = { id: 'T' + (i + 1), status: r.status };
      c.tracker.fields.forEach(function (f) {
        if (f.type === 'date') { var v = r[f.k + '_d']; o[f.k] = v == null ? '' : dayISO(v); }
        else if (f.type === 'customer') o[f.k] = r[f.k] != null ? S.customers[r[f.k]].id : '';
        else if (f.type === 'project') o[f.k] = r[f.k] != null ? S.projects[r[f.k]].id : '';
        else if (f.type === 'crew') o[f.k] = r[f.k] != null ? S.crews[r[f.k]].id : '';
        else o[f.k] = r[f.k] == null ? '' : r[f.k];
      });
      return o;
    });

    S.site = {
      services: c.site.services.map(function (r, i) { return { id: 'sv' + i, name: r[0], desc: r[1] }; }),
      faqs: c.site.faqs.map(function (r, i) { return { id: 'fq' + i, q: r[0], a: r[1] }; }),
      testimonials: c.site.testimonials.map(function (r, i) { return { id: 'ts' + i, name: r[0], town: r[1], quote: r[2], show: true }; }),
      areas: c.site.areas.slice(),
      portfolio: c.site.portfolio.map(function (r, i) { return { id: 'pf' + i, title: r[0], town: r[1], kind: r[2], featured: r[3], photo: '', ph: i }; })
    };

    S.revenue = c.revenue.slice();
    S.revBase = c.revenueBase || 0; // sample approved work from the last 30 days that has no estimate record here
    S.completedBase = 14 + slug.length; // sample count of jobs finished earlier this year

    var a = [];
    var won = S.leads.filter(function (l) { return l.stage === c.wonStage; })[0];
    var firstNew = S.leads[0], e0 = S.estimates[0], p0 = S.projects[0];
    a.push({ icon: 'lead', text: 'New ' + c.labels.lead.toLowerCase() + ' from ' + firstNew.name, at: ts(0, 1), link: 'leads/' + firstNew.id });
    a.push({ icon: 'project', text: p0.name + ' moved to ' + c.projectStages[p0.stage], at: ts(0, 4), link: 'projects/' + p0.id });
    a.push({ icon: 'estimate', text: c.labels.estimate + ' #' + e0.number + ' marked ' + statuses.filter(function (s) { return s.k === e0.status; })[0].label.toLowerCase(), at: ts(1, 15), link: 'estimates/' + e0.id });
    if (won) a.push({ icon: 'check', text: won.name + ' moved to ' + c.leadStages[c.wonStage], at: ts(2, 11), link: 'leads/' + won.id });
    a.push({ icon: 'calendar', text: S.appts[0].title + ' completed', at: ts(2, 16), link: 'schedule' });
    a.push({ icon: 'globe', text: 'Website FAQ list updated', at: ts(4, 10), link: 'website' });
    S.activity = a;
    return S;
  }

  window.WD_DASH = {
    config: function (slug) { var c = CFG[slug] || CFG['halden-rowe']; if (!c.estStatus) c.estStatus = EST_STATUS; if (!c.estFields) c.estFields = []; return c; },
    seed: seed,
    dayISO: dayISO
  };
})();
