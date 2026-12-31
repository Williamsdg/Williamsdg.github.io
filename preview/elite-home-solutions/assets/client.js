/* Customer portal. Reads one customer's records through EHS.portal(id); nothing here touches another customer's data. */
(function () {
var E = window.EHS, V = window.EHS_V, _ = V._, esc = _.esc;
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var main = $('#main'), page = main.dataset.page, qs = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
E.root = '';

/* ---------- who is looking ---------- */
if (qs.get('as') && E.customer(qs.get('as'))) { E.signIn(qs.get('as')); try { sessionStorage.setItem('ehs-owner', '1'); } catch (e) {} qs.delete('as'); history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '') + location.hash); }
var owner = false; try { owner = sessionStorage.getItem('ehs-owner') === '1'; } catch (e) {}
if (page === 'login') return login();
var id = E.who(); if (!E.customer(id)) { id = E.C.customers[0].id; E.signIn(id); }
var P, M, S, ui = { stage: 'all', job: '', sel: null, col: '', tab: location.hash === '#browse' ? 'browse' : 'saved', cat: '', doc: '', side: {} };
function load() { P = E.portal(id); M = E.mine(id); S = E.site(); }
function keepMine() { if (!E.saveMine(id, M)) toast('This browser is out of storage, so that did not save.'); }

