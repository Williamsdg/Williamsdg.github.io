/* FootballScoop concept: the public site. Hash routes, one store (shared/store.js). */
(function (w, d) {
  'use strict';
  var BASE = './';
  var esc = FS.esc, db = function () { return FS.db; };
  var app = d.getElementById('app');
  var mastEl = d.getElementById('mast');

  var I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>'
  };

  var NAV = [
    { href: '#/feed/scoop', label: 'The Scoop', key: 'feed/scoop' },
    { href: '#/carousel', label: 'Carousel', key: 'carousel', red: true },
    { href: '#/carousel/coordinators', label: 'Coordinators', key: 'carousel/coordinators', red: true },
    { href: '#/feed/hs', label: 'High school', key: 'feed/hs' },
    { href: '#/feed/strength', label: 'Strength', key: 'feed/strength' },
    { href: '#/feed/news', label: 'News', key: 'feed/news' },
    { href: '#/jobs', label: 'Jobs', key: 'jobs' },
    { href: '#/open-dates', label: 'Open dates', key: 'open-dates' },
    { href: '#/forum', label: 'Staff Room', key: 'forum' }
  ];

  /* ---------------------------------------------------------------- session */
  function me() { return FS.session(); }
  function premium() { var s = me(); return !!(s && s.plan === 'premium'); }
  function staff() { var s = me(); return !!(s && s.role === 'staff'); }
  function myId() { var s = me(); return s ? (s.memberId || (s.role === 'staff' ? 'staff' : s.id)) : null; }

  /* ---------------------------------------------------------------- masthead */
  function route() { return (location.hash || '#/').replace(/^#\/?/, ''); }
  function current(key) {
    var r = route().split('?')[0];
    if (key === 'carousel') return r === 'carousel';
    return r === key || r.indexOf(key + '/') === 0;
  }
  function renderMast() {
    var s = me();
    var who = s ? '<button class="who" type="button" data-act="account-menu" aria-label="Your account"><span class="av' + (s.role === 'staff' ? ' av--staff' : '') + '">' + esc(FS.initials(s.name)) + '</span><span class="who__name">' + esc(s.name.split(' ')[0]) + '</span></button>'
      : '<button class="btn btn--sm mast__signin" type="button" data-act="signin">Sign in</button>';
    mastEl.innerHTML = '<div class="wrap mast__row">' +
      '<a class="mast__logo" href="#/" aria-label="FootballScoop home"><img src="' + BASE + 'assets/img/fs-logo.svg" alt="FootballScoop" width="190" height="49"><span class="mast__tag">Since 1999, the premier source for coaching information</span></a>' +
      '<nav class="mast__nav" aria-label="Sections"><ul>' + NAV.map(function (n) {
        return '<li><a href="' + n.href + '"' + (n.red ? ' class="is-red"' : '') + (current(n.key) ? ' aria-current="page"' : '') + '>' + n.label + '</a></li>';
      }).join('') + '</ul></nav>' +
      '<div class="mast__tools"><a class="ibtn" href="#/search" aria-label="Search">' + I.search + '</a>' +
      '<a class="btn btn--ghost btn--sm mast__tip" href="#/tips">Send a tip</a>' + who +
      '<button class="ibtn mast__menu" type="button" data-act="drawer" aria-label="Menu">' + I.menu + '</button></div></div>';
    d.body.classList.toggle('is-premium', premium());
  }

  function drawer() {
    var el = d.createElement('div');
    el.className = 'drawer';
    el.innerHTML = '<div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Menu"><button class="x" type="button" aria-label="Close menu">&times;</button><ul>' +
      NAV.map(function (n) { return '<li><a href="' + n.href + '">' + n.label + '</a></li>'; }).join('') +
      '<li><a href="#/search">Search</a></li><li><a href="#/tips">Send a tip <small>Anonymous</small></a></li></ul><div class="drawer__foot">' +
      (me() ? '<a class="btn btn--light" href="#/account">Your account</a>' : '<button class="btn btn--light" type="button" data-act="signin">Sign in</button>') +
      '<a class="btn btn--line-light" href="' + BASE + 'desk/">Staff: open the Desk</a></div></div>';
    d.body.appendChild(el);
    function close() { el.remove(); d.removeEventListener('keydown', k); }
    function k(e) { if (e.key === 'Escape') close(); }
    d.addEventListener('keydown', k);
    el.addEventListener('click', function (e) { if (e.target === el || e.target.closest('.x') || e.target.closest('a') || e.target.closest('[data-act]')) close(); });
    el.querySelector('.x').focus();
  }

  /* ---------------------------------------------------------------- pieces */
  function img(s, small, cls, alt) {
    var u = FS.imgUrl(BASE, s, small);
    return u ? '<img class="' + (cls || '') + '" src="' + esc(u) + '" alt="' + esc(alt == null ? '' : alt) + '" loading="lazy" decoding="async">' : '';
  }
  function feedLink(id) { var f = FS.feed(id); return '<a class="wi__feed' + (id === 'carousel' || id === 'coord' ? ' is-red' : '') + '" href="#/feed/' + f.id + '">' + esc(f.name) + '</a>'; }

  function moveRow(c, i, kind) {
    var open = !c.new;
    var label = c.status === 'INTERIM' ? 'Interim' : c.status === 'SEARCHING' ? 'Searching' : 'Open';
    var linked = c.storySlug || storyFor(c.team);
    var newPlate = open ? '<span class="plate plate--open">' + label + '</span>'
      : (linked ? '<a class="plate plate--new" style="--i:' + i + '" href="#/story/' + esc(linked) + '">' + esc(c.new) + '</a>' : '<span class="plate plate--new" style="--i:' + i + '">' + esc(c.new) + '</span>');
    var meta = kind === 'coord' ? [c.side, c.level, c.where].filter(Boolean).join(' · ') : [c.level, c.where].filter(Boolean).join(' · ');
    return '<div class="mv"><div class="mv__team"><b>' + esc(c.team) + '</b><span>' + esc(meta) + '</span></div>' +
      '<div class="mv__swap"><span class="plate plate--old" title="Previous">' + esc(c.old || '—') + '</span><span class="mv__arrow" aria-label="replaced by">&rarr;</span>' + newPlate + '</div>' +
      '<span class="stamp ' + FS.statusClass(c.status) + '" style="--i:' + i + '">' + esc(c.status) + '</span></div>';
  }
  var storyCache = null;
  function storyFor(team) {
    if (!storyCache) {
      storyCache = {};
      FS.live().forEach(function (s) { if (s.school && !storyCache[s.school]) storyCache[s.school] = s.slug; });
    }
    return storyCache[team] || null;
  }

  var boardState = { kind: 'head', level: 'All' };
  function boardRows(kind, level, limit) {
    var rows = kind === 'coord' ? db().coord : db().carousel;
    if (level && level !== 'All') rows = rows.filter(function (c) { return c.level === level; });
    return limit ? rows.slice(0, limit) : rows;
  }
  function boardHTML(snap) {
    var k = boardState.kind, rows = boardRows(k, boardState.level, 7);
    var total = (k === 'coord' ? db().coord : db().carousel).length;
    var lv = ['All'].concat(k === 'coord' ? ['FBS', 'FCS', 'D-II', 'NFL'] : FS.LEVELS);
    return '<section class="board on-pine' + (snap ? ' is-snapping' : '') + '" aria-labelledby="bh">' +
      '<div class="board__head"><div><h2 id="bh">26&ndash;27 Carousel</h2><p>Every change, updated as it breaks</p></div><div class="board__count"><b>' + total + '</b>' + (k === 'coord' ? 'coordinator changes' : 'head coach changes') + '</div></div>' +
      '<div class="seg" role="group" aria-label="Tracker"><button type="button" data-board-kind="head" aria-pressed="' + (k === 'head') + '">Head coaches</button><button type="button" data-board-kind="coord" aria-pressed="' + (k === 'coord') + '">Coordinators</button></div>' +
      '<div class="lvls" role="group" aria-label="Level">' + lv.map(function (l) { return '<button type="button" data-board-level="' + l + '" aria-pressed="' + (boardState.level === l) + '">' + l + '</button>'; }).join('') + '</div>' +
      '<div class="board__rows">' + (rows.length ? rows.map(function (c, i) { return moveRow(c, i, k); }).join('') : '<p class="empty">No changes at this level yet.</p>') + '</div>' +
      '<div class="board__foot"><span>Newest first</span><a href="#/carousel' + (k === 'coord' ? '/coordinators' : '') + '">Full tracker</a></div></section>';
  }

  function quickHTML(q, cls) {
    var lockedQ = q.premium && !premium();
    var body = '<b>' + esc(q.school) + (q.tag ? ' (' + esc(q.tag) + ')' : '') + ':</b> ' + esc(q.text);
    return '<article class="wi wi--quick ' + (cls || '') + '"><time datetime="' + esc(q.at) + '">' + FS.clock(q.at) + '</time><div>' + feedLink(q.feed) +
      (lockedQ ? '<div class="wi__body locked"><p class="blur" aria-hidden="true">' + body + '</p><div class="lockbar">' + I.lock + '<span>Premium Scoop. </span><button class="link" style="border:0;background:none;padding:0;cursor:pointer;font:inherit;font-weight:650" type="button" data-act="premium">Go Premium to read it</button></div></div>'
        : '<div class="wi__body"><p>' + body + (q.storySlug ? ' <a class="link" href="#/story/' + esc(q.storySlug) + '">More on the hires</a>' : '') + '</p></div>') +
      '<div class="wi__by">' + (q.premium ? 'Premium · ' : '') + esc(q.author || 'FootballScoop') + '</div></div></article>';
  }
  function storyRow(s) {
    return '<article class="wi"><time datetime="' + esc(s.published) + '">' + FS.clock(s.published) + '</time><div>' + feedLink(s.feed) + (s.premium ? ' <span class="chip chip--gold" style="min-height:20px;font-size:12px">Premium</span>' : '') +
      '<h3><a href="#/story/' + esc(s.slug) + '">' + esc(s.title) + '</a></h3><p>' + esc(s.dek) + '</p><div class="wi__by">By ' + esc(s.author) + '</div></div>' +
      (s.img ? '<a href="#/story/' + esc(s.slug) + '" tabindex="-1" aria-hidden="true">' + img(s, true, 'wi__img') + '</a>' : '<span></span>') + '</article>';
  }
  function wireItems(filter) {
    var items = FS.live().map(function (s) { return { t: s.published, s: s }; })
      .concat(db().quick.filter(function (q) { return new Date(q.at).getTime() <= Date.now(); }).map(function (q) { return { t: q.at, q: q }; }));
    if (filter) items = items.filter(filter);
    return items.sort(function (a, b) { return new Date(b.t) - new Date(a.t); });
  }
  function wireHTML(items, n) {
    var out = '', lastDay = '', ads = 0;
    items.slice(0, n).forEach(function (it, i) {
      var k = FS.dayKey(it.t);
      if (k !== lastDay) { out += '<h3 class="wire__day">' + FS.day(it.t) + '</h3>'; lastDay = k; }
      out += it.s ? storyRow(it.s) : quickHTML(it.q);
      if (i === 5 && !ads++) out += '<div class="adslot adslot--wide" role="note">Advertisement<br>Premium members never see this slot</div>';
    });
    return out || '<p class="empty">Nothing here yet.</p>';
  }

  function threadStats(t) {
    var ps = db().posts.filter(function (p) { return p.thread === t.id; });
    var last = ps.reduce(function (m, p) { return p.at > m ? p.at : m; }, t.at);
    return { replies: Math.max(0, ps.length - 1), last: last, n: ps.length };
  }
  function threadRow(t) {
    var st = threadStats(t), by = FS.member(t.by), cat = FS.forumCats.find(function (c) { return c.id === t.cat; }) || {};
    return '<a class="thr" href="#/forum/t/' + t.id + '"><div><div class="thr__cat">' + esc(cat.name || '') + '</div><h3>' + (t.pinned ? '<span class="pin">Pinned</span>' : '') + (t.locked ? '<span class="pin" style="background:var(--slate)">Locked</span>' : '') + esc(t.title) + '</h3>' +
      '<div class="thr__meta">Started by ' + esc(by.handle) + ' · last reply ' + FS.ago(st.last) + '</div></div><div class="thr__n"><b>' + st.replies + '</b>' + (st.replies === 1 ? 'reply' : 'replies') + '</div></a>';
  }
  function sortedThreads(cat) {
    return db().threads.filter(function (t) { return !t.removed && (!cat || t.cat === cat); })
      .sort(function (a, b) { return (b.pinned - a.pinned) || (threadStats(b).last > threadStats(a).last ? 1 : -1); });
  }

  /* ---------------------------------------------------------------- views */
  var V = {};
  var wireN = 14, snapped = false;

  V.home = function () {
    var live = FS.live();
    var lead = live.find(function (s) { return s.featured; }) || live.find(function (s) { return s.img; }) || live[0];
    var q = db().quick.slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    var ji = q.slice(0, 5).map(function (x) {
      return '<a class="ji" href="#/feed/' + x.feed + '"><time>' + FS.ago(x.at) + ' · ' + esc(FS.feed(x.feed).short) + '</time><p><b>' + esc(x.school) + ':</b> ' + (x.premium && !premium() ? 'Premium Scoop. Members read it first.' : esc(x.text)) + '</p></a>';
    }).concat(db().carousel.filter(function (c) { return c.new; }).slice(0, 6).map(function (c) {
      return '<a class="ji" href="#/carousel"><time>On the board · ' + esc(c.level) + '</time><p><b>' + esc(c.team) + ':</b> ' + esc(c.old) + ' &rarr; ' + esc(c.new) + '</p></a>';
    })).join('');
    var jobs = db().jobs.slice(0, 5), od = db().openDates.slice(0, 3);
    var mr = live.filter(function (s) { return s.mostRead; }).sort(function (a, b) { return a.mostRead - b.mostRead; }).slice(0, 10);
    var snap = !snapped && !w.matchMedia('(prefers-reduced-motion: reduce)').matches; snapped = true;

    app.innerHTML =
      '<section class="hero"><div class="wrap hero__grid">' +
        (lead ? '<a class="lead" href="#/story/' + esc(lead.slug) + '"><div class="lead__img">' + img(lead, false, '', '') + '</div>' +
          '<div class="lead__kicker"><span class="chip' + (lead.feed === 'carousel' || lead.feed === 'coord' ? ' chip--red' : '') + '">' + esc(lead.school || FS.feed(lead.feed).short) + '</span><span>' + FS.ago(lead.published) + '</span></div>' +
          '<h1>' + esc(lead.title) + '</h1><p>' + esc(lead.dek) + '</p><div class="lead__by">By ' + esc(lead.author) + '</div></a>' : '<div></div>') +
        '<div id="board">' + boardHTML(snap) + '</div>' +
      '</div></section>' +
      '<section class="justin" aria-label="Just in"><div class="wrap justin__row"><div class="justin__lab"><span class="dot" aria-hidden="true"></span>Just in</div>' + ji + '</div></section>' +
      '<div class="wrap home"><section aria-labelledby="lt"><div class="h-row"><h2 class="h-sec" id="lt">Latest<small>Stories and Scoop posts, newest first</small></h2><a class="link" href="#/feed/scoop">All of The Scoop</a></div>' +
        '<div id="wire">' + wireHTML(wireItems(), wireN) + '</div>' +
        (wireItems().length > wireN ? '<button class="btn btn--ghost more-btn" type="button" data-act="more">Show more</button>' : '') + '</section>' +
        '<aside class="rail" aria-label="Jobs, open dates and most read">' +
          '<section class="rbox"><h2>Jobs</h2><p>' + db().jobs.length + ' open coaching jobs</p>' + jobs.map(function (j) { return '<a class="rjob" href="#/jobs"><b>' + esc(j.title) + '</b><span>' + esc(j.school) + ' · ' + esc(j.level) + (j.state ? ' · ' + esc(j.state) : '') + '</span></a>'; }).join('') +
            '<a class="btn btn--ink" href="#/jobs">Browse every job</a></section>' +
          '<div class="adslot" role="note">Advertisement<br>Premium members never see this slot</div>' +
          '<section class="rbox"><h2>Open dates</h2><p>Programs looking for a game</p>' + od.map(function (o) { return '<a class="rjob" href="#/open-dates"><b>' + esc(o.school) + '</b><span>' + esc(o.level) + ' · ' + esc(o.dates.split(/,(?= [A-Z][a-z]{2} )/)[0]) + '</span></a>'; }).join('') +
            '<a class="btn btn--ghost" href="#/open-dates">See all open dates</a></section>' +
          '<section class="rbox"><h2>Most read this week</h2><ol class="mr">' + mr.map(function (s) { return '<li><a href="#/story/' + esc(s.slug) + '">' + esc(s.title) + '</a></li>'; }).join('') + '</ol></section>' +
        '</aside></div>' +
      '<section class="band band--chalk"><div class="wrap room"><div class="room__intro"><h2 class="h-sec">Staff Room</h2><p>The FootballScoop forum for coaches and staff. Talk jobs, film, scheduling and the carousel with people who do the work.</p>' +
        '<button class="btn" type="button" data-act="new-thread">Start a thread</button> <a class="btn btn--ghost" href="#/forum">Open the Staff Room</a></div>' +
        '<div>' + sortedThreads().slice(0, 4).map(threadRow).join('') + '</div></div></section>' +
      subBand();
  };

  function subBand() {
    return '<section class="sub"><div class="wrap sub__grid"><div><h2>Get FootballScoop in your inbox</h2><p>Most-read and featured stories, Tuesdays and Fridays at 8 a.m. Free.</p>' +
      '<form data-form="news"><label class="sr" for="nl">Email address</label><input class="input" id="nl" type="email" placeholder="Your email" autocomplete="email" required><button class="btn btn--light" type="submit">Sign up</button></form></div>' +
      '<div class="sub__prem"><h2>Go Premium</h2><ul class="perks">' +
      ['No ads in stories, at the top or down the side', 'Premium feeds and Scoop posts the moment they post', 'Pay, details and how to apply for every job', 'Contacts and details for every open date']
        .map(function (p) { return '<li>' + I.check + '<span>' + p + '</span></li>'; }).join('') +
      '</ul>' + (premium() ? '<p>You have Premium on this demo account.</p>' : '<button class="btn btn--light" type="button" data-act="premium">Go Premium</button>') + '</div></div></section>';
  }

  V.story = function (slug) {
    var s = FS.story(slug);
    if (!s || ((s.status !== 'published' || new Date(s.published).getTime() > Date.now()) && !staff())) { return notFound('That story isn’t published.'); }
    d.title = s.title + ' | FootballScoop';
    var gated = s.premium && !premium();
    var paras = gated ? s.body.slice(0, 2) : s.body;
    var related = FS.live().filter(function (x) { return x.feed === s.feed && x.slug !== s.slug; }).slice(0, 4);
    var rows = db().carousel.filter(function (c) { return s.school && c.team === s.school; }).map(function (c) { return { c: c, k: 'head' }; })
      .concat(db().coord.filter(function (c) { return s.school && c.team === s.school; }).map(function (c) { return { c: c, k: 'coord' }; }));
    var th = db().threads.find(function (t) { return t.storySlug === s.slug && !t.removed; });
    var saved = isSaved(s.slug);
    var words = s.body.join(' ').split(/\s+/).length;

    app.innerHTML = '<article class="story"><div class="wrap">' +
      (s.status !== 'published' || new Date(s.published).getTime() > Date.now() ? '<p class="notice">Staff preview: readers can’t see this story yet.</p>' : '') +
      '<header class="story__head"><div class="story__kick">' + feedLink(s.feed) + (s.school ? '<span>' + esc(s.school) + '</span>' : '') + (s.premium ? '<span class="chip chip--gold">Premium</span>' : '') + '</div>' +
      '<h1>' + esc(s.title) + '</h1><div class="story__by"><span>By <b>' + esc(s.author) + '</b></span><span>' + FS.short(s.published) + ' · ' + FS.clock(s.published) + '</span><span>' + Math.max(1, Math.round(words / 230)) + ' min read</span>' +
      '<span class="story__acts"><button class="btn btn--ghost btn--sm" type="button" data-act="save" data-slug="' + esc(s.slug) + '" aria-pressed="' + saved + '">' + (saved ? 'Saved' : 'Save') + '</button><button class="btn btn--ghost btn--sm" type="button" data-act="share">Copy link</button></span></div></header>' +
      (s.img ? img(s, false, 'story__img', s.title) : '') +
      '<div class="story__grid"><div><div class="prose">' + paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
      (gated ? '<div class="wall"><div class="wall__box"><h2>This is a Premium story</h2><p>Premium members get the full story, every premium feed and complete job details, with no ads.</p><button class="btn btn--light" type="button" data-act="premium">Go Premium</button> <button class="btn btn--line-light" type="button" data-act="signin">I already have Premium</button></div></div>' : '') +
      (s.source && !gated ? '<p class="src">Concept note: text and photo are from this story on footballscoop.com, shown here to demonstrate the new layout.</p>' : '') +
      '<section class="disc" aria-labelledby="dh"><h2 class="h-sec" id="dh" style="font-size:34px">Discussion</h2>' + discussion(s, th) + '</section></div>' +
      '<aside class="aside">' +
        (rows.length ? '<section class="board on-pine"><div class="board__head"><div><h2>On the board</h2><p>From the 26&ndash;27 tracker</p></div></div>' + rows.map(function (r, i) { return moveRow(r.c, i, r.k); }).join('') + '<div class="board__foot"><a href="#/carousel">Full tracker</a></div></section>' : '') +
        (related.length ? '<section class="rbox"><h2>More in ' + esc(FS.feed(s.feed).short) + '</h2>' + related.map(function (r) { return '<a class="rjob" href="#/story/' + esc(r.slug) + '"><b style="font-family:var(--read);font-stretch:100%;font-weight:600">' + esc(r.title) + '</b><span>' + FS.ago(r.published) + '</span></a>'; }).join('') + '</section>' : '') +
        '<div class="adslot" role="note">Advertisement<br>Premium members never see this slot</div>' +
        '<section class="side-card"><h2>Know something?</h2><p>All tips remain anonymous and confidential.</p><a class="btn btn--ink" href="#/tips">Send a tip</a></section>' +
      '</aside></div></div></article>';
  };

  function discussion(s, th) {
    var ps = th ? db().posts.filter(function (p) { return p.thread === th.id; }) : [];
    var out = ps.length ? ps.slice(-5).map(postHTML).join('') + (ps.length > 5 ? '<p><a class="link" href="#/forum/t/' + th.id + '">See all ' + ps.length + ' posts in the Staff Room</a></p>' : '') : '<p style="color:var(--ink-2)">No one has started talking about this one yet.</p>';
    if (th && th.locked) return out + '<p class="notice">This discussion is locked.</p>';
    return out + composer(th ? 'reply' : 'story', th ? th.id : s.slug);
  }
  function composer(kind, ref) {
    var s = me();
    if (!s) return '<div class="gate"><span>Sign in to join the discussion. Free accounts can post.</span><button class="btn btn--sm" type="button" data-act="signin">Sign in</button></div>';
    return '<form class="compose" data-form="' + kind + '" data-ref="' + esc(ref) + '"><label class="sr" for="cmp">Your reply</label><textarea class="textarea" id="cmp" name="text" required maxlength="4000" placeholder="' + (kind === 'story' ? 'Start the discussion' : 'Add to the thread') + '"></textarea>' +
      '<div class="compose__row"><span>Posting as ' + esc(s.handle) + '. Keep it about the work.</span><button class="btn btn--sm" type="submit">Post</button></div></form>';
  }
  function postHTML(p) {
    var m = FS.member(p.by), mine = myId();
    if (p.removed) return '<div class="post"><span class="av" style="background:var(--rule)"></span><div><p class="post__text" style="color:var(--ink-3)">Removed by a moderator.</p></div></div>';
    var liked = (p.likedBy || []).indexOf(mine) > -1;
    return '<div class="post" id="' + p.id + '"><span class="av' + (m.staff ? ' av--staff' : '') + '" aria-hidden="true">' + esc(FS.initials(m.name)) + '</span><div>' +
      '<div class="post__who"><b>' + esc(m.handle) + '</b>' + (m.staff ? '<span class="badge badge--staff">Staff</span>' : m.plan === 'premium' ? '<span class="badge">Premium</span>' : '') + '<span>' + esc(m.title + (m.level ? ' · ' + m.level : '')) + '</span><span>' + FS.ago(p.at) + '</span></div>' +
      '<p class="post__text">' + esc(p.text) + '</p><div class="post__acts">' +
      '<button class="tbtn" type="button" data-act="like" data-id="' + p.id + '" aria-pressed="' + liked + '">Helpful · ' + (p.likes || 0) + '</button>' +
      '<button class="tbtn" type="button" data-act="report" data-id="' + p.id + '">Report</button>' +
      (staff() ? '<button class="tbtn" type="button" data-act="remove-post" data-id="' + p.id + '">Remove</button>' : '') + '</div></div></div>';
  }

  V.carousel = function (sub) {
    var kind = sub === 'coordinators' ? 'coord' : 'head';
    d.title = (kind === 'coord' ? 'Coordinator Carousel' : '26-27 Carousel') + ' | FootballScoop';
    app.innerHTML = '<header class="page-head page-head--pine"><div class="wrap"><h1>' + (kind === 'coord' ? 'Coordinator carousel' : '26&ndash;27 Carousel') + '</h1><p>Every change, updated as it breaks. Filter by level, status or name.</p></div></header>' +
      '<div style="background:var(--pine);padding-bottom:56px"><div class="wrap"><div class="seg" role="group" aria-label="Tracker"><a class="btn btn--sm ' + (kind === 'head' ? 'btn--light' : 'btn--line-light') + '" href="#/carousel" style="border-radius:99px">Head coaches</a> <a class="btn btn--sm ' + (kind === 'coord' ? 'btn--light' : 'btn--line-light') + '" href="#/carousel/coordinators" style="border-radius:99px">Coordinators</a></div>' +
      '<div class="board on-pine tracker"><div class="tools"><label class="sr" for="tq">Search the tracker</label><input class="input" id="tq" type="search" placeholder="School or coach" data-track="q">' +
      '<label class="sr" for="tl">Level</label><select class="select" id="tl" data-track="level"><option value="">All levels</option>' + FS.LEVELS.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select>' +
      '<label class="sr" for="ts">Status</label><select class="select" id="ts" data-track="status"><option value="">Any status</option>' + FS.STATUSES.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
      '<div class="tally" id="tally"></div><div id="trows" data-kind="' + kind + '"></div></div></div></div>';
    drawTracker();
  };
  function drawTracker() {
    var box = d.getElementById('trows'); if (!box) return;
    var kind = box.getAttribute('data-kind');
    var q = (d.querySelector('[data-track=q]').value || '').toLowerCase(), lv = d.querySelector('[data-track=level]').value, st = d.querySelector('[data-track=status]').value;
    var all = kind === 'coord' ? db().coord : db().carousel;
    var rows = all.filter(function (c) {
      return (!lv || c.level === lv) && (!st || c.status === st) && (!q || (c.team + ' ' + c.old + ' ' + c.new).toLowerCase().indexOf(q) > -1);
    });
    var counts = {}; rows.forEach(function (c) { counts[c.status] = (counts[c.status] || 0) + 1; });
    d.getElementById('tally').innerHTML = '<span>' + rows.length + ' of ' + all.length + ' changes</span>' + Object.keys(counts).map(function (k) { return '<span><span class="stamp ' + FS.statusClass(k) + '">' + k + '</span>' + counts[k] + '</span>'; }).join('');
    box.innerHTML = rows.length ? rows.map(function (c, i) { return moveRow(c, i, kind); }).join('') : '<p class="empty">No changes match. Clear a filter to see more.</p>';
  }

  V.feed = function (id) {
    var f = FS.feed(id);
    d.title = f.name + ' | FootballScoop';
    var items = id === 'scoop' ? wireItems() : wireItems(function (it) { return (it.s ? it.s.feed : it.q.feed) === id; });
    app.innerHTML = '<header class="page-head"><div class="wrap"><h1>' + esc(f.name) + '</h1><p>' + esc(f.note) + '. Since 1999, all sources remain confidential.</p></div></header>' +
      '<div class="wrap page-body cols"><div id="wire">' + wireHTML(items, 40) + '</div><aside class="side">' +
      '<section class="side-card"><h2>Send Scoop</h2><p>Tips and job postings go straight to the desk. Anonymous unless you say otherwise.</p><a class="btn btn--ink" href="#/tips">Send a tip</a></section>' +
      (premium() ? '' : '<section class="side-card"><h2>Premium feeds</h2><p>Some Scoop posts are for Premium members first.</p><button class="btn" type="button" data-act="premium">Go Premium</button></section>') +
      '<div class="adslot" role="note">Advertisement<br>Premium members never see this slot</div></aside></div>';
  };

  var jobF = { q: '', level: '', cat: '', state: '' };
  V.jobs = function () {
    d.title = 'Jobs | FootballScoop';
    var J = db().jobs, uniq = function (k) { return J.map(function (j) { return j[k]; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).sort(); };
    app.innerHTML = '<header class="page-head"><div class="wrap"><h1>Jobs</h1><p>' + J.length + ' open coaching jobs, from GA to head coach.' + (premium() ? '' : ' Pay, details and how to apply are for Premium members.') + '</p></div></header>' +
      '<div class="wrap page-body cols"><div><div class="tools light"><label class="sr" for="jq">Search jobs</label><input class="input" id="jq" type="search" placeholder="Title or school" data-jf="q" value="' + esc(jobF.q) + '">' +
      sel('jf', 'level', 'All levels', uniq('level')) + sel('jf', 'cat', 'All positions', uniq('cat')) + sel('jf', 'state', 'All states', uniq('state')) + '</div><div id="jlist"></div></div>' +
      '<aside class="side"><section class="side-card"><h2>Hiring?</h2><p>Post your opening to the coaches who read FootballScoop every day. Staff review every listing before it goes live.</p><button class="btn" type="button" data-act="post-job">Post a job</button></section>' +
      (premium() ? '' : '<section class="side-card"><h2>See the details</h2><p>Premium shows pay, duties and how to apply on every listing.</p><button class="btn btn--ink" type="button" data-act="premium">Go Premium</button></section>') + '</aside></div>';
    ['level', 'cat', 'state'].forEach(function (k) { var e = d.querySelector('[data-jf=' + k + ']'); if (e) e.value = jobF[k]; });
    drawJobs();
  };
  function sel(attr, key, all, opts) {
    return '<label class="sr" for="' + attr + key + '">' + all + '</label><select class="select" id="' + attr + key + '" data-' + attr + '="' + key + '"><option value="">' + all + '</option>' + opts.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
  }
  function drawJobs() {
    var box = d.getElementById('jlist'); if (!box) return;
    var q = jobF.q.toLowerCase();
    var rows = db().jobs.filter(function (j) { return (!jobF.level || j.level === jobF.level) && (!jobF.cat || j.cat === jobF.cat) && (!jobF.state || j.state === jobF.state) && (!q || (j.title + ' ' + j.school).toLowerCase().indexOf(q) > -1); });
    box.innerHTML = '<p class="lrow__meta" style="margin:6px 0 0">' + rows.length + ' jobs</p>' + (rows.map(function (j) {
      return '<article class="lrow"><div><div class="lrow__kick"><span class="chip chip--line">' + esc(j.cat) + '</span><span>' + esc(j.level) + (j.state ? ' · ' + esc(j.state) : '') + '</span>' + (j.fresh ? '<span class="chip">New</span>' : '') + '</div>' +
        '<h3>' + esc(j.title) + '</h3><div class="lrow__school">' + esc(j.school) + '</div><div class="lrow__meta">Posted ' + esc(j.posted) + '</div>' +
        (premium() ? '<div class="det" id="det-' + j.id + '" hidden><dl><dt>Pay</dt><dd>From the school’s listing</dd><dt>Details</dt><dd>From the school’s listing</dd><dt>How to apply</dt><dd>From the school’s listing</dd></dl>Concept note: the live site shows these to members. They aren’t copied into this demo.</div>'
          : '<div class="lockbar">' + I.lock + '<span>Pay, details and how to apply are for members.</span></div>') + '</div>' +
        '<div class="lrow__side">' + (premium() ? '<button class="btn btn--ghost btn--sm" type="button" data-act="toggle-det" data-id="' + j.id + '" aria-expanded="false">Details</button>' : '<button class="btn btn--ghost btn--sm" type="button" data-act="premium">Unlock details</button>') + '</div></article>';
    }).join('') || '<p class="empty">No jobs match. Clear a filter to see more.</p>');
  }

  var odF = { level: '', state: '', year: '' };
  V.openDates = function () {
    d.title = 'Open Dates | FootballScoop';
    var O = db().openDates, uniq = function (k) { return O.map(function (j) { return j[k]; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).sort(); };
    app.innerHTML = '<header class="page-head"><div class="wrap"><h1>Open dates</h1><p>' + O.length + ' programs looking for a game. Find a date that fits your schedule.</p></div></header>' +
      '<div class="wrap page-body cols"><div><div class="tools">' + sel('od', 'level', 'All levels', uniq('level')) + sel('od', 'state', 'All states', uniq('state')) + sel('od', 'year', 'Any season', ['2027', '2028', '2029']) + '</div><div id="olist"></div></div>' +
      '<aside class="side"><section class="side-card"><h2>Need a game?</h2><p>List your open dates. Staff review each one, then it shows here and in the Open Dates feed.</p><button class="btn" type="button" data-act="post-date">List an open date</button></section>' +
      '<section class="side-card"><h2>Talk scheduling</h2><p>The Staff Room has a board for open dates and scheduling.</p><a class="btn btn--ghost" href="#/forum/c/dates">Open the board</a></section></aside></div>';
    ['level', 'state', 'year'].forEach(function (k) { var e = d.querySelector('[data-od=' + k + ']'); if (e) e.value = odF[k]; });
    drawDates();
  };
  function splitDates(s) {
    var parts = s.split(' · '), list = parts[0].split(/,\s(?=[A-Z][a-z]{2}\s)/);
    return { dates: list, extra: parts.slice(1).join(' · ') };
  }
  function drawDates() {
    var box = d.getElementById('olist'); if (!box) return;
    var rows = db().openDates.filter(function (o) { return (!odF.level || o.level === odF.level) && (!odF.state || o.state === odF.state) && (!odF.year || o.dates.indexOf(odF.year) > -1); });
    box.innerHTML = rows.map(function (o) {
      var sd = splitDates(o.dates);
      return '<article class="lrow"><div><div class="lrow__kick"><span>' + esc(o.level) + (o.state ? ' · ' + esc(o.state) : '') + '</span>' + (sd.extra ? '<span class="chip chip--line">' + esc(sd.extra) + '</span>' : '') + '</div>' +
        '<h3>' + esc(o.school) + '</h3><div class="dates">' + sd.dates.map(function (x) { var m = x.match(/([A-Z][a-z]{2}) (\d+), (\d{4})/); return m ? '<span class="date"><span>' + m[1] + ' ' + m[3] + '</span><b>' + m[2] + '</b></span>' : '<span class="date"><b>' + esc(x) + '</b></span>'; }).join('') + '</div>' +
        '<div class="lrow__meta">Posted ' + esc(o.posted) + '</div>' + (premium() ? '<div class="det">Concept note: members see the contact and game details from the listing here.</div>' : '<div class="lockbar">' + I.lock + '<span>Pay, details and contact are for members.</span></div>') + '</div>' +
        '<div class="lrow__side">' + (premium() ? '' : '<button class="btn btn--sm" type="button" data-act="premium">Go Premium</button>') + '</div></article>';
    }).join('') || '<p class="empty">No open dates match. Clear a filter to see more.</p>';
  }

  V.forum = function (cat) {
    d.title = 'Staff Room | FootballScoop';
    var cats = FS.forumCats, c = cats.find(function (x) { return x.id === cat; });
    var count = function (id) { return db().threads.filter(function (t) { return !t.removed && (!id || t.cat === id); }).length; };
    app.innerHTML = '<header class="page-head page-head--pine"><div class="wrap"><h1>Staff Room</h1><p>The FootballScoop forum for coaches and staff. Real names or handles, sourced news only, and tips go to the tip line.</p></div></header>' +
      '<div class="wrap page-body forum"><nav aria-label="Boards"><ul class="cats"><li><a href="#/forum"' + (!c ? ' aria-current="page"' : '') + '>All boards <span>' + count() + '</span></a></li>' +
      cats.map(function (x) { return '<li><a href="#/forum/c/' + x.id + '"' + (c && c.id === x.id ? ' aria-current="page"' : '') + '>' + esc(x.name) + ' <span>' + count(x.id) + '</span></a></li>'; }).join('') + '</ul></nav>' +
      '<div><div class="catpick"><label class="sr" for="cp">Board</label><select class="select" id="cp" data-act-change="cat"><option value="">All boards</option>' + cats.map(function (x) { return '<option value="' + x.id + '"' + (c && c.id === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="forum__top"><div><h2 class="h-sec" style="margin:0;font-size:36px">' + esc(c ? c.name : 'All boards') + '</h2><p>' + esc(c ? c.note : 'Newest activity first. Pinned threads stay on top.') + '</p></div><button class="btn" type="button" data-act="new-thread" data-cat="' + (c ? c.id : '') + '">Start a thread</button></div>' +
      '<div>' + (sortedThreads(c && c.id).map(threadRow).join('') || '<p class="empty">No threads here yet. Start the first one.</p>') + '</div></div></div>';
  };

  V.thread = function (id) {
    var t = db().threads.find(function (x) { return x.id === id; });
    if (!t || t.removed) return notFound('That thread was removed or never existed.');
    d.title = t.title + ' | Staff Room';
    t.views = (t.views || 0) + 1; FS.save(true);
    var cat = FS.forumCats.find(function (c) { return c.id === t.cat; }) || {};
    var ps = db().posts.filter(function (p) { return p.thread === t.id; });
    var st = t.storySlug ? FS.story(t.storySlug) : null;
    app.innerHTML = '<div class="wrap page-body" style="max-width:860px"><div class="thread-head"><div class="crumbs"><a href="#/forum">Staff Room</a> / <a href="#/forum/c/' + t.cat + '">' + esc(cat.name || '') + '</a></div>' +
      '<h1>' + esc(t.title) + '</h1><p class="lrow__meta">' + ps.length + ' posts · ' + (t.views || 0).toLocaleString() + ' views' + (st ? ' · about <a class="link" href="#/story/' + esc(st.slug) + '">' + esc(st.title) + '</a>' : '') + '</p>' +
      (staff() ? '<div style="display:flex;gap:8px;margin:10px 0"><button class="btn btn--ghost btn--sm" type="button" data-act="pin" data-id="' + t.id + '">' + (t.pinned ? 'Unpin' : 'Pin') + '</button><button class="btn btn--ghost btn--sm" type="button" data-act="lock" data-id="' + t.id + '">' + (t.locked ? 'Unlock' : 'Lock') + '</button></div>' : '') + '</div>' +
      '<div class="disc" style="margin-top:18px">' + ps.map(postHTML).join('') + (t.locked ? '<p class="notice">This thread is locked. Read-only.</p>' : composer('reply', t.id)) + '</div></div>';
  };

  V.tips = function () {
    d.title = 'Send a tip | FootballScoop';
    app.innerHTML = '<header class="page-head"><div class="wrap"><h1>Send us a tip</h1><p>All tips remain anonymous and confidential.</p></div></header>' +
      '<div class="wrap page-body"><form class="tipform" data-form="tip"><div class="field"><label for="tt">Your tip</label><textarea class="textarea" id="tt" name="text" required></textarea></div>' +
      '<div class="two"><div class="field"><label for="ts2">School <small>(optional)</small></label><input class="input" id="ts2" name="school"></div><div class="field"><label for="tc">Coach <small>(optional)</small></label><input class="input" id="tc" name="coach"></div></div>' +
      '<fieldset class="field" style="border:0;padding:0;margin:0 0 16px"><legend style="font-weight:600;font-size:14px;margin-bottom:6px">Should we need to get in touch <small style="color:var(--ink-3);font-weight:400">(optional; leave blank to stay anonymous)</small></legend>' +
      '<div class="two"><div class="field"><label for="tn">Your name</label><input class="input" id="tn" name="name" autocomplete="off"></div><div class="field"><label for="te">Email or phone</label><input class="input" id="te" name="contact" autocomplete="off"></div></div></fieldset>' +
      '<button class="btn" type="submit">Send tip</button><p class="fine">Concept demo: your tip lands in the Desk’s tip inbox in this browser. Nothing is sent anywhere.</p></form></div>';
  };

  V.account = function () {
    var s = me();
    if (!s) { app.innerHTML = '<div class="wrap page-body"><h1 class="h-sec">Your account</h1><p>Sign in to see saved stories and your Staff Room posts.</p><button class="btn" type="button" data-act="signin">Sign in</button></div>'; return; }
    d.title = 'Your account | FootballScoop';
    var saved = db().saved.filter(function (x) { return x.who === s.id; }).map(function (x) { return FS.story(x.slug); }).filter(Boolean);
    var mine = db().posts.filter(function (p) { return p.by === myId() && !p.removed; }).slice(-6).reverse();
    app.innerHTML = '<div class="wrap page-body acct"><div><div class="acct__me"><span class="av av--lg' + (s.role === 'staff' ? ' av--staff' : '') + '">' + esc(FS.initials(s.name)) + '</span><div><h2>' + esc(s.name) + '</h2><p>' + esc(s.title) + ' · @' + esc(s.handle) + '</p></div></div>' +
      '<h2 class="h-sec" style="font-size:32px">Saved stories</h2>' + (saved.length ? saved.map(storyRow).join('') : '<p class="empty">Nothing saved yet. Use Save on any story to keep it here.</p>') +
      '<h2 class="h-sec" style="font-size:32px;margin-top:32px">Your Staff Room posts</h2>' + (mine.length ? mine.map(function (p) { var t = db().threads.find(function (x) { return x.id === p.thread; }); return '<a class="thr" href="#/forum/t/' + p.thread + '"><div><div class="thr__cat">' + FS.ago(p.at) + '</div><h3>' + esc(t ? t.title : 'Thread') + '</h3><div class="thr__meta">' + esc(p.text.slice(0, 120)) + '</div></div></a>'; }).join('') : '<p class="empty">You haven’t posted yet. <a class="link" href="#/forum">Visit the Staff Room</a>.</p>') + '</div>' +
      '<aside class="side"><section class="side-card"><h2>' + (s.plan === 'premium' ? 'Premium' : 'Free account') + '</h2><p>' + (s.plan === 'premium' ? 'Ad-free, premium feeds and full job details are on.' : 'Upgrade for premium feeds, full job details and no ads.') + '</p>' +
      (s.plan === 'premium' ? '<button class="btn btn--ghost" type="button" data-act="downgrade">Switch back to free (demo)</button>' : '<button class="btn" type="button" data-act="premium">Go Premium</button>') + '</section>' +
      (s.role === 'staff' ? '<section class="side-card"><h2>The Desk</h2><p>Post stories and Scoop, update the tracker, approve listings and moderate the Staff Room.</p><a class="btn btn--ink" href="' + BASE + 'desk/">Open the Desk</a></section>' : '') +
      '<section class="side-card"><h2>Sign out</h2><p>Switch to another demo account.</p><button class="btn btn--ghost" type="button" data-act="signout">Sign out</button></section></aside></div>';
  };

  V.search = function (q) {
    d.title = 'Search | FootballScoop';
    app.innerHTML = '<div class="wrap page-body" style="max-width:820px"><h1 class="h-sec">Search</h1><form class="sbox" data-form="search"><label class="sr" for="sq">Search FootballScoop</label><input class="input" id="sq" type="search" name="q" value="' + esc(q || '') + '" placeholder="Coach, school or job" autofocus><button class="btn" type="submit">Search</button></form><div class="sres" id="sres"></div></div>';
    if (q) drawSearch(q);
    var i = d.getElementById('sq'); if (i && !w.matchMedia('(pointer: coarse)').matches) i.focus();
  };
  function drawSearch(q) {
    var t = q.toLowerCase(), box = d.getElementById('sres');
    var st = FS.live().filter(function (s) { return (s.title + ' ' + s.body.join(' ')).toLowerCase().indexOf(t) > -1; }).slice(0, 8);
    var tr = db().carousel.concat(db().coord).filter(function (c) { return (c.team + ' ' + c.old + ' ' + c.new).toLowerCase().indexOf(t) > -1; }).slice(0, 8);
    var jb = db().jobs.filter(function (j) { return (j.title + ' ' + j.school).toLowerCase().indexOf(t) > -1; }).slice(0, 6);
    var th = db().threads.filter(function (x) { return !x.removed && x.title.toLowerCase().indexOf(t) > -1; }).slice(0, 6);
    var n = st.length + tr.length + jb.length + th.length;
    box.innerHTML = '<p class="lrow__meta">' + n + ' results for “' + esc(q) + '”</p>' +
      (st.length ? '<h3>Stories</h3>' + st.map(function (s) { return '<a href="#/story/' + esc(s.slug) + '">' + esc(s.title) + '<span>' + esc(s.author) + ' · ' + FS.short(s.published) + '</span></a>'; }).join('') : '') +
      (tr.length ? '<h3>Carousel tracker</h3>' + tr.map(function (c) { return '<a href="#/carousel' + (c.side ? '/coordinators' : '') + '">' + esc(c.team) + (c.side ? ' ' + esc(c.side) : '') + ': ' + esc(c.old) + ' → ' + esc(c.new || 'open') + '<span>' + esc(c.status) + ' · ' + esc(c.level) + '</span></a>'; }).join('') : '') +
      (jb.length ? '<h3>Jobs</h3>' + jb.map(function (j) { return '<a href="#/jobs">' + esc(j.title) + '<span>' + esc(j.school) + ' · ' + esc(j.level) + '</span></a>'; }).join('') : '') +
      (th.length ? '<h3>Staff Room</h3>' + th.map(function (x) { return '<a href="#/forum/t/' + x.id + '">' + esc(x.title) + '<span>' + threadStats(x).replies + ' replies</span></a>'; }).join('') : '') +
      (n ? '' : '<p class="empty">Nothing matched. Try a last name or a school.</p>');
  }

  function notFound(msg) {
    d.title = 'Not found | FootballScoop';
    app.innerHTML = '<div class="wrap page-body"><h1 class="h-sec">Not here</h1><p>' + esc(msg) + '</p><a class="btn" href="#/">Go to the front page</a></div>';
  }

  /* ---------------------------------------------------------------- modals */
  function signinModal(note) {
    FS.modal({
      title: 'Sign in to FootballScoop',
      body: (note ? '<p class="notice" style="margin-top:0">' + esc(note) + '</p>' : '') +
        '<p style="margin:0 0 14px;color:var(--ink-2)">This concept uses demo accounts. Pick one to see the site the way that reader does.</p><div class="personas">' +
        FS.personas.map(function (p) { return '<button class="persona" type="button" data-persona="' + p.id + '"><span class="av' + (p.role === 'staff' ? ' av--staff' : '') + '">' + esc(FS.initials(p.name)) + '</span><span><b>' + esc(p.name) + '</b><span>' + esc(p.title) + '</span><span>' + esc(p.blurb) + '</span></span><em>' + (p.role === 'staff' ? 'Staff' : p.plan === 'premium' ? 'Premium' : 'Free') + '</em></button>'; }).join('') +
        '</div><div class="or">or make your own demo profile</div><form data-form="profile"><div class="field"><label for="pn">Display name</label><input class="input" id="pn" name="name" required maxlength="40" placeholder="Jordan Hare"></div>' +
        '<div class="two"><div class="field"><label for="pt">Your job</label><input class="input" id="pt" name="title" maxlength="50" placeholder="Defensive line coach"></div><div class="field"><label for="pl">Level</label><select class="select" id="pl" name="level">' + ['High school'].concat(FS.LEVELS).map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div></div>' +
        '<button class="btn btn--ink" type="submit">Create free profile</button></form>' +
        '<p class="fine">At launch, readers sign in with an email link, Google or Apple. No passwords are collected in this demo.</p>',
      onMount: function (box, close) {
        box.addEventListener('click', function (e) {
          var b = e.target.closest('[data-persona]'); if (!b) return;
          var p = FS.personas.find(function (x) { return x.id === b.getAttribute('data-persona'); });
          FS.signIn(p); close(); FS.toast('Signed in as ' + p.name + '.');
        });
        box.querySelector('[data-form=profile]').addEventListener('submit', function (e) {
          e.preventDefault();
          var f = e.target, name = f.name.value.trim(); if (!name) return;
          var handle = name.replace(/[^A-Za-z0-9]+/g, '').slice(0, 18) || 'Coach';
          var m = { id: FS.uid('m'), name: name, handle: handle, title: f.title.value.trim() || 'Coach', level: f.level.value, plan: 'free', joined: new Date().toISOString().slice(0, 10), posts: 0, state: '' };
          FS.db.members.unshift(m); FS.log('New member: ' + name); FS.save();
          FS.signIn({ id: m.id, name: name, handle: handle, title: m.title + ' · ' + m.level, plan: 'free', role: 'member', memberId: m.id });
          close(); FS.toast('Welcome, ' + name + '. Your free profile is ready.');
        });
      }
    });
  }

  function premiumModal() {
    var s = me();
    if (!s) return signinModal('Sign in first, then turn on Premium. Or pick the Premium demo account.');
    if (s.plan === 'premium') return FS.toast('You already have Premium.');
    FS.modal({
      title: 'Go Premium',
      body: '<ul class="perks" style="color:var(--ink)">' + ['No ads in stories, at the top or down the side', 'Premium feeds and Scoop posts', 'Pay, details and how to apply for every job', 'Contacts and details for every open date'].map(function (p) { return '<li style="color:var(--ink)">' + I.check + '<span>' + p + '</span></li>'; }).join('') + '</ul>' +
        '<p class="fine">Concept demo: checkout would go to the payment provider here. This button switches your demo account to Premium.</p>',
      foot: '<button class="btn btn--ghost" type="button" data-close>Not now</button><button class="btn" type="button" data-go>Start Premium</button>',
      onMount: function (box, close) {
        box.querySelector('[data-close]').onclick = close;
        box.querySelector('[data-go]').onclick = function () {
          s.plan = 'premium'; FS.signIn(s);
          var m = s.memberId && FS.db.members.find(function (x) { return x.id === s.memberId; }); if (m) { m.plan = 'premium'; FS.save(); }
          close(); FS.toast('Premium is on. Ads are gone and job details are open.');
        };
      }
    });
  }

  function listingModal(kind) {
    var job = kind === 'job';
    FS.modal({
      title: job ? 'Post a job' : 'List an open date',
      body: '<form id="lf">' + (job ? '<div class="field"><label for="lft">Job title</label><input class="input" id="lft" name="title" required placeholder="Linebackers coach"></div>' : '') +
        '<div class="field"><label for="lfs">School or organization</label><input class="input" id="lfs" name="school" required></div>' +
        '<div class="two"><div class="field"><label for="lfl">Level</label><select class="select" id="lfl" name="level">' + FS.LEVELS.concat(['High school']).map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="lfst">State</label><input class="input" id="lfst" name="state" maxlength="20" placeholder="TX"></div></div>' +
        (job ? '<div class="field"><label for="lfc">Position type</label><select class="select" id="lfc" name="cat">' + ['Head Coach', 'Coordinator', 'Position Coach', 'GA', 'Quality Control', 'Strength', 'Video', 'Operations', 'Recruiting', 'Other'].map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label for="lfd">Pay, details and how to apply</label><textarea class="textarea" id="lfd" name="details" placeholder="Shown to Premium members"></textarea></div>'
          : '<div class="field"><label for="lfdd">Open dates</label><input class="input" id="lfdd" name="dates" required placeholder="Sep 4, 2027, Sep 11, 2027"><small>Separate dates with commas.</small></div>' +
          '<div class="field"><label for="lfh">Home or away</label><select class="select" id="lfh" name="ha"><option>either</option><option>home</option><option>away</option></select></div>') +
        '</form><p class="fine">Concept demo: this goes to the Desk’s review queue in this browser. Nothing is sent.</p>',
      foot: '<button class="btn btn--ghost" type="button" data-close>Cancel</button><button class="btn" type="submit" form="lf">Send for review</button>',
      onMount: function (box, close) {
        box.querySelector('[data-close]').onclick = close;
        box.querySelector('#lf').addEventListener('submit', function (e) {
          e.preventDefault(); var f = e.target;
          var item = job ? { id: FS.uid('pj'), kind: 'job', title: f.title.value.trim(), school: f.school.value.trim(), level: f.level.value, state: f.state.value.trim().toUpperCase(), cat: f.cat.value, details: f.details.value.trim(), at: new Date().toISOString() }
            : { id: FS.uid('pd'), kind: 'date', school: f.school.value.trim(), level: f.level.value, state: f.state.value.trim().toUpperCase(), dates: f.dates.value.trim() + (f.ha.value ? ' · ' + f.ha.value : ''), at: new Date().toISOString() };
          FS.db.pending.unshift(item); FS.log((job ? 'Job submitted: ' : 'Open date submitted: ') + item.school); FS.save();
          close(); FS.toast('Sent for review. Staff approve new listings in the Desk.');
        });
      }
    });
  }

  function threadModal(cat) {
    if (!me()) return signinModal('Sign in to start a thread. Free accounts can post.');
    FS.modal({
      title: 'Start a thread',
      body: '<form id="nt"><div class="field"><label for="ntc">Board</label><select class="select" id="ntc" name="cat">' + FS.forumCats.map(function (c) { return '<option value="' + c.id + '"' + (c.id === cat ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="ntt">Title</label><input class="input" id="ntt" name="title" required maxlength="140" placeholder="Ask a clear question"></div>' +
        '<div class="field"><label for="ntb">Post</label><textarea class="textarea" id="ntb" name="text" required maxlength="4000"></textarea><small>News needs a source. Rumors go to the tip line, not the board.</small></div></form>',
      foot: '<button class="btn btn--ghost" type="button" data-close>Cancel</button><button class="btn" type="submit" form="nt">Post thread</button>',
      onMount: function (box, close) {
        box.querySelector('[data-close]').onclick = close;
        box.querySelector('#nt').addEventListener('submit', function (e) {
          e.preventDefault(); var f = e.target, now = new Date().toISOString();
          var t = { id: FS.uid('t'), cat: f.cat.value, title: f.title.value.trim(), by: myId(), at: now, pinned: false, locked: false, views: 1 };
          FS.db.threads.unshift(t); FS.db.posts.push({ id: FS.uid('p'), thread: t.id, by: myId(), at: now, text: f.text.value.trim(), likes: 0 });
          FS.log('New thread: ' + t.title); FS.save(); close(); location.hash = '#/forum/t/' + t.id; FS.toast('Thread posted.');
        });
      }
    });
  }

  function isSaved(slug) { var s = me(); return !!(s && FS.db.saved.some(function (x) { return x.who === s.id && x.slug === slug; })); }

  /* ---------------------------------------------------------------- events */
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act],[data-board-kind],[data-board-level]'); if (!t) return;
    if (t.hasAttribute('data-board-kind')) { boardState.kind = t.getAttribute('data-board-kind'); boardState.level = 'All'; d.getElementById('board').innerHTML = boardHTML(false); return; }
    if (t.hasAttribute('data-board-level')) { boardState.level = t.getAttribute('data-board-level'); d.getElementById('board').innerHTML = boardHTML(false); return; }
    var a = t.getAttribute('data-act'), id = t.getAttribute('data-id');
    if (a === 'signin') signinModal();
    else if (a === 'premium') premiumModal();
    else if (a === 'drawer') drawer();
    else if (a === 'account-menu') location.hash = '#/account';
    else if (a === 'signout') { FS.signOut(); location.hash = '#/'; FS.toast('Signed out.'); }
    else if (a === 'downgrade') { var s = me(); s.plan = 'free'; FS.signIn(s); FS.toast('Back to a free account.'); }
    else if (a === 'more') { wireN += 12; d.getElementById('wire').innerHTML = wireHTML(wireItems(), wireN); if (wireItems().length <= wireN) t.remove(); }
    else if (a === 'post-job') listingModal('job');
    else if (a === 'post-date') listingModal('date');
    else if (a === 'new-thread') threadModal(t.getAttribute('data-cat'));
    else if (a === 'toggle-det') { var p = d.getElementById('det-' + id); p.hidden = !p.hidden; t.setAttribute('aria-expanded', String(!p.hidden)); t.textContent = p.hidden ? 'Details' : 'Hide details'; }
    else if (a === 'share') { var u = location.href; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { FS.toast('Link copied.'); }, function () { FS.toast(u); }); }
    else if (a === 'save') {
      var sv = me(); if (!sv) return signinModal('Sign in to save stories.');
      var slug = t.getAttribute('data-slug'), i = FS.db.saved.findIndex(function (x) { return x.who === sv.id && x.slug === slug; });
      if (i > -1) FS.db.saved.splice(i, 1); else FS.db.saved.push({ who: sv.id, slug: slug });
      FS.save(); t.setAttribute('aria-pressed', String(i < 0)); t.textContent = i < 0 ? 'Saved' : 'Save'; FS.toast(i < 0 ? 'Saved to your account.' : 'Removed from saved.');
    }
    else if (a === 'like') {
      if (!me()) return signinModal('Sign in to mark posts helpful.');
      var post = FS.db.posts.find(function (x) { return x.id === id; }), who = myId(); post.likedBy = post.likedBy || [];
      var k = post.likedBy.indexOf(who); if (k > -1) { post.likedBy.splice(k, 1); post.likes--; } else { post.likedBy.push(who); post.likes = (post.likes || 0) + 1; }
      FS.save(); t.setAttribute('aria-pressed', String(k < 0)); t.textContent = 'Helpful · ' + post.likes;
    }
    else if (a === 'report') {
      if (!me()) return signinModal('Sign in to report a post.');
      FS.db.reports.unshift({ id: FS.uid('r'), post: id, reason: 'Reported by a reader', by: myId(), at: new Date().toISOString(), status: 'open' }); FS.save();
      t.disabled = true; t.textContent = 'Reported'; FS.toast('Reported. A moderator will review it in the Desk.');
    }
    else if (a === 'remove-post') { var rp = FS.db.posts.find(function (x) { return x.id === id; }); rp.removed = true; FS.log('Post removed'); FS.save(); render(); FS.toast('Post removed.'); }
    else if (a === 'pin' || a === 'lock') { var th = FS.db.threads.find(function (x) { return x.id === id; }); if (a === 'pin') th.pinned = !th.pinned; else th.locked = !th.locked; FS.save(); render(); FS.toast(a === 'pin' ? (th.pinned ? 'Pinned.' : 'Unpinned.') : (th.locked ? 'Locked.' : 'Unlocked.')); }
  });

  d.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-track')) drawTracker();
    if (t.hasAttribute('data-jf')) { jobF[t.getAttribute('data-jf')] = t.value; drawJobs(); }
    if (t.hasAttribute('data-od')) { odF[t.getAttribute('data-od')] = t.value; drawDates(); }
  });
  d.addEventListener('change', function (e) {
    var t = e.target;
    if (t.getAttribute('data-act-change') === 'cat') location.hash = t.value ? '#/forum/c/' + t.value : '#/forum';
  });

  d.addEventListener('submit', function (e) {
    var f = e.target, k = f.getAttribute('data-form'); if (!k) return;
    e.preventDefault();
    if (k === 'news') { f.reset(); FS.toast('Demo: you’d get the Tuesday and Friday email. Nothing was sent or saved.'); }
    else if (k === 'search') { location.hash = '#/search?q=' + encodeURIComponent(f.q.value.trim()); }
    else if (k === 'tip') {
      FS.db.tips.unshift({ id: FS.uid('tip'), at: new Date().toISOString(), text: f.text.value.trim(), school: f.school.value.trim(), coach: f.coach.value.trim(), contact: [f.name.value.trim(), f.contact.value.trim()].filter(Boolean).join(' · '), status: 'new' });
      FS.log('New tip'); FS.save();
      f.outerHTML = '<div class="ok" role="status"><h2>Tip received</h2><p>Thanks. It went straight to the desk and stays confidential.</p><a class="btn btn--ghost" href="' + BASE + 'desk/#/tips">See it in the Desk’s tip inbox</a></div>';
    }
    else if (k === 'reply' || k === 'story') {
      var text = f.text.value.trim(); if (!text) return;
      var now = new Date().toISOString(), tid = f.getAttribute('data-ref');
      if (k === 'story') {
        var s = FS.story(tid), th = { id: FS.uid('t'), cat: s.feed === 'carousel' || s.feed === 'coord' ? 'carousel' : 'jobs', title: s.title, by: myId(), at: now, pinned: false, locked: false, views: 1, storySlug: s.slug };
        if (s.feed === 'hs') th.cat = 'hs';
        FS.db.threads.unshift(th); tid = th.id;
      }
      FS.db.posts.push({ id: FS.uid('p'), thread: tid, by: myId(), at: now, text: text, likes: 0 });
      FS.save(); render(); FS.toast('Posted.');
    }
  });

  /* ---------------------------------------------------------------- router */
  function render(keepScroll) {
    var y = w.scrollY;
    storyCache = null;
    renderMast();
    var r = route(), path = r.split('?')[0], qs = r.split('?')[1] || '', parts = path.split('/');
    d.title = 'FootballScoop, the premier source for coaching information';
    if (!path) V.home();
    else if (parts[0] === 'story') V.story(decodeURIComponent(parts[1] || ''));
    else if (parts[0] === 'carousel') V.carousel(parts[1]);
    else if (parts[0] === 'feed') V.feed(parts[1] || 'scoop');
    else if (parts[0] === 'jobs') V.jobs();
    else if (parts[0] === 'open-dates') V.openDates();
    else if (parts[0] === 'forum' && parts[1] === 't') V.thread(parts[2]);
    else if (parts[0] === 'forum') V.forum(parts[1] === 'c' ? parts[2] : null);
    else if (parts[0] === 'tips') V.tips();
    else if (parts[0] === 'account') V.account();
    else if (parts[0] === 'search') V.search(decodeURIComponent((qs.match(/q=([^&]*)/) || [])[1] || ''));
    else notFound('That page doesn’t exist.');
    if (keepScroll) w.scrollTo(0, y);
  }
  var lastPath = null;
  w.addEventListener('hashchange', function () {
    var p = route().split('?')[0];
    render();
    if (p !== lastPath) w.scrollTo(0, 0);
    lastPath = p;
  });
  FS.on(function (why) { render(true); });

  FS.conceptBar(BASE, route().indexOf('forum') === 0 ? 'forum' : 'site');
  w.addEventListener('hashchange', function () {
    var cur = route().indexOf('forum') === 0 ? 'forum' : 'site';
    d.querySelectorAll('.cbar nav a').forEach(function (a, i) { if (i < 2) { if ((i === 0 && cur === 'site') || (i === 1 && cur === 'forum')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
  });
  lastPath = route().split('?')[0];
  render();
})(window, document);
