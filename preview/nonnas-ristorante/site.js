/* Nonna's Ristorante concept — public site behaviour. Everything dynamic is read from the demo store
   (core.js) so edits made in the dashboard appear here at once, including in other open tabs. */
(function () {
  var N = window.Nonna, V = window.NonnaViews, D = document;
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var P = new URLSearchParams(location.search);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- shared bindings ---------- */
  function bind() {
    var s = N.get(), b = s.biz, c = V.counts();
    var map = { phone: b.phone, email: b.email, street: b.street, place: b.place, city: b.city, hoursLine: b.hoursLine, hoursNote: b.hoursNote, parkingLine: b.parkingLine, dress: b.dress,
      orderingHours: b.orderingHours, tonight: N.tonight().text, hoursTag: N.tonight().open ? 'seasonal hours' : 'see hours', heroHeadline: s.content.heroHeadline, heroSub: s.content.heroSub, chefShort: s.content.chefShort, privateIntro: s.content.privateIntro,
      cGlass: c.glass, cBottle: c.bottle, cCocktails: c.cocktails };
    $$('[data-b]').forEach(function (el) { var v = map[el.getAttribute('data-b')]; if (v != null && el.textContent !== String(v)) el.textContent = v; });
    $$('[data-l]').forEach(function (el) { var v = b.links[el.getAttribute('data-l')]; if (v) el.href = v; });
    $$('[data-tel]').forEach(function (el) { el.href = 'tel:+1' + b.phone.replace(/\D/g, ''); });
    $$('[data-mail]').forEach(function (el) { el.href = 'mailto:' + b.email; });
    var n = N.activeNotice(), bar = $('#notice');
    if (bar) { bar.hidden = !n; if (n) bar.textContent = n.text; }
    var ck = $('#demo-clock');
    if (ck) { ck.hidden = !s.clock; if (s.clock) ck.textContent = 'Demonstration date: the site is showing ' + N.fmtDate(s.clock, { dow: true, time: true }) + '. Change or clear this in the dashboard.'; }
    var views = { hours: V.hoursTable, parking: V.parking, faqs: V.faqs, cancel: V.cancel, groups: V.groups };
    $$('[data-view]').forEach(function (el) { var f = views[el.getAttribute('data-view')]; if (f) { var h = f(); if (el.innerHTML !== h) el.innerHTML = h; } });
    var hero = s.content.heroImages || [];
    $$('#loggia .arch').forEach(function (a, i) { var im = $('img', a); if (hero[i] && /^data:/.test(hero[i]) && im && im.src !== hero[i]) { im.removeAttribute('srcset'); im.src = hero[i]; } });
  }
  function swap(el, html) { if (el && el.innerHTML !== html) { el.innerHTML = html; return true; } return false; }

  /* ---------- nav ---------- */
  function nav() {
    $$('.nav > li > button').forEach(function (btn) {
      var li = btn.parentNode;
      function set(open) { li.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
      btn.addEventListener('click', function (e) { e.stopPropagation(); var was = li.classList.contains('open'); closeAll(); set(!was); });
      li.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) { closeAll(); set(true); } });
      li.addEventListener('mouseleave', function () { if (window.matchMedia('(hover:hover)').matches) set(false); });
      li.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
      li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) set(false); });
    });
    function closeAll() { $$('.nav > li.open').forEach(function (li) { li.classList.remove('open'); $('button', li).setAttribute('aria-expanded', 'false'); }); }
    D.addEventListener('click', closeAll);
    var drawer = $('#drawer'), mb = $('.menu-btn');
    function toggle(open) {
      drawer.classList.toggle('open', open); mb.setAttribute('aria-expanded', open ? 'true' : 'false'); D.body.style.overflow = open ? 'hidden' : '';
      if (open) $('.drawer-close', drawer).focus(); else mb.focus();
    }
    if (mb) { mb.addEventListener('click', function () { toggle(true); }); $('.drawer-close', drawer).addEventListener('click', function () { toggle(false); });
      drawer.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') toggle(false);
        if (e.key === 'Tab') { var f = $$('a,button', drawer), first = f[0], last = f[f.length - 1];
          if (e.shiftKey && D.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && D.activeElement === last) { e.preventDefault(); first.focus(); } }
      }); }
  }
  function motion() {
    var els = $$('.reveal,.draw');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- dish / wine detail sheet ---------- */
  var sheet = $('#sheet'), menuSrc = P.get('preview') === 'draft' ? 'draft' : null;
  function openSheet(id) {
    var it = N.item(id, menuSrc); if (!it || !sheet) return;
    $('#sheet-in').innerHTML = V.sheet(it);
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', '');
    if (!menuSrc) N.update(function (s) {
      s.local.views[id] = (s.local.views[id] || 0) + 1;
      var m = N.menu(it.menu), sec = m && m.sections.filter(function (x) { return x.id === it.sec; })[0];
      if (sec) s.local.cats[sec.name] = (s.local.cats[sec.name] || 0) + 1;
    });
  }
  if (sheet) {
    $('.sheet-x', sheet).addEventListener('click', function () { sheet.close(); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });
    D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-item]'); if (b) openSheet(b.getAttribute('data-item')); });
  }
  var lb = $('#lightbox');
  if (lb) {
    D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.gallery button[data-full]'); if (!b) return;
      var im = $('img', lb), src = $('img', b), full = b.getAttribute('data-full'); im.src = /^data:/.test(full) ? full : 'img/' + full + '.webp'; im.alt = src ? src.alt : ''; lb.showModal(); });
    $('button', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  /* ---------- sticky category nav ---------- */
  var navIO = null;
  function catnav(list) {
    var el = $('#catnav'); if (!el) return;
    if (list) swap(el, list.map(function (n) { return '<a href="#' + n.id + '">' + N.esc(n.name) + '</a>'; }).join(''));
    if (navIO) navIO.disconnect();
    if (!('IntersectionObserver' in window)) return;
    var links = {}; $$('a', el).forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    navIO = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (!e.isIntersecting) return; $$('a.on', el).forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
        var a = links[e.target.id]; if (a) { a.classList.add('on'); a.setAttribute('aria-current', 'true'); var w = el; var left = a.offsetLeft - 24; if (w.scrollTo) w.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' }); } });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(links).forEach(function (id) { var t = D.getElementById(id); if (t) navIO.observe(t); });
  }
  function flashChanged(root, before) {
    if (!before) return;
    $$('.mi', root).forEach(function (li) { var id = li.getAttribute('data-id'), was = before[id], now = JSON.stringify(N.item(id, menuSrc));
      if (was && was !== now) { li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash'); } });
  }
  function snapshot() { var m = {}; N.get()[menuSrc || 'published'].items.forEach(function (i) { m[i.id] = JSON.stringify(i); }); return m; }

  /* ---------- menu page ---------- */
  var page = D.body.className, lastSnap = null;
  function modeBars(mid) {
    var pb = $('#preview-bar'), qb = $('#qr-bar');
    if (pb && menuSrc) { pb.hidden = false; pb.textContent = 'Draft preview. This is how the menu will look after you publish. Guests still see the published menu.'; }
    if (qb && P.get('src') === 'qr') { qb.hidden = false; qb.innerHTML = '<strong>Benvenuti.</strong> You are viewing tonight’s menu at Nonna’s Ristorante. <span class="muted">Demonstration table-side menu.</span>'; D.body.classList.add('qr-mode'); }
  }
  function countQR(kind) {
    if (P.get('src') !== 'qr' || menuSrc) return;
    try { if (sessionStorage.getItem('nonna-qr-' + kind)) return; sessionStorage.setItem('nonna-qr-' + kind, '1'); } catch (e) {}
    N.update(function (s) { s.local.qr[kind] = (s.local.qr[kind] || 0) + 1; });
  }
  var mState = { q: '', diet: [] };
  function menuRender(first) {
    var root = $('#menu-root'); if (!root) return;
    var mid = P.get('m') || 'dinner', ids = mid === 'all' ? ['dinner', 'bar', 'winelist'] : [mid];
    var m = N.menu(ids[0], menuSrc), day = N.today();
    var title = $('#menu-title'), lede = $('#menu-lede'), srcEl = $('#menu-src');
    if (!m) { root.innerHTML = '<p class="empty">That menu could not be found. <a href="menu.html">See the dinner menu</a>.</p>'; return; }
    var st = N.menuState(m, day);
    if (mid === 'all') { title.textContent = 'Complete Menu'; D.title = 'Complete Menu | Nonna’s Ristorante, Destin'; lede.textContent = 'Dinner, the bar menu and the wine list in one place.'; }
    else if (mid !== 'dinner') { title.textContent = m.name; D.title = m.name + ' | Nonna’s Ristorante, Destin';
      lede.textContent = (m.when ? m.when + '. ' : '') + (m.price ? '$' + N.price(m.price) + ' per guest. ' : '') + (st === 'expired' ? 'This menu has ended and is kept here as a past menu.' : st === 'archived' ? 'This is an archived menu and is not being served.' : st === 'scheduled' ? 'This menu begins ' + N.fmtDate(m.publishAt) + '.' : ''); }
    if (srcEl && mid !== 'dinner') srcEl.textContent = mid === 'all' ? 'Transcribed from the restaurant’s dinner menu, bar menu and wine list.' : 'Transcribed from: ' + m.source + '.';
    $$('#menu-switch a').forEach(function (a) { var on = (mid === 'all' && /m=all/.test(a.href)) || (mid === 'dinner' && /menu\.html$/.test(a.href)); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (st === 'draft' && !menuSrc) { root.innerHTML = '<p class="empty">This menu has not been published yet.</p>'; return; }
    swap($('#specials-strip'), (mid === 'dinner' && !mState.q) ? V.specialsStrip() : '');
    var r = V.menuPage(ids, { q: mState.q, diet: mState.diet, src: menuSrc });
    var before = lastSnap; lastSnap = snapshot();
    if (swap(root, r.html) && !first) flashChanged(root, before);
    var cnt = $('#menu-count'); if (cnt) cnt.textContent = (mState.q || mState.diet.length) ? r.count + (r.count === 1 ? ' item matches' : ' items match') : '';
    // dietary chips appear only when the restaurant has confirmed tags
    var tagsSet = []; ids.forEach(function (id) { N.itemsOf(id, menuSrc).forEach(function (i) { (i.diet || []).forEach(function (d) { if (tagsSet.indexOf(d) < 0 && !i.hidden) tagsSet.push(d); }); }); });
    var chips = $('#diet-chips');
    if (chips) { chips.hidden = !tagsSet.length; var h = tagsSet.map(function (t) { return '<button type="button" class="chip" data-diet="' + N.esc(t) + '" aria-pressed="' + (mState.diet.indexOf(t) > -1) + '">' + N.esc(t) + '</button>'; }).join(''); swap(chips, h); }
    if (first || mid !== 'dinner') catnav(ids.length > 1 ? ids.map(function (id) { return { id: 'g-' + id, name: N.menu(id, menuSrc).name }; }) : r.nav.filter(function (n) { return D.getElementById(n.id); }));
    else catnav();
  }
  function menuInit() {
    var mid = P.get('m') || 'dinner'; modeBars(mid); countQR(mid === 'all' ? 'all' : (mid === 'dinner' ? 'dinner' : 'event'));
    menuRender(true);
    var q = $('#q'), t;
    q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { mState.q = q.value.trim(); menuRender(true); }, 120); });
    $('#diet-chips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; var d = b.getAttribute('data-diet'), i = mState.diet.indexOf(d); if (i > -1) mState.diet.splice(i, 1); else mState.diet.push(d); menuRender(true); });
    $('#print').addEventListener('click', function () { window.print(); });
    if (location.hash) setTimeout(function () { var el = D.getElementById(location.hash.slice(1)); if (el) { el.scrollIntoView({ block: 'center' }); if (el.classList.contains('mi')) el.classList.add('flash'); } }, 250);
  }

  /* ---------- wine page ---------- */
  var wState = { q: '', type: '', country: '', region: '', grape: '', pour: '', price: '' };
  function wineRender(first) {
    var root = $('#wine-root'); if (!root) return;
    var r = V.winePage(wState, { src: menuSrc }), before = lastSnap; lastSnap = snapshot();
    if (swap(root, r.html) && !first) flashChanged(root, before);
    $('#menu-count').textContent = r.filtered ? r.count + (r.count === 1 ? ' match' : ' matches') + (r.wines && r.wines !== r.count ? ', ' + r.wines + ' of them wines' : '') : '';
    catnav(V.WGROUPS.filter(function (g) { return D.getElementById(g[1]); }).map(function (g) { return { id: g[1], name: g[0] }; }));
  }
  function wineInit() {
    modeBars('bar'); countQR(P.get('k') === 'wine' ? 'wine' : 'bar');
    var mf = $('.more-filters'); if (mf && window.matchMedia('(max-width: 700px)').matches) mf.removeAttribute('open');
    wineRender(true);
    var q = $('#q'), t;
    q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { wState.q = q.value.trim(); wineRender(true); }, 120); });
    $$('.chip[data-type]').forEach(function (c) { c.addEventListener('click', function () { wState.type = c.getAttribute('data-type'); $$('.chip[data-type]').forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); }); wineRender(true); }); });
    [['f-country', 'country'], ['f-region', 'region'], ['f-grape', 'grape'], ['f-pour', 'pour'], ['f-price', 'price']].forEach(function (p) { var el = $('#' + p[0]); el.addEventListener('change', function () { wState[p[1]] = el.value; wineRender(true); }); });
    $('#f-clear').addEventListener('click', function () { wState = { q: '', type: '', country: '', region: '', grape: '', pour: '', price: '' }; q.value = ''; $$('#wine-filters select').forEach(function (s) { s.value = ''; });
      $$('.chip[data-type]').forEach(function (x, i) { x.setAttribute('aria-pressed', i ? 'false' : 'true'); }); wineRender(true); });
    if (location.hash === '#g-bottle' || P.get('k') === 'wine') setTimeout(function () { var el = D.getElementById('g-bottle'); if (el) el.scrollIntoView(); }, 200);
  }

  /* ---------- inquiry builder ---------- */
  function inquiryInit() {
    var form = $('#inq-form'); if (!form) return;
    var step = 0, steps = $$('.step', form), next = $('#inq-next'), back = $('#inq-back'), err = $('#inq-err'), kind = P.get('kind') === 'catering' ? 'catering' : 'private';
    if (kind === 'catering') { var c = form.querySelector('input[name=experience][value="Catering at your location"]'); if (c) c.checked = true; }
    function val() {
      var f = new FormData(form), o = {}; f.forEach(function (v, k) { if (k === 'menu') (o.menu = o.menu || []).push(v); else o[k] = String(v).trim(); }); return o;
    }
    function check(i) {
      var v = val();
      if (i === 0) { if (!v.type) return 'Choose what you are celebrating.'; if (!v.date) return 'Pick a requested date.'; if (v.date < N.today()) return 'Pick a date in the future.'; if (!(+v.guests > 0)) return 'Enter an estimated guest count.'; }
      if (i === 1 && !v.experience) return 'Choose a dining experience.';
      if (i === 3) { if (!v.name) return 'Enter a name.'; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email || '')) return 'Enter an email address, such as name@example.com.'; }
      return '';
    }
    function show(i) {
      step = i; steps.forEach(function (s, n) { s.hidden = n !== i; });
      $$('#stepper li').forEach(function (li, n) { li.className = n < i ? 'done' : n === i ? 'now' : ''; if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      back.hidden = i === 0; next.textContent = i === steps.length - 1 ? 'Submit demonstration inquiry' : (i === steps.length - 2 ? 'Review inquiry' : 'Continue'); err.hidden = true;
      if (i === steps.length - 1) { var v = val();
        $('#inq-summary').innerHTML = [['Event', v.type], ['Requested date', N.fmtDate(v.date, { dow: true })], ['Guests', v.guests], ['Dining experience', v.experience], ['Menu interests', (v.menu || []).join(', ') || 'No preference yet'],
          ['Notes on the menu', v.menuNotes], ['Estimated budget', v.budget], ['Special requirements', v.requirements], ['Name', v.name + (v.org ? ', ' + v.org : '')], ['Contact', [v.email, v.phone].filter(Boolean).join(' · ') + ' (prefers ' + (v.contactPref || 'Email').toLowerCase() + ')']]
          .filter(function (r) { return r[1]; }).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + N.esc(r[1]) + '</dd></div>'; }).join(''); }
      var h = $('h3', steps[i]); if (h && i) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); $('#inquiry').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }
    }
    next.addEventListener('click', function () {
      var e = check(step); if (e) { err.textContent = e; err.hidden = false; return; }
      if (step < steps.length - 1) return show(step + 1);
      var v = val(), id = N.uid('q');
      N.update(function (s) { s.inquiries.unshift({ id: id, demo: true, kind: v.experience === 'Catering at your location' ? 'catering' : kind, type: v.type, date: v.date, guests: +v.guests, experience: v.experience, budget: v.budget,
        menuPrefs: [(v.menu || []).join(', '), v.menuNotes].filter(Boolean).join('. '), requirements: v.requirements || '', name: v.name, org: v.org || '', email: v.email, phone: v.phone || '', contactPref: v.contactPref || 'Email',
        status: 'New Inquiry', assignee: '', followUp: '', created: N.nowStr(), notes: [], proposal: null, fromSite: true }); }, 'New demonstration inquiry from the website: ' + v.type + ', ' + v.guests + ' guests');
      form.hidden = true; $('#stepper').hidden = true; var done = $('#inq-done'); done.hidden = false; $('#inq-ref').textContent = 'NR-' + id.slice(1); done.focus();
    });
    back.addEventListener('click', function () { show(step - 1); });
    $('#fill-sample').addEventListener('click', function () {
      var set = function (n, v) { var el = form.elements[n]; if (el && el.length && !el.tagName) { for (var i = 0; i < el.length; i++) el[i].checked = el[i].value === v; } else if (el) el.value = v; };
      set('type', 'Anniversary'); set('date', N.addDays(N.today(), 45)); set('guests', '24'); set('experience', kind === 'catering' ? 'Catering at your location' : 'Seated dinner');
      $$('input[name=menu]', form).forEach(function (c) { c.checked = /pastas|Desserts|Wine/.test(c.value); });
      set('menuNotes', 'A pasta course to share and a Tuscan red with dinner.'); set('budget', '$3,000 – $5,000'); set('requirements', 'One guest uses a wheelchair. A small cake will be brought in.');
      set('name', 'Sample Guest'); set('org', ''); set('email', 'sample.guest@example.com'); set('phone', '(555) 010-0142'); set('contactPref', 'Email');
      err.hidden = true;
    });
    $('#inq-again').addEventListener('click', function () { form.reset(); form.hidden = false; $('#stepper').hidden = false; $('#inq-done').hidden = true; show(0); });
    var dateEl = $('#inq-date'); if (dateEl) dateEl.min = N.today();
  }
  function contactInit() {
    var f = $('#contact-form'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var err = $('#c-err'), n = f.elements.name.value.trim(), em = f.elements.email.value.trim(), m = f.elements.msg.value.trim();
      var msg = !n ? 'Enter your name.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) ? 'Enter an email address, such as name@example.com.' : !m ? 'Write a short message.' : '';
      if (msg) { err.textContent = msg; err.hidden = false; return; }
      err.hidden = true;
      N.update(function (s) { s.messages.unshift({ id: N.uid('m'), demo: true, name: n, email: em, text: m, ts: N.nowStr(), read: false }); }, 'New demonstration message from the contact page');
      f.reset(); $('#c-done').hidden = false;
    });
  }

  /* ---------- live refresh ---------- */
  function refresh(first) {
    bind();
    swap($('#home-dishes'), V.homeDishes()); swap($('#home-specials'), V.homeSpecials());
    swap($('#events-root'), V.eventsPage()); swap($('#specials-root'), V.specialsPage());
    if (!first) { if ($('#menu-root')) menuRender(false); if ($('#wine-root')) wineRender(false); }
    var g = $('#gallery'); if (g && !first) swap(g, V.gallery());
  }
  nav(); refresh(true); motion();
  if ($('#menu-root')) menuInit();
  if ($('#wine-root')) wineInit();
  inquiryInit(); contactInit();
  N.on(function () { refresh(false); });
  setInterval(function () { refresh(false); }, 60000); // lets events and scheduled menus expire while a page stays open
  if (location.hash && !$('#menu-root') && !$('#wine-root')) setTimeout(function () { var el = D.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }, 200);
})();
