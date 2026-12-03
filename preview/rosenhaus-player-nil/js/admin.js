/* Athlete dashboard (demo). Reads and writes the same local Store the public
 * site uses, so edits here show up on the site after a reload. */
(function () {
  var W = Store.config();           // working copy being edited
  var view = (location.hash || '#overview').slice(1);
  var main = document.getElementById('view');
  var filt = { q: '', status: '' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function num(n) { return Number(n).toLocaleString('en-US'); }
  function when(iso) { return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  function day(iso) { return iso ? new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : 'No date given'; }
  function get(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, W); }
  function set(path, val) { var p = path.split('.'), last = p.pop(), o = p.reduce(function (o, k) { return o[k]; }, W); o[last] = val; }
  function demoBadge(r) { return r.demo ? '<span class="tag tag--demo">Demo record</span>' : '<span class="tag tag--new">Submitted here</span>'; }
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2800); }

  var NAV = [
    ['overview', 'Overview'], ['pipeline', 'NIL opportunities'], ['bookings', 'Bookings'], ['inbox', 'Inbox'],
    ['profile', 'Player profile'], ['content', 'Content'], ['sponsorship', 'Brand and sponsorship'], ['mediakit', 'Media kit'], ['merch', 'Merchandise']
  ];

  /* ---------- editing engine ---------- */
  function input(path, label, type, opts) {
    var v = get(path), id = 'i-' + path.replace(/\./g, '-'), ctl;
    type = type || 'text';
    if (type === 'area') ctl = '<textarea id="' + id + '" data-bind="' + path + '" rows="' + ((opts && opts.rows) || 3) + '">' + esc(v) + '</textarea>';
    else if (type === 'lines') ctl = '<textarea id="' + id + '" data-bind="' + path + '" data-kind="lines" rows="' + Math.max(3, (v || []).length + 1) + '">' + esc((v || []).join('\n')) + '</textarea><p class="hint">One per line.</p>';
    else if (type === 'select') ctl = '<div class="sel"><select id="' + id + '" data-bind="' + path + '">' + opts.options.map(function (o) { var val = o.v != null ? o.v : o, lab = o.l != null ? o.l : o; return '<option value="' + esc(val) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join('') + '</select></div>';
    else if (type === 'check') return '<label class="chk"><input type="checkbox" id="' + id + '" data-bind="' + path + '" data-kind="check"' + (v ? ' checked' : '') + '> ' + label + '</label>';
    else if (type === 'color') ctl = '<div class="clr"><input type="color" id="' + id + '" data-bind="' + path + '" value="' + esc(v) + '"><span data-clr-val>' + esc(v) + '</span>' + ['#C6FF1A', '#FF5A1F', '#19C2FF', '#FFD21A', '#FF2E7E', '#FFFFFF'].map(function (c) { return '<button type="button" class="sw" style="background:' + c + '" data-swatch="' + c + '" aria-label="Use ' + c + '"></button>'; }).join('') + '</div>';
    else ctl = '<input id="' + id + '" type="' + (type === 'number' ? 'number' : type) + '" data-bind="' + path + '"' + (type === 'number' ? ' data-kind="number"' : '') + ' value="' + esc(v) + '">';
    return '<div class="f' + (opts && opts.wide ? ' f--wide' : '') + '"><label for="' + id + '">' + label + '</label>' + ctl + '</div>';
  }
  function list(path, title, schema, blank, hint) {
    var arr = get(path) || [];
    return '<fieldset class="lst"><legend>' + title + '</legend>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + arr.map(function (item, i) {
      return '<div class="lst__i"><div class="grid">' + schema.map(function (s) { return input(path + '.' + i + '.' + s[0], s[1], s[2], s[3]); }).join('') + '</div><button type="button" class="btn btn--ghost btn--sm" data-rm="' + path + '" data-i="' + i + '">Remove</button></div>';
    }).join('') + '<button type="button" class="btn btn--line btn--sm" data-add="' + path + '" data-blank="' + esc(JSON.stringify(blank)) + '">Add ' + title.toLowerCase().replace(/ies$/, 'y').replace(/s$/, '') + '</button></fieldset>';
  }
  function card(title, body, note) { return '<section class="card"><h2>' + title + '</h2>' + (note ? '<p class="hint">' + note + '</p>' : '') + body + '</section>'; }
  function saveBar(sections, link) {
    return '<div class="save"><button type="button" class="btn btn--pri" data-save="' + sections.join(',') + '">Save changes</button><a class="btn btn--line" href="../' + (link || '') + '" target="_blank" rel="noopener">View on site</a><span class="save__msg" data-save-msg role="status"></span></div>';
  }
  function imgOptions() { return (W.library || []).map(function (n) { return { v: n, l: n }; }); }

  /* ---------- views ---------- */
  var V = {};

  V.overview = function () {
    var inq = Store.list('inquiries'), bk = Store.list('bookings'), cl = Store.list('cartlog'), vis = Store.visits();
    var total = vis.reduce(function (a, b) { return a + b; }, 0), max = Math.max.apply(null, vis);
    var newInq = inq.filter(function (r) { return r.status === 'New Inquiry'; }).length;
    var openBk = bk.filter(function (r) { return r.status === 'Requested' || r.status === 'In Review'; }).length;
    var feat = W.highlights.filter(function (h) { return h.id === W.home.featuredHighlight; })[0];
    var ev = W.events.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 3);
    return '<h1>Overview</h1>' +
      '<div class="kpis">' +
      '<a class="kpi" href="#pipeline"><b>' + newInq + '</b><span>new sponsorship ' + (newInq === 1 ? 'request' : 'requests') + '</span><em>' + inq.length + ' in the pipeline</em></a>' +
      '<a class="kpi" href="#bookings"><b>' + openBk + '</b><span>appearance ' + (openBk === 1 ? 'request' : 'requests') + ' to answer</span><em>' + bk.length + ' total</em></a>' +
      '<a class="kpi" href="#merch"><b>' + cl.length + '</b><span>merch cart actions</span><em>demo cart, no sales</em></a>' +
      '<div class="kpi kpi--sim"><b>' + num(total) + '</b><span>site visits, last 14 days</span><em>simulated, not measured</em></div></div>' +
      '<div class="cols">' +
      card('Website visits <span class="tag tag--demo">Simulated data</span>', '<div class="bars" role="img" aria-label="Simulated daily visits for the last 14 days">' + vis.map(function (v) { return '<i style="height:' + Math.round(v / max * 100) + '%" title="' + v + '"></i>'; }).join('') + '</div><p class="hint">Example numbers to show the layout. A live site would read these from an analytics service.</p>') +
      card('Recent inquiries', '<ul class="rows">' + inq.slice(0, 5).map(function (r) { return '<li><button type="button" data-inq="' + esc(r.id) + '"><b>' + esc(r.company) + '</b><span>' + esc(r.category) + '</span></button><span class="st" data-s="' + esc(r.status) + '">' + esc(r.status) + '</span></li>'; }).join('') + '</ul><a class="lnk" href="#pipeline">Open the pipeline</a>') +
      card('Upcoming events', ev.length ? '<ul class="rows">' + ev.map(function (e) { return '<li><div><b>' + esc(e.title) + '</b><span>' + esc(e.place) + '</span></div><span>' + day(e.date) + '</span></li>'; }).join('') + '</ul><a class="lnk" href="#content">Edit events</a>' : '<p class="hint">No events yet. Add one under Content.</p>') +
      card('Featured content', '<p><b>' + esc(feat ? feat.title : 'None chosen') + '</b></p><p class="hint">Shown first on the home page and the highlights page.</p><a class="lnk" href="#content">Change featured highlight</a>') +
      '</div>';
  };

  function inqFiltered() {
    var q = filt.q.toLowerCase();
    return Store.list('inquiries').filter(function (r) {
      return (!q || (r.company + ' ' + r.contact).toLowerCase().indexOf(q) > -1) && (!filt.status || r.status === filt.status);
    });
  }
  V.pipeline = function () {
    var all = inqFiltered(), S = Store.statuses;
    var cols = (filt.status ? [filt.status] : S).map(function (s) {
      var items = all.filter(function (r) { return r.status === s; });
      return '<section class="col" aria-label="' + s + '"><h2>' + s + ' <span>' + items.length + '</span></h2>' + (items.length ? items.map(function (r) {
        var i = S.indexOf(r.status);
        return '<article class="ticket"><button type="button" class="ticket__open" data-inq="' + esc(r.id) + '"><b>' + esc(r.company) + '</b><span>' + esc(r.category) + '</span><span class="ticket__b">' + esc(r.budget || 'No budget given') + '</span></button><div class="ticket__ft">' + demoBadge(r) + '<span class="mv"><button type="button" data-mv="' + esc(r.id) + ',-1"' + (i === 0 ? ' disabled' : '') + ' aria-label="Move ' + esc(r.company) + ' back a stage">&larr;</button><button type="button" data-mv="' + esc(r.id) + ',1"' + (i === S.length - 1 ? ' disabled' : '') + ' aria-label="Move ' + esc(r.company) + ' forward a stage">&rarr;</button></span></div></article>';
      }).join('') : '<p class="empty">Nothing here.</p>') + '</section>';
    }).join('');
    return '<h1>NIL opportunities</h1><p class="sub">Every brand inquiry from the site lands in New Inquiry. Open a card for details and notes, or use the arrows to move it along.</p>' +
      '<div class="tools"><div class="f"><label for="q">Search company or contact</label><input id="q" type="search" value="' + esc(filt.q) + '" data-q></div><div class="f"><label for="fs">Status</label><div class="sel"><select id="fs" data-fs><option value="">All statuses</option>' + S.map(function (s) { return '<option' + (filt.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div><p class="tools__n">' + all.length + ' of ' + Store.list('inquiries').length + ' shown</p></div>' +
      '<div class="board' + (filt.status ? ' board--one' : '') + '">' + cols + '</div>';
  };

  V.bookings = function () {
    var all = Store.list('bookings');
    return '<h1>Bookings</h1><p class="sub">Appearance requests sent from the site.</p>' + (all.length ? '<div class="stack">' + all.map(function (r) {
      return '<article class="card bk"><div class="bk__hd"><div><h2>' + esc(r.type) + '</h2><p><b>' + esc(r.org) + '</b>, ' + esc(r.contact) + '</p></div>' + demoBadge(r) + '</div>' +
        '<dl class="dl"><div><dt>Event date</dt><dd>' + day(r.date) + '</dd></div><div><dt>Location</dt><dd>' + esc(r.location) + '</dd></div><div><dt>Audience</dt><dd>' + esc(r.audience || 'Not given') + '</dd></div><div><dt>Email</dt><dd>' + esc(r.email) + '</dd></div><div><dt>Phone</dt><dd>' + esc(r.phone || 'Not given') + '</dd></div><div><dt>Received</dt><dd>' + when(r.ts) + '</dd></div></dl><p>' + esc(r.details) + '</p>' +
        '<div class="grid"><div class="f"><label for="bs-' + esc(r.id) + '">Booking status</label><div class="sel"><select id="bs-' + esc(r.id) + '" data-bstatus="' + esc(r.id) + '">' + Store.bookingStatuses.map(function (s) { return '<option' + (r.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="f"><label for="bd-' + esc(r.id) + '">Event date</label><input type="date" id="bd-' + esc(r.id) + '" value="' + esc(r.date) + '" data-bdate="' + esc(r.id) + '"></div></div>' +
        notes(r, 'bookings') + '</article>';
    }).join('') + '</div>' : '<p class="empty">No requests yet. Submit the form on the Appearances page to see one arrive.</p>');
  };
  function notes(r, key) {
    return '<div class="notes"><h3>Internal notes</h3>' + ((r.notes || []).length ? '<ul>' + r.notes.map(function (n) { return '<li><span>' + when(n.ts) + '</span>' + esc(n.text) + '</li>'; }).join('') + '</ul>' : '<p class="hint">No notes yet.</p>') +
      '<div class="notes__add"><label class="sr" for="n-' + esc(r.id) + '">Add a note</label><textarea id="n-' + esc(r.id) + '" rows="2" placeholder="Add a note for the team"></textarea><button type="button" class="btn btn--line btn--sm" data-note="' + key + ',' + esc(r.id) + '">Add note</button></div></div>';
  }

  V.inbox = function () {
    var m = Store.list('messages'), s = Store.list('subscribers');
    return '<h1>Inbox</h1><p class="sub">Media requests and fan messages from the Contact page, and newsletter sign-ups.</p><div class="cols">' +
      card('Messages', m.length ? '<ul class="msgs">' + m.map(function (r) { return '<li><div class="msgs__hd"><b>' + esc(r.name) + '</b><span class="tag">' + esc(r.path || 'Message') + '</span>' + demoBadge(r) + '</div><p>' + esc(r.message) + '</p><p class="hint">' + esc(r.email) + (r.outlet ? ', ' + esc(r.outlet) : '') + ', ' + when(r.ts) + '</p></li>'; }).join('') + '</ul>' : '<p class="empty">No messages.</p>') +
      card('Newsletter sign-ups <span class="tag tag--demo">Not connected to an email provider</span>', s.length ? '<ul class="rows">' + s.map(function (r) { return '<li><div><b>' + esc(r.email) + '</b><span>' + when(r.ts) + '</span></div>' + demoBadge(r) + '</li>'; }).join('') + '</ul>' : '<p class="empty">No sign-ups.</p>') + '</div>';
  };

  V.profile = function () {
    return '<h1>Player profile</h1><p class="sub">These details drive the hero, the profile page, the media kit and the page titles.</p>' +
      card('Identity', '<div class="grid">' + input('athlete.first', 'First name') + input('athlete.last', 'Last name') + input('athlete.number', 'Number') + input('athlete.position', 'Position') + input('athlete.classYear', 'Class') + input('athlete.height', 'Height') + input('athlete.weight', 'Weight') + input('athlete.hometown', 'Hometown') + '</div>') +
      card('Personal branding', '<div class="grid">' + input('brand.accent', 'Accent colour', 'color') + input('brand.mark', 'Logo mark (leave empty to use initials and number)') + input('home.heroImage', 'Hero photo', 'select', { options: imgOptions() }) + '</div><div class="prev" data-prev></div>', 'The accent colour repaints buttons, numbers and highlights across the whole site.') +
      card('Biography', '<div class="grid">' + input('athlete.shortBio', 'Short biography', 'area', { wide: 1, rows: 3 }) + input('athlete.bio', 'Full biography paragraphs', 'lines', { wide: 1 }) + input('athlete.background', 'Football background', 'area', { wide: 1 }) + input('athlete.accomplishments', 'Accomplishments', 'lines', { wide: 1 }) + input('athlete.interests', 'Interests', 'lines', { wide: 1 }) + '</div>') +
      card('Social media', list('audience.platforms', 'Platforms', [['name', 'Platform'], ['handle', 'Handle'], ['followers', 'Followers', 'number'], ['url', 'Profile link', 'url']], { name: '', handle: '', followers: 0, url: '' }, 'Leave the link empty to show the handle without linking out.')) +
      card('Season statistics', list('seasons', 'Seasons', [['year', 'Season'], ['cls', 'Class'], ['games', 'Games', 'number'], ['rec', 'Receptions', 'number'], ['yds', 'Yards', 'number'], ['td', 'Touchdowns', 'number']], { year: '', cls: '', games: 0, rec: 0, yds: 0, td: 0 }, 'Career totals and yards per catch are calculated for you.')) +
      card('Photos', '<div class="lib">' + (W.library || []).map(function (n) { return '<figure><img src="../img/' + esc(n) + '-sm.webp" alt="" loading="lazy"><figcaption>' + esc(n) + '</figcaption></figure>'; }).join('') + '</div>', 'The demo ships with six stand-in photos. A production build adds upload here, stored with the site.') +
      saveBar(['athlete', 'brand', 'home', 'audience', 'seasons'], 'profile/');
  };

  V.content = function () {
    var vids = W.highlights.map(function (h) { return { v: h.id, l: h.title }; });
    return '<h1>Content</h1><p class="sub">Homepage text, highlights, news and events.</p>' +
      card('Homepage', '<div class="grid">' + input('home.line2', 'Hero second line') + input('home.intro', 'Hero introduction') + input('home.featuredHighlight', 'Featured highlight', 'select', { options: vids }) + input('home.heroImage', 'Hero photo', 'select', { options: imgOptions() }) + '</div>') +
      card('Highlights and gallery', list('highlights', 'Highlights', [['title', 'Title'], ['type', 'Type', 'select', { options: [{ v: 'video', l: 'Video' }, { v: 'photo', l: 'Photo' }] }], ['cat', 'Category'], ['length', 'Length (video)'], ['img', 'Image', 'select', { options: imgOptions() }], ['url', 'Video link', 'url']], { id: '', type: 'video', cat: 'Plays', title: 'New highlight', length: '0:30', img: 'lights', note: '', url: '' })) +
      card('News posts', list('news', 'Posts', [['date', 'Date', 'date'], ['title', 'Headline'], ['text', 'Text', 'area', { wide: 1 }]], { id: '', date: new Date().toISOString().slice(0, 10), title: 'New post', text: '' })) +
      card('Upcoming events', list('events', 'Events', [['date', 'Date', 'date'], ['title', 'Event'], ['place', 'Place'], ['kind', 'Type']], { id: '', date: new Date().toISOString().slice(0, 10), title: 'New event', place: '', kind: 'Community' })) +
      card('Career timeline', list('timeline', 'Moments', [['year', 'Year'], ['title', 'Title'], ['text', 'Text', 'area', { wide: 1 }]], { year: '', title: '', text: '' })) +
      card('Behind the scenes', list('behindScenes', 'Items', [['title', 'Title'], ['text', 'Text']], { title: '', text: '' })) +
      saveBar(['home', 'highlights', 'news', 'events', 'timeline', 'behindScenes'], '');
  };

  V.sponsorship = function () {
    return '<h1>Brand and sponsorship</h1><p class="sub">What businesses see on the Partnerships page.</p>' +
      card('Introduction', '<div class="grid">' + input('partnerships.intro', 'Opening paragraph', 'area', { wide: 1 }) + '</div>') +
      card('Sponsorship packages', list('partnerships.packages', 'Packages', [['name', 'Name'], ['range', 'Budget range'], ['summary', 'Summary', 'text', { wide: 1 }], ['items', 'What is included', 'lines', { wide: 1 }]], { id: '', name: 'New package', range: '', summary: '', items: [] }, 'Ranges also fill the budget menu on the inquiry form.')) +
      card('Partnership descriptions', list('partnerships.categories', 'Categories', [['title', 'Category'], ['text', 'Description', 'text', { wide: 1 }]], { title: '', text: '' })) +
      card('Active sponsors', input('partnerships.sponsorsShow', 'Show current partners on the site', 'check') + list('partnerships.sponsors', 'Sponsors', [['name', 'Brand'], ['role', 'Role']], { name: '', role: '' }, 'Logo upload is part of a production build. The demo shows names only.')) +
      card('Business contact details', '<div class="grid">' + input('contact.businessEmail', 'Partnerships email') + input('contact.mediaEmail', 'Media email') + input('contact.representation', 'Representation line') + input('contact.location', 'Availability') + input('appearanceTypes', 'Appearance types offered', 'lines', { wide: 1 }) + '</div>') +
      saveBar(['partnerships', 'contact', 'appearanceTypes'], 'partnerships/');
  };

  V.mediakit = function () {
    var sum = W.audience.ages.reduce(function (t, a) { return t + (+a.pct || 0); }, 0);
    return '<h1>Media kit</h1><p class="sub">The printable kit pulls the biography, numbers and platforms from Player profile. These are the extra pieces.</p>' +
      card('Kit content', '<div class="grid">' + input('mediaKit.headline', 'Headline', 'text', { wide: 1 }) + input('mediaKit.deliverables', 'Example campaign deliverables', 'lines', { wide: 1 }) + '</div>') +
      card('Audience profile <span class="tag tag--demo">Illustrative values</span>', '<div class="grid">' + input('audience.engagement', 'Engagement rate') + input('audience.region', 'Where the audience is') + '</div>' + list('audience.ages', 'Age groups', [['label', 'Group'], ['pct', 'Percent', 'number']], { label: '', pct: 0 }) + '<p class="hint' + (sum === 100 ? '' : ' warn') + '">Age groups add up to ' + sum + '%.' + (sum === 100 ? '' : ' They should total 100%.') + '</p>') +
      saveBar(['mediaKit', 'audience'], 'media-kit/');
  };

  V.merch = function () {
    var cl = Store.list('cartlog');
    return '<h1>Merchandise</h1><p class="sub">Catalog shown in the shop, and what visitors did with the demo cart.</p>' +
      card('Catalog', list('merch', 'Products', [['name', 'Product'], ['price', 'Price ($)', 'number'], ['collection', 'Collection'], ['kind', 'Artwork', 'select', { options: [{ v: 'tee', l: 'Tee, number' }, { v: 'tee2', l: 'Tee, route tree' }, { v: 'hoodie', l: 'Hoodie, mark' }, { v: 'hoodie2', l: 'Hoodie, accent' }, { v: 'hat', l: 'Hat' }, { v: 'photo', l: 'Signed photo' }, { v: 'helmet', l: 'Mini helmet' }, { v: 'poster', l: 'Poster' }] }], ['desc', 'Description', 'text', { wide: 1 }], ['sizes', 'Sizes', 'lines']], { id: '', name: 'New product', price: 30, kind: 'tee', collection: 'Core', desc: '', sizes: ['S', 'M', 'L', 'XL'] })) +
      saveBar(['merch'], 'shop/') +
      card('Cart activity <span class="tag tag--demo">Demo cart, no purchases</span>', cl.length ? '<div class="tw"><table><thead><tr><th>When</th><th>Action</th><th>Item</th><th>Detail</th><th></th></tr></thead><tbody>' + cl.slice(0, 30).map(function (r) { return '<tr><td>' + when(r.ts) + '</td><td>' + esc(r.action) + '</td><td>' + esc(r.item) + '</td><td>' + esc(r.detail) + '</td><td>' + demoBadge(r) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="empty">No cart activity.</p>', 'With Stripe or Shopify connected, this becomes real orders and revenue.');
  };

  /* ---------- inquiry detail ---------- */
  function openInq(id) {
    var r = Store.list('inquiries').filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var d = $('#detail');
    $('#detail-body').innerHTML = '<p>' + demoBadge(r) + ' <span class="hint">' + esc(r.id) + ', received ' + when(r.ts) + '</span></p><h2>' + esc(r.company) + '</h2>' +
      '<dl class="dl"><div><dt>Contact</dt><dd>' + esc(r.contact) + '</dd></div><div><dt>Email</dt><dd>' + esc(r.email) + '</dd></div><div><dt>Phone</dt><dd>' + esc(r.phone || 'Not given') + '</dd></div><div><dt>Category</dt><dd>' + esc(r.category) + '</dd></div><div><dt>Proposed budget</dt><dd>' + esc(r.budget || 'Not given') + '</dd></div><div><dt>Preferred date</dt><dd>' + day(r.date) + '</dd></div></dl>' +
      '<p>' + esc(r.description) + '</p>' +
      '<div class="f"><label for="d-status">Status</label><div class="sel"><select id="d-status" data-istatus="' + esc(r.id) + '">' + Store.statuses.map(function (s) { return '<option' + (r.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>' + notes(r, 'inquiries');
    if (!d.open) d.showModal();
  }

  /* ---------- render + events ---------- */
  function render(keepScroll) {
    var y = window.scrollY;
    if (!V[view]) view = 'overview';
    main.innerHTML = V[view]();
    $$('[data-nav]').forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('data-nav') === view ? 'page' : 'false'); });
    var sel = $('#navsel'); if (sel) sel.value = view;
    preview();
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }
  function preview() {
    var p = $('[data-prev]'); if (!p) return;
    var mark = (W.brand.mark || (W.athlete.first.charAt(0) + W.athlete.last.charAt(0) + W.athlete.number)).toUpperCase();
    p.innerHTML = '<div class="prev__box" style="--a:' + esc(W.brand.accent) + '"><span class="prev__mark">' + esc(mark) + '</span><span class="prev__name">' + esc(W.athlete.first + ' ' + W.athlete.last) + '</span><span class="prev__btn">Partner with ' + esc(W.athlete.first) + '</span></div>';
  }

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-bind')) {
      var k = t.getAttribute('data-kind'), v = t.value;
      if (k === 'lines') v = v.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      else if (k === 'number') v = v === '' ? 0 : Number(v);
      else if (k === 'check') v = t.checked;
      set(t.getAttribute('data-bind'), v);
      if (t.type === 'color') { var s = t.parentNode.querySelector('[data-clr-val]'); if (s) s.textContent = v; }
      preview();
      var m = $('[data-save-msg]'); if (m) m.textContent = 'Unsaved changes';
    }
    if (t.hasAttribute('data-q')) { filt.q = t.value; var pos = t.selectionStart; render(true); var q = $('[data-q]'); q.focus(); q.setSelectionRange(pos, pos); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-fs')) { filt.status = t.value; render(true); }
    if (t.hasAttribute('data-istatus')) { Store.update('inquiries', t.getAttribute('data-istatus'), { status: t.value }); toast('Status changed to ' + t.value); render(true); }
    if (t.hasAttribute('data-bstatus')) { Store.update('bookings', t.getAttribute('data-bstatus'), { status: t.value }); toast('Booking marked ' + t.value); }
    if (t.hasAttribute('data-bdate')) { Store.update('bookings', t.getAttribute('data-bdate'), { date: t.value }); toast('Event date updated'); }
    if (t.id === 'navsel') { location.hash = t.value; }
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-rm],[data-save],[data-inq],[data-mv],[data-note],[data-swatch],[data-reset],[data-close],dialog');
    if (!t) return;
    if (t.matches('dialog')) { if (e.target === t) t.close(); return; }
    if (t.hasAttribute('data-close')) return t.closest('dialog').close();
    if (t.hasAttribute('data-add')) {
      var blank = JSON.parse(t.getAttribute('data-blank'));
      if ('id' in blank) blank.id = 'x' + Date.now().toString(36);
      get(t.getAttribute('data-add')).push(blank); return render(true);
    }
    if (t.hasAttribute('data-rm')) { get(t.getAttribute('data-rm')).splice(+t.getAttribute('data-i'), 1); render(true); var m0 = $('[data-save-msg]'); if (m0) m0.textContent = 'Unsaved changes'; return; }
    if (t.hasAttribute('data-save')) {
      t.getAttribute('data-save').split(',').forEach(function (s) { Store.saveSection(s, W[s]); });
      var m = $('[data-save-msg]'); if (m) m.textContent = 'Saved. Reload the public site to see it.';
      return toast('Saved');
    }
    if (t.hasAttribute('data-swatch')) { var c = t.parentNode.querySelector('input[type=color]'); c.value = t.getAttribute('data-swatch'); c.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (t.hasAttribute('data-inq')) return openInq(t.getAttribute('data-inq'));
    if (t.hasAttribute('data-mv')) {
      var a = t.getAttribute('data-mv').split(','), r = Store.list('inquiries').filter(function (x) { return x.id === a[0]; })[0];
      var ns = Store.statuses[Store.statuses.indexOf(r.status) + (+a[1])];
      if (ns) { Store.update('inquiries', a[0], { status: ns }); toast(r.company + ' moved to ' + ns); render(true); }
      return;
    }
    if (t.hasAttribute('data-note')) {
      var p = t.getAttribute('data-note').split(','), ta = $('#n-' + p[1]), txt = ta.value.trim();
      if (!txt) { ta.focus(); return; }
      var rec = Store.list(p[0]).filter(function (x) { return x.id === p[1]; })[0];
      var ns2 = (rec.notes || []).concat([{ ts: new Date().toISOString(), text: txt.slice(0, 1000) }]);
      Store.update(p[0], p[1], { notes: ns2 });
      toast('Note added');
      if (p[0] === 'inquiries') openInq(p[1]); else render(true);
      return;
    }
    if (t.hasAttribute('data-reset')) {
      if (window.confirm('Reset the demo? This clears every edit and submission saved in this browser and restores the sample records.')) { Store.reset(); W = Store.config(); render(); toast('Demo data reset'); }
    }
  });
  window.addEventListener('hashchange', function () { view = (location.hash || '#overview').slice(1); W = Store.config(); render(); });

  /* nav */
  $('#nav').innerHTML = NAV.map(function (n) { return '<a href="#' + n[0] + '" data-nav="' + n[0] + '">' + n[1] + '</a>'; }).join('');
  $('#navsel').innerHTML = NAV.map(function (n) { return '<option value="' + n[0] + '">' + n[1] + '</option>'; }).join('');
  render();
})();
