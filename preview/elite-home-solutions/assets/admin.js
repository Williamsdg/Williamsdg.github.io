(function () {
var E = window.EHS, V = window.EHS_V, _ = V._, esc = _.esc, CATS = window.EHS_CATS;
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); }, clone = function (o) { return JSON.parse(JSON.stringify(o)); };
var app = $('#app'), dlg = $('#dlg'), ui = { pf: 'all', pq: '', lf: 'all', lc: '', lq: '', sel: {}, rq: 'new', mq: '', mf: 'inbox', dev: innerWidth < 700 ? 'mobile' : 'desktop', cs: 'hero' };
E.root = '';
var D = function () { return E.doc; };
var X = {}; /* customer portal hooks, filled in by admin-clients.js */
var acc = function (p) { return E.access(p.id); }, priv = function (p) { return E.isPrivate(p); };

/* ---------- helpers ---------- */
var tt; function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 3400); }
function save() { if (!E.save()) toast('This browser is out of storage. Reset the demo or remove some photos.'); }
function when(t) { if (!t) return ''; var d = new Date(t), n = new Date(), s = (n - d) / 1000; if (s < 90) return 'Just now'; if (s < 3600) return Math.round(s / 60) + ' minutes ago'; return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: d.getFullYear() === n.getFullYear() ? undefined : 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
function b(act, label, cls, x) { return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + act + '"' + (x || '') + '>' + label + '</button>'; }
function f(label, inner, hint) { return '<label class="f"><span>' + label + '</span>' + inner + (hint ? '<small>' + hint + '</small>' : '') + '</label>'; }
function sw(attr, on, label, hint) { return '<label class="sw"><input type="checkbox" role="switch" ' + attr + (on ? ' checked' : '') + '><i></i><span><b>' + label + '</b>' + (hint ? '<small>' + hint + '</small>' : '') + '</span></label>'; }
var top = function (t, x, back) { return '<header class="top">' + (back ? '<a class="bk" href="' + back[0] + '">' + back[1] + '</a>' : '') + '<h1>' + t + '</h1>' + (x ? '<div class="top-a">' + x + '</div>' : '') + '</header>'; };
function modal(h, cls) { dlg.className = cls || ''; dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); E.hydrate(dlg); }
function ask(title, text, yes, danger) {
  return new Promise(function (ok) {
    modal('<h2 id="dlg-t">' + title + '</h2><p>' + text + '</p><div class="row end"><button type="button" class="btn" data-no>Cancel</button><button type="button" class="btn ' + (danger ? 'red' : 'blue') + '" data-yes>' + yes + '</button></div>');
    var r = false; $('[data-yes]', dlg).onclick = function () { r = true; dlg.close(); }; $('[data-no]', dlg).onclick = function () { dlg.close(); };
    dlg.addEventListener('close', function () { ok(r); }, { once: true });
  });
}
var W = function (p) { return p.draft || p.live; };
var proj = function (id) { return D().projects.filter(function (p) { return p.id === id; })[0]; };
var feat = function (id) { return D().content.live.featured.indexOf(id) > -1; };
var wantsHome = function (p) { var w = W(p); return w.home != null ? w.home : feat(p.id); };
function edit(p) { if (!p.draft) p.draft = clone(p.live); p.updatedAt = Date.now(); return p.draft; }
function pimg(p, s) { var w = W(p), a = acc(p), ac = a && (a.cover || (a.photos[0] || {}).id); if (!w.photos.length && ac && E.photo(ac)) return _.img(ac, { thumb: 1, sizes: s || '320px', pos: w.pos, alt: '' }); return w.photos.length ? _.img(w.cover || w.photos[0].id, { thumb: 1, sizes: s || '320px', pos: w.pos, alt: '' }) : '<span class="nop">No photos yet</span>'; }
var stat = function (p) { return p.status === 'archived' ? ['Archived', 'gray'] : priv(p) ? ['Homeowner only', 'teal'] : p.status === 'draft' ? ['Draft', 'amber'] : ['Published', 'green']; };
var chip = function (p) { var s = stat(p); return '<span class="chip ' + s[1] + '">' + s[0] + '</span>' + (X.chip ? X.chip(p) : '') + (p.status === 'published' && p.draft ? '<span class="chip amber">Unpublished edits</span>' : '') + (p.status === 'published' && feat(p.id) ? '<span class="chip blue">On homepage</span>' : ''); };
var CD = function () { return D().content.draft || D().content.live; };
function cedit() { var c = D().content; if (!c.draft) c.draft = clone(c.live); return c.draft; }
function both(fn) { var c = D().content; fn(c.live); if (c.draft) fn(c.draft); }
var svc = function (id) { return CD().services.filter(function (s) { return s.id === id; })[0]; };
var svcName = function (id) { var s = svc(id); return s ? s.name : 'Something else'; };

