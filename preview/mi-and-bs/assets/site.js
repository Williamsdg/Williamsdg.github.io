/* Mi & B's concept — public site behaviour. Needs data.js, store.js (MB), icons.js, views.js (MBV).
   Everything is progressive: the pages are complete without this file; it adds the live open/closed status,
   dashboard-driven regions, the dish sheet, the pickup-order demo, search and sharing. Nothing here talks to a server. */
(function () {
  'use strict';
  var MB = window.MB, V = window.MBV; if (!MB || !V) return;
  var body = document.body, base = body.getAttribute('data-base') || '', page = body.getAttribute('data-page');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = V.esc, ic = V.ic, money = MB.money;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ctx() { return { base: base, when: MB.now() }; }
  function doc() { return MB.doc(); }
  function on(el, ev, fn, o) { if (el) el.addEventListener(ev, fn, o); }
  function get(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  var SS = (function () { try { sessionStorage.setItem('mb-t', '1'); sessionStorage.removeItem('mb-t'); return sessionStorage; } catch (e) { var m = {}; return { getItem: function (k) { return m[k] || null; }, setItem: function (k, v) { m[k] = v; }, removeItem: function (k) { delete m[k]; } }; } })();

  /* ================= toast ================= */
  var toastEl, toastT;
  function toast(html, ms) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); body.appendChild(toastEl); }
    toastEl.innerHTML = html; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 3200);
  }

  /* ================= regions + bindings ================= */
  var TIMED = { 'today-board': 1, status: 1, 'status-long': 1, hours: 1, today: 1, service: 1, 'menu-index': 1, special: 1, 'brunch-hours': 1, announce: 1 };
  var booted = false;
  function renderRegions(onlyTimed) {
    var d = doc(), c = ctx();
    $$('[data-region]').forEach(function (el) {
      var name = el.getAttribute('data-region'); if (onlyTimed && !TIMED[name.split(':')[0]]) return;
      if (booted && (name === 'takeaway-tabs' || name === 'takeaway-panels' || name === 'daytabs' || name === 'dayparts') && onlyTimed) return;
      var html = V.render(name, d, c); if (el.__html === html) return;
      if (!booted && el.innerHTML === html) { el.__html = html; return; }
      el.__html = html; el.innerHTML = html;
      if (booted) $$('.reveal', el).forEach(function (r) { r.classList.add('in'); });
    });
    $$('[data-bind]').forEach(function (el) { var v = get(d, el.getAttribute('data-bind')); if (v != null && el.textContent !== String(v)) el.textContent = v; });
    $$('img[data-photo]').forEach(function (el) {
      var ref = get(d, el.getAttribute('data-photo')); if (!ref || el.__ref === ref) return; var first = el.__ref === undefined; el.__ref = ref;
      if (first && String(ref).indexOf('u:') !== 0 && el.getAttribute('src') === MB.photo(ref, base)) return;
      if (String(ref).indexOf('u:') === 0) { el.removeAttribute('srcset'); el.src = MB.photo(ref, base); } else { el.srcset = MB.photo(ref, base, true) + ' 560w, ' + MB.photo(ref, base) + ' ' + ((window.MB_PHOTOS || {})[ref] || [1200])[0] + 'w'; el.src = MB.photo(ref, base); }
    });
    $$('[data-link]').forEach(function (el) {
      var k = el.getAttribute('data-link'), b = d.biz, h = k === 'tel' ? 'tel:' + String(b.phone).replace(/[^\d+]/g, '').replace(/^(\d{10})$/, '+1$1') : k === 'email' ? 'mailto:' + b.email : k === 'maps' ? b.maps : (b.social || {})[k];
      if (h && el.getAttribute('href') !== h) el.setAttribute('href', h);
    });
    var se = $('[data-special-empty]'); if (se) se.hidden = MB.specialState(d, c.when) === 'live';
    applyDay(); applyTakeawayTab(); applyMenuFilter(); applyCatering(); renderCart(); markPreviewLinks();
  }

  /* ================= header, drawer, sticky offsets ================= */
  var top = $('.top'), drawer = $('#drawer'), menuBtn = $('.menu-btn');
  function measure() {
    var h = top ? top.offsetHeight : 76, tools = $('[data-menu-tools]');
    document.documentElement.style.setProperty('--top-h', h + 'px');
    if (tools) document.documentElement.style.setProperty('--tools-h', tools.offsetHeight + 'px');
    document.documentElement.style.scrollPaddingTop = (h + (tools ? tools.offsetHeight : 0) + 24) + 'px';
  }
  function setDrawer(open) {
    if (!drawer) return; drawer.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.lastElementChild.textContent = open ? 'Close' : 'Menu'; body.style.overflow = open ? 'hidden' : '';
    if (open) { drawer.style.paddingTop = (top.getBoundingClientRect().bottom + 28) + 'px'; var a = $('a', drawer); if (a) a.focus(); }
  }
  on(menuBtn, 'click', function () { setDrawer(drawer.hidden); });
  on(document, 'keydown', function (e) { if (e.key === 'Escape' && drawer && !drawer.hidden) { setDrawer(false); menuBtn.focus(); } });
  on(window, 'resize', function () { measure(); if (window.innerWidth > 1180 && drawer && !drawer.hidden) setDrawer(false); });

  /* ================= reveals + pausing off-screen illustration ================= */
  function watch() {
    var revs = $$('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { revs.forEach(function (r) { r.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    revs.forEach(function (r) { io.observe(r); });
    setTimeout(function () { $$('.reveal:not(.in)').forEach(function (r) { var b = r.getBoundingClientRect(); if (b.top < innerHeight) r.classList.add('in'); }); }, 2600);
    var po = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('paused', !e.isIntersecting); }); }, { rootMargin: '120px' });
    $$('svg.art').forEach(function (s) { if ($('.sway,.wave-layer,.glint,.bob,.fly,.spin,.twinkle,.pin-bounce,.sail-across', s)) po.observe(s); });
  }

  /* ================= stay or go ================= */
  on(document, 'click', function (e) {
    var b = e.target.closest('[data-choose]'); if (!b) return;
    var v = b.getAttribute('data-choose'); $('.choose-grid').setAttribute('data-active', v);
    $$('[data-choose]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
  });

  /* ================= sunrise to sunset ================= */
  var dayPart = null;
  function applyDay() {
    var sec = $('#day'); if (!sec) return; var part = dayPart || MB.dayPart(doc(), MB.now());
    sec.setAttribute('data-part', part);
    $$('.day-tabs [role=tab]', sec).forEach(function (t) { var onn = t.getAttribute('data-part') === part; t.setAttribute('aria-selected', String(onn)); t.tabIndex = onn ? 0 : -1; });
    $$('.daypanel', sec).forEach(function (p) { p.hidden = p.getAttribute('data-part') !== part; });
  }
  on(document, 'click', function (e) { var t = e.target.closest('.day-tabs [role=tab]'); if (!t) return; dayPart = t.getAttribute('data-part'); applyDay(); });
  on(document, 'keydown', function (e) {
    var t = e.target.closest && e.target.closest('.day-tabs [role=tab], .tk-tabs [role=tab]'); if (!t || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    var all = $$('[role=tab]', t.parentNode), i = all.indexOf(t), n = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; n.focus(); n.click(); e.preventDefault();
  });

  /* ================= dish sheet ================= */
  var sheet = null, cur = null;
  function closeDlg(d) { if (d && d.open) d.close(); }
  function makeDialog(cls) {
    var d = document.createElement('dialog'); d.className = cls; body.appendChild(d);
    on(d, 'click', function (e) { if (e.target === d) closeDlg(d); if (e.target.closest('[data-close]')) closeDlg(d); });
    return d;
  }
  function openDlg(d) { if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); }
  function needsChoice(it, d) { return !!(it.v && it.v.length) || (it.m || []).some(function (g) { return d.mods[g]; }); }
  function quickAdd(f) { var it = f.item; MB.cartAdd({ id: it.id, n: it.n, qty: 1, unit: it.p, opts: [], note: '', photo: it.photo || '' }); added(it.n); }
  function added(name) { toast(esc(name) + ' added to your pickup order. <a href="' + base + 'checkout/">Review order</a>'); var fab = $('.cart-fab'); if (fab) { fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump'); } }
  function openDish(id, wantAdd) {
    var d = doc(), f = MB.find(d, id); if (!f) return; var it = f.item, m = f.menu, can = MB.orderable(it, m);
    if (wantAdd && can && !needsChoice(it, d)) { quickAdd(f); return; }
    if (!sheet) sheet = makeDialog('sheet');
    cur = { id: id, qty: 1 };
    var opts = '';
    if (it.v && it.v.length) opts += '<fieldset class="opt" data-group="v" data-min="1" data-max="1" data-name="Size or style"><legend>Choose one <small>Required</small></legend>' + it.v.map(function (v, i) { return '<label><input type="radio" name="v" value="' + i + '"' + (can ? '' : ' disabled') + '><span>' + esc(v[0]) + '</span><b>' + money(v[1]) + '</b></label>'; }).join('') + '</fieldset>';
    (it.m || []).forEach(function (gid) {
      var g = d.mods[gid]; if (!g) return; var single = g.max === 1 && g.min === 1;
      opts += '<fieldset class="opt" data-group="' + esc(gid) + '" data-min="' + g.min + '" data-max="' + g.max + '" data-name="' + esc(g.name) + '"><legend>' + esc(g.name) + ' <small>' + (g.min ? 'Required' : g.max > 1 ? 'Optional, up to ' + g.max : 'Optional') + '</small></legend>' +
        g.opts.map(function (o, i) { return '<label><input type="' + (single ? 'radio' : 'checkbox') + '" name="g-' + esc(gid) + '" value="' + i + '"' + (can ? '' : ' disabled') + '><span>' + esc(o[0]) + '</span>' + (o[1] ? '<b>+' + money(o[1]) + '</b>' : '') + '</label>'; }).join('') + '</fieldset>';
    });
    var share = shareButtons('menus/' + m.id + '/?dish=' + it.id, it.n + ' at Mi & B’s');
    var foot = it.sold ? '<div class="sheet-foot sheet-foot--note"><p><b>Sold out today.</b> It will be back on the menu soon.</p></div>'
      : can ? '<div class="sheet-foot"><span class="stepper"><button type="button" data-qty="-1" aria-label="One fewer">' + ic('minus') + '</button><output data-qty-out aria-live="polite">1</output><button type="button" data-qty="1" aria-label="One more">' + ic('plus') + '</button></span><button class="btn btn--coral" type="submit" data-add-btn>Add to pickup order</button><p class="sheet-err" data-err role="alert" hidden></p></div>'
        : '<div class="sheet-foot sheet-foot--note"><p>' + (m.id === 'catering' ? 'Catering is arranged with the restaurant. <a href="' + base + 'catering/#builder">Build a platter order</a>' : m.id === 'dinner' ? 'Dinner is served at the table, Thursday to Saturday from 5:30pm.' : 'Served at the table and the bar.') + '</p></div>';
    sheet.className = 'sheet' + (it.photo ? '' : ' sheet--plain');
    sheet.setAttribute('aria-labelledby', 'dish-h');
    sheet.innerHTML = '<button type="button" class="sheet-close" data-close aria-label="Close">' + ic('close') + '</button>' +
      (it.photo ? '<div class="sheet-photo">' + V.img(it.photo, ctx(), it.n, { sizes: '(min-width: 760px) 420px, 100vw' }) + '</div>' : '') +
      '<form class="sheet-main" novalidate><div class="sheet-scroll"><p class="sheet-from">' + (it.heart ? 'a house favourite, ' : '') + 'from the ' + esc(m.name.toLowerCase()) + ' menu</p><h2 id="dish-h">' + esc(it.n) + '</h2><p class="sheet-price">' + MB.priceLabel(it) + '</p>' +
      (it.d ? '<p class="sheet-desc">' + esc(it.d) + '</p>' : '') + ((it.diet || []).length ? '<div class="sheet-tags">' + V.tags(it) + '</div>' : '') + opts +
      (can ? '<label class="field" style="margin-top:1.2rem"><span>Special instructions <i>Optional</i></span><textarea name="note" rows="2" maxlength="160" placeholder="No onions, sauce on the side"></textarea></label>' : '') +
      '<p class="sheet-diet">Dietary labels are the ones the restaurant publishes. Please tell the team about any allergy.</p><div class="share-row" aria-label="Share this dish">' + share + '</div></div>' + foot + '</form>';
    openDlg(sheet); price();
  }
  function selection() {
    var d = doc(), f = MB.find(d, cur.id), it = f.item, unit = it.p != null ? +it.p : 0, opts = [], missing = [];
    $$('fieldset.opt', sheet).forEach(function (fs) {
      var gid = fs.getAttribute('data-group'), min = +fs.getAttribute('data-min'), picked = $$('input:checked', fs);
      if (picked.length < min) missing.push(fs.getAttribute('data-name'));
      picked.forEach(function (inp) {
        if (gid === 'v') { var v = it.v[+inp.value]; unit = +v[1]; opts.unshift(v[0]); }
        else { var g = d.mods[gid], o = g.opts[+inp.value]; unit += +o[1] || 0; opts.push(g.name + ': ' + o[0]); }
      });
    });
    return { unit: unit, opts: opts, missing: missing, it: it };
  }
  /* only touch the label when it changes: Safari drops a tap if the button's text node is replaced between touch down and up */
  function price() { var b = $('[data-add-btn]', sheet); if (!b) return; var s = selection(), t = 'Add to pickup order, ' + money(s.unit * cur.qty); if (b.textContent !== t) b.textContent = t; }
  on(document, 'change', function (e) {
    if (!sheet || !sheet.contains(e.target)) return; var fs = e.target.closest('fieldset.opt'); if (!fs) return;
    if (fs && e.target.type === 'checkbox') { var max = +fs.getAttribute('data-max'); if ($$('input:checked', fs).length > max) { e.target.checked = false; toast('Choose up to ' + max + ' here.'); } }
    var er = $('[data-err]', sheet); if (er) er.hidden = true; price();
  });
  on(document, 'click', function (e) {
    var q = e.target.closest('[data-qty]'); if (q && sheet && sheet.contains(q)) { cur.qty = Math.max(1, Math.min(20, cur.qty + (+q.getAttribute('data-qty')))); $('[data-qty-out]', sheet).textContent = cur.qty; price(); return; }
    var t = e.target.closest('[data-dish]'); if (t) { e.preventDefault(); openDish(t.getAttribute('data-dish'), t.hasAttribute('data-add')); }
  });
  on(document, 'submit', function (e) {
    if (!sheet || !sheet.contains(e.target)) return; e.preventDefault(); var s = selection(), er = $('[data-err]', sheet);
    if (s.missing.length) { er.textContent = 'Please choose: ' + s.missing.join(', ') + '.'; er.hidden = false; var fs = $$('fieldset.opt', sheet).filter(function (f) { return s.missing.indexOf(f.getAttribute('data-name')) >= 0; })[0]; if (fs) { fs.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); var i = $('input', fs); if (i) i.focus({ preventScroll: true }); } return; }
    var note = ($('textarea[name=note]', sheet) || {}).value || '';
    MB.cartAdd({ id: s.it.id, n: s.it.n, qty: cur.qty, unit: s.unit, opts: s.opts, note: note.trim(), photo: s.it.photo || '' });
    closeDlg(sheet); added(s.it.n);
  });

  /* ================= cart ================= */
  var cartDlg = null;
  function cartHTML() {
    var c = MB.cart(), t = MB.totals(c.lines);
    if (!c.lines.length) return '<div class="cart-body"><div class="cart-empty">' + ic('bag') + '<p><b>Your pickup order is empty.</b></p><p>Add a sandwich, a bowl or brunch from the takeaway menu.</p>' + (page === 'takeaway' ? '' : '<a class="btn" href="' + base + 'takeaway/">Browse takeaway options</a>') + '</div></div>';
    return '<div class="cart-body"><ul class="cart-lines">' + c.lines.map(lineHTML).join('') + '</ul><div class="cart-foot">' + totalsHTML(t) + (page === 'checkout' ? '' : '<a class="btn btn--coral" href="' + base + 'checkout/">Choose a pickup time</a>') + '<p class="cart-demo">Demonstration only. No payment is taken.</p></div></div>';
  }
  function lineHTML(l) {
    return '<li class="cart-line"><div><b>' + esc(l.n) + '</b>' + (l.opts.length ? '<small>' + l.opts.map(esc).join(', ') + '</small>' : '') + (l.note ? '<small>Note: ' + esc(l.note) + '</small>' : '') + '</div><span class="cart-price">' + money(l.unit * l.qty) + '</span><span class="stepper"><button type="button" data-line="' + esc(l.key) + '" data-d="-1" aria-label="One fewer ' + esc(l.n) + '">' + ic('minus') + '</button><output>' + l.qty + '</output><button type="button" data-line="' + esc(l.key) + '" data-d="1" aria-label="One more ' + esc(l.n) + '">' + ic('plus') + '</button></span></li>';
  }
  function totalsHTML(t) { return '<dl class="totals"><div><dt>Subtotal</dt><dd>' + money(t.sub) + '</dd></div><div><dt>VAT (10%)</dt><dd>' + money(t.vat) + '</dd></div><div class="grand"><dt>Total</dt><dd>' + money(t.total) + '</dd></div></dl>'; }
  function renderCart() {
    var c = MB.cart(), t = MB.totals(c.lines);
    $$('[data-cart-count]').forEach(function (e) { e.textContent = t.count; });
    var fab = $('.cart-fab'); if (fab) fab.hidden = !t.count || page === 'checkout';
    $$('[data-cart-line]').forEach(function (e) { e.textContent = t.count ? t.count + (t.count === 1 ? ' item' : ' items') + ' in your sample order, ' + money(t.sub) + ' before VAT.' : 'Tap a dish to start your order.'; });
    $$('[data-cart-link]').forEach(function (e) { e.hidden = !t.count; });
    $$('.pick').forEach(function (p) { var id = p.getAttribute('data-dish'); p.classList.toggle('is-added', c.lines.some(function (l) { return l.id === id; })); });
    var panel = $('[data-cart-panel]'); if (panel) { var h = '<h2>Your pickup order</h2>' + cartHTML(); if (panel.__h !== h) { panel.__h = h; panel.innerHTML = h; } }
    if (cartDlg && cartDlg.open) $('.cartd-in', cartDlg).innerHTML = cartHTML();
    renderCheckout();
  }
  on(document, 'click', function (e) {
    var l = e.target.closest('[data-line]'); if (l) { var c = MB.cart(), line = c.lines.filter(function (x) { return x.key === l.getAttribute('data-line'); })[0]; if (line) MB.cartQty(line.key, line.qty + (+l.getAttribute('data-d'))); return; }
    if (e.target.closest('[data-cart-open]')) {
      if (!cartDlg) { cartDlg = makeDialog('cartd'); cartDlg.setAttribute('aria-label', 'Your pickup order'); }
      cartDlg.innerHTML = '<div class="cartd-head"><h2>Your pickup order</h2><button type="button" class="sheet-close" data-close aria-label="Close">' + ic('close') + '</button></div><div class="cartd-in">' + cartHTML() + '</div>'; openDlg(cartDlg);
    }
  });

  /* ================= pickup time (home sample order) ================= */
  function fillPickup() {
    var sel = $('[data-pickup]'); if (!sel) return; var days = MB.pickupSlots(doc(), MB.now()), saved = SS.getItem('mb.pickup') || '';
    sel.innerHTML = days.length ? days.map(function (d) { return '<optgroup label="' + d.label + ', ' + d.date + '">' + d.slots.map(function (s) { return '<option value="' + s.iso + '"' + (s.iso === saved ? ' selected' : '') + '>' + d.label + ' at ' + s.label + '</option>'; }).join('') + '</optgroup>'; }).join('') : '<option value="">No pickup times in the next few days</option>';
    if (!saved && sel.value) SS.setItem('mb.pickup', sel.value);
  }
  on(document, 'change', function (e) { if (e.target.matches && e.target.matches('[data-pickup]')) SS.setItem('mb.pickup', e.target.value); });

  /* ================= sharing ================= */
  function absUrl(path) { var u = new URL(base + path, location.href); u.searchParams.delete('preview'); u.searchParams.delete('now'); return u.href; }
  function shareButtons(path, title) {
    var u = absUrl(path), t = encodeURIComponent(title + ' ' + u);
    return '<a class="btn btn--line btn--sm" href="https://wa.me/?text=' + t + '" target="_blank" rel="noopener">' + ic('whatsapp') + 'WhatsApp</a><a class="btn btn--line btn--sm" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u) + '" target="_blank" rel="noopener">' + ic('facebook') + 'Facebook</a>' +
      (navigator.share ? '<button type="button" class="btn btn--line btn--sm" data-native="' + esc(u) + '" data-title="' + esc(title) + '">' + ic('share') + 'Share</button>' : '') + '<button type="button" class="btn btn--line btn--sm" data-copy="' + esc(u) + '">' + ic('link') + 'Copy link</button>';
  }
  var shareDlg = null;
  function loadQR(cb) { if (window.qrcode) return cb(); var s = document.createElement('script'); s.src = base + 'assets/qrcode.js'; s.onload = function () { cb(false); }; s.onerror = function () { cb(true); }; document.head.appendChild(s); }
  function openShare(path, title) {
    if (!shareDlg) shareDlg = makeDialog('sheet sheet--plain');
    var u = absUrl(path);
    shareDlg.setAttribute('aria-labelledby', 'share-h');
    shareDlg.innerHTML = '<button type="button" class="sheet-close" data-close aria-label="Close">' + ic('close') + '</button><div class="sheet-main"><div class="sheet-scroll"><p class="sheet-from">pass it on</p><h2 id="share-h">' + esc(title) + '</h2><div class="share-links">' + shareButtons(path, title).replace(/btn--sm/g, '') + '</div><div class="share-qr"><div data-qr aria-hidden="true"></div><p><b>Scan to open on a phone.</b><br>' + esc(u) + '</p></div></div></div>';
    openDlg(shareDlg);
    loadQR(function (err) { var box = $('[data-qr]', shareDlg); if (!box || err || !window.qrcode) return; var q = window.qrcode(0, 'M'); q.addData(u); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); var svg = $('svg', box); if (svg) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'QR code for ' + title); } });
  }
  on(document, 'click', function (e) {
    var s = e.target.closest('[data-share]'); if (s) { openShare(s.getAttribute('data-share'), s.getAttribute('data-share-title') || document.title); return; }
    var c = e.target.closest('[data-copy]'); if (c) { var u = c.getAttribute('data-copy'); var done = function () { toast('Link copied.'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, function () { fallbackCopy(u); done(); }); else { fallbackCopy(u); done(); } return; }
    var n = e.target.closest('[data-native]'); if (n && navigator.share) navigator.share({ title: n.getAttribute('data-title'), url: n.getAttribute('data-native') }).catch(function () {});
  });
  function fallbackCopy(t) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }

  /* ================= menu page: search, dietary filters, section tabs ================= */
  var mq = '', mdiet = [];
  function applyMenuFilter() {
    var sheetEl = $('#menu-sheet'); if (!sheetEl) return; var any = false, q = mq.trim().toLowerCase();
    $$('[data-section]', sheetEl).forEach(function (sec) {
      var vis = 0, rows = $$('.dish', sec);
      rows.forEach(function (r) { var okQ = !q || r.getAttribute('data-text').indexOf(q) >= 0, ds = ' ' + r.getAttribute('data-diet') + ' ', okD = mdiet.every(function (d) { return ds.indexOf(' ' + d + ' ') >= 0; }); r.hidden = !(okQ && okD); if (!r.hidden) vis++; });
      if (!rows.length) { sec.hidden = !!(q || mdiet.length) && !$$('.fillings li', sec).some(function (li) { return !q || li.textContent.toLowerCase().indexOf(q) >= 0; }) || (mdiet.length > 0); if (!sec.hidden) vis = 1; } else sec.hidden = !vis;
      if (vis) any = true;
      var tab = $('.mtabs a[data-spy="' + sec.id + '"]'); if (tab) tab.hidden = sec.hidden;
    });
    var em = $('[data-menu-empty]'); if (em) em.hidden = any;
  }
  on(document, 'input', function (e) { if (e.target.matches && e.target.matches('[data-menu-search]')) { mq = e.target.value; applyMenuFilter(); } });
  on(document, 'click', function (e) {
    var f = e.target.closest('[data-diet-filter]'); if (f) { var k = f.getAttribute('data-diet-filter'), i = mdiet.indexOf(k); if (i >= 0) mdiet.splice(i, 1); else mdiet.push(k); f.setAttribute('aria-pressed', String(i < 0)); applyMenuFilter(); return; }
    if (e.target.closest('[data-menu-clear]')) { mq = ''; mdiet = []; var s = $('[data-menu-search]'); if (s) s.value = ''; $$('[data-diet-filter]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); applyMenuFilter(); if (s) s.focus(); }
  });
  function spy() {
    var tabs = $$('.mtabs a'); if (!tabs.length) return; var line = (top ? top.offsetHeight : 76) + ($('[data-menu-tools]') ? $('[data-menu-tools]').offsetHeight : 0) + 40, curId = null;
    $$('#menu-sheet [data-section]').forEach(function (s) { if (!s.hidden && s.getBoundingClientRect().top <= line) curId = s.id; });
    tabs.forEach(function (a) { var onn = a.getAttribute('data-spy') === curId; if (a.classList.contains('is-on') !== onn) { a.classList.toggle('is-on', onn); if (onn && a.parentNode.scrollWidth > a.parentNode.clientWidth) a.parentNode.scrollTo({ left: a.offsetLeft - 40, behavior: reduce ? 'auto' : 'smooth' }); } });
  }

  /* ================= takeaway ================= */
  var tkTab = null;
  function applyTakeawayTab() {
    var tabs = $$('.tk-tabs [role=tab]'); if (!tabs.length) return;
    if (!tkTab) { var want = new URLSearchParams(location.search).get('menu'); tkTab = tabs.some(function (t) { return t.getAttribute('data-tk') === want; }) ? want : (tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]).getAttribute('data-tk'); }
    if (!tabs.some(function (t) { return t.getAttribute('data-tk') === tkTab; })) tkTab = tabs[0].getAttribute('data-tk');
    tabs.forEach(function (t) { var onn = t.getAttribute('data-tk') === tkTab; t.setAttribute('aria-selected', String(onn)); t.tabIndex = onn ? 0 : -1; });
    $$('[data-tk-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-tk-panel') !== tkTab; });
  }
  on(document, 'click', function (e) { var t = e.target.closest('.tk-tabs [role=tab]'); if (t) { tkTab = t.getAttribute('data-tk'); applyTakeawayTab(); } });

  /* ================= checkout ================= */
  var coSlot = null, coMore = false, coDone = false;
  function renderCheckout() {
    var co = $('[data-checkout]'); if (!co || coDone) return; var c = MB.cart(), t = MB.totals(c.lines), form = $('.co-form', co);
    if (!c.lines.length) { form.hidden = true; var d = $('[data-co-done]', co); d.hidden = false; d.innerHTML = '<div class="cart-empty">' + ic('bag') + '<h2>Your pickup order is empty</h2><p>Add a sandwich, a bowl or brunch and come back to choose a time.</p><a class="btn btn--coral" href="' + base + 'takeaway/">Browse takeaway options</a></div>'; return; }
    form.hidden = false; $('[data-co-done]', co).hidden = true;
    var lh = '<ul class="cart-lines" style="padding:0">' + c.lines.map(lineHTML).join('') + '</ul>'; var le = $('[data-co-lines]', co); if (le.__h !== lh) { le.__h = lh; le.innerHTML = lh; }
    var days = MB.pickupSlots(doc(), MB.now()), saved = coSlot || SS.getItem('mb.pickup') || '', all = []; days.forEach(function (d) { d.slots.forEach(function (s) { all.push(s.iso); }); });
    if (all.indexOf(saved) < 0) saved = all[0] || ''; coSlot = saved;
    var sh = days.length ? days.map(function (d, di) {
      var list = d.slots, cut = !coMore && list.length > 12, show = cut ? list.slice(0, 12) : list; if (cut && list.some(function (s) { return s.iso === saved; }) && !show.some(function (s) { return s.iso === saved; })) show = list, cut = false;
      return '<div class="slot-day"><h3>' + d.label + ', ' + d.date + '</h3><div class="slots">' + show.map(function (s) { return '<label><input type="radio" name="slot" value="' + s.iso + '" data-label="' + d.label + ' at ' + s.label + '"' + (s.iso === saved ? ' checked' : '') + '><span>' + s.label + '</span></label>'; }).join('') + '</div>' + (cut ? '<button type="button" class="linkish slots-more" data-slots-more>Show later times</button>' : '') + '</div>';
    }).join('') : '<p>No pickup times are open in the next few days. Please call the restaurant.</p>';
    var se = $('[data-co-slots]', co); if (se.__h !== sh) { se.__h = sh; se.innerHTML = sh; }
    var pick = $('input[name=slot]:checked', co);
    $('[data-co-summary]', co).innerHTML = '<p><b>' + t.count + (t.count === 1 ? ' item' : ' items') + '</b> for pickup <b>' + (pick ? pick.getAttribute('data-label') : 'at a time to be chosen') + '</b> at ' + esc(doc().biz.addr[0]) + '.</p>' + totalsHTML(t);
  }
  on(document, 'click', function (e) { if (e.target.closest('[data-slots-more]')) { coMore = true; renderCheckout(); } });
  on(document, 'change', function (e) { if (e.target.name === 'slot') { coSlot = e.target.value; SS.setItem('mb.pickup', coSlot); renderCheckout(); } });
  on(document, 'submit', function (e) {
    var form = e.target.closest('.co-form'); if (!form) return; e.preventDefault(); var co = $('[data-checkout]'), err = $('[data-co-error]', co), f = form.elements, pick = $('input[name=slot]:checked', form), c = MB.cart();
    var bad = !c.lines.length ? 'Your order is empty.' : !pick ? 'Choose a pickup time.' : !f.name.value.trim() ? 'Add a name for the order.' : f.phone.value.replace(/\D/g, '').length < 7 ? 'Add a mobile number so the restaurant could reach you.' : '';
    if (bad) { err.textContent = bad; err.hidden = false; var el = !pick ? $('input[name=slot]', form) : !f.name.value.trim() ? f.name : f.phone; if (el) el.focus(); return; }
    err.hidden = true; var lines = MB.clone(c.lines), t = MB.totals(lines), label = pick.getAttribute('data-label');
    coDone = true; var id = MB.placeOrder({ name: f.name.value.trim(), phone: f.phone.value.trim(), note: f.note.value.trim(), lines: lines, pickupAt: pick.value, pickupLabel: label });
    SS.removeItem('mb.pickup'); form.hidden = true; var d = $('[data-co-done]', co); d.hidden = false;
    d.innerHTML = '<p class="hand">see you soon</p><h2>Demo order placed</h2><p class="co-num">' + id + '</p><p>Pickup <b>' + esc(label) + '</b>, Nassau time, for <b>' + esc(f.name.value.trim()) + '</b>.<br>' + esc(doc().biz.pickup) + '</p><div class="co-recap"><ul>' + lines.map(function (l) { return '<li><span>' + l.qty + ' × ' + esc(l.n) + (l.opts.length ? '<small>' + l.opts.map(esc).join(', ') + '</small>' : '') + '</span><b>' + money(l.unit * l.qty) + '</b></li>'; }).join('') + '</ul>' + totalsHTML(t) + '</div><p class="co-hint">This was a demonstration. No order reached the restaurant and nothing was charged. The order is waiting on the restaurant’s Island Desk in this browser, exactly as staff would see it.</p><div class="co-done-cta"><a class="btn btn--coral" href="' + base + 'admin.html#orders" target="_blank" rel="noopener">See it on the Island Desk</a><a class="btn btn--line" href="' + base + 'takeaway/">Start another order</a></div>';
    d.focus(); d.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ================= catering builder + inquiry ================= */
  var cb = {};
  function applyCatering() {
    var est = $('[data-est]'); if (!est) return; var lines = [], platters = 0, sub = 0;
    $$('[data-cb]').forEach(function (row) {
      var k = row.getAttribute('data-cb'), q = cb[k] || 0; $('output', row).textContent = q; row.classList.toggle('is-on', q > 0);
      if (q) { var p = +row.getAttribute('data-price'); lines.push({ n: row.getAttribute('data-name'), p: p, qty: q }); sub += p * q; if (/^ca-(sandwich|wrap)-platter/.test(k)) platters += q; }
    });
    var subEl = $('[data-cb-sub]'); if (subEl && subEl.checked && platters) { lines.push({ n: 'Bread substitution', p: 5, qty: platters }); sub += 5 * platters; }
    var vat = Math.round(sub * MB.VAT * 100) / 100, total = sub + vat; est.__lines = lines;
    est.innerHTML = '<h2>Your estimate</h2>' + (lines.length ? '<ul>' + lines.map(function (l) { return '<li><span>' + l.qty + ' × ' + esc(l.n) + '</span><b>' + money(l.p * l.qty) + '</b></li>'; }).join('') + '</ul><dl class="totals"><div><dt>Subtotal</dt><dd>' + money(sub) + '</dd></div><div><dt>VAT (10%)</dt><dd>' + money(vat) + '</dd></div><div class="grand"><dt>Estimated total</dt><dd>' + money(total) + '</dd></div><div><dt>50% deposit to confirm</dt><dd>' + money(Math.round(total * 50) / 100) + '</dd></div></dl>' : '<p>Add platters and salads on the left and your estimate appears here.</p>') + '<p class="est-note">An estimate from the published catering menu. The restaurant confirms the final total.</p>';
  }
  on(document, 'click', function (e) { var b = e.target.closest('[data-cb] [data-step]'); if (!b) return; var k = b.closest('[data-cb]').getAttribute('data-cb'); cb[k] = Math.max(0, Math.min(30, (cb[k] || 0) + (+b.getAttribute('data-step')))); applyCatering(); });
  on(document, 'change', function (e) { if (e.target.matches && e.target.matches('[data-cb-sub]')) applyCatering(); });
  on(document, 'submit', function (e) {
    var form = e.target.closest('[data-inquiry]'); if (!form) return; e.preventDefault(); var f = form.elements, err = $('[data-inq-error]', form), today = MB.nas().ymd;
    var bad = !f.date.value ? ['Choose the event date.', f.date] : f.date.value < today ? ['The event date is in the past.', f.date] : !(+f.guests.value > 0) ? ['How many guests are you feeding?', f.guests] : !f.occasion.value ? ['Choose the occasion.', f.occasion] : !f.name.value.trim() ? ['Add your name.', f.name] : !/^\S+@\S+\.\S+$/.test(f.email.value.trim()) ? ['Add an email address so the restaurant could reply.', f.email] : null;
    if (bad) { err.textContent = bad[0]; err.hidden = false; bad[1].focus(); return; }
    err.hidden = true; var est = $('[data-est]'), fills = $$('input[name=fill]:checked').map(function (i) { return i.value; });
    var id = MB.addInquiry({ name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), date: f.date.value, guests: +f.guests.value, occasion: f.occasion.value, prefs: (f.prefs.value.trim() + (fills.length ? (f.prefs.value.trim() ? ' ' : '') + 'Fillings: ' + fills.join(', ') + '.' : '')), budget: f.budget.value, notes: f.notes.value.trim(), platter: MB.clone((est && est.__lines) || []) });
    form.hidden = true; var d = $('[data-inq-done]'); d.hidden = false;
    d.innerHTML = '<p class="hand">thank you</p><h2>Demo inquiry saved</h2><p>Reference <b>' + id + '</b> for ' + esc(f.occasion.value.toLowerCase()) + ' on ' + MB.longDate(f.date.value) + ', ' + (+f.guests.value) + ' guests.</p><p class="co-hint">This was a demonstration. Nothing was sent to the restaurant. The inquiry is waiting in the Island Desk in this browser.</p><p><a class="btn btn--coral" href="' + base + 'admin.html#catering" target="_blank" rel="noopener">See it on the Island Desk</a></p>';
    d.focus(); d.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  });
  /* contact page message (demo) */
  on(document, 'submit', function (e) {
    var form = e.target.closest('[data-message]'); if (!form) return; e.preventDefault(); var f = form.elements, err = $('[data-msg-error]', form), done = $('[data-msg-done]', form);
    var bad = !f.first.value.trim() ? ['Add your first name.', f.first] : !/^\S+@\S+\.\S+$/.test(f.email.value.trim()) ? ['Add an email address.', f.email] : !f.message.value.trim() ? ['Write a message.', f.message] : null;
    if (bad) { err.textContent = bad[0]; err.hidden = false; done.hidden = true; bad[1].focus(); return; }
    err.hidden = true; done.hidden = false; done.textContent = 'Thanks, ' + f.first.value.trim() + '. This is a demonstration, so your message was not sent. Please call or email the restaurant directly.'; form.reset(); done.focus();
  });

  /* ================= dashboard preview mode ================= */
  function markPreviewLinks() {
    if (!MB.preview) return;
    $$('a[href]').forEach(function (a) { var h = a.getAttribute('href'); if (/^(https?:|mailto:|tel:|#)/.test(h) || /preview=1/.test(h) || /admin\.html/.test(h)) return; var p = h.split('#'); a.setAttribute('href', p[0] + (p[0].indexOf('?') >= 0 ? '&' : '?') + 'preview=1' + (p[1] ? '#' + p[1] : '')); });
    if (!$('.preview-flag')) { var f = document.createElement('div'); f.className = 'preview-flag'; f.textContent = 'Draft preview: not published yet'; body.appendChild(f); }
  }

  /* ================= boot ================= */
  $$('[data-share-row]').forEach(function (el) { el.innerHTML = shareButtons(el.getAttribute('data-share-row'), el.getAttribute('data-share-title') || document.title); });
  measure(); renderRegions(); booted = true; fillPickup(); watch(); spy();
  on(window, 'scroll', spy, { passive: true });
  on(window, 'load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  MB.on(function (t) { if (t === 'cart') { renderCart(); return; } if (t === 'ops' || t === 'media' && !MB.preview) { if (t === 'ops') return; } renderRegions(); if (t === 'live' || t === 'draft' || t === 'clock') fillPickup(); });
  setInterval(function () { renderRegions(true); }, 30000);
  var dishParam = new URLSearchParams(location.search).get('dish'); if (dishParam) setTimeout(function () { openDish(dishParam, false); }, 250);
  if (location.hash && $(location.hash)) setTimeout(function () { var el = $(location.hash); if (el) el.scrollIntoView(); }, 300);
})();
