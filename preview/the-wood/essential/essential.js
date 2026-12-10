/* THE WOOD ESSENTIAL — renders the page from the demo content store, so anything changed in the
   owner dashboard (essential/admin/) shows up here. */
(function () {
  'use strict';
  var W = window.Wood, S = window.WoodSite, esc = W.esc, C = 'essential';
  var $ = function (id) { return document.getElementById(id); };
  var galFilter = 'All', pendingItem = null, sent = null;

  function igHandle(url) { var m = /instagram\.com\/([^/?#]+)/.exec(url || ''); return m ? '@' + m[1] : 'Instagram'; }

  /* ---------- hero + announcement ---------- */
  function hero(st) {
    var h = st.site.hero, b = st.business;
    var a = st.site.announce;
    $('announce').hidden = !(a.on && a.text);
    if (a.on && a.text) S.tape($('announce'), [a.text, b.tagline || 'Vintage for the people']);
    $('heroImg').src = W.src(h.img);
    var words = String(h.headline || '').split(/\s+/).filter(Boolean);
    $('heroH').innerHTML = words.map(function (w, i) { return '<span class="w" style="--i:' + i + '">' + esc(w) + '</span>'; }).join(' ');
    $('heroSub').textContent = h.sub;
    $('heroCta1').textContent = h.cta1; $('heroCta2').textContent = h.cta2;
    var ig = b.social.instagram;
    $('heroIg').hidden = !ig; if (ig) { $('heroIg').href = ig; $('heroIg').textContent = igHandle(ig) + ' on Instagram'; }
    var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var today = (b.hours || []).filter(function (x) { return x.d === names[new Date().getDay()]; })[0];
    var open = W.openNow(b);
    $('heroStatus').innerHTML = '<span><span class="dot' + (open ? ' dot--on' : '') + '"></span>&nbsp; ' + (open ? 'Open now' : 'Closed right now') + '</span>' +
      (today ? '<span>Today: ' + esc(W.hoursLine(today)) + '</span>' : '') +
      '<span>' + esc([b.city, b.state].filter(Boolean).join(', ')) + '</span>' + (b.sampleInfo ? '<span class="sample">Sample hours</span>' : '');
    S.tape($('tape2'), ['Fresh wood served daily', 'True vintage', 'Clean kicks', 'Lids', 'Made in house', 'All good at The Wood']);
  }

  /* ---------- about ---------- */
  function about(st) {
    var a = st.site.about;
    $('aboutTitle').textContent = a.title;
    $('aboutBody').innerHTML = (a.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    $('aboutQuote').hidden = !a.quote;
    $('aboutQuote').innerHTML = '<p>“' + esc(a.quote) + '”</p><cite>The Wood, in its own words</cite>';
    $('aboutPics').innerHTML =
      '<figure class="taped" data-rv><img src="' + W.src(a.img) + '" alt="The Wood Vintage Streetwear banner hanging over the shop workbench" loading="lazy"></figure>' +
      (a.img2 ? '<figure class="taped" data-rv><img src="' + W.src(a.img2, true) + '" alt="The Wood logo painted on the front window" loading="lazy"></figure>' : '') +
      '<div class="burst" style="--r:-10deg" aria-hidden="true"><span>Buy<br>sell<br>trade</span></div>';
  }

  /* ---------- categories ---------- */
  function cats(st) {
    $('cats').innerHTML = st.categories.map(function (c) {
      return '<article class="cat" tabindex="0"><img src="' + W.src(c.img, true) + '" alt="" loading="lazy"><span class="pill">In the shop</span><div class="cat__b"><h3 class="slab cat__name">' + esc(c.name) + '</h3><div class="cat__blurb"><span>' + esc(c.blurb) + '</span></div></div></article>';
    }).join('');
  }

  /* ---------- featured finds ---------- */
  var HOOK = '<svg class="find__hook" viewBox="0 0 34 36" aria-hidden="true"><path d="M17 36V22c0-4 6-5 6-11a6 6 0 0 0-12 0" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/></svg>';
  function finds(st) {
    var list = st.featured || [];
    if (!list.length) { $('rail').innerHTML = '<div class="empty" style="border:2px dashed #000;padding:28px;width:100%"><b>Nothing featured right now.</b> New pieces go up every week, so check back or follow along on Instagram.</div>'; return; }
    $('rail').innerHTML = list.map(function (f) {
      var sold = f.status === 'sold';
      var price = sold ? '<span class="hangtag hangtag--sold">Sold</span>' : (f.price != null && f.price !== '' ? '<span class="hangtag">' + W.money(f.price) + '</span>' : '<span class="hangtag hangtag--red">Ask for price</span>');
      return '<article class="find' + (sold ? ' find--sold' : '') + '" data-id="' + esc(f.id) + '">' + HOOK +
        '<div class="find__pic"><img src="' + W.src(f.img, true) + '" alt="' + esc(f.name) + '" loading="lazy">' + (sold ? '<div class="find__sold" aria-hidden="true"><span>Sold</span></div>' : '') + price + '</div>' +
        '<div class="find__b"><h3 class="find__name">' + esc(f.name) + '</h3>' +
        '<div class="find__meta">' + (f.size ? '<span class="pill">Size ' + esc(f.size) + '</span>' : '') + '<span class="pill ' + (sold ? 'pill--solid' : 'pill--turf') + '">' + (sold ? 'Sold' : 'Available') + '</span></div>' +
        (f.desc ? '<p class="find__desc">' + esc(f.desc) + '</p>' : '') +
        '<button class="btn btn--sm ' + (sold ? 'btn--paper' : '') + ' btn--block" type="button" data-inq="' + esc(f.id) + '">' + (sold ? 'Ask about one like it' : 'Inquire about this item') + '</button></div></article>';
    }).join('');
  }

  /* ---------- gallery ---------- */
  function gallery(st) {
    var all = st.gallery || [], catsUsed = [];
    all.forEach(function (g) { if (g.cat && catsUsed.indexOf(g.cat) < 0) catsUsed.push(g.cat); });
    if (galFilter !== 'All' && catsUsed.indexOf(galFilter) < 0) galFilter = 'All';
    $('galFilters').innerHTML = ['All'].concat(catsUsed).map(function (c) { return '<button class="fchip" type="button" aria-pressed="' + (c === galFilter) + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
    var list = all.filter(function (g) { return galFilter === 'All' || g.cat === galFilter; });
    $('masonry').innerHTML = list.length ? list.map(function (g, i) {
      return '<button class="shot" type="button" data-i="' + i + '" aria-label="Open photo: ' + esc(g.caption || g.cat || 'photo') + '"><img src="' + W.src(g.img, true) + '" alt="' + esc(g.caption || '') + '" loading="lazy"><span class="cap"><small>' + esc(g.cat || '') + '</small>' + esc(g.caption || '') + '</span></button>';
    }).join('') : '<p>No photos here yet.</p>';
    $('masonry')._list = list.map(function (g) { return { src: W.src(g.img), caption: g.caption }; });
  }

  /* ---------- events + announcements ---------- */
  function events(st) {
    var pub = (st.events || []).filter(function (e) { return e.published; });
    var startToday = new Date(); startToday.setHours(0, 0, 0, 0);
    var evs = pub.filter(function (e) { return e.type === 'event' && new Date(e.date) >= startToday; }).sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    var notes = pub.filter(function (e) { return e.type !== 'event'; }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    $('evList').innerHTML = evs.length ? evs.map(function (e) {
      var d = new Date(e.date);
      return '<article class="evrow"><div class="evdate"><span>' + d.toLocaleDateString('en-US', { month: 'short' }) + '</span><b>' + d.getDate() + '</b><span>' + d.toLocaleDateString('en-US', { weekday: 'short' }) + '</span></div><div><h3>' + esc(e.title) + '</h3>' +
        ((e.time || e.place) ? '<div class="evrow__meta">' + esc([e.time, e.place].filter(Boolean).join(', ')) + '</div>' : '') +
        (e.body ? '<p>' + esc(e.body) + '</p>' : '') +
        '<div class="evrow__tags"><span class="pill pill--solid">Event</span>' + (e.sample ? '<span class="sample">Sample date</span>' : '') + '</div></div></article>';
    }).join('') : '<p style="padding:20px 0;font-weight:700">Nothing on the calendar this week. Follow along on Instagram for the next one.</p>';
    $('noteList').innerHTML = notes.length ? notes.map(function (e) {
      return '<article class="memo' + (e.img ? ' memo--pic' : '') + '">' + (e.img ? '<img src="' + W.src(e.img, true) + '" alt="" loading="lazy">' : '') + '<div><time datetime="' + esc(e.date) + '">' + W.fmtDate(e.date, { month: 'long', day: 'numeric' }) + '</time><h3>' + esc(e.title) + '</h3>' + (e.body ? '<p style="margin-top:6px">' + esc(e.body) + '</p>' : '') + (e.sample ? '<p class="sample" style="margin-top:8px">Sample announcement</p>' : '') + '</div></article>';
    }).join('') : '<p style="font-weight:700">No announcements right now.</p>';
  }

  /* ---------- contact form ---------- */
  function contact(st) {
    var card = $('ctCard');
    if (sent) {
      card.innerHTML = '<div class="ct__done" role="status"><span class="pill pill--turf" style="justify-self:start">Message received</span><h3>Got it, ' + esc(sent.name.split(' ')[0]) + '.</h3><p>Thanks for tapping in. We will get back to you at <b>' + esc(sent.email) + '</b>' + (sent.item ? ' about the <b>' + esc(sent.item) + '</b>' : '') + '.</p>' +
        '<div class="ct__demo"><b>Demo note:</b> no email was sent. On the live site this message goes straight to the owner\'s inbox. Here it was saved to the demo dashboard, where you can see it under Inquiries.</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn btn--sm btn--red" href="admin/#/inquiries">See it in the dashboard</a><button class="btn btn--sm btn--paper" type="button" id="ctAgain">Send another</button></div></div>';
      $('ctAgain').addEventListener('click', function () { sent = null; contact(W.get(C)); });
      return;
    }
    var f = pendingItem ? (st.featured || []).filter(function (x) { return x.id === pendingItem; })[0] : null;
    var types = W.INQUIRY_TYPES;
    card.innerHTML = '<form class="ct__form" id="ctForm" novalidate>' +
      (f ? '<div class="ct__itembar full"><img src="' + W.src(f.img, true) + '" alt=""><b>Asking about: ' + esc(f.name) + (f.size ? ' (size ' + esc(f.size) + ')' : '') + '</b><button type="button" id="ctClear" aria-label="Remove this item from the message">X</button></div>' : '') +
      '<div class="field"><label for="cName">Name</label><input id="cName" name="name" autocomplete="name" required></div>' +
      '<div class="field"><label for="cEmail">Email</label><input id="cEmail" name="email" type="email" autocomplete="email" inputmode="email" required></div>' +
      '<div class="field"><label for="cPhone">Phone number</label><input id="cPhone" name="phone" type="tel" autocomplete="tel" inputmode="tel"><span class="hint">Optional</span></div>' +
      '<div class="field"><label for="cType">What is this about?</label><select id="cType" name="type">' + types.map(function (t) { return '<option' + ((f && t === 'Merchandise availability') ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field full"><label for="cItem">Item of interest</label><input id="cItem" name="item" value="' + esc(f ? f.name : '') + '" placeholder="Jacket, tee, pair of sneakers"><span class="hint">Optional. Filled in for you when you tap Inquire on a piece.</span></div>' +
      '<div class="field full"><label for="cMsg">Message</label><textarea id="cMsg" name="message" required>' + (f ? esc('Is the ' + f.name + ' still available?') : '') + '</textarea></div>' +
      '<div class="full" style="display:grid;gap:10px"><button class="btn btn--red btn--block" type="submit">Send message</button><p class="ct__fine">Demo form: nothing is emailed from this concept.</p></div></form>';
    if (f) $('ctClear').addEventListener('click', function () { pendingItem = null; contact(W.get(C)); });
    $('ctForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target, ok = true, first = null;
      [].forEach.call(form.querySelectorAll('.field'), function (fl) { fl.classList.remove('bad'); var er = fl.querySelector('.err'); if (er) er.remove(); });
      function bad(el, msg) { ok = false; var fl = el.closest('.field'); fl.classList.add('bad'); var s = document.createElement('span'); s.className = 'err'; s.textContent = msg; fl.appendChild(s); if (!first) first = el; }
      var name = form.name.value.trim(), email = form.email.value.trim(), msg = form.message.value.trim();
      if (!name) bad(form.name, 'Add your name so we know who to reply to.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad(form.email, 'Enter an email address like name@example.com.');
      if (!msg) bad(form.message, 'Write a short message.');
      if (!ok) { first.focus(); return; }
      var rec = { id: W.uid(), at: new Date().toISOString(), name: name, email: email, phone: form.phone.value.trim(), type: form.type.value, item: form.item.value.trim(), message: msg, status: 'new', fromSite: true };
      sent = rec; pendingItem = null;
      W.set(C, function (s) { s.inquiries.unshift(rec); });
      $('contact').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- visit ---------- */
  function visit(st) {
    var b = st.business, names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], today = names[new Date().getDay()];
    var cut = new Date(); cut.setHours(0, 0, 0, 0);
    var holi = (b.holiday || []).filter(function (h) { return new Date(h.date + 'T23:59:59') >= cut; }).sort(function (x, y) { return x.date < y.date ? -1 : 1; }).slice(0, 5);
    var ig = b.social.instagram;
    $('vsInfo').innerHTML =
      '<h2 class="slab sec-title" style="font-size:clamp(2.8rem,7.4vw,6.4rem)">Pull up</h2>' +
      '<p class="vs__addr">' + esc(b.address1) + '<br>' + esc([b.city, b.state].filter(Boolean).join(', ') + (b.zip ? ' ' + b.zip : '')) + '</p>' +
      (b.sampleInfo ? '<p class="vs__note"><b>Sample address and hours.</b> The shop enters the real ones in its dashboard, and this section, the map and the footer change with them.</p>' : '') +
      '<div class="vs__btns"><a class="btn btn--red" href="' + W.mapLink(b) + '" target="_blank" rel="noopener">Get directions</a><a class="btn btn--paper" href="#contact">Send a message</a></div>' +
      '<h3 class="vs__h">Hours</h3><table class="hours"><tbody>' + (b.hours || []).map(function (h) { return '<tr' + (h.d === today ? ' class="today"' : '') + '><td>' + esc(h.d) + '</td><td>' + esc(W.hoursLine(h)) + '</td></tr>'; }).join('') + '</tbody></table>' +
      (holi.length ? '<h3 class="vs__h">Holiday hours</h3><ul class="holi">' + holi.map(function (h) { return '<li><span>' + esc(h.label) + ', ' + W.fmtDate(h.date + 'T12:00:00') + '</span><b>' + esc(h.hours) + '</b></li>'; }).join('') + '</ul>' : '') +
      ((b.phone || b.email || ig) ? '<h3 class="vs__h">Contact</h3><div class="vs__contact">' +
        (b.phone ? '<a class="ulink" style="justify-self:start" href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '">' + esc(b.phone) + '</a>' : '') +
        (b.email ? '<a class="ulink" style="justify-self:start" href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a>' : '') +
        (ig ? '<a class="ulink" style="justify-self:start" href="' + esc(ig) + '" target="_blank" rel="noopener">' + esc(igHandle(ig)) + ' on Instagram</a>' : '') + '</div>' : '');
    var map = $('vsMap'), url = W.mapEmbed(b);
    if (map.dataset.url !== url) { map.dataset.url = url; map.innerHTML = '<iframe title="Map to The Wood" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + url + '"></iframe>'; }
    $('ftAddr').textContent = b.sampleInfo ? [b.city, b.state].filter(Boolean).join(', ') : W.addressLine(b);
  }

  /* ---------- social ---------- */
  function social(st) {
    var b = st.business, ig = b.social.instagram || 'https://www.instagram.com/thewood_al/';
    $('soHandle').href = ig; $('soBtn').href = ig; $('soHandle').textContent = igHandle(ig); $('mnavIg').href = ig; $('mnavIg').textContent = igHandle(ig) + ' on Instagram';
    $('soGrid').innerHTML = (st.socialGallery || []).map(function (s) { return '<a class="so__tile" href="' + esc(ig) + '" target="_blank" rel="noopener" aria-label="' + esc(s.caption || 'Photo') + ', opens Instagram"><img src="' + W.src(s.img, true) + '" alt="" loading="lazy"><span>' + esc(s.caption || '') + '</span></a>'; }).join('');
    var others = [['YouTube', b.social.youtube], ['TikTok', b.social.tiktok], ['Facebook', b.social.facebook]].filter(function (x) { return x[1]; });
    $('soLinks').innerHTML = others.map(function (x) { return '<a class="ulink" href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + x[0] + '</a>'; }).join('');
  }

  function render() {
    var st = W.get(C);
    hero(st); about(st); cats(st); finds(st); gallery(st); events(st); contact(st); visit(st); social(st);
    S.reveal(document);
  }

  /* ---------- interactions ---------- */
  document.addEventListener('click', function (e) {
    var inq = e.target.closest('[data-inq]');
    if (inq) { pendingItem = inq.dataset.inq; sent = null; contact(W.get(C)); $('contact').scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(function () { var n = $('cName'); if (n && !matchMedia('(pointer:coarse)').matches) n.focus({ preventScroll: true }); }, 600); return; }
    var chip = e.target.closest('.fchip');
    if (chip) { galFilter = chip.dataset.cat; gallery(W.get(C)); return; }
    var shot = e.target.closest('.shot');
    if (shot) { S.lightbox($('masonry')._list, +shot.dataset.i); return; }
  });
  $('rackPrev').addEventListener('click', function () { $('rail').scrollBy({ left: -$('rail').clientWidth * 0.8, behavior: 'smooth' }); });
  $('rackNext').addEventListener('click', function () { $('rail').scrollBy({ left: $('rail').clientWidth * 0.8, behavior: 'smooth' }); });

  var mnav = $('mnav'), mbtn = $('menuBtn');
  function menu(open) { mnav.classList.toggle('open', open); mbtn.setAttribute('aria-expanded', open); document.documentElement.style.overflow = open ? 'hidden' : ''; if (open) $('menuX').focus(); else mbtn.focus(); }
  mbtn.addEventListener('click', function () { menu(true); });
  $('menuX').addEventListener('click', function () { menu(false); });
  mnav.addEventListener('click', function (e) { if (e.target.closest('a')) { mnav.classList.remove('open'); mbtn.setAttribute('aria-expanded', false); document.documentElement.style.overflow = ''; } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mnav.classList.contains('open')) menu(false); });

  W.on(C, render);
  render();
  S.dock({ label: 'Essential concept', links: [{ href: 'admin/', text: 'Owner dashboard', short: 'Dashboard' }, { href: '../commerce/', text: 'Commerce concept', short: 'Commerce' }, { href: '../', text: 'Proposal' }] });
})();
