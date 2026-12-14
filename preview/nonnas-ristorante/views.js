/* Nonna's Ristorante concept — page sections rendered from the demo store.
   Used twice: by build.js (static first paint) and by site.js (live updates from the dashboard). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core.js'));
  else root.NonnaViews = factory(root.Nonna);
})(typeof self !== 'undefined' ? self : this, function (N) {
  var esc = N.esc;
  function activeMenu(id, src) { var m = N.menu(id, src); return m && N.menuState(m, N.today()) === 'active' ? m : null; }

  function homeDishes() {
    var its = N.itemsOf('dinner').filter(function (i) { return i.feature && !i.hidden && i.photo; }).slice(0, 6);
    return its.map(function (i, n) {
      return '<a class="dish' + (i.avail ? '' : ' is-out') + '" href="menu.html#' + i.id + '"><figure>' + N.img(i.photo, { alt: i.name + ' at Nonna’s Ristorante', small: n > 0, sizes: '(max-width: 900px) 78vw, 55vw' }) + '</figure>' +
        '<span class="dish-txt"><b>' + esc(i.it || i.name) + '</b><span>' + (i.price != null ? N.price(i.price) : '') + '</span><em>' + esc((i.it ? i.name + '. ' : '') + i.desc) + (i.avail ? '' : ' Temporarily unavailable.') + '</em></span></a>';
    }).join('');
  }
  function ticket(m, o) {
    o = o || {}; var list = N.itemsOf(m.id), st = N.menuState(m, N.today());
    var body = m.sections.map(function (sec) {
      var its = list.filter(function (i) { return i.sec === sec.id && !i.hidden; }); if (!its.length) return '';
      return '<p class="kicker" style="margin:.9em 0 0">' + esc(sec.name) + (sec.sub ? ', ' + esc(sec.sub.toLowerCase()) : '') + '</p><ul class="plain-list">' +
        its.slice(0, o.max || 99).map(function (i) { return '<li>' + esc(i.name) + '</li>'; }).join('') + (its.length > (o.max || 99) ? '<li>and ' + (its.length - o.max) + ' more</li>' : '') + '</ul>';
    }).join('');
    return '<article class="ticket" id="m-' + m.id + '">' + (m.price ? '<p class="big">$' + N.price(m.price) + '</p>' : '') +
      '<h3>' + esc(m.name) + (st !== 'active' ? '<span class="state state-' + st + '">' + st.charAt(0).toUpperCase() + st.slice(1) + '</span>' : '') + '</h3>' +
      (m.when ? '<p class="when">' + esc(m.when) + '</p>' : '') + (m.intro ? '<p class="muted">' + esc(m.intro) + '</p>' : '') +
      (o.brief ? '' : body) + '<p style="margin:1em 0 0"><a class="textlink" href="menu.html?m=' + m.id + '">View this menu<span class="sr">: ' + esc(m.name) + '</span></a></p></article>';
  }
  function specialMenus(src) { return N.get()[src || 'published'].menus.filter(function (m) { return m.kind === 'special'; }); }
  function homeSpecials() {
    var evs = N.upcoming(function (e) { return e.kind !== 'closure' && e.kind !== 'hours' && e.kind !== 'announcement'; });
    var feat = evs.filter(function (e) { return e.featured; });
    var next = evs.filter(function (e) { return !e.featured; })[0];
    var show = feat.slice(0, 3); if (next && show.length < 4) show.push(next);
    var ann = N.upcoming(function (e) { return e.kind === 'announcement' || e.kind === 'hours'; });
    var html = '';
    if (show.length) html += '<div class="ev-list">' + show.map(function (e) { return N.eventHTML(e, {}); }).join('') + '</div>';
    var standing = specialMenus().filter(function (m) { return (m.id === 'early' || m.id === 'happy' || !m.expireAt) && N.menuState(m, N.today()) === 'active'; });
    if (standing.length) html += '<div class="tickets" style="margin-top:22px">' + standing.map(function (m) { return ticket(m, { brief: false, max: 4 }); }).join('') + '</div>';
    if (!html) html = '<p class="empty">No special dining events are scheduled right now. Dinner is served nightly.</p>';
    return html;
  }
  function eventsPage() {
    var up = N.upcoming(function (e) { return e.kind !== 'closure'; });
    var seasonal = up.filter(function (e) { return !e.series; });
    var series = up.filter(function (e) { return e.series; });
    var html = '';
    html += '<section aria-labelledby="h-seasonal"><h2 id="h-seasonal">Holiday and seasonal dining</h2><p class="lede" style="margin:.6em 0 1.4em">Heated deck, harbor views and Chef Tim Creehan’s Italian cooking.</p>' +
      (seasonal.length ? '<div class="ev-list">' + seasonal.map(function (e) { return N.eventHTML(e, {}); }).join('') + '</div>' : '<p class="empty">Nothing on the calendar yet. New dates appear here as soon as they are announced.</p>') + '</section>';
    var regions = []; series.forEach(function (e) { if (regions.indexOf(e.region) < 0) regions.push(e.region); });
    html += '<section aria-labelledby="h-uncorked" style="margin-top:clamp(48px,7vw,96px)" id="italia-uncorked"><h2 id="h-uncorked">Italia Uncorked</h2>' +
      '<p class="lede" style="margin:.6em 0 1.4em">Join us every month from October through March for an exciting and educational celebration of Italian regional wines, hosted by certified sommelier Kevin Moran.</p>';
    if (!regions.length) html += '<p class="empty">This season’s wine dinners have all been poured. The next series will be posted here.</p>';
    regions.forEach(function (r) {
      var evs = series.filter(function (e) { return e.region === r; });
      html += '<div class="region"><div><p class="region-month">' + N.MONTHS[N.parts(evs[0].start).mo - 1] + '</p><h3>' + esc(r) + '</h3><p class="muted" style="margin-top:.8em">' + esc(N.get().regions[r] || '') + '</p></div>' +
        '<div class="ev-list">' + evs.map(function (e) { return N.eventHTML(e, { image: false }); }).join('') + '</div></div>';
    });
    html += '</section>';
    var past = N.pastEvents();
    var pastHTML = past.length ? '<details class="archive"><summary>Past events (' + past.length + ')</summary><div class="ev-list" style="padding-bottom:20px">' + past.map(function (e) { return N.eventHTML(e, { past: true, image: false }); }).join('') + '</div></details>' : '';
    return html + pastHTML;
  }
  function specialsPage() {
    var day = N.today(), all = specialMenus();
    var live = all.filter(function (m) { var s = N.menuState(m, day); return s === 'active' || s === 'scheduled'; });
    var old = all.filter(function (m) { var s = N.menuState(m, day); return s === 'expired' || s === 'archived'; });
    var html = live.length ? '<div class="tickets">' + live.map(function (m) { return ticket(m, {}); }).join('') + '</div>' : '<p class="empty">No special menus are being served right now.</p>';
    if (old.length) html += '<details class="archive"><summary>Past menus (' + old.length + ')</summary><ul class="plain-list">' + old.map(function (m) {
      return '<li><a href="menu.html?m=' + m.id + '">' + esc(m.name) + '</a> <span class="muted" style="font:400 .9rem var(--sans)">' + esc(m.when || '') + '</span></li>'; }).join('') + '</ul></details>';
    return html;
  }
  function specialsStrip() {
    var sp = N.get().specials.filter(function (x) { return x.on; });
    if (!sp.length) return '';
    return '<aside class="specials" aria-label="Today’s specials"><h2>Today’s specials</h2><ul>' + sp.map(function (x) {
      return '<li><span class="mi-name">' + esc(x.title) + (x.demo ? ' <span class="demo-chip">Demonstration entry</span>' : '') + '</span>' + (x.price != null ? '<span class="mi-price">' + N.price(x.price) + '</span>' : '') + (x.desc ? '<span class="mi-desc">' + esc(x.desc) + '</span>' : '') + '</li>'; }).join('') + '</ul></aside>';
  }
  function hoursTable() {
    return '<table class="hours-t"><caption class="sr">Opening hours</caption><tbody>' + N.hoursRows().map(function (r) { return '<tr><th scope="row">' + esc(r.label) + '</th><td>' + esc(r.text) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function parking() { return '<ol class="steps">' + N.get().biz.parking.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>'; }
  function faqs() { return '<div class="faq">' + N.get().content.faqs.map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('') + '</div>'; }
  function cancel() { return '<div class="faq">' + N.get().content.policies.cancel.map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('') + '</div>'; }
  function groups() { return '<ul class="plain-list">' + N.get().content.policies.groups.map(function (g) { return '<li style="font:400 1rem/1.5 var(--sans)">' + esc(g) + '</li>'; }).join('') + '</ul>'; }
  function gallery() { return N.get().content.gallery.map(function (g) { return '<button type="button" data-full="' + g + '" aria-label="Enlarge photo">' + N.img(g, { small: true, alt: 'Nonna’s Ristorante' }) + '</button>'; }).join(''); }

  /* ---- menu pages ---- */
  function menuBlock(m, o) {
    o = o || {}; var r = N.menuHTML(m, N.itemsOf(m.id, o.src), o);
    return { count: r.count, html: (o.title ? '<h2 class="group-head" id="g-' + m.id + '">' + esc(m.name) + '</h2>' : '') +
      (m.intro && !o.q ? '<p class="menu-intro">' + esc(m.intro) + '</p>' : '') + r.html + (r.count && !o.q ? N.notesHTML(m) : '') };
  }
  /* ids: array of menu ids. returns {html,count,nav} */
  function menuPage(ids, o) {
    o = o || {}; var total = 0, html = '', nav = [];
    ids.forEach(function (id) {
      var m = N.menu(id, o.src); if (!m) return;
      var oo = {}; for (var k in o) oo[k] = o[k]; oo.title = ids.length > 1; oo.headingLevel = ids.length > 1 ? 3 : 2;
      var b = menuBlock(m, oo); total += b.count; if (b.count) html += b.html;
      m.sections.forEach(function (s) { nav.push({ id: 'sec-' + s.id, name: s.name, menu: m.name }); });
    });
    if (!total) html = '<p class="empty">Nothing on the menu matches' + (o.q ? ' “' + esc(o.q) + '”' : ' those filters') + '. Try a different word, or clear the search.</p>';
    return { html: html, count: total, nav: nav };
  }
  function wineFacets() {
    var f = { country: [], region: [], grape: [] };
    N.get().published.items.forEach(function (i) { if (!i.wine || i.hidden) return; ['country', 'region', 'grape'].forEach(function (k) { var v = i.wine[k]; if (v && f[k].indexOf(v) < 0) f[k].push(v); }); });
    f.country.sort(); f.region.sort(); f.grape.sort(); return f;
  }
  function wineFilter(fl) {
    return function (i) {
      var w = i.wine; if (!w) return false;
      if (fl.type && w.type !== fl.type) return false;
      if (fl.country && w.country !== fl.country) return false;
      if (fl.region && w.region !== fl.region) return false;
      if (fl.grape && w.grape !== fl.grape) return false;
      if (fl.pour === 'glass' && w.glass == null) return false;
      if (fl.pour === 'bottle' && w.bottle == null) return false;
      if (fl.price) { var b = w.bottle; if (b == null) return false; if (fl.price === 'a' && !(b < 60)) return false; if (fl.price === 'b' && !(b >= 60 && b <= 100)) return false; if (fl.price === 'c' && !(b > 100)) return false; }
      return true;
    };
  }
  var WGROUPS = [['By the glass', 'g-glass'], ['By the bottle', 'g-bottle'], ['Cocktails', 'g-cocktails'], ['Beer & spirits', 'g-beer'], ['Coffee & soft drinks', 'g-coffee']];
  function winePage(fl, o) {
    fl = fl || {}; o = o || {};
    var wineOnly = !!(fl.type || fl.country || fl.region || fl.grape || fl.pour || fl.price);
    var html = '', total = 0, wines = 0;
    WGROUPS.forEach(function (g) {
      var out = '';
      ['bar', 'winelist'].forEach(function (id) {
        var m = N.menu(id, o.src); if (!m || N.menuState(m, N.today()) !== 'active' && !o.src) return;
        var secs = m.sections.filter(function (s) { return s.group === g[0]; }); if (!secs.length) return;
        var mm = N.clone(m); mm.sections = secs;
        var r = N.menuHTML(mm, N.itemsOf(id, o.src), { q: fl.q, headingLevel: 3, filter: function (i) { if (i.wine) return wineFilter(fl)(i); return !wineOnly; } });
        out += r.html; total += r.count; if (secs[0].wine) wines += r.count;
      });
      if (out) html += '<h2 class="group-head" id="' + g[1] + '">' + g[0] + '</h2>' + (g[1] === 'g-glass' ? '<p class="menu-intro">Happy Hour in the Bar, 4 – 6pm: up to 50% off. Happy Hour prices are shown beside each pour.</p>' : '') + out;
    });
    if (!total) html = '<p class="empty">No wines or drinks match those choices. Clear a filter to see more.</p>';
    else html += N.notesHTML({ notes: ['For full bottles please view the Nonna’s Ristorante Wine List', 'Menu prices are cash payments; credit card payments add 3% convenience fee.'] });
    return { html: html, count: total, wines: wines, filtered: wineOnly || !!fl.q };
  }
  function counts() {
    var its = N.get().published.items.filter(function (i) { return !i.hidden; });
    return { glass: its.filter(function (i) { return i.menu === 'bar' && i.wine; }).length, bottle: its.filter(function (i) { return i.menu === 'winelist'; }).length,
      cocktails: its.filter(function (i) { return /^c-/.test(i.sec) && i.sec !== 'c-mock'; }).length };
  }
  function sheet(i) {
    var w = i.wine, rows = '';
    if (w) {
      [['Type', w.type], ['Region', w.region], ['Country', w.country], ['Grape', w.grape], ['Vintage', w.vintage], ['Size', w.size], ['Bin', w.bin],
        ['By the glass', w.glass != null ? '$' + N.price(w.glass) : ''], ['Happy Hour, 4 – 6pm in the Bar', w.hh != null ? '$' + N.price(w.hh) : ''], ['Bottle', w.bottle != null ? '$' + N.price(w.bottle) : ''],
        ['Suggested pairing', w.pairing]].forEach(function (r) { if (r[1]) rows += '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; });
    }
    var m = N.menu(i.menu), sec = m ? m.sections.filter(function (s) { return s.id === i.sec; })[0] : null;
    return (i.photo ? '<div class="sheet-img">' + N.img(i.photo, { alt: i.name, sizes: '(max-width:700px) 100vw, 520px' }) + '</div>' : '') +
      '<div class="sheet-body"><p class="kicker">' + esc((m ? m.name : '') + (sec ? ', ' + sec.name : '')) + '</p><h2 id="sheet-title">' + esc(i.name) + '</h2>' +
      (i.it ? '<p class="mi-it" lang="it" style="font-size:1.15rem">' + esc(i.it) + '</p>' : '') +
      (!w && i.price != null ? '<p class="sheet-price">$' + N.price(i.price) + '</p>' : '') +
      (i.desc ? '<p>' + esc(i.desc) + '</p>' : '') +
      (i.opts && i.opts.length ? '<p class="muted">' + i.opts.map(function (x) { return esc(x.label) + ' $' + N.price(x.price); }).join(' · ') + '</p>' : '') +
      (rows ? '<dl>' + rows + '</dl>' : '') +
      (N.itemHTML({ id: 'x', name: '', desc: '', avail: i.avail, chef: i.chef, popular: i.popular, seasonal: i.seasonal, diet: i.diet }).match(/<p class="mi-tags">.*?<\/p>/) || [''])[0] +
      (!i.avail ? '<p class="muted">This item is temporarily unavailable. Please ask your server for a suggestion.</p>' : '') +
      '<p class="muted" style="font-size:.86rem;margin-top:1.4em">Dietary and allergen details are shown only when confirmed by the restaurant. Please tell your server about any allergies.</p>' +
      '<div class="btn-row" style="margin-top:1.2em"><a class="btn btn-wine" data-l="reserve" href="' + esc(N.get().biz.links.reserve) + '" target="_blank" rel="noopener">Reserve a table</a>' +
      (i.menu === 'dinner' ? '<a class="btn btn-line" data-l="order" href="' + esc(N.get().biz.links.order) + '" target="_blank" rel="noopener">Order online</a>' : '') + '</div></div>';
  }

  return { specialsStrip: specialsStrip, homeDishes: homeDishes, homeSpecials: homeSpecials, eventsPage: eventsPage, specialsPage: specialsPage, hoursTable: hoursTable, parking: parking, faqs: faqs, cancel: cancel, groups: groups,
    gallery: gallery, menuPage: menuPage, winePage: winePage, wineFacets: wineFacets, counts: counts, sheet: sheet, ticket: ticket, WGROUPS: WGROUPS, activeMenu: activeMenu, specialMenus: specialMenus };
});
