/* Ward's Website Manager: the screens (Home, My Tours, Website Pages, Photos, Pickup Information,
   Island Guide, Reviews, FAQs, Settings, My Website & Backups, Help). */
(function () {
  var AD = window.AD, R = AD.R, S = AD.S, $ = AD.$, $$ = AD.$$, esc = AD.esc, ic = AD.ic, V = AD.views;
  var view = function () { return $('#view'); };
  function getPath(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, path, v) { var p = path.split('.'), l = p.pop(); p.reduce(function (a, k) { return a[k]; }, o)[l] = v; }
  var st; var saveSoon = AD.saveSoon = function () { clearTimeout(st); st = setTimeout(function () { AD.save(); }, 220); };
  /* any input with data-bind="path.in.content" saves itself as you type */
  AD.bindInput = function (e) {
    var b = e.target.dataset && e.target.dataset.bind; if (!b) return false;
    var v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (e.target.dataset.lines != null) v = v.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    setPath(AD.W(), b, v); saveSoon(); return true;
  };
  var field = AD.field = function (label, path, o) {
    o = o || {}; var v = getPath(AD.W(), path); if (o.lines) v = (v || []).join('\n');
    var attrs = ' data-bind="' + path + '"' + (o.lines ? ' data-lines' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.id ? ' id="' + o.id + '"' : '');
    return '<label class="fl' + (o.cls ? ' ' + o.cls : '') + '"><span>' + label + (o.opt ? ' <i>optional</i>' : '') + '</span>' + (o.rows ? '<textarea rows="' + o.rows + '"' + attrs + '>' + esc(v) + '</textarea>' : '<input type="' + (o.type || 'text') + '"' + attrs + ' value="' + esc(v) + '">') + (o.hint ? '<small>' + o.hint + '</small>' : '') + '</label>';
  };
  var head = AD.head = function (title, sub, right) { return '<header class="vh"><div><h1>' + title + '</h1>' + (sub ? '<p class="vh-sub">' + sub + '</p>' : '') + '</div>' + (right ? '<div class="vh-r">' + right + '</div>' : '') + '</header>'; };
  var siteUrl = function (file, mode) { return file + (mode ? (file.indexOf('?') >= 0 ? '&' : '?') + mode : ''); };
  /* a bar that publishes one section of the content */
  function sectionBar(keys, label, word) {
    var w = AD.W(), p = AD.P(), dirty = keys.some(function (k) { return JSON.stringify(w[k]) !== JSON.stringify(p[k]); });
    return '<div class="pubbar' + (dirty ? ' dirty' : '') + '" data-pubbar="' + keys.join(',') + '" data-label="' + esc(label) + '"><p>' + (dirty ? ic('edit', 18) + 'You have changes here that are not on your website yet.' : ic('check', 18) + 'Everything here is on your website.') + '</p><div><button class="ab ab-ghost" data-sec-undo' + (dirty ? '' : ' disabled') + '>Cancel changes</button><button class="ab ab-primary" data-sec-pub' + (dirty ? '' : ' disabled') + '>Publish ' + (word || 'changes') + '</button></div></div>';
  }
  function refreshBar() { var b = $('[data-pubbar]'); if (!b) return; var tmp = document.createElement('div'); tmp.innerHTML = sectionBar(b.dataset.pubbar.split(','), b.dataset.label, b.querySelector('[data-sec-pub]').textContent.replace('Publish ', '')); b.replaceWith(tmp.firstChild); }
  function sectionClicks(e, redraw) {
    var b = e.target.closest('[data-pubbar]'); if (!b) return false; var keys = b.dataset.pubbar.split(',');
    if (e.target.closest('[data-sec-pub]')) { clearTimeout(st); AD.save(true).then(function () { return S.publishKeys(keys, b.dataset.label); }).then(function () { AD.toast('Published. It is on your website now.', 'ok'); redraw(); }); return true; }
    if (e.target.closest('[data-sec-undo]')) { keys.forEach(function (k) { AD.W()[k] = S.clone(AD.P()[k]); }); AD.save().then(redraw); AD.toast('Your changes here were cancelled.'); return true; }
    return false;
  }
  AD.spot = function (sel, text) {
    setTimeout(function () {
      var el = $(sel); if (!el) return; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); $$('.spot').forEach(function (x) { x.classList.remove('spot'); }); $$('.spot-b').forEach(function (x) { x.remove(); });
      el.classList.add('spot'); var b = document.createElement('div'); b.className = 'spot-b'; b.textContent = text || 'Start here'; document.body.appendChild(b);
      var place = function () { var r = el.getBoundingClientRect(); b.style.left = Math.max(10, Math.min(window.innerWidth - b.offsetWidth - 10, r.left + window.scrollX)) + 'px'; b.style.top = (r.bottom + window.scrollY + 12) + 'px'; }; setTimeout(place, 380);
      var off = function () { el.classList.remove('spot'); b.remove(); document.removeEventListener('click', off, true); }; setTimeout(function () { document.addEventListener('click', off, true); }, 500); setTimeout(off, 9000);
    }, 120);
  };

  /* ================= HOME ================= */
  var TILE = {
    add: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 50c8-18 16-26 22-26s8 10 22 10" fill="none" stroke="#00BFC5" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/><circle cx="12" cy="48" r="5" fill="#003F87"/><path d="M50 8c-7 0-12 5-12 12 0 9 12 20 12 20s12-11 12-20c0-7-5-12-12-12z" fill="#FFC72C" stroke="#082D49" stroke-width="2.5"/><path d="M50 14v12M44 20h12" stroke="#082D49" stroke-width="3" stroke-linecap="round"/></svg>',
    edit: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="12" width="40" height="44" rx="5" fill="#fff" stroke="#082D49" stroke-width="2.5"/><path d="M16 24h24M16 33h24M16 42h14" stroke="#00BFC5" stroke-width="3" stroke-linecap="round"/><path d="M36 50l4-12 14-14 8 8-14 14z" fill="#FFC72C" stroke="#082D49" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    photo: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="14" width="52" height="40" rx="6" fill="#fff" stroke="#082D49" stroke-width="2.5"/><circle cx="22" cy="28" r="6" fill="#FFC72C" stroke="#082D49" stroke-width="2"/><path d="M8 48l14-12 10 8 9-7 15 11" fill="none" stroke="#147D69" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    text: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="10" width="52" height="44" rx="6" fill="#fff" stroke="#082D49" stroke-width="2.5"/><path d="M18 24h28M32 24v20M26 44h12" stroke="#003F87" stroke-width="4" stroke-linecap="round"/><path d="M50 14v36" stroke="#FFC72C" stroke-width="3" stroke-linecap="round"/></svg>',
    pickup: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 44V28q0-10 10-12h22q8 0 13 7l5 7q2 2 2 6v8z" fill="#fff" stroke="#082D49" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 20h10v10H12v-6q0-4 2-4zM28 20h12v10H28z" fill="#00BFC5"/><circle cx="18" cy="46" r="7" fill="#082D49"/><circle cx="46" cy="46" r="7" fill="#082D49"/><circle cx="18" cy="46" r="2.5" fill="#fff"/><circle cx="46" cy="46" r="2.5" fill="#fff"/><path d="M48 4c-5 0-8 4-8 8 0 6 8 13 8 13s8-7 8-13c0-4-3-8-8-8z" fill="#FFC72C" stroke="#082D49" stroke-width="2"/></svg>',
    preview: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="10" width="42" height="30" rx="4" fill="#fff" stroke="#082D49" stroke-width="2.5"/><path d="M16 48h18M25 40v8" stroke="#082D49" stroke-width="2.5" stroke-linecap="round"/><rect x="40" y="22" width="20" height="36" rx="5" fill="#fff" stroke="#082D49" stroke-width="2.5"/><path d="M10 30c4-8 10-12 15-12s11 4 15 12c-4 8-10 12-15 12" fill="none" stroke="#00BFC5" stroke-width="0"/><circle cx="25" cy="25" r="6" fill="#FFC72C" stroke="#082D49" stroke-width="2"/><path d="M46 46h8" stroke="#00BFC5" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  V.home = function () {
    var w = AD.W(), p = AD.P(), hist = S.state.history.slice(0, 5), drafts = w.tours.filter(function (t) { return t.status === 'draft'; }), pend = AD.diff();
    var feat = R.tours(p).filter(function (t) { return t.featured; });
    var tiles = [['add', 'Add a New Tour', 'Step by step, with a preview as you go', 'add-tour'], ['edit', 'Edit an Existing Tour', 'Change details, photos or stops', 'tours'], ['photo', 'Change a Photo', 'Click any photo on your website', 'editor/index/photo'], ['text', 'Update Website Text', 'Click any words on your website', 'editor/index/text'], ['pickup', 'Change Pickup Information', 'Hotels, cruise port and airport', 'pickup'], ['preview', 'Preview My Website', 'See it on a computer, tablet and phone', 'preview']];
    view().innerHTML = head('Welcome back, Kevin!', 'What would you like to change today?', '<a class="ab ab-primary ab-lg" href="index.html" target="_blank" rel="noopener">' + ic('eye', 20) + 'View My Website</a>') +
      '<div class="tiles">' + tiles.map(function (t) { return '<a class="tile" href="#' + t[3] + '" data-tile="' + t[0] + '"><span class="tile-ic">' + TILE[t[0]] + '</span><span class="tile-t">' + t[1] + '</span><span class="tile-d">' + t[2] + '</span></a>'; }).join('') + '</div>' +
      '<section class="try"><div><h2>New here? Take two minutes.</h2><p>We will walk you through adding a tour to your website, one small step at a time. Nothing you do here can change the real Ward’s Tours website.</p></div><a class="ab ab-gold ab-lg" href="#demo" data-try>' + ic('play', 20) + 'Try It Yourself</a></section>' +
      '<div class="cols">' +
      '<section class="card"><h2>' + ic('history', 20) + 'Recent website changes</h2>' + (hist.length ? '<ul class="rows">' + hist.map(function (h) { return '<li><div><b>' + esc(h.label) + '</b><span>' + AD.fmtDate(h.at) + '</span></div></li>'; }).join('') + '</ul><a class="more" href="#backups">See every version</a>' : '<p class="muted">Nothing has been changed yet. When you publish something, it appears here so you can always see what happened and go back if you need to.</p>') + '</section>' +
      '<section class="card"><h2>' + ic('edit', 20) + 'Saved drafts</h2>' + (drafts.length || pend.length ? '<ul class="rows">' + drafts.map(function (t) { return '<li><div><b>' + esc(t.name || 'Untitled tour') + '</b><span>Tour draft, not on your website yet</span></div><a class="ab ab-ghost ab-sm" href="#tour/' + t.id + '">Continue</a></li>'; }).join('') + (pend.length ? '<li><div><b>' + pend.length + (pend.length === 1 ? ' change' : ' changes') + ' waiting to be published</b><span>' + esc(pend.slice(0, 2).map(function (x) { return x.t; }).join(', ')) + (pend.length > 2 ? ' and more' : '') + '</span></div><button class="ab ab-primary ab-sm" data-publish-all>Publish</button></li>' : '') + '</ul>' : '<p class="muted">No drafts. Anything you save for later will wait here until you are ready to publish it.</p>') + '</section>' +
      '<section class="card"><h2>' + ic('star', 20) + 'Featured tours on your homepage</h2><ul class="rows">' + (feat.length ? feat.map(function (t) { var m = R.photo(p, t.cover.id); return '<li>' + (m ? AD.thumb(m, ' class="row-th"') : '') + '<div><b>' + esc(t.name) + '</b><span>' + esc(t.duration) + '</span></div><a class="ab ab-ghost ab-sm" href="#tour/' + t.id + '">Edit</a></li>'; }).join('') : '<li class="muted">No tours are featured, so your homepage shows the first three.</li>') + '</ul><a class="more" href="#tours">Choose which tours are featured</a></section>' +
      '<section class="card card-prev"><h2>' + ic('desktop', 20) + 'Your website right now</h2><div class="prevbox" data-maxh="330">' + AD.device('index.html?embed=1', 'desktop') + '<a class="prevbox-link" href="#preview" aria-label="Open the preview"></a></div><div class="card-foot"><a class="ab ab-ghost" href="#preview">Preview on a phone</a><a class="ab ab-primary" href="index.html" target="_blank" rel="noopener">View My Website</a></div></section>' +
      '<section class="card card-wide"><h2>' + ic('flag', 20) + 'Getting started</h2><ol class="steps4"><li><b>Change some words</b><span>Open Website Pages, click a sentence on your site and type.</span><a href="#help/update-description">Show me how</a></li><li><b>Swap a photo</b><span>Click any photo and upload one from your phone.</span><a href="#help/replace-photo">Show me how</a></li><li><b>Add a tour</b><span>Six short steps, with your booking link at the end.</span><a href="#help/add-tour">Show me how</a></li><li><b>Publish</b><span>Nothing goes live until you press Publish, and you can always go back.</span><a href="#help/restore-version">Show me how</a></li></ol></section>' +
      '</div>';
  };

  /* ================= MY TOURS ================= */
  var STATE = { live: ['On your website', 'ok'], changed: ['Changes not published', 'warn'], draft: ['Draft', 'draft'], removed: ['Removed', 'off'] };
  V.tours = function () {
    var w = AD.W(), live = w.tours.filter(function (t) { return t.status !== 'removed'; }), gone = w.tours.filter(function (t) { return t.status === 'removed'; });
    var row = function (t, i, n) {
      var s = AD.tourState(t), m = R.photo(w, t.cover && t.cover.id);
      return '<li class="trow" data-id="' + t.id + '"><div class="trow-th">' + (m ? AD.thumb(m) : '') + '</div><div class="trow-m"><h3>' + esc(t.name || 'Untitled tour') + '</h3><p>' + esc(R.KIND[t.kind]) + ' · ' + esc(t.duration || 'No duration yet') + (t.price ? ' · ' + esc(t.price) : '') + '</p><p class="trow-tags"><span class="tag tag-' + STATE[s][1] + '">' + STATE[s][0] + '</span>' + (t.featured && s !== 'removed' ? '<span class="tag tag-gold">' + ic('star', 13) + 'Featured on homepage</span>' : '') + (t.inquiryOnly || !t.bookingUrl ? '<span class="tag">Inquiry only</span>' : '') + '</p></div>' +
        (s === 'removed' ? '<div class="trow-a"><button class="ab ab-primary ab-sm" data-restore>' + ic('undo', 16) + 'Restore</button><button class="ab ab-ghost ab-sm" data-forever>Delete forever</button></div>' :
          '<div class="trow-a"><a class="ab ab-primary ab-sm" href="#tour/' + t.id + '">' + ic('edit', 16) + 'Edit</a><button class="ab ab-ghost ab-sm" data-dup>' + ic('copy', 16) + 'Duplicate</button><button class="ab ab-ghost ab-sm" data-feat aria-pressed="' + !!t.featured + '">' + ic('star', 16) + (t.featured ? 'Featured' : 'Feature') + '</button>' + (s === 'changed' ? '<button class="ab ab-gold ab-sm" data-pubtour>Publish</button>' : '') + (s !== 'draft' ? '<a class="ab ab-ghost ab-sm" href="' + R.tourUrl(t) + '" target="_blank" rel="noopener">View</a>' : '') + '<button class="ab ab-ghost ab-sm ab-danger-t" data-remove>' + ic('trash', 16) + 'Remove</button>' +
          '<span class="trow-mv"><button class="ab ab-icon" data-mv="-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>' + ic('up', 18) + '</button><button class="ab ab-icon" data-mv="1" aria-label="Move down"' + (i === n - 1 ? ' disabled' : '') + '>' + ic('down', 18) + '</button></span></div>') + '</li>';
    };
    view().innerHTML = head('My Tours', 'These are the tours on your website. The order here is the order visitors see.', '<a class="ab ab-primary ab-lg" href="#add-tour" data-add-tour>' + ic('plus', 20) + 'Add a New Tour</a>') +
      '<ul class="trows">' + live.map(function (t, i) { return row(t, i, live.length); }).join('') + '</ul>' +
      (gone.length ? '<h2 class="sub">Removed tours</h2><p class="muted">These are no longer on your website. Restore one to bring it back exactly as it was.</p><ul class="trows trows-off">' + gone.map(function (t) { return row(t, 0, 1); }).join('') + '</ul>' : '');
    AD.handlers.click = function (e) {
      var li = e.target.closest('.trow'); if (!li) return; var t = R.byId(w.tours, li.dataset.id); if (!t) return;
      if (e.target.closest('[data-dup]')) { var c = S.clone(t); c.id = 't' + Date.now().toString(36); c.name = t.name + ' (copy)'; c.slug = uniqueSlug(R.slug(c.name), c.id); c.status = 'draft'; c.featured = false; w.tours.splice(w.tours.indexOf(t) + 1, 0, c); AD.save().then(function () { AD.toast('Copy made. Change what you need, then publish it.', 'ok'); AD.go('tour/' + c.id); }); }
      else if (e.target.closest('[data-feat]')) { t.featured = !t.featured; var was = AD.tourState(t); AD.save().then(function () { return t.status === 'published' && was !== 'draft' ? S.publishTour(t.id, t.featured ? 'Tour featured on homepage: ' + t.name : 'Tour no longer featured: ' + t.name) : null; }).then(function () { AD.toast(t.featured ? 'Now featured on your homepage.' : 'No longer featured on your homepage.', 'ok'); V.tours(); }); }
      else if (e.target.closest('[data-pubtour]')) { S.publishTour(t.id, 'Tour updated: ' + t.name).then(function () { AD.toast('Published. Your tour is up to date.', 'ok'); AD.badge(); V.tours(); }); }
      else if (e.target.closest('[data-remove]')) {
        AD.confirm({ title: 'Remove “' + (t.name || 'this tour') + '” from your website?', body: '<p>Visitors will no longer see it. It moves to Removed tours, where you can restore it at any time.</p>', ok: 'Remove Tour', danger: true }).then(function (y) {
          if (!y) return; var wasDraft = t.status === 'draft'; t.status = 'removed'; t.wasDraft = wasDraft;
          AD.save().then(function () { return wasDraft ? null : S.publishTour(t.id, 'Tour removed: ' + t.name); }).then(function () { AD.toast('Tour removed. You can restore it below.', 'ok'); AD.badge(); V.tours(); });
        });
      }
      else if (e.target.closest('[data-restore]')) { var d = t.wasDraft; t.status = d ? 'draft' : 'published'; delete t.wasDraft; AD.save().then(function () { return d ? null : S.publishTour(t.id, 'Tour restored: ' + t.name); }).then(function () { AD.toast(d ? 'Draft restored.' : 'Tour restored. It is back on your website.', 'ok'); AD.badge(); V.tours(); }); }
      else if (e.target.closest('[data-forever]')) { AD.confirm({ title: 'Delete this tour forever?', body: '<p>This cannot be undone from here. (Earlier versions of your website in My Website &amp; Backups still contain it.)</p>', ok: 'Delete Forever', danger: true }).then(function (y) { if (!y) return; w.tours.splice(w.tours.indexOf(t), 1); var pi = AD.P().tours.map(function (x) { return x.id; }).indexOf(t.id); if (pi >= 0) AD.P().tours.splice(pi, 1); AD.save().then(V.tours); }); }
      else if (e.target.closest('[data-mv]')) { var liveIds = live.map(function (x) { return x.id; }), i = liveIds.indexOf(t.id), j = i + +e.target.closest('[data-mv]').dataset.mv; if (j < 0 || j >= live.length) return; var a = w.tours.indexOf(live[i]), b = w.tours.indexOf(live[j]); w.tours[a] = live[j]; w.tours[b] = live[i]; var order = w.tours.map(function (x) { return x.id; }); AD.P().tours.sort(function (x, y) { return order.indexOf(x.id) - order.indexOf(y.id); }); AD.save(true).then(function () { return S.publishKeys([], 'Tour order changed'); }).then(function () { V.tours(); }); }
    };
  };
  function uniqueSlug(base, id) { var w = AD.W(), s = base, n = 2; while (w.tours.some(function (t) { return t.slug === s && t.id !== id; })) s = base + '-' + n++; return s; }
  AD.uniqueSlug = uniqueSlug;

  /* ================= WEBSITE PAGES ================= */
  V.pages = function () {
    var L = S.schema;
    view().innerHTML = head('Website Pages', 'Choose a page, then click any words or photos on it to change them. The layout is protected, so nothing you do can break the design.') +
      '<ul class="prows">' + AD.PAGES.map(function (p) {
        var nt = Object.keys(L.labels).filter(function (k) { return L.labels[k].page === p[0]; }).length, np = Object.keys(L.slotLabels).filter(function (k) { return L.slotLabels[k].page === p[0]; }).length;
        return '<li class="prow"><div class="prow-ic">' + ic('pages', 24) + '</div><div><h3>' + p[1] + '</h3><p>' + (nt ? nt + ' pieces of text' : 'Built from your tours and settings') + (np ? ' · ' + np + (np === 1 ? ' photo' : ' photos') : '') + '</p></div><div class="trow-a"><a class="ab ab-primary ab-sm" href="#editor/' + p[0] + '" data-edit-page="' + p[0] + '">' + ic('edit', 16) + 'Edit this page</a><a class="ab ab-ghost ab-sm" href="' + p[2] + '" target="_blank" rel="noopener">View</a></div></li>';
      }).join('') + '</ul><p class="muted note">Tour pages are edited from <a href="#tours">My Tours</a>. Pickup details, reviews and questions each have their own screen in the menu.</p>';
  };

  /* ================= PREVIEW MY WEBSITE ================= */
  V.preview = function () {
    var dev = 'mobile', page = 'index.html';
    var draw = function () {
      view().innerHTML = head('Preview My Website', 'This is what visitors see right now. Change it once and it updates on every screen size.', '<a class="ab ab-primary" href="' + page + '" target="_blank" rel="noopener">' + ic('ext', 18) + 'Open in a new tab</a>') +
        '<div class="pvbar">' + AD.deviceTabs(dev) + '<label class="fl fl-in"><span class="sr-only">Page</span><select data-pvpage>' + AD.PAGES.map(function (p) { return '<option value="' + p[2] + '"' + (p[2] === page ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select></label></div><div class="pvstage">' + AD.device(page + '?embed=1', dev) + '</div>';
      AD.fit();
    };
    draw();
    AD.handlers.click = function (e) { var b = e.target.closest('[data-devbtn]'); if (b) { dev = b.dataset.devbtn; draw(); } };
    AD.handlers.change = function (e) { if (e.target.matches('[data-pvpage]')) { page = e.target.value; draw(); } };
  };

  /* ================= PHOTOS ================= */
  V.photos = function () {
    var w = AD.W(), ups = (w.uploads || []).slice().reverse(), lib = Object.keys(window.WT_IMAGES).map(function (k) { return window.WT_IMAGES[k]; });
    var used = JSON.stringify([w.photos, w.tours.map(function (t) { return [t.cover, t.photos]; }), w.destinations.map(function (d) { return d.photo; }), w.gallery]);
    view().innerHTML = head('Photos', 'Every photo on your website lives here. Add new ones from your phone or computer, then use them on any page or tour.') +
      AD.dropzone('Add photos to your library') + '<p class="muted note">' + ic('mobile', 16) + ' On a phone, tap above and choose “Take Photo” to add a picture straight from your camera. Photos are resized automatically so your pages stay fast.</p>' +
      '<h2 class="sub">Photos you have added <span class="count">' + ups.length + '</span></h2>' + (ups.length ? '<div class="pgrid">' + ups.map(function (u) { var m = R.photo(w, u.id), inUse = used.indexOf('"' + u.id + '"') >= 0; return '<figure class="pcard" data-id="' + u.id + '">' + AD.thumb(m) + '<figcaption><input type="text" value="' + esc(u.alt) + '" data-alt aria-label="Description of this photo"><span>' + (inUse ? 'In use on your website' : 'Not used yet') + '</span><div><button class="ab ab-ghost ab-sm" data-crop>' + ic('crop', 15) + 'Crop</button><button class="ab ab-ghost ab-sm ab-danger-t" data-del>' + ic('trash', 15) + 'Delete</button></div></figcaption></figure>'; }).join('') + '</div>' : '<p class="muted">You have not added any photos yet.</p>') +
      '<h2 class="sub">Your photo library <span class="count">' + lib.length + '</span></h2><p class="muted">Photographs from wardstours.com and your booking listings, ready to use.</p><div class="pgrid pgrid-sm">' + lib.map(function (m) { return '<figure class="pcard"><a href="' + m.src + '" target="_blank" rel="noopener">' + AD.thumb(m) + '</a><figcaption><span>' + esc(m.alt) + '</span></figcaption></figure>'; }).join('') + '</div>';
    AD.wireDrop(view(), function (files) { AD.upload(files).then(V.photos); });
    AD.handlers.click = function (e) {
      var c = e.target.closest('.pcard[data-id]'); if (!c) return; var id = c.dataset.id;
      if (e.target.closest('[data-crop]')) AD.cropPhoto(id).then(function (n) { if (n) V.photos(); });
      if (e.target.closest('[data-del]')) { if (used.indexOf('"' + id + '"') >= 0) { AD.toast('This photo is in use on your website. Replace it there first, then delete it.'); return; } AD.confirm({ title: 'Delete this photo?', body: '<p>It will be removed from your library.</p>', ok: 'Delete Photo', danger: true }).then(function (y) { if (y) S.deletePhoto(id).then(V.photos); }); }
    };
    AD.handlers.change = function (e) { if (e.target.matches('[data-alt]')) { var u = R.byId(w.uploads, e.target.closest('.pcard').dataset.id); if (u) { u.alt = e.target.value; AD.save(true); AD.toast('Description saved.'); } } };
  };

  /* ================= PICKUP INFORMATION ================= */
  V.pickup = function () {
    view().innerHTML = head('Pickup Information', 'Tell guests where to find their driver. This appears on the Transfers page and on every tour page.') + sectionBar(['pickup'], 'Pickup instructions changed', 'Pickup Information') +
      '<div class="twocol"><div class="card formcard">' + field(ic('home', 18) + 'Hotels', 'pickup.hotel', { rows: 2 }) + field(ic('ship', 18) + 'Cruise port', 'pickup.port', { rows: 3 }) + field(ic('plane', 18) + 'Airport', 'pickup.airport', { rows: 2 }) + field(ic('pin', 18) + 'Villas and other places', 'pickup.other', { rows: 2 }) + field(ic('bag', 18) + 'Luggage', 'pickup.luggage', { rows: 2 }) + field(ic('clock', 18) + 'Waiting time', 'pickup.wait', { rows: 2 }) + field(ic('phone', 18) + 'If a guest is delayed', 'pickup.delay', { rows: 2 }) + '</div>' +
      '<div class="sidecol"><h2 class="sub">How it looks on a phone</h2><div class="pvstage" data-maxh="620">' + AD.device('transfers.html?preview=draft&embed=1#pickup', 'mobile') + '</div><p class="muted">This preview shows your changes as you type. Visitors see them only after you publish.</p></div></div>';
    AD.fit();
    AD.handlers.input = function (e) { if (AD.bindInput(e)) setTimeout(refreshBar, 260); };
    AD.handlers.click = function (e) { sectionClicks(e, V.pickup); };
  };

  /* ================= ISLAND GUIDE ================= */
  var CATS = ['Beaches', 'History', 'Local Food', 'Nature', 'Photography', 'Family Adventures', 'Scenic Views'];
  V.guide = function () {
    var w = AD.W();
    view().innerHTML = head('Island Guide', 'The places on your island map. Guests add them to their day, and you choose them as stops when you build a tour.', '<button class="ab ab-primary ab-lg" data-add-place>' + ic('plus', 20) + 'Add a Place</button>') + sectionBar(['destinations'], 'Island guide updated', 'Island Guide') +
      '<ul class="trows">' + w.destinations.map(function (d) { var m = R.photo(w, d.photo); return '<li class="trow' + (d.hidden ? ' is-off' : '') + '" data-id="' + d.id + '"><div class="trow-th">' + (m ? AD.thumb(m) : '') + '</div><div class="trow-m"><h3>' + esc(d.name) + '</h3><p>' + esc(d.parish) + ' · ' + esc(d.cats.join(', ')) + '</p><p class="trow-tags"><span class="tag ' + (d.hidden ? 'tag-off' : 'tag-ok') + '">' + (d.hidden ? 'Hidden from the map' : 'On the map') + '</span></p></div><div class="trow-a"><button class="ab ab-primary ab-sm" data-edit-place>' + ic('edit', 16) + 'Edit</button><button class="ab ab-ghost ab-sm" data-hide>' + (d.hidden ? 'Show on map' : 'Hide') + '</button></div></li>'; }).join('') + '</ul>';
    AD.handlers.click = function (e) {
      if (sectionClicks(e, V.guide)) return;
      if (e.target.closest('[data-add-place]')) return placeForm(null);
      var li = e.target.closest('.trow'); if (!li) return; var d = R.byId(w.destinations, li.dataset.id);
      if (e.target.closest('[data-hide]')) { d.hidden = !d.hidden; AD.save().then(V.guide); }
      if (e.target.closest('[data-edit-place]')) placeForm(d);
    };
  };
  function placeForm(d) {
    var w = AD.W(), isNew = !d, t = d ? S.clone(d) : { id: 'place' + Date.now().toString(36), name: '', parish: '', lat: 13.17, lon: -59.55, cats: [], photo: 'east-coast-view', visit: '30 to 45 minutes', fee: false, blurb: '', hidden: false, added: true };
    var tmp = S.clone(w); if (isNew) tmp.destinations.push(t); else tmp.destinations[tmp.destinations.map(function (x) { return x.id; }).indexOf(t.id)] = t;
    var m = AD.modal('<div class="pform"><header><h2>' + (isNew ? 'Add a place' : 'Edit ' + esc(t.name)) + '</h2><button class="ab ab-icon" data-close aria-label="Close">' + ic('x', 22) + '</button></header><div class="pform-grid"><div>' +
      '<label class="fl"><span>Name</span><input data-k="name" value="' + esc(t.name) + '"></label><label class="fl"><span>Parish</span><input data-k="parish" value="' + esc(t.parish) + '" placeholder="For example Saint James"></label><label class="fl"><span>Short description</span><textarea rows="4" data-k="blurb">' + esc(t.blurb) + '</textarea></label><label class="fl"><span>Suggested visit</span><input data-k="visit" value="' + esc(t.visit) + '"></label>' +
      '<fieldset class="fl"><legend>Good for</legend><div class="cks">' + CATS.map(function (c) { return '<label><input type="checkbox" data-cat value="' + c + '"' + (t.cats.indexOf(c) >= 0 ? ' checked' : '') + '>' + c + '</label>'; }).join('') + '</div></fieldset><label class="ck"><input type="checkbox" data-fee' + (t.fee ? ' checked' : '') + '>Guests pay admission here on the day</label>' +
      '<div class="pform-photo"><div data-ph></div><button class="ab ab-ghost ab-sm" data-chph>' + ic('photo', 16) + 'Change photo</button></div></div>' +
      '<div><p class="fl"><span>Where is it? ' + (isNew ? 'Click the map to place the marker.' : 'Click the map to move the marker.') + '</span></p><div class="pform-map" data-map></div></div></div><div class="ad-modal-foot"><button class="ab ab-ghost" data-close>Cancel</button><button class="ab ab-primary" data-saveplace>Save place</button></div></div>', { wide: true });
    var drawMap = function () { $('[data-map]', m.el).innerHTML = R.mapSvg(tmp, { id: 'pf-map', mini: true, stops: [t.id] }); $('[data-ph]', m.el).innerHTML = (function (p) { return p ? AD.thumb(p) : ''; })(R.photo(w, t.photo)); };
    drawMap();
    m.el.addEventListener('input', function (e) { var k = e.target.dataset.k; if (k) t[k] = e.target.value; if (e.target.matches('[data-cat]')) t.cats = $$('[data-cat]:checked', m.el).map(function (x) { return x.value; }); if (e.target.matches('[data-fee]')) t.fee = e.target.checked; });
    m.el.addEventListener('click', function (e) {
      var svg = e.target.closest('#pf-map'); if (svg) { var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var loc = pt.matrixTransform(svg.getScreenCTM().inverse()), ll = R.unproj(loc.x, loc.y); t.lat = +ll[0].toFixed(4); t.lon = +ll[1].toFixed(4); delete t.nudge; drawMap(); return; }
      if (e.target.closest('[data-chph]')) { AD.pickPhoto({ title: 'Choose a photo for this place' }).then(function (id) { if (id) { t.photo = id; drawMap(); } }); return; }
      if (e.target.closest('[data-saveplace]')) { if (!t.name.trim()) { AD.toast('Please give the place a name.'); return; } if (isNew) w.destinations.push(t); else w.destinations[w.destinations.map(function (x) { return x.id; }).indexOf(t.id)] = t; AD.save().then(function () { m.close(); AD.toast('Saved. Publish the Island Guide to show it on your website.', 'ok'); V.guide(); }); }
    });
  }

  /* ================= REVIEWS ================= */
  V.reviews = function () {
    var w = AD.W();
    view().innerHTML = head('Reviews', 'Choose which guest reviews appear on your website. Up to six can be shown on your homepage.', '<button class="ab ab-primary ab-lg" data-add-review>' + ic('plus', 20) + 'Add a Review</button>') + sectionBar(['reviews'], 'Reviews updated', 'Reviews') +
      '<ul class="trows">' + w.reviews.map(function (r) { return '<li class="trow trow-rev' + (r.hidden ? ' is-off' : '') + '" data-id="' + r.id + '"><div class="trow-m"><h3>' + esc(r.name) + ' <small>on ' + esc(r.source) + '</small></h3><p>' + esc(r.text.length > 170 ? r.text.slice(0, 168) + '…' : r.text) + '</p></div><div class="trow-a"><label class="sw"><input type="checkbox" data-featrev' + (r.featured ? ' checked' : '') + (r.hidden ? ' disabled' : '') + '><span>On homepage</span></label><label class="sw"><input type="checkbox" data-showrev' + (r.hidden ? '' : ' checked') + '><span>Show on Reviews page</span></label>' + (r.added ? '<button class="ab ab-ghost ab-sm ab-danger-t" data-delrev>' + ic('trash', 15) + 'Delete</button>' : '') + '</div></li>'; }).join('') + '</ul><p class="muted note">Reviews are shown exactly as guests wrote them. The words cannot be edited here.</p>';
    AD.handlers.change = function (e) {
      var li = e.target.closest('.trow'); if (!li) return; var r = R.byId(w.reviews, li.dataset.id);
      if (e.target.matches('[data-featrev]')) { if (e.target.checked && w.reviews.filter(function (x) { return x.featured && !x.hidden; }).length >= 6) { e.target.checked = false; AD.toast('Six reviews are already on your homepage. Turn one off first.'); return; } r.featured = e.target.checked; }
      if (e.target.matches('[data-showrev]')) { r.hidden = !e.target.checked; if (r.hidden) r.featured = false; }
      AD.save().then(V.reviews);
    };
    AD.handlers.click = function (e) {
      if (sectionClicks(e, V.reviews)) return;
      if (e.target.closest('[data-delrev]')) { var id = e.target.closest('.trow').dataset.id; w.reviews = w.reviews.filter(function (x) { return x.id !== id; }); AD.save().then(V.reviews); }
      if (e.target.closest('[data-add-review]')) {
        var m = AD.modal('<h2>Add a review</h2><div class="ad-modal-body"><p class="muted">Only add reviews your guests really wrote, word for word.</p><label class="fl"><span>Guest name</span><input data-k="name"></label><label class="fl"><span>Where was it posted?</span><select data-k="source"><option>Tripadvisor</option><option>Google</option><option>Email or message</option></select></label><label class="fl"><span>Headline <i>optional</i></span><input data-k="title"></label><label class="fl"><span>Their words</span><textarea rows="5" data-k="text"></textarea></label></div><div class="ad-modal-foot"><button class="ab ab-ghost" data-close>Cancel</button><button class="ab ab-primary" data-saverev>Add review</button></div>');
        m.el.addEventListener('click', function (ev) { if (!ev.target.closest('[data-saverev]')) return; var g = function (k) { return $('[data-k="' + k + '"]', m.el).value.trim(); }; if (!g('name') || !g('text')) { AD.toast('Please add the guest’s name and their words.'); return; } w.reviews.unshift({ id: 'rev' + Date.now().toString(36), source: g('source'), name: g('name'), title: g('title'), text: g('text'), featured: false, hidden: false, added: true }); AD.save().then(function () { m.close(); V.reviews(); }); });
      }
    };
  };

  /* ================= FAQs ================= */
  V.faqs = function () {
    var w = AD.W();
    var group = function (key, title) {
      return '<h2 class="sub">' + title + '</h2><ul class="qrows" data-group="' + key + '">' + w[key].map(function (f, i) { return '<li class="qrow" data-i="' + i + '"><div class="qrow-f"><label class="fl"><span>Question</span><input data-bind="' + key + '.' + i + '.q" value="' + esc(f.q) + '"></label><label class="fl"><span>Answer</span><textarea rows="3" data-bind="' + key + '.' + i + '.a">' + esc(f.a) + '</textarea></label></div><div class="qrow-a"><button class="ab ab-icon" data-qmv="-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>' + ic('up', 18) + '</button><button class="ab ab-icon" data-qmv="1" aria-label="Move down"' + (i === w[key].length - 1 ? ' disabled' : '') + '>' + ic('down', 18) + '</button><button class="ab ab-icon ab-danger-t" data-qdel aria-label="Delete this question">' + ic('trash', 18) + '</button></div></li>'; }).join('') + '</ul><button class="ab ab-ghost" data-qadd="' + key + '">' + ic('plus', 18) + 'Add a question</button>';
    };
    view().innerHTML = head('FAQs', 'The questions and answers on your website. Type to change them, then publish.') + sectionBar(['faqs', 'transferFaqs'], 'Questions and answers updated', 'FAQs') + group('faqs', 'Tours and booking') + group('transferFaqs', 'Airport and cruise transfers');
    AD.handlers.input = function (e) { if (AD.bindInput(e)) setTimeout(refreshBar, 260); };
    AD.handlers.click = function (e) {
      if (sectionClicks(e, V.faqs)) return;
      var add = e.target.closest('[data-qadd]'); if (add) { w[add.dataset.qadd].push({ id: (add.dataset.qadd === 'faqs' ? 'faq' : 'tfaq') + Date.now().toString(36), q: '', a: '' }); AD.save().then(function () { V.faqs(); var ins = $$('[data-group="' + add.dataset.qadd + '"] .qrow input'); if (ins.length) ins[ins.length - 1].focus(); }); return; }
      var li = e.target.closest('.qrow'); if (!li) return; var key = li.parentElement.dataset.group, i = +li.dataset.i, list = w[key];
      if (e.target.closest('[data-qdel]')) { AD.confirm({ title: 'Delete this question?', body: '<p>' + esc(list[i].q || 'This empty question') + '</p>', ok: 'Delete', danger: true }).then(function (y) { if (y) { list.splice(i, 1); AD.save().then(V.faqs); } }); }
      var mv = e.target.closest('[data-qmv]'); if (mv) { var j = i + +mv.dataset.qmv; if (j < 0 || j >= list.length) return; list.splice(j, 0, list.splice(i, 1)[0]); AD.save().then(V.faqs); }
    };
  };

  /* ================= SETTINGS ================= */
  V.settings = function () {
    view().innerHTML = head('Settings', 'Your business details and booking links. These appear across the whole website.') + sectionBar(['settings'], 'Business details updated', 'Settings') +
      '<div class="twocol"><div class="card formcard"><h2>Contact details</h2>' + field('Business name', 'settings.businessName') + field('Phone', 'settings.phone') + field('WhatsApp link', 'settings.whatsapp', { hint: 'Guests tap this to message you.' }) + field('Email', 'settings.email', { type: 'email' }) + field('Address, first line', 'settings.address1') + field('Address, second line', 'settings.address2') +
      '<h2>Review and social links</h2>' + field('Tripadvisor page', 'settings.tripadvisor') + field('Google review link', 'settings.googleReview') + field('Instagram', 'settings.instagram') + '</div>' +
      '<div class="card formcard"><h2>Your booking links</h2><p class="muted">These are the pages in your existing reservation system that the Book Now buttons open. Paste a new link here if one ever changes.</p>' + field('All services', 'settings.bookAll') + field('Island tours', 'settings.bookTours') + field('Airport transfers', 'settings.bookAirport') + field('Cruise port transfers', 'settings.bookCruise') + field('Point to point', 'settings.bookDoor') + field('VIP Fast Track', 'settings.bookFastTrack') +
      '<a class="ab ab-ghost" href="' + esc(AD.W().settings.bookingSystemLogin) + '" target="_blank" rel="noopener">' + ic('ext', 18) + 'Open My Booking System</a></div></div>' +
      '<div class="cols cols-2"><section class="card"><h2>' + ic('box', 20) + 'My Website &amp; Backups</h2><p class="muted">Download your content, your photos or the whole website, and go back to an earlier version.</p><a class="ab ab-primary" href="#backups">Open My Website &amp; Backups</a></section>' +
      '<section class="card"><h2>' + ic('lock', 20) + 'About this demonstration</h2><p class="muted">There is no sign-in here because this is a private demonstration. Your finished dashboard would open with your own email and password. Everything you change is saved in this browser only.</p><button class="ab ab-ghost" data-reset>' + ic('undo', 18) + 'Reset Demo</button></section></div>';
    AD.handlers.input = function (e) { if (AD.bindInput(e)) { if (e.target.dataset.bind === 'settings.phone') AD.W().settings.phoneHref = 'tel:+' + e.target.value.replace(/\D/g, ''); setTimeout(refreshBar, 260); } };
    AD.handlers.click = function (e) { sectionClicks(e, V.settings); };
  };

  /* ================= MY WEBSITE & BACKUPS ================= */
  function csv(rows) { return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n'); }
  AD.exports = {
    content: function () { AD.download('wards-tours-website-content.json', JSON.stringify(AD.P(), null, 2), 'application/json'); },
    toursJson: function () { AD.download('wards-tours-tours.json', JSON.stringify(AD.P().tours, null, 2), 'application/json'); },
    toursCsv: function () {
      var p = AD.P(), rows = [['Tour name', 'Type', 'Duration', 'Display price', 'On website', 'Featured', 'Short description', 'Full description', 'Stops', 'Included', 'Not included', 'What to bring', 'Additional information', 'Booking link', 'Page address']];
      p.tours.forEach(function (t) { rows.push([t.name, R.KIND[t.kind], t.duration, t.price, t.status === 'published' ? 'Yes' : t.status === 'draft' ? 'Draft' : 'Removed', t.featured ? 'Yes' : 'No', t.short, t.full, t.stops.map(function (s) { return R.destName(p, s.dest); }).join(' > '), t.included.join('; '), (t.excluded || []).join('; '), (t.bring || []).join('; '), t.info, t.inquiryOnly ? 'Inquiry only' : t.bookingUrl, 'tour.html?t=' + t.slug]); });
      AD.download('wards-tours-tours.csv', '﻿' + csv(rows), 'text/csv');
    },
    photos: function (onProg) {
      var w = AD.P(), lib = Object.keys(window.WT_IMAGES).map(function (k) { return window.WT_IMAGES[k]; }), files = [], rows = [['File', 'Description', 'Credit']], i = 0;
      return lib.reduce(function (pr, m) { return pr.then(function () { return fetch(m.src).then(function (r) { return r.arrayBuffer(); }).then(function (b) { files.push({ name: 'photos/' + m.id + '.jpg', data: new Uint8Array(b) }); rows.push([m.id + '.jpg', m.alt, m.credit]); if (onProg) onProg(++i, lib.length); }); }); }, Promise.resolve()).then(function () {
        return (w.uploads || []).reduce(function (pr, u) { return pr.then(function () { return S.photoBlob(u.id).then(function (b) { return b ? b.arrayBuffer() : null; }).then(function (b) { if (b) { files.push({ name: 'photos/my-uploads/' + u.id + '.jpg', data: new Uint8Array(b) }); rows.push(['my-uploads/' + u.id + '.jpg', u.alt, 'Uploaded in the dashboard']); } }); }); }, Promise.resolve());
      }).then(function () { files.push({ name: 'photos/photo-list.csv', data: '﻿' + csv(rows) }); AD.download('wards-tours-photo-library.zip', window.WTZip.make(files)); return files.length - 1; });
    },
    site: function (onProg) {
      var p = AD.P(), files = [], i = 0;
      return fetch('export-manifest.json').then(function (r) { return r.json(); }).then(function (man) {
        return man.files.reduce(function (pr, f) { return pr.then(function () { return fetch(f.path).then(function (r) { if (!r.ok) throw new Error(f.path); return r.arrayBuffer(); }).then(function (b) { files.push({ name: 'wards-tours-website/' + f.path, data: new Uint8Array(b) }); if (onProg) onProg(++i, man.files.length); }, function () { if (onProg) onProg(++i, man.files.length); }); }); }, Promise.resolve());
      }).then(function () {
        return (p.uploads || []).reduce(function (pr, u) { return pr.then(function () { return S.photoBlob(u.id).then(function (b) { return b ? b.arrayBuffer() : null; }).then(function (b) { if (b) files.push({ name: 'wards-tours-website/my-changes/uploads/' + u.id + '.jpg', data: new Uint8Array(b) }); }); }); }, Promise.resolve());
      }).then(function () {
        files.push({ name: 'wards-tours-website/my-changes/site-content.json', data: JSON.stringify(p, null, 2) });
        files.push({ name: 'wards-tours-website/my-changes/version-history.json', data: JSON.stringify(S.state.history.map(function (h) { return { when: new Date(h.at).toISOString(), what: h.label, detail: h.detail }; }), null, 2) });
        files.push({ name: 'wards-tours-website/READ-ME-FIRST.txt', data: 'WARD\'S TOURS WEBSITE EXPORT\r\nMade ' + new Date().toString() + '\r\n\r\nWhat is in this folder\r\n- Every page, stylesheet, script and photo of the demonstration website. Open index.html through any web server to view it.\r\n- content/site-content.json: the website content as it was first delivered.\r\n- my-changes/site-content.json: the content as it is published in your dashboard right now, including tours you added.\r\n- my-changes/uploads/: photos you uploaded in the dashboard.\r\n- my-changes/version-history.json: the list of changes you published.\r\n- downloads/: the Website Management Guide, the handover document and notes for developers.\r\n\r\nGood to know\r\n- This export comes from a demonstration that stores changes in one web browser. A finished website stores them on a server, and this same export would then include everything automatically.\r\n- Any qualified web developer can open these files. Start with downloads/DEVELOPER.md.\r\n' });
        AD.download('wards-tours-website-export.zip', window.WTZip.make(files)); return files.length;
      });
    }
  };
  V.backups = function () {
    var hist = S.state.history;
    var dl = function (icn, title, desc, btns) { return '<section class="card dl"><span class="dl-ic">' + ic(icn, 26) + '</span><div><h2>' + title + '</h2><p class="muted">' + desc + '</p><div class="dl-b">' + btns + '</div></div></section>'; };
    view().innerHTML = head('My Website &amp; Backups', 'Your website and everything in it can be downloaded at any time, in formats any web developer can open.') +
      '<div class="dls">' +
      dl('pages', 'Download My Website Content', 'Every word, tour, question, review and setting in one file.', '<button class="ab ab-primary" data-x="content">' + ic('download', 18) + 'Download (JSON)</button>') +
      dl('route', 'Download My Tour Information', 'Your tours as a spreadsheet you can open in Excel or Google Sheets.', '<button class="ab ab-primary" data-x="toursCsv">' + ic('download', 18) + 'Spreadsheet (CSV)</button><button class="ab ab-ghost" data-x="toursJson">JSON</button>') +
      dl('photo', 'Download My Photo Library', 'Every photo on the website plus the ones you uploaded, in one folder.', '<button class="ab ab-primary" data-x="photos">' + ic('download', 18) + 'Download photos (ZIP)</button>') +
      dl('box', 'Export My Website', 'The complete website: pages, design files, photos and your content.', '<button class="ab ab-primary" data-x="site">' + ic('download', 18) + 'Export website (ZIP)</button>') +
      dl('book', 'Website Management Guide', 'A short, printable guide to everything in this dashboard, plus the handover document and notes for developers.', '<a class="ab ab-primary" href="downloads/Wards-Website-Management-Guide.pdf" download>' + ic('download', 18) + 'Guide (PDF)</a><a class="ab ab-ghost" href="downloads/Wards-Website-Handover.pdf" download>Handover (PDF)</a><a class="ab ab-ghost" href="downloads/DEVELOPER.md" download>Developer notes</a><a class="ab ab-ghost" href="guide.html" target="_blank" rel="noopener">Read online</a>') +
      '</div><p class="prog" id="prog" hidden></p>' +
      '<h2 class="sub">' + ic('history', 22) + ' Previous versions</h2><p class="muted">Every time you publish, a copy of your website is kept. Look at any earlier version, or restore it.</p>' +
      (hist.length ? '<ul class="trows vrows">' + hist.map(function (h, i) { return '<li class="trow" data-v="' + h.id + '"><div class="trow-m"><h3>' + esc(h.label) + (i === 0 ? ' <span class="tag tag-ok">Current</span>' : '') + '</h3><p>' + AD.fmtDate(h.at) + (h.detail ? ' · ' + esc(h.detail.length > 110 ? h.detail.slice(0, 108) + '…' : h.detail) : '') + '</p></div><div class="trow-a"><button class="ab ab-ghost ab-sm" data-vprev>' + ic('eye', 16) + 'Preview</button>' + (i === 0 ? '' : '<button class="ab ab-primary ab-sm" data-vrest>' + ic('undo', 16) + 'Restore</button>') + '</div></li>'; }).join('') + '</ul>' : '<p class="card muted">No versions yet. The first one is saved the moment you publish a change.</p>') +
      '<div class="cols cols-2 honest"><section class="card"><h2>What this demonstration does</h2><ul class="ad-list"><li>Saves your changes, drafts, uploads and version history in this web browser.</li><li>Lets you download real files: your content, your tours, your photos and the whole website.</li><li>Shows changes in other open tabs straight away.</li></ul></section><section class="card"><h2>What the finished website adds</h2><ul class="ad-list"><li>Your own sign-in, so only you and people you invite can make changes.</li><li>Content, photos and versions kept on a secure server and backed up automatically, not in one browser.</li><li>Changes you publish reach every visitor, on every device.</li></ul></section></div>' +
      '<p class="muted note">Reset the whole demonstration at any time: <button class="linklike" data-reset>Reset Demo</button></p>';
    AD.handlers.click = function (e) {
      var x = e.target.closest('[data-x]');
      if (x) {
        var k = x.dataset.x, prog = $('#prog'), fn = AD.exports[k];
        if (k === 'photos' || k === 'site') { x.disabled = true; prog.hidden = false; prog.textContent = 'Gathering your files…'; fn(function (i, n) { prog.textContent = 'Gathering your files: ' + i + ' of ' + n; }).then(function (n) { prog.textContent = 'Done. ' + n + ' files were packed into ' + AD.lastDownload.name + ' (' + (AD.lastDownload.size / 1048576).toFixed(1) + ' MB).'; x.disabled = false; AD.toast('Your download is ready.', 'ok'); }, function () { prog.textContent = 'The export could not be completed. Please try again.'; x.disabled = false; }); }
        else { fn(); AD.toast('Downloaded ' + AD.lastDownload.name + '.', 'ok'); }
        return;
      }
      var li = e.target.closest('[data-v]'); if (!li) return; var h = hist.filter(function (y) { return y.id === li.dataset.v; })[0];
      if (e.target.closest('[data-vprev]')) { AD.modal('<div class="vprev"><header><div><h2>' + esc(h.label) + '</h2><p class="muted">' + AD.fmtDate(h.at) + '. This is how your website looked then.</p></div><button class="ab ab-icon" data-close aria-label="Close">' + ic('x', 22) + '</button></header><div class="pvstage">' + AD.device('index.html?version=' + h.id + '&embed=1', 'desktop') + '</div><div class="ad-modal-foot"><a class="ab ab-ghost" href="index.html?version=' + h.id + '" target="_blank" rel="noopener">Open in a new tab</a><button class="ab ab-primary" data-close>Close</button></div></div>', { wide: true }); AD.fit(); }
      if (e.target.closest('[data-vrest]')) AD.confirm({ title: 'Restore this version?', body: '<p><b>' + esc(h.label) + '</b><br>' + AD.fmtDate(h.at) + '</p><p>Your website will go back to how it was at that moment. Your current version is kept in the list too, so you can return to it.</p>', ok: 'Restore This Version' }).then(function (y) { if (y) S.restore(h.id).then(function () { AD.toast('Restored. Your website is back to that version.', 'ok'); AD.badge(); V.backups(); }); });
    };
  };

  /* ================= HELP ================= */
  var HELP = AD.HELP = window.WT_HELP;
  V.help = function (arg) {
    var q = '';
    var draw = function () {
      var list = HELP.filter(function (h) { var s = (h.t + ' ' + h.k + ' ' + h.steps.join(' ')).toLowerCase(); return !q || q.toLowerCase().split(/\s+/).every(function (wd) { return s.indexOf(wd) >= 0; }); });
      $('#help-list').innerHTML = list.length ? list.map(function (h) { return '<details class="hcard" id="h-' + h.id + '"' + (h.id === arg || (q && list.length <= 2) ? ' open' : '') + '><summary><span class="hcard-ic">' + ic('q', 22) + '</span><span>' + h.t + '</span></summary><div class="hcard-b"><ol>' + h.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><button class="ab ab-primary" data-show="' + h.id + '">' + ic('play', 18) + 'Show me</button></div></details>'; }).join('') : '<p class="card muted">Nothing matches “' + esc(q) + '”. Try a simpler word, such as photo, tour or pickup.</p>';
    };
    view().innerHTML = head('Help', 'Short answers in plain language. Press Show me and we will take you to the right place.') +
      '<label class="hsearch">' + ic('compass', 22) + '<span class="sr-only">Search help</span><input type="search" id="help-q" placeholder="What do you need help with? Try “photo” or “booking link”" autocomplete="off"></label><div id="help-list"></div>' +
      '<section class="try"><div><h2>Prefer to learn by doing?</h2><p>The guided demonstration walks you through publishing a tour in six small steps.</p></div><a class="ab ab-gold ab-lg" href="#demo">' + ic('play', 20) + 'Try It Yourself</a></section>';
    draw(); if (arg) { var el = $('#h-' + arg); if (el) setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 60); }
    AD.handlers.input = function (e) { if (e.target.id === 'help-q') { q = e.target.value.trim(); arg = null; draw(); } };
    AD.handlers.click = function (e) { var b = e.target.closest('[data-show]'); if (!b) return; var h = HELP.filter(function (x) { return x.id === b.dataset.show; })[0]; AD.go(h.go); if (h.spot) AD.spot(h.spot, 'Start here'); };
  };
})();
