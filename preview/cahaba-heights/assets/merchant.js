/* Merchant portal (merchant.html). DEMONSTRATION: sign-in checks no password and every
 * record lives in this browser through window.CH (assets/store.js). What a merchant sends
 * waits for an administrator unless settings.moderation.* is switched off. */
(function () {
  'use strict';
  var CH = window.CH, Desk = window.Desk, U = CH.util, esc = U.esc;
  var app = document.getElementById('app');
  var biz = null;            // the signed-in business record
  var view = null;           // <main id="view">
  var route = 'home';
  var dirty = false;         // something typed on this page has not been sent yet
  var lastHash = '';
  var guardSkip = false;
  var photoWork = null;      // working copy on the Photos page
  var regions = {};          // name -> function returning HTML, refreshed without touching forms

  var TABS = [
    ['home', 'Home', 'home'], ['listing', 'My listing', 'store'], ['promotions', 'Promotions', 'tag'], ['photos', 'Photos', 'image'],
    ['events', 'Events', 'calendar'], ['announcements', 'Announcements', 'megaphone'], ['documents', 'Documents', 'doc'], ['membership', 'Membership', 'heart']
  ];
  var DAYS = [['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'], ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday']];
  var LISTING_FIELDS = ['subcategory', 'description', 'address', 'phone', 'website', 'instagram', 'facebook', 'hours', 'logo'];
  var LABELS = { subcategory: 'Type of business', description: 'Description', address: 'Address', phone: 'Phone', website: 'Website', instagram: 'Instagram', facebook: 'Facebook', hours: 'Opening hours', logo: 'Logo', photos: 'Photos' };
  var MARK = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path fill="currentColor" d="M24 36c-3.200-5.400-3.200-14 0-22 3.200 8 3.200 16.600 0 22zM22.600 36c-6.200-1.200-10.600-6-12.200-12.600 6.200 1.400 10.400 6.200 12.200 12.600zM25.400 36c6.200-1.200 10.600-6 12.200-12.600-6.200 1.400-10.400 6.200-12.200 12.600z"/></svg>';

  /* ------------------------------------------------------------------ helpers */
  function settings() { return CH.db().settings || {}; }
  function moderated(kind) { var m = settings().moderation || {}; return m[kind] !== false; }
  function actor() { return biz ? biz.name : 'Merchant'; }
  function mine(coll) { return CH.list(coll).filter(function (r) { return r.bizId === biz.id; }); }
  function pendingEdit(kind) { return mine('merchantEdits').filter(function (r) { return r.kind === kind && r.status === 'pending'; })[0] || null; }
  function lastDecision(kind) {
    var rows = mine('merchantEdits').filter(function (r) { return r.kind === kind && r.status !== 'pending'; })
      .sort(function (a, b) { return String(when(b)).localeCompare(String(when(a))); });
    var r = rows[0];
    if (!r) return null;
    var age = Date.now() - new Date(when(r)).getTime();
    return age < 14 * 86400000 ? r : null;
  }
  function when(r) { return r.decided || r.updated || r.submitted || r.received || ''; }
  function why(r) { return r.reason || r.declineReason || r.declinedReason || r.note || ''; }
  function dayOf(iso) { return U.fmtDate(String(iso || '').slice(0, 10), 'short'); }
  function localDay(iso) { var d = new Date(iso); return isNaN(d) ? '' : U.fmtDate(U.isoDate(d), 'short'); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function fixUrl(v) { v = String(v || '').trim(); if (!v) return ''; return /^https?:\/\//i.test(v) ? v : 'https://' + v.replace(/^\/+/, ''); }
  function note(tone, icon, html) { return '<div class="mp-note mp-note--' + tone + '">' + Desk.icon(icon) + '<div class="mp-note__t">' + html + '</div></div>'; }
  function head(title, sub, extra) {
    return '<div class="mp-headrow"><header class="mp-head"><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</header>' + (extra || '') + '</div>';
  }
  function avatar(b, cls) {
    var src = CH.img(b.logo);
    if (src) return '<span class="mp-ava ' + (cls || '') + '"><img src="' + esc(src) + '" alt=""></span>';
    var c = shade(CH.category(b.category).color || '#2C6145');
    return '<span class="mp-ava ' + (cls || '') + '" style="background:' + esc(c) + '">' + esc((b.name || '?').replace(/^the\s+/i, '').charAt(0).toUpperCase()) + '</span>';
  }
  /* category colours are tuned for map pins; darken them a little so a white initial stays readable */
  function shade(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return '#2C6145';
    var n = parseInt(m[1], 16), k = 0.74;
    return 'rgb(' + Math.round(((n >> 16) & 255) * k) + ',' + Math.round(((n >> 8) & 255) * k) + ',' + Math.round((n & 255) * k) + ')';
  }
  function eventDate(ev) { return ev.start ? U.fmtRange(ev.start, ev.end) : (ev.dateText || 'Date to be announced'); }
  function sampleTag(r) { return r && r.sample ? ' ' + Desk.demo('Sample') : ''; }

  /* hours text <-> editor */
  function to24(h, m, ap) { h = (+h) % 12; if (/p/i.test(ap)) h += 12; return pad(h) + ':' + (m || '00'); }
  function fmt12(v) { var p = String(v).split(':'), h = +p[0], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + p[1] + ' ' + ap; }
  function parseHours(text) {
    var t = String(text || '').trim();
    if (!t) return { mode: 'open', from: '', to: '', text: '' };
    if (/^closed$/i.test(t)) return { mode: 'closed', from: '', to: '', text: '' };
    var m = /^(\d{1,2})(?::(\d{2}))?\s*([AP])\.?M\.?\s*(?:–|—|-|to)\s*(\d{1,2})(?::(\d{2}))?\s*([AP])\.?M\.?$/i.exec(t);
    if (m) return { mode: 'open', from: to24(m[1], m[2], m[3]), to: to24(m[4], m[5], m[6]), text: '' };
    return { mode: 'text', from: '', to: '', text: t };
  }
  function sameHours(a, b) {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return DAYS.every(function (d) { return (a[d[0]] || '') === (b[d[0]] || ''); });
  }
  function changedLabels(changes) {
    var out = [];
    Object.keys(changes || {}).forEach(function (k) {
      if (k !== 'hours') { out.push(LABELS[k] || k); return; }
      var a = biz.hours, b = changes.hours;
      if (!a || !b) { out.push(b ? 'Opening hours' : 'Opening hours (set to not listed)'); return; }
      var days = DAYS.filter(function (d) { return (a[d[0]] || '') !== (b[d[0]] || ''); });
      if (!days.length || days.length > 3) out.push('Opening hours');
      else days.forEach(function (d) { out.push(d[1] + ' hours'); });
    });
    return out;
  }
  function samePhotos(a, b) {
    var norm = function (l) { return JSON.stringify((l || []).map(function (p) { return [p.src || '', p.credit || '', p.caption || '']; })); };
    return norm(a) === norm(b);
  }

  /* writes that wait for approval */
  function submitEdit(kind, changes, logText) {
    var rec = pendingEdit(kind) || { id: U.uid('me'), bizId: biz.id, kind: kind, status: 'pending', by: biz.name };
    rec.submitted = U.nowISO();
    rec.changes = changes;
    CH.log(actor(), logText, biz.name, true);
    CH.save('merchantEdits', rec, { actor: actor(), action: false });
  }
  function withdrawEdit(kind) {
    var p = pendingEdit(kind);
    if (!p) return;
    CH.log(actor(), 'Withdrew ' + (kind === 'photos' ? 'photo' : 'listing') + ' changes', biz.name, true);
    CH.remove('merchantEdits', p.id, { actor: actor(), action: false });
  }

  /* announcements read state, kept per business in this browser */
  function readKey() { return 'chh.merchant.read.' + biz.id; }
  function readIds() { try { return JSON.parse(localStorage.getItem(readKey()) || '[]'); } catch (e) { return []; } }
  function markRead(ids) {
    var cur = readIds();
    ids.forEach(function (id) { if (cur.indexOf(id) === -1) cur.push(id); });
    try { localStorage.setItem(readKey(), JSON.stringify(cur)); } catch (e) { /* ignore */ }
  }
  function notices() {
    return CH.list('announcements').filter(function (a) { return a.audience === 'merchants'; })
      .sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.date).localeCompare(String(a.date)); });
  }
  function unreadCount() { var r = readIds(); return notices().filter(function (a) { return r.indexOf(a.id) === -1; }).length; }

  /* ------------------------------------------------------------------ sign-in */
  function renderSignIn() {
    biz = null; view = null; dirty = false; photoWork = null;
    var list = CH.list('businesses').filter(function (b) { return b.status === 'published'; })
      .sort(function (a, b) { return a.name.replace(/^the\s+/i, '').localeCompare(b.name.replace(/^the\s+/i, '')); });
    var want = new URLSearchParams(location.search).get('b');
    var picked = list.some(function (b) { return b.id === want; }) ? want : '';
    app.innerHTML =
      '<main class="mp-sign" id="view"><div class="mp-sign__card">' +
      '<div class="mp-sign__brand">' + MARK + '<div><b>Cahaba Heights</b><span>Merchants Association</span></div></div>' +
      '<div class="mp-stack"><h1>Merchant portal</h1><p class="mp-sign__lead">Keep your listing current, post an offer, add photos and see what the association is planning. It takes a few minutes and you do not need to call anyone.</p></div>' +
      '<form class="dk-card mp-sign__box" novalidate>' +
      '<div class="dk-demo-note"><span><strong>Demonstration sign-in.</strong> No password is checked. Choose any business to see the portal as its owner would. The live portal would send each merchant a private sign-in link.</span></div>' +
      '<div class="dk-field"><label for="mp-q">Find your business</label><input class="dk-input" id="mp-q" type="search" autocomplete="off" placeholder="Start typing the name"></div>' +
      '<ul class="mp-pick" role="listbox" aria-label="Businesses" id="mp-pick"></ul>' +
      '<button class="dk-btn dk-btn--primary" type="submit" id="mp-go" disabled>Sign in</button>' +
      '</form>' +
      '<div class="mp-sign__foot"><a href="index.html">Back to the Cahaba Heights website</a><span>Built by Williams Digital</span></div>' +
      '</div></main>';
    var q = app.querySelector('#mp-q'), ul = app.querySelector('#mp-pick'), go = app.querySelector('#mp-go');
    function draw() {
      var term = q.value.trim().toLowerCase();
      var rows = list.filter(function (b) { return !term || (b.name + ' ' + (b.subcategory || '')).toLowerCase().indexOf(term) !== -1; });
      ul.innerHTML = rows.length ? rows.map(function (b) {
        return '<li role="presentation"><button type="button" role="option" aria-selected="' + (b.id === picked) + '" data-id="' + esc(b.id) + '">' + avatar(b) +
          '<span><b>' + esc(b.name) + '</b><small>' + esc(b.subcategory || CH.category(b.category).name) + '</small></span></button></li>';
      }).join('') : '<li class="mp-pick__none">No business matches that name. Not listed yet? <a href="submit-business.html">Submit a business listing</a>.</li>';
      var b = picked && CH.find('businesses', picked);
      go.disabled = !b;
      go.textContent = b ? 'Sign in as ' + b.name : 'Sign in';
    }
    q.addEventListener('input', function () {
      var term = q.value.trim().toLowerCase();
      var rows = list.filter(function (b) { return b.name.toLowerCase().indexOf(term) !== -1; });
      if (term && rows.length === 1) picked = rows[0].id;
      draw();
    });
    ul.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-id]'); if (!b) return;
      picked = b.dataset.id; draw();
    });
    app.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var b = picked && CH.find('businesses', picked);
      if (!b) return;
      CH.session.set('merchant', { bizId: b.id, name: b.name });
      CH.log(b.name, 'Signed in to the merchant portal', b.name);
      if (!/^#\/\w+/.test(location.hash)) { guardSkip = true; location.hash = '#/home'; }
      render(true);
      Desk.toast('Signed in as ' + b.name);
    });
    draw();
    var sel = ul.querySelector('[aria-selected=true]');
    if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
  }

  /* ------------------------------------------------------------------ shell */
  function parseRoute() {
    var m = /^#\/([a-z]+)/.exec(location.hash || '');
    return m && VIEWS[m[1]] ? m[1] : 'home';
  }
  function tabsHtml() {
    var n = unreadCount();
    return TABS.map(function (t) {
      return '<a class="mp-tab" href="#/' + t[0] + '"' + (t[0] === route ? ' aria-current="page"' : '') + '>' + Desk.icon(t[2]) + '<span>' + t[1] + '</span>' +
        (t[0] === 'announcements' && n ? '<span class="mp-tab__n" aria-label="' + n + ' unread">' + n + '</span>' : '') + '</a>';
    }).join('');
  }
  function shell() {
    app.innerHTML =
      '<header class="mp-top"><div class="mp-top__in">' +
      '<a class="mp-brand" href="index.html" title="Open the Cahaba Heights website">' + MARK + '<span class="mp-brand__t"><b>Cahaba Heights</b><span>Merchant portal</span></span></a>' +
      '<div class="mp-who" id="mp-who"></div></div></header>' +
      '<div class="mp-tabsbar"><nav class="mp-tabs" aria-label="Portal sections" id="mp-tabs"></nav></div>' +
      '<main class="mp-main" id="view" tabindex="-1"></main>';
    view = app.querySelector('#view');
    app.querySelector('#mp-who').addEventListener('click', function (e) {
      if (!e.target.closest('[data-signout]')) return;
      var leave = function () { dirty = false; CH.session.clear('merchant'); guardSkip = true; history.replaceState(null, '', location.pathname + location.search); guardSkip = false; renderSignIn(); window.scrollTo(0, 0); };
      if (dirty) Desk.confirm({ title: 'Sign out without sending your changes?', body: 'What you typed on this page has not been sent yet.', confirmLabel: 'Sign out', cancelLabel: 'Keep editing' }).then(function (y) { if (y) leave(); });
      else leave();
    });
    view.addEventListener('input', function (e) { if (e.target.closest('[data-guard]')) dirty = true; });
    view.addEventListener('change', function (e) { if (e.target.closest('[data-guard]')) dirty = true; });
    /* a dropped picture never fires change, and an upload must not re-draw the form it belongs to */
    view.addEventListener('drop', function (e) { if (e.target.closest('[data-guard]')) dirty = true; }, true);
  }
  function drawChrome() {
    app.querySelector('#mp-who').innerHTML = avatar(biz) + '<span class="mp-who__name">' + esc(biz.name) + '</span><button type="button" class="mp-out" data-signout>Sign out</button>';
    var tabs = app.querySelector('#mp-tabs'), left = tabs.scrollLeft;
    tabs.innerHTML = tabsHtml();
    tabs.scrollLeft = left;
  }
  function soft() {
    if (!biz || !view) return;
    var fresh = CH.find('businesses', biz.id);
    if (fresh) biz = fresh;
    drawChrome();
    view.querySelectorAll('[data-region]').forEach(function (n) {
      var fn = regions[n.dataset.region];
      if (fn) n.innerHTML = fn();
    });
  }
  function render(routeChanged) {
    var s = CH.session.get('merchant');
    biz = s ? CH.find('businesses', s.bizId) : null;
    if (!biz) { if (s) CH.session.clear('merchant'); return renderSignIn(); }
    if (!view || !document.body.contains(view) || !app.querySelector('#mp-tabs')) { shell(); routeChanged = true; }
    var next = parseRoute();
    if (next !== route) routeChanged = true;
    route = next;
    lastHash = '#/' + route;
    dirty = false;
    regions = {};
    drawChrome();
    var y = window.scrollY;
    view.onclick = null;
    view.innerHTML = '';
    VIEWS[route]();
    if (routeChanged) {
      window.scrollTo(0, 0);
      var cur = app.querySelector('.mp-tab[aria-current=page]');
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    } else window.scrollTo(0, y);
  }
  function region(name, fn) { regions[name] = fn; return '<div data-region="' + name + '">' + fn() + '</div>'; }

  /* ------------------------------------------------------------------ Home */
  function completeness() {
    var items = [
      ['A description shoppers can read', (biz.description || '').trim().length >= 40, 'listing'],
      ['Opening hours', !!biz.hours && DAYS.some(function (d) { return biz.hours[d[0]]; }), 'listing'],
      ['A logo', !!biz.logo, 'listing'],
      ['At least one photo', (biz.photos || []).length > 0, 'photos'],
      ['A website link', !!biz.website, 'listing'],
      ['Instagram or Facebook', !!(biz.instagram || biz.facebook), 'listing']
    ];
    var done = items.filter(function (i) { return i[1]; }).length;
    return { items: items, pct: Math.round(done / items.length * 100), left: items.length - done };
  }
  function waiting() {
    var out = [];
    var le = pendingEdit('listing'), pe = pendingEdit('photos');
    if (le) out.push({ t: 'Listing changes', d: changedLabels(le.changes).join(', '), at: le.submitted, to: 'listing' });
    if (pe) out.push({ t: 'Photos', d: ((pe.changes || {}).photos || []).length + ' photos in the new set', at: pe.submitted, to: 'photos' });
    mine('promos').filter(function (p) { return p.status === 'pending'; }).forEach(function (p) { out.push({ t: 'Promotion', d: p.title, at: p.updated || p.submitted, to: 'promotions' }); });
    mine('eventSubmissions').filter(function (s) { return s.status === 'pending'; }).forEach(function (s) { out.push({ t: 'Event', d: (s.data || {}).name, at: s.submitted, to: 'events' }); });
    return out;
  }
  function decisions() {
    var out = [];
    mine('merchantEdits').filter(function (r) { return r.status !== 'pending'; }).forEach(function (r) {
      out.push({ ok: r.status === 'approved', t: r.kind === 'photos' ? 'Photos' : 'Listing changes', d: r.kind === 'photos' ? '' : Object.keys(r.changes || {}).map(function (k) { return LABELS[k] || k; }).join(', '), why: why(r), at: when(r) });
    });
    mine('promos').filter(function (p) { return p.status === 'declined' || (p.status === 'published' && p.submittedBy === 'merchant' && p.approved); }).forEach(function (p) {
      out.push({ ok: p.status !== 'declined', t: 'Promotion', d: p.title, why: why(p), at: when(p) });
    });
    mine('eventSubmissions').filter(function (s) { return s.status !== 'pending'; }).forEach(function (s) {
      out.push({ ok: s.status === 'approved', t: 'Event', d: (s.data || {}).name, why: why(s), at: when(s) });
    });
    return out.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); }).slice(0, 4);
  }
  function homeListing() {
    var cat = CH.category(biz.category);
    return '<section class="dk-card"><div class="mp-biz">' + avatar(biz, 'mp-ava--lg') + '<div class="mp-biz__t"><h2>' + esc(biz.name) + '</h2>' +
      '<p class="mp-muted">' + esc(biz.subcategory ? biz.subcategory + ', ' + cat.name : cat.name) + '</p>' +
      (biz.address ? '<p class="mp-small">' + esc(biz.address) + '</p>' : '') +
      '<div class="mp-tags">' + (biz.status === 'published' ? Desk.badge('Published', 'green') : Desk.badge('Not published yet', 'gold')) +
      (biz.member ? Desk.badge('Association member', 'gold') : '') + (CH.isFeatured(biz.id) ? Desk.badge('Featured on the homepage', 'blue') : '') + '</div></div></div>' +
      '<div class="mp-biz__foot"><a class="dk-btn dk-btn--primary" href="#/listing">' + Desk.icon('edit') + 'Edit my listing</a>' +
      '<a class="dk-btn" href="business.html?b=' + encodeURIComponent(biz.id) + '" target="_blank" rel="noopener">' + Desk.icon('external') + 'View my public page</a></div></section>';
  }
  function homeWaiting() {
    var w = waiting(), d = decisions();
    var html = '<section class="dk-card"><div class="dk-card__head"><h2>Waiting for approval</h2>' + (w.length ? Desk.badge(String(w.length), 'gold') : '') + '</div>';
    html += w.length ? '<ul class="mp-rows">' + w.map(function (x) {
      return '<li class="mp-row"><div class="mp-row__t"><b>' + esc(x.t) + '</b>' + (x.d ? '<p>' + esc(x.d) + '</p>' : '') + (localDay(x.at) ? '<span class="mp-when">Sent ' + esc(localDay(x.at)) + '</span>' : '') + '</div><div class="mp-row__a"><a class="dk-btn dk-btn--sm" href="#/' + x.to + '">Open</a></div></li>';
    }).join('') + '</ul>' : '<div class="dk-card__body"><p class="mp-muted">Nothing is waiting. Anything you send to the association shows up here until it is approved.</p></div>';
    if (d.length) {
      html += '<div class="dk-card__head" style="border-top:1px solid #EFE7D3"><h2>Recent decisions</h2></div><ul class="mp-rows">' + d.map(function (x) {
        return '<li class="mp-row"><div class="mp-row__t"><b>' + esc(x.t) + (x.d ? ': ' + esc(x.d) : '') + '</b><span class="mp-when">' + esc(localDay(x.at)) + '</span></div><div class="mp-row__a">' +
          (x.ok ? Desk.badge('Approved', 'green') : Desk.badge('Declined' + (x.why ? ' (' + x.why + ')' : ''), 'red')) + '</div></li>';
      }).join('') + '</ul>';
    }
    return html + '</section>';
  }
  function homeComplete() {
    var c = completeness();
    return '<section class="dk-card"><div class="dk-card__head"><h2>Your listing checklist</h2></div><div class="dk-card__body mp-stack">' +
      '<div class="mp-meter"><div class="mp-meter__top"><b>' + c.pct + '%</b><span class="mp-muted">' + (c.left ? c.left + (c.left === 1 ? ' thing' : ' things') + ' left to add' : 'Complete. Nicely done.') + '</span></div>' +
      '<div class="mp-bar" role="img" aria-label="Listing ' + c.pct + ' percent complete"><i style="width:' + c.pct + '%"></i></div></div>' +
      '<ul class="mp-checks">' + c.items.map(function (i) {
        return '<li class="' + (i[1] ? 'is-done' : 'is-todo') + '"><a href="#/' + i[2] + '"><span class="mp-tick">' + Desk.icon('check') + '</span><span>' + esc(i[0]) + '</span>' + (i[1] ? '<span class="dk-sr">done</span>' : '<span>Add</span>') + '</a></li>';
      }).join('') + '</ul></div></section>';
  }
  function homeNews() {
    var list = notices(), a = list.filter(function (x) { return x.pinned; })[0] || list[0];
    var html = '<section class="dk-card"><div class="dk-card__head"><h2>From the association</h2><a class="dk-btn dk-btn--sm dk-btn--quiet" href="#/announcements">All announcements</a></div><div class="dk-card__body mp-stack">';
    html += a ? '<div class="mp-stack" style="gap:6px"><b>' + esc(a.title) + '</b><p class="mp-muted">' + esc(a.body) + '</p><span class="mp-when">' + esc(dayOf(a.date)) + (a.pinned ? ', pinned' : '') + '</span></div>' : '<p class="mp-muted">No announcements yet.</p>';
    return html + '</div></section>';
  }
  function homeMember() {
    var m = biz.membership || { status: 'none' };
    var tier = (settings().membershipTiers || []).filter(function (t) { return t.id === m.tier; })[0];
    var body;
    if (m.status === 'active' || m.status === 'renewal') {
      body = '<div class="mp-tags">' + Desk.statusBadge(m.status) + (m.sample ? Desk.demo('Sample record') : '') + '</div><p><b>' + esc(tier ? tier.name : 'Member') + '</b></p>' +
        (m.renews ? '<p class="mp-muted">Renews ' + esc(U.fmtDate(m.renews)) + '</p>' : '');
    } else {
      body = '<div class="mp-tags">' + Desk.statusBadge(m.status || 'none') + '</div><p class="mp-muted">' + (m.status === 'invited' ? 'The association has invited you to join.' : 'Members get an enhanced listing, a place on event maps and a vote at meetings.') + '</p>';
    }
    return '<section class="dk-card"><div class="dk-card__head"><h2>Membership</h2><a class="dk-btn dk-btn--sm dk-btn--quiet" href="#/membership">Details</a></div><div class="dk-card__body mp-stack" style="gap:8px">' + body + '</div></section>';
  }
  function viewHome() {
    var h = new Date().getHours();
    var hi = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    view.innerHTML = '<header class="mp-head mp-hello"><h1>' + hi + ', ' + esc(biz.name) + '</h1><p>Here is how your business looks to shoppers today, and what needs your attention.</p></header>' +
      region('homeListing', homeListing) +
      '<div class="mp-two">' + region('homeComplete', homeComplete) + region('homeWaiting', homeWaiting) + '</div>' +
      '<div class="mp-two">' + region('homeNews', homeNews) + region('homeMember', homeMember) + '</div>';
  }

  /* ------------------------------------------------------------------ My listing */
  function listingStatus() {
    var p = pendingEdit('listing');
    if (p) {
      return note('wait', 'clock', '<div><strong>Waiting for approval.</strong> You sent these changes on ' + esc(localDay(p.submitted)) + ': ' + esc(changedLabels(p.changes).join(', ')) +
        '. Shoppers keep seeing your current listing until the association approves them.</div><div><button type="button" class="dk-btn dk-btn--sm" data-withdraw="listing">Withdraw changes</button></div>');
    }
    var d = lastDecision('listing');
    if (d && d.status === 'approved') return note('ok', 'check', '<div><strong>Approved.</strong> The changes you sent were approved on ' + esc(localDay(when(d))) + ' and are on your public page.</div>');
    if (d && d.status === 'declined') return note('no', 'x', '<div><strong>Declined' + (why(d) ? ' (' + esc(why(d)) + ')' : '') + '.</strong> The changes you sent on ' + esc(localDay(d.submitted)) + ' were not published. Edit and send them again, or contact the association.</div>');
    return '';
  }
  function viewListing() {
    var pend = pendingEdit('listing');
    var cur = {};
    LISTING_FIELDS.forEach(function (k) { cur[k] = biz[k]; });
    if (pend) Object.keys(pend.changes || {}).forEach(function (k) { cur[k] = pend.changes[k]; });
    var mod = moderated('merchantEdits');
    var cat = CH.category(biz.category);
    var touched = {};
    var dayRows = DAYS.map(function (d) {
      var h = parseHours(cur.hours ? cur.hours[d[0]] : '');
      if (!cur.hours) h = { mode: 'open', from: '09:00', to: '17:00', text: '' };
      return '<div class="mp-day" data-day="' + d[0] + '"><span class="mp-day__name">' + d[1] + '</span>' +
        '<select class="dk-select" data-h="mode" aria-label="' + d[1] + '"><option value="open"' + (h.mode === 'open' ? ' selected' : '') + '>Open</option><option value="closed"' + (h.mode === 'closed' ? ' selected' : '') + '>Closed</option><option value="text"' + (h.mode === 'text' ? ' selected' : '') + '>Other</option></select>' +
        '<span class="mp-day__times"' + (h.mode === 'open' ? '' : ' hidden') + '><input class="dk-input" type="time" data-h="from" aria-label="' + d[1] + ' opens at" value="' + esc(h.from) + '"><span>to</span><input class="dk-input" type="time" data-h="to" aria-label="' + d[1] + ' closes at" value="' + esc(h.to) + '"></span>' +
        '<input class="dk-input" type="text" data-h="text" aria-label="' + d[1] + ' hours in your own words" placeholder="For example: By appointment" value="' + esc(h.text) + '"' + (h.mode === 'text' ? '' : ' hidden') + '></div>';
    }).join('');

    view.innerHTML = head('My listing', 'This is what shoppers read on your page in the directory. Keep it current and they will find you open when they arrive.',
      '<a class="dk-btn" href="business.html?b=' + encodeURIComponent(biz.id) + '" target="_blank" rel="noopener">' + Desk.icon('external') + 'View my public page</a>') +
      region('listingStatus', listingStatus) +
      '<form class="mp-form" data-guard novalidate>' +
      '<section class="dk-card"><div class="dk-card__head"><h2>The basics</h2></div><div class="dk-card__body mp-stack">' +
      '<div class="dk-grid"><div class="mp-readonly"><small>Business name</small>' + esc(biz.name) + '</div><div class="mp-readonly"><small>Directory category</small>' + esc(cat.name) + '</div></div>' +
      '<p class="mp-small">To change your name or category, <a href="contact.html" target="_blank" rel="noopener">contact the association</a>.</p>' +
      '<div class="dk-field"><label for="f-sub">Type of business</label><input class="dk-input" id="f-sub" name="subcategory" maxlength="60" placeholder="For example: Children\'s boutique"></div>' +
      '<div class="dk-field"><label for="f-desc">Description</label><textarea class="dk-textarea" id="f-desc" name="description" rows="5" maxlength="700"></textarea><span class="dk-hint">Two or three sentences in your own voice. What do you sell or do, and what are you known for?</span></div>' +
      '</div></section>' +
      '<section class="dk-card"><div class="dk-card__head"><h2>Where to find you</h2></div><div class="dk-card__body"><div class="dk-grid">' +
      '<div class="dk-field dk-span"><label for="f-addr">Street address</label><input class="dk-input" id="f-addr" name="address" autocomplete="street-address"></div>' +
      '<div class="dk-field"><label for="f-phone">Phone</label><input class="dk-input" id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel"></div>' +
      '<div class="dk-field"><label for="f-web">Website</label><input class="dk-input" id="f-web" name="website" type="url" inputmode="url" placeholder="yourshop.com"></div>' +
      '<div class="dk-field"><label for="f-ig">Instagram link</label><input class="dk-input" id="f-ig" name="instagram" type="url" inputmode="url" placeholder="instagram.com/yourshop"></div>' +
      '<div class="dk-field"><label for="f-fb">Facebook link</label><input class="dk-input" id="f-fb" name="facebook" type="url" inputmode="url" placeholder="facebook.com/yourshop"></div>' +
      '</div></div></section>' +
      '<section class="dk-card"><div class="dk-card__head"><h2>Opening hours</h2><button type="button" class="dk-btn dk-btn--sm" data-copy>Copy Monday to weekdays</button></div><div class="dk-card__body mp-stack">' +
      '<label class="dk-check"><input type="checkbox" name="hoursOff"' + (cur.hours ? '' : ' checked') + '><span>Hours not listed. Shoppers will be told to call or check your website.</span></label>' +
      '<div class="mp-days' + (cur.hours ? '' : ' is-off') + '" id="f-days">' + dayRows + '</div></div></section>' +
      '<section class="dk-card"><div class="dk-card__head"><h2>Logo</h2></div><div class="dk-card__body mp-stack"><div id="f-logo"></div><span class="dk-hint">A square picture works best. PNG or JPG.</span></div></section>' +
      '<div class="mp-actions"><button class="dk-btn dk-btn--publish" type="submit">' + (mod ? 'Send changes for approval' : 'Save changes') + '</button><button class="dk-btn dk-btn--quiet" type="button" data-undo aria-label="Undo my edits"><span class="mp-wide">Undo my edits</span><span class="mp-narrow">Undo</span></button>' +
      '<span class="mp-small">' + (mod ? 'An administrator checks changes before they appear on your public page.' : 'Changes appear on your public page straight away.') + '</span></div>' +
      '</form>';

    var form = view.querySelector('form');
    Desk.fill(form, Object.assign({}, cur, { hoursOff: !cur.hours }));
    var logo = Desk.pictures(form.querySelector('#f-logo'), { value: cur.logo ? [cur.logo] : [], logo: true, actor: actor(), onChange: function () { dirty = true; } });
    var days = form.querySelector('#f-days'), off = form.querySelector('[name=hoursOff]');
    var hadHours = !!cur.hours;

    days.addEventListener('change', function (e) {
      var row = e.target.closest('.mp-day'); if (!row) return;
      touched[row.dataset.day] = true;
      var mode = row.querySelector('[data-h=mode]').value;
      row.querySelector('.mp-day__times').hidden = mode !== 'open';
      row.querySelector('[data-h=text]').hidden = mode !== 'text';
    });
    days.addEventListener('input', function (e) { var row = e.target.closest('.mp-day'); if (row) touched[row.dataset.day] = true; });
    off.addEventListener('change', function () { days.classList.toggle('is-off', off.checked); });
    form.querySelector('[data-copy]').addEventListener('click', function () {
      var mon = days.querySelector('[data-day=mon]');
      ['tue', 'wed', 'thu', 'fri'].forEach(function (k) {
        var row = days.querySelector('[data-day=' + k + ']');
        ['mode', 'from', 'to', 'text'].forEach(function (f) { row.querySelector('[data-h=' + f + ']').value = mon.querySelector('[data-h=' + f + ']').value; });
        var mode = row.querySelector('[data-h=mode]').value;
        row.querySelector('.mp-day__times').hidden = mode !== 'open';
        row.querySelector('[data-h=text]').hidden = mode !== 'text';
        touched[k] = true;
      });
      touched.mon = true; dirty = true;
      Desk.toast('Copied Monday to Tuesday through Friday');
    });
    function readHours() {
      if (off.checked) return null;
      var out = {};
      DAYS.forEach(function (d) {
        var row = days.querySelector('[data-day=' + d[0] + ']');
        if (hadHours && !touched[d[0]]) { out[d[0]] = (cur.hours[d[0]] || ''); return; }
        var mode = row.querySelector('[data-h=mode]').value;
        var from = row.querySelector('[data-h=from]').value, to = row.querySelector('[data-h=to]').value;
        if (mode === 'closed') out[d[0]] = 'Closed';
        else if (mode === 'text') out[d[0]] = row.querySelector('[data-h=text]').value.trim();
        else out[d[0]] = from && to ? fmt12(from) + ' – ' + fmt12(to) : '';
      });
      return out;
    }
    form.querySelector('[data-undo]').addEventListener('click', function () { dirty = false; render(); Desk.toast('Your edits were undone'); });
    view.querySelector('[data-region=listingStatus]').addEventListener('click', function (e) {
      if (!e.target.closest('[data-withdraw]')) return;
      Desk.confirm({ title: 'Withdraw your changes?', body: 'The association will no longer see them, and your public page stays as it is.', confirmLabel: 'Withdraw changes' }).then(function (y) {
        if (!y) return;
        dirty = false; withdrawEdit('listing'); Desk.toast('Changes withdrawn');
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = Desk.read(form);
      var next = {
        subcategory: v.subcategory, description: v.description, address: v.address, phone: v.phone,
        website: fixUrl(v.website), instagram: fixUrl(v.instagram), facebook: fixUrl(v.facebook),
        hours: readHours(), logo: logo.get()[0] || ''
      };
      var changes = {};
      LISTING_FIELDS.forEach(function (k) {
        if (k === 'hours') { if (!sameHours(biz.hours, next.hours)) changes.hours = next.hours; }
        else if ((biz[k] || '') !== (next[k] || '')) changes[k] = next[k];
      });
      var n = Object.keys(changes).length;
      if (!n) {
        if (pendingEdit('listing')) { dirty = false; withdrawEdit('listing'); Desk.toast('Your listing matches what is published, so the earlier request was withdrawn'); }
        else Desk.toast('Nothing has changed yet');
        return;
      }
      dirty = false;
      if (moderated('merchantEdits')) {
        submitEdit('listing', changes, 'Sent listing changes for approval');
        Desk.toast('Sent for approval: ' + changedLabels(changes).join(', '));
      } else {
        var b = U.clone(biz);
        Object.keys(changes).forEach(function (k) { b[k] = changes[k]; });
        CH.save('businesses', b, { actor: actor(), action: 'Updated business' });
        Desk.toast('Saved. Your public page is updated.', { action: { label: 'View', href: 'business.html?b=' + encodeURIComponent(biz.id) } });
      }
      window.scrollTo(0, 0);
    });
  }

  /* ------------------------------------------------------------------ Photos */
  function photosStatus() {
    var p = pendingEdit('photos');
    if (p) {
      return note('wait', 'clock', '<div><strong>Waiting for approval.</strong> You sent a new set of ' + ((p.changes || {}).photos || []).length + ' photos on ' + esc(localDay(p.submitted)) +
        '. Your public page keeps its current photos until the association approves them.</div><div><button type="button" class="dk-btn dk-btn--sm" data-withdraw="photos">Withdraw changes</button></div>');
    }
    var d = lastDecision('photos');
    if (d && d.status === 'approved') return note('ok', 'check', '<div><strong>Approved.</strong> Your photos were approved on ' + esc(localDay(when(d))) + ' and are on your public page.</div>');
    if (d && d.status === 'declined') return note('no', 'x', '<div><strong>Declined' + (why(d) ? ' (' + esc(why(d)) + ')' : '') + '.</strong> The photos you sent on ' + esc(localDay(d.submitted)) + ' were not published.</div>');
    return '';
  }
  function viewPhotos() {
    var pend = pendingEdit('photos');
    var base = pend ? (pend.changes.photos || []) : (biz.photos || []);
    photoWork = U.clone(base).map(function (p) { return { src: p.src, credit: p.credit || '', caption: p.caption || '' }; });
    var mod = moderated('merchantEdits');
    view.innerHTML = head('Photos', 'Good photos are the first thing shoppers notice. Add your storefront, your shelves, a favorite dish. The first photo is the cover of your page.') +
      region('photosStatus', photosStatus) +
      '<div data-guard class="mp-stack" style="gap:22px"><div class="mp-photos" id="p-grid"></div>' +
      '<div class="mp-actions"><button class="dk-btn dk-btn--publish" type="button" data-send>' + (mod ? 'Send photos for approval' : 'Save photos') + '</button><button class="dk-btn dk-btn--quiet" type="button" data-undo aria-label="Undo my edits"><span class="mp-wide">Undo my edits</span><span class="mp-narrow">Undo</span></button>' +
      '<span class="mp-small">Only upload photos you took or have permission to use.</span></div></div>';
    var grid = view.querySelector('#p-grid');
    function draw() {
      grid.innerHTML = photoWork.map(function (p, i) {
        return '<figure class="mp-photo" data-i="' + i + '" style="margin:0"><div class="mp-photo__img"><img src="' + esc(CH.img(p.src)) + '" alt="' + esc(p.caption || 'Photo ' + (i + 1)) + '">' + (i === 0 ? Desk.badge('Cover photo', 'gold') : '') + '</div>' +
          '<div class="mp-photo__b"><input class="dk-input" type="text" data-cap maxlength="120" aria-label="Caption for photo ' + (i + 1) + '" placeholder="Caption (optional)" value="' + esc(p.caption) + '">' +
          '<div class="mp-photo__tools"><button type="button" class="dk-btn dk-btn--sm" data-mv="-1" aria-label="Move photo ' + (i + 1) + ' earlier"' + (i === 0 ? ' disabled' : '') + '>Earlier</button>' +
          '<button type="button" class="dk-btn dk-btn--sm" data-mv="1" aria-label="Move photo ' + (i + 1) + ' later"' + (i === photoWork.length - 1 ? ' disabled' : '') + '>Later</button>' +
          '<button type="button" class="dk-btn dk-btn--sm dk-btn--danger" data-rm aria-label="Remove photo ' + (i + 1) + '">Remove</button></div></div></figure>';
      }).join('') + '<label class="mp-add" id="p-add"><input type="file" accept="image/*" multiple aria-label="Add photos"><span>' + Desk.icon('upload') + '<b id="p-add-t">Add photos</b><small class="mp-small">Tap to choose, or drop pictures here</small></span></label>';
      var add = grid.querySelector('#p-add'), input = add.querySelector('input');
      var take = function (files) {
        files = Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type); });
        if (!files.length) return;
        dirty = true;
        add.querySelector('#p-add-t').textContent = 'Uploading';
        Promise.all(files.map(function (f) { return CH.media.add(f, f.name, actor()); })).then(function (srcs) {
          srcs.forEach(function (s) { photoWork.push({ src: s, credit: '', caption: '' }); });
          draw(); Desk.toast(srcs.length === 1 ? 'Photo added. Send it for approval when you are ready.' : srcs.length + ' photos added. Send them for approval when you are ready.');
        }).catch(function (err) { Desk.toast(err.message || 'That picture could not be added.', { bad: true }); draw(); });
      };
      input.addEventListener('change', function () { take(input.files); });
      add.addEventListener('dragover', function (e) { e.preventDefault(); add.classList.add('is-over'); });
      add.addEventListener('dragleave', function () { add.classList.remove('is-over'); });
      add.addEventListener('drop', function (e) { e.preventDefault(); add.classList.remove('is-over'); take(e.dataTransfer.files); });
    }
    draw();
    grid.addEventListener('input', function (e) {
      var f = e.target.closest('[data-i]'); if (!f || !e.target.matches('[data-cap]')) return;
      photoWork[+f.dataset.i].caption = e.target.value;
    });
    grid.addEventListener('click', function (e) {
      var f = e.target.closest('[data-i]'); if (!f) return;
      var i = +f.dataset.i, mv = e.target.closest('[data-mv]');
      if (mv) {
        var j = i + (+mv.dataset.mv);
        if (j < 0 || j >= photoWork.length) return;
        var t = photoWork[i]; photoWork[i] = photoWork[j]; photoWork[j] = t;
        dirty = true; draw();
        var again = grid.querySelector('[data-i="' + j + '"] [data-mv="' + mv.dataset.mv + '"]');
        if (again && !again.disabled) again.focus();
      } else if (e.target.closest('[data-rm]')) { photoWork.splice(i, 1); dirty = true; draw(); }
    });
    view.querySelector('[data-undo]').addEventListener('click', function () { dirty = false; render(); Desk.toast('Your edits were undone'); });
    view.querySelector('[data-region=photosStatus]').addEventListener('click', function (e) {
      if (!e.target.closest('[data-withdraw]')) return;
      Desk.confirm({ title: 'Withdraw your photos?', body: 'The association will no longer see the new set, and your public page stays as it is.', confirmLabel: 'Withdraw changes' }).then(function (y) {
        if (!y) return;
        dirty = false; withdrawEdit('photos'); Desk.toast('Changes withdrawn');
      });
    });
    view.querySelector('[data-send]').addEventListener('click', function () {
      var next = photoWork.map(function (p) { var o = { src: p.src, credit: p.credit || '' }; if (p.caption.trim()) o.caption = p.caption.trim(); return o; });
      if (samePhotos(biz.photos, next)) {
        if (pendingEdit('photos')) { dirty = false; withdrawEdit('photos'); Desk.toast('Your photos match what is published, so the earlier request was withdrawn'); }
        else Desk.toast('Nothing has changed yet');
        return;
      }
      dirty = false;
      if (moderated('merchantEdits')) {
        submitEdit('photos', { photos: next }, 'Sent photos for approval');
        Desk.toast('Sent for approval: ' + next.length + (next.length === 1 ? ' photo' : ' photos'));
      } else {
        var b = U.clone(biz); b.photos = next;
        CH.save('businesses', b, { actor: actor(), action: 'Updated business photos' });
        Desk.toast('Saved. Your public page is updated.', { action: { label: 'View', href: 'business.html?b=' + encodeURIComponent(biz.id) } });
      }
      window.scrollTo(0, 0);
    });
  }

  /* ------------------------------------------------------------------ Promotions */
  function promoState(p) {
    if (p.status === 'pending') return ['Waiting for approval', 'gold'];
    if (p.status === 'declined') return ['Declined' + (why(p) ? ' (' + why(p) + ')' : ''), 'red'];
    if (p.status === 'draft') return ['Draft', ''];
    var t = U.todayISO();
    if (p.starts && p.starts > t) return ['Scheduled', 'blue'];
    if (p.ends && p.ends < t) return ['Ended', ''];
    return ['Live', 'green'];
  }
  function promoDates(p) {
    if (p.starts && p.ends) return U.fmtDate(p.starts, 'short') + ' to ' + U.fmtDate(p.ends, 'short');
    if (p.starts) return 'From ' + U.fmtDate(p.starts, 'short');
    if (p.ends) return 'Until ' + U.fmtDate(p.ends, 'short');
    return 'No end date';
  }
  function promoList() {
    var list = mine('promos').slice().sort(function (a, b) { return String(b.starts || '').localeCompare(String(a.starts || '')); });
    if (!list.length) return '<section class="dk-card"><div class="dk-empty"><b>No promotions yet</b><span>Post a sale, a trunk show or a seasonal special. It appears on your page and in the "In season" section of the homepage.</span><button type="button" class="dk-btn dk-btn--primary" data-new>' + Desk.icon('plus') + 'Add a promotion</button></div></section>';
    return '<section class="dk-card"><ul class="mp-rows">' + list.map(function (p) {
      var s = promoState(p);
      return '<li class="mp-row"><div class="mp-row__t"><b>' + esc(p.title) + '</b>' + (p.detail ? '<p>' + esc(p.detail) + '</p>' : '') +
        '<div class="mp-tags">' + Desk.badge(s[0], s[1]) + (p.seasonal ? Desk.badge('Seasonal') : '') + (p.sample ? Desk.demo('Sample') : '') + '<span class="mp-when">' + esc(promoDates(p)) + '</span></div></div>' +
        '<div class="mp-row__a"><button type="button" class="dk-btn dk-btn--sm" data-edit="' + esc(p.id) + '">' + Desk.icon('edit') + 'Edit</button></div></li>';
    }).join('') + '</ul></section>';
  }
  function promoSheet(id) {
    var p = id ? U.clone(CH.find('promos', id)) : { title: '', detail: '', starts: U.todayISO(), ends: '', seasonal: false };
    if (!p) return;
    var mod = moderated('promotions');
    var sh = Desk.sheet({
      title: id ? 'Edit promotion' : 'Add a promotion',
      body: '<form class="mp-stack" id="promo-form" novalidate>' +
        (id && p.status === 'published' && mod ? note('info', 'megaphone', '<div>This promotion is live. If you change it, it goes back to the association for approval before it shows again.</div>') : '') +
        '<div class="dk-field"><label for="pr-title">Headline</label><input class="dk-input" id="pr-title" name="title" maxlength="80" placeholder="For example: 20% off winter coats"><span class="dk-err" id="pr-title-err" hidden></span></div>' +
        '<div class="dk-field"><label for="pr-detail">Details</label><textarea class="dk-textarea" id="pr-detail" name="detail" maxlength="300" rows="4" placeholder="Who is it for, what is included, any limits"></textarea></div>' +
        '<div class="dk-grid"><div class="dk-field"><label for="pr-starts">Starts</label><input class="dk-input" id="pr-starts" name="starts" type="date"></div>' +
        '<div class="dk-field"><label for="pr-ends">Ends</label><input class="dk-input" id="pr-ends" name="ends" type="date"><span class="dk-err" id="pr-ends-err" hidden></span></div></div>' +
        '<label class="dk-check"><input type="checkbox" name="seasonal"><span>Seasonal offer. Also show it in the "In season" section of the homepage.</span></label>' +
        '</form>',
      footer: (id ? '<button type="button" class="dk-btn dk-btn--danger" data-remove>Remove</button><span class="dk-spacer"></span>' : '') +
        '<button type="button" class="dk-btn" data-save="draft">Save as draft</button><button type="button" class="dk-btn dk-btn--publish" data-save="send">' + (mod ? 'Send for approval' : 'Publish promotion') + '</button>'
    });
    var form = sh.body.querySelector('form');
    Desk.fill(form, p);
    function save(kind) {
      var v = Desk.read(form), ok = true;
      var te = form.querySelector('#pr-title-err'), ee = form.querySelector('#pr-ends-err');
      te.hidden = ee.hidden = true;
      form.querySelector('#pr-title').removeAttribute('aria-invalid');
      if (!v.title) { te.textContent = 'Give the promotion a headline.'; te.hidden = false; form.querySelector('#pr-title').setAttribute('aria-invalid', 'true'); form.querySelector('#pr-title').focus(); ok = false; }
      if (v.starts && v.ends && v.ends < v.starts) { ee.textContent = 'The end date is before the start date.'; ee.hidden = false; ok = false; }
      if (!ok) return;
      p.bizId = biz.id; p.title = v.title; p.detail = v.detail; p.starts = v.starts; p.ends = v.ends; p.seasonal = v.seasonal;
      p.submittedBy = 'merchant';
      delete p.reason; delete p.approved;
      if (kind === 'draft') p.status = 'draft';
      else { p.status = mod ? 'pending' : 'published'; p.submitted = U.nowISO(); }
      if (!p.id) p.id = U.uid('promo');
      CH.save('promos', p, { actor: actor(), action: kind === 'draft' ? 'Saved a promotion draft' : (mod ? 'Sent a promotion for approval' : 'Published a promotion') });
      sh.close();
      Desk.toast(kind === 'draft' ? 'Saved as draft' : (mod ? 'Sent for approval: ' + p.title : 'Published: ' + p.title));
    }
    sh.foot.addEventListener('click', function (e) {
      var b = e.target.closest('[data-save]');
      if (b) return save(b.dataset.save === 'draft' ? 'draft' : 'send');
      if (e.target.closest('[data-remove]')) {
        Desk.confirm({ title: 'Remove this promotion?', body: 'It comes off your page and the homepage straight away.', confirmLabel: 'Remove promotion', danger: true }).then(function (y) {
          if (!y) return;
          CH.remove('promos', p.id, { actor: actor(), action: 'Removed a promotion' });
          sh.close(); Desk.toast('Promotion removed');
        });
      }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); save('send'); });
  }
  function viewPromotions() {
    view.innerHTML = head('Promotions', 'Sales, specials and seasonal offers. ' + (moderated('promotions') ? 'The association approves each one before it appears.' : 'They appear on the website as soon as you publish.'),
      '<button type="button" class="dk-btn dk-btn--primary" data-new>' + Desk.icon('plus') + 'Add a promotion</button>') + region('promoList', promoList);
    view.onclick = function (e) {
      if (route !== 'promotions') return;
      if (e.target.closest('[data-new]')) promoSheet(null);
      var ed = e.target.closest('[data-edit]'); if (ed) promoSheet(ed.dataset.edit);
    };
  }

  /* ------------------------------------------------------------------ Events */
  function inEvent(ev) {
    var listed = (ev.participants || []).some(function (p) { return p === biz.id || p === biz.name || (p && p.bizId === biz.id); });
    var w = ((ev.workspace || {}).participants || []).filter(function (p) { return p.bizId === biz.id; })[0] || null;
    return { listed: listed, w: w, any: listed || !!w, confirmed: listed || (w && w.status === 'confirmed') };
  }
  function eventsBody() {
    var evs = CH.list('events').filter(function (e) { return e.status === 'published' && CH.eventWhen(e) !== 'past'; });
    var part = evs.filter(function (e) { return inEvent(e).confirmed; });
    var open = evs.filter(function (e) { return e.vendorApps && e.vendorApps.open && !inEvent(e).confirmed; });
    var subs = mine('eventSubmissions').slice().sort(function (a, b) { return String(b.submitted).localeCompare(String(a.submitted)); });
    var row = function (e, btn) {
      return '<li class="mp-row"><div class="mp-row__t"><b>' + esc(e.name) + '</b>' + sampleTag(e) + '<span class="mp-when">' + esc(eventDate(e)) + (e.location && e.location.name ? ', ' + esc(e.location.name) : '') + '</span>' +
        (e.vendorApps && e.vendorApps.deadline && btn === 'join' ? '<span class="mp-when">Sign up by ' + esc(U.fmtDate(e.vendorApps.deadline, 'short')) + '</span>' : '') + '</div><div class="mp-row__a">' +
        (btn === 'join' ? '<button type="button" class="dk-btn dk-btn--sm dk-btn--primary" data-join="' + esc(e.id) + '">Sign up my business</button>'
          : Desk.badge('You are signed up', 'green') + (inEvent(e).w && !inEvent(e).listed ? '<button type="button" class="dk-btn dk-btn--sm dk-btn--quiet" data-leave="' + esc(e.id) + '">Withdraw</button>' : '')) +
        '<a class="dk-btn dk-btn--sm dk-btn--quiet" href="event.html?e=' + encodeURIComponent(e.id) + '" target="_blank" rel="noopener">View</a></div></li>';
    };
    var html = '<section class="dk-card"><div class="dk-card__head"><h2>Open for sign-up</h2></div>' +
      (open.length ? '<ul class="mp-rows">' + open.map(function (e) { return row(e, 'join'); }).join('') + '</ul>' : '<div class="dk-card__body"><p class="mp-muted">No events are taking sign-ups right now. The association posts here when one opens.</p></div>') + '</section>';
    html += '<section class="dk-card"><div class="dk-card__head"><h2>Events you are part of</h2></div>' +
      (part.length ? '<ul class="mp-rows">' + part.map(function (e) { return row(e, 'in'); }).join('') + '</ul>' : '<div class="dk-card__body"><p class="mp-muted">You are not signed up for any upcoming event yet.</p></div>') + '</section>';
    html += '<section class="dk-card"><div class="dk-card__head"><h2>Events you submitted</h2></div>' +
      (subs.length ? '<ul class="mp-rows">' + subs.map(function (s) {
        var d = s.data || {};
        var st = s.status === 'pending' ? Desk.badge('Waiting for approval', 'gold') : s.status === 'approved' ? Desk.badge('Approved', 'green') : Desk.badge('Declined' + (why(s) ? ' (' + why(s) + ')' : ''), 'red');
        return '<li class="mp-row"><div class="mp-row__t"><b>' + esc(d.name) + '</b>' + (d.summary ? '<p>' + esc(d.summary) + '</p>' : '') + '<span class="mp-when">' + esc(d.start ? U.fmtRange(d.start, d.end) : 'No date given') + (d.locationName ? ', ' + esc(d.locationName) : '') + '</span></div>' +
          '<div class="mp-row__a">' + st + (s.status === 'pending' ? '<button type="button" class="dk-btn dk-btn--sm dk-btn--quiet" data-unsub="' + esc(s.id) + '">Withdraw</button>' : '') + '</div></li>';
      }).join('') + '</ul>' : '<div class="dk-card__body"><p class="mp-muted">Hosting a trunk show, a tasting or a sidewalk sale? Submit it and the association will add it to the community calendar.</p></div>') + '</section>';
    return html;
  }
  function eventSheet() {
    var mod = moderated('events');
    var sh = Desk.sheet({
      title: 'Submit an event',
      body: '<form class="mp-stack" id="ev-form" novalidate>' +
        '<p class="mp-muted">' + (mod ? 'The association reviews each event before it goes on the community calendar.' : 'Your event goes to the association for the community calendar.') + '</p>' +
        '<div class="dk-field"><label for="ev-name">Event name</label><input class="dk-input" id="ev-name" name="name" maxlength="90"><span class="dk-err" data-err="name" hidden></span></div>' +
        '<div class="dk-field"><label for="ev-sum">What is happening?</label><textarea class="dk-textarea" id="ev-sum" name="summary" rows="4" maxlength="500"></textarea><span class="dk-err" data-err="summary" hidden></span></div>' +
        '<div class="dk-grid"><div class="dk-field"><label for="ev-start">Starts</label><input class="dk-input" id="ev-start" name="start" type="datetime-local"><span class="dk-err" data-err="start" hidden></span></div>' +
        '<div class="dk-field"><label for="ev-end">Ends</label><input class="dk-input" id="ev-end" name="end" type="datetime-local"><span class="dk-err" data-err="end" hidden></span></div></div>' +
        '<div class="dk-grid"><div class="dk-field"><label for="ev-loc">Where</label><input class="dk-input" id="ev-loc" name="locationName"></div>' +
        '<div class="dk-field"><label for="ev-cat">Kind of event</label><select class="dk-select" id="ev-cat" name="category"><option value="promotion">Shop promotion or sale</option><option value="market">Pop-up market</option><option value="community">Community event</option></select></div>' +
        '<div class="dk-field dk-span"><label for="ev-addr">Address</label><input class="dk-input" id="ev-addr" name="address"></div>' +
        '<div class="dk-field"><label for="ev-cn">Your name</label><input class="dk-input" id="ev-cn" name="contactName" autocomplete="name" placeholder="For example: Marian Ashby"><span class="dk-err" data-err="contactName" hidden></span></div>' +
        '<div class="dk-field"><label for="ev-ce">Your email</label><input class="dk-input" id="ev-ce" name="contactEmail" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com"><span class="dk-err" data-err="contactEmail" hidden></span></div></div>' +
        '</form>',
      footer: '<button type="button" class="dk-btn" data-close>Cancel</button><button type="button" class="dk-btn dk-btn--publish" data-send>Submit event</button>'
    });
    var form = sh.body.querySelector('form');
    Desk.fill(form, { locationName: biz.name, address: biz.address || '', category: 'promotion' });
    function send() {
      var v = Desk.read(form), errs = {};
      if (!v.name) errs.name = 'Give the event a name.';
      if (!v.summary) errs.summary = 'Add a sentence or two about it.';
      if (!v.start) errs.start = 'Choose the day and time it starts.';
      if (v.start && v.end && v.end < v.start) errs.end = 'The end is before the start.';
      if (!v.contactName) errs.contactName = 'Tell us who to contact.';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.contactEmail)) errs.contactEmail = 'Enter an email address the association can reply to.';
      form.querySelectorAll('[data-err]').forEach(function (n) {
        var m = errs[n.dataset.err]; n.hidden = !m; n.textContent = m || '';
        var input = form.querySelector('[name=' + n.dataset.err + ']');
        if (m) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      });
      var first = Object.keys(errs)[0];
      if (first) { form.querySelector('[name=' + first + ']').focus(); return; }
      CH.log(actor(), 'Event submitted', v.name, true);
      CH.save('eventSubmissions', { id: U.uid('sub'), submitted: U.nowISO(), status: 'pending', bizId: biz.id, source: 'Merchant portal', data: v }, { actor: actor(), action: false });
      sh.close();
      Desk.toast('Event submitted: ' + v.name);
    }
    sh.foot.addEventListener('click', function (e) { if (e.target.closest('[data-send]')) send(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); send(); });
  }
  function viewEvents() {
    view.innerHTML = head('Events', 'Sign up for association events and put your own on the community calendar.',
      '<button type="button" class="dk-btn dk-btn--primary" data-new>' + Desk.icon('plus') + 'Submit an event</button>') + region('eventsBody', eventsBody);
    view.onclick = function (e) {
      if (route !== 'events') return;
      if (e.target.closest('[data-new]')) return eventSheet();
      var j = e.target.closest('[data-join]'), l = e.target.closest('[data-leave]'), u = e.target.closest('[data-unsub]');
      if (j || l) {
        var ev = U.clone(CH.find('events', (j || l).dataset.join || (j || l).dataset.leave));
        if (!ev) return;
        ev.workspace = ev.workspace || {}; ev.workspace.participants = ev.workspace.participants || [];
        ev.workspace.participants = ev.workspace.participants.filter(function (p) { return p.bizId !== biz.id; });
        if (j) ev.workspace.participants.push({ bizId: biz.id, status: 'confirmed', note: 'Signed up in the merchant portal' });
        CH.save('events', ev, { actor: actor(), action: j ? 'Signed up for an event' : 'Withdrew from an event' });
        Desk.toast(j ? 'You are signed up for ' + ev.name : 'You are no longer signed up for ' + ev.name);
      } else if (u) {
        Desk.confirm({ title: 'Withdraw this event?', body: 'The association will no longer see it.', confirmLabel: 'Withdraw event' }).then(function (y) {
          if (!y) return;
          CH.remove('eventSubmissions', u.dataset.unsub, { actor: actor(), action: 'Withdrew an event submission' });
          Desk.toast('Event withdrawn');
        });
      }
    };
  }

  /* ------------------------------------------------------------------ Announcements */
  function annBody() {
    var list = notices(), read = readIds();
    if (!list.length) return '<section class="dk-card"><div class="dk-empty"><b>No announcements yet</b><span>News from the association board will appear here.</span></div></section>';
    return list.map(function (a) {
      var un = read.indexOf(a.id) === -1;
      return '<article class="dk-card mp-ann' + (un ? ' is-unread' : '') + '"><div class="mp-ann__meta">' + (un ? Desk.badge('New', 'gold') : '') + (a.pinned ? Desk.badge('Pinned', 'blue') : '') + (a.sample ? Desk.demo('Sample') : '') + '<span>' + esc(dayOf(a.date)) + '</span></div>' +
        '<h2>' + esc(a.title) + '</h2><p>' + esc(a.body) + '</p>' + (un ? '<div><button type="button" class="dk-btn dk-btn--sm" data-read="' + esc(a.id) + '">' + Desk.icon('check') + 'Mark as read</button></div>' : '') + '</article>';
    }).join('');
  }
  function viewAnnouncements() {
    view.innerHTML = head('Announcements', 'News and reminders from the Merchants Association.',
      '<button type="button" class="dk-btn" data-readall' + (unreadCount() ? '' : ' hidden') + '>Mark all as read</button>') + '<div class="mp-stack" data-region="annBody">' + annBody() + '</div>';
    regions.annBody = annBody;
    view.onclick = function (e) {
      if (route !== 'announcements') return;
      var one = e.target.closest('[data-read]'), all = e.target.closest('[data-readall]');
      if (!one && !all) return;
      markRead(one ? [one.dataset.read] : notices().map(function (a) { return a.id; }));
      soft();
      view.querySelector('[data-readall]').hidden = !unreadCount();
      if (all) Desk.toast('All announcements marked as read');
    };
  }

  /* ------------------------------------------------------------------ Documents */
  function docsBody() {
    var docs = CH.list('documents').filter(function (d) { return d.audience === 'merchants'; });
    if (!docs.length) return '<section class="dk-card"><div class="dk-empty"><b>No documents yet</b><span>Forms and guides the association shares with merchants will appear here.</span></div></section>';
    var folders = {};
    docs.forEach(function (d) { (folders[d.folder || 'General'] = folders[d.folder || 'General'] || []).push(d); });
    return Object.keys(folders).sort().map(function (f) {
      return '<section class="dk-card"><div class="dk-card__head"><h2>' + esc(f) + '</h2></div><ul class="mp-rows">' + folders[f].map(function (d) {
        var size = d.kb >= 1024 ? (d.kb / 1024).toFixed(1) + ' MB' : d.kb + ' KB';
        return '<li class="mp-row"><div class="mp-row__t"><b>' + esc(d.name) + '</b><span class="mp-when">' + esc(d.kind) + ', ' + esc(size) + ', updated ' + esc(U.fmtDate(d.updated, 'short')) + '</span></div>' +
          '<div class="mp-row__a"><button type="button" class="dk-btn dk-btn--sm" data-doc="' + esc(d.id) + '">' + Desk.icon('download') + 'Download</button></div></li>';
      }).join('') + '</ul></section>';
    }).join('');
  }
  function viewDocuments() {
    var anySample = CH.list('documents').some(function (d) { return d.audience === 'merchants' && d.sample; });
    view.innerHTML = head('Documents', 'Forms, guides and artwork the association shares with merchants.') +
      (anySample ? '<div class="dk-demo-note"><span><strong>Sample documents.</strong> These stand in for the association\'s real files. Download saves a short text file so you can see how it works.</span></div>' : '') +
      region('docsBody', docsBody);
    view.onclick = function (e) {
      if (route !== 'documents') return;
      var b = e.target.closest('[data-doc]'); if (!b) return;
      var d = CH.find('documents', b.dataset.doc); if (!d) return;
      var name = U.slug(d.name) + '.txt';
      U.download(name, d.name + '\r\n\r\nThis is a sample document for the Cahaba Heights website demonstration.\r\nIn the live portal this button downloads the real ' + d.kind + ' file that the association uploaded.\r\n\r\nFolder: ' + (d.folder || 'General') + '\r\nLast updated: ' + U.fmtDate(d.updated) + '\r\n');
      Desk.toast('Downloaded ' + name);
    };
  }

  /* ------------------------------------------------------------------ Membership */
  function memberBody() {
    var m = biz.membership || { status: 'none' };
    var tiers = settings().membershipTiers || [];
    var tier = tiers.filter(function (t) { return t.id === m.tier; })[0];
    var isMember = m.status === 'active' || m.status === 'renewal';
    var pays = CH.list('payments').filter(function (p) { return p.bizId === biz.id || String(p.payer || '').toLowerCase() === biz.name.toLowerCase(); });
    var asked = CH.list('messages').filter(function (x) { return x.topic === 'Membership' && x.bizId === biz.id; })[0];
    var html = '';
    if (m.sample || tiers.some(function (t) { return t.sample; })) html += '<div class="dk-demo-note"><span><strong>Demonstration data.</strong> Membership status, renewal dates and dues amounts here are sample figures, not real association records.</span></div>';
    if (isMember) {
      html += '<section class="dk-card"><div class="mp-biz">' + avatar(biz, 'mp-ava--lg') + '<div class="mp-biz__t"><h2>' + esc(tier ? tier.name : 'Association member') + '</h2><div class="mp-tags">' + Desk.statusBadge(m.status) + '</div>' +
        (m.status === 'renewal' ? '<p class="mp-muted">Your renewal is coming up. Pay online or bring a check to the next meeting.</p>' : '<p class="mp-muted">Thank you for being part of the association.</p>') + '</div></div>' +
        '<div class="mp-facts"><div class="mp-fact"><small>Member since</small><b>' + esc(m.since || 'Not recorded') + '</b></div><div class="mp-fact"><small>Renews</small><b>' + esc(m.renews ? U.fmtDate(m.renews) : 'Not set') + '</b></div>' +
        '<div class="mp-fact"><small>Annual dues</small><b>' + (tier ? esc(U.money(tier.price)) : 'Set by the association') + '</b></div></div>' +
        '<div class="mp-biz__foot"><button type="button" class="dk-btn dk-btn--primary" data-pay>' + Desk.icon('card') + 'Pay dues online</button>' + Desk.demo('Stripe, simulated') + '</div></section>';
      if (tier && tier.perks && tier.perks.length) html += '<section class="dk-card"><div class="dk-card__head"><h2>What your membership includes</h2></div><div class="dk-card__body"><ul class="mp-perks">' + tier.perks.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div></section>';
    } else {
      html += asked ? note('wait', 'clock', '<div><strong>Request sent.</strong> You asked to join on ' + esc(localDay(asked.received)) + '. Someone from the association will be in touch.</div>')
        : note('info', 'heart', '<div><strong>' + (m.status === 'invited' ? 'You are invited to join.' : 'Your business is not a member yet.') + '</strong> Members plan events together, share the cost of promoting the neighborhood and get an enhanced listing. Choose a level below to ask to join.</div>');
      html += '<div class="mp-tiers">' + tiers.map(function (t) {
        return '<section class="dk-card mp-tier"><h3>' + esc(t.name) + '</h3><div class="mp-tier__p">' + esc(U.money(t.price)) + ' <small>a ' + esc(t.per || 'year') + '</small>' + (t.sample ? ' ' + Desk.demo('Sample amount') : '') + '</div>' +
          '<ul class="mp-perks">' + (t.perks || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
          '<button type="button" class="dk-btn' + (asked ? '' : ' dk-btn--primary') + '" data-ask="' + esc(t.id) + '"' + (asked ? ' disabled' : '') + '>' + (asked ? 'Request sent' : 'Ask to join') + '</button></section>';
      }).join('') + '</div>';
    }
    html += '<section class="dk-card"><div class="dk-card__head"><h2>Payment history</h2></div>' + (pays.length ? '<ul class="mp-rows">' + pays.map(function (p) {
      return '<li class="mp-row"><div class="mp-row__t"><b>' + esc(U.money(p.amount)) + ', ' + esc(p.purpose === 'dues' ? 'membership dues' : p.purpose) + '</b><span class="mp-when">' + esc(U.fmtDate(p.date, 'short')) + '</span></div><div class="mp-row__a">' + Desk.demo(p.status || 'Demo, not charged') + '</div></li>';
    }).join('') + '</ul>' : '<div class="dk-card__body"><p class="mp-muted">No payments on file for this business.</p></div>') + '</section>';
    return html;
  }
  function viewMembership() {
    view.innerHTML = head('Membership', 'Your standing with the Cahaba Heights Merchants Association.') + region('memberBody', memberBody);
    view.onclick = function (e) {
      if (route !== 'membership') return;
      var ask = e.target.closest('[data-ask]');
      if (ask) {
        var t = (settings().membershipTiers || []).filter(function (x) { return x.id === ask.dataset.ask; })[0];
        if (!t) return;
        Desk.confirm({ title: 'Ask to join as a ' + t.name.toLowerCase() + '?', body: 'The association gets a note with your business name and will follow up with you. Nothing is charged.', confirmLabel: 'Ask to join' }).then(function (y) {
          if (!y) return;
          CH.log(actor(), 'Asked to join the association', t.name, true);
          CH.save('messages', { id: U.uid('msg'), received: U.nowISO(), status: 'new', name: biz.name, email: '', topic: 'Membership', bizId: biz.id, message: biz.name + ' asked to join as ' + t.name + ' from the merchant portal.' }, { actor: actor(), action: false });
          Desk.toast('Asked to join as ' + t.name);
        });
      }
      if (e.target.closest('[data-pay]')) {
        var m = biz.membership || {}, tier = (settings().membershipTiers || []).filter(function (x) { return x.id === m.tier; })[0];
        Desk.confirm({
          title: 'Online payment is simulated here',
          body: 'On the live site this button opens a secure Stripe checkout for your ' + (tier ? U.money(tier.price) + ' ' : '') + 'dues. This demonstration never asks for a card and nothing is charged. Record a sample payment to see how it appears?',
          confirmLabel: 'Record a sample payment', cancelLabel: 'Close'
        }).then(function (y) {
          if (!y) return;
          CH.save('payments', { id: U.uid('pay'), sample: true, date: U.todayISO(), payer: biz.name, bizId: biz.id, purpose: 'dues', amount: tier ? tier.price : 0, status: 'Demo, not charged' }, { actor: actor(), action: 'Recorded a sample dues payment' });
          Desk.toast('Sample payment recorded. Nothing was charged.');
        });
      }
    };
  }

  var VIEWS = { home: viewHome, listing: viewListing, promotions: viewPromotions, photos: viewPhotos, events: viewEvents, announcements: viewAnnouncements, documents: viewDocuments, membership: viewMembership };

  /* ------------------------------------------------------------------ start */
  window.addEventListener('hashchange', function () {
    if (guardSkip) { guardSkip = false; return; }
    if (!biz) return;
    if (dirty && location.hash !== lastHash) {
      var target = location.hash;
      guardSkip = true; location.hash = lastHash;
      Desk.confirm({ title: 'Leave without sending your changes?', body: 'What you typed on this page has not been sent yet.', confirmLabel: 'Leave this page', cancelLabel: 'Keep editing' }).then(function (y) {
        if (y) { dirty = false; location.hash = target; }
      });
      return;
    }
    if (view) view.onclick = null;
    render(true);
    if (view) view.focus({ preventScroll: true });
  });
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  CH.ready.then(function () {
    CH.on(function () {
      if (!CH.session.get('merchant') || !biz) return;
      if (!CH.find('businesses', biz.id)) { dirty = false; return render(true); }
      if (dirty) soft(); else render(false);
    });
    render(true);
  });
})();