/* ---------- small pieces ---------- */
var tt; function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 3200); }
var ic = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
var HEART = 'M12 20.5C5.5 16 2.8 12.6 2.8 8.9 2.8 6.2 4.9 4.2 7.4 4.2c1.9 0 3.6 1.1 4.6 2.9 1-1.8 2.7-2.9 4.6-2.9 2.5 0 4.6 2 4.6 4.7 0 3.7-2.7 7.1-9.2 11.6z', DOWN = 'M12 4v11M7 11l5 5 5-5M5 20h14', XX = 'M5 5l14 14M19 5L5 19';
var month = function (d) { if (!d) return ''; var x = String(d).split('-'); return new Date(+x[0], +x[1] - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); };
var day = function (d) { var x = typeof d === 'number' ? new Date(d) : new Date(d + 'T12:00:00'); return x.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
var catL = function (j) { return { kitchens: 'Kitchen Remodeling', bathrooms: 'Bathroom Renovation' }[j.cats[0]] || (_.cat(j.cats[0]) || {}).label || ''; };
var place = function (j) { return j.city ? j.city + ', ' + ({ AL: 'Alabama', GA: 'Georgia' }[j.state] || j.state) : ''; };
var STAGE = { before: 'Before', during: 'During', after: 'After', detail: 'Detail' };
var jurl = function (j, t) { return 'client-projects.html?project=' + encodeURIComponent(j.id) + (t ? '#' + t : ''); };
var job = function (x) { return P.jobs.filter(function (j) { return j.id === x; })[0]; };
var all = function () { return [].concat.apply([], P.jobs.map(function (j) { return j.photos.map(function (x) { return { id: x.id, cap: x.cap, stage: x.stage, at: x.at || 0, job: j }; }); })); };
var fav = function (x) { return M.favs.indexOf(x) > -1; };
var btn = function (h, t, c) { return '<a class="btn ' + (c || '') + '" href="' + h + '">' + t + '</a>'; }, act = function (a, t, c, x) { return '<button type="button" class="btn ' + (c || '') + '" data-a="' + a + '"' + (x || '') + '>' + t + '</button>'; };
var pimg = function (x, sizes, o) { return _.img(x, Object.assign({ sizes: sizes || '40vw' }, o || {})); };
var names = function (c) { return esc(c.first + ' ' + c.last); };
var ph = function (n) { return _.pics(n); };
var heart = function (x, cap) { return '<button type="button" class="hrt" data-a="fav" data-id="' + x + '" aria-pressed="' + fav(x) + '" aria-label="Favorite: ' + esc(cap || 'photo') + '">' + ic(HEART) + '</button>'; };
var head = function (t, p, x) { return '<header class="ch"><div><h1>' + t + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + (x ? '<div class="ch-a">' + x + '</div>' : '') + '</header>'; };

/* ---------- frame ---------- */
var NAV = [['home', 'client.html', 'Overview'], ['projects', 'client-projects.html', 'My Projects'], ['photos', 'client-photos.html', 'My Photos'], ['comparisons', 'client-comparisons.html', 'Before & After'], ['inspiration', 'client-inspiration.html', 'Saved Inspiration'], ['documents', 'client-documents.html', 'My Documents'], ['request', 'client-request.html', 'Request a Consultation'], ['account', 'client-account.html', 'My Account']];
function frame() {
  var c = P.me, link = function (n) { return '<a href="' + n[1] + '"' + (page === n[0] ? ' aria-current="page"' : '') + '>' + esc(n[2]) + '</a>'; };
  $('#who').innerHTML = '<b>' + esc(c.first) + '</b><span>' + esc(c.last + ', ' + c.city) + '</span>';
  $('#nav').innerHTML = NAV.map(link).join('');
  $('#nav2').innerHTML = '<a href="index.html">Visit Website</a><a href="contact.html">Contact Elite Home Solutions</a><button type="button" data-a="out">Sign Out</button>';
  var tb = function (k, h, l, d) { return '<a href="' + h + '"' + (page === k ? ' aria-current="page"' : '') + '>' + ic(d) + l + '</a>'; };
  $('#tabs').innerHTML = tb('home', 'client.html', 'Home', 'M4 11l8-7 8 7v9H4z') + tb('projects', 'client-projects.html', 'Projects', 'M4 20V9l8-5 8 5v11M9 20v-7h6v7') + tb('photos', 'client-photos.html', 'Photos', 'M4 5h16v14H4zM4 15l5-5 4 4 2-2 5 4') + tb('inspiration', 'client-inspiration.html', 'Saved', HEART) + '<button type="button" data-a="more" aria-expanded="false" aria-controls="side">' + ic('M4 7h16M4 12h16M4 17h16') + 'More</button>';
  $('#demo').innerHTML = (owner ? '<p><b>Viewing as this customer.</b>' + (c.portal ? '' : ' Their portal access is off, so they cannot see it.') + '</p><a href="admin.html#client/' + c.id + '">Back to owner dashboard</a>' : '<p><b>Demo.</b> <span>Made-up customers and sample photos.</span></p>') + '<label><span>Show</span><select data-switch aria-label="Demo customer">' + E.C.customers.map(function (x) { return '<option value="' + x.id + '"' + (x.id === id ? ' selected' : '') + '>' + names(x) + '</option>'; }).join('') + '</select></label>';
}
function draw(keep) {
  var y = scrollY; load(); frame(); document.body.classList.toggle('picking', !!ui.sel);
  main.innerHTML = !P.me.portal && !owner ? off() : R[page](); E.hydrate(); after(); if (keep) scrollTo(0, y);
  document.title = ($('h1') || {}).textContent + ' | Elite Home Solutions';
}
function off() { return '<div class="blank"><h1>Your portal is not turned on</h1><p>Call Elite Home Solutions and we will switch it on for you.</p><p class="acts">' + btn(_.tel(S.C.company.phone), 'Call ' + esc(S.C.company.phone), 'dark') + btn('index.html', 'Visit Website', 'ghost') + '</p></div>'; }

/* ---------- public work that goes with what they already have ---------- */
var NEXT = { outdoor: ['pools', 'screened', 'garages'], patios: ['pools', 'outdoor'], kitchens: ['bathrooms', 'flooring'], bathrooms: ['kitchens', 'flooring'], decks: ['patios', 'outdoor'], screened: ['outdoor', 'pools'], garages: ['additions', 'exterior'] };
function suggest() {
  var done = {}, saved = {}, out = [], got = {}; P.jobs.forEach(function (j) { j.cats.forEach(function (c) { done[c] = 1; }); }); M.items.forEach(function (i) { saved[i.pid] = 1; });
  var add = function (c, j) { var p = S.list.filter(function (x) { return x.cats.indexOf(c) > -1 && !got[x.id] && !saved[x.id]; })[0]; if (p && out.length < 3) { got[p.id] = 1; out.push([p, j]); } };
  P.jobs.forEach(function (j) { (NEXT[j.cats[0]] || []).forEach(function (c) { if (!done[c]) add(c, j); }); });
  ['outdoor', 'kitchens', 'decks', 'bathrooms', 'patios', 'additions'].forEach(function (c) { if (out.length < 3) add(c); });
  return out;
}
var isSaved = function (pid, photo) { return M.items.some(function (i) { return i.pid === pid && (i.photo || '') === (photo || ''); }); };
var saveB = function (p, photo) { var on = isSaved(p.id, photo); return '<button type="button" class="hrt" data-a="save" data-pid="' + p.id + '" data-photo="' + (photo || '') + '" aria-pressed="' + on + '" aria-label="Save ' + esc(p.title) + (photo ? ' photo' : '') + '">' + ic(HEART) + '</button>'; };
function idea(p, why) { return '<li class="wk"><button type="button" class="wk-p" data-a="peek" data-pid="' + p.id + '" aria-label="Look at ' + esc(p.title) + '">' + _.cover(p, { sizes: '(min-width:900px) 30vw,85vw', alt: _.esc(p.title) }) + '</button>' + saveB(p) + '<div><h3>' + esc(p.title) + '</h3><p>' + esc(why || p.short) + '</p></div></li>'; }

/* ---------- pages ---------- */
var R = {};
R.home = function () {
  var c = P.me, J = P.jobs, n = all().length, hi = esc(c.first);
  if (!J.length) return welcome();
  var F = all().filter(function (x) { return x.stage !== 'before'; }).sort(function (a, b) { return b.at - a.at || (a.job.done < b.job.done ? 1 : a.job.done > b.job.done ? -1 : 0); }).slice(0, 12), sg = suggest();
  return '<section class="ban" data-ban aria-roledescription="carousel" aria-label="Your projects"><div class="ban-p">' + J.map(function (j, i) { return '<div class="bs' + (i ? '' : ' on') + '">' + pimg(j.cover, '100vw', { eager: !i, pos: j.pos }) + '</div>'; }).join('') + '</div><div class="ban-h"><h1>Welcome back, ' + hi + '!</h1><p>Your home project collection</p></div><div class="ban-f">' + J.map(function (j, i) { return '<div class="bt"' + (i ? ' hidden' : '') + '><h2>' + esc(j.title) + '</h2><p>' + esc(place(j)) + '</p><p class="acts">' + btn(jurl(j), 'View Project', 'white') + btn('client-photos.html?project=' + j.id, 'View Photos', 'line') + '</p></div>'; }).join('') + (J.length > 1 ? '<p class="ban-c"><button type="button" data-ban-go="-1" aria-label="Previous project">' + ic('M15 4l-8 8 8 8') + '</button><span aria-live="polite"><b>1</b> of ' + J.length + '</span><button type="button" data-ban-go="1" aria-label="Next project">' + ic('M9 4l8 8-8 8') + '</button></p>' : '') + '</div></section>' +
    '<ul class="tally"><li><a href="client-projects.html"><b>' + J.length + '</b>' + (J.length === 1 ? 'completed project' : 'completed projects') + '</a></li><li><a href="client-photos.html"><b>' + n + '</b>' + (n === 1 ? 'project photo' : 'project photos') + '</a></li><li><a href="client-inspiration.html"><b>' + M.items.length + '</b>' + (M.items.length === 1 ? 'saved idea' : 'saved ideas') + '</a></li><li><a href="client-documents.html"><b>' + P.docs.length + '</b>' + (P.docs.length === 1 ? 'document' : 'documents') + '</a></li></ul>' +
    '<section class="cs"><div class="cs-h"><h2>Recent projects</h2>' + (J.length > 3 ? '<a class="tl" href="client-projects.html">All ' + J.length + ' projects</a>' : '') + '</div><ul class="jobs n' + Math.min(3, J.length) + '">' + J.slice(0, 3).map(jcard).join('') + '</ul></section>' +
    '<section class="cs"><div class="cs-h"><h2>Recently added photos</h2><a class="tl" href="client-photos.html">See all photos</a></div><div class="strip" tabindex="0" role="region" aria-label="Recently added photos, scroll sideways">' + F.map(function (x) { return '<button type="button" data-a="open" data-id="' + x.id + '" data-set="recent" aria-label="Open photo: ' + esc(x.cap || x.job.title) + '">' + pimg(x.id, '(min-width:900px) 30vw,75vw') + '<span>' + esc(x.job.title) + '</span></button>'; }).join('') + '</div></section>' +
    '<nav class="qa" aria-label="Quick actions"><a href="client-projects.html">Browse My Projects</a><button type="button" data-a="dlall">Download My Photos</button><a href="client-inspiration.html#browse">Explore More Work</a><a href="client-request.html">Request Another Project</a></nav>' +
    (sg.length ? '<section class="nx"><div class="nx-t"><h2>Thinking about your next home improvement?</h2><p>From the Elite Home Solutions portfolio, picked to go with what you already have.</p></div><ul class="wks">' + sg.map(function (x) { return idea(x[0], x[1] ? 'Goes well with your ' + x[1].title.toLowerCase() + '.' : ''); }).join('') + '</ul><p class="acts">' + btn('client-inspiration.html#browse', 'Explore More Work', 'white') + btn('client-request.html', 'Request a Consultation', 'line') + '</p></section>' : '');
};
function welcome() {
  var h = S.feat[0] || S.list[0], sg = suggest();
  return '<section class="ban first"><div class="ban-p"><div class="bs on">' + _.img('lakeporch', { sizes: '100vw', eager: 1, pos: [50, 45] }) + '</div></div><div class="ban-h"><h1>Welcome, ' + esc(P.me.first) + '!</h1><p>Your home project collection starts here</p></div><div class="ban-f"><div class="bt"><h2>What should we build first?</h2><p>When your first project is finished, its photos, before-and-after views and care guides will live here.</p><p class="acts">' + btn('client-request.html', 'Request a Consultation', 'blue') + btn('client-inspiration.html#browse', 'Explore Our Work', 'line') + '</p></div></div></section>' +
    (M.items.length ? '<section class="cs"><div class="cs-h"><h2>Ideas you have saved</h2><a class="tl" href="client-inspiration.html">Open My Next Project</a></div><ul class="ideas mini">' + M.items.slice(0, 3).map(function (i) { return icard(i, 1); }).join('') + '</ul></section>' : '') +
    (sg.length ? '<section class="nx"><div class="nx-t"><h2>A few places to start</h2><p>Finished work by Elite Home Solutions. Tap the heart on anything you like.</p></div><ul class="wks">' + sg.map(function (x) { return idea(x[0]); }).join('') + '</ul></section>' : '');
}
function jcard(j) { return '<li class="jc"><a class="jc-p" href="' + jurl(j) + '" tabindex="-1" aria-hidden="true">' + (j.cover ? pimg(j.cover, '(min-width:1100px) 32vw,95vw', { alt: '', pos: j.pos }) : '<span class="noimg"></span>') + '</a><div><h3><a href="' + jurl(j) + '">' + esc(j.title) + '</a></h3><p>' + [j.done && 'Finished ' + month(j.done), esc(catL(j)), ph(j.photos.length)].filter(Boolean).map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p>' + btn(jurl(j), 'View Project', 'ghost') + '</div></li>'; }

R.projects = function () {
  var j = job(qs.get('project')); if (qs.get('project') && j) return project(j);
  if (qs.get('project')) return '<div class="blank"><h1>That project is not here</h1><p>It may belong to another account, or it is not shared yet.</p><p class="acts">' + btn('client-projects.html', 'My Projects', 'dark') + '</p></div>';
  if (!P.jobs.length) return head('My Projects') + '<div class="blank"><h2>No finished projects yet</h2><p>Once we build something together, you will find the photos, details and care guides here.</p><p class="acts">' + btn('client-request.html', 'Request a Consultation', 'blue') + btn('client-inspiration.html#browse', 'Explore Our Work', 'ghost') + '</p></div>';
  return head('My Projects', 'Everything we have built at your place.') + '<ul class="bigj">' + P.jobs.map(function (j) { return '<li><a class="bj-p" href="' + jurl(j) + '" tabindex="-1" aria-hidden="true">' + (j.cover ? pimg(j.cover, '(min-width:900px) 60vw,100vw', { alt: '', pos: j.pos }) : '') + '</a><div><h2><a href="' + jurl(j) + '">' + esc(j.title) + '</a></h2><p class="bj-m">' + [esc(place(j)), month(j.done), ph(j.photos.length)].filter(Boolean).map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p><p>' + esc(j.short) + '</p><p class="acts">' + btn(jurl(j), 'View Project', 'dark') + (j.cmps.length ? btn(jurl(j) + '&view=compare', 'Before & After', 'ghost') : '') + '</p></div></li>'; }).join('') + '</ul>';
};
function docsOf(j) { return P.docs.filter(function (d) { return d.pid === j.id; }); }
function project(j) {
  var n = function (s) { return j.photos.filter(function (x) { return s === 'after' ? x.stage === 'after' || x.stage === 'detail' : x.stage === s; }).length; }, D = docsOf(j);
  var T = [['overview', 'Overview', 1], ['photos', 'All Photos', j.photos.length], ['before', 'Before', n('before')], ['during', 'During', n('during')], ['after', 'After', n('after')], ['documents', 'Documents', D.length]].filter(function (t) { return t[2] || t[0] === 'documents'; });
  var t = location.hash.slice(1); if (!T.some(function (x) { return x[0] === t; })) t = 'overview'; ui.tab2 = t;
  var pics = j.photos.filter(function (x) { return t === 'photos' || x.stage === t || (t === 'after' && x.stage === 'detail'); });
  var body = t === 'overview' ? '<div class="pd"><div class="pd-t">' + String(j.desc || j.short).split(/\n\s*\n/).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div><div class="pd-f">' + (j.scope.length ? '<h2>What we built</h2><ul>' + j.scope.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + (j.materials ? '<h2>Materials</h2><p>' + esc(j.materials) + '</p>' : '') + '</div></div>' +
      (j.cmps.length ? '<section class="pd-c" id="compare"><h2>Before and after</h2>' + j.cmps.map(function (c) { return cmp(c, j, 1); }).join('') + '</section>' : '') +
      '<section class="cs in"><div class="cs-h"><h2>Photos</h2><a class="tl" href="#photos">See all ' + j.photos.length + '</a></div>' + grid(j.photos.slice(0, 7).map(function (x) { return Object.assign({ job: j }, x); }), 'job:' + j.id) + '</section>' + (D.length ? '<section class="cs in"><div class="cs-h"><h2>Documents</h2></div>' + docs(D) + '</section>' : '')
    : t === 'documents' ? (D.length ? docs(D) : '<p class="none">No documents for this project yet.</p>')
    : (t === 'photos' ? [['after', 'Finished project'], ['detail', 'Details'], ['during', 'During construction'], ['before', 'Before']].map(function (g) { var L = j.photos.filter(function (x) { return x.stage === g[0]; }); return L.length ? '<h2 class="gh">' + g[1] + '</h2>' + grid(L.map(function (x) { return Object.assign({ job: j }, x); }), 'job:' + j.id) : ''; }).join('') : grid(pics.map(function (x) { return Object.assign({ job: j }, x); }), 'job:' + j.id + ':' + t));
  return '<section class="ph1"><button type="button" data-a="open" data-id="' + j.cover + '" data-set="job:' + j.id + '" aria-label="View photos full screen">' + pimg(j.cover, '100vw', { eager: 1, pos: j.pos }) + '</button><div><a class="bk" href="client-projects.html">My Projects</a><h1>' + esc(j.title) + '</h1><p>' + [esc(place(j)), j.done && 'Finished ' + month(j.done)].filter(Boolean).map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p></div></section>' +
    '<div class="pa">' + act('zipjob', 'Download Photos', 'dark', ' data-id="' + j.id + '"') + act('favpick', 'Save Favorite Photos', 'ghost', ' data-id="' + j.id + '"') + act('open', 'View Fullscreen', 'ghost', ' data-id="' + j.cover + '" data-set="job:' + j.id + '"') + btn('client-request.html?like=' + j.id, 'Request Something Similar', 'blue') + '</div>' +
    '<nav class="tabbar" aria-label="Project sections">' + T.map(function (x) { return '<a href="#' + x[0] + '"' + (x[0] === t ? ' aria-current="true"' : '') + '>' + x[1] + (x[0] === 'overview' ? '' : ' <span>' + x[2] + '</span>') + '</a>'; }).join('') + '</nav><div class="cb">' + body + '</div>';
}

/* photo grid: first tile large, tall photos keep their height */
function grid(L, set) {
  return '<ul class="mz">' + L.map(function (x, i) { var p = E.photo(x.id), tall = p.h > p.w * 1.15, on = ui.sel && ui.sel[x.id]; return '<li class="' + (tall ? 'tall' : L.length > 4 && i % 9 === 0 ? 'big' : '') + (on ? ' on' : '') + '">' + (ui.sel ? '<label class="pk"><input type="checkbox" data-pick="' + x.id + '"' + (on ? ' checked' : '') + '><span class="vh">Select ' + esc(x.cap || 'photo') + '</span>' + pimg(x.id, '(min-width:900px) 25vw,50vw') + '<i></i></label>' : '<button type="button" class="mz-b" data-a="open" data-id="' + x.id + '" data-set="' + set + '" aria-label="Open photo: ' + esc(x.cap || x.job.title) + '">' + pimg(x.id, i % 9 ? '(min-width:900px) 25vw,50vw' : '(min-width:900px) 50vw,100vw') + '</button>' + heart(x.id, x.cap)) + '</li>'; }).join('') + '</ul>';
}
function shown() {
  var L = all(); if (ui.job) L = L.filter(function (x) { return x.job.id === ui.job; });
  if (ui.stage === 'favorites') L = L.filter(function (x) { return fav(x.id); }); else if (STAGE[ui.stage]) L = L.filter(function (x) { return x.stage === ui.stage || (ui.stage === 'after' && x.stage === 'detail'); });
  return L;
}
R.photos = function () {
  if (!P.jobs.length) return head('My Photos') + '<div class="blank"><h2>Your photos will show up here</h2><p>We take pictures before, during and after every job. When yours is done, you can look through them and download them here.</p><p class="acts">' + btn('client-inspiration.html#browse', 'Explore Our Work', 'dark') + '</p></div>';
  var L = shown(), n = ui.sel ? Object.keys(ui.sel).length : 0, by = ui.stage === 'project';
  var F = [['all', 'All Photos'], ['project', 'By Project'], ['before', 'Before'], ['during', 'During'], ['after', 'After'], ['favorites', 'Favorites']];
  return head('My Photos', ph(L.length) + (ui.job ? ' of your ' + esc(job(ui.job).title.toLowerCase()) : ''), ui.sel ? act('selall', 'Select All') + act('selend', 'Done', 'dark') : act('sel', 'Select', 'ghost') + act('dlall', 'Download All', 'dark')) +
    '<div class="flt"><div class="chips" role="group" aria-label="Show">' + F.map(function (f) { return '<button type="button" data-a="stage" data-v="' + f[0] + '" aria-pressed="' + (ui.stage === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div>' + (P.jobs.length > 1 ? '<select data-job aria-label="Project"><option value="">Every project</option>' + P.jobs.map(function (j) { return '<option value="' + j.id + '"' + (ui.job === j.id ? ' selected' : '') + '>' + esc(j.title) + '</option>'; }).join('') + '</select>' : '') + '</div>' +
    (!L.length ? '<div class="blank"><h2>' + (ui.stage === 'favorites' ? 'No favorites yet' : 'No photos match') + '</h2><p>' + (ui.stage === 'favorites' ? 'Tap the heart on any photo and it will be saved here.' : 'Try another filter.') + '</p></div>' : by ? P.jobs.filter(function (j) { return !ui.job || ui.job === j.id; }).map(function (j) { return '<div class="cs-h byp"><h2>' + esc(j.title) + '</h2>' + act('zipjob', 'Download ' + ph(j.photos.length), 'ghost sm', ' data-id="' + j.id + '"') + '</div>' + grid(L.filter(function (x) { return x.job === j; }), 'job:' + j.id); }).join('') : grid(L, 'shown')) +
    (ui.sel ? '<div class="selb" role="region" aria-label="Selected photos"><b>' + (n ? n + ' selected' : 'Tap photos to select them') + '</b>' + act('dlsel', n > 1 ? 'Download ZIP' : 'Download', 'blue', n ? '' : ' disabled') + act('favsel', 'Favorite', 'line', n ? '' : ' disabled') + '</div>' : '');
};

/* ---------- comparisons ---------- */
function cmp(c, j, bare) {
  var B = j.photos.filter(function (x) { return x.id === c.before; })[0], side = ui.side[c.id], A = E.photo(c.after), im = function (x) { return pimg(x, '(min-width:900px) 80vw,100vw'); }, l = B.stage === 'during' ? 'During' : 'Before';
  return '<article class="cx" data-cx="' + c.id + '">' + (side ? '<div class="sbs"><figure>' + im(c.before) + '<figcaption>' + l + '</figcaption></figure><figure>' + im(c.after) + '<figcaption>After</figcaption></figure></div>' : slider(c, l, A)) +
    '<div class="cx-t"><div>' + (bare ? '' : '<h2>' + esc(c.title || j.title) + '</h2>') + (c.text ? '<p>' + esc(c.text) + '</p>' : '') + '</div><div class="acts">' + act('side', side ? 'Slider' : 'Side by Side', 'ghost', ' data-id="' + c.id + '" aria-pressed="' + !!side + '"') + act('full', 'Fullscreen', 'ghost', ' data-id="' + c.id + '" data-job="' + j.id + '"') + (bare ? '' : btn(jurl(j), 'View Entire Project', 'dark')) + '</div></div></article>';
}
function slider(c, l, A) { return '<div class="cmp" data-cmp style="--r:' + Math.max(.72, Math.min(1.8, A.w / A.h)).toFixed(3) + '"><div class="cmp-a">' + pimg(c.after, '(min-width:900px) 80vw,100vw') + '</div><div class="cmp-b">' + pimg(c.before, '(min-width:900px) 80vw,100vw') + '</div><span class="cmp-l">' + l + '</span><span class="cmp-r">After</span><span class="cmp-bar"><i></i></span><input type="range" min="0" max="100" value="50" step="1" aria-label="Compare before and after: ' + esc(c.title || 'photos') + '"></div>'; }
R.comparisons = function () {
  var L = [].concat.apply([], P.jobs.map(function (j) { return j.cmps.map(function (c) { return cmp(c, j); }); }));
  return L.length ? head('Before & After', 'Drag the line across each photo.') + '<div class="cxs">' + L.join('') + '</div>' : head('Before & After') + '<div class="blank"><h2>Nothing to compare yet</h2><p>We photograph every job from the same spot before we start and after we finish. Yours will be here.</p><p class="acts">' + btn('client-inspiration.html#browse', 'Explore Our Work', 'dark') + '</p></div>';
};

/* ---------- my next project ---------- */
var pub = function (pid) { return S.list.filter(function (p) { return p.id === pid; })[0]; };
var ipic = function (i, sizes) { var p = pub(i.pid), x = i.photo || (p && p.cover); return E.photo(x) ? _.img(x, { sizes: sizes || '(min-width:900px) 30vw,90vw', alt: p ? p.title : i.name, pos: !i.photo && p ? p.pos : null }) : '<span class="noimg"></span>'; };
function icard(i, mini) {
  var p = pub(i.pid);
  return '<li class="id" data-i="' + i.id + '"><button type="button" class="id-p" data-a="peek" data-pid="' + i.pid + '"' + (p ? '' : ' disabled') + ' aria-label="Look at ' + esc(p ? p.title : i.name) + '">' + ipic(i) + '</button>' + (mini ? '<div><h3>' + esc(i.name) + '</h3>' + (i.note ? '<p>' + esc(i.note) + '</p>' : '') + '</div>' : '<div><label class="vh" for="n-' + i.id + '">Name for this idea</label><input class="id-n" id="n-' + i.id + '" data-iname="' + i.id + '" value="' + esc(i.name) + '" maxlength="60"><p class="id-m">' + (p ? 'From ' + esc(p.title) : 'No longer in the portfolio') + '</p><label class="vh" for="t-' + i.id + '">Your notes</label><textarea id="t-' + i.id + '" data-inote="' + i.id + '" rows="2" placeholder="Add a note">' + esc(i.note) + '</textarea><div class="id-f"><select data-icol="' + i.id + '" aria-label="Collection for ' + esc(i.name) + '"><option value="">No collection</option>' + M.cols.map(function (c) { return '<option value="' + c.id + '"' + (i.col === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '<option value="+">New collection</option></select><button type="button" class="tl" data-a="unsave" data-id="' + i.id + '">Remove</button></div>' + btn('client-request.html?idea=' + i.id, 'Let\u2019s Build Something Like This', 'ghost wide') + '</div>') + '</li>';
}
R.inspiration = function () {
  var L = M.items.filter(function (i) { return !ui.col || i.col === ui.col; }), saved = ui.tab !== 'browse';
  var tabs = '<nav class="tabbar" aria-label="My next project"><button type="button" data-a="itab" data-v="saved"' + (saved ? ' aria-current="true"' : '') + '>Saved ideas <span>' + M.items.length + '</span></button><button type="button" data-a="itab" data-v="browse"' + (saved ? '' : ' aria-current="true"') + '>Browse our work <span>' + S.list.length + '</span></button></nav>';
  var h = head('My Next Project', 'Save anything you like from our portfolio, add your notes, and send it to us when you are ready.', M.items.length ? btn('client-request.html?from=saved', 'Let\u2019s Build Something Like This', 'blue') : '') + tabs;
  if (!saved) { var cats = window.EHS_CATS.filter(function (c) { return S.list.some(function (p) { return p.cats.indexOf(c.id) > -1; }); }), B = S.list.filter(function (p) { return !ui.cat || p.cats.indexOf(ui.cat) > -1; });
    return h + '<div class="flt"><div class="chips" role="group" aria-label="Type of project"><button type="button" data-a="icat" data-v="" aria-pressed="' + !ui.cat + '">Everything</button>' + cats.map(function (c) { return '<button type="button" data-a="icat" data-v="' + c.id + '" aria-pressed="' + (ui.cat === c.id) + '">' + esc(c.label) + '</button>'; }).join('') + '</div></div><ul class="wks br">' + B.map(function (p) { return idea(p); }).join('') + '</ul>'; }
  if (!M.items.length) return h + '<div class="blank"><h2>Nothing saved yet</h2><p>Browse finished projects and tap the heart on anything you would want at your place.</p><p class="acts">' + act('itab', 'Browse Our Work', 'dark', ' data-v="browse"') + '</p></div>';
  return h + '<div class="flt"><div class="chips" role="group" aria-label="Collections"><button type="button" data-a="icol" data-v="" aria-pressed="' + !ui.col + '">All</button>' + M.cols.map(function (c) { return '<button type="button" data-a="icol" data-v="' + c.id + '" aria-pressed="' + (ui.col === c.id) + '">' + esc(c.name) + '</button>'; }).join('') + '<button type="button" class="plus" data-a="newcol">New collection</button></div>' + (ui.col ? '<button type="button" class="tl" data-a="delcol">Delete this collection</button>' : '') + '</div>' +
    (L.length ? '<ul class="ideas">' + L.map(function (i) { return icard(i); }).join('') + '</ul>' : '<p class="none">Nothing in this collection yet. Pick it from the menu on any saved idea.</p>');
};

/* ---------- documents ---------- */
var durl = function (d) { return d.file ? 'docs/' + d.file + '.pdf' : ''; };
function docs(L) { return '<ul class="docs">' + L.map(function (d) { var j = job(d.pid); return '<li><button type="button" class="dc-t" data-a="doc" data-id="' + d.id + '" tabindex="-1" aria-hidden="true">' + (d.file ? '<img src="docs/' + d.file + '.webp" alt="" loading="lazy" width="1224" height="1584">' : ic('M6 3h8l4 4v14H6zM14 3v5h4')) + '</button><div><h3>' + esc(d.name) + '</h3><p><span>' + (j ? esc(j.title) : 'All projects') + '</span><span>Added ' + day(d.at) + '</span>' + (d.sample ? '<span>Sample document</span>' : '') + '</p></div><div class="acts">' + act('doc', 'Preview', 'ghost sm', ' data-id="' + d.id + '" aria-label="Preview ' + esc(d.name) + '"') + act('getdoc', 'Download', 'dark sm', ' data-id="' + d.id + '" aria-label="Download ' + esc(d.name) + '"') + '</div></li>'; }).join('') + '</ul>'; }
R.documents = function () {
  var L = P.docs.filter(function (d) { return !ui.doc || d.pid === ui.doc; });
  if (!P.docs.length) return head('My Documents') + '<div class="blank"><h2>No documents yet</h2><p>Care guides, paint colors and material lists for your finished projects will be kept here.</p></div>';
  return head('My Documents', 'Care guides, colors and materials for the work we did at your place.') + (P.jobs.length > 1 ? '<div class="flt"><select data-docf aria-label="Project"><option value="">Every project</option>' + P.jobs.map(function (j) { return '<option value="' + j.id + '"' + (ui.doc === j.id ? ' selected' : '') + '>' + esc(j.title) + '</option>'; }).join('') + '</select></div>' : '') + (L.length ? docs(L) : '<p class="none">No documents for this project.</p>') + (P.docs.some(function (d) { return d.sample; }) ? '<p class="fine">Sample documents made for this demo. They are not contracts, warranties or professional advice.</p>' : '');
};

/* ---------- request a consultation ---------- */
var insp = [];
R.request = function () {
  var c = P.me, like = job(qs.get('like')), one = qs.get('idea'), every = qs.get('from') === 'saved', pre = {}, C = S.C;
  var on = function (i) { return every || i.id === one; };
  if (like) { var s0 = (_.cat(like.cats[0]) || {}).service; if (s0) pre[s0] = 1; }
  M.items.filter(on).forEach(function (i) { var p = pub(i.pid), s = p && (_.cat(p.cats[0]) || {}).service; if (s) pre[s] = 1; });
  var fld = function (i, l, inner, hint) { return '<div class="f"><label for="' + i + '">' + l + '</label>' + inner + (hint ? '<small>' + hint + '</small>' : '') + '<p class="err" id="' + i + '-e" hidden></p></div>'; }, inp = function (i, t, v) { return '<input id="' + i + '" name="' + i + '" type="' + t + '" value="' + esc(v) + '" required aria-describedby="' + i + '-e">'; };
  return head(P.jobs.length ? 'Request another project' : 'Request a consultation', 'Tell us what you are thinking about. We will read it, then get in touch to set up a time.') +
    '<form class="form rq" data-form novalidate>' + (like ? '<div class="ref" data-like="' + like.id + '">' + pimg(like.cover, '90px', { thumb: 1, alt: '' }) + '<p><span>Something like your own</span><b>' + esc(like.title) + '</b></p><button type="button" class="tl" data-a="unlike">Remove</button></div>' : '') +
    '<fieldset class="f svcs"><legend>What kind of project is it?</legend><small>Choose as many as you need.</small><div>' + C.services.map(function (s) { return '<label><input type="checkbox" name="services" value="' + s.id + '"' + (pre[s.id] ? ' checked' : '') + '><span>' + esc(s.name) + '</span></label>'; }).join('') + '<label><input type="checkbox" name="services" value="other"><span>Something else</span></label></div><p class="err" id="services-e" hidden></p></fieldset>' +
    fld('desc', 'What would you like done?', '<textarea id="desc" name="desc" rows="5" required aria-describedby="desc-e"></textarea>', 'A few sentences is plenty.') +
    (M.items.length ? '<fieldset class="f rq-i"><legend>Send your saved ideas with it</legend><small>Your notes go along with each one.</small><ul>' + M.items.map(function (i) { return '<li><label><input type="checkbox" name="ideas" value="' + i.id + '"' + (on(i) ? ' checked' : '') + '><span class="rq-p">' + ipic(i, '200px') + '<i></i></span><b>' + esc(i.name) + '</b></label></li>'; }).join('') + '</ul></fieldset>' : '') +
    '<div class="two">' + fld('when', 'When would you like to start?', '<select id="when" name="when"><option>As soon as possible</option><option>In the next 1 to 3 months</option><option>In 3 to 6 months</option><option selected>Just planning for now</option></select>') + fld('budget', 'Estimated budget <i>optional</i>', '<select id="budget" name="budget"><option value="">Not sure yet</option><option>Under $10,000</option><option>$10,000 to $25,000</option><option>$25,000 to $50,000</option><option>$50,000 to $100,000</option><option>Over $100,000</option></select>') + '</div>' +
    '<div class="f"><span class="flb" id="insp-l">Your own inspiration photos <i>optional</i></span><label class="up"><input type="file" accept="image/*" multiple data-insp aria-labelledby="insp-l"><span>Add photos</span></label><small>Up to 6. Location data is removed.</small><p class="err" id="insp-e" hidden></p></div><ul class="insp" data-insplist></ul>' +
    '<h2>How do we reach you?</h2><p class="fine">Filled in from your account. Change anything that is different this time.</p>' + '<div class="two">' + fld('name', 'Name', inp('name', 'text', c.first + ' ' + c.last)) + fld('place', 'Project city or ZIP code', inp('place', 'text', c.city + ', ' + c.state)) + '</div><div class="two">' + fld('phone', 'Phone number', inp('phone', 'tel', c.phone)) + fld('email', 'Email address', inp('email', 'email', c.email)) + '</div>' +
    '<fieldset class="f how"><legend>Best way to reach you</legend><div>' + ['Phone call', 'Text message', 'Email'].map(function (x) { return '<label><input type="radio" name="contact" value="' + x + '"' + (c.contact === x ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</div></fieldset>' +
    '<button class="btn blue wide" type="submit">Send Request</button><p class="fine">This is a request, not a booked appointment. We will contact you to arrange a time.</p><p class="demo-n">Demo: nothing is emailed. The request goes to the demo owner dashboard in this browser.</p></form>';
};
function err(i, m) { var p = document.getElementById(i + '-e'), x = document.getElementById(i); if (p) { p.textContent = m; p.hidden = !m; } if (x) m ? x.setAttribute('aria-invalid', 'true') : x.removeAttribute('aria-invalid'); }
var NEED = { name: 'Add your name.', phone: 'Add a 10-digit phone number.', email: 'Add an email address, like name@example.com.', desc: 'Tell us a little about what you want done.', place: 'Add the city or ZIP code for the project.' };
function check(i) { var v = i.value.trim(), ok = !!v; if (ok && i.type === 'tel') ok = v.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '').length === 10; if (ok && i.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); err(i.id, ok ? '' : NEED[i.id.replace(/^a-/, '')] || 'Fill this in.'); return ok; }
function send(f) {
  var bad = $$('input[id][required],textarea[id][required]', f).filter(function (i) { return !check(i); }), sv = $$('[name=services]:checked', f).map(function (x) { return x.value; }), v = function (n) { return String(f.elements[n].value || '').trim(); };
  err('services', sv.length ? '' : 'Choose at least one, or pick Something else.'); if (!sv.length) bad.unshift($('[name=services]', f)); if (bad.length) { bad[0].focus(); return; }
  var b = $('[type=submit]', f); b.disabled = true; b.textContent = 'Sending...';
  var picked = $$('[name=ideas]:checked', f).map(function (x) { return M.items.filter(function (i) { return i.id === x.value; })[0]; }).filter(Boolean), like = $('[data-like]', f);
  var row = { id: E.uid('c'), at: new Date().toISOString(), client: id, name: v('name'), phone: v('phone'), email: v('email'), contact: v('contact'), place: v('place'), services: sv, desc: v('desc'), when: v('when'), budget: v('budget'), project: '', like: like ? like.dataset.like : '', refs: picked.map(function (i) { return { pid: i.pid, photo: i.photo || '', name: i.name, note: i.note }; }), photos: [], status: 'new' };
  insp.reduce(function (c, x, i) { var k = 'in-' + row.id + '-' + i; return c.then(function () { return E.blobs.put(k, x.buf, x.type); }).then(function () { row.photos.push(k); }); }, Promise.resolve()).then(function () { var box = E.inbox(); box.consults.unshift(row); if (!E.saveInbox(box)) throw new Error('full'); }).then(function () {
    insp = []; var n = row.refs.length;
    main.innerHTML = '<div class="okay" tabindex="-1"><svg viewBox="0 0 120 70" fill="none" aria-hidden="true"><path pathLength="1" d="M4 62L60 8L116 62M24 62H96M44 44L56 56L78 34"/></svg><h1>We have your request</h1><p>Thank you, ' + esc(P.me.first) + '. We will read through it' + (n ? ', look at the ' + (n === 1 ? 'idea' : n + ' ideas') + ' you sent' : '') + ' and contact you by ' + esc(row.contact.toLowerCase()) + ' to arrange a time.</p><p class="acts">' + btn('client.html', 'Back to My Projects', 'dark') + btn('client-inspiration.html', 'My Next Project', 'ghost') + '</p><p class="demo-n">Demo: nothing was emailed. <a href="admin.html#requests/' + row.id + '">See it arrive in the owner dashboard</a>.</p></div>';
    scrollTo(0, 0); $('.okay').focus({ preventScroll: true });
  }).catch(function () { b.disabled = false; b.textContent = 'Send Request'; toast('That did not save. This browser may be blocking storage. Please try again.'); });
}
function inspDraw() { $('[data-insplist]').innerHTML = insp.map(function (x, i) { return '<li><img src="' + x.url + '" alt="Inspiration photo ' + (i + 1) + '"><button type="button" data-a="rmi" data-i="' + i + '" aria-label="Remove photo ' + (i + 1) + '">Remove</button></li>'; }).join(''); }
function addInsp(t) {
  var fs = [].slice.call(t.files), room = 6 - insp.length, bad = 0; t.value = ''; err('insp', fs.length > room ? 'You can send up to 6 photos.' : '');
  fs.slice(0, room).reduce(function (c, f) { return c.then(function () { return E.shrink(f, 1400, .8).then(function (r) { r.url = URL.createObjectURL(new Blob([r.buf], { type: r.type })); insp.push(r); inspDraw(); }, function () { bad++; }); }); }, Promise.resolve()).then(function () { if (bad) err('insp', 'Some files could not be read as photos. Try a JPG or PNG.'); });
}

/* ---------- account ---------- */
R.account = function () {
  var c = P.me, f = function (k, l, t) { return '<div class="f"><label for="a-' + k + '">' + l + '</label><input id="a-' + k + '" data-me="' + k + '" type="' + (t || 'text') + '" value="' + esc(c[k]) + '" aria-describedby="a-' + k + '-e"><p class="err" id="a-' + k + '-e" hidden></p></div>'; };
  return head('My Account', 'Keep your contact details current so we can reach you.') + '<div class="acc"><form class="form" data-acc novalidate><div class="two">' + f('first', 'First names') + f('last', 'Last name') + '</div><div class="two">' + f('phone', 'Phone number', 'tel') + f('email', 'Email address', 'email') + '</div><div class="f"><label for="a-city">City</label><input id="a-city" data-me="city" value="' + esc(c.city) + '"></div><fieldset class="f how"><legend>Best way to reach you</legend><div>' + ['Phone call', 'Text message', 'Email'].map(function (x) { return '<label><input type="radio" name="contact" value="' + x + '"' + (c.contact === x ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</div></fieldset><button class="btn dark" type="submit">Save Changes</button></form><div class="acc-s"><h2>Password</h2><p>On the live portal you will change your password here. This demo has no real accounts, so there is nothing to change.</p><h2>Demo data</h2><p>Puts every customer, photo, note and request back to where it started, in this browser only.</p>' + act('reset', 'Reset Demo Data', 'ghost') + '</div></div>';
};

/* ---------- after each draw ---------- */
var auto; function after() {
  clearInterval(auto); var b = $('[data-ban]'); if (b && P.jobs.length > 1) {
    var now = 0, sl = $$('.bs', b), tx = $$('.bt', b), go = function (d) { sl[now].classList.remove('on'); tx[now].hidden = true; now = (now + d + sl.length) % sl.length; sl[now].classList.add('on'); tx[now].hidden = false; $('.ban-c b', b).textContent = now + 1; };
    b._go = function (d) { clearInterval(auto); go(d); };
    if (!calm) auto = setInterval(function () { if (!document.hidden && !b.matches(':hover,:focus-within')) go(1); }, 7000);
    var x0 = null; b.ontouchstart = function (e) { x0 = e.touches[0].clientX; }; b.ontouchend = function (e) { var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) b._go(d < 0 ? 1 : -1); };
  }
  if (qs.get('view') === 'compare' && $('#compare')) { qs.delete('view'); setTimeout(function () { $('#compare').scrollIntoView(); }, 60); }
  /* nudge the first slider once so it is obvious that it moves */
  var c = page === 'comparisons' && !calm && $('.cmp'); if (c && !ui.nudged) { ui.nudged = 1; var t0 = null, step = function (t) { t0 = t0 || t; var k = (t - t0) / 1500; if (k >= 1 || c.dataset.used) { if (!c.dataset.used) c.style.setProperty('--p', '50%'); return; } c.style.setProperty('--p', 50 + Math.sin(k * Math.PI * 2) * 16 * (1 - k * .3) + '%'); requestAnimationFrame(step); }; setTimeout(function () { requestAnimationFrame(step); }, 500); }
}

/* ---------- downloads: real files, built in the browser ---------- */
var clean = function (s) { return String(s).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim(); };
function bytes(x) {
  var p = E.photo(x); if (p.idb) return E.blobs.get(x).then(function (v) { if (!v) throw new Error('gone'); return new Uint8Array(v.buf); });
  return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { var c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); c.toBlob(function (b) { b ? b.arrayBuffer().then(function (a) { ok(new Uint8Array(a)); }) : no(new Error('encode')); }, 'image/jpeg', .92); }; i.onerror = function () { no(new Error('load')); }; i.src = 'img/' + x + '-' + [480, 960, 1600][p.s.length - 1] + '.webp'; });
}
function give(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }
var CRC = (function () { var t = [], n, k, c; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
/* plain stored ZIP. JPEGs do not shrink any further, so there is nothing to compress. */
function zip(files) {
  var enc = new TextEncoder(), parts = [], dir = [], at = 0, d = new Date(), tm = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dt = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
  var rec = function (sig, a) { var n = a.reduce(function (s, x) { return s + x[0]; }, 4), v = new DataView(new ArrayBuffer(n)), o = 4; v.setUint32(0, sig, true); a.forEach(function (x) { x[0] === 2 ? v.setUint16(o, x[1], true) : v.setUint32(o, x[1], true); o += x[0]; }); return new Uint8Array(v.buffer); };
  files.forEach(function (f) {
    var nm = enc.encode(f.name), c = crc(f.data), z = f.data.length, com = [[2, 20], [2, 0x800], [2, 0], [2, tm], [2, dt], [4, c], [4, z], [4, z], [2, nm.length], [2, 0]];
    parts.push(rec(0x04034b50, com), nm, f.data); dir.push(rec(0x02014b50, [[2, 20]].concat(com, [[2, 0], [2, 0], [2, 0], [4, 0], [4, at]])), nm); at += 30 + nm.length + z;
  });
  var ds = dir.reduce(function (s, x) { return s + x.length; }, 0);
  return new Blob(parts.concat(dir, [rec(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, ds], [4, at], [2, 0]])]), { type: 'application/zip' });
}
var busy = false;
function download(L, name, folders) {
  if (busy || !L.length) return Promise.resolve(); busy = true; var n = 0, bad = 0, out = [], cnt = {}, w = $('#work');
  if (L.length > 1) { w.hidden = false; tick(); }
  function tick() { $('i', w).style.width = Math.round(n / L.length * 100) + '%'; $('span', w).textContent = 'Getting photo ' + Math.min(n + 1, L.length) + ' of ' + L.length; }
  var q = L.map(function (x, i) { var k = x.job.id; cnt[k] = (cnt[k] || 0) + 1; return [x, i, (folders ? clean(x.job.title) + '/' : '') + (L.length > 1 ? String(cnt[k]).padStart(2, '0') + ' ' : '') + STAGE[x.stage || 'after'] + ' - ' + clean(x.cap || x.job.title) + '.jpg']; });
  function next() { var j = q.shift(); if (!j) return Promise.resolve(); return bytes(j[0].id).then(function (u) { out[j[1]] = { name: j[2], data: u }; }, function () { bad++; }).then(function () { n++; if (L.length > 1) tick(); return next(); }); }
  return Promise.all([next(), next(), next()]).then(function () {
    out = out.filter(Boolean); if (!out.length) throw new Error('none');
    if (L.length === 1) give(new Blob([out[0].data], { type: 'image/jpeg' }), clean(L[0].job.title) + ' - ' + out[0].name); else give(zip(out), clean(name) + '.zip');
    toast(L.length === 1 ? 'Photo downloaded' : ph(out.length) + ' saved in one ZIP file' + (bad ? '. ' + bad + ' could not be read' : ''));
  }).catch(function () { toast('Those photos could not be downloaded. Please try again.'); }).then(function () { busy = false; w.hidden = true; });
}

/* ---------- full screen viewer ---------- */
var lb = $('#lb'), LB = { list: [], i: 0, z: 1, x: 0, y: 0 };
function setOf(k) {
  if (k === 'shown') return shown(); if (k === 'recent') return $$('.strip [data-id]').map(function (b) { return all().filter(function (x) { return x.id === b.dataset.id; })[0]; });
  var m = k.split(':'), j = job(m[1]); return j.photos.filter(function (x) { return !m[2] || x.stage === m[2] || (m[2] === 'after' && x.stage === 'detail'); }).map(function (x) { return Object.assign({ job: j }, x); });
}
function lbOpen(x, set) { LB.list = setOf(set).filter(Boolean); LB.i = Math.max(0, LB.list.map(function (y) { return y.id; }).indexOf(x)); lb.showModal(); lbDraw(); }
function lbDraw() {
  var x = LB.list[LB.i], one = LB.list.length < 2; zoom(1); $('.lb-pic', lb).innerHTML = pimg(x.id, '100vw', { eager: 1 }); E.hydrate(lb);
  $('.lb-cap', lb).innerHTML = '<b>' + esc(x.cap || x.job.title) + '</b><span>' + esc(x.job.title) + (x.stage && x.stage !== 'after' ? ', ' + STAGE[x.stage].toLowerCase() : '') + '</span>'; $('.lb-n', lb).textContent = (LB.i + 1) + ' of ' + LB.list.length;
  var h = $('[data-lbfav]', lb); h.setAttribute('aria-pressed', fav(x.id)); h.setAttribute('aria-label', fav(x.id) ? 'Remove from favorites' : 'Add to favorites');
  $$('[data-lbgo]', lb).forEach(function (b) { b.hidden = one; });
}
function lbGo(d) { if (LB.list.length < 2) return; LB.i = (LB.i + d + LB.list.length) % LB.list.length; lbDraw(); }
function zoom(z, x, y) {
  LB.z = Math.max(1, Math.min(4, z)); var pic = $('.lb-pic', lb), mx = pic.clientWidth * (LB.z - 1) / 2, my = pic.clientHeight * (LB.z - 1) / 2;
  LB.x = LB.z === 1 ? 0 : Math.max(-mx, Math.min(mx, x == null ? LB.x : x)); LB.y = LB.z === 1 ? 0 : Math.max(-my, Math.min(my, y == null ? LB.y : y));
  pic.style.transform = 'translate(' + LB.x + 'px,' + LB.y + 'px) scale(' + LB.z + ')'; pic.classList.toggle('zoomed', LB.z > 1);
  var b = $('[data-zoom]', lb); b.textContent = LB.z > 1 ? 'Zoom out' : 'Zoom in'; b.setAttribute('aria-pressed', LB.z > 1);
}
(function () {
  var st = $('.lb-stage', lb), Q = {}, s0, moved, tap = 0, dist = function () { var k = Object.keys(Q); return Math.hypot(Q[k[0]][0] - Q[k[1]][0], Q[k[0]][1] - Q[k[1]][1]); };
  st.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; Q[e.pointerId] = [e.clientX, e.clientY]; try { st.setPointerCapture(e.pointerId); } catch (x) {} moved = false; s0 = { x: e.clientX, y: e.clientY, ox: LB.x, oy: LB.y, z: LB.z, d: Object.keys(Q).length > 1 ? dist() : 0 }; });
  st.addEventListener('pointermove', function (e) {
    if (!Q[e.pointerId] || !s0) return; Q[e.pointerId] = [e.clientX, e.clientY];
    if (Object.keys(Q).length > 1) { if (s0.d) { moved = true; s0.pinch = 1; zoom(s0.z * dist() / s0.d); } return; }
    var dx = e.clientX - s0.x, dy = e.clientY - s0.y; if (Math.abs(dx) + Math.abs(dy) > 8) moved = true; if (LB.z > 1 && !s0.pinch) zoom(LB.z, s0.ox + dx, s0.oy + dy);
  });
  function up(e) {
    if (!Q[e.pointerId]) return; delete Q[e.pointerId]; if (Object.keys(Q).length || !s0) return; var dx = e.clientX - s0.x, dy = e.clientY - s0.y;
    if (e.type === 'pointerup' && !s0.pinch) { if (LB.z === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) lbGo(dx < 0 ? 1 : -1); else if (!moved) { var t = Date.now(); if (e.pointerType === 'mouse' || t - tap < 320) { zoom(LB.z > 1 ? 1 : 2.2); tap = 0; } else tap = t; } }
    s0 = null;
  }
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') lbGo(1); else if (e.key === 'ArrowLeft') lbGo(-1); else if (e.key === '+' || e.key === '=') zoom(LB.z + .6); else if (e.key === '-') zoom(LB.z - .6); });
  lb.addEventListener('close', function () { if (LB.dirty) { LB.dirty = 0; draw(true); } });
})();

/* ---------- dialogs ---------- */
var dlg = $('#dlg');
function modal(h, cls) { dlg.className = cls || ''; dlg.innerHTML = '<button type="button" class="x" data-close aria-label="Close">' + ic(XX) + '</button>' + h; if (!dlg.open) dlg.showModal(); E.hydrate(dlg); dlg.scrollTop = 0; }
function peek(pid) {
  var p = pub(pid); if (!p) return; ui.peek = pid;
  modal('<div class="pkh"><div><h2>' + esc(p.title) + '</h2><p>' + esc(p.short) + '</p></div>' + act('save', isSaved(p.id) ? 'Saved to My Next Project' : 'Save Project', isSaved(p.id) ? 'ghost' : 'blue', ' data-pid="' + p.id + '" data-photo="" aria-pressed="' + isSaved(p.id) + '"') + '</div><ul class="pkg n' + Math.min(3, p.photos.length) + '">' + p.photos.map(function (x) { return '<li>' + _.img(x.id, { sizes: '(min-width:900px) 45vw,95vw' }) + (p.photos.length > 1 ? saveB(p, x.id) : '') + '</li>'; }).join('') + '</ul><p class="acts"><a class="btn ghost" href="' + _.purl(p) + '" target="_blank">Open the full project page</a></p>', 'wide');
}
var keepFocus;
function docOpen(d) {
  if (d.file) return modal('<h2>' + esc(d.name) + '</h2><p class="fine">Sample document</p><img class="dpv" src="docs/' + d.file + '.webp" alt="First page of ' + esc(d.name) + '" width="1224" height="1584"><p class="acts">' + act('getdoc', 'Download', 'dark', ' data-id="' + d.id + '"') + '<a class="btn ghost" href="' + durl(d) + '" target="_blank">Open PDF</a></p>', 'wide');
  E.blobs.url(d.blob).then(function (u) { if (!u) throw 0; modal('<h2>' + esc(d.name) + '</h2>' + (/^image\//.test(d.type) ? '<img class="dpv" src="' + u + '" alt="' + esc(d.name) + '">' : '<iframe class="dpf" src="' + u + '" title="' + esc(d.name) + '"></iframe>') + '<p class="acts">' + act('getdoc', 'Download', 'dark', ' data-id="' + d.id + '"') + '<a class="btn ghost" href="' + u + '" target="_blank">Open in a new tab</a></p>', 'wide'); }).catch(function () { toast('That file could not be opened.'); });
}
function newCol(done) { modal('<h2>New collection</h2><form data-col><div class="f"><label for="cn">Name</label><input id="cn" maxlength="40" required placeholder="Kitchen ideas"></div><button class="btn dark" type="submit">Create Collection</button></form>'); ui.colDone = done; setTimeout(function () { $('#cn').focus(); }, 30); }
function toggleSave(pid, photo) {
  var p = pub(pid), had = M.items.filter(function (i) { return i.pid === pid && (i.photo || '') === (photo || ''); })[0];
  if (had) { var keepIt = had; M.items = M.items.filter(function (i) { return i !== had; }); toast(keepIt.note ? 'Removed, along with your note' : 'Removed from My Next Project'); }
  else { M.items.unshift({ id: E.uid('i'), name: p.title, pid: pid, photo: photo || '', col: ui.tab === 'saved' ? ui.col : '', note: '', at: Date.now() }); toast('Saved to My Next Project'); }
  keepMine();
}

/* ---------- clicks ---------- */
var A = {
  more: function (t) { var o = $('#side').classList.toggle('open'); t.setAttribute('aria-expanded', o); },
  out: function () { E.signOut(); location.href = 'client-login.html'; },
  fav: function (t) { var x = t.dataset.id, i = M.favs.indexOf(x); i > -1 ? M.favs.splice(i, 1) : M.favs.push(x); keepMine(); if (page === 'photos' && ui.stage === 'favorites') draw(true); else t.setAttribute('aria-pressed', i < 0); toast(i > -1 ? 'Removed from favorites' : 'Added to favorites'); },
  open: function (t) { lbOpen(t.dataset.id, t.dataset.set); },
  stage: function (t) { ui.stage = t.dataset.v; draw(true); url(); },
  sel: function () { ui.sel = {}; draw(true); }, selend: function () { ui.sel = null; draw(true); },
  selall: function () { var L = shown(); ui.sel = Object.keys(ui.sel).length === L.length ? {} : L.reduce(function (o, x) { o[x.id] = 1; return o; }, {}); draw(true); },
  dlsel: function () { var L = all().filter(function (x) { return ui.sel[x.id]; }); download(L, P.me.last + ' photos', P.jobs.length > 1).then(function () { ui.sel = null; draw(true); }); },
  favsel: function () { var n = 0; Object.keys(ui.sel).forEach(function (x) { if (!fav(x)) { M.favs.push(x); n++; } }); keepMine(); ui.sel = null; draw(true); toast(n ? ph(n) + ' added to favorites' : 'Those were already favorites'); },
  dlall: function () { var L = page === 'photos' ? shown() : all(); download(L, page === 'photos' && ui.job ? job(ui.job).title : P.me.last + ' project photos', P.jobs.length > 1 && !ui.job); },
  zipjob: function (t) { var j = job(t.dataset.id); download(j.photos.map(function (x) { return Object.assign({ job: j }, x); }), j.title); },
  favpick: function (t) { if (location.hash !== '#photos') location.hash = 'photos'; toast('Tap the heart on the photos you like best'); setTimeout(function () { $('.tabbar').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }, 80); },
  side: function (t) { var i = t.dataset.id; ui.side[i] = !ui.side[i]; draw(true); var b = $('[data-a=side][data-id="' + i + '"]'); if (b) b.focus({ preventScroll: true }); },
  full: function (t) { var j = job(t.dataset.job), c = j.cmps.filter(function (x) { return x.id === t.dataset.id; })[0], B = j.photos.filter(function (x) { return x.id === c.before; })[0], d = $('#fs'); $('div', d).innerHTML = slider(c, B.stage === 'during' ? 'During' : 'Before', E.photo(c.after)); d.showModal(); E.hydrate(d); },
  save: function (t) { toggleSave(t.dataset.pid, t.dataset.photo); var in_ = dlg.open && dlg.contains(t); if (in_) { peek(t.dataset.pid); LB.pk = 1; } else { draw(true); } var b = $$('[data-a=save][data-pid="' + t.dataset.pid + '"][data-photo="' + (t.dataset.photo || '') + '"]', in_ ? dlg : main)[0]; if (b) b.focus({ preventScroll: true }); },
  peek: function (t) { peek(t.dataset.pid); },
  unsave: function (t) { var i = M.items.filter(function (x) { return x.id === t.dataset.id; })[0]; M.items = M.items.filter(function (x) { return x !== i; }); keepMine(); draw(true); toast(i.name + ' removed'); },
  itab: function (t) { ui.tab = t.dataset.v; history.replaceState(null, '', ui.tab === 'browse' ? '#browse' : location.pathname); draw(); },
  icat: function (t) { ui.cat = t.dataset.v; draw(true); }, icol: function (t) { ui.col = t.dataset.v; draw(true); },
  newcol: function () { newCol(function (c) { ui.col = c.id; }); },
  delcol: function () { M.cols = M.cols.filter(function (c) { return c.id !== ui.col; }); M.items.forEach(function (i) { if (i.col === ui.col) i.col = ''; }); ui.col = ''; keepMine(); draw(true); toast('Collection deleted. Your saved ideas are still here.'); },
  doc: function (t) { docOpen(P.docs.filter(function (d) { return d.id === t.dataset.id; })[0]); },
  getdoc: function (t) { var d = P.docs.filter(function (x) { return x.id === t.dataset.id; })[0]; (d.file ? fetch(durl(d)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }) : E.blobs.get(d.blob).then(function (v) { return new Blob([v.buf], { type: v.type }); })).then(function (b) { give(b, d.name); toast('Document downloaded'); }).catch(function () { toast('That document could not be downloaded.'); }); },
  unlike: function (t) { t.closest('.ref').remove(); }, rmi: function (t) { insp.splice(+t.dataset.i, 1); inspDraw(); },
  reset: function () { modal('<h2>Reset the demo?</h2><p>Every change made in this browser will be cleared, for every demo customer and the owner dashboard.</p><p class="acts">' + act('reset2', 'Reset Demo', 'dark') + '<button type="button" class="btn ghost" data-close>Cancel</button></p>'); },
  reset2: function () { E.reset().catch(function () {}).then(function () { E.load(); E.signIn(id); dlg.close(); draw(); toast('Demo reset'); }); }
};
function url() { var u = new URLSearchParams(); if (ui.job) u.set('project', ui.job); if (ui.stage !== 'all') u.set('show', ui.stage); history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '')); }
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-a],[data-close],[data-ban-go],[data-lbgo],[data-zoom],[data-lbfav],[data-lbdl]'), d = t && t.dataset;
  if (e.target.tagName === 'DIALOG') { e.target.close(); return; }
  if (!e.target.closest('#side,#tabs')) $('#side').classList.remove('open');
  if (!t) return;
  if (d.a) A[d.a](t); else if (d.close != null) t.closest('dialog').close(); else if (d.banGo) t.closest('[data-ban]')._go(+d.banGo); else if (d.lbgo) lbGo(+d.lbgo); else if (d.zoom != null) zoom(LB.z > 1 ? 1 : 2.2);
  else if (d.lbdl != null) download([LB.list[LB.i]]); else if (d.lbfav != null) { var x = LB.list[LB.i].id, i = M.favs.indexOf(x); i > -1 ? M.favs.splice(i, 1) : M.favs.push(x); keepMine(); LB.dirty = 1; t.setAttribute('aria-pressed', i < 0); t.setAttribute('aria-label', i < 0 ? 'Remove from favorites' : 'Add to favorites'); }
});
dlg.addEventListener('close', function () { if (LB.pk) { LB.pk = 0; draw(true); } });
document.addEventListener('input', function (e) {
  var t = e.target, d = t.dataset, it = function (x) { return M.items.filter(function (i) { return i.id === x; })[0]; };
  if (t.closest('.cmp')) { t.closest('.cmp').dataset.used = 1; t.closest('.cmp').style.setProperty('--p', t.value + '%'); }
  else if (d.iname) { it(d.iname).name = t.value; keepMine(); } else if (d.inote) { it(d.inote).note = t.value; keepMine(); }
  else if (t.id && t.getAttribute('aria-invalid')) check(t);
});
document.addEventListener('change', function (e) {
  var t = e.target, d = t.dataset;
  if (d.switch != null) { id = t.value; var keepL = false; try { keepL = !!localStorage.getItem('ehs-demo-session'); } catch (x) {} E.signIn(id, keepL); ui.sel = null; ui.job = ''; ui.col = ''; ui.doc = ''; ui.stage = 'all'; insp = []; if (qs.toString()) { qs = new URLSearchParams(); history.replaceState(null, '', location.pathname); } if (page !== 'inspiration') history.replaceState(null, '', location.pathname); draw(); scrollTo(0, 0); toast('Now showing ' + P.me.first + ' ' + P.me.last); }
  else if (d.job != null && t.tagName === 'SELECT') { ui.job = t.value; if (ui.sel) ui.sel = {}; draw(true); url(); }
  else if (d.docf != null) { ui.doc = t.value; draw(true); }
  else if (d.pick) { if (t.checked) ui.sel[d.pick] = 1; else delete ui.sel[d.pick]; draw(true); var n = $('[data-pick="' + d.pick + '"]'); if (n) n.focus({ preventScroll: true }); }
  else if (d.icol) { var i = M.items.filter(function (x) { return x.id === d.icol; })[0]; if (t.value === '+') { t.value = i.col; newCol(function (c) { i.col = c.id; }); } else { i.col = t.value; keepMine(); draw(true); toast(t.value ? 'Moved to ' + M.cols.filter(function (c) { return c.id === t.value; })[0].name : 'Taken out of the collection'); } }
  else if (d.insp != null) addInsp(t); else if (t.name === 'services') err('services', '');
});
document.addEventListener('submit', function (e) {
  e.preventDefault(); var f = e.target;
  if (f.dataset.form != null) send(f);
  else if (f.dataset.col != null) { var n = $('#cn').value.trim(); if (!n) return; var c = { id: E.uid('k'), name: n }; M.cols.push(c); if (ui.colDone) ui.colDone(c); keepMine(); dlg.close(); draw(true); toast('Collection created'); }
  else if (f.dataset.acc != null) { var bad = $$('[data-me]', f).filter(function (i) { return !check(i); }); if (bad.length) return bad[0].focus(); var me = E.customer(id); $$('[data-me]', f).forEach(function (i) { me[i.dataset.me] = i.value.trim(); }); me.contact = f.elements.contact.value; E.saveClients(); draw(true); toast('Saved'); }
});
addEventListener('hashchange', function () { if (page === 'projects') { draw(true); } else if (page === 'inspiration') { ui.tab = location.hash === '#browse' ? 'browse' : 'saved'; draw(); } });
/* the owner's changes in another tab show up here without a refresh */
addEventListener('storage', function (e) {
  if (e.key === null || /^ehs-demo-(site|clients|mine)/.test(e.key)) { E.load(); if (page === 'request' || page === 'account' || dlg.open || lb.open || $('#fs').open || (document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName) && document.hasFocus())) { load(); return; } if (!E.customer(id)) id = E.C.customers[0].id; draw(true); }
});
if (page === 'photos') { ui.job = P0(qs.get('project')); if (qs.get('show')) ui.stage = qs.get('show'); }
function P0(x) { return x && E.portal(id).jobs.some(function (j) { return j.id === x; }) ? x : ''; }
draw();

/* ---------- sign in ---------- */
function login() {
  var f = $('#lf'), dg = $('#dlg'), say = function (m) { var p = $('#lf-e'); p.textContent = m; p.hidden = !m; };
  $('#cust').innerHTML = E.C.customers.map(function (c) { return '<option value="' + c.id + '">' + esc(c.first + ' ' + c.last) + ', ' + esc(c.city) + '</option>'; }).join('');
  var enter = function (x, keep) { try { sessionStorage.removeItem('ehs-owner'); } catch (e) {} E.signIn(x, keep); location.href = 'client.html'; };
  $('#explore').onclick = function () { enter($('#cust').value); };
  $('#forgot').onclick = function () { dg.showModal(); };
  $$('[data-close]').forEach(function (b) { b.onclick = function () { dg.close(); }; });
  f.onsubmit = function (e) {
    e.preventDefault(); var m = $('#em').value.trim().toLowerCase(), pw = $('#pw').value; if (!m || !pw) return say('Enter your email address and password.');
    var c = E.C.customers.filter(function (x) { return x.email.toLowerCase() === m; })[0]; $('#pw').value = '';
    if (!c) return say('This demo has no real accounts. Use Explore Client Dashboard below.'); if (!c.portal) return say('Portal access for this customer is turned off.'); enter(c.id, $('#rm').checked);
  };
}
})();
