/* Big Game Management: core (routing, draft editing, undo, publish, preview, overview). */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, e = BG.esc, $ = U.$, $$ = U.$$;
  var ADM = window.ADM = { sections: {}, route: 'overview', undo: [] };
  var LIB = ADM.LIB = [['fishfry', 'Whole fried fish'], ['fishfry2', 'Fish, peas ’n rice, mac'], ['ribs', 'Ribs'], ['bbq', 'BBQ chicken'], ['tacos', 'Fish tacos'], ['tacos2', 'Tacos on the rail'], ['pizza', 'Pizza'], ['pizza2', 'Serving pizza'], ['lobster', 'Lobster tail'], ['lobster2', 'Lobster dinner'], ['conchsalad', 'Conch salad'], ['fritters', 'Conch fritters'], ['fishrice', 'Fish and rice'], ['combo', 'Seafood combo'], ['salad', 'Salad'], ['wings', 'Wings'], ['spread', 'Fritter spread'], ['quesadilla', 'Quesadilla'], ['sunset', 'Marina sunset'], ['sunset2', 'Sunset at the dock'], ['dusk', 'Dusk at the docks'], ['hero', 'Sportfisher at sunset'], ['sf-deck', 'Dining room'], ['sf-room', 'Bar and tables'], ['sf-ext', 'Restaurant from the water'], ['waterfront', 'Waterfront'], ['bartender', 'At the bar'], ['server', 'Island cocktails'], ['frozen', 'Frozen cocktail'], ['colada', 'Piña colada'], ['pool', 'Pool from above'], ['band', 'Live music']];

  /* ---------- paths ---------- */
  ADM.getP = function (o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); };
  ADM.setP = function (o, path, v) { var ks = path.split('.'), last = ks.pop(), t = ks.reduce(function (a, k) { if (a[k] == null) a[k] = {}; return a[k]; }, o); t[last] = v; };
  ADM.draft = function () { return BG.content('draft'); };
  ADM.live = function () { return BG.content('live'); };

  /* ---------- editing with undo ---------- */
  var lastSnap = 0;
  ADM.snap = function (force) { var now = Date.now(); if (!force && now - lastSnap < 900) return; lastSnap = now; ADM.undo.push(JSON.stringify(ADM.draft())); if (ADM.undo.length > 40) ADM.undo.shift(); };
  ADM.edit = function (fn, o) {
    o = o || {}; ADM.snap(o.force !== false && !o.typing);
    var ok = BG.edit(fn); if (!ok) U.toast('This browser is out of demo storage. Try a smaller photo or reset the demo.');
    state(); if (o.note) U.toast(o.note); if (o.render) ADM.render(); if (ADM.onEdit) ADM.onEdit();
  };
  ADM.doUndo = function () { var s = ADM.undo.pop(); if (!s) return; BG.setDraft(JSON.parse(s)); state(); ADM.render(); U.toast('Undone'); };

  /* ---------- form helpers ---------- */
  ADM.field = function (label, path, o) {
    o = o || {}; var c = ADM.draft(), v = ADM.getP(c, path), id = 'f-' + path.replace(/[^a-z0-9]/gi, '-'), kind = o.kind || 'text', inp;
    if (v == null) v = '';
    var common = ' id="' + id + '" data-path="' + path + '" data-kind="' + kind + '"' + (o.attr || '');
    if (kind === 'textarea') inp = '<textarea rows="' + (o.rows || 4) + '"' + common + '>' + e(v) + '</textarea>';
    else if (kind === 'lines') inp = '<textarea rows="' + (o.rows || 3) + '"' + common + '>' + e((v || []).join('\n')) + '</textarea>';
    else if (kind === 'select') inp = '<select' + common + '>' + o.options.map(function (op) { return '<option value="' + e(op[0]) + '"' + (String(v) === String(op[0]) ? ' selected' : '') + '>' + e(op[1]) + '</option>'; }).join('') + '</select>';
    else if (kind === 'time') inp = '<input type="time"' + common + ' value="' + e(v === '24:00' ? '23:59' : v) + '">';
    else if (kind === 'num') inp = '<input type="number" step="0.01" min="0" inputmode="decimal"' + common + ' value="' + e(v) + '">';
    else if (kind === 'date') inp = '<input type="date"' + common + ' value="' + e(v) + '">';
    else inp = '<input type="text"' + common + ' value="' + e(v) + '"' + (o.ph ? ' placeholder="' + e(o.ph) + '"' : '') + '>';
    return '<label class="fld' + (o.cls ? ' ' + o.cls : '') + '" for="' + id + '"><span>' + e(label) + (o.hint ? '<small>' + e(o.hint) + '</small>' : '') + '</span>' + inp + '</label>';
  };
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t.getAttribute || !t.getAttribute('data-path')) return;
    var path = t.getAttribute('data-path'), kind = t.getAttribute('data-kind'), v = t.value;
    if (kind === 'lines') v = v.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    if (kind === 'num') v = v === '' ? '' : +v;
    if (kind === 'bool') v = t.checked;
    ADM.edit(function (d) { ADM.setP(d, path, v); }, { typing: true });
    if (t.hasAttribute('data-rerender')) ADM.render();
  });
  ADM.confirm = function (title, text, ok, cb, danger) {
    var d = U.dialog('<div class="dlg-body"><h2>' + e(title) + '</h2><p>' + e(text) + '</p><div class="share-grid"><button class="btn ' + (danger ? 'btn-coral' : 'btn-navy') + '" type="button" data-ok>' + e(ok) + '</button><button class="btn" type="button" data-close>Cancel</button></div></div>', { label: title });
    d.el.addEventListener('click', function (ev) { if (ev.target.closest('[data-ok]')) { d.close(); cb(); } });
  };
  ADM.pickPhoto = function (cur, cb, title) {
    var d = U.dialog('<div class="dlg-body"><span class="kicker">The club’s own photography</span><h2>' + e(title || 'Choose a photo') + '</h2><div class="lib">' + LIB.map(function (p) { return '<button type="button" class="lib-i' + (cur === p[0] ? ' on' : '') + '" data-lib="' + p[0] + '"><img src="img/' + p[0] + '-s.webp" alt="" loading="lazy"><span>' + e(p[1]) + '</span></button>'; }).join('') + '</div>' +
      '<label class="lib-up">' + A.icon('photo') + '<span><b>Upload a photo from this device</b><small>It is resized and kept in this browser for the demo. In production it uploads to the website.</small></span><input type="file" accept="image/*" data-upload class="sr"></label></div>', { label: 'Choose a photo', cls: 'dlg-wide' });
    d.el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-lib]'); if (b) { d.close(); cb(b.getAttribute('data-lib')); } });
    $('[data-upload]', d.el).addEventListener('change', function (ev) {
      var f = ev.target.files && ev.target.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 900 / im.naturalWidth), cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); d.close(); cb(cv.toDataURL('image/jpeg', .720)); }; im.src = r.result; };
      r.readAsDataURL(f);
    });
    return d;
  };
  ADM.thumb = function (v) { return '<img src="' + e(BG.img(v, true)) + '" alt="">'; };
  ADM.frameSrc = function (path, q, draft) { var parts = String(path).split('#'); return parts[0] + '?frame=1' + (draft ? '&preview=1' : '') + (q ? '&' + q : '') + (parts[1] ? '&at=' + parts[1] : ''); };
  ADM.phone = function (src, cls) { return '<div class="phone ' + (cls || '') + '"><div class="phone-in"><iframe title="Phone preview" src="' + e(src) + '" loading="lazy"></iframe></div></div>'; };
  ADM.uid = function (p) { return (p || 'x') + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); };

  /* ---------- top bar ---------- */
  function state() {
    var ch = BG.changes(), s = BG.state(), el = $('[data-state]'), pub = $('[data-publish]');
    if (el) el.innerHTML = ch.length ? '<i class="dot soon"></i><span><b>' + ch.length + ' unpublished ' + (ch.length === 1 ? 'change' : 'changes') + '</b><small>' + e(ch.slice(0, 2).join(', ')) + (ch.length > 2 ? '…' : '') + '</small></span>' : '<i class="dot open"></i><span><b>Everything is published</b><small>' + (s.publishedAt ? 'Last published ' + new Date(s.publishedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Showing the starting demo content') + '</small></span>';
    $$('[data-publish]').forEach(function (bn) { bn.disabled = !ch.length; bn.classList.toggle('is-ready', !!ch.length); });
    $$('[data-undo]').forEach(function (u) { u.disabled = !ADM.undo.length; });
  }
  ADM.state = state;
  ADM.publish = function () {
    var ch = BG.changes(); if (!ch.length) { U.toast('Nothing new to publish'); return; }
    BG.publish('Published: ' + ch.join(', ')); ADM.undo = []; state(); U.toast('Published. The dining guide just updated everywhere it is open.'); if (ADM.onPublish) ADM.onPublish(); if (ADM.route === 'overview') ADM.render();
  };

  /* ---------- preview drawer ---------- */
  var pv = { which: 'draft', path: 'index.html', q: '' };
  ADM.preview = function (path, q, which) {
    pv.path = path || pv.path; pv.q = q == null ? pv.q : q; pv.which = which || 'draft';
    var dr = $('[data-drawer]'); dr.hidden = false; document.body.classList.add('has-drawer');
    var src = ADM.frameSrc(pv.path, pv.q, pv.which === 'draft');
    var fr = $('[data-pv-frame]'); if (fr.getAttribute('data-src') !== src) { fr.setAttribute('data-src', src); fr.src = src; }
    $$('[data-pv]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pv') === pv.which ? 'true' : 'false'); });
    $('[data-pv-note]').textContent = pv.which === 'draft' ? 'This is your draft. Guests cannot see it until you press Publish.' : 'This is what guests see right now.';
  };
  ADM.closePreview = function () { $('[data-drawer]').hidden = true; document.body.classList.remove('has-drawer'); };

  /* ---------- routing ---------- */
  ADM.render = function () {
    var sec = ADM.sections[ADM.route] || ADM.sections.overview, main = $('[data-main]');
    $('[data-top-title]').textContent = sec.title; $$('[data-nav]').forEach(function (a) { if (a.getAttribute('data-nav') === ADM.route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var y = window.scrollY; main.innerHTML = sec.render(); if (sec.after) sec.after(main); state(); window.scrollTo(0, y);
  };
  ADM.go = function (r, o) {
    if (r === 'demo') { ADM.route = 'weekly'; ADM.render(); if (ADM.startDemo) ADM.startDemo(); return; }
    if (!ADM.sections[r]) r = 'overview'; var changed = ADM.route !== r; ADM.route = r; ADM.render();
    if (changed) { window.scrollTo(0, 0); document.body.classList.remove('side-open'); }
    if (!o || !o.silent) { try { history.replaceState(null, '', '#' + r); } catch (er) { } }
  };

  /* ---------- overview ---------- */
  function hoursToday(v, now) { var ps = BG.periods(v, now.dow); return ps.length ? BG.fmtTime(ps[0].f) + ' to ' + BG.fmtTime(ps[ps.length - 1].t) : 'Closed today'; }
  ADM.upcoming = function (c, n) {
    var now = BG.now(), out = [];
    (c.events || []).forEach(function (ev) { if ((ev.end || ev.date) >= now.key) out.push({ date: ev.date, title: ev.title, sub: (D.eventTypes[ev.type] || '') + (ev.time ? ' · ' + ev.time : ''), draft: ev.status !== 'live', demo: ev.demo }); });
    (c.exceptions || []).forEach(function (x) { if (x.date >= now.key && x.type !== 'special') out.push({ date: x.date, title: (x.type === 'cancel' ? 'Not running: ' : 'Change: ') + c.week[D.byDow[BG.dow(x.date)]].name, sub: x.note || 'Temporary change' }); });
    for (var i = 0; i < 7; i++) { var k = BG.addDays(now.key, i); D.recurring.forEach(function (r) { if (r.dow === BG.dow(k)) out.push({ date: k, title: r.title, sub: r.where + ' · ' + r.time, rec: true }); }); }
    out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }); return out.slice(0, n || 6);
  };
  ADM.sections.overview = {
    title: 'Overview',
    render: function () {
      var c = ADM.draft(), live = ADM.live(), now = BG.now(), rec = BG.featureOn(c, now.key), f = rec.f, ch = BG.changes(), s = BG.state();
      var sold = Object.keys(c.soldOut || {}).filter(function (k) { return c.soldOut[k]; }).length, feat = Object.keys(c.featured || {}).filter(function (k) { return c.featured[k]; }).length;
      var drafts = (c.notices || []).filter(function (n) { return n.status !== 'live'; }), liveN = (c.notices || []).filter(function (n) { return n.status === 'live'; });
      var hr = now.h < 12 ? 'Good morning' : now.h < 17 ? 'Good afternoon' : 'Good evening';
      return '<section class="ov-hello"><div><p class="ov-date">' + e(BG.fmtDate(now.key)) + ' · ' + e(now.clock) + ' in Alice Town</p><h1>Welcome back, Stephen!</h1><p class="ov-sub">' + hr + '. Here is what guests are seeing right now, and everything you can change in a minute or two.</p></div>' +
        '<button class="ov-demo" type="button" data-start-demo>' + A.icon('play') + '<span><b>Change Tonight’s Special</b><small>See how it works in 60 seconds</small></span></button></section>' +
        '<div class="ov-grid">' +
        '<article class="card card-tonight th-' + e(f.theme || 'crab') + '"><header><span class="caps">Today’s dining feature</span><span class="badge">' + e(D.days[now.dow]) + '</span></header><div class="ct-body"><div class="ct-img">' + ADM.thumb(f.img) + '</div><div><h2>' + e(f.name) + '</h2><p class="ct-time">' + A.icon('clock') + e(BG.timeLabel(f)) + '</p><p class="ct-where">' + A.icon('pin') + e((c.venues[f.venue] || c.venues.seafood).name) + '</p>' + (f.price ? '<p class="ct-price">' + e(f.price) + '</p>' : '') + '</div></div><footer><a class="abtn abtn-solid" href="#weekly" data-edit-day="' + rec.dayId + '">' + A.icon('edit') + 'Edit tonight</a><button class="abtn" type="button" data-preview-go="index.html#tonight">' + A.icon('phoneFrame') + 'Preview</button></footer></article>' +
        '<article class="card"><header><span class="caps">Restaurant hours today</span><a class="card-link" href="#restaurants">Edit hours</a></header><ul class="ov-hours">' + Object.keys(c.venues).map(function (id) { var v = c.venues[id], st = BG.status(v, now); return '<li><span class="dot ' + st.tone + '"></span><span><b>' + e(v.short) + '</b><small>' + e(hoursToday(v, now)) + '</small></span><em>' + e(st.label) + '</em></li>'; }).join('') + '</ul></article>' +
        '<article class="card card-preview"><header><span class="caps">Preview website</span><span class="seg"><button type="button" data-ovpv="live" aria-pressed="true">Live</button><button type="button" data-ovpv="draft" aria-pressed="false">Draft</button></span></header>' + ADM.phone(ADM.frameSrc('index.html', '', false), 'phone-sm') + '<a class="card-link" href="index.html" target="bgc-public">Open the full guide in a new tab ' + A.icon('ext') + '</a></article>' +
        '<article class="card"><header><span class="caps">Coming up</span><a class="card-link" href="#events">Open calendar</a></header><ul class="ov-events">' + ADM.upcoming(c, 6).map(function (x) { return '<li><span class="ov-d"><i>' + e(BG.fmtDate(x.date, 'short').split(' ')[0]) + '</i><b>' + BG.parseKey(x.date).d + '</b></span><span><b>' + e(x.title) + '</b><small>' + e(x.sub) + '</small></span>' + (x.draft ? '<em class="tag tag-draft">Draft</em>' : x.rec ? '<em class="tag">Weekly</em>' : '') + '</li>'; }).join('') + '</ul></article>' +
        '<article class="card"><header><span class="caps">Menu changes</span><a class="card-link" href="#menus">Open menus</a></header><div class="ov-stats"><div><b>' + sold + '</b><span>sold out today</span></div><div><b>' + feat + '</b><span>featured by you</span></div><div><b>' + (c.schedule || []).length + '</b><span>scheduled price changes</span></div></div>' +
        (ch.length ? '<p class="ov-pending"><b>Waiting to be published:</b> ' + e(ch.join(', ')) + '</p>' : '<p class="ov-pending ok">' + A.icon('check') + 'Nothing waiting. The guide matches your latest changes.</p>') + '</article>' +
        '<article class="card"><header><span class="caps">Announcements</span><a class="card-link" href="#restaurants">Manage</a></header>' + (liveN.length ? '<ul class="ov-notices">' + liveN.map(function (n) { return '<li class="is-live">' + A.icon(n.kind === 'weather' ? 'wave' : 'bell') + '<span>' + e(n.text) + '<small>Showing on the guide</small></span><button type="button" class="abtn abtn-s" data-notice-off="' + n.id + '">Take down</button></li>'; }).join('') + '</ul>' : '') +
        (drafts.length ? '<ul class="ov-notices">' + drafts.map(function (n) { return '<li>' + A.icon(n.kind === 'weather' ? 'wave' : 'bell') + '<span>' + e(n.text) + '<small>Draft' + (n.demo ? ' · sample text' : '') + '</small></span><button type="button" class="abtn abtn-s" data-notice-on="' + n.id + '">Post it</button></li>'; }).join('') + '</ul>' : '<p class="ov-empty">No drafts waiting.</p>') + '</article>' +
        '<article class="card card-quick"><header><span class="caps">Quick actions</span></header><div class="quick">' +
        [['demo', 'play', 'Change tonight’s special', 'Guided, 60 seconds'], ['menus', 'fork', 'Mark a dish sold out', 'One tap, live in seconds'], ['restaurants', 'wave', 'Post a weather notice', 'A banner across the guide'], ['events', 'star', 'Add an event', 'Dinners, tournaments, music'], ['qr', 'qr', 'Print QR signs', 'Slips, rooms, tables, pool'], ['editor', 'edit', 'Edit homepage wording', 'Click the text and type']].map(function (q) { return '<a href="#' + q[0] + '">' + A.icon(q[1]) + '<span><b>' + q[2] + '</b><small>' + q[3] + '</small></span></a>'; }).join('') + '</div></article>' +
        '<article class="card"><header><span class="caps">Recent activity</span></header>' + (s.log.length ? '<ul class="ov-log">' + s.log.slice(0, 6).map(function (l) { return '<li><time>' + new Date(l.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '</time><span>' + e(l.msg) + '</span></li>'; }).join('') + '</ul>' : '<p class="ov-empty">Nothing published in this demo yet. Try the guided demo above.</p>') + '</article>' +
        '</div>';
    }
  };

  /* ---------- global clicks ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target, x;
    if (t.closest('[data-undo]')) return ADM.doUndo();
    if (t.closest('[data-publish]')) return ADM.publish();
    if (t.closest('[data-preview-x]')) return ADM.closePreview();
    if ((x = t.closest('[data-pv]'))) return ADM.preview(null, null, x.getAttribute('data-pv'));
    if (t.closest('[data-preview]')) return ADM.preview(ADM.previewTarget ? ADM.previewTarget() : 'index.html', ADM.previewQuery ? ADM.previewQuery() : '');
    if ((x = t.closest('[data-preview-go]'))) return ADM.preview(x.getAttribute('data-preview-go'), '');
    if (t.closest('[data-side-toggle]')) return document.body.classList.toggle('side-open');
    if (t.closest('[data-reset]')) return ADM.confirm('Reset the demo?', 'This puts every menu, hour, photo and wording back to the starting demo content on this device. Saved guest picks are not touched.', 'Reset demo', function () { BG.reset(); ADM.undo = []; ADM.render(); U.toast('Demo reset to the starting content'); }, true);
    if (t.closest('[data-start-demo]')) return ADM.go('demo');
    if ((x = t.closest('[data-edit-day]'))) { ADM.day = x.getAttribute('data-edit-day'); return; }
    if ((x = t.closest('[data-notice-on]'))) return ADM.edit(function (d) { d.notices.forEach(function (n) { if (n.id === x.getAttribute('data-notice-on')) n.status = 'live'; }); }, { render: true, note: 'Ready to post. Press Publish to put it on the guide.' });
    if ((x = t.closest('[data-notice-off]'))) return ADM.edit(function (d) { d.notices.forEach(function (n) { if (n.id === x.getAttribute('data-notice-off')) n.status = 'draft'; }); }, { render: true, note: 'Taken down. Press Publish to update the guide.' });
    if ((x = t.closest('[data-ovpv]'))) { var w = x.getAttribute('data-ovpv'), fr = $('.card-preview iframe'); $$('[data-ovpv]').forEach(function (b) { b.setAttribute('aria-pressed', b === x ? 'true' : 'false'); }); if (fr) fr.src = 'index.html?frame=1' + (w === 'draft' ? '&preview=1' : ''); return; }
  });
  window.addEventListener('hashchange', function () { var h = window.location.hash.replace('#', ''); if (h && h !== ADM.route) ADM.go(h, { silent: true }); });
  BG.on(function (type, local) { state(); if (!local && (type === 'publish')) ADM.render(); });

  window.BGPAGE = {
    init: function () { var h = window.location.hash.replace('#', '') || 'overview'; setTimeout(function () { ADM.go(h, { silent: true }); }, 0); },
    tick: function () { if (ADM.route === 'overview' && !document.querySelector('.dlg-back') && !ADM.touring) ADM.render(); }
  };
})();
