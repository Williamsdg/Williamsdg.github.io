/* Mi & B's Island Desk — the management dashboard for the concept site (admin.html).
   Everything goes through window.MB (store.js): a draft the owner edits, a Publish step that copies it to the live site,
   and "ops" (demo pickup orders + catering inquiries) that are written straight away.
   Nothing here talks to a server. No payments, no email, no SMS. Orders, inquiries and estimates are samples.
   Layout of this file: helpers, dialogs, photo + crop, what-changed diff, then one block per view, then boot. */
(function () {
  'use strict';
  var MB = window.MB, doc = document;
  if (!MB) { doc.getElementById('view').textContent = 'Island Desk could not load its data files.'; return; }

  /* ================= helpers ================= */
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function money(n) { return MB.money(n); }
  function money2(n) { return '$' + (Math.round(+n * 100) / 100).toFixed(2); }
  function same(a, b) { return JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b); }
  function setPath(o, path, v) { var p = path.split('.'); for (var i = 0; i < p.length - 1; i++) { if (o[p[i]] == null) o[p[i]] = {}; o = o[p[i]]; } o[p[p.length - 1]] = v; }
  function quote(s) { return '“' + s + '”'; }
  function clip(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function telOf(phone) { var d = String(phone || '').replace(/\D/g, ''); return d.length === 10 ? '+1' + d : d.length === 11 ? '+' + d : d; }
  function wide() { return window.matchMedia('(min-width: 1100px)').matches; }

  var ICONS = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    ticket: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    menu: '<path d="M7 3v8a2 2 0 0 0 4 0V3"/><path d="M9 11v10"/><path d="M17 3c-2 2-2.500 5-2.500 8H17z"/><path d="M17 11v10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900L7 7M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100"/>',
    platter: '<path d="M3 18h18"/><path d="M5 18a7 7 0 0 1 14 0"/><path d="M12 8v3"/><circle cx="12" cy="7" r="1"/>',
    window: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M7 6.500h.010M10 6.500h.010"/>',
    more: '<circle cx="5" cy="12" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="19" cy="12" r="1.200"/>',
    up: '<path d="M6 14l6-6 6 6"/>',
    down: '<path d="M6 10l6 6 6-6"/>',
    back: '<path d="M14 6l-6 6 6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    print: '<path d="M7 9V3h10v6"/><path d="M7 17H4v-7h16v7h-3"/><path d="M7 14h10v7H7z"/>',
    heart: '<path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>',
    photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="10" r="1.500"/><path d="M21 16l-5-5-8 8"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    ext: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
    download: '<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>',
    cloud: '<path d="M7 17a4 4 0 0 1-.500-8A6 6 0 0 1 18 8.500 4.200 4.200 0 0 1 17.500 17z"/><path d="M9 21l1-2M13 21l1-2"/>',
    horn: '<path d="M4 10v4h3l7 4V6l-7 4z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    star: '<path d="M12 3l2.700 5.600 6.100.900-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.900z"/>',
    stop: '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>'
  };
  function ico(n) { return '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' + ICONS[n] + '</svg>'; }

  /* ---- time, always Nassau wall-clock through MB ---- */
  function nowLabel() { return MB.t12(MB.nas().hm); }
  function tOf(iso) { return MB.t12(MB.nas(new Date(iso)).hm); }
  function dayOf(iso) { var y = MB.nas(new Date(iso)).ymd, t = MB.nas().ymd; return y === t ? '' : y === MB.addDays(t, 1) ? 'Tomorrow' : y === MB.addDays(t, -1) ? 'Yesterday' : MB.shortDate(y); }
  function minsText(a) { return a < 60 ? a + ' min' : Math.floor(a / 60) + ' hr' + (a % 60 ? ' ' + (a % 60) + ' min' : ''); }
  function rel(iso) { var m = Math.round((new Date(iso).getTime() - MB.now().getTime()) / 60000); return m === 0 ? 'now' : m > 0 ? 'in ' + minsText(m) : minsText(-m) + ' late'; }
  function ago(iso) { var m = Math.max(0, Math.round((MB.now().getTime() - new Date(iso).getTime()) / 60000)); return m < 1 ? 'just now' : minsText(m) + ' ago'; }
  function perText(p) { return p && p.length ? p.map(function (x) { return MB.range12(x[0], x[1]); }).join(' and ') : 'closed'; }

  /* ================= state ================= */
  var VIEWS = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'orders', label: 'Orders', icon: 'ticket' },
    { id: 'menu', label: 'Menu', icon: 'menu' },
    { id: 'hours', label: 'Hours', icon: 'clock' },
    { id: 'specials', label: 'Specials', icon: 'sun' },
    { id: 'catering', label: 'Catering', icon: 'platter' },
    { id: 'website', label: 'Website', icon: 'window' }
  ];
  var TABS = ['home', 'orders', 'menu', 'specials'];
  var S = { view: '', menu: 'lunch', col: 'new', inq: '', inqFilter: 'all', spFrame: 'draft', spTab: 'edit', spDone: null, find: '', memo: {}, test: null, fresh: {}, known: null };
  var V = {}, MOUNT = {}, AFTER = {}, A = {}, ON = {};
  var quiet = 0;
  function quietly(fn) { quiet++; try { return fn(); } finally { quiet--; } }
  function saved(ok) { if (!ok) toast(MB.error() || 'That could not be saved.', { bad: true }); return ok; }

  /* ================= toast ================= */
  var toastT = 0;
  function toast(msg, o) {
    var t = $('#toast'); o = o || {};
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (o.link ? ' <a href="' + esc(o.link.href) + '" target="_blank" rel="noopener">' + esc(o.link.text) + '</a>' : '');
    t.classList.toggle('is-bad', !!o.bad); t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, o.link ? 9000 : 4500);
  }

  /* ================= dialogs ================= */
  var dlgs = [], dlgSeq = 0;
  function fkey(el) {
    if (!el || !el.getAttribute || el === doc.body) return null;
    if (el.id) return '#' + CSS.escape(el.id);
    var act = el.getAttribute('data-act'); if (!act) return null;
    var s = '[data-act="' + act + '"]';
    ['data-id', 'data-i', 'data-j'].forEach(function (a) { var v = el.getAttribute(a); if (v != null) s += '[' + a + '="' + CSS.escape(v) + '"]'; });
    return s;
  }
  function syncInert() {
    $('#app').inert = dlgs.length > 0;
    dlgs.forEach(function (d, i) { d.el.inert = i < dlgs.length - 1; });
    doc.documentElement.classList.toggle('has-dlg', dlgs.length > 0);
  }
  function focusables(root) { return $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]', root).filter(function (e) { return e.offsetParent !== null || e === doc.activeElement; }); }
  /* o: { title, body, foot, cls, name, focus (selector), onClose } -> handle { el, body, foot, set, title, close, acts } */
  function openDlg(o) {
    var id = 'dlg-title-' + (++dlgSeq), wrap = doc.createElement('div');
    wrap.className = 'dlg-wrap' + (o.cls ? ' ' + o.cls : '');
    wrap.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="' + id + '"><header class="dlg-head"><h2 id="' + id + '" tabindex="-1">' + esc(o.title) + '</h2>' +
      '<button type="button" class="icb" data-act="dlg-close" aria-label="Close">' + ico('x') + '</button></header><div class="dlg-body"></div><footer class="dlg-foot"></footer></div>';
    var h = {
      el: wrap, name: o.name || '', body: $('.dlg-body', wrap), foot: $('.dlg-foot', wrap), acts: {}, opener: doc.activeElement, openerKey: fkey(doc.activeElement), onClose: o.onClose, open: true,
      set: function (b, f) {
        var k = wrap.contains(doc.activeElement) ? fkey(doc.activeElement) : null;
        if (b != null) h.body.innerHTML = b;
        if (f != null) { h.foot.innerHTML = f; h.foot.hidden = !f; }
        if (k) { var el = $(k, wrap); if (el) el.focus({ preventScroll: true }); else $('#' + id, wrap).focus({ preventScroll: true }); }
      },
      title: function (t) { $('#' + id, wrap).textContent = t; },
      close: function () {
        if (!h.open) return; h.open = false;
        dlgs = dlgs.filter(function (x) { return x !== h; }); wrap.remove(); syncInert();
        var back = h.opener && h.opener.isConnected ? h.opener : (h.openerKey && $(h.openerKey)) || null;
        if (back && !back.closest('[inert]')) back.focus({ preventScroll: true });
        if (h.onClose) h.onClose();
      }
    };
    h.set(o.body || '', o.foot || '');
    $('#dialogs').appendChild(wrap); dlgs.push(h); syncInert();
    var first = (o.focus && $(o.focus, wrap)) || $('#' + id, wrap);
    first.focus({ preventScroll: true });
    wrap.addEventListener('mousedown', function (e) { wrap._down = e.target === wrap; });
    wrap.addEventListener('click', function (e) { if (e.target === wrap && wrap._down) h.close(); });
    return h;
  }
  function topDlg() { return dlgs[dlgs.length - 1] || null; }
  function closeNamed(name) { dlgs.slice().forEach(function (d) { if (d.name === name) d.close(); }); }
  function closeAllDlgs() { dlgs.slice().reverse().forEach(function (d) { d.close(); }); }
  A['dlg-close'] = function () { var t = topDlg(); if (t) t.close(); };

  function confirmDlg(o) {
    return new Promise(function (res) {
      var done = false;
      var h = openDlg({
        title: o.title, cls: 'dlg-sm', name: 'confirm', body: '<p>' + esc(o.body || '') + '</p>',
        foot: '<button type="button" class="btn" data-act="cf-no">' + esc(o.no || 'Cancel') + '</button><button type="button" class="btn ' + (o.danger ? 'btn-hot' : 'btn-go') + '" data-act="cf-yes">' + esc(o.yes) + '</button>',
        focus: '[data-act="cf-no"]', onClose: function () { if (!done) res(false); }
      });
      h.acts['cf-yes'] = function () { done = true; h.close(); res(true); };
      h.acts['cf-no'] = function () { h.close(); };
    });
  }

  doc.addEventListener('keydown', function (e) {
    var t = topDlg(); if (!t) return;
    if (e.key === 'Escape') { e.preventDefault(); t.close(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(t.el); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (doc.activeElement === first || !t.el.contains(doc.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (doc.activeElement === last || !t.el.contains(doc.activeElement))) { e.preventDefault(); first.focus(); }
  });

  /* ================= event plumbing ================= */
  doc.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null; if (!el) return;
    if (el.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
    var act = el.getAttribute('data-act'), t = topDlg();
    var fn = (t && t.acts[act]) || A[act];
    if (!fn) { console.error('Island Desk: nothing is wired to "' + act + '"'); return; }
    flushBinds();
    fn(el, e);
  });
  /* data-bind="special.title" writes straight into the draft, debounced; data-on / data-change run a named handler */
  var bq = {}, bqT = 0;
  function readBind(el) { if (el.type === 'checkbox') return el.checked; var v = el.value; if (el.getAttribute('data-type') === 'num') return v === '' || isNaN(+v) ? null : +v; return v; }
  function flushBinds() {
    clearTimeout(bqT); var keys = Object.keys(bq); if (!keys.length) return;
    var q = bq; bq = {};
    saved(quietly(function () { return MB.update(function (d) { keys.forEach(function (k) { setPath(d, k, q[k]); if (k === 'biz.phone') d.biz.tel = telOf(q[k]); }); }); }));
    if (AFTER[S.view]) AFTER[S.view](keys);
  }
  function handler(el, attr, e) {
    var name = el.getAttribute && el.getAttribute(attr); if (!name) return;
    var t = topDlg(), fn = (t && t.acts[name]) || ON[name];
    if (!fn) { console.error('Island Desk: nothing is wired to "' + name + '"'); return; }
    fn(el, e);
  }
  doc.addEventListener('input', function (e) {
    var el = e.target; if (!el.getAttribute) return;
    if (el.getAttribute('data-bind')) { bq[el.getAttribute('data-bind')] = readBind(el); clearTimeout(bqT); bqT = setTimeout(flushBinds, 250); }
    handler(el, 'data-on', e);
  });
  doc.addEventListener('change', function (e) {
    var el = e.target; if (!el.getAttribute) return;
    if (el.getAttribute('data-bind')) { bq[el.getAttribute('data-bind')] = readBind(el); flushBinds(); }
    handler(el, 'data-change', e);
  });

  /* ================= photos: library, upload, crop ================= */
  var LIB = ['veranda', 'market', 'cocktail', 'platter', 'sandwich', 'burger', 'crab-cake-benny', 'eggs-royale', 'berry-bliss', 'apple-caramel', 'pancake-stacks', 'breakfast-plate', 'omelette', 'eggwich', 'smoked-salmon-bagel', 'avocado-smash', 'quiche-salad', 'hot-crab-dip', 'tacos', 'signature-salad', 'pesto-caesar', 'cobb-salad', 'superfood-bowl', 'harvest-bowl', 'latin-bowl'];
  function photoName(ref) { if (!ref) return 'No photo'; if (String(ref).indexOf('u:') === 0) return 'Uploaded photo'; var s = String(ref).replace(/-/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); }
  function thumb(ref, cls, alt) {
    var src = MB.photo(ref, '', true);
    return src ? '<img class="' + (cls || 'th') + '" src="' + esc(src) + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async">' : '<span class="' + (cls || 'th') + ' th-none" aria-hidden="true">' + ico('photo') + '</span>';
  }
  /* o: { title, current, frame: '4:5' | '1:1' | '3:2', wide: offer the 3:2 frame, allowNone, onPick(ref) } */
  function photoDlg(o) {
    function cell(ref, up) {
      var on = ref === o.current;
      return '<li><button type="button" class="ph-cell' + (on ? ' is-on' : '') + '" data-act="ph-pick" data-id="' + esc(ref) + '" aria-label="' + esc(photoName(ref) + (on ? ', the current photo' : '')) + '"><img src="' + esc(MB.photo(ref, '', true)) + '" alt="" decoding="async"></button>' +
        (up ? '<button type="button" class="icb ph-del" data-act="ph-del" data-id="' + esc(ref) + '" aria-label="Delete this upload">' + ico('trash') + '</button>' : '') + '</li>';
    }
    function body() {
      var ups = Object.keys(MB.media());
      return '<div class="ph-up"><label class="btn btn-go filebtn" for="ph-file">' + ico('photo') + 'Upload a photo</label><input class="vh-file" type="file" id="ph-file" accept="image/*" data-change="ph-file">' +
        '<p class="hint">Pick a photo from this device. You crop it in the next step.</p><p class="err" id="ph-err" role="alert" hidden></p></div>' +
        (ups.length ? '<h3 class="h3">Your uploads</h3><ul class="ph-grid">' + ups.map(function (id) { return cell('u:' + id, true); }).join('') + '</ul>' : '') +
        '<h3 class="h3">Photo library</h3><ul class="ph-grid">' + LIB.map(function (s) { return cell(s); }).join('') + '</ul>';
    }
    var h = openDlg({ title: o.title || 'Choose a photo', name: 'photo', cls: 'dlg-wide', body: body(), foot: (o.allowNone ? '<button type="button" class="btn" data-act="ph-pick" data-id="">Use no photo</button>' : '') + '<button type="button" class="btn" data-act="dlg-close">Cancel</button>' });
    h.acts['ph-pick'] = function (el) { var ref = el.getAttribute('data-id'); h.close(); o.onPick(ref); };
    h.acts['ph-del'] = function (el) {
      var ref = el.getAttribute('data-id');
      confirmDlg({ title: 'Delete this upload?', body: 'Anything on the website still using it will show without a photo.', yes: 'Delete photo', danger: true }).then(function (yes) { if (!yes) return; MB.mediaDrop(ref); if (h.open) h.set(body()); toast('Photo deleted'); });
    };
    h.acts['ph-file'] = function (el) {
      var f = el.files && el.files[0], err = $('#ph-err', h.el); err.hidden = true; if (!f) return;
      if (!/^image\//.test(f.type)) { err.textContent = 'That file is not a photo. Choose a JPEG or PNG.'; err.hidden = false; el.value = ''; return; }
      var url = URL.createObjectURL(f), img = new Image();
      img.onload = function () { cropDlg(img, { frame: o.frame, wide: o.wide, onDone: function (ref) { URL.revokeObjectURL(url); h.close(); o.onPick(ref); }, onCancel: function () { URL.revokeObjectURL(url); if (h.open) el.value = ''; } }); };
      img.onerror = function () { URL.revokeObjectURL(url); err.textContent = 'That photo could not be opened here. Try a JPEG or PNG.'; err.hidden = false; el.value = ''; };
      img.src = url;
    };
    return h;
  }
  /* fixed frame, drag to position, zoom; exports a JPEG no bigger than 900px and stores it with MB.mediaPut */
  function cropDlg(img, o) {
    var FR = [['4:5', 'Portrait 4:5', 4 / 5], ['1:1', 'Square 1:1', 1]].concat(o.wide ? [['3:2', 'Wide 3:2', 3 / 2]] : []);
    var st = { frame: FR.some(function (f) { return f[0] === o.frame; }) ? o.frame : '4:5', zoom: 1, cx: 0.5, cy: 0.5 }, used = false, g = null;
    function ratio() { return FR.filter(function (f) { return f[0] === st.frame; })[0][2]; }
    function body() {
      return '<div class="seg" role="group" aria-label="Shape of the frame">' + FR.map(function (f) { return '<button type="button" class="seg-b' + (f[0] === st.frame ? ' is-on' : '') + '" data-act="crop-frame" data-id="' + f[0] + '" aria-pressed="' + (f[0] === st.frame) + '">' + f[1] + '</button>'; }).join('') + '</div>' +
        '<div class="crop-stage"><div class="crop-frame" id="crop-frame" tabindex="0" role="img" aria-label="Photo inside the frame. Drag it, or use the arrow keys, to position it." style="--ar:' + ratio() + '"><img id="crop-img" alt="" draggable="false" src="' + esc(img.src) + '"></div></div>' +
        '<div class="f"><label for="crop-zoom">Zoom</label><input type="range" id="crop-zoom" min="1" max="3" step="0.01" value="' + st.zoom + '" data-on="crop-zoom"></div>' +
        '<p class="hint">Drag the photo to position it. It is saved as a small JPEG in this browser.</p><p class="err" id="crop-err" role="alert" hidden></p>';
    }
    var h = openDlg({ title: 'Crop the photo', name: 'crop', body: body(), foot: '<button type="button" class="btn" data-act="dlg-close">Cancel</button><button type="button" class="btn btn-go" data-act="crop-use">Use this photo</button>', onClose: function () { window.removeEventListener('resize', lay); if (!used && o.onCancel) o.onCancel(); } });
    function lay() {
      var fr = $('#crop-frame', h.el), im = $('#crop-img', h.el); if (!fr) return;
      var fw = fr.clientWidth, fh = fr.clientHeight; if (!fw || !fh) return;
      var sc = Math.max(fw / img.naturalWidth, fh / img.naturalHeight) * st.zoom, dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
      var ox = Math.min(0, Math.max(fw - dw, fw / 2 - st.cx * dw)), oy = Math.min(0, Math.max(fh - dh, fh / 2 - st.cy * dh));
      st.cx = (fw / 2 - ox) / dw; st.cy = (fh / 2 - oy) / dh;
      im.style.width = dw + 'px'; im.style.height = dh + 'px'; im.style.transform = 'translate(' + ox + 'px,' + oy + 'px)';
      g = { fw: fw, fh: fh, sc: sc, ox: ox, oy: oy, dw: dw, dh: dh };
    }
    function move(dx, dy) { if (!g) return; st.cx -= dx / g.dw; st.cy -= dy / g.dh; lay(); }
    function wire() {
      var fr = $('#crop-frame', h.el), last = null;
      fr.addEventListener('pointerdown', function (e) { last = [e.clientX, e.clientY]; try { fr.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); fr.focus({ preventScroll: true }); });
      fr.addEventListener('pointermove', function (e) { if (!last) return; move(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; });
      ['pointerup', 'pointercancel'].forEach(function (n) { fr.addEventListener(n, function () { last = null; }); });
      fr.addEventListener('keydown', function (e) { var k = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key]; if (k) { e.preventDefault(); move(k[0], k[1]); } });
      lay(); requestAnimationFrame(lay);
    }
    h.acts['crop-zoom'] = function (el) { st.zoom = +el.value || 1; lay(); };
    h.acts['crop-frame'] = function (el) { st.frame = el.getAttribute('data-id'); h.set(body()); wire(); };
    h.acts['crop-use'] = function () {
      lay(); if (!g) return;
      var r = ratio(), W = r >= 1 ? 900 : Math.round(900 * r), H = r >= 1 ? Math.round(900 / r) : 900;
      var sw = g.fw / g.sc, sh = g.fh / g.sc;
      if (sw < W) { W = Math.max(40, Math.round(sw)); H = Math.max(40, Math.round(sh)); }
      var c = doc.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      x.drawImage(img, -g.ox / g.sc, -g.oy / g.sc, sw, sh, 0, 0, W, H);
      var url = c.toDataURL('image/jpeg', 0.8);
      if (url.length > 420000) url = c.toDataURL('image/jpeg', 0.68);
      var ref = MB.mediaPut(url);
      if (!ref) { var er = $('#crop-err', h.el); er.textContent = MB.error() || 'The photo could not be saved in this browser.'; er.hidden = false; return; }
      used = true; h.close(); o.onDone(ref);
    };
    window.addEventListener('resize', lay);
    wire();
    return h;
  }

  /* a list of dishes to choose one from. o: { title, menu (id, optional), onPick(id), hint } */
  function pickItem(o) {
    var items = []; MB.eachItem(MB.draft(), function (it, m, s) { if (!o.menu || m.id === o.menu) items.push({ it: it, m: m, s: s }); });
    function list(q) {
      q = (q || '').trim().toLowerCase();
      var hit = items.filter(function (x) { return !q || (x.it.n + ' ' + x.s.name + ' ' + x.m.name).toLowerCase().indexOf(q) >= 0; });
      return hit.length ? hit.slice(0, 60).map(function (x) {
        return '<li><button type="button" class="pick" data-act="pick-it" data-id="' + esc(x.it.id) + '">' + thumb(x.it.photo, 'th', '') + '<span class="pick-b"><strong>' + esc(x.it.n) + '</strong><span>' + esc((o.menu ? '' : x.m.name + ' · ') + x.s.name) + (MB.priceLabel(x.it) ? ' · ' + esc(MB.priceLabel(x.it)) : '') + '</span></span></button></li>';
      }).join('') + (hit.length > 60 ? '<li class="hint">Type a few letters to narrow it down.</li>' : '') : '<li class="empty">No dish matches that.</li>';
    }
    var h = openDlg({ title: o.title, name: 'pick', body: (o.hint ? '<p class="hint">' + esc(o.hint) + '</p>' : '') + '<div class="f"><label for="pick-q">Find a dish</label><input type="search" id="pick-q" data-on="pick-q" autocomplete="off"></div><ul class="picks" id="pick-list">' + list('') + '</ul>', foot: '<button type="button" class="btn" data-act="dlg-close">Cancel</button>' });
    h.acts['pick-q'] = function (el) { $('#pick-list', h.el).innerHTML = list(el.value); };
    h.acts['pick-it'] = function (el) { var id = el.getAttribute('data-id'); h.close(); o.onPick(id); };
    return h;
  }

  /* ================= what changed: draft against live ================= */
  var HOME_L = { heroLine1: 'Headline, first line', heroLine2: 'Headline, second line', heroSub: 'Words under the headline', heroPhoto: 'Hero photo', stayPhoto: 'Dine in photo', goPhoto: 'To go photo', brunchPhoto: 'Brunch photo', cocktailPhoto: 'Cocktails photo', storyPhoto: 'Story photo', promoOn: 'Promotion block', promoTitle: 'Promotion title', promoText: 'Promotion words', promoLink: 'Promotion link' };
  var BIZ_L = { phone: 'Phone', email: 'Email', payment: 'Payment line', pickup: 'Pickup instructions', checkNote: 'Note on the check' };
  var SP_L = { on: 'Brunch special', title: 'Name', desc: 'Description', price: 'Price', tag: 'Small label', photo: 'Photo', start: 'First day', end: 'Last day' };
  var AN_L = { on: 'Announcement banner', text: 'Banner words', link: 'Banner link' };
  function modLabel(g) { return quote(g.name) + ' (' + (g.opts || []).slice(0, 2).map(function (o) { return o[0]; }).join(', ') + ((g.opts || []).length > 2 ? '…' : '') + ')'; }
  function diffDocs(a, b) {
    var out = [];
    function add(area, text) { out.push({ area: area, text: text }); }
    function fields(area, L, x, y) {
      x = x || {}; y = y || {};
      Object.keys(L).forEach(function (k) {
        var o = x[k], n = y[k]; if (same(o, n)) return;
        if (/photo$/i.test(k)) add(area, L[k] + ' changed');
        else if (typeof n === 'boolean' || typeof o === 'boolean') add(area, L[k] + (n ? ' turned on' : ' turned off'));
        else if (k === 'price') add(area, L[k] + ' ' + (money(o) || 'none') + ' → ' + (money(n) || 'none'));
        else if (k === 'start' || k === 'end') add(area, L[k] + ': ' + (n ? MB.longDate(n) : 'cleared'));
        else add(area, L[k] + ': ' + (n === '' || n == null ? 'cleared' : quote(clip(n, 70))));
      });
    }
    var ai = {}, bi = {};
    MB.eachItem(a, function (it, m, s) { ai[it.id] = { it: it, s: s }; });
    MB.eachItem(b, function (it, m, s) { bi[it.id] = { it: it, s: s }; });
    b.menus.forEach(function (m) {
      var area = m.name + ' menu', lm = MB.menu(a, m.id) || { sections: [] }, ls = {}, ds = {};
      lm.sections.forEach(function (s) { ls[s.id] = s; }); m.sections.forEach(function (s) { ds[s.id] = s; });
      m.sections.forEach(function (s) {
        var o = ls[s.id];
        if (!o) { add(area, 'New category ' + quote(s.name)); return; }
        if (o.name !== s.name) add(area, 'Category ' + quote(o.name) + ' renamed ' + quote(s.name));
        if ((o.note || '') !== (s.note || '')) add(area, 'Note on ' + quote(s.name) + (s.note ? ' edited' : ' removed'));
      });
      lm.sections.forEach(function (s) { if (!ds[s.id]) add(area, 'Category ' + quote(s.name) + ' removed'); });
      if (lm.sections.filter(function (s) { return ds[s.id]; }).map(function (s) { return s.id; }).join() !== m.sections.filter(function (s) { return ls[s.id]; }).map(function (s) { return s.id; }).join()) add(area, 'Categories reordered');
      m.sections.forEach(function (s) {
        s.items.forEach(function (it) {
          var o = ai[it.id];
          if (!o) { add(area, 'New item: ' + it.n + (MB.priceLabel(it) ? ', ' + MB.priceLabel(it) : '')); return; }
          var c = [], x = o.it;
          if (x.n !== it.n) c.push('renamed from ' + quote(x.n));
          if (MB.priceLabel(x) !== MB.priceLabel(it)) c.push('price ' + (MB.priceLabel(x) || 'none') + ' → ' + (MB.priceLabel(it) || 'none'));
          else if (!same(x.v, it.v)) c.push('sizes edited');
          if ((x.d || '') !== (it.d || '')) c.push('description edited');
          if (!same(x.diet || [], it.diet || [])) c.push('dietary labels: ' + ((it.diet || []).join(', ') || 'none'));
          if ((x.photo || '') !== (it.photo || '')) c.push(it.photo ? 'photo changed' : 'photo removed');
          if (!same(x.m || [], it.m || [])) c.push('options changed');
          if (!!x.heart !== !!it.heart) c.push(it.heart ? 'marked as a favorite' : 'no longer marked as a favorite');
          if (!!x.sold !== !!it.sold) c.push(it.sold ? 'sold out' : 'available again');
          if (!!x.to !== !!it.to) c.push(it.to ? 'can be ordered for pickup' : 'no longer offered for pickup');
          if (o.s.id !== s.id) c.push('moved to ' + quote(s.name));
          if (c.length) add(area, it.n + ' ' + c.join(', '));
        });
        var o = ls[s.id];
        if (o && o.items.filter(function (i) { return bi[i.id] && bi[i.id].s.id === s.id; }).map(function (i) { return i.id; }).join() !== s.items.filter(function (i) { return ai[i.id] && ai[i.id].s.id === s.id; }).map(function (i) { return i.id; }).join()) add(area, 'Items reordered in ' + quote(s.name));
      });
      lm.sections.forEach(function (s) { s.items.forEach(function (it) { if (!bi[it.id]) add(area, 'Removed: ' + it.n); }); });
    });
    Object.keys(b.mods || {}).forEach(function (k) { var o = (a.mods || {})[k], n = b.mods[k]; if (!o) add('Options and add-ons', 'New group ' + modLabel(n)); else if (!same(o, n)) add('Options and add-ons', 'Group ' + modLabel(n) + ' edited'); });
    Object.keys(a.mods || {}).forEach(function (k) { if (!(b.mods || {})[k]) add('Options and add-ons', 'Group ' + modLabel(a.mods[k]) + ' removed'); });
    function names(ids) { return (ids || []).map(function (id) { var f = MB.find(b, id); return f ? f.item.n : null; }).filter(Boolean).join(', ') || 'none'; }
    if (!same(a.featured, b.featured)) add('Homepage', 'Favorites on the homepage: ' + names(b.featured));
    if (a.dishOfDay !== b.dishOfDay) add('Homepage', 'Today’s featured dish: ' + names([b.dishOfDay]));
    fields('Brunch special', SP_L, a.special, b.special);
    var ha = a.hours, hb = b.hours;
    MB.DOW.forEach(function (day, i) { if (!same(ha.week[i], hb.week[i])) add('Hours', day + ': ' + perText(ha.week[i]) + ' → ' + perText(hb.week[i])); });
    if (!same(ha.service, hb.service)) add('Hours', 'Menu service times edited');
    var sa = {}, sb = {};
    (ha.special || []).forEach(function (x) { sa[x.id] = x; }); (hb.special || []).forEach(function (x) { sb[x.id] = x; });
    function spText(x) { return MB.shortDate(x.date) + (x.name ? ', ' + x.name : '') + ': ' + (x.closed ? 'closed' : perText(x.periods)); }
    (hb.special || []).forEach(function (x) { if (!sa[x.id]) add('Hours', 'New special day, ' + spText(x)); else if (!same(sa[x.id], x)) add('Hours', 'Special day edited, ' + spText(x)); });
    (ha.special || []).forEach(function (x) { if (!sb[x.id]) add('Hours', 'Special day removed, ' + spText(x)); });
    var ca = {}, cb = {};
    (ha.closures || []).forEach(function (x) { ca[x.id] = x; }); (hb.closures || []).forEach(function (x) { cb[x.id] = x; });
    function clText(x) { return MB.shortDate(x.from) + (x.to && x.to !== x.from ? ' to ' + MB.shortDate(x.to) : '') + (x.reason ? ', ' + x.reason : ''); }
    (hb.closures || []).forEach(function (x) { if (!ca[x.id]) add('Hours', 'New temporary closure, ' + clText(x)); else if (!same(ca[x.id], x)) add('Hours', 'Temporary closure edited, ' + clText(x)); });
    (ha.closures || []).forEach(function (x) { if (!cb[x.id]) add('Hours', 'Temporary closure removed, ' + clText(x)); });
    if (!same(ha.notice, hb.notice)) add('Hours', 'Weather notice edited');
    fields('Website', AN_L, a.announce, b.announce);
    fields('Website', HOME_L, a.home, b.home);
    fields('Website', BIZ_L, a.biz, b.biz);
    if (!same(a.biz.addr, b.biz.addr)) add('Website', 'Address: ' + quote((b.biz.addr || []).filter(Boolean).join(', ')));
    ['instagram', 'facebook', 'tiktok'].forEach(function (k) { var o = (a.biz.social || {})[k] || '', n = (b.biz.social || {})[k] || ''; if (o !== n) add('Website', k.charAt(0).toUpperCase() + k.slice(1) + ' link ' + (n ? 'changed' : 'removed')); });
    if (!out.length && !same(strip(a), strip(b))) add('Other', 'Small edits');
    return out;
  }
  function strip(d) { var c = MB.clone(d); delete c.publishedAt; return c; }
  function changesHtml(list) {
    if (!list.length) return '<p class="empty">Nothing is waiting. The website matches your draft.</p>';
    var areas = [], by = {};
    list.forEach(function (c) { if (!by[c.area]) { by[c.area] = []; areas.push(c.area); } by[c.area].push(c.text); });
    return areas.map(function (a) { return '<div class="chg"><h3 class="h3">' + esc(plural(by[a].length, 'change') + ' in ' + a) + '</h3><ul>' + by[a].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>'; }).join('');
  }

  /* ================= chrome: rail, tabs, publish bar, clock ================= */
  function navLink(v, cls, counts) {
    var on = S.view === v.id, n = counts[v.id] || 0;
    return '<a class="' + cls + (on ? ' is-on' : '') + '" href="#' + v.id + '"' + (on ? ' aria-current="page"' : '') + '>' + ico(v.icon) + '<span>' + v.label + '</span>' + (n ? '<b class="count"><span class="vh-only">, </span>' + n + '<span class="vh-only"> new</span></b>' : '') + '</a>';
  }
  function chrome() {
    var ops = MB.ops(), counts = { orders: ops.orders.filter(function (o) { return o.status === 'new'; }).length, catering: ops.inquiries.filter(function (q) { return q.status === 'new'; }).length };
    var sig = S.view + '|' + counts.orders + '|' + counts.catering;
    if (sig !== chrome.sig) {
      chrome.sig = sig;
      $('#nav').innerHTML = VIEWS.map(function (v) { return navLink(v, 'nav-a', counts); }).join('');
      var inMore = TABS.indexOf(S.view) < 0;
      $('#tabs').innerHTML = VIEWS.filter(function (v) { return TABS.indexOf(v.id) >= 0; }).map(function (v) { return navLink(v, 'tab', counts); }).join('') +
        '<button type="button" class="tab' + (inMore ? ' is-on' : '') + '" data-act="more" aria-haspopup="dialog">' + ico('more') + '<span>More</span>' + (counts.catering ? '<b class="count"><span class="vh-only">, </span>' + counts.catering + '<span class="vh-only"> new</span></b>' : '') + '</button>';
    }
    var dirty = MB.dirty(), bar = $('#pubbar');
    if (dirty) { var n = diffDocs(MB.live(), MB.draft()).length; $('#pub-n').textContent = n ? ' (' + n + ')' : ''; }
    if (bar.hidden !== !dirty) { if (!dirty && bar.contains(doc.activeElement)) $('#view').focus({ preventScroll: true }); bar.hidden = !dirty; }
    clock();
  }
  function clock() { var t = nowLabel(); $$('[data-clock]').forEach(function (el) { if (el.textContent !== t) el.textContent = t; }); }

  A.more = function () {
    var ops = MB.ops(), n = ops.inquiries.filter(function (q) { return q.status === 'new'; }).length;
    openDlg({
      title: 'More', name: 'more', cls: 'dlg-sheet',
      body: '<ul class="more">' + VIEWS.filter(function (v) { return TABS.indexOf(v.id) < 0; }).map(function (v) { return '<li><a class="more-a' + (S.view === v.id ? ' is-on' : '') + '" href="#' + v.id + '" data-act="more-go">' + ico(v.icon) + '<span>' + v.label + (v.id === 'catering' && n ? ' (' + n + ' new)' : '') + '</span></a></li>'; }).join('') +
        '<li><a class="more-a" href="index.html" target="_blank" rel="noopener">' + ico('ext') + '<span>View site</span></a></li>' +
        '<li><button type="button" class="more-a" data-act="reset">' + ico('trash') + '<span>Reset demo</span></button></li></ul>', foot: ''
    });
  };
  A['more-go'] = function () { closeNamed('more'); };

  /* ---- routing ---- */
  function route(e) {
    var p = location.hash.replace(/^#\/?/, '').split('/'), v = p[0] || 'home';
    if (!VIEWS.some(function (x) { return x.id === v; })) v = 'home';
    var changed = v !== S.view; S.view = v;
    if (v === 'menu' && p[1] && MB.menu(MB.draft(), p[1])) S.menu = p[1];
    if (v === 'catering') S.inq = p[1] ? decodeURIComponent(p[1]) : '';
    closeNamed('more');
    render(true); chrome();
    if (changed) { window.scrollTo(0, 0); if (e) $('#view').focus({ preventScroll: true }); }
  }
  function render(fresh) {
    var root = $('#view'), had = root.contains(doc.activeElement), key = had ? fkey(doc.activeElement) : null;
    S.stale = false;
    V[S.view](root, !!fresh);
    if (MOUNT[S.view]) MOUNT[S.view](root, !!fresh);
    clock();
    if (key && !fresh) { var el = $(key, root); if (el) el.focus({ preventScroll: true }); else if (had) root.focus({ preventScroll: true }); }
    var v = VIEWS.filter(function (x) { return x.id === S.view; })[0];
    doc.title = v.label + ' · Island Desk · Mi & B’s';
  }
  /* re-render after a store change, unless someone is typing in the page */
  function softRender() {
    var a = doc.activeElement;
    if (a && $('#view').contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'checkbox' && a.type !== 'radio') { S.stale = true; return; }
    render();
  }
  doc.addEventListener('focusout', function () { if (S.stale) setTimeout(function () { if (S.stale && !quiet) softRender(); }, 400); });

  /* ---- publish, discard, reset, preview ---- */
  function publishNow() {
    flushBinds();
    if (!saved(MB.publish())) return false;
    toast('Published', { link: { href: 'index.html', text: 'View the live site' } });
    return true;
  }
  A.publish = function () { publishNow(); };
  A.discard = function () {
    confirmDlg({ title: 'Discard unpublished changes?', body: 'Your draft goes back to what is on the website now. Sold out marks and notices you posted stay as they are.', yes: 'Discard changes', danger: true }).then(function (yes) { if (!yes) return; S.spDone = null; MB.discard(); toast('Discarded'); });
  };
  A.reset = function () {
    confirmDlg({ title: 'Reset the demo?', body: 'This clears every change, upload, demo order and inquiry in this browser and puts the sample content back.', yes: 'Reset demo', danger: true }).then(function (yes) {
      if (!yes) return; closeAllDlgs(); S.known = null; S.fresh = {}; S.spDone = null; S.inq = ''; S.memo = {}; S.test = null;
      MB.reset(); noteOrders(true); render(true); chrome(); toast('Demo reset');
    });
  };
  A.changes = function () {
    var h = openDlg({ title: 'What changed', name: 'changes', body: '<p class="hint">Your draft compared with what is on the website now.</p>' + changesHtml(diffDocs(MB.live(), MB.draft())), foot: '<button type="button" class="btn" data-act="dlg-close">Close</button><button type="button" class="btn btn-go" data-act="chg-publish">Publish</button>' });
    h.acts['chg-publish'] = function () { h.close(); publishNow(); };
  };
  var PAGES = [['index.html', 'Homepage'], ['index.html#brunch', 'Homepage, brunch section'], ['brunch/', 'Brunch page'], ['menus/', 'All menus'], ['menus/breakfast/', 'Breakfast menu'], ['menus/brunch/', 'Brunch menu'], ['menus/lunch/', 'Lunch menu'], ['menus/dinner/', 'Dinner menu'], ['menus/drinks/', 'Drinks menu'], ['menus/catering/', 'Catering menu'], ['takeaway/', 'Order for pickup'], ['catering/', 'Catering'], ['visit/', 'Visit and hours'], ['story/', 'Our story'], ['contact/', 'Contact']];
  /* the public pages draw themselves with JavaScript, so the browser's own jump to #brunch can land early; line the frame up once it has drawn */
  function alignFrame(f, prefer) {
    var n = 0, waits = [120, 300, 650, 1200, 2000];
    (function go() {
      var hash = (f.getAttribute('src') || '').split('#')[1];
      if (hash && f.isConnected) {
        try {
          var d = f.contentDocument, w = f.contentWindow, el = d && ((prefer && d.querySelector(prefer)) || d.getElementById(hash));
          if (el) w.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + w.scrollY - 84), behavior: 'instant' });
        } catch (e) {}
      }
      if (n < waits.length && f.isConnected) setTimeout(go, waits[n++]);
    })();
  }
  function previewUrl(page) { var p = page.split('#'); return p[0] + '?preview=1' + (p[1] ? '#' + p[1] : ''); }
  function previewDlg(page) {
    var h = openDlg({
      title: 'Preview on a phone', name: 'preview', cls: 'dlg-phone',
      body: '<div class="f"><label for="pv-page">Page</label><select id="pv-page" data-change="pv-page">' + PAGES.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === page ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="phone"><iframe id="pv-frame" title="Draft preview of the website" src="' + esc(previewUrl(page)) + '"></iframe></div><p class="hint">This is your draft. Visitors do not see it until you publish.</p>',
      foot: '<a class="btn" id="pv-open" href="' + esc(previewUrl(page)) + '" target="_blank" rel="noopener">Open in a new tab</a><button type="button" class="btn btn-go" data-act="dlg-close">Done</button>'
    });
    $('#pv-frame', h.el).addEventListener('load', function () { alignFrame(this); });
    h.acts['pv-page'] = function (el) { var u = previewUrl(el.value); $('#pv-frame', h.el).src = u; $('#pv-open', h.el).href = u; };
    return h;
  }
  A.preview = function () {
    var page = { menu: 'menus/' + S.menu + '/', specials: 'index.html#brunch', hours: 'visit/', catering: 'catering/' }[S.view] || 'index.html';
    previewDlg(page);
  };

  /* ================= Home ================= */
  function byPickup(a, b) { return new Date(a.pickupAt) - new Date(b.pickupAt); }
  var STAGE_WORD = { 'new': 'New', preparing: 'Preparing', ready: 'Ready', done: 'Completed' };
  function specialLine(d, live) {
    var s = d.special || {}, st = MB.specialState(d);
    var rest = {
      off: 'The special is hidden on the website.',
      live: 'On the website' + (s.end ? ' through ' + MB.longDate(s.end) + '.' : ' until you turn it off.'),
      scheduled: 'It appears on ' + (s.start ? MB.longDate(s.start) : 'its first day') + (s.end ? ' and runs through ' + MB.longDate(s.end) : '') + '.',
      expired: 'Its last day was ' + (s.end ? MB.longDate(s.end) : 'in the past') + ', so it dropped off the website automatically.'
    }[st];
    return { state: st, word: { off: 'Off', live: 'Live', scheduled: 'Scheduled', expired: 'Expired' }[st], rest: rest, unpublished: !same(d.special, live.special) };
  }
  V.home = function (root) {
    var live = MB.live(), d = MB.draft(), n = MB.nas(), st = MB.status(live), dp = MB.dayPeriods(live, n.ymd), serving = MB.servingOn(live, n.ymd), ops = MB.ops();
    var pending = ops.orders.filter(function (o) { return o.status === 'new' || o.status === 'preparing'; }).sort(byPickup);
    var inq = ops.inquiries.filter(function (x) { return x.status === 'new'; });
    var dish = MB.find(live, live.dishOfDay), sp = d.special || {}, sl = specialLine(d, live), notice = live.hours.notice || {};
    var sold = []; MB.eachItem(live, function (it, m) { if (it.sold) sold.push({ it: it, m: m }); });
    var hello = n.h < 5 ? 'Good evening' : n.h < 12 ? 'Good morning' : n.h < 17 ? 'Good afternoon' : 'Good evening';
    root.innerHTML =
      '<div class="vh"><p class="hand">' + hello + ', Mi &amp; B’s</p><h1 class="h1">' + esc(MB.longDate(n.ymd)) + '</h1></div>' +
      '<div class="home"><div class="home-a">' +
      '<section class="now ' + (st.open ? 'is-open' : 'is-closed') + '" aria-labelledby="hm-now"><h2 class="vh-only" id="hm-now">Right now</h2>' +
        '<p class="now-big">' + esc(st.label) + '</p><p class="now-sub">' + esc(st.sub) + (st.name ? ' · ' + esc(st.name) : '') + '</p>' +
        '<p class="now-note">It is <strong data-clock></strong> in Nassau. This is what the website is telling visitors.</p>' +
        (notice.on && notice.text ? '<p class="flag">' + ico('cloud') + '<span><strong>Notice showing on the website:</strong> ' + esc(notice.text) + '</span></p>' : '') +
        '<h3 class="h3">Today’s service</h3>' +
        (dp.closed ? '<p>Closed today' + (dp.name ? ' (' + esc(dp.name) + ')' : '') + '.</p>' :
          '<p>Open ' + esc(perText(dp.periods)) + (dp.name ? ' (' + esc(dp.name) + ')' : '') + '</p><ul class="svc">' + serving.map(function (s) { var m = MB.menu(live, s.menu); return '<li' + (s.now ? ' class="is-now"' : '') + '><span>' + esc(m ? m.name : s.menu) + '</span><span>' + esc(MB.range12(s.from, s.to)) + (s.now ? ' <em>on now</em>' : '') + '</span></li>'; }).join('') + '</ul>') +
        '<p><a class="lnk" href="#hours">Edit hours</a></p>' +
      '</section>' +
      '<section class="sec home-orders" aria-labelledby="hm-ord"><h2 class="h2" id="hm-ord">' + (pending.length ? plural(pending.length, 'pickup order') + ' waiting' : 'No pickup orders waiting') + ' <span class="demo-tag">Demo</span></h2>' +
        (pending.length ? '<ul class="rows">' + pending.map(function (o) { return '<li><a class="rowlink" href="#orders"><span class="row-main"><strong>' + esc(o.id) + '</strong> ' + esc(o.name) + '</span><span class="row-side"><span class="dot dot-' + o.status + '"></span>' + STAGE_WORD[o.status] + ' · ' + esc((dayOf(o.pickupAt) ? dayOf(o.pickupAt) + ' ' : '') + tOf(o.pickupAt)) + ' <span data-rel="' + esc(o.pickupAt) + '">(' + rel(o.pickupAt) + ')</span></span></a></li>'; }).join('') + '</ul>' : '<p class="muted">New orders from the takeaway page land here and on the order board.</p>') +
        '<p><a class="btn" href="#orders">' + ico('ticket') + 'Open the order board</a></p></section>' +
      '<section class="sec home-sold" aria-labelledby="hm-sold"><h2 class="h2" id="hm-sold">Sold out right now</h2>' +
        (sold.length ? '<ul class="rows">' + sold.map(function (x) { return '<li class="rowflex"><span class="row-main"><strong>' + esc(x.it.n) + '</strong> <span class="muted">' + esc(x.m.name) + '</span></span><button type="button" class="btn btn-sm" data-act="item-sold" data-id="' + esc(x.it.id) + '">Mark available</button></li>'; }).join('') + '</ul>' : '<p class="muted">Everything is available.</p>') +
        '</section>' +
      '</div><div class="home-b">' +
      '<section class="quick" aria-labelledby="hm-quick"><h2 class="h2" id="hm-quick">Quick actions</h2><div class="quick-g">' +
        '<button type="button" class="btn" data-act="qa-sold">' + ico('stop') + 'Mark a dish sold out</button>' +
        '<button type="button" class="btn" data-act="qa-announce">' + ico('horn') + 'Post an announcement</button>' +
        '<button type="button" class="btn" data-act="qa-weather">' + ico('cloud') + 'Post a weather notice</button>' +
        '<a class="btn" href="#specials">' + ico('sun') + 'Edit the brunch special</a>' +
      '</div></section>' +
      '<section class="sec home-dish" aria-labelledby="hm-dish"><h2 class="h2" id="hm-dish">Today’s featured dish</h2>' +
        (dish ? '<div class="dish">' + thumb(dish.item.photo, 'th th-lg', '') + '<div><p class="dish-n">' + esc(dish.item.n) + (dish.item.sold ? ' <span class="stamp">Sold out</span>' : '') + '</p><p class="muted">' + esc(dish.menu.name) + (MB.priceLabel(dish.item) ? ' · ' + esc(MB.priceLabel(dish.item)) : '') + '</p></div></div>' : '<p class="muted">No dish is featured today.</p>') +
        '<p><button type="button" class="btn" data-act="dish-change">Change today’s dish</button></p></section>' +
      '<section class="sec home-special" aria-labelledby="hm-sp"><h2 class="h2" id="hm-sp">Weekend brunch special</h2>' +
        '<div class="spcard">' + (MB.photo(sp.photo, '', true) ? '<img class="arch" src="' + esc(MB.photo(sp.photo, '', true)) + '" alt="" loading="lazy">' : '<span class="arch th-none" aria-hidden="true">' + ico('photo') + '</span>') +
        '<div><p class="spcard-tag">' + esc(sp.tag || '') + '</p><p class="spcard-n">' + esc(sp.title || 'No special yet') + (sp.price != null && sp.price !== '' ? ' <span class="spcard-p">' + esc(money(sp.price)) + '</span>' : '') + '</p><p class="state state-' + sl.state + '"><strong>' + sl.word + '.</strong> ' + esc(sl.rest) + (sl.unpublished ? ' Your edits are not published yet.' : '') + '</p></div></div>' +
        '<p><a class="btn" href="#specials">Edit the brunch special</a></p></section>' +
      '<section class="sec home-inq" aria-labelledby="hm-inq"><h2 class="h2" id="hm-inq">' + (inq.length ? plural(inq.length, 'new catering inquiry', 'new catering inquiries') : 'No new catering inquiries') + ' <span class="demo-tag">Demo</span></h2>' +
        (inq.length ? '<ul class="rows">' + inq.map(function (x) { return '<li><a class="rowlink" href="#catering/' + encodeURIComponent(x.id) + '"><span class="row-main"><strong>' + esc(x.name) + '</strong></span><span class="row-side">' + esc(x.occasion || 'Event') + ' · ' + esc(plural(+x.guests || 0, 'guest')) + ' · ' + esc(x.date ? MB.shortDate(x.date) : 'no date') + '</span></a></li>'; }).join('') + '</ul>' : '') +
        '<p><a class="lnk" href="#catering">All catering inquiries</a></p></section>' +
      '</div></div>';
  };

  /* instant, like 86'ing a dish at the pass: draft and live change together */
  function setSold(id, sold) {
    var f = MB.find(MB.draft(), id) || MB.find(MB.live(), id); if (!f) return;
    saved(MB.updateLive(function (d) { var x = MB.find(d, id); if (!x) return; if (sold) x.item.sold = true; else delete x.item.sold; }));
    toast(f.item.n + (sold ? ' marked sold out' : ' marked available'));
  }
  A['item-sold'] = function (el) { var id = el.getAttribute('data-id'), f = MB.find(MB.draft(), id) || MB.find(MB.live(), id); if (f) setSold(id, !f.item.sold); };
  A['qa-sold'] = function () {
    var items = []; MB.eachItem(MB.draft(), function (it, m, s) { items.push({ it: it, m: m, s: s }); });
    var on = MB.todaysMenu(MB.live()).menu, qv = '';
    function list() {
      var q = qv.trim().toLowerCase();
      var hit = items.filter(function (x) { return q ? (x.it.n + ' ' + x.m.name).toLowerCase().indexOf(q) >= 0 : (x.it.sold || x.m.id === on); });
      hit.sort(function (a, b) { return (b.it.sold ? 1 : 0) - (a.it.sold ? 1 : 0); });
      return hit.length ? hit.slice(0, 80).map(function (x) { return '<li class="rowflex' + (x.it.sold ? ' is-sold' : '') + '"><span class="row-main"><strong>' + esc(x.it.n) + '</strong> <span class="muted">' + esc(x.m.name) + '</span>' + (x.it.sold ? ' <span class="stamp">Sold out</span>' : '') + '</span><button type="button" class="btn btn-sm' + (x.it.sold ? '' : ' btn-hot') + '" data-act="so-toggle" data-id="' + esc(x.it.id) + '">' + (x.it.sold ? 'Mark available' : 'Mark sold out') + '</button></li>'; }).join('') : '<li class="empty">No dish matches that.</li>';
    }
    var m = MB.menu(MB.draft(), on);
    var h = openDlg({ title: 'Mark a dish sold out', name: 'sold', body: '<p class="hint">This changes the website straight away. No publish step.</p><div class="f"><label for="so-q">Find a dish on any menu</label><input type="search" id="so-q" data-on="so-q" autocomplete="off" placeholder="' + esc(m ? 'Showing the ' + m.name.toLowerCase() + ' menu' : '') + '"></div><ul class="rows" id="so-list">' + list() + '</ul>', foot: '<button type="button" class="btn btn-go" data-act="dlg-close">Done</button>' });
    h.acts['so-q'] = function (el) { qv = el.value; $('#so-list', h.el).innerHTML = list(); };
    h.acts['so-toggle'] = function (el) {
      var id = el.getAttribute('data-id'), x = items.filter(function (i) { return i.it.id === id; })[0]; if (!x) return;
      setSold(id, !x.it.sold);
      items = []; MB.eachItem(MB.draft(), function (it, mm, s) { items.push({ it: it, m: mm, s: s }); });
      $('#so-list', h.el).innerHTML = list();
      var again = $('[data-act="so-toggle"][data-id="' + CSS.escape(id) + '"]', h.el); if (again) again.focus({ preventScroll: true });
    };
  };
  A['dish-change'] = function () {
    pickItem({ title: 'Choose today’s featured dish', hint: 'This changes the website straight away.', onPick: function (id) { saved(MB.updateLive(function (d) { d.dishOfDay = id; })); var f = MB.find(MB.live(), id) || MB.find(MB.draft(), id); toast('Today’s featured dish changed' + (f ? ' to ' + f.item.n : '')); } });
  };
  var LINKS = [['', 'No link'], ['brunch', 'Brunch page'], ['menus', 'Menus'], ['takeaway', 'Order for pickup'], ['catering', 'Catering'], ['visit', 'Visit and hours'], ['story', 'Our story'], ['contact', 'Contact']];
  function linkOptions(cur) { var known = LINKS.some(function (l) { return l[0] === (cur || ''); }); return LINKS.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === (cur || '') ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + (known ? '' : '<option value="' + esc(cur) + '" selected>' + esc(cur) + '</option>'); }
  A['qa-announce'] = function () {
    var a = MB.live().announce || {};
    var h = openDlg({
      title: 'Post an announcement', name: 'announce', focus: '#an-text',
      body: '<p class="hint">A one line banner across the top of every page. It goes on the website straight away.</p><p class="state state-' + (a.on ? 'live' : 'off') + '"><strong>' + (a.on ? 'Showing now.' : 'Not showing.') + '</strong></p>' +
        '<div class="f"><label for="an-text">Banner words</label><input type="text" id="an-text" maxlength="120" value="' + esc(a.text || '') + '"></div>' +
        '<div class="f"><label for="an-link">Tapping it opens</label><select id="an-link">' + linkOptions(a.link) + '</select></div><p class="err" id="an-err" role="alert" hidden></p>',
      foot: (a.on ? '<button type="button" class="btn" data-act="an-off">Take the banner down</button>' : '') + '<button type="button" class="btn btn-go" data-act="an-post">Post to the website now</button>'
    });
    h.acts['an-post'] = function () {
      var text = $('#an-text', h.el).value.trim(), link = $('#an-link', h.el).value;
      if (!text) { var e = $('#an-err', h.el); e.textContent = 'Write the banner words first.'; e.hidden = false; $('#an-text', h.el).focus(); return; }
      saved(MB.updateLive(function (d) { d.announce = d.announce || {}; d.announce.on = true; d.announce.text = text; d.announce.link = link; }));
      h.close(); toast('Posted', { link: { href: 'index.html', text: 'View the live site' } });
    };
    h.acts['an-off'] = function () { saved(MB.updateLive(function (d) { d.announce = d.announce || {}; d.announce.on = false; })); h.close(); toast('Banner taken down'); };
  };
  var NOTICE_KINDS = [['weather', 'Weather'], ['notice', 'General notice']];
  var NOTICE_LINES = ['We are closing early today because of the weather. Call us before you head over.', 'Closed today while the storm passes. Stay safe, and we will see you soon.', 'The veranda is closed for rain. Indoor tables and pickup are open as usual.'];
  function noticeDlg() {
    var n = MB.live().hours.notice || {};
    var h = openDlg({
      title: 'Weather notice', name: 'notice', focus: '#nt-text',
      body: '<p class="hint">A short notice shown with the hours on the website. It goes up straight away and stays until you take it down.</p><p class="state state-' + (n.on ? 'live' : 'off') + '"><strong>' + (n.on ? 'Showing now.' : 'Not showing.') + '</strong></p>' +
        '<div class="f"><label for="nt-kind">Kind of notice</label><select id="nt-kind">' + NOTICE_KINDS.map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === (n.kind || 'weather') ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="f"><label for="nt-text">Notice</label><textarea id="nt-text" rows="3" maxlength="200">' + esc(n.text || '') + '</textarea></div>' +
        '<p class="lab">Or start from one of these</p><ul class="lines">' + NOTICE_LINES.map(function (t, i) { return '<li><button type="button" class="linepick" data-act="nt-line" data-i="' + i + '">' + esc(t) + '</button></li>'; }).join('') + '</ul><p class="err" id="nt-err" role="alert" hidden></p>',
      foot: (n.on ? '<button type="button" class="btn" data-act="nt-off">Take the notice down</button>' : '') + '<button type="button" class="btn btn-go" data-act="nt-post">Post the notice now</button>'
    });
    h.acts['nt-line'] = function (el) { var t = $('#nt-text', h.el); t.value = NOTICE_LINES[+el.getAttribute('data-i')]; t.focus(); };
    h.acts['nt-post'] = function () {
      var text = $('#nt-text', h.el).value.trim(), kind = $('#nt-kind', h.el).value;
      if (!text) { var e = $('#nt-err', h.el); e.textContent = 'Write the notice first.'; e.hidden = false; $('#nt-text', h.el).focus(); return; }
      saved(MB.updateLive(function (d) { d.hours.notice = { on: true, kind: kind, text: text }; }));
      h.close(); toast('Notice posted', { link: { href: 'index.html', text: 'View the live site' } });
    };
    h.acts['nt-off'] = function () { saved(MB.updateLive(function (d) { var x = d.hours.notice || { kind: 'weather', text: '' }; d.hours.notice = { on: false, kind: x.kind || 'weather', text: x.text || '' }; })); h.close(); toast('Notice taken down'); };
  }
  A['qa-weather'] = noticeDlg;

  /* ================= Orders ================= */
  var STAGES = [
    { id: 'new', label: 'New orders', short: 'New', next: 'Start preparing', back: '' },
    { id: 'preparing', label: 'Preparing', short: 'Preparing', next: 'Mark ready', back: 'Back to new' },
    { id: 'ready', label: 'Ready for pickup', short: 'Ready', next: 'Mark collected', back: 'Back to preparing' },
    { id: 'done', label: 'Completed', short: 'Completed', next: '', back: 'Back to ready' }
  ];
  function stageIx(id) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return i; return 0; }
  function orderById(id) { return MB.ops().orders.filter(function (o) { return o.id === id; })[0] || null; }
  function pickupText(o) { var d = dayOf(o.pickupAt); return (d ? d + ' ' : '') + tOf(o.pickupAt); }
  function relHtml(o) {
    if (o.status === 'done') return '<span class="rel">' + (o.doneAt ? 'collected ' + esc(tOf(o.doneAt)) : 'collected') + '</span>';
    var late = new Date(o.pickupAt).getTime() < MB.now().getTime() - 30000;
    return '<span class="rel' + (late ? ' is-late' : '') + '" data-rel="' + esc(o.pickupAt) + '" data-relplain="1">' + rel(o.pickupAt) + '</span>';
  }
  function orderCard(o) {
    var si = stageIx(o.status), st = STAGES[si], t = MB.totals(o.lines || []), id = esc(o.id);
    return '<article class="ord ord-' + o.status + (S.fresh[o.id] ? ' is-fresh' : '') + '" data-order="' + id + '" id="ord-' + id + '" tabindex="-1" draggable="true" aria-label="Order ' + id + ', ' + esc(st.label) + '">' +
      '<header class="ord-h"><h3 class="ord-id">' + id + '</h3><span class="demo-tag">Demo</span>' + (S.fresh[o.id] ? '<span class="stamp stamp-new">Just in</span>' : '') + '</header>' +
      '<p class="ord-name">' + esc(o.name || 'Guest') + (o.phone ? ' <span class="muted">' + esc(o.phone) + '</span>' : '') + '</p>' +
      '<p class="ord-time"><span class="ord-tl">Pickup</span> <strong>' + esc(pickupText(o)) + '</strong> ' + relHtml(o) + '</p>' +
      '<ul class="ord-lines">' + (o.lines || []).map(function (l) { return '<li><b>' + (+l.qty || 1) + ' ×</b> <span>' + esc(l.n) + ((l.opts || []).length ? '<small>' + esc(l.opts.join(' · ')) + '</small>' : '') + (l.note ? '<small class="ln-note">' + esc(l.note) + '</small>' : '') + '</span></li>'; }).join('') + '</ul>' +
      (o.note ? '<p class="ord-note"><strong>Customer note</strong> ' + esc(o.note) + '</p>' : '') +
      '<p class="ord-meta">' + esc(plural(t.count, 'item')) + ' · ' + esc(money2(t.total)) + ' with VAT · placed ' + esc(ago(o.placedAt)) + '</p>' +
      '<div class="ord-a">' +
        (st.next ? '<button type="button" class="btn btn-go ord-next" data-act="ord-next" data-id="' + id + '">' + st.next + '</button>' : '') +
        (st.back ? '<button type="button" class="btn btn-sm" data-act="ord-back" data-id="' + id + '">' + st.back + '</button>' : '') +
        (o.status !== 'done' ? '<button type="button" class="btn btn-sm" data-act="ord-time" data-id="' + id + '">' + ico('clock') + 'Change time</button>' : '') +
        '<button type="button" class="btn btn-sm" data-act="ord-print" data-id="' + id + '">' + ico('print') + 'Print ticket</button>' +
      '</div></article>';
  }
  V.orders = function (root) {
    var orders = MB.ops().orders, by = {};
    STAGES.forEach(function (s) { by[s.id] = orders.filter(function (o) { return o.status === s.id; }).sort(function (a, b) { return s.id === 'done' ? new Date(b.pickupAt) - new Date(a.pickupAt) : byPickup(a, b); }); });
    root.innerHTML =
      '<div class="vh"><h1 class="h1">Order board</h1><p class="lede">Pickup orders from the takeaway page. <strong>These are demo orders</strong> with sample names: nothing is charged and no kitchen printer or text message is connected. In production this board would connect to the restaurant’s point of sale.</p></div>' +
      '<div class="seg seg-4 board-switch" role="group" aria-label="Show a stage">' + STAGES.map(function (s) { return '<button type="button" class="seg-b' + (S.col === s.id ? ' is-on' : '') + '" data-act="ord-col" data-id="' + s.id + '" aria-pressed="' + (S.col === s.id) + '">' + s.short + ' <b>' + by[s.id].length + '</b></button>'; }).join('') + '</div>' +
      '<p class="vh-only" id="ord-live" aria-live="polite"></p>' +
      '<div class="board" data-col="' + S.col + '">' + STAGES.map(function (s) {
        return '<section class="col col-' + s.id + (S.col === s.id ? ' is-on' : '') + '" data-stage="' + s.id + '" aria-labelledby="col-' + s.id + '"><h2 class="col-h" id="col-' + s.id + '"><span class="dot dot-' + s.id + '"></span>' + s.label + ' <span class="col-n">' + by[s.id].length + '</span></h2>' +
          (by[s.id].length ? by[s.id].map(orderCard).join('') : '<p class="empty">' + (s.id === 'new' ? 'No new orders. They appear here the moment one is placed.' : 'Nothing here.') + '</p>') + '</section>';
      }).join('') + '</div>';
  };
  A['ord-col'] = function (el) { S.col = el.getAttribute('data-id'); render(); };
  function moveOrder(id, to, verb) {
    var o = orderById(id); if (!o || o.status === to) return;
    var patch = { status: to }; if (to === 'done') patch.doneAt = MB.now().toISOString();
    delete S.fresh[id];
    MB.setOrder(id, patch);
    toast(verb);
    var card = doc.getElementById('ord-' + id); if (card && card.offsetParent) card.focus({ preventScroll: true });
  }
  A['ord-next'] = function (el) {
    var id = el.getAttribute('data-id'), o = orderById(id); if (!o) return; var i = stageIx(o.status); if (i >= STAGES.length - 1) return;
    moveOrder(id, STAGES[i + 1].id, { preparing: 'Preparing ' + id, ready: id + ' marked ready', done: id + ' marked collected' }[STAGES[i + 1].id]);
  };
  A['ord-back'] = function (el) {
    var id = el.getAttribute('data-id'), o = orderById(id); if (!o) return; var i = stageIx(o.status); if (i <= 0) return;
    moveOrder(id, STAGES[i - 1].id, id + ' moved back to ' + STAGES[i - 1].short.toLowerCase());
  };
  function setPickup(id, date) {
    var o = orderById(id); if (!o) return;
    var iso = date.toISOString(), patch = { pickupAt: iso, pickupChanged: true };
    if (o.pickupLabel) patch.pickupLabel = (dayOf(iso) || 'Today') + ' at ' + tOf(iso);
    MB.setOrder(id, patch);
    toast('Pickup time changed to ' + tOf(iso));
  }
  A['ord-time'] = function (el) {
    var id = el.getAttribute('data-id');
    function body() {
      var o = orderById(id); if (!o) return '<p>That order is no longer on the board.</p>';
      return '<p class="tm-now">Estimated pickup <strong>' + esc(pickupText(o)) + '</strong> <span class="muted">(' + esc(rel(o.pickupAt)) + ', Nassau time)</span></p>' +
        '<p class="lab">Running behind? Add time</p><div class="g3"><button type="button" class="btn" data-act="tm-add" data-i="5">Add 5 min</button><button type="button" class="btn" data-act="tm-add" data-i="10">Add 10 min</button><button type="button" class="btn" data-act="tm-add" data-i="15">Add 15 min</button></div>' +
        '<div class="tm-set"><div class="f"><label for="tm-at">Or set an exact time</label><input type="time" id="tm-at" step="300" value="' + MB.nas(new Date(o.pickupAt)).hm + '"></div><button type="button" class="btn" data-act="tm-set">Set time</button></div>' +
        '<p class="hint">Demo only: in production the guest would get a text with the new time.</p>';
    }
    var h = openDlg({ title: 'Pickup time for ' + id.replace(/-/g, '\u2011'), name: 'time', body: body(), foot: '<button type="button" class="btn btn-go" data-act="dlg-close">Done</button>' });
    h.acts['tm-add'] = function (b) { var o = orderById(id); if (!o) return; setPickup(id, new Date(new Date(o.pickupAt).getTime() + (+b.getAttribute('data-i')) * 60000)); h.set(body()); };
    h.acts['tm-set'] = function () { var o = orderById(id), v = $('#tm-at', h.el).value; if (!o || !v) return; setPickup(id, MB.nasDate(MB.nas(new Date(o.pickupAt)).ymd, v)); h.set(body()); };
  };
  function setPrint(kind, html) { var p = $('#print'); p.className = 'print print-' + kind; p.innerHTML = html; }
  A['ord-print'] = function (el) {
    var o = orderById(el.getAttribute('data-id')); if (!o) return; var t = MB.totals(o.lines || []);
    setPrint('ticket', '<div class="p-ticket"><p class="p-brand">Mi &amp; B’s Deli &amp; Bistro</p><p class="p-c">Pickup order · demo</p><p class="p-rule"></p>' +
      '<p class="p-id">' + esc(o.id) + '</p><p class="p-name">' + esc(o.name || 'Guest') + (o.phone ? '<br>' + esc(o.phone) : '') + '</p><p class="p-time">Pickup ' + esc(pickupText(o)) + '</p><p class="p-rule"></p>' +
      '<ul class="p-lines">' + (o.lines || []).map(function (l) { return '<li><b>' + (+l.qty || 1) + ' ×</b> ' + esc(l.n) + (l.opts || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + (l.note ? '<span>' + esc(l.note) + '</span>' : '') + '</li>'; }).join('') + '</ul>' +
      (o.note ? '<p class="p-note">Note: ' + esc(o.note) + '</p>' : '') + '<p class="p-rule"></p>' +
      '<p class="p-c">' + esc(plural(t.count, 'item')) + ' · placed ' + esc(tOf(o.placedAt)) + ' · printed ' + esc(nowLabel()) + '</p><p class="p-c">Preparation ticket for a demo order. Not a receipt.</p></div>');
    toast('Printing ticket for ' + o.id);
    window.print();
  };
  /* drag a ticket to another column (desktop) */
  doc.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('.ord'); if (!c) return; e.dataTransfer.setData('text/plain', c.getAttribute('data-order')); e.dataTransfer.effectAllowed = 'move'; c.classList.add('is-drag'); });
  doc.addEventListener('dragend', function (e) { var c = e.target.closest && e.target.closest('.ord'); if (c) c.classList.remove('is-drag'); $$('.col.is-over').forEach(function (x) { x.classList.remove('is-over'); }); });
  doc.addEventListener('dragover', function (e) { var col = e.target.closest && e.target.closest('.col'); if (!col) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; $$('.col.is-over').forEach(function (x) { if (x !== col) x.classList.remove('is-over'); }); col.classList.add('is-over'); });
  doc.addEventListener('drop', function (e) {
    var col = e.target.closest && e.target.closest('.col'); if (!col) return; e.preventDefault();
    var id = e.dataTransfer.getData('text/plain'), to = col.getAttribute('data-stage'), o = orderById(id); if (!o || o.status === to) return;
    moveOrder(id, to, id + ' moved to ' + STAGES[stageIx(to)].label.toLowerCase());
  });
  /* new orders arrive through MB.on('ops') from the takeaway page in another tab */
  function noteOrders(silent) {
    var ids = MB.ops().orders.map(function (o) { return o.id; });
    if (!S.known || silent) { S.known = {}; ids.forEach(function (id) { S.known[id] = 1; }); return; }
    var fresh = ids.filter(function (id) { return !S.known[id]; });
    ids.forEach(function (id) { S.known[id] = 1; });
    if (!fresh.length) return;
    fresh.forEach(function (id) { S.fresh[id] = 1; setTimeout(function () { delete S.fresh[id]; var c = doc.getElementById('ord-' + id); if (c) { c.classList.remove('is-fresh'); var s = $('.stamp-new', c); if (s) s.remove(); } }, 12000); });
    toast('New demo order ' + fresh.join(', '));
    var live = $('#ord-live'); if (live) live.textContent = 'New demo order ' + fresh.join(', ');
  }

  /* ================= Menu ================= */
  function secOf(m, id) { return m.sections.filter(function (s) { return s.id === id; })[0] || null; }
  function setOrDel(o, k, v) { if (v == null || v === '' || v === false || (Array.isArray(v) && !v.length)) { if (k in o) delete o[k]; } else if (!same(o[k], v)) o[k] = v; }
  /* when dishes are deleted, take them out of everything that points at them */
  function cleanRefs(d, ids) {
    var gone = {}; ids.forEach(function (id) { gone[id] = 1; });
    ['featured', 'brunchPicks', 'brunchPours'].forEach(function (k) { if (d[k] && d[k].some(function (id) { return gone[id]; })) d[k] = d[k].filter(function (id) { return !gone[id]; }); });
    if (gone[d.dishOfDay]) d.dishOfDay = (d.featured || [])[0] || '';
    if (d.special && gone[d.special.item]) d.special.item = '';
    Object.keys(d.dayparts || {}).forEach(function (k) { var p = d.dayparts[k]; if (p && p.items && p.items.some(function (id) { return gone[id]; })) p.items = p.items.filter(function (id) { return !gone[id]; }); });
  }
  function itemRow(it, i, s, feat) {
    var id = esc(it.id), n = esc(it.n), meta = [];
    if (MB.priceLabel(it)) meta.push(esc(it.v && it.v.length ? it.v.map(function (v) { return v[0] + ' ' + money(v[1]); }).join(' / ') : MB.priceLabel(it)));
    if ((it.diet || []).length) meta.push(esc(it.diet.join(', ')));
    if ((it.m || []).length) meta.push(plural(it.m.length, 'option group'));
    if (feat.indexOf(it.id) >= 0) meta.push('On the homepage');
    if (it.to) meta.push('Pickup');
    return '<li class="mi' + (it.sold ? ' is-sold' : '') + '" data-item="' + id + '" data-find="' + esc((it.n + ' ' + (it.d || '')).toLowerCase()) + '">' +
      thumb(it.photo, 'th', '') +
      '<div class="mi-b"><p class="mi-n">' + n + (it.heart ? ' <span class="heart" title="Marked as a favorite">' + ico('heart') + '<span class="vh-only">Favorite</span></span>' : '') + (it.sold ? ' <span class="stamp">Sold out</span>' : '') + '</p><p class="mi-m">' + meta.join(' · ') + '</p></div>' +
      '<div class="mi-a">' +
        '<button type="button" class="btn btn-sm mi-sold" data-act="item-sold" data-id="' + id + '">' + (it.sold ? 'Mark available' : 'Mark sold out') + '</button>' +
        '<button type="button" class="icb" data-act="item-up" data-id="' + id + '" aria-label="Move ' + n + ' up"' + (i === 0 ? ' aria-disabled="true"' : '') + '>' + ico('up') + '</button>' +
        '<button type="button" class="icb" data-act="item-down" data-id="' + id + '" aria-label="Move ' + n + ' down"' + (i === s.items.length - 1 ? ' aria-disabled="true"' : '') + '>' + ico('down') + '</button>' +
        '<button type="button" class="btn btn-sm" data-act="item-edit" data-id="' + id + '" aria-label="Edit ' + n + '">Edit</button>' +
      '</div></li>';
  }
  V.menu = function (root) {
    var d = MB.draft(), m = MB.menu(d, S.menu) || d.menus[0]; S.menu = m.id;
    var feat = d.featured || [], all = diffDocs(MB.live(), d), mine = all.filter(function (c) { return c.area === m.name + ' menu' || c.area === 'Options and add-ons' || c.area === 'Homepage'; });
    root.innerHTML =
      '<div class="vh"><h1 class="h1">Menu</h1><p class="lede">Edits are saved to your draft and reach the website when you publish. Sold out is the exception: it shows on the website straight away.</p></div>' +
      '<div class="seg seg-6" role="group" aria-label="Choose a menu">' + d.menus.map(function (x) { return '<a class="seg-b' + (x.id === m.id ? ' is-on' : '') + '" href="#menu/' + esc(x.id) + '"' + (x.id === m.id ? ' aria-current="true"' : '') + '>' + esc(x.name) + '</a>'; }).join('') + '</div>' +
      '<div class="tools"><button type="button" class="btn" data-act="sec-add">' + ico('plus') + 'Add a category</button><button type="button" class="btn" data-act="mods"><span>Options and add‑ons</span></button><button type="button" class="btn" data-act="featured">' + ico('star') + 'Homepage favorites</button><button type="button" class="btn" data-act="menu-preview">' + ico('eye') + 'Preview ' + esc(m.name.toLowerCase()) + '</button></div>' +
      (mine.length ? '<section class="changed" aria-labelledby="mn-chg"><h2 class="h2" id="mn-chg">What changed</h2>' + changesHtml(mine) + (all.length > mine.length ? '<p class="hint">Plus ' + plural(all.length - mine.length, 'change') + ' elsewhere. Publishing sends everything.</p>' : '') + '<p class="changed-a"><button type="button" class="btn btn-go" data-act="publish">Publish to the website</button><button type="button" class="btn" data-act="menu-preview">Preview first</button></p></section>' : '') +
      '<div class="f find"><label for="menu-find">Find a dish on the ' + esc(m.name.toLowerCase()) + ' menu</label><input type="search" id="menu-find" data-on="menu-find" autocomplete="off" value="' + esc(S.find) + '"></div>' +
      '<p class="muted menu-when">' + esc(m.when || '') + (m.order ? ' · Guests can order this menu for pickup.' : ' · Not offered for pickup, except items marked Pickup.') + '</p>' +
      m.sections.map(function (s, si) {
        var sid = esc(s.id), sn = esc(s.name);
        return '<section class="msec" data-sec="' + sid + '"><header class="msec-h"><div class="msec-t"><h2 class="h2">' + sn + '</h2>' + (s.note ? '<p class="note">' + esc(s.note) + '</p>' : '') + '</div><div class="msec-a">' +
          '<button type="button" class="icb" data-act="sec-up" data-id="' + sid + '" aria-label="Move the ' + sn + ' category up"' + (si === 0 ? ' aria-disabled="true"' : '') + '>' + ico('up') + '</button>' +
          '<button type="button" class="icb" data-act="sec-down" data-id="' + sid + '" aria-label="Move the ' + sn + ' category down"' + (si === m.sections.length - 1 ? ' aria-disabled="true"' : '') + '>' + ico('down') + '</button>' +
          '<button type="button" class="btn btn-sm" data-act="sec-edit" data-id="' + sid + '" aria-label="Edit the ' + sn + ' category">Edit category</button>' +
          '<button type="button" class="btn btn-sm" data-act="item-add" data-id="' + sid + '" aria-label="Add an item to ' + sn + '">' + ico('plus') + 'Add an item</button>' +
          '</div></header><ul class="mlist">' + (s.items.length ? s.items.map(function (it, i) { return itemRow(it, i, s, feat); }).join('') : '<li class="empty">No items in this category yet.</li>') + '</ul></section>';
      }).join('') +
      (m.sections.length ? '' : '<p class="empty">This menu has no categories yet.</p>');
  };
  MOUNT.menu = function () { if (S.find) filterMenu(); };
  function filterMenu() {
    var q = S.find.trim().toLowerCase();
    $$('.mi').forEach(function (li) { li.hidden = !!q && li.getAttribute('data-find').indexOf(q) < 0; });
    $$('.msec').forEach(function (sec) { sec.hidden = !!q && !$$('.mi', sec).some(function (li) { return !li.hidden; }); });
  }
  ON['menu-find'] = function (el) { S.find = el.value; filterMenu(); };
  A['menu-preview'] = function () { previewDlg('menus/' + S.menu + '/'); };

  function moveIn(arr, i, by) { var j = i + by; if (j < 0 || j >= arr.length) return false; var x = arr.splice(i, 1)[0]; arr.splice(j, 0, x); return true; }
  function moveItem(id, by) { saved(MB.update(function (d) { var f = MB.find(d, id); if (f) moveIn(f.section.items, f.index, by); })); }
  A['item-up'] = function (el) { moveItem(el.getAttribute('data-id'), -1); };
  A['item-down'] = function (el) { moveItem(el.getAttribute('data-id'), 1); };
  function moveSec(id, by) { saved(MB.update(function (d) { var m = MB.menu(d, S.menu), i = m.sections.map(function (s) { return s.id; }).indexOf(id); if (i >= 0) moveIn(m.sections, i, by); })); }
  A['sec-up'] = function (el) { moveSec(el.getAttribute('data-id'), -1); };
  A['sec-down'] = function (el) { moveSec(el.getAttribute('data-id'), 1); };

  /* ---- category: add, rename, note, delete ---- */
  function secDlg(id) {
    var m = MB.menu(MB.draft(), S.menu), s = id ? secOf(m, id) : null;
    var h = openDlg({
      title: s ? 'Edit category' : 'Add a category', name: 'sec', focus: '#sc-name',
      body: '<div class="f"><label for="sc-name">Category name</label><input type="text" id="sc-name" maxlength="60" value="' + esc(s ? s.name : '') + '"></div>' +
        '<div class="f"><label for="sc-note">Note under the name <span class="opt">optional</span></label><textarea id="sc-note" rows="2" maxlength="200">' + esc(s ? s.note || '' : '') + '</textarea><p class="hint">For example: “Served with chips, pasta salad or carrot sticks.”</p></div><p class="err" id="sc-err" role="alert" hidden></p>',
      foot: (s ? '<button type="button" class="btn btn-danger foot-left" data-act="sc-del">Delete category</button>' : '') + '<button type="button" class="btn" data-act="dlg-close">Cancel</button><button type="button" class="btn btn-go" data-act="sc-save">' + (s ? 'Save category' : 'Add category') + '</button>'
    });
    h.acts['sc-save'] = function () {
      var name = $('#sc-name', h.el).value.trim(), note = $('#sc-note', h.el).value.trim();
      if (!name) { var e = $('#sc-err', h.el); e.textContent = 'Give the category a name.'; e.hidden = false; $('#sc-name', h.el).focus(); return; }
      saved(MB.update(function (d) { var mm = MB.menu(d, S.menu); if (id) { var x = secOf(mm, id); if (x) { x.name = name; x.note = note; } } else mm.sections.push({ id: MB.uid('sec-'), name: name, note: note, items: [] }); }));
      h.close(); toast(s ? 'Category saved' : 'Category added');
    };
    h.acts['sc-del'] = function () {
      confirmDlg({ title: 'Delete ' + quote(s.name) + '?', body: s.items.length ? 'This also deletes the ' + plural(s.items.length, 'item') + ' inside it. Nothing changes on the website until you publish.' : 'Nothing changes on the website until you publish.', yes: 'Delete category', danger: true }).then(function (yes) {
        if (!yes) return;
        saved(MB.update(function (d) { var mm = MB.menu(d, S.menu), x = secOf(mm, id); if (!x) return; cleanRefs(d, x.items.map(function (i) { return i.id; })); mm.sections = mm.sections.filter(function (y) { return y.id !== id; }); }));
        h.close(); toast('Category deleted');
      });
    };
  }
  A['sec-add'] = function () { secDlg(''); };
  A['sec-edit'] = function (el) { secDlg(el.getAttribute('data-id')); };

  /* ---- item editor ---- */
  function itemDlg(secId, itemId) {
    var d = MB.draft(), m = MB.menu(d, S.menu), f = itemId ? MB.find(d, itemId) : null, src = f ? f.item : null;
    var w = { n: src ? src.n : '', d: src ? src.d || '' : '', mode: src && src.v && src.v.length ? 'sizes' : 'one', p: src && src.p != null ? src.p : '', v: src && src.v && src.v.length ? MB.clone(src.v) : [['', '']], diet: src ? (src.diet || []).slice() : [], heart: !!(src && src.heart), photo: src ? src.photo || '' : '', m: src ? (src.m || []).slice() : [], to: !!(src && src.to), sec: f ? f.section.id : secId, feat: !!(src && (d.featured || []).indexOf(src.id) >= 0), err: '' };
    function read() {
      var el = h.el, g = function (s) { return $(s, el); };
      w.n = g('#it-name').value.trim(); w.d = g('#it-desc').value.trim(); w.sec = g('#it-sec').value;
      if (w.mode === 'one') w.p = g('#it-price').value;
      else w.v = $$('.vrow', el).map(function (r) { return [$('.v-n', r).value.trim(), $('.v-p', r).value]; });
      w.diet = $$('[data-diet]', el).filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-diet'); });
      w.m = $$('[data-mod]', el).filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-mod'); });
      w.heart = g('#it-heart').checked; w.feat = g('#it-feat').checked; if (g('#it-to')) w.to = g('#it-to').checked;
    }
    function body() {
      var dd = MB.draft(), mods = dd.mods || {};
      return '<p class="err" id="it-err" role="alert"' + (w.err ? '' : ' hidden') + '>' + esc(w.err) + '</p>' +
        '<div class="f"><label for="it-name">Name</label><input type="text" id="it-name" maxlength="80" value="' + esc(w.n) + '"></div>' +
        '<div class="f"><label for="it-desc">Description <span class="opt">optional</span></label><textarea id="it-desc" rows="3" maxlength="320">' + esc(w.d) + '</textarea></div>' +
        '<div class="f"><label for="it-sec">Category</label><select id="it-sec">' + m.sections.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === w.sec ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></div>' +
        '<fieldset class="fs"><legend>Price</legend><div class="seg" role="group" aria-label="How it is priced"><button type="button" class="seg-b' + (w.mode === 'one' ? ' is-on' : '') + '" data-act="it-mode" data-id="one" aria-pressed="' + (w.mode === 'one') + '">One price</button><button type="button" class="seg-b' + (w.mode === 'sizes' ? ' is-on' : '') + '" data-act="it-mode" data-id="sizes" aria-pressed="' + (w.mode === 'sizes') + '">Sizes or choices</button></div>' +
        (w.mode === 'one' ? '<div class="f f-narrow"><label for="it-price">Price in dollars</label><div class="moneyin"><span aria-hidden="true">$</span><input type="number" id="it-price" inputmode="decimal" min="0" step="0.5" value="' + esc(w.p) + '"></div></div>' :
          '<ul class="vrows">' + w.v.map(function (v, i) { return '<li class="vrow"><div class="f"><label for="it-v-n' + i + '">Size or choice ' + (i + 1) + '</label><input type="text" class="v-n" id="it-v-n' + i + '" maxlength="50" value="' + esc(v[0]) + '" placeholder="Cup, Bowl, Glass"></div><div class="f"><label for="it-v-p' + i + '">Price</label><div class="moneyin"><span aria-hidden="true">$</span><input type="number" class="v-p" id="it-v-p' + i + '" inputmode="decimal" min="0" step="0.5" value="' + esc(v[1]) + '"></div></div><button type="button" class="icb" data-act="it-v-del" data-i="' + i + '" aria-label="Remove size ' + (i + 1) + '">' + ico('trash') + '</button></li>'; }).join('') + '</ul><button type="button" class="btn btn-sm" data-act="it-v-add">' + ico('plus') + 'Add a size</button>') +
        '</fieldset>' +
        '<fieldset class="fs"><legend>Photo</legend><div class="photo-row">' + thumb(w.photo, 'th th-lg', '') + '<div class="photo-a"><button type="button" class="btn btn-sm" data-act="it-photo">' + (w.photo ? 'Change photo' : 'Add a photo') + '</button>' + (w.photo ? '<button type="button" class="btn btn-sm" data-act="it-photo-none">Remove photo</button>' : '') + '</div></div></fieldset>' +
        '<fieldset class="fs"><legend>Dietary labels</legend><div class="checks">' + MB.DIETS.map(function (x) { return '<label class="chk"><input type="checkbox" data-diet="' + esc(x) + '"' + (w.diet.indexOf(x) >= 0 ? ' checked' : '') + '><span>' + esc(x) + '</span></label>'; }).join('') + '</div>' +
          '<p class="lab lab-sub">Contains</p><div class="checks">' + MB.ALLERGENS.map(function (x) { return '<label class="chk"><input type="checkbox" data-diet="' + esc(x) + '"' + (w.diet.indexOf(x) >= 0 ? ' checked' : '') + '><span>' + esc(x) + '</span></label>'; }).join('') + '</div></fieldset>' +
        '<fieldset class="fs"><legend>Options and add-ons guests choose</legend>' + (Object.keys(mods).length ? '<div class="checks checks-1 modchecks">' + Object.keys(mods).map(function (k) { var g = mods[k]; return '<label class="chk"><input type="checkbox" data-mod="' + esc(k) + '"' + (w.m.indexOf(k) >= 0 ? ' checked' : '') + '><span><strong>' + esc(g.name) + '</strong> <span class="muted">' + esc(clip((g.opts || []).map(function (o) { return o[0]; }).join(', '), 64)) + '</span></span></label>'; }).join('') + '</div>' : '<p class="muted">No option groups yet. Add them from “Options and add-ons” on the menu page.</p>') + '</fieldset>' +
        '<fieldset class="fs"><legend>Show it off</legend><label class="chk"><input type="checkbox" id="it-heart"' + (w.heart ? ' checked' : '') + '><span>Mark as a house favorite (the heart on the menu)</span></label><label class="chk"><input type="checkbox" id="it-feat"' + (w.feat ? ' checked' : '') + '><span>Feature on the homepage</span></label>' +
          (m.order ? '' : '<label class="chk"><input type="checkbox" id="it-to"' + (w.to ? ' checked' : '') + '><span>Can be ordered for pickup</span></label>') + '</fieldset>';
    }
    var h = openDlg({ title: src ? 'Edit ' + src.n : 'Add an item', name: 'item', focus: '#it-name', body: '', foot: (src ? '<button type="button" class="btn btn-danger foot-left" data-act="it-del">Remove item</button>' : '') + '<button type="button" class="btn" data-act="dlg-close">Cancel</button><button type="button" class="btn btn-go" data-act="it-save">' + (src ? 'Save item' : 'Add item') + '</button>' });
    h.set(body()); $('#it-name', h.el).focus({ preventScroll: true });
    function redo() { h.set(body()); }
    h.acts['it-mode'] = function (el) { read(); w.mode = el.getAttribute('data-id'); if (w.mode === 'sizes' && !w.v.length) w.v = [['', '']]; redo(); };
    h.acts['it-v-add'] = function () { read(); w.v.push(['', '']); redo(); var r = $$('.v-n', h.el); r[r.length - 1].focus(); };
    h.acts['it-v-del'] = function (el) { read(); w.v.splice(+el.getAttribute('data-i'), 1); if (!w.v.length) w.v = [['', '']]; redo(); };
    h.acts['it-photo'] = function () { read(); photoDlg({ title: 'Photo for ' + (w.n || 'this item'), current: w.photo, frame: '4:5', onPick: function (ref) { w.photo = ref; redo(); } }); };
    h.acts['it-photo-none'] = function () { read(); w.photo = ''; redo(); };
    h.acts['it-save'] = function () {
      read(); w.err = '';
      var vv = w.v.filter(function (v) { return v[0] !== '' || v[1] !== ''; });
      if (!w.n) w.err = 'Give the item a name.';
      else if (w.mode === 'one' && w.p !== '' && (isNaN(+w.p) || +w.p < 0)) w.err = 'The price needs to be a number, like 19 or 6.50.';
      else if (w.mode === 'sizes' && !vv.length) w.err = 'Add at least one size with a price, or switch to one price.';
      else if (w.mode === 'sizes' && vv.some(function (v) { return !v[0] || v[1] === '' || isNaN(+v[1]) || +v[1] < 0; })) w.err = 'Every size needs a name and a price.';
      if (w.err) { redo(); $('#it-err', h.el).scrollIntoView({ block: 'nearest' }); return; }
      saved(MB.update(function (dd) {
        var mm = MB.menu(dd, S.menu), it, to = secOf(mm, w.sec) || mm.sections[0];
        if (itemId) { var ff = MB.find(dd, itemId); if (!ff) return; it = ff.item; if (ff.section.id !== to.id) { ff.section.items.splice(ff.index, 1); to.items.push(it); } }
        else { it = { id: MB.uid('it-'), n: '', p: null, d: '' }; to.items.push(it); }
        it.n = w.n; it.d = w.d;
        if (w.mode === 'one') { it.p = w.p === '' ? null : +w.p; if ('v' in it) delete it.v; }
        else { it.p = null; var nv = vv.map(function (v) { return [v[0], +v[1]]; }); if (!same(it.v, nv)) it.v = nv; }
        setOrDel(it, 'm', w.m.filter(function (k) { return (dd.mods || {})[k]; }));
        setOrDel(it, 'diet', MB.DIETS.concat(MB.ALLERGENS).filter(function (x) { return w.diet.indexOf(x) >= 0; }));
        setOrDel(it, 'heart', w.heart ? 1 : null); setOrDel(it, 'photo', w.photo); if (!mm.order) setOrDel(it, 'to', w.to ? 1 : null);
        dd.featured = dd.featured || [];
        var fi = dd.featured.indexOf(it.id);
        if (w.feat && fi < 0) dd.featured.push(it.id); else if (!w.feat && fi >= 0) dd.featured.splice(fi, 1);
      }));
      h.close(); toast(src ? 'Item saved' : 'Item added');
    };
    h.acts['it-del'] = function () {
      confirmDlg({ title: 'Remove ' + quote(src.n) + '?', body: 'It comes off the menu when you publish. You can discard your changes to bring it back before then.', yes: 'Remove item', danger: true }).then(function (yes) {
        if (!yes) return;
        saved(MB.update(function (dd) { var ff = MB.find(dd, itemId); if (!ff) return; ff.section.items.splice(ff.index, 1); cleanRefs(dd, [itemId]); }));
        h.close(); toast('Item removed');
      });
    };
  }
  A['item-add'] = function (el) { itemDlg(el.getAttribute('data-id'), ''); };
  A['item-edit'] = function (el) { itemDlg('', el.getAttribute('data-id')); };

  /* ---- homepage favorites: which dishes, in which order ---- */
  A.featured = function () {
    function body() {
      var d = MB.draft(), list = (d.featured || []).map(function (id) { return MB.find(d, id); }).filter(Boolean);
      return '<p class="hint">The dishes in the favorites strip on the homepage, in this order. Saved to your draft.</p>' +
        (list.length ? '<ol class="rows feat">' + list.map(function (f, i) { var id = esc(f.item.id), n = esc(f.item.n); return '<li class="rowflex">' + thumb(f.item.photo, 'th', '') + '<span class="row-main"><strong>' + n + '</strong> <span class="muted">' + esc(f.menu.name) + '</span></span><span class="row-btns"><button type="button" class="icb" data-act="ft-up" data-id="' + id + '" aria-label="Move ' + n + ' up"' + (i === 0 ? ' aria-disabled="true"' : '') + '>' + ico('up') + '</button><button type="button" class="icb" data-act="ft-down" data-id="' + id + '" aria-label="Move ' + n + ' down"' + (i === list.length - 1 ? ' aria-disabled="true"' : '') + '>' + ico('down') + '</button><button type="button" class="icb" data-act="ft-del" data-id="' + id + '" aria-label="Take ' + n + ' off the homepage">' + ico('x') + '</button></span></li>'; }).join('') + '</ol>' : '<p class="empty">No favorites on the homepage yet.</p>');
    }
    var h = openDlg({ title: 'Homepage favorites', name: 'featured', body: body(), foot: '<button type="button" class="btn foot-left" data-act="ft-add">' + ico('plus') + 'Add a dish</button><button type="button" class="btn btn-go" data-act="dlg-close">Done</button>' });
    function mv(el, by) { var id = el.getAttribute('data-id'); saved(MB.update(function (d) { var i = d.featured.indexOf(id); if (i >= 0) moveIn(d.featured, i, by); })); h.set(body()); }
    h.acts['ft-up'] = function (el) { mv(el, -1); };
    h.acts['ft-down'] = function (el) { mv(el, 1); };
    h.acts['ft-del'] = function (el) { var id = el.getAttribute('data-id'); saved(MB.update(function (d) { d.featured = d.featured.filter(function (x) { return x !== id; }); })); h.set(body()); };
    h.acts['ft-add'] = function () { pickItem({ title: 'Add a dish to the homepage', onPick: function (id) { saved(MB.update(function (d) { d.featured = d.featured || []; if (d.featured.indexOf(id) < 0) d.featured.push(id); })); if (h.open) h.set(body()); } }); };
  };

  /* ---- modifier groups (options and add-ons) ---- */
  A.mods = function () {
    var edit = null; /* { id, name, min, max, opts, err } */
    function uses(d, k) { var n = 0; MB.eachItem(d, function (it) { if ((it.m || []).indexOf(k) >= 0) n++; }); return n; }
    function rule(g) { var mn = +g.min || 0, mx = +g.max || 1; return mn === 1 && mx === 1 ? 'choose one' : mn === 0 ? 'optional, up to ' + mx : 'choose ' + mn + ' to ' + mx; }
    function listBody() {
      var d = MB.draft(), mods = d.mods || {}, keys = Object.keys(mods);
      return '<p class="hint">Groups of choices guests make on a dish: the bread, the side, an add-on. Attach them to dishes in the item editor. Saved to your draft.</p>' +
        (keys.length ? '<ul class="rows">' + keys.map(function (k) { var g = mods[k]; return '<li class="rowflex"><span class="row-main"><strong>' + esc(g.name) + '</strong> <span class="muted">' + esc(rule(g)) + ' · used on ' + plural(uses(d, k), 'dish', 'dishes') + '</span><span class="row-sub">' + esc(clip((g.opts || []).map(function (o) { return o[0] + (o[1] ? ' +' + money(o[1]) : ''); }).join(', '), 110)) + '</span></span><button type="button" class="btn btn-sm" data-act="md-edit" data-id="' + esc(k) + '" aria-label="Edit the group ' + esc(g.name) + ', ' + esc(clip((g.opts || []).map(function (o) { return o[0]; }).join(', '), 40)) + '">Edit</button></li>'; }).join('') + '</ul>' : '<p class="empty">No groups yet.</p>');
    }
    function editBody() {
      return '<p class="err" id="md-err" role="alert"' + (edit.err ? '' : ' hidden') + '>' + esc(edit.err) + '</p>' +
        '<div class="f"><label for="md-name">Group name</label><input type="text" id="md-name" maxlength="50" value="' + esc(edit.name) + '" placeholder="Bread, Side, Add on"></div>' +
        '<div class="row2"><div class="f"><label for="md-min">Guests must choose at least</label><input type="number" id="md-min" inputmode="numeric" min="0" max="20" step="1" value="' + esc(edit.min) + '"></div><div class="f"><label for="md-max">And at most</label><input type="number" id="md-max" inputmode="numeric" min="1" max="20" step="1" value="' + esc(edit.max) + '"></div></div>' +
        '<fieldset class="fs"><legend>Choices</legend><ul class="vrows">' + edit.opts.map(function (o, i) { return '<li class="vrow"><div class="f"><label for="md-o-n' + i + '">Choice ' + (i + 1) + '</label><input type="text" class="o-n" id="md-o-n' + i + '" maxlength="60" value="' + esc(o[0]) + '"></div><div class="f"><label for="md-o-p' + i + '">Extra charge</label><div class="moneyin"><span aria-hidden="true">$</span><input type="number" class="o-p" id="md-o-p' + i + '" inputmode="decimal" min="0" step="0.5" value="' + esc(o[1]) + '"></div></div><button type="button" class="icb" data-act="md-o-del" data-i="' + i + '" aria-label="Remove choice ' + (i + 1) + '">' + ico('trash') + '</button></li>'; }).join('') + '</ul><button type="button" class="btn btn-sm" data-act="md-o-add">' + ico('plus') + 'Add a choice</button></fieldset>';
    }
    function show() {
      if (edit) { h.title(edit.id ? 'Edit group' : 'Add a group'); h.set(editBody(), (edit.id ? '<button type="button" class="btn btn-danger foot-left" data-act="md-del">Delete group</button>' : '') + '<button type="button" class="btn" data-act="md-back">Back</button><button type="button" class="btn btn-go" data-act="md-save">Save group</button>'); }
      else { h.title('Options and add-ons'); h.set(listBody(), '<button type="button" class="btn foot-left" data-act="md-add">' + ico('plus') + 'Add a group</button><button type="button" class="btn btn-go" data-act="dlg-close">Done</button>'); }
    }
    function read() { edit.name = $('#md-name', h.el).value.trim(); edit.min = $('#md-min', h.el).value; edit.max = $('#md-max', h.el).value; edit.opts = $$('.vrow', h.el).map(function (r) { return [$('.o-n', r).value.trim(), $('.o-p', r).value]; }); }
    var h = openDlg({ title: 'Options and add-ons', name: 'mods', body: '', foot: '' });
    show();
    h.acts['md-add'] = function () { edit = { id: '', name: '', min: 1, max: 1, opts: [['', 0], ['', 0]], err: '' }; show(); $('#md-name', h.el).focus(); };
    h.acts['md-edit'] = function (el) { var k = el.getAttribute('data-id'), g = MB.draft().mods[k]; if (!g) return; edit = { id: k, name: g.name, min: g.min, max: g.max, opts: MB.clone(g.opts || []), err: '' }; show(); $('#md-name', h.el).focus(); };
    h.acts['md-back'] = function () { edit = null; show(); };
    h.acts['md-o-add'] = function () { read(); edit.opts.push(['', 0]); show(); var r = $$('.o-n', h.el); r[r.length - 1].focus(); };
    h.acts['md-o-del'] = function (el) { read(); edit.opts.splice(+el.getAttribute('data-i'), 1); show(); };
    h.acts['md-save'] = function () {
      read(); edit.err = '';
      var opts = edit.opts.filter(function (o) { return o[0] !== ''; }), mn = +edit.min, mx = +edit.max;
      if (!edit.name) edit.err = 'Give the group a name.';
      else if (!opts.length) edit.err = 'Add at least one choice.';
      else if (opts.some(function (o) { return o[1] !== '' && (isNaN(+o[1]) || +o[1] < 0); })) edit.err = 'Extra charges need to be numbers, or left at 0.';
      else if (edit.min === '' || edit.max === '' || isNaN(mn) || isNaN(mx) || mn < 0 || mx < 1 || mn % 1 || mx % 1) edit.err = 'The least and most need to be whole numbers, and the most at least 1.';
      else if (mx < mn) edit.err = 'The most cannot be lower than the least.';
      else if (mn > opts.length) edit.err = 'Guests cannot be asked to choose more than there are choices.';
      if (edit.err) { show(); return; }
      var g = { name: edit.name, min: mn, max: mx, opts: opts.map(function (o) { return [o[0], +o[1] || 0]; }) }, id = edit.id || MB.uid('mod-');
      saved(MB.update(function (d) { d.mods = d.mods || {}; if (!same(d.mods[id], g)) d.mods[id] = g; }));
      toast('Group saved'); edit = null; show();
    };
    h.acts['md-del'] = function () {
      var k = edit.id, n = uses(MB.draft(), k);
      confirmDlg({ title: 'Delete the group ' + quote(edit.name) + '?', body: n ? 'It is attached to ' + plural(n, 'dish', 'dishes') + '. Those dishes lose this choice when you publish.' : 'No dish uses it.', yes: 'Delete group', danger: true }).then(function (yes) {
        if (!yes) return;
        saved(MB.update(function (d) { delete d.mods[k]; MB.eachItem(d, function (it) { if ((it.m || []).indexOf(k) >= 0) { it.m = it.m.filter(function (x) { return x !== k; }); if (!it.m.length) delete it.m; } }); }));
        toast('Group deleted'); edit = null; if (h.open) show();
      });
    };
  };

  /* ================= Hours ================= */
  function periodsError(ps) {
    for (var i = 0; i < ps.length; i++) {
      if (!ps[i][0] || !ps[i][1]) return 'Fill in both the opening and the closing time.';
      if (MB.mins(ps[i][1]) <= MB.mins(ps[i][0])) return 'Closing time has to be after opening time (' + MB.t12(ps[i][0]) + ' to ' + MB.t12(ps[i][1]) + ' does not work).';
    }
    var s = ps.slice().sort(function (a, b) { return MB.mins(a[0]) - MB.mins(b[0]); });
    for (i = 1; i < s.length; i++) if (MB.mins(s[i][0]) < MB.mins(s[i - 1][1])) return 'These periods overlap: ' + MB.range12(s[i - 1][0], s[i - 1][1]) + ' and ' + MB.range12(s[i][0], s[i][1]) + '.';
    return '';
  }
  function sortPeriods(ps) { return ps.slice().sort(function (a, b) { return MB.mins(a[0]) - MB.mins(b[0]); }); }
  function nextPeriod(ps) {
    if (!ps.length) return ['08:30', '15:30'];
    var last = Math.max.apply(null, ps.map(function (p) { return MB.mins(p[1]); })), a = last + 120, b = a + 240;
    if (a > 1380) { a = last + 30; } if (b > 1439) b = 1439;
    return a < b && a < 1439 ? [MB.hmOf(a), MB.hmOf(b)] : null;
  }
  function perRows(ps, pre, attrs, what) {
    return ps.map(function (p, i) {
      return '<div class="per"><label class="vh-only" for="' + pre + i + 'a">' + esc(what) + ', period ' + (i + 1) + ', opens</label><input type="time" id="' + pre + i + 'a" class="per-a" value="' + esc(p[0]) + '"' + attrs + '><span class="per-to">to</span><label class="vh-only" for="' + pre + i + 'b">' + esc(what) + ', period ' + (i + 1) + ', closes</label><input type="time" id="' + pre + i + 'b" class="per-b" value="' + esc(p[1]) + '"' + attrs + '>';
    });
  }
  function hoursNowHtml() {
    var live = MB.live(), n = MB.nas(), st = MB.status(live), on = MB.servingNow(live), m = on ? MB.menu(live, on) : null;
    return '<p class="now-big ' + (st.open ? 'is-open' : 'is-closed') + '">' + esc(st.label) + '</p><p class="now-sub">' + esc(st.sub) + (st.name ? ' · ' + esc(st.name) : '') + (m ? ' · serving ' + esc(m.name.toLowerCase()) : '') + '</p><p class="now-note">What the website says right now, ' + esc(MB.longDate(n.ymd)) + ' at <strong data-clock>' + esc(nowLabel()) + '</strong> Nassau time. It works this out by itself from the hours below.</p>';
  }
  function testHtml() {
    var t = S.test, d = MB.draft(); if (!t || !t.ymd || !t.hm) return 'Pick a date and a time.';
    var when = MB.nasDate(t.ymd, t.hm), st = MB.status(d, when), dp = MB.dayPeriods(d, t.ymd), on = MB.servingNow(d, when), m = on ? MB.menu(d, on) : null;
    return 'On ' + esc(MB.longDate(t.ymd)) + ' at ' + esc(MB.t12(t.hm)) + ' the website will say <strong>' + esc(st.label) + '</strong>, ' + esc(st.sub) + '.' +
      (dp.name ? ' That day is marked ' + esc(quote(dp.name)) + '.' : '') + (m ? ' The kitchen is serving ' + esc(m.name.toLowerCase()) + '.' : '') + ' Hours that day: ' + esc(perText(dp.periods)) + '.' + (MB.dirty() ? ' This uses your draft, including changes you have not published.' : '');
  }
  function specialDayText(x) { return x.closed || !(x.periods || []).length ? 'Closed' : perText(x.periods); }
  V.hours = function (root) {
    var d = MB.draft(), h = d.hours, n = MB.nas(), notice = MB.live().hours.notice || {};
    if (!S.test) S.test = { ymd: n.ymd, hm: n.hm };
    var special = (h.special || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }), closures = (h.closures || []).slice().sort(function (a, b) { return a.from < b.from ? -1 : 1; });
    root.innerHTML =
      '<div class="vh"><h1 class="h1">Hours</h1><p class="lede">Set the hours once and the website works out “Open now” by itself. Changes are saved to your draft until you publish.</p></div>' +
      '<section class="sec" aria-labelledby="hr-auto"><h2 class="h2" id="hr-auto">Automatic open and closed status</h2><div class="auto"><div class="now" id="hrs-now">' + hoursNowHtml() + '</div>' +
        '<div class="tester"><h3 class="h3">What will the website say?</h3><div class="row2"><div class="f"><label for="ht-date">Date</label><input type="date" id="ht-date" value="' + esc(S.test.ymd) + '" data-on="ht" data-change="ht"></div><div class="f"><label for="ht-time">Time</label><input type="time" id="ht-time" value="' + esc(S.test.hm) + '" data-on="ht" data-change="ht"></div></div><p class="tester-out" id="ht-out" aria-live="polite">' + testHtml() + '</p></div></div></section>' +

      '<section class="sec" aria-labelledby="hr-wx"><h2 class="h2" id="hr-wx">Weather notice</h2><p class="state state-' + (notice.on ? 'live' : 'off') + '"><strong>' + (notice.on ? 'Showing now.' : 'Not showing.') + '</strong> ' + (notice.on ? esc(notice.text) : 'Post a short notice when a storm or heavy rain changes the day. It goes up straight away.') + '</p><p><button type="button" class="btn" data-act="qa-weather">' + ico('cloud') + (notice.on ? 'Edit or take down the notice' : 'Post a weather notice') + '</button></p></section>' +

      '<section class="sec" aria-labelledby="hr-week"><h2 class="h2" id="hr-week">Opening hours</h2><p class="hint">A day can have more than one service period, for example lunch and then dinner.</p><div class="days">' +
      MB.DOW.map(function (day, i) {
        var ps = h.week[i] || [];
        return '<div class="day" role="group" aria-labelledby="hw-' + i + '-n" data-day="' + i + '"><h3 class="day-n" id="hw-' + i + '-n">' + day + '</h3><div class="day-rows">' +
          (ps.length ? perRows(ps, 'hw-' + i + '-', ' data-change="wk" data-id="' + i + '"', day).map(function (row, j) { return row + '<button type="button" class="icb" data-act="wk-del" data-id="' + i + '" data-i="' + j + '" aria-label="Remove ' + day + ' period ' + (j + 1) + '">' + ico('trash') + '</button></div>'; }).join('') : '<p class="day-closed">Closed</p>') +
          '</div><p class="err" id="hw-' + i + '-err" role="alert" hidden></p><div class="day-a"><button type="button" class="btn btn-sm" data-act="wk-add" data-id="' + i + '" aria-label="Add a period on ' + day + '">' + ico('plus') + 'Add a period</button><label class="chk"><input type="checkbox" data-change="wk-closed" data-id="' + i + '" id="hw-' + i + '-closed"' + (ps.length ? '' : ' checked') + '><span>Closed all day<span class="vh-only"> on ' + day + '</span></span></label></div></div>';
      }).join('') + '</div></section>' +

      '<section class="sec" aria-labelledby="hr-svc"><h2 class="h2" id="hr-svc">When each menu is served</h2><p class="hint">The website uses these to show which menu is on now.</p><div class="svcs">' +
      (h.service || []).map(function (s, i) {
        return '<div class="svcw" data-svc="' + i + '"><div class="f"><label for="sv-' + i + '-m">Menu</label><select id="sv-' + i + '-m" class="sv-m" data-change="sv" data-id="' + i + '">' + d.menus.map(function (m) { return '<option value="' + esc(m.id) + '"' + (m.id === s.menu ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></div>' +
          '<fieldset class="dayboxes"><legend>Days</legend>' + MB.DOW3.map(function (x, di) { return '<label class="daybox"><input type="checkbox" class="sv-d" value="' + di + '" data-change="sv" data-id="' + i + '"' + ((s.days || []).indexOf(di) >= 0 ? ' checked' : '') + '><span aria-hidden="true">' + x + '</span><span class="vh-only">' + MB.DOW[di] + '</span></label>'; }).join('') + '</fieldset>' +
          '<div class="per"><label class="vh-only" for="sv-' + i + '-a">Served from</label><input type="time" id="sv-' + i + '-a" class="per-a" value="' + esc(s.from) + '" data-change="sv" data-id="' + i + '"><span class="per-to">to</span><label class="vh-only" for="sv-' + i + '-b">Served until</label><input type="time" id="sv-' + i + '-b" class="per-b" value="' + esc(s.to) + '" data-change="sv" data-id="' + i + '"><button type="button" class="icb" data-act="sv-del" data-id="' + i + '" aria-label="Remove this service time">' + ico('trash') + '</button></div><p class="err" id="sv-' + i + '-err" role="alert" hidden></p></div>';
      }).join('') + '</div><p><button type="button" class="btn btn-sm" data-act="sv-add">' + ico('plus') + 'Add a service time</button></p></section>' +

      '<section class="sec" aria-labelledby="hr-sp"><h2 class="h2" id="hr-sp">Holidays and special days</h2><p class="hint">One date with its own hours: closed for Christmas Day, or special brunch hours on a holiday Monday.</p>' +
      (special.length ? '<ul class="rows">' + special.map(function (x) { return '<li class="rowflex"><span class="row-main"><strong>' + esc(MB.longDate(x.date)) + '</strong> ' + esc(x.name || 'Special hours') + (x.date < n.ymd ? ' <span class="muted">(past)</span>' : '') + '<span class="row-sub">' + esc(specialDayText(x)) + '</span></span><span class="row-btns"><button type="button" class="btn btn-sm" data-act="sd-edit" data-id="' + esc(x.id) + '" aria-label="Edit ' + esc(x.name || 'special day') + '">Edit</button><button type="button" class="icb" data-act="sd-del" data-id="' + esc(x.id) + '" aria-label="Remove ' + esc(x.name || 'special day') + '">' + ico('trash') + '</button></span></li>'; }).join('') + '</ul>' : '<p class="muted">No special days yet.</p>') +
      '<p><button type="button" class="btn" data-act="sd-add">' + ico('plus') + 'Add a holiday or special day</button></p></section>' +

      '<section class="sec" aria-labelledby="hr-cl"><h2 class="h2" id="hr-cl">Temporary closures</h2><p class="hint">Closed for several days in a row: a renovation, a staff break, a hurricane.</p>' +
      (closures.length ? '<ul class="rows">' + closures.map(function (x) { return '<li class="rowflex"><span class="row-main"><strong>' + esc(MB.shortDate(x.from) + (x.to && x.to !== x.from ? ' to ' + MB.shortDate(x.to) : '')) + '</strong> ' + esc(x.reason || 'Temporarily closed') + ((x.to || x.from) < n.ymd ? ' <span class="muted">(past)</span>' : '') + '</span><span class="row-btns"><button type="button" class="btn btn-sm" data-act="cl-edit" data-id="' + esc(x.id) + '" aria-label="Edit the closure ' + esc(x.reason || '') + '">Edit</button><button type="button" class="icb" data-act="cl-del" data-id="' + esc(x.id) + '" aria-label="Remove the closure ' + esc(x.reason || '') + '">' + ico('trash') + '</button></span></li>'; }).join('') + '</ul>' : '<p class="muted">No closures planned.</p>') +
      '<p><button type="button" class="btn" data-act="cl-add">' + ico('plus') + 'Add a temporary closure</button></p></section>';
  };
  function hoursSide() { var a = $('#hrs-now'); if (a) a.innerHTML = hoursNowHtml(); var o = $('#ht-out'); if (o) o.innerHTML = testHtml(); }
  ON.ht = function () { S.test = { ymd: $('#ht-date').value, hm: $('#ht-time').value }; $('#ht-out').innerHTML = testHtml(); };
  function showErr(id, msg) { var e = doc.getElementById(id); if (!e) return; e.textContent = msg; e.hidden = !msg; }
  ON.wk = function (el) {
    var i = +el.getAttribute('data-id'), fs = $('.day[data-day="' + i + '"]'), ps = $$('.per', fs).map(function (r) { return [$('.per-a', r).value, $('.per-b', r).value]; });
    var err = periodsError(ps); showErr('hw-' + i + '-err', err ? err + ' Not saved yet.' : '');
    if (err) return;
    saved(quietly(function () { return MB.update(function (d) { d.hours.week[i] = sortPeriods(ps); }); }));
    hoursSide();
  };
  A['wk-add'] = function (el) {
    var i = +el.getAttribute('data-id'), cur = MB.draft().hours.week[i] || [], p = nextPeriod(cur);
    if (!p) { showErr('hw-' + i + '-err', 'There is no room left in the day for another period.'); return; }
    saved(MB.update(function (d) { d.hours.week[i] = sortPeriods((d.hours.week[i] || []).concat([p])); }));
  };
  A['wk-del'] = function (el) { var i = +el.getAttribute('data-id'), j = +el.getAttribute('data-i'); saved(MB.update(function (d) { (d.hours.week[i] || []).splice(j, 1); })); };
  ON['wk-closed'] = function (el) {
    var i = +el.getAttribute('data-id');
    if (el.checked) { S.memo['wk' + i] = MB.clone(MB.draft().hours.week[i] || []); saved(MB.update(function (d) { d.hours.week[i] = []; })); }
    else { var back = S.memo['wk' + i] && S.memo['wk' + i].length ? S.memo['wk' + i] : [['08:30', '15:30']]; saved(MB.update(function (d) { d.hours.week[i] = MB.clone(back); })); }
  };
  ON.sv = function (el) {
    var i = +el.getAttribute('data-id'), row = $('.svcw[data-svc="' + i + '"]');
    var s = { menu: $('.sv-m', row).value, days: $$('.sv-d', row).filter(function (c) { return c.checked; }).map(function (c) { return +c.value; }), from: $('.per-a', row).value, to: $('.per-b', row).value };
    var err = !s.from || !s.to ? 'Fill in both times.' : MB.mins(s.to) <= MB.mins(s.from) ? 'The end time has to be after the start time.' : !s.days.length ? 'Choose at least one day.' : '';
    showErr('sv-' + i + '-err', err ? err + ' Not saved yet.' : '');
    if (err) return;
    saved(quietly(function () { return MB.update(function (d) { var x = d.hours.service[i]; if (!x) return; x.menu = s.menu; x.days = s.days; x.from = s.from; x.to = s.to; }); }));
    hoursSide();
  };
  A['sv-add'] = function () { saved(MB.update(function (d) { d.hours.service = d.hours.service || []; d.hours.service.push({ menu: 'lunch', days: [1, 2, 3, 4, 5], from: '11:00', to: '15:30' }); })); };
  A['sv-del'] = function (el) { var i = +el.getAttribute('data-id'); saved(MB.update(function (d) { d.hours.service.splice(i, 1); })); };

  var DAY_NAMES = ['Christmas Day', 'Boxing Day', 'New Year’s Day', 'Special brunch hours', 'Independence Day'];
  function specialDayDlg(id) {
    var d = MB.draft(), src = id ? (d.hours.special || []).filter(function (x) { return x.id === id; })[0] : null;
    var w = src ? { date: src.date, name: src.name || '', closed: !!src.closed || !(src.periods || []).length, periods: MB.clone(src.periods && src.periods.length ? src.periods : [['09:30', '15:30']]), err: '' } : { date: '', name: '', closed: true, periods: [['09:30', '15:30']], err: '' };
    function read() { w.date = $('#sd-date', h.el).value; w.name = $('#sd-name', h.el).value.trim(); w.closed = $('#sd-closed', h.el).checked; if (!w.closed) { var r = $$('.per', h.el).map(function (x) { return [$('.per-a', x).value, $('.per-b', x).value]; }); if (r.length) w.periods = r; } }
    function body() {
      return '<p class="err" id="sd-err" role="alert"' + (w.err ? '' : ' hidden') + '>' + esc(w.err) + '</p>' +
        '<div class="f"><label for="sd-date">Date</label><input type="date" id="sd-date" value="' + esc(w.date) + '"></div>' +
        '<div class="f"><label for="sd-name">What is the day?</label><input type="text" id="sd-name" maxlength="60" value="' + esc(w.name) + '" placeholder="Christmas Day"></div>' +
        '<ul class="lines lines-row">' + DAY_NAMES.map(function (t, i) { return '<li><button type="button" class="linepick" data-act="sd-name" data-i="' + i + '">' + esc(t) + '</button></li>'; }).join('') + '</ul>' +
        '<fieldset class="fs"><legend>Hours that day</legend><label class="chk"><input type="radio" name="sd-mode" id="sd-closed" data-change="sd-mode"' + (w.closed ? ' checked' : '') + '><span>Closed all day</span></label><label class="chk"><input type="radio" name="sd-mode" id="sd-open" data-change="sd-mode"' + (w.closed ? '' : ' checked') + '><span>Open with special hours</span></label>' +
        (w.closed ? '' : '<div class="day-rows">' + perRows(w.periods, 'sd-p', '', 'Special day').map(function (row, j) { return row + '<button type="button" class="icb" data-act="sd-p-del" data-i="' + j + '" aria-label="Remove period ' + (j + 1) + '">' + ico('trash') + '</button></div>'; }).join('') + '</div><button type="button" class="btn btn-sm" data-act="sd-p-add">' + ico('plus') + 'Add a period</button>') + '</fieldset>';
    }
    var h = openDlg({ title: src ? 'Edit special day' : 'Add a holiday or special day', name: 'sd', body: '', foot: '<button type="button" class="btn" data-act="dlg-close">Cancel</button><button type="button" class="btn btn-go" data-act="sd-save">' + (src ? 'Save special day' : 'Add special day') + '</button>' });
    h.set(body()); $('#sd-date', h.el).focus({ preventScroll: true });
    h.acts['sd-name'] = function (el) { read(); w.name = DAY_NAMES[+el.getAttribute('data-i')]; if (/brunch/i.test(w.name)) w.closed = false; h.set(body()); };
    h.acts['sd-mode'] = function () { read(); h.set(body()); };
    h.acts['sd-p-add'] = function () { read(); var p = nextPeriod(w.periods); if (p) w.periods.push(p); h.set(body()); };
    h.acts['sd-p-del'] = function (el) { read(); w.periods.splice(+el.getAttribute('data-i'), 1); if (!w.periods.length) w.closed = true, w.periods = [['09:30', '15:30']]; h.set(body()); };
    h.acts['sd-save'] = function () {
      read(); w.err = '';
      var clash = (MB.draft().hours.special || []).some(function (x) { return x.date === w.date && x.id !== id; });
      if (!w.date) w.err = 'Choose the date.';
      else if (clash) w.err = 'There is already a special day on ' + MB.longDate(w.date) + '. Edit that one instead.';
      else if (!w.closed) w.err = periodsError(w.periods);
      if (w.err) { h.set(body()); return; }
      var rec = { id: id || MB.uid('sd-'), date: w.date, name: w.name || (w.closed ? 'Closed' : 'Special hours'), closed: w.closed, periods: w.closed ? [] : sortPeriods(w.periods) };
      saved(MB.update(function (dd) { dd.hours.special = dd.hours.special || []; var i = dd.hours.special.map(function (x) { return x.id; }).indexOf(rec.id); if (i >= 0) dd.hours.special[i] = rec; else dd.hours.special.push(rec); }));
      S.test = { ymd: rec.date, hm: S.test ? S.test.hm : '10:00' };
      h.close(); render(); toast(src ? 'Special day saved' : 'Special day added');
    };
  }
  A['sd-add'] = function () { specialDayDlg(''); };
  A['sd-edit'] = function (el) { specialDayDlg(el.getAttribute('data-id')); };
  A['sd-del'] = function (el) { var id = el.getAttribute('data-id'); saved(MB.update(function (d) { d.hours.special = (d.hours.special || []).filter(function (x) { return x.id !== id; }); })); toast('Special day removed'); };
  function closureDlg(id) {
    var src = id ? (MB.draft().hours.closures || []).filter(function (x) { return x.id === id; })[0] : null;
    var h = openDlg({
      title: src ? 'Edit temporary closure' : 'Add a temporary closure', name: 'cl', focus: '#cl-from',
      body: '<p class="err" id="cl-err" role="alert" hidden></p><div class="row2"><div class="f"><label for="cl-from">First day closed</label><input type="date" id="cl-from" value="' + esc(src ? src.from : '') + '"></div><div class="f"><label for="cl-to">Last day closed</label><input type="date" id="cl-to" value="' + esc(src ? src.to || src.from : '') + '"></div></div>' +
        '<div class="f"><label for="cl-reason">Reason shown on the website</label><input type="text" id="cl-reason" maxlength="80" value="' + esc(src ? src.reason || '' : '') + '" placeholder="Closed for renovations"></div>',
      foot: '<button type="button" class="btn" data-act="dlg-close">Cancel</button><button type="button" class="btn btn-go" data-act="cl-save">' + (src ? 'Save closure' : 'Add closure') + '</button>'
    });
    h.acts['cl-save'] = function () {
      var from = $('#cl-from', h.el).value, to = $('#cl-to', h.el).value || from, reason = $('#cl-reason', h.el).value.trim(), err = !from ? 'Choose the first day.' : to < from ? 'The last day cannot be before the first day.' : '';
      if (err) { var e = $('#cl-err', h.el); e.textContent = err; e.hidden = false; return; }
      var rec = { id: id || MB.uid('cl-'), from: from, to: to, reason: reason || 'Temporarily closed' };
      saved(MB.update(function (d) { d.hours.closures = d.hours.closures || []; var i = d.hours.closures.map(function (x) { return x.id; }).indexOf(rec.id); if (i >= 0) d.hours.closures[i] = rec; else d.hours.closures.push(rec); }));
      S.test = { ymd: from, hm: S.test ? S.test.hm : '10:00' };
      h.close(); render(); toast(src ? 'Closure saved' : 'Closure added');
    };
  }
  A['cl-add'] = function () { closureDlg(''); };
  A['cl-edit'] = function (el) { closureDlg(el.getAttribute('data-id')); };
  A['cl-del'] = function (el) { var id = el.getAttribute('data-id'); saved(MB.update(function (d) { d.hours.closures = (d.hours.closures || []).filter(function (x) { return x.id !== id; }); })); toast('Closure removed'); };

  /* ================= Specials ================= */
  function spStateHtml() {
    var d = MB.draft(), live = MB.live(), sl = specialLine(d, live), ls = specialLine(live, live);
    return '<p class="state state-' + sl.state + '"><strong>' + sl.word + '.</strong> ' + esc(sl.rest) + '</p>' +
      (sl.unpublished ? '<p class="hint">That is your draft. On the website now: ' + esc(ls.word.toLowerCase()) + (ls.state !== 'off' && live.special && live.special.title ? ', ' + esc(live.special.title) : '') + '.</p>' : '') +
      '<p class="hint">A special with a last day drops off the website by itself once that day has passed in Nassau.</p>';
  }
  function spPubNote() { var n = diffDocs(MB.live(), MB.draft()).filter(function (c) { return c.area !== 'Brunch special'; }).length; return n ? 'Publishing also sends ' + plural(n, 'other unpublished change') + '.' : MB.dirty() ? 'Nothing is on the website until you publish.' : 'The website already matches what you see here.'; }
  function spDoneHtml() { return S.spDone ? '<div class="done" role="status">' + ico('check') + '<div><p><strong>Published at ' + esc(S.spDone) + ' Nassau time.</strong> The phone is now showing the live website.</p><p><a class="btn btn-sm" href="brunch/" target="_blank" rel="noopener">' + ico('ext') + 'Open the brunch page</a></p></div></div>' : ''; }
  function spFormHtml() {
    var s = MB.draft().special || {};
    return '<div id="sp-state" class="sp-state">' + spStateHtml() + '</div>' +
      '<label class="chk chk-big"><input type="checkbox" id="sp-on" data-bind="special.on"' + (s.on ? ' checked' : '') + '><span>Show the special on the website</span></label>' +
      '<p><button type="button" class="btn" data-act="sp-dish">' + ico('menu') + 'Use a dish from the brunch menu</button></p>' +
      '<div class="f"><label for="sp-title">Name of the special</label><input type="text" id="sp-title" maxlength="60" data-bind="special.title" value="' + esc(s.title || '') + '"></div>' +
      '<div class="f"><label for="sp-desc">Description</label><textarea id="sp-desc" rows="3" maxlength="240" data-bind="special.desc">' + esc(s.desc || '') + '</textarea></div>' +
      '<div class="row2"><div class="f"><label for="sp-price">Price in dollars</label><div class="moneyin"><span aria-hidden="true">$</span><input type="number" id="sp-price" inputmode="decimal" min="0" step="0.5" data-bind="special.price" data-type="num" value="' + esc(s.price == null ? '' : s.price) + '"></div></div>' +
      '<div class="f"><label for="sp-tag">Small label</label><input type="text" id="sp-tag" maxlength="30" data-bind="special.tag" value="' + esc(s.tag || '') + '" placeholder="This weekend"></div></div>' +
      '<fieldset class="fs"><legend>Photograph</legend><div class="photo-row">' + (MB.photo(s.photo, '', true) ? '<img class="arch" id="sp-photo-img" src="' + esc(MB.photo(s.photo, '', true)) + '" alt="The photo on the special">' : '<span class="arch th-none" aria-hidden="true">' + ico('photo') + '</span>') + '<div class="photo-a"><button type="button" class="btn" data-act="sp-photo">' + ico('photo') + 'Choose or upload a photo</button><p class="hint">Your own photo is cropped to fit, then saved in this browser.</p></div></div></fieldset>' +
      '<fieldset class="fs"><legend>Schedule</legend><div class="row2"><div class="f"><label for="sp-start">First day <span class="opt">optional</span></label><input type="date" id="sp-start" value="' + esc(s.start || '') + '" data-change="sp-date"></div><div class="f"><label for="sp-end">Last day <span class="opt">optional</span></label><input type="date" id="sp-end" value="' + esc(s.end || '') + '" data-change="sp-date"></div></div>' +
      '<p class="err" id="sp-err" role="alert" hidden></p><div class="g2"><button type="button" class="btn btn-sm" data-act="sp-weekend">This weekend only</button><button type="button" class="btn btn-sm" data-act="sp-nodates">No dates, until I turn it off</button></div></fieldset>' +
      '<div class="sp-pub"><button type="button" class="btn btn-go btn-big" data-act="sp-publish">Publish to the website</button><p class="hint" id="sp-pub-note">' + esc(spPubNote()) + '</p></div>';
  }
  function spFrameSync() {
    var f = $('#sp-iframe'); if (!f) return;
    var want = S.spFrame === 'live' ? 'index.html#brunch' : 'index.html?preview=1#brunch';
    if (f.getAttribute('src') !== want) f.setAttribute('src', want);
    f.setAttribute('title', S.spFrame === 'live' ? 'The live website on a phone' : 'Draft preview of the website on a phone');
    $$('[data-act="sp-frame"]').forEach(function (b) { var on = b.getAttribute('data-id') === S.spFrame; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    $$('[data-act="sp-tab"]').forEach(function (b) { var on = b.getAttribute('data-id') === S.spTab; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    $('#sp-root').setAttribute('data-tab', S.spTab);
    $('#sp-frame-note').textContent = S.spFrame === 'live' ? 'This is the published website, what visitors see now.' : 'Your draft. It updates as you type, and visitors do not see it yet.';
    $('#sp-done').innerHTML = spDoneHtml();
  }
  V.specials = function (root) {
    if (!$('#sp-root', root)) {
      root.innerHTML = '<div class="vh"><h1 class="h1">Weekend brunch special</h1><p class="lede">The dish at the top of the brunch section on the homepage and on the brunch page. Write it, check it on the phone, publish.</p></div>' +
        '<div id="sp-done"></div>' +
        '<div class="seg sp-switch" role="group" aria-label="Show"><button type="button" class="seg-b" data-act="sp-tab" data-id="edit">Edit</button><button type="button" class="seg-b" data-act="sp-tab" data-id="preview">Phone preview</button></div>' +
        '<div id="sp-root" class="sp" data-tab="edit"><div id="sp-form" class="sp-form"></div>' +
        '<aside class="sp-prev" aria-label="The website on a phone"><div class="seg" role="group" aria-label="Which version"><button type="button" class="seg-b" data-act="sp-frame" data-id="draft">Draft preview</button><button type="button" class="seg-b" data-act="sp-frame" data-id="live">Live site</button></div>' +
        '<div class="phone"><iframe id="sp-iframe" title="Draft preview of the website on a phone"></iframe></div><p class="hint" id="sp-frame-note"></p></aside></div>';
      $('#sp-iframe').addEventListener('load', function () { alignFrame(this, '#brunch .special, .special'); });
    }
    $('#sp-form').innerHTML = spFormHtml();
    spFrameSync();
  };
  AFTER.specials = function () {
    if (S.spDone && MB.dirty()) { S.spDone = null; S.spFrame = 'draft'; spFrameSync(); }
    var st = $('#sp-state'); if (st) st.innerHTML = spStateHtml();
    var n = $('#sp-pub-note'); if (n) n.textContent = spPubNote();
  };
  A['sp-tab'] = function (el) { S.spTab = el.getAttribute('data-id'); spFrameSync(); };
  A['sp-frame'] = function (el) { S.spFrame = el.getAttribute('data-id'); spFrameSync(); };
  function spEdited() { if (S.spDone) { S.spDone = null; } S.spFrame = 'draft'; }
  ON['sp-date'] = function () {
    var a = $('#sp-start').value, b = $('#sp-end').value, err = a && b && b < a ? 'The last day cannot be before the first day. Not saved yet.' : '';
    showErr('sp-err', err); if (err) return;
    saved(quietly(function () { return MB.update(function (d) { d.special.start = a; d.special.end = b; }); }));
    AFTER.specials();
  };
  A['sp-weekend'] = function () {
    var n = MB.nas(), sat = n.dow === 0 ? MB.addDays(n.ymd, -1) : MB.addDays(n.ymd, 6 - n.dow), sun = MB.addDays(sat, 1);
    spEdited(); saved(MB.update(function (d) { d.special.start = sat; d.special.end = sun; d.special.on = true; if (!d.special.tag) d.special.tag = 'This weekend'; }));
    toast('Scheduled for ' + MB.shortDate(sat) + ' and ' + MB.shortDate(sun));
  };
  A['sp-nodates'] = function () { spEdited(); saved(MB.update(function (d) { d.special.start = ''; d.special.end = ''; })); };
  A['sp-photo'] = function () {
    photoDlg({ title: 'Photo for the special', current: MB.draft().special.photo, frame: '4:5', onPick: function (ref) { spEdited(); saved(MB.update(function (d) { d.special.photo = ref; })); toast('Photo changed'); } });
  };
  A['sp-dish'] = function () {
    pickItem({ title: 'Use a dish from the brunch menu', menu: 'brunch', hint: 'Fills in the name, description, price and photo. You can change any of it afterwards.', onPick: function (id) {
      var f = MB.find(MB.draft(), id); if (!f) return;
      spEdited(); saved(MB.update(function (d) { var s = d.special, it = f.item; s.title = it.n; s.desc = it.d || ''; s.price = MB.fromPrice(it); if (it.photo) s.photo = it.photo; s.item = it.id; s.on = true; }));
      toast('Filled in from ' + f.item.n);
    } });
  };
  A['sp-publish'] = function () {
    var s = MB.draft().special || {};
    if (s.on && !String(s.title || '').trim()) { showErr('sp-err', 'Give the special a name before you publish it.'); $('#sp-title').focus(); return; }
    if (s.start && s.end && s.end < s.start) { showErr('sp-err', 'The last day cannot be before the first day.'); return; }
    if (!publishNow()) return;
    S.spDone = nowLabel(); S.spFrame = 'live'; if (!wide()) S.spTab = 'preview';
    render(); var dn = $('#sp-done'); if (dn && dn.firstChild) dn.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  };

  /* ================= Catering ================= */
  var INQ = [['new', 'New'], ['contacted', 'Contacted'], ['quoted', 'Quoted'], ['confirmed', 'Confirmed'], ['declined', 'Declined']];
  function inqWord(s) { var x = INQ.filter(function (i) { return i[0] === s; })[0]; return x ? x[1] : 'New'; }
  function inqById(id) { return MB.ops().inquiries.filter(function (q) { return q.id === id; })[0] || null; }
  function estTotals(lines) {
    var sub = 0; (lines || []).forEach(function (l) { sub += (+l.p || 0) * (+l.qty || 0); });
    var vat = Math.round(sub * MB.VAT * 100) / 100, total = Math.round((sub + vat) * 100) / 100;
    return { sub: sub, vat: vat, total: total, deposit: Math.round(total * 50) / 100 };
  }
  function cateringOptions() {
    var m = MB.menu(MB.live(), 'catering'), out = [];
    if (m) m.sections.forEach(function (s) { s.items.forEach(function (it) { if (it.v && it.v.length) it.v.forEach(function (v) { out.push({ n: it.n + ', ' + v[0], p: +v[1] }); }); else if (it.p != null) out.push({ n: it.n, p: +it.p }); }); });
    return out;
  }
  function estimateHtml(q) {
    var lines = q.estimate || [], t = estTotals(lines), opts = cateringOptions(), terms = MB.live().cateringTerms || '';
    return '<section class="est" aria-labelledby="est-h"><h3 class="h2" id="est-h">Sample estimate <span class="demo-tag">Demo</span></h3><p class="flag">' + ico('stop') + '<span><strong>Sample estimate. Not sent to the customer.</strong> Nothing here emails, texts or charges anyone.</span></p>' +
      (lines.length ? '<ul class="est-lines">' + lines.map(function (l, i) {
        var n = esc(l.n);
        return '<li><span class="est-n">' + n + '<small>' + esc(money(l.p)) + ' each</small></span><span class="qty"><button type="button" class="icb" data-act="est-minus" data-i="' + i + '" aria-label="One fewer ' + n + '"' + (l.qty <= 1 ? ' aria-disabled="true"' : '') + '>' + ico('minus') + '</button><output aria-label="Quantity of ' + n + '">' + (+l.qty || 0) + '</output><button type="button" class="icb" data-act="est-plus" data-i="' + i + '" aria-label="One more ' + n + '">' + ico('plus') + '</button></span><span class="est-t">' + esc(money2((+l.p || 0) * (+l.qty || 0))) + '</span><button type="button" class="icb" data-act="est-del" data-i="' + i + '" aria-label="Remove ' + n + '">' + ico('trash') + '</button></li>';
      }).join('') + '</ul>' : '<p class="empty">No lines yet.</p>') +
      ((q.platter || []).length && !lines.length ? '<p><button type="button" class="btn" data-act="est-platter">Start from the platter list they built</button></p>' : '') +
      '<div class="est-add"><div class="f"><label for="est-item">Add from the catering menu</label><select id="est-item">' + opts.map(function (o, i) { return '<option value="' + i + '">' + esc(o.n + ' · ' + money(o.p)) + '</option>'; }).join('') + '</select></div><button type="button" class="btn" data-act="est-add">' + ico('plus') + 'Add line</button></div>' +
      '<div class="est-add est-custom"><div class="f"><label for="est-cn">Custom line</label><input type="text" id="est-cn" maxlength="80" placeholder="Delivery to Sandyport"></div><div class="f"><label for="est-cp">Price</label><div class="moneyin"><span aria-hidden="true">$</span><input type="number" id="est-cp" inputmode="decimal" min="0" step="0.5"></div></div><button type="button" class="btn" data-act="est-custom">' + ico('plus') + 'Add custom line</button></div><p class="err" id="est-err" role="alert" hidden></p>' +
      '<dl class="totals"><div><dt>Subtotal</dt><dd id="est-sub">' + esc(money2(t.sub)) + '</dd></div><div><dt>VAT ' + Math.round(MB.VAT * 100) + '%</dt><dd>' + esc(money2(t.vat)) + '</dd></div><div class="totals-t"><dt>Total</dt><dd id="est-total">' + esc(money2(t.total)) + '</dd></div><div><dt>50% deposit to confirm</dt><dd id="est-dep">' + esc(money2(t.deposit)) + '</dd></div></dl>' +
      (terms ? '<p class="hint">' + esc(terms) + '</p>' : '') +
      '<div class="g2"><button type="button" class="btn" data-act="est-print"' + (lines.length ? '' : ' aria-disabled="true"') + '>' + ico('print') + 'Print estimate</button><button type="button" class="btn" data-act="est-copy"' + (lines.length ? '' : ' aria-disabled="true"') + '>' + ico('copy') + 'Copy estimate</button></div></section>';
  }
  function inqDetail(q) {
    var id = esc(q.id), pl = q.platter || [], pt = estTotals(pl);
    function row(k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; }
    return '<p class="cat-back"><a class="lnk" href="#catering">' + ico('back') + 'All inquiries</a></p>' +
      '<header class="inq-h"><h2 class="h2">' + esc(q.name || 'Inquiry') + ' <span class="demo-tag">Demo</span></h2><p class="muted">' + id + ' · received ' + esc(q.receivedAt ? (dayOf(q.receivedAt) || 'today') + ' at ' + tOf(q.receivedAt) : 'earlier') + '</p></header>' +
      '<div class="f f-status"><label for="inq-status">Status</label><select id="inq-status" data-change="inq-status">' + INQ.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === (q.status || 'new') ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select></div>' +
      '<dl class="facts">' + row('Event date', q.date ? esc(MB.longDate(q.date)) : '') + row('Guests', q.guests ? esc(q.guests) : '') + row('Occasion', esc(q.occasion || '')) + row('Budget', esc(q.budget || '')) +
        row('Contact', [q.email, q.phone].filter(Boolean).map(esc).join('<br>')) + row('Food preferences', esc(q.prefs || '')) + row('Requests', esc(q.notes || '')) + '</dl>' +
      '<h3 class="h3">The platter list they built</h3>' + (pl.length ? '<ul class="plist">' + pl.map(function (l) { return '<li><span>' + (+l.qty || 1) + ' × ' + esc(l.n) + '</span><span>' + esc(money2((+l.p || 0) * (+l.qty || 1))) + '</span></li>'; }).join('') + '<li class="plist-t"><span>Before VAT</span><span>' + esc(money2(pt.sub)) + '</span></li></ul>' : '<p class="muted">They did not pick any platters.</p>') +
      '<div class="f"><label for="inq-notes">Internal notes <span class="opt" id="inq-saved">only staff see these</span></label><textarea id="inq-notes" rows="3" data-on="inq-notes" maxlength="1000">' + esc(q.internal || '') + '</textarea></div>' +
      '<div id="est">' + estimateHtml(q) + '</div>';
  }
  V.catering = function (root) {
    var all = MB.ops().inquiries, list = all.filter(function (q) { return S.inqFilter === 'all' || (q.status || 'new') === S.inqFilter; });
    var cur = S.inq ? inqById(S.inq) : (wide() ? list[0] || null : null);
    S.inqShown = cur ? cur.id : '';
    root.innerHTML =
      '<div class="vh"><h1 class="h1">Catering inquiries</h1><p class="lede">Requests from the catering page. <strong>These are sample inquiries.</strong> In production each one would also arrive by email.</p></div>' +
      '<div class="cat' + (S.inq && cur ? ' has-cur' : '') + '"><div class="cat-list"><div class="f"><label for="inq-filter">Show</label><select id="inq-filter" data-change="inq-filter"><option value="all"' + (S.inqFilter === 'all' ? ' selected' : '') + '>All inquiries (' + all.length + ')</option>' + INQ.map(function (s) { var n = all.filter(function (q) { return (q.status || 'new') === s[0]; }).length; return '<option value="' + s[0] + '"' + (S.inqFilter === s[0] ? ' selected' : '') + '>' + s[1] + ' (' + n + ')</option>'; }).join('') + '</select></div>' +
      (list.length ? '<ul class="inqs">' + list.map(function (q) { return '<li><a class="inq' + (cur && cur.id === q.id ? ' is-on' : '') + '" href="#catering/' + encodeURIComponent(q.id) + '"' + (cur && cur.id === q.id ? ' aria-current="true"' : '') + '><span class="inq-n">' + esc(q.name || 'Inquiry') + '</span><span class="inq-m">' + esc(q.occasion || 'Event') + ' · ' + esc(plural(+q.guests || 0, 'guest')) + ' · ' + esc(q.date ? MB.shortDate(q.date) : 'no date') + '</span><span class="inq-s"><span class="dot dot-inq-' + esc(q.status || 'new') + '"></span>' + inqWord(q.status) + '</span></a></li>'; }).join('') + '</ul>' : '<p class="empty">No inquiries with that status.</p>') +
      '</div><div class="cat-detail" id="cat-detail">' + (cur ? inqDetail(cur) : '<p class="empty cat-none">Choose an inquiry to see the details.</p>') + '</div></div>';
  };
  ON['inq-filter'] = function (el) { S.inqFilter = el.value; render(); };
  ON['inq-status'] = function (el) { var id = S.inqShown; if (!id) return; MB.setInquiry(id, { status: el.value }); toast('Status changed to ' + inqWord(el.value).toLowerCase()); };
  var notesT = 0;
  ON['inq-notes'] = function (el) {
    var id = S.inqShown, v = el.value, tag = $('#inq-saved'); if (tag) tag.textContent = 'saving';
    clearTimeout(notesT); notesT = setTimeout(function () { quietly(function () { MB.setInquiry(id, { internal: v }); }); var t = $('#inq-saved'); if (t) t.textContent = 'saved ' + nowLabel(); }, 400);
  };
  function estChange(fn, keep) {
    var q = inqById(S.inqShown); if (!q) return;
    var lines = MB.clone(q.estimate || []); if (fn(lines) === false) return;
    quietly(function () { MB.setInquiry(q.id, { estimate: lines }); });
    var box = $('#est'), key = fkey(doc.activeElement), sel = $('#est-item') ? $('#est-item').value : null;
    box.innerHTML = estimateHtml(inqById(q.id));
    if (sel != null && $('#est-item')) $('#est-item').value = sel;
    var el = key && $(key, box); if (el) el.focus({ preventScroll: true }); else if (keep) { var k = $(keep, box); if (k) k.focus({ preventScroll: true }); }
  }
  function addLine(lines, n, p) { var hit = lines.filter(function (l) { return l.n === n && +l.p === +p; })[0]; if (hit) hit.qty = (+hit.qty || 0) + 1; else lines.push({ n: n, p: +p, qty: 1 }); }
  A['est-add'] = function () { var o = cateringOptions()[+$('#est-item').value]; if (!o) return; estChange(function (l) { addLine(l, o.n, o.p); }); toast('Line added'); };
  A['est-custom'] = function () {
    var n = $('#est-cn').value.trim(), p = $('#est-cp').value;
    if (!n || p === '' || isNaN(+p) || +p < 0) { showErr('est-err', 'A custom line needs a name and a price.'); return; }
    estChange(function (l) { addLine(l, n, +p); }, '#est-cn'); toast('Line added');
  };
  A['est-platter'] = function () { var q = inqById(S.inqShown); if (!q) return; estChange(function (l) { (q.platter || []).forEach(function (x) { l.push({ n: x.n, p: +x.p || 0, qty: +x.qty || 1 }); }); }, '#est-item'); };
  A['est-plus'] = function (el) { var i = +el.getAttribute('data-i'); estChange(function (l) { if (!l[i]) return false; l[i].qty = (+l[i].qty || 0) + 1; }); };
  A['est-minus'] = function (el) { var i = +el.getAttribute('data-i'); estChange(function (l) { if (!l[i] || l[i].qty <= 1) return false; l[i].qty -= 1; }); };
  A['est-del'] = function (el) { var i = +el.getAttribute('data-i'); estChange(function (l) { l.splice(i, 1); }, '#est-item'); };
  function estimateText(q) {
    var t = estTotals(q.estimate || []), L = [];
    L.push('Mi & B’s Deli & Bistro — sample catering estimate'); L.push(q.name || ''); if (q.date) L.push('Event: ' + MB.longDate(q.date) + (q.guests ? ', ' + q.guests + ' guests' : '')); L.push('');
    (q.estimate || []).forEach(function (l) { L.push(l.qty + ' × ' + l.n + ' @ ' + money(l.p) + ' = ' + money2(l.p * l.qty)); });
    L.push(''); L.push('Subtotal ' + money2(t.sub)); L.push('VAT ' + Math.round(MB.VAT * 100) + '% ' + money2(t.vat)); L.push('Total ' + money2(t.total)); L.push('50% deposit to confirm ' + money2(t.deposit));
    var terms = MB.live().cateringTerms; if (terms) { L.push(''); L.push(terms); }
    L.push(''); L.push('Sample estimate. Not sent to the customer.');
    return L.join('\n');
  }
  A['est-copy'] = function () {
    var q = inqById(S.inqShown); if (!q) return; var text = estimateText(q);
    function fallback() { var ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'vh-only'; doc.body.appendChild(ta); ta.select(); var ok = false; try { ok = doc.execCommand('copy'); } catch (e) {} ta.remove(); toast(ok ? 'Copied' : 'Copying is blocked in this browser. Print it instead.', { bad: !ok }); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast('Copied'); }, fallback); else fallback();
  };
  A['est-print'] = function () {
    var q = inqById(S.inqShown); if (!q) return; var t = estTotals(q.estimate || []), terms = MB.live().cateringTerms || '';
    setPrint('estimate', '<div class="p-est"><img class="p-logo" src="assets/img/logo.webp" alt="Mi &amp; B’s Deli &amp; Bistro"><h1>Catering estimate</h1><p class="p-flag">Sample estimate. Not sent to the customer.</p>' +
      '<p><strong>' + esc(q.name || '') + '</strong><br>' + (q.date ? esc(MB.longDate(q.date)) : '') + (q.guests ? ' · ' + esc(q.guests) + ' guests' : '') + (q.occasion ? ' · ' + esc(q.occasion) : '') + '</p>' +
      '<table><thead><tr><th>Item</th><th>Qty</th><th>Each</th><th>Amount</th></tr></thead><tbody>' + (q.estimate || []).map(function (l) { return '<tr><td>' + esc(l.n) + '</td><td>' + (+l.qty || 0) + '</td><td>' + esc(money2(l.p)) + '</td><td>' + esc(money2(l.p * l.qty)) + '</td></tr>'; }).join('') + '</tbody>' +
      '<tfoot><tr><td colspan="3">Subtotal</td><td>' + esc(money2(t.sub)) + '</td></tr><tr><td colspan="3">VAT ' + Math.round(MB.VAT * 100) + '%</td><td>' + esc(money2(t.vat)) + '</td></tr><tr class="p-total"><td colspan="3">Total</td><td>' + esc(money2(t.total)) + '</td></tr><tr><td colspan="3">50% deposit to confirm</td><td>' + esc(money2(t.deposit)) + '</td></tr></tfoot></table>' +
      (terms ? '<p>' + esc(terms) + '</p>' : '') + '<p class="p-small">Prepared ' + esc(MB.longDate(MB.nas().ymd)) + ' in the Island Desk demo.</p></div>');
    toast('Printing estimate'); window.print();
  };

  /* ================= Website ================= */
  var SLOTS = [['heroPhoto', 'Hero', 'The big photo at the top of the homepage', '3:2'], ['stayPhoto', 'Dine in', 'Beside the invitation to stay for a meal', '4:5'], ['goPhoto', 'To go', 'Beside the order for pickup invitation', '4:5'], ['brunchPhoto', 'Brunch', 'The weekend brunch section', '4:5'], ['cocktailPhoto', 'Cocktails', 'The drinks section', '4:5'], ['storyPhoto', 'Our story', 'The story section', '4:5']];
  var QRS = [['menus/breakfast/', 'Breakfast menu', 'breakfast'], ['menus/brunch/', 'Brunch menu', 'brunch-menu'], ['menus/lunch/', 'Lunch menu', 'lunch'], ['menus/dinner/', 'Dinner menu', 'dinner'], ['menus/drinks/', 'Drinks menu', 'drinks'], ['menus/catering/', 'Catering menu', 'catering'], ['brunch/', 'Weekend brunch', 'brunch'], ['takeaway/', 'Order for pickup', 'takeaway']];
  var SITE = new URL('.', location.href.split(/[?#]/)[0]).href, qrCache = {};
  function qrMake(url) {
    if (qrCache[url]) return qrCache[url];
    var q = window.qrcode(0, 'M'); q.addData(url); q.make();
    var n = q.getModuleCount(), m = 4, size = n + m * 2, d = '', r, c;
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" width="' + size * 8 + '" height="' + size * 8 + '" shape-rendering="crispEdges"><rect width="' + size + '" height="' + size + '" fill="#ffffff"/><path d="' + d + '" fill="#133C48"/></svg>';
    var k = Math.max(4, Math.floor(1024 / size)), cv = doc.createElement('canvas'); cv.width = cv.height = size * k;
    var x = cv.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#133C48';
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect((c + m) * k, (r + m) * k, k, k);
    return (qrCache[url] = { svg: svg, svgUrl: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), png: cv.toDataURL('image/png'), modules: n });
  }
  function field(id, label, path, val, o) {
    o = o || {};
    return '<div class="f"><label for="' + id + '">' + label + (o.opt ? ' <span class="opt">optional</span>' : '') + '</label>' + (o.area ? '<textarea id="' + id + '" rows="' + o.area + '" data-bind="' + path + '"' + (o.max ? ' maxlength="' + o.max + '"' : '') + '>' + esc(val || '') + '</textarea>' : '<input type="' + (o.type || 'text') + '" id="' + id + '" data-bind="' + path + '" value="' + esc(val || '') + '"' + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + ' autocomplete="off">') + (o.hint ? '<p class="hint">' + o.hint + '</p>' : '') + '</div>';
  }
  V.website = function (root) {
    var d = MB.draft(), hm = d.home || {}, b = d.biz || {}, an = d.announce || {}, so = b.social || {}, addr = b.addr || [];
    root.innerHTML =
      '<div class="vh"><h1 class="h1">Website</h1><p class="lede">The words, photographs and contact details on the public site. Saved to your draft as you type; publish when it reads right.</p></div>' +
      '<section class="sec" aria-labelledby="ws-hero"><h2 class="h2" id="ws-hero">Homepage headline</h2><div class="row2">' + field('ws-l1', 'First line', 'home.heroLine1', hm.heroLine1, { max: 40 }) + field('ws-l2', 'Second line', 'home.heroLine2', hm.heroLine2, { max: 40 }) + '</div>' + field('ws-sub', 'Words under the headline', 'home.heroSub', hm.heroSub, { area: 2, max: 200 }) + '<p><button type="button" class="btn btn-sm" data-act="ws-preview">' + ico('eye') + 'Preview the homepage</button></p></section>' +
      '<section class="sec" aria-labelledby="ws-photos"><h2 class="h2" id="ws-photos">Homepage photography</h2><ul class="slots">' + SLOTS.map(function (s) { return '<li class="slot">' + thumb(hm[s[0]], 'slot-img', '') + '<div class="slot-b"><h3 class="h3">' + s[1] + '</h3><p class="muted">' + s[2] + '</p><button type="button" class="btn btn-sm" data-act="ws-photo" data-id="' + s[0] + '" aria-label="Change the ' + s[1].toLowerCase() + ' photo">Change photo</button></div></li>'; }).join('') + '</ul></section>' +
      '<section class="sec" aria-labelledby="ws-an"><h2 class="h2" id="ws-an">Announcement banner</h2><label class="chk"><input type="checkbox" id="ws-an-on" data-bind="announce.on"' + (an.on ? ' checked' : '') + '><span>Show the banner across the top of every page</span></label>' + field('ws-an-text', 'Banner words', 'announce.text', an.text, { max: 120 }) + '<div class="f"><label for="ws-an-link">Tapping it opens</label><select id="ws-an-link" data-bind="announce.link">' + linkOptions(an.link) + '</select></div></section>' +
      '<section class="sec" aria-labelledby="ws-promo"><h2 class="h2" id="ws-promo">Promotion block</h2><label class="chk"><input type="checkbox" id="ws-promo-on" data-bind="home.promoOn"' + (hm.promoOn ? ' checked' : '') + '><span>Show the promotion on the homepage</span></label>' + field('ws-promo-t', 'Title', 'home.promoTitle', hm.promoTitle, { max: 60 }) + field('ws-promo-x', 'Words', 'home.promoText', hm.promoText, { area: 2, max: 200 }) + '<div class="f"><label for="ws-promo-l">The button opens</label><select id="ws-promo-l" data-bind="home.promoLink">' + linkOptions(hm.promoLink) + '</select></div></section>' +
      '<section class="sec" aria-labelledby="ws-biz"><h2 class="h2" id="ws-biz">Contact information</h2><div class="row2">' + field('ws-phone', 'Phone', 'biz.phone', b.phone, { type: 'tel', max: 30 }) + field('ws-email', 'Email', 'biz.email', b.email, { type: 'email', max: 80 }) + '</div>' +
        '<fieldset class="fs"><legend>Address</legend>' + [0, 1, 2].map(function (i) { return '<div class="f"><label class="vh-only" for="ws-addr' + i + '">Address line ' + (i + 1) + '</label><input type="text" id="ws-addr' + i + '" data-bind="biz.addr.' + i + '" value="' + esc(addr[i] || '') + '" maxlength="80" autocomplete="off"></div>'; }).join('') + '</fieldset>' +
        field('ws-pickup', 'Pickup instructions', 'biz.pickup', b.pickup, { area: 2, max: 240, hint: 'Shown at checkout and on the order confirmation.' }) + field('ws-pay', 'Payment line', 'biz.payment', b.payment, { max: 120 }) + field('ws-check', 'Note about the check', 'biz.checkNote', b.checkNote, { area: 2, max: 240 }) + '</section>' +
      '<section class="sec" aria-labelledby="ws-social"><h2 class="h2" id="ws-social">Social links</h2>' + field('ws-ig', 'Instagram', 'biz.social.instagram', so.instagram, { type: 'url', opt: 1 }) + field('ws-fb', 'Facebook', 'biz.social.facebook', so.facebook, { type: 'url', opt: 1 }) + field('ws-tt', 'TikTok', 'biz.social.tiktok', so.tiktok, { type: 'url', opt: 1 }) + '</section>' +
      '<section class="sec" aria-labelledby="ws-qr"><h2 class="h2" id="ws-qr">QR codes for tables and flyers</h2><p class="hint">Each code opens a page of this website. They point at wherever this preview is hosted, so download them again once the site is on the restaurant’s own address.</p><ul class="qrs">' +
      QRS.map(function (q, i) {
        var url = SITE + q[0], qr = qrMake(url), file = 'mi-and-bs-qr-' + q[2];
        return '<li class="qr" data-qr="' + i + '"><div class="qr-code" role="img" aria-label="QR code for the ' + q[1].toLowerCase() + '">' + qr.svg + '</div><div class="qr-b"><h3 class="h3">' + q[1] + '</h3><p class="qr-url">' + esc(url) + '</p><div class="qr-a"><a class="btn btn-sm" data-qr-png href="' + qr.png + '" download="' + file + '.png">' + ico('download') + 'Download PNG</a><a class="btn btn-sm" data-qr-svg href="' + qr.svgUrl + '" download="' + file + '.svg">' + ico('download') + 'Download SVG</a></div><label class="chk"><input type="checkbox" class="qr-pick" value="' + i + '" checked><span>Include in table cards</span></label></div></li>';
      }).join('') + '</ul><p><button type="button" class="btn" data-act="qr-print">' + ico('print') + 'Print table cards</button></p></section>';
  };
  A['ws-preview'] = function () { previewDlg('index.html'); };
  A['ws-photo'] = function (el) {
    var k = el.getAttribute('data-id'), s = SLOTS.filter(function (x) { return x[0] === k; })[0]; if (!s) return;
    photoDlg({ title: s[1] + ' photo', current: (MB.draft().home || {})[k], frame: s[3], wide: true, onPick: function (ref) { saved(MB.update(function (d) { d.home[k] = ref; })); toast('Photo changed'); } });
  };
  A['qr-print'] = function () {
    var picks = $$('.qr-pick').filter(function (c) { return c.checked; }).map(function (c) { return QRS[+c.value]; });
    if (!picks.length) { toast('Tick at least one code to print.', { bad: true }); return; }
    setPrint('cards', '<div class="p-cards">' + picks.map(function (q) { var url = SITE + q[0]; return '<div class="p-card"><img class="p-logo" src="assets/img/logo.webp" alt="Mi &amp; B’s Deli &amp; Bistro"><p class="p-scan">Scan for</p><p class="p-what">' + esc(q[1]) + '</p>' + qrMake(url).svg + '<p class="p-url">' + esc(url.replace(/^https?:\/\//, '')) + '</p></div>'; }).join('') + '</div>');
    toast('Printing ' + plural(picks.length, 'table card')); window.print();
  };

  /* ================= store events, clock tick, boot ================= */
  MB.on(function (t) {
    if (t === 'cart') return;
    if (t === 'ops' || t === 'live') noteOrders();
    chrome();
    if (quiet) return;
    if (t === 'ops' && ['home', 'orders', 'catering'].indexOf(S.view) < 0) return;
    if (t === 'media' && S.view !== 'website' && S.view !== 'specials') return;
    softRender();
  });
  setInterval(function () {
    clock();
    $$('[data-rel]').forEach(function (el) { var r = rel(el.getAttribute('data-rel')); el.textContent = el.hasAttribute('data-relplain') ? r : '(' + r + ')'; if (el.classList.contains('rel')) el.classList.toggle('is-late', / late$/.test(r)); });
    if (S.view === 'home' && !dlgs.length) softRender();
    if (S.view === 'hours') { var a = $('#hrs-now'); if (a) a.innerHTML = hoursNowHtml(); }
    if (S.view === 'specials') { var st = $('#sp-state'); if (st) st.innerHTML = spStateHtml(); }
  }, 30000);
  window.addEventListener('hashchange', route);
  var wasWide = wide();
  window.addEventListener('resize', function () { var w = wide(); if (w !== wasWide) { wasWide = w; if (S.view === 'catering') softRender(); } });
  window.IslandDesk = { changes: function () { return diffDocs(MB.live(), MB.draft()); }, site: SITE };
  noteOrders(true);
  route();
})();
