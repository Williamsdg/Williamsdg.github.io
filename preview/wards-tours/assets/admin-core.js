/* Ward's Website Manager: shell, navigation and shared tools (messages, confirmations, photo picker, device previews).
   Everything is saved through store.js. In this demonstration that means "in this browser". */
(function () {
  var R = window.WTR, S = window.WTS, A = window.WTA;
  var AD = window.AD = { views: {}, handlers: {}, R: R, S: S, A: A };
  var $ = AD.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = AD.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = AD.esc = R.esc, ic = AD.ic = A.icon;
  AD.W = function () { return S.state.working; };
  AD.P = function () { return S.state.published; };
  AD.PAGES = [['index', 'Home', 'index.html'], ['tours', 'Private Tours', 'tours.html'], ['transfers', 'Transfers', 'transfers.html'], ['explore', 'Explore Barbados', 'explore.html'], ['plan', 'Plan Your Day', 'plan.html'], ['about', 'About Us', 'about.html'], ['reviews', 'Reviews', 'reviews.html'], ['faq', 'FAQ', 'faq.html'], ['contact', 'Contact', 'contact.html'], ['book', 'Book Now', 'book.html']];
  AD.pageName = function (k) { var p = AD.PAGES.filter(function (x) { return x[0] === k; })[0]; return p ? p[1] : k; };

  /* ---------- saving ---------- */
  AD.save = function (quiet) { return S.saveWorking(S.state.working, quiet).then(AD.badge); };
  AD.badge = function () {
    var n = AD.diff().length, el = $('#pending');
    if (el) { el.hidden = !n; el.innerHTML = n ? ic('edit', 16) + '<span>' + n + (n === 1 ? ' change' : ' changes') + ' not published yet</span>' : ''; }
  };
  AD.toast = function (msg, kind) {
    var t = $('#ad-toast'); t.className = 'ad-toast' + (kind ? ' ' + kind : ''); t.innerHTML = (kind === 'ok' ? ic('check', 18) : '') + '<span>' + esc(msg) + '</span>'; t.hidden = false;
    clearTimeout(AD._tt); AD._tt = setTimeout(function () { t.hidden = true; }, kind === 'ok' ? 4200 : 3400);
  };
  AD.fmtDate = function (ts) {
    var d = new Date(ts), n = new Date(), same = d.toDateString() === n.toDateString(), y = new Date(n - 864e5).toDateString() === d.toDateString();
    var time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase();
    return (same ? 'Today' : y ? 'Yesterday' : d.toLocaleDateString([], { day: 'numeric', month: 'short' })) + ', ' + time;
  };
  AD.download = function (name, data, type) {
    var blob = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    AD.lastDownload = { name: name, size: blob.size };
  };

  /* ---------- what has changed since the last publish ---------- */
  AD.tourState = function (t) {
    if (t.status === 'removed') return 'removed'; if (t.status === 'draft') return 'draft';
    var p = R.byId(AD.P().tours, t.id); return p && JSON.stringify(p) === JSON.stringify(t) ? 'live' : 'changed';
  };
  AD.diff = function () {
    var w = AD.W(), p = AD.P(), L = S.schema, out = [];
    Object.keys(w.text).forEach(function (k) { if (w.text[k] !== p.text[k]) { var l = L.labels[k] || { label: k, page: '' }; out.push({ kind: 'text', short: /^home\.hero\.title/.test(k) ? 'Homepage headline updated' : AD.pageName(l.page) + ': ' + l.label.toLowerCase() + ' updated', t: AD.pageName(l.page) + ' page: ' + l.label }); } });
    Object.keys(w.photos).forEach(function (k) { if (JSON.stringify(w.photos[k]) !== JSON.stringify(p.photos[k])) { var l = L.slotLabels[k] || { label: k, page: '' }; out.push({ kind: 'photo', short: (w.photos[k].id !== (p.photos[k] || {}).id ? 'Photo replaced: ' : 'Photo repositioned: ') + l.label.toLowerCase(), t: AD.pageName(l.page) + ' page: ' + l.label }); } });
    w.tours.forEach(function (t) {
      var o = R.byId(p.tours, t.id);
      if (t.status === 'draft') return;
      if (!o) out.push({ kind: 'tour', short: 'New tour published: ' + t.name, t: 'New tour: ' + t.name });
      else if (JSON.stringify(o) !== JSON.stringify(t)) out.push({ kind: 'tour', short: (o.cover.id !== t.cover.id ? 'Tour photo replaced: ' : 'Tour updated: ') + t.name, t: 'Tour: ' + t.name });
    });
    [['pickup', 'Pickup instructions changed', 'Pickup information'], ['faqs', 'Questions and answers updated', 'FAQs'], ['transferFaqs', 'Transfer questions updated', 'Transfer FAQs'], ['reviews', 'Reviews updated', 'Reviews'], ['destinations', 'Island guide updated', 'Island guide'], ['settings', 'Business details updated', 'Business details'], ['gallery', 'Photo gallery updated', 'Photo gallery']].forEach(function (x) {
      if (JSON.stringify(w[x[0]]) !== JSON.stringify(p[x[0]])) out.push({ kind: x[0], short: x[1], t: x[2] });
    });
    return out;
  };
  AD.publishAll = function () {
    var d = AD.diff(); if (!d.length) { AD.toast('Everything is already published.'); return Promise.resolve(false); }
    return AD.confirm({ title: 'Publish ' + (d.length === 1 ? 'this change' : 'these ' + d.length + ' changes') + ' to your website?', body: '<ul class="ad-list">' + d.slice(0, 12).map(function (x) { return '<li>' + esc(x.t) + '</li>'; }).join('') + (d.length > 12 ? '<li>and ' + (d.length - 12) + ' more</li>' : '') + '</ul><p>You can go back to an earlier version at any time from My Website &amp; Backups.</p>', ok: 'Publish Changes' }).then(function (yes) {
      if (!yes) return false;
      return S.publish(d.length === 1 ? d[0].short : d.length + ' changes published', d.map(function (x) { return x.short; }).join('; ')).then(function () { AD.badge(); AD.toast('Published. Your website is up to date.', 'ok'); return true; });
    });
  };

  /* ---------- pop-ups ---------- */
  AD.modal = function (html, o) {
    o = o || {}; var root = $('#ad-modal'), prev = document.activeElement;
    var el = document.createElement('div'); el.className = 'ad-modal' + (o.wide ? ' wide' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="ad-modal-box">' + html + '</div>'; root.appendChild(el); root.hidden = false; document.documentElement.classList.add('ad-lock');
    var api = { el: el, close: function (v) { el.remove(); if (!root.children.length) { root.hidden = true; document.documentElement.classList.remove('ad-lock'); } if (prev && prev.focus) try { prev.focus(); } catch (e) {} if (o.onClose) o.onClose(v); } };
    el.addEventListener('click', function (e) { if (e.target === el || e.target.closest('[data-close]')) api.close(null); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') api.close(null); });
    setTimeout(function () { var f = el.querySelector('[autofocus],button,input,textarea,select'); if (f) f.focus(); }, 30);
    return api;
  };
  AD.confirm = function (o) {
    return new Promise(function (res) {
      var m = AD.modal('<h2>' + esc(o.title) + '</h2><div class="ad-modal-body">' + (o.body || '') + '</div><div class="ad-modal-foot"><button class="ab ab-ghost" data-no>' + esc(o.cancel || 'Cancel') + '</button><button class="ab ' + (o.danger ? 'ab-danger' : 'ab-primary') + '" data-yes autofocus>' + esc(o.ok || 'Yes') + '</button></div>', { onClose: function (v) { res(!!v); } });
      m.el.querySelector('[data-yes]').addEventListener('click', function () { m.close(true); }); m.el.querySelector('[data-no]').addEventListener('click', function () { m.close(false); });
    });
  };

  /* ---------- photos ---------- */
  AD.library = function () {
    var w = AD.W(), ups = (w.uploads || []).slice().reverse().map(function (u) { return R.photo(w, u.id); });
    return ups.concat(Object.keys(window.WT_IMAGES).map(function (k) { return window.WT_IMAGES[k]; }));
  };
  AD.upload = function (files) {
    var list = Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name); });
    if (!list.length) { AD.toast('Please choose a photo (JPG or PNG).'); return Promise.resolve([]); }
    AD.toast(list.length === 1 ? 'Adding your photo…' : 'Adding ' + list.length + ' photos…');
    return list.reduce(function (p, f) { return p.then(function (acc) { return S.addPhoto(f).then(function (m) { acc.push(m); return acc; }, function (e) { AD.toast(e.message); return acc; }); }); }, Promise.resolve([])).then(function (ms) { if (ms.length) AD.toast(ms.length === 1 ? 'Photo added to your library.' : ms.length + ' photos added to your library.', 'ok'); AD.badge(); return ms; });
  };
  AD.thumb = function (m, extra) { return '<img src="' + esc(m.sm || m.src) + '" alt="' + esc(m.alt) + '" loading="lazy"' + (extra || '') + '>'; };
  AD.dropzone = function (label) {
    return '<label class="drop" data-drop><input type="file" accept="image/*" multiple class="sr-only" data-file>' + ic('upload', 28) + '<span><b>' + (label || 'Add photos') + '</b><i>Drag photos here, or tap to choose from your phone or computer</i></span></label>';
  };
  function wireDrop(root, onFiles) {
    $$('[data-drop]', root).forEach(function (d) {
      d.addEventListener('dragover', function (e) { e.preventDefault(); d.classList.add('over'); });
      d.addEventListener('dragleave', function () { d.classList.remove('over'); });
      d.addEventListener('drop', function (e) { e.preventDefault(); d.classList.remove('over'); onFiles(e.dataTransfer.files); });
      $('[data-file]', d).addEventListener('change', function (e) { onFiles(e.target.files); e.target.value = ''; });
    });
  }
  AD.wireDrop = wireDrop;
  /* Choose one photo (or several) from the library. Resolves with an id, a list of ids, or null. */
  AD.pickPhoto = function (o) {
    o = o || {};
    return new Promise(function (res) {
      var sel = (o.selected || []).slice(), filt = 'all';
      var m = AD.modal('<div class="pk"><header><h2>' + esc(o.title || 'Choose a photo') + '</h2><button class="ab ab-icon" data-close aria-label="Close">' + ic('x', 22) + '</button></header>' + AD.dropzone('Upload a new photo') +
        '<div class="seg2" role="group" aria-label="Show"><button data-f="all" aria-pressed="true">All photos</button><button data-f="upload" aria-pressed="false">My uploads</button><button data-f="wards" aria-pressed="false">Ward’s photos</button><button data-f="commons" aria-pressed="false">Places</button></div><div class="pk-grid" data-grid></div>' +
        '<div class="ad-modal-foot"><button class="ab ab-ghost" data-close>Cancel</button><button class="ab ab-primary" data-use disabled>' + (o.multi ? 'Add these photos' : 'Use this photo') + '</button></div></div>', { wide: true, onClose: function (v) { res(v || null); } });
      var grid = $('[data-grid]', m.el), use = $('[data-use]', m.el);
      function draw() {
        var list = AD.library().filter(function (p) { return filt === 'all' || p.source === filt; });
        grid.innerHTML = list.length ? list.map(function (p) { var on = sel.indexOf(p.id) >= 0; return '<button class="pk-i' + (on ? ' on' : '') + '" data-id="' + p.id + '" aria-pressed="' + on + '" title="' + esc(p.alt) + '">' + AD.thumb(p) + (on ? '<span class="pk-ck">' + ic('check', 18) + '</span>' : '') + '</button>'; }).join('') : '<p class="muted pk-none">No photos here yet. Upload one above.</p>';
        use.disabled = !sel.length;
      }
      draw();
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('.pk-i'); if (b) { var id = b.dataset.id; if (o.multi) { var i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else sel.push(id); } else sel = [id]; draw(); return; }
        var f = e.target.closest('[data-f]'); if (f) { filt = f.dataset.f; $$('[data-f]', m.el).forEach(function (x) { x.setAttribute('aria-pressed', String(x === f)); }); draw(); return; }
        if (e.target.closest('[data-use]')) m.close(o.multi ? sel : sel[0]);
      });
      grid.addEventListener('dblclick', function (e) { var b = e.target.closest('.pk-i'); if (b && !o.multi) m.close(b.dataset.id); });
      wireDrop(m.el, function (files) { AD.upload(files).then(function (ms) { ms.forEach(function (x) { if (o.multi) sel.push(x.id); else sel = [x.id]; }); filt = 'all'; $$('[data-f]', m.el).forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.f === 'all')); }); draw(); }); });
    });
  };
  /* Crop a photo: drag to move, slide to zoom, choose a shape. Saves a new copy and resolves with its id. */
  AD.cropPhoto = function (id) {
    return new Promise(function (res) {
      var meta = R.photo(AD.W(), id); if (!meta) return res(null);
      var m = AD.modal('<div class="crop"><header><h2>Crop this photo</h2><button class="ab ab-icon" data-close aria-label="Close">' + ic('x', 22) + '</button></header><p class="muted">Drag the photo to move it. Use the slider to zoom in.</p><div class="crop-stage" data-stage><img src="' + esc(meta.src) + '" alt="" draggable="false"></div>' +
        '<div class="crop-ctl"><div class="seg2" role="group" aria-label="Shape"><button data-ar="1.7778" aria-pressed="true">Wide</button><button data-ar="1.3333" aria-pressed="false">Standard</button><button data-ar="1" aria-pressed="false">Square</button><button data-ar="0.8" aria-pressed="false">Tall</button></div><label class="crop-zoom">Zoom<input type="range" min="1" max="3" step="0.01" value="1" data-zoom></label></div>' +
        '<div class="ad-modal-foot"><button class="ab ab-ghost" data-close>Cancel</button><button class="ab ab-primary" data-savecrop>Save cropped photo</button></div></div>', { wide: true, onClose: function (v) { res(v || null); } });
      var stage = $('[data-stage]', m.el), img = $('img', stage), ar = 1.7778, z = 1, ox = 0, oy = 0, sw, sh, dw, dh, drag = null;
      function lay() {
        stage.style.aspectRatio = String(ar); sw = stage.clientWidth; sh = stage.clientHeight; var nw = img.naturalWidth || meta.w, nh = img.naturalHeight || meta.h, base = Math.max(sw / nw, sh / nh);
        dw = nw * base * z; dh = nh * base * z; ox = Math.min(0, Math.max(sw - dw, ox)); oy = Math.min(0, Math.max(sh - dh, oy));
        img.style.width = dw + 'px'; img.style.height = dh + 'px'; img.style.transform = 'translate(' + ox + 'px,' + oy + 'px)';
      }
      img.addEventListener('load', function () { ox = (stage.clientWidth - dw) / 2; lay(); ox = (sw - dw) / 2; oy = (sh - dh) / 2; lay(); }); if (img.complete) setTimeout(function () { lay(); ox = (sw - dw) / 2; oy = (sh - dh) / 2; lay(); }, 40);
      stage.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, ox: ox, oy: oy }; stage.setPointerCapture(e.pointerId); });
      stage.addEventListener('pointermove', function (e) { if (!drag) return; ox = drag.ox + e.clientX - drag.x; oy = drag.oy + e.clientY - drag.y; lay(); });
      stage.addEventListener('pointerup', function () { drag = null; }); stage.addEventListener('pointercancel', function () { drag = null; });
      $('[data-zoom]', m.el).addEventListener('input', function (e) { var cx = (sw / 2 - ox) / dw, cy = (sh / 2 - oy) / dh; z = +e.target.value; lay(); ox = sw / 2 - cx * dw; oy = sh / 2 - cy * dh; lay(); });
      m.el.addEventListener('click', function (e) {
        var a = e.target.closest('[data-ar]'); if (a) { ar = +a.dataset.ar; $$('[data-ar]', m.el).forEach(function (x) { x.setAttribute('aria-pressed', String(x === a)); }); lay(); ox = (sw - dw) / 2; oy = (sh - dh) / 2; lay(); return; }
        if (e.target.closest('[data-savecrop]')) { e.target.closest('[data-savecrop]').disabled = true; S.cropPhoto(meta.src, { x: -ox / dw, y: -oy / dh, w: sw / dw, h: sh / dh }, meta.alt).then(function (nm) { AD.toast('Cropped photo saved to your library.', 'ok'); m.close(nm.id); }, function () { AD.toast('That photo could not be cropped. Try another.'); m.close(null); }); }
      });
    });
  };

  /* ---------- device previews ---------- */
  var DEV = { desktop: [1280, 1400], tablet: [820, 1060], mobile: [390, 780] };
  AD.device = function (url, dev, id) {
    var d = DEV[dev] || DEV.desktop;
    return '<div class="dev dev-' + dev + '" data-dev="' + dev + '" style="--dw:' + d[0] + 'px;--dh:' + d[1] + 'px"><div class="dev-fit"><div class="dev-screen">' + (dev === 'mobile' ? '<span class="dev-notch"></span>' : '') + '<iframe' + (id ? ' id="' + id + '"' : '') + ' src="' + esc(url) + '" title="Preview of your website on a ' + (dev === 'mobile' ? 'phone' : dev) + '"></iframe></div></div></div>';
  };
  AD.deviceTabs = function (cur) {
    return '<div class="seg2 devtabs" role="group" aria-label="Preview size">' + [['desktop', 'Desktop'], ['tablet', 'Tablet'], ['mobile', 'Mobile']].map(function (d) { return '<button data-devbtn="' + d[0] + '" aria-pressed="' + (d[0] === cur) + '">' + ic(d[0], 18) + '<span>' + d[1] + '</span></button>'; }).join('') + '</div>';
  };
  AD.fit = function () {
    $$('.dev').forEach(function (d) {
      var dw = parseFloat(d.style.getPropertyValue('--dw')), dh = parseFloat(d.style.getPropertyValue('--dh')), box = d.parentElement, pad = d.dataset.dev === 'mobile' ? 28 : 0;
      var availW = box.clientWidth - pad, maxH = +(box.dataset.maxh || 0) || Math.max(420, window.innerHeight - 250);
      var k = Math.min(1, availW / dw, d.dataset.dev === 'desktop' ? 9 : maxH / dh); if (!(k > 0)) k = .3;
      d.style.setProperty('--k', k.toFixed(4));
    });
  };
  window.addEventListener('resize', function () { clearTimeout(AD._ft); AD._ft = setTimeout(AD.fit, 80); });

  /* ---------- navigation ---------- */
  AD.go = function (h) { if (location.hash === '#' + h) AD.route(); else location.hash = h; };
  AD.route = function () {
    var raw = (location.hash || '#home').slice(1), parts = raw.split('/'), name = parts[0] || 'home', arg = parts.slice(1).join('/');
    if (name === 'add-tour') { name = 'tour'; arg = 'new'; }
    if (!AD.views[name]) name = 'home';
    if (AD.leave) { try { AD.leave(); } catch (e) {} AD.leave = null; }
    AD.handlers = {}; AD.current = name;
    var nav = { tour: 'tours', editor: 'pages', preview: 'home', demo: 'home', backups: 'settings' }[name] || name;
    $$('.side a[data-nav]').forEach(function (a) { var on = a.dataset.nav === nav; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.dataset.view = name; $('#view').className = 'view view-' + name; $('.side').classList.remove('open');
    AD.views[name](arg); AD.badge(); AD.fit(); window.scrollTo(0, 0);
    var h = $('#view h1'); if (h) { h.tabIndex = -1; }
  };
  ['click', 'input', 'change'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (AD.handlers[ev] && e.target.closest && e.target.closest('#view')) AD.handlers[ev](e); });
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-side-open]')) $('.side').classList.add('open');
    if (e.target.closest('[data-side-close]')) $('.side').classList.remove('open');
    if (e.target.closest('[data-reset]')) AD.resetDemo();
    if (e.target.closest('[data-publish-all]')) AD.publishAll().then(function (ok) { if (ok && AD.views[AD.current]) AD.route(); });
    var g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); AD.go(g.dataset.go); }
  });
  AD.resetDemo = function () {
    return AD.confirm({ title: 'Reset the demonstration?', body: '<p>Everything goes back to how it started: the tours you added, the words and photos you changed and the version history are cleared. The real Ward’s Tours website is not affected in any way.</p>', ok: 'Reset Demo', danger: true }).then(function (yes) {
      if (!yes) return false; return S.reset().then(function () { AD.toast('The demonstration has been reset.', 'ok'); AD.go('home'); AD.route(); return true; });
    });
  };

  /* Wait for every dashboard script to finish loading before the first screen is drawn. */
  var domReady = new Promise(function (res) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', res); else res(); });
  Promise.all([S.ready, domReady]).then(function () {
    if (!S.persistent) $('#demo-note').innerHTML += ' <b>This browser is not allowing saved data, so changes will be lost when you close the tab.</b>';
    if (S.outdated) $('#demo-note').innerHTML += ' A newer version of this demonstration is available: <button class="linklike" data-reset>reset the demo</button> to load it.';
    window.addEventListener('hashchange', AD.route); AD.route();
    S.on(function (m, local) { if (!local) { AD.badge(); if (m.type === 'reset') AD.route(); } });
    document.documentElement.classList.add('ad-ready');
  });
})();
