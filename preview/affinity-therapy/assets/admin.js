/* Affinity Therapy concept: demonstration practice dashboard.
   Fictional records only. Everything is stored in this browser through window.AT. */
(function () {
  'use strict';
  var AT = window.AT, esc = AT.esc, root = document.getElementById('admin');
  var ui = { view: 'overview', sub: '', reqFilter: 'All', reqSearch: '', resFilter: 'All', menu: false, stale: false };
  var VIEWS = [
    ['overview', 'Overview'], ['requests', 'Consultation requests'], ['website', 'Website content'], ['services', 'Services'],
    ['faqs', 'Questions and answers'], ['announcements', 'Announcements'], ['resources', 'Resources'], ['settings', 'Settings']
  ];
  var HEADLINES = ['Finding your way forward.', 'A space for growth, healing and connection.', 'A place to feel heard.'];
  var ANN_TYPES = ['Accepting new clients', 'Limited consultation availability', 'Temporary office closure', 'Holiday schedule', 'Updated office information', 'Other notice'];
  var PAGE_NAMES = { home: 'Home', about: 'About Tricia', services: 'Therapy Services', approach: 'My Approach', expect: 'What to Expect', faq: 'FAQ', resources: 'Resources', consultation: 'Request a Consultation', contact: 'Contact', privacy: 'Privacy Information' };

  function readHash() { var h = (location.hash || '#overview').slice(1).split('/'); ui.view = VIEWS.some(function (v) { return v[0] === h[0]; }) ? h[0] : 'overview'; ui.sub = h[1] || ''; }
  function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
  function S() { return AT.get(); }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function chip(text, tone) { return '<span class="tag tag-' + (tone || 'plain') + '">' + esc(text) + '</span>'; }
  function statusTone(s) { return { 'New Request': 'new', 'Contact Pending': 'pending', 'Contacted': 'contacted', 'Consultation Scheduled': 'scheduled', 'Closed': 'closed', Live: 'scheduled', Scheduled: 'pending', Draft: 'plain', Expired: 'closed', published: 'scheduled', draft: 'plain', archived: 'closed' }[s] || 'plain'; }
  function ago(ts) { var m = Math.round((Date.now() - ts) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; var h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago'); var d = Math.round(h / 24); return d + (d === 1 ? ' day ago' : ' days ago'); }

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg, link) {
    var t = document.getElementById('toast'); if (!t) return;
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (link ? ' <a href="' + esc(link[0]) + '" target="affinity-site">' + esc(link[1]) + '</a>' : '');
    t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 5200);
  }
  function save(fn, note, msg, link) {
    var ok = AT.update(fn, note);
    if (!ok) { toast('This browser could not store that change. Try a smaller photo.'); return false; }
    render(); toast(msg || 'Saved. The demo website is updated.', link); return true;
  }

  /* ---------- form helpers ---------- */
  var seq = 0;
  function fld(label, name, value, o) {
    o = o || {}; var id = 'i' + (++seq), hint = o.hint ? '<p class="ahint" id="' + id + 'h">' + o.hint + '</p>' : '';
    var common = ' id="' + id + '" name="' + name + '"' + (o.hint ? ' aria-describedby="' + id + 'h"' : '') + (o.required ? ' required' : '');
    var input;
    if (o.type === 'textarea') input = '<textarea' + common + ' rows="' + (o.rows || 4) + '">' + esc(value) + '</textarea>';
    else if (o.type === 'select') input = '<select' + common + '>' + o.options.map(function (op) { var v = Array.isArray(op) ? op[0] : op, l = Array.isArray(op) ? op[1] : op; return '<option value="' + esc(v) + '"' + (String(v) === String(value) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>';
    else input = '<input type="' + (o.type || 'text') + '"' + common + ' value="' + esc(value) + '"' + (o.list ? ' list="' + o.list + '"' : '') + (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '') + '>';
    return '<div class="afield' + (o.half ? ' half' : '') + '"><label for="' + id + '">' + esc(label) + '</label>' + hint + input + '</div>';
  }
  function chk(label, name, on, hint) { var id = 'i' + (++seq); return '<div class="afield"><label class="acheck" for="' + id + '"><input type="checkbox" id="' + id + '" name="' + name + '"' + (on ? ' checked' : '') + '><span>' + esc(label) + '</span></label>' + (hint ? '<p class="ahint">' + hint + '</p>' : '') + '</div>'; }
  function vals(form) {
    var o = {}; [].forEach.call(form.elements, function (el) {
      if (!el.name || el.type === 'file' || el.type === 'button' || el.type === 'submit') return;
      if (el.type === 'checkbox') o[el.name] = el.checked; else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; } else o[el.name] = el.value.trim();
    }); return o;
  }
  function picker(label, name, value, portraitToo) {
    var s = S(), opts = Object.keys(AT.LIB).filter(function (k) { return portraitToo || !AT.LIB[k].portrait || k === value; }).map(function (k) { return [k, AT.LIB[k].label, AT.img(k, 'small')]; })
      .concat((s.media || []).map(function (m) { return [m.id, m.name, m.src]; }));
    return '<fieldset class="afield picker" data-picker="' + name + '"><legend>' + esc(label) + '</legend><div class="thumbs">' + opts.map(thumb.bind(null, name, value)).join('') + '</div>' +
      '<label class="upload"><span class="abtn abtn-quiet">Upload a photo</span><input type="file" accept="image/jpeg,image/png,image/webp" data-upload="' + name + '" class="sr"></label>' +
      '<p class="ahint">Uploads are shrunk and kept in this browser only, for the demonstration.</p></fieldset>';
  }
  function thumb(name, value, o) { return '<label class="thumb"><input type="radio" name="' + name + '" value="' + esc(o[0]) + '"' + (o[0] === value ? ' checked' : '') + '><img src="' + esc(o[2]) + '" alt=""><span>' + esc(o[1]) + '</span></label>'; }
  function repeater(kind, rows) {
    var cols = kind === 'faq' ? [['q', 'Question', 'text'], ['a', 'Answer', 'textarea']] : [['label', 'Link text', 'text'], ['url', 'Web address', 'url']];
    function row(r) {
      return '<div class="rep-row">' + cols.map(function (c) { var id = 'i' + (++seq); return '<div class="afield"><label for="' + id + '">' + c[1] + '</label>' + (c[2] === 'textarea' ? '<textarea id="' + id + '" data-rep="' + c[0] + '" rows="3">' + esc(r[c[0]] || '') + '</textarea>' : '<input id="' + id + '" type="' + c[2] + '" data-rep="' + c[0] + '" value="' + esc(r[c[0]] || '') + '">') + '</div>'; }).join('') +
        '<button type="button" class="abtn abtn-quiet abtn-sm" data-act="rep-remove">Remove</button></div>';
    }
    return '<div class="repeater" data-repeater="' + kind + '">' + (rows || []).map(row).join('') + '<template>' + row({}) + '</template>' +
      '<button type="button" class="abtn abtn-quiet" data-act="rep-add">' + (kind === 'faq' ? 'Add a question' : 'Add a link') + '</button></div>';
  }
  function readRep(form, kind) {
    var box = form.querySelector('[data-repeater="' + kind + '"]'), out = []; if (!box) return out;
    [].forEach.call(box.querySelectorAll('.rep-row'), function (r) { var o = {}; [].forEach.call(r.querySelectorAll('[data-rep]'), function (el) { o[el.dataset.rep] = el.value.trim(); }); if (Object.keys(o).some(function (k) { return o[k]; })) out.push(o); });
    return out;
  }
  function moveBtns(kind, id, i, n) {
    return '<span class="moves"><button type="button" class="icon-btn" data-act="move" data-kind="' + kind + '" data-id="' + esc(id) + '" data-dir="-1"' + (i === 0 ? ' disabled' : '') + ' aria-label="Move up"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg></button>' +
      '<button type="button" class="icon-btn" data-act="move" data-kind="' + kind + '" data-id="' + esc(id) + '" data-dir="1"' + (i === n - 1 ? ' disabled' : '') + ' aria-label="Move down"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6"/></svg></button></span>';
  }
  function tabs(base, list, cur) { return '<div class="atabs" role="group" aria-label="Sections">' + list.map(function (t) { return '<a href="#' + base + '/' + t[0] + '"' + (t[0] === cur ? ' aria-current="true"' : '') + '>' + esc(t[1]) + '</a>'; }).join('') + '</div>'; }
  function head(title, intro, actions) { return '<header class="ahead"><div><h1 id="view-title" tabindex="-1">' + esc(title) + '</h1>' + (intro ? '<p>' + intro + '</p>' : '') + '</div>' + (actions ? '<div class="ahead-actions">' + actions + '</div>' : '') + '</header>'; }
  function saveBar(label, extra) { return '<div class="savebar"><button type="submit" class="abtn abtn-primary">' + esc(label || 'Save changes') + '</button>' + (extra || '') + '</div>'; }

  /* ---------- views ---------- */
  var V = {};

  V.overview = function (s) {
    var q = s.inquiries, fresh = q.filter(function (x) { return x.status === 'New Request'; }), follow = q.filter(AT.needsFollowUp);
    var live = AT.liveAnnouncements(), sched = s.announcements.filter(function (a) { return AT.annStatus(a) === 'Scheduled'; });
    var pub = AT.publishedResources(), drafts = s.resources.filter(function (r) { return r.status === 'draft'; });
    var anns = s.announcements.filter(function (a) { return AT.annStatus(a) !== 'Expired'; });
    function tile(n, label, sub, href) { return '<a class="tile" href="' + href + '"><span class="tile-n">' + n + '</span><span class="tile-l">' + esc(label) + '</span><span class="tile-s">' + esc(sub) + '</span></a>'; }
    return head('Overview', esc(new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })) + '. A quick look at requests and the website.', '<a class="abtn abtn-quiet" href="index.html" target="affinity-site">View website</a>') +
      '<div class="tiles">' + tile(fresh.length, 'New requests', 'sample records', '#requests') + tile(follow.length, 'Awaiting follow-up', 'new, pending or reminder due', '#requests') +
      tile(live.length, 'Announcements live', sched.length + ' scheduled', '#announcements') + tile(pub.length, 'Published resources', drafts.length + ' in draft', '#resources') + '</div>' +
      '<div class="cols"><section class="card"><div class="card-h"><h2>Requests to follow up</h2><a href="#requests">All requests</a></div>' +
      (follow.length ? '<ul class="rows">' + follow.slice(0, 5).map(function (x) {
        return '<li><div><strong>' + esc(x.name) + '</strong><span class="sub">' + esc(x.method) + ', received ' + esc(AT.nice(x.received, true)) + (x.followUp ? ', reminder ' + esc(AT.nice(x.followUp, true)) : '') + '</span></div>' + chip(x.status, statusTone(x.status)) + '</li>';
      }).join('') + '</ul>' : '<p class="empty">Nothing is waiting on you.</p>') + '<p class="demo-note">Sample data. These people are fictional.</p></section>' +

      '<section class="card"><div class="card-h"><h2>Website announcements</h2><a href="#announcements">Manage</a></div>' +
      (anns.length ? '<ul class="rows">' + anns.map(function (a) { return '<li><div><strong>' + esc(a.title) + '</strong><span class="sub">' + esc(dateRange(a)) + '</span></div>' + chip(AT.annStatus(a), statusTone(AT.annStatus(a))) + '</li>'; }).join('') + '</ul>' : '<p class="empty">No announcements yet.</p>') +
      '<p><a class="abtn abtn-quiet" href="#announcements/new">Add an announcement</a></p></section>' +

      '<section class="card"><div class="card-h"><h2>Quick edits</h2></div><div class="quick"><a href="#website/home">Change the homepage headline</a><a href="#website/contact">Update office hours</a><a href="#website/insurance">Edit insurance and payment</a><a href="#services">Edit a service</a><a href="#resources/new">Write a resource</a><a href="#faqs">Answer a common question</a></div></section>' +

      '<section class="card"><div class="card-h"><h2>Recently updated</h2></div><ul class="rows plain">' + s.activity.slice(0, 7).map(function (a) { return '<li><div>' + esc(a.text) + '</div><span class="sub nowrap">' + esc(ago(a.ts)) + '</span></li>'; }).join('') + '</ul></section>' +

      '<section class="card span2"><div class="card-h"><h2>To confirm with Tricia before launch</h2><span class="sub">' + s.checklist.filter(function (c) { return c.done; }).length + ' of ' + s.checklist.length + ' confirmed</span></div>' +
      '<p class="ahint">These came up while gathering content from the current site and public listings. The site shows the best information available for each item until she confirms it.</p><ul class="checklist">' +
      s.checklist.map(function (c) { return '<li><label class="acheck"><input type="checkbox" data-act="check" data-id="' + c.id + '"' + (c.done ? ' checked' : '') + '><span>' + esc(c.text) + '</span></label></li>'; }).join('') + '</ul></section></div>';
  };
  function dateRange(a) {
    if (!a.start && !a.end) return 'No dates set';
    return (a.start ? 'From ' + AT.nice(a.start, true) : 'From now') + (a.end ? ' until ' + AT.nice(a.end, true) : ', no end date');
  }

  V.requests = function (s) {
    var q = s.inquiries, counts = {}; AT.STATUSES.forEach(function (st) { counts[st] = q.filter(function (x) { return x.status === st; }).length; });
    var list = q.filter(function (x) { return (ui.reqFilter === 'All' || x.status === ui.reqFilter) && (!ui.reqSearch || x.name.toLowerCase().indexOf(ui.reqSearch.toLowerCase()) > -1); })
      .sort(function (a, b) { return b.received.localeCompare(a.received); });
    return head('Consultation requests', 'First-contact coordination only. There is no notes field, and this list holds no clinical information, by design.', '<button type="button" class="abtn abtn-quiet" data-act="req-sample">Add a sample request</button>') +
      '<p class="demo-strip">Every request here is fictional sample data. Requests sent from the demo form on the website appear at the top.</p>' +
      '<div class="toolbar"><div class="filters" role="group" aria-label="Filter by status">' + ['All'].concat(AT.STATUSES).map(function (st) {
        return '<button type="button" class="fchip" data-act="req-filter" data-v="' + esc(st) + '" aria-pressed="' + (ui.reqFilter === st) + '">' + esc(st) + ' <span>' + (st === 'All' ? q.length : counts[st]) + '</span></button>';
      }).join('') + '</div><div class="search"><label for="req-search">Search by name</label><input id="req-search" type="search" value="' + esc(ui.reqSearch) + '" autocomplete="off"></div></div>' +
      '<p class="sr" role="status" aria-live="polite">' + list.length + ' requests shown</p>' +
      (list.length ? '<div class="table-wrap"><table class="rtable"><thead><tr><th scope="col">Requester and date received</th><th scope="col">Preferred contact</th><th scope="col">General availability</th><th scope="col">Status</th><th scope="col">Follow-up reminder</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>' +
        list.map(function (x) {
          var due = x.followUp && x.followUp <= AT.today() && x.status !== 'Closed';
          return '<tr><th scope="row" data-l="Requester">' + esc(x.name) + (x.fromForm ? ' ' + chip('From the demo form', 'new') : '') + '<span class="sub">Received ' + esc(AT.nice(x.received, true)) + '</span></th>' +
            '<td data-l="Preferred contact">' + esc(x.method) + '<span class="sub">' + esc(x.contact) + (x.voicemail ? ', voicemail okay' : '') + '</span></td>' +
            '<td data-l="General availability">' + esc((x.times || []).join(', ') || 'Not given') + (x.format ? '<span class="sub">' + esc(x.format) + '</span>' : '') + '</td>' +
            '<td data-l="Status"><label class="sr" for="st-' + x.id + '">Status for ' + esc(x.name) + '</label><select id="st-' + x.id + '" class="status-select tone-' + statusTone(x.status) + '" data-act="req-status" data-id="' + x.id + '">' + AT.STATUSES.map(function (st) { return '<option' + (st === x.status ? ' selected' : '') + '>' + st + '</option>'; }).join('') + '</select></td>' +
            '<td data-l="Follow-up reminder"><label class="sr" for="fu-' + x.id + '">Follow-up date for ' + esc(x.name) + '</label><input id="fu-' + x.id + '" type="date" value="' + esc(x.followUp) + '" data-act="req-follow" data-id="' + x.id + '">' + (due ? '<span class="sub due">Reminder due</span>' : '') + '</td>' +
            '<td class="t-actions"><button type="button" class="abtn abtn-quiet abtn-sm" data-act="req-remove" data-id="' + x.id + '" aria-label="Remove request from ' + esc(x.name) + '">Remove</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="empty card">No requests match. Try another status, or send one from the <a href="consultation.html" target="affinity-site">demo form</a>.</p>') +
      '<p class="ahint">A live version handling real inquiries needs sign-in, secure storage and its own privacy and security review before it is switched on.</p>';
  };

  V.website = function (s) {
    var tab = ui.sub || 'home', b = s.business, body = '';
    var T = [['home', 'Homepage'], ['about', 'About Tricia'], ['approach', 'Approach'], ['contact', 'Hours and contact'], ['insurance', 'Insurance and payment'], ['availability', 'Availability'], ['booking', 'Appointment link']];
    if (tab === 'home') body = '<form data-form="home" class="aform">' + fld('Homepage headline', 'headline', s.home.headline, { required: true }) +
      '<p class="suggest">Suggestions: ' + HEADLINES.map(function (h) { return '<button type="button" class="link-btn" data-act="headline" data-v="' + esc(h) + '">' + esc(h) + '</button>'; }).join(' ') + '</p>' +
      fld('Introduction', 'intro', s.home.intro, { type: 'textarea', rows: 4 }) + picker('Homepage photograph', 'heroImage', s.home.heroImage) +
      fld('Quote beside your photo', 'quote', s.home.quote, { type: 'textarea', rows: 2 }) + fld('Quote attribution', 'quoteBy', s.home.quoteBy) +
      fld('Closing invitation', 'closing', s.home.closing, { type: 'textarea', rows: 3, hint: 'Shown in the green band at the bottom of most pages.' }) + saveBar('Save homepage', '<a class="abtn abtn-quiet" href="index.html" target="affinity-site">View homepage</a>') + '</form>';
    if (tab === 'about') body = '<form data-form="about" class="aform">' + fld('Opening quote', 'lead', s.about.lead, { type: 'textarea', rows: 2 }) +
      fld('Professional biography', 'bio', s.about.bio, { type: 'textarea', rows: 12, hint: 'Leave a blank line between paragraphs.' }) + picker('Your photograph', 'photo', s.about.photo, true) +
      fld('Education', 'education', s.about.education, { type: 'textarea', rows: 3, hint: 'One item per line.' }) + fld('Post-graduate training', 'training', s.about.training, { type: 'textarea', rows: 5, hint: 'One item per line.' }) +
      fld('Certifications', 'certifications', s.about.certifications, { type: 'textarea', rows: 3, hint: 'One item per line.' }) + fld('Professional memberships', 'memberships', s.about.memberships, { type: 'textarea', rows: 4, hint: 'One item per line.' }) +
      fld('Where you have worked', 'settings', s.about.settings, { type: 'textarea', rows: 5, hint: 'One item per line.' }) + saveBar('Save About page', '<a class="abtn abtn-quiet" href="about.html" target="affinity-site">View About page</a>') + '</form>';
    if (tab === 'approach') body = '<form data-form="approach" class="aform">' + fld('Introduction', 'intro', s.approach.intro, { type: 'textarea', rows: 3 }) +
      fld('Your approach, in your words', 'statement', s.approach.statement, { type: 'textarea', rows: 7 }) +
      fld('Methods', 'methods', s.approach.methods.map(function (m) { return [m.name, m.link, m.by].join(' | '); }).join('\n'), { type: 'textarea', rows: 7, hint: 'One per line: method name | link to a reputable explanation | organization name.' }) +
      fld('Quotation', 'quote', s.approach.quote, { type: 'textarea', rows: 2 }) + fld('Quotation source', 'quoteBy', s.approach.quoteBy) + fld('Closing line', 'motto', s.approach.motto) +
      saveBar('Save approach', '<a class="abtn abtn-quiet" href="approach.html" target="affinity-site">View My Approach</a>') + '</form>';
    if (tab === 'contact') body = '<form data-form="contact" class="aform"><div class="grid2">' + fld('Phone', 'phone', b.phone, { type: 'tel', required: true }) + fld('Fax', 'fax', b.fax, { type: 'tel' }) + '</div>' +
      fld('Email address', 'email', b.email, { type: 'email', hint: 'Optional. Leave empty to keep email off the website.' }) +
      fld('Street address', 'address1', b.address1, { required: true }) + fld('Suite or unit', 'address2', b.address2) +
      '<div class="grid3">' + fld('City', 'city', b.city) + fld('State', 'state', b.state) + fld('ZIP code', 'zip', b.zip) + '</div>' +
      fld('Office hours', 'hours', b.hours, { hint: 'Shown in the header facts, footer and Contact page. The current site says “By appointment only.”' }) +
      '<p class="ahint">These details appear across the whole website. Change them once here.</p>' + saveBar('Save hours and contact', '<a class="abtn abtn-quiet" href="contact.html" target="affinity-site">View Contact page</a>') + '</form>';
    if (tab === 'insurance') body = '<form data-form="insurance" class="aform">' + fld('Accepted insurance plans', 'plans', s.insurance.plans, { type: 'textarea', rows: 10, hint: 'One plan per line.' }) +
      fld('Note under the list', 'note', s.insurance.note, { type: 'textarea', rows: 2 }) +
      fld('Fees and payment information', 'payment', s.insurance.payment, { type: 'textarea', rows: 4, hint: 'Left empty until you confirm it. While empty, the site says fees will be confirmed.' }) +
      saveBar('Save insurance and payment', '<a class="abtn abtn-quiet" href="services.html#insurance" target="affinity-site">View on the website</a>') + '</form>';
    if (tab === 'availability') body = '<form data-form="availability" class="aform"><fieldset class="afield"><legend>How you see clients</legend>' + chk('In person at the office', 'inPerson', s.availability.inPerson) + chk('Online (telehealth)', 'telehealth', s.availability.telehealth, 'When both are ticked, the request form asks which the person prefers.') + '</fieldset>' +
      fld('General consultation availability', 'note', s.availability.note, { type: 'textarea', rows: 2, hint: 'Optional. A short line shown on the request form, such as when you usually return calls. Only publish what is true today.' }) +
      saveBar('Save availability', '<a class="abtn abtn-quiet" href="consultation.html" target="affinity-site">View request form</a>') + '</form>';
    if (tab === 'booking') body = '<form data-form="booking" class="aform"><p class="callout">No online booking or practice management system was found on the current website, so none is assumed here. If you already use one, paste its public link and the website will send people to it instead of replacing it.</p>' +
      chk('Show an online booking button', 'bookingOn', b.bookingOn) + fld('Public booking link', 'bookingUrl', b.bookingUrl, { type: 'url', placeholder: 'https://' }) + fld('Button label', 'bookingLabel', b.bookingLabel) +
      saveBar('Save appointment link', '<a class="abtn abtn-quiet" href="contact.html" target="affinity-site">View Contact page</a>') + '</form>';
    return head('Website content', 'Edit the words and photographs on the public website. Changes show on the demo site straight away.') + tabs('website', T, tab) + '<section class="card">' + body + '</section>';
  };

  V.services = function (s) {
    if (ui.sub) {
      var isNew = ui.sub === 'new', x = isNew ? { id: 'new', name: '', summary: '', body: '', who: '', approach: '', image: 'dune', faqs: [], visible: true } : byId(s.services, ui.sub);
      if (!x) return head('Service not found') + '<p><a href="#services">Back to services</a></p>';
      var d = x.draft ? Object.assign({}, x, x.draft) : x;
      return head(isNew ? 'Add a service' : 'Edit ' + x.name, '<a href="#services">Back to all services</a>') +
        (x.draft ? '<p class="callout">You are editing an unpublished draft. Visitors still see the published version until you choose Publish.</p>' : '') +
        '<section class="card"><form data-form="service" data-id="' + esc(x.id) + '" class="aform">' + fld('Service name', 'sname', d.name, { required: true }) + fld('One-line summary', 'summary', d.summary) +
        fld('Description', 'body', d.body, { type: 'textarea', rows: 6, hint: 'Leave a blank line between paragraphs. Type {phone} to insert the practice phone number.' }) +
        fld('Who it is for', 'who', d.who, { type: 'textarea', rows: 3 }) + fld('Your approach, in your words', 'approach', d.approach, { type: 'textarea', rows: 3, hint: 'Shown as a quotation from you.' }) +
        picker('Service photograph', 'image', d.image) + '<fieldset class="afield"><legend>Questions about this service</legend>' + repeater('faq', d.faqs) + '</fieldset>' +
        chk('Show this service on the website', 'visible', x.visible, 'Untick to hide a service you no longer offer without deleting it.') +
        '<div class="savebar"><button type="submit" class="abtn abtn-primary" data-mode="publish">' + (isNew ? 'Publish service' : 'Publish changes') + '</button>' +
        (isNew ? '' : '<button type="submit" class="abtn abtn-quiet" data-mode="draft">Save as draft</button><button type="submit" class="abtn abtn-quiet" data-mode="preview">Preview draft</button>' +
          (x.draft ? '<button type="button" class="abtn abtn-quiet" data-act="svc-discard" data-id="' + x.id + '">Discard draft</button>' : '') +
          '<button type="button" class="abtn abtn-danger" data-act="svc-delete" data-id="' + x.id + '">Delete service</button>') + '</div></form></section>';
    }
    return head('Services', 'Reorder, hide or edit the services listed on the website.', '<a class="abtn abtn-primary" href="#services/new">Add a service</a>') +
      '<section class="card"><ul class="rows manage">' + s.services.map(function (x, i) {
        return '<li>' + moveBtns('services', x.id, i, s.services.length) + '<div class="grow"><strong>' + esc(x.name) + '</strong><span class="sub">' + esc(x.summary) + '</span></div>' +
          (x.draft ? chip('Draft changes', 'pending') : '') + (x.visible ? chip('On the website', 'scheduled') : chip('Hidden', 'closed')) +
          '<button type="button" class="abtn abtn-quiet abtn-sm" data-act="svc-toggle" data-id="' + x.id + '">' + (x.visible ? 'Hide' : 'Show') + '</button><a class="abtn abtn-quiet abtn-sm" href="#services/' + x.id + '">Edit<span class="sr"> ' + esc(x.name) + '</span></a></li>';
      }).join('') + '</ul></section><p class="ahint">Only list services that are offered. Hidden services stay saved here.</p>';
  };

  V.faqs = function (s) {
    if (ui.sub) {
      var isNew = ui.sub === 'new', f = isNew ? { id: 'new', q: '', a: '', cat: 'Getting started', visible: true, home: false, review: false } : byId(s.faqs, ui.sub);
      if (!f) return head('Question not found') + '<p><a href="#faqs">Back to questions</a></p>';
      var cats = []; s.faqs.forEach(function (x) { if (cats.indexOf(x.cat) < 0) cats.push(x.cat); });
      return head(isNew ? 'Add a question' : 'Edit question', '<a href="#faqs">Back to all questions</a>') + '<section class="card"><form data-form="faq" data-id="' + esc(f.id) + '" class="aform">' +
        fld('Question', 'q', f.q, { required: true }) + fld('Answer', 'a', f.a, { type: 'textarea', rows: 5, hint: 'Type {phone}, {address} or {plans} to insert current practice details.' }) +
        fld('Group', 'cat', f.cat, { list: 'faq-cats' }) + '<datalist id="faq-cats">' + cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>' +
        chk('Show on the website', 'visible', f.visible) + chk('Also show on the homepage', 'home', f.home) + chk('Mark as draft wording awaiting my approval', 'review', f.review, 'Adds a small note under the answer until you untick it.') +
        '<div class="savebar"><button type="submit" class="abtn abtn-primary">Save question</button>' + (isNew ? '' : '<button type="button" class="abtn abtn-danger" data-act="faq-delete" data-id="' + f.id + '">Delete question</button>') + '</div></form></section>';
    }
    return head('Questions and answers', 'The FAQ page and the short list on the homepage.', '<a class="abtn abtn-primary" href="#faqs/new">Add a question</a>') +
      '<section class="card"><ul class="rows manage">' + s.faqs.map(function (f, i) {
        return '<li>' + moveBtns('faqs', f.id, i, s.faqs.length) + '<div class="grow"><strong>' + esc(f.q) + '</strong><span class="sub">' + esc(f.cat) + '</span></div>' +
          (f.review ? chip('Awaiting approval', 'pending') : '') + (f.home ? chip('Homepage', 'plain') : '') + (f.visible ? '' : chip('Hidden', 'closed')) +
          '<a class="abtn abtn-quiet abtn-sm" href="#faqs/' + f.id + '">Edit<span class="sr"> question: ' + esc(f.q) + '</span></a></li>';
      }).join('') + '</ul></section>';
  };

  V.announcements = function (s) {
    if (ui.sub) {
      var isNew = ui.sub === 'new', a = isNew ? { id: 'new', type: ANN_TYPES[0], title: '', body: '', start: AT.today(), end: '', published: false } : byId(s.announcements, ui.sub);
      if (!a) return head('Announcement not found') + '<p><a href="#announcements">Back to announcements</a></p>';
      return head(isNew ? 'Add an announcement' : 'Edit announcement', '<a href="#announcements">Back to all announcements</a>') + '<section class="card"><form data-form="announcement" data-id="' + esc(a.id) + '" class="aform">' +
        fld('Kind of notice', 'type', a.type, { type: 'select', options: ANN_TYPES }) + fld('Heading', 'title', a.title, { required: true }) + fld('Message', 'body', a.body, { type: 'textarea', rows: 3, required: true }) +
        '<div class="grid2">' + fld('Publication date', 'start', a.start, { type: 'date', hint: 'Leave empty to start straight away.' }) + fld('Expiration date', 'end', a.end, { type: 'date', hint: 'The notice comes down after this day.' }) + '</div>' +
        chk('Published', 'published', a.published, 'Unpublished notices stay here as drafts. Only publish availability that is true today.') + '<p class="err-inline" id="ann-err" role="alert" hidden></p>' +
        '<div class="savebar"><button type="submit" class="abtn abtn-primary">Save announcement</button>' + (isNew ? '' : '<button type="button" class="abtn abtn-danger" data-act="ann-delete" data-id="' + a.id + '">Delete announcement</button>') + '</div></form></section>';
    }
    return head('Announcements', 'Short notices shown in a band under the website header. Each one can start and end on its own dates.', '<a class="abtn abtn-primary" href="#announcements/new">Add an announcement</a>') +
      '<section class="card">' + (s.announcements.length ? '<ul class="rows manage">' + s.announcements.map(function (a) {
        var st = AT.annStatus(a);
        return '<li><div class="grow"><strong>' + esc(a.title) + '</strong><span class="sub">' + esc(a.type) + '. ' + esc(dateRange(a)) + '</span><span class="sub">' + esc(a.body) + '</span></div>' + chip(st, statusTone(st)) +
          '<button type="button" class="abtn abtn-quiet abtn-sm" data-act="ann-toggle" data-id="' + a.id + '">' + (a.published ? 'Unpublish' : 'Publish') + '</button><a class="abtn abtn-quiet abtn-sm" href="#announcements/' + a.id + '">Edit<span class="sr"> ' + esc(a.title) + '</span></a></li>';
      }).join('') + '</ul>' : '<p class="empty">No announcements yet. Add one to show a notice on the website.</p>') + '</section>' +
      '<p class="ahint">Live notices appear on every page. Scheduled notices appear on their publication date, and expired ones come down by themselves.</p>';
  };

  V.resources = function (s) {
    if (ui.sub) {
      var isNew = ui.sub === 'new', r = isNew ? { id: 'new', kind: 'article', title: '', category: s.categories[0], image: 'seaoats', body: '', links: [], status: 'draft', date: AT.today(), author: s.business.practitioner + ', ' + s.business.credential } : byId(s.resources, ui.sub);
      if (!r) return head('Resource not found') + '<p><a href="#resources">Back to resources</a></p>';
      return head(isNew ? 'Write a resource' : 'Edit resource', '<a href="#resources">Back to all resources</a>') + (r.note ? '<p class="callout">' + esc(r.note) + '</p>' : '') +
        '<section class="card"><form data-form="resource" data-id="' + esc(r.id) + '" class="aform">' + fld('Title', 'title', r.title, { required: true }) +
        '<div class="grid2">' + fld('Kind', 'kind', r.kind, { type: 'select', options: [['article', 'Article'], ['links', 'Collection of links']] }) + fld('Category', 'category', r.category, { type: 'select', options: s.categories }) + '</div>' +
        picker('Featured image', 'image', r.image) +
        fld('Content', 'body', r.body, { type: 'textarea', rows: 14, hint: 'Leave a blank line between paragraphs. Start a line with ## for a subheading or with a hyphen for a list item.' }) +
        '<fieldset class="afield"><legend>External links</legend>' + repeater('link', r.links) + '</fieldset>' +
        '<div class="grid3">' + fld('Status', 'status', r.status, { type: 'select', options: [['draft', 'Draft'], ['published', 'Published'], ['archived', 'Archived']] }) + fld('Publication date', 'date', r.date, { type: 'date', hint: 'A future date schedules it.' }) + fld('Author', 'author', r.author) + '</div>' +
        '<div class="savebar"><button type="submit" class="abtn abtn-primary">Save resource</button>' + (isNew ? '' : '<a class="abtn abtn-quiet" href="resource.html?a=' + encodeURIComponent(r.slug) + '&preview=1" target="affinity-site">Preview</a><button type="button" class="abtn abtn-danger" data-act="res-delete" data-id="' + r.id + '">Delete resource</button>') + '</div></form></section>';
    }
    var t = AT.today();
    function st(r) { return r.status === 'published' && r.date > t ? 'Scheduled' : r.status.charAt(0).toUpperCase() + r.status.slice(1); }
    var F = ['All', 'Published', 'Scheduled', 'Draft', 'Archived'];
    var list = s.resources.filter(function (r) { return ui.resFilter === 'All' || st(r) === ui.resFilter; }).sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
    return head('Resources', 'Articles and links for the Resources page. Nothing appears on the website until you publish it.', '<a class="abtn abtn-primary" href="#resources/new">Write a resource</a>') +
      '<div class="toolbar"><div class="filters" role="group" aria-label="Filter by status">' + F.map(function (f) { return '<button type="button" class="fchip" data-act="res-filter" data-v="' + f + '" aria-pressed="' + (ui.resFilter === f) + '">' + f + ' <span>' + s.resources.filter(function (r) { return f === 'All' || st(r) === f; }).length + '</span></button>'; }).join('') + '</div></div>' +
      '<section class="card">' + (list.length ? '<ul class="rows manage">' + list.map(function (r) {
        var x = st(r);
        return '<li><img class="rthumb" src="' + esc(AT.img(r.image, 'small')) + '" alt=""><div class="grow"><strong>' + esc(r.title) + '</strong><span class="sub">' + esc(r.category) + '. ' + (r.kind === 'article' ? 'Article' : 'Links') + (r.date ? '. ' + esc(AT.nice(r.date)) : '') + '</span></div>' + chip(x, statusTone(x === 'Scheduled' ? 'Scheduled' : r.status)) +
          (r.status === 'published' ? '<button type="button" class="abtn abtn-quiet abtn-sm" data-act="res-status" data-v="archived" data-id="' + r.id + '">Archive</button>' : r.status === 'archived' ? '<button type="button" class="abtn abtn-quiet abtn-sm" data-act="res-status" data-v="draft" data-id="' + r.id + '">Restore as draft</button>' : '<button type="button" class="abtn abtn-quiet abtn-sm" data-act="res-status" data-v="published" data-id="' + r.id + '">Publish</button>') +
          '<a class="abtn abtn-quiet abtn-sm" href="#resources/' + r.id + '">Edit<span class="sr"> ' + esc(r.title) + '</span></a></li>';
      }).join('') + '</ul>' : '<p class="empty">Nothing here yet.</p>') + '</section>' +
      '<p class="ahint">Articles marked as Tricia’s were copied from her current blog. Suggested links start as drafts so that nothing is published in her name without her approval.</p>';
  };

  V.settings = function (s) {
    var tab = ui.sub || 'business', b = s.business, body = '';
    var T = [['business', 'Business information'], ['branding', 'Branding'], ['links', 'Social and links'], ['navigation', 'Navigation'], ['pages', 'Page titles'], ['demo', 'Demo data']];
    if (tab === 'business') body = '<form data-form="business" class="aform">' + fld('Practice name', 'bname', b.name, { required: true }) + '<div class="grid2">' + fld('Practitioner name', 'practitioner', b.practitioner, { required: true }) + fld('Credential letters', 'credential', b.credential) + '</div>' +
      fld('Professional title', 'title', b.title) + '<div class="grid3">' + fld('License state', 'licenseState', b.licenseState) + fld('License number', 'license', b.license) + fld('NPI number', 'npi', b.npi) + '</div>' +
      fld('License verification link', 'licenseUrl', b.licenseUrl, { type: 'url', hint: 'The state\u2019s public record for your license.' }) + fld('License note', 'licenseNote', b.licenseNote, { type: 'textarea', rows: 3, hint: 'Shown under your license on the About page.' }) +
      '<p class="ahint">The practice name, your name and your license appear in the header, footer and About page. Change them once here.</p>' + saveBar('Save business information') + '</form>';
    if (tab === 'branding') body = '<form data-form="branding" class="aform">' + fld('Short description', 'tagline', b.tagline, { hint: 'Used in search results and link previews.' }) +
      '<fieldset class="afield"><legend>Button color</legend><div class="swatches">' + [['olive', 'Deep olive', '#3C4630'], ['sage', 'Sage', '#4F6548'], ['clay', 'Terracotta', '#8F4E38']].map(function (c) {
        return '<label class="swatch"><input type="radio" name="accent" value="' + c[0] + '"' + (b.accent === c[0] ? ' checked' : '') + '><span class="dot" style="background:' + c[2] + '"></span><span>' + c[1] + '</span></label>';
      }).join('') + '</div><p class="ahint">All three keep button text readable against the background.</p></fieldset>' + saveBar('Save branding', '<a class="abtn abtn-quiet" href="index.html" target="affinity-site">View website</a>') + '</form>';
    if (tab === 'links') body = '<form data-form="links" class="aform">' + fld('Instagram', 'instagram', b.instagram, { type: 'url', placeholder: 'https://' }) + fld('Facebook', 'facebook', b.facebook, { type: 'url', placeholder: 'https://' }) +
      '<p class="ahint">The appointment platform link lives under <a href="#website/booking">Website content, Appointment link</a>.</p>' + saveBar('Save links') + '</form>';
    if (tab === 'navigation') body = '<form data-form="navigation" class="aform"><p class="ahint">Rename, reorder or hide the links in the website menu. The Request a Consultation button always stays.</p><ul class="rows manage navrows">' + s.nav.map(function (n, i) {
      var id = 'i' + (++seq);
      return '<li data-nav="' + n.id + '">' + moveBtns('nav', n.id, i, s.nav.length) + '<div class="grow"><label class="sr" for="' + id + '">Menu label for ' + esc(PAGE_NAMES[n.id] || n.label) + '</label><input id="' + id + '" type="text" name="label_' + n.id + '" value="' + esc(n.label) + '"></div><label class="acheck"><input type="checkbox" name="show_' + n.id + '"' + (n.show ? ' checked' : '') + '><span>Show</span></label></li>';
    }).join('') + '</ul>' + saveBar('Save navigation', '<a class="abtn abtn-quiet" href="index.html" target="affinity-site">View website</a>') + '</form>';
    if (tab === 'pages') body = '<form data-form="pages" class="aform"><p class="ahint">The title shows in the browser tab and in search results. The description is the short summary under it.</p>' + Object.keys(PAGE_NAMES).map(function (k) {
      return '<fieldset class="afield metaset"><legend>' + esc(PAGE_NAMES[k]) + '</legend>' + fld('Page title', 't_' + k, s.meta[k].title) + fld('Description', 'd_' + k, s.meta[k].description, { type: 'textarea', rows: 2 }) + '</fieldset>';
    }).join('') + saveBar('Save page titles') + '</form>';
    if (tab === 'demo') body = '<div class="aform"><h2>About this demonstration</h2><p>This dashboard and the website share one set of sample data, saved in this browser only. Open the website in another tab and it updates as you save here.</p>' +
      '<p>There is no sign-in because nothing here is real. A live version would add:</p><ul class="plainlist"><li>Sign-in with strong authentication, and access limited to the practice.</li><li>Secure storage and transmission for anything a visitor submits.</li><li>Vendor agreements appropriate to healthcare inquiries.</li><li>Notifications when a request arrives.</li><li>A privacy and security review of the whole setup before it handles real requests.</li></ul>' +
      '<p><button type="button" class="abtn abtn-danger" data-act="reset">Reset demo data</button></p><p class="ahint">Resetting returns the website and every sample record to the starting point.</p></div>';
    return head('Settings', 'Details used across the whole website.') + tabs('settings', T, tab) + '<section class="card">' + body + '</section>';
  };

  /* ---------- shell ---------- */
  function render() {
    seq = 0; var s = S(), newCount = s.inquiries.filter(function (x) { return x.status === 'New Request'; }).length;
    var y = window.scrollY, focusId = document.activeElement && document.activeElement.id;
    root.innerHTML = '<div class="demo-top" role="note"><strong>Demonstration dashboard.</strong> Every record is fictional sample data stored only in this browser. Not connected to Affinity Therapy.</div>' +
      '<div class="ashell"><aside class="aside' + (ui.menu ? ' open' : '') + '"><div class="aside-top"><a class="abrand" href="#overview"><span class="abrand-name">' + esc(s.business.name) + '</span><span class="abrand-sub">Practice dashboard</span></a>' +
      '<button type="button" class="amenu-btn" data-act="menu" aria-expanded="' + ui.menu + '" aria-controls="admin-nav">' + (ui.menu ? 'Close' : 'Menu') + '</button></div>' +
      '<nav id="admin-nav" aria-label="Dashboard"><ul>' + VIEWS.map(function (v) {
        return '<li><a href="#' + v[0] + '"' + (ui.view === v[0] ? ' aria-current="page"' : '') + '>' + v[1] + (v[0] === 'requests' && newCount ? ' <span class="badge">' + newCount + '<span class="sr"> new</span></span>' : '') + '</a></li>';
      }).join('') + '</ul><a class="abtn abtn-quiet site-link" href="index.html" target="affinity-site">View website</a></nav></aside>' +
      '<main id="admin-main" tabindex="-1">' + (ui.stale ? '<p class="callout" role="status">This page changed in another tab. <button type="button" class="link-btn" data-act="refresh">Show the latest</button></p>' : '') + V[ui.view](s) + '</main></div>' +
      '<div id="toast" class="toast" role="status" aria-live="polite"></div>';
    document.title = (VIEWS.filter(function (v) { return v[0] === ui.view; })[0] || VIEWS[0])[1] + ' | Practice Dashboard (Demonstration)';
    window.scrollTo(0, y);
    if (focusId) { var f = document.getElementById(focusId); if (f) try { f.focus({ preventScroll: true }); } catch (e) { /* focus is best effort */ } }
  }

  function move(list, id, dir) { var i = list.findIndex(function (x) { return x.id === id; }), j = i + dir; if (i < 0 || j < 0 || j >= list.length) return; var t = list[i]; list[i] = list[j]; list[j] = t; }
  var SAMPLE = [['Calla Whitlock', 'Phone call', '850-555-0109'], ['Emmett Sorrell', 'Email', 'emmett.sorrell@example.com'], ['Lucinda Prew', 'Text message', '850-555-0153'], ['Anders Bellweather', 'Phone call', '850-555-0191']];

  /* ---------- actions ---------- */
  root.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el || el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type !== 'button')) return;
    var act = el.dataset.act, id = el.dataset.id, s = S();
    if (act === 'menu') { ui.menu = !ui.menu; render(); return; }
    if (act === 'refresh') { ui.stale = false; render(); return; }
    if (act === 'req-filter') { ui.reqFilter = el.dataset.v; render(); focusPressed(); return; }
    if (act === 'res-filter') { ui.resFilter = el.dataset.v; render(); focusPressed(); return; }
    if (act === 'req-sample') { var p = SAMPLE[Math.floor(Math.random() * SAMPLE.length)]; save(function (st) { st.inquiries.unshift({ id: AT.uid('q'), name: p[0], method: p[1], contact: p[2], voicemail: p[1] === 'Phone call', times: ['Weekday afternoons'], format: 'No preference', received: AT.today(), status: 'New Request', followUp: '' }); }, 'Sample request added for ' + p[0], 'Sample request added.'); return; }
    if (act === 'req-remove') { var q = byId(s.inquiries, id); if (q && confirm('Remove the sample request from ' + q.name + '?')) save(function (st) { st.inquiries = st.inquiries.filter(function (x) { return x.id !== id; }); }, 'Request from ' + q.name + ' removed', 'Request removed.'); return; }
    if (act === 'headline') { var inp = el.closest('form').querySelector('[name=headline]'); inp.value = el.dataset.v; inp.focus(); return; }
    if (act === 'rep-add') { var box = el.closest('.repeater'), tpl = box.querySelector('template'); el.insertAdjacentHTML('beforebegin', tpl.innerHTML.replace(/id="i(\d+)"/g, function (m, n) { return 'id="r' + Date.now() + n + '"'; }).replace(/for="i(\d+)"/g, function (m, n) { return 'for="r' + Date.now() + n + '"'; })); var rows = box.querySelectorAll('.rep-row'); rows[rows.length - 1].querySelector('input,textarea').focus(); return; }
    if (act === 'rep-remove') { var bx = el.closest('.repeater'); el.closest('.rep-row').remove(); bx.querySelector('[data-act=rep-add]').focus(); return; }
    if (act === 'move') {
      var kind = el.dataset.kind, dir = +el.dataset.dir;
      if (kind === 'nav') { var form = el.closest('form'); if (form) applyNavForm(form); }
      save(function (st) { move(st[kind], id, dir); }, kind === 'nav' ? 'Menu order changed' : kind === 'services' ? 'Service order changed' : 'Question order changed', 'Order updated.');
      var again = root.querySelector('[data-act=move][data-id="' + id + '"][data-dir="' + dir + '"]'); if (again && !again.disabled) again.focus(); else { var other = root.querySelector('[data-act=move][data-id="' + id + '"]:not([disabled])'); if (other) other.focus(); }
      return;
    }
    if (act === 'svc-toggle') { var sv = byId(s.services, id); save(function (st) { var x = byId(st.services, id); x.visible = !x.visible; }, sv.name + (sv.visible ? ' hidden from the website' : ' shown on the website'), sv.visible ? 'Hidden from the website.' : 'Showing on the website.', ['services.html', 'View services']); return; }
    if (act === 'svc-discard') { save(function (st) { delete byId(st.services, id).draft; }, 'Draft discarded', 'Draft discarded.'); return; }
    if (act === 'svc-delete') { var d = byId(s.services, id); if (d && confirm('Delete ' + d.name + '? This cannot be undone.')) { AT.update(function (st) { st.services = st.services.filter(function (x) { return x.id !== id; }); }, d.name + ' deleted'); go('services'); toast('Service deleted.'); } return; }
    if (act === 'faq-delete') { if (confirm('Delete this question?')) { AT.update(function (st) { st.faqs = st.faqs.filter(function (x) { return x.id !== id; }); }, 'Question deleted'); go('faqs'); toast('Question deleted.'); } return; }
    if (act === 'ann-toggle') { var a = byId(s.announcements, id); save(function (st) { var x = byId(st.announcements, id); x.published = !x.published; }, 'Announcement “' + a.title + '” ' + (a.published ? 'unpublished' : 'published'), a.published ? 'Unpublished.' : 'Published. Status: ' + AT.annStatus(Object.assign({}, a, { published: true })) + '.', ['index.html', 'View website']); return; }
    if (act === 'ann-delete') { if (confirm('Delete this announcement?')) { AT.update(function (st) { st.announcements = st.announcements.filter(function (x) { return x.id !== id; }); }, 'Announcement deleted'); go('announcements'); toast('Announcement deleted.'); } return; }
    if (act === 'res-status') { var r = byId(s.resources, id), v = el.dataset.v; save(function (st) { var x = byId(st.resources, id); x.status = v; if (v === 'published' && (!x.date || x.date > AT.today())) x.date = AT.today(); }, '“' + r.title + '” ' + (v === 'published' ? 'published' : v === 'archived' ? 'archived' : 'restored as a draft'), v === 'published' ? 'Published.' : v === 'archived' ? 'Archived. It is off the website.' : 'Restored as a draft.', v === 'published' ? ['resources.html', 'View resources'] : null); return; }
    if (act === 'res-delete') { if (confirm('Delete this resource? Archiving keeps a copy instead.')) { AT.update(function (st) { st.resources = st.resources.filter(function (x) { return x.id !== id; }); }, 'Resource deleted'); go('resources'); toast('Resource deleted.'); } return; }
    if (act === 'reset') { if (confirm('Reset the website and all sample records to the starting point?')) { AT.reset(); render(); toast('Demo data reset.'); } return; }
  });
  function focusPressed() { var b = root.querySelector('.fchip[aria-pressed=true]'); if (b) b.focus(); }

  root.addEventListener('change', function (e) {
    var el = e.target, act = el.dataset.act, id = el.dataset.id;
    if (act === 'req-status') { var v = el.value, q = byId(S().inquiries, id); save(function (st) { byId(st.inquiries, id).status = v; }, q.name + ' moved to ' + v, 'Status updated to ' + v + '.'); var again = document.getElementById('st-' + id); if (again) again.focus(); return; }
    if (act === 'req-follow') { var d = el.value, r = byId(S().inquiries, id); save(function (st) { byId(st.inquiries, id).followUp = d; }, 'Follow-up reminder ' + (d ? 'set for ' + r.name : 'cleared for ' + r.name), d ? 'Reminder set for ' + AT.nice(d, true) + '.' : 'Reminder cleared.'); return; }
    if (act === 'check') { AT.update(function (st) { byId(st.checklist, id).done = el.checked; }); render(); var c = root.querySelector('[data-act=check][data-id="' + id + '"]'); if (c) c.focus(); return; }
    if (el.dataset.upload) { upload(el); return; }
    if (el.name === 'type' && el.form && el.form.dataset.form === 'announcement') { var t = el.form.elements.title; if (!t.value.trim() || ANN_TYPES.indexOf(t.value.trim()) > -1) t.value = el.value === 'Other notice' ? '' : el.value; }
  });
  root.addEventListener('input', function (e) {
    if (e.target.id === 'req-search') { ui.reqSearch = e.target.value; var pos = e.target.selectionStart; render(); var n = document.getElementById('req-search'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (err) { /* not supported for search inputs everywhere */ } }
  });

  function upload(input) {
    var file = input.files && input.files[0]; if (!file) return;
    if (!/^image\//.test(file.type)) { toast('Choose a JPEG, PNG or WebP photo.'); return; }
    var name = input.dataset.upload, reader = new FileReader();
    reader.onload = function () {
      var im = new Image();
      im.onload = function () {
        var max = 1400, k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        var m = { id: AT.uid('m'), name: file.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 40) || 'Uploaded photo', src: c.toDataURL('image/jpeg', 0.8) };
        if (!AT.update(function (st) { st.media.push(m); })) { toast('That photo is too large to keep in the demo. Try a smaller one.'); return; }
        var box = root.querySelector('[data-picker="' + name + '"] .thumbs');
        if (box) { box.insertAdjacentHTML('beforeend', thumb(name, m.id, [m.id, m.name, m.src])); box.lastElementChild.querySelector('input').focus(); }
        toast('Photo added. Save to use it on the website.');
      };
      im.onerror = function () { toast('That file could not be read as a photo.'); };
      im.src = reader.result;
    };
    reader.readAsDataURL(file); input.value = '';
  }
  function applyNavForm(form) {
    var v = vals(form);
    AT.update(function (st) { st.nav.forEach(function (n) { if (v['label_' + n.id]) n.label = v['label_' + n.id]; n.show = !!v['show_' + n.id]; }); });
  }

  root.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-form]'); if (!form) return; e.preventDefault();
    if (!form.reportValidity()) return;
    var kind = form.dataset.form, id = form.dataset.id, v = vals(form), mode = (e.submitter && e.submitter.dataset.mode) || 'publish';
    if (kind === 'home') return save(function (st) { ['headline', 'intro', 'heroImage', 'quote', 'quoteBy', 'closing'].forEach(function (k) { if (v[k] != null) st.home[k] = v[k]; }); }, 'Homepage updated', 'Homepage saved.', ['index.html', 'View homepage']);
    if (kind === 'about') return save(function (st) { Object.keys(v).forEach(function (k) { st.about[k] = v[k]; }); }, 'About Tricia updated', 'About page saved.', ['about.html', 'View About page']);
    if (kind === 'approach') return save(function (st) {
      ['intro', 'statement', 'quote', 'quoteBy', 'motto'].forEach(function (k) { st.approach[k] = v[k]; });
      st.approach.methods = AT.lines(v.methods).map(function (l) { var p = l.split('|').map(function (x) { return x.trim(); }); return { name: p[0], link: p[1] || '', by: p[2] || '' }; });
    }, 'Therapeutic approach updated', 'Approach saved.', ['approach.html', 'View My Approach']);
    if (kind === 'contact') return save(function (st) { Object.keys(v).forEach(function (k) { st.business[k] = v[k]; }); }, 'Hours and contact information updated', 'Saved. Contact details are updated on every page.', ['contact.html', 'View Contact page']);
    if (kind === 'insurance') return save(function (st) { st.insurance = { plans: v.plans, note: v.note, payment: v.payment }; }, 'Insurance and payment information updated', 'Insurance and payment saved.', ['services.html#insurance', 'View on the website']);
    if (kind === 'availability') return save(function (st) { st.availability = { inPerson: v.inPerson, telehealth: v.telehealth, note: v.note }; }, 'Availability updated', 'Availability saved.', ['consultation.html', 'View request form']);
    if (kind === 'booking') {
      if (v.bookingOn && !AT.safeUrl(v.bookingUrl)) { toast('Enter the full booking link, starting with https://'); return; }
      return save(function (st) { st.business.bookingOn = v.bookingOn; st.business.bookingUrl = v.bookingUrl; st.business.bookingLabel = v.bookingLabel || 'Book online'; }, 'Appointment link updated', 'Appointment link saved.', ['contact.html', 'View Contact page']);
    }
    if (kind === 'service') {
      var data = { name: v.sname, summary: v.summary, body: v.body, who: v.who, approach: v.approach, image: v.image, faqs: readRep(form, 'faq') };
      if (id === 'new') { var nid = AT.uid('s'); AT.update(function (st) { st.services.push(Object.assign({ id: nid, slug: uniqueSlug(st.services, AT.slugify(v.sname)), visible: v.visible }, data)); }, v.sname + ' added to services'); go('services'); toast('Service published.', ['services.html', 'View services']); return; }
      var slug = byId(S().services, id).slug;
      if (mode === 'draft' || mode === 'preview') {
        AT.update(function (st) { var x = byId(st.services, id); x.draft = data; x.visible = v.visible; }, 'Draft saved for ' + v.sname);
        render(); toast('Draft saved. Visitors still see the published version.');
        if (mode === 'preview') window.open('service.html?s=' + encodeURIComponent(slug) + '&preview=1', 'affinity-site');
        return;
      }
      return save(function (st) { var x = byId(st.services, id); Object.assign(x, data); x.visible = v.visible; delete x.draft; }, v.sname + ' updated', 'Published.', ['service.html?s=' + encodeURIComponent(slug), 'View service page']);
    }
    if (kind === 'faq') {
      var fq = { q: v.q, a: v.a, cat: v.cat || 'General', visible: v.visible, home: v.home, review: v.review };
      AT.update(function (st) { if (id === 'new') st.faqs.push(Object.assign({ id: AT.uid('f') }, fq)); else Object.assign(byId(st.faqs, id), fq); }, 'Question “' + v.q + '” ' + (id === 'new' ? 'added' : 'updated'));
      go('faqs'); toast('Question saved.', ['faq.html', 'View FAQ']); return;
    }
    if (kind === 'announcement') {
      var err = document.getElementById('ann-err');
      if (v.start && v.end && v.end < v.start) { err.textContent = 'The expiration date is before the publication date. Choose a later expiration date.'; err.hidden = false; form.elements.end.focus(); return; }
      var an = { type: v.type, title: v.title, body: v.body, start: v.start, end: v.end, published: v.published };
      AT.update(function (st) { if (id === 'new') st.announcements.unshift(Object.assign({ id: AT.uid('a') }, an)); else Object.assign(byId(st.announcements, id), an); }, 'Announcement “' + v.title + '” saved');
      go('announcements'); toast('Announcement saved. Status: ' + AT.annStatus(an) + '.', ['index.html', 'View website']); return;
    }
    if (kind === 'resource') {
      var res = { title: v.title, kind: v.kind, category: v.category, image: v.image, body: v.body, links: readRep(form, 'link'), status: v.status, date: v.date, author: v.author };
      AT.update(function (st) { if (id === 'new') st.resources.unshift(Object.assign({ id: AT.uid('r'), slug: uniqueSlug(st.resources, AT.slugify(v.title)), source: '' }, res)); else Object.assign(byId(st.resources, id), res); }, 'Resource “' + v.title + '” saved as ' + v.status);
      go('resources'); toast(v.status === 'published' ? (v.date > AT.today() ? 'Saved. Scheduled for ' + AT.nice(v.date, true) + '.' : 'Saved and published.') : v.status === 'archived' ? 'Saved and archived.' : 'Saved as a draft.', v.status === 'published' ? ['resources.html', 'View resources'] : null); return;
    }
    if (kind === 'business') return save(function (st) { st.business.name = v.bname;['practitioner', 'credential', 'title', 'licenseState', 'license', 'npi', 'licenseUrl', 'licenseNote'].forEach(function (k) { st.business[k] = v[k]; }); }, 'Business information updated', 'Saved. The name and license are updated on every page.', ['index.html', 'View website']);
    if (kind === 'branding') return save(function (st) { st.business.tagline = v.tagline; st.business.accent = v.accent || 'olive'; }, 'Branding updated', 'Branding saved.', ['index.html', 'View website']);
    if (kind === 'links') return save(function (st) { st.business.instagram = v.instagram; st.business.facebook = v.facebook; }, 'Social links updated', 'Links saved.');
    if (kind === 'navigation') { applyNavForm(form); return save(function () { }, 'Website menu updated', 'Menu saved.', ['index.html', 'View website']); }
    if (kind === 'pages') return save(function (st) { Object.keys(PAGE_NAMES).forEach(function (k) { st.meta[k] = { title: v['t_' + k], description: v['d_' + k] }; }); }, 'Page titles updated', 'Page titles saved.');
  });
  function uniqueSlug(list, slug) { var s = slug, n = 2; while (list.some(function (x) { return x.slug === s; })) s = slug + '-' + (n++); return s; }

  window.addEventListener('hashchange', function () { readHash(); ui.menu = false; ui.stale = false; render(); window.scrollTo(0, 0); var t = document.getElementById('view-title'); if (t) t.focus({ preventScroll: true }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ui.menu) { ui.menu = false; render(); var b = root.querySelector('.amenu-btn'); if (b) b.focus(); } });
  AT.onChange(function (st, external) {
    if (!external) return;
    // another tab changed the data: refresh list views, but never wipe a form that is being filled in
    if (root.querySelector('form[data-form]')) { ui.stale = true; var m = document.getElementById('admin-main'); if (m && !m.querySelector('.callout[role=status]')) m.insertAdjacentHTML('afterbegin', '<p class="callout" role="status">This page changed in another tab. <button type="button" class="link-btn" data-act="refresh">Show the latest</button></p>'); return; }
    render(); toast('Updated from another tab.');
  });

  document.documentElement.dataset.accent = 'olive';
  readHash(); render();
})();
