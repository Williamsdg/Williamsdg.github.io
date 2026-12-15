/* Heights Desk: analytics, activity history, people and permissions, settings. */
(function () {
  'use strict';
  var CH = window.CH, U = CH.util, esc = U.esc, Desk = window.Desk, A = window.Admin, f = A.f;
  var NS = 'http://www.w3.org/2000/svg';
  var HUE = '#2C6145';                      /* one series, one hue: the kit green on a white card */

  /* ---------- line chart with crosshair + tooltip (single series, one axis) ---------- */
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v || 1))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
  function lineChart(box, days, key, label) {
    var W = Math.max(300, Math.round(box.clientWidth || 760)), H = W < 520 ? 220 : 270, m = { l: 46, r: 14, t: 14, b: 30 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    var max = niceMax(Math.max.apply(null, days.map(function (d) { return d[key]; }))), n = days.length;
    var x = function (i) { return m.l + (n === 1 ? iw / 2 : i / (n - 1) * iw); }, y = function (v) { return m.t + ih - v / max * ih; };
    var pts = days.map(function (d, i) { return x(i).toFixed(1) + ',' + y(d[key]).toFixed(1); });
    var grid = '', ticks = 4;
    for (var t = 0; t <= ticks; t++) { var v = max / ticks * t, yy = y(v).toFixed(1); grid += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + yy + '" y2="' + yy + '" stroke="#E7E4D9" stroke-width="1"/><text x="' + (m.l - 8) + '" y="' + (+yy + 4) + '" text-anchor="end">' + Math.round(v).toLocaleString('en-US') + '</text>'; }
    var xl = ''; days.forEach(function (d, i) { if (i % 7 === 1 || n < 10) xl += '<text x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + (i === n - 1 ? 'end' : 'middle') + '">' + esc(U.fmtDate(d.date, 'md')) + '</text>'; });
    var last = days[n - 1];
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label + ' each day for the last ' + n + ' days. Use the left and right arrow keys to read each day.') + '" tabindex="0">' + grid + xl +
      '<path d="M' + x(0).toFixed(1) + ',' + (m.t + ih) + ' L' + pts.join(' L') + ' L' + x(n - 1).toFixed(1) + ',' + (m.t + ih) + ' Z" fill="' + HUE + '" fill-opacity=".1"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + HUE + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="' + x(n - 1).toFixed(1) + '" cy="' + y(last[key]).toFixed(1) + '" r="4.5" fill="' + HUE + '" stroke="#fff" stroke-width="2"/>' +
      '<line data-cross y1="' + m.t + '" y2="' + (m.t + ih) + '" stroke="#8D968F" stroke-width="1" visibility="hidden"/><circle data-dot r="5" fill="' + HUE + '" stroke="#fff" stroke-width="2" visibility="hidden"/>' +
      '<rect data-hit x="' + m.l + '" y="' + m.t + '" width="' + iw + '" height="' + ih + '" fill="transparent"/></svg><div class="ad-tip" hidden></div>';
    var svg = box.querySelector('svg'), tip = box.querySelector('.ad-tip'), cross = svg.querySelector('[data-cross]'), dot = svg.querySelector('[data-dot]'), cur = -1;
    function show(i) {
      i = Math.max(0, Math.min(n - 1, i)); cur = i;
      var d = days[i], px = x(i), py = y(d[key]);
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('visibility', 'visible');
      dot.setAttribute('cx', px); dot.setAttribute('cy', py); dot.setAttribute('visibility', 'visible');
      var r = svg.getBoundingClientRect(), k = r.width / W;
      tip.hidden = false; tip.textContent = '';
      var b = document.createElement('b'); b.textContent = d[key].toLocaleString('en-US') + ' ' + label.toLowerCase();
      tip.appendChild(b); tip.appendChild(document.createTextNode(U.fmtDate(d.date, 'long')));
      var left = Math.max(tip.offsetWidth / 2 + 4, Math.min(r.width - tip.offsetWidth / 2 - 4, px * k));
      tip.style.left = left + 'px'; tip.style.top = (py * k) + 'px';
    }
    function hide() { cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); tip.hidden = true; cur = -1; }
    svg.addEventListener('pointermove', function (e) { var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W; show(Math.round((px - m.l) / iw * (n - 1))); });
    svg.addEventListener('pointerleave', hide);
    svg.addEventListener('blur', hide);
    svg.addEventListener('focus', function () { if (cur < 0) show(n - 1); });
    svg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); show((cur < 0 ? n : cur) - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); show((cur < 0 ? -1 : cur) + 1); } if (e.key === 'Escape') hide(); });
  }
  function bars(rows, fmt, max) {
    max = max || Math.max.apply(null, rows.map(function (r) { return r.v; })) || 1;
    return '<div class="ad-bars">' + rows.map(function (r) { return '<div class="ad-bar" tabindex="0" title="' + esc(r.label + ': ' + fmt(r.v)) + '"><span>' + esc(r.label) + '</span><span class="ad-bar__track"><span class="ad-bar__fill" style="width:' + Math.max(1, r.v / max * 100).toFixed(1) + '%"></span></span><b>' + esc(fmt(r.v)) + '</b></div>'; }).join('') + '</div>';
  }

  A.views.analytics = {
    leave: function () { if (this._ro) { this._ro.disconnect(); this._ro = null; } },
    render: function (root) {
      var t = CH.db().traffic || { days: [], topPages: [], sources: [], listingClicks: {} };
      var st = A.state.an = A.state.an || { metric: 'visits', table: false };
      var days = t.days || [], sum = function (k) { return days.reduce(function (s, d) { return s + d[k]; }, 0); };
      var visits = sum('visits'), views = sum('views');
      var busiest = days.slice().sort(function (a, b) { return b.visits - a.visits; })[0];
      var lc = t.listingClicks || {}, label = st.metric === 'visits' ? 'Visits' : 'Page views';
      root.innerHTML = A.head('Analytics', 'How many people use the website and what they look at.', A.btn('Export spreadsheet', 'csv', { icon: 'download' })) +
        '<div class="dk-demo-note"><span><strong>Sample numbers.</strong> Everything on this page is made up to show what the report looks like. Real figures start the day the website goes live.</span></div>' +
        '<div class="ad-tiles"><div class="ad-tile"><b>' + visits.toLocaleString('en-US') + '</b><span>Visits, last 30 days</span></div><div class="ad-tile"><b>' + views.toLocaleString('en-US') + '</b><span>Pages viewed, last 30 days</span></div><div class="ad-tile"><b>' + (days.length ? Math.round(visits / days.length).toLocaleString('en-US') : 0) + '</b><span>Visits on an average day</span></div><div class="ad-tile"><b>' + (busiest ? esc(U.fmtDate(busiest.date, 'md')) : '') + '</b><span>Busiest day' + (busiest ? ', ' + busiest.visits.toLocaleString('en-US') + ' visits' : '') + '</span></div></div>' +
        '<section class="dk-card"><div class="dk-card__head"><h2>' + label + ' each day</h2><div class="dk-btnrow"><div class="ad-seg" role="group" aria-label="What to chart"><button type="button" data-act="metric" data-id="visits" aria-pressed="' + (st.metric === 'visits') + '">Visits</button><button type="button" data-act="metric" data-id="views" aria-pressed="' + (st.metric === 'views') + '">Page views</button></div>' + A.btn(st.table ? 'Show the chart' : 'Show as a table', 'table', { cls: 'dk-btn--sm' }) + '</div></div><div class="dk-card__body' + (st.table ? ' dk-card__body--flush' : '') + '">' +
          (st.table ? A.table([{ label: 'Day', get: function (d) { return esc(U.fmtDate(d.date, 'long')); } }, { label: 'Visits', cls: 'dk-num', get: function (d) { return d.visits.toLocaleString('en-US'); } }, { label: 'Page views', cls: 'dk-num', get: function (d) { return d.views.toLocaleString('en-US'); } }], days.slice().reverse().map(function (d) { return Object.assign({ id: d.date }, d); })) : '<div class="ad-chart" data-chart></div>') +
        '</div></section>' +
        '<div class="ad-cols ad-cols--even">' +
          '<section class="dk-card"><div class="dk-card__head"><h2>Most viewed pages</h2></div><div class="dk-card__body">' + bars((t.topPages || []).map(function (p) { return { label: p.path, v: p.views }; }), function (v) { return v.toLocaleString('en-US'); }) + '</div></section>' +
          '<section class="dk-card"><div class="dk-card__head"><h2>How visitors found the website</h2></div><div class="dk-card__body">' + bars((t.sources || []).map(function (s) { return { label: s.name, v: s.share }; }), function (v) { return v + '%'; }, 100) + '</div></section>' +
        '</div>' +
        '<section class="dk-card"><div class="dk-card__head"><h2>What visitors did on business listings</h2></div><div class="dk-card__body"><div class="ad-tiles"><div class="ad-tile"><b>' + (lc.websites || 0).toLocaleString('en-US') + '</b><span>Clicked through to a business website</span></div><div class="ad-tile"><b>' + (lc.directions || 0).toLocaleString('en-US') + '</b><span>Asked for directions</span></div><div class="ad-tile"><b>' + (lc.calls || 0).toLocaleString('en-US') + '</b><span>Tapped to call</span></div></div></div></section>';
      var chart = root.querySelector('[data-chart]');
      if (chart && days.length) {
        lineChart(chart, days, st.metric, label);
        if (this._ro) this._ro.disconnect();
        if (window.ResizeObserver) {
          var lastW = chart.clientWidth, tm;
          this._ro = new ResizeObserver(function () { if (Math.abs(chart.clientWidth - lastW) < 8) return; lastW = chart.clientWidth; clearTimeout(tm); tm = setTimeout(function () { if (chart.isConnected) lineChart(chart, days, st.metric, label); }, 80); });
          this._ro.observe(chart);
        }
      }
      A.acts(root, {
        metric: function (id) { st.metric = id; A.render(true); },
        table: function () { st.table = !st.table; A.render(true); },
        csv: function () { A.exportCSV('cahaba-heights-website-visits-sample.csv', days, [{ key: 'date', label: 'Day' }, { key: 'visits', label: 'Visits' }, { key: 'views', label: 'Page views' }]); }
      });
    }
  };

  /* ====================================================================
   * Activity history
   * ==================================================================== */
  A.views.activity = {
    render: function (root) {
      var st = A.state.act = A.state.act || { actor: '', q: '', n: 60 };
      var all = CH.list('activity'), actors = {};
      all.forEach(function (a) { actors[a.actor] = true; });
      root.innerHTML = A.head('Activity history', 'Every change made through the dashboard, the merchant portal and the public forms.', A.btn('Export spreadsheet', 'csv', { icon: 'download' })) +
        '<div class="dk-toolbar"><input class="dk-input dk-grow" type="search" placeholder="Search what changed" aria-label="Search activity" value="' + esc(st.q) + '" data-f="q"><select class="dk-select" aria-label="Who" data-f="actor"><option value="">Everyone</option>' + Object.keys(actors).sort().map(function (a) { return '<option' + (st.actor === a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select></div>' +
        '<p class="ad-count" data-count></p><section class="dk-card"><div class="dk-card__body dk-card__body--flush" data-list></div></section><div data-more></div>';
      function rows() { var q = st.q.toLowerCase(); return all.filter(function (a) { return (!st.actor || a.actor === st.actor) && (!q || (a.action + ' ' + a.target + ' ' + a.actor).toLowerCase().indexOf(q) !== -1); }); }
      function draw() {
        var list = rows();
        root.querySelector('[data-count]').textContent = list.length + ' entr' + (list.length === 1 ? 'y' : 'ies');
        root.querySelector('[data-list]').innerHTML = A.table([
          { label: 'When', get: function (a) { return '<span title="' + esc(new Date(a.at).toLocaleString()) + '">' + esc(A.ago(a.at)) + '</span>'; } },
          { label: 'Who', get: function (a) { return '<b style="font-weight:600">' + esc(a.actor) + '</b>'; } },
          { label: 'What', get: function (a) { return esc(a.action); } }, { label: 'Item', get: function (a) { return esc(a.target || ''); } }
        ], list.slice(0, st.n), '<b>Nothing matches</b>');
        root.querySelector('[data-more]').innerHTML = list.length > st.n ? A.btn('Show more', 'more') : '';
      }
      draw();
      root.querySelectorAll('[data-f]').forEach(function (el) { el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', function () { st[el.getAttribute('data-f')] = el.value; draw(); }); });
      A.acts(root, {
        more: function () { st.n += 60; draw(); },
        csv: function () { A.exportCSV('cahaba-heights-activity.csv', rows(), [{ key: 'at', label: 'When' }, { key: 'actor', label: 'Who' }, { key: 'action', label: 'What' }, { key: 'target', label: 'Item' }]); }
      });
    }
  };

  /* ====================================================================
   * People and permissions
   * ==================================================================== */
  A.views.people = {
    render: function (root) {
      var users = CH.list('users'), roles = (CH.db().roles || []), staff = roles.filter(function (r) { return r.id !== 'merchant'; }), me = A.session().userId;
      var yes = '<span class="ad-yes" role="img" aria-label="Yes" title="Yes">' + Desk.icon('check') + '</span>', no = '<span class="ad-no" role="img" aria-label="No" title="No">&ndash;</span>';
      var areas = []; A.NAV.forEach(function (g) { g.items.forEach(function (i) { areas.push(i); }); });
      root.innerHTML = A.head('People and permissions', 'Who can sign in to Heights Desk and what each role can do.', A.btn('Invite a person', 'invite', { icon: 'plus', cls: 'dk-btn--primary' })) +
        '<div class="dk-demo-note"><span><strong>Sample people.</strong> In production each person signs in with their own email and password, and these roles are enforced by the server, not just hidden in the menu.</span></div>' +
        '<section class="dk-card"><div class="dk-card__body dk-card__body--flush">' + A.table([
          { label: 'Person', bare: true, get: function (u) { return '<b style="font-weight:600">' + esc(u.name) + '</b>' + (u.id === me ? ' ' + Desk.badge('You', 'green') : '') + A.sampleTag(u) + '<span class="dk-sub">' + esc(u.email) + '</span>'; } },
          { label: 'Role', get: function (u) { return '<select class="dk-select" style="min-width:170px" data-role="' + esc(u.id) + '" aria-label="Role for ' + esc(u.name) + '"' + (u.id === me ? ' disabled title="You cannot change your own role"' : '') + '>' + staff.map(function (r) { return '<option value="' + r.id + '"' + (u.role === r.id ? ' selected' : '') + '>' + esc(r.name) + '</option>'; }).join('') + '</select>'; } },
          { label: 'Status', get: function (u) { return Desk.statusBadge(u.status === 'invited' ? 'invited' : 'active'); } },
          { label: 'Last active', get: function (u) { return u.lastActive ? esc(A.ago(u.lastActive)) : '<span class="dk-sub">Not yet</span>'; } },
          { label: '', cls: 'dk-actions', get: function (u) { return u.id === me ? '' : A.btn('Remove', 'rm', { id: u.id, cls: 'dk-btn--sm dk-btn--quiet' }); } }
        ], users.filter(function (u) { return u.role !== 'merchant'; })) + '</div></section>' +
        '<section class="dk-card"><div class="dk-card__head"><h2>What each role can do</h2></div><div class="dk-card__body dk-card__body--flush"><div class="dk-tablewrap"><table class="dk-table ad-matrix"><thead><tr><th>Area</th>' + staff.map(function (r) { return '<th>' + esc(r.name) + '</th>'; }).join('') + '<th>Merchant</th></tr></thead><tbody>' +
          areas.map(function (i) { return '<tr><td>' + esc(i.label) + '</td>' + staff.map(function (r) { return '<td>' + (i.roles.indexOf(r.id) !== -1 ? yes : no) + '</td>'; }).join('') + '<td>' + no + '</td></tr>'; }).join('') +
          '<tr><td>Publish to the website</td>' + staff.map(function (r) { return '<td>' + (r.id === 'admin' || r.id === 'editor' ? yes : r.id === 'events' ? 'Events only' : no) + '</td>'; }).join('') + '<td>' + no + '</td></tr>' +
          '<tr><td>Their own listing, promotions and photographs</td>' + staff.map(function () { return '<td>' + no + '</td>'; }).join('') + '<td>Waits for approval</td></tr>' +
        '</tbody></table></div></div></section>' +
        '<section class="dk-card"><div class="dk-card__body dk-card__body--flush"><ul class="ad-list">' + roles.map(function (r) { return '<li><div><b style="font-weight:600">' + esc(r.name) + '</b><span class="dk-sub">' + esc(r.can) + '</span></div></li>'; }).join('') + '</ul></div></section>';
      root.addEventListener('change', function (e) {
        var id = e.target.getAttribute('data-role'); if (!id) return;
        var u = CH.find('users', id); if (!u) return;
        u.role = e.target.value; CH.save('users', u, { actor: A.actor(), action: 'Changed a role to ' + A.roleName(u.role) }); Desk.toast(u.name + ' is now ' + A.roleName(u.role));
      });
      A.acts(root, {
        invite: function () {
          var s = A.sheet({ title: 'Invite a person', body: '<div class="dk-grid">' + f.text('name', 'Name', '', { required: true }) + f.text('email', 'Email', '', { type: 'email', required: true }) + f.select('role', 'Role', staff.map(function (r) { return [r.id, r.name]; }), 'editor', { span: true }) + '</div><div class="dk-demo-note"><span><strong>No email leaves this demonstration.</strong> In production the person gets an invitation link and sets their own password.</span></div>',
            footer: '<button type="button" class="dk-btn" data-close>Cancel</button><button type="button" class="dk-btn dk-btn--primary" data-save>Invite</button>' });
          s.foot.querySelector('[data-save]').addEventListener('click', function () {
            var v = Desk.read(s.body);
            if (!v.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return Desk.toast('Add a name and a full email address.', { bad: true });
            CH.save('users', { id: U.uid('usr'), name: v.name, email: v.email, role: v.role, status: 'invited', lastActive: null }, { actor: A.actor(), action: 'Invited a person as ' + A.roleName(v.role), append: true }); s.close(); Desk.toast('Invited ' + v.name);
          });
        },
        rm: function (id) { var u = CH.find('users', id); Desk.confirm({ title: 'Remove ' + (u ? u.name : 'this person') + '?', body: 'They will no longer be able to sign in.', confirmLabel: 'Remove', danger: true }).then(function (y) { if (y) { CH.remove('users', id, { actor: A.actor(), action: 'Removed a person' }); Desk.toast('Removed'); } }); }
      });
    }
  };

  /* ====================================================================
   * Settings
   * ==================================================================== */
  A.views.settings = {
    render: function (root) {
      var s = CH.db().settings || {}, seo = s.seo || {}, soc = s.social || {}, mod = s.moderation || {}, stripe = s.stripe || {};
      var off = Desk.badge('Not connected in this demonstration');
      root.innerHTML = A.head('Settings', 'Details used across the website, approval rules and connected services.') +
        '<form class="ad-stack" data-form>' +
          '<section class="dk-card"><div class="dk-card__head"><h2>Website details</h2></div><div class="dk-card__body"><div class="dk-grid">' + f.text('siteName', 'Website name', s.siteName) + f.text('orgName', 'Organization', s.orgName) + f.text('contactEmail', 'Contact email', s.contactEmail, { type: 'email', hint: 'Contact form messages are sent here in production.' }) + f.text('phone', 'Phone', s.phone, { type: 'tel' }) + f.text('address', 'Address', s.address, { span: true }) + '</div></div></section>' +
          '<section class="dk-card"><div class="dk-card__head"><h2>How the website appears in search results</h2></div><div class="dk-card__body"><div class="dk-grid">' + f.text('seoTitle', 'Title', seo.title, { span: true }) + f.area('seoDescription', 'Description', seo.description, { span: true, rows: 2, hint: 'About 150 characters.' }) + '</div></div></section>' +
          '<section class="dk-card"><div class="dk-card__head"><h2>Social media</h2></div><div class="dk-card__body"><div class="dk-grid">' + f.text('instagram', 'Instagram link', soc.instagram, { type: 'url', placeholder: 'https://instagram.com/' }) + f.text('facebook', 'Facebook link', soc.facebook, { type: 'url', placeholder: 'https://facebook.com/' }) + '</div></div></section>' +
          '<section class="dk-card"><div class="dk-card__head"><h2>What needs approval</h2></div><div class="dk-card__body" style="display:grid;gap:14px">' + f.sw('modEdits', 'Listing changes from merchants wait for approval', mod.merchantEdits !== false) + f.sw('modPromos', 'Promotions from merchants wait for approval', mod.promotions !== false) + f.sw('modEvents', 'Events from merchants and the public form wait for approval', mod.events !== false) + '<span class="dk-hint">With a switch off, those submissions go straight to the website.</span></div></section>' +
          '<div><button type="submit" class="dk-btn dk-btn--primary">Save settings</button></div>' +
        '</form>' +
        '<section class="dk-card"><div class="dk-card__head"><h2>Connected services</h2></div><div class="dk-card__body dk-card__body--flush">' +
          '<div class="ad-integr"><div class="ad-integr__top"><b>Stripe payments</b>' + (stripe.connected ? Desk.demo('Demo mode, nothing is charged') : off) + '</div><p>Optional. With Stripe connected, merchants pay dues online, visitors pay for event registrations and sponsors pay invoices. Card details are entered on Stripe’s own secure page and never pass through this website.</p><div class="dk-btnrow">' + (stripe.connected ? A.btn('Disconnect Stripe', 'stripe-off') : A.btn('Connect Stripe', 'stripe-on', { icon: 'card', cls: 'dk-btn--primary' })) + '</div></div>' +
          '<div class="ad-integr"><div class="ad-integr__top"><b>Email sending</b>' + off + '</div><p>Newsletters, renewal reminders, approval notices and contact form messages go out through an email service set up at launch.</p></div>' +
          '<div class="ad-integr"><div class="ad-integr__top"><b>Website analytics</b>' + off + '</div><p>The Analytics page fills with real visits once a privacy-friendly analytics service is connected at launch.</p></div>' +
        '</div></section>' +
        '<section class="dk-card"><div class="dk-card__head"><h2>Demonstration data</h2></div><div class="dk-card__body" style="display:grid;gap:12px"><p style="color:var(--dk-ink2);max-width:70ch">Everything you add or change here is saved in this browser only. Resetting puts back the starting businesses, events and sample records and removes uploaded pictures.</p><div class="dk-btnrow">' + A.btn('Reset demonstration data', 'reset', { cls: 'dk-btn--danger' }) + '<a class="dk-btn dk-btn--quiet" href="production.html" target="_blank" rel="noopener">' + Desk.icon('external') + 'What changes for production</a></div></div></section>';
      root.querySelector('[data-form]').addEventListener('submit', function (e) {
        e.preventDefault();
        var v = Desk.read(e.target), cur = U.clone(CH.db().settings || {});
        Object.assign(cur, { siteName: v.siteName, orgName: v.orgName, contactEmail: v.contactEmail, phone: v.phone, address: v.address });
        cur.seo = Object.assign({}, cur.seo, { title: v.seoTitle, description: v.seoDescription });
        cur.social = Object.assign({}, cur.social, { instagram: v.instagram, facebook: v.facebook });
        cur.moderation = { merchantEdits: !!v.modEdits, promotions: !!v.modPromos, events: !!v.modEvents };
        CH.patch('settings', cur, { actor: A.actor(), action: 'Updated settings', target: 'Website settings' });
        Desk.toast('Settings saved');
      });
      A.acts(root, {
        'stripe-on': function () {
          Desk.confirm({ title: 'Connect Stripe in demo mode?', body: 'This only shows how the connection looks. No Stripe account is linked, no card details are collected and nothing can be charged.', confirmLabel: 'Connect in demo mode' }).then(function (y) {
            if (!y) return; CH.patch('settings.stripe', { connected: true, mode: 'demo' }, { actor: A.actor(), action: 'Connected Stripe (demonstration)', target: 'Demo mode' }); Desk.toast('Stripe is on in demo mode. Nothing is charged.');
          });
        },
        'stripe-off': function () { CH.patch('settings.stripe', { connected: false, mode: 'demo' }, { actor: A.actor(), action: 'Disconnected Stripe (demonstration)', target: '' }); Desk.toast('Stripe disconnected'); },
        reset: function () {
          Desk.confirm({ title: 'Reset the demonstration data?', body: 'Everything added or changed in this browser is removed, including uploaded pictures. The website goes back to how it started.', confirmLabel: 'Reset demonstration data', danger: true }).then(function (y) {
            if (!y) return; CH.reset().then(function () { Desk.toast('Demonstration data reset'); });
          });
        }
      });
    }
  };
})();
