/* Sienna Cloud concept: public site behavior. Reads and writes the shared demo store (store.js). */
(function () {
  'use strict';
  var SC = window.SC, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = SC.esc, PAGE = document.body.dataset.page || '';
  var Q = new URLSearchParams(location.search);
  var ICON = function (n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  SC.icon = ICON;

  /* ---------- toast ---------- */
  var toastEl, toastT;
  SC.toast = function (msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl); }
    toastEl.innerHTML = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3600);
  };

  /* ---------- shared bits ---------- */
  function no(it) { return 'No. ' + String(parseInt(it.id.replace(/\D/g, ''), 10)); }
  SC.no = no;
  function availClass(it) { return it.status === 'hold' ? 'avail--hold' : it.status === 'sold' ? 'avail--sold' : it.status === 'archived' ? 'avail--archived' : ''; }
  function statusText(it) { if (it.notForSale) return 'Not for sale'; return SC.STATUS[it.status] || it.status; }
  function eraText(it) { return it.era || ''; }
  function card(it, o) {
    o = o || {};
    var sold = it.status === 'sold', fav = SC.isFav(it.id), href = 'piece.html?id=' + encodeURIComponent(it.id);
    var tagCls = it.status === 'hold' ? ' tag--hold' : sold ? ' tag--sold' : '';
    var price = sold ? 'Sold' : SC.priceText(it);
    return '<article class="card' + (sold ? ' card--sold' : '') + '">' +
      '<div class="card__fig"><a href="' + href + '" class="card__ph" tabindex="-1" aria-hidden="true">' + (sold ? '<span class="stamp">Sold</span>' : '') + SC.pic(it.photos[0], { alt: '', sizes: o.sizes || '(max-width: 700px) 72vw, 300px' }) + '</a>' +
      '<span class="tag' + tagCls + '"><span class="no">' + no(it) + '</span><span class="pr">' + esc(price) + '</span>' + (it.source === 'demo' ? '<span class="sm">sample</span>' : '') + '</span>' +
      '<button class="iconbtn fav" type="button" data-fav="' + it.id + '" aria-pressed="' + fav + '" aria-label="Save ' + esc(it.title) + ' to favorites">' + ICON('heart') + '</button></div>' +
      '<h3 class="card__t"><a href="' + href + '" style="text-decoration:none">' + esc(it.title) + '</a></h3>' +
      '<p class="card__m"><span>' + esc(it.kind === 'found' ? eraText(it) : (it.series || it.medium || '')) + '</span><span class="st' + (it.status !== 'available' ? ' st--' + it.status : '') + '">' + (sold && it.soldAt ? 'Sold ' + SC.fdateY(it.soldAt) : statusText(it)) + '</span></p>' +
      '</article>';
  }
  SC.card = card;
  function hydrate(root) { SC.media.hydrate(root); syncFavs(root); }
  function syncFavs(root) { $$('[data-fav]', root).forEach(function (b) { b.setAttribute('aria-pressed', SC.isFav(b.dataset.fav)); }); }
  function counts() {
    $$('[data-fav-count]').forEach(function (e) { var n = SC.visitor().favs.length; e.textContent = n || ''; e.dataset.n = n; });
    $$('[data-cart-count]').forEach(function (e) { var n = SC.cartCount(); e.textContent = n || ''; e.dataset.n = n; });
  }
  function statusUI() {
    var st = SC.studio();
    $$('[data-status-pill]').forEach(function (e) {
      e.dataset.mode = st.mode;
      var nxt = st.mode !== 'open' && st.next ? '. Next open ' + SC.fdate(st.next.date) : '';
      e.innerHTML = '<i aria-hidden="true"></i><span>' + esc(st.label + nxt) + '</span>';
      e.setAttribute('aria-label', 'Studio status: ' + st.label + nxt);
    });
    $$('[data-status-dot]').forEach(function (e) { e.dataset.mode = st.mode; });
    $$('[data-status-long]').forEach(function (e) {
      var html = '<b>' + esc(st.label) + '.</b> ';
      if (st.mode === 'open') html += 'Come on in at 113 N. Three Notch Street.';
      else if (st.next) html += 'Next open day: ' + esc(SC.fdate(st.next.date, true)) + ', ' + SC.ftime(st.next.start) + ' to ' + SC.ftime(st.next.end) + (st.next.demo ? ' <span class="mute">(sample date)</span>' : '') + '.';
      else html += 'Text or call to set up a visit.';
      e.innerHTML = html;
    });
    var bar = $('#announce');
    if (bar) {
      var a = SC.announcements()[0];
      if (a) { bar.hidden = false; bar.innerHTML = esc(a.text) + (a.link ? ' <a href="' + esc(a.link) + '">See more</a>' : ''); } else bar.hidden = true;
    }
    $$('[data-c]').forEach(function (e) { var v = SC.state().content[e.dataset.c]; if (v != null) e.textContent = v; });
    $$('[data-c-href]').forEach(function (e) { var k = e.dataset.cHref, c = SC.state().content; if (k === 'phone') e.href = 'sms:' + c.phone.replace(/\D/g, ''); if (k === 'tel') e.href = 'tel:' + c.phone.replace(/\D/g, ''); if (k === 'email') e.href = 'mailto:' + c.email; if (k === 'facebook') e.href = c.facebook; });
  }

  /* ---------- header: dropdown + drawer + concept note ---------- */
  function initChrome() {
    var dd = $('.dd');
    if (dd) {
      var btn = $('button', dd), t;
      var set = function (o) { dd.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
      btn.addEventListener('click', function () { set(!dd.classList.contains('open')); });
      dd.addEventListener('mouseenter', function () { clearTimeout(t); set(true); });
      dd.addEventListener('mouseleave', function () { t = setTimeout(function () { set(false); }, 180); });
      dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) set(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dd.classList.contains('open')) { set(false); btn.focus(); } });
    }
    var drawer = $('#drawer'), mb = $('.menu-btn');
    if (drawer && mb) {
      var open = function (o) { drawer.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); document.documentElement.style.overflow = o ? 'hidden' : ''; if (o) setTimeout(function () { var c = $('.drawer__panel button', drawer); if (c) c.focus(); }, 60); else mb.focus(); };
      mb.addEventListener('click', function () { open(true); });
      $$('[data-close-drawer]', drawer).forEach(function (b) { b.addEventListener('click', function () { open(false); }); });
      document.addEventListener('keydown', function (e) {
        if (!drawer.classList.contains('open')) return;
        if (e.key === 'Escape') { e.preventDefault(); open(false); return; }
        if (e.key !== 'Tab') return;
        var f = $$('.drawer__panel a[href], .drawer__panel button', drawer).filter(function (x) { return x.offsetParent !== null; }); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (!drawer.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    }
    $$('[data-concept]').forEach(function (b) { b.addEventListener('click', conceptNote); });
  }
  function conceptNote() {
    modal('About this preview', '<p>This is a private redesign concept for Sienna Cloud Creative, made by Williams Digital. It is not the live website.</p>' +
      '<p>Artwork, prices, story and photographs come from <a class="link" href="https://www.siennacloud.com/" rel="noopener">siennacloud.com</a>. Pieces with a handwritten <span class="hand" style="font-size:22px;color:var(--sienna)">sample</span> on the tag use Sienna Cloud’s own photos, but their prices, sizes, condition and availability are made up to show how the shop would work.</p>' +
      '<p>Forms, favorites and the cart save only in this browser. Nothing is paid, emailed or posted. The owners’ dashboard is at <a class="link" href="admin.html">admin.html</a>.</p>');
  }

  /* ---------- modal helper ---------- */
  function modal(title, html, onOpen) {
    var d = document.createElement('dialog'); d.className = 'modal';
    d.innerHTML = '<div class="modal__in"><div class="modal__head"><h2>' + esc(title) + '</h2><button class="iconbtn" type="button" data-x aria-label="Close">' + ICON('x') + '</button></div><div class="modal__body">' + html + '</div></div>';
    document.body.appendChild(d);
    $('[data-x]', d).addEventListener('click', function () { d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.showModal();
    if (onOpen) onOpen(d);
    return d;
  }
  SC.modal = modal;

  /* ---------- forms ---------- */
  function field(name, label, o) {
    o = o || {};
    var id = 'f-' + name + '-' + Math.random().toString(36).slice(2, 6), req = o.req ? ' required' : '', ph = o.ph ? ' placeholder="' + esc(o.ph) + '"' : '';
    var inp;
    if (o.type === 'textarea') inp = '<textarea id="' + id + '" name="' + name + '"' + req + ph + '>' + esc(o.val || '') + '</textarea>';
    else if (o.type === 'select') inp = '<select id="' + id + '" name="' + name + '"' + req + '>' + o.opts.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (String(o.val) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>';
    else inp = '<input id="' + id + '" name="' + name + '" type="' + (o.type || 'text') + '"' + req + ph + (o.min ? ' min="' + o.min + '"' : '') + (o.auto ? ' autocomplete="' + o.auto + '"' : '') + (o.val ? ' value="' + esc(o.val) + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + '>';
    return '<div class="field"><label for="' + id + '">' + esc(label) + (o.req ? '' : ' <span class="mute">(optional)</span>') + '</label>' + inp + (o.hint ? '<div class="hint">' + esc(o.hint) + '</div>' : '') + '</div>';
  }
  SC.field = field;
  function validate(form) {
    var ok = true;
    $$('.field', form).forEach(function (f) { f.classList.remove('err'); var m = $('.msg', f); if (m) m.remove(); });
    $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); var d = (el.getAttribute('aria-describedby') || '').replace(el.id + '-err', '').trim(); if (d) el.setAttribute('aria-describedby', d); else el.removeAttribute('aria-describedby'); });
    $$('[required]', form).forEach(function (el) {
      var bad = !el.value.trim();
      if (!bad && el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value)) bad = true;
      if (bad) {
        ok = false; el.setAttribute('aria-invalid', 'true'); var f = el.closest('.field'); if (f) { f.classList.add('err'); f.insertAdjacentHTML('beforeend', '<div class="msg" id="' + el.id + '-err">' + (el.type === 'email' && el.value ? 'Enter an email like name@example.com.' : 'Fill this in so Jerry and Lana can reach you.') + '</div>'); }
      }
    });
    var contact = $('[name=contact]', form);
    if (contact && contact.value && !/@/.test(contact.value) && contact.value.replace(/\D/g, '').length < 7) { ok = false; contact.setAttribute('aria-invalid', 'true'); var f2 = contact.closest('.field'); f2.classList.add('err'); f2.insertAdjacentHTML('beforeend', '<div class="msg" id="' + contact.id + '-err">Enter a phone number or an email address.</div>'); }
    $$('[aria-invalid="true"]', form).forEach(function (el) { if (!document.getElementById(el.id + '-err')) return; var d = el.getAttribute('aria-describedby'); el.setAttribute('aria-describedby', ((d ? d + ' ' : '') + el.id + '-err').trim()); });
    if (!ok) { var first = $('.err input, .err select, .err textarea', form); if (first) first.focus(); }
    return ok;
  }
  function data(form) { var o = {}; new FormData(form).forEach(function (v, k) { if (o[k]) o[k] = [].concat(o[k], v); else o[k] = v; }); return o; }
  function done(form, title, text) {
    var box = document.createElement('div'); box.className = 'done'; box.setAttribute('tabindex', '-1');
    box.innerHTML = '<h3>' + esc(title) + '</h3><p>' + text + '</p><p class="formnote">Saved in this preview only. It shows up in the owner dashboard; nothing is sent.</p>';
    form.replaceWith(box); box.focus();
  }
  function timeOpts(date) { var s = SC.slotsFor(date).filter(function (x) { return x.free; }); return s.length ? s.map(function (x) { return [x.time, SC.ftime(x.time)]; }) : [['', 'No open times this day']]; }
  function nextOpenDate() { var d = new Date(); for (var i = 1; i < 40; i++) { var x = SC.iso(SC.addDays(d, i)); if (SC.slotsFor(x).some(function (s) { return s.free; })) return x; } return SC.iso(SC.addDays(d, 1)); }

  function requestViewing(it) {
    var date = nextOpenDate();
    var html = '<form class="form" novalidate>' + (it ? '<p class="mute" style="margin:0">' + esc(it.title) + ', ' + no(it) + '</p>' : '') +
      '<div class="row">' + field('name', 'Your name', { req: true, auto: 'name' }) + field('contact', 'Phone or email', { req: true, auto: 'tel', hint: 'Texts welcome' }) + '</div>' +
      '<div class="row">' + field('date', 'Day', { type: 'date', req: true, min: SC.today(), val: date }) + field('time', 'Time', { type: 'select', req: true, opts: timeOpts(date) }) + '</div>' +
      field('note', 'Anything we should know?', { type: 'textarea' }) +
      '<button class="btn btn--fill" type="submit">Request this viewing</button></form>';
    modal(it ? 'Schedule a viewing' : 'Request a visit', html, function (d) {
      var f = $('form', d), di = $('[name=date]', f), ti = $('[name=time]', f);
      di.addEventListener('change', function () { ti.innerHTML = timeOpts(di.value).map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join(''); });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); if (!validate(f)) return;
        var v = data(f);
        if (!SC.slotsFor(v.date).some(function (s) { return s.time === v.time && s.free; })) { var fl = ti.closest('.field'); fl.classList.add('err'); fl.insertAdjacentHTML('beforeend', '<div class="msg">Pick an open time. Days in gray are closed or booked.</div>'); return; }
        SC.save(function (s) { s.appts.unshift({ id: SC.uid('a'), name: v.name, phone: /@/.test(v.contact) ? '' : v.contact, email: /@/.test(v.contact) ? v.contact : '', type: it ? 'piece' : 'private', date: v.date, time: v.time, party: 1, status: 'requested', items: it ? [it.id] : SC.visitor().favs.slice(0, 6), note: v.note || '', created: Date.now() }); }, 'Viewing requested by ' + v.name);
        done(f, 'Request sent', 'Jerry and Lana will confirm ' + esc(SC.fdate(v.date, true)) + ' at ' + SC.ftime(v.time) + ' by ' + (/@/.test(v.contact) ? 'email' : 'text') + '.');
      });
    });
  }
  SC.requestViewing = requestViewing;
  function askQuestion(it) {
    var html = '<form class="form" novalidate>' + (it ? '<p class="mute" style="margin:0">About: ' + esc(it.title) + ', ' + no(it) + '</p>' : '') +
      '<div class="row">' + field('name', 'Your name', { req: true, auto: 'name' }) + field('contact', 'Phone or email', { req: true }) + '</div>' +
      field('msg', 'Your question', { type: 'textarea', req: true, ph: it ? 'Measurements, condition, delivery, holding it for you…' : '' }) +
      '<button class="btn btn--fill" type="submit">Send question</button></form>';
    modal('Ask a question', html, function (d) {
      var f = $('form', d);
      f.addEventListener('submit', function (e) {
        e.preventDefault(); if (!validate(f)) return; var v = data(f);
        SC.save(function (s) { s.inquiries.unshift({ id: SC.uid('q'), type: 'product', item: it ? it.id : null, name: v.name, contact: v.contact, msg: v.msg, status: 'new', notes: [], created: Date.now() }); }, 'Question from ' + v.name);
        done(f, 'Question sent', 'Thanks, ' + esc(v.name.split(' ')[0]) + '. Expect an answer soon.');
      });
    });
  }
  SC.askQuestion = askQuestion;
  function share(it) {
    var url = SC.pieceUrl(it), title = it.title + ' at Sienna Cloud Creative';
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () { }); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { SC.toast('Link copied'); }, function () { prompt('Copy this link', url); });
  }
  function similar(it) {
    var html = '<form class="form" novalidate data-wish>' +
      field('want', 'What are you looking for?', { req: true, val: it ? 'Something like the ' + it.title.toLowerCase() : '' }) +
      '<div class="row">' + field('style', 'Style', { type: 'select', opts: ['Mid-Century Modern', 'Art Deco', 'Art Nouveau', 'Retro', 'Antique', 'Rustic', 'Fine art', 'Not sure'], val: it ? (it.style || 'Not sure') : 'Not sure' }) + field('budget', 'Budget', { type: 'select', opts: [['0-50', 'Under $50'], ['50-150', '$50 to $150'], ['150-400', '$150 to $400'], ['400-1000', '$400 to $1,000'], ['1000-5000', '$1,000 and up'], ['', 'No budget yet']], val: '' }) + '</div>' +
      '<div class="row">' + field('name', 'Your name', { req: true }) + field('contact', 'Phone or email', { req: true }) + '</div>' +
      '<button class="btn btn--fill" type="submit">Add me to the list</button></form>';
    modal('Find me something similar', html, function (d) { bindWish($('form', d), it); });
  }
  SC.similar = similar;
  function bindWish(f, it) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!validate(f)) return; var v = data(f), b = (v.budget || '').split('-');
      var cats = it ? it.cats.slice() : [];
      SC.save(function (s) { s.wishlists.unshift({ id: SC.uid('w'), name: v.name, contact: v.contact, want: v.want, style: v.style, cats: cats, ref: it ? it.id : null, budget: v.budget ? [+b[0], +b[1]] : null, status: 'open', created: Date.now(), notified: [] }); }, 'Wishlist from ' + v.name);
      done(f, 'You’re on the list', 'When something like that comes through the door, Jerry and Lana will reach out first.');
    });
  }

  /* ---------- delegated actions ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fav]');
    if (b) { e.preventDefault(); var on = SC.toggleFav(b.dataset.fav); var it = SC.item(b.dataset.fav); SC.toast(on ? 'Saved ' + esc(it.title) + '. <a href="favorites.html">See saved pieces</a>' : 'Removed from saved pieces'); return; }
    var c = e.target.closest('[data-cart]');
    if (c) { e.preventDefault(); var vsel = c.dataset.variantFrom ? $(c.dataset.variantFrom) : null; var variant = vsel ? (($('input:checked', vsel) || {}).value || '') : ''; var it2 = SC.item(c.dataset.cart); if (it2.variants && it2.variants.length && !variant) { SC.toast('Choose a size first'); return; } SC.addToCart(c.dataset.cart, variant, 1); SC.toast('Added to your cart. <a href="cart.html">View cart</a>'); return; }
    var v = e.target.closest('[data-viewing]'); if (v) { e.preventDefault(); requestViewing(v.dataset.viewing ? SC.item(v.dataset.viewing) : null); return; }
    var a = e.target.closest('[data-ask]'); if (a) { e.preventDefault(); askQuestion(a.dataset.ask ? SC.item(a.dataset.ask) : null); return; }
    var s = e.target.closest('[data-share]'); if (s) { e.preventDefault(); share(SC.item(s.dataset.share)); return; }
    var m = e.target.closest('[data-similar]'); if (m) { e.preventDefault(); similar(m.dataset.similar ? SC.item(m.dataset.similar) : null); return; }
    var pr = e.target.closest('[data-print]'); if (pr) { e.preventDefault(); window.print(); return; }
    var lb = e.target.closest('[data-lightbox]'); if (lb) { e.preventDefault(); var list = lb.dataset.lightbox.split(','); lightbox(list.map(function (x) { return { id: x, cap: lb.dataset.cap || '' }; }), +(lb.dataset.i || 0)); }
  });

  /* ---------- lightbox with zoom + pan ---------- */
  function lightbox(list, i) {
    var el = $('#lightbox');
    if (!el) { el = document.createElement('div'); el.id = 'lightbox'; el.className = 'lightbox'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Image viewer'); document.body.appendChild(el); }
    var idx = i || 0, z = 1, tx = 0, ty = 0, last = document.activeElement;
    el.innerHTML = '<div class="lightbox__bar"><span data-cap></span><button type="button" data-x aria-label="Close viewer">' + ICON('x') + '</button></div><div class="lightbox__stage"><img alt=""></div><div class="lightbox__nav"><button type="button" data-p aria-label="Previous image">' + ICON('left') + '</button><button type="button" data-zo aria-label="Zoom out">' + ICON('minus') + '</button><button type="button" data-zi aria-label="Zoom in">' + ICON('plus') + '</button><button type="button" data-n aria-label="Next image">' + ICON('right') + '</button></div>';
    var img = $('img', el), stage = $('.lightbox__stage', el);
    function apply() { img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; img.style.cursor = z > 1 ? 'grab' : 'zoom-in'; }
    function show() { z = 1; tx = ty = 0; apply(); var x = list[idx]; img.removeAttribute('src'); SC.srcAsync(x.id, 1600).then(function (u) { img.src = u || ''; }); img.alt = x.cap || 'Photo ' + (idx + 1); $('[data-cap]', el).textContent = (list.length > 1 ? (idx + 1) + ' of ' + list.length + '  ' : '') + (x.cap || ''); $('[data-p]', el).hidden = $('[data-n]', el).hidden = list.length < 2; }
    function close() { el.classList.remove('open'); document.documentElement.style.overflow = ''; document.removeEventListener('keydown', key); if (last) last.focus(); }
    function key(e) { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') { idx = (idx + 1) % list.length; show(); } if (e.key === 'ArrowLeft') { idx = (idx - 1 + list.length) % list.length; show(); } if (e.key === '+' || e.key === '=') { z = Math.min(4, z + .5); apply(); } if (e.key === '-') { z = Math.max(1, z - .5); if (z === 1) tx = ty = 0; apply(); } }
    $('[data-x]', el).onclick = close;
    $('[data-n]', el).onclick = function () { idx = (idx + 1) % list.length; show(); };
    $('[data-p]', el).onclick = function () { idx = (idx - 1 + list.length) % list.length; show(); };
    $('[data-zi]', el).onclick = function () { z = Math.min(4, z + .5); apply(); };
    $('[data-zo]', el).onclick = function () { z = Math.max(1, z - .5); if (z === 1) tx = ty = 0; apply(); };
    img.ondblclick = function () { z = z > 1 ? 1 : 2.4; tx = ty = 0; apply(); };
    stage.onwheel = function (e) { e.preventDefault(); z = Math.min(4, Math.max(1, z - e.deltaY * .002)); if (z === 1) tx = ty = 0; apply(); };
    var pts = {}, sx, sy, pd = 0, pz = 1;
    stage.onpointerdown = function (e) { stage.setPointerCapture(e.pointerId); pts[e.pointerId] = [e.clientX, e.clientY]; sx = e.clientX - tx; sy = e.clientY - ty; var k = Object.keys(pts); if (k.length === 2) { pd = Math.hypot(pts[k[0]][0] - pts[k[1]][0], pts[k[0]][1] - pts[k[1]][1]); pz = z; } };
    stage.onpointermove = function (e) { if (!pts[e.pointerId]) return; pts[e.pointerId] = [e.clientX, e.clientY]; var k = Object.keys(pts); if (k.length === 2) { var d = Math.hypot(pts[k[0]][0] - pts[k[1]][0], pts[k[0]][1] - pts[k[1]][1]); z = Math.min(4, Math.max(1, pz * d / pd)); apply(); } else if (z > 1) { tx = e.clientX - sx; ty = e.clientY - sy; apply(); } };
    stage.onpointerup = stage.onpointercancel = function (e) { delete pts[e.pointerId]; };
    var swipeX = null; stage.addEventListener('touchstart', function (e) { swipeX = e.touches.length === 1 && z === 1 ? e.touches[0].clientX : null; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (swipeX == null || list.length < 2) return; var dx = e.changedTouches[0].clientX - swipeX; if (Math.abs(dx) > 60) { idx = (idx + (dx < 0 ? 1 : -1) + list.length) % list.length; show(); } }, { passive: true });
    document.addEventListener('keydown', key);
    el.classList.add('open'); document.documentElement.style.overflow = 'hidden'; show(); $('[data-x]', el).focus();
  }
  SC.lightbox = lightbox;

  /* ---------- piece detail (used by panel + page) ---------- */
  function specs(it) {
    var rows = [['Reference', no(it) + ' (' + it.id + ')']];
    if (it.artist) rows.push(['Artist', it.artist]);
    if (it.medium && it.kind !== 'found') rows.push(['Medium', it.medium]);
    if (it.dims) rows.push(['Dimensions', it.dims]);
    if (it.materials) rows.push(['Materials', it.materials]);
    if (it.era) rows.push(['Era', it.era + (it.source === 'demo' && it.kind === 'found' ? ' (approximate)' : '')]);
    if (it.style && it.kind === 'found') rows.push(['Style', it.style]);
    if (it.condition) rows.push(['Condition', it.condition]);
    rows.push(['Origin', SC.ORIGINS[it.origin] || it.origin]);
    if (it.restoration) rows.push(['Restoration', it.restoration]);
    return '<dl class="spec">' + rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';
  }
  function srcNote(it) {
    if (it.source === 'demo') return '<p class="srcnote"><b>Sample listing.</b> The photo is from Sienna Cloud’s own website. Price, measurements, condition and availability are made up for this preview.</p>';
    if (it.source === 'site') return '<p class="srcnote"><b>From siennacloud.com.</b> Title, medium, size and price are copied from the current online store' + (it.soldNote ? '; the store marks this piece sold' : '') + '. ' + (it.status === 'sold' ? '' : 'Availability still needs to be confirmed with Jerry.') + '</p>';
    return '';
  }
  function actions(it, compact) {
    var sold = it.status === 'sold', canBuy = it.status === 'available' && it.price != null && !it.notForSale;
    var h = '';
    if (sold) h += '<button class="btn btn--fill' + (compact ? '' : ' wide') + '" type="button" data-similar="' + it.id + '">Find me something similar</button>';
    else if (!it.notForSale) h += '<button class="btn btn--fill' + (compact ? '' : ' wide') + '" type="button" data-viewing="' + it.id + '">' + ICON('cal') + 'Schedule a viewing</button>';
    if (canBuy) h += '<button class="btn" type="button" data-cart="' + it.id + '"' + (it.variants ? ' data-variant-from="#variants"' : '') + '>' + ICON('bag') + 'Add to cart</button>';
    h += '<button class="btn fav" type="button" data-fav="' + it.id + '" aria-pressed="' + SC.isFav(it.id) + '">' + ICON('heart') + '<span>Save</span></button>';
    if (!compact) { h += '<button class="btn" type="button" data-ask="' + it.id + '">' + ICON('chat') + 'Ask a question</button><button class="btn" type="button" data-share="' + it.id + '">' + ICON('share') + 'Share</button>'; }
    return h;
  }
  function priceBlock(it) {
    var cls = availClass(it);
    return '<p style="display:flex;align-items:baseline;gap:16px;flex-wrap:wrap;margin:14px 0 0"><span class="price">' + esc(it.status === 'sold' ? 'Sold' : SC.priceText(it)) + '</span>' +
      '<span class="avail ' + cls + '"><i></i>' + esc(statusText(it)) + (it.status === 'sold' && it.soldAt ? ', ' + SC.fdateY(it.soldAt) : '') + '</span></p>' +
      (it.kind !== 'found' && it.price != null && !it.notForSale ? '<p class="meta" style="margin:6px 0 0">Shipping is billed separately.</p>' : '');
  }

  /* ---------- side panel (Shop the Room + quick view) ---------- */
  var panel;
  function openPanel(it, opener) {
    if (!panel) {
      panel = document.createElement('div'); panel.className = 'panel'; panel.id = 'panel';
      panel.innerHTML = '<div class="panel__bg" data-pclose></div><div class="panel__box" role="dialog" aria-modal="true" aria-labelledby="ptitle"><div class="panel__head"><span class="num" data-pno></span><button class="iconbtn" type="button" data-pclose aria-label="Close details">' + ICON('x') + '</button></div><div class="panel__body"></div><div class="panel__foot"></div></div>';
      document.body.appendChild(panel);
      $$('[data-pclose]', panel).forEach(function (b) { b.addEventListener('click', closePanel); });
      panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
    }
    panel._opener = opener;
    $('[data-pno]', panel).textContent = no(it);
    var ph = it.photos;
    $('.panel__body', panel).innerHTML = '<div class="pgal"><div class="main" data-lightbox="' + ph.join(',') + '" data-cap="' + esc(it.title) + '" role="button" tabindex="0" aria-label="Open photos full screen">' + SC.pic(ph[0], { sizes: '520px', alt: it.title }) + '</div>' +
      (ph.length > 1 ? ph.map(function (p, i) { return '<button type="button" data-pg="' + i + '" aria-label="Photo ' + (i + 1) + '" aria-current="' + (i === 0) + '">' + SC.pic(p, { sizes: '120px', alt: '' }) + '</button>'; }).join('') : '') + '</div>' +
      '<h2 id="ptitle" class="d3">' + esc(it.title) + '</h2>' + (it.subtitle ? '<p class="ital mute" style="margin:6px 0 0">' + esc(it.subtitle) + '</p>' : '') + priceBlock(it) +
      '<p style="margin:16px 0 0">' + esc(it.story || it.desc) + '</p>' + specs(it) + srcNote(it) +
      '<p style="margin:18px 0 0"><a class="link" href="piece.html?id=' + encodeURIComponent(it.id) + '">See full details and more photos</a></p>';
    $('.panel__foot', panel).innerHTML = actions(it, true);
    $$('[data-pg]', panel).forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.pg; $('.pgal .main', panel).innerHTML = SC.pic(ph[i], { sizes: '520px', alt: it.title }); $('.pgal .main', panel).dataset.i = i; $$('[data-pg]', panel).forEach(function (x) { x.setAttribute('aria-current', x === b); }); hydrate(panel); }); });
    $('.pgal .main', panel).addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.click(); } });
    hydrate(panel);
    SC.save(function () { it.views = (it.views || 0) + 1; });
    panel.classList.add('open'); document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { $('[data-pclose].iconbtn', panel).focus(); }, 60);
  }
  function closePanel() { if (!panel) return; panel.classList.remove('open'); document.documentElement.style.overflow = ''; $$('.spot[aria-expanded="true"]').forEach(function (s) { s.setAttribute('aria-expanded', 'false'); }); if (panel._opener) panel._opener.focus(); }
  SC.openPanel = openPanel;

  /* ---------- Shop the Room ---------- */
  function rooms(root) {
    var st = SC.state(), rs = st.rooms.filter(function (r) { return r.photo && r.spots && !r.hidden; });
    if (!rs.length) { root.innerHTML = '<p>No rooms are published yet.</p>'; return; }
    var cur = Math.min(+(root.dataset.cur || 0), rs.length - 1);
    var tabs = $('[data-room-tabs]', root), stage = $('[data-room-stage]', root);
    tabs.innerHTML = rs.map(function (r, i) { return '<button type="button" role="tab" id="rt' + i + '" aria-controls="room-photo" aria-selected="' + (i === cur) + '" data-ri="' + i + '"><span class="num">' + String.fromCharCode(97 + i) + '.</span>' + esc(r.name) + '</button>'; }).join('');
    var r = rs[cur];
    stage.innerHTML = '<div class="room__photo" id="room-photo" role="tabpanel" aria-labelledby="rt' + cur + '">' + SC.pic(r.photo, { sizes: '(max-width: 900px) 100vw, 680px', alt: r.name + '. ' + (r.caption || '') }) +
      r.spots.map(function (s) { var it = SC.item(s.item); if (!it) return ''; return '<button type="button" class="spot' + (s.x < 22 ? ' spot--l' : s.x > 78 ? ' spot--r' : '') + (s.y < 14 ? ' spot--b' : '') + '" style="left:' + s.x + '%;top:' + s.y + '%" data-item="' + it.id + '" data-status="' + it.status + '" aria-expanded="false" aria-label="' + esc(it.title) + ', ' + esc(it.status === 'sold' ? 'sold' : SC.priceText(it)) + '"><span class="lbl">' + esc(it.title) + (it.status === 'sold' ? ' (sold)' : '') + '</span></button>'; }).join('') +
      '</div><p class="room__cap">' + esc(r.caption || '') + ' ' + r.spots.length + ' pieces tagged.</p>';
    $$('[data-ri]', tabs).forEach(function (b) { b.addEventListener('click', function () { root.dataset.cur = b.dataset.ri; rooms(root); $('[data-ri="' + b.dataset.ri + '"]', root).focus(); }); });
    tabs.onkeydown = function (e) { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault(); var n = (cur + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + rs.length) % rs.length; root.dataset.cur = n; rooms(root); $('[data-ri="' + n + '"]', root).focus(); };
    $$('.spot', stage).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-expanded', 'true'); openPanel(SC.item(b.dataset.item), b); }); });
    hydrate(root);
  }

  /* ---------- before / after ---------- */
  function beforeAfter(root) {
    var pairs = (window.SC_DATA.seed.pairs || []), cur = 0;
    var ba = $('.ba', root), caps = $('.ba-caps', root), btns = $('.ba-pairs', root);
    function set(x) { ba.style.setProperty('--x', x + '%'); var r = $('input', ba); r.value = x; r.setAttribute('aria-valuetext', Math.round(x) + '% after'); }
    function show(i) {
      cur = i; var p = pairs[i];
      ba.innerHTML = SC.pic(p.before, { alt: 'Before: ' + p.beforeCap, sizes: '(max-width:900px) 100vw, 60vw', eager: true }) + '<div class="ba__after">' + SC.pic(p.after, { alt: 'After: ' + p.afterCap, sizes: '(max-width:900px) 100vw, 60vw', eager: true }) + '</div>' +
        '<span class="ba__lbl ba__lbl--b">Before</span><span class="ba__lbl ba__lbl--a">After</span><div class="ba__line"></div><div class="ba__knob" aria-hidden="true">' + ICON('drag') + '</div>' +
        '<input type="range" min="0" max="100" value="50" step="1" aria-label="Slide to compare before and after: ' + esc(p.label) + '">';
      $('.ba__after', ba).style.position = 'absolute'; $('.ba__after', ba).style.inset = '0';
      caps.innerHTML = '<p><b>Before.</b> ' + esc(p.beforeCap) + '</p><p><b>After.</b> ' + esc(p.afterCap) + '</p>';
      $$('button', btns).forEach(function (b, j) { b.setAttribute('aria-pressed', j === i); });
      $('input', ba).addEventListener('input', function () { set(this.value); });
      set(50);
    }
    btns.innerHTML = pairs.map(function (p, i) { return '<button type="button" data-pi="' + i + '">' + esc(p.label) + '</button>'; }).join('');
    $$('button', btns).forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.pi); }); });
    show(0);
  }

  /* ---------- art gallery wall (home) ---------- */
  var SERIES = ['Birds Inspire', 'Be Still, Life', 'The Geometry of Troy', 'See the Beauty', 'A Joyous Exchange'];
  function artWall(root) {
    var items = SC.items().filter(function (i) { return (i.kind === 'art' || i.series === 'The Geometry of Troy' || i.series === 'A Joyous Exchange') && SC.isPublic(i); });
    var cur = root.dataset.s || SERIES[0], pick = +(root.dataset.p || 0);
    var list = items.filter(function (i) { return i.series === cur && (cur !== 'The Geometry of Troy' || i.slug === 'troy-geo-01-print' || i.slug === 'troy-geometry-card-set'); });
    if (cur === 'See the Beauty') list = list.concat(items.filter(function (i) { return i.series === 'Rural Horizons'; }));
    if (!list.length) list = items.slice(0, 1);
    pick = Math.min(pick, list.length - 1);
    var it = list[pick];
    $('[data-series]', root).innerHTML = SERIES.map(function (s) { return '<button type="button" aria-pressed="' + (s === cur) + '" data-sn="' + esc(s) + '">' + esc(s) + '</button>'; }).join('');
    $('[data-wall]', root).innerHTML = '<button type="button" style="border:0;padding:0;background:none" data-lightbox="' + it.photos.join(',') + '" data-cap="' + esc(it.title) + '" aria-label="View ' + esc(it.title) + ' full screen">' + SC.pic(it.photos[0], { sizes: '(max-width:900px) 92vw, 760px', alt: it.title + (it.subtitle ? ', ' + it.subtitle : '') }) + '</button>';
    $('[data-label]', root).innerHTML = '<div class="museum"><div class="a">' + esc(it.artist || 'Jerry R. Johnson') + '</div><div class="t">' + esc(it.title) + '</div><div>' + esc(it.medium || '') + '</div><div>' + esc(it.dims || '') + '</div><div class="p">' + esc(it.status === 'sold' ? 'Sold' : SC.priceText(it)) + '</div><p style="margin:12px 0 0"><a class="link" href="piece.html?id=' + it.id + '">See this piece</a></p></div>';
    $('[data-thumbs]', root).innerHTML = list.slice(0, 12).map(function (x, i) { return '<button type="button" data-pk="' + i + '" aria-current="' + (i === pick) + '" aria-label="' + esc(x.title + (x.subtitle ? ', ' + x.subtitle : '')) + '">' + SC.pic(x.photos[0], { sizes: '70px', alt: '' }) + '</button>'; }).join('');
    $('[data-series-note]', root).textContent = SERIES_NOTE[cur] || '';
    $$('[data-sn]', root).forEach(function (b) { b.onclick = function () { root.dataset.s = b.dataset.sn; root.dataset.p = 0; artWall(root); }; });
    $$('[data-pk]', root).forEach(function (b) { b.onclick = function () { root.dataset.p = b.dataset.pk; artWall(root); $('[data-pk="' + b.dataset.pk + '"]', root).focus(); }; });
    hydrate(root);
  }
  var SERIES_NOTE = {
    'Birds Inspire': 'Backyard birds in graphite, watercolor and ink, each with a poem by the artist and set in a repurposed antique frame.',
    'Be Still, Life': 'Colorful abstractions of still-life setups from the Pike County Art Guild sessions held in the studio.',
    'The Geometry of Troy': 'Graphite drawings of downtown Troy: the water tower, Byrd Drug, the courthouse, arranged in geometric shapes.',
    'See the Beauty': 'Weathered, worn things from Troy and Pike County, softened by something new. Plus Rural Horizons.',
    'A Joyous Exchange': 'Illuminations made with writer Diane Orlofsky’s meditations, printed 20 inches square.'
  };

  /* ---------- home ---------- */
  function home() {
    var c = SC.state().content;
    var h = $('[data-hero]'); if (h) {
      $('.l1', h).textContent = c.heroA; $('.l2', h).textContent = c.heroB; $('[data-hero-sub]', h).textContent = c.heroSub;
      var big = $('.collage .big'); if (big && big.dataset.photo !== c.heroPhoto) { big.innerHTML = SC.pic(c.heroPhoto, { eager: true, big: true, sizes: '(max-width:980px) 100vw, 60vw', alt: 'Inside Sienna Cloud Creative on N. Three Notch Street' }); big.dataset.photo = c.heroPhoto; }
    }
    var shelf = $('[data-fresh]'); if (shelf) {
      var items = SC.items().filter(function (i) { return i.kind === 'found' && i.status !== 'sold' && i.status !== 'archived'; });
      items.sort(function (a, b) { return (b.featured - a.featured) || b.addedAt.localeCompare(a.addedAt); });
      shelf.innerHTML = items.slice(0, 10).map(function (i) { return card(i); }).join('');
      hydrate(shelf);
    }
    var r = $('[data-rooms]'); if (r) rooms(r);
    var aw = $('[data-artwall]'); if (aw) artWall(aw);
    var j = $('[data-journal-home]'); if (j) j.innerHTML = journalList().slice(0, 4).map(tocItem).join('');
    var od = $('[data-opendays]'); if (od) opendays(od, 3);
  }
  function opendays(el, n) {
    var st = SC.studio(), up = st.upcoming.slice(0, n || 4);
    el.innerHTML = up.length ? up.map(function (o) { return '<li><span><b>' + esc(SC.fdate(o.date, true)) + '</b><br><span class="mute">' + esc(o.title) + (o.demo ? ' (sample date)' : '') + '</span></span><span>' + SC.ftime(o.start) + ' to ' + SC.ftime(o.end) + '</span></li>'; }).join('') : '<li>No open days on the calendar yet. Text to set up a visit.</li>';
  }
  function shelfControls() {
    $$('[data-shelf-ctl]').forEach(function (ctl) {
      var shelf = $(ctl.dataset.shelfCtl);
      $$('button', ctl).forEach(function (b) { b.addEventListener('click', function () { shelf.scrollBy({ left: (b.dataset.dir === 'r' ? 1 : -1) * shelf.clientWidth * .8, behavior: 'smooth' }); }); });
    });
  }

  /* ---------- journal ---------- */
  function journalList() {
    var st = SC.state(), idx = (window.SC_POSTS_INDEX || []).filter(function (p) { return st.hiddenPosts.indexOf(p.slug) < 0; });
    var own = st.journal.filter(function (p) { return p.published; }).map(function (p) { return { slug: p.id, title: p.title, date: p.date, cat: p.cat || 'Studio life', thumb: p.photo, dek: (p.body || '').slice(0, 200), own: true }; });
    return own.concat(idx).sort(function (a, b) { return b.date.localeCompare(a.date); });
  }
  function tocItem(p) {
    return '<li><a href="article.html?p=' + encodeURIComponent(p.slug) + '"><span class="d">' + esc(SC.fdateY(p.date)) + '<br>' + esc(p.cat) + '</span><span><h3>' + esc(p.title) + '</h3>' + (p.dek ? '<p>' + esc(p.dek) + '</p>' : '') + '</span>' + (p.thumb ? SC.pic(p.thumb, { sizes: '120px', alt: '' }) : '<span></span>') + '</a></li>';
  }
  function journal() {
    var list = journalList(), cats = ['All'].concat(list.map(function (p) { return p.cat; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
    var cur = Q.get('c') || 'All';
    var f = $('[data-jfilter]'), lead = $('[data-jlead]'), toc = $('[data-jtoc]');
    function render() {
      f.innerHTML = cats.map(function (c) { return '<button type="button" aria-pressed="' + (c === cur) + '" data-jc="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
      var l = list.filter(function (p) { return cur === 'All' || p.cat === cur; });
      var first = l[0];
      lead.innerHTML = first ? '<a class="jlead" href="article.html?p=' + encodeURIComponent(first.slug) + '"><div>' + (first.thumb ? SC.pic(first.thumb, { sizes: '(max-width:760px) 100vw, 58vw', alt: '' }) : '') + '</div><div><span class="num">' + esc(SC.fdateY(first.date)) + ', ' + esc(first.cat) + '</span><h2>' + esc(first.title) + '</h2><p class="mute">' + esc(first.dek || '') + '</p><span class="link">Read the entry</span></div></a>' : '';
      toc.innerHTML = l.slice(1).map(tocItem).join('');
      $$('[data-jc]', f).forEach(function (b) { b.onclick = function () { cur = b.dataset.jc; history.replaceState(null, '', cur === 'All' ? 'journal.html' : '?c=' + encodeURIComponent(cur)); render(); }; });
      hydrate(document);
    }
    render();
  }
  /* Wix posts toggle italics with "_" at word edges, sometimes nested ("_inspired by _and_ inspiring to_"). */
  function emph(x) {
    var idx = [], out = '', last = 0, w = /[A-Za-z0-9]/;
    for (var i = 0; i < x.length; i++) if (x[i] === '_' && !(w.test(x[i - 1] || ' ') && w.test(x[i + 1] || ' '))) idx.push(i);
    if (idx.length % 2) idx.pop();
    idx.forEach(function (k, j) { out += x.slice(last, k) + (j % 2 ? '</em>' : '<em>'); last = k + 1; });
    return out + x.slice(last);
  }
  function article() {
    var slug = Q.get('p'), st = SC.state(), root = $('[data-article]');
    var all = journalList(), i = all.map(function (p) { return p.slug; }).indexOf(slug);
    var post = (window.SC_POSTS || []).filter(function (p) { return p.slug === slug; })[0];
    var own = st.journal.filter(function (p) { return p.id === slug && p.published; })[0];
    if (!post && !own) { root.innerHTML = '<div class="narrow sec"><h1 class="d2">That journal entry isn’t here.</h1><p class="lede">It may have been unpublished. <a class="link" href="journal.html">Browse the studio journal</a>.</p></div>'; return; }
    var title = post ? post.title : own.title, date = post ? post.date : own.date, cat = post ? post.cat : (own.cat || 'Studio life');
    document.title = title + ' | Studio Journal | Sienna Cloud Creative';
    var body = '';
    if (post) {
      var imgs = post.blocks.filter(function (b) { return b.t === 'img'; }), run = [];
      var flush = function () { if (!run.length) return ''; var h; if (run.length >= 3) h = '<div class="gallery-inline">' + run.map(function (b) { var k = imgs.indexOf(b); return '<button type="button" data-lightbox="' + imgs.map(function (x) { return x.id; }).join(',') + '" data-i="' + k + '" aria-label="Open photo ' + (k + 1) + '">' + SC.pic(b.id, { sizes: '200px', alt: b.cap || '' }) + '</button>'; }).join('') + '</div>'; else h = run.map(function (b) { var k = imgs.indexOf(b); return '<figure><button type="button" style="border:0;padding:0;background:none;width:100%" data-lightbox="' + imgs.map(function (x) { return x.id; }).join(',') + '" data-i="' + k + '" aria-label="Open photo full screen">' + SC.pic(b.id, { sizes: '(max-width:760px) 100vw, 720px', alt: b.cap || '' }) + '</button>' + (b.cap ? '<figcaption>' + esc(b.cap) + '</figcaption>' : '') + '</figure>'; }).join(''); run = []; return h; };
      post.blocks.forEach(function (b) {
        if (b.t === 'img') { run.push(b); return; }
        body += flush();
        var x = emph(esc(b.x).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')).replace(/\n/g, '<br>');
        if (b.t === 'h1' || b.t === 'h2' || b.t === 'h3' || b.t === 'h4') body += '<h3>' + x + '</h3>';
        else if (b.t === 'blockquote') body += '<blockquote>' + x + '</blockquote>';
        else if (b.t === 'li') body += '<p>• ' + x + '</p>';
        else body += '<p>' + x + '</p>';
      });
      body += flush();
      if (post.more) body += '<p class="formnote">' + post.more + ' more photos are in <a class="link" href="' + esc(post.src) + '" rel="noopener">the original post on siennacloud.com</a>.</p>';
    } else {
      if (own.photo) body += '<figure>' + SC.pic(own.photo, { sizes: '720px', alt: '' }) + '</figure>';
      body += own.body.split(/\n{2,}/).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
    }
    var prev = all[i + 1], next = all[i - 1];
    root.innerHTML = '<header class="article-hero narrow"><p class="crumb meta"><a href="journal.html">Studio Journal</a> / ' + esc(cat) + '</p><h1 class="d2">' + esc(title) + '</h1><p class="meta">By Jerry Johnson, ' + esc(SC.fdateY(date)) + (post ? ', <a class="link" href="' + esc(post.src) + '" rel="noopener">originally on siennacloud.com</a>' : '') + '</p></header>' +
      '<div class="narrow prose">' + body + '<nav class="prevnext" aria-label="More journal entries">' + (prev ? '<a href="article.html?p=' + encodeURIComponent(prev.slug) + '"><span>Older</span><b>' + esc(prev.title) + '</b></a>' : '<span></span>') + (next ? '<a href="article.html?p=' + encodeURIComponent(next.slug) + '"><span>Newer</span><b>' + esc(next.title) + '</b></a>' : '<span></span>') + '</nav></div>';
    hydrate(root);
  }

  /* ---------- collection + category pages ---------- */
  var ERAS = ['Early 1900s', 'Mid-century', '1960s', '1970s', 'Contemporary'];
  function eraBucket(it) { var e = (it.era || '').toLowerCase(); if (e.indexOf('mid') >= 0) return 'Mid-century'; if (e.indexOf('1970') >= 0) return '1970s'; if (e.indexOf('1960') >= 0) return '1960s'; if (e.indexOf('1900') >= 0 || e.indexOf('early') >= 0) return 'Early 1900s'; return 'Contemporary'; }
  var PRICES = [['0-50', 'Under $50'], ['50-150', '$50 to $150'], ['150-400', '$150 to $400'], ['400-99999', '$400 and up'], ['ask', 'Ask for price']];
  function collection() {
    var body = document.body, preset = { cat: body.dataset.cat || Q.get('cat') || '', fresh: body.dataset.fresh === '1', sold: body.dataset.sold === '1' };
    var root = $('[data-explore]'); if (!root) return;
    var F = { q: Q.get('q') || '', cat: Q.getAll('cat').length ? Q.getAll('cat') : (preset.cat ? [preset.cat] : []), era: Q.getAll('era'), style: Q.getAll('style'), price: Q.getAll('price'), avail: Q.getAll('avail').length ? Q.getAll('avail') : (preset.sold ? ['sold'] : ['available', 'hold']), fresh: Q.get('new') === '1' || preset.fresh, origin: Q.getAll('origin'), sort: Q.get('sort') || (preset.sold ? 'sold' : 'new') };
    var lockedCat = body.dataset.cat || '';
    function pool() { return SC.items().filter(function (i) { return i.status !== 'archived' && (body.dataset.kinds ? body.dataset.kinds.split(',').indexOf(i.kind) >= 0 : true); }); }
    function match(i, skip) {
      if (skip !== 'cat' && F.cat.length && !F.cat.some(function (c) { return i.cats.indexOf(c) >= 0; })) return false;
      if (skip !== 'era' && F.era.length && F.era.indexOf(eraBucket(i)) < 0) return false;
      if (skip !== 'style' && F.style.length && F.style.indexOf(i.style) < 0) return false;
      if (skip !== 'avail' && F.avail.length && F.avail.indexOf(i.status) < 0) return false;
      if (skip !== 'origin' && F.origin.length && F.origin.indexOf(i.origin) < 0) return false;
      if (F.fresh && !SC.isNew(i)) return false;
      if (skip !== 'price' && F.price.length && !F.price.some(function (p) { if (p === 'ask') return i.price == null; var r = p.split('-'); return i.price != null && i.price >= +r[0] && i.price < +r[1]; })) return false;
      if (F.q) { var hay = [i.title, i.subtitle, i.source === 'site' ? i.desc : '', i.materials, i.medium, i.era, i.style, i.series, i.id, no(i), (i.cats || []).map(SC.catLabel).join(' ')].join(' ').toLowerCase(); if (!F.q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; })) return false; }
      return true;
    }
    function opts(key, values, labelFn) {
      return values.map(function (v) {
        var n = pool().filter(function (i) { return match(i, key) && (key === 'cat' ? i.cats.indexOf(v) >= 0 : key === 'era' ? eraBucket(i) === v : key === 'style' ? i.style === v : key === 'avail' ? i.status === v : key === 'origin' ? i.origin === v : key === 'price' ? (v === 'ask' ? i.price == null : i.price != null && i.price >= +v.split('-')[0] && i.price < +v.split('-')[1]) : true); }).length;
        var on = F[key].indexOf(v) >= 0;
        if (!n && !on) return '';
        return '<label><input type="checkbox" data-f="' + key + '" value="' + esc(v) + '"' + (on ? ' checked' : '') + '> ' + esc(labelFn ? labelFn(v) : v) + '<span class="cnt">' + n + '</span></label>';
      }).join('');
    }
    var styles = pool().map(function (i) { return i.style; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).sort();
    function renderFilters() {
      var fl = $('.filters', root);
      fl.innerHTML = '<h2>Refine</h2><div class="search">' + ICON('search') + '<label class="sr" for="fq">Search the collection</label><input id="fq" type="search" placeholder="Search: lamp, walnut, cardinal, 124…" value="' + esc(F.q) + '"></div>' +
        (lockedCat ? '' : '<div class="fgroup"><b>Category</b>' + opts('cat', SC.CATS.map(function (c) { return c.k; }), SC.catLabel) + '</div>') +
        '<div class="fgroup"><b>Availability</b>' + opts('avail', ['available', 'hold', 'sold'], function (v) { return SC.STATUS[v]; }) + '<label><input type="checkbox" data-fresh' + (F.fresh ? ' checked' : '') + '> Added in the last 30 days</label></div>' +
        '<div class="fgroup"><b>Era</b>' + opts('era', ERAS) + '</div>' +
        '<div class="fgroup"><b>Style</b>' + opts('style', styles) + '</div>' +
        '<div class="fgroup"><b>Price</b>' + opts('price', PRICES.map(function (p) { return p[0]; }), function (v) { return PRICES.filter(function (p) { return p[0] === v; })[0][1]; }) + '</div>' +
        '<div class="fgroup"><b>Original or restored</b>' + opts('origin', Object.keys(SC.ORIGINS), function (v) { return SC.ORIGINS[v]; }) + '</div>' +
        '<div class="apply"><button class="btn" type="button" data-clear>Clear</button><button class="btn btn--fill" type="button" data-done>Show pieces</button></div>';
      var q = $('#fq', fl), t;
      q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { F.q = q.value.trim(); update(true); }, 180); });
      $$('[data-f]', fl).forEach(function (cb) { cb.addEventListener('change', function () { var k = cb.dataset.f; F[k] = $$('[data-f="' + k + '"]:checked', fl).map(function (x) { return x.value; }); update(); }); });
      var fr = $('[data-fresh]', fl); if (fr) fr.addEventListener('change', function () { F.fresh = fr.checked; update(); });
      $('[data-clear]', fl).onclick = function () { F.q = ''; F.cat = lockedCat ? [lockedCat] : []; F.era = []; F.style = []; F.price = []; F.origin = []; F.fresh = preset.fresh; F.avail = preset.sold ? ['sold'] : ['available', 'hold']; update(); };
      $('[data-done]', fl).onclick = function () { closeSheet(true); };
    }
    function update(keepFocus) {
      var p = new URLSearchParams();
      if (F.q) p.set('q', F.q);
      if (!lockedCat) F.cat.forEach(function (v) { p.append('cat', v); });
      ['era', 'style', 'price', 'origin'].forEach(function (k) { F[k].forEach(function (v) { p.append(k, v); }); });
      var defAvail = preset.sold ? 'sold' : 'available,hold'; if (F.avail.join(',') !== defAvail) F.avail.forEach(function (v) { p.append('avail', v); });
      if (F.fresh && !preset.fresh) p.set('new', '1');
      if (F.sort !== (preset.sold ? 'sold' : 'new')) p.set('sort', F.sort);
      history.replaceState(null, '', location.pathname.split('/').pop() + (p.toString() ? '?' + p : ''));
      var active = document.activeElement && document.activeElement.id;
      renderFilters(); renderGrid();
      if (keepFocus && active === 'fq') { var q = $('#fq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    }
    function renderGrid() {
      var list = pool().filter(function (i) { return match(i); });
      var s = F.sort;
      list.sort(function (a, b) { if (s === 'low') return (a.price == null ? 1e9 : a.price) - (b.price == null ? 1e9 : b.price); if (s === 'high') return (b.price || 0) - (a.price || 0); if (s === 'az') return a.title.localeCompare(b.title); if (s === 'sold') return (b.soldAt || '').localeCompare(a.soldAt || ''); return (b.addedAt || '').localeCompare(a.addedAt || ''); });
      $('[data-count]', root).textContent = list.length + (list.length === 1 ? ' piece' : ' pieces');
      var chips = [];
      if (F.q) chips.push(['q', '', '“' + F.q + '”']);
      ['cat', 'era', 'style', 'price', 'origin'].forEach(function (k) { if (k === 'cat' && lockedCat) return; F[k].forEach(function (v) { chips.push([k, v, k === 'cat' ? SC.catLabel(v) : k === 'origin' ? SC.ORIGINS[v] : k === 'price' ? PRICES.filter(function (p) { return p[0] === v; })[0][1] : v]); }); });
      if (F.fresh && !preset.fresh) chips.push(['fresh', '', 'New in 30 days']);
      $('[data-chips]', root).innerHTML = chips.map(function (c) { return '<button type="button" data-rm="' + c[0] + '" data-v="' + esc(c[1]) + '" aria-label="Remove filter ' + esc(c[2]) + '">' + esc(c[2]) + ' ×</button>'; }).join('');
      $$('[data-rm]', root).forEach(function (b) { b.onclick = function () { var k = b.dataset.rm; if (k === 'q') F.q = ''; else if (k === 'fresh') F.fresh = false; else F[k] = F[k].filter(function (x) { return x !== b.dataset.v; }); update(); }; });
      var g = $('[data-grid]', root);
      g.innerHTML = list.length ? list.map(function (i) { return card(i, { sizes: '(max-width:700px) 92vw, (max-width:1200px) 30vw, 300px' }); }).join('') : '<div class="empty" style="grid-column:1/-1">' + '<svg class="art" viewBox="0 0 120 120" aria-hidden="true"><use href="#a-frame"/></svg><h3 class="d4">Nothing matches those filters right now.</h3><p class="mute">Try fewer filters, or tell Jerry and Lana what you’re hunting for and they’ll keep an eye out.</p><p><button class="btn btn--fill" type="button" data-similar>Find me something similar</button> <button class="btn" type="button" data-clear2>Clear filters</button></p></div>';
      var c2 = $('[data-clear2]', g); if (c2) c2.onclick = function () { $('[data-clear]', root).click(); };
      hydrate(g);
    }
    root.innerHTML = '<aside class="filters" aria-label="Filters" id="filters"></aside><div><div class="toolbar"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn btn--sm filter-toggle" type="button" aria-controls="filters">' + ICON('sliders') + 'Filters</button><span data-count class="meta" aria-live="polite"></span><div class="activef" data-chips></div></div><div class="field"><label for="sort">Sort</label><select id="sort"><option value="new">Newest first</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="az">Name, A to Z</option>' + (preset.sold ? '<option value="sold">Recently sold</option>' : '') + '</select></div></div><div class="grid" data-grid></div></div>';
    $('#sort', root).value = F.sort;
    $('#sort', root).addEventListener('change', function () { F.sort = this.value; update(); });
    var tog = $('.filter-toggle', root); tog.setAttribute('aria-expanded', 'false');
    function closeSheet(refocus) { var f = $('.filters', root); if (!f.classList.contains('open')) return; f.classList.remove('open'); tog.setAttribute('aria-expanded', 'false'); if (refocus) tog.focus(); }
    tog.addEventListener('click', function () { $('.filters', root).classList.add('open'); tog.setAttribute('aria-expanded', 'true'); var q = $('#fq'); if (q) setTimeout(function () { q.focus(); }, 30); });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(true); });
    renderFilters(); renderGrid();
    SC.on(function () { renderGrid(); });
  }

  /* ---------- piece page ---------- */
  function piece() {
    var it = SC.item(Q.get('id') || Q.get('p') || ''), root = $('[data-piece]');
    if (!it || (it.status === 'archived' && !it.notForSale)) { root.innerHTML = '<div class="sec narrow"><h1 class="d2">That piece isn’t on the floor.</h1><p class="lede">It may have been archived. <a class="link" href="collection.html">Explore the collection</a> or <a class="link" href="sold.html">browse past finds</a>.</p></div>'; return; }
    document.title = it.title + ' | Sienna Cloud Creative';
    if (!root.dataset.viewed) { root.dataset.viewed = 1; SC.save(function () { it.views = (it.views || 0) + 1; }); }
    var ph = it.photos, r = SC.ratio(ph[0]);
    var cat = it.cats[0] ? SC.CATS.filter(function (c) { return c.k === it.cats[0]; })[0] : null;
    var rel = SC.items().filter(function (x) { return x.id !== it.id && x.status !== 'archived' && x.cats.some(function (c) { return it.cats.indexOf(c) >= 0; }); });
    rel.sort(function (a, b) { return ((b.series === it.series) - (a.series === it.series)) || ((a.status === 'sold') - (b.status === 'sold')) || ((b.style === it.style) - (a.style === it.style)); });
    var post = it.post ? (window.SC_POSTS_INDEX || []).filter(function (p) { return p.slug === it.post; })[0] : null;
    root.innerHTML = '<div class="wrap"><p class="crumb meta" style="padding-top:28px"><a href="collection.html">Collection</a>' + (cat ? ' / <a href="' + cat.page + '">' + esc(cat.label) + '</a>' : '') + ' / ' + esc(it.title) + '</p>' +
      '<div class="piece" style="margin-top:18px"><div class="viewer"><div class="viewer__main" style="--r:' + Math.max(.6, Math.min(1.5, r)) + '" data-main>' + SC.pic(ph[0], { big: true, eager: true, sizes: '(max-width:900px) 100vw, 58vw', alt: it.title }) + '<div class="viewer__tools"><button type="button" data-zoom aria-label="Zoom in on this photo" aria-pressed="false">' + ICON('search') + '</button><button type="button" data-full aria-label="View photos full screen">' + ICON('expand') + '</button></div></div>' +
      (ph.length > 1 ? '<div class="viewer__thumbs">' + ph.map(function (p, i) { return '<button type="button" data-th="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + ph.length + '" aria-current="' + (i === 0) + '">' + SC.pic(p, { sizes: '90px', alt: '' }) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="info"><span class="num">' + no(it) + (it.series ? ', ' + esc(it.series) : '') + '</span><h1>' + esc(it.title) + '</h1>' + (it.subtitle ? '<p class="sub">' + esc(it.subtitle) + '</p>' : '') + priceBlock(it) +
      (it.variants && it.status === 'available' ? '<fieldset class="field" style="margin-top:16px"><legend>Size</legend><div class="chips" id="variants">' + it.variants.map(function (v) { return '<label><input type="radio" name="variant" value="' + esc(v.label) + '"><span>' + esc(v.label) + '</span></label>'; }).join('') + '</div></fieldset>' : '') +
      '<div class="acts">' + actions(it) + '</div>' + specs(it) + srcNote(it) + '</div></div>' +
      '<div class="story"><div><span class="hand">the story</span><h2 class="d3" style="margin-top:6px">Behind the piece</h2></div><div class="prose"><p>' + esc(it.story || '') + '</p>' + (it.desc && it.desc !== it.story ? '<p>' + esc(it.desc) + '</p>' : '') + (it.restoration ? '<p><strong>Restoration.</strong> ' + esc(it.restoration) + '</p>' : '') + (post ? '<p>Read more in the studio journal: <a class="link" href="article.html?p=' + post.slug + '">' + esc(post.title) + '</a>.</p>' : '') + '</div></div></div>' +
      (rel.length ? '<section class="sec"><div class="wrap"><div class="head"><h2 class="d3">Related pieces</h2><a class="link" href="' + (cat ? cat.page : 'collection.html') + '">See more ' + esc(cat ? cat.label.toLowerCase() : 'pieces') + '</a></div><div class="grid">' + rel.slice(0, 4).map(function (x) { return card(x); }).join('') + '</div></div></section>' : '');
    var main = $('[data-main]', root), cur = 0;
    function show(i) { cur = i; $('img', main).outerHTML = SC.pic(ph[i], { big: true, sizes: '(max-width:900px) 100vw, 58vw', alt: it.title + ', photo ' + (i + 1) }); main.style.setProperty('--r', Math.max(.6, Math.min(1.5, SC.ratio(ph[i])))); $$('[data-th]', root).forEach(function (b) { b.setAttribute('aria-current', +b.dataset.th === i); }); main.classList.remove('zoom'); hydrate(main); }
    $$('[data-th]', root).forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.th); }); });
    var zb = $('[data-zoom]', root);
    function zoom(on, e) { main.classList.toggle('zoom', on); zb.setAttribute('aria-pressed', on); if (on && e) pan(e); else $('img', main).style.transformOrigin = ''; }
    function pan(e) { var b = main.getBoundingClientRect(); $('img', main).style.transformOrigin = ((e.clientX - b.left) / b.width * 100) + '% ' + ((e.clientY - b.top) / b.height * 100) + '%'; }
    main.addEventListener('click', function (e) { if (e.target.closest('.viewer__tools')) return; zoom(!main.classList.contains('zoom'), e); });
    main.addEventListener('mousemove', function (e) { if (main.classList.contains('zoom')) pan(e); });
    main.addEventListener('mouseleave', function () { zoom(false); });
    zb.addEventListener('click', function () { zoom(!main.classList.contains('zoom')); });
    $('[data-full]', root).addEventListener('click', function () { lightbox(ph.map(function (p) { return { id: p, cap: it.title }; }), cur); });
    hydrate(root);
  }

  /* ---------- fine art page ---------- */
  function fineArt() {
    $$('[data-series-grid]').forEach(function (g) {
      var s = g.dataset.seriesGrid.split('|'), list = SC.items().filter(function (i) { return s.indexOf(i.series) >= 0 && SC.isPublic(i) && (g.dataset.kinds ? g.dataset.kinds.split(',').indexOf(i.kind) >= 0 : true); });
      g.innerHTML = list.map(function (i) {
        return '<a class="acard" href="piece.html?id=' + i.id + '"><div class="ph">' + SC.pic(i.photos[0], { sizes: '(max-width:700px) 92vw, 33vw', alt: i.title }) + '</div><div class="lab"><b>' + esc(i.title) + '</b>' + esc([i.subtitle, i.medium, i.dims].filter(Boolean).join(', ')) + '<br>' + esc(i.status === 'sold' ? 'Sold' : i.notForSale ? 'Not for sale' : SC.priceText(i) + (i.status === 'hold' ? ', on hold' : '')) + (i.edition ? '<br>Edition of ' + i.edition.size + ', ' + (i.edition.size - (i.edition.sold || 0)) + ' left' : '') + '</div></a>';
      }).join('');
      hydrate(g);
    });
    var vw = $('[data-vwall]'); if (vw) vwall(vw);
    var cs = $('[data-commission-status]'); if (cs) commissionStatus(cs);
  }
  function parseDims(it) {
    var s = it.dims || '', m = s.match(/(\d+(?:\.\d+)?)\D{0,6}(?:w)?\s*[×x]\s*(\d+(?:\.\d+)?)/i);
    if (m) return { w: +m[1], h: +m[2], approx: /approx|confirm/i.test(s) };
    var r = SC.ratio(it.photos[0]); return { w: 18, h: Math.round(18 / r), approx: true };
  }
  var ROOMS3 = {
    living: { label: 'Living room', top: 34, furn: '<rect x="330" y="640" width="840" height="190" rx="22" fill="#8a7a66"/><rect x="300" y="610" width="70" height="230" rx="18" fill="#7a6a57"/><rect x="1130" y="610" width="70" height="230" rx="18" fill="#7a6a57"/><rect x="360" y="560" width="780" height="110" rx="26" fill="#9b8a75"/><rect x="380" y="830" width="14" height="40" fill="#3a2a20"/><rect x="1106" y="830" width="14" height="40" fill="#3a2a20"/><rect x="1230" y="700" width="120" height="170" fill="#654735"/><path d="M1260 700 l30-150 l30 150" fill="#efe3c8" stroke="#3a2a20" stroke-width="3"/><rect x="1286" y="610" width="8" height="90" fill="#3a2a20"/>' },
    dining: { label: 'Dining room', top: 32, furn: '<rect x="420" y="620" width="660" height="230" fill="#654735"/><rect x="440" y="640" width="200" height="190" fill="#5a3e2e" stroke="#3a2a20"/><rect x="650" y="640" width="200" height="190" fill="#5a3e2e" stroke="#3a2a20"/><rect x="860" y="640" width="200" height="190" fill="#5a3e2e" stroke="#3a2a20"/><rect x="440" y="850" width="12" height="25" fill="#3a2a20"/><rect x="1048" y="850" width="12" height="25" fill="#3a2a20"/><ellipse cx="560" cy="600" rx="40" ry="20" fill="#C39A48"/><rect x="900" y="520" width="26" height="100" rx="10" fill="#4f7a5c" opacity=".9"/>' },
    bedroom: { label: 'Bedroom', top: 48, furn: '<rect x="440" y="455" width="620" height="300" rx="10" fill="#7d6b58"/><rect x="420" y="690" width="660" height="150" rx="10" fill="#efe7d8"/><rect x="420" y="740" width="660" height="100" fill="#A54D32" opacity=".85"/><rect x="250" y="700" width="140" height="150" fill="#654735"/><rect x="1110" y="700" width="140" height="150" fill="#654735"/><path d="M285 700 l35-90 l35 90z" fill="#efe3c8"/><path d="M1145 700 l35-90 l35 90z" fill="#efe3c8"/>' },
    entry: { label: 'Entry', top: 30, furn: '<rect x="520" y="600" width="460" height="24" fill="#654735"/><rect x="540" y="624" width="14" height="246" fill="#654735"/><rect x="946" y="624" width="14" height="246" fill="#654735"/><rect x="560" y="780" width="380" height="14" fill="#654735"/><ellipse cx="880" cy="590" rx="46" ry="14" fill="#C39A48"/><rect x="600" y="520" width="34" height="80" rx="12" fill="#78939B"/>' }
  };
  var WALLS = [['#ece4d4', 'Parchment'], ['#d8cbb3', 'Linen'], ['#9fb0b3', 'Dusty blue'], ['#5f7a6c', 'Sage'], ['#293F35', 'Forest'], ['#a2583c', 'Sienna'], ['#3b3a36', 'Charcoal']];
  function vwall(root) {
    var arts = SC.items().filter(function (i) { return (i.kind === 'art' || i.kind === 'print') && i.status !== 'archived' && i.photos.length && i.series !== 'Commemorations' && !/card set|mug|T-shirt/i.test(i.title); });
    var st = { art: arts[0] && arts[0].id, wall: WALLS[0][0], room: 'living' };
    var stage = $('[data-vstage]', root), ctl = $('[data-vctl]', root);
    function draw() {
      var it = SC.item(st.art), d = parseDims(it), R = ROOMS3[st.room];
      var furnTopIn = R.top; // inches from floor to top of furniture
      var floorIn = 8, wallIn = 150, viewHIn = 93.75;
      var wPct = d.w / wallIn * 100, r = SC.ratio(it.photos[0]), hIn = d.w / r;
      var bottomPct = (floorIn + furnTopIn + 9) / viewHIn * 100, hPct = hIn / viewHIn * 100;
      if (bottomPct + hPct > 96) bottomPct = Math.max(30, 96 - hPct);
      stage.style.setProperty('--wall', st.wall);
      stage.innerHTML = '<svg class="furn" viewBox="0 0 1500 937.5" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="857" width="1500" height="81" fill="#8a6a4f"/><rect x="0" y="850" width="1500" height="9" fill="#f3ece0" opacity=".8"/>' + R.furn + '</svg>' +
        '<div class="hung" style="width:' + wPct + '%;aspect-ratio:' + r + ';bottom:' + bottomPct + '%">' + SC.pic(it.photos[0], { sizes: '400px', alt: '' }) + '</div>' +
        '<span class="scale">' + esc(it.title) + ': about ' + Math.round(d.w) + '" wide' + (d.approx ? ' (approximate)' : '') + '. Wall shown 12½ ft wide.</span>';
      stage.setAttribute('aria-label', it.title + ' previewed on a ' + WALLS.filter(function (w) { return w[0] === st.wall; })[0][1].toLowerCase() + ' wall in a ' + R.label.toLowerCase() + ', about ' + Math.round(d.w) + ' inches wide');
      hydrate(stage);
    }
    ctl.innerHTML = '<div class="field"><b class="ital" style="display:block;margin-bottom:8px">Room</b><div class="chips">' + Object.keys(ROOMS3).map(function (k) { return '<label><input type="radio" name="vroom" value="' + k + '"' + (k === st.room ? ' checked' : '') + '><span>' + ROOMS3[k].label + '</span></label>'; }).join('') + '</div></div>' +
      '<div class="field" style="margin-top:20px"><b class="ital" style="display:block;margin-bottom:8px">Wall color</b><div class="swatches">' + WALLS.map(function (w) { return '<button type="button" style="--c:' + w[0] + '" data-wall="' + w[0] + '" aria-pressed="' + (w[0] === st.wall) + '" aria-label="' + w[1] + ' wall"></button>'; }).join('') + '</div></div>' +
      '<div class="field" style="margin-top:20px"><b class="ital" style="display:block;margin-bottom:8px">Artwork</b><div class="vlist">' + arts.map(function (a) { return '<button type="button" data-art="' + a.id + '" aria-pressed="' + (a.id === st.art) + '" aria-label="' + esc(a.title + (a.subtitle ? ', ' + a.subtitle : '')) + '">' + SC.pic(a.photos[0], { sizes: '90px', alt: '' }) + '</button>'; }).join('') + '</div></div>';
    $$('[name=vroom]', ctl).forEach(function (r) { r.addEventListener('change', function () { st.room = r.value; draw(); }); });
    $$('[data-wall]', ctl).forEach(function (b) { b.addEventListener('click', function () { st.wall = b.dataset.wall; $$('[data-wall]', ctl).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); }); });
    $$('[data-art]', ctl).forEach(function (b) { b.addEventListener('click', function () { st.art = b.dataset.art; $$('[data-art]', ctl).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); }); });
    hydrate(ctl); draw();
  }
  function commissionStatus(el) {
    var c = SC.state().content, m = { open: ['Open for commissions', '#3f7a4e'], limited: ['A few spots left', '#C39A48'], waitlist: ['Taking a waitlist', '#78939B'], closed: ['Not taking commissions right now', '#A54D32'] }[c.commissions] || ['Ask about commissions', '#78939B'];
    el.innerHTML = '<span class="avail"><i style="background:' + m[1] + '"></i>' + esc(m[0]) + '</span>' + (c.commissionNote ? '<p class="mute" style="margin:8px 0 0">' + esc(c.commissionNote) + '</p>' : '');
  }

  /* ---------- prints & cards ---------- */
  function prints() {
    var g = $('[data-prints]'); if (!g) return;
    var list = SC.items().filter(function (i) { return (i.kind === 'print' || i.kind === 'merch') && i.series !== 'A Joyous Exchange' && i.status !== 'archived'; });
    g.innerHTML = list.map(function (i) {
      var can = i.status === 'available';
      return '<article class="card"><div class="card__fig"><a class="card__ph" href="piece.html?id=' + i.id + '" tabindex="-1" aria-hidden="true">' + SC.pic(i.photos[0], { sizes: '(max-width:700px) 92vw, 300px', alt: '' }) + '</a><span class="tag"><span class="no">' + no(i) + '</span><span class="pr">' + esc(SC.priceText(i)) + '</span></span><button class="iconbtn fav" type="button" data-fav="' + i.id + '" aria-pressed="' + SC.isFav(i.id) + '" aria-label="Save ' + esc(i.title) + '">' + ICON('heart') + '</button></div>' +
        '<h3 class="card__t"><a href="piece.html?id=' + i.id + '" style="text-decoration:none">' + esc(i.title) + '</a></h3><p class="card__m"><span>' + esc(i.dims) + '</span></p>' +
        (can ? (i.variants ? '<a class="btn btn--sm" style="margin-top:12px" href="piece.html?id=' + i.id + '">Choose a size</a>' : '<button class="btn btn--sm" style="margin-top:12px" type="button" data-cart="' + i.id + '">' + ICON('bag') + 'Add to cart</button>') : '<p class="meta">' + esc(SC.STATUS[i.status]) + '</p>') + '</article>';
    }).join('');
    hydrate(g);
  }

  /* ---------- illuminations ---------- */
  function illuminations() {
    var g = $('[data-joyous]'); if (!g) return;
    var list = SC.items().filter(function (i) { return i.series === 'A Joyous Exchange' && i.status !== 'archived'; });
    g.innerHTML = list.map(function (i) {
      return '<a class="acard" href="piece.html?id=' + i.id + '"><div class="ph">' + SC.pic(i.photos[0], { sizes: '(max-width:700px) 92vw, 33vw', alt: i.title }) + '</div><div class="lab"><b>' + esc(i.title) + '</b>Digital print, 20" × 20", ' + esc(i.status === 'sold' ? 'sold' : SC.priceText(i)) + (i.triptych ? '<br>One of three, sold as a set' : '') + '</div></a>';
    }).join('');
    hydrate(g);
  }

  /* ---------- restoration page ---------- */
  function restoration() {
    var g = $('[data-restored]'); if (!g) return;
    var list = SC.items().filter(function (i) { return (i.origin === 'restored' || i.origin === 'repurposed') && i.status !== 'archived' && i.kind === 'found'; });
    g.innerHTML = list.map(function (i) { return card(i); }).join(''); hydrate(g);
    var ba = $('[data-ba]'); if (ba) beforeAfter(ba);
  }

  /* ---------- sold archive ---------- */
  function sold() {
    var f = $('[data-wish-form]'); if (f && !f.dataset.bound) { f.dataset.bound = 1; bindWish(f, null); }
  }

  /* ---------- favorites + cart ---------- */
  function favorites() {
    var g = $('[data-favs]'), v = SC.visitor(), list = v.favs.map(SC.item).filter(Boolean);
    $('[data-fav-actions]').hidden = !list.length;
    g.innerHTML = list.length ? list.map(function (i) { return card(i); }).join('') : '<div class="empty" style="grid-column:1/-1"><svg class="art" viewBox="0 0 120 120" aria-hidden="true"><use href="#a-chair"/></svg><h3 class="d4">Nothing saved yet.</h3><p class="mute">Tap the heart on any piece to keep it here. Then bring the list on your visit.</p><p><a class="btn btn--fill" href="collection.html">Explore the collection</a></p></div>';
    hydrate(g);
  }
  function cart() {
    var root = $('[data-cart-root]'), v = SC.visitor();
    var lines = v.cart.map(function (l) { var it = SC.item(l.id); if (!it) return null; var price = it.variants ? ((it.variants.filter(function (x) { return x.label === l.variant; })[0] || {}).price || it.price) : it.price; return { l: l, it: it, price: price }; }).filter(Boolean);
    if (!lines.length) { root.innerHTML = '<div class="empty"><svg class="art" viewBox="0 0 120 120" aria-hidden="true"><use href="#a-record"/></svg><h3 class="d4">Your cart is empty.</h3><p class="mute">Prints, cards and priced pieces can go in the cart. Larger pieces are easier to see in person first.</p><p><a class="btn btn--fill" href="prints-cards.html">Shop prints and cards</a> <a class="btn" href="collection.html">Explore the collection</a></p></div>'; return; }
    var problems = lines.filter(function (x) { return x.it.status !== 'available'; });
    var sub = lines.reduce(function (a, x) { return a + (x.it.status === 'available' ? x.price * x.l.qty : 0); }, 0);
    root.innerHTML = '<div class="split--r split" style="gap:clamp(24px,4vw,60px)"><div><ul class="lines">' + lines.map(function (x, i) {
      var unique = x.it.kind === 'found' || x.it.kind === 'art';
      return '<li><a href="piece.html?id=' + x.it.id + '" tabindex="-1" aria-hidden="true">' + SC.pic(x.it.photos[0], { sizes: '96px', alt: '' }) + '</a><div><h3><a href="piece.html?id=' + x.it.id + '">' + esc(x.it.title) + '</a></h3><p class="meta" style="margin:0">' + no(x.it) + (x.l.variant ? ', ' + esc(x.l.variant) : '') + (x.it.status !== 'available' ? ' <b style="color:var(--sienna)">' + esc(statusText(x.it)) + ', no longer available</b>' : '') + '</p>' +
        (unique ? '<p class="meta" style="margin:4px 0 0">One of a kind</p>' : '<div class="qty" style="margin-top:8px"><button type="button" data-q="' + i + '" data-d="-1" aria-label="One fewer">−</button><span aria-live="polite">' + x.l.qty + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="One more">+</button></div>') +
        '</div><div style="text-align:right"><div class="d4">' + SC.money(x.price * x.l.qty) + '</div><button type="button" class="link" style="background:none;border:0;padding:6px 0;font-size:14px" data-rmline="' + i + '">Remove</button></div></li>';
    }).join('') + '</ul></div><aside class="summary"><h2 class="d4" style="margin-bottom:10px">Order summary</h2><div class="row"><span>Subtotal</span><span>' + SC.money(sub) + '</span></div><div class="row"><span>Shipping</span><span class="mute">Billed separately</span></div><div class="row tot"><span>Total</span><span>' + SC.money(sub) + '</span></div>' +
      (problems.length ? '<p class="srcnote">Remove the sold or held pieces to continue.</p>' : '') +
      '<form class="form" novalidate data-checkout style="margin-top:16px">' + field('name', 'Your name', { req: true, auto: 'name' }) + field('contact', 'Phone or email', { req: true }) + field('pickup', 'How would you like it?', { type: 'select', opts: [['pickup', 'Pick up at the studio in Troy'], ['ship', 'Ship it (we’ll quote shipping)']] }) +
      '<button class="btn btn--fill" type="submit"' + (problems.length ? ' disabled' : '') + '>Send order to Jerry & Lana</button><p class="formnote">Checkout is turned off in this preview. Your order is sent to the dashboard as a hold request; no card is charged.</p></form></aside></div>';
    $$('[data-q]', root).forEach(function (b) { b.onclick = function () { var i = +b.dataset.q; SC.saveV(function (v) { v.cart[i].qty = Math.max(1, v.cart[i].qty + +b.dataset.d); }); cart(); }; });
    $$('[data-rmline]', root).forEach(function (b) { b.onclick = function () { var i = +b.dataset.rmline; SC.saveV(function (v) { v.cart.splice(i, 1); }); cart(); SC.toast('Removed from cart'); }; });
    var f = $('[data-checkout]', root);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!validate(f)) return; var d = data(f);
      var desc = lines.map(function (x) { return x.l.qty + ' × ' + x.it.title + (x.l.variant ? ' (' + x.l.variant + ')' : '') + ' ' + SC.money(x.price * x.l.qty); }).join('; ');
      SC.save(function (s) {
        s.inquiries.unshift({ id: SC.uid('q'), type: 'order', item: lines[0].it.id, items: lines.map(function (x) { return { id: x.it.id, qty: x.l.qty, variant: x.l.variant, price: x.price }; }), name: d.name, contact: d.contact, msg: 'Order request (' + (d.pickup === 'ship' ? 'ship' : 'pick up') + '): ' + desc + '. Subtotal ' + SC.money(sub) + '.', status: 'new', notes: [], created: Date.now() });
        lines.forEach(function (x) { if (x.it.kind === 'found' || x.it.kind === 'art') { var it = s.items.filter(function (y) { return y.id === x.it.id; })[0]; it.status = 'hold'; it.holdFor = d.name; } });
      }, 'Order request from ' + d.name);
      SC.saveV(function (v) { v.cart = []; });
      root.innerHTML = '<div class="done" tabindex="-1"><h3>Order sent</h3><p>Thanks, ' + esc(d.name.split(' ')[0]) + '. One-of-a-kind pieces are now on hold for you. Jerry or Lana will follow up about payment and ' + (d.pickup === 'ship' ? 'shipping' : 'pickup') + '.</p><p class="formnote">Saved in this preview only. No payment was taken.</p><p><a class="btn" href="collection.html">Keep looking</a></p></div>';
      $('.done', root).focus();
    });
    hydrate(root);
  }

  /* ---------- appointment page ---------- */
  function appointment() {
    var f = $('[data-appt-form]'); if (!f) return;
    var cal = $('[data-cal]'), timesEl = $('[data-times]'), view = new Date(), picked = Q.get('date') || '', time = '';
    view = new Date(view.getFullYear(), view.getMonth(), 1);
    var pre = Q.get('id') ? SC.item(Q.get('id')) : null;
    if (pre) { $('[name=type]', f).value = 'piece'; $('[name=note]', f).value = 'I’d like to see ' + pre.title + ' (' + no(pre) + ').'; }
    var favs = SC.visitor().favs.map(SC.item).filter(function (i) { return i && i.status !== 'sold'; });
    var fv = $('[data-appt-favs]'); if (fv && favs.length) { fv.hidden = false; $('[data-appt-favlist]', fv).innerHTML = favs.slice(0, 8).map(function (i) { return '<label><input type="checkbox" name="items" value="' + i.id + '" checked><span>' + esc(i.title) + '</span></label>'; }).join(''); }
    function drawCal() {
      var y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), st = SC.state(), today = SC.today();
      var open = st.openDays.map(function (o) { return o.date; });
      var h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><button type="button" class="iconbtn" data-cm="-1" aria-label="Previous month">' + ICON('left') + '</button><b class="d4" aria-live="polite">' + SC.MONL[m] + ' ' + y + '</b><button type="button" class="iconbtn" data-cm="1" aria-label="Next month">' + ICON('right') + '</button></div><div class="calg" role="grid" aria-label="Choose a day">' + SC.DOW.map(function (d) { return '<span class="dow" role="columnheader">' + d.slice(0, 2) + '</span>'; }).join('');
      for (var i = 0; i < first; i++) h += '<span></span>';
      for (var d = 1; d <= days; d++) {
        var iso = SC.iso(new Date(y, m, d)), slots = SC.slotsFor(iso), free = slots.some(function (s) { return s.free; }), isOpen = open.indexOf(iso) >= 0;
        h += '<button type="button" role="gridcell" data-day="' + iso + '"' + (free ? '' : ' disabled') + ' aria-pressed="' + (iso === picked) + '" aria-label="' + SC.fdate(iso, true) + (free ? '' : ', unavailable') + (isOpen ? ', open studio day' : '') + '" class="' + (isOpen ? 'isopen ' : '') + (iso === today ? 'today' : '') + '">' + d + '</button>';
      }
      cal.innerHTML = h + '</div><p class="meta" style="margin-top:10px"><span class="dot dot--open"></span> Open studio day &nbsp; <span class="dot dot--off"></span> Closed or fully booked</p>';
      $$('[data-cm]', cal).forEach(function (b) { b.onclick = function () { view = new Date(y, m + +b.dataset.cm, 1); drawCal(); }; });
      $$('[data-day]', cal).forEach(function (b) { b.onclick = function () { picked = b.dataset.day; time = ''; drawCal(); drawTimes(); $('[data-day="' + picked + '"]', cal).focus(); }; });
    }
    function drawTimes() {
      if (!picked) { timesEl.innerHTML = '<p class="mute">Pick a day to see open times.</p>'; return; }
      var slots = SC.slotsFor(picked), type = $('[name=type]', f).value, dur = SC.state().settings.durations[type] || 45;
      timesEl.innerHTML = '<p style="margin:0 0 10px"><b>' + esc(SC.fdate(picked, true)) + '</b> <span class="mute">(' + dur + ' minute visit)</span></p><div class="chips">' + slots.map(function (s) { return '<label><input type="radio" name="time" value="' + s.time + '"' + (s.free ? '' : ' disabled') + (s.time === time ? ' checked' : '') + '><span' + (s.free ? '' : ' style="opacity:.4;text-decoration:line-through"') + '>' + SC.ftime(s.time) + '</span></label>'; }).join('') + '</div>';
      $$('[name=time]', timesEl).forEach(function (r) { r.onchange = function () { time = r.value; }; });
    }
    $('[name=type]', f).addEventListener('change', drawTimes);
    drawCal(); drawTimes();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = validate(f);
      var tf = $('[data-times-field]'); tf.classList.remove('err'); var m0 = $('.msg', tf); if (m0) m0.remove();
      if (!picked || !time) { ok = false; tf.classList.add('err'); tf.insertAdjacentHTML('beforeend', '<div class="msg">' + (!picked ? 'Choose a day on the calendar.' : 'Choose a time.') + '</div>'); }
      if (!ok) return; var v = data(f);
      var items = [].concat(v.items || []); if (pre && items.indexOf(pre.id) < 0) items.unshift(pre.id);
      SC.save(function (s) { s.appts.unshift({ id: SC.uid('a'), name: v.name, phone: v.phone || '', email: v.email || '', type: v.type, date: picked, time: time, party: +v.party || 1, status: 'requested', items: items, note: v.note || '', created: Date.now() }); }, 'Appointment requested by ' + v.name);
      done(f, 'Appointment requested', esc(SC.APPT_TYPES[v.type]) + ' on ' + esc(SC.fdate(picked, true)) + ' at ' + SC.ftime(time) + '. Jerry and Lana will confirm by ' + (v.phone ? 'text' : 'email') + '. We live nearby, so if the time doesn’t work, we’ll suggest another.');
      $('[data-cal-wrap]').hidden = true;
    });
  }

  /* ---------- contact + commissions + home quick form ---------- */
  function simpleForms() {
    $$('form[data-contact]').forEach(function (f) {
      if (f.dataset.bound) return; f.dataset.bound = 1;
      f.addEventListener('submit', function (e) {
        e.preventDefault(); if (!validate(f)) return; var v = data(f), type = f.dataset.contact === 'commission' ? 'commission' : (v.topic || 'general');
        var msg = v.msg || ''; if (v.subject) msg = v.subject + (v.size ? ', about ' + v.size : '') + (v.budget ? ', budget ' + v.budget : '') + (v.when ? ', needed by ' + v.when : '') + '. ' + msg;
        SC.save(function (s) { s.inquiries.unshift({ id: SC.uid('q'), type: type, item: null, name: v.name, contact: v.contact, msg: msg, status: 'new', notes: [], created: Date.now() }); }, (type === 'commission' ? 'Commission request' : 'Message') + ' from ' + v.name);
        done(f, type === 'commission' ? 'Commission request sent' : 'Message sent', 'Thanks, ' + esc(v.name.split(' ')[0]) + '. Jerry and Lana usually answer within a day or two.');
      });
    });
    $$('form[data-quick-appt]').forEach(function (f) {
      if (f.dataset.bound) return; f.dataset.bound = 1;
      var di = $('[name=date]', f), ti = $('[name=time]', f);
      if (di) { di.min = SC.today(); di.value = nextOpenDate(); ti.innerHTML = timeOpts(di.value).map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join(''); di.addEventListener('change', function () { ti.innerHTML = timeOpts(di.value).map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join(''); }); }
      f.addEventListener('submit', function (e) {
        e.preventDefault(); if (!validate(f)) return; var v = data(f);
        if (!SC.slotsFor(v.date).some(function (s) { return s.time === v.time && s.free; })) { var fl = ti.closest('.field'); fl.classList.add('err'); fl.insertAdjacentHTML('beforeend', '<div class="msg">That day is closed or booked. Try another.</div>'); return; }
        SC.save(function (s) { s.appts.unshift({ id: SC.uid('a'), name: v.name, phone: /@/.test(v.contact) ? '' : v.contact, email: /@/.test(v.contact) ? v.contact : '', type: 'private', date: v.date, time: v.time, party: 1, status: 'requested', items: SC.visitor().favs.slice(0, 6), note: v.note || '', created: Date.now() }); }, 'Private visit requested by ' + v.name);
        done(f, 'Request sent', 'A private visit on ' + esc(SC.fdate(v.date, true)) + ' at ' + SC.ftime(v.time) + '. Watch for a confirmation ' + (/@/.test(v.contact) ? 'email' : 'text') + '.');
      });
    });
  }

  /* ---------- layered photo depth (the only scroll effect) ---------- */
  function depth() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var els = $$('[data-depth]'); if (!els.length) return;
    var tick = false;
    function run() { tick = false; var vh = innerHeight; els.forEach(function (el) { var r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; var p = (r.top + r.height / 2 - vh / 2) / vh; el.style.translate = '0 ' + (p * +el.dataset.depth * -60).toFixed(1) + 'px'; }); }
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true }); run();
  }

  /* ---------- boot ---------- */
  function render() {
    counts(); statusUI();
    if (PAGE === 'home') home();
    if (PAGE === 'piece') piece();
    if (PAGE === 'fine-art' || PAGE === 'commissions') fineArt();
    if (PAGE === 'prints') prints();
    if (PAGE === 'illuminations') illuminations();
    if (PAGE === 'restoration') restoration();
    if (PAGE === 'favorites') favorites();
    if (PAGE === 'cart') cart();
    if (PAGE === 'visit') { var od = $('[data-opendays]'); if (od) opendays(od, 6); }
    hydrate(document);
  }
  document.documentElement.classList.add('js');
  initChrome();
  render();
  if (PAGE === 'collection') collection();
  if (PAGE === 'journal') journal();
  if (PAGE === 'article') article();
  if (PAGE === 'appointment') appointment();
  if (PAGE === 'sold') { collection(); sold(); }
  if (PAGE === 'restoration') { /* ba bound in render once */ }
  simpleForms(); shelfControls(); depth();
  if (PAGE === 'home') { var hb = $('[data-ba]'); if (hb) beforeAfter(hb); }
  requestAnimationFrame(function () { document.body.classList.add('loaded'); });
  SC.on(function (src) {
    if (src === 'remote' || PAGE === 'cart' || PAGE === 'favorites') {
      counts(); statusUI();
      if (PAGE === 'home') home();
      if (PAGE === 'favorites') favorites();
      if (PAGE === 'cart' && !$('.done')) cart();
      if ((PAGE === 'fine-art' || PAGE === 'commissions') && src === 'remote') fineArt();
      if (PAGE === 'prints') prints();
      if (PAGE === 'illuminations') illuminations();
      if (PAGE === 'piece' && src === 'remote') piece();
      if (PAGE === 'journal' && src === 'remote') journal();
      if (PAGE === 'visit') { var od = $('[data-opendays]'); if (od) opendays(od, 6); }
    } else { counts(); syncFavs(document); }
  });
})();
