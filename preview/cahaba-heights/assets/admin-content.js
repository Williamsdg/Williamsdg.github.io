/* Heights Desk: website content editor (draft, live preview, publish), news, photo gallery, media library. */
(function () {
  'use strict';
  var CH = window.CH, U = CH.util, esc = U.esc, Desk = window.Desk, A = window.Admin, f = A.f;

  var PAGES = [['index.html', 'Home'], ['directory.html', 'Business directory'], ['map.html', 'Neighborhood map'], ['events.html', 'Events'], ['shop-local.html', 'Shop local'], ['eat-drink.html', 'Eat and drink'],
    ['about.html', 'About Cahaba Heights'], ['history.html', 'Community history'], ['gateway.html', 'Gateway Project'], ['news.html', 'News'], ['gallery.html', 'Photo gallery'], ['association.html', 'Merchants Association'],
    ['membership.html', 'Business membership'], ['sponsorship.html', 'Sponsorship'], ['contact.html', 'Contact'], ['submit-event.html', 'Submit an event'], ['submit-business.html', 'Submit a business listing'], ['merchant.html', 'Merchant sign-in']];
  var LINK = function (k, label) { return { t: 'page', k: k, label: label || 'Goes to' }; };
  var linkFields = [{ t: 'text', k: 'label', label: 'Label' }, LINK('href')];

  /* Each section edits part of CH.content('draft'). keys = top-level parts it owns (used for the "changed" dot). */
  var SECTIONS = [
    { id: 'banner', name: 'Announcement banner', page: 'index.html', keys: ['banner'], intro: 'The strip across the top of every page. Use it for one timely message.', fields: [
      { t: 'switch', p: 'banner.on', label: 'Show the announcement banner' },
      { t: 'area', p: 'banner.text', label: 'Announcement', rows: 2 },
      { t: 'text', p: 'banner.linkLabel', label: 'Link label', half: true }, { t: 'page', p: 'banner.linkHref', label: 'Link goes to', half: true },
      { t: 'select', p: 'banner.tone', label: 'Color', options: [['gold', 'Gold'], ['green', 'Green'], ['brick', 'Brick']], half: true }
    ] },
    { id: 'hero', name: 'Homepage headline and photographs', page: 'index.html', keys: ['hero', 'taglines'], intro: 'The first thing a visitor sees.', fields: [
      { t: 'text', p: 'hero.headline', label: 'Headline' },
      { t: 'area', p: 'hero.sub', label: 'Line under the headline', rows: 2 },
      { t: 'pictures', p: 'hero.images', label: 'Hero photographs', hint: 'Wide photographs work best. With more than one, the homepage rotates through them.' },
      { t: 'text', p: 'hero.ctaLabel', label: 'First button', half: true }, { t: 'page', p: 'hero.ctaHref', label: 'First button goes to', half: true },
      { t: 'text', p: 'hero.cta2Label', label: 'Second button', half: true }, { t: 'page', p: 'hero.cta2Href', label: 'Second button goes to', half: true },
      { t: 'text', p: 'taglines.secondary', label: 'Tagline' }, { t: 'text', p: 'taglines.tertiary', label: 'Second tagline' }
    ] },
    { id: 'featured', name: 'Featured businesses', page: 'index.html', keys: ['featuredIds'], intro: 'The businesses shown on the homepage, in this order.', custom: 'featured' },
    { id: 'home', name: 'Homepage sections', page: 'index.html', keys: ['explore', 'seasonal'], intro: 'Headings and short text for two homepage sections.', fields: [
      { t: 'text', p: 'explore.title', label: 'Explore heading' }, { t: 'area', p: 'explore.text', label: 'Explore text', rows: 3 },
      { t: 'text', p: 'seasonal.title', label: 'Seasonal promotions heading' }, { t: 'area', p: 'seasonal.text', label: 'Seasonal promotions text', rows: 2 }
    ] },
    { id: 'nav', name: 'Navigation', page: 'index.html', keys: ['nav'], intro: 'The menu at the top of every page.', fields: [
      { t: 'list', p: 'nav', label: 'Menu items', item: 'Menu item', titleKey: 'label', blank: { label: 'New item', href: 'index.html', children: [] }, fields: [
        { t: 'text', k: 'label', label: 'Label', half: true }, { t: 'page', k: 'href', label: 'Goes to', half: true },
        { t: 'list', k: 'children', label: 'Drop-down links', item: 'Link', titleKey: 'label', compact: true, blank: { label: 'New link', href: 'index.html' }, fields: [{ t: 'text', k: 'label', label: 'Label', half: true }, { t: 'page', k: 'href', label: 'Goes to', half: true }] }
      ] }
    ] },
    { id: 'about', name: 'About page', page: 'about.html', keys: ['about'], intro: 'The About Cahaba Heights page.', fields: [
      { t: 'area', p: 'about.intro', label: 'Opening paragraph', rows: 3 }, { t: 'paras', p: 'about.body', label: 'Page text' },
      { t: 'auto', p: 'about.facts', label: 'Quick facts', item: 'Fact', blank: { label: '', value: '' } },
      { t: 'auto', p: 'about.neighbors', label: 'Nearby neighborhoods', item: 'Neighbor', blank: { name: '', text: '' } }
    ] },
    { id: 'association', name: 'Merchants Association page', page: 'association.html', keys: ['association'], intro: 'Who the association is and what it does.', fields: [
      { t: 'area', p: 'association.intro', label: 'Opening paragraph', rows: 3 }, { t: 'paras', p: 'association.body', label: 'Page text' },
      { t: 'auto', p: 'association.what', label: 'What the association does', item: 'Item', blank: { title: '', text: '' } }
    ] },
    { id: 'history', name: 'History timeline', page: 'history.html', keys: ['history'], intro: 'The community history page. Add a source for each entry so it can be checked.', fields: [
      { t: 'area', p: 'history.intro', label: 'Opening paragraph', rows: 3 },
      { t: 'list', p: 'history.timeline', label: 'Timeline', item: 'Entry', titleKey: 'year', title2: 'title', blank: { year: '', title: '', text: '', source: '' }, fields: [
        { t: 'text', k: 'year', label: 'Year', half: true }, { t: 'text', k: 'title', label: 'Title', half: true }, { t: 'area', k: 'text', label: 'What happened', rows: 3 }, { t: 'text', k: 'source', label: 'Source link' }
      ] }
    ] },
    { id: 'gateway', name: 'Gateway Project', page: 'gateway.html', keys: ['gateway'], intro: 'Status, milestones and dated updates for the Gateway Project page.', fields: [
      { t: 'area', rows: 2, p: 'gateway.status', label: 'Current status', hint: 'One short line, for example: Design under review.' },
      { t: 'area', p: 'gateway.intro', label: 'Opening paragraph', rows: 3 }, { t: 'paras', p: 'gateway.body', label: 'Page text' },
      { t: 'list', p: 'gateway.milestones', label: 'Milestones', item: 'Milestone', titleKey: 'label', compact: true, blank: { label: '', state: 'next' }, fields: [
        { t: 'text', k: 'label', label: 'Milestone', half: true }, { t: 'select', k: 'state', label: 'Where it stands', options: [['done', 'Done'], ['now', 'Happening now'], ['next', 'Still to come']], half: true }
      ] },
      { t: 'list', p: 'gateway.updates', label: 'Dated updates', item: 'Update', titleKey: 'date', title2: 'title', blank: { date: '', title: '', text: '', source: '' }, fields: [
        { t: 'date', k: 'date', label: 'Date', half: true }, { t: 'text', k: 'title', label: 'Title', half: true }, { t: 'area', k: 'text', label: 'Update', rows: 3 }, { t: 'text', k: 'source', label: 'Source link' }
      ] },
      { t: 'auto', p: 'gateway.sources', label: 'Sources', item: 'Source', blank: { label: '', url: '' } }
    ] },
    { id: 'parking', name: 'Parking', page: 'map.html', keys: ['parking'], intro: 'Parking information shown with the neighborhood map. List only what has been confirmed.', fields: [
      { t: 'area', p: 'parking.note', label: 'Parking note', rows: 3 },
      { t: 'text', p: 'parking.source.name', label: 'Source name', half: true }, { t: 'text', p: 'parking.source.url', label: 'Source link', half: true },
      { t: 'list', p: 'parking.lots', label: 'Parking areas', item: 'Parking area', titleKey: 'name', blank: { name: '', note: '', lat: null, lng: null }, fields: [
        { t: 'text', k: 'name', label: 'Name' }, { t: 'area', k: 'note', label: 'Note', rows: 2 }, { t: 'num', k: 'lat', label: 'Latitude', half: true }, { t: 'num', k: 'lng', label: 'Longitude', half: true }
      ] }
    ] },
    { id: 'shop', name: 'Shop local page', page: 'shop-local.html', keys: ['shopLocal'], intro: 'The Shop local page.', fields: [
      { t: 'area', p: 'shopLocal.intro', label: 'Opening paragraph', rows: 3 },
      { t: 'list', p: 'shopLocal.reasons', label: 'Reasons to shop local', item: 'Reason', titleKey: 'title', blank: { title: '', text: '' }, fields: [{ t: 'text', k: 'title', label: 'Title' }, { t: 'area', k: 'text', label: 'Text', rows: 2 }] }
    ] },
    { id: 'eat', name: 'Eat and drink page', page: 'eat-drink.html', keys: ['eatDrink'], intro: 'The Eat and drink page.', fields: [{ t: 'area', p: 'eatDrink.intro', label: 'Opening paragraph', rows: 3 }] },
    { id: 'membership', name: 'Membership page', page: 'membership.html', keys: ['membership'], intro: 'The text on the Business membership page. Tiers and dues are set under Membership.', fields: [
      { t: 'area', p: 'membership.intro', label: 'Opening paragraph', rows: 4 }, { t: 'area', p: 'membership.note', label: 'Note under the tiers', rows: 2 }
    ] },
    { id: 'sponsorship', name: 'Sponsorship page', page: 'sponsorship.html', keys: ['sponsorship'], intro: 'The text on the Sponsorship page. Levels and amounts are set under Sponsorship.', fields: [
      { t: 'area', p: 'sponsorship.intro', label: 'Opening paragraph', rows: 4 }, { t: 'area', p: 'sponsorship.note', label: 'Note under the levels', rows: 2 }
    ] },
    { id: 'contact', name: 'Contact information', page: 'contact.html', keys: ['contact'], intro: 'Shown on the Contact page and in the footer.', fields: [
      { t: 'area', p: 'contact.intro', label: 'Opening paragraph', rows: 3 }, { t: 'text', p: 'contact.email', label: 'Email', half: true, type: 'email' }, { t: 'text', p: 'contact.phone', label: 'Phone', half: true, type: 'tel' }, { t: 'text', p: 'contact.address', label: 'Address' }
    ] },
    { id: 'social', name: 'Social media links', page: 'index.html', keys: ['social'], intro: 'Links used in the homepage social section and the footer.', fields: [
      { t: 'text', p: 'social.instagram', label: 'Instagram link', type: 'url' }, { t: 'text', p: 'social.facebook', label: 'Facebook link', type: 'url' }, { t: 'text', p: 'social.handle', label: 'Handle to show', hint: 'For example: @cahabaheights' }
    ] },
    { id: 'footer', name: 'Footer', page: 'index.html', keys: ['footer'], intro: 'The bottom of every page.', fields: [
      { t: 'area', p: 'footer.blurb', label: 'Short description', rows: 3 },
      { t: 'list', p: 'footer.columns', label: 'Link columns', item: 'Column', titleKey: 'title', blank: { title: 'New column', links: [] }, fields: [
        { t: 'text', k: 'title', label: 'Column heading' },
        { t: 'list', k: 'links', label: 'Links', item: 'Link', titleKey: 'label', compact: true, blank: { label: 'New link', href: 'index.html' }, fields: [{ t: 'text', k: 'label', label: 'Label', half: true }, { t: 'page', k: 'href', label: 'Goes to', half: true }] }
      ] },
      { t: 'area', p: 'footer.fine', label: 'Small print', rows: 2 }
    ] }
  ];
  A.CONTENT_SECTIONS = SECTIONS;

  /* debounced writes to the draft, flushed before anything structural happens */
  var timers = {};
  function flush() { Object.keys(timers).forEach(function (k) { clearTimeout(timers[k].t); var fn = timers[k].fn; delete timers[k]; fn(); }); }
  function later(path, fn) {
    if (timers[path]) clearTimeout(timers[path].t);
    timers[path] = { fn: fn, t: setTimeout(function () { delete timers[path]; fn(); }, 150) };
  }
  var draftGet = function (path) { return U.get(CH.content('draft'), path); };
  var fidn = 0;

  function renderFields(box, fields, base, rerender) {
    var grid = document.createElement('div'); grid.className = 'dk-grid';
    box.appendChild(grid);
    fields.forEach(function (fd) {
      var path = fd.p || (base + '.' + fd.k), val = draftGet(path), id = 'c' + (++fidn);
      var cell = document.createElement('div');
      cell.className = 'dk-field' + (fd.half ? '' : ' dk-span');
      var hint = fd.hint ? '<span class="dk-hint">' + esc(fd.hint) + '</span>' : '';
      if (fd.t === 'auto') {
        var arr = Array.isArray(val) ? val : [];
        var sample = arr.length ? arr[0] : fd.blank;
        if (typeof sample === 'string') fd = { t: 'strings', p: fd.p, k: fd.k, label: fd.label, hint: 'One per line.' };
        else {
          var keys = Object.keys(sample || fd.blank || {}).filter(function (k) { return typeof (sample[k]) === 'string' || typeof sample[k] === 'number' || sample[k] == null; });
          var blank = {}; keys.forEach(function (k) { blank[k] = ''; });
          fd = { t: 'list', p: fd.p, k: fd.k, label: fd.label, item: fd.item, titleKey: keys[0], blank: blank, compact: keys.length <= 2,
            fields: keys.map(function (k) { var long = /text|body|description|detail|summary|note/i.test(k) || String(sample[k] || '').length > 70; return { t: long ? 'area' : 'text', k: k, label: k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1').toLowerCase(), rows: 2, half: !long && keys.length > 1 }; }) };
        }
        hint = fd.hint ? '<span class="dk-hint">' + esc(fd.hint) + '</span>' : '';
      }
      if (fd.t === 'text' || fd.t === 'page' || fd.t === 'date' || fd.t === 'num') {
        cell.innerHTML = '<label for="' + id + '">' + esc(fd.label) + '</label><input class="dk-input" id="' + id + '" type="' + (fd.t === 'date' ? 'date' : (fd.type || 'text')) + '"' + (fd.t === 'page' ? ' list="ad-pages" placeholder="Pick a page or paste a link"' : '') + ' value="' + esc(val == null ? '' : val) + '">' + hint;
        var inp = cell.querySelector('input');
        inp.addEventListener('input', function () { later(path, function () { CH.setDraft(path, fd.t === 'num' ? (inp.value === '' || isNaN(parseFloat(inp.value)) ? null : parseFloat(inp.value)) : inp.value); }); });
      } else if (fd.t === 'area' || fd.t === 'paras' || fd.t === 'strings') {
        var text = fd.t === 'paras' ? A.unparas(val) : fd.t === 'strings' ? (val || []).join('\n') : (val == null ? '' : val);
        cell.innerHTML = '<label for="' + id + '">' + esc(fd.label) + '</label><textarea class="dk-textarea" id="' + id + '" rows="' + (fd.rows || (fd.t === 'paras' ? 8 : 4)) + '">' + esc(text) + '</textarea>' + (fd.t === 'paras' ? '<span class="dk-hint">Leave an empty line between paragraphs.</span>' : hint);
        var ta = cell.querySelector('textarea');
        ta.addEventListener('input', function () { later(path, function () { CH.setDraft(path, fd.t === 'paras' ? A.paras(ta.value) : fd.t === 'strings' ? A.lines(ta.value) : ta.value); }); });
      } else if (fd.t === 'switch') {
        cell.innerHTML = '<label class="dk-switch"><input type="checkbox"' + (val ? ' checked' : '') + '><i></i><span>' + esc(fd.label) + '</span></label>' + hint;
        cell.querySelector('input').addEventListener('change', function () { CH.setDraft(path, this.checked); });
      } else if (fd.t === 'select') {
        cell.innerHTML = '<label for="' + id + '">' + esc(fd.label) + '</label><select class="dk-select" id="' + id + '">' + fd.options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(val) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' + hint;
        cell.querySelector('select').addEventListener('change', function () { CH.setDraft(path, this.value); });
      } else if (fd.t === 'pictures') {
        cell.innerHTML = '<span class="dk-label">' + esc(fd.label) + '</span><div data-pics></div>' + hint;
        var orig = Array.isArray(val) ? val : [], asObj = orig.some(function (x) { return x && typeof x === 'object'; });
        var bySrc = {}; orig.forEach(function (x) { if (x && typeof x === 'object' && x.src) bySrc[x.src] = x; });
        Desk.pictures(cell.querySelector('[data-pics]'), { value: orig.map(function (x) { return typeof x === 'string' ? x : x.src; }), multiple: true, actor: A.actor(), label: 'Add photograph',
          onChange: function (list) { CH.setDraft(path, asObj ? list.map(function (s) { return bySrc[s] || { src: s, credit: '' }; }) : list); } });
      } else if (fd.t === 'list') {
        renderList(cell, path, fd, rerender);
      }
      grid.appendChild(cell);
    });
  }
  function renderList(cell, path, fd, rerender) {
    var arr = Array.isArray(draftGet(path)) ? draftGet(path) : [];
    cell.innerHTML = '<span class="dk-label">' + esc(fd.label) + '</span>';
    var wrap = document.createElement('div'); wrap.className = 'ad-rows';
    arr.forEach(function (it, i) {
      var title = (it && it[fd.titleKey]) || (fd.item + ' ' + (i + 1));
      if (fd.title2 && it && it[fd.title2]) title += ': ' + it[fd.title2];
      var item = Desk.el('<div class="ad-item"><div class="ad-item__bar"><b>' + esc(title) + '</b>' +
        '<button type="button" class="ad-icon" data-mv="-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg></button>' +
        '<button type="button" class="ad-icon" data-mv="1" aria-label="Move down"' + (i === arr.length - 1 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10l6 6 6-6"/></svg></button>' +
        '<button type="button" class="ad-icon" data-rm aria-label="Remove ' + esc(fd.item.toLowerCase()) + '">' + Desk.icon('trash') + '</button></div></div>');
      renderFields(item, fd.fields, path + '.' + i, rerender);
      var change = function (fn) { flush(); var cur = U.clone(Array.isArray(draftGet(path)) ? draftGet(path) : []); fn(cur); CH.setDraft(path, cur); rerender(); };
      item.querySelectorAll(':scope > .ad-item__bar [data-mv]').forEach(function (b) { b.addEventListener('click', function () { var d = +b.getAttribute('data-mv'); change(function (cur) { var x = cur.splice(i, 1)[0]; cur.splice(i + d, 0, x); }); }); });
      item.querySelector(':scope > .ad-item__bar [data-rm]').addEventListener('click', function () { change(function (cur) { cur.splice(i, 1); }); });
      wrap.appendChild(item);
    });
    cell.appendChild(wrap);
    var add = Desk.el('<div><button type="button" class="dk-btn dk-btn--sm">' + Desk.icon('plus') + 'Add ' + esc(fd.item.toLowerCase()) + '</button></div>');
    add.querySelector('button').addEventListener('click', function () { flush(); var cur = U.clone(Array.isArray(draftGet(path)) ? draftGet(path) : []); cur.push(U.clone(fd.blank || {})); CH.setDraft(path, cur); rerender(); });
    cell.appendChild(add);
  }
  function featuredEditor(box, rerender) {
    var ids = (draftGet('featuredIds') || []).slice();
    var all = CH.list('businesses').filter(function (b) { return b.status === 'published'; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    var rest = all.filter(function (b) { return ids.indexOf(b.id) === -1; });
    var set = function (next) { CH.setDraft('featuredIds', next); rerender(); };
    box.appendChild(Desk.el('<div class="ad-inline"><div class="dk-field"><label for="feat-add">Add a business</label><select class="dk-select" id="feat-add"><option value="">Choose a published business</option>' + rest.map(function (b) { return '<option value="' + esc(b.id) + '">' + esc(b.name) + '</option>'; }).join('') + '</select></div><button type="button" class="dk-btn" data-add>Add to the homepage</button></div>'));
    box.querySelector('[data-add]').addEventListener('click', function () { var v = box.querySelector('#feat-add').value; if (!v) return Desk.toast('Choose a business first.', { bad: true }); set(ids.concat([v])); });
    var wrap = Desk.el('<div class="ad-rows"></div>');
    ids.forEach(function (id, i) {
      var b = A.biz(id);
      var row = Desk.el('<div class="ad-item"><div class="ad-item__bar">' + (b ? A.logoCell(b) : '') + '<b style="color:var(--dk-ink);font-size:14px">' + esc(b ? b.name : id + ' (removed)') + (b && b.status !== 'published' ? ' ' + Desk.badge('Not published') : '') + '</b>' +
        '<button type="button" class="ad-icon" data-mv="-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg></button>' +
        '<button type="button" class="ad-icon" data-mv="1" aria-label="Move down"' + (i === ids.length - 1 ? ' disabled' : '') + '><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10l6 6 6-6"/></svg></button>' +
        '<button type="button" class="ad-icon" data-rm aria-label="Remove from the homepage">' + Desk.icon('trash') + '</button></div></div>');
      row.querySelectorAll('[data-mv]').forEach(function (btn) { btn.addEventListener('click', function () { var next = ids.slice(), x = next.splice(i, 1)[0]; next.splice(i + (+btn.getAttribute('data-mv')), 0, x); set(next); }); });
      row.querySelector('[data-rm]').addEventListener('click', function () { var next = ids.slice(); next.splice(i, 1); set(next); });
      wrap.appendChild(row);
    });
    if (!ids.length) wrap.appendChild(Desk.el('<div class="dk-empty"><b>No featured businesses</b><span>Add a few and the homepage shows them in this order.</span></div>'));
    box.appendChild(wrap);
  }

  function sectionDirty(sec) {
    var d = CH.content('draft'), p = CH.content('published');
    return sec.keys.some(function (k) { return JSON.stringify(d[k]) !== JSON.stringify(p[k]); });
  }

  /* ====================================================================
   * Website content
   * ==================================================================== */
  A.views.content = {
    live: true, wide: true,
    leave: function () { flush(); if (this._ro) { this._ro.disconnect(); this._ro = null; } },
    render: function (root, param) {
      var self = this;
      var sec = SECTIONS.filter(function (s) { return s.id === param; })[0] || SECTIONS[0];
      var mode = A.state.previewMode || 'desktop';
      var src = sec.page + '?preview=draft';
      var canPub = A.canPublish('content');
      root.innerHTML =
        A.head('Website content', 'Edit a section, check the preview, then publish. Nothing changes on the website until you press Publish.') +
        '<datalist id="ad-pages">' + PAGES.map(function (p) { return '<option value="' + p[0] + '">' + esc(p[1]) + '</option>'; }).join('') + '</datalist>' +
        '<div class="ad-content">' +
          '<nav class="ad-secnav" aria-label="Sections" data-secnav></nav>' +
          '<div class="ad-editor">' +
            '<div class="ad-secsel"><label class="dk-sr" for="sec-sel">Section</label><select class="dk-select" id="sec-sel">' + SECTIONS.map(function (s) { return '<option value="' + s.id + '"' + (s.id === sec.id ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></div>' +
            '<div class="ad-pubbar"><div class="ad-pubbar__state" data-state></div>' +
              '<button type="button" class="dk-btn dk-btn--sm ad-previewbtn" data-act="fullpreview">' + Desk.icon('eye') + 'Preview</button>' +
              '<button type="button" class="dk-btn dk-btn--sm" data-act="savedraft">Save draft</button>' +
              '<button type="button" class="dk-btn dk-btn--sm" data-act="discard">Discard changes</button>' +
              '<button type="button" class="dk-btn dk-btn--sm dk-btn--publish" data-act="publish"' + (canPub ? '' : ' title="Your role cannot publish"') + '>Publish</button></div>' +
            '<div class="ad-form" data-form></div>' +
          '</div>' +
          '<aside class="ad-preview" aria-label="Live preview"><div class="ad-preview__bar"><b>Live preview of your draft</b>' +
            '<div class="ad-seg" role="group" aria-label="Preview size"><button type="button" data-act="mode" data-id="desktop" aria-pressed="' + (mode === 'desktop') + '">Desktop</button><button type="button" data-act="mode" data-id="phone" aria-pressed="' + (mode === 'phone') + '">Phone</button></div>' +
            '<a class="dk-btn dk-btn--sm dk-btn--quiet" href="' + src + '" target="_blank" rel="noopener">Open in a new tab</a></div>' +
            '<div class="ad-frame' + (mode === 'phone' ? ' is-phone' : '') + '" data-frame><iframe title="Live preview of the draft" src="' + src + '" data-iframe></iframe></div></aside>' +
        '</div>';

      var formBox = root.querySelector('[data-form]'), frame = root.querySelector('[data-frame]'), iframe = root.querySelector('[data-iframe]');
      function drawForm() {
        var y = window.scrollY;
        formBox.innerHTML = '<h2>' + esc(sec.name) + '</h2><p>' + esc(sec.intro) + '</p>';
        if (sec.custom === 'featured') featuredEditor(formBox, drawForm);
        else renderFields(formBox, sec.fields, '', drawForm);
        window.scrollTo(0, y);
      }
      function drawState() {
        var dirty = CH.draftDirty(), c = CH.db().content || {};
        var st = root.querySelector('[data-state]');
        if (!st) return;
        st.classList.toggle('is-dirty', dirty);
        st.innerHTML = '<i></i><span>' + (dirty ? 'Unpublished changes' : 'Everything is published') + '<small>' + (dirty ? 'Saved as a draft' + (c.draftSaved ? ' ' + esc(A.ago(c.draftSaved)) : '') + '. Not on the website yet.' : (c.publishedAt ? 'Last published ' + esc(A.ago(c.publishedAt)) + '.' : 'The website matches this draft.')) + '</small></span>';
        root.querySelector('[data-act=discard]').disabled = !dirty;
        root.querySelector('[data-act=publish]').disabled = !dirty || !canPub;
        root.querySelector('[data-secnav]').innerHTML = SECTIONS.map(function (s) { return '<a href="#/content/' + s.id + '"' + (s.id === sec.id ? ' aria-current="true"' : '') + '><span>' + esc(s.name) + '</span>' + (sectionDirty(s) ? '<i title="Unpublished changes"></i>' : '') + '</a>'; }).join('');
      }
      function fit() {
        var w = frame.clientWidth, h = frame.clientHeight; if (!w) return;
        var vw = mode === 'phone' ? 390 : 1280, scale = Math.min(1, (mode === 'phone' ? w - 24 : w) / vw);
        iframe.style.width = vw + 'px'; iframe.style.height = Math.ceil(h / scale) + 'px';
        iframe.style.transform = 'scale(' + scale + ')';
        iframe.style.left = mode === 'phone' ? Math.max(0, (w - vw * scale) / 2) + 'px' : '0';
      }
      drawForm(); drawState(); fit();
      if (self._ro) self._ro.disconnect();
      if (window.ResizeObserver) { self._ro = new ResizeObserver(fit); self._ro.observe(frame); }
      self.onChange = drawState;
      root.querySelector('#sec-sel').addEventListener('change', function () { location.hash = '#/content/' + this.value; });

      A.acts(root, {
        mode: function (id) { mode = A.state.previewMode = id; frame.classList.toggle('is-phone', id === 'phone'); root.querySelectorAll('[data-act=mode]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-id') === id); }); fit(); },
        savedraft: function () { flush(); Desk.toast(CH.draftDirty() ? 'Draft saved. It is not on the website yet.' : 'Draft saved. Nothing has changed since the last publish.'); },
        discard: function () {
          Desk.confirm({ title: 'Discard your draft changes?', body: 'The draft goes back to what is on the website now.', confirmLabel: 'Discard changes', danger: true }).then(function (yes) {
            if (!yes) return; Object.keys(timers).forEach(function (k) { clearTimeout(timers[k].t); delete timers[k]; });
            CH.discardDraft(A.actor()); drawForm(); drawState(); Desk.toast('Changes discarded');
          });
        },
        publish: function () {
          flush();
          var changed = SECTIONS.filter(sectionDirty).map(function (s) { return s.name; });
          CH.publishContent(A.actor(), changed.join(', ') || 'Site content');
          drawState();
          A.published(sec.page, 'Published');
        },
        fullpreview: function () {
          flush();
          var o = Desk.el('<div class="ad-fullpreview" role="dialog" aria-modal="true" aria-label="Preview of the draft"><header><b>Preview of your draft</b><button type="button" class="dk-btn dk-btn--sm" data-x>Close preview</button></header><iframe title="Preview of the draft" src="' + src + '"></iframe></div>');
          var close = function () { o.remove(); document.removeEventListener('keydown', key); };
          var key = function (e) { if (e.key === 'Escape') close(); };
          o.querySelector('[data-x]').addEventListener('click', close);
          document.addEventListener('keydown', key);
          document.body.appendChild(o); o.querySelector('[data-x]').focus();
        }
      });
    }
  };

  /* ====================================================================
   * News
   * ==================================================================== */
  var NEWS_KINDS = [['news', 'Community news'], ['announcement', 'Announcement'], ['gateway', 'Gateway Project update']];
  A.openNews = function (id) {
    var existing = id ? CH.find('news', id) : null, isNew = !existing;
    var n = existing ? U.clone(existing) : { id: '', title: '', date: U.todayISO(), kind: 'news', status: 'draft', summary: '', body: [], image: '', source: { name: '', url: '' } };
    n.source = n.source || { name: '', url: '' };
    var wasPublished = !isNew && n.status === 'published';
    var s = A.sheet({
      title: isNew ? 'Write a news post' : 'Edit news post', wide: true,
      body: '<div class="dk-grid">' + f.text('title', 'Headline', n.title, { span: true, required: true }) + f.text('date', 'Date', n.date, { type: 'date' }) + f.select('kind', 'Kind', NEWS_KINDS, n.kind) +
        f.area('summary', 'Summary', n.summary, { span: true, rows: 2, hint: 'One or two sentences shown in lists and on the homepage.' }) +
        f.area('body', 'Story', A.unparas(n.body), { span: true, rows: 9, hint: 'Leave an empty line between paragraphs.' }) +
        '<div class="dk-field dk-span"><span class="dk-label">Picture</span><div id="news-pic"></div></div>' +
        f.text('sourceName', 'Source name', n.source.name, { hint: 'If this summarizes someone else’s reporting, name them.' }) + f.text('sourceUrl', 'Source link', n.source.url, { type: 'url', placeholder: 'https://' }) + '</div>',
      footer: (isNew ? '' : '<button type="button" class="dk-btn dk-btn--danger ad-foot-left" data-remove>Remove</button>') + '<button type="button" class="dk-btn" data-draft>' + (wasPublished ? 'Unpublish' : 'Save draft') + '</button><button type="button" class="dk-btn dk-btn--publish" data-publish>' + (wasPublished ? 'Publish changes' : 'Publish') + '</button>'
    });
    var pic = Desk.pictures(s.body.querySelector('#news-pic'), { value: n.image ? [n.image] : [], actor: A.actor() });
    function commit(status) {
      var v = Desk.read(s.body);
      if (!v.title) { s.body.querySelector('[name=title]').focus(); Desk.toast('Add a headline first.', { bad: true }); return; }
      Object.assign(n, { title: v.title, date: v.date || U.todayISO(), kind: v.kind, summary: v.summary, body: A.paras(v.body), image: pic.get()[0] || '', source: { name: v.sourceName, url: v.sourceUrl }, status: status });
      if (isNew) n.id = A.uniqueId('news', n.title);
      CH.save('news', n, { actor: A.actor(), action: status === 'published' ? (isNew ? 'Published a news post' : 'Published changes to a news post') : (wasPublished ? 'Unpublished a news post' : 'Saved a news draft') });
      s.close();
      if (status === 'published') A.published('article.html?n=' + encodeURIComponent(n.id)); else Desk.toast(wasPublished ? 'Unpublished. The post is off the website.' : 'Draft saved. It is not on the website yet.');
    }
    s.foot.querySelector('[data-publish]').addEventListener('click', function () { commit('published'); });
    s.foot.querySelector('[data-draft]').addEventListener('click', function () { commit('draft'); });
    var rm = s.foot.querySelector('[data-remove]');
    if (rm) rm.addEventListener('click', function () { Desk.confirm({ title: 'Remove this post?', body: 'It cannot be undone.', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { CH.remove('news', n.id, { actor: A.actor(), action: 'Removed a news post' }); s.close(); Desk.toast('Removed'); } }); });
  };
  A.views.news = {
    render: function (root) {
      var list = CH.list('news').slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      var kind = function (k) { var x = NEWS_KINDS.filter(function (p) { return p[0] === k; })[0]; return x ? x[1] : k; };
      root.innerHTML = A.head('News', 'Community news, association announcements and Gateway Project updates.', A.btn('Write a news post', 'new', { icon: 'plus', cls: 'dk-btn--primary' })) +
        '<section class="dk-card"><div class="dk-card__body dk-card__body--flush">' + A.table([
          { label: 'Headline', bare: true, get: function (n) { return '<button type="button" class="dk-rowlink" data-act="edit" data-id="' + esc(n.id) + '">' + esc(n.title) + '</button><span class="dk-sub">' + esc(n.summary || '') + '</span>'; } },
          { label: 'Date', get: function (n) { return esc(U.fmtDate(n.date, 'short')); } },
          { label: 'Kind', get: function (n) { return esc(kind(n.kind)); } },
          { label: 'Status', get: function (n) { return Desk.statusBadge(n.status); } },
          { label: '', cls: 'dk-actions', get: function (n) { return A.btn('Edit', 'edit', { id: n.id, cls: 'dk-btn--sm' }) + (n.status === 'published' ? ' <a class="dk-btn dk-btn--sm dk-btn--quiet" href="article.html?n=' + encodeURIComponent(n.id) + '" target="_blank" rel="noopener">View</a>' : ''); } }
        ], list, '<b>No news yet</b><span>Write the first post.</span>') + '</div></section>';
      A.acts(root, { 'new': function () { A.openNews(null); }, edit: function (id) { A.openNews(id); } });
      if (A.intent && A.intent.open === 'new-news') { A.intent = null; A.openNews(null); }
    }
  };

  /* ====================================================================
   * Photo gallery
   * ==================================================================== */
  function albums() { var seen = {}; CH.list('gallery').forEach(function (g) { if (g.album) seen[g.album] = true; }); return Object.keys(seen).sort(); }
  A.openPhoto = function (id) {
    var g = U.clone(CH.find('gallery', id)); if (!g) return;
    var s = A.sheet({
      title: 'Edit photograph',
      body: '<img src="' + esc(CH.img(g.src)) + '" alt="" style="width:100%;max-height:300px;object-fit:contain;background:var(--dk-sunk);border-radius:var(--dk-r)">' +
        '<datalist id="ad-albums">' + albums().map(function (a) { return '<option value="' + esc(a) + '">'; }).join('') + '</datalist>' +
        '<div class="dk-grid">' + f.text('caption', 'Caption', g.caption, { span: true }) + f.text('credit', 'Photo credit', g.credit, { hint: 'Who took it, or where it came from.' }) + f.text('album', 'Album', g.album, { list: 'ad-albums', placeholder: 'Around the Heights' }) + '</div>',
      footer: '<button type="button" class="dk-btn dk-btn--danger ad-foot-left" data-remove>Remove</button><button type="button" class="dk-btn" data-draft>' + (g.status === 'published' ? 'Unpublish' : 'Save draft') + '</button><button type="button" class="dk-btn dk-btn--publish" data-publish>' + (g.status === 'published' ? 'Publish changes' : 'Publish') + '</button>'
    });
    function commit(status) { Object.assign(g, Desk.read(s.body), { status: status }); CH.save('gallery', g, { actor: A.actor(), action: status === 'published' ? 'Published a gallery photograph' : 'Saved a gallery photograph as a draft' }); s.close(); if (status === 'published') A.published('gallery.html'); else Desk.toast('Saved. It is not in the public gallery.'); }
    s.foot.querySelector('[data-publish]').addEventListener('click', function () { commit('published'); });
    s.foot.querySelector('[data-draft]').addEventListener('click', function () { commit('draft'); });
    s.foot.querySelector('[data-remove]').addEventListener('click', function () { Desk.confirm({ title: 'Remove this photograph from the gallery?', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { CH.remove('gallery', g.id, { actor: A.actor(), action: 'Removed a gallery photograph' }); s.close(); Desk.toast('Removed'); } }); });
  };
  A.views.gallery = {
    render: function (root) {
      var st = A.state.gal = A.state.gal || { album: '' };
      var all = CH.list('gallery'), drafts = all.filter(function (g) { return g.status !== 'published'; }).length;
      var list = all.filter(function (g) { return !st.album || g.album === st.album; });
      root.innerHTML = A.head('Photo gallery', 'Photographs on the public gallery page. New uploads start as drafts so you can add a caption and credit first.',
        (drafts ? A.btn('Publish ' + drafts + ' draft' + (drafts === 1 ? '' : 's'), 'pub-all', { cls: 'dk-btn--publish' }) : '') +
        '<label class="dk-btn dk-btn--primary" style="position:relative;overflow:hidden">' + Desk.icon('upload') + 'Upload photographs<input type="file" accept="image/*" multiple data-upload style="position:absolute;inset:0;opacity:0;cursor:pointer" aria-label="Upload photographs"></label>') +
        '<div class="dk-toolbar"><select class="dk-select" aria-label="Album" data-album><option value="">All albums</option>' + albums().map(function (a) { return '<option value="' + esc(a) + '"' + (st.album === a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select><span class="ad-count">' + list.length + ' photograph' + (list.length === 1 ? '' : 's') + '</span></div>' +
        (list.length ? '<div class="ad-grid">' + list.map(function (g) {
          return '<article class="ad-photo"><img class="ad-photo__img" src="' + esc(CH.img(g.src)) + '" alt="' + esc(g.caption || '') + '" loading="lazy"><div class="ad-photo__body"><div><b>' + esc(g.caption || 'No caption yet') + '</b><small>' + esc([g.album, g.credit].filter(Boolean).join(', ')) + '</small></div><div>' + Desk.statusBadge(g.status) + '</div><div class="dk-btnrow">' + A.btn('Edit', 'edit', { id: g.id, cls: 'dk-btn--sm' }) + (g.status === 'published' ? A.btn('Unpublish', 'unpub', { id: g.id, cls: 'dk-btn--sm dk-btn--quiet' }) : A.btn('Publish', 'pub', { id: g.id, cls: 'dk-btn--sm dk-btn--publish' })) + '</div></div></article>';
        }).join('') + '</div>' : '<section class="dk-card"><div class="dk-empty"><b>No photographs here</b><span>Upload a few from an event or around the neighborhood.</span></div></section>');
      root.querySelector('[data-album]').addEventListener('change', function () { st.album = this.value; A.render(true); });
      root.querySelector('[data-upload]').addEventListener('change', function () {
        var files = Array.prototype.slice.call(this.files || []).filter(function (x) { return /^image\//.test(x.type); });
        if (!files.length) return;
        Desk.toast('Uploading ' + files.length + ' photograph' + (files.length === 1 ? '' : 's'));
        A.openSheets++;                                   /* hold re-rendering until every file is in */
        Promise.all(files.map(function (file) {
          return CH.media.add(file, file.name, A.actor()).then(function (src) {
            CH.save('gallery', { id: U.uid('gal'), src: src, caption: '', credit: '', album: st.album || '', status: 'draft' }, { actor: A.actor(), action: 'Added a gallery photograph', silent: true });
          });
        })).then(function () { Desk.toast(files.length + ' added as drafts. Add captions, then publish.'); }, function (err) { Desk.toast(err.message || 'A photograph could not be added.', { bad: true }); })
          .then(function () { A.openSheets = Math.max(0, A.openSheets - 1); A.pending = false; A.render(true); });
      });
      var setStatus = function (id, status) { var g = CH.find('gallery', id); if (!g) return; g.status = status; CH.save('gallery', g, { actor: A.actor(), action: status === 'published' ? 'Published a gallery photograph' : 'Unpublished a gallery photograph' }); };
      A.acts(root, {
        edit: function (id) { A.openPhoto(id); },
        pub: function (id) { setStatus(id, 'published'); A.published('gallery.html'); },
        unpub: function (id) { setStatus(id, 'draft'); Desk.toast('Unpublished'); },
        'pub-all': function () {
          var ds = CH.list('gallery').filter(function (g) { return g.status !== 'published'; });
          ds.forEach(function (g, i) { g.status = 'published'; CH.save('gallery', g, { actor: A.actor(), action: i === ds.length - 1 ? 'Published ' + ds.length + ' gallery photographs' : false, silent: i !== ds.length - 1 }); });
          A.published('gallery.html');
        }
      });
    }
  };

  /* ====================================================================
   * Media library
   * ==================================================================== */
  A.views.media = {
    render: function (root) {
      var uploads = CH.list('media');
      var files = [], seen = {};
      var add = function (src, where) { if (!src || String(src).indexOf('media:') === 0 || seen[src]) return; seen[src] = true; files.push({ src: src, where: where }); };
      (CH.content('published').hero || {}).images && (CH.content('published').hero.images || []).forEach(function (x) { add(typeof x === 'string' ? x : x.src, 'Homepage hero'); });
      CH.list('gallery').forEach(function (g) { add(g.src, 'Photo gallery'); });
      CH.list('events').forEach(function (e) { (e.photos || []).forEach(function (p) { add(typeof p === 'string' ? p : p.src, e.name); }); });
      CH.list('businesses').forEach(function (b) { add(b.logo, b.name + ' logo'); (b.photos || []).forEach(function (p) { add(typeof p === 'string' ? p : p.src, b.name); }); });
      var inUse = function (src) {
        var where = [];
        if (((CH.content('draft').hero || {}).images || []).some(function (x) { return (typeof x === 'string' ? x : x.src) === src; })) where.push('Homepage hero');
        if (CH.list('gallery').some(function (g) { return g.src === src; })) where.push('Photo gallery');
        CH.list('businesses').forEach(function (b) { if (b.logo === src || (b.photos || []).some(function (p) { return (typeof p === 'string' ? p : p.src) === src; })) where.push(b.name); });
        CH.list('events').forEach(function (e) { if ((e.photos || []).some(function (p) { return (typeof p === 'string' ? p : p.src) === src; })) where.push(e.name); });
        CH.list('news').forEach(function (n) { if (n.image === src) where.push('News'); });
        return where;
      };
      root.innerHTML = A.head('Media library', 'Every picture uploaded through the dashboard or the merchant portal.',
        '<label class="dk-btn dk-btn--primary" style="position:relative;overflow:hidden">' + Desk.icon('upload') + 'Upload pictures<input type="file" accept="image/*" multiple data-upload style="position:absolute;inset:0;opacity:0;cursor:pointer" aria-label="Upload pictures"></label>') +
        '<div class="dk-demo-note"><span><strong>Where pictures live in this demonstration.</strong> Uploads are shrunk and kept in this browser only. The photographs that came with the site are ordinary image files. In production both are stored in secure cloud file storage.</span></div>' +
        '<section class="dk-card"><div class="dk-card__head"><h2>Uploads</h2><span class="ad-count">' + uploads.length + ' picture' + (uploads.length === 1 ? '' : 's') + '</span></div><div class="dk-card__body">' +
          (uploads.length ? '<div class="ad-grid">' + uploads.map(function (m) {
            var used = inUse(m.src);
            return '<article class="ad-photo"><img class="ad-photo__img" src="' + esc(CH.img(m.src)) + '" alt="" loading="lazy"><div class="ad-photo__body"><div><b>' + esc(m.name) + '</b><small>' + esc((m.kb || 0) + ' KB, ' + A.ago(m.added) + ', ' + (m.by || '')) + '</small><small style="display:block">' + (used.length ? 'Used in: ' + esc(used.slice(0, 3).join(', ')) : 'Not used yet') + '</small></div><div class="dk-btnrow">' + A.btn('Add to gallery', 'to-gallery', { id: m.id, cls: 'dk-btn--sm' }) + A.btn('Remove', 'rm', { id: m.id, cls: 'dk-btn--sm dk-btn--quiet' }) + '</div></div></article>';
          }).join('') + '</div>' : '<div class="dk-empty"><b>No uploads yet</b><span>Pictures you add to a business, an event or the gallery are kept here.</span></div>') +
        '</div></section>' +
        '<section class="dk-card"><div class="dk-card__head"><h2>Site photographs</h2><span class="ad-count">' + files.length + ' file' + (files.length === 1 ? '' : 's') + '</span></div><div class="dk-card__body">' +
          (files.length ? '<div class="ad-grid">' + files.slice(0, 48).map(function (x) { return '<article class="ad-photo"><img class="ad-photo__img" src="' + esc(x.src) + '" alt="" loading="lazy"><div class="ad-photo__body"><small>' + esc(x.where) + '</small></div></article>'; }).join('') + '</div>' + (files.length > 48 ? '<p class="dk-hint" style="margin-top:12px">Showing 48 of ' + files.length + '.</p>' : '') : '<div class="dk-empty"><b>No site photographs yet</b></div>') +
        '</div></section>';
      root.querySelector('[data-upload]').addEventListener('change', function () {
        var fl = Array.prototype.slice.call(this.files || []).filter(function (x) { return /^image\//.test(x.type); });
        if (!fl.length) return;
        A.openSheets++;
        Promise.all(fl.map(function (file) { return CH.media.add(file, file.name, A.actor()); })).then(function () { Desk.toast('Uploaded ' + fl.length + ' picture' + (fl.length === 1 ? '' : 's')); }, function (err) { Desk.toast(err.message || 'A picture could not be added.', { bad: true }); })
          .then(function () { A.openSheets = Math.max(0, A.openSheets - 1); A.pending = false; A.render(true); });
      });
      A.acts(root, {
        'to-gallery': function (id) { var m = CH.find('media', id); if (!m) return; CH.save('gallery', { id: U.uid('gal'), src: m.src, caption: '', credit: '', album: '', status: 'draft' }, { actor: A.actor(), action: 'Added a gallery photograph' }); Desk.toast('Added to the gallery as a draft', { action: { label: 'Open the gallery', onClick: function () { location.hash = '#/gallery'; } } }); },
        rm: function (id) {
          var m = CH.find('media', id); if (!m) return; var used = inUse(m.src);
          Desk.confirm({ title: 'Remove this picture?', body: used.length ? 'It is used in: ' + used.join(', ') + '. Those places will show no picture.' : 'It is not used anywhere.', confirmLabel: 'Remove', danger: true }).then(function (yes) { if (yes) { CH.remove('media', id, { actor: A.actor(), action: 'Removed a picture' }); Desk.toast('Removed'); } });
        }
      });
    }
  };
})();
