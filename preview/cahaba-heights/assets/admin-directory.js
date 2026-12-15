/* Heights Desk: businesses, approvals, promotions. */
(function () {
  'use strict';
  var CH = window.CH, U = CH.util, esc = U.esc, Desk = window.Desk, A = window.Admin, f = A.f;
  var DAYS = [['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'], ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday']];
  A.DAYS = DAYS;

  /* ---------- hours helpers ---------- */
  function to24(h, m, ap) { h = +h % 12; if (/pm/i.test(ap)) h += 12; return String(h).padStart(2, '0') + ':' + String(m || 0).padStart(2, '0'); }
  function to12(t) {
    var m = /^(\d{1,2}):(\d{2})/.exec(t || ''); if (!m) return '';
    var h = +m[1], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
    return h + ':' + m[2] + ' ' + ap;
  }
  function parseHours(text) {
    text = String(text || '').trim();
    if (!text || /^closed$/i.test(text)) return { mode: 'closed' };
    var m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*(?:–|—|-|to)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(text);
    if (m) return { mode: 'open', from: to24(m[1], m[2], m[3]), to: to24(m[4], m[5], m[6]) };
    return { mode: 'other', text: text };
  }
  function hoursRow(key, label, text) {
    var p = parseHours(text);
    return '<div class="ad-hours__row" data-day="' + key + '"><b>' + label + '</b>' +
      '<select class="dk-select" name="h_' + key + '_mode" aria-label="' + label + '"><option value="open"' + (p.mode === 'open' ? ' selected' : '') + '>Open</option><option value="closed"' + (p.mode === 'closed' ? ' selected' : '') + '>Closed</option><option value="other"' + (p.mode === 'other' ? ' selected' : '') + '>Other</option></select>' +
      '<div class="ad-hours__times">' +
        '<input class="dk-input" type="time" name="h_' + key + '_from" value="' + (p.from || '10:00') + '" aria-label="' + label + ' opens"' + (p.mode === 'open' ? '' : ' hidden') + '>' +
        '<span' + (p.mode === 'open' ? '' : ' hidden') + '>to</span>' +
        '<input class="dk-input" type="time" name="h_' + key + '_to" value="' + (p.to || '17:00') + '" aria-label="' + label + ' closes"' + (p.mode === 'open' ? '' : ' hidden') + '>' +
        '<input class="dk-input" type="text" name="h_' + key + '_text" value="' + esc(p.text || '') + '" placeholder="By appointment" aria-label="' + label + ' hours"' + (p.mode === 'other' ? '' : ' hidden') + '>' +
      '</div></div>';
  }
  function syncHoursRow(row) {
    var mode = row.querySelector('select').value, t = row.querySelector('.ad-hours__times');
    t.querySelectorAll('[type=time],span').forEach(function (n) { n.hidden = mode !== 'open'; });
    t.querySelector('[type=text]').hidden = mode !== 'other';
  }
  function readHours(v) {
    var out = {};
    DAYS.forEach(function (d) {
      var k = d[0], mode = v['h_' + k + '_mode'];
      if (mode === 'open' && v['h_' + k + '_from'] && v['h_' + k + '_to']) out[k] = to12(v['h_' + k + '_from']) + ' – ' + to12(v['h_' + k + '_to']);
      else if (mode === 'other' && v['h_' + k + '_text']) out[k] = v['h_' + k + '_text'];
      else out[k] = 'Closed';
    });
    return out;
  }
  A.hoursText = function (hours) {
    if (!hours) return 'Not listed';
    return DAYS.map(function (d) { return d[1].slice(0, 3) + ': ' + (hours[d[0]] || 'Closed'); }).join('\n');
  };

  /* ====================================================================
   * Business editor
   * ==================================================================== */
  A.openBusiness = function (id) {
    var existing = id ? CH.find('businesses', id) : null, isNew = !existing;
    var b = existing ? U.clone(existing) : {
      id: '', name: '', category: 'shopping', subcategory: '', description: '', address: '', phone: '', website: '', instagram: '', facebook: '',
      hours: null, since: '', lat: null, lng: null, logo: '', photos: [], member: false, memberSource: '', owner: { name: '', email: '' },
      membership: { status: 'none', tier: '', since: '', renews: '' }, status: 'draft'
    };
    b.owner = b.owner || { name: '', email: '' };
    b.membership = b.membership || { status: 'none', tier: '', since: '', renews: '' };
    var wasPublished = !isNew && b.status === 'published';
    var wasFeatured = !isNew && CH.isFeatured(b.id);
    var cats = CH.db().categories.map(function (c) { return [c.id, c.name]; });
    var tiers = [['', 'No tier']].concat((CH.db().settings.membershipTiers || []).map(function (t) { return [t.id, t.name]; }));
    var h = b.hours || {};
    var canPub = A.canPublish('businesses');

    var body =
      '<section class="ad-section"><h3>The basics</h3><div class="dk-grid">' +
        f.text('name', 'Business name', b.name, { span: true, required: true }) +
        f.select('category', 'Category', cats, b.category) +
        f.text('subcategory', 'Type of business', b.subcategory, { placeholder: "Women's boutique" }) +
        f.area('description', 'Description', b.description, { span: true, rows: 4, hint: 'Two or three sentences. This shows at the top of the listing.' }) +
      '</div></section>' +
      '<section class="ad-section"><h3>Contact and links</h3><div class="dk-grid">' +
        f.text('address', 'Street address', b.address, { span: true, placeholder: '3150 Heights Village, Vestavia Hills, AL 35243' }) +
        f.text('phone', 'Phone', b.phone, { type: 'tel', placeholder: '(205) 555-0100' }) +
        f.text('website', 'Website', b.website, { type: 'url', placeholder: 'https://' }) +
        f.text('instagram', 'Instagram link', b.instagram, { type: 'url', placeholder: 'https://instagram.com/' }) +
        f.text('facebook', 'Facebook link', b.facebook, { type: 'url', placeholder: 'https://facebook.com/' }) +
      '</div></section>' +
      '<section class="ad-section"><h3>Hours</h3>' +
        f.check('hoursNone', 'Hours not listed', !b.hours, { hint: 'Leave this checked when the business has not published hours. The listing will say to call ahead.' }) +
        '<div class="ad-hours" id="biz-hours"' + (!b.hours ? ' hidden' : '') + '>' + DAYS.map(function (d) { return hoursRow(d[0], d[1], b.hours ? h[d[0]] : (d[0] === 'sun' ? 'Closed' : '10:00 AM – 5:00 PM')); }).join('') +
        '<div><button type="button" class="dk-btn dk-btn--sm" data-copyhours>Copy Monday to the other weekdays</button></div></div>' +
      '</section>' +
      '<section class="ad-section"><h3>Logo and photographs</h3><div class="dk-grid">' +
        '<div class="dk-field"><span class="dk-label">Logo</span><div id="biz-logo"></div></div>' +
        '<div class="dk-field"><span class="dk-label">Photographs</span><div id="biz-photos"></div><span class="dk-hint">The first photograph is used on directory cards.</span></div>' +
      '</div></section>' +
      '<section class="ad-section"><h3>Map location</h3><p class="dk-hint">Click the map or drag the pin to the front door.</p><div class="ad-map" id="biz-map"></div><div class="dk-grid">' +
        f.text('lat', 'Latitude', b.lat == null ? '' : b.lat, { attr: 'inputmode="decimal"' }) + f.text('lng', 'Longitude', b.lng == null ? '' : b.lng, { attr: 'inputmode="decimal"' }) +
      '</div></section>' +
      '<section class="ad-section"><h3>On the website</h3>' +
        f.sw('featured', 'Feature this business on the homepage', wasFeatured) +
      '</section>' +
      '<section class="ad-section"><h3>Association</h3>' +
        f.sw('member', 'Merchants Association member', !!b.member) + '<span class="dk-hint">Members show the association mark on their public listing.</span>' +
        f.check('eventPartner', 'Takes part in association events', !!b.eventPartner, { hint: 'Shows "Takes part in Heights events" on the public listing.' }) +
        f.text('partnerNote', 'Which events (optional)', b.partnerNote || '', { placeholder: 'Deck the Heights, Hunt the Heights' }) +
        '<div class="dk-grid dk-grid--3">' +
          f.select('ms_status', 'Membership status', [['none', 'Not a member'], ['invited', 'Invited'], ['active', 'Active'], ['renewal', 'Renewal due'], ['lapsed', 'Lapsed']], b.membership.status || 'none') +
          f.select('ms_tier', 'Tier', tiers, b.membership.tier || '') +
          f.text('ms_renews', 'Renews on', b.membership.renews || '', { type: 'date' }) +
        '</div>' + (b.membership.sample && b.membership.status && b.membership.status !== 'none' ? '<div class="dk-demo-note"><span><strong>Sample membership record.</strong> The dates and status here are made up for the demonstration.</span></div>' : '') +
      '</section>' +
      '<section class="ad-section"><h3>Owner contact <small>Not shown on the website</small></h3><div class="dk-grid">' +
        f.text('ownerName', 'Name', b.owner.name) + f.text('ownerEmail', 'Email', b.owner.email, { type: 'email' }) +
      '</div></section>';

    var footer =
      (isNew ? '' : '<button type="button" class="dk-btn dk-btn--danger ad-foot-left" data-remove>Remove</button>') +
      (wasPublished ? '<button type="button" class="dk-btn" data-unpublish>Unpublish</button>' : '<button type="button" class="dk-btn" data-draft>Save draft</button>') +
      '<button type="button" class="dk-btn dk-btn--publish" data-publish' + (canPub ? '' : ' disabled title="Your role cannot publish"') + '>' + (wasPublished ? 'Publish changes' : 'Publish') + '</button>';

    var s = A.sheet({ title: isNew ? 'Add a business' : 'Edit ' + b.name, wide: true, body: body, footer: footer });
    var root = s.body;
    var logoPick = Desk.pictures(root.querySelector('#biz-logo'), { value: b.logo ? [b.logo] : [], logo: true, actor: A.actor() });
    var photoPick = Desk.pictures(root.querySelector('#biz-photos'), { value: (b.photos || []).map(function (p) { return typeof p === 'string' ? p : p.src; }), multiple: true, actor: A.actor() });
    var latIn = root.querySelector('[name=lat]'), lngIn = root.querySelector('[name=lng]');
    var picker = A.mapPicker(root.querySelector('#biz-map'), { lat: b.lat, lng: b.lng, onChange: function (lat, lng) { latIn.value = lat; lngIn.value = lng; } });
    [latIn, lngIn].forEach(function (n) { n.addEventListener('change', function () { picker.set(parseFloat(latIn.value), parseFloat(lngIn.value)); }); });
    root.querySelector('[name=hoursNone]').addEventListener('change', function () { root.querySelector('#biz-hours').hidden = this.checked; });
    root.querySelectorAll('.ad-hours__row select').forEach(function (sel) { sel.addEventListener('change', function () { syncHoursRow(sel.closest('.ad-hours__row')); }); });
    root.querySelector('[data-copyhours]').addEventListener('click', function () {
      var mon = root.querySelector('[data-day=mon]');
      ['tue', 'wed', 'thu', 'fri'].forEach(function (k) {
        var row = root.querySelector('[data-day=' + k + ']');
        ['mode', 'from', 'to', 'text'].forEach(function (p) { row.querySelector('[name=h_' + k + '_' + p + ']').value = mon.querySelector('[name=h_mon_' + p + ']').value; });
        syncHoursRow(row);
      });
      Desk.toast('Copied Monday to Tuesday through Friday');
    });
    root.querySelector('[name=member]').addEventListener('change', function () {
      var st = root.querySelector('[name=ms_status]');
      if (this.checked && (st.value === 'none' || st.value === 'invited')) st.value = 'active';
      if (!this.checked && (st.value === 'active' || st.value === 'renewal')) st.value = 'none';
    });

    function collect() {
      var v = Desk.read(root), nameIn = root.querySelector('[name=name]');
      if (!v.name) { nameIn.setAttribute('aria-invalid', 'true'); nameIn.focus(); Desk.toast('Add the business name first.', { bad: true }); return null; }
      nameIn.removeAttribute('aria-invalid');
      var old = {}; (b.photos || []).forEach(function (p) { if (p && p.src) old[p.src] = p; });
      var lat = parseFloat(v.lat), lng = parseFloat(v.lng);
      var ms = { status: v.ms_status, tier: v.ms_tier, since: b.membership.since || (v.ms_status === 'active' ? String(new Date().getFullYear()) : ''), renews: v.ms_renews };
      if (b.membership.sample && ms.status === b.membership.status && ms.tier === (b.membership.tier || '') && ms.renews === (b.membership.renews || '')) ms.sample = true;
      return Object.assign(b, {
        name: v.name, category: v.category, subcategory: v.subcategory, description: v.description, address: v.address, phone: v.phone,
        website: v.website, instagram: v.instagram, facebook: v.facebook,
        hours: v.hoursNone ? null : readHours(v),
        logo: logoPick.get()[0] || '',
        photos: photoPick.get().map(function (src) { return old[src] || { src: src, credit: '' }; }),
        lat: isNaN(lat) ? null : lat, lng: isNaN(lng) ? null : lng,
        member: !!v.member, eventPartner: !!v.eventPartner, partnerNote: v.eventPartner ? v.partnerNote : '', membership: ms, owner: { name: v.ownerName, email: v.ownerEmail }, _featured: !!v.featured
      });
    }
    function commit(status, action, toast) {
      var rec = collect(); if (!rec) return;
      var featured = rec._featured; delete rec._featured;
      if (isNew) rec.id = A.uniqueId('businesses', rec.name);
      rec.status = status;
      CH.save('businesses', rec, { actor: A.actor(), action: action });
      if (featured !== wasFeatured) CH.setFeatured(rec.id, featured, A.actor());
      s.close();
      if (status === 'published') A.published('business.html?b=' + encodeURIComponent(rec.id), toast);
      else Desk.toast(toast);
    }
    var on = function (sel, fn) { var n = s.foot.querySelector(sel); if (n) n.addEventListener('click', fn); };
    on('[data-publish]', function () { commit('published', isNew ? 'Added and published a business' : (wasPublished ? 'Published changes to a business' : 'Published a business'), 'Published'); });
    on('[data-draft]', function () { commit('draft', isNew ? 'Added a business as a draft' : 'Saved a business draft', 'Draft saved. It is not on the website yet.'); });
    on('[data-unpublish]', function () { commit('draft', 'Unpublished a business', 'Unpublished. The listing is off the website.'); });
    on('[data-remove]', function () {
      Desk.confirm({ title: 'Remove ' + b.name + '?', body: 'This takes the listing off the website and out of the directory. It cannot be undone.', confirmLabel: 'Remove', danger: true }).then(function (yes) {
        if (!yes) return;
        if (CH.isFeatured(b.id)) CH.setFeatured(b.id, false, A.actor());
        CH.remove('businesses', b.id, { actor: A.actor(), action: 'Removed a business' });
        s.close(); Desk.toast('Removed');
      });
    });
    return s;
  };

  /* ====================================================================
   * Businesses list
   * ==================================================================== */
  A.views.businesses = {
    render: function (root) {
      var st = A.state.biz = A.state.biz || { q: '', cat: '', status: '', member: '' };
      var cats = [['', 'All categories']].concat(CH.db().categories.map(function (c) { return [c.id, c.name]; }));
      root.innerHTML =
        A.head('Businesses', 'Every listing in the directory. Published listings are on the website now.',
          A.btn('Export spreadsheet', 'csv', { icon: 'download' }) + A.btn('Add a business', 'new', { icon: 'plus', cls: 'dk-btn--primary' })) +
        '<div class="dk-toolbar">' +
          '<input class="dk-input dk-grow" type="search" placeholder="Search by name, type or address" aria-label="Search businesses" value="' + esc(st.q) + '" data-f="q">' +
          '<select class="dk-select" aria-label="Category" data-f="cat">' + cats.map(function (c) { return '<option value="' + c[0] + '"' + (st.cat === c[0] ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') + '</select>' +
          '<select class="dk-select" aria-label="Status" data-f="status">' + [['', 'Any status'], ['published', 'Published'], ['draft', 'Draft']].map(function (c) { return '<option value="' + c[0] + '"' + (st.status === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select>' +
          '<select class="dk-select" aria-label="Membership" data-f="member">' + [['', 'Members and others'], ['yes', 'Association members'], ['partner', 'Takes part in events'], ['no', 'Neither']].map(function (c) { return '<option value="' + c[0] + '"' + (st.member === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select>' +
        '</div>' +
        '<p class="ad-count" data-count></p>' +
        '<section class="dk-card"><div class="dk-card__body dk-card__body--flush" data-list></div></section>';

      function rows() {
        var q = st.q.toLowerCase();
        return CH.list('businesses').filter(function (b) {
          if (st.cat && b.category !== st.cat) return false;
          if (st.status && b.status !== st.status) return false;
          if (st.member === 'yes' && !b.member) return false;
          if (st.member === 'partner' && !b.eventPartner) return false;
          if (st.member === 'no' && (b.member || b.eventPartner)) return false;
          if (q && (b.name + ' ' + (b.subcategory || '') + ' ' + (b.address || '')).toLowerCase().indexOf(q) === -1) return false;
          return true;
        }).sort(function (a, b) { return a.name.localeCompare(b.name); });
      }
      function draw() {
        var list = rows(), all = CH.list('businesses').length;
        var lim = (st.all || !window.matchMedia('(max-width:760px)').matches) ? list.length : 15;
        root.querySelector('[data-count]').textContent = list.length === all ? all + ' businesses' : list.length + ' of ' + all + ' businesses';
        root.querySelector('[data-list]').innerHTML = A.table([
          { label: 'Business', bare: true, get: function (b) { return '<div class="ad-namecell">' + A.logoCell(b) + '<div><button type="button" class="dk-rowlink" data-act="edit" data-id="' + esc(b.id) + '">' + esc(b.name) + '</button><span class="dk-sub">' + esc(b.subcategory || '') + '</span></div></div>'; } },
          { label: 'Category', cls: 'ad-hide-m', get: function (b) { return A.catCell(b.category); } },
          { label: 'Association', clsFn: function (b) { return b.member || b.eventPartner ? '' : 'ad-hide-m'; }, get: function (b) { return (b.member ? Desk.badge('Member', 'green') + ' ' : '') + (b.eventPartner ? Desk.badge('Takes part in events', 'blue') : '') || '<span class="dk-sub">Not a member</span>'; } },
          { label: 'Status', get: function (b) { return Desk.statusBadge(b.status); } },
          { label: 'Homepage', clsFn: function (b) { return CH.isFeatured(b.id) ? '' : 'ad-hide-m'; }, get: function (b) { var on = CH.isFeatured(b.id); return '<button type="button" class="ad-star" data-act="star" data-id="' + esc(b.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Feature ') + esc(b.name) + (on ? ' from the homepage' : ' on the homepage') + '" title="' + (on ? 'Featured on the homepage' : 'Feature on the homepage') + '">' + Desk.icon('star') + '</button>'; } },
          { label: '', cls: 'dk-actions', get: function (b) { return A.btn('Edit', 'edit', { id: b.id, cls: 'dk-btn--sm' }) + ' ' + (b.status === 'published' ? '<a class="dk-btn dk-btn--sm dk-btn--quiet" href="business.html?b=' + encodeURIComponent(b.id) + '" target="_blank" rel="noopener">View</a>' : ''); } }
        ], list.slice(0, lim), '<b>No businesses match</b><span>Clear the search or add a business.</span>') +
          (list.length > lim ? '<div style="padding:12px 16px;border-top:1px solid var(--dk-line2)">' + A.btn('Show all ' + list.length + ' businesses', 'all') + '</div>' : '');
      }
      draw();
      root.querySelectorAll('[data-f]').forEach(function (n) {
        n.addEventListener(n.tagName === 'INPUT' ? 'input' : 'change', function () { st[n.getAttribute('data-f')] = n.value; draw(); });
      });
      A.acts(root, {
        'new': function () { A.openBusiness(null); },
        all: function () { st.all = true; draw(); },
        edit: function (id) { A.openBusiness(id); },
        star: function (id) { CH.setFeatured(id, !CH.isFeatured(id), A.actor()); },
        csv: function () {
          A.exportCSV('cahaba-heights-businesses.csv', rows(), [
            { key: 'name', label: 'Name' }, { label: 'Category', get: function (b) { return CH.category(b.category).name; } }, { key: 'subcategory', label: 'Type' },
            { key: 'address', label: 'Address' }, { key: 'phone', label: 'Phone' }, { key: 'website', label: 'Website' }, { key: 'instagram', label: 'Instagram' }, { key: 'facebook', label: 'Facebook' },
            { label: 'Association member', get: function (b) { return b.member ? 'Yes' : 'No'; } }, { label: 'Takes part in events', get: function (b) { return b.eventPartner ? 'Yes' : 'No'; } }, { key: 'partnerNote', label: 'Events' }, { label: 'Listing status', get: function (b) { return b.status; } },
            { label: 'Hours', get: function (b) { return A.hoursText(b.hours).replace(/\n/g, '; '); } }, { key: 'lat', label: 'Latitude' }, { key: 'lng', label: 'Longitude' }
          ]);
        }
      });
      if (A.intent && A.intent.open === 'new-business') { A.intent = null; A.openBusiness(null); }
      else if (A.intent && A.intent.open === 'business') { var id = A.intent.id; A.intent = null; A.openBusiness(id); }
    }
  };

  /* ====================================================================
   * Approvals
   * ==================================================================== */
  var FIELD = { eventPartner: 'Takes part in events', partnerNote: 'Events', name: 'Name', category: 'Category', subcategory: 'Type of business', description: 'Description', address: 'Address', phone: 'Phone', website: 'Website', instagram: 'Instagram', facebook: 'Facebook', hours: 'Hours', logo: 'Logo', photos: 'Photographs', since: 'In business since' };
  function showVal(key, v) {
    if (key === 'hours') return '<span style="white-space:pre-line">' + esc(A.hoursText(v)) + '</span>';
    if (key === 'category') return esc(CH.category(v).name);
    if (key === 'logo') { var s = CH.img(v); return s ? '<img src="' + esc(s) + '" alt="Logo" style="object-fit:contain;background:#fff">' : '<span class="dk-sub">None</span>'; }
    if (key === 'photos') {
      var arr = (v || []).map(function (p) { return CH.img(typeof p === 'string' ? p : p.src); }).filter(Boolean);
      return arr.length ? arr.map(function (s) { return '<img src="' + esc(s) + '" alt="">'; }).join('') + '<span class="dk-sub">' + (v || []).length + ' photograph' + ((v || []).length === 1 ? '' : 's') + '</span>' : '<span class="dk-sub">None</span>';
    }
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    if (v == null || v === '') return '<span class="dk-sub">Empty</span>';
    return esc(typeof v === 'object' ? JSON.stringify(v) : v);
  }
  function decided(rec) { return rec.decidedAt ? '<span class="dk-sub">' + esc(A.ago(rec.decidedAt)) + (rec.decidedBy ? ' by ' + esc(rec.decidedBy) : '') + (rec.reason ? '. Reason: ' + esc(rec.reason) : '') + '</span>' : ''; }
  function stamp(rec, status, reason) { rec.status = status; rec.decidedAt = U.nowISO(); rec.decidedBy = A.actor(); if (reason) rec.reason = reason; return rec; }
  function dl(pairs) { return '<dl>' + pairs.filter(function (p) { return p[1]; }).map(function (p) { return '<dt>' + esc(p[0]) + '</dt><dd>' + p[1] + '</dd>'; }).join('') + '</dl>'; }
  function approveBtns(id, kind, twoWay) {
    var can = A.canPublish(kind === 'event' ? 'events' : 'businesses');
    return '<div class="dk-btnrow">' +
      (twoWay ? A.btn('Approve and publish', kind + '-publish', { id: id, cls: 'dk-btn--publish', disabled: !can }) + A.btn('Approve as a draft', kind + '-draft', { id: id }) : A.btn(kind === 'edit' ? 'Approve changes' : 'Approve and publish', kind + '-publish', { id: id, cls: 'dk-btn--publish', disabled: !can })) +
      A.btn('Decline', kind + '-decline', { id: id, cls: 'dk-btn--danger' }) + '</div>';
  }

  A.views.applications = {
    render: function (root, param) {
      var role = A.role(), c = A.counts();
      var tabs = [['business', 'Business applications', c.applications], ['listing', 'Listing changes', c.edits], ['promotions', 'Promotions', c.promos], ['events', 'Event submissions', c.eventSubs]];
      if (role === 'events') tabs = tabs.filter(function (t) { return t[0] === 'events'; });
      var tab = tabs.some(function (t) { return t[0] === param; }) ? param : (A.state.apprTab && tabs.some(function (t) { return t[0] === A.state.apprTab; }) ? A.state.apprTab : tabs[0][0]);
      A.state.apprTab = tab;
      var html = A.head('Approvals', 'Nothing a merchant or a visitor sends in reaches the website until someone here approves it.') +
        '<div class="dk-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" class="dk-tab" role="tab" aria-selected="' + (t[0] === tab) + '" data-act="tab" data-id="' + t[0] + '">' + t[1] + (t[2] ? '<span class="dk-count">' + t[2] + '</span>' : '') + '</button>'; }).join('') + '</div>';

      var pending = [], done = [];
      var split = function (arr) { (arr || []).forEach(function (x) { (x.status === 'pending' ? pending : done).push(x); }); };
      var cards = '', history = '';

      if (tab === 'business') {
        split(CH.list('applications'));
        cards = pending.map(function (a) {
          var d = a.data || {};
          return '<article class="ad-approval"><div class="ad-approval__top"><h3>' + esc(d.name) + '</h3>' + A.sampleTag(a) + (a.wantsMembership ? Desk.badge('Wants to join the association', 'blue') : '') + '<span class="dk-sub" style="margin-left:auto">Sent ' + esc(A.ago(a.submitted)) + '</span></div>' +
            dl([['Category', A.catCell(d.category) + (d.subcategory ? ', ' + esc(d.subcategory) : '')], ['Description', esc(d.description)], ['Address', esc(d.address)], ['Phone', esc(d.phone)], ['Website', d.website ? '<a href="' + esc(d.website) + '" target="_blank" rel="noopener">' + esc(d.website) + '</a>' : ''], ['Contact', esc([d.contactName, d.contactEmail].filter(Boolean).join(', '))]]) +
            approveBtns(a.id, 'app', true) + '</article>';
        }).join('');
        history = done.map(function (a) { return '<li><div><b style="font-weight:600">' + esc((a.data || {}).name) + '</b>' + decided(a) + '</div>' + Desk.statusBadge(a.status) + '</li>'; }).join('');
      } else if (tab === 'listing') {
        split(CH.list('merchantEdits'));
        cards = pending.map(function (e) {
          var b = A.biz(e.bizId) || { name: e.bizId };
          var keys = Object.keys(e.changes || {});
          return '<article class="ad-approval"><div class="ad-approval__top"><h3>' + esc(b.name) + '</h3>' + Desk.badge(e.kind === 'photos' ? 'Photographs' : 'Listing details') + '<span class="dk-sub" style="margin-left:auto">Sent ' + esc(A.ago(e.submitted)) + (e.by ? ' by ' + esc(e.by) : '') + '</span></div>' +
            '<table class="ad-diff"><thead><tr><th>Field</th><th>On the website now</th><th>Requested</th></tr></thead><tbody>' + keys.map(function (k) { return '<tr><td>' + esc(FIELD[k] || k) + '</td><td class="' + (k === 'photos' || k === 'logo' || k === 'hours' ? '' : 'ad-was') + '">' + showVal(k, b[k]) + '</td><td class="ad-now">' + showVal(k, e.changes[k]) + '</td></tr>'; }).join('') + '</tbody></table>' +
            approveBtns(e.id, 'edit', false) + '</article>';
        }).join('');
        history = done.map(function (e) { return '<li><div><b style="font-weight:600">' + esc(A.bizName(e.bizId)) + '</b> <span class="dk-sub" style="display:inline">' + esc(Object.keys(e.changes || {}).map(function (k) { return FIELD[k] || k; }).join(', ')) + '</span>' + decided(e) + '</div>' + Desk.statusBadge(e.status) + '</li>'; }).join('');
      } else if (tab === 'promotions') {
        CH.list('promos').forEach(function (p) { if (p.status === 'pending') pending.push(p); else if (p.status === 'declined' || p.decidedAt) done.push(p); });
        cards = pending.map(function (p) {
          return '<article class="ad-approval"><div class="ad-approval__top"><h3>' + esc(p.title) + '</h3>' + A.sampleTag(p) + (p.seasonal ? Desk.badge('Seasonal', 'gold') : '') + '<span class="dk-sub" style="margin-left:auto">' + esc(A.bizName(p.bizId)) + '</span></div>' +
            dl([['Details', esc(p.detail)], ['Runs', esc((p.starts ? U.fmtDate(p.starts, 'short') : 'Now') + ' to ' + (p.ends ? U.fmtDate(p.ends, 'short') : 'no end date'))]]) + approveBtns(p.id, 'promo', false) + '</article>';
        }).join('');
        history = done.map(function (p) { return '<li><div><b style="font-weight:600">' + esc(p.title) + '</b><span class="dk-sub">' + esc(A.bizName(p.bizId)) + '</span>' + decided(p) + '</div>' + Desk.statusBadge(p.status === 'published' ? 'approved' : p.status) + '</li>'; }).join('');
      } else {
        split(CH.list('eventSubmissions'));
        cards = pending.map(function (x) {
          var d = x.data || {};
          return '<article class="ad-approval"><div class="ad-approval__top"><h3>' + esc(d.name) + '</h3>' + A.sampleTag(x) + (x.bizId ? Desk.badge('From ' + A.bizName(x.bizId), 'blue') : Desk.badge('Public form')) + '<span class="dk-sub" style="margin-left:auto">Sent ' + esc(A.ago(x.submitted)) + '</span></div>' +
            dl([['What', esc(d.summary)], ['When', esc(d.start ? U.fmtRange(d.start, d.end) : 'No date given')], ['Where', esc([d.locationName, d.address].filter(Boolean).join(', '))], ['Contact', esc([d.contactName, d.contactEmail].filter(Boolean).join(', '))]]) +
            approveBtns(x.id, 'event', true) + '</article>';
        }).join('');
        history = done.map(function (x) { return '<li><div><b style="font-weight:600">' + esc((x.data || {}).name) + '</b>' + decided(x) + '</div>' + Desk.statusBadge(x.status) + '</li>'; }).join('');
      }

      html += '<section class="dk-card"><div class="dk-card__head"><h2>Waiting for a decision</h2><span class="ad-count">' + pending.length + ' waiting</span></div><div class="dk-card__body dk-card__body--flush">' +
        (cards || '<div class="dk-empty"><b>Nothing is waiting</b><span>New submissions show here the moment they are sent.</span></div>') + '</div></section>' +
        (history ? '<section class="dk-card"><div class="dk-card__head"><h2>Already decided</h2></div><div class="dk-card__body dk-card__body--flush"><ul class="ad-list">' + history + '</ul></div></section>' : '');
      root.innerHTML = html;

      function approveApp(id, status) {
        var a = CH.find('applications', id); if (!a) return;
        var d = a.data || {}, bid = A.uniqueId('businesses', d.name);
        CH.save('applications', stamp(a, 'approved'), { action: false, silent: true });
        CH.save('businesses', {
          id: bid, name: String(d.name || '').replace(/\s*\(sample\)\s*$/i, a.sample ? ' (sample)' : ''), category: d.category || 'shopping', subcategory: d.subcategory || '', description: d.description || '', address: d.address || '', phone: d.phone || '',
          website: d.website || '', instagram: d.instagram || '', facebook: d.facebook || '', hours: d.hours || null, since: '', lat: null, lng: null, logo: '', photos: [],
          member: false, memberSource: '', owner: { name: d.contactName || '', email: d.contactEmail || '' },
          membership: { status: a.wantsMembership ? 'invited' : 'none', tier: '', since: '', renews: '' }, status: status, sample: !!a.sample
        }, { actor: A.actor(), action: status === 'published' ? 'Approved and published a business application' : 'Approved a business application as a draft' });
        if (status === 'published') A.published('business.html?b=' + encodeURIComponent(bid), 'Approved and published. Add hours, photographs and a map pin next.');
        else Desk.toast('Approved as a draft. Finish the listing, then publish.');
        A.openBusiness(bid);
      }
      function approveEvent(id, status) {
        var x = CH.find('eventSubmissions', id); if (!x) return;
        var d = x.data || {}, eid = A.uniqueId('events', d.name), biz = x.bizId ? A.biz(x.bizId) : null;
        CH.save('eventSubmissions', stamp(x, 'approved'), { action: false, silent: true });
        CH.save('events', {
          id: eid, name: d.name || 'Untitled event', category: d.category || 'community', sample: !!x.sample, status: status, summary: d.summary || '', body: d.summary ? [d.summary] : [],
          start: d.start || null, end: d.end || null, dateText: d.start ? '' : 'Date to be announced', recurrence: null,
          location: { name: d.locationName || (biz ? biz.name : ''), address: d.address || (biz ? biz.address : ''), lat: biz ? biz.lat : null, lng: biz ? biz.lng : null },
          photos: [], schedule: [], participants: x.bizId ? [x.bizId] : [], sponsors: [], registration: { type: 'none', url: '', label: '', price: '' },
          vendorApps: { open: false, deadline: '' }, series: '', history: [], workspace: { tasks: [], vendors: [], sponsors: [], participants: [] }
        }, { actor: A.actor(), action: status === 'published' ? 'Approved and published an event submission' : 'Approved an event submission as a draft' });
        if (status === 'published') A.published('event.html?e=' + encodeURIComponent(eid), 'Approved and published');
        else Desk.toast('Approved as a draft. Open it under Events to finish and publish.');
      }
      function decline(coll, id, what) {
        A.askText({ title: 'Decline this ' + what + '?', label: 'Reason (optional)', hint: 'The sender sees this note.', confirmLabel: 'Decline', danger: true }).then(function (reason) {
          if (reason === null) return;
          var r = CH.find(coll, id); if (!r) return;
          CH.save(coll, stamp(r, 'declined', reason), { actor: A.actor(), action: 'Declined a ' + what });
          Desk.toast('Declined');
        });
      }
      A.acts(root, {
        tab: function (id) { A.state.apprTab = id; if (location.hash !== '#/applications/' + id) location.hash = '#/applications/' + id; else A.render(true); },
        'app-publish': function (id) { approveApp(id, 'published'); },
        'app-draft': function (id) { approveApp(id, 'draft'); },
        'app-decline': function (id) { decline('applications', id, 'business application'); },
        'edit-publish': function (id) {
          var e = CH.find('merchantEdits', id), b = e && A.biz(e.bizId);
          if (!e) return;
          if (!b) { Desk.toast('That business is no longer in the directory.', { bad: true }); return; }
          Object.keys(e.changes || {}).forEach(function (k) { b[k] = U.clone(e.changes[k]); });
          CH.save('merchantEdits', stamp(e, 'approved'), { action: false, silent: true });
          CH.save('businesses', b, { actor: A.actor(), action: 'Approved a listing change' });
          if (b.status === 'published') A.published('business.html?b=' + encodeURIComponent(b.id), 'Approved. The listing is updated.');
          else Desk.toast('Approved. The listing is updated but still a draft.');
        },
        'edit-decline': function (id) { decline('merchantEdits', id, 'listing change'); },
        'promo-publish': function (id) {
          var p = CH.find('promos', id); if (!p) return;
          p.approved = true;   /* the merchant portal lists approved promotions under "Recent decisions" */
          CH.save('promos', stamp(p, 'published'), { actor: A.actor(), action: 'Approved a promotion' });
          A.published('business.html?b=' + encodeURIComponent(p.bizId), 'Approved and published');
        },
        'promo-decline': function (id) { decline('promos', id, 'promotion'); },
        'event-publish': function (id) { approveEvent(id, 'published'); },
        'event-draft': function (id) { approveEvent(id, 'draft'); },
        'event-decline': function (id) { decline('eventSubmissions', id, 'event submission'); }
      });
    }
  };

  /* ====================================================================
   * Promotions
   * ==================================================================== */
  A.openPromo = function (id) {
    var existing = id ? CH.find('promos', id) : null, isNew = !existing;
    var t = U.todayISO();
    var p = existing ? U.clone(existing) : { id: '', bizId: '', title: '', detail: '', starts: t, ends: '', status: 'draft', seasonal: false };
    var bizOpts = [['', 'Choose a business']].concat(CH.list('businesses').slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (b) { return [b.id, b.name]; }));
    var s = A.sheet({
      title: isNew ? 'Add a promotion' : 'Edit promotion',
      body: '<div class="dk-grid">' + f.select('bizId', 'Business', bizOpts, p.bizId, { span: true }) + f.text('title', 'Headline', p.title, { span: true, placeholder: 'Gift wrap on the house' }) +
        f.area('detail', 'Details', p.detail, { span: true, rows: 3 }) + f.text('starts', 'Starts', p.starts, { type: 'date' }) + f.text('ends', 'Ends', p.ends, { type: 'date', hint: 'Leave empty for no end date.' }) +
        f.check('seasonal', 'Show in the seasonal promotions on the homepage', p.seasonal, { span: true }) + '</div>' +
        (p.sample ? '<div class="dk-demo-note"><span><strong>Sample promotion.</strong> Made up for the demonstration.</span></div>' : ''),
      footer: (isNew ? '' : '<button type="button" class="dk-btn dk-btn--danger ad-foot-left" data-remove>Remove</button>') + '<button type="button" class="dk-btn" data-draft>' + (p.status === 'published' ? 'Unpublish' : 'Save draft') + '</button><button type="button" class="dk-btn dk-btn--publish" data-publish>Publish</button>'
    });
    function commit(status) {
      var v = Desk.read(s.body);
      if (!v.bizId || !v.title) { Desk.toast('Choose the business and add a headline.', { bad: true }); return; }
      Object.assign(p, v, { status: status });
      CH.save('promos', p, { actor: A.actor(), action: status === 'published' ? 'Published a promotion' : 'Saved a promotion draft' });
      s.close();
      if (status === 'published') A.published('business.html?b=' + encodeURIComponent(p.bizId)); else Desk.toast('Draft saved');
    }
    s.foot.querySelector('[data-publish]').addEventListener('click', function () { commit('published'); });
    s.foot.querySelector('[data-draft]').addEventListener('click', function () { commit('draft'); });
    var rm = s.foot.querySelector('[data-remove]');
    if (rm) rm.addEventListener('click', function () {
      Desk.confirm({ title: 'Remove this promotion?', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { CH.remove('promos', p.id, { actor: A.actor(), action: 'Removed a promotion' }); s.close(); Desk.toast('Removed'); } });
    });
  };

  A.views.promotions = {
    render: function (root) {
      var list = CH.list('promos').slice().sort(function (a, b) { return String(b.starts || '').localeCompare(String(a.starts || '')); });
      var t = U.todayISO();
      var state = function (p) {
        if (p.status === 'pending') return Desk.statusBadge('pending');
        if (p.status === 'declined') return Desk.statusBadge('declined');
        if (p.status !== 'published') return Desk.statusBadge('draft');
        if (p.ends && p.ends < t) return Desk.badge('Ended');
        if (p.starts && p.starts > t) return Desk.badge('Scheduled', 'blue');
        return Desk.badge('Showing now', 'green');
      };
      root.innerHTML = A.head('Promotions', 'Offers from Heights merchants. A promotion shows on the business listing, and on the homepage when it is marked seasonal.',
        A.btn('Add a promotion', 'new', { icon: 'plus', cls: 'dk-btn--primary' })) +
        '<section class="dk-card"><div class="dk-card__body dk-card__body--flush">' + A.table([
          { label: 'Promotion', bare: true, get: function (p) { return '<button type="button" class="dk-rowlink" data-act="edit" data-id="' + esc(p.id) + '">' + esc(p.title) + '</button>' + A.sampleTag(p) + '<span class="dk-sub">' + esc(A.bizName(p.bizId)) + '</span>'; } },
          { label: 'Runs', get: function (p) { return esc((p.starts ? U.fmtDate(p.starts, 'md') : 'Now') + ' to ' + (p.ends ? U.fmtDate(p.ends, 'short') : 'no end date')); } },
          { label: 'Homepage', get: function (p) { return p.seasonal ? Desk.badge('Seasonal', 'gold') : '<span class="dk-sub">Listing only</span>'; } },
          { label: 'Status', get: state },
          { label: '', cls: 'dk-actions', get: function (p) { return (p.status === 'pending' ? A.btn('Approve', 'approve', { id: p.id, cls: 'dk-btn--sm dk-btn--publish' }) + ' ' : '') + A.btn('Edit', 'edit', { id: p.id, cls: 'dk-btn--sm' }); } }
        ], list, '<b>No promotions yet</b><span>Add one here, or approve one a merchant sends from the portal.</span>') + '</div></section>';
      A.acts(root, {
        'new': function () { A.openPromo(null); },
        edit: function (id) { A.openPromo(id); },
        approve: function (id) { var p = CH.find('promos', id); if (!p) return; p.status = 'published'; p.decidedAt = U.nowISO(); p.decidedBy = A.actor(); CH.save('promos', p, { actor: A.actor(), action: 'Approved a promotion' }); A.published('business.html?b=' + encodeURIComponent(p.bizId), 'Approved and published'); }
      });
    }
  };
})();
