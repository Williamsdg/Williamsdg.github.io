/* Green Carts HQ: core (shell, routing, drawer, modal, helpers, charts, overview).
   Sections live in admin-ops.js and admin-cms.js and register themselves on window.HQ. Demonstration data only. */
(function () {
  'use strict';
  var GC = window.GC, A = window.GCA, e = GC.esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var HQ = window.HQ = {
    $: $, $$: $$, ic: A.icon,
    ui: { route: 'overview', drawer: null, modal: null, res: { q: '', status: 'all', when: 'upcoming', source: 'all', limit: 40 }, cal: { start: '', days: 14, sel: null }, fleet: { status: 'all', model: 'all' }, cust: { q: '' }, pay: { kind: 'all' }, dispatch: { date: '' }, cms: { tab: 'carts', device: 'desktop', page: 'index.html' }, rep: { period: '30' } },
    views: {}, updaters: {}, acts: {}, forms: {}, changes: {}, inputs: {}, drawers: {}, modals: {},
    titles: { overview: 'Overview', reservations: 'Reservations', calendar: 'Rental Calendar', fleet: 'Fleet Management', customers: 'Customers', payments: 'Payments', maintenance: 'Maintenance', dispatch: 'Dispatch', website: 'Website Editor', guide: 'Island Guide', reviews: 'Reviews', reports: 'Reports', settings: 'Settings' }
  };
  var ic = A.icon;

  /* ---------------------------------------------------------------- small helpers */
  var toastT;
  HQ.toast = function (msg, bad) { var t = $('#toast'); t.textContent = msg; t.classList.toggle('is-bad', !!bad); t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, bad ? 5200 : 2600); };
  HQ.tryDo = function (fn, okMsg) { try { var r = fn(); if (okMsg) HQ.toast(okMsg); return r === undefined ? true : r; } catch (err) { HQ.toast(err.message || 'That did not work.', true); return false; } };
  HQ.modelName = function (id) { var m = GC.model(id, GC.state.content) || GC.model(id); return m ? m.name : id; };
  HQ.modelOf = function (id) { return GC.model(id, GC.state.content) || GC.model(id) || { name: id, seats: 0, rate: 0, photo: 'img/logo-192.png' }; };
  HQ.thumb = function (m) { return m.thumb || m.photo; };
  HQ.resBadge = function (r) { var m = { requested: ['amber', 'clock', 'Requested'], confirmed: ['blue', 'check', 'Confirmed'], out: ['green', 'key', 'On the road'], returned: ['grey', 'undo', 'Returned'], cancelled: ['grey', 'x', 'Cancelled'] }[r.status] || ['grey', 'info', r.status]; return '<span class="bd bd-' + m[0] + '">' + ic(m[1]) + m[2] + '</span>'; };
  HQ.payBadge = function (r) { var s = GC.payStatus(r), m = { paid: ['green', 'check', 'Paid'], deposit: ['teal', 'card', 'Deposit paid'], unpaid: ['red', 'alert', 'Unpaid'], refunded: ['grey', 'undo', 'Refunded'] }[s]; return '<span class="bd bd-' + m[0] + '">' + ic(m[1]) + m[2] + '</span>'; };
  HQ.unitBadge = function (s) { var m = { available: ['green', 'check', 'Available'], rented: ['teal', 'key', 'On the road'], reserved: ['blue', 'cal', 'Reserved today'], maintenance: ['red', 'wrench', 'In maintenance'], retired: ['grey', 'x', 'Retired'] }[s] || ['grey', 'info', s]; return '<span class="bd bd-' + m[0] + '">' + ic(m[1]) + m[2] + '</span>'; };
  HQ.prioBadge = function (p) { var m = { low: ['grey', 'Low'], medium: ['blue', 'Medium'], high: ['amber', 'High'], urgent: ['red', 'Urgent'] }[p] || ['grey', p]; return '<span class="bd bd-' + m[0] + '">' + m[1] + ' priority</span>'; };
  HQ.tkStatus = { 'awaiting-repair': 'Awaiting repair', 'in-progress': 'In progress', scheduled: 'Scheduled', open: 'Open', done: 'Completed' };
  HQ.opts = function (list, sel) { return list.map(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + e(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + e(l) + '</option>'; }).join(''); };
  // labelled field. o: {type, options, hint, full, attrs, rows}
  HQ.fld = function (label, name, value, o) {
    o = o || {}; var at = ' name="' + e(name) + '"' + (o.attrs ? ' ' + o.attrs : ''), ctl;
    if (o.options) ctl = '<select' + at + '>' + HQ.opts(o.options, value) + '</select>';
    else if (o.type === 'textarea') ctl = '<textarea' + at + (o.rows ? ' rows="' + o.rows + '"' : '') + '>' + e(value == null ? '' : value) + '</textarea>';
    else ctl = '<input type="' + (o.type || 'text') + '"' + at + ' value="' + e(value == null ? '' : value) + '">';
    return '<label class="f' + (o.full ? ' full' : '') + '"><span>' + label + '</span>' + ctl + (o.hint ? '<small>' + o.hint + '</small>' : '') + '</label>';
  };
  HQ.formData = function (form) { var o = {}; $$('input,select,textarea', form).forEach(function (i) { if (!i.name) return; if (i.type === 'checkbox') o[i.name] = i.checked; else if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; } else if (i.type !== 'file') o[i.name] = i.value; }); return o; };
  HQ.download = function (name, text, type) { var b = new Blob([text], { type: type || 'text/plain' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400); };
  HQ.csv = function (rows) { return rows.map(function (r) { return r.map(function (c) { c = c == null ? '' : String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n'); };
  HQ.narrow = function () { return window.innerWidth < 700; };
  HQ.resLine = function (r) { return e(GC.cartsLabel(r)) + ', ' + GC.dateRange(r.start, r.end); };

  /* ---------------------------------------------------------------- rendering */
  function focusKey(el) { if (!el || !el.getAttribute) return ''; var d = el.dataset || {}; return el.getAttribute('data-k') || (d.act ? 'a:' + d.act + ':' + (d.id || d.ref || d.i || d.v || '') : el.name ? 'n:' + el.name : ''); }
  function restoreFocus(root, key) { if (!key) return; var all = $$('[data-k],[data-act],[name]', root); for (var i = 0; i < all.length; i++) if (focusKey(all[i]) === key) { try { all[i].focus({ preventScroll: true }); } catch (x) { /* ignore */ } return; } }
  function typingIn(root) { var ae = document.activeElement; return !!(ae && root.contains(ae) && ((ae.tagName === 'INPUT' && !/^(checkbox|radio|file|button|submit|range)$/.test(ae.type)) || ae.tagName === 'TEXTAREA')); }
  HQ.render = function (force) {
    var v = $('#view'), route = HQ.ui.route;
    chrome();
    if (!force && HQ.updaters[route] && HQ.updaters[route](v)) { HQ._pending = false; return; }
    if (!force && typingIn(v)) { HQ._pending = true; return; }
    HQ._pending = false;
    var key = v.contains(document.activeElement) ? focusKey(document.activeElement) : '', y = window.scrollY;
    v.innerHTML = (HQ.views[route] || HQ.views.overview)();
    if (HQ.after && HQ.after[route]) HQ.after[route](v);
    restoreFocus(v, key); if (window.scrollY !== y) window.scrollTo(0, y);
  };
  HQ.after = {}; HQ.focusKey = focusKey; HQ.restoreFocus = restoreFocus; HQ.typingIn = typingIn;
  function chrome() {
    var route = HQ.ui.route, s = GC.state;
    $('#page-title').textContent = HQ.titles[route] || 'Overview'; document.title = (HQ.titles[route] || 'Overview') + ' | Green Carts HQ';
    $$('[data-nav]').forEach(function (a) { if (a.dataset.nav === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var badges = { reservations: s.reservations.filter(function (r) { return r.status === 'requested'; }).length + s.reservations.filter(function (r) { return r.extension && r.extension.status === 'pending'; }).length,
      maintenance: s.tickets.filter(function (t) { return t.status !== 'done' && t.kind !== 'service'; }).length + s.issues.filter(function (i) { return i.status === 'new'; }).length, website: GC.hasDraft() ? 1 : 0 };
    $$('[data-badge]').forEach(function (b) { var n = badges[b.dataset.badge] || 0; b.hidden = !n; b.textContent = b.dataset.badge === 'website' ? 'Draft' : n; });
    var t = GC.fmtTime(GC.nowTime()); $$('[data-clock]').forEach(function (c) { if (c.textContent !== t) c.textContent = t; });
  }
  HQ.go = function (route) { if (location.hash !== '#' + route) location.hash = route; else { HQ.ui.route = route; HQ.render(true); } };
  function onHash() {
    var h = location.hash.replace(/^#/, '').split('/')[0]; if (!HQ.titles[h]) h = 'overview';
    var changed = h !== HQ.ui.route; HQ.ui.route = h; navOpen(false); HQ.render(true); if (changed) { window.scrollTo(0, 0); }
  }

  /* ---------------------------------------------------------------- drawer + modal */
  function scrim() { $('#scrim').hidden = !(HQ.ui.drawer || HQ.ui.modal || $('#side').classList.contains('is-open')); document.documentElement.style.overflow = (HQ.ui.drawer || HQ.ui.modal) ? 'hidden' : ''; }
  HQ.renderDrawer = function (force) {
    var d = $('#drawer'), u = HQ.ui.drawer;
    if (!u) { d.hidden = true; d.innerHTML = ''; scrim(); return; }
    if (!force && typingIn(d)) { HQ._pendingDrawer = true; return; }
    HQ._pendingDrawer = false;
    var body = $('.dr-b', d), y = body ? body.scrollTop : 0, key = d.contains(document.activeElement) ? focusKey(document.activeElement) : '';
    var html = HQ.drawers[u.type] ? HQ.drawers[u.type](u.id, u) : '';
    if (!html) { HQ.ui.drawer = null; d.hidden = true; d.innerHTML = ''; scrim(); return; }
    d.innerHTML = html; d.hidden = false; scrim();
    var nb = $('.dr-b', d); if (nb) nb.scrollTop = y; restoreFocus(d, key);
  };
  HQ.openDrawer = function (type, id, extra) { if (!HQ.ui.drawer) HQ._drawerBack = document.activeElement; HQ.ui.drawer = Object.assign({ type: type, id: id }, extra || {}); HQ.renderDrawer(true); var d = $('#drawer'); var b = $('.dr-b', d); if (b) b.scrollTop = 0; var c = $('[data-act="drawer-close"]', d); if (c) c.focus(); };
  HQ.closeDrawer = function () { HQ.ui.drawer = null; HQ.renderDrawer(true); if (HQ._drawerBack && document.contains(HQ._drawerBack)) HQ._drawerBack.focus(); HQ.render(); };
  HQ.dh = function (title, sub, extra) { return '<div class="dr-h"><div><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (extra || '') + '<button type="button" class="b b-icon b-ghost" data-act="drawer-close" aria-label="Close details">' + ic('x') + '</button></div>'; };
  HQ.renderModal = function () {
    var m = $('#modal'), u = HQ.ui.modal;
    if (!u) { m.hidden = true; m.innerHTML = ''; scrim(); return; }
    var key = m.contains(document.activeElement) ? focusKey(document.activeElement) : '', b = $('.modal-b', m), y = b ? b.scrollTop : 0;
    m.innerHTML = HQ.modals[u.type](u); m.hidden = false; scrim();
    var nb = $('.modal-b', m); if (nb) nb.scrollTop = y; restoreFocus(m, key);
  };
  HQ.openModal = function (type, data) { if (!HQ.ui.modal) HQ._modalBack = document.activeElement; HQ.ui.modal = Object.assign({ type: type }, data || {}); HQ.renderModal(); var m = $('#modal'), f = $('[autofocus]', m) || $('input:not([type=hidden]),select,textarea', m) || $('button', m); if (f) f.focus(); };
  HQ.closeModal = function () { HQ.ui.modal = null; HQ.renderModal(); if (HQ._modalBack && document.contains(HQ._modalBack)) HQ._modalBack.focus(); };
  HQ.mh = function (title) { return '<div class="modal-h"><h2>' + title + '</h2><button type="button" class="b b-icon b-ghost" data-act="modal-close" aria-label="Close">' + ic('x') + '</button></div>'; };
  HQ.modals.confirm = function (u) { return '<div class="modal-box is-narrow">' + HQ.mh(e(u.title)) + '<div class="modal-b"><p style="margin:0">' + u.text + '</p>' + (u.extra || '') + '</div><div class="modal-f"><button type="button" class="b" data-act="modal-close">Keep as is</button><button type="button" class="b ' + (u.danger ? 'b-danger' : 'b-pri') + '" data-act="confirm-yes" autofocus>' + e(u.yes) + '</button></div></div>'; };
  HQ.confirm = function (o, cb) { HQ._confirmCb = cb; HQ.openModal('confirm', o); };
  HQ.acts['confirm-yes'] = function () { var cb = HQ._confirmCb, box = $('#modal'), data = HQ.formData(box); HQ._confirmCb = null; HQ.closeModal(); if (cb) cb(data); };
  HQ.acts['modal-close'] = function () { HQ.closeModal(); };
  HQ.acts['drawer-close'] = function () { HQ.closeDrawer(); };
  function navOpen(v) { var s = $('#side'); s.classList.toggle('is-open', v); var b = $('.top-menu'); if (b) b.setAttribute('aria-expanded', v); scrim(); if (v) { var f = $('.side-close'); if (f) f.focus(); } }
  HQ.acts['nav-open'] = function () { navOpen(true); };
  HQ.acts['nav-close'] = function () { navOpen(false); var b = $('.top-menu'); if (b) b.focus(); };
  HQ.acts.go = function (el) { HQ.go(el.dataset.to); };
  HQ.acts['open-res'] = function (el) { HQ.openDrawer('res', el.dataset.ref); };
  HQ.acts['open-unit'] = function (el) { HQ.openDrawer('unit', el.dataset.id); };
  HQ.acts['open-ticket'] = function (el) { HQ.openDrawer('ticket', el.dataset.id); };

  /* ---------------------------------------------------------------- charts (hand-built SVG, one series each) */
  function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p, s = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10; return s * p; }
  function tview(head, rows) { return '<details class="tview"><summary>View as table</summary><div class="tview-scroll"><table><thead><tr><th>' + e(head[0]) + '</th><th style="text-align:right">' + e(head[1]) + '</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + e(r[0]) + '</td><td>' + e(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div></details>'; }
  HQ.chart = {};
  // data: [{label, long, v}]  o: {fmt, every, head}
  HQ.chart.cols = function (data, o) {
    var W = HQ.narrow() ? 340 : 640, H = HQ.narrow() ? 190 : 210, L = 46, Rr = 6, T = 10, B = 24, pw = W - L - Rr, ph = H - T - B, max = niceMax(Math.max.apply(null, data.map(function (d) { return d.v; }).concat([1]))), band = pw / data.length, bw = Math.max(3, Math.min(24, band - 2)), s = '';
    for (var g = 0; g <= 4; g++) { var gy = T + ph - ph * g / 4; s += '<line class="' + (g ? 'grid-l' : 'axis-l') + '" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + gy + '" y2="' + gy + '"/><text x="' + (L - 6) + '" y="' + (gy + 4) + '" text-anchor="end">' + o.fmt(max * g / 4) + '</text>'; }
    data.forEach(function (d, i) {
      var x = L + band * i + (band - bw) / 2, h = Math.max(d.v > 0 ? 2 : 0, ph * d.v / max), y = T + ph - h, r = Math.min(4, bw / 2, h);
      s += '<g class="hitg">' + (h ? '<path class="bar" d="M' + x + ' ' + (y + h) + 'V' + (y + r) + 'q0 ' + (-r) + ' ' + r + ' ' + (-r) + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + (y + h) + 'z"/>' : '') +
        '<rect class="hit" x="' + (L + band * i) + '" y="' + T + '" width="' + band + '" height="' + ph + '" tabindex="0" role="img" aria-label="' + e(d.long + ': ' + o.fmt(d.v)) + '" data-tip="' + e(o.fmt(d.v) + '\n' + d.long) + '"/></g>';
      if (i % o.every === 0 || i === data.length - 1) s += '<text x="' + (L + band * i + band / 2) + '" y="' + (H - 6) + '" text-anchor="' + (i === data.length - 1 ? 'end' : 'middle') + '">' + e(d.label) + '</text>';
    });
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' + e(o.aria) + '">' + s + '</svg></div>' + tview(o.head, data.map(function (d) { return [d.long, o.fmt(d.v)]; }));
  };
  // data: [{label, long, v, today}]
  HQ.chart.line = function (data, o) {
    var W = HQ.narrow() ? 340 : 640, H = HQ.narrow() ? 190 : 210, L = 40, Rr = 10, T = 16, B = 24, pw = W - L - Rr, ph = H - T - B, max = o.max, n = data.length, step = pw / (n - 1), s = '', pts = [];
    for (var g = 0; g <= 4; g++) { var gy = T + ph - ph * g / 4; s += '<line class="' + (g ? 'grid-l' : 'axis-l') + '" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + gy + '" y2="' + gy + '"/><text x="' + (L - 6) + '" y="' + (gy + 4) + '" text-anchor="end">' + o.fmt(max * g / 4) + '</text>'; }
    data.forEach(function (d, i) { pts.push([L + step * i, T + ph - ph * Math.min(d.v, max) / max]); });
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    s += '<path class="area" d="' + path + 'L' + pts[n - 1][0] + ' ' + (T + ph) + 'L' + pts[0][0] + ' ' + (T + ph) + 'z"/><path class="line" d="' + path + '"/>';
    data.forEach(function (d, i) {
      if (d.today) s += '<line class="ref" x1="' + pts[i][0] + '" x2="' + pts[i][0] + '" y1="' + (T - 4) + '" y2="' + (T + ph) + '"/><text x="' + (pts[i][0] + 5) + '" y="' + (T + 4) + '" style="font-weight:700">Today, ' + o.fmt(d.v) + '</text>';
      if (i % o.every === 0) s += '<text x="' + pts[i][0] + '" y="' + (H - 6) + '" text-anchor="' + (i === 0 ? 'start' : 'middle') + '">' + e(d.label) + '</text>';
    });
    s += '<circle class="end" cx="' + pts[n - 1][0] + '" cy="' + pts[n - 1][1] + '" r="4"/>';
    data.forEach(function (d, i) { s += '<g class="hitg"><line class="cross" x1="' + pts[i][0] + '" x2="' + pts[i][0] + '" y1="' + T + '" y2="' + (T + ph) + '"/><circle class="pt" cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="5"/><rect class="hit" x="' + (pts[i][0] - step / 2) + '" y="' + T + '" width="' + step + '" height="' + ph + '" tabindex="0" role="img" aria-label="' + e(d.long + ': ' + o.fmt(d.v)) + '" data-tip="' + e(o.fmt(d.v) + '\n' + d.long) + '"/></g>'; });
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' + e(o.aria) + '">' + s + '</svg></div>' + tview(o.head, data.map(function (d) { return [d.long, o.fmt(d.v)]; }));
  };
  // rows: [[label, value, display]]
  HQ.chart.hbars = function (rows, head) {
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
    var reserve = Math.round(Math.max.apply(null, rows.map(function (r) { return String(r[2] == null ? r[1] : r[2]).length; }).concat([2])) * 7.6 + 14);
    return '<div class="hbars">' + rows.map(function (r) { return '<div class="hbar"><span title="' + e(r[0]) + '">' + e(r[0]) + '</span><div><i style="width:calc((100% - ' + reserve + 'px) * ' + (r[1] / max).toFixed(3) + ')"></i><b>' + e(r[2] == null ? r[1] : r[2]) + '</b></div></div>'; }).join('') + '</div>' + (rows.length ? '' : '<p class="empty">Nothing to show yet.</p>');
  };

  /* ---------------------------------------------------------------- overview */
  HQ.affectedAlerts = function () {
    return GC.allAffected().map(function (a) {
      var r = a.res, rep = a.replacement;
      return '<div class="alert">' + ic('alert') + '<div><p><b>' + e(a.unitId) + ' is out of service.</b> ' + e(r.ref) + ' for ' + e(r.customer.name) + ' (' + GC.dateRange(r.start, r.end) + ') is booked on it.' +
        (rep ? ' Suggested replacement: <b>' + e(rep.id) + '</b>, ' + e(HQ.modelName(rep.modelId)) + (a.sameModel ? ', the same model.' : ', a different model with enough seats.') : ' No free cart of that size on those dates. Call the customer.') + '</p>' +
        '<div class="row">' + (rep ? '<button type="button" class="b b-pri b-s" data-act="swap" data-ref="' + e(r.ref) + '" data-i="' + a.idx + '" data-unit="' + e(rep.id) + '">Swap to ' + e(rep.id) + '</button>' : '') + '<button type="button" class="b b-s" data-act="open-res" data-ref="' + e(r.ref) + '">Open reservation</button></div></div></div>';
    }).join('');
  };
  HQ.acts.swap = function (el) { if (HQ.tryDo(function () { GC.assignUnit(el.dataset.ref, +el.dataset.i, el.dataset.unit); })) HQ.toast(el.dataset.ref + ' moved to ' + el.dataset.unit); };
  function agenda() {
    var T = GC.today(), now = GC.nowTime(), items = [];
    GC.state.reservations.forEach(function (r) {
      if (r.status === 'cancelled') return;
      if (r.start === T) items.push({ t: r.pickupTime, kind: 'pick', r: r, done: r.status === 'out' || r.status === 'returned' });
      if (r.end === T && (r.status === 'out' || r.status === 'returned')) items.push({ t: r.returnTime, kind: 'ret', r: r, done: r.status === 'returned' });
    });
    items.sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : 0; });
    if (!items.length) return '<p class="empty">No pickups or returns today.</p>';
    var out = '', placed = false;
    function nowRow() { placed = true; return '<li class="now"><span class="t">' + GC.fmtTime(now) + '</span><i aria-hidden="true"></i><span class="sr">Current time in Bimini</span></li>'; }
    items.forEach(function (it) {
      if (!placed && it.t > now) out += nowRow();
      var r = it.r, assigned = r.carts.every(function (c) { return c.unitId; }), act = '';
      if (it.kind === 'pick' && !it.done) act = assigned ? '<button type="button" class="b b-s b-pri" data-act="checkout" data-ref="' + e(r.ref) + '">Check out</button>' : '<button type="button" class="b b-s" data-act="open-res" data-ref="' + e(r.ref) + '">Assign cart</button>';
      if (it.kind === 'ret' && !it.done) act = '<button type="button" class="b b-s" data-act="checkin-ask" data-ref="' + e(r.ref) + '">Check in</button>';
      if (it.done) act = '<span class="bd bd-grey">' + ic('check') + (it.kind === 'pick' ? 'Out' : 'Back') + '</span>';
      out += '<li class="' + (it.kind === 'ret' ? 'is-ret' : 'is-pick') + (it.done ? ' is-done' : '') + '"><span class="t">' + GC.fmtTime(it.t) + '</span><span class="node">' + ic(it.kind === 'pick' ? 'key' : 'undo') + '</span>' +
        '<span class="who"><b><button type="button" class="b-ghost" style="border:0;background:none;padding:0;font:inherit;font-weight:700;text-align:left" data-act="open-res" data-ref="' + e(r.ref) + '">' + (it.kind === 'pick' ? 'Pickup: ' : 'Return: ') + e(r.customer.name) + '</button></b><small>' + e(GC.cartsLabel(r)) + ', ' + e(it.kind === 'pick' ? r.pickupLocation : GC.arrivalLabel(r.arrival)) + '</small></span><span class="act">' + act + '</span></li>';
    });
    if (!placed) out += nowRow();
    return '<ol class="agenda">' + out + '</ol>';
  }
  HQ.views.overview = function () {
    var st = GC.stats(), s = GC.state, T = GC.today(), D = GC.data;
    var kpi = function (label, val, sub, to) { return '<a class="kpi" href="#' + to + '"><span>' + label + '</span><b>' + val + '</b><small>' + sub + '</small></a>'; };
    var rev = st.revenueByDay.map(function (d) { return { label: GC.fmtDate(d.date, 'md'), long: GC.fmtDate(d.date), v: Math.max(0, d.amount) }; });
    var util = st.utilByDay.map(function (d) { return { label: GC.fmtDate(d.date, 'md'), long: GC.fmtDate(d.date), v: d.pct, today: d.date === T }; });
    var arr = D.arrival.methods.map(function (m) { return [m.name, st.byArrival[m.id] || 0]; }).sort(function (a, b) { return b[1] - a[1]; });
    var mix = Object.keys(st.byModel).map(function (id) { return [HQ.modelName(id), st.byModel[id]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var issues = s.issues.filter(function (i) { return i.status === 'new'; }), msgs = s.messages.filter(function (m) { return !m.read; }), reqs = s.reservations.filter(function (r) { return r.status === 'requested'; }), exts = s.reservations.filter(function (r) { return r.extension && r.extension.status === 'pending'; });
    var inbox = issues.map(function (i) { return '<li><span class="dotic" style="background:#ffe1d9;color:#a3321c">' + ic('alert') + '</span><div class="grow"><b>Roadside report: ' + e(i.type) + '</b><small>' + e(i.customer) + (i.unitId ? ', ' + e(i.unitId) : '') + ', ' + GC.fmtStamp(i.at) + '</small></div><a class="b b-s" href="#maintenance">Review</a></li>'; })
      .concat(exts.map(function (r) { return '<li><span class="dotic">' + ic('cal') + '</span><div class="grow"><b>Extension request: ' + e(r.customer.name) + '</b><small>' + e(r.ref) + ' to ' + GC.fmtDate(r.extension.requestedEnd) + '</small></div><button type="button" class="b b-s" data-act="open-res" data-ref="' + e(r.ref) + '">Review</button></li>'; }))
      .concat(reqs.map(function (r) { return '<li><span class="dotic" style="background:#fff0c2;color:#6b5200">' + ic('clock') + '</span><div class="grow"><b>Request to confirm: ' + e(r.customer.name) + '</b><small>' + HQ.resLine(r) + '</small></div><button type="button" class="b b-s" data-act="open-res" data-ref="' + e(r.ref) + '">Open</button></li>'; }))
      .concat(msgs.map(function (m) { return '<li><span class="dotic">' + ic('msg') + '</span><div class="grow"><b>Website message from ' + e(m.name) + '</b><small>' + e(m.text) + '</small><small>' + e(m.email) + ', ' + GC.fmtStamp(m.at) + '</small></div><button type="button" class="b b-s" data-act="msg-read" data-id="' + e(m.id) + '">Mark read</button></li>'; }));
    var kinds = { reservation: 'cal', payment: 'card', dispatch: 'truck', maintenance: 'wrench', issue: 'alert', message: 'msg', site: 'globe', fleet: 'cart', request: 'clock' };
    return '<div class="stack">' + HQ.affectedAlerts() +
      '<p class="intro" style="margin:0">Today is ' + GC.fmtDate(T, 'long') + '. Every figure on this screen is demonstration data created for this concept, not Green Carts’ real numbers.</p>' +
      '<div class="kpis">' + kpi('Today’s reservations', st.today.length, st.pickups.length + ' still to pick up', 'reservations') + kpi('Carts available', st.status.available, 'of ' + st.fleet + ' in the fleet', 'fleet') + kpi('On the road', st.status.rented, st.status.reserved + ' more reserved today', 'dispatch') +
      kpi('Upcoming pickups', st.pickups.length, st.pickups[0] ? 'next at ' + GC.fmtTime(st.pickups[0].pickupTime) : 'none left today', 'dispatch') + kpi('Upcoming returns', st.returns.length, st.returns[0] ? 'next at ' + GC.fmtTime(st.returns[0].returnTime) : 'none due today', 'dispatch') +
      kpi('Outstanding balances', GC.money(st.outstanding), 'across active reservations', 'payments') + kpi('Maintenance requests', st.maintOpen, st.status.maintenance + (st.status.maintenance === 1 ? ' cart' : ' carts') + ' out of service', 'maintenance') +
      kpi('Rental revenue this month', GC.money(st.monthRevenue), 'payments recorded', 'reports') + kpi('Fleet utilisation', st.utilToday + '%', 'of carts rented or reserved today', 'calendar') + '</div>' +
      '<div class="grid g-21"><section class="card"><div class="card-h"><div><h2>Today’s operations</h2><p>Pickups and returns in Bimini time</p></div><a class="b b-s" href="#dispatch">Open dispatch</a></div>' + agenda() + '</section>' +
      '<section class="card"><div class="card-h"><div><h2>Needs attention</h2><p>Requests, roadside reports and website messages</p></div></div>' + (inbox.length ? '<ul class="list">' + inbox.join('') + '</ul>' : '<p class="empty">All clear.</p>') + '</section></div>' +
      '<div class="grid g-2"><section class="card"><div class="card-h"><div><h2>Rental revenue, last 30 days</h2><p>Payments recorded per day, demonstration data</p></div></div>' + HQ.chart.cols(rev, { fmt: function (v) { return GC.money(Math.round(v)); }, every: HQ.narrow() ? 10 : 5, head: ['Day', 'Revenue'], aria: 'Column chart of daily rental revenue for the last 30 days' }) + '</section>' +
      '<section class="card"><div class="card-h"><div><h2>Fleet utilisation</h2><p>Share of carts booked each day, two weeks back and two weeks ahead</p></div></div>' + HQ.chart.line(util, { max: 100, fmt: function (v) { return Math.round(v) + '%'; }, every: HQ.narrow() ? 9 : 4, head: ['Day', 'Carts booked'], aria: 'Line chart of fleet utilisation by day' }) + '</section></div>' +
      '<div class="grid g-3"><section class="card"><div class="card-h"><div><h2>How guests arrive</h2><p>Reservations by arrival method</p></div></div>' + HQ.chart.hbars(arr) + '</section>' +
      '<section class="card"><div class="card-h"><div><h2>Most booked carts</h2><p>Carts reserved by model</p></div></div>' + HQ.chart.hbars(mix) + '</section>' +
      '<section class="card"><div class="card-h"><div><h2>Recent activity</h2></div></div><ul class="list">' + s.activity.slice(0, 7).map(function (a) { return '<li><span class="dotic">' + ic(kinds[a.kind] || 'info') + '</span><div class="grow">' + e(a.text) + '<small>' + GC.fmtStamp(a.at) + '</small></div></li>'; }).join('') + '</ul></section></div></div>';
  };
  HQ.acts['msg-read'] = function (el) { var m = GC.state.messages.filter(function (x) { return x.id === el.dataset.id; })[0]; if (m) { m.read = true; GC.save('message'); } };

  /* ---------------------------------------------------------------- events */
  function trap(ev, box) { var f = $$('a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,summary,[tabindex="0"]', box).filter(function (x) { return x.offsetParent !== null; }); if (!f.length) return; var first = f[0], last = f[f.length - 1]; if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); } else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); } }
  function boot() {
    document.addEventListener('click', function (ev) {
      if (ev.target.id === 'scrim') { if (HQ.ui.modal) HQ.closeModal(); else if (HQ.ui.drawer) HQ.closeDrawer(); else navOpen(false); return; }
      var el = ev.target.closest('[data-act]'); if (!el || el.disabled) return;
      var fn = HQ.acts[el.dataset.act]; if (fn) { if (el.tagName !== 'A' || el.getAttribute('href') === '#') ev.preventDefault(); fn(el, ev); }
    });
    document.addEventListener('submit', function (ev) { var f = ev.target.closest('form[data-form]'); if (!f) return; ev.preventDefault(); var fn = HQ.forms[f.dataset.form]; if (fn) fn(f, HQ.formData(f), ev); });
    document.addEventListener('change', function (ev) { var el = ev.target.closest('[data-change]'); if (el && HQ.changes[el.dataset.change]) HQ.changes[el.dataset.change](el, ev); });
    var inT; document.addEventListener('input', function (ev) { var el = ev.target.closest('[data-input]'); if (!el || !HQ.inputs[el.dataset.input]) return; clearTimeout(inT); inT = setTimeout(function () { HQ.inputs[el.dataset.input](el); }, 220); });
    // Never swap the DOM between a press and its release: a field's change event fires on the press, and a re-render there would eat the click.
    var down = false;
    function flush() { if (down) return; if (HQ._pending && !typingIn($('#view'))) HQ.render(); if (HQ._pendingDrawer && !typingIn($('#drawer'))) HQ.renderDrawer(); }
    function release() { setTimeout(function () { down = false; flush(); }, 80); }
    document.addEventListener('pointerdown', function () { down = true; }, true);
    document.addEventListener('pointerup', release, true); document.addEventListener('pointercancel', release, true); window.addEventListener('blur', function () { down = false; });
    HQ._isDown = function () { return down; };
    document.addEventListener('focusout', function () { setTimeout(flush, 30); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { if (HQ.ui.modal) HQ.closeModal(); else if (HQ.ui.drawer) HQ.closeDrawer(); else if ($('#side').classList.contains('is-open')) HQ.acts['nav-close'](); }
      if (ev.key === 'Tab') { if (HQ.ui.modal) trap(ev, $('#modal')); else if (HQ.ui.drawer) trap(ev, $('#drawer')); }
    });
    // tooltips: the same text on hover and on keyboard focus
    var tip = $('#tip');
    function showTip(el, x, y) { tip.textContent = el.getAttribute('data-tip'); tip.hidden = false; var r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight; if (x == null) { x = r.left + r.width / 2; y = r.top + 12; } tip.style.left = Math.max(6, Math.min(window.innerWidth - tw - 6, x - tw / 2)) + 'px'; tip.style.top = Math.max(6, y - th - 12) + 'px'; }
    document.addEventListener('pointermove', function (ev) { var el = ev.target.closest && ev.target.closest('[data-tip]'); if (el) showTip(el, ev.clientX, ev.clientY); else if (!tip.hidden && !(document.activeElement && document.activeElement.hasAttribute && document.activeElement.hasAttribute('data-tip'))) tip.hidden = true; });
    document.addEventListener('focusin', function (ev) { if (ev.target.hasAttribute && ev.target.hasAttribute('data-tip')) showTip(ev.target); });
    document.addEventListener('focusout', function (ev) { if (ev.target.hasAttribute && ev.target.hasAttribute('data-tip')) tip.hidden = true; });
    window.addEventListener('scroll', function () { tip.hidden = true; }, { passive: true });
    window.addEventListener('hashchange', onHash);
    var wasNarrow = HQ.narrow(), rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { if (HQ.narrow() !== wasNarrow) { wasNarrow = HQ.narrow(); HQ.render(); } else if (HQ.onResize) HQ.onResize(); }, 150); });
    GC.on(function () { if (down) { HQ._pending = true; HQ._pendingDrawer = !!HQ.ui.drawer; chrome(); return; } HQ.render(); HQ.renderDrawer(); });
    setInterval(chrome, 20000);
    onHash();
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
