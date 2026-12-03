/* RSR agency admin demo. All data is local to this browser (see ../js/data.js). */
(function () {
  var R = window.RSR, S = R.get(), E = R.esc, BASE = '../';
  var view = document.getElementById('view'), dlg = document.querySelector('[data-dlg]'), toastEl = document.querySelector('[data-toast]');
  var side = document.querySelector('[data-side]'), navToggle = document.querySelector('[data-nav-toggle]');
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  var toastT;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600); }
  function commit(msg) {
    if (R.save()) toast(msg);
    else toast('Could not save. This browser’s storage is full or blocked.');
  }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function head(t, p, act) { return '<div class="vh"><div><h1>' + t + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + (act || '') + '</div>'; }
  var DESK = { athlete: 'Athletes', brand: 'Brands', media: 'Media', general: 'General business' };
  var Q_STATUS = ['New', 'In progress', 'Replied', 'Closed'];
  var O_STATUS = ['New', 'In discussion', 'Proposal sent', 'Confirmed', 'Completed'];
  var KINDS = ['Signing', 'Contract', 'Interview', 'Agency', 'Video'];
  var O_KINDS = ['Social campaign', 'Brand ambassador', 'Appearance', 'Autograph signing', 'Product collaboration', 'Other'];
  function money(n) { return '$' + Number(n || 0).toLocaleString('en-US'); }
  function imgOptions(cur) {
    return R.library.map(function (l) { return '<option value="' + l[0] + '"' + (cur === l[0] ? ' selected' : '') + '>' + E(l[1]) + '</option>'; }).join('') +
      S.media.map(function (m) { return '<option value="u:' + m.id + '"' + (cur === 'u:' + m.id ? ' selected' : '') + '>Upload: ' + E(m.name) + '</option>'; }).join('');
  }
  function opts(list, cur) { return list.map(function (o) { return '<option' + (o === cur ? ' selected' : '') + '>' + E(o) + '</option>'; }).join(''); }
  function sw(on, attr, label) { return '<button class="sw" type="button" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" ' + attr + '><i></i><span>' + label + '</span></button>'; }

  /* ---------- dialog helper ---------- */
  function openDlg(title, inner, onSubmit) {
    dlg.innerHTML = '<form class="dlg__in" method="dialog" novalidate><h2>' + title + '</h2>' + inner + '</form>';
    var f = $('form', dlg);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!onSubmit) { dlg.close(); return; }
      var bad = $$('[required]', f).filter(function (i) { return !i.value.trim(); })[0];
      if (bad) { bad.focus(); toast('Fill in "' + (bad.closest('.fld').querySelector('label').textContent) + '" to save.'); return; }
      var d = {}; new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
      onSubmit(d); dlg.close();
    });
    $$('[data-cancel]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
    dlg.showModal();
  }
  function fld(label, name, val, o) {
    o = o || {};
    var id = 'd-' + name, cls = 'fld' + (o.full ? ' fld--full' : '');
    var ctl = o.type === 'textarea' ? '<textarea id="' + id + '" name="' + name + '"' + (o.req ? ' required' : '') + '>' + E(val) + '</textarea>'
      : o.select ? '<select id="' + id + '" name="' + name + '">' + o.select + '</select>'
      : '<input id="' + id + '" name="' + name + '" type="' + (o.type || 'text') + '" value="' + E(val) + '"' + (o.req ? ' required' : '') + '>';
    return '<div class="' + cls + '"><label for="' + id + '">' + label + '</label>' + ctl + (o.help ? '<small>' + o.help + '</small>' : '') + '</div>';
  }
  var FOOT = function (save) { return '<div class="frm__foot"><button class="b b--line" type="button" data-cancel>Cancel</button><button class="b" type="submit">' + save + '</button></div>'; };

  /* ---------- views ---------- */
  var V = {};

  V.overview = function () {
    var visits = [412, 388, 455, 520, 498, 610, 742, 690, 655, 701, 830, 795, 912, 868];
    var total = visits.reduce(function (a, b) { return a + b; }, 0), max = Math.max.apply(null, visits);
    var pub = S.athletes.filter(function (a) { return a.published; }).length;
    var newQ = S.inquiries.filter(function (q) { return q.status === 'New'; }).length;
    var openNil = S.nil.filter(function (o) { return o.status !== 'Completed'; });
    var pages = [['Home', 3120], ['Athletes', 1894], ['Football', 1466], ['Marketing & NIL', 1102], ['Drew Rosenhaus', 786], ['Contact', 608]];
    view.innerHTML = head('Overview', 'What is happening on the website. Counts of profiles, stories and inquiries are live from this demo; traffic numbers are sample data.') +
      '<div class="grid g4">' +
      '<div class="card stat"><b>' + pub + '</b><span>Published athlete profiles (' + (S.athletes.length - pub) + ' hidden)</span></div>' +
      '<div class="card stat"><b>' + newQ + '</b><span>New inquiries waiting</span></div>' +
      '<div class="card stat"><b>' + openNil.length + '</b><span>Open NIL opportunities, ' + money(openNil.reduce(function (a, o) { return a + Number(o.value || 0); }, 0)) + ' proposed</span></div>' +
      '<div class="card stat"><b>' + S.news.filter(function (n) { return n.published; }).length + '</b><span>Published stories</span></div></div>' +
      '<div class="grid g2" style="margin-top:14px">' +
      '<div class="card"><h2 class="sub">Website visits, last 14 days <span class="pill pill--demo">Sample data</span></h2><p class="stat"><b>' + total.toLocaleString('en-US') + '</b></p>' +
      '<div class="bars" role="img" aria-label="Bar chart of sample daily visits rising from about 400 to about 900">' + visits.map(function (v) { return '<div style="height:' + Math.round(v / max * 100) + '%" title="' + v + ' visits"></div>'; }).join('') + '</div><div class="axis"><span>14 days ago</span><span>Yesterday</span></div></div>' +
      '<div class="card"><h2 class="sub">Most viewed pages <span class="pill pill--demo">Sample data</span></h2><table class="tbl" style="border:0"><tbody>' + pages.map(function (p) { return '<tr><td class="strong">' + p[0] + '</td><td style="text-align:right">' + p[1].toLocaleString('en-US') + ' views</td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="card" style="margin-top:14px"><h2 class="sub">Latest inquiries</h2>' + inquiryTable(S.inquiries.slice(0, 4)) + '<p style="margin-top:12px"><a class="b b--line b--sm" href="#inquiries">All contact submissions</a></p></div>';
  };

  /* athletes */
  V.athletes = function () {
    view.innerHTML = head('Athletes', 'Add, edit, publish or hide profiles. Changes show on the website as soon as you reload it. Every profile here is a sample.', '<button class="b" type="button" data-add-ath>Add athlete</button>') +
      '<div class="tblwrap"><table class="tbl"><thead><tr><th></th><th>Name</th><th>Division</th><th>Position</th><th>On the website</th><th></th></tr></thead><tbody>' +
      S.athletes.map(function (a) {
        return '<tr><td><img src="' + E(R.img(a.img, BASE, true)) + '" alt=""></td><td class="strong">' + E(a.name) + '<div class="sm">' + E(a.level) + '</div></td><td>' + E(R.sports[a.sport]) + '</td><td>' + E(a.position) + '</td>' +
          '<td>' + sw(a.published, 'data-pub-ath="' + a.id + '" aria-label="Published: ' + E(a.name) + '"', a.published ? 'Published' : 'Hidden') + '</td>' +
          '<td class="act">' + (a.published ? '<a class="b b--line b--sm" target="_blank" rel="noopener" href="../athletes/profile/?a=' + a.id + '">View</a>' : '') + '<button class="b b--sm" type="button" data-edit-ath="' + a.id + '">Edit</button><button class="b b--danger b--sm" type="button" data-del-ath="' + a.id + '">Delete</button></td></tr>';
      }).join('') + '</tbody></table></div>' + (S.athletes.length ? '' : '<p class="hint">No profiles yet. Add the first one.</p>');
  };
  function editAthlete(id) {
    var a = id ? byId(S.athletes, id) : { name: '', sport: 'football', position: '', level: 'Professional', img: 'cleats', pos: '50% 40%', bio: '', career: [], clips: [], social: [], published: true };
    openDlg(id ? 'Edit athlete' : 'Add athlete',
      '<div class="frm">' + fld('Name', 'name', a.name, { req: true }) +
      fld('Division', 'sport', '', { select: Object.keys(R.sports).map(function (k) { return '<option value="' + k + '"' + (k === a.sport ? ' selected' : '') + '>' + R.sports[k] + '</option>'; }).join('') }) +
      fld('Position or role', 'position', a.position, { req: true }) +
      fld('Level', 'level', '', { select: opts(['Professional', 'Draft prospect', 'College (NIL)', 'Collegiate'], a.level) }) +
      fld('Photo', 'img', '', { select: imgOptions(a.img), help: 'Add your own photos in the Media library.' }) +
      fld('Photo focus', 'pos', '', { select: [['50% 20%', 'Top'], ['50% 40%', 'Upper middle'], ['50% 50%', 'Center'], ['20% 40%', 'Left'], ['78% 40%', 'Right']].concat(a.pos && ['50% 20%', '50% 40%', '50% 50%', '20% 40%', '78% 40%'].indexOf(a.pos) < 0 ? [[a.pos, 'Current crop']] : []).map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === a.pos ? ' selected' : '') + '>' + p[1] + '</option>'; }).join(''), help: 'Which part of the photo stays in frame.' }) +
      fld('Biography', 'bio', a.bio, { type: 'textarea', full: true }) +
      fld('Career timeline', 'career', (a.career || []).map(function (c) { return c[0] + ' | ' + c[1]; }).join('\n'), { type: 'textarea', full: true, help: 'One entry per line, written as: Year | What happened' }) +
      fld('Highlight videos', 'clips', (a.clips || []).join('\n'), { type: 'textarea', help: 'One title per line.' }) +
      fld('Social accounts', 'social', (a.social || []).join('\n'), { type: 'textarea', help: 'One per line, for example: Instagram' }) +
      FOOT(id ? 'Save changes' : 'Add athlete') + '</div>',
      function (d) {
        var lines = function (s) { return s.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
        a.name = d.name; a.sport = d.sport; a.position = d.position; a.level = d.level; a.img = d.img; a.pos = d.pos; a.bio = d.bio;
        a.career = lines(d.career).map(function (l) { var p = l.split('|'); return [p[0].trim(), p.slice(1).join('|').trim() || '']; });
        a.clips = lines(d.clips); a.social = lines(d.social);
        if (!id) { a.id = R.uid('a'); S.athletes.unshift(a); }
        commit(id ? 'Changes saved' : 'Athlete added'); V.athletes();
      });
  }

  /* website content */
  V.content = function () {
    var s = S.site;
    view.innerHTML = head('Website content', 'Edit the words on the homepage. Save, then reload the website to see them.') +
      '<div class="card"><div class="preview" aria-hidden="true"><b data-pv="heroLine1">' + E(s.heroLine1) + '</b><b data-pv="heroLine2">' + E(s.heroLine2) + '</b><i data-pv="heroMotto">' + E(s.heroMotto) + '</i></div>' +
      '<form class="frm" data-content novalidate>' +
      fld('Hero headline, line 1', 'heroLine1', s.heroLine1, { req: true }) + fld('Hero headline, line 2', 'heroLine2', s.heroLine2) +
      fld('Line under the headline', 'heroMotto', s.heroMotto, { full: true }) +
      fld('Announcement bar', 'announcement', s.announcement, { full: true, help: 'Optional. Shows in a red bar at the top of every page. Leave empty to hide it.' }) +
      fld('Marketing & NIL headline', 'nilHeadline', s.nilHeadline, { full: true }) +
      fld('Marketing & NIL paragraph', 'nilBody', s.nilBody, { type: 'textarea', full: true }) +
      '<div class="frm__foot"><a class="b b--line" href="../" target="_blank" rel="noopener">Open the homepage</a><button class="b" type="submit">Save content</button></div></form></div>';
    var f = $('[data-content]');
    f.addEventListener('input', function (e) { var p = $('[data-pv="' + e.target.name + '"]'); if (p) p.textContent = e.target.value; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.heroLine1.value.trim()) { f.heroLine1.focus(); toast('The headline needs at least a first line.'); return; }
      new FormData(f).forEach(function (v, k) { S.site[k] = String(v).trim(); });
      commit('Content saved');
    });
  };

  /* news */
  V.news = function () {
    var l = S.news.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    view.innerHTML = head('News', 'Write announcements and choose which ones are public. All stories in this demo are sample content.', '<button class="b" type="button" data-add-news>Write a story</button>') +
      '<div class="tblwrap"><table class="tbl"><thead><tr><th>Date</th><th>Headline</th><th>Type</th><th>On the website</th><th></th></tr></thead><tbody>' +
      l.map(function (n) {
        return '<tr><td>' + E(R.fmtDate(n.date)) + '</td><td class="strong">' + E(n.title) + '</td><td><span class="pill">' + E(n.kind) + '</span></td>' +
          '<td>' + sw(n.published, 'data-pub-news="' + n.id + '" aria-label="Published: ' + E(n.title) + '"', n.published ? 'Published' : 'Draft') + '</td>' +
          '<td class="act"><button class="b b--sm" type="button" data-edit-news="' + n.id + '">Edit</button><button class="b b--danger b--sm" type="button" data-del-news="' + n.id + '">Delete</button></td></tr>';
      }).join('') + '</tbody></table></div>';
  };
  function editNews(id) {
    var n = id ? byId(S.news, id) : { date: new Date().toISOString().slice(0, 10), kind: 'Agency', img: 'lights', title: '', summary: '', body: '', published: false };
    openDlg(id ? 'Edit story' : 'Write a story',
      '<div class="frm">' + fld('Headline', 'title', n.title, { req: true, full: true }) + fld('Date', 'date', n.date, { type: 'date', req: true }) + fld('Type', 'kind', '', { select: opts(KINDS, n.kind) }) +
      fld('Photo', 'img', '', { select: imgOptions(n.img), full: true }) + fld('Summary', 'summary', n.summary, { type: 'textarea', full: true, help: 'One or two sentences shown in story lists.' }) +
      fld('Story', 'body', n.body, { type: 'textarea', full: true, help: 'Leave a blank line between paragraphs.' }) + FOOT(id ? 'Save changes' : 'Save as draft') + '</div>',
      function (d) {
        n.title = d.title; n.date = d.date; n.kind = d.kind; n.img = d.img; n.summary = d.summary; n.body = d.body;
        if (!id) { n.id = R.uid('n'); S.news.unshift(n); }
        commit(id ? 'Changes saved' : 'Draft saved. Publish it with the switch.'); V.news();
      });
  }

  /* inquiries */
  var qFilter = 'all';
  function inquiryTable(list) {
    if (!list.length) return '<p class="hint">Nothing here yet. Send a test from the website’s contact page.</p>';
    return '<div class="tblwrap"><table class="tbl"><thead><tr><th>Received</th><th>From</th><th>Desk</th><th>Regarding</th><th>Status</th><th></th></tr></thead><tbody>' + list.map(function (q) {
      return '<tr><td>' + E(R.fmtDate(q.at)) + '</td><td class="strong">' + E(q.name) + (q.demo ? ' <span class="pill pill--demo">Demo</span>' : '') + '<div class="sm">' + E(q.org || '') + '</div></td><td>' + E(DESK[q.type] || q.type) + '</td><td>' + E(q.athlete || '') + '</td>' +
        '<td><span class="pill' + (q.status === 'New' ? ' pill--new' : '') + '">' + E(q.status) + '</span></td><td class="act"><button class="b b--sm" type="button" data-open-q="' + q.id + '">Open</button></td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  V.inquiries = function () {
    var l = S.inquiries.filter(function (q) { return qFilter === 'all' || q.type === qFilter; });
    view.innerHTML = head('Contact submissions', 'Everything sent through the website’s inquiry forms, sorted by desk. Submissions you make on the contact page appear at the top.', '<a class="b b--line" href="../contact/" target="_blank" rel="noopener">Send a test inquiry</a>') +
      '<div class="filters"><label for="qf" class="strong">Desk</label><select id="qf" data-qf><option value="all">All desks</option>' + Object.keys(DESK).map(function (k) { return '<option value="' + k + '"' + (k === qFilter ? ' selected' : '') + '>' + DESK[k] + '</option>'; }).join('') + '</select><span class="hint" style="margin:0">' + l.length + ' shown</span></div>' + inquiryTable(l);
  };
  V.sponsorship = function () {
    var l = S.inquiries.filter(function (q) { return q.type === 'brand'; });
    view.innerHTML = head('Sponsorship inquiries', 'Requests from brands, with the athlete they asked about. Turn a good one into a tracked opportunity.', '<a class="b b--line" href="../contact/?type=brand" target="_blank" rel="noopener">Send a test brand inquiry</a>') +
      (l.length ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>Received</th><th>Company</th><th>Athlete</th><th>Status</th><th></th></tr></thead><tbody>' + l.map(function (q) {
        return '<tr><td>' + E(R.fmtDate(q.at)) + '</td><td class="strong">' + E(q.org || q.name) + (q.demo ? ' <span class="pill pill--demo">Demo</span>' : '') + '<div class="sm">' + E(q.name) + ', ' + E(q.email) + '</div></td><td>' + E(q.athlete || 'Not specified') + '</td><td><span class="pill' + (q.status === 'New' ? ' pill--new' : '') + '">' + E(q.status) + '</span></td>' +
          '<td class="act"><button class="b b--line b--sm" type="button" data-open-q="' + q.id + '">Open</button><button class="b b--sm" type="button" data-track="' + q.id + '">Track as opportunity</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="hint">No brand inquiries yet.</p>');
  };
  function openInquiry(id) {
    var q = byId(S.inquiries, id);
    openDlg('Inquiry', '<dl class="kv"><dt>From</dt><dd>' + E(q.name) + '</dd><dt>Email</dt><dd>' + E(q.email) + '</dd>' + (q.phone ? '<dt>Phone</dt><dd>' + E(q.phone) + '</dd>' : '') + '<dt>Organization</dt><dd>' + E(q.org || 'Not given') + '</dd><dt>Desk</dt><dd>' + E(DESK[q.type]) + '</dd>' + (q.athlete ? '<dt>Regarding</dt><dd>' + E(q.athlete) + '</dd>' : '') + '<dt>Received</dt><dd>' + E(new Date(q.at).toLocaleString('en-US')) + '</dd></dl>' +
      '<p class="msg">' + E(q.message) + '</p><div class="frm">' + fld('Status', 'status', '', { select: opts(Q_STATUS, q.status) }) + fld('Internal note', 'note', q.note || '', {}) +
      '<div class="frm__foot"><button class="b b--danger" type="button" data-del-q>Delete</button><button class="b b--line" type="button" data-cancel>Close</button><button class="b" type="submit">Save</button></div></div>',
      function (d) { q.status = d.status; q.note = d.note; commit('Inquiry updated'); route(); });
    $('[data-del-q]', dlg).addEventListener('click', function () {
      if (!confirm('Delete this inquiry from the demo?')) return;
      S.inquiries = S.inquiries.filter(function (x) { return x.id !== id; }); dlg.close(); commit('Inquiry deleted'); route();
    });
  }

  /* NIL opportunities */
  V.nil = function () {
    view.innerHTML = head('NIL opportunities', 'Track each deal from first contact to completion. Move a card by changing its status.', '<button class="b" type="button" data-add-opp>Add opportunity</button>') +
      '<div class="board">' + O_STATUS.map(function (st) {
        var l = S.nil.filter(function (o) { return o.status === st; });
        return '<section class="col" aria-label="' + st + '"><h3><span>' + st + '</span><span>' + l.length + '</span></h3>' + l.map(function (o) {
          return '<div class="opp"><b>' + E(o.brand) + '</b><span class="sm" style="font-size:13.5px;color:#636363">' + E(o.athlete) + ' / ' + E(o.kind) + '</span><div class="strong" style="font-weight:700;margin-top:4px">' + money(o.value) + '</div>' +
            '<label class="skip" for="os-' + o.id + '">Status for ' + E(o.brand) + '</label><select id="os-' + o.id + '" data-opp-status="' + o.id + '" aria-label="Status for ' + E(o.brand) + '">' + opts(O_STATUS, o.status) + '</select>' +
            '<p style="margin-top:8px"><button class="b b--line b--sm" type="button" data-edit-opp="' + o.id + '">Details</button></p></div>';
        }).join('') + '</section>';
      }).join('') + '</div><p class="hint">All amounts are proposed budgets in sample records, not agreed fees.</p>';
  };
  function editOpp(id, seed) {
    var o = id ? byId(S.nil, id) : (seed || { athlete: '', brand: '', kind: 'Social campaign', value: 0, status: 'New', note: '' });
    openDlg(id ? 'Opportunity' : 'Add opportunity', '<div class="frm">' + fld('Brand', 'brand', o.brand, { req: true }) +
      fld('Athlete', 'athlete', '', { select: '<option value="">Not decided</option>' + S.athletes.map(function (a) { return '<option' + (a.name === o.athlete ? ' selected' : '') + '>' + E(a.name) + '</option>'; }).join('') }) +
      fld('Type', 'kind', '', { select: opts(O_KINDS, o.kind) }) + fld('Proposed budget, in dollars', 'value', o.value, { type: 'number' }) + fld('Status', 'status', '', { select: opts(O_STATUS, o.status) }) +
      fld('Internal note', 'note', o.note || '', {}) +
      '<div class="frm__foot">' + (id ? '<button class="b b--danger" type="button" data-del-opp>Delete</button>' : '') + '<button class="b b--line" type="button" data-cancel>Cancel</button><button class="b" type="submit">' + (id ? 'Save changes' : 'Add opportunity') + '</button></div></div>',
      function (d) {
        o.brand = d.brand; o.athlete = d.athlete; o.kind = d.kind; o.value = Math.max(0, parseInt(d.value, 10) || 0); o.status = d.status; o.note = d.note;
        if (!id) { o.id = R.uid('o'); S.nil.unshift(o); }
        commit(id ? 'Opportunity updated' : 'Opportunity added'); location.hash === '#nil' ? V.nil() : (location.hash = '#nil');
      });
    var del = $('[data-del-opp]', dlg);
    if (del) del.addEventListener('click', function () { if (!confirm('Delete this opportunity from the demo?')) return; S.nil = S.nil.filter(function (x) { return x.id !== id; }); dlg.close(); commit('Opportunity deleted'); V.nil(); });
  }

  /* media library */
  V.media = function () {
    view.innerHTML = head('Media library', 'Photos available to athlete profiles and stories. Uploads are resized and kept in this browser for the demo.', '<label class="b" for="up" tabindex="0" role="button">Upload a photo</label><input id="up" type="file" accept="image/*" data-upload class="skip">') +
      (S.media.length ? '<h2 class="sub">Your uploads</h2><div class="lib" style="margin-bottom:22px">' + S.media.map(function (m) { return '<figure><img src="' + m.data + '" alt=""><figcaption><span>' + E(m.name) + '</span><button class="b b--danger b--sm" type="button" data-del-media="' + m.id + '">Remove</button></figcaption></figure>'; }).join('') + '</div>' : '') +
      '<h2 class="sub">Concept photography <span class="pill pill--demo">Public-domain stock</span></h2><div class="lib">' + R.library.map(function (l) { return '<figure><img src="../img/' + l[0] + '-sm.webp" alt="" loading="lazy"><figcaption><span>' + E(l[1]) + '</span></figcaption></figure>'; }).join('') + '</div>';
  };
  function upload(file) {
    if (!file || !/^image\//.test(file.type)) { toast('Choose an image file.'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var w = Math.min(1200, im.width), h = Math.round(im.height * w / im.width), c = document.createElement('canvas');
        c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
        S.media.unshift({ id: R.uid('m'), name: file.name.replace(/\.[^.]+$/, '').slice(0, 40), data: c.toDataURL('image/jpeg', 0.8) });
        if (R.save()) toast('Photo added. Pick it in an athlete or story.'); else { S.media.shift(); toast('That photo is too large for this browser’s demo storage.'); }
        V.media();
      };
      im.onerror = function () { toast('That file could not be read as an image.'); };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ---------- events ---------- */
  view.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-track]'); if (!t) return;
    var g = function (a) { return t.getAttribute(a); };
    if (t.hasAttribute('data-add-ath')) editAthlete();
    else if (g('data-edit-ath')) editAthlete(g('data-edit-ath'));
    else if (g('data-del-ath')) { var a = byId(S.athletes, g('data-del-ath')); if (confirm('Delete the profile for ' + a.name + '?')) { S.athletes = S.athletes.filter(function (x) { return x !== a; }); commit('Profile deleted'); V.athletes(); } }
    else if (g('data-pub-ath')) { var p = byId(S.athletes, g('data-pub-ath')); p.published = !p.published; commit(p.name + (p.published ? ' is now on the website' : ' is now hidden')); V.athletes(); var again = $('[data-pub-ath="' + p.id + '"]'); if (again) again.focus(); }
    else if (t.hasAttribute('data-add-news')) editNews();
    else if (g('data-edit-news')) editNews(g('data-edit-news'));
    else if (g('data-del-news')) { var n = byId(S.news, g('data-del-news')); if (confirm('Delete this story?')) { S.news = S.news.filter(function (x) { return x !== n; }); commit('Story deleted'); V.news(); } }
    else if (g('data-pub-news')) { var s = byId(S.news, g('data-pub-news')); s.published = !s.published; commit(s.published ? 'Story published' : 'Story moved to drafts'); V.news(); var b2 = $('[data-pub-news="' + s.id + '"]'); if (b2) b2.focus(); }
    else if (g('data-open-q')) openInquiry(g('data-open-q'));
    else if (g('data-track')) { var q = byId(S.inquiries, g('data-track')); editOpp(null, { athlete: q.athlete || '', brand: q.org || q.name, kind: 'Social campaign', value: 0, status: 'New', note: 'From inquiry by ' + q.name }); }
    else if (t.hasAttribute('data-add-opp')) editOpp();
    else if (g('data-edit-opp')) editOpp(g('data-edit-opp'));
    else if (g('data-del-media')) { var id = g('data-del-media'); S.media = S.media.filter(function (m) { return m.id !== id; }); commit('Photo removed'); V.media(); }
  });
  view.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-qf')) { qFilter = t.value; V.inquiries(); $('[data-qf]').focus(); }
    else if (t.getAttribute('data-opp-status')) { var o = byId(S.nil, t.getAttribute('data-opp-status')); o.status = t.value; commit(o.brand + ' moved to ' + o.status); V.nil(); var s2 = $('[data-opp-status="' + o.id + '"]'); if (s2) s2.focus(); }
    else if (t.hasAttribute('data-upload')) upload(t.files[0]);
  });
  view.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('label[role="button"]')) { e.preventDefault(); $('#up').click(); } });
  document.querySelector('[data-reset]').addEventListener('click', function () {
    if (!confirm('Reset the demo? This removes every change, inquiry and upload saved in this browser.')) return;
    R.reset(); S = R.get(); toast('Demo data reset'); route();
  });
  navToggle.addEventListener('click', function () { var o = side.classList.toggle('is-open'); navToggle.setAttribute('aria-expanded', o ? 'true' : 'false'); });

  function route() {
    var k = (location.hash || '#overview').slice(1);
    if (!V[k]) k = 'overview';
    $$('.side__nav a').forEach(function (a) { if (a.getAttribute('href') === '#' + k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    side.classList.remove('is-open'); navToggle.setAttribute('aria-expanded', 'false');
    V[k]();
  }
  window.addEventListener('hashchange', function () { route(); view.focus(); window.scrollTo(0, 0); });
  route();
})();
