/* THE WOOD concept — dashboard framework shared by both dashboards.
   Sections register themselves with WoodAdmin.section({...}); the shell handles sign-in,
   navigation, modals, the photo picker and drag-to-reorder.

   Section contract:
     WoodAdmin.section({
       id: 'featured',                 // hash route: #/featured
       label: 'Featured finds',        // sidebar text
       group: 'Website',               // sidebar heading
       order: 30,                      // position inside the group
       concepts: ['essential','commerce'],   // optional; omit for both
       badge: function (state) { return 0; },   // optional red count in the sidebar
       render: function (el, state, ctx) { }    // draw the page into el
     });
   ctx = { concept, state(), save(fn, message), go(id), rerender(), ui, siteUrl }
*/
(function () {
  'use strict';
  var W = window.Wood, sections = [], cfg = null, current = null, bodyEl = null;

  var LIBRARY = ["l-banner","l-interior-wide","l-interior-wide-2","l-shelves-turf","l-racks-window","l-racks-nike","l-rack-outside","l-window-logo","l-sandwich-board","l-mini-ramp","l-ramp-skate","l-mural-paint","l-crowd","l-tv-corner","l-interior-bw","l-big-room","l-crates-vinyl","l-lunchboxes","l-hats-lot","l-hats-table","l-bama-lot","l-steel-city-hat","l-leaf-logo","l-sewing","l-bucket-hat-make","l-embroidery","l-cleaner-polaroid","l-cleaner-label","p-bama-pullover","p-bama-colorblock","p-michigan-puffer","p-varsity-h","p-pink-satin","p-yellow-coach","p-usa-pullover","p-sugar-bowl-crew","p-motorcraft","p-bib-overalls","p-script-denim","p-baggy-shorts","p-purple-windbreaker","p-beavis-tee","p-dead-tee","p-taz-tee","p-earnhardt-tee","p-magic-city-tee","p-cheese-tee","p-tweety-tee","p-ozzfest-tee","p-greatest-tee","p-sunday-drive-tee","p-letgo-tee","p-wood-chore","p-wood-hoodie","p-wood-longsleeve","p-wood-vintage-tee","p-wood-embroidered","p-cartoon-chore","p-barons-tee","p-wood-cord-cap","p-stl-cap","p-beavis-cap","p-olympiad-cap","p-indiana-cap","p-j7","p-j1-navy","p-j1-red","p-j1-black","p-j5-white","p-j5-black","p-j6-grey","p-nb550","p-dunk-orange","p-dunk-patent","p-dunk-red","p-decks","p-cameras","p-lunchbox","p-cleaner","p-cleaner-j5"];

  /* ---------------- small UI helpers ---------------- */
  function h(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  var esc = W.esc;

  function modal(o) {
    var prev = document.activeElement;
    var el = h('<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '"><div class="modal__box' + (o.wide ? ' modal__box--wide' : '') + '"><div class="modal__h"><h2>' + esc(o.title) + '</h2><button class="xbtn" type="button" aria-label="Close">X</button></div><div class="modal__b"></div><div class="modal__f"></div></div></div>');
    var b = el.querySelector('.modal__b'), f = el.querySelector('.modal__f');
    if (typeof o.body === 'string') b.innerHTML = o.body; else if (o.body) b.appendChild(o.body);
    function close() { el.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); if (o.onClose) o.onClose(); }
    function onKey(e) { if (e.key !== 'Escape') return; var all = document.querySelectorAll('.modal'); if (all[all.length - 1] === el) { e.stopImmediatePropagation(); close(); } }
    (o.actions || []).forEach(function (a) {
      var btn = h('<button type="button" class="btn btn--sm ' + (a.kind === 'primary' ? 'btn--red' : a.kind === 'danger' ? 'btn--red' : 'btn--paper') + '">' + esc(a.label) + '</button>');
      btn.addEventListener('click', function () { var r = a.onClick ? a.onClick(api) : undefined; if (r !== false) close(); });
      f.appendChild(btn);
    });
    if (!(o.actions || []).length) f.remove();
    el.querySelector('.xbtn').addEventListener('click', close);
    el.addEventListener('mousedown', function (e) { if (e.target === el) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(el);
    var first = b.querySelector('input,select,textarea,button');
    if (first && !matchMedia('(pointer:coarse)').matches) first.focus(); else el.querySelector('.xbtn').focus();
    var api = { el: el, body: b, close: close };
    return api;
  }
  function confirmBox(msg, okLabel) {
    return new Promise(function (res) {
      var done = false;
      modal({ title: 'Are you sure?', body: '<p>' + esc(msg) + '</p>', onClose: function () { if (!done) res(false); },
        actions: [{ label: 'Cancel' }, { label: okLabel || 'Yes', kind: 'danger', onClick: function () { done = true; res(true); } }] });
    });
  }

  /* Photo picker: shows the current photo, takes an upload, or opens the shop photo library.
     o = { value, onChange(ref), label } ; returns an element. */
  function imagePicker(o) {
    var val = o.value || '';
    var el = h('<div class="pick"><img class="pick__img" alt=""><div><div class="pick__btns"><label class="btn btn--sm btn--paper">Upload a photo<input type="file" accept="image/*" class="sr"></label><button type="button" class="btn btn--sm btn--paper" data-lib>Choose from shop photos</button>' + (o.allowNone ? '<button type="button" class="ib" data-none>Remove</button>' : '') + '</div><p class="hint" style="margin-top:8px;font-size:.85rem;color:var(--smoke)">' + esc(o.hint || 'JPG or PNG from your phone works. It is resized automatically.') + '</p></div></div>');
    var img = el.querySelector('img');
    function paint() { if (val) { img.src = W.src(val, true); img.style.visibility = 'visible'; } else { img.removeAttribute('src'); img.style.visibility = 'hidden'; } }
    paint();
    el.querySelector('input[type=file]').addEventListener('change', function (e) {
      var f = e.target.files[0]; if (!f) return;
      W.readImage(f, o.max || 1100).then(function (data) { val = data; paint(); o.onChange(val); }).catch(function (err) { W.toast(err.message); });
      e.target.value = '';
    });
    el.querySelector('[data-lib]').addEventListener('click', function () {
      var grid = h('<div class="lib"></div>');
      var m = modal({ title: 'Shop photos', wide: true, body: grid });
      LIBRARY.forEach(function (slug) {
        var b = h('<button type="button" aria-label="Use photo ' + slug + '"><img loading="lazy" alt="" src="' + W.src(slug, true) + '"></button>');
        b.addEventListener('click', function () { val = slug; paint(); o.onChange(val); m.close(); });
        grid.appendChild(b);
      });
    });
    var none = el.querySelector('[data-none]');
    if (none) none.addEventListener('click', function () { val = ''; paint(); o.onChange(''); });
    return el;
  }

  /* Drag to reorder plus Earlier / Later buttons for touch and keyboard.
     Each child of listEl needs data-id. onReorder gets the new id order. */
  function sortable(listEl, onReorder) {
    var dragId = null;
    function ids() { return [].map.call(listEl.children, function (c) { return c.dataset.id; }); }
    [].forEach.call(listEl.children, function (c) {
      c.draggable = true;
      c.addEventListener('dragstart', function (e) { dragId = c.dataset.id; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) {} });
      c.addEventListener('dragend', function () { c.classList.remove('dragging'); [].forEach.call(listEl.children, function (x) { x.classList.remove('over'); }); });
      c.addEventListener('dragover', function (e) { e.preventDefault(); c.classList.add('over'); });
      c.addEventListener('dragleave', function () { c.classList.remove('over'); });
      c.addEventListener('drop', function (e) {
        e.preventDefault(); c.classList.remove('over');
        if (!dragId || dragId === c.dataset.id) return;
        var order = ids(), from = order.indexOf(dragId), to = order.indexOf(c.dataset.id);
        order.splice(to, 0, order.splice(from, 1)[0]); onReorder(order);
      });
      [].forEach.call(c.querySelectorAll('[data-move]'), function (b) {
        b.addEventListener('click', function () {
          var order = ids(), i = order.indexOf(c.dataset.id), j = i + (+b.dataset.move);
          if (j < 0 || j >= order.length) return;
          order.splice(j, 0, order.splice(i, 1)[0]); onReorder(order);
        });
      });
    });
  }
  /* Puts the listed items in the given order. Items not listed (hidden by a filter) keep their places. */
  function reorder(arr, ids) { var by = {}, inSet = {}; arr.forEach(function (x) { by[x.id] = x; }); ids.forEach(function (id) { inSet[id] = 1; }); var q = ids.map(function (id) { return by[id]; }).filter(Boolean), k = 0; return arr.map(function (x) { return inSet[x.id] ? q[k++] : x; }); }

  var fieldN = 0;
  /* ties the label to its control: reuses the control's id, or gives the first input/select/textarea one */
  function field(label, control, hint, cls) {
    var m = /<(input|select|textarea)\b[^>]*>/i.exec(control), id = '';
    if (m) { var idm = /\sid="([^"]+)"/.exec(m[0]); if (idm) id = idm[1]; else { id = 'wf' + (++fieldN); control = control.replace(m[0], m[0].replace(/^<(input|select|textarea)/i, '<$1 id="' + id + '"')); } }
    return '<div class="field ' + (cls || '') + '"><label' + (id ? ' for="' + id + '"' : '') + '>' + esc(label) + '</label>' + control + (hint ? '<span class="hint">' + esc(hint) + '</span>' : '') + '</div>';
  }
  function toggle(name, checked, label) { return '<label class="tog"><input type="checkbox" name="' + name + '"' + (checked ? ' checked' : '') + '><i></i><span>' + esc(label) + '</span></label>'; }
  function formData(form) { var o = {}; [].forEach.call(form.elements, function (e) { if (!e.name) return; o[e.name] = e.type === 'checkbox' ? e.checked : e.value; }); return o; }
  function statusChip(s) { var k = String(s).toLowerCase().split(' ')[0]; return '<span class="st st--' + k + '">' + esc(s) + '</span>'; }
  function ago(iso) { var m = Math.round((Date.now() - new Date(iso).getTime()) / 6e4); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; var hr = Math.round(m / 60); if (hr < 24) return hr + ' hr ago'; var d = Math.round(hr / 24); return d === 1 ? 'yesterday' : d + ' days ago'; }
  function dateInput(iso) { var d = new Date(iso); if (isNaN(d)) d = new Date(); var p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function dateTimeInput(iso) { var d = new Date(iso); if (isNaN(d)) d = new Date(); var p = function (n) { return String(n).padStart(2, '0'); }; return dateInput(iso) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); }

  var ui = { h: h, esc: esc, modal: modal, confirm: confirmBox, imagePicker: imagePicker, sortable: sortable, reorder: reorder, field: field, toggle: toggle, formData: formData, statusChip: statusChip, ago: ago, dateInput: dateInput, dateTimeInput: dateTimeInput, LIBRARY: LIBRARY };

  /* ---------------- shell ---------------- */
  function mine() { return sections.filter(function (s) { return !s.concepts || s.concepts.indexOf(cfg.concept) >= 0; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); }
  function ctx() {
    return { concept: cfg.concept, siteUrl: cfg.siteUrl, ui: ui,
      state: function () { return W.get(cfg.concept); },
      save: function (fn, msg) { var ok = W.set(cfg.concept, fn); if (ok && msg !== false) W.toast(msg || 'Saved. The demo website is updated.', true); paintNav(); return ok; },
      go: function (id) { location.hash = '#/' + id; },
      rerender: function () { route(true); } };
  }
  function paintNav() {
    var nav = document.querySelector('.adm-nav'); if (!nav) return;
    var st = W.get(cfg.concept), groups = [], by = {};
    mine().forEach(function (s) { if (!by[s.group]) { by[s.group] = []; groups.push(s.group); } by[s.group].push(s); });
    if (cfg.groupOrder) groups.sort(function (a, b) { return cfg.groupOrder.indexOf(a) - cfg.groupOrder.indexOf(b); });
    nav.innerHTML = groups.map(function (g) {
      return '<h2>' + esc(g) + '</h2>' + by[g].map(function (s) {
        var n = s.badge ? s.badge(st) : 0;
        return '<a href="#/' + s.id + '"' + (current === s.id ? ' aria-current="page"' : '') + '><span>' + esc(s.label) + '</span>' + (n ? '<span class="adm-count" aria-label="' + n + ' new">' + n + '</span>' : '') + '</a>';
      }).join('');
    }).join('');
  }
  function route(keepScroll) {
    var list = mine(), id = (location.hash || '').replace(/^#\/?/, '').split('?')[0] || list[0].id;
    var sec = list.filter(function (s) { return s.id === id; })[0] || list[0];
    current = sec.id; paintNav(); closeSide();
    var y = window.scrollY;
    bodyEl.innerHTML = '';
    try { sec.render(bodyEl, W.get(cfg.concept), ctx()); }
    catch (e) { console.error(e); bodyEl.innerHTML = '<div class="empty"><b>This page hit a snag</b>Reload the dashboard. If it keeps happening, reset the demo data from the menu.</div>'; }
    document.title = sec.label + ' | ' + cfg.title;
    window.scrollTo(0, keepScroll ? y : 0);
  }
  function closeSide() { var s = document.querySelector('.adm-side'); if (s) s.classList.remove('open'); var sc = document.querySelector('.adm-scrim'); if (sc) sc.remove(); }
  function openSide() { var s = document.querySelector('.adm-side'); s.classList.add('open'); var sc = h('<div class="adm-scrim"></div>'); sc.addEventListener('click', closeSide); document.body.appendChild(sc); }

  function mount() {
    document.body.classList.add('adm');
    var logo = W.BASE + 'img/logo.png';
    var shell = h(
      '<div class="adm-shell">' +
      '<aside class="adm-side" aria-label="Dashboard menu">' +
      '<div class="adm-brand"><img src="' + logo + '" alt="The Wood"><div><b>' + esc(cfg.short) + '</b><span>Owner dashboard</span></div></div>' +
      '<nav class="adm-nav"></nav>' +
      '<div class="adm-side__foot"><a href="' + cfg.siteUrl + '" target="_blank" rel="noopener">View the website</a><a href="' + cfg.proposalUrl + '">Back to the proposal</a><button type="button" data-reset>Reset the demo data</button><button type="button" data-out>Sign out</button></div>' +
      '</aside>' +
      '<div class="adm-main">' +
      '<header class="adm-top"><div class="adm-top__l"><button class="adm-burger" type="button" aria-label="Open the menu">Menu</button><span class="adm-demo">Demo<span>&nbsp;dashboard, sample data</span></span></div>' +
      '<div class="adm-top__r"><a class="btn btn--sm btn--paper" href="' + cfg.siteUrl + '" target="_blank" rel="noopener">View website</a></div></header>' +
      '<main class="adm-body" id="admBody"></main>' +
      '</div></div>');
    document.body.appendChild(shell);
    bodyEl = shell.querySelector('#admBody');
    shell.querySelector('.adm-burger').addEventListener('click', openSide);
    shell.querySelector('[data-out]').addEventListener('click', function () { window.WoodAuth.signOut(cfg.concept); });
    shell.querySelector('[data-reset]').addEventListener('click', function () {
      confirmBox('This puts every page of this demo back to how it started, including anything you uploaded.', 'Reset the demo').then(function (ok) {
        if (!ok) return; W.reset(cfg.concept); if (cfg.concept === 'commerce') W.shopper.reset(); W.toast('Demo data reset.', true); route();
      });
    });
    window.addEventListener('hashchange', function () { route(); });
    W.on(cfg.concept, function () { paintNav(); });
    route();
  }

  window.WoodAdmin = {
    ui: ui,
    section: function (s) { sections.push(s); },
    init: function (c) {
      cfg = c;
      window.WoodAuth.require(c.concept, { title: c.title, logo: W.BASE + 'img/logo.png', back: c.proposalUrl }, mount);
    }
  };
})();
