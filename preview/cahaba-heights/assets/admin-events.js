/* Heights Desk: events list, event editor and the event workspace. */
(function () {
  'use strict';
  var CH = window.CH, U = CH.util, esc = U.esc, Desk = window.Desk, A = window.Admin, f = A.f;
  var KINDS = [['community', 'Community event'], ['market', 'Pop-up market'], ['promotion', 'Business promotion'], ['association', 'Association meeting']];
  var kindName = function (k) { var x = KINDS.filter(function (p) { return p[0] === k; })[0]; return x ? x[1] : (k || 'Event'); };
  function blankWs() { return { tasks: [], vendors: [], sponsors: [], participants: [] }; }
  function ws(ev) { ev.workspace = ev.workspace || blankWs(); ['tasks', 'vendors', 'sponsors', 'participants'].forEach(function (k) { ev.workspace[k] = ev.workspace[k] || []; }); return ev.workspace; }
  function levels() { return (CH.db().settings.sponsorLevels || []); }
  function levelName(id) { var l = levels().filter(function (x) { return x.id === id; })[0]; return l ? l.name : (id || ''); }

  /* small repeating-row editor used for the schedule and sponsors */
  function rowsEditor(box, items, cols, addLabel, cls) {
    var list = (items || []).map(function (x) { return Object.assign({}, x); });
    function draw() {
      box.innerHTML = '<div class="ad-rows">' + list.map(function (it, i) {
        return '<div class="ad-row ' + (cls || '') + '" data-i="' + i + '">' + cols.map(function (c) {
          if (c.options) return '<select class="dk-select" data-k="' + c.key + '" aria-label="' + esc(c.label) + '">' + c.options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(it[c.key] || '') === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
          return '<input class="dk-input" data-k="' + c.key + '" value="' + esc(it[c.key] == null ? '' : it[c.key]) + '" placeholder="' + esc(c.placeholder || c.label) + '" aria-label="' + esc(c.label) + '">';
        }).join('') + '<button type="button" class="ad-icon" data-rm aria-label="Remove row">' + Desk.icon('trash') + '</button></div>';
      }).join('') + '</div><div style="margin-top:8px"><button type="button" class="dk-btn dk-btn--sm" data-add>' + Desk.icon('plus') + esc(addLabel) + '</button></div>';
    }
    box.addEventListener('input', function (e) { var r = e.target.closest('[data-i]'); if (r && e.target.hasAttribute('data-k')) list[+r.getAttribute('data-i')][e.target.getAttribute('data-k')] = e.target.value; });
    box.addEventListener('change', function (e) { var r = e.target.closest('[data-i]'); if (r && e.target.hasAttribute('data-k')) list[+r.getAttribute('data-i')][e.target.getAttribute('data-k')] = e.target.value; });
    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-add]')) { var n = {}; cols.forEach(function (c) { n[c.key] = c.options ? c.options[0][0] : ''; }); list.push(n); draw(); var ins = box.querySelectorAll('.ad-row:last-child input'); if (ins[0]) ins[0].focus(); }
      var rm = e.target.closest('[data-rm]'); if (rm) { list.splice(+rm.closest('[data-i]').getAttribute('data-i'), 1); draw(); }
    });
    draw();
    return { get: function () { return list.filter(function (it) { return cols.some(function (c) { return !c.options && String(it[c.key] || '').trim(); }); }); } };
  }

  /* ====================================================================
   * Event editor
   * ==================================================================== */
  A.openEvent = function (id) {
    var existing = id ? CH.find('events', id) : null, isNew = !existing;
    var ev = existing ? U.clone(existing) : {
      id: '', name: '', category: 'community', status: 'draft', summary: '', body: [], start: null, end: null, dateText: '', recurrence: null,
      location: { name: '', address: '', lat: null, lng: null }, photos: [], schedule: [], participants: [], sponsors: [],
      registration: { type: 'none', url: '', label: '', price: '' }, vendorApps: { open: false, deadline: '' }, series: '', history: [], workspace: blankWs()
    };
    ev.location = ev.location || { name: '', address: '', lat: null, lng: null };
    ev.registration = ev.registration || { type: 'none', url: '', label: '', price: '' };
    ev.vendorApps = ev.vendorApps || { open: false, deadline: '' };
    var wasPublished = !isNew && ev.status === 'published';
    var canPub = A.canPublish('events');
    var sDate = ev.start ? String(ev.start).slice(0, 10) : '', sTime = U.hasTime(ev.start) ? String(ev.start).slice(11, 16) : '';
    var eDate = ev.end ? String(ev.end).slice(0, 10) : '', eTime = U.hasTime(ev.end) ? String(ev.end).slice(11, 16) : '';
    if (eDate === sDate) eDate = '';
    var tba = !ev.start && !isNew ? true : false;
    var bizList = CH.list('businesses').slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    var picked = {}; (ev.participants || []).forEach(function (p) { picked[p] = true; });
    var extraNames = (ev.participants || []).filter(function (p) { return !CH.find('businesses', p); });
    var lvlOpts = levels().map(function (l) { return [l.id, l.name]; }); if (!lvlOpts.length) lvlOpts = [['', 'Sponsor']];

    var body =
      '<section class="ad-section"><h3>The basics</h3><div class="dk-grid">' +
        f.text('name', 'Event name', ev.name, { span: true, required: true }) +
        f.select('category', 'Kind of event', KINDS, ev.category) +
        '<div></div>' +
        f.area('summary', 'Short summary', ev.summary, { span: true, rows: 2, hint: 'One or two sentences for lists and the calendar.' }) +
        f.area('body', 'Full description', A.unparas(ev.body), { span: true, rows: 5, hint: 'Leave an empty line between paragraphs.' }) +
      '</div></section>' +
      '<section class="ad-section"><h3>Dates and times</h3>' +
        f.sw('tba', 'The date is not confirmed yet', tba) +
        '<div id="ev-tba"' + (tba ? '' : ' hidden') + '>' + f.text('dateText', 'What to show instead of a date', ev.dateText || 'Date to be announced', { hint: 'For example: Date to be announced.' }) + '</div>' +
        '<div id="ev-dates"' + (tba ? ' hidden' : '') + '><div class="dk-grid dk-grid--3">' +
          f.text('date', 'Date', sDate, { type: 'date' }) + f.text('startTime', 'Starts', sTime, { type: 'time' }) + f.text('endTime', 'Ends', eTime, { type: 'time' }) +
          f.text('endDate', 'Last day (only if it runs more than one day)', eDate, { type: 'date', span: true }) +
          f.text('dateNote', 'Note shown with the date (optional)', ev.dateNote || '', { span: true, placeholder: 'Listed on the City of Vestavia Hills calendar' }) +
        '</div><div class="dk-grid" style="margin-top:14px">' +
          f.select('repeat', 'Repeats', [['', 'Does not repeat'], ['weekly', 'Every week'], ['monthly', 'Every month']], ev.recurrence ? ev.recurrence.freq : '') +
          '<div id="ev-until"' + (ev.recurrence ? '' : ' hidden') + '>' + f.text('until', 'Repeat until', ev.recurrence ? (ev.recurrence.until || '') : '', { type: 'date' }) + '</div>' +
        '</div></div>' +
      '</section>' +
      '<section class="ad-section"><h3>Location</h3><div class="dk-grid">' +
        f.select('useBiz', 'Use a business location', [['', 'Type a location below']].concat(bizList.map(function (b) { return [b.id, b.name]; })), '', { span: true }) +
        f.text('locName', 'Place name', ev.location.name, { placeholder: 'Heights Village' }) + f.text('locAddress', 'Address', ev.location.address) +
      '</div><p class="dk-hint">Click the map or drag the pin so the event shows on the neighborhood map.</p><div class="ad-map" id="ev-map"></div>' +
        '<input type="hidden" name="lat" value="' + (ev.location.lat == null ? '' : ev.location.lat) + '"><input type="hidden" name="lng" value="' + (ev.location.lng == null ? '' : ev.location.lng) + '">' +
      '</section>' +
      '<section class="ad-section"><h3>Photographs</h3><div id="ev-photos"></div></section>' +
      '<section class="ad-section"><h3>Schedule <small>Optional</small></h3><div id="ev-schedule"></div></section>' +
      '<section class="ad-section"><h3>Participating merchants</h3><input class="dk-input" type="search" placeholder="Search businesses" aria-label="Search businesses" id="ev-pick-q"><div class="ad-pick" id="ev-pick">' +
        bizList.map(function (b) { return '<label data-name="' + esc(b.name.toLowerCase()) + '"><input type="checkbox" value="' + esc(b.id) + '"' + (picked[b.id] ? ' checked' : '') + '><span>' + esc(b.name) + '</span></label>'; }).join('') + '</div>' +
        (extraNames.length ? '<span class="dk-hint">Also listed by name: ' + esc(extraNames.join(', ')) + '</span>' : '') +
      '</section>' +
      '<section class="ad-section"><h3>Sponsors shown on the event page</h3><div id="ev-sponsors"></div></section>' +
      '<section class="ad-section"><h3>Registration</h3><div class="dk-grid">' +
        f.select('regType', 'How people sign up', [['none', 'No sign-up needed'], ['link', 'Link to another site'], ['form', 'Sign-up form on this website']], ev.registration.type || 'none', { span: true }) +
        '<div class="dk-span" id="ev-reg"' + ((ev.registration.type || 'none') === 'none' ? ' hidden' : '') + '><div class="dk-grid">' +
          '<div class="dk-span" id="ev-reg-url"' + (ev.registration.type === 'link' ? '' : ' hidden') + '>' + f.text('regUrl', 'Registration link', ev.registration.url, { type: 'url', placeholder: 'https://' }) + '</div>' +
          f.text('regLabel', 'Button label', ev.registration.label, { placeholder: 'Reserve a spot' }) + f.text('regPrice', 'Price', ev.registration.price, { placeholder: 'Free' }) +
        '</div><span class="dk-hint" style="display:block;margin-top:8px">Sign-ups from the website form are listed in the event workspace. No payment is taken in this demonstration.</span></div>' +
      '</div></section>' +
      '<section class="ad-section"><h3>Vendor applications</h3>' + f.sw('vendorOpen', 'Accept vendor applications on the event page', !!ev.vendorApps.open) +
        '<div class="dk-grid"><div id="ev-vdead"' + (ev.vendorApps.open ? '' : ' hidden') + '>' + f.text('vendorDeadline', 'Apply by', ev.vendorApps.deadline, { type: 'date' }) + '</div></div></section>' +
      (ev.sample ? '<div class="dk-demo-note"><span><strong>Sample event.</strong> This entry is demonstration data and is labelled that way on the website.</span></div>' : '');

    var footer =
      (isNew ? '' : '<button type="button" class="dk-btn dk-btn--danger ad-foot-left" data-remove>Remove</button>') +
      (wasPublished ? '<button type="button" class="dk-btn" data-unpublish>Unpublish</button>' : '<button type="button" class="dk-btn" data-draft>Save draft</button>') +
      '<button type="button" class="dk-btn dk-btn--publish" data-publish' + (canPub ? '' : ' disabled title="Your role cannot publish"') + '>' + (wasPublished ? 'Publish changes' : 'Publish') + '</button>';

    var s = A.sheet({ title: isNew ? 'Create an event' : 'Edit ' + ev.name, wide: true, body: body, footer: footer });
    var root = s.body, q = function (sel) { return root.querySelector(sel); };
    var photoPick = Desk.pictures(q('#ev-photos'), { value: (ev.photos || []).map(function (p) { return typeof p === 'string' ? p : p.src; }), multiple: true, actor: A.actor() });
    var sched = rowsEditor(q('#ev-schedule'), ev.schedule, [{ key: 'time', label: 'Time', placeholder: '10:00 AM' }, { key: 'what', label: 'What happens', placeholder: 'Shops open with holiday treats' }], 'Add a time');
    var spons = rowsEditor(q('#ev-sponsors'), ev.sponsors, [{ key: 'name', label: 'Sponsor name' }, { key: 'level', label: 'Level', options: lvlOpts }], 'Add a sponsor', 'ad-row--2');
    var latIn = q('[name=lat]'), lngIn = q('[name=lng]');
    var picker = A.mapPicker(q('#ev-map'), { lat: ev.location.lat, lng: ev.location.lng, onChange: function (lat, lng) { latIn.value = lat; lngIn.value = lng; } });

    q('[name=tba]').addEventListener('change', function () { q('#ev-tba').hidden = !this.checked; q('#ev-dates').hidden = this.checked; });
    q('[name=repeat]').addEventListener('change', function () { q('#ev-until').hidden = !this.value; });
    q('[name=regType]').addEventListener('change', function () { q('#ev-reg').hidden = this.value === 'none'; q('#ev-reg-url').hidden = this.value !== 'link'; });
    q('[name=vendorOpen]').addEventListener('change', function () { q('#ev-vdead').hidden = !this.checked; });
    q('[name=useBiz]').addEventListener('change', function () {
      var b = A.biz(this.value); if (!b) return;
      q('[name=locName]').value = b.name; q('[name=locAddress]').value = b.address || '';
      if (typeof b.lat === 'number') { latIn.value = b.lat; lngIn.value = b.lng; picker.set(b.lat, b.lng); }
    });
    q('#ev-pick-q').addEventListener('input', function () {
      var t = this.value.toLowerCase();
      root.querySelectorAll('#ev-pick label').forEach(function (l) { l.hidden = !!t && l.getAttribute('data-name').indexOf(t) === -1; });
    });

    function collect() {
      var v = Desk.read(root), nameIn = q('[name=name]');
      if (!v.name) { nameIn.setAttribute('aria-invalid', 'true'); nameIn.focus(); Desk.toast('Add the event name first.', { bad: true }); return null; }
      if (!v.tba && !v.date) { q('[name=date]').focus(); Desk.toast('Pick a date, or switch on "The date is not confirmed yet".', { bad: true }); return null; }
      var old = {}; (ev.photos || []).forEach(function (p) { if (p && p.src) old[p.src] = p; });
      var start = null, end = null;
      if (!v.tba) {
        start = v.date + (v.startTime ? 'T' + v.startTime : '');
        if (v.endTime || (v.endDate && v.endDate !== v.date)) end = (v.endDate || v.date) + (v.endTime ? 'T' + v.endTime : (v.startTime ? 'T23:59' : ''));
      }
      var lat = parseFloat(v.lat), lng = parseFloat(v.lng);
      var ids = []; root.querySelectorAll('#ev-pick input:checked').forEach(function (n) { ids.push(n.value); });
      return Object.assign(ev, {
        name: v.name, category: v.category, summary: v.summary, body: A.paras(v.body),
        start: start, end: end, dateText: v.tba ? (v.dateText || 'Date to be announced') : '', dateNote: v.tba ? (ev.dateNote || '') : v.dateNote,
        recurrence: (!v.tba && v.repeat) ? { freq: v.repeat, until: v.until || '' } : null,
        location: { name: v.locName, address: v.locAddress, lat: isNaN(lat) ? null : lat, lng: isNaN(lng) ? null : lng },
        photos: photoPick.get().map(function (src) { return old[src] || { src: src, credit: '' }; }),
        schedule: sched.get(), sponsors: spons.get(), participants: ids.concat(extraNames),
        registration: { type: v.regType, url: v.regType === 'link' ? v.regUrl : '', label: v.regType === 'none' ? '' : v.regLabel, price: v.regType === 'none' ? '' : v.regPrice },
        vendorApps: { open: !!v.vendorOpen, deadline: v.vendorOpen ? v.vendorDeadline : '' }
      });
    }
    function commit(status, action, toast) {
      var rec = collect(); if (!rec) return;
      if (isNew) rec.id = A.uniqueId('events', rec.name);
      ws(rec); rec.status = status;
      CH.save('events', rec, { actor: A.actor(), action: action });
      s.close();
      if (status === 'published') A.published('event.html?e=' + encodeURIComponent(rec.id), toast); else Desk.toast(toast);
    }
    var on = function (sel, fn) { var n = s.foot.querySelector(sel); if (n) n.addEventListener('click', fn); };
    on('[data-publish]', function () { commit('published', isNew ? 'Created and published an event' : (wasPublished ? 'Published changes to an event' : 'Published an event'), 'Published'); });
    on('[data-draft]', function () { commit('draft', isNew ? 'Created an event as a draft' : 'Saved an event draft', 'Draft saved. It is not on the website yet.'); });
    on('[data-unpublish]', function () { commit('draft', 'Unpublished an event', 'Unpublished. The event is off the website.'); });
    on('[data-remove]', function () {
      Desk.confirm({ title: 'Remove ' + ev.name + '?', body: 'This also removes its tasks, vendors and sponsors. It cannot be undone.', confirmLabel: 'Remove', danger: true }).then(function (yes) {
        if (!yes) return;
        CH.remove('events', ev.id, { actor: A.actor(), action: 'Removed an event' });
        s.close(); Desk.toast('Removed');
        if (A.route().param === ev.id) location.hash = '#/events';
      });
    });
    return s;
  };

  /* ====================================================================
   * Events list
   * ==================================================================== */
  function progress(ev) {
    var t = ws(ev).tasks, done = t.filter(function (x) { return x.done; }).length;
    if (!t.length) return '<span class="dk-sub">No tasks yet</span>';
    return '<div style="display:grid;gap:4px;min-width:96px"><span style="font-size:12.5px;color:var(--dk-ink2)">' + done + ' of ' + t.length + ' tasks done</span><div class="ad-progress"><i style="width:' + Math.round(done / t.length * 100) + '%"></i></div></div>';
  }
  function listView(root) {
    var st = A.state.ev = A.state.ev || { when: 'all', q: '' };
    var all = CH.list('events');
    var bucket = function (e) { return e.status !== 'published' ? 'drafts' : CH.eventWhen(e); };
    var n = { all: all.length, upcoming: 0, tba: 0, past: 0, drafts: 0 };
    all.forEach(function (e) { n[bucket(e)]++; });
    var tabs = [['all', 'All'], ['upcoming', 'Upcoming'], ['tba', 'Date to be announced'], ['past', 'Past'], ['drafts', 'Drafts']];
    root.innerHTML = A.head('Events', 'Create an event with one form. Each event has a workspace for the people organizing it.',
      A.btn('Export spreadsheet', 'csv', { icon: 'download' }) + A.btn('Create an event', 'new', { icon: 'plus', cls: 'dk-btn--primary' })) +
      '<div class="dk-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" class="dk-tab" role="tab" aria-selected="' + (st.when === t[0]) + '" data-act="when" data-id="' + t[0] + '">' + t[1] + '<span class="dk-count">' + n[t[0]] + '</span></button>'; }).join('') + '</div>' +
      '<section class="dk-card"><div class="dk-card__body dk-card__body--flush" data-list></div></section>';
    var rows = all.filter(function (e) { return st.when === 'all' || bucket(e) === st.when; }).sort(function (a, b) {
      if (!a.start && !b.start) return a.name.localeCompare(b.name);
      if (!a.start) return 1; if (!b.start) return -1;
      return String(b.start).localeCompare(String(a.start));
    });
    root.querySelector('[data-list]').innerHTML = A.table([
      { label: 'Event', bare: true, get: function (e) { return '<a class="dk-rowlink" href="#/events/' + encodeURIComponent(e.id) + '">' + esc(e.name) + '</a>' + A.sampleTag(e) + '<span class="dk-sub">' + esc(kindName(e.category)) + '</span>'; } },
      { label: 'When', get: function (e) { return A.when(e); } },
      { label: 'Where', get: function (e) { return esc((e.location || {}).name || '') || '<span class="dk-sub">Not set</span>'; } },
      { label: 'Status', get: function (e) { return Desk.statusBadge(e.status) + (e.status === 'published' && CH.eventWhen(e) === 'past' ? ' ' + Desk.badge('Past') : ''); } },
      { label: 'Planning', get: progress },
      { label: '', cls: 'dk-actions', get: function (e) { return A.btn('Edit', 'edit', { id: e.id, cls: 'dk-btn--sm' }) + ' <a class="dk-btn dk-btn--sm" href="#/events/' + encodeURIComponent(e.id) + '">Workspace</a>' + (e.status === 'published' ? ' <a class="dk-btn dk-btn--sm dk-btn--quiet" href="event.html?e=' + encodeURIComponent(e.id) + '" target="_blank" rel="noopener">View</a>' : ''); } }
    ], rows, '<b>No events here</b><span>Create an event and publish it to put it on the website calendar.</span>');
    A.acts(root, {
      'new': function () { A.openEvent(null); },
      edit: function (id) { A.openEvent(id); },
      when: function (id) { st.when = id; A.render(true); },
      csv: function () {
        A.exportCSV('cahaba-heights-events.csv', rows, [
          { key: 'name', label: 'Event' }, { label: 'Kind', get: function (e) { return kindName(e.category); } }, { label: 'Starts', get: function (e) { return e.start || e.dateText || ''; } }, { label: 'Ends', get: function (e) { return e.end || ''; } },
          { label: 'Repeats', get: function (e) { return e.recurrence ? e.recurrence.freq : ''; } }, { label: 'Place', get: function (e) { return (e.location || {}).name || ''; } }, { label: 'Address', get: function (e) { return (e.location || {}).address || ''; } },
          { key: 'status', label: 'Status' }, { label: 'Participating businesses', get: function (e) { return (e.participants || []).map(A.bizName).join('; '); } }, { label: 'Sponsors', get: function (e) { return (e.sponsors || []).map(function (s) { return s.name; }).join('; '); } }
        ]);
      }
    });
    if (A.intent && A.intent.open === 'new-event') { A.intent = null; A.openEvent(null); }
  }

  /* ====================================================================
   * Event workspace
   * ==================================================================== */
  function wsParticipants(ev) {
    var seen = {}, out = ws(ev).participants.map(function (p) { seen[p.bizId] = true; return p; });
    (ev.participants || []).forEach(function (id) { if (!seen[id] && CH.find('businesses', id)) out.push({ bizId: id, status: 'confirmed', note: '', implied: true }); });
    return out;
  }
  function workspace(root, id) {
    var ev = CH.find('events', id);
    if (!ev) { root.innerHTML = A.head('Event not found', 'It may have been removed.', '', { href: '#/events', label: 'All events' }); return; }
    var w = ws(ev), tab = A.state.wsTab || 'tasks', actor = A.actor();
    var parts = wsParticipants(ev);
    var regs = CH.list('registrations').filter(function (r) { return r.eventId === ev.id; });
    var tasksDone = w.tasks.filter(function (t) { return t.done; }).length;
    var confirmed = parts.filter(function (p) { return p.status === 'confirmed'; }).length;
    var vApproved = w.vendors.filter(function (v) { return v.status === 'approved'; }).length, vPending = w.vendors.filter(function (v) { return v.status === 'pending'; }).length;
    var spTotal = w.sponsors.filter(function (s) { return s.status !== 'prospect'; }).reduce(function (s, x) { return s + (+x.amount || 0); }, 0);
    var seats = regs.reduce(function (s, r) { return s + (+r.qty || 1); }, 0);
    var hasSample = w.tasks.concat(w.vendors, w.sponsors).some(function (x) { return /sample/i.test((x.text || '') + (x.name || '')); });
    var users = CH.list('users').map(function (u) { return [u.name, u.name]; });
    var bizOpts = CH.list('businesses').filter(function (b) { return !parts.some(function (p) { return p.bizId === b.id; }); }).sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (b) { return [b.id, b.name]; });
    var lvlOpts = levels().map(function (l) { return [l.id, l.name]; }); if (!lvlOpts.length) lvlOpts = [['', 'Sponsor']];
    var tabs = [['tasks', 'Tasks', w.tasks.length - tasksDone], ['participants', 'Participating businesses', parts.length], ['vendors', 'Vendors', vPending], ['sponsors', 'Sponsors', w.sponsors.length], ['registrations', 'Registrations', regs.length]];
    var shown = {}; (ev.sponsors || []).forEach(function (s) { shown[String(s.name).toLowerCase()] = true; });

    var panel = '';
    if (tab === 'tasks') {
      panel = '<form class="ad-inline" data-form="task" style="padding:16px;border-bottom:1px solid var(--dk-line2)">' + f.text('text', 'New task', '', { placeholder: 'Confirm the trolley route' }) + f.text('due', 'Due', '', { type: 'date' }) + f.select('owner', 'Owner', [['', 'Nobody yet']].concat(users), '') + '<button class="dk-btn dk-btn--primary" type="submit">Add task</button></form>' +
        (w.tasks.length ? '<ul class="ad-list">' + w.tasks.map(function (t) {
          return '<li><label class="dk-check" style="flex:1;min-width:0"><input type="checkbox" data-task="' + esc(t.id) + '"' + (t.done ? ' checked' : '') + '><span style="' + (t.done ? 'text-decoration:line-through;color:var(--dk-ink3)' : '') + '">' + esc(t.text) + '<span class="dk-sub">' + esc([t.owner, t.due ? 'Due ' + U.fmtDate(t.due, 'short') : ''].filter(Boolean).join(', ')) + '</span></span></label><button type="button" class="ad-icon ad-icon--bare" data-act="rm-task" data-id="' + esc(t.id) + '" aria-label="Remove task">' + Desk.icon('trash') + '</button></li>';
        }).join('') + '</ul>' : '<div class="dk-empty"><b>No tasks yet</b><span>List what has to happen before the day, and who owns it.</span></div>');
    } else if (tab === 'participants') {
      panel = '<form class="ad-inline" data-form="part" style="padding:16px;border-bottom:1px solid var(--dk-line2)">' + f.select('bizId', 'Invite a business', [['', 'Choose a business']].concat(bizOpts), '') + '<button class="dk-btn dk-btn--primary" type="submit">Invite</button></form>' +
        '<p class="dk-hint" style="padding:10px 16px 0">Confirmed businesses are listed on the public event page.</p>' +
        A.table([
          { label: 'Business', bare: true, get: function (p) { return '<b style="font-weight:600">' + esc(A.bizName(p.bizId)) + '</b>'; } },
          { label: 'Status', get: function (p) { return '<select class="dk-select" style="min-width:140px" data-part="' + esc(p.bizId) + '" aria-label="Status for ' + esc(A.bizName(p.bizId)) + '">' + [['invited', 'Invited'], ['confirmed', 'Confirmed'], ['declined', 'Declined']].map(function (o) { return '<option value="' + o[0] + '"' + (p.status === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; } },
          { label: 'Note', get: function (p) { return '<input class="dk-input" data-note="' + esc(p.bizId) + '" value="' + esc(p.note || '') + '" placeholder="Staying open late" aria-label="Note for ' + esc(A.bizName(p.bizId)) + '">'; } },
          { label: '', cls: 'dk-actions', get: function (p) { return A.btn('Remove', 'rm-part', { id: p.bizId, cls: 'dk-btn--sm dk-btn--quiet' }); } }
        ], parts.map(function (p) { return Object.assign({ id: p.bizId }, p); }), '<b>No businesses invited yet</b><span>Invite businesses from the directory, then mark who has confirmed.</span>');
    } else if (tab === 'vendors') {
      panel = '<form class="ad-inline" data-form="vendor" style="padding:16px;border-bottom:1px solid var(--dk-line2)">' + f.text('name', 'Add a vendor', '', { placeholder: 'Vendor name' }) + f.text('type', 'Type', '', { placeholder: 'Food, maker, music' }) + f.text('fee', 'Booth fee', '', { type: 'number', attr: 'min="0" step="1"', placeholder: '50' }) + '<button class="dk-btn dk-btn--primary" type="submit">Add vendor</button></form>' +
        (ev.vendorApps && ev.vendorApps.open ? '<p class="dk-hint" style="padding:10px 16px 0">Vendor applications are open on the event page' + (ev.vendorApps.deadline ? ' until ' + esc(U.fmtDate(ev.vendorApps.deadline, 'short')) : '') + '. New applications arrive here as "Waiting for approval".</p>' : '<p class="dk-hint" style="padding:10px 16px 0">Vendor applications are closed on the event page. Open them from Edit event.</p>') +
        A.table([
          { label: 'Vendor', bare: true, get: function (v) { return '<b style="font-weight:600">' + esc(v.name) + '</b><span class="dk-sub">' + esc([v.contact, v.email].filter(Boolean).join(', ')) + '</span>'; } },
          { label: 'Type', get: function (v) { return esc(v.type || ''); } },
          { label: 'Booth fee', cls: 'dk-num', get: function (v) { return v.fee ? esc(U.money(v.fee)) : ''; } },
          { label: 'Status', get: function (v) { return Desk.statusBadge(v.status); } },
          { label: '', cls: 'dk-actions', get: function (v) { return (v.status !== 'approved' ? A.btn('Approve', 'v-approve', { id: v.id, cls: 'dk-btn--sm dk-btn--publish' }) + ' ' : '') + (v.status !== 'declined' ? A.btn('Decline', 'v-decline', { id: v.id, cls: 'dk-btn--sm' }) + ' ' : '') + A.btn('Remove', 'v-remove', { id: v.id, cls: 'dk-btn--sm dk-btn--quiet' }); } }
        ], w.vendors, '<b>No vendors yet</b><span>Add vendors here, or open vendor applications on the event page.</span>');
    } else if (tab === 'sponsors') {
      panel = '<form class="ad-inline" data-form="sponsor" style="padding:16px;border-bottom:1px solid var(--dk-line2)">' + f.text('name', 'Add a sponsor', '', { placeholder: 'Sponsor name' }) + f.select('level', 'Level', lvlOpts, lvlOpts[0][0]) + f.text('amount', 'Amount', '', { type: 'number', attr: 'min="0" step="1"', placeholder: 'From the level' }) + '<button class="dk-btn dk-btn--primary" type="submit">Add sponsor</button></form>' +
        A.table([
          { label: 'Sponsor', bare: true, get: function (s) { return '<b style="font-weight:600">' + esc(s.name) + '</b><span class="dk-sub">' + esc(levelName(s.level)) + '</span>'; } },
          { label: 'Amount', cls: 'dk-num', get: function (s) { return esc(U.money(s.amount)); } },
          { label: 'Status', get: function (s) { return '<select class="dk-select" style="min-width:130px" data-spstatus="' + esc(s.id) + '" aria-label="Status for ' + esc(s.name) + '">' + [['prospect', 'Prospect'], ['committed', 'Committed'], ['invoiced', 'Invoiced'], ['paid', 'Paid']].map(function (o) { return '<option value="' + o[0] + '"' + (s.status === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; } },
          { label: 'Event page', get: function (s) { return '<label class="dk-check"><input type="checkbox" data-spshow="' + esc(s.id) + '"' + (shown[String(s.name).toLowerCase()] ? ' checked' : '') + '><span>Show</span></label>'; } },
          { label: '', cls: 'dk-actions', get: function (s) { return A.btn('Remove', 'sp-remove', { id: s.id, cls: 'dk-btn--sm dk-btn--quiet' }); } }
        ], w.sponsors, '<b>No sponsors yet</b><span>Track who has committed and who has paid.</span>');
    } else {
      panel = (ev.registration && ev.registration.type === 'form' ? '' : '<p class="dk-hint" style="padding:14px 16px 0">This event does not use the website sign-up form. Turn it on under Edit event, Registration.</p>') +
        A.table([
          { label: 'Name', get: function (r) { return '<b style="font-weight:600">' + esc(r.name) + '</b>'; } }, { label: 'Email', get: function (r) { return esc(r.email); } },
          { label: 'Spots', cls: 'dk-num', get: function (r) { return esc(r.qty || 1); } }, { label: 'Signed up', get: function (r) { return esc(A.ago(r.at)); } }
        ], regs, '<b>No sign-ups yet</b><span>People who register on the event page show here.</span>') +
        (regs.length ? '<div style="padding:12px 16px;border-top:1px solid var(--dk-line2)">' + A.btn('Export spreadsheet', 'reg-csv', { icon: 'download', cls: 'dk-btn--sm' }) + '</div>' : '');
    }

    root.innerHTML =
      A.head(ev.name, A.when(ev).replace(/<span class="dk-sub">/, ' <span>') + ((ev.location || {}).name ? ', ' + esc(ev.location.name) : '') + ' ' + Desk.statusBadge(ev.status) + A.sampleTag(ev),
        A.btn('Edit event', 'edit', { icon: 'edit' }) + (ev.status === 'published' ? '<a class="dk-btn" href="event.html?e=' + encodeURIComponent(ev.id) + '" target="_blank" rel="noopener">' + Desk.icon('external') + 'View on website</a>' : A.btn('Publish', 'publish', { cls: 'dk-btn--publish', disabled: !A.canPublish('events') })),
        { href: '#/events', label: 'All events' }) +
      '<div class="ad-tiles">' +
        '<div class="ad-tile"><b>' + tasksDone + ' of ' + w.tasks.length + '</b><span>Tasks done</span><div class="ad-progress" style="margin-top:6px"><i style="width:' + (w.tasks.length ? Math.round(tasksDone / w.tasks.length * 100) : 0) + '%"></i></div></div>' +
        '<div class="ad-tile"><b>' + confirmed + '</b><span>Businesses confirmed</span><span class="ad-count">' + parts.length + ' invited in all</span></div>' +
        '<div class="ad-tile"><b>' + vApproved + '</b><span>Vendors approved</span><span class="ad-count">' + (vPending ? vPending + ' waiting for approval' : 'None waiting') + '</span></div>' +
        '<div class="ad-tile"><b>' + esc(U.money(spTotal)) + '</b><span>Sponsorship committed</span><span class="ad-count">' + w.sponsors.length + ' sponsor' + (w.sponsors.length === 1 ? '' : 's') + ' tracked</span></div>' +
        '<div class="ad-tile"><b>' + seats + '</b><span>Spots registered</span></div>' +
      '</div>' +
      (hasSample ? '<div class="dk-demo-note"><span><strong>Sample planning data.</strong> The tasks, vendors and sponsors marked "sample" are made up to show how the workspace looks in use.</span></div>' : '') +
      '<div class="dk-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" class="dk-tab" role="tab" aria-selected="' + (tab === t[0]) + '" data-act="tab" data-id="' + t[0] + '">' + t[1] + (t[2] ? '<span class="dk-count">' + t[2] + '</span>' : '') + '</button>'; }).join('') + '</div>' +
      '<section class="dk-card"><div class="dk-card__body dk-card__body--flush">' + panel + '</div></section>';

    var save = function (action) { CH.save('events', ev, { actor: actor, action: action }); };
    function setPart(bizId, patch) {
      var p = w.participants.filter(function (x) { return x.bizId === bizId; })[0];
      if (!p) { p = { bizId: bizId, status: 'confirmed', note: '' }; w.participants.push(p); }
      Object.assign(p, patch);
      ev.participants = (ev.participants || []).filter(function (x) { return x !== bizId; });
      if (p.status === 'confirmed') ev.participants.push(bizId);
    }
    root.addEventListener('submit', function (e) {
      var form = e.target.closest('[data-form]'); if (!form) return;
      e.preventDefault();
      var v = Desk.read(form), kind = form.getAttribute('data-form');
      if (kind === 'task') { if (!v.text) return Desk.toast('Type the task first.', { bad: true }); w.tasks.push({ id: U.uid('t'), text: v.text, done: false, due: v.due, owner: v.owner }); save('Added an event task'); }
      if (kind === 'part') { if (!v.bizId) return Desk.toast('Choose a business to invite.', { bad: true }); setPart(v.bizId, { status: 'invited' }); save('Invited a business to an event'); Desk.toast('Invited ' + A.bizName(v.bizId)); }
      if (kind === 'vendor') { if (!v.name) return Desk.toast('Add the vendor name first.', { bad: true }); w.vendors.push({ id: U.uid('v'), name: v.name, type: v.type, status: 'approved', fee: +v.fee || 0 }); save('Added an event vendor'); }
      if (kind === 'sponsor') {
        if (!v.name) return Desk.toast('Add the sponsor name first.', { bad: true });
        var lvl = levels().filter(function (l) { return l.id === v.level; })[0];
        w.sponsors.push({ id: U.uid('s'), name: v.name, level: v.level, amount: +v.amount || (lvl ? lvl.amount : 0), status: 'committed' }); save('Added an event sponsor');
      }
    });
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-task')) { var task = w.tasks.filter(function (x) { return x.id === t.getAttribute('data-task'); })[0]; if (task) { task.done = t.checked; save(t.checked ? 'Completed an event task' : 'Reopened an event task'); } }
      else if (t.hasAttribute('data-part')) { setPart(t.getAttribute('data-part'), { status: t.value }); save('Updated a participating business'); }
      else if (t.hasAttribute('data-note')) { setPart(t.getAttribute('data-note'), { note: t.value, status: (parts.filter(function (p) { return p.bizId === t.getAttribute('data-note'); })[0] || {}).status || 'invited' }); save('Updated a participating business'); }
      else if (t.hasAttribute('data-spstatus')) { var sp = w.sponsors.filter(function (x) { return x.id === t.getAttribute('data-spstatus'); })[0]; if (sp) { sp.status = t.value; save('Updated an event sponsor'); } }
      else if (t.hasAttribute('data-spshow')) {
        var s2 = w.sponsors.filter(function (x) { return x.id === t.getAttribute('data-spshow'); })[0]; if (!s2) return;
        ev.sponsors = (ev.sponsors || []).filter(function (x) { return String(x.name).toLowerCase() !== String(s2.name).toLowerCase(); });
        if (t.checked) ev.sponsors.push({ name: s2.name, level: s2.level });
        save(t.checked ? 'Showed a sponsor on the event page' : 'Hid a sponsor from the event page');
      }
    });
    var drop = function (key, id) { w[key] = w[key].filter(function (x) { return x.id !== id; }); };
    var vset = function (id, status, action) { var v = w.vendors.filter(function (x) { return x.id === id; })[0]; if (v) { v.status = status; save(action); Desk.toast(status === 'approved' ? 'Approved' : 'Declined'); } };
    A.acts(root, {
      tab: function (id) { A.state.wsTab = id; A.render(true); },
      edit: function () { A.openEvent(ev.id); },
      publish: function () { ev.status = 'published'; save('Published an event'); A.published('event.html?e=' + encodeURIComponent(ev.id)); },
      'rm-task': function (id) { drop('tasks', id); save('Removed an event task'); },
      'rm-part': function (id) { w.participants = w.participants.filter(function (x) { return x.bizId !== id; }); ev.participants = (ev.participants || []).filter(function (x) { return x !== id; }); save('Removed a participating business'); },
      'v-approve': function (id) { vset(id, 'approved', 'Approved a vendor'); },
      'v-decline': function (id) { vset(id, 'declined', 'Declined a vendor'); },
      'v-remove': function (id) { drop('vendors', id); save('Removed an event vendor'); },
      'sp-remove': function (id) { drop('sponsors', id); save('Removed an event sponsor'); },
      'reg-csv': function () { A.exportCSV(U.slug(ev.name) + '-registrations.csv', regs, [{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'qty', label: 'Spots' }, { key: 'at', label: 'Signed up' }]); }
    });
  }

  A.views.events = { render: function (root, param) { if (param) workspace(root, param); else listView(root); } };
  A.kindName = kindName;
})();
