/* Affinity Therapy concept: public pages. Reads everything from window.AT (store.js). */
(function () {
  'use strict';
  var AT = window.AT, esc = AT.esc;
  var page = document.body.dataset.page;
  var params = new URLSearchParams(location.search);
  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  /* ---------- small pieces ---------- */
  var ICONS = {
    phone: '<path d="M6.5 3.5h3l1.6 4-2 1.4a11 11 0 0 0 6 6l1.4-2 4 1.6v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z"/>',
    pin: '<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    out: '<path d="M14 5h5v5M19 5l-8 8M11 7H6.5A1.5 1.5 0 0 0 5 8.5v9A1.5 1.5 0 0 0 6.5 19h9a1.5 1.5 0 0 0 1.5-1.5V13"/>'
  };
  function icon(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[n] + '</svg>'; }
  function ext(url, label, cls) {
    var u = AT.safeUrl(url); if (!u) return esc(label);
    return '<a class="' + (cls || 'ext') + '" href="' + esc(u) + '" rel="noopener noreferrer">' + esc(label) + '<span class="sr"> (external site)</span>' + icon('out') + '</a>';
  }
  function photo(ref, o) {
    o = o || {};
    var lib = AT.LIB[ref], src = AT.img(ref), d = AT.imgDims(ref);
    var attrs = ' alt="' + esc(o.alt != null ? o.alt : AT.imgAlt(ref)) + '"' + (d ? ' width="' + d.w + '" height="' + d.h + '"' : '') +
      (o.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"');
    if (lib) attrs += ' srcset="' + AT.img(ref, 'small') + ' ' + (lib.portrait ? 450 : 800) + 'w, ' + src + ' ' + (lib.portrait ? 900 : 1600) + 'w" sizes="' + (o.sizes || '(min-width: 900px) 45vw, 92vw') + '"';
    return '<img src="' + esc(src) + '"' + attrs + '>';
  }
  function cta(label, cls) { return '<a class="btn ' + (cls || 'btn-primary') + '" href="consultation.html">' + esc(label || 'Request a consultation') + '</a>'; }
  function review() { return '<p class="review-note">Draft wording, pending Tricia’s approval.</p>'; }
  var DUNE = '<svg class="dune-line" viewBox="0 0 1200 44" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 32C140 12 290 38 470 24S790 6 960 22s190 12 240-4"/></svg>';

  /* ---------- sea oats, drawn in line: the dune grass of the Emerald Coast ---------- */
  function seaOats(seed, w, h, stems) {
    var s = seed >>> 0;
    function r() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    function f(n) { return Math.round(n * 10) / 10; }
    var k = h / 440, out = [], delay = 0;
    function add(d, cls, len) { out.push('<path class="' + cls + '" pathLength="1" style="--d:' + delay.toFixed(2) + 's;--t:' + (len || 1).toFixed(2) + 's" d="' + d + '"/>'); }
    for (var i = 0; i < stems; i++) {
      var x0 = w * (0.16 + 0.62 * (stems === 1 ? 0.5 : i / (stems - 1))) + (r() - 0.5) * w * 0.06;
      var lean = (0.1 + r() * 0.26) * w * (i % 3 === 2 ? 0.5 : 1);
      var top = h * (0.05 + r() * 0.22), x1 = x0 + lean, cx = x0 + lean * 0.12, cy = h * 0.42;
      delay = i * 0.22;
      add('M' + f(x0) + ' ' + h + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(x1) + ' ' + f(top), 'st', 1.5);
      // the nodding tip
      var tx = x1 + w * 0.085, ty = top + h * 0.075, tcx = x1 + w * 0.045, tcy = top - h * 0.022;
      delay += 0.9;
      add('M' + f(x1) + ' ' + f(top) + 'Q' + f(tcx) + ' ' + f(tcy) + ' ' + f(tx) + ' ' + f(ty), 'st', 0.5);
      // spikelets hang from the upper stem and the tip
      var n = 9 + Math.floor(r() * 4);
      for (var j = 0; j < n; j++) {
        var px, py, t;
        if (j < n - 4) { t = 0.66 + 0.34 * (j / (n - 4)); px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1; py = (1 - t) * (1 - t) * h + 2 * (1 - t) * t * cy + t * t * top; }
        else { t = (j - (n - 4) + 1) / 4; px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * tcx + t * t * tx; py = (1 - t) * (1 - t) * top + 2 * (1 - t) * t * tcy + t * t * ty; }
        var side = j % 2 ? 1 : -1, L = (21 + r() * 9) * k, ped = (8 + r() * 10) * k;
        var ax = px + side * ped * 0.75 + 3 * k, ay = py + ped * 0.8;
        var ang = Math.PI / 2 - side * (0.22 + r() * 0.3) - 0.12;
        var bx = ax + Math.cos(ang) * L, by = ay + Math.sin(ang) * L;
        var mx = (ax + bx) / 2, my = (ay + by) / 2, nx = -Math.sin(ang) * L * 0.3, ny = Math.cos(ang) * L * 0.3;
        delay += 0.07;
        add('M' + f(px) + ' ' + f(py) + 'Q' + f(px + side * ped * 0.7) + ' ' + f(py + ped * 0.1) + ' ' + f(ax) + ' ' + f(ay), 'st thin', 0.25);
        add('M' + f(ax) + ' ' + f(ay) + 'Q' + f(mx + nx) + ' ' + f(my + ny) + ' ' + f(bx) + ' ' + f(by) + 'Q' + f(mx - nx) + ' ' + f(my - ny) + ' ' + f(ax) + ' ' + f(ay) + 'M' + f(ax) + ' ' + f(ay) + 'L' + f(ax + (bx - ax) * 0.7) + ' ' + f(ay + (by - ay) * 0.7), 'sp', 0.45);
      }
      // blades at the base
      for (var b = 0; b < 3; b++) {
        var sd = b % 2 ? 1 : -1, bw = w * (0.1 + r() * 0.14) * sd, bh = h * (0.5 + r() * 0.24);
        delay = i * 0.22 + 0.3 + b * 0.15;
        add('M' + f(x0 + sd * 2) + ' ' + h + 'Q' + f(x0 + bw * 0.25) + ' ' + f(h * 0.72) + ' ' + f(x0 + bw) + ' ' + f(bh), 'bl', 0.9);
      }
    }
    return '<svg class="oats" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false">' + out.join('') + '</svg>';
  }

  /* ---------- header, announcements, footer ---------- */
  function header() {
    var s = AT.get(), b = s.business;
    var cur = { home: '', about: 'about', services: 'services', service: 'services', approach: 'approach', expect: 'expect', faq: 'faq', resources: 'resources', resource: 'resources', contact: 'contact' }[page];
    var links = s.nav.filter(function (n) { return n.show; }).map(function (n) {
      return '<li><a href="' + esc(n.href) + '"' + (n.id === cur ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a></li>';
    }).join('');
    var ann = AT.liveAnnouncements().map(function (a) {
      return '<div class="announce" role="status"><div class="wrap"><strong>' + esc(a.title) + '</strong> <span>' + esc(AT.fill(a.body)) + '</span></div></div>';
    }).join('');
    return '<header class="site-head"><div class="wrap wide head-row">' +
      '<a class="brand" href="index.html"><svg class="brand-mark" viewBox="0 0 40 48" aria-hidden="true" focusable="false"><path d="M18 46C18 32 19 20 25 8M22 24c6-1 9 3 10 7M21 31c-6-2-10 0-12 5M24 17c4-3 8-2 10 1M23 12c-4-3-8-2-10 1"/></svg>' +
      '<span class="brand-text"><span class="brand-name">' + esc(b.name) + '</span><span class="brand-sub">' + esc(b.practitioner) + ', ' + esc(b.credential) + '</span></span></a>' +
      '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span class="menu-bars" aria-hidden="true"></span><span class="menu-label">Menu</span></button>' +
      '<nav id="site-nav" class="site-nav" aria-label="Main"><ul>' + links + '</ul>' +
      (page === 'consultation' ? '' : '<a class="btn btn-primary btn-sm nav-cta" href="consultation.html">Request a consultation</a>') +
      '</nav></div></header>' + ann;
  }
  function crisis(cls) {
    return '<aside class="crisis ' + (cls || '') + '" aria-label="Emergency information"><p><strong>This website is not monitored for emergencies.</strong> ' +
      'If you are thinking about harming yourself, call or text <a href="tel:988">988</a> to reach the Suicide and Crisis Lifeline, any time. ' +
      'If you or someone else is in immediate danger, call <a href="tel:911">911</a>.</p></aside>';
  }
  function footer() {
    var s = AT.get(), b = s.business;
    var nav = s.nav.map(function (n) { return '<li><a href="' + esc(n.href) + '">' + esc(n.label) + '</a></li>'; }).join('');
    var social = [['Instagram', b.instagram], ['Facebook', b.facebook]].filter(function (x) { return AT.safeUrl(x[1]); })
      .map(function (x) { return '<li>' + ext(x[1], x[0], 'ext plain') + '</li>'; }).join('');
    return '<footer class="site-foot">' + DUNE + '<div class="wrap foot-grid">' +
      '<div class="foot-practice"><p class="foot-name">' + esc(b.name) + '</p><p>' + esc(b.practitioner) + ', ' + esc(b.credential) + '<br>' + esc(b.title) + '</p>' +
      '<p>' + esc(b.address1) + (b.address2 ? '<br>' + esc(b.address2) : '') + '<br>' + esc(b.city) + ', ' + esc(b.state) + ' ' + esc(b.zip) + '</p>' +
      '<p><a href="' + AT.tel(b.phone) + '">' + esc(b.phone) + '</a><br>' + esc(b.hours) + '</p></div>' +
      '<nav class="foot-nav" aria-label="Footer"><ul>' + nav + '<li><a href="consultation.html">Request a consultation</a></li><li><a href="privacy.html">Privacy information</a></li>' + social + '</ul></nav>' +
      '<div class="foot-crisis"><p class="foot-h">In a crisis</p><p>This website is not monitored for emergencies. Call or text <a href="tel:988">988</a> for the Suicide and Crisis Lifeline. In immediate danger, call <a href="tel:911">911</a>.</p></div>' +
      '</div><div class="wrap concept"><p>Independent redesign concept created by <a href="https://williamsdigital.io/" rel="noopener">Williams Digital</a>. This is not the official Affinity Therapy website. ' +
      'The official site is <a href="https://www.triciawalsh.com/" rel="noopener noreferrer">triciawalsh.com</a>.</p>' +
      '<p><a href="admin.html">Practice dashboard (demonstration)</a> <span aria-hidden="true">/</span> <a href="privacy.html#credits">Photo credits</a></p></div></footer>' +
      (page === 'consultation' ? '' : '<div class="dock"><a class="btn btn-quiet" href="' + AT.tel(b.phone) + '">' + icon('phone') + 'Call</a><a class="btn btn-primary" href="consultation.html">Request a consultation</a></div>');
  }
  function closing(title) {
    var s = AT.get(), b = s.business;
    return '<section class="closing"><div class="wrap closing-grid"><div><h2>' + esc(title || 'When you’re ready, reach out.') + '</h2>' +
      '<p class="lede">' + esc(AT.fill(s.home.closing)) + '</p><p class="btn-row">' + cta('Request a consultation', 'btn-light') +
      (b.bookingOn && AT.safeUrl(b.bookingUrl) ? ext(b.bookingUrl, b.bookingLabel || 'Book online', 'btn btn-outline-light') : '') + '</p></div>' +
      '<dl class="closing-facts"><div><dt>' + icon('phone') + 'Call</dt><dd><a href="' + AT.tel(b.phone) + '">' + esc(b.phone) + '</a></dd></div>' +
      '<div><dt>' + icon('pin') + 'Office</dt><dd>' + esc(b.address1) + (b.address2 ? ', ' + esc(b.address2) : '') + '<br>' + esc(b.city) + ', ' + esc(b.state) + ' ' + esc(b.zip) + '</dd></div>' +
      '<div><dt>' + icon('clock') + 'Hours</dt><dd>' + esc(b.hours) + '</dd></div></dl></div></section>';
  }
  function pageHead(h1, lede, extra) {
    return '<section class="page-head"><div class="wrap"><h1>' + esc(h1) + '</h1>' + (lede ? '<p class="lede">' + esc(AT.fill(lede)) + '</p>' : '') + (extra || '') + '</div></section>';
  }
  function faqItems(list) {
    return '<div class="faq-list">' + list.map(function (f) {
      return '<details class="faq"><summary><span>' + esc(AT.fill(f.q)) + '</span></summary><div class="faq-a">' + AT.rich(f.a) + (f.review ? review() : '') + '</div></details>';
    }).join('') + '</div>';
  }
  function sessionsLine(s) {
    var a = s.availability, city = s.business.city;
    if (a.inPerson && a.telehealth) return 'In person in ' + city + ', and online';
    if (a.telehealth) return 'Online sessions';
    return 'In person in ' + city;
  }

  /* ---------- pages ---------- */
  var P = {};

  P.home = function (s) {
    var b = s.business, ab = s.about, svcs = AT.visibleServices(), plans = AT.lines(s.insurance.plans);
    var bio = String(ab.bio).split(/\n{2,}/);
    var faqs = s.faqs.filter(function (f) { return f.visible && f.home; }).slice(0, 5);
    var arts = AT.publishedResources().filter(function (r) { return r.kind === 'article'; }).slice(0, 3);
    return '<section class="hero"><div class="wrap hero-grid"><div class="hero-copy">' +
      '<h1>' + esc(s.home.headline) + '</h1><p class="lede">' + esc(AT.fill(s.home.intro)) + '</p>' +
      '<p class="btn-row">' + cta('Request a consultation', 'btn-primary btn-lg') + '</p><p class="btn-row second"><a class="btn btn-outline" href="about.html">Get to know Tricia</a><a class="btn btn-outline" href="services.html">Explore therapy services</a></p></div>' +
      '<figure class="hero-figure"><div class="hero-frame">' + photo(s.home.heroImage, { eager: true, sizes: '(min-width: 900px) 40vw, 92vw' }) + '</div>' + seaOats(41, 300, 440, 3) + '</figure></div>' +
      '<div class="wrap"><dl class="facts"><div><dt>Licensure</dt><dd>' + esc(b.title) + ', ' + esc(b.licenseState) + ' ' + esc(b.license) + '</dd></div>' +
      '<div><dt>Sessions</dt><dd>' + esc(sessionsLine(s)) + '</dd></div><div><dt>Hours</dt><dd>' + esc(b.hours) + '</dd></div>' +
      '<div><dt>Insurance</dt><dd>' + (plans.length ? '<a href="services.html#insurance">' + plans.length + ' plans listed</a>, and many others' : 'Ask when you call') + '</dd></div></dl></div></section>' +

      '<section class="meet"><div class="wrap meet-grid"><figure class="portrait-frame">' + photo(ab.photo, { sizes: '(min-width: 900px) 30vw, 80vw' }) + '</figure>' +
      '<div class="meet-copy"><h2>Meet Tricia</h2><blockquote class="pull"><p>“' + esc(s.home.quote) + '”</p><footer>' + esc(s.home.quoteBy) + '</footer></blockquote>' +
      (bio[1] ? '<p>' + esc(bio[1]) + '</p>' : '') +
      '<dl class="creds"><div><dt>Education</dt><dd>' + AT.lines(ab.education).map(esc).join('<br>') + '</dd></div>' +
      '<div><dt>Licensure</dt><dd>' + esc(b.title) + ' (' + esc(b.credential) + '), ' + esc(b.licenseState) + ' license ' + esc(b.license) + '</dd></div>' +
      '<div><dt>Training</dt><dd>' + AT.lines(ab.training).slice(0, 4).map(esc).join('<br>') + '</dd></div></dl>' +
      '<p><a class="btn btn-outline" href="about.html">More about Tricia</a></p></div></div></section>' +

      '<section class="help"><div class="wrap"><div class="section-intro"><h2>How ' + esc(b.name) + ' can help</h2>' +
      '<p class="lede">Tricia offers ' + listWords(svcs.map(function (x) { return x.name.toLowerCase(); })) + '. She describes her approach as eclectic, with a foundation in mindfulness.</p></div>' +
      '<ul class="svc-list">' + svcs.map(function (x) {
        return '<li><a href="service.html?s=' + encodeURIComponent(x.slug) + '"><span class="svc-name">' + esc(x.name) + '</span><span class="svc-sum">' + esc(AT.fill(x.summary)) + '</span></a></li>';
      }).join('') + '</ul><p class="btn-row"><a class="btn btn-outline" href="services.html">Explore therapy services</a><a class="text-link" href="approach.html">Read about Tricia’s approach</a></p></div></section>' +

      '<section class="steps-band"><div class="wrap"><div class="section-intro"><h2>A comfortable first step</h2><p class="lede">There is no pressure and no long form. Here is how getting started usually goes.</p></div>' +
      '<ol class="steps"><li><h3>Learn about the practice</h3><p>Read about Tricia, her services and how she works. Take as long as you like.</p></li>' +
      '<li><h3>Request a consultation</h3><p>Send a short request or call ' + esc(b.phone) + '. The form asks for your name, a way to reach you and when you are generally free.</p></li>' +
      '<li><h3>Talk it over</h3><p>Tricia will discuss her availability with you and whether the practice is a good fit for what you are looking for.</p></li>' +
      '<li><h3>Plan the next steps</h3><p>If you both decide to go ahead, you and Tricia will coordinate scheduling and paperwork together.</p></li></ol></div></section>' +

      '<section class="expect-teaser"><div class="wrap expect-grid"><figure class="frame wide">' + photo('destin-path') + '<figcaption>Henderson Beach State Park, Destin</figcaption></figure>' +
      '<div><h2>What to expect</h2><p>Starting therapy raises practical questions before anything else. The What to Expect page covers making contact, scheduling, paperwork and a first appointment. Everyone’s experience of therapy is different, and Tricia will answer anything specific to you.</p>' +
      '<ul class="link-list"><li><a href="what-to-expect.html">What happens after you get in touch</a></li><li><a href="what-to-expect.html#forms">New client forms</a></li><li><a href="services.html#insurance">Insurance and payment</a></li><li><a href="contact.html">Phone and office address</a></li></ul></div></div></section>' +

      (faqs.length ? '<section class="home-faq"><div class="wrap narrow"><h2>Questions people often ask</h2>' + faqItems(faqs) + '<p><a class="btn btn-outline" href="faq.html">See all questions</a></p></div></section>' : '') +

      (arts.length ? '<section class="journal"><div class="wrap"><div class="section-intro"><h2>From Tricia’s writing</h2><p class="lede">Articles Tricia has published on her own site.</p></div><ul class="journal-list">' +
        arts.map(function (r) { return '<li><a href="resource.html?a=' + encodeURIComponent(r.slug) + '"><span class="j-date">' + esc(AT.nice(r.date)) + '</span><span class="j-title">' + esc(r.title) + '</span><span class="j-cat">' + esc(r.category) + '</span></a></li>'; }).join('') +
        '</ul><p><a class="text-link" href="resources.html">Browse all resources</a></p></div></section>' : '') +
      closing();
  };
  function listWords(a) { if (a.length < 2) return a.join(''); return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  P.about = function (s) {
    var b = s.business, ab = s.about;
    function group(t, text) { var l = AT.lines(text); return l.length ? '<div><dt>' + esc(t) + '</dt><dd><ul>' + l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></dd></div>' : ''; }
    return '<section class="page-head about-head"><div class="wrap about-grid"><div><h1>About Tricia</h1><p class="about-name">' + esc(b.practitioner) + ', ' + esc(b.credential) + '</p>' +
      '<blockquote class="pull big"><p>“' + esc(ab.lead) + '”</p></blockquote></div>' +
      '<figure class="portrait-frame">' + photo(ab.photo, { eager: true, sizes: '(min-width: 900px) 32vw, 80vw' }) + '<figcaption>' + esc(b.practitioner) + ', ' + esc(b.credential) + '</figcaption></figure></div></section>' +
      '<section class="prose-section"><div class="wrap narrow"><h2>In her own words</h2><div class="prose first-person">' + AT.rich(ab.bio) + '</div></div></section>' +
      '<section class="creds-section"><div class="wrap"><h2>Education and credentials</h2><dl class="cred-table">' +
      group('Education', ab.education) +
      '<div><dt>Licensure</dt><dd><ul><li>' + esc(b.title) + ' (' + esc(b.credential) + ')</li><li>' + esc(b.licenseState) + ' license ' + esc(b.license) + '</li></ul>' +
      (b.licenseNote ? '<p class="verify-note">' + esc(b.licenseNote) + '</p>' : '') +
      '<p class="verify">' + ext(b.licenseUrl || 'https://mqa-internet.doh.state.fl.us/MQASearchServices/HealthCareProviders', 'Verify this license with the Florida Department of Health') +
      (b.npi ? '<br>' + ext('https://npiregistry.cms.hhs.gov/provider-view/' + encodeURIComponent(b.npi), 'View the National Provider Identifier record') : '') + '</p></dd></div>' +
      group('Post-graduate training', ab.training) + group('Certifications', ab.certifications) + group('Professional memberships', ab.memberships) + group('Where Tricia has worked', ab.settings) +
      '</dl></div></section>' +
      '<section class="philosophy"><div class="wrap narrow"><h2>How Tricia works</h2><blockquote class="pull"><p>“' + esc(s.approach.statement) + '”</p><footer>' + esc(b.practitioner) + ', ' + esc(b.credential) + '</footer></blockquote>' +
      '<p class="btn-row"><a class="btn btn-outline" href="approach.html">Read about her approach</a><a class="btn btn-outline" href="services.html">Explore therapy services</a></p></div></section>' + closing('Would you like to talk with Tricia?');
  };

  P.services = function (s) {
    var svcs = AT.visibleServices(), plans = AT.lines(s.insurance.plans);
    return pageHead('Therapy services', 'Tricia offers ' + listWords(svcs.map(function (x) { return x.name.toLowerCase(); })) + ' at her Destin practice.') +
      '<section class="svc-rows"><div class="wrap">' + svcs.map(function (x, i) {
        return '<article class="svc-row' + (i % 2 ? ' flip' : '') + '"><figure class="frame">' + photo(x.image) + '</figure><div><h2>' + esc(x.name) + '</h2><p class="lede">' + esc(AT.fill(x.summary)) + '</p>' +
          (x.who ? '<p><strong>Who it is for.</strong> ' + esc(AT.fill(x.who)) + '</p>' : '') +
          '<p><a class="btn btn-outline" href="service.html?s=' + encodeURIComponent(x.slug) + '">About ' + esc(x.name.toLowerCase()) + '</a></p></div></article>';
      }).join('') + (svcs.length ? '' : '<p>Services will be listed here soon. Call ' + esc(s.business.phone) + ' for details.</p>') + '</div></section>' +
      '<section class="insurance" id="insurance"><div class="wrap ins-grid"><div><h2>Insurance and payment</h2>' +
      (plans.length ? '<p>Tricia’s current site lists these accepted plans.</p>' : '') + (s.insurance.note ? '<p>' + esc(AT.fill(s.insurance.note)) + '</p>' : '') +
      (s.insurance.payment ? '<div class="prose">' + AT.rich(s.insurance.payment) + '</div>' : '<p class="review-note">Session fees and payment options are not published yet. Tricia will confirm them before launch.</p>') + '</div>' +
      '<ul class="plan-list">' + plans.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div></section>' +
      '<section class="plain-note"><div class="wrap narrow"><p>These pages describe the practice. They are not medical advice and cannot tell you what kind of care you need. Tricia can talk that through with you.</p></div></section>' + closing();
  };

  P.service = function (s) {
    var slug = params.get('s'), preview = params.get('preview') === '1';
    var x = s.services.filter(function (v) { return v.slug === slug; })[0];
    if (x && preview && x.draft) x = Object.assign({}, x, x.draft);
    else if (x && !x.visible && !preview) x = null;
    if (!x) return pageHead('Service not found', 'That service is not listed right now.') + '<section><div class="wrap narrow"><p><a class="btn btn-outline" href="services.html">See all therapy services</a></p></div></section>';
    document.title = x.name + ' | ' + s.business.name;
    var others = AT.visibleServices().filter(function (v) { return v.slug !== x.slug; });
    return (preview ? '<div class="preview-bar" role="status"><div class="wrap">Preview of unpublished changes. Visitors still see the published version.</div></div>' : '') +
      '<section class="page-head svc-head"><div class="wrap svc-head-grid"><div><p class="crumb"><a href="services.html">Therapy services</a></p><h1>' + esc(x.name) + '</h1><p class="lede">' + esc(AT.fill(x.summary)) + '</p><p class="btn-row">' + cta() + '</p></div>' +
      '<figure class="frame">' + photo(x.image, { eager: true }) + '</figure></div></section>' +
      '<section class="svc-body"><div class="wrap svc-cols"><div class="prose"><h2>About this service</h2>' + AT.rich(x.body) +
      (x.who ? '<h2>Who it is for</h2>' + AT.rich(x.who) : '') + '</div>' +
      (x.approach ? '<aside class="approach-card"><h2>Tricia’s approach</h2><blockquote><p>“' + esc(AT.fill(x.approach)) + '”</p><footer>' + esc(s.business.practitioner) + ', ' + esc(s.business.credential) + '</footer></blockquote><p><a class="text-link" href="approach.html">More about how she works</a></p></aside>' : '') + '</div></section>' +
      (x.faqs && x.faqs.length ? '<section class="svc-faq"><div class="wrap narrow"><h2>Questions about ' + esc(x.name.toLowerCase()) + '</h2>' + faqItems(x.faqs) + '</div></section>' : '') +
      '<section class="plain-note"><div class="wrap narrow"><p>This page is general information about the practice. It is not medical advice and does not replace a conversation with a licensed professional.</p>' +
      (others.length ? '<p>Other services: ' + others.map(function (o) { return '<a href="service.html?s=' + encodeURIComponent(o.slug) + '">' + esc(o.name) + '</a>'; }).join(', ') + '.</p>' : '') + '</div></section>' + closing();
  };

  P.approach = function (s) {
    var a = s.approach, b = s.business;
    return pageHead('My approach', a.intro) +
      '<section class="statement"><div class="wrap statement-grid"><blockquote class="pull big"><p>“' + esc(a.statement) + '”</p><footer>' + esc(b.practitioner) + ', ' + esc(b.credential) + '</footer></blockquote>' +
      '<figure class="frame tall">' + photo('seaoats') + '<figcaption>Sea oats, Topsail Hill Preserve, east of Destin</figcaption></figure></div></section>' +
      '<section class="methods"><div class="wrap"><div class="section-intro"><h2>Methods Tricia draws on</h2><p class="lede">Tricia names these methods on her current site and directory profile. Each link goes to an independent organization that explains the method in general terms.</p></div>' +
      '<ul class="method-list">' + a.methods.map(function (m) { return '<li><span class="m-name">' + esc(m.name) + '</span>' + (AT.safeUrl(m.link) ? ext(m.link, 'Read about it at ' + (m.by || 'this organization')) : '') + '</li>'; }).join('') + '</ul>' +
      '<p class="fine">Which methods are used depends on the person and their goals. Tricia will talk with you about what fits.</p></div></section>' +
      (a.quote ? '<section class="quote-band"><div class="wrap narrow"><blockquote class="pull center"><p>“' + esc(a.quote) + '”</p><footer>' + esc(a.quoteBy) + '</footer></blockquote>' + (a.motto ? '<p class="motto">' + esc(a.motto) + '</p>' : '') + '</div></section>' : '') + closing();
  };

  P.expect = function (s) {
    var b = s.business, plans = AT.lines(s.insurance.plans), av = s.availability;
    var F = 'https://www.triciawalsh.com/s/';
    return pageHead('What to expect', 'Therapy is different for everyone. This page covers the practical side: getting in touch, what happens next and what to have ready.') +
      '<section class="expect"><div class="wrap narrow"><ol class="expect-steps">' +
      '<li><h2>Making contact</h2><p>Send a <a href="consultation.html">consultation request</a> or call <a href="' + AT.tel(b.phone) + '">' + esc(b.phone) + '</a>. The request form asks only for your name, how to reach you and when you are generally free. It has no message box, so there is nothing personal to write down.</p></li>' +
      '<li><h2>Scheduling an appointment</h2><p>Affinity Therapy sees clients ' + esc(String(b.hours).replace(/\.$/, '').toLowerCase()) + '. Tricia will talk with you about her availability and whether the practice is a good fit for what you are looking for.</p>' +
      (b.bookingOn && AT.safeUrl(b.bookingUrl) ? '<p>' + ext(b.bookingUrl, b.bookingLabel || 'Book online') + '</p>' : '') + '</li>' +
      '<li id="forms"><h2>Before a first session</h2><p>Tricia’s current site provides these forms to download. Ask her how she would like them returned.</p>' +
      '<ul class="doc-list"><li>' + ext(F + 'New-client-information-hcmc.docx', 'New client form') + '<span>Word document</span></li><li>' + ext(F + 'Couples-Intake-II-dbli.doc', 'Couples intake form') + '<span>Word document</span></li><li>' + ext(F + 'Couples-information-form.docx', 'Couples information questionnaire') + '<span>Word document</span></li></ul></li>' +
      '<li><h2>A first session</h2><p>A first appointment is mostly a conversation about what brings you in, what you would like to be different and any questions you have about how therapy works. You decide how much to share.</p>' + review() + '</li></ol>' +

      '<div class="expect-topics"><section><h2>Talking about goals</h2><blockquote class="pull"><p>“Through the use of best practice methods, I will work with you on developing a treatment plan individualized to your specific goals.”</p><footer>' + esc(b.practitioner) + ', ' + esc(b.credential) + '</footer></blockquote></section>' +
      '<section><h2>Confidentiality</h2><p>Tricia will explain confidentiality, and the limits the law places on it, before you begin. Her written privacy practices will be linked here once she has provided them.</p>' + review() + '</section>' +
      '<section><h2>Payment and insurance</h2>' + (plans.length ? '<p>Plans listed on Tricia’s current site: ' + esc(plans.join(', ')) + '. ' + esc(AT.fill(s.insurance.note)) + '</p>' : '<p>Please ask about insurance when you call.</p>') +
      (s.insurance.payment ? '<div class="prose">' + AT.rich(s.insurance.payment) + '</div>' : '<p class="review-note">Session fees and payment options will be added once Tricia confirms them.</p>') + '</section>' +
      (av.telehealth ? '<section><h2>Online sessions</h2><p>Tricia’s public directory profile lists online sessions as well as in-person visits. Ask which is available for you when you speak.</p>' + review() + '</section>' : '') +
      '</div><p class="fine">Therapy experiences vary by individual. Nothing on this site promises a particular result.</p>' +
      '<p class="btn-row">' + cta() + '<a class="btn btn-outline" href="faq.html">Read the FAQ</a></p>' + crisis() + '</div></section>';
  };

  P.faq = function (s) {
    var list = s.faqs.filter(function (f) { return f.visible; }), cats = [];
    list.forEach(function (f) { if (cats.indexOf(f.cat) < 0) cats.push(f.cat); });
    return pageHead('Frequently asked questions', 'Practical answers about getting started. If yours is not here, call {phone}.') +
      '<section class="faq-page"><div class="wrap narrow">' + cats.map(function (c) {
        return '<section class="faq-group"><h2>' + esc(c) + '</h2>' + faqItems(list.filter(function (f) { return f.cat === c; })) + '</section>';
      }).join('') + (list.length ? '' : '<p>Questions and answers will be added here.</p>') +
      '<p class="btn-row">' + cta() + '<a class="btn btn-outline" href="what-to-expect.html">What to expect</a></p>' + crisis() + '</div></section>';
  };

  var resFilter = '';
  function resourceItem(r) {
    var links = (r.links || []).filter(function (l) { return AT.safeUrl(l.url); });
    if (r.kind === 'article') {
      var first = String(r.body).split(/\n{2,}/)[0].replace(/^(## |- )/, '');
      return '<li class="res res-article"><a class="res-img" href="resource.html?a=' + encodeURIComponent(r.slug) + '" tabindex="-1" aria-hidden="true">' + photo(r.image, { alt: '', sizes: '(min-width: 900px) 240px, 92vw' }) + '</a>' +
        '<div><p class="res-meta">' + esc(r.category) + (r.date ? ', ' + esc(AT.nice(r.date)) : '') + '</p><h3><a href="resource.html?a=' + encodeURIComponent(r.slug) + '">' + esc(r.title) + '</a></h3>' +
        '<p>' + esc(first.length > 210 ? first.slice(0, 210).replace(/\s+\S*$/, '') + '…' : first) + '</p></div></li>';
    }
    return '<li class="res res-links"><div><p class="res-meta">' + esc(r.category) + '</p><h3>' + esc(r.title) + '</h3><div class="prose">' + AT.rich(r.body) + '</div>' +
      (links.length ? '<ul class="out-links">' + links.map(function (l) { return '<li>' + ext(l.url, l.label || l.url) + '</li>'; }).join('') + '</ul>' : '') + '</div></li>';
  }
  P.resources = function (s) {
    var all = AT.publishedResources(), cats = s.categories.filter(function (c) { return all.some(function (r) { return r.category === c; }); });
    if (resFilter && cats.indexOf(resFilter) < 0) resFilter = '';
    var shown = resFilter ? all.filter(function (r) { return r.category === resFilter; }) : all;
    return pageHead('Resources', 'Articles Tricia has written, and places to find more support.') +
      '<section class="res-page"><div class="wrap">' +
      '<div class="filters" role="group" aria-label="Filter resources by topic"><button type="button" class="chip" data-cat="" aria-pressed="' + (!resFilter) + '">All topics</button>' +
      cats.map(function (c) { return '<button type="button" class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (resFilter === c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
      '<p class="sr" role="status" aria-live="polite">' + shown.length + ' resources shown</p>' +
      (shown.length ? '<ul class="res-list">' + shown.map(resourceItem).join('') + '</ul>' : '<p>Nothing has been published under this topic yet.</p>') +
      '<p class="fine">Articles are general information, not medical advice. External links go to independent organizations.</p>' + crisis() + '</div></section>';
  };

  P.resource = function (s) {
    var slug = params.get('a'), preview = params.get('preview') === '1';
    var r = s.resources.filter(function (x) { return x.slug === slug; })[0];
    if (r && !preview && AT.publishedResources().indexOf(r) < 0) r = null;
    if (!r) return pageHead('Resource not found', 'That article is not published right now.') + '<section><div class="wrap narrow"><p><a class="btn btn-outline" href="resources.html">Browse all resources</a></p></div></section>';
    document.title = r.title + ' | ' + s.business.name;
    var links = (r.links || []).filter(function (l) { return AT.safeUrl(l.url); });
    return (preview && r.status !== 'published' ? '<div class="preview-bar" role="status"><div class="wrap">Preview. This resource is not published.</div></div>' : '') +
      '<article class="article"><header class="page-head"><div class="wrap narrow"><p class="crumb"><a href="resources.html">Resources</a></p><p class="res-meta">' + esc(r.category) + '</p><h1>' + esc(r.title) + '</h1>' +
      '<p class="byline">' + (r.author ? 'By ' + esc(r.author) : '') + (r.date ? (r.author ? ', ' : '') + esc(AT.nice(r.date)) : '') + '</p></div></header>' +
      '<div class="wrap narrow"><figure class="frame wide">' + photo(r.image, { eager: true, sizes: '(min-width: 800px) 720px, 92vw' }) + '</figure><div class="prose article-body">' + AT.rich(r.body) + '</div>' +
      (links.length ? '<h2 class="h3">Links</h2><ul class="out-links">' + links.map(function (l) { return '<li>' + ext(l.url, l.label || l.url) + '</li>'; }).join('') + '</ul>' : '') +
      (AT.safeUrl(r.source) ? '<p class="fine">First published on Tricia’s site. ' + ext(r.source, 'Read the original post') + '</p>' : '') +
      '<p class="fine">This article is general information, not medical advice.</p><p><a class="btn btn-outline" href="resources.html">Back to resources</a></p>' + crisis() + '</div></article>';
  };

  P.contact = function (s) {
    var b = s.business, map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(AT.address());
    return pageHead('Contact', 'Call, or send a short consultation request. Visits are by appointment only.') +
      '<section class="contact"><div class="wrap contact-grid"><div><dl class="contact-list">' +
      '<div><dt>' + icon('phone') + 'Phone</dt><dd><a class="big-link" href="' + AT.tel(b.phone) + '">' + esc(b.phone) + '</a></dd></div>' +
      (b.fax ? '<div><dt>Fax</dt><dd>' + esc(b.fax) + '</dd></div>' : '') +
      (b.email ? '<div><dt>Email</dt><dd><a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a><p class="fine">Please do not send health information by email.</p></dd></div>' : '') +
      '<div><dt>' + icon('pin') + 'Office</dt><dd>' + esc(b.address1) + (b.address2 ? '<br>' + esc(b.address2) : '') + '<br>' + esc(b.city) + ', ' + esc(b.state) + ' ' + esc(b.zip) + '<br>' + ext(map, 'Open in Google Maps') + '</dd></div>' +
      '<div><dt>' + icon('clock') + 'Hours</dt><dd>' + esc(b.hours) + '</dd></div>' +
      (AT.safeUrl(b.instagram) ? '<div><dt>Instagram</dt><dd>' + ext(b.instagram, '@' + b.instagram.replace(/\/$/, '').split('/').pop()) + '</dd></div>' : '') + '</dl></div>' +
      '<div class="contact-side"><div class="panel"><h2>Request a consultation</h2><p>A short form: your name, how to reach you and when you are generally free. No health details.</p><p class="btn-row">' + cta('Start a request') +
      (b.bookingOn && AT.safeUrl(b.bookingUrl) ? ext(b.bookingUrl, b.bookingLabel || 'Book online', 'btn btn-outline') : '') + '</p></div>' +
      '<figure class="frame wide">' + photo('destin-surf') + '<figcaption>Henderson Beach State Park, Destin</figcaption></figure></div></div><div class="wrap">' + crisis() + '</div></section>';
  };

  P.privacy = function (s) {
    var lib = AT.LIB;
    return pageHead('Privacy information', 'What this website collects, what it leaves alone, and what has to be settled before a live version takes real requests.') +
      '<section class="prose-section"><div class="wrap narrow prose">' +
      '<h2>This is a demonstration</h2><p>You are looking at an independent redesign concept created by Williams Digital. It is not the official Affinity Therapy website and it is not connected to Tricia Walsh’s practice systems.</p>' +
      '<p>The consultation request form on this concept does not send anything. A sample request is saved only in your own browser so that it can appear in the demonstration dashboard. No email is sent, nothing is uploaded and nobody receives it. Please use made-up details.</p>' +
      '<p><button type="button" class="btn btn-outline" id="clear-demo">Clear demo data from this browser</button> <span id="clear-status" role="status" class="fine"></span></p>' +
      '<h2>What the request form asks for</h2><p>Only what is needed to return a call or message: a name, a phone number or email address, a preferred way to be contacted, general availability, and permission to make contact. It does not ask about health history, diagnoses, symptoms, medication or insurance numbers, and it has no free-text message box.</p>' +
      '<h2>What this website does not do</h2><ul><li>No advertising pixels.</li><li>No session recording or behavior tracking.</li><li>No analytics scripts.</li><li>No fonts, maps or videos loaded from other companies. Fonts and photographs are served from this site.</li></ul>' +
      '<h2>Before a live version accepts real requests</h2><p>A real version of this form would handle information from people seeking care. Before it is switched on, the practice and its developer need to decide how requests are transmitted and stored, who can see them, how long they are kept, and which vendor agreements are required. Privacy and healthcare requirements, including HIPAA, have to be assessed for the actual setup.</p>' +
      '<p>This concept makes no claim of HIPAA compliance. That can only be said about a specific, reviewed implementation.</p>' +
      '<h2>Notice of privacy practices</h2><p>Tricia’s own notice of privacy practices will be published here once she provides it.</p><p class="review-note">Pending from the practice.</p>' +
      '<h2>Emergencies</h2><p>This website is not monitored for emergencies. Call or text <a href="tel:988">988</a> for the Suicide and Crisis Lifeline, or call <a href="tel:911">911</a> if you or someone else is in immediate danger.</p>' +
      '<h2 id="credits">Photo credits</h2><p>The portrait of Tricia comes from her current website and is shown here for this proposal only, pending her permission. Landscape photographs are openly licensed; they have been cropped and color-toned.</p><ul class="credits">' +
      Object.keys(lib).filter(function (k) { return k !== 'tricia'; }).map(function (k) { return '<li>' + ext(lib[k].src, lib[k].label) + ' by ' + esc(lib[k].by) + ', ' + esc(lib[k].lic) + '</li>'; }).join('') + '</ul>' +
      '</div></section>';
  };

  /* ---------- consultation request ---------- */
  var TIMES = ['Weekday mornings', 'Weekday afternoons', 'Weekday evenings', 'Flexible'];
  var sent = null;
  P.consultation = function (s) {
    var b = s.business, av = s.availability, both = av.inPerson && av.telehealth;
    var side = '<aside class="consult-side"><div class="panel"><h2>Prefer to call?</h2><p><a class="big-link" href="' + AT.tel(b.phone) + '">' + esc(b.phone) + '</a></p><p>' + esc(b.hours) + '</p>' +
      (b.bookingOn && AT.safeUrl(b.bookingUrl) ? '<p>' + ext(b.bookingUrl, b.bookingLabel || 'Book online', 'btn btn-outline') + '</p>' : '') + '</div>' +
      '<div class="panel plain"><h2>What happens next</h2><ol class="mini-steps"><li>Your request goes to Tricia.</li><li>She contacts you the way you chose to talk about availability and fit.</li><li>If you both want to go ahead, you plan a first appointment together.</li></ol></div>' +
      '<div class="panel plain">' + icon('lock') + '<h2>Kept short on purpose</h2><p>The form asks for the minimum. Please leave out medical history, symptoms and other health details. You can share those with Tricia directly.</p></div></aside>';
    if (sent) {
      return pageHead('Request a consultation') + '<section class="consult"><div class="wrap consult-grid"><div class="confirm" id="confirm" tabindex="-1"><svg class="confirm-mark" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="M15 25l6 6 13-14"/></svg>' +
        '<h2>Request received</h2><p class="demo-tag">Demonstration only. Nothing was sent.</p>' +
        '<p>Thank you, ' + esc(sent.name.split(' ')[0]) + '. On a live site, this request would now be with Tricia, and she would contact you by ' + esc(sent.method.toLowerCase()) + ' to talk about availability and whether the practice is a good fit.</p>' +
        '<p>This concept does not promise a response time. That is for the practice to set.</p>' +
        '<p class="btn-row"><a class="btn btn-primary" href="admin.html#requests">See it in the demo dashboard</a><button type="button" class="btn btn-outline" id="again">Send another sample</button></p></div>' + side + '</div><div class="wrap">' + crisis() + '</div></section>';
    }
    function radio(name, vals, legend, hint) {
      return '<fieldset class="field" id="f-' + name + '"><legend>' + legend + '</legend>' + (hint ? '<p class="hint" id="h-' + name + '">' + hint + '</p>' : '') + '<div class="choices">' +
        vals.map(function (v, i) { return '<label class="choice"><input type="radio" name="' + name + '" value="' + esc(v) + '"' + (i === 0 && name === 'format' ? '' : '') + '><span>' + esc(v) + '</span></label>'; }).join('') + '</div><p class="err" id="e-' + name + '" hidden></p></fieldset>';
    }
    return pageHead('Request a consultation', 'A few details so Tricia can get back to you. It takes about a minute.') +
      '<section class="consult"><div class="wrap consult-grid"><div>' +
      '<div class="demo-banner" role="note"><strong>Demonstration form.</strong> Please use made-up details. Nothing you enter leaves this browser, and no one is contacted. <button type="button" class="link-btn" id="sample">Fill in sample details</button></div>' +
      '<div class="err-summary" id="err-summary" role="alert" tabindex="-1" hidden></div>' +
      (av.note ? '<p class="avail-note">' + icon('clock') + '<span>' + esc(AT.fill(av.note)) + '</span></p>' : '') +
      '<form id="consult-form" novalidate><p class="req-note">Fields marked <span aria-hidden="true">*</span><span class="sr">with an asterisk</span> are required.</p>' +
      '<div class="field"><label for="c-name">Your name <span class="req" aria-hidden="true">*</span></label><input id="c-name" name="name" type="text" autocomplete="name" required aria-describedby="e-name"><p class="err" id="e-name" hidden></p></div>' +
      radio('method', ['Phone call', 'Text message', 'Email'], 'How would you like to be contacted? <span class="req" aria-hidden="true">*</span>') +
      '<div class="field" id="w-phone"><label for="c-phone">Phone number <span class="req" aria-hidden="true" id="r-phone">*</span></label><input id="c-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" aria-describedby="e-phone"><p class="err" id="e-phone" hidden></p>' +
      '<label class="check"><input type="checkbox" name="voicemail"><span>It is okay to leave a voicemail at this number</span></label></div>' +
      '<div class="field" id="w-email"><label for="c-email">Email address <span class="req" aria-hidden="true" id="r-email" hidden>*</span></label><input id="c-email" name="email" type="email" inputmode="email" autocomplete="email" aria-describedby="e-email"><p class="err" id="e-email" hidden></p></div>' +
      '<fieldset class="field" id="f-times"><legend>When are you generally free?</legend><p class="hint">This helps Tricia suggest a time. It is not a booking.</p><div class="choices">' +
      TIMES.map(function (t) { return '<label class="choice"><input type="checkbox" name="times" value="' + esc(t) + '"><span>' + esc(t) + '</span></label>'; }).join('') + '</div></fieldset>' +
      (both ? radio('format', ['In person', 'Online', 'No preference'], 'Would you prefer to meet in person or online?', 'In person means the ' + esc(b.city) + ' office.') : '') +
      '<div class="notice">' + icon('lock') + '<p><strong>Please leave out health details.</strong> Do not include medical history, diagnoses, symptoms, medication or insurance numbers. This form has no message box for that reason.</p></div>' +
      '<div class="field"><label class="check"><input type="checkbox" name="consent" id="c-consent" required aria-describedby="e-consent"><span>' + esc(b.name) + ' may contact me about this request using the details above. <span class="req" aria-hidden="true">*</span></span></label><p class="err" id="e-consent" hidden></p></div>' +
      '<p class="btn-row"><button type="submit" class="btn btn-primary btn-lg">Send request</button></p>' +
      '<p class="fine">This form is not for emergencies. See the notice below.</p></form></div>' + side + '</div><div class="wrap">' + crisis() + '</div></section>';
  };

  function bindConsult() {
    var form = $('#consult-form');
    if (!form) {
      var again = $('#again'); if (again) again.addEventListener('click', function () { sent = null; renderMain(); $('#main').focus(); });
      return;
    }
    function method() { var m = form.querySelector('input[name=method]:checked'); return m ? m.value : ''; }
    function syncReq() {
      var m = method(), needPhone = m !== 'Email';
      $('#r-phone').hidden = !needPhone; $('#r-email').hidden = needPhone;
      $('#c-phone').required = needPhone; $('#c-email').required = !needPhone;
    }
    form.addEventListener('change', function (e) { if (e.target.name === 'method') syncReq(); form.dataset.dirty = '1'; });
    form.addEventListener('input', function (e) { form.dataset.dirty = '1'; var id = e.target.name; if (e.target.getAttribute('aria-invalid')) clearErr(id, e.target); });
    function clearErr(id, el) { var p = $('#e-' + id); if (p) { p.hidden = true; p.textContent = ''; } if (el) el.removeAttribute('aria-invalid'); }
    $('#sample').addEventListener('click', function () {
      var people = [['Juniper Alcott', '850-555-0123', 'juniper.alcott@example.com'], ['Silas Brennan', '850-555-0171', 'silas.brennan@example.com'], ['Odette Marlowe', '850-555-0136', 'odette.marlowe@example.com']];
      var p = people[Math.floor(Math.random() * people.length)];
      form.name.value = p[0]; form.phone.value = p[1]; form.email.value = p[2];
      form.querySelector('input[name=method][value="Phone call"]').checked = true; form.voicemail.checked = true;
      form.querySelectorAll('input[name=times]').forEach(function (c, i) { c.checked = i === 1; });
      var f = form.querySelector('input[name=format][value="In person"]'); if (f) f.checked = true;
      form.consent.checked = true; syncReq(); form.dataset.dirty = '1';
      ['name', 'method', 'phone', 'email', 'consent'].forEach(function (k) { clearErr(k, form.querySelector('[name=' + k + ']')); });
      $('#err-summary').hidden = true; form.name.focus();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var errs = [], m = method(), name = form.name.value.trim(), phone = form.phone.value.trim(), email = form.email.value.trim();
      function bad(id, target, msg) { errs.push({ id: id, target: target, msg: msg }); }
      if (name.length < 2) bad('name', 'c-name', 'Enter your name.');
      if (!m) bad('method', 'f-method', 'Choose how you would like to be contacted.');
      var digits = phone.replace(/\D/g, '');
      if (m && m !== 'Email' && !phone) bad('phone', 'c-phone', 'Enter a phone number so Tricia can ' + (m === 'Text message' ? 'text' : 'call') + ' you.');
      else if (phone && (digits.length < 10 || digits.length > 11)) bad('phone', 'c-phone', 'Enter a 10-digit phone number, like 850-555-0123.');
      if (m === 'Email' && !email) bad('email', 'c-email', 'Enter an email address so Tricia can reply.');
      else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad('email', 'c-email', 'Enter an email address in the format name@example.com.');
      if (!form.consent.checked) bad('consent', 'c-consent', 'Tick the box to give permission to be contacted.');
      ['name', 'method', 'phone', 'email', 'consent'].forEach(function (k) { clearErr(k, form.querySelector('[name=' + k + ']')); });
      var sum = $('#err-summary');
      if (errs.length) {
        errs.forEach(function (er) { var p = $('#e-' + er.id); p.textContent = er.msg; p.hidden = false; var el = document.getElementById(er.target); if (el && el.tagName === 'INPUT') el.setAttribute('aria-invalid', 'true'); });
        sum.innerHTML = '<h2>' + (errs.length === 1 ? 'There is a problem with 1 field' : 'There is a problem with ' + errs.length + ' fields') + '</h2><ul>' +
          errs.map(function (er) { return '<li><a href="#' + er.target + '">' + esc(er.msg) + '</a></li>'; }).join('') + '</ul>';
        sum.hidden = false; sum.focus();
        return;
      }
      var times = [].map.call(form.querySelectorAll('input[name=times]:checked'), function (c) { return c.value; });
      var fmt = form.querySelector('input[name=format]:checked');
      var rec = { id: AT.uid('q'), name: name, method: m, contact: m === 'Email' ? email : phone, voicemail: !!form.voicemail.checked && m !== 'Email', times: times, format: fmt ? fmt.value : '', received: AT.today(), status: 'New Request', followUp: '', fromForm: true };
      var ok = AT.update(function (st) { st.inquiries.unshift(rec); }, 'Sample consultation request received from ' + name);
      if (!ok) { sum.innerHTML = '<h2>The sample could not be saved</h2><p>This browser is blocking site storage, so the demonstration cannot continue here.</p>'; sum.hidden = false; sum.focus(); return; }
      sent = rec; renderMain();
      var c = $('#confirm'); if (c) { c.focus(); c.scrollIntoView({ block: 'center' }); }
    });
    $('#err-summary').addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return; e.preventDefault();
      var el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
      var f = el.tagName === 'FIELDSET' ? el.querySelector('input') : el; f.focus(); el.scrollIntoView({ block: 'center' });
    });
    syncReq();
  }

  /* ---------- render ---------- */
  function applyBrand() {
    var s = AT.get(), root = document.documentElement;
    root.dataset.accent = s.business.accent || 'olive';
    var m = s.meta[{ service: 'services', resource: 'resources' }[page] || page];
    if (m && page !== 'service' && page !== 'resource') {
      document.title = m.title;
      var d = document.querySelector('meta[name=description]'); if (d) d.setAttribute('content', m.description);
    }
  }
  function renderChrome() {
    var open = document.body.classList.contains('nav-open');
    $('#site-header').innerHTML = header();
    $('#site-footer').innerHTML = footer();
    if (open) toggleNav(true);
    if ($('#main').firstChild) watchDock();
  }
  var dockWatch = null;
  function watchDock() {
    // the phone bar steps aside whenever a consultation button is already on screen
    if (dockWatch) dockWatch.disconnect();
    var dock = $('.dock'); if (!dock || !('IntersectionObserver' in window)) return;
    var seen = new Set();
    dockWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      dock.classList.toggle('tucked', seen.size > 0);
    });
    document.querySelectorAll('main a.btn[href="consultation.html"]').forEach(function (a) { dockWatch.observe(a); });
  }
  function renderMain() {
    $('#main').innerHTML = (P[page] || P.home)(AT.get());
    if (page === 'consultation') bindConsult();
    watchDock();
  }
  function toggleNav(open) {
    var btn = $('.menu-btn'); if (!btn) return;
    document.body.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', String(open));
    $('.menu-label').textContent = open ? 'Close' : 'Menu';
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('.menu-btn')) { toggleNav(!document.body.classList.contains('nav-open')); return; }
    var chip = t.closest('.chip[data-cat]');
    if (chip && page === 'resources') { resFilter = chip.dataset.cat; renderMain(); var c = document.querySelector('.chip[aria-pressed=true]'); if (c) c.focus(); return; }
    if (t.id === 'clear-demo') { try { localStorage.removeItem(AT.KEY); } catch (err) { /* storage unavailable */ } AT.reset(); $('#clear-status').textContent = 'Demo data cleared. The site is back to its starting content.'; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { toggleNav(false); $('.menu-btn').focus(); }
  });
  AT.onChange(function (st, external) {
    applyBrand(); renderChrome();
    var form = $('#consult-form');
    if (page === 'consultation' && (sent || (form && form.dataset.dirty))) return; // never wipe a form someone is filling in
    if (page === 'privacy' && !external) return;
    var y = window.scrollY; renderMain(); window.scrollTo(0, y);
  });

  applyBrand(); renderChrome(); renderMain();
  document.documentElement.classList.add('ready');
  if (location.hash && page !== 'admin') { var target = document.getElementById(location.hash.slice(1)); if (target) target.scrollIntoView(); }
})();
