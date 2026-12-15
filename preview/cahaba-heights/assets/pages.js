/* Cahaba Heights public site: page bodies. Each page = {title(), html(), wire(main)} */
(function () {
  'use strict';
  var CH = window.CH, U = CH.util, esc = U.esc, S = window.S, P = window.PAGES = {};
  var q = function (k) { return new URLSearchParams(location.search).get(k) || ''; };
  function setQuery(obj) {
    var p = new URLSearchParams(location.search);
    Object.keys(obj).forEach(function (k) { if (obj[k]) p.set(k, obj[k]); else p.delete(k); });
    var s = p.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }
  function catCount(id) { return S.businesses().filter(function (b) { return b.category === id; }).length; }
  function sechead(title, lede, more) {
    return '<div class="sechead"><div class="sechead__t"><h2 class="d2">' + esc(title) + '</h2>' + (lede ? '<p class="lede">' + esc(lede) + '</p>' : '') + '</div>' + (more || '') + '</div>';
  }
  function more(label, href) { return '<a class="more" href="' + esc(S.link(href)) + '">' + esc(label) + '</a>'; }
  function fig(f) { return f && CH.img(f.src) ? '<figure class="fig">' + S.img(f.src, f.caption || '') + '<figcaption>' + esc(f.caption || '') + (f.credit ? ' Photo: ' + esc(f.credit) + '.' : '') + '</figcaption></figure>' : ''; }
  function src(s) { return s && s.url ? '<p class="src">Source: <a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name || S.host(s.url)) + '</a></p>' : ''; }
  function field(label, name, o) {
    o = o || {};
    var id = 'f-' + name, req = o.required ? ' required' : '', ph = o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '';
    var ctl = o.type === 'textarea' ? '<textarea class="textarea" id="' + id + '" name="' + name + '"' + req + ph + '></textarea>'
      : o.type === 'select' ? '<select class="select" id="' + id + '" name="' + name + '"' + req + '>' + o.options.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join('') + '</select>'
      : '<input class="input" id="' + id + '" name="' + name + '" type="' + (o.type || 'text') + '"' + req + ph + (o.autocomplete ? ' autocomplete="' + o.autocomplete + '"' : '') + (o.value ? ' value="' + esc(o.value) + '"' : '') + (o.min ? ' min="' + o.min + '"' : '') + '>';
    return '<div class="field' + (o.span ? ' span' : '') + '"><label for="' + id + '">' + esc(label) + (o.required ? '' : ' <span style="font-weight:400;color:var(--bark2)">(optional)</span>') + '</label>' + ctl + (o.hint ? '<span class="hint">' + esc(o.hint) + '</span>' : '') + '</div>';
  }
  var catOptions = function () { return CH.db().categories.map(function (c) { return [c.id, c.name]; }); };

  /* =================== HOME =================== */
  P.home = {
    title: function () { return 'Shop, dine and gather in the Heights'; },
    html: function () {
      var C = S.C(), H = C.hero || {}, T = C.taglines || {}, bs = S.businesses();
      var imgs = (H.images || []).filter(function (s) { return CH.img(S.photoSrc(s)); });
      var up = S.upcoming().filter(function (x) { return !x.ev.sample; }), next = up.filter(function (x) { return x.at; })[0];
      var openNow = bs.filter(function (b) { var s = S.openStatus(b); return s && s.open; }).length;
      var promos = S.promos();
      var hero = '<section class="hero' + (imgs.length ? '' : ' hero--plain') + '"><div class="hero__imgs">' +
        imgs.map(function (s, i) { return '<img src="' + esc(CH.img(S.photoSrc(s))) + '" alt="" data-credit="' + esc((s && s.credit) || '') + '"' + (i === 0 ? ' class="is-on" fetchpriority="high"' : ' loading="lazy"') + '>'; }).join('') + '</div>' +
        '<div class="wrap"><div class="hero__in"><div class="hero__t load-seq"><p class="hero__tag">' + esc(T.secondary || '') + '</p><h1 class="d1">' + esc(H.headline || '') + '</h1><p class="lede">' + esc(H.sub || '') + '</p>' +
        '<div class="btnrow">' + (H.ctaLabel ? '<a class="btn btn--brass" href="' + esc(S.link(H.ctaHref || 'directory.html')) + '">' + esc(H.ctaLabel) + '</a>' : '') + (H.cta2Label ? '<a class="btn btn--ghost" href="' + esc(S.link(H.cta2Href || 'events.html')) + '">' + esc(H.cta2Label) + '</a>' : '') + '</div></div>' +
        '<aside class="today" aria-label="Today in the Heights"><h2>Today in the Heights</h2><dl>' +
        '<div><dt>' + esc(U.fmtDate(U.todayISO(), 'long')) + '</dt><dd><a href="' + S.link('directory.html?open=1') + '">' + openNow + ' ' + (openNow === 1 ? 'place is' : 'places are') + ' open right now</a></dd></div>' +
        '<div><dt>Next on the calendar</dt><dd>' + (next ? '<a href="' + S.link('event.html?e=' + encodeURIComponent(next.ev.id)) + '">' + esc(next.ev.name) + ', ' + esc(U.fmtDate(U.isoDate(next.at), next.at.getFullYear() === new Date().getFullYear() ? 'md' : 'short')) + '</a>' : '<a href="' + S.link('events.html') + '">Dates are posted here first</a>') + '</dd></div>' +
        '<div><dt>In the directory</dt><dd><a href="' + S.link('directory.html') + '">' + bs.length + ' local businesses</a>' + (promos.length ? ' and <a href="#season">' + promos.length + ' current offer' + (promos.length > 1 ? 's' : '') + '</a>' : '') + '</dd></div>' +
        '</dl></aside></div></div>' + (imgs.length ? '<span class="hero__credit">' + (imgs[0].credit ? 'Photo: ' + esc(imgs[0].credit) : '') + '</span>' : '') + '</section>';

      var evRows = up.slice(0, 4).map(S.eventRow).join('');
      var events = '<section class="sec" id="events"><div class="wrap">' + sechead('Coming up in the Heights', 'Open houses, crawls and markets put on by the merchants and the neighborhood.', more('See the full calendar', 'events.html')) +
        (evRows ? '<div class="ledger">' + evRows + '</div>' : '<p class="lede">New dates are posted here as soon as they are set.</p>') + '</div></section>';

      var cats = CH.db().categories, main4 = ['shopping', 'dining', 'wellness', 'professional'];
      var blurb = { shopping: 'Boutiques, gifts and children’s shops', dining: 'Breakfast counters, patios and pizza', wellness: 'Studios, clinics and care', professional: 'The people who handle the paperwork' };
      var doors = main4.map(function (id) { var c = CH.category(id), n = catCount(id); return '<a class="door" href="' + S.link('directory.html?c=' + id) + '">' + S.icon(c.icon, 38) + '<b>' + esc(c.short === 'Services' ? 'Professional services' : c.short === 'Wellness' ? 'Health & wellness' : c.short) + '</b><span>' + esc(blurb[id]) + '</span><em>' + n + ' ' + (n === 1 ? 'listing' : 'listings') + '</em></a>'; }).join('');
      var rest = cats.filter(function (c) { return main4.indexOf(c.id) === -1; }).map(function (c) { return '<a href="' + S.link('directory.html?c=' + c.id) + '">' + esc(c.name) + '<small>' + catCount(c.id) + '</small></a>'; }).join('');
      var explore = '<section class="sec sec--butter" id="explore"><div class="wrap">' + sechead((C.explore || {}).title || 'Explore the Heights', (C.explore || {}).text, more('Open the directory', 'directory.html')) +
        '<div class="street rv">' + S.street() + '</div><div class="doors">' + doors + '</div><div class="morecats"><span class="note">Also in the Heights</span>' + rest + '</div></div></section>';

      var feat = (C.featuredIds || []).map(S.biz).filter(Boolean).slice(0, 5);
      var featured = feat.length ? '<section class="sec" id="featured"><div class="wrap">' + sechead('Featured in the Heights', 'A few doors worth opening this season.', more('See every business', 'directory.html')) +
        '<div class="mosaic">' + feat.map(function (b, i) { return S.bizTile(b, { desc: true, noStatus: i > 0 }); }).join('') + '</div></div></section>' : '';

      var map = '<section class="sec sec--butter" id="map"><div class="wrap">' + sechead('Find your way around', 'Every pin is a neighbor. Choose a category, then tap a pin to see hours, directions and a phone number.', more('Open the full map', 'map.html')) +
        '<div class="mapwrap"><div class="map" id="homemap" role="application" aria-label="Map of Cahaba Heights businesses"></div><div id="homemapcard"></div><div class="maplegend" id="homemapchips"></div></div></div></section>';

      var season = promos.length ? '<section class="sec" id="season"><div class="wrap">' + sechead((C.seasonal || {}).title || 'In season', (C.seasonal || {}).text) +
        '<div class="tickets" style="--tk-bg:var(--paper)">' + promos.slice(0, 6).map(S.ticket).join('') + '</div></div></section>' : '';

      var G = C.gateway || {}, gu = (G.updates || [])[0];
      var gateway = (G.intro || (G.milestones || []).length) ? '<section class="sec sec--pine on-dark" id="gateway"><div class="wrap"><div class="gate"><div class="gate__t"><p class="note">Gateway Project</p><h2 class="d2">' + esc(G.headline || 'A proper front door for the Heights') + '</h2><p class="lede">' + esc(G.intro || '') + '</p>' +
        (gu ? '<div><p class="note">Latest update, ' + esc(U.fmtDate(gu.date)) + '</p><p>' + esc(gu.text) + '</p></div>' : '') + '<div class="btnrow"><a class="btn btn--brass" href="' + S.link('gateway.html') + '">Follow the project</a></div></div>' +
        '<ol class="track">' + (G.milestones || []).map(function (m) { return '<li class="is-' + esc(m.state) + '"><b>' + esc(m.label) + '</b><span>' + esc(m.note || '') + '</span></li>'; }).join('') + '</ol></div></div></section>' : '';

      var ns = S.news(), lead = ns[0];
      var news = ns.length ? '<section class="sec" id="news"><div class="wrap">' + sechead('News and announcements', '', more('All news', 'news.html')) + '<div class="newsgrid">' +
        '<a class="lead" href="' + S.link('article.html?n=' + encodeURIComponent(lead.id)) + '">' + (lead.image && CH.img(lead.image) ? '<div class="lead__img">' + S.img(lead.image, '') + '</div>' : '') + '<p class="meta">' + esc(U.fmtDate(lead.date)) + '</p><h3>' + esc(lead.title) + '</h3><p>' + esc(lead.summary) + '</p></a>' +
        '<div class="nlist">' + ns.slice(1, 5).map(function (n) { return '<a class="nitem" href="' + S.link('article.html?n=' + encodeURIComponent(n.id)) + '"><p class="meta">' + esc(U.fmtDate(n.date)) + '</p><h3>' + esc(n.title) + '</h3><p>' + esc(n.summary) + '</p></a>'; }).join('') + '</div></div></div></section>' : '';

      var gal = S.gallery();
      var gallery = gal.length ? '<section class="sec sec--butter" id="gallery" style="padding-inline:0"><div class="wrap">' + sechead('Scenes from the Heights', '', more('Open the gallery', 'gallery.html')) + '</div>' +
        '<div class="strip" tabindex="0" aria-label="Community photos">' + gal.slice(0, 12).map(function (g, i) { return '<figure' + (g.w && g.h ? ' style="aspect-ratio:' + g.w + '/' + g.h + '"' : '') + '><button type="button" data-light="' + i + '" aria-label="Enlarge photo: ' + esc(g.caption || '') + '">' + S.img(g.src, g.caption || '', i < 4 ? 'loading="eager"' : '') + '</button></figure>'; }).join('') + '</div></section>' : '';

      var join = '<section class="sec" id="join"><div class="wrap"><div class="duo"><div><h2 class="d3">The Heights, in your inbox</h2><p>Event dates, new neighbors and seasonal offers. A few notes a month, never more.</p>' +
        '<form class="inline-form" data-form="newsletter"><input type="hidden" name="source" value="Homepage sign-up"><label class="sr" for="nl-email">Email address</label><input class="input" id="nl-email" type="email" name="email" required placeholder="you@example.com" autocomplete="email"><button class="btn" type="submit">Sign up</button></form>' + S.demoNote + S.socialLinks() + '</div>' +
        '<div class="on-dark"><p class="note">For merchants</p><h2 class="d3">Own a business in the Heights?</h2><p>' + esc((C.membership || {}).intro || '') + '</p><div class="btnrow"><a class="btn btn--brass" href="' + S.link('membership.html') + '">Membership</a><a class="btn btn--ghost" href="' + S.link('submit-business.html') + '">Add your listing</a></div></div></div></div></section>';

      return hero + events + explore + featured + map + season + gateway + news + gallery + join;
    },
    wire: function (main) {
      var imgs = main.querySelectorAll('.hero__imgs img'), i = 0;
      clearInterval(P.home._t);
      var cred = main.querySelector('.hero__credit');
      if (imgs.length > 1) P.home._t = setInterval(function () { imgs[i].classList.remove('is-on'); i = (i + 1) % imgs.length; imgs[i].classList.add('is-on'); var c = imgs[i].getAttribute('data-credit'); if (cred) cred.textContent = c ? 'Photo: ' + c : ''; }, 7000);
      var gal = S.gallery();
      main.querySelectorAll('[data-light]').forEach(function (b) { b.addEventListener('click', function () { S.lightbox(gal.slice(0, 12), +b.getAttribute('data-light')); }); });
      var card = main.querySelector('#homemapcard'), chips = main.querySelector('#homemapchips'), cur = '';
      function close() { card.innerHTML = ''; if (S.map) S.map.select(null); }
      S.map = S.makeMap({ el: main.querySelector('#homemap'), businesses: S.businesses(), zoom: 15, onSelect: function (b) { if (!b) return close(); card.innerHTML = S.mapCard(b); card.querySelector('.mapcard__x').onclick = close; } });
      function drawChips() {
        chips.innerHTML = '<button class="chip" type="button" data-c="" aria-pressed="' + (cur === '' ) + '">All</button>' + CH.db().categories.map(function (c) { return '<button class="chip" type="button" data-c="' + c.id + '" aria-pressed="' + (cur === c.id) + '" style="--c:' + c.color + '"><i></i>' + esc(c.short) + '</button>'; }).join('');
      }
      drawChips();
      chips.addEventListener('click', function (e) {
        var b = e.target.closest('[data-c]'); if (!b || !S.map) return;
        cur = b.getAttribute('data-c'); drawChips(); close();
        S.map.setBusinesses(S.businesses().filter(function (x) { return !cur || x.category === cur; })); S.map.fit();
      });
    }
  };

  /* =================== DIRECTORY =================== */
  function dirFilter() {
    var c = q('c'), term = q('q').toLowerCase(), open = q('open') === '1', mem = q('m') === '1', offer = q('offer') === '1', ev = q('ev') === '1';
    var promoIds = {}; S.promos().forEach(function (p) { promoIds[p.bizId] = 1; });
    return S.businesses().filter(function (b) {
      if (c && b.category !== c) return false;
      if (mem && !b.member) return false;
      if (ev && !b.eventPartner) return false;
      if (offer && !promoIds[b.id]) return false;
      if (open) { var s = S.openStatus(b); if (!s || !s.open) return false; }
      if (term) { var hay = (b.name + ' ' + (b.subcategory || '') + ' ' + (b.description || '') + ' ' + (b.address || '') + ' ' + CH.category(b.category).name).toLowerCase(); if (term.split(/\s+/).some(function (t) { return hay.indexOf(t) === -1; })) return false; }
      return true;
    });
  }
  function dirResults() {
    var list = dirFilter(), any = q('c') || q('q') || q('open') || q('m') || q('offer') || q('ev');
    if (!list.length) return '<div class="empty"><h2 class="d3">No businesses match that search</h2><p>Try a different word, or clear the filters to see everyone.</p><a class="btn btn--line" href="directory.html" data-clear>Clear filters</a></div>';
    return '<p class="count" role="status">' + list.length + ' ' + (list.length === 1 ? 'business' : 'businesses') + (any ? ' match' + (list.length === 1 ? 'es' : '') : ' in the Heights') + '</p><div class="grid" style="margin-top:22px">' + list.map(function (b) { return S.bizTile(b); }).join('') + '</div>';
  }
  P.directory = {
    title: function () { return 'Business directory'; },
    html: function () {
      var c = q('c');
      var chips = '<a class="chip' + (c ? '' : ' is-on') + '" href="directory.html" data-c="">All <small>' + S.businesses().length + '</small></a>' + CH.db().categories.map(function (k) { return '<a class="chip' + (c === k.id ? ' is-on' : '') + '" href="directory.html?c=' + k.id + '" data-c="' + k.id + '" style="--c:' + k.color + '"><i></i>' + esc(k.name) + ' <small>' + catCount(k.id) + '</small></a>'; }).join('');
      var tog = function (k, label) { return '<button class="chip" type="button" data-t="' + k + '" aria-pressed="' + (q(k) === '1') + '">' + label + '</button>'; };
      return S.phead({ title: 'Business directory', lede: 'Every shop, restaurant, studio and office in Cahaba Heights, kept up to date by the businesses themselves.', crumbs: [{ label: 'Directory' }] }) +
        '<section class="sec sec--tight"><div class="wrap"><div class="finder"><div class="finder__row"><div class="search">' + S.icon('search', 18) + '<label class="sr" for="dir-q">Search businesses</label><input class="input" id="dir-q" type="search" placeholder="Search by name, street or what you need" value="' + esc(q('q')) + '" autocomplete="off"></div>' +
        tog('open', 'Open now') + tog('ev', 'Takes part in Heights events') + tog('m', 'Association members') + tog('offer', 'Has an offer') + '<a class="more" href="' + S.link('map.html') + '" style="margin-left:auto">View on the map</a></div><div class="chips chips--scroll" id="dir-cats">' + chips + '</div></div>' +
        '<div id="dir-results">' + dirResults() + '</div>' +
        '<p class="small" style="margin-top:40px;max-width:70ch">The Association member mark appears only where membership has been confirmed; the association has not published a roster. "Takes part in Heights events" means the business was named in coverage of Deck the Heights, Hunt the Heights or another association event. Is something out of date? <a class="tlink" href="merchant.html">Business owners can sign in and fix it</a>, or <a class="tlink" href="' + S.link('submit-business.html') + '">add a missing business</a>.</p></div></section>';
    },
    wire: function (main) {
      var res = main.querySelector('#dir-results'), input = main.querySelector('#dir-q'), cats = main.querySelector('#dir-cats');
      function refresh() {
        res.innerHTML = dirResults();
        cats.querySelectorAll('[data-c]').forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('data-c') === q('c')); });
        main.querySelectorAll('[data-t]').forEach(function (b) { b.setAttribute('aria-pressed', q(b.getAttribute('data-t')) === '1'); });
      }
      var t; input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { setQuery({ q: input.value.trim() }); refresh(); }, 120); });
      cats.addEventListener('click', function (e) { var a = e.target.closest('[data-c]'); if (!a) return; e.preventDefault(); setQuery({ c: a.getAttribute('data-c') }); refresh(); });
      main.addEventListener('click', function (e) {
        var b = e.target.closest('[data-t]'); if (b) { var k = b.getAttribute('data-t'), o = {}; o[k] = q(k) === '1' ? '' : '1'; setQuery(o); refresh(); }
        if (e.target.closest('[data-clear]')) { e.preventDefault(); history.replaceState(null, '', 'directory.html' + (S.preview ? '?preview=draft' : '')); input.value = ''; refresh(); }
      });
    }
  };

  /* =================== BUSINESS PROFILE =================== */
  function dist(a, b) { var dx = (a.lat - b.lat) * 111, dy = (a.lng - b.lng) * 92.5; return Math.sqrt(dx * dx + dy * dy); }
  P.business = {
    title: function () { var b = S.biz(q('b')); return b ? b.name : 'Business not found'; },
    html: function () {
      var b = S.biz(q('b'));
      if (!b) return S.phead({ title: 'We could not find that business', lede: 'It may have been renamed or unpublished.', crumbs: [{ label: 'Directory', href: 'directory.html' }], extra: '<div class="btnrow"><a class="btn btn--brass" href="' + S.link('directory.html') + '">Browse the directory</a></div>' });
      var cat = CH.category(b.category), st = S.openStatus(b), today = S.DKEY[new Date().getDay()];
      var promos = S.promos(b.id);
      var evs = S.upcoming().filter(function (x) { var e = x.ev; return (e.participants || []).indexOf(b.id) !== -1 || ((e.workspace || {}).participants || []).some(function (p) { return p.bizId === b.id && p.status === 'confirmed'; }); });
      var near = b.lat ? S.businesses().filter(function (x) { return x.id !== b.id && x.lat; }).map(function (x) { return { b: x, d: dist(b, x) }; }).sort(function (a, c) { return a.d - c.d; }).slice(0, 4) : [];
      var logo = b.logo && CH.img(b.logo) ? '<div class="bizlogo' + (b.logoBg === 'dark' ? ' is-dark' : '') + '">' + S.img(b.logo, b.name + ' logo', 'loading="eager"') + '</div>' : '';
      var tags = '<div class="btnrow" style="gap:8px"><span class="tag">' + esc(cat.name) + '</span>' + (b.member ? '<span class="tag" style="background:var(--brass-soft);color:#3D2E06;border-color:var(--brass-soft)">Merchants Association member</span>' : '') + (b.eventPartner ? '<span class="tag">Takes part in Heights events</span>' : '') + (b.since ? '<span class="tag">Since ' + esc(b.since) + '</span>' : '') + (S.preview && b.status === 'draft' ? '<span class="tag tag--sample">Draft, not public</span>' : '') + '</div>';
      var head = S.phead({ small: true, title: b.name, crumbs: [{ label: 'Directory', href: 'directory.html' }, { label: cat.name, href: 'directory.html?c=' + cat.id }], photo: S.bizPhoto(b),
        pre: logo, lede: b.subcategory || '', extra: tags });
      var photos = (b.photos || []).filter(function (p) { return CH.img(S.photoSrc(p)); });
      var gallery = photos.length ? '<div class="photos">' + photos.slice(0, 5).map(function (p, i) { return '<figure><button type="button" data-light="' + i + '" style="all:unset;cursor:zoom-in;display:block;width:100%" aria-label="Enlarge photo">' + S.img(S.photoSrc(p), b.name) + '</button>' + (p.credit ? '<figcaption>Photo: ' + esc(p.credit) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>' : '';
      var hours = b.hours ? '<dl class="hours">' + ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map(function (k) { var cl = k === today ? ' class="is-today"' : ''; return '<dt' + cl + '>' + U.DAYS[S.DKEY.indexOf(k)] + '</dt><dd' + cl + '>' + esc(b.hours[k] || 'Closed') + '</dd>'; }).join('') + '</dl>' : '<p class="small">Hours are not listed. Call ahead or check the website.</p>';
      var links = '';
      if (b.website) links += '<div><dt>Website</dt><dd><a href="' + esc(b.website) + '" target="_blank" rel="noopener">' + esc(S.host(b.website)) + '</a></dd></div>';
      if (b.instagram) links += '<div><dt>Instagram</dt><dd><a href="' + esc(b.instagram) + '" target="_blank" rel="noopener">@' + esc(String(b.instagram).replace(/\/+$/, '').split('/').pop()) + '</a></dd></div>';
      if (b.facebook) links += '<div><dt>Facebook</dt><dd><a href="' + esc(b.facebook) + '" target="_blank" rel="noopener">Facebook page</a></dd></div>';
      var aside = '<aside class="aside"><div class="panel"><h2>Visit</h2>' + (st ? '<p style="font-weight:700;color:' + (st.open ? 'var(--pine-mid)' : 'var(--brick)') + '">' + esc(st.text) + '</p>' : '') +
        '<dl class="deflist"><div><dt>Address</dt><dd>' + esc(b.address) + '</dd></div>' + (b.phone ? '<div><dt>Phone</dt><dd><a href="' + S.tel(b.phone) + '">' + esc(b.phone) + '</a></dd></div>' : '') + links + '</dl>' +
        '<div class="actions">' + (b.phone ? '<a class="btn" href="' + S.tel(b.phone) + '">' + S.icon('phone', 18) + 'Call</a>' : '') + '<a class="btn btn--line" href="' + esc(S.directions(b.name, b.address)) + '" target="_blank" rel="noopener">' + S.icon('directions', 18) + 'Directions</a>' + (b.website ? '<a class="btn btn--line btn--wide" href="' + esc(b.website) + '" target="_blank" rel="noopener">' + S.icon('globe', 18) + 'Visit website</a>' : '') + '</div></div>' +
        '<div class="panel"><h2>Hours</h2>' + hours + '</div>' + (b.lat ? '<div class="mapwrap"><div class="map" id="bizmap" style="height:260px" aria-label="Map showing ' + esc(b.name) + '"></div></div>' : '') + '</aside>';
      var body = '<div class="stack"><div class="stack-s"><h2 class="d3">About ' + esc(b.name) + '</h2><div class="prose"><p>' + esc(b.description || '') + '</p>' + (b.partnerNote ? '<p class="small">In the neighborhood: ' + esc(b.partnerNote) + '.</p>' : '') + '</div></div>' + gallery +
        (promos.length ? '<div class="stack-s"><h2 class="d3">Current promotions</h2><div class="tickets" style="--tk-bg:var(--paper)">' + promos.map(S.ticket).join('') + '</div></div>' : '') +
        (evs.length ? '<div class="stack-s"><h2 class="d3">Events ' + esc(b.name) + ' takes part in</h2><div class="ledger">' + evs.map(S.eventRow).join('') + '</div></div>' : '') +
        '<p class="small">Own or manage ' + esc(b.name) + '? <a class="tlink" href="merchant.html?b=' + encodeURIComponent(b.id) + '">Sign in to the merchant portal</a> to update hours, photos and offers.</p></div>';
      var nearby = near.length ? '<section class="sec sec--butter"><div class="wrap">' + sechead('Nearby in the Heights', 'A short walk or a quick drive from ' + b.name + '.') + '<div class="grid">' + near.map(function (n) { return S.bizTile(n.b); }).join('') + '</div></div></section>' : '';
      return head + '<section class="sec sec--tight"><div class="wrap"><div class="split split--aside-first">' + body + aside + '</div></div></section>' + nearby;
    },
    wire: function (main) {
      var b = S.biz(q('b')); if (!b) return;
      var photos = (b.photos || []).filter(function (p) { return CH.img(S.photoSrc(p)); }).map(function (p) { return { src: S.photoSrc(p), caption: b.name, credit: p.credit }; });
      main.querySelectorAll('[data-light]').forEach(function (x) { x.addEventListener('click', function () { S.lightbox(photos, +x.getAttribute('data-light')); }); });
      var el = main.querySelector('#bizmap');
      if (el) { S.map = S.makeMap({ el: el, businesses: [b], center: [+b.lat, +b.lng], zoom: 17, fit: false }); if (S.map) S.map.select(b.id); }
    }
  };

  /* =================== MAP =================== */
  P.map = {
    title: function () { return 'Neighborhood map'; },
    html: function () {
      var park = (S.C().parking || {});
      return S.phead({ small: true, compact: true, title: 'Neighborhood map', lede: 'Choose a category, then pick a pin or a name to see hours, directions and a phone number.', crumbs: [{ label: 'Map' }] }) +
        '<section class="sec sec--tight"><div class="wrap"><div class="finder" style="border-bottom:0;margin-bottom:0;padding-bottom:16px"><div class="chips chips--scroll" id="map-cats"></div><div class="finder__row"><button class="chip" type="button" data-layer="events" aria-pressed="true">Event locations</button>' + ((park.lots || []).length ? '<button class="chip" type="button" data-layer="parking" aria-pressed="true">Event-day parking</button>' : '') + '<span class="count" id="map-count" role="status"></span></div></div>' +
        '<div class="maplayout"><div class="mapwrap"><div class="map map--page" id="bigmap" role="application" aria-label="Map of Cahaba Heights"></div><div id="bigmapcard"></div></div><div class="maplist" id="maplist" aria-label="Businesses on the map"></div></div>' +
        '<p class="small" style="margin-top:18px;max-width:80ch">Pins for shops that share a building, such as those in Heights Village, are spread out slightly so each can be tapped. The association can drag any pin to its exact spot in the dashboard.</p>' + (park.note ? '<p class="small" style="margin-top:10px;max-width:80ch"><b>Parking.</b> ' + esc(park.note) + (park.source && park.source.url ? ' <a class="tlink" href="' + esc(park.source.url) + '" target="_blank" rel="noopener">Source: ' + esc(park.source.name) + '</a>' : '') + '</p>' : '') + '</div></section>';
    },
    wire: function (main) {
      var cur = q('c'), layers = { events: true, parking: true }, card = main.querySelector('#bigmapcard'), list = main.querySelector('#maplist'), cats = main.querySelector('#map-cats');
      var park = (S.C().parking || {}).lots || [];
      var evs = function () { var seen = {}; return S.upcoming().map(function (x) { return x.ev; }).filter(function (e) { if (!e.location || !e.location.lat || seen[e.location.lat + ',' + e.location.lng]) return false; seen[e.location.lat + ',' + e.location.lng] = 1; return true; }); };
      function shown() { return S.businesses().filter(function (b) { return (!cur || b.category === cur) && b.lat; }); }
      function close() { card.innerHTML = ''; if (S.map) S.map.select(null); list.querySelectorAll('.is-sel').forEach(function (n) { n.classList.remove('is-sel'); }); setQuery({ b: '' }); }
      function pick(b, pan) {
        if (!b) return close();
        S.map.select(b.id, pan); card.innerHTML = S.mapCard(b); card.querySelector('.mapcard__x').onclick = close;
        list.querySelectorAll('button').forEach(function (n) { n.classList.toggle('is-sel', n.getAttribute('data-b') === b.id); });
        setQuery({ b: b.id });
      }
      function draw() {
        var bs = shown();
        cats.innerHTML = '<button class="chip" type="button" data-c="" aria-pressed="' + (cur === '') + '">All categories</button>' + CH.db().categories.map(function (c) { return '<button class="chip" type="button" data-c="' + c.id + '" aria-pressed="' + (cur === c.id) + '" style="--c:' + c.color + '"><i></i>' + esc(c.name) + '</button>'; }).join('');
        list.innerHTML = bs.map(function (b) { return '<button type="button" data-b="' + esc(b.id) + '" style="--c:' + CH.category(b.category).color + '"><i></i><span><b>' + esc(b.name) + '</b><span>' + esc(b.subcategory || CH.category(b.category).name) + '</span></span></button>'; }).join('') || '<p class="small" style="padding:16px">No businesses in this category yet.</p>';
        main.querySelector('#map-count').textContent = bs.length + ' on the map';
        if (S.map) { S.map.setBusinesses(bs); S.map.setExtras(layers.events ? evs() : [], layers.parking ? park : []); }
      }
      S.map = S.makeMap({ el: main.querySelector('#bigmap'), businesses: [], zoom: 15, fit: false, onSelect: function (b) { pick(b, false); } });
      draw(); if (S.map) S.map.fit();
      cats.addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (!b) return; cur = b.getAttribute('data-c'); setQuery({ c: cur }); card.innerHTML = ''; draw(); if (S.map) S.map.fit(); });
      list.addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (b) pick(S.biz(b.getAttribute('data-b')), true); });
      main.addEventListener('click', function (e) { var b = e.target.closest('[data-layer]'); if (!b) return; var k = b.getAttribute('data-layer'); layers[k] = !layers[k]; b.setAttribute('aria-pressed', layers[k]); draw(); });
      var pre = S.biz(q('b')); if (pre && S.map && S.map.markers[pre.id]) { pick(pre, false); S.map.map.setView([+pre.lat, +pre.lng], 17); }
    }
  };

  /* =================== EVENTS =================== */
  var calMonth = null;
  function calendar() {
    var now = new Date(), m = calMonth || new Date(now.getFullYear(), now.getMonth(), 1);
    var first = new Date(m.getFullYear(), m.getMonth(), 1), start = new Date(first); start.setDate(1 - first.getDay());
    var last = new Date(m.getFullYear(), m.getMonth() + 1, 0, 23, 59), todayIso = U.todayISO();
    var byDay = {}, agenda = [];
    S.events().forEach(function (e) {
      CH.occurrences(e, first, last).forEach(function (d) { var k = U.isoDate(d); (byDay[k] = byDay[k] || []).push(e); agenda.push({ d: d, e: e }); });
    });
    agenda.sort(function (a, b) { return a.d - b.d; });
    var jump = '';
    if (!agenda.length) {
      var has = function (mm) { var a = new Date(mm.getFullYear(), mm.getMonth(), 1), z = new Date(mm.getFullYear(), mm.getMonth() + 1, 0, 23, 59); return S.events().some(function (e) { return CH.occurrences(e, a, z).length; }); };
      var nx = null, pv = null, i2;
      for (i2 = 1; i2 <= 24 && !nx; i2++) { var c1 = new Date(m.getFullYear(), m.getMonth() + i2, 1); if (has(c1)) nx = c1; }
      for (i2 = 1; i2 <= 36 && !pv; i2++) { var c2 = new Date(m.getFullYear(), m.getMonth() - i2, 1); if (has(c2)) pv = c2; }
      var lab = function (d) { return U.MONTHS[d.getMonth()] + ' ' + d.getFullYear(); };
      jump = '<div class="cal__jump"><span>Nothing on the calendar this month.</span>' + (pv ? '<button type="button" data-calgo="' + pv.getFullYear() + '-' + pv.getMonth() + '">Most recent: ' + lab(pv) + '</button>' : '') + (nx ? '<button type="button" data-calgo="' + nx.getFullYear() + '-' + nx.getMonth() + '">Next: ' + lab(nx) + '</button>' : '') + '</div>';
    }
    var cells = '';
    for (var i = 0; i < 42; i++) {
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = U.isoDate(d);
      if (i >= 35 && d.getMonth() !== m.getMonth() && i % 7 === 0) break;
      cells += '<div class="cal__cell' + (d.getMonth() !== m.getMonth() ? ' cal__cell--out' : '') + (k === todayIso ? ' cal__cell--today' : '') + '"><span class="cal__d">' + d.getDate() + '</span>' +
        (d.getMonth() === m.getMonth() ? (byDay[k] || []).map(function (e) { return '<a class="cal__ev' + (k < todayIso ? ' cal__ev--past' : e.sample ? ' cal__ev--sample' : '') + '" href="' + S.link('event.html?e=' + encodeURIComponent(e.id)) + '" title="' + esc(e.name) + '">' + esc(e.name) + '</a>'; }).join('') : '') + '</div>';
    }
    return '<div class="cal"><div class="cal__bar"><h2>' + U.MONTHS[m.getMonth()] + ' ' + m.getFullYear() + '</h2><div class="cal__nav"><button type="button" data-cal="-1" aria-label="Previous month">' + S.icon('left', 18) + '</button><button type="button" class="cal__today" data-cal="0">Today</button><button type="button" data-cal="1" aria-label="Next month">' + S.icon('right', 18) + '</button></div></div>' + jump +
      '<div class="cal__grid">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (x) { return '<div class="cal__dow">' + x + '</div>'; }).join('') + cells + '</div>' +
      '<ul class="cal__agenda">' + (agenda.length ? agenda.map(function (a) { return '<li><b>' + a.d.getDate() + '<small>' + U.DAYS[a.d.getDay()].slice(0, 3) + '</small></b><div><a href="' + S.link('event.html?e=' + encodeURIComponent(a.e.id)) + '">' + esc(a.e.name) + '</a><p class="small" style="padding:0">' + (U.isoDate(a.d) < todayIso ? 'Past event' : U.hasTime(a.e.start) ? U.fmtTime(a.e.start) : '') + (a.e.sample ? ' (sample entry)' : '') + '</p></div></li>'; }).join('') : '') + '</ul></div>' +
      '<p class="small" style="margin-top:14px">Solid entries are upcoming. Outlined entries have already happened. Dashed entries are sample listings for this concept.</p>';
  }
  function eventList() {
    var when = q('when') || 'upcoming', up = S.upcoming(), past = S.past().map(function (e) { return { ev: e, when: 'past', at: U.parse(e.start) }; });
    var rows = when === 'past' ? past : up;
    var tba = up.filter(function (x) { return !x.at; }).length;
    return '<div class="ledger">' + (rows.map(S.eventRow).join('') || '<p class="lede" style="padding:28px 0">' + (when === 'past' ? 'No past events yet.' : 'No dates are set yet. Check back soon.') + '</p>') + '</div>' +
      (when !== 'past' && tba ? '<p class="small" style="margin-top:18px;max-width:72ch">Events marked "Date not announced" return most years, but the next date has not been confirmed by the organizers. It is posted here as soon as it is.</p>' : '');
  }
  P.events = {
    title: function () { return 'Community events'; },
    html: function () {
      var view = q('view') === 'calendar' ? 'calendar' : 'list', when = q('when') || 'upcoming';
      return S.phead({ title: 'Events in the Heights', lede: 'The open houses, crawls, hunts and markets that bring the neighborhood out.', crumbs: [{ label: 'Events' }] }) +
        '<section class="sec sec--tight"><div class="wrap"><div class="finder"><div class="finder__row"><div class="toggle" role="group" aria-label="View"><button type="button" data-view="list" aria-pressed="' + (view === 'list') + '">List</button><button type="button" data-view="calendar" aria-pressed="' + (view === 'calendar') + '">Calendar</button></div>' +
        '<div class="toggle" id="ev-when" role="group" aria-label="When"' + (view === 'calendar' ? ' hidden' : '') + '><button type="button" data-when="upcoming" aria-pressed="' + (when !== 'past') + '">Upcoming</button><button type="button" data-when="past" aria-pressed="' + (when === 'past') + '">Past events</button></div>' +
        '<a class="more" href="' + S.link('submit-event.html') + '" style="margin-left:auto">Submit an event</a></div></div><div id="ev-body">' + (view === 'calendar' ? calendar() : eventList()) + '</div></div></section>';
    },
    wire: function (main) {
      var body = main.querySelector('#ev-body');
      main.addEventListener('click', function (e) {
        var v = e.target.closest('[data-view]'), w = e.target.closest('[data-when]'), c = e.target.closest('[data-cal]'), g = e.target.closest('[data-calgo]');
        if (g) { var pr = g.getAttribute('data-calgo').split('-'); calMonth = new Date(+pr[0], +pr[1], 1); }
        if (v) { setQuery({ view: v.getAttribute('data-view') === 'calendar' ? 'calendar' : '' }); }
        if (w) { setQuery({ when: w.getAttribute('data-when') === 'past' ? 'past' : '' }); }
        if (c) { var n = +c.getAttribute('data-cal'), now = new Date(), m = calMonth || new Date(now.getFullYear(), now.getMonth(), 1); calMonth = n === 0 ? new Date(now.getFullYear(), now.getMonth(), 1) : new Date(m.getFullYear(), m.getMonth() + n, 1); }
        if (!(v || w || c || g)) return;
        var view = q('view') === 'calendar';
        body.innerHTML = view ? calendar() : eventList();
        main.querySelectorAll('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-view') === 'calendar') === view); });
        main.querySelectorAll('[data-when]').forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-when') === 'past') === (q('when') === 'past')); });
        main.querySelector('#ev-when').hidden = view;
      });
    }
  };

  /* =================== EVENT DETAIL =================== */
  P.event = {
    title: function () { var e = S.event(q('e')); return e ? e.name : 'Event not found'; },
    html: function () {
      var e = S.event(q('e'));
      if (!e) return S.phead({ title: 'We could not find that event', crumbs: [{ label: 'Events', href: 'events.html' }], extra: '<div class="btnrow"><a class="btn btn--brass" href="' + S.link('events.html') + '">See all events</a></div>' });
      var when = CH.eventWhen(e), now = new Date(), next = when === 'upcoming' ? (CH.occurrences(e, new Date(now.getFullYear(), now.getMonth(), now.getDate()), new Date(now.getFullYear() + 2, 0, 1))[0] || U.parse(e.start)) : null;
      var loc = e.location || {}, reg = e.registration || {}, photos = (e.photos || []).filter(function (p) { return CH.img(S.photoSrc(p)); });
      var whenText = when === 'tba' ? (e.dateText || 'Date to be announced') : when === 'past' ? U.fmtRange(e.start, e.end) : (U.fmtDate(U.isoDate(next), 'long') + (U.hasTime(e.start) ? ', ' + U.fmtTime(e.start) + (e.end && U.hasTime(e.end) ? ' to ' + U.fmtTime(e.end) : '') : ''));
      var tags = '<div class="btnrow" style="gap:8px">' + (when === 'past' ? '<span class="tag">Past event</span>' : when === 'tba' ? '<span class="tag">Date not announced</span>' : '<span class="tag" style="background:var(--brass-soft);color:#3D2E06;border-color:var(--brass-soft)">Upcoming</span>') + (e.sample ? '<span class="tag tag--sample" style="background:#FBF3DC;color:#5A450F">Sample entry for this concept</span>' : '') + (e.recurrence ? '<span class="tag">Repeats ' + esc(e.recurrence.freq) + '</span>' : '') + (S.preview && e.status === 'draft' ? '<span class="tag tag--sample" style="background:#FBF3DC;color:#5A450F">Draft, not public</span>' : '') + '</div>';
      var head = S.phead({ small: true, title: e.name, lede: e.summary, crumbs: [{ label: 'Events', href: 'events.html' }], photo: photos.length ? S.photoSrc(photos[0]) : '', extra: tags });
      var parts = (e.participants || []).map(function (p) { var b = S.biz(p); return b ? '<a href="' + S.link('business.html?b=' + encodeURIComponent(b.id)) + '">' + esc(b.name) + '</a>' : (CH.find('businesses', p) ? '' : '<span>' + esc(p) + '</span>'); }).join('');
      var cal = when === 'upcoming' ? '<div class="actions"><button class="btn btn--wide" type="button" data-ics>' + S.icon('calendar', 18) + 'Add to calendar</button><a class="btn btn--line btn--wide" href="' + esc(S.gcal(e, next)) + '" target="_blank" rel="noopener">Add to Google Calendar</a></div>'
        : when === 'tba' ? '<p class="small">You can add this to your calendar once the date is announced.</p>' : '<p class="small">This event has already taken place.</p>';
      var regBlock = '';
      if (when !== 'past') {
        if (reg.type === 'link' && reg.url) regBlock = '<div class="panel"><h2>Registration</h2>' + (reg.price ? '<p>' + esc(reg.price) + '</p>' : '') + '<a class="btn" href="' + esc(reg.url) + '" target="_blank" rel="noopener">' + esc(reg.label || 'Register') + '</a></div>';
        else if (reg.type === 'form') regBlock = '<div class="panel"><h2>Registration</h2>' + (reg.price ? '<p>' + esc(reg.price) + '</p>' : '') + '<form class="form" data-form="register" data-event="' + esc(e.id) + '">' + field('Your name', 'name', { required: true, autocomplete: 'name' }) + field('Email', 'email', { type: 'email', required: true, autocomplete: 'email' }) + field('How many people', 'qty', { type: 'number', required: true, value: '1', min: '1' }) + '<button class="btn" type="submit">' + esc(reg.label || 'Register') + '</button>' + S.demoNote + '</form></div>';
        else regBlock = '<div class="panel"><h2>Registration</h2><p>' + esc(reg.price || 'No registration needed. Just come.') + '</p></div>';
      }
      var aside = '<aside class="aside"><div class="panel"><h2>When and where</h2><dl class="deflist"><div><dt>' + (when === 'past' ? 'Held on' : 'Date') + '</dt><dd>' + esc(whenText) + '</dd></div>' +
        (loc.name || loc.address ? '<div><dt>Location</dt><dd>' + esc(loc.name || '') + (loc.address ? '<br>' + esc(loc.address) : '') + '</dd></div>' : '') + '</dl>' + (e.dateNote && when !== 'past' ? '<p class="small">' + esc(e.dateNote) + '</p>' : '') + cal +
        (loc.address || loc.name ? '<a class="btn btn--line" href="' + esc(S.directions(loc.name, loc.address)) + '" target="_blank" rel="noopener">' + S.icon('directions', 18) + 'Directions</a>' : '') + '</div>' + regBlock +
        (loc.lat ? '<div class="mapwrap"><div class="map" id="evmap" style="height:240px" aria-label="Map of the event location"></div></div>' : '') + '</aside>';
      var sched = (e.schedule || []).filter(function (s) { return s.what; });
      var hist = (e.history || []);
      var body = '<div class="stack">' + ((e.body || []).length ? '<div class="prose">' + S.paras(e.body) + '</div>' : '') +
        (photos.length > 1 ? '<div class="photos">' + photos.slice(0, 5).map(function (p, i) { return '<figure><button type="button" data-light="' + i + '" style="all:unset;cursor:zoom-in;display:block;width:100%" aria-label="Enlarge photo">' + S.img(S.photoSrc(p), e.name) + '</button>' + (p.credit ? '<figcaption>Photo: ' + esc(p.credit) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>' : (photos.length === 1 && photos[0].credit ? '<p class="credit">Photo above: ' + esc(photos[0].credit) + '</p>' : '')) +
        (sched.length ? '<div class="stack-s"><h2 class="d3">' + esc(e.scheduleTitle || 'Schedule') + '</h2><ul class="schedule">' + sched.map(function (s) { return '<li><b>' + esc(s.time || '') + '</b><span>' + esc(s.what) + '</span></li>'; }).join('') + '</ul>' + (e.scheduleNote ? '<p class="small">' + esc(e.scheduleNote) + '</p>' : '') + '</div>' : '') +
        (parts ? '<div class="stack-s"><h2 class="d3">Participating businesses</h2>' + (e.participantsNote ? '<p class="small">' + esc(e.participantsNote) + '</p>' : '') + '<div class="namelist">' + parts + '</div></div>' : '') +
        ((e.sponsors || []).length ? '<div class="stack-s"><h2 class="d3">Sponsors</h2>' + (e.sponsorsNote ? '<p class="small">' + esc(e.sponsorsNote) + '</p>' : '') + '<div class="namelist">' + e.sponsors.map(function (s) { return '<span>' + esc(s.name) + '</span>'; }).join('') + '</div></div>' : '') +
        (hist.length ? '<div class="stack-s"><h2 class="d3">Past years</h2><ul class="schedule">' + hist.map(function (h) { return '<li><b>' + esc(h.year) + '</b><span>' + esc(h.dateText || '') + (h.note ? '. ' + esc(h.note) : '') + (h.source ? ' <a class="tlink small" href="' + esc(h.source) + '" target="_blank" rel="noopener">Source</a>' : '') + '</span></li>'; }).join('') + '</ul></div>' : '') +
        ((e.vendorApps || {}).open && when !== 'past' ? '<div class="panel" id="vendors"><h2>Vendor applications</h2><p>Makers, food vendors and community groups can apply for a spot.' + (e.vendorApps.deadline ? ' Apply by ' + esc(U.fmtDate(e.vendorApps.deadline)) + '.' : '') + '</p><form class="form" data-form="vendor" data-event="' + esc(e.id) + '"><div class="form__grid">' + field('Business or group name', 'name', { required: true }) + field('What you sell or do', 'type', { required: true, placeholder: 'Food, maker, nonprofit' }) + field('Contact name', 'contactName', { required: true, autocomplete: 'name' }) + field('Email', 'email', { type: 'email', required: true, autocomplete: 'email' }) + '</div><button class="btn" type="submit">Send application</button>' + S.demoNote + '</form></div>' : '') +
        (e.sources && e.sources.length ? '<p class="src">Details drawn from: ' + e.sources.map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>'; }).join(', ') + '</p>' : '') + '</div>';
      return head + '<section class="sec sec--tight"><div class="wrap"><div class="split split--aside-first">' + body + aside + '</div></div></section>';
    },
    wire: function (main) {
      var e = S.event(q('e')); if (!e) return;
      var ics = main.querySelector('[data-ics]');
      if (ics) ics.addEventListener('click', function () { var now = new Date(), next = CH.occurrences(e, new Date(now.getFullYear(), now.getMonth(), now.getDate()), new Date(now.getFullYear() + 2, 0, 1))[0]; U.download(U.slug(e.name) + '.ics', S.ics(e, next), 'text/calendar;charset=utf-8'); });
      var photos = (e.photos || []).filter(function (p) { return CH.img(S.photoSrc(p)); }).map(function (p) { return { src: S.photoSrc(p), caption: e.name, credit: p.credit }; });
      main.querySelectorAll('[data-light]').forEach(function (x) { x.addEventListener('click', function () { S.lightbox(photos, +x.getAttribute('data-light')); }); });
      var el = main.querySelector('#evmap'), loc = e.location || {};
      if (el && loc.lat) { S.map = S.makeMap({ el: el, businesses: [], center: [+loc.lat, +loc.lng], zoom: 16, fit: false }); if (S.map) S.map.setExtras([e], []); }
    }
  };

  /* =================== CATEGORY LANDING PAGES =================== */
  function landing(o) {
    var bs = S.businesses().filter(function (b) { return o.cats.indexOf(b.category) !== -1; });
    var groups = {}; bs.forEach(function (b) { var k = o.groupBy === 'category' ? CH.category(b.category).name : (b.group || b.subcategory || 'More'); (groups[k] = groups[k] || []).push(b); });
    var promos = S.promos().filter(function (p) { var b = S.biz(p.bizId); return b && o.cats.indexOf(b.category) !== -1; });
    var keys = Object.keys(groups).sort(function (a, b) { return groups[b].length - groups[a].length || a.localeCompare(b); });
    if (o.flat) keys = null;
    return S.phead({ title: o.title, lede: o.intro, crumbs: [{ label: o.title }], photo: o.photo }) +
      (o.reasons ? '<section class="sec sec--tight"><div class="wrap"><div class="cols3">' + o.reasons.map(function (r) { return '<div><h3>' + esc(r.title) + '</h3><p>' + esc(r.text) + '</p></div>'; }).join('') + '</div></div></section>' : '') +
      (promos.length ? '<section class="sec sec--tight sec--butter"><div class="wrap">' + sechead(o.promoTitle || 'Offers right now') + '<div class="tickets">' + promos.map(S.ticket).join('') + '</div></div></section>' : '') +
      '<section class="sec sec--tight"><div class="wrap"><div class="stack">' + (keys ? keys.map(function (k) { return '<div><div class="sechead" style="margin-bottom:22px"><h2 class="d3">' + esc(k) + '</h2><span class="count">' + groups[k].length + '</span></div><div class="grid">' + groups[k].map(function (b) { return S.bizTile(b); }).join('') + '</div></div>'; }).join('') : '<div class="grid">' + bs.map(function (b) { return S.bizTile(b); }).join('') + '</div>') +
      '</div><div class="btnrow" style="margin-top:44px"><a class="btn" href="' + S.link('directory.html' + (o.cats.length === 1 ? '?c=' + o.cats[0] : '')) + '">Search the directory</a><a class="btn btn--line" href="' + S.link('map.html' + (o.cats.length === 1 ? '?c=' + o.cats[0] : '')) + '">See them on the map</a></div></div></section>';
  }
  P['shop-local'] = { title: function () { return 'Shop local'; }, html: function () { var c = S.C().shopLocal || {}; return landing({ title: 'Shop local', intro: c.intro, reasons: c.reasons, cats: ['shopping', 'home'], groupBy: 'category', photo: c.photo, promoTitle: 'Offers from Heights shops' }); } };
  P['eat-drink'] = { title: function () { return 'Eat & drink'; }, html: function () { var c = S.C().eatDrink || {}; return landing({ title: 'Eat & drink', intro: c.intro, cats: ['dining'], flat: true, photo: c.photo, promoTitle: 'On the table right now' }); } };

  /* =================== ABOUT / ASSOCIATION / HISTORY / GATEWAY =================== */
  P.about = {
    title: function () { return 'About Cahaba Heights'; },
    html: function () {
      var A = S.C().about || {};
      return S.phead({ title: 'About Cahaba Heights', lede: A.intro, crumbs: [{ label: 'About' }], photo: A.photo }) +
        '<section class="sec sec--tight"><div class="wrap"><div class="split"><div class="prose">' + S.paras(A.body) + '<p><a class="more" href="' + S.link('history.html') + '">Read the community history</a></p>' + (A.photo && A.photoCredit ? '<p class="credit">Photo above: ' + esc(A.photoCredit) + '</p>' : '') + '</div>' +
        '<aside class="aside">' + ((A.facts || []).length ? '<div class="panel"><h2>At a glance</h2><dl class="deflist">' + A.facts.map(function (f) { return '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>'; }).join('') + '</dl></div>' : '') + '</aside></div></div></section>' +
        ((A.places || []).length ? '<section class="sec sec--butter"><div class="wrap">' + sechead('Parks and public places', 'City of Vestavia Hills facilities in the neighborhood.') + '<div class="cols3">' + A.places.map(function (p) { return '<div><h3>' + esc(p.name) + '</h3><p class="note">' + esc(p.address || '') + '</p><p>' + esc(p.text || '') + '</p>' + (p.url ? '<p><a class="tlink" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || 'City page') + '</a></p>' : '') + '</div>'; }).join('') + '</div></div></section>' : '') +
        ((A.neighbors || []).length ? '<section class="sec"><div class="wrap">' + sechead('The neighborhood around us', A.neighborsIntro) + '<div class="cols3">' + A.neighbors.map(function (n) { return '<div><h3>' + esc(n.name) + '</h3><p>' + esc(n.text) + '</p></div>'; }).join('') + '</div></div></section>' : '') +
        ((A.resources || []).length ? '<section class="sec sec--pine on-dark"><div class="wrap">' + sechead('City resources', 'Cahaba Heights is part of the City of Vestavia Hills. These are the pages residents and merchants ask about most.') + '<div class="cols3">' + A.resources.map(function (r) { return '<div><h3>' + esc(r.name) + '</h3><p>' + esc(r.text || '') + '</p><p><a class="tlink" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(S.host(r.url)) + '</a></p></div>'; }).join('') + '</div></div></section>' : '');
    }
  };
  P.association = {
    title: function () { return 'Merchants Association'; },
    html: function () {
      var A = S.C().association || {}, members = S.businesses().filter(function (b) { return b.member; });
      return S.phead({ title: 'Cahaba Heights Merchants Association', lede: A.intro, crumbs: [{ label: 'Merchants Association' }], photo: A.photo }) +
        '<section class="sec sec--tight"><div class="wrap"><div class="split"><div class="stack-s">' + fig(A.figure) + '<div class="prose">' + S.paras(A.body) + (A.source ? src(A.source) : '') + '</div></div><aside class="aside"><div class="panel"><h2>Get involved</h2><p>Any business or professional in Cahaba Heights is welcome.</p><div class="actions"><a class="btn btn--wide" href="' + S.link('membership.html') + '">Business membership</a><a class="btn btn--line btn--wide" href="' + S.link('sponsorship.html') + '">Sponsor an event</a><a class="btn btn--line btn--wide" href="merchant.html">Merchant sign-in</a></div></div>' +
        (S.socialLinks() ? '<div class="panel"><h2>Follow along</h2><p class="small">' + esc(A.socialNote || '') + '</p>' + S.socialLinks() + '</div>' : '') + '</aside></div></div></section>' +
        ((A.what || []).length ? '<section class="sec sec--butter"><div class="wrap">' + sechead('What the association does') + '<div class="cols3">' + A.what.map(function (w) { return '<div><h3>' + esc(w.title) + '</h3><p>' + esc(w.text) + '</p></div>'; }).join('') + '</div></div></section>' : '') +
        (members.length ? '<section class="sec"><div class="wrap">' + sechead('Association members', A.membersNote || '') + '<div class="grid">' + members.map(function (b) { return S.bizTile(b, { noStatus: true }); }).join('') + '</div></div></section>' : '');
    }
  };
  P.history = {
    title: function () { return 'Community history'; },
    html: function () {
      var H = S.C().history || {};
      return S.phead({ title: 'Community history', lede: H.intro, crumbs: [{ label: 'About', href: 'about.html' }, { label: 'History' }], photo: H.photo }) +
        '<section class="sec"><div class="wrap wrap--narrow" style="max-width:1000px"><ol class="timeline">' + (H.timeline || []).map(function (t) { return '<li><time>' + esc(t.year) + '</time><div><h3>' + esc(t.title) + '</h3><p>' + esc(t.text) + '</p>' + src(t.source) + '</div></li>'; }).join('') + '</ol>' +
        (H.note ? '<p class="small" style="margin-top:28px;max-width:70ch">' + esc(H.note) + '</p>' : '') + '</div></section>';
    }
  };
  P.gateway = {
    title: function () { return 'Gateway Project'; },
    html: function () {
      var G = S.C().gateway || {}, gnews = S.news().filter(function (n) { return n.kind === 'gateway'; });
      return S.phead({ title: 'The Gateway Project', lede: G.intro, crumbs: [{ label: 'Gateway Project' }], photo: G.photo, extra: G.status ? '<div class="btnrow"><span class="tag" style="background:var(--brass-soft);color:#3D2E06;border-color:var(--brass-soft)">Status: ' + esc(G.status) + '</span></div>' : '' }) +
        '<section class="sec sec--tight"><div class="wrap"><div class="split"><div class="stack">' + fig(G.figure) + '<div class="prose">' + S.paras(G.body) + '</div>' +
        ((G.updates || []).length ? '<div class="stack-s"><h2 class="d3">Project updates</h2><div class="nlist">' + G.updates.map(function (u) { return '<div class="nitem"><p class="meta">' + esc(U.fmtDate(u.date)) + '</p><h3>' + esc(u.title) + '</h3><p>' + esc(u.text) + '</p>' + src(u.source) + '</div>'; }).join('') + '</div></div>' : '') +
        (gnews.length ? '<div class="stack-s"><h2 class="d3">Related news</h2><div class="nlist">' + gnews.map(function (n) { return '<a class="nitem" href="' + S.link('article.html?n=' + encodeURIComponent(n.id)) + '"><p class="meta">' + esc(U.fmtDate(n.date)) + '</p><h3>' + esc(n.title) + '</h3><p>' + esc(n.summary) + '</p></a>'; }).join('') + '</div></div>' : '') + '</div>' +
        '<aside class="aside">' + ((G.milestones || []).length ? '<div class="panel"><h2>Where things stand</h2><ol class="track track--light">' + G.milestones.map(function (m) { return '<li class="is-' + esc(m.state) + '"><b>' + esc(m.label) + '</b><span>' + esc(m.note || '') + '</span></li>'; }).join('') + '</ol></div>' : '') +
        ((G.partners || []).length ? '<div class="panel"><h2>Who is involved</h2><dl class="deflist">' + G.partners.map(function (p) { return '<div><dt>' + esc(p.role) + '</dt><dd>' + esc(p.name) + '</dd></div>'; }).join('') + '</dl></div>' : '') +
        '<div class="panel"><h2>Support the project</h2><p>' + esc(G.support || 'Questions about the project or how to contribute? Write to the association.') + '</p><a class="btn" href="' + S.link('contact.html?topic=Gateway%20Project') + '">Contact the association</a></div></aside></div></div></section>';
    }
  };

  /* =================== NEWS =================== */
  P.news = {
    title: function () { return 'Community news'; },
    html: function () {
      var ns = S.news(), kind = q('kind');
      var list = ns.filter(function (n) { return !kind || n.kind === kind; });
      var chip = function (k, label) { return '<a class="chip' + (kind === k ? ' is-on' : '') + '" href="' + S.link('news.html' + (k ? '?kind=' + k : '')) + '">' + label + '</a>'; };
      return S.phead({ title: 'Community news', lede: 'Openings, city projects and announcements from around the Heights.', crumbs: [{ label: 'News' }] }) +
        '<section class="sec sec--tight"><div class="wrap wrap--narrow" style="max-width:1000px"><div class="chips" style="margin-bottom:26px">' + chip('', 'All') + chip('news', 'News') + chip('announcement', 'Announcements') + chip('gateway', 'Gateway Project') + '</div><div class="nlist">' +
        (list.map(function (n) { return '<a class="nitem" href="' + S.link('article.html?n=' + encodeURIComponent(n.id)) + '"><p class="meta">' + esc(U.fmtDate(n.date)) + (n.source && n.source.name ? ', reported by ' + esc(n.source.name) : '') + '</p><h3>' + esc(n.title) + '</h3><p>' + esc(n.summary) + '</p></a>'; }).join('') || '<p class="lede" style="padding:28px 0">Nothing posted here yet.</p>') + '</div></div></section>';
    }
  };
  P.article = {
    title: function () { var n = CH.find('news', q('n')); return n ? n.title : 'News'; },
    html: function () {
      var n = S.news().filter(function (x) { return x.id === q('n'); })[0];
      if (!n) return S.phead({ title: 'We could not find that story', crumbs: [{ label: 'News', href: 'news.html' }], extra: '<div class="btnrow"><a class="btn btn--brass" href="' + S.link('news.html') + '">All news</a></div>' });
      var others = S.news().filter(function (x) { return x.id !== n.id; }).slice(0, 3);
      return S.phead({ small: true, title: n.title, crumbs: [{ label: 'News', href: 'news.html' }], photo: n.image, extra: '<p class="note">' + esc(U.fmtDate(n.date, 'long')) + '</p>' }) +
        '<section class="sec sec--tight"><div class="wrap wrap--narrow"><div class="prose"><p class="lede">' + esc(n.summary) + '</p>' + S.paras(n.body) + (n.imageCredit ? '<p class="credit">Photo: ' + esc(n.imageCredit) + '</p>' : '') +
        (n.source && n.source.url ? '<p>Read the full report: <a href="' + esc(n.source.url) + '" target="_blank" rel="noopener">' + esc(n.source.name || S.host(n.source.url)) + '</a></p>' : '') + '</div>' +
        (others.length ? '<div style="margin-top:56px"><h2 class="d3" style="margin-bottom:14px">More from the Heights</h2><div class="nlist">' + others.map(function (o) { return '<a class="nitem" href="' + S.link('article.html?n=' + encodeURIComponent(o.id)) + '"><p class="meta">' + esc(U.fmtDate(o.date)) + '</p><h3>' + esc(o.title) + '</h3></a>'; }).join('') + '</div></div>' : '') + '</div></section>';
    }
  };

  /* =================== MEMBERSHIP / SPONSORSHIP =================== */
  function inquiry(topic, extra, btn) {
    return '<form class="form" data-form="inquiry" data-topic="' + esc(topic) + '"><div class="form__grid">' + field('Your name', 'name', { required: true, autocomplete: 'name' }) + field('Email', 'email', { type: 'email', required: true, autocomplete: 'email' }) + field('Business name', 'business', { required: true, span: !extra }) + (extra || '') +
      field('Anything we should know', 'message', { type: 'textarea', span: true }) + '</div><div><button class="btn" type="submit">' + esc(btn) + '</button></div>' + S.demoNote + '</form>';
  }
  P.membership = {
    title: function () { return 'Business membership'; },
    html: function () {
      var M = S.C().membership || {}, tiers = S.settings().membershipTiers || [];
      return S.phead({ title: 'Business membership', lede: M.intro, crumbs: [{ label: 'Merchants Association', href: 'association.html' }, { label: 'Membership' }] }) +
        '<section class="sec sec--tight"><div class="wrap">' + sechead('Ways to join', M.note) + '<div class="tiers">' + tiers.map(function (t) { return '<div class="tier"><h3>' + esc(t.name) + '</h3>' + (t.price ? '<p class="tier__p">' + U.money(t.price) + ' <small>a ' + esc(t.per || 'year') + (t.sample ? ', sample amount' : '') + '</small></p>' : '') + '<ul>' + (t.perks || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div></div></section>' +
        '<section class="sec sec--butter"><div class="wrap"><div class="split split--even"><div class="stack-s"><h2 class="d2">Ask about joining</h2><p class="lede">Tell us a little about your business and a board member will follow up.</p><p class="small">Already a member? <a class="tlink" href="merchant.html">Sign in to the merchant portal</a> to update your listing, post an offer or see your renewal date.</p></div>' +
        inquiry('Membership', field('Membership you are interested in', 'level', { type: 'select', options: tiers.map(function (t) { return [t.name, t.name]; }).concat([['Not sure yet', 'Not sure yet']]) }), 'Send membership inquiry') + '</div></div></section>';
    }
  };
  P.sponsorship = {
    title: function () { return 'Sponsorship opportunities'; },
    html: function () {
      var Sp = S.C().sponsorship || {}, levels = S.settings().sponsorLevels || [];
      var evs = S.events().filter(function (e) { return !e.sample && e.category !== 'association'; }), seen = {}, names = [];
      evs.forEach(function (e) { var k = e.series || e.id; if (!seen[k]) { seen[k] = 1; names.push(e); } });
      return S.phead({ title: 'Sponsorship opportunities', lede: Sp.intro, crumbs: [{ label: 'Merchants Association', href: 'association.html' }, { label: 'Sponsorship' }] }) +
        '<section class="sec sec--tight"><div class="wrap">' + sechead('Sponsor levels', Sp.note) + '<div class="tiers">' + levels.map(function (t) { return '<div class="tier"><h3>' + esc(t.name) + '</h3>' + (t.amount ? '<p class="tier__p">' + U.money(t.amount) + (t.sample ? ' <small>sample amount</small>' : '') + '</p>' : '') + '<ul>' + (t.perks || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div></div></section>' +
        (names.length ? '<section class="sec sec--tight"><div class="wrap">' + sechead('Events you can put your name on') + '<div class="namelist">' + names.map(function (e) { return '<a href="' + S.link('event.html?e=' + encodeURIComponent(e.id)) + '">' + esc(e.name) + '</a>'; }).join('') + '</div></div></section>' : '') +
        '<section class="sec sec--butter"><div class="wrap"><div class="split split--even"><div class="stack-s"><h2 class="d2">Become a sponsor</h2><p class="lede">Send a note and the association will share what is open for the next event.</p></div>' +
        inquiry('Sponsorship', field('Level you are interested in', 'level', { type: 'select', options: levels.map(function (t) { return [t.name, t.name]; }).concat([['Not sure yet', 'Not sure yet']]) }), 'Send sponsorship inquiry') + '</div></div></section>';
    }
  };

  /* =================== GALLERY =================== */
  P.gallery = {
    title: function () { return 'Community photo gallery'; },
    html: function () {
      var g = S.gallery(), album = q('album'), albums = [];
      g.forEach(function (x) { if (x.album && albums.indexOf(x.album) === -1) albums.push(x.album); });
      var list = g.filter(function (x) { return !album || x.album === album; });
      return S.phead({ title: 'Photo gallery', lede: 'The Heights through the seasons.', crumbs: [{ label: 'Gallery' }] }) +
        '<section class="sec sec--tight"><div class="wrap">' + (albums.length > 1 ? '<div class="chips" style="margin-bottom:26px"><a class="chip' + (album ? '' : ' is-on') + '" href="' + S.link('gallery.html') + '">All photos</a>' + albums.map(function (a) { return '<a class="chip' + (album === a ? ' is-on' : '') + '" href="' + S.link('gallery.html?album=' + encodeURIComponent(a)) + '">' + esc(a) + '</a>'; }).join('') + '</div>' : '') +
        (list.length ? '<div class="masonry">' + list.map(function (x, i) { return '<figure><button type="button" data-light="' + i + '" aria-label="Enlarge photo: ' + esc(x.caption || '') + '">' + S.img(x.src, x.caption || '', x.w && x.h ? 'width="' + x.w + '" height="' + x.h + '"' : '') + '</button><figcaption>' + esc(x.caption || '') + (x.credit ? ' <span style="opacity:.8">Photo: ' + esc(x.credit) + '</span>' : '') + '</figcaption></figure>'; }).join('') + '</div>' : '<p class="lede">Photos are on their way.</p>') + '</div></section>';
    },
    wire: function (main) {
      var album = q('album'), list = S.gallery().filter(function (x) { return !album || x.album === album; });
      main.querySelectorAll('[data-light]').forEach(function (b) { b.addEventListener('click', function () { S.lightbox(list, +b.getAttribute('data-light')); }); });
    }
  };

  /* =================== CONTACT + SUBMISSIONS =================== */
  P.contact = {
    title: function () { return 'Contact'; },
    html: function () {
      var Cn = S.C().contact || {}, topic = q('topic');
      var topics = ['General', 'Events', 'Membership', 'Sponsorship', 'Gateway Project', 'Website'];
      return S.phead({ title: 'Contact the association', lede: Cn.intro, crumbs: [{ label: 'Contact' }] }) +
        '<section class="sec sec--tight"><div class="wrap"><div class="split"><form class="form" data-form="contact"><div class="form__grid">' + field('Your name', 'name', { required: true, autocomplete: 'name' }) + field('Email', 'email', { type: 'email', required: true, autocomplete: 'email' }) +
        field('What is this about', 'topic', { type: 'select', span: true, required: true, options: topics.map(function (t) { return [t, t]; }) }) + field('Message', 'message', { type: 'textarea', required: true, span: true }) + '</div><div><button class="btn" type="submit">Send message</button></div>' + S.demoNote + '</form>' +
        '<aside class="aside"><div class="panel"><h2>Cahaba Heights Merchants Association</h2><dl class="deflist">' + (Cn.email ? '<div><dt>Email</dt><dd><a href="mailto:' + esc(Cn.email) + '">' + esc(Cn.email) + '</a></dd></div>' : '') + (Cn.phone ? '<div><dt>Phone</dt><dd><a href="' + S.tel(Cn.phone) + '">' + esc(Cn.phone) + '</a></dd></div>' : '') + (Cn.address ? '<div><dt>Where</dt><dd>' + esc(Cn.address) + '</dd></div>' : '') + '</dl>' + S.socialLinks() + '</div>' +
        '<div class="panel"><h2>Looking for something else?</h2><div class="actions"><a class="btn btn--line btn--wide" href="' + S.link('submit-business.html') + '">Submit a business listing</a><a class="btn btn--line btn--wide" href="' + S.link('submit-event.html') + '">Submit an event</a></div></div></aside></div></div></section>';
    },
    wire: function (main) { var t = q('topic'), sel = main.querySelector('[name=topic]'); if (t && sel) sel.value = t; }
  };
  P['submit-event'] = {
    title: function () { return 'Submit an event'; },
    html: function () {
      return S.phead({ title: 'Submit an event', lede: 'Hosting something in the Heights that neighbors should know about? Send the details. The association reviews every submission before it goes on the calendar.', crumbs: [{ label: 'Events', href: 'events.html' }, { label: 'Submit an event' }] }) +
        '<section class="sec sec--tight"><div class="wrap wrap--narrow"><form class="form" data-form="event"><fieldset class="fset"><legend>The event</legend><div class="form__grid">' + field('Event name', 'name', { required: true, span: true }) + field('Short description', 'summary', { type: 'textarea', required: true, span: true, hint: 'Two or three sentences is plenty.' }) +
        field('Kind of event', 'category', { type: 'select', required: true, options: [['community', 'Community event'], ['market', 'Pop-up market'], ['promotion', 'Business promotion or sale']] }) + field('Date', 'date', { type: 'date', required: true }) + field('Start time', 'startTime', { type: 'time' }) + field('End time', 'endTime', { type: 'time' }) + '</div></fieldset>' +
        '<fieldset class="fset"><legend>Where</legend><div class="form__grid">' + field('Place name', 'locationName', { required: true, placeholder: 'Shop, park or center' }) + field('Street address', 'address', { autocomplete: 'street-address' }) + '</div></fieldset>' +
        '<fieldset class="fset"><legend>Who to contact</legend><div class="form__grid">' + field('Your name', 'contactName', { required: true, autocomplete: 'name' }) + field('Email', 'contactEmail', { type: 'email', required: true, autocomplete: 'email' }) + '</div></fieldset><div><button class="btn" type="submit">Send event for review</button></div>' + S.demoNote + '</form></div></section>';
    }
  };
  P['submit-business'] = {
    title: function () { return 'Submit a business listing'; },
    html: function () {
      var days = [['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'], ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday']];
      return S.phead({ title: 'Submit a business listing', lede: 'Any business located in Cahaba Heights can be listed. Fill this in once; after it is approved you can keep it current yourself in the merchant portal.', crumbs: [{ label: 'Directory', href: 'directory.html' }, { label: 'Submit a listing' }] }) +
        '<section class="sec sec--tight"><div class="wrap wrap--narrow"><form class="form" data-form="business"><fieldset class="fset"><legend>Your business</legend><div class="form__grid">' + field('Business name', 'name', { required: true, span: true }) + field('Category', 'category', { type: 'select', required: true, options: catOptions() }) + field('What kind of business', 'subcategory', { placeholder: 'Bakery, law office, yoga studio' }) +
        field('Description', 'description', { type: 'textarea', required: true, span: true, hint: 'What you would tell a new neighbor about your business.' }) + '</div></fieldset>' +
        '<fieldset class="fset"><legend>Where to find you</legend><div class="form__grid">' + field('Street address', 'address', { required: true, span: true, autocomplete: 'street-address' }) + field('Phone', 'phone', { type: 'tel', autocomplete: 'tel' }) + field('Website', 'website', { type: 'url', placeholder: 'https://' }) + field('Instagram link', 'instagram', { type: 'url', placeholder: 'https://instagram.com/' }) + field('Facebook link', 'facebook', { type: 'url', placeholder: 'https://facebook.com/' }) + '</div></fieldset>' +
        '<fieldset class="fset"><legend>Hours</legend><label class="check"><input type="checkbox" name="noHours"><span>Do not list hours (by appointment, or they change often)</span></label><div class="hoursgrid" id="hoursgrid">' + days.map(function (d) { return '<label for="h_' + d[0] + '" class="flabel">' + d[1] + '</label><input class="input" id="h_' + d[0] + '" name="h_' + d[0] + '" placeholder="10:00 AM – 5:00 PM, or Closed">'; }).join('') + '</div></fieldset>' +
        '<fieldset class="fset"><legend>Who to contact</legend><div class="form__grid">' + field('Your name', 'contactName', { required: true, autocomplete: 'name' }) + field('Email', 'contactEmail', { type: 'email', required: true, autocomplete: 'email' }) + '</div><label class="check"><input type="checkbox" name="wantsMembership"><span>Send me information about joining the Merchants Association</span></label></fieldset>' +
        '<div><button class="btn" type="submit">Send listing for review</button></div>' + S.demoNote + '</form></div></section>';
    },
    wire: function (main) { var c = main.querySelector('[name=noHours]'), g = main.querySelector('#hoursgrid'); c.addEventListener('change', function () { g.hidden = c.checked; }); }
  };
})();
