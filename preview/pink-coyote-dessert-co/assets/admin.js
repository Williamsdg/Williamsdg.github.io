/* Pink Coyote Dessert Co. concept: demonstration dashboard.
   Reads and writes the shared browser-local store (window.PC). Nothing here
   talks to a server: no sign-in, no email, no invoices, no payments. */
(function () {
  'use strict';
  var PC = window.PC;
  if (!PC) { return; }
  var E = PC.esc;

  /* ------------------------------------------------------------------
     tiny helpers
  ------------------------------------------------------------------ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function today() { return PC.ymd(new Date()); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } } return null; }
  function getPath(o, path) {
    var p = path.split('.'), i;
    for (i = 0; i < p.length; i++) { if (o == null) { return undefined; } o = o[p[i]]; }
    return o;
  }
  function setPath(o, path, v) {
    var p = path.split('.'), i;
    for (i = 0; i < p.length - 1; i++) { if (o[p[i]] == null) { o[p[i]] = {}; } o = o[p[i]]; }
    o[p[p.length - 1]] = v;
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function label(list, id) { return PC.stageLabel(list, id); }
  var PHOTO_LABELS = { ccc: 'Chocolate chip cookies', kit: 'Cookie decorating kit' };
  function photoLabel(name) { if (PHOTO_LABELS[name]) { return PHOTO_LABELS[name]; } var s = String(name).replace(/-/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); }
  var PHOTOS = ['triple-cone', 'waffle', 'cheers', 'cookies', 'cookie-stack', 'sandwich', 'tarra-cup', 'peach-pint', 'cake', 'ccc', 'kit', 'latte', 'dining', 'dining-tall', 'lounge', 'crock', 'cart', 'cooler'];
  var mqPhone = window.matchMedia('(max-width: 819px)');
  function isPhone() { return mqPhone.matches; }

  /* ------------------------------------------------------------------
     icons (inline SVG, decorative: every button carries its own text or label)
  ------------------------------------------------------------------ */
  var ICONS = {
    check: '<circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 10.5l2.7 2.7L14.2 7.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    half: '<circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 2a8 8 0 0 0 0 16z" fill="currentColor"/>',
    star: '<path d="M10 1.8l2.4 5.2 5.6.7-4.1 3.9 1 5.6L10 14.5 5.1 17.2l1-5.6L2 7.7l5.6-.7z" fill="currentColor"/>',
    out: '<circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.6 15.4L15.4 4.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    clock: '<circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    up: '<path d="M10 16V4.5M4.8 9.5L10 4.3l5.2 5.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    down: '<path d="M10 4v11.5M4.8 10.5l5.2 5.2 5.2-5.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    left: '<path d="M16 10H4.5M9.5 4.8L4.3 10l5.2 5.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    right: '<path d="M4 10h11.5M10.5 4.8l5.2 5.2-5.2 5.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    plus: '<path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    edit: '<path d="M3.5 16.5l.8-3.6 8.6-8.6 2.8 2.8-8.6 8.6zM11.6 5.6l2.8 2.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
    trash: '<path d="M4 6h12M8 6V4h4v2M5.5 6l.8 10h7.4l.8-10M8.5 9v4.5M11.5 9v4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    eye: '<path d="M1.8 10S5 4.5 10 4.5 18.2 10 18.2 10 15 15.5 10 15.5 1.8 10 1.8 10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="10" cy="10" r="2.6" fill="currentColor"/>',
    eyeoff: '<path d="M1.8 10S5 4.5 10 4.5 18.2 10 18.2 10 15 15.5 10 15.5 1.8 10 1.8 10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3.5 16.5l13-13" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    close: '<path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    ext: '<path d="M8 4H4v12h12v-4M11 4h5v5M16 4l-7 7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    more: '<circle cx="4" cy="10" r="1.8" fill="currentColor"/><circle cx="10" cy="10" r="1.8" fill="currentColor"/><circle cx="16" cy="10" r="1.8" fill="currentColor"/>',
    warn: '<path d="M10 2.5l8 14H2z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M10 8v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="14.3" r="1.1" fill="currentColor"/>',
    grip: '<circle cx="7" cy="5" r="1.5" fill="currentColor"/><circle cx="13" cy="5" r="1.5" fill="currentColor"/><circle cx="7" cy="10" r="1.5" fill="currentColor"/><circle cx="13" cy="10" r="1.5" fill="currentColor"/><circle cx="7" cy="15" r="1.5" fill="currentColor"/><circle cx="13" cy="15" r="1.5" fill="currentColor"/>'
  };
  function ic(name) { return '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>'; }
  var STATUS_ICON = { scooping: 'check', low: 'half', seasonal: 'star', out: 'out', soon: 'clock' };
  function statusTag(st) {
    return '<span class="tag st st--' + st + '">' + ic(STATUS_ICON[st]) + E(PC.STATUS[st].label) + '</span>';
  }
  function tub(f, ctx, status) { return PC.tubSVG(f, { k: ctx, status: status }); }

  /* ------------------------------------------------------------------
     registries
  ------------------------------------------------------------------ */
  var SECTIONS = [
    { id: 'overview', name: 'Overview', group: 'At the counter' },
    { id: 'flavors', name: 'Flavor board', group: 'At the counter' },
    { id: 'counter', name: 'Counter mode', group: 'At the counter' },
    { id: 'menu', name: 'Menu', group: 'At the counter' },
    { id: 'inquiries', name: 'Custom desserts', group: 'Orders and events' },
    { id: 'catering', name: 'Catering', group: 'Orders and events' },
    { id: 'calendar', name: 'Production calendar', group: 'Orders and events' },
    { id: 'prep', name: 'Prep board', group: 'Orders and events' },
    { id: 'promos', name: 'Promotions', group: 'Website' },
    { id: 'content', name: 'Website content', group: 'Website' },
    { id: 'reports', name: 'Reports', group: 'Website' }
  ];
  var TABS = ['overview', 'flavors', 'counter', 'inquiries'];
  var views = {};   // id -> { render: fn() -> html, enter: fn(params) }
  var acts = {};    // data-act (click) and data-change (change) handlers
  var hooks = {};   // data-input handlers
  var drafts = {};  // form name -> draft object that inputs write into
  var dirty = {};   // form name -> true once the user has typed in it
  var ui = {
    flavors: { filter: 'all', sel: {} },
    menu: { cat: 'scoops' },
    inq: { stage: 'new' },
    cat: { view: 'pipeline', stage: 'new', month: today().slice(0, 7), sel: today() },
    cal: { view: 'month', date: today(), sel: today(), off: {} },
    prep: { stage: 'ingredients' }
  };
  var cur = { id: 'overview' };
  var viewEl = $('#view');
  var layersEl = $('#layers');
  var toastsEl = $('#toasts');
  var appEl = $('#app');

  /* ------------------------------------------------------------------
     toasts (the same polite live region announces status changes)
  ------------------------------------------------------------------ */
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    toastsEl.appendChild(t);
    while (toastsEl.children.length > 3) { toastsEl.removeChild(toastsEl.firstChild); }
    setTimeout(function () { if (t.parentNode) { t.parentNode.removeChild(t); } }, 4600);
  }
  var SAVED_SITE = 'Saved. The website updated.';
  var SAVED_NOEMAIL = 'Saved. Nothing was emailed: this is a demonstration.';

  /* ------------------------------------------------------------------
     focus bookkeeping: a re-render must never strand the keyboard
  ------------------------------------------------------------------ */
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function fkey(el) {
    if (!el || !el.getAttribute) { return null; }
    var k = el.getAttribute('data-k');
    if (k) { return k; }
    var form = el.closest ? el.closest('[data-form]') : null;
    var parts = [el.getAttribute('data-act') || '', el.getAttribute('data-change') || '', el.getAttribute('data-id') || '', el.getAttribute('data-v') || '',
      el.getAttribute('data-i') || '', form ? form.getAttribute('data-form') : '', el.getAttribute('data-bind') || '',
      (el.type === 'checkbox' || el.type === 'radio') ? el.value : ''];
    if (el.type === 'submit' && el.form) { parts.push('submit:' + (el.form.getAttribute('data-submit') || '')); }
    var s = parts.join('|');
    return s.replace(/\|/g, '') ? s : null;
  }
  function captureFocus(root) {
    var a = document.activeElement;
    if (!a || a === document.body || !root.contains(a)) { return null; }
    var o = { key: fkey(a), start: null, end: null };
    try { o.start = a.selectionStart; o.end = a.selectionEnd; } catch (e) { /* not a text field */ }
    return o;
  }
  function findByKey(root, key) {
    if (!key) { return null; }
    var list = $$(FOCUSABLE, root), i;
    for (i = 0; i < list.length; i++) { if (fkey(list[i]) === key) { return list[i]; } }
    return null;
  }
  function restoreFocus(root, keep, fallback) {
    if (!keep) { return; }
    var el = findByKey(root, keep.key) || fallback;
    if (!el) { return; }
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    if (keep.start != null && el.setSelectionRange && /^(text|search|url|tel|email|password)$|^textarea$/.test(el.type || '')) {
      try { el.setSelectionRange(keep.start, keep.end); } catch (e2) { /* ignore */ }
    }
  }
  function captureScroll(root) {
    return $$('[data-scroll]', root).map(function (el) { return { k: el.getAttribute('data-scroll'), x: el.scrollLeft, y: el.scrollTop }; });
  }
  function restoreScroll(root, list) {
    list.forEach(function (o) {
      var el = $('[data-scroll="' + o.k + '"]', root);
      if (el) { el.scrollLeft = o.x; el.scrollTop = o.y; }
    });
  }
  function typingIn(root) {
    var a = document.activeElement;
    if (!a || !root.contains(a)) { return false; }
    var t = a.tagName;
    return t === 'TEXTAREA' || t === 'SELECT' || (t === 'INPUT' && !/^(checkbox|radio|button|file)$/.test(a.type));
  }

  /* ------------------------------------------------------------------
     render loop
  ------------------------------------------------------------------ */
  var pendingRender = false;
  function render() {
    var v = views[cur.id];
    if (!v) { return; }
    var keep = captureFocus(viewEl), scrolls = captureScroll(viewEl);
    viewEl.style.minHeight = viewEl.offsetHeight + 'px';
    viewEl.innerHTML = v.render();
    viewEl.style.minHeight = '';
    restoreScroll(viewEl, scrolls);
    restoreFocus(viewEl, keep, $('h1', viewEl));
    pendingRender = false;
    chrome();
  }
  function chrome() {
    var s = PC.state;
    var nInq = s.inquiries.filter(function (q) { return q.stage === 'new'; }).length;
    var nCat = s.catering.filter(function (q) { return q.stage === 'new'; }).length;
    $$('[data-nav]').forEach(function (a) {
      var id = a.getAttribute('data-nav');
      if (id === cur.id) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
      var b = $('.navcount', a);
      if (b) {
        var n = id === 'inquiries' ? nInq : (id === 'catering' ? nCat : 0);
        b.textContent = n ? String(n) : '';
        b.hidden = !n;
        var sr = $('.navcount-sr', a);
        if (sr) { sr.textContent = n ? ', ' + n + ' new' : ''; }
      }
    });
    var more = $('[data-act="more-open"]');
    if (more) {
      if (TABS.indexOf(cur.id) < 0) { more.setAttribute('aria-current', 'true'); } else { more.removeAttribute('aria-current'); }
    }
    var sec = byId(SECTIONS, cur.id);
    var tb = $('#topbar-title');
    if (tb && sec) { tb.textContent = sec.name; }
  }

  /* ------------------------------------------------------------------
     router: #section or #section?key=value
  ------------------------------------------------------------------ */
  var lastHash = null;
  function parseHash() {
    var h = location.hash.replace(/^#/, ''), q = h.indexOf('?'), id = q < 0 ? h : h.slice(0, q), params = {};
    if (q >= 0) {
      h.slice(q + 1).split('&').forEach(function (kv) {
        var p = kv.split('=');
        if (p[0]) { params[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); }
      });
    }
    return { id: id, params: params };
  }
  function route(initial) {
    var h = location.hash;
    if (h === lastHash) { return; }
    lastHash = h;
    var r = parseHash();
    if (!views[r.id]) { r = { id: 'overview', params: {} }; }
    var changed = r.id !== cur.id;
    if (changed && layers.length) { layers.forEach(function (L) { L.opener = null; L.openerKey = null; }); closeAllLayers(); }
    cur = { id: r.id };
    if (views[r.id].enter) { views[r.id].enter(r.params); }
    document.body.setAttribute('data-section', r.id);
    render();
    if (!initial) {
      if (changed) { window.scrollTo(0, 0); }
      var h1 = $('h1', viewEl);
      if (h1 && !layers.length) { try { h1.focus({ preventScroll: true }); } catch (e) { h1.focus(); } }
    }
    if (r.params.open) { openRecord(r.params.open); }
  }
  function go(hash) {
    if (location.hash !== '#' + hash) { location.hash = hash; }
    route();
  }
  function openRecord(id) {
    if (/^q/.test(id) && byId(PC.state.inquiries, id)) { openInquiry(id); }
    else if (/^c/.test(id) && byId(PC.state.catering, id)) { openCatering(id); }
  }
  function secHead(title, sub, actions) {
    return '<header class="sec-head"><div class="sec-head__t"><h1 tabindex="-1">' + E(title) + '</h1>' + (sub ? '<p class="sec-head__sub">' + sub + '</p>' : '') + '</div>' +
      (actions ? '<div class="sec-head__a">' + actions + '</div>' : '') + '</header>';
  }

  /* ------------------------------------------------------------------
     layers: drawers, dialogs, sheets. One stack, focus trapped in the top one.
  ------------------------------------------------------------------ */
  var layers = [], layerSeq = 0;
  function topLayer() { return layers[layers.length - 1] || null; }
  function setInert() {
    var on = layers.length > 0;
    if (on) { appEl.setAttribute('inert', ''); appEl.setAttribute('aria-hidden', 'true'); }
    else { appEl.removeAttribute('inert'); appEl.removeAttribute('aria-hidden'); }
    layers.forEach(function (L, i) {
      if (i < layers.length - 1) { L.el.setAttribute('inert', ''); } else { L.el.removeAttribute('inert'); }
    });
    document.documentElement.classList.toggle('has-layer', on);
  }
  /* opts: kind 'drawer' | 'dialog' | 'sheet', title (string or fn), form (draft name), body: fn, foot: fn,
     sync: fn(L, remote) called when the store changes, onClose, alert (true for confirm dialogs), size */
  function openLayer(opts) {
    var opener = document.activeElement;
    var L = { opts: opts, opener: opener, openerKey: fkey(opener), seq: ++layerSeq };
    var el = document.createElement('div');
    el.className = 'layer layer--' + (opts.kind || 'dialog') + (opts.size ? ' layer--' + opts.size : '');
    var tid = 'layer-title-' + L.seq;
    el.innerHTML = '<div class="layer__scrim" data-act="layer-close"></div>' +
      '<div class="layer__box" role="' + (opts.alert ? 'alertdialog' : 'dialog') + '" aria-modal="true" aria-labelledby="' + tid + '" tabindex="-1">' +
      '<header class="layer__head"><h2 id="' + tid + '"></h2><button type="button" class="iconbtn" data-act="layer-close" aria-label="Close">' + ic('close') + '</button></header>' +
      '<div class="layer__body"' + (opts.form ? ' data-form="' + E(opts.form) + '"' : '') + '></div>' +
      '<footer class="layer__foot"' + (opts.form ? ' data-form="' + E(opts.form) + '"' : '') + '></footer></div>';
    L.el = el; L.box = $('.layer__box', el); L.bodyEl = $('.layer__body', el); L.footEl = $('.layer__foot', el); L.titleEl = $('h2', el);
    L.render = function () {
      var keep = captureFocus(L.box), sy = L.bodyEl.scrollTop;
      L.titleEl.textContent = typeof opts.title === 'function' ? opts.title() : opts.title;
      L.bodyEl.innerHTML = opts.body ? opts.body() : '';
      var f = opts.foot ? opts.foot() : '';
      L.footEl.innerHTML = f; L.footEl.hidden = !f;
      L.bodyEl.scrollTop = sy;
      restoreFocus(L.box, keep, L.box);
    };
    layersEl.appendChild(el);
    layers.push(L);
    L.render();
    setInert();
    var first = $('[data-autofocus]', L.box) || (opts.alert ? $('.layer__foot button', L.box) : null) || L.box;
    try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
    return L;
  }
  function closeLayer(L) {
    L = L || topLayer();
    if (!L) { return; }
    var i = layers.indexOf(L);
    if (i < 0) { return; }
    layers.splice(i, 1);
    if (L.el.parentNode) { L.el.parentNode.removeChild(L.el); }
    setInert();
    if (L.opts.form) { delete dirty[L.opts.form]; }
    if (L.opts.onClose) { L.opts.onClose(); }
    var scope = topLayer() ? topLayer().box : appEl;
    var target = (L.opener && document.contains(L.opener) && !L.opener.disabled) ? L.opener : findByKey(scope, L.openerKey);
    if (!target) { target = topLayer() ? topLayer().box : ($('h1', viewEl) || viewEl); }
    try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
  }
  function closeAllLayers() { while (layers.length) { closeLayer(); } }
  function layerOf(name) { for (var i = 0; i < layers.length; i++) { if (layers[i].opts.form === name) { return layers[i]; } } return null; }
  acts['layer-close'] = function () { closeLayer(); };

  function confirmDialog(o, onYes) {
    openLayer({
      kind: 'dialog', size: 'small', alert: true, title: o.title,
      body: function () { return '<p class="confirm-text">' + E(o.text) + '</p>'; },
      foot: function () {
        return '<button type="button" class="btn" data-act="layer-close">' + E(o.no || 'Cancel') + '</button>' +
          '<button type="button" class="btn ' + (o.danger ? 'btn--danger' : 'btn--primary') + '" data-act="confirm-yes">' + E(o.yes) + '</button>';
      }
    }).onYes = onYes;
  }
  acts['confirm-yes'] = function () {
    var L = topLayer(), fn = L && L.onYes;
    closeLayer(L);
    if (fn) { fn(); }
  };

  document.addEventListener('keydown', function (ev) {
    var L = topLayer();
    if (!L) { return; }
    if (ev.key === 'Escape' || ev.key === 'Esc') { ev.preventDefault(); closeLayer(L); return; }
    if (ev.key !== 'Tab') { return; }
    /* Tab is handled by hand inside a layer, so every control is reachable in every browser
       (Safari skips buttons by default) and focus can never land on the page behind. */
    var list = $$(FOCUSABLE, L.box).filter(function (el) {
      if (el.offsetParent === null) { return false; }
      if (el.type === 'radio' && el.name) {
        var group = $$('input[type="radio"]', L.box).filter(function (r) { return r.name === el.name; });
        var on = group.filter(function (r) { return r.checked; })[0];
        return el === (on || group[0]);
      }
      return true;
    });
    ev.preventDefault();
    if (!list.length) { L.box.focus(); return; }
    var i = list.indexOf(document.activeElement);
    var n = ev.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : (i === list.length - 1 ? 0 : i + 1);
    list[n].focus();
  });

  /* ------------------------------------------------------------------
     event delegation
  ------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!el) { return; }
    if (el.getAttribute('aria-disabled') === 'true') { ev.preventDefault(); return; }
    var fn = acts[el.getAttribute('data-act')];
    if (!fn) { return; }
    if (el.tagName !== 'A' || el.getAttribute('href') === '#') { ev.preventDefault(); }
    fn(el, ev);
  });
  function formOf(el) { var f = el.closest('[data-form]'); return f ? f.getAttribute('data-form') : null; }
  function bind(ev) {
    var el = ev.target;
    if (!el.getAttribute || !document.contains(el)) { return; }
    var b = el.getAttribute('data-bind'), name = formOf(el);
    if (b && name && drafts[name]) {
      var d = drafts[name];
      if (el.type === 'checkbox' && el.hasAttribute('data-arr')) {
        var arr = getPath(d, b) || [], at = arr.indexOf(el.value);
        if (el.checked && at < 0) { arr.push(el.value); }
        if (!el.checked && at >= 0) { arr.splice(at, 1); }
        setPath(d, b, arr);
      } else if (el.type === 'checkbox') { setPath(d, b, el.checked); }
      else if (el.type === 'radio') { if (el.checked) { setPath(d, b, el.value); } }
      else { setPath(d, b, el.value); }
      dirty[name] = true;
      $$('[data-form="' + name + '"]').forEach(function (f) { f.setAttribute('data-dirty', ''); });
    }
    if (ev.type === 'input') {
      var hk = el.getAttribute('data-input');
      if (hk && hooks[hk]) { hooks[hk](el, ev); }
    } else {
      var c = el.getAttribute('data-change');
      if (c && acts[c] && document.contains(el)) { acts[c](el, ev); }
    }
  }
  document.addEventListener('input', bind);
  document.addEventListener('change', bind);
  document.addEventListener('submit', function (ev) {
    var f = ev.target;
    ev.preventDefault();
    var a = f.getAttribute('data-submit');
    if (a && acts[a]) { acts[a](f, ev); }
  });
  document.addEventListener('focusout', function () {
    if (!pendingRender) { return; }
    setTimeout(function () { if (pendingRender && !typingIn(viewEl)) { render(); } }, 0);
  });

  /* ------------------------------------------------------------------
     form field builders. Every input sits inside its own <label>, so no ids are needed.
  ------------------------------------------------------------------ */
  function attrs(o) {
    var s = '', k;
    for (k in o) { if (o[k] != null && o[k] !== false) { s += ' ' + k + (o[k] === true ? '' : '="' + E(o[k]) + '"'); } }
    return s;
  }
  function Fields(d) {
    function val(path) { var v = getPath(d, path); return v == null ? '' : v; }
    return {
      text: function (path, lab, o) {
        o = o || {};
        return '<label class="fld' + (o.cls ? ' ' + o.cls : '') + '"><span class="fld__l">' + E(lab) + (o.req ? ' <span class="req">(required)</span>' : '') + '</span>' +
          '<input type="' + (o.type || 'text') + '" data-bind="' + path + '" value="' + E(val(path)) + '"' +
          attrs({ placeholder: o.ph, required: o.req, 'data-autofocus': o.auto, 'data-input': o.input, 'data-change': o.change, min: o.min, max: o.max, step: o.step, inputmode: o.inputmode, autocomplete: 'off', 'data-err': o.err }) + '>' +
          (o.hint ? '<span class="hint">' + E(o.hint) + '</span>' : '') + '</label>';
      },
      area: function (path, lab, o) {
        o = o || {};
        return '<label class="fld' + (o.cls ? ' ' + o.cls : '') + '"><span class="fld__l">' + E(lab) + '</span>' +
          '<textarea data-bind="' + path + '" rows="' + (o.rows || 3) + '"' + attrs({ placeholder: o.ph, 'data-autofocus': o.auto }) + '>' + E(val(path)) + '</textarea>' +
          (o.hint ? '<span class="hint">' + E(o.hint) + '</span>' : '') + '</label>';
      },
      sel: function (path, lab, options, o) {
        o = o || {};
        var v = String(val(path));
        return '<label class="fld' + (o.cls ? ' ' + o.cls : '') + '"><span class="fld__l">' + E(lab) + '</span><span class="selwrap">' +
          '<select data-bind="' + path + '"' + attrs({ 'data-change': o.change }) + '>' +
          options.map(function (op) { return '<option value="' + E(op[0]) + '"' + (String(op[0]) === v ? ' selected' : '') + '>' + E(op[1]) + '</option>'; }).join('') +
          '</select></span>' + (o.hint ? '<span class="hint">' + E(o.hint) + '</span>' : '') + '</label>';
      },
      chk: function (path, lab, o) {
        o = o || {};
        return '<label class="chk"><input type="checkbox" data-bind="' + path + '"' + (val(path) ? ' checked' : '') + attrs({ 'data-change': o.change }) + '><span>' + E(lab) + '</span></label>';
      },
      arr: function (path, value, lab) {
        var a = getPath(d, path) || [];
        return '<label class="chk"><input type="checkbox" data-arr data-bind="' + path + '" value="' + E(value) + '"' + (a.indexOf(value) >= 0 ? ' checked' : '') + '><span>' + E(lab) + '</span></label>';
      },
      radio: function (path, value, lab) {
        return '<label class="chk chk--radio"><input type="radio" name="' + E(path) + '" data-bind="' + path + '" value="' + E(value) + '"' + (String(val(path)) === String(value) ? ' checked' : '') + '><span>' + E(lab) + '</span></label>';
      }
    };
  }
  function pairs(obj) { return Object.keys(obj).map(function (k) { return [k, typeof obj[k] === 'string' ? obj[k] : (obj[k].label || obj[k].name)]; }); }
  function errBox(name) { return '<p class="form-err" data-err-for="' + name + '" role="alert" hidden></p>'; }
  function showErr(L, name, msg, focusBind) {
    var root = L ? L.box : viewEl;
    var p = $('[data-err-for="' + name + '"]', root);
    if (p) { p.textContent = msg; p.hidden = false; }
    var f = focusBind ? $('[data-bind="' + focusBind + '"]', root) : null;
    if (f) { f.setAttribute('aria-invalid', 'true'); f.focus(); }
    toast(msg);
  }
  var DIETARY_NOTE = 'Only tick what Pink Coyote has verified. The website never guesses dietary or allergen information from a flavor name.';
  function dietaryFields(F) {
    return '<fieldset class="fset"><legend>Dietary labels</legend><div class="chkrow">' +
      Object.keys(PC.DIETARY).map(function (k) { return F.arr('dietary', k, PC.DIETARY[k]); }).join('') +
      '</div><p class="note note--warn">' + ic('warn') + '<span>' + DIETARY_NOTE + '</span></p></fieldset>';
  }

  /* photo upload: downscale in the browser, keep a small JPEG data URL */
  function readPhoto(file, cb) {
    if (!file || !/^image\//.test(file.type)) { toast('That file is not an image.'); return; }
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var max = 480, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.82));
      };
      im.onerror = function () { toast('That image could not be read.'); };
      im.src = r.result;
    };
    r.onerror = function () { toast('That image could not be read.'); };
    r.readAsDataURL(file);
  }
  acts['photo-file'] = function (el) {
    var name = formOf(el), d = drafts[name], file = el.files && el.files[0];
    readPhoto(file, function (data) {
      if (drafts[name] !== d) { return; }
      d.photo = data; dirty[name] = true;
      var L = layerOf(name); if (L) { L.render(); }
      toast('Photo added. It is stored in this browser only.');
    });
  };
  acts['photo-remove'] = function (el) {
    var name = formOf(el); drafts[name].photo = ''; dirty[name] = true;
    var L = layerOf(name); if (L) { L.render(); }
  };
  acts['photo-pick'] = function (el) {
    var name = formOf(el), path = el.getAttribute('data-path') || 'photo';
    setPath(drafts[name], path, el.getAttribute('data-v')); dirty[name] = true;
    var L = layerOf(name); if (L) { L.render(); } else { render(); }
  };
  function photoField(d, withLibrary) {
    var has = !!d.photo;
    var s = '<fieldset class="fset"><legend>Photo</legend><div class="photo-edit">';
    s += has ? '<img class="photo-edit__img" src="' + E(PC.img(d.photo, true)) + '" alt="Current photo">' : '<div class="photo-edit__none">No photo</div>';
    s += '<div class="photo-edit__btns"><label class="btn filebtn"><input type="file" accept="image/*" data-change="photo-file" class="sr">' + (has ? 'Replace photo' : 'Upload a photo') + '</label>';
    if (has) { s += '<button type="button" class="btn" data-act="photo-remove">Remove photo</button>'; }
    s += '<span class="hint">Uploads are shrunk to 480 pixels and saved only in this browser.</span></div></div>';
    if (withLibrary) { s += '<p class="fld__l">Or pick one of the shop\'s photos</p>' + photoGrid(d.photo, 'photo'); }
    return s + '</fieldset>';
  }
  function photoGrid(current, path) {
    return '<div class="photogrid">' + PHOTOS.map(function (n) {
      return '<button type="button" class="photogrid__b" data-act="photo-pick" data-path="' + path + '" data-v="' + n + '" aria-pressed="' + (current === n) + '">' +
        '<img src="' + PC.img(n, true) + '" alt="' + E(photoLabel(n)) + '" loading="lazy"><span>' + E(photoLabel(n)) + '</span></button>';
    }).join('') + '</div>';
  }

  /* ------------------------------------------------------------------
     chrome actions: reset, more sheet, navigation helpers
  ------------------------------------------------------------------ */
  acts['reset-demo'] = function () {
    confirmDialog({ title: 'Reset the demo data?', text: 'Every change made in this browser is replaced with the original sample records. The public pages and the in-store screen reset too.', yes: 'Reset demo data', danger: true }, function () {
      drafts = {}; dirty = {}; ui.flavors.sel = {};
      PC.reset();
      toast('Demo data reset to the original sample records.');
    });
  };
  acts['more-open'] = function () {
    openLayer({
      kind: 'sheet', title: 'All sections',
      body: function () {
        var g = '', out = '<nav class="morelist" aria-label="All sections">';
        SECTIONS.forEach(function (s) {
          if (s.group !== g) { out += (g ? '</ul>' : '') + '<p class="morelist__g">' + E(s.group) + '</p><ul>'; g = s.group; }
          out += '<li><a href="#' + s.id + '" data-act="more-go"' + (s.id === cur.id ? ' aria-current="page"' : '') + '>' + E(s.name) + '</a></li>';
        });
        return out + '</ul></nav>';
      }
    });
  };
  acts['more-go'] = function (el) {
    var L = topLayer(); L.opener = null; L.openerKey = null;
    closeLayer(L);
    go(el.getAttribute('href').slice(1));
  };
  acts['skip'] = function () { var h = $('h1', viewEl); if (h) { h.focus(); } };
  /* phones: the demonstration strip is one line until "About this demo" is tapped */
  acts['strip-toggle'] = function (el) {
    var strip = el.closest('.strip'), open = !strip.classList.contains('is-open');
    strip.classList.toggle('is-open', open);
    el.setAttribute('aria-expanded', String(open));
  };
  acts['go'] = function (el) { go(el.getAttribute('data-v')); };
  acts['layer-rerender'] = function () { var L = topLayer(); if (L) { L.render(); } };
  acts['rerender'] = function () { render(); };
  acts['jump'] = function (el) {
    var t = $('[data-block="' + el.getAttribute('data-v') + '"]', viewEl);
    if (!t) { return; }
    t.scrollIntoView({ block: 'start' });
    var h = $('h2', t);
    if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
  };

  /* ------------------------------------------------------------------
     flavors: shared actions
  ------------------------------------------------------------------ */
  function tubDeco(f, ctx, status) { return tub(f, ctx, status).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"'); }
  function setStatus(id, st) {
    var f = PC.flavor(id);
    if (!f) { return; }
    if (f.status === st) { toast(f.name + ' is already ' + PC.STATUS[st].label + '.'); return; }
    PC.setFlavorStatus(id, st);
    toast(f.name + ' marked ' + PC.STATUS[st].label + '. The public board updated.');
  }
  acts['fl-status'] = function (el) { setStatus(el.getAttribute('data-id'), el.getAttribute('data-v')); };
  acts['fl-quick-set'] = function (el) { var L = topLayer(); setStatus(el.getAttribute('data-id'), el.getAttribute('data-v')); closeLayer(L); };
  acts['fl-quick'] = function (el) {
    var id = el.getAttribute('data-id');
    openLayer({
      kind: 'dialog', size: 'small', title: function () { var f = PC.flavor(id); return f ? f.name : 'Flavor'; },
      body: function () {
        var f = PC.flavor(id);
        if (!f) { return '<p>This flavor was removed.</p>'; }
        return '<div class="quickset"><div class="quickset__tub">' + tubDeco(f, 'qk') + '</div><p class="meta">Now: ' + E(PC.STATUS[f.status].label) + '. Choose a status and the public board changes right away.</p>' +
          '<div class="quickset__btns" role="group" aria-label="Status for ' + E(f.name) + '">' + PC.STATUS_ORDER.map(function (st) {
            return '<button type="button" class="seg__b seg__b--wide st st--' + st + '" data-act="fl-quick-set" data-id="' + E(id) + '" data-v="' + st + '" aria-pressed="' + (f.status === st) + '">' + ic(STATUS_ICON[st]) + '<span>' + E(PC.STATUS[st].label) + '</span></button>';
          }).join('') + '</div></div>';
      },
      foot: function () { return '<button type="button" class="btn" data-act="fl-edit" data-id="' + E(id) + '" data-k="quick-edit">Edit flavor details</button>'; }
    });
  };
  var CHOOSER = {
    out: ['Which flavors sold out?', 'Tap each flavor that is gone. The public board and the in-store screen change right away.'],
    low: ['Which flavors are running low?', 'Tap each flavor that is nearly gone.'],
    scooping: ['Which flavors are back in the case?', 'Tap each flavor that is scooping again.']
  };
  function openChooser(st) {
    openLayer({
      kind: 'dialog', title: CHOOSER[st][0],
      sync: function (L) { L.render(); },
      body: function () {
        return '<p class="meta">' + CHOOSER[st][1] + '</p><ul class="chooser">' + PC.flavors().map(function (f) {
          return '<li><button type="button" class="chooser__b st st--' + st + '" data-act="fl-status" data-id="' + E(f.id) + '" data-v="' + st + '" aria-pressed="' + (f.status === st) + '">' +
            '<span class="chooser__tub">' + tubDeco(f, 'ch') + '</span><span class="chooser__n">' + E(f.name) + '</span><span class="chooser__s">' + ic(STATUS_ICON[f.status]) + E(PC.STATUS[f.status].label) + '</span></button></li>';
        }).join('') + '</ul>';
      },
      foot: function () { return '<button type="button" class="btn btn--primary" data-act="layer-close">Done</button>'; }
    });
  }
  acts['fl-choose'] = function (el) { openChooser(el.getAttribute('data-v')); };

  function hex(v, fallback) { return /^#[0-9a-fA-F]{6}$/.test(v || '') ? v : fallback; }
  function slug(s) { return String(s).toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
  function previewFlavor(d) {
    return { id: d.id || slug(d.name) || 'new', name: d.name || 'New flavor', status: d.status, colors: { base: d._base, swirl: d._swirl, chunk: d._chunkOn ? d._chunk : '' } };
  }
  function openFlavorEdit(id) {
    var f = id ? PC.flavor(id) : null;
    var d = f ? clone(f) : { id: '', name: '', desc: '', category: 'classic', status: 'scooping', featured: false, seasonal: false, hidden: false, colors: {}, dietary: [], ingredients: '', photo: '', availableOn: '', source: '' };
    d.colors = d.colors || {}; d.dietary = d.dietary || [];
    d._base = hex(d.colors.base, '#F2E4CB'); d._swirl = hex(d.colors.swirl, '#DCC8A2'); d._chunkOn = !!d.colors.chunk; d._chunk = hex(d.colors.chunk, '#6E4429');
    drafts.flavor = d; delete dirty.flavor;
    openLayer({
      kind: 'drawer', form: 'flavor', title: f ? 'Edit ' + f.name : 'Add a flavor',
      body: function () {
        var F = Fields(d), s = '';
        s += '<div class="flprev"><div class="tubprev">' + tub(previewFlavor(d), 'ed') + '</div><div><p class="flprev__t">Live preview</p><p class="meta">This is how the tub is drawn on the public flavor board and the in-store screen.</p></div></div>';
        s += errBox('flavor');
        s += F.text('name', 'Flavor name', { req: true, auto: !f, input: 'fl-prev' });
        s += F.area('desc', 'Description', { rows: 2 });
        s += '<div class="grid2">' + F.sel('category', 'Category', pairs(PC.FLAVOR_CATS)) + F.sel('status', 'Status', PC.STATUS_ORDER.map(function (k) { return [k, PC.STATUS[k].label]; }), { change: 'layer-rerender' }) + '</div>';
        if (d.status === 'soon') { s += F.text('availableOn', 'Coming on', { type: 'date', hint: 'Shown on the public board as the launch date. Leave empty if it is not decided.' }); }
        s += '<fieldset class="fset"><legend>Flags</legend><div class="chkrow">' + F.chk('featured', 'Featured') + F.chk('seasonal', 'Seasonal') + F.chk('hidden', 'Hidden from the website') + '</div></fieldset>';
        s += '<fieldset class="fset"><legend>Scoop colours</legend><div class="colors">' +
          '<label class="fld fld--color"><span class="fld__l">Base</span><input type="color" data-bind="_base" data-input="fl-prev" value="' + E(d._base) + '"></label>' +
          '<label class="fld fld--color"><span class="fld__l">Swirl</span><input type="color" data-bind="_swirl" data-input="fl-prev" value="' + E(d._swirl) + '"></label>' +
          '<label class="fld fld--color"><span class="fld__l">Chunk</span><input type="color" data-bind="_chunk" data-input="fl-prev" value="' + E(d._chunk) + '"></label>' +
          '</div>' + F.chk('_chunkOn', 'This flavor has chunks or mix-ins', { change: 'fl-prev-c' }) + '</fieldset>';
        s += F.area('ingredients', 'Ingredients (optional)', { rows: 2, hint: 'Only shown on the website when filled in.' });
        s += dietaryFields(F);
        s += photoField(d, false);
        s += '<p class="readonly"><span class="fld__l">Name verified from</span><span>' + (d.source ? E(d.source) : 'Not recorded yet') + '</span></p>';
        return s;
      },
      foot: function () {
        return (f ? '<button type="button" class="btn btn--danger btn--left" data-act="fl-delete" data-id="' + E(f.id) + '" data-k="fl-del-dialog">Delete</button>' : '') +
          '<button type="button" class="btn" data-act="layer-close">Cancel</button><button type="button" class="btn btn--primary" data-act="fl-save">Save flavor</button>';
      }
    });
  }
  hooks['fl-prev'] = function () { var p = $('.tubprev'); if (p && drafts.flavor) { p.innerHTML = tub(previewFlavor(drafts.flavor), 'ed'); } };
  acts['fl-prev-c'] = function () { hooks['fl-prev'](); };
  acts['fl-add'] = function () { openFlavorEdit(null); };
  acts['fl-edit'] = function (el) {
    var id = el.getAttribute('data-id');
    if (el.getAttribute('data-k') === 'quick-edit') { var L = topLayer(); closeLayer(L); }
    openFlavorEdit(id);
  };
  acts['fl-save'] = function () {
    var d = drafts.flavor, L = layerOf('flavor'), name = (d.name || '').trim();
    if (!name) { showErr(L, 'flavor', 'Give the flavor a name before saving.', 'name'); return; }
    var existing = d.id ? PC.flavor(d.id) : null, statusChanged = existing && existing.status !== d.status;
    PC.update(function (s) {
      var f = existing;
      if (!f) {
        var id = slug(name) || PC.uid('f');
        if (PC.flavor(id)) { id = id + '-' + PC.uid('').slice(0, 4); }
        f = { id: id, order: s.flavors.reduce(function (m, x) { return Math.max(m, x.order); }, -1) + 1, source: 'Added in the dashboard. Confirm the name with Pink Coyote' };
        s.flavors.push(f);
      }
      f.name = name; f.desc = (d.desc || '').trim(); f.category = d.category; f.status = d.status;
      f.featured = !!d.featured; f.seasonal = !!d.seasonal; f.hidden = !!d.hidden;
      f.colors = { base: d._base, swirl: d._swirl, chunk: d._chunkOn ? d._chunk : '' };
      f.dietary = (d.dietary || []).slice(); f.ingredients = (d.ingredients || '').trim(); f.photo = d.photo || '';
      f.availableOn = d.status === 'soon' ? (d.availableOn || '') : '';
      f.updatedAt = PC.now(); PC.touchFlavors(s);
    }, existing ? (statusChanged ? name + ' edited and marked ' + PC.STATUS[d.status].label : 'Flavor edited: ' + name) : 'Flavor added: ' + name + ' (' + PC.STATUS[d.status].label + ')', 'flavor');
    closeLayer(L);
    toast(existing ? 'Flavor saved. The public board updated.' : name + ' added to the board.');
  };
  acts['fl-delete'] = function (el) {
    var id = el.getAttribute('data-id'), f = PC.flavor(id);
    if (!f) { return; }
    confirmDialog({ title: 'Delete ' + f.name + '?', text: 'It comes off the public flavor board and the in-store screen. To take it off for now and keep it for later, hide it.', yes: 'Delete flavor', danger: true }, function () {
      var L = layerOf('flavor');
      if (L) { closeLayer(L); }
      delete ui.flavors.sel[id];
      PC.update(function (s) { s.flavors = s.flavors.filter(function (x) { return x.id !== id; }); PC.touchFlavors(s); }, 'Flavor deleted: ' + f.name, 'flavor');
      toast(f.name + ' deleted.');
    });
  };
  acts['fl-hide'] = function (el) {
    var f = PC.flavor(el.getAttribute('data-id'));
    if (!f) { return; }
    var hide = !f.hidden;
    PC.update(function (s) { f.hidden = hide; f.updatedAt = PC.now(); PC.touchFlavors(s); }, f.name + (hide ? ' hidden from the website' : ' shown on the website again'), 'flavor');
    toast(f.name + (hide ? ' is hidden from the website.' : ' is showing on the website.'));
  };
  acts['fl-feature'] = function (el) {
    var f = PC.flavor(el.getAttribute('data-id'));
    if (!f) { return; }
    var on = !f.featured;
    PC.update(function (s) { f.featured = on; f.updatedAt = PC.now(); PC.touchFlavors(s); }, f.name + (on ? ' featured' : ' no longer featured'), 'flavor');
    toast(f.name + (on ? ' is featured.' : ' is no longer featured.'));
  };
  function flavorList() {
    var f = ui.flavors.filter;
    return PC.flavors(true).filter(function (x) {
      if (f === 'all') { return true; }
      if (f === 'hidden') { return x.hidden; }
      if (f === 'available') { return !x.hidden && PC.STATUS[x.status].available; }
      return !x.hidden && x.status === f;
    });
  }
  acts['fl-move'] = function (el) {
    var id = el.getAttribute('data-id'), dir = el.getAttribute('data-v') === 'up' ? -1 : 1;
    var list = flavorList(), i = list.map(function (x) { return x.id; }).indexOf(id), j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) { return; }
    var a = list[i], b = list[j];
    PC.update(function (s) {
      PC.flavors(true).forEach(function (x, n) { x.order = n; });
      var t = a.order; a.order = b.order; b.order = t;
      a.updatedAt = PC.now(); PC.touchFlavors(s);
    }, 'Flavor board reordered', 'flavor');
    toast(a.name + ' moved ' + (dir < 0 ? 'up' : 'down') + ', now ' + (j + 1) + ' of ' + list.length + '.');
  };
  acts['fl-filter'] = function (el) {
    var f = el.getAttribute('data-v');
    ui.flavors.filter = f;
    try { history.replaceState(null, '', '#flavors' + (f === 'all' ? '' : '?status=' + f)); lastHash = location.hash; } catch (e) { /* ignore */ }
    render();
  };
  acts['fl-sel'] = function (el) { var id = el.getAttribute('data-id'); if (el.checked) { ui.flavors.sel[id] = true; } else { delete ui.flavors.sel[id]; } render(); };
  acts['fl-sel-all'] = function (el) { flavorList().forEach(function (f) { if (el.checked) { ui.flavors.sel[f.id] = true; } else { delete ui.flavors.sel[f.id]; } }); render(); };
  acts['fl-sel-clear'] = function () { ui.flavors.sel = {}; render(); };
  function selectedFlavors() { return PC.flavors(true).filter(function (f) { return ui.flavors.sel[f.id]; }); }
  function bulk(fn, text, done) {
    var list = selectedFlavors();
    if (!list.length) { return; }
    PC.update(function (s) { list.forEach(function (f) { fn(f); f.updatedAt = PC.now(); }); PC.touchFlavors(s); }, plural(list.length, 'flavor') + ' ' + text, 'flavor');
    toast(plural(list.length, 'flavor') + ' ' + done);
  }
  acts['fl-bulk-status'] = function (el) {
    var st = el.value;
    if (!PC.STATUS[st]) { return; }
    bulk(function (f) { f.status = st; }, 'marked ' + PC.STATUS[st].label, 'set to ' + PC.STATUS[st].label + '.');
  };
  acts['fl-bulk'] = function (el) {
    var v = el.getAttribute('data-v');
    if (v === 'hide') { bulk(function (f) { f.hidden = true; }, 'hidden from the website', 'hidden from the website.'); }
    if (v === 'show') { bulk(function (f) { f.hidden = false; }, 'shown on the website', 'showing on the website.'); }
    if (v === 'feature') { bulk(function (f) { f.featured = true; }, 'featured', 'featured.'); }
  };

  /* ------------------------------------------------------------------
     1. Overview
  ------------------------------------------------------------------ */
  var KIND_LABEL = { flavor: 'Flavors', inquiry: 'Custom desserts', catering: 'Catering', promo: 'Promotions', menu: 'Menu', hours: 'Hours', content: 'Website', calendar: 'Calendar', prep: 'Prep', site: 'Website' };
  function dayWord(ymd) { var t = today(); return ymd === t ? 'Today' : (ymd === PC.dayAdd(1) ? 'Tomorrow' : PC.fmtDate(ymd)); }
  views.overview = {
    render: function () {
      var s = PC.state, c = PC.counts(), t = today(), wk = PC.dayAdd(7);
      var fl = PC.flavors();
      var newInq = s.inquiries.filter(function (q) { return q.stage === 'new'; });
      var cats = s.catering.filter(function (q) { return q.eventDate >= t && q.stage !== 'completed' && q.stage !== 'declined'; }).sort(function (a, b) { return a.eventDate < b.eventDate ? -1 : 1; });
      var pickups = s.events.filter(function (e) { return e.type === 'pickup' && e.date >= t && e.date <= wk; }).sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; });
      var promos = s.promos.filter(function (p) { return PC.promoState(p) !== 'expired'; }).sort(function (a, b) { return a.start < b.start ? -1 : 1; });
      var h = secHead('Overview', E(PC.fmtDate(t, { year: true })) + '. ' + E(PC.openState().text) + '.');

      h += '<section class="today panel">';
      h += '<div class="today__head"><div><h2>Today at the counter</h2><p class="meta">Public board last updated ' + E(PC.stamp(s.flavorsUpdatedAt)) + '. Tap a tub to change its status.</p></div>' +
        '<a class="btn btn--sm" href="flavors.html" target="_blank" rel="noopener">Open flavor board' + ic('ext') + '<span class="sr"> (opens in a new tab)</span></a></div>';
      h += '<ul class="tubrow">' + fl.map(function (f) {
        return '<li><button type="button" class="tubbtn" data-act="fl-quick" data-id="' + E(f.id) + '">' + tubDeco(f, 'ov') + '<span class="tubbtn__n">' + E(f.name) + '</span>' +
          '<span class="tubbtn__s st st--' + f.status + '">' + ic(STATUS_ICON[f.status]) + E(PC.STATUS[f.status].short) + '</span></button></li>';
      }).join('') + '</ul>';
      h += '<div class="today__nums">' +
        '<a class="bignum st st--scooping" href="#flavors?status=available"><span class="bignum__n">' + c.available + '</span><span class="bignum__l">' + ic('check') + 'available today</span></a>' +
        '<a class="bignum st st--low" href="#flavors?status=low"><span class="bignum__n">' + c.low + '</span><span class="bignum__l">' + ic('half') + 'running low</span></a>' +
        '<a class="bignum st st--out" href="#flavors?status=out"><span class="bignum__n">' + c.out + '</span><span class="bignum__l">' + ic('out') + 'sold out</span></a>' +
        '</div></section>';

      h += '<section class="quick" aria-label="Quick actions"><h2 class="quick__t">Quick actions</h2><div class="quick__btns">' +
        '<button type="button" class="btn btn--primary" data-act="fl-choose" data-v="out">Mark a flavor sold out</button>' +
        '<button type="button" class="btn" data-act="fl-add">Add a flavor</button>' +
        '<button type="button" class="btn" data-act="promo-add" data-v="hours">Post an announcement</button>' +
        '<button type="button" class="btn" data-act="hours-open">Update hours</button>' +
        '<button type="button" class="btn" data-act="task-add">New prep task</button></div></section>';

      h += '<div class="ovgrid"><div class="ovgrid__main">';

      h += '<section class="panel"><header class="panel__head"><h2><span class="count">' + newInq.length + '</span> new custom dessert ' + (newInq.length === 1 ? 'inquiry' : 'inquiries') + '</h2><a class="link" href="#inquiries">Open the pipeline</a></header>';
      h += newInq.length ? '<ul class="rows">' + newInq.map(function (q) {
        return '<li><button type="button" class="rowbtn" data-act="inq-open" data-id="' + E(q.id) + '"><span class="rowbtn__main"><strong>' + E(q.customer.name) + '</strong><span class="meta">' + E(q.occasion) + ', ' + E(q.dessertName) + '</span></span>' +
          '<span class="rowbtn__side"><span>Pickup ' + E(PC.fmtDate(q.pickupDate) || 'not set') + '</span><span class="meta">' + E(PC.ago(q.createdAt)) + '</span></span></button></li>';
      }).join('') + '</ul>' : '<p class="empty">No new inquiries right now.</p>';
      h += '</section>';

      h += '<section class="panel"><header class="panel__head"><h2>Pickups in the next 7 days</h2><a class="link" href="#calendar">Open the calendar</a></header>';
      h += pickups.length ? '<ul class="rows">' + pickups.map(function (e) {
        return '<li><button type="button" class="rowbtn" data-act="ev-edit" data-id="' + E(e.id) + '"><span class="datechip"><span>' + E(dayWord(e.date)) + '</span><span class="meta">' + E(PC.fmtHM(e.time) || 'Time not set') + '</span></span>' +
          '<span class="rowbtn__main"><strong>' + E(e.title) + '</strong>' + (e.notes ? '<span class="meta">' + E(e.notes) + '</span>' : '') + '</span></button></li>';
      }).join('') + '</ul>' : '<p class="empty">No pickups on the calendar for the next 7 days.</p>';
      h += '</section>';

      h += '<section class="panel"><header class="panel__head"><h2>Upcoming catering requests</h2><a class="link" href="#catering">Open catering</a></header>';
      h += cats.length ? '<ul class="rows">' + cats.slice(0, 6).map(function (q) {
        return '<li><button type="button" class="rowbtn" data-act="cat-open" data-id="' + E(q.id) + '"><span class="datechip"><span>' + E(PC.fmtDate(q.eventDate)) + '</span><span class="meta">' + E(PC.fmtHM(q.startTime) || '') + '</span></span>' +
          '<span class="rowbtn__main"><strong>' + E(PC.SETUPS[q.setup] ? PC.SETUPS[q.setup].name : q.setup) + ', ' + E(q.customer.name) + '</strong><span class="meta">' + E(q.occasion) + (q.guests ? ', ' + E(q.guests) + ' guests' : '') + '</span></span>' +
          '<span class="tag">' + E(label(PC.CATERING_STAGES, q.stage)) + '</span></button></li>';
      }).join('') + '</ul>' : '<p class="empty">No upcoming catering requests.</p>';
      h += '</section>';

      h += '</div><div class="ovgrid__side">';

      h += '<section class="panel"><header class="panel__head"><h2>Seasonal promotions</h2><a class="link" href="#promos">Manage</a></header>';
      h += promos.length ? '<ul class="rows rows--plain">' + promos.map(function (p) {
        var st = PC.promoState(p);
        return '<li><div class="promo-mini"><span class="tag tag--' + st + '">' + (st === 'live' ? 'Live' : 'Scheduled') + '</span><strong>' + E(p.title) + '</strong>' +
          '<span class="meta">' + (st === 'live' ? 'On the website until ' + E(PC.fmtDate(p.end)) : 'Goes up ' + E(PC.fmtDate(p.start)) + ', comes down after ' + E(PC.fmtDate(p.end))) + '</span></div></li>';
      }).join('') + '</ul>' : '<p class="empty">Nothing is live or scheduled.</p>';
      h += '</section>';

      h += '<section class="panel"><header class="panel__head"><h2>Recent website activity</h2></header><ul class="activity">' + s.activity.slice(0, 9).map(function (a) {
        return '<li><span class="activity__k">' + E(KIND_LABEL[a.kind] || 'Website') + '</span><span class="activity__t">' + E(a.text) + '</span><span class="meta">' + E(PC.ago(a.at)) + '</span></li>';
      }).join('') + '</ul></section>';

      h += '</div></div>';
      return h;
    }
  };

  /* ------------------------------------------------------------------
     2. Flavor Board Manager
  ------------------------------------------------------------------ */
  function segControl(f, act, big) {
    return '<div class="seg' + (big ? ' seg--big' : '') + '" role="group" aria-label="Status for ' + E(f.name) + '">' + PC.STATUS_ORDER.map(function (st) {
      return '<button type="button" class="seg__b st st--' + st + '" data-act="' + act + '" data-id="' + E(f.id) + '" data-v="' + st + '" aria-pressed="' + (f.status === st) + '" title="' + E(PC.STATUS[st].label) + '">' +
        ic(STATUS_ICON[st]) + '<span>' + E(PC.STATUS[st].short) + '</span><span class="sr">: mark ' + E(f.name) + ' ' + E(PC.STATUS[st].label) + '</span></button>';
    }).join('') + '</div>';
  }
  views.flavors = {
    enter: function (p) {
      ui.flavors.filter = (p.status === 'available' || p.status === 'hidden' || PC.STATUS[p.status]) ? p.status : 'all';
    },
    render: function () {
      var s = PC.state, all = PC.flavors(true), list = flavorList(), c = PC.counts(), sel = selectedFlavors();
      var nHidden = all.filter(function (f) { return f.hidden; }).length;
      var h = secHead('Flavor board', 'What is in the dipping cabinet right now. One tap changes the public board and the in-store screen.',
        '<button type="button" class="btn btn--primary" data-act="fl-add">' + ic('plus') + 'Add flavor</button>');
      h += '<div class="flbar"><p class="stamp" aria-live="off">' + ic('clock') + '<span>Public board last updated <strong>' + E(PC.stamp(s.flavorsUpdatedAt)) + '</strong></span></p>' +
        '<a class="link" href="flavors.html" target="_blank" rel="noopener">Open public board' + ic('ext') + '<span class="sr"> (opens in a new tab)</span></a>' +
        '<a class="btn btn--big btn--counter" href="#counter">Open counter mode</a></div>';
      h += '<div class="flquick" role="group" aria-label="Quick status changes">' +
        '<button type="button" class="btn st st--out" data-act="fl-choose" data-v="out">' + ic('out') + 'Sold out…</button>' +
        '<button type="button" class="btn st st--low" data-act="fl-choose" data-v="low">' + ic('half') + 'Running low…</button>' +
        '<button type="button" class="btn st st--scooping" data-act="fl-choose" data-v="scooping">' + ic('check') + 'Back in the case…</button></div>';
      var chips = [['all', 'All', all.length], ['available', 'Available', c.available]].concat(PC.STATUS_ORDER.map(function (k) { return [k, PC.STATUS[k].label, c[k]]; })).concat([['hidden', 'Hidden', nHidden]]);
      h += '<div class="chips" role="group" aria-label="Filter flavors">' + chips.map(function (ch) {
        return '<button type="button" class="chip" data-act="fl-filter" data-v="' + ch[0] + '" aria-pressed="' + (ui.flavors.filter === ch[0]) + '">' + E(ch[1]) + ' <span class="chip__n">' + ch[2] + '</span></button>';
      }).join('') + '</div>';

      if (sel.length) {
        h += '<div class="bulk" role="region" aria-label="Bulk actions"><strong>' + sel.length + ' selected</strong>' +
          '<label class="bulk__sel"><span class="sr">Set selected to</span><span class="selwrap"><select data-change="fl-bulk-status"><option value="">Set selected to…</option>' +
          PC.STATUS_ORDER.map(function (k) { return '<option value="' + k + '">' + E(PC.STATUS[k].label) + '</option>'; }).join('') + '</select></span></label>' +
          '<button type="button" class="btn btn--sm" data-act="fl-bulk" data-v="hide">Hide</button><button type="button" class="btn btn--sm" data-act="fl-bulk" data-v="show">Show</button>' +
          '<button type="button" class="btn btn--sm" data-act="fl-bulk" data-v="feature">Feature</button><button type="button" class="btn btn--sm btn--quiet" data-act="fl-sel-clear">Clear selection</button></div>';
      }

      if (!list.length) { return h + '<p class="empty panel">No flavors match this filter.</p>'; }
      var allSel = list.every(function (f) { return ui.flavors.sel[f.id]; });
      h += '<div class="panel flpanel"><div class="flhead"><label class="chk chk--bare"><input type="checkbox" data-change="fl-sel-all" data-k="fl-sel-all"' + (allSel ? ' checked' : '') + '><span>Select all ' + list.length + '</span></label></div><ul class="flist">';
      list.forEach(function (f, i) {
        h += '<li class="frow' + (f.hidden ? ' is-hidden' : '') + (ui.flavors.sel[f.id] ? ' is-sel' : '') + '">' +
          '<label class="chk chk--bare frow__chk"><input type="checkbox" data-change="fl-sel" data-id="' + E(f.id) + '"' + (ui.flavors.sel[f.id] ? ' checked' : '') + '><span class="sr">Select ' + E(f.name) + '</span></label>' +
          '<div class="frow__tub">' + tubDeco(f, 'fl') + '</div>' +
          '<div class="frow__main"><p class="frow__name">' + E(f.name) + '</p><p class="frow__meta"><span>' + E(PC.FLAVOR_CATS[f.category] || f.category) + '</span>' +
          (f.featured ? '<span class="tag tag--feat">' + ic('star') + 'Featured</span>' : '') + (f.seasonal ? '<span class="tag">Seasonal</span>' : '') + (f.hidden ? '<span class="tag tag--hidden">' + ic('eyeoff') + 'Hidden</span>' : '') +
          (f.status === 'soon' && f.availableOn ? '<span class="tag">Coming ' + E(PC.fmtDate(f.availableOn)) + '</span>' : '') +
          '<span class="meta">Updated ' + E(PC.ago(f.updatedAt)) + '</span></p></div>' +
          segControl(f, 'fl-status') +
          '<div class="frow__tools">' +
          '<button type="button" class="iconbtn" data-act="fl-move" data-v="up" data-id="' + E(f.id) + '" aria-label="Move ' + E(f.name) + ' up" title="Move up"' + (i === 0 ? ' aria-disabled="true"' : '') + '>' + ic('up') + '</button>' +
          '<button type="button" class="iconbtn" data-act="fl-move" data-v="down" data-id="' + E(f.id) + '" aria-label="Move ' + E(f.name) + ' down" title="Move down"' + (i === list.length - 1 ? ' aria-disabled="true"' : '') + '>' + ic('down') + '</button>' +
          '<button type="button" class="iconbtn" data-act="fl-hide" data-id="' + E(f.id) + '" aria-label="' + (f.hidden ? 'Show ' : 'Hide ') + E(f.name) + (f.hidden ? ' on the website' : ' from the website') + '" title="' + (f.hidden ? 'Show on the website' : 'Hide from the website') + '">' + ic(f.hidden ? 'eyeoff' : 'eye') + '</button>' +
          '<button type="button" class="iconbtn" data-act="fl-edit" data-id="' + E(f.id) + '" aria-label="Edit ' + E(f.name) + '" title="Edit">' + ic('edit') + '</button>' +
          '<button type="button" class="iconbtn iconbtn--danger" data-act="fl-delete" data-id="' + E(f.id) + '" aria-label="Delete ' + E(f.name) + '" title="Delete">' + ic('trash') + '</button>' +
          '</div></li>';
      });
      h += '</ul></div>';
      h += '<p class="legendline">Status key: ' + PC.STATUS_ORDER.map(function (st) { return '<span class="st st--' + st + ' legendline__i">' + ic(STATUS_ICON[st]) + E(PC.STATUS[st].label) + '</span>'; }).join('') + '</p>';
      return h;
    }
  };

  /* ------------------------------------------------------------------
     shared hours editor (counter mode, website content, quick action dialog)
  ------------------------------------------------------------------ */
  function hoursDraft() { return { hours: clone(PC.state.hours), note: PC.state.hoursNote || '' }; }
  function hoursFields(d) {
    var F = Fields(d);
    return '<div class="hours">' + [1, 2, 3, 4, 5, 6, 0].map(function (i) {
      return '<fieldset class="hours__row"><legend>' + PC.DOW[i] + '</legend>' +
        F.text('hours.' + i + '.open', 'Opens', { type: 'time' }) + F.text('hours.' + i + '.close', 'Closes', { type: 'time' }) + F.chk('hours.' + i + '.closed', 'Closed all day') + '</fieldset>';
    }).join('') + '</div>' + F.area('note', 'Note shown with the hours (optional)', { rows: 2, ph: 'For example: holiday hours' });
  }
  function saveHours(name) {
    var d = drafts[name], bad = null;
    d.hours.forEach(function (h) { if (!h.closed && (!h.open || !h.close || h.open >= h.close)) { bad = bad || PC.DOW[h.d]; } });
    if (bad) { showErr(layerOf(name), name, bad + ': the closing time has to be after the opening time.'); return false; }
    PC.update(function (s) {
      s.hours = d.hours.map(function (h) { return { d: h.d, open: h.open, close: h.close, closed: !!h.closed }; });
      s.hoursNote = (d.note || '').trim();
    }, 'Store hours updated', 'hours');
    delete dirty[name];
    toast(SAVED_SITE);
    return true;
  }
  acts['hours-open'] = function () {
    drafts.hoursdlg = hoursDraft(); delete dirty.hoursdlg;
    openLayer({
      kind: 'dialog', form: 'hoursdlg', title: 'Update store hours',
      body: function () { return errBox('hoursdlg') + hoursFields(drafts.hoursdlg); },
      foot: function () { return '<button type="button" class="btn" data-act="layer-close">Cancel</button><button type="button" class="btn btn--primary" data-act="hours-dlg-save">Save hours</button>'; }
    });
  };
  acts['hours-dlg-save'] = function () { var L = layerOf('hoursdlg'); if (saveHours('hoursdlg')) { closeLayer(L); } };
  acts['hours-save'] = function (el) { var name = formOf(el); if (saveHours(name)) { render(); } };

  /* ------------------------------------------------------------------
     3. Counter mode
  ------------------------------------------------------------------ */
  views.counter = {
    render: function () {
      var s = PC.state, t = today(), tm = PC.dayAdd(1), fl = PC.flavors();
      if (!drafts.ctadd) { drafts.ctadd = { name: '', category: 'classic' }; }
      if (!drafts.ctann) { drafts.ctann = { title: '', body: '', kind: 'hours', days: '0' }; }
      if (!dirty.cthours || !drafts.cthours) { drafts.cthours = hoursDraft(); }
      var newInq = s.inquiries.filter(function (q) { return q.stage === 'new'; });
      var pick = s.events.filter(function (e) { return e.type === 'pickup' && (e.date === t || e.date === tm); }).map(function (e) { return { date: e.date, time: e.time, title: e.title, notes: e.notes, linked: e.linked }; });
      s.inquiries.forEach(function (q) {
        if ((q.pickupDate === t || q.pickupDate === tm) && q.stage !== 'completed' && q.stage !== 'declined' && !pick.some(function (p) { return p.linked === q.id; })) {
          pick.push({ date: q.pickupDate, time: '', title: 'Pickup: ' + q.dessertName + ' for ' + q.customer.name, notes: label(PC.INQUIRY_STAGES, q.stage), linked: q.id });
        }
      });
      pick.sort(function (a, b) { return (a.date + (a.time || '99')) < (b.date + (b.time || '99')) ? -1 : 1; });

      var h = '<div class="counter">' + secHead('Counter mode', 'Big buttons for the person at the scoop case. ' + E(PC.openState().text) + '.');
      h += '<div class="jump" role="group" aria-label="Jump to">' + [['fl', 'Flavors'], ['add', 'Add a flavor'], ['feat', 'Featured'], ['pick', 'Pickups'], ['inq', 'Inquiries'], ['ann', 'Announcement'], ['hrs', 'Hours']].map(function (j) {
        return '<button type="button" class="chip" data-act="jump" data-v="' + j[0] + '">' + j[1] + '</button>';
      }).join('') + '</div>';

      h += '<section class="ct" data-block="fl"><h2>Flavors</h2><p class="meta">Public board last updated ' + E(PC.stamp(s.flavorsUpdatedAt)) + '.</p><ul class="ctlist">';
      fl.forEach(function (f) {
        var other = (f.status === 'seasonal' || f.status === 'soon');
        h += '<li class="ctf"><div class="ctf__top"><span class="ctf__tub">' + tubDeco(f, 'ct') + '</span><span class="ctf__n">' + E(f.name) + '</span>' +
          (other ? '<span class="tag st st--' + f.status + '">' + ic(STATUS_ICON[f.status]) + E(PC.STATUS[f.status].label) + '</span>' : '') + '</div>' +
          '<div class="ctf__btns" role="group" aria-label="Status for ' + E(f.name) + '">' + [['scooping', 'Scooping'], ['low', 'Low'], ['out', 'Sold out']].map(function (b) {
            return '<button type="button" class="ctb st st--' + b[0] + '" data-act="fl-status" data-id="' + E(f.id) + '" data-v="' + b[0] + '" aria-pressed="' + (f.status === b[0]) + '">' + ic(STATUS_ICON[b[0]]) + '<span>' + b[1] + '</span><span class="sr">: ' + E(f.name) + '</span></button>';
          }).join('') + '</div></li>';
      });
      h += '</ul></section>';

      var Fa = Fields(drafts.ctadd);
      h += '<section class="ct" data-block="add"><h2>Add a flavor now</h2><form data-form="ctadd" data-submit="ct-add" novalidate>' + errBox('ctadd') +
        Fa.text('name', 'Flavor name') + Fa.sel('category', 'Category', pairs(PC.FLAVOR_CATS)) +
        '<button type="submit" class="btn btn--primary btn--huge">Add to today\'s board</button><p class="meta">It goes in as Scooping Today. Colours, photo and description can be added later in the flavor board.</p></form></section>';

      h += '<section class="ct" data-block="feat"><h2>Today\'s featured flavors</h2><ul class="ctlist ctlist--tight">' + fl.map(function (f) {
        return '<li><button type="button" class="cttoggle" data-act="fl-feature" data-id="' + E(f.id) + '" aria-pressed="' + (!!f.featured) + '"><span>' + E(f.name) + '</span><span class="cttoggle__s">' + ic('star') + (f.featured ? 'Featured' : 'Not featured') + '</span></button></li>';
      }).join('') + '</ul></section>';

      h += '<section class="ct" data-block="pick"><h2>Pickups today and tomorrow</h2>';
      h += pick.length ? '<ul class="ctlist ctlist--tight">' + pick.map(function (p) {
        var q = p.linked ? byId(s.inquiries, p.linked) : null;
        var inner = '<span class="ctpick__when"><strong>' + E(dayWord(p.date)) + '</strong><span>' + E(PC.fmtHM(p.time) || 'Time not set') + '</span></span><span class="ctpick__what"><strong>' + E(p.title) + '</strong>' + (p.notes ? '<span class="meta">' + E(p.notes) + '</span>' : '') + (q ? '<span class="meta">' + E(q.ref) + ', tap to open</span>' : '') + '</span>';
        return '<li>' + (q ? '<button type="button" class="ctpick" data-act="inq-open" data-id="' + E(q.id) + '" data-k="ctpick-' + E(q.id) + '-' + E(p.date) + '">' + inner + '</button>' : '<div class="ctpick">' + inner + '</div>') + '</li>';
      }).join('') + '</ul>' : '<p class="empty">No pickups today or tomorrow.</p>';
      h += '</section>';

      h += '<section class="ct" data-block="inq"><h2><span class="count">' + newInq.length + '</span> new ' + (newInq.length === 1 ? 'inquiry' : 'inquiries') + '</h2>';
      h += newInq.length ? '<ul class="ctlist ctlist--tight">' + newInq.map(function (q) {
        return '<li><button type="button" class="ctpick" data-act="inq-open" data-id="' + E(q.id) + '"><span class="ctpick__what"><strong>' + E(q.customer.name) + '</strong><span class="meta">' + E(q.dessertName) + ', pickup ' + E(PC.fmtDate(q.pickupDate) || 'not set') + '</span></span><span class="ctpick__go">Open</span></button></li>';
      }).join('') + '</ul>' : '<p class="empty">Nothing new since the last check.</p>';
      h += '</section>';

      var Fn = Fields(drafts.ctann);
      h += '<section class="ct" data-block="ann"><h2>Post a quick announcement</h2><form data-form="ctann" data-submit="ct-announce" novalidate>' + errBox('ctann') +
        Fn.text('title', 'Headline', { ph: 'For example: Closing early today' }) + Fn.area('body', 'Details (optional)', { rows: 2 }) +
        '<fieldset class="fset"><legend>What kind of notice?</legend><div class="chkrow chkrow--big">' + Fn.radio('kind', 'hours', 'Change to hours') + Fn.radio('kind', 'closure', 'Temporary closure') + '</div></fieldset>' +
        '<fieldset class="fset"><legend>How long should it stay up?</legend><div class="chkrow chkrow--big">' + Fn.radio('days', '0', 'Today only') + Fn.radio('days', '2', '3 days') + Fn.radio('days', '6', '1 week') + '</div></fieldset>' +
        '<button type="submit" class="btn btn--primary btn--huge">Post announcement</button><p class="meta">The website takes it down by itself after the last day.</p></form></section>';

      h += '<section class="ct" data-block="hrs"><h2>Update store hours</h2><form data-form="cthours" data-submit="hours-save" novalidate' + (dirty.cthours ? ' data-dirty' : '') + '>' + errBox('cthours') + hoursFields(drafts.cthours) +
        '<button type="submit" class="btn btn--primary btn--huge">Save hours</button></form></section>';
      return h + '</div>';
    }
  };
  acts['ct-add'] = function () {
    var d = drafts.ctadd, name = (d.name || '').trim();
    if (!name) { showErr(null, 'ctadd', 'Type the flavor name first.', 'name'); return; }
    PC.update(function (s) {
      var id = slug(name) || PC.uid('f');
      if (PC.flavor(id)) { id = id + '-' + PC.uid('').slice(0, 4); }
      s.flavors.push({ id: id, name: name, category: d.category, status: 'scooping', featured: false, seasonal: d.category === 'seasonal', hidden: false, desc: '', source: 'Added from counter mode. Confirm the name with Pink Coyote',
        colors: { base: '#F2E4CB', swirl: '#DCC8A2', chunk: '' }, order: s.flavors.reduce(function (m, x) { return Math.max(m, x.order); }, -1) + 1, dietary: [], ingredients: '', photo: '', availableOn: '', updatedAt: PC.now() });
      PC.touchFlavors(s);
    }, 'Flavor added from the counter: ' + name + ' (Scooping Today)', 'flavor');
    drafts.ctadd = { name: '', category: d.category }; delete dirty.ctadd;
    render();
    toast(name + ' is on the board as Scooping Today.');
  };
  acts['ct-announce'] = function () {
    var d = drafts.ctann, title = (d.title || '').trim();
    if (!title) { showErr(null, 'ctann', 'Give the announcement a headline.', 'title'); return; }
    var end = PC.dayAdd(+d.days || 0);
    PC.update(function (s) {
      s.promos.unshift({ id: PC.uid('p'), title: title, body: (d.body || '').trim(), kind: d.kind === 'closure' ? 'closure' : 'hours', start: today(), end: end, link: '', sample: false });
    }, 'Published "' + title + '" from the counter', 'promo');
    drafts.ctann = { title: '', body: '', kind: 'hours', days: '0' }; delete dirty.ctann;
    render();
    toast('Announcement posted. It comes down by itself after ' + PC.fmtDate(end) + '.');
  };

  /* ------------------------------------------------------------------
     4. Menu
  ------------------------------------------------------------------ */
  function menuCats() { return PC.state.menu.categories.slice().sort(function (a, b) { return a.order - b.order; }); }
  function menuItems(catId) { return PC.state.menu.items.filter(function (m) { return m.cat === catId; }).sort(function (a, b) { return a.order - b.order; }); }
  function menuGroups() { var g = []; menuCats().forEach(function (c) { if (g.indexOf(c.group) < 0) { g.push(c.group); } }); return g; }
  function price2(n) { return (+n).toFixed(2); }
  views.menu = {
    render: function () {
      var s = PC.state, cats = menuCats();
      var cat = byId(cats, ui.menu.cat) || cats[0];
      ui.menu.cat = cat ? cat.id : '';
      var h = secHead('Menu', 'Items, prices and categories as they appear on the website menu. Last changed ' + E(PC.stamp(s.menu.updatedAt)) + '.',
        '<a class="btn" href="menu.html" target="_blank" rel="noopener">View menu page' + ic('ext') + '<span class="sr"> (opens in a new tab)</span></a>');
      h += '<div class="menugrid">';
      if (isPhone()) {
        h += '<div class="menucats menucats--sel"><label class="fld"><span class="fld__l">Category</span><span class="selwrap"><select data-change="menu-cat-sel" data-k="menu-cat-sel">' + cats.map(function (c) {
          return '<option value="' + E(c.id) + '"' + (c.id === cat.id ? ' selected' : '') + '>' + E(c.group) + ': ' + E(c.name) + (c.hidden ? ' (hidden)' : '') + '</option>';
        }).join('') + '</select></span></label><button type="button" class="btn" data-act="mc-add">' + ic('plus') + 'Add category</button></div>';
      } else {
        h += '<nav class="menucats panel" aria-label="Menu categories">';
        menuGroups().forEach(function (g) {
          h += '<p class="menucats__g">' + E(g) + '</p><ul>' + cats.filter(function (c) { return c.group === g; }).map(function (c) {
            return '<li><button type="button" class="menucats__b" data-act="menu-cat" data-v="' + E(c.id) + '"' + (c.id === cat.id ? ' aria-current="true"' : '') + '><span>' + E(c.name) + '</span>' +
              (c.hidden ? '<span class="tag tag--hidden">Hidden</span>' : '') + '<span class="menucats__n">' + menuItems(c.id).length + '</span></button></li>';
          }).join('') + '</ul>';
        });
        h += '<button type="button" class="btn btn--sm menucats__add" data-act="mc-add">' + ic('plus') + 'Add category</button></nav>';
      }
      h += '<section class="panel menupanel">';
      if (cat) {
        var items = menuItems(cat.id), group = cats.filter(function (c) { return c.group === cat.group; }), gi = group.indexOf(cat);
        h += '<header class="menupanel__head"><div><h2>' + E(cat.name) + (cat.hidden ? ' <span class="tag tag--hidden">' + ic('eyeoff') + 'Hidden</span>' : '') + '</h2>' +
          '<p class="meta">' + (cat.note ? E(cat.note) : 'No category note.') + '</p></div><div class="menupanel__tools">' +
          '<button type="button" class="iconbtn" data-act="mc-move" data-v="up" data-id="' + E(cat.id) + '" aria-label="Move ' + E(cat.name) + ' up" title="Move category up"' + (gi === 0 ? ' aria-disabled="true"' : '') + '>' + ic('up') + '</button>' +
          '<button type="button" class="iconbtn" data-act="mc-move" data-v="down" data-id="' + E(cat.id) + '" aria-label="Move ' + E(cat.name) + ' down" title="Move category down"' + (gi === group.length - 1 ? ' aria-disabled="true"' : '') + '>' + ic('down') + '</button>' +
          '<button type="button" class="btn btn--sm" data-act="mc-hide" data-id="' + E(cat.id) + '">' + (cat.hidden ? 'Show category' : 'Hide category') + '</button>' +
          '<button type="button" class="btn btn--sm" data-act="mc-edit" data-id="' + E(cat.id) + '">Rename or edit note</button>' +
          '<button type="button" class="btn btn--sm btn--primary" data-act="mi-add">' + ic('plus') + 'Add item</button></div></header>';
        h += items.length ? '<ul class="mlist">' + items.map(function (m) {
          return '<li class="mrow' + (m.hidden ? ' is-hidden' : '') + '">' +
            (m.photo ? '<img class="mrow__img" src="' + E(PC.img(m.photo, true)) + '" alt="" loading="lazy">' : '<span class="mrow__img mrow__img--none" aria-hidden="true"></span>') +
            '<div class="mrow__main"><p class="mrow__name">' + E(m.name) + (m.featured ? ' <span class="tag tag--feat">' + ic('star') + 'Featured</span>' : '') + (m.seasonal ? ' <span class="tag">Seasonal</span>' : '') + (m.hidden ? ' <span class="tag tag--hidden">' + ic('eyeoff') + 'Hidden</span>' : '') +
            (m.dietary || []).map(function (k) { return ' <span class="tag">' + E(PC.DIETARY[k] || k) + '</span>'; }).join('') + '</p>' +
            (m.desc ? '<p class="meta">' + E(m.desc) + '</p>' : '') + (m.square ? '<p class="meta">Has a Square ordering link</p>' : '') + '</div>' +
            '<div class="mrow__prices">' + (m.prices.length ? m.prices.map(function (p, i) {
              return '<label class="price"><span class="price__l"><span class="sr">' + E(m.name) + ', price </span>' + E(p.label || 'Price') + '</span><span class="price__w"><span aria-hidden="true">$</span><input type="number" inputmode="decimal" step="0.05" min="0" value="' + price2(p.price) + '" data-change="menu-price" data-id="' + E(m.id) + '" data-i="' + i + '"></span></label>';
            }).join('') : '<span class="meta">No price listed</span>') + '</div>' +
            '<div class="mrow__tools"><button type="button" class="iconbtn" data-act="mi-hide" data-id="' + E(m.id) + '" aria-label="' + (m.hidden ? 'Show ' : 'Hide ') + E(m.name) + '" title="' + (m.hidden ? 'Show on the website' : 'Hide from the website') + '">' + ic(m.hidden ? 'eyeoff' : 'eye') + '</button>' +
            '<button type="button" class="iconbtn" data-act="mi-edit" data-id="' + E(m.id) + '" aria-label="Edit ' + E(m.name) + '" title="Edit">' + ic('edit') + '</button></div></li>';
        }).join('') + '</ul>' : '<p class="empty">No items in this category yet.</p>';
      }
      h += '</section></div>';

      var sq = s.square || {};
      function sw(key, title, text) {
        return '<label class="switch"><input type="checkbox" role="switch" data-change="sq-toggle" data-v="' + key + '"' + (sq[key] ? ' checked' : '') + '><span class="switch__track" aria-hidden="true"></span>' +
          '<span class="switch__text"><strong>' + title + '</strong><span>' + text + '</span><span class="switch__state">' + (sq[key] ? 'Preference saved: wanted. Not connected.' : 'Preference saved: not wanted.') + '</span></span></label>';
      }
      h += '<section class="panel sqpanel"><h2>Square sync (proposed integration, not connected)</h2>' +
        '<p>Nothing on this page is connected to Square. No Square credentials are requested or stored, and nothing is read from or sent to Square. These switches only save which parts Pink Coyote would want. They would be built after the project is approved and Pink Coyote authorizes Square.</p>' +
        '<div class="sqpanel__list">' +
        sw('catalogSync', 'Catalog sync', 'Would pull menu items and prices from the Square catalog, so a price changed in Square changes here.') +
        sw('inventorySync', 'Inventory sync', 'Would let sold-out items follow Square inventory counts instead of being marked by hand.') +
        sw('invoiceLinks', 'Invoice links', 'Would attach a Square invoice to a custom dessert or catering quote, so payment status shows on the order.') +
        '</div></section>';
      return h;
    }
  };
  function touchMenu(s) { s.menu.updatedAt = PC.now(); }
  acts['menu-cat'] = function (el) { ui.menu.cat = el.getAttribute('data-v'); render(); };
  acts['menu-cat-sel'] = function (el) { ui.menu.cat = el.value; render(); };
  acts['menu-price'] = function (el) {
    var m = byId(PC.state.menu.items, el.getAttribute('data-id')), i = +el.getAttribute('data-i'), v = parseFloat(el.value);
    if (!m || !m.prices[i]) { return; }
    if (isNaN(v) || v < 0) { el.value = price2(m.prices[i].price); toast('Enter a price of 0 or more.'); return; }
    v = Math.round(v * 100) / 100;
    if (v === +m.prices[i].price) { el.value = price2(v); return; }
    var old = m.prices[i].price, lab = m.prices[i].label;
    PC.update(function (s) { m.prices[i].price = v; touchMenu(s); }, 'Price changed: ' + m.name + (lab ? ' ' + lab : '') + ', ' + PC.money(old) + ' to ' + PC.money(v), 'menu');
    toast(m.name + (lab ? ' ' + lab : '') + ' is now ' + PC.money(v) + '. The menu page updated.');
  };
  acts['mi-hide'] = function (el) {
    var m = byId(PC.state.menu.items, el.getAttribute('data-id'));
    if (!m) { return; }
    var hide = !m.hidden;
    PC.update(function (s) { m.hidden = hide; touchMenu(s); }, m.name + (hide ? ' hidden from the menu' : ' shown on the menu again'), 'menu');
    toast(m.name + (hide ? ' is hidden from the menu.' : ' is showing on the menu.'));
  };
  function openMenuItem(id) {
    var m = id ? byId(PC.state.menu.items, id) : null;
    var d = m ? clone(m) : { id: '', cat: ui.menu.cat, name: '', desc: '', prices: [{ label: '', price: '' }], square: '', photo: '', featured: false, seasonal: false, hidden: false, dietary: [] };
    d.dietary = d.dietary || []; d.prices = d.prices || [];
    drafts.mitem = d; delete dirty.mitem;
    openLayer({
      kind: 'drawer', form: 'mitem', title: m ? 'Edit ' + m.name : 'Add a menu item',
      body: function () {
        var F = Fields(d), s = errBox('mitem');
        s += F.text('name', 'Item name', { req: true, auto: !m }) + F.area('desc', 'Description', { rows: 3 });
        s += F.sel('cat', 'Category', menuCats().map(function (c) { return [c.id, c.group + ': ' + c.name]; }));
        s += '<fieldset class="fset"><legend>Prices</legend>';
        s += d.prices.length ? d.prices.map(function (p, i) {
          return '<div class="pricerow">' + F.text('prices.' + i + '.label', 'Size or label', { ph: 'For example: 16 oz' }) + F.text('prices.' + i + '.price', 'Price in dollars', { type: 'number', step: '0.05', min: '0', inputmode: 'decimal' }) +
            '<button type="button" class="iconbtn iconbtn--danger" data-act="mi-price-rm" data-i="' + i + '" aria-label="Remove price row ' + (i + 1) + '" title="Remove this price">' + ic('trash') + '</button></div>';
        }).join('') : '<p class="meta">No price rows. The menu shows this item without a price.</p>';
        s += '<button type="button" class="btn btn--sm" data-act="mi-price-add">' + ic('plus') + 'Add a price row</button></fieldset>';
        s += F.text('square', 'Square ordering link (optional)', { type: 'url', ph: 'https://', hint: 'A link only. Nothing is read from Square.' });
        s += '<fieldset class="fset"><legend>Flags</legend><div class="chkrow">' + F.chk('featured', 'Featured') + F.chk('seasonal', 'Seasonal') + F.chk('hidden', 'Hidden from the menu') + '</div></fieldset>';
        s += dietaryFields(F);
        s += photoField(d, true);
        return s;
      },
      foot: function () {
        return (m ? '<button type="button" class="btn btn--danger btn--left" data-act="mi-delete" data-id="' + E(m.id) + '">Delete</button>' : '') +
          '<button type="button" class="btn" data-act="layer-close">Cancel</button><button type="button" class="btn btn--primary" data-act="mi-save">Save item</button>';
      }
    });
  }
  acts['mi-add'] = function () { openMenuItem(null); };
  acts['mi-edit'] = function (el) { openMenuItem(el.getAttribute('data-id')); };
  acts['mi-price-add'] = function () { drafts.mitem.prices.push({ label: '', price: '' }); dirty.mitem = true; layerOf('mitem').render(); };
  acts['mi-price-rm'] = function (el) {
    drafts.mitem.prices.splice(+el.getAttribute('data-i'), 1); dirty.mitem = true;
    var L = layerOf('mitem'); L.render();
    var b = $('[data-act="mi-price-add"]', L.box); if (b) { b.focus(); }
  };
  acts['mi-save'] = function () {
    var d = drafts.mitem, L = layerOf('mitem'), name = (d.name || '').trim(), bad = false;
    if (!name) { showErr(L, 'mitem', 'Give the item a name before saving.', 'name'); return; }
    var prices = [];
    d.prices.forEach(function (p) {
      if (p.price === '' || p.price == null) { return; }
      var v = parseFloat(p.price);
      if (isNaN(v) || v < 0) { bad = true; return; }
      prices.push({ label: (p.label || '').trim(), price: Math.round(v * 100) / 100 });
    });
    if (bad) { showErr(L, 'mitem', 'One of the prices is not a number of 0 or more.'); return; }
    var existing = d.id ? byId(PC.state.menu.items, d.id) : null;
    PC.update(function (s) {
      var m = existing;
      if (!m) { m = { id: PC.uid('m'), order: s.menu.items.reduce(function (mx, x) { return Math.max(mx, x.order); }, -1) + 1 }; s.menu.items.push(m); }
      m.cat = d.cat; m.name = name; m.desc = (d.desc || '').trim(); m.prices = prices; m.square = (d.square || '').trim(); m.photo = d.photo || '';
      m.featured = !!d.featured; m.seasonal = !!d.seasonal; m.hidden = !!d.hidden; m.dietary = (d.dietary || []).slice();
      touchMenu(s);
    }, existing ? 'Menu item edited: ' + name : 'Menu item added: ' + name, 'menu');
    ui.menu.cat = d.cat;
    closeLayer(L);
    render();
    toast(SAVED_SITE);
  };
  acts['mi-delete'] = function (el) {
    var id = el.getAttribute('data-id'), m = byId(PC.state.menu.items, id);
    if (!m) { return; }
    confirmDialog({ title: 'Delete ' + m.name + '?', text: 'It comes off the website menu. To keep it for later, hide it instead.', yes: 'Delete item', danger: true }, function () {
      var L = layerOf('mitem'); if (L) { closeLayer(L); }
      PC.update(function (s) { s.menu.items = s.menu.items.filter(function (x) { return x.id !== id; }); touchMenu(s); }, 'Menu item deleted: ' + m.name, 'menu');
      toast(m.name + ' deleted from the menu.');
    });
  };
  function openMenuCat(id) {
    var c = id ? byId(PC.state.menu.categories, id) : null;
    var d = c ? clone(c) : { id: '', name: '', group: menuGroups()[0] || 'Desserts', note: '', hidden: false };
    drafts.mcat = d; delete dirty.mcat;
    openLayer({
      kind: 'dialog', form: 'mcat', title: c ? 'Edit category: ' + c.name : 'Add a category',
      body: function () {
        var F = Fields(d);
        return errBox('mcat') + F.text('name', 'Category name', { req: true, auto: true }) + F.sel('group', 'Menu side', menuGroups().map(function (g) { return [g, g]; })) +
          F.area('note', 'Category note', { rows: 3, hint: 'Shown under the category title on the menu page.' }) + '<div class="chkrow">' + F.chk('hidden', 'Hide this category from the menu') + '</div>';
      },
      foot: function () { return '<button type="button" class="btn" data-act="layer-close">Cancel</button><button type="button" class="btn btn--primary" data-act="mc-save">Save category</button>'; }
    });
  }
  acts['mc-add'] = function () { openMenuCat(null); };
  acts['mc-edit'] = function (el) { openMenuCat(el.getAttribute('data-id')); };
  acts['mc-save'] = function () {
    var d = drafts.mcat, L = layerOf('mcat'), name = (d.name || '').trim();
    if (!name) { showErr(L, 'mcat', 'Give the category a name before saving.', 'name'); return; }
    var existing = d.id ? byId(PC.state.menu.categories, d.id) : null, newId = null;
    PC.update(function (s) {
      var c = existing;
      if (!c) {
        newId = slug(name) || PC.uid('cat');
        if (byId(s.menu.categories, newId)) { newId = newId + '-' + PC.uid('').slice(0, 4); }
        c = { id: newId, order: s.menu.categories.reduce(function (mx, x) { return Math.max(mx, x.order); }, -1) + 1 };
        s.menu.categories.push(c);
      }
      c.name = name; c.group = d.group; c.note = (d.note || '').trim(); c.hidden = !!d.hidden;
      touchMenu(s);
    }, existing ? 'Menu category edited: ' + name : 'Menu category added: ' + name, 'menu');
    if (newId) { ui.menu.cat = newId; }
    closeLayer(L);
    render();
    toast(SAVED_SITE);
  };
  acts['mc-hide'] = function (el) {
    var c = byId(PC.state.menu.categories, el.getAttribute('data-id'));
    if (!c) { return; }
    var hide = !c.hidden;
    PC.update(function (s) { c.hidden = hide; touchMenu(s); }, 'Menu category ' + c.name + (hide ? ' hidden' : ' shown again'), 'menu');
    toast(c.name + (hide ? ' is hidden from the menu.' : ' is showing on the menu.'));
  };
  acts['mc-move'] = function (el) {
    var c = byId(PC.state.menu.categories, el.getAttribute('data-id')), dir = el.getAttribute('data-v') === 'up' ? -1 : 1;
    if (!c) { return; }
    var group = menuCats().filter(function (x) { return x.group === c.group; }), i = group.indexOf(c), o = group[i + dir];
    if (!o) { return; }
    PC.update(function (s) {
      menuCats().forEach(function (x, n) { x.order = n; });
      var t = c.order; c.order = o.order; o.order = t; touchMenu(s);
    }, 'Menu categories reordered', 'menu');
    toast(c.name + ' moved ' + (dir < 0 ? 'up' : 'down') + '.');
  };
  acts['sq-toggle'] = function (el) {
    var k = el.getAttribute('data-v'), on = el.checked;
    PC.update(function (s) { s.square = s.square || {}; s.square[k] = on; });
    toast('Preference saved. Nothing is connected to Square.');
  };

  /* ------------------------------------------------------------------
     shared pipeline board (inquiries, catering, prep)
  ------------------------------------------------------------------ */
  function nextStage(stages, id, stop) {
    if (stop.indexOf(id) >= 0) { return null; }
    for (var i = 0; i < stages.length - 1; i++) { if (stages[i][0] === id) { return stages[i + 1]; } }
    return null;
  }
  function prevStage(stages, id) {
    for (var i = 1; i < stages.length; i++) { if (stages[i][0] === id) { return stages[i - 1]; } }
    return null;
  }
  /* o: key (ui bucket), stages, records, card(rec), name */
  function boardHTML(o) {
    var by = {};
    o.stages.forEach(function (st) { by[st[0]] = []; });
    o.records.forEach(function (r) { if (by[r.stage]) { by[r.stage].push(r); } });
    if (isPhone()) {
      var cur2 = by[ui[o.key].stage] ? ui[o.key].stage : o.stages[0][0];
      ui[o.key].stage = cur2;
      return '<div class="stagebar" data-scroll="stagebar-' + o.key + '" role="group" aria-label="' + E(o.name) + ' stages">' + o.stages.map(function (st) {
        return '<button type="button" class="chip" data-act="stage-pick" data-id="' + o.key + '" data-v="' + st[0] + '" aria-pressed="' + (st[0] === cur2) + '">' + E(st[1]) + ' <span class="chip__n">' + by[st[0]].length + '</span></button>';
      }).join('') + '</div>' + '<h2 class="stagebar__h">' + E(label(o.stages, cur2)) + ', ' + by[cur2].length + '</h2>' +
        (by[cur2].length ? '<ul class="cards cards--list">' + by[cur2].map(o.card).join('') + '</ul>' : '<p class="empty panel">Nothing in this stage.</p>');
    }
    var jumpStrip = '<div class="stagejump" role="group" aria-label="Jump to a stage">' + o.stages.map(function (st) {
      return '<button type="button" class="stagejump__b' + (by[st[0]].length ? '' : ' is-empty') + '" data-act="board-jump" data-id="' + o.key + '" data-v="' + st[0] + '"><span class="stagejump__n">' + by[st[0]].length + '</span><span>' + E(st[1]) + '</span></button>';
    }).join('') + '</div>';
    return jumpStrip + '<div class="board" data-scroll="board-' + o.key + '" tabindex="0" role="region" aria-label="' + E(o.name) + ', scrolls sideways">' + o.stages.map(function (st) {
      return '<section class="col" data-stage="' + st[0] + '" data-board="' + o.key + '"><header class="col__head"><h2>' + E(st[1]) + '</h2><span class="col__n" aria-label="' + plural(by[st[0]].length, 'record') + '">' + by[st[0]].length + '</span></header>' +
        (by[st[0]].length ? '<ul class="cards">' + by[st[0]].map(o.card).join('') + '</ul>' : '<p class="col__empty">Empty</p>') + '</section>';
    }).join('') + '</div>';
  }
  acts['board-jump'] = function (el) {
    var col = $('.col[data-board="' + el.getAttribute('data-id') + '"][data-stage="' + el.getAttribute('data-v') + '"]', viewEl);
    if (!col) { return; }
    var board = col.parentNode;
    board.scrollLeft = col.offsetLeft - board.offsetLeft - 4;
    var t = $('.card button, .card select', col) || $('h2', col);
    if (t.tagName === 'H2') { t.setAttribute('tabindex', '-1'); }
    try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); }
  };
  acts['stage-pick'] = function (el) { ui[el.getAttribute('data-id')].stage = el.getAttribute('data-v'); render(); };
  function dl(rows) {
    return '<dl class="dl">' + rows.map(function (r) {
      var v = r[1];
      var empty = v == null || v === '' || (Array.isArray(v) && !v.length);
      return '<div><dt>' + E(r[0]) + '</dt><dd' + (empty ? ' class="is-empty"' : '') + '>' + (empty ? 'Not given' : E(Array.isArray(v) ? v.join(', ') : v)) + '</dd></div>';
    }).join('') + '</dl>';
  }
  function stageSelect(stages, cur3, act) {
    return '<label class="fld stagefld"><span class="fld__l">Stage</span><span class="selwrap"><select data-change="' + act + '" data-k="' + act + '">' + stages.map(function (st) {
      return '<option value="' + st[0] + '"' + (st[0] === cur3 ? ' selected' : '') + '>' + E(st[1]) + '</option>';
    }).join('') + '</select></span></label>';
  }

  /* ------------------------------------------------------------------
     5. Custom dessert inquiries
  ------------------------------------------------------------------ */
  var INQ_STOP = ['completed', 'declined'];
  function inqNext(q) { var n = nextStage(PC.INQUIRY_STAGES, q.stage, INQ_STOP); return n && n[0] !== 'declined' ? n : null; }
  function inqCard(q) {
    var nx = inqNext(q);
    return '<li class="card"><button type="button" class="card__open" data-act="inq-open" data-id="' + E(q.id) + '">' +
      '<span class="card__ref">' + E(q.ref) + (q.sample === false ? ' <span class="tag tag--web">From the website form</span>' : '') + '</span>' +
      '<strong class="card__name">' + E(q.customer.name || 'No name given') + '</strong>' +
      '<span class="card__line">' + E(q.occasion || 'Occasion not given') + ', ' + E(q.dessertName) + '</span>' +
      '<span class="card__line">Pickup ' + E(PC.fmtDate(q.pickupDate) || 'not set') + '</span>' +
      '<span class="card__line">Budget ' + E(q.budget || 'not given') + (q.quote && q.quote.amount ? ', quote ' + E(PC.money(q.quote.amount)) : '') + '</span></button>' +
      (nx ? '<button type="button" class="btn btn--sm card__next" data-act="inq-next" data-id="' + E(q.id) + '">Move to ' + E(nx[1]) + '</button>' : '') + '</li>';
  }
  views.inquiries = {
    render: function () {
      var s = PC.state, web = s.inquiries.filter(function (q) { return q.sample === false; }).length;
      return secHead('Custom desserts', plural(s.inquiries.length, 'inquiry', 'inquiries') + ' in the pipeline' + (web ? ', ' + web + ' from the website form' : '') + '. Open one to quote it, add notes and move it along.',
        '<a class="btn" href="custom-desserts.html" target="_blank" rel="noopener">Open the inquiry form' + ic('ext') + '<span class="sr"> (opens in a new tab)</span></a>') +
        boardHTML({ key: 'inq', name: 'Custom dessert pipeline', stages: PC.INQUIRY_STAGES, records: s.inquiries, card: inqCard });
    }
  };
  function moveInquiry(id, stage) {
    var q = byId(PC.state.inquiries, id);
    if (!q || q.stage === stage) { return; }
    var lab = label(PC.INQUIRY_STAGES, stage);
    PC.update(function () { q.stage = stage; }, q.ref + ' (' + (q.customer.name || 'customer') + ') moved to ' + lab, 'inquiry');
    toast(q.ref + ' moved to ' + lab + '.');
  }
  acts['inq-next'] = function (el) {
    var q = byId(PC.state.inquiries, el.getAttribute('data-id')), n = q ? inqNext(q) : null;
    if (n) { moveInquiry(q.id, n[0]); }
  };
  acts['inq-stage'] = function (el) { moveInquiry(drafts.inq.id, el.value); };
  function inqDraftFrom(q, keepNote) {
    return { id: q.id, amount: q.quote.amount, note: q.quote.note || '', qstatus: q.quote.status || 'none', pstatus: q.payment.status || 'none', invoice: q.payment.invoice || '', newNote: keepNote || '' };
  }
  function openInquiry(id) {
    var q0 = byId(PC.state.inquiries, id);
    if (!q0) { return; }
    if (layerOf('inq')) { closeLayer(layerOf('inq')); }
    q0.quote = q0.quote || { amount: '', status: 'none', note: '' }; q0.payment = q0.payment || { status: 'none', invoice: '' };
    drafts.inq = inqDraftFrom(q0); delete dirty.inq;
    openLayer({
      kind: 'drawer', form: 'inq',
      title: function () { var q = byId(PC.state.inquiries, id); return q ? q.ref + ', ' + (q.customer.name || 'no name given') : 'Inquiry'; },
      sync: function (L, remote) {
        if (!byId(PC.state.inquiries, id)) { closeLayer(L); return; }
        if (!(remote && typingIn(L.box))) { L.render(); }
      },
      body: function () {
        var s = PC.state, q = byId(s.inquiries, id);
        if (!q) { return ''; }
        if (!dirty.inq) { drafts.inq = inqDraftFrom(q, drafts.inq ? drafts.inq.newNote : ''); }
        var d = drafts.inq, F = Fields(d), nx = inqNext(q), h = '';
        var dessert = byId(PC.DESSERTS, q.dessert), choiceRows = [];
        Object.keys(q.choices || {}).forEach(function (k) {
          var fdef = dessert ? dessert.fields.filter(function (x) { return x.k === k; })[0] : null;
          choiceRows.push([fdef ? fdef.label : k, q.choices[k]]);
        });
        h += '<div class="dstage"><p class="dstage__tags">' + (q.sample === false ? '<span class="tag tag--web">From the website form</span>' : '<span class="tag">Sample record</span>') +
          '<span class="meta">Received ' + E(PC.stamp(q.createdAt)) + '</span></p><div class="dstage__row">' + stageSelect(PC.INQUIRY_STAGES, q.stage, 'inq-stage') +
          (nx ? '<button type="button" class="btn" data-act="inq-next" data-id="' + E(q.id) + '">Move to ' + E(nx[1]) + '</button>' : '') + '</div></div>';
        h += '<section class="dsec"><h3>Customer</h3>' + dl([['Name', q.customer.name], ['Email', q.customer.email], ['Phone', q.customer.phone], ['Preferred contact', q.customer.prefer]]) + '</section>';
        h += '<section class="dsec"><h3>What they asked for</h3>' + dl([['Occasion', q.occasion], ['Requested dessert', q.dessertName]].concat(choiceRows).concat([
          ['Event date', PC.fmtDate(q.eventDate, { year: true })], ['Pickup date', PC.fmtDate(q.pickupDate, { year: true })], ['Serving quantity', q.servings], ['Guest count', q.guests],
          ['Flavor preferences', q.flavors], ['Colours', q.colors], ['Theme', q.theme], ['Message on the dessert', q.message], ['Dietary notes', q.dietary], ['Additional notes', q.notes], ['Estimated budget', q.budget]])) + '</section>';
        h += '<section class="dsec"><h3>Inspiration images</h3>';
        h += (q.images && q.images.length) ? '<ul class="thumbs">' + q.images.map(function (im, i) {
          var nm = (im && im.name) || ('Image ' + (i + 1));
          return '<li>' + (im && im.data ? '<img src="' + E(im.data) + '" alt="Inspiration image: ' + E(nm) + '">' : '<span class="thumbs__file">' + E(nm) + '</span>') + '</li>';
        }).join('') + '</ul>' : '<p class="meta">None attached.</p>';
        h += '</section>';
        h += '<section class="dsec"><h3>Quote and payment</h3>' + errBox('inq') + '<div class="grid2">' +
          F.text('amount', 'Quote amount in dollars', { type: 'number', min: '0', step: '1', inputmode: 'decimal' }) +
          F.sel('qstatus', 'Quote status', [['none', 'No quote yet'], ['draft', 'Draft'], ['sent', 'Sent'], ['accepted', 'Accepted']]) + '</div>' +
          F.area('note', 'Quote note', { rows: 2 }) + '<div class="grid2">' +
          F.sel('pstatus', 'Payment status', [['none', 'Nothing due yet'], ['pending', 'Pending'], ['deposit', 'Deposit paid'], ['paid', 'Paid in full']]) +
          F.text('invoice', 'Square invoice link', { type: 'url', ph: 'https://' }) + '</div>' +
          '<div class="btnrow"><button type="button" class="btn" data-act="inq-quote" data-v="draft">Prepare quote</button><button type="button" class="btn" data-act="inq-quote" data-v="sent">Mark quote sent</button></div>' +
          '<p class="note">These buttons only change the status here. No email, invoice or payment request leaves this demonstration.</p></section>';
        h += '<section class="dsec"><h3>Internal notes</h3>';
        h += (q.internalNotes && q.internalNotes.length) ? '<ul class="notes">' + q.internalNotes.map(function (n) { return '<li><span class="meta">' + E(PC.stamp(n.at)) + '</span><p>' + E(n.text) + '</p></li>'; }).join('') + '</ul>' : '<p class="meta">No notes yet.</p>';
        h += F.area('newNote', 'Add a note for the team', { rows: 2 }) + '<button type="button" class="btn" data-act="inq-note">Add note</button></section>';
        var task = s.tasks.filter(function (t) { return t.linked === q.id; })[0], evt = s.events.filter(function (e) { return e.linked === q.id && e.type === 'pickup'; })[0];
        h += '<section class="dsec"><h3>Production</h3><div class="btnrow">' +
          (task ? '<a class="btn" href="#prep" data-act="inq-goto" data-v="prep">On the prep board: ' + E(label(PC.PREP_STAGES, task.stage)) + '</a>' : '<button type="button" class="btn" data-act="inq-task">Add to prep board</button>') +
          (evt ? '<a class="btn" href="#calendar" data-act="inq-goto" data-v="calendar">Pickup on the calendar: ' + E(PC.fmtDate(evt.date)) + '</a>' : '<button type="button" class="btn" data-act="inq-event">Add pickup to calendar</button>') +
          '</div></section>';
        return h;
      },
      foot: function () { return '<button type="button" class="btn" data-act="layer-close">Close</button><button type="button" class="btn btn--primary" data-act="inq-save">Save quote and payment</button>'; }
    });
  }
  acts['inq-open'] = function (el) { openInquiry(el.getAttribute('data-id')); };
  acts['inq-goto'] = function (el) {
    var L = topLayer(); if (L) { L.opener = null; L.openerKey = null; }
    closeAllLayers();
    go(el.getAttribute('data-v'));
  };
  function saveQuote(status) {
    var d = drafts.inq, q = byId(PC.state.inquiries, d.id), L = layerOf('inq');
    if (!q) { return false; }
    var amt = String(d.amount == null ? '' : d.amount).trim();
    if (amt !== '' && (isNaN(parseFloat(amt)) || parseFloat(amt) < 0)) { showErr(L, 'inq', 'The quote amount has to be a number.', 'amount'); return false; }
    if (status && amt === '') { showErr(L, 'inq', 'Enter a quote amount first.', 'amount'); return false; }
    var st = status || d.qstatus, text;
    delete dirty.inq;
    PC.update(function () {
      q.quote = { amount: amt === '' ? '' : String(parseFloat(amt)), status: st, note: (d.note || '').trim() };
      q.payment = { status: d.pstatus, invoice: (d.invoice || '').trim() };
      if (status === 'draft' && ['new', 'reviewing', 'awaiting'].indexOf(q.stage) >= 0) { q.stage = 'quoted'; }
    }, q.ref + (status === 'draft' ? ': quote prepared (' + PC.money(amt) + '), not sent' : status === 'sent' ? ': quote marked as sent' : ': quote and payment details saved'), 'inquiry');
    text = SAVED_NOEMAIL;
    toast(text);
    return true;
  }
  acts['inq-quote'] = function (el) { saveQuote(el.getAttribute('data-v')); };
  acts['inq-save'] = function () { saveQuote(null); };
  acts['inq-note'] = function () {
    var d = drafts.inq, q = byId(PC.state.inquiries, d.id), text = (d.newNote || '').trim();
    if (!q) { return; }
    if (!text) { toast('Type a note first.'); var f = $('[data-bind="newNote"]', layerOf('inq').box); if (f) { f.focus(); } return; }
    d.newNote = '';
    PC.update(function () { q.internalNotes = q.internalNotes || []; q.internalNotes.push({ at: PC.now(), text: text }); }, 'Internal note added to ' + q.ref, 'inquiry');
    toast('Note added to ' + q.ref + '.');
  };
  acts['inq-task'] = function () {
    var q = byId(PC.state.inquiries, drafts.inq.id);
    if (!q) { return; }
    PC.update(function (s) {
      s.tasks.push({ id: PC.uid('t'), title: q.dessertName + ' for ' + (q.customer.name || q.ref), stage: 'ingredients', due: q.pickupDate || '', assignee: PC.STAFF[0], linked: q.id, notes: q.message ? 'Message: ' + q.message : '' });
    }, q.ref + ' added to the prep board', 'prep');
    toast('Added to the prep board under Ingredients Needed.');
  };
  acts['inq-event'] = function () {
    var q = byId(PC.state.inquiries, drafts.inq.id);
    if (!q) { return; }
    if (!q.pickupDate) { toast('This inquiry has no pickup date yet.'); return; }
    PC.update(function (s) {
      s.events.push({ id: PC.uid('e'), type: 'pickup', title: 'Pickup: ' + q.dessertName + ' for ' + (q.customer.name || q.ref), date: q.pickupDate, time: '', notes: q.ref, linked: q.id });
    }, 'Pickup for ' + q.ref + ' added to the calendar', 'calendar');
    toast('Pickup added to the calendar on ' + PC.fmtDate(q.pickupDate) + '.');
  };

  /* ------------------------------------------------------------------
     month grid shared by the catering calendar and the production calendar
  ------------------------------------------------------------------ */
  function monthCells(ym) {
    var p = ym.split('-'), first = new Date(+p[0], +p[1] - 1, 1, 12), cells = [], i, d;
    for (i = 0; i < 42; i++) { d = new Date(first); d.setDate(1 - first.getDay() + i); cells.push(PC.ymd(d)); }
    if (cells[35].slice(0, 7) !== ym) { cells.length = 35; }
    if (cells[28].slice(0, 7) !== ym) { cells.length = 28; }
    return cells;
  }
  function addMonth(ym, n) { var p = ym.split('-'), d = new Date(+p[0], +p[1] - 1 + n, 1, 12); return PC.ymd(d).slice(0, 7); }
  function monthTitle(ym) { var p = ym.split('-'); return PC.MON[+p[1] - 1] + ' ' + p[0]; }
  /* o: ym, items(ymd) -> [{cls, text, act, id}], compact, sel, selAct, dayAct, dayLabel, moreAct */
  function monthGrid(o) {
    var t = today(), h = '<div class="mgrid' + (o.compact ? ' mgrid--compact' : '') + '"><div class="mgrid__dow" aria-hidden="true">' +
      ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d) { return '<span>' + (o.compact ? d.charAt(0) : d) + '</span>'; }).join('') + '</div><div class="mgrid__cells">';
    monthCells(o.ym).forEach(function (day) {
      var items = o.items(day), out = day.slice(0, 7) !== o.ym, num = +day.slice(8);
      var cls = 'mcell' + (out ? ' is-out' : '') + (day === t ? ' is-today' : '');
      if (o.compact) {
        h += '<button type="button" class="' + cls + ' mcell--b" data-act="' + o.selAct + '" data-v="' + day + '" aria-pressed="' + (o.sel === day) + '" aria-label="' + E(PC.fmtDate(day)) + ', ' + (items.length ? plural(items.length, 'event') : 'nothing scheduled') + '">' +
          '<span class="mcell__num">' + num + '</span><span class="dots">' + items.slice(0, 4).map(function (it) { return '<i class="dot ' + it.cls + '"></i>'; }).join('') + '</span></button>';
      } else {
        h += '<div class="' + cls + '">' + (o.dayAct ? '<button type="button" class="mcell__d" data-act="' + o.dayAct + '" data-v="' + day + '" aria-label="' + E(o.dayLabel) + ' ' + E(PC.fmtDate(day)) + '" title="' + E(o.dayLabel) + ' ' + E(PC.fmtDate(day)) + '">' + num + '</button>' : '<span class="mcell__d">' + num + '</span>') +
          '<ul class="mcell__list">' + items.slice(0, 3).map(function (it) {
            return '<li><button type="button" class="evchip ' + it.cls + '" data-act="' + it.act + '" data-id="' + E(it.id) + '" data-k="mg-' + E(it.id) + '"><span>' + E(it.text) + '</span></button></li>';
          }).join('') + (items.length > 3 && o.moreAct ? '<li><button type="button" class="evmore" data-act="' + o.moreAct + '" data-v="' + day + '">' + (items.length - 3) + ' more</button></li>' : '') + '</ul></div>';
      }
    });
    return h + '</div></div>';
  }

  /* ------------------------------------------------------------------
     6. Catering
  ------------------------------------------------------------------ */
  var CAT_STOP = ['completed', 'declined'];
  function catNext(q) { var n = nextStage(PC.CATERING_STAGES, q.stage, CAT_STOP); return n && n[0] !== 'declined' ? n : null; }
  function setupName(q) { return PC.SETUPS[q.setup] ? PC.SETUPS[q.setup].name : (q.setup || 'Setup not chosen'); }
  function catCard(q) {
    var nx = catNext(q);
    return '<li class="card"><button type="button" class="card__open" data-act="cat-open" data-id="' + E(q.id) + '">' +
      '<span class="card__ref">' + E(q.ref) + (q.sample === false ? ' <span class="tag tag--web">From the website form</span>' : '') + '</span>' +
      '<strong class="card__name">' + E(q.customer.name || 'No name given') + '</strong>' +
      '<span class="card__line">' + E(setupName(q)) + ', ' + E(q.occasion || 'occasion not given') + '</span>' +
      '<span class="card__line">' + E(PC.fmtDate(q.eventDate) || 'Date not set') + (q.startTime ? ' at ' + E(PC.fmtHM(q.startTime)) : '') + '</span>' +
      '<span class="card__line">' + (q.guests ? E(q.guests) + ' guests' : 'Guest count not given') + (q.staff && q.staff.length ? ', staff: ' + E(q.staff.join(', ')) : '') + '</span></button>' +
      (nx ? '<button type="button" class="btn btn--sm card__next" data-act="cat-next" data-id="' + E(q.id) + '">Move to ' + E(nx[1]) + '</button>' : '') + '</li>';
  }
  views.catering = {
    render: function () {
      var s = PC.state, v = ui.cat.view;
      var h = secHead('Catering', 'Canyon Cooler, Ice Cream Crocks, Umbrella Cart and space rentals, from first request to event day.',
        '<div class="seg seg--view" role="group" aria-label="Catering view">' +
        '<button type="button" class="seg__b" data-act="cat-view" data-v="pipeline" aria-pressed="' + (v === 'pipeline') + '"><span>Pipeline</span></button>' +
        '<button type="button" class="seg__b" data-act="cat-view" data-v="calendar" aria-pressed="' + (v === 'calendar') + '"><span>Calendar</span></button></div>');
      if (v === 'pipeline') { return h + boardHTML({ key: 'cat', name: 'Catering pipeline', stages: PC.CATERING_STAGES, records: s.catering, card: catCard }); }
      var ym = ui.cat.month, phone = isPhone();
      function on(day) {
        return s.catering.filter(function (q) { return q.eventDate === day; }).map(function (q) { return { cls: 'ev--catering' + (q.stage === 'declined' ? ' is-off' : ''), text: setupName(q) + ': ' + (q.customer.name || q.ref), act: 'cat-open', id: q.id }; });
      }
      h += '<div class="calbar"><div class="calbar__nav"><button type="button" class="iconbtn" data-act="cat-month" data-v="-1" aria-label="Previous month">' + ic('left') + '</button>' +
        '<button type="button" class="btn btn--sm" data-act="cat-month" data-v="0">This month</button>' +
        '<button type="button" class="iconbtn" data-act="cat-month" data-v="1" aria-label="Next month">' + ic('right') + '</button></div><h2 class="calbar__t" aria-live="polite">' + E(monthTitle(ym)) + '</h2></div>';
      h += '<div class="panel calpanel">' + monthGrid({ ym: ym, items: on, compact: phone, sel: ui.cat.sel, selAct: 'cat-sel', moreAct: null }) + '</div>';
      var list = s.catering.filter(function (q) { return phone ? q.eventDate === ui.cat.sel : String(q.eventDate || '').slice(0, 7) === ym; }).sort(function (a, b) { return a.eventDate < b.eventDate ? -1 : 1; });
      h += '<section class="panel"><header class="panel__head"><h2>' + (phone ? E(PC.fmtDate(ui.cat.sel)) : 'Events in ' + E(monthTitle(ym))) + '</h2></header>';
      h += list.length ? '<ul class="rows">' + list.map(function (q) {
        return '<li><button type="button" class="rowbtn" data-act="cat-open" data-id="' + E(q.id) + '" data-k="catlist-' + E(q.id) + '"><span class="datechip"><span>' + E(PC.fmtDate(q.eventDate)) + '</span><span class="meta">' + E(PC.fmtHM(q.startTime) || 'Time not set') + '</span></span>' +
          '<span class="rowbtn__main"><strong>' + E(setupName(q)) + ', ' + E(q.customer.name) + '</strong><span class="meta">' + E(q.location || 'Location not given') + '</span></span><span class="tag">' + E(label(PC.CATERING_STAGES, q.stage)) + '</span></button></li>';
      }).join('') + '</ul>' : '<p class="empty">' + (phone ? 'No catering on this day.' : 'No catering events this month.') + '</p>';
      return h + '</section>';
    }
  };
  acts['cat-view'] = function (el) { ui.cat.view = el.getAttribute('data-v'); render(); };
  acts['cat-month'] = function (el) { var n = +el.getAttribute('data-v'); ui.cat.month = n ? addMonth(ui.cat.month, n) : today().slice(0, 7); if (!n) { ui.cat.sel = today(); } render(); };
  acts['cat-sel'] = function (el) { ui.cat.sel = el.getAttribute('data-v'); ui.cat.month = ui.cat.sel.slice(0, 7); render(); };
  function moveCatering(id, stage) {
    var q = byId(PC.state.catering, id);
    if (!q || q.stage === stage) { return; }
    var lab = label(PC.CATERING_STAGES, stage);
    PC.update(function () { q.stage = stage; }, q.ref + ' (' + (q.customer.name || 'customer') + ') moved to ' + lab, 'catering');
    toast(q.ref + ' moved to ' + lab + '.');
  }
  acts['cat-next'] = function (el) { var q = byId(PC.state.catering, el.getAttribute('data-id')), n = q ? catNext(q) : null; if (n) { moveCatering(q.id, n[0]); } };
  acts['cat-stage'] = function (el) { moveCatering(drafts.cat.id, el.value); };
  acts['cat-done'] = function () { moveCatering(drafts.cat.id, 'completed'); };
  function catDraftFrom(q) {
    return { id: q.id, pkg: q.pkg || '', amount: (q.quote && q.quote.amount) || '', qstatus: (q.quote && q.quote.status) || 'none', deposit: q.deposit || 'none', notes: q.notes || '', prep: q.prep || '', staff: (q.staff || []).slice(), invoice: q.invoice || '' };
  }
  function openCatering(id) {
    var q0 = byId(PC.state.catering, id);
    if (!q0) { return; }
    if (layerOf('cat')) { closeLayer(layerOf('cat')); }
    drafts.cat = catDraftFrom(q0); delete dirty.cat;
    openLayer({
      kind: 'drawer', form: 'cat',
      title: function () { var q = byId(PC.state.catering, id); return q ? q.ref + ', ' + (q.customer.name || 'no name given') : 'Catering request'; },
      sync: function (L, remote) {
        if (!byId(PC.state.catering, id)) { closeLayer(L); return; }
        if (!(remote && typingIn(L.box))) { L.render(); }
      },
      body: function () {
        var q = byId(PC.state.catering, id);
        if (!q) { return ''; }
        if (!dirty.cat) { drafts.cat = catDraftFrom(q); }
        var d = drafts.cat, F = Fields(d), nx = catNext(q), h = '';
        h += '<div class="dstage"><p class="dstage__tags">' + (q.sample === false ? '<span class="tag tag--web">From the website form</span>' : '<span class="tag">Sample record</span>') + '<span class="meta">Received ' + E(PC.stamp(q.createdAt)) + '</span></p>' +
          '<div class="dstage__row">' + stageSelect(PC.CATERING_STAGES, q.stage, 'cat-stage') +
          (nx ? '<button type="button" class="btn" data-act="cat-next" data-id="' + E(q.id) + '">Move to ' + E(nx[1]) + '</button>' : '') +
          (q.stage !== 'completed' ? '<button type="button" class="btn" data-act="cat-done">Mark completed</button>' : '') + '</div></div>';
        h += '<section class="dsec"><h3>Customer</h3>' + dl([['Name', q.customer.name], ['Email', q.customer.email], ['Phone', q.customer.phone], ['Preferred contact', q.customer.prefer]]) + '</section>';
        h += '<section class="dsec"><h3>The event</h3>' + dl([['Occasion', q.occasion], ['Setup', setupName(q)], ['Event date', PC.fmtDate(q.eventDate, { year: true })], ['Start time', PC.fmtHM(q.startTime)], ['Hours', q.hours],
          ['Guest count', q.guests], ['Requested flavors', q.flavors], ['Staffed service', q.staffed ? 'Yes, staffed' : 'No, self-serve'], ['Location', q.location]]) + '</section>';
        h += '<section class="dsec"><h3>Proposal and payment</h3>' + errBox('cat') + F.text('pkg', 'Proposed package') + '<div class="grid2">' +
          F.text('amount', 'Quote amount in dollars', { type: 'number', min: '0', step: '1', inputmode: 'decimal' }) +
          F.sel('qstatus', 'Quote status', [['none', 'No quote yet'], ['draft', 'Draft'], ['sent', 'Sent'], ['accepted', 'Accepted']]) +
          F.sel('deposit', 'Rental fee status', [['none', 'Not requested'], ['requested', 'Requested'], ['paid', 'Paid']]) +
          F.text('invoice', 'Invoice link', { type: 'url', ph: 'https://' }) + '</div>' +
          '<p class="note">Saving records the status here. No quote, invoice or payment request is sent from this demonstration.</p></section>';
        h += '<section class="dsec"><h3>Event day</h3>' + F.area('notes', 'Event notes', { rows: 3 }) + F.area('prep', 'Preparation requirements', { rows: 3 }) +
          '<fieldset class="fset"><legend>Staff assignments</legend><div class="chkrow">' + PC.STAFF.map(function (st) { return F.arr('staff', st, st); }).join('') + '</div></fieldset></section>';
        return h;
      },
      foot: function () { return '<button type="button" class="btn" data-act="layer-close">Close</button><button type="button" class="btn btn--primary" data-act="cat-save">Save catering details</button>'; }
    });
  }
  acts['cat-open'] = function (el) { openCatering(el.getAttribute('data-id')); };
  acts['cat-save'] = function () {
    var d = drafts.cat, q = byId(PC.state.catering, d.id), L = layerOf('cat');
    if (!q) { return; }
    var amt = String(d.amount == null ? '' : d.amount).trim();
    if (amt !== '' && (isNaN(parseFloat(amt)) || parseFloat(amt) < 0)) { showErr(L, 'cat', 'The quote amount has to be a number.', 'amount'); return; }
    delete dirty.cat;
    PC.update(function () {
      q.pkg = (d.pkg || '').trim(); q.quote = { amount: amt === '' ? '' : String(parseFloat(amt)), status: d.qstatus }; q.deposit = d.deposit;
      q.notes = (d.notes || '').trim(); q.prep = (d.prep || '').trim(); q.staff = PC.STAFF.filter(function (st) { return d.staff.indexOf(st) >= 0; }); q.invoice = (d.invoice || '').trim();
    }, q.ref + ': catering details saved' + (d.staff.length ? ' (staff: ' + d.staff.join(', ') + ')' : ''), 'catering');
    toast(SAVED_NOEMAIL);
  };

  /* ------------------------------------------------------------------
     7. Production calendar
  ------------------------------------------------------------------ */
  function addDays(ymd, n) { return PC.dayAdd(n, PC.parseYmd(ymd)); }
  function weekStart(ymd) { return addDays(ymd, -PC.parseYmd(ymd).getDay()); }
  function evSort(a, b) { return (a.date + (a.time || '00:00')) < (b.date + (b.time || '00:00')) ? -1 : 1; }
  function calEvents(day) { return PC.state.events.filter(function (e) { return e.date === day && !ui.cal.off[e.type]; }).sort(evSort); }
  function evRow(e) {
    return '<li><button type="button" class="evrow ev--' + E(e.type) + '" data-act="ev-edit" data-id="' + E(e.id) + '"><span class="evrow__time">' + E(PC.fmtHM(e.time) || 'All day') + '</span>' +
      '<span class="evrow__main"><strong>' + E(e.title) + '</strong><span class="meta">' + E(PC.EVENT_TYPES[e.type] || e.type) + (e.notes ? '. ' + E(e.notes) : '') + '</span></span></button></li>';
  }
  function agenda(day) {
    var list = calEvents(day);
    return '<section class="panel agenda"><header class="panel__head"><h2>' + E(PC.fmtDate(day, { year: true })) + '</h2>' +
      '<button type="button" class="btn btn--sm" data-act="ev-add-on" data-v="' + day + '" data-k="agenda-add">' + ic('plus') + 'Add event on this day</button></header>' +
      (list.length ? '<ul class="evlist">' + list.map(evRow).join('') + '</ul>' : '<p class="empty">Nothing scheduled.</p>') + '</section>';
  }
  views.calendar = {
    render: function () {
      var c = ui.cal, phone = isPhone(), s = PC.state, title, h;
      var ws = weekStart(c.date), we = addDays(ws, 6);
      if (c.view === 'month') { title = monthTitle(c.date.slice(0, 7)); }
      else if (c.view === 'week') { title = PC.fmtDate(ws, { dow: false }) + ' to ' + PC.fmtDate(we, { dow: false, year: true }); }
      else { title = PC.fmtDate(c.date, { year: true }); }
      h = secHead('Production calendar', 'Pickups, catering, flavor launches, prep reminders, promotions and closures in one place.',
        '<button type="button" class="btn btn--primary" data-act="ev-add-on" data-v="' + (c.view === 'month' ? c.sel : c.date) + '" data-k="cal-add">' + ic('plus') + 'Add event</button>');
      h += '<div class="calbar"><div class="calbar__nav"><button type="button" class="iconbtn" data-act="cal-nav" data-v="-1" aria-label="Previous ' + c.view + '">' + ic('left') + '</button>' +
        '<button type="button" class="btn btn--sm" data-act="cal-nav" data-v="0">Today</button>' +
        '<button type="button" class="iconbtn" data-act="cal-nav" data-v="1" aria-label="Next ' + c.view + '">' + ic('right') + '</button></div>' +
        '<h2 class="calbar__t" aria-live="polite">' + E(title) + '</h2>' +
        '<div class="seg seg--view" role="group" aria-label="Calendar view">' + [['day', 'Day'], ['week', 'Week'], ['month', 'Month']].map(function (v) {
          return '<button type="button" class="seg__b" data-act="cal-view" data-v="' + v[0] + '" aria-pressed="' + (c.view === v[0]) + '"><span>' + v[1] + '</span></button>';
        }).join('') + '</div></div>';
      h += '<div class="legend" role="group" aria-label="Show or hide event types">' + Object.keys(PC.EVENT_TYPES).map(function (t) {
        var n = s.events.filter(function (e) { return e.type === t; }).length;
        return '<button type="button" class="legend__b" data-act="cal-type" data-v="' + t + '" aria-pressed="' + (!c.off[t]) + '"><i class="dot ev--' + t + '"></i>' + E(PC.EVENT_TYPES[t]) + ' <span class="chip__n">' + n + '</span></button>';
      }).join('') + '</div>';

      if (c.view === 'month') {
        h += '<div class="panel calpanel">' + monthGrid({
          ym: c.date.slice(0, 7), compact: phone, sel: c.sel, selAct: 'cal-sel', dayAct: 'ev-add-on', dayLabel: 'Add an event on', moreAct: 'cal-day',
          items: function (day) { return calEvents(day).map(function (e) { return { cls: 'ev--' + e.type, text: (e.time ? PC.fmtHM(e.time) + ' ' : '') + e.title, act: 'ev-edit', id: e.id }; }); }
        }) + '</div>';
        if (phone) { h += agenda(c.sel); }
        else { h += '<p class="meta calhint">Click a day number to add an event on that day. Click an event to edit it.</p>'; }
      } else if (c.view === 'week') {
        h += '<div class="week">';
        for (var i = 0; i < 7; i++) {
          var day = addDays(ws, i), list = calEvents(day);
          h += '<section class="wcol' + (day === today() ? ' is-today' : '') + '"><header class="wcol__head"><button type="button" class="wcol__day" data-act="cal-day" data-v="' + day + '" aria-label="Open ' + E(PC.fmtDate(day)) + ' in day view"><span>' + PC.DOW[PC.parseYmd(day).getDay()].slice(0, 3) + '</span><strong>' + (+day.slice(8)) + '</strong></button></header>' +
            (list.length ? '<ul class="wcol__list">' + list.map(function (e) {
              return '<li><button type="button" class="evchip evchip--tall ev--' + E(e.type) + '" data-act="ev-edit" data-id="' + E(e.id) + '"><span class="evchip__time">' + E(PC.fmtHM(e.time) || 'All day') + '</span>' + E(e.title) + '</button></li>';
            }).join('') + '</ul>' : '<p class="wcol__none">Nothing</p>') +
            '<button type="button" class="wcol__add" data-act="ev-add-on" data-v="' + day + '" aria-label="Add an event on ' + E(PC.fmtDate(day)) + '">' + ic('plus') + 'Add</button></section>';
        }
        h += '</div>';
      } else {
        h += agenda(c.date);
      }
      return h;
    }
  };
  acts['cal-view'] = function (el) { ui.cal.view = el.getAttribute('data-v'); if (ui.cal.view === 'month') { ui.cal.sel = ui.cal.date; } render(); };
  acts['cal-nav'] = function (el) {
    var n = +el.getAttribute('data-v'), c = ui.cal;
    if (!n) { c.date = today(); }
    else if (c.view === 'month') { c.date = addMonth(c.date.slice(0, 7), n) + '-01'; }
    else { c.date = addDays(c.date, c.view === 'week' ? 7 * n : n); }
    c.sel = c.date;
    render();
  };
  acts['cal-sel'] = function (el) { ui.cal.sel = el.getAttribute('data-v'); ui.cal.date = ui.cal.sel; render(); };
  acts['cal-day'] = function (el) { ui.cal.date = el.getAttribute('data-v'); ui.cal.sel = ui.cal.date; ui.cal.view = 'day'; render(); var h = $('.calbar__t', viewEl); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } };
  acts['cal-type'] = function (el) { var t = el.getAttribute('data-v'); if (ui.cal.off[t]) { delete ui.cal.off[t]; } else { ui.cal.off[t] = true; } render(); };
  function openEvent(id, date) {
    var e = id ? byId(PC.state.events, id) : null;
    var d = e ? clone(e) : { id: '', type: 'pickup', title: '', date: date || today(), time: '', notes: '', linked: '' };
    drafts.event = d; delete dirty.event;
    openLayer({
      kind: 'dialog', form: 'event', title: e ? 'Edit event' : 'Add an event',
      body: function () {
        var F = Fields(d), q = d.linked ? (byId(PC.state.inquiries, d.linked) || byId(PC.state.catering, d.linked)) : null;
        return errBox('event') + F.sel('type', 'Type', pairs(PC.EVENT_TYPES)) + F.text('title', 'Title', { req: true, auto: !e }) +
          '<div class="grid2">' + F.text('date', 'Date', { type: 'date', req: true }) + F.text('time', 'Time (optional)', { type: 'time' }) + '</div>' + F.area('notes', 'Notes', { rows: 3 }) +
          (q ? '<p class="readonly"><span class="fld__l">Linked record</span><span>' + E(q.ref) + ', ' + E(q.customer.name) + '</span></p>' : '');
      },
      foot: function () {
        return (e ? '<button type="button" class="btn btn--danger btn--left" data-act="ev-delete" data-id="' + E(e.id) + '">Delete</button>' : '') +
          '<button type="button" class="btn" data-act="layer-close">Cancel</button><button type="button" class="btn btn--primary" data-act="ev-save">Save event</button>';
      }
    });
  }
  acts['ev-add-on'] = function (el) { openEvent(null, el.getAttribute('data-v')); };
  acts['ev-edit'] = function (el) { openEvent(el.getAttribute('data-id')); };
  acts['ev-save'] = function () {
    var d = drafts.event, L = layerOf('event'), title = (d.title || '').trim();
    if (!title) { showErr(L, 'event', 'Give the event a title.', 'title'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) { showErr(L, 'event', 'Choose a date for the event.', 'date'); return; }
    var existing = d.id ? byId(PC.state.events, d.id) : null;
    PC.update(function (s) {
      var e = existing;
      if (!e) { e = { id: PC.uid('e'), linked: d.linked || '' }; s.events.push(e); }
      e.type = d.type; e.title = title; e.date = d.date; e.time = d.time || ''; e.notes = (d.notes || '').trim();
    }, (existing ? 'Calendar event edited: ' : 'Calendar event added: ') + title + ' (' + PC.fmtDate(d.date) + ')', 'calendar');
    ui.cal.sel = d.date;
    closeLayer(L);
    render();
    toast('Event saved for ' + PC.fmtDate(d.date) + '.');
  };
  acts['ev-delete'] = function (el) {
    var id = el.getAttribute('data-id'), e = byId(PC.state.events, id);
    if (!e) { return; }
    confirmDialog({ title: 'Delete this event?', text: '"' + e.title + '" comes off the production calendar.', yes: 'Delete event', danger: true }, function () {
      var L = layerOf('event'); if (L) { closeLayer(L); }
      PC.update(function (s) { s.events = s.events.filter(function (x) { return x.id !== id; }); }, 'Calendar event deleted: ' + e.title, 'calendar');
      toast('Event deleted.');
    });
  };

  /* ------------------------------------------------------------------
     8. Prep board
  ------------------------------------------------------------------ */
  function taskOverdue(t) { return !!t.due && t.due < today() && t.stage !== 'ready' && t.stage !== 'pickedup'; }
  function taskCard(t) {
    var s = PC.state, pv = prevStage(PC.PREP_STAGES, t.stage), nx = nextStage(PC.PREP_STAGES, t.stage, []);
    var link = t.linked ? (byId(s.inquiries, t.linked) || byId(s.catering, t.linked)) : null, over = taskOverdue(t);
    return '<li class="card card--task' + (over ? ' is-overdue' : '') + '" draggable="true" data-task="' + E(t.id) + '">' +
      '<div class="card__body"><strong class="card__name">' + E(t.title) + '</strong>' +
      '<span class="card__line">' + (t.due ? 'Due ' + E(PC.fmtDate(t.due)) : 'No due date') + (over ? ' <span class="tag tag--over">' + ic('warn') + 'Overdue</span>' : '') + '</span>' +
      (t.notes ? '<span class="card__line card__notes">' + E(t.notes) + '</span>' : '') +
      (link ? '<button type="button" class="link card__link" data-act="task-link" data-id="' + E(link.id) + '" data-k="tlink-' + E(t.id) + '">' + (/^q/.test(link.id) ? 'Order ' : 'Catering ') + E(link.ref) + ', ' + E(link.customer.name) + '</button>' : '') + '</div>' +
      '<label class="card__assign"><span class="fld__l">Assigned to</span><span class="selwrap"><select data-change="task-assign" data-id="' + E(t.id) + '" aria-label="Assignee for ' + E(t.title) + '">' +
      (PC.STAFF.indexOf(t.assignee) < 0 ? '<option value="' + E(t.assignee || '') + '" selected>' + E(t.assignee || 'Nobody yet') + '</option>' : '') +
      PC.STAFF.map(function (st) { return '<option' + (st === t.assignee ? ' selected' : '') + '>' + E(st) + '</option>'; }).join('') + '</select></span></label>' +
      '<div class="card__tools">' +
      '<button type="button" class="iconbtn" data-act="task-move" data-v="prev" data-id="' + E(t.id) + '"' + (pv ? ' aria-label="Move ' + E(t.title) + ' back to ' + E(pv[1]) + '" title="Back to ' + E(pv[1]) + '"' : ' aria-label="Already in the first stage" aria-disabled="true"') + '>' + ic('left') + '</button>' +
      '<button type="button" class="iconbtn" data-act="task-move" data-v="next" data-id="' + E(t.id) + '"' + (nx ? ' aria-label="Move ' + E(t.title) + ' on to ' + E(nx[1]) + '" title="On to ' + E(nx[1]) + '"' : ' aria-label="Already in the last stage" aria-disabled="true"') + '>' + ic('right') + '</button>' +
      '<button type="button" class="iconbtn" data-act="task-edit" data-id="' + E(t.id) + '" aria-label="Edit ' + E(t.title) + '" title="Edit">' + ic('edit') + '</button>' +
      '<button type="button" class="iconbtn iconbtn--danger" data-act="task-delete" data-id="' + E(t.id) + '" aria-label="Delete ' + E(t.title) + '" title="Delete">' + ic('trash') + '</button></div></li>';
  }
  views.prep = {
    render: function () {
      var s = PC.state, tasks = s.tasks.slice().sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; });
      var over = tasks.filter(taskOverdue).length;
      return secHead('Prep board', plural(tasks.length, 'task') + (over ? ', ' + over + ' overdue' : '') + '. Move a card with its arrow buttons' + (isPhone() ? '.' : ', or drag it to another column.'),
        '<button type="button" class="btn btn--primary" data-act="task-add">' + ic('plus') + 'New prep task</button>') +
        '<p class="note note--line">A planning aid for the demonstration, not a food safety or allergen management system.</p>' +
        boardHTML({ key: 'prep', name: 'Prep board', stages: PC.PREP_STAGES, records: tasks, card: taskCard });
    }
  };
  function moveTask(id, stage) {
    var t = byId(PC.state.tasks, id);
    if (!t || t.stage === stage || !PC.PREP_STAGES.some(function (st) { return st[0] === stage; })) { return; }
    var lab = label(PC.PREP_STAGES, stage);
    PC.update(function () { t.stage = stage; }, 'Prep: "' + t.title + '" moved to ' + lab, 'prep');
    toast('"' + t.title + '" moved to ' + lab + '.');
  }
  acts['task-move'] = function (el) {
    var t = byId(PC.state.tasks, el.getAttribute('data-id'));
    if (!t) { return; }
    var to = el.getAttribute('data-v') === 'prev' ? prevStage(PC.PREP_STAGES, t.stage) : nextStage(PC.PREP_STAGES, t.stage, []);
    if (to) { moveTask(t.id, to[0]); }
  };
  acts['task-assign'] = function (el) {
    var t = byId(PC.state.tasks, el.getAttribute('data-id')), who = el.value;
    if (!t || t.assignee === who) { return; }
    PC.update(function () { t.assignee = who; }, 'Prep: "' + t.title + '" assigned to ' + who, 'prep');
    toast('Assigned to ' + who + '.');
  };
  acts['task-link'] = function (el) { openRecord(el.getAttribute('data-id')); };
  function openTask(id) {
    var t = id ? byId(PC.state.tasks, id) : null;
    var d = t ? clone(t) : { id: '', title: '', stage: 'ingredients', due: '', assignee: PC.STAFF[0], notes: '', linked: '' };
    drafts.task = d; delete dirty.task;
    openLayer({
      kind: 'dialog', form: 'task', title: t ? 'Edit prep task' : 'New prep task',
      body: function () {
        var F = Fields(d);
        return errBox('task') + F.text('title', 'What needs making', { req: true, auto: !t }) +
          '<div class="grid2">' + F.sel('stage', 'Stage', PC.PREP_STAGES) + F.text('due', 'Due date', { type: 'date' }) + '</div>' +
          F.sel('assignee', 'Assigned to', PC.STAFF.map(function (st) { return [st, st]; })) + F.area('notes', 'Notes', { rows: 3 });
      },
      foot: function () {
        return (t ? '<button type="button" class="btn btn--danger btn--left" data-act="task-delete" data-id="' + E(t.id) + '" data-k="task-del-dialog">Delete</button>' : '') +
          '<button type="button" class="btn" data-act="layer-close">Cancel</button><button type="button" class="btn btn--primary" data-act="task-save">Save task</button>';
      }
    });
  }
  acts['task-add'] = function () { openTask(null); };
  acts['task-edit'] = function (el) { openTask(el.getAttribute('data-id')); };
  acts['task-save'] = function () {
    var d = drafts.task, L = layerOf('task'), title = (d.title || '').trim();
    if (!title) { showErr(L, 'task', 'Say what needs making.', 'title'); return; }
    var existing = d.id ? byId(PC.state.tasks, d.id) : null;
    PC.update(function (s) {
      var t = existing;
      if (!t) { t = { id: PC.uid('t'), linked: '' }; s.tasks.push(t); }
      t.title = title; t.stage = d.stage; t.due = d.due || ''; t.assignee = d.assignee; t.notes = (d.notes || '').trim();
    }, (existing ? 'Prep task edited: ' : 'Prep task added: ') + title, 'prep');
    ui.prep.stage = d.stage;
    closeLayer(L);
    render();
    toast('Prep task saved.');
  };
  acts['task-delete'] = function (el) {
    var id = el.getAttribute('data-id'), t = byId(PC.state.tasks, id);
    if (!t) { return; }
    confirmDialog({ title: 'Delete this prep task?', text: '"' + t.title + '" comes off the prep board.', yes: 'Delete task', danger: true }, function () {
      var L = layerOf('task'); if (L) { closeLayer(L); }
      PC.update(function (s) { s.tasks = s.tasks.filter(function (x) { return x.id !== id; }); }, 'Prep task deleted: ' + t.title, 'prep');
      toast('Prep task deleted.');
    });
  };
  /* desktop bonus: drag a prep card to another column */
  var dragTask = null;
  document.addEventListener('dragstart', function (ev) {
    var c = ev.target.closest ? ev.target.closest('[data-task]') : null;
    if (!c) { return; }
    dragTask = c.getAttribute('data-task');
    try { ev.dataTransfer.setData('text/plain', dragTask); ev.dataTransfer.effectAllowed = 'move'; } catch (e) { /* ignore */ }
    c.classList.add('is-dragging');
  });
  document.addEventListener('dragend', function () { dragTask = null; $$('.is-dragging,.is-drop').forEach(function (el) { el.classList.remove('is-dragging'); el.classList.remove('is-drop'); }); });
  document.addEventListener('dragover', function (ev) {
    if (!dragTask) { return; }
    var col = ev.target.closest ? ev.target.closest('.col[data-board="prep"]') : null;
    $$('.col.is-drop').forEach(function (el) { if (el !== col) { el.classList.remove('is-drop'); } });
    if (col) { ev.preventDefault(); col.classList.add('is-drop'); }
  });
  document.addEventListener('drop', function (ev) {
    if (!dragTask) { return; }
    var col = ev.target.closest ? ev.target.closest('.col[data-board="prep"]') : null;
    if (!col) { return; }
    ev.preventDefault();
    var id = dragTask; dragTask = null;
    moveTask(id, col.getAttribute('data-stage'));
  });

  /* ------------------------------------------------------------------
     9. Promotions
  ------------------------------------------------------------------ */
  function promoCard(p) {
    var st = PC.promoState(p), link = p.link || '';
    return '<li class="promo promo--' + st + '"><div class="promo__main"><p class="promo__tags"><span class="tag tag--' + st + '">' + (st === 'live' ? 'Live' : st === 'scheduled' ? 'Scheduled' : 'Expired') + '</span><span class="tag">' + E(PC.PROMO_KINDS[p.kind] || p.kind) + '</span></p>' +
      '<h3>' + E(p.title) + '</h3>' + (p.body ? '<p>' + E(p.body) + '</p>' : '') +
      '<p class="meta">' + (st === 'expired' ? 'Was on the website ' : st === 'live' ? 'On the website ' : 'Will be on the website ') + E(PC.fmtDate(p.start)) + ' to ' + E(PC.fmtDate(p.end, { year: true })) + '.' +
      (link ? ' Links to ' + E(link.length > 44 ? link.slice(0, 44) + '...' : link) : '') + '</p></div>' +
      '<div class="promo__tools">' +
      (st !== 'live' ? '<button type="button" class="btn btn--sm" data-act="promo-publish" data-id="' + E(p.id) + '">Publish now</button>' : '') +
      (st !== 'expired' ? '<button type="button" class="btn btn--sm" data-act="promo-expire" data-id="' + E(p.id) + '">Expire now</button>' : '') +
      '<button type="button" class="btn btn--sm" data-act="promo-edit" data-id="' + E(p.id) + '">Edit</button>' +
      '<button type="button" class="iconbtn iconbtn--danger" data-act="promo-delete" data-id="' + E(p.id) + '" aria-label="Delete ' + E(p.title) + '" title="Delete">' + ic('trash') + '</button></div></li>';
  }
  views.promos = {
    render: function () {
      var s = PC.state, g = { live: [], scheduled: [], expired: [] };
      s.promos.forEach(function (p) { g[PC.promoState(p)].push(p); });
      g.live.sort(function (a, b) { return a.end < b.end ? -1 : 1; }); g.scheduled.sort(function (a, b) { return a.start < b.start ? -1 : 1; }); g.expired.sort(function (a, b) { return a.end > b.end ? -1 : 1; });
      var h = secHead('Promotions', 'Seasonal announcements for the website.', '<button type="button" class="btn btn--primary" data-act="promo-add">' + ic('plus') + 'New promotion</button>');
      h += '<p class="note note--line">' + ic('clock') + '<span>The website shows an announcement only between its publish date and its expiry date, so nothing stale stays up.</span></p>';
      [['live', 'Live on the website now'], ['scheduled', 'Scheduled'], ['expired', 'Expired']].forEach(function (x) {
        h += '<section class="promogroup"><h2>' + x[1] + ' <span class="chip__n">' + g[x[0]].length + '</span></h2>' +
          (g[x[0]].length ? '<ul class="promolist">' + g[x[0]].map(promoCard).join('') + '</ul>' : '<p class="empty panel">' + (x[0] === 'live' ? 'Nothing is showing on the website right now.' : x[0] === 'scheduled' ? 'Nothing is scheduled.' : 'Nothing has expired yet.') + '</p>') + '</section>';
      });
      return h;
    }
  };
  function openPromo(id, kind) {
    var p = id ? byId(PC.state.promos, id) : null;
    var d = p ? clone(p) : { id: '', title: '', body: '', kind: kind && PC.PROMO_KINDS[kind] ? kind : 'holiday', start: today(), end: PC.dayAdd(7), link: '' };
    drafts.promo = d; delete dirty.promo;
    openLayer({
      kind: 'dialog', form: 'promo', title: p ? 'Edit promotion' : 'New promotion',
      body: function () {
        var F = Fields(d);
        return errBox('promo') + F.text('title', 'Headline', { req: true, auto: !p }) + F.area('body', 'Text', { rows: 3 }) + F.sel('kind', 'Kind', pairs(PC.PROMO_KINDS)) +
          '<div class="grid2">' + F.text('start', 'Publish date', { type: 'date', req: true }) + F.text('end', 'Expiry date', { type: 'date', req: true, hint: 'Last day it shows on the website.' }) + '</div>' +
          F.text('link', 'Link (optional)', { ph: 'For example: menu.html or https://' }) +
          '<p class="note">The website shows an announcement only between these two dates, so nothing stale stays up.</p>';
      },
      foot: function () { return '<button type="button" class="btn" data-act="layer-close">Cancel</button><button type="button" class="btn btn--primary" data-act="promo-save">Save promotion</button>'; }
    });
  }
  acts['promo-add'] = function (el) { openPromo(null, el.getAttribute('data-v')); };
  acts['promo-edit'] = function (el) { openPromo(el.getAttribute('data-id')); };
  acts['promo-save'] = function () {
    var d = drafts.promo, L = layerOf('promo'), title = (d.title || '').trim(), re = /^\d{4}-\d{2}-\d{2}$/;
    if (!title) { showErr(L, 'promo', 'Give the promotion a headline.', 'title'); return; }
    if (!re.test(d.start || '')) { showErr(L, 'promo', 'Choose a publish date.', 'start'); return; }
    if (!re.test(d.end || '')) { showErr(L, 'promo', 'An expiry date is required, so the announcement cannot stay up by accident.', 'end'); return; }
    if (d.end < d.start) { showErr(L, 'promo', 'The expiry date has to be on or after the publish date.', 'end'); return; }
    var existing = d.id ? byId(PC.state.promos, d.id) : null;
    PC.update(function (s) {
      var p = existing;
      if (!p) { p = { id: PC.uid('p'), sample: false }; s.promos.unshift(p); }
      p.title = title; p.body = (d.body || '').trim(); p.kind = d.kind; p.start = d.start; p.end = d.end; p.link = (d.link || '').trim();
    }, (existing ? 'Promotion edited: "' : (d.start <= today() ? 'Published "' : 'Scheduled "')) + title + '"', 'promo');
    closeLayer(L);
    var st = PC.promoState(d);
    toast(st === 'live' ? 'Saved. It is on the website until ' + PC.fmtDate(d.end) + '.' : st === 'scheduled' ? 'Saved. It goes up on ' + PC.fmtDate(d.start) + '.' : 'Saved. Its dates are in the past, so the website does not show it.');
  };
  acts['promo-expire'] = function (el) {
    var p = byId(PC.state.promos, el.getAttribute('data-id'));
    if (!p) { return; }
    var y = PC.dayAdd(-1);
    PC.update(function () { p.end = y; if (p.start > y) { p.start = y; } }, 'Expired "' + p.title + '"', 'promo');
    toast('"' + p.title + '" expired. The website stopped showing it.');
  };
  acts['promo-publish'] = function (el) {
    var p = byId(PC.state.promos, el.getAttribute('data-id'));
    if (!p) { return; }
    var t = today();
    PC.update(function () { p.start = t; if (p.end < t) { p.end = PC.dayAdd(7); } }, 'Published "' + p.title + '"', 'promo');
    toast('"' + p.title + '" is live. It comes down after ' + PC.fmtDate(p.end) + '.');
  };
  acts['promo-delete'] = function (el) {
    var id = el.getAttribute('data-id'), p = byId(PC.state.promos, id);
    if (!p) { return; }
    confirmDialog({ title: 'Delete this promotion?', text: '"' + p.title + '" is removed for good. To take it off the website and keep it, use Expire now.', yes: 'Delete promotion', danger: true }, function () {
      PC.update(function (s) { s.promos = s.promos.filter(function (x) { return x.id !== id; }); }, 'Promotion deleted: "' + p.title + '"', 'promo');
      toast('Promotion deleted.');
    });
  };

  /* ------------------------------------------------------------------
     10. Website content. Each panel edits its own draft and saves on its own button.
  ------------------------------------------------------------------ */
  function listBtn(path, op, i, lab, icon) {
    return '<button type="button" class="iconbtn' + (op === 'rm' ? ' iconbtn--danger' : '') + '" data-act="w-list" data-path="' + path + '" data-op="' + op + '" data-i="' + i + '" data-k="wl-' + path + '-' + op + '-' + i + '" aria-label="' + E(lab) + '" title="' + E(lab) + '">' + ic(icon) + '</button>';
  }
  var W = {
    'w-home': {
      title: 'Homepage', btn: 'Save homepage',
      load: function (s) { return { heroHeadline: s.content.heroHeadline, heroSub: s.content.heroSub, heroPhoto: s.content.heroPhoto }; },
      html: function (d) {
        var F = Fields(d);
        return F.text('heroHeadline', 'Headline') + F.text('heroSub', 'Line under the headline') +
          '<fieldset class="fset"><legend>Homepage photo</legend>' + photoGrid(d.heroPhoto, 'heroPhoto') + '</fieldset>';
      },
      check: function (d) { return (d.heroHeadline || '').trim() ? null : 'The homepage needs a headline.'; },
      save: function (d, s) { s.content.heroHeadline = d.heroHeadline.trim(); s.content.heroSub = (d.heroSub || '').trim(); s.content.heroPhoto = d.heroPhoto; }
    },
    'w-feat': {
      title: 'Featured flavors', btn: 'Save featured flavors',
      load: function () { return { featured: PC.flavors(true).filter(function (f) { return f.featured; }).map(function (f) { return f.id; }) }; },
      html: function (d) {
        var F = Fields(d);
        return '<p class="meta">Featured flavors get the spotlight on the homepage and the flavor board.</p><div class="chkrow chkrow--grid">' + PC.flavors(true).map(function (f) { return F.arr('featured', f.id, f.name + (f.hidden ? ' (hidden)' : '')); }).join('') + '</div>';
      },
      save: function (d, s) {
        s.flavors.forEach(function (f) { var on = d.featured.indexOf(f.id) >= 0; if (f.featured !== on) { f.featured = on; f.updatedAt = PC.now(); } });
        PC.touchFlavors(s);
      }
    },
    'w-intros': {
      title: 'Page introductions', btn: 'Save introductions',
      load: function (s) { return { customIntro: s.content.customIntro, cateringIntro: s.content.cateringIntro }; },
      html: function (d) { var F = Fields(d); return F.area('customIntro', 'Custom desserts page introduction', { rows: 4 }) + F.area('cateringIntro', 'Catering page introduction', { rows: 3 }); },
      save: function (d, s) { s.content.customIntro = (d.customIntro || '').trim(); s.content.cateringIntro = (d.cateringIntro || '').trim(); }
    },
    'w-about': {
      title: 'About', btn: 'Save About text',
      load: function (s) { return { creed: s.content.creed.slice(), iceCream: s.content.iceCream }; },
      html: function (d) {
        var F = Fields(d), h = '<fieldset class="fset"><legend>Creed paragraphs</legend><ol class="edlist">';
        d.creed.forEach(function (p, i) {
          h += '<li class="edlist__i">' + F.area('creed.' + i, 'Paragraph ' + (i + 1), { rows: 6 }) + '<div class="edlist__tools">' +
            listBtn('creed', 'up', i, 'Move paragraph ' + (i + 1) + ' up', 'up') + listBtn('creed', 'down', i, 'Move paragraph ' + (i + 1) + ' down', 'down') + listBtn('creed', 'rm', i, 'Remove paragraph ' + (i + 1), 'trash') + '</div></li>';
        });
        h += '</ol><button type="button" class="btn btn--sm" data-act="w-list" data-path="creed" data-op="add" data-i="0" data-k="wl-creed-add">' + ic('plus') + 'Add a paragraph</button></fieldset>';
        return h + F.area('iceCream', 'About the ice cream', { rows: 4 });
      },
      save: function (d, s) { s.content.creed = d.creed.map(function (p) { return (p || '').trim(); }).filter(Boolean); s.content.iceCream = (d.iceCream || '').trim(); }
    },
    'w-sus': {
      title: 'Sustainability', btn: 'Save sustainability',
      load: function (s) { return { intro: s.content.sustainabilityIntro, blocks: s.content.sustainability.map(function (b) { return { title: b.title, lines: b.lines.join('\n') }; }) }; },
      html: function (d) {
        var F = Fields(d);
        return F.area('intro', 'Introduction', { rows: 3 }) + '<div class="grid3">' + d.blocks.map(function (b, i) {
          return '<fieldset class="fset"><legend>Block ' + (i + 1) + '</legend>' + F.text('blocks.' + i + '.title', 'Title') + F.area('blocks.' + i + '.lines', 'Lines, one per row', { rows: 5 }) + '</fieldset>';
        }).join('') + '</div>';
      },
      save: function (d, s) {
        s.content.sustainabilityIntro = (d.intro || '').trim();
        s.content.sustainability = d.blocks.map(function (b) { return { title: (b.title || '').trim(), lines: String(b.lines || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean) }; });
      }
    },
    'w-hours': {
      title: 'Business hours', btn: 'Save hours', hours: true,
      load: function () { return hoursDraft(); },
      html: function (d) { return hoursFields(d); }
    },
    'w-contact': {
      title: 'Contact and social links', btn: 'Save contact details',
      load: function (s) { var c = s.content.contact, so = s.content.social; return { phone: c.phone, email: c.email, street: c.street, city: c.city, instagram: so.instagram, facebook: so.facebook }; },
      html: function (d) {
        var F = Fields(d);
        return '<div class="grid2">' + F.text('phone', 'Phone', { type: 'tel' }) + F.text('email', 'Email', { type: 'email' }) + F.text('street', 'Street address') + F.text('city', 'City, state and ZIP') +
          F.text('instagram', 'Instagram link', { type: 'url' }) + F.text('facebook', 'Facebook link', { type: 'url' }) + '</div>';
      },
      save: function (d, s) {
        s.content.contact = { phone: (d.phone || '').trim(), email: (d.email || '').trim(), street: (d.street || '').trim(), city: (d.city || '').trim() };
        s.content.social = { instagram: (d.instagram || '').trim(), facebook: (d.facebook || '').trim() };
      }
    },
    'w-gallery': {
      title: 'Photo gallery', btn: 'Save gallery',
      load: function (s) { return { gallery: s.content.gallery.slice() }; },
      html: function (d) {
        var rest = PHOTOS.filter(function (n) { return d.gallery.indexOf(n) < 0; });
        var h = '<p class="meta">Photos show on the website in this order.</p>';
        h += d.gallery.length ? '<ol class="gal">' + d.gallery.map(function (n, i) {
          return '<li class="gal__i"><img src="' + E(PC.img(n, true)) + '" alt="' + E(photoLabel(n)) + '" loading="lazy"><span class="gal__n">' + (i + 1) + '. ' + E(photoLabel(n)) + '</span><div class="edlist__tools">' +
            listBtn('gallery', 'up', i, 'Move ' + photoLabel(n) + ' earlier', 'up') + listBtn('gallery', 'down', i, 'Move ' + photoLabel(n) + ' later', 'down') + listBtn('gallery', 'rm', i, 'Remove ' + photoLabel(n) + ' from the gallery', 'trash') + '</div></li>';
        }).join('') + '</ol>' : '<p class="empty">The gallery is empty.</p>';
        if (rest.length) {
          h += '<fieldset class="fset"><legend>Add a photo</legend><div class="photogrid">' + rest.map(function (n) {
            return '<button type="button" class="photogrid__b" data-act="w-gal-add" data-v="' + n + '"><img src="' + PC.img(n, true) + '" alt="' + E(photoLabel(n)) + '" loading="lazy"><span>Add ' + E(photoLabel(n)) + '</span></button>';
          }).join('') + '</div></fieldset>';
        }
        return h;
      },
      save: function (d, s) { s.content.gallery = d.gallery.slice(); }
    },
    'w-faqs': {
      title: 'Questions and answers', btn: 'Save questions',
      load: function (s) { return { faqs: clone(s.content.faqs) }; },
      html: function (d) {
        var F = Fields(d), h = '<ol class="edlist">';
        d.faqs.forEach(function (f, i) {
          h += '<li class="edlist__i edlist__i--faq"><div class="edlist__f">' + F.sel('faqs.' + i + '.page', 'Shown on', [['catering', 'Catering page'], ['custom', 'Custom desserts page']]) +
            F.text('faqs.' + i + '.q', 'Question') + F.area('faqs.' + i + '.a', 'Answer', { rows: 3 }) + '</div><div class="edlist__tools">' +
            listBtn('faqs', 'up', i, 'Move question ' + (i + 1) + ' up', 'up') + listBtn('faqs', 'down', i, 'Move question ' + (i + 1) + ' down', 'down') + listBtn('faqs', 'rm', i, 'Delete question ' + (i + 1), 'trash') + '</div></li>';
        });
        return h + '</ol><button type="button" class="btn btn--sm" data-act="w-list" data-path="faqs" data-op="add" data-i="0" data-k="wl-faqs-add">' + ic('plus') + 'Add a question</button>';
      },
      check: function (d) { return d.faqs.some(function (f) { return !(f.q || '').trim() || !(f.a || '').trim(); }) ? 'Every question needs both a question and an answer. Fill it in or delete it.' : null; },
      save: function (d, s) { s.content.faqs = d.faqs.map(function (f) { return { id: f.id || PC.uid('f'), page: f.page === 'catering' ? 'catering' : 'custom', q: f.q.trim(), a: f.a.trim() }; }); }
    }
  };
  var W_ORDER = ['w-home', 'w-feat', 'w-intros', 'w-about', 'w-sus', 'w-hours', 'w-contact', 'w-gallery', 'w-faqs'];
  views.content = {
    render: function () {
      var s = PC.state;
      var h = secHead('Website content', 'Words, photos and hours on the public pages. Each panel saves on its own.',
        '<a class="btn" href="index.html" target="_blank" rel="noopener">View website' + ic('ext') + '<span class="sr"> (opens in a new tab)</span></a>');
      h += '<div class="jump" role="group" aria-label="Jump to">' + W_ORDER.map(function (k) { return '<button type="button" class="chip" data-act="jump" data-v="' + k + '">' + E(W[k].title) + '</button>'; }).join('') + '</div>';
      W_ORDER.forEach(function (k) {
        var w = W[k];
        if (!dirty[k] || !drafts[k]) { drafts[k] = w.load(s); }
        h += '<section class="panel wpanel" data-form="' + k + '" data-block="' + k + '"' + (dirty[k] ? ' data-dirty' : '') + '><header class="panel__head"><h2>' + E(w.title) + '</h2></header>' +
          '<div class="wpanel__body">' + errBox(k) + w.html(drafts[k]) + '</div>' +
          '<footer class="wpanel__foot"><span class="unsaved">Unsaved changes</span><button type="button" class="btn btn--quiet" data-act="w-revert" data-v="' + k + '">Discard changes</button><button type="button" class="btn btn--primary" data-act="w-save" data-v="' + k + '">' + E(w.btn) + '</button></footer></section>';
      });
      return h;
    }
  };
  acts['w-save'] = function (el) {
    var k = el.getAttribute('data-v'), w = W[k], d = drafts[k];
    if (w.hours) { if (saveHours(k)) { render(); } return; }
    var err = w.check ? w.check(d) : null;
    if (err) { showErr(null, k, err); return; }
    delete dirty[k];
    PC.update(function (s) { w.save(d, s); }, 'Website content updated: ' + w.title, 'content');
    toast(SAVED_SITE);
  };
  acts['w-revert'] = function (el) { var k = el.getAttribute('data-v'); delete dirty[k]; render(); toast('Changes discarded.'); };
  acts['w-list'] = function (el) {
    var k = formOf(el), d = drafts[k], path = el.getAttribute('data-path'), arr = getPath(d, path), i = +el.getAttribute('data-i'), op = el.getAttribute('data-op'), t;
    if (op === 'rm') { arr.splice(i, 1); }
    else if (op === 'up' && i > 0) { t = arr[i - 1]; arr[i - 1] = arr[i]; arr[i] = t; }
    else if (op === 'down' && i < arr.length - 1) { t = arr[i + 1]; arr[i + 1] = arr[i]; arr[i] = t; }
    else if (op === 'add') { arr.push(path === 'faqs' ? { id: PC.uid('f'), page: 'custom', q: '', a: '' } : ''); }
    else { return; }
    dirty[k] = true;
    render();
    if (op === 'add') { var fields = $$('[data-form="' + k + '"] textarea[data-bind^="' + path + '."], [data-form="' + k + '"] input[data-bind^="' + path + '."]', viewEl); var f = path === 'faqs' ? fields[fields.length - 2] : fields[fields.length - 1]; if (f) { f.focus(); } }
  };
  acts['w-gal-add'] = function (el) { var d = drafts['w-gallery']; d.gallery.push(el.getAttribute('data-v')); dirty['w-gallery'] = true; render(); };

  /* ------------------------------------------------------------------
     11. Reports: inline SVG, sized for the screen it is drawn on
  ------------------------------------------------------------------ */
  function axis(v) {
    var steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000], i, st = 1;
    v = Math.max(1, v);
    for (i = 0; i < steps.length; i++) { st = steps[i]; if (Math.ceil(v / st) <= 5) { break; } }
    return { step: st, n: Math.ceil(v / st), max: Math.ceil(v / st) * st };
  }
  function chartW() { return isPhone() ? Math.max(236, Math.min(520, window.innerWidth - (window.innerWidth <= 360 ? 52 : 60))) : 520; }
  function srTable(cap, heads, rows) {
    /* the wrapper is what gets visually hidden: a table ignores width and overflow on itself */
    return '<div class="sr chart__data"><table><caption>' + E(cap) + '</caption><thead><tr>' + heads.map(function (x) { return '<th scope="col">' + E(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + E(c) + '</td>' : '<th scope="row">' + E(c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function figure(title, sub, svg, table, extra) {
    return '<figure class="panel chart' + (extra ? ' ' + extra : '') + '"><figcaption><h2>' + E(title) + '</h2><p class="meta">' + E(sub) + '</p></figcaption>' + svg + table + '</figure>';
  }
  function svgOpen(w, h, lab) { return '<svg class="chartsvg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + E(lab) + '" xmlns="http://www.w3.org/2000/svg">'; }
  /* horizontal bars: label above each bar so long names never truncate */
  function hbars(data, o) {
    var w = chartW(), rowH = 42, h = data.length * rowH + 6, max = Math.max.apply(null, data.map(function (d) { return d[1]; }).concat([1]));
    var valW = 14 + 7.6 * Math.max.apply(null, data.map(function (d) { return String(d[2] || d[1]).length; }).concat([2])), x0 = 2, span = w - x0 - valW;
    var s = svgOpen(w, h, o.label);
    data.forEach(function (d, i) {
      var y = i * rowH, bw = Math.max(2, d[1] / max * span);
      s += '<text class="c-t" x="' + x0 + '" y="' + (y + 15) + '">' + E(d[0]) + '</text>' +
        '<path class="c-bar' + (o.cls ? ' ' + o.cls : '') + '" d="M' + x0 + ' ' + (y + 22) + 'h' + Math.max(0, bw - 4).toFixed(1) + 'a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-' + Math.max(0, bw - 4).toFixed(1) + 'z"><title>' + E(d[0]) + ': ' + E(d[2] || d[1]) + '</title></path>' +
        '<text class="c-v" x="' + (x0 + bw + 8).toFixed(1) + '" y="' + (y + 34) + '">' + E(d[2] || d[1]) + '</text>';
    });
    return s + '</svg>';
  }
  /* vertical bars with a y axis */
  function vbars(data, o) {
    var w = chartW(), h = 230, ml = 34, mr = 8, mt = 30, mb = o.twoLine ? 44 : 30, pw = w - ml - mr, ph = h - mt - mb;
    var ax = axis(Math.max.apply(null, data.map(function (d) { return d[1]; }).concat([1]))), max = ax.max, ticks = ax.n, i;
    var s = svgOpen(w, h, o.label);
    s += '<text class="c-ax" x="0" y="12">' + E(o.yTitle) + '</text>';
    for (i = 0; i <= ticks; i++) {
      var v = max / ticks * i, y = mt + ph - (v / max) * ph;
      s += '<line class="c-grid" x1="' + ml + '" x2="' + (w - mr) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="c-ax" x="' + (ml - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + Math.round(v) + '</text>';
    }
    var band = pw / data.length, bw = Math.min(24, band - 4);
    data.forEach(function (d, n) {
      var bh = d[1] / max * ph, x = ml + n * band + (band - bw) / 2, yy = mt + ph - bh, cx = x + bw / 2, r = Math.min(4, bh);
      if (bh > 0) {
        s += '<path class="c-bar' + (d[3] ? ' ' + d[3] : '') + '" d="M' + x.toFixed(1) + ' ' + (mt + ph) + 'v-' + (bh - r).toFixed(1) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + '-' + r + 'h' + (bw - 2 * r).toFixed(1) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (bh - r).toFixed(1) + 'z"><title>' + E(d[2] || d[0]) + ': ' + d[1] + '</title></path>';
      }
      if (!o.sparse || d[1] > 0) { s += '<text class="c-v" x="' + cx.toFixed(1) + '" y="' + (yy - 5).toFixed(1) + '" text-anchor="middle">' + d[1] + '</text>'; }
      var parts = String(d[0]).split('|');
      s += '<text class="c-ax" x="' + cx.toFixed(1) + '" y="' + (mt + ph + 16) + '" text-anchor="middle">' + E(parts[0]) + '</text>';
      if (parts[1]) { s += '<text class="c-ax c-ax--strong" x="' + cx.toFixed(1) + '" y="' + (mt + ph + 31) + '" text-anchor="middle">' + E(parts[1]) + '</text>'; }
    });
    s += '<line class="c-base" x1="' + ml + '" x2="' + (w - mr) + '" y1="' + (mt + ph) + '" y2="' + (mt + ph) + '"/>';
    return s + '</svg>';
  }
  function lineChart(labels, vals, o) {
    var w = chartW(), h = 230, ml = 34, mr = 16, mt = 30, mb = 30, pw = w - ml - mr, ph = h - mt - mb, ax = axis(Math.max.apply(null, vals.concat([1]))), max = ax.max, ticks = ax.n, i;
    var s = svgOpen(w, h, o.label);
    s += '<text class="c-ax" x="0" y="12">' + E(o.yTitle) + '</text>';
    for (i = 0; i <= ticks; i++) {
      var v = max / ticks * i, y = mt + ph - (v / max) * ph;
      s += '<line class="c-grid" x1="' + ml + '" x2="' + (w - mr) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="c-ax" x="' + (ml - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + Math.round(v) + '</text>';
    }
    var pts = vals.map(function (v2, n) { return [ml + (vals.length === 1 ? pw / 2 : n * pw / (vals.length - 1)), mt + ph - (v2 / max) * ph]; });
    var path = pts.map(function (p, n) { return (n ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    s += '<path class="c-area" d="' + path + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (mt + ph) + ' L' + pts[0][0].toFixed(1) + ' ' + (mt + ph) + 'Z"/>';
    s += '<path class="c-line" d="' + path + '"/>';
    var step = isPhone() ? 2 : 1;
    pts.forEach(function (p, n) {
      s += '<circle class="c-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5"><title>' + E(labels[n]) + ': ' + vals[n] + '</title></circle>';
      s += '<text class="c-v" x="' + p[0].toFixed(1) + '" y="' + (p[1] - 10).toFixed(1) + '" text-anchor="middle">' + vals[n] + '</text>';
      if ((vals.length - 1 - n) % step === 0) { s += '<text class="c-ax" x="' + p[0].toFixed(1) + '" y="' + (mt + ph + 16) + '" text-anchor="' + (n === vals.length - 1 ? 'end' : n === 0 ? 'start' : 'middle') + '">' + E(labels[n]) + '</text>'; }
    });
    s += '<line class="c-base" x1="' + ml + '" x2="' + (w - mr) + '" y1="' + (mt + ph) + '" y2="' + (mt + ph) + '"/>';
    return s + '</svg>';
  }
  views.reports = {
    render: function () {
      var s = PC.state, r = s.reports || {}, t = today(), i;
      var h = secHead('Reports', 'A sketch of what Pink Coyote could see at a glance.');
      h += '<p class="note note--demo" role="note">' + ic('warn') + '<span><strong>Demonstration data.</strong> These figures are invented for the concept and are not Pink Coyote sales. Nothing here comes from Square.</span></p>';
      h += '<div class="charts">';

      var fp = r.flavorPicks || [];
      h += figure('Popular flavor selections', 'Times each flavor was picked on the website flavor board (sample numbers).',
        hbars(fp, { label: 'Horizontal bar chart of flavor selections. ' + (fp[0] ? fp[0][0] + ' leads with ' + fp[0][1] + '.' : '') }),
        srTable('Popular flavor selections', ['Flavor', 'Selections'], fp));

      var so = r.soldOutHours || [];
      h += figure('Flavor availability history', 'Hours with at least one flavor marked Sold Out, by weekday (sample numbers).',
        vbars(so, { yTitle: 'Hours sold out', label: 'Bar chart of hours sold out by weekday. Saturday is highest.' }),
        srTable('Hours sold out by weekday', ['Weekday', 'Hours sold out'], so));

      var wk = r.inquiriesByWeek || [], wl = wk.map(function (v, n) { return PC.fmtDate(PC.dayAdd(-7 * (wk.length - 1 - n)), { dow: false }); });
      h += figure('Custom dessert inquiries per week', 'Last ' + wk.length + ' weeks, labelled by the week ending date (sample numbers).',
        lineChart(wl, wk, { yTitle: 'Inquiries', label: 'Line chart of custom dessert inquiries per week over ' + wk.length + ' weeks, rising to ' + wk[wk.length - 1] + ' in the latest week.' }),
        srTable('Custom dessert inquiries per week', ['Week ending', 'Inquiries'], wk.map(function (v, n) { return [wl[n], v]; })));

      var cm = r.cateringByMonth || [];
      h += figure('Catering inquiry volume', 'Catering requests received each month (sample numbers).',
        vbars(cm, { yTitle: 'Requests', label: 'Bar chart of catering requests by month.' }),
        srTable('Catering requests by month', ['Month', 'Requests'], cm));

      var load = [];
      for (i = 0; i < 14; i++) {
        var day = PC.dayAdd(i), n = s.tasks.filter(function (x) { return x.due === day && x.stage !== 'pickedup'; }).length + s.events.filter(function (x) { return x.date === day; }).length;
        load.push([PC.DOW[PC.parseYmd(day).getDay()].charAt(0) + '|' + (+day.slice(8)), n, PC.fmtDate(day), day === t ? 'c-bar--now' : '']);
      }
      h += figure('Upcoming production workload', 'Prep tasks due plus calendar events on each of the next 14 days. Counted live from this dashboard.',
        vbars(load, { yTitle: 'Tasks and events', twoLine: true, sparse: true, label: 'Bar chart of prep tasks and calendar events per day for the next 14 days.' }),
        srTable('Production workload, next 14 days', ['Day', 'Tasks and events'], load.map(function (d) { return [d[2], d[1]]; })));

      var order = PC.INQUIRY_STAGES.map(function (x) { return x[0]; }), total = s.inquiries.length;
      function reached(stage) { var at = order.indexOf(stage); return s.inquiries.filter(function (q) { var k = order.indexOf(q.stage); return q.stage !== 'declined' && k >= at; }).length; }
      function pct(n2) { return total ? Math.round(n2 / total * 100) + '%' : '0%'; }
      var declined = s.inquiries.filter(function (q) { return q.stage === 'declined'; }).length;
      var fun = [['Inquiries received', total], ['Quote prepared or further', reached('quoted')], ['Approved or further', reached('approved')], ['In production or further', reached('production')], ['Completed', reached('completed')]]
        .map(function (d) { return [d[0], d[1], d[1] + ' (' + pct(d[1]) + ')']; });
      h += figure('Inquiry conversion', 'How far the inquiries in this dashboard have travelled. Counted live. ' + plural(declined, 'inquiry', 'inquiries') + ' declined.',
        hbars(fun, { cls: 'c-bar--alt', label: 'Funnel of custom dessert inquiries from received to completed.' }),
        srTable('Inquiry conversion', ['Step', 'Inquiries (share of all received)'], fun.map(function (d) { return [d[0], d[2]]; })));

      var si = r.seasonalInterest || [];
      h += figure('Seasonal product interest', 'Views of seasonal items on the website (sample numbers).',
        hbars(si, { label: 'Horizontal bar chart of seasonal product interest.' }),
        srTable('Seasonal product interest', ['Product', 'Views'], si));

      return h + '</div>';
    }
  };

  /* ------------------------------------------------------------------
     boot
  ------------------------------------------------------------------ */
  PC.subscribe(function (s, remote) {
    if (remote && typingIn(viewEl)) { pendingRender = true; chrome(); }
    else { render(); }
    layers.slice().forEach(function (L) { if (L.opts.sync && layers.indexOf(L) >= 0) { L.opts.sync(L, remote); } });
  });
  window.addEventListener('hashchange', function () { route(); });
  var onMq = function () { render(); };
  if (mqPhone.addEventListener) { mqPhone.addEventListener('change', onMq); } else if (mqPhone.addListener) { mqPhone.addListener(onMq); }
  setInterval(function () {
    if (document.visibilityState === 'visible' && !layers.length && !typingIn(viewEl) && (cur.id === 'overview' || cur.id === 'flavors')) { render(); }
  }, 60000);
  if (PC.memOnly && PC.memOnly()) { toast('This browser is blocking local storage, so changes last only until the page is closed.'); }
  route(true);
})();
