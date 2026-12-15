/* Heights Desk: membership, sponsorship, newsletter and announcements, documents, inbox. */
(function () {
  'use strict';
  var CH = window.CH, U = CH.util, esc = U.esc, Desk = window.Desk, A = window.Admin, f = A.f;
  var MS = [['none', 'Not a member'], ['invited', 'Invited'], ['active', 'Active'], ['renewal', 'Renewal due'], ['lapsed', 'Lapsed']];
  var tiers = function () { return CH.db().settings.membershipTiers || []; };
  var tier = function (id) { return tiers().filter(function (t) { return t.id === id; })[0]; };
  var levels = function () { return CH.db().settings.sponsorLevels || []; };
  var level = function (id) { return levels().filter(function (l) { return l.id === id; })[0]; };
  var stripeNote = function () {
    var on = (CH.db().settings.stripe || {}).connected;
    return '<div class="dk-demo-note"><span><strong>No payments are taken in this demonstration.</strong> ' + (on ? 'Stripe is switched on in demo mode, so invoices are recorded but nothing is charged.' : 'With Stripe connected, a renewal invoice would email the member a secure payment link and mark the dues paid when they pay.') + '</span></div>';
  };

  /* perks / tier editor shared by membership tiers and sponsor levels */
  function openLevels(o) {
    var list = U.clone(o.list());
    var s = A.sheet({ title: o.title, wide: true, body: '<div data-rows class="ad-rows"></div><div><button type="button" class="dk-btn dk-btn--sm" data-add>' + Desk.icon('plus') + esc(o.addLabel) + '</button></div>' + (o.note ? '<div class="dk-demo-note"><span>' + o.note + '</span></div>' : ''),
      footer: '<button type="button" class="dk-btn" data-close>Cancel</button><button type="button" class="dk-btn dk-btn--primary" data-save>Save</button>' });
    var box = s.body.querySelector('[data-rows]');
    function pull() {
      box.querySelectorAll('[data-i]').forEach(function (row) {
        var it = list[+row.getAttribute('data-i')], v = Desk.read(row);
        it.name = v.name; it[o.amountKey] = +v.amount || 0; if (o.per) it.per = v.per || 'year'; it.perks = A.lines(v.perks);
      });
    }
    function draw() {
      box.innerHTML = list.map(function (it, i) {
        return '<div class="ad-item" data-i="' + i + '"><div class="ad-item__bar"><b>' + esc(it.name || o.itemLabel + ' ' + (i + 1)) + '</b>' + (it.sample ? Desk.demo('Sample amount') : '') + '<button type="button" class="ad-icon" data-rm aria-label="Remove">' + Desk.icon('trash') + '</button></div><div class="dk-grid">' +
          f.text('name', 'Name', it.name) + f.text('amount', o.amountLabel, it[o.amountKey], { type: 'number', attr: 'min="0" step="1"' }) +
          f.area('perks', 'What is included', (it.perks || []).join('\n'), { span: true, rows: 3, hint: 'One per line.' }) + '</div></div>';
      }).join('');
    }
    draw();
    s.body.addEventListener('click', function (e) {
      if (e.target.closest('[data-add]')) { pull(); var n = { id: U.uid('lv'), name: '', perks: [] }; n[o.amountKey] = 0; if (o.per) n.per = 'year'; list.push(n); draw(); }
      var rm = e.target.closest('[data-rm]'); if (rm) { pull(); list.splice(+rm.closest('[data-i]').getAttribute('data-i'), 1); draw(); }
    });
    s.foot.querySelector('[data-save]').addEventListener('click', function () {
      pull(); list = list.filter(function (x) { return x.name; });
      list.forEach(function (x) { if (x.sample) { var before = o.list().filter(function (y) { return y.id === x.id; })[0]; if (!before || before[o.amountKey] !== x[o.amountKey]) delete x.sample; } });
      CH.patch(o.path, list, { actor: A.actor(), action: o.action, target: list.map(function (x) { return x.name; }).join(', ') });
      s.close(); Desk.toast('Saved');
    });
  }

  /* ====================================================================
   * Membership
   * ==================================================================== */
  function openMember(id) {
    var b = U.clone(A.biz(id)); if (!b) return;
    var m = b.membership = b.membership || { status: 'none', tier: '', since: '', renews: '' };
    var s = A.sheet({
      title: 'Membership for ' + b.name,
      body: f.sw('member', 'Merchants Association member', !!b.member) + '<span class="dk-hint">Members show the association mark on their public listing.</span>' +
        f.check('eventPartner', 'Takes part in association events', !!b.eventPartner, { hint: 'Shows "Takes part in Heights events" on the public listing.' }) +
        '<div class="dk-grid">' + f.select('status', 'Status', MS, m.status || 'none') + f.select('tier', 'Tier', [['', 'No tier']].concat(tiers().map(function (t) { return [t.id, t.name]; })), m.tier || '') +
        f.text('since', 'Member since', m.since, { placeholder: '2021' }) + f.text('renews', 'Renews on', m.renews, { type: 'date' }) + '</div>' +
        (m.sample && m.status && m.status !== 'none' ? '<div class="dk-demo-note"><span><strong>Sample membership record.</strong> The status and dates are made up for the demonstration.</span></div>' : ''),
      footer: '<button type="button" class="dk-btn" data-close>Cancel</button><button type="button" class="dk-btn dk-btn--primary" data-save>Save membership</button>'
    });
    s.foot.querySelector('[data-save]').addEventListener('click', function () {
      var v = Desk.read(s.body);
      b.member = !!v.member; b.eventPartner = !!v.eventPartner; b.membership = { status: v.status, tier: v.tier, since: v.since, renews: v.renews };
      CH.save('businesses', b, { actor: A.actor(), action: 'Updated a membership' });
      s.close(); Desk.toast('Membership saved');
    });
  }
  A.views.membership = {
    render: function (root) {
      var st = A.state.mem = A.state.mem || { q: '', status: '' };
      var all = CH.list('businesses');
      var n = { active: 0, renewal: 0, invited: 0, none: 0, lapsed: 0 };
      all.forEach(function (b) { var s = (b.membership || {}).status || 'none'; n[s] = (n[s] || 0) + 1; });
      var dues = CH.list('payments').filter(function (p) { return p.purpose === 'dues'; });
      root.innerHTML = A.head('Membership', 'Who belongs to the association, what tier they hold and when they renew.',
        A.btn('Edit tiers and dues', 'tiers', { icon: 'edit' }) + A.btn('Export spreadsheet', 'csv', { icon: 'download' })) +
        '<div class="dk-demo-note"><span><strong>Sample membership records.</strong> Businesses and their member mark are real. Tiers, renewal dates and dues here are made up to show how the tools work.</span></div>' +
        '<div class="ad-tiles"><div class="ad-tile"><b>' + n.active + '</b><span>Active members</span></div><div class="ad-tile"><b>' + n.renewal + '</b><span>Renewals due</span></div><div class="ad-tile"><b>' + n.invited + '</b><span>Invited, not yet joined</span></div><div class="ad-tile"><b>' + (n.none + (n.lapsed || 0)) + '</b><span>Not members</span></div></div>' +
        '<div class="dk-toolbar"><input class="dk-input dk-grow" type="search" placeholder="Search businesses" aria-label="Search businesses" value="' + esc(st.q) + '" data-f="q"><select class="dk-select" aria-label="Membership status" data-f="status"><option value="">Any status</option>' + MS.map(function (o) { return '<option value="' + o[0] + '"' + (st.status === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select><select class="dk-select" aria-label="Takes part in events" data-f="partner"><option value="">Events: everyone</option><option value="yes"' + (st.partner === 'yes' ? ' selected' : '') + '>Takes part in events</option><option value="mark"' + (st.partner === 'mark' ? ' selected' : '') + '>Shows the member mark</option></select></div>' +
        '<section class="dk-card"><div class="dk-card__body dk-card__body--flush" data-list></div></section>' +
        '<div class="ad-cols ad-cols--even">' +
          '<section class="dk-card"><div class="dk-card__head"><h2>Tiers and dues</h2>' + Desk.demo('Sample amounts') + '</div><div class="dk-card__body dk-card__body--flush"><ul class="ad-list">' + tiers().map(function (t) { return '<li><div><b style="font-weight:600">' + esc(t.name) + '</b><span class="dk-sub">' + esc((t.perks || []).slice(0, 2).join('. ')) + '</span></div><b style="font-variant-numeric:tabular-nums">' + esc(U.money(t.price)) + '<small> a ' + esc(t.per || 'year') + '</small></b></li>'; }).join('') + '</ul></div></section>' +
          '<section class="dk-card"><div class="dk-card__head"><h2>Dues invoices</h2>' + Desk.demo('Not charged') + '</div><div class="dk-card__body dk-card__body--flush">' + (dues.length ? '<ul class="ad-list">' + dues.slice(0, 6).map(function (p) { return '<li><div><b style="font-weight:600">' + esc(p.payer) + '</b><span class="dk-sub">' + esc(U.fmtDate(p.date, 'short')) + ', ' + esc(p.status) + '</span></div><b style="font-variant-numeric:tabular-nums">' + esc(U.money(p.amount)) + '</b></li>'; }).join('') + '</ul>' : '<div class="dk-empty"><b>No invoices yet</b></div>') + '</div></section>' +
        '</div>' + stripeNote();
      function rows() {
        var q = st.q.toLowerCase();
        return all.filter(function (b) { var s = (b.membership || {}).status || 'none'; return (!st.status || s === st.status) && (!st.partner || (st.partner === 'yes' ? b.eventPartner : b.member)) && (!q || b.name.toLowerCase().indexOf(q) !== -1); })
          .sort(function (a, b) { return a.name.localeCompare(b.name); });
      }
      function draw() {
        var list = rows(), lim = (st.all || !window.matchMedia('(max-width:760px)').matches) ? list.length : 15;
        root.querySelector('[data-list]').innerHTML = A.table([
          { label: 'Business', bare: true, get: function (b) { return '<button type="button" class="dk-rowlink" data-act="edit" data-id="' + esc(b.id) + '">' + esc(b.name) + '</button><span class="dk-sub">' + esc(CH.category(b.category).name) + '</span>'; } },
          { label: 'Member mark', clsFn: function (b) { return b.member ? '' : 'ad-hide-m'; }, get: function (b) { return b.member ? Desk.badge('Shown on listing', 'green') : '<span class="dk-sub">Not shown</span>'; } },
          { label: 'Events', clsFn: function (b) { return b.eventPartner ? '' : 'ad-hide-m'; }, get: function (b) { return b.eventPartner ? Desk.badge('Takes part', 'blue') + (b.partnerNote ? '<span class="dk-sub">' + esc(b.partnerNote) + '</span>' : '') : '<span class="dk-sub">Not listed</span>'; } },
          { label: 'Status', get: function (b) { return Desk.statusBadge((b.membership || {}).status || 'none'); } },
          { label: 'Tier', clsFn: function (b) { return tier((b.membership || {}).tier) ? '' : 'ad-hide-m'; }, get: function (b) { var t = tier((b.membership || {}).tier); return t ? esc(t.name) : '<span class="dk-sub">None</span>'; } },
          { label: 'Renews', clsFn: function (b) { return (b.membership || {}).renews ? '' : 'ad-hide-m'; }, get: function (b) { var r = (b.membership || {}).renews; return r ? esc(U.fmtDate(r, 'short')) : '<span class="dk-sub">Not set</span>'; } },
          { label: '', cls: 'dk-actions', get: function (b) { var s = (b.membership || {}).status; return (s === 'active' || s === 'renewal' || s === 'lapsed' ? A.btn('Send renewal invoice', 'invoice', { id: b.id, cls: 'dk-btn--sm' }) + ' ' : (s === 'invited' ? A.btn('Send invitation again', 'invite', { id: b.id, cls: 'dk-btn--sm' }) + ' ' : A.btn('Invite to join', 'invite', { id: b.id, cls: 'dk-btn--sm' }) + ' ')) + A.btn('Edit', 'edit', { id: b.id, cls: 'dk-btn--sm dk-btn--quiet' }); } }
        ], list.slice(0, lim), '<b>No businesses match</b>') + (list.length > lim ? '<div style="padding:12px 16px;border-top:1px solid var(--dk-line2)">' + A.btn('Show all ' + list.length + ' businesses', 'all') + '</div>' : '');
      }
      draw();
      root.querySelectorAll('[data-f]').forEach(function (el) { el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', function () { st[el.getAttribute('data-f')] = el.value; draw(); }); });
      A.acts(root, {
        edit: openMember,
        all: function () { st.all = true; draw(); },
        tiers: function () { openLevels({ title: 'Tiers and dues', list: tiers, path: 'settings.membershipTiers', amountKey: 'price', amountLabel: 'Dues each year (dollars)', per: true, itemLabel: 'Tier', addLabel: 'Add a tier', action: 'Updated membership tiers', note: 'These tiers show on the public Business membership page.' }); },
        invoice: function (id) {
          var b = A.biz(id), t = tier((b.membership || {}).tier) || tiers()[0] || { price: 0, name: 'Dues' };
          CH.save('payments', { id: U.uid('pay'), sample: true, date: U.todayISO(), payer: b.name, purpose: 'dues', amount: t.price || 0, status: 'Demo, not charged' }, { actor: A.actor(), action: 'Sent a renewal invoice (demonstration)' });
          Desk.toast('Invoice recorded for ' + b.name + '. No payment was taken and no email was sent.');
        },
        invite: function (id) {
          var b = A.biz(id); b.membership = Object.assign({ tier: '', since: '', renews: '' }, b.membership, { status: 'invited' }); delete b.membership.sample;
          CH.save('businesses', b, { actor: A.actor(), action: 'Invited a business to join' });
          Desk.toast('Marked ' + b.name + ' as invited. No email leaves this demonstration.');
        },
        csv: function () {
          A.exportCSV('cahaba-heights-membership.csv', rows(), [{ key: 'name', label: 'Business' }, { label: 'Category', get: function (b) { return CH.category(b.category).name; } }, { label: 'Association member', get: function (b) { return b.member ? 'Yes' : 'No'; } },
 { label: 'Takes part in events', get: function (b) { return b.eventPartner ? 'Yes' : 'No'; } },            { label: 'Status', get: function (b) { return (b.membership || {}).status || 'none'; } }, { label: 'Tier', clsFn: function (b) { return tier((b.membership || {}).tier) ? '' : 'ad-hide-m'; }, get: function (b) { var t = tier((b.membership || {}).tier); return t ? t.name : ''; } }, { label: 'Member since', get: function (b) { return (b.membership || {}).since || ''; } }, { label: 'Renews', get: function (b) { return (b.membership || {}).renews || ''; } },
            { label: 'Contact', get: function (b) { return (b.owner || {}).name || ''; } }, { label: 'Email', get: function (b) { return (b.owner || {}).email || ''; } }, { key: 'phone', label: 'Phone' }]);
        }
      });
    }
  };

  /* ====================================================================
   * Sponsorship
   * ==================================================================== */
  var SP = [['prospect', 'Prospect'], ['committed', 'Committed'], ['invoiced', 'Invoiced'], ['paid', 'Paid']];
  function openSponsor(id) {
    var existing = id ? CH.find('sponsors', id) : null, isNew = !existing;
    var sp = existing ? U.clone(existing) : { id: '', name: '', level: (levels()[0] || {}).id || '', amount: (levels()[0] || {}).amount || 0, event: '', status: 'prospect', contact: '', email: '' };
    var lv = levels().map(function (l) { return [l.id, l.name + ' (' + U.money(l.amount) + ')']; });
    var s = A.sheet({
      title: isNew ? 'Add a sponsor' : 'Edit ' + sp.name,
      body: '<div class="dk-grid">' + f.text('name', 'Sponsor', sp.name, { span: true, required: true }) + f.select('level', 'Level', lv, sp.level) + f.text('amount', 'Amount (dollars)', sp.amount, { type: 'number', attr: 'min="0" step="1"' }) +
        f.text('event', 'For which event', sp.event, { placeholder: 'Year-round' }) + f.select('status', 'Status', SP, sp.status) + f.text('contact', 'Contact name', sp.contact) + f.text('email', 'Contact email', sp.email, { type: 'email' }) + '</div>' +
        (sp.sample ? '<div class="dk-demo-note"><span><strong>Sample sponsor.</strong> Made up for the demonstration.</span></div>' : ''),
      footer: (isNew ? '' : '<button type="button" class="dk-btn dk-btn--danger ad-foot-left" data-remove>Remove</button>') + '<button type="button" class="dk-btn" data-close>Cancel</button><button type="button" class="dk-btn dk-btn--primary" data-save>Save sponsor</button>'
    });
    s.body.querySelector('[name=level]').addEventListener('change', function () { var l = level(this.value); if (l) s.body.querySelector('[name=amount]').value = l.amount; });
    s.foot.querySelector('[data-save]').addEventListener('click', function () {
      var v = Desk.read(s.body); if (!v.name) return Desk.toast('Add the sponsor name first.', { bad: true });
      Object.assign(sp, v, { amount: +v.amount || 0 });
      CH.save('sponsors', sp, { actor: A.actor(), action: isNew ? 'Added a sponsor' : 'Updated a sponsor' }); s.close(); Desk.toast('Sponsor saved');
    });
    var rm = s.foot.querySelector('[data-remove]');
    if (rm) rm.addEventListener('click', function () { Desk.confirm({ title: 'Remove ' + sp.name + '?', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { CH.remove('sponsors', sp.id, { actor: A.actor(), action: 'Removed a sponsor' }); s.close(); Desk.toast('Removed'); } }); });
  }
  A.views.sponsorship = {
    render: function (root) {
      var all = CH.list('sponsors');
      var sum = function (arr) { return arr.reduce(function (s, x) { return s + (+x.amount || 0); }, 0); };
      var by = {}; SP.forEach(function (s) { by[s[0]] = all.filter(function (x) { return x.status === s[0]; }); });
      var secured = sum(by.committed) + sum(by.invoiced) + sum(by.paid);
      root.innerHTML = A.head('Sponsorship', 'Track sponsors from first conversation to paid.',
        A.btn('Edit levels', 'levels', { icon: 'edit' }) + A.btn('Export spreadsheet', 'csv', { icon: 'download' }) + A.btn('Add a sponsor', 'new', { icon: 'plus', cls: 'dk-btn--primary' })) +
        '<div class="dk-demo-note"><span><strong>Sample sponsors.</strong> The names and amounts are made up to show the pipeline in use.</span></div>' +
        '<div class="ad-tiles"><div class="ad-tile"><b>' + esc(U.money(secured)) + '</b><span>Committed, invoiced or paid</span></div><div class="ad-tile"><b>' + esc(U.money(sum(by.paid))) + '</b><span>Paid</span></div><div class="ad-tile"><b>' + esc(U.money(sum(by.invoiced) + sum(by.committed))) + '</b><span>Still to collect</span></div><div class="ad-tile"><b>' + by.prospect.length + '</b><span>Prospects</span></div></div>' +
        '<div class="ad-board">' + SP.map(function (s) {
          return '<section class="ad-lane" aria-label="' + s[1] + '"><header><b>' + s[1] + '</b><span>' + esc(U.money(sum(by[s[0]]))) + '</span></header>' + (by[s[0]].length ? by[s[0]].map(function (x) {
            var l = level(x.level);
            return '<article class="ad-sp"><div><button type="button" class="dk-rowlink" data-act="edit" data-id="' + esc(x.id) + '">' + esc(x.name) + '</button>' + A.sampleTag(x) + '</div><small>' + esc([l ? l.name : '', U.money(x.amount), x.event].filter(Boolean).join(', ')) + '</small>' +
              '<select class="dk-select" data-move="' + esc(x.id) + '" aria-label="Move ' + esc(x.name) + ' to">' + SP.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === x.status ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></article>';
          }).join('') : '<p class="ad-lane__empty">Nobody here.</p>') + '</section>';
        }).join('') + '</div>' +
        '<section class="dk-card"><div class="dk-card__head"><h2>Sponsorship levels</h2>' + Desk.demo('Sample amounts') + '</div><div class="dk-card__body dk-card__body--flush"><ul class="ad-list">' + levels().map(function (l) { return '<li><div><b style="font-weight:600">' + esc(l.name) + '</b><span class="dk-sub">' + esc((l.perks || []).join('. ')) + '</span></div><b style="font-variant-numeric:tabular-nums">' + esc(U.money(l.amount)) + '</b></li>'; }).join('') + '</ul></div></section>' + stripeNote();
      root.addEventListener('change', function (e) {
        var id = e.target.getAttribute('data-move'); if (!id) return;
        var sp = CH.find('sponsors', id); if (!sp) return;
        sp.status = e.target.value; CH.save('sponsors', sp, { actor: A.actor(), action: 'Moved a sponsor to ' + e.target.value });
      });
      A.acts(root, {
        'new': function () { openSponsor(null); }, edit: openSponsor,
        levels: function () { openLevels({ title: 'Sponsorship levels', list: levels, path: 'settings.sponsorLevels', amountKey: 'amount', amountLabel: 'Amount (dollars)', itemLabel: 'Level', addLabel: 'Add a level', action: 'Updated sponsorship levels', note: 'These levels show on the public Sponsorship page.' }); },
        csv: function () { A.exportCSV('cahaba-heights-sponsors.csv', all, [{ key: 'name', label: 'Sponsor' }, { label: 'Level', get: function (x) { var l = level(x.level); return l ? l.name : x.level; } }, { key: 'amount', label: 'Amount' }, { key: 'event', label: 'Event' }, { key: 'status', label: 'Status' }, { key: 'contact', label: 'Contact' }, { key: 'email', label: 'Email' }]); }
      });
    }
  };

  /* ====================================================================
   * Newsletter and announcements
   * ==================================================================== */
  function openCampaign(id) {
    var existing = id ? CH.find('campaigns', id) : null, isNew = !existing;
    var c = existing ? U.clone(existing) : { id: '', subject: '', body: '', audience: 'subscribers', status: 'draft', sent: null, recipients: 0, opens: 0, clicks: 0 };
    var sent = c.status === 'sent';
    var merchants = CH.list('businesses').filter(function (b) { return b.member; }).length;
    var s = A.sheet({
      title: isNew ? 'Write a newsletter' : (sent ? 'Sent newsletter' : 'Edit newsletter'), wide: true,
      body: '<div class="dk-grid">' + f.text('subject', 'Subject line', c.subject, { span: true, required: true, attr: sent ? 'readonly' : '' }) +
        f.select('audience', 'Send to', [['subscribers', 'Newsletter subscribers (' + CH.list('subscribers').length + ')'], ['merchants', 'Association members (' + merchants + ')']], c.audience, { span: true, attr: sent ? 'disabled' : '' }) +
        f.area('body', 'Message', c.body, { span: true, rows: 12, attr: sent ? 'readonly' : '' }) + '</div>' +
        (sent ? '<div class="ad-tiles"><div class="ad-tile"><b>' + c.recipients + '</b><span>Recipients</span></div><div class="ad-tile"><b>' + c.opens + '</b><span>Opened</span></div><div class="ad-tile"><b>' + c.clicks + '</b><span>Clicked</span></div></div>' : '') +
        '<div class="dk-demo-note"><span><strong>No email leaves this demonstration.</strong> In production this sends through an email service and reports opens and clicks.</span></div>',
      footer: (isNew ? '' : '<button type="button" class="dk-btn dk-btn--danger ad-foot-left" data-remove>Remove</button>') + (sent ? '<button type="button" class="dk-btn" data-close>Close</button>' : '<button type="button" class="dk-btn" data-draft>Save draft</button><button type="button" class="dk-btn dk-btn--publish" data-send>Send</button>')
    });
    function take() { var v = Desk.read(s.body); if (!v.subject) { Desk.toast('Add a subject line first.', { bad: true }); return false; } c.subject = v.subject; c.body = v.body; c.audience = v.audience || c.audience; return true; }
    var on = function (sel, fn) { var n = s.foot.querySelector(sel); if (n) n.addEventListener('click', fn); };
    on('[data-draft]', function () { if (!take()) return; CH.save('campaigns', c, { actor: A.actor(), action: 'Saved a newsletter draft' }); s.close(); Desk.toast('Draft saved'); });
    on('[data-send]', function () {
      if (!take()) return;
      var count = c.audience === 'merchants' ? merchants : CH.list('subscribers').length;
      Desk.confirm({ title: 'Send to ' + count + ' ' + (c.audience === 'merchants' ? 'members' : 'subscribers') + '?', body: 'This is a demonstration, so the newsletter is only marked as sent.', confirmLabel: 'Send' }).then(function (yes) {
        if (!yes) return;
        Object.assign(c, { status: 'sent', sent: U.nowISO(), recipients: count, opens: 0, clicks: 0 }); delete c.sample;
        CH.save('campaigns', c, { actor: A.actor(), action: 'Sent a newsletter (demonstration)' }); s.close();
        Desk.toast('Marked as sent. No email leaves this demonstration.');
      });
    });
    on('[data-remove]', function () { Desk.confirm({ title: 'Remove this newsletter?', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { CH.remove('campaigns', c.id, { actor: A.actor(), action: 'Removed a newsletter' }); s.close(); Desk.toast('Removed'); } }); });
  }
  function openAnnouncement(id) {
    var existing = id ? CH.find('announcements', id) : null, isNew = !existing;
    var a = existing ? U.clone(existing) : { id: '', title: '', body: '', date: U.todayISO(), audience: 'merchants', pinned: false };
    var s = A.sheet({
      title: isNew ? 'Post an announcement to merchants' : 'Edit announcement',
      body: '<div class="dk-grid">' + f.text('title', 'Title', a.title, { span: true, required: true }) + f.area('body', 'Message', a.body, { span: true, rows: 6 }) + f.text('date', 'Date', a.date, { type: 'date' }) + '<div></div>' + f.check('pinned', 'Pin to the top of the merchant portal', a.pinned, { span: true }) + '</div>',
      footer: (isNew ? '' : '<button type="button" class="dk-btn dk-btn--danger ad-foot-left" data-remove>Remove</button>') + '<button type="button" class="dk-btn" data-close>Cancel</button><button type="button" class="dk-btn dk-btn--publish" data-save>' + (isNew ? 'Post announcement' : 'Save announcement') + '</button>'
    });
    s.foot.querySelector('[data-save]').addEventListener('click', function () {
      var v = Desk.read(s.body); if (!v.title) return Desk.toast('Add a title first.', { bad: true });
      Object.assign(a, v); delete a.sample;
      CH.save('announcements', a, { actor: A.actor(), action: isNew ? 'Posted an announcement to merchants' : 'Updated an announcement' }); s.close();
      Desk.toast(isNew ? 'Posted. Merchants see it in the portal now.' : 'Saved', { action: { label: 'Open the merchant portal', href: 'merchant.html' } });
    });
    var rm = s.foot.querySelector('[data-remove]');
    if (rm) rm.addEventListener('click', function () { Desk.confirm({ title: 'Remove this announcement?', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { CH.remove('announcements', a.id, { actor: A.actor(), action: 'Removed an announcement' }); s.close(); Desk.toast('Removed'); } }); });
  }
  A.views.newsletter = {
    render: function (root) {
      var tab = A.state.nlTab || 'subscribers', st = A.state.nl = A.state.nl || { q: '' };
      var subs = CH.list('subscribers'), camps = CH.list('campaigns'), anns = CH.list('announcements').slice().sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.date).localeCompare(String(a.date)); });
      var tabs = [['subscribers', 'Subscribers', subs.length], ['newsletters', 'Newsletters', camps.length], ['announcements', 'Merchant announcements', anns.length]];
      var actions = tab === 'subscribers' ? A.btn('Export spreadsheet', 'csv', { icon: 'download' }) + A.btn('Add a subscriber', 'add-sub', { icon: 'plus', cls: 'dk-btn--primary' })
        : tab === 'newsletters' ? A.btn('Write a newsletter', 'new-camp', { icon: 'plus', cls: 'dk-btn--primary' }) : A.btn('Post an announcement', 'new-ann', { icon: 'plus', cls: 'dk-btn--primary' });
      var panel = '';
      if (tab === 'subscribers') {
        panel = '<div class="dk-demo-note"><span><strong>Sample subscriber list.</strong> The names and addresses are made up. Sign-ups from the website forms are added here as they come in.</span></div>' +
          '<div class="dk-toolbar"><input class="dk-input dk-grow" type="search" placeholder="Search by name or email" aria-label="Search subscribers" value="' + esc(st.q) + '" data-q></div><section class="dk-card"><div class="dk-card__body dk-card__body--flush" data-list></div></section>';
      } else if (tab === 'newsletters') {
        panel = '<section class="dk-card"><div class="dk-card__body dk-card__body--flush">' + A.table([
          { label: 'Subject', bare: true, get: function (c) { return '<button type="button" class="dk-rowlink" data-act="edit-camp" data-id="' + esc(c.id) + '">' + esc(c.subject) + '</button>' + A.sampleTag(c); } },
          { label: 'Sent to', get: function (c) { return c.audience === 'merchants' ? 'Association members' : 'Subscribers'; } },
          { label: 'Status', get: function (c) { return Desk.statusBadge(c.status) + (c.sent ? '<span class="dk-sub">' + esc(U.fmtDate(U.isoDate(new Date(c.sent)), 'short')) + '</span>' : ''); } },
          { label: 'Recipients', cls: 'dk-num', get: function (c) { return c.status === 'sent' ? esc(c.recipients) : ''; } },
          { label: 'Opened', cls: 'dk-num', get: function (c) { return c.status === 'sent' && c.recipients ? Math.round(c.opens / c.recipients * 100) + '%' : ''; } },
          { label: '', cls: 'dk-actions', get: function (c) { return A.btn(c.status === 'sent' ? 'Open' : 'Edit', 'edit-camp', { id: c.id, cls: 'dk-btn--sm' }); } }
        ], camps, '<b>No newsletters yet</b><span>Write the first one.</span>') + '</div></section>';
      } else {
        panel = '<p class="dk-hint">Announcements show to merchants when they sign in to the merchant portal. They are not on the public website.</p><section class="dk-card"><div class="dk-card__body dk-card__body--flush">' + A.table([
          { label: 'Announcement', bare: true, get: function (a) { return '<button type="button" class="dk-rowlink" data-act="edit-ann" data-id="' + esc(a.id) + '">' + esc(a.title) + '</button>' + (a.pinned ? ' ' + Desk.badge('Pinned', 'gold') : '') + A.sampleTag(a) + '<span class="dk-sub">' + esc(String(a.body || '').slice(0, 110)) + (String(a.body || '').length > 110 ? '...' : '') + '</span>'; } },
          { label: 'Date', get: function (a) { return esc(U.fmtDate(a.date, 'short')); } },
          { label: '', cls: 'dk-actions', get: function (a) { return A.btn('Edit', 'edit-ann', { id: a.id, cls: 'dk-btn--sm' }); } }
        ], anns, '<b>No announcements yet</b><span>Post one and every merchant sees it in the portal.</span>') + '</div></section>';
      }
      root.innerHTML = A.head('Newsletter and announcements', 'Keep neighbors and merchants in the loop.', actions) +
        '<div class="dk-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" class="dk-tab" role="tab" aria-selected="' + (tab === t[0]) + '" data-act="tab" data-id="' + t[0] + '">' + t[1] + '<span class="dk-count">' + t[2] + '</span></button>'; }).join('') + '</div>' + panel;
      function rows() { var q = st.q.toLowerCase(); return subs.filter(function (s) { return !q || ((s.name || '') + ' ' + s.email).toLowerCase().indexOf(q) !== -1; }); }
      function draw() {
        var box = root.querySelector('[data-list]'); if (!box) return;
        box.innerHTML = A.table([
          { label: 'Name', get: function (s) { return '<b style="font-weight:600">' + esc(s.name || 'No name given') + '</b>'; } }, { label: 'Email', get: function (s) { return esc(s.email); } },
          { label: 'Joined', get: function (s) { return esc(U.fmtDate(s.joined, 'short')); } }, { label: 'From', get: function (s) { return esc(s.source || ''); } },
          { label: '', cls: 'dk-actions', get: function (s) { return A.btn('Remove', 'rm-sub', { id: s.id, cls: 'dk-btn--sm dk-btn--quiet' }); } }
        ], rows(), '<b>No subscribers match</b>');
      }
      draw();
      var qIn = root.querySelector('[data-q]'); if (qIn) qIn.addEventListener('input', function () { st.q = qIn.value; draw(); });
      A.acts(root, {
        tab: function (id) { A.state.nlTab = id; A.render(true); },
        'new-camp': function () { openCampaign(null); }, 'edit-camp': openCampaign, 'new-ann': function () { openAnnouncement(null); }, 'edit-ann': openAnnouncement,
        'add-sub': function () {
          var s = A.sheet({ title: 'Add a subscriber', body: '<div class="dk-grid">' + f.text('name', 'Name', '') + f.text('email', 'Email', '', { type: 'email', required: true }) + '</div>', footer: '<button type="button" class="dk-btn" data-close>Cancel</button><button type="button" class="dk-btn dk-btn--primary" data-save>Add subscriber</button>' });
          s.foot.querySelector('[data-save]').addEventListener('click', function () {
            var v = Desk.read(s.body);
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return Desk.toast('Enter a full email address, like name@example.com.', { bad: true });
            if (subs.some(function (x) { return x.email.toLowerCase() === v.email.toLowerCase(); })) return Desk.toast('That address is already on the list.', { bad: true });
            CH.save('subscribers', { id: U.uid('sub'), name: v.name, email: v.email, joined: U.todayISO(), source: 'Added by ' + A.actor() }, { actor: A.actor(), action: 'Added a subscriber' }); s.close(); Desk.toast('Subscriber added');
          });
        },
        'rm-sub': function (id) { var s = CH.find('subscribers', id); Desk.confirm({ title: 'Remove ' + (s ? s.email : 'this subscriber') + '?', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { CH.remove('subscribers', id, { actor: A.actor(), action: 'Removed a subscriber' }); Desk.toast('Removed'); } }); },
        csv: function () { A.exportCSV('cahaba-heights-subscribers.csv', rows(), [{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'joined', label: 'Joined' }, { key: 'source', label: 'Source' }]); }
      });
    }
  };

  /* ====================================================================
   * Documents
   * ==================================================================== */
  A.views.documents = {
    render: function (root) {
      var st = A.state.docs = A.state.docs || { audience: '' };
      var all = CH.list('documents'), list = all.filter(function (d) { return !st.audience || d.audience === st.audience; });
      var folders = {}; list.forEach(function (d) { (folders[d.folder || 'Other'] = folders[d.folder || 'Other'] || []).push(d); });
      var size = function (kb) { return kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : (kb || 0) + ' KB'; };
      root.innerHTML = A.head('Documents', 'Bylaws, forms and guides. Merchants see the ones shared with them in the merchant portal.', A.btn('Add a document', 'new', { icon: 'plus', cls: 'dk-btn--primary' })) +
        '<div class="dk-demo-note"><span><strong>Sample documents.</strong> These are records only. In production each one is a real file kept in secure storage, and only signed-in people with the right role can open it.</span></div>' +
        '<div class="dk-toolbar"><select class="dk-select" aria-label="Who can see it" data-aud><option value="">Everyone</option><option value="merchants"' + (st.audience === 'merchants' ? ' selected' : '') + '>Shared with merchants</option><option value="board"' + (st.audience === 'board' ? ' selected' : '') + '>Board only</option></select><span class="ad-count">' + list.length + ' document' + (list.length === 1 ? '' : 's') + '</span></div>' +
        (list.length ? Object.keys(folders).sort().map(function (name) {
          return '<section class="dk-card"><div class="dk-card__head"><h2>' + esc(name) + '</h2></div><div class="dk-card__body dk-card__body--flush">' + A.table([
            { label: 'Document', bare: true, get: function (d) { return '<b style="font-weight:600">' + esc(d.name) + '</b>'; } },
            { label: 'Type', get: function (d) { return esc(d.kind || '') + ', ' + size(d.kb); } },
            { label: 'Who can see it', get: function (d) { return d.audience === 'board' ? Desk.badge('Board only', 'gold') : Desk.badge('Merchants', 'green'); } },
            { label: 'Updated', get: function (d) { return esc(U.fmtDate(d.updated, 'short')); } },
            { label: '', cls: 'dk-actions', get: function (d) { return A.btn(d.audience === 'board' ? 'Share with merchants' : 'Make board only', 'toggle', { id: d.id, cls: 'dk-btn--sm' }) + ' ' + A.btn('Remove', 'rm', { id: d.id, cls: 'dk-btn--sm dk-btn--quiet' }); } }
          ], folders[name]) + '</div></section>';
        }).join('') : '<section class="dk-card"><div class="dk-empty"><b>No documents here</b><span>Add the bylaws or a membership form to start.</span></div></section>');
      root.querySelector('[data-aud]').addEventListener('change', function () { st.audience = this.value; A.render(true); });
      A.acts(root, {
        'new': function () {
          var names = {}; all.forEach(function (d) { if (d.folder) names[d.folder] = true; });
          var s = A.sheet({ title: 'Add a document',
            body: '<datalist id="ad-folders">' + Object.keys(names).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist><div class="dk-grid"><div class="dk-field dk-span"><label for="doc-file">File</label><input class="dk-input" id="doc-file" type="file"><span class="dk-hint">Only the name and size are recorded. The file itself is not stored in this demonstration.</span></div>' +
              f.text('name', 'Name', '', { span: true, required: true }) + f.text('folder', 'Folder', '', { list: 'ad-folders', placeholder: 'Governance' }) + f.select('audience', 'Who can see it', [['merchants', 'Merchants'], ['board', 'Board only']], 'merchants') + '</div>',
            footer: '<button type="button" class="dk-btn" data-close>Cancel</button><button type="button" class="dk-btn dk-btn--primary" data-save>Add document</button>' });
          var file = s.body.querySelector('#doc-file'), picked = null;
          file.addEventListener('change', function () { picked = file.files[0] || null; var n = s.body.querySelector('[name=name]'); if (picked && !n.value) n.value = picked.name.replace(/\.[^.]+$/, ''); });
          s.foot.querySelector('[data-save]').addEventListener('click', function () {
            var v = Desk.read(s.body); if (!v.name) return Desk.toast('Give the document a name first.', { bad: true });
            CH.save('documents', { id: U.uid('doc'), name: v.name, kind: picked ? (picked.name.split('.').pop() || 'File').toUpperCase() : 'PDF', kb: picked ? Math.max(1, Math.round(picked.size / 1024)) : 0, updated: U.todayISO(), audience: v.audience, folder: v.folder || 'Other' }, { actor: A.actor(), action: 'Added a document' });
            s.close(); Desk.toast('Document added');
          });
        },
        toggle: function (id) { var d = CH.find('documents', id); if (!d) return; d.audience = d.audience === 'board' ? 'merchants' : 'board'; CH.save('documents', d, { actor: A.actor(), action: d.audience === 'board' ? 'Made a document board only' : 'Shared a document with merchants' }); Desk.toast(d.audience === 'board' ? 'Now board only' : 'Shared with merchants'); },
        rm: function (id) { var d = CH.find('documents', id); Desk.confirm({ title: 'Remove ' + (d ? d.name : 'this document') + '?', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { CH.remove('documents', id, { actor: A.actor(), action: 'Removed a document' }); Desk.toast('Removed'); } }); }
      });
    }
  };

  /* ====================================================================
   * Inbox
   * ==================================================================== */
  A.views.inbox = {
    render: function (root) {
      var st = A.state.inbox = A.state.inbox || { filter: 'open', sel: null };
      var all = CH.list('messages').slice().sort(function (a, b) { return String(b.received).localeCompare(String(a.received)); });
      var list = all.filter(function (m) { return st.filter === 'all' ? true : st.filter === 'archived' ? m.status === 'archived' : m.status !== 'archived'; });
      var narrow = window.matchMedia('(max-width:900px)').matches;
      var cur = list.filter(function (m) { return m.id === st.sel; })[0] || null;
      var detail = function (m) {
        return '<div><h3>' + esc(m.topic || 'Message') + A.sampleTag(m) + '</h3><span class="dk-sub">From ' + esc(m.name) + ', ' + esc(m.email) + '. ' + esc(A.ago(m.received)) + '.</span></div><blockquote>' + esc(m.message) + '</blockquote>' +
          '<div class="dk-btnrow"><a class="dk-btn dk-btn--primary" href="mailto:' + encodeURIComponent(m.email) + '?subject=' + encodeURIComponent('Re: ' + (m.topic || 'Your message to Cahaba Heights')) + '">' + Desk.icon('mail') + 'Reply by email</a>' +
          (m.status === 'archived' ? A.btn('Move back to the inbox', 'unarchive', { id: m.id }) : A.btn('Archive', 'archive', { id: m.id })) + (m.status === 'read' ? A.btn('Mark as new', 'unread', { id: m.id }) : '') + A.btn('Remove', 'rm', { id: m.id, cls: 'dk-btn--danger' }) + '</div>';
      };
      root.innerHTML = A.head('Inbox', 'Messages sent through the contact form on the website.') +
        '<div class="dk-tabs" role="tablist">' + [['open', 'Inbox'], ['archived', 'Archived'], ['all', 'All']].map(function (t) { return '<button type="button" class="dk-tab" role="tab" aria-selected="' + (st.filter === t[0]) + '" data-act="filter" data-id="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<section class="dk-card"><div class="ad-inbox"><div class="ad-inbox__list">' + (list.length ? list.map(function (m) {
          return '<button type="button" class="ad-msg' + (m.status === 'new' ? ' is-new' : '') + '" data-act="open" data-id="' + esc(m.id) + '"' + (cur && cur.id === m.id ? ' aria-current="true"' : '') + '><b>' + esc(m.name) + '</b><span>' + esc(m.message) + '</span><small>' + esc(m.topic || '') + ', ' + esc(A.ago(m.received)) + '</small></button>';
        }).join('') : '<div class="dk-empty"><b>No messages here</b><span>New messages from the contact form show up right away.</span></div>') + '</div>' +
        '<div class="ad-inbox__detail">' + (cur ? detail(cur) : '<div class="dk-empty"><b>Choose a message</b><span>Pick one from the list to read it.</span></div>') + '</div></div></section>';
      var set = function (id, status, action, toast) { var m = CH.find('messages', id); if (!m) return; m.status = status; CH.save('messages', m, { actor: A.actor(), action: action }); if (toast) Desk.toast(toast); };
      var handlers = {
        filter: function (id) { st.filter = id; st.sel = null; A.render(true); },
        open: function (id) {
          var m = CH.find('messages', id); if (!m) return;
          st.sel = id;
          if (narrow) {
            var s = A.sheet({ title: 'Message from ' + m.name, body: '<div class="ad-inbox__detail" style="display:grid;padding:0">' + detail(m) + '</div>' });
            A.acts(s.body, { archive: function (i) { handlers.archive(i); s.close(); }, unarchive: function (i) { handlers.unarchive(i); s.close(); }, unread: function (i) { handlers.unread(i); s.close(); }, rm: function (i) { s.close(); handlers.rm(i); } });
          }
          if (m.status === 'new') set(id, 'read', 'Read a message'); else if (!narrow) A.render(true);
        },
        archive: function (id) { st.sel = null; set(id, 'archived', 'Archived a message', 'Archived'); },
        unarchive: function (id) { set(id, 'read', 'Moved a message back to the inbox', 'Moved back to the inbox'); },
        unread: function (id) { st.sel = null; set(id, 'new', 'Marked a message as new', 'Marked as new'); },
        rm: function (id) { Desk.confirm({ title: 'Remove this message?', body: 'It cannot be undone.', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { st.sel = null; CH.remove('messages', id, { actor: A.actor(), action: 'Removed a message' }); Desk.toast('Removed'); } }); }
      };
      A.acts(root, handlers);
    }
  };
})();
