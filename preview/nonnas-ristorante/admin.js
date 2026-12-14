/* Nonna's Ristorante concept — staff dashboard (demonstration). Part 1: shell, overview, menu manager, scheduling, wine & bar.
   All data lives in this browser's localStorage through core.js. Nothing here is a production system. */
(function () {
  var N = window.Nonna, V = window.NonnaViews, D = document, esc = N.esc;
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var A = window.Adm = { N: N, V: V, $: $, $$: $$, esc: esc, views: {}, acts: {}, changes: {}, ui: { menu: 'dinner', mq: '', mfilter: 'all', sel: {}, preview: false, calView: 'month', calDate: '', inqView: 'board', wsec: 'all', evTab: 'upcoming', contentTab: 'home' } };
  var ROUTES = [['overview', 'Overview'], ['quick', 'Quick actions'], ['menu', 'Menu manager'], ['schedule', 'Menu scheduling'], ['wine', 'Wine & bar'], ['events', 'Events & promotions'], ['inquiries', 'Inquiries'], ['calendar', 'Event calendar'], ['content', 'Website content'], ['qr', 'QR code menus'], ['reports', 'Reports']];
  A.route = 'overview';

  /* ---------- helpers ---------- */
  A.toast = function (msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(A._tt); A._tt = setTimeout(function () { t.classList.remove('on'); }, 3200); };
  A.drawer = function (title, html, mount) {
    var d = $('#drawer'); $('#drawer-title').textContent = title; $('#drawer-body').innerHTML = html;
    if (!d.open) d.showModal(); d.scrollTop = 0; if (mount) mount($('#drawer-body'));
  };
  A.closeDrawer = function () { var d = $('#drawer'); if (d.open) d.close(); };
  A.photo = function (name, cls) { if (!name) return ''; return /^data:/.test(name) ? '<img class="' + (cls || 'thumb') + '" src="' + name + '" alt="">' : '<img class="' + (cls || 'thumb') + '" src="img/' + name + ((N.SEED.sizes[name] || [0])[0] > 700 ? '-sm' : '') + '.webp" alt="" loading="lazy">'; };
  A.readImage = function (file, max, cb) {
    if (!file || !/^image\//.test(file.type)) return A.toast('Choose an image file.');
    var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () {
      var sc = Math.min(1, max / Math.max(im.width, im.height)), c = D.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.8)); }; im.src = r.result; }; r.readAsDataURL(file);
  };
  A.library = function (current, name) {
    return '<div class="lib" role="group" aria-label="Photo library">' + Object.keys(N.SEED.sizes).filter(function (k) { return !/^chef-|^d-(alfredo|rigatoni)|gift|boat-parade/.test(k); }).map(function (k) {
      return '<button type="button" data-act="lib-pick" data-name="' + k + '" data-target="' + name + '" aria-pressed="' + (current === k) + '" title="' + k + '">' + A.photo(k, 'x') + '</button>'; }).join('') + '</div>';
  };
  A.when = function (ts) { return N.fmtDate(ts, { short: true, year: false }) + (N.parts(ts) && N.parts(ts).h != null ? ', ' + N.fmtTime(N.parts(ts).h, N.parts(ts).mi) : ''); };
  A.stateChip = function (st) { var c = { active: 'ok', scheduled: 'warn', draft: 'warn', expired: '', archived: '' }[st]; return '<span class="chip ' + c + '">' + st.charAt(0).toUpperCase() + st.slice(1) + '</span>'; };
  A.draft = function (fn, log) { N.update(function (s) { fn(s.draft, s); }, log); };
  A.secName = function (it) { var m = N.menu(it.menu, 'draft'); var sec = m && m.sections.filter(function (s) { return s.id === it.sec; })[0]; return sec ? sec.name : ''; };
  A.val = function (form) { var o = {}; $$('[name]', form).forEach(function (el) { if (el.type === 'checkbox') { if (el.dataset.multi) { (o[el.name] = o[el.name] || []); if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.checked; } else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; } else o[el.name] = el.value.trim(); }); return o; };
  A.num = function (v) { if (v === '' || v == null) return null; var n = parseFloat(v); return isNaN(n) ? null : Math.round(n * 100) / 100; };
  A.go = function (r) { location.hash = '#' + r; };

  /* ---------- shell ---------- */
  function badge(r) {
    var s = N.get();
    if (r === 'inquiries') { var n = s.inquiries.filter(function (i) { return i.status === 'New Inquiry'; }).length + s.messages.filter(function (m) { return !m.read; }).length; return n ? '<span class="n">' + n + '</span>' : ''; }
    if (r === 'menu') { var p = N.pendingChanges().length; return p ? '<span class="n">' + p + '</span>' : ''; }
    return '';
  }
  function chrome() {
    $('#sidenav').innerHTML = ROUTES.map(function (r) { return '<a href="#' + r[0] + '"' + (A.route === r[0] ? ' aria-current="page"' : '') + '><span>' + r[1] + '</span>' + badge(r[0]) + '</a>'; }).join('');
    var tabs = [['quick', 'Tonight'], ['menu', 'Menu'], ['inquiries', 'Inquiries'], ['more', 'More']];
    $('#tabs').innerHTML = tabs.map(function (t) { var on = A.route === t[0] || (t[0] === 'more' && ['quick', 'menu', 'inquiries'].indexOf(A.route) < 0); return '<a href="#' + t[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('');
    var pc = N.pendingChanges(), bar = $('#pubbar');
    bar.hidden = !pc.length;
    if (pc.length) bar.innerHTML = '<div><strong>' + pc.length + ' unpublished menu change' + (pc.length === 1 ? '' : 's') + '</strong><p class="pub-list">' + pc.slice(0, 4).map(function (c) { return esc(c.name) + ' (' + esc(c.what) + ')'; }).join(' · ') + (pc.length > 4 ? ' · and ' + (pc.length - 4) + ' more' : '') + '</p></div>' +
      '<div class="row"><button class="btn sm ghost" data-act="preview-toggle">Preview</button><button class="btn sm ghost" data-act="discard">Discard</button><button class="btn sm pub" data-act="publish">Publish to the website</button></div>';
    var s = N.get(), ck = $('#clock'); if (D.activeElement !== ck) ck.value = s.clock || ''; $('#clock-clear').hidden = !s.clock;
  }
  function render(focus) {
    var r = (location.hash || '#overview').slice(1).split('/')[0];
    if (r === 'more') { A.route = 'more'; } else if (!A.views[r]) r = 'overview';
    A.route = r;
    var title = r === 'more' ? 'More' : ROUTES.filter(function (x) { return x[0] === r; })[0][1];
    $('#view-title').textContent = title; D.title = title + ' | Nonna’s dashboard (demonstration)';
    chrome();
    var keepScroll = window.scrollY;
    $('#view').innerHTML = r === 'more' ? '<div class="more">' + ROUTES.filter(function (x) { return ['quick', 'menu', 'inquiries'].indexOf(x[0]) < 0; }).map(function (x) { return '<a href="#' + x[0] + '">' + x[1] + '</a>'; }).join('') + '<a href="index.html">View the website</a><a href="display.html">Host stand display</a></div>' : A.views[r]();
    if (A.mounts[r]) A.mounts[r]();
    if (focus) { window.scrollTo(0, 0); $('#view-title').focus({ preventScroll: true }); } else window.scrollTo(0, keepScroll);
  }
  A.mounts = {}; A.render = function () { render(false); };

  D.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-act]'); if (!el) return;
    var f = A.acts[el.getAttribute('data-act')]; if (f) { if (el.tagName !== 'INPUT' && el.tagName !== 'LABEL') e.preventDefault(); f(el, e); }
  });
  D.addEventListener('change', function (e) { var el = e.target.closest && e.target.closest('[data-ch]'); if (!el) return; var f = A.changes[el.getAttribute('data-ch')]; if (f) f(el, e); });
  D.addEventListener('input', function (e) { var el = e.target.closest && e.target.closest('[data-in]'); if (!el) return; var f = A.changes[el.getAttribute('data-in')]; if (f) f(el, e); });
  window.addEventListener('hashchange', function () { A.closeDrawer(); render(true); });
  N.on(function () { var a = D.activeElement; if ($('#drawer').open) { chrome(); return; } if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#view').contains(a) && a.type !== 'checkbox') { chrome(); return; } render(false); });
  $('#clock').addEventListener('change', function (e) { var v = e.target.value; N.update(function (s) { s.clock = v || ''; }, v ? 'Demonstration date set to ' + N.fmtDate(v, { time: true }) : null); A.toast(v ? 'The site now behaves as if it is ' + N.fmtDate(v, { time: true }) + '.' : 'Back to today’s date.'); });
  A.acts['clock-clear'] = function () { N.update(function (s) { s.clock = ''; }); A.toast('Back to today’s date.'); };
  A.acts.reset = function () { if (confirm('Reset every demonstration change in this browser and reload the original menus, events and sample inquiries?')) { N.reset(); A.ui.sel = {}; A.toast('Demonstration data reset.'); } };
  A.acts.publish = function () { var n = N.publish(); A.toast(n + ' change' + (n === 1 ? '' : 's') + ' published. The public menu is updated.'); };
  A.acts.discard = function () { if (confirm('Discard all unpublished menu changes?')) { N.discard(); A.toast('Draft changes discarded.'); } };
  A.acts['preview-toggle'] = function () { A.ui.preview = !A.ui.preview; if (A.route !== 'menu' && A.route !== 'wine') A.go('menu'); else render(false); };
  A.acts.go = function (el) { A.go(el.getAttribute('data-to')); };

  /* ---------- OVERVIEW ---------- */
  A.views.overview = function () {
    var s = N.get(), day = N.today(), pub = s.published;
    var activeMenus = pub.menus.filter(function (m) { return N.menuState(m, day) === 'active'; }).map(function (m) { return m.id; });
    var live = pub.items.filter(function (i) { return activeMenus.indexOf(i.menu) > -1 && !i.hidden; });
    var up = N.upcoming(function (e) { return e.kind !== 'closure'; });
    var newInq = s.inquiries.filter(function (i) { return i.status === 'New Inquiry'; });
    var cater = s.inquiries.filter(function (i) { return i.kind === 'catering' && i.date >= day && ['Declined', 'Completed'].indexOf(i.status) < 0; });
    var promos = pub.menus.filter(function (m) { return m.kind === 'special' && N.menuState(m, day) === 'active'; }).length + N.upcoming(function (e) { return e.kind === 'promotion' || e.kind === 'announcement'; }).length;
    var st = function (n, l, to) { return '<a class="stat" href="#' + to + '"><b>' + n + '</b><span>' + l + '</span></a>'; };
    var soon = up.slice(0, 5).map(function (e) { return '<li><span><strong>' + esc(e.title) + '</strong> ' + (e.demo ? '<span class="demo">Demo</span>' : '') + '<br><span class="muted">' + esc(N.KIND[e.kind] || '') + '</span></span><span class="t">' + esc(N.fmtDate(e.start, { short: true })) + '</span></li>'; }).join('');
    var log = s.log.slice(0, 8).map(function (l) { return '<li><span>' + esc(l.text) + '</span><span class="t">' + esc(A.when(l.ts)) + '</span></li>'; }).join('');
    return '<div class="stats">' + st(live.length, 'Active menu items', 'menu') + st(live.filter(function (i) { return i.chef || i.feature; }).length, 'Featured dishes', 'content') +
      st(live.filter(function (i) { return !i.avail; }).length, 'Temporarily unavailable', 'quick') + st(up.length, 'Upcoming special events', 'events') +
      st(newInq.length, 'New private dining inquiries <span class="demo">Demo</span>', 'inquiries') + st(cater.length, 'Upcoming catering requests <span class="demo">Demo</span>', 'inquiries') +
      st(promos, 'Active promotions', 'schedule') + st(N.pendingChanges().length, 'Unpublished menu changes', 'menu') + '</div>' +
      '<div class="panel"><div class="panel-head"><h2>Quick actions</h2></div><div class="qa">' +
      '<button data-act="q-86">Mark a dish unavailable<small>Shows on the menu right away</small></button><button data-act="q-price">Edit a menu price<small>Search, change, done</small></button>' +
      '<button data-act="q-special">Update today’s specials<small>Menu page and host stand display</small></button><button data-act="ev-new" data-kind="wine-dinner">Publish a wine dinner<small>Adds it to Events</small></button>' +
      '<button data-act="q-closure">Post a closure notice<small>Banner across the website</small></button><a href="#qr">Print a QR menu<small>Table tents and signage</small></a></div></div>' +
      '<div class="grid g2"><div class="panel"><div class="panel-head"><h2>Coming up</h2><a href="#calendar">Calendar</a></div><ul class="list">' + (soon || '<li class="muted">Nothing scheduled.</li>') + '</ul></div>' +
      '<div class="panel"><div class="panel-head"><h2>Recent changes</h2></div><ul class="list">' + (log || '<li class="muted">No changes yet in this browser. Edit a price or mark a dish unavailable to see it logged here.</li>') + '</ul></div></div>';
  };

  /* ---------- MENU MANAGER ---------- */
  function rowHTML(i, idx, n) {
    var id = i.id, sel = A.ui.sel[id] ? ' checked' : '';
    return '<tr class="' + (i.avail ? '' : 'off') + '" data-id="' + id + '" draggable="true">' +
      '<td><span class="grip" aria-hidden="true">⋮⋮</span><input type="checkbox" data-ch="sel" data-id="' + id + '"' + sel + ' aria-label="Select ' + esc(i.name) + '"></td>' +
      '<td class="hide-m">' + A.photo(i.photo) + '</td>' +
      '<td class="c-name"><span class="nm">' + esc(i.name) + '</span>' + (i.hidden ? ' <span class="chip">Hidden</span>' : '') + (i.chef ? ' <span class="chip dark">Chef’s pick</span>' : '') + (i.popular ? ' <span class="chip">Popular</span>' : '') + (i.seasonal ? ' <span class="chip">Seasonal</span>' : '') +
      '<div class="ds hide-m">' + esc(i.desc) + '</div></td>' +
      '<td class="right" data-l="Price">' + (i.wine ? '<span class="muted nowrap">' + [i.wine.glass, i.wine.bottle].filter(function (x) { return x != null; }).map(N.price).join(' / ') + '</span>' : (i.opts && i.opts.length && i.price == null ? '<span class="muted nowrap">' + i.opts.map(function (o) { return N.price(o.price); }).join(' / ') + '</span>' :
        '<label class="sr" for="p-' + id + '">Price for ' + esc(i.name) + '</label><input class="p" id="p-' + id + '" type="number" step="0.01" min="0" inputmode="decimal" value="' + (i.price == null ? '' : i.price) + '" data-ch="price" data-id="' + id + '">')) + '</td>' +
      '<td><label class="switch"><input type="checkbox" data-ch="avail" data-id="' + id + '"' + (i.avail ? ' checked' : '') + '><i></i><span class="sr">' + esc(i.name) + ' available</span></label></td>' +
      '<td class="nowrap right"><button class="icon-btn hide-m" data-act="up" data-id="' + id + '" aria-label="Move ' + esc(i.name) + ' up"' + (idx === 0 ? ' disabled' : '') + '>↑</button> <button class="icon-btn hide-m" data-act="down" data-id="' + id + '" aria-label="Move ' + esc(i.name) + ' down"' + (idx === n - 1 ? ' disabled' : '') + '>↓</button> ' +
      '<button class="btn sm ghost" data-act="item-edit" data-id="' + id + '">Edit</button></td></tr>';
  }
  A.views.menu = function () {
    var s = N.get(), ui = A.ui, menus = s.draft.menus, m = N.menu(ui.menu, 'draft') || menus[0]; ui.menu = m.id;
    var list = N.itemsOf(m.id, 'draft'), q = ui.mq.toLowerCase();
    var keep = function (i) { if (q && !N.matches(i, q)) return false; if (ui.mfilter === 'out') return !i.avail; if (ui.mfilter === 'hidden') return i.hidden; if (ui.mfilter === 'featured') return i.chef || i.feature || i.popular; return true; };
    var body = m.sections.map(function (sec) {
      var its = list.filter(function (i) { return i.sec === sec.id; }), shown = its.filter(keep);
      if (!shown.length && (q || ui.mfilter !== 'all')) return '';
      return '<div class="sec-h"><h3>' + esc(sec.name) + '</h3><div class="row"><span class="muted">' + its.length + ' item' + (its.length === 1 ? '' : 's') + '</span><button class="btn sm ghost" data-act="item-new" data-sec="' + sec.id + '">Add item</button></div></div>' +
        '<div class="tbl-wrap"><table class="t fix"><thead><tr><th class="c-sel"><span class="sr">Select</span></th><th class="hide-m c-ph">Photo</th><th>Dish</th><th class="right c-pr">Price</th><th class="c-av">Available</th><th class="right c-act">Order and edit</th></tr></thead><tbody data-sec="' + sec.id + '">' +
        shown.map(function (i) { return rowHTML(i, its.indexOf(i), its.length); }).join('') + '</tbody></table></div>';
    }).join('');
    var selIds = Object.keys(ui.sel).filter(function (k) { return ui.sel[k]; });
    var allSecs = []; menus.forEach(function (mm) { mm.sections.forEach(function (sc) { allSecs.push('<option value="' + mm.id + '|' + sc.id + '">' + esc(mm.name + ' / ' + sc.name) + '</option>'); }); });
    var bulk = selIds.length ? '<div class="bulk" role="region" aria-label="Bulk edit"><strong>' + selIds.length + ' selected</strong>' +
      '<select id="b-mode" aria-label="Price change type"><option value="add">Raise by $</option><option value="sub">Lower by $</option><option value="pct">Raise by %</option><option value="pctd">Lower by %</option></select><input id="b-amt" type="number" step="0.01" min="0" value="1" aria-label="Amount"><button class="btn sm" data-act="bulk-price">Apply price change</button>' +
      '<button class="btn sm ghost" data-act="bulk-avail" data-v="0">Mark unavailable</button><button class="btn sm ghost" data-act="bulk-avail" data-v="1">Mark available</button><button class="btn sm ghost" data-act="bulk-hide" data-v="1">Hide</button><button class="btn sm ghost" data-act="bulk-hide" data-v="0">Show</button>' +
      '<select id="b-move" aria-label="Move to category"><option value="">Move to…</option>' + allSecs.join('') + '</select><button class="btn sm ghost" data-act="bulk-move">Move</button><button class="btn sm ghost" data-act="sel-clear">Clear</button></div>' : '';
    var prevUrl = (m.kind === 'bar' || m.kind === 'wine' ? 'wine.html?preview=draft' : 'menu.html?preview=draft&m=' + m.id);
    return '<div class="row between" style="margin-bottom:14px"><div class="row"><label class="sr" for="mm-menu">Menu</label><select id="mm-menu" data-ch="mm-menu" style="width:auto">' + menus.map(function (x) { return '<option value="' + x.id + '"' + (x.id === m.id ? ' selected' : '') + '>' + esc(x.name) + ' (' + N.menuState(x, N.today()) + ')</option>'; }).join('') + '</select>' +
      '<label class="sr" for="mm-q">Search items</label><input id="mm-q" type="search" placeholder="Search this menu" value="' + esc(ui.mq) + '" data-in="mm-q" style="width:220px">' +
      '<div class="seg" role="group" aria-label="Filter">' + [['all', 'All'], ['out', 'Unavailable'], ['hidden', 'Hidden'], ['featured', 'Featured']].map(function (f) { return '<button data-act="mm-filter" data-f="' + f[0] + '" aria-pressed="' + (ui.mfilter === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="row"><button class="btn sm ghost" data-act="preview-toggle" aria-pressed="' + ui.preview + '">' + (ui.preview ? 'Hide preview' : 'Preview as a guest') + '</button><a class="btn sm ghost" href="#schedule">Menus and schedule</a></div></div>' +
      '<p class="muted" style="font-size:.88rem">Price, wording and order changes wait in a draft until you publish. Availability switches are live at once, so the dining room and the website never disagree. Dietary tags should only be added once management has confirmed them.</p>' +
      '<div class="mm' + (ui.preview ? ' with-prev' : '') + '"><div id="mm-body">' + (body || '<p class="panel muted">No items match.</p>') + bulk + '</div>' +
      (ui.preview ? '<aside class="prev" aria-label="Guest preview"><div class="prev-head"><span>Guest preview of the draft</span><a href="' + prevUrl + '" target="_blank" rel="noopener">Open full size</a></div><iframe title="Draft menu preview" src="' + prevUrl + '"></iframe></aside>' : '') + '</div>';
  };
  var dragId = null;
  A.mounts.menu = function () {
    $$('#mm-body tr[draggable]').forEach(function (tr) {
      tr.addEventListener('dragstart', function (e) { dragId = tr.dataset.id; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) {} });
      tr.addEventListener('dragover', function (e) { if (dragId && dragId !== tr.dataset.id) { e.preventDefault(); tr.classList.add('drag-over'); } });
      tr.addEventListener('dragleave', function () { tr.classList.remove('drag-over'); });
      tr.addEventListener('drop', function (e) { e.preventDefault(); tr.classList.remove('drag-over'); if (dragId) moveBefore(dragId, tr.dataset.id); dragId = null; });
    });
  };
  function resequence(d, menuId, orderedIds) { var n = 0; orderedIds.forEach(function (id) { var it = d.items.filter(function (i) { return i.id === id; })[0]; if (it) it.order = ++n; }); }
  function moveBefore(fromId, toId) {
    A.draft(function (d) {
      var from = d.items.filter(function (i) { return i.id === fromId; })[0], to = d.items.filter(function (i) { return i.id === toId; })[0]; if (!from || !to) return;
      from.sec = to.sec; from.menu = to.menu;
      var ids = d.items.filter(function (i) { return i.menu === to.menu; }).sort(function (a, b) { return a.order - b.order; }).map(function (i) { return i.id; }).filter(function (x) { return x !== fromId; });
      ids.splice(ids.indexOf(toId), 0, fromId); resequence(d, to.menu, ids);
    }, 'Reordered ' + N.item(fromId, 'draft').name + ' (draft)');
  }
  function nudge(id, dir) {
    A.draft(function (d) {
      var it = d.items.filter(function (i) { return i.id === id; })[0];
      var sec = d.items.filter(function (i) { return i.menu === it.menu && i.sec === it.sec; }).sort(function (a, b) { return a.order - b.order; });
      var k = sec.indexOf(it), other = sec[k + dir]; if (!other) return; var t = it.order; it.order = other.order; other.order = t;
    }, 'Reordered ' + N.item(id, 'draft').name + ' (draft)');
    var b = $('[data-act="' + (dir < 0 ? 'up' : 'down') + '"][data-id="' + id + '"]'); if (b && !b.disabled) b.focus();
  }
  A.acts.up = function (el) { nudge(el.dataset.id, -1); }; A.acts.down = function (el) { nudge(el.dataset.id, 1); };
  A.changes['mm-menu'] = function (el) { A.ui.menu = el.value; A.ui.sel = {}; A.ui.mq = ''; render(false); };
  A.changes['mm-q'] = function (el) { A.ui.mq = el.value; var pos = el.selectionStart; render(false); var n = $('#mm-q'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
  A.acts['mm-filter'] = function (el) { A.ui.mfilter = el.dataset.f; render(false); };
  A.changes.sel = function (el) { A.ui.sel[el.dataset.id] = el.checked; render(false); var n = $('[data-ch="sel"][data-id="' + el.dataset.id + '"]'); if (n) n.focus(); };
  A.acts['sel-clear'] = function () { A.ui.sel = {}; render(false); };
  A.changes.price = function (el) {
    var v = A.num(el.value), id = el.dataset.id, it = N.item(id, 'draft'); if (!it || v === it.price) return;
    A.draft(function (d) { d.items.forEach(function (i) { if (i.id === id) i.price = v; }); }, it.name + ': price changed to ' + (v == null ? 'none' : '$' + N.price(v)) + ' (draft)');
    A.toast('Price saved to the draft. Publish to update the website.');
  };
  A.changes.avail = function (el) {
    var id = el.dataset.id, on = el.checked, it = N.item(id, 'draft');
    N.instant(id, function (i) { i.avail = on; }, it.name + (on ? ' is available again' : ' marked temporarily unavailable'));
    A.toast(it.name + (on ? ' is back on the menu.' : ' is marked unavailable on the website now.'));
  };
  function selected() { return Object.keys(A.ui.sel).filter(function (k) { return A.ui.sel[k]; }); }
  A.acts['bulk-price'] = function () {
    var mode = $('#b-mode').value, amt = parseFloat($('#b-amt').value); if (!(amt > 0)) return A.toast('Enter an amount greater than zero.');
    var ids = selected(), n = 0;
    var f = function (p) { if (p == null) return p; var v = mode === 'add' ? p + amt : mode === 'sub' ? p - amt : mode === 'pct' ? p * (1 + amt / 100) : p * (1 - amt / 100); if (mode === 'pct' || mode === 'pctd') v = Math.round(v * 2) / 2; return Math.max(0, Math.round(v * 100) / 100); };
    A.draft(function (d) { d.items.forEach(function (i) { if (ids.indexOf(i.id) < 0) return; n++; if (i.wine) { i.wine.glass = f(i.wine.glass); i.wine.bottle = f(i.wine.bottle); } else { i.price = f(i.price); (i.opts || []).forEach(function (o) { if (i.price == null) o.price = f(o.price); }); } }); },
      'Bulk price change on ' + ids.length + ' items (draft)');
    A.toast(n + ' prices changed in the draft' + (/pct/.test(mode) ? ', rounded to the nearest 50 cents' : '') + '.');
  };
  A.acts['bulk-avail'] = function (el) { var on = el.dataset.v === '1', ids = selected(); N.update(function (s) { [s.draft.items, s.published.items].forEach(function (l) { l.forEach(function (i) { if (ids.indexOf(i.id) > -1) i.avail = on; }); }); }, ids.length + ' items marked ' + (on ? 'available' : 'temporarily unavailable')); A.toast(ids.length + ' items are ' + (on ? 'available' : 'unavailable') + ' on the website now.'); };
  A.acts['bulk-hide'] = function (el) { var on = el.dataset.v === '1', ids = selected(); A.draft(function (d) { d.items.forEach(function (i) { if (ids.indexOf(i.id) > -1) i.hidden = on; }); }, ids.length + ' items ' + (on ? 'hidden' : 'shown') + ' (draft)'); A.toast('Saved to the draft.'); };
  A.acts['bulk-move'] = function () { var v = $('#b-move').value; if (!v) return A.toast('Choose a category first.'); var p = v.split('|'), ids = selected();
    A.draft(function (d) { var max = Math.max.apply(null, d.items.filter(function (i) { return i.menu === p[0]; }).map(function (i) { return i.order; }).concat([0])); d.items.forEach(function (i) { if (ids.indexOf(i.id) > -1) { i.menu = p[0]; i.sec = p[1]; i.order = ++max; } }); }, ids.length + ' items moved to another category (draft)');
    A.ui.sel = {}; A.toast('Moved in the draft.'); };

  /* ---------- item editor (dishes, drinks, wines) ---------- */
  A.editItem = function (id, secId, menuId) {
    var s = N.get(), isNew = !id, it = isNew ? { id: '', menu: menuId || A.ui.menu, sec: secId, name: '', it: '', desc: '', price: null, photo: '', popular: false, chef: false, seasonal: false, feature: false, diet: [], avail: true, hidden: false, opts: [], wine: null } : N.clone(N.item(id, 'draft'));
    var m = N.menu(it.menu, 'draft'), sec = m.sections.filter(function (x) { return x.id === it.sec; })[0] || {};
    if (isNew && sec.wine) it.wine = { type: 'Red', region: '', country: 'Italy', grape: '', vintage: '', size: '', glass: null, hh: null, bottle: null, bin: '', pairing: '' };
    var w = it.wine, secs = []; s.draft.menus.forEach(function (mm) { mm.sections.forEach(function (sc) { secs.push('<option value="' + mm.id + '|' + sc.id + '"' + (mm.id === it.menu && sc.id === it.sec ? ' selected' : '') + '>' + esc(mm.name + ' / ' + sc.name) + '</option>'); }); });
    var inp = function (n, l, v, t, x) { return '<div class="fld"><label for="e-' + n + '">' + l + '</label><input id="e-' + n + '" name="' + n + '" type="' + (t || 'text') + '" value="' + esc(v == null ? '' : v) + '"' + (x || '') + '></div>'; };
    var html = '<form class="f" id="item-form" data-id="' + (id || '') + '">' + inp('name', w ? 'Wine name' : 'Dish name', it.name, 'text', ' required') +
      (w ? '' : inp('it', 'Italian name <small>(optional, shown in italics)</small>', it.it)) +
      '<div class="fld"><label for="e-desc">' + (w ? 'Blend or description <small>(only verified wording)</small>' : (/^c-/.test(it.sec) ? 'Ingredients' : 'Description')) + '</label><textarea id="e-desc" name="desc">' + esc(it.desc) + '</textarea></div>' +
      (w ? '<div class="f3">' + inp('glass', 'Glass', w.glass, 'number', ' step="0.01" min="0"') + inp('hh', 'Happy Hour', w.hh, 'number', ' step="0.01" min="0"') + inp('bottle', 'Bottle', w.bottle, 'number', ' step="0.01" min="0"') + '</div>' +
        '<div class="f2"><div class="fld"><label for="e-wtype">Type</label><select id="e-wtype" name="wtype">' + ['Sparkling', 'White', 'Rosé', 'Red'].map(function (t) { return '<option' + (w.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' + inp('vintage', 'Vintage', w.vintage) + '</div>' +
        '<div class="f2">' + inp('region', 'Region', w.region) + inp('country', 'Country', w.country) + '</div><div class="f3">' + inp('grape', 'Grape', w.grape) + inp('size', 'Size', w.size) + inp('bin', 'Bin number', w.bin) + '</div>' +
        '<div class="fld"><label for="e-pairing">Approved food pairing <small>(optional, shown to guests when filled in)</small></label><input id="e-pairing" name="pairing" type="text" value="' + esc(w.pairing) + '" placeholder="Left blank until the chef approves one"></div>'
        : '<div class="f2">' + inp('price', 'Price', it.price, 'number', ' step="0.01" min="0" inputmode="decimal"') + '<div class="fld"><label for="e-opts">Options or add-ons <small>(one per line: label = price)</small></label><textarea id="e-opts" name="opts" style="min-height:42px">' + esc((it.opts || []).map(function (o) { return o.label + ' = ' + o.price; }).join('\n')) + '</textarea></div></div>') +
      '<div class="fld"><label for="e-sec">Category</label><select id="e-sec" name="sec">' + secs.join('') + '</select></div>' +
      (w ? '' : '<div class="fld"><span class="l">Photograph</span><div class="photo-pick"><span id="e-photo-prev">' + (it.photo ? A.photo(it.photo, 'x') : '<span class="muted">No photo</span>') + '</span><input type="hidden" name="photo" id="e-photo" value="' + esc(it.photo) + '">' +
        '<label class="btn sm ghost">Upload or replace<input type="file" accept="image/*" class="sr" data-ch="item-photo"></label><button type="button" class="btn sm ghost" data-act="item-photo-clear">Remove</button></div><small>Uploads are resized and kept in this browser only.</small></div>') +
      '<fieldset><legend>Labels</legend><div class="checks"><label><input type="checkbox" name="chef"' + (it.chef ? ' checked' : '') + '> Chef’s recommendation</label><label><input type="checkbox" name="popular"' + (it.popular ? ' checked' : '') + '> Most popular</label>' +
      '<label><input type="checkbox" name="seasonal"' + (it.seasonal ? ' checked' : '') + '> Seasonal</label>' + (w ? '' : '<label><input type="checkbox" name="feature"' + (it.feature ? ' checked' : '') + '> Feature on the homepage</label>') + '</div></fieldset>' +
      '<fieldset><legend>Dietary information <small class="muted" style="font-weight:400">Only tick what management has confirmed. Nothing is inferred from the dish name.</small></legend><div class="checks">' + N.SEED.DIET.map(function (d) { return '<label><input type="checkbox" name="diet" data-multi="1" value="' + d + '"' + ((it.diet || []).indexOf(d) > -1 ? ' checked' : '') + '> ' + d + '</label>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Visibility</legend><div class="checks"><label><input type="checkbox" name="avail"' + (it.avail ? ' checked' : '') + '> Available tonight</label><label><input type="checkbox" name="hidden"' + (it.hidden ? ' checked' : '') + '> Hidden from the menu (for example, out of season)</label></div></fieldset>' +
      '<div class="drawer-foot"><div class="row">' + (isNew ? '' : '<button type="button" class="btn sm ghost" data-act="item-dup" data-id="' + id + '">Duplicate</button><button type="button" class="btn sm danger" data-act="item-del" data-id="' + id + '">Delete</button>') + '</div><div class="row"><button type="button" class="btn ghost" data-act="drawer-close">Cancel</button><button class="btn" type="submit">Save to draft</button></div></div></form>';
    A.drawer(isNew ? 'Add an item to ' + (sec.name || 'the menu') : 'Edit ' + it.name, html, function (root) {
      $('#item-form').addEventListener('submit', function (e) {
        e.preventDefault(); var v = A.val(e.target); if (!v.name) return A.toast('Give the item a name.');
        var p = v.sec.split('|');
        A.draft(function (d) {
          var t = isNew ? null : d.items.filter(function (i) { return i.id === id; })[0];
          if (!t) { t = it; t.id = N.uid('i'); t.order = Math.max.apply(null, d.items.map(function (i) { return i.order; }).concat([0])) + 1; d.items.push(t); }
          if (t.menu !== p[0] || t.sec !== p[1]) { t.order = Math.max.apply(null, d.items.filter(function (i) { return i.menu === p[0]; }).map(function (i) { return i.order; }).concat([0])) + 1; }
          t.name = v.name; t.desc = v.desc; t.menu = p[0]; t.sec = p[1]; t.chef = v.chef; t.popular = v.popular; t.seasonal = v.seasonal; t.diet = v.diet || []; t.hidden = v.hidden; t.avail = v.avail;
          if (t.wine) { t.wine.glass = A.num(v.glass); t.wine.hh = A.num(v.hh); t.wine.bottle = A.num(v.bottle); t.wine.type = v.wtype; t.wine.vintage = v.vintage; t.wine.region = v.region; t.wine.country = v.country; t.wine.grape = v.grape; t.wine.size = v.size; t.wine.bin = v.bin; t.wine.pairing = v.pairing; }
          else { t.it = v.it; t.price = A.num(v.price); t.photo = v.photo; t.feature = v.feature;
            t.opts = (v.opts || '').split('\n').map(function (l) { var x = l.split('='); return x.length > 1 && x[0].trim() ? { label: x[0].trim(), price: A.num(x[1]) } : null; }).filter(Boolean); }
        }, (isNew ? 'Added ' : 'Edited ') + v.name + ' (draft)');
        // availability is operational: mirror it to the published menu right away for existing items
        if (!isNew) { var pubIt = N.item(id); if (pubIt && pubIt.avail !== v.avail) N.instant(id, function (i) { i.avail = v.avail; }, v.name + (v.avail ? ' is available again' : ' marked temporarily unavailable')); }
        A.closeDrawer(); A.toast('Saved to the draft. Publish when you are ready.'); render(false);
      });
    });
  };
  A.acts['item-edit'] = function (el) { A.editItem(el.dataset.id); };
  A.acts['item-new'] = function (el) { A.editItem(null, el.dataset.sec, el.dataset.menu); };
  A.acts['drawer-close'] = function () { A.closeDrawer(); };
  A.acts['item-dup'] = function (el) { var src = N.item(el.dataset.id, 'draft'); A.draft(function (d) { var c = N.clone(src); c.id = N.uid('i'); c.name = src.name + ' (copy)'; c.order = src.order + 0.5; d.items.push(c); var ids = d.items.filter(function (i) { return i.menu === c.menu; }).sort(function (a, b) { return a.order - b.order; }).map(function (i) { return i.id; }); resequence(d, c.menu, ids); }, 'Duplicated ' + src.name + ' (draft)'); A.closeDrawer(); A.toast('Copy added to the draft.'); render(false); };
  A.acts['item-del'] = function (el) { var src = N.item(el.dataset.id, 'draft'); if (!confirm('Delete ' + src.name + ' from the draft menu? Hiding it keeps it for later.')) return; A.draft(function (d) { d.items = d.items.filter(function (i) { return i.id !== src.id; }); }, 'Deleted ' + src.name + ' (draft)'); A.closeDrawer(); render(false); };
  A.changes['item-photo'] = function (el) { A.readImage(el.files[0], 1000, function (url) { $('#e-photo').value = url; $('#e-photo-prev').innerHTML = '<img class="x" src="' + url + '" alt="">'; }); };
  A.acts['item-photo-clear'] = function () { $('#e-photo').value = ''; $('#e-photo-prev').innerHTML = '<span class="muted">No photo</span>'; };

  /* ---------- MENU SCHEDULING ---------- */
  A.views.schedule = function () {
    var s = N.get(), day = N.today(), menus = s.draft.menus;
    var rows = menus.map(function (m) {
      var st = N.menuState(m, day), n = s.draft.items.filter(function (i) { return i.menu === m.id; }).length;
      return '<tr><td><span class="nm">' + esc(m.name) + '</span><div class="ds">' + esc(m.when || ({ dinner: 'Served nightly', bar: 'Bar & Deck', wine: 'By the bottle' }[m.kind] || '')) + (m.demo ? ' <span class="demo">Demo</span>' : '') + '</div></td><td>' + A.stateChip(st) + '</td>' +
        '<td><label class="sr" for="st-' + m.id + '">Status of ' + esc(m.name) + '</label><select id="st-' + m.id + '" data-ch="m-status" data-id="' + m.id + '" style="width:auto"><option value="active"' + (m.status !== 'draft' && m.status !== 'archived' ? ' selected' : '') + '>Published</option><option value="draft"' + (m.status === 'draft' ? ' selected' : '') + '>Draft</option><option value="archived"' + (m.status === 'archived' ? ' selected' : '') + '>Archived</option></select></td>' +
        '<td><label class="sr" for="pa-' + m.id + '">Start date</label><input id="pa-' + m.id + '" type="date" value="' + esc(m.publishAt) + '" data-ch="m-date" data-k="publishAt" data-id="' + m.id + '" style="width:150px"></td>' +
        '<td><label class="sr" for="ea-' + m.id + '">End date</label><input id="ea-' + m.id + '" type="date" value="' + esc(m.expireAt) + '" data-ch="m-date" data-k="expireAt" data-id="' + m.id + '" style="width:150px"></td>' +
        '<td class="right hide-m">' + n + '</td><td class="right nowrap"><button class="btn sm ghost" data-act="m-open" data-id="' + m.id + '">Edit items</button> <button class="btn sm ghost" data-act="m-dup" data-id="' + m.id + '">Duplicate</button></td></tr>';
    }).join('');
    // eight-week timeline
    var start = day, total = 56, tl = menus.filter(function (m) { return m.status !== 'archived' && m.status !== 'draft'; }).map(function (m) {
      var a = m.publishAt && m.publishAt > start ? m.publishAt : start, b = m.expireAt || N.addDays(start, total);
      var da = Math.max(0, Math.round((Date.parse(a) - Date.parse(start)) / 864e5)), db = Math.min(total, Math.round((Date.parse(b) - Date.parse(start)) / 864e5) + 1);
      if (db <= 0 || da >= total) return '';
      return '<div class="tl-row"><span>' + esc(m.name) + '</span><div class="tl-track"><i class="' + (m.expireAt ? 'sch' : '') + '" style="left:' + (da / total * 100) + '%;width:' + ((db - da) / total * 100) + '%"></i></div></div>';
    }).join('');
    var vers = s.versions.map(function (v, i) { return '<li><span>' + esc(v.note) + '<br><span class="muted">Menu as it stood before this publish</span></span><span class="row"><span class="t">' + esc(A.when(v.ts)) + '</span><button class="btn sm ghost" data-act="v-restore" data-i="' + i + '">Load into draft</button></span></li>'; }).join('');
    return '<div class="panel"><div class="panel-head"><h2>Menus</h2><button class="btn sm" data-act="m-new">Create a special dining menu</button></div>' +
      '<p class="muted" style="font-size:.88rem">A published menu with dates switches itself on at its start date and retires after its end date. Schedule changes are part of the draft until you publish.</p>' +
      '<div class="tbl-wrap"><table class="t"><thead><tr><th>Menu</th><th>Right now</th><th>Status</th><th>Starts</th><th>Ends</th><th class="right hide-m">Items</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '<div class="grid g2"><div class="panel"><h2>Next eight weeks</h2><p class="muted" style="font-size:.84rem">From ' + esc(N.fmtDate(start, { short: true })) + '. Gold bars end on a set date.</p><div class="tl">' + tl + '</div></div>' +
      '<div class="panel"><h2>Version history</h2><ul class="list">' + (vers || '<li class="muted">Each publish keeps the previous menu here so it can be brought back.</li>') + '</ul></div></div>';
  };
  A.changes['m-status'] = function (el) { var id = el.dataset.id, v = el.value; A.draft(function (d) { d.menus.forEach(function (m) { if (m.id === id) m.status = v === 'active' ? (m.publishAt || m.expireAt ? 'scheduled' : 'active') : v; }); }, N.menu(id, 'draft').name + ' set to ' + (v === 'active' ? 'published' : v) + ' (draft)'); };
  A.changes['m-date'] = function (el) { var id = el.dataset.id, k = el.dataset.k, v = el.value; A.draft(function (d) { d.menus.forEach(function (m) { if (m.id === id) { m[k] = v; if (m.status === 'active' && (m.publishAt || m.expireAt)) m.status = 'scheduled'; } }); }, N.menu(id, 'draft').name + ': ' + (k === 'publishAt' ? 'start' : 'end') + ' date ' + (v ? 'set to ' + N.fmtDate(v, { short: true }) : 'cleared') + ' (draft)'); };
  A.acts['m-open'] = function (el) { A.ui.menu = el.dataset.id; A.ui.mq = ''; A.ui.mfilter = 'all'; A.go('menu'); };
  function copyMenu(d, src, name, extra) {
    var id = N.uid('menu'), map = {}, m = N.clone(src); m.id = id; m.name = name; m.kind = 'special'; m.status = 'draft'; m.publishAt = ''; m.expireAt = ''; m.demo = true; m.source = 'Created in the demonstration dashboard';
    m.sections.forEach(function (sc) { var nid = N.uid('s'); map[sc.id] = nid; sc.id = nid; delete sc.group; });
    for (var k in extra) m[k] = extra[k];
    d.menus.push(m);
    d.items.filter(function (i) { return i.menu === src.id; }).forEach(function (i) { var c = N.clone(i); c.id = N.uid('i'); c.menu = id; c.sec = map[i.sec]; d.items.push(c); });
    return id;
  }
  A.acts['m-dup'] = function (el) { var src = N.menu(el.dataset.id, 'draft'), nid; A.draft(function (d) { nid = copyMenu(d, src, src.name + ' (copy)', { when: src.when || '' }); }, 'Duplicated ' + src.name + ' as a draft menu'); A.toast('Copy created as a draft menu. Rename it and set its dates.'); };
  A.acts['m-new'] = function () {
    var s = N.get();
    A.drawer('Create a special dining menu', '<form class="f" id="m-form"><div class="fld"><label for="n-name">Menu name</label><input id="n-name" name="name" type="text" placeholder="For example, Valentine’s Dinner" required></div>' +
      '<div class="fld"><label for="n-when">When it is served <small>(shown to guests)</small></label><input id="n-when" name="when" type="text" placeholder="For example, February 14, 2027"></div>' +
      '<div class="f3"><div class="fld"><label for="n-price">Price per guest <small>(optional)</small></label><input id="n-price" name="price" type="number" step="0.01" min="0"></div><div class="fld"><label for="n-pa">Starts</label><input id="n-pa" name="publishAt" type="date"></div><div class="fld"><label for="n-ea">Ends</label><input id="n-ea" name="expireAt" type="date"></div></div>' +
      '<div class="fld"><label for="n-from">Start from</label><select id="n-from" name="from"><option value="">A blank three course menu</option>' + s.draft.menus.map(function (m) { return '<option value="' + m.id + '">A copy of ' + esc(m.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="fld"><label for="n-intro">Introduction <small>(optional)</small></label><textarea id="n-intro" name="intro"></textarea></div>' +
      '<p class="muted" style="font-size:.86rem">New menus are created as drafts and are marked as demonstration entries.</p>' +
      '<div class="drawer-foot"><span></span><div class="row"><button type="button" class="btn ghost" data-act="drawer-close">Cancel</button><button class="btn" type="submit">Create draft menu</button></div></div></form>', function () {
      $('#m-form').addEventListener('submit', function (e) { e.preventDefault(); var v = A.val(e.target), nid; if (!v.name) return A.toast('Name the menu.');
        A.draft(function (d) { var extra = { when: v.when, price: A.num(v.price), publishAt: v.publishAt, expireAt: v.expireAt, intro: v.intro, notes: [] };
          if (v.from) nid = copyMenu(d, d.menus.filter(function (m) { return m.id === v.from; })[0], v.name, extra);
          else { nid = N.uid('menu'); var m = { id: nid, name: v.name, kind: 'special', status: 'draft', demo: true, source: 'Created in the demonstration dashboard', sections: ['First course', 'Main course', 'Dessert course'].map(function (n) { return { id: N.uid('s'), name: n, sub: 'Select one' }; }) }; for (var k in extra) m[k] = extra[k]; d.menus.push(m); } }, 'Created draft menu: ' + v.name);
        A.closeDrawer(); A.ui.menu = nid; A.toast('Draft menu created. Add its dishes, then set it to Published.'); A.go('menu'); });
    });
  };
  A.acts['v-restore'] = function (el) { if (confirm('Load this earlier version into the draft? You can still review it before publishing.')) { N.restore(+el.dataset.i); A.toast('Earlier version loaded into the draft.'); } };

  /* ---------- WINE & BAR ---------- */
  function wineChecks() {
    var items = N.get().draft.items.filter(function (i) { return i.wine && i.wine.bottle != null; }), norm = function (s) { return s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }, seen = {}, out = [];
    items.forEach(function (i) { var k = norm(i.name) + '|' + i.wine.vintage; if (seen[k] && seen[k].wine.bottle !== i.wine.bottle) out.push([seen[k], i]); else seen[k] = i; });
    return out;
  }
  A.views.wine = function () {
    var s = N.get(), ui = A.ui, menus = ['bar', 'winelist'].map(function (id) { return N.menu(id, 'draft'); }).filter(Boolean);
    var secs = []; menus.forEach(function (m) { m.sections.forEach(function (sc) { secs.push({ m: m, sc: sc }); }); });
    var groups = []; secs.forEach(function (x) { var g = x.sc.group || x.m.name; if (groups.indexOf(g) < 0) groups.push(g); });
    var q = (ui.wq || '').toLowerCase();
    var body = secs.filter(function (x) { return ui.wsec === 'all' || (x.sc.group || x.m.name) === ui.wsec; }).map(function (x) {
      var its = N.itemsOf(x.m.id, 'draft').filter(function (i) { return i.sec === x.sc.id && (!q || N.matches(i, q)); }); if (!its.length && q) return '';
      var isWine = !!x.sc.wine, isList = !!x.sc.list;
      var head = isWine ? '<th>Wine</th><th class="hide-m c-meta">Region and vintage</th><th class="right c-pr">Glass</th><th class="right c-pr">Happy Hr</th><th class="right c-pr">Bottle</th><th class="c-av">Available</th><th class="c-ed"></th>' : '<th>' + (isList ? 'Category' : 'Drink') + '</th><th class="hide-m" style="width:40%">' + (isList ? 'Labels poured' : 'Ingredients') + '</th>' + (isList ? '' : '<th class="right c-pr">Price</th>') + '<th class="c-av">Available</th><th class="c-ed"></th>';
      var rows = its.map(function (i) {
        var w = i.wine, id = i.id, num = function (k, v) { return '<td class="right" data-l="' + ({ glass: 'Glass', hh: 'Happy Hr', bottle: 'Bottle' })[k] + '"><label class="sr" for="' + k + id + '">' + k + ' price for ' + esc(i.name) + '</label><input class="p" id="' + k + id + '" type="number" step="0.01" min="0" inputmode="decimal" value="' + (v == null ? '' : v) + '" data-ch="wprice" data-k="' + k + '" data-id="' + id + '"></td>'; };
        return '<tr class="' + (i.avail ? '' : 'off') + '"><td class="c-name"><span class="nm">' + esc(i.name) + '</span>' + (w && w.bin ? ' <span class="chip">Bin ' + esc(w.bin) + '</span>' : '') + (i.hidden ? ' <span class="chip">Hidden</span>' : '') + (i.seasonal ? ' <span class="chip">Seasonal</span>' : '') + (w && w.pairing ? '<div class="ds">Pairs with: ' + esc(w.pairing) + '</div>' : '') + '</td>' +
          (w ? '<td class="hide-m ds">' + esc([w.region, w.country, w.vintage].filter(Boolean).join(', ')) + (w.grape ? '<br>' + esc(w.grape) : '') + '</td>' + num('glass', w.glass) + num('hh', w.hh) + num('bottle', w.bottle)
            : '<td class="hide-m ds">' + esc(i.desc) + '</td>' + (isList ? '' : '<td class="right" data-l="Price"><label class="sr" for="p-' + id + '">Price for ' + esc(i.name) + '</label><input class="p" id="p-' + id + '" type="number" step="0.01" min="0" value="' + (i.price == null ? '' : i.price) + '" data-ch="price" data-id="' + id + '"></td>')) +
          '<td><label class="switch"><input type="checkbox" data-ch="avail" data-id="' + id + '"' + (i.avail ? ' checked' : '') + '><i></i><span class="sr">' + esc(i.name) + ' available</span></label></td><td class="right"><button class="btn sm ghost" data-act="item-edit" data-id="' + id + '">Edit</button></td></tr>';
      }).join('');
      return '<div class="sec-h"><h3>' + esc(x.sc.name) + '</h3><div class="row"><span class="muted">' + esc(x.sc.group || '') + '</span><button class="btn sm ghost" data-act="item-new" data-sec="' + x.sc.id + '" data-menu="' + x.m.id + '">Add</button></div></div><div class="tbl-wrap"><table class="t fix"><thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    }).join('');
    var checks = wineChecks().map(function (p) { return '<li><span><strong>' + esc(p[0].name) + ' ' + esc(p[0].wine.vintage) + '</strong> is $' + N.price(p[0].wine.bottle) + ' a bottle in ' + esc(A.secName(p[0])) + ' (' + esc(N.menu(p[0].menu, 'draft').name) + ') and $' + N.price(p[1].wine.bottle) + ' in ' + esc(N.menu(p[1].menu, 'draft').name) + '.</span><button class="btn sm ghost" data-act="item-edit" data-id="' + p[1].id + '">Review</button></li>'; }).join('');
    var prevUrl = 'wine.html?preview=draft';
    return '<div class="row between" style="margin-bottom:14px"><div class="row"><div class="seg" role="group" aria-label="Section">' + ['all'].concat(groups).map(function (g) { return '<button data-act="w-sec" data-g="' + esc(g) + '" aria-pressed="' + (ui.wsec === g) + '">' + (g === 'all' ? 'Everything' : esc(g)) + '</button>'; }).join('') + '</div>' +
      '<label class="sr" for="w-q">Search wines and drinks</label><input id="w-q" type="search" placeholder="Search wines and drinks" value="' + esc(ui.wq || '') + '" data-in="w-q" style="width:230px"></div><button class="btn sm ghost" data-act="preview-toggle" aria-pressed="' + ui.preview + '">' + (ui.preview ? 'Hide preview' : 'Preview as a guest') + '</button></div>' +
      (checks ? '<div class="panel" style="border-color:#c79a00"><h2>Worth a look</h2><p class="muted" style="font-size:.88rem">Found by comparing the glass list with the bottle list. On paper menus these lived in separate documents.</p><ul class="list">' + checks + '</ul></div>' : '') +
      '<div class="mm' + (ui.preview ? ' with-prev' : '') + '"><div>' + (body || '<p class="panel muted">No wines or drinks match.</p>') + '</div>' +
      (ui.preview ? '<aside class="prev" aria-label="Guest preview"><div class="prev-head"><span>Guest preview of the draft</span><a href="' + prevUrl + '" target="_blank" rel="noopener">Open full size</a></div><iframe title="Draft bar and wine menu preview" src="' + prevUrl + '"></iframe></aside>' : '') + '</div>';
  };
  A.acts['w-sec'] = function (el) { A.ui.wsec = el.dataset.g; render(false); };
  A.changes['w-q'] = function (el) { A.ui.wq = el.value; var pos = el.selectionStart; render(false); var n = $('#w-q'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
  A.changes.wprice = function (el) { var id = el.dataset.id, k = el.dataset.k, v = A.num(el.value), it = N.item(id, 'draft'); if (!it || it.wine[k] === v) return;
    A.draft(function (d) { d.items.forEach(function (i) { if (i.id === id) i.wine[k] = v; }); }, it.name + ': ' + (k === 'hh' ? 'Happy Hour' : k) + ' price changed to ' + (v == null ? 'none' : '$' + N.price(v)) + ' (draft)'); A.toast('Saved to the draft. Publish to update the website.'); };

  A.start = function () { render(true); };
})();
