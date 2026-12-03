/* RSR concept — public pages */
(function () {
  var R = window.RSR, S = R.get(), E = R.esc;
  var BASE = document.documentElement.getAttribute('data-base') || '';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function param(k) { return new URLSearchParams(location.search).get(k); }

  /* ---- header + menu ---- */
  var header = $('[data-header]');
  function onScroll() { if (header) header.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var overlay = $('[data-overlay]'), lastFocus = null;
  function openMenu() {
    lastFocus = document.activeElement;
    overlay.classList.add('is-open'); overlay.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
    $('[data-menu-close]', overlay).focus();
  }
  function closeMenu() {
    overlay.classList.remove('is-open'); overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  if (overlay) {
    $('[data-menu-open]').addEventListener('click', openMenu);
    $('[data-menu-close]', overlay).addEventListener('click', closeMenu);
    overlay.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
      if (e.key === 'Tab') {
        var f = $$('a,button', overlay), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---- text the admin demo can edit ---- */
  $$('[data-site]').forEach(function (el) {
    var v = S.site[el.getAttribute('data-site')];
    if (v != null && v !== '') el.textContent = v;
  });
  var ann = $('[data-announce]');
  if (ann && S.site.announcement) { ann.textContent = S.site.announcement; ann.hidden = false; }

  /* ---- hero slides ---- */
  var hero = $('[data-hero]');
  if (hero) {
    var slides = $$('.hero__slide', hero), ticks = $$('.hero__ticks button', hero), cur = 0, timer = null, paused = reduce;
    var pauseBtn = $('[data-hero-pause]', hero);
    function show(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === cur); });
      ticks.forEach(function (t, k) { t.setAttribute('aria-current', k === cur ? 'true' : 'false'); });
    }
    function start() { stop(); if (!paused) timer = setInterval(function () { show(cur + 1); }, 6500); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    function label() { pauseBtn.textContent = paused ? 'Play slides' : 'Pause slides'; }
    ticks.forEach(function (t, k) { t.addEventListener('click', function () { show(k); start(); }); });
    pauseBtn.addEventListener('click', function () { paused = !paused; label(); start(); });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    label(); show(0); start();
  }

  /* ---- parallax (photos drift a little slower than the page) ---- */
  var px = $$('[data-parallax]');
  if (px.length && !reduce) {
    var tick = false;
    function par() {
      tick = false;
      var vh = window.innerHeight;
      px.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = 'translate3d(0,' + (p * -1 * (parseFloat(el.getAttribute('data-parallax')) || 40)).toFixed(1) + 'px,0)';
      });
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(par); } }, { passive: true });
    par();
  }

  /* ---- reveal + counters ---- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var comma = el.hasAttribute('data-comma');
    function fmt(n) { var s = n.toFixed(dec); return comma ? Number(s).toLocaleString('en-US') : s; }
    if (reduce) { el.textContent = fmt(to); return; }
    var from = parseFloat(el.getAttribute('data-from') || 0), t0 = null, dur = 1700;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        if (en.target.hasAttribute('data-count')) countUp(en.target); else en.target.classList.add('is-in');
      });
    }, { threshold: 0.25 });
    $$('[data-reveal],[data-count]').forEach(function (el) { io.observe(el); });
  } else {
    $$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---- athletes ---- */
  function athCard(a) {
    return '<a class="ath" href="' + BASE + 'athletes/profile/?a=' + encodeURIComponent(a.id) + '">' +
      '<img src="' + E(R.img(a.img, BASE, true)) + '" alt="" loading="lazy" style="object-position:' + E(a.pos || '50% 50%') + '">' +
      '<span class="ath__in"><span class="tag tag--line">Sample profile</span>' +
      '<span><span class="ath__name">' + E(a.name) + '</span><span class="ath__meta">' + E(a.position) + ' / ' + E(a.level) + '</span></span></span></a>';
  }
  $$('[data-roster]').forEach(function (box) {
    var limit = parseInt(box.getAttribute('data-limit') || '0', 10), filter = param('sport') || 'all';
    var chips = $$('[data-filter]', box.closest('section') || document);
    function draw() {
      var list = S.athletes.filter(function (a) { return a.published && (filter === 'all' || a.sport === filter); });
      if (limit) list = list.slice(0, limit);
      box.classList.toggle('is-filtered', filter !== 'all');
      box.innerHTML = list.length ? list.map(athCard).join('') :
        '<p class="empty">No published profiles in this category yet. Profiles are added and published from the admin demo.</p>';
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-filter') === filter ? 'true' : 'false'); });
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { filter = c.getAttribute('data-filter'); draw(); }); });
    draw();
  });

  /* ---- athlete profile ---- */
  var prof = $('[data-profile]');
  if (prof) {
    var a = S.athletes.filter(function (x) { return x.id === param('a') && x.published; })[0];
    if (!a) {
      prof.innerHTML = '<div class="wrap" style="padding-top:calc(var(--head-h) + 90px);padding-bottom:120px"><h1 class="h2">Profile not available</h1><p class="lede" style="margin-top:20px">This profile is hidden or does not exist. Profiles are published from the admin demo.</p><p style="margin-top:28px"><a class="btn" href="' + BASE + 'athletes/">See all profiles</a></p></div>';
    } else {
      document.title = a.name + ' | Rosenhaus Sports Representation (concept)';
      prof.innerHTML =
        '<section class="prof"><div class="prof__img"><img src="' + E(R.img(a.img, BASE)) + '" alt="Demonstration photograph for the ' + E(a.name) + ' sample profile" style="object-position:' + E(a.pos || '50% 50%') + '"></div>' +
        '<div class="prof__body"><p class="crumbs"><a href="' + BASE + 'athletes/">Athletes</a> / ' + E(R.sports[a.sport] || '') + '</p>' +
        '<span class="tag" style="margin-bottom:18px">Sample profile, not a real RSR client</span>' +
        '<h1 class="h1">' + E(a.name) + '</h1>' +
        '<dl class="facts"><div><dt>Position</dt><dd>' + E(a.position) + '</dd></div><div><dt>Level</dt><dd>' + E(a.level) + '</dd></div><div><dt>Division</dt><dd>' + E(R.sports[a.sport] || '') + '</dd></div></dl>' +
        '<p class="lede" style="margin-top:26px">' + E(a.bio) + '</p>' +
        '<p style="margin-top:30px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="' + BASE + 'contact/?type=brand&athlete=' + encodeURIComponent(a.name) + '">Send a marketing inquiry</a>' +
        '<a class="btn btn--line" href="' + BASE + 'contact/?type=media&athlete=' + encodeURIComponent(a.name) + '">Media request</a></p></div></section>' +
        '<section class="sec sec--tight"><div class="wrap split"><div><h2 class="h2">Career</h2><p class="note" style="margin-top:14px">Layout example. Entries are written by RSR in the admin.</p></div>' +
        '<ol class="timeline">' + (a.career || []).map(function (c) { return '<li><b>' + E(c[0]) + '</b><p>' + E(c[1]) + '</p></li>'; }).join('') + '</ol></div></section>' +
        ((a.clips || []).length ? '<section class="sec sec--tight on-coal"><div class="wrap"><div class="sec__head"><h2 class="h2">Highlights</h2><p class="note">Preview tiles. Footage is added once RSR supplies it.</p></div>' +
        '<div class="vids">' + a.clips.map(function (c, i) { return '<button class="vid" type="button" data-clip="' + E(c) + '"><img src="' + E(R.img(['blur', 'field-night', 'cleats'][i % 3], BASE, true)) + '" alt=""><i></i><span>' + E(c) + '</span></button>'; }).join('') + '</div></div></section>' : '') +
        ((a.social || []).length ? '<section class="sec sec--tight"><div class="wrap"><h2 class="h3">Follow</h2><p class="note" style="margin:12px 0 18px">Accounts are linked here when RSR adds a client’s handles. None are linked in this demonstration.</p><p class="chips">' + a.social.map(function (s) { return '<span class="tag tag--line" style="padding:10px 14px;font-size:14px">' + E(s) + '</span>'; }).join('') + '</p></div></section>' : '');
      prof.addEventListener('click', function (e) {
        var b = e.target.closest('[data-clip]'); if (!b) return;
        var m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Video preview');
        m.innerHTML = '<div class="modal__box"><div class="modal__screen"><div><p class="h3">' + E(b.getAttribute('data-clip')) + '</p><p style="margin-top:14px">Video preview. No footage is loaded in this demonstration.</p></div></div><div class="modal__bar"><span class="note">The player supports uploaded video, YouTube and network clips.</span><button class="btn" type="button">Close</button></div></div>';
        document.body.appendChild(m);
        var close = function () { m.remove(); b.focus(); };
        $('button', m).focus();
        $('button', m).addEventListener('click', close);
        m.addEventListener('click', function (ev) { if (ev.target === m) close(); });
        m.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); if (ev.key === 'Tab') ev.preventDefault(); });
      });
    }
  }

  /* ---- newsroom ---- */
  function pubNews() { return S.news.filter(function (n) { return n.published; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; }); }
  function meta(n) { return '<p class="story__meta"><span class="tag">' + E(n.kind) + '</span><span>' + E(R.fmtDate(n.date)) + '</span><span>Demonstration</span></p>'; }
  function href(n) { return BASE + 'newsroom/story/?n=' + encodeURIComponent(n.id); }
  var nh = $('[data-news="home"]');
  if (nh) {
    var l = pubNews();
    nh.innerHTML = !l.length ? '<p class="lede">No published stories. Stories are written and published from the admin demo.</p>' :
      '<a class="story story--lead" href="' + href(l[0]) + '"><div class="story__img"><img src="' + E(R.img(l[0].img, BASE)) + '" alt="" loading="lazy"></div>' + meta(l[0]) + '<h3>' + E(l[0].title) + '</h3><p>' + E(l[0].summary) + '</p></a>' +
      '<div>' + l.slice(1, 5).map(function (n) { return '<a class="story story--row" href="' + href(n) + '">' + meta(n) + '<h3>' + E(n.title) + '</h3></a>'; }).join('') + '</div>';
  }
  var np = $('[data-news="page"]');
  if (np) {
    var kind = 'All', chips2 = $('[data-news-chips]');
    var kinds = ['All', 'Signing', 'Contract', 'Interview', 'Agency', 'Video'];
    function drawNews() {
      chips2.innerHTML = kinds.map(function (k) { return '<button class="chip" type="button" aria-pressed="' + (k === kind) + '" data-kind="' + k + '">' + (k === 'All' ? 'All stories' : k) + '</button>'; }).join('');
      var l = pubNews().filter(function (n) { return kind === 'All' || n.kind === kind; });
      np.innerHTML = l.length ? l.map(function (n) { return '<a class="story" href="' + href(n) + '"><div class="story__img" style="aspect-ratio:16/10;overflow:hidden;margin-bottom:14px"><img src="' + E(R.img(n.img, BASE, true)) + '" alt="" loading="lazy"></div>' + meta(n) + '<h3>' + E(n.title) + '</h3><p>' + E(n.summary) + '</p></a>'; }).join('') :
        '<p class="lede">No published stories of this kind yet.</p>';
    }
    chips2.addEventListener('click', function (e) { var b = e.target.closest('[data-kind]'); if (b) { kind = b.getAttribute('data-kind'); drawNews(); $('[data-kind="' + kind + '"]', chips2).focus(); } });
    drawNews();
  }
  var st = $('[data-story]');
  if (st) {
    var n = S.news.filter(function (x) { return x.id === param('n') && x.published; })[0];
    if (!n) st.innerHTML = '<h1 class="h2">Story not available</h1><p class="lede" style="margin-top:20px">This story is unpublished or does not exist.</p><p style="margin-top:28px"><a class="btn" href="' + BASE + 'newsroom/">Back to the newsroom</a></p>';
    else {
      document.title = n.title + ' | RSR Newsroom (concept)';
      st.innerHTML = '<p class="crumbs" style="color:#555"><a href="' + BASE + 'newsroom/" style="border-color:rgba(0,0,0,.4)">Newsroom</a></p>' + meta(n) +
        '<h1 class="h2" style="max-width:18ch">' + E(n.title) + '</h1>' +
        '<div class="story__img" style="aspect-ratio:16/8;overflow:hidden;margin:34px 0 10px;background:#161616"><img src="' + E(R.img(n.img, BASE)) + '" alt=""></div>' +
        '<div class="article">' + E(n.body).split(/\n\n+/).map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>' +
        '<p style="margin-top:40px"><a class="btn btn--line" href="' + BASE + 'newsroom/">All stories</a></p>';
    }
  }

  /* ---- contact ---- */
  var cf = $('[data-contact]');
  if (cf) {
    var TYPES = {
      athlete: { tab: 'Athletes', title: 'Talk to RSR about representation', org: 'Sport, position and school or team', msg: 'Tell us where you are in your career', extra: [['Sport', ['Football', 'Baseball', 'Other']], ['Stage', ['College', 'Draft eligible', 'Professional', 'Coach or executive']]] },
      brand: { tab: 'Brands', title: 'Work with an RSR client', org: 'Company', msg: 'What do you have in mind?', extra: [['Type of partnership', ['Sponsorship', 'Endorsement', 'NIL campaign', 'Appearance', 'Not sure yet']], ['Budget range', ['Under $10,000', '$10,000 to $50,000', '$50,000 to $250,000', 'Over $250,000', 'Prefer to discuss']]], athlete: true },
      media: { tab: 'Media', title: 'Interview and press requests', org: 'Outlet or program', msg: 'What is the request, and what is your deadline?', extra: [['Request', ['Interview', 'Statement', 'Credential or access', 'Other']]], athlete: true },
      general: { tab: 'General business', title: 'Everything else', org: 'Company (optional)', msg: 'How can RSR help?', extra: [] }
    };
    var type = TYPES[param('type')] ? param('type') : 'athlete';
    var tabs = $('[data-tabs]', cf), body = $('[data-form]', cf);
    function sel(label, opts) { return '<div class="field"><label for="f-' + label.replace(/\W+/g, '') + '">' + label + '</label><select id="f-' + label.replace(/\W+/g, '') + '" name="' + label + '">' + opts.map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select></div>'; }
    function drawForm() {
      var t = TYPES[type], who = param('athlete') || '';
      tabs.innerHTML = Object.keys(TYPES).map(function (k) { return '<button class="chip" type="button" data-type="' + k + '" aria-pressed="' + (k === type) + '">' + TYPES[k].tab + '</button>'; }).join('');
      body.innerHTML = '<h2 class="h3" style="margin-bottom:26px">' + t.title + '</h2>' +
        '<form class="form" novalidate>' +
        '<div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required></div>' +
        '<div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" required></div>' +
        '<div class="field"><label for="f-phone">Phone (optional)</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>' +
        '<div class="field"><label for="f-org">' + t.org + '</label><input id="f-org" name="org"></div>' +
        t.extra.map(function (x) { return sel(x[0], x[1]); }).join('') +
        (t.athlete ? '<div class="field' + (t.extra.length % 2 ? '' : ' field--full') + '"><label for="f-ath">Client you are asking about (optional)</label><input id="f-ath" name="athlete" value="' + E(who) + '"></div>' : '') +
        '<div class="field field--full"><label for="f-msg">' + t.msg + '</label><textarea id="f-msg" name="message" required></textarea></div>' +
        '<div class="form__foot"><button class="btn" type="submit">Send inquiry</button><p class="note" style="max-width:52ch">Demonstration form. Your inquiry is saved to the demo dashboard in this browser. Nothing is emailed to Rosenhaus Sports.</p></div></form>';
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-type]'); if (b) { type = b.getAttribute('data-type'); drawForm(); $('[data-type="' + type + '"]', tabs).focus(); } });
    body.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, ok = true, first = null;
      $$('.err', f).forEach(function (x) { x.remove(); });
      $$('[required]', f).forEach(function (i) {
        var bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value.trim()));
        i.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) { ok = false; first = first || i; var s = document.createElement('span'); s.className = 'err'; s.textContent = i.type === 'email' ? 'Enter an email address, for example name@company.com.' : 'This field is needed to send the inquiry.'; i.parentNode.appendChild(s); }
      });
      if (!ok) { first.focus(); return; }
      var d = {}; new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
      var extras = TYPES[type].extra.map(function (x) { return x[0] + ': ' + d[x[0]]; }).join('. ');
      var rec = { id: R.uid('q'), at: new Date().toISOString(), type: type, name: d.name, org: d.org || '', email: d.email, phone: d.phone || '', athlete: d.athlete || '', message: (extras ? extras + '. ' : '') + d.message, status: 'New', demo: false };
      S.inquiries.unshift(rec);
      var saved = R.save();
      body.innerHTML = '<div class="done" tabindex="-1"><h3 class="h3">' + (saved ? 'Inquiry saved to the demo dashboard' : 'Inquiry could not be saved') + '</h3>' +
        '<p>' + (saved ? 'This is a demonstration, so no message was delivered to Rosenhaus Sports. In a live build this form would send to the right desk at RSR and confirm by email.' : 'This browser is blocking local storage, so the demo dashboard cannot keep it. Nothing was sent.') + '</p>' +
        '<dl><div><dt>Desk</dt><dd>' + TYPES[type].tab + '</dd></div><div><dt>From</dt><dd>' + E(rec.name) + ', ' + E(rec.email) + '</dd></div>' + (rec.athlete ? '<div><dt>Regarding</dt><dd>' + E(rec.athlete) + '</dd></div>' : '') + '<div><dt>Message</dt><dd>' + E(rec.message) + '</dd></div></dl>' +
        '<p class="done__act"><a class="btn" href="' + BASE + 'admin/#inquiries">See it in the admin demo</a><button class="btn btn--line" type="button" data-again>Send another</button></p></div>';
      $('.done', body).focus();
    });
    body.addEventListener('click', function (e) { if (e.target.closest('[data-again]')) drawForm(); });
    drawForm();
  }
})();
