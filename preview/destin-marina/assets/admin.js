/* Harbor Desk: demonstration staff dashboard for the Destin Marina concept.
   All data lives in this browser's localStorage (see data.js). It is not a production database:
   there is no sign-in, no server and no sync between devices. */
(function () {
  'use strict';
  var d = document, esc = R.esc;
  var qs = function (s, c) { return (c || d).querySelector(s); };
  var qsa = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var view = qs('#view'), modal = qs('#modal'), toastEl = qs('#toast');
  var ui = { route: 'overview', baitFilter: 'all', sel: {}, storeCat: 'all', tab: 'home', inq: null, inqFilter: 'all', preview: false };

  var SECTIONS = [
    ['overview', 'Overview', 'grid'], ['quick', 'Quick update', 'bolt'], ['bait', 'Live bait', 'hook'], ['launch', 'Launch & parking', 'ramp'],
    ['store', 'Store', 'shirt'], ['content', 'Website content', 'doc'], ['inquiries', 'Customer inquiries', 'mail'], ['settings', 'Settings', 'gear']
  ];
  var XI = {
    grid: '<rect x="3" y="3" width="7.5" height="7.5"/><rect x="13.5" y="3" width="7.5" height="7.5"/><rect x="3" y="13.5" width="7.5" height="7.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
  };
  function ico(k) { return XI[k] ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + XI[k] + '</svg>' : R.ico(k); }
  function S() { return DM.load(); }
  function can(route) { var r = DM.ROLES[S().settings.role] || DM.ROLES.owner; return r.can.indexOf(route) >= 0; }

  /* ---------- small helpers ---------- */
  var toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function getPath(s, path) { var o = s; path.split('.').forEach(function (k) { if (o == null) return; o = Array.isArray(o) && isNaN(+k) ? byId(o, k) : o[k]; }); return o; }
  function setPath(s, path, v) {
    var ks = path.split('.'), o = s;
    for (var i = 0; i < ks.length - 1; i++) { o = Array.isArray(o) && isNaN(+ks[i]) ? byId(o, ks[i]) : o[ks[i]]; if (o == null) return; }
    o[ks[ks.length - 1]] = v;
  }
  function touch(s, path) {
    var now = Date.now(), ks = path.split('.');
    if (ks[0] === 'bait' && ks[1]) { var b = byId(s.bait, ks[1]); if (b) b.updatedAt = now; }
    if (ks[0] === 'status') s.status.updatedAt = now;
    if (ks[0] === 'hours') s.hours.updatedAt = now;
    if (ks[0] === 'rates') s.ratesUpdatedAt = now;
  }
  var quiet = false; /* true while a bound field saves, so the view is not rebuilt under the cursor */
  function commit(path, v, log, rerender) {
    quiet = !rerender;
    var ok = DM.update(function (s) { setPath(s, path, v); touch(s, path); }, log || '');
    quiet = false;
    toast(ok ? 'Saved' : 'Could not save. This browser\'s storage is full.');
  }
  function act(fn, log, msg) {
    var ok = DM.update(fn, log || '');
    toast(ok ? (msg || 'Saved') : 'Could not save. This browser\'s storage is full.');
  }
  function fld(label, path, o) {
    o = o || {};
    var v = o.value !== undefined ? o.value : getPath(S(), path); if (v === null || v === undefined) v = '';
    var common = ' data-bind="' + path + '" data-log="' + esc(o.log || '') + '"' + (o.kind ? ' data-kind="' + o.kind + '"' : '') + (o.rerender ? ' data-rerender="1"' : '');
    var input;
    if (o.type === 'area') input = '<textarea rows="' + (o.rows || 3) + '"' + common + '>' + esc(v) + '</textarea>';
    else if (o.type === 'select') input = '<select' + common + '>' + o.options.map(function (op) { return '<option value="' + esc(op[0]) + '"' + (String(op[0]) === String(v) ? ' selected' : '') + '>' + esc(op[1]) + '</option>'; }).join('') + '</select>';
    else input = '<input type="' + (o.type || 'text') + '" value="' + esc(v) + '"' + common + (o.attrs ? ' ' + o.attrs : '') + '>';
    return '<label class="fld' + (o.cls ? ' ' + o.cls : '') + '"><span>' + label + '</span>' + input + (o.hint ? '<small>' + o.hint + '</small>' : '') + '</label>';
  }
  function tog(label, path, o) {
    o = o || {};
    var v = !!getPath(S(), path);
    return '<label class="tog"><input type="checkbox" data-bind="' + path + '" data-kind="bool" data-log="' + esc(o.log || '') + '"' + (o.rerender ? ' data-rerender="1"' : '') + (v ? ' checked' : '') + '><span class="tog-ui" aria-hidden="true"></span><span class="tog-l">' + label + '</span></label>';
  }
  function btn(label, actName, o) {
    o = o || {};
    return '<button type="button" class="b ' + (o.cls || '') + '" data-act="' + actName + '"' + (o.id ? ' data-id="' + esc(o.id) + '"' : '') + (o.val !== undefined ? ' data-val="' + esc(o.val) + '"' : '') + (o.pressed !== undefined ? ' aria-pressed="' + o.pressed + '"' : '') + (o.label ? ' aria-label="' + esc(o.label) + '"' : '') + '>' + label + '</button>';
  }
  function head(title, sub, right) { return '<div class="vh"><div><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (right ? '<div class="vh-r">' + right + '</div>' : '') + '</div>'; }
  function resize(file, max, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.width, img.height)), c = d.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = function () { toast('That file is not an image we can read.'); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function pickImage(cb, max) {
    var i = d.createElement('input'); i.type = 'file'; i.accept = 'image/*';
    i.addEventListener('change', function () { if (i.files && i.files[0]) resize(i.files[0], max || 900, cb); });
    i.click();
  }

  /* ---------- views ---------- */
  var V = {};

  V.overview = function (s) {
    var c = R.baitCounts(s), L = R.effLaunch(s);
    var low = s.bait.filter(function (b) { return !b.hidden && (b.status === 'in' || b.status === 'limited') && b.qty <= b.low; });
    var out = s.bait.filter(function (b) { return !b.hidden && b.status === 'out'; });
    var newInq = s.inquiries.filter(function (q) { return q.status === 'new'; }).length;
    var anns = s.content.announcements.filter(function (a) { return !a.published || (a.start && a.start > R.dayKey(Date.now())); });
    return '<div class="ov">' +
      '<section class="ov-now"><h2>Right now</h2><div class="ov-now-grid">' +
        '<div class="st"><span class="st-k">Marina</span><div class="seg" role="group" aria-label="Marina status">' + ['open', 'limited', 'closed'].map(function (k) { return btn(DM.MARINA[k], 'marina-set', { val: k, pressed: s.status.marina === k, cls: 'seg-b seg-' + k }); }).join('') + '</div></div>' +
        '<div class="st"><span class="st-k">Boat launch</span><div class="seg" role="group" aria-label="Boat launch status">' + ['open', 'busy', 'closed'].map(function (k) { return btn({ open: 'Open', busy: 'Busy', closed: 'Closed' }[k], 'launch-set', { val: k, pressed: L === k, cls: 'seg-b seg-' + (k === 'busy' ? 'limited' : k), label: DM.LAUNCH[k] }); }).join('') + '</div>' + (s.status.closure.active ? '<p class="st-n">Closure notice is showing on the website.</p>' : '') + '</div>' +
      '</div><p class="muted">Last change to live status ' + R.timeTag(Math.max(s.status.updatedAt, R.lastBaitUpdate(s))) + '</p></section>' +
      '<section class="ov-nums" aria-label="Bait board at a glance">' +
        '<a href="#bait" data-filter="avail" class="num"><strong>' + (c.in + c.limited) + '</strong><span>bait types available</span></a>' +
        '<a href="#bait" data-filter="low" class="num num-warn"><strong>' + low.length + '</strong><span>running low</span></a>' +
        '<a href="#bait" data-filter="out" class="num num-bad"><strong>' + out.length + '</strong><span>sold out</span></a>' +
        '<a href="#inquiries" class="num"><strong>' + newInq + '</strong><span>new ' + (newInq === 1 ? 'inquiry' : 'inquiries') + '</span></a>' +
      '</section>' +
      '<div class="ov-cols"><div>' +
        '<section><h2>Low and sold out</h2>' + (low.length + out.length ? '<ul class="rows">' + low.concat(out).map(function (b) {
          return '<li><span class="rows-main"><strong>' + esc(b.name) + '</strong><small>' + (b.status === 'out' ? 'Sold out' : b.qty + ' left, alert at ' + b.low) + '</small></span>' + (b.status === 'out' ? btn('Back in stock', 'bait-status', { id: b.id, val: 'in', cls: 'b-s' }) : btn('Mark sold out', 'bait-status', { id: b.id, val: 'out', cls: 'b-s b-bad' })) + '</li>';
        }).join('') + '</ul>' : '<p class="muted">Nothing is low or sold out.</p>') + '</section>' +
        '<section><h2>Quick actions</h2><div class="qa">' +
          '<a class="b b-big" href="#quick">' + ico('bolt') + 'Quick update</a>' +
          btn(ico('ramp') + (s.status.closure.active ? 'Reopen the launch' : 'Close the launch'), 'closure-toggle', { cls: 'b-big' }) +
          '<a class="b b-big" href="#content" data-tab="announcements">' + ico('doc') + 'Post an announcement</a>' +
          '<a class="b b-big" href="#launch">' + ico('clock') + 'Update hours</a>' +
        '</div></section>' +
        '<section><h2>Upcoming announcements</h2>' + (anns.length ? '<ul class="rows">' + anns.map(function (a) { return '<li><span class="rows-main"><strong>' + esc(a.title) + '</strong><small>' + (a.published ? 'Starts ' + esc(a.start) : 'Draft, not on the website') + '</small></span>' + (a.published ? '' : btn('Publish', 'ann-publish', { id: a.id, cls: 'b-s' })) + '</li>'; }).join('') + '</ul>' : '<p class="muted">Nothing scheduled.</p>') + '</section>' +
      '</div><div>' +
        '<section><h2>Recent inquiries</h2><ul class="rows">' + s.inquiries.slice(0, 4).map(function (q) {
          return '<li><a class="rows-main" href="#inquiries" data-inq="' + esc(q.id) + '"><strong>' + esc(q.name) + '<span class="pill pill-' + q.status + '">' + INQ[q.status] + '</span></strong><small>' + esc(q.category) + ', ' + esc(R.stamp(q.received)) + '</small></a></li>';
        }).join('') + '</ul></section>' +
        '<section><h2>Recent website changes</h2><ol class="log">' + s.log.slice(0, 8).map(function (l) { return '<li><span>' + esc(l.text) + '</span><small>' + esc(l.who) + ', ' + esc(R.stamp(l.t)) + '</small></li>'; }).join('') + '</ol></section>' +
      '</div></div></div>';
  };

  V.quick = function (s) {
    var L = R.effLaunch(s), t = R.todayHours(s), day = s.hours.days[t.dow];
    return '<div class="quick">' +
      '<section><h2>Boat launch</h2><div class="big3" role="group" aria-label="Boat launch status">' + ['open', 'busy', 'closed'].map(function (k) { return btn(DM.LAUNCH[k], 'launch-set', { val: k, pressed: L === k, cls: 'big big-' + (k === 'busy' ? 'limited' : k) }); }).join('') + '</div></section>' +
      '<section><h2>Bait</h2><p class="muted">One tap changes the public board.</p><ul class="qbait">' + s.bait.filter(function (b) { return !b.hidden; }).map(function (b) {
        return '<li><div class="qbait-h"><strong>' + esc(b.name) + '</strong>' + R.flag(b.status) + '</div><div class="big3" role="group" aria-label="' + esc(b.name) + ' availability">' +
          btn('In stock', 'bait-status', { id: b.id, val: 'in', pressed: b.status === 'in', cls: 'big big-open' }) + btn('Limited', 'bait-status', { id: b.id, val: 'limited', pressed: b.status === 'limited', cls: 'big big-limited' }) + btn('Sold out', 'bait-status', { id: b.id, val: 'out', pressed: b.status === 'out', cls: 'big big-closed' }) + '</div></li>';
      }).join('') + '</ul></section>' +
      '<section><h2>Marina</h2><div class="big3" role="group" aria-label="Marina status">' + ['open', 'limited', 'closed'].map(function (k) { return btn(DM.MARINA[k], 'marina-set', { val: k, pressed: s.status.marina === k, cls: 'big big-' + k }); }).join('') + '</div></section>' +
      '<section><h2>Post an announcement</h2><form class="qform" data-form="quick-ann"><label class="fld"><span>Headline</span><input name="title" type="text" required maxlength="80"></label><label class="fld"><span>Message</span><textarea name="body" rows="3" required></textarea></label><button class="b b-pri b-big" type="submit">Post to the website</button></form></section>' +
      '<section><h2>Today\'s hours</h2><p class="muted">' + DM.DAYS[t.dow] + (t.season ? '. ' + esc(t.season.name) + ' hours are switched on, so these day hours are not showing.' : '') + '</p><div class="frow">' +
        fld('Opens', 'hours.days.' + t.dow + '.open', { type: 'time', log: DM.DAYS[t.dow] + ' opening time changed' }) + fld('Closes', 'hours.days.' + t.dow + '.close', { type: 'time', log: DM.DAYS[t.dow] + ' closing time changed' }) + '</div>' +
        tog('Closed today', 'hours.days.' + t.dow + '.closed', { log: DM.DAYS[t.dow] + (day.closed ? ' reopened' : ' marked closed') }) + '</section>' +
      '</div>';
  };

  var BF = [['all', 'All'], ['live', 'Live'], ['frozen', 'Frozen'], ['avail', 'Available'], ['low', 'Running low'], ['out', 'Sold out'], ['hidden', 'Hidden']];
  function baitMatches(b, f) {
    if (f === 'all') return true; if (f === 'live' || f === 'frozen') return b.category === f;
    if (f === 'avail') return !b.hidden && (b.status === 'in' || b.status === 'limited');
    if (f === 'low') return !b.hidden && (b.status === 'in' || b.status === 'limited') && b.qty <= b.low;
    if (f === 'out') return b.status === 'out'; if (f === 'hidden') return b.hidden; return true;
  }
  V.bait = function (s) {
    var list = s.bait.filter(function (b) { return baitMatches(b, ui.baitFilter); });
    var selIds = Object.keys(ui.sel).filter(function (k) { return ui.sel[k] && byId(s.bait, k); });
    var html = head('Live bait manager', 'Every change is stamped with the time and shows on the public bait board right away.',
      btn(ui.preview ? 'Hide the public board' : 'Show the public board', 'preview-toggle', { cls: 'b-line preview-btn' }) + btn('Add bait', 'bait-add', { cls: 'b-pri' })) +
      '<div class="bm' + (ui.preview ? ' bm-split' : '') + '"><div class="bm-main">' +
      '<div class="chips" role="group" aria-label="Filter bait">' + BF.map(function (f) { return btn(f[1], 'bait-filter', { val: f[0], pressed: ui.baitFilter === f[0], cls: 'chip' }); }).join('') + '</div>' +
      '<div class="bm-quick">' + btn('All frozen bait in stock', 'bait-allfrozen', { cls: 'b-s' }) + btn('Hide everything sold out', 'bait-hideout', { cls: 'b-s' }) + btn('Show everything', 'bait-showall', { cls: 'b-s' }) + btn(selIds.length === list.length && list.length ? 'Clear selection' : 'Select all shown', 'bait-selall', { cls: 'b-s' }) + '</div>' +
      (selIds.length ? '<div class="bulk" role="region" aria-label="Bulk update"><strong>' + selIds.length + ' selected</strong>' + DM.STATUS_ORDER.map(function (k) { return btn(DM.STATUSES[k].short, 'bulk-status', { val: k, cls: 'b-s' }); }).join('') + btn('Hide', 'bulk-hide', { val: '1', cls: 'b-s' }) + btn('Show', 'bulk-hide', { val: '0', cls: 'b-s' }) + '</div>' : '') +
      (list.length ? '<ul class="bl">' + list.map(function (b) {
        var lowNow = (b.status === 'in' || b.status === 'limited') && b.qty <= b.low;
        return '<li class="bi is-' + b.status + (b.hidden ? ' is-hidden' : '') + '">' +
          '<label class="bi-sel"><input type="checkbox" data-sel="' + esc(b.id) + '"' + (ui.sel[b.id] ? ' checked' : '') + '><span class="sr">Select ' + esc(b.name) + '</span></label>' +
          '<div class="bi-art">' + R.art(b.art, b.img, '') + '</div>' +
          '<div class="bi-main"><h3>' + esc(b.name) + (b.hidden ? '<span class="pill">Hidden from website</span>' : '') + (lowNow ? '<span class="pill pill-warn">Low</span>' : '') + '</h3><p>' + (b.category === 'live' ? 'Live' : 'Frozen') + (b.note ? '. ' + esc(b.note) : '') + '</p><p class="muted">Updated ' + R.timeTag(b.updatedAt) + '</p></div>' +
          '<div class="bi-status" role="group" aria-label="' + esc(b.name) + ' availability">' + DM.STATUS_ORDER.map(function (k) { return btn(R.flag(k), 'bait-status', { id: b.id, val: k, pressed: b.status === k, cls: 'stb stb-' + k }); }).join('') + '</div>' +
          '<div class="bi-nums"><div class="stepwrap"><span class="step-l">On hand</span><div class="stepper" role="group" aria-label="' + esc(b.name) + ' count on hand">' + btn('−', 'bait-qty', { id: b.id, val: '-1', cls: 'step', label: 'One fewer ' + b.name }) + '<output aria-live="polite">' + b.qty + '</output>' + btn('+', 'bait-qty', { id: b.id, val: '1', cls: 'step', label: 'One more ' + b.name }) + '</div></div>' +
            fld('Price', 'bait.' + b.id + '.price', { type: 'number', kind: 'num', attrs: 'min="0" step="0.01" inputmode="decimal" placeholder="none"', cls: 'fld-s', log: b.name + ' price updated' }) +
            fld('Per', 'bait.' + b.id + '.unit', { cls: 'fld-s', attrs: 'placeholder="dozen, lb, box"', log: b.name + ' pricing unit updated' }) + '</div>' +
          '<div class="bi-acts">' + (b.status !== 'out' ? btn('Sold out', 'bait-status', { id: b.id, val: 'out', cls: 'b-bad b-s' }) : btn('In stock', 'bait-status', { id: b.id, val: 'in', cls: 'b-ok b-s' })) + btn('Edit', 'bait-edit', { id: b.id, cls: 'b-s b-line', label: 'Edit ' + b.name }) + '</div>' +
        '</li>';
      }).join('') + '</ul>' : '<p class="empty">No bait matches this filter. Pick another filter, or add a bait type.</p>') +
      '</div>' + (ui.preview ? '<aside class="bm-prev" aria-label="Public bait board preview"><p class="muted">This is the public page, live.</p><iframe src="bait.html" title="Public bait board"></iframe></aside>' : '') + '</div>';
    return html;
  };

  V.launch = function (s) {
    var L = R.effLaunch(s);
    return head('Launch & parking', 'Prices, hours and ramp status for the website. Changes save as you go.') +
      '<section class="card"><h3>Boat launch status</h3><div class="seg" role="group" aria-label="Boat launch status">' + ['open', 'busy', 'closed'].map(function (k) { return btn(DM.LAUNCH[k], 'launch-set', { val: k, pressed: L === k, cls: 'seg-b seg-' + (k === 'busy' ? 'limited' : k) }); }).join('') + '</div>' +
        fld('Short note shown beside the status (optional)', 'status.launchNote', { log: 'Launch status note updated', attrs: 'maxlength="90" placeholder="Like: long line at the ramp this morning"' }) +
        '<div class="sub"><h4>Temporary closure</h4>' + tog('Close the boat launch and show a notice across the top of every page', 'status.closure.active', { log: s.status.closure.active ? 'Boat launch reopened' : 'Boat launch closed, notice posted', rerender: true }) +
        '<div class="frow">' + fld('Notice headline', 'status.closure.title', { log: 'Closure notice updated' }) + fld('Expected to reopen (optional)', 'status.closure.until', { log: 'Closure notice updated', attrs: 'placeholder="Like: Saturday at 6 AM"' }) + '</div>' +
        fld('Notice message', 'status.closure.message', { type: 'area', rows: 2, log: 'Closure notice updated' }) + '</div></section>' +
      '<section class="card"><h3>Rates</h3><p class="muted">The three starting rates are the ones the marina publishes today.</p><ul class="ed">' + s.rates.map(function (r) {
        return '<li><div class="frow frow-rate">' + fld('Name', 'rates.' + r.id + '.name', { log: 'Rate renamed' }) + fld('Price ($)', 'rates.' + r.id + '.price', { type: 'number', kind: 'num', attrs: 'min="0" step="0.01" inputmode="decimal"', log: r.name + ' price updated' }) + fld('Unit', 'rates.' + r.id + '.unit', { attrs: 'placeholder="per launch"', log: r.name + ' unit updated' }) +
          fld('Shows under', 'rates.' + r.id + '.group', { type: 'select', options: [['launch', 'Launch rates'], ['parking', 'Parking']], log: r.name + ' moved' }) + '</div>' +
          fld('Note (optional)', 'rates.' + r.id + '.note', { log: r.name + ' note updated' }) + btn('Remove this rate', 'rate-del', { id: r.id, cls: 'b-s b-line b-del' }) + '</li>';
      }).join('') + '</ul>' + btn('Add a rate', 'rate-add', { cls: 'b-line' }) + '</section>' +
      '<section class="card"><h3>Operating hours</h3>' + tog('Label these as sample hours on the website', 'hours.sample', { log: 'Sample hours label changed' }) +
        '<table class="hrs"><thead><tr><th scope="col">Day</th><th scope="col">Opens</th><th scope="col">Closes</th><th scope="col">Closed</th></tr></thead><tbody>' + DM.DAYS.map(function (n, i) {
          var p = 'hours.days.' + i;
          return '<tr><th scope="row">' + n + '</th><td><input type="time" aria-label="' + n + ' opens" data-bind="' + p + '.open" data-log="' + n + ' hours updated" value="' + esc(s.hours.days[i].open) + '"></td><td><input type="time" aria-label="' + n + ' closes" data-bind="' + p + '.close" data-log="' + n + ' hours updated" value="' + esc(s.hours.days[i].close) + '"></td><td><input type="checkbox" class="ck" aria-label="' + n + ' closed" data-bind="' + p + '.closed" data-kind="bool" data-log="' + n + ' hours updated"' + (s.hours.days[i].closed ? ' checked' : '') + '></td></tr>';
        }).join('') + '</tbody></table>' +
        '<div class="sub"><h4>Seasonal schedules</h4><p class="muted">Switch one on and it replaces the weekly hours until you switch it off.</p><ul class="ed">' + s.hours.seasons.map(function (x) {
          return '<li><div class="frow frow-season">' + fld('Name', 'hours.seasons.' + x.id + '.name', { log: 'Seasonal schedule updated' }) + fld('Opens', 'hours.seasons.' + x.id + '.open', { type: 'time', log: 'Seasonal schedule updated' }) + fld('Closes', 'hours.seasons.' + x.id + '.close', { type: 'time', log: 'Seasonal schedule updated' }) + '</div>' +
            '<div class="ed-foot">' + btn(x.active ? 'Switched on' : 'Switch on', 'season-toggle', { id: x.id, pressed: x.active, cls: 'b-s ' + (x.active ? 'b-ok' : 'b-line') }) + btn('Remove', 'season-del', { id: x.id, cls: 'b-s b-line b-del' }) + '</div></li>';
        }).join('') + '</ul>' + btn('Add a seasonal schedule', 'season-add', { cls: 'b-line' }) + '</div></section>' +
      '<section class="card"><h3>Arrival instructions</h3><p class="muted">The numbered steps on the Boat Launch & Parking page.</p><ol class="ed ed-steps">' + s.arrival.steps.map(function (t, i) {
        return '<li><textarea rows="2" aria-label="Step ' + (i + 1) + '" data-bind="arrival.steps.' + i + '" data-log="Arrival instructions updated">' + esc(t) + '</textarea>' + btn('Remove', 'step-del', { val: i, cls: 'b-s b-line b-del', label: 'Remove step ' + (i + 1) }) + '</li>';
      }).join('') + '</ol>' + btn('Add a step', 'step-add', { cls: 'b-line' }) +
        fld('Trailer parking', 'arrival.trailer', { type: 'area', rows: 2, log: 'Trailer parking text updated' }) +
        fld('Payment information (leave empty to hide)', 'arrival.payment', { type: 'area', rows: 2, log: 'Payment information updated', hint: 'Not published by the marina yet, so the website hides this section until you fill it in.' }) + '</section>';
  };

  var AV = [['in', 'In the store'], ['low', 'Running low'], ['out', 'Out for now']];
  V.store = function (s) {
    var list = s.products.filter(function (p) { return ui.storeCat === 'all' || p.category === ui.storeCat; });
    return head('Store', 'A browsable catalog for the website. Customers still buy at the counter.', btn('Add a product', 'prod-add', { cls: 'b-pri' })) +
      '<div class="chips" role="group" aria-label="Filter by category">' + btn('Everything', 'store-cat', { val: 'all', pressed: ui.storeCat === 'all', cls: 'chip' }) + s.categories.map(function (c) { return btn(esc(c.name), 'store-cat', { val: c.id, pressed: ui.storeCat === c.id, cls: 'chip' }); }).join('') + '</div>' +
      (list.length ? '<ul class="pl">' + list.map(function (p) {
        return '<li class="pi">' + (p.img ? '<img src="' + esc(p.img) + '" alt="">' : '<span class="pi-noimg" aria-hidden="true">' + ico('shirt') + '</span>') +
          '<div class="pi-main"><h3>' + esc(p.name) + '</h3><p class="muted">' + esc((byId(s.categories, p.category) || {}).name || 'No category') + (p.note ? '. ' + esc(p.note) : '') + '</p></div>' +
          '<div class="pi-ctl">' + fld('Price ($)', 'products.' + p.id + '.price', { type: 'number', kind: 'num', cls: 'fld-s', attrs: 'min="0" step="0.01" inputmode="decimal" placeholder="none"', log: p.name + ' price updated' }) +
            fld('Availability', 'products.' + p.id + '.avail', { type: 'select', options: AV, cls: 'fld-s', log: p.name + ' availability changed' }) + '</div>' +
          '<div class="pi-tog">' + tog('Featured', 'products.' + p.id + '.featured', { log: p.name + ' featured setting changed' }) + tog('Seasonal', 'products.' + p.id + '.seasonal', { log: p.name + ' seasonal setting changed' }) + '</div>' +
          '<div class="pi-acts">' + btn('Edit', 'prod-edit', { id: p.id, cls: 'b-s b-line', label: 'Edit ' + p.name }) + '</div></li>';
      }).join('') + '</ul>' : '<p class="empty">No products in this category yet. Add one.</p>') +
      '<section class="card"><h3>Categories</h3><ul class="ed">' + s.categories.map(function (c) {
        var n = s.products.filter(function (p) { return p.category === c.id; }).length;
        return '<li><div class="frow">' + fld('Name', 'categories.' + c.id + '.name', { log: 'Store category renamed', rerender: true }) + fld('Short description', 'categories.' + c.id + '.blurb', { log: 'Store category description updated' }) + '</div><div class="ed-foot"><span class="muted">' + n + (n === 1 ? ' product' : ' products') + '</span>' + (n ? '' : btn('Remove', 'cat-del', { id: c.id, cls: 'b-s b-line b-del' })) + '</div></li>';
      }).join('') + '</ul>' + btn('Add a category', 'cat-add', { cls: 'b-line' }) + '</section>' +
      '<section class="card card-note"><h3>Online ordering</h3><p>This concept is a catalog only. Online ordering, or a connection to Shopify, can be added later as a separate phase.</p></section>';
  };

  var TABS = [['home', 'Homepage'], ['services', 'Marina services'], ['faqs', 'Questions'], ['announcements', 'Announcements'], ['gallery', 'Photo gallery'], ['resources', 'Fishing resources']];
  V.content = function (s) {
    var c = s.content, body = '';
    if (ui.tab === 'home') {
      body = '<section class="card"><h3>Hero</h3>' + fld('Headline', 'content.hero.headline', { log: 'Homepage headline updated' }) + fld('Supporting text', 'content.hero.sub', { type: 'area', rows: 3, log: 'Homepage supporting text updated' }) +
        '<div class="hero-pick"><img src="' + esc(c.hero.img) + '" alt="Current hero photograph"><div><p class="muted">Hero photograph</p>' + btn('Upload a photo', 'hero-upload', { cls: 'b-line' }) + btn('Use the aerial photo', 'hero-reset', { cls: 'b-line' }) + '</div></div></section>' +
        '<section class="card"><h3>Seasonal promotion</h3>' + tog('Show a promotion strip across the top of every page', 'content.promo.active', { log: 'Promotion strip switched' }) + fld('Headline', 'content.promo.title', { log: 'Promotion updated' }) + fld('Message', 'content.promo.body', { type: 'area', rows: 2, log: 'Promotion updated' }) + '</section>' +
        '<section class="card"><h3>Bait board notice</h3>' + fld('Shown beside the bait board', 'baitNotice', { type: 'area', rows: 2, log: 'Bait board notice updated' }) + '</section>';
    } else if (ui.tab === 'services') {
      body = '<section class="card"><h3>Marina services</h3><ul class="ed">' + c.services.map(function (v) {
        return '<li>' + fld('Service', 'content.services.' + v.id + '.title', { log: 'Service updated' }) + fld('Description', 'content.services.' + v.id + '.body', { type: 'area', rows: 3, log: 'Service updated' }) + btn('Remove', 'svc-del', { id: v.id, cls: 'b-s b-line b-del', label: 'Remove ' + v.title }) + '</li>';
      }).join('') + '</ul>' + btn('Add a service', 'svc-add', { cls: 'b-line' }) + '</section>';
    } else if (ui.tab === 'faqs') {
      body = '<section class="card"><h3>Frequently asked questions</h3><ul class="ed">' + c.faqs.map(function (f) {
        return '<li>' + fld('Question', 'content.faqs.' + f.id + '.q', { log: 'Question updated' }) + fld('Answer', 'content.faqs.' + f.id + '.a', { type: 'area', rows: 2, log: 'Answer updated' }) +
          '<div class="ed-foot">' + fld('Shows on', 'content.faqs.' + f.id + '.page', { type: 'select', cls: 'fld-s', options: [['launch', 'Launch & Parking'], ['bait', 'Live Bait'], ['general', 'Services and Resources']], log: 'Question moved' }) + btn('Remove', 'faq-del', { id: f.id, cls: 'b-s b-line b-del' }) + '</div></li>';
      }).join('') + '</ul>' + btn('Add a question', 'faq-add', { cls: 'b-line' }) + '</section>';
    } else if (ui.tab === 'announcements') {
      body = '<section class="card"><h3>Announcements</h3><p class="muted">Published announcements show on the Launch, Bait and Resources pages. Add dates to schedule one.</p><ul class="ed">' + c.announcements.map(function (a) {
        return '<li>' + fld('Headline', 'content.announcements.' + a.id + '.title', { log: 'Announcement updated' }) + fld('Message', 'content.announcements.' + a.id + '.body', { type: 'area', rows: 2, log: 'Announcement updated' }) +
          '<div class="frow">' + fld('Starts (optional)', 'content.announcements.' + a.id + '.start', { type: 'date', log: 'Announcement dates updated' }) + fld('Ends (optional)', 'content.announcements.' + a.id + '.end', { type: 'date', log: 'Announcement dates updated' }) + '</div>' +
          '<div class="ed-foot">' + tog('Published', 'content.announcements.' + a.id + '.published', { log: 'Announcement ' + (a.published ? 'unpublished' : 'published') }) + btn('Remove', 'ann-del', { id: a.id, cls: 'b-s b-line b-del' }) + '</div></li>';
      }).join('') + '</ul>' + btn('Add an announcement', 'ann-add', { cls: 'b-line' }) + '</section>';
    } else if (ui.tab === 'gallery') {
      body = '<section class="card"><h3>Photo gallery</h3><p class="muted">Shown on the About page.</p><ul class="gl">' + c.gallery.map(function (g) {
        return '<li><img src="' + esc(g.src) + '" alt="">' + fld('Caption', 'content.gallery.' + g.id + '.caption', { log: 'Photo caption updated' }) + fld('Description for screen readers', 'content.gallery.' + g.id + '.alt', { log: 'Photo description updated' }) +
          '<div class="ed-foot">' + tog('Show', 'content.gallery.' + g.id + '.show', { log: 'Gallery photo ' + (g.show ? 'hidden' : 'shown') }) + btn('Remove', 'gal-del', { id: g.id, cls: 'b-s b-line b-del' }) + '</div></li>';
      }).join('') + '</ul>' + btn('Upload a photo', 'gal-add', { cls: 'b-line' }) + '</section>';
    } else {
      body = '<section class="card"><h3>Fishing and boating links</h3><p class="muted">Official sources only. Weather and tides on the Resources page load live from the National Weather Service and NOAA.</p><ul class="ed">' + c.resources.map(function (l) {
        return '<li><div class="frow">' + fld('Link title', 'content.resources.' + l.id + '.title', { log: 'Resource link updated' }) + fld('Organization', 'content.resources.' + l.id + '.org', { log: 'Resource link updated' }) + '</div><div class="frow">' + fld('Web address', 'content.resources.' + l.id + '.url', { type: 'url', log: 'Resource link updated' }) + fld('Group', 'content.resources.' + l.id + '.group', { log: 'Resource link updated' }) + '</div>' + btn('Remove', 'link-del', { id: l.id, cls: 'b-s b-line b-del' }) + '</li>';
      }).join('') + '</ul>' + btn('Add a link', 'link-add', { cls: 'b-line' }) + '</section>';
    }
    return head('Website content', 'Edit the words and pictures on the public site. Changes save as you go.') +
      '<div class="chips" role="group" aria-label="Content area">' + TABS.map(function (t) { return btn(t[1], 'tab', { val: t[0], pressed: ui.tab === t[0], cls: 'chip' }); }).join('') + '</div>' + body;
  };

  var INQ = { 'new': 'New', open: 'In progress', done: 'Done' };
  V.inquiries = function (s) {
    var list = s.inquiries.filter(function (q) { return ui.inqFilter === 'all' || q.status === ui.inqFilter; });
    var cur = byId(s.inquiries, ui.inq);
    var detail = cur ? '<article class="iq-d" aria-label="Inquiry from ' + esc(cur.name) + '">' + btn('Back to the list', 'inq-close', { cls: 'b-s b-line iq-back' }) +
      '<h3>' + esc(cur.name) + (cur.demo ? '<span class="pill">Fictional sample</span>' : '<span class="pill">From the demo contact form</span>') + '</h3>' +
      '<dl class="iq-meta"><div><dt>Contact</dt><dd>' + esc(cur.contact) + '</dd></div><div><dt>About</dt><dd>' + esc(cur.category) + '</dd></div><div><dt>Received</dt><dd>' + esc(R.stamp(cur.received)) + '</dd></div></dl>' +
      '<p class="iq-msg">' + esc(cur.message) + '</p>' +
      '<div class="seg" role="group" aria-label="Status">' + Object.keys(INQ).map(function (k) { return btn(INQ[k], 'inq-status', { id: cur.id, val: k, pressed: cur.status === k, cls: 'seg-b' }); }).join('') + '</div>' +
      fld('Follow up on', 'inquiries.' + cur.id + '.followUp', { type: 'date', log: 'Follow-up date set for ' + cur.name, rerender: true }) +
      '<h4>Internal notes</h4>' + (cur.notes.length ? '<ul class="iq-notes">' + cur.notes.map(function (n) { return '<li><span>' + esc(n.text) + '</span><small>' + esc(R.stamp(n.t)) + '</small></li>'; }).join('') + '</ul>' : '<p class="muted">No notes yet.</p>') +
      '<form class="qform" data-form="inq-note" data-id="' + esc(cur.id) + '"><label class="fld"><span>Add a note for staff</span><textarea name="text" rows="2" required></textarea></label><button class="b b-pri" type="submit">Add note</button></form>' +
      '<p class="muted">Customers never see notes. Replies would go out by email or phone in the real system. Nothing is sent from this demo.</p></article>' : '<div class="iq-d iq-empty"><p class="muted">Pick an inquiry to read it.</p></div>';
    return head('Customer inquiries', 'Sample messages only. Anything you send from the concept\'s contact form lands here too.') +
      '<div class="chips" role="group" aria-label="Filter inquiries">' + [['all', 'All']].concat(Object.keys(INQ).map(function (k) { return [k, INQ[k]]; })).map(function (f) { return btn(f[1], 'inq-filter', { val: f[0], pressed: ui.inqFilter === f[0], cls: 'chip' }); }).join('') + '</div>' +
      '<div class="iq' + (cur ? ' iq-open' : '') + '"><ul class="iq-l">' + (list.length ? list.map(function (q) {
        return '<li><button type="button" class="iq-i" data-act="inq-open" data-id="' + esc(q.id) + '" aria-pressed="' + (ui.inq === q.id) + '"><strong>' + esc(q.name) + '<span class="pill pill-' + q.status + '">' + INQ[q.status] + '</span></strong><span>' + esc(q.category) + ', ' + esc(R.stamp(q.received)) + (q.followUp ? ', follow up ' + esc(q.followUp) : '') + '</span><span class="iq-snip">' + esc(q.message) + '</span></button></li>';
      }).join('') : '<li class="empty">No inquiries with this status.</li>') + '</ul>' + detail + '</div>';
  };

  var SWATCH = [['#B84C14', 'Buoy orange'], ['#8A6420', 'Brass'], ['#0E7C6B', 'Emerald'], ['#AE3220', 'Sign red']];
  V.settings = function (s) {
    return head('Settings') +
      '<section class="card"><h3>Business information</h3><div class="frow">' + fld('Phone', 'business.phone', { type: 'tel', log: 'Phone number updated' }) + fld('Email', 'business.email', { type: 'email', log: 'Email address updated' }) + '</div>' +
        fld('Street address', 'business.street', { log: 'Address updated' }) + '<div class="frow frow-3">' + fld('City', 'business.city', { log: 'Address updated' }) + fld('State', 'business.state', { log: 'Address updated' }) + fld('ZIP', 'business.zip', { log: 'Address updated' }) + '</div></section>' +
      '<section class="card"><h3>Social media links</h3>' + fld('Facebook', 'business.facebook', { type: 'url', log: 'Facebook link updated' }) + fld('Instagram', 'business.instagram', { type: 'url', log: 'Instagram link updated', attrs: 'placeholder="Not set"' }) + '</section>' +
      '<section class="card"><h3>Staff roles</h3><p class="muted">A demonstration of role-based access. Pick a role and the menu changes to what that person would see. Real sign-ins come with the production build.</p><div class="roles">' + Object.keys(DM.ROLES).map(function (k) {
        var r = DM.ROLES[k];
        return '<div class="role' + (s.settings.role === k ? ' role-on' : '') + '"><h4>' + r.label + '</h4><p>' + r.can.map(function (c) { return (SECTIONS.filter(function (x) { return x[0] === c; })[0] || [])[1]; }).join(', ') + '</p>' + btn(s.settings.role === k ? 'Viewing as this role' : 'View as ' + r.label, 'role-set', { val: k, pressed: s.settings.role === k, cls: 'b-s ' + (s.settings.role === k ? 'b-ok' : 'b-line') }) + '</div>';
      }).join('') + '</div></section>' +
      '<section class="card"><h3>Notifications</h3><p class="muted">Preferences only. No email or text messages are sent from this demonstration.</p>' + tog('Email me when a customer inquiry arrives', 'settings.notify.inquiryEmail', { log: 'Notification preference changed' }) + tog('Text me when a customer inquiry arrives', 'settings.notify.inquiryText', { log: 'Notification preference changed' }) + tog('Alert me when bait runs low', 'settings.notify.lowStock', { log: 'Notification preference changed' }) + tog('Send a daily summary', 'settings.notify.dailySummary', { log: 'Notification preference changed' }) + '</section>' +
      '<section class="card"><h3>Website settings</h3>' + tog('Show live weather from the National Weather Service', 'settings.site.showWeather', { log: 'Weather display switched' }) + tog('Show NOAA tide predictions', 'settings.site.showTides', { log: 'Tide display switched' }) + tog('Show the bait board on the homepage', 'settings.site.showBaitOnHome', { log: 'Homepage bait board switched' }) + tog('Show the store on the homepage', 'settings.site.showStoreOnHome', { log: 'Homepage store section switched' }) + '</section>' +
      '<section class="card"><h3>Branding</h3><p class="muted">Accent colour for buttons and highlights on the website.</p><div class="sw" role="group" aria-label="Accent colour">' + SWATCH.map(function (w) { return '<button type="button" class="sw-b" data-act="accent" data-val="' + w[0] + '" aria-pressed="' + (s.settings.brand.accent.toUpperCase() === w[0]) + '" style="--c:' + w[0] + '"><span aria-hidden="true"></span>' + w[1] + '</button>'; }).join('') + '</div></section>' +
      '<section class="card card-note"><h3>About this demonstration</h3><p>Data is kept in this browser\'s local storage so the website and dashboard can share it without a server. It is not a secure production database. Real sign-ins, syncing between staff devices, photo storage and email would be built once the project is approved.</p>' + btn('Reset all demo data', 'reset', { cls: 'b-line b-del' }) + '</section>';
  };

  /* ---------- modals ---------- */
  var ARTS = [['shrimp', 'Shrimp'], ['pinfish', 'Pinfish'], ['minnow', 'Minnow'], ['cigar', 'Cigar minnow'], ['mullet', 'Mullet'], ['bonito', 'Bonito'], ['squid', 'Squid'], ['fiddler', 'Crab'], ['chum', 'Chum block'], ['fish', 'Other fish']];
  var draftImg = null;
  function openModal(title, bodyHtml, onSave, onDelete) {
    modal.innerHTML = '<form method="dialog" class="mform"><h2 id="modal-title">' + esc(title) + '</h2>' + bodyHtml + '<div class="m-foot">' + (onDelete ? '<button type="button" class="b b-line b-del" data-m="del">Delete</button>' : '') + '<span></span><button type="button" class="b b-line" data-m="cancel">Cancel</button><button type="submit" class="b b-pri">Save</button></div></form>';
    var f = qs('form', modal);
    f.addEventListener('submit', function (e) { e.preventDefault(); if (onSave(f) !== false) modal.close(); });
    f.addEventListener('click', function (e) {
      var m = e.target.closest('[data-m]'); if (!m) return;
      if (m.getAttribute('data-m') === 'cancel') modal.close();
      if (m.getAttribute('data-m') === 'del') { if (confirm('Delete this for good?')) { onDelete(); modal.close(); } }
      if (m.getAttribute('data-m') === 'img') pickImage(function (url) { draftImg = url; var p = qs('.m-img', modal); if (p) p.innerHTML = '<img src="' + url + '" alt="New photo">'; }, 700);
      if (m.getAttribute('data-m') === 'noimg') { draftImg = ''; var p2 = qs('.m-img', modal); if (p2) p2.innerHTML = '<span class="muted">No photo. The drawing is used.</span>'; }
    });
    if (modal.showModal) modal.showModal(); else modal.setAttribute('open', '');
  }
  function mf(label, name, v, o) {
    o = o || {};
    var input = o.type === 'area' ? '<textarea name="' + name + '" rows="3">' + esc(v) + '</textarea>'
      : o.type === 'select' ? '<select name="' + name + '">' + o.options.map(function (op) { return '<option value="' + esc(op[0]) + '"' + (String(op[0]) === String(v) ? ' selected' : '') + '>' + esc(op[1]) + '</option>'; }).join('') + '</select>'
      : '<input name="' + name + '" type="' + (o.type || 'text') + '" value="' + esc(v === null || v === undefined ? '' : v) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>';
    return '<label class="fld"><span>' + label + '</span>' + input + '</label>';
  }
  function num(v) { return v === '' || v === null || isNaN(+v) ? null : +v; }
  function baitModal(id) {
    var s = S(), b = id ? byId(s.bait, id) : { name: '', category: 'live', status: 'in', art: 'fish', img: '', price: null, unit: '', qty: 0, low: 2, note: '', hidden: false };
    draftImg = null;
    openModal(id ? 'Edit ' + b.name : 'Add a bait type',
      mf('Bait name', 'name', b.name, { attrs: 'required maxlength="40"' }) +
      '<div class="frow">' + mf('Type', 'category', b.category, { type: 'select', options: [['live', 'Live'], ['frozen', 'Frozen']] }) + mf('Availability', 'status', b.status, { type: 'select', options: DM.STATUS_ORDER.map(function (k) { return [k, DM.STATUSES[k].label]; }) }) + '</div>' +
      '<div class="frow">' + mf('Price ($, optional)', 'price', b.price, { type: 'number', attrs: 'min="0" step="0.01" inputmode="decimal"' }) + mf('Pricing unit', 'unit', b.unit, { attrs: 'placeholder="per dozen"' }) + '</div>' +
      '<div class="frow">' + mf('Count on hand', 'qty', b.qty, { type: 'number', attrs: 'min="0" step="1" inputmode="numeric"' }) + mf('Low-stock alert at', 'low', b.low, { type: 'number', attrs: 'min="0" step="1" inputmode="numeric"' }) + '</div>' +
      mf('Seasonal or other note (optional)', 'note', b.note, { type: 'area' }) +
      '<div class="frow">' + mf('Drawing', 'art', b.art, { type: 'select', options: ARTS }) + '<div class="fld"><span>Photo (optional)</span><div class="m-img">' + (b.img ? '<img src="' + esc(b.img) + '" alt="Current photo">' : '<span class="muted">No photo. The drawing is used.</span>') + '</div><div class="m-imgb"><button type="button" class="b b-s b-line" data-m="img">Upload or replace</button><button type="button" class="b b-s b-line" data-m="noimg">Remove photo</button></div></div></div>' +
      '<label class="tog"><input type="checkbox" name="hidden"' + (b.hidden ? ' checked' : '') + '><span class="tog-ui" aria-hidden="true"></span><span class="tog-l">Hide from the public website</span></label>',
      function (f) {
        var name = f.elements.name.value.trim(); if (!name) { f.elements.name.focus(); return false; }
        act(function (st) {
          var t = id ? byId(st.bait, id) : null;
          if (!t) { t = { id: DM.uid('b') }; st.bait.push(t); }
          t.name = name; t.category = f.elements.category.value; t.status = f.elements.status.value; t.price = num(f.elements.price.value); t.unit = f.elements.unit.value.trim();
          t.qty = Math.max(0, Math.round(num(f.elements.qty.value) || 0)); t.low = Math.max(0, Math.round(num(f.elements.low.value) || 0)); t.note = f.elements.note.value.trim(); t.art = f.elements.art.value;
          t.img = draftImg !== null ? draftImg : (t.img || ''); t.hidden = f.elements.hidden.checked; t.updatedAt = Date.now();
        }, id ? name + ' details edited' : name + ' added to the bait board');
      },
      id ? function () { act(function (st) { st.bait = st.bait.filter(function (x) { return x.id !== id; }); }, b.name + ' removed from the bait board', 'Deleted'); } : null);
  }
  function prodModal(id) {
    var s = S(), p = id ? byId(s.products, id) : { name: '', category: ui.storeCat !== 'all' ? ui.storeCat : (s.categories[0] || {}).id, price: null, avail: 'in', note: '', featured: false, seasonal: false, img: '' };
    draftImg = null;
    openModal(id ? 'Edit ' + p.name : 'Add a product',
      mf('Product name', 'name', p.name, { attrs: 'required maxlength="60"' }) +
      '<div class="frow">' + mf('Category', 'category', p.category, { type: 'select', options: s.categories.map(function (c) { return [c.id, c.name]; }) }) + mf('Availability', 'avail', p.avail, { type: 'select', options: AV }) + '</div>' +
      mf('Price ($, optional)', 'price', p.price, { type: 'number', attrs: 'min="0" step="0.01" inputmode="decimal"' }) + mf('Description (optional)', 'note', p.note, { type: 'area' }) +
      '<div class="fld"><span>Photo (optional)</span><div class="m-img">' + (p.img ? '<img src="' + esc(p.img) + '" alt="Current photo">' : '<span class="muted">No photo yet.</span>') + '</div><div class="m-imgb"><button type="button" class="b b-s b-line" data-m="img">Upload or replace</button><button type="button" class="b b-s b-line" data-m="noimg">Remove photo</button></div></div>' +
      '<label class="tog"><input type="checkbox" name="featured"' + (p.featured ? ' checked' : '') + '><span class="tog-ui" aria-hidden="true"></span><span class="tog-l">Feature on the store page</span></label>' +
      '<label class="tog"><input type="checkbox" name="seasonal"' + (p.seasonal ? ' checked' : '') + '><span class="tog-ui" aria-hidden="true"></span><span class="tog-l">Seasonal merchandise</span></label>',
      function (f) {
        var name = f.elements.name.value.trim(); if (!name) { f.elements.name.focus(); return false; }
        act(function (st) {
          var t = id ? byId(st.products, id) : null;
          if (!t) { t = { id: DM.uid('p') }; st.products.push(t); }
          t.name = name; t.category = f.elements.category.value; t.avail = f.elements.avail.value; t.price = num(f.elements.price.value); t.note = f.elements.note.value.trim();
          t.featured = f.elements.featured.checked; t.seasonal = f.elements.seasonal.checked; t.img = draftImg !== null ? draftImg : (t.img || '');
        }, id ? name + ' edited in the store' : name + ' added to the store');
      },
      id ? function () { act(function (st) { st.products = st.products.filter(function (x) { return x.id !== id; }); }, p.name + ' removed from the store', 'Deleted'); } : null);
  }

  /* ---------- actions ---------- */
  function setBaitStatus(st, id, val) {
    var b = byId(st.bait, id); if (!b) return null;
    b.status = val; b.updatedAt = Date.now();
    if (val === 'out') b.qty = 0;
    return b;
  }
  var A = {
    'marina-set': function (v) { act(function (s) { s.status.marina = v; s.status.updatedAt = Date.now(); }, 'Marina status set to ' + DM.MARINA[v], 'Marina: ' + DM.MARINA[v]); },
    'launch-set': function (v) { act(function (s) { s.status.launch = v; if (v !== 'closed') s.status.closure.active = false; s.status.updatedAt = Date.now(); }, 'Boat launch set to ' + DM.LAUNCH[v], DM.LAUNCH[v]); },
    'closure-toggle': function () { var on = !S().status.closure.active; act(function (s) { s.status.closure.active = on; s.status.updatedAt = Date.now(); }, on ? 'Boat launch closed, notice posted' : 'Boat launch reopened', on ? 'Launch closed. Notice is on the website.' : 'Launch reopened'); },
    'bait-status': function (v, id) { var b = byId(S().bait, id); if (!b) return; act(function (s) { setBaitStatus(s, id, v); }, b.name + ' marked ' + DM.STATUSES[v].label, b.name + ': ' + DM.STATUSES[v].label); },
    'bait-qty': function (v, id) {
      var b = byId(S().bait, id); if (!b) return; var n = Math.max(0, b.qty + (+v)), msg = b.name + ': ' + n + ' on hand', auto = '';
      act(function (s) {
        var t = byId(s.bait, id); t.qty = n; t.updatedAt = Date.now();
        if (n === 0 && (t.status === 'in' || t.status === 'limited')) { t.status = 'out'; auto = 'out'; }
        else if (n > 0 && t.status === 'out') { t.status = 'in'; auto = 'in'; }
      }, b.name + ' count set to ' + n + (n === 0 ? ', marked Sold out' : ''), n === 0 ? b.name + ' hit zero. Marked sold out.' : msg);
    },
    'bait-edit': function (v, id) { baitModal(id); },
    'bait-add': function () { baitModal(null); },
    'bait-filter': function (v) { ui.baitFilter = v; render(); },
    'bait-allfrozen': function () { act(function (s) { s.bait.forEach(function (b) { if (b.category === 'frozen' && !b.hidden) { b.status = 'in'; b.updatedAt = Date.now(); if (b.qty === 0) b.qty = b.low + 1; } }); }, 'All frozen bait marked In stock', 'All frozen bait is in stock'); },
    'bait-hideout': function () { act(function (s) { s.bait.forEach(function (b) { if (b.status === 'out') { b.hidden = true; b.updatedAt = Date.now(); } }); }, 'Sold-out bait hidden from the website', 'Sold-out bait hidden'); },
    'bait-showall': function () { act(function (s) { s.bait.forEach(function (b) { if (b.hidden) { b.hidden = false; b.updatedAt = Date.now(); } }); }, 'All bait shown on the website', 'Everything is showing'); },
    'bait-selall': function () { var s = S(), list = s.bait.filter(function (b) { return baitMatches(b, ui.baitFilter); }); var all = list.every(function (b) { return ui.sel[b.id]; }); ui.sel = {}; if (!all) list.forEach(function (b) { ui.sel[b.id] = true; }); render(); },
    'bulk-status': function (v) { var ids = Object.keys(ui.sel).filter(function (k) { return ui.sel[k]; }); act(function (s) { ids.forEach(function (id) { setBaitStatus(s, id, v); }); }, ids.length + ' bait listings marked ' + DM.STATUSES[v].label, ids.length + ' updated'); },
    'bulk-hide': function (v) { var ids = Object.keys(ui.sel).filter(function (k) { return ui.sel[k]; }); act(function (s) { ids.forEach(function (id) { var b = byId(s.bait, id); if (b) { b.hidden = v === '1'; b.updatedAt = Date.now(); } }); }, ids.length + ' bait listings ' + (v === '1' ? 'hidden' : 'shown'), ids.length + ' updated'); },
    'preview-toggle': function () { if (window.innerWidth < 1100) { window.open('bait.html', '_blank', 'noopener'); return; } ui.preview = !ui.preview; render(); },
    'rate-add': function () { act(function (s) { s.rates.push({ id: DM.uid('r'), group: 'launch', name: 'New rate', price: null, unit: '', note: '' }); s.ratesUpdatedAt = Date.now(); }, 'Rate added'); },
    'rate-del': function (v, id) { act(function (s) { s.rates = s.rates.filter(function (r) { return r.id !== id; }); s.ratesUpdatedAt = Date.now(); }, 'Rate removed', 'Removed'); },
    'season-add': function () { act(function (s) { s.hours.seasons.push({ id: DM.uid('s'), name: 'New schedule', from: '', to: '', open: '06:00', close: '18:00', active: false }); }, 'Seasonal schedule added'); },
    'season-del': function (v, id) { act(function (s) { s.hours.seasons = s.hours.seasons.filter(function (x) { return x.id !== id; }); s.hours.updatedAt = Date.now(); }, 'Seasonal schedule removed', 'Removed'); },
    'season-toggle': function (v, id) { var on; act(function (s) { s.hours.seasons.forEach(function (x) { if (x.id === id) { x.active = !x.active; on = x.active; } else x.active = false; }); s.hours.updatedAt = Date.now(); }, 'Seasonal schedule switched', on ? 'Seasonal hours are on' : 'Back to weekly hours'); },
    'step-add': function () { act(function (s) { s.arrival.steps.push(''); }, ''); var t = qsa('.ed-steps textarea'); if (t.length) t[t.length - 1].focus(); },
    'step-del': function (v) { act(function (s) { s.arrival.steps.splice(+v, 1); }, 'Arrival step removed', 'Removed'); },
    'store-cat': function (v) { ui.storeCat = v; render(); },
    'prod-add': function () { prodModal(null); },
    'prod-edit': function (v, id) { prodModal(id); },
    'cat-add': function () { act(function (s) { s.categories.push({ id: DM.uid('c'), name: 'New category', photo: '', blurb: '' }); }, 'Store category added'); },
    'cat-del': function (v, id) { act(function (s) { s.categories = s.categories.filter(function (c) { return c.id !== id; }); }, 'Store category removed', 'Removed'); if (ui.storeCat === id) ui.storeCat = 'all'; },
    'tab': function (v) { ui.tab = v; render(); },
    'svc-add': function () { act(function (s) { s.content.services.push({ id: DM.uid('sv'), icon: 'anchor', title: 'New service', body: '' }); }, 'Service added'); },
    'svc-del': function (v, id) { act(function (s) { s.content.services = s.content.services.filter(function (x) { return x.id !== id; }); }, 'Service removed', 'Removed'); },
    'faq-add': function () { act(function (s) { s.content.faqs.push({ id: DM.uid('f'), page: 'general', q: 'New question', a: '' }); }, 'Question added'); },
    'faq-del': function (v, id) { act(function (s) { s.content.faqs = s.content.faqs.filter(function (x) { return x.id !== id; }); }, 'Question removed', 'Removed'); },
    'ann-add': function () { act(function (s) { s.content.announcements.push({ id: DM.uid('a'), title: 'New announcement', body: '', level: 'notice', published: false, start: '', end: '', sample: false }); }, 'Announcement drafted'); },
    'ann-del': function (v, id) { act(function (s) { s.content.announcements = s.content.announcements.filter(function (x) { return x.id !== id; }); }, 'Announcement removed', 'Removed'); },
    'ann-publish': function (v, id) { act(function (s) { var a = byId(s.content.announcements, id); if (a) a.published = true; }, 'Announcement published', 'Published'); },
    'gal-add': function () { pickImage(function (url) { act(function (s) { s.content.gallery.push({ id: DM.uid('g'), src: url, alt: '', caption: '', show: true }); }, 'Photo added to the gallery', 'Photo added'); }, 1200); },
    'gal-del': function (v, id) { act(function (s) { s.content.gallery = s.content.gallery.filter(function (x) { return x.id !== id; }); }, 'Photo removed from the gallery', 'Removed'); },
    'link-add': function () { act(function (s) { s.content.resources.push({ id: DM.uid('l'), group: 'Fishing regulations', org: '', title: 'New link', url: 'https://' }); }, 'Resource link added'); },
    'link-del': function (v, id) { act(function (s) { s.content.resources = s.content.resources.filter(function (x) { return x.id !== id; }); }, 'Resource link removed', 'Removed'); },
    'hero-upload': function () { pickImage(function (url) { act(function (s) { s.content.hero.img = url; }, 'Homepage hero photograph replaced', 'Hero photo replaced'); }, 1800); },
    'hero-reset': function () { act(function (s) { s.content.hero.img = 'assets/img/aerial-2000.webp'; }, 'Homepage hero photograph reset', 'Hero photo reset'); },
    'inq-open': function (v, id) { ui.inq = id; var q = byId(S().inquiries, id); if (q && q.status === 'new') act(function (s) { byId(s.inquiries, id).status = 'open'; }, '', 'Marked in progress'); else render(); var dd = qs('.iq-d'); if (dd && window.innerWidth < 900) dd.scrollIntoView({ block: 'start' }); },
    'inq-close': function () { ui.inq = null; render(); },
    'inq-filter': function (v) { ui.inqFilter = v; render(); },
    'inq-status': function (v, id) { var q = byId(S().inquiries, id); act(function (s) { byId(s.inquiries, id).status = v; }, 'Inquiry from ' + q.name + ' marked ' + INQ[v], INQ[v]); },
    'role-set': function (v) { act(function (s) { s.settings.role = v; }, '', 'Viewing as ' + DM.ROLES[v].label); },
    'accent': function (v) { act(function (s) { s.settings.brand.accent = v; }, 'Website accent colour changed', 'Accent colour changed'); },
    'reset': function () { if (confirm('Reset the whole demonstration to its starting data? Your changes in this browser will be lost.')) { ui.sel = {}; ui.inq = null; DM.reset(); toast('Demo data reset'); } }
  };

  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (b && A[b.getAttribute('data-act')]) { e.preventDefault(); focusKey = fkey(b); A[b.getAttribute('data-act')](b.getAttribute('data-val'), b.getAttribute('data-id')); return; }
    var a = e.target.closest('a[data-filter],a[data-tab],a[data-inq]');
    if (a) { if (a.hasAttribute('data-filter')) ui.baitFilter = a.getAttribute('data-filter'); if (a.hasAttribute('data-tab')) ui.tab = a.getAttribute('data-tab'); if (a.hasAttribute('data-inq')) ui.inq = a.getAttribute('data-inq'); }
  });
  d.addEventListener('change', function (e) {
    var n = e.target;
    if (n.hasAttribute && n.hasAttribute('data-sel')) { ui.sel[n.getAttribute('data-sel')] = n.checked; focusKey = 'sel:' + n.getAttribute('data-sel'); render(); return; }
    if (n.id === 'role') { A['role-set'](n.value); return; }
    if (!n.hasAttribute || !n.hasAttribute('data-bind')) return;
    var v = n.type === 'checkbox' ? n.checked : n.value;
    if (n.getAttribute('data-kind') === 'num') { v = v === '' ? null : +v; if (v !== null && (isNaN(v) || v < 0)) { toast('Enter a number, zero or more.'); return; } }
    if (n.type === 'checkbox') focusKey = 'bind:' + n.getAttribute('data-bind');
    commit(n.getAttribute('data-bind'), v, n.getAttribute('data-log'), n.hasAttribute('data-rerender') || n.type === 'checkbox' && /closure|closed|published|show$/.test(n.getAttribute('data-bind')));
  });
  d.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
    if (f.getAttribute('data-form') === 'quick-ann') {
      var title = f.elements.title.value.trim(), body = f.elements.body.value.trim(); if (!title || !body) return;
      act(function (s) { s.content.announcements.unshift({ id: DM.uid('a'), title: title, body: body, level: 'notice', published: true, start: '', end: '', sample: false }); }, 'Announcement posted: ' + title, 'Posted to the website');
    }
    if (f.getAttribute('data-form') === 'inq-note') {
      var text = f.elements.text.value.trim(), id = f.getAttribute('data-id'); if (!text) return;
      act(function (s) { byId(s.inquiries, id).notes.push({ t: Date.now(), text: text }); }, '', 'Note added');
    }
  });

  /* ---------- render ---------- */
  var focusKey = null;
  function fkey(el) {
    if (!el || !el.getAttribute) return null;
    if (el.hasAttribute('data-bind')) return 'bind:' + el.getAttribute('data-bind');
    if (el.hasAttribute('data-sel')) return 'sel:' + el.getAttribute('data-sel');
    if (el.hasAttribute('data-act')) return 'act:' + el.getAttribute('data-act') + '|' + (el.getAttribute('data-id') || '') + '|' + (el.getAttribute('data-val') || '');
    return null;
  }
  function refocus() {
    if (!focusKey) return; var k = focusKey; focusKey = null;
    var p = k.split(':'), rest = k.slice(p[0].length + 1), n = null;
    if (p[0] === 'bind') n = qs('[data-bind="' + rest + '"]');
    else if (p[0] === 'sel') n = qs('[data-sel="' + rest + '"]');
    else { var a = rest.split('|'); n = qsa('[data-act="' + a[0] + '"]', view).filter(function (x) { return (x.getAttribute('data-id') || '') === a[1] && (x.getAttribute('data-val') || '') === a[2]; })[0] || qsa('[data-act="' + a[0] + '"]', view).filter(function (x) { return (x.getAttribute('data-id') || '') === a[1]; })[0]; }
    if (n) n.focus({ preventScroll: true });
  }
  function chrome(s) {
    var role = s.settings.role, newInq = s.inquiries.filter(function (q) { return q.status === 'new'; }).length;
    var allowed = SECTIONS.filter(function (x) { return can(x[0]); });
    qs('#nav').innerHTML = allowed.map(function (x) { return '<a href="#' + x[0] + '"' + (ui.route === x[0] ? ' aria-current="page"' : '') + '>' + ico(x[2]) + '<span>' + x[1] + '</span>' + (x[0] === 'inquiries' && newInq ? '<b class="badge">' + newInq + '</b>' : '') + '</a>'; }).join('');
    var tabs = ['quick', 'bait', 'launch', 'inquiries'].filter(can);
    qs('#tabbar').innerHTML = tabs.map(function (k) { var x = SECTIONS.filter(function (y) { return y[0] === k; })[0]; return '<a href="#' + k + '"' + (ui.route === k ? ' aria-current="page"' : '') + '>' + ico(x[2]) + '<span>' + (k === 'quick' ? 'Quick' : k === 'bait' ? 'Bait' : k === 'launch' ? 'Launch' : 'Inbox') + '</span>' + (k === 'inquiries' && newInq ? '<b class="badge">' + newInq + '</b>' : '') + '</a>'; }).join('') + '<button type="button" id="tab-more">' + ico('more') + '<span>More</span></button>';
    var sel = qs('#role'); sel.innerHTML = Object.keys(DM.ROLES).map(function (k) { return '<option value="' + k + '"' + (role === k ? ' selected' : '') + '>' + DM.ROLES[k].label + '</option>'; }).join('');
    var L = R.effLaunch(s), c = R.baitCounts(s);
    qs('#top-status').innerHTML = '<span class="ts"><i class="dot dot-' + s.status.marina + '"></i>' + DM.MARINA[s.status.marina] + '</span><span class="ts"><i class="dot dot-' + (L === 'busy' ? 'limited' : L) + '"></i>' + DM.LAUNCH[L] + '</span><span class="ts ts-b">' + c.in + ' in stock, ' + c.out + ' sold out</span>';
    qs('#view-title').textContent = (SECTIONS.filter(function (x) { return x[0] === ui.route; })[0] || SECTIONS[0])[1];
  }
  function render() {
    var s = S();
    if (!can(ui.route)) ui.route = 'overview';
    chrome(s);
    var keepPrev = ui.route === 'bait' && ui.preview && qs('.bm-prev iframe', view);
    if (keepPrev) {
      /* keep the live preview iframe in place so it does not reload on every change */
      var tmp = d.createElement('div'); tmp.innerHTML = V.bait(s);
      var main = qs('.bm-main', view), nm = qs('.bm-main', tmp), vh = qs('.vh', view), nvh = qs('.vh', tmp);
      if (main && nm) main.innerHTML = nm.innerHTML; if (vh && nvh) vh.innerHTML = nvh.innerHTML;
    } else view.innerHTML = V[ui.route](s);
    view.className = 'view view-' + ui.route;
    refocus();
  }
  function route() {
    var h = (location.hash || '#overview').slice(1);
    if (!V[h]) h = 'overview';
    var changed = h !== ui.route; ui.route = h;
    closeSide(); render();
    if (changed) { window.scrollTo(0, 0); view.focus({ preventScroll: true }); }
  }
  var side = qs('#side'), menuBtn = qs('#menu-btn');
  function closeSide() { side.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () { var o = side.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); if (o) { var a = qs('a', side); if (a) a.focus(); } });
  d.addEventListener('click', function (e) { if (e.target.closest('#tab-more')) { side.classList.add('open'); menuBtn.setAttribute('aria-expanded', 'true'); var a = qs('#nav a'); if (a) a.focus(); } else if (side.classList.contains('open') && !e.target.closest('#side') && !e.target.closest('#menu-btn')) closeSide(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && side.classList.contains('open')) { closeSide(); menuBtn.focus(); } });

  var pendingOutside = false;
  DM.subscribe(function (s, local) {
    if (quiet) { chrome(s); return; }
    var a = d.activeElement, typing = a && view.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'checkbox';
    if (!local && typing) { pendingOutside = true; chrome(s); return; }
    render();
  });
  d.addEventListener('focusout', function () { if (pendingOutside) { pendingOutside = false; setTimeout(render, 0); } });
  window.addEventListener('hashchange', route);
  route();
})();