/* ---------- navigation ---------- */
var NAV = [['overview', 'Overview'], ['projects', 'Projects'], ['clients', 'Clients'], ['photos', 'Photo Library'], ['content', 'Website Content'], ['services', 'Services'], ['requests', 'Consultation Requests'], ['messages', 'Contact Messages'], ['reviews', 'Reviews'], ['settings', 'Settings']];
function counts() { var x = E.inbox(); return { requests: x.consults.filter(function (c) { return c.status === 'new'; }).length, messages: x.messages.filter(function (m) { return !m.read && !m.archived; }).length }; }
function nav(cur) {
  var n = counts(), link = function (x) { return '<a href="#' + x[0] + '"' + (cur === x[0] ? ' aria-current="page"' : '') + '><span>' + x[1] + '</span>' + (n[x[0]] ? '<b class="n" aria-label="' + n[x[0]] + ' new">' + n[x[0]] + '</b>' : '') + '</a>'; };
  $('#nav').innerHTML = NAV.map(link).join('') + '<a class="ext" href="index.html" target="_blank">View Website</a>';
  var I = { overview: 'M4 11l8-7 8 7v9H4z', projects: 'M4 5h16v14H4zM4 15l5-5 4 4 2-2 5 4', requests: 'M4 5h16v14H4zM4 6l8 7 8-7' };
  var tb = function (k, l) { return '<a href="#' + k + '"' + (cur === k ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + I[k] + '"/></svg>' + l + (n[k] ? '<b class="n">' + n[k] + '</b>' : '') + '</a>'; };
  $('#tabs').innerHTML = tb('overview', 'Home') + tb('projects', 'Projects') + '<a class="add" href="#project/new"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add</a>' + tb('requests', 'Requests') + '<button type="button" data-act="more" aria-expanded="false" aria-controls="side"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>More' + (n.messages ? '<b class="n">' + n.messages + '</b>' : '') + '</button>';
}
var R = {}, route = [];
function go(h) { if (location.hash === h) draw(); else location.hash = h; }
function draw(keep) {
  route = (location.hash.slice(1) || 'overview').split('/'); var k = R[route[0]] ? route[0] : 'overview', y = scrollY;
  $('#side').classList.remove('open'); nav({ project: 'projects', service: 'services', client: 'clients' }[k] || k);
  app.className = 'pg-' + k; app.innerHTML = R[k](route[1], route[2]); E.hydrate(app); after(); if (keep) scrollTo(0, y); else { scrollTo(0, 0); }
  document.title = ($('h1', app) || {}).textContent + ' | Elite Home Solutions';
}
addEventListener('hashchange', function () { if (dlg.open) dlg.close(); draw(); if (!matchMedia('(pointer:coarse)').matches) app.focus({ preventScroll: true }); });

/* ---------- overview ---------- */
R.overview = function () {
  var P = D().projects, x = E.inbox(), c = counts(), k = function (s) { return P.filter(function (p) { return p.status === s && !priv(p); }).length; }, h = new Date().getHours();
  var rec = P.filter(function (p) { return p.status !== 'archived'; }).slice().sort(function (a, z) { return (z.updatedAt || 0) - (a.updatedAt || 0); }).slice(0, 5), live = E.site().list.slice(0, 4), nx = x.consults.filter(function (r) { return r.status === 'new'; }).slice(0, 3);
  return '<div class="hello"><h1>' + (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + '</h1><p>What would you like to do?</p></div>' +
    '<div class="quick"><a class="q-main" href="#project/new"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg><span><b>Add New Project</b><small>Photos, a few words, publish. About two minutes.</small></span></a><a href="#photos/upload"><b>Upload Photos</b><small>Add now, sort later</small></a><a href="#content"><b>Edit Website</b><small>Words, photos, hours</small></a><a href="#requests"><b>View Requests</b><small>' + (c.requests ? c.requests + ' new' : 'All caught up') + '</small></a></div>' +
    '<ul class="nums"><li><a href="#projects"><b>' + k('published') + '</b>Published projects</a></li><li><a href="#projects/draft"><b>' + k('draft') + '</b>Draft projects</a></li><li><a href="#requests"><b>' + c.requests + '</b>New requests</a></li><li><a href="#messages"><b>' + c.messages + '</b>Unread messages</a></li></ul>' +
    '<div class="ov"><section><div class="sh"><h2>New requests</h2><a href="#requests">See all</a></div>' + (nx.length ? '<ul class="lines">' + nx.map(rq).join('') + '</ul>' : '<p class="none">Nothing new. Requests from your website land here.</p>') + '</section><section><div class="sh"><h2>Recently updated</h2><a href="#projects">See all</a></div><ul class="lines">' + rec.map(function (p) { return '<li><a class="ln" href="#project/' + p.id + '/1"><span class="th">' + pimg(p, '64px') + '</span><span><b>' + esc(W(p).title || 'Untitled project') + '</b><small>' + (p.updatedAt ? when(p.updatedAt) : 'From your current website') + '</small></span>' + '<span class="chip ' + stat(p)[1] + '">' + stat(p)[0] + '</span></a></li>'; }).join('') + '</ul></section></div>' +
    '<section class="ov-w"><div class="sh"><h2>On your website now</h2><a href="projects.html" target="_blank">Open the gallery</a></div><div class="ov-g">' + live.map(function (p) { return '<a href="' + _.purl(p) + '" target="_blank">' + _.cover(p, { sizes: '(min-width:900px) 24vw,50vw', alt: '' }) + '<b>' + esc(p.title) + '</b></a>'; }).join('') + '</div></section>';
};
function rq(r) { return '<li><a class="ln" href="#requests/' + r.id + '"><span><b>' + esc(r.name) + '</b><small>' + esc([r.place, r.services.map(svcName).join(', ')].filter(Boolean).join(': ')) + '</small></span><small class="t">' + when(r.at) + '</small></a></li>'; }

/* ---------- projects ---------- */
R.projects = function (sub) {
  if (sub) ui.pf = sub;
  var all = D().projects, F = { all: function (p) { return p.status !== 'archived'; }, published: function (p) { return p.status === 'published'; }, customer: function (p) { return acc(p) && p.status !== 'archived'; }, draft: function (p) { return (p.status === 'draft' && !priv(p)) || (p.status === 'published' && p.draft); }, featured: function (p) { return feat(p.id) && p.status === 'published'; }, archived: function (p) { return p.status === 'archived'; } };
  var L = all.filter(F[ui.pf]), q = ui.pq.toLowerCase(); if (q) L = L.filter(function (p) { return (W(p).title + ' ' + W(p).cats.map(function (c) { return _.cat(c).label; }).join(' ')).toLowerCase().indexOf(q) > -1; });
  return top('Projects', '<a class="btn blue big" href="#project/new">Add New Project</a>') + '<div class="bar"><div class="seg" role="group" aria-label="Show">' + [['all', 'All'], ['published', 'Published'], ['draft', 'Drafts'], ['customer', 'For Clients'], ['featured', 'Featured'], ['archived', 'Archived']].map(function (x) { return '<a href="#projects/' + x[0] + '"' + (ui.pf === x[0] ? ' aria-current="true"' : '') + '>' + x[1] + ' <span>' + all.filter(F[x[0]]).length + '</span></a>'; }).join('') + '</div><input type="search" data-in="pq" value="' + esc(ui.pq) + '" placeholder="Find a project" aria-label="Find a project"></div>' +
    (L.length ? '<ul class="cards">' + L.map(card).join('') + '</ul>' : '<div class="none big"><p>' + ({ draft: 'No drafts. Anything you save without publishing waits here.', archived: 'Nothing archived. Archive a project to take it off the website without deleting it.' }[ui.pf] || 'No projects match.') + '</p><a class="btn blue" href="#project/new">Add New Project</a></div>');
};
function card(p) {
  var w = W(p);
  return '<li class="card"><a class="card-p" href="#project/' + p.id + '/1" aria-label="Edit ' + esc(w.title || 'Untitled project') + '">' + pimg(p, '(min-width:900px) 25vw,100vw') + '</a><div class="card-b"><h2><a href="#project/' + p.id + '/1">' + esc(w.title || 'Untitled project') + '</a></h2><p>' + esc([w.cats.map(function (c) { return _.cat(c).label; })[0], _.pics(X.n ? X.n(p) : w.photos.length)].filter(Boolean).join(', ')) + '</p><p class="chips">' + chip(p) + '</p><div class="row"><a class="btn sm" href="#project/' + p.id + '/1">Edit</a>' + b('menu', 'More', 'sm', ' data-id="' + p.id + '"') + '</div></div></li>';
}
function pmenu(p) {
  if (acc(p) && X.menu) return X.menu(p);
  var on = p.status === 'published', w = W(p), it = function (a, l, s, c) { return '<button type="button" class="mi ' + (c || '') + '" data-act="' + a + '" data-id="' + p.id + '"><b>' + l + '</b><small>' + s + '</small></button>'; };
  modal('<h2 id="dlg-t">' + esc(w.title || 'Untitled project') + '</h2><div class="menu">' + (on ? '<a class="mi" href="' + _.purl(Object.assign({}, p.live, { slug: p.slug, seed: p.seed, status: 'published' })) + '" target="_blank"><b>View on website</b><small>Opens in a new tab</small></a>' + it('copylink', 'Copy link', 'To text or post') + it('feature', feat(p.id) ? 'Remove from homepage' : 'Feature on homepage', feat(p.id) ? 'Stays in your gallery' : 'Shows near the top of your homepage') : '') +
    (p.status === 'archived' ? it('restore', 'Restore', 'Brings it back as a draft') : on ? it('unpublish', 'Unpublish', 'Hides it from visitors and keeps it as a draft') : it('publish', 'Publish', 'Puts it on your website')) + (p.status === 'archived' ? '' : it('sendc', 'Send to Client', 'Gives one homeowner a private copy')) + it('dup', 'Duplicate', 'Start a new draft from this one') + (p.status !== 'archived' ? it('archive', 'Archive', 'Takes it off the website and out of the way') : '') + it('del', 'Delete', 'Removes the project for good', 'red') + '</div><div class="row end"><button type="button" class="btn" data-act="close">Close</button></div>', 'sheet');
}
function publish(p) {
  var w = p.draft || clone(p.live), miss = !w.title.trim() ? [1, 'Give the project a title first.'] : !w.cats.length ? [1, 'Pick at least one category first.'] : !w.photos.length ? [2, 'Add at least one photo first.'] : null;
  if (miss) { toast(miss[1]); go('#project/' + p.id + '/' + miss[0]); return false; }
  var home = wantsHome(p); w = clone(w); delete w.home;
  if (!w.photos.some(function (x) { return x.id === w.cover; })) w.cover = w.photos[0].id;
  if (w.ba && !(w.photos.some(function (x) { return x.id === w.ba.before; }) && w.photos.some(function (x) { return x.id === w.ba.after; }))) { w.ba = null; w.opt.ba = false; }
  p.live = w; p.draft = null; p.status = 'published'; p.updatedAt = Date.now(); if (!p.publishedAt && !p.seed) p.publishedAt = Date.now();
  setHome(p.id, home); save(); return true;
}
function setHome(id, on) { both(function (c) { var i = c.featured.indexOf(id); if (on && i < 0) c.featured.unshift(id); if (!on && i > -1) c.featured.splice(i, 1); }); }
function unlink(id) { both(function (c) { c.featured = c.featured.filter(function (x) { return x !== id; }); c.home.slides = c.home.slides.filter(function (x) { return x !== id; }); c.home.outPicks = c.home.outPicks.filter(function (x) { return x !== id; }); }); }
var pubUrl = function (p) { return new URL(_.purl(Object.assign({}, p.live, { slug: p.slug, seed: p.seed, status: 'published' })), location.href).href; };
function live(p) {
  var u = pubUrl(p);
  modal('<svg class="roof" viewBox="0 0 120 70" fill="none" aria-hidden="true"><path pathLength="1" d="M4 62L60 8L116 62M24 62H96M44 44L56 56L78 34"/></svg><h2 id="dlg-t">Your project is live!</h2><p>' + esc(p.live.title) + ' is on your website now' + (feat(p.id) ? ', and it is featured on your homepage' : '') + '.</p><div class="stack"><a class="btn blue big" href="' + esc(u) + '" target="_blank">View Project</a>' + b('copylink', 'Copy Project Link', '', ' data-id="' + p.id + '"') + '<a class="btn" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u) + '" target="_blank" rel="noopener">Share on Facebook</a><a class="btn" href="#project/new" data-act="close">Add Another Project</a></div>' + (p.seed ? '' : '<p class="note">Demo: a new project lives only in this browser, so the link will not open for other people yet. On the finished site it works for everyone.</p>'), 'live');
  history.replaceState(null, '', '#projects'); ui.pf = 'all'; var y = dlg.open; draw(); if (y && !dlg.open) dlg.showModal();
}

/* ---------- add / edit a project, four steps ---------- */
var fresh = null;
function blank() { return { id: E.uid('j'), slug: '', seed: false, status: 'draft', publishedAt: 0, updatedAt: Date.now(), live: null, draft: { title: '', cats: [], city: '', state: 'AL', short: '', desc: '', scope: [], materials: '', photos: [], cover: '', pos: [50, 50], ba: null, opt: { portfolio: true, services: true, ba: false, loc: true, similar: true }, home: false } }; }
function keep(p) { if (fresh === p && !proj(p.id)) { D().projects.unshift(p); history.replaceState(null, '', '#project/' + p.id + '/' + (route[2] || 1)); route[1] = p.id; } if (!p.publishedAt && !p.seed && !p.live) p.slug = E.slugify(W(p).title, p.id); save(); var s = $('[data-saved]'); if (s) s.textContent = p.live ? 'Edits saved, not published yet' : priv(p) ? 'Saved' : 'Draft saved'; var d = $('[data-act=discard]'); if (d) d.hidden = !p.draft; }
var cur = function () { return route[0] === 'project' ? (proj(route[1]) || fresh) : null; };
R.project = function (id, step) {
  var p; if (id === 'new') { p = fresh = blank(); step = 1; } else p = proj(id) || (fresh && fresh.id === id ? fresh : null);
  if (!p) return top('That project is gone', '<a class="btn blue" href="#projects">Back to Projects</a>');
  step = +step || 1; var w = W(p), S = ['Details', 'Photos', 'Display', 'Preview'];
  var h = top(id === 'new' || (!p.live && !acc(p)) ? 'Add a project' : esc(w.title || 'Edit project'), '<span class="saved" data-saved>' + (p.live ? (p.draft ? 'Edits saved, not published yet' : 'Published') : priv(p) ? 'Homeowner only' : proj(p.id) ? 'Draft saved' : '') + '</span>' + (p.live ? b('discard', 'Discard edits', 'sm', ' data-id="' + p.id + '"' + (p.draft ? '' : ' hidden')) : ''), ['#projects', 'Projects']) +
    '<ol class="steps">' + S.map(function (s, i) { return '<li><a href="#project/' + p.id + '/' + (i + 1) + '" data-step' + (step === i + 1 ? ' aria-current="step"' : '') + '><i>' + (i + 1) + '</i>' + s + '</a></li>'; }).join('') + '</ol><div class="wz s' + step + '">' + STEP[step](p, w) + '</div>';
  if (step === 4 && priv(p)) return h + X.foot(p) ;
  return h + '<div class="wz-f">' + (step > 1 ? '<a class="btn" href="#project/' + p.id + '/' + (step - 1) + '" data-step>Back</a>' : '') + (step < 4 ? b('savedraft', p.live ? 'Save Edits' : priv(p) ? 'Save' : 'Save Draft') + '<a class="btn blue big" href="#project/' + p.id + '/' + (step + 1) + '" data-step>Next: ' + S[step] + '</a>' : b('savedraft', p.live ? 'Save Edits' : 'Save Draft') + '<a class="btn" href="project.html?job=' + esc(p.slug) + '&preview=1" target="_blank">Preview Project</a>' + b('sendc', 'Send to Client', '', ' data-id="' + p.id + '"') + b('wpublish', p.live ? 'Publish Changes' : 'Publish Project', 'blue big')) + '</div>';
};
var STEP = {
  1: function (p, w) {
    return '<div class="col">' + f('Project title', '<input data-w="title" value="' + esc(w.title) + '" placeholder="Covered back porch" maxlength="80">') +
      '<fieldset class="f"><legend>What kind of job was it?</legend><div class="pick">' + CATS.map(function (c) { return '<label><input type="checkbox" data-cat="' + c.id + '"' + (w.cats.indexOf(c.id) > -1 ? ' checked' : '') + '><span>' + c.label + '</span></label>'; }).join('') + '</div><small>The first one you pick is the main category. It also decides which service page the job shows up on.</small></fieldset>' +
      '<div class="two">' + f('City', '<input data-w="city" value="' + esc(w.city) + '" list="cities" placeholder="Auburn">', 'Never the street address.') + f('State', '<select data-w="state"><option' + (w.state === 'AL' ? ' selected' : '') + '>AL</option><option' + (w.state === 'GA' ? ' selected' : '') + '>GA</option></select>') + '</div><datalist id="cities">' + CD().areas.map(function (a) { return '<option value="' + esc(a.split(',')[0]) + '">'; }).join('') + '</datalist>' +
      f('Short description', '<input data-w="short" value="' + esc(w.short) + '" maxlength="140" placeholder="One line people see in the gallery">') +
      f('Full description', '<textarea data-w="desc" rows="7" placeholder="What did the homeowner want? What did you build? Anything you are proud of?">' + esc(w.desc) + '</textarea>', 'Write it like you would tell a neighbor.') +
      '<details' + (w.materials || w.scope.length ? ' open' : '') + '><summary>Materials and details (optional)</summary>' + f('Scope of work', '<textarea data-w="scope" rows="4" placeholder="New deck&#10;Stairs and railing">' + esc(w.scope.join('\n')) + '</textarea>', 'One item per line.') + f('Materials used', '<textarea data-w="materials" rows="2">' + esc(w.materials) + '</textarea>') + '</details></div>';
  },
  2: function (p, w) {
    if (priv(p)) return X.photos(p, w);
    return '<div class="drop" data-drop><p><b>Add photos of this job</b></p><p class="d-a"><label class="btn blue big"><input type="file" accept="image/*" multiple data-up="project">Choose Photos</label><label class="btn cam"><input type="file" accept="image/*" capture="environment" data-up="project">Take a Photo</label>' + b('fromlib', 'From Photo Library') + '</p><small class="d-h">Pick as many as you like, or drag them here from a computer.</small><small>Photos are resized for fast loading and location data is removed.</small>' + (acc(p) ? X.vis() : '') + '</div><div class="prog" data-prog hidden><i></i><span></span></div>' +
      (w.photos.length ? '<div class="cov"><div><h2>Cover photo</h2><p>Drag the photo, or tap the spot that matters most. This is how it gets cropped in the gallery.</p></div><div class="cov-f" data-focal tabindex="0" role="slider" aria-label="Cover photo position. Use the arrow keys." aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(w.pos[1]) + '" aria-valuetext="' + Math.round(w.pos[0]) + '% across, ' + Math.round(w.pos[1]) + '% down">' + _.img(w.cover || w.photos[0].id, { sizes: '420px', pos: w.pos, alt: '' }) + '<i style="left:' + w.pos[0] + '%;top:' + w.pos[1] + '%"></i></div><div class="cov-t">' + _.img(w.cover || w.photos[0].id, { sizes: '160px', pos: w.pos, alt: '' }) + '</div></div>' : '') +
      '<div class="sh"><h2>' + (w.photos.length ? _.pics(w.photos.length) : 'No photos yet') + '</h2>' + (w.photos.length > 1 ? '<small>Drag the handle, or use the arrows, to change the order.</small>' : '') + '</div><ul class="phs" data-phs>' + w.photos.map(function (x, i) { return phRow(p, w, x, i); }).join('') + '</ul>' + (acc(p) ? X.only(p) : '');
  },
  3: function (p, w) {
    var o = w.opt, can = w.photos.length > 1, sel = function (k) { return '<div class="ba-s" role="radiogroup" aria-label="' + (k === 'before' ? 'Before' : 'After') + ' photo">' + w.photos.map(function (x) { var on = w.ba && w.ba[k] === x.id; return '<button type="button" role="radio" aria-checked="' + !!on + '" data-act="ba" data-k="' + k + '" data-id="' + x.id + '">' + _.img(x.id, { thumb: 1, sizes: '110px', alt: x.cap || 'Photo ' + (w.photos.indexOf(x) + 1) }) + '</button>'; }).join('') + '</div>'; };
    if (priv(p)) return '<div class="col">' + X.access(p, w) + '</div>';
    return '<div class="col">' + X.access(p, w) + sw('data-home', wantsHome(p), 'Feature on homepage', 'Shows with your best work near the top') + (acc(p) ? '' : sw('data-opt="portfolio"', o.portfolio, 'Show in portfolio', 'Listed on the Our Work page')) + sw('data-opt="services"', o.services, 'Display on related service pages', w.cats.length ? w.cats.map(function (c) { return _.cat(c).service ? svcName(_.cat(c).service) : ''; }).filter(Boolean).join(', ') || 'This category has no service page' : 'Pick a category in step 1') +
      sw('data-opt="ba"' + (can ? '' : ' disabled'), o.ba && can, 'Enable before-and-after comparison', can ? 'Visitors drag a line between two photos' : 'Needs at least two photos') + (o.ba && can ? '<div class="ba-p"><h3>Before photo</h3>' + sel('before') + '<h3>After photo</h3>' + sel('after') + '<small>It looks best when both were taken from about the same spot.</small></div>' : '') +
      sw('data-opt="loc"', o.loc, 'Display general location', w.city ? esc(w.city + ', ' + w.state) : 'No city added yet') + sw('data-opt="similar"', o.similar, 'Allow similar project requests', 'Adds a button so visitors can ask for one like it') + '</div>';
  },
  4: function (p, w) {
    if (priv(p)) return X.preview(p);
    var miss = [!w.title.trim() && ['1', 'Add a title'], !w.cats.length && ['1', 'Pick a category'], !w.photos.length && ['2', 'Add at least one photo']].filter(Boolean);
    return (miss.length ? '<div class="warn"><b>Almost there.</b> ' + miss.map(function (m) { return '<a href="#project/' + p.id + '/' + m[0] + '" data-step>' + m[1] + '</a>'; }).join('') + '</div>' : '') + frame('project.html?job=' + p.slug + '&preview=1', 'This is exactly how the page will look.');
  }
};
function phRow(p, w, x, i) {
  var c = (w.cover || w.photos[0].id) === x.id, n = w.photos.length, d = ' data-i="' + i + '"';
  return '<li class="ph" data-pid="' + x.id + '"><div class="ph-i">' + _.img(x.id, { thumb: 1, sizes: '260px', alt: x.cap || 'Photo ' + (i + 1) }) + (c ? '<b>Cover</b>' : '') + (n > 1 ? '<span class="grip" data-grip aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 8h14M5 12h14M5 16h14"/></svg></span>' : '') + '</div><div class="ph-c"><input data-cap' + d + ' value="' + esc(x.cap) + '" placeholder="Caption (optional)" aria-label="Caption for photo ' + (i + 1) + '" maxlength="140"><select data-stage' + d + ' aria-label="Stage of photo ' + (i + 1) + '">' + [['before', 'Before'], ['during', 'During'], ['after', 'After']].concat(acc(p) ? [['detail', 'Detail']] : []).map(function (s) { return '<option value="' + s[0] + '"' + (x.stage === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select><div class="ph-b"><button type="button" data-act="mv" data-d="-1"' + d + (i ? '' : ' disabled') + ' aria-label="Move photo ' + (i + 1) + ' earlier"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" data-act="mv" data-d="1"' + d + (i < n - 1 ? '' : ' disabled') + ' aria-label="Move photo ' + (i + 1) + ' later"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><button type="button" data-act="cover"' + d + (c ? ' disabled' : '') + '>Cover</button><button type="button" data-act="rot"' + d + '>Rotate</button>' + (acc(p) ? '<button type="button" data-act="hide1"' + d + '>Homeowner Only</button>' : '') + '<button type="button" data-act="rmph"' + d + '>Remove</button></div></div></li>';
}
function frame(u, note) { return '<div class="pv" data-dev="' + ui.dev + '"><div class="pv-b"><small>' + (note || '') + '</small><div class="seg" role="group" aria-label="Preview size"><button type="button" data-act="dev" data-v="desktop" aria-pressed="' + (ui.dev === 'desktop') + '">Desktop</button><button type="button" data-act="dev" data-v="mobile" aria-pressed="' + (ui.dev === 'mobile') + '">Mobile</button></div></div><div class="pv-w"><iframe src="' + esc(u) + '" title="Website preview"></iframe></div></div>'; }
function fitFrame() { $$('.pv').forEach(function (v) { var w = $('.pv-w', v), i = $('iframe', v), d = ui.dev === 'desktop', fw = d ? 1280 : 390, k = Math.min(1, w.clientWidth / fw), h = w.clientHeight; if (!w.clientWidth) return; i.style.width = fw + 'px'; i.style.height = h / k + 'px'; i.style.transform = 'scale(' + k + ')'; i.style.marginLeft = Math.max(0, (w.clientWidth - fw * k) / 2) + 'px'; }); }
addEventListener('resize', fitFrame);

/* uploads */
function upload(files, to) {
  var L = [].slice.call(files).filter(function (x) { return /^image\//.test(x.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(x.name); }), done = 0, bad = [], ids = [], p = to === 'project' ? cur() : null, bar = $('[data-prog]');
  if (!L.length) { toast('Those are not photos. Try JPG or PNG files.'); return Promise.resolve([]); }
  function tick() { var x = $('[data-prog]') || bar; if (!x) return; x.hidden = false; $('i', x).style.width = Math.round(done / L.length * 100) + '%'; $('span', x).textContent = done < L.length ? 'Preparing photo ' + (done + 1) + ' of ' + L.length : 'All photos ready'; }
  var q = L.map(function (x, i) { return [x, i]; }), out = [];
  tick();
  function next() { var j = q.shift(); if (!j) return Promise.resolve(); return E.addPhoto(j[0], j[0].name.replace(/\.[a-z0-9]+$/i, '')).then(function (id) { out[j[1]] = id; }, function () { bad.push(j[0].name); }).then(function () { done++; tick(); if (p && route[0] === 'project' && route[2] === '2') ghost(out); return next(); }); }
  return Promise.all([next(), next()]).then(function () {
    ids = out.filter(Boolean);
    if (p && ids.length && acc(p) && (priv(p) || ui.vis !== 'public')) X.add(p, ids); else if (p && ids.length) { var w = edit(p); ids.forEach(function (id) { w.photos.push({ id: id, stage: 'after', cap: '' }); }); if (!w.cover) w.cover = w.photos[0].id; keep(p); } else save();
    toast(ids.length ? _.pics(ids.length) + ' added' + (bad.length ? '. ' + bad.length + ' could not be read' : '') : 'Those photos could not be read. Try saving them as JPG first.');
    if (cur() === p || !p) draw(true); return ids;
  });
}
function ghost(out) { var u = $('[data-phs]'); if (!u) return; $$('.gh', u).forEach(function (x) { x.remove(); }); out.filter(Boolean).forEach(function (id) { u.insertAdjacentHTML('beforeend', '<li class="ph gh"><div class="ph-i">' + _.img(id, { thumb: 1, alt: '' }) + '</div></li>'); }); E.hydrate(u); }

/* ---------- photo library ---------- */
function allPhotos() {
  var ids = Object.keys(window.EHS_PHOTOS).filter(function (i) { return !(D().photos[i] && D().photos[i].gone); }), up = Object.keys(D().photos).filter(function (i) { return (D().photos[i].idb || D().photos[i].client) && !E.privatePhoto(i); }).sort(function (a, z) { return (D().photos[z].added || 0) - (D().photos[a].added || 0); });
  return up.concat(ids.filter(function (i) { return up.indexOf(i) < 0; }));
}
R.photos = function (sub) {
  var P = D().projects, L = allPhotos(), use = {}; L.forEach(function (i) { use[i] = E.usedIn(i); });
  var F = ui.lf; if (F === 'none') L = L.filter(function (i) { return !use[i].length; }); else if (F === 'new') L = L.filter(function (i) { return D().photos[i] && D().photos[i].idb; }); else if (F === 'featured') L = L.filter(function (i) { return use[i].some(function (p) { return feat(p.id) && W(p).cover === i; }) || E.sitePhotoUse(i).length; }); else if (F.indexOf('p:') === 0) L = L.filter(function (i) { return use[i].some(function (p) { return p.id === F.slice(2); }); });
  if (ui.lc) L = L.filter(function (i) { return use[i].some(function (p) { return W(p).cats.indexOf(ui.lc) > -1; }); });
  var q = ui.lq.toLowerCase(); if (q) L = L.filter(function (i) { var x = E.photo(i); return ((x.alt || '') + ' ' + (x.name || '') + ' ' + use[i].map(function (p) { return W(p).title; }).join(' ')).toLowerCase().indexOf(q) > -1; });
  var n = Object.keys(ui.sel).length, groups = {}, G = [];
  L.forEach(function (i) { var a = D().photos[i] && D().photos[i].added, k = a ? new Date(a).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'From your current website'; if (!groups[k]) { groups[k] = []; G.push(k); } groups[k].push(i); });
  if (sub === 'upload') setTimeout(function () { history.replaceState(null, '', '#photos'); var d = $('[data-drop]'); if (d) d.classList.add('hot'); }, 0);
  return top('Photo Library', '<label class="btn blue big"><input type="file" accept="image/*" multiple data-up="lib">Upload Photos</label>') + '<div class="drop slim" data-drop><small>Drag photos anywhere in this box, or tap Upload Photos. You can put them in a project later.</small></div><div class="prog" data-prog hidden><i></i><span></span></div>' +
    '<div class="bar"><select data-in="lf" aria-label="Show photos"><option value="all">All photos</option><option value="none"' + (F === 'none' ? ' selected' : '') + '>Not in a project</option><option value="new"' + (F === 'new' ? ' selected' : '') + '>Added by you</option><option value="featured"' + (F === 'featured' ? ' selected' : '') + '>Featured on the website</option><optgroup label="By project">' + P.map(function (p) { return '<option value="p:' + p.id + '"' + (F === 'p:' + p.id ? ' selected' : '') + '>' + esc(W(p).title || 'Untitled project') + '</option>'; }).join('') + '</optgroup></select><select data-in="lc" aria-label="Category"><option value="">Any category</option>' + CATS.map(function (c) { return '<option value="' + c.id + '"' + (ui.lc === c.id ? ' selected' : '') + '>' + c.label + '</option>'; }).join('') + '</select><input type="search" data-in="lq" value="' + esc(ui.lq) + '" placeholder="Search photos" aria-label="Search photos"></div>' +
    (n ? '<div class="selbar"><b>' + n + ' selected</b>' + b('bulkmove', 'Move to a Project', 'sm') + b('bulkdel', 'Delete', 'sm') + b('selnone', 'Clear', 'sm') + '</div>' : '') +
    (L.length ? G.map(function (k) { return '<h2 class="gh2">' + k + ' <span>' + groups[k].length + '</span></h2><ul class="lib">' + groups[k].map(function (i) { var u = use[i][0]; return '<li><button type="button" data-act="photo" data-id="' + i + '">' + _.img(i, { thumb: 1, sizes: '(min-width:900px) 15vw,45vw', alt: E.photo(i).alt || E.photo(i).name || 'Photo' }) + '<span' + (u ? '' : ' class="un"') + '>' + (u ? esc(W(u).title || 'Untitled project') : 'Not in a project') + '</span></button><label class="ck"><input type="checkbox" data-sel="' + i + '"' + (ui.sel[i] ? ' checked' : '') + ' aria-label="Select photo"><i></i></label></li>'; }).join('') + '</ul>'; }).join('') : '<p class="none big">No photos match.</p>');
};
function photoDlg(i) {
  var x = E.photo(i), u = E.usedIn(i), su = E.sitePhotoUse(i), m = D().photos[i] || {};
  modal('<div class="pd"><div class="pd-i">' + _.img(i, { sizes: '600px' }) + '</div><div><h2 id="dlg-t">' + esc(m.name || 'Photo') + '</h2><p>' + (u.length ? 'In ' + u.map(function (p) { return '<a href="#project/' + p.id + '/2">' + esc(W(p).title || 'Untitled project') + '</a>'; }).join(', ') : 'Not in a project yet') + '.' + (su.length ? ' Also used on ' + esc(su.join(', ')) + '.' : '') + '</p><p><small>' + x.w + ' x ' + x.h + (m.now ? '. Resized from ' + mb(m.was) + ' to ' + mb(m.now) : '') + '</small></p>' + f(u.length ? 'Move to another project' : 'Put it in a project', projSel()) + b('move1', u.length ? 'Move Photo' : 'Add to Project', '', ' data-id="' + i + '"') + f('Use it on the website', '<select id="use"><option value="">Choose a spot</option><option value="home.outPhoto">Homepage: outdoor living section</option><option value="home.aboutPhoto">Homepage: about section</option><option value="about.photos.0">About page: main photo</option>' + CD().services.map(function (s, k) { return '<option value="services.' + k + '.photo">Service page: ' + esc(s.name) + '</option>'; }).join('') + '</select>') + b('useon', 'Use Here', '', ' data-id="' + i + '"') + '<div class="row end">' + b('delph', 'Delete Photo', 'redt', ' data-id="' + i + '"') + b('close', 'Close') + '</div></div></div>', 'wide');
}
var mb = function (n) { return n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.round(n / 1e3) + ' KB'; };
var projSel = function () { return '<select id="toproj"><option value="">Choose a project</option>' + D().projects.filter(function (p) { return p.status !== 'archived'; }).map(function (p) { return '<option value="' + p.id + '">' + esc(W(p).title || 'Untitled project') + (p.status === 'draft' ? ' (draft)' : '') + '</option>'; }).join('') + '</select>'; };
function eachF(p, fn) { [p.live, p.draft].forEach(function (x) { if (x) fn(x); }); }
function pull(p, ids) { if (acc(p)) X.drop(p, ids); eachF(p, function (w) { w.photos = w.photos.filter(function (x) { return ids.indexOf(x.id) < 0; }); if (ids.indexOf(w.cover) > -1) { w.cover = w.photos[0] ? w.photos[0].id : ''; w.pos = [50, 50]; } if (w.ba && (ids.indexOf(w.ba.before) > -1 || ids.indexOf(w.ba.after) > -1)) { w.ba = null; w.opt.ba = false; } }); p.updatedAt = Date.now(); }
function empties(ids, but) { return D().projects.filter(function (p) { return p.id !== but && p.status === 'published' && p.live.photos.every(function (x) { return ids.indexOf(x.id) > -1; }); }); }
function move(ids, pid) {
  if (!pid) { toast('Choose a project first.'); return false; }
  var e = empties(ids, pid); if (e.length) { toast('That would leave ' + e[0].live.title + ' with no photos. Unpublish it or add another photo first.'); return false; }
  var t = proj(pid); ids.forEach(function (i) { E.usedIn(i).forEach(function (p) { if (p.id !== pid) pull(p, [i]); }); if (priv(t)) return X.add(t, [i], 1); eachF(t, function (w) { if (!w.photos.some(function (x) { return x.id === i; })) w.photos.push({ id: i, stage: 'after', cap: '' }); if (!w.cover) w.cover = i; }); }); t.updatedAt = Date.now(); ui.sel = {}; save(); toast(_.pics(ids.length) + ' moved to ' + (W(t).title || 'the project')); return true;
}
function delPhotos(ids) {
  var liveIn = {}, site = []; ids.forEach(function (i) { E.usedIn(i).forEach(function (p) { if (p.status === 'published') liveIn[p.live.title] = 1; }); site = site.concat(E.sitePhotoUse(i)); });
  var e = empties(ids), names = Object.keys(liveIn); if (site.length) { modal('<h2 id="dlg-t">This photo is on your website</h2><p>It is used on ' + esc(site.join(', ')) + '. Pick a different photo there first, then delete this one.</p><div class="row end">' + b('close', 'Got It', 'blue') + '</div>'); return Promise.resolve(false); }
  if (e.length) { modal('<h2 id="dlg-t">' + esc(e[0].live.title) + ' would have no photos</h2><p>A published project needs at least one. Add another photo or unpublish the project, then delete this one.</p><div class="row end">' + b('close', 'Got It', 'blue') + '</div>'); return Promise.resolve(false); }
  return ask(ids.length > 1 ? 'Delete ' + ids.length + ' photos?' : 'Delete this photo?', names.length ? '<b>Visitors can see ' + (ids.length > 1 ? 'some of these' : 'this photo') + ' right now</b> in ' + esc(names.join(', ')) + '. Deleting takes it off the website right away. This cannot be undone.' : 'It is not showing on your website. This cannot be undone.', 'Delete', true).then(function (y) {
    if (!y) return false; ids.forEach(function (i) { E.usedIn(i).forEach(function (p) { pull(p, [i]); }); kill(i); }); ui.sel = {}; save(); toast(ids.length > 1 ? 'Photos deleted' : 'Photo deleted'); return true;
  });
}
function kill(i) { if (window.EHS_PHOTOS[i]) D().photos[i] = { gone: 1 }; else { delete D().photos[i]; E.blobs.del(i); E.blobs.del(i + ':t'); } }
/* pick one or more photos from the library */
function picker(title, multi) {
  return new Promise(function (ok) {
    var got = [], r = null, L = allPhotos();
    modal('<div class="pk-h"><h2 id="dlg-t">' + title + '</h2><input type="search" placeholder="Search photos" aria-label="Search photos"><label class="btn"><input type="file" accept="image/*"' + (multi ? ' multiple' : '') + '>Upload New</label></div><ul class="lib pk"></ul><div class="row end"><button type="button" class="btn" data-no>Cancel</button>' + (multi ? '<button type="button" class="btn blue" data-ok disabled>Add Photos</button>' : '') + '</div>', 'wide');
    var ul = $('.pk', dlg), paint = function () { var q = $('input[type=search]', dlg).value.toLowerCase(); ul.innerHTML = L.filter(function (i) { return !q || ((E.photo(i).alt || '') + (E.photo(i).name || '') + E.usedIn(i).map(function (p) { return W(p).title; }).join(' ')).toLowerCase().indexOf(q) > -1; }).map(function (i) { return '<li><button type="button" data-g="' + i + '" aria-pressed="' + (got.indexOf(i) > -1) + '">' + _.img(i, { thumb: 1, sizes: '180px', alt: E.photo(i).alt || E.photo(i).name || 'Photo' }) + '</button></li>'; }).join(''); E.hydrate(ul); };
    paint(); $('input[type=search]', dlg).oninput = paint;
    ul.onclick = function (e) { var t = e.target.closest('[data-g]'); if (!t) return; if (!multi) { r = [t.dataset.g]; dlg.close(); return; } var k = got.indexOf(t.dataset.g); k > -1 ? got.splice(k, 1) : got.push(t.dataset.g); t.setAttribute('aria-pressed', k < 0); var o = $('[data-ok]', dlg); o.disabled = !got.length; o.textContent = got.length ? 'Add ' + _.pics(got.length) : 'Add Photos'; };
    $('input[type=file]', dlg).onchange = function () { var fs = [].slice.call(this.files); this.parentNode.classList.add('busy'); Promise.all(fs.map(function (x) { return E.addPhoto(x, x.name.replace(/\.\w+$/, '')).catch(function () { return null; }); })).then(function (ids) { ids = ids.filter(Boolean); save(); if (!ids.length) return toast('That photo could not be read. Try a JPG.'); r = multi ? got.concat(ids) : ids.slice(0, 1); dlg.close(); }); };
    $('[data-no]', dlg).onclick = function () { dlg.close(); }; if (multi) $('[data-ok]', dlg).onclick = function () { r = got; dlg.close(); };
    dlg.addEventListener('close', function () { ok(r || []); }, { once: true });
  });
}

/* ---------- website content ---------- */
var SEC = [['hero', 'Homepage headline', 'index.html'], ['slides', 'Homepage slideshow', 'index.html'], ['featured', 'Featured projects', 'index.html'], ['homephotos', 'Homepage photos and text', 'index.html'], ['about', 'About Us', 'about.html'], ['contact', 'Contact information', 'contact.html'], ['hours', 'Business hours', 'contact.html'], ['social', 'Social media links', 'reviews.html'], ['areas', 'Service areas', 'about.html'], ['faq', 'Common questions', 'services/deck-construction/index.html'], ['footer', 'Footer', 'contact.html']];
var ti = function (p, v, x) { return '<input data-c="' + p + '" value="' + esc(v) + '" ' + (x || '') + '>'; }, ta = function (p, v, r) { return '<textarea data-c="' + p + '" rows="' + (r || 4) + '">' + esc(v) + '</textarea>'; };
function pubBar() { return D().content.draft ? '<div class="pub"><p><b>You have unpublished website changes.</b> Visitors still see the old version.</p>' + b('cdiscard', 'Discard', 'sm') + b('csave', 'Save Draft', 'sm') + '<a class="btn sm" href="index.html?preview=1" target="_blank">Preview</a>' + b('cpublish', 'Publish Changes', 'blue') + '</div>' : ''; }
function order(path, ids, note) {
  var P = D().projects.filter(function (p) { return p.status === 'published'; });
  return '<ul class="ord">' + ids.map(function (id, i) { var p = proj(id); if (!p) return ''; return '<li><span class="th">' + pimg(p, '64px') + '</span><b>' + esc(W(p).title) + (p.status !== 'published' ? ' <small>(not published, so it is skipped)</small>' : '') + '</b><button type="button" data-act="omv" data-path="' + path + '" data-i="' + i + '" data-d="-1"' + (i ? '' : ' disabled') + ' aria-label="Move up"><svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7"/></svg></button><button type="button" data-act="omv" data-path="' + path + '" data-i="' + i + '" data-d="1"' + (i < ids.length - 1 ? '' : ' disabled') + ' aria-label="Move down"><svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button><button type="button" data-act="orm" data-path="' + path + '" data-i="' + i + '" aria-label="Remove ' + esc(W(p).title) + '"' + (ids.length > 1 ? '' : ' disabled') + '><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>'; }).join('') + '</ul>' + f('Add a project', '<select data-oadd="' + path + '"><option value="">Choose a project</option>' + P.filter(function (p) { return ids.indexOf(p.id) < 0; }).map(function (p) { return '<option value="' + p.id + '">' + esc(W(p).title) + '</option>'; }).join('') + '</select>', note);
}
function spot(path, id, label) { return '<div class="spot"><span class="th">' + _.img(id, { thumb: 1, sizes: '140px', alt: '' }) + '</span><div><b>' + label + '</b>' + b('swap', 'Change Photo', 'sm', ' data-path="' + path + '"') + '</div></div>'; }
var CS = {
  hero: function (c) { return f('Headline', '<textarea data-c="home.h1" rows="2">' + esc(c.home.h1) + '</textarea>', 'Each line starts a new line on the page.') + f('Sentence under the headline', ta('home.sub', c.home.sub, 3)); },
  slides: function (c) { return '<p>These projects take turns behind your headline. Each one uses its cover photo and links to its page.</p>' + order('home.slides', c.home.slides, 'Three or four is plenty.'); },
  featured: function (c) { return '<p>The first project gets the biggest spot. The fourth gets the full-width photo. The first six show.</p>' + order('featured', c.featured); },
  homephotos: function (c) { return spot('home.outPhoto', c.home.outPhoto, 'Outdoor living photo') + f('Outdoor living headline', ti('home.outTitle', c.home.outTitle)) + f('Outdoor living text', ta('home.outText', c.home.outText)) + '<h3>Outdoor projects shown</h3>' + order('home.outPicks', c.home.outPicks) + spot('home.aboutPhoto', c.home.aboutPhoto, 'About section photo') + f('Closing headline', ti('home.ctaTitle', c.home.ctaTitle)) + f('Closing text', ta('home.ctaText', c.home.ctaText, 2)); },
  about: function (c) { var a = c.about; return f('Headline', ti('about.title', a.title)) + f('Introduction', ta('about.lead', a.lead, 3)) + f('About the company', ta('about.body', a.body, 9), 'Leave a blank line between paragraphs.') + f('Second headline', ti('about.craftTitle', a.craftTitle)) + f('How you work', ta('about.craft', a.craft, 6)) + a.photos.map(function (p, i) { return spot('about.photos.' + i, p, ['Main photo', 'Jobsite photo', 'Third photo', 'Fourth photo'][i]); }).join(''); },
  contact: function (c) { var k = c.company; return f('Phone number', ti('company.phone', k.phone, 'type="tel"')) + f('Public email address', ti('company.email', k.email, 'type="email"')) + f('Based in', ti('company.base', k.base), 'City and state only. Your street address is not shown.'); },
  hours: function (c) { return hoursF(c, 'c'); },
  social: function (c) { var k = c.company; return f('Facebook page', ti('company.facebook', k.facebook, 'type="url"')) + f('Facebook reviews', ti('company.fbReviews', k.fbReviews, 'type="url"')) + f('Google Business profile', ti('company.google', k.google, 'type="url"')); },
  areas: function (c) { return f('Towns you serve', '<textarea data-list="areas" rows="11">' + esc(c.areas.join('\n')) + '</textarea>', 'One per line, like Auburn, AL. New towns join the list right away. The map marks the nine you serve today.'); },
  faq: function (c) { return faqF('faq', c.faq) + '<small>These show on every service page.</small>'; },
  footer: function (c) { return f('Line under your logo', ta('footer', c.footer, 2)) + '<p>Phone, email, hours and links in the footer come from their own sections.</p>'; }
};
function hoursF(c, k) { return '<div class="hrs">' + c.company.hours.map(function (h, i) { return '<label><span>' + esc(h[0]) + '</span><input data-' + k + '="company.hours.' + i + '.1" value="' + esc(h[1]) + '"></label>'; }).join('') + '</div>'; }
function faqF(path, L) { return L.map(function (q, i) { return '<div class="qa">' + f('Question', ti(path + '.' + i + '.q', q.q)) + f('Answer', ta(path + '.' + i + '.a', q.a, 3)) + b('faqrm', 'Remove', 'sm', ' data-path="' + path + '" data-i="' + i + '"') + '</div>'; }).join('') + b('faqadd', 'Add a Question', '', ' data-path="' + path + '"'); }
R.content = function (s) {
  if (s && CS[s]) ui.cs = s; var c = CD(), x = SEC.filter(function (y) { return y[0] === ui.cs; })[0];
  return top('Website Content') + '<div data-pub>' + pubBar() + '</div><div class="ed"><nav class="ed-n" aria-label="Sections">' + SEC.map(function (y) { return '<a href="#content/' + y[0] + '"' + (y[0] === ui.cs ? ' aria-current="true"' : '') + '>' + y[1] + '</a>'; }).join('') + '<a href="#services">Service descriptions and photos</a></nav><label class="f ed-s"><span>What do you want to change?</span><select data-secsel>' + SEC.map(function (y) { return '<option value="' + y[0] + '"' + (y[0] === ui.cs ? ' selected' : '') + '>' + y[1] + '</option>'; }).join('') + '<option value="services">Service descriptions and photos</option></select></label><section class="ed-f"><h2>' + x[1] + '</h2>' + CS[ui.cs](c) + '</section><section class="ed-p" aria-label="Live preview">' + frame(x[2] + '?preview=1', 'Updates as you type') + '</section></div>';
};
R.services = function () { return top('Services') + '<div data-pub>' + pubBar() + '</div><p class="intro">Tap a service to change its photo, description, options or questions. Finished projects show up on these pages on their own.</p><ul class="cards sv">' + CD().services.map(function (s) { var n = E.site().list.filter(function (p) { return p.opt.services && p.cats.indexOf(s.cat) > -1; }).length; return '<li class="card"><a class="card-p" href="#service/' + s.id + '">' + _.img(s.photo, { sizes: '(min-width:900px) 25vw,100vw', alt: '' }) + '</a><div class="card-b"><h2><a href="#service/' + s.id + '">' + esc(s.name) + '</a></h2><p>' + n + (n === 1 ? ' project' : ' projects') + ' showing</p></div></li>'; }).join('') + '</ul>'; };
R.service = function (id) {
  var s = svc(id); if (!s) return R.services(); var i = CD().services.indexOf(s), P = 'services.' + i + '.';
  return top(esc(s.name), '', ['#services', 'Services']) + '<div data-pub>' + pubBar() + '</div><div class="ed two-up"><section class="ed-f">' + spot(P + 'photo', s.photo, 'Main photo') + f('Name', ti(P + 'name', s.name)) + f('One-line summary', ta(P + 'line', s.line, 2)) + f('Description', ta(P + 'body', s.body, 8), 'Leave a blank line between paragraphs.') + f('What you can do', '<textarea data-list="' + P + 'options" rows="7">' + esc(s.options.join('\n')) + '</textarea>', 'One per line.') + '<h3>Questions just for this service</h3>' + faqF(P + 'faq', s.faq) + '</section><section class="ed-p" aria-label="Live preview">' + frame('services/' + s.id + '/index.html?preview=1', 'Updates as you type') + '</section></div>';
};
function setP(o, path, v) { var k = path.split('.'), l = k.pop(); k.forEach(function (x) { o = o[x]; }); o[l] = v; }
function getP(o, path) { return path.split('.').reduce(function (a, k) { return a[k]; }, o); }
var ct; function csave(now) { clearTimeout(ct); var go = function () { save(); var x = $('[data-pub]'); if (x && !x.innerHTML) x.innerHTML = pubBar(); }; now ? go() : ct = setTimeout(go, 220); }

/* ---------- inboxes ---------- */
function email(r, c) {
  var s = E.settings(), on = c ? s.notifyConsult : s.notifyContact, p = r.project && D().projects.filter(function (x) { return x.slug === r.project; })[0];
  return '<details class="mail"><summary>' + (on ? 'See the email alert for this' : 'Email alerts for this are off') + '</summary>' + (on ? '<div><p><b>To:</b> ' + esc(s.notifyEmail) + '<br><b>Reply to:</b> ' + esc(r.email) + '<br><b>Subject:</b> ' + (c ? 'New consultation request from ' : 'New message from ') + esc(r.name) + '</p><p>' + esc(r.name) + '<br>' + esc(fph(r.phone)) + '<br>' + esc(r.email) + '<br>Prefers: ' + esc(r.contact) + '</p>' + (c ? '<p>Project in ' + esc(r.place) + '<br>' + esc(r.services.map(svcName).join(', ')) + '<br>' + esc(r.when) + (r.budget ? '<br>Budget: ' + esc(r.budget) : '') + '</p>' : '') + '<p>' + esc(c ? r.desc : r.msg).replace(/\n/g, '<br>') + '</p>' + (p ? '<p>Liked this project: ' + esc(W(p).title) + '<br>' + esc(p.live ? pubUrl(p) : '') + '</p>' : '') + (c && X.reqMail ? X.reqMail(r) : '') + (c && r.photos.length ? '<p>' + _.pics(r.photos.length) + ' attached</p>' : '') + '<p>Hit Reply to answer ' + esc(r.name.split(' ')[0]) + ' directly.</p></div><small>Simulated. Real emails start once the live site is connected.</small>' : '<div><p>Turn them back on in <a href="#settings">Settings</a>.</p></div>') + '</details>';
}
var fph = function (n) { var d = String(n).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : n; };
var mailto = function (r, s) { return 'mailto:' + encodeURIComponent(r.email).replace('%40', '@') + '?subject=' + encodeURIComponent(s) + '&body=' + encodeURIComponent('Hi ' + r.name.split(' ')[0] + ',\n\n'); };
R.requests = function (id) {
  var x = E.inbox().consults, L = x.filter(function (r) { return r.status === ui.rq; }), r = x.filter(function (y) { return y.id === id; })[0], n = function (s) { return x.filter(function (y) { return y.status === s; }).length; };
  if (r && r.status !== ui.rq) { ui.rq = r.status; L = x.filter(function (y) { return y.status === ui.rq; }); }
  return top('Consultation Requests') + '<div class="in' + (r ? ' open' : '') + '"><div class="in-l"><div class="seg" role="group" aria-label="Show">' + [['new', 'New'], ['contacted', 'Contacted'], ['archived', 'Archived']].map(function (s) { return '<button type="button" data-act="rq" data-v="' + s[0] + '" aria-pressed="' + (ui.rq === s[0]) + '">' + s[1] + ' <span>' + n(s[0]) + '</span></button>'; }).join('') + '</div>' + (L.length ? '<ul class="lines">' + L.map(function (y) { return '<li' + (r === y ? ' class="on"' : '') + '><a class="ln" href="#requests/' + y.id + '"><span><b>' + esc(y.name) + (y.sample ? ' <em>Sample</em>' : '') + '</b><small>' + esc(y.place) + '</small><small>' + esc(y.services.map(svcName).join(', ')) + '</small></span><small class="t">' + when(y.at) + '</small></a></li>'; }).join('') + '</ul>' : '<p class="none">' + ({ 'new': 'No new requests. When someone fills out the form on your website, it shows up here.', contacted: 'Requests you mark as contacted move here.', archived: 'Archived requests stay here if you ever need them.' })[ui.rq] + '</p>') + '</div><div class="in-d">' + (r ? reqD(r) : '<p class="none big">Pick a request to read it.</p>') + '</div></div>';
};
function reqD(r) {
  var p = r.project && D().projects.filter(function (x) { return x.slug === r.project; })[0], row = function (a, z) { return z ? '<div><dt>' + a + '</dt><dd>' + z + '</dd></div>' : ''; };
  return '<a class="bk" href="#requests">All requests</a><h2>' + esc(r.name) + (r.sample ? ' <em>Sample</em>' : '') + '</h2><p class="mut">' + when(r.at) + '. Prefers: ' + esc(r.contact.toLowerCase()) + '.</p><div class="row acts"><a class="btn blue" href="' + _.tel(r.phone) + '">Call Customer</a><a class="btn" href="' + esc(mailto(r, 'Your project with Elite Home Solutions')) + '">Email Customer</a>' + (r.status === 'new' ? b('rs', 'Mark as Contacted', '', ' data-v="contacted" data-id="' + r.id + '"') : b('rs', 'Move Back to New', '', ' data-v="new" data-id="' + r.id + '"')) + (r.status !== 'archived' ? b('rs', 'Archive', '', ' data-v="archived" data-id="' + r.id + '"') : '') + '</div>' +
    (p ? '<a class="liked" href="' + (p.status === 'published' ? esc(pubUrl(p)) : '#project/' + p.id + '/1') + '" target="_blank"><span class="th">' + pimg(p, '90px') + '</span><span><small>Wants something like this</small><b>' + esc(W(p).title) + '</b></span></a>' : '') +
    (X.req ? X.req(r) : '') + '<p class="say">' + esc(r.desc).replace(/\n/g, '<br>') + '</p><dl>' + row('Phone', '<a href="' + _.tel(r.phone) + '">' + esc(fph(r.phone)) + '</a>') + row('Email', '<a href="' + esc(mailto(r, 'Your project with Elite Home Solutions')) + '">' + esc(r.email) + '</a>') + row('Project location', esc(r.place)) + row('Services', esc(r.services.map(svcName).join(', '))) + row('Timeframe', esc(r.when)) + row('Budget', esc(r.budget) || 'Not given') + '</dl>' + (r.photos.length ? '<h3>Inspiration photos</h3><div class="insp">' + r.photos.map(function (k, i) { return '<button type="button" data-act="big" data-id="' + k + '"><img data-idb="' + k + '" alt="Inspiration photo ' + (i + 1) + '"></button>'; }).join('') + '</div>' : '') + email(r, true);
}
R.messages = function (id) {
  var box = E.inbox(), x = box.messages, m = x.filter(function (y) { return y.id === id; })[0]; if (m && !m.read) { m.read = true; E.saveInbox(box); nav('messages'); }
  if (m) ui.mf = m.archived ? 'archived' : 'inbox';
  var q = ui.mq.toLowerCase(), L = x.filter(function (y) { return !!y.archived === (ui.mf === 'archived') && (!q || [y.name, y.email, y.phone, y.city, y.msg].join(' ').toLowerCase().indexOf(q) > -1); });
  return top('Contact Messages') + '<div class="in' + (m ? ' open' : '') + '"><div class="in-l"><div class="seg" role="group" aria-label="Show"><button type="button" data-act="mf" data-v="inbox" aria-pressed="' + (ui.mf === 'inbox') + '">Inbox</button><button type="button" data-act="mf" data-v="archived" aria-pressed="' + (ui.mf === 'archived') + '">Archived</button></div><input type="search" data-in="mq" value="' + esc(ui.mq) + '" placeholder="Search messages" aria-label="Search messages">' + (L.length ? '<ul class="lines">' + L.map(function (y) { return '<li class="' + (y.read ? '' : 'un ') + (m === y ? 'on' : '') + '"><a class="ln" href="#messages/' + y.id + '"><span><b>' + esc(y.name) + (y.sample ? ' <em>Sample</em>' : '') + (y.read ? '' : '<i class="dot"><span class="vh">Unread</span></i>') + '</b><small>' + esc(y.msg.slice(0, 80)) + '</small></span><small class="t">' + when(y.at) + '</small></a></li>'; }).join('') + '</ul>' : '<p class="none">' + (q ? 'No messages match.' : 'No messages here.') + '</p>') + '</div><div class="in-d">' + (m ? '<a class="bk" href="#messages">All messages</a><h2>' + esc(m.name) + (m.sample ? ' <em>Sample</em>' : '') + '</h2><p class="mut">' + when(m.at) + (m.city ? '. From ' + esc(m.city) : '') + '. Prefers: ' + esc(m.contact.toLowerCase()) + '.</p><div class="row acts"><a class="btn blue" href="' + esc(mailto(m, 'Your message to Elite Home Solutions')) + '">Reply by Email</a><a class="btn" href="' + _.tel(m.phone) + '">Call ' + esc(fph(m.phone)) + '</a>' + b('march', m.archived ? 'Move to Inbox' : 'Archive', '', ' data-id="' + m.id + '"') + b('munread', 'Mark Unread', '', ' data-id="' + m.id + '"') + '</div><p class="say">' + esc(m.msg).replace(/\n/g, '<br>') + '</p>' + email(m, false) : '<p class="none big">Pick a message to read it.</p>') + '</div></div>';
};

/* ---------- reviews ---------- */
R.reviews = function () {
  var L = D().reviews;
  return top('Reviews', b('revadd', 'Add a Review')) + '<p class="intro">These came from your current website. Turn one off to take it down, or put it on the homepage. Reviews always show word for word. <b>' + L.filter(function (r) { return r.show; }).length + ' of ' + L.length + ' showing.</b></p><ul class="revs">' + L.map(function (r) { return '<li' + (r.show ? '' : ' class="off"') + '><div><p>' + esc(r.text) + '</p><b>' + esc(_.who(r)) + '</b> <small>' + _.src(r) + '</small></div><div class="rv-t">' + sw('data-rev="' + r.id + '" data-k="show"', r.show, 'On website') + sw('data-rev="' + r.id + '" data-k="home"' + (r.show ? '' : ' disabled'), r.home && r.show, 'On homepage') + (r.mine ? b('revdel', 'Delete', 'sm redt', ' data-id="' + r.id + '"') : '') + '</div></li>'; }).join('') + '</ul>';
};

/* ---------- settings ---------- */
R.settings = function () {
  var c = D().content.live, k = c.company, s = E.settings(), g = function (p, v, x) { return '<input data-set="' + p + '" value="' + esc(v) + '" ' + (x || '') + '>'; };
  return top('Settings') + '<div class="set"><section><h2>Company</h2><p>These save and go live as soon as you leave the box.</p>' + f('Company name', g('company.name', k.name)) + '<div class="spot logo"><span class="th">' + (k.logo ? _.img(k.logo, { thumb: 1, alt: 'Your logo' }) : '<img src="img/logo.webp" alt="Your logo" width="600" height="352">') + '</span><div><b>Logo</b><label class="btn sm"><input type="file" accept="image/*" data-up="logo">Change Logo</label>' + (k.logo ? b('logoback', 'Use the Original', 'sm') : '') + '</div></div>' + f('Business phone number', g('company.phone', k.phone, 'type="tel"')) + f('Public email address', g('company.email', k.email, 'type="email"')) + '</section>' +
    '<section><h2>Email alerts</h2>' + f('Send alerts to', '<input data-ns="notifyEmail" type="email" value="' + esc(s.notifyEmail) + '">', 'Only you see this. It can be different from your public email.') + sw('data-ns="notifyConsult"', s.notifyConsult, 'New consultation requests') + sw('data-ns="notifyContact"', s.notifyContact, 'New contact messages') + '<p class="note">Email is simulated in this demo. Open any request to see what the alert will look like.</p></section>' +
    '<section><h2>Business hours</h2>' + hoursF(c, 'set') + '</section><section><h2>Social links</h2>' + f('Facebook page', g('company.facebook', k.facebook, 'type="url"')) + f('Google Business profile', g('company.google', k.google, 'type="url"')) + '</section>' +
    '<section><h2>Website preferences</h2>' + sw('data-set="prefs.hours"', c.prefs.hours, 'Show business hours') + sw('data-set="prefs.map"', c.prefs.map, 'Show the service area map') + sw('data-set="prefs.budget"', c.prefs.budget, 'Ask about budget on the consultation form', 'It is always optional for the customer') + '</section>' +
    '<section><h2>Password</h2><form data-pass>' + f('Current password', '<input type="password" autocomplete="off" name="a">') + f('New password', '<input type="password" autocomplete="off" name="b">', 'At least 10 characters.') + f('Type it again', '<input type="password" autocomplete="off" name="c">') + '<button class="btn" type="submit">Change Password</button></form><p class="note">Sign-in is switched on with the live site. Nothing typed here is saved.</p></section>' +
    '<section class="rst"><h2>Reset the demo</h2><p>Puts every project, photo, page and message back to where it started.</p>' + b('reset', 'Reset Demo Data', 'redt') + '</section></div>';
};

/* ---------- after each draw ---------- */
function after() {
  fitFrame();
  var d = $('[data-drop]'); if (d) { ['dragover', 'dragenter'].forEach(function (e) { d.addEventListener(e, function (x) { x.preventDefault(); d.classList.add('hot'); }); }); d.addEventListener('dragleave', function () { d.classList.remove('hot'); }); d.addEventListener('drop', function (x) { x.preventDefault(); d.classList.remove('hot'); upload(x.dataTransfer.files, route[0] === 'project' ? 'project' : 'lib'); }); }
  var u = $('[data-phs]'); if (u) dragSort(u);
  var fo = $('[data-focal]'); if (fo) focal(fo);
}
function dragSort(u) {
  u.addEventListener('pointerdown', function (e) {
    var g = e.target.closest('[data-grip]'); if (!g) return; e.preventDefault(); var li = g.closest('li'), id = e.pointerId; li.classList.add('drag'); g.setPointerCapture(id);
    function mv(x) {
      if (x.clientY < 90) scrollBy(0, -14); else if (x.clientY > innerHeight - 150) scrollBy(0, 14);
      var o = document.elementsFromPoint(x.clientX, x.clientY).map(function (n) { return n.closest && n.closest('.ph'); }).filter(function (n) { return n && n !== li; })[0]; if (!o) return;
      var L = $$('.ph', u); L.indexOf(o) > L.indexOf(li) ? o.after(li) : o.before(li);
      if (!g.hasPointerCapture(id)) try { g.setPointerCapture(id); } catch (z) {}
    }
    function up() { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); li.classList.remove('drag'); var p = cur(), w = edit(p), ids = $$('.ph', u).map(function (n) { return n.dataset.pid; }); w.photos.sort(function (a, z) { return ids.indexOf(a.id) - ids.indexOf(z.id); }); keep(p); draw(true); }
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  });
}
function focal(el) {
  var p = cur(), dot = $('i', el), imgs = [$('img', el), $('.cov-t img')], put = function (x, y) { x = Math.max(0, Math.min(100, x)); y = Math.max(0, Math.min(100, y)); var w = edit(p); w.pos = [Math.round(x), Math.round(y)]; imgs.forEach(function (i) { i.style.objectPosition = x + '% ' + y + '%'; }); dot.style.left = x + '%'; dot.style.top = y + '%'; el.setAttribute('aria-valuenow', w.pos[1]); el.setAttribute('aria-valuetext', w.pos[0] + '% across, ' + w.pos[1] + '% down'); };
  var s = null;
  el.addEventListener('pointerdown', function (e) { e.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); s = { x: e.clientX, y: e.clientY, p: W(p).pos.slice(), m: 0 }; });
  el.addEventListener('pointermove', function (e) { if (!s) return; var r = el.getBoundingClientRect(), dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.abs(dx) + Math.abs(dy) > 5) s.m = 1; if (s.m) put(s.p[0] - dx / r.width * 130, s.p[1] - dy / r.height * 130); });
  el.addEventListener('pointerup', function (e) { if (!s) return; if (!s.m) { var r = el.getBoundingClientRect(); put((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); } s = null; keep(p); });
  el.addEventListener('pointercancel', function () { s = null; });
  el.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]; if (!k) return; e.preventDefault(); var q = W(p).pos; put(q[0] + k[0], q[1] + k[1]); keep(p); });
}

/* ---------- actions ---------- */
var A = {
  more: function (t) { var o = $('#side').classList.toggle('open'); t.setAttribute('aria-expanded', o); },
  close: function () { dlg.close(); },
  menu: function (t) { pmenu(proj(t.dataset.id)); },
  copylink: function (t) { var u = pubUrl(proj(t.dataset.id)); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('Project link copied'); }, function () { prompt('Copy this link', u); }); },
  feature: function (t) { var id = t.dataset.id, on = !feat(id); setHome(id, on); save(); dlg.close(); draw(true); toast(on ? 'Featured on your homepage' : 'Removed from your homepage'); },
  publish: function (t) { var p = proj(t.dataset.id); dlg.close(); if (publish(p)) live(p); },
  unpublish: function (t) { var p = proj(t.dataset.id); dlg.close(); p.draft = p.draft || clone(p.live); p.draft.home = false; p.live = null; p.status = 'draft'; p.updatedAt = Date.now(); unlink(p.id); save(); draw(true); toast('Unpublished. It is saved as a draft.'); },
  archive: function (t) { var p = proj(t.dataset.id); dlg.close(); p.draft = p.draft || clone(p.live); p.draft.home = false; p.live = null; p.status = 'archived'; p.updatedAt = Date.now(); unlink(p.id); save(); draw(true); toast('Archived. Find it under the Archived tab.'); },
  restore: function (t) { var p = proj(t.dataset.id); dlg.close(); p.status = 'draft'; p.updatedAt = Date.now(); save(); go('#projects/draft'); toast('Restored as a draft'); },
  dup: function (t) { var p = proj(t.dataset.id), n = blank(); dlg.close(); n.draft = clone(W(p)); n.draft.title = W(p).title + ' (copy)'; n.draft.home = false; D().projects.unshift(n); n.slug = E.slugify(n.draft.title, n.id); save(); go('#project/' + n.id + '/1'); toast('Copied as a new draft'); },
  del: function (t) { var p = proj(t.dataset.id), w = W(p); dlg.close(); setTimeout(function () { ask('Delete ' + esc(w.title || 'this project') + '?', (p.status === 'published' ? '<b>It is on your website right now.</b> ' : '') + 'The project and its description will be gone for good. Its photos stay in your Photo Library.', 'Delete Project', true).then(function (y) { if (!y) return; unlink(p.id); D().projects = D().projects.filter(function (x) { return x !== p; }); save(); go('#projects'); toast('Project deleted'); }); }, 0); },
  savedraft: function () { var p = cur(); edit(p); keep(p); toast(p.live ? 'Edits saved. Publish when you are ready.' : 'Draft saved. Visitors cannot see it.'); draw(true); },
  wpublish: function () { var p = cur(); if (!proj(p.id)) keep(p); if (publish(p)) live(p); },
  discard: function (t) { var p = proj(t.dataset.id); ask('Discard your edits?', 'The project goes back to the version visitors see now.', 'Discard Edits', true).then(function (y) { if (y) { if (acc(p)) X.undo(p); p.draft = null; save(); draw(); toast('Edits discarded'); } }); },
  fromlib: function () { var p = cur(); picker('Add photos from your library', true).then(function (ids) { if (!ids.length) return; if (priv(p)) { X.add(p, ids); draw(true); return toast(_.pics(ids.length) + ' added'); } var w = edit(p); ids.forEach(function (i) { if (!w.photos.some(function (x) { return x.id === i; })) w.photos.push({ id: i, stage: 'after', cap: '' }); }); if (!w.cover) w.cover = w.photos[0].id; keep(p); draw(true); toast(_.pics(ids.length) + ' added'); }); },
  mv: function (t) { var p = cur(), w = edit(p), i = +t.dataset.i, j = i + +t.dataset.d; w.photos.splice(j, 0, w.photos.splice(i, 1)[0]); keep(p); draw(true); var n = $$('[data-act=mv][data-d="' + t.dataset.d + '"]')[j]; if (n && !n.disabled) n.focus({ preventScroll: true }); },
  cover: function (t) { var p = cur(), w = edit(p); w.cover = w.photos[+t.dataset.i].id; w.pos = [50, 50]; keep(p); draw(true); toast('Cover photo changed'); },
  rmph: function (t) { var p = cur(), w = edit(p), x = w.photos.splice(+t.dataset.i, 1)[0]; if (w.cover === x.id) { w.cover = w.photos[0] ? w.photos[0].id : ''; w.pos = [50, 50]; } if (w.ba && (w.ba.before === x.id || w.ba.after === x.id)) { w.ba = null; w.opt.ba = false; } keep(p); draw(true); toast('Removed from this project. It is still in your Photo Library.'); },
  rot: function (t) {
    var p = cur(), w = edit(p), x = w.photos[+t.dataset.i], ph = E.photo(x.id); t.disabled = true; t.textContent = 'Rotating';
    (ph.idb ? E.blobs.url(x.id) : Promise.resolve('img/' + x.id + '-' + [480, 960, 1600][ph.s.length - 1] + '.webp')).then(function (u) { return E.addPhoto(u, ph.name || 'Rotated photo', true, { alt: ph.alt }); }).then(function (id) { var old = x.id; x.id = id; if (w.cover === old) w.cover = id; if (w.ba) ['before', 'after'].forEach(function (k) { if (w.ba[k] === old) w.ba[k] = id; }); if (ph.idb && !E.usedIn(old).length && !E.sitePhotoUse(old).length) kill(old); keep(p); draw(true); }).catch(function () { toast('That photo could not be rotated.'); draw(true); });
  },
  ba: function (t) { var p = cur(), w = edit(p); w.ba = w.ba || {}; w.ba[t.dataset.k] = t.dataset.id; keep(p); draw(true); },
  dev: function (t) { ui.dev = t.dataset.v; $$('[data-act=dev]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.v === ui.dev); }); $$('.pv').forEach(function (v) { v.dataset.dev = ui.dev; }); fitFrame(); },
  photo: function (t) { photoDlg(t.dataset.id); },
  move1: function (t) { if (move([t.dataset.id], $('#toproj').value)) { dlg.close(); draw(true); } },
  useon: function (t) { var v = $('#use').value; if (!v) return toast('Choose a spot first.'); setP(cedit(), v, t.dataset.id); save(); dlg.close(); draw(true); toast('Saved as a draft. Publish it from Website Content.'); },
  delph: function (t) { var i = t.dataset.id; dlg.close(); setTimeout(function () { delPhotos([i]).then(function (y) { if (y) draw(true); }); }, 0); },
  selnone: function () { ui.sel = {}; draw(true); },
  bulkdel: function () { delPhotos(Object.keys(ui.sel)).then(function (y) { if (y) draw(true); }); },
  bulkmove: function () { modal('<h2 id="dlg-t">Move ' + _.pics(Object.keys(ui.sel).length) + '</h2>' + f('Project', projSel()) + '<div class="row end">' + b('close', 'Cancel') + b('domove', 'Move Photos', 'blue') + '</div>'); },
  domove: function () { if (move(Object.keys(ui.sel), $('#toproj').value)) { dlg.close(); draw(true); } },
  omv: function (t) { var L = getP(cedit(), t.dataset.path), i = +t.dataset.i; L.splice(i + +t.dataset.d, 0, L.splice(i, 1)[0]); csave(1); draw(true); },
  orm: function (t) { getP(cedit(), t.dataset.path).splice(+t.dataset.i, 1); csave(1); draw(true); },
  swap: function (t) { var P = t.dataset.path; picker('Choose a photo').then(function (ids) { if (!ids[0]) return; setP(cedit(), P, ids[0]); csave(1); draw(true); }); },
  faqadd: function (t) { getP(cedit(), t.dataset.path).push({ q: '', a: '' }); csave(1); draw(true); var q = $$('.qa input'); q[q.length - 1].focus(); },
  faqrm: function (t) { getP(cedit(), t.dataset.path).splice(+t.dataset.i, 1); csave(1); draw(true); },
  csave: function () { clearTimeout(ct); save(); toast('Draft saved. Visitors still see the old version.'); },
  cpublish: function () { clearTimeout(ct); var c = D().content, d = c.draft; d.faq = d.faq.filter(function (q) { return q.q.trim() && q.a.trim(); }); d.services.forEach(function (s) { s.faq = s.faq.filter(function (q) { return q.q.trim() && q.a.trim(); }); }); c.live = d; c.draft = null; save(); draw(true); toast('Published. Your website is up to date.'); },
  cdiscard: function () { ask('Discard your changes?', 'The website text and photos go back to what visitors see now.', 'Discard Changes', true).then(function (y) { if (y) { clearTimeout(ct); D().content.draft = null; save(); draw(true); toast('Changes discarded'); } }); },
  rq: function (t) { ui.rq = t.dataset.v; history.replaceState(null, '', '#requests'); draw(true); },
  rs: function (t) { var x = E.inbox(), r = x.consults.filter(function (y) { return y.id === t.dataset.id; })[0]; r.status = t.dataset.v; E.saveInbox(x); draw(true); toast({ 'new': 'Moved back to New', contacted: 'Marked as contacted', archived: 'Archived' }[r.status]); },
  mf: function (t) { ui.mf = t.dataset.v; history.replaceState(null, '', '#messages'); draw(true); },
  march: function (t) { var x = E.inbox(), m = x.messages.filter(function (y) { return y.id === t.dataset.id; })[0]; m.archived = !m.archived; E.saveInbox(x); ui.mf = 'inbox'; go('#messages'); toast(m.archived ? 'Archived' : 'Back in your inbox'); },
  munread: function (t) { var x = E.inbox(), m = x.messages.filter(function (y) { return y.id === t.dataset.id; })[0]; m.read = false; E.saveInbox(x); go('#messages'); },
  big: function (t) { modal('<img class="bigp" data-idb="' + t.dataset.id + '" alt="Inspiration photo"><div class="row end">' + b('close', 'Close') + '</div>', 'wide'); },
  revadd: function () { modal('<h2 id="dlg-t">Add a review</h2><p>Paste a real review word for word, with the name the customer posted under.</p>' + f('Customer name', '<input id="ra">') + f('Where it was posted', '<select id="rp"><option value="google">Google</option><option value="facebook">Facebook</option></select>') + f('Review', '<textarea id="rt" rows="6"></textarea>') + '<div class="row end">' + b('close', 'Cancel') + b('revsave', 'Add Review', 'blue') + '</div>'); },
  revsave: function () { var a = $('#ra').value.trim(), t = $('#rt').value.trim(); if (!a || !t) return toast('Add the name and the review.'); D().reviews.unshift({ id: E.uid('r'), author: a, platform: $('#rp').value, text: t, show: true, home: false, mine: true }); save(); dlg.close(); draw(true); toast('Review added'); },
  revdel: function (t) { D().reviews = D().reviews.filter(function (r) { return r.id !== t.dataset.id; }); save(); draw(true); toast('Review deleted'); },
  logoback: function () { both(function (c) { c.company.logo = ''; }); save(); draw(true); },
  reset: function () { ask('Reset the demo?', 'Every change you made here, including photos and messages, will be cleared.', 'Reset Demo', true).then(function (y) { if (!y) return; E.reset().catch(function () {}).then(function () { E.load(); ui.sel = {}; go('#overview'); toast('Demo reset'); }); }); }
};
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-act]'); if (t && A[t.dataset.act]) { if (t.tagName === 'BUTTON') e.preventDefault(); A[t.dataset.act](t); return; }
  var s = e.target.closest('[data-step]'); if (s) { var p = cur(); if (p && fresh === p && !proj(p.id)) { keep(p); } }
  if (e.target === dlg) dlg.close();
  if (!e.target.closest('#side,.tabs')) $('#side').classList.remove('open');
});
var it; document.addEventListener('input', function (e) {
  var t = e.target, d = t.dataset;
  if (d.w) { var p = cur(), w = edit(p); w[d.w] = d.w === 'scope' ? t.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean) : t.value; keep(p); }
  else if (d.cap != null) { var q = cur(); edit(q).photos[+d.i].cap = t.value; keep(q); }
  else if (d.c) { setP(cedit(), d.c, t.value); csave(); }
  else if (d.list) { setP(cedit(), d.list, t.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean)); csave(); }
  else if (d.in && t.type === 'search') { ui[d.in] = t.value; clearTimeout(it); it = setTimeout(function () { var k = t.selectionStart; draw(true); var n = $('[data-in="' + d.in + '"]'); if (n) { n.focus(); try { n.setSelectionRange(k, k); } catch (x) {} } }, 180); }
});
document.addEventListener('change', function (e) {
  var t = e.target, d = t.dataset, p;
  if (d.up) { var fs = [].slice.call(t.files); t.value = ''; if (!fs.length) return; if (d.up === 'logo') E.addPhoto(fs[0], 'Logo').then(function (id) { both(function (c) { c.company.logo = id; }); save(); draw(true); toast('Logo changed'); }, function () { toast('That file could not be read. Try a PNG or JPG.'); }); else upload(fs, d.up); }
  else if (d.cat) { p = cur(); var w = edit(p); w.cats = t.checked ? w.cats.concat(d.cat) : w.cats.filter(function (c) { return c !== d.cat; }); keep(p); }
  else if (d.stage != null) { p = cur(); edit(p).photos[+d.i].stage = t.value; keep(p); }
  else if (d.home != null) { p = cur(); edit(p).home = t.checked; keep(p); }
  else if (d.opt) { p = cur(); var x = edit(p); x.opt[d.opt] = t.checked; if (d.opt === 'ba') { if (t.checked && !x.ba) { var B = x.photos.filter(function (y) { return y.stage === 'before'; })[0] || x.photos.filter(function (y) { return y.stage === 'during'; })[0], F = x.photos.filter(function (y) { return y.stage === 'after' && y !== B; })[0]; x.ba = { before: (B || x.photos[1]).id, after: (F || x.photos[0]).id }; } keep(p); draw(true); } else keep(p); }
  else if (d.sel) { if (t.checked) ui.sel[d.sel] = 1; else delete ui.sel[d.sel]; draw(true); }
  else if (d.in && t.tagName === 'SELECT') { ui[d.in] = t.value; draw(true); }
  else if (d.secsel != null) go(t.value === 'services' ? '#services' : '#content/' + t.value);
  else if (d.oadd) { if (t.value) { getP(cedit(), d.oadd).push(t.value); csave(1); draw(true); } }
  else if (d.rev) { var r = D().reviews.filter(function (y) { return y.id === d.rev; })[0]; r[d.k] = t.checked; save(); draw(true); toast('Saved'); }
  else if (d.set) { var v = t.type === 'checkbox' ? t.checked : t.value.trim(); if (d.set === 'company.phone' && v.replace(/\D/g, '').length < 10) { toast('That phone number looks short. Check it and try again.'); return; } if (d.set === 'company.email' && !/^\S+@\S+\.\S+$/.test(v)) { toast('That email address does not look right.'); return; } both(function (c) { setP(c, d.set, v); }); save(); toast('Saved. Your website is updated.'); }
  else if (d.ns) { var s = E.settings(); s[d.ns] = t.type === 'checkbox' ? t.checked : t.value.trim(); E.saveSettings(s); toast('Saved'); }
});
document.addEventListener('submit', function (e) { e.preventDefault(); var t = e.target; if (t.dataset.pass != null) { var x = t.elements; toast(!x.a.value ? 'Enter your current password.' : x.b.value.length < 10 ? 'Use at least 10 characters.' : x.b.value !== x.c.value ? 'The new passwords do not match.' : 'In the demo nothing changes. This works once sign-in is on.'); if (x.a.value && x.b.value.length >= 10 && x.b.value === x.c.value) t.reset(); } });
/* a request sent from the website tab shows up here without a refresh */
addEventListener('storage', function (e) {
  if (e.key === 'ehs-demo-inbox-v1') { if (/^(overview|requests|messages)?$/.test(route[0])) draw(true); else nav(route[0]); if (e.newValue && e.oldValue !== e.newValue) { var a = JSON.parse(e.newValue), o = e.oldValue ? JSON.parse(e.oldValue) : window.EHS_INBOX; if (a.consults.length > o.consults.length) toast('New consultation request from ' + a.consults[0].name); else if (a.messages.length > o.messages.length) toast('New message from ' + a.messages[0].name); } }
  else if (e.key === 'ehs-demo-site-v1' || e.key === 'ehs-demo-clients-v1' || e.key === null) { E.load(); if (!dlg.open && !/^(project|content|service|client)$/.test(route[0])) draw(true); }
});
window.EHS_ADMIN = { $: $, $$: $$, R: R, A: A, X: X, ui: ui, D: D, W: W, dlg: dlg, clone: clone, toast: toast, save: save, when: when, b: b, f: f, sw: sw, top: top, modal: modal, ask: ask, proj: proj, edit: edit, pimg: pimg, stat: stat, chip: chip, go: go, draw: draw, keep: keep, cur: cur, blank: blank, publish: publish, live: live, unlink: unlink, frame: frame, kill: kill, svcName: svcName, pubUrl: pubUrl };
})();
