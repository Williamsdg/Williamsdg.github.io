/* The Tiny Bar concept: staff dashboard.
   Plain JS over window.TB (store.js) and window.TBArt (art.js). No libraries.
   Content edits save a draft (TB.edit) until Publish. Inquiries and TV display settings save straight away. */
(function () {
  'use strict';
  var TB = window.TB, A = window.TBArt || {};
  var esc = TB.esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var view = $('#view'), app = $('#app'), layersEl = $('#layers');
  var ROUTES = ['overview', 'menu', 'specials', 'events', 'gameday', 'inquiries', 'hours', 'gallery', 'signage', 'settings'];
  var route = 'overview';
  function freshUi() { return { cat: '', sport: 'football', past: false, inqStatus: 'all', inqFrom: '', inqTo: '', inqView: 'list', cal: '', espn: null, espnBusy: false, arch: false }; }
  var ui = freshUi();
  var actions = {}, changes = {}, VIEWS = {};
  var quiet = false, pending = false, needView = false;

  var WINE_GROUPS = ['Sparkling & Ros\u00e9', 'Whites', 'Reds'];
  var TONES = [['coral', 'Coral'], ['teal', 'Teal'], ['sun', 'Sunshine'], ['seafoam', 'Seafoam'], ['sand', 'Sand'], ['coral2', 'Rose']];
  var ART_SPECIAL = [['white', 'White wine'], ['red', 'Red wine'], ['sparkling', 'Sparkling'], ['happy', 'Happy hour'], ['bingo', 'Bingo'], ['cocktails', 'Cocktails'], ['beer', 'Beer'], ['pizza', 'Pizza'], ['celebration', 'Celebration']];
  var STATUSES = [['new', 'New'], ['contacted', 'Contacted'], ['booked', 'Booked'], ['declined', 'Declined']];
  var DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
  var SECTION_LABELS = { today: 'Today at the bar (hours and tonight\u2019s special)', menu: 'Menu highlights', specials: 'Weekly specials', auburn: 'Auburn weekends and game day', events: 'Upcoming events', privateEvents: 'Private events', story: 'Our story', gallery: 'Photo gallery', visit: 'Visit and directions' };
  var NOTIFY_LABELS = { inquiryEmail: 'Email me when a private event inquiry comes in', inquiryText: 'Text me when a private event inquiry comes in', weeklyDigest: 'Send a Monday summary of the week ahead', lowStock: 'Remind me when items have been marked sold out for a week' };
  var MODES = { rotate: 'Rotate through the slides', specials: 'Tonight\u2019s specials', cocktails: 'Cocktails', wine: 'Wine list', events: 'Upcoming events', happy: 'Happy hour', gameday: 'Game day', promo: 'Promo slide' };
  var DATE_KINDS = [['campus', 'Campus calendar'], ['football', 'Football'], ['basketball', 'Basketball'], ['baseball', 'Baseball'], ['graduation', 'Graduation'], ['parents', 'Family weekend'], ['homecoming', 'Homecoming'], ['other', 'Other']];
  var INQ_LABELS = { name: 'Name', email: 'Email', phone: 'Phone', type: 'Event type', date: 'Event date', time: 'Start time', start: 'Start time', guests: 'Guests', budget: 'Budget', heard: 'How they heard about us', notes: 'Details' };

  var I = {
    up: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 15.500V5M5 9.500l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 4.500V15M5 10.500l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    left: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M15.500 10H5M9.500 5l-5 5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4.500 10H15M10.500 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    grip: '<svg viewBox="0 0 12 20" width="10" height="17" aria-hidden="true"><g fill="currentColor"><circle cx="3" cy="4" r="1.700"/><circle cx="9" cy="4" r="1.700"/><circle cx="3" cy="10" r="1.700"/><circle cx="9" cy="10" r="1.700"/><circle cx="3" cy="16" r="1.700"/><circle cx="9" cy="16" r="1.700"/></g></svg>',
    x: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>'
  };

  /* ---------- small helpers ---------- */
  function D() { return TB.data('draft'); }
  function today() { return TB.chi().ymd; }
  function isYmd(s) { return /^\d{4}-\d\d-\d\d$/.test(s || ''); }
  function yr(ymd) { return ymd.slice(0, 4) !== today().slice(0, 4) ? ', ' + ymd.slice(0, 4) : ''; }
  function dY(ymd) { return isYmd(ymd) ? TB.dShort(ymd) + yr(ymd) : (ymd ? String(ymd) : ''); }
  function dSpan(a, b) {
    a = isYmd(a) ? a : ''; b = isYmd(b) ? b : '';
    if (!a && !b) return '';
    if (a && b) return a === b ? dY(a) : TB.dMD(a) + ' to ' + TB.dMD(b) + yr(b);
    return a ? 'From ' + TB.dMD(a) + yr(a) : 'Until ' + TB.dMD(b) + yr(b);
  }
  function stamp(iso) { if (!iso) return ''; var d = new Date(iso); if (isNaN(d)) return ''; var c = TB.chi(d); return TB.dMD(c.ymd) + yr(c.ymd) + ' at ' + TB.t12(c.hm); }
  function byId(arr, id) { return (arr || []).filter(function (x) { return x.id === id; })[0] || null; }
  function idxOf(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return i; return -1; }
  function upsert(arr, o) { var i = idxOf(arr, o.id); if (i < 0) arr.push(o); else arr[i] = o; }
  function dropId(arr, id) { var i = idxOf(arr, id); if (i > -1) arr.splice(i, 1); }
  function move(arr, from, to) { if (from < 0 || to < 0 || to >= arr.length) return; var x = arr.splice(from, 1)[0]; arr.splice(to, 0, x); }
  function okLink(s) { return !s || /^(https?:\/\/|mailto:|tel:)/i.test(s) || /^[\w-]+\.html([#?].*)?$/.test(s); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function spot(name) { try { return A.spot ? '<span class="spot">' + A.spot(name) + '</span>' : ''; } catch (e) { return ''; } }
  function thumb(ref, alt) { return ref ? '<img class="thumb" src="' + esc(TB.photo(ref, true)) + '" alt="' + esc(alt || '') + '" loading="lazy">' : ''; }

  function head(title, lede, acts) { return '<header class="sec-head"><div><h1 id="sec-title" tabindex="-1">' + title + '</h1>' + (lede ? '<p class="lede">' + lede + '</p>' : '') + '</div>' + (acts ? '<div class="sec-acts">' + acts + '</div>' : '') + '</header>'; }
  function btn(label, act, cls, attrs) { return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + act + '"' + (attrs || '') + '>' + label + '</button>'; }
  function tag(text, cls) { return '<span class="tag ' + (cls || '') + '">' + text + '</span>'; }
  function sw(attrs, on, label, hide) { return '<label class="sw"><input type="checkbox" ' + attrs + (on ? ' checked' : '') + '><span class="sw-t" aria-hidden="true"></span><span class="' + (hide ? 'sr' : 'sw-l') + '">' + label + '</span></label>'; }
  function movers(act, id, first, last, label, horiz) {
    return '<span class="movers">' +
      '<button type="button" class="ib" data-act="' + act + '" data-id="' + esc(id) + '" data-dir="-1" data-k="' + act + '-a-' + esc(id) + '" aria-label="Move ' + esc(label) + (horiz ? ' earlier' : ' up') + '"' + (first ? ' disabled' : '') + '>' + (horiz ? I.left : I.up) + '</button>' +
      '<button type="button" class="ib" data-act="' + act + '" data-id="' + esc(id) + '" data-dir="1" data-k="' + act + '-b-' + esc(id) + '" aria-label="Move ' + esc(label) + (horiz ? ' later' : ' down') + '"' + (last ? ' disabled' : '') + '>' + (horiz ? I.right : I.down) + '</button></span>';
  }
  function opts(list, val) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }

  /* drawer form fields (they use name=, read back with readForm) */
  function F(name, label, control, o) { o = o || {}; return '<div class="f' + (o.half ? ' half' : '') + '"><label for="f-' + name + '">' + label + (o.opt ? ' <span class="opt">optional</span>' : '') + '</label>' + control + (o.hint ? '<p class="hint">' + o.hint + '</p>' : '') + '</div>'; }
  function fIn(type, name, label, val, o) { o = o || {}; return F(name, label, '<input type="' + type + '" id="f-' + name + '" name="' + name + '" value="' + esc(val == null ? '' : val) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.attrs || '') + '>', o); }
  function fArea(name, label, val, o) { o = o || {}; return F(name, label, '<textarea id="f-' + name + '" name="' + name + '" rows="' + (o.rows || 3) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.attrs || '') + '>' + esc(val || '') + '</textarea>', o); }
  function fSel(name, label, val, list, o) { o = o || {}; return F(name, label, '<select id="f-' + name + '" name="' + name + '"' + (o.attrs || '') + '>' + opts(list, val) + '</select>', o); }
  function fSw(name, label, on, o) { o = o || {}; return '<div class="f' + (o.half ? ' half' : '') + ' f-sw">' + sw('name="' + name + '"' + (o.attrs || ''), on, label) + (o.hint ? '<p class="hint">' + o.hint + '</p>' : '') + '</div>'; }
  function fRadio(name, label, val, list, o) { o = o || {}; return '<fieldset class="f seg-f"><legend>' + label + '</legend><div class="seg">' + list.map(function (x) { return '<label class="seg-o"><input type="radio" name="' + name + '" value="' + esc(x[0]) + '"' + (String(x[0]) === String(val) ? ' checked' : '') + (o.attrs || '') + '><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</div>' + (o.hint ? '<p class="hint">' + o.hint + '</p>' : '') + '</fieldset>'; }
  function fPhoto(key, label, val, hint) {
    return '<div class="f"><span class="lab">' + label + '</span><div class="photo-f">' +
      (val ? '<img src="' + esc(TB.photo(val, true)) + '" alt="Current photo">' : '<span class="ph-empty">No photo yet</span>') +
      '<div class="photo-btns"><label class="btn small filebtn">' + (val ? 'Replace photo' : 'Upload a photo') + '<input type="file" accept="image/*" data-photo="' + key + '" class="sr"></label>' +
      (val ? btn('Remove photo', 'photo-rm', 'small ghost', ' data-key="' + key + '"') : '') + '</div></div>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + '</div>';
  }
  function fArt(name, label, val, list) {
    return '<fieldset class="f"><legend>' + label + '</legend><div class="art-pick">' + list.map(function (x) {
      return '<label class="art-o"><input type="radio" name="' + name + '" value="' + esc(x[0]) + '"' + (x[0] === val ? ' checked' : '') + '>' + spot(x[0]) + '<span>' + esc(x[1]) + '</span></label>';
    }).join('') + '</div></fieldset>';
  }
  function readForm(form, v) {
    var arrs = {};
    $$('[name]', form).forEach(function (el) {
      var n = el.name;
      if (el.type === 'file') return;
      if (el.type === 'checkbox') {
        if (el.dataset.arr !== undefined) { if (!arrs[n]) { arrs[n] = true; v[n] = []; } if (el.checked) v[n].push(el.dataset.num !== undefined ? +el.value : el.value); }
        else v[n] = el.checked;
      } else if (el.type === 'radio') { if (el.checked) v[n] = el.value; }
      else v[n] = el.value;
    });
    return v;
  }

  /* ---------- saving ---------- */
  function edit(fn, o) {
    o = o || {};
    try { quiet = !!o.quiet; TB.edit(fn); quiet = false; return true; }
    catch (e) { quiet = false; if (!/storage is full/.test(e.message || '')) console.error(e); toast(e.message || 'That change could not be saved.', 'bad'); schedule(true); return false; }
  }
  function safe(fn, o) {
    o = o || {};
    try { quiet = !!o.quiet; fn(); quiet = false; return true; }
    catch (e) { quiet = false; toast(e.message || 'That change could not be saved.', 'bad'); schedule(true); return false; }
  }
  function schedule(all) {
    if (all) needView = true;
    if (pending) return; pending = true;
    setTimeout(function () {
      pending = false; var v = needView; needView = false;
      chrome(); if (v) renderView();
      if (drawer && drawer.o.live) drawer.refresh(true);
    }, 0);
  }
  var lastNew = -1;
  TB.on(function (what, remote) {
    if (what === 'quota') return;
    if (what === 'reset') ui = freshUi();
    if (remote) {
      var n = TB.inbox.list().filter(function (q) { return q.status === 'new'; }).length;
      if (lastNew > -1 && n > lastNew) toast('A new private event inquiry just came in.', 'good');
    }
    schedule(!(quiet && !remote));
  });

  /* ---------- toasts ---------- */
  function toast(msg, kind) {
    var t = document.createElement('div'); t.className = 'toast ' + (kind || ''); if (kind === 'bad') t.setAttribute('role', 'alert');
    t.textContent = msg; var box = $('#toasts'); while (box.children.length > 1) box.firstChild.remove(); box.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, kind === 'bad' ? 7000 : 3800);
  }

  /* ---------- layers: drawer and confirm box share one focus trap ---------- */
  var layers = [];
  function syncLayers() {
    app.inert = layers.length > 0;
    layers.forEach(function (L, i) { L.el.inert = i < layers.length - 1; });
    document.documentElement.classList.toggle('locked', layers.length > 0);
  }
  function pushLayer(el, onClose) { var L = { el: el, restore: document.activeElement, close: onClose }; layers.push(L); layersEl.appendChild(el); syncLayers(); return L; }
  function popLayer(L) {
    var i = layers.indexOf(L); if (i < 0) return;
    layers.splice(i, 1); L.el.remove(); syncLayers();
    var r = L.restore;
    if (r && document.contains(r) && !r.disabled) r.focus({ preventScroll: true }); else if (!layers.length) view.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (layers.length) { e.preventDefault(); layers[layers.length - 1].close(); return; }
      if (!$('#more-menu').hidden) { closeMore(); $('#more-btn').focus(); return; }
      if ($('#side').classList.contains('open')) { closeNav(); $('#nav-toggle').focus(); }
      return;
    }
    if (e.key !== 'Tab' || !layers.length) return;
    var top = layers[layers.length - 1].el;
    var f = $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]', top).filter(function (x) { return x.offsetParent !== null || x.classList.contains('sr'); });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !top.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !top.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    /* Safari skips buttons when tabbing and can leave the layer altogether: bring focus back in */
    else setTimeout(function () { if (layers.length && layers[layers.length - 1].el === top && !top.contains(document.activeElement)) (e.shiftKey ? last : first).focus(); }, 0);
  });

  function confirmBox(o) {
    return new Promise(function (res) {
      var el = document.createElement('div'); el.className = 'layer modal-layer';
      el.innerHTML = '<div class="scrim"></div><div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="cf-t" aria-describedby="cf-d"><h2 id="cf-t">' + esc(o.title) + '</h2><p id="cf-d">' + esc(o.text || '') + '</p><div class="modal-btns"><button type="button" class="btn ghost" data-cf="0">' + esc(o.no || 'Cancel') + '</button><button type="button" class="btn ' + (o.danger ? 'danger solid' : 'primary') + '" data-cf="1">' + esc(o.yes) + '</button></div></div>';
      var L = pushLayer(el, function () { done(false); });
      function done(v) { popLayer(L); res(v); }
      el.addEventListener('click', function (e) { var b = e.target.closest('[data-cf]'); if (b) done(b.dataset.cf === '1'); else if (e.target.classList.contains('scrim')) done(false); });
      $('[data-cf="0"]', el).focus();
    });
  }

  var drawer = null;
  function openDrawer(o) {
    if (drawer) closeDrawer();
    var el = document.createElement('div'); el.className = 'layer drawer-layer';
    el.innerHTML = '<div class="scrim" data-act="drawer-close"></div>' +
      '<section class="drawer" role="dialog" aria-modal="true" aria-labelledby="dr-title">' +
      '<header class="dr-head"><h2 id="dr-title" tabindex="-1">' + esc(o.title) + '</h2><button type="button" class="ib" data-act="drawer-close" aria-label="Close this panel">' + I.x + '</button></header>' +
      '<form class="dr-form" novalidate><div class="dr-body"><p class="dr-err" role="alert" hidden></p><div class="dr-fields fg"></div></div>' +
      '<footer class="dr-foot">' + (o.remove ? btn(o.removeLabel || 'Remove', 'drawer-remove', 'danger') : '') + '<span class="grow"></span>' +
      (o.save ? btn('Cancel', 'drawer-close', 'ghost') + '<button type="submit" class="btn primary">' + esc(o.saveLabel || 'Save') + '</button>' : btn('Close', 'drawer-close', 'primary')) + '</footer></form></section>';
    var dr = drawer = { o: o, el: el, values: o.values || {}, form: $('form', el), fields: $('.dr-fields', el) };
    dr.read = function () { if (o.read) o.read(dr.form, dr.values); else readForm(dr.form, dr.values); };
    dr.refresh = function (readFirst) {
      var a = document.activeElement, key = dr.fields.contains(a) ? (a.name ? '[name="' + a.name + '"]' + (a.type === 'radio' ? '[value="' + a.value + '"]' : '') : keyOf(a)) : null, sel = null;
      try { if (key && a.selectionStart != null) sel = [a.selectionStart, a.selectionEnd]; } catch (e) {}
      if (readFirst) dr.read();
      var top = $('.dr-body', el).scrollTop;
      dr.fields.innerHTML = o.body(dr.values);
      $('.dr-body', el).scrollTop = top;
      if (key) { var n = $(key, dr.fields); if (n) { n.focus({ preventScroll: true }); try { if (sel) n.setSelectionRange(sel[0], sel[1]); } catch (e) {} } else $('#dr-title', el).focus(); }
    };
    dr.error = function (msg, name) {
      var p = $('.dr-err', el); p.textContent = msg; p.hidden = false; $('.dr-body', el).scrollTop = 0;
      var f = name && $('[name="' + name + '"]', dr.form); if (f) f.focus();
    };
    dr.form.addEventListener('submit', function (e) {
      e.preventDefault(); if (!o.save) return;
      dr.read(); $('.dr-err', el).hidden = true;
      var r = o.save(dr.values);
      if (typeof r === 'string') return dr.error(r);
      if (Array.isArray(r)) return dr.error(r[0], r[1]);
      if (r === false) return;
      closeDrawer(); if (o.saved !== false) toast(o.saved || 'Saved to your draft. Publish when you are ready.', 'good');
    });
    dr.fields.innerHTML = o.body(dr.values);
    dr.layer = pushLayer(el, closeDrawer);
    $('#dr-title', el).focus();
  }
  function closeDrawer() { if (!drawer) return; var L = drawer.layer; drawer = null; popLayer(L); }
  actions['drawer-close'] = closeDrawer;
  actions['drawer-remove'] = function () {
    var o = drawer.o;
    confirmBox({ title: o.removeTitle || 'Remove this?', text: o.removeText || '', yes: o.removeLabel || 'Remove', danger: true }).then(function (ok) { if (!ok || !drawer) return; if (o.remove() !== false) { closeDrawer(); toast(o.removed || 'Removed. Publish to update the website.'); } });
  };
  actions['photo-rm'] = function (el) { if (!drawer) return; drawer.read(); drawer.values[el.dataset.key] = ''; drawer.refresh(); };

  /* ---------- top bar, navigation ---------- */
  function chrome() {
    var has = TB.hasDraft(), m = TB.meta();
    $('#bar').classList.toggle('dirty', has);
    $('#bar-title').textContent = has ? 'You have unpublished changes' : 'All changes published';
    $('#bar-sub').textContent = has ? 'Not live yet. ' + (m.publishedAt ? 'Last published ' + stamp(m.publishedAt) + '.' : 'Visitors still see the starting demo content.') : (m.publishedAt ? 'Last published ' + stamp(m.publishedAt) + ', Auburn time.' : 'Nothing published yet: the site shows the starting demo content.');
    $('[data-act="publish"]').setAttribute('aria-disabled', has ? 'false' : 'true');
    $('[data-act="discard"]').setAttribute('aria-disabled', has ? 'false' : 'true');
    $$('#nav a[data-route]').forEach(function (a) { var on = a.dataset.route === route; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var n = TB.inbox.list().filter(function (q) { return q.status === 'new'; }).length; lastNew = n;
    var b = $('#nav-new'); b.innerHTML = n + '<span class="sr"> new</span>'; b.hidden = !n;
    $('#nav-gd').hidden = !TB.gamedayOn(D());
    var cn = $('#clock-note');
    if (TB.clockPinned()) { var c = TB.chi(); cn.hidden = false; cn.innerHTML = 'Demo clock: this tab is pinned to ' + esc(TB.dShort(c.ymd) + ', ' + TB.t12(c.hm)) + ' in Auburn. <a href="admin.html?now=real#' + route + '">Use the real time</a>'; } else cn.hidden = true;
  }
  function closeNav() { $('#side').classList.remove('open'); $('#nav-toggle').setAttribute('aria-expanded', 'false'); }
  $('#nav-toggle').addEventListener('click', function () { var o = $('#side').classList.toggle('open'); this.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  function closeMore() { $('#more-menu').hidden = true; $('#more-btn').setAttribute('aria-expanded', 'false'); }
  actions.more = function () { var m = $('#more-menu'); m.hidden = !m.hidden; $('#more-btn').setAttribute('aria-expanded', m.hidden ? 'false' : 'true'); };
  actions.publish = function () {
    if (!TB.hasDraft()) return toast('Nothing to publish. Everything is already live.');
    try { TB.publish(); toast('Published. The website and TV display now show your changes.', 'good'); } catch (e) { toast(e.message, 'bad'); }
  };
  actions.discard = function () {
    if (!TB.hasDraft()) return toast('There are no unpublished changes to discard.');
    confirmBox({ title: 'Discard your unpublished changes?', text: 'The dashboard goes back to what is published now. This cannot be undone.', yes: 'Discard changes', no: 'Keep editing', danger: true }).then(function (ok) { if (ok) { TB.discard(); toast('Changes discarded.'); } });
  };
  actions.reset = function () {
    closeMore();
    confirmBox({ title: 'Reset the demo?', text: 'This puts back the starting menu, specials, events, hours, inquiries and TV display settings in this browser, and removes any photos you uploaded.', yes: 'Reset demo', danger: true }).then(function (ok) { if (ok) { TB.reset(); toast('The demo is back to its starting content.'); } });
  };

  /* ---------- render ---------- */
  function keyOf(el) {
    var ds = el.dataset || {};
    if (ds.k) return '[data-k="' + ds.k + '"]';
    if (el.id) return '[id="' + el.id + '"]';
    if (ds.path) return '[data-path="' + ds.path + '"]';
    if (ds.act) return '[data-act="' + ds.act + '"]' + (ds.id ? '[data-id="' + ds.id + '"]' : '');
    if (ds.ch) return '[data-ch="' + ds.ch + '"]' + (ds.id ? '[data-id="' + ds.id + '"]' : '');
    return null;
  }
  function renderView() {
    var a = document.activeElement, key = view.contains(a) && a !== view ? keyOf(a) : null, dirty = null;
    if (key && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/checkbox|radio|file/.test(a.type)) { dirty = { v: a.value }; try { dirty.s = a.selectionStart; dirty.e = a.selectionEnd; } catch (e) {} }
    if (route === 'signage' && $('#sg-form', view)) $('#sg-form', view).innerHTML = sgForm();
    else view.innerHTML = VIEWS[route]();
    if (route === 'signage') sgPreview();
    if (key) {
      var el = null; try { el = $(key, view); } catch (e) {}
      if (el && el.disabled && el.parentNode) el = $('button:not([disabled])', el.parentNode) || el;
      if (el) {
        if (dirty && el.value !== dirty.v && a.defaultValue !== dirty.v) el.value = dirty.v;
        el.focus({ preventScroll: true });
        try { if (dirty && dirty.s != null) el.setSelectionRange(dirty.s, dirty.e); } catch (e) {}
      }
    }
  }
  function go(focus) {
    var h = location.hash.replace('#', '').split('/')[0];
    route = ROUTES.indexOf(h) > -1 ? h : 'overview';
    closeNav(); closeMore(); chrome();
    view.innerHTML = VIEWS[route](); if (route === 'signage') sgPreview();
    window.scrollTo(0, 0);
    if (focus) { var t = $('#sec-title'); if (t) t.focus({ preventScroll: true }); }
  }
  window.addEventListener('hashchange', function () { if (drawer) closeDrawer(); go(true); });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.more')) closeMore();
    var el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    var fn = actions[el.dataset.act]; if (fn) fn(el, e);
  });
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el.dataset) return;
    if (el.dataset.photo && drawer && drawer.el.contains(el)) return drawerPhoto(el);
    if (el.dataset.ch && changes[el.dataset.ch]) return changes[el.dataset.ch](el, e);
    if (drawer && drawer.fields.contains(el) && el.dataset.rr !== undefined) { drawer.read(); if (drawer.o.changed) drawer.o.changed(drawer.values, el.name); drawer.refresh(); }
  });
  document.addEventListener('toggle', function (e) { if (e.target.id === 'archive') ui.arch = e.target.open; }, true);
  function drawerPhoto(el) {
    var f = el.files && el.files[0], key = el.dataset.photo; if (!f) return;
    TB.shrink(f, +el.dataset.max || 900).then(function (url) { if (!drawer) return; drawer.read(); drawer.values[key] = url; drawer.refresh(); }).catch(function (e) { toast(e.message || 'That photo could not be used.', 'bad'); });
  }
  /* generic inline field: data-ch="set" data-path="settings.street" writes into the draft */
  changes.set = function (el) {
    var path = el.dataset.path.split('.'), val = el.type === 'checkbox' ? el.checked : el.dataset.type === 'num' ? (+el.value || 0) : el.value;
    edit(function (d) { var o = d; for (var i = 0; i < path.length - 1; i++) { if (o[path[i]] == null) o[path[i]] = {}; o = o[path[i]]; } o[path[path.length - 1]] = val; }, { quiet: el.dataset.r === undefined });
  };

  /* drag to reorder (menu rows, gallery cards, hero photos). Up/down buttons do the same job for touch and keyboard. */
  var dragging = null, REORDER = {};
  function clearOver() { $$('.over-a,.over-b').forEach(function (n) { n.classList.remove('over-a', 'over-b'); }); }
  document.addEventListener('dragstart', function (e) {
    var h = e.target.closest ? e.target.closest('[data-drag]') : null; if (!h) return;
    var row = h.closest('[data-row]'); dragging = { g: h.dataset.drag, id: h.dataset.id, row: row };
    e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', h.dataset.id); if (row) e.dataTransfer.setDragImage(row, 16, 16); } catch (er) {}
    if (row) setTimeout(function () { row.classList.add('dragging'); }, 0);
  });
  function dropTarget(e) {
    if (!dragging) return null;
    var row = e.target.closest ? e.target.closest('[data-row="' + dragging.g + '"]') : null; if (!row || row.dataset.id === dragging.id) return null;
    var r = row.getBoundingClientRect(), after = row.dataset.axis === 'x' ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
    return { row: row, after: after };
  }
  document.addEventListener('dragover', function (e) { var t = dropTarget(e); clearOver(); if (!t) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; t.row.classList.add(t.after ? 'over-b' : 'over-a'); });
  document.addEventListener('drop', function (e) { var t = dropTarget(e); clearOver(); if (!t) return; e.preventDefault(); var g = dragging; dragging = null; REORDER[g.g](g.id, t.row.dataset.id, t.after); });
  document.addEventListener('dragend', function () { clearOver(); if (dragging && dragging.row) dragging.row.classList.remove('dragging'); dragging = null; });

  /* =====================================================================
     1. OVERVIEW
     ===================================================================== */
  function startWord(g) { return g.sport === 'football' ? 'Kickoff' : g.sport === 'baseball' ? 'First pitch' : 'Tip-off'; }
  function gameVs(g) { return (g.site === 'away' ? 'at ' : 'vs. ') + (g.oppShort || g.opp); }
  function gameTime(g) { return g.time ? TB.t12(g.time, true) + ' Central' : 'Time not announced'; }
  function gameDate(g) { return g.end && g.end !== g.date ? TB.dMD(g.date) + ' to ' + TB.dMD(g.end) + yr(g.end) : dY(g.date); }
  function cdHtml(g) {
    var c = TB.countdown(g); if (!c) return '';
    if (c.live) return '<span class="cd-word">' + (g.sport === 'football' ? 'Kicked off' : 'Under way') + '</span>';
    if (c.tba) return '<span class="cd-word">' + esc(c.days > 1 ? 'In ' + c.text : c.text) + '</span><span class="cd-note">' + startWord(g) + ' time has not been announced yet.</span>';
    function u(n, l) { return '<span class="cd-u"><b>' + n + '</b>' + l + '</span>'; }
    return u(c.d, c.d === 1 ? 'day' : 'days') + u(c.h, 'hr') + u(c.m, 'min') + u(TB.pad(c.s), 'sec');
  }
  VIEWS.overview = function () {
    var d = D(), at = TB.now(), c = TB.chi(at), st = TB.status(d, at), g = TB.nextGame(d, at);
    var ups = TB.upcoming(d, 5, { at: at }), sp = st.today.closed ? [] : TB.specialsFor(c.ymd, d);
    var inq = TB.inbox.list().filter(function (q) { return q.status === 'new'; });
    var gdOn = TB.gamedayOn(d, at), h = '';
    h += head('Overview', esc(TB.dLong(c.ymd) + ', ' + c.y) + ' in Auburn.');
    h += '<div class="today">';
    h += '<section class="today-bar" aria-labelledby="ov-today"><h2 id="ov-today">Today at the bar</h2>' +
      '<p class="status"><span class="pill ' + (st.open ? 'open' : 'closed') + '">' + esc(st.label) + '</span> <span>' + esc(st.detail) + '</span></p>' +
      '<p class="today-hours">' + (st.today.closed ? 'Closed today' : 'Hours today: ' + esc(TB.range(st.today.open, st.today.close))) + (st.today.label ? ' <span class="soft">(' + esc(st.today.label) + ')</span>' : '') + '</p>' +
      '<ul class="week">' + TB.weekRows(d).map(function (r) { return '<li' + (r.has(c.dow) ? ' class="now"' : '') + '><span>' + esc(r.days) + '</span><span>' + esc(r.text) + '</span></li>'; }).join('') + '</ul>' +
      '<a class="tlink" href="#hours">Edit hours and closures</a></section>';
    h += '<section class="today-game" aria-labelledby="ov-game">' + (A.pennant ? '<span class="pennant">' + A.pennant({ text: 'WAR EAGLE', fill: '#E87722', trim: '#FFF8EB', ink: '#FFF8EB', color: '#0C2340' }) + '</span>' : '') + '<h2 id="ov-game">Next Auburn game</h2>';
    if (g) h += '<p class="g-opp">' + esc(TB.SPORTS[g.sport] || '') + ' ' + esc(gameVs(g)) + '</p><p class="g-meta">' + esc(gameDate(g)) + ' \u00b7 ' + esc(gameTime(g)) + (g.tv ? ' \u00b7 ' + esc(g.tv) : '') + ' \u00b7 ' + esc(TB.siteLabel(g)) + '</p><div class="cd" id="cd" data-id="' + esc(g.id) + '">' + cdHtml(g) + '</div>';
    else h += '<p class="g-meta">No upcoming games are on the schedule. Add one in Auburn game day.</p>';
    h += '<p class="g-mode">' + (gdOn ? 'Game Day Mode is on' + (d.gameday.mode.expires ? ' until ' + esc(stamp(d.gameday.mode.expires)) : '') + '.' : 'Game Day Mode is off.') + ' <a href="#gameday">Open game day</a></p></section></div>';

    h += '<section class="quick" aria-labelledby="ov-quick"><h2 id="ov-quick">Quick actions</h2><div class="quick-btns">' +
      btn('Add an event', 'event-new', 'primary') + btn('Mark an item sold out', 'soldout') + btn('Post an announcement', 'ann-new') +
      (gdOn ? btn('Turn off Game Day Mode', 'gd-off') : btn('Turn on Game Day Mode', 'gd-quick')) +
      '<a class="btn" href="display.html" target="_blank" rel="noopener">Open the TV display<span class="sr"> (opens in a new tab)</span></a></div></section>';

    h += '<div class="ov-cols">';
    h += '<section aria-labelledby="ov-ev"><h2 id="ov-ev">Upcoming events</h2>' + (ups.length ? '<ul class="plain">' + ups.map(function (o) {
      return '<li><span class="when">' + esc(TB.dShort(o.date)) + '</span><span class="what"><strong>' + esc(o.title) + '</strong><span class="soft">' + esc(TB.eventWhen(o) || 'All evening') + (o.sample ? ' \u00b7 sample event' : '') + '</span></span></li>';
    }).join('') + '</ul>' : '<p class="empty">Nothing on the calendar yet.</p>') + '<a class="tlink" href="#events">All events</a></section>';
    h += '<section aria-labelledby="ov-sp"><h2 id="ov-sp">Specials running today</h2>' + (sp.length ? '<ul class="plain">' + sp.map(function (s) {
      return '<li>' + spot(s.art) + '<span class="what"><strong>' + esc(s.name) + '</strong><span class="soft">' + esc(TB.specialWhen(s)) + (s.offers && s.offers.length ? ' \u00b7 ' + esc(s.offers[0]) + (s.offers.length > 1 ? ', and ' + (s.offers.length - 1) + ' more' : '') : '') + '</span></span></li>';
    }).join('') + '</ul>' : '<p class="empty">' + (st.today.closed ? 'The bar is closed today, so no specials are running.' : 'No specials are set for today.') + '</p>') + '<a class="tlink" href="#specials">All weekly specials</a></section>';
    h += '<section aria-labelledby="ov-inq"><h2 id="ov-inq">New private event inquiries <span class="count">' + inq.length + '</span></h2>' + (inq.length ? '<ul class="plain">' + inq.slice(0, 5).map(function (q) {
      return '<li><button type="button" class="rowbtn" data-act="inq-open" data-id="' + esc(q.id) + '"><span class="what"><strong>' + esc(q.name || 'No name given') + '</strong><span class="soft">' + esc([q.type, isYmd(q.date) ? dY(q.date) : '', q.guests ? q.guests + ' guests' : ''].filter(Boolean).join(' \u00b7 ')) + '</span></span>' + (q.sample ? tag('Sample', 'sample') : '') + '</button></li>';
    }).join('') + '</ul>' : '<p class="empty">No new inquiries. You are all caught up.</p>') + '<a class="tlink" href="#inquiries">All inquiries</a></section>';
    h += '</div>';
    return h;
  };
  setInterval(function () {
    if (route !== 'overview' || document.hidden) return;
    var el = $('#cd'); if (!el) return;
    var g = byId(D().gameday.games, el.dataset.id); if (g) el.innerHTML = cdHtml(g);
    if (TB.chi().s === 0 && !layers.length && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) renderView();
  }, 1000);

  actions.soldout = function () {
    var d = D();
    openDrawer({
      title: 'Mark items sold out', saveLabel: 'Save sold out list', values: { so: d.menu.items.filter(function (i) { return i.soldOut; }).map(function (i) { return i.id; }) },
      body: function (v) {
        return '<p class="f hint">Sold out items stay on the menu with a "sold out" mark until you switch them back.</p>' + d.menu.categories.map(function (c) {
          var its = d.menu.items.filter(function (i) { return i.cat === c.id; }); if (!its.length) return '';
          return '<fieldset class="f checks"><legend>' + esc(c.name) + '</legend>' + its.map(function (i) { return '<label class="chk"><input type="checkbox" name="so" data-arr value="' + esc(i.id) + '"' + (v.so.indexOf(i.id) > -1 ? ' checked' : '') + '><span>' + esc(i.name) + (i.style ? ' <span class="soft">' + esc(i.style) + '</span>' : '') + '</span></label>'; }).join('') + '</fieldset>';
        }).join('');
      },
      save: function (v) { return edit(function (x) { x.menu.items.forEach(function (i) { i.soldOut = v.so.indexOf(i.id) > -1; }); }); }
    });
  };

  /* =====================================================================
     2. MENU
     ===================================================================== */
  function seasonText(it) { return it.from || it.to ? dSpan(it.from, it.to) : 'All year'; }
  VIEWS.menu = function () {
    var d = D(), cats = d.menu.categories;
    if (!byId(cats, ui.cat)) ui.cat = cats[0] ? cats[0].id : '';
    var cat = byId(cats, ui.cat), items = d.menu.items.filter(function (i) { return i.cat === ui.cat; });
    var h = head('Menu', 'Prices, photos, what is sold out and what is in season.', btn('Add an item', 'item-new', 'primary') + btn('Manage categories', 'cats'));
    h += '<div class="tabs" role="group" aria-label="Menu categories">' + cats.map(function (c) {
      var n = d.menu.items.filter(function (i) { return i.cat === c.id; }).length;
      return '<button type="button" class="tab' + (c.id === ui.cat ? ' on' : '') + '" data-act="cat-tab" data-id="' + esc(c.id) + '" aria-pressed="' + (c.id === ui.cat) + '"><span class="dot tone-' + esc(c.tone) + '" aria-hidden="true"></span>' + esc(c.name) + ' <span class="n">' + n + '</span></button>';
    }).join('') + '</div>';
    if (!cat) return h + '<p class="empty">There are no categories yet. Add one with "Manage categories".</p>';
    if (!items.length) return h + '<p class="empty">Nothing in ' + esc(cat.name) + ' yet. Use "Add an item" to start it off.</p>';
    var groups = []; items.forEach(function (i) { var g = i.group || ''; if (groups.indexOf(g) < 0) groups.push(g); });
    h += '<div class="tbl-wrap"><table class="tbl stack menu-tbl"><caption class="sr">' + esc(cat.name) + ' items</caption><thead><tr><th class="c-grip"><span class="sr">Reorder</span></th><th>Item</th><th>Price</th><th>Sold out</th><th>Featured</th><th>Season</th><th><span class="sr">Actions</span></th></tr></thead><tbody>';
    groups.forEach(function (g) {
      var list = items.filter(function (i) { return (i.group || '') === g; });
      if (groups.length > 1 || g) h += '<tr class="grp"><th colspan="7" scope="colgroup">' + esc(g || 'No group') + '</th></tr>';
      list.forEach(function (it, n) {
        var out = !TB.inSeason(it);
        h += '<tr data-row="menu" data-id="' + esc(it.id) + '"' + (it.soldOut ? ' class="is-out"' : '') + '>' +
          '<td class="c-grip"><span class="grip" draggable="true" data-drag="menu" data-id="' + esc(it.id) + '" title="Drag to reorder">' + I.grip + '</span></td>' +
          '<td class="c-main"><div class="item">' + thumb(it.photo, '') + '<div><strong>' + esc(it.name) + '</strong>' + (it.style ? ' <span class="style">' + esc(it.style) + '</span>' : '') +
          '<span class="notes">' + esc([it.notes, it.origin].filter(Boolean).join(' \u00b7 ')) + '</span></div></div></td>' +
          '<td data-l="Price" class="price">' + (esc(TB.price(it)) || '<span class="soft">No price</span>') + '</td>' +
          '<td data-l="Sold out">' + sw('data-ch="item-flag" data-flag="soldOut" data-id="' + esc(it.id) + '" data-k="so-' + esc(it.id) + '"', it.soldOut, 'Sold out: ' + esc(it.name), true) + '</td>' +
          '<td data-l="Featured">' + sw('data-ch="item-flag" data-flag="featured" data-id="' + esc(it.id) + '" data-k="ft-' + esc(it.id) + '"', it.featured, 'Featured: ' + esc(it.name), true) + '</td>' +
          '<td data-l="Season">' + esc(seasonText(it)) + (out ? ' ' + tag('Out of season', 'exp') : '') + '</td>' +
          '<td class="c-acts">' + movers('item-move', it.id, n === 0, n === list.length - 1, it.name) + btn('Edit', 'item-edit', 'small', ' data-id="' + esc(it.id) + '" aria-label="Edit ' + esc(it.name) + '"') + '</td></tr>';
      });
    });
    h += '</tbody></table></div><p class="hint below">Use the arrows to change the order within a group, or drag the dotted handle with a mouse. The menu was typed in from the menu image on their current website.</p>';
    return h;
  };
  actions['cat-tab'] = function (el) { ui.cat = el.dataset.id; renderView(); };
  changes['item-flag'] = function (el) { edit(function (d) { var it = TB.item(d, el.dataset.id); if (it) it[el.dataset.flag] = el.checked; }); };
  actions['item-move'] = function (el) {
    var dir = +el.dataset.dir;
    edit(function (d) {
      var it = TB.item(d, el.dataset.id), s = d.menu.items.filter(function (x) { return x.cat === it.cat && (x.group || '') === (it.group || ''); }), o = s[s.indexOf(it) + dir]; if (!o) return;
      var a = d.menu.items.indexOf(it), b = d.menu.items.indexOf(o); d.menu.items[a] = o; d.menu.items[b] = it;
    });
  };
  REORDER.menu = function (id, targetId, after) {
    edit(function (d) {
      var L = d.menu.items, it = TB.item(d, id), t = TB.item(d, targetId); if (!it || !t || it.cat !== t.cat) return;
      it.group = t.group || ''; L.splice(L.indexOf(it), 1); L.splice(L.indexOf(t) + (after ? 1 : 0), 0, it);
    });
  };
  actions['item-new'] = function () { itemDrawer(null); };
  actions['item-edit'] = function (el) { itemDrawer(el.dataset.id); };
  function itemDrawer(id) {
    var d = D(), it = id ? TB.item(d, id) : null, p = (it && it.price) || [];
    var v = it ? { name: it.name, cat: it.cat, group: it.group || '', style: it.style || '', notes: it.notes || '', origin: it.origin || '', ptype: p.length > 1 ? 'two' : 'one', p1: p[0] == null ? '' : p[0], p2: p[1] == null ? '' : p[1], photo: it.photo || '', soldOut: !!it.soldOut, featured: !!it.featured, from: it.from || '', to: it.to || '' }
      : { name: '', cat: ui.cat || (d.menu.categories[0] || {}).id, group: '', style: '', notes: '', origin: '', ptype: 'one', p1: '', p2: '', photo: '', soldOut: false, featured: false, from: '', to: '' };
    openDrawer({
      title: it ? 'Edit ' + it.name : 'Add a menu item', saveLabel: 'Save item', values: v,
      body: function (v) {
        var wine = v.cat === 'wine', used = [];
        d.menu.items.forEach(function (i) { if (i.cat === v.cat && i.group && used.indexOf(i.group) < 0) used.push(i.group); });
        var groups = (wine ? WINE_GROUPS : []).concat(used.filter(function (g) { return !wine || WINE_GROUPS.indexOf(g) < 0; }));
        return fIn('text', 'name', 'Name', v.name, { attrs: ' required autocomplete="off"' }) +
          fSel('cat', 'Category', v.cat, d.menu.categories.map(function (c) { return [c.id, c.name]; }), { half: !!groups.length, attrs: ' data-rr' }) +
          (groups.length ? fSel('group', 'Group', v.group, (wine ? [] : [['', 'No group']]).concat(groups.map(function (g) { return [g, g]; })), { half: true }) : '') +
          fIn('text', 'style', wine ? 'Grape or style' : 'Style or size', v.style, { half: true, opt: true, attrs: ' autocomplete="off"' }) +
          fIn('text', 'origin', 'Where it is from', v.origin, { half: true, opt: true, attrs: ' autocomplete="off"' }) +
          fArea('notes', 'Description', v.notes, { rows: 2, opt: true, hint: 'Ingredients or tasting notes, as they should read on the menu.' }) +
          fRadio('ptype', 'Pricing', v.ptype, [['one', 'One price'], ['two', wine ? 'Glass and bottle' : 'Two prices']], { attrs: ' data-rr' }) +
          fIn('number', 'p1', v.ptype === 'two' ? (wine ? 'Glass ($)' : 'First price ($)') : 'Price ($)', v.p1, { half: true, attrs: ' min="0" step="0.5" inputmode="decimal"' }) +
          (v.ptype === 'two' ? fIn('number', 'p2', wine ? 'Bottle ($)' : 'Second price ($)', v.p2, { half: true, attrs: ' min="0" step="0.5" inputmode="decimal"' }) : '') +
          fPhoto('photo', 'Photo', v.photo, 'Photos are made smaller in your browser before they are saved.') +
          fSw('soldOut', 'Sold out', v.soldOut, { half: true }) + fSw('featured', 'Featured drink', v.featured, { half: true }) +
          '<div class="f sub-h"><h3>Seasonal schedule</h3><p class="hint">Leave both blank to keep it on the menu all year.</p></div>' +
          fIn('date', 'from', 'On the menu from', v.from, { half: true, opt: true }) + fIn('date', 'to', 'Until', v.to, { half: true, opt: true });
      },
      save: function (v) {
        var name = v.name.trim(); if (!name) return ['Give the item a name.', 'name'];
        if (v.p1 !== '' && !(+v.p1 >= 0)) return ['The price needs to be a number.', 'p1'];
        if (v.ptype === 'two' && (v.p2 === '' || !(+v.p2 >= 0))) return ['Add the second price, or switch to one price.', 'p2'];
        if (v.from && v.to && v.to < v.from) return ['The season ends before it starts. Check the two dates.', 'to'];
        var price = v.p1 === '' ? [] : (v.ptype === 'two' ? [+v.p1, +v.p2] : [+v.p1]);
        return edit(function (x) {
          var o = id ? TB.item(x, id) : null, isNew = !o;
          if (isNew) { o = { id: TB.uid('item'), verified: false }; }
          var moved = !isNew && o.cat !== v.cat;
          o.name = name; o.cat = v.cat; o.group = v.cat === 'wine' ? (v.group || WINE_GROUPS[0]) : (v.group || ''); o.style = v.style.trim(); o.notes = v.notes.trim(); o.origin = v.origin.trim();
          o.price = price; o.photo = v.photo || ''; o.soldOut = !!v.soldOut; o.featured = !!v.featured; o.from = v.from || ''; o.to = v.to || '';
          if (isNew) x.menu.items.push(o); else if (moved) { x.menu.items.splice(x.menu.items.indexOf(o), 1); x.menu.items.push(o); }
          ui.cat = v.cat;
        });
      },
      remove: it ? function () { return edit(function (x) { dropId(x.menu.items, id); x.gameday.drinks = (x.gameday.drinks || []).filter(function (k) { return k !== id; }); }); } : null,
      removeLabel: 'Remove item', removeTitle: it ? 'Remove ' + it.name + ' from the menu?' : '', removeText: 'It comes off the menu the next time you publish.'
    });
  }
  actions.cats = function () {
    var d = D();
    openDrawer({
      title: 'Manage categories', saveLabel: 'Save categories', values: { cats: TB.clone(d.menu.categories) },
      read: function (form, v) { v.cats.forEach(function (c, i) { var n = form.elements['cn-' + i]; if (!n) return; c.name = n.value; c.tone = form.elements['ct-' + i].value; c.blurb = form.elements['cb-' + i].value; }); },
      body: function (v) {
        return '<p class="f hint">Rename a category, change its colour, or put them in a different order. A category can only be removed once it is empty.</p>' + v.cats.map(function (c, i) {
          var n = d.menu.items.filter(function (x) { return x.cat === c.id; }).length;
          return '<fieldset class="f cat-row"><legend class="sr">Category ' + (i + 1) + '</legend><div class="fg">' +
            '<div class="f half"><label for="cn-' + i + '">Name</label><input type="text" id="cn-' + i + '" name="cn-' + i + '" value="' + esc(c.name) + '" autocomplete="off"></div>' +
            '<div class="f half"><label for="ct-' + i + '">Colour</label><select id="ct-' + i + '" name="ct-' + i + '" data-rr>' + opts(TONES, c.tone) + '</select></div>' +
            '<div class="f"><label for="cb-' + i + '">Short note under the heading <span class="opt">optional</span></label><input type="text" id="cb-' + i + '" name="cb-' + i + '" value="' + esc(c.blurb || '') + '" autocomplete="off"></div></div>' +
            '<div class="cat-foot"><span class="dot tone-' + esc(c.tone) + '" aria-hidden="true"></span><span class="soft">' + plural(n, 'item') + '</span><span class="grow"></span>' +
            '<button type="button" class="ib" data-act="cat-move" data-i="' + i + '" data-dir="-1" data-k="cm-a-' + i + '" aria-label="Move ' + esc(c.name) + ' up"' + (i === 0 ? ' disabled' : '') + '>' + I.up + '</button>' +
            '<button type="button" class="ib" data-act="cat-move" data-i="' + i + '" data-dir="1" data-k="cm-b-' + i + '" aria-label="Move ' + esc(c.name) + ' down"' + (i === v.cats.length - 1 ? ' disabled' : '') + '>' + I.down + '</button>' +
            (n ? '<span class="soft small">Move or remove its items to delete it</span>' : btn('Remove category', 'cat-rm', 'small danger', ' data-i="' + i + '"')) + '</div></fieldset>';
        }).join('') + '<div class="f">' + btn('Add a category', 'cat-add', 'small') + '</div>';
      },
      save: function (v) {
        for (var i = 0; i < v.cats.length; i++) { v.cats[i].name = v.cats[i].name.trim(); if (!v.cats[i].name) return ['Every category needs a name.', 'cn-' + i]; }
        return edit(function (x) { x.menu.categories = v.cats; });
      }
    });
  };
  actions['cat-add'] = function () { drawer.read(); drawer.values.cats.push({ id: TB.uid('cat'), name: '', tone: 'seafoam', blurb: '' }); drawer.refresh(); var n = drawer.form.elements['cn-' + (drawer.values.cats.length - 1)]; if (n) n.focus(); };
  actions['cat-rm'] = function (el) { drawer.read(); drawer.values.cats.splice(+el.dataset.i, 1); drawer.refresh(); $('#dr-title').focus(); };
  actions['cat-move'] = function (el) { drawer.read(); var i = +el.dataset.i; move(drawer.values.cats, i, i + (+el.dataset.dir)); drawer.refresh(); var b = $('[data-k="cm-' + (+el.dataset.dir < 0 ? 'a' : 'b') + '-' + (i + (+el.dataset.dir)) + '"]', drawer.fields); if (b && !b.disabled) b.focus(); else if (b) (($('button:not([disabled])', b.parentNode)) || b).focus(); };

  /* =====================================================================
     3. WEEKLY SPECIALS
     ===================================================================== */
  VIEWS.specials = function () {
    var d = D(), t = today();
    var h = head('Weekly specials', 'The standing deals for each night of the week. They show on the website and the TV on the days you choose.', btn('Add a special', 'special-new', 'primary'));
    if (!d.specials.length) return h + '<p class="empty">No specials yet.</p>';
    h += '<ul class="rows">' + d.specials.map(function (s) {
      var next = s.active ? TB.nextSpecialDate(s, d) : null, ended = s.to && s.to < t;
      return '<li class="row' + (s.active ? '' : ' off') + '">' + spot(s.art) + '<div class="row-main"><h2>' + esc(s.name) + (s.happy ? ' ' + tag('Happy hour', 'live') : '') + '</h2>' +
        '<p class="meta">' + esc(s.days.length ? TB.days(s.days) : 'No days chosen') + ' \u00b7 ' + esc(TB.specialWhen(s)) + (s.from || s.to ? ' \u00b7 ' + esc(dSpan(s.from, s.to)) : '') + '</p>' +
        (s.blurb ? '<p class="blurb">' + esc(s.blurb) + '</p>' : '') +
        (s.offers && s.offers.length ? '<ul class="offers">' + s.offers.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' : '') +
        '<p class="next">' + (!s.active ? tag('Turned off', 'exp') : ended ? tag('Ended ' + esc(TB.dMD(s.to)), 'exp') : next ? (next === t ? tag('Running today', 'live') : 'Next runs ' + esc(dY(next))) : tag('No open day in the next two months', 'exp')) + '</p></div>' +
        '<div class="row-side">' + sw('data-ch="special-on" data-id="' + esc(s.id) + '"', s.active, 'On') + btn('Edit', 'special-edit', 'small', ' data-id="' + esc(s.id) + '" aria-label="Edit ' + esc(s.name) + '"') + '</div></li>';
    }).join('') + '</ul>';
    return h;
  };
  changes['special-on'] = function (el) { edit(function (d) { var s = byId(d.specials, el.dataset.id); if (s) s.active = el.checked; }); };
  actions['special-new'] = function () { specialDrawer(null); };
  actions['special-edit'] = function (el) { specialDrawer(el.dataset.id); };
  function dayChecks(name, sel) { return '<fieldset class="f"><legend>Days of the week</legend><div class="days">' + DAY_ORDER.map(function (dw) { return '<label class="day-o"><input type="checkbox" name="' + name + '" data-arr data-num value="' + dw + '"' + (sel.indexOf(dw) > -1 ? ' checked' : '') + '><span><span aria-hidden="true">' + TB.DOW3[dw] + '</span><span class="sr">' + TB.DOW[dw] + '</span></span></label>'; }).join('') + '</div></fieldset>'; }
  function specialDrawer(id) {
    var s = id ? byId(D().specials, id) : null;
    var v = s ? { name: s.name, days: s.days.slice(), start: s.start || '', end: s.end || '', blurb: s.blurb || '', offers: (s.offers || []).join('\n'), art: s.art || 'white', active: !!s.active, from: s.from || '', to: s.to || '', happy: !!s.happy }
      : { name: '', days: [], start: '', end: '', blurb: '', offers: '', art: 'cocktails', active: true, from: '', to: '', happy: false };
    openDrawer({
      title: s ? 'Edit ' + s.name : 'Add a weekly special', saveLabel: 'Save special', values: v,
      body: function (v) {
        return fIn('text', 'name', 'Name', v.name, { attrs: ' required autocomplete="off"' }) + dayChecks('days', v.days) +
          fIn('time', 'start', 'Starts at', v.start, { half: true, opt: true }) + fIn('time', 'end', 'Ends at', v.end, { half: true, opt: true }) +
          '<p class="f hint">Leave both times blank for a special that runs all evening.</p>' +
          fArea('blurb', 'Description', v.blurb, { rows: 2, opt: true }) +
          fArea('offers', 'Offers and pricing', v.offers, { rows: 4, hint: 'One offer per line, with its price or discount.', ph: 'One offer per line' }) +
          fArt('art', 'Artwork', v.art, ART_SPECIAL) +
          '<div class="f sub-h"><h3>Schedule</h3><p class="hint">Leave the dates blank to run it every week with no end.</p></div>' +
          fIn('date', 'from', 'First week', v.from, { half: true, opt: true }) + fIn('date', 'to', 'Last week', v.to, { half: true, opt: true }) +
          fSw('active', 'Turned on', v.active, { half: true }) + fSw('happy', 'This is the happy hour', v.happy, { half: true, hint: 'Shown as the happy hour on the site and TV.' });
      },
      save: function (v) {
        var name = v.name.trim(); if (!name) return ['Give the special a name.', 'name'];
        if (!v.days.length) return 'Choose at least one day of the week.';
        if (v.end && !v.start) return ['Add a start time, or clear the end time.', 'start'];
        if (v.start && v.end && v.end <= v.start) return ['The end time needs to be after the start time.', 'end'];
        if (v.from && v.to && v.to < v.from) return ['The last week is before the first week.', 'to'];
        return edit(function (x) {
          var o = id ? byId(x.specials, id) : null; if (!o) { o = { id: TB.uid('sp') }; x.specials.push(o); }
          if (v.happy) x.specials.forEach(function (q) { if (q !== o) delete q.happy; });
          o.name = name; o.days = v.days.slice().sort(); o.start = v.start; o.end = v.end; o.blurb = v.blurb.trim(); o.offers = v.offers.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
          o.art = v.art; o.active = !!v.active; o.from = v.from; o.to = v.to; if (v.happy) o.happy = true; else delete o.happy;
        });
      },
      remove: s ? function () { return edit(function (x) { dropId(x.specials, id); }); } : null, removeLabel: 'Remove special', removeTitle: s ? 'Remove ' + s.name + '?' : '', removeText: 'It stops showing the next time you publish.'
    });
  }

  /* =====================================================================
     4. EVENTS
     ===================================================================== */
  function eventNext(e, t) {
    if (e.repeat === 'weekly') {
      if (e.until && e.until < t) return null;
      var y = e.date && e.date > t ? e.date : t;
      for (var i = 0; i < 8; i++) { if (TB.dowOf(y) === +e.dow) return (!e.until || y <= e.until) ? y : null; y = TB.addDays(y, 1); }
      return null;
    }
    return isYmd(e.date) && e.date >= t ? e.date : null;
  }
  function eventTimes(e) { return e.start ? (e.end ? TB.range(e.start, e.end) : TB.t12(e.start)) : 'No time set'; }
  VIEWS.events = function () {
    var d = D(), t = today(), up = [], arch = [];
    d.events.forEach(function (e) { var n = eventNext(e, t); if (n) up.push({ e: e, n: n }); else arch.push(e); });
    up.sort(function (a, b) { return a.n < b.n ? -1 : a.n > b.n ? 1 : 0; });
    arch.sort(function (a, b) { return (b.date || b.until || '') < (a.date || a.until || '') ? -1 : 1; });
    var h = head('Events', 'One-time nights and weekly regulars. Past events move to the archive on their own.', btn('Add an event', 'event-new', 'primary'));
    h += '<h2 class="h2">Upcoming <span class="count">' + up.length + '</span></h2>';
    if (!up.length) h += '<p class="empty">Nothing upcoming. Add an event, or bring one back from the archive.</p>';
    else {
      h += '<div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>When</th><th>Event</th><th>Type</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + up.map(function (x) {
        var e = x.e, hidden = e.publishAt && e.publishAt > t;
        return '<tr><td data-l="When" class="c-when"><strong>' + esc(dY(x.n)) + '</strong><span class="notes">' + esc(eventTimes(e)) + '</span></td>' +
          '<td class="c-main"><div class="item">' + (e.photo ? thumb(e.photo, '') : spot(e.art || e.type)) + '<div><strong>' + esc(e.title) + '</strong><span class="notes">' + esc(e.desc || '') + '</span></div></div></td>' +
          '<td data-l="Type">' + esc(TB.EVENT_TYPES[e.type] || e.type || '') + '</td>' +
          '<td data-l="Status"><span class="tags">' + (e.repeat === 'weekly' ? tag('Every ' + TB.DOW[+e.dow], 'live') : '') + (hidden ? tag('Hidden until ' + esc(TB.dMD(e.publishAt)), 'sched') : (e.repeat === 'weekly' ? '' : tag('Upcoming', 'live'))) + (e.sample ? tag('Sample', 'sample') : '') + '</span></td>' +
          '<td class="c-acts">' + btn('Duplicate', 'event-dup', 'small ghost', ' data-id="' + esc(e.id) + '" aria-label="Duplicate ' + esc(e.title) + ' to a new date"') + btn('Edit', 'event-edit', 'small', ' data-id="' + esc(e.id) + '" aria-label="Edit ' + esc(e.title) + '"') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    }
    h += '<p class="hint below">Auburn football games are added to the public events page automatically from the <a href="#gameday">game day schedule</a>.</p>';
    h += '<details class="archive" id="archive"' + (ui.arch ? ' open' : '') + '><summary>Archive <span class="count">' + arch.length + '</span></summary>';
    if (!arch.length) h += '<p class="empty">Nothing here yet. An event moves to the archive the day after it happens, and stays off the public site.</p>';
    else h += '<div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Date</th><th>Event</th><th>Type</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + arch.map(function (e) {
      return '<tr><td data-l="Date" class="c-when">' + esc(e.repeat === 'weekly' ? 'Weekly, ended ' + dY(e.until) : dY(e.date) || 'No date') + '</td><td class="c-main"><strong>' + esc(e.title) + '</strong>' + (e.sample ? ' ' + tag('Sample', 'sample') : '') + '</td><td data-l="Type">' + esc(TB.EVENT_TYPES[e.type] || '') + '</td>' +
        '<td class="c-acts">' + btn('Duplicate to a new date', 'event-dup', 'small', ' data-id="' + esc(e.id) + '"') + btn('Remove', 'event-rm', 'small danger', ' data-id="' + esc(e.id) + '" aria-label="Remove ' + esc(e.title) + '"') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    h += '</details>';
    return h;
  };
  actions['event-new'] = function () { eventDrawer(null); };
  actions['event-edit'] = function (el) { eventDrawer(el.dataset.id); };
  actions['event-dup'] = function (el) { eventDrawer(el.dataset.id, true); };
  actions['event-rm'] = function (el) {
    var e = byId(D().events, el.dataset.id); if (!e) return;
    confirmBox({ title: 'Remove ' + e.title + ' for good?', text: 'It is deleted from the archive.', yes: 'Remove event', danger: true }).then(function (ok) { if (ok) edit(function (x) { dropId(x.events, e.id); }); });
  };
  function eventDrawer(id, dup) {
    var d = D(), e = id ? byId(d.events, id) : null, types = Object.keys(TB.EVENT_TYPES).map(function (k) { return [k, TB.EVENT_TYPES[k]]; });
    var v = e ? { title: e.title, type: e.type, repeat: e.repeat === 'weekly' ? 'weekly' : 'once', dow: e.dow || 0, date: e.date || '', until: e.until || '', start: e.start || '', end: e.end || '', desc: e.desc || '', price: e.price || '', link: e.link || '', linkText: e.linkText || '', art: e.art || e.type, photo: e.photo || '', publishAt: e.publishAt || '' }
      : { title: '', type: 'music', repeat: 'once', dow: 4, date: '', until: '', start: '19:00', end: '', desc: '', price: '', link: '', linkText: '', art: 'music', photo: '', publishAt: '' };
    if (dup) { v.date = ''; v.until = ''; v.publishAt = ''; }
    var galleryNames = d.gallery.filter(function (g) { return !/^data:/.test(g.img); }).map(function (g) { return [g.img, g.caption || g.img]; });
    openDrawer({
      title: dup ? 'Duplicate ' + e.title : e ? 'Edit ' + e.title : 'Add an event', saveLabel: dup ? 'Save as a new event' : 'Save event', values: v,
      changed: function (v, name) { if (name === 'type') v.art = v.type; if (name === 'gphoto') { v.photo = v.gphoto; } },
      body: function (v) {
        var weekly = v.repeat === 'weekly', onGallery = v.photo && !/^data:/.test(v.photo);
        return (dup ? '<p class="f hint">This makes a copy. Pick the new date and save.</p>' : '') +
          fIn('text', 'title', 'Title', v.title, { attrs: ' required autocomplete="off"' }) +
          fSel('type', 'Type', v.type, types, { attrs: ' data-rr' }) +
          fRadio('repeat', 'How often', v.repeat, [['once', 'One time'], ['weekly', 'Every week']], { attrs: ' data-rr' }) +
          (weekly ? fSel('dow', 'Day of the week', v.dow, TB.DOW.map(function (n, i) { return [i, n]; })) + fIn('date', 'date', 'First date', v.date, { half: true, opt: true }) + fIn('date', 'until', 'Last date', v.until, { half: true, opt: true })
            : fIn('date', 'date', 'Date', v.date, { attrs: ' required' })) +
          fIn('time', 'start', 'Starts at', v.start, { half: true }) + fIn('time', 'end', 'Ends at', v.end, { half: true, opt: true }) +
          fArea('desc', 'Description', v.desc, { rows: 3 }) +
          fIn('text', 'price', 'Price', v.price, { opt: true, ph: 'Example: $20 a person, or Free', attrs: ' autocomplete="off"' }) +
          fIn('url', 'link', 'Ticket or RSVP link', v.link, { opt: true, ph: 'https://', hint: 'Paste the full address, starting with https://' }) +
          fIn('text', 'linkText', 'Words on the link button', v.linkText, { opt: true, ph: 'Example: RSVP', attrs: ' autocomplete="off"' }) +
          fArt('art', 'Artwork', v.art, types) +
          fPhoto('photo', 'Flyer or photo', v.photo, 'A flyer or photo is shown in place of the artwork.') +
          (galleryNames.length ? fSel('gphoto', 'Or use a photo from the gallery', onGallery ? v.photo : '', [['', 'None chosen']].concat(galleryNames), { attrs: ' data-rr' }) : '') +
          '<div class="f sub-h"><h3>Scheduled publishing</h3></div>' +
          fIn('date', 'publishAt', 'Show it on the site starting', v.publishAt, { opt: true, hint: 'Leave blank to show it as soon as you publish. With a date, the event stays hidden from visitors until that morning.' });
      },
      save: function (v) {
        var title = v.title.trim(), weekly = v.repeat === 'weekly'; if (!title) return ['Give the event a title.', 'title'];
        if (!weekly && !v.date) return ['Choose the date of the event.', 'date'];
        if (v.start && v.end && v.end <= v.start) return ['The end time needs to be after the start time.', 'end'];
        if (weekly && v.date && v.until && v.until < v.date) return ['The last date is before the first date.', 'until'];
        if (!okLink(v.link.trim())) return ['The link needs to be a full web address that starts with https://', 'link'];
        return edit(function (x) {
          var o = id && !dup ? byId(x.events, id) : null;
          if (!o) { o = dup ? TB.clone(byId(x.events, id)) : {}; o.id = TB.uid('ev'); delete o.verified; x.events.push(o); }
          o.title = title; o.type = v.type; o.repeat = weekly ? 'weekly' : ''; o.date = v.date; o.dow = weekly ? +v.dow : (v.date ? TB.dowOf(v.date) : 0); o.until = weekly ? v.until : '';
          o.start = v.start; o.end = v.end; o.desc = v.desc.trim(); o.price = v.price.trim(); o.link = v.link.trim(); o.linkText = v.linkText.trim(); o.art = v.art || v.type; o.photo = v.photo || ''; o.publishAt = v.publishAt || '';
        });
      },
      remove: e && !dup ? function () { return edit(function (x) { dropId(x.events, id); }); } : null, removeLabel: 'Remove event', removeTitle: e ? 'Remove ' + e.title + '?' : '', removeText: 'It comes off the events page the next time you publish.'
    });
  }

  /* =====================================================================
     5. AUBURN GAME DAY
     ===================================================================== */
  function toLocalInput(iso) { if (!iso) return ''; var d = new Date(iso); if (isNaN(d)) return ''; var c = TB.chi(d); return c.ymd + 'T' + c.hm; }
  function gameLabel(g) { return dY(g.date) + ' \u00b7 ' + (TB.SPORTS[g.sport] || '') + ' ' + gameVs(g); }
  function runState(a, t, liveList) {
    if (a.active === false) return ['exp', 'Turned off'];
    if (a.start && a.start > t) return ['sched', 'Scheduled, starts ' + TB.dMD(a.start)];
    if (a.end && a.end < t) return ['exp', 'Expired ' + TB.dMD(a.end)];
    var l = byId(liveList, a.id);
    if (!l || JSON.stringify(l) !== JSON.stringify(a)) return ['sched', 'Shows once you publish'];
    return ['live', 'Currently showing'];
  }
  function drinkPicker(scope, ids, d) {
    var picked = ids.map(function (id) { return TB.item(d, id); }).filter(Boolean);
    var rest = d.menu.categories.map(function (c) {
      var its = d.menu.items.filter(function (i) { return i.cat === c.id && ids.indexOf(i.id) < 0; }); if (!its.length) return '';
      return '<optgroup label="' + esc(c.name) + '">' + its.map(function (i) { return '<option value="' + esc(i.id) + '">' + esc(i.name) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
    return '<ul class="chips">' + (picked.length ? picked.map(function (i) { return '<li class="chip">' + esc(i.name) + '<button type="button" class="chip-x" data-act="drink-rm" data-scope="' + scope + '" data-id="' + esc(i.id) + '" aria-label="Remove ' + esc(i.name) + '">' + I.x + '</button></li>'; }).join('') : '<li class="soft">None chosen yet.</li>') + '</ul>' +
      '<label class="sr" for="dp-' + scope + '">Add a drink</label><select id="dp-' + scope + '" class="inline-sel" data-ch="drink-add" data-scope="' + scope + '"><option value="">Add a drink\u2026</option>' + rest + '</select>';
  }
  changes['drink-add'] = function (el) {
    var id = el.value; if (!id) return;
    if (el.dataset.scope === 'signage') safe(function () { var f = TB.signage.get().featured.slice(); f.push(id); TB.signage.set({ featured: f }); });
    else edit(function (d) { d.gameday.drinks = (d.gameday.drinks || []).concat([id]); });
  };
  actions['drink-rm'] = function (el) {
    var id = el.dataset.id;
    if (el.dataset.scope === 'signage') safe(function () { TB.signage.set({ featured: TB.signage.get().featured.filter(function (x) { return x !== id; }) }); });
    else edit(function (d) { d.gameday.drinks = d.gameday.drinks.filter(function (x) { return x !== id; }); });
  };

  VIEWS.gameday = function () {
    var d = D(), at = TB.now(), t = TB.chi(at).ymd, m = d.gameday.mode, on = TB.gamedayOn(d, at), mg = TB.modeGame(d), ng = TB.nextGame(d, at), live = TB.data('live');
    var upcoming = TB.games(d, '', at);
    var h = head('Auburn game day', 'The schedule, the game day look, and what the bar is doing for it.', '<a class="btn" href="index.html?preview=1&amp;gameday=1" target="_blank" rel="noopener">Preview game day look<span class="sr"> (opens in a new tab)</span></a>');

    /* Game Day Mode */
    h += '<section class="gd-mode' + (on ? ' on' : '') + '" aria-labelledby="gd-h">' + (A.stripes ? '<span class="gd-stripes">' + A.stripes() + '</span>' : '') + '<div class="gd-in"><div class="gd-top"><h2 id="gd-h">Game Day Mode</h2>' + tag(on ? 'On' : 'Off', on ? 'gd-on' : 'gd-off') + '</div>';
    if (on) {
      h += '<p class="gd-say">On' + (mg ? ' for ' + esc((TB.SPORTS[mg.sport] || '') + ' ' + gameVs(mg)) : '') + ', ' + esc(dY(m.date)) + '. It switches itself off <span id="gd-exp-say">' + (m.expires ? esc(stamp(m.expires)) : 'when you turn it off') + '</span>.</p>' +
        '<div class="gd-row"><div class="fi"><label for="gd-exp">Switches off at (Auburn time)</label><input type="datetime-local" id="gd-exp" data-ch="gd-expires" value="' + esc(toLocalInput(m.expires)) + '"></div>' + btn('Turn off Game Day Mode', 'gd-off', 'on-dark') + '</div>';
    } else {
      h += '<p class="gd-say">Switches the website and TV to the game day look, with your banner, drinks and specials. It turns itself off at 2am after the game date.' + (m.enabled && m.expires ? ' It last switched itself off ' + esc(stamp(m.expires)) + '.' : '') + '</p>';
      h += upcoming.length ? '<div class="gd-row"><div class="fi"><label for="gd-game">Game</label><select id="gd-game">' + opts(upcoming.map(function (g) { return [g.id, gameLabel(g)]; }), ng ? ng.id : '') + '</select></div>' + btn('Turn on Game Day Mode', 'gd-on', 'gd-go') + '</div>'
        : '<p class="gd-say">Add a game to the schedule below first.</p>';
    }
    h += '<div class="gd-grid"><div class="fi wide"><label for="gd-banner">Banner text</label><input type="text" id="gd-banner" data-ch="set" data-path="gameday.mode.banner" value="' + esc(m.banner || '') + '" autocomplete="off"></div>' +
      '<div class="fi sw-cell">' + sw('data-ch="set" data-path="gameday.mode.useHours" data-r', m.useHours, 'Use special game day hours') + '</div>' +
      (m.useHours ? '<div class="fi"><label for="gd-open">Open</label><input type="time" id="gd-open" data-ch="set" data-path="gameday.mode.open" value="' + esc(m.open || '') + '"></div><div class="fi"><label for="gd-close">Close</label><input type="time" id="gd-close" data-ch="set" data-path="gameday.mode.close" value="' + esc(m.close || '') + '"></div>' : '') + '</div>' +
      '<p class="gd-foot">Game day hours apply on the game date only, while Game Day Mode is on. Like everything on this page, it reaches the public site when you publish.</p></div></section>';

    /* schedule */
    var games = TB.games(d, ui.sport, at, { all: ui.past });
    h += '<section aria-labelledby="gs-h"><div class="h2-row"><h2 class="h2" id="gs-h">Schedule</h2><div class="h2-acts">' + btn(ui.espnBusy ? 'Checking ESPN\u2026' : 'Check ESPN for updates', 'espn', '', ui.espnBusy ? ' aria-disabled="true"' : '') + btn('Add a game', 'game-new', 'primary') + '</div></div>';
    h += '<p class="espn-msg' + (ui.espn && ui.espn.bad ? ' bad' : '') + '" role="status">' + (ui.espn ? esc(ui.espn.msg) : (d.gameday.checked ? 'Schedule last checked against ESPN ' + esc(stamp(d.gameday.checked)) + '.' : 'The schedule has not been checked against ESPN yet.')) + '</p>';
    h += '<div class="toolbar"><div class="tabs" role="group" aria-label="Sport">' + Object.keys(TB.SPORTS).map(function (s) {
      var n = TB.games(d, s, at).length;
      return '<button type="button" class="tab' + (s === ui.sport ? ' on' : '') + '" data-act="sport-tab" data-id="' + s + '" aria-pressed="' + (s === ui.sport) + '">' + esc(TB.SPORTS[s]) + ' <span class="n">' + n + '</span></button>';
    }).join('') + '</div>' + sw('data-ch="past" data-k="past"', ui.past, 'Show past games') + '</div>';
    if (!games.length) h += '<p class="empty">No ' + (ui.past ? '' : 'upcoming ') + esc(TB.SPORTS[ui.sport].toLowerCase()) + ' games on the schedule' + (ui.sport === 'football' ? '. Next season\u2019s dates and times are added here as they are announced.' : '.') + '</p>';
    else h += '<div class="tbl-wrap"><table class="tbl stack games"><thead><tr><th>Date</th><th>Opponent</th><th>Where</th><th>' + startWord({ sport: ui.sport }) + '</th><th>TV</th><th>Featured</th><th>Locked</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + games.map(function (g) {
      var auto = ng && ng.id === g.id && !g.featured;
      return '<tr' + (g.date < t ? ' class="past"' : '') + '><td data-l="Date" class="c-when"><strong>' + esc(gameDate(g)) + '</strong></td>' +
        '<td class="c-main"><strong>' + esc(gameVs(g)) + '</strong>' + (g.note ? '<span class="notes">' + esc(g.note) + '</span>' : '') + '</td>' +
        '<td data-l="Where">' + esc(TB.siteLabel(g)) + (g.venue ? '<span class="notes">' + esc(g.venue) + '</span>' : '') + '</td>' +
        '<td data-l="' + startWord(g) + '">' + (g.time ? esc(TB.t12(g.time, true)) : '<span class="soft">Not announced</span>') + '</td>' +
        '<td data-l="TV">' + (g.tv ? esc(g.tv) : '<span class="soft">Not announced</span>') + '</td>' +
        '<td data-l="Featured"><button type="button" class="pick' + (g.featured ? ' on' : '') + '" data-act="game-feature" data-id="' + esc(g.id) + '" aria-pressed="' + !!g.featured + '" aria-label="Feature ' + esc(gameVs(g)) + ' on ' + esc(dY(g.date)) + '">' + (g.featured ? 'Featured' : 'Feature') + '</button>' + (auto ? ' ' + tag('Up next', 'live') : '') + '</td>' +
        '<td data-l="Locked">' + sw('data-ch="game-lock" data-id="' + esc(g.id) + '"', g.locked, 'Lock ' + esc(gameVs(g)) + ' so the ESPN check leaves it alone', true) + '</td>' +
        '<td class="c-acts">' + btn('Edit', 'game-edit', 'small', ' data-id="' + esc(g.id) + '" aria-label="Edit ' + esc(gameVs(g)) + ' on ' + esc(dY(g.date)) + '"') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    h += '<p class="hint below">The featured game is the one counted down to on the website. With none picked, the next game is used. A locked game is left alone by the ESPN check.</p></section>';

    /* drinks + specials */
    h += '<div class="two"><section aria-labelledby="gdd-h"><h2 class="h2" id="gdd-h">Featured game day drinks</h2>' + drinkPicker('gameday', d.gameday.drinks || [], d) + '</section>';
    h += '<section aria-labelledby="gds-h"><h2 class="h2" id="gds-h">Game day specials</h2><ul class="lines">' + (d.gameday.specials || []).map(function (s, i) {
      return '<li><label class="sr" for="gds-' + i + '">Game day special ' + (i + 1) + '</label><input type="text" id="gds-' + i + '" data-ch="gds" data-id="' + esc(s.id) + '" value="' + esc(s.text) + '" autocomplete="off">' + (s.sample ? tag('Sample', 'sample') : '') + '<button type="button" class="ib" data-act="gds-rm" data-id="' + esc(s.id) + '" aria-label="Remove this special">' + I.x + '</button></li>';
    }).join('') + '</ul>' + btn('Add a game day special', 'gds-add', 'small') + '</section></div>';

    /* notes */
    h += '<section aria-labelledby="gdn-h"><div class="h2-row"><h2 class="h2" id="gdn-h">Weekend announcements</h2><div class="h2-acts">' + btn('Add an announcement', 'note-new', 'small') + '</div></div>';
    h += (d.gameday.notes || []).length ? '<div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Announcement</th><th>Runs</th><th>State</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + d.gameday.notes.map(function (n) {
      var s = runState(n, t, live.gameday.notes || []);
      return '<tr><td class="c-main">' + esc(n.text) + '</td><td data-l="Runs">' + (esc(dSpan(n.start, n.end)) || 'Always') + '</td><td data-l="State">' + tag(esc(s[1]), s[0]) + '</td><td class="c-acts">' + btn('Edit', 'note-edit', 'small', ' data-id="' + esc(n.id) + '"') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="empty">None scheduled. Use these for a home weekend: early opening, a watch party, a band on the patio.</p>';
    h += '</section>';

    /* campus dates */
    h += '<section aria-labelledby="gdc-h"><div class="h2-row"><h2 class="h2" id="gdc-h">Campus dates</h2><div class="h2-acts">' + btn('Add a date', 'cdate-new', 'small') + '</div></div>';
    h += (d.gameday.dates || []).length ? '<div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>What</th><th>When</th><th>Kind</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + d.gameday.dates.map(function (c) {
      var kind = (DATE_KINDS.filter(function (k) { return k[0] === c.kind; })[0] || [0, c.kind || ''])[1];
      return '<tr><td class="c-main"><strong>' + esc(c.label) + '</strong>' + (c.note ? '<span class="notes">' + esc(c.note) + '</span>' : '') + '</td><td data-l="When">' + (c.tba || !c.start ? '<span class="soft">Not announced</span>' : esc(dSpan(c.start, c.end || c.start))) + '</td><td data-l="Kind">' + esc(kind) + '</td><td class="c-acts">' + btn('Edit', 'cdate-edit', 'small', ' data-id="' + esc(c.id) + '" aria-label="Edit ' + esc(c.label) + '"') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="empty">No campus dates listed.</p>';
    h += '</section>';
    return h;
  };
  actions['sport-tab'] = function (el) { ui.sport = el.dataset.id; renderView(); };
  changes.past = function (el) { ui.past = el.checked; renderView(); };
  actions['gd-on'] = function () {
    var id = $('#gd-game') ? $('#gd-game').value : '';
    if (edit(function (d) { TB.armGameday(d, id); })) toast('Game Day Mode is on in your draft. Publish to show it on the website and TV.', 'good');
  };
  actions['gd-off'] = function () { if (edit(function (d) { d.gameday.mode.enabled = false; })) toast('Game Day Mode is off in your draft. Publish to update the website.'); };
  actions['gd-quick'] = function () {
    var d = D(), games = TB.games(d, '', TB.now()), ng = TB.nextGame(d);
    if (!games.length) { location.hash = '#gameday'; return toast('Add a game to the schedule first.'); }
    openDrawer({
      title: 'Turn on Game Day Mode', saveLabel: 'Turn on Game Day Mode', saved: 'Game Day Mode is on in your draft. Publish to show it on the website and TV.', values: { game: ng ? ng.id : games[0].id },
      body: function (v) { return fSel('game', 'Which game?', v.game, games.map(function (g) { return [g.id, gameLabel(g)]; }), { hint: 'The website and TV switch to the game day look, then switch back by themselves at 2am after the game date. Banner, drinks and specials are set in Auburn game day.' }); },
      save: function (v) { return edit(function (x) { TB.armGameday(x, v.game); }); }
    });
  };
  changes['gd-expires'] = function (el) {
    var v = el.value; if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v)) return toast('Choose a date and a time for Game Day Mode to switch off.', 'bad');
    var iso = TB.chiDate(v.slice(0, 10), v.slice(11, 16)).toISOString();
    if (edit(function (d) { d.gameday.mode.expires = iso; }, { quiet: true })) { var s = $('#gd-exp-say'); if (s) s.textContent = stamp(iso); }
  };
  actions['game-feature'] = function (el) { edit(function (d) { d.gameday.games.forEach(function (g) { g.featured = g.id === el.dataset.id ? !g.featured : false; }); }); };
  changes['game-lock'] = function (el) { edit(function (d) { var g = byId(d.gameday.games, el.dataset.id); if (g) g.locked = el.checked; }); };
  actions['game-new'] = function () { gameDrawer(null); };
  actions['game-edit'] = function (el) { gameDrawer(el.dataset.id); };
  function gameDrawer(id) {
    var g = id ? byId(D().gameday.games, id) : null;
    var v = g ? { sport: g.sport, opp: g.opp || '', oppShort: g.oppShort || '', date: g.date, end: g.end || '', time: g.time || '', tba: !g.time, tv: g.tv || '', site: g.site || 'home', venue: g.venue || '', city: g.city || '', note: g.note || '', locked: !!g.locked, featured: !!g.featured }
      : { sport: ui.sport, opp: '', oppShort: '', date: '', end: '', time: '', tba: true, tv: '', site: 'home', venue: '', city: '', note: '', locked: true, featured: false };
    openDrawer({
      title: g ? 'Edit game ' + gameVs(g) : 'Add a game', saveLabel: 'Save game', values: v,
      body: function (v) {
        var word = startWord(v);
        return fSel('sport', 'Sport', v.sport, Object.keys(TB.SPORTS).map(function (k) { return [k, TB.SPORTS[k]]; }), { attrs: ' data-rr' }) +
          fIn('text', 'opp', 'Opponent', v.opp, { half: true, attrs: ' required autocomplete="off"', ph: 'Full team name' }) + fIn('text', 'oppShort', 'Short name', v.oppShort, { half: true, opt: true, attrs: ' autocomplete="off"', ph: 'School only' }) +
          fIn('date', 'date', v.sport === 'baseball' ? 'First game of the series' : 'Date', v.date, { half: true, attrs: ' required' }) +
          (v.sport === 'baseball' ? fIn('date', 'end', 'Last game of the series', v.end, { half: true, opt: true }) : '') +
          fSw('tba', word + ' time not announced yet', v.tba, { attrs: ' data-rr' }) +
          (v.tba ? '' : fIn('time', 'time', word + ' time (Central)', v.time, { half: true })) +
          fIn('text', 'tv', 'TV', v.tv, { half: true, opt: true, attrs: ' autocomplete="off"' }) +
          fRadio('site', 'Where', v.site, [['home', 'Home'], ['away', 'Away'], ['neutral', 'Neutral site']]) +
          fIn('text', 'venue', 'Venue', v.venue, { half: true, opt: true, attrs: ' autocomplete="off"' }) + fIn('text', 'city', 'City', v.city, { half: true, opt: true, attrs: ' autocomplete="off"' }) +
          fIn('text', 'note', 'Note', v.note, { opt: true, attrs: ' autocomplete="off"', ph: 'Example: Homecoming, or the bowl name' }) +
          fSw('locked', 'Lock this game', v.locked, { half: true, hint: 'The ESPN check will not overwrite a locked game.' }) + fSw('featured', 'Feature this game', v.featured, { half: true, hint: 'Counted down to on the website.' });
      },
      save: function (v) {
        var opp = v.opp.trim(); if (!opp) return ['Add the opponent.', 'opp'];
        if (!v.date) return ['Choose the date of the game.', 'date'];
        if (!v.tba && !v.time) return ['Add the time, or switch on "time not announced yet".', 'time'];
        if (v.end && v.end < v.date) return ['The series ends before it starts.', 'end'];
        return edit(function (x) {
          var o = id ? byId(x.gameday.games, id) : null; if (!o) { o = { id: TB.uid('game'), source: 'Added by staff' }; x.gameday.games.push(o); }
          if (v.featured) x.gameday.games.forEach(function (q) { q.featured = false; });
          o.sport = v.sport; o.opp = opp; o.oppShort = v.oppShort.trim() || opp; o.date = v.date; if (v.sport === 'baseball' && v.end) o.end = v.end; else delete o.end;
          o.time = v.tba ? '' : v.time; o.tv = v.tv.trim(); o.site = v.site; o.venue = v.venue.trim(); o.city = v.city.trim(); o.note = v.note.trim(); o.locked = !!v.locked; o.featured = !!v.featured;
          ui.sport = v.sport;
        });
      },
      remove: g ? function () { return edit(function (x) { dropId(x.gameday.games, id); if (x.gameday.mode.gameId === id) x.gameday.mode.gameId = ''; }); } : null, removeLabel: 'Remove game', removeTitle: g ? 'Remove the game ' + gameVs(g) + '?' : '', removeText: 'It comes off the schedule the next time you publish.'
    });
  }
  actions.espn = function () {
    if (ui.espnBusy) return;
    ui.espnBusy = true; ui.espn = { msg: 'Checking ESPN for football and men\u2019s basketball\u2026' }; renderView();
    function settle(p) { return p.then(function (v) { return { ok: true, v: v }; }, function (e) { return { ok: false, e: e }; }); }
    Promise.all([settle(TB.espn.fetch('football', 2026)), settle(TB.espn.fetch('mbb', 2027))]).then(function (rs) {
      ui.espnBusy = false;
      var ok = rs.filter(function (r) { return r.ok; }), fresh = [];
      ok.forEach(function (r) { fresh = fresh.concat(r.v); });
      if (!ok.length) { ui.espn = { bad: true, msg: 'ESPN could not be reached just now, so nothing was changed. Check your connection and try again in a few minutes.' }; return renderView(); }
      var games = TB.clone(D().gameday.games), before = {}; games.forEach(function (g) { before[g.id] = JSON.stringify(g); });
      var r = TB.espn.merge(games, fresh), updated = 0;
      games.forEach(function (g) { if (before[g.id] && before[g.id] !== JSON.stringify(g)) updated++; });
      var part = ok.length < rs.length ? ' One of the two schedules did not answer (' + (rs[0].ok ? 'men\u2019s basketball' : 'football') + '), so only the other was checked.' : '';
      if (!r.added && !updated) { ui.espn = { bad: !!part, msg: '0 added, 0 updated. The schedule already matches ESPN.' + part }; return renderView(); }
      if (edit(function (d) { d.gameday.games = games; d.gameday.checked = new Date().toISOString(); })) ui.espn = { bad: !!part, msg: r.added + ' added, ' + updated + ' updated. The changes are in your draft, and locked games were left alone.' + part };
      else ui.espn = { bad: true, msg: 'The updates from ESPN could not be saved.' };
      renderView();
    }).catch(function () { ui.espnBusy = false; ui.espn = { bad: true, msg: 'ESPN sent something this dashboard could not read, so nothing was changed.' }; renderView(); });
  };
  changes.gds = function (el) { var val = el.value.trim(); edit(function (d) { var s = byId(d.gameday.specials, el.dataset.id); if (s && s.text !== val) { s.text = val; delete s.sample; } }, { quiet: true }); };
  actions['gds-rm'] = function (el) { edit(function (d) { dropId(d.gameday.specials, el.dataset.id); }); };
  actions['gds-add'] = function () {
    var id = TB.uid('gd');
    if (edit(function (d) { d.gameday.specials = (d.gameday.specials || []).concat([{ id: id, text: '' }]); })) setTimeout(function () { var n = $('[data-ch="gds"][data-id="' + id + '"]'); if (n) n.focus(); }, 30);
  };
  function runDrawer(o) {  /* shared by weekend announcements and site announcements */
    var a = o.item;
    var v = a ? { text: a.text || '', link: a.link || '', linkText: a.linkText || '', start: a.start || '', end: a.end || '', active: a.active !== false } : { text: '', link: '', linkText: '', start: '', end: '', active: true };
    openDrawer({
      title: o.title, saveLabel: 'Save announcement', values: v, saved: o.saved,
      body: function (v) {
        return fArea('text', 'What it says', v.text, { rows: 3, hint: o.hint }) +
          (o.links ? fIn('url', 'link', 'Link', v.link, { opt: true, ph: 'https://', hint: 'A full web address, or a page of this site such as events.html' }) + fIn('text', 'linkText', 'Words on the link', v.linkText, { opt: true, ph: 'Example: See the details', attrs: ' autocomplete="off"' }) : '') +
          fIn('date', 'start', 'Start showing on', v.start, { half: true, opt: true }) + fIn('date', 'end', 'Last day', v.end, { half: true, opt: true }) +
          '<p class="f hint">Leave the dates blank to show it straight away with no end. After the last day it comes down by itself.</p>' +
          (o.links ? fSw('active', 'Turned on', v.active) : '');
      },
      save: function (v) {
        var text = v.text.trim(); if (!text) return ['Write what the announcement should say.', 'text'];
        if (v.start && v.end && v.end < v.start) return ['The last day is before the start date.', 'end'];
        if (o.links && !okLink(v.link.trim())) return ['The link needs to be a full web address that starts with https://', 'link'];
        var out = { id: a ? a.id : TB.uid('an'), text: text, start: v.start, end: v.end };
        if (o.links) { out.link = v.link.trim(); out.linkText = v.linkText.trim(); out.active = !!v.active; }
        return edit(function (x) { upsert(o.list(x), out); });
      },
      remove: a ? function () { return edit(function (x) { dropId(o.list(x), a.id); }); } : null, removeLabel: 'Remove announcement', removeTitle: 'Remove this announcement?', removeText: 'It comes down the next time you publish.'
    });
  }
  function noteDrawer(id) { runDrawer({ item: id ? byId(D().gameday.notes, id) : null, title: id ? 'Edit weekend announcement' : 'Add a weekend announcement', hint: 'A short line for a game weekend, shown across the top of the site.', list: function (x) { if (!x.gameday.notes) x.gameday.notes = []; return x.gameday.notes; } }); }
  actions['note-new'] = function () { noteDrawer(null); };
  actions['note-edit'] = function (el) { noteDrawer(el.dataset.id); };
  function cdateDrawer(id) {
    var c = id ? byId(D().gameday.dates, id) : null;
    var v = c ? { label: c.label, tba: !!c.tba || !c.start, start: c.start || '', end: c.end || '', kind: c.kind || 'campus', note: c.note || '' } : { label: '', tba: false, start: '', end: '', kind: 'campus', note: '' };
    openDrawer({
      title: c ? 'Edit ' + c.label : 'Add a campus date', saveLabel: 'Save date', values: v,
      body: function (v) {
        return fIn('text', 'label', 'What it is', v.label, { attrs: ' required autocomplete="off"' }) + fSel('kind', 'Kind', v.kind, DATE_KINDS) +
          fSw('tba', 'The date has not been announced yet', v.tba, { attrs: ' data-rr' }) +
          (v.tba ? '' : fIn('date', 'start', 'Starts', v.start, { half: true }) + fIn('date', 'end', 'Ends', v.end, { half: true, opt: true })) +
          fIn('text', 'note', 'Note', v.note, { opt: true, attrs: ' autocomplete="off"' });
      },
      save: function (v) {
        var label = v.label.trim(); if (!label) return ['Say what the date is.', 'label'];
        if (!v.tba && !v.start) return ['Choose the date, or switch on "not announced yet".', 'start'];
        if (!v.tba && v.end && v.end < v.start) return ['The end date is before the start date.', 'end'];
        return edit(function (x) { upsert(x.gameday.dates, { id: c ? c.id : TB.uid('d'), label: label, start: v.tba ? '' : v.start, end: v.tba ? '' : v.end, kind: v.kind, note: v.note.trim(), tba: !!v.tba }); });
      },
      remove: c ? function () { return edit(function (x) { dropId(x.gameday.dates, id); }); } : null, removeLabel: 'Remove date', removeTitle: c ? 'Remove ' + c.label + '?' : '', removeText: 'It comes off the Auburn weekends page the next time you publish.'
    });
  }
  actions['cdate-new'] = function () { cdateDrawer(null); };
  actions['cdate-edit'] = function (el) { cdateDrawer(el.dataset.id); };

  /* =====================================================================
     6. PRIVATE EVENT INQUIRIES (saved straight away)
     ===================================================================== */
  function statusLabel(s) { return (STATUSES.filter(function (x) { return x[0] === s; })[0] || [0, s])[1]; }
  function inqRange(all) { return all.filter(function (q) { return (!ui.inqFrom || (isYmd(q.date) && q.date >= ui.inqFrom)) && (!ui.inqTo || (isYmd(q.date) && q.date <= ui.inqTo)); }); }
  VIEWS.inquiries = function () {
    var all = TB.inbox.list(), ranged = inqRange(all), counts = { all: ranged.length };
    ranged.forEach(function (q) { counts[q.status] = (counts[q.status] || 0) + 1; });
    var list = ranged.filter(function (q) { return ui.inqStatus === 'all' || q.status === ui.inqStatus; });
    var booked = ranged.filter(function (q) { return q.status === 'booked'; }), guests = booked.reduce(function (n, q) { return n + (+q.guests || 0); }, 0);
    var h = head('Private event inquiries', 'Requests from the private events form on the website land here. Nothing is emailed or texted from this demo: status changes and notes are saved in this browser straight away.');
    h += '<div class="range"><div class="fi"><label for="inq-from">Event date from</label><input type="date" id="inq-from" data-ch="inq-range" data-k="from" value="' + esc(ui.inqFrom) + '"></div><div class="fi"><label for="inq-to">to</label><input type="date" id="inq-to" data-ch="inq-range" data-k="to" value="' + esc(ui.inqTo) + '"></div>' + btn('Clear dates', 'inq-clear', 'small ghost', ui.inqFrom || ui.inqTo ? ' id="inq-clear"' : ' id="inq-clear" hidden') + '</div><div id="inq-res">' + inqResults() + '</div>';
    return h;
  };
  function inqResults() {
    var all = TB.inbox.list(), ranged = inqRange(all), counts = { all: ranged.length };
    ranged.forEach(function (q) { counts[q.status] = (counts[q.status] || 0) + 1; });
    var list = ranged.filter(function (q) { return ui.inqStatus === 'all' || q.status === ui.inqStatus; });
    var booked = ranged.filter(function (q) { return q.status === 'booked'; }), guests = booked.reduce(function (n, q) { return n + (+q.guests || 0); }, 0);
    var h = '';
    h += '<div class="toolbar inq-bar"><div class="tabs" role="group" aria-label="Filter by status">' + [['all', 'All']].concat(STATUSES).map(function (s) {
      return '<button type="button" class="tab' + (ui.inqStatus === s[0] ? ' on' : '') + '" data-act="inq-status" data-id="' + s[0] + '" aria-pressed="' + (ui.inqStatus === s[0]) + '">' + s[1] + ' <span class="n">' + (counts[s[0]] || 0) + '</span></button>';
    }).join('') + '</div><div class="seg view-seg" role="group" aria-label="View">' + [['list', 'List'], ['calendar', 'Calendar']].map(function (x) { return '<button type="button" class="seg-b' + (ui.inqView === x[0] ? ' on' : '') + '" data-act="inq-view" data-id="' + x[0] + '" aria-pressed="' + (ui.inqView === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
    h += '<p class="totals"><strong>' + plural(booked.length, 'booked event') + '</strong>, ' + plural(guests, 'guest') + ' in all' + (ui.inqFrom || ui.inqTo ? ' in these dates' : '') + '.</p>';
    if (ui.inqView === 'calendar') return h + calendar(list);
    list = list.slice().sort(function (a, b) { return (b.created || '') < (a.created || '') ? -1 : 1; });
    if (!list.length) return h + '<p class="empty">' + (all.length ? 'No inquiries match these filters.' : 'No inquiries yet. When someone sends the private events form, it shows up here.') + '</p>';
    h += '<div class="tbl-wrap"><table class="tbl stack inq"><thead><tr><th>From</th><th>Event</th><th>Event date</th><th>Guests</th><th>Status</th><th>Received</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + list.map(function (q) {
      return '<tr' + (q.status === 'new' ? ' class="is-new"' : '') + '><td class="c-main"><strong>' + esc(q.name || 'No name given') + '</strong>' + (q.sample ? ' ' + tag('Sample', 'sample') : '') + '</td>' +
        '<td data-l="Event">' + esc(q.type || '') + '</td><td data-l="Event date">' + (isYmd(q.date) ? esc(dY(q.date)) : '<span class="soft">' + (esc(q.date) || 'Not given') + '</span>') + '</td><td data-l="Guests">' + (esc(q.guests) || '<span class="soft">Not given</span>') + '</td>' +
        '<td data-l="Status">' + tag(statusLabel(q.status), 'st-' + esc(q.status)) + '</td><td data-l="Received">' + esc(stamp(q.created)) + '</td>' +
        '<td class="c-acts">' + btn('Open', 'inq-open', 'small', ' data-id="' + esc(q.id) + '" aria-label="Open inquiry from ' + esc(q.name || 'guest') + '"') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    return h;
  }
  function calendar(list) {
    var t = today();
    if (!ui.cal) { var soon = list.filter(function (q) { return isYmd(q.date) && q.date >= t; }).map(function (q) { return q.date; }).sort()[0]; ui.cal = (soon || t).slice(0, 7); }
    var y = +ui.cal.slice(0, 4), mo = +ui.cal.slice(5, 7), first = ui.cal + '-01', lead = TB.dowOf(first), n = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    var month = list.filter(function (q) { return isYmd(q.date) && q.date.slice(0, 7) === ui.cal; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var h = '<div class="cal-head"><button type="button" class="ib" data-act="cal-move" data-dir="-1" data-k="cal-prev" aria-label="Previous month">' + I.left + '</button><h2 class="h2" aria-live="polite">' + TB.MON[mo - 1] + ' ' + y + '</h2><button type="button" class="ib" data-act="cal-move" data-dir="1" data-k="cal-next" aria-label="Next month">' + I.right + '</button><span class="soft">' + plural(month.length, 'inquiry', 'inquiries') + ' this month</span></div>';
    h += '<div class="cal" role="grid" aria-label="Inquiries by event date"><div class="cal-row cal-dow" role="row">' + TB.DOW3.map(function (dn, i) { return '<span role="columnheader" aria-label="' + TB.DOW[i] + '">' + dn + '</span>'; }).join('') + '</div><div class="cal-row" role="row">';
    for (var i = 0; i < lead; i++) h += '<span class="cal-c blank" role="gridcell"></span>';
    for (var dd = 1; dd <= n; dd++) {
      var ymd = ui.cal + '-' + TB.pad(dd), qs = month.filter(function (q) { return q.date === ymd; });
      if ((lead + dd - 1) % 7 === 0 && dd > 1) h += '</div><div class="cal-row" role="row">';
      h += '<div class="cal-c' + (ymd === t ? ' today' : '') + (qs.length ? ' has' : '') + '" role="gridcell"><span class="cal-n">' + dd + '</span>' + qs.map(function (q) {
        return '<button type="button" class="cal-q st-' + esc(q.status) + '" data-act="inq-open" data-id="' + esc(q.id) + '" aria-label="' + esc((q.name || 'Inquiry') + ', ' + statusLabel(q.status) + ', ' + TB.dLong(ymd)) + '"><span>' + esc((q.name || 'Inquiry').replace(/^Sample: /, '')) + '</span></button>';
      }).join('') + '</div>';
    }
    var tail = (7 - (lead + n) % 7) % 7; for (var k = 0; k < tail; k++) h += '<span class="cal-c blank" role="gridcell"></span>';
    h += '</div></div>';
    h += '<ul class="cal-key" aria-label="Colour key">' + STATUSES.map(function (s) { return '<li><span class="key st-' + s[0] + '" aria-hidden="true"></span>' + s[1] + '</li>'; }).join('') + '</ul>';
    if (month.length) h += '<ul class="plain cal-list">' + month.map(function (q) {
      return '<li><button type="button" class="rowbtn" data-act="inq-open" data-id="' + esc(q.id) + '" data-k="cl-' + esc(q.id) + '"><span class="when">' + esc(TB.dShort(q.date)) + '</span><span class="what"><strong>' + esc(q.name || 'No name given') + '</strong><span class="soft">' + esc([q.type, q.guests ? q.guests + ' guests' : ''].filter(Boolean).join(' \u00b7 ')) + '</span></span>' + (q.sample ? tag('Sample', 'sample') : '') + tag(statusLabel(q.status), 'st-' + esc(q.status)) + '</button></li>';
    }).join('') + '</ul>';
    else h += '<p class="empty">No inquiries with an event date in ' + TB.MON[mo - 1] + '.</p>';
    return h;
  }
  actions['inq-status'] = function (el) { ui.inqStatus = el.dataset.id; renderView(); };
  actions['inq-view'] = function (el) { ui.inqView = el.dataset.id; renderView(); };
  actions['inq-clear'] = function () { ui.inqFrom = ui.inqTo = ''; renderView(); var f = $('#inq-from'); if (f) f.focus(); };
  changes['inq-range'] = function (el) { ui[el.dataset.k === 'from' ? 'inqFrom' : 'inqTo'] = el.value; $('#inq-res').innerHTML = inqResults(); $('#inq-clear').hidden = !(ui.inqFrom || ui.inqTo); };
  actions['cal-move'] = function (el) { var y = +ui.cal.slice(0, 4), m = +ui.cal.slice(5, 7) + (+el.dataset.dir); if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } ui.cal = y + '-' + TB.pad(m); renderView(); };

  var TEMPLATES = [
    ['received', 'We got your request', function (p) { return 'Subject: We got your request\n\nHi ' + p.first + ',\n\nThank you for thinking of The Tiny Bar for ' + p.event + p.on + '. We have your request' + p.forGuests + ', and we will be back in touch within 72 hours with next steps.\n\nCheers,\nThe Tiny Bar\n' + p.addr; }],
    ['availability', 'The date is open', function (p) { return 'Subject: Your date is open at The Tiny Bar\n\nHi ' + p.first + ',\n\nGood news: ' + (p.date || 'the date you asked about') + ' is open for ' + p.event + '. Here is what we would suggest' + p.forGuests + ': [space, timing and menu ideas].\n\nIf that sounds right, reply to this email and we will pencil you in.\n\nCheers,\nThe Tiny Bar\n' + p.addr; }],
    ['booked', 'You are booked', function (p) { return 'Subject: You are on the calendar at The Tiny Bar\n\nHi ' + p.first + ',\n\nYou are on the calendar. We have ' + p.event + p.on + p.forGuests + ', starting at [start time].\n\nWe will check in a few days before about final numbers and anything you would like on the menu. If plans change, just reply here.\n\nSee you soon,\nThe Tiny Bar\n' + p.addr; }],
    ['decline', 'We cannot host this one', function (p) { return 'Subject: Your request at The Tiny Bar\n\nHi ' + p.first + ',\n\nThank you so much for asking about ' + (p.date || 'your date') + '. We are not able to host ' + p.event + ' that day, and we are sorry to miss it. If another date could work, send it our way and we will take a look.\n\nWarmly,\nThe Tiny Bar\n' + p.addr; }]
  ];
  function tplText(q, key) {
    var s = D().settings, nm = (q.name || '').trim(), first = q.sample || !nm ? 'there' : nm.split(/\s+/)[0];
    var date = isYmd(q.date) ? TB.dLong(q.date) + ', ' + q.date.slice(0, 4) : '';
    var p = { first: first, date: date, on: date ? ' on ' + date : '', event: q.type ? 'your ' + String(q.type).toLowerCase() : 'your event', forGuests: +q.guests ? ' for ' + q.guests + ' guests' : '', addr: s.street + ', ' + s.city };
    return (TEMPLATES.filter(function (t) { return t[0] === key; })[0] || TEMPLATES[0])[2](p);
  }
  actions['inq-open'] = function (el) { inqDrawer(el.dataset.id); };
  function inqDrawer(id) {
    var q0 = byId(TB.inbox.list(), id); if (!q0) return;
    openDrawer({
      title: q0.sample ? q0.name : 'Inquiry from ' + (q0.name || 'a guest'), live: true, values: { id: id, tpl: q0.status === 'booked' ? 'booked' : q0.status === 'declined' ? 'decline' : 'received', note: '', tplText: null },
      changed: function (v, name) { if (name === 'tpl') v.tplText = null; },
      body: function (v) {
        var q = byId(TB.inbox.list(), v.id); if (!q) return '<p class="f empty">This inquiry has been removed.</p>';
        var known = ['name', 'email', 'phone', 'type', 'date', 'time', 'start', 'guests', 'budget', 'heard', 'notes'], skip = ['id', 'sample', 'status', 'created', 'internal'];
        var keys = known.filter(function (k) { return q[k] != null && q[k] !== ''; }).concat(Object.keys(q).filter(function (k) { return known.indexOf(k) < 0 && skip.indexOf(k) < 0 && q[k] != null && q[k] !== '' && typeof q[k] !== 'object'; }));
        if (v.tplText == null) v.tplText = tplText(q, v.tpl);
        return (q.sample ? '<p class="f sample-note">' + tag('Sample', 'sample') + ' This is a made-up inquiry so the dashboard has something to show.</p>' : '') +
          '<div class="f guests"><span class="guests-n">' + (esc(q.guests) || '?') + '</span><span>guests' + (isYmd(q.date) ? ' on ' + esc(TB.dLong(q.date) + ', ' + q.date.slice(0, 4)) : '') + '</span></div>' +
          '<dl class="f dl">' + keys.map(function (k) {
            var val = k === 'date' && isYmd(q[k]) ? TB.dLong(q[k]) + ', ' + q[k].slice(0, 4) : /^(time|start)$/.test(k) && /^\d\d:\d\d$/.test(q[k]) ? TB.t12(q[k], true) : q[k];
            return '<div><dt>' + esc(INQ_LABELS[k] || (k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1').toLowerCase())) + '</dt><dd>' + esc(val) + '</dd></div>';
          }).join('') + '<div><dt>Received</dt><dd>' + esc(stamp(q.created)) + '</dd></div></dl>' +
          '<fieldset class="f"><legend>Status</legend><div class="seg">' + STATUSES.map(function (s) { return '<button type="button" class="seg-b st-' + s[0] + (q.status === s[0] ? ' on' : '') + '" data-act="inq-set" data-id="' + s[0] + '" aria-pressed="' + (q.status === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div></fieldset>' +
          '<div class="f sub-h"><h3>Internal notes</h3><p class="hint">Only staff see these.</p></div>' +
          ((q.internal || []).length ? '<ul class="f notes-list">' + q.internal.map(function (n) { return '<li><span class="soft">' + esc(stamp(n.at)) + '</span>' + esc(n.text) + '</li>'; }).join('') + '</ul>' : '') +
          '<div class="f"><label for="f-note">Add a note</label><textarea id="f-note" name="note" rows="2">' + esc(v.note || '') + '</textarea><div class="f-acts">' + btn('Add note', 'inq-note', 'small') + '</div></div>' +
          '<div class="f sub-h"><h3>Reply templates</h3><p class="hint">Nothing is sent from here. Copy the text, paste it into your own email, and fill in anything in [brackets].</p></div>' +
          fSel('tpl', 'Template', v.tpl, TEMPLATES.map(function (t) { return [t[0], t[1]]; }), { attrs: ' data-rr' }) +
          '<div class="f"><label for="f-tplText">Message</label><textarea id="f-tplText" name="tplText" rows="11" class="tpl">' + esc(v.tplText) + '</textarea><div class="f-acts">' + btn('Copy to clipboard', 'inq-copy', 'small primary') + (q.email ? '<span class="soft">To: ' + esc(q.email) + '</span>' : '') + '</div></div>';
      },
      remove: function () { return safe(function () { TB.inbox.remove(id); }); }, removeLabel: 'Delete inquiry', removeTitle: 'Delete this inquiry?', removeText: 'It is removed from this browser for good.', removed: 'Inquiry deleted.'
    });
  }
  actions['inq-set'] = function (el) { if (!drawer) return; var id = drawer.values.id, s = el.dataset.id; drawer.read(); if (safe(function () { TB.inbox.update(id, { status: s }); })) toast('Marked ' + statusLabel(s).toLowerCase() + '.', 'good'); };
  actions['inq-note'] = function () {
    if (!drawer) return; drawer.read(); var text = (drawer.values.note || '').trim(), id = drawer.values.id;
    if (!text) { var n = $('#f-note'); if (n) n.focus(); return toast('Write the note first.'); }
    var q = byId(TB.inbox.list(), id); if (!q) return;
    drawer.values.note = ''; var n2 = $('#f-note'); if (n2) n2.value = '';
    safe(function () { TB.inbox.update(id, { internal: (q.internal || []).concat([{ at: new Date().toISOString(), text: text }]) }); });
  };
  actions['inq-copy'] = function () {
    var ta = $('#f-tplText'); if (!ta) return;
    function done() { toast('Copied. Paste it into your own email. Nothing was sent.', 'good'); }
    function fallback() { ta.focus(); ta.select(); try { if (document.execCommand('copy')) done(); else toast('Select the message and copy it by hand.', 'bad'); } catch (e) { toast('Select the message and copy it by hand.', 'bad'); } }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, fallback); else fallback();
  };

  /* =====================================================================
     7. HOURS & ANNOUNCEMENTS
     ===================================================================== */
  VIEWS.hours = function () {
    var d = D(), t = today(), m = d.gameday.mode, live = TB.data('live');
    var h = head('Hours & announcements', 'Regular hours, holiday closures, and the banner across the top of the website. Times you change here are saved to your draft as you go.');
    h += '<section aria-labelledby="hr-h"><h2 class="h2" id="hr-h">Regular hours</h2><div class="hours">' + DAY_ORDER.map(function (dw) {
      var r = d.hours.regular[dw], bad = r && r.close <= r.open;
      return '<div class="hr-row' + (r ? '' : ' closed') + '" role="group" aria-label="' + TB.DOW[dw] + '"><span class="hr-day">' + TB.DOW[dw] + '</span>' + sw('data-ch="hr-open" data-id="' + dw + '"', !!r, 'Open') +
        (r ? '<span class="hr-times"><label class="sr" for="ho-' + dw + '">' + TB.DOW[dw] + ' opens</label><input type="time" id="ho-' + dw + '" data-ch="hr-time" data-id="' + dw + '" data-f="open" value="' + esc(r.open) + '"><span aria-hidden="true">to</span><label class="sr" for="hc-' + dw + '">' + TB.DOW[dw] + ' closes</label><input type="time" id="hc-' + dw + '" data-ch="hr-time" data-id="' + dw + '" data-f="close" value="' + esc(r.close) + '"></span><span class="warn"' + (bad ? '' : ' hidden') + '>Closing time is not after opening time.</span>'
          : '<span class="hr-times soft">Closed</span>') + '</div>';
    }).join('') + '</div>' +
      '<div class="fi wide note-f"><label for="hr-note">Note under the hours</label><textarea id="hr-note" rows="2" data-ch="set" data-path="hours.footballNote">' + esc(d.hours.footballNote || '') + '</textarea></div></section>';

    var sp = (d.hours.special || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    h += '<section aria-labelledby="hs-h"><div class="h2-row"><h2 class="h2" id="hs-h">Holiday hours and closures</h2><div class="h2-acts">' + btn('Add a date', 'sh-new', 'small primary') + '</div></div>';
    h += sp.length ? '<div class="tbl-wrap"><table class="tbl stack"><thead><tr><th>Date</th><th>Hours</th><th>Label</th><th>State</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + sp.map(function (s) {
      return '<tr' + (s.date < t ? ' class="past"' : '') + '><td class="c-main"><strong>' + esc(dY(s.date)) + '</strong></td><td data-l="Hours">' + (s.kind === 'closed' ? 'Closed all day' : esc(TB.range(s.open, s.close))) + '</td><td data-l="Label">' + (esc(s.label) || '<span class="soft">None</span>') + '</td>' +
        '<td data-l="State">' + (s.date < t ? tag('Past', 'exp') : s.date === t ? tag('Today', 'live') : tag('Upcoming', 'sched')) + '</td><td class="c-acts">' + btn('Edit', 'sh-edit', 'small', ' data-id="' + esc(s.id) + '" aria-label="Edit ' + esc(dY(s.date)) + '"') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<p class="empty">No holiday hours or closures set. Add one for a holiday, a private buyout, or a weather day.</p>';
    h += '</section>';

    h += '<section aria-labelledby="hg-h"><h2 class="h2" id="hg-h">Game day hours</h2><p class="line">' + (m.useHours ? 'Set to ' + esc(TB.range(m.open, m.close)) + (TB.gamedayOn(d) ? ' on ' + esc(dY(m.date)) + ', while Game Day Mode is on.' : '. They apply once Game Day Mode is turned on.') : 'Special game day hours are off, so game days follow the regular hours above.') + ' <a href="#gameday">Change them in Auburn game day</a></p></section>';

    h += '<section aria-labelledby="an-h"><div class="h2-row"><h2 class="h2" id="an-h">Announcement banners</h2><div class="h2-acts">' + btn('Post an announcement', 'ann-new', 'small primary') + '</div></div>';
    h += (d.announcements || []).length ? '<ul class="rows">' + d.announcements.map(function (a) {
      var s = runState(a, t, live.announcements || []);
      return '<li class="row ann' + (a.active === false ? ' off' : '') + '"><div class="row-main"><p class="ann-text">' + esc(a.text) + (a.link ? ' <span class="soft">Link: ' + esc(a.linkText || a.link) + '</span>' : '') + '</p><p class="meta">' + tag(esc(s[1]), s[0]) + ' ' + (esc(dSpan(a.start, a.end)) || 'No end date') + '</p></div>' +
        '<div class="row-side">' + sw('data-ch="ann-on" data-id="' + esc(a.id) + '"', a.active !== false, 'On') + btn('Edit', 'ann-edit', 'small', ' data-id="' + esc(a.id) + '"') + '</div></li>';
    }).join('') + '</ul>' : '<p class="empty">No announcements. Post one to run a line across the top of every page, with a date for it to come down.</p>';
    h += '</section>';
    return h;
  };
  changes['hr-open'] = function (el) { var dw = el.dataset.id; edit(function (d) { d.hours.regular[dw] = el.checked ? { open: '16:00', close: '22:00' } : null; }); };
  changes['hr-time'] = function (el) {
    if (!el.value) return; var dw = el.dataset.id;
    edit(function (d) { var r = d.hours.regular[dw]; if (r) r[el.dataset.f] = el.value; }, { quiet: true });
    var r = D().hours.regular[dw], w = $('.warn', el.closest('.hr-row')); if (w) w.hidden = !(r && r.close <= r.open);
  };
  changes['ann-on'] = function (el) { edit(function (d) { var a = byId(d.announcements, el.dataset.id); if (a) a.active = el.checked; }); };
  function annDrawer(id) { runDrawer({ item: id ? byId(D().announcements, id) : null, links: true, title: id ? 'Edit announcement' : 'Post an announcement', hint: 'One short line. It runs across the top of every page.', saved: 'Announcement saved to your draft. Publish to put it on the website.', list: function (x) { if (!x.announcements) x.announcements = []; return x.announcements; } }); }
  actions['ann-new'] = function () { annDrawer(null); };
  actions['ann-edit'] = function (el) { annDrawer(el.dataset.id); };
  actions['sh-new'] = function () { shDrawer(null); };
  actions['sh-edit'] = function (el) { shDrawer(el.dataset.id); };
  function shDrawer(id) {
    var s = id ? byId(D().hours.special, id) : null;
    var v = s ? { date: s.date, kind: s.kind, open: s.open || '16:00', close: s.close || '22:00', label: s.label || '' } : { date: '', kind: 'closed', open: '16:00', close: '22:00', label: '' };
    openDrawer({
      title: s ? 'Edit ' + dY(s.date) : 'Add holiday hours or a closure', saveLabel: 'Save date', values: v,
      body: function (v) {
        return fIn('date', 'date', 'Date', v.date, { attrs: ' required' }) + fRadio('kind', 'That day the bar is', v.kind, [['closed', 'Closed all day'], ['hours', 'Open different hours']], { attrs: ' data-rr' }) +
          (v.kind === 'hours' ? fIn('time', 'open', 'Opens', v.open, { half: true }) + fIn('time', 'close', 'Closes', v.close, { half: true }) : '') +
          fIn('text', 'label', 'Label shown to visitors', v.label, { opt: true, ph: 'Example: Closed for a private event', attrs: ' autocomplete="off"' });
      },
      save: function (v) {
        if (!v.date) return ['Choose the date.', 'date'];
        if ((D().hours.special || []).some(function (x) { return x.date === v.date && x.id !== id; })) return ['There is already an entry for that date. Edit that one.', 'date'];
        if (v.kind === 'hours' && (!v.open || !v.close)) return ['Add both an opening and a closing time.', 'open'];
        if (v.kind === 'hours' && v.close <= v.open) return ['The closing time needs to be after the opening time.', 'close'];
        return edit(function (x) { if (!x.hours.special) x.hours.special = []; upsert(x.hours.special, { id: id || TB.uid('sh'), date: v.date, kind: v.kind, open: v.kind === 'hours' ? v.open : '', close: v.kind === 'hours' ? v.close : '', label: v.label.trim() }); });
      },
      remove: s ? function () { return edit(function (x) { dropId(x.hours.special, id); }); } : null, removeLabel: 'Remove date', removeTitle: s ? 'Remove the entry for ' + dY(s.date) + '?' : '', removeText: 'That day goes back to the regular hours.'
    });
  }

  /* =====================================================================
     8. GALLERY
     ===================================================================== */
  VIEWS.gallery = function () {
    var d = D(), hero = d.settings.heroPhotos || [], g = d.gallery || [];
    var h = head('Gallery', 'The photo gallery, which photos show on the homepage, and the big photos at the very top of it.', '<label class="btn primary filebtn">Upload photos<input type="file" accept="image/*" multiple data-ch="g-upload" class="sr"></label>');
    h += '<section aria-labelledby="hero-h"><div class="h2-row"><h2 class="h2" id="hero-h">Homepage hero photos <span class="count">' + hero.length + '</span></h2><div class="h2-acts"><label class="btn small filebtn">Upload a hero photo<input type="file" accept="image/*" data-ch="hero-upload" class="sr"></label></div></div>' +
      '<p class="hint">Shown at the top of the homepage in this order. Add more from the gallery below with "Use as a hero photo".</p><ol class="hero-list">' + hero.map(function (p, i) {
        return '<li data-row="hero" data-axis="x" data-id="' + i + '"><span class="grip" draggable="true" data-drag="hero" data-id="' + i + '" title="Drag to reorder">' + I.grip + '</span><img src="' + esc(TB.photo(p, true)) + '" alt="Hero photo ' + (i + 1) + '" loading="lazy"><div class="hero-acts"><span class="pos">' + (i + 1) + '</span>' + movers('hero-move', String(i), i === 0, i === hero.length - 1, 'hero photo ' + (i + 1), true) + '<button type="button" class="ib" data-act="hero-rm" data-id="' + i + '" aria-label="Remove hero photo ' + (i + 1) + '">' + I.x + '</button></div></li>';
      }).join('') + '</ol></section>';
    h += '<section aria-labelledby="gal-h"><h2 class="h2" id="gal-h">Gallery photos <span class="count">' + g.length + '</span></h2><p class="hint">' + plural(g.filter(function (x) { return x.home; }).length, 'photo') + ' on the homepage. Use the arrows to rearrange, or drag the dotted handle with a mouse.</p>';
    h += g.length ? '<ul class="gal">' + g.map(function (p, i) {
      var isHero = hero.indexOf(p.img) > -1;
      return '<li data-row="gallery" data-axis="x" data-id="' + esc(p.id) + '"><div class="gal-img"><img src="' + esc(TB.photo(p.img, true)) + '" alt="' + esc(p.caption || 'Gallery photo ' + (i + 1)) + '" loading="lazy"><span class="grip" draggable="true" data-drag="gallery" data-id="' + esc(p.id) + '" title="Drag to reorder">' + I.grip + '</span></div>' +
        '<div class="gal-body"><label class="sr" for="gc-' + esc(p.id) + '">Caption for photo ' + (i + 1) + '</label><input type="text" id="gc-' + esc(p.id) + '" data-ch="g-cap" data-id="' + esc(p.id) + '" value="' + esc(p.caption || '') + '" placeholder="Add a caption" autocomplete="off">' +
        '<label class="chk"><input type="checkbox" data-ch="g-home" data-id="' + esc(p.id) + '"' + (p.home ? ' checked' : '') + '><span>Show on the homepage</span></label>' +
        '<label class="chk"><input type="checkbox" data-ch="g-hero" data-id="' + esc(p.id) + '"' + (isHero ? ' checked' : '') + '><span>Use as a hero photo</span></label>' +
        '<div class="gal-acts">' + movers('g-move', p.id, i === 0, i === g.length - 1, p.caption || 'photo ' + (i + 1), true) + btn('Remove', 'g-rm', 'small danger', ' data-id="' + esc(p.id) + '" aria-label="Remove ' + esc(p.caption || 'photo ' + (i + 1)) + '"') + '</div></div></li>';
    }).join('') + '</ul>' : '<p class="empty">No photos yet. Upload a few to start the gallery.</p>';
    h += '</section>';
    return h;
  };
  changes['g-upload'] = function (el) {
    var files = Array.prototype.slice.call(el.files || []); if (!files.length) return;
    Promise.all(files.map(function (f) { return TB.shrink(f, 900).then(function (u) { return u; }, function (e) { toast(f.name + ': ' + (e.message || 'could not be used.'), 'bad'); return null; }); })).then(function (urls) {
      urls = urls.filter(Boolean); if (!urls.length) return;
      if (edit(function (d) { urls.forEach(function (u) { d.gallery.unshift({ id: TB.uid('g'), img: u, caption: '', home: false }); }); })) toast(plural(urls.length, 'photo') + ' added to the start of the gallery. Add a caption, then publish.', 'good');
    });
    el.value = '';
  };
  changes['hero-upload'] = function (el) {
    var f = el.files && el.files[0]; if (!f) return;
    TB.shrink(f, 1400).then(function (u) { if (edit(function (d) { d.settings.heroPhotos = (d.settings.heroPhotos || []).concat([u]); })) toast('Hero photo added to the end of the list.', 'good'); }).catch(function (e) { toast(e.message || 'That photo could not be used.', 'bad'); });
    el.value = '';
  };
  changes['g-cap'] = function (el) { edit(function (d) { var p = byId(d.gallery, el.dataset.id); if (p) p.caption = el.value.trim(); }, { quiet: true }); };
  changes['g-home'] = function (el) { edit(function (d) { var p = byId(d.gallery, el.dataset.id); if (p) p.home = el.checked; }); };
  changes['g-hero'] = function (el) {
    var cur = D().settings.heroPhotos || [], p = byId(D().gallery, el.dataset.id); if (!p) return;
    if (!el.checked && cur.length <= 1 && cur.indexOf(p.img) > -1) { el.checked = true; return toast('Keep at least one hero photo. Add another before taking this one off.'); }
    edit(function (d) { var h = d.settings.heroPhotos || []; d.settings.heroPhotos = el.checked ? h.concat([p.img]) : h.filter(function (x) { return x !== p.img; }); });
  };
  actions['g-move'] = function (el) { edit(function (d) { var i = idxOf(d.gallery, el.dataset.id); move(d.gallery, i, i + (+el.dataset.dir)); }); };
  REORDER.gallery = function (id, targetId, after) { edit(function (d) { var L = d.gallery, it = byId(L, id), t = byId(L, targetId); if (!it || !t) return; L.splice(L.indexOf(it), 1); L.splice(L.indexOf(t) + (after ? 1 : 0), 0, it); }); };
  actions['g-rm'] = function (el) {
    var p = byId(D().gallery, el.dataset.id); if (!p) return;
    confirmBox({ title: 'Remove this photo from the gallery?', text: p.caption || '', yes: 'Remove photo', danger: true }).then(function (ok) { if (ok) edit(function (d) { dropId(d.gallery, p.id); }); });
  };
  actions['hero-move'] = function (el) { edit(function (d) { var i = +el.dataset.id; move(d.settings.heroPhotos, i, i + (+el.dataset.dir)); }); };
  REORDER.hero = function (id, targetId, after) { edit(function (d) { var L = d.settings.heroPhotos, x = L[+id], t = L[+targetId]; L.splice(+id, 1); L.splice(L.indexOf(t) + (after ? 1 : 0), 0, x); }); };
  actions['hero-rm'] = function (el) {
    if ((D().settings.heroPhotos || []).length <= 1) return toast('Keep at least one hero photo. Add another before removing this one.');
    edit(function (d) { d.settings.heroPhotos.splice(+el.dataset.id, 1); });
  };

  /* =====================================================================
     9. DIGITAL SIGNAGE (saved straight away)
     ===================================================================== */
  function sgForm() {
    var s = TB.signage.get(), d = D();
    var h = '<fieldset class="blk"><legend>What the screen shows</legend><div class="modes">' + Object.keys(MODES).map(function (k) {
      return '<label class="mode-o"><input type="radio" name="sg-mode" value="' + k + '" data-ch="sg-mode"' + (s.mode === k ? ' checked' : '') + '><span>' + esc(MODES[k]) + '</span></label>';
    }).join('') + '</div></fieldset>';
    h += '<fieldset class="blk"><legend>Slides in the rotation</legend><div class="checks two-col">' + Object.keys(MODES).filter(function (k) { return k !== 'rotate'; }).map(function (k) {
      return '<label class="chk"><input type="checkbox" data-ch="sg-slide" data-id="' + k + '"' + (s.slides[k] ? ' checked' : '') + '><span>' + esc(MODES[k]) + '</span></label>';
    }).join('') + '</div><div class="fi sec-f"><label for="sg-sec">Seconds on each slide</label><input type="number" id="sg-sec" min="5" max="120" step="1" inputmode="numeric" data-ch="sg-sec" value="' + esc(s.seconds) + '"></div></fieldset>';
    h += '<fieldset class="blk"><legend>Featured drinks</legend>' + drinkPicker('signage', s.featured || [], d) + '</fieldset>';
    h += '<fieldset class="blk"><legend>Promo slide</legend><div class="fi wide"><label for="sg-pt">Headline</label><input type="text" id="sg-pt" data-ch="sg-text" data-id="promoTitle" value="' + esc(s.promoTitle || '') + '" autocomplete="off"></div><div class="fi wide"><label for="sg-ps">Supporting line</label><textarea id="sg-ps" rows="2" data-ch="sg-text" data-id="promoSub">' + esc(s.promoSub || '') + '</textarea></div></fieldset>';
    h += '<fieldset class="blk"><legend>Game day</legend>' + sw('data-ch="sg-force"', s.forceGameday, 'Show the game day graphics now') + '<p class="hint">Without this, the screen switches to game day graphics by itself while Game Day Mode is on.</p></fieldset>';
    return h;
  }
  function sgPreview() {
    var f = $('#sg-frame'); if (!f) return;
    var s = TB.signage.get(), src = 'display.html?mode=' + encodeURIComponent(s.mode);
    if (f.getAttribute('data-src') !== src) { f.setAttribute('data-src', src); f.src = src; }
    $('#sg-cap').textContent = 'Previewing: ' + MODES[s.mode] + '.';
  }
  VIEWS.signage = function () {
    return head('Digital signage', 'What the TV behind the bar shows. These settings save straight away, with no publish step, and the screen follows within a moment.', '<a class="btn primary" href="display.html" target="_blank" rel="noopener">Open the display full screen<span class="sr"> (opens in a new tab)</span></a>') +
      '<div class="sg"><div class="sg-prev"><h2 class="h2">Live preview</h2><div class="tv"><iframe id="sg-frame" title="TV display preview"></iframe></div><p class="hint"><span id="sg-cap"></span> The screen shows published content, so publish menu or specials changes to see them here. ' + btn('Reload the preview', 'sg-reload', 'linkish') + '</p></div><div id="sg-form" class="sg-form">' + sgForm() + '</div></div>';
  };
  function sgSet(patch, quietly) { return safe(function () { TB.signage.set(patch); }, { quiet: quietly }); }
  changes['sg-mode'] = function (el) { if (sgSet({ mode: el.value })) toast('The screen now shows: ' + MODES[el.value].toLowerCase() + '.', 'good'); };
  changes['sg-slide'] = function (el) { var s = TB.signage.get().slides; s[el.dataset.id] = el.checked; if (!Object.keys(s).some(function (k) { return s[k]; })) { el.checked = true; return toast('Keep at least one slide in the rotation.'); } sgSet({ slides: s }, true); };
  changes['sg-sec'] = function (el) { var n = Math.max(5, Math.min(120, Math.round(+el.value) || 12)); el.value = n; sgSet({ seconds: n }, true); };
  changes['sg-text'] = function (el) { var p = {}; p[el.dataset.id] = el.value.trim(); sgSet(p, true); };
  changes['sg-force'] = function (el) { sgSet({ forceGameday: el.checked }, true); };
  actions['sg-reload'] = function () { var f = $('#sg-frame'); if (f) { f.removeAttribute('data-src'); sgPreview(); } };

  /* =====================================================================
     10. WEBSITE SETTINGS
     ===================================================================== */
  function sf(path, label, val, o) {
    o = o || {}; var id = 'st-' + path.replace(/\./g, '-');
    return '<div class="fi' + (o.wide ? ' wide' : '') + '"><label for="' + id + '">' + label + (o.opt ? ' <span class="opt">optional</span>' : '') + '</label>' +
      (o.area ? '<textarea id="' + id + '" rows="2" data-ch="set" data-path="' + path + '">' + esc(val || '') + '</textarea>' : '<input type="' + (o.type || 'text') + '" id="' + id + '" data-ch="set" data-path="' + path + '" value="' + esc(val || '') + '"' + (o.attrs || ' autocomplete="off"') + '>') + (o.hint ? '<p class="hint">' + o.hint + '</p>' : '') + '</div>';
  }
  VIEWS.settings = function () {
    var s = D().settings, sec = s.sections || {}, nt = s.notify || {};
    var h = head('Website settings', 'Contact details, the homepage headline, and which sections the homepage shows. Changes are saved to your draft as you make them.');
    h += '<fieldset class="blk"><legend>Contact</legend><div class="fgrid">' + sf('settings.street', 'Street address', s.street, { wide: true }) + sf('settings.city', 'City', s.city) + sf('settings.state', 'State', s.state) + sf('settings.zip', 'ZIP code', s.zip, { attrs: ' inputmode="numeric" autocomplete="off"' }) +
      sf('settings.phone', 'Phone', s.phone, { type: 'tel', opt: true }) + sf('settings.email', 'Email', s.email, { type: 'email', wide: true }) + '<p class="hint wide">The phone number is blank because the current website lists none. Add one and it shows wherever the site gives contact details.</p>' + '</div></fieldset>';
    h += '<fieldset class="blk"><legend>Social links</legend><div class="fgrid">' + sf('settings.instagram', 'Instagram address', s.instagram, { type: 'url', wide: true }) + sf('settings.instagramHandle', 'Instagram handle', s.instagramHandle) + sf('settings.facebook', 'Facebook address', s.facebook, { type: 'url', wide: true }) + '</div></fieldset>';
    h += '<fieldset class="blk"><legend>Homepage</legend><div class="fgrid">' + sf('settings.heroHeadline', 'Headline', s.heroHeadline, { wide: true, area: true }) + sf('settings.heroSub', 'Supporting line', s.heroSub, { wide: true, area: true }) + sf('settings.replyWindow', 'Reply promise on the private events page', s.replyWindow, { wide: true }) + '</div></fieldset>';
    h += '<fieldset class="blk"><legend>Homepage sections</legend><p class="hint">Switch a section off to hide it from the homepage. Its own page stays up.</p><div class="sw-list">' + Object.keys(SECTION_LABELS).map(function (k) { return sw('data-ch="set" data-path="settings.sections.' + k + '"', sec[k] !== false, SECTION_LABELS[k]); }).join('') + '</div></fieldset>';
    h += '<fieldset class="blk"><legend>Notification preferences</legend><p class="hint">Preferences only. This demonstration does not send emails or texts, so these switches just remember your choice.</p><div class="sw-list">' + Object.keys(NOTIFY_LABELS).map(function (k) { return sw('data-ch="set" data-path="settings.notify.' + k + '"', !!nt[k], NOTIFY_LABELS[k]); }).join('') + '</div></fieldset>';
    return h;
  };

  $('.skip').addEventListener('click', function (e) { e.preventDefault(); view.focus(); });

  /* ---------- go ---------- */
  go(false);
})();
