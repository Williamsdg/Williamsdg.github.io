/* Nonna's Ristorante concept — staff dashboard (demonstration). Part 2: events, inquiries, calendar, content, QR, reports, quick actions. */
(function () {
  var A = window.Adm, N = A.N, V = A.V, $ = A.$, $$ = A.$$, esc = A.esc, D = document;
  var PUBLIC_BASE = 'https://williamsdigital.io/preview/nonnas-ristorante/';

  /* ---------- EVENTS & PROMOTIONS ---------- */
  var EKINDS = [['wine-dinner', 'Wine dinner'], ['wine-class', 'Wine class'], ['holiday', 'Holiday dining'], ['special', 'Seasonal special'], ['promotion', 'Private event promotion'], ['announcement', 'Restaurant announcement'], ['hours', 'Temporary change to hours'], ['closure', 'Closure']];
  A.views.events = function () {
    var s = N.get(), now = N.nowStr(), tab = A.ui.evTab;
    var list = s.events.slice().sort(function (a, b) { return a.start < b.start ? -1 : 1; });
    var up = list.filter(function (e) { return !N.isPast(e, now); }), past = list.filter(function (e) { return N.isPast(e, now); }).reverse();
    var rows = (tab === 'upcoming' ? up : past).map(function (e) {
      return '<tr class="' + (e.visible === false ? 'off' : '') + '"><td class="hide-m">' + (e.image ? A.photo(e.image) : '') + '</td><td><span class="nm">' + esc(e.title) + '</span> ' + (e.demo ? '<span class="demo">Demo</span>' : '') + '<div class="ds">' + esc((N.KIND[e.kind] || '') + (e.series ? ', ' + e.series : '')) + '</div></td>' +
        '<td class="nowrap">' + esc(N.fmtDate(e.start, { short: true })) + '<div class="ds">' + esc(e.timeTBC ? 'Time to be announced' : (N.parts(e.start).h != null ? N.fmtTime(N.parts(e.start).h, N.parts(e.start).mi) : '')) + '</div></td>' +
        '<td class="hide-m ds">' + esc(e.priceText || '') + '<br>' + esc(e.availability || '') + '</td>' +
        '<td>' + (tab === 'past' ? '<span class="chip">Archived automatically</span>' : '<label class="switch"><input type="checkbox" data-ch="ev-feat" data-id="' + e.id + '"' + (e.featured ? ' checked' : '') + '><i></i><span>Featured</span></label>') + '</td>' +
        '<td><label class="switch"><input type="checkbox" data-ch="ev-vis" data-id="' + e.id + '"' + (e.visible !== false ? ' checked' : '') + '><i></i><span>Public</span></label></td>' +
        '<td class="right"><button class="btn sm ghost" data-act="ev-edit" data-id="' + e.id + '">Edit</button></td></tr>';
    }).join('');
    var notice = s.biz.notice;
    return '<div class="row between" style="margin-bottom:14px"><div class="seg" role="group" aria-label="Show"><button data-act="ev-tab" data-t="upcoming" aria-pressed="' + (tab === 'upcoming') + '">Upcoming and active (' + up.length + ')</button><button data-act="ev-tab" data-t="past" aria-pressed="' + (tab === 'past') + '">Past (' + past.length + ')</button></div>' +
      '<div class="row"><button class="btn sm ghost" data-act="q-closure">Post a notice or closure</button><button class="btn sm" data-act="ev-new">Add an event or promotion</button></div></div>' +
      (notice.on && notice.text ? '<div class="panel" style="border-color:var(--wine)"><div class="row between"><div><strong>Website notice is on:</strong> ' + esc(notice.text) + (notice.until ? ' <span class="muted">(until ' + esc(N.fmtDate(notice.until, { short: true })) + ')</span>' : '') + '</div><button class="btn sm ghost" data-act="notice-off">Take it down</button></div></div>' : '') +
      '<div class="panel"><p class="muted" style="font-size:.88rem">Events leave the homepage and the events page by themselves once their date passes, and move to the past-events archive. Use the Demo date control above to watch it happen.</p>' +
      '<div class="tbl-wrap"><table class="t"><thead><tr><th class="hide-m" style="width:52px"></th><th>Event</th><th>Date</th><th class="hide-m">Price and availability</th><th>Homepage</th><th>Visibility</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="7" class="muted">Nothing here.</td></tr>') + '</tbody></table></div></div>';
  };
  A.acts['ev-tab'] = function (el) { A.ui.evTab = el.dataset.t; A.render(); };
  A.changes['ev-feat'] = function (el) { N.update(function (s) { s.events.forEach(function (e) { if (e.id === el.dataset.id) e.featured = el.checked; }); }, 'Event ' + (el.checked ? 'featured on' : 'removed from') + ' the homepage'); A.toast('Saved. The homepage is updated.'); };
  A.changes['ev-vis'] = function (el) { N.update(function (s) { s.events.forEach(function (e) { if (e.id === el.dataset.id) e.visible = el.checked; }); }, 'Event ' + (el.checked ? 'made public' : 'hidden from the website')); A.toast(el.checked ? 'Visible on the website.' : 'Hidden from the website.'); };
  A.acts['notice-off'] = function () { N.update(function (s) { s.biz.notice.on = false; }, 'Website notice taken down'); A.toast('Notice removed from the website.'); };
  A.editEvent = function (id, kind) {
    var s = N.get(), isNew = !id, e = isNew ? { id: '', kind: kind || 'holiday', title: '', region: '', series: kind === 'wine-dinner' || kind === 'wine-class' ? 'Italia Uncorked' : '', start: N.addDays(N.today(), 14) + 'T17:30', end: '', desc: '', priceText: '', availability: '', link: s.biz.links.reserve, image: '', menu: '', featured: true, visible: true, demo: true }
      : N.clone(s.events.filter(function (x) { return x.id === id; })[0]);
    var menus = s.published.menus;
    A.drawer(isNew ? 'Add an event or promotion' : 'Edit ' + e.title, '<form class="f" id="ev-form">' +
      '<div class="fld"><label for="v-title">Event title</label><input id="v-title" name="title" type="text" value="' + esc(e.title) + '" required></div>' +
      '<div class="f2"><div class="fld"><label for="v-kind">Type</label><select id="v-kind" name="kind">' + EKINDS.map(function (k) { return '<option value="' + k[0] + '"' + (e.kind === k[0] ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="fld"><label for="v-region">Featured wine region <small>(wine events)</small></label><input id="v-region" name="region" type="text" value="' + esc(e.region || '') + '" list="regions"><datalist id="regions">' + Object.keys(s.regions).map(function (r) { return '<option value="' + r + '">'; }).join('') + '</datalist></div></div>' +
      '<div class="f2"><div class="fld"><label for="v-start">Starts</label><input id="v-start" name="start" type="datetime-local" value="' + esc(e.start) + '" required></div><div class="fld"><label for="v-end">Expires <small>(blank = end of that day)</small></label><input id="v-end" name="end" type="datetime-local" value="' + esc(e.end || '') + '"></div></div>' +
      '<div class="fld"><label for="v-desc">Description</label><textarea id="v-desc" name="desc">' + esc(e.desc) + '</textarea></div>' +
      '<div class="f2"><div class="fld"><label for="v-price">Pricing <small>(as it should read)</small></label><input id="v-price" name="priceText" type="text" value="' + esc(e.priceText || '') + '" placeholder="$100 per person"></div><div class="fld"><label for="v-avail">Availability</label><input id="v-avail" name="availability" type="text" value="' + esc(e.availability || '') + '" placeholder="Limited seating"></div></div>' +
      '<div class="f2"><div class="fld"><label for="v-link">Reservation or inquiry link</label><input id="v-link" name="link" type="url" value="' + esc(e.link || '') + '"></div><div class="fld"><label for="v-menu">Menu to link</label><select id="v-menu" name="menu"><option value="">None</option>' + menus.map(function (m) { return '<option value="' + m.id + '"' + (e.menu === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="fld"><span class="l">Photography</span><input type="hidden" name="image" id="v-image" value="' + esc(e.image || '') + '">' + A.library(e.image, 'v-image') + '<div class="row"><label class="btn sm ghost">Upload a photo<input type="file" accept="image/*" class="sr" data-ch="ev-photo"></label><button type="button" class="btn sm ghost" data-act="lib-pick" data-name="" data-target="v-image">No photo</button></div></div>' +
      '<fieldset><legend>Placement</legend><div class="checks"><label><input type="checkbox" name="featured"' + (e.featured ? ' checked' : '') + '> Feature on the homepage</label><label><input type="checkbox" name="visible"' + (e.visible !== false ? ' checked' : '') + '> Visible to the public</label><label><input type="checkbox" name="timeTBC"' + (e.timeTBC ? ' checked' : '') + '> Time to be announced</label></div></fieldset>' +
      (e.courses ? '<p class="muted" style="font-size:.86rem">This event has a ' + e.courses.length + ' course pairing menu attached. Course editing would be part of the production build.</p>' : '') +
      '<div class="drawer-foot"><div>' + (isNew ? '' : '<button type="button" class="btn sm danger" data-act="ev-del" data-id="' + id + '">Delete</button>') + '</div><div class="row"><button type="button" class="btn ghost" data-act="drawer-close">Cancel</button><button class="btn" type="submit">' + (isNew ? 'Publish event' : 'Save changes') + '</button></div></div></form>', function () {
      $('#ev-form').addEventListener('submit', function (ev) {
        ev.preventDefault(); var v = A.val(ev.target); if (!v.title || !v.start) return A.toast('Add a title and a start date.');
        if (v.end && v.end < v.start) return A.toast('The expiration must be after the start.');
        N.update(function (st) { var t = isNew ? null : st.events.filter(function (x) { return x.id === id; })[0]; if (!t) { t = e; t.id = N.uid('e'); st.events.push(t); }
          ['title', 'kind', 'region', 'start', 'end', 'desc', 'priceText', 'availability', 'link', 'menu', 'image', 'featured', 'visible', 'timeTBC'].forEach(function (k) { t[k] = v[k]; });
          if ((t.kind === 'wine-dinner' || t.kind === 'wine-class') && !t.series) t.series = 'Italia Uncorked'; if (t.kind !== 'wine-dinner' && t.kind !== 'wine-class') t.series = ''; },
          (isNew ? 'Published event: ' : 'Edited event: ') + v.title);
        A.closeDrawer(); A.toast(isNew ? 'Event published. It is on the website now.' : 'Event saved.'); A.render();
      });
    });
  };
  A.acts['ev-new'] = function (el) { A.editEvent(null, el.dataset.kind); };
  A.acts['ev-edit'] = function (el) { A.editEvent(el.dataset.id); };
  A.acts['ev-del'] = function (el) { if (!confirm('Delete this event?')) return; N.update(function (s) { s.events = s.events.filter(function (e) { return e.id !== el.dataset.id; }); }, 'Deleted an event'); A.closeDrawer(); A.render(); };
  A.acts['lib-pick'] = function (el) { var t = $('#' + el.dataset.target); if (!t) return; t.value = el.dataset.name; $$('.lib button', el.closest('.fld') || D).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.name === el.dataset.name ? 'true' : 'false'); }); if (A._libCb) A._libCb(el.dataset.target, el.dataset.name); };
  A.changes['ev-photo'] = function (el) { A.readImage(el.files[0], 900, function (url) { $('#v-image').value = url; A.toast('Photo attached. Save to keep it.'); }); };

  /* ---------- INQUIRIES ---------- */
  var STAGES = N.SEED.STAGES, STAFF = N.SEED.STAFF;
  A.views.inquiries = function () {
    var s = N.get(), ui = A.ui, list = s.inquiries;
    var card = function (q) { return '<button class="card' + (q.kind === 'catering' ? ' cat' : '') + '" data-act="inq-open" data-id="' + q.id + '"><b>' + esc(q.type) + '</b><span>' + esc(q.name) + (q.org ? ', ' + esc(q.org) : '') + '</span><span>' + esc(N.fmtDate(q.date, { short: true })) + ' · ' + q.guests + ' guests · ' + (q.kind === 'catering' ? 'Catering' : 'Private dining') + '</span>' +
      (q.assignee ? '<span>Assigned: ' + esc(q.assignee) + '</span>' : '') + (q.followUp ? '<span>Follow up ' + esc(N.fmtDate(q.followUp, { short: true, year: false })) + '</span>' : '') + '</button>'; };
    var body;
    if (ui.inqView === 'board') body = '<div class="board">' + STAGES.map(function (st) { var its = list.filter(function (q) { return q.status === st; }); return '<section class="col" aria-label="' + st + '"><h3><span>' + st + '</span><span>' + its.length + '</span></h3>' + its.map(card).join('') + '</section>'; }).join('') + '</div>';
    else if (ui.inqView === 'date') body = '<div class="panel"><div class="tbl-wrap"><table class="t"><thead><tr><th>Event date</th><th>Inquiry</th><th class="hide-m">Guests</th><th>Status</th><th class="hide-m">Assigned</th><th></th></tr></thead><tbody>' +
      list.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (q) { return '<tr><td class="nowrap">' + esc(N.fmtDate(q.date, { short: true })) + '</td><td><span class="nm">' + esc(q.type) + '</span><div class="ds">' + esc(q.name) + ' · ' + (q.kind === 'catering' ? 'Catering' : 'Private dining') + '</div></td><td class="hide-m">' + q.guests + '</td><td><span class="chip' + (q.status === 'New Inquiry' ? ' warn' : q.status === 'Confirmed' || q.status === 'Approved' ? ' ok' : q.status === 'Declined' ? ' bad' : '') + '">' + q.status + '</span></td><td class="hide-m">' + esc(q.assignee || 'Unassigned') + '</td><td class="right"><button class="btn sm ghost" data-act="inq-open" data-id="' + q.id + '">Open</button></td></tr>'; }).join('') + '</tbody></table></div></div>';
    else body = '<div class="panel"><ul class="list">' + (s.messages.map(function (m) { return '<li><span><strong>' + esc(m.name) + '</strong> <span class="muted">' + esc(m.email) + '</span><br>' + esc(m.text) + '</span><span class="t">' + esc(A.when(m.ts)) + '</span></li>'; }).join('') || '<li class="muted">No messages yet. Send one from the Contact page of the concept site and it appears here.</li>') + '</ul></div>';
    return '<p class="demo-note" style="background:var(--warnbg);color:var(--warn);padding:10px 14px;font-size:.88rem;margin-bottom:14px"><strong>Demonstration pipeline.</strong> Every person and company here is fictional. Nothing is emailed, invoiced or sent to anyone.</p>' +
      '<div class="row between" style="margin-bottom:14px"><div class="seg" role="group" aria-label="View"><button data-act="inq-view" data-v="board" aria-pressed="' + (ui.inqView === 'board') + '">Pipeline</button><button data-act="inq-view" data-v="date" aria-pressed="' + (ui.inqView === 'date') + '">By event date</button><button data-act="inq-view" data-v="msgs" aria-pressed="' + (ui.inqView === 'msgs') + '">Messages (' + s.messages.length + ')</button></div>' +
      '<a class="btn sm ghost" href="private-dining.html#inquiry" target="_blank" rel="noopener">Open the public inquiry form</a></div>' + body;
  };
  A.mounts.inquiries = function () { if (A.ui.inqView === 'msgs' && N.get().messages.some(function (m) { return !m.read; })) setTimeout(function () { N.update(function (s) { s.messages.forEach(function (m) { m.read = true; }); }); }, 50); };
  A.acts['inq-view'] = function (el) { A.ui.inqView = el.dataset.v; A.render(); };
  A.openInquiry = function (id) {
    var q = N.get().inquiries.filter(function (x) { return x.id === id; })[0]; if (!q) return;
    var kv = [['Event', q.type + ' (' + (q.kind === 'catering' ? 'catering' : 'private dining') + ')'], ['Requested date', N.fmtDate(q.date, { dow: true })], ['Guests', q.guests], ['Dining experience', q.experience], ['Menu preferences', q.menuPrefs], ['Estimated budget', q.budget], ['Special requirements', q.requirements],
      ['Contact', q.name + (q.org ? ', ' + q.org : '')], ['Email', q.email], ['Phone', q.phone], ['Prefers', q.contactPref], ['Received', A.when(q.created) + (q.fromSite ? ' via the website form' : '')]]
      .filter(function (r) { return r[1]; }).map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
    var p = q.proposal;
    A.drawer(q.type + ', ' + q.name, '<p><span class="demo">Demonstration inquiry</span> <span class="muted">Reference NR-' + esc(q.id.slice(1)) + '</span></p><dl class="kv">' + kv + '</dl>' +
      '<div class="f"><div class="f3"><div class="fld"><label for="q-status">Status</label><select id="q-status" data-ch="inq-set" data-k="status" data-id="' + id + '">' + STAGES.map(function (st) { return '<option' + (q.status === st ? ' selected' : '') + '>' + st + '</option>'; }).join('') + '</select></div>' +
      '<div class="fld"><label for="q-assign">Assigned to</label><select id="q-assign" data-ch="inq-set" data-k="assignee" data-id="' + id + '"><option value="">Unassigned</option>' + STAFF.map(function (st) { return '<option' + (q.assignee === st ? ' selected' : '') + '>' + st + '</option>'; }).join('') + '</select></div>' +
      '<div class="fld"><label for="q-follow">Follow-up date</label><input id="q-follow" type="date" value="' + esc(q.followUp || '') + '" data-ch="inq-set" data-k="followUp" data-id="' + id + '"></div></div>' +
      '<div class="fld"><label for="q-note">Internal notes</label><ul class="notes">' + (q.notes.map(function (n) { return '<li>' + esc(n.text) + '<small>' + esc(n.by) + ', ' + esc(A.when(n.ts)) + '</small></li>'; }).join('') || '<li class="muted">No notes yet.</li>') + '</ul>' +
      '<div class="row"><input id="q-note" type="text" placeholder="Add a note for the team" style="flex:1"><button class="btn sm" data-act="inq-note" data-id="' + id + '">Add note</button></div></div>' +
      '<div class="fld"><span class="l">Demonstration proposal</span><div class="f3"><div class="fld"><label for="q-pg">Price per guest ($)</label><input id="q-pg" type="number" min="0" step="1" value="' + (p ? p.perGuest : '') + '"></div><div class="fld" style="grid-column:span 2"><label for="q-pn">What is included</label><input id="q-pn" type="text" value="' + esc(p ? p.notes : '') + '" placeholder="Courses, wine, room"></div></div>' +
      '<div class="row"><button class="btn sm green" data-act="inq-proposal" data-id="' + id + '">Prepare proposal</button><span class="muted" style="font-size:.84rem">Creates a draft on screen. Nothing is sent.</span></div>' +
      (p ? '<div class="proposal"><p class="muted" style="font-size:.78rem;margin:0 0 8px">DEMONSTRATION PROPOSAL, NOT A QUOTE</p><h4>' + esc(q.type) + ' at Nonna’s Ristorante</h4><p>' + esc(N.fmtDate(q.date, { dow: true })) + ' · ' + q.guests + ' guests · ' + esc(q.experience) + '</p><p>' + esc(p.notes) + '</p><p><strong>$' + N.price(p.perGuest) + ' per guest, estimated $' + (p.perGuest * q.guests).toLocaleString('en-US') + '</strong> before tax, gratuity and the 3% card convenience fee.</p><p class="muted" style="font-size:.84rem;margin:0">Pricing, availability and arrangements require confirmation from the restaurant.</p></div>' : '') + '</div></div>' +
      '<div class="drawer-foot"><button class="btn sm danger" data-act="inq-del" data-id="' + id + '">Remove</button><button class="btn" data-act="drawer-close">Done</button></div>');
  };
  A.acts['inq-open'] = function (el) { A.openInquiry(el.dataset.id); };
  A.changes['inq-set'] = function (el) { var id = el.dataset.id, k = el.dataset.k, v = el.value; N.update(function (s) { s.inquiries.forEach(function (q) { if (q.id === id) q[k] = v; }); }, 'Inquiry ' + (k === 'status' ? 'moved to ' + v : k === 'assignee' ? 'assigned to ' + (v || 'nobody') : 'follow-up set')); A.toast('Saved.'); A.render(); };
  A.acts['inq-note'] = function (el) { var t = $('#q-note').value.trim(); if (!t) return; var id = el.dataset.id; N.update(function (s) { s.inquiries.forEach(function (q) { if (q.id === id) q.notes.push({ ts: N.nowStr(), by: q.assignee || 'Staff', text: t }); }); }, 'Note added to an inquiry'); A.openInquiry(id); };
  A.acts['inq-proposal'] = function (el) { var id = el.dataset.id, pg = parseFloat($('#q-pg').value), notes = $('#q-pn').value.trim(); if (!(pg > 0)) return A.toast('Enter a price per guest.');
    N.update(function (s) { s.inquiries.forEach(function (q) { if (q.id === id) { q.proposal = { ts: N.nowStr(), perGuest: pg, notes: notes }; if (['New Inquiry', 'Reviewing', 'Awaiting Information'].indexOf(q.status) > -1) q.status = 'Proposal Prepared'; } }); }, 'Demonstration proposal prepared'); A.openInquiry(id); A.toast('Proposal prepared. Nothing was sent.'); A.render(); };
  A.acts['inq-del'] = function (el) { if (!confirm('Remove this demonstration inquiry?')) return; N.update(function (s) { s.inquiries = s.inquiries.filter(function (q) { return q.id !== el.dataset.id; }); }, 'Removed a demonstration inquiry'); A.closeDrawer(); A.render(); };

  /* ---------- CALENDAR ---------- */
  function entries() {
    var s = N.get(), out = [];
    s.events.forEach(function (e) { if (e.visible === false) return; var cat = { 'wine-dinner': 'wine', 'wine-class': 'wine', holiday: 'holiday', special: 'holiday', promotion: 'promo', announcement: 'promo', hours: 'closure', closure: 'closure' }[e.kind] || 'holiday';
      out.push({ date: e.start.slice(0, 10), t: (e.timeTBC || cat === 'closure') ? '' : e.start.slice(11), title: e.title, cat: cat, act: 'ev-edit', id: e.id }); });
    s.inquiries.forEach(function (q) { if (q.status === 'Declined') return; out.push({ date: q.date, t: '', title: (q.kind === 'catering' ? 'Catering: ' : 'Private: ') + q.type + ', ' + q.guests + ' guests', cat: q.kind === 'catering' ? 'catering' : 'private', tent: ['Approved', 'Confirmed', 'Completed'].indexOf(q.status) < 0, act: 'inq-open', id: q.id }); });
    s.draft.menus.forEach(function (m) { if (m.status === 'archived' || m.status === 'draft') return; if (m.publishAt) out.push({ date: m.publishAt, t: '', title: m.name + ' starts', cat: 'menu', act: 'go', to: 'schedule' }); if (m.expireAt) out.push({ date: m.expireAt, t: '', title: m.name + ' ends', cat: 'menu', act: 'go', to: 'schedule' }); });
    if (s.biz.notice.on && s.biz.notice.until) out.push({ date: s.biz.notice.until, t: '', title: 'Website notice ends', cat: 'closure', act: 'go', to: 'events' });
    return out.sort(function (a, b) { return (a.date + a.t) < (b.date + b.t) ? -1 : 1; });
  }
  function entHTML(e, long) { var p = e.t ? N.fmtTime(+e.t.slice(0, 2), +e.t.slice(3, 5)) + ' ' : ''; return '<button class="ent c-' + e.cat + (e.tent ? ' tent' : '') + '" data-act="' + e.act + '"' + (e.id ? ' data-id="' + e.id + '"' : '') + (e.to ? ' data-to="' + e.to + '"' : '') + ' title="' + esc(e.title) + '">' + (long ? '<strong>' + p + '</strong>' : p) + esc(e.title) + (e.tent ? ' (tentative)' : '') + '</button>'; }
  A.views.calendar = function () {
    var ui = A.ui, today = N.today(); if (!ui.calDate) ui.calDate = today;
    var all = entries(), p = N.parts(ui.calDate), by = {}; all.forEach(function (e) { (by[e.date] = by[e.date] || []).push(e); });
    var title, body;
    if (ui.calView === 'month') {
      var first = p.y + '-' + ('0' + p.mo).slice(-2) + '-01', start = N.addDays(first, -N.dow(first)); title = N.MONTHS[p.mo - 1] + ' ' + p.y;
      var cells = ''; for (var i = 0; i < 42; i++) { var d = N.addDays(start, i), dp = N.parts(d); if (i >= 35 && dp.mo !== p.mo) break;
        var es = by[d] || []; cells += '<div class="day' + (dp.mo !== p.mo ? ' out' : '') + (d === today ? ' today' : '') + '"><button class="d" data-act="cal-day" data-d="' + d + '" aria-label="' + esc(N.fmtDate(d, { dow: true })) + ', ' + es.length + ' entries">' + dp.d + '</button>' + es.slice(0, 3).map(function (e) { return entHTML(e); }).join('') + (es.length > 3 ? '<button class="ent" data-act="cal-day" data-d="' + d + '">' + (es.length - 3) + ' more</button>' : '') + '</div>'; }
      body = '<div class="cal-head">' + N.DAYS.map(function (d) { return '<div>' + d.slice(0, 3) + '</div>'; }).join('') + '</div><div class="cal">' + cells + '</div>';
    } else if (ui.calView === 'week') {
      var ws = N.addDays(ui.calDate, -N.dow(ui.calDate)); title = 'Week of ' + N.fmtDate(ws, { short: true });
      var wc = ''; for (var j = 0; j < 7; j++) { var wd = N.addDays(ws, j); wc += '<div class="day' + (wd === today ? ' today' : '') + '"><button class="d" data-act="cal-day" data-d="' + wd + '">' + N.DAYS[j].slice(0, 3) + ' ' + N.parts(wd).d + '</button>' + (by[wd] || []).map(function (e) { return entHTML(e, true); }).join('') + '</div>'; }
      body = '<div class="cal week">' + wc + '</div>';
    } else {
      title = N.fmtDate(ui.calDate, { dow: true }); var es2 = by[ui.calDate] || [];
      body = '<div class="dayview panel">' + (es2.map(function (e) { return entHTML(e, true); }).join('') || '<p class="muted">Nothing scheduled this day. Dinner service as usual.</p>') + '</div>';
    }
    var leg = [['wine', 'Wine dinners and classes', '#7a1422'], ['holiday', 'Holiday menus and events', '#b89146'], ['private', 'Private dining', '#0a5f56'], ['catering', 'Catering', '#5f6634'], ['menu', 'Scheduled menu changes', '#3b5a8a'], ['closure', 'Closures and hours', '#8a2a14'], ['promo', 'Promotions', '#8a5a14']];
    return '<div class="row between" style="margin-bottom:14px"><div class="row"><button class="icon-btn" data-act="cal-nav" data-n="-1" aria-label="Previous">←</button><button class="btn sm ghost" data-act="cal-today">Today</button><button class="icon-btn" data-act="cal-nav" data-n="1" aria-label="Next">→</button><h2 style="margin-left:8px">' + esc(title) + '</h2></div>' +
      '<div class="seg" role="group" aria-label="Calendar view">' + ['day', 'week', 'month'].map(function (v) { return '<button data-act="cal-view" data-v="' + v + '" aria-pressed="' + (ui.calView === v) + '">' + v.charAt(0).toUpperCase() + v.slice(1) + '</button>'; }).join('') + '</div></div>' + body +
      '<div class="legend">' + leg.map(function (l) { return '<span><i style="border-color:' + l[2] + '"></i>' + l[1] + '</span>'; }).join('') + '<span><i style="border-color:#888;border-left-style:dashed"></i>Dashed = tentative inquiry (demo)</span></div>';
  };
  A.acts['cal-view'] = function (el) { A.ui.calView = el.dataset.v; A.render(); };
  A.acts['cal-today'] = function () { A.ui.calDate = N.today(); A.render(); };
  A.acts['cal-day'] = function (el) { A.ui.calDate = el.dataset.d; A.ui.calView = 'day'; A.render(); };
  A.acts['cal-nav'] = function (el) { var n = +el.dataset.n, ui = A.ui, p = N.parts(ui.calDate);
    if (ui.calView === 'month') { var d = new Date(Date.UTC(p.y, p.mo - 1 + n, 1)); ui.calDate = d.toISOString().slice(0, 10); } else ui.calDate = N.addDays(ui.calDate, n * (ui.calView === 'week' ? 7 : 1)); A.render(); };

  /* ---------- WEBSITE CONTENT ---------- */
  var CT = [['home', 'Homepage'], ['info', 'Restaurant info'], ['hours', 'Hours'], ['parking', 'Parking and policies'], ['faq', 'Questions'], ['gallery', 'Photo gallery'], ['links', 'Booking and social links']];
  A.views.content = function () {
    var s = N.get(), b = s.biz, c = s.content, tab = A.ui.contentTab, body = '';
    var inp = function (n, l, v, t, x) { return '<div class="fld"><label for="c-' + n + '">' + l + '</label><input id="c-' + n + '" name="' + n + '" type="' + (t || 'text') + '" value="' + esc(v == null ? '' : v) + '"' + (x || '') + '></div>'; };
    var ta = function (n, l, v, x) { return '<div class="fld"><label for="c-' + n + '">' + l + '</label><textarea id="c-' + n + '" name="' + n + '"' + (x || '') + '>' + esc(v) + '</textarea></div>'; };
    var save = '<div class="row" style="margin-top:6px"><button class="btn" type="submit">Save and update the website</button></div>';
    if (tab === 'home') {
      var dishes = N.itemsOf('dinner', 'published').filter(function (i) { return i.photo && !/^d-(alfredo|rigatoni)$/.test(i.photo); });
      body = '<form class="f panel" data-form="home">' + inp('heroHeadline', 'Homepage headline', c.heroHeadline) + ta('heroSub', 'Line under the headline', c.heroSub, ' style="min-height:64px"') +
        '<div class="fld"><span class="l">Hero photography <small>(three arches, left to right)</small></span><div class="row">' + [0, 1, 2].map(function (i) { return '<div style="text-align:center">' + A.photo(c.heroImages[i], 'x" style="width:84px;height:120px;object-fit:cover;border-radius:999px 999px 0 0;border:1px solid var(--gold)') + '<button type="button" class="btn sm ghost" style="margin-top:6px" data-act="hero-pick" data-i="' + i + '">Change</button></div>'; }).join('') + '</div></div>' +
        ta('chefShort', 'Chef biography (short version, homepage)', c.chefShort) + ta('privateIntro', 'Private events introduction', c.privateIntro) + save + '</form>' +
        '<div class="panel"><h2>Featured dishes on the homepage</h2><p class="muted" style="font-size:.88rem">Up to six dishes with photographs. Changes here are live at once.</p><div class="checks">' + dishes.map(function (i) { return '<label><input type="checkbox" data-ch="feat" data-id="' + i.id + '"' + (i.feature ? ' checked' : '') + '> ' + esc(i.name) + '</label>'; }).join('') + '</div></div>';
    } else if (tab === 'info') {
      body = '<form class="f panel" data-form="info"><p class="muted" style="font-size:.88rem">One set of details feeds the header, footer, Visit, Contact, Reservations and Order pages, so they never drift apart.</p><div class="f2">' + inp('phone', 'Phone', b.phone) + inp('email', 'Email', b.email, 'email') + '</div><div class="f3">' + inp('street', 'Street address', b.street) + inp('place', 'Location', b.place) + inp('city', 'City, state, ZIP', b.city) + '</div><div class="f2">' + inp('dress', 'Dress code', b.dress) + inp('orderingHours', 'Online ordering hours', b.orderingHours) + '</div>' + save + '</form>';
    } else if (tab === 'hours') {
      body = '<form class="f panel" data-form="hours">' + inp('hoursLine', 'Hours in one line', b.hoursLine) + inp('hoursNote', 'Seasonal note', b.hoursNote) +
        '<div class="tbl-wrap"><table class="t"><thead><tr><th>Day</th><th>Opens</th><th>Closes</th><th>Closed</th></tr></thead><tbody>' + b.hours.map(function (h, i) { return '<tr><td>' + h.d + '</td><td><label class="sr" for="ho' + i + '">' + h.d + ' opens</label><input id="ho' + i + '" name="o' + i + '" type="time" value="' + esc(h.open) + '" style="width:130px"></td><td><label class="sr" for="hc' + i + '">' + h.d + ' closes</label><input id="hc' + i + '" name="c' + i + '" type="time" value="' + esc(h.close) + '" style="width:130px"></td><td><label><input type="checkbox" name="x' + i + '"' + (h.open ? '' : ' checked') + '><span class="sr">' + h.d + ' closed</span></label></td></tr>'; }).join('') + '</tbody></table></div>' + save +
        '<p class="muted" style="font-size:.86rem">For a one-off closure or a temporary change, use <button type="button" class="link" data-act="q-closure">Post a notice or closure</button> instead.</p></form>';
    } else if (tab === 'parking') {
      body = '<form class="f panel" data-form="parking">' + inp('parkingLine', 'Parking in one line', b.parkingLine) + ta('parking', 'Parking directions <small>(one step per line)</small>', b.parking.join('\n'), ' style="min-height:170px"') +
        ta('groups', 'Group and seating policies <small>(one per line)</small>', c.policies.groups.join('\n'), ' style="min-height:130px"') +
        ta('cancel', 'Cancellation policies <small>(one per line: heading | text)</small>', c.policies.cancel.map(function (x) { return x[0] + ' | ' + x[1]; }).join('\n'), ' style="min-height:220px"') + save + '</form>';
    } else if (tab === 'faq') {
      body = '<form class="f panel" data-form="faq"><p class="muted" style="font-size:.88rem">Shown on the Reservations page. Leave a question blank to remove it.</p>' + c.faqs.concat([['', '']]).map(function (f, i) { return '<div class="f2" style="grid-template-columns:1fr 2fr"><div class="fld"><label for="fq' + i + '">' + (f[0] ? 'Question' : 'Add a question') + '</label><input id="fq' + i + '" name="fq' + i + '" type="text" value="' + esc(f[0]) + '"></div><div class="fld"><label for="fa' + i + '">Answer</label><textarea id="fa' + i + '" name="fa' + i + '" style="min-height:64px">' + esc(f[1]) + '</textarea></div></div>'; }).join('') + save + '</form>';
    } else if (tab === 'gallery') {
      body = '<div class="panel"><h2>Photo gallery</h2><p class="muted" style="font-size:.88rem">Shown on About and Private Dining. Tick the photos to include. Changes are live at once.</p><div class="lib" style="max-height:none;grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">' +
        Object.keys(N.SEED.sizes).filter(function (k) { return !/^chef|^d-|^w-|gift|boat-parade|sign|harborwalk/.test(k); }).concat(c.gallery.filter(function (g) { return /^data:/.test(g); })).map(function (k) { return '<button type="button" data-act="gal-toggle" data-name="' + (/^data:/.test(k) ? 'data:' + c.gallery.indexOf(k) : k) + '" aria-pressed="' + (c.gallery.indexOf(k) > -1) + '">' + A.photo(k, 'x') + '</button>'; }).join('') +
        '</div><div class="row" style="margin-top:12px"><label class="btn sm ghost">Upload a photo<input type="file" accept="image/*" class="sr" data-ch="gal-upload"></label><span class="muted" style="font-size:.84rem">' + c.gallery.length + ' photos in the gallery</span></div></div>';
    } else {
      var L = [['reserve', 'Reservations (OpenTable)'], ['order', 'Online ordering (Toast)'], ['giftcards', 'Gift cards (Toast)'], ['giftbalance', 'Gift card balance'], ['rewardsSignup', 'Rewards sign-up'], ['rewardsLookup', 'Rewards lookup'], ['doordash', 'DoorDash'], ['ubereats', 'Uber Eats'], ['newsletter', 'E-newsletter'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['x', 'X'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube']];
      body = '<form class="f panel" data-form="links"><p class="muted" style="font-size:.88rem">These point at the restaurant’s existing services. Change a link once and every button on the site follows.</p><div class="f2">' + L.map(function (l) { return inp('l_' + l[0], l[1], b.links[l[0]], 'url'); }).join('') + '</div>' + save + '</form>';
    }
    return '<div class="seg" role="group" aria-label="Content section" style="margin-bottom:14px">' + CT.map(function (t) { return '<button data-act="ct-tab" data-t="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' + body;
  };
  A.mounts.content = function () {
    $$('#view form[data-form]').forEach(function (f) { f.addEventListener('submit', function (e) {
      e.preventDefault(); var v = A.val(f), kind = f.dataset.form;
      N.update(function (s) { var b = s.biz, c = s.content;
        if (kind === 'home') { c.heroHeadline = v.heroHeadline; c.heroSub = v.heroSub; c.chefShort = v.chefShort; c.privateIntro = v.privateIntro; }
        if (kind === 'info') ['phone', 'email', 'street', 'place', 'city', 'dress', 'orderingHours'].forEach(function (k) { b[k] = v[k]; });
        if (kind === 'hours') { b.hoursLine = v.hoursLine; b.hoursNote = v.hoursNote; b.hours.forEach(function (h, i) { if (v['x' + i]) { h.open = ''; h.close = ''; } else { h.open = v['o' + i]; h.close = v['c' + i]; } }); }
        if (kind === 'parking') { b.parkingLine = v.parkingLine; b.parking = v.parking.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); c.policies.groups = v.groups.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
          c.policies.cancel = v.cancel.split('\n').map(function (x) { var i = x.indexOf('|'); return i > 0 ? [x.slice(0, i).trim(), x.slice(i + 1).trim()] : null; }).filter(Boolean); }
        if (kind === 'faq') { var out = []; for (var i = 0; i < 40; i++) { if (v['fq' + i] && v['fa' + i]) out.push([v['fq' + i], v['fa' + i]]); } c.faqs = out; }
        if (kind === 'links') Object.keys(v).forEach(function (k) { if (k.indexOf('l_') === 0 && v[k]) b.links[k.slice(2)] = v[k]; });
      }, 'Website content updated: ' + CT.filter(function (t) { return t[0] === kind; })[0][1].toLowerCase());
      A.toast('Saved. Every page that uses this is updated.'); A.render();
    }); });
  };
  A.acts['ct-tab'] = function (el) { A.ui.contentTab = el.dataset.t; A.render(); };
  A.changes.feat = function (el) { var id = el.dataset.id; N.instant(id, function (i) { i.feature = el.checked; }, 'Homepage featured dishes changed'); A.toast('Homepage updated.'); };
  A.acts['hero-pick'] = function (el) { var i = +el.dataset.i, cur = N.get().content.heroImages[i];
    A.drawer('Choose hero photo ' + (i + 1), '<div class="fld"><input type="hidden" id="hero-val" value="' + esc(/^data:/.test(cur) ? '' : cur) + '">' + A.library(cur, 'hero-val') + '<div class="row"><label class="btn sm ghost">Upload a photo<input type="file" accept="image/*" class="sr" data-ch="hero-upload" data-i="' + i + '"></label></div></div><div class="drawer-foot"><span></span><button class="btn" data-act="hero-save" data-i="' + i + '">Use this photo</button></div>'); };
  A.acts['hero-save'] = function (el) { var v = $('#hero-val').value, i = +el.dataset.i; if (!v) return A.toast('Choose a photo.'); N.update(function (s) { s.content.heroImages[i] = v; }, 'Homepage hero photo changed'); A.closeDrawer(); A.toast('Hero photo updated.'); A.render(); };
  A.changes['hero-upload'] = function (el) { var i = +el.dataset.i; A.readImage(el.files[0], 900, function (url) { N.update(function (s) { s.content.heroImages[i] = url; }, 'Homepage hero photo uploaded'); A.closeDrawer(); A.toast('Hero photo updated.'); A.render(); }); };
  A.acts['gal-toggle'] = function (el) { var name = el.dataset.name; N.update(function (s) { var g = s.content.gallery; if (name.indexOf('data:') === 0) { g.splice(+name.slice(5), 1); return; } var i = g.indexOf(name); if (i > -1) g.splice(i, 1); else g.push(name); }, 'Photo gallery changed'); A.render(); };
  A.changes['gal-upload'] = function (el) { A.readImage(el.files[0], 1000, function (url) { N.update(function (s) { s.content.gallery.unshift(url); }, 'Photo added to the gallery'); A.toast('Photo added to the gallery.'); A.render(); }); };

  /* ---------- QR CODES ---------- */
  A.ui.qr = { target: 'dinner', event: '', base: 'public', label: '' };
  function qrUrl() {
    var q = A.ui.qr, base = q.base === 'public' ? PUBLIC_BASE : location.href.replace(/admin\.html.*$/, '');
    var path = { dinner: 'menu.html?src=qr', bar: 'wine.html?src=qr', wine: 'wine.html?src=qr&k=wine', all: 'menu.html?m=all&src=qr', event: 'menu.html?m=' + (q.event || 'early') + '&src=qr' }[q.target];
    return base + path;
  }
  function qrSvg(text, cell) { var qr = window.qrcode(0, 'M'); qr.addData(text); qr.make(); return qr.createSvgTag({ cellSize: cell || 6, margin: 2, scalable: true }); }
  A.views.qr = function () {
    var q = A.ui.qr, s = N.get(), url = qrUrl(), specials = s.published.menus.filter(function (m) { return m.kind === 'special' && ['active', 'scheduled'].indexOf(N.menuState(m, N.today())) > -1; });
    if (!q.event && specials[0]) q.event = specials[0].id;
    var names = { dinner: 'Dinner menu', bar: 'Bar menu', wine: 'Wine list', all: 'Complete menu', event: (specials.filter(function (m) { return m.id === q.event; })[0] || { name: 'Special menu' }).name };
    return '<div class="grid g-main"><div class="panel no-print"><h2>Generate a QR menu</h2><div class="f">' +
      '<fieldset><legend>Which menu?</legend><div class="seg" role="group">' + [['dinner', 'Dinner'], ['bar', 'Bar'], ['wine', 'Wine'], ['event', 'Special event menu'], ['all', 'Complete menu']].map(function (t) { return '<button data-act="qr-target" data-t="' + t[0] + '" aria-pressed="' + (q.target === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div></fieldset>' +
      (q.target === 'event' ? '<div class="fld"><label for="qr-ev">Special menu</label><select id="qr-ev" data-ch="qr-ev">' + specials.map(function (m) { return '<option value="' + m.id + '"' + (q.event === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></div>' : '') +
      '<div class="f2"><div class="fld"><label for="qr-label">Table or sign label <small>(optional)</small></label><input id="qr-label" type="text" value="' + esc(q.label) + '" data-in="qr-label" placeholder="Table 12"></div>' +
      '<div class="fld"><label for="qr-base">Link goes to</label><select id="qr-base" data-ch="qr-base"><option value="public"' + (q.base === 'public' ? ' selected' : '') + '>The published concept preview</option><option value="here"' + (q.base === 'here' ? ' selected' : '') + '>This address (for testing here)</option></select></div></div>' +
      '<div class="fld"><span class="l">The code opens</span><div class="url" id="qr-url">' + esc(url) + '</div></div>' +
      '<div class="row"><button class="btn" data-act="qr-print">Print table tent</button><button class="btn ghost" data-act="qr-png">Download PNG</button><button class="btn ghost" data-act="qr-svg">Download SVG</button><a class="btn ghost" href="' + esc(url) + '" target="_blank" rel="noopener" id="qr-test">Test the link</a></div>' +
      '<p class="muted" style="font-size:.86rem">The code always points at the live menu page, so a price change or an unavailable dish never means reprinting. Scans are counted in Reports (in this browser, for the demonstration).</p></div></div>' +
      '<div class="panel"><div class="tent" id="tent"><div class="nb">NONNA’S</div><div class="ni">RISTORANTE</div><h3>' + esc(names[q.target]) + '</h3><p class="muted" style="margin:0;font-size:.9rem">Scan to see tonight’s menu' + (q.label ? '<br><strong>' + esc(q.label) + '</strong>' : '') + '</p><div class="qr" id="qr-box">' + qrSvg(url) + '</div>' +
      '<p style="font-size:.78rem;margin:0" class="muted">2 Harbor Blvd, HarborWalk Village, Destin</p><p class="dm">Demonstration signage from a Williams Digital concept. Not an official Nonna’s Ristorante material.</p></div></div></div>';
  };
  A.acts['qr-target'] = function (el) { A.ui.qr.target = el.dataset.t; A.render(); };
  A.changes['qr-ev'] = function (el) { A.ui.qr.event = el.value; A.render(); };
  A.changes['qr-base'] = function (el) { A.ui.qr.base = el.value; A.render(); };
  A.changes['qr-label'] = function (el) { A.ui.qr.label = el.value; var pos = el.selectionStart; A.render(); var n = $('#qr-label'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
  A.acts['qr-print'] = function () { window.print(); };
  function download(name, href) { var a = D.createElement('a'); a.download = name; a.href = href; D.body.appendChild(a); a.click(); a.remove(); }
  A.acts['qr-svg'] = function () { var svg = $('#qr-box svg').outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); download('nonnas-' + A.ui.qr.target + '-menu-qr.svg', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)); };
  A.acts['qr-png'] = function () { var qr = window.qrcode(0, 'M'); qr.addData(qrUrl()); qr.make(); var n = qr.getModuleCount(), cell = 16, m = 2 * cell, c = D.createElement('canvas'); c.width = c.height = n * cell + m * 2; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (qr.isDark(r, k)) x.fillRect(m + k * cell, m + r * cell, cell, cell); download('nonnas-' + A.ui.qr.target + '-menu-qr.png', c.toDataURL('image/png')); };

  /* ---------- REPORTS ---------- */
  function bars(rows, alt) { var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1])); return '<div class="bars">' + rows.map(function (r) { return '<div class="bar' + (alt ? ' alt' : '') + '"><span>' + esc(r[0]) + '</span><i style="width:' + Math.max(1, r[1] / max * 100) + '%"></i><b>' + r[1].toLocaleString('en-US') + (r[2] != null ? ' <span class="muted" style="font-weight:400">(' + r[2] + ' here)</span>' : '') + '</b></div>'; }).join('') + '</div>'; }
  A.views.reports = function () {
    var s = N.get(), ds = s.demoStats, loc = s.local, day = N.today();
    var name = function (id) { var i = N.item(id); return i ? i.name : id; };
    var items = Object.keys(ds.itemViews).map(function (id) { return [name(id), ds.itemViews[id], loc.views[id] || 0]; }).sort(function (a, b) { return b[1] - a[1]; });
    var cats = Object.keys(ds.categoryViews).map(function (k) { return [k, ds.categoryViews[k], loc.cats[k] || 0]; });
    var stages = N.SEED.STAGES.map(function (st) { return [st, s.inquiries.filter(function (q) { return q.status === st; }).length]; });
    var total = s.inquiries.length, won = s.inquiries.filter(function (q) { return ['Approved', 'Confirmed', 'Completed'].indexOf(q.status) > -1; }).length;
    var weeks = []; for (var w = 0; w < 8; w++) { var a = N.addDays(day, w * 7), b = N.addDays(day, w * 7 + 6); var n = s.events.filter(function (e) { var d = e.start.slice(0, 10); return d >= a && d <= b && e.kind !== 'closure'; }).length + s.inquiries.filter(function (q) { return q.date >= a && q.date <= b && ['Approved', 'Confirmed'].indexOf(q.status) > -1; }).length; weeks.push([N.fmtDate(a, { short: true, year: false }), n]); }
    var qr = [['Dinner menu', ds.qr.dinner, loc.qr.dinner || 0], ['Bar menu', ds.qr.bar, loc.qr.bar || 0], ['Wine list', ds.qr.wine, loc.qr.wine || 0], ['Complete menu', ds.qr.all, loc.qr.all || 0], ['Special event menus', ds.qr.event, loc.qr.event || 0]];
    var wmax = Math.max.apply(null, ds.weekly.map(function (x) { return x.visits; }));
    var localViews = Object.keys(loc.views).reduce(function (t, k) { return t + loc.views[k]; }, 0), localQr = Object.keys(loc.qr).reduce(function (t, k) { return t + loc.qr[k]; }, 0);
    return '<p style="background:var(--warnbg);color:var(--warn);padding:10px 14px;font-size:.88rem;margin-bottom:14px"><strong>Demonstration figures.</strong> The large numbers are sample data to show what these reports would look like. They are not real restaurant analytics, sales or Toast data. The small “here” counts are real, and come from this browser only: ' + localViews + ' dish views and ' + localQr + ' QR menu opens so far.</p>' +
      '<div class="grid g2"><div class="panel"><h2>Most viewed menu items</h2>' + bars(items) + '</div><div class="panel"><h2>Popular menu categories</h2>' + bars(cats, true) + '</div>' +
      '<div class="panel"><h2>Private dining inquiries by stage</h2><p class="muted" style="font-size:.86rem">Live from the demonstration pipeline. ' + won + ' of ' + total + ' inquiries approved, confirmed or completed (' + (total ? Math.round(won / total * 100) : 0) + '% conversion).</p>' + bars(stages) + '</div>' +
      '<div class="panel"><h2>Upcoming event workload</h2><p class="muted" style="font-size:.86rem">Public events plus approved and confirmed private events, by week.</p>' + bars(weeks, true) + '</div>' +
      '<div class="panel"><h2>Menu QR code engagement</h2>' + bars(qr) + '</div>' +
      '<div class="panel"><h2>Website engagement</h2><p class="muted" style="font-size:.86rem">Weekly visits, sample data.</p><div class="spark">' + ds.weekly.map(function (x) { return '<div><b>' + x.visits.toLocaleString('en-US') + '</b><i style="height:' + (x.visits / wmax * 100) + '%"></i><span>' + x.w + '</span></div>'; }).join('') + '</div>' +
      '<table class="t" style="margin-top:12px"><thead><tr><th>Week of</th><th class="right">Visits</th><th class="right">Menu views</th><th class="right">Reserve clicks</th></tr></thead><tbody>' + ds.weekly.map(function (x) { return '<tr><td>' + x.w + '</td><td class="right">' + x.visits.toLocaleString('en-US') + '</td><td class="right">' + x.menu + '</td><td class="right">' + x.reserve + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  };

  /* ---------- QUICK ACTIONS (phone first) ---------- */
  A.views.quick = function () {
    var s = N.get(), out = s.published.items.filter(function (i) { return !i.avail; }).length, n = N.activeNotice(), newInq = s.inquiries.filter(function (q) { return q.status === 'New Inquiry'; }).length;
    return '<p class="muted" style="max-width:560px">' + esc(N.fmtDate(N.today(), { dow: true })) + '. ' + esc(N.tonight().text) + '. These update the website and the host stand display immediately.</p><div class="quick">' +
      '<button data-act="q-86">Mark a dish unavailable<small>' + (out ? out + ' unavailable right now' : 'Everything is available') + '</small></button>' +
      '<button data-act="q-special">Update today’s specials<small>' + s.specials.filter(function (x) { return x.on; }).length + ' showing</small></button>' +
      '<button data-act="q-price">Edit a menu price<small>Find a dish and change it</small></button>' +
      '<button data-act="ev-new" data-kind="wine-dinner">Publish a wine dinner<small>Adds it to Events and the homepage</small></button>' +
      '<button data-act="q-hours">Change operating hours<small>' + esc(s.biz.hoursLine) + '</small></button>' +
      '<button data-act="go" data-to="inquiries">Review event inquiries<small>' + (newInq ? newInq + ' new' : 'No new inquiries') + '</small></button>' +
      '<button data-act="q-closure">Post a temporary closure<small>' + (n ? 'Showing now: ' + esc(n.text) : 'Banner across every page') + '</small></button></div>';
  };
  function q86List(q) {
    var s = N.get(), day = N.today(), act = s.published.menus.filter(function (m) { return N.menuState(m, day) === 'active' && (m.kind === 'dinner' || m.kind === 'bar'); }).map(function (m) { return m.id; });
    var its = s.published.items.filter(function (i) { return act.indexOf(i.menu) > -1 && !i.hidden && !/^spirits$/.test(i.sec) && (!q || N.matches(i, q)); }).sort(function (a, b) { return (a.avail === b.avail) ? 0 : a.avail ? 1 : -1; });
    return its.slice(0, 60).map(function (i) { return '<li><span><b>' + esc(i.name) + '</b><small>' + esc(A.secName(i)) + '</small></span><label class="switch"><input type="checkbox" data-ch="avail" data-id="' + i.id + '"' + (i.avail ? ' checked' : '') + '><i></i><span class="sr">' + esc(i.name) + ' available</span></label></li>'; }).join('') || '<li class="muted">No dishes match.</li>';
  }
  A.acts['q-86'] = function () { A.drawer('Mark a dish unavailable', '<div class="fld"><label for="x-q">Find a dish or drink</label><input id="x-q" type="search" placeholder="Type a name" data-in="x-q"></div><p class="muted" style="font-size:.86rem;margin-top:8px">Switch off to mark it temporarily unavailable. Guests see it right away.</p><ul class="big-list" id="x-list">' + q86List('') + '</ul><div class="drawer-foot"><span></span><button class="btn" data-act="drawer-close">Done</button></div>'); };
  A.changes['x-q'] = function (el) { $('#x-list').innerHTML = q86List(el.value.trim()); };
  A.acts['q-price'] = function () {
    A.drawer('Edit a menu price', '<div class="fld"><label for="y-q">Find a dish or drink</label><input id="y-q" type="search" placeholder="Type a name" data-in="y-q"></div><ul class="big-list" id="y-list"></ul><div id="y-edit"></div>', function () { A.changes['y-q']({ value: '' }); });
  };
  A.changes['y-q'] = function (el) { var q = (el.value || '').trim(), its = N.get().published.items.filter(function (i) { return !i.wine && i.price != null && !i.hidden && ['dinner', 'bar'].indexOf(i.menu) > -1 && (!q || N.matches(i, q)); }).slice(0, q ? 20 : 8);
    $('#y-list').innerHTML = its.map(function (i) { return '<li><span><b>' + esc(i.name) + '</b><small>' + esc(A.secName(i)) + ' · $' + N.price(i.price) + '</small></span><button class="btn sm ghost" data-act="y-pick" data-id="' + i.id + '">Change</button></li>'; }).join('') || '<li class="muted">No dishes match.</li>'; };
  A.acts['y-pick'] = function (el) { var i = N.item(el.dataset.id); $('#y-list').innerHTML = ''; $('#y-edit').innerHTML = '<h3 style="margin:14px 0 4px">' + esc(i.name) + '</h3><p class="muted">Currently $' + N.price(i.price) + '</p><div class="stepper"><button type="button" data-act="y-step" data-n="-1" aria-label="Lower by one dollar">−</button><label class="sr" for="y-val">New price</label><input id="y-val" type="number" step="0.01" min="0" inputmode="decimal" value="' + i.price + '"><button type="button" data-act="y-step" data-n="1" aria-label="Raise by one dollar">+</button></div>' +
    '<div class="drawer-foot"><button class="btn ghost" data-act="q-price">Back</button><button class="btn" data-act="y-save" data-id="' + i.id + '">Update the price now</button></div>'; };
  A.acts['y-step'] = function (el) { var v = $('#y-val'); v.value = Math.max(0, (parseFloat(v.value) || 0) + (+el.dataset.n)); };
  A.acts['y-save'] = function (el) { var v = A.num($('#y-val').value), id = el.dataset.id, it = N.item(id); if (v == null) return A.toast('Enter a price.'); N.instant(id, function (i) { i.price = v; }, it.name + ': price changed from $' + N.price(it.price) + ' to $' + N.price(v)); A.closeDrawer(); A.toast(it.name + ' is now $' + N.price(v) + ' on the website.'); };
  A.acts['q-special'] = function () {
    var s = N.get();
    A.drawer('Today’s specials', '<p class="muted" style="font-size:.88rem">Shown at the top of the dinner menu and on the host stand display.</p><ul class="big-list">' + (s.specials.map(function (x) { return '<li><span><b>' + esc(x.title) + (x.price != null ? ' · $' + N.price(x.price) : '') + '</b><small>' + esc(x.desc) + (x.demo ? ' <span class="demo">Demo</span>' : '') + '</small></span><span class="row"><label class="switch"><input type="checkbox" data-ch="sp-on" data-id="' + x.id + '"' + (x.on ? ' checked' : '') + '><i></i><span class="sr">Show ' + esc(x.title) + '</span></label><button class="icon-btn" data-act="sp-del" data-id="' + x.id + '" aria-label="Remove ' + esc(x.title) + '">×</button></span></li>'; }).join('') || '<li class="muted">No specials yet.</li>') + '</ul>' +
      '<form class="f" id="sp-form" style="margin-top:16px"><h3>Add a special</h3><div class="fld"><label for="sp-t">Name</label><input id="sp-t" name="title" type="text" required></div><div class="fld"><label for="sp-d">Description</label><input id="sp-d" name="desc" type="text"></div><div class="fld" style="max-width:160px"><label for="sp-p">Price</label><input id="sp-p" name="price" type="number" step="0.01" min="0" inputmode="decimal"></div>' +
      '<div class="drawer-foot"><button type="button" class="btn ghost" data-act="drawer-close">Done</button><button class="btn" type="submit">Add special</button></div></form>', function () {
      $('#sp-form').addEventListener('submit', function (e) { e.preventDefault(); var v = A.val(e.target); if (!v.title) return; N.update(function (st) { st.specials.push({ id: N.uid('s'), demo: true, title: v.title, desc: v.desc, price: A.num(v.price), on: true, note: 'Added in the demonstration dashboard.' }); }, 'Added today’s special: ' + v.title); A.toast('Special added. It is on the menu page now.'); A.acts['q-special'](); });
    });
  };
  A.changes['sp-on'] = function (el) { N.update(function (s) { s.specials.forEach(function (x) { if (x.id === el.dataset.id) x.on = el.checked; }); }, 'Today’s special ' + (el.checked ? 'shown' : 'hidden')); };
  A.acts['sp-del'] = function (el) { N.update(function (s) { s.specials = s.specials.filter(function (x) { return x.id !== el.dataset.id; }); }, 'Removed a special'); A.acts['q-special'](); };
  A.acts['q-hours'] = function () { A.ui.contentTab = 'hours'; A.closeDrawer(); A.go('content'); if (A.route === 'content') A.render(); };
  A.acts['q-closure'] = function () {
    var n = N.get().biz.notice;
    A.drawer('Post a notice or temporary closure', '<form class="f" id="cl-form"><p class="muted" style="font-size:.88rem">Shows as a banner at the top of every page until the date you choose, then takes itself down.</p>' +
      '<div class="fld"><label for="cl-text">What should guests know?</label><textarea id="cl-text" name="text" required placeholder="For example: Closed this evening for a private event. We reopen tomorrow at 4pm.">' + esc(n.text || '') + '</textarea></div>' +
      '<div class="fld" style="max-width:220px"><label for="cl-until">Show through</label><input id="cl-until" name="until" type="date" value="' + esc(n.until || N.today()) + '" min="' + N.today() + '"></div>' +
      '<div class="row">' + ['Closed this evening for a private event.', 'Closing early tonight at 8pm.', 'Closed today due to weather.'].map(function (t) { return '<button type="button" class="btn sm ghost" data-act="cl-fill" data-t="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<div class="drawer-foot"><div>' + (n.on ? '<button type="button" class="btn sm danger" data-act="notice-off">Take the notice down</button>' : '') + '</div><div class="row"><button type="button" class="btn ghost" data-act="drawer-close">Cancel</button><button class="btn" type="submit">Post to the website</button></div></div></form>', function () {
      $('#cl-form').addEventListener('submit', function (e) { e.preventDefault(); var v = A.val(e.target); if (!v.text) return A.toast('Write the notice.'); N.update(function (s) { s.biz.notice = { on: true, text: v.text, until: v.until }; }, 'Website notice posted: ' + v.text); A.closeDrawer(); A.toast('Notice posted across the website.'); A.render(); });
    });
  };
  A.acts['cl-fill'] = function (el) { $('#cl-text').value = el.dataset.t; };

  if (window.matchMedia('(max-width: 860px)').matches && !location.hash) location.hash = '#quick';
  A.start();
})();
