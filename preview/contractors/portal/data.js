/* Customer portal demo data. Everything here is fictional sample content.
   Dates are day offsets from "today" (d: -3 = three days ago) so the demo never looks stale.
   Proposal items: [description, detail, qty, unit, unit price]. */
window.WD_PORTAL = {

  /* ───────────── 01 Halden & Rowe: custom home ───────────── */
  'halden-rowe': {
    voice: {
      signinTitle: 'The Ellery Residence',
      signinSub: 'A quiet place to follow your home as it takes shape.',
      hello: 'Good to see you, Margaret and Thomas.',
      homeSub: 'The roof is on and the house is nearly weathertight.',
      timelineTitle: 'Build timeline', photosTitle: 'From the site', leadLabel: 'Your project manager'
    },
    customer: { name: 'Margaret & Thomas Ellery', first: 'Margaret', email: 'ellery.family@mail.example', initials: 'ME', address: '14 Overbrook Lane, Mountain Brook, AL' },
    project: {
      title: 'The Ellery Residence', ref: 'HR-2417', pct: 38, pctLabel: 'of the build complete',
      phase: 'Roof and dry-in', phaseNote: 'Month 5 of 14',
      week: ['Roof decking and underlayment finish on the main house', 'Window and exterior door delivery, with installation starting right after', 'Framing inspection with the city'],
      next: { label: 'Dry-in complete, rough mechanicals begin', d: 18 },
      stats: [['Started', { d: -150 }], ['Target handover', { d: 275 }], ['Selections approved', '11 of 19']]
    },
    lead: { name: 'Caroline V.', role: 'Project Manager', initials: 'CV' },
    attention: [
      { kind: 'Selection', title: 'Approve your interior finish selections', sub: 'Package B: flooring, tile, plumbing fixtures. Needed by {d:9} to hold the millwork slot.', href: '#/proposals/finishes', proposal: 'finishes' },
      { kind: 'Change order', title: 'Review change order 03: porch fireplace', sub: 'Adds a masonry fireplace to the screened porch.', href: '#/proposals/co-03', proposal: 'co-03' },
      { kind: 'Answered', title: 'Caroline answered your question about the pantry window', sub: 'Replied {d:-1}', href: '#/messages' }
    ],
    timeline: [
      { title: 'Design and pre-construction', s: -330, e: -180, status: 'done', sum: 'Architectural plans, engineering and the construction agreement.', items: ['Schematic design approved', 'Structural engineering complete', 'Construction agreement signed', 'Initial budget and allowances set'] },
      { title: 'Permits and site preparation', s: -180, e: -128, status: 'done', sum: 'Building permit issued, lot cleared, utilities staked.', items: ['Building permit issued by the city', 'Tree protection and erosion control in place', 'Lot cleared and rough graded', 'Temporary power set'] },
      { title: 'Foundation', s: -128, e: -92, status: 'done', sum: 'Footings, block foundation walls and waterproofing.', items: ['Footings poured and inspected', 'Foundation walls complete', 'Waterproofing and drain tile', 'Foundation survey filed'] },
      { title: 'Framing', s: -92, e: -12, status: 'done', sum: 'Floor systems, walls and roof structure.', items: ['First-floor walls and second-floor deck', 'Second-floor walls', 'Roof trusses set', 'Sheathing complete'] },
      { title: 'Roof and dry-in', s: -12, e: 18, status: 'now', sum: 'Roofing, windows and exterior doors make the house weathertight.', items: [['Roof decking', 1], ['Underlayment and flashing', 1], ['Windows and exterior doors', 0], ['Framing inspection', 0], ['Standing-seam accent roofs', 0]], note: 'Windows arrive this week. Once they are in, interior work is no longer weather dependent.' },
      { title: 'Rough plumbing, electrical and HVAC', s: 18, e: 62, status: 'next', sum: 'Mechanical systems run through the open walls.', items: ['Plumbing supply and drain lines', 'Electrical rough-in and low voltage', 'HVAC ducts and equipment set', 'Owner walkthrough of outlet and switch locations'] },
      { title: 'Insulation and drywall', s: 62, e: 104, status: 'next', sum: 'The rooms take their final shape.', items: ['Spray foam and batt insulation', 'Drywall hung and finished', 'Primer coat'] },
      { title: 'Interior finishes and millwork', s: 104, e: 215, status: 'next', sum: 'Cabinetry, trim, tile, flooring and paint.', items: ['Cabinetry and built-ins', 'Tile and stone', 'Hardwood flooring', 'Trim, doors and paint', 'Plumbing and lighting fixtures'] },
      { title: 'Exterior, drive and landscape', s: 160, e: 250, status: 'next', sum: 'Masonry, porches, drive and planting.', items: ['Brick and limestone', 'Porches and terraces', 'Driveway and walks', 'Landscape and irrigation'] },
      { title: 'Final walkthrough and handover', s: 255, e: 275, status: 'next', sum: 'Punch list, final inspections and your keys.', items: ['Certificate of occupancy', 'Owner orientation', 'Punch list complete', 'Warranty binder delivered'] }
    ],
    photos: [
      { f: '05.webp', d: -3, cap: 'Inside the main level. Stud walls and ceiling joists are complete and the subfloor is down.', alt: 'Interior of a framed house with open stud walls and a worker at a distance' },
      { f: '04.webp', d: -6, cap: 'Sheathing and roof deck are on. Window openings stay open until the units arrive.', alt: 'Two-storey framed house with sheathing and roof deck' },
      { f: '03.webp', d: -19, cap: 'Roof trusses set over the main house.', alt: 'Wood roof trusses against a blue sky' },
      { f: '02.webp', d: -58, cap: 'First-floor walls standing on the garage wing.', alt: 'Wood stud walls standing on a slab, partly sheathed' },
      { f: '01.webp', d: -104, cap: 'Foundation walls rising on the footings, with rebar capped for safety.', alt: 'Concrete block foundation walls with capped rebar and workers at a distance' }
    ],
    proposals: [
      { id: 'finishes', kind: 'Selections approval', title: 'Interior finish selections, Package B', ref: 'HR-2417-SEL-B', d: -5, valid: 14,
        intro: 'These are the finishes you chose with our design studio on your last visit, priced against the allowances in your construction agreement. Approving releases the orders so materials arrive ahead of the millwork phase.',
        items: [
          ['Hardwood flooring', 'Rift and quartered white oak, 5 in., site finished, main level and stair', 2840, 'sq ft', 16.5],
          ['Primary bath stone', 'Honed marble floor and shower walls', 410, 'sq ft', 48],
          ['Secondary bath tile', 'Handmade ceramic, three baths', 620, 'sq ft', 22],
          ['Plumbing fixtures', 'Unlacquered brass fittings, cast iron tub, 5 baths and kitchen', 1, 'lot', 38600],
          ['Kitchen counters', 'Quartzite, 3 cm, mitred island edge', 1, 'lot', 21400],
          ['Interior door hardware', 'Solid brass levers and hinges, 34 doors', 34, 'doors', 310]
        ],
        adjust: [['Allowances in your agreement', -138500]], totalLabel: 'Net change to contract',
        terms: ['Selections are final once ordered. Natural stone and handmade tile vary in tone and veining.', 'Lead times are 8 to 14 weeks. Late approval may move the millwork start date.', 'The net change is added to your next scheduled draw.'] },
      { id: 'co-03', kind: 'Change order', title: 'Change order 03: screened porch fireplace', ref: 'HR-2417-CO-03', d: -2, valid: 21,
        intro: 'You asked us to price a wood-burning masonry fireplace on the screened porch. This adds a footing, chimney and hearth, and three working days to the exterior schedule.',
        items: [
          ['Footing and foundation', 'Engineered footing tied into the porch slab', 1, 'lot', 3850],
          ['Masonry fireplace and chimney', 'Firebrick box, reclaimed brick face, clay flue', 1, 'lot', 19400],
          ['Limestone hearth and mantel', 'Honed limestone, single-piece mantel', 1, 'lot', 5200],
          ['Framing and roof flashing', 'Chimney chase, cricket and copper flashing', 1, 'lot', 2950]
        ],
        totalLabel: 'Change order total',
        terms: ['Adds three working days to the exterior phase. Handover date is unchanged.', 'Billed with the exterior masonry draw.', 'Requires a revised permit drawing, which we file on your behalf.'] }
    ],
    thread: [
      { from: 'team', who: 'Caroline V.', d: -6, t: '16:12', text: 'Sheathing passed our internal check today and the roofers started on the deck. I added new photos from the main level.' },
      { from: 'me', d: -2, t: '09:40', text: 'Could the pantry window move about a foot to the left so it centres on the counter run? We noticed it on our last visit.' },
      { from: 'team', who: 'Caroline V.', d: -1, t: '11:05', text: 'Yes. The framers can shift that opening before the windows arrive, at no cost since the header is long enough. I have marked it on the plan set and will send a photo once it is done.' },
      { from: 'team', who: 'Caroline V.', d: -1, t: '11:07', text: 'One reminder: your Package B finish selections are waiting for approval under Proposals. Approving by next week keeps the flooring on schedule.' }
    ],
    appts: [
      { id: 'walk', title: 'Framing walkthrough on site', d: 4, t: '10:00', dur: 90, who: 'Caroline V. and Ben A., site superintendent', where: '14 Overbrook Lane, Mountain Brook', notes: 'We will walk every room before windows go in. Bring closed-toe shoes. Hard hats are provided.', windows: [[5, '14:00'], [7, '09:00'], [8, '10:30']] },
      { id: 'elec', title: 'Electrical and lighting walkthrough', d: 24, t: '09:00', dur: 120, who: 'Caroline V. and the electrician', where: '14 Overbrook Lane, Mountain Brook', notes: 'We confirm every switch, outlet and fixture location before wiring begins.', windows: [[25, '13:00'], [27, '09:00'], [28, '15:00']] },
      { id: 'studio', title: 'Design studio: lighting and paint', d: 39, t: '13:30', dur: 120, who: 'Lucia M., interior designer', where: 'Halden & Rowe studio, Birmingham', notes: 'The second selections visit. We will have fixture samples and paint drawdowns ready.', windows: [[40, '10:00'], [42, '13:30'], [45, '11:00']] }
    ],
    docs: [
      { id: 'agreement', title: 'Construction agreement', type: 'Contract', d: -200, size: '1.8 MB' },
      { id: 'permit', title: 'Building permit', type: 'Permit', d: -176, size: '212 KB' },
      { id: 'plans', title: 'Architectural plan set, revision 4', type: 'Plans', d: -188, size: '14.2 MB' },
      { id: 'selections', title: 'Selections sheet, Package A (approved)', type: 'Selections', d: -64, size: '540 KB' },
      { id: 'insurance', title: "Builder's risk insurance certificate", type: 'Insurance', d: -170, size: '148 KB' },
      { id: 'survey', title: 'Foundation survey', type: 'Report', d: -94, size: '820 KB' },
      { id: 'warranty', title: 'Home warranty overview', type: 'Warranty', d: -200, size: '260 KB' }
    ],
    payments: { title: 'Draw schedule', note: 'Draws are tied to milestones, not dates.', rows: [
      ['Deposit at signing', -200, 96000, 'Paid'], ['Draw 1: foundation complete', -90, 212000, 'Paid'], ['Draw 2: framing complete', -10, 288000, 'Paid'],
      ['Draw 3: dry-in', 18, 240000, 'Upcoming'], ['Draw 4: rough mechanicals', 62, 224000, 'Upcoming'], ['Draw 5: drywall', 104, 192000, 'Upcoming'],
      ['Draw 6: interior finishes', 215, 256000, 'Upcoming'], ['Final draw at handover', 275, 92000, 'Upcoming']] }
  },

  /* ───────────── 02 Anvilcrest: roof replacement ───────────── */
  'anvilcrest': {
    voice: {
      signinTitle: 'Your roof. Every step.',
      signinSub: 'Track your replacement from inspection to final nail.',
      hello: 'Marcus, your new roof goes on this week.',
      homeSub: 'Claim approved. Materials on site. Crew scheduled.',
      timelineTitle: 'Job timeline', photosTitle: 'Job photos', leadLabel: 'Your project coordinator'
    },
    customer: { name: 'Marcus Tolliver', first: 'Marcus', email: 'm.tolliver@mail.example', initials: 'MT', address: '208 Larkspur Drive, Madison, AL' },
    project: {
      title: 'Full roof replacement', ref: 'AC-8841', pct: 60, pctLabel: 'complete', bar: true,
      phase: 'Install prep', phaseNote: 'Hail claim approved',
      week: ['Crew walk and driveway protection the afternoon before install', 'Tear-off and install: two days, weather permitting', 'Magnetic nail sweep and gutter clean-out the same day we finish'],
      next: { label: 'Tear-off and install begins', d: 2 },
      stats: [['Storm date', { d: -31 }], ['Install', { d: 2 }], ['Roof size', '31 squares']]
    },
    lead: { name: 'Dana R.', role: 'Project Coordinator', initials: 'DR' },
    attention: [
      { kind: 'Upgrade', title: 'Decide on the Class 4 impact shingle upgrade', sub: 'Optional. We need your answer by {d:1} to swap the material.', href: '#/proposals/class4', proposal: 'class4' },
      { kind: 'Scope', title: 'Sign off on the final scope of work', sub: 'Matches the scope your insurer approved.', href: '#/proposals/scope', proposal: 'scope' },
      { kind: 'Answered', title: 'Dana answered your question about the satellite dish', sub: 'Replied {d:-1}', href: '#/messages' }
    ],
    timeline: [
      { title: 'Storm inspection', s: -24, e: -24, status: 'done', sum: 'Full roof, gutter and soft-metal inspection with photo report.', items: ['42-photo inspection report', 'Hail hits documented on all four slopes', 'Soft-metal damage on vents and gutters', 'Attic checked for active leaks: none found'] },
      { title: 'Claim filed and adjuster meeting', s: -21, e: -13, status: 'done', sum: 'We met your adjuster on the roof and walked the damage together.', items: ['You filed the claim with your insurer', 'Adjuster meeting on site', 'Our measurements matched the adjuster within 1 square'] },
      { title: 'Claim approved', s: -9, e: -9, status: 'done', sum: 'Your insurer approved full replacement.', items: ['Approval letter received', 'Scope reviewed line by line with you', 'Deductible and depreciation explained'] },
      { title: 'Material selection and order', s: -8, e: -4, status: 'done', sum: 'Shingle line and colour chosen, materials ordered.', items: ['Architectural shingle in Weathered Slate', 'Ridge vent and synthetic underlayment', 'New drip edge in black', 'City permit pulled'] },
      { title: 'Material delivery', s: -1, e: -1, status: 'done', sum: 'Shingles and accessories delivered and staged at the top of the driveway.', items: ['31 squares of shingles', 'Underlayment, starter and ridge cap', 'Delivery checked against the order'] },
      { title: 'Tear-off and install', s: 2, e: 3, status: 'now', sum: 'Two working days. Crew arrives at 7:00 AM.', items: [['Protect landscaping and driveway', 0], ['Tear off to the deck and inspect decking', 0], ['Ice and water barrier in valleys, synthetic underlayment', 0], ['Shingles, flashing, ridge vent', 0], ['Daily clean-up and magnetic nail sweep', 0]], note: 'Please move vehicles out of the garage the night before. Expect noise from 7 AM to about 6 PM.' },
      { title: 'Final inspection and clean-up', s: 4, e: 4, status: 'next', sum: 'Quality inspection by a manager who was not on the crew.', items: ['40-point final inspection', 'City inspection', 'Gutters cleaned, second nail sweep'] },
      { title: 'Warranty registration and final invoice', s: 5, e: 10, status: 'next', sum: 'We register your warranty and send completion documents to your insurer.', items: ['Manufacturer warranty registered', 'Completion certificate sent to insurer', 'Final invoice issued'] }
    ],
    photos: [
      { f: '05.webp', d: -1, cap: 'Access check before delivery. Ladder position and gutter protection confirmed for install day.', alt: 'A roofer at the foot of a ladder leaning on the gutter of a house with a worn shingle roof' },
      { f: '01.webp', d: -24, cap: 'Inspection day. Measuring exposure and marking hail hits on the rear slope.', alt: 'Two inspectors in safety harnesses measuring shingles on a roof' },
      { f: '02.webp', d: -24, cap: 'A missing shingle tab found on the west slope. Included in the report to your insurer.', alt: 'Close-up of grey asphalt shingles with one missing' },
      { f: '04.webp', d: -24, cap: 'Overview before work begins, used to measure the roof at 31 squares.', alt: 'Aerial view of a single-storey house with a grey shingle roof' }
    ],
    proposals: [
      { id: 'scope', kind: 'Scope of work', title: 'Roof replacement: final scope', ref: 'AC-8841-S1', d: -8, valid: 30,
        intro: 'This is the full scope for your roof, written to match what your insurer approved. Your out-of-pocket cost for this scope is your deductible.',
        items: [
          ['Tear-off and disposal', 'Remove one layer of shingles and felt, haul away', 31, 'sq', 68],
          ['Architectural shingles', 'Limited lifetime, Weathered Slate', 31, 'sq', 312],
          ['Synthetic underlayment', 'Full deck coverage', 31, 'sq', 34],
          ['Ice and water barrier', 'Valleys, eaves and penetrations', 6, 'rolls', 118],
          ['Drip edge and flashing', 'New drip edge, step and counter flashing', 248, 'ft', 4.5],
          ['Ridge vent and cap', 'Continuous ridge ventilation', 64, 'ft', 13],
          ['Pipe boots and vents', 'Replace 5 pipe boots, 3 box vents', 8, 'ea', 62],
          ['Permit and inspection', 'City of Madison', 1, 'ea', 185]
        ],
        adjust: [['Covered by your insurance claim', -14671]], totalLabel: 'You pay (deductible)',
        terms: ['Rotted decking, if found, is replaced at $72 per sheet after we show you photos.', 'Workmanship warranty: 10 years. Manufacturer warranty registered in your name.', 'We bill your insurer directly for the covered amount. Your deductible is due on completion.'] },
      { id: 'class4', kind: 'Change order', title: 'Upgrade to Class 4 impact-rated shingles', ref: 'AC-8841-CO-01', d: -3, valid: 4,
        intro: 'An optional upgrade. Class 4 shingles are tested against 2-inch hail, and some insurers offer a premium discount for them. Ask your agent before deciding. This is not covered by your claim.',
        items: [
          ['Class 4 impact-rated shingle', 'Price difference over the approved shingle, same colour', 31, 'sq', 54],
          ['Matching Class 4 ridge cap', 'Price difference', 64, 'ft', 2.25]
        ],
        totalLabel: 'Upgrade total (owner paid)',
        terms: ['Does not change the install date if approved by the deadline shown.', 'Paid with your deductible on completion.', 'Any insurance discount is decided by your insurer, not by Anvilcrest.'] }
    ],
    thread: [
      { from: 'team', who: 'Dana R.', d: -9, t: '14:30', text: 'Good news: your insurer approved the full replacement. I uploaded the approval letter under Documents and the scope under Proposals.' },
      { from: 'me', d: -2, t: '18:22', text: 'Do I need to take the satellite dish down before the crew comes?' },
      { from: 'team', who: 'Dana R.', d: -1, t: '08:15', text: 'No need. The crew detaches and resets it on a new mount, and reseals the old holes. You may need to re-aim it if the signal drops, and we can help with that.' },
      { from: 'team', who: 'Dana R.', d: -1, t: '15:48', text: 'Materials were delivered this afternoon and checked against the order. Install is set to start in two days at 7:00 AM. I will message you the evening before if weather changes anything.' }
    ],
    appts: [
      { id: 'install', title: 'Tear-off and install, day 1', d: 2, t: '07:00', dur: 660, who: 'Crew lead Hector P. and a crew of 7', where: '208 Larkspur Drive, Madison', notes: 'Move vehicles out of the garage the night before. Keep pets indoors. Someone should be reachable by phone.', windows: [[5, '07:00'], [6, '07:00'], [9, '07:00']] },
      { id: 'final', title: 'Final inspection walkthrough', d: 4, t: '16:00', dur: 45, who: 'Dana R. and quality manager Lee S.', where: '208 Larkspur Drive, Madison', notes: 'We walk the property with you, show the inspection checklist and answer questions.', windows: [[5, '09:00'], [5, '16:00'], [6, '11:00']] }
    ],
    docs: [
      { id: 'report', title: 'Storm inspection report', type: 'Report', d: -24, size: '6.4 MB' },
      { id: 'approval', title: 'Insurance claim approval letter', type: 'Insurance', d: -9, size: '184 KB' },
      { id: 'agreement', title: 'Roofing agreement', type: 'Contract', d: -8, size: '320 KB' },
      { id: 'permit', title: 'Re-roof permit, City of Madison', type: 'Permit', d: -5, size: '96 KB' },
      { id: 'coi', title: 'Certificate of insurance and licence', type: 'Insurance', d: -8, size: '142 KB' },
      { id: 'warranty', title: 'Warranty summary', type: 'Warranty', d: -8, size: '210 KB' }
    ],
    payments: { title: 'Payment summary', note: 'We bill your insurer directly for the covered amount.', rows: [
      ['Insurance: first payment (actual cash value)', -6, 10360, 'Received'], ['Insurance: recoverable depreciation', 10, 4311, 'After completion'], ['Your deductible', 5, 1500, 'Due on completion']] }
  },

  /* ───────────── 03 Clearwell: maintenance member + service ticket ───────────── */
  'clearwell': {
    voice: {
      signinTitle: 'Your home comfort account',
      signinSub: 'Equipment, visits and service requests in one calm place.',
      hello: 'Hi Renee. Jo is on the way.',
      homeSub: 'Your water heater visit is today. Everything else is running smoothly.',
      timelineTitle: 'Service timeline', photosTitle: 'Visit photos', leadLabel: 'Your service advisor'
    },
    customer: { name: 'Renee Caldwell', first: 'Renee', email: 'renee.caldwell@mail.example', initials: 'RC', address: '37 Windrow Court, Pike Road, AL' },
    project: {
      title: 'Service ticket: water heater', ref: 'CW-55102', pct: 60, pctLabel: 'of this ticket',
      phase: 'Technician en route', phaseNote: 'Comfort Club Plus member',
      steps: ['Requested', 'Scheduled', 'En route', 'On site', 'Complete'], step: 2,
      week: ['Today: Jo L. diagnoses the water heater, arrival window 1 to 3 PM', 'Your repair or replace estimate is ready to review before the visit', 'Fall heating tune-up is booked for next week'],
      next: { label: 'Fall heating tune-up', d: 9 },
      stats: [['Member since', { d: -525 }], ['Plan renews', { d: 205 }], ['Visits used', '2 of 3']]
    },
    lead: { name: 'Marcus T.', role: 'Service Advisor', initials: 'MT' },
    attention: [
      { kind: 'Estimate', title: 'Choose repair or replacement for the water heater', sub: 'Two options are ready. Jo can do either one today.', href: '#/proposals', proposal: 'replace', alt: 'repair' },
      { kind: 'Visit', title: 'Confirm someone will be home from 1 to 3 PM today', sub: 'An adult needs to be present for gas appliance work.', href: '#/appointments' },
      { kind: 'Answered', title: 'Marcus answered your question about member pricing', sub: 'Replied {d:-1}', href: '#/messages' }
    ],
    extras: [{ title: 'Your equipment', note: 'Ages are from install date. Sample data.', cols: ['Equipment', 'Installed', 'Status'], rows: [
      ['Heat pump, 3 ton, 16 SEER2', '6 yrs', 'Good'], ['Air handler with variable-speed blower', '6 yrs', 'Good'], ['Gas water heater, 50 gal', '11 yrs', 'Needs attention'], ['Smart thermostat', '2 yrs', 'Good'], ['Whole-home media filter, 4 in.', 'Changed 5 mo ago', 'Due soon']] }],
    timeline: [
      { title: 'Membership renewed', s: -160, e: -160, status: 'done', sum: 'Comfort Club Plus: two tune-ups, one plumbing inspection, priority scheduling.', items: ['15% off repairs', 'No after-hours fee', 'Priority same-day scheduling'] },
      { title: 'Spring cooling tune-up', s: -150, e: -150, status: 'done', sum: '21-point check of the heat pump and air handler.', items: ['Coils cleaned', 'Refrigerant pressures in range', 'Condensate drain cleared', 'Capacitor tested: within 4% of rating'] },
      { title: 'Water heater flush', s: -92, e: -92, status: 'done', sum: 'Annual flush. Technician noted sediment and an ageing anode rod.', items: ['Tank flushed', 'Anode rod about 80% depleted', 'Recommended planning for replacement within 12 to 18 months'] },
      { title: 'Service ticket: water not staying hot', s: -1, e: 0, status: 'now', sum: 'You reported lukewarm water after about ten minutes.', items: [['Request received', 1], ['Visit scheduled for today, 1 to 3 PM', 1], ['Technician en route', 1], ['Diagnosis on site', 0], ['Repair or replacement', 0]], note: 'Jo L. has your equipment history and both estimates on the truck tablet.' },
      { title: 'Fall heating tune-up', s: 9, e: 9, status: 'next', sum: 'Heat mode check before the first cold snap.', items: ['Heat strips and defrost cycle tested', 'Filter replaced (included)', 'Thermostat schedule reviewed'] },
      { title: 'Annual plumbing inspection', s: 75, e: 75, status: 'next', sum: 'Whole-home check of fixtures, supply lines and water pressure.', items: ['Water pressure and regulator', 'Supply lines and shut-offs', 'Drain flow test'] },
      { title: 'Plan renewal', s: 205, e: 205, status: 'next', sum: 'Your plan renews automatically. You can change or cancel any time.', items: ['Renewal reminder 30 days before'] }
    ],
    photos: [
      { f: '04.webp', d: -92, cap: 'Supply union at the water heater re-seated and leak checked during the flush visit.', alt: 'Hands tightening a brass pipe union' },
      { f: '02.webp', d: -92, cap: 'Water heater flush. Fittings checked and tightened at the top of the tank.', alt: 'A hand tightening a pipe fitting on top of a tank water heater' },
      { f: '05.webp', d: -150, cap: 'Equipment survey for your member file: air handler, ductwork and water heater.', alt: 'Utility area with an air handler, ductwork and a water heater' },
      { f: '01.webp', d: -150, cap: 'Spring tune-up. Inspecting the outdoor unit coil and fan.', alt: 'A technician shining a flashlight into an outdoor AC unit' },
      { f: '03.webp', d: -150, cap: 'Thermostat schedule reviewed after the tune-up.', alt: 'A round wall thermostat showing a heat setting' }
    ],
    proposals: [
      { id: 'replace', kind: 'Estimate, option A', title: 'Replace with a hybrid heat pump water heater', ref: 'CW-55102-A', d: -1, valid: 30,
        intro: 'Your tank is 11 years old and the anode rod was mostly depleted at the last flush. Replacement is the longer-term fix. A hybrid heat pump model uses roughly a third of the energy of a standard electric tank.',
        items: [
          ['Hybrid heat pump water heater', '50 gallon, 10-year tank and parts warranty', 1, 'ea', 2380],
          ['Installation', 'Remove and haul away old tank, new valves, pan and drain line', 1, 'ea', 890],
          ['Electrical circuit', 'Dedicated 240V 30A circuit from panel', 1, 'ea', 540],
          ['Cap gas line and remove flue', 'Capped at the shut-off, flue opening sealed', 1, 'ea', 260],
          ['Permit', 'Plumbing and electrical', 1, 'ea', 120]
        ],
        adjust: [['Comfort Club Plus member discount (15% of labour)', -254]], totalLabel: 'Estimated total',
        terms: ['Price is firm for 30 days. Utility rebates, if any, are paid to you by the utility.', 'Same-day installation if approved before the technician arrives.', '2-year labour warranty.'] },
      { id: 'repair', kind: 'Estimate, option B', title: 'Repair the existing water heater', ref: 'CW-55102-B', d: -1, valid: 30,
        intro: 'The most likely cause is a failing thermocouple and gas control valve. A repair gets hot water back today for less, but does not reset the age of the tank.',
        items: [
          ['Diagnostic visit', 'Included with your membership', 1, 'ea', 0],
          ['Gas control valve and thermocouple', 'Manufacturer part', 1, 'ea', 286],
          ['Anode rod', 'Magnesium replacement rod', 1, 'ea', 74],
          ['Labour', 'About 1.5 hours', 1.5, 'hr', 128]
        ],
        adjust: [['Comfort Club Plus member discount (15%)', -83]], totalLabel: 'Estimated total',
        terms: ['If Jo finds a different cause on site, you will get a revised estimate before any work.', '90-day warranty on repair parts and labour.', 'A repair does not extend the tank warranty.'] }
    ],
    thread: [
      { from: 'me', d: -1, t: '07:48', text: 'Our hot water turns lukewarm after about ten minutes in the shower. It started two days ago. Is the diagnostic visit covered by my plan?' },
      { from: 'team', who: 'Marcus T.', d: -1, t: '08:02', text: 'Sorry about the cold showers, Renee. Yes, the diagnostic visit is covered by Comfort Club Plus, and repairs are 15% off. I have you booked for tomorrow between 1 and 3 PM with Jo L.' },
      { from: 'team', who: 'Marcus T.', d: -1, t: '08:05', text: 'Because your tank is 11 years old, I put two estimates under Proposals: a repair and a replacement. No pressure either way. Jo will confirm the cause first.' },
      { from: 'team', who: 'Dispatch', d: 0, t: '12:36', text: 'Jo L. has finished the previous visit and is on the way. You will get a text when the van is ten minutes out.' }
    ],
    appts: [
      { id: 'wh', title: 'Water heater diagnostic visit', d: 0, t: '13:00', dur: 120, who: 'Jo L., licensed plumbing technician', where: '37 Windrow Court, Pike Road', notes: 'Arrival window 1 to 3 PM. Please clear a path to the utility closet. An adult must be home.', windows: [[1, '08:00'], [1, '13:00'], [2, '10:00']] },
      { id: 'fall', title: 'Fall heating tune-up', d: 9, t: '10:00', dur: 75, who: 'Clearwell maintenance technician', where: '37 Windrow Court, Pike Road', notes: 'Included with your plan. We bring the filter.', windows: [[10, '08:00'], [12, '13:00'], [14, '10:00']] },
      { id: 'plumb', title: 'Annual plumbing inspection', d: 75, t: '09:00', dur: 60, who: 'Clearwell plumbing technician', where: '37 Windrow Court, Pike Road', notes: 'Included with your plan.', windows: [[76, '09:00'], [78, '14:00'], [82, '09:00']] }
    ],
    docs: [
      { id: 'plan', title: 'Comfort Club Plus membership agreement', type: 'Contract', d: -160, size: '188 KB' },
      { id: 'tuneup', title: 'Spring tune-up report', type: 'Report', d: -150, size: '420 KB' },
      { id: 'flush', title: 'Water heater flush report', type: 'Report', d: -92, size: '310 KB' },
      { id: 'warranty', title: 'Heat pump warranty registration', type: 'Warranty', d: -2190, size: '96 KB' },
      { id: 'coi', title: 'Licence and insurance certificate', type: 'Insurance', d: -160, size: '134 KB' },
      { id: 'invoice', title: 'Membership invoice', type: 'Invoice', d: -160, size: '72 KB' }
    ],
    payments: { title: 'Billing summary', note: 'Your plan is billed once a year.', rows: [
      ['Comfort Club Plus, annual plan', -160, 228, 'Paid'], ['Water heater flush', -92, 0, 'Included'], ['Water heater ticket', 0, 0, 'Estimate pending'], ['Plan renewal', 205, 228, 'Upcoming']] }
  },

  /* ───────────── 04 Fernhollow: backyard build ───────────── */
  'fernhollow': {
    voice: {
      signinTitle: 'Your garden, growing',
      signinSub: 'Follow the Okafor backyard from first dig to first swim.',
      hello: 'Hello, Okafor family.',
      homeSub: 'The patio is taking shape, and planting is next.',
      timelineTitle: 'Project timeline', photosTitle: 'Garden journal', leadLabel: 'Your designer'
    },
    customer: { name: 'Adaeze & Sam Okafor', first: 'Adaeze', email: 'okafor.home@mail.example', initials: 'AO', address: '5 Camellia Bend, Fairhope, AL' },
    project: {
      title: 'Pool, patio and planting', ref: 'FH-3096', pct: 55, pctLabel: 'of your backyard complete',
      phase: 'Hardscape: patio and walls', phaseNote: 'Week 7 of 12',
      week: ['Paver patio: the main terrace is laid, the pool surround is under way', 'Seat wall footings poured midweek', 'Your planting plan is ready for a final look'],
      next: { label: 'Planting and irrigation begin', d: 12 },
      stats: [['Broke ground', { d: -47 }], ['First swim, roughly', { d: 34 }], ['Plants on order', '0 of 164']]
    },
    lead: { name: 'Wren H.', role: 'Landscape Designer and Project Lead', initials: 'WH' },
    attention: [
      { kind: 'Planting plan', title: 'Approve the planting plan and plant list', sub: 'The nursery holds our order until {d:6}.', href: '#/proposals/planting', proposal: 'planting' },
      { kind: 'Change order', title: 'Review the fire bowl addition you asked about', sub: 'A gas fire bowl on the seat wall, priced as a change order.', href: '#/proposals/firebowl', proposal: 'firebowl' },
      { kind: 'Answered', title: 'Wren answered your question about the gardenias', sub: 'Replied {d:-2}', href: '#/messages' }
    ],
    timeline: [
      { title: 'Design and 3D plan', s: -110, e: -72, status: 'done', sum: 'Site measure, concept sketches and the final 3D walkthrough.', items: ['Site measure and soil test', 'Two concept directions', 'Final plan and 3D walkthrough approved'] },
      { title: 'Permits and utility locate', s: -72, e: -50, status: 'done', sum: 'Pool permit, barrier plan and underground utility marking.', items: ['Pool permit issued', 'Utilities marked', 'Access route protected with ground mats'] },
      { title: 'Excavation', s: -47, e: -41, status: 'done', sum: 'Pool dig and rough grading for the patio.', items: ['Pool excavated', 'Soil hauled off, topsoil stockpiled for beds', 'Patio sub-base graded'] },
      { title: 'Pool shell, plumbing and liner', s: -41, e: -18, status: 'done', sum: 'Structure, plumbing, equipment pad and liner.', items: ['Pool walls and floor', 'Plumbing pressure tested', 'Equipment pad set', 'Liner fitted'] },
      { title: 'Hardscape: patio and walls', s: -18, e: 11, status: 'now', sum: 'Paver terrace, pool surround, seat wall and steps.', items: [['Main terrace pavers', 1], ['Pool surround and coping', 0], ['Seat wall and steps', 0], ['Polymeric sand and sealing', 0]], note: 'Rain slowed us by one day this week. We still expect to finish hardscape on schedule.' },
      { title: 'Planting and irrigation', s: 12, e: 24, status: 'next', sum: 'Trees first, then shrubs, perennials and drip irrigation.', items: ['Three specimen trees craned in', 'Shrub and perennial beds', 'Drip irrigation and smart controller', 'Pine straw mulch'] },
      { title: 'Lighting and pool start-up', s: 24, e: 32, status: 'next', sum: 'Low-voltage lighting, pool fill and water balancing.', items: ['Path and tree lighting', 'Pool filled and balanced', 'Pool school: we show you the equipment'] },
      { title: 'Final walkthrough', s: 34, e: 34, status: 'next', sum: 'We walk the garden together and hand over your care guide.', items: ['Plant care guide', 'First-year maintenance schedule', 'Warranty documents'] }
    ],
    photos: [
      { f: '03.webp', d: -2, cap: 'Setting the string line for the terrace edge. The crew worked through the rain.', alt: 'A worker in a rain suit checking a string line beside freshly laid pavers' },
      { f: '04.webp', d: -2, cap: 'Pavers going down by hand, one stack at a time.', alt: 'A gloved hand lifting a stack of concrete pavers' },
      { f: '05.webp', d: -8, cap: 'At the nursery, walking the shrub selections with the grower.', alt: 'Potted shrubs grouped in beds at an outdoor nursery' },
      { f: '02.webp', d: -20, cap: 'Liner day. Three installers fitting and smoothing the pool liner.', alt: 'An unfinished pool with a blue liner being fitted by three workers' },
      { f: '01.webp', d: -46, cap: 'First dig. The pool excavation begins.', alt: 'A backhoe bucket digging into soil' }
    ],
    proposals: [
      { id: 'planting', kind: 'Planting plan', title: 'Planting plan and plant list', ref: 'FH-3096-PL', d: -4, valid: 10,
        intro: 'This is the final plant list from your approved design, adjusted for what looked best at the nursery last week. Everything is chosen for Fairhope heat, humidity and coastal soil.',
        items: [
          ['Specimen trees', 'Two live oaks 45 gal, one Japanese maple 30 gal', 3, 'ea', 1180],
          ['Screening hedge', 'Podocarpus, 7 gal, along the east fence', 28, 'ea', 86],
          ['Flowering shrubs', 'Gardenia, oakleaf hydrangea, camellia sasanqua', 42, 'ea', 58],
          ['Perennials and grasses', 'Muhly grass, agapanthus, salvia, autumn fern', 91, 'ea', 19],
          ['Soil preparation', 'Compost, soil conditioner and bed shaping', 1, 'lot', 1650],
          ['Drip irrigation', 'Four zones with a smart controller', 1, 'lot', 3400],
          ['Pine straw mulch', 'All beds', 46, 'bales', 11]
        ],
        totalLabel: 'Planting total',
        terms: ['Trees and shrubs carry a one-year replacement warranty when our irrigation is installed.', 'We may substitute an equal plant if the nursery runs short, and we ask you first.', 'Included in your contract price. This approval confirms the plant list, not a new charge.'] },
      { id: 'firebowl', kind: 'Change order', title: 'Change order 02: gas fire bowl on the seat wall', ref: 'FH-3096-CO-02', d: -3, valid: 14,
        intro: 'You asked about adding fire near the seating. A 36-inch cast concrete bowl on a widened section of the seat wall keeps it clear of the pool surround.',
        items: [
          ['Cast concrete fire bowl', '36 in., natural grey, with burner and lava rock', 1, 'ea', 2650],
          ['Gas line extension', 'From the pool heater stub, 38 ft, trenched before pavers close', 38, 'ft', 34],
          ['Seat wall pedestal', 'Widened wall section and capstone', 1, 'lot', 980],
          ['Gas permit and pressure test', 'City of Fairhope', 1, 'ea', 210]
        ],
        totalLabel: 'Change order total',
        terms: ['Needs approval before the pool surround is laid so the gas line can go under the pavers.', 'Adds one working day.', 'Billed with the hardscape milestone.'] }
    ],
    thread: [
      { from: 'team', who: 'Wren H.', d: -8, t: '15:20', text: 'I walked the nursery this morning. The gardenias and oakleaf hydrangeas look wonderful, so I tagged ours. Photo is in your journal.' },
      { from: 'me', d: -3, t: '19:04', text: 'Will the gardenias be safe that close to the pool? We were worried about splash and chlorine.' },
      { from: 'team', who: 'Wren H.', d: -2, t: '08:44', text: 'Good question. I set them six feet back from the coping, beyond normal splash, and the bed drains away from the pool. Your pool runs on a salt system at a low level that these shrubs tolerate well.' },
      { from: 'team', who: 'Wren H.', d: -2, t: '08:47', text: 'The updated planting plan is under Proposals whenever you are ready. I also priced the fire bowl you mentioned as a separate change order.' }
    ],
    appts: [
      { id: 'layout', title: 'Planting layout walk', d: 11, t: '08:30', dur: 60, who: 'Wren H.', where: '5 Camellia Bend, Fairhope', notes: 'We set every plant out in its pot before anything goes in the ground, so you can move things around.', windows: [[11, '16:00'], [12, '08:30'], [13, '10:00']] },
      { id: 'trees', title: 'Tree delivery and crane day', d: 12, t: '07:30', dur: 240, who: 'Planting crew and crane operator', where: '5 Camellia Bend, Fairhope', notes: 'The street side of the drive needs to be clear. The crane is on site for about three hours.', windows: [[13, '07:30'], [14, '07:30'], [17, '07:30']] },
      { id: 'pool', title: 'Pool school and start-up', d: 30, t: '16:00', dur: 60, who: 'Pool technician Ansel B.', where: '5 Camellia Bend, Fairhope', notes: 'A relaxed lesson on your pump, salt system and automation app.', windows: [[31, '10:00'], [32, '16:00'], [33, '09:00']] }
    ],
    docs: [
      { id: 'agreement', title: 'Landscape construction agreement', type: 'Contract', d: -74, size: '410 KB' },
      { id: 'plans', title: 'Final design plan and 3D views', type: 'Plans', d: -72, size: '9.6 MB' },
      { id: 'permit', title: 'Pool and barrier permit', type: 'Permit', d: -52, size: '128 KB' },
      { id: 'selections', title: 'Materials selections: pavers, coping, wall stone', type: 'Selections', d: -60, size: '1.1 MB' },
      { id: 'coi', title: 'Certificate of insurance', type: 'Insurance', d: -74, size: '140 KB' },
      { id: 'warranty', title: 'Plant and hardscape warranty', type: 'Warranty', d: -74, size: '176 KB' }
    ],
    payments: { title: 'Milestone payments', note: 'Each payment is due when its milestone is complete.', rows: [
      ['Design fee', -110, 2400, 'Paid'], ['Deposit at signing', -74, 18600, 'Paid'], ['Excavation complete', -41, 22000, 'Paid'], ['Pool shell and liner complete', -18, 26500, 'Paid'],
      ['Hardscape complete', 11, 19800, 'Upcoming'], ['Planting complete', 24, 12400, 'Upcoming'], ['Final walkthrough', 34, 6200, 'Upcoming']] }
  },

  /* ───────────── 05 Corevolt: whole-home generator ───────────── */
  'corevolt': {
    voice: {
      signinTitle: 'Project access',
      signinSub: 'Live status for your standby generator installation.',
      hello: 'Elena, your install is on schedule.',
      homeSub: 'Permit approved. Pad cured. Generator arrives tomorrow.',
      timelineTitle: 'Install sequence', photosTitle: 'Site photos', leadLabel: 'Your project lead'
    },
    customer: { name: 'Elena Marsh', first: 'Elena', email: 'elena.marsh@mail.example', initials: 'EM', address: '912 Hollis Ridge Road, Northport, AL' },
    project: {
      title: '24 kW standby generator', ref: 'CV-7203', pct: 45, pctLabel: 'complete',
      phase: 'Generator delivery and set', phaseNote: 'Step 5 of 9',
      week: ['Generator delivered and set on the pad', 'Gas line run from the meter and pressure tested', 'Transfer switch installed: power is off for about 4 hours that day'],
      next: { label: 'Gas line installation', d: 3 },
      stats: [['Generator', '24 kW, air cooled'], ['Transfer switch', '200 A automatic'], ['Planned outage', '4 hrs on {d:5}']]
    },
    lead: { name: 'Tobias K.', role: 'Project Lead, Master Electrician', initials: 'TK' },
    attention: [
      { kind: 'Change order', title: 'Approve the load management module', sub: 'Lets the generator carry both AC systems. Needed before {d:4}.', href: '#/proposals/loadshed', proposal: 'loadshed' },
      { kind: 'Proposal', title: 'Review the maintenance and monitoring plan', sub: 'Optional. Starts after commissioning.', href: '#/proposals/care', proposal: 'care' },
      { kind: 'Heads up', title: 'Plan for a 4-hour power outage on {d:5}', sub: 'From about 9 AM while we tie in the transfer switch.', href: '#/appointments' }
    ],
    timeline: [
      { title: 'Site survey and load calculation', s: -34, e: -34, status: 'done', sum: 'Panel audit, load calculation and generator placement.', items: ['Whole-home load calculation: 19.2 kW peak', 'Placement set 5 ft from openings', 'Gas meter capacity confirmed with the utility'] },
      { title: 'Proposal and deposit', s: -30, e: -26, status: 'done', sum: 'Scope approved and equipment ordered.', items: ['24 kW generator and 200 A transfer switch ordered', 'Deposit received'] },
      { title: 'Permits', s: -26, e: -9, status: 'done', sum: 'Electrical and gas permits approved.', items: ['Electrical permit approved', 'Gas permit approved', 'HOA placement letter on file'] },
      { title: 'Concrete pad', s: -5, e: -4, status: 'done', sum: 'Reinforced pad poured, now cured for load.', items: ['Forms and base set', 'Pad poured and screeded', 'Cure time: 4 days'] },
      { title: 'Generator delivery and set', s: 1, e: 1, status: 'now', sum: 'Unit delivered, set and anchored to the pad.', items: [['Delivery confirmed with freight carrier', 1], ['Set and level on the pad', 0], ['Anchor and bond', 0]], note: 'The delivery truck needs driveway access between 8 and 11 AM.' },
      { title: 'Gas line', s: 3, e: 3, status: 'next', sum: 'Dedicated line from the meter, sized for full load.', items: ['1.25 in. line, 42 ft run', 'Pressure test', 'Utility meter upgrade if required'] },
      { title: 'Transfer switch and tie-in', s: 5, e: 5, status: 'next', sum: 'Automatic transfer switch installed at the service entrance.', items: ['Power off for about 4 hours', '200 A service-rated switch', 'Load management wiring'] },
      { title: 'Start-up and commissioning', s: 6, e: 6, status: 'next', sum: 'First start, simulated outage and app setup.', items: ['Simulated outage test with you present', 'Weekly exercise schedule set', 'Monitoring app connected'] },
      { title: 'Final inspection', s: 10, e: 10, status: 'next', sum: 'City electrical and gas inspections.', items: ['Electrical final', 'Gas final', 'Warranty registered'] }
    ],
    photos: [
      { f: '01.webp', d: -5, cap: 'Pad pour. Concrete screeded level between the forms.', alt: 'A worker levelling wet concrete with a power screed' },
      { f: '02.webp', d: -12, cap: 'The utility transformer serving your street, photographed for the service coordination request.', alt: 'A green utility equipment enclosure with a high voltage warning sign' },
      { f: '04.webp', d: -34, cap: 'Site survey. Tobias auditing the main panel for the load calculation.', alt: 'An electrician holding a flashlight to an open breaker panel' },
      { f: '03.webp', d: -34, cap: 'Existing exterior disconnect. The transfer switch mounts beside it.', alt: 'A grey electrical box with conduit mounted on siding' },
      { f: '05.webp', d: -34, cap: 'Gas meter checked and capacity confirmed for the added load.', alt: 'A gas meter with a flexible connector and gas pipe' }
    ],
    proposals: [
      { id: 'loadshed', kind: 'Change order', title: 'Change order 01: load management module', ref: 'CV-7203-CO-01', d: -2, valid: 6,
        intro: 'Your load calculation shows both AC systems starting together could exceed the generator. Two load management modules stagger them automatically, so you keep cooling on both floors during an outage without moving up a generator size.',
        items: [
          ['Load management module', '50 A, one per AC condenser', 2, 'ea', 245],
          ['Control wiring', 'Low-voltage run from the transfer switch', 1, 'lot', 180],
          ['Labour and programming', 'Installed during the transfer switch visit', 2, 'hr', 135]
        ],
        totalLabel: 'Change order total',
        terms: ['No change to the schedule if approved before the transfer switch visit.', 'Without it, the upstairs AC is locked out on generator power.', 'Added to your final invoice.'] },
      { id: 'care', kind: 'Proposal', title: 'PowerCare maintenance and monitoring plan', ref: 'CV-7203-PC', d: -2, valid: 45,
        intro: 'A standby generator needs an oil service every year or 200 run hours. This optional plan covers that, plus remote monitoring so we see a fault before you do.',
        items: [
          ['Annual full service', 'Oil, filters, plugs, battery test, valve check', 1, 'yr', 289],
          ['Mid-year inspection', 'Visual check and exercise test', 1, 'yr', 95],
          ['Remote monitoring', 'Cellular monitor with alerts to you and to us', 12, 'mo', 9]
        ],
        totalLabel: 'First-year total',
        terms: ['Starts on your commissioning date. Cancel any time.', 'Keeps the manufacturer warranty service record current.', 'Priority response during declared storm events.'] }
    ],
    thread: [
      { from: 'team', who: 'Tobias K.', d: -9, t: '10:15', text: 'Both permits were approved this morning. The pad is scheduled for next week and the generator ships from the distributor on the same day.' },
      { from: 'team', who: 'Tobias K.', d: -4, t: '13:40', text: 'Pad is poured. It needs four days to cure before we set 500 lb on it, which lines up with delivery.' },
      { from: 'me', d: -3, t: '20:11', text: 'How loud is it when it runs its weekly test? Our bedroom is on that side of the house.' },
      { from: 'team', who: 'Tobias K.', d: -2, t: '07:55', text: 'The weekly exercise runs at reduced speed for 5 minutes, about as loud as a central AC unit from 20 ft. I will set it for Tuesdays at 1 PM unless you prefer another time. I also posted a change order about running both AC systems.' }
    ],
    appts: [
      { id: 'set', title: 'Generator delivery and set', d: 1, t: '08:00', dur: 180, who: 'Tobias K. and a two-person crew', where: '912 Hollis Ridge Road, Northport', notes: 'Please keep the driveway clear from 8 to 11 AM. Power stays on.', windows: [[2, '08:00'], [3, '13:00'], [4, '08:00']] },
      { id: 'gas', title: 'Gas line installation', d: 3, t: '09:00', dur: 240, who: 'Licensed gas fitter Priya S.', where: '912 Hollis Ridge Road, Northport', notes: 'Gas is off for about 45 minutes. We relight your pilot appliances before we leave.', windows: [[4, '09:00'], [4, '13:00'], [6, '09:00']] },
      { id: 'ats', title: 'Transfer switch tie-in (power off about 4 hours)', d: 5, t: '09:00', dur: 300, who: 'Tobias K.', where: '912 Hollis Ridge Road, Northport', notes: 'Power is off from about 9 AM to 1 PM. Charge devices beforehand and keep the fridge closed.', windows: [[6, '09:00'], [7, '09:00'], [10, '09:00']] },
      { id: 'final', title: 'Final inspection', d: 10, t: '13:00', dur: 60, who: 'City inspector and Tobias K.', where: '912 Hollis Ridge Road, Northport', notes: 'You do not need to be home, but side-yard access must be unlocked.', windows: [[11, '10:00'], [12, '13:00'], [13, '10:00']] }
    ],
    docs: [
      { id: 'agreement', title: 'Installation agreement', type: 'Contract', d: -30, size: '290 KB' },
      { id: 'loadcalc', title: 'Load calculation report', type: 'Report', d: -34, size: '380 KB' },
      { id: 'permit', title: 'Electrical permit', type: 'Permit', d: -9, size: '104 KB' },
      { id: 'gaspermit', title: 'Gas permit', type: 'Permit', d: -9, size: '98 KB' },
      { id: 'spec', title: 'Generator and transfer switch specifications', type: 'Plans', d: -30, size: '2.2 MB' },
      { id: 'coi', title: 'Licence and insurance certificate', type: 'Insurance', d: -30, size: '150 KB' },
      { id: 'warranty', title: 'Warranty overview', type: 'Warranty', d: -30, size: '164 KB' }
    ],
    payments: { title: 'Payment schedule', note: 'Three payments tied to milestones.', rows: [
      ['Deposit: equipment order', -26, 5400, 'Paid'], ['Progress: generator set', 1, 5400, 'Upcoming'], ['Final: after passed inspection', 10, 2760, 'Upcoming']] }
  },

  /* ───────────── 06 Bulwark: commercial site package ───────────── */
  'bulwark': {
    voice: {
      signinTitle: 'Project portal',
      signinSub: 'Quantities, schedule and paperwork for Lot 4. Updated daily.',
      hello: 'Lot 4 site package',
      homeSub: 'Mass grading at 70%. Utilities mobilize next week.',
      timelineTitle: 'Schedule', photosTitle: 'Site photos', leadLabel: 'Your superintendent'
    },
    customer: { name: 'Jordan Pruitt', first: 'Jordan', email: 'jpruitt@meridianriver.example', initials: 'JP', address: "Owner's representative, Meridian River Development" },
    project: {
      title: 'Riverbend Commerce Park, Lot 4', ref: 'BW-26-041', pct: 52, pctLabel: 'of contract complete', bar: true,
      phase: 'Mass grading', phaseNote: '70% of 86,400 CY moved',
      week: ['Cut to fill on the north half, about 4,200 CY a day with two scrapers', 'Proof roll of the building pad subgrade later this week', 'Storm pipe and structures delivered and staged'],
      next: { label: 'Storm and site utilities mobilize', d: 6 },
      stats: [['Schedule', '2 days ahead'], ['Weather days used', '3 of 8'], ['Recordable incidents', '0']]
    },
    lead: { name: 'Ray D.', role: 'Project Superintendent', initials: 'RD' },
    attention: [
      { kind: 'Change order', title: 'Review CO-02: unsuitable soils undercut', sub: 'Soft material found at the northeast corner. Geotech memo attached.', href: '#/proposals/co-02', proposal: 'co-02' },
      { kind: 'Alternate', title: 'Decide on Alternate 2: lime stabilization', sub: 'Decision needed by {d:5} to hold the pad schedule.', href: '#/proposals/alt-2', proposal: 'alt-2' },
      { kind: 'RFI', title: 'RFI 07 answered: storm structure S-4 rim elevation', sub: 'Answered {d:-1}', href: '#/messages' }
    ],
    extras: [
      { title: 'Quantities to date', note: 'Demo figures. Field quantities, updated daily.', cols: ['Item', 'Contract', 'To date', '%'], rows: [
        ['Clearing and grubbing', '21.4 AC', '21.4 AC', '100'], ['Mass excavation, cut to fill', '86,400 CY', '60,480 CY', '70'], ['Erosion control, silt fence', '4,150 LF', '4,150 LF', '100'], ['Storm pipe, 18 to 48 in.', '2,860 LF', '0 LF', '0'], ['Water and sewer', '3,420 LF', '0 LF', '0'], ['Building pad, fine grade', '412,000 SF', '0 SF', '0']] },
      { title: 'Pour schedule', note: 'Dates move with weather and inspections.', cols: ['Pour', 'Volume', 'Date'], rows: [
        ['Footings, lines A to D', '310 CY', { d: 31 }], ['Footings, lines E to H', '295 CY', { d: 35 }], ['Slab on grade, pour 1', '640 CY', { d: 46 }], ['Slab on grade, pour 2', '640 CY', { d: 49 }], ['Slab on grade, pour 3', '610 CY', { d: 53 }], ['Dock aprons', '280 CY', { d: 60 }]] }
    ],
    timeline: [
      { title: 'Mobilization and erosion control', s: -46, e: -39, status: 'done', sum: 'Construction entrance, silt fence, sediment basin.', items: ['Construction entrance and wash rack', '4,150 LF silt fence', 'Sediment basin 1 and diversion swale', 'Stormwater permit posted'] },
      { title: 'Clearing and grubbing', s: -39, e: -26, status: 'done', sum: '21.4 acres cleared, stumps ground and hauled.', items: ['21.4 AC cleared', 'Topsoil stripped and stockpiled: 11,200 CY', 'Burn permit closed'] },
      { title: 'Mass grading', s: -26, e: 9, status: 'now', sum: '86,400 CY cut to fill, balanced on site.', items: [['South half to subgrade', 1], ['Detention pond excavation', 1], ['North half cut to fill', 0], ['Building pad proof roll', 0], ['Density testing sign-off', 0]], note: 'Density tests are passing at 98% or better. 14 of 14 this week.' },
      { title: 'Storm and site utilities', s: 6, e: 30, status: 'next', sum: '2,860 LF of storm, 3,420 LF of water and sewer.', items: ['Storm line A and structures S-1 to S-6', 'Sanitary sewer and manholes', 'Water main, fire loop and hydrants', 'Pressure and mandrel testing'] },
      { title: 'Building pad and fine grade', s: 24, e: 32, status: 'next', sum: 'Pad to within a tenth, certified by survey.', items: ['Lime stabilization, if Alternate 2 is accepted', 'Fine grade to ±0.1 ft', 'Pad certification survey'] },
      { title: 'Foundations and slab pours', s: 31, e: 60, status: 'next', sum: 'Footings, slab on grade and dock aprons: 2,775 CY.', items: ['Footings: 2 pours', 'Slab on grade: 3 pours', 'Dock aprons', 'Cylinder breaks at 7 and 28 days'] },
      { title: 'Paving, curb and striping', s: 58, e: 82, status: 'next', sum: 'Stone base, heavy-duty asphalt, curb and gutter.', items: ['Stone base', 'Curb and gutter', 'Asphalt binder and surface', 'Striping and signage'] },
      { title: 'Punch list and demobilization', s: 82, e: 90, status: 'next', sum: 'Final stabilization, as-builts and closeout.', items: ['Final stabilization and seeding', 'As-built survey', 'Closeout package'] }
    ],
    photos: [
      { f: '02.webp', d: -2, cap: 'North half. Excavator loading out the last high cut.', alt: 'A tracked excavator on a graded dirt pad' },
      { f: '03.webp', d: -5, cap: 'Drone pass over the south half at subgrade. Storm pipe is staged at the lower right.', alt: 'Overhead view of an earthwork site with an excavator and dump trucks' },
      { f: '04.webp', d: -37, cap: 'Temporary diversion culvert bedded in stone along the east swale.', alt: 'Corrugated drainage pipe bedded in gravel in a trench' },
      { f: '01.webp', d: -33, cap: 'Clearing complete on the west side. Dozer ripping ahead of topsoil strip.', alt: 'A bulldozer working on freshly cleared ground with a tree line behind' }
    ],
    proposals: [
      { id: 'co-02', kind: 'Change order', title: 'CO-02: undercut and replace unsuitable soils', ref: 'BW-26-041-CO-02', d: -3, valid: 10,
        intro: 'Proof rolling at the northeast corner found soft, wet material outside the limits shown in the geotechnical report. The geotechnical engineer recommends undercutting to firm ground and replacing with on-site structural fill. Unit prices are from the contract schedule of values.',
        items: [
          ['Undercut unsuitable material', 'Excavate and haul to the on-site spoil area', 1850, 'CY', 6.4],
          ['Structural fill, placed and compacted', 'From on-site borrow, 8 in. lifts', 1850, 'CY', 7.9],
          ['Geotextile separation fabric', 'At the base of the undercut', 2400, 'SY', 1.85],
          ['Additional density testing', 'Third-party testing, per visit', 4, 'ea', 420]
        ],
        totalLabel: 'CO-02 total',
        terms: ['Quantities are estimated. Billing is by measured quantity at the unit prices shown.', 'Adds two working days, absorbed by current float. Completion date is unchanged.', 'Geotechnical field memo GM-11 is filed under Documents.'] },
      { id: 'alt-2', kind: 'Alternate', title: 'Alternate 2: lime stabilization of the building pad', ref: 'BW-26-041-ALT-2', d: -6, valid: 11,
        intro: 'Alternate 2 from the bid form. Treating the top 12 inches of the building pad with lime gives an all-weather working platform ahead of winter pours and reduces the risk of weather days during slab prep.',
        items: [
          ['Lime stabilization, 12 in. depth', '5% hydrated lime by dry weight', 45800, 'SY', 4.15],
          ['Mix design and verification', 'Lab mix design and field gradation checks', 1, 'LS', 6800],
          ['Mellowing, final mix and cure', 'Included in the unit price', 1, 'LS', 0]
        ],
        totalLabel: 'Alternate 2 total',
        terms: ['Bid-day price is held until the date shown.', 'Adds four working days before fine grade, recovered if two or more weather days are avoided.', 'Requires 72 hours above 40°F after final mixing.'] }
    ],
    thread: [
      { from: 'team', who: 'Ray D.', d: -5, t: '16:45', text: 'Daily: 4,350 CY moved. South half is at subgrade and proof rolled except the NE corner, which pumped under the loaded truck. Geotech is on site tomorrow at 8.' },
      { from: 'team', who: 'Ray D.', d: -3, t: '11:20', text: 'Geotech confirmed unsuitable material at the NE corner, about 1,850 CY. Field memo GM-11 is under Documents and CO-02 is posted for your review. We are working around the area so there is no lost time yet.' },
      { from: 'me', d: -2, t: '09:02', text: 'RFI 07: civil sheet C-4 shows the rim of S-4 at 571.20 but the grading plan has finished grade at 570.85 there. Which governs?' },
      { from: 'team', who: 'Ray D.', d: -1, t: '14:10', text: 'RFI 07 answer from the civil engineer: the grading plan governs. Set the S-4 rim at 570.85. The formal response is filed under Documents and the precast order has been corrected at no cost.' }
    ],
    appts: [
      { id: 'oac', title: 'Owner, architect, contractor meeting 6', d: 3, t: '10:00', dur: 60, who: 'Ray D., project manager Simone W., civil engineer', where: 'Site trailer, Lot 4', notes: 'Agenda: CO-02, Alternate 2 decision, utility mobilization, three-week look-ahead.', windows: [[3, '14:00'], [4, '10:00'], [5, '08:00']] },
      { id: 'proof', title: 'Building pad proof roll', d: 5, t: '08:00', dur: 120, who: 'Ray D. and the geotechnical engineer', where: 'Building pad, Lot 4', notes: 'Loaded tandem truck. Owner witness is optional. PPE required on site.', windows: [[6, '08:00'], [7, '08:00'], [10, '08:00']] },
      { id: 'pour1', title: 'Pre-pour conference: footings', d: 27, t: '13:00', dur: 60, who: 'Ray D., concrete foreman, testing lab', where: 'Site trailer, Lot 4', notes: 'Mix design, pump locations, cold weather plan and testing frequency.', windows: [[28, '09:00'], [28, '13:00'], [29, '09:00']] }
    ],
    docs: [
      { id: 'agreement', title: 'Subcontract agreement and schedule of values', type: 'Contract', d: -60, size: '1.2 MB' },
      { id: 'permit', title: 'Land disturbance and stormwater permit', type: 'Permit', d: -52, size: '340 KB' },
      { id: 'coi', title: 'Certificate of insurance', type: 'Insurance', d: -58, size: '156 KB' },
      { id: 'geomemo', title: 'Geotechnical field memo GM-11', type: 'Report', d: -3, size: '720 KB' },
      { id: 'density', title: 'Density test log, week 5', type: 'Report', d: -1, size: '210 KB' },
      { id: 'rfi7', title: 'RFI 07 response: S-4 rim elevation', type: 'RFI', d: -1, size: '88 KB' },
      { id: 'payapp', title: 'Pay application 2', type: 'Invoice', d: -8, size: '260 KB' },
      { id: 'lookahead', title: 'Three-week look-ahead schedule', type: 'Plans', d: -1, size: '132 KB' }
    ],
    payments: { title: 'Pay applications', note: 'Monthly, net 30, 5% retainage held.', rows: [
      ['Pay application 1: mobilization, erosion control, clearing', -38, 186400, 'Paid'], ['Pay application 2: mass grading to 45%', -8, 241900, 'Approved'], ['Pay application 3: grading and utilities', 22, 318000, 'Projected'], ['Retainage held to date', 0, 21415, 'Held']] }
  }
};
