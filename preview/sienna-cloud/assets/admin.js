/* Sienna Cloud owner dashboard (concept). Shares the demo store with the public preview. */
(function () {
  'use strict';
  var SC = window.SC, esc = SC.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var I = function (n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var main = $('#amain'), cur = '', ui = {};
  var S = function () { return SC.state(); };
  function no(it) { return 'No. ' + parseInt(it.id.replace(/\D/g, ''), 10); }
  function money(n) { return n == null || n === '' ? 'Ask' : SC.money(n); }
  function thumb(it, cls) { return SC.pic(it && it.photos && it.photos[0], { sizes: '80px', alt: '', cls: cls || 'th' }); }
  function bdg(k, label) { return '<span class="bdg bdg--' + k + '">' + esc(label || k) + '</span>'; }
  function srcBadge(it) { return it.source === 'demo' ? bdg('demo', 'sample details') : it.source === 'site' ? bdg('site', 'from siennacloud.com') : bdg('owner', 'added by you'); }
  function demoB(x) { return x && x.demo ? ' ' + bdg('demo', 'sample') : ''; }
  function itemLink(id) { return 'piece.html?id=' + encodeURIComponent(id); }

  /* ---------- toast / modal / tooltip ---------- */
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.innerHTML = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3800);
  }
  SC.toast = toast;
  function modal(title, body, o) {
    o = o || {};
    var d = document.createElement('dialog'); d.className = 'amodal' + (o.sm ? ' amodal--sm' : '');
    d.innerHTML = '<div class="amodal__head"><h2>' + esc(title) + '</h2><button class="iconbtn" type="button" data-x aria-label="Close">' + I('x') + '</button></div><div class="amodal__body">' + body + '</div>' + (o.foot ? '<div class="amodal__foot">' + o.foot + '</div>' : '');
    document.body.appendChild(d);
    $$('[data-x]', d).forEach(function (b) { b.addEventListener('click', function () { d.close(); }); });
    d.addEventListener('close', function () { d.remove(); if (o.onClose) o.onClose(); });
    d.showModal();
    if (o.onOpen) o.onOpen(d);
    return d;
  }
  function confirmBox(title, text, yes, fn, danger) {
    modal(title, '<p style="margin:0">' + text + '</p>', { sm: true, foot: '<button class="abtn" type="button" data-x>Cancel</button><button class="abtn ' + (danger ? 'abtn--danger' : 'abtn--fill') + '" type="button" data-yes>' + esc(yes) + '</button>', onOpen: function (d) { $('[data-yes]', d).onclick = function () { d.close(); fn(); }; } });
  }
  function copy(text, what) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast((what || 'Text') + ' copied. Paste it wherever you need it.'); }, function () {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast((what || 'Text') + ' copied.'); } catch (e) { toast('Select the text and copy it by hand.'); } ta.remove();
    });
  }
  var tip = $('.tip');
  function bindTips(root) {
    $$('[data-tip]', root).forEach(function (el) {
      var show = function () { tip.textContent = el.dataset.tip; tip.hidden = false; var b = el.getBoundingClientRect(); var x = Math.min(innerWidth - tip.offsetWidth - 8, Math.max(8, b.left + b.width / 2 - tip.offsetWidth / 2)); var y = b.top - tip.offsetHeight - 8; if (y < 8) y = b.bottom + 8; tip.style.left = x + 'px'; tip.style.top = y + 'px'; };
      var hide = function () { tip.hidden = true; };
      el.addEventListener('pointerenter', show); el.addEventListener('pointerleave', hide); el.addEventListener('focus', show); el.addEventListener('blur', hide);
    });
  }

  /* ---------- field helpers ---------- */
  var fid = 0;
  function fld(name, label, o) {
    o = o || {}; var id = 'af-' + name + '-' + (++fid), v = o.val == null ? '' : o.val, req = o.req ? ' required' : '';
    var inp;
    if (o.type === 'textarea') inp = '<textarea id="' + id + '" name="' + name + '"' + req + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.rows ? ' rows="' + o.rows + '"' : '') + '>' + esc(v) + '</textarea>';
    else if (o.type === 'select') inp = '<select id="' + id + '" name="' + name + '"' + req + '>' + o.opts.map(function (x) { var val = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(val) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>';
    else inp = '<input id="' + id + '" name="' + name + '" type="' + (o.type || 'text') + '" value="' + esc(v) + '"' + req + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.list ? ' list="' + o.list + '"' : '') + (o.min != null ? ' min="' + o.min + '"' : '') + (o.step ? ' step="' + o.step + '"' : '') + (o.auto ? ' autocomplete="' + o.auto + '"' : ' autocomplete="off"') + '>';
    return '<div class="fld">' + '<label for="' + id + '">' + esc(label) + '</label>' + inp + (o.hint ? '<div class="hint">' + esc(o.hint) + '</div>' : '') + '</div>';
  }
  function formData(f) { var o = {}; new FormData(f).forEach(function (v, k) { if (o[k] != null) o[k] = [].concat(o[k], v); else o[k] = v; }); return o; }
  function req(f) {
    var ok = true; $$('.fld', f).forEach(function (x) { x.classList.remove('err'); var m = $('.msg', x); if (m) m.remove(); });
    $$('[required]', f).forEach(function (el) { if (!String(el.value).trim()) { ok = false; var x = el.closest('.fld'); if (x) { x.classList.add('err'); x.insertAdjacentHTML('beforeend', '<div class="msg">This one is needed.</div>'); } } });
    if (!ok) { var first = $('.err input, .err textarea, .err select', f); if (first) first.focus(); }
    return ok;
  }
  function datalists() {
    var it = SC.items(), uniq = function (k) { return it.map(function (i) { return i[k]; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).sort(); };
    return '<datalist id="dl-series">' + uniq('series').map(function (v) { return '<option value="' + esc(v) + '">'; }).join('') + '</datalist><datalist id="dl-era">' + ['Early 1900s', 'Mid-century', '1960s', '1970s', '1980s', 'Contemporary'].concat(uniq('era')).filter(function (v, i, a) { return a.indexOf(v) === i; }).map(function (v) { return '<option value="' + esc(v) + '">'; }).join('') + '</datalist><datalist id="dl-style">' + uniq('style').map(function (v) { return '<option value="' + esc(v) + '">'; }).join('') + '</datalist>';
  }

  /* ---------- nav ---------- */
  var SECTIONS = [
    ['overview', 'Overview', 'home'], ['inventory', 'Inventory', 'box'], ['quick-add', 'Quick add', 'camera'], ['rooms', 'Room editor', 'image'],
    ['appointments', 'Appointments', 'cal'], ['hours', 'Studio hours', 'clock'], ['inquiries', 'Inquiries', 'chat'], ['wishlists', 'Wishlists', 'heart'],
    ['artwork', 'Artwork', 'palette'], ['content', 'Website content', 'edit'], ['reports', 'Reports', 'chart'], ['social', 'Social posts', 'mega'], ['confirm', 'Before launch', 'check']
  ];
  function counts() {
    var s = S();
    return {
      appointments: s.appts.filter(function (a) { return a.status === 'requested'; }).length,
      inquiries: s.inquiries.filter(function (q) { return q.status === 'new'; }).length,
      wishlists: s.wishlists.filter(function (w) { return w.status === 'open' && matches(w).length && !matches(w).every(function (m) { return (w.notified || []).indexOf(m.id) >= 0; }); }).length
    };
  }
  function drawNav() {
    var c = counts(), cnt = function (k) { return c[k] ? '<span class="cnt" aria-label="' + c[k] + ' waiting">' + c[k] + '</span>' : ''; };
    $('.a-side').innerHTML = SECTIONS.map(function (x, i) { return (i === 10 || i === 12 ? '<hr>' : '') + '<a href="#' + x[0] + '"' + (cur === x[0] ? ' aria-current="page"' : '') + '>' + I(x[2]) + '<span>' + x[1] + '</span>' + cnt(x[0]) + '</a>'; }).join('');
    var tabs = [['overview', 'Today', 'home'], ['inventory', 'Inventory', 'box'], ['quick-add', 'Add', 'plus'], ['appointments', 'Visits', 'cal']];
    $('.a-tabs').innerHTML = tabs.map(function (x) { return '<a href="#' + x[0] + '"' + (x[0] === 'quick-add' ? ' class="add"' : '') + (cur === x[0] ? ' aria-current="page"' : '') + '>' + I(x[2]) + '<span>' + x[1] + '</span>' + cnt(x[0]) + '</a>'; }).join('') + '<button type="button" data-more aria-haspopup="dialog">' + I('menu') + '<span>More</span>' + (c.inquiries + c.wishlists ? '<span class="cnt">' + (c.inquiries + c.wishlists) + '</span>' : '') + '</button>';
    $('.a-sheet__list').innerHTML = SECTIONS.map(function (x) { return '<a href="#' + x[0] + '">' + I(x[2]) + '<span>' + x[1] + '</span>' + cnt(x[0]) + '</a>'; }).join('');
    var st = SC.studio(), p = $('[data-a-status]'); p.dataset.mode = st.mode; $('span', p).textContent = 'Website says: ' + st.label;
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-more]')) { $('#amore').hidden = false; $('#amore a').focus(); }
    if (e.target.closest('[data-close-more]') || e.target.closest('#amore a')) $('#amore').hidden = true;
    if (e.target.closest('[data-reset]')) confirmBox('Reset the demo?', 'This puts back the sample inventory, appointments, inquiries and settings, and clears saved favorites, the cart and uploaded photos in this browser. It does not touch the real Sienna Cloud website.', 'Reset demo', function () { SC.reset(); toast('Demo data reset.'); route(true); }, true);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#amore').hidden) $('#amore').hidden = true; });

  function route(force) {
    var h = (location.hash || '#overview').slice(1).split('?')[0];
    if (!SECTIONS.some(function (x) { return x[0] === h; })) h = 'overview';
    var changed = h !== cur; cur = h;
    if (changed) $$('dialog[open]').forEach(function (d) { d.close(); });
    drawNav();
    (R[h] || R.overview)();
    if (changed && !force) { main.focus({ preventScroll: true }); scrollTo(0, 0); }
    document.title = SECTIONS.filter(function (x) { return x[0] === h; })[0][1] + ' | Sienna Cloud dashboard (concept)';
  }
  addEventListener('hashchange', function () { route(); });
  SC.on(function (src) {
    drawNav();
    if (src !== 'remote') return;
    var a = document.activeElement;
    if (a && main.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; // don't clobber typing
    if ($('dialog[open]')) return;
    (R[cur] || R.overview)();
  });

  /* ======================= sections ======================= */
  var R = {};

  /* ---------- 1. overview ---------- */
  R.overview = function () {
    var s = S(), st = SC.studio(), c = counts(), today = SC.today(), hr = new Date().getHours();
    var greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    var fu = s.inquiries.filter(function (q) { return q.status === 'followup' && (!q.followUp || q.followUp <= SC.iso(SC.addDays(new Date(), 1))); }).length;
    var up = s.appts.filter(function (a) { return a.date >= today && (a.status === 'confirmed' || a.status === 'requested'); }).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    main.innerHTML = '<div class="a-h"><div><p class="hello">' + greet + ', Jerry and Lana.</p><p>' + esc(SC.fdate(today, true)) + '. Here’s what needs you.</p></div></div>' +
      '<div class="agrid agrid--3">' +
      '<section class="acard"><h2 class="a-t">The studio right now</h2>' + modesHtml(s.status, 'ov') + '<p class="small mute" style="margin:12px 0 0">The website shows: <b>' + esc(st.label) + '</b>' + (st.next ? '. Next open day ' + esc(SC.fdate(st.next.date)) : '') + '. <a class="alink" href="#hours">More hours settings</a></p></section>' +
      '<section class="acard"><h2 class="a-t">Waiting on you</h2><ul class="todo">' +
      todo('#appointments', c.appointments, 'appointment request', 'appointment requests', 'Confirm or suggest another time') +
      todo('#inquiries', s.inquiries.filter(function (q) { return q.status === 'new'; }).length, 'new inquiry', 'new inquiries', 'Questions, orders and commissions') +
      todo('#inquiries', fu, 'follow-up due', 'follow-ups due', 'Reminders you set') +
      todo('#wishlists', c.wishlists, 'wishlist with a match', 'wishlists with matches', 'Someone is looking for what you have') +
      '</ul></section>' +
      '<section class="acard"><h2 class="a-t">Quick actions</h2><div class="qa"><a href="#quick-add">' + I('camera') + 'Add a piece from your phone</a><button type="button" data-qa="sold">' + I('tag') + 'Mark a piece sold</button><button type="button" data-qa="announce">' + I('mega') + 'Post an announcement</button><a href="#social">' + I('share') + 'Make a social post</a></div></section>' +
      '</div><div class="sp"></div><div class="agrid agrid--2">' +
      '<section class="acard"><h2 class="a-t">Coming up</h2>' + (up.length ? up.slice(0, 5).map(apptCard).join('') : '<p class="empty">No visits on the calendar. <a class="alink" href="#hours">Add an open day</a>.</p>') + (up.length > 5 ? '<p><a class="alink" href="#appointments">See all ' + up.length + '</a></p>' : '') + '</section>' +
      '<section class="acard"><h2 class="a-t">Recent activity</h2><ul class="log">' + s.log.slice(0, 10).map(function (l) { return '<li><span>' + esc(l.text) + '</span><time>' + esc(SC.ago(l.t)) + '</time></li>'; }).join('') + '</ul></section></div>';
    bindModes(main, 'ov'); bindAppt(main);
    $$('[data-qa]', main).forEach(function (b) { b.onclick = function () { if (b.dataset.qa === 'sold') markSoldPicker(); else announceModal(); }; });
  };
  function todo(href, n, one, many, sub) { return '<li><a href="' + href + '"><span class="n' + (n ? '' : ' z') + '">' + n + '</span><span>' + (n === 1 ? one : many) + '<small>' + sub + '</small></span>' + I('right') + '</a></li>'; }
  function modesHtml(status, key) {
    var m = status.mode;
    return '<div class="modes" role="radiogroup" aria-label="Studio status">' +
      [['open', 'Open now', 'Come on in'], ['appointment', 'By appointment', 'Text to visit'], ['closed', 'Closed', 'Away for now']].map(function (x) { return '<label class="m-' + x[0] + '"><input type="radio" name="mode-' + key + '" value="' + x[0] + '"' + (m === x[0] ? ' checked' : '') + '><span><b><i></i>' + x[1] + '</b>' + x[2] + '</span></label>'; }).join('') + '</div>' +
      '<div class="af" style="margin-top:12px" data-mode-extra>' + (m === 'open' ? fld('until', 'Open until', { type: 'time', val: status.until || '17:00', hint: 'Switches back to “By appointment” after this time.' }) : m === 'closed' ? fld('message', 'Short note for visitors', { val: status.message || '', ph: 'Back Tuesday', hint: 'Shown next to “Closed” on the site.' }) : '') + '</div>';
  }
  /* "Open now" needs an end time that is still ahead: keep a future one, else 5 pm, else two hours from now (rounded to the half hour, before midnight). */
  function openUntil(prev) {
    var now = new Date(), hm = function (d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }, cur = hm(now);
    if (prev && prev > cur) return prev;
    if ('17:00' > cur) return '17:00';
    var t = new Date(now.getTime() + 120 * 6e4); t.setMinutes(t.getMinutes() < 30 ? 30 : 60, 0, 0);
    return t.getDate() !== now.getDate() ? '23:59' : hm(t);
  }
  function bindModes(root, key) {
    $$('[name="mode-' + key + '"]', root).forEach(function (r) {
      r.addEventListener('change', function () {
        SC.save(function (s) { s.status.mode = r.value; s.status.until = r.value === 'open' ? openUntil(s.status.until) : null; if (r.value !== 'closed') s.status.message = ''; s.status.updatedAt = Date.now(); }, 'Studio set to ' + ({ open: 'Open now', appointment: 'By appointment', closed: 'Closed' })[r.value]);
        toast('The website now says: <b>' + esc(SC.studio().label) + '</b>');
        (R[cur])();
      });
    });
    var u = $('[name=until]', root); if (u) u.addEventListener('change', function () { SC.save(function (s) { s.status.until = u.value; }, 'Open until ' + SC.ftime(u.value)); toast('Open until ' + SC.ftime(u.value) + '.'); drawNav(); });
    var m = $('[name=message]', root); if (m) m.addEventListener('change', function () { SC.save(function (s) { s.status.message = m.value.trim(); }, 'Closed note updated'); toast('Closed note saved.'); drawNav(); });
  }
  function markSoldPicker() {
    var d = modal('Mark a piece sold', '<div class="fld"><label for="ms-q">Find the piece</label><input class="ainput" id="ms-q" type="search" placeholder="Name or number, like 124"></div><ul class="inv" style="margin-top:12px" data-ms></ul>', { onOpen: function (d) { var q = $('#ms-q', d); var draw = function () { var t = q.value.trim().toLowerCase(); var l = SC.items().filter(function (i) { return (i.status === 'available' || i.status === 'hold') && (!t || (i.title + ' ' + no(i) + ' ' + i.id).toLowerCase().indexOf(t) >= 0); }).slice(0, 30); $('[data-ms]', d).innerHTML = l.map(function (i) { return '<li style="grid-template-columns:56px minmax(0,1fr) auto">' + thumb(i) + '<div><div class="t">' + esc(i.title) + '</div><div class="m">' + no(i) + ', ' + money(i.price) + '</div></div><button class="abtn abtn--sm abtn--fill" type="button" data-sell="' + i.id + '">Sold</button></li>'; }).join('') || '<li><p class="mute">Nothing matches.</p></li>'; $$('[data-sell]', d).forEach(function (b) { b.onclick = function () { setStatus(b.dataset.sell, 'sold'); d.close(); }; }); }; q.addEventListener('input', draw); draw(); q.focus(); } });
  }
  function setStatus(id, st, extra) {
    var it = SC.item(id), was = it.status;
    SC.save(function () { it.status = st; if (st === 'sold') { it.soldAt = it.soldAt && was === 'sold' ? it.soldAt : SC.today(); if (it.edition) it.edition.sold = Math.min(it.edition.size || 999, (it.edition.sold || 0)); } else delete it.soldAt; if (st !== 'hold') delete it.holdFor; if (extra) extra(it); }, it.title + ': ' + SC.STATUS[st]);
    toast(esc(it.title) + ' is now <b>' + SC.STATUS[st].toLowerCase() + '</b>.' + (st === 'sold' ? ' It moved to the Sold archive on the site.' : '') + ' <a href="' + itemLink(id) + '" target="_blank" rel="noopener">View</a>');
  }

  /* ---------- 2. inventory ---------- */
  ui.inv = { q: '', st: 'active', cat: '', kind: '', sort: 'new', sel: [] };
  R.inventory = function () {
    var f = ui.inv;
    main.innerHTML = '<div class="a-h"><div><h1>Inventory</h1><p>Everything in the shop and the gallery. Changes show on the website as soon as you make them.</p></div><div class="acts"><button class="abtn abtn--fill" type="button" data-new>' + I('plus') + 'Add a piece</button><a class="abtn" href="#quick-add">' + I('camera') + 'Quick add</a></div></div>' +
      '<div class="tools"><label class="sr" for="inv-q">Search inventory</label><input class="ainput" id="inv-q" type="search" placeholder="Search by name, number, material" value="' + esc(f.q) + '">' +
      '<label class="sr" for="inv-st">Status</label><select class="ainput ainput--sel" id="inv-st">' + [['active', 'On the floor (available and on hold)'], ['available', 'Available'], ['hold', 'On hold'], ['sold', 'Sold'], ['archived', 'Archived'], ['all', 'Everything']].map(function (x) { return '<option value="' + x[0] + '"' + (f.st === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      '<label class="sr" for="inv-cat">Category</label><select class="ainput ainput--sel" id="inv-cat"><option value="">All categories</option>' + SC.CATS.map(function (c) { return '<option value="' + c.k + '"' + (f.cat === c.k ? ' selected' : '') + '>' + c.label + '</option>'; }).join('') + '</select>' +
      '<label class="sr" for="inv-sort">Sort</label><select class="ainput ainput--sel" id="inv-sort">' + [['new', 'Newest first'], ['no', 'By number'], ['price', 'Price, high to low'], ['views', 'Most viewed']].map(function (x) { return '<option value="' + x[0] + '"' + (f.sort === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
      '<p class="small mute" data-inv-count></p><ul class="inv" data-inv></ul><div class="bulk" data-bulk hidden><span data-bulk-n></span><div class="btnrow"><button class="abtn abtn--sm" type="button" data-bulk-tags>' + I('print') + 'Print tags</button><button class="abtn abtn--sm" type="button" data-bulk-clear>Clear</button></div></div>';
    $('#inv-q').addEventListener('input', function () { f.q = this.value; drawInv(); });
    $('#inv-st').addEventListener('change', function () { f.st = this.value; drawInv(); });
    $('#inv-cat').addEventListener('change', function () { f.cat = this.value; drawInv(); });
    $('#inv-sort').addEventListener('change', function () { f.sort = this.value; drawInv(); });
    $('[data-new]').onclick = function () { editor(null); };
    $('[data-bulk-tags]').onclick = function () { open('tags.html?ids=' + f.sel.join(','), '_blank', 'noopener'); };
    $('[data-bulk-clear]').onclick = function () { f.sel = []; drawInv(); };
    drawInv();
  };
  function drawInv() {
    var f = ui.inv, t = f.q.trim().toLowerCase();
    var l = SC.items().filter(function (i) {
      if (f.st === 'active' && !(i.status === 'available' || i.status === 'hold')) return false;
      if (f.st !== 'active' && f.st !== 'all' && i.status !== f.st) return false;
      if (f.cat && i.cats.indexOf(f.cat) < 0) return false;
      if (t && (i.title + ' ' + (i.subtitle || '') + ' ' + no(i) + ' ' + i.id + ' ' + (i.materials || '') + ' ' + (i.series || '')).toLowerCase().indexOf(t) < 0) return false;
      return true;
    });
    l.sort(function (a, b) { if (f.sort === 'no') return a.id.localeCompare(b.id); if (f.sort === 'price') return (b.price || 0) - (a.price || 0); if (f.sort === 'views') return (b.views || 0) - (a.views || 0); return (b.addedAt || '').localeCompare(a.addedAt || '') || b.id.localeCompare(a.id); });
    $('[data-inv-count]').textContent = l.length + (l.length === 1 ? ' piece' : ' pieces');
    $('[data-inv]').innerHTML = l.map(function (i) {
      var sel = f.sel.indexOf(i.id) >= 0;
      return '<li' + (sel ? ' class="sel"' : '') + '><input type="checkbox" data-sel="' + i.id + '"' + (sel ? ' checked' : '') + ' aria-label="Select ' + esc(i.title) + ' for printing tags" style="width:20px;height:20px;accent-color:var(--sienna)">' + thumb(i) +
        '<div><div class="t">' + esc(i.title) + (i.subtitle ? ' <span class="mute" style="font-weight:400">' + esc(i.subtitle) + '</span>' : '') + '</div><div class="m"><span>' + no(i) + '</span><span>' + esc(i.cats.map(SC.catLabel).join(', ')) + '</span>' + srcBadge(i) + (i.status === 'sold' && i.soldAt ? '<span>Sold ' + esc(SC.fdate(i.soldAt)) + '</span>' : '') + (i.holdFor ? '<span>Held for ' + esc(i.holdFor) + '</span>' : '') + '</div></div>' +
        '<div class="r"><span class="price">' + money(i.price) + '</span><label class="sr" for="st-' + i.id + '">Status of ' + esc(i.title) + '</label><select class="ainput ainput--sel" id="st-' + i.id + '" data-st="' + i.id + '">' + ['available', 'hold', 'sold', 'archived'].map(function (x) { return '<option value="' + x + '"' + (i.status === x ? ' selected' : '') + '>' + SC.STATUS[x] + '</option>'; }).join('') + '</select>' +
        '<button class="star" type="button" data-feat="' + i.id + '" aria-pressed="' + !!i.featured + '" aria-label="Feature ' + esc(i.title) + ' on the homepage" title="Feature on homepage">' + I('heart') + '</button>' +
        '<button class="abtn abtn--sm" type="button" data-edit="' + i.id + '">' + I('edit') + 'Edit</button>' +
        '<button class="abtn abtn--sm" type="button" data-more-i="' + i.id + '" aria-label="More for ' + esc(i.title) + '">…</button></div></li>';
    }).join('') || '<li style="display:block"><p class="empty">Nothing matches. Try another status or clear the search.</p></li>';
    var bulk = $('[data-bulk]'); bulk.hidden = !f.sel.length; $('[data-bulk-n]').textContent = f.sel.length + ' selected';
    $$('[data-sel]').forEach(function (c) { c.onchange = function () { var id = c.dataset.sel; f.sel = c.checked ? f.sel.concat(id) : f.sel.filter(function (x) { return x !== id; }); c.closest('li').classList.toggle('sel', c.checked); bulk.hidden = !f.sel.length; $('[data-bulk-n]').textContent = f.sel.length + ' selected'; }; });
    $$('[data-st]').forEach(function (s) { s.onchange = function () { var id = s.dataset.st; if (s.value === 'hold') holdModal(id, function () { drawInv(); }); else { setStatus(id, s.value); drawInv(); } }; });
    $$('[data-feat]').forEach(function (b) { b.onclick = function () { var it = SC.item(b.dataset.feat); SC.save(function () { it.featured = !it.featured; }, it.title + (it.featured ? ' featured' : ' unfeatured')); b.setAttribute('aria-pressed', !!it.featured); toast(it.featured ? esc(it.title) + ' is featured on the homepage shelf.' : 'Removed from the homepage shelf.'); }; });
    $$('[data-edit]').forEach(function (b) { b.onclick = function () { editor(b.dataset.edit); }; });
    $$('[data-more-i]').forEach(function (b) { b.onclick = function () { moreMenu(b.dataset.moreI); }; });
  }
  function holdModal(id, done) {
    var it = SC.item(id);
    modal('Put on hold', '<form class="af" data-h><p style="margin:0">' + esc(it.title) + ', ' + no(it) + '</p>' + fld('who', 'Holding it for', { ph: 'Customer name', req: true }) + '</form>', { sm: true, foot: '<button class="abtn" type="button" data-x>Cancel</button><button class="abtn abtn--fill" type="button" data-ok>Put on hold</button>', onOpen: function (d) { $('[name=who]', d).focus(); var go = function () { var f = $('[data-h]', d); if (!req(f)) return; var w = $('[name=who]', d).value.trim(); setStatus(id, 'hold', function (x) { x.holdFor = w; }); d.close(); }; $('[data-ok]', d).onclick = go; $('[data-h]', d).onsubmit = function (e) { e.preventDefault(); go(); }; }, onClose: done });
  }
  function moreMenu(id) {
    var it = SC.item(id);
    var d = modal(it.title, '<div class="qa"><a href="' + itemLink(id) + '" target="_blank" rel="noopener">' + I('eye') + 'View on the website</a><a href="tags.html?ids=' + id + '" target="_blank" rel="noopener">' + I('print') + 'Print its tag</a><button type="button" data-dup>' + I('copy') + 'Duplicate</button><a href="#social" data-soc>' + I('mega') + 'Make a social post</a><button type="button" data-qr>' + I('qr') + 'Show QR code</button><button type="button" data-del>' + I('trash') + 'Delete</button></div>', { sm: true });
    $('[data-dup]', d).onclick = function () { d.close(); duplicate(id); };
    $('[data-soc]', d).onclick = function () { ui.social.item = id; d.close(); };
    $('[data-qr]', d).onclick = function () { d.close(); modal('QR code for ' + no(it), '<div style="max-width:280px;margin:0 auto;background:#fff;padding:12px">' + qrSvg(SC.pieceUrl(it)) + '</div><p class="small mute" style="text-align:center;word-break:break-all">' + esc(SC.pieceUrl(it)) + '</p>', { sm: true }); };
    $('[data-del]', d).onclick = function () { d.close(); confirmBox('Delete ' + it.title + '?', 'It disappears from the website and any room it’s tagged in. If it sold, consider marking it sold instead so it stays in the Sold archive.', 'Delete', function () { SC.save(function (s) { s.items = s.items.filter(function (x) { return x.id !== id; }); s.rooms.forEach(function (r) { r.spots = r.spots.filter(function (p) { return p.item !== id; }); }); }, 'Deleted ' + it.title); toast('Deleted.'); route(true); }, true); };
  }
  function duplicate(id) {
    var it = SC.item(id), c = JSON.parse(JSON.stringify(it));
    c.id = SC.nextId(); c.slug = SC.slugify(it.title) + '-' + c.id.slice(-3); c.title = it.title + ' (copy)'; c.status = 'available'; delete c.soldAt; delete c.holdFor; delete c.soldNote; c.addedAt = SC.today(); c.source = 'owner'; c.views = 0; c.saves = 0; c.featured = false;
    SC.save(function (s) { s.items.unshift(c); }, 'Duplicated ' + it.title);
    toast('Copied as ' + no(c) + '. Edit the details.'); editor(c.id);
  }
  function qrSvg(url) { try { var q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return '<p>QR code unavailable.</p>'; } }

  /* item editor */
  function editor(id, preset) {
    var it = id ? SC.item(id) : null, isNew = !it;
    var v = it ? JSON.parse(JSON.stringify(it)) : Object.assign({ title: '', kind: 'found', cats: [], era: '', style: '', origin: 'original', price: null, status: 'available', featured: false, dims: '', materials: '', condition: '', restoration: '', story: '', photos: [], series: '', medium: '' }, preset || {});
    var photos = v.photos.slice();
    var body = '<form class="af" data-ed novalidate>' + datalists() +
      '<div class="fld"><b>Photos</b><div class="photos" data-phs></div><label class="drop" style="margin-top:8px;min-height:96px">' + I('camera') + '<b>Add photos</b><span class="small">The first photo is the one people see in the shop.</span><input type="file" accept="image/*" multiple data-up></label></div>' +
      fld('title', 'Name', { val: v.title, req: true, ph: 'Walnut six-drawer chest' }) +
      '<div class="row">' + fld('kind', 'What is it?', { type: 'select', val: v.kind, opts: [['found', 'A find (antique, vintage, furniture, decor)'], ['art', 'Original artwork'], ['print', 'Print or greeting cards'], ['merch', 'Mug, shirt or other merchandise']] }) + fld('series', 'Series or collection', { val: v.series || '', list: 'dl-series', ph: 'Birds Inspire' }) + '</div>' +
      '<fieldset class="fld"><legend>Where it shows on the site</legend><div class="chips">' + SC.CATS.map(function (c) { return '<label><input type="checkbox" name="cats" value="' + c.k + '"' + (v.cats.indexOf(c.k) >= 0 ? ' checked' : '') + '><span>' + c.label + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<div class="row">' + fld('price', 'Price in dollars', { type: 'number', mode: 'decimal', min: 0, step: '1', val: v.price == null ? '' : v.price, hint: 'Leave blank to show “Ask for price”.' }) + fld('status', 'Status', { type: 'select', val: v.status, opts: [['available', 'Available'], ['hold', 'On hold'], ['sold', 'Sold'], ['archived', 'Archived (hidden from the site)']] }) + '</div>' +
      '<div class="row">' + fld('era', 'Era', { val: v.era, list: 'dl-era', ph: 'Mid-century' }) + fld('style', 'Style', { val: v.style, list: 'dl-style', ph: 'Mid-Century Modern' }) + '</div>' +
      '<div class="row">' + fld('origin', 'Original or restored', { type: 'select', val: v.origin, opts: Object.keys(SC.ORIGINS).map(function (k) { return [k, SC.ORIGINS[k]]; }) }) + fld('dims', 'Dimensions', { val: v.dims, ph: '30" w × 18" d × 44" h' }) + '</div>' +
      '<div class="row">' + fld('materials', 'Materials', { val: v.materials, ph: 'Walnut veneer, brass pulls' }) + fld('medium', 'Medium (for art)', { val: v.medium || '', ph: 'Graphite, watercolor and ink' }) + '</div>' +
      fld('condition', 'Condition', { val: v.condition, ph: 'Light wear on the top; drawers run smooth' }) +
      fld('restoration', 'Restoration notes', { type: 'textarea', val: v.restoration, rows: 3, ph: 'What you cleaned, fixed or replaced' }) +
      fld('story', 'The story', { type: 'textarea', val: v.story || v.desc || '', ph: 'Where it came from, what it reminds you of, how it might be used' }) +
      '<div class="row3">' + fld('ed_size', 'Edition size', { type: 'number', min: 0, val: v.edition ? v.edition.size : '', hint: 'Prints only' }) + fld('ed_sold', 'Edition sold', { type: 'number', min: 0, val: v.edition ? v.edition.sold : '' }) + fld('stock', 'In stock', { type: 'number', min: 0, val: v.stock == null ? '' : v.stock, hint: 'Cards, mugs, shirts' }) + '</div>' +
      '<label class="chk"><input type="checkbox" name="featured"' + (v.featured ? ' checked' : '') + '> Feature on the homepage shelf</label>' +
      (it && it.source === 'demo' ? '<p class="small mute" style="margin:0">' + bdg('demo', 'sample details') + ' This listing uses a real Sienna Cloud photo with made-up details. Replace them with the real ones.</p>' : '') +
      '</form>';
    var d = modal(isNew ? 'Add a piece' : 'Edit ' + no(it), body, {
      foot: '<button class="abtn" type="button" data-x>Cancel</button><button class="abtn abtn--fill" type="button" data-save>' + (isNew ? 'Add to the website' : 'Save changes') + '</button>',
      onOpen: function (d) {
        var drawPh = function () {
          $('[data-phs]', d).innerHTML = photos.map(function (p, i) { return '<div class="ph">' + SC.pic(p, { sizes: '120px', alt: 'Photo ' + (i + 1) }) + (i ? '<button type="button" class="mv" data-first="' + i + '">Make first</button>' : '<span class="first">Cover</span>') + '<button type="button" class="x" data-rm="' + i + '" aria-label="Remove photo ' + (i + 1) + '">' + I('x') + '</button></div>'; }).join('');
          SC.media.hydrate(d);
          $$('[data-rm]', d).forEach(function (b) { b.onclick = function () { photos.splice(+b.dataset.rm, 1); drawPh(); }; });
          $$('[data-first]', d).forEach(function (b) { b.onclick = function () { var p = photos.splice(+b.dataset.first, 1)[0]; photos.unshift(p); drawPh(); }; });
        };
        drawPh();
        $('[data-up]', d).addEventListener('change', function () { upload(this.files, function (ids) { photos = photos.concat(ids); drawPh(); }); this.value = ''; });
        $('[data-save]', d).onclick = function () {
          var f = $('[data-ed]', d); if (!req(f)) return;
          if (!photos.length) { toast('Add at least one photo so the piece looks right in the shop.'); $('[data-up]', d).closest('.drop').focus(); return; }
          var x = formData(f), cats = [].concat(x.cats || []);
          if (!cats.length) cats = x.kind === 'art' ? ['art'] : x.kind === 'found' ? ['antiques'] : ['prints'];
          var price = x.price === '' ? null : Math.max(0, +x.price);
          var apply = function (t) {
            t.title = x.title.trim(); t.kind = x.kind; t.series = x.series.trim() || undefined; t.cats = cats; t.price = price; t.era = x.era.trim(); t.style = x.style.trim(); t.origin = x.origin; t.dims = x.dims.trim(); t.materials = x.materials.trim(); t.medium = x.medium.trim() || undefined; t.condition = x.condition.trim(); t.restoration = x.restoration.trim(); t.story = x.story.trim(); t.desc = t.story; t.photos = photos; t.featured = !!x.featured;
            if (x.ed_size !== '') t.edition = { size: +x.ed_size, sold: Math.min(+x.ed_size, +(x.ed_sold || 0)) }; else delete t.edition;
            if (x.stock !== '') t.stock = +x.stock; else delete t.stock;
            if (t.kind === 'art' && !t.artist) t.artist = 'Jerry R. Johnson';
            var was = t.status; t.status = x.status;
            if (t.status === 'sold' && was !== 'sold') t.soldAt = SC.today(); if (t.status !== 'sold') delete t.soldAt; if (t.status !== 'hold') delete t.holdFor;
          };
          if (isNew) {
            var n = { id: SC.nextId(), source: 'owner', addedAt: SC.today(), views: 0, saves: 0 }; apply(n); n.slug = SC.slugify(n.title) + '-' + n.id.slice(-3);
            SC.save(function (s) { s.items.unshift(n); }, 'Added ' + n.title);
            d.close(); toast(esc(n.title) + ' is on the website as ' + no(n) + '. <a href="' + itemLink(n.id) + '" target="_blank" rel="noopener">View it</a>');
          } else {
            SC.save(function () { apply(it); }, 'Edited ' + it.title);
            d.close(); toast('Saved. The website is updated. <a href="' + itemLink(it.id) + '" target="_blank" rel="noopener">View it</a>');
          }
          route(true);
        };
      }
    });
  }
  function upload(files, cb) {
    var list = Array.prototype.slice.call(files || []); if (!list.length) return;
    toast('Adding ' + list.length + (list.length === 1 ? ' photo' : ' photos') + '…');
    Promise.all(list.map(function (f) { return SC.media.put(f).catch(function (e) { toast(esc(e.message)); return null; }); })).then(function (ids) { ids = ids.filter(Boolean); if (ids.length) { toast(ids.length + (ids.length === 1 ? ' photo added.' : ' photos added.')); cb(ids); } });
  }

  /* ---------- 3. quick add ---------- */
  ui.qa = { photos: [] };
  R['quick-add'] = function () {
    var q = ui.qa;
    main.innerHTML = '<div class="a-h"><div><h1>Quick add</h1><p>Snap it, price it, publish it. You can add details later from Inventory.</p></div></div>' +
      '<form class="af qadd" data-qa-form novalidate>' +
      '<div class="fld"><div class="photos" data-qa-ph style="margin-bottom:8px"></div><label class="drop">' + I('camera') + '<b>Take or choose photos</b><span class="small">On a phone this opens the camera or your photo library.</span><input type="file" accept="image/*" multiple data-qa-up></label></div>' +
      fld('title', 'What is it?', { req: true, ph: 'Brass starburst clock' }) +
      '<div class="row">' + fld('price', 'Price', { type: 'number', mode: 'decimal', min: 0, ph: '145', hint: 'Leave blank for “Ask for price”.' }) + fld('status', 'Status', { type: 'select', opts: [['available', 'Available now'], ['hold', 'On hold']] }) + '</div>' +
      '<fieldset class="fld"><legend>Category</legend><div class="chips">' + SC.CATS.filter(function (c) { return c.k !== 'art' && c.k !== 'prints'; }).map(function (c, i) { return '<label><input type="checkbox" name="cats" value="' + c.k + '"' + (i === 0 ? ' checked' : '') + '><span>' + c.label + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<fieldset class="fld"><legend>Era</legend><div class="chips">' + ['Early 1900s', 'Mid-century', '1960s', '1970s', '1980s', 'Not sure'].map(function (e, i) { return '<label><input type="radio" name="era" value="' + e + '"' + (i === 1 ? ' checked' : '') + '><span>' + e + '</span></label>'; }).join('') + '</div></fieldset>' +
      fld('condition', 'Condition, in a few words', { ph: 'Works; small chip on the base' }) +
      fld('story', 'A line about it', { type: 'textarea', rows: 3, ph: 'Optional. Where you found it, why you love it.' }) +
      '<label class="chk"><input type="checkbox" name="featured" checked> Show it on the homepage shelf</label>' +
      '<button class="abtn abtn--fill abtn--big" type="submit">Publish to the website</button></form><div data-qa-done></div>';
    var f = $('[data-qa-form]');
    var draw = function () { $('[data-qa-ph]').innerHTML = q.photos.map(function (p, i) { return '<div class="ph">' + SC.pic(p, { sizes: '120px', alt: 'Photo ' + (i + 1) }) + '<button type="button" class="x" data-rm="' + i + '" aria-label="Remove photo ' + (i + 1) + '">' + I('x') + '</button>' + (i ? '' : '<span class="first">Cover</span>') + '</div>'; }).join(''); SC.media.hydrate(main); $$('[data-qa-ph] [data-rm]').forEach(function (b) { b.onclick = function () { q.photos.splice(+b.dataset.rm, 1); draw(); }; }); };
    draw();
    $('[data-qa-up]').addEventListener('change', function () { upload(this.files, function (ids) { q.photos = q.photos.concat(ids); draw(); }); this.value = ''; });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!req(f)) return;
      if (!q.photos.length) { toast('Add a photo first. Tap “Take or choose photos”.'); $('.drop', f).scrollIntoView({ block: 'center' }); return; }
      var x = formData(f), cats = [].concat(x.cats || []); if (!cats.length) cats = ['antiques'];
      var n = { id: SC.nextId(), kind: 'found', title: x.title.trim(), cats: cats, era: x.era === 'Not sure' ? '' : x.era, style: cats.indexOf('mcm') >= 0 ? 'Mid-Century Modern' : 'Vintage', origin: 'original', price: x.price === '' ? null : +x.price, status: x.status, featured: !!x.featured, condition: x.condition.trim(), story: x.story.trim(), desc: x.story.trim(), restoration: '', materials: '', dims: '', photos: q.photos.slice(), source: 'owner', addedAt: SC.today(), views: 0, saves: 0 };
      n.slug = SC.slugify(n.title) + '-' + n.id.slice(-3);
      SC.save(function (s) { s.items.unshift(n); }, 'Quick-added ' + n.title);
      q.photos = [];
      f.remove();
      $('[data-qa-done]').innerHTML = '<div class="okbox qadd" tabindex="-1"><h2>' + esc(n.title) + ' is live.</h2><p style="margin:0 0 14px">It’s ' + no(n) + ', listed at ' + money(n.price) + ', under ' + esc(cats.map(SC.catLabel).join(', ').toLowerCase()) + '.</p><div class="btnrow"><a class="abtn abtn--fill" href="' + itemLink(n.id) + '" target="_blank" rel="noopener">' + I('eye') + 'See it on the site</a><a class="abtn" href="tags.html?ids=' + n.id + '" target="_blank" rel="noopener">' + I('print') + 'Print its tag</a><button class="abtn" type="button" data-again>' + I('plus') + 'Add another</button><button class="abtn" type="button" data-more-edit>' + I('edit') + 'Add details</button></div></div>';
      $('.okbox').focus();
      $('[data-again]').onclick = function () { R['quick-add'](); };
      $('[data-more-edit]').onclick = function () { editor(n.id); };
    });
  };

  /* ---------- 4. room editor ---------- */
  ui.room = { i: 0, spot: -1 };
  R.rooms = function () {
    var s = S(), r = s.rooms[ui.room.i]; if (!r && s.rooms.length) { ui.room.i = 0; r = s.rooms[0]; }
    main.innerHTML = '<div class="a-h"><div><h1>Room editor</h1><p>Tap the photo to drop a brass tack, then pick the piece it points to. Drag tacks to move them. Sold pieces turn gray on the site by themselves.</p></div><div class="acts"><button class="abtn" type="button" data-newroom>' + I('plus') + 'New room</button></div></div>' +
      '<div class="roomtabs seg" role="group" aria-label="Rooms">' + s.rooms.map(function (x, i) { return '<button type="button" data-ri="' + i + '" aria-pressed="' + (i === ui.room.i) + '">' + esc(x.name) + (x.hidden ? ' (hidden)' : '') + '</button>'; }).join('') + '</div>' +
      (r ? '<div class="rooms"><div><div class="stage" data-stage>' + SC.pic(r.photo, { sizes: '(max-width:1000px) 100vw, 60vw', alt: r.name, big: true }) + r.spots.map(function (p, k) { var it = SC.item(p.item); return '<button type="button" class="hs" style="left:' + p.x + '%;top:' + p.y + '%" data-k="' + k + '" data-status="' + (it ? it.status : 'sold') + '" aria-pressed="' + (k === ui.room.spot) + '" aria-label="Tack ' + (k + 1) + ': ' + esc(it ? it.title : 'missing piece') + '">' + (k + 1) + '</button>'; }).join('') + '</div><p class="small mute">Tap an empty spot to add a tack. On a keyboard, select a tack in the list and nudge it with the position boxes.</p></div>' +
        '<div><section class="acard"><h2 class="a-t">Tagged pieces</h2><ol class="spotlist">' + r.spots.map(function (p, k) { var it = SC.item(p.item); return '<li><span class="k">' + (k + 1) + '</span>' + thumb(it, '') + '<span><b style="font-weight:500">' + esc(it ? it.title : 'Missing piece') + '</b><br>' + (it ? bdg(it.status, SC.STATUS[it.status]) : '') + '</span><span class="btnrow"><button class="abtn abtn--sm" type="button" data-sel-k="' + k + '">Edit</button></span></li>'; }).join('') + '</ol>' + (r.spots.length ? '' : '<p class="empty">No tacks yet. Tap the photo.</p>') + '</section><div class="sp"></div><section class="acard" data-spotpanel></section><div class="sp"></div>' +
        '<section class="acard"><h2 class="a-t">Room details</h2><form class="af" data-roomf>' + fld('name', 'Room name', { val: r.name, req: true }) + fld('caption', 'Caption', { type: 'textarea', rows: 3, val: r.caption || '' }) + '<label class="chk"><input type="checkbox" name="hidden"' + (r.hidden ? ' checked' : '') + '> Hide this room on the website</label><div class="btnrow"><button class="abtn abtn--fill" type="submit">Save room</button><button class="abtn abtn--danger" type="button" data-delroom>Delete room</button></div></form></section></div></div>' : '<p class="empty">No rooms yet. Add one with a photo.</p>');
    $$('[data-ri]').forEach(function (b) { b.onclick = function () { ui.room.i = +b.dataset.ri; ui.room.spot = -1; R.rooms(); }; });
    $('[data-newroom]').onclick = newRoom;
    if (!r) return;
    SC.media.hydrate(main);
    var stage = $('[data-stage]');
    stage.addEventListener('click', function (e) {
      if (e.target.closest('.hs') || stage.dataset.dragged) { stage.dataset.dragged = ''; return; }
      var b = stage.getBoundingClientRect(), x = Math.round((e.clientX - b.left) / b.width * 1000) / 10, y = Math.round((e.clientY - b.top) / b.height * 1000) / 10;
      pickItem('Which piece is here?', function (id) { SC.save(function () { r.spots.push({ x: x, y: y, item: id }); }, 'Tagged ' + SC.item(id).title + ' in ' + r.name); ui.room.spot = r.spots.length - 1; toast('Tack added. It’s live on the homepage.'); R.rooms(); });
    });
    $$('.hs', stage).forEach(function (h) {
      var k = +h.dataset.k, sx, sy, moved = false;
      h.addEventListener('pointerdown', function (e) { h.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; moved = false; });
      h.addEventListener('pointermove', function (e) { if (!h.hasPointerCapture(e.pointerId)) return; if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 4) moved = true; if (!moved) return; var b = stage.getBoundingClientRect(); var x = Math.min(98, Math.max(2, (e.clientX - b.left) / b.width * 100)), y = Math.min(98, Math.max(2, (e.clientY - b.top) / b.height * 100)); h.style.left = x + '%'; h.style.top = y + '%'; h.dataset.x = x.toFixed(1); h.dataset.y = y.toFixed(1); });
      h.addEventListener('pointerup', function () { if (moved) { stage.dataset.dragged = '1'; SC.save(function () { r.spots[k].x = +h.dataset.x; r.spots[k].y = +h.dataset.y; }, 'Moved a tack in ' + r.name); toast('Tack moved.'); } });
      h.addEventListener('click', function (e) { e.stopPropagation(); if (moved) return; ui.room.spot = k; R.rooms(); });
    });
    $$('[data-sel-k]').forEach(function (b) { b.onclick = function () { ui.room.spot = +b.dataset.selK; R.rooms(); var p = $('[data-spotpanel]'); if (p) p.scrollIntoView({ block: 'nearest' }); }; });
    var sp = $('[data-spotpanel]'), k = ui.room.spot, p = r.spots[k];
    if (p) {
      var it = SC.item(p.item);
      sp.innerHTML = '<h2 class="a-t">Tack ' + (k + 1) + '</h2><p style="margin:0 0 10px">' + esc(it ? it.title : 'Missing piece') + ' ' + (it ? bdg(it.status, SC.STATUS[it.status]) : '') + '</p><div class="af"><div class="row">' + fld('sx', 'Across (%)', { type: 'number', min: 0, val: p.x }) + fld('sy', 'Down (%)', { type: 'number', min: 0, val: p.y }) + '</div><div class="btnrow"><button class="abtn abtn--sm" type="button" data-swap>Change piece</button><button class="abtn abtn--sm abtn--danger" type="button" data-rmk>Remove tack</button></div></div>';
      var upd = function () { var x = Math.min(98, Math.max(2, +$('[name=sx]', sp).value || 0)), y = Math.min(98, Math.max(2, +$('[name=sy]', sp).value || 0)); SC.save(function () { p.x = x; p.y = y; }, 'Moved a tack in ' + r.name); R.rooms(); };
      $('[name=sx]', sp).addEventListener('change', upd); $('[name=sy]', sp).addEventListener('change', upd);
      $('[data-swap]', sp).onclick = function () { pickItem('Which piece is here?', function (id) { SC.save(function () { p.item = id; }, 'Re-tagged a tack in ' + r.name); R.rooms(); }); };
      $('[data-rmk]', sp).onclick = function () { SC.save(function () { r.spots.splice(k, 1); }, 'Removed a tack from ' + r.name); ui.room.spot = -1; toast('Tack removed.'); R.rooms(); };
    } else sp.innerHTML = '<p class="mute small" style="margin:0">Select a tack to move it, change its piece or remove it.</p>';
    $('[data-roomf]').addEventListener('submit', function (e) { e.preventDefault(); if (!req(this)) return; var x = formData(this); SC.save(function () { r.name = x.name.trim(); r.caption = x.caption.trim(); r.hidden = !!x.hidden; }, 'Updated room ' + r.name); toast('Room saved.'); R.rooms(); });
    $('[data-delroom]').onclick = function () { confirmBox('Delete ' + r.name + '?', 'The photo and its tacks are removed from the homepage. The pieces stay in your inventory.', 'Delete room', function () { SC.save(function (s) { s.rooms.splice(ui.room.i, 1); }, 'Deleted room ' + r.name); ui.room.i = 0; R.rooms(); }, true); };
  };
  function newRoom() {
    var photo = null;
    modal('New room', '<form class="af" data-nr>' + fld('name', 'Room name', { req: true, ph: 'Back gallery, spring 2027' }) + '<div class="fld"><b>Photo</b><div data-nrph></div><label class="drop">' + I('camera') + '<b>Choose a wide photo of the room</b><input type="file" accept="image/*" data-nrup></label><p class="small mute">Or start from a studio photo:</p><div class="pickgrid">' + ['st-front-room', 'st-gallery-hall', 'st-back-room', 'st-lounge', 'st-office', 'st-painting-wall'].map(function (p) { return '<button type="button" data-pp="' + p + '" aria-pressed="false" aria-label="Use this studio photo">' + SC.pic(p, { sizes: '120px', alt: '' }) + '</button>'; }).join('') + '</div></div>' + fld('caption', 'Caption', { ph: 'Where it is and what’s in it' }) + '</form>', {
      foot: '<button class="abtn" type="button" data-x>Cancel</button><button class="abtn abtn--fill" type="button" data-ok>Create room</button>', onOpen: function (d) {
        var show = function () { $('[data-nrph]', d).innerHTML = photo ? '<div class="photos" style="grid-template-columns:160px"><div class="ph">' + SC.pic(photo, { sizes: '160px', alt: 'Chosen photo' }) + '</div></div>' : ''; SC.media.hydrate(d); $$('[data-pp]', d).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pp === photo); }); };
        $('[data-nrup]', d).addEventListener('change', function () { upload(this.files, function (ids) { photo = ids[0]; show(); }); });
        $$('[data-pp]', d).forEach(function (b) { b.onclick = function () { photo = b.dataset.pp; show(); }; });
        $('[data-ok]', d).onclick = function () { var f = $('[data-nr]', d); if (!req(f)) return; if (!photo) { toast('Choose a photo for the room.'); return; } var x = formData(f); SC.save(function (s) { s.rooms.push({ id: SC.uid('room'), name: x.name.trim(), caption: x.caption.trim(), photo: photo, spots: [] }); ui.room.i = s.rooms.length - 1; }, 'New room ' + x.name); d.close(); ui.room.spot = -1; toast('Room created. Tap the photo to add tacks.'); R.rooms(); };
      }
    });
  }
  function pickItem(title, cb) {
    modal(title, '<div class="fld"><label for="pk-q">Search inventory</label><input class="ainput" id="pk-q" type="search" placeholder="Name or number"></div><ul class="inv" data-pk style="margin-top:10px"></ul>', {
      onOpen: function (d) {
        var q = $('#pk-q', d), draw = function () { var t = q.value.trim().toLowerCase(); var l = SC.items().filter(function (i) { return i.status !== 'archived' && i.kind === 'found' && (!t || (i.title + ' ' + no(i)).toLowerCase().indexOf(t) >= 0); }).slice(0, 40); $('[data-pk]', d).innerHTML = l.map(function (i) { return '<li style="grid-template-columns:56px minmax(0,1fr) auto">' + thumb(i) + '<div><div class="t">' + esc(i.title) + '</div><div class="m">' + no(i) + ' ' + bdg(i.status, SC.STATUS[i.status]) + '</div></div><button class="abtn abtn--sm abtn--fill" type="button" data-pick="' + i.id + '">Choose</button></li>'; }).join(''); SC.media.hydrate(d); $$('[data-pick]', d).forEach(function (b) { b.onclick = function () { d.close(); cb(b.dataset.pick); }; }); };
        q.addEventListener('input', draw); draw(); q.focus();
      }
    });
  }

  /* ---------- 5. appointments ---------- */
  ui.ap = { tab: 'requested', day: '', view: null };
  function apptCard(a) {
    var items = (a.items || []).map(SC.item).filter(Boolean), dur = S().settings.durations[a.type] || 45;
    return '<article class="appt" data-a="' + a.id + '"><div class="appt__h"><div><b>' + esc(a.name) + '</b>' + demoB(a) + '<div class="small mute">' + esc(SC.APPT_TYPES[a.type] || a.type) + ', party of ' + (a.party || 1) + ', ' + dur + ' min</div></div>' + bdg(a.status, ({ requested: 'Needs reply', confirmed: 'Confirmed', completed: 'Completed', declined: 'Declined' })[a.status]) + '</div>' +
      '<p class="appt__w">' + esc(SC.fdate(a.date, true)) + ', ' + SC.ftime(a.time) + '</p>' +
      (items.length ? '<div class="items">' + items.map(function (i) { return '<a href="' + itemLink(i.id) + '" target="_blank" rel="noopener">' + thumb(i, '') + esc(i.title) + '</a>'; }).join('') + '</div>' : '') +
      (a.note ? '<p class="note">“' + esc(a.note) + '”</p>' : '') +
      '<p class="small" style="margin:4px 0 0">' + [a.phone ? '<a class="alink" href="sms:' + a.phone.replace(/\D/g, '') + '">' + esc(a.phone) + '</a>' : '', a.email ? '<a class="alink" href="mailto:' + esc(a.email) + '">' + esc(a.email) + '</a>' : ''].filter(Boolean).join(' or ') + '</p>' +
      '<div class="btnrow">' + (a.status === 'requested' ? '<button class="abtn abtn--sm abtn--fill" type="button" data-ac="confirm">' + I('check') + 'Confirm</button><button class="abtn abtn--sm" type="button" data-ac="move">Suggest another time</button><button class="abtn abtn--sm abtn--danger" type="button" data-ac="decline">Decline</button>' : '') + (a.status === 'confirmed' ? '<button class="abtn abtn--sm" type="button" data-ac="done">Mark completed</button><button class="abtn abtn--sm" type="button" data-ac="move">Reschedule</button><button class="abtn abtn--sm" type="button" data-ac="text">Draft a reminder</button>' : '') + (a.status === 'completed' || a.status === 'declined' ? '<button class="abtn abtn--sm" type="button" data-ac="del">Remove</button>' : '') + '</div></article>';
  }
  function bindAppt(root) {
    $$('[data-ac]', root).forEach(function (b) {
      b.onclick = function () {
        var id = b.closest('[data-a]').dataset.a, a = S().appts.filter(function (x) { return x.id === id; })[0], act = b.dataset.ac;
        if (act === 'confirm') { SC.save(function () { a.status = 'confirmed'; }, 'Confirmed ' + a.name); draftText(a, 'confirm'); }
        if (act === 'decline') { SC.save(function () { a.status = 'declined'; }, 'Declined ' + a.name); draftText(a, 'decline'); }
        if (act === 'done') { SC.save(function () { a.status = 'completed'; }, 'Completed visit with ' + a.name); toast('Marked completed.'); }
        if (act === 'del') { SC.save(function (s) { s.appts = s.appts.filter(function (x) { return x.id !== id; }); }, 'Removed visit for ' + a.name); toast('Removed.'); }
        if (act === 'text') draftText(a, 'remind');
        if (act === 'move') return moveAppt(a);
        (R[cur])();
      };
    });
  }
  function draftText(a, kind) {
    var first = a.name.split(' ')[0], when = SC.fdate(a.date, true) + ' at ' + SC.ftime(a.time);
    var t = kind === 'confirm' ? 'Hi ' + first + ', this is Jerry at Sienna Cloud. You’re all set for ' + when + ' at 113 N. Three Notch Street in Troy. Text this number if anything changes. See you then!' :
      kind === 'decline' ? 'Hi ' + first + ', this is Jerry at Sienna Cloud. I’m sorry, we can’t make ' + when + ' work. Could another day suit you? You can pick a time at ' + SC.siteBase() + 'appointment.html' :
        kind === 'move' ? 'Hi ' + first + ', this is Jerry at Sienna Cloud. Could we do ' + when + ' instead? Let me know and I’ll hold it for you.' :
          'Hi ' + first + ', a quick reminder about your visit to Sienna Cloud on ' + when + '. We’re at 113 N. Three Notch Street. See you soon!';
    modal('Message for ' + a.name, '<p class="small mute" style="margin-top:0">Nothing is sent from the demo. Copy this and send it from your phone.</p><div class="fld"><label for="dt">Message</label><textarea id="dt" rows="5">' + esc(t) + '</textarea></div>', { sm: true, foot: '<button class="abtn" type="button" data-x>Done</button><button class="abtn abtn--fill" type="button" data-cp>' + I('copy') + 'Copy message</button>', onOpen: function (d) { $('[data-cp]', d).onclick = function () { copy($('#dt', d).value, 'Message'); }; } });
  }
  function moveAppt(a) {
    modal('Another time for ' + a.name, '<form class="af" data-mv><div class="row">' + fld('date', 'Day', { type: 'date', val: a.date, min: SC.today(), req: true }) + fld('time', 'Time', { type: 'select', val: a.time, opts: S().settings.slots.map(function (t) { return [t, SC.ftime(t)]; }) }) + '</div><label class="chk"><input type="checkbox" name="confirm" checked> Mark it confirmed</label></form>', { sm: true, foot: '<button class="abtn" type="button" data-x>Cancel</button><button class="abtn abtn--fill" type="button" data-ok>Save time</button>', onOpen: function (d) { $('[data-ok]', d).onclick = function () { var f = $('[data-mv]', d); if (!req(f)) return; var x = formData(f); SC.save(function () { a.date = x.date; a.time = x.time; if (x.confirm) a.status = 'confirmed'; }, 'Moved ' + a.name + ' to ' + SC.fdate(x.date)); d.close(); draftText(a, 'move'); (R[cur])(); }; } });
  }
  R.appointments = function () {
    var s = S(), A = ui.ap, today = SC.today();
    if (!A.view) { var n = new Date(); A.view = new Date(n.getFullYear(), n.getMonth(), 1); }
    var cnt = { requested: s.appts.filter(function (a) { return a.status === 'requested'; }).length, upcoming: s.appts.filter(function (a) { return a.status === 'confirmed' && a.date >= today; }).length };
    var list = s.appts.filter(function (a) {
      if (A.day) return a.date === A.day;
      if (A.tab === 'requested') return a.status === 'requested';
      if (A.tab === 'upcoming') return a.status === 'confirmed' && a.date >= today;
      if (A.tab === 'past') return a.date < today || a.status === 'completed' || a.status === 'declined';
      return true;
    }).sort(function (a, b) { return A.tab === 'past' ? (b.date + b.time).localeCompare(a.date + a.time) : (a.date + a.time).localeCompare(b.date + b.time); });
    main.innerHTML = '<div class="a-h"><div><h1>Appointments</h1><p>Requests from the website land here. Confirm them, suggest another time or block days you’re away.</p></div></div>' +
      '<div class="agrid agrid--2" style="align-items:start"><section class="acard">' + calHtml(A.view) + '</section>' +
      '<section><div class="seg" role="group" aria-label="Show">' + [['requested', 'Needs reply', cnt.requested], ['upcoming', 'Upcoming', cnt.upcoming], ['past', 'Past', ''], ['all', 'All', '']].map(function (x) { return '<button type="button" data-tab="' + x[0] + '" aria-pressed="' + (!A.day && A.tab === x[0]) + '">' + x[1] + (x[2] !== '' ? '<span class="cnt">' + x[2] + '</span>' : '') + '</button>'; }).join('') + '</div>' +
      (A.day ? '<div class="btnrow" style="margin:12px 0"><b>' + esc(SC.fdate(A.day, true)) + '</b><button class="alink" type="button" data-clearday>Show all days</button>' + dayActions(A.day) + '</div>' : '<div class="sp"></div>') +
      (list.length ? list.map(apptCard).join('') : '<p class="empty">' + (A.day ? 'No visits this day.' : A.tab === 'requested' ? 'All caught up. No requests waiting.' : 'Nothing here yet.') + '</p>') + '</section></div>' +
      '<div class="sp"></div><section class="acard"><h2 class="a-t">Appointment settings</h2><div class="agrid agrid--2">' +
      '<div class="af"><h3 class="a-t3">How long each kind of visit takes</h3><div class="row">' + Object.keys(SC.APPT_TYPES).map(function (k) { return fld('dur_' + k, SC.APPT_TYPES[k] + ' (minutes)', { type: 'number', min: 5, step: '5', val: s.settings.durations[k] }); }).join('') + '</div>' +
      '<fieldset class="fld"><legend>Days you take appointments</legend><div class="chips">' + SC.DOWL.map(function (d, i) { return '<label><input type="checkbox" name="days" value="' + i + '"' + (s.settings.days.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + d.slice(0, 3) + '</span></label>'; }).join('') + '</div></fieldset></div>' +
      '<div class="af"><h3 class="a-t3">Start times offered</h3><div class="slots">' + s.settings.slots.map(function (t) { return '<span>' + SC.ftime(t) + '<button type="button" data-rmslot="' + t + '" aria-label="Remove ' + SC.ftime(t) + '">' + I('x') + '</button></span>'; }).join('') + '</div><div class="btnrow"><label class="sr" for="addslot">Add a start time</label><input class="ainput" id="addslot" type="time" style="max-width:160px"><button class="abtn abtn--sm" type="button" data-addslot>Add time</button></div>' +
      '<h3 class="a-t3" style="margin-top:8px">Blocked days</h3><ul class="lst">' + s.blocked.slice().sort().map(function (d) { return '<li><span>' + esc(SC.fdate(d, true)) + (d < today ? ' <span class="mute small">(past)</span>' : '') + '</span><button class="abtn abtn--sm" type="button" data-unblock="' + d + '">Unblock</button></li>'; }).join('') + '</ul><div class="btnrow"><label class="sr" for="addblock">Block a day</label><input class="ainput" id="addblock" type="date" min="' + today + '" style="max-width:200px"><button class="abtn abtn--sm" type="button" data-addblock>Block day</button></div></div></div></section>';
    bindCal(); bindAppt(main);
    $$('[data-tab]').forEach(function (b) { b.onclick = function () { A.tab = b.dataset.tab; A.day = ''; R.appointments(); }; });
    var cd = $('[data-clearday]'); if (cd) cd.onclick = function () { A.day = ''; R.appointments(); };
    bindDayActions();
    Object.keys(SC.APPT_TYPES).forEach(function (k) { $('[name=dur_' + k + ']').addEventListener('change', function () { var v = Math.max(5, +this.value || 30); SC.save(function (s) { s.settings.durations[k] = v; }, SC.APPT_TYPES[k] + ' set to ' + v + ' min'); toast('Saved.'); }); });
    $$('[name=days]').forEach(function (c) { c.onchange = function () { var days = $$('[name=days]:checked').map(function (x) { return +x.value; }); SC.save(function (s) { s.settings.days = days; }, 'Appointment days updated'); toast('Appointment days saved. The website calendar is updated.'); }; });
    $$('[data-rmslot]').forEach(function (b) { b.onclick = function () { SC.save(function (s) { s.settings.slots = s.settings.slots.filter(function (t) { return t !== b.dataset.rmslot; }); }, 'Removed start time'); R.appointments(); }; });
    $('[data-addslot]').onclick = function () { var v = $('#addslot').value; if (!v) { toast('Pick a time first.'); return; } SC.save(function (s) { if (s.settings.slots.indexOf(v) < 0) s.settings.slots.push(v); s.settings.slots.sort(); }, 'Added start time ' + SC.ftime(v)); R.appointments(); };
    $$('[data-unblock]').forEach(function (b) { b.onclick = function () { SC.save(function (s) { s.blocked = s.blocked.filter(function (d) { return d !== b.dataset.unblock; }); }, 'Unblocked ' + SC.fdate(b.dataset.unblock)); R.appointments(); }; });
    $('[data-addblock]').onclick = function () { var v = $('#addblock').value; if (!v) { toast('Pick a day first.'); return; } SC.save(function (s) { if (s.blocked.indexOf(v) < 0) s.blocked.push(v); }, 'Blocked ' + SC.fdate(v)); toast('Blocked. Visitors can’t book that day.'); R.appointments(); };
  };
  function calHtml(view) {
    var s = S(), y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), today = SC.today();
    var h = '<div class="btnrow" style="justify-content:space-between;margin-bottom:8px"><button class="iconbtn" type="button" data-cm="-1" aria-label="Previous month">' + I('left') + '</button><h2 class="a-t" style="margin:0" aria-live="polite">' + SC.MONL[m] + ' ' + y + '</h2><button class="iconbtn" type="button" data-cm="1" aria-label="Next month">' + I('right') + '</button></div><div class="acal">' + SC.DOW.map(function (d) { return '<span class="dow">' + d.slice(0, 2) + '</span>'; }).join('');
    for (var i = 0; i < first; i++) h += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var iso = SC.iso(new Date(y, m, d)), dow = new Date(y, m, d).getDay(), ap = s.appts.filter(function (a) { return a.date === iso && a.status !== 'declined'; }), blk = s.blocked.indexOf(iso) >= 0, opn = s.openDays.some(function (o) { return o.date === iso; }), off = s.settings.days.indexOf(dow) < 0;
      var lab = SC.fdate(iso, true) + (ap.length ? ', ' + ap.length + (ap.length === 1 ? ' visit' : ' visits') : '') + (blk ? ', blocked' : '') + (opn ? ', open studio day' : '');
      h += '<button type="button" data-day="' + iso + '" class="' + [blk ? 'blk' : '', opn ? 'opn' : '', off && !opn ? 'off' : '', iso === today ? 'today' : ''].join(' ') + '" aria-pressed="' + (ui.ap.day === iso) + '" aria-label="' + esc(lab) + '"><span>' + d + '</span><span class="dots">' + ap.map(function (a) { return '<i class="' + (a.status === 'requested' ? 'req' : '') + '"></i>'; }).join('') + '</span></button>';
    }
    return h + '</div><div class="legend"><span><i style="background:var(--sienna)"></i>Needs reply</span><span><i style="background:var(--s2)"></i>Confirmed</span><span><i style="background:#f4e9cf;box-shadow:0 0 0 1px var(--mustard)"></i>Open studio</span><span><i style="background:repeating-linear-gradient(135deg,#f1ebe0 0 3px,#cdbfa6 3px 4px)"></i>Blocked</span></div>';
  }
  function bindCal() {
    $$('[data-cm]').forEach(function (b) { b.onclick = function () { var v = ui.ap.view; ui.ap.view = new Date(v.getFullYear(), v.getMonth() + +b.dataset.cm, 1); R.appointments(); }; });
    $$('[data-day]').forEach(function (b) { b.onclick = function () { ui.ap.day = ui.ap.day === b.dataset.day ? '' : b.dataset.day; R.appointments(); var x = $('[data-day="' + b.dataset.day + '"]'); if (x) x.focus(); }; });
  }
  function dayActions(d) {
    var s = S(), blk = s.blocked.indexOf(d) >= 0, opn = s.openDays.some(function (o) { return o.date === d; });
    if (d < SC.today()) return '';
    return (blk ? '<button class="abtn abtn--sm" type="button" data-da="unblock">Unblock day</button>' : '<button class="abtn abtn--sm" type="button" data-da="block">Block this day</button>') + (opn ? '' : '<button class="abtn abtn--sm" type="button" data-da="open">Make it an open day</button>');
  }
  function bindDayActions() {
    $$('[data-da]').forEach(function (b) {
      b.onclick = function () {
        var d = ui.ap.day, a = b.dataset.da;
        if (a === 'block') SC.save(function (s) { s.blocked.push(d); }, 'Blocked ' + SC.fdate(d));
        if (a === 'unblock') SC.save(function (s) { s.blocked = s.blocked.filter(function (x) { return x !== d; }); }, 'Unblocked ' + SC.fdate(d));
        if (a === 'open') return openDayModal(d);
        toast('Saved.'); R.appointments();
      };
    });
  }
  function openDayModal(date) {
    modal('Add an open studio day', '<form class="af" data-od>' + fld('title', 'Name', { val: 'Saturday open studio', req: true }) + '<div class="row3">' + fld('date', 'Day', { type: 'date', val: date || '', min: SC.today(), req: true }) + fld('start', 'Opens', { type: 'time', val: '10:00', req: true }) + fld('end', 'Closes', { type: 'time', val: '14:00', req: true }) + '</div><p class="small mute" style="margin:0">During these hours the website switches to “Open now” by itself.</p></form>', { sm: true, foot: '<button class="abtn" type="button" data-x>Cancel</button><button class="abtn abtn--fill" type="button" data-ok>Add open day</button>', onOpen: function (d) { $('[data-ok]', d).onclick = function () { var f = $('[data-od]', d); if (!req(f)) return; var x = formData(f); if (x.end <= x.start) { toast('Closing time needs to be after opening time.'); return; } SC.save(function (s) { s.openDays.push({ id: SC.uid('o'), date: x.date, start: x.start, end: x.end, title: x.title.trim() }); s.blocked = s.blocked.filter(function (b) { return b !== x.date; }); }, 'Open day added ' + SC.fdate(x.date)); d.close(); toast('Open day added. It’s on the Visit page now.'); (R[cur])(); }; } });
  }

  /* ---------- 6. studio hours ---------- */
  R.hours = function () {
    var s = S(), st = SC.studio(), today = SC.today();
    var ann = s.announcements.slice().sort(function (a, b) { return (b.start || '').localeCompare(a.start || ''); });
    main.innerHTML = '<div class="a-h"><div><h1>Studio hours</h1><p>What the website says about whether you’re open, plus open house days and short announcements.</p></div></div>' +
      '<section class="acard"><h2 class="a-t">Right now</h2>' + modesHtml(s.status, 'hr') + '<p class="small" style="margin:12px 0 0">Visitors see: <span class="a-pill" style="color:var(--ink);border-color:var(--line-2)" data-mode="' + st.mode + '"><i></i>' + esc(st.label) + '</span></p></section>' +
      '<div class="sp"></div><div class="agrid agrid--2"><section class="acard"><div class="btnrow" style="justify-content:space-between"><h2 class="a-t" style="margin:0">Open studio days</h2><button class="abtn abtn--sm abtn--fill" type="button" data-addod>' + I('plus') + 'Add open day</button></div><ul class="lst" style="margin-top:8px">' +
      s.openDays.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).map(function (o) { return '<li><span><b style="font-weight:500">' + esc(SC.fdate(o.date, true)) + '</b>, ' + SC.ftime(o.start) + ' to ' + SC.ftime(o.end) + '<br><span class="small mute">' + esc(o.title) + (o.date < today ? ' (past)' : '') + '</span>' + demoB(o) + '</span><button class="abtn abtn--sm" type="button" data-rmod="' + o.id + '">Remove</button></li>'; }).join('') + '</ul>' + (s.openDays.length ? '' : '<p class="empty">No open days. Add one and it appears on the website.</p>') + '</section>' +
      '<section class="acard"><h2 class="a-t">Announcements</h2><p class="small mute" style="margin-top:-4px">A bar across the top of every page. Each one turns itself off on its end date.</p><ul class="lst">' + ann.map(function (a) { var stt = a.end && a.end < today ? ['closed', 'Expired'] : a.start && a.start > today ? ['followup', 'Scheduled'] : ['confirmed', 'Showing now']; return '<li><span style="flex:1 1 220px">' + esc(a.text) + '<br><span class="small mute">' + (a.start ? esc(SC.fdate(a.start)) : 'Now') + ' to ' + (a.end ? esc(SC.fdate(a.end)) : 'until removed') + '</span> ' + bdg(stt[0], stt[1]) + demoB(a) + '</span><span class="btnrow">' + (stt[1] === 'Showing now' ? '<button class="abtn abtn--sm" type="button" data-endann="' + a.id + '">End now</button>' : '') + '<button class="abtn abtn--sm abtn--danger" type="button" data-rmann="' + a.id + '">Delete</button></span></li>'; }).join('') + '</ul><div class="sp"></div><button class="abtn abtn--fill" type="button" data-newann>' + I('mega') + 'New announcement</button></section></div>';
    bindModes(main, 'hr');
    $('[data-addod]').onclick = function () { openDayModal(''); };
    $$('[data-rmod]').forEach(function (b) { b.onclick = function () { SC.save(function (s) { s.openDays = s.openDays.filter(function (o) { return o.id !== b.dataset.rmod; }); }, 'Removed an open day'); toast('Removed.'); R.hours(); }; });
    $$('[data-rmann]').forEach(function (b) { b.onclick = function () { SC.save(function (s) { s.announcements = s.announcements.filter(function (o) { return o.id !== b.dataset.rmann; }); }, 'Deleted an announcement'); toast('Deleted.'); R.hours(); }; });
    $$('[data-endann]').forEach(function (b) { b.onclick = function () { SC.save(function (s) { s.announcements.forEach(function (o) { if (o.id === b.dataset.endann) o.end = SC.iso(SC.addDays(new Date(), -1)); }); }, 'Ended an announcement'); toast('Taken down from the website.'); R.hours(); }; });
    $('[data-newann]').onclick = announceModal;
  };
  function announceModal() {
    var pages = [['', 'No link'], ['collection.html', 'The collection'], ['new-arrivals.html', 'New arrivals'], ['prints-cards.html', 'Prints & cards'], ['fine-art.html', 'Fine art'], ['visit.html', 'Visit page'], ['appointment.html', 'Appointments'], ['journal.html', 'Journal']];
    modal('New announcement', '<form class="af" data-an>' + fld('text', 'Announcement', { req: true, ph: 'Open studio this Saturday, 10 to 2. New mid-century pieces!', hint: 'Keep it to one sentence.' }) + fld('link', 'Link it to', { type: 'select', opts: pages }) + '<div class="row">' + fld('start', 'Show from', { type: 'date', val: SC.today(), req: true }) + fld('end', 'Take down after', { type: 'date', val: SC.iso(SC.addDays(new Date(), 7)), req: true }) + '</div></form>', { sm: true, foot: '<button class="abtn" type="button" data-x>Cancel</button><button class="abtn abtn--fill" type="button" data-ok>Post on the website</button>', onOpen: function (d) { $('[name=text]', d).focus(); $('[data-ok]', d).onclick = function () { var f = $('[data-an]', d); if (!req(f)) return; var x = formData(f); if (x.end < x.start) { toast('The end date needs to be after the start.'); return; } SC.save(function (s) { s.announcements.unshift({ id: SC.uid('n'), text: x.text.trim(), link: x.link, start: x.start, end: x.end }); }, 'Posted announcement'); d.close(); toast('Posted. It comes down by itself after ' + esc(SC.fdate(x.end)) + '.'); (R[cur])(); }; } });
  }

  /* ---------- 7. inquiries ---------- */
  ui.iq = { st: 'new', type: '', open: '' };
  var QTYPES = { product: 'About a piece', commission: 'Commission', general: 'General', appointment: 'Appointment', order: 'Order request' };
  var QST = { new: 'New', followup: 'Follow up', replied: 'Replied', closed: 'Closed' };
  R.inquiries = function () {
    var s = S(), f = ui.iq;
    var c = function (st) { return s.inquiries.filter(function (q) { return q.status === st; }).length; };
    var list = s.inquiries.filter(function (q) { return (f.st === 'all' || q.status === f.st) && (!f.type || q.type === f.type); }).sort(function (a, b) { return b.created - a.created; });
    main.innerHTML = '<div class="a-h"><div><h1>Inquiries</h1><p>Questions about pieces, commission requests, order requests from the cart and general messages from the website.</p></div></div>' +
      '<div class="tools"><div class="seg" role="group" aria-label="Status">' + Object.keys(QST).concat('all').map(function (k) { return '<button type="button" data-qs="' + k + '" aria-pressed="' + (f.st === k) + '">' + (QST[k] || 'All') + (k !== 'all' ? '<span class="cnt">' + c(k) + '</span>' : '') + '</button>'; }).join('') + '</div><label class="sr" for="qt">Type</label><select class="ainput ainput--sel" id="qt"><option value="">Every type</option>' + Object.keys(QTYPES).map(function (k) { return '<option value="' + k + '"' + (f.type === k ? ' selected' : '') + '>' + QTYPES[k] + '</option>'; }).join('') + '</select></div>' +
      (list.length ? list.map(inqHtml).join('') : '<p class="empty">Nothing here. ' + (f.st === 'new' ? 'You’re caught up.' : '') + '</p>');
    $$('[data-qs]').forEach(function (b) { b.onclick = function () { f.st = b.dataset.qs; R.inquiries(); }; });
    $('#qt').onchange = function () { f.type = this.value; R.inquiries(); };
    $$('.inq>button').forEach(function (b) { b.onclick = function () { var id = b.closest('.inq').dataset.q; f.open = f.open === id ? '' : id; R.inquiries(); var el = $('.inq[data-q="' + id + '"]>button'); if (el) el.focus(); }; });
    var o = $('.inq[data-q="' + f.open + '"]'); if (o) bindInq(o);
  };
  function inqHtml(q) {
    var it = q.item ? SC.item(q.item) : null, open = ui.iq.open === q.id;
    var h = '<article class="inq" data-q="' + q.id + '"><button type="button" aria-expanded="' + open + '"><span class="w"><b>' + esc(q.name) + '</b>' + bdg('owner', QTYPES[q.type] || q.type) + demoB(q) + '</span><span class="w">' + bdg(q.status, QST[q.status]) + '<span class="small mute">' + esc(SC.ago(q.created)) + '</span></span><span class="ex">' + esc(q.msg) + '</span></button>';
    if (open) {
      var lines = (q.items || []).map(function (l) { var x = SC.item(l.id); return x ? '<a class="itemchip" href="' + itemLink(x.id) + '" target="_blank" rel="noopener">' + thumb(x, '') + esc(l.qty + ' × ' + x.title + (l.variant ? ' (' + l.variant + ')' : '')) + ' ' + bdg(x.status, SC.STATUS[x.status]) + '</a>' : ''; }).join(' ');
      h += '<div class="body"><p style="white-space:pre-wrap">' + esc(q.msg) + '</p>' + (it && !q.items ? '<p><a class="itemchip" href="' + itemLink(it.id) + '" target="_blank" rel="noopener">' + thumb(it, '') + esc(it.title) + ', ' + money(it.price) + ' ' + bdg(it.status, SC.STATUS[it.status]) + '</a></p>' : '') + (lines ? '<p class="btnrow">' + lines + '</p>' : '') +
        '<p class="small">Reach them at <b>' + esc(q.contact) + '</b> <button class="alink" type="button" data-cpc>Copy</button></p>' +
        '<ul class="notes">' + (q.notes || []).map(function (n) { return '<li>' + esc(n.text) + '<time>' + esc(SC.ago(n.t)) + '</time></li>'; }).join('') + '</ul>' +
        '<div class="af"><div class="row">' + fld('status', 'Status', { type: 'select', val: q.status, opts: Object.keys(QST).map(function (k) { return [k, QST[k]]; }) }) + fld('followUp', 'Follow up on', { type: 'date', val: q.followUp || '' }) + '</div>' + fld('note', 'Add an internal note', { type: 'textarea', rows: 2, ph: 'Only you two see these.' }) +
        '<div class="btnrow"><button class="abtn abtn--sm" type="button" data-addnote>Save note</button><button class="abtn abtn--sm abtn--fill" type="button" data-reply>' + I('chat') + 'Draft a reply</button>' + (q.type === 'order' ? '<button class="abtn abtn--sm" type="button" data-sellall>Mark these sold</button><button class="abtn abtn--sm" type="button" data-release>Release holds</button>' : '') + '<button class="abtn abtn--sm abtn--danger" type="button" data-delq>Delete</button></div></div></div>';
    }
    return h + '</article>';
  }
  function bindInq(el) {
    var q = S().inquiries.filter(function (x) { return x.id === el.dataset.q; })[0];
    $('[data-cpc]', el).onclick = function () { copy(q.contact, 'Contact'); };
    $('[name=status]', el).onchange = function () { var v = this.value; SC.save(function () { q.status = v; }, q.name + ': ' + QST[v]); toast('Marked ' + QST[v].toLowerCase() + '.'); };
    $('[name=followUp]', el).onchange = function () { var v = this.value; SC.save(function () { q.followUp = v; if (v && q.status === 'new') q.status = 'followup'; }, 'Follow-up set for ' + q.name); toast(v ? 'Reminder set for ' + esc(SC.fdate(v)) + '.' : 'Reminder cleared.'); };
    $('[data-addnote]', el).onclick = function () { var t = $('[name=note]', el).value.trim(); if (!t) { toast('Write the note first.'); return; } SC.save(function () { (q.notes = q.notes || []).push({ t: Date.now(), text: t }); }, 'Note on ' + q.name); toast('Note saved.'); R.inquiries(); };
    $('[data-reply]', el).onclick = function () {
      var it = q.item ? SC.item(q.item) : null, first = q.name.split(' ')[0];
      var t = q.type === 'commission' ? 'Hi ' + first + ', thanks for thinking of me for this. I’d love to hear more. Could you send a few photos? Then we can talk about size and timing. Jerry, Sienna Cloud' :
        q.type === 'order' ? 'Hi ' + first + ', thanks for your order from Sienna Cloud! I’m holding everything for you. I’ll send a total with ' + (/ship/.test(q.msg) ? 'shipping' : 'pickup details') + ' shortly. Jerry' :
          it ? 'Hi ' + first + ', thanks for asking about the ' + it.title.toLowerCase() + '. ' + (it.status === 'available' ? 'It’s still here. ' : it.status === 'sold' ? 'I’m sorry, it has sold, but I’ll keep an eye out for something similar. ' : '') + 'Happy to answer anything else, or set up a time to see it: ' + SC.pieceUrl(it) + ' Jerry, Sienna Cloud' :
            'Hi ' + first + ', thanks for reaching out to Sienna Cloud. ';
      modal('Reply to ' + q.name, '<p class="small mute" style="margin-top:0">Nothing is sent from the demo. Copy this and send it from your phone or email.</p><div class="fld"><label for="rp">Reply</label><textarea id="rp" rows="6">' + esc(t) + '</textarea></div>', { sm: true, foot: '<button class="abtn" type="button" data-x>Close</button><button class="abtn" type="button" data-cp>' + I('copy') + 'Copy</button><button class="abtn abtn--fill" type="button" data-mr>Copy and mark replied</button>', onOpen: function (d) { $('[data-cp]', d).onclick = function () { copy($('#rp', d).value, 'Reply'); }; $('[data-mr]', d).onclick = function () { copy($('#rp', d).value, 'Reply'); SC.save(function () { q.status = 'replied'; }, 'Replied to ' + q.name); d.close(); R.inquiries(); }; } });
    };
    var sa = $('[data-sellall]', el); if (sa) sa.onclick = function () { SC.save(function () { (q.items || []).forEach(function (l) { var x = SC.item(l.id); if (!x) return; if (x.kind === 'found' || x.kind === 'art') { x.status = 'sold'; x.soldAt = SC.today(); delete x.holdFor; } else if (x.stock != null) x.stock = Math.max(0, x.stock - l.qty); }); q.status = 'closed'; }, 'Order from ' + q.name + ' marked sold'); toast('Marked sold. One-of-a-kind pieces moved to the Sold archive.'); R.inquiries(); };
    var rl = $('[data-release]', el); if (rl) rl.onclick = function () { SC.save(function () { (q.items || []).forEach(function (l) { var x = SC.item(l.id); if (x && x.status === 'hold') { x.status = 'available'; delete x.holdFor; } }); }, 'Released holds for ' + q.name); toast('Holds released. Those pieces are available again.'); R.inquiries(); };
    $('[data-delq]', el).onclick = function () { confirmBox('Delete this inquiry?', 'It will be removed from the dashboard.', 'Delete', function () { SC.save(function (s) { s.inquiries = s.inquiries.filter(function (x) { return x.id !== q.id; }); }, 'Deleted inquiry from ' + q.name); R.inquiries(); }, true); };
  }

  /* ---------- 8. wishlists ---------- */
  var STOP = 'a an the and or for with from that this like some something looking want wants would any please our your into just more piece pieces kind sort size good nice'.split(' ');
  function matches(w) {
    var words = (w.want || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (x) { return x.length > 2 && STOP.indexOf(x) < 0; }).map(function (x) { return x.replace(/(es|s)$/, ''); });
    return SC.items().filter(function (i) { return i.status === 'available' && i.kind !== 'merch'; }).map(function (i) {
      var hay = (i.title + ' ' + (i.subtitle || '') + ' ' + (i.story || '') + ' ' + (i.materials || '') + ' ' + (i.series || '') + ' ' + (i.medium || '')).toLowerCase();
      var sc = 0; words.forEach(function (x) { if (hay.indexOf(x) >= 0) sc += 2; });
      if (w.cats && w.cats.length && i.cats.some(function (c) { return w.cats.indexOf(c) >= 0; })) sc += 1;
      if (w.style && w.style !== 'Not sure' && i.style === w.style) sc += 1;
      if (w.ref && w.ref === i.id) sc = 0;
      if (w.budget && i.price != null && (i.price < w.budget[0] || i.price > w.budget[1])) sc = 0;
      return { it: i, sc: sc, id: i.id };
    }).filter(function (x) { return x.sc >= 2; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 4);
  }
  ui.wl = { st: 'open' };
  R.wishlists = function () {
    var s = S(), list = s.wishlists.filter(function (w) { return ui.wl.st === 'all' || w.status === ui.wl.st; }).sort(function (a, b) { return b.created - a.created; });
    main.innerHTML = '<div class="a-h"><div><h1>Wishlists</h1><p>People who asked you to “find me something similar.” When something in inventory fits, it shows up here, and you can draft a text to them.</p></div></div>' +
      '<div class="tools"><div class="seg" role="group" aria-label="Show">' + [['open', 'Still looking'], ['found', 'Found'], ['closed', 'Closed'], ['all', 'All']].map(function (x) { return '<button type="button" data-ws="' + x[0] + '" aria-pressed="' + (ui.wl.st === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      (list.length ? list.map(function (w) {
        var m = w.status === 'open' ? matches(w) : [];
        return '<article class="wish" data-w="' + w.id + '"><div class="appt__h"><div><b style="font-size:17px;font-weight:500">' + esc(w.name) + '</b>' + demoB(w) + '<div class="small mute">' + esc(w.contact) + ', asked ' + esc(SC.ago(w.created)) + '</div></div><label class="sr" for="ws-' + w.id + '">Status</label><select class="ainput ainput--sel" id="ws-' + w.id + '" data-wst style="width:auto;min-height:38px">' + [['open', 'Still looking'], ['found', 'Found it'], ['closed', 'Closed']].map(function (x) { return '<option value="' + x[0] + '"' + (w.status === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
          '<p class="appt__w">“' + esc(w.want) + '”</p><p class="small mute" style="margin:0">' + [w.style, w.budget ? 'Budget ' + SC.money(w.budget[0]) + ' to ' + SC.money(w.budget[1]) : 'No budget given', (w.cats || []).map(SC.catLabel).join(', ')].filter(Boolean).join('. ') + (w.ref && SC.item(w.ref) ? '. Saw: ' + esc(SC.item(w.ref).title) : '') + '</p>' +
          (w.status === 'open' ? (m.length ? '<h3 class="a-t3" style="margin-top:14px">In stock now</h3><div class="matches">' + m.map(function (x) { var sent = (w.notified || []).indexOf(x.id) >= 0; return '<div class="match">' + SC.pic(x.it.photos[0], { sizes: '200px', alt: '' }) + '<div><b>' + esc(x.it.title) + '</b><span class="mute">' + no(x.it) + ', ' + money(x.it.price) + '</span>' + (sent ? '<span class="small">' + I('check') + ' Notified</span>' : '') + '<button class="abtn abtn--sm' + (sent ? '' : ' abtn--fill') + '" type="button" data-notify="' + x.id + '">' + (sent ? 'Draft again' : 'Draft a text') + '</button></div></div>'; }).join('') + '</div>' : '<p class="small mute" style="margin:12px 0 0">Nothing in inventory matches yet. New pieces are checked automatically.</p>') : '') +
          '<div class="btnrow" style="margin-top:12px"><button class="alink" type="button" data-wdel>Delete</button></div></article>';
      }).join('') : '<p class="empty">No wishlists here.</p>');
    $$('[data-ws]').forEach(function (b) { b.onclick = function () { ui.wl.st = b.dataset.ws; R.wishlists(); }; });
    $$('.wish').forEach(function (el) {
      var w = S().wishlists.filter(function (x) { return x.id === el.dataset.w; })[0];
      $('[data-wst]', el).onchange = function () { var v = this.value; SC.save(function () { w.status = v; }, w.name + ' wishlist: ' + v); toast('Updated.'); R.wishlists(); };
      $('[data-wdel]', el).onclick = function () { confirmBox('Delete ' + w.name + '’s wishlist?', 'They won’t be matched against new pieces anymore.', 'Delete', function () { SC.save(function (s) { s.wishlists = s.wishlists.filter(function (x) { return x.id !== w.id; }); }, 'Deleted wishlist'); R.wishlists(); }, true); };
      $$('[data-notify]', el).forEach(function (b) {
        b.onclick = function () {
          var it = SC.item(b.dataset.notify), first = w.name.split(' ')[0];
          var t = 'Hi ' + first + ', it’s Jerry at Sienna Cloud. You asked us to keep an eye out for ' + w.want.charAt(0).toLowerCase() + w.want.slice(1).replace(/\.$/, '') + '. This just came in: ' + it.title + ', ' + SC.priceText(it) + '. ' + SC.pieceUrl(it) + ' Want me to hold it for you?';
          modal('Text for ' + w.name, '<p class="small mute" style="margin-top:0">Nothing is sent from the demo. Copy it and send it from your phone to ' + esc(w.contact) + '.</p><div class="fld"><label for="nt">Message</label><textarea id="nt" rows="6">' + esc(t) + '</textarea></div>', { sm: true, foot: '<button class="abtn" type="button" data-x>Close</button><button class="abtn abtn--fill" type="button" data-cp>' + I('copy') + 'Copy and mark notified</button>', onOpen: function (d) { $('[data-cp]', d).onclick = function () { copy($('#nt', d).value, 'Message'); SC.save(function () { w.notified = (w.notified || []).concat(it.id).filter(function (v, i, a) { return a.indexOf(v) === i; }); }, 'Drafted a match for ' + w.name); d.close(); R.wishlists(); }; } });
        };
      });
    });
  };

  /* ---------- 9. artwork ---------- */
  ui.art = { f: 'art' };
  R.artwork = function () {
    var s = S(), c = s.content, f = ui.art.f;
    var list = SC.items().filter(function (i) { if (f === 'sold') return (i.kind === 'art' || i.kind === 'print') && i.status === 'sold'; return i.kind === f && i.status !== 'sold'; });
    main.innerHTML = '<div class="a-h"><div><h1>Artwork</h1><p>Originals, prints and cards, edition counts and whether you’re taking commissions.</p></div><div class="acts"><button class="abtn abtn--fill" type="button" data-newart>' + I('plus') + 'Add artwork</button></div></div>' +
      '<section class="acard"><h2 class="a-t">Commissions</h2><form class="af" data-cm-f><div class="row">' + fld('commissions', 'Are you taking commissions?', { type: 'select', val: c.commissions, opts: [['open', 'Yes, open'], ['limited', 'A few spots left'], ['waitlist', 'Taking a waitlist'], ['closed', 'Not right now']] }) + fld('commissionNote', 'Note on the Commissions page', { val: c.commissionNote }) + '</div><div><button class="abtn abtn--fill abtn--sm" type="submit">Save</button></div></form></section><div class="sp"></div>' +
      '<div class="tools"><div class="seg" role="group" aria-label="Show">' + [['art', 'Originals'], ['print', 'Prints & cards'], ['merch', 'Merchandise'], ['sold', 'Sold art']].map(function (x) { return '<button type="button" data-af="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<section class="acard"><div class="twrap"><table class="atable atable--stack"><thead><tr><th></th><th>Title</th><th>Series</th><th>Size</th><th class="num">Price</th>' + (f === 'print' ? '<th class="num">Edition</th><th class="num">Edition sold</th><th class="num">In stock</th>' : f === 'merch' ? '<th class="num">In stock</th>' : '') + '<th>Status</th><th></th></tr></thead><tbody>' +
      list.map(function (i) {
        return '<tr data-art="' + i.id + '"><td>' + thumb(i, '') + '</td><td class="tt">' + esc(i.title) + (i.subtitle ? '<div class="small mute">' + esc(i.subtitle) + '</div>' : '') + '</td><td data-l="Series">' + esc(i.series || '') + '</td><td data-l="Size" class="small">' + esc(i.dims || '') + '</td>' +
          '<td data-l="Price" class="num"><label class="sr" for="p-' + i.id + '">Price</label><input class="ainput" id="p-' + i.id + '" type="number" min="0" inputmode="decimal" data-k="price" value="' + (i.price == null ? '' : i.price) + '"></td>' +
          (f === 'print' ? '<td data-l="Edition" class="num"><input class="ainput" type="number" min="0" data-k="ed_size" aria-label="Edition size" value="' + (i.edition ? i.edition.size : '') + '" placeholder="Open"></td><td data-l="Edition sold" class="num"><input class="ainput" type="number" min="0" data-k="ed_sold" aria-label="Edition sold" value="' + (i.edition ? i.edition.sold : '') + '"></td><td data-l="In stock" class="num"><input class="ainput" type="number" min="0" data-k="stock" aria-label="In stock" value="' + (i.stock == null ? '' : i.stock) + '"></td>' : f === 'merch' ? '<td data-l="In stock" class="num"><input class="ainput" type="number" min="0" data-k="stock" aria-label="In stock" value="' + (i.stock == null ? '' : i.stock) + '"></td>' : '') +
          '<td data-l="Status"><select class="ainput ainput--sel" data-k="status" aria-label="Status">' + ['available', 'hold', 'sold', 'archived'].map(function (x) { return '<option value="' + x + '"' + (i.status === x ? ' selected' : '') + '>' + SC.STATUS[x] + '</option>'; }).join('') + '</select>' + (f === 'sold' && i.soldAt ? '<div class="small mute">' + esc(SC.fdateY(i.soldAt)) + '</div>' : '') + '</td><td><button class="abtn abtn--sm" type="button" data-eart>' + I('edit') + 'Edit</button></td></tr>';
      }).join('') + '</tbody></table></div>' + (list.length ? '' : '<p class="empty">Nothing here.</p>') + '<p class="small mute">Prices and sizes for pieces marked “from siennacloud.com” came from the current online store. Leave edition blank for open editions.</p></section>';
    $('[data-cm-f]').addEventListener('submit', function (e) { e.preventDefault(); var x = formData(this); SC.save(function (s) { s.content.commissions = x.commissions; s.content.commissionNote = x.commissionNote.trim(); }, 'Commission status updated'); toast('Saved. The Fine art and Commissions pages are updated.'); });
    $$('[data-af]').forEach(function (b) { b.onclick = function () { ui.art.f = b.dataset.af; R.artwork(); }; });
    $('[data-newart]').onclick = function () { editor(null, { kind: 'art', cats: ['art'], origin: 'created', style: 'Fine art', era: 'Contemporary' }); };
    $$('[data-art]').forEach(function (tr) {
      var it = SC.item(tr.dataset.art);
      $$('[data-k]', tr).forEach(function (inp) {
        inp.addEventListener('change', function () {
          var k = inp.dataset.k, v = inp.value;
          if (k === 'status') { if (v === 'hold') holdModal(it.id, function () { R.artwork(); }); else { setStatus(it.id, v); R.artwork(); } return; }
          SC.save(function () {
            if (k === 'price') it.price = v === '' ? null : +v;
            if (k === 'stock') { if (v === '') delete it.stock; else it.stock = +v; }
            if (k === 'ed_size') { if (v === '') delete it.edition; else it.edition = { size: +v, sold: it.edition ? Math.min(+v, it.edition.sold || 0) : 0 }; }
            if (k === 'ed_sold') { if (!it.edition) it.edition = { size: +v, sold: +v }; else it.edition.sold = Math.min(it.edition.size, +v || 0); }
          }, it.title + ': ' + k.replace('ed_', 'edition ') + ' updated');
          toast('Saved.');
        });
      });
      $('[data-eart]', tr).onclick = function () { editor(it.id); };
    });
  };

  /* ---------- 10. website content ---------- */
  R.content = function () {
    var s = S(), c = s.content, idx = window.SC_POSTS_INDEX || [];
    var heroPics = ['st-gallery-hall', 'st-front-room', 'st-office', 'st-back-room', 'st-window-planter', 'st-painting-wall'];
    if (heroPics.indexOf(c.heroPhoto) < 0) heroPics.unshift(c.heroPhoto);
    main.innerHTML = '<div class="a-h"><div><h1>Website content</h1><p>The words and pictures on the homepage, your bios, contact details and the journal.</p></div><div class="acts"><a class="abtn" href="index.html" target="_blank" rel="noopener">' + I('eye') + 'Open homepage</a></div></div>' +
      '<div class="agrid agrid--2"><section class="acard"><h2 class="a-t">Homepage</h2><form class="af" data-cf="home">' + fld('heroA', 'Headline, first line', { val: c.heroA, req: true }) + fld('heroB', 'Headline, second line', { val: c.heroB, req: true }) + fld('heroSub', 'Under the headline', { type: 'textarea', rows: 3, val: c.heroSub, req: true }) +
      '<fieldset class="fld"><legend>Main photo</legend><div class="pickgrid" data-heropick>' + heroPics.map(function (p) { return '<button type="button" data-hp="' + p + '" aria-pressed="' + (p === c.heroPhoto) + '" aria-label="Use this photo">' + SC.pic(p, { sizes: '140px', alt: '' }) + '</button>'; }).join('') + '</div><label class="drop" style="min-height:80px;margin-top:8px">' + I('upload') + '<span>Upload a new photo</span><input type="file" accept="image/*" data-heroup></label></fieldset>' +
      '<div><button class="abtn abtn--fill" type="submit">Save homepage</button></div></form></section>' +
      '<section class="acard"><h2 class="a-t">About you</h2><form class="af" data-cf="bio">' + fld('jerry', 'Jerry’s bio', { type: 'textarea', rows: 6, val: c.jerry, req: true }) + fld('lana', 'Lana’s bio', { type: 'textarea', rows: 5, val: c.lana, req: true }) + '<div><button class="abtn abtn--fill" type="submit">Save bios</button></div></form></section>' +
      '<section class="acard"><h2 class="a-t">Contact details</h2><form class="af" data-cf="contact"><div class="row">' + fld('phone', 'Phone', { val: c.phone, req: true, type: 'tel' }) + fld('phoneNote', 'Phone note', { val: c.phoneNote }) + '</div>' + fld('email', 'Email', { val: c.email, type: 'email', req: true }) + '<div class="row">' + fld('address', 'Studio street address', { val: c.address, req: true }) + fld('city', 'City, state, ZIP', { val: c.city, req: true }) + '</div>' + fld('facebook', 'Facebook page', { val: c.facebook, type: 'url' }) + '<div><button class="abtn abtn--fill" type="submit">Save contact details</button></div></form></section>' +
      '<section class="acard"><h2 class="a-t">Announcements</h2><p class="mute" style="margin-top:0">' + SC.announcements().length + ' showing on the site now.</p><div class="btnrow"><button class="abtn abtn--fill" type="button" data-ann>' + I('mega') + 'New announcement</button><a class="abtn" href="#hours">Manage announcements</a></div></section></div>' +
      '<div class="sp"></div><section class="acard"><div class="btnrow" style="justify-content:space-between"><h2 class="a-t" style="margin:0">Studio journal</h2><button class="abtn abtn--fill abtn--sm" type="button" data-newpost>' + I('edit') + 'Write an entry</button></div>' +
      (s.journal.length ? '<h3 class="a-t3" style="margin-top:14px">Your new entries</h3><ul class="lst">' + s.journal.map(function (p) { return '<li><span>' + esc(p.title) + ' <span class="small mute">' + esc(SC.fdate(p.date)) + '</span> ' + bdg(p.published ? 'confirmed' : 'closed', p.published ? 'Published' : 'Draft') + '</span><span class="btnrow"><a class="abtn abtn--sm" href="article.html?p=' + encodeURIComponent(p.id) + '" target="_blank" rel="noopener">View</a><button class="abtn abtn--sm" type="button" data-pub="' + p.id + '">' + (p.published ? 'Unpublish' : 'Publish') + '</button><button class="abtn abtn--sm abtn--danger" type="button" data-delpost="' + p.id + '">Delete</button></span></li>'; }).join('') + '</ul>' : '') +
      '<h3 class="a-t3" style="margin-top:14px">From siennacloud.com (' + idx.length + ')</h3><ul class="lst">' + idx.map(function (p) { var hid = s.hiddenPosts.indexOf(p.slug) >= 0; return '<li><span>' + esc(p.title) + ' <span class="small mute">' + esc(SC.fdateY(p.date)) + '</span>' + (hid ? ' ' + bdg('closed', 'Hidden') : '') + '</span><span class="btnrow"><a class="abtn abtn--sm" href="article.html?p=' + p.slug + '" target="_blank" rel="noopener">View</a><button class="abtn abtn--sm" type="button" data-hide="' + p.slug + '">' + (hid ? 'Show' : 'Hide') + '</button></span></li>'; }).join('') + '</ul></section>';
    var heroSel = c.heroPhoto;
    $$('[data-hp]').forEach(function (b) { b.onclick = function () { heroSel = b.dataset.hp; $$('[data-hp]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }; });
    $('[data-heroup]').addEventListener('change', function () { upload(this.files, function (ids) { heroSel = ids[0]; var g = $('[data-heropick]'); g.insertAdjacentHTML('afterbegin', '<button type="button" data-hp="' + ids[0] + '" aria-pressed="true">' + SC.pic(ids[0], { sizes: '140px', alt: 'Uploaded photo' }) + '</button>'); $$('[data-hp]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.hp === heroSel); x.onclick = function () { heroSel = x.dataset.hp; $$('[data-hp]').forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); }; }); SC.media.hydrate(g); }); });
    $$('[data-cf]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault(); if (!req(f)) return; var x = formData(f);
        if (x.email && !/^\S+@\S+\.\S+$/.test(x.email)) { toast('That email address doesn’t look right.'); return; }
        SC.save(function (s) { Object.keys(x).forEach(function (k) { s.content[k] = String(x[k]).trim(); }); if (f.dataset.cf === 'home') s.content.heroPhoto = heroSel; }, ({ home: 'Homepage', bio: 'Bios', contact: 'Contact details' })[f.dataset.cf] + ' updated');
        toast('Saved. The website is updated. <a href="index.html" target="_blank" rel="noopener">See it</a>');
      });
    });
    $('[data-ann]').onclick = announceModal;
    $('[data-newpost]').onclick = postEditor;
    $$('[data-pub]').forEach(function (b) { b.onclick = function () { SC.save(function (s) { s.journal.forEach(function (p) { if (p.id === b.dataset.pub) p.published = !p.published; }); }, 'Journal entry updated'); toast('Updated.'); R.content(); }; });
    $$('[data-delpost]').forEach(function (b) { b.onclick = function () { confirmBox('Delete this entry?', 'It will be removed from the journal.', 'Delete', function () { SC.save(function (s) { s.journal = s.journal.filter(function (p) { return p.id !== b.dataset.delpost; }); }, 'Deleted a journal entry'); R.content(); }, true); }; });
    $$('[data-hide]').forEach(function (b) { b.onclick = function () { var sl = b.dataset.hide; SC.save(function (s) { var i = s.hiddenPosts.indexOf(sl); if (i >= 0) s.hiddenPosts.splice(i, 1); else s.hiddenPosts.push(sl); }, 'Journal visibility changed'); toast('Updated.'); R.content(); }; });
  };
  function postEditor() {
    var photo = null;
    modal('Write a journal entry', '<form class="af" data-pe>' + fld('title', 'Title', { req: true }) + '<div class="row">' + fld('cat', 'Topic', { type: 'select', opts: ['Studio life', 'Finds', 'Fine art', 'Birds Inspire', 'Commissions', 'Restoration', 'Design', 'Illuminations'] }) + fld('date', 'Date', { type: 'date', val: SC.today(), req: true }) + '</div><div class="fld"><b>Photo</b><div data-peph></div><label class="drop" style="min-height:90px">' + I('camera') + '<span>Add a photo</span><input type="file" accept="image/*" data-peup></label></div>' + fld('body', 'The entry', { type: 'textarea', rows: 10, req: true, hint: 'Leave a blank line between paragraphs.' }) + '</form>', {
      foot: '<button class="abtn" type="button" data-x>Cancel</button><button class="abtn" type="button" data-draft>Save draft</button><button class="abtn abtn--fill" type="button" data-pubnow>Publish</button>', onOpen: function (d) {
        $('[data-peup]', d).addEventListener('change', function () { upload(this.files, function (ids) { photo = ids[0]; $('[data-peph]', d).innerHTML = '<div class="photos" style="grid-template-columns:140px"><div class="ph">' + SC.pic(photo, { sizes: '140px', alt: 'Entry photo' }) + '</div></div>'; SC.media.hydrate(d); }); });
        var go = function (pub) { var f = $('[data-pe]', d); if (!req(f)) return; var x = formData(f); var id = SC.slugify(x.title) + '-' + Date.now().toString(36).slice(-4); SC.save(function (s) { s.journal.unshift({ id: id, title: x.title.trim(), cat: x.cat, date: x.date, photo: photo, body: x.body.trim(), published: pub }); }, (pub ? 'Published ' : 'Drafted ') + x.title); d.close(); toast(pub ? 'Published. <a href="article.html?p=' + encodeURIComponent(id) + '" target="_blank" rel="noopener">Read it on the site</a>' : 'Draft saved.'); R.content(); };
        $('[data-draft]', d).onclick = function () { go(false); }; $('[data-pubnow]', d).onclick = function () { go(true); };
      }
    });
  }

  /* ---------- 11. reports ---------- */
  R.reports = function () {
    var s = S(), items = SC.items(), today = new Date(), t = SC.today();
    var avail = items.filter(function (i) { return i.status === 'available'; }), hold = items.filter(function (i) { return i.status === 'hold'; });
    var value = avail.reduce(function (a, i) { return a + (i.price != null ? i.price * (i.stock && i.kind !== 'found' && i.kind !== 'art' ? 1 : 1) : 0); }, 0);
    var askN = avail.filter(function (i) { return i.price == null; }).length;
    var d30 = SC.iso(SC.addDays(today, -30)), sold30 = items.filter(function (i) { return i.status === 'sold' && i.soldAt >= d30; }), sold30v = sold30.reduce(function (a, i) { return a + (i.price || 0); }, 0);
    var next14 = s.appts.filter(function (a) { return a.date >= t && a.date <= SC.iso(SC.addDays(today, 14)) && (a.status === 'confirmed' || a.status === 'requested'); }).length;
    var open = items.filter(function (i) { return i.status !== 'archived'; });
    var byViews = open.slice().sort(function (a, b) { return b.views - a.views; }).slice(0, 8), bySaves = open.slice().sort(function (a, b) { return b.saves - a.saves; }).slice(0, 8);
    var cats = SC.CATS.map(function (c) { var l = open.filter(function (i) { return i.cats.indexOf(c.k) >= 0; }); return { label: c.label, value: l.reduce(function (a, i) { return a + (i.views || 0); }, 0) }; }).sort(function (a, b) { return b.value - a.value; });
    // appointment activity by week: 6 weeks back to 3 ahead
    var monday = function (d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
    var w0 = monday(today), weeks = [];
    for (var k = -6; k <= 3; k++) { var a = SC.addDays(w0, k * 7), b = SC.addDays(a, 6), ai = SC.iso(a), bi = SC.iso(b); weeks.push({ label: SC.MON[a.getMonth()] + ' ' + a.getDate(), value: s.appts.filter(function (x) { return x.date >= ai && x.date <= bi && x.status !== 'declined'; }).length, now: k === 0, range: SC.fdate(ai) + ' to ' + SC.fdate(bi) }); }
    var stc = ['requested', 'confirmed', 'completed', 'declined'].map(function (k, i) { return { label: ({ requested: 'Needs reply', confirmed: 'Confirmed', completed: 'Completed', declined: 'Declined' })[k], value: s.appts.filter(function (a) { return a.status === k; }).length, color: ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)'][i], dark: i === 2 }; });
    var recent = items.filter(function (i) { return i.status === 'sold' && i.soldAt; }).sort(function (a, b) { return b.soldAt.localeCompare(a.soldAt); }).slice(0, 8);
    main.innerHTML = '<div class="a-h"><div><h1>Reports</h1><p>How the shop is doing. View and save counts in this demo start from sample numbers and go up as people use the preview site in this browser.</p></div></div>' +
      '<section class="acard"><div class="l mute">Value of available pieces on the floor</div><div class="hero-fig">' + SC.money(value) + '</div><p class="small mute" style="margin:4px 0 0">' + avail.length + ' priced or “ask” pieces available' + (askN ? ', ' + askN + ' marked “ask for price” and not counted' : '') + '.</p></section><div class="sp"></div>' +
      '<div class="tiles">' + tile('Available', avail.length, 'pieces') + tile('On hold', hold.length, hold.length === 1 ? 'piece' : 'pieces') + tile('Sold, last 30 days', sold30.length, SC.money(sold30v) + ' in sales') + tile('Visits, next 14 days', next14, 'requested or confirmed') + tile('Open wishlists', s.wishlists.filter(function (w) { return w.status === 'open'; }).length, 'people waiting') + '</div><div class="sp"></div>' +
      '<div class="agrid agrid--2">' +
      '<section class="acard">' + hbars('Most viewed pieces', 'Page views of each piece', byViews.map(function (i) { return { label: i.title, value: i.views }; }), 'views') + '</section>' +
      '<section class="acard">' + hbars('Most saved pieces', 'Times visitors tapped the heart', bySaves.map(function (i) { return { label: i.title, value: i.saves }; }), 'saves') + '</section>' +
      '<section class="acard">' + hbars('Popular categories', 'Total views of pieces in each category', cats, 'views') + '</section>' +
      '<section class="acard">' + colChart('Appointment activity', 'Visits per week, not counting declined. This week is in blue.', weeks) + '<div class="sp"></div>' + segChart('Requests by status', 'Every appointment in the system', stc) + '</section></div><div class="sp"></div>' +
      '<section class="acard"><h2 class="a-t">Recently sold</h2><div class="twrap"><table class="atable"><thead><tr><th>Piece</th><th>Sold</th><th class="num">Days on the floor</th><th class="num">Price</th></tr></thead><tbody>' + recent.map(function (i) { var days = i.addedAt ? Math.max(0, Math.round((SC.parse(i.soldAt) - SC.parse(i.addedAt)) / 864e5)) : null; return '<tr><td><a class="alink" href="' + itemLink(i.id) + '" target="_blank" rel="noopener">' + esc(i.title) + '</a></td><td>' + esc(SC.fdateY(i.soldAt)) + '</td><td class="num">' + (days == null ? '' : days) + '</td><td class="num">' + money(i.price) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    bindTips(main);
  };
  function tile(l, v, d) { return '<div class="tile"><div class="l">' + esc(l) + '</div><div class="v">' + v + '</div><div class="d">' + esc(d) + '</div></div>'; }
  function table(rows, unit) { return '<details><summary>Show as a table</summary><table><thead><tr><th>Name</th><th>' + esc(unit) + '</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + esc(r.label) + (r.range ? ' (' + esc(r.range) + ')' : '') + '</td><td>' + r.value.toLocaleString() + '</td></tr>'; }).join('') + '</tbody></table></details>'; }
  function hbars(title, sub, rows, unit) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; }).concat(1));
    return '<figure class="chart"><figcaption><h2 class="a-t" style="margin:0">' + esc(title) + '</h2><p>' + esc(sub) + '</p></figcaption><div class="hbars" role="list">' + rows.map(function (r) { return '<div class="hbar" role="listitem" tabindex="0" data-tip="' + esc(r.label + ': ' + r.value.toLocaleString() + ' ' + unit) + '"><span class="bl">' + esc(r.label) + '</span><span class="bt"><i style="width:' + (r.value / max * 82).toFixed(1) + '%"></i><b>' + r.value.toLocaleString() + '</b></span></div>'; }).join('') + '</div>' + table(rows, unit.charAt(0).toUpperCase() + unit.slice(1)) + '</figure>';
  }
  function colChart(title, sub, rows) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; }).concat(1));
    return '<figure class="chart"><figcaption><h2 class="a-t" style="margin:0">' + esc(title) + '</h2><p>' + esc(sub) + '</p></figcaption><div class="cols" role="list">' + rows.map(function (r) { return '<div class="c' + (r.now ? ' now' : '') + '" role="listitem" tabindex="0" data-tip="' + esc('Week of ' + r.range + ': ' + r.value + (r.value === 1 ? ' visit' : ' visits')) + '">' + (r.value ? '<b>' + r.value + '</b>' : '') + '<i style="height:' + (r.value / max * 82).toFixed(1) + '%' + (r.value ? '' : ';height:0') + '"></i></div>'; }).join('') + '</div><div class="xl" aria-hidden="true">' + rows.map(function (r, i) { return '<span>' + (i % 2 === 0 || r.now ? esc(r.now ? 'This wk' : r.label) : '') + '</span>'; }).join('') + '</div>' + table(rows, 'Visits') + '</figure>';
  }
  function segChart(title, sub, parts) {
    var tot = parts.reduce(function (a, p) { return a + p.value; }, 0) || 1;
    return '<figure class="chart"><figcaption><h2 class="a-t" style="margin:0">' + esc(title) + '</h2><p>' + esc(sub) + '</p></figcaption><div class="segbar" role="img" aria-label="' + esc(parts.map(function (p) { return p.label + ' ' + p.value; }).join(', ')) + '">' + parts.filter(function (p) { return p.value; }).map(function (p) { var pct = p.value / tot * 100; return '<i class="' + (p.dark ? 'dk' : '') + '" style="width:' + pct + '%;background:' + p.color + '" tabindex="0" data-tip="' + esc(p.label + ': ' + p.value + ' (' + Math.round(pct) + '%)') + '">' + (pct >= 12 ? p.value : '') + '</i>'; }).join('') + '</div><div class="keys">' + parts.map(function (p) { return '<span><i style="background:' + p.color + '"></i>' + esc(p.label) + '</span>'; }).join('') + '</div>' + table(parts, 'Appointments') + '</figure>';
  }

  /* ---------- 12. social ---------- */
  ui.social = { tpl: 'new', item: '', fmt: 'square', plat: 'facebook' };
  R.social = function () {
    var so = ui.social, items = SC.items();
    var pool = so.tpl === 'sold' ? items.filter(function (i) { return i.status === 'sold'; }) : so.tpl === 'art' ? items.filter(function (i) { return (i.kind === 'art' || i.kind === 'print') && i.status === 'available'; }) : items.filter(function (i) { return i.kind === 'found' && i.status === 'available'; });
    pool.sort(function (a, b) { return (b.addedAt || '').localeCompare(a.addedAt || ''); });
    if (so.tpl !== 'open' && (!so.item || pool.map(function (i) { return i.id; }).indexOf(so.item) < 0)) so.item = pool[0] ? pool[0].id : '';
    main.innerHTML = '<div class="a-h"><div><h1>Social posts</h1><p>A caption and a branded picture for Facebook or Instagram. Nothing is posted from here: copy the caption, download the picture and post from your phone.</p></div></div>' +
      '<div class="social"><section class="acard af">' +
      '<fieldset class="fld"><legend>What are you posting?</legend><div class="chips">' + [['new', 'New find'], ['art', 'Artwork'], ['sold', 'Just sold'], ['open', 'Open studio day']].map(function (x) { return '<label><input type="radio" name="tpl" value="' + x[0] + '"' + (so.tpl === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      (so.tpl !== 'open' ? fld('item', 'Which piece?', { type: 'select', val: so.item, opts: pool.map(function (i) { return [i.id, no(i) + ', ' + i.title]; }) }) : '<p class="small mute" style="margin:0">' + (SC.studio().next ? 'Uses your next open day: ' + esc(SC.fdate(SC.studio().next.date, true)) + '.' : 'No open day on the calendar yet. <a class="alink" href="#hours">Add one</a>.') + '</p>') +
      '<fieldset class="fld"><legend>Where?</legend><div class="chips">' + [['facebook', 'Facebook'], ['instagram', 'Instagram']].map(function (x) { return '<label><input type="radio" name="plat" value="' + x[0] + '"' + (so.plat === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<div class="fld"><label for="cap">Caption</label><textarea id="cap" rows="9"></textarea><div class="hint">Edit it however you like before copying.</div></div><div class="btnrow"><button class="abtn abtn--fill" type="button" data-cpcap>' + I('copy') + 'Copy caption</button></div></section>' +
      '<section class="acard"><fieldset class="fld" style="margin-bottom:12px"><legend>Picture size</legend><div class="chips">' + [['square', 'Square post'], ['portrait', 'Tall post'], ['story', 'Story']].map(function (x) { return '<label><input type="radio" name="fmt" value="' + x[0] + '"' + (so.fmt === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '</div></fieldset><div class="canvaswrap"><canvas data-cv role="img" aria-label="Preview of the social media picture"></canvas></div><div class="btnrow" style="margin-top:12px"><button class="abtn abtn--fill" type="button" data-dl>' + I('download') + 'Download picture</button></div></section></div>';
    $$('[name=tpl]').forEach(function (r) { r.onchange = function () { so.tpl = r.value; so.item = ''; R.social(); }; });
    $$('[name=plat]').forEach(function (r) { r.onchange = function () { so.plat = r.value; $('#cap').value = caption(); }; });
    $$('[name=fmt]').forEach(function (r) { r.onchange = function () { so.fmt = r.value; draw(); }; });
    var isel = $('[name=item]'); if (isel) isel.onchange = function () { so.item = isel.value; $('#cap').value = caption(); draw(); };
    $('#cap').value = caption();
    $('[data-cpcap]').onclick = function () { copy($('#cap').value, 'Caption'); };
    $('[data-dl]').onclick = function () {
      /* Encode inside the click: toBlob's async callback can be held back by Chrome and loses the tap's download permission in Safari. */
      var cv = $('[data-cv]'), url;
      try { var d = cv.toDataURL('image/png'), bin = atob(d.split(',')[1]), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); url = URL.createObjectURL(new Blob([u8], { type: 'image/png' })); }
      catch (e) { toast('That picture couldn’t be saved. Try another photo.'); return; }
      var a = document.createElement('a'); a.href = url; a.download = 'sienna-cloud-' + (so.item || 'open-studio').toLowerCase() + '-' + so.fmt + '.png'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500); toast('Picture downloaded.');
    };
    draw();
  };
  function caption() {
    var so = ui.social, it = SC.item(so.item), ig = so.plat === 'instagram', c = S().content, nx = SC.studio().next;
    var tags = ig ? '\n\n#SiennaCloud #TroyAlabama #DowntownTroy #PikeCounty ' + (so.tpl === 'art' ? '#AlabamaArtist #OriginalArt' : '#MidCenturyModern #VintageFinds #Antiques') : '';
    var link = it ? SC.pieceUrl(it) : SC.siteBase() + 'visit.html';
    if (so.tpl === 'open') return (nx ? 'Open studio ' + SC.fdate(nx.date, true) + ', ' + SC.ftime(nx.start) + ' to ' + SC.ftime(nx.end) + '!' : 'Open studio coming soon!') + ' Come see the newest finds and Jerry’s latest work at 113 N. Three Notch Street, just off the square in Troy.\n\nCan’t make it? Text ' + c.phone + ' and we’ll set up a time.' + (ig ? '\n\nDetails: link in bio, or ' : '\n\n') + link + tags;
    if (!it) return '';
    if (so.tpl === 'sold') return 'Sold! The ' + it.title.toLowerCase() + ' found a new home. Thank you!\n\nLooking for something like it? Tell us what you’re hunting for and we’ll keep an eye out: ' + SC.siteBase() + 'sold.html#similar' + tags;
    if (so.tpl === 'art') return it.title + (it.subtitle ? ': ' + it.subtitle : '') + '\n' + [it.medium, it.dims].filter(Boolean).join(', ') + '\n\n' + (it.story || '').split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.') + '\n\n' + SC.priceText(it) + '. See it in person at the studio, or online:' + (ig ? ' link in bio, or ' : ' ') + link + tags;
    return 'Just in at Sienna Cloud: ' + it.title.toLowerCase() + (it.era ? ' (' + it.era.toLowerCase() + ')' : '') + '. ' + SC.priceText(it) + '.\n\n' + (it.story ? it.story.split('. ')[0].replace(/\.?$/, '.') + '\n\n' : '') + 'Come see it at 113 N. Three Notch Street in Troy, or text ' + c.phone + ' to set up a visit. ' + (ig ? 'Link in bio, or ' : '') + link + tags;
  }
  function loadImg(src) { return new Promise(function (res) { if (!src) return res(null); var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  function draw() {
    var so = ui.social, cv = $('[data-cv]'); if (!cv) return;
    var W = 1080, H = so.fmt === 'square' ? 1080 : so.fmt === 'portrait' ? 1350 : 1920; cv.width = W; cv.height = H;
    var g = cv.getContext('2d'), it = SC.item(so.item), nx = SC.studio().next;
    var fonts = Promise.all(['400 60px "Libre Caslon Display"', 'italic 40px "Libre Caslon Text"', '500 30px Jost', '60px "Reenie Beanie"'].map(function (f) { return document.fonts ? document.fonts.load(f).catch(function () { }) : null; }));
    var photoId = so.tpl === 'open' ? 'st-gallery-hall' : it && it.photos[0];
    Promise.all([fonts, SC.srcAsync(photoId, 960).then(loadImg), loadImg('img/logo-480.webp')]).then(function (r) {
      var im = r[1], logo = r[2];
      g.fillStyle = '#F5F0E6'; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(101,71,53,.05)'; for (var n = 0; n < 900; n++) g.fillRect((n * 97.3) % W, (n * 61.7 * 1.3) % H, 2, 2);
      var pad = 70, top = 150, ph = so.fmt === 'square' ? 600 : so.fmt === 'portrait' ? 820 : 1180, pw = W - pad * 2;
      g.fillStyle = '#252522'; g.font = '500 28px Jost'; g.textBaseline = 'alphabetic';
      if (logo) g.drawImage(logo, pad, 46, 74, 72);
      g.font = '400 40px "Libre Caslon Display"'; g.fillText('Sienna Cloud', pad + 92, 92); g.font = 'italic 24px "Libre Caslon Text"'; g.fillStyle = '#654735'; g.fillText('Art & antiques in downtown Troy, Alabama', pad + 92, 124);
      // print with shadow
      g.save(); g.shadowColor = 'rgba(37,37,34,.35)'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = '#fbf8f1'; g.translate(W / 2, top + ph / 2); g.rotate(-0.012); g.fillRect(-pw / 2 - 14, -ph / 2 - 14, pw + 28, ph + 28); g.restore();
      if (im) { var s = Math.max(pw / im.width, ph / im.height), sw = pw / s, sh = ph / s; g.save(); g.translate(W / 2, top + ph / 2); g.rotate(-0.012); g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, -pw / 2, -ph / 2, pw, ph); g.restore(); }
      var y = top + ph + 90;
      if (so.tpl === 'sold') { g.save(); g.translate(W - 250, top + 110); g.rotate(-0.14); g.strokeStyle = '#A54D32'; g.lineWidth = 6; g.strokeRect(-130, -52, 260, 104); g.fillStyle = 'rgba(245,240,230,.85)'; g.fillRect(-127, -49, 254, 98); g.fillStyle = '#A54D32'; g.font = '600 62px Jost'; g.textAlign = 'center'; g.fillText('SOLD', 0, 22); g.restore(); }
      g.textAlign = 'left';
      var title = so.tpl === 'open' ? 'Open studio' : it ? it.title : '', sub = so.tpl === 'open' ? (nx ? SC.fdate(nx.date, true) + ', ' + SC.ftime(nx.start) + ' to ' + SC.ftime(nx.end) : 'Dates coming soon') : so.tpl === 'sold' ? 'Found a new home. Thank you!' : it ? [it.era, it.dims].filter(Boolean).join(', ') : '';
      g.fillStyle = '#252522'; g.font = '400 ' + (title.length > 26 ? 54 : 66) + 'px "Libre Caslon Display"'; wrap(g, title, pad, y, W - pad * 2 - (so.tpl === 'sold' || so.tpl === 'open' ? 0 : 260), title.length > 26 ? 60 : 72, 2);
      g.font = 'italic 32px "Libre Caslon Text"'; g.fillStyle = '#654735'; g.fillText(sub, pad, y + (title.length > 26 ? 130 : 96));
      // manila tag with number + price
      if (it && so.tpl !== 'sold' && so.tpl !== 'open') {
        var tx = W - pad - 240, ty = y - 70; g.save(); g.translate(tx + 120, ty + 60); g.rotate(-0.08); g.translate(-120, -60);
        g.fillStyle = '#efe0bd'; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.beginPath(); g.moveTo(30, 0); g.lineTo(240, 0); g.lineTo(240, 120); g.lineTo(30, 120); g.lineTo(0, 60); g.closePath(); g.fill(); g.shadowColor = 'transparent';
        g.fillStyle = '#F5F0E6'; g.beginPath(); g.arc(26, 60, 9, 0, 7); g.fill(); g.strokeStyle = '#b68f43'; g.lineWidth = 4; g.stroke();
        g.fillStyle = '#654735'; g.font = 'italic 24px "Libre Caslon Text"'; g.fillText(no(it), 56, 42); g.fillStyle = '#252522'; g.font = '400 ' + (SC.priceText(it).length > 9 ? 30 : 44) + 'px "Libre Caslon Display"'; g.fillText(SC.priceText(it), 56, 92); g.restore();
      }
      g.fillStyle = '#293F35'; g.fillRect(0, H - 96, W, 96); g.fillStyle = '#F5F0E6'; g.font = '500 28px Jost'; g.fillText('113 N. Three Notch Street, Troy', pad, H - 38); g.textAlign = 'right'; g.fillStyle = '#e8cf95'; g.font = '62px "Reenie Beanie"'; g.fillText(so.tpl === 'open' ? 'come on in' : so.tpl === 'sold' ? 'more coming soon' : 'found it here', W - pad, H - 30); g.textAlign = 'left';
    });
  }
  function wrap(g, text, x, y, maxW, lh, maxLines) { var words = String(text).split(' '), line = '', n = 0; for (var i = 0; i < words.length; i++) { var test = line ? line + ' ' + words[i] : words[i]; if (g.measureText(test).width > maxW && line) { g.fillText(line, x, y + n * lh); n++; line = words[i]; if (n >= maxLines - 1) { var rest = words.slice(i).join(' '); while (g.measureText(rest + '…').width > maxW && rest.length) rest = rest.slice(0, -1); g.fillText(rest + (rest.length < words.slice(i).join(' ').length ? '…' : ''), x, y + n * lh); return; } } else line = test; } g.fillText(line, x, y + n * lh); }

  /* ---------- 13. before launch ---------- */
  var CHECK = [
    ['addr', 'Which address should the public see?', 'The studio is 113 N. Three Notch Street (on the current Contact and About pages). The Squarespace business settings also list 115 Dendron Avenue, Troy AL 36081. This concept shows only the studio address. Confirm whether Dendron Avenue is a mailing address and should stay off the site.'],
    ['hours', 'Real hours and open studio days', 'The current site has no posted hours: it says “by appointment or during special ‘open’ times.” The open days, blocked days and appointment times in this demo are samples.'],
    ['inventory', 'Replace the sample listings with real inventory', 'The antiques, vintage and mid-century listings use Sienna Cloud’s own photos, but their prices, sizes, conditions and availability are made up and marked “sample”. Several photos are crops from room shots and are low resolution.'],
    ['art', 'Confirm which artwork is still available', 'Titles, media, sizes and prices come from the current online store (listed in 2021). Be Still, Life 01 is marked sold there. Frame sizes for the Be Still, Life pieces and Not Forgotten aren’t listed.'],
    ['burlap', 'Is the Burlap & Silk booth and V-ROOM current?', 'From an August 2023 post. The V-ROOM photos are used for “Shop the room” and are captioned as styled at Burlap & Silk.'],
    ['lana', 'A photo of Lana', 'There is no photo of Lana on the current site, so an illustration stands in.'],
    ['email', 'Show the Gmail address publicly?', 'jjkees@gmail.com is published on the current blog. Consider a studio address on the new domain.'],
    ['map', 'Check the map pin', 'The pin is placed by street data and labeled approximate.'],
    ['ship', 'Shipping and payment', 'The cart sends an order request instead of charging a card. Decide on payments (Square, Stripe or pay at pickup) and a shipping policy.'],
    ['social', 'Facebook link and any Instagram account', 'The Facebook page link is from the current site. No Instagram account was found.'],
    ['resume', 'Resume or vita download', 'The current About page offers a downloadable vita. It isn’t included in this concept.'],
    ['photos', 'Permission for third-party photos', 'Pike County Art Guild work by other artists was left out of this concept. The for-sale-sign photo on Our story (from Jerry’s 2020 post) shows the former tenant law firm’s names and phone number; crop or swap it if you’d rather not. Confirm any other photos that show people or other artists’ work.']
  ];
  R.confirm = function () {
    var s = S(); s.checklist = s.checklist || {};
    var done = CHECK.filter(function (c) { return s.checklist[c[0]]; }).length;
    main.innerHTML = '<div class="a-h"><div><h1>Before launch</h1><p>Things to confirm with Jerry and Lana before this concept becomes the real site. ' + done + ' of ' + CHECK.length + ' checked.</p></div></div><section class="acard"><ul class="check">' + CHECK.map(function (c) { var on = !!s.checklist[c[0]]; return '<li' + (on ? ' class="done"' : '') + '><input type="checkbox" id="ck-' + c[0] + '" data-ck="' + c[0] + '"' + (on ? ' checked' : '') + '><label for="ck-' + c[0] + '"><b>' + esc(c[1]) + '</b><p>' + esc(c[2]) + '</p></label></li>'; }).join('') + '</ul></section>' +
      '<div class="sp"></div><section class="acard"><h2 class="a-t">Reset the demo</h2><p class="mute" style="margin-top:0">Puts everything back the way it started: inventory, appointments, inquiries, wishlists, hours and content. Also clears favorites, the cart and uploaded photos in this browser.</p><button class="abtn abtn--danger" type="button" data-reset>' + I('refresh') + 'Reset demo data</button></section>';
    $$('[data-ck]').forEach(function (c) { c.onchange = function () { SC.save(function (s) { s.checklist = s.checklist || {}; s.checklist[c.dataset.ck] = c.checked; }); R.confirm(); }; });
  };

  /* ---------- boot ---------- */
  route();
})();
