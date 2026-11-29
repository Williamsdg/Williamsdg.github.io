/* Fairview Town Crier newsroom demo. Everything lives in this browser's localStorage; nothing is sent anywhere. */
(function () {
  var KEY = 'ftc_newsroom_v1', app = document.getElementById('app'), PUB = window.FTC_PUBLISHED || [];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SEC = { community: 'Community', arts: 'Arts', outdoors: 'Outdoors', history: 'History', schools: 'Schools', business: 'Business', living: 'Living', crier: 'From the Crier' };
  var STAGE = { pitch: 'Pitch', assigned: 'Assigned', draft: 'Drafting', review: 'With editor', changes: 'Changes requested', ready: 'Ready for print', published: 'Published' };
  var POLICY = 'The Crier’s policy is to not publish articles or letters that endorse or condemn a specific business or individual. This was established because we are a community newspaper read by all and to ensure no one is offended by what they read in our paper.';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var pd = function (s) { var p = String(s).slice(0, 10).split('-'); return new Date(+p[0], p[1] - 1, +p[2]); };
  var today = function () { var d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  var nice = function (s) { if (!s) return 'No date'; var d = pd(s); return DAYS[d.getDay()].slice(0, 3) + ', ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); };
  var daysTo = function (s) { return Math.round((pd(s) - today()) / 864e5); };
  var words = function (t) { return (String(t || '').trim().match(/\S+/g) || []).length; };
  var uid = function () { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  var adPrice = function (t) { return 10 + Math.max(0, words(t) - 20) * 0.25; };

  /* the issue being planned: the first monthly issue whose copy deadline has not passed */
  function nextIssue(deadlineDay) {
    var t = today(), y = t.getFullYear(), m = t.getMonth() + 1;
    for (var i = 0; i < 3; i++) {
      var im = (m + i) % 12, iy = y + Math.floor((m + i) / 12), dl = new Date(iy, im - 1, deadlineDay);
      if (dl >= t) return { key: iy + '-' + ('0' + (im + 1)).slice(-2), label: MONTHS[im] + ' ' + iy, vol: 'Vol. ' + (iy - 1996) + ', No. ' + (im + 1), deadline: iso(dl), month: MONTHS[im], year: iy };
    }
  }

  function seed() {
    var is = nextIssue(15), dl = pd(is.deadline), before = function (n) { var d = new Date(dl); d.setDate(d.getDate() - n); return iso(d); };
    var now = new Date().toISOString(), SAMPLE = 'Sample text for the newsroom demo. In the live system this is where the writer’s story sits while it is drafted, edited and approved.\n\nEach paragraph is separated by a blank line. The word count on the right updates as the writer types.';
    var mk = function (o) { return Object.assign({ id: uid(), dek: '', body: '', notes: [], photo: null, issue: is.key, page: '', web: true, updated: now, due: is.deadline }, o); };
    return {
      v: 1, me: null, deadlineDay: 15,
      people: [
        { id: 'ed', name: 'Publisher & managing editor', role: 'admin', beat: 'Whole paper' },
        { id: 'w1', name: 'Features writer', role: 'writer', beat: 'Arts and community' },
        { id: 'w2', name: 'Outdoors columnist', role: 'writer', beat: 'Outdoors' },
        { id: 'w3', name: 'History columnist', role: 'writer', beat: 'History' },
        { id: 'w4', name: 'Schools correspondent', role: 'writer', beat: 'Schools' }
      ],
      stories: [
        mk({ title: 'Fishing column for the ' + is.month + ' issue', section: 'outdoors', writer: 'w2', stage: 'review', body: SAMPLE, dek: 'Sample summary line for the demo.', due: before(4), notes: [{ by: 'w2', text: 'Photo to follow by the weekend.', at: now }] }),
        mk({ title: 'Community events in ' + is.month, section: 'community', writer: 'w1', stage: 'draft', body: SAMPLE, due: before(2) }),
        mk({ title: 'School reminders for ' + is.month, section: 'schools', writer: 'w4', stage: 'changes', body: SAMPLE, due: before(3), notes: [{ by: 'ed', text: 'Please confirm the dates with the school office before we run this.', at: now }] }),
        mk({ title: '25 years ago in Fairview: ' + is.month + ' ' + (is.year - 25), section: 'history', writer: 'w3', stage: 'assigned', due: before(1) }),
        mk({ title: 'Classified ads (' + is.month + ' issue)', section: 'crier', writer: 'ed', stage: 'ready', body: SAMPLE, page: '22', due: is.deadline }),
        mk({ title: 'Local artist profile', section: 'arts', writer: 'w1', stage: 'pitch', dek: 'Sample pitch for the demo: a short profile and two photos for the Arts page.', issue: null, due: '' })
      ],
      events: [
        { id: uid(), title: 'Sample event: pancake breakfast fundraiser', date: before(-20), time: '8:00 am', venue: 'Sample venue', cost: 'FREE', status: 'new' },
        { id: uid(), title: 'Sample event: community center board meeting', date: before(-27), time: '6:30 pm', venue: 'Sample venue', cost: '', status: 'new' }
      ],
      ads: [
        { id: uid(), text: 'FOR SALE Oak firewood, hand split. Sample classified for the demo.', paid: true, status: 'new' },
        { id: uid(), text: 'HELP WANTED Sample classified for the demo. Part-time weekend help at a local farm stand, flexible hours, friendly customers. Call or text to arrange a time to visit in person.', paid: false, status: 'new' }
      ]
    };
  }

  var S;
  function load() { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== 1) { S = seed(); save(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { say('This browser’s storage is full, so the last change was not saved. Remove a photo and try again.'); return false; } }
  var tt; function say(m) { var t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 3600); }
  var me = function () { return S.people.filter(function (p) { return p.id === S.me; })[0]; };
  var isAdmin = function () { var m = me(); return m && m.role === 'admin'; };
  var person = function (id) { return S.people.filter(function (p) { return p.id === id; })[0] || { name: 'Unassigned', beat: '' }; };
  var story = function (id) { return S.stories.filter(function (s) { return s.id === id; })[0]; };
  var issue = function () { return nextIssue(S.deadlineDay || 15); };
  var stamp = function (st) { return '<span class="st st-' + st + '">' + STAGE[st] + '</span>'; };
  var dueTxt = function (s) { if (!s.due || s.stage === 'published' || s.stage === 'ready') return ''; var n = daysTo(s.due); return n < 0 ? '<span class="late">' + (-n) + (n === -1 ? ' day late' : ' days late') + '</span>' : 'Due ' + nice(s.due) + (n <= 7 ? ' (' + (n === 0 ? 'today' : n + (n === 1 ? ' day' : ' days')) + ')' : ''); };
  var route = function () { return (location.hash.replace(/^#\/?/, '') || 'desk').split('/'); };
  var go = function (r) { if (location.hash === '#/' + r) render(); else location.hash = '#/' + r; };

  /* ---------- views ---------- */
  function gate() {
    app.innerHTML = '<div class="gate"><div class="gate-in"><img src="../img/nameplate.png" alt="The Fairview Town Crier"><p class="sub">Newsroom</p><div class="doors">' +
      '<div class="door"><h2>Editor’s desk</h2><p>For the publisher and managing editor.</p><ul><li>See every story and where it stands</li><li>Assign stories and answer pitches</li><li>Edit, send back with notes, approve and publish</li><li>Plan the next print issue page by page</li><li>Approve event listings and classified ads</li></ul><button class="btn" data-in="ed">Open the editor’s desk</button></div>' +
      '<div class="door"><h2>Writer’s desk</h2><p>For columnists, correspondents and contributors.</p><ul><li>See your assignments and deadlines</li><li>Pitch a story idea</li><li>Write, add a photo and send it to the editor</li><li>Read the editor’s notes and revise</li></ul><label>Sign in as<select id="who">' +
      S.people.filter(function (p) { return p.role === 'writer'; }).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></label><button class="btn" data-in="writer" style="margin-top:12px">Open the writer’s desk</button></div>' +
      '</div><p class="demo-note">Demo newsroom with sample drafts. Changes are kept in this browser only. <a href="../index.html">Back to the website</a></p></div></div>';
  }

  function navItems() {
    if (isAdmin()) {
      var inbox = S.events.filter(function (e) { return e.status === 'new'; }).length + S.ads.filter(function (a) { return a.status === 'new'; }).length;
      var need = S.stories.filter(function (s) { return s.stage === 'review' || s.stage === 'pitch'; }).length;
      return [['desk', 'Desk', need], ['stories', 'Stories', 0], ['issue', 'Next issue', 0], ['inbox', 'Submissions', inbox], ['writers', 'Writers', 0]];
    }
    var ch = S.stories.filter(function (s) { return s.writer === S.me && (s.stage === 'changes' || s.stage === 'assigned'); }).length;
    return [['desk', 'My desk', ch], ['stories', 'My stories', 0], ['pitch', 'Pitch a story', 0], ['guide', 'Writer’s guide', 0]];
  }

  function shell(inner, cur) {
    var m = me(), items = navItems();
    var nb = function (cls) { return items.map(function (i) { return '<button class="' + cls + (i[0] === cur ? ' on' : '') + '" data-go="' + i[0] + '">' + i[1] + (i[2] ? '<i>' + i[2] + '</i>' : '') + '</button>'; }).join(''); };
    app.innerHTML = '<div class="shell"><aside class="side"><img src="../img/nameplate-white.png" alt="The Fairview Town Crier"><p class="who">Signed in as<b>' + esc(m.name) + '</b></p>' + nb('navb') +
      '<div class="bottom"><a href="../index.html">View the website</a><button data-act="signout">Switch desk</button><button data-act="reset">Reset the demo</button></div></aside>' +
      '<div class="main"><p class="banner">Demo newsroom with sample drafts. Changes are kept in this browser only; publishing here adds the story to the concept front page on this device.</p>' + inner +
      '<p class="mobile-more"><a href="../index.html">View the website</a><button data-act="signout">Switch desk</button><button data-act="reset">Reset the demo</button></p></div></div>' +
      '<nav class="tabbar" aria-label="Newsroom">' + items.map(function (i) { return '<button class="' + (i[0] === cur ? 'on' : '') + '" data-go="' + i[0] + '">' + i[1].replace('Pitch a story', 'Pitch').replace('Writer’s guide', 'Guide') + (i[2] ? '<i>' + i[2] + '</i>' : '') + '</button>'; }).join('') + '</nav>';
  }

  function row(s, extra) {
    var w = person(s.writer), last = s.stage === 'changes' ? s.notes.filter(function (n) { return person(n.by).role === 'admin'; }).slice(-1)[0] : null;
    return '<div class="rowi"><div><h3><button data-open="' + s.id + '">' + esc(s.title || 'Untitled story') + '</button></h3><p class="m">' + esc(SEC[s.section] || '') + ' | <b>' + esc(w.name) + '</b>' + (s.body ? ' | ' + words(s.body) + ' words' : '') + (dueTxt(s) ? ' | ' + dueTxt(s) : '') + '</p></div>' +
      '<div class="side-a">' + (extra || '') + stamp(s.stage) + '</div>' + (last ? '<p class="note">Editor: ' + esc(last.text) + '</p>' : '') + '</div>';
  }
  var rows = function (list, empty, extra) { return list.length ? '<div class="rows">' + list.map(function (s) { return row(s, extra && extra(s)); }).join('') + '</div>' : '<p class="none">' + empty + '</p>'; };
  var pubRows = function (n) { return '<div class="rows">' + PUB.slice(0, n).map(function (p) { return '<div class="rowi"><div><h3><a href="../story/' + p.slug + '.html">' + esc(p.title) + '</a></h3><p class="m">' + esc(SEC[p.section]) + (p.byline ? ' | <b>' + esc(p.byline) + '</b>' : '') + ' | ' + p.words + ' words | ' + nice(p.date) + ', ' + p.date.slice(0, 4) + '</p></div><div class="side-a">' + stamp('published') + '</div></div>'; }).join('') + '</div>'; };
  var byDue = function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; };

  function deskAdmin() {
    var is = issue(), n = daysTo(is.deadline), c = function (f) { return S.stories.filter(f).length; };
    var review = S.stories.filter(function (s) { return s.stage === 'review'; }), pitches = S.stories.filter(function (s) { return s.stage === 'pitch'; });
    var writing = S.stories.filter(function (s) { return ['assigned', 'draft', 'changes'].indexOf(s.stage) > -1; }).sort(byDue);
    var inbox = S.events.filter(function (e) { return e.status === 'new'; }).length + S.ads.filter(function (a) { return a.status === 'new'; }).length;
    shell('<div class="head"><div><h1>' + is.label + ' issue</h1><p>' + is.vol + '</p></div><div class="acts"><button class="btn" data-go="assign">Assign a story</button></div></div>' +
      '<div class="deadline"><b>' + (n === 0 ? 'Today' : n + (n === 1 ? ' day' : ' days')) + '</b><span>' + (n === 0 ? 'is the copy deadline' : 'until the copy deadline, ' + nice(is.deadline)) + '</span><button class="btn" data-go="issue">Plan the issue</button></div>' +
      '<div class="pipe">' + [['pitch', 'Pitches', c(function (s) { return s.stage === 'pitch'; })], ['writing', 'Being written', writing.length], ['review', 'With editor', review.length], ['ready', 'Ready for print', c(function (s) { return s.stage === 'ready'; })], ['published', 'On the website', PUB.length + c(function (s) { return s.stage === 'published'; })]]
        .map(function (p) { return '<button data-filter="' + p[0] + '"><b>' + p[2] + '</b><span>' + p[1] + '</span></button>'; }).join('') + '</div>' +
      '<div class="cols"><div><h2 class="sec">Waiting on you</h2>' + rows(review.concat(pitches), 'Nothing is waiting for an edit or an answer.') +
      (inbox ? '<p class="none">' + inbox + ' reader submission' + (inbox === 1 ? '' : 's') + ' to review. <button class="link" data-go="inbox">Open submissions</button></p>' : '') +
      '<h2 class="sec">Being written</h2>' + rows(writing, 'No stories are assigned right now.') + '</div>' +
      '<div><h2 class="sec">Latest on the website <button class="link" data-filter="published">All</button></h2>' + pubRows(5) + '</div></div>', 'desk');
  }

  function deskWriter() {
    var is = issue(), mine = S.stories.filter(function (s) { return s.writer === S.me; }), n = daysTo(is.deadline);
    var todo = mine.filter(function (s) { return ['changes', 'assigned', 'draft'].indexOf(s.stage) > -1; }).sort(function (a, b) { return (a.stage === 'changes' ? 0 : 1) - (b.stage === 'changes' ? 0 : 1) || byDue(a, b); });
    var wait = mine.filter(function (s) { return ['review', 'pitch', 'ready'].indexOf(s.stage) > -1; });
    shell('<div class="head"><div><h1>' + esc(me().name) + '</h1><p>' + esc(me().beat) + '</p></div><div class="acts"><button class="btn" data-act="newdraft">Start a story</button><button class="btn ghost" data-go="pitch">Pitch an idea</button></div></div>' +
      '<div class="deadline"><b>' + (n === 0 ? 'Today' : n + (n === 1 ? ' day' : ' days')) + '</b><span>' + (n === 0 ? 'is the copy deadline for the ' : 'until the copy deadline for the ') + is.label + ' issue' + (n ? ', ' + nice(is.deadline) : '') + '</span></div>' +
      '<h2 class="sec">Yours to work on</h2>' + rows(todo, 'Nothing is assigned to you. Pitch an idea or start a story.') +
      '<h2 class="sec">With the editor</h2>' + rows(wait, 'Nothing is waiting on the editor.') +
      '<h2 class="sec">Latest on the website</h2>' + pubRows(4), 'desk');
  }

  var FILTERS = [['all', 'All'], ['pitch', 'Pitches'], ['writing', 'Being written'], ['review', 'With editor'], ['ready', 'Ready for print'], ['published', 'Published']];
  function stories(f) {
    f = f || 'all';
    var list = S.stories.filter(function (s) { return isAdmin() || s.writer === S.me; }).filter(function (s) {
      return f === 'all' || (f === 'writing' ? ['assigned', 'draft', 'changes'].indexOf(s.stage) > -1 : s.stage === f);
    }).sort(function (a, b) { return a.updated < b.updated ? 1 : -1; });
    var showPub = isAdmin() && (f === 'all' || f === 'published');
    shell('<div class="head"><div><h1>' + (isAdmin() ? 'Stories' : 'My stories') + '</h1></div><div class="acts">' + (isAdmin() ? '<button class="btn" data-go="assign">Assign a story</button>' : '<button class="btn" data-act="newdraft">Start a story</button>') + '</div></div>' +
      '<div class="filters">' + FILTERS.map(function (x) { return '<button class="chip' + (x[0] === f ? ' on' : '') + '" data-filter="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (list.length || !showPub ? rows(list, 'No stories here yet.') : '') + (showPub ? '<h2 class="sec">On the website now</h2>' + pubRows(60) : ''), 'stories');
  }

  function editor(id) {
    var s = story(id); if (!s) return go('desk');
    var admin = isAdmin(), mineEditable = s.writer === S.me && ['assigned', 'draft', 'changes', 'pitch'].indexOf(s.stage) > -1, can = admin || mineEditable;
    var body;
    if (can) {
      body = '<div class="f"><label for="f-title">Headline</label><textarea id="f-title" rows="2" placeholder="Headline">' + esc(s.title) + '</textarea></div>' +
        '<div class="two f"><label>Section<select id="f-section">' + Object.keys(SEC).map(function (k) { return '<option value="' + k + '"' + (k === s.section ? ' selected' : '') + '>' + SEC[k] + '</option>'; }).join('') + '</select></label>' +
        (admin ? '<label>Writer<select id="f-writer">' + S.people.map(function (p) { return '<option value="' + p.id + '"' + (p.id === s.writer ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label>' : '<label>Due<input value="' + esc(nice(s.due)) + '" disabled></label>') + '</div>' +
        (admin ? '<div class="two f"><label>Due<input type="date" id="f-due" value="' + esc(s.due || '') + '"></label><label>Runs in<select id="f-issue"><option value="' + issue().key + '"' + (s.issue ? ' selected' : '') + '>' + issue().label + ' print issue</option><option value=""' + (s.issue ? '' : ' selected') + '>Website only</option></select></label></div>' : '') +
        '<div class="f"><label for="f-dek">' + (s.stage === 'pitch' ? 'What is the story?' : 'Summary line') + '</label><textarea id="f-dek" rows="2">' + esc(s.dek) + '</textarea></div>' +
        '<div class="f"><label for="f-body">Story</label><textarea id="f-body" placeholder="Write or paste the story. Leave a blank line between paragraphs.">' + esc(s.body) + '</textarea><p class="count" id="wc"></p></div>' +
        '<div class="f"><label>Photo</label><div class="photo">' + (s.photo && s.photo.data ? '<img src="' + s.photo.data + '" alt="">' : '') + '<input type="file" id="f-photo" accept="image/*">' +
        '<div class="two"><label>Caption<input id="f-cap" value="' + esc(s.photo ? s.photo.caption : '') + '"></label><label>Photo credit<input id="f-credit" value="' + esc(s.photo ? s.photo.credit : '') + '"></label></div>' +
        (s.photo && s.photo.data ? '<button class="link" data-act="rmphoto" style="justify-self:start">Remove photo</button>' : '') + '</div></div>';
    } else {
      body = '<div class="ro"><h1>' + esc(s.title) + '</h1>' + (s.dek ? '<p class="dk">' + esc(s.dek) + '</p>' : '') + (s.photo && s.photo.data ? '<img src="' + s.photo.data + '" alt="">' : '') +
        String(s.body || '').split(/\n\s*\n/).map(function (p) { return p.trim() ? '<p>' + esc(p.trim()) + '</p>' : ''; }).join('') + '</div>';
    }
    var acts = '';
    if (admin) {
      if (s.stage === 'pitch') acts = '<button class="btn ok" data-do="assigned">Accept and assign</button><button class="btn warn" data-do="decline">Decline pitch</button>';
      else if (s.stage === 'review') acts = '<button class="btn ok" data-do="ready">Approve for print</button><button class="btn" data-do="published">Publish on the website</button><button class="btn warn" data-do="changes">Send back with notes</button>';
      else if (s.stage === 'ready') acts = '<button class="btn" data-do="published">Publish on the website</button><button class="btn ghost" data-do="changes">Send back with notes</button>';
      else if (s.stage === 'published') acts = '<a class="btn ghost" href="../desk-story.html?id=' + s.id + '">View on the website</a><button class="btn warn" data-do="ready">Take off the website</button>';
      else acts = '<button class="btn ok" data-do="ready">Approve for print</button><button class="btn" data-do="published">Publish on the website</button>';
      acts += '<button class="btn warn" data-do="delete">Delete story</button>';
    } else if (mineEditable) {
      acts = s.stage === 'pitch' ? '<button class="btn" data-do="pitchsave">Save pitch</button><button class="btn warn" data-do="delete">Withdraw pitch</button>'
        : '<label class="check"><input type="checkbox" id="f-policy">I’ve checked this story against the Crier’s content policy.</label><button class="btn ok" data-do="review">Send to the editor</button><button class="btn ghost" data-do="savedraft">Save draft</button>';
    } else if (s.stage === 'published') acts = '<a class="btn ghost" href="../desk-story.html?id=' + s.id + '">View on the website</a>';
    var status = { pitch: 'Waiting for the editor’s answer.', assigned: 'Assigned. Not started yet.', draft: 'Being written.', review: 'With the editor. The writer can’t change it until it comes back.', changes: 'Sent back to the writer with notes.', ready: 'Approved' + (s.issue ? ' for the ' + issue().label + ' print issue.' : ', website only.'), published: 'Live on the website.' }[s.stage];
    shell('<button class="back" data-go="stories">Back to stories</button><div class="editor"><div class="sheet">' + body + '</div><aside>' +
      '<div class="panel"><h2>Status</h2><p>' + stamp(s.stage) + '</p><p>' + status + '</p><dl class="kv"><dt>Writer</dt><dd>' + esc(person(s.writer).name) + '</dd><dt>Due</dt><dd>' + esc(nice(s.due)) + '</dd><dt>Words</dt><dd id="wc2">' + words(s.body) + '</dd><dt>Last saved</dt><dd id="saved">' + new Date(s.updated).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '</dd></dl></div>' +
      (acts ? '<div class="panel"><h2>Next step</h2><div class="acts">' + acts + '</div></div>' : '') +
      '<div class="panel"><h2>Notes between editor and writer</h2><ul class="notes">' + (s.notes.length ? s.notes.map(function (n) { return '<li><small>' + esc(person(n.by).name) + '</small>' + esc(n.text) + '</li>'; }).join('') : '<li>No notes yet.</li>') + '</ul>' +
      '<label for="f-note">Add a note</label><textarea id="f-note" rows="2"></textarea><button class="btn sm ghost" data-do="note" style="margin-top:8px">Add note</button></div>' +
      '<div class="panel"><h2>Content policy</h2><p style="font-size:.86rem;margin:0">' + POLICY + '</p></div></aside></div>', 'stories');
    if (can) {
      var grab = function () {
        var g = function (i) { var e = document.getElementById(i); return e ? e.value : null; };
        s.title = g('f-title'); s.section = g('f-section'); s.dek = g('f-dek'); s.body = g('f-body');
        if (admin) { s.writer = g('f-writer'); s.due = g('f-due'); s.issue = g('f-issue') || null; }
        if (g('f-cap') || g('f-credit') || s.photo) s.photo = Object.assign(s.photo || { data: '' }, { caption: g('f-cap'), credit: g('f-credit') });
        if (!admin && s.stage === 'assigned' && words(s.body)) s.stage = 'draft';
        s.updated = new Date().toISOString();
      };
      editor.grab = grab;
      var t, wc = function () { var n = words(document.getElementById('f-body').value); document.getElementById('wc').textContent = n + (n === 1 ? ' word' : ' words') + (n ? ', about ' + Math.max(1, Math.round(n / 230)) + ' min to read' : ''); document.getElementById('wc2').textContent = n; };
      wc();
      app.querySelector('.sheet').addEventListener('input', function (e) {
        if (e.target.id === 'f-photo') return; wc(); clearTimeout(t);
        t = setTimeout(function () { grab(); if (save()) document.getElementById('saved').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }, 500);
      });
      app.querySelector('.sheet').addEventListener('change', function (e) { if (e.target.tagName === 'SELECT' || e.target.type === 'date') { grab(); save(); } });
      document.getElementById('f-photo').addEventListener('change', function (e) {
        var f = e.target.files[0]; if (!f) return; var img = new Image(), url = URL.createObjectURL(f);
        img.onload = function () {
          var k = Math.min(1, 1000 / img.width), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); grab(); s.photo = Object.assign(s.photo || { caption: '', credit: '' }, { data: c.toDataURL('image/jpeg', 0.8) }); URL.revokeObjectURL(url);
          if (!save()) s.photo.data = ''; editor(id);
        };
        img.onerror = function () { say('That file could not be read as a photo. Try a JPG or PNG.'); }; img.src = url;
      });
    } else editor.grab = null;
  }

  function act(id, what) {
    var s = story(id); if (!s) return;
    if (editor.grab) editor.grab();
    var noteEl = document.getElementById('f-note'), note = noteEl ? noteEl.value.trim() : '';
    var addNote = function () { if (note) s.notes.push({ by: S.me, text: note, at: new Date().toISOString() }); };
    if (what === 'note') { if (!note) return say('Write the note first.'); addNote(); save(); say('Note added'); return editor(id); }
    if (what === 'delete' || what === 'decline') {
      if (!confirm(what === 'decline' ? 'Decline this pitch? It will be removed.' : 'Delete “' + (s.title || 'Untitled story') + '”? This can’t be undone.')) return;
      S.stories = S.stories.filter(function (x) { return x.id !== id; }); save(); say(what === 'decline' ? 'Pitch declined' : 'Story deleted'); return go('stories');
    }
    if (what === 'savedraft' || what === 'pitchsave') { save(); return say(what === 'pitchsave' ? 'Pitch saved' : 'Draft saved'); }
    if (what === 'review') {
      if (!s.title.trim() || !words(s.body)) return say('Add a headline and the story text before sending it to the editor.');
      if (!document.getElementById('f-policy').checked) return say('Tick the content policy box before sending it to the editor.');
      addNote(); s.stage = 'review'; save(); say('Sent to the editor'); return go('desk');
    }
    if (what === 'changes') { if (!note) { say('Add a note for the writer saying what to change, then send it back.'); if (noteEl) noteEl.focus(); return; } addNote(); s.stage = 'changes'; save(); say('Sent back to the writer'); return editor(id); }
    if (what === 'assigned') { addNote(); s.stage = 'assigned'; s.issue = issue().key; if (!s.due) s.due = issue().deadline; save(); say('Pitch accepted and assigned'); return editor(id); }
    if (what === 'ready') { addNote(); var was = s.stage; s.stage = 'ready'; save(); say(was === 'published' ? 'Taken off the website' : 'Approved for print'); return editor(id); }
    if (what === 'published') {
      if (!s.title.trim() || !words(s.body)) return say('A story needs a headline and text before it can be published.');
      addNote(); s.stage = 'published'; s.publishedAt = new Date().toISOString(); save(); say('Published'); return editor(id);
    }
  }

  function issueView() {
    var is = issue(), inIssue = S.stories.filter(function (s) { return s.issue === is.key && s.stage !== 'pitch'; }).sort(function (a, b) { return (+a.page || 999) - (+b.page || 999); });
    var total = inIssue.reduce(function (n, s) { return n + words(s.body); }, 0), ready = inIssue.filter(function (s) { return s.stage === 'ready' || s.stage === 'published'; }).length;
    shell('<div class="head"><div><h1>' + is.label + ' issue</h1><p>' + is.vol + ' | Copy deadline ' + nice(is.deadline) + '</p></div><div class="acts"><label style="min-width:190px">Copy deadline, day of the month before<select id="dl-day">' +
      [5, 10, 15, 20, 25].map(function (d) { return '<option' + (d === (S.deadlineDay || 15) ? ' selected' : '') + ' value="' + d + '">The ' + d + 'th</option>'; }).join('') + '</select></label></div></div>' +
      '<div class="tblwrap"><table class="plan"><thead><tr><th>Page</th><th>Story</th><th class="hide-m">Section</th><th class="hide-m">Writer</th><th class="hide-m">Words</th><th>Status</th></tr></thead><tbody>' +
      (inIssue.length ? inIssue.map(function (s) { return '<tr><td><input inputmode="numeric" aria-label="Page for ' + esc(s.title) + '" data-page="' + s.id + '" value="' + esc(s.page || '') + '"></td><td class="t"><button class="link" style="color:inherit;text-decoration:none;font:inherit;text-align:left" data-open="' + s.id + '">' + esc(s.title) + '</button></td><td class="hide-m">' + esc(SEC[s.section]) + '</td><td class="hide-m">' + esc(person(s.writer).name) + '</td><td class="hide-m">' + words(s.body) + '</td><td>' + stamp(s.stage) + '</td></tr>'; }).join('') : '<tr><td colspan="6">No stories are slotted for this issue yet.</td></tr>') +
      '</tbody><tfoot><tr><td></td><td>' + inIssue.length + ' stories, ' + ready + ' ready</td><td class="hide-m"></td><td class="hide-m"></td><td class="hide-m">' + total + ' words</td><td></td></tr></tfoot></table></div>' +
      '<p class="m" style="margin-top:12px;color:var(--soft);font-size:.84rem">Type a page number to order the list. Stories marked “Website only” in the editor stay out of the print plan.</p>', 'issue');
    document.getElementById('dl-day').addEventListener('change', function (e) { S.deadlineDay = +e.target.value; save(); issueView(); });
    app.querySelectorAll('[data-page]').forEach(function (i) { i.addEventListener('change', function () { story(i.dataset.page).page = i.value.replace(/\D/g, ''); save(); issueView(); }); });
  }

  function inbox() {
    var ev = S.events, ads = S.ads, lab = { new: 'New', approved: 'Approved', declined: 'Declined' };
    var b = function (kind, x) { return x.status === 'new' ? '<button class="btn sm ok" data-sub="' + kind + ':' + x.id + ':approved">Approve</button><button class="btn sm warn" data-sub="' + kind + ':' + x.id + ':declined">Decline</button>' : '<span class="st st-' + (x.status === 'approved' ? 'ready' : 'pitch') + '">' + lab[x.status] + '</span><button class="link" data-sub="' + kind + ':' + x.id + ':new">Undo</button>'; };
    shell('<div class="head"><div><h1>Submissions</h1><p>Event listings and classified ads sent in by readers.</p></div></div>' +
      '<h2 class="sec">Event listings</h2><div class="rows">' + ev.map(function (e) { return '<div class="rowi"><div><h3>' + esc(e.title) + '</h3><p class="m">' + nice(e.date) + ' | ' + esc(e.time) + ' | ' + esc(e.venue) + (e.cost ? ' | ' + esc(e.cost) : '') + '</p></div><div class="side-a">' + b('events', e) + '</div></div>'; }).join('') + '</div>' +
      '<h2 class="sec">Classified ads <span style="font-weight:500;color:var(--soft)">$10 for 20 words, 25 cents for each word over</span></h2><div class="rows">' + ads.map(function (a) { return '<div class="rowi"><div><p style="font:400 1.05rem/1.45 var(--body);margin:0">' + esc(a.text) + '</p><p class="m">' + words(a.text) + ' words | <b>$' + adPrice(a.text).toFixed(2) + '</b> | ' + (a.paid ? 'Prepaid' : '<span class="late">Not paid yet</span>') + '</p></div><div class="side-a">' + (a.paid ? '' : '<button class="btn sm ghost" data-paid="' + a.id + '">Mark paid</button>') + b('ads', a) + '</div></div>'; }).join('') + '</div>', 'inbox');
  }

  function writers() {
    shell('<div class="head"><div><h1>Writers</h1><p>Everyone who can sign in to the newsroom.</p></div></div><div class="rows">' + S.people.map(function (p) {
      var mine = S.stories.filter(function (s) { return s.writer === p.id; }), open = mine.filter(function (s) { return s.stage !== 'published' && s.stage !== 'pitch'; }).length;
      return '<div class="rowi"><div><h3>' + esc(p.name) + '</h3><p class="m">' + esc(p.beat || 'No beat set') + ' | ' + open + ' in progress | ' + mine.filter(function (s) { return s.stage === 'pitch'; }).length + ' pitches</p></div><div class="side-a"><span class="st st-' + (p.role === 'admin' ? 'published' : 'assigned') + '">' + (p.role === 'admin' ? 'Admin' : 'Story writer') + '</span>' +
        (p.id === 'ed' ? '' : '<button class="btn sm ghost" data-role="' + p.id + '">' + (p.role === 'admin' ? 'Make story writer' : 'Make admin') + '</button><button class="btn sm warn" data-rm="' + p.id + '">Remove</button>') + '</div></div>';
    }).join('') + '</div><h2 class="sec">Add a writer</h2><form class="form" id="addw"><label>Name<input name="name" required></label><label>Beat<input name="beat" placeholder="Outdoors, schools, history"></label><label>Access<select name="role"><option value="writer">Story writer: their own stories only</option><option value="admin">Admin: every story, the issue plan, submissions</option></select></label><div class="full"><button class="btn">Add writer</button></div></form>', 'writers');
    document.getElementById('addw').addEventListener('submit', function (e) { e.preventDefault(); var f = e.target; S.people.push({ id: uid(), name: f.name.value.trim(), beat: f.beat.value.trim(), role: f.role.value }); save(); say('Writer added'); writers(); });
  }

  function assign() {
    var is = issue();
    shell('<button class="back" data-go="desk">Back to the desk</button><div class="head"><div><h1>Assign a story</h1></div></div><form class="form" id="asg"><label class="full">Working headline<input name="title" required></label>' +
      '<label>Writer<select name="writer">' + S.people.filter(function (p) { return p.id !== 'ed'; }).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '<option value="ed">' + esc(person('ed').name) + '</option></select></label>' +
      '<label>Section<select name="section">' + Object.keys(SEC).map(function (k) { return '<option value="' + k + '">' + SEC[k] + '</option>'; }).join('') + '</select></label>' +
      '<label>Due<input type="date" name="due" value="' + is.deadline + '" required></label><label>Runs in<select name="issue"><option value="' + is.key + '">' + is.label + ' print issue</option><option value="">Website only</option></select></label>' +
      '<label class="full">Note for the writer<textarea name="note" rows="3"></textarea></label><div class="full"><button class="btn">Assign story</button></div></form>', 'stories');
    document.getElementById('asg').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, now = new Date().toISOString();
      S.stories.push({ id: uid(), title: f.title.value.trim(), section: f.section.value, writer: f.writer.value, stage: 'assigned', dek: '', body: '', photo: null, page: '', web: true, issue: f.issue.value || null, due: f.due.value, updated: now, notes: f.note.value.trim() ? [{ by: S.me, text: f.note.value.trim(), at: now }] : [] });
      save(); say('Story assigned'); go('stories');
    });
  }

  function pitch() {
    shell('<div class="head"><div><h1>Pitch a story</h1><p>Tell the editor what you’d like to write. You’ll see the answer on your desk.</p></div></div><form class="form" id="pit"><label class="full">Working headline<input name="title" required></label>' +
      '<label>Section<select name="section">' + Object.keys(SEC).map(function (k) { return '<option value="' + k + '">' + SEC[k] + '</option>'; }).join('') + '</select></label><span></span>' +
      '<label class="full">What is the story?<textarea name="dek" rows="4" required></textarea></label><div class="full"><button class="btn">Send pitch to the editor</button></div></form>', 'pitch');
    document.getElementById('pit').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target;
      S.stories.push({ id: uid(), title: f.title.value.trim(), section: f.section.value, writer: S.me, stage: 'pitch', dek: f.dek.value.trim(), body: '', photo: null, page: '', web: true, issue: null, due: '', updated: new Date().toISOString(), notes: [] });
      save(); say('Pitch sent to the editor'); go('desk');
    });
  }

  function guide() {
    var is = issue();
    shell('<div class="head"><div><h1>Writer’s guide</h1></div></div><div class="guide"><h2 style="margin-top:0">Content policy</h2><p class="policy">' + POLICY + '</p>' +
      '<h2>How a story moves</h2><ol><li><b>Pitch or assignment.</b> You pitch an idea, or the editor assigns one with a due date.</li><li><b>Drafting.</b> Write here. Your work saves as you type.</li><li><b>With editor.</b> When you send it in, the editor reads it. You can’t change it while it’s there.</li><li><b>Changes requested.</b> If it comes back, the editor’s note sits at the top of your desk.</li><li><b>Ready for print, then published.</b> The editor slots it into the issue and puts it on the website.</li></ol>' +
      '<h2>Next deadline</h2><p>Copy for the ' + is.label + ' issue (' + is.vol + ') is due ' + nice(is.deadline) + '. The Fairview Town Crier publishes monthly on or about the first of each month.</p>' +
      '<h2>Photos</h2><p>Add one photo per story with a caption and a photo credit. Send extra photos to the editor in a note.</p></div>', 'guide');
  }

  function render() {
    load(); window.scrollTo(0, 0);
    if (!S.me || !me()) return gate();
    var r = route(), admin = isAdmin();
    if (r[0] === 'story') return editor(r[1]);
    if (r[0] === 'stories') return stories(r[1]);
    if (r[0] === 'guide' && !admin) return guide();
    if (r[0] === 'pitch' && !admin) return pitch();
    if (admin && r[0] === 'issue') return issueView();
    if (admin && r[0] === 'inbox') return inbox();
    if (admin && r[0] === 'writers') return writers();
    if (admin && r[0] === 'assign') return assign();
    return admin ? deskAdmin() : deskWriter();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button,a'); if (!t) return; var d = t.dataset;
    if (d.in) { S.me = d.in === 'ed' ? 'ed' : document.getElementById('who').value; save(); return go('desk'); }
    if (d.go) return go(d.go);
    if (d.open) return go('story/' + d.open);
    if (d.filter) return go('stories/' + d.filter);
    if (d.do) return act(route()[1], d.do);
    if (d.act === 'signout') { S.me = null; save(); return go('desk'); }
    if (d.act === 'reset') { if (confirm('Reset the demo? Every change made in this browser will be cleared.')) { localStorage.removeItem(KEY); go('desk'); } return; }
    if (d.act === 'newdraft') { var n = { id: uid(), title: '', section: 'community', writer: S.me, stage: 'draft', dek: '', body: '', photo: null, page: '', web: true, issue: issue().key, due: issue().deadline, updated: new Date().toISOString(), notes: [] }; S.stories.push(n); save(); return go('story/' + n.id); }
    if (d.act === 'rmphoto') { var s = story(route()[1]); if (editor.grab) editor.grab(); s.photo.data = ''; save(); return editor(s.id); }
    if (d.sub) { var p = d.sub.split(':'); S[p[0]].filter(function (x) { return x.id === p[1]; })[0].status = p[2]; save(); say(p[2] === 'approved' ? 'Approved' : p[2] === 'declined' ? 'Declined' : 'Moved back to new'); return inbox(); }
    if (d.paid) { S.ads.filter(function (x) { return x.id === d.paid; })[0].paid = true; save(); say('Marked paid'); return inbox(); }
    if (d.role) { var q = person(d.role); q.role = q.role === 'admin' ? 'writer' : 'admin'; save(); return writers(); }
    if (d.rm) { if (S.stories.some(function (x) { return x.writer === d.rm; })) return say('This writer still has stories. Reassign or delete them first.'); if (confirm('Remove ' + person(d.rm).name + '?')) { S.people = S.people.filter(function (x) { return x.id !== d.rm; }); save(); writers(); } }
  });
  window.addEventListener('hashchange', render);
  render();
})();
