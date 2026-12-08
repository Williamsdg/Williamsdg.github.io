/* FootballScoop concept: the Desk. Staff post, edit and moderate here; the site reads the same store. */
(function (w, d) {
  'use strict';
  var BASE = '../';
  var esc = FS.esc;
  var db = function () { return FS.db; };
  var root = d.getElementById('dk');
  var AUTHORS = ['Scott Roussel', 'Zach Barnett', 'Doug Samuels'];
  var FEEDS_Q = ['scoop', 'carousel', 'coord', 'hs', 'strength', 'nfl'];
  var menuSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';

  function staff() { var s = FS.session(); return !!(s && s.role === 'staff'); }
  function route() { return (location.hash || '#/').replace(/^#\/?/, ''); }
  function now() { return new Date().toISOString(); }
  function isFuture(iso) { return new Date(iso).getTime() > Date.now(); }
  function storyState(s) { if (s.status === 'draft') return 'draft'; return isFuture(s.published) ? 'scheduled' : 'published'; }
  function counts() {
    return {
      tips: db().tips.filter(function (t) { return t.status === 'new'; }).length,
      pending: db().pending.length,
      reports: db().reports.filter(function (r) { return r.status === 'open'; }).length,
      drafts: db().stories.filter(function (s) { return storyState(s) !== 'published'; }).length
    };
  }

  /* ---------------------------------------------------------------- shell */
  var NAV = [
    { k: '', label: 'Today' }, { k: 'stories', label: 'Stories' }, { k: 'scoop', label: 'Quick Scoop' }, { k: 'carousel', label: 'Carousel tracker' },
    { k: 'listings', label: 'Jobs and open dates', n: 'pending' }, { k: 'tips', label: 'Tip inbox', n: 'tips' }, { k: 'forum', label: 'Staff Room', n: 'reports' }, { k: 'members', label: 'Members' }
  ];
  function shell(title, actions, body) {
    var r = route().split('/')[0], c = counts(), s = FS.session();
    root.innerHTML = '<nav class="side-nav" id="sn" aria-label="Desk"><a class="side-nav__logo" href="' + BASE + '#/" aria-label="View the site"><img src="' + BASE + 'assets/img/fs-logo.svg" alt="FootballScoop" width="160" height="41"></a><p class="side-nav__name">The Desk</p>' +
      NAV.map(function (n) {
        var cur = n.k === r || (n.k === 'stories' && r === 'story');
        var num = n.n && c[n.n] ? '<span class="n" aria-label="' + c[n.n] + ' waiting">' + c[n.n] + '</span>' : '';
        return '<a href="#/' + n.k + '"' + (cur ? ' aria-current="page"' : '') + '><span>' + n.label + '</span>' + num + '</a>';
      }).join('') + '<hr><a href="' + BASE + '#/">View the site</a><a href="' + BASE + '#/forum">Open the Staff Room</a>' +
      '<div class="side-nav__me"><span class="av">' + esc(FS.initials(s.name)) + '</span><div><b>' + esc(s.name) + '</b>Staff · <button class="tbtn" style="padding:0;min-height:0" type="button" data-act="signout">Sign out</button></div></div></nav>' +
      '<div class="main"><div class="topbar"><button class="menu" type="button" data-act="menu" aria-label="Open the Desk menu" aria-controls="sn">' + menuSvg + '</button><h1>' + esc(title) + '</h1>' + (actions || '') + '</div><div id="view">' + body + '</div></div>';
  }
  var newBtns = '<a class="btn btn--ghost btn--sm hide-s" href="#/scoop">Quick Scoop</a><a class="btn btn--sm" href="#/story/new">New story</a>';

  function gate() {
    root.innerHTML = '<div class="gatebox panel"><h1>The Desk</h1><p>Where FootballScoop staff post stories and Scoop, keep the carousel tracker current, approve job and open date listings, answer tips and moderate the Staff Room.</p>' +
      '<p class="note">Concept demo: one click signs you in as staff. At launch this is a staff-only login with two-step sign-in.</p><div class="btns"><button class="btn" type="button" data-act="staff-in">Sign in as staff</button><a class="btn btn--ghost" href="' + BASE + '#/">Back to the site</a></div></div>';
  }

  /* ---------------------------------------------------------------- quick scoop composer (Today + Scoop page) */
  function teams() {
    var seen = {}, out = [];
    db().carousel.concat(db().coord).forEach(function (c) { if (!seen[c.team]) { seen[c.team] = 1; out.push(c.team); } });
    return out.sort();
  }
  function quickForm(id) {
    return '<form class="panel qs" id="' + id + '" data-form="quick" autocomplete="off"><div class="panel__head"><div><h2>What’s the Scoop?</h2><p class="panel__sub" style="margin:4px 0 0">One line, straight to the site. Add it to the carousel tracker in the same step.</p></div></div>' +
      '<div class="qs__row"><div class="field"><label for="' + id + '-s">School or team</label><input class="input" id="' + id + '-s" name="school" list="teams" required placeholder="Jackson State"></div>' +
      '<div class="field"><label for="' + id + '-t">Level and state</label><input class="input" id="' + id + '-t" name="tag" placeholder="FCS - MS"></div></div>' +
      '<div class="field" style="margin:0"><label for="' + id + '-x">The Scoop</label><textarea class="textarea qs__text" id="' + id + '-x" name="text" required maxlength="1200" placeholder="Jackson State has filled its defensive coordinator job…"></textarea></div>' +
      '<fieldset class="feeds" style="border:0;padding:0"><legend class="sr">Feed</legend>' + FEEDS_Q.map(function (f, i) { return '<label><input type="radio" name="feed" value="' + f + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(FS.feed(f).name) + '</span></label>'; }).join('') + '</fieldset>' +
      '<div class="qs__foot"><div class="qs__opts"><label class="check"><input type="checkbox" name="premium"> Premium members first</label><label class="check"><input type="checkbox" name="track" data-act-toggle="track"> Update the carousel tracker</label></div>' +
      '<div style="display:flex;align-items:center;gap:12px"><span class="kbd"><kbd>⌘</kbd> <kbd>Enter</kbd></span><button class="btn" type="submit">Post Scoop</button></div></div>' +
      '<div class="qs__tracker" data-tracker><div class="feeds" style="margin-top:0"><label><input type="radio" name="board" value="head" checked><span>Head coaches</span></label><label><input type="radio" name="board" value="coord"><span>Coordinators</span></label></div>' +
      '<div class="row4"><div class="field"><label for="' + id + '-lv">Level</label><select class="select" id="' + id + '-lv" name="level">' + FS.LEVELS.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="' + id + '-o">Previous coach</label><input class="input" id="' + id + '-o" name="old"></div>' +
      '<div class="field"><label for="' + id + '-st">Status</label><select class="select" id="' + id + '-st" name="status">' + FS.STATUSES.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="' + id + '-n">New coach</label><input class="input" id="' + id + '-n" name="new" placeholder="Leave blank if open"></div></div>' +
      '<p class="kbd" data-match style="margin:10px 0 0"></p></div>' +
      '<div class="preview" aria-live="polite"><small>How it will look on the site</small><span data-preview><b>School:</b> Your Scoop shows here.</span></div></form>';
  }
  function bindQuick(form) {
    var pv = form.querySelector('[data-preview]'), match = form.querySelector('[data-match]');
    function upd() {
      var f = form;
      pv.innerHTML = '<b>' + esc(f.school.value || 'School') + (f.tag.value ? ' (' + esc(f.tag.value) + ')' : '') + ':</b> ' + esc(f.text.value || 'Your Scoop shows here.');
    }
    form.addEventListener('input', function (e) {
      upd();
      if (e.target.name === 'school' || e.target.name === 'board') prefill();
    });
    form.addEventListener('change', function (e) { if (e.target.name === 'board') prefill(); });
    function prefill() {
      var board = form.board.value, rows = board === 'coord' ? db().coord : db().carousel;
      var r = rows.find(function (c) { return c.team.toLowerCase() === form.school.value.trim().toLowerCase(); });
      if (r) { form.old.value = r.new || r.old; form.level.value = r.level || form.level.value; match.textContent = 'On the board now: ' + r.team + ' — ' + r.old + ' → ' + (r.new || 'open') + ' (' + r.status + '). Posting updates this row.'; }
      else match.textContent = form.school.value ? 'Not on the ' + (board === 'coord' ? 'coordinator' : 'head coach') + ' board yet. Posting adds a new row.' : '';
    }
    form.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); form.requestSubmit(); } });
  }
  function upsertTracker(board, o) {
    var rows = board === 'coord' ? db().coord : db().carousel;
    var i = rows.findIndex(function (c) { return c.team.toLowerCase() === o.team.toLowerCase(); });
    var row = i > -1 ? rows.splice(i, 1)[0] : { id: FS.uid(board === 'coord' ? 'k' : 'c'), team: o.team, level: o.level, where: o.where || '', side: board === 'coord' ? (o.side || 'OC') : undefined };
    if (i > -1 && o.old && row.new && o.old !== row.old) row.old = o.old;
    else if (o.old) row.old = o.old;
    row.status = o.status; row.new = o.new || ''; row.level = o.level || row.level; row.at = now();
    if (o.storySlug) row.storySlug = o.storySlug;
    rows.unshift(row);
    return i > -1 ? 'updated' : 'added';
  }
  function submitQuick(form) {
    var f = form, school = f.school.value.trim(), text = f.text.value.trim();
    if (!school || !text) return;
    var q = { id: FS.uid('q'), feed: f.feed.value, school: school, tag: f.tag.value.trim(), text: text, at: now(), premium: f.premium.checked, author: AUTHORS[0] };
    db().quick.unshift(q);
    var msg = 'Posted to ' + FS.feed(q.feed).name + '. It’s live on the site.';
    if (f.track.checked) {
      var how = upsertTracker(f.board.value, { team: school, level: f.level.value, old: f.old.value.trim(), status: f.status.value, new: f.new.value.trim() });
      msg = 'Posted, and the tracker row was ' + how + '. Both are live.';
      FS.log('Tracker ' + how + ': ' + school);
    }
    FS.log('Scoop posted: ' + school);
    FS.save(); FS.toast(msg); render();
  }

  /* ---------------------------------------------------------------- views */
  var V = {};

  V.today = function () {
    var c = counts();
    var top = FS.live().slice().sort(function (a, b) { return b.views - a.views; }).slice(0, 5);
    var rows = db().carousel.slice(0, 5);
    shell('Today', newBtns,
      '<div class="tiles"><a class="tile' + (c.tips ? ' is-hot' : '') + '" href="#/tips"><b>' + c.tips + '</b><span>new tips</span></a><a class="tile' + (c.pending ? ' is-hot' : '') + '" href="#/listings"><b>' + c.pending + '</b><span>listings to review</span></a>' +
      '<a class="tile' + (c.reports ? ' is-hot' : '') + '" href="#/forum"><b>' + c.reports + '</b><span>Staff Room reports</span></a><a class="tile" href="#/stories?f=draft"><b>' + c.drafts + '</b><span>drafts and scheduled</span></a></div>' +
      '<div class="grid2"><div>' + quickForm('qt') +
        '<section class="panel"><div class="panel__head"><div><h2>Carousel, at a glance</h2><p class="panel__sub" style="margin:4px 0 0">Change a status or name and the site updates.</p></div><a class="link" href="#/carousel">Full tracker</a></div>' + trackerTable(rows, 'head', true) + '</section></div>' +
      '<div><section class="panel"><h2>Visits, last 14 days</h2><p class="panel__sub">Thousands of visits a day. Demo numbers until analytics are connected.</p>' + chart(FS.traffic) + '</section>' +
        '<section class="panel"><h2>Most read right now</h2><ol class="top-list">' + top.map(function (s) { return '<li><a href="#/story/' + s.id + '">' + esc(s.title) + '</a><span>' + s.views.toLocaleString() + ' views</span></li>'; }).join('') + '</ol></section>' +
        '<section class="panel"><h2>Recent activity</h2>' + (db().log.length ? '<ul class="log">' + db().log.slice(0, 8).map(function (l) { return '<li><span>' + esc(l.text) + '</span><time>' + FS.ago(l.at) + '</time></li>'; }).join('') + '</ul>' : '<p class="empty">Post a Scoop or publish a story and it shows up here.</p>') + '</section></div></div>' +
      '<datalist id="teams">' + teams().map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>');
    bindQuick(d.getElementById('qt'));
    bindChart();
  };

  function chart(vals) {
    var W = 560, H = 150, pad = 22, n = vals.length, max = Math.ceil(Math.max.apply(null, vals) / 20) * 20;
    var bw = (W - pad) / n, gap = 6, labels = [];
    var start = new Date(); start.setDate(start.getDate() - (n - 1));
    var bars = vals.map(function (v, i) {
      var h = (v / max) * (H - 16), x = pad + i * bw + gap / 2, y = H - h, wd = bw - gap;
      var dt = new Date(start); dt.setDate(start.getDate() + i);
      var lab = (dt.getMonth() + 1) + '/' + dt.getDate();
      labels.push(lab);
      var r = Math.min(4, wd / 2);
      var path = 'M' + x + ',' + H + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + wd - r) + 'Q' + (x + wd) + ',' + y + ' ' + (x + wd) + ',' + (y + r) + 'V' + H + 'Z';
      return '<rect class="hit" x="' + (pad + i * bw) + '" y="0" width="' + bw + '" height="' + H + '" fill="transparent" data-tip="' + lab + ': ' + v + 'k visits" data-x="' + (x + wd / 2) + '" data-y="' + y + '"></rect><path class="bar" d="' + path + '"></path>' +
        (i % 3 === 0 || i === n - 1 ? '<text x="' + (x + wd / 2) + '" y="' + (H + 14) + '" text-anchor="middle">' + lab + '</text>' : '');
    }).join('');
    var grid = [0, max / 2, max].map(function (g) { var y = H - (g / max) * (H - 16); return '<line class="axis" x1="' + pad + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke-width="1"></line><text x="0" y="' + (y + 4) + '">' + g + 'k</text>'; }).join('');
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + (H + 18) + '" role="img" aria-label="Daily visits for the last 14 days, from ' + vals[0] + ' thousand to ' + vals[n - 1] + ' thousand">' + grid + bars + '</svg><div class="tip" role="presentation"></div>' +
      '<div class="sr"><table><caption>Daily visits (thousands)</caption><tr>' + labels.map(function (l) { return '<th>' + l + '</th>'; }).join('') + '</tr><tr>' + vals.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr></table></div></div>';
  }
  function bindChart() {
    var c = d.querySelector('.chart'); if (!c) return;
    var tip = c.querySelector('.tip'), svg = c.querySelector('svg');
    c.addEventListener('mousemove', function (e) {
      var h = e.target.closest('.hit'); if (!h) { tip.classList.remove('is-on'); return; }
      var r = svg.getBoundingClientRect(), sx = r.width / svg.viewBox.baseVal.width;
      tip.textContent = h.getAttribute('data-tip');
      tip.style.left = (h.getAttribute('data-x') * sx) + 'px'; tip.style.top = (h.getAttribute('data-y') * sx - 6) + 'px';
      tip.classList.add('is-on');
    });
    c.addEventListener('mouseleave', function () { tip.classList.remove('is-on'); });
  }

  function trackerTable(rows, board, compact) {
    var stories = FS.live();
    return '<div class="tbl-wrap"><table class="tbl tbl--cards"><thead><tr><th>Team</th>' + (compact ? '' : '<th>Previous</th>') + '<th>Status</th><th>New coach</th>' + (compact ? '' : '<th>Linked story</th><th></th>') + '</tr></thead><tbody>' +
      rows.map(function (c) {
        return '<tr class="mvrow" data-row="' + c.id + '" data-board="' + board + '"><td class="team">' + esc(c.team) + '<div class="meta">' + esc([c.side, c.level, c.where].filter(Boolean).join(' · ')) + (c.at ? ' · updated ' + FS.ago(c.at) : '') + '</div></td>' +
          (compact ? '' : '<td data-l="Previous"><label class="sr" for="o-' + c.id + '">Previous coach</label><input class="input" id="o-' + c.id + '" data-field="old" value="' + esc(c.old) + '"></td>') +
          '<td data-l="Status"><label class="sr" for="s-' + c.id + '">Status</label><select class="select" id="s-' + c.id + '" data-field="status">' + FS.STATUSES.map(function (s) { return '<option' + (s === c.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td>' +
          '<td data-l="New coach"><label class="sr" for="n-' + c.id + '">New coach</label><input class="input" id="n-' + c.id + '" data-field="new" value="' + esc(c.new) + '" placeholder="Open"></td>' +
          (compact ? '' : '<td data-l="Story"><label class="sr" for="l-' + c.id + '">Linked story</label><select class="select" id="l-' + c.id + '" data-field="storySlug" style="max-width:240px"><option value="">None</option>' + stories.map(function (s) { return '<option value="' + esc(s.slug) + '"' + (s.slug === c.storySlug ? ' selected' : '') + '>' + esc(s.title.slice(0, 70)) + '</option>'; }).join('') + '</select></td>' +
            '<td class="acts"><button class="tbtn tbtn--red" type="button" data-act="del-row" data-id="' + c.id + '" data-board="' + board + '">Remove</button></td>') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  var storyF = { tab: 'all', q: '' };
  V.stories = function (qs) {
    // Tidy away drafts that were opened and never written in.
    db().stories = db().stories.filter(function (x) { return !(x.status === 'draft' && !x.title && !(x.body || []).length && !x.notes); }); FS.save(true);
    var m = (qs || '').match(/f=(\w+)/); if (m) storyF.tab = m[1];
    shell('Stories', newBtns, '<section class="panel"><div class="tabs" role="tablist">' + [['all', 'All'], ['published', 'Published'], ['draft', 'Drafts'], ['scheduled', 'Scheduled']].map(function (t) {
      var n = db().stories.filter(function (s) { return t[0] === 'all' || storyState(s) === t[0]; }).length;
      return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (storyF.tab === t[0]) + '">' + t[1] + ' (' + n + ')</button>';
    }).join('') + '</div><div class="filters"><label class="sr" for="sq">Search stories</label><input class="input" id="sq" type="search" placeholder="Search titles, schools or bylines" value="' + esc(storyF.q) + '" data-filter="stories"></div><div id="slist"></div></section>');
    drawStories();
  };
  function drawStories() {
    var q = storyF.q.toLowerCase();
    var rows = db().stories.filter(function (s) { return (storyF.tab === 'all' || storyState(s) === storyF.tab) && (!q || (s.title + ' ' + s.school + ' ' + s.author).toLowerCase().indexOf(q) > -1); })
      .sort(function (a, b) { return new Date(b.published || b.updated || 0) - new Date(a.published || a.updated || 0); });
    d.getElementById('slist').innerHTML = rows.length ? '<div class="tbl-wrap"><table class="tbl tbl--cards"><thead><tr><th>Story</th><th>Status</th><th>Byline</th><th>When</th><th>Views</th><th></th></tr></thead><tbody>' + rows.map(function (s) {
      var st = storyState(s);
      return '<tr><td><a class="ttl" href="#/story/' + s.id + '">' + esc(s.title || 'Untitled draft') + '</a><div class="meta">' + esc(FS.feed(s.feed).name) + (s.school ? ' · ' + esc(s.school) : '') + '</div></td>' +
        '<td data-l="Status"><span class="pill pill--' + st + '">' + st[0].toUpperCase() + st.slice(1) + '</span> ' + (s.premium ? '<span class="pill pill--premium">Premium</span> ' : '') + (s.featured ? '<span class="pill pill--published" style="background:var(--pine);color:#fff">Lead</span>' : '') + '</td>' +
        '<td data-l="Byline">' + esc(s.author) + '</td><td data-l="When" class="meta">' + (s.published ? FS.short(s.published) + ' ' + FS.clock(s.published) : 'Not set') + '</td><td data-l="Views">' + (st === 'published' ? (s.views || 0).toLocaleString() : '—') + '</td>' +
        '<td class="acts"><a class="tbtn" href="#/story/' + s.id + '" style="display:inline-flex;align-items:center;text-decoration:none">Edit</a>' + (st !== 'draft' ? '<button class="tbtn" type="button" data-act="feature" data-id="' + s.id + '">' + (s.featured ? 'Unset lead' : 'Make lead') + '</button>' : '') +
        '<a class="tbtn" href="' + BASE + '#/story/' + esc(s.slug) + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;text-decoration:none">View</a><button class="tbtn tbtn--red" type="button" data-act="del-story" data-id="' + s.id + '">Delete</button></td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="empty">No stories match. Clear the search or write one.</p>';
  }

  /* ---------------------------------------------------------------- editor */
  var edT = null;
  V.story = function (id) {
    var s;
    if (id === 'new') {
      s = { id: FS.uid('s'), slug: '', title: '', dek: '', body: [], author: AUTHORS[0], published: null, feed: 'scoop', school: '', level: '', img: null, credit: '', status: 'draft', views: 0, featured: false, premium: false, updated: now() };
      var tipId = (route().match(/tip=([\w]+)/) || [])[1];
      if (tipId) { var tp = db().tips.find(function (t) { return t.id === tipId; }); if (tp) { s.notes = 'From the tip inbox (' + FS.short(tp.at) + '): ' + tp.text; s.school = tp.school || ''; tp.status = 'working'; } }
      db().stories.unshift(s); FS.save();
      history.replaceState(null, '', '#/story/' + s.id);
    } else s = FS.story(id);
    if (!s) return notFound();
    var st = storyState(s);
    var libImgs = db().stories.filter(function (x) { return x.img && !/^data:/.test(x.img); }).map(function (x) { return x.img; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var local = function (iso) { if (!iso) return ''; var t = new Date(iso); t.setMinutes(t.getMinutes() - t.getTimezoneOffset()); return t.toISOString().slice(0, 16); };

    shell(s.title ? 'Edit story' : 'New story', '<span class="state hide-s" id="saved">' + (s.updated ? 'Saved' : '') + '</span><a class="btn btn--ghost btn--sm hide-s" href="' + BASE + '#/story/' + esc(s.slug || '') + '" target="_blank" rel="noopener" id="pvw">Preview</a><button class="btn btn--ghost btn--sm" type="button" data-act="ed-draft">Save draft</button><button class="btn btn--sm" type="button" data-act="ed-publish">' + (st === 'published' ? 'Update' : 'Publish') + '</button>',
      '<form class="ed" id="ed" data-id="' + s.id + '" autocomplete="off"><div><div class="panel ed__paper">' +
        (s.notes ? '<p class="note">' + esc(s.notes) + '</p>' : '') +
        '<label class="sr" for="et">Headline</label><textarea class="ed__title" id="et" name="title" rows="1" placeholder="Headline">' + esc(s.title) + '</textarea>' +
        '<label class="sr" for="ek">Summary</label><textarea class="ed__dek" id="ek" name="dek" rows="1" placeholder="One or two sentences readers see on the front page">' + esc(s.dek) + '</textarea><hr class="ed__rule">' +
        '<label class="sr" for="eb">Story</label><textarea class="ed__body" id="eb" name="body" placeholder="Write the story. Leave a blank line between paragraphs.">' + esc((s.body || []).join('\n\n')) + '</textarea>' +
        '<p class="ed__hint"><span id="wc"></span> Pasting from Google Docs or Word keeps the paragraphs and drops the formatting.</p></div></div>' +
      '<div class="ed__side">' +
        '<section class="panel"><h2>Publishing</h2><p class="kbd" style="margin:-4px 0 10px">Status: <span class="pill pill--' + st + '">' + st + '</span></p>' +
          '<div class="field"><label for="ew">Goes live</label><input class="input" id="ew" type="datetime-local" name="when" value="' + local(s.published) + '"><small>Leave blank to publish now. Pick a later time to schedule it.</small></div>' +
          '<label class="check"><input type="checkbox" name="featured"' + (s.featured ? ' checked' : '') + '> Lead story on the front page</label>' +
          '<label class="check"><input type="checkbox" name="premium"' + (s.premium ? ' checked' : '') + '> Premium members only</label>' +
          '<label class="check"><input type="checkbox" name="alsoScoop"> Also post a Scoop line to Just in</label></section>' +
        '<section class="panel"><h2>Where it runs</h2><div class="field"><label for="ef">Feed</label><select class="select" id="ef" name="feed">' + FS.feeds.map(function (f) { return '<option value="' + f.id + '"' + (f.id === s.feed ? ' selected' : '') + '>' + esc(f.name) + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label for="es">School or team</label><input class="input" id="es" name="school" list="teams" value="' + esc(s.school) + '"></div>' +
          '<div class="field"><label for="ea">Byline</label><select class="select" id="ea" name="author">' + AUTHORS.map(function (a) { return '<option' + (a === s.author ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></div></section>' +
        '<section class="panel"><h2>Photo</h2><div class="photo' + (s.img ? ' has' : '') + '" id="ph" style="' + (s.img ? 'background-image:url(\'' + esc(FS.imgUrl(BASE, s, true)) + '\')' : '') + '">' + (s.img ? '' : 'No photo. Stories run fine without one.') + '</div>' +
          '<div class="photo-acts"><button class="btn btn--ghost btn--sm" type="button" data-act="lib">Choose from library</button><label class="btn btn--ghost btn--sm" for="up">Upload</label><input class="sr" id="up" type="file" accept="image/*" data-act-file="upload">' + (s.img ? '<button class="tbtn tbtn--red" type="button" data-act="rm-photo">Remove</button>' : '') + '</div>' +
          '<div class="field" style="margin-top:10px"><label for="ec">Photo credit</label><input class="input" id="ec" name="credit" value="' + esc(s.credit || '') + '" placeholder="School athletics"></div></section>' +
        '<section class="panel"><h2>Carousel tracker</h2><label class="check"><input type="checkbox" name="track" data-act-toggle="track"> This story changes the tracker</label>' +
          '<div class="qs__tracker" data-tracker><div class="feeds" style="margin-top:0"><label><input type="radio" name="board" value="head" checked><span>Head coach</span></label><label><input type="radio" name="board" value="coord"><span>Coordinator</span></label></div>' +
          '<div class="field"><label for="tlv">Level</label><select class="select" id="tlv" name="level">' + FS.LEVELS.map(function (l) { return '<option' + (l === s.level ? ' selected' : '') + '>' + l + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label for="tol">Previous coach</label><input class="input" id="tol" name="old"></div><div class="field"><label for="tst">Status</label><select class="select" id="tst" name="status">' + FS.STATUSES.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label for="tnw">New coach</label><input class="input" id="tnw" name="new"></div><p class="kbd">Publishing links this story to the tracker row.</p></div></section>' +
        '<section class="panel"><h2>Search and social preview</h2><div class="serp" id="serp"></div></section>' +
      '</div></form><datalist id="teams">' + teams().map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>');

    var f = d.getElementById('ed');
    function grow() { ['et', 'ek', 'eb'].forEach(function (k) { var e = d.getElementById(k); e.style.height = 'auto'; e.style.height = e.scrollHeight + 'px'; }); }
    function meta() {
      var words = f.body.value.trim() ? f.body.value.trim().split(/\s+/).length : 0;
      d.getElementById('wc').textContent = words + ' words · ' + Math.max(1, Math.round(words / 230)) + ' min read.';
      var slug = s.slug || FS.slugify(f.title.value || 'untitled');
      d.getElementById('serp').innerHTML = '<span>footballscoop.com › ' + esc(slug.slice(0, 48)) + '</span><b>' + esc((f.title.value || 'Headline') + ' | FootballScoop') + '</b><p>' + esc((f.dek.value || f.body.value).slice(0, 150)) + '</p>';
    }
    grow(); meta();
    f.addEventListener('input', function () {
      grow(); meta(); var sv = d.getElementById('saved'); if (sv) sv.textContent = 'Saving…';
      clearTimeout(edT); edT = setTimeout(function () { collect(s, f); FS.save(); if (d.getElementById('saved')) d.getElementById('saved').textContent = 'Saved ' + FS.clock(now()); }, 700);
    });
    f.addEventListener('change', function (e) { if (e.target.name === 'school') prefillEd(); });
    function prefillEd() {
      var r = db().carousel.find(function (c) { return c.team === f.school.value; }) || db().coord.find(function (c) { return c.team === f.school.value; });
      if (r) { f.old.value = r.new || r.old; f.level.value = r.level || f.level.value; }
    }
    prefillEd();
    w.__edStory = s; w.__libImgs = libImgs;
  };
  function collect(s, f) {
    s.title = f.title.value.trim(); s.dek = f.dek.value.trim();
    s.body = f.body.value.split(/\n\s*\n/).map(function (p) { return p.replace(/\s*\n\s*/g, ' ').trim(); }).filter(Boolean);
    if (!s.dek && s.body.length) s.dek = s.body[0];
    s.feed = f.feed.value; s.school = f.school.value.trim(); s.author = f.author.value; s.credit = f.credit.value.trim();
    s.premium = f.premium.checked; s.featured = f.featured.checked; s.level = f.level.value; s.updated = now();
    if (s.status === 'draft' || !s.slug) s.slug = FS.slugify(s.title || 'untitled-' + s.id);
  }
  function publish(asDraft) {
    var f = d.getElementById('ed'), s = w.__edStory; if (!f || !s) return;
    clearTimeout(edT); collect(s, f);
    if (!asDraft && !s.title) { FS.toast('Add a headline before publishing.'); f.title.focus(); return; }
    if (!asDraft && !s.body.length) { FS.toast('Write at least one paragraph before publishing.'); f.body.focus(); return; }
    if (asDraft) { s.status = 'draft'; FS.save(); FS.toast('Draft saved. Only staff can see it.'); render(); return; }
    var when = f.when.value ? new Date(f.when.value).toISOString() : now();
    s.published = when; s.status = 'published';
    if (f.featured.checked) db().stories.forEach(function (x) { x.featured = x === s; }); else s.featured = false;
    if (f.track.checked && s.school) { var how = upsertTracker(f.board.value, { team: s.school, level: f.level.value, old: f.old.value.trim(), status: f.status.value, new: f.new.value.trim(), storySlug: s.slug }); FS.log('Tracker ' + how + ': ' + s.school); }
    if (f.alsoScoop.checked) db().quick.unshift({ id: FS.uid('q'), feed: s.feed === 'news' ? 'scoop' : s.feed, school: s.school || 'FootballScoop', tag: s.level || '', text: s.dek, at: when, premium: s.premium, author: s.author, storySlug: s.slug });
    FS.log((isFuture(when) ? 'Scheduled: ' : 'Published: ') + s.title);
    FS.save();
    FS.toast(isFuture(when) ? 'Scheduled for ' + FS.short(when) + ' at ' + FS.clock(when) + '.' : 'Published. It’s live on the site.');
    location.hash = '#/stories';
  }
  function libModal() {
    var imgs = w.__libImgs || [];
    FS.modal({ title: 'Photo library', wide: true, body: '<p style="margin:0 0 12px;color:var(--ink-2)">Photos already used on FootballScoop stories.</p><div class="lib">' + imgs.map(function (i) { return '<button type="button" data-img="' + esc(i) + '"><img src="' + BASE + 'assets/img/' + esc(i) + '-sm.webp" alt="' + esc(i.replace(/-/g, ' ')) + '" loading="lazy"></button>'; }).join('') + '</div>',
      onMount: function (box, close) { box.addEventListener('click', function (e) { var b = e.target.closest('[data-img]'); if (!b) return; setPhoto(b.getAttribute('data-img')); close(); }); } });
  }
  function setPhoto(v) {
    var s = w.__edStory, f = d.getElementById('ed'); var prev = s.img; collect(s, f); s.img = v;
    if (!FS.save()) { s.img = prev; return; }
    // Update the photo panel in place so nothing else on the form is reset.
    var ph = d.getElementById('ph');
    ph.className = 'photo' + (v ? ' has' : '');
    ph.style.backgroundImage = v ? 'url("' + FS.imgUrl(BASE, s, true) + '")' : '';
    ph.textContent = v ? '' : 'No photo. Stories run fine without one.';
    var acts = ph.nextElementSibling, rm = acts.querySelector('[data-act=rm-photo]');
    if (v && !rm) acts.insertAdjacentHTML('beforeend', '<button class="tbtn tbtn--red" type="button" data-act="rm-photo">Remove</button>');
    if (!v && rm) rm.remove();
    var up = d.getElementById('up'); if (up) up.value = '';
    FS.toast(v ? 'Photo set.' : 'Photo removed.');
  }
  function upload(file) {
    if (!file || !/^image\//.test(file.type)) return FS.toast('That file isn’t an image.');
    var rd = new FileReader();
    rd.onload = function () {
      var im = new Image();
      im.onload = function () {
        var W = Math.min(1200, im.width), H = Math.round(im.height * W / im.width), c = d.createElement('canvas');
        c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0, W, H);
        setPhoto(c.toDataURL('image/jpeg', 0.78));
      };
      im.onerror = function () { FS.toast('That image couldn’t be read. Try a JPG or PNG.'); };
      im.src = rd.result;
    };
    rd.readAsDataURL(file);
  }

  V.scoop = function () {
    var q = db().quick.slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    shell('Quick Scoop', '<a class="btn btn--sm" href="#/story/new">New story</a>', '<div class="grid2"><div>' + quickForm('qp') + '</div><section class="panel"><h2>Posted Scoop</h2><p class="panel__sub">Newest first. Edit the text or remove a post.</p>' +
      (q.length ? q.map(function (x) {
        return '<div style="padding:12px 0;border-bottom:1px solid var(--rule)" data-q="' + x.id + '"><div class="meta" style="font-size:13px;color:var(--ink-3)">' + esc(FS.feed(x.feed).name) + ' · ' + FS.ago(x.at) + (x.premium ? ' · <span class="pill pill--premium">Premium</span>' : '') + '</div>' +
          '<p style="margin:4px 0 6px;font-family:var(--read);font-size:16.5px;line-height:1.45"><b style="font-family:var(--ui)">' + esc(x.school) + (x.tag ? ' (' + esc(x.tag) + ')' : '') + ':</b> ' + esc(x.text) + '</p>' +
          '<button class="tbtn" type="button" data-act="edit-q" data-id="' + x.id + '" style="margin-left:-10px">Edit</button><button class="tbtn" type="button" data-act="prem-q" data-id="' + x.id + '">' + (x.premium ? 'Make free' : 'Make premium') + '</button><button class="tbtn tbtn--red" type="button" data-act="del-q" data-id="' + x.id + '">Remove</button></div>';
      }).join('') : '<p class="empty">No Scoop yet. Post the first one.</p>') + '</section></div><datalist id="teams">' + teams().map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>');
    bindQuick(d.getElementById('qp'));
  };

  var trackF = { board: 'head', q: '' };
  V.carousel = function () {
    var b = trackF.board;
    shell('Carousel tracker', '<a class="btn btn--ghost btn--sm hide-s" href="' + BASE + '#/carousel" target="_blank" rel="noopener">See it on the site</a>',
      '<section class="panel"><h2>Add a change</h2><p class="panel__sub">New rows go to the top of the board on the site.</p><form id="addmv" data-form="addmv"><div class="feeds" style="margin-top:0"><label><input type="radio" name="board" value="head"' + (b === 'head' ? ' checked' : '') + '><span>Head coaches</span></label><label><input type="radio" name="board" value="coord"' + (b === 'coord' ? ' checked' : '') + '><span>Coordinators</span></label></div>' +
      '<div class="row4"><div class="field"><label for="at">Team</label><input class="input" id="at" name="team" required list="teams"></div><div class="field"><label for="al">Level</label><select class="select" id="al" name="level">' + FS.LEVELS.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="ao">Previous coach</label><input class="input" id="ao" name="old" required></div><div class="field"><label for="as">Status</label><select class="select" id="as" name="status">' + FS.STATUSES.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="row4" style="margin-top:10px"><div class="field"><label for="an">New coach</label><input class="input" id="an" name="new" placeholder="Leave blank if open"></div><div class="field"><label for="aw">State or conference</label><input class="input" id="aw" name="where" placeholder="TX"></div><div class="field"><label for="asd">Side (coordinators)</label><select class="select" id="asd" name="side"><option>OC</option><option>DC</option><option>ST</option></select></div><div class="field" style="align-self:end"><button class="btn" type="submit" style="width:100%">Add to the board</button></div></div></form></section>' +
      '<section class="panel"><div class="tabs" role="tablist"><button type="button" role="tab" data-board="head" aria-selected="' + (b === 'head') + '">Head coaches (' + db().carousel.length + ')</button><button type="button" role="tab" data-board="coord" aria-selected="' + (b === 'coord') + '">Coordinators (' + db().coord.length + ')</button></div>' +
      '<div class="filters"><label class="sr" for="tq">Search the tracker</label><input class="input" id="tq" type="search" placeholder="Team or coach" value="' + esc(trackF.q) + '" data-filter="track"></div><div id="tlist"></div></section><datalist id="teams">' + teams().map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>');
    drawTrack();
  };
  function drawTrack() {
    var q = trackF.q.toLowerCase(), rows = (trackF.board === 'coord' ? db().coord : db().carousel).filter(function (c) { return !q || (c.team + ' ' + c.old + ' ' + c.new).toLowerCase().indexOf(q) > -1; });
    d.getElementById('tlist').innerHTML = rows.length ? trackerTable(rows, trackF.board, false) : '<p class="empty">No rows match.</p>';
  }

  var listTab = 'review';
  V.listings = function () {
    var P = db().pending;
    shell('Jobs and open dates', '<a class="btn btn--ghost btn--sm hide-s" href="' + BASE + '#/jobs" target="_blank" rel="noopener">See jobs on the site</a>',
      '<section class="panel"><div class="tabs" role="tablist">' + [['review', 'To review (' + P.length + ')'], ['jobs', 'Jobs (' + db().jobs.length + ')'], ['dates', 'Open dates (' + db().openDates.length + ')']].map(function (t) { return '<button type="button" role="tab" data-ltab="' + t[0] + '" aria-selected="' + (listTab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      (listTab === 'review' ? (P.length ? '<div class="tbl-wrap"><table class="tbl tbl--cards"><thead><tr><th>Listing</th><th>Type</th><th>Sent</th><th></th></tr></thead><tbody>' + P.map(function (p) {
        return '<tr><td><b>' + esc(p.kind === 'job' ? p.title : p.school) + '</b><div class="meta">' + esc(p.kind === 'job' ? p.school + ' · ' : '') + esc(p.level) + (p.state ? ' · ' + esc(p.state) : '') + (p.dates ? ' · ' + esc(p.dates) : '') + (p.cat ? ' · ' + esc(p.cat) : '') + '</div>' + (p.details ? '<div class="meta">' + esc(p.details.slice(0, 160)) + '</div>' : '') + '</td><td data-l="Type">' + (p.kind === 'job' ? 'Job' : 'Open date') + '</td><td data-l="Sent" class="meta">' + FS.ago(p.at) + '</td>' +
          '<td class="acts"><button class="btn btn--sm" type="button" data-act="approve" data-id="' + p.id + '">Approve</button> <button class="tbtn tbtn--red" type="button" data-act="reject" data-id="' + p.id + '">Reject</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="empty">Nothing to review. New submissions from the Jobs and Open dates pages land here.</p>')
      : listTab === 'jobs' ? '<div class="tbl-wrap"><table class="tbl tbl--cards"><thead><tr><th>Job</th><th>Level</th><th>Posted</th><th></th></tr></thead><tbody>' + db().jobs.map(function (j) { return '<tr><td><b>' + esc(j.title) + '</b><div class="meta">' + esc(j.school) + ' · ' + esc(j.cat) + '</div></td><td data-l="Level">' + esc(j.level) + (j.state ? ' · ' + esc(j.state) : '') + '</td><td data-l="Posted" class="meta">' + esc(j.posted) + '</td><td class="acts"><button class="tbtn tbtn--red" type="button" data-act="rm-job" data-id="' + j.id + '">Take down</button></td></tr>'; }).join('') + '</tbody></table></div>'
      : '<div class="tbl-wrap"><table class="tbl tbl--cards"><thead><tr><th>Program</th><th>Dates</th><th>Posted</th><th></th></tr></thead><tbody>' + db().openDates.map(function (o) { return '<tr><td><b>' + esc(o.school) + '</b><div class="meta">' + esc(o.level) + (o.state ? ' · ' + esc(o.state) : '') + '</div></td><td data-l="Dates" class="meta">' + esc(o.dates) + '</td><td data-l="Posted" class="meta">' + esc(o.posted) + '</td><td class="acts"><button class="tbtn tbtn--red" type="button" data-act="rm-date" data-id="' + o.id + '">Take down</button></td></tr>'; }).join('') + '</tbody></table></div>') + '</section>');
  };

  var tipSel = null;
  V.tips = function () {
    var T = db().tips; if (!tipSel || !T.find(function (t) { return t.id === tipSel; })) tipSel = T[0] && T[0].id;
    var t = T.find(function (x) { return x.id === tipSel; });
    var lab = { new: 'New', working: 'Working', done: 'Handled' };
    shell('Tip inbox', '<a class="btn btn--ghost btn--sm hide-s" href="' + BASE + '#/tips" target="_blank" rel="noopener">The tip form</a>',
      '<p class="note">Tips arrive from the public form. They stay anonymous unless the sender left a way to reach them.</p>' +
      (T.length ? '<div class="inbox"><div class="panel" style="padding:0;overflow:hidden"><ul class="tiplist">' + T.map(function (x) { return '<li><button type="button" data-tip="' + x.id + '" aria-current="' + (x.id === tipSel) + '"><time>' + FS.ago(x.at) + '</time> <span class="pill pill--' + x.status + '">' + lab[x.status] + '</span><p>' + esc(x.text) + '</p></button></li>'; }).join('') + '</ul></div>' +
        '<section class="panel tipview">' + (t ? '<p class="kbd" style="margin:0 0 10px">Received ' + FS.short(t.at) + ' at ' + FS.clock(t.at) + ' · <span class="pill pill--' + t.status + '">' + lab[t.status] + '</span></p><blockquote>' + esc(t.text) + '</blockquote><dl><dt>School</dt><dd>' + esc(t.school || 'Not given') + '</dd><dt>Coach</dt><dd>' + esc(t.coach || 'Not given') + '</dd><dt>Contact</dt><dd>' + esc(t.contact || 'Anonymous') + '</dd></dl>' +
          '<div class="btns"><a class="btn" href="#/story/new?tip=' + t.id + '">Start a story from this tip</a><button class="btn btn--ghost" type="button" data-act="tip-status" data-id="' + t.id + '" data-s="working">Mark working</button><button class="btn btn--ghost" type="button" data-act="tip-status" data-id="' + t.id + '" data-s="done">Mark handled</button><button class="btn btn--ghost" type="button" data-act="tip-del" data-id="' + t.id + '" style="color:var(--flag)">Delete</button></div>' : '') + '</section></div>'
        : '<section class="panel"><p class="empty">No tips. When readers use Send a tip, they show up here.</p></section>'));
  };

  var forumTab = 'reports';
  V.forum = function () {
    var R = db().reports.filter(function (r) { return r.status === 'open'; });
    var threads = db().threads.filter(function (t) { return !t.removed; });
    shell('Staff Room', '<a class="btn btn--ghost btn--sm hide-s" href="' + BASE + '#/forum" target="_blank" rel="noopener">Open the Staff Room</a>',
      '<section class="panel"><div class="tabs" role="tablist"><button type="button" role="tab" data-ftab="reports" aria-selected="' + (forumTab === 'reports') + '">Reports (' + R.length + ')</button><button type="button" role="tab" data-ftab="threads" aria-selected="' + (forumTab === 'threads') + '">Threads (' + threads.length + ')</button></div>' +
      (forumTab === 'reports' ? (R.length ? R.map(function (r) {
        var p = db().posts.find(function (x) { return x.id === r.post; }) || {}, m = FS.member(p.by), t = db().threads.find(function (x) { return x.id === p.thread; }) || {};
        return '<div style="padding:14px 0;border-bottom:1px solid var(--rule)"><p class="kbd" style="margin:0">Reported ' + FS.ago(r.at) + ' · ' + esc(r.reason) + ' · in <a class="link" href="' + BASE + '#/forum/t/' + t.id + '" target="_blank" rel="noopener">' + esc(t.title || 'thread') + '</a></p>' +
          '<p style="margin:6px 0;font-size:16px"><b>' + esc(m.handle) + ':</b> ' + esc(p.text || '') + '</p><div class="btns"><button class="btn btn--sm btn--ghost" type="button" data-act="rep-keep" data-id="' + r.id + '">Keep post</button><button class="btn btn--sm btn--danger" type="button" data-act="rep-remove" data-id="' + r.id + '">Remove post</button>' + (m.id !== 'staff' ? '<button class="tbtn tbtn--red" type="button" data-act="ban" data-id="' + m.id + '">' + (m.banned ? 'Unban' : 'Ban') + ' ' + esc(m.handle) + '</button>' : '') + '</div></div>';
      }).join('') : '<p class="empty">No open reports. Readers can report any post from the Staff Room.</p>')
      : '<div class="tbl-wrap"><table class="tbl tbl--cards"><thead><tr><th>Thread</th><th>Replies</th><th>Views</th><th>Last post</th><th></th></tr></thead><tbody>' + threads.map(function (t) {
        var ps = db().posts.filter(function (p) { return p.thread === t.id; }), last = ps.reduce(function (a, p) { return p.at > a ? p.at : a; }, t.at);
        var cat = FS.forumCats.find(function (c) { return c.id === t.cat; }) || {};
        return '<tr><td><a class="ttl" href="' + BASE + '#/forum/t/' + t.id + '" target="_blank" rel="noopener">' + esc(t.title) + '</a><div class="meta">' + esc(cat.name || '') + (t.pinned ? ' · Pinned' : '') + (t.locked ? ' · Locked' : '') + '</div></td><td data-l="Replies">' + Math.max(0, ps.length - 1) + '</td><td data-l="Views">' + (t.views || 0).toLocaleString() + '</td><td data-l="Last post" class="meta">' + FS.ago(last) + '</td>' +
          '<td class="acts"><button class="tbtn" type="button" data-act="t-pin" data-id="' + t.id + '">' + (t.pinned ? 'Unpin' : 'Pin') + '</button><button class="tbtn" type="button" data-act="t-lock" data-id="' + t.id + '">' + (t.locked ? 'Unlock' : 'Lock') + '</button><button class="tbtn tbtn--red" type="button" data-act="t-rm" data-id="' + t.id + '">Remove</button></td></tr>';
      }).join('') + '</tbody></table></div>') + '</section>');
  };

  var memF = { q: '', plan: '' };
  V.members = function () {
    var M = db().members, prem = M.filter(function (m) { return m.plan === 'premium'; }).length;
    shell('Members', '', '<div class="tiles" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="tile"><b>' + M.length + '</b><span>members in this demo</span></div><div class="tile"><b>' + prem + '</b><span>Premium</span></div><div class="tile"><b>' + M.filter(function (m) { return m.banned; }).length + '</b><span>banned from posting</span></div></div>' +
      '<section class="panel"><div class="filters"><label class="sr" for="mq">Search members</label><input class="input" id="mq" type="search" placeholder="Name, handle or job" value="' + esc(memF.q) + '" data-filter="members"><label class="sr" for="mp">Plan</label><select class="select" id="mp" data-filter="plan"><option value="">All plans</option><option value="premium"' + (memF.plan === 'premium' ? ' selected' : '') + '>Premium</option><option value="free"' + (memF.plan === 'free' ? ' selected' : '') + '>Free</option></select></div><div id="mlist"></div></section>');
    drawMembers();
  };
  function drawMembers() {
    var q = memF.q.toLowerCase(), rows = db().members.filter(function (m) { return (!memF.plan || m.plan === memF.plan) && (!q || (m.name + ' ' + m.handle + ' ' + m.title).toLowerCase().indexOf(q) > -1); });
    d.getElementById('mlist').innerHTML = '<div class="tbl-wrap"><table class="tbl tbl--cards"><thead><tr><th>Member</th><th>Job</th><th>Plan</th><th>Joined</th><th>Posts</th><th></th></tr></thead><tbody>' + rows.map(function (m) {
      return '<tr><td><b>' + esc(m.name) + '</b><div class="meta">@' + esc(m.handle) + (m.banned ? ' · <span style="color:var(--flag)">Banned</span>' : '') + '</div></td><td data-l="Job">' + esc(m.title) + ' · ' + esc(m.level) + '</td><td data-l="Plan"><span class="pill ' + (m.plan === 'premium' ? 'pill--premium' : 'pill--draft') + '">' + (m.plan === 'premium' ? 'Premium' : 'Free') + '</span></td><td data-l="Joined" class="meta">' + esc(m.joined) + '</td><td data-l="Posts">' + (m.posts || 0) + '</td>' +
        '<td class="acts"><button class="tbtn" type="button" data-act="plan" data-id="' + m.id + '">' + (m.plan === 'premium' ? 'Set free' : 'Give Premium') + '</button><button class="tbtn tbtn--red" type="button" data-act="ban" data-id="' + m.id + '">' + (m.banned ? 'Unban' : 'Ban') + '</button></td></tr>';
    }).join('') + '</tbody></table></div>' + (rows.length ? '' : '<p class="empty">No members match.</p>');
  }

  function notFound() { shell('Not found', '', '<section class="panel"><p>That item doesn’t exist. It may have been deleted.</p><a class="btn" href="#/">Back to Today</a></section>'); }

  /* ---------------------------------------------------------------- events */
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act],[data-tab],[data-board],[data-ltab],[data-ftab],[data-tip]'); if (!t) return;
    if (t.hasAttribute('data-tab')) { storyF.tab = t.getAttribute('data-tab'); history.replaceState(null, '', '#/stories'); return V.stories(); }
    if (t.hasAttribute('data-board') && t.getAttribute('role') === 'tab') { trackF.board = t.getAttribute('data-board'); return V.carousel(); }
    if (t.hasAttribute('data-ltab')) { listTab = t.getAttribute('data-ltab'); return V.listings(); }
    if (t.hasAttribute('data-ftab')) { forumTab = t.getAttribute('data-ftab'); return V.forum(); }
    if (t.hasAttribute('data-tip')) { tipSel = t.getAttribute('data-tip'); return V.tips(); }
    var a = t.getAttribute('data-act'), id = t.getAttribute('data-id'), D = db();
    var find = function (arr) { return arr.find(function (x) { return x.id === id; }); };
    if (!a) return;
    if (a === 'menu') return openMenu();
    if (a === 'staff-in') { FS.signIn(FS.personas.find(function (p) { return p.role === 'staff'; })); return; }
    if (a === 'signout') { FS.signOut(); return; }
    if (a === 'ed-draft') return publish(true);
    if (a === 'ed-publish') return publish(false);
    if (a === 'lib') return libModal();
    if (a === 'rm-photo') return setPhoto(null);
    if (a === 'feature') { var s = find(D.stories), on = !s.featured; D.stories.forEach(function (x) { x.featured = on && x === s; }); FS.save(); FS.toast(on ? 'This is now the lead story on the front page.' : 'Lead slot cleared. The newest story with a photo leads.'); return drawStories(); }
    if (a === 'del-story') { var ds = find(D.stories); if (!w.confirm('Delete “' + (ds.title || 'Untitled') + '”? This can’t be undone.')) return; D.stories.splice(D.stories.indexOf(ds), 1); FS.log('Deleted: ' + ds.title); FS.save(); FS.toast('Story deleted.'); return drawStories(); }
    if (a === 'del-row') { var arr = t.getAttribute('data-board') === 'coord' ? D.coord : D.carousel, r = find(arr); if (!w.confirm('Remove ' + r.team + ' from the tracker?')) return; arr.splice(arr.indexOf(r), 1); FS.save(); FS.toast('Removed from the tracker.'); return render(); }
    if (a === 'edit-q') { var q = find(D.quick), nt = w.prompt('Edit the Scoop', q.text); if (nt != null && nt.trim()) { q.text = nt.trim(); FS.save(); FS.toast('Scoop updated.'); render(); } return; }
    if (a === 'prem-q') { var pq = find(D.quick); pq.premium = !pq.premium; FS.save(); FS.toast(pq.premium ? 'Now Premium first.' : 'Now free for everyone.'); return render(); }
    if (a === 'del-q') { var dq = find(D.quick); D.quick.splice(D.quick.indexOf(dq), 1); FS.save(); FS.toast('Scoop removed from the site.'); return render(); }
    if (a === 'approve' || a === 'reject') {
      var p = find(D.pending); D.pending.splice(D.pending.indexOf(p), 1);
      if (a === 'approve') {
        var posted = FS.short(now());
        if (p.kind === 'job') D.jobs.unshift({ id: FS.uid('j'), title: p.title, school: p.school, level: p.level, state: p.state, cat: p.cat, posted: posted, fresh: true });
        else D.openDates.unshift({ id: FS.uid('o'), school: p.school, level: p.level, state: p.state, dates: p.dates, posted: posted });
        FS.log('Approved: ' + (p.title || p.school));
      }
      FS.save(); FS.toast(a === 'approve' ? 'Approved. It’s live on the site.' : 'Rejected. It won’t be posted.'); return render();
    }
    if (a === 'rm-job') { D.jobs.splice(D.jobs.indexOf(find(D.jobs)), 1); FS.save(); FS.toast('Job taken down.'); return render(); }
    if (a === 'rm-date') { D.openDates.splice(D.openDates.indexOf(find(D.openDates)), 1); FS.save(); FS.toast('Open date taken down.'); return render(); }
    if (a === 'tip-status') { find(D.tips).status = t.getAttribute('data-s'); FS.save(); FS.toast(t.getAttribute('data-s') === 'done' ? 'Marked handled.' : 'Marked working.'); return render(); }
    if (a === 'tip-del') { if (!w.confirm('Delete this tip?')) return; D.tips.splice(D.tips.indexOf(find(D.tips)), 1); tipSel = null; FS.save(); FS.toast('Tip deleted.'); return render(); }
    if (a === 'rep-keep' || a === 'rep-remove') {
      var rp = find(D.reports); rp.status = 'closed';
      if (a === 'rep-remove') { var post = D.posts.find(function (x) { return x.id === rp.post; }); if (post) post.removed = true; FS.log('Post removed after report'); }
      FS.save(); FS.toast(a === 'rep-remove' ? 'Post removed from the Staff Room.' : 'Report closed. The post stays up.'); return render();
    }
    if (a === 'ban') { var m = D.members.find(function (x) { return x.id === id; }); if (!m) return; m.banned = !m.banned; FS.save(); FS.toast(m.banned ? m.handle + ' can no longer post.' : m.handle + ' can post again.'); return render(); }
    if (a === 'plan') { var pm = find(D.members); pm.plan = pm.plan === 'premium' ? 'free' : 'premium'; FS.save(); FS.toast(pm.name + ' is now ' + (pm.plan === 'premium' ? 'Premium.' : 'on a free account.')); return render(); }
    if (a === 't-pin' || a === 't-lock' || a === 't-rm') {
      var th = find(D.threads);
      if (a === 't-pin') th.pinned = !th.pinned; else if (a === 't-lock') th.locked = !th.locked; else { if (!w.confirm('Remove “' + th.title + '” from the Staff Room?')) return; th.removed = true; }
      FS.save(); FS.toast(a === 't-rm' ? 'Thread removed.' : a === 't-pin' ? (th.pinned ? 'Pinned to the top.' : 'Unpinned.') : (th.locked ? 'Locked. No new replies.' : 'Unlocked.')); return render();
    }
  });

  d.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-act-toggle')) { var box = t.closest('form').querySelector('[data-tracker]'); if (box) box.classList.toggle('is-on', t.checked); }
    if (t.getAttribute('data-act-file') === 'upload') upload(t.files[0]);
    if (t.hasAttribute('data-field')) {
      var tr = t.closest('[data-row]'), arr = tr.getAttribute('data-board') === 'coord' ? db().coord : db().carousel;
      var row = arr.find(function (x) { return x.id === tr.getAttribute('data-row'); });
      row[t.getAttribute('data-field')] = t.value.trim(); row.at = now();
      if (t.getAttribute('data-field') === 'new' && t.value.trim() && row.status !== 'HIRED') { row.status = 'HIRED'; var sel = tr.querySelector('[data-field=status]'); if (sel) sel.value = 'HIRED'; }
      FS.log('Tracker updated: ' + row.team); FS.save(); FS.toast(row.team + ' updated on the site.');
    }
    if (t.getAttribute('data-filter') === 'plan') { memF.plan = t.value; drawMembers(); }
  });
  d.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-filter');
    if (k === 'stories') { storyF.q = e.target.value; drawStories(); }
    if (k === 'track') { trackF.q = e.target.value; drawTrack(); }
    if (k === 'members') { memF.q = e.target.value; drawMembers(); }
  });
  d.addEventListener('submit', function (e) {
    var f = e.target, k = f.getAttribute('data-form'); if (!k) return;
    e.preventDefault();
    if (k === 'quick') submitQuick(f);
    if (k === 'addmv') {
      var board = f.board.value;
      upsertTracker(board, { team: f.team.value.trim(), level: f.level.value, old: f.old.value.trim(), status: f.status.value, new: f.new.value.trim(), where: f.where.value.trim(), side: f.side.value });
      trackF.board = board; FS.log('Tracker change added: ' + f.team.value.trim()); FS.save(); FS.toast(f.team.value.trim() + ' is at the top of the board.'); render();
    }
  });

  function openMenu() {
    var sn = d.getElementById('sn'); sn.classList.add('is-open');
    var sc = d.createElement('div'); sc.className = 'scrim'; d.body.appendChild(sc);
    function close() { sn.classList.remove('is-open'); sc.remove(); }
    sc.addEventListener('click', close); sn.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
    var first = sn.querySelector('a'); if (first) first.focus();
  }

  /* ---------------------------------------------------------------- router */
  function render() {
    if (!staff()) return gate();
    var r = route(), path = r.split('?')[0], qs = r.split('?')[1] || '', parts = path.split('/');
    d.title = 'The Desk | FootballScoop';
    if (!path) V.today();
    else if (parts[0] === 'stories') V.stories(qs);
    else if (parts[0] === 'story') V.story(parts[1] || 'new');
    else if (parts[0] === 'scoop') V.scoop();
    else if (parts[0] === 'carousel') V.carousel();
    else if (parts[0] === 'listings') V.listings();
    else if (parts[0] === 'tips') V.tips();
    else if (parts[0] === 'forum') V.forum();
    else if (parts[0] === 'members') V.members();
    else notFound();
  }
  w.addEventListener('hashchange', function () { render(); w.scrollTo(0, 0); });
  FS.on(function (why) {
    // Don't redraw the editor under someone typing; everything else follows other tabs.
    if (why === 'remote' && route().indexOf('story/') === 0) return;
    render();
  });
  if (/[?&]demo=1/.test(location.search) && !staff()) FS.signIn(FS.personas.find(function (p) { return p.role === 'staff'; }));
  FS.conceptBar(BASE, 'desk');
  render();
})(window, document);
