/* Clients section and Client Access. Extends the owner dashboard (admin.js), then starts it.
   Homeowner-only photos live in the access record, never in the public project, so nothing private can slip onto the website. */
(function () {
var E = window.EHS, V = window.EHS_V, _ = V._, esc = _.esc, G = window.EHS_ADMIN, X = G.X, A = G.A, R = G.R, ui = G.ui;
var $ = G.$, $$ = G.$$, W = G.W, b = G.b, f = G.f, sw = G.sw, toast = G.toast, modal = G.modal, ask = G.ask, proj = G.proj, draw = G.draw, save = G.save, dlg = G.dlg;
ui.vis = 'only';
var acc = function (p) { return E.access(p.id); }, cust = function (id) { return E.customer(id); }, full = function (c) { return c.first + ' ' + c.last; };
var title = function (p) { return W(p).title || 'Untitled project'; }, asUrl = function (c, p) { return (p ? 'client-projects.html' : 'client.html') + '?as=' + encodeURIComponent(c) + (p ? '&project=' + encodeURIComponent(p) : ''); };
var STG = [['after', 'After'], ['detail', 'Detail'], ['during', 'During'], ['before', 'Before']];
var jobsOf = function (id) { return E.doc.projects.filter(function (p) { var a = acc(p); return a && a.customer === id && p.status !== 'archived'; }); };
var docsOf = function (id) { return E.C.docs.filter(function (d) { return d.customer === id; }); };
var each = function (p, fn) { [p.live, p.draft].forEach(function (x) { if (x) fn(x); }); };
/* every photo in the project, public and homeowner-only, once each */
function everyPhoto(p) { var s = {}, a = acc(p); return (a ? a.photos : []).concat(p.live ? p.live.photos : [], p.draft ? p.draft.photos : []).filter(function (x) { if (s[x.id] || !E.photo(x.id)) return false; s[x.id] = 1; return true; }); }
X.n = function (p) { return everyPhoto(p).length; };
X.chip = function (p) { var a = acc(p), c = a && cust(a.customer); return c ? '<span class="chip gray">' + esc(c.last) + '</span>' : ''; };

/* ---------- access records ---------- */
function toPrivate(p) {
  var a = acc(p), have = {}; a.photos.forEach(function (x) { have[x.id] = 1; });
  each(p, function (w) { if (!a.cover && w.cover) a.cover = w.cover; if (w.ba && w.ba.before && w.ba.after && !a.cmps.length) a.cmps.push({ id: E.uid('x'), title: '', text: '', before: w.ba.before, after: w.ba.after }); w.photos.forEach(function (x) { if (!have[x.id]) { have[x.id] = 1; a.photos.push(Object.assign({ n: a.photos.length }, x)); } }); });
  p.draft = p.draft || G.clone(p.live); p.draft.photos = []; p.draft.cover = ''; p.draft.ba = null; p.draft.opt.ba = false; p.draft.home = false; p.live = null;
  ['title', 'short', 'desc'].forEach(function (k) { if (a[k]) { p.draft[k] = a[k]; delete a[k]; } });
}
function assign(p, id) {
  var a = acc(p); if (a) { a.customer = id; if (!id) a.portal = false; } else if (id) { a = E.C.access[p.id] = { customer: id, portal: true, done: '', cover: '', photos: [], cmps: [] }; if (p.status !== 'published') toPrivate(p); }
  if (!proj(p.id)) G.keep(p); p.updatedAt = Date.now(); save();
}
X.add = function (p, ids, quiet) {
  var a = acc(p), top = a.photos.reduce(function (m, x) { return Math.max(m, x.n || 0); }, 0);
  ids.forEach(function (i, k) { if (a.photos.some(function (x) { return x.id === i; })) return; a.photos.push({ id: i, stage: 'after', cap: '', n: top + 1 + k, at: Date.now() }); if (E.doc.photos[i] && E.doc.photos[i].idb) E.doc.photos[i].client = 1; });
  if (!a.cover && a.photos[0]) a.cover = a.photos[0].id; p.updatedAt = Date.now(); if (!quiet) G.keep(p);
};
X.drop = function (p, ids) { var a = acc(p), out = function (x) { return ids.indexOf(x) > -1; }; a.photos = a.photos.filter(function (x) { return !out(x.id); }); a.cmps = a.cmps.filter(function (c) { return !out(c.before) && !out(c.after); }); if (out(a.cover)) a.cover = a.photos[0] ? a.photos[0].id : ''; };
/* discarding edits: photos that were only in the edit stay with the homeowner, photos that go back to public leave the private list */
X.undo = function (p) { var a = acc(p), L = p.live.photos.map(function (x) { return x.id; }); (p.draft ? p.draft.photos : []).forEach(function (x) { if (L.indexOf(x.id) < 0 && !a.photos.some(function (y) { return y.id === x.id; })) a.photos.push(x); }); a.photos = a.photos.filter(function (x) { return L.indexOf(x.id) < 0; }); };

/* ---------- project editor: photos ---------- */
var DROP = function () { return '<div class="drop" data-drop><p><b>Add photos of this job</b></p><p class="d-a"><label class="btn blue big"><input type="file" accept="image/*" multiple data-up="project">Choose Photos</label><label class="btn cam"><input type="file" accept="image/*" capture="environment" data-up="project">Take a Photo</label>' + b('fromlib', 'From Photo Library') + '</p><small class="d-h">Pick as many as you like, or drag them here from a computer.</small><small>Only the homeowner will see them. Location data is removed.</small></div><div class="prog" data-prog hidden><i></i><span></span></div>'; };
X.vis = function () { return '<fieldset class="vis"><legend>Who can see new photos?</legend>' + [['only', 'Homeowner only'], ['public', 'Homeowner and website']].map(function (v) { return '<label><input type="radio" name="vis" data-vis value="' + v[0] + '"' + (ui.vis === v[0] ? ' checked' : '') + '><span>' + v[1] + '</span></label>'; }).join('') + '</fieldset>'; };
function row(p, x, i) {
  var a = acc(p), c = a.cover === x.id, d = ' data-id="' + x.id + '"';
  return '<li class="ph" data-pid="' + x.id + '"><div class="ph-i">' + _.img(x.id, { thumb: 1, sizes: '260px', alt: x.cap || 'Photo ' + (i + 1) }) + (c ? '<b>Cover</b>' : '') + '</div><div class="ph-c"><input data-xcap="' + x.id + '" value="' + esc(x.cap) + '" placeholder="Caption (optional)" aria-label="Caption for photo ' + (i + 1) + '" maxlength="140"><select data-xstage="' + x.id + '" aria-label="Stage of photo ' + (i + 1) + '">' + STG.map(function (s) { return '<option value="' + s[0] + '"' + (x.stage === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select><div class="ph-b"><button type="button" data-act="xcover"' + d + (c ? ' disabled' : '') + '>Cover</button>' + (p.status === 'published' ? '<button type="button" data-act="show1"' + d + '>Make Public</button>' : '') + '<button type="button" data-act="xrm"' + d + '>Delete</button></div></div></li>';
}
function rows(p) { var L = acc(p).photos.filter(function (x) { return E.photo(x.id); }).sort(function (x, y) { return (y.at || 0) - (x.at || 0) || x.n - y.n; }); return '<ul class="phs" data-xphs>' + L.map(function (x, i) { return row(p, x, i); }).join('') + '</ul>'; }
X.photos = function (p) { var n = acc(p).photos.length; return DROP() + '<div class="sh"><h2>' + (n ? _.pics(n) : 'No photos yet') + '</h2>' + (n ? '<small>Homeowner only. None of these are on your website.</small>' : '') + '</div>' + rows(p); };
X.only = function (p) { var n = acc(p).photos.length; return '<div class="sh only"><h2>Homeowner only <span>' + n + '</span></h2><small>' + (n ? 'Visitors to your website cannot see these.' : 'Photos you keep off the website will be listed here.') + '</small></div>' + rows(p); };

/* ---------- project editor: client access ---------- */
X.access = function (p) {
  var a = acc(p), pub = p.status === 'published', c = a && cust(a.customer);
  var h = '<section class="ca"><h2>Client access</h2>' + f('Assigned customer', '<select data-xcust><option value="">No customer</option>' + E.C.customers.map(function (x) { return '<option value="' + x.id + '"' + (a && a.customer === x.id ? ' selected' : '') + '>' + esc(full(x)) + ', ' + esc(x.city) + '</option>'; }).join('') + '</select>', a ? '' : 'Pick one to share this project in their private portal.');
  if (!a) return h + '</section>';
  h += sw('data-xportal' + (c ? '' : ' disabled'), a.portal && c, 'Show in customer portal', c ? 'Only ' + esc(c.first) + ' can see it there' : 'Assign a customer first') + sw('data-xpub', pub, 'Show in public portfolio', pub ? 'Visitors see the public photos only' : 'Off. You choose which photos to show before it goes on the website') +
    '<ul class="ca-n"><li><b>' + a.photos.length + '</b>Private photos</li><li><b>' + W(p).photos.length + '</b>Public photos</li><li><a href="#project/' + p.id + '/2">Manage photos</a></li></ul>' + f('Finished in', '<input type="month" data-xdone value="' + esc(a.done) + '">', 'Shown to the homeowner. Leave it blank if you are not sure.') +
    '<h3>Before and after</h3><p class="mut">The homeowner drags a line across each pair.</p>' + a.cmps.map(function (x, i) { return cmpF(p, x, i); }).join('') + (X.n(p) > 1 ? b('xcadd', 'Add a Comparison') : '<p class="note">Add at least two photos first.</p>') +
    (c ? '<div class="row ca-b"><a class="btn" href="' + asUrl(c.id, p.id) + '" target="_blank">View as Client</a>' + b('sendc', a.sent ? 'Send Again' : 'Send to Client', 'blue', ' data-id="' + p.id + '"') + '</div>' + (a.sent ? '<small>Last sent ' + G.when(a.sent) + ' to ' + esc(a.to) + ' (simulated)</small>' : '') : '');
  return h + '</section>';
};
function cmpF(p, c, i) {
  var L = everyPhoto(p), pick = function (k) { return '<div class="ba-s" role="radiogroup" aria-label="' + (k === 'before' ? 'Before' : 'After') + ' photo">' + L.map(function (x, n) { return '<button type="button" role="radio" aria-checked="' + (c[k] === x.id) + '" data-act="xcp" data-i="' + i + '" data-k="' + k + '" data-id="' + x.id + '">' + _.img(x.id, { thumb: 1, sizes: '110px', alt: x.cap || 'Photo ' + (n + 1) }) + '</button>'; }).join('') + '</div>'; };
  return '<div class="ba-p">' + f('Title', '<input data-xc="title" data-i="' + i + '" value="' + esc(c.title) + '" maxlength="60" placeholder="Kitchen transformation">') + f('A line about it (optional)', '<input data-xc="text" data-i="' + i + '" value="' + esc(c.text) + '" maxlength="160">') + '<h3>Before photo</h3>' + pick('before') + '<h3>After photo</h3>' + pick('after') + b('xcrm', 'Remove Comparison', 'sm redt', ' data-i="' + i + '"') + '</div>';
}
X.preview = function (p) {
  var a = acc(p), c = cust(a.customer);
  if (!c) return '<div class="warn"><b>No customer yet.</b><a href="#project/' + p.id + '/3">Assign a customer</a></div>';
  if (!a.portal) return '<div class="warn"><b>Hidden from ' + esc(c.first) + '.</b><a href="#project/' + p.id + '/3">Turn on Show in customer portal</a></div>';
  return (a.photos.length ? '' : '<div class="warn"><b>Almost there.</b><a href="#project/' + p.id + '/2">Add at least one photo</a></div>') + G.frame(asUrl(c.id, p.id), 'What ' + esc(c.first) + ' will see.');
};
X.foot = function (p) { var a = acc(p), c = cust(a.customer); return '<div class="wz-f"><a class="btn" href="#project/' + p.id + '/3">Back</a>' + (c && a.portal ? '<a class="btn" href="' + asUrl(c.id, p.id) + '" target="_blank">View as Client</a>' : '') + b('topub', 'Add to Website', '', ' data-id="' + p.id + '"') + b('sendc', a.sent ? 'Send Again' : 'Send to Client', 'blue big', ' data-id="' + p.id + '"') + '</div>'; };
X.menu = function (p) {
  var a = acc(p), c = cust(a.customer), on = p.status === 'published', it = function (k, l, s, cl) { return '<button type="button" class="mi ' + (cl || '') + '" data-act="' + k + '" data-id="' + p.id + '"><b>' + l + '</b><small>' + s + '</small></button>'; };
  modal('<h2 id="dlg-t">' + esc(title(p)) + '</h2><div class="menu">' + (c && a.portal && p.status !== 'archived' ? '<a class="mi" href="' + asUrl(c.id, p.id) + '" target="_blank"><b>View as Client</b><small>Opens ' + esc(c.first) + '\u2019s portal</small></a>' : '') + (p.status === 'archived' ? it('restore', 'Restore', 'Brings it back, for the homeowner only') : it('sendc', a.sent ? 'Send Again' : 'Send to Client', 'Emails the homeowner a link') + (on ? '<a class="mi" href="' + esc(G.pubUrl(p)) + '" target="_blank"><b>View on website</b><small>Opens in a new tab</small></a>' + it('unpublish', 'Take off the website', 'The homeowner keeps it') : it('topub', 'Add to website', 'You choose which photos go public')) + it('archive', 'Archive', 'Hides it from the website and the homeowner')) + it('del', 'Delete', 'Removes the project for good', 'red') + '</div><div class="row end">' + b('close', 'Close') + '</div>', 'sheet');
};

/* ---------- going public: always an explicit choice ---------- */
var rx = function (n) { return new RegExp('(the )?\\b' + n.replace(/[^A-Za-z0-9 ]/g, '.') + '(s\\b|\\b)( family)?', 'gi'); };
function pubPick(p) {
  var w = W(p), a = acc(p), c = cust(a.customer), L = a.photos.filter(function (x) { return E.photo(x.id); });
  if (!w.title.trim() || !w.cats.length) { toast('Add a title and a category first.'); return G.go('#project/' + p.id + '/1'); }
  if (!L.length) { toast('Add at least one photo first.'); return G.go('#project/' + p.id + '/2'); }
  var named = function (t) { return !!c && (rx(c.last).test(t) || c.first.split(/\s*(?:&|and)\s*/).some(function (n) { return n && new RegExp('\\b' + n + '\\b', 'i').test(t); })); };
  var fix = function (t) { return c ? String(t).replace(rx(c.last), function (m, the, s, fam, at) { return at === 0 || /[.\n]\s*$/.test(t.slice(0, at)) ? 'The homeowners' : 'the homeowners'; }) : t; };
  modal('<h2 id="dlg-t">Add to your website</h2><p>Pick the photos visitors can see. Everything else stays with ' + (c ? esc(c.first) : 'the homeowner') + '.</p><ul class="lib pk">' + L.map(function (x) { return '<li><button type="button" data-g="' + x.id + '" aria-pressed="false">' + _.img(x.id, { thumb: 1, sizes: '180px', alt: x.cap || 'Photo' }) + '<span>' + esc(x.cap || (STG.filter(function (s) { return s[0] === x.stage; })[0] || ['', ''])[1]) + '</span></button></li>'; }).join('') + '</ul>' +
    f('Title on the website', '<input id="pt" maxlength="80" value="' + esc(fix(w.title)) + '">') + f('Short description', '<input id="ps" maxlength="140" value="' + esc(fix(w.short)) + '">') + f('Full description', '<textarea id="pd" rows="5">' + esc(fix(w.desc)) + '</textarea>', named(w.desc + w.short + w.title) ? 'We took the customer\u2019s name out. The homeowner still sees the original.' : 'Leave out names and street addresses.') + '<p class="err" id="pe" role="alert" hidden></p><div class="row end">' + b('close', 'Cancel') + '<button type="button" class="btn blue" data-go disabled>Pick photos first</button></div>', 'wide');
  var got = [], go = $('[data-go]', dlg);
  $('.pk', dlg).onclick = function (e) { var t = e.target.closest('[data-g]'); if (!t) return; var k = got.indexOf(t.dataset.g); k > -1 ? got.splice(k, 1) : got.push(t.dataset.g); t.setAttribute('aria-pressed', k < 0); go.disabled = !got.length; go.textContent = got.length ? 'Publish With ' + _.pics(got.length) : 'Pick photos first'; };
  go.onclick = function () {
    var t = $('#pt').value.trim(), s = $('#ps').value.trim(), d = $('#pd').value.trim(), e = $('#pe'), msg = !t ? 'Give it a title.' : named(t + ' ' + s + ' ' + d) ? 'The customer\u2019s name is still in there. Take it out before publishing.' : '';
    e.textContent = msg; e.hidden = !msg; if (msg) return;
    var w = G.edit(p); if (d !== w.desc) a.desc = a.desc || w.desc; if (s !== w.short) a.short = a.short || w.short; if (t !== w.title) a.title = a.title || w.title; w.title = t; w.short = s; w.desc = d;
    w.photos = L.filter(function (x) { return got.indexOf(x.id) > -1; }).map(function (x) { return { id: x.id, stage: x.stage, cap: x.cap, n: x.n }; }); a.photos = a.photos.filter(function (x) { return got.indexOf(x.id) < 0; });
    w.cover = got.indexOf(a.cover) > -1 ? a.cover : (w.photos.filter(function (x) { return x.stage === 'after'; })[0] || w.photos[0]).id;
    var m = a.cmps.filter(function (x) { return got.indexOf(x.before) > -1 && got.indexOf(x.after) > -1; })[0]; w.ba = m ? { before: m.before, after: m.after } : null; w.opt.ba = !!m; w.opt.portfolio = true;
    p.slug = E.slugify(t, p.id); dlg.close(); setTimeout(function () { if (G.publish(p)) G.live(p); }, 0);
  };
}
function offSite(p, status, msg) { G.unlink(p.id); toPrivate(p); p.status = status; p.updatedAt = Date.now(); save(); draw(true); toast(msg); }

/* ---------- send to client ---------- */
var okMail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
var link = function () { return new URL('client-login.html', location.href).href; };
function sendDlg(p) {
  var a = acc(p), c = a && cust(a.customer);
  if (!W(p).title.trim()) { toast('Give the project a title first.'); return G.go('#project/' + p.id + '/1'); }
  if (!everyPhoto(p).length) { toast('Add at least one photo first.'); return G.go('#project/' + p.id + '/2'); }
  modal('<h2 id="dlg-t">Send to client</h2><p>They get a link to ' + esc(title(p)) + ' with every photo, comparison and document in it.' + (p.status === 'published' ? '' : ' It does not go on your website.') + '</p><form data-send data-id="' + p.id + '">' + f('Client\u2019s email', '<input id="se" type="email" list="sel" value="' + esc(c ? c.email : '') + '" autocomplete="off">') + '<datalist id="sel">' + E.C.customers.map(function (x) { return '<option value="' + esc(x.email) + '">' + esc(full(x)) + '</option>'; }).join('') + '</datalist>' + (c ? '' : '<div data-new><div class="duo">' + f('First name', '<input id="sf">') + f('Last name', '<input id="sl">') + '</div></div>') + '<p class="err" id="ser" role="alert" hidden></p><div class="row end">' + b('close', 'Cancel') + '<button class="btn blue" type="submit">Send to Client</button></div></form>');
  var hit = function () { var v = $('#se').value.trim().toLowerCase(), x = E.C.customers.filter(function (y) { return y.email.toLowerCase() === v; })[0], n = $('[data-new]', dlg); if (n) n.hidden = !!x; return x; };
  $('#se').oninput = hit; hit(); $('#se').focus();
}
function sendNow(p) {
  var v = $('#se').value.trim(), a = acc(p), c = a && cust(a.customer), e = $('#ser'), no = function (m) { e.textContent = m; e.hidden = false; };
  if (!okMail(v)) return no('Enter an email address, like name@example.com.');
  var hit = E.C.customers.filter(function (y) { return y.email.toLowerCase() === v.toLowerCase(); })[0];
  if (c && hit && hit !== c) return no('That address belongs to ' + full(hit) + '. Change the assigned customer first.');
  if (!c) { c = hit; if (!c) { var fn = $('#sf').value.trim(), ln = $('#sl').value.trim(); if (!fn || !ln) return no('Add their first and last name.'); c = newCust({ first: fn, last: ln, email: v, city: W(p).city || '', state: W(p).state || 'AL' }); } } else c.email = v;
  assign(p, c.id); a = acc(p); a.portal = true; c.portal = true; a.sent = Date.now(); a.to = v; save();
  var nD = docsOf(c.id).filter(function (d) { return d.pid === p.id; }).length, bits = [_.pics(X.n(p)), a.cmps.length ? (a.cmps.length === 1 ? 'a before and after' : a.cmps.length + ' before and afters') : '', nD ? nD + (nD === 1 ? ' document' : ' documents') : ''].filter(Boolean);
  modal('<h2 id="dlg-t">Ready for ' + esc(c.first) + '</h2><p>The project is in their portal now. This is the email they would get.</p><div class="mail"><div><p><b>To:</b> ' + esc(v) + '<br><b>Subject:</b> Your ' + esc(title(p)) + ' photos are ready</p><p>Hi ' + esc(c.first) + ',</p><p>Your finished project is ready to look through: ' + esc(bits.join(', ')) + '. You can save favorites and download everything.</p><p><span class="btn blue">View Your Project</span></p><p>First time here? The link lets you choose a password.</p><p>' + esc(E.doc.content.live.company.name) + '<br>' + esc(E.doc.content.live.company.phone) + '</p></div><small>Simulated. No email was sent.</small></div><div class="row end">' + b('close', 'Done') + '<a class="btn blue" href="' + asUrl(c.id, p.id) + '" target="_blank">View as Client</a></div>');
  dlg.addEventListener('close', function () { draw(true); }, { once: true });
}

/* ---------- clients ---------- */
function newCust(o) { var c = Object.assign({ id: E.uid('u'), first: '', last: '', city: '', state: 'AL', phone: '', email: '', contact: 'Phone call', portal: true }, o); E.C.customers.push(c); E.saveClients(); return c; }
var state = function (c) { return '<span class="chip ' + (c.portal ? 'green">Portal on' : 'gray">Portal off') + '</span>'; }, place = function (c) { return [c.city, c.state].filter(Boolean).join(', '); };
var cnt = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
R.clients = function () {
  return G.top('Clients', b('addc', 'Add Customer', 'blue big')) + '<p class="intro">Each customer gets a private page with their own finished projects. Nobody else can see it.</p><p class="note">The four customers here are made up for this demo.</p><ul class="cl">' + E.C.customers.map(function (c) {
    var J = jobsOf(c.id), n = J.reduce(function (s, p) { return s + X.n(p); }, 0);
    return '<li><a class="cl-t" href="#client/' + c.id + '" tabindex="-1" aria-hidden="true">' + (J.length ? J.slice(0, 3).map(function (p) { return '<span class="th">' + G.pimg(p, '120px') + '</span>'; }).join('') : '<span class="th"><span class="nop">No projects yet</span></span>') + '</a><div><h2><a href="#client/' + c.id + '">' + esc(full(c)) + '</a>' + (c.sample ? ' <em>Sample</em>' : '') + '</h2><p>' + esc(place(c)) + '</p><p>' + cnt(J.length, 'project') + ', ' + cnt(n, 'photo') + ', ' + cnt(docsOf(c.id).length, 'document') + '</p>' + state(c) + '</div><div class="row"><a class="btn" href="#client/' + c.id + '">Manage</a><a class="btn blue" href="' + asUrl(c.id) + '" target="_blank" aria-label="View as Client: ' + esc(full(c)) + '">View as Client</a></div></li>';
  }).join('') + '</ul>';
};
var CONT = ['Phone call', 'Text message', 'Email'];
R.client = function (id) {
  var c = cust(id); if (!c) return G.top('That customer is gone', '<a class="btn blue" href="#clients">Back to Clients</a>'); var J = jobsOf(id), K = docsOf(id), inp = function (k, t) { return '<input data-cu="' + k + '" type="' + (t || 'text') + '" value="' + esc(c[k]) + '">'; };
  var free = E.doc.projects.filter(function (p) { var a = acc(p); return p.status !== 'archived' && (!a || !a.customer) && W(p).title; });
  return G.top(esc(full(c)), '<a class="btn blue big" href="' + asUrl(id) + '" target="_blank">View as Client</a>', ['#clients', 'Clients']) + '<div class="cd"><div>' +
    '<section>' + sw('data-cportal', c.portal, 'Portal access', c.portal ? esc(c.first) + ' can sign in and see their projects' : 'Turned off. They cannot see anything') + '</section>' +
    '<section><div class="sh"><h2>Projects</h2></div>' + (J.length ? '<ul class="lines">' + J.map(function (p) { var a = acc(p); return '<li class="cj"><a class="ln" href="#project/' + p.id + '/2"><span class="th">' + G.pimg(p, '64px') + '</span><span><b>' + esc(title(p)) + '</b><small>' + _.pics(X.n(p)) + (a.sent ? ', sent ' + G.when(a.sent) : '') + '</small></span></a><span class="cj-c">' + (a.portal ? '' : '<span class="chip amber">Hidden</span>') + (p.status === 'published' ? '<span class="chip green">On website</span>' : '') + '</span><a class="btn sm" href="#project/' + p.id + '/2" aria-label="Upload photos to ' + esc(title(p)) + '">Add Photos</a><a class="btn sm" href="#project/' + p.id + '/3" aria-label="Client access for ' + esc(title(p)) + '">Access</a></li>'; }).join('') + '</ul>' : '<p class="none">No projects yet. Add one, or assign one you already have.</p>') +
    '<div class="row">' + b('caddp', 'Add Private Project', 'blue', ' data-id="' + id + '"') + '</div><div class="asg">' + f('Assign an existing project', '<select id="asg"><option value="">Choose a project</option>' + free.map(function (p) { return '<option value="' + p.id + '">' + esc(title(p)) + (p.status === 'draft' ? ' (draft)' : '') + '</option>'; }).join('') + '</select>') + b('casg', 'Assign', '', ' data-id="' + id + '"') + '</div></section>' +
    '<section><div class="sh"><h2>Documents</h2></div>' + (K.length ? '<ul class="lines">' + K.map(function (d) { return '<li class="cdoc"><span><b>' + esc(d.name) + '</b>' + (d.sample ? '<small>Sample document</small>' : '') + '</span><select data-dpid="' + d.id + '" aria-label="Project for ' + esc(d.name) + '"><option value="">All projects</option>' + J.map(function (p) { return '<option value="' + p.id + '"' + (d.pid === p.id ? ' selected' : '') + '>' + esc(title(p)) + '</option>'; }).join('') + '</select>' + b('dopen', 'Open', 'sm', ' data-id="' + d.id + '" aria-label="Open ' + esc(d.name) + '"') + b('drm', 'Remove', 'sm redt', ' data-id="' + d.id + '" aria-label="Remove ' + esc(d.name) + '"') + '</li>'; }).join('') + '</ul>' : '<p class="none">Care guides, paint colors and material lists go here.</p>') + '<label class="btn"><input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple data-cdoc="' + id + '">Upload Documents</label> <small>PDF or photo, up to 10 MB each.</small></section>' +
    '<section><h2>Contact details</h2><div class="duo">' + f('First names', inp('first')) + f('Last name', inp('last')) + '</div><div class="duo">' + f('Phone', inp('phone', 'tel')) + f('Email', inp('email', 'email')) + '</div><div class="two">' + f('City', inp('city')) + f('State', '<select data-cu="state">' + ['AL', 'GA'].map(function (s) { return '<option' + (c.state === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>') + '</div>' + f('Best way to reach them', '<select data-cu="contact">' + CONT.map(function (s) { return '<option' + (c.contact === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>') + '</section></div>' +
    '<section class="cd-p"><h2>Their dashboard</h2>' + G.frame(asUrl(id), 'What ' + esc(c.first) + ' sees') + '</section></div>';
};

/* ---------- consultation requests from the portal ---------- */
var likeP = function (r) { return r.like && proj(r.like); }, refImg = function (x) { var p = proj(x.pid), i = x.photo || (p && (W(p).cover || (W(p).photos[0] || {}).id)); return i && E.photo(i) ? _.img(i, { thumb: 1, sizes: '110px', alt: '' }) : ''; };
X.req = function (r) {
  var c = r.client && cust(r.client), l = likeP(r), n = (r.refs || []).length;
  return (c ? '<p class="fromc"><a class="btn sm" href="#client/' + c.id + '">Client record: ' + esc(full(c)) + '</a></p>' : '') + (l ? '<a class="liked" href="#project/' + l.id + '/2"><span class="th">' + G.pimg(l, '90px') + '</span><span><small>Wants something like their own</small><b>' + esc(title(l)) + '</b></span></a>' : '') +
    (n ? '<h3>Saved ideas they sent</h3><ul class="refs">' + r.refs.map(function (x) { var p = proj(x.pid), u = p && p.status === 'published' ? G.pubUrl(p) : ''; return '<li><span class="th">' + refImg(x) + '</span><div><b>' + esc(x.name) + '</b>' + (p ? '<small>From ' + (u ? '<a href="' + esc(u) + '" target="_blank">' + esc(title(p)) + '</a>' : esc(title(p))) + '</small>' : '') + (x.note ? '<p>' + esc(x.note) + '</p>' : '') + '</div></li>'; }).join('') + '</ul>' : '');
};
X.reqMail = function (r) { var c = r.client && cust(r.client), l = likeP(r); return (c ? '<p>Current client: ' + esc(full(c)) + '</p>' : '') + (l ? '<p>Like their own: ' + esc(title(l)) + '</p>' : '') + ((r.refs || []).length ? '<p>Saved ideas:<br>' + r.refs.map(function (x) { return esc(x.name) + (x.note ? ' (' + esc(x.note) + ')' : ''); }).join('<br>') + '</p>' : ''); };

/* ---------- actions ---------- */
var of = function (t) { return proj(t.dataset.id) || G.cur(); }, was = { publish: A.publish, wpublish: A.wpublish, unpublish: A.unpublish, archive: A.archive, restore: A.restore, del: A.del };
Object.assign(A, {
  publish: function (t) { var p = of(t); if (!E.isPrivate(p)) return was.publish(t); dlg.close(); setTimeout(function () { pubPick(p); }, 0); },
  wpublish: function (t) { var p = G.cur(); E.isPrivate(p) ? pubPick(p) : was.wpublish(t); },
  topub: function (t) { var p = of(t); if (dlg.open) dlg.close(); setTimeout(function () { pubPick(p); }, 0); },
  unpublish: function (t) { var p = of(t); if (!acc(p)) return was.unpublish(t); if (dlg.open) dlg.close(); offSite(p, 'draft', 'Off the website. The homeowner still has it.'); },
  archive: function (t) { var p = of(t); if (!acc(p)) return was.archive(t); dlg.close(); offSite(p, 'archived', 'Archived. The homeowner cannot see it either.'); },
  restore: function (t) { var p = of(t); if (!acc(p)) return was.restore(t); dlg.close(); p.status = 'draft'; save(); G.go('#projects/customer'); toast('Restored for the homeowner only'); },
  del: function (t) {
    var p = of(t), a = acc(p); if (!a) return was.del(t); dlg.close();
    setTimeout(function () { ask('Delete ' + esc(title(p)) + '?', (p.status === 'published' ? '<b>It is on your website right now.</b> ' : '') + 'The homeowner loses it too, and its ' + _.pics(a.photos.length) + ' kept for them only will be gone for good.', 'Delete Project', true).then(function (y) { if (!y) return; var ids = a.photos.map(function (x) { return x.id; }); G.unlink(p.id); delete E.C.access[p.id]; E.doc.projects = E.doc.projects.filter(function (x) { return x !== p; }); E.C.docs.forEach(function (d) { if (d.pid === p.id) d.pid = ''; }); ids.forEach(rmPhoto); save(); G.go('#projects'); toast('Project deleted'); }); }, 0);
  },
  xcover: function (t) { var p = G.cur(); acc(p).cover = t.dataset.id; G.keep(p); draw(true); toast('Cover photo changed'); },
  xrm: function (t) { var p = G.cur(), i = t.dataset.id; ask('Delete this photo?', 'It leaves the homeowner\u2019s portal right away. This cannot be undone.', 'Delete Photo', true).then(function (y) { if (!y) return; X.drop(p, [i]); rmPhoto(i); G.keep(p); draw(true); toast('Photo deleted'); }); },
  show1: function (t) { var p = G.cur(), a = acc(p), x = a.photos.filter(function (y) { return y.id === t.dataset.id; })[0], w = G.edit(p); w.photos.push({ id: x.id, stage: x.stage, cap: x.cap, n: x.n }); a.photos = a.photos.filter(function (y) { return y !== x; }); G.keep(p); draw(true); toast('Moved to public. Publish your changes to show it on the website.'); },
  hide1: function (t) { var p = G.cur(), w = G.edit(p), i = +t.dataset.i; if (w.photos.length < 2) return toast('The website needs at least one public photo. Take the project off the website instead.'); var x = w.photos.splice(i, 1)[0], a = acc(p); if (w.cover === x.id) w.cover = w.photos[0].id; if (w.ba && (w.ba.before === x.id || w.ba.after === x.id)) { w.ba = null; w.opt.ba = false; } if (!a.photos.some(function (y) { return y.id === x.id; })) a.photos.push(Object.assign({ n: 0 }, x)); G.keep(p); draw(true); toast('Homeowner only. Publish your changes to take it off the website.'); },
  xcadd: function () { var p = G.cur(), L = everyPhoto(p), pick = function (s, no) { return (s.map(function (k) { return L.filter(function (x) { return x.stage === k && x.id !== no; })[0]; }).filter(Boolean)[0] || L.filter(function (x) { return x.id !== no; })[0]).id; }, bf = pick(['before', 'during']); acc(p).cmps.push({ id: E.uid('x'), title: '', text: '', before: bf, after: pick(['after', 'detail'], bf) }); G.keep(p); draw(true); toast('Comparison added'); },
  xcrm: function (t) { var p = G.cur(); acc(p).cmps.splice(+t.dataset.i, 1); G.keep(p); draw(true); },
  xcp: function (t) { var p = G.cur(), c = acc(p).cmps[+t.dataset.i], o = t.dataset.k === 'before' ? 'after' : 'before'; if (c[o] === t.dataset.id) return toast('Pick two different photos.'); c[t.dataset.k] = t.dataset.id; G.keep(p); draw(true); },
  sendc: function (t) { var p = of(t); if (dlg.open) dlg.close(); if (!proj(p.id)) G.keep(p); setTimeout(function () { sendDlg(p); }, 0); },
  addc: function () { modal('<h2 id="dlg-t">Add a customer</h2><form data-addc><div class="duo">' + f('First names', '<input name="first">') + f('Last name', '<input name="last">') + '</div>' + f('Email', '<input name="email" type="email">', 'This is how they will sign in.') + f('Phone', '<input name="phone" type="tel">') + '<div class="two">' + f('City', '<input name="city">') + f('State', '<select name="state"><option>AL</option><option>GA</option></select>') + '</div>' + f('Best way to reach them', '<select name="contact">' + CONT.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select>') + '<p class="err" id="ace" role="alert" hidden></p><p class="note">Demo: this makes a record in this browser only. No account is created and no email is sent.</p><div class="row end">' + b('close', 'Cancel') + '<button class="btn blue" type="submit">Add Customer</button></div></form>'); },
  caddp: function (t) { var n = G.blank(), c = cust(t.dataset.id); n.draft.city = c.city; n.draft.state = c.state; E.doc.projects.unshift(n); n.slug = E.slugify('project', n.id); assign(n, c.id); G.go('#project/' + n.id + '/1'); toast('New project for ' + c.first); },
  casg: function (t) { var v = $('#asg').value; if (!v) return toast('Choose a project first.'); var p = proj(v); assign(p, t.dataset.id); draw(true); toast(title(p) + ' is in their portal'); },
  dopen: function (t) { var d = E.C.docs.filter(function (x) { return x.id === t.dataset.id; })[0], w = window.open(d.file ? 'docs/' + d.file + '.pdf' : 'about:blank', '_blank'); if (!d.file) E.blobs.url(d.blob).then(function (u) { if (u && w) w.location = u; else toast('That file could not be opened.'); }); },
  drm: function (t) { var d = E.C.docs.filter(function (x) { return x.id === t.dataset.id; })[0]; ask('Remove ' + esc(d.name) + '?', 'The customer will not see it any more.', 'Remove Document', true).then(function (y) { if (!y) return; E.C.docs = E.C.docs.filter(function (x) { return x !== d; }); if (d.blob) E.blobs.del(d.blob); E.saveClients(); draw(true); toast('Document removed'); }); }
});
function rmPhoto(i) { if (E.doc.photos[i] && E.doc.photos[i].idb && !E.usedIn(i).length && !E.sitePhotoUse(i).length) G.kill(i); }
var find = function (id) { var p = G.cur(); return acc(p).photos.filter(function (x) { return x.id === id; })[0]; };
document.addEventListener('input', function (e) {
  var t = e.target, d = t.dataset;
  if (d.xcap) { find(d.xcap).cap = t.value; G.keep(G.cur()); } else if (d.xc) { acc(G.cur()).cmps[+d.i][d.xc] = t.value; G.keep(G.cur()); }
});
document.addEventListener('change', function (e) {
  var t = e.target, d = t.dataset, p;
  if (d.xstage) { find(d.xstage).stage = t.value; G.keep(G.cur()); }
  else if (d.vis != null) ui.vis = t.value;
  else if (d.xcust != null) { p = G.cur(); assign(p, t.value); draw(true); toast(t.value ? 'Assigned to ' + full(cust(t.value)) : 'No customer. It stays private.'); }
  else if (d.xportal != null) { p = G.cur(); acc(p).portal = t.checked; G.keep(p); draw(true); toast(t.checked ? 'Showing in their portal' : 'Hidden from their portal'); }
  else if (d.xpub != null) { p = G.cur(); if (t.checked) { t.checked = false; pubPick(p); } else ask('Take it off your website?', 'The homeowner keeps every photo. Visitors will not see it any more.', 'Take It Off').then(function (y) { y ? offSite(p, 'draft', 'Off the website. The homeowner still has it.') : draw(true); }); }
  else if (d.xdone != null) { p = G.cur(); acc(p).done = t.value; G.keep(p); }
  else if (d.cportal != null) { var c = cust(location.hash.split('/')[1]); c.portal = t.checked; E.saveClients(); draw(true); toast(t.checked ? 'Portal access is on' : 'Portal access is off'); }
  else if (d.cu) { var u = cust(location.hash.split('/')[1]), v = t.value.trim(); if (/first|last/.test(d.cu) && !v) { t.value = u[d.cu]; return toast('A name is needed.'); } if (d.cu === 'email' && (!okMail(v) || E.C.customers.some(function (x) { return x !== u && x.email.toLowerCase() === v.toLowerCase(); }))) { toast(okMail(v) ? 'Another customer already uses that address.' : 'That email address does not look right.'); t.value = u.email; return; } u[d.cu] = v; E.saveClients(); if (/first|last/.test(d.cu)) draw(true); toast('Saved'); }
  else if (d.dpid) { E.C.docs.filter(function (x) { return x.id === d.dpid; })[0].pid = t.value; E.saveClients(); toast('Saved'); }
  else if (d.cdoc) {
    var fs = [].slice.call(t.files), bad = 0, n = 0; t.value = '';
    fs.reduce(function (q, x) { return q.then(function () { if (!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(x.type) || x.size > 1e7) { bad++; return; } var k = E.uid('d'); return x.arrayBuffer().then(function (a) { return E.blobs.put(k, a, x.type); }).then(function () { E.C.docs.push({ id: k, customer: d.cdoc, pid: '', name: x.name, type: x.type, blob: k, at: Date.now() }); n++; }, function () { bad++; }); }); }, Promise.resolve()).then(function () { E.saveClients(); draw(true); toast((n ? (n === 1 ? 'Document added' : n + ' documents added') : '') + (n && bad ? '. ' : '') + (bad ? bad + ' could not be added. Use a PDF or photo under 10 MB.' : '')); });
  }
});
document.addEventListener('submit', function (e) {
  var t = e.target; if (t.dataset.send != null) return sendNow(proj(t.dataset.id));
  if (t.dataset.addc == null) return; var x = t.elements, v = function (k) { return x[k].value.trim(); }, m = !v('first') || !v('last') ? 'Add their first and last name.' : !okMail(v('email')) ? 'Enter an email address, like name@example.com.' : E.C.customers.some(function (c) { return c.email.toLowerCase() === v('email').toLowerCase(); }) ? 'A customer with that address is already here.' : '';
  if (m) { $('#ace').textContent = m; $('#ace').hidden = false; return; }
  var c = newCust({ first: v('first'), last: v('last'), email: v('email'), phone: v('phone'), city: v('city'), state: v('state'), contact: v('contact') }); dlg.close(); G.go('#client/' + c.id); toast(full(c) + ' added');
});
draw();
})();
