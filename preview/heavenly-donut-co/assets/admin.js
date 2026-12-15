/* The Heavenly Donut Co. concept: owner and staff dashboard.
   Reads and writes the same browser-local demo store as the public site (store.js),
   so a change made here shows up on the site in another tab straight away.

   House rules in this file:
   - Views are lists and one-tap actions. Every form lives in the drawer, so a live
     re-render behind it never touches something the user is typing.
   - Every bit of user-entered text goes through E() before it reaches innerHTML.
   - Operational changes use HD.update / HD.setStatus / HD.addNote / HD.addInquiry.
     Website content uses HD.editContent (draft, preview, publish). */
(function () {
  'use strict';
  var HD = window.HD;

  function fatal(msg) {
    var f = document.getElementById('fatal'), p = document.getElementById('fatal-msg'), a = document.getElementById('app');
    if (p && msg) p.textContent = msg;
    if (f) f.hidden = false;
    if (a) a.hidden = true;
  }
  if (!HD || !HD.state || typeof HD.art !== 'function') {
    fatal('The dashboard could not load its data files. Check your connection and reload this page.');
    return;
  }

  /* ================= small helpers ================= */
  var E = HD.esc;
  function byId(id) { return document.getElementById(id); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function cut(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }
  function today() { return HD.now().ymd; }
  function hmOf(mins) { return pad(Math.floor(mins / 60)) + ':' + pad(mins % 60); }
  function isYmd(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(HD.parseYmd(s)); }
  /* only ever link out to a normal web address or one of the site's own pages */
  function href(u) { u = String(u || ''); return /^https?:\/\//i.test(u) || /^[a-z0-9-]+\.html([?#][^\s"'<>]*)?$/i.test(u) ? E(u) : '#'; }
  function isUrl(s) { return /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(s); }
  function locName(id) { var l = HD.loc(id); return l ? l.name : id; }
  function locShort(id) { var l = HD.loc(id); return l ? l.short : id; }
  function slug(s) { return String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  /* ---- icons: one family, 1.75px stroke ---- */
  var ICON = {
    overview: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10.5V19h12v-8.500"/><path d="M10 19v-5h4v5"/>',
    menu: '<circle cx="12" cy="12" r="8.250"/><circle cx="12" cy="12" r="2.600"/><path d="M8 7.500l.6 1M15.500 7l-.7 1M17 13.500l-1.100-.3M8.500 16.500l.8-.9"/>',
    truck: '<path d="M3 7h11v9.500H3z"/><path d="M14 10h4l3 3v3.500h-7z"/><circle cx="7.500" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>',
    pin: '<path d="M12 21s-6.500-5.600-6.500-10.500a6.500 6.500 0 0 1 13 0C18.500 15.400 12 21 12 21z"/><circle cx="12" cy="10.500" r="2.300"/>',
    site: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M3.500 9.500h17M7 13.500h6M7 16h9"/>',
    inbox: '<path d="M4 13l2.500-7h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4.500l1 2.500h5l1-2.500H20"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/><path d="M10.500 10.500v6M13.500 10.500v6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    phone: '<path d="M6.500 4h3l1.500 4-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4.500 6a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="M4 7.500l8 6 8-6"/>',
    eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    eyeoff: '<path d="M4 4l16 16"/><path d="M9.800 5.800A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a16 16 0 0 1-3 3.700M6.300 7.600A16 16 0 0 0 2.500 12S6 18.500 12 18.500a9 9 0 0 0 3.400-.7"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    cal: '<rect x="3.500" y="5" width="17" height="15" rx="2"/><path d="M3.500 9.500h17M8 3v4M16 3v4"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.500M12 17.200v.3"/>',
    left: '<path d="M14.500 6l-6 6 6 6"/>',
    right: '<path d="M9.500 6l6 6-6 6"/>',
    image: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.600"/><path d="M4 17l5-4.500 3.500 3 3-2.500 5 4"/>',
    horn: '<path d="M4 10v4h3l7 4V6l-7 4z"/><path d="M17.500 9.500a4 4 0 0 1 0 5"/>',
    note: '<path d="M6 4h9l4 4v12H6z"/><path d="M15 4v4h4M9 12.500h7M9 16h5"/>',
    reset: '<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400"/><path d="M4 4.500v4h4"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.700v.3"/>',
    star: '<path d="M12 4l2.400 5 5.400.7-4 3.800 1 5.400L12 16.300 7.200 18.900l1-5.400-4-3.800 5.400-.7z"/>'
  };
  function ic(name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICON[name] || '') + '</svg>';
  }
  /* the little donut ring used for empty states */
  function ringMark() {
    return '<svg class="ringmark" viewBox="0 0 64 64" width="56" height="56" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="20" fill="none" stroke="#E0A24A" stroke-width="16"/><circle cx="32" cy="32" r="20" fill="none" stroke="#F29BB1" stroke-width="10"/><circle cx="32" cy="32" r="28" fill="none" stroke="#3A2408" stroke-width="2.500"/><circle cx="32" cy="32" r="12" fill="none" stroke="#3A2408" stroke-width="2.500"/><path d="M20 22l3 2M42 20l-2 3M47 34l-3.500-.5M24 44l2-3M38 45l-1-3.500" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function emptyState(title, text, action) {
    return '<div class="empty">' + ringMark() + '<p class="empty-title">' + E(title) + '</p>' + (text ? '<p class="empty-text">' + E(text) + '</p>' : '') + (action || '') + '</div>';
  }

  /* ---- thumbnails: the photo if there is one, the drawn donut if not ---- */
  var artSeq = 0;
  function artSvg(item) { artSeq++; return HD.art(item, { n: 'x' + artSeq }); }
  function thumb(item, cls) {
    if (!item) return '<span class="thumb thumb--none ' + (cls || '') + '" aria-hidden="true"></span>';
    if (item.photo) return '<span class="thumb thumb--photo ' + (cls || '') + '"><img src="' + E(HD.img(item.photo, true)) + '" alt="" loading="lazy" decoding="async"></span>';
    return '<span class="thumb ' + (cls || '') + '">' + artSvg(item) + '</span>';
  }

  /* ---- dashboard-only preferences (which shop you are standing in, dismissed reminders) ---- */
  var PKEY = 'hdc-admin-ui-v1';
  var prefs = { shop: 'both', dismissed: {} };
  function loadPrefs() {
    try {
      var p = JSON.parse(localStorage.getItem(PKEY) || 'null');
      if (p && typeof p === 'object') { if (typeof p.shop === 'string') prefs.shop = p.shop; if (p.dismissed && typeof p.dismissed === 'object') prefs.dismissed = p.dismissed; }
    } catch (e) { /* private mode: keep the defaults */ }
  }
  function savePrefs() { try { localStorage.setItem(PKEY, JSON.stringify(prefs)); } catch (e) { /* ignore */ } }

  /* ================= toast ================= */
  var toastTimer = null, toastUndo = null;
  function toast(msg, undo) {
    var t = byId('toast'), u = byId('toast-undo');
    byId('toast-msg').textContent = msg;
    toastUndo = typeof undo === 'function' ? undo : null;
    u.hidden = !toastUndo;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, toastUndo ? 9000 : 5500);
  }
  function hideToast() {
    var t = byId('toast');
    if (t.contains(document.activeElement)) { var m = byId('main'); if (m) m.focus({ preventScroll: true }); }
    t.classList.remove('is-on'); toastUndo = null; clearTimeout(toastTimer);
  }

  /* ================= focus bookkeeping ================= */
  /* A stable description of an element, so focus can be put back after a list is redrawn. */
  function fkey(el) {
    if (!el || el === document.body || !el.tagName) return null;
    if (el.id) return '#' + el.id;
    var d = el.dataset, ks = Object.keys(d).sort(), s = el.tagName;
    if (!ks.length) return null;
    ks.forEach(function (k) { s += '|' + k + '=' + d[k]; });
    return s;
  }
  function findKey(key, root) {
    if (!key) return null;
    if (key.charAt(0) === '#') return byId(key.slice(1));
    var els = $$(key.split('|')[0], root || document);
    for (var i = 0; i < els.length; i++) if (fkey(els[i]) === key) return els[i];
    return null;
  }
  /* redraw part of the page without losing the keyboard position or sideways scroll */
  function keepFocus(root, fn) {
    var a = document.activeElement, inside = !!(a && root.contains(a)), key = inside ? fkey(a) : null, ss = null, se = null, sx = {};
    if (inside && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) { try { ss = a.selectionStart; se = a.selectionEnd; } catch (e) { ss = null; } }
    $$('[data-keepx]', root).forEach(function (el) { if (el.id) sx[el.id] = el.scrollLeft; });
    fn();
    Object.keys(sx).forEach(function (id) { var el = byId(id); if (el) el.scrollLeft = sx[id]; });
    if (key) {
      var n = findKey(key, root);
      if (n && n !== document.activeElement) {
        n.focus({ preventScroll: true });
        if (ss != null) { try { n.setSelectionRange(ss, se); } catch (e) { /* not a text field */ } }
      }
    }
  }
  function focusables(box) {
    return $$('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])', box)
      .filter(function (el) { return el.getClientRects().length > 0; });
  }
  function trapTab(e, box) {
    var f = focusables(box);
    if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (!box.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  }
  function refocus(el, key) {
    var target = (el && document.body.contains(el) && el.getClientRects().length) ? el : findKey(key);
    if (!target || !target.getClientRects().length) target = byId('main');
    if (target) target.focus({ preventScroll: true });
  }
  function lockScroll() { var h = document.documentElement; h.classList.toggle('is-locked', drawer.open || dlg.open || navOpen); h.classList.toggle('has-drawer', drawer.open); }

  /* ================= drawer (every form opens here) ================= */
  var drawer = { open: false, dirty: false, opener: null, openerKey: null, onSave: null, refresh: null, kind: '', id: '' };
  function openDrawer(o) {
    var el = byId('drawer'), wasOpen = drawer.open;
    var opener = wasOpen ? drawer.opener : document.activeElement, openerKey = wasOpen ? drawer.openerKey : fkey(document.activeElement);
    if (navOpen) closeNav(true);
    byId('drawer-title').textContent = o.title;
    byId('drawer-sub').innerHTML = o.sub || '';
    byId('drawer-sub').hidden = !o.sub;
    byId('drawer-body').innerHTML = o.html;
    byId('drawer-foot').innerHTML = o.foot != null ? o.foot :
      '<button type="button" class="btn" data-act="drawer-close">Cancel</button><button type="submit" class="btn btn--primary" id="drawer-save">' + E(o.saveLabel || 'Save') + '</button>';
    drawer = { open: true, dirty: false, opener: opener, openerKey: openerKey, onSave: o.onSave || null, refresh: o.refresh || null, kind: o.kind || '', id: o.id || '' };
    el.hidden = false; byId('scrim').hidden = false;
    byId('drawer-body').scrollTop = 0;
    lockScroll();
    var f = o.focus ? byId(o.focus) : null;
    if (!f) f = byId('drawer-title');
    f.focus({ preventScroll: true });
  }
  function closeDrawer() {
    if (!drawer.open) return;
    var o = drawer.opener, k = drawer.openerKey;
    byId('drawer').hidden = true; byId('scrim').hidden = true;
    byId('drawer-body').innerHTML = ''; byId('drawer-foot').innerHTML = '';
    drawer = { open: false, dirty: false, opener: null, openerKey: null, onSave: null, refresh: null, kind: '', id: '' };
    lockScroll();
    refocus(o, k);
  }
  function askCloseDrawer() {
    if (!drawer.open) return;
    if (drawer.kind === 'inquiry') drawer.dirty = inquiryDirty(); // notes and status save as you go: only unsaved event details count
    if (!drawer.dirty) { closeDrawer(); return; }
    confirmBox({
      title: 'Close without saving?', html: '<p>You have changes in this panel that are not saved yet.</p>',
      ok: 'Close without saving', cancel: 'Keep editing', danger: true, onOk: closeDrawer
    });
  }

  /* ================= confirm dialog ================= */
  var dlg = { open: false, onOk: null, opener: null, openerKey: null };
  function confirmBox(o) {
    dlg = { open: true, onOk: o.onOk || null, opener: document.activeElement, openerKey: fkey(document.activeElement) };
    byId('dialog-title').textContent = o.title;
    byId('dialog-body').innerHTML = o.html || '';
    var ok = byId('dialog-ok'), cancel = byId('dialog-cancel');
    ok.textContent = o.ok || 'OK'; cancel.textContent = o.cancel || 'Cancel';
    ok.className = 'btn ' + (o.danger ? 'btn--danger-solid' : 'btn--primary');
    byId('dialog').hidden = false; byId('scrim2').hidden = false;
    lockScroll();
    (o.danger ? cancel : ok).focus({ preventScroll: true });
  }
  function closeDialog(run) {
    if (!dlg.open) return;
    var fn = dlg.onOk, o = dlg.opener, k = dlg.openerKey;
    byId('dialog').hidden = true; byId('scrim2').hidden = true;
    dlg = { open: false, onOk: null, opener: null, openerKey: null };
    lockScroll();
    refocus(o, k);
    if (run && fn) fn();
  }

  /* ================= phone menu ================= */
  var navOpen = false;
  function openNav() {
    navOpen = true;
    document.documentElement.classList.add('nav-open');
    byId('navscrim').hidden = false;
    byId('nav-toggle').setAttribute('aria-expanded', 'true');
    lockScroll();
    var first = $('#side-nav a'); if (first) first.focus({ preventScroll: true });
  }
  function closeNav(quiet) {
    if (!navOpen) return;
    navOpen = false;
    document.documentElement.classList.remove('nav-open');
    byId('navscrim').hidden = true;
    byId('nav-toggle').setAttribute('aria-expanded', 'false');
    lockScroll();
    if (!quiet) byId('nav-toggle').focus({ preventScroll: true });
  }

  /* ================= form building blocks ================= */
  function optionsHtml(list, value) {
    return list.map(function (o) {
      var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o;
      return '<option value="' + E(v) + '"' + (String(v) === String(value == null ? '' : value) ? ' selected' : '') + '>' + E(l) + '</option>';
    }).join('');
  }
  /* fld({ id, label, type, value, ph, hint, req, options, rows, attrs, cls }) */
  function fld(o) {
    var v = o.value == null ? '' : o.value, d = ' aria-describedby="' + o.id + '-h ' + o.id + '-e"';
    var a = ' id="' + o.id + '" name="' + o.id + '"' + (o.req ? ' aria-required="true"' : '') + d + (o.attrs ? ' ' + o.attrs : '') + (o.ph ? ' placeholder="' + E(o.ph) + '"' : '');
    var tail = '<p class="hint" id="' + o.id + '-h">' + (o.hint ? E(o.hint) : '') + '</p><p class="err" id="' + o.id + '-e" hidden></p>';
    if (o.type === 'check') {
      return '<div class="f f--ck' + (o.cls ? ' ' + o.cls : '') + '"><label class="ck" for="' + o.id + '"><input type="checkbox" id="' + o.id + '" name="' + o.id + '"' + d + (v ? ' checked' : '') + (o.attrs ? ' ' + o.attrs : '') + '><span>' + E(o.label) + '</span></label>' + tail + '</div>';
    }
    var ctl;
    if (o.type === 'textarea') ctl = '<textarea' + a + ' rows="' + (o.rows || 3) + '">' + E(v) + '</textarea>';
    else if (o.type === 'select') ctl = '<select' + a + '>' + (o.optionsHtml || optionsHtml(o.options || [], v)) + '</select>';
    else ctl = '<input type="' + (o.type || 'text') + '"' + a + ' value="' + E(v) + '"' + (o.type === 'number' ? ' inputmode="decimal"' : '') + '>';
    return '<div class="f' + (o.cls ? ' ' + o.cls : '') + '"><label for="' + o.id + '">' + E(o.label) + (o.req ? ' <span class="req">required</span>' : '') + '</label>' + ctl + tail + '</div>';
  }
  function val(id) { var el = byId(id); return el ? String(el.value).trim() : ''; }
  function chk(id) { var el = byId(id); return !!(el && el.checked); }
  function setErr(id, msg) {
    var el = byId(id), e = byId(id + '-e');
    if (el) { if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
    if (e) { e.textContent = msg || ''; e.hidden = !msg; }
  }
  /* errs = { fieldId: 'message' }. Clears old messages in the drawer, shows the new ones, focuses the first. */
  function showErrs(errs) {
    $$('#drawer-body .err').forEach(function (e) { e.hidden = true; e.textContent = ''; });
    $$('#drawer-body [aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
    var ids = Object.keys(errs);
    ids.forEach(function (id) { setErr(id, errs[id]); });
    if (ids.length) {
      var first = byId(ids[0]);
      if (first) { first.focus(); if (first.scrollIntoView) first.scrollIntoView({ block: 'center' }); }
      toast(ids.length === 1 ? 'One thing needs fixing before this can be saved.' : ids.length + ' things need fixing before this can be saved.');
    }
    return !ids.length;
  }
  function section(title, inner, cls) { return '<fieldset class="fs' + (cls ? ' ' + cls : '') + '"><legend>' + E(title) + '</legend>' + inner + '</fieldset>'; }
  function pageHead(title, sub, actions) {
    var one = actions && (actions.match(/<button |<a /g) || []).length === 1;
    return '<header class="pagehead' + (one ? ' pagehead--one' : '') + '"><div class="pagehead-text"><h1 class="pagehead-title" tabindex="-1">' + E(title) + '</h1>' + (sub ? '<p class="pagehead-sub">' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="pagehead-acts">' + actions + '</div>' : '') + '</header>';
  }
  function btn(label, act, attrs, cls, icon) {
    return '<button type="button" class="btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + (attrs ? ' ' + attrs : '') + '>' + (icon ? ic(icon) : '') + '<span>' + E(label) + '</span></button>';
  }
  function iconBtn(label, act, attrs, icon, cls) {
    return '<button type="button" class="iconbtn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"' + (attrs ? ' ' + attrs : '') + ' aria-label="' + E(label) + '" title="' + E(label) + '">' + ic(icon) + '</button>';
  }
  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
  }

  /* ================= app state ================= */
  var ROUTES = [
    ['overview', 'Overview', 'Home', 'overview'],
    ['menu', 'Menu', 'Menu', 'menu'],
    ['truck', 'Donut Truck', 'Truck', 'truck'],
    ['locations', 'Locations', 'Shops', 'pin'],
    ['content', 'Website Content', 'Website', 'site'],
    ['inquiries', 'Inquiries', 'Inbox', 'inbox']
  ];
  var ui = {
    route: '', sub: '',
    menu: { cat: 'all', q: '', soldOnly: false },
    truck: { month: '', status: 'all' },
    inq: { type: 'all', status: 'all', q: '' },
    pubOpen: false, pendingFocus: ''
  };
  var seenIds = {}, freshIds = {};
  function markSeen() { seenIds = {}; HD.state.inquiries.forEach(function (q) { seenIds[q.id] = true; }); }

  /* ================= shared bits of UI ================= */
  function stChip(st) { return '<span class="st st--' + E(st) + '">' + (st === 'confirmed' ? ic('check') : '') + E(HD.label(HD.STATUSES, st)) + '</span>'; }
  function openChip(open, label) { return '<span class="chip ' + (open ? 'chip--open' : 'chip--closed') + '"><i class="dot" aria-hidden="true"></i>' + E(label) + '</span>'; }
  function sampleTag(q) { return q.sample ? '<span class="tag tag--sample" title="Invented sample data, not a real customer">Sample</span>' : ''; }
  function dateBlk(ymd) {
    if (!isYmd(ymd)) return '<span class="dateblk dateblk--none" aria-hidden="true"><span class="dateblk-m">No</span><span class="dateblk-d">?</span><span class="dateblk-w">date</span></span>';
    var d = HD.parseYmd(ymd);
    return '<span class="dateblk" aria-hidden="true"><span class="dateblk-m">' + HD.MON[d.getMonth()].slice(0, 3) + '</span><span class="dateblk-d">' + d.getDate() + '</span><span class="dateblk-w">' + HD.DOW[d.getDay()].slice(0, 3) + '</span></span>';
  }
  function card(title, body, action, cls, id) {
    return '<section class="card' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '><header class="card-head"><h2 class="card-title">' + E(title) + '</h2>' + (action || '') + '</header><div class="card-body">' + body + '</div></section>';
  }
  function priceText(it) {
    if (it.price == null || it.price === '') return 'Price not published';
    var s = HD.money(it.price);
    if (it.onlinePrice != null && it.onlinePrice !== '' && +it.onlinePrice !== +it.price) s += ' in store, ' + HD.money(it.onlinePrice) + ' online';
    return s;
  }
  function timeRange(e) { return e.start ? HD.fmtHM(e.start) + (e.end ? ' to ' + HD.fmtHM(e.end) : '') : ''; }
  function nowLabel() { var t = HD.now(); return HD.fmtDate(t.ymd, { long: true }) + ', ' + HD.fmtHM(hmOf(t.mins)); }

  /* ================= holidays (reminders only: nothing is ever added automatically) ================= */
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return y + '-' + pad(mo) + '-' + pad(da);
  }
  function thanksgiving(y) { var first = new Date(y, 10, 1, 12).getDay(); return y + '-11-' + pad(1 + ((4 - first + 7) % 7) + 21); }
  function holidaysIn(y) {
    return [
      { date: y + '-01-01', name: 'New Year’s Day' }, { date: easter(y), name: 'Easter' }, { date: y + '-07-04', name: 'July 4' },
      { date: thanksgiving(y), name: 'Thanksgiving' }, { date: y + '-12-24', name: 'Christmas Eve' }, { date: y + '-12-25', name: 'Christmas Day' },
      { date: y + '-12-31', name: 'New Year’s Eve' }
    ];
  }
  function upcomingHolidays(days) {
    var t = today(), end = HD.dayAdd(days, t), y = +t.slice(0, 4);
    return holidaysIn(y).concat(holidaysIn(y + 1)).filter(function (h) { return h.date >= t && h.date <= end; });
  }
  function holidayGaps() {
    var out = [];
    upcomingHolidays(21).forEach(function (h) {
      var missing = HD.state.locations.filter(function (l) {
        return !l.exceptions.some(function (x) { return x.date === h.date; }) && !prefs.dismissed[h.date + '|' + l.id];
      });
      if (missing.length) out.push({ date: h.date, name: h.name, missing: missing });
    });
    return out;
  }

  /* ================= chrome: navigation, badges, banners ================= */
  var clockPreview = null;
  function renderChrome() {
    var c = HD.counts(), drafts = HD.hasDraft() ? HD.state.draftChanges.length : 0;
    var badge = { inquiries: [c.new, 'new'], truck: [c.truckNew, 'new'], content: [drafts, 'unpublished'] };
    function b(r) { var x = badge[r]; return x && x[0] ? '<span class="badge">' + x[0] + '<span class="sr"> ' + x[1] + '</span></span>' : ''; }
    keepFocus(byId('side'), function () {
      byId('side-nav').innerHTML = ROUTES.map(function (r) {
        return '<li><a class="side-link" id="nav-' + r[0] + '" href="#' + r[0] + '"' + (ui.route === r[0] ? ' aria-current="page"' : '') + '>' + ic(r[3]) + '<span class="side-label">' + r[1] + '</span>' + b(r[0]) + '</a></li>';
      }).join('');
      byId('side-foot').innerHTML =
        '<a class="side-site" id="nav-site" href="index.html" target="_blank" rel="noopener">' + ic('ext') + '<span>View website</span></a>' +
        '<p class="side-demo">' + ic('info') + '<span>Demo dashboard: sample data, saved in this browser only.</span></p>' +
        (HD.memOnly() ? '<p class="side-demo side-demo--warn">Changes will not be kept after you close this tab.</p>' : '') +
        '<button type="button" class="linkbtn" id="nav-reset" data-act="reset-ask">' + ic('reset') + '<span>Reset demo data</span></button>';
    });
    keepFocus(byId('tabs'), function () {
      byId('tabs').innerHTML = ROUTES.map(function (r) {
        return '<a class="tab" id="tab-' + r[0] + '" href="#' + r[0] + '"' + (ui.route === r[0] ? ' aria-current="page"' : '') + '>' + ic(r[3]) + '<span class="tab-label">' + r[2] + '</span>' + b(r[0]) + '</a>';
      }).join('');
    });
    var cur = ROUTES.filter(function (r) { return r[0] === ui.route; })[0];
    byId('topbar-title').textContent = cur ? cur[1] : 'Dashboard';
    var html = '';
    if (clockPreview) {
      html += '<div class="banner banner--preview" role="status">' + ic('clock') + '<p><strong>Preview tool.</strong> This tab is showing everything as if it were ' + E(nowLabel()) + ' Central Time. The website and other tabs are not affected.</p>' +
        '<button type="button" class="btn btn--sm" id="clock-reset-top" data-act="clock-reset">Back to the real time</button></div>';
    }
    if (HD.memOnly()) {
      html += '<div class="banner banner--warn" role="status">' + ic('warn') + '<p><strong>This browser is not saving.</strong> Changes will not be kept after you close this tab. Private browsing usually causes this.</p></div>';
    }
    keepFocus(byId('banners'), function () { byId('banners').innerHTML = html; });
  }

  /* ================= router ================= */
  function parseHash() {
    var h = String(window.location.hash || '').replace(/^#/, '').split('/'), ok = ROUTES.some(function (r) { return r[0] === h[0]; });
    return { route: ok ? h[0] : 'overview', sub: ok ? (h[1] || '') : '' };
  }
  function go(route, sub) {
    var h = '#' + route + (sub ? '/' + sub : '');
    if (window.location.hash === h) onRoute(); else window.location.hash = h;
  }
  var VIEWS = {};
  function renderView() {
    var root = byId('view-' + ui.route);
    keepFocus(root, function () { root.innerHTML = VIEWS[ui.route](); });
  }
  function onRoute(first) {
    var p = parseHash(), changed = p.route !== ui.route, subChanged = p.sub !== ui.sub;
    ui.route = p.route; ui.sub = p.sub;
    ROUTES.forEach(function (r) {
      var v = byId('view-' + r[0]);
      if (r[0] !== ui.route) { v.hidden = true; v.innerHTML = ''; } else v.hidden = false;
    });
    if (navOpen) closeNav(true);
    renderChrome();
    renderView();
    var pf = ui.pendingFocus ? byId(ui.pendingFocus) : null;
    ui.pendingFocus = '';
    if (pf && !drawer.open && !dlg.open) { if (changed) window.scrollTo(0, 0); pf.focus({ preventScroll: true }); return; }
    if (changed && first !== true) {
      window.scrollTo(0, 0);
      var h1 = $('#view-' + ui.route + ' .pagehead-title');
      if (h1 && !drawer.open && !dlg.open) h1.focus({ preventScroll: true });
    } else if (subChanged && first !== true && !drawer.open && !dlg.open) {
      var cur = $('#view-' + ui.route + ' .subnav [aria-current="page"]');
      if (cur) cur.focus({ preventScroll: true });
    }
  }
  function redraw() { renderChrome(); renderView(); }

  /* ================= OVERVIEW ================= */
  function todoItems() {
    var out = [], c = HD.counts(), t = today();
    if (c.truckNew) out.push({
      icon: 'truck', text: plural(c.truckNew, 'new donut truck request') + (c.truckNew === 1 ? ' is' : ' are') + ' waiting for a reply',
      sub: 'A request is not a booking until you mark it Confirmed.', acts: '<a class="btn btn--sm" href="#truck">Open the truck requests</a>'
    });
    if (c.cateringNew) out.push({
      icon: 'inbox', text: plural(c.cateringNew, 'new catering inquiry', 'new catering inquiries') + (c.cateringNew === 1 ? ' needs' : ' need') + ' an answer',
      acts: btn('Open catering', 'inq-jump', 'data-type="catering"', 'btn--sm')
    });
    if (c.contactNew) out.push({
      icon: 'mail', text: plural(c.contactNew, 'new message') + ' from the contact form',
      acts: btn('Read ' + (c.contactNew === 1 ? 'it' : 'them'), 'inq-jump', 'data-type="contact"', 'btn--sm')
    });
    if (c.jobNew) out.push({
      icon: 'note', text: plural(c.jobNew, 'new job application'),
      acts: btn('Review', 'inq-jump', 'data-type="job"', 'btn--sm')
    });
    HD.state.inquiries.filter(function (q) { return q.type === 'truck' && q.status === 'confirmed' && q.eventDate >= t && q.eventDate <= HD.dayAdd(7, t); })
      .sort(function (a, b) { return a.eventDate < b.eventDate ? -1 : 1; })
      .forEach(function (q) {
        out.push({
          icon: 'cal', tone: 'mint', text: 'The truck is booked ' + (q.eventDate === t ? 'today' : 'for ' + HD.fmtDate(q.eventDate, { long: true })) + (q.eventTime ? ' at ' + q.eventTime : ''),
          sub: [q.org || q.name, q.eventLocation].filter(Boolean).join(' · '), acts: btn('See the details', 'inq-open', 'data-id="' + E(q.id) + '"', 'btn--sm')
        });
      });
    return out;
  }
  function holidayBlock() {
    var gaps = holidayGaps();
    if (!gaps.length) return '';
    return '<div class="hol"><p class="hol-title">' + ic('clock') + '<span>Holidays coming up</span></p><p class="hol-sub">Until you set holiday hours, customers see each shop’s regular hours on these days. Nothing is added for you.</p><ul class="hol-list">' + gaps.map(function (h) {
      var reg = h.missing.map(function (l) { var d = HD.dayHours(l, h.date); return l.short + ' ' + (d.closed ? 'closed' : HD.fmtHM(d.open) + ' to ' + HD.fmtHM(d.close)); }).join(', ');
      return '<li class="hol-row"><p class="hol-main">No holiday hours set for ' + E(h.name) + ' yet <span class="hol-when">' + E(HD.fmtDate(h.date, { long: true })) + '</span></p><div class="hol-line"><p class="hol-date">Regular hours that day: ' + E(reg) + '</p><div class="hol-acts">' +
        h.missing.map(function (l) { return btn('Add for ' + l.short, 'ex-add', 'data-loc="' + l.id + '" data-date="' + h.date + '" data-label="' + E(h.name) + '"', 'btn--sm'); }).join('') +
        btn('Keep regular hours', 'hol-dismiss', 'data-date="' + h.date + '"', 'btn--sm btn--quiet') + '</div></div></li>';
    }).join('') + '</ul></div>';
  }
  function capFirst(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function shopNow(l) {
    var st = HD.status(l.id), h = '';
    h += '<div class="shopnow"><div class="shopnow-top"><p class="shopnow-name">' + E(l.name) + '</p>' + openChip(st.open, st.label) + '</div>';
    h += '<p class="shopnow-sub">' + E(capFirst(st.sub)) + (st.note ? ' · ' + E(st.note) : '') + '</p>';
    if (st.drive) h += '<p class="shopnow-drive">' + openChip(st.drive.open, st.drive.label) + '<span>' + E(capFirst(st.drive.sub)) + '</span></p>';
    else if (l.driveThru) h += '<p class="shopnow-drive"><span>The drive-thru is switched off on the website.</span></p>';
    if (l.notice) h += '<p class="shopnow-notice">' + ic('horn') + '<span>' + E(l.notice) + '</span></p>';
    h += '<p class="shopnow-link"><a href="#locations/' + l.id + '">Hours and details</a></p></div>';
    return h;
  }
  function dotdCard() {
    var t = HD.now(), d = HD.dotd(), tom = HD.dotdOn(HD.dayAdd(1, t.ymd)), week = HD.dotdWeek(), h = '';
    h += '<div class="dotd"><div class="dotd-main">' + thumb(d.item, 'thumb--lg') + '<div class="dotd-text">';
    h += '<p class="dotd-name">' + (d.item ? E(d.item.name) : 'No donut of the day today') + '</p>';
    h += '<p class="dotd-sub">' + (d.source === 'override' ? 'One-day change' + (d.note ? ': ' + E(d.note) : '') : (d.item ? 'From the weekly schedule' : 'Nothing is scheduled for ' + HD.DOW[t.dow] + 's')) + '</p>';
    h += '<p class="dotd-next">' + (tom.item ? '<strong>Tomorrow:</strong> ' + E(tom.item.name) : (d.next ? '<strong>Next up:</strong> ' + E(d.next.item.name) + ' on ' + E(HD.DOW[d.next.dow]) : 'Nothing else is scheduled this week')) + '</p>';
    h += '</div></div><ol class="dotd-week" aria-label="This week">';
    week.forEach(function (x) {
      h += '<li class="dotd-day' + (x.today ? ' is-today' : '') + '"><span class="dotd-dow">' + HD.DOW[x.dow].slice(0, 3) + '</span>' + thumb(x.item, 'thumb--xs') + '<span class="sr">' + (x.item ? E(x.item.name) : 'none') + (x.today ? ' (today)' : '') + '</span></li>';
    });
    h += '</ol><div class="card-acts">' + btn('Change today’s donut', 'ov-add', 'data-date="' + t.ymd + '"', 'btn--sm', 'edit') + '<a class="btn btn--sm btn--quiet" href="#menu/specials">Weekly schedule</a></div></div>';
    return h;
  }
  function soldCard() {
    var h = '', total = 0;
    HD.state.locations.forEach(function (l) {
      var out = HD.state.items.filter(function (i) { return i.locs[l.id] && i.soldOut[l.id]; }).sort(function (a, b) { return a.name < b.name ? -1 : 1; });
      total += out.length;
      h += '<div class="soldgrp"><div class="soldgrp-head"><h3 class="soldgrp-name">' + E(l.name) + '</h3><span class="soldgrp-n' + (out.length ? ' is-some' : '') + '">' + (out.length ? out.length + ' sold out' : 'All in stock') + '</span></div>';
      if (out.length) {
        h += '<ul class="soldlist">' + out.map(function (i) {
          return '<li class="soldrow">' + thumb(i, 'thumb--sm') + '<span class="soldrow-name">' + E(i.name) + '</span>' +
            '<button type="button" class="btn btn--sm" data-act="sold" data-id="' + E(i.id) + '" data-loc="' + l.id + '"><span>Back in stock</span><span class="sr">: ' + E(i.name) + ' at ' + E(l.short) + '</span></button></li>';
        }).join('') + '</ul>';
        if (out.length > 1) h += '<p class="soldgrp-all">' + btn('Mark everything back in stock at ' + l.short, 'sold-clear', 'data-loc="' + l.id + '"', 'btn--sm btn--quiet') + '</p>';
      }
      h += '</div>';
    });
    h += '<div class="card-acts">' + btn('Mark something sold out', 'qa-sold', 'data-from="card"', 'btn--sm', 'plus') + '</div>';
    return h;
  }
  function inqMini(q) {
    var when = q.eventDate ? HD.fmtDate(q.eventDate) + (q.eventTime ? ', ' + q.eventTime : '') : 'No date yet';
    return '<li><button type="button" class="mini' + (q.status === 'new' ? ' is-new' : '') + '" data-act="inq-open" data-id="' + E(q.id) + '">' +
      '<span class="mini-main"><span class="mini-title">' + E(q.org || q.name || q.ref) + sampleTag(q) + '</span>' +
      '<span class="mini-sub">' + E(when) + (q.guests ? ' · ' + E(q.guests) + ' guests' : '') + (q.eventLocation ? ' · ' + E(q.eventLocation) : '') + '</span></span>' + stChip(q.status) + '</button></li>';
  }
  function upcomingRows() {
    var t = today(), w = HD.working(), pub = HD.state.content.events, rows = [];
    HD.upcomingEvents(w).forEach(function (e) {
      var unpub = HD.hasDraft() && !pub.some(function (p) { return p.id === e.id; });
      rows.push({ date: e.date, title: e.title, sub: [timeRange(e), e.where].filter(Boolean).join(' · '), tag: unpub ? 'Not published yet' : 'On the website', tagCls: unpub ? 'tag--gold' : 'tag--sky', attrs: 'data-act="c-edit" data-coll="events" data-id="' + E(e.id) + '"' });
    });
    HD.state.inquiries.forEach(function (q) {
      if (q.type === 'truck' && q.status === 'confirmed' && q.eventDate >= t) rows.push({ date: q.eventDate, title: q.org || q.name, sub: [q.eventTime, q.eventLocation].filter(Boolean).join(' · '), tag: 'Truck booking', tagCls: 'tag--mint', sample: q.sample, attrs: 'data-act="inq-open" data-id="' + E(q.id) + '"' });
    });
    return rows.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
  }
  var ANN_STATE = { live: ['Live', 'chip--open'], scheduled: ['Scheduled', 'chip--sky'], ended: ['Ended', 'chip--muted'], off: ['Off', 'chip--muted'] };
  function annChip(a) { var s = ANN_STATE[HD.announceState(a)] || ANN_STATE.off; return '<span class="chip ' + s[1] + '"><i class="dot" aria-hidden="true"></i>' + s[0] + '</span>'; }
  function annWindow(a) {
    if (a.start && a.end) return HD.fmtDate(a.start) + ' to ' + HD.fmtDate(a.end);
    if (a.start) return 'From ' + HD.fmtDate(a.start);
    if (a.end) return 'Until ' + HD.fmtDate(a.end);
    return 'No end date';
  }
  function draftStrip() {
    if (!HD.hasDraft()) return '';
    var n = HD.state.draftChanges.length;
    return '<div class="draftstrip" role="status">' + ic('site') + '<p><strong>You have ' + plural(n, 'unpublished website change') + '.</strong> Customers will not see ' + (n === 1 ? 'it' : 'them') + ' until you publish.</p>' +
      '<div class="draftstrip-acts"><a class="btn btn--sm" href="index.html?preview=draft" target="_blank" rel="noopener">' + ic('eye') + '<span>Preview</span></a>' +
      btn('Publish', 'pub-ask', '', 'btn--sm btn--primary') + '<a class="btn btn--sm btn--quiet" href="#content">Review</a></div></div>';
  }
  VIEWS.overview = function () {
    var t = HD.now(), s = HD.state, w = HD.working(), h = '';
    h += pageHead('Today at the shops', E(nowLabel()) + ' <span class="pagehead-tz">Central Time</span>',
      btn('Mark something sold out', 'qa-sold', '', 'btn--primary', 'menu') + btn('Post an announcement', 'c-add', 'data-coll="announce"', '', 'horn') +
      btn('Add holiday hours', 'ex-add', 'data-loc="cahaba"', '', 'clock') + btn('Add an event', 'c-add', 'data-coll="events"', '', 'cal'));
    h += draftStrip();
    var L = '', R = '';

    /* what needs doing */
    var todos = todoItems(), hol = holidayBlock(), tb = '';
    if (todos.length) {
      tb = '<ul class="todo">' + todos.map(function (x) {
        return '<li class="todo-row' + (x.tone ? ' todo-row--' + x.tone : '') + '"><span class="todo-ic">' + ic(x.icon) + '</span><div class="todo-text"><p class="todo-main">' + E(x.text) + '</p>' + (x.sub ? '<p class="todo-sub">' + E(x.sub) + '</p>' : '') + '</div><div class="todo-acts">' + x.acts + '</div></li>';
      }).join('') + '</ul>';
    } else if (!hol) tb = emptyState('All caught up', 'No new requests and nothing waiting on you right now.');
    L += card('Needs you today', tb + hol, '', 'ov-todo');

    /* both shops, right now */
    R += card('The shops right now', '<div class="shopnow-grid">' + s.locations.map(shopNow).join('') + '</div>' +
      '<div class="card-acts card-acts--split"><span class="card-note">' + (clockPreview ? 'Previewing ' + E(nowLabel()) : 'Live, in Central Time') + '</span>' +
      (clockPreview ? btn('Back to the real time', 'clock-reset', 'id="clock-reset-card"', 'btn--sm') : '') + btn('Preview another day or time', 'clock-open', '', 'btn--sm btn--quiet', 'clock') + '</div>', '', 'ov-shops');

    R += card('Donut of the day', dotdCard(), '', 'ov-dotd');
    L += card('Sold out right now', soldCard(), '', 'ov-sold');

    /* truck requests that still need an answer */
    var order = { 'new': 0, contacted: 1, quoted: 2 };
    var truck = s.inquiries.filter(function (q) { return q.type === 'truck' && order[q.status] != null; })
      .sort(function (a, b) { return (order[a.status] - order[b.status]) || (a.eventDate < b.eventDate ? -1 : 1); });
    L += card('Food truck booking requests', (truck.length ? '<ul class="minilist">' + truck.slice(0, 6).map(inqMini).join('') + '</ul>' : emptyState('No open truck requests', 'New requests from the Donut Truck page land here.')) +
      '<p class="card-foot">Requests are not bookings. Only <strong>Confirmed</strong> means the truck is booked.</p>', '<a class="card-link" href="#truck">Truck calendar</a>', 'ov-truck');

    var cat = s.inquiries.filter(function (q) { return q.type === 'catering' && q.status === 'new'; }), catOpen = s.inquiries.filter(function (q) { return q.type === 'catering' && (q.status === 'contacted' || q.status === 'quoted'); });
    R += card('New catering inquiries', (cat.length ? '<ul class="minilist">' + cat.map(inqMini).join('') + '</ul>' : emptyState('No new catering inquiries', '')) +
      (catOpen.length ? '<p class="card-foot">' + plural(catOpen.length, 'more catering inquiry is', 'more catering inquiries are') + ' in progress.</p>' : ''), btn('All catering', 'inq-jump', 'data-type="catering" data-status="all"', 'card-linkbtn'), 'ov-catering');

    /* upcoming events: what is on the website plus confirmed truck bookings */
    var up = upcomingRows();
    L += card('Upcoming events', (up.length ? '<ul class="minilist">' + up.slice(0, 6).map(function (r) {
      return '<li><button type="button" class="mini mini--date" ' + r.attrs + '>' + dateBlk(r.date) + '<span class="mini-main"><span class="mini-title">' + E(r.title) + (r.sample ? '<span class="tag tag--sample">Sample</span>' : '') + '</span><span class="mini-sub">' + E(r.sub) + '</span></span><span class="tag ' + r.tagCls + '">' + r.tag + '</span></button></li>';
    }).join('') + '</ul>' : emptyState('Nothing coming up', 'Events you add to the website and confirmed truck bookings show here.')), btn('Add an event', 'c-add', 'data-coll="events" data-from="card"', 'card-linkbtn'), 'ov-events');

    R += card('Announcements on the website', (w.announce.length ? '<ul class="minilist">' + w.announce.map(function (a) {
      return '<li><button type="button" class="mini" data-act="c-edit" data-coll="announce" data-id="' + E(a.id) + '"><span class="mini-main"><span class="mini-title mini-title--wrap">' + E(cut(a.text, 96)) + '</span><span class="mini-sub">' + E(HD.label(HD.ANNOUNCE_KINDS, a.kind)) + ' · ' + E(annWindow(a)) + '</span></span>' + annChip(a) + '</button></li>';
    }).join('') + '</ul>' : emptyState('No announcements', 'Post one for holiday hours, a special or a truck stop.')), btn('Post an announcement', 'c-add', 'data-coll="announce" data-from="card"', 'card-linkbtn'), 'ov-ann');

    h += '<div class="ov"><div class="ov-col ov-col--main">' + L + '</div><div class="ov-col ov-col--side">' + R + '</div>';
    h += card('Recent activity', (s.log.length ? '<ol class="log">' + s.log.slice(0, 10).map(function (x) {
      return '<li class="log-row"><span class="log-dot log-dot--' + E(x.kind || 'edit') + '" aria-hidden="true"></span><span class="log-text">' + E(x.text) + '</span><time class="log-when" datetime="' + E(x.at) + '">' + E(HD.ago(x.at)) + '</time></li>';
    }).join('') + '</ol>' : emptyState('No activity yet', '')), '', 'ov-log');

    h += '</div>';
    return h;
  };

  /* ================= MENU ================= */
  function subnav(route, tabs, current, label) {
    return '<nav class="subnav" aria-label="' + E(label) + '"><div class="subnav-scroll" id="subnav-' + route + '" data-keepx="1">' + tabs.map(function (t) {
      return '<a class="subnav-link" id="sub-' + route + '-' + (t[0] || 'main') + '" href="#' + route + (t[0] ? '/' + t[0] : '') + '"' + (current === t[0] ? ' aria-current="page"' : '') + '>' + E(t[1]) + (t[2] ? '<span class="subnav-n">' + t[2] + '</span>' : '') + '</a>';
    }).join('') + '</div></nav>';
  }
  function setSold(id, locId, out, quiet) {
    var it = HD.item(id);
    if (!it || !it.locs[locId]) return;
    HD.update(function () { it.soldOut[locId] = !!out; }, it.name + (out ? ' marked sold out at ' : ' back in stock at ') + locShort(locId), 'menu');
    if (quiet) return;
    toast(it.name + (out ? ' marked sold out at ' : ' is back in stock at ') + locShort(locId), function () {
      setSold(id, locId, !out, true);
      toast('Undone: ' + it.name + ' is ' + (out ? 'back in stock' : 'sold out again') + ' at ' + locShort(locId));
    });
  }
  function menuMatches(it) {
    var m = ui.menu, q = m.q.trim().toLowerCase();
    if (m.soldOnly && !HD.state.locations.some(function (l) { return it.locs[l.id] && it.soldOut[l.id]; })) return false;
    if (!q) return true;
    return [it.name, it.desc, it.group, (it.tags || []).join(' '), it.priceNote].join(' ').toLowerCase().indexOf(q) >= 0;
  }
  function stockBtn(it, l) {
    if (!it.locs[l.id]) return '<span class="stock stock--na"><span class="stock-shop">' + E(l.short) + '</span><span class="stock-state">Not sold here</span></span>';
    var out = !!it.soldOut[l.id];
    return '<button type="button" class="stock' + (out ? ' is-out' : '') + '" data-act="sold" data-id="' + E(it.id) + '" data-loc="' + l.id + '">' +
      '<span class="sr">' + E(it.name) + ' at </span><span class="stock-shop">' + E(l.short) + '</span><span class="stock-state">' + (out ? ic('x') + 'Sold out' : ic('check') + 'In stock') + '</span>' +
      '<span class="sr">. Tap to mark ' + (out ? 'back in stock' : 'sold out') + '.</span></button>';
  }
  function itemMeta(it) {
    var bits = ['<span class="mi-price">' + E(priceText(it)) + '</span>'];
    if (it.priceNote) bits.push(E(it.priceNote));
    if (it.group) bits.push(E(it.group));
    if (it.days && it.days.length) bits.push(E(it.days.map(function (d) { return HD.DOW[d].slice(0, 3); }).join(', ') + ' only'));
    if (it.hours) bits.push(E(it.hours));
    return bits.join('<span class="sep" aria-hidden="true"> · </span>');
  }
  function itemTags(it) {
    var t = '';
    if (it.hidden) t += '<span class="tag tag--ink">Hidden from the website</span>';
    if (it.season) t += '<span class="tag ' + (HD.inSeason(it) ? 'tag--mint' : 'tag--gold') + '">Seasonal' + (it.season.label ? ': ' + E(it.season.label) : '') + (HD.inSeason(it) ? '' : ' (out of season now)') + '</span>';
    (it.tags || []).forEach(function (x) { if (x !== 'Seasonal') t += '<span class="tag">' + E(x) + '</span>'; });
    return t;
  }
  function itemRow(it, idx, len, canMove) {
    var shops = HD.state.locations.filter(function (l) { return prefs.shop === 'both' || prefs.shop === l.id; });
    var h = '<li class="mi' + (it.hidden ? ' is-hidden' : '') + '">';
    h += thumb(it, 'mi-thumb');
    h += '<div class="mi-main"><p class="mi-name">' + E(it.name) + '</p><p class="mi-meta">' + itemMeta(it) + '</p>' + (itemTags(it) ? '<p class="mi-tags">' + itemTags(it) + '</p>' : '') + '</div>';
    h += '<div class="mi-stock mi-stock--' + shops.length + '">' + shops.map(function (l) { return stockBtn(it, l); }).join('') + '</div>';
    h += '<div class="mi-acts"><div class="mi-arr">';
    if (canMove) {
      h += '<button type="button" class="iconbtn" data-act="item-move" data-dir="-1" data-id="' + E(it.id) + '" aria-label="Move ' + E(it.name) + ' up"' + (idx === 0 ? ' disabled' : '') + '>' + ic('up') + '</button>';
      h += '<button type="button" class="iconbtn" data-act="item-move" data-dir="1" data-id="' + E(it.id) + '" aria-label="Move ' + E(it.name) + ' down"' + (idx === len - 1 ? ' disabled' : '') + '>' + ic('down') + '</button>';
    }
    h += '<button type="button" class="iconbtn" data-act="item-hide" data-id="' + E(it.id) + '" aria-label="' + (it.hidden ? 'Show ' + E(it.name) + ' on the website' : 'Hide ' + E(it.name) + ' from the website') + '" title="' + (it.hidden ? 'Show on the website' : 'Hide from the website') + '">' + ic(it.hidden ? 'eyeoff' : 'eye') + '</button></div>';
    h += '<button type="button" class="btn btn--sm mi-edit" data-act="item-edit" data-id="' + E(it.id) + '">' + ic('edit') + '<span>Edit</span><span class="sr"> ' + E(it.name) + '</span></button>';
    h += '</div></li>';
    return h;
  }
  function menuListHtml() {
    var m = ui.menu, h = '', shown = 0, filtering = !!(m.q.trim() || m.soldOnly);
    HD.state.cats.forEach(function (c) {
      if (m.cat !== 'all' && m.cat !== c.id) return;
      var all = HD.itemsIn(c.id, true), list = all.filter(menuMatches);
      if (!list.length && (filtering || m.cat === 'all' && !all.length)) return;
      shown += list.length;
      h += '<section class="micat" aria-labelledby="micat-' + c.id + '"><header class="micat-head"><h2 class="micat-title" id="micat-' + c.id + '">' + E(c.name) + '</h2><span class="micat-n">' + plural(list.length, 'item') + '</span>' +
        btn('Add to ' + c.short, 'item-add', 'data-cat="' + c.id + '"', 'btn--sm btn--quiet', 'plus') + '</header>';
      h += list.length ? '<ul class="milist">' + list.map(function (it, i) { return itemRow(it, i, list.length, !filtering); }).join('') + '</ul>' :
        '<p class="micat-empty">Nothing in this category yet.</p>';
      h += '</section>';
    });
    if (!shown && filtering) {
      h = emptyState(m.q.trim() ? 'No products match “' + m.q.trim() + '”' : 'Nothing is marked sold out', m.q.trim() ? 'Check the spelling, or look in another category.' : 'Every product is marked in stock at both shops.',
        btn('Show everything', 'menu-clear', '', 'btn--sm'));
    }
    return h;
  }
  function menuCatsHtml() {
    var m = ui.menu, cats = [{ id: 'all', short: 'All' }].concat(HD.state.cats);
    return cats.map(function (c) {
      var n = c.id === 'all' ? HD.state.items.length : HD.itemsIn(c.id, true).length;
      return '<button type="button" class="pill' + (m.cat === c.id ? ' is-on' : '') + '" data-act="menu-cat" data-cat="' + c.id + '" aria-pressed="' + (m.cat === c.id) + '">' + E(c.short) + '<span class="pill-n">' + n + '</span></button>';
    }).join('');
  }
  function shopSeg() {
    var opts = [['both', 'Both shops']].concat(HD.state.locations.map(function (l) { return [l.id, l.short]; }));
    return '<div class="seg" role="group" aria-label="Show the sold-out buttons for">' + opts.map(function (o) {
      return '<button type="button" class="seg-btn' + (prefs.shop === o[0] ? ' is-on' : '') + '" data-act="menu-shop" data-shop="' + o[0] + '" aria-pressed="' + (prefs.shop === o[0]) + '">' + E(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  var MENU_TABS = [['', 'Products'], ['specials', 'Donut of the day']];
  VIEWS.menu = function () {
    if (ui.sub === 'specials') return specialsView();
    var m = ui.menu, so = HD.soldOutCount(), h = '';
    h += pageHead('Menu', 'Sold-out marks, prices and new products show on the website right away.', btn('Add a product', 'item-add', '', 'btn--primary', 'plus'));
    h += subnav('menu', MENU_TABS, '', 'Menu sections');
    h += '<div class="toolbar"><div class="search"><label class="sr" for="menu-q">Search the menu</label>' + ic('search') + '<input type="search" id="menu-q" data-input="menu-q" value="' + E(m.q) + '" placeholder="Search the menu" autocomplete="off" enterkeyhint="search"></div>' +
      shopSeg() +
      '<button type="button" class="pill pill--toggle' + (m.soldOnly ? ' is-on' : '') + '" data-act="menu-soldonly" aria-pressed="' + m.soldOnly + '">Sold out only<span class="pill-n">' + so + '</span></button>' +
      '<button type="button" class="pill pill--toggle only-phone' + (m.arrange ? ' is-on' : '') + '" data-act="menu-arrange" aria-pressed="' + !!m.arrange + '">Reorder or hide</button></div>';
    h += '<div class="pillrow" id="menu-cats" data-keepx="1" role="group" aria-label="Category">' + menuCatsHtml() + '</div>';
    h += '<div id="menu-list"' + (m.arrange ? ' class="is-arrange"' : '') + '>' + menuListHtml() + '</div>';
    return h;
  };
  function redrawMenuList() {
    var box = byId('menu-list'); if (!box) return;
    keepFocus(box, function () { box.innerHTML = menuListHtml(); });
    var cats = byId('menu-cats'); if (cats) keepFocus(cats, function () { cats.innerHTML = menuCatsHtml(); });
  }

  /* ---- add / edit a product ---- */
  var ART_KINDS = [['ring', 'Ring donut'], ['filled', 'Filled donut'], ['oldfashioned', 'Old fashioned'], ['fritter', 'Fritter'], ['twist', 'Twist'], ['roll', 'Cinnamon roll'], ['holes', 'Donut holes'], ['kolache', 'Kolache'], ['beignet', 'Beignets'], ['cup', 'Hot cup'], ['cold', 'Cold cup'], ['bottle', 'Bottle']];
  var FROST = [['glazed', 'Glazed', '#F6E6BC'], ['vanilla', 'Vanilla', '#FFF8EC'], ['chocolate', 'Chocolate', '#5A3219'], ['strawberry', 'Strawberry', '#F29BB1'], ['maple', 'Maple', '#D9A45F'], ['caramel', 'Caramel', '#C9873A']];
  var TOPPINGS = [['', 'Plain'], ['sprinkles', 'Sprinkles'], ['candy', 'Candy pieces'], ['crumbs', 'Cookie crumbs'], ['drizzle', 'Drizzle'], ['flakes', 'Coconut']];
  function buildArt(kind, frost, topping) {
    var a = { kind: kind }, f = FROST.filter(function (x) { return x[0] === frost; })[0] || FROST[0];
    if (kind === 'ring' || kind === 'filled' || kind === 'oldfashioned') { a.top = f[2]; if (f[0] === 'glazed') a.glaze = true; }
    if (kind === 'filled') a.fill = '#FFF8EC';
    if (kind === 'holes') a.top = '#F6E6BC';
    if (kind === 'ring') {
      if (topping === 'sprinkles') a.sprinkles = true;
      if (topping === 'candy') a.candy = true;
      if (topping === 'crumbs') a.crumbs = f[0] === 'chocolate' ? '#E2B36A' : '#2B1A12';
      if (topping === 'drizzle') a.drizzle = f[0] === 'chocolate' ? '#FFF8EC' : '#5A3219';
      if (topping === 'flakes') a.flakes = '#FFFFFF';
    }
    return a;
  }
  var itemForm = null; // { id (or null for new), photo, art }
  function monthDayFields(prefix, label, value) {
    var mm = value ? value.slice(0, 2) : '', dd = value ? value.slice(3, 5) : '', days = [['', 'Day']], months = [['', 'Month']];
    HD.MON.forEach(function (m, i) { months.push([pad(i + 1), m]); });
    for (var i = 1; i <= 31; i++) days.push([pad(i), String(i)]);
    return '<fieldset class="md"><legend>' + E(label) + '</legend><div class="md-row"><label class="sr" for="' + prefix + '-m">' + E(label) + ': month</label><select id="' + prefix + '-m" aria-describedby="' + prefix + '-m-e">' + optionsHtml(months, mm) + '</select>' +
      '<label class="sr" for="' + prefix + '-d">' + E(label) + ': day</label><select id="' + prefix + '-d">' + optionsHtml(days, dd) + '</select></div><p class="err" id="' + prefix + '-m-e" hidden></p></fieldset>';
  }
  function photoBoxHtml() {
    var f = itemForm, it = { id: f.id || 'new-item', art: f.art, photo: f.photo }, h = '';
    h += '<div class="photobox-prev">' + (f.photo ? '<img src="' + E(HD.img(f.photo, true)) + '" alt="Current photo">' : artSvg(it)) + '</div>';
    h += '<div class="photobox-side"><p class="photobox-state">' + (f.photo ? 'Using a photo.' : 'No photo: the drawn illustration is shown.') + '</p><div class="photobox-acts">' +
      '<label class="btn btn--sm filebtn" for="it-photo-file">' + ic('image') + '<span>' + (f.photo ? 'Replace photo' : 'Upload a photo') + '</span></label>' +
      (f.photo ? btn('Remove photo', 'item-photo-remove', '', 'btn--sm btn--quiet') : '') + '</div></div>';
    return h;
  }
  function openItemForm(id, catId) {
    var it = id ? HD.item(id) : null;
    if (id && !it) { toast('That product is no longer on the menu.'); return; }
    var v = it || { name: '', desc: '', cat: catId || (ui.menu.cat !== 'all' ? ui.menu.cat : 'classic'), group: '', price: '', priceNote: '', onlinePrice: null, tags: [], hours: '', days: null, season: null, locs: { cahaba: true, homewood: true }, hidden: false, photo: '', art: buildArt('ring', 'glazed', '') };
    itemForm = { id: it ? it.id : null, photo: v.photo || '', art: HD.clone(v.art || buildArt('ring', 'glazed', '')) };
    itemForm.origArt = HD.clone(itemForm.art);
    var groups = {}, h = '';
    HD.state.items.forEach(function (i) { if (i.group) groups[i.group] = true; });
    h += section('The basics',
      fld({ id: 'it-name', label: 'Name', value: v.name, req: true, ph: 'e.g. Lemon Poppy Seed', attrs: 'maxlength="60" autocomplete="off"' }) +
      fld({ id: 'it-desc', label: 'Description (optional)', type: 'textarea', value: v.desc, rows: 2, ph: 'e.g. Bright lemon icing over a cake donut.', attrs: 'maxlength="220"' }) +
      '<div class="f-row">' + fld({ id: 'it-cat', label: 'Category', type: 'select', value: v.cat, options: HD.state.cats.map(function (c) { return [c.id, c.name]; }) }) +
      fld({ id: 'it-group', label: 'Group inside the category (optional)', value: v.group, ph: 'e.g. Bismarks', attrs: 'list="it-groups" maxlength="40" autocomplete="off"' }) + '</div>' +
      '<datalist id="it-groups">' + Object.keys(groups).map(function (g) { return '<option value="' + E(g) + '"></option>'; }).join('') + '</datalist>');
    h += section('Price',
      '<div class="f-row">' + fld({ id: 'it-price', label: 'In-store price', type: 'number', value: v.price == null ? '' : v.price, ph: 'e.g. 1.80', attrs: 'min="0" step="0.01"', hint: 'Leave empty to show “price not published”.' }) +
      fld({ id: 'it-online', label: 'Online price (optional)', type: 'number', value: v.onlinePrice == null ? '' : v.onlinePrice, ph: 'e.g. 1.95', attrs: 'min="0" step="0.01"', hint: 'Only shown when it differs from the in-store price.' }) + '</div>' +
      fld({ id: 'it-pnote', label: 'Price note (optional)', value: v.priceNote, ph: 'e.g. 4 for $5.99', attrs: 'maxlength="60"' }));
    h += section('Where and when it is sold',
      '<div class="ckgrid" role="group" aria-label="Sold at">' + HD.state.locations.map(function (l) {
        return '<label class="ck" for="it-loc-' + l.id + '"><input type="checkbox" id="it-loc-' + l.id + '"' + (v.locs[l.id] ? ' checked' : '') + '><span>Sold at ' + E(l.name) + '</span></label>';
      }).join('') + '</div><p class="err" id="it-locs-e" hidden></p>' +
      '<fieldset class="days"><legend>Only on certain days (leave all off for every day)</legend><div class="days-row">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) {
        return '<label class="daybox" for="it-day-' + d + '"><input type="checkbox" id="it-day-' + d + '"' + (v.days && v.days.indexOf(d) >= 0 ? ' checked' : '') + '><span>' + HD.DOW[d].slice(0, 3) + '<span class="sr">' + HD.DOW[d].slice(3) + '</span></span></label>';
      }).join('') + '</div></fieldset>' +
      fld({ id: 'it-hours', label: 'Hours it is served (optional)', value: v.hours, ph: 'e.g. Saturdays, 7:00 AM to Noon', attrs: 'maxlength="60"' }) +
      fld({ id: 'it-tags', label: 'Tags (optional, separate with commas)', value: (v.tags || []).join(', '), ph: 'e.g. New, Saturdays', attrs: 'maxlength="80"' }));
    h += section('Seasonal',
      fld({ id: 'it-seasonal', label: 'This is a seasonal item', type: 'check', value: !!v.season, attrs: 'data-input="it-seasonal"', hint: 'Out of season it stays on your list but customers see it as out of season.' }) +
      '<div id="it-season-box"' + (v.season ? '' : ' hidden') + '><div class="f-row">' + monthDayFields('it-sfrom', 'In season from', v.season ? v.season.from : '') + monthDayFields('it-sto', 'In season until', v.season ? v.season.to : '') + '</div>' +
      fld({ id: 'it-slabel', label: 'How to describe the season (optional)', value: v.season ? v.season.label : '', ph: 'e.g. Sept–Nov', attrs: 'maxlength="30"' }) + '</div>');
    h += section('Photo and illustration',
      '<input class="sr" type="file" id="it-photo-file" accept="image/*" data-input="it-photo" aria-label="Choose a photo for this product">' +
      '<div class="photobox" id="it-photobox">' + photoBoxHtml() + '</div>' +
      '<p class="hint hint--always">In this preview the photo is kept in this browser only.</p>' +
      '<div class="f-row">' + fld({ id: 'it-art-kind', label: 'Illustration style', type: 'select', value: it ? '' : 'ring', attrs: 'data-input="it-art"', options: (it ? [['', 'Keep the current illustration']] : []).concat(ART_KINDS), hint: 'Shown whenever there is no photo.' }) +
      fld({ id: 'it-art-top', label: 'Topping', type: 'select', value: '', attrs: 'data-input="it-art"', options: TOPPINGS }) + '</div>' +
      '<fieldset class="swatches" id="it-art-frost"><legend>Frosting colour</legend><div class="swatch-row">' + FROST.map(function (f, i) {
        return '<label class="swatch" for="it-frost-' + f[0] + '"><input type="radio" name="it-frost" id="it-frost-' + f[0] + '" value="' + f[0] + '" data-input="it-art"' + (i === 0 ? ' checked' : '') + '><span class="swatch-dot" style="background:' + f[2] + '"></span><span class="swatch-name">' + f[1] + '</span></label>';
      }).join('') + '</div></fieldset>');
    h += section('Visibility', fld({ id: 'it-hidden', label: 'Hide this product from the website', type: 'check', value: !!v.hidden, hint: 'Hidden products stay here in the dashboard.' }));
    if (it) h += '<div class="dangerzone"><p>Taking a product off the menu for good?</p>' + btn('Delete this product', 'item-del', 'data-id="' + E(it.id) + '"', 'btn--sm btn--danger', 'trash') + '</div>';
    openDrawer({ title: it ? 'Edit ' + it.name : 'Add a product', sub: it ? '' : 'It appears on the website menu as soon as you save.', html: h, saveLabel: it ? 'Save product' : 'Add to the menu', focus: 'it-name', onSave: saveItem, kind: 'item', id: it ? it.id : '' });
    syncArtControls();
  }
  function syncArtControls() {
    var kind = val('it-art-kind'), frost = byId('it-art-frost'), top = byId('it-art-top');
    if (!frost || !top) return;
    var usesFrost = kind === 'ring' || kind === 'filled' || kind === 'oldfashioned';
    frost.hidden = !usesFrost;
    top.closest('.f').hidden = kind !== 'ring';
  }
  function readArt() {
    var kind = val('it-art-kind'); if (!kind) return null;
    var fr = $('input[name="it-frost"]:checked');
    return buildArt(kind, fr ? fr.value : 'glazed', val('it-art-top'));
  }
  function refreshPhotoBox() { var b = byId('it-photobox'); if (b && itemForm) b.innerHTML = photoBoxHtml(); }
  function readMonthDay(prefix) { var m = val(prefix + '-m'), d = val(prefix + '-d'); return m && d ? m + '-' + d : ''; }
  function parsePrice(id, errs, label) {
    var raw = val(id); if (raw === '') return null;
    var n = Number(raw.replace(/^\$/, ''));
    if (isNaN(n) || n < 0 || n > 999) { errs[id] = label + ' needs to be a number, like 1.80.'; return null; }
    return Math.round(n * 100) / 100;
  }
  function saveItem() {
    var f = itemForm, errs = {}, existing = f.id ? HD.item(f.id) : null;
    if (f.id && !existing) { toast('That product is no longer on the menu.'); closeDrawer(); return; }
    var name = val('it-name');
    if (!name) errs['it-name'] = 'Give the product a name.';
    var price = parsePrice('it-price', errs, 'The price'), online = parsePrice('it-online', errs, 'The online price');
    var locs = {}, days = [], season = null;
    HD.state.locations.forEach(function (l) { locs[l.id] = chk('it-loc-' + l.id); });
    [0, 1, 2, 3, 4, 5, 6].forEach(function (d) { if (chk('it-day-' + d)) days.push(d); });
    if (chk('it-seasonal')) {
      var from = readMonthDay('it-sfrom'), to = readMonthDay('it-sto');
      if (!from) errs['it-sfrom-m'] = 'Choose the month and day the season starts.';
      if (!to) errs['it-sto-m'] = 'Choose the month and day the season ends.';
      if (from && to) {
        var lab = val('it-slabel') || (HD.MON[+from.slice(0, 2) - 1].slice(0, 3) + ' ' + (+from.slice(3)) + ' to ' + HD.MON[+to.slice(0, 2) - 1].slice(0, 3) + ' ' + (+to.slice(3)));
        season = { from: from, to: to, label: lab };
      }
    }
    if (!showErrs(errs)) return;
    var tags = val('it-tags').split(',').map(function (s) { return s.trim(); }).filter(Boolean), art = readArt(), cat = val('it-cat'), isNew = !existing, newId = '';
    if (isNew) {
      newId = slug(name) || 'item'; var base = newId, k = 2;
      while (HD.item(newId)) newId = base + '-' + (k++);
    }
    HD.update(function (s) {
      var it = existing;
      if (isNew) {
        var maxOrder = s.items.reduce(function (m, i) { return Math.max(m, i.order); }, -1);
        it = { id: newId, soldOut: {}, order: maxOrder + 1, added: true };
        s.locations.forEach(function (l) { it.soldOut[l.id] = false; });
        s.items.push(it);
      } else if (it.cat !== cat) {
        it.order = s.items.reduce(function (m, i) { return Math.max(m, i.order); }, -1) + 1; // moved category: goes to the end of the new one
      }
      it.name = name; it.desc = val('it-desc'); it.cat = cat; it.group = val('it-group');
      it.price = price; it.priceNote = val('it-pnote'); it.onlinePrice = online;
      it.tags = tags; it.hours = val('it-hours'); it.days = days.length ? days : null; it.season = season;
      it.locs = locs; it.hidden = chk('it-hidden'); it.photo = f.photo || '';
      if (art) it.art = art; else if (!it.art) it.art = f.art;
      s.locations.forEach(function (l) { if (!it.locs[l.id]) it.soldOut[l.id] = false; });
    }, isNew ? name + ' added to the menu' : name + ' updated', 'menu');
    closeDrawer();
    toast(isNew ? name + ' added to ' + HD.cat(cat).name : name + ' saved');
    if (HD.memOnly() && f.photo && /^data:/.test(f.photo)) toast('Saved for now, but this browser is out of storage space: the photo may not be kept.');
  }
  function whereUsed(id) {
    var s = HD.state, days = [], n = 0;
    Object.keys(s.dotd.schedule).forEach(function (d) { if (s.dotd.schedule[d] === id) days.push(HD.DOW[+d]); });
    s.dotd.overrides.forEach(function (o) { if (o.itemId === id) n++; });
    var feat = s.content.featured.indexOf(id) >= 0 || !!(s.draft && s.draft.featured.indexOf(id) >= 0);
    return { days: days, overrides: n, featured: feat };
  }
  function askDeleteItem(id) {
    var it = HD.item(id); if (!it) return;
    var u = whereUsed(id), notes = [];
    if (u.days.length) notes.push('It is the donut of the day on ' + u.days.join(' and ') + ': that day will go back to having no donut of the day.');
    if (u.overrides) notes.push(plural(u.overrides, 'one-day donut of the day change uses it and', 'one-day donut of the day changes use it and') + ' will be removed.');
    if (u.featured) notes.push('It is one of the featured donuts on the homepage and will be taken off that list.');
    confirmBox({
      title: 'Delete ' + it.name + '?', danger: true, ok: 'Delete product',
      html: '<p>This takes ' + E(it.name) + ' off the menu on the website and in this dashboard.</p>' + (notes.length ? '<ul class="dialog-list">' + notes.map(function (n) { return '<li>' + E(n) + '</li>'; }).join('') + '</ul>' : '') + '<p>If it is only gone for a while, hide it or mark it seasonal instead.</p>',
      onOk: function () { deleteItem(id); }
    });
  }
  function deleteItem(id) {
    var it = HD.item(id); if (!it) return;
    var snap = { item: HD.clone(it), sched: HD.clone(HD.state.dotd.schedule), ovs: HD.clone(HD.state.dotd.overrides), feat: HD.clone(HD.state.content.featured), dfeat: HD.state.draft ? HD.clone(HD.state.draft.featured) : null };
    HD.update(function (s) {
      s.items = s.items.filter(function (i) { return i.id !== id; });
      Object.keys(s.dotd.schedule).forEach(function (d) { if (s.dotd.schedule[d] === id) delete s.dotd.schedule[d]; });
      s.dotd.overrides = s.dotd.overrides.filter(function (o) { return o.itemId !== id; });
      s.content.featured = s.content.featured.filter(function (x) { return x !== id; });
      if (s.draft) s.draft.featured = s.draft.featured.filter(function (x) { return x !== id; });
    }, it.name + ' deleted from the menu', 'menu');
    if (drawer.open) closeDrawer();
    toast(it.name + ' deleted', function () {
      if (HD.item(id)) return;
      HD.update(function (s) {
        s.items.push(snap.item); s.dotd.schedule = snap.sched; s.dotd.overrides = snap.ovs; s.content.featured = snap.feat;
        if (s.draft && snap.dfeat) s.draft.featured = snap.dfeat;
      }, snap.item.name + ' restored to the menu', 'menu');
      toast(snap.item.name + ' is back on the menu');
    });
  }
  function moveItem(id, dir) {
    var it = HD.item(id); if (!it) return;
    var list = HD.itemsIn(it.cat, true), i = list.indexOf(it), j = i + dir;
    if (j < 0 || j >= list.length) return;
    var orders = list.map(function (x) { return x.order; });
    list.splice(i, 1); list.splice(j, 0, it);
    HD.update(function () { list.forEach(function (x, k) { x.order = orders[k]; }); }, it.name + ' moved ' + (dir < 0 ? 'up' : 'down') + ' in ' + HD.cat(it.cat).name, 'menu');
  }

  /* ---- donut of the day: weekly schedule + one-day changes ---- */
  function itemOptions(value, noneLabel) {
    var h = '<option value=""' + (value ? '' : ' selected') + '>' + E(noneLabel) + '</option>';
    HD.state.cats.forEach(function (c) {
      var list = HD.itemsIn(c.id, true); if (!list.length) return;
      h += '<optgroup label="' + E(c.name) + '">' + list.map(function (i) { return '<option value="' + E(i.id) + '"' + (i.id === value ? ' selected' : '') + '>' + E(i.name) + (i.hidden ? ' (hidden)' : '') + '</option>'; }).join('') + '</optgroup>';
    });
    return h;
  }
  function specialsView() {
    var s = HD.state, t = today(), h = '';
    h += pageHead('Menu', 'The donut of the day rotates through the week. Change the routine, or just one date.', btn('Add a one-day change', 'ov-add', '', 'btn--primary', 'plus'));
    h += subnav('menu', MENU_TABS, 'specials', 'Menu sections');
    h += '<div class="grid2">';
    var wk = '<ol class="week">' + HD.dotdWeek().map(function (d) {
      return '<li class="week-day' + (d.today ? ' is-today' : '') + '"><span class="week-dow">' + HD.DOW[d.dow].slice(0, 3) + ' <span class="week-date">' + HD.parseYmd(d.date).getDate() + '</span></span>' + thumb(d.item, 'thumb--md') +
        '<span class="week-name">' + (d.item ? E(d.item.name) : 'None') + '</span>' + (d.source === 'override' ? '<span class="tag tag--gold">One-day change</span>' : '') + (d.today ? '<span class="tag tag--pink">Today</span>' : '') + '</li>';
    }).join('') + '</ol>';
    h += card('This week, as customers see it', wk, '', 'span2');

    var sch = '<p class="card-lead">The regular rotation. A change here is live right away.</p><ul class="sched">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var id = s.dotd.schedule[d] || '', it = id ? HD.item(id) : null, warn = '';
      if (it && it.days && it.days.length && it.days.indexOf(d) < 0) {
        warn = '<p class="sched-warn">' + ic('warn') + '<span>' + E(it.name) + ' is set to sell on ' + E(it.days.map(function (x) { return HD.DOW[x] + 's'; }).join(', ')) + ' only.</span>' + btn('Also sell it on ' + HD.DOW[d] + 's', 'sched-fixdays', 'data-id="' + E(it.id) + '" data-dow="' + d + '"', 'btn--sm') + '</p>';
      }
      return '<li class="sched-row">' + thumb(it, 'thumb--sm') + '<label class="sched-day" for="sch-' + d + '">' + HD.DOW[d] + '</label><select id="sch-' + d + '" data-change="sched" data-dow="' + d + '">' + itemOptions(id, 'No donut of the day') + '</select>' + warn + '</li>';
    }).join('') + '</ul>';
    h += card('Weekly schedule', sch);

    var ups = s.dotd.overrides.filter(function (o) { return o.date >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }), past = s.dotd.overrides.length - ups.length, ob = '';
    ob += '<p class="card-lead">For holidays, sell-outs and one-off flavours. These win over the weekly schedule on their date.</p>';
    if (ups.length) {
      ob += '<ul class="rows">' + ups.map(function (o) {
        var it = o.itemId ? HD.item(o.itemId) : null;
        return '<li class="rowi">' + dateBlk(o.date) + '<div class="rowi-main"><p class="rowi-title">' + (it ? E(it.name) : 'No donut of the day') + '</p><p class="rowi-sub">' + E(HD.fmtDate(o.date, { long: true })) + (o.note ? ' · ' + E(o.note) : '') + '</p></div><div class="rowi-acts">' +
          iconBtn('Edit the change for ' + HD.fmtDate(o.date), 'ov-edit', 'data-id="' + E(o.id) + '"', 'edit') + iconBtn('Remove the change for ' + HD.fmtDate(o.date), 'ov-del', 'data-id="' + E(o.id) + '"', 'trash') + '</div></li>';
      }).join('') + '</ul>';
    } else ob += emptyState('No one-day changes coming up', 'The weekly schedule is running as usual.');
    ob += '<div class="card-acts">' + btn('Add a one-day change', 'ov-add', 'data-from="card"', 'btn--sm', 'plus') + (past ? btn('Clear ' + plural(past, 'past change'), 'ov-clearpast', '', 'btn--sm btn--quiet') : '') + '</div>';
    h += card('One-day changes', ob);
    h += '</div>';
    return h;
  }
  function openOverrideForm(id, date) {
    var o = id ? HD.state.dotd.overrides.filter(function (x) { return x.id === id; })[0] : null;
    if (id && !o) { toast('That change has already been removed.'); return; }
    var d = o ? o.date : (date || today()), reg = HD.dotdOn(d), cur = o ? o.itemId : (reg.source === 'override' && reg.override ? reg.override.itemId : '');
    var h = fld({ id: 'ov-date', label: 'Date', type: 'date', value: d, req: true, attrs: 'data-input="ov-date"' }) +
      '<p class="formnote" id="ov-regular"></p>' +
      fld({ id: 'ov-item', label: 'Donut of the day on that date', type: 'select', optionsHtml: itemOptions(cur, 'No donut of the day that date') }) +
      fld({ id: 'ov-note', label: 'Note (optional)', value: o ? o.note : (reg.source === 'override' ? reg.note : ''), ph: 'e.g. Holiday: no donut of the day', attrs: 'maxlength="80"' });
    openDrawer({ title: o ? 'Edit a one-day change' : (d === today() ? 'Change today’s donut of the day' : 'Add a one-day change'), html: h, saveLabel: 'Save change', focus: 'ov-item', kind: 'override', id: o ? o.id : '', onSave: function () { saveOverride(o ? o.id : null); } });
    syncOverrideNote();
  }
  function syncOverrideNote() {
    var p = byId('ov-regular'), d = val('ov-date'); if (!p) return;
    if (!isYmd(d)) { p.textContent = ''; return; }
    var id = HD.state.dotd.schedule[HD.parseYmd(d).getDay()], it = id ? HD.item(id) : null;
    p.textContent = 'The weekly schedule has ' + (it ? it.name : 'no donut of the day') + ' on ' + HD.DOW[HD.parseYmd(d).getDay()] + 's.';
  }
  function saveOverride(id) {
    var date = val('ov-date'), itemId = val('ov-item'), note = val('ov-note'), errs = {};
    if (!isYmd(date)) errs['ov-date'] = 'Choose a date.';
    if (itemId && !HD.item(itemId)) errs['ov-item'] = 'That product is no longer on the menu.';
    if (!showErrs(errs)) return;
    var it = itemId ? HD.item(itemId) : null;
    HD.update(function (s) {
      s.dotd.overrides = s.dotd.overrides.filter(function (x) { return x.id !== id && x.date !== date; }); // one change per date
      s.dotd.overrides.push({ id: id || HD.uid('o'), date: date, itemId: itemId, note: note });
    }, 'Donut of the day for ' + HD.fmtDate(date) + ' set to ' + (it ? it.name : 'none'), 'menu');
    closeDrawer();
    toast((date === today() ? 'Today’s donut of the day' : 'Donut of the day for ' + HD.fmtDate(date)) + ' is now ' + (it ? it.name : 'none'));
  }

  /* ================= INQUIRIES (shared by the inbox and the truck screen) ================= */
  function isEventType(q) { return q.type === 'truck' || q.type === 'catering'; }
  function inqAbout(q) {
    if (isEventType(q)) return (q.eventDate ? HD.fmtDate(q.eventDate, { year: q.eventDate.slice(0, 4) !== today().slice(0, 4) }) : 'No date yet') + (q.eventTime ? ', ' + q.eventTime : '') + (q.guests ? ' · ' + q.guests + ' guests' : '');
    if (q.type === 'job') return [q.role, q.location].filter(Boolean).join(' · ');
    return '';
  }
  function inqRow(q, flag) {
    var about = inqAbout(q), fresh = !!freshIds[q.id];
    return '<li class="inq-li"><button type="button" class="inq' + (q.status === 'new' ? ' is-new' : '') + (fresh ? ' is-fresh' : '') + '" data-act="inq-open" data-id="' + E(q.id) + '"' + (flag ? ' data-list="' + flag + '"' : '') + '>' +
      '<span class="inq-c inq-c--st">' + stChip(q.status) + '</span>' +
      '<span class="inq-c inq-c--who"><span class="inq-name">' + E(q.name || 'No name given') + (fresh ? '<span class="tag tag--pink">Just in</span>' : '') + sampleTag(q) + '</span><span class="inq-org">' + E(q.org || q.email || q.phone || '') + '</span></span>' +
      '<span class="inq-c inq-c--type">' + E(HD.label(HD.TYPES, q.type)) + '</span>' +
      '<span class="inq-c inq-c--about">' + (about ? '<span class="inq-about">' + E(about) + '</span>' : '') + (q.message ? '<span class="inq-msg">' + E(cut(q.message, 110)) + '</span>' : '') + '</span>' +
      '<span class="inq-c inq-c--when"><span class="sr">Received </span>' + E(HD.ago(q.createdAt)) + '<span class="inq-ref">' + E(q.ref) + '</span></span></button></li>';
  }
  function inqListHtml(rows, flag, emptyTitle, emptyText, emptyAct) {
    if (!rows.length) return emptyState(emptyTitle, emptyText, emptyAct);
    return '<div class="inq-head" aria-hidden="true"><span>Status</span><span>From</span><span class="inq-c--type">Type</span><span>About</span><span>Received</span></div><ul class="inqs">' + rows.map(function (q) { return inqRow(q, flag); }).join('') + '</ul>';
  }
  function inqFiltered() {
    var f = ui.inq, q = f.q.trim().toLowerCase();
    return HD.state.inquiries.filter(function (x) {
      if (f.type !== 'all' && x.type !== f.type) return false;
      if (f.status === 'open') { if (x.status === 'completed' || x.status === 'declined') return false; }
      else if (f.status !== 'all' && x.status !== f.status) return false;
      if (!q) return true;
      return [x.name, x.org, x.email, x.message, x.ref, x.phone].join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : (a.createdAt > b.createdAt ? -1 : 0); });
  }
  function inqResultsHtml() {
    var rows = inqFiltered(), total = HD.state.inquiries.length, f = ui.inq, filtered = f.type !== 'all' || f.status !== 'all' || !!f.q.trim();
    return '<p class="resultline" role="status">Showing ' + rows.length + ' of ' + plural(total, 'inquiry', 'inquiries') + (filtered ? ' <button type="button" class="linkbtn" data-act="inq-clear">Clear filters</button>' : '') + '</p>' +
      inqListHtml(rows, 'inbox', filtered ? 'Nothing matches those filters' : 'The inbox is empty', filtered ? 'Try a different type, status or search.' : 'Messages sent from the website forms land here.', filtered ? btn('Clear filters', 'inq-clear', 'data-from="empty"', 'btn--sm') : '');
  }
  function inqTypePills() {
    var f = ui.inq, counts = { all: HD.state.inquiries.length };
    HD.state.inquiries.forEach(function (q) { counts[q.type] = (counts[q.type] || 0) + 1; });
    return [['all', 'All']].concat(HD.TYPES).map(function (t) {
      return '<button type="button" class="pill' + (f.type === t[0] ? ' is-on' : '') + '" data-act="inq-type" data-type="' + t[0] + '" aria-pressed="' + (f.type === t[0]) + '">' + E(t[1]) + '<span class="pill-n">' + (counts[t[0]] || 0) + '</span></button>';
    }).join('');
  }
  VIEWS.inquiries = function () {
    var f = ui.inq, h = '';
    h += pageHead('Inquiries', 'Every message from the website forms, in one inbox.', btn('Add a phone request', 'inq-add', 'data-type="contact"', '', 'plus') + btn('Export CSV', 'inq-export', '', '', 'download'));
    h += '<div class="toolbar"><div class="search"><label class="sr" for="inq-q">Search inquiries</label>' + ic('search') + '<input type="search" id="inq-q" data-input="inq-q" value="' + E(f.q) + '" placeholder="Search name, organization, email, message or reference" autocomplete="off" enterkeyhint="search"></div>' +
      '<div class="selwrap"><label class="sr" for="inq-status">Status</label><select id="inq-status" data-change="inq-status">' + optionsHtml([['all', 'Any status'], ['open', 'Still open']].concat(HD.STATUSES), f.status) + '</select></div></div>';
    h += '<div class="pillrow" id="inq-types" data-keepx="1" role="group" aria-label="Type of inquiry">' + inqTypePills() + '</div>';
    h += '<div class="card card--flush" id="inq-results">' + inqResultsHtml() + '</div>';
    return h;
  };
  function redrawInqList() {
    var box = byId('inq-results'); if (!box) return;
    keepFocus(box, function () { box.innerHTML = inqResultsHtml(); });
    var p = byId('inq-types'); if (p) keepFocus(p, function () { p.innerHTML = inqTypePills(); });
  }
  function exportCsv() {
    var rows = inqFiltered();
    if (!rows.length) { toast('Nothing to export: no inquiries match these filters.'); return; }
    var text = HD.csv(rows);
    window.HDAdmin.lastCsv = text;
    download('heavenly-inquiries-' + today() + '.csv', text, 'text/csv;charset=utf-8');
    toast('Exported ' + plural(rows.length, 'inquiry', 'inquiries') + ' as a CSV file');
  }

  /* ---- the detail drawer ---- */
  function inqStatusHtml(q) {
    var list = HD.STATUSES.filter(function (s) { return isEventType(q) || s[0] === 'new' || s[0] === 'contacted' || s[0] === 'completed' || s[0] === 'declined' || s[0] === q.status; });
    var h = '<div class="stpick" role="group" aria-label="Status">' + list.map(function (s) {
      var on = q.status === s[0];
      return '<button type="button" class="stpick-btn stpick-btn--' + s[0] + (on ? ' is-on' : '') + '" data-act="inq-status" data-st="' + s[0] + '" aria-pressed="' + on + '">' + (on ? ic('check') : '') + '<span>' + E(s[1]) + '</span></button>';
    }).join('') + '</div>', msg = null;
    if (q.type === 'truck') {
      msg = q.status === 'confirmed' ? ['ok', 'Booked. This date is confirmed with the customer.'] :
        q.status === 'completed' ? ['muted', 'Done. This event has happened.'] :
        q.status === 'declined' ? ['muted', 'Declined. The truck is not going to this one.'] :
        ['warn', 'Not booked yet. This is a request, not a reservation, until you mark it Confirmed.'];
    } else if (q.type === 'catering') {
      msg = q.status === 'confirmed' ? ['ok', 'Confirmed with the customer.'] : (q.status === 'completed' || q.status === 'declined') ? null : ['warn', 'Not confirmed yet. Nothing is promised to the customer until you mark it Confirmed.'];
    }
    return h + (msg ? '<p class="stmsg stmsg--' + msg[0] + '">' + ic(msg[0] === 'ok' ? 'check' : (msg[0] === 'warn' ? 'warn' : 'info')) + '<span>' + msg[1] + '</span></p>' : '');
  }
  function inqNotesHtml(q) {
    if (!q.notes.length) return '<p class="notes-empty">No notes yet. Notes are only seen by your team.</p>';
    return '<ol class="notes">' + q.notes.map(function (n) { return '<li class="note"><time class="note-when" datetime="' + E(n.at) + '">' + E(HD.stamp(n.at)) + '</time><p class="note-text">' + E(n.text) + '</p></li>'; }).join('') + '</ol>';
  }
  function dsec(title, inner, id) { return '<section class="dsec"><h3 class="dsec-title"' + (id ? ' id="' + id + '"' : '') + '>' + E(title) + '</h3>' + inner + '</section>'; }
  function openInquiry(id) {
    var q = HD.inquiry(id);
    if (!q) { toast('That request is no longer in the inbox.'); return; }
    var wasFresh = !!freshIds[id]; delete freshIds[id];
    var ev = isEventType(q), h = '';
    if (q.sample) h += '<p class="callout callout--plain">' + ic('info') + '<span><strong>Sample.</strong> Invented for this demo: not a real customer, and nothing was sent to anyone.</span></p>';
    h += dsec('Status', '<div id="dq-status">' + inqStatusHtml(q) + '</div>');
    var contact = '<p class="who">' + E(q.name || 'No name given') + (q.org ? '<span class="who-org">' + E(q.org) + '</span>' : '') + '</p><div class="contactbtns">';
    contact += q.phone ? '<a class="btn contactbtn" href="' + E(HD.telHref(q.phone)) + '">' + ic('phone') + '<span>Call ' + E(q.phone) + '</span></a>' : '<span class="contact-none">No phone number given</span>';
    contact += q.email ? '<a class="btn contactbtn" href="mailto:' + E(encodeURIComponent(q.email).replace(/%40/g, '@')) + '">' + ic('mail') + '<span>Email ' + E(q.email) + '</span></a>' : '<span class="contact-none">No email given</span>';
    contact += '</div>';
    h += dsec('Customer', contact);
    if (ev) {
      h += dsec('Event details', '<p class="dsec-lead">Plans change. Update these whenever the customer does.</p><div class="f-row">' +
        fld({ id: 'dq-date', label: 'Event date', type: 'date', value: q.eventDate }) + fld({ id: 'dq-time', label: 'Time', value: q.eventTime, ph: 'e.g. 6:00 PM', attrs: 'maxlength="30"' }) + '</div>' +
        fld({ id: 'dq-loc', label: 'Where', value: q.eventLocation, ph: 'e.g. Church lot, Birmingham', attrs: 'maxlength="120"' }) +
        '<div class="f-row">' + fld({ id: 'dq-guests', label: 'Guest count', value: q.guests, ph: 'e.g. 120', attrs: 'inputmode="numeric" maxlength="12"' }) +
        fld({ id: 'dq-etype', label: 'Kind of event', type: 'select', value: q.eventType, options: [['', 'Not said']].concat(HD.EVENT_TYPES.map(function (x) { return [x, x]; })) }) + '</div>' +
        fld({ id: 'dq-quote', label: 'Quote notes (optional)', value: q.quote, ph: 'e.g. Quote emailed Tuesday', attrs: 'maxlength="120"' }) +
        (q.services && q.services.length ? '<p class="asked"><strong>Asked for:</strong> ' + E(q.services.join(', ')) + '</p>' : ''));
    }
    if (q.type === 'job') h += dsec('Application', '<dl class="kv"><div><dt>Role</dt><dd>' + E(q.role || 'Not said') + '</dd></div><div><dt>Preferred shop</dt><dd>' + E(q.location || 'Not said') + '</dd></div></dl>');
    h += dsec(q.type === 'job' ? 'What they wrote' : 'Their message', q.message ? '<blockquote class="msg">' + E(q.message) + '</blockquote>' : '<p class="notes-empty">No message was left.</p>');
    h += dsec('Internal notes', '<div class="noteadd"><label class="sr" for="dq-note">Add a note for your team</label><textarea id="dq-note" rows="2" placeholder="e.g. Called back, they will confirm by Friday" maxlength="600"></textarea>' + btn('Add note', 'inq-note', '', 'btn--sm', 'plus') + '</div><p class="err" id="dq-note-e" hidden></p><div id="dq-notes">' + inqNotesHtml(q) + '</div>');
    openDrawer({
      title: q.name || q.ref, kind: 'inquiry', id: q.id,
      sub: E(HD.label(HD.TYPES, q.type)) + ' · ' + E(q.ref) + ' · received ' + E(HD.stamp(q.createdAt)) + ' ' + sampleTag(q),
      html: h,
      foot: '<button type="button" class="btn" data-act="drawer-close">Close</button>' + (ev ? '<button type="submit" class="btn btn--primary" id="drawer-save">Save event details</button>' : ''),
      onSave: ev ? function () { saveInquiryDetails(q.id); } : null,
      refresh: function () {
        var cur = HD.inquiry(id);
        if (!cur) { closeDrawer(); toast('That request is no longer in the inbox.'); return; }
        var sb = byId('dq-status'), nb = byId('dq-notes');
        if (sb) keepFocus(sb, function () { sb.innerHTML = inqStatusHtml(cur); });
        if (nb) nb.innerHTML = inqNotesHtml(cur);
      }
    });
    if (wasFresh) renderView();
  }
  function inquiryDirty() {
    var q = HD.inquiry(drawer.id); if (!q) return false;
    if (val('dq-note')) return true;
    if (!isEventType(q)) return false;
    return val('dq-date') !== (q.eventDate || '') || val('dq-time') !== (q.eventTime || '') || val('dq-loc') !== (q.eventLocation || '') || val('dq-guests') !== String(q.guests || '') || val('dq-etype') !== (q.eventType || '') || val('dq-quote') !== (q.quote || '');
  }
  function saveInquiryDetails(id) {
    var q = HD.inquiry(id), errs = {};
    if (!q) { closeDrawer(); toast('That request is no longer in the inbox.'); return; }
    var date = val('dq-date');
    if (date && !isYmd(date)) errs['dq-date'] = 'Choose a real date, or clear the field.';
    if (!showErrs(errs)) return;
    var moved = date !== (q.eventDate || '');
    HD.update(function () {
      q.eventDate = date; q.eventTime = val('dq-time'); q.eventLocation = val('dq-loc'); q.guests = val('dq-guests'); q.eventType = val('dq-etype'); q.quote = val('dq-quote');
    }, 'Event details updated for ' + (q.name || q.ref), 'inquiry');
    if (moved && date && q.type === 'truck') ui.truck.month = date.slice(0, 7);
    toast('Event details saved for ' + (q.name || q.ref) + (moved && date ? ': now ' + HD.fmtDate(date, { long: true }) : ''));
    if (moved) renderView();
  }
  function changeStatus(id, st, quiet) {
    var q = HD.inquiry(id); if (!q || q.status === st) return;
    var prev = q.status, name = q.name || q.ref;
    HD.setStatus(id, st);
    if (quiet) return;
    toast(name + ' marked ' + HD.label(HD.STATUSES, st) + (q.type === 'truck' && st === 'confirmed' ? ': the truck is booked' : ''), function () {
      changeStatus(id, prev, true); toast('Undone: ' + name + ' is back to ' + HD.label(HD.STATUSES, prev));
    });
  }
  function openInquiryForm(type) {
    var h = '';
    h += fld({ id: 'nq-type', label: 'What is it about?', type: 'select', value: type || 'truck', options: HD.TYPES, attrs: 'data-input="nq-type"' });
    h += section('Who called', fld({ id: 'nq-name', label: 'Name', req: true, ph: 'e.g. Jordan Avery', attrs: 'maxlength="80" autocomplete="off"' }) +
      fld({ id: 'nq-org', label: 'Organization or event name (optional)', ph: 'e.g. Oak Hill PTA', attrs: 'maxlength="80" autocomplete="off"' }) +
      '<div class="f-row">' + fld({ id: 'nq-phone', label: 'Phone', type: 'tel', ph: 'e.g. (205) 555-0100', attrs: 'maxlength="24" autocomplete="off"', hint: 'A phone number or an email is needed.' }) +
      fld({ id: 'nq-email', label: 'Email', type: 'email', ph: 'e.g. jordan@example.com', attrs: 'maxlength="120" autocomplete="off"' }) + '</div>');
    h += '<div id="nq-event">' + section('The event', '<div class="f-row">' + fld({ id: 'nq-date', label: 'Event date', type: 'date' }) + fld({ id: 'nq-time', label: 'Time', ph: 'e.g. 6:00 PM', attrs: 'maxlength="30"' }) + '</div>' +
      fld({ id: 'nq-loc', label: 'Where', ph: 'e.g. Office park, Hoover', attrs: 'maxlength="120"' }) +
      '<div class="f-row">' + fld({ id: 'nq-guests', label: 'Guest count', ph: 'e.g. 120', attrs: 'inputmode="numeric" maxlength="12"' }) +
      fld({ id: 'nq-etype', label: 'Kind of event', type: 'select', options: [['', 'Not said']].concat(HD.EVENT_TYPES.map(function (x) { return [x, x]; })) }) + '</div>' +
      '<fieldset class="days"><legend>What they asked for</legend><div class="ckgrid">' + HD.SERVICES.map(function (s, i) { return '<label class="ck" for="nq-svc-' + i + '"><input type="checkbox" id="nq-svc-' + i + '" value="' + E(s) + '"><span>' + E(s) + '</span></label>'; }).join('') + '</div></fieldset>') + '</div>';
    h += '<div id="nq-job" hidden>' + section('The job', '<div class="f-row">' + fld({ id: 'nq-role', label: 'Role', ph: 'e.g. Team member', attrs: 'maxlength="60"' }) +
      fld({ id: 'nq-jobloc', label: 'Preferred shop', type: 'select', options: [['', 'Not said']].concat(HD.state.locations.map(function (l) { return [l.name, l.name]; })) }) + '</div>') + '</div>';
    h += fld({ id: 'nq-msg', label: 'What they said', type: 'textarea', rows: 3, ph: 'e.g. Wants the truck for a company picnic, flexible on the time.', attrs: 'maxlength="1000"' });
    h += '<p class="formnote">This is added as <strong>New</strong>. It is a request, not a booking, until you mark it Confirmed.</p>';
    openDrawer({ title: 'Add a phone request', sub: 'For calls and walk-ins, so they sit in the same inbox as the website forms.', html: h, saveLabel: 'Add to the inbox', focus: 'nq-name', kind: 'newinq', onSave: saveNewInquiry });
    syncInquiryForm();
  }
  function syncInquiryForm() {
    var t = val('nq-type'), ev = byId('nq-event'), job = byId('nq-job');
    if (ev) ev.hidden = !(t === 'truck' || t === 'catering');
    if (job) job.hidden = t !== 'job';
  }
  function saveNewInquiry() {
    var type = val('nq-type'), name = val('nq-name'), phone = val('nq-phone'), email = val('nq-email'), date = val('nq-date'), errs = {}, ev = type === 'truck' || type === 'catering';
    if (!name) errs['nq-name'] = 'Add the caller’s name.';
    if (!phone && !email) errs['nq-phone'] = 'Add a phone number or an email so you can get back to them.';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs['nq-email'] = 'That email does not look complete.';
    if (ev && date && !isYmd(date)) errs['nq-date'] = 'Choose a real date, or leave it empty.';
    if (!showErrs(errs)) return;
    var o = { type: type, name: name, org: val('nq-org'), phone: phone, email: email, message: val('nq-msg') };
    if (ev) {
      o.eventDate = date; o.eventTime = val('nq-time'); o.eventLocation = val('nq-loc'); o.guests = val('nq-guests'); o.eventType = val('nq-etype');
      o.services = $$('#nq-event input[type="checkbox"]:checked').map(function (c) { return c.value; });
    }
    if (type === 'job') { o.role = val('nq-role'); o.location = val('nq-jobloc'); }
    localAdd = true;
    var q;
    try { q = HD.addInquiry(o); } finally { localAdd = false; }
    if (type === 'truck' && date) ui.truck.month = date.slice(0, 7);
    closeDrawer();
    redraw();
    toast(name + ' added to the inbox as a new ' + HD.label(HD.TYPES, type).toLowerCase() + ' request (' + q.ref + ')');
  }
  var localAdd = false;

  /* ================= DONUT TRUCK ================= */
  function truckRows() {
    var st = ui.truck.status;
    return HD.state.inquiries.filter(function (q) { return q.type === 'truck' && (st === 'all' || q.status === st); });
  }
  function monthLabel(ym) { return HD.MON[+ym.slice(5, 7) - 1] + ' ' + ym.slice(0, 4); }
  function monthAdd(ym, n) { var d = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + n, 1, 12); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function calEvent(q) {
    return '<li><button type="button" class="calev calev--' + E(q.status) + '" data-act="inq-open" data-id="' + E(q.id) + '" data-list="cal">' + (q.status === 'confirmed' ? ic('check') : '') +
      '<span class="calev-text">' + (q.eventTime ? '<span class="calev-time">' + E(q.eventTime) + '</span> ' : '') + E(q.org || q.name || q.ref) + '</span><span class="sr">, ' + E(HD.label(HD.STATUSES, q.status)) + (q.status === 'confirmed' ? ' (booked)' : ' (request, not booked)') + '</span></button></li>';
  }
  function monthGrid(ym, rows) {
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1, start = new Date(y, m, 1, 12).getDay(), dim = new Date(y, m + 1, 0, 12).getDate(), t = today(), by = {}, h = '', day = 1 - start;
    rows.forEach(function (q) { if (q.eventDate && q.eventDate.slice(0, 7) === ym) (by[q.eventDate] = by[q.eventDate] || []).push(q); });
    h += '<table class="cal"><caption class="sr">Truck requests in ' + monthLabel(ym) + '</caption><thead><tr>' + HD.DOW.map(function (d) { return '<th scope="col"><abbr title="' + d + '">' + d.slice(0, 3) + '</abbr></th>'; }).join('') + '</tr></thead><tbody>';
    while (day <= dim) {
      h += '<tr>';
      for (var i = 0; i < 7; i++, day++) {
        if (day < 1 || day > dim) { h += '<td class="cal-cell cal-cell--pad"></td>'; continue; }
        var date = ym + '-' + pad(day), evs = by[date] || [];
        h += '<td class="cal-cell' + (date === t ? ' is-today' : '') + (date < t ? ' is-past' : '') + '"><span class="cal-num">' + day + (date === t ? '<span class="cal-today">Today</span>' : '') + '</span>' + (evs.length ? '<ul class="cal-evs">' + evs.map(calEvent).join('') + '</ul>' : '') + '</td>';
      }
      h += '</tr>';
    }
    return h + '</tbody></table>';
  }
  function agendaHtml(rows) {
    var t = today(), up = [], none = [], past = [], h = '';
    rows.forEach(function (q) { if (!q.eventDate) none.push(q); else if (q.eventDate >= t) up.push(q); else past.push(q); });
    up.sort(function (a, b) { return a.eventDate < b.eventDate ? -1 : 1; }); past.sort(function (a, b) { return a.eventDate < b.eventDate ? 1 : -1; });
    function row(q) {
      return '<li><button type="button" class="mini mini--date" data-act="inq-open" data-id="' + E(q.id) + '" data-list="agenda">' + dateBlk(q.eventDate) + '<span class="mini-main"><span class="mini-title">' + E(q.org || q.name || q.ref) + sampleTag(q) + '</span><span class="mini-sub">' + E([q.eventDate ? HD.fmtDate(q.eventDate, { long: true }) : '', q.eventTime, q.eventLocation].filter(Boolean).join(' · ')) + '</span></span>' + stChip(q.status) + '</button></li>';
    }
    function grp(title, list) { return list.length ? '<h3 class="agenda-h">' + title + '</h3><ul class="minilist">' + list.map(row).join('') + '</ul>' : ''; }
    h = grp('Coming up', up) + grp('No date yet', none) + grp('Already happened', past);
    return h || emptyState('Nothing on the calendar', 'No truck requests match this filter.');
  }
  VIEWS.truck = function () {
    var all = HD.state.inquiries.filter(function (q) { return q.type === 'truck'; }), rows = truckRows(), counts = { all: all.length }, st = ui.truck.status, h = '';
    all.forEach(function (q) { counts[q.status] = (counts[q.status] || 0) + 1; });
    if (!ui.truck.month) ui.truck.month = today().slice(0, 7);
    var ym = ui.truck.month, undated = rows.filter(function (q) { return !q.eventDate; }).length;
    h += pageHead('Donut Truck', 'Booking requests and the calendar for Vincent Van Dough.', btn('Add a phone request', 'inq-add', 'data-type="truck"', 'btn--primary', 'plus'));
    h += '<div class="callout callout--sky">' + ic('info') + '<p><strong>A request is not a booking.</strong> Only requests marked <span class="st st--confirmed">' + ic('check') + 'Confirmed</span> are booked dates. Everything else is still waiting on an answer from you.</p></div>';
    h += '<div class="pillrow" id="truck-status" data-keepx="1" role="group" aria-label="Show requests with status">' + [['all', 'All']].concat(HD.STATUSES).map(function (s) {
      return '<button type="button" class="pill pill--st pill--' + s[0] + (st === s[0] ? ' is-on' : '') + '" data-act="truck-status" data-st="' + s[0] + '" aria-pressed="' + (st === s[0]) + '">' + (s[0] !== 'all' ? '<i class="dot" aria-hidden="true"></i>' : '') + E(s[1]) + '<span class="pill-n">' + (counts[s[0]] || 0) + '</span></button>';
    }).join('') + '</div>';
    h += '<section class="card card--cal" aria-labelledby="cal-title"><header class="card-head card-head--cal"><h2 class="card-title" id="cal-title"><span class="cal-title-month" aria-live="polite">' + monthLabel(ym) + '</span><span class="cal-title-agenda">Truck calendar</span></h2>' +
      '<div class="calnav">' + iconBtn('Previous month', 'truck-month', 'data-dir="-1"', 'left') + btn('This month', 'truck-month', 'data-dir="0"', 'btn--sm') + iconBtn('Next month', 'truck-month', 'data-dir="1"', 'right') + '</div></header>' +
      '<div class="card-body"><div class="cal-wrap">' + monthGrid(ym, rows) + (undated ? '<p class="card-foot">' + plural(undated, 'request has', 'requests have') + ' no event date yet, so ' + (undated === 1 ? 'it is' : 'they are') + ' only in the list below.</p>' : '') + '</div>' +
      '<div class="agenda">' + agendaHtml(rows) + '</div>' +
      '<ul class="legend" aria-label="What the colours mean">' + HD.STATUSES.map(function (s) { return '<li>' + stChip(s[0]) + (s[0] === 'confirmed' ? '<span class="legend-note">= booked</span>' : '') + '</li>'; }).join('') + '</ul></div></section>';
    var sorted = rows.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
    h += '<section class="card card--flush" aria-labelledby="truck-inbox-h"><header class="card-head"><h2 class="card-title" id="truck-inbox-h">Booking requests' + (st !== 'all' ? ': ' + E(HD.label(HD.STATUSES, st)) : '') + '</h2><span class="card-note">' + plural(sorted.length, 'request') + ', newest first</span></header>' +
      '<div class="inqs--truck">' + inqListHtml(sorted, 'truck', st === 'all' ? 'No truck requests yet' : 'No requests are marked ' + HD.label(HD.STATUSES, st), 'Requests from the Donut Truck page land here.', st === 'all' ? '' : btn('Show all requests', 'truck-status', 'data-st="all" data-from="empty"', 'btn--sm')) + '</div></section>';
    return h;
  };

  /* ================= LOCATIONS ================= */
  var WEEK = [1, 2, 3, 4, 5, 6, 0]; // Monday first, the way the hours are read out
  function hoursText(h) { return h ? HD.fmtHM(h[0]) + ' to ' + HD.fmtHM(h[1]) + (HD.toMins(h[1]) < HD.toMins(h[0]) ? ' (closes the next day)' : '') : 'Closed'; }
  function spanText(mins) {
    var d = Math.floor(mins / 1440), hr = Math.floor((mins % 1440) / 60), m = mins % 60, out = [];
    if (d) out.push(plural(d, 'day')); if (hr) out.push(plural(hr, 'hour')); if (m) out.push(plural(m, 'minute'));
    return out.join(' ') || '0 minutes';
  }
  function driveSummary(d) {
    return 'Opens ' + HD.DOW[d.openDow] + ' at ' + HD.fmtHM(d.openAt) + ' and stays open until ' + HD.DOW[d.closeDow] + ' at ' + HD.fmtHM(d.closeAt);
  }
  function driveMinutes(d) {
    var s = d.openDow * 1440 + HD.toMins(d.openAt), e = d.closeDow * 1440 + HD.toMins(d.closeAt);
    return e > s ? e - s : 10080 - s + e;
  }
  /* the week drawn Monday to Sunday, so Cahaba's Tuesday-to-Sunday window is one unbroken bar */
  function weekBar(l, driveOverride) {
    var W = 10080, d = driveOverride || l.driveThru, drive = [], shop = [], t = HD.now();
    function mon(dow, hm) { return ((dow + 6) % 7) * 1440 + HD.toMins(hm); }
    function segs(list, cls) { return list.map(function (s) { return '<i class="wk-seg ' + cls + '" style="left:' + (s[0] / W * 100).toFixed(3) + '%;width:' + ((s[1] - s[0]) / W * 100).toFixed(3) + '%"></i>'; }).join(''); }
    if (d && d.on && d.openAt && d.closeAt) {
      var s = mon(d.openDow, d.openAt), e = mon(d.closeDow, d.closeAt);
      if (s < e) drive.push([s, e]); else if (s > e) { drive.push([s, W]); drive.push([0, e]); }
    }
    l.hours.forEach(function (h, dow) {
      if (!h) return;
      var o = mon(dow, h[0]), c = mon(dow, h[1]);
      if (c <= o) c += 1440;
      if (c > W) { shop.push([o, W]); shop.push([0, c - W]); } else shop.push([o, c]);
    });
    var cells = '<span class="wk-cells" aria-hidden="true">' + WEEK.map(function () { return '<b></b>'; }).join('') + '</span>';
    var nowMark = '<i class="wk-now" style="left:' + (mon(t.dow, hmOf(t.mins)) / W * 100).toFixed(3) + '%"></i>';
    var label = (d && d.on ? 'Drive-thru: ' + driveSummary(d) + '. ' : '') + 'Inside the shop: ' + HD.hoursRows(l).map(function (r) { return r.label + ' ' + r.text; }).join(', ') + '.';
    return '<div class="wk" role="img" aria-label="' + E(label) + '">' +
      '<div class="wk-row wk-row--days"><span class="wk-lab"></span><span class="wk-days">' + WEEK.map(function (dow) { return '<span>' + HD.DOW[dow].slice(0, 3) + '</span>'; }).join('') + '</span></div>' +
      (d ? '<div class="wk-row"><span class="wk-lab">Drive-thru</span><span class="wk-track">' + cells + segs(drive, 'wk-seg--drive') + nowMark + '</span></div>' : '') +
      '<div class="wk-row"><span class="wk-lab">Inside</span><span class="wk-track">' + cells + segs(shop, 'wk-seg--shop') + nowMark + '</span></div></div>';
  }
  function exText(x) { return (x.closed ? 'Closed all day' : 'Open ' + HD.fmtHM(x.open) + ' to ' + HD.fmtHM(x.close) + (HD.toMins(x.close) < HD.toMins(x.open) ? ' (closes the next day)' : '')) + (x.driveClosed ? ' · Drive-thru closed' : ''); }
  VIEWS.locations = function () {
    var s = HD.state, l = HD.loc(ui.sub) || s.locations[0], st = HD.status(l.id), t = HD.now(), h = '';
    h += pageHead('Locations', 'Hours, closures and details for each shop. Changes show on the website right away.', btn('Preview another day or time', 'clock-open', '', '', 'clock'));
    h += subnav('locations', s.locations.map(function (x) { return [x.id, x.name]; }), l.id, 'Shops');
    h += '<div class="nowbar"><p class="nowbar-label">What customers see right now' + (clockPreview ? ' <span class="tag tag--gold">Preview time</span>' : '') + '</p><div class="nowbar-chips"><span class="nowbar-item">' + openChip(st.open, st.label) + '<span>' + E(capFirst(st.sub)) + (st.note ? ' · ' + E(st.note) : '') + '</span></span>' +
      (st.drive ? '<span class="nowbar-item">' + openChip(st.drive.open, st.drive.label) + '<span>' + E(capFirst(st.drive.sub)) + '</span></span>' : '') + '</div></div>';
    h += '<div class="grid2">';

    /* regular hours */
    var hb = '<dl class="hours">' + WEEK.map(function (d) {
      var hh = l.hours[d];
      return '<div class="hours-row' + (d === t.dow ? ' is-today' : '') + (hh ? '' : ' is-closed') + '"><dt>' + HD.DOW[d] + (d === t.dow ? ' <span class="tag tag--pink">Today</span>' : '') + '</dt><dd>' + E(hoursText(hh)) + (l.dayNotes[d] ? '<span class="hours-note">' + E(l.dayNotes[d]) + '</span>' : '') + '</dd></div>';
    }).join('') + '</dl>';
    h += card('Regular hours', hb, btn('Edit hours', 'hours-edit', 'data-loc="' + l.id + '"', 'btn--sm', 'edit'));

    /* holiday hours and closures */
    var ups = l.exceptions.filter(function (x) { return x.date >= t.ymd; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }), past = l.exceptions.length - ups.length, eb = '';
    eb += '<p class="card-lead">One-off days that replace the regular hours: holidays, early closes, a day off.</p>';
    if (ups.length) {
      eb += '<ul class="rows">' + ups.map(function (x) {
        return '<li class="rowi">' + dateBlk(x.date) + '<div class="rowi-main"><p class="rowi-title">' + E(x.label || (x.closed ? 'Closed' : 'Special hours')) + '</p><p class="rowi-sub">' + E(HD.fmtDate(x.date, { long: true })) + ' · ' + E(exText(x)) + '</p></div><div class="rowi-acts">' +
          iconBtn('Edit ' + HD.fmtDate(x.date), 'ex-edit', 'data-loc="' + l.id + '" data-id="' + E(x.id) + '"', 'edit') + iconBtn('Remove ' + HD.fmtDate(x.date), 'ex-del', 'data-loc="' + l.id + '" data-id="' + E(x.id) + '"', 'trash') + '</div></li>';
      }).join('') + '</ul>';
    }
    var gaps = holidayGaps().filter(function (g) { return g.missing.some(function (m) { return m.id === l.id; }); });
    if (!ups.length) eb += gaps.length ? '<p class="card-lead"><strong>Nothing is set yet.</strong> Customers see the regular hours every day.</p>' : emptyState('No holiday hours or closures coming up', 'Customers see the regular hours every day.');
    if (gaps.length) {
      eb += '<div class="gaps"><p class="gaps-title">' + ic('clock') + '<span>Coming up with no holiday hours set:</span></p><ul class="gaps-list">' + gaps.map(function (g) {
        return '<li><span>' + E(g.name) + ', ' + E(HD.fmtDate(g.date)) + '</span>' + btn('Add', 'ex-add', 'data-loc="' + l.id + '" data-date="' + g.date + '" data-label="' + E(g.name) + '"', 'btn--sm') + '</li>';
      }).join('') + '</ul></div>';
    }
    eb += '<div class="card-acts">' + (past ? btn('Clear ' + plural(past, 'past date'), 'ex-clearpast', 'data-loc="' + l.id + '"', 'btn--sm btn--quiet') : '') + '</div>';
    h += card('Holiday hours and closures', eb, btn('Add a date', 'ex-add', 'data-loc="' + l.id + '" data-from="head"', 'btn--sm btn--primary', 'plus'));

    /* drive-thru */
    var d = l.driveThru, db = '';
    if (d) {
      db += '<p class="drive-state">' + (d.on ? '<span class="chip chip--open"><i class="dot" aria-hidden="true"></i>Shown on the website</span>' : '<span class="chip chip--muted"><i class="dot" aria-hidden="true"></i>Switched off</span>') + '</p>';
      db += '<p class="drive-sum">' + E(driveSummary(d)) + '. <span class="drive-len">That is ' + E(spanText(driveMinutes(d))) + ' without closing.</span></p>';
      if (d.note) db += '<p class="drive-note">Customers read: “' + E(d.note) + '”</p>';
    } else db += '<p class="card-lead">This shop does not show a drive-thru on the website.</p>';
    db += weekBar(l) + '<p class="wk-cap">' + (d ? '<span class="wk-key wk-key--drive"></span>Drive-thru window <span class="wk-key wk-key--shop"></span>Inside the shop' : '<span class="wk-key wk-key--shop"></span>Inside the shop') + ' <span class="wk-key wk-key--now"></span>Now</p>';
    h += card(d ? 'Drive-thru schedule' : 'The week at a glance', db, btn(d ? 'Edit drive-thru' : 'Add a drive-thru', 'drive-edit', 'data-loc="' + l.id + '"', 'btn--sm', d ? 'edit' : 'plus'), 'span2');

    /* contact */
    var cb = '<dl class="kv"><div><dt>Address</dt><dd>' + E(l.address1) + '<br>' + E(l.city) + '</dd></div><div><dt>Phone</dt><dd>' + (l.phone ? '<a href="' + E(HD.telHref(l.phone)) + '">' + E(l.phone) + '</a>' : 'No number listed') + (l.phoneNote ? '<span class="kv-note">' + E(l.phoneNote) + '</span>' : '') + '</dd></div></dl>';
    h += card('Contact information', cb, btn('Edit contact', 'contact-edit', 'data-loc="' + l.id + '"', 'btn--sm', 'edit'));

    var nb = l.notice ? '<blockquote class="msg">' + E(l.notice) + '</blockquote><p class="card-foot">Showing on the website for this shop now.</p>' : '<p class="card-lead">Nothing posted. Use this for news about just this shop, like a broken espresso machine or a parking change.</p>';
    h += card('Announcement for this shop', nb, btn(l.notice ? 'Edit' : 'Post one', 'notice-edit', 'data-loc="' + l.id + '"', 'btn--sm', l.notice ? 'edit' : 'plus'));

    var ob = '<dl class="kv"><div><dt>Order online button</dt><dd>' + (l.orderUrl ? '<a class="longlink" href="' + href(l.orderUrl) + '" target="_blank" rel="noopener">' + E(l.orderUrl) + '</a>' : 'No ordering link: the button is hidden for this shop') + '</dd></div>' + (l.orderNote ? '<div><dt>Note shown to customers</dt><dd>' + E(l.orderNote) + '</dd></div>' : '') + '</dl>';
    h += card('Ordering link', ob, btn('Edit link', 'order-edit', 'data-loc="' + l.id + '"', 'btn--sm', 'edit'));
    h += '</div>';
    return h;
  };

  /* ---- regular hours ---- */
  function openHoursForm(locId) {
    var l = HD.loc(locId); if (!l) return;
    var h = '<p class="formnote">Set each day. A closing time earlier than the opening time means the shop closes the next day.</p>';
    WEEK.forEach(function (d) {
      var hh = l.hours[d];
      h += '<fieldset class="hr" id="hr-' + d + '"><legend>' + HD.DOW[d] + '</legend><div class="hr-grid">' +
        '<label class="ck hr-closed" for="hr-closed-' + d + '"><input type="checkbox" id="hr-closed-' + d + '" data-input="hr" data-dow="' + d + '"' + (hh ? '' : ' checked') + '><span>Closed</span></label>' +
        '<div class="f"><label for="hr-open-' + d + '">Opens</label><input type="time" id="hr-open-' + d + '" value="' + (hh ? hh[0] : '') + '" data-input="hr" data-dow="' + d + '" aria-describedby="hr-open-' + d + '-e"><p class="err" id="hr-open-' + d + '-e" hidden></p></div>' +
        '<div class="f"><label for="hr-close-' + d + '">Closes</label><input type="time" id="hr-close-' + d + '" value="' + (hh ? hh[1] : '') + '" data-input="hr" data-dow="' + d + '" aria-describedby="hr-close-' + d + '-e hr-hint-' + d + '"><p class="err" id="hr-close-' + d + '-e" hidden></p></div>' +
        '<div class="f hr-note"><label for="hr-note-' + d + '">Note <span class="opt">(optional)</span></label><input type="text" id="hr-note-' + d + '" value="' + E(l.dayNotes[d] || '') + '" placeholder="e.g. Pastries only" maxlength="60"></div></div>' +
        '<p class="hint hint--always hr-hint" id="hr-hint-' + d + '"></p></fieldset>';
    });
    openDrawer({ title: 'Regular hours: ' + l.name, html: h, saveLabel: 'Save hours', kind: 'hours', id: l.id, onSave: function () { saveHours(l.id); } });
    WEEK.forEach(syncHoursRow);
  }
  function syncHoursRow(d) {
    var closed = chk('hr-closed-' + d), o = byId('hr-open-' + d), c = byId('hr-close-' + d), hint = byId('hr-hint-' + d);
    if (!o || !c || !hint) return;
    o.disabled = closed; c.disabled = closed;
    byId('hr-' + d).classList.toggle('is-closed', closed);
    hint.textContent = closed ? 'Closed all day.' : (o.value && c.value && HD.toMins(c.value) < HD.toMins(o.value) ? 'Open ' + HD.fmtHM(o.value) + ' to ' + HD.fmtHM(c.value) + ': closes the next day.' : (o.value && c.value && c.value !== o.value ? 'Open ' + HD.fmtHM(o.value) + ' to ' + HD.fmtHM(c.value) + '.' : ''));
  }
  function saveHours(locId) {
    var l = HD.loc(locId), errs = {}, hours = [], notes = [];
    if (!l) { closeDrawer(); return; }
    for (var d = 0; d < 7; d++) {
      var closed = chk('hr-closed-' + d), o = val('hr-open-' + d), c = val('hr-close-' + d);
      notes[d] = val('hr-note-' + d);
      if (closed) { hours[d] = null; continue; }
      if (!/^\d{2}:\d{2}/.test(o)) errs['hr-open-' + d] = 'Add an opening time for ' + HD.DOW[d] + ', or tick Closed.';
      if (!/^\d{2}:\d{2}/.test(c)) errs['hr-close-' + d] = 'Add a closing time for ' + HD.DOW[d] + ', or tick Closed.';
      else if (o === c) errs['hr-close-' + d] = 'Closing time is the same as opening time.';
      hours[d] = [o.slice(0, 5), c.slice(0, 5)];
    }
    var ordered = {}; WEEK.forEach(function (d) { ['hr-open-' + d, 'hr-close-' + d].forEach(function (k) { if (errs[k]) ordered[k] = errs[k]; }); });
    if (!showErrs(ordered)) return;
    HD.update(function () { l.hours = hours; l.dayNotes = notes; }, l.name + ' regular hours updated', 'hours');
    closeDrawer();
    toast('Regular hours saved for ' + l.name);
  }

  /* ---- holiday hours and closures ---- */
  function openExceptionForm(locId, exId, pre) {
    var l = HD.loc(locId) || HD.state.locations[0], x = exId ? l.exceptions.filter(function (e) { return e.id === exId; })[0] : null;
    if (exId && !x) { toast('That date has already been removed.'); return; }
    pre = pre || {};
    var v = x || { date: pre.date || '', label: pre.label || '', closed: null, open: '', close: '', driveClosed: false }, kind = x ? (x.closed ? 'closed' : 'special') : '';
    var driveLocs = HD.state.locations.filter(function (z) { return !!z.driveThru; }), h = '';
    if (!x) {
      h += '<fieldset class="days"><legend>Which shop?</legend><div class="ckgrid">' + HD.state.locations.map(function (z) {
        return '<label class="ck" for="ex-loc-' + z.id + '"><input type="checkbox" id="ex-loc-' + z.id + '" data-input="ex"' + (z.id === l.id ? ' checked' : '') + '><span>' + E(z.name) + '</span></label>';
      }).join('') + '</div><p class="err" id="ex-loc-' + HD.state.locations[0].id + '-e" hidden></p></fieldset>';
    }
    h += fld({ id: 'ex-date', label: 'Date', type: 'date', value: v.date, req: true, attrs: 'data-input="ex" min="' + today() + '"' });
    h += '<p class="formnote" id="ex-regular"></p>';
    h += fld({ id: 'ex-label', label: 'What to call it (optional)', value: v.label, ph: 'e.g. Closed for Christmas', attrs: 'maxlength="60"', hint: 'Customers see this next to the hours for that day.' });
    h += '<fieldset class="days" id="ex-kind"><legend>That day the shop is <span class="req">required</span></legend><div class="radios">' +
      '<label class="ck" for="ex-kind-closed"><input type="radio" name="ex-kind" id="ex-kind-closed" value="closed" data-input="ex-kind"' + (kind === 'closed' ? ' checked' : '') + '><span>Closed all day</span></label>' +
      '<label class="ck" for="ex-kind-special"><input type="radio" name="ex-kind" id="ex-kind-special" value="special" data-input="ex-kind"' + (kind === 'special' ? ' checked' : '') + '><span>Open with special hours</span></label></div><p class="err" id="ex-kind-closed-e" hidden></p></fieldset>';
    h += '<div id="ex-special"' + (kind === 'special' ? '' : ' hidden') + '><div class="f-row">' + fld({ id: 'ex-open', label: 'Opens', type: 'time', value: v.open, attrs: 'data-input="ex"' }) + fld({ id: 'ex-close', label: 'Closes', type: 'time', value: v.close, attrs: 'data-input="ex"' }) + '</div>' +
      '<p class="hint hint--always" id="ex-span"></p>' + btn('Fill in the regular hours for that day', 'ex-fill', '', 'btn--sm btn--quiet') + '</div>';
    if (driveLocs.length && (!x || l.driveThru)) {
      h += '<div id="ex-drive-box">' + fld({ id: 'ex-drive', label: 'The drive-thru is closed that day too' + (x ? '' : ' (' + driveLocs.map(function (z) { return z.name; }).join(', ') + ')'), type: 'check', value: v.driveClosed, hint: 'Leave this off if the drive-thru keeps its usual schedule.' }) + '</div>';
    }
    openDrawer({
      title: x ? 'Edit ' + HD.fmtDate(x.date, { long: true }) : 'Add holiday hours or a closure', sub: x ? E(l.name) : '', html: h, saveLabel: x ? 'Save date' : 'Add date', focus: v.date ? (v.label ? 'ex-kind-closed' : 'ex-label') : 'ex-date',
      kind: 'exception', id: l.id, onSave: function () { saveException(l.id, x ? x.id : null); }
    });
    syncExceptionForm();
  }
  function exFormLocs(fallback) {
    var picked = HD.state.locations.filter(function (z) { return chk('ex-loc-' + z.id); });
    return byId('ex-loc-' + HD.state.locations[0].id) ? picked : [HD.loc(fallback)];
  }
  function syncExceptionForm() {
    var date = val('ex-date'), reg = byId('ex-regular'), span = byId('ex-span'), o = val('ex-open'), c = val('ex-close'), box = byId('ex-special'), kind = $('input[name="ex-kind"]:checked');
    if (box) box.hidden = !(kind && kind.value === 'special');
    if (reg) {
      if (isYmd(date)) {
        var locs = exFormLocs(drawer.id), dow = HD.parseYmd(date).getDay();
        reg.textContent = locs.length ? 'Regular ' + HD.DOW[dow] + ' hours: ' + locs.map(function (z) { return z.short + ' ' + hoursText(z.hours[dow]); }).join('; ') + '.' : '';
      } else reg.textContent = '';
    }
    if (span) span.textContent = o && c && HD.toMins(c) < HD.toMins(o) ? 'Open ' + HD.fmtHM(o) + ' to ' + HD.fmtHM(c) + ': closes the next day.' : (o && c && o !== c ? 'Open ' + HD.fmtHM(o) + ' to ' + HD.fmtHM(c) + '.' : '');
  }
  function saveException(locId, exId) {
    var errs = {}, date = val('ex-date'), kindEl = $('input[name="ex-kind"]:checked'), kind = kindEl ? kindEl.value : '', o = val('ex-open').slice(0, 5), c = val('ex-close').slice(0, 5), locs = exFormLocs(locId), first = HD.state.locations[0].id;
    if (!exId && !locs.length) errs['ex-loc-' + first] = 'Choose at least one shop.';
    if (!isYmd(date)) errs['ex-date'] = 'Choose the date.';
    if (!kind) errs['ex-kind-closed'] = 'Choose closed all day or special hours.';
    if (kind === 'special') {
      if (!/^\d{2}:\d{2}$/.test(o)) errs['ex-open'] = 'Add the opening time.';
      if (!/^\d{2}:\d{2}$/.test(c)) errs['ex-close'] = 'Add the closing time.';
      else if (o === c) errs['ex-close'] = 'Closing time is the same as opening time.';
    }
    if (!showErrs(errs)) return;
    var label = val('ex-label'), driveClosed = chk('ex-drive'), replaced = 0;
    HD.update(function () {
      locs.forEach(function (l) {
        var before = l.exceptions.length;
        l.exceptions = l.exceptions.filter(function (x) { return x.id !== exId && x.date !== date; }); // one entry per date per shop
        if (!exId && l.exceptions.length < before) replaced++;
        l.exceptions.push({ id: (exId && l.id === locId) ? exId : HD.uid('x'), date: date, label: label, closed: kind === 'closed', open: kind === 'special' ? o : '', close: kind === 'special' ? c : '', driveClosed: !!(l.driveThru && driveClosed) });
      });
    }, (label || (kind === 'closed' ? 'Closure' : 'Special hours')) + ' on ' + HD.fmtDate(date) + (exId ? ' updated for ' : ' added for ') + locs.map(function (l) { return l.short; }).join(' and '), 'hours');
    closeDrawer();
    toast((kind === 'closed' ? 'Closed' : 'Special hours') + ' on ' + HD.fmtDate(date, { long: true }) + ' saved for ' + locs.map(function (l) { return l.short; }).join(' and ') + (replaced ? ' (replaced the entry already on that date)' : ''));
  }
  function deleteException(locId, exId) {
    var l = HD.loc(locId); if (!l) return;
    var x = l.exceptions.filter(function (e) { return e.id === exId; })[0]; if (!x) return;
    var snap = HD.clone(x);
    HD.update(function () { l.exceptions = l.exceptions.filter(function (e) { return e.id !== exId; }); }, (x.label || 'Special hours') + ' on ' + HD.fmtDate(x.date) + ' removed for ' + l.short, 'hours');
    toast(HD.fmtDate(snap.date, { long: true }) + ' is back to regular hours at ' + l.short, function () {
      var cur = HD.loc(locId); if (!cur || cur.exceptions.some(function (e) { return e.date === snap.date; })) return;
      HD.update(function () { cur.exceptions.push(snap); }, (snap.label || 'Special hours') + ' on ' + HD.fmtDate(snap.date) + ' restored for ' + cur.short, 'hours');
      toast('Restored');
    });
  }

  /* ---- drive-thru ---- */
  function openDriveForm(locId) {
    var l = HD.loc(locId); if (!l) return;
    var d = l.driveThru || { on: true, openDow: 2, openAt: '06:00', closeDow: 2, closeAt: '18:00', note: '' }, days = HD.DOW.map(function (n, i) { return [i, n]; }), order = WEEK.map(function (i) { return days[i]; });
    var h = fld({ id: 'dt-on', label: 'Show the drive-thru on the website', type: 'check', value: d.on, attrs: 'data-input="dt"' }) +
      section('The window opens', '<div class="f-row">' + fld({ id: 'dt-odow', label: 'Day', type: 'select', value: d.openDow, options: order, attrs: 'data-input="dt"' }) + fld({ id: 'dt-oat', label: 'Time', type: 'time', value: d.openAt, attrs: 'data-input="dt"' }) + '</div>') +
      section('And stays open until', '<div class="f-row">' + fld({ id: 'dt-cdow', label: 'Day', type: 'select', value: d.closeDow, options: order, attrs: 'data-input="dt"' }) + fld({ id: 'dt-cat', label: 'Time', type: 'time', value: d.closeAt, attrs: 'data-input="dt"' }) + '</div>') +
      '<div class="drive-prev"><p class="drive-prev-title">What customers will see</p><div id="dt-bar"></div><p class="hint hint--always" id="dt-sum"></p></div>' +
      fld({ id: 'dt-note', label: 'Sentence shown to customers (optional)', type: 'textarea', rows: 2, value: d.note, ph: 'e.g. Open around the clock from 4:00 AM Tuesday to 2:00 PM Sunday.', attrs: 'maxlength="160"' });
    openDrawer({ title: (l.driveThru ? 'Drive-thru schedule: ' : 'Add a drive-thru: ') + l.name, html: h, saveLabel: 'Save drive-thru', kind: 'drive', id: l.id, onSave: function () { saveDrive(l.id); } });
    syncDriveForm();
  }
  function readDrive() { return { on: chk('dt-on'), openDow: +val('dt-odow'), openAt: val('dt-oat').slice(0, 5), closeDow: +val('dt-cdow'), closeAt: val('dt-cat').slice(0, 5), note: val('dt-note') }; }
  function syncDriveForm() {
    var l = HD.loc(drawer.id), d = readDrive(), bar = byId('dt-bar'), sum = byId('dt-sum');
    if (!l || !bar || !sum) return;
    var ok = /^\d{2}:\d{2}$/.test(d.openAt) && /^\d{2}:\d{2}$/.test(d.closeAt);
    bar.innerHTML = ok ? weekBar(l, d) : '';
    sum.textContent = !ok ? 'Add both times to see the week.' : (!d.on ? 'Switched off: customers will not see a drive-thru for this shop.' : (d.openDow === d.closeDow && d.openAt === d.closeAt ? 'The opening and closing moments are the same.' : driveSummary(d) + ': ' + spanText(driveMinutes(d)) + ' without closing.'));
  }
  function saveDrive(locId) {
    var l = HD.loc(locId), d = readDrive(), errs = {};
    if (!l) { closeDrawer(); return; }
    if (!/^\d{2}:\d{2}$/.test(d.openAt)) errs['dt-oat'] = 'Add the time the window opens.';
    if (!/^\d{2}:\d{2}$/.test(d.closeAt)) errs['dt-cat'] = 'Add the time the window closes.';
    else if (d.openDow === d.closeDow && d.openAt === d.closeAt) errs['dt-cat'] = 'The window cannot open and close at the same moment.';
    if (!showErrs(errs)) return;
    HD.update(function () { l.driveThru = d; }, l.name + ' drive-thru schedule updated', 'hours');
    closeDrawer();
    toast('Drive-thru schedule saved for ' + l.name);
  }

  /* ---- contact, shop announcement, ordering link ---- */
  function openContactForm(locId) {
    var l = HD.loc(locId); if (!l) return;
    var h = fld({ id: 'lc-addr', label: 'Street address', value: l.address1, req: true, ph: 'e.g. 123 Example Street, Suite 4', attrs: 'maxlength="100" autocomplete="off"' }) +
      fld({ id: 'lc-city', label: 'City, state and ZIP', value: l.city, req: true, ph: 'e.g. Birmingham, AL 35243', attrs: 'maxlength="60" autocomplete="off"' }) +
      fld({ id: 'lc-phone', label: 'Phone (optional)', type: 'tel', value: l.phone, ph: 'e.g. (205) 555-0100', attrs: 'maxlength="24" autocomplete="off"', hint: 'Customers can tap this to call.' }) +
      fld({ id: 'lc-pnote', label: 'Phone note (optional)', type: 'textarea', rows: 2, value: l.phoneNote, ph: 'e.g. Call the main line for this shop.', attrs: 'maxlength="160"' });
    openDrawer({ title: 'Contact information: ' + l.name, html: h, saveLabel: 'Save contact', focus: 'lc-addr', kind: 'contact', id: l.id, onSave: function () {
      var cur = HD.loc(locId), errs = {}, addr = val('lc-addr'), city = val('lc-city'), phone = val('lc-phone');
      if (!cur) { closeDrawer(); return; }
      if (!addr) errs['lc-addr'] = 'Add the street address.';
      if (!city) errs['lc-city'] = 'Add the city, state and ZIP.';
      if (phone && phone.replace(/\D/g, '').length !== 10) errs['lc-phone'] = 'A phone number needs 10 digits, like (205) 555-0100.';
      if (!showErrs(errs)) return;
      HD.update(function () {
        if (addr !== cur.address1 || city !== cur.city) cur.mapsQuery = 'The Heavenly Donut Company, ' + addr + ', ' + city; // keep the map link pointing at the new address
        cur.address1 = addr; cur.city = city; cur.phone = phone; cur.phoneNote = val('lc-pnote');
      }, cur.name + ' contact information updated', 'hours');
      closeDrawer(); toast('Contact information saved for ' + cur.name);
    } });
  }
  function openNoticeForm(locId) {
    var l = HD.loc(locId); if (!l) return;
    var h = fld({ id: 'ln-notice', label: 'Announcement for ' + l.name, type: 'textarea', rows: 3, value: l.notice, ph: 'e.g. The espresso machine is being repaired. Drip coffee and cold brew only today.', attrs: 'maxlength="220"', hint: 'Shown with this shop on the website. Clear it to take the announcement down.' });
    openDrawer({ title: 'Announcement for this shop', sub: E(l.name), html: h, saveLabel: 'Save announcement', focus: 'ln-notice', kind: 'notice', id: l.id, onSave: function () {
      var cur = HD.loc(locId), text = val('ln-notice'); if (!cur) { closeDrawer(); return; }
      HD.update(function () { cur.notice = text; }, text ? 'Announcement posted for ' + cur.name : 'Announcement taken down for ' + cur.name, 'hours');
      closeDrawer(); toast(text ? 'Announcement is showing for ' + cur.name : 'Announcement taken down for ' + cur.name);
    } });
  }
  function openOrderForm(locId) {
    var l = HD.loc(locId); if (!l) return;
    var h = fld({ id: 'lo-url', label: 'Online ordering link (optional)', type: 'url', value: l.orderUrl, ph: 'e.g. https://www.example.com/order', attrs: 'maxlength="300" autocomplete="off" inputmode="url"', hint: 'Leave empty to hide the Order Online button for this shop.' }) +
      fld({ id: 'lo-note', label: 'Note shown to customers (optional)', type: 'textarea', rows: 2, value: l.orderNote, ph: 'e.g. Walk in at this shop.', attrs: 'maxlength="160"' });
    openDrawer({ title: 'Ordering link: ' + l.name, html: h, saveLabel: 'Save link', focus: 'lo-url', kind: 'order', id: l.id, onSave: function () {
      var cur = HD.loc(locId), url = val('lo-url'), errs = {}; if (!cur) { closeDrawer(); return; }
      if (url && !isUrl(url)) errs['lo-url'] = 'A link needs to start with https:// and be a full web address.';
      if (!showErrs(errs)) return;
      HD.update(function () { cur.orderUrl = url; cur.orderNote = val('lo-note'); }, cur.name + ' ordering link updated', 'hours');
      closeDrawer(); toast('Ordering link saved for ' + cur.name);
    } });
  }

  /* ---- the "preview another day or time" tool ---- */
  function openClockForm() {
    var t = HD.now(), picks = [], sat = HD.dayAdd((6 - t.dow + 7) % 7 || 7, t.ymd), mon = HD.dayAdd((1 - t.dow + 7) % 7 || 7, t.ymd), hol = upcomingHolidays(60)[0];
    picks.push([sat + 'T08:00', 'Saturday at 8:00 AM']); picks.push([mon + 'T10:00', 'Monday at 10:00 AM']); picks.push([t.ymd + 'T23:30', 'Tonight at 11:30 PM']);
    if (hol) picks.push([hol.date + 'T09:00', hol.name + ' at 9:00 AM']);
    var h = '<p class="callout callout--plain">' + ic('info') + '<span><strong>This is a preview tool.</strong> It shows what open or closed, the donut of the day, announcements and seasonal items would look like at another moment. It only changes this tab: nothing is saved and the website is not affected.</span></p>' +
      '<div class="f-row">' + fld({ id: 'ck-date', label: 'Date', type: 'date', value: t.ymd, req: true }) + fld({ id: 'ck-time', label: 'Time (Central)', type: 'time', value: hmOf(t.mins), req: true }) + '</div>' +
      '<fieldset class="days"><legend>Or jump to</legend><div class="pickrow">' + picks.map(function (p) { return btn(p[1], 'clock-pick', 'data-at="' + p[0] + '"', 'btn--sm'); }).join('') + '</div></fieldset>';
    openDrawer({
      title: 'Preview another day or time', html: h, kind: 'clock', focus: 'ck-date',
      foot: '<button type="button" class="btn" data-act="drawer-close">Cancel</button>' + (clockPreview ? btn('Back to the real time', 'clock-reset', 'id="clock-reset-drawer"', '') : '') + '<button type="submit" class="btn btn--primary" id="drawer-save">Show this time</button>',
      onSave: function () {
        var d = val('ck-date'), tm = val('ck-time').slice(0, 5), errs = {};
        if (!isYmd(d)) errs['ck-date'] = 'Choose a date.';
        if (!/^\d{2}:\d{2}$/.test(tm)) errs['ck-time'] = 'Choose a time.';
        if (!showErrs(errs)) return;
        setClock(d + 'T' + tm);
      }
    });
  }
  function setClock(at) {
    if (drawer.open && drawer.kind === 'clock') closeDrawer();
    clockPreview = at || null;
    ui.truck.month = '';
    HD.setNow(clockPreview);
    toast(clockPreview ? 'Previewing ' + nowLabel() + '. Only this tab is affected.' : 'Back to the real time.');
  }

  /* ================= WEBSITE CONTENT (draft, preview, publish) ================= */
  var PAGES = [['index.html', 'Home'], ['menu.html', 'Menu'], ['locations.html', 'Locations'], ['donut-truck.html', 'Donut truck'], ['story.html', 'Our story'], ['events.html', 'Events'], ['news.html', 'In the news'], ['rewards.html', 'Rewards'], ['gift-cards.html', 'Gift cards'], ['careers.html', 'Careers'], ['contact.html', 'Contact'], ['faq.html', 'FAQ']];
  var CONTENT_TABS = [['', 'Homepage'], ['gallery', 'Photo gallery'], ['testimonials', 'Testimonials'], ['press', 'Press'], ['events', 'Events'], ['faqs', 'FAQs'], ['careers', 'Careers'], ['links', 'Links']];
  var PREVIEW_PAGE = { '': 'index.html', gallery: 'index.html', testimonials: 'index.html', press: 'news.html', events: 'events.html', faqs: 'faq.html', careers: 'careers.html', links: 'index.html' };
  var CHECKS = { ok: ['Link works', 'chip--open'], dead: ['Link is dead', 'chip--bad'], unchecked: ['Not checked', 'chip--gold'] };
  var OTHER = '__other';
  function isLink(s) {
    if (/^https?:\/\//i.test(s)) return isUrl(s);
    var m = /^([a-z0-9-]+\.html)(#[\w-]+)?$/i.exec(s);
    return !!m && PAGES.some(function (p) { return p[0] === m[1]; });
  }
  function contentTab() { return CONTENT_TABS.some(function (t) { return t[0] === ui.sub; }) ? ui.sub : ''; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function quote(s, n) { return '“' + cut(s, n || 44) + '”'; }
  function whereOptions() { return HD.state.locations.map(function (l) { return [l.name, l.name]; }).concat([['The donut truck', 'The donut truck'], [OTHER, 'Somewhere else']]); }

  /* One description per kind of content: where it lives, what the form asks, how it is checked. */
  var COLL = {
    announce: {
      noun: 'announcement', tab: '', prefix: 'a', list: function (c) { return c.announce; }, name: function (x) { return x.text; }, title: ['Post an announcement', 'Edit announcement'], save: ['Add announcement', 'Save announcement'],
      blank: { kind: 'special', text: '', link: '', linkLabel: '', start: '', end: '', on: true },
      fields: [
        { k: 'text', label: 'What should it say?', type: 'textarea', rows: 3, req: true, max: 220, ph: 'e.g. Closed Christmas Day. Back Saturday at 7:00 AM.' },
        { k: 'kind', label: 'What kind of news is it?', type: 'select', options: HD.ANNOUNCE_KINDS },
        [{ k: 'link', label: 'Link to a page (optional)', link: true, list: 'cf-pages', ph: 'e.g. menu.html', max: 300 }, { k: 'linkLabel', label: 'Words on the link', ph: 'e.g. See the menu', max: 40 }],
        [{ k: 'start', label: 'Start showing on (optional)', type: 'date' }, { k: 'end', label: 'Stop showing after (optional)', type: 'date' }],
        { k: 'on', label: 'Show this on the website', type: 'check', hint: 'Leave the dates empty to show it until you turn it off.' }
      ],
      check: function (v, errs) {
        if (v.start && v.end && v.end < v.start) errs['cf-end'] = 'The last day is before the first day.';
        if (v.link && !v.linkLabel) errs['cf-linkLabel'] = 'Add a few words for the link, like “See the menu”.';
      }
    },
    banners: {
      noun: 'banner', tab: '', prefix: 'b', list: function (c) { return c.banners; }, name: function (x) { return x.title; }, title: ['Add a promotional banner', 'Edit banner'], save: ['Add banner', 'Save banner'],
      blank: { title: '', text: '', cta: '', link: '', on: true },
      fields: [
        { k: 'title', label: 'Headline', req: true, max: 70, ph: 'e.g. Join Heavenly Rewards' },
        { k: 'text', label: 'Supporting line (optional)', type: 'textarea', rows: 3, max: 220, ph: 'e.g. Get 25 points just for joining.' },
        [{ k: 'cta', label: 'Button words', max: 30, ph: 'e.g. Join the Club' }, { k: 'link', label: 'Button goes to', link: true, list: 'cf-pages', ph: 'e.g. rewards.html', max: 300 }],
        { k: 'on', label: 'Show this on the website', type: 'check' }
      ],
      check: function (v, errs) { if (v.cta && !v.link) errs['cf-link'] = 'Choose where the button goes.'; if (v.link && !v.cta) errs['cf-cta'] = 'Add the words for the button.'; }
    },
    gallery: {
      noun: 'photo', tab: 'gallery', prefix: 'g', list: function (c) { return c.gallery; }, name: function (x) { return x.alt; }, title: ['Add a photo', 'Edit photo'], save: ['Add photo', 'Save photo'],
      blank: { img: '', alt: '', credit: '', on: true },
      fields: [
        { html: function () { return '<input class="sr" type="file" id="cf-file" accept="image/*" data-input="cf-file" aria-label="Choose a photo" aria-describedby="cf-file-e"><div class="photobox" id="cf-photobox">' + galleryBoxHtml() + '</div><p class="err" id="cf-file-e" hidden></p><p class="hint hint--always">In this preview the photo is kept in this browser only.</p>'; } },
        { k: 'alt', label: 'Describe the photo', type: 'textarea', rows: 2, req: true, max: 160, ph: 'e.g. A dozen assorted donuts in an open box', hint: 'Read aloud to people who cannot see the picture.', reqMsg: 'Describe the photo in a few words. It is required.' },
        { k: 'credit', label: 'Photo credit (optional)', max: 80, ph: 'e.g. Photographer name / Publication' },
        { k: 'on', label: 'Show this on the website', type: 'check' }
      ],
      check: function (v, errs) { if (!cform.img) errs['cf-file'] = 'Choose a photo to upload.'; }
    },
    testimonials: {
      noun: 'testimonial', tab: 'testimonials', prefix: 't', list: function (c) { return c.testimonials; }, name: function (x) { return x.who; }, title: ['Add a testimonial', 'Edit testimonial'], save: ['Add testimonial', 'Save testimonial'],
      blank: { quote: '', who: '', where: '', kind: 'customer', on: true },
      fields: [
        { k: 'quote', label: 'What they said', type: 'textarea', rows: 4, req: true, max: 400, ph: 'e.g. Worth the drive every Saturday.' },
        [{ k: 'who', label: 'Who said it', req: true, max: 60, ph: 'e.g. J.T.' }, { k: 'where', label: 'Where it is from', max: 80, ph: 'e.g. Customer' }],
        { k: 'kind', label: 'Kind', type: 'select', options: [['customer', 'Customer review'], ['press', 'Press quote']] },
        { k: 'on', label: 'Show this on the website', type: 'check' }
      ]
    },
    press: {
      noun: 'press item', tab: 'press', prefix: 'p', list: function (c) { return c.press; }, name: function (x) { return x.outlet + ': ' + x.title; }, title: ['Add press coverage', 'Edit press coverage'], save: ['Add coverage', 'Save coverage'],
      blank: { outlet: '', title: '', year: '', line: '', quote: '', url: '', check: 'unchecked', altUrl: '', altLabel: '', national: false, on: true },
      fields: [
        [{ k: 'outlet', label: 'Publication', req: true, max: 60, ph: 'e.g. Example Magazine' }, { k: 'year', label: 'Year (optional)', max: 4, ph: 'e.g. 2026', attrs: 'inputmode="numeric"' }],
        { k: 'title', label: 'Title of the article or list', req: true, max: 160, ph: 'e.g. The Best Donuts in the South' },
        { k: 'line', label: 'One-line summary (optional)', max: 160, ph: 'e.g. Named one of nine bakeries on the list.' },
        { k: 'quote', label: 'A quote from it (optional)', type: 'textarea', rows: 3, max: 400, ph: 'e.g. Worth planning a morning around.' },
        { k: 'url', label: 'Link to the article (optional)', type: 'url', max: 400, ph: 'e.g. https://www.example.com/article', attrs: 'data-input="cf-url" inputmode="url"' },
        { k: 'check', label: 'Link status', type: 'select', options: [['ok', 'Link works'], ['dead', 'Link is dead'], ['unchecked', 'Not checked']], hint: 'Open the link yourself, then set this. A dead link is not shown as a link on the website.' },
        [{ k: 'altUrl', label: 'Backup link (optional)', type: 'url', max: 400, ph: 'e.g. https://www.example.com/report', attrs: 'inputmode="url"' }, { k: 'altLabel', label: 'Words on the backup link', max: 60, ph: 'e.g. A local report' }],
        { k: 'national', label: 'This is national coverage', type: 'check' },
        { k: 'on', label: 'Show this on the website', type: 'check' }
      ],
      check: function (v, errs) {
        if (v.year && !/^(19|20)\d{2}$/.test(v.year)) errs['cf-year'] = 'Use a four-digit year, like 2026.';
        if (v.altUrl && !v.altLabel) errs['cf-altLabel'] = 'Add a few words for the backup link.';
      }
    },
    events: {
      noun: 'event', tab: 'events', prefix: 'e', list: function (c) { return c.events; }, name: function (x) { return x.title; }, title: ['Add an event', 'Edit event'], save: ['Add event', 'Save event'],
      blank: { title: '', date: '', start: '', end: '', where: '', loc: '', desc: '', link: '', on: true },
      fields: [
        { k: 'title', label: 'Name of the event', req: true, max: 90, ph: 'e.g. Donut truck at the farmers market' },
        [{ k: 'date', label: 'Date', type: 'date', req: true }, {
          html: function (v) {
            var known = whereOptions().some(function (o) { return o[0] === v.where; }), sel = v.where ? (known ? v.where : OTHER) : HD.state.locations[0].name;
            return fld({ id: 'cf-wheresel', label: 'Where', type: 'select', value: sel, options: whereOptions(), attrs: 'data-input="cf-where"' });
          }
        }],
        { html: function (v) { var known = whereOptions().some(function (o) { return o[0] === v.where; }); return '<div id="cf-wherebox"' + (v.where && !known ? '' : ' hidden') + '>' + fld({ id: 'cf-wheretext', label: 'Name the place', value: known ? '' : v.where, ph: 'e.g. Example Park pavilion', attrs: 'maxlength="100"' }) + '</div>'; } },
        [{ k: 'start', label: 'Starts (optional)', type: 'time' }, { k: 'end', label: 'Ends (optional)', type: 'time' }],
        { k: 'desc', label: 'Description (optional)', type: 'textarea', rows: 3, max: 400, ph: 'e.g. Fresh donuts and coffee from the truck all morning.' },
        { k: 'link', label: 'Link for more details (optional)', link: true, list: 'cf-pages', max: 300, ph: 'e.g. https://www.example.com/event', hint: 'Shown as a “Details” button on the event.' },
        { k: 'on', label: 'Show this on the website', type: 'check' }
      ],
      read: function (v) {
        var sel = val('cf-wheresel'), l = HD.state.locations.filter(function (x) { return x.name === sel; })[0];
        v.where = sel === OTHER ? val('cf-wheretext') : sel;
        v.loc = l ? l.id : (sel === 'The donut truck' ? 'truck' : '');
      },
      check: function (v, errs) {
        if (!v.where) errs['cf-wheretext'] = 'Say where it is happening.';
        if (v.start && v.end && v.end <= v.start) errs['cf-end'] = 'The end time needs to be after the start time.';
        if (v.end && !v.start) errs['cf-start'] = 'Add a start time, or clear the end time.';
      }
    },
    faqs: {
      noun: 'question', tab: 'faqs', prefix: 'f', list: function (c) { return c.faqs; }, name: function (x) { return x.q; }, title: ['Add a question', 'Edit question'], save: ['Add question', 'Save question'],
      blank: { group: '', q: '', a: '', on: true },
      fields: [
        { k: 'group', label: 'Group', req: true, list: 'cf-groups', max: 40, ph: 'e.g. Hours & locations', hint: 'Pick an existing group or type a new one.' },
        { k: 'q', label: 'Question', req: true, max: 160, ph: 'e.g. Do you take custom orders?' },
        { k: 'a', label: 'Answer', type: 'textarea', rows: 4, req: true, max: 600, ph: 'e.g. Yes. Call the shop at least two days ahead.' },
        { k: 'on', label: 'Show this on the website', type: 'check' }
      ]
    },
    openings: {
      noun: 'job opening', tab: 'careers', prefix: 'j', list: function (c) { return c.careers.openings; }, name: function (x) { return x.title; }, title: ['Add a job opening', 'Edit job opening'], save: ['Add opening', 'Save opening'],
      blank: { title: '', where: '', note: '', on: true },
      fields: [
        { k: 'title', label: 'Job title', req: true, max: 60, ph: 'e.g. Morning counter help' },
        { k: 'where', label: 'Where (optional)', max: 80, ph: 'e.g. Either shop' },
        { k: 'note', label: 'A sentence about it (optional)', type: 'textarea', rows: 3, max: 300, ph: 'e.g. Early starts, weekends included.' },
        { k: 'on', label: 'Show this on the website', type: 'check' }
      ]
    }
  };
  function flatFields(fields, out) { out = out || []; fields.forEach(function (f) { if (Array.isArray(f)) flatFields(f, out); else if (!f.html) out.push(f); }); return out; }
  function specHtml(fields, v) {
    return fields.map(function (f) {
      if (Array.isArray(f)) return '<div class="f-row">' + specHtml(f, v) + '</div>';
      if (f.html) return f.html(v);
      return fld({ id: 'cf-' + f.k, label: f.label, type: f.link ? 'text' : f.type, value: v[f.k], req: f.req, ph: f.ph, hint: f.hint, rows: f.rows, options: f.options,
        attrs: (f.max ? 'maxlength="' + f.max + '"' : '') + (f.list ? ' list="' + f.list + '" autocomplete="off"' : '') + (f.attrs ? ' ' + f.attrs : '') });
    }).join('');
  }
  function findIn(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function cFind(coll, id) { return findIn(COLL[coll].list(HD.working()), id); }
  function draftToast(msg) { toast(msg + ' Saved as a draft: publish to make it live.'); }

  var cform = null; // { coll, id, img } while a content form is open
  function galleryBoxHtml() {
    var img = cform && cform.img;
    return '<div class="photobox-prev photobox-prev--wide">' + (img ? '<img src="' + E(HD.img(img, true)) + '" alt="The chosen photo">' : ringMark()) + '</div><div class="photobox-side"><p class="photobox-state">' + (img ? 'Photo chosen.' : 'No photo chosen yet.') + '</p><div class="photobox-acts"><label class="btn btn--sm filebtn" for="cf-file">' + ic('image') + '<span>' + (img ? 'Replace photo' : 'Choose a photo') + '</span></label></div></div>';
  }
  function openContentForm(coll, id) {
    var C = COLL[coll], x = id ? cFind(coll, id) : null;
    if (id && !x) { toast('That ' + C.noun + ' is no longer there.'); return; }
    var v = x ? HD.clone(x) : HD.clone(C.blank), groups = {};
    cform = { coll: coll, id: x ? x.id : null, img: v.img || '' };
    HD.working().faqs.forEach(function (f) { groups[f.group] = true; });
    var h = specHtml(C.fields, v) +
      '<datalist id="cf-pages">' + PAGES.map(function (p) { return '<option value="' + p[0] + '">' + E(p[1]) + '</option>'; }).join('') + '</datalist>' +
      '<datalist id="cf-groups">' + Object.keys(groups).map(function (g) { return '<option value="' + E(g) + '"></option>'; }).join('') + '</datalist>';
    if (x) h += '<div class="dangerzone"><p>No longer needed?</p>' + btn('Remove this ' + C.noun, 'c-del', 'data-coll="' + coll + '" data-id="' + E(x.id) + '"', 'btn--sm btn--danger', 'trash') + '</div>';
    var first = flatFields(C.fields)[0];
    openDrawer({ title: C.title[x ? 1 : 0], sub: 'Saved as a draft first. Customers see it after you publish.', html: h, saveLabel: C.save[x ? 1 : 0], focus: 'cf-' + first.k, kind: 'content', id: coll, onSave: saveContentForm });
  }
  function saveContentForm() {
    var f = cform, C = COLL[f.coll], fields = flatFields(C.fields), v = {}, errs = {};
    fields.forEach(function (d) { v[d.k] = d.type === 'check' ? chk('cf-' + d.k) : val('cf-' + d.k); });
    if (C.read) C.read(v);
    if (f.coll === 'gallery') v.img = f.img;
    fields.forEach(function (d) {
      var x = v[d.k], id = 'cf-' + d.k;
      if (d.req && !x) errs[id] = d.reqMsg || 'This one is needed.';
      else if (d.type === 'url' && x && !isUrl(x)) errs[id] = 'A link needs to be a full web address starting with https://';
      else if (d.link && x && !isLink(x)) errs[id] = 'Use a page of this site (like menu.html) or a full web address starting with https://';
      else if (d.type === 'date' && x && !isYmd(x)) errs[id] = 'Choose a real date.';
    });
    if (C.check) C.check(v, errs);
    if (!showErrs(errs)) return;
    var existing = f.id ? cFind(f.coll, f.id) : null;
    if (f.id && !existing) { closeDrawer(); toast('That ' + C.noun + ' is no longer there.'); return; }
    if (existing) {
      var changed = Object.keys(v).some(function (k) { return String(existing[k] == null ? '' : existing[k]) !== String(v[k] == null ? '' : v[k]); });
      if (!changed) { closeDrawer(); toast('Nothing was changed.'); return; }
      if (f.coll === 'press' && v.url !== existing.url && v.check === existing.check) v.check = 'unchecked'; // a new address has not been checked yet
    }
    var name = C.name(v);
    HD.editContent(function (c) {
      var list = C.list(c), cur = f.id ? findIn(list, f.id) : null;
      if (cur) Object.keys(v).forEach(function (k) { cur[k] = v[k]; });
      else { v.id = HD.uid(C.prefix); list.push(v); }
    }, cap(C.noun) + (existing ? ' edited: ' : ' added: ') + quote(name));
    closeDrawer();
    draftToast(cap(C.noun) + (existing ? ' updated.' : ' added.'));
  }
  function cToggle(coll, id) {
    var C = COLL[coll], x = cFind(coll, id); if (!x) return;
    var on = x.on === false, name = C.name(x);
    HD.editContent(function (c) { var cur = findIn(C.list(c), id); if (cur) cur.on = on; }, cap(C.noun) + (on ? ' turned on: ' : ' turned off: ') + quote(name));
    draftToast(cap(C.noun) + (on ? ' will show on the website.' : ' will be hidden from the website.'));
  }
  function cAskDelete(coll, id) {
    var C = COLL[coll], x = cFind(coll, id); if (!x) return;
    confirmBox({
      title: 'Remove this ' + C.noun + '?', danger: true, ok: 'Remove',
      html: '<p>' + E(quote(C.name(x), 90)) + '</p><p>It comes off the website the next time you publish. Until then you can get it back with “Discard changes”.</p>',
      onOk: function () {
        HD.editContent(function (c) { var list = C.list(c), i = list.indexOf(findIn(list, id)); if (i >= 0) list.splice(i, 1); }, cap(C.noun) + ' removed: ' + quote(C.name(x)));
        if (drawer.open && drawer.kind === 'content') closeDrawer();
        draftToast(cap(C.noun) + ' removed.');
      }
    });
  }
  function cMove(coll, id, dir) {
    var C = COLL[coll], list = C.list(HD.working()), x = findIn(list, id); if (!x) return;
    var i = list.indexOf(x), j = i + dir;
    if (coll === 'faqs') { while (j >= 0 && j < list.length && list[j].group !== x.group) j += dir; }
    if (j < 0 || j >= list.length) return;
    HD.editContent(function (c) { var l = C.list(c), a = l.indexOf(findIn(l, id)), moved = l.splice(a, 1)[0]; l.splice(j, 0, moved); }, cap(C.noun) + ' moved ' + (dir < 0 ? 'up: ' : 'down: ') + quote(C.name(x)));
  }

  /* ---- rows ---- */
  function switchBtn(coll, x, name) {
    var on = x.on !== false;
    return '<button type="button" class="sw' + (on ? ' is-on' : '') + '" role="switch" aria-checked="' + on + '" data-act="c-toggle" data-coll="' + coll + '" data-id="' + E(x.id) + '" aria-label="Show on the website: ' + E(cut(name, 60)) + '"><span class="sw-track" aria-hidden="true"><span class="sw-knob"></span></span><span class="sw-text" aria-hidden="true">' + (on ? 'On' : 'Off') + '</span></button>';
  }
  function cRow(coll, x, o) {
    var name = COLL[coll].name(x), short = cut(name, 40), h = '<li class="crow' + (x.on === false ? ' is-off' : '') + '">' + (o.thumb || '');
    h += '<div class="crow-main"><p class="crow-title">' + o.title + '</p>' + (o.sub ? '<p class="crow-sub">' + o.sub + '</p>' : '') + (o.chips ? '<p class="crow-chips">' + o.chips + '</p>' : '') + '</div><div class="crow-acts">' + switchBtn(coll, x, name);
    if (o.move) {
      h += '<button type="button" class="iconbtn" data-act="c-move" data-dir="-1" data-coll="' + coll + '" data-id="' + E(x.id) + '" aria-label="Move up: ' + E(short) + '"' + (o.first ? ' disabled' : '') + '>' + ic('up') + '</button>' +
        '<button type="button" class="iconbtn" data-act="c-move" data-dir="1" data-coll="' + coll + '" data-id="' + E(x.id) + '" aria-label="Move down: ' + E(short) + '"' + (o.last ? ' disabled' : '') + '>' + ic('down') + '</button>';
    }
    h += '<button type="button" class="iconbtn" data-act="c-edit" data-coll="' + coll + '" data-id="' + E(x.id) + '" aria-label="Edit: ' + E(short) + '">' + ic('edit') + '</button>' +
      '<button type="button" class="iconbtn" data-act="c-del" data-coll="' + coll + '" data-id="' + E(x.id) + '" aria-label="Remove: ' + E(short) + '">' + ic('trash') + '</button></div></li>';
    return h;
  }
  function addBtn(coll, label, cls) { return btn(label, 'c-add', 'data-coll="' + coll + '"', 'btn--sm ' + (cls || ''), 'plus'); }
  function cList(coll, rows, emptyTitle, emptyText) {
    return rows.length ? '<ul class="crows">' + rows.join('') + '</ul>' : emptyState(emptyTitle, emptyText, addBtn(coll, COLL[coll].title[0], 'btn--primary'));
  }

  /* ---- the tabs ---- */
  function tabHome(w) {
    var h = '';
    h += card('Homepage headline', '<p class="hero-head">' + E(w.hero.head) + '</p><p class="hero-sub">' + E(w.hero.sub) + '</p>', btn('Edit headline', 'hero-edit', '', 'btn--sm', 'edit'), 'span2');
    h += card('Announcements', cList('announce', w.announce.map(function (a, i) {
      return cRow('announce', a, { title: E(a.text), sub: E(HD.label(HD.ANNOUNCE_KINDS, a.kind)) + ' · ' + E(annWindow(a)) + (a.link ? ' · links to ' + E(a.linkLabel || a.link) : ''), chips: annChip(a), move: true, first: i === 0, last: i === w.announce.length - 1 });
    }), 'No announcements', 'Post one for holiday hours, a daily special or a truck stop.'), addBtn('announce', 'Post an announcement'), 'span2');

    var feat = w.featured.map(function (id) { return HD.item(id); }).filter(Boolean), pickable = HD.state.items.filter(function (i) { return !i.hidden && w.featured.indexOf(i.id) < 0; }).sort(function (a, b) { return a.name < b.name ? -1 : 1; }), fb = '';
    fb += '<p class="card-lead">The donuts shown off on the homepage, in this order.</p>';
    fb += feat.length ? '<ol class="feat">' + feat.map(function (it, i) {
      return '<li class="feat-row"><span class="feat-n">' + (i + 1) + '</span>' + thumb(it, 'thumb--sm') + '<span class="feat-name">' + E(it.name) + '</span><span class="feat-acts">' +
        '<button type="button" class="iconbtn" data-act="feat-move" data-dir="-1" data-id="' + E(it.id) + '" aria-label="Move ' + E(it.name) + ' earlier"' + (i === 0 ? ' disabled' : '') + '>' + ic('up') + '</button>' +
        '<button type="button" class="iconbtn" data-act="feat-move" data-dir="1" data-id="' + E(it.id) + '" aria-label="Move ' + E(it.name) + ' later"' + (i === feat.length - 1 ? ' disabled' : '') + '>' + ic('down') + '</button>' +
        '<button type="button" class="iconbtn" data-act="feat-del" data-id="' + E(it.id) + '" aria-label="Stop featuring ' + E(it.name) + '">' + ic('x') + '</button></span></li>';
    }).join('') + '</ol>' : emptyState('No featured donuts', 'Pick a few favourites below.');
    fb += '<div class="featadd"><div class="f"><label for="feat-pick">Feature another donut</label><select id="feat-pick">' + optionsHtml([['', 'Choose a product']].concat(pickable.map(function (i) { return [i.id, i.name]; })), '') + '</select></div>' + btn('Add', 'feat-add', '', 'btn--sm', 'plus') + '</div>';
    h += card('Featured donuts', fb);

    h += card('Promotional banners', cList('banners', w.banners.map(function (b, i) {
      return cRow('banners', b, { title: E(b.title), sub: E(cut(b.text, 120)) + (b.cta ? ' · Button: ' + E(b.cta) : ''), move: true, first: i === 0, last: i === w.banners.length - 1 });
    }), 'No banners', 'A banner is a bigger promotion with a button, like Rewards.'), addBtn('banners', 'Add a banner'));
    return '<div class="grid2">' + h + '</div>';
  }
  function tabGallery(w) {
    var rows = w.gallery.map(function (g, i) {
      return '<li class="gcard' + (g.on === false ? ' is-off' : '') + '"><div class="gcard-img"><img src="' + E(HD.img(g.img, true)) + '" alt="" loading="lazy" decoding="async">' + (g.on === false ? '<span class="tag tag--ink gcard-flag">Hidden</span>' : '') + '</div><div class="gcard-body"><p class="gcard-alt">' + E(g.alt || 'No description yet') + '</p>' + (g.credit ? '<p class="gcard-credit">Photo: ' + E(g.credit) + '</p>' : '') +
        '<div class="gcard-acts">' + switchBtn('gallery', g, g.alt || 'photo ' + (i + 1)) +
        '<button type="button" class="iconbtn" data-act="c-move" data-dir="-1" data-coll="gallery" data-id="' + E(g.id) + '" aria-label="Move earlier: ' + E(cut(g.alt, 40)) + '"' + (i === 0 ? ' disabled' : '') + '>' + ic('left') + '</button>' +
        '<button type="button" class="iconbtn" data-act="c-move" data-dir="1" data-coll="gallery" data-id="' + E(g.id) + '" aria-label="Move later: ' + E(cut(g.alt, 40)) + '"' + (i === w.gallery.length - 1 ? ' disabled' : '') + '>' + ic('right') + '</button>' +
        '<button type="button" class="iconbtn" data-act="c-edit" data-coll="gallery" data-id="' + E(g.id) + '" aria-label="Edit: ' + E(cut(g.alt, 40)) + '">' + ic('edit') + '</button>' +
        '<button type="button" class="iconbtn" data-act="c-del" data-coll="gallery" data-id="' + E(g.id) + '" aria-label="Remove: ' + E(cut(g.alt, 40)) + '">' + ic('trash') + '</button></div></div></li>';
    });
    return card('Photo gallery', '<p class="card-lead">Shown in this order. Every photo needs a short description for people who cannot see it.</p>' + (rows.length ? '<ul class="ggrid">' + rows.join('') + '</ul>' : emptyState('No photos yet', 'Upload a few favourites from the shop.', addBtn('gallery', 'Add a photo', 'btn--primary'))), addBtn('gallery', 'Add a photo', 'btn--primary'));
  }
  function tabTestimonials(w) {
    return card('Testimonials', cList('testimonials', w.testimonials.map(function (t, i) {
      return cRow('testimonials', t, { title: '“' + E(t.quote) + '”', sub: E(t.who) + (t.where ? ', ' + E(t.where) : ''), chips: '<span class="tag">' + (t.kind === 'press' ? 'Press quote' : 'Customer review') + '</span>', move: true, first: i === 0, last: i === w.testimonials.length - 1 });
    }), 'No testimonials', 'Add a kind word from a customer or a line from the press.'), addBtn('testimonials', 'Add a testimonial', 'btn--primary'));
  }
  function tabPress(w) {
    var dead = w.press.filter(function (p) { return p.check === 'dead' && p.on !== false; }).length, unch = w.press.filter(function (p) { return p.check === 'unchecked' && p.on !== false; }).length, lead = '';
    if (dead || unch) lead = '<p class="callout callout--gold">' + ic('warn') + '<span>' + (dead ? '<strong>' + plural(dead, 'link is', 'links are') + ' dead.</strong> ' : '') + (unch ? plural(unch, 'link has', 'links have') + ' not been checked: the publisher blocks automatic checks, so open ' + (unch === 1 ? 'it' : 'them') + ' yourself. ' : '') + 'Dead links are best replaced with a backup link.</span></p>';
    return card('Press coverage', lead + cList('press', w.press.map(function (p, i) {
      var ck = CHECKS[p.check] || CHECKS.unchecked;
      return cRow('press', p, {
        title: E(p.outlet) + (p.year ? ' <span class="crow-year">' + E(p.year) + '</span>' : ''), sub: E(p.title) + (p.line ? '<span class="crow-line">' + E(p.line) + '</span>' : ''),
        chips: (p.url ? '<span class="chip ' + ck[1] + '"><i class="dot" aria-hidden="true"></i>' + ck[0] + '</span><a class="crow-link" href="' + href(p.url) + '" target="_blank" rel="noopener">Open link<span class="sr"> for ' + E(p.outlet) + ': ' + E(cut(p.title, 40)) + '</span>' + ic('ext') + '</a>' : '<span class="chip chip--muted"><i class="dot" aria-hidden="true"></i>No link</span>') +
          (p.altUrl ? '<a class="crow-link" href="' + href(p.altUrl) + '" target="_blank" rel="noopener">' + E(p.altLabel || 'Backup link') + ic('ext') + '</a>' : '') + (p.national ? '<span class="tag tag--sky">National</span>' : '<span class="tag">Local</span>'),
        move: true, first: i === 0, last: i === w.press.length - 1
      });
    }), 'No press coverage', 'Add an article, a list or a TV mention.'), addBtn('press', 'Add coverage', 'btn--primary'));
  }
  function tabEvents(w) {
    var t = today(), up = w.events.filter(function (e) { return e.date >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }), past = w.events.filter(function (e) { return e.date < t; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    function row(e) { return cRow('events', e, { thumb: dateBlk(e.date), title: E(e.title), sub: E([HD.fmtDate(e.date, { long: true, year: true }), timeRange(e), e.where].filter(Boolean).join(' · ')) + (e.desc ? '<span class="crow-line">' + E(cut(e.desc, 140)) + '</span>' : '') }); }
    var h = '';
    if (!w.events.length) {
      h = emptyState('No events on the website yet', 'That is fine: the public Events page shows a friendly “nothing on the calendar right now” message until you add one. Add a truck stop, a tasting or a holiday pop-up when you have one.', addBtn('events', 'Add an event', 'btn--primary'));
    } else {
      h = (up.length ? '<ul class="crows">' + up.map(row).join('') + '</ul>' : emptyState('Nothing coming up', 'Every event here is in the past, so the public page is showing its “nothing on the calendar” message.', addBtn('events', 'Add an event', 'btn--primary')));
      if (past.length) h += '<h3 class="subhead">Already happened <span class="subhead-note">(no longer shown on the website)</span></h3><ul class="crows crows--past">' + past.map(row).join('') + '</ul>';
    }
    return card('Events', h, addBtn('events', 'Add an event', 'btn--primary'));
  }
  function tabFaqs(w) {
    var groups = [], by = {}, h = '';
    w.faqs.forEach(function (f) { if (!by[f.group]) { by[f.group] = []; groups.push(f.group); } by[f.group].push(f); });
    if (!w.faqs.length) h = emptyState('No questions yet', 'Add the things customers ask most.', addBtn('faqs', 'Add a question', 'btn--primary'));
    groups.forEach(function (g) {
      h += '<h3 class="subhead">' + E(g) + '</h3><ul class="crows">' + by[g].map(function (f, i) { return cRow('faqs', f, { title: E(f.q), sub: E(f.a), move: true, first: i === 0, last: i === by[g].length - 1 }); }).join('') + '</ul>';
    });
    return card('Frequently asked questions', h, addBtn('faqs', 'Add a question', 'btn--primary'));
  }
  function tabCareers(w) {
    var h = card('Careers page introduction', '<p class="hero-sub">' + E(w.careers.intro) + '</p>', btn('Edit introduction', 'careers-edit', '', 'btn--sm', 'edit'));
    h += card('Job openings', cList('openings', w.careers.openings.map(function (j, i) {
      return cRow('openings', j, { title: E(j.title), sub: (j.where ? E(j.where) : '') + (j.note ? '<span class="crow-line">' + E(j.note) + '</span>' : ''), move: true, first: i === 0, last: i === w.careers.openings.length - 1 });
    }), 'No openings listed', 'The Careers page still shows your introduction and the application form.'), addBtn('openings', 'Add an opening'));
    return '<div class="grid2">' + h + '</div>';
  }
  var LINKS = [['order', 'Order online'], ['rewards', 'Rewards sign-up'], ['mailing', 'Mailing list sign-up'], ['gift', 'Gift cards'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['twitter', 'X / Twitter']];
  function tabLinks(w) {
    var L = w.links, h = '<dl class="linklist">' + LINKS.map(function (l) {
      var v = L[l[0]];
      return '<div class="linkrow"><dt>' + l[1] + '</dt><dd>' + (v ? '<a class="longlink" href="' + href(v) + '" target="_blank" rel="noopener">' + E(v) + '</a>' : '<span class="linkrow-none">Not set</span>') +
        (l[0] === 'gift' && !v && L.giftNote ? '<p class="callout callout--gold">' + ic('warn') + '<span><strong>Left blank on purpose.</strong> ' + E(L.giftNote) + ' Until a working link is added, the Gift Cards page does not send customers to a broken page.</span></p>' : '') + '</dd></div>';
    }).join('') + '</dl>';
    return card('Links to other services', h, btn('Edit links', 'links-edit', '', 'btn--sm', 'edit')) +
      '<p class="aside">Check the linked pages after a change: <a href="rewards.html' + (HD.hasDraft() ? '?preview=draft' : '') + '" target="_blank" rel="noopener">Rewards page</a> · <a href="gift-cards.html' + (HD.hasDraft() ? '?preview=draft' : '') + '" target="_blank" rel="noopener">Gift Cards page</a></p>';
  }
  function pubBar(tab) {
    var page = PREVIEW_PAGE[tab], s = HD.state, n = s.draftChanges.length;
    if (!HD.hasDraft()) return '';
    return '<div class="pubbar" id="pubbar" role="region" aria-label="Unpublished website changes"><div class="pubbar-main"><p class="pubbar-count"><strong>' + plural(n, 'unpublished change') + '</strong><span class="pubbar-hint"> Customers do not see ' + (n === 1 ? 'it' : 'them') + ' yet.</span></p>' +
      '<button type="button" class="linkbtn" id="pub-toggle" data-act="pub-toggle" aria-expanded="' + ui.pubOpen + '" aria-controls="pub-list">' + (ui.pubOpen ? 'Hide the list' : 'See what changed') + '</button></div>' +
      '<ol class="pubbar-list" id="pub-list"' + (ui.pubOpen ? '' : ' hidden') + '>' + s.draftChanges.map(function (c) { return '<li><span>' + E(c.text) + '</span><time datetime="' + E(c.at) + '">' + E(HD.ago(c.at)) + '</time></li>'; }).join('') + '</ol>' +
      '<div class="pubbar-acts">' + btn('Discard changes', 'pub-discard', 'id="pub-discard"', 'btn--sm btn--ghost') + '<a class="btn btn--sm" id="pub-preview" href="' + page + '?preview=draft" target="_blank" rel="noopener">' + ic('eye') + '<span>Preview</span></a>' + btn('Publish', 'pub-ask', 'id="pub-publish"', 'btn--sm btn--primary') + '</div></div>';
  }
  VIEWS.content = function () {
    var tab = contentTab(), w = HD.working(), s = HD.state, h = '', body;
    h += pageHead('Website Content', 'Edit here, preview it, then publish. Nothing changes for customers until you publish.');
    h += subnav('content', CONTENT_TABS, tab, 'Website content sections');
    if (!HD.hasDraft()) h += '<p class="pubclean">' + ic('check') + '<span>The website matches what you see here. Last published ' + E(HD.stamp(s.publishedAt)) + '.</span><a href="' + PREVIEW_PAGE[tab] + '" target="_blank" rel="noopener">View the page' + ic('ext') + '</a></p>';
    body = tab === 'gallery' ? tabGallery(w) : tab === 'testimonials' ? tabTestimonials(w) : tab === 'press' ? tabPress(w) : tab === 'events' ? tabEvents(w) : tab === 'faqs' ? tabFaqs(w) : tab === 'careers' ? tabCareers(w) : tab === 'links' ? tabLinks(w) : tabHome(w);
    return h + '<div class="cbody">' + body + '</div>' + pubBar(tab);
  };

  /* ---- single-record forms: headline, careers intro, links ---- */
  function openHeroForm() {
    var w = HD.working();
    var h = fld({ id: 'hero-head', label: 'Headline', type: 'textarea', rows: 2, value: w.hero.head, req: true, attrs: 'maxlength="90"', ph: 'e.g. Fresh donuts, made by hand every morning.' }) +
      fld({ id: 'hero-sub', label: 'Supporting line', type: 'textarea', rows: 3, value: w.hero.sub, attrs: 'maxlength="220"', ph: 'e.g. Handcrafted donuts and fresh coffee in Birmingham.' });
    openDrawer({ title: 'Homepage headline', sub: 'Saved as a draft first. Customers see it after you publish.', html: h, saveLabel: 'Save headline', focus: 'hero-head', kind: 'hero', onSave: function () {
      var head = val('hero-head'), sub = val('hero-sub'), cur = HD.working().hero, errs = {};
      if (!head) errs['hero-head'] = 'The homepage needs a headline.';
      if (!showErrs(errs)) return;
      if (head === cur.head && sub === cur.sub) { closeDrawer(); toast('Nothing was changed.'); return; }
      var label = head !== cur.head && sub !== cur.sub ? 'Homepage headline and supporting line changed' : (head !== cur.head ? 'Homepage headline changed' : 'Homepage supporting line changed');
      HD.editContent(function (c) { c.hero.head = head; c.hero.sub = sub; }, label);
      closeDrawer(); draftToast('Headline updated.');
    } });
  }
  function openCareersForm() {
    var w = HD.working();
    var h = fld({ id: 'car-intro', label: 'Introduction on the Careers page', type: 'textarea', rows: 4, value: w.careers.intro, req: true, attrs: 'maxlength="400"', ph: 'e.g. We are always glad to meet people who love mornings.' });
    openDrawer({ title: 'Careers page introduction', sub: 'Saved as a draft first. Customers see it after you publish.', html: h, saveLabel: 'Save introduction', focus: 'car-intro', kind: 'careers', onSave: function () {
      var intro = val('car-intro'), errs = {};
      if (!intro) errs['car-intro'] = 'Add a sentence or two.';
      if (!showErrs(errs)) return;
      if (intro === HD.working().careers.intro) { closeDrawer(); toast('Nothing was changed.'); return; }
      HD.editContent(function (c) { c.careers.intro = intro; }, 'Careers introduction changed');
      closeDrawer(); draftToast('Introduction updated.');
    } });
  }
  function openLinksForm() {
    var L = HD.working().links, h = '';
    LINKS.forEach(function (l) {
      h += fld({ id: 'lk-' + l[0], label: l[1] + ' link', type: 'url', value: L[l[0]], ph: 'e.g. https://www.example.com/' + l[0], attrs: 'maxlength="400" autocomplete="off" inputmode="url"', hint: l[0] === 'gift' ? 'Leave empty until you have a working gift card page.' : '' });
      if (l[0] === 'gift' && !L.gift && L.giftNote) h += '<p class="callout callout--gold">' + ic('warn') + '<span>' + E(L.giftNote) + '</span></p>';
    });
    openDrawer({ title: 'Links to other services', sub: 'Saved as a draft first. Customers see it after you publish.', html: h, saveLabel: 'Save links', focus: 'lk-order', kind: 'links', onSave: function () {
      var cur = HD.working().links, errs = {}, v = {}, changed = [];
      LINKS.forEach(function (l) {
        v[l[0]] = val('lk-' + l[0]);
        if (v[l[0]] && !isUrl(v[l[0]])) errs['lk-' + l[0]] = 'A link needs to be a full web address starting with https://';
        if (v[l[0]] !== (cur[l[0]] || '')) changed.push(l[1]);
      });
      if (!showErrs(errs)) return;
      if (!changed.length) { closeDrawer(); toast('Nothing was changed.'); return; }
      HD.editContent(function (c) { LINKS.forEach(function (l) { c.links[l[0]] = v[l[0]]; }); }, 'Links changed: ' + changed.join(', '));
      closeDrawer(); draftToast(plural(changed.length, 'link') + ' updated.');
    } });
  }
  function askPublish() {
    if (!HD.hasDraft()) { toast('There is nothing to publish.'); return; }
    var ch = HD.state.draftChanges, n = ch.length;
    confirmBox({
      title: 'Publish ' + plural(n, 'change') + ' to the website?', ok: 'Publish now',
      html: '<p>Customers will see ' + (n === 1 ? 'this' : 'these') + ' right away:</p><ol class="dialog-list">' + ch.slice(0, 12).map(function (c) { return '<li>' + E(c.text) + '</li>'; }).join('') + (n > 12 ? '<li>and ' + (n - 12) + ' more</li>' : '') + '</ol>',
      onOk: function () { if (HD.publish()) { ui.pubOpen = false; toast('Published ' + plural(n, 'website change') + '. ' + (n === 1 ? 'It is' : 'They are') + ' live now.'); } }
    });
  }
  function askDiscard() {
    if (!HD.hasDraft()) return;
    var n = HD.state.draftChanges.length;
    confirmBox({
      title: 'Discard ' + plural(n, 'unpublished change') + '?', danger: true, ok: 'Discard changes', cancel: 'Keep them',
      html: '<p>The website content goes back to what customers see now. This cannot be undone.</p>',
      onOk: function () { HD.discardDraft(); ui.pubOpen = false; toast('Unpublished changes discarded. Nothing changed on the website.'); }
    });
  }

  /* ================= actions: every click lands here ================= */
  function upcomingOrPending(id) { return HD.state.dotd.overrides.filter(function (x) { return x.id === id; })[0] || null; }
  var ACT = {
    'nav-toggle': function () { if (navOpen) closeNav(); else openNav(); },
    'nav-close': function () { closeNav(); },
    'toast-undo': function () { var fn = toastUndo; hideToast(); if (fn) fn(); },
    'toast-x': function () { hideToast(); },
    'drawer-close': function () { askCloseDrawer(); },
    'dialog-cancel': function () { closeDialog(false); },
    'dialog-ok': function () { closeDialog(true); },
    'reset-ask': function () {
      confirmBox({
        title: 'Reset the demo data?', danger: true, ok: 'Reset everything', cancel: 'Keep my changes',
        html: '<p>This puts back the original sample menu, hours, website content and inquiries in this browser, here and on the website preview.</p><p>Everything you changed or added in this demo is removed. This cannot be undone.</p>',
        onOk: function () {
          if (drawer.open) closeDrawer();
          clockPreview = null; HD.setNow(null);
          prefs.dismissed = {}; savePrefs();
          ui.menu = { cat: 'all', q: '', soldOnly: false }; ui.inq = { type: 'all', status: 'all', q: '' }; ui.truck = { month: '', status: 'all' }; ui.pubOpen = false;
          HD.reset();
          freshIds = {}; markSeen();
          redraw();
          toast('Demo data reset to the original sample.');
        }
      });
    },

    /* overview */
    'qa-sold': function () { ui.menu = { cat: 'all', q: '', soldOnly: false }; ui.pendingFocus = 'menu-q'; go('menu'); },
    'hol-dismiss': function (el) {
      var date = el.dataset.date, keys = HD.state.locations.map(function (l) { return date + '|' + l.id; });
      keys.forEach(function (k) { prefs.dismissed[k] = true; }); savePrefs(); redraw();
      toast('Okay: regular hours on ' + HD.fmtDate(date, { long: true }) + '. The reminder is hidden.', function () { keys.forEach(function (k) { delete prefs.dismissed[k]; }); savePrefs(); redraw(); });
    },
    'inq-jump': function (el) { ui.inq = { type: el.dataset.type || 'all', status: el.dataset.status || 'new', q: '' }; go('inquiries'); },

    /* menu */
    'sold': function (el) { var it = HD.item(el.dataset.id); if (it) setSold(it.id, el.dataset.loc, !it.soldOut[el.dataset.loc]); },
    'sold-clear': function (el) {
      var loc = el.dataset.loc, ids = HD.state.items.filter(function (i) { return i.locs[loc] && i.soldOut[loc]; }).map(function (i) { return i.id; });
      if (!ids.length) return;
      HD.update(function (s) { s.items.forEach(function (i) { if (ids.indexOf(i.id) >= 0) i.soldOut[loc] = false; }); }, 'Everything marked back in stock at ' + locShort(loc), 'menu');
      toast(plural(ids.length, 'item') + ' marked back in stock at ' + locShort(loc), function () {
        HD.update(function (s) { s.items.forEach(function (i) { if (ids.indexOf(i.id) >= 0 && i.locs[loc]) i.soldOut[loc] = true; }); }, plural(ids.length, 'item') + ' marked sold out again at ' + locShort(loc), 'menu');
        toast('Undone');
      });
    },
    'menu-cat': function (el) { ui.menu.cat = el.dataset.cat; redrawMenuList(); },
    'menu-shop': function (el) { prefs.shop = el.dataset.shop; savePrefs(); renderView(); },
    'menu-soldonly': function () { ui.menu.soldOnly = !ui.menu.soldOnly; renderView(); },
    'menu-arrange': function () { ui.menu.arrange = !ui.menu.arrange; renderView(); },
    'menu-clear': function () { ui.menu = { cat: 'all', q: '', soldOnly: false }; renderView(); var q = byId('menu-q'); if (q) q.focus(); },
    'item-add': function (el) { openItemForm(null, el.dataset.cat); },
    'item-edit': function (el) { openItemForm(el.dataset.id); },
    'item-del': function (el) { askDeleteItem(el.dataset.id); },
    'item-move': function (el) { moveItem(el.dataset.id, +el.dataset.dir); },
    'item-hide': function (el) {
      var id = el.dataset.id, it = HD.item(id); if (!it) return;
      var hide = !it.hidden;
      HD.update(function () { it.hidden = hide; }, it.name + (hide ? ' hidden from the website' : ' shown on the website again'), 'menu');
      toast(it.name + (hide ? ' is hidden from the website' : ' is showing on the website again'), function () {
        var cur = HD.item(id); if (!cur) return;
        HD.update(function () { cur.hidden = !hide; }, cur.name + (hide ? ' shown on the website again' : ' hidden from the website'), 'menu'); toast('Undone');
      });
    },
    'item-photo-remove': function () { if (!itemForm) return; itemForm.photo = ''; drawer.dirty = true; refreshPhotoBox(); var l = $('#it-photobox .filebtn'); var f = byId('it-photo-file'); if (f) f.focus(); if (l) toast('Photo removed. Save to keep the change.'); },
    'sched-fixdays': function (el) {
      var it = HD.item(el.dataset.id), dow = +el.dataset.dow; if (!it) return;
      HD.update(function () { var d = (it.days || []).slice(); if (d.indexOf(dow) < 0) d.push(dow); d.sort(); it.days = d; }, it.name + ' can now be sold on ' + HD.DOW[dow] + 's', 'menu');
      toast(it.name + ' can now be sold on ' + HD.DOW[dow] + 's too');
    },
    'ov-add': function (el) { openOverrideForm(null, el.dataset.date || ''); },
    'ov-edit': function (el) { openOverrideForm(el.dataset.id); },
    'ov-del': function (el) {
      var o = upcomingOrPending(el.dataset.id); if (!o) return;
      var snap = HD.clone(o);
      HD.update(function (s) { s.dotd.overrides = s.dotd.overrides.filter(function (x) { return x.id !== snap.id; }); }, 'One-day donut of the day change for ' + HD.fmtDate(snap.date) + ' removed', 'menu');
      toast(HD.fmtDate(snap.date, { long: true }) + ' is back on the weekly schedule', function () {
        if (HD.state.dotd.overrides.some(function (x) { return x.date === snap.date; })) return;
        HD.update(function (s) { s.dotd.overrides.push(snap); }, 'One-day donut of the day change for ' + HD.fmtDate(snap.date) + ' restored', 'menu'); toast('Restored');
      });
    },
    'ov-clearpast': function () {
      var t = today(), n = HD.state.dotd.overrides.filter(function (x) { return x.date < t; }).length; if (!n) return;
      HD.update(function (s) { s.dotd.overrides = s.dotd.overrides.filter(function (x) { return x.date >= t; }); }, plural(n, 'past donut of the day change') + ' cleared', 'menu');
      toast(plural(n, 'past change') + ' cleared');
    },

    /* inquiries + truck */
    'inq-open': function (el) { openInquiry(el.dataset.id); },
    'inq-add': function (el) { openInquiryForm(el.dataset.type || 'truck'); },
    'inq-status': function (el) { if (drawer.kind === 'inquiry') changeStatus(drawer.id, el.dataset.st); },
    'inq-note': function () {
      if (drawer.kind !== 'inquiry') return;
      var text = val('dq-note'), q = HD.inquiry(drawer.id), e = byId('dq-note-e');
      if (!q) return;
      if (!text) { e.textContent = 'Write the note first.'; e.hidden = false; byId('dq-note').focus(); return; }
      e.hidden = true; e.textContent = '';
      HD.addNote(q.id, text);
      byId('dq-note').value = ''; byId('dq-note').focus();
      toast('Note added to ' + (q.name || q.ref));
    },
    'inq-export': function () { exportCsv(); },
    'inq-type': function (el) { ui.inq.type = el.dataset.type; redrawInqList(); },
    'inq-clear': function () { ui.inq = { type: 'all', status: 'all', q: '' }; renderView(); var q = byId('inq-q'); if (q) q.focus(); },
    'truck-status': function (el) { ui.truck.status = el.dataset.st; renderView(); },
    'truck-month': function (el) { var dir = +el.dataset.dir; ui.truck.month = dir ? monthAdd(ui.truck.month || today().slice(0, 7), dir) : today().slice(0, 7); renderView(); },

    /* locations */
    'hours-edit': function (el) { openHoursForm(el.dataset.loc); },
    'ex-add': function (el) { openExceptionForm(el.dataset.loc, null, { date: el.dataset.date || '', label: el.dataset.label || '' }); },
    'ex-edit': function (el) { openExceptionForm(el.dataset.loc, el.dataset.id); },
    'ex-del': function (el) { deleteException(el.dataset.loc, el.dataset.id); },
    'ex-clearpast': function (el) {
      var l = HD.loc(el.dataset.loc), t = today(); if (!l) return;
      var n = l.exceptions.filter(function (x) { return x.date < t; }).length; if (!n) return;
      HD.update(function () { l.exceptions = l.exceptions.filter(function (x) { return x.date >= t; }); }, plural(n, 'past date') + ' cleared for ' + l.short, 'hours');
      toast(plural(n, 'past date') + ' cleared');
    },
    'ex-fill': function () {
      var date = val('ex-date'), locs = exFormLocs(drawer.id);
      if (!isYmd(date)) { toast('Choose the date first.'); byId('ex-date').focus(); return; }
      if (!locs.length) { toast('Choose a shop first.'); return; }
      var dow = HD.parseYmd(date).getDay(), h = locs[0].hours[dow];
      if (!h) { toast(locs[0].short + ' is normally closed on ' + HD.DOW[dow] + 's, so there are no regular hours to fill in.'); return; }
      byId('ex-open').value = h[0]; byId('ex-close').value = h[1]; drawer.dirty = true; syncExceptionForm();
      toast('Filled in the regular ' + HD.DOW[dow] + ' hours for ' + locs[0].short + '.');
    },
    'drive-edit': function (el) { openDriveForm(el.dataset.loc); },
    'contact-edit': function (el) { openContactForm(el.dataset.loc); },
    'notice-edit': function (el) { openNoticeForm(el.dataset.loc); },
    'order-edit': function (el) { openOrderForm(el.dataset.loc); },
    'clock-open': function () { openClockForm(); },
    'clock-pick': function (el) { setClock(el.dataset.at); },
    'clock-reset': function () { setClock(null); },

    /* website content */
    'c-add': function (el) { openContentForm(el.dataset.coll, null); },
    'c-edit': function (el) { openContentForm(el.dataset.coll, el.dataset.id); },
    'c-del': function (el) { cAskDelete(el.dataset.coll, el.dataset.id); },
    'c-toggle': function (el) { cToggle(el.dataset.coll, el.dataset.id); },
    'c-move': function (el) { cMove(el.dataset.coll, el.dataset.id, +el.dataset.dir); },
    'hero-edit': function () { openHeroForm(); },
    'careers-edit': function () { openCareersForm(); },
    'links-edit': function () { openLinksForm(); },
    'feat-add': function () {
      var id = val('feat-pick'), it = id ? HD.item(id) : null;
      if (!it) { toast('Choose a product to feature first.'); var p = byId('feat-pick'); if (p) p.focus(); return; }
      HD.editContent(function (c) { if (c.featured.indexOf(id) < 0) c.featured.push(id); }, 'Featured donut added: ' + it.name);
      draftToast(it.name + ' added to the featured donuts.');
    },
    'feat-move': function (el) {
      var id = el.dataset.id, dir = +el.dataset.dir, it = HD.item(id), list = HD.working().featured, i = list.indexOf(id), j = i + dir;
      while (j >= 0 && j < list.length && !HD.item(list[j])) j += dir; // step over anything no longer on the menu
      if (i < 0 || j < 0 || j >= list.length) return;
      HD.editContent(function (c) { var a = c.featured.indexOf(id); c.featured.splice(a, 1); c.featured.splice(j, 0, id); }, 'Featured donuts reordered: ' + (it ? it.name : id) + ' moved ' + (dir < 0 ? 'earlier' : 'later'));
    },
    'feat-del': function (el) {
      var id = el.dataset.id, it = HD.item(id);
      HD.editContent(function (c) { c.featured = c.featured.filter(function (x) { return x !== id; }); }, 'Featured donut removed: ' + (it ? it.name : id));
      draftToast((it ? it.name : 'That donut') + ' is no longer featured.');
    },
    'pub-toggle': function () { ui.pubOpen = !ui.pubOpen; renderView(); },
    'pub-ask': function () { askPublish(); },
    'pub-discard': function () { askDiscard(); }
  };

  /* typing and choosing inside forms: these only tidy the form, nothing is saved */
  var INPUT = {
    'menu-q': function (el) { ui.menu.q = el.value; redrawMenuList(); },
    'inq-q': function (el) { ui.inq.q = el.value; redrawInqList(); },
    'it-seasonal': function (el) { var b = byId('it-season-box'); if (b) b.hidden = !el.checked; },
    'it-art': function () { if (!itemForm) return; syncArtControls(); var a = readArt(); itemForm.art = a || itemForm.origArt; refreshPhotoBox(); },
    'hr': function (el) { syncHoursRow(+el.dataset.dow); },
    'ex': function () { syncExceptionForm(); },
    'ex-kind': function (el) { var d = byId('ex-drive'); if (d && el.value === 'closed' && el.checked) d.checked = true; syncExceptionForm(); },
    'dt': function () { syncDriveForm(); },
    'nq-type': function () { syncInquiryForm(); },
    'ov-date': function () { syncOverrideNote(); },
    'cf-where': function (el) { var b = byId('cf-wherebox'); if (b) b.hidden = el.value !== OTHER; }
  };
  function pickPhoto(el, done) {
    var file = el.files && el.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('That file is not a picture. Choose a JPG or PNG photo.'); el.value = ''; return; }
    toast('Getting the photo ready…');
    HD.shrinkImage(file, 640, function (url) {
      el.value = '';
      if (!url) { toast('That photo could not be read. Try a different one.'); return; }
      done(url);
    });
  }
  var CHANGE = {
    'sched': function (el) {
      var dow = +el.dataset.dow, id = el.value, it = id ? HD.item(id) : null, prev = HD.state.dotd.schedule[dow] || '';
      if (id === prev) return;
      function set(v, text) { HD.update(function (s) { if (v) s.dotd.schedule[dow] = v; else delete s.dotd.schedule[dow]; }, text, 'menu'); }
      set(id, HD.DOW[dow] + '’s donut of the day changed to ' + (it ? it.name : 'none'));
      toast(HD.DOW[dow] + '’s donut of the day is now ' + (it ? it.name : 'none'), function () {
        var p = prev ? HD.item(prev) : null;
        set(p ? prev : '', HD.DOW[dow] + '’s donut of the day changed back to ' + (p ? p.name : 'none')); toast('Undone');
      });
    },
    'inq-status': function (el) { ui.inq.status = el.value; redrawInqList(); },
    'it-photo': function (el) { pickPhoto(el, function (url) { if (!itemForm || drawer.kind !== 'item') return; itemForm.photo = url; drawer.dirty = true; refreshPhotoBox(); toast('Photo ready. Save the product to use it.'); }); },
    'cf-file': function (el) { pickPhoto(el, function (url) { if (!cform || drawer.kind !== 'content') return; cform.img = url; drawer.dirty = true; var b = byId('cf-photobox'); if (b) b.innerHTML = galleryBoxHtml(); setErr('cf-file', ''); toast('Photo ready. Describe it, then save.'); }); }
  };

  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (navOpen && t.closest('#side a')) closeNav(true);
    var el = t.closest('[data-act]');
    if (!el || el.disabled) return;
    var fn = ACT[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'A') e.preventDefault();
    fn(el, e);
  }
  function onInput(e) {
    var el = e.target;
    if (!el || !el.dataset) return;
    if (drawer.open && byId('drawer-body').contains(el) && el.type !== 'file') drawer.dirty = true;
    var k = el.dataset.input;
    if (k && INPUT[k]) INPUT[k](el);
    if (e.type === 'change') { var c = el.dataset.change || (el.type === 'file' ? k : ''); if (c && CHANGE[c]) CHANGE[c](el); }
  }
  function onKey(e) {
    if (e.key === 'Escape') {
      if (dlg.open) { e.preventDefault(); closeDialog(false); }
      else if (drawer.open) { e.preventDefault(); askCloseDrawer(); }
      else if (navOpen) { e.preventDefault(); closeNav(); }
      else if (byId('toast').classList.contains('is-on')) hideToast();
      return;
    }
    if (e.key === 'Tab') {
      if (dlg.open) trapTab(e, byId('dialog'));
      else if (drawer.open) trapTab(e, byId('drawer'));
      else if (navOpen) trapTab(e, byId('side'));
    }
  }
  function onStore(state, remote) {
    var fresh = state.inquiries.filter(function (q) { return !seenIds[q.id]; });
    fresh.forEach(function (q) { seenIds[q.id] = true; freshIds[q.id] = true; });
    redraw();
    if (drawer.open && drawer.refresh) drawer.refresh(remote);
    if (fresh.length && !localAdd) {
      toast(fresh.length === 1 ? 'Just in: a new ' + HD.label(HD.TYPES, fresh[0].type).toLowerCase() + ' request from ' + (fresh[0].name || 'a visitor') : fresh.length + ' new requests just came in');
    }
  }

  function boot() {
    loadPrefs(); markSeen();
    window.HDAdmin = { ready: false, lastCsv: '' };
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onInput);
    document.addEventListener('keydown', onKey);
    byId('drawer-form').addEventListener('submit', function (e) { e.preventDefault(); if (drawer.open && drawer.onSave) drawer.onSave(); });
    window.addEventListener('hashchange', function () { onRoute(); });
    HD.subscribe(onStore);
    onRoute(true);
    /* open/closed chips and "5 min ago" labels drift: refresh the time-sensitive screens once a minute */
    setInterval(function () {
      if (document.hidden || drawer.open || dlg.open) return;
      if (ui.route === 'overview' || ui.route === 'locations') redraw();
    }, 60000);
    window.HDAdmin.ready = true;
  }
  try { boot(); }
  catch (err) {
    if (window.console && console.error) console.error(err);
    fatal('The dashboard hit a problem while starting. Reload the page. If it keeps happening, this browser’s saved demo data may be damaged.');
  }
})();
