/* Heights Desk: management dashboard core (shell, sign-in, routing, shared helpers, overview).
 * DEMONSTRATION: all data lives in this browser through window.CH (store.js). */
(function () {
  'use strict';
  var CH = window.CH, U = CH.util, esc = U.esc, Desk = window.Desk;
  var A = window.Admin = { views: {}, state: {}, intent: null, openSheets: 0, pending: false, current: null };

  /* ---------- who can see what ---------- */
  var ALL = ['admin', 'editor', 'events', 'treasurer'];
  var NAV = [
    { group: '', items: [{ id: 'overview', label: 'Overview', icon: 'home', roles: ALL }] },
    { group: 'Website', items: [
      { id: 'content', label: 'Website content', icon: 'page', roles: ['admin', 'editor'] },
      { id: 'news', label: 'News', icon: 'megaphone', roles: ['admin', 'editor'] },
      { id: 'gallery', label: 'Photo gallery', icon: 'image', roles: ['admin', 'editor'] },
      { id: 'media', label: 'Media library', icon: 'upload', roles: ['admin', 'editor'] }
    ] },
    { group: 'Directory', items: [
      { id: 'businesses', label: 'Businesses', icon: 'store', roles: ['admin', 'editor'] },
      { id: 'applications', label: 'Approvals', icon: 'check', roles: ['admin', 'editor', 'events'] },
      { id: 'promotions', label: 'Promotions', icon: 'tag', roles: ['admin', 'editor'] }
    ] },
    { group: 'Events', items: [{ id: 'events', label: 'Events', icon: 'calendar', roles: ['admin', 'editor', 'events'] }] },
    { group: 'Association', items: [
      { id: 'membership', label: 'Membership', icon: 'users', roles: ['admin', 'treasurer'] },
      { id: 'sponsorship', label: 'Sponsorship', icon: 'heart', roles: ['admin', 'treasurer'] },
      { id: 'newsletter', label: 'Newsletter and announcements', icon: 'mail', roles: ['admin', 'editor'] },
      { id: 'documents', label: 'Documents', icon: 'doc', roles: ['admin', 'editor', 'treasurer'] },
      { id: 'inbox', label: 'Inbox', icon: 'inbox', roles: ['admin', 'editor', 'events'] }
    ] },
    { group: 'Insights', items: [
      { id: 'analytics', label: 'Analytics', icon: 'chart', roles: ['admin', 'editor', 'treasurer'] },
      { id: 'activity', label: 'Activity history', icon: 'clock', roles: ['admin', 'editor', 'treasurer'] }
    ] },
    { group: 'Admin', items: [
      { id: 'people', label: 'People and permissions', icon: 'shield', roles: ['admin'] },
      { id: 'settings', label: 'Settings', icon: 'gear', roles: ['admin'] }
    ] }
  ];
  A.NAV = NAV;
  var ROUTES = {};
  NAV.forEach(function (g) { g.items.forEach(function (i) { ROUTES[i.id] = i; }); });

  A.session = function () { return CH.session.get('admin'); };
  A.actor = function () { var s = A.session(); return s ? s.name : 'Administrator'; };
  A.role = function () { var s = A.session(); return s ? s.role : ''; };
  A.can = function (routeId) { var r = ROUTES[routeId]; return !!r && r.roles.indexOf(A.role()) !== -1; };
  /* Publishing: administrators and content editors everywhere; events organizers for events only. */
  A.canPublish = function (area) {
    var role = A.role();
    if (role === 'admin' || role === 'editor') return true;
    return role === 'events' && area === 'events';
  };
  A.roleName = function (id) { var r = (CH.db().roles || []).filter(function (x) { return x.id === id; })[0]; return r ? r.name : id; };

  /* ---------- small helpers ---------- */
  var fid = 0;
  function wrap(label, control, o, id) {
    return '<div class="dk-field' + (o.span ? ' dk-span' : '') + '">' + (label ? '<label for="' + id + '">' + esc(label) + '</label>' : '') + control + (o.hint ? '<span class="dk-hint">' + esc(o.hint) + '</span>' : '') + '</div>';
  }
  A.f = {
    text: function (name, label, value, o) {
      o = o || {}; var id = 'f' + (++fid);
      return wrap(label, '<input class="dk-input" id="' + id + '" name="' + esc(name) + '" type="' + (o.type || 'text') + '" value="' + esc(value == null ? '' : value) + '"' + (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '') + (o.required ? ' required' : '') + (o.list ? ' list="' + o.list + '"' : '') + (label ? '' : ' aria-label="' + esc(o.aria || name) + '"') + (o.attr ? ' ' + o.attr : '') + '>', o, id);
    },
    area: function (name, label, value, o) {
      o = o || {}; var id = 'f' + (++fid);
      return wrap(label, '<textarea class="dk-textarea" id="' + id + '" name="' + esc(name) + '" rows="' + (o.rows || 4) + '"' + (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '') + (label ? '' : ' aria-label="' + esc(o.aria || name) + '"') + (o.attr ? ' ' + o.attr : '') + '>' + esc(value == null ? '' : value) + '</textarea>', o, id);
    },
    select: function (name, label, options, value, o) {
      o = o || {}; var id = 'f' + (++fid);
      var opts = options.map(function (p) { var v = Array.isArray(p) ? p[0] : p, l = Array.isArray(p) ? p[1] : p; return '<option value="' + esc(v) + '"' + (String(v) === String(value == null ? '' : value) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('');
      return wrap(label, '<select class="dk-select" id="' + id + '" name="' + esc(name) + '"' + (label ? '' : ' aria-label="' + esc(o.aria || name) + '"') + (o.attr ? ' ' + o.attr : '') + '>' + opts + '</select>', o, id);
    },
    check: function (name, label, checked, o) {
      o = o || {};
      return '<label class="dk-check' + (o.span ? ' dk-span' : '') + '"><input type="checkbox" name="' + esc(name) + '"' + (checked ? ' checked' : '') + (o.attr ? ' ' + o.attr : '') + '><span>' + esc(label) + (o.hint ? '<span class="dk-hint" style="display:block">' + esc(o.hint) + '</span>' : '') + '</span></label>';
    },
    sw: function (name, label, checked, o) {
      o = o || {};
      return '<label class="dk-switch' + (o.span ? ' dk-span' : '') + '"><input type="checkbox" name="' + esc(name) + '"' + (checked ? ' checked' : '') + (o.attr ? ' ' + o.attr : '') + '><i></i><span>' + esc(label) + '</span></label>';
    }
  };
  A.head = function (title, sub, actions, back) {
    return '<header class="ad-head"><div class="ad-head__text">' + (back ? '<a class="ad-back" href="' + back.href + '">' + Desk.icon('back') + esc(back.label) + '</a>' : '') + '<h1>' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="dk-btnrow">' + actions + '</div>' : '') + '</header>';
  };
  A.btn = function (label, act, o) {
    o = o || {};
    return '<button type="button" class="dk-btn' + (o.cls ? ' ' + o.cls : '') + '" data-act="' + act + '"' + (o.id != null ? ' data-id="' + esc(o.id) + '"' : '') + (o.disabled ? ' disabled' : '') + (o.title ? ' title="' + esc(o.title) + '"' : '') + '>' + (o.icon ? Desk.icon(o.icon) : '') + esc(label) + '</button>';
  };
  /* cols: [{label, cls, get(row) -> html}] */
  A.table = function (cols, rows, empty) {
    if (!rows.length) return '<div class="dk-empty">' + (empty || '<b>Nothing here yet</b>') + '</div>';
    return '<div class="dk-tablewrap"><table class="dk-table dk-table--stack"><thead><tr>' + cols.map(function (c) { return '<th' + (c.cls ? ' class="' + c.cls + '"' : '') + '>' + esc(c.label) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr data-row="' + esc(r.id == null ? '' : r.id) + '">' + cols.map(function (c) { var cls = [c.cls || '', c.clsFn ? c.clsFn(r) : ''].join(' ').trim(); return '<td' + (cls ? ' class="' + cls + '"' : '') + (c.label && !c.bare ? ' data-label="' + esc(c.label) + '"' : '') + '>' + c.get(r) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  };
  /* click delegation: elements carry data-act (and optionally data-id) */
  A.acts = function (root, handlers) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || !root.contains(b) || b.disabled) return;
      var fn = handlers[b.getAttribute('data-act')];
      if (fn) { if (b.tagName === 'A') e.preventDefault(); fn(b.getAttribute('data-id'), b, e); }
    });
  };
  A.debounce = function (fn, ms) { var t; return function () { var a = arguments, me = this; clearTimeout(t); t = setTimeout(function () { fn.apply(me, a); }, ms); }; };
  A.uniqueId = function (coll, name) {
    var base = U.slug(name) || 'item', id = base, n = 2;
    while (CH.find(coll, id)) id = base + '-' + (n++);
    return id;
  };
  /* store's ago() says "1 days ago"; fix the singular here */
  A.ago = function (iso) { return U.ago(iso).replace(/^1 days ago$/, 'yesterday'); };
  A.paras = function (text) { return String(text || '').split(/\n\s*\n/).map(function (s) { return s.trim(); }).filter(Boolean); };
  A.unparas = function (arr) { return (arr || []).join('\n\n'); };
  A.lines = function (text) { return String(text || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean); };
  A.biz = function (id) { return CH.find('businesses', id); };
  A.bizName = function (id) { var b = A.biz(id); return b ? b.name : id; };
  A.sampleTag = function (rec) { return rec && rec.sample ? ' ' + Desk.demo('Sample') : ''; };
  A.initials = function (name) { return String(name || '?').split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase(); };
  A.logoCell = function (b) {
    var src = CH.img(b.logo);
    return '<span class="ad-logo">' + (src ? '<img src="' + esc(src) + '" alt="">' : esc(A.initials(b.name))) + '</span>';
  };
  A.catCell = function (catId) { var c = CH.category(catId); return '<span class="ad-swatch" style="background:' + esc(c.color) + '"></span>' + esc(c.name); };
  A.when = function (ev) {
    if (!ev.start) return esc(ev.dateText || 'Date to be announced');
    var out = esc(U.fmtDate(ev.start, 'short')) + (U.hasTime(ev.start) ? ', ' + esc(U.fmtTime(ev.start)) : '');
    if (ev.recurrence) out += '<span class="dk-sub">Repeats ' + esc(ev.recurrence.freq) + (ev.recurrence.until ? ' until ' + esc(U.fmtDate(ev.recurrence.until, 'short')) : '') + '</span>';
    return out;
  };
  A.promoActive = function (p) {
    var t = U.todayISO();
    return p.status === 'published' && (!p.starts || p.starts <= t) && (!p.ends || p.ends >= t);
  };
  A.published = function (href, message) {
    Desk.toast(message || 'Published', href ? { action: { label: 'View on website', href: href } } : {});
  };
  A.copy = function (text, done) {
    var ok = function () { Desk.toast(done || 'Copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () { Desk.toast('Could not copy. Select the text and copy it by hand.', { bad: true }); });
    else { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { /* ignore */ } t.remove(); }
  };
  A.exportCSV = function (filename, rows, cols) {
    U.download(filename, U.csv(rows, cols), 'text/csv;charset=utf-8');
    CH.log(A.actor(), 'Exported a spreadsheet', filename);
    Desk.toast('Exported ' + rows.length + ' rows to ' + filename);
  };

  /* Sheets opened through A.sheet pause re-rendering of the view behind them. */
  A.sheet = function (o) {
    document.querySelectorAll('.dk-toast').forEach(function (t) { t.remove(); });   /* an old toast must not sit on the new panel's buttons */
    A.openSheets++;
    var userClose = o.onClose, s = null;
    /* Escape closes the panel even when focus has not moved into it yet */
    var key = function (e) { if (e.key === 'Escape' && s && !s.el.contains(e.target) && !document.querySelector('.dk-dialog')) s.close(); };
    o.onClose = function () {
      document.removeEventListener('keydown', key);
      A.openSheets = Math.max(0, A.openSheets - 1);
      if (userClose) userClose();
      if (!A.openSheets && A.pending) { A.pending = false; A.render(true); }
    };
    s = Desk.sheet(o);
    document.addEventListener('keydown', key);
    return s;
  };
  A.askText = function (o) {
    return new Promise(function (resolve) {
      var done = false;
      var s = A.sheet({
        title: o.title,
        body: '<div class="dk-field"><label for="ask-t">' + esc(o.label) + '</label><textarea class="dk-textarea" id="ask-t" rows="4"></textarea>' + (o.hint ? '<span class="dk-hint">' + esc(o.hint) + '</span>' : '') + '</div>',
        footer: '<button type="button" class="dk-btn" data-close>Cancel</button><button type="button" class="dk-btn ' + (o.danger ? 'dk-btn--danger' : 'dk-btn--primary') + '" data-ok>' + esc(o.confirmLabel || 'Save') + '</button>',
        onClose: function () { if (!done) resolve(null); }
      });
      s.foot.querySelector('[data-ok]').addEventListener('click', function () { done = true; var v = s.body.querySelector('textarea').value.trim(); s.close(); resolve(v); });
    });
  };

  /* ---------- map picker (Leaflet) ---------- */
  A.centre = function () {
    var pts = CH.list('businesses').filter(function (b) { return typeof b.lat === 'number' && typeof b.lng === 'number'; });
    if (!pts.length) return [33.4566, -86.7301];
    return [pts.reduce(function (s, b) { return s + b.lat; }, 0) / pts.length, pts.reduce(function (s, b) { return s + b.lng; }, 0) / pts.length];
  };
  A.mapPicker = function (el, o) {
    var has = typeof o.lat === 'number' && typeof o.lng === 'number';
    var c = has ? [o.lat, o.lng] : A.centre();
    if (!window.L) { el.innerHTML = '<p class="dk-hint" style="padding:14px">The map could not load. Check the connection and open this again.</p>'; return { set: function () {}, invalidate: function () {} }; }
    var map = window.L.map(el, { scrollWheelZoom: false }).setView(c, has ? 17 : 15);
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    var icon = window.L.divIcon({ className: 'ad-pin', html: '<span></span>', iconSize: [28, 36], iconAnchor: [14, 34] });
    var marker = window.L.marker(c, { draggable: true, icon: icon, keyboard: true, title: 'Drag to set the location' }).addTo(map);
    function tell() { var p = marker.getLatLng(); o.onChange(+p.lat.toFixed(6), +p.lng.toFixed(6)); }
    marker.on('dragend', tell);
    map.on('click', function (e) { marker.setLatLng(e.latlng); tell(); });
    setTimeout(function () { map.invalidateSize(); }, 280);
    return {
      set: function (lat, lng) { if (typeof lat === 'number' && typeof lng === 'number' && !isNaN(lat) && !isNaN(lng)) { marker.setLatLng([lat, lng]); map.panTo([lat, lng]); } },
      invalidate: function () { map.invalidateSize(); }
    };
  };

  /* ---------- counts used by the sidebar and overview ---------- */
  A.counts = function () {
    var d = CH.db(), pend = function (arr) { return (arr || []).filter(function (x) { return x.status === 'pending'; }).length; };
    var c = {
      applications: pend(d.applications), edits: pend(d.merchantEdits), promos: pend(d.promos), eventSubs: pend(d.eventSubmissions),
      messages: (d.messages || []).filter(function (m) { return m.status === 'new'; }).length,
      vendors: 0
    };
    (d.events || []).forEach(function (ev) { ((ev.workspace || {}).vendors || []).forEach(function (v) { if (v.status === 'pending') c.vendors++; }); });
    c.approvals = A.role() === 'events' ? c.eventSubs : c.applications + c.edits + c.promos + c.eventSubs;
    return c;
  };

  /* ---------- shell ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function drawNav() {
    var c = A.counts(), route = parse().id, html = '';
    NAV.forEach(function (g) {
      var items = g.items.filter(function (i) { return A.can(i.id); });
      if (!items.length) return;
      if (g.group) html += '<h3>' + esc(g.group) + '</h3>';
      items.forEach(function (i) {
        var extra = '';
        if (i.id === 'applications' && c.approvals) extra = '<span class="ad-n" aria-label="' + c.approvals + ' waiting">' + c.approvals + '</span>';
        if (i.id === 'inbox' && c.messages) extra = '<span class="ad-n" aria-label="' + c.messages + ' new">' + c.messages + '</span>';
        if (i.id === 'content' && CH.draftDirty()) extra = '<span class="ad-dot" title="Unpublished changes"></span>';
        html += '<a href="#/' + i.id + '"' + (route === i.id ? ' aria-current="page"' : '') + '>' + Desk.icon(i.icon) + '<span>' + esc(i.label) + '</span>' + extra + '</a>';
      });
    });
    $('nav').innerHTML = html;
  }
  function drawUser() {
    var s = A.session();
    $('user').innerHTML = '<button type="button" id="user-btn" aria-haspopup="true" aria-expanded="false"><i>' + esc(A.initials(s.name)) + '</i><span><b>' + esc(s.name) + '</b><small>' + esc(A.roleName(s.role)) + '</small></span></button>';
    $('user-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      var open = $('user').querySelector('.ad-user__menu');
      if (open) { open.remove(); this.setAttribute('aria-expanded', 'false'); return; }
      this.setAttribute('aria-expanded', 'true');
      var m = Desk.el('<div class="ad-user__menu"><div style="padding:8px 10px;border-bottom:1px solid var(--dk-line2);margin-bottom:4px"><b style="font:600 14px/1.3 var(--dk-font)">' + esc(s.name) + '</b><span class="dk-sub">' + esc(A.roleName(s.role)) + ' ' + '</span></div><a href="index.html" target="_blank" rel="noopener">' + Desk.icon('external') + 'View website</a><a href="merchant.html" target="_blank" rel="noopener">' + Desk.icon('store') + 'Open the merchant portal</a><button type="button" data-out>' + Desk.icon('out') + 'Sign out</button></div>');
      m.querySelector('[data-out]').addEventListener('click', function () { CH.log(A.actor(), 'Signed out', ''); CH.session.clear('admin'); location.hash = ''; boot(); });
      $('user').appendChild(m);
    });
  }
  document.addEventListener('click', function (e) {
    var m = document.querySelector('.ad-user__menu');
    if (m && !e.target.closest('.ad-user')) { m.remove(); var b = $('user-btn'); if (b) b.setAttribute('aria-expanded', 'false'); }
  });
  function drawer(open) {
    $('side').classList.toggle('is-open', open); $('sidescrim').classList.toggle('is-open', open);
    $('menu-btn').setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  /* ---------- routing ---------- */
  function parse() {
    var h = (location.hash || '').replace(/^#\/?/, ''), parts = h.split('/');
    var id = parts[0] || 'overview';
    return { id: id, param: parts.slice(1).map(decodeURIComponent).join('/'), key: h || 'overview' };
  }
  A.route = parse;
  A.go = function (hash, intent) {
    if (intent) A.intent = intent;
    if (location.hash === hash) A.render(); else location.hash = hash;
  };
  A.render = function (keepScroll) {
    if (!A.session()) return;
    var r = parse();
    if (!ROUTES[r.id] || !A.views[r.id] || !A.can(r.id)) { location.hash = '#/overview'; return; }
    var same = A.current === r.key, y = window.scrollY;
    var main = $('main'), view = A.views[r.id];
    if (A.currentView && A.currentView.leave && (!same || A.currentView !== view)) A.currentView.leave();
    main.classList.toggle('ad-main--wide', !!view.wide);
    main.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'ad-view';
    main.appendChild(root);
    A.current = r.key; A.currentView = view;
    view.render(root, r.param);
    $('top-title').textContent = ROUTES[r.id].label;
    document.title = ROUTES[r.id].label + ' | Heights Desk';
    drawNav();
    if (same || keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', function () { drawer(false); if (A.session()) A.render(); });

  CH.on(function (source) {
    if (!A.session()) return;
    if (A.openSheets) { A.pending = true; drawNav(); return; }
    var v = A.currentView;
    if (v && v.live) { drawNav(); if (v.onChange) v.onChange(source); return; }
    A.render(true);
  });

  /* ---------- sign-in ---------- */
  function drawSignin() {
    var users = CH.list('users').filter(function (u) { return u.role !== 'merchant'; });
    var roles = CH.db().roles || [];
    $('signin-users').innerHTML = users.map(function (u, i) {
      var role = roles.filter(function (r) { return r.id === u.role; })[0] || { name: u.role, can: '' };
      return '<label><input type="radio" name="user" value="' + esc(u.id) + '"' + (i === 0 ? ' checked' : '') + '><b>' + esc(u.name) + ' ' + Desk.badge(role.name, u.role === 'admin' ? 'green' : '') + (u.status === 'invited' ? ' ' + Desk.badge('Invited', 'blue') : '') + '</b><span>' + esc(role.can) + '</span></label>';
    }).join('') || '<p class="dk-hint">No people are set up. Reset the demonstration data.</p>';
  }
  function boot() {
    var s = A.session();
    if (s && !CH.find('users', s.userId)) { CH.session.clear('admin'); s = null; }
    $('signin').hidden = !!s; $('app').hidden = !s;
    if (!s) { drawSignin(); document.title = 'Sign in | Heights Desk'; return; }
    drawUser();
    A.current = null;
    A.render();
  }
  A.start = function () {
    $('signin-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var pick = $('signin-users').querySelector('input:checked');
      var u = pick && CH.find('users', pick.value);
      if (!u) return;
      CH.session.set('admin', { userId: u.id, name: u.name, role: u.role });
      u.lastActive = U.nowISO();
      if (u.status === 'invited') u.status = 'active';
      CH.save('users', u, { actor: u.name, action: 'Signed in', silent: true });
      if (!location.hash || location.hash === '#') location.hash = '#/overview';
      boot();
    });
    $('menu-btn').addEventListener('click', function () { drawer(!$('side').classList.contains('is-open')); });
    $('sidescrim').addEventListener('click', function () { drawer(false); });
    $('nav').addEventListener('click', function (e) { if (e.target.closest('a')) drawer(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('side').classList.contains('is-open')) drawer(false); });
    CH.ready.then(boot);
  };

  /* ====================================================================
   * Overview
   * ==================================================================== */
  A.views.overview = {
    render: function (root) {
      var d = CH.db(), c = A.counts(), role = A.role();
      var biz = CH.list('businesses'), pubBiz = biz.filter(function (b) { return b.status === 'published'; }).length;
      var evs = CH.list('events').filter(function (e) { return e.status === 'published'; });
      var upcoming = evs.filter(function (e) { return CH.eventWhen(e) === 'upcoming'; });
      var tba = evs.filter(function (e) { return CH.eventWhen(e) === 'tba'; }).length;
      var promos = CH.list('promos').filter(A.promoActive).length;
      var visits = ((d.traffic || {}).days || []).reduce(function (s, x) { return s + x.visits; }, 0);
      var subs = CH.list('subscribers').length;
      var hr = new Date().getHours(), hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';

      var tiles = [];
      var tile = function (routeId, n, label, note, demo) {
        var inner = '<b>' + esc(n) + '</b><span>' + esc(label) + '</span>' + (note ? '<span class="ad-count">' + esc(note) + '</span>' : '') + (demo ? Desk.demo(demo) : '');
        tiles.push(A.can(routeId) ? '<a class="ad-tile" href="#/' + routeId + '">' + inner + '</a>' : '<div class="ad-tile">' + inner + '</div>');
      };
      tile('businesses', pubBiz, 'Businesses on the website', biz.length - pubBiz ? (biz.length - pubBiz) + ' not published' : 'All published');
      tile('events', upcoming.length, 'Upcoming events', tba ? tba + ' with a date to be announced' : '');
      tile('applications', c.applications, 'Business applications waiting', '');
      tile('applications', c.eventSubs, 'Event submissions waiting', '');
      tile('promotions', promos, 'Active promotions', c.promos ? c.promos + ' waiting for approval' : '');
      tile('analytics', visits.toLocaleString('en-US'), 'Website visits, last 30 days', '', 'Sample numbers');
      tile('newsletter', subs, 'Newsletter subscribers', '', 'Sample list');

      var att = [];
      var need = function (routeId, n, one, many, href) { if (n && A.can(routeId)) att.push('<li><div><a class="ad-go" href="' + href + '">' + n + ' ' + esc(n === 1 ? one : many) + '</a></div>' + Desk.badge('Needs a decision', 'gold') + '</li>'); };
      if (role !== 'events') {
        need('applications', c.applications, 'business application to review', 'business applications to review', '#/applications/business');
        need('applications', c.edits, 'listing change from a merchant', 'listing changes from merchants', '#/applications/listing');
        need('applications', c.promos, 'promotion waiting for approval', 'promotions waiting for approval', '#/applications/promotions');
      }
      need('applications', c.eventSubs, 'event submission to review', 'event submissions to review', '#/applications/events');
      need('events', c.vendors, 'vendor application to review', 'vendor applications to review', '#/events');
      need('inbox', c.messages, 'new message in the inbox', 'new messages in the inbox', '#/inbox');
      if (A.can('content') && CH.draftDirty()) att.push('<li><div><a class="ad-go" href="#/content">Website changes saved as a draft</a><span class="dk-sub">Not on the website until you publish.</span></div>' + Desk.badge('Unpublished', 'blue') + '</li>');

      var quick = [];
      if (A.can('businesses')) quick.push(A.btn('Add a business', 'q-biz', { icon: 'plus', cls: 'dk-btn--primary' }));
      if (A.can('events')) quick.push(A.btn('Create an event', 'q-event', { icon: 'calendar' }));
      if (A.can('content')) quick.push('<a class="dk-btn" href="#/content/banner">' + Desk.icon('megaphone') + 'Change the homepage announcement</a>');
      if (A.can('news')) quick.push(A.btn('Write a news post', 'q-news', { icon: 'edit' }));
      if (A.can('membership')) quick.push('<a class="dk-btn" href="#/membership">' + Desk.icon('users') + 'Review memberships</a>');
      quick.push('<a class="dk-btn" href="index.html" target="_blank" rel="noopener">' + Desk.icon('external') + 'View website</a>');

      var acts = (d.activity || []).slice(0, 8);
      var nextEvents = upcoming.slice().sort(function (a, b) { return String(a.start).localeCompare(String(b.start)); }).slice(0, 4);

      root.innerHTML =
        A.head(hello + ', ' + A.actor().split(' ')[0], 'Here is where the website stands today.') +
        '<div class="ad-tiles ad-tiles--overview">' + tiles.join('') + '</div>' +
        '<div class="ad-cols ad-cols--overview">' +
          '<div class="ad-stack">' +
            '<section class="dk-card"><div class="dk-card__head"><h2>Needs your attention</h2></div><div class="dk-card__body dk-card__body--flush">' +
              (att.length ? '<ul class="ad-list">' + att.join('') + '</ul>' : '<div class="dk-empty"><b>You are all caught up</b><span>Applications, merchant changes and new messages will show here.</span></div>') +
            '</div></section>' +
            '<section class="dk-card"><div class="dk-card__head"><h2>Recent activity</h2>' + (A.can('activity') ? '<a class="dk-btn dk-btn--sm dk-btn--quiet" href="#/activity">See all</a>' : '') + '</div><div class="dk-card__body dk-card__body--flush">' +
              (acts.length ? '<ul class="ad-list">' + acts.map(function (a) { return '<li><div><b style="font-weight:600">' + esc(a.actor) + '</b> ' + esc(String(a.action).charAt(0).toLowerCase() + String(a.action).slice(1)) + (a.target ? '<span class="dk-sub">' + esc(a.target) + '</span>' : '') + '</div><time>' + esc(A.ago(a.at)) + '</time></li>'; }).join('') + '</ul>' : '<div class="dk-empty"><b>No activity yet</b></div>') +
            '</div></section>' +
          '</div>' +
          '<div class="ad-stack">' +
            '<section class="dk-card"><div class="dk-card__head"><h2>Quick actions</h2></div><div class="ad-quick">' + quick.join('') + '</div></section>' +
            (A.can('events') ? '<section class="dk-card"><div class="dk-card__head"><h2>Coming up</h2><a class="dk-btn dk-btn--sm dk-btn--quiet" href="#/events">All events</a></div><div class="dk-card__body dk-card__body--flush">' +
              (nextEvents.length ? '<ul class="ad-list">' + nextEvents.map(function (e) { return '<li><div><a class="ad-go" href="#/events/' + encodeURIComponent(e.id) + '">' + esc(e.name) + '</a><span class="dk-sub">' + A.when(e).replace(/<span class="dk-sub">/g, ' <span>') + '</span></div></li>'; }).join('') + '</ul>' : '<div class="dk-empty"><b>No dated events are published</b><span>Create an event and it will show on the website calendar.</span></div>') +
            '</div></section>' : '') +
          '</div>' +
        '</div>';

      A.acts(root, {
        'q-biz': function () { A.go('#/businesses', { open: 'new-business' }); },
        'q-event': function () { A.go('#/events', { open: 'new-event' }); },
        'q-news': function () { A.go('#/news', { open: 'new-news' }); }
      });
    }
  };
})();
