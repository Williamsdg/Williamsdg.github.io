/* Big Game Management: Restaurants, Events, QR codes, Website editor */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, ADM = window.ADM, S = window.BGS, e = BG.esc, $ = U.$, $$ = U.$$;
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  /* ================= Restaurants ================= */
  var vid = 'seafood';
  ADM.sections.restaurants = {
    title: 'Restaurant Management',
    render: function () {
      var c = ADM.draft(), v = c.venues[vid], P = 'venues.' + vid + '.', now = BG.now(), st = BG.status(v, now);
      var tabs = Object.keys(c.venues).map(function (id) { var s2 = BG.status(c.venues[id], now); return '<button type="button" role="tab" class="daytab" data-venue="' + id + '" aria-selected="' + (id === vid ? 'true' : 'false') + '"><i><span class="dot ' + s2.tone + '"></span> ' + e(s2.label) + '</i><b>' + e(c.venues[id].short) + '</b></button>'; }).join('');
      var hours = (v.hours || []).map(function (h, i) { return '<div class="hrow"><input type="text" aria-label="Service name" data-path="' + P + 'hours.' + i + '.label" data-kind="text" value="' + e(h.label) + '"><div class="days" role="group" aria-label="Days">' + DN.map(function (d, di) { return '<button type="button" class="dayb' + (h.days.indexOf(di) > -1 ? ' on' : '') + '" data-hday="' + i + ':' + di + '" aria-pressed="' + (h.days.indexOf(di) > -1 ? 'true' : 'false') + '">' + d + '</button>'; }).join('') + '</div><input type="time" aria-label="Opens" data-path="' + P + 'hours.' + i + '.from" data-kind="time" value="' + e(h.from) + '"><input type="time" aria-label="Closes" data-hto="' + i + '" value="' + e(h.to === '24:00' ? '00:00' : h.to) + '"><button type="button" class="abtn abtn-icon" data-hdel="' + i + '" aria-label="Remove these hours">' + A.icon('trash') + '</button></div>'; }).join('');
      var closures = (v.closures || []).map(function (x, i) { return '<li><span class="tag tag-x">Closed</span><span><b>' + e(BG.fmtDate(x.date)) + '</b><small>' + e(x.note || '') + '</small></span><button type="button" class="abtn abtn-icon" data-cdel="' + i + '" aria-label="Remove closure">' + A.icon('trash') + '</button></li>'; }).join('');
      var gal = (v.gallery || []).map(function (g, i) { return '<div class="galt">' + ADM.thumb(g) + '<button type="button" data-gdel="' + i + '" aria-label="Remove photo">' + A.icon('x') + '</button></div>'; }).join('');
      var notices = (c.notices || []).map(function (n) { return '<li class="' + (n.status === 'live' ? 'is-live' : '') + '">' + A.icon(n.kind === 'weather' ? 'wave' : 'bell') + '<span>' + e(n.text) + '<small>' + (n.status === 'live' ? 'Showing on every page' : 'Draft') + (n.demo ? ' · sample text' : '') + '</small></span><button type="button" class="abtn abtn-s" data-notice-' + (n.status === 'live' ? 'off' : 'on') + '="' + n.id + '">' + (n.status === 'live' ? 'Take down' : 'Post it') + '</button><button type="button" class="abtn abtn-icon" data-ndel="' + n.id + '" aria-label="Delete notice">' + A.icon('trash') + '</button></li>'; }).join('');
      return '<div class="daytabs" role="tablist" aria-label="Restaurant">' + tabs + '</div><div class="rm-grid"><div>' +
        '<div class="formhead"><div><span class="caps">' + e(v.kind) + '</span><h2>' + e(v.name) + '</h2></div><div class="formhead-a"><span class="status"><span class="dot ' + st.tone + '"></span>' + e(st.label) + (st.detail ? ' · ' + e(st.detail) : '') + '</span></div></div>' +
        '<fieldset class="fs"><legend>Opening hours</legend><p class="fs-help">The guide works out “Open now”, “Closing soon” and “Opens at” from these, in Alice Town time.</p><div class="hrows">' + hours + '</div><button type="button" class="abtn" data-hadd>' + A.icon('plus') + 'Add hours</button></fieldset>' +
        '<fieldset class="fs"><legend>Holiday closures</legend>' + (closures ? '<ul class="exlist">' + closures + '</ul>' : '<p class="ov-empty">No closures scheduled.</p>') + '<div class="f3"><label class="fld"><span>Date</span><input type="date" id="cl-date" min="' + now.key + '"></label><label class="fld"><span>Reason shown to guests</span><input type="text" id="cl-note" placeholder="e.g. Closed for Boxing Day"></label><div class="fld"><span>&nbsp;</span><button type="button" class="abtn" data-cadd>Add closure</button></div></div></fieldset>' +
        '<fieldset class="fs"><legend>Description and details</legend><div class="f2">' + ADM.field('Name', P + 'name') + ADM.field('Short name', P + 'short') + '</div>' + ADM.field('Where it is', P + 'where') + ADM.field('Description', P + 'blurb', { kind: 'textarea', rows: 3 }) + ADM.field('Good to know', P + 'notes', { kind: 'lines', rows: 4, hint: 'One per line' }) + '</fieldset>' +
        '<fieldset class="fs"><legend>Contact information</legend><div class="f2">' + ADM.field('Resort phone', 'contact.phone') + ADM.field('Email', 'contact.email') + '</div></fieldset>' +
        '<fieldset class="fs"><legend>Gallery photos</legend><div class="galgrid">' + gal + '<button type="button" class="galadd" data-gadd>' + A.icon('plus') + '<span>Add photo</span></button></div></fieldset>' +
        '</div><aside class="rm-side"><fieldset class="fs fs-notice"><legend>Weather and other notices</legend><p class="fs-help">A banner across the top of every page. Good for a squall, a late opening or a sell-out.</p><label class="fld"><span>Notice</span><textarea id="nt-text" rows="3" placeholder="e.g. Deck closed for the squall. Dinner is indoors tonight."></textarea></label><div class="f2"><label class="fld"><span>Type</span><select id="nt-kind"><option value="weather">Weather</option><option value="promo">Announcement</option></select></label><div class="fld"><span>&nbsp;</span><button type="button" class="abtn abtn-solid" data-nadd>Post notice</button></div></div>' + (notices ? '<ul class="ov-notices">' + notices + '</ul>' : '') + '</fieldset>' +
        '<div class="wk-side-in"><p class="caps">Draft preview</p>' + ADM.phone(ADM.frameSrc(v.page, '', true), 'phone-sm') + '</div></aside></div>';
    },
    after: function () { ADM.previewTarget = function () { return ADM.draft().venues[vid].page; }; ADM.previewQuery = function () { return ''; }; }
  };

  /* ================= Events ================= */
  var mon = null, TYPES = D.eventTypes;
  function evDialog(ev, date) {
    var isNew = !ev; ev = ev || { id: ADM.uid('ev'), date: date || BG.now().key, end: '', type: 'special', title: '', time: '', where: '', note: '', status: 'draft' };
    var d = U.dialog('<div class="dlg-body"><h2>' + (isNew ? 'Add an event' : 'Edit event') + '</h2><div class="dform"><label class="fld"><span>Title</span><input type="text" id="ev-title" value="' + e(ev.title) + '"></label><div class="f2"><label class="fld"><span>Kind</span><select id="ev-type">' + Object.keys(TYPES).map(function (k) { return '<option value="' + k + '"' + (k === ev.type ? ' selected' : '') + '>' + e(TYPES[k]) + '</option>'; }).join('') + '</select></label><label class="fld"><span>Shown on the guide?</span><select id="ev-status"><option value="draft"' + (ev.status !== 'live' ? ' selected' : '') + '>Draft, staff only</option><option value="live"' + (ev.status === 'live' ? ' selected' : '') + '>Yes, show guests</option></select></label></div>' +
      '<div class="f3"><label class="fld"><span>Date</span><input type="date" id="ev-date" value="' + e(ev.date) + '"></label><label class="fld"><span>Ends<small>optional</small></span><input type="date" id="ev-end" value="' + e(ev.end) + '"></label><label class="fld"><span>Time</span><input type="text" id="ev-time" value="' + e(ev.time) + '" placeholder="e.g. From 6 PM"></label></div>' +
      '<label class="fld"><span>Where</span><input type="text" id="ev-where" value="' + e(ev.where) + '"></label><label class="fld"><span>Details</span><textarea id="ev-note" rows="3">' + e(ev.note) + '</textarea></label></div>' +
      '<div class="share-grid"><button class="btn btn-navy" type="button" data-ok>Save event</button>' + (isNew ? '<button class="btn" type="button" data-close>Cancel</button>' : '<button class="btn" type="button" data-del>Delete event</button>') + '</div></div>', { label: 'Event' });
    d.el.addEventListener('click', function (e2) {
      var g = function (i) { return $('#' + i, d.el).value.trim(); };
      if (e2.target.closest('[data-del]')) { d.close(); ADM.edit(function (dr) { dr.events = dr.events.filter(function (x) { return x.id !== ev.id; }); }, { render: true, note: 'Event deleted' }); }
      if (e2.target.closest('[data-ok]')) { if (!g('ev-title') || !g('ev-date')) { U.toast('An event needs a title and a date'); return; } var n = { id: ev.id, title: g('ev-title'), type: g('ev-type'), status: g('ev-status'), date: g('ev-date'), end: g('ev-end'), time: g('ev-time'), where: g('ev-where'), note: g('ev-note') }; d.close(); ADM.edit(function (dr) { dr.events = dr.events.filter(function (x) { return x.id !== ev.id; }); dr.events.push(n); }, { render: true, note: 'Event saved to your draft' }); }
    });
  }
  ADM.sections.events = {
    title: 'Events Management',
    render: function () {
      var c = ADM.draft(), now = BG.now(); if (!mon) mon = { y: now.y, m: now.m };
      var first = BG.keyOf(mon.y, mon.m, 1), startDow = BG.dow(first), days = new Date(Date.UTC(mon.y, mon.m, 0)).getUTCDate(), cells = '', i;
      var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      for (i = 0; i < startDow; i++) cells += '<div class="cal-c is-pad"></div>';
      for (i = 1; i <= days; i++) {
        var k = BG.keyOf(mon.y, mon.m, i), rec = BG.featureOn(c, k), evs = c.events.filter(function (x) { return x.date <= k && (x.end || x.date) >= k; });
        cells += '<div class="cal-c' + (k === now.key ? ' is-today' : '') + (k < now.key ? ' is-past' : '') + '"><button type="button" class="cal-d" data-cal-add="' + k + '" aria-label="Add an event on ' + e(BG.fmtDate(k)) + '">' + i + '</button><span class="cal-night' + (rec.flag ? ' is-ex' : '') + '">' + e(rec.f.cancelled ? 'No feature' : rec.f.name) + '</span>' +
          evs.map(function (x) { return '<button type="button" class="cal-e ce-' + x.type + (x.status !== 'live' ? ' is-draft' : '') + '" data-ev="' + e(x.id) + '">' + e(x.title) + '</button>'; }).join('') + '</div>';
      }
      var list = c.events.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (x) { return '<li><span class="ov-d"><i>' + e(BG.fmtDate(x.date, 'md').split(' ')[0]) + '</i><b>' + BG.parseKey(x.date).d + '</b></span><span><b>' + e(x.title) + '</b><small>' + e(TYPES[x.type] || '') + (x.time ? ' · ' + e(x.time) : '') + (x.where ? ' · ' + e(x.where) : '') + '</small></span><em class="tag ' + (x.status === 'live' ? 'tag-ok' : 'tag-draft') + '">' + (x.status === 'live' ? 'On the guide' : 'Draft') + '</em><button type="button" class="abtn abtn-s" data-ev="' + e(x.id) + '">Edit</button></li>'; }).join('');
      return '<div class="formhead"><div><span class="caps">Calendar</span><h2>' + MN[mon.m - 1] + ' ' + mon.y + '</h2></div><div class="formhead-a"><button type="button" class="abtn abtn-icon" data-cal="-1" aria-label="Previous month">' + A.icon('chev', 'flipx') + '</button><button type="button" class="abtn" data-cal="0">Today</button><button type="button" class="abtn abtn-icon" data-cal="1" aria-label="Next month">' + A.icon('chev') + '</button><button type="button" class="abtn abtn-solid" data-ev-new>' + A.icon('plus') + 'Add event</button></div></div>' +
        '<div class="cal-key">' + Object.keys(TYPES).map(function (k2) { return '<span class="ce-' + k2 + '"><i></i>' + e(TYPES[k2]) + '</span>'; }).join('') + '<span class="ck-night"><i></i>Weekly dining night</span></div>' +
        '<div class="cal"><div class="cal-h">' + DN.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div><div class="cal-g">' + cells + '</div></div>' +
        '<fieldset class="fs"><legend>All events</legend><ul class="ov-events ev-all">' + list + '</ul></fieldset>';
    },
    after: function () { ADM.previewTarget = function () { return 'index.html#calendar'; }; ADM.previewQuery = function () { return ''; }; }
  };

  /* ================= QR codes ================= */
  ADM.sections.qr = {
    title: 'QR Code Management',
    render: function () {
      var c = ADM.draft();
      return '<div class="formhead"><div><span class="caps">Print once, update forever</span><h2>Signs around the property</h2></div><div class="formhead-a"><a class="abtn abtn-solid" href="qr.html" target="bgc-public">' + A.icon('print') + 'Open the print materials page</a></div></div>' +
        '<p class="fs-help qr-help">Each printed code points at a short link you control. Change where a sign leads here, press Publish, and the code already on the dock opens the new page. Nothing gets reprinted.</p>' +
        '<div class="qrrows">' + c.qr.placements.map(function (p, i) { return '<article class="qrrow"><canvas class="qr-prev" data-sign="' + i + '" width="10" height="10" aria-label="Preview of the ' + e(p.name) + ' sign"></canvas><div class="qrrow-b"><div class="f2">' + ADM.field('Where it goes', 'qr.placements.' + i + '.name') + ADM.field('Opens', 'qr.placements.' + i + '.target', { kind: 'select', options: c.qr.targets, attr: ' data-rerender' }) + '</div>' + ADM.field('Line on the sign', 'qr.placements.' + i + '.line', { attr: ' data-sign-text="' + i + '"' }) + '<div class="f2">' + ADM.field('Print size', 'qr.placements.' + i + '.size', { kind: 'select', options: Object.keys(S.sizes).map(function (k) { return [k, S.sizes[k].label]; }), attr: ' data-rerender' }) + '<div class="fld"><span>Download</span><div class="btnrow"><button type="button" class="abtn" data-sign-dl="png:' + i + '">' + A.icon('download') + 'PNG</button><button type="button" class="abtn" data-sign-dl="pdf:' + i + '">' + A.icon('download') + 'Print PDF</button><button type="button" class="abtn abtn-icon" data-qdel="' + i + '" aria-label="Remove this sign">' + A.icon('trash') + '</button></div></div></div><p class="qr-link">' + A.icon('qr') + '<code>' + e(S.url(p)) + '</code></p></div></article>'; }).join('') + '</div>' +
        '<button type="button" class="abtn abtn-solid" data-qadd>' + A.icon('plus') + 'Add another sign</button>';
    },
    after: function () { drawSigns(); ADM.previewTarget = function () { return 'index.html'; }; ADM.previewQuery = function () { return ''; }; }
  };
  function drawSigns() { S.ready(function () { $$('[data-sign]').forEach(function (cv) { var p = ADM.draft().qr.placements[+cv.getAttribute('data-sign')]; if (p) S.draw(cv, p, 60); }); }); }

  /* ================= Website editor ================= */
  var edView = 'desktop';
  var LABELS = { heroKicker: 'Small line above the headline', heroL1: 'Headline, line 1', heroL2: 'Headline, line 2', heroL3: 'Headline, line 3', heroSub: 'Welcome sentence', tonightKicker: 'Tonight: handwritten line', tonightTitle: 'Tonight: heading', tableKicker: 'Restaurants: handwritten line', tableTitle: 'Restaurants: heading', tableLede: 'Restaurants: introduction', weekendTitle: 'Weekend: heading', weekendSub: 'Weekend: sentence' };
  ADM.sections.editor = {
    title: 'Website Editor',
    render: function () {
      var c = ADM.draft(), ch = BG.changes().length;
      return '<div class="ed-bar"><div class="seg" role="group" aria-label="Preview size"><button type="button" data-edview="desktop" aria-pressed="' + (edView === 'desktop') + '">' + A.icon('desktop') + 'Desktop</button><button type="button" data-edview="mobile" aria-pressed="' + (edView === 'mobile') + '">' + A.icon('phoneFrame') + 'Mobile</button></div><p class="ed-tip">' + A.icon('edit') + 'Click any outlined text or photo in the page below and change it.</p><div class="btnrow"><button type="button" class="abtn" data-undo' + (ADM.undo.length ? '' : ' disabled') + '>' + A.icon('undo') + 'Undo</button><button type="button" class="abtn" data-savedraft>' + A.icon('check') + 'Save draft</button><button type="button" class="abtn abtn-pub" data-publish' + (ch ? '' : ' disabled') + '>' + A.icon('send') + 'Publish</button><button type="button" class="abtn" data-reset>Restore demo</button></div></div>' +
        '<div class="ed-grid"><div class="ed-stage ed-' + edView + '"><iframe title="Editable preview of the dining guide homepage" data-ed-frame src="index.html?preview=1&edit=1"></iframe></div>' +
        '<aside class="ed-side"><p class="caps">Or edit here</p>' + Object.keys(LABELS).map(function (k) { return ADM.field(LABELS[k], 'text.' + k, k === 'heroSub' || k === 'tableLede' ? { kind: 'textarea', rows: 3 } : {}); }).join('') +
        '<p class="caps">Photos</p>' + [['hero', 'Opening photo'], ['table', 'Restaurant photo']].map(function (p) { return '<div class="photo-row"><div class="photo-now">' + ADM.thumb(c.img[p[0]]) + '</div><div><p class="fs-help">' + p[1] + '</p><button type="button" class="abtn" data-ed-img="' + p[0] + '">' + A.icon('photo') + 'Change</button></div></div>'; }).join('') + '</aside></div>';
    },
    after: function () { ADM.previewTarget = function () { return 'index.html'; }; ADM.previewQuery = function () { return ''; }; }
  };
  function edImg(key) { ADM.pickPhoto(ADM.draft().img[key], function (v) { ADM.edit(function (d) { d.img[key] = v; }, { render: ADM.route === 'editor', note: 'Photo changed in your draft' }); }, 'Choose a photo'); }
  window.addEventListener('message', function (ev) {
    var m = ev.data || {}; if (ev.origin !== window.location.origin && window.location.origin !== 'null') return;
    if (m.type === 'bgc-text' && m.key && ADM.draft().text[m.key] !== m.value) { ADM.edit(function (d) { d.text[m.key] = m.value; }, { force: true }); var inp = document.getElementById('f-text-' + m.key); if (inp) inp.value = m.value; U.toast('Saved to your draft'); }
    if (m.type === 'bgc-img' && m.key) edImg(m.key);
  });

  /* ================= clicks ================= */
  document.addEventListener('click', function (ev) {
    var t = ev.target, x, r = ADM.route;
    if (r === 'restaurants') {
      if ((x = t.closest('[data-venue]'))) { vid = x.getAttribute('data-venue'); return ADM.render(); }
      if ((x = t.closest('[data-hday]'))) { var pr = x.getAttribute('data-hday').split(':'), hi = +pr[0], di = +pr[1]; return ADM.edit(function (d) { var ds = d.venues[vid].hours[hi].days, at = ds.indexOf(di); if (at > -1) ds.splice(at, 1); else ds.push(di); ds.sort(); }, { render: true }); }
      if (t.closest('[data-hadd]')) return ADM.edit(function (d) { d.venues[vid].hours.push({ label: 'Open', days: [0, 1, 2, 3, 4, 5, 6], from: '12:00', to: '21:00' }); }, { render: true });
      if ((x = t.closest('[data-hdel]'))) return ADM.edit(function (d) { d.venues[vid].hours.splice(+x.getAttribute('data-hdel'), 1); }, { render: true });
      if (t.closest('[data-cadd]')) { var dt = $('#cl-date').value, nt = $('#cl-note').value.trim(); if (!dt) { U.toast('Pick the date first'); return; } return ADM.edit(function (d) { d.venues[vid].closures = (d.venues[vid].closures || []).filter(function (z) { return z.date !== dt; }); d.venues[vid].closures.push({ date: dt, note: nt }); }, { render: true, note: 'Closure added for ' + BG.fmtDate(dt, 'short') }); }
      if ((x = t.closest('[data-cdel]'))) return ADM.edit(function (d) { d.venues[vid].closures.splice(+x.getAttribute('data-cdel'), 1); }, { render: true });
      if (t.closest('[data-gadd]')) return ADM.pickPhoto('', function (v) { ADM.edit(function (d) { d.venues[vid].gallery = d.venues[vid].gallery || []; d.venues[vid].gallery.push(v); }, { render: true }); }, 'Add a gallery photo');
      if ((x = t.closest('[data-gdel]'))) return ADM.edit(function (d) { d.venues[vid].gallery.splice(+x.getAttribute('data-gdel'), 1); }, { render: true });
      if (t.closest('[data-nadd]')) { var tx = $('#nt-text').value.trim(); if (!tx) { U.toast('Write the notice first'); return; } return ADM.edit(function (d) { d.notices.unshift({ id: ADM.uid('nt'), text: tx, kind: $('#nt-kind').value, status: 'live' }); }, { render: true, note: 'Notice ready. Press Publish to show it on the guide.' }); }
      if ((x = t.closest('[data-ndel]'))) return ADM.edit(function (d) { d.notices = d.notices.filter(function (n) { return n.id !== x.getAttribute('data-ndel'); }); }, { render: true });
    }
    if (r === 'events') {
      if ((x = t.closest('[data-cal]'))) { var s = +x.getAttribute('data-cal'), now = BG.now(); if (!s) mon = { y: now.y, m: now.m }; else { mon.m += s; if (mon.m < 1) { mon.m = 12; mon.y--; } if (mon.m > 12) { mon.m = 1; mon.y++; } } return ADM.render(); }
      if ((x = t.closest('[data-ev]'))) return evDialog(ADM.draft().events.filter(function (z) { return z.id === x.getAttribute('data-ev'); })[0]);
      if (t.closest('[data-ev-new]')) return evDialog(null);
      if ((x = t.closest('[data-cal-add]'))) return evDialog(null, x.getAttribute('data-cal-add'));
    }
    if (r === 'qr') {
      if ((x = t.closest('[data-sign-dl]'))) { var q = x.getAttribute('data-sign-dl').split(':'); S.download(ADM.draft().qr.placements[+q[1]], q[0]); return U.toast('Preparing the ' + (q[0] === 'pdf' ? 'print-ready PDF' : 'PNG') + '…'); }
      if (t.closest('[data-qadd]')) return ADM.edit(function (d) { d.qr.placements.push({ id: ADM.uid('sign'), name: 'New sign', target: 'index.html#tonight', size: 'tent', line: 'See what’s on tonight.' }); }, { render: true });
      if ((x = t.closest('[data-qdel]'))) return ADM.edit(function (d) { d.qr.placements.splice(+x.getAttribute('data-qdel'), 1); }, { render: true });
    }
    if (r === 'editor') {
      if ((x = t.closest('[data-edview]'))) { edView = x.getAttribute('data-edview'); var st = $('.ed-stage'); st.className = 'ed-stage ed-' + edView; $$('[data-edview]').forEach(function (b) { b.setAttribute('aria-pressed', b === x ? 'true' : 'false'); }); return; }
      if (t.closest('[data-savedraft]')) return U.toast('Draft saved on this device. Guests still see the published version.');
      if ((x = t.closest('[data-ed-img]'))) return edImg(x.getAttribute('data-ed-img'));
    }
  });
  document.addEventListener('change', function (ev) { var t = ev.target; if (ADM.route === 'restaurants' && t.getAttribute && t.getAttribute('data-hto')) { var i = +t.getAttribute('data-hto'), v = t.value === '00:00' ? '24:00' : t.value; ADM.edit(function (d) { d.venues[vid].hours[i].to = v; }); } });
  var st; document.addEventListener('input', function (ev) { var t = ev.target; if (ADM.route === 'qr' && t.getAttribute && t.getAttribute('data-path')) { clearTimeout(st); st = setTimeout(drawSigns, 250); } });
})();
